# v0.3.4 QA status — 23 December 2026

**Release candidate only. Full browser QA remains incomplete.**

| Check | Outcome |
|---|---|
| v0.3.3 source restored from original archived ZIP | PASS; archive kept untouched |
| New last-mile calculation | PASS; 40 unique network/period/treatment runs completed in Node 24.24.0 |
| v0.3.3 regression | PASS; all 32 previously generated rows and every original field exactly equal |
| Prior geography, research inputs, v0.3.1/v0.3.2 experiment kernels and bundled results | PASS; six respective files compared byte-for-byte with v0.3.3 archive |
| Trip conservation across 40 cases | PASS; largest absolute error 9.1×10⁻¹¹ sample trips |
| All five cost allocations on each case (200 rows) | PASS; public + private = total capital and annual expenses; no private share of footpath or feeder cost |
| CSV/JSON/JS result agreement, data extraction agreement | PASS; expected 40/200 data rows; WorldPop/OSRM copies match |
| JS syntax, root and dist HTML local asset references / static ID uniqueness | PASS; all JS and CJS syntax checked, HTML references resolved |
| Last-mile input combinations (two networks × four periods × five share values × five link treatments) and three export handlers | PASS in a minimal DOM harness; **not actual browser interactions** |
| Responsive design | Source/CSS review and fixes applied; **not rendered or visually verified** |
| Browser launch / navigation | BLOCKED. Installed Chromium wrapper pointed to nonexistent executable; separate cloud browser could not connect to workspace localhost and rejected local-file navigation. No live control, export download, fullscreen, street map or mobile check completed. |
| Browser smoke suite | Written and syntax-checked; execution pending. |
| Data security/redistribution | Licence source review and lightweight pattern scan; no private credentials, personal trip records, private domain or source reports intentionally shipped. Not a legal or independent security audit. |
| GitHub Pages deployment | Not performed; root entry and relative asset links ready for upload, deployment smoke test still required. |

## Manual public-release checklist (pending)
1. Check desktop Chromium/Edge and mobile Safari/Chrome at 320–1440px. Navigate all seven tabs without clipping, unintended page-level horizontal scrolling or hidden tabs. Verify locally scrollable data tables.
2. Network: all phases and official presets, both Purple alignments, every corridor toggle, each assumption, reset, zoom, pan, keyboard arrows, IT focus, labels, grade, hotspot, fullscreen enter/exit, street layer and attribution, all seven research layers, two different journey endpoints and scenario JSON.
3. Scenario analysis: charts/phase rows load map; Purple and two-airport tables display.
4. Research & finance: run selected scenario; change financing presets and parameters, recalculate, compare complete and equal budget, test marginal corridors, seeded sensitivity and future years, import valid/invalid fixtures for population, employment and road matrix, restore, export JSON/CSV, load optimization. Do not upload personal data.
5. Experiments: all archived budget and finance selectors, map load, downloads, custom algorithm with a small budget, status and error handling.
6. Western lab: all scenario, Kokapet, sort, period, network and resilience dropdowns, both downloads. Check old “Route 216” ID is explained.
7. Last-mile: both networks, four periods, five slider levels, five link-detail treatments and three downloads. Check government and private expenses sum to the unchanged totals, negative savings shown.
8. Model & sources: source links, disclaimer/evidence labels, attribution; confirm no real-time or forecast claims.
9. Test repository URL at a GitHub Pages subpath; repeat offline without OSM tiles.
10. Approve original source licensing, add public maintainer contact, and publish only after reviewing test results.

Run `node tests/check-release.cjs` for repeated numeric/harness QA. The included optional Playwright script is a starting point for real browser testing, not evidence of a completed test. Use `FULL=1` for expensive retained actions, then manual checklist for untested areas.

## Selected computed results — Phase IV weekday morning

| Treatment | Rail trips/sample h | Change vs existing | Mean min saved | Person-hours saved/sample h | Incremental construction ₹cr | Annual expenses ₹cr |
|---|---:|---:|---:|---:|---:|---:|
| Existing access | 10064.58 | 0 | 0 | 0 | 0 | 0 |
| Footpaths | 10185.44 | +120.86 | -0.067 | -21.62 | 11.50 | 0.23 |
| Footpaths + feeders | 10294.20 | +229.62 | +0.144 | +46.56 | 15.50 | 2.0345 |
| Skywalks | 10203.91 | +139.33 | -0.041 | -13.21 | 104.25 | 2.54875 |
| Skywalks + feeders | 10312.67 | +248.09 | +0.170 | +54.97 | 108.25 | 4.35325 |

These are actual outputs of a synthetic model, not observed passenger counts or actual cost estimates. Footpaths + feeders deliver about 92.6% of the additional weekday morning rail journeys at 14.3% of the combined treatment's capital cost, conditional on the assumptions; skywalks may provide other unquantified safety/weather/accessibility and reliability benefits. This is a screening comparison only.
