# Workflow, Style Contract & Remote Execution Guide — Project NJ 2027

![Project NJ 2027 Workflow Infographic](./workflow-infographic.svg)

This document defines the simple, zero-approval collaboration flow, visual style system, and cloud execution setup for **Project NJ 2027** (`e-bernoulli/Project-NJ-2027`) so David, Simon, and any AI coding agent can pick up work immediately with zero guesswork.

---

## 1. Simple Direct-to-Main Workflow (No Formal PR Approvals)

Both **David** (`e-bernoulli`) and **Simon** (collaborator with Write access) push directly to `main`. Quality is enforced automatically by the 39-check accuracy script and GitHub Actions CI rather than manual approval gates.

```bash
# 1. Pull latest state
git pull origin main

# 2. Edit geometry, materials, or UI inside src/ or index.html
#    (Always read AGENTS.md + CHANGELOG.md first!)

# 3. Verify <= 0.50" architectural accuracy locally (39 checks)
python3 tools/verify_accuracy.py

# 4. Update CHANGELOG.md (what changed + what did NOT change)
#    and bump version in src/data/project.js + index.html

# 5. Commit & push straight to main (GitHub Actions auto-deploys GitHub Pages!)
git add -A
git commit -m "v2.2: <concise summary>"
git push origin main

# 6. (For milestones) Tag the version to auto-create a GitHub Release + offline HTML
git tag v2.2
git push origin v2.2
```

---

## 2. Automated Cloud Pipeline (GitHub Actions)

Defined in [`.github/workflows/ci-pages-release.yml`](../.github/workflows/ci-pages-release.yml):

| Trigger | What Runs Automatically in the Cloud | Output |
|---|---|---|
| **Every push to `main`** | 1. Runs `python3 tools/verify_accuracy.py` (blocks deploy if any check > `0.50"`)<br>2. Runs `python3 tools/build_standalone.py`<br>3. Publishes static site to GitHub Pages | Live HTTPS site updated at **`https://e-bernoulli.github.io/Project-NJ-2027/`** |
| **Push any tag `v*`** (e.g. `v2.1`, `v2.2`) | Runs accuracy gate + standalone HTML build, then automatically publishes a **GitHub Release** | Release notes + downloadable **`24_Marion_Ave_3D_Model.html`** offline file attached |
| **Manual (`workflow_dispatch`)** | Re-runs verification, build, and Pages deploy on demand from the GitHub Actions tab | Fresh artifact + live site |

> **Why `dist/` is not committed to Git:** GitHub Actions rebuilds `dist/24_Marion_Ave_3D_Model.html` (`10.5 MB`) cleanly on every push and attaches it to GitHub Releases. This keeps `git clone` fast and avoids bloated binary history.

---

## 3. Agent Continuity Checklist (For Any Future AI Agent)

When a new AI session opens `Project-NJ-2027`, follow this exact 5-step handoff:
1. **Read [`AGENTS.md`](../AGENTS.md)** — unified 3D coordinate system (`1.0 unit = 1'-0"`), WGS84 orientation (`306.978°`), all 9 PDF overlay bounds, and non-negotiable accuracy rules (`≤ 0.50"`).
2. **Read [`CHANGELOG.md`](../CHANGELOG.md)** — exact state of `v2.1`, including what IS done (Unit A Option 2, real 2021 Tesla Model Y CAD, roof overhang) and what is NOT done (Unit B still on baseline plans).
3. **Preserve Unit A Option 2 Style Palette** (`src/engine/materials.js`):
   - Walls/Doors: **SW 9583 Sanctuary** (`#ebe8e0` / `#e5e1d7`) · Ceilings: **SW 7551 Greek Villa** (`#f3f0e8`)
   - Floors: **Pale Natural White Oak** (`#cbb292`) · Hardware: **Kwikset Milan Matte Black** (`#22252a`)
   - Kitchen Lowers / Island Base / 123" Pantry: **Tafisa Prodigy** (`#b29f84`)
   - Kitchen Uppers / Tall Surround / Bsmt Mudroom Cubbies: **Tafisa Salt of the Earth** (`#886f54`)
   - Kitchen Perimeter Counter & Backsplash: **Porcelanosa Aston Natural** (`#c4b9a8`)
   - Kitchen Island Countertop: **Breccia Imperiale** (`#4c3e30`)
   - Living Room: Plaster FP + Oak Arched Niches + Curved Oak Wood-Slat Tray Ceiling (`#c2a47e`)
   - Family Room: **Epodex Cappuccino Microcement** (`#bfb4a1`) + Dark Walnut Hearth (`#4a3728`)
   - Master Bed: Vertical Oak Acoustic Slat Wall (`#a68a6a`) + Honed Limestone Mantel (`#dfd5c5`)
   - Master Bath Wet Room: Vertical Travertine (`#b29475`) + Cream/Travertine Inlay Floor (`#e6e0d8`) + Oval Tub + Brushed Brass (`#b08d57`)
4. **Update `tools/build_standalone.py` whenever adding a new exported symbol or asset** — every new `export` in `src/engine/*.js` must be listed in `modules` inside `build_standalone.py` so the single-file offline bundle stays 100% in sync with the modular site.
5. **Never skip verification** — run `python3 tools/verify_accuracy.py` (`39/39 PASS`) and visually inspect renders before pushing to `main`.

---

## 4. Running Remotely (No Computer Always-On Needed)

Now that `Project-NJ-2027` lives on GitHub with automated Actions CI & Pages, you can work from anywhere without your Mac running:

1. **GitHub Actions (Active Now):** Handles testing, standalone HTML bundling, GitHub Pages publishing, and GitHub Releases automatically in the cloud.
2. **GitHub Codespaces (Browser IDE — 1 Click):** On `github.com/e-bernoulli/Project-NJ-2027`, click **`Code → Codespaces → Create codespace on main`**. Both you and Simon get a full VS Code cloud container (~60 free hrs/mo each) where `python3 serve.py` gives an instant live HTTPS preview URL.
3. **Antigravity Remote / Cloud Agents (Next Step):** Connect `e-bernoulli/Project-NJ-2027` to an Antigravity cloud project (install the **Antigravity for GitHub** app on the repo) so you can start AI agent sessions from any browser or phone — edits commit directly to `main`, and GitHub Actions automatically verifies and deploys the live 3D site within ~30 seconds.
