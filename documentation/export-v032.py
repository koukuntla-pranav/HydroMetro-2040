from pathlib import Path
import json,csv,re,zipfile,shutil,math
root=Path.cwd();dist=root/'dist';dst=Path('/mnt/data');dst.mkdir(exist_ok=True)
source=root/'hydrometro-v032-results.json';p=json.loads(source.read_text());prefix='HydroMetro_2040_v0.3.2'
n=lambda v:f'{v:,.0f}' if v is not None else '—'
f=lambda v,d=2:f'{v:,.{d}f}' if v is not None else '—'
key=lambda x:x['purple']+' / Pink '+('on' if x['pink'] else 'off')+' / Teal '+('on' if x['teal'] else 'off')+' / Kokapet '+('on' if x['kok'] else 'off')
r=p['combos'];base=r[0];best=max(r,key=lambda a:a['score']);fr=p['fullPair'];d=p['fullDifference'];st=p['stress'];res=p['resilience'];robust=sum(next(q['deltaScore'] for q in x['pair'] if q['pink'] and q['teal'] and not q['kok'])>0 for x in st)
bestres=min(res[:24],key=lambda a:(a['common']['lostPct'],a['common']['extraMin']))
assert len(r)==len(set(x['key'] for x in r))==24
assert all(x['connected'] and x['util']<1 for x in r)
assert max(abs(x['conservation']) for x in r)<1e-7
assert len(p['stress'])==23 and len(p['purposeRuns'])==4 and len(p['purposeSensitivity'])==12 and len(p['tealLocalDemand'])==7
assert all(len(x['combos'])==24 and max(abs(q['conservation']) for q in x['combos'])<1e-6 for x in [*p['purposeRuns'],*p['purposeSensitivity']])
assert all(len(x['tests'])==12 for x in res) and len(res)==26
assert all(abs(x)<1e-7 for x in p['calibration']['baselineEquality'].values())
assert p['jointSurveyFit']['converged'] and not p['calibration']['targetFeasible']
assert set(fr[0]['ids'])==set(fr[1]['ids'])
for x in p['budgetExact']:
 if x['budget'] is not None: assert x['best']['cost']<=x['budget']+1e-7
for x in p['tealBudgets']:
 for a in ['localForce','localExclude']:
  if x[a] is not None:
   assert x['budget'] is None or x[a]['cost']<=x['budget']+1e-7
   assert ('teal' in x[a]['ids'])==(a=='localForce')
print('PASS: 24 unique connected cases; phase-IV set equality; conservation; disruption completeness; mode-fit convergence / infeasibility; forced and excluded constraints.')
cols=['purple','pink','teal','kok','cost','newKm','totalKm','stations','score','job60','metro','daily','boardings','vehicleHours','vehicles','roadKm','benefit','per1000','util','bcr','economicNpv','financialNpv','connected','matched']
with (dst/(prefix+'_factorial.csv')).open('w',encoding='utf-8-sig',newline='') as fp:
 w=csv.writer(fp);w.writerow(['experiment']+cols)
 sets=[('2026 original',r),('Uniform engineering',p['uniform']),('2040 moderate growth',p['combos2040']),('Failed original OD mode fit',p['calResults']),('2026 bus/metro ratio fit',p['publicTransportRatio']['combos']),('2022 joint distance/mode fit',p['jointSurveyFit']['combos'])]+[(x['period'],x['combos']) for x in p['purposeRuns']]+[(x['period']+' / '+x['label'],x['combos']) for x in p['purposeSensitivity']]
 for label,rows in sets:
  for x in rows:w.writerow([label]+[x.get(c) for c in cols])
shutil.copyfile(source,dst/(prefix+'_results.json'))
h=(dist/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+ (dist/'style.css').read_text()+'</style>')
for script in re.findall(r'<script src="([^"]+)"></script>',h):
 s=(dist/script).read_text();assert '</script' not in s.lower();h=h.replace(f'<script src="{script}"></script>',f'<script>\n{s}\n</script>')
assert '<script src=' not in h;(dst/(prefix+'.html')).write_text(h)
report=f"""# HydroMetro 2040 v0.3.2 — independent western corridor counterfactuals
**23 December 2026 | Exploratory modelling; not a validated traffic forecast or project feasibility report**

## Executive result
**The ranking reverses when complementary western corridors are added.** Under the unchanged 2026 v0.3.1 model, Kondapur Purple wins standalone 3.221 vs 2.875; Route 216 wins with Pink + Teal 7.848 vs 7.197, and with all other Phase IV corridors fixed 23.191 vs 22.133. This is evidence for network complementarity within the current model, not proof of bankability. Higher absolute sampled economic benefits on Route 216 do not compensate for additional cost in the sample economic NPV.

Original v0.3.1 was preserved as separate previously saved HTML, raw results, report, code ZIP and saved Site version. Source commit ff73bf70cc4a26792d30714b561f2773125aefee. New tab does not remove or replace legacy explorer or old experiment results. Primary experiment executes original Experiments kernel with unchanged default assumptions, same employment and population, road cost, transit speeds, fare and weights. New counterfactual engine is a generated derivative: optional mode-constant fitting, purpose-labeled OD and closures; zero changes result when used with original baseline inputs (exact baseline differences of zero for rail journeys, road km, 60-min job reach and demand). Sample 19,360 trips per representative hour; 93.21% of original OD trips use bundled routed distances. New construction capital includes Red West (₹4,141 crore) and excludes historical Phase I and interest during construction. Alt alignments use original structure design; a matched-grade sensitivity repeats the factorial. No reweighting to favor either option. 
Actual Node CPU batch {p['stats']['runtimeMs']/1000:.2f}s, {p['stats']['main']['evaluations']} cached primary-context evaluations, {p['stats']['future']['evaluations']} 2040, {p['stats']['stressEvaluations']} standard stress, {p['stats']['purposeEvaluations']} purpose-context configurations (additional resilience, localized tests, calibration fits and grade comparisons not included in these cache counts). Node 24.24, AMD EPYC 9V74, single-threaded, final RSS {p['stats']['hardware']['rssMiB']} MiB; separate calibration addenda actually ran. Regression checks passed; browser filters tested. Reproduce: node documentation/run-v032.cjs; node documentation/calibration-check-v032.cjs; node documentation/joint-survey-calibration-v032.cjs.

## 1. Four cases (matched assumptions)
| Purple | Pink + Teal | Construction ₹ cr | Score | Jobs ≤60 min (%) | Added sample rail rides/day* | Peak sample veh-h saved | Sample annual economic benefits ₹ cr |
|---|---|---:|---:|---:|---:|---:|---:|
"""
for x in p['four']:report+=f"| {x['purple']} | {x['pink']} | {n(x['cost'])} | {f(x['score'],3)} | {f(x['job60'])} | {n(x['daily'])} | {n(x['vehicleHours'])} | {f(x['benefit'])} |\n"
report+="""
*Incremental vs Phase I only, legacy annualization (representative peak hour × 1800/365). Vehicle-hours are road proxy with feeder and induced-demand accounts, not observed congestion. Job measure is population-weighted fraction of synthetic job opportunities reachable by walk or train-based travel within threshold. All route cases include Red West. Route 216 has extra alignment costs ₹1,242 cr; only same structure rate test changes grade to uniform-review. Ranking reverses: route standalone Δ -0.346 vs full feeders +0.652 (uniform-grade +0.652). 
## 2. All 24 combinations 
"""
report+="| Purple | Pink | Teal | Kokapet | Capex ₹ cr | Score | Jobs ≤60 min % | Added sample rides/day | Veh-hours saved | Benefit ₹ cr |\n|---|---|---|---|---:|---:|---:|---:|---:|---:|\n"
for x in r:report+=f"| {x['purple']} | {int(x['pink'])} | {int(x['teal'])} | {int(x['kok'])} | {n(x['cost'])} | {f(x['score'],3)} | {f(x['job60'])} | {n(x['daily'])} | {n(x['vehicleHours'])} | {f(x['benefit'])} |\n"
report+="""
Across paired contexts Route 216 loses the standalone comparison both with and without Kokapet, wins composite score in all six contexts with Pink or Teal, and wins the 60-minute job measure only in contexts with Teal. This is a complementarity effect, not just a larger network. Teal alone and Pink alone differ; note Pink's standalone composite 3.219818 and Kondapur 3.220904 is almost a tie. Kokapet and Teal share considerable western coverage. 
## 3. Full masterplan
Every other corridor of Phase IV fixed (no reference-only govt Kokapet or optional Gold); only Purple changes.
| Metric | Route 216 | Kondapur | Difference R216–Kondapur |
|---|---:|---:|---:|
"""
for label,k,dk,places in [('Capital cost ₹ cr','cost','cost',0),('Score','score','score',3),('60-minute job access %','job60','access',2),('Additional sample rail rides/day','daily','rides',0),('Peak sample vehicle-hours saved','vehicleHours','vehicleHours',0),('Road vehicle equivalents avoided/hr','vehicles','vehicles',0),('Sample annual benefit ₹ cr','benefit','benefit',2),('Sample economic NPV ₹ cr','economicNpv','npv',0)]:
 report+=f"| {label} | {f(fr[0][k],places)} | {f(fr[1][k],places)} | {f(d[dk],places)} |\n"
report+="""
The NPV is worse for Route 216 by ~₹1,173 crore, a negative result; neither sample economic return is valid for project appraisal. Congestion-relief values are vehicle hours, not actual traffic reduction or network equilibrium. In 2040 moderate growth, Phase IV score 23.236 vs 22.363, and employment access 35.42% vs 34.82%. No promised future demand.
## 4. Teal's earlier 0/23: investigate rather than reject
- Price ₹12,115 crore on original design, infeasible at ₹10,000 cap even alone. Full-pool dynamic greedy from empty does not always select it. Forced inclusion followed by two passes of swap/local improvement shows alternative paths. Re-evaluated all other packages, whole-package budget and connectivity restrictions, no globally proven full-network optimum. 
| Budget | Best tested force Teal score | Best exclude Teal score | Exclude − Force (opportunity cost) |
|---:|---:|---:|---:|
"""
for x in p['tealBudgets']:report+=f"| {n(x['budget'])} | {f(x['localForce']['score'],3) if x['localForce'] else 'Infeasible'} | {f(x['localExclude']['score'],3) if x['localExclude'] else '—'} | {f(x['opportunity'],3)} |\n"
report+="""
Negative opportunity cost means force found a higher score, not proof of the true optimal opportunity cost. At ₹50k, the forced solution equals the prior restricted HydroMetro optimum and improves best tested excluding Teal by 0.725 points. At ₹75k and ₹100k best exclusion is stronger. The original 0/23 was a *particular greedy search* over all packages, not a negative marginal contribution or universal rejection. The new exact western-restricted 23 stress search selects Teal in 21/23 (budget and candidate set differ). In the same sensitivity settings, Route216 with both feeders is ahead 23/23 at identical other packages, including cases that exceed the budget cap. Under the fixed cap, some complete combos not feasible.
- Overlap: approximate population-centroid catchment overlap is 64.8% already with Pink and Route216, 100% with Kokapet at the 2.5km radius. This is not surveyed station catchment coverage. Teal marginal score is +2.871 with Route216 alone, +1.813 with Route216+Pink, +0.968 with Route216+Pink+Kokapet. In contrast with Kondapur+Pink+Kokapet only +0.594. Teal offers genuine travel/link improvements even if broad catchments overlap.
- Hypothetical Teal-only discounted costs (20/40/60%) are not engineering assumptions: at ₹50k the all-feeders plus Kokapet becomes feasible under the 40% discount. At ₹25k it only wins around the 60% test. 
- Localized synthetic demand reweighting of residential and commercial OD endpoint proxies (+50%, +100%, combined increase and −50%) conserves total sample trips. No movement in job-access weights. These seven cases all retain Route 216+Pink+Teal as the ≤₹50k western solution; force minus exclude score range 0.489–0.786. No claim actual local demand underestimated. 
## 5. Non-office and time-of-day tests
Purpose shares, direction fractions and hourly sample factors are explicit assumptions. Work uses original job distribution. Shopping: Sarath City, IKEA, Inorbit (Durgam Cheruvu metro-neighborhood proxy), stadium leisure; education: HCU, IIIT, ISB, JNTU; healthcare: Gandhi, ESI, Osmania, Owaisi and western proxy; rail terminals: Lingampally, Hafeezpet/HITEC MMTS, Secunderabad, Kacheguda, Charlapalli, Nampally, Falaknuma; evening commercial: DLF, Skyview, IT and central hubs; airport passengers/employees separately; other. All period profiles are synthetic and explicitly source-labeled. 
| Period | Sample hourly total | Route216–Kondapur score with both feeders | Shopping sample trips → rail rides (R216 + feeders) | Education sample trips → rail rides |
|---|---:|---:|---|---|
"""
for a in p['purposeRuns']:
 q=next(x for x in a['combos'] if x['key']=='Route 216|1|1|0');v=q['purposeStats'];ds=next(x['deltaScore'] for x in a['pair'] if x['pink'] and x['teal'] and not x['kok'])
 report+=f"| {a['period']} | {n(a['total'])} | {f(ds,3)} | {n(v['shopping']['total'])} → {n(v['shopping']['rail'])} | {n(v['education']['total'])} → {n(v['education']['rail'])} |\n"
report+="""
All four original time profiles and twelve purpose-mix / attempted mode-fit sensitivities favor Route216 with both feeders; these are synthetic scenarios, not measured weekend validation. Airport movements are zero rail in western-only cases; full Phase IV has modeled rail journeys for airport passenger and employee groups, separately. See all purpose category totals and rail journeys in JSON and UI. The published anchor levels below weight relative destinations within the purpose (not actual OD or calibrated peak arrival rates).
## 6. Network resilience
26 networks tested against 12 events. Station closure blocks entry, exit and transfers, with trains through-running; segment outage removes both directions of one named line edge. Rail baseline riders fixed; remaining paths found with same feeder rules and shortest generalized time. Mean extra minutes is passenger-weighted nonnegative delay among retained rail users (not mean of affected only); if feeder and other metro route still work, connectivity preserved. No train congestion/crowding after closure, no simultaneous shocks. Common 10-event suite gives zero to not-installed assets; active-only table also exported. 
| Western network | Mean lost rail connectivity % | Worst lost % | Mean extra minutes among retained riders |
|---|---:|---:|---:|
"""
for k in ['Route 216|0|0|0','Kondapur|0|0|0','Route 216|1|1|0','Kondapur|1|1|0','Route 216|1|1|1','Kondapur|1|1|1','Full Route 216','Full Kondapur']:
 x=next(x for x in res if x['key']==k);a=x['common'];report+=f"| {k} | {f(a['lostPct'],3)} | {f(a['worstLoss'],3)} | {f(a['extraMin'],3)} |\n"
report+="""
Many networks tie at zero loss; tie-break mean delay yields **Kondapur+Pink+Teal+Kokapet (0.709 min)**, not Route216. This is a negative finding for the original alignment. Route216 full Phase IV has slightly lower mean extra delay than full Kondapur (1.004 vs 1.061). Loss and retained volumes vary across networks; low exposure is not inherently better. Both feeder networks remove modeled lost-rail connectivity for the tested shocks. No observed service disruption probability or economic valuation of redundancy, so the extra cost cannot be justified from this resilience test alone.
## 7. Calibration; absolute finance still withheld
The synthetic OD has mean distance 18.40km and 84.62% two-wheeler share; only 21.15% of trips have a valid train-based path. EoMI respondent average 5.48km, mapped mode targets (excluded unmodeled categories) metro 28.66%, bus 39.92%, two-wheeler 3.04%. These data are from 2022 and not a citywide 2026 mode share. 
- Fit 1: attempt mode constants only. Rail ceiling 21.15% makes target 28.66% infeasible. Iteration cap 350, fitted rail share 21.15% (saturated), sample daily 20,194. Do not treat as calibration success.
- Fit 2: alternate contemporaneous press-reported counts ratio metro / (bus+metro) ~14.29–15.25% vs original 36.50%. Fit relative metro prior to midpoint 14.77% (multiplier 0.166776). Sample daily rail 1,592, bus 9,188. Fits ratio only, drastically misses totals, not the same target as 2022 survey. Ratio case R216+feeders 5.940 vs Kondapur 5.556.
- Fit 3: independent 2022 trip mean 5.48km and survey mode shares jointly. Gravity decay estimated 2.02747 km from 18 km via bisection; rail eligible share 32.56%; 112 iterative modal-constant updates converge (mean absolute error < 0.00002 in share units). Rail share 28.65%; sample 27,358 vs independently held-out 417,000 FY26. Large discrepancy remains; mode constants extreme, survey and 2026 bus/metro ratio conflict. Joint fit still favors Route216 with feeders 16.487 vs Kondapur 15.438 under changed OD/priors, not a comparable primary score. No total trip multiplication, no real citywide calibration. Need current household trip diary, purpose period counts, observed AFC station pairs and journeys, transit service times, true fare tables, MMTS and bus network competition as additional modes, observed traffic counts, measured mode choice and station catchments. Absolute financial IRR, NPV, real savings and benefits withheld; bundle sample values retained for mathematical screening.
## 8. Construction sequencing
Exact feasible western subsets and nested irreversible sequences; maximize sum of four milestone scores. No track shared cost deductions or construction delay timing. A smaller-budget independent optimum may not be nested in larger budget (e.g. optional Kokapet).
| Cap | Best ≤ cap independent western combo | Score |
|---:|---|---:|
"""
for x in p['budgetExact']:report+=f"| {n(x['budget']) if x['budget'] is not None else 'Unconstrained'} | {key(x['best'])} | {f(x['best']['score'],3)} |\n"
report+="""
Optional-Kokapet nested Route216 sequence: at ₹10k Red West+Kokapet; at ₹25k add Pink; at ₹50k add Route216 only (Teal deferred, cost ₹41,220 cr, score 7.263); at ₹75k add Teal (₹53,335 cr, score 8.230). Alternative Kondapur nested path similarly adds Purple before Teal but score 7.544 at final. Early standalone Kondapur better; completing Pink+Teal changes ranking. This schedule assumes equal milestone weights and complete packages, not construction dates or tender order.
## 9. Separate objectives
"""
report+=f"""| Objective | Best model result within comparison scope |
|---|---|
| Best standalone Purple | Kondapur, 3.221. Pink (alone with Red West) almost tied at 3.220. |
| Best complete complementary network | Route216 + Pink + Teal + Kokapet; score {f(best['score'],3)}, cost ₹{n(best['cost'])} cr. |
| Best cost-effective western network | Common Red West alone ₹0.221 sample annual benefit per ₹1,000 cr; excluding sunk/common package, Pink + Kokapet gives ₹0.199 incremental sample annual benefit per ₹1,000 cr. This is not actual BCR. |
| Best congestion proxy | Route216 + Pink + Teal + Kokapet, {n(best['vehicleHours'])} sample vehicle-hours saved per peak hour. Full Phase IV Route216 saves {n(fr[0]['vehicleHours'])}. |
| Best employment accessibility | Same complete western network {f(best['job60'])}% synthetic jobs versus complete Phase IV Route216 {f(fr[0]['job60'])}%. |
| Most resilient western network | Kondapur + Pink + Teal + Kokapet, tied zero losses, lowest mean delay {f(bestres['common']['extraMin'],3)} min in common suite. Not a monetary justification. |
| Best long-term 2040 | Route216 + Pink + Teal + Kokapet score {f(max(x['score'] for x in p['combos2040']),3)}; complete Phase IV matched Route216 23.236 vs Kondapur 22.363. |

## 10. Source register (not all numbers are directly comparable)
| Data | Evidence | Status / use |
|---|---|---|
| FY26 417,000 average rail rides/day, FY25 444,000 | [L&T integrated annual report](https://investors.larsentoubro.com/upload/AnnualRep/FY2026AnnualRepLNTIARFY2026.pdf) | observed operator aggregate, holdout only |
| HMRL ~450,000 day | [Acquisition release Apr 2026](https://hmrl.co.in/wp-content/uploads/2026/04/29.04.2026-Hyderabad-Metro-Rail-taken-over-by-the-State-Government.pdf) | approximate current ridership, not separate station OD |
| 2022 respondent mode share & average distance | [OMI Hyderabad EoMI report](https://olawebcdn.com/ola-institute/Ease_of_Moving_Index_Hyderabad_City_Profile.pdf) p.10 | survey data for conditional fits, not exhaustive city mode counts |
| October 2026 press-reported daily bus and metro | [Hans India](https://www.thehansindia.com/news/cities/hyderabad/tgsrtc-launches-common-bus-metro-pass-1127872), [Times of India](https://timesofindia.indiatimes.com/city/hyderabad/common-meeticket-for-rtc-buses-metro-from-today/articleshow/134645432.cms) | approximate 2.5m/0.45m and 3m/0.5m pairs; only ratio fit |
| Airport 30.48m passenger movements FY26 | [GMR annual report](https://nsearchives.nseindia.com/annual_reports/AR_30762_GMRAIRPORT_2025_2026_A_10784864_27082026215312.pdf) | operator throughput; airport hourly ground OD and employee commute unavailable |
| HCU 5,750 students | [University annual report FY24–25](https://gadmin.uohyd.ac.in/wp-content/uploads/2025/12/Annual-Report-2024-25-Final-09-12-2025.pdf) | enrollment, not trips; relative education weight |
| Sarath City 19,105 daily visitors | [GeoIQ reported in Telangana Today](https://telanganatoday.com/sarath-city-nexus-mall-hyderabad-rank-among-indias-most-visited-malls) FY24–25 Q1 | third-party footfall estimate; shopping weight |
| Inorbit 18,000 weekday / 35,000 weekend footfall | [Shopping Centres Association industry listing](https://www.scai.in/portfolio/inorbit-mall-2/) | date unspecified; shopping weight at Durgam Cheruvu proxy |
| HMRL static transit data | [HMRL open data](https://hmrl.co.in/open-data/) | discovery, GTFS not freshly downloaded/integrated; AFC not acquired |
| Other destinations, period shares, residential weights, employee counts | explicit synthetic assumptions | no site footfall data for IKEA, DLF, IIIT, ISB, JNTU, hospitals or measured Lingampally/MMTS OD integrated; no false observation |

## Version history and run notes
v0.3.1 remains as separate previous Library downloads and original Site commit; original data.js, research.js, research-data.js, experiment-core.js, experiment-results.js, experiment-ui.js unchanged. v0.3.2 adds Western network lab and separate result/kernel/runner. Under unchanged assumptions, factorial plus full reversal robust to modeled tests. Calibration is conditional to older survey; conflict with 2026 independent aggregates, failure to fit absolute volume and unverified engineering mean no defensible citywide congestion percentage or financial investment case. Resilience expense cannot be justified quantitatively without outage frequencies and realistic rerouting, and 2040 growth remains assumptions rather than forecast.
"""
(dst/(prefix+'_Research_Report.md')).write_text(report)
with zipfile.ZipFile(dst/(prefix+'_source.zip'),'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for pth in sorted(dist.glob('*')):
  if pth.is_file():z.write(pth,pth.relative_to(root))
 for pth in sorted((root/'documentation').glob('*')):
  if pth.is_file():
   if pth.name=='run-v031.cjs':z.writestr(str(pth.relative_to(root)),pth.read_text().replace('/workspace/scratch/2c6dc6515d28/hydrometro-v031-results.json','hydrometro-v031-results.json'))
   else:z.write(pth,pth.relative_to(root))
 z.writestr('README.md','''# HydroMetro v0.3.2
Open dist/index.html locally, or the standalone HTML deliverable. Reproduce with Node 24.x from extracted checkout:
node documentation/run-v032.cjs
node documentation/calibration-check-v032.cjs
node documentation/joint-survey-calibration-v032.cjs
The three commands produce hydrometro-v032-results.json and dist/counterfactual-results.js. The separate counterfactual core is bundled; regeneration optional: python documentation/build-v032-core.py. Original v0.3.1 inputs and results retained. No npm dependencies. Benchmarks and timing vary by hardware. These are exploratory, uncalibrated sample transport estimates. No citywide forecast.
''')
with zipfile.ZipFile(dst/(prefix+'_source.zip')) as z:assert z.testzip() is None
for a in dst.glob(prefix+'*'):print(a,a.stat().st_size)
