// Dependency-free regression checks, NOT a browser/layout test.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const p=n=>fs.readFileSync(n,'utf8'),run=(file,variable)=>vm.runInNewContext(p(file)+'\n'+variable);
const Z=JSON.parse(p('dist/lastmile-results.json')),R=run('dist/research-data.js','researchData');
const old=run('dist/counterfactual-results.js','counterfactualResults'),x=run('dist/experiment-results.js','experimentResults');
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol, a+' != '+b);
assert.equal(Z.version,'0.3.4');assert.equal(Z.results.length,40);
assert.equal(new Set(Z.results.map(r=>[r.network,r.period,r.scenario].join('|'))).size,40);
assert.equal(old.combos.length,24);assert.equal(old.resilience.length,26);assert.equal(old.purposeRuns.length,4);
assert.equal(R.population.cells.length,7707);assert.equal(R.population.cells.filter(c=>c[2]>0).length,7623);
near(R.population.cells.reduce((s,c)=>s+c[2],0),R.population.total);
assert.equal(R.roadMatrix.names.length,58);for(const key of ['km','freeMin']){assert.equal(R.roadMatrix[key].length,58);R.roadMatrix[key].forEach(row=>assert.equal(row.length,58))}
assert.equal(JSON.stringify(R.population),JSON.stringify(JSON.parse(p('data/worldpop-2026-hyderabad-crop.json'))));
assert.equal(JSON.stringify(R.roadMatrix),JSON.stringify(JSON.parse(p('data/osrm-road-matrix.json'))));
for(const row of Z.results){
 const b=Z.results.find(q=>q.network===row.network&&q.period===row.period&&q.scenario==='Existing access');
 near(row.totalTrips,b.totalTrips);near(row.conservation,0);
 near(row.deltaMetro,row.metro-b.metro);near(row.meanMinutesSaved,b.avgTime-row.avgTime);near(row.personHoursSaved,(b.personMinutes-row.personMinutes)/60);
 near(row.capex,row.footCapex+row.skyCapex+row.feederCapex);
 near(row.maintenance,row.footMaintenance+row.skyMaintenance+row.feederMaintenance);near(row.annualOpex,row.maintenance+row.feederOperating);
 if(row.scenario.includes('feeders'))near(row.feederOperating,row.feederCapex/2*2*250*365*33/1e7);else near(row.feederOperating,0);
 assert.deepEqual(row.costShares.map(q=>q.privatePct),[0,25,50,75,100]);
 for(const s of row.costShares){near(s.publicCapex+s.privateCapex,row.capex);near(s.privateCapex,row.skyCapex*s.privatePct/100);near(s.publicAnnualOpex+s.privateAnnualOpex,row.annualOpex);near(s.privateAnnualOpex,row.skyMaintenance*s.privatePct/100);assert.ok(s.publicCapex>=0&&s.publicAnnualOpex>=0);}
}
assert.equal(JSON.stringify(Z),JSON.stringify(run('dist/lastmile-data.js','LASTMILE')));
assert.equal(p('dist/lastmile-results.csv').trim().split('\n').length,41);
assert.equal(p('dist/lastmile-cost-sharing.csv').trim().split('\n').length,201);
// Minimal DOM harness: exercises last-mile rendering and each selector without a real browser.
const elems=new Map(),el=id=>{if(!elems.has(id))elems.set(id,{id,value:({lmNet:'Phase IV',lmPeriod:'Weekday morning',lmShare:'50',lmLinkScenario:'Skywalks + feeders'})[id]||'',innerHTML:'',textContent:'',setAttribute(){},click(){}});return elems.get(id)};
let downloads=[];
const nav={insertBefore(){}},main={append(){}};
const env={document:{getElementById:el,createElement(tag){return {tag,dataset:{},style:{},setAttribute(){},click(){downloads.push(this.download)}}},querySelector(s){return s==='main'?main:s==='nav'?nav:el('method-tab')}},switchTab(){},URL:{createObjectURL(){return 'blob:test'},revokeObjectURL(){}},Blob, setTimeout:f=>f()};
vm.runInNewContext(p('dist/lastmile-data.js')+'\n'+p('dist/lastmile-ui.js'),env);
for(const network of ['Phase I','Phase IV'])for(const period of [...new Set(Z.results.map(r=>r.period))])for(const share of [0,25,50,75,100]){
 el('lmNet').value=network;el('lmPeriod').value=period;el('lmShare').value=String(share);el('lmShare').oninput();
 assert.equal(el('lmPct').textContent,share+'%');assert.equal((el('lmTransport').innerHTML.match(/<tbody><tr>|<\/tr><tr>/g)||[]).length,5);
 for(const treatment of [...new Set(Z.results.map(x=>x.scenario))]){el('lmLinkScenario').value=treatment;el('lmLinkScenario').oninput();assert.ok(el('lmLinks').innerHTML.includes('Potential partner'));}
}
for(const id of ['lmJSON','lmCSV','lmShareCSV'])el(id).onclick();
assert.equal(downloads.length,3);
console.log('PASS: 40 unique cases, conservation, fixed demand, 200 cost-share allocations, data equality, archive counts, all 200 last-mile selector combinations and three download handlers (DOM harness only).');
