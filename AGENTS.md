# Workspace Agent Guide — Project NJ 2027 (24 Marion Ave 3D Model)

Canonical project memory for **Project NJ 2027** (`https://github.com/e-bernoulli/Project-NJ-2027`, live at `https://e-bernoulli.github.io/Project-NJ-2027/`).
Read `CHANGELOG.md` only when cutting a release or checking history; read `docs/WORKFLOW.md` only for CI, collaboration, or Option 2 style-contract questions.

---

## 1. Non-Negotiable Rules & Token Hygiene

1. **PDF-Only Source of Truth:** Building geometry MUST come strictly from `source/24_Marion_Ave_Plans.pdf` (V.C.A. Group `WR-23-02`, Marl Martins survey). Never copy or reference legacy `.html` files in the parent folder.
2. **Sub-0.50" Building Accuracy:** All building walls, cantilevers, openings, datums, stairs, balconies, and roof lines must stay within **`≤ 0.50"`** of PDF CAD vectors (baseline: **39/39 checks PASS, `0.08"` max**). Neighborhood context (streets, trees, 3×3 neighbors) is approximate.
3. **Plan-vs-Elevation Conflict Policy:** Use **PDF plan vectors** for horizontal `(X, Z)` positions and **Sheet A1 Elevations** for vertical `Y` heights; log discrepancies in `PROJECT.verificationLog` (`src/data/project.js`).
4. **100% Self-Contained App:** Zero external CDNs and zero Node/npm dependencies. Three.js r170 is vendored at `vendor/three/three.module.min.js`. Serve locally via `python3 serve.py`.
5. **Scoped Verification:** Always run `python3 tools/verify_accuracy.py` on every edit. Only capture and inspect the specific affected view(s) (or run `bash tools/capture_renders.sh` for full 15-view sweeps) when geometry, materials, or UI layout change.
6. **Build Sync Gotcha:** When adding any `export` to `src/engine/*.js`, add it to `modules` in `tools/build_standalone.py` so `dist/24_Marion_Ave_3D_Model.html` stays in sync.
7. **Token-Efficient Reading & Subagent Delegation:**
   - Search with `rg`/`grep` and read targeted line ranges; never load `assets/overlays/*.png`, `renders/`, or `docs/verification/*.png` unless debugging a visual issue.
   - **Offload to subagents:** Delegate multi-page PDF/photo scans (`source/`, `revision_2026_Dec/`, `tools/*_dump.txt`), multi-render visual audits, external 3D asset sourcing/decimation, and independent parallel floor/unit updates—have them return only exact `(X, Y, Z)` coordinates, hex codes, or `PASS/FAIL` defects. Keep small targeted edits (`< 150` lines) in the main thread.

---

## 2. World Coordinate System (`1.0 unit = 1'-0"`, Y-Up)

| Axis / Origin | Definition | Key Coordinates |
|---|---|---|
| **X = 0.000** | Unit A front-left exterior brick face | Lot: `-10.000..+40.000` (50' wide) · 1st/2nd FL left cantilever: `-2.000` · Party CL: `17.333` · Right Unit B face: `36.000` |
| **Z = 0.000** | Front main masonry wall (20' setback) | Rear lot: `-80.000` · Bsmt rear brick: `-55.000` · 1st/2nd Hardie rear: `-54.673` · Front 1st/2nd bay: `+2.000` · Marion Ave ROW: `+20.000..+65.500` |
| **Y = 0.000** | Survey Elev `249.67'` (Avg Existing Grade) | Street `-2.05'` · Sidewalk `-1.65'` · Garage front `-0.250'` · Hallway `+0.500'` · Bsmt Rear `+1.167'` · Bsmt Clg `+9.167'` · **1st FL `+10.333'`** · 1st Clg `+19.333'` · **2nd FL `+20.500'`** · 2nd Clg `+29.500'` · **Attic FL `+30.667'`** · Attic Clg `+38.667'` · Roof Eave `+29.650'` · Cap Eave `+39.650'` · **Roof Peak `+40.250'`** |

- **Geo & 9 PDF Overlays:** Exact WGS84 parcel coordinates (`40.82962, -73.98159`, True North `306.978°`, ESRI Satellite/Topo zoom-19 tiles) and all 9 registered overlay bounds (5 plans + 4 vertical Sheet A1 elevations in `assets/overlays/`) live in `src/data/project.js` (`PROJECT.geo`, `PROJECT.pdfRegistration`).

---

## 3. Logged Conflicts & Key Architectural State

- **`CONFLICT-01` (Garage Door Height):** Modeled `8'-0"` high per Sheet A1 Front Elevation rather than A2 plan note `7'-0"`.
- **`CONFLICT-02` (1st FL Rear Sliders):** Modeled `8'-0" × 7'-0"` (`ANDERSEN FWG 80611`) on both units per A4 vectors & A1 Rear Elev rather than Unit B's `72"×84"` note.
- **Rear Decks:** No exterior deck-to-yard stairs on official Sheets A1/A2/A4/A8; 3-sided 42" guardrails, `5'-0"` center privacy divider, staggered `6"×6"` posts + diagonal `P.T. 3-2×12` girders clearing the 10' Storm Water Easement.
- **Garage Chamfer Slabs:** `slab_garage_a/b` use 5-sided `slopedPolygon` clipped along 45° diagonal fire walls (`0.00"` spillover).
- **Exterior Cladding & Roof (`v2.0`):** 1st/2nd exterior walls span rim joists (`y1 = prevCeiling`); `6'-0"` covered front rooftop patio overhang (`Z = -15.51' → -9.51'`) w/ 3 `6"×6"` posts, continuous front-to-back ridge (`X = 17.333, Y = 40.25'`), true 45° lower rear hip (`yRearTop = 36.15'`).
- **Unit State (`v2.1`):** **Unit A (Left)** uses `revision_2026_Dec` **Option 2** finishes (`W1-LA3` removed, `181"` kitchen, `133"` island, `123"` pantry, Master wet room w/ oval tub, all 5 baths, bsmt mudroom cubbies — see `src/engine/materials.js`). **Unit B (Right)** remains on original V.C.A. baseline plans.
- **Scale Reference Car:** 33k-tri 2021 Pearl White Tesla Model Y CAD (`assets/models/tesla_model_y_2021.json`), toggleable between Unit A Driveway & Garage.
- **GitHub & Cloud Flow:** Direct pushes to `main` (David & Simon/`vixus7` have Write access). Always run `git fetch origin` (and `git pull --rebase origin main` + `verify_accuracy.py` if `origin/main` is ahead) before committing or pushing to avoid collisions. `.github/workflows/ci-pages-release.yml` runs `verify_accuracy.py`, builds `dist/24_Marion_Ave_3D_Model.html`, deploys GitHub Pages, and publishes a GitHub Release on `v*` tags.

---

## 4. Architecture & Commands

- **Accuracy Gate:** `python3 tools/verify_accuracy.py` (39 checks `≤ 0.50"`) · **Context Gate:** `python3 tools/verify_context_accuracy.py` (24 checks `≤ 5.00"`)
- **Build Standalone HTML:** `python3 tools/build_standalone.py` -> `dist/24_Marion_Ave_3D_Model.html`
- **Local Dev Server:** `python3 serve.py` (`http://127.0.0.1:8424`)
- **Visual Captures (15 views):** `bash tools/capture_renders.sh` (local Chrome)
- **Local-Only PDF/Vector Tools (`.gitignore`d, unavailable in cloud CI):** `source/` PDFs, `tools/pdf_render` (macOS PDFKit), `tools/extract_*.py`, `tools/*_dump.txt`, `tools/gis_cache/`
- **Modules:** `src/data/` (`project.js`, `site.js`, `neighborhood_gis.js`, `neighborhood_details.js`, `floor0_basement.js`, `floor1_first.js`, `floor2_second.js`, `floor3_attic_roof.js`) · `src/engine/` (`builder.js`, `context.js`, `roof.js`, `vehicle.js`, `materials.js`, `solar.js`, `camera.js`, `measure.js`) · `src/main.js`, `index.html`, `src/styles.css`
