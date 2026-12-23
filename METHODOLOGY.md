# Methodology — v0.3.4

## Experiment design

The retained counterfactual engine (v0.3.2) provides fixed population, job priors, purpose volumes and mode-choice preferences. The 2026 demand sample is held constant across treatments for a particular rail network and period. The two rail network settings are Existing Phase I and complete HydroMetro Phase IV. Phase I and all earlier proposed lines remain unchanged. The four periods are weekday morning/evening and weekend afternoon/evening; period factors, purpose weights and reverse trips are inherited from `documentation/run-v032.cjs`. The independent destination anchors and assumed link lengths are identical to v0.3.3. The new case is Footpaths + feeders. No optimization, population update or recalibration is performed. See `documentation/v031-audit.md` for the earlier mathematical audit and `documentation/run-v034.cjs` for exact implementation.

## Five treatments

| Treatment | Footpaths | Skywalks on short links | Feeder on long links |
|---|---|---|---|
| Existing access | No | No | No |
| Footpaths | Yes | No | No |
| Footpaths + feeders | Yes | No | Yes |
| Skywalks | Yes | Yes | No |
| Skywalks + feeders | Yes | Yes | Yes |

Only links whose named rail station is active are eligible. Nine assumed anchors: Inorbit, Sarath City, IKEA, Skyview, DLF, HCU, IIIT, Financial District, Knowledge City. Assumed short link (≤0.6 km) skyways and long link feeders are not engineered or surveyed. Baseline access is retained as an option, including other stations.

## Access and mode choice

- Walk footpath time = length / 4.5 km/h × 60 + 1 min; skywalk = same walking time + 0.5 min.
- Long-link feeder = length / 15 km/h × 60 + 4 min, ₹5 fare, equivalent occupancy 20. These are v0.3.3 assumptions, not observed service. The existing access option competes with improved access. Generalized time = minutes + fare / value-of-time × 60; choose minimum. The inherited model recomputes mode shares for the same OD demand.
- Rail trips are completed modeled rail journeys (not transfer boardings); sample ride shift is not an observed vehicle count. Mean trip time = sum of simulated person-minutes divided by total sample person trips across modes. Mean minutes saved = baseline mean minus scenario mean. Person-hours saved = (baseline person-minutes − treatment person-minutes)/60. Negative values are retained. A cheaper/more attractive mode can increase mean time for some trips even when rail use increases.
- Road travel for new approximate destination offsets falls back to great-circle distance × 1.35 when no matrix anchor matches. There is no new OSM road graph or pedestrian network integration in v0.3.4.

## Costs (incremental, illustrative INR crore)

- Footpath capital: ₹2 cr/km; annual maintenance 2% of capital.
- Skywalk capital: ₹25 cr/km + ₹2 cr per short link (added to footpaths); annual maintenance 2.5% of skywalk capital.
- Feeder capital: ₹2 cr per long link; annual asset maintenance 15% of feeder capital (v0.3.3 assumption). Service operation added in v0.3.4: two vehicles per eligible long link × 250 service km/vehicle/day × 365 days × ₹33/km ÷ 10,000,000 = ₹0.60225 cr/link/year, excluding vehicle maintenance. This is a transparent screening allowance, not a verified Indian procurement or operator rate. No fare offset or attendance uplift credited. Fleet/service kilometres are an independent cost allowance, not a capacity-checked service schedule or calculated from simulated equivalent vehicle-hours.
- Annual incremental O&M = walk maintenance + skywalk maintenance + feeder maintenance + feeder operating cost. No baseline metro O&M or baseline road expenditure is charged as a new cost.
- Private fraction p in {0, .25, .5, .75, 1}: private capex = p × skywalk capex; government capex = total capex − private capex; private annual O&M = p × skywalk maintenance; government annual O&M = total annual O&M − private annual O&M. Resource costs do not change with the financing split. The cost allocation is illustrative; land, insurance, depreciation, lift replacement, detailed demand, tax, PPP contracts and contingency need separate studies.
- No claimed commercial revenue/parking savings; private partnerships may benefit from accessibility but no party has committed.

## Observed, estimated, synthetic, simulated, unavailable

Published speed, ridership, official corridor scope and audited financial reference values are observed/reported aggregates from prior research (see exact source register). WorldPop is an estimate, OSRM road distance a derived network estimate. Relative demand weights, access, fleet costs, population allocation and job patterns are model assumptions. All comparison outcomes are simulations. Unavailable: stop-level AFC, observed OD, link/junction traffic counts, timetables, household income, pedestrian surveys and engineering data. The project does not claim calibrated forecasts.

## Version compatibility

All 32 preexisting v0.3.3 rows and original fields were checked against the archived ZIP for exact equality. The model adds fields for new cost/benefit accounting and a fifth treatment. Earlier `data.js`, `research-data.js`, v0.3.1 and v0.3.2 kernels and precomputed results are byte-identical. Route references 217/216 and 216KL were checked against public stop-list references (not imported as GTFS); the archived identifier “Route 216” remains unchanged.
