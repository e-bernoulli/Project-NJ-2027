#!/usr/bin/env python3
"""
Builds a 100% self-contained, single-file HTML version of the 24 Marion Ave 3D Model
for double-click file:// opening in Safari (macOS/iOS), Chrome, Firefox, and Edge
with ZERO external servers, ZERO ES-module CORS issues, and ZERO internet access.

Output: dist/24_Marion_Ave_3D_Model.html
"""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT_HTML = DIST / "24_Marion_Ave_3D_Model.html"


def convert_three_esm_to_iife(src: str) -> str:
    """Convert Three.js r170 ES module (single trailing export{...};) to a classic IIFE."""
    m = re.search(r"export\s*\{([^}]+)\}\s*;?\s*$", src)
    if not m:
        raise RuntimeError("Could not locate trailing export{...} in three.module.min.js")
    body = src[: m.start()]
    pairs = []
    for item in m.group(1).split(","):
        item = item.strip()
        if not item:
            continue
        if " as " in item:
            local, exported = [x.strip() for x in item.split(" as ", 1)]
            pairs.append(f"{exported}:{local}")
        else:
            pairs.append(f"{item}:{item}")
    return f"const THREE = (function(){{\n{body}\nreturn {{{','.join(pairs)}}};\n}})();"


def wrap_module(rel_path: str, exports: list[str]) -> str:
    """Strip ES import/export syntax and wrap a source module in an isolated IIFE."""
    code = (ROOT / rel_path).read_text(encoding="utf-8")
    # Remove import statements (single- or multi-line)
    code = re.sub(r"^\s*import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*$", "", code, flags=re.M)
    # Remove export keywords on declarations
    code = re.sub(r"^\s*export\s+(?=(const|let|var|function|class)\b)", "", code, flags=re.M)
    if exports:
        lhs = ", ".join(exports)
        return f"// === {rel_path} ===\nconst {{{lhs}}} = (function(){{\n{code}\nreturn {{{lhs}}};\n}})();\n"
    return f"// === {rel_path} ===\n(function(){{\n{code}\n}})();\n"


def encode_overlays() -> str:
    """Base64-encode all 5 pixel-registered PDF overlay PNGs into window.__INLINE_OVERLAYS."""
    overlay_dir = ROOT / "assets" / "overlays"
    mapping = {}
    for png in sorted(overlay_dir.glob("*.png")):
        key = f"./assets/overlays/{png.name}"
        b64 = base64.b64encode(png.read_bytes()).decode("ascii")
        mapping[key] = f"data:image/png;base64,{b64}"
        print(f"  Embedded {key:<42} ({len(b64) / 1024 / 1024:.2f} MB base64)")
    return f"window.__INLINE_OVERLAYS = {json.dumps(mapping)};\n"


def build():
    DIST.mkdir(parents=True, exist_ok=True)
    print("Building self-contained standalone HTML...")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "src" / "styles.css").read_text(encoding="utf-8")
    three_src = (ROOT / "vendor" / "three" / "three.module.min.js").read_text(encoding="utf-8")

    three_iife = convert_three_esm_to_iife(three_src)
    overlays_js = encode_overlays()
    tesla_path = ROOT / "assets" / "models" / "tesla_model_y_2021.json"
    tesla_js = ""
    if tesla_path.exists():
        raw_t = tesla_path.read_text(encoding="utf-8")
        tesla_js = f"window.__INLINE_TESLA_MODEL_Y = {raw_t};\n"
        print(f"  Embedded ./assets/models/tesla_model_y_2021.json ({len(raw_t)/1024:.1f} KB)")

    modules = [
        ("src/data/project.js", ["PROJECT"]),
        ("src/data/site.js", ["SITE"]),
        ("src/data/neighborhood_details.js", ["NEIGHBORHOOD_DETAILS"]),
        ("src/data/floor0_basement.js", ["FLOOR0_BASEMENT"]),
        ("src/data/floor1_first.js", ["FLOOR1_FIRST"]),
        ("src/data/floor2_second.js", ["FLOOR2_SECOND"]),
        ("src/data/floor3_attic_roof.js", ["FLOOR3_ATTIC"]),
        ("src/engine/materials.js", ["createMaterials"]),
        ("src/engine/camera.js", ["CameraController"]),
        (
            "src/engine/solar.js",
            [
                "getEasternUtcOffset",
                "dayOfYear",
                "monthDayFromDoy",
                "computeSunPosition",
                "sunDirectionVector",
                "azimuthToCompass",
                "formatHour",
                "computeSolarArcPoints",
            ],
        ),
        ("src/engine/measure.js", ["MeasureTool", "formatFeetInches"]),
        (
            "src/engine/context.js",
            [
                "buildPolygonBuilding",
                "buildExteriorStair",
                "buildFenceRuns",
                "buildCalibratedTree",
                "buildContextDetails",
                "setNeighborOpacity",
            ],
        ),
        (
            "src/engine/builder.js",
            [
                "makeBox",
                "makeTriPlane",
                "makeQuadPlane",
                "buildSite",
                "buildGeoGround",
                "buildWallWithOpenings",
                "buildDoors",
                "buildWindows",
                "buildStairs",
                "buildRailings",
                "buildBuiltIns",
                "buildPdfOverlay",
                "buildFloorLevel",
            ],
        ),
        ("src/engine/roof.js", ["buildRoof"]),
        ("src/engine/vehicle.js", ["buildTeslaModelY"]),
        ("src/main.js", []),
    ]

    app_bundle = "\n".join(wrap_module(p, ex) for p, ex in modules)
    full_js = (
        "(function(){\n'use strict';\n"
        + overlays_js
        + tesla_js
        + three_iife
        + "\n"
        + app_bundle
        + "\n})();"
    )
    # Prevent any accidental </script> sequence inside JS strings from closing the tag
    full_js = re.sub(r"</script", r"<\/script", full_js, flags=re.I)

    # Inline stylesheet & remove importmap + external module script
    out = re.sub(
        r'<link\s+rel="stylesheet"\s+href="\./src/styles\.css"\s*/?>',
        lambda _: f"<style>\n{css}\n  </style>",
        html,
    )
    out = re.sub(r'\s*<script\s+type="importmap">[\s\S]*?</script>', "", out)
    out = re.sub(
        r'<script\s+type="module"\s+src="\./src/main\.js"\s*></script>',
        lambda _: f"<script>\n{full_js}\n  </script>",
        out,
    )

    OUT_HTML.write_text(out, encoding="utf-8")
    size_mb = OUT_HTML.stat().st_size / (1024 * 1024)
    print(f"Created {OUT_HTML} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    build()
