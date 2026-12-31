# Workspace Agent Guide — Project NJ 2027 (24 Marion Ave 3D Model)

This file is the canonical project memory for **Project NJ 2027** (`https://github.com/e-bernoulli/Project-NJ-2027`, live at `https://e-bernoulli.github.io/Project-NJ-2027/`). Read this file, [`CHANGELOG.md`](./CHANGELOG.md), and [`docs/WORKFLOW.md`](./docs/WORKFLOW.md) before modifying geometry, materials, overlays, or UI.

---

## 1. Non-Negotiable Project Rules

1. **PDF-Only Source of Truth:** All building geometry MUST come strictly from `source/24_Marion_Ave_Plans.pdf` (10-sheet Arch D set, V.C.A. Group `WR-23-02`, Marl Martins survey). **Never copy or reference legacy `.html` files** in the parent Google Drive `24 Marion Ave/` folder.
2. **Sub-0.50" Building Accuracy:** All building walls, cantilevers, openings, floor datums, stairs, balconies, and roof lines must stay within **`≤ 0.50"`** of the PDF CAD vectors (current baseline: **39/39 checks PASS, `0.08"` max deviation**). Looser approximate dimensions are explicitly approved for neighborhood context (Marion Ave streetscape, opposite sidewalk, trees/shrubs, neighbor heights).
3. **Plan-vs-Elevation Conflict Policy:** Follow **PDF plan vectors** for horizontal positions (`< 0.50"` overlay registration) and **Sheet A1 Elevations** for vertical heights. Log every discovered discrepancy in `PROJECT.verificationLog` (`src/data/project.js`).
4. **100% Self-Contained Offline App:** Zero external CDNs and zero Node/npm dependencies. Three.js r170 is vendored at `vendor/three/three.module.min.js`. Serve locally via `python3 serve.py`.
5. **Visual Verification Required:** Never claim a visual or geometry edit is fixed without inspecting a fresh render (run `python3 tools/verify_accuracy.py` and `bash tools/capture_renders.sh`).

---

## 2. Unified 3D World Coordinate System (`1.0 unit = 1'-0"`, Y-Up)

| Axis / Origin | Definition | Key Coordinates |
|---|---|---|
| **X = 0.000** | Unit A front-left exterior brick face | Lot: `-10.000..+40.000` (50' wide) · 1st/2nd FL left cantilever: `-2.000` · Party CL: `17.333` · Right Unit B face: `36.000` |
| **Z = 0.000** | Front main masonry wall (20' setback) | Rear lot: `-80.000` · Bsmt rear brick: `-55.000` · 1st/2nd Hardie rear: `-54.673` · Front 1st/2nd bay: `+2.000` · Front lot / Marion Ave ROW: `+20.000..+65.500` |
| **Y = 0.000** | Survey Elevation `249.67'` (Avg Existing Grade / Rear Garage Slab) | Street road `-2.05'` · Near sidewalk `-1.65'` · Garage front `-0.250'` · Hallway `+0.500'` · Bsmt Rear `+1.167'` · Bsmt Clg `+9.167'` · **1st FL `+10.333'` (`260.00'`)** · 1st Clg `+19.333'` · **2nd FL `+20.500'` (`270.17'`)** · 2nd Clg `+29.500'` · **Attic FL `+30.667'` (`280.33'`)** · Attic Clg `+38.667'` · Roof Eave `+29.650'` · Cap Eave `+39.690'` · **Roof Peak `+40.250'`** (`40'-7"` above front grade) |

### Geographic Location & Calibrated WGS84 Orientation (Satellite + OSM Verified)
- **Parcel Location:** `40.82962° N, 73.98159° W` (24 Marion Ave, Cliffside Park, NJ 07010 · Block 3503, Lot 10 · R2 Zone; Origin `(X=0, Z=0)` at `40.8296499° N, -73.9814815° W`).
- **True North Calibration:** Sheet A1 prints 1920s NJ deed bearing `N 31°40'00" W` (`328.33°`), which has a `21.35°` historical meridian offset vs. true WGS84 geodetic north. Real OSM building footprints & ESRI zoom-19 Satellite imagery (`tile 19/154400/196897`) establish exact Marion Ave True Azimuth **`xAxisAzimuthDeg = 306.978°`** (`N 53.02° W`):
  - `+Z` (Front / Marion Ave / Roof Balconies): **N 37.0° E** (`36.98°` NE — morning sunrise)
  - `-Z` (Rear / Patios & 1st FL Decks): **S 37.0° W** (`216.98°` SW — afternoon/sunset)
  - `-X` (Left / Unit A 8'–10' side yard): **S 53.0° E** (`126.98°` SE — morning & midday sun)
  - `+X` (Right / Unit B 4' side yard): **N 53.0° W** (`306.98°` NW — shade side)
  - Unit vectors in `(X, Z)`: `northVec = [+0.60151, +0.79886]`, `eastVec = [-0.79886, +0.60151]`.
- **Live Map / Earth Tiles:** 3×3 grid around zoom-19 tile `(154400, 196897)` (`tileFt = 189.284`, `centerXZ = [25.63, -15.81]`) using ESRI `World_Imagery` (Earth) and ESRI `World_Topo_Map` (Map View with parcels & street names) — both return `Access-Control-Allow-Origin: *` with zero API key on `file://` in Safari and Chrome.

---

## 3. Registered PDF Overlay Sheet Origins (9 Total: 5 Plans + 4 Vertical Elevations)

All 9 PNGs live in `assets/overlays/` and map to exact world bounds via `PROJECT.pdfRegistration` (`src/data/project.js`):

| Overlay Key | Sheet & Scale | Orientation / Plane | World Bounds |
|---|---|---|---|
| `a1Site` | A1 Schematic Site (`1"=10'`, `7.2 pt/ft`) | Horizontal (`XZ`) | `X=[-25, 55], Z=[-85, 35]` |
| `a2Basement` | A2 Basement (`1/4"=1'`, `18.0 pt/ft`) | Horizontal (`XZ`) | `X=[-6, 42], Z=[-66, 6]` |
| `a4Floor1` | A4 1st Floor (`1/4"=1'`, `18.0 pt/ft`) | Horizontal (`XZ`) | `X=[-6, 42], Z=[-66, 6]` |
| `a4Floor2` | A4 2nd Floor (`1/4"=1'`, `18.0 pt/ft`) | Horizontal (`XZ`) | `X=[-6, 42], Z=[-66, 6]` |
| `a5Attic` | A5 Attic/Roof (`1/4"=1'`, `18.0 pt/ft`) | Horizontal (`XZ`) | `X=[-6, 42], Z=[-64, 8]` |
| `a1ElevFront` | A1 Front Elevation (`3/16"=1'`, `13.5 pt/ft`) | Vertical (`front`, `Z=+2.25`) | `u(X)=[-9, 47], y=[-5.95, 40.95]` |
| `a1ElevRear` | A1 Rear Elevation (`3/16"=1'`, `13.5 pt/ft`) | Vertical (`rear`, `Z=-63.25`) | `u(X)=[-11.5, 48], y=[-5.85, 40.95]` |
| `a1ElevRight` | A1 Right Elevation (`3/16"=1'`, `13.5 pt/ft`) | Vertical (`right`, `X=+37.25`) | `u(Z)=[-72, 11], y=[-5.80, 40.60]` |
| `a1ElevLeft` | A1 Left Elevation (`1/8"=1'`, `9.0 pt/ft`) | Vertical (`left`, `X=-3.25`) | `u(Z)=[-69.6, 14], y=[-6.50, 40.70]` |

---

## 4. Logged Conflicts & Architectural Decisions

- **`CONFLICT-01` (Garage Door Height):** Modeled `8'-0"` high per Sheet A1 Front Elevation (vector measured `8'-0.1"`) rather than A2 plan note `7'-0"`.
- **`CONFLICT-02` (1st FL Rear Sliders):** Modeled `8'-0" × 7'-0"` (`ANDERSEN FWG 80611`) on both Unit A and Unit B per A4 vector openings (both exactly `8.000'`) and A1 Rear Elevation rather than Unit B's `72"×84"` text note.
- **Rear Patio / Deck Staircase Audit:** Official plans (Sheets A1, A2, A4, A8 Detail 8) specify **no exterior stairs** from the 1st-floor composite decks (`259.67'`) down to the basement walk-out patios (`250.33'`). Both decks are fully enclosed with 3-sided 42" guardrails, separated by a `5'-0"` center rear privacy divider wall (Sheet A1 Rear Elev), and supported by 11/20/25 staggered `6"×6"` PT posts on `18"` concrete piers + diagonal `P.T. 3-2×12` drop girders clearing the 10' Storm Water Easement.
- **3×3 Neighborhood Shadow Context:** Real OSM footprints + Sheet A1 survey for 8 surrounding dwellings (`2` flanking + `3` across Marion Ave + `3` rear Wayne Ave + `3` rear garages) enabled ON by default with `d = 195` (`far = 520`) directional shadow frustum.
- **Garage Chamfer Slabs:** `slab_garage_a` and `slab_garage_b` use 5-sided `slopedPolygon` geometry (`makeSlopedPolygonSlab`) clipped strictly along the 45° diagonal fire walls (`0.00"` spillover).
- **Exterior Cladding Continuity:** 1st and 2nd floor exterior walls span continuously across the `1'-2"` floor-to-floor rim joists (`y1 = prevCeiling`), and interior `woodFloor` slabs are inset `0.06'` inside the outer brick/Hardie face.
- **Unit A (`revision_2026_Dec` — Option 2 Style Palette, Applied in `v2.1`):**
  - **Walls / Trim / Interior Doors:** SW 9583 Sanctuary (`#ebe8e0` / `#e5e1d7`); **Ceilings:** SW 7551 Greek Villa (`#f3f0e8`); **Floors:** Pale Natural White Oak (`#cbb292`); **Hardware:** Kwikset Milan Matte Black (`#22252a`).
  - **Unit A Kitchen (`floor1_first.js`):** Side window `W1-LA3` removed; `181"` straight left wall run (`45"` dining return stub); **Tafisa Prodigy** (`#b29f84`) lowers/island/123" pantry; **Tafisa Salt of the Earth** (`#886f54`) uppers/hood/tall surround & Basement mudroom cubbies; **Porcelanosa Aston Natural** (`#c4b9a8`) perimeter quartzite; **Breccia Imperiale** (`#4c3e30`) `133"` island stone w/ undermount sink.
  - **Unit A Interiors:** Front bay window seats (`f1_seat_a`, `f2_seat_a`) removed; Living Room plaster FP + flanking oak arched niches + curved wood-slat tray ceiling; Family Room Epodex Cappuccino microcement FP + `12'-1"` dark walnut hearth; Master Bedroom vertical oak acoustic slat wall + honed limestone mantel; Master Bath full **Wet Room** (vertical travertine, cream/travertine inlay floor, oval soaking tub, quartz curb, frameless glass w/ brushed brass, travertine bench, floating oak double vanity); distinct Option 2 tile palettes in all 4 remaining Unit A baths; Basement hallway `6'-9" × 8'-0"` walnut mudroom cubbies.
  - **Unit B (Right Side):** Intentionally kept on original V.C.A. Group baseline plans until Unit B selections are provided.
- **Scale Reference Vehicle (`assets/models/tesla_model_y_2021.json`):** Real decimated 33,205-tri pre-2025 (2021 non-Juniper) Pearl White Tesla Model Y CAD mesh (`671 KB`, exact factory `15'-7" L × 6'-8" W × 5'-4.9" H`), toggleable between Unit A Driveway & Unit A Garage.
- **Roof & Front Rooftop Patio Overhang (`v2.0`):** `6'-0"` covered front rooftop patio overhang (`Z = -15.51' → -9.51'`) w/ 3 wrapped `6"×6"` columns, continuous front-to-back longitudinal ridge (`X = 17.333`, `Y = 40.25'`), true 45° lower rear hip (`yRearTop = 36.15'`, `zRear = -56.00'`), dead-vertical mansard ends (`Z = -15.51' / -35.01'`).
- **Simple GitHub Flow & Cloud CI:** Direct pushes to `main` (David & Simon both have Write access; no formal PR approval gate). `.github/workflows/ci-pages-release.yml` runs `verify_accuracy.py`, builds `dist/24_Marion_Ave_3D_Model.html`, deploys GitHub Pages on `main`, and publishes a GitHub Release with attached offline HTML on any `v*` tag push.

---

## 5. Architecture & Verification Commands

- **Build Shareable Single-File HTML:** `python3 tools/build_standalone.py` -> `dist/24_Marion_Ave_3D_Model.html` (classic IIFE, inline CSS/JS/Three.js + lazy-decoded Base64 overlays; verified on `file://` in both Apple Safari WebKit and Chrome with `0` JS errors).
- **Run Interactive App:** `python3 serve.py` (serves `http://127.0.0.1:8424`)
- **Automated 4-Level Audit:** `python3 tools/verify_accuracy.py` (parses `src/data/*.js` directly; must pass all 39 checks `≤ 0.50"`)
- **Headless Visual Audit Renders:** `bash tools/capture_renders.sh` (captures all 8 views into `docs/verification/` using `?view=...&snap=1`)
- **Vector Extraction / PDF Rendering Tools:**
  - `tools/pdf_render` (compiled from `tools/pdf_render.m` using macOS `PDFKit` + `CoreGraphics`)
  - `tools/extract_vectors.py`, `tools/analyze_basement_complete.py`, `tools/extract_upper_floors.py`
  - Vector dumps: `tools/stage1_vectors_dump.txt` and `tools/upper_floors_vectors_dump.txt`
- **Key Source Modules:**
  - `src/data/`: `project.js`, `site.js`, `floor0_basement.js`, `floor1_first.js`, `floor2_second.js`, `floor3_attic_roof.js`
  - `src/engine/`: `builder.js` (unified `buildSite`, `buildFloorLevel`, `buildRoof`, `buildPdfOverlay`), `materials.js`, `solar.js` (NOAA ephemeris + DOY helpers), `camera.js` (Orbit/WASD/Ortho), `measure.js`
  - `src/main.js`, `index.html`, `src/styles.css`
