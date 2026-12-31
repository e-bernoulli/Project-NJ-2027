#!/usr/bin/env python3
"""
Automated Context Accuracy Verifier for Project NJ 2027 (Phase 3A).
Verifies Sheet A1 surveyed site alignment (<= 5" = 0.417 ft), 3x3 surrounding
building roof types, demolished-ID exclusion, >= 1.0' tree/bush heights,
uniform 6'-0" fences, solid opaque neighbor materials, and 4096 shadow map.

Uses `node --input-type=module` to evaluate REAL exported values from
src/data/site.js and src/data/neighborhood_details.js (zero third-party deps).
"""
import json
import math
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data"
ENGINE = ROOT / "src" / "engine"
MAIN_JS = ROOT / "src" / "main.js"

TOL_FT = 5.0 / 12.0  # 5" = 0.4167 ft
TOL_IN = 5.0
VALID_ROOF_TYPES = {"gable", "gabled", "hip", "flat", "shed", "mansard", "cross_gable"}
DEMOLISHED_IDS = ("osm_806098209", "osm_806098210", "806098209", "806098210")
SURROUNDING_8_HOMES = (
    "neighbor_left",
    "neighbor_right",
    "across_left",
    "across_center",
    "across_right",
    "rear_left",
    "rear_center",
    "rear_right",
)


def load_js_exports() -> dict:
    site_url = (DATA / "site.js").resolve().as_uri()
    details_url = (DATA / "neighborhood_details.js").resolve().as_uri()
    script = (
        f"import {{ SITE }} from '{site_url}';\n"
        f"import {{ NEIGHBORHOOD_DETAILS }} from '{details_url}';\n"
        "process.stdout.write(JSON.stringify({ SITE, NEIGHBORHOOD_DETAILS }));\n"
    )
    res = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(res.stdout)


def dwelling_x_bounds(d: dict) -> tuple[float, float]:
    xs = []
    for b in d.get("boxes", []):
        xs.extend([b["x1"], b["x2"]])
    for pt in d.get("polygon", []):
        xs.append(pt[0])
    if not xs and "roofBounds" in d:
        xs.extend([d["roofBounds"]["x1"], d["roofBounds"]["x2"]])
    return min(xs), max(xs)


def main() -> int:
    data = load_js_exports()
    site = data["SITE"]
    details = data["NEIGHBORHOOD_DETAILS"]

    site_text = (DATA / "site.js").read_text(encoding="utf-8")
    details_text = (DATA / "neighborhood_details.js").read_text(encoding="utf-8")
    materials_text = (ENGINE / "materials.js").read_text(encoding="utf-8")
    main_text = MAIN_JS.read_text(encoding="utf-8")

    # Lookup all dwellings by id
    all_dwellings = (
        site.get("adjacentDwellings", [])
        + site.get("oppositeDwellings", [])
        + site.get("rearDwellings", [])
    )
    by_id = {d["id"]: d for d in all_dwellings}

    # --- 1. Sheet A1 Surveyed Alignment (tolerance <= 5" = 0.417 ft) ---
    ss = site["streetscape"]
    near_sw = ss["nearSidewalk"]
    near_curb = ss["nearCurb"]

    # Nearest utility pole to Sheet A1 UP (17.85, 26.45)
    poles = ss.get("utilityPoles", [])
    pole = min(poles, key=lambda p: math.hypot(p["x"] - 17.85, p["z"] - 26.45))
    pole_dist_ft = math.hypot(pole["x"] - 17.85, pole["z"] - 26.45)

    # Flanking left wall segments & overall max X, flanking right wall min X
    nl = by_id["neighbor_left"]
    nl_boxes = nl["boxes"]
    nl_main_x = max(b["x2"] for b in nl_boxes if b["z1"] <= -30 and b["z2"] >= -1)
    nl_front_x = max(b["x2"] for b in nl_boxes if b["z2"] > 0)
    nl_rear_x = max(b["x2"] for b in nl_boxes if b["z1"] < -40)
    _, nl_max_x = dwelling_x_bounds(nl)

    nr = by_id["neighbor_right"]
    nr_min_x, _ = dwelling_x_bounds(nr)

    # Right-edge hedge near x1=39.8, x2=42.3, z1=-0.1, z2=22.8
    hedges = site.get("landscaping", {}).get("hedges", [])
    right_hedge = min(
        hedges,
        key=lambda h: abs(h["x1"] - 39.8) + abs(h["z2"] - 22.8),
    )

    dim_checks = [
        ("A1 nearSidewalk z1 (23.250')", near_sw["z1"], 23.250),
        ("A1 nearSidewalk z2 (27.167')", near_sw["z2"], 27.167),
        ("A1 nearCurb z1 (27.167')", near_curb["z1"], 27.167),
        ("A1 nearCurb z2 (27.667')", near_curb["z2"], 27.667),
        ("A1 Front Utility Pole offset from (17.85, 26.45)", pole_dist_ft, 0.000),
        ("A1 neighbor_left overall max X (-11.700')", nl_max_x, -11.700),
        ("A1 neighbor_left main_wall max X (-11.700')", nl_main_x, -11.700),
        ("A1 neighbor_left front_bay max X (-12.730')", nl_front_x, -12.730),
        ("A1 neighbor_left rear_wing max X (-12.380')", nl_rear_x, -12.380),
        ("A1 neighbor_right min X (44.180')", nr_min_x, 44.180),
        ("A1 Right-Edge Hedge x1 (39.800')", right_hedge["x1"], 39.800),
        ("A1 Right-Edge Hedge x2 (42.300')", right_hedge["x2"], 42.300),
        ("A1 Right-Edge Hedge z1 (-0.100')", right_hedge["z1"], -0.100),
        ("A1 Right-Edge Hedge z2 (22.800')", right_hedge["z2"], 22.800),
    ]

    # --- 2-7. Structural, Semantic & Engine Checks ---
    homes_present = [hid for hid in SURROUNDING_8_HOMES if hid in by_id]
    invalid_roofs = [
        f"{d['id']}:{d.get('roofType')}"
        for d in all_dwellings
        if d.get("roofType") not in VALID_ROOF_TYPES
    ]
    rear_center_roof = by_id.get("rear_center", {}).get("roofType")

    raw_and_json = site_text + "\n" + details_text + "\n" + json.dumps(data)
    found_demo_ids = [did for did in DEMOLISHED_IDS if did in raw_and_json]

    trees = site.get("landscaping", {}).get("trees", [])
    bad_trees = [t for t in trees if not (isinstance(t.get("heightFt"), (int, float)) and t["heightFt"] >= 1.0)]
    min_tree_h = min((t.get("heightFt", 0.0) for t in trees), default=0.0)

    bushes = details.get("bushes", [])
    bad_bushes = [b for b in bushes if not (isinstance(b.get("heightFt"), (int, float)) and b["heightFt"] >= 1.0)]
    min_bush_h = min((b.get("heightFt", 0.0) for b in bushes), default=0.0)

    fences = details.get("fences", [])
    bad_fences = [
        f.get("id", "?")
        for f in fences
        if not (
            isinstance(f.get("heightFt"), (int, float))
            and abs(f["heightFt"] - 6.0) < 1e-6
            and len(f.get("points", [])) >= 2
        )
    ]

    def mat_opaque(mat_name: str) -> bool:
        m = re.search(rf"\b{mat_name}\s*:\s*new\s+THREE\.MeshStandardMaterial\(\{{(.*?)\}}\)", materials_text, re.S)
        if not m:
            return False
        blk = m.group(1)
        has_trans_false = bool(re.search(r"\btransparent\s*:\s*false\b", blk))
        has_opacity_one = bool(re.search(r"\bopacity\s*:\s*1(?:\.0+)?\b", blk))
        return has_trans_false and has_opacity_one

    mat_mass_ok = mat_opaque("neighborMass")
    mat_roof_ok = mat_opaque("neighborRoof")

    shadow_match = re.search(
        r"const\s+shadowSize\s*=\s*Math\.min\(\s*4096\s*,\s*this\.renderer\.capabilities\.maxTextureSize[^)]*\);\s*"
        r"this\.sunLight\.shadow\.mapSize\.set\(\s*shadowSize\s*,\s*shadowSize\s*\)",
        main_text,
        re.S,
    )
    shadow_ok = bool(shadow_match)

    rule_checks = [
        ("8 Surrounding Homes Present", f"{len(homes_present)}/8", "8/8", len(homes_present) == 8),
        ("All Dwelling/Garage roofType Valid", f"{len(all_dwellings) - len(invalid_roofs)}/{len(all_dwellings)}", "all valid", len(invalid_roofs) == 0),
        ("rear_center roofType === 'flat'", str(rear_center_roof), "flat", rear_center_roof == "flat"),
        ("Zero Demolished Subject-Lot IDs", f"{len(found_demo_ids)} found", "0 found", len(found_demo_ids) == 0),
        ("SITE.landscaping.trees heightFt >= 1.0'", f"{len(trees)} min={min_tree_h:.1f}'", ">= 1.0'", len(trees) > 0 and len(bad_trees) == 0),
        ("NEIGHBORHOOD_DETAILS.bushes heightFt >= 1.0'", f"{len(bushes)} min={min_bush_h:.1f}'", ">= 1.0'", len(bushes) > 0 and len(bad_bushes) == 0),
        ("NEIGHBORHOOD_DETAILS.fences 6.0' & >=2 pts", f"{len(fences) - len(bad_fences)}/{len(fences)}", "all 6.0'", len(fences) > 0 and len(bad_fences) == 0),
        ("materials.js neighborMass opaque (1.0)", "opaque" if mat_mass_ok else "invalid", "opaque", mat_mass_ok),
        ("materials.js neighborRoof opaque (1.0)", "opaque" if mat_roof_ok else "invalid", "opaque", mat_roof_ok),
        ("main.js shadow.mapSize 4096 capped", "4096/cap" if shadow_ok else "missing", "4096/cap", shadow_ok),
    ]

    all_pass = True
    max_err_in = 0.0

    print(f"{'Context Alignment Check (<= 5.00\" / 0.417\')':<50} {'Model':>9} {'Ref':>9} {'Err(in)':>8} {'Status'}")
    print("-" * 86)
    for name, mod, ref in dim_checks:
        err_ft = abs(mod - ref)
        err_in = err_ft * 12.0
        max_err_in = max(max_err_in, err_in)
        ok = err_ft <= TOL_FT
        if not ok:
            all_pass = False
        print(f"{name:<50} {mod:9.3f} {ref:9.3f} {err_in:7.2f}\" {'PASS' if ok else 'FAIL'}")

    print("-" * 86)
    print(f"{'Context Structural / Engine Check':<50} {'Actual':>14} {'Expected':>12} {'Status'}")
    print("-" * 86)
    for name, actual, expected, ok in rule_checks:
        if not ok:
            all_pass = False
        print(f"{name:<50} {actual:>14} {expected:>12} {'PASS' if ok else 'FAIL'}")

    total = len(dim_checks) + len(rule_checks)
    passed = sum(1 for _, mod, ref in dim_checks if abs(mod - ref) <= TOL_FT) + sum(1 for _, _, _, ok in rule_checks if ok)
    print("-" * 86)
    print(
        f"Context Checks: {passed}/{total} PASS | Max Alignment Error: {max_err_in:.2f}\" "
        f"(Target: <= {TOL_IN:.2f}\") -> {'ALL PASS' if all_pass else 'FAILED'}"
    )
    return 0 if all_pass else 1


if __name__ == "__main__":
    raise SystemExit(main())
