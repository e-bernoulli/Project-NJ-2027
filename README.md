# Project NJ 2027 — 24 Marion Ave Interactive 3.5-Story 3D Architectural Model (`v2.1`)

> **Live Interactive 3D Site (GitHub Pages):** https://e-bernoulli.github.io/Project-NJ-2027/  
> **Release Notes (What Changed & What Hasn't):** [`CHANGELOG.md`](./CHANGELOG.md)  
> **Simple Workflow, Option 2 Style System & Cloud Guide:** [`docs/WORKFLOW.md`](./docs/WORKFLOW.md)  
> **AI Agent Handoff Memory:** [`AGENTS.md`](./AGENTS.md)

A 100% self-contained interactive WebGL 3D architectural model of **24 Marion Ave, Cliffside Park, NJ 07010** rebuilt strictly from the V.C.A. Group (`WR-23-02`) architectural PDF drawings, Marl Martins site survey, and Simon's `revision_2026_Dec` **Option 2** interior selections—targeting **≤ 0.50" geometric accuracy** across all four building levels (verified **0.08" max deviation** across 39 automated benchmarks + 9 zero-parallax Orthographic PDF overlay audits).

![Project NJ 2027 Workflow Infographic](./docs/workflow-infographic.svg)

## Quick Start

### Option A — Live HTTPS Web App (Zero Install, Any Device)
Open **https://e-bernoulli.github.io/Project-NJ-2027/** directly in **Safari** (Mac / iPad / iPhone) or **Chrome**. Every push to `main` automatically verifies all 39 accuracy benchmarks and deploys live via GitHub Actions.

### Option B — Offline Standalone HTML (GitHub Releases)
Download **`24_Marion_Ave_3D_Model.html`** (`10.55 MB`) from [GitHub Releases](https://github.com/e-bernoulli/Project-NJ-2027/releases) (or run `python3 tools/build_standalone.py`) and double-click directly in **Safari** or **Chrome** — no server and no extra files required. Includes Three.js r170, all 4 floors + covered rooftop patio overhang + 3×3 neighborhood + real 33k-tri 2021 Tesla Model Y CAD mesh + all **9** pixel-registered PDF overlay sheets embedded inline.

### Option C — Local Development Server
```bash
git clone https://github.com/e-bernoulli/Project-NJ-2027.git
cd Project-NJ-2027
python3 serve.py
```

Opens automatically at `http://127.0.0.1:8424` (zero external CDNs, zero Node/npm required; Three.js r170 is vendored locally in `vendor/three/`).

---

## Key Features

### 1. Complete 3.5-Story Residence (All 4 Levels + Mansard-Hip Roof)
- **Basement & Foundation (Sheet A2):** Multi-level concrete & tile slabs, **5-sided chamfered sloped garage slabs** terminating flush against the 45° diagonal fire walls (`0.00"` spillover), recessed front entries, 1-hr/2-hr UL U336 fire & party walls, utility rooms with mechanicals, full bathrooms, recreation rooms w/ fireplaces, rear concrete patios, and AC condensers.
- **First Floor (Sheet A4 Left):** `2'-0"` left cantilever (`38'-0"` overall width) and `2'-0"` cantilevered front bay windows, continuous brick corner piers & crisp light-grey Hardie Panel siding, dark charcoal metal accent spandrel band, 14 Andersen window units w/ lower transoms, open living/dining/kitchen/family layouts w/ islands, ranges, sinks, refrigerators, fireplaces, powder rooms, `8'-0"` `FWG 80611` rear sliders, and enclosed `12'-0" × 8'-5"` rear composite wood decks w/ 42" metal picket guardrails, `5'-0"` center privacy divider wall, and staggered `6"×6"` PT support posts on `18"` concrete piers + diagonal `P.T. 3-2×12` drop girders clearing the 10' Storm Water Easement (per Sheets A1/A2/A4/A8 — no exterior deck stairs on official plans).
- **Second Floor (Sheet A4 Right):** Exact interlocking S-curve 2-hr UL U336 party wall forming Unit A's Front Master WIC and Unit B's Rear Master WIC, Master Baths w/ walk-in showers & double vanities, laundries w/ double louvered doors, rear baths w/ tubs, back-to-back bedroom closets, and 28 animated interior doors.
- **Attic / 3.5th Floor & Roof (Sheet A5 & Sheet A1):** Front fiberglass Exterior Roof Balconies (`18'-10"` & `18'-2"`), `6'-0"` stucco privacy divider, 42" glass balcony guardrails, `FWG 6068` sliders over 6" curb, finished attic suites w/ fireplaces, beverage centers & powder rooms (`AR 21` rear awning windows), rear stair bulkhead (`16'-10"` wide), and Mansard-Hip architectural fiberglass shingle roof peaking at `40'-7"` above front grade.

### 2. True WGS84 Geographic Orientation & 24h Sun-Shadow Emulator
- **Exact Satellite-Calibrated Location:** `40.82962° N, 73.98159° W` (24 Marion Ave, Cliffside Park, NJ 07010 · Block 3503, Lot 10 · R2 Zone; `xAxisAzimuthDeg = 306.978°` WGS84 True North, accounting for the `21.35°` historical deed-meridian offset on Sheet A1). Front facade & roof balconies face **N 37.0° E (NE — morning sunrise)**; rear decks face **S 37.0° W (SW — strong afternoon/sunset sun)**; Unit A 8'–10' side yard faces **SE (midday sun)**.
- **Day-of-Year Slider (1–365)** synced bidirectionally with Month/Day selectors and Season Presets (`Winter | Spring | Summer | Fall`).
- **24-Hour Time-of-Day Slider (0:00–24:00)** with a dynamic **Night / Twilight / Daylight gradient track** and live NOAA sunrise/sunset vertical tick markers (`Play 24h Sun Cycle` included).

### 3. 3×3 Surrounding Neighborhood & Live Map / Earth View Switcher
- **Complete 3×3 Shadow Context (ON by default):** All 8 surrounding real OSM/surveyed neighboring homes (**2 flanking** on Marion Ave, **3 across Marion Ave** including #25, and **3 rear Wayne Ave homes + 3 detached rear garages**) modeled as semi-transparent shadow-casting massing, toggleable independently by group under `Layers → Site & Neighborhood`.
- **Streetscape:** Full 40' ROW **Marion Avenue** roadway, rear parallel **Wayne Avenue**, concrete sidewalks, depressed driveway aprons, utility poles & streetlamps, street/yard trees, right lot-line privacy hedge, and front planter shrubs.
- **Ground & Map / Earth View Switcher:** Switch seamlessly between **`3D Ground`** (architectural site & streets), **`Map View`** (live zoom-19 ESRI Parcel & Street Topo Map with lot lines & street names), and **`Earth (Sat)`** (live zoom-19 ESRI Satellite Imagery) draped directly beneath the 3D house & 3×3 neighborhood with real-time cast shadows, plus 1-click links to **Google Maps** & **Google Earth** at 24 Marion Ave.

### 4. Interactive Doors, Windows, Floor Peeler & Collapsible Layers
- **60 Animated Doors & 34 Andersen Windows:** Click directly in 3D or use the floor-filtered **Doors** tab (`All | Bsmt | 1st | 2nd | Attic`) to animate swing doors, double louvered doors, gliding sliders, articulated 4-panel sectional overhead garage doors, and 45° outward-cranking casement windows.
- **Show Floors Up To Bar:** 1-click peeling (`Bsmt | 1st | 2nd | Attic | Full`) plus a continuous `1'-6"` to `42'-0"` Horizontal Section Cut slider.
- **Categorized Collapsible Layers:** Organized into 4 accordion groups (`Building Levels`, `Architectural Elements`, `Site & Neighborhood`, `Annotations & Lighting`) with Expand / Collapse All controls and X-Ray Exterior Walls (Brick & Hardie).

### 5. Pixel-Registered 9-Sheet PDF Overlay Validation (5 Plans + 4 Elevations)
- **Horizontal Floor Plan Audits:** Zero-parallax Orthographic Audit Mode for every floor (`Audit Bsmt A2`, `Audit 1st FL A4`, `Audit 2nd FL A4`, `Audit Attic A5`) plus `Sheet A1 Site Plan`.
- **Vertical Elevation Audits (All 4 Sides of Sheet A1):** Zero-parallax side-on Orthographic Audit Mode for **`Audit Front Elev`** (`3/16"=1'`), **`Audit Rear Elev`** (`3/16"=1'`), **`Audit Right Elev`** (`3/16"=1'`), and **`Audit Left Elev`** (`1/8"=1'`) — verified within `0.04"–0.15"` across sills, heads, garage openings, rear decks, roof balconies, and mansard roof slopes!
- Includes transparent Magenta/Cyan/Paper ink modes, opacity slider, and a **2-Point 3D Tape Measure**.

---

## Automated Verification

Run the automated 4-level dimensional & chamfer spillover audit at any time:

```bash
python3 tools/verify_accuracy.py
```

Latest audit result: **39 / 39 PASS — Max Error `0.08"`** (Target: `≤ 0.50"`, Garage Chamfer Spillover: `0.00"`).

To regenerate all visual audit renders into `docs/verification/`:

```bash
bash tools/capture_renders.sh
```

---

## Project Structure

```
Project-NJ-2027/
├── AGENTS.md                         # Canonical AI agent memory (world frame, datums, Option 2 style, rules)
├── CHANGELOG.md                      # Clear release notes (what changed & what has NOT changed)
├── README.md                         # Project overview, live link & workflow infographic
├── index.html                        # Full 3.5-story HUD, Sun sliders, Tesla toggle, WASD infographic & PDF Audit UI
├── serve.py                          # Local offline HTTP server (port 8424)
├── .github/workflows/
│   └── ci-pages-release.yml          # GitHub Actions: 39-check accuracy gate, standalone HTML build, Pages & Releases
├── docs/
│   ├── WORKFLOW.md                   # Simple direct-to-main flow, Option 2 style contract & cloud guide
│   └── workflow-infographic.svg      # Visual workflow & architecture infographic
├── vendor/three/three.module.min.js  # Vendored Three.js r170 (zero external CDNs)
├── assets/
│   ├── overlays/                     # 9 pixel-registered PDF overlay PNGs (5 plans + 4 Sheet A1 elevations)
│   └── models/tesla_model_y_2021.json# Real decimated 33k-tri pre-2025 (2021) Tesla Model Y CAD mesh (671 KB)
├── src/
│   ├── main.js                       # App controller, Sun Day/Night playback, Tesla placement, WASD HUD, Audit Mode
│   ├── styles.css                    # Dark architectural HUD, Day/Night gradient track & WASD key infographic
│   ├── data/
│   │   ├── project.js                # Datums, WGS84 bearings, 9-sheet registration & Verification/Conflict log
│   │   ├── site.js                   # Lot, Marion Ave + Wayne Ave streetscapes & 3×3 OSM neighborhood
│   │   ├── floor0_basement.js        # Basement + chamfered garage slabs + Unit A Option 2 mudroom cubbies & bath
│   │   ├── floor1_first.js           # 1st Floor + Unit A Rev 2026_Dec 181" kitchen, 133" Breccia island, 123" pantry
│   │   ├── floor2_second.js          # 2nd Floor + Unit A Master Wet Room (tub/travertine/brass) & slat wall
│   │   └── floor3_attic_roof.js      # Attic + 6'-0" covered front rooftop patio overhang + Mansard-Hip roof
│   └── engine/
│       ├── builder.js                # Parametric geometry, Option 2 built-ins, roof overhang & Tesla Model Y loader
│       ├── materials.js              # Procedural Option 2 materials (Prodigy, Salt of the Earth, Breccia, Aston, etc.)
│       ├── solar.js                  # NOAA solar ephemeris + WGS84 north mapping + DOY helpers
│       ├── camera.js                 # Damped Orbit, WASD + Q/E Walkthrough & Orthographic Audit camera
│       └── measure.js                # 2-point 3D tape measure
└── tools/
    ├── build_standalone.py           # Builds self-contained dist/24_Marion_Ave_3D_Model.html
    ├── verify_accuracy.py            # 39-benchmark 4-level accuracy verification gate (<= 0.50")
    ├── capture_renders.sh            # Headless Chrome visual verification script
    └── extract_*.py / pdf_render.m   # PDF vector & sheet extraction toolchain
```
