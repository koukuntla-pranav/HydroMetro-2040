'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('en-IN');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pct=n=>Number.isFinite(n)?(n>0?'+':'')+Math.round(n)+'%':'—';
const distance=(a,b)=>{const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r;const q=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(q)))};
const base=new Set(routes.filter(r=>r.phase===0).map(r=>r.id));
const cumulative=p=>new Set(routes.filter(r=>r.phase<=p&&r.id!=='gold'&&!r.referenceOnly).map(r=>r.id));
let enabled=cumulative(4),phase=4,alignment='revised',showHot=true,showLabels=true,showBase=false,showGrade=false;
const params={demand:22000,speed:17.2,metro:33,headway:4,transfer:5,adoption:80,access:2.5};
const settings=[
['demand','Synthetic trips / peak hr',4000,60000,2000,''],
['speed','Peak road speed',12,40,.1,' km/h'],
['metro','Metro in-motion speed',22,55,1,' km/h'],
['headway','Train headway',2,12,1,' min'],
['transfer','Transfer walking time',2,12,1,' min'],
['adoption','Maximum metro adoption',30,100,5,'%'],
['access','Origin access radius',1,4,.5,' km']
];
const stationList=Object.keys(stations);
const linesFor=(set,alt)=>routes.filter(r=>set.has(r.id)).map(r=>r.id==='purple'&&alt==='original'?{...r,desc:'BHEL – Kondapur – Lakdikapul',stops:originalPurple}:r);
const serviceId=r=>r.id.startsWith('red')?'red':r.id.startsWith('blue')?'blue':r.id.startsWith('green')?'green':r.id;
const lineById=id=>routes.find(r=>r.id===id);
function graph(set,alt,p=params){
 const lines=linesFor(set,alt), adj=new Map(), info=new Map(), stops=new Map();
 function node(s,l){const key=s+'|'+l;if(!adj.has(key)){adj.set(key,[]);info.set(key,{station:s,line:l});if(!stops.has(s))stops.set(s,[]);stops.get(s).push(key)}return key}
 function edge(a,b,c,type){adj.get(a).push({to:b,c,type});adj.get(b).push({to:a,c,type})}
 for(const r of lines){const srv=serviceId(r);for(let i=0;i<r.stops.length;i++){const n=node(r.stops[i],srv);if(i){const prev=node(r.stops[i-1],srv);const km=distance(stations[r.stops[i-1]],stations[r.stops[i]])*1.12;edge(n,prev,km/(srv==='airport'?Math.max(50,p.metro):p.metro)*60+(p.dwell??.55),'train')}}}
 for(const ns of stops.values())for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++)edge(ns[i],ns[j],p.transfer+p.headway/2,'transfer');
 return {adj,info,stops,lines,p};
}
function nearby(g,name,radius,access){
 g.nearCache??=new Map();const key=name+'|'+radius;if(g.nearCache.has(key))return g.nearCache.get(key);const loc=stations[name];const result= [...g.stops.keys()].map(n=>({n,km:distance(loc,stations[n])})).filter(x=>x.km<=radius).sort((a,b)=>a.km-b.km).slice(0,4).map(x=>({...x,c:x.km<.85?x.km/4.8*60+2:x.km/15*60+6}));g.nearCache.set(key,result);return result;
}
function dijkstra(g,origin){
 const costs=new Map(),prev=new Map(),done=new Set(),access=nearby(g,origin,g.p.access);
 for(const x of access)for(const key of g.stops.get(x.n)){costs.set(key,x.c+g.p.headway/2);prev.set(key,null)}
 while(true){let min=Infinity,key=null;for(const [k,c] of costs)if(!done.has(k)&&c<min){min=c;key=k}if(key===null)break;done.add(key);
 for(const e of g.adj.get(key)){const v=min+e.c;if(v<(costs.get(e.to)??Infinity)){costs.set(e.to,v);prev.set(e.to,key)}}}
 return {costs,prev};
}
function journey(g,origin,dest,tree=dijkstra(g,origin)){
 let best=Infinity,end=null;
 for(const x of nearby(g,dest,1.6))for(const key of g.stops.get(x.n)){let cost=(tree.costs.get(key)??Infinity)+x.c;if(cost<best){best=cost;end=key}}
 const path=[];if(end!==null){for(let n=end;n!==null&&n!==undefined;n=tree.prev.get(n))path.push(g.info.get(n));path.reverse()}
 return {minutes:best,path,transfers:path.filter((n,i)=>i&&n.line!==path[i-1].line).length};
}
const region=(o,kind)=>{const s=stations[o];return kind==='all'||kind==='nw'&&s.lat>17.47&&s.lon<78.46||kind==='west'&&s.lon<78.365&&s.lat>17.44||kind==='north'&&s.lat>17.48&&s.lon>78.365||kind==='east'&&s.lon>78.40};
const rawOD=[];let sumWeight=0;
for(const [o,ow] of origins)for(const [d,dw] of destinations){if(o===d)continue;let w=ow*dw;rawOD.push({o,d,w});sumWeight+=w}
function roadTime(o,d,p){return distance(stations[o],stations[d])*1.35/p.speed*60+8}
function simulate(set,alt,p=params){
 const g=graph(set,alt,p),trees=new Map(),hs=hotspots.map(h=>({...h,flow:h.background}));let roadTrips=0,metroTrips=0,coverage=0,totalTime=0;
 for(const {o,d,w} of rawOD){if(!trees.has(o))trees.set(o,dijkstra(g,o));const t=journey(g,o,d,trees.get(o)).minutes,road=roadTime(o,d,p),volume=p.demand*w/sumWeight;
 const share=Number.isFinite(t)?(p.adoption/100)/(1+Math.exp(clamp((t-road)/10,-60,60))):0;
 const v=volume*(1-share)/1.3;metroTrips+=volume*share;roadTrips+=v;if(Number.isFinite(t)&&t<=road+15)coverage+=volume;totalTime+=volume*(Number.isFinite(t)?t*share:0)+volume*(1-share)*road;
 for(const h of hs){if(h.dest.includes(d)&&region(o,h.region))h.flow+=v*.58;}
 }
 for(const h of hs){h.ratio=h.flow/h.capacity;h.delay=4*.15*h.ratio**4;h.vdelay=h.delay*h.flow}
 return {g,hs,roadTrips,metroTrips,coverage:coverage/p.demand*100,average:totalTime/p.demand,delay:hs.reduce((a,h)=>a+h.vdelay,0),stations:g.stops.size};
}
let current,baseline,scenarios=[];
function relative(m,b){return {avoided:b.roadTrips-m.roadTrips,delay:b.delay?100*(b.delay-m.delay)/b.delay:0,roadPct:b.roadTrips?100*(b.roadTrips-m.roadTrips)/b.roadTrips:0}}
function update(){baseline=simulate(base,alignment);current=simulate(enabled,alignment);let r=relative(current,baseline);
 $('kTrip').textContent=fmt(r.avoided);$('kDelay').textContent=Math.round(r.delay)+'%';$('kCoverage').textContent=Math.round(current.coverage)+'%';
 $('activeCount').textContent=enabled.size+' enabled';$('mapSubtitle').textContent=current.stations+' candidate stations · '+enabled.size+' corridor packages';renderPhases();renderLines();renderHotspots();renderLegend();draw();planJourney(false);if(!$('analysis').hidden)renderAnalysis();
}
function renderPhases(){$('phases').innerHTML=phases.map(p=>'<button class="phase '+(phase===p.id?'active':'')+'" data-phase="'+p.id+'"><span class="num">'+p.name.replace('Phase ','')+'</span><span><strong>'+p.desc+'</strong><small>'+p.name+' · cumulative</small></span></button>').join('');
 $('phases').querySelectorAll('button').forEach(b=>b.onclick=()=>{phase=+b.dataset.phase;enabled=cumulative(phase);update();fitMap()});
 $('alignmentHint').textContent=alignment==='revised'?'BHEL interchange → Lingampally Railway → HCU → Gachibowli.':'BHEL → Allwyn → Hafeezpet → Kondapur / Sarath City.'}
function renderLines(){$('lines').innerHTML=routes.map(r=>'<label class="line"><input type="checkbox" data-line="'+r.id+'" '+(enabled.has(r.id)?'checked ':'')+(r.phase===0?'disabled':'')+'><span class="line-swatch" style="background:'+r.color+'"></span><span><b>'+r.name+'</b><small>'+(r.id==='purple'&&alignment==='original'?'BHEL – Kondapur – Lakdikapul':r.desc)+'</small></span><span class="phase-tag">'+(r.referenceOnly?'Ref.':phases[r.phase].name.replace('Phase ',''))+'</span></label>').join('');
 $('lines').querySelectorAll('input').forEach(el=>el.onchange=()=>{el.checked?enabled.add(el.dataset.line):enabled.delete(el.dataset.line);phase=-1;update()});
}
function renderHotspots(){$('hotspots').innerHTML=current.hs.map((h,i)=>{let reduc=100*(baseline.hs[i].vdelay-h.vdelay)/baseline.hs[i].vdelay;return '<div class="hot" tabindex="0" role="button" data-hot="'+i+'"><div class="hotrow"><b>'+h.name+'</b><span>'+Math.round(reduc)+'% less delay</span></div><div class="bar"><i style="width:'+clamp(h.ratio/2*100,0,100)+'%;background:'+(h.ratio>1.25?'#eb777b':h.ratio>1?'#e9a459':'#69d1ab')+'"></i></div><div class="hotfoot"><span>Load / capacity (proxy)</span><span>'+h.ratio.toFixed(2)+'×</span></div></div>'}).join('');
 $('hotspots').querySelectorAll('.hot').forEach(e=>{const f=()=>focusStation(hotspots[+e.dataset.hot].station);e.onclick=f;e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();f()}}});
}
function renderLegend(){if(showGrade){$('mapLegend').innerHTML=Object.keys(structureColors).map(k=>'<span class="legend-item"><i style="background:'+structureColors[k]+'"></i>'+structureNames[k]+'</span>').join('')+'<span>Conceptual only · dashed = tunnel study</span>';return}$('mapLegend').innerHTML=current.g.lines.filter((r,i,a)=>a.findIndex(x=>serviceId(x)===serviceId(r))===i).map(r=>'<span class="legend-item"><i style="background:'+r.color+'"></i>'+r.name.split(' · ')[0]+'</span>').join('')+'<span class="legend-item">◎ Interchange / hub</span>'+(showHot?'<span class="legend-item" style="color:#ed9f78">● Hotspot (proxy)</span>':'')}
$('inputs').innerHTML=settings.map(([id,label,min,max,step,unit])=>'<div class="param"><label for="p_'+id+'">'+label+' <b id="v_'+id+'">'+params[id]+unit+'</b></label><input id="p_'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+params[id]+'"></div>').join('');
let debounce;
settings.forEach(([id,label,min,max,step,unit])=>{$('p_'+id).oninput=e=>{params[id]=+e.target.value;if(id==='speed')$('speedPreset').value='custom';$('v_'+id).textContent=params[id]+unit;clearTimeout(debounce);debounce=setTimeout(update,100)}});
$('speedPreset').onchange=e=>{if(e.target.value==='custom')return;params.speed=+e.target.value;$('p_speed').value=params.speed;$('v_speed').textContent=params.speed+' km/h';update()};
$('structureTable').innerHTML=structureNotes.map(x=>'<tr>'+x.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
$('alignment').onchange=e=>{alignment=e.target.value;update()};
$('reset').onclick=()=>{enabled=cumulative(4);phase=4;alignment='revised';$('alignment').value=alignment;update();fitMap()};
function options(el,selected){el.innerHTML=stationList.slice().sort().map(n=>'<option '+(n===selected?'selected ':'')+'value="'+n+'">'+n+'</option>').join('')}
options($('from'),'Bachupally');options($('to'),'Galaxy / Knowledge City');
let journeyPath=[],highlightJourney=false;
function planJourney(highlight=true){
 if(!current)return;const a=$('from').value,b=$('to').value;
 if(a===b){$('journeyResult').innerHTML='<div class="journey-result">Choose different origin and destination stations.</div>';journeyPath=[];draw();return}
 const j=journey(current.g,a,b);const road=roadTime(a,b,params);journeyPath=j.path;highlightJourney=highlight||highlightJourney;
 if(!Number.isFinite(j.minutes)){$('journeyResult').innerHTML='<div class="journey-result"><b>No accessible metro route under this scenario.</b><p class="hint">Road estimate: '+Math.round(road)+' min. Try enabling additional corridors or changing the access radius.</p></div>';draw();return}
 let segs=[];for(const n of j.path){let last=segs.at(-1);if(!last||last.line!==n.line)segs.push({line:n.line,from:n.station,to:n.station});else last.to=n.station}
 $('journeyResult').innerHTML='<div class="journey-result"><div class="journey-summary"><div><strong>'+Math.round(j.minutes)+' min</strong><small>Metro + access/wait</small></div><div><strong style="color:#d5e2e8">'+Math.round(road)+' min</strong><small>Road estimate</small></div><div><strong style="color:#d5e2e8">'+j.transfers+'</strong><small>Interchanges</small></div></div><div class="route-steps">'+segs.map(s=>{const r=lineById(s.line);return '<div class="route-segment" style="border-left-color:'+r.color+'"><b>'+r.name+'</b><br>'+s.from+' → '+s.to+'</div>'}).join('<span>→</span>')+'</div></div>';
 draw();
}
$('plan').onclick=()=>planJourney(true);$('from').onchange=$('to').onchange=()=>{highlightJourney=false;planJourney(false)};
function switchTab(name){document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==name);document.querySelectorAll('.tab').forEach(b=>{b.classList.toggle('active',b.dataset.tab===name);b.setAttribute('aria-pressed',String(b.dataset.tab===name))});if(name==='analysis')renderAnalysis();if(name==='research'&&typeof window.renderResearch==='function')window.renderResearch();if(name==='experiments'&&typeof window.renderExperiments==='function')window.renderExperiments();if(name==='counterfactual'&&typeof window.renderCounterfactual==='function')window.renderCounterfactual();if(name==='network')requestAnimationFrame(()=>{resizeMap();draw()});window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('.tab').forEach(b=>{b.setAttribute('aria-pressed',String(b.classList.contains('active')));b.onclick=()=>switchTab(b.dataset.tab)});$('compareBtn').onclick=()=>switchTab('analysis');
function scenarioData(){return phases.map(p=>{const m=simulate(cumulative(p.id),alignment);return {p,m,r:relative(m,baseline)}})}
function airportComparison(){
 const other=cumulative(5);other.delete('airport');other.delete('eastairport');
 const choices=[{label:'West only (II-B express)',ids:['airport']},{label:'East only (IV urban line)',ids:['eastairport']},{label:'Both airport lines',ids:['airport','eastairport']}];
 const nets=choices.map(c=>graph(new Set([...other,...c.ids]),alignment));
 const sample=['Raidurg / IKEA','Gachibowli Junction','Financial District','LB Nagar','Chandrayangutta','MGBS','Nagole','Secunderabad East'];
 $('airportTable').innerHTML='<thead><tr><th>Origin → RGIA</th>'+choices.map(c=>'<th>'+c.label+'</th>').join('')+'</tr></thead><tbody>'+sample.map(o=>'<tr><td>'+o+'</td>'+nets.map(g=>{const j=journey(g,o,'RGIA Airport');return '<td>'+(Number.isFinite(j.minutes)?Math.round(j.minutes)+' min · '+j.transfers+' transfer'+(j.transfers===1?'':'s'):'No route')+'</td>'}).join('')+'</tr>').join('')+'</tbody>';
}
function renderAnalysis(){
 airportComparison();
 scenarios=scenarioData();const max=Math.max(...scenarios.map(x=>x.r.avoided),1);
 $('scenarioChart').innerHTML=scenarios.map(x=>'<div class="scenario-row" data-scenario="'+x.p.id+'" tabindex="0" role="button"><div class="sc-row-head"><span>'+x.p.name+' · '+x.p.desc+'</span><span>'+fmt(x.r.avoided)+' vehicles/h</span></div><div class="sc-track"><i style="width:'+clamp(x.r.avoided/max*100,0,100)+'%"></i></div><span class="hint">'+Math.round(x.r.delay)+'% modeled hotspot delay reduction</span></div>').join('');
 $('scenarioChart').querySelectorAll('.scenario-row').forEach(e=>{const f=()=>{phase=+e.dataset.scenario;enabled=cumulative(phase);switchTab('network');update();fitMap()};e.onclick=f;e.onkeydown=ev=>{if(ev.key==='Enter')f()}});
 const maxH=Math.max(...baseline.hs.map(h=>h.vdelay),...current.hs.map(h=>h.vdelay),1);
 $('hotChart').innerHTML='<div class="map-legend"><span style="color:#df9b52">■ Phase I</span><span style="color:#63d8b2">■ Selected network</span></div>'+current.hs.map((h,i)=>'<div class="scenario-row"><div class="sc-row-head"><span>'+h.name+'</span><span>'+Math.round(100*(baseline.hs[i].vdelay-h.vdelay)/baseline.hs[i].vdelay)+'% less</span></div><div class="double-bar"><div style="width:'+baseline.hs[i].vdelay/maxH*100+'%"></div><div style="width:'+h.vdelay/maxH*100+'%"></div></div></div>').join('');
 $('scenarioTable').innerHTML='<thead><tr><th>Scenario</th><th>Candidate stations</th><th>Metro trips / h</th><th>Road vehicles avoided / h</th><th>Hotspot delay reduction</th><th>Competitive metro access</th><th>Mean trip time</th></tr></thead><tbody>'+scenarios.map(x=>'<tr data-scenario="'+x.p.id+'"><td>'+x.p.name+'</td><td>'+x.m.stations+'</td><td>'+fmt(x.m.metroTrips)+'</td><td>'+fmt(x.r.avoided)+'</td><td>'+Math.round(x.r.delay)+'%</td><td>'+Math.round(x.m.coverage)+'%</td><td>'+Math.round(x.m.average)+' min</td></tr>').join('')+'</tbody>';
 $('scenarioTable').querySelectorAll('tbody tr').forEach(e=>e.onclick=()=>{phase=+e.dataset.scenario;enabled=cumulative(phase);switchTab('network');update();fitMap()});
 const test=new Set([...enabled,'purple']);const tests=['revised','original'].map(a=>{const m=simulate(test,a);return {a,m,r:relative(m,baseline)}});
 $('alignmentTable').innerHTML='<div class="scrolltable"><table><thead><tr><th>Alignment</th><th>Railway connection</th><th>Road vehicles avoided/h</th><th>Delay reduction</th><th>Mean trip time</th></tr></thead><tbody>'+tests.map(x=>'<tr><td>'+ (x.a==='revised'?'Route 217/216 / HCU':'Kondapur / Allwyn (216KL reference)') +'</td><td>'+(x.a==='revised'?'Lingampally Railway':'Hafeezpet MMTS')+'</td><td>'+fmt(x.r.avoided)+'</td><td>'+Math.round(x.r.delay)+'%</td><td>'+Math.round(x.m.average)+' min</td></tr>').join('')+'</tbody></table></div><p class="hint">Differences reflect only the illustrative model assumptions, not a verified preference.</p>';
}
$('export').onclick=()=>{
 const payload={name:'HydroMetro 2040 scenario',version:'0.3.4',model:'Legacy v0.2 exploratory model (retained)',disclaimer:'Synthetic exploratory model; conceptual routes and approximate station locations; not an official forecast.',alignment,phase:phase<0?'Custom':phases[phase].name,parameters:params,structureConcept:current.g.lines.map(r=>({id:r.id,segments:r.stops.slice(0,-1).map((n,i)=>({from:n,to:r.stops[i+1],structure:segmentStructure(r,i)}))})),lines:current.g.lines,stations:Object.fromEntries([...current.g.stops.keys()].map(n=>[n,stations[n]])),results:{roadVehiclesAvoided:relative(current,baseline).avoided,hotspotDelayReduction:relative(current,baseline).delay,metroTrips:current.metroTrips,competitiveAccess:current.coverage,hotspots:current.hs}};
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.href=url;a.download='hydrometro-v0.3.4-scenario.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
};
// Map rendering: Web Mercator coordinates, optional OSM tiles, fully usable offline.
const canvas=$('map'),ctx=canvas.getContext('2d'),tileCache=new Map();
let W=1,H=1,dpr=1,zoom=11.3,cx=78.444,cy=17.439,selected=null,hover=null,mapReady=false,drag=null,rendered=[];
const merc=(lat,lon)=>[(lon+180)/360,(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2];
const inv=(x,y)=>[Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI,x*360-180];
const scale=()=>256*2**zoom;
function project(s){const c=merc(cy,cx),p=merc(s.lat,s.lon);return [W/2+(p[0]-c[0])*scale(),H/2+(p[1]-c[1])*scale()]}
function unproject(x,y){const c=merc(cy,cx),[lat,lon]=inv(c[0]+(x-W/2)/scale(),c[1]+(y-H/2)/scale());return {lat,lon}}
function resizeMap(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);if(!mapReady){mapReady=true;fitMap()}else draw()}
new ResizeObserver(resizeMap).observe(canvas);
const lakes=[{name:'Hussain Sagar',pts:[[17.435,78.466],[17.434,78.482],[17.424,78.488],[17.415,78.483],[17.419,78.469]]},{name:'Durgam Cheruvu',pts:[[17.433,78.384],[17.436,78.391],[17.429,78.395],[17.426,78.388]]},{name:'Osman Sagar',pts:[[17.387,78.300],[17.380,78.334],[17.361,78.329],[17.360,78.310],[17.375,78.292]]},{name:'Himayat Sagar',pts:[[17.343,78.344],[17.330,78.373],[17.319,78.358],[17.322,78.340]]}];
const contextRoads=[
[[17.531,78.264],[17.50,78.302],[17.496,78.361],[17.499,78.388],[17.485,78.412],[17.435,78.448],[17.403,78.464],[17.379,78.487],[17.349,78.548],[17.328,78.608]],
[[17.498,78.302],[17.488,78.315],[17.459,78.335],[17.445,78.352],[17.438,78.366],[17.432,78.378],[17.415,78.395],[17.4,78.414],[17.396,78.438],[17.403,78.464]],
[[17.63,78.48],[17.54,78.486],[17.50,78.476],[17.473,78.484],[17.445,78.498],[17.399,78.49],[17.32,78.47]],
[[17.60,78.574],[17.55,78.533],[17.50,78.511],[17.445,78.498],[17.435,78.52],[17.428,78.538],[17.40,78.56],[17.45,78.685]],
[[17.53,78.264],[17.56,78.333],[17.61,78.42],[17.64,78.48],[17.62,78.59],[17.54,78.658],[17.45,78.685],[17.32,78.654],[17.23,78.59],[17.20,78.45],[17.26,78.393],[17.345,78.351],[17.41,78.328],[17.48,78.287],[17.53,78.264]]
];
function pathCoordinates(points){ctx.beginPath();points.forEach(([lat,lon],i)=>{const p=project({lat,lon});i?ctx.lineTo(...p):ctx.moveTo(...p)})}
function fitMap(){
 if(!current||W<10)return;const vals=[...current.g.stops.keys()].map(n=>stations[n]);
 let minLat=Math.min(...vals.map(s=>s.lat)),maxLat=Math.max(...vals.map(s=>s.lat)),minLon=Math.min(...vals.map(s=>s.lon)),maxLon=Math.max(...vals.map(s=>s.lon));
 const m1=merc(maxLat,minLon),m2=merc(minLat,maxLon);[cy,cx]=inv((m1[0]+m2[0])/2,(m1[1]+m2[1])/2);
 zoom=clamp(Math.log2(Math.min((W-90)/Math.max(m2[0]-m1[0],1e-6),(H-70)/Math.max(m2[1]-m1[1],1e-6))/256),8.6,14.5);selected=null;hover=null;draw()
}
function focusStation(n){const s=stations[n];if(!s)return;cx=s.lon;cy=s.lat;zoom=Math.max(zoom,13);selected=n;hover=null;draw();canvas.scrollIntoView({behavior:'smooth',block:'nearest'})}
function drawTiles(){
 const z=clamp(Math.floor(zoom),8,16),s=256*2**(zoom-z),n=2**z,c=merc(cy,cx),centerX=c[0]*n,centerY=c[1]*n;
 let loaded=0;const x0=Math.floor(centerX-W/(2*s)),x1=Math.floor(centerX+W/(2*s)),y0=Math.floor(centerY-H/(2*s)),y1=Math.floor(centerY+H/(2*s));
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){if(x<0||y<0||x>=n||y>=n)continue;const id=z+'/'+x+'/'+y;let im=tileCache.get(id);if(!im){im=new Image();im.onload=()=>{if(showBase)draw()};im.onerror=()=>{im.failed=true};im.src='https://tile.openstreetmap.org/'+id+'.png';tileCache.set(id,im)}if(im.complete&&im.naturalWidth&&!im.failed){ctx.globalAlpha=.69;ctx.filter='grayscale(90%) invert(88%) hue-rotate(160deg) brightness(68%)';ctx.drawImage(im,W/2+(x-centerX)*s,H/2+(y-centerY)*s,s+1,s+1);ctx.filter='none';ctx.globalAlpha=1;loaded++}}
 $('mapCredits').textContent=loaded?'© OpenStreetMap contributors · conceptual tracks':'Street tiles unavailable or loading · approximate map';
}
const priorityNames=new Set(['Patancheru','BHEL','Miyapur','JNTU','Kukatpally','Lingampally Railway','Kothaguda / Sarath City','Gachibowli Junction','Raidurg / IKEA','Biodiversity','Financial District','Kokapet Neopolis','Mehdipatnam','Lakdikapul','Ameerpet','MGBS','JBS','Kompally','Medchal','Shamirpet','ECIL','Charlapalli Railway','Uppal','Nagole','LB Nagar','Hayat Nagar','Chandrayangutta','Shamshabad','Charminar','Falaknuma','Aramghar','RGIA Airport','Kacheguda Railway','Bachupally','Narsingi','Kondapur','Sangareddy','Future City','Ghatkesar','HITEC City / Cyber Towers']);
function draw(){
 if(!mapReady||!current)return;ctx.clearRect(0,0,W,H);ctx.fillStyle='#132630';ctx.fillRect(0,0,W,H);
 // Graticule and approximate contextual features; not a road network.
 ctx.strokeStyle='#28404a';ctx.lineWidth=.6;const step=zoom>13?.01:.025;const a=unproject(0,H),b=unproject(W,0);
 for(let lat=Math.ceil(a.lat/step)*step;lat<b.lat;lat+=step){pathCoordinates([[lat,a.lon],[lat,b.lon]]);ctx.stroke()}
 for(let lon=Math.ceil(a.lon/step)*step;lon<b.lon;lon+=step){pathCoordinates([[a.lat,lon],[b.lat,lon]]);ctx.stroke()}
 for(const l of lakes){pathCoordinates(l.pts);ctx.closePath();ctx.fillStyle='#1d5367';ctx.fill();ctx.strokeStyle='#317089';ctx.stroke()}
 contextRoads.forEach((p,i)=>{pathCoordinates(p);ctx.lineWidth=i===4?2.5:1.4;ctx.setLineDash(i===4?[7,5]:[]);ctx.strokeStyle=i===4?'#44616a':'#344f5a';ctx.stroke()});ctx.setLineDash([]);
 if(showBase)drawTiles();else $('mapCredits').textContent='Approximate locality geography · context roads schematic';
 if(typeof window.drawResearchLayer==='function')window.drawResearchLayer();
 if(showHot)for(const h of current.hs){let p=project(stations[h.station]),rad=clamp(12*h.ratio,9,35);const gr=ctx.createRadialGradient(...p,1,...p,rad);gr.addColorStop(0,'rgba(245,115,79,.40)');gr.addColorStop(1,'rgba(245,115,79,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(...p,rad,0,Math.PI*2);ctx.fill()}
 for(const r of current.g.lines){if(showGrade){for(let i=0;i<r.stops.length-1;i++){const type=segmentStructure(r,i);ctx.beginPath();ctx.moveTo(...project(stations[r.stops[i]]));ctx.lineTo(...project(stations[r.stops[i+1]]));ctx.strokeStyle='#0b1720';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=structureColors[type];ctx.lineWidth=3;ctx.setLineDash(type==='tunnel'?[5,4]:type==='review'?[2,3]:[]);ctx.stroke();ctx.setLineDash([])}continue}ctx.beginPath();r.stops.forEach((n,i)=>{const p=project(stations[n]);i?ctx.lineTo(...p):ctx.moveTo(...p)});ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=r.phase===0?5:4;ctx.strokeStyle='#0b1720';ctx.stroke();ctx.lineWidth=r.phase===0?3.4:2.8;ctx.strokeStyle=r.color;ctx.setLineDash(r.phase===5?[6,4]:r.id==='gold'?[3,3]:[]);ctx.stroke();ctx.setLineDash([])}
 if(highlightJourney&&journeyPath.length){ctx.beginPath();journeyPath.forEach((n,i)=>{const p=project(stations[n.station]);i?ctx.lineTo(...p):ctx.moveTo(...p)});ctx.strokeStyle='#e7fff0';ctx.globalAlpha=.75;ctx.lineWidth=5;ctx.stroke();ctx.globalAlpha=1}
 rendered=[];for(const [n,ks] of current.g.stops){let p=project(stations[n]);if(p[0]<-20||p[1]<-20||p[0]>W+20||p[1]>H+20)continue;const major=ks.length>1||hubs.has(n),rad=major?4.7:2.6;rendered.push({n,p,major});ctx.beginPath();ctx.arc(...p,rad,0,Math.PI*2);ctx.fillStyle=major?'#f0f8f8':'#aac0c9';ctx.fill();ctx.lineWidth=major?1.6:1;ctx.strokeStyle='#10222d';ctx.stroke();if(hubs.has(n)){ctx.beginPath();ctx.arc(...p,7,0,Math.PI*2);ctx.strokeStyle='#b4f6e2';ctx.lineWidth=1;ctx.stroke()}}
 if(showLabels){const taken=[];const sorted=rendered.slice().sort((a,b)=>(priorityNames.has(b.n)?10:0)+(b.major?5:0)-(priorityNames.has(a.n)?10:0)-(a.major?5:0));
 ctx.font=(zoom>12.8?'12':'10.5')+'px system-ui';
 for(const s of sorted){if(zoom<12&&!priorityNames.has(s.n))continue;if(zoom<13&&!priorityNames.has(s.n)&&!s.major)continue;let label=s.n.replace(' / Knowledge City','').replace(' / Cyber Towers','').replace(' / Sarath City',' / Sarath');const width=ctx.measureText(label).width+4;const offsets=[[7,-8],[7,13],[-width-7,-8],[-width-7,13]];for(const [dx,dy]of offsets){const x=s.p[0]+dx,y=s.p[1]+dy,bb={x,y:y-9,w:width,h:12};if(x<3||x+width>W-4||y<10||y>H-18||taken.some(t=>bb.x<t.x+t.w&&bb.x+bb.w>t.x&&bb.y<t.y+t.h&&bb.y+bb.h>t.y))continue;taken.push(bb);ctx.lineWidth=3;ctx.strokeStyle='#101f28';ctx.strokeText(label,x,y);ctx.fillStyle=s.major?'#e4f7f7':'#a8c3ca';ctx.fillText(label,x,y);break}}
 }
 const at=selected||hover;if(at){const p=project(stations[at]);ctx.beginPath();ctx.arc(...p,10,0,2*Math.PI);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();const el=$('mapTip'),ls=current.g.stops.get(at)||[];const names=ls.map(k=>lineById(current.g.info.get(k).line).name);el.innerHTML='<b>'+at+'</b>'+(names.length?names.join(' · '):'Candidate locality not active')+(hubs.has(at)?'<br><span style="color:#70e1b8">Multimodal hub</span>':'')+(selected?'<br><span style="color:#92a9b4">Click empty map to dismiss</span>':'');el.hidden=false;el.style.left=clamp(p[0]+12,8,W-245)+'px';el.style.top=clamp(p[1]-65,8,H-100)+'px'}else $('mapTip').hidden=true;
 const kmPerPixel=40075*Math.cos(cy*Math.PI/180)/scale();$('mapScale').textContent=Math.round(kmPerPixel*100*10)/10+' km per 100 px';
}
function hit(x,y){let best=null,dist=13;for(const p of rendered){const d=Math.hypot(x-p.p[0],y-p.p[1]);if(d<dist){dist=d;best=p.n}}return best}
function point(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);const p=point(e);drag={p,center:merc(cy,cx),moved:false};hover=null});
canvas.addEventListener('pointermove',e=>{const [x,y]=point(e);if(drag){const dx=x-drag.p[0],dy=y-drag.p[1];if(Math.hypot(dx,dy)>3)drag.moved=true;[cy,cx]=inv(drag.center[0]-dx/scale(),drag.center[1]-dy/scale());draw()}else{let h=hit(x,y);if(h!==hover){hover=h;draw()}}});
canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const [x,y]=point(e);selected=hit(x,y);hover=null}drag=null;draw()});
canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('pointerleave',()=>{hover=null;draw()});
canvas.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=point(e),anchor=merc(unproject(x,y).lat,unproject(x,y).lon);zoom=clamp(zoom+(e.deltaY<0?.35:-.35),8,16);[cy,cx]=inv(anchor[0]-(x-W/2)/scale(),anchor[1]-(y-H/2)/scale());draw()},{passive:false});
$('zoomIn').onclick=()=>{zoom=clamp(zoom+.6,8,16);draw()};$('zoomOut').onclick=()=>{zoom=clamp(zoom-.6,8,16);draw()};$('fit').onclick=()=>{highlightJourney=false;fitMap()};
canvas.addEventListener('keydown',e=>{if(['+','=','-','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.key==='+'||e.key==='=')zoom=clamp(zoom+.5,8,16);else if(e.key==='-')zoom=clamp(zoom-.5,8,16);else{let p=merc(cy,cx);if(e.key==='ArrowUp')p[1]-=50/scale();if(e.key==='ArrowDown')p[1]+=50/scale();if(e.key==='ArrowLeft')p[0]-=50/scale();if(e.key==='ArrowRight')p[0]+=50/scale();[cy,cx]=inv(...p)}draw()}});
// Map-only fullscreen with native browser support and a viewport fallback for embedded/file contexts.
const mapPanel=$('mapPanel'),fullscreenToggle=$('fullscreenToggle');
let mapExpanded=false,viewportFallback=false,frameBeforeExpand=null,fullscreenZoomBoost=0,fullscreenTransition=0;
function setMapExpanded(expanded){
 if(mapExpanded===expanded)return;
 mapExpanded=expanded;
 mapPanel.classList.toggle('is-map-fullscreen',expanded);
 fullscreenToggle.classList.toggle('selected',expanded);
 fullscreenToggle.setAttribute('aria-pressed',String(expanded));
 $('fullscreenLabel').textContent=expanded?'Exit fullscreen':'Fullscreen';
 fullscreenToggle.title=expanded?'Exit fullscreen (Esc)':'Expand the map (Esc to exit)';
 const transition=++fullscreenTransition;
 requestAnimationFrame(()=>{
  if(transition!==fullscreenTransition)return;
  resizeMap();
  if(expanded&&frameBeforeExpand){
   const boost=Math.log2(Math.max(0.01,Math.min(W/frameBeforeExpand.w,H/frameBeforeExpand.h)));
   const previousZoom=zoom;zoom=clamp(zoom+boost,8,16);fullscreenZoomBoost=zoom-previousZoom;
  }else if(!expanded){zoom=clamp(zoom-fullscreenZoomBoost,8,16);fullscreenZoomBoost=0;frameBeforeExpand=null;}
  hover=null;draw();
 });
}
function toggleFallback(on){
 viewportFallback=on;
 mapPanel.classList.toggle('map-fullscreen-overlay',on);
 document.body.classList.toggle('map-fullscreen-overlay-open',on);
 setMapExpanded(on);
}
fullscreenToggle.onclick=async()=>{
 if(fullscreenToggle.disabled)return;
 if(viewportFallback){toggleFallback(false);return;}
 if(document.fullscreenElement===mapPanel){
  try{await document.exitFullscreen();}catch(err){console.warn('Could not exit fullscreen',err)}
  return;
 }
 frameBeforeExpand={w:Math.max(W,1),h:Math.max(H,1)};
 fullscreenToggle.disabled=true;
 try{
  if(document.fullscreenEnabled&&typeof mapPanel.requestFullscreen==='function'){
   await mapPanel.requestFullscreen();
   setMapExpanded(true);
  }else toggleFallback(true);
 }catch(err){toggleFallback(true)}
 finally{fullscreenToggle.disabled=false}
};
document.addEventListener('fullscreenchange',()=>{
 if(document.fullscreenElement===mapPanel)setMapExpanded(true);
 else if(mapExpanded&&!viewportFallback)setMapExpanded(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&viewportFallback){e.preventDefault();toggleFallback(false);}
});
$('gradeToggle').onclick=()=>{showGrade=!showGrade;$('gradeToggle').classList.toggle('selected',showGrade);renderLegend();draw()};$('itFocus').onclick=()=>{cx=78.365;cy=17.455;zoom=12.45;selected=null;hover=null;draw()};
$('hotToggle').onclick=()=>{showHot=!showHot;$('hotToggle').classList.toggle('selected',showHot);renderLegend();draw()};$('labelsToggle').onclick=()=>{showLabels=!showLabels;$('labelsToggle').classList.toggle('selected',showLabels);draw()};$('baseToggle').onclick=()=>{showBase=!showBase;$('baseToggle').textContent='Street map: '+(showBase?'on':'off');draw()};
update();resizeMap();
