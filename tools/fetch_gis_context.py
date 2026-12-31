#!/usr/bin/env python3
"""
Phase 0A: Keyless Public GIS Context Fetcher for 24 Marion Ave (Project NJ 2027).

Standard-library-only Python 3 script (zero required third-party packages).
Optionally uses Pillow (PIL) if installed to stitch & annotate
`tools/gis_cache/ortho_grid.png`.

Outputs (on live run):
  - src/data/neighborhood_gis.js     (matches NEIGHBORHOOD_GIS schema in docs/PLAN_SURROUNDINGS.md)
  - tools/gis_cache/gis_report.json  (per-source status, stats, bbox, counts, errors)
  - tools/gis_cache/ortho_grid.png   (3x3 ESRI World Imagery zoom-19 mosaic, if Pillow installed)

Coordinate Transform (WGS84 <-> 24 Marion Ave World Feet, right-handed Y-up):
  Origin: (originLat = 40.8296499, originLon = -73.9814815) -> (X = 0.000, Z = 0.000)
  +X axis runs along True Azimuth 306.978 deg (N 53.0 deg W, Unit A -> Unit B)
  +Z axis runs along True Azimuth  36.978 deg (N 37.0 deg E, facing Marion Ave)

  Using WGS84 ellipsoid radii of curvature at originLat:
    a = 6378137.0 m, f = 1 / 298.257223563, e^2 = 2f - f^2
    N = a / sqrt(1 - e^2 * sin^2(lat0))
    M = a * (1 - e^2) / (1 - e^2 * sin^2(lat0))^(3/2)
    dN_ft = radians(lat - originLat) * M * FT_PER_M
    dE_ft = radians(lon - originLon) * N * cos(lat0) * FT_PER_M

  Orthonormal rotation (matches PROJECT.geo.northVec & eastVec in src/data/project.js):
    X = dE_ft * sin(AZ_X_RAD) + dN_ft * cos(AZ_X_RAD)
    Z = dE_ft * cos(AZ_X_RAD) - dN_ft * sin(AZ_X_RAD)
  Symmetric inverse (exact orthogonal inverse, round-trip error < 1e-11 ft):
    dE_ft = X * sin(AZ_X_RAD) + Z * cos(AZ_X_RAD)
    dN_ft = X * cos(AZ_X_RAD) - Z * sin(AZ_X_RAD)
    lat = originLat + degrees(dN_ft / (M * FT_PER_M))
    lon = originLon + degrees(dE_ft / (N * cos(lat0) * FT_PER_M))

Usage:
  python3 tools/fetch_gis_context.py
  python3 tools/fetch_gis_context.py --dry-run
"""

from __future__ import annotations

import argparse
import datetime
import io
import json
import math
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

# ---------------------------------------------------------------------------
# Constants synced with src/data/project.js (lines 19-63)
# ---------------------------------------------------------------------------
ORIGIN_LAT = 40.8296499
ORIGIN_LON = -73.9814815
REF_LAT = 40.82962
REF_LON = -73.98159
AZ_X_DEG = 306.978
AZ_X_RAD = math.radians(AZ_X_DEG)
SIN_AZ = math.sin(AZ_X_RAD)
COS_AZ = math.cos(AZ_X_RAD)
SURVEY_BASE_ELEV = 249.67

CENTER_TILE = {
    "z": 19,
    "x": 154400,
    "y": 196897,
    "centerXZ": [25.63, -15.81],
    "tileFt": 189.284,
    "gridRadius": 1,
}

# WGS84 ellipsoid constants
WGS84_A = 6378137.0
WGS84_F = 1.0 / 298.257223563
WGS84_E2 = 2.0 * WGS84_F - WGS84_F * WGS84_F
FT_PER_M = 1.0 / 0.3048

_LAT0_RAD = math.radians(ORIGIN_LAT)
_SIN_LAT0 = math.sin(_LAT0_RAD)
_COS_LAT0 = math.cos(_LAT0_RAD)
_DENOM = 1.0 - WGS84_E2 * _SIN_LAT0 * _SIN_LAT0
_PRIME_VERT_N_FT = (WGS84_A / math.sqrt(_DENOM)) * FT_PER_M
_MERIDIONAL_M_FT = (WGS84_A * (1.0 - WGS84_E2) / (_DENOM ** 1.5)) * FT_PER_M

QUERY_RADIUS_FT = 250.0
QUERY_RADIUS_M = 90.0  # ~295 ft padded so edge footprints & parcels are complete

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_JS_PATH = REPO_ROOT / "src" / "data" / "neighborhood_gis.js"
CACHE_DIR = REPO_ROOT / "tools" / "gis_cache"
OUT_REPORT_PATH = CACHE_DIR / "gis_report.json"
OUT_ORTHO_PATH = CACHE_DIR / "ortho_grid.png"

USER_AGENT = "Project-NJ-2027-GIS-Context/1.0 (https://github.com/e-bernoulli/Project-NJ-2027)"

OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]

NJ_PARCEL_ENDPOINTS = [
    "https://maps.nj.gov/arcgis/rest/services/Basemap/Parcels_NJ_WM/MapServer/0/query",
    "https://maps.nj.gov/arcgis/rest/services/Basemap/NJ_LBAM/MapServer/22/query",
]

USGS_EPQS_URL = "https://epqs.nationalmap.gov/v1/json"
USGS_TNM_LIDAR_URL = "https://tnmaccess.nationalmap.gov/api/v1/products"
ESRI_TILE_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"


# ---------------------------------------------------------------------------
# Coordinate Projection Helpers
# ---------------------------------------------------------------------------
def latlon_to_xz(lat: float, lon: float) -> tuple[float, float]:
    """Project WGS84 (lat, lon) degrees to 24 Marion Ave world (X, Z) feet."""
    d_north_ft = math.radians(lat - ORIGIN_LAT) * _MERIDIONAL_M_FT
    d_east_ft = math.radians(lon - ORIGIN_LON) * _PRIME_VERT_N_FT * _COS_LAT0
    x = d_east_ft * SIN_AZ + d_north_ft * COS_AZ
    z = d_east_ft * COS_AZ - d_north_ft * SIN_AZ
    return (x, z)


def xz_to_latlon(x: float, z: float) -> tuple[float, float]:
    """Inverse-project 24 Marion Ave world (X, Z) feet back to WGS84 (lat, lon)."""
    d_east_ft = x * SIN_AZ + z * COS_AZ
    d_north_ft = x * COS_AZ - z * SIN_AZ
    lat = ORIGIN_LAT + math.degrees(d_north_ft / _MERIDIONAL_M_FT)
    lon = ORIGIN_LON + math.degrees(d_east_ft / (_PRIME_VERT_N_FT * _COS_LAT0))
    return (lat, lon)


def tile_to_latlon(z: int, x: float, y: float) -> tuple[float, float]:
    """Web Mercator slippy-map tile coordinate (supports fractional x/y) -> (lat, lon)."""
    n = 2.0 ** z
    lon = x / n * 360.0 - 180.0
    lat_rad = math.atan(math.sinh(math.pi * (1.0 - 2.0 * y / n)))
    lat = math.degrees(lat_rad)
    return (lat, lon)


def world_bbox_to_wgs84(x_min: float, x_max: float, z_min: float, z_max: float) -> tuple[float, float, float, float]:
    """Return (south_lat, west_lon, north_lat, east_lon) enclosing a world XZ box."""
    corners = [
        xz_to_latlon(x_min, z_min),
        xz_to_latlon(x_min, z_max),
        xz_to_latlon(x_max, z_min),
        xz_to_latlon(x_max, z_max),
    ]
    lats = [c[0] for c in corners]
    lons = [c[1] for c in corners]
    return (min(lats), min(lons), max(lats), max(lons))


def round_pt(pt: tuple[float, float], ndigits: int = 3) -> list[float]:
    return [round(pt[0], ndigits), round(pt[1], ndigits)]


def polygon_centroid(poly: list[list[float]]) -> tuple[float, float]:
    if not poly:
        return (0.0, 0.0)
    cx = sum(p[0] for p in poly) / len(poly)
    cz = sum(p[1] for p in poly) / len(poly)
    return (cx, cz)


def polygon_area_abs(poly: list[list[float]]) -> float:
    n = len(poly)
    if n < 3:
        return 0.0
    acc = 0.0
    for i in range(n):
        x1, z1 = poly[i]
        x2, z2 = poly[(i + 1) % n]
        acc += x1 * z2 - x2 * z1
    return abs(acc) * 0.5


def dedupe_closed_ring(pts: list[list[float]]) -> list[list[float]]:
    if len(pts) >= 2 and pts[0][0] == pts[-1][0] and pts[0][1] == pts[-1][1]:
        return pts[:-1]
    return pts


def parse_length_ft(raw: str | None) -> float | None:
    """Parse an OSM length/height string (e.g. '9.5 m', '30 ft', \"28'6\\\"\") into feet."""
    if not raw:
        return None
    s = raw.strip().lower()
    m_ft_in = re.match(r"^(\d+(?:\.\d+)?)\s*'\s*(\d+(?:\.\d+)?)?\s*\"?$", s)
    if m_ft_in:
        feet = float(m_ft_in.group(1))
        inches = float(m_ft_in.group(2)) if m_ft_in.group(2) else 0.0
        return feet + inches / 12.0
    m_num = re.match(r"^(\d+(?:\.\d+)?)\s*(m|meter|meters|ft|foot|feet)?$", s)
    if not m_num:
        return None
    val = float(m_num.group(1))
    unit = m_num.group(2) or "m"
    return val if unit.startswith("f") else val * FT_PER_M


# ---------------------------------------------------------------------------
# HTTP Helpers (stdlib urllib with retries & timeout)
# ---------------------------------------------------------------------------
def http_request(
    url: str,
    data: bytes | None = None,
    timeout: float = 20.0,
    retries: int = 2,
    headers: dict[str, str] | None = None,
) -> bytes:
    req_headers = {"User-Agent": USER_AGENT}
    if headers:
        req_headers.update(headers)
    last_err: Exception | None = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(url, data=data, headers=req_headers)
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError) as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Request failed after {retries + 1} attempts for {url}: {last_err}")


def http_get_json(url: str, timeout: float = 20.0, retries: int = 2) -> Any:
    raw = http_request(url, timeout=timeout, retries=retries, headers={"Accept": "application/json"})
    return json.loads(raw.decode("utf-8"))


# ---------------------------------------------------------------------------
# Building / Tree Classification Helpers
# ---------------------------------------------------------------------------
def classify_building(centroid: tuple[float, float], area_sqft: float, tags: dict[str, str]) -> tuple[int, str]:
    """Assign LOD tier (0=subject, 1=flanking/opposite, 2=rear, 3=outer) and role."""
    cx, cz = centroid
    bldg_tag = tags.get("building", "").lower()
    is_garage = bldg_tag in ("garage", "garages", "shed", "carport") or (0 < area_sqft < 680)

    if -10.0 <= cx <= 40.0 and -80.0 <= cz <= 20.0 and not is_garage:
        return (0, "subject")
    if is_garage:
        return (2 if cz < -55.0 else 1, "garage")
    if -65.0 <= cz <= 25.0 and -80.0 <= cx <= 110.0:
        return (1, "flanking")
    if 65.0 <= cz <= 165.0 and -80.0 <= cx <= 110.0:
        return (1, "opposite")
    if -190.0 <= cz < -65.0 and -80.0 <= cx <= 110.0:
        return (2, "rear")
    return (3, "other")


def estimate_building_heights(tags: dict[str, str], role: str, y_ground: float) -> tuple[float, float, str, str]:
    """Return (eaveY, ridgeY, roofType, heightSource)."""
    roof_shape = tags.get("roof:shape", "gabled").lower()
    height_ft = parse_length_ft(tags.get("height"))
    levels_raw = tags.get("building:levels")
    levels: float | None = None
    if levels_raw:
        try:
            levels = float(levels_raw)
        except ValueError:
            levels = None

    if height_ft is not None and height_ft > 4.0:
        ridge_y = y_ground + height_ft
        eave_y = y_ground + max(height_ft * 0.76, height_ft - 7.5)
        return (round(eave_y, 2), round(ridge_y, 2), roof_shape, "osm")

    if levels is not None and levels >= 1.0:
        eave_h = levels * 10.0 + 1.5
        ridge_h = eave_h + (4.0 if role == "garage" else 7.0)
        return (round(y_ground + eave_h, 2), round(y_ground + ridge_h, 2), roof_shape, "osm")

    if role == "garage":
        return (round(y_ground + 10.0, 2), round(y_ground + 14.0, 2), "gabled", "estimated")
    return (round(y_ground + 23.0, 2), round(y_ground + 30.5, 2), "gabled", "estimated")


def make_building_address(tags: dict[str, str]) -> str:
    num = tags.get("addr:housenumber", "").strip()
    street = tags.get("addr:street", "").strip()
    if num and street:
        return f"{num} {street}"
    return tags.get("name", "").strip() or "Unaddressed structure"


def estimate_ground_y(z: float, epqs_offset_ft: float = 0.0) -> float:
    """Smooth baseline ground slope across Marion Ave -> Wayne Ave plus EPQS adjustment."""
    if z >= 25.0:
        return round(-2.05 + epqs_offset_ft, 2)
    if z >= 0.0:
        t = z / 25.0
        return round(-0.5 + t * (-1.55) + epqs_offset_ft, 2)
    if z >= -80.0:
        return round(-0.5 + epqs_offset_ft, 2)
    return round(-0.35 + epqs_offset_ft, 2)


# ---------------------------------------------------------------------------
# Source 1: OpenStreetMap Overpass API
# ---------------------------------------------------------------------------
def fetch_overpass(epqs_offset_ft: float = 0.0) -> tuple[dict[str, Any], dict[str, Any]]:
    query = f"""
[out:json][timeout:25];
(
  way["building"](around:{QUERY_RADIUS_M},{ORIGIN_LAT},{ORIGIN_LON});
  relation["building"](around:{QUERY_RADIUS_M},{ORIGIN_LAT},{ORIGIN_LON});
  way["highway"](around:{QUERY_RADIUS_M},{ORIGIN_LAT},{ORIGIN_LON});
  way["barrier"="fence"](around:{QUERY_RADIUS_M},{ORIGIN_LAT},{ORIGIN_LON});
  node["natural"="tree"](around:{QUERY_RADIUS_M},{ORIGIN_LAT},{ORIGIN_LON});
  node["power"="pole"](around:{QUERY_RADIUS_M},{ORIGIN_LAT},{ORIGIN_LON});
);
out body;
>;
out skel qt;
""".strip()

    body = urllib.parse.urlencode({"data": query}).encode("utf-8")
    payload = None
    used_url = None
    errors: list[str] = []

    for url in OVERPASS_ENDPOINTS:
        try:
            raw = http_request(
                url,
                data=body,
                timeout=30.0,
                retries=1,
                headers={"Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json"},
            )
            payload = json.loads(raw.decode("utf-8"))
            used_url = url
            break
        except Exception as exc:
            errors.append(f"{url}: {exc}")

    if payload is None:
        return (
            {"buildings": [], "streets": [], "trees": [], "fences": [], "poles": []},
            {"status": "error", "errors": errors},
        )

    nodes: dict[int, tuple[float, float]] = {}
    for el in payload.get("elements", []):
        if el.get("type") == "node" and "lat" in el and "lon" in el:
            nodes[int(el["id"])] = (float(el["lat"]), float(el["lon"]))

    buildings: list[dict[str, Any]] = []
    streets: list[dict[str, Any]] = []
    trees: list[dict[str, Any]] = []
    fences: list[dict[str, Any]] = []
    poles: list[dict[str, Any]] = []

    for el in payload.get("elements", []):
        el_type = el.get("type")
        el_id = el.get("id")
        tags = el.get("tags") or {}

        if el_type == "way" and "building" in tags:
            coords = [nodes[nid] for nid in el.get("nodes", []) if nid in nodes]
            poly = dedupe_closed_ring([round_pt(latlon_to_xz(lat, lon), 2) for lat, lon in coords])
            if len(poly) < 3:
                continue
            cx, cz = polygon_centroid(poly)
            area_sqft = polygon_area_abs(poly)
            tier, role = classify_building((cx, cz), area_sqft, tags)
            y_ground = estimate_ground_y(cz, epqs_offset_ft)
            eave_y, ridge_y, roof_type, height_src = estimate_building_heights(tags, role, y_ground)
            buildings.append({
                "id": f"osm_{el_id}",
                "tier": tier,
                "address": make_building_address(tags),
                "role": role,
                "polygon": poly,
                "yGround": y_ground,
                "eaveY": eave_y,
                "ridgeY": ridge_y,
                "roofType": roof_type,
                "heightSource": height_src,
            })

        elif el_type == "way" and "highway" in tags:
            hw = tags.get("highway", "")
            if hw in ("footway", "path", "steps", "service") and not tags.get("name"):
                continue
            coords = [nodes[nid] for nid in el.get("nodes", []) if nid in nodes]
            line = [round_pt(latlon_to_xz(lat, lon), 2) for lat, lon in coords]
            if len(line) < 2:
                continue
            width_ft = parse_length_ft(tags.get("width")) or (30.0 if hw in ("residential", "secondary", "tertiary") else 18.0)
            avg_z = sum(p[1] for p in line) / len(line)
            streets.append({
                "name": tags.get("name") or f"OSM {hw} ({el_id})",
                "centerline": line,
                "widthFt": round(width_ft, 2),
                "sidewalkWidthFt": 4.0,
                "curbZ": [round(avg_z - width_ft * 0.5, 2), round(avg_z + width_ft * 0.5, 2)],
                "yRoad": round(-2.05 + epqs_offset_ft if avg_z >= 0 else -0.25 + epqs_offset_ft, 2),
            })

        elif el_type == "way" and tags.get("barrier") == "fence":
            coords = [nodes[nid] for nid in el.get("nodes", []) if nid in nodes]
            pts = [round_pt(latlon_to_xz(lat, lon), 2) for lat, lon in coords]
            if len(pts) >= 2:
                fences.append({"id": f"osm_fence_{el_id}", "points": pts})

        elif el_type == "node" and tags.get("natural") == "tree":
            lat, lon = float(el["lat"]), float(el["lon"])
            x, z = latlon_to_xz(lat, lon)
            height_ft = parse_length_ft(tags.get("height"))
            source = "osm" if height_ft is not None else "estimated"
            if height_ft is None:
                height_ft = 24.0
            # Strict contract: exclude anything < 1.0 ft
            if height_ft < 1.0:
                continue
            crown_diam = parse_length_ft(tags.get("diameter_crown"))
            crown_r = round(crown_diam * 0.5, 2) if crown_diam else round(max(height_ft * 0.32, 3.0), 2)
            trunk_h = round(max(height_ft * 0.35, 3.0), 2)
            trees.append({
                "id": f"osm_tree_{el_id}",
                "x": round(x, 2),
                "z": round(z, 2),
                "y": estimate_ground_y(z, epqs_offset_ft),
                "heightFt": round(height_ft, 2),
                "crownR": crown_r,
                "trunkH": trunk_h,
                "style": "oak" if int(el_id) % 2 == 0 else "maple",
                "source": source,
            })

        elif el_type == "node" and tags.get("power") == "pole":
            lat, lon = float(el["lat"]), float(el["lon"])
            x, z = latlon_to_xz(lat, lon)
            poles.append({
                "id": f"osm_pole_{el_id}",
                "x": round(x, 2),
                "z": round(z, 2),
                "yBase": estimate_ground_y(z, epqs_offset_ft),
                "heightFt": 28.0,
            })

    buildings.sort(key=lambda b: (b["tier"], b["id"]))
    status = {
        "status": "ok",
        "endpoint": used_url,
        "counts": {
            "buildings": len(buildings),
            "streets": len(streets),
            "trees": len(trees),
            "fences": len(fences),
            "poles": len(poles),
        },
        "errors": errors,
    }
    return ({"buildings": buildings, "streets": streets, "trees": trees, "fences": fences, "poles": poles}, status)


# ---------------------------------------------------------------------------
# Source 2: NJGIN / NJOGIS Parcels ArcGIS REST
# ---------------------------------------------------------------------------
def fetch_nj_parcels() -> tuple[list[dict[str, Any]], dict[str, Any]]:
    south, west, north, east = world_bbox_to_wgs84(-QUERY_RADIUS_FT, QUERY_RADIUS_FT, -QUERY_RADIUS_FT, QUERY_RADIUS_FT)
    params = {
        "where": "1=1",
        "geometry": f"{west:.7f},{south:.7f},{east:.7f},{north:.7f}",
        "geometryType": "esriGeometryEnvelope",
        "inSR": "4326",
        "spatialRel": "esriSpatialRelIntersects",
        "outFields": "*",
        "returnGeometry": "true",
        "outSR": "4326",
        "f": "json",
    }
    qs = urllib.parse.urlencode(params)
    errors: list[str] = []

    for base_url in NJ_PARCEL_ENDPOINTS:
        url = f"{base_url}?{qs}"
        try:
            data = http_get_json(url, timeout=25.0, retries=1)
            if "error" in data:
                errors.append(f"{base_url}: API error {data['error']}")
                continue
            features = data.get("features") or []
            parcels: list[dict[str, Any]] = []
            for idx, feat in enumerate(features):
                attrs = feat.get("attributes") or feat.get("properties") or {}
                geom = feat.get("geometry") or {}
                rings = geom.get("rings") or []
                if not rings and geom.get("type") == "Polygon":
                    rings = geom.get("coordinates") or []
                if not rings:
                    continue
                outer = rings[0]
                poly = dedupe_closed_ring([round_pt(latlon_to_xz(float(pt[1]), float(pt[0])), 2) for pt in outer])
                if len(poly) < 3:
                    continue
                p_block = attrs.get("PAMS_PIN") or attrs.get("BLOCK") or ""
                p_lot = attrs.get("LOT") or ""
                label = str(attrs.get("PROP_LOC") or attrs.get("STREET_ADDR") or f"{p_block} {p_lot}".strip() or f"Parcel {idx + 1}")
                pid = str(attrs.get("PAMS_PIN") or attrs.get("OBJECTID") or attrs.get("FID") or f"nj_parcel_{idx + 1}")
                parcels.append({
                    "id": pid,
                    "label": label,
                    "polygon": poly,
                })
            return (parcels, {"status": "ok", "endpoint": base_url, "count": len(parcels), "errors": errors})
        except Exception as exc:
            errors.append(f"{base_url}: {exc}")

    return ([], {"status": "error", "count": 0, "errors": errors})


# ---------------------------------------------------------------------------
# Source 3: USGS EPQS Bare-Earth Elevation & 3DEP LiDAR Metadata Check
# ---------------------------------------------------------------------------
def fetch_elevation_and_lidar() -> tuple[dict[str, Any], float]:
    sample_world_pts = [
        ("origin", 0.0, 0.0),
        ("front_street", 17.3, 40.0),
        ("rear_lot", 17.3, -80.0),
        ("flank_left", -40.0, -25.0),
        ("flank_right", 65.0, -25.0),
    ]
    samples: list[dict[str, Any]] = []
    errors: list[str] = []

    for label, wx, wz in sample_world_pts:
        lat, lon = xz_to_latlon(wx, wz)
        qs = urllib.parse.urlencode({
            "x": f"{lon:.7f}",
            "y": f"{lat:.7f}",
            "units": "Feet",
            "wkid": "4326",
            "includeDate": "true",
        })
        try:
            data = http_get_json(f"{USGS_EPQS_URL}?{qs}", timeout=15.0, retries=1)
            val = float(data.get("value", -1e6))
            if val > -1000:
                samples.append({
                    "label": label,
                    "x": wx,
                    "z": wz,
                    "lat": round(lat, 7),
                    "lon": round(lon, 7),
                    "elevFt": round(val, 2),
                    "deltaFromSurveyBaseFt": round(val - SURVEY_BASE_ELEV, 2),
                })
        except Exception as exc:
            errors.append(f"EPQS {label}: {exc}")

    origin_delta = 0.0
    for s in samples:
        if s["label"] == "origin":
            origin_delta = s["deltaFromSurveyBaseFt"]
            break

    # Check if USGS 3DEP LiDAR point cloud metadata is reachable for this bbox
    south, west, north, east = world_bbox_to_wgs84(-QUERY_RADIUS_FT, QUERY_RADIUS_FT, -QUERY_RADIUS_FT, QUERY_RADIUS_FT)
    lidar_meta: dict[str, Any] = {"status": "unchecked", "productCount": 0, "titles": []}
    try:
        qs = urllib.parse.urlencode({
            "datasets": "Lidar Point Cloud (LPC)",
            "bbox": f"{west:.6f},{south:.6f},{east:.6f},{north:.6f}",
            "max": "5",
            "outputFormat": "JSON",
        })
        data = http_get_json(f"{USGS_TNM_LIDAR_URL}?{qs}", timeout=15.0, retries=1)
        items = data.get("items") or []
        lidar_meta = {
            "status": "ok" if items else "empty",
            "productCount": int(data.get("total", len(items))),
            "titles": [str(it.get("title", "")) for it in items[:5]],
        }
    except Exception as exc:
        lidar_meta = {"status": "error", "productCount": 0, "error": str(exc)}

    status = {
        "status": "ok" if samples else "error",
        "surveyBaseElevFt": SURVEY_BASE_ELEV,
        "originDeltaFt": round(origin_delta, 2),
        "samples": samples,
        "lidarMetadata": lidar_meta,
        "errors": errors,
    }
    return (status, 0.0)  # Keep local survey datum unless user explicitly shifts


# ---------------------------------------------------------------------------
# Source 4: High-Res Ortho Tile Mosaic (ESRI World Imagery Zoom-19 3x3)
# ---------------------------------------------------------------------------
def fetch_ortho_mosaic(
    buildings: list[dict[str, Any]],
    parcels: list[dict[str, Any]],
    trees: list[dict[str, Any]],
) -> dict[str, Any]:
    try:
        from PIL import Image, ImageDraw  # type: ignore
    except ImportError:
        print("[ortho] Pillow (PIL) is not installed — skipping tools/gis_cache/ortho_grid.png (JSON/JS outputs unaffected).")
        return {"status": "skipped_no_pillow", "path": None}

    z = CENTER_TILE["z"]
    cx_tile = CENTER_TILE["x"]
    cy_tile = CENTER_TILE["y"]
    r = CENTER_TILE["gridRadius"]
    tile_px = 256
    dim = (2 * r + 1) * tile_px
    mosaic = Image.new("RGBA", (dim, dim), (22, 26, 32, 255))

    fetched = 0
    errors: list[str] = []
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            tx = cx_tile + dx
            ty = cy_tile + dy
            url = ESRI_TILE_URL.format(z=z, x=tx, y=ty)
            try:
                raw = http_request(url, timeout=15.0, retries=1)
                tile_img = Image.open(io.BytesIO(raw)).convert("RGBA")
                mosaic.paste(tile_img, ((dx + r) * tile_px, (dy + r) * tile_px))
                fetched += 1
            except Exception as exc:
                errors.append(f"tile {z}/{tx}/{ty}: {exc}")

    if fetched == 0:
        return {"status": "error", "tilesFetched": 0, "errors": errors}

    # Map world (X, Z) -> mosaic pixel (px, py) using exact tile Mercator coords
    min_tx = cx_tile - r
    min_ty = cy_tile - r
    n_world = 2.0 ** z

    def xz_to_px(wx: float, wz: float) -> tuple[float, float]:
        lat, lon = xz_to_latlon(wx, wz)
        lat_rad = math.radians(lat)
        tx_f = (lon + 180.0) / 360.0 * n_world
        ty_f = (1.0 - math.log(math.tan(lat_rad) + 1.0 / math.cos(lat_rad)) / math.pi) * 0.5 * n_world
        return ((tx_f - min_tx) * tile_px, (ty_f - min_ty) * tile_px)

    overlay = Image.new("RGBA", (dim, dim), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # 10' world (X, Z) grid with major 20' labels
    for gx in range(-220, 261, 10):
        p1 = xz_to_px(float(gx), -260.0)
        p2 = xz_to_px(float(gx), 220.0)
        is_major = (gx % 50 == 0)
        col = (255, 255, 255, 110 if is_major else 45)
        draw.line([p1, p2], fill=col, width=1)
        if gx % 50 == 0:
            lp = xz_to_px(float(gx), 0.0)
            draw.text((lp[0] + 2, lp[1] + 2), f"X={gx}", fill=(255, 255, 200, 220))

    for gz in range(-260, 221, 10):
        p1 = xz_to_px(-220.0, float(gz))
        p2 = xz_to_px(260.0, float(gz))
        is_major = (gz % 50 == 0)
        col = (255, 255, 255, 110 if is_major else 45)
        draw.line([p1, p2], fill=col, width=1)
        if gz % 50 == 0:
            lp = xz_to_px(0.0, float(gz))
            draw.text((lp[0] + 2, lp[1] + 2), f"Z={gz}", fill=(200, 255, 255, 220))

    # Subject 24 Marion Ave lot outline
    lot_pts = [xz_to_px(-10, -80), xz_to_px(40, -80), xz_to_px(40, 20), xz_to_px(-10, 20)]
    draw.polygon(lot_pts, outline=(255, 230, 0, 255), width=2)

    # Parcels (cyan)
    for pcl in parcels:
        pts = [xz_to_px(p[0], p[1]) for p in pcl["polygon"]]
        if len(pts) >= 3:
            draw.polygon(pts, outline=(0, 220, 255, 180), width=1)

    # Buildings (red/orange by tier)
    tier_colors = {
        0: (255, 215, 0, 240),
        1: (255, 80, 60, 230),
        2: (255, 165, 40, 210),
        3: (180, 180, 200, 160),
    }
    for b in buildings:
        pts = [xz_to_px(p[0], p[1]) for p in b["polygon"]]
        if len(pts) >= 3:
            draw.polygon(pts, outline=tier_colors.get(b["tier"], (255, 120, 120, 200)), width=2)

    # Trees (green circles)
    px_per_ft = tile_px / CENTER_TILE["tileFt"]
    for t in trees:
        tx_px, ty_px = xz_to_px(t["x"], t["z"])
        rad = max(3.0, t["crownR"] * px_per_ft)
        draw.ellipse([tx_px - rad, ty_px - rad, tx_px + rad, ty_px + rad], outline=(80, 255, 120, 220), width=2)

    # World origin marker
    ox, oy = xz_to_px(0.0, 0.0)
    draw.ellipse([ox - 4, oy - 4, ox + 4, oy + 4], fill=(255, 255, 0, 255))

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    out = Image.alpha_composite(mosaic, overlay).convert("RGB")
    out.save(OUT_ORTHO_PATH)
    return {"status": "ok", "tilesFetched": fetched, "path": str(OUT_ORTHO_PATH), "errors": errors}


# ---------------------------------------------------------------------------
# Output Formatters & Schema Validator
# ---------------------------------------------------------------------------
def build_neighborhood_gis(
    sources_used: list[str],
    buildings: list[dict[str, Any]],
    streets: list[dict[str, Any]],
    parcels: list[dict[str, Any]],
    trees: list[dict[str, Any]],
) -> dict[str, Any]:
    filtered_trees = [t for t in trees if float(t.get("heightFt", 0.0)) >= 1.0]
    return {
        "meta": {
            "generatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
            "sources": sources_used,
            "crs": "24_MARION_WORLD_FT (WGS84 local tangent ENU rotated by xAxisAzimuthDeg)",
            "originLat": ORIGIN_LAT,
            "originLon": ORIGIN_LON,
            "xAxisAzimuthDeg": AZ_X_DEG,
        },
        "buildings": buildings,
        "streets": streets,
        "parcels": parcels,
        "trees": filtered_trees,
    }


def validate_schema(doc: dict[str, Any]) -> list[str]:
    errs: list[str] = []
    for key in ("meta", "buildings", "streets", "parcels", "trees"):
        if key not in doc:
            errs.append(f"Missing top-level key: {key}")
    meta = doc.get("meta", {})
    for key in ("generatedAt", "sources", "crs", "originLat", "originLon", "xAxisAzimuthDeg"):
        if key not in meta:
            errs.append(f"Missing meta key: {key}")
    for b in doc.get("buildings", []):
        for key in ("id", "tier", "address", "role", "polygon", "yGround", "eaveY", "ridgeY", "roofType", "heightSource"):
            if key not in b:
                errs.append(f"Building {b.get('id')} missing {key}")
        if b.get("heightSource") not in ("lidar", "osm", "estimated"):
            errs.append(f"Building {b.get('id')} invalid heightSource: {b.get('heightSource')}")
    for s in doc.get("streets", []):
        for key in ("name", "centerline", "widthFt", "sidewalkWidthFt", "curbZ", "yRoad"):
            if key not in s:
                errs.append(f"Street {s.get('name')} missing {key}")
    for p in doc.get("parcels", []):
        for key in ("id", "label", "polygon"):
            if key not in p:
                errs.append(f"Parcel {p.get('id')} missing {key}")
    for t in doc.get("trees", []):
        for key in ("id", "x", "z", "y", "heightFt", "crownR", "trunkH", "style", "source"):
            if key not in t:
                errs.append(f"Tree {t.get('id')} missing {key}")
        if float(t.get("heightFt", 0.0)) < 1.0:
            errs.append(f"Tree {t.get('id')} violates heightFt >= 1.0: {t.get('heightFt')}")
    return errs


def write_js_module(doc: dict[str, Any], path: pathlib.Path) -> None:
    header = (
        "/**\n"
        " * Generated by tools/fetch_gis_context.py (Phase 0A — Project NJ 2027).\n"
        " * Matches NEIGHBORHOOD_GIS schema in docs/PLAN_SURROUNDINGS.md.\n"
        " */\n\n"
        "export const NEIGHBORHOOD_GIS = "
    )
    body = json.dumps(doc, indent=2)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(header + body + ";\n", encoding="utf-8")


# ---------------------------------------------------------------------------
# Offline Dry-Run Self-Test
# ---------------------------------------------------------------------------
def run_dry_run() -> int:
    test_pts = [
        (0.0, 0.0),
        (36.0, 0.0),
        (-10.0, 20.0),
        (40.0, -80.0),
        (-250.0, -250.0),
        (250.0, 250.0),
        (17.333, 42.5),
        (-47.76, -80.5),
        (86.7, 138.3),
        (25.63, -15.81),
    ]
    max_err_ft = 0.0
    for wx, wz in test_pts:
        lat, lon = xz_to_latlon(wx, wz)
        rx, rz = latlon_to_xz(lat, lon)
        err = math.hypot(rx - wx, rz - wz)
        if err > max_err_ft:
            max_err_ft = err

    # Verify consistency vs PROJECT.geo.latitude/longitude & centerTile
    ref_x, ref_z = latlon_to_xz(REF_LAT, REF_LON)
    tile_lat, tile_lon = tile_to_latlon(CENTER_TILE["z"], CENTER_TILE["x"] + 0.5, CENTER_TILE["y"] + 0.5)
    tile_x, tile_z = latlon_to_xz(tile_lat, tile_lon)
    tile_delta = math.hypot(tile_x - CENTER_TILE["centerXZ"][0], tile_z - CENTER_TILE["centerXZ"][1])

    # Validate mock NEIGHBORHOOD_GIS schema & tree height filter (< 1.0' dropped)
    sample_trees = [
        {"id": "t_drop", "x": 0.0, "z": 10.0, "y": -1.0, "heightFt": 0.8, "crownR": 1.0, "trunkH": 0.3, "style": "bush", "source": "estimated"},
        {"id": "t_keep", "x": 16.0, "z": 22.0, "y": -1.6, "heightFt": 24.0, "crownR": 8.0, "trunkH": 8.5, "style": "oak", "source": "estimated"},
    ]
    doc = build_neighborhood_gis(
        sources_used=["dry_run_offline"],
        buildings=[{
            "id": "dry_bldg_1",
            "tier": 1,
            "address": "25 Marion Ave",
            "role": "opposite",
            "polygon": [[-1.8, 80.8], [37.0, 80.8], [37.0, 133.1], [-1.8, 133.1]],
            "yGround": -2.0,
            "eaveY": 26.0,
            "ridgeY": 34.0,
            "roofType": "gabled",
            "heightSource": "estimated",
        }],
        streets=[{
            "name": "Marion Avenue",
            "centerline": [[-135.0, 42.85], [165.0, 42.85]],
            "widthFt": 30.0,
            "sidewalkWidthFt": 4.0,
            "curbZ": [27.85, 57.85],
            "yRoad": -2.05,
        }],
        parcels=[{
            "id": "dry_parcel_1",
            "label": "24 Marion Ave (Block 3503 Lot 10)",
            "polygon": [[-10.0, -80.0], [40.0, -80.0], [40.0, 20.0], [-10.0, 20.0]],
        }],
        trees=sample_trees,
    )
    schema_errs = validate_schema(doc)

    ok = max_err_ft < 0.001 and len(schema_errs) == 0 and len(doc["trees"]) == 1
    print(f"[dry-run] round-trip max error: {max_err_ft:.12f} ft ({'PASS' if max_err_ft < 0.001 else 'FAIL'} < 0.001 ft)")
    print(f"[dry-run] REF_LAT/LON offset from origin: (X={ref_x:.2f}', Z={ref_z:.2f}')")
    print(f"[dry-run] centerTile projected: (X={tile_x:.2f}', Z={tile_z:.2f}') vs project.js {CENTER_TILE['centerXZ']} (delta={tile_delta:.2f}')")
    print(f"[dry-run] tree filter (>= 1.0'): kept {len(doc['trees'])}/{len(sample_trees)} ({'PASS' if len(doc['trees']) == 1 else 'FAIL'})")
    print(f"[dry-run] schema validation: {'PASS' if not schema_errs else 'FAIL: ' + '; '.join(schema_errs)}")
    return 0 if ok else 1


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch keyless GIS context for 24 Marion Ave (Project NJ 2027).")
    parser.add_argument("--dry-run", action="store_true", help="Run offline projection & schema self-tests without network calls.")
    args = parser.parse_args()

    if args.dry_run:
        return run_dry_run()

    print("Project NJ 2027 — Fetching keyless GIS context around 24 Marion Ave...")
    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    elev_status, epqs_offset_ft = fetch_elevation_and_lidar()
    print(f"  [1/4] USGS EPQS/3DEP: {elev_status['status']} (samples={len(elev_status['samples'])}, lidar={elev_status['lidarMetadata']['status']})")

    osm_data, osm_status = fetch_overpass(epqs_offset_ft=epqs_offset_ft)
    print(f"  [2/4] OSM Overpass:   {osm_status['status']} ({osm_status.get('counts', {})})")

    parcels, parcel_status = fetch_nj_parcels()
    print(f"  [3/4] NJGIN Parcels:  {parcel_status['status']} (count={parcel_status.get('count', 0)})")

    ortho_status = fetch_ortho_mosaic(osm_data["buildings"], parcels, osm_data["trees"])
    print(f"  [4/4] ESRI Ortho:     {ortho_status['status']}")

    sources_used = [
        name for name, st in (
            ("osm_overpass", osm_status),
            ("njgin_parcels", parcel_status),
            ("usgs_epqs", elev_status),
            ("esri_world_imagery_z19", ortho_status),
        )
        if st.get("status") == "ok"
    ]

    doc = build_neighborhood_gis(
        sources_used=sources_used,
        buildings=osm_data["buildings"],
        streets=osm_data["streets"],
        parcels=parcels,
        trees=osm_data["trees"],
    )
    schema_errs = validate_schema(doc)
    write_js_module(doc, OUT_JS_PATH)

    south, west, north, east = world_bbox_to_wgs84(-QUERY_RADIUS_FT, QUERY_RADIUS_FT, -QUERY_RADIUS_FT, QUERY_RADIUS_FT)
    report = {
        "generatedAt": doc["meta"]["generatedAt"],
        "origin": {"lat": ORIGIN_LAT, "lon": ORIGIN_LON, "xAxisAzimuthDeg": AZ_X_DEG, "surveyBaseElevFt": SURVEY_BASE_ELEV},
        "bboxWgs84": {"south": round(south, 7), "west": round(west, 7), "north": round(north, 7), "east": round(east, 7)},
        "counts": {
            "buildings": len(doc["buildings"]),
            "streets": len(doc["streets"]),
            "parcels": len(doc["parcels"]),
            "trees": len(doc["trees"]),
            "fences": len(osm_data["fences"]),
            "poles": len(osm_data["poles"]),
        },
        "sources": {
            "osm_overpass": osm_status,
            "njgin_parcels": parcel_status,
            "usgs_epqs_lidar": elev_status,
            "esri_ortho": ortho_status,
        },
        "schemaErrors": schema_errs,
        "outputs": {
            "neighborhoodJs": str(OUT_JS_PATH),
            "reportJson": str(OUT_REPORT_PATH),
            "orthoPng": ortho_status.get("path"),
        },
    }
    OUT_REPORT_PATH.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(f"Wrote {OUT_JS_PATH}")
    print(f"Wrote {OUT_REPORT_PATH}")
    if schema_errs:
        print("Schema warnings:", schema_errs, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
