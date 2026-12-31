# Changelog — Project NJ 2027 (24 Marion Ave 3D Model)

All notable changes to **Project NJ 2027** (`24 Marion Ave, Cliffside Park, NJ 07010`) are documented here, including **what has been changed** and **what has intentionally NOT been changed** so David, Simon, and any AI agent can pick up seamlessly.

---

## [v2.1] — 2026-12-30 (Current Release — Unit A Option 2 + Real Tesla Model Y CAD + GitHub Transition)

### Changed / Added
- **Repository & Cloud Hosting Migration:**
  - Renamed repository to **`Project-NJ-2027`** (`e-bernoulli/Project-NJ-2027`) and transitioned production hosting exclusively to **GitHub Pages** (`https://e-bernoulli.github.io/Project-NJ-2027/`).
  - Abandoned and deleted the previous Cloudflare Pages project (`marion-24-ave`).
  - Added automated **GitHub Actions CI, Pages & Release workflow** (`.github/workflows/ci-pages-release.yml`), **Workflow Infographic** (`docs/workflow-infographic.svg`), and **Workflow & Remote Guide** (`docs/WORKFLOW.md`).
- **Real Pre-2025 (2021 Non-Juniper) Tesla Model Y CAD Mesh (`assets/models/tesla_model_y_2021.json`):**
  - Replaced the boxy prototype car with a decimated **33,205-triangle exterior CAD mesh** (`671 KB`, 7 PBR groups: Pearl White paint, panoramic dark glass, satin black trim, rubber tires, 20" Induction rims, white LED DRLs, red LED taillights) scaled to exact factory `15'-7" L × 6'-8" W × 5'-4.9" H`.
  - Embedded inline inside `dist/24_Marion_Ave_3D_Model.html` (`10.55 MB`) and served over HTTPS on GitHub Pages.
- **All 11 Unit A (Left / Simon's Side) Revisions from `revision_2026_Dec` (Option 2 Palette):**
  1. Removed Unit A side kitchen window **`W1-LA3`** (`24 Marion Left rev.pdf` & `IMG_2129.heic`).
  2. Rebuilt Unit A's **181" straight left kitchen wall** (shortened dining divider `f1_kit_wing_a` to `45"`, removed `f1_kit_end_a`, added `14"` tall pantry, `36¾"` fridge + upper, `30¼"` base/upper, `36"` Wolf range + `36"` box hood, `63"` base/upper) using **Option 2** finishes: **Tafisa Prodigy** natural white oak lowers, **Tafisa Salt of the Earth** warm walnut uppers/hood/tall surround, **Porcelanosa Aston Natural** quartzite perimeter counters & full-height backsplash.
  3. Enlarged Unit A's **Kitchen Island to `133" × 42"` (`11'-1"`)** with **Option 2 Breccia Imperiale** espresso veined stone top, Tafisa Prodigy base, and relocated undermount `SB36` sink.
  4. Added **`123"` (`10'-3"`) base-only Kitchen Pantry run** along Unit A's Family Room party wall (Tafisa Prodigy lowers + Aston Natural top; shifted Unit A Family Closet `1'-0"` forward to avoid overlap).
  5. Removed Unit A front bay window seats (`f1_seat_a` & `f2_seat_a`) per `IMG_2242.heic`.
  6. Upgraded Unit A **Living Room** fireplace wall (SW Sanctuary plaster surround + flanking built-in oak cabinets & arched open-shelf niches) + **curved natural oak wood-slat tray ceiling**.
  7. Upgraded Unit A **Family Room** fireplace to **Epodex Cappuccino microcement** + full-width (`12'-1"`) dark smoked walnut hearth ledge.
  8. Added Unit A **Master Bedroom** full-wall vertical oak acoustic slat headboard wall + honed warm limestone fireplace mantel & flush hearth.
  9. Converted Unit A **Master Bath** into a glass-enclosed **Wet Room**: vertical vein-cut warm travertine walls, cream porcelain/travertine inlay floor, white quartz curb, frameless glass w/ brushed brass rail, **freestanding matte white oval soaking tub** + brass floor filler, built-in travertine shower bench, and floating rift-cut oak double vanity.
  10. Applied **Option 2** tile & vanity palettes across all 4 remaining Unit A baths: **1st FL Powder** (warm grey concrete floor, full-height dark Ceppo terrazzo walls, floating oak vanity), **2nd FL Rear Hall Bath** (cream terrazzo, vertical fluted sand tub surround, floating oak vanity), **Basement Bath** (dark gold-veined marble floor/shower, cream zellige wall, ribbed walnut floating vanity), and **Attic Powder** (dark charcoal terrazzo floor, warm honey-veined tile walls, walnut vanity).
  11. Added Unit A **Basement Hallway Mudroom Cubbies (`6'-9" × 8'-0"`)** in **Tafisa Salt of the Earth** walnut (twin side lockers, center bench, shoe shelf, upper cabinets) + updated global interior walls/doors to **SW 9583 Sanctuary**, ceilings to **SW 7551 Greek Villa**, hardwood floors to pale natural white oak, and door levers to **Kwikset Milan** matte black.

### What Has NOT Been Changed (Deliberately Kept / Open Scope)
- **Unit B (Right Side):** Remains on the original V.C.A. Group (`WR-23-02`) baseline layout & built-ins (retains `W1-RB3` kitchen window, original kitchen island, bay window seats, and standard shower) until Unit B selections are provided.
- **Exterior Shell, Cladding, Roof, Rear Decks & Structural Datums:** Unchanged from the verified Sheet A1–A8 PDF blueprints (no exterior changes were included in `revision_2026_Dec`).
- **Loose Furniture & Appliances Beyond Built-Ins:** Intentionally omitted (built-in fixtures, cabinets, tubs, fireplaces, and reference Tesla only).
- **Raw Source PDFs (`source/`) & Personal Site Photos (`revision_2026_Dec/`):** Kept out of the public GitHub repository via `.gitignore` for privacy and repo speed; all 9 registered overlay PNGs (`assets/overlays/`) and vector extraction tools (`tools/`) ARE in GitHub.

---

## [v2.0] — 2026-12-30 (Roof Overhang & Elevation Fixes, Sun Playback Fix, WASD Guide, Reference Car)

### Changed / Added
- **Roof & Front Rooftop Patio Overhang Rebuilt to Sheet A1 + A5:**
  - Added the `6'-0"` covered front rooftop patio overhang (`Z = -15.51' → -9.51'`) with soffit at `38.67'`, fascia `38.67'..39.65'`, and all 3 wrapped `6"×6"` support columns.
  - Corrected upper cap ridge orientation to a continuous front-to-back longitudinal ridge along `X = 17.333` (`40'-7"` peak) through the rear stair bulkhead (`Z = -42.60'`).
  - Replaced lower rear hip flat shelf with true coplanar 45° rear hip planes (`yRearTop = 36.15'`, rear eave `Z = -56.00'`).
  - Tightened mansard side slopes to dead-vertical front/rear ends with drip tips at `29.05'` and aligned balcony glass guardrails to `34.17'`.
- **Sun Simulator Playback Fix:** Cleanly disposes & rebuilds the 3D solar arc only on date changes, updates the sun ray in-place, clamps month/day inputs, jumps from deep night to dawn on Play, and fast-forwards through nighttime at `3.5×` speed on any date of the year.
- **Visual WASD Walkthrough Infographic:** Floating bottom-right HUD auto-shown in Walkthrough mode documenting `W A S D`, `Q` (Down), `E` (Up), `Shift` (2× Speed), Mouse Drag, Scroll, and `Esc` with live key-press highlighting.
- **2022 White Tesla Model Y Scale Reference:** Added show/hide toggle and `Unit A Driveway | Unit A Garage` selector (upgraded to real 33k-tri CAD mesh in `v2.1`).

---

## [v1.0] — 2026-12-30 (Initial Complete 3.5-Story Model)

### Changed / Added
- Complete 4-level + Mansard-Hip roof model built from scratch from V.C.A. Group (`WR-23-02`) PDF vectors (`39/39` benchmarks PASS, `0.08"` max error, `0.00"` garage chamfer spillover).
- Calibrated WGS84 True North orientation (`306.978°`), NOAA 24h Day/Night + Day-of-Year Sun-Shadow Emulator, and full **3×3 surrounding Cliffside Park neighborhood** (8 neighboring homes + 3 garages + Marion Ave & Wayne Ave).
- Live **3D Ground / Map View (ESRI Topo Parcel Map) / Earth (ESRI Satellite)** switcher + Google Maps & Google Earth links.
- All **9 pixel-registered PDF audit overlays** (5 horizontal plans + 4 vertical Sheet A1 elevations) with zero-parallax Orthographic Audit Mode and 2-point 3D Tape Measure.
- 60 animated doors, 34 Andersen windows, Floor Peeler (`Bsmt | 1st | 2nd | Attic | Full`), Horizontal Section Cut, Collapsible Categorized Layers, and self-contained offline HTML bundler (`tools/build_standalone.py`, verified in Safari WebKit & Chrome).
