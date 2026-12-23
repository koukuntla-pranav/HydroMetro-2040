# HydroMetro 2040 — v0.3.4 release candidate

An independent, open-to-review planning prototype for Hyderabad. **Not an official HMRL proposal, a validated demand forecast, a detailed project report, or a bankable financial model.** All results are exploratory sample outputs. v0.3.4 is an incremental release, not a replacement of prior analyses.

## Open locally or publish

1. Extract the ZIP. Open **`index.html`** in a desktop or mobile browser (the local file is functional without a build or internet; the optional street tiles and external sources require connectivity).
2. For a local HTTP preview, from the repository root run `python -m http.server 8000`, then open <http://localhost:8000>.
3. For GitHub Pages, create a repository, upload **the contents** of the ZIP at the root (including `.nojekyll`, `index.html` and `dist/`), commit to `main`, then go to **Settings → Pages → Deploy from a branch → main → / (root) → Save**. No Node server, API key or build step is needed for deployment. [Official GitHub Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Before publishing widely, run the browser checks below and verify the deployed URL. This package is not yet deployed. Browser QA could not be run in the authoring environment: Chromium executable missing and cloud-browser local preview inaccessible. This is a release candidate, not a browser-certified release.
5. Consider adding a public project contact email for OSM tile policy recommendations and choose a code licence if you want to grant reuse rights; neither a personal email nor an original-code licence has been assumed.

## What changed

- Five last-mile treatments across two rail networks and four periods (40 actual Node model runs).
- Footpaths + feeders added, incremental annual feeder operating/maintenance costs broken out.
- Five cost-sharing cases (0%, 25%, 50%, 75%, 100%) applied **only** to skywalk construction and maintenance. Government and private outlays sum to the unchanged project cost. Potential commercial footfall and lower parking demand are unquantified.
- Purple Line reference corrected to Route 217/216 via HCU; 216KL is a Kondapur reference. These are reference bus paths, not surveyed metro alignments. Legacy experiment keys “Route 216” retained for reproducibility.
- UI version, navigation/tab state, source descriptions, table overflow and mobile CSS updated. Historical v0.3.1/v0.3.2 experiment numbers and geography retained byte-for-byte.
- CSV + JSON for 40 results and CSV for all 200 financing allocations. See `dist/lastmile-results.csv`, `dist/lastmile-results.json`, `dist/lastmile-cost-sharing.csv`.

## Evidence and limitations

- [Methodology](METHODOLOGY.md) · [Limitations](LIMITATIONS.md) · [Data rights and provenance](DATA_LICENSES.md) · [Changes](CHANGELOG.md) · [QA status](TEST_REPORT.md).
- Existing network, official alternatives, equal budget scenarios, original model controls, finance, optimization, resilience, archived western tests, imports and downloads are retained. The two airport corridors remain in the unchanged masterplan.
- Historical scenario inputs include WorldPop estimated 2026 1km cells and OSRM routed OD distances; not a full link-level traffic network. Employment, demand volume, elasticity, project costs and feeder service are assumptions. Station positions are approximate. No citywide ridership or congestion-relief claim.
- No raw third-party PDFs, personal data, private routes, credentials, private Site deployment configuration or map tiles included. Data imports stay in browser memory. See data rights file before redistributing.

## Reproduce and test

Node 24.x; Python 3 for the simple generated root entry; no runtime npm dependencies. Run from root:
```sh
node documentation/run-v034.cjs
node documentation/export-data.cjs
python documentation/build-index.py
node tests/check-release.cjs
```
The new experiment is lightweight. It regenerates the two last-mile CSVs, JSON and JS. Runtime measurements may vary, economic outputs should match within floating-point tolerances. The prior source archive and results are preserved separately; do not overwrite v0.3.3.

For older research only (may be computationally expensive and overwrite *working copies* of historical outputs), use a separate checkout:
```sh
node documentation/run-v031.cjs
node documentation/run-v032.cjs
node documentation/calibration-check-v032.cjs
node documentation/joint-survey-calibration-v032.cjs
```
Historical runner builds and calibration artifacts retain their original version. `run-v033.cjs` is included for provenance; it writes the old JSON in dist, so use a separate checkout. The archival v0.3.1 audit is in `documentation/v031-audit.md`.

Browser checks (optional test-only dependency):
```sh
npm install --no-save playwright
npx playwright install chromium
node tests/browser-smoke.cjs
```
For retained expensive controls too, set `FULL=1` in the environment (PowerShell: `$env:FULL="1"`) before running the script. For an existing Chromium binary set `CHROMIUM_PATH`. This test script has been syntax-checked but **not executed in a working browser**; it checks tab visibility, representative inputs, downloads, and viewport widths, and may need maintenance. Manual interaction with all tabs on the deployed site is still a release gate. It intercepts optional OSM tile requests using a synthetic test image; live tile connectivity needs manual check.

## Directory layout

- `index.html`, `.nojekyll` — root entry for GitHub Pages.
- `dist/` — static UI, source JS, historical experiment data, current last-mile results. `dist/index.html` also opens directly.
- `data/` — exact independently extractable road matrix and WorldPop crop for attribution and redistribution.
- `documentation/` — CPU runners, earlier model audit and build tools.
- `tests/` — numeric and DOM-harness checks, plus unexecuted Playwright smoke suite.
