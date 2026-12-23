/* HydroMetro v0.3.1 experiment kernel. Same input files; original v0.3 preserved. No external calls. */
const CounterfactualEngine=(()=>{
'use strict';
const T=[30,45,60,75,90], workKinds=new Set(['employment','industrial','commercial']);
const western=n=>stations[n].lon<=78.40&&stations[n].lat>=17.34;
const names=Object.keys(stations),N=names.length,ni=new Map(names.map((n,i)=>[n,i]));
const geo=names.map(a=>Float64Array.from(names,b=>distance(stations[a],stations[b])));
const ii=(a,b)=>geo[ni.get(a)][ni.get(b)];
const origRoutes=routes.slice(),baselineRoutes=origRoutes.filter(r=>!r.phase);
const candidateRoutes=origRoutes.filter(r=>r.phase>0);
const originalCfg={...cfg};
const def={...cfg,westFactor:1,jobPattern:'original',privateFactor:1,roadSpeed:17.2,disruption:0,capOverrun:0,realDiscount:5,fuelResourceFraction:.7,airportSpeed:33,airportHeadway:4,structurePolicy:'design',ridershipFactor:1,existingDebt:13538.53,exTerm:20};
const round=(x,d=2)=>Number.isFinite(x)?+x.toFixed(d):null;
const elapsed=t=>Math.round((performance.now()-t)*10)/10;
const uniq=a=>[...new Set(a)];
function prep(c){
 const pop=populationZones(),p=Object.entries(pop.weights).filter(([n,w])=>w>0&&stations[n]),years=c.year-2026,g=({conservative:[.01,.015],moderate:[.023,.032],aggressive:[.035,.05]})[c.growth];
 let J=R.jobs?.length?R.jobs.filter(j=>stations[j.name]&&j.jobs>0).map(j=>[j.name,'employment',j.jobs]):employmentList.filter(x=>workKinds.has(x[1])).map(x=>x.slice());
 const extra=employmentList.filter(x=>!workKinds.has(x[1])).map(x=>x.slice());
 if(c.jobPattern==='uniform'||c.jobPattern==='population') J=uniq([...J.map(x=>x[0]),...p.map(x=>x[0])]).map(n=>[n,'employment',c.jobPattern==='uniform'?1:Math.max(1,pop.weights[n]??0)]);
 else J=J.map(([n,k,w])=>[n,k,w*(western(n)?c.westFactor:1)*(c.jobPattern==='decentral'&&!western(n)?2.5:1)*(1+c.decentral/100*years/24*(['Future City','Sangareddy','Kokapet Neopolis','Kompally','Balanagar','Jeedimetla'].includes(n)?2:0))]);
 J=J.filter(x=>x[2]>0);const jobs=J.map(([n,k,w])=>[n,w]),jobSum=jobs.reduce((a,x)=>a+x[1],0);
 const idx=ridx(),all=[...J,...extra],out=[];let sW=0,sO=0;
 for(const [o,w] of p)for(const [d,k,j] of all){const is=workKinds.has(k),v=w*j*Math.exp(-(o===d?1:ii(o,d))/Math.max(1,c.decay));out.push({o,d,k,v,is});is?sW+=v:sO+=v}
 const volume=c.peak*c.ridershipFactor*(1+g[0])**years,volW=volume*(1-c.nonIT/100)*(1-c.hybrid/100)*(1+g[1])**years,volO=volume*c.nonIT/100;
 const od=new Map();for(const x of out){let v=x.v*(x.is?div(volW,sW):div(volO,sO));let [o,d]=c.period==='pm'&&x.is?[x.d,x.o]:[x.o,x.d];for(const [a,b,k] of [[o,d,1-c.reverse/100],[d,o,c.reverse/100]]){const key=a+'|'+b;od.set(key,(od.get(key)||0)+v*k)}}
 const road=(a,b)=>a===b?{km:1.35,road:false,free:null}:roadEstimate(a,b,idx);
 const rows=[...od].filter(x=>x[1]>0).map(([key,v])=>{const [o,d]=key.split('|'),r=road(o,d);return {o,d,v,r}});
 let total=rows.reduce((s,x)=>s+x.v,0),matched=rows.reduce((s,x)=>s+(x.r.road?x.v:0),0);
 const roadCache=new Map(),feederCache=new Map();function roadInfo(a,b){const k=a+'|'+b;if(!roadCache.has(k))roadCache.set(k,road(a,b));return roadCache.get(k)}
 function drive(r){return Math.max(r.km/c.roadSpeed*60,Number.isFinite(r.free)?r.free:0)}
 function feeder(a,b){const key=a+'|'+b;if(feederCache.has(key))return feederCache.get(key);if(a===b){const q={t:2,f:0,km:0,occ:0,drive:0,mode:'walk',gen:2};feederCache.set(key,q);return q}const r=roadInfo(a,b),km=r.km,driveTime=drive(r);const arr=[{t:km/4.5*60+2,f:0,occ:0,drive:0,mode:'walk'},{t:driveTime*1.15+c.feederWait,f:c.feederFare,occ:35,drive:driveTime*1.15,mode:'bus'},{t:driveTime+4,f:c.autoFare,occ:1.7,drive:driveTime,mode:'auto'}].map(x=>({...x,km,gen:x.t+x.f/c.valueTime*60}));const best=arr.sort((a,b)=>a.gen-b.gen)[0];feederCache.set(key,best);return best}
 return {c,p,pop,rows,total,matched:100*div(matched,total),jobs,jobSum,roadInfo,drive,feeder,originCount:uniq([...rows.map(x=>x.o),...p.map(x=>x[0])]).length,westernShare:100*div(J.filter(x=>western(x[0])).reduce((s,x)=>s+x[2],0),jobSum)};
}
function routeSet(ids,alt,custom=[]){
 const all=[...candidateRoutes,...custom],out=[...baselineRoutes];
 for(const id of ids){let r=all.find(x=>x.id===id);if(!r)throw Error('unknown corridor '+id);if(id==='purple'&&alt==='original')r={...r,stops:originalPurple};out.push(r)}
 return out
}
const srv=r=>r.id.startsWith('red')?'red':r.id.startsWith('blue')?'blue':r.id.startsWith('green')?'green':r.id;
function connect(rs){const seen=new Set(rs.filter(r=>!r.phase).flatMap(r=>r.stops)),pending=rs.filter(r=>r.phase).slice();let changed=true;while(changed){changed=false;for(let i=pending.length-1;i>=0;i--)if(pending[i].stops.some(n=>seen.has(n))){for(const n of pending[i].stops)seen.add(n);pending.splice(i,1);changed=true}}return {ok:!pending.length,disconnected:pending.map(r=>r.id)}}
function capacity(c,l){return c.coaches*c.coachCapacity*60/(l==='airport'||l==='eastairport'?c.airportHeadway:c.headway)}
function cost(rs,c){
 const list=rs.filter(r=>r.phase).map(r=>{
  // Generated alignments have no surveyed structures, use review cost. Purple uniform grade sensitivity is explicit.
  let rr=r;
  if(r.generated||c.structurePolicy==='uniform-review'&&['purple','indpurple'].includes(r.id)){
   const km=r.stops.slice(1).reduce((a,n,i)=>a+ii(n,r.stops[i])*1.12,0),direct=km*(c.elevated+c.tunnel)/2+r.stops.length*(c.stationElev+c.stationTunnel)/2;
   const real=direct*(1+(c.depotPct+c.stockPct+c.systemsPct+c.landPct+c.utilitiesPct)/100)*(1+c.contingency/100),escalated=Array.from({length:c.buildYears},(_,i)=>real/c.buildYears*(1+c.inflation/100)**(i+.5)).reduce((a,b)=>a+b,0);
   return {id:r.id,name:r.name,km,real,escalated,generated:true}
  }
  return costLine(rr,c)
 });
 const f=1+c.capOverrun/100;
 return {list:list.map(x=>({...x,real:x.real*f,escalated:x.escalated*f})),km:list.reduce((s,x)=>s+x.km,0),real:list.reduce((s,x)=>s+x.real,0)*f,nominal:list.reduce((s,x)=>s+x.escalated,0)*f}
}
function topology(rs,c){
 const closedStation=new Set(c.closedStations??[]),closedSegments=c.closedSegments??[];
 const idx=new Map(),nodes=[],adj=[],at=new Map(),linkList=[],linkSeen=new Map();
 function node(n,l){const key=n+'|'+l;if(!idx.has(key)){const id=nodes.length;idx.set(key,id);nodes.push({n,l});adj.push([]);if(!at.has(n))at.set(n,[]);at.get(n).push(id)}return idx.get(key)}
 function edge(a,b,t,train,km=0){if(train&&closedSegments.some(e=>e.line===nodes[a].l&&((e.a===nodes[a].n&&e.b===nodes[b].n)||(e.b===nodes[a].n&&e.a===nodes[b].n))))return;const key=a+'|'+b+'|'+train;if(linkSeen.has(key))return;linkSeen.set(key,true);let link=-1;if(train){link=linkList.length;linkList.push({a,b,km,l:nodes[a].l})}adj[a].push({b,t,train,link})}
 for(const r of rs){const l=srv(r),speed=l==='airport'||l==='eastairport'?c.airportSpeed:c.speed;
  r.stops.forEach((n,i)=>{const a=node(n,l);if(i){const b=node(r.stops[i-1],l),km=ii(n,r.stops[i-1])*1.12,t=km/speed*60+c.dwell/60;edge(a,b,t,true,km);edge(b,a,t,true,km)}})}
 const wait=l=>(l==='airport'||l==='eastairport'?c.airportHeadway:c.headway)/2;
 for(const [name,ids] of at)if(!(c.skipTerminal??[]).includes(name)&&!closedStation.has(name))for(const a of ids)for(const b of ids)if(a!==b)edge(a,b,c.transfer+wait(nodes[b].l),false);
 return {nodes,adj,at,linkList,wait}
}
class Heap{constructor(){this.a=[]}push(v,d){const a=this.a;let i=a.length;a.push([v,d]);while(i){let p=(i-1)>>1;if(a[p][1]<=d)break;a[i]=a[p];i=p}a[i]=[v,d]}pop(){const a=this.a,q=a[0],last=a.pop();if(a.length){let i=0;while(2*i+1<a.length){let j=2*i+1;if(j+1<a.length&&a[j+1][1]<a[j][1])j++;if(a[j][1]>=last[1])break;a[i]=a[j];i=j}a[i]=last}return q}}
function routing(g,D){
 const {nodes,adj,at,wait}=g,n=nodes.length,c=D.c,cache=new Map(),access=new Map(),journeys=new Map();
 function near(a,reverse=false){const key=a+'|'+reverse;if(access.has(key))return access.get(key);const result=[];for(const [name,ids] of at){if(ii(a,name)>c.access||(c.skipTerminal??[]).includes(name)||(c.closedStations??[]).includes(name))continue;const f=reverse?D.feeder(name,a):D.feeder(a,name);for(const i of ids)result.push({i,f})}access.set(key,result);return result}
 function tree(o){if(cache.has(o))return cache.get(o);const d=new Float64Array(2*n).fill(Infinity),prev=new Int32Array(2*n).fill(-1),edgeId=new Int32Array(2*n).fill(-1),q=new Heap();
  for(const {i,f} of near(o)){const x=f.gen+wait(nodes[i].l);if(x<d[i]){d[i]=x;q.push(i,x)}}
  while(q.a.length){const [s,ds]=q.pop();if(ds!==d[s])continue;const used=s>=n,a=s%n;for(const e of adj[a]){if(!used&&!e.train)continue;const b=e.b+(used||e.train?n:0),nd=ds+e.t;if(nd<d[b]){d[b]=nd;prev[b]=s;edgeId[b]=e.link;q.push(b,nd)}}}
  const res={d,prev,edgeId};cache.set(o,res);return res
 }
 function path(o,d){if(o===d)return null;const key=o+'|'+d;if(journeys.has(key))return journeys.get(key);const a=tree(o);let end=-1,best=Infinity,last;
  for(const {i,f} of near(d,true)){const value=a.d[n+i]+f.gen;if(value<best){best=value;end=n+i;last=f}}
  if(end<0){journeys.set(key,null);return null}
  let s=end,links=[],transfers=0;while(a.prev[s]>=0){if(a.edgeId[s]>=0)links.push(a.edgeId[s]);else transfers++;s=a.prev[s]}
  if(nodes[s%n].n===nodes[end%n].n){journeys.set(key,null);return null}const first=D.feeder(o,nodes[s%n].n),fare=first.f+last.f+c.fare,t=best-(first.f+last.f)/c.valueTime*60;
  const out={t,fare,first,last,links,transfers,board:nodes[s%n].n,alight:nodes[end%n].n};journeys.set(key,out);return out
 }
 return {path}
}
function modeChoice(r,drive,j,c){const km=r.km;
  const opts=[{id:'walk',t:km<=3?km/4.5*60:Infinity,f:0,prior:.08,occ:0,drive:0},{id:'two-wheeler',t:drive*.83+4,f:km*2,prior:.3*c.privateFactor,occ:1.15,drive:drive*.83},{id:'car',t:drive+8,f:km*8+20,prior:.23*c.privateFactor,occ:1.35,drive},{id:'auto',t:drive+7,f:km*17+20,prior:.09,occ:1.7,drive},{id:'bus',t:drive*1.15+12,f:Math.min(45,10+km*1.1),prior:.23,occ:35,drive:drive*1.15}];
  if(j)opts.push({id:'metro',t:j.t,f:j.fare,prior:.4,occ:0,drive:0});for(const o of opts)o.prior*=c.modeMultipliers?.[o.id]??1;const m=opts.filter(x=>Number.isFinite(x.t)&&x.prior>0),gc=m.map(x=>x.t+x.f/c.valueTime*60),min=Math.min(...gc),w=m.map((x,i)=>x.prior*Math.exp(-(gc[i]-min)/12)),den=w.reduce((a,b)=>a+b,0);
return {m,w,den};}
function model(ids,alt,D,custom=[]){
 const c=D.c,rs=routeSet(ids,alt,custom),g=topology(rs,c),rt=routing(g,D),k=cost(rs,c),loads=new Float64Array(g.linkList.length);
 let metro=0,roadKm=0,roadHr=0,vehicles=0,fuel=0,railKm=0,personMinutes=0,allFare=0,metroFare=0,transferSum=0,boardings=0,feederRoad=0,matched=D.matched;const modes={},modeStats={},purposeStats={};
 function roadLeg(v,r,occ,minutes,kind){if(!occ||r.km<=0)return;const ve=v/occ;roadKm+=ve*r.km;roadHr+=ve*minutes/60;vehicles+=ve;fuel+=ve*r.km/(kind==='two-wheeler'?40:kind==='bus'?3.5:kind==='auto'?26:c.fuelEfficiency)}
 for(const {o,d,v,r,purpose} of D.rows){const km=r.km,drive=D.drive(r),j=rt.path(o,d);
  const {m,w,den}=modeChoice(r,drive,j,c);
  m.forEach((x,i)=>{const n=v*w[i]/den;modes[x.id]=(modes[x.id]??0)+n;if(purpose){purposeStats[purpose]??={total:0,rail:0,minutes:0};purposeStats[purpose].total+=n;purposeStats[purpose].rail+=x.id==='metro'?n:0;purposeStats[purpose].minutes+=n*x.t;}personMinutes+=n*x.t;allFare+=n*x.f;modeStats[x.id]??={trips:0,minutes:0,cost:0};modeStats[x.id].trips+=n;modeStats[x.id].minutes+=n*x.t;modeStats[x.id].cost+=n*x.f;
   if(x.id==='metro'){metro+=n;metroFare+=n*j.fare;transferSum+=n*j.transfers;boardings+=n*(1+j.transfers);for(const id of j.links){loads[id]+=n;railKm+=n*g.linkList[id].km}for(const f of [j.first,j.last])if(f.occ){roadLeg(n,f,f.occ,f.drive,f.mode);feederRoad+=n/f.occ}}
   else roadLeg(n,r,x.occ,x.drive,x.id)
  })
 }
 const zones=[],acc=T.map(()=>0),accessWeight=T.map(()=>0),tr=[0,0,0,0,0];let pTotal=0,pAccessible=0,afford=0;
 for(const [o,w] of D.p){let best=Infinity,bestJ=null,bestFare=Infinity;const hit=T.map(()=>0);pTotal+=w;
  for(const [d,jw] of D.jobs){const km=D.roadInfo(o,d).km,walk=km<=3?km/4.5*60:Infinity,j=rt.path(o,d),mt=j?.t??Infinity,t=Math.min(walk,mt),fare=t===walk?0:j.fare;
   T.forEach((h,i)=>{if(t<=h)hit[i]+=jw});if(t<best){best=t;bestJ=t===walk?null:j;bestFare=fare}}
  const reach=hit.map(x=>100*div(x,D.jobSum));T.forEach((h,i)=>{if(best<=h)acc[i]+=w;accessWeight[i]+=reach[i]*w});
  if(best<=90){pAccessible+=w;afford+=bestFare*w;tr[bestJ?Math.min(3,bestJ.transfers)+1:0]+=w}
  const s=stations[o],lat=s.lat-17.42,lon=(s.lon-78.46)*.954,region=Math.abs(lat)>Math.abs(lon)?lat>0?'North':'South':lon>0?'East':'West';zones.push({name:o,region,weight:w,reach,best:Number.isFinite(best)?best:null,transfers:best<=90?(bestJ?bestJ.transfers:'walk'):null,fare:Number.isFinite(bestFare)?bestFare:null})
 }
 const service={};g.linkList.forEach((e,i)=>{if(!service[e.l]||loads[i]>service[e.l].phpdt)service[e.l]={line:e.l,from:g.nodes[e.a].n,to:g.nodes[e.b].n,phpdt:loads[i],capacity:capacity(c,e.l),util:loads[i]/capacity(c,e.l)}});
 const maxUtil=Math.max(0,...Object.values(service).map(x=>x.util)),conn=connect(rs);
 const terminalMetrics={};if(c.terminalMetrics)for(const name of ['Lingampally Railway','Kacheguda Railway','Charlapalli Railway','Secunderabad East','Nampally','Hafeezpet MMTS','HITEC City MMTS','Falaknuma','MGBS','JBS','RGIA Airport']){let a=0,b=0;for(const [o,w] of D.p){const km=D.roadInfo(o,name).km,walk=km<=3?km/4.5*60:Infinity,t=Math.min(walk,rt.path(o,name)?.t??Infinity);if(t<=60)a+=w;if(t<=90)b+=w}terminalMetrics[name]={within60:100*div(a,pTotal),within90:100*div(b,pTotal)}}
 return {ids:[...ids],alt,cost:k,stations:g.at.size,km:baselineRoutes.reduce((s,r)=>s+r.stops.slice(1).reduce((a,n,i)=>a+ii(r.stops[i],n)*1.12,0),0)+k.km,metro,boardings,roadKm,roadHr,vehicles,fuel,emissions:fuel*c.co2PerL+railKm*c.railKWh*c.gridCarbon,personMinutes,avgTime:div(personMinutes,D.total),avgFare:div(allFare,D.total),metroFare:div(metroFare,metro),transfers:div(transferSum,metro),feederRoad,matched,service:Object.values(service),maxUtil,connected:conn.ok,disconnected:conn.disconnected,access:acc.map(x=>100*div(x,pTotal)),jobAccess:accessWeight.map(x=>div(x,pTotal)),tr:tr.map(x=>100*div(x,pTotal)),unreachable:100*(1-div(pAccessible,pTotal)),closestFare:div(afford,pAccessible),zones,modes,modeStats:Object.fromEntries(Object.entries(modeStats).map(([id,x])=>[id,{trips:x.trips,avgTime:div(x.minutes,x.trips),avgCost:div(x.cost,x.trips)}])),demand:D.total,conservation:Object.values(modes).reduce((a,b)=>a+b,0)-D.total,westernShare:D.westernShare,terminalMetrics,purposeStats}
}
function finance(c,k,deltaMetro,annualBenefit){
 const annualTrips=deltaMetro*c.annualHours,fares=annualTrips*c.fare/1e7,nonfare=fares*c.nonfare/100,tod=k.km>0?c.tod:0;
 const op=k.km*(c.opexKm+c.energyKm+c.staffKm),renew=k.nominal*c.renewal/100,realRenew=k.real*c.renewal/100,dep=k.nominal/c.life,rate=c.rate/100,fx=1+c.foreign/100*c.fxShock/100;
 const grace=Math.min(c.grace,c.term-1),discount=c.discount/100,rd=c.realDiscount/100;
 let debt=0,idc=0;const project=[],econ=[],benef=[],costs=[];for(let i=0;i<c.buildYears;i++){const spend=k.real/c.buildYears*(1+c.inflation/100)**(i+.5),draw=spend*c.loan/100,interest=(debt+draw/2)*rate;debt+=draw+interest;idc+=interest;project.push(-spend);econ.push(-k.real/c.buildYears);benef.push(0);costs.push(k.real/c.buildYears)}
 const openingDebt=debt,fee=openingDebt*c.refi/100,annuity=payment(debt,rate,Math.max(1,c.term-grace)),cash=[];
 for(let y=1;y<=c.evalYears;y++){const interest=debt*rate,principal=y>grace&&y<=c.term?Math.min(debt,Math.max(0,annuity-interest)):0,hedge=debt*c.foreign/100*c.hedge/100;debt=Math.max(0,debt-principal);
  const factor=(1+c.annualRidershipGrowth/100)**(y-1),infl=(1+c.operatingInflation/100)**(y-1),rev=(fares+nonfare)*factor+tod,opex=op*infl,replacement=renew*infl,service=(interest+principal)*fx,cfads=rev-opex-replacement-hedge-(y===1?fee:0),profit=rev-opex-(y<=c.life?dep:0)-interest*fx-hedge-(y===1?fee:0),net=cfads-service;
  project.push(rev-opex-replacement);const eb=annualBenefit*factor,ec=op+realRenew;econ.push(eb-ec);benef.push(eb);costs.push(ec);
  const required=opex+replacement+hedge+service+(y===1?fee:0)-tod,requiredTrip=required*1e7/(Math.max(.01,c.fare)*(1+c.nonfare/100)*365),day=annualTrips*factor/365;
  cash.push({y,rev,opex,renew:replacement,interest:interest*fx,principal:principal*fx,service,hedge,profit,net,cfads,dscr:service>0?cfads/service:null,subsidy:Math.max(0,-net),minDaily:Math.max(0,requiredTrip),requiredFare:day>0?Math.max(0,required*1e7/(day*365*(1+c.nonfare/100))):null,requiredNonfare:Math.max(0,required-fares*factor),balance:debt*fx})
 }
 const baseY=cash[Math.min(grace,cash.length-1)],opYear=cash.find(x=>x.rev>=x.opex)?.y??null,accountYear=cash.find(x=>x.profit>=0)?.y??null,cashYear=cash.find(x=>x.net>=0)?.y??null,pvb=npv(benef,rd),pvc=npv(costs,rd);
 return {annualTrips,fares,nonfare,tod,op,renew,dep,openingDebt,idc,fee,normal:baseY,opYear,accountYear,cashYear,subsidy:cash.reduce((a,x)=>a+x.subsidy,0),financialNpv:npv(project,discount),financialIrr:irr(project),economicNpv:pvb-pvc,economicIrr:irr(econ),bcr:pvc?pvb/pvc:null,cash}
}
function relative(m,b,c,full=false){
 const inducedKm=Math.max(0,b.roadKm-m.roadKm)*c.induced/100,inducedV=inducedKm*div(b.vehicles,b.roadKm),inducedH=inducedKm/c.roadSpeed,indFuel=inducedKm/c.fuelEfficiency;
 const roadKm=b.roadKm-m.roadKm-inducedKm,vehicles=b.vehicles-m.vehicles-inducedV,vehicleHours=b.roadHr-m.roadHr-inducedH,personHours=(b.personMinutes-m.personMinutes)/60,co2=b.emissions-m.emissions-indFuel*c.co2PerL,fuel=b.fuel-m.fuel-indFuel;
 const time=personHours*c.valueTime*c.annualHours/1e7,fuelValue=fuel*c.fuelPrice*c.fuelResourceFraction*c.annualHours/1e7,carbon=co2/1000*c.carbonValue*c.annualHours/1e7,accident=roadKm*c.annualHours/1e6*c.accidentRate*c.accidentCost/1e7,benefit=time+fuelValue+carbon+accident,deltaMetro=m.metro-b.metro,F=finance(c,m.cost,deltaMetro,benefit);
 const metrics=[(m.jobAccess[2]-b.jobAccess[2])/100,div(roadKm,b.roadKm),m.cost.nominal?clamp(F.normal.dscr??0,0,1):0,clamp((F.bcr??0)/3,-1,1),div(co2,b.emissions)].map(x=>clamp(x,-1,1));
 const ws=[c.weightA,c.weightT,c.weightF,c.weightE,c.weightC],score=100*div(metrics.reduce((s,v,i)=>s+v*ws[i],0),ws.reduce((a,b)=>a+b,0));
 const res={...m,vehiclesAvoided:vehicles,roadKmSaved:roadKm,vehicleHours,personHours,co2,fuelSaved:fuel,deltaMetro,daily:deltaMetro*c.annualHours/365,benefit,per1000:1000*div(benefit,m.cost.nominal),metrics,score,F};
 return res
}
function compact(m){const {zones,modes,service,access,jobAccess,tr,F,cost,...r}=m;return {...r,cost:{nominal:cost.nominal,km:cost.km,real:cost.real},access,jobAccess,tr,F:{normal:F.normal,financialNpv:F.financialNpv,financialIrr:F.financialIrr,economicNpv:F.economicNpv,economicIrr:F.economicIrr,bcr:F.bcr,subsidy:F.subsidy,opYear:F.opYear,accountYear:F.accountYear,cashYear:F.cashYear,idc:F.idc,openingDebt:F.openingDebt},service}}
function context(c,custom=[]){
 const D=prep(c),b=model([],'revised',D,custom),cache=new Map(),costCache=new Map();let evals=0,hits=0;
 function get(ids,alt='revised'){ids=uniq(ids).sort();const key=alt+'|'+ids.join(',');if(cache.has(key)){hits++;return cache.get(key)}let m=relative(model(ids,alt,D,custom),b,c);evals++;cache.set(key,compact(m));return cache.get(key)}
 function price(ids,alt='revised'){const key=alt+'|'+ids.slice().sort().join(',');if(!costCache.has(key))costCache.set(key,cost(routeSet(ids,alt,custom),c).nominal);return costCache.get(key)}
 const valid=(ids,limit,alt='revised')=>price(ids,alt)<=limit+1e-6&&connect(routeSet(ids,alt,custom)).ok;
 function evaluate(ids,limit,alt='revised'){if(!valid(ids,limit,alt))return null;const m=get(ids,alt);return m.maxUtil<=Math.max(1,b.maxUtil)+1e-8?m:null}
 return {c,D,b,get,price,valid,evaluate,full:(ids,alt='revised')=>relative(model(ids,alt,D,custom),b,c,true),stats:()=>({evaluations:evals,cacheHits:hits,cacheSize:cache.size}),cache,custom}
}
function rng(seed){let x=seed>>>0;return ()=>((x=(1664525*x+1013904223)>>>0)/4294967296)}
function staticGreedy(ctx,ids,budget,alt='revised'){const ranked=ids.map(id=>{const m=ctx.get([id],alt);return {id,ratio:div(m.score,m.cost.nominal)}}).sort((a,b)=>b.ratio-a.ratio||a.id.localeCompare(b.id));let chosen=[],trace=[0];for(const {id} of ranked){const next=ctx.evaluate([...chosen,id],budget,alt);if(next){chosen.push(id);trace.push(next.score)}}return {chosen,trace,result:ctx.get(chosen,alt)}}
function dynamic(ctx,ids,budget,alt='revised'){let chosen=[],cur=ctx.get([],alt),trace=[cur.score],priority=[];for(;;){let best=null,ratio=0;for(const id of ids)if(!chosen.includes(id)){const x=ctx.evaluate([...chosen,id],budget,alt);if(!x)continue;const delta=x.score-cur.score,gain=div(delta,x.cost.nominal-cur.cost.nominal);if(gain>ratio+1e-12){best={id,x,delta,gain};ratio=gain}}if(!best)break;chosen.push(best.id);priority.push({id:best.id,delta:best.delta,gain:best.gain,score:best.x.score,cost:best.x.cost.nominal});cur=best.x;trace.push(cur.score)}return {chosen,trace,result:cur,priority}}
function repair(ctx,ids,order,budget,alt){let chosen=[];const pending=uniq(order.filter(x=>ids.includes(x)));let changed=true;while(changed){changed=false;for(let i=0;i<pending.length;){let id=pending[i];if(ctx.valid([...chosen,id],budget,alt)){chosen.push(id);pending.splice(i,1);changed=true}else i++}}while(chosen.length&&!ctx.evaluate(chosen,budget,alt)){chosen.pop();while(chosen.length&&!ctx.valid(chosen,budget,alt))chosen.pop()}return chosen}
function shuffle(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function genetic(ctx,ids,budget,seed,initial,alt='revised',generations=12,popSize=10){const r=rng(seed),evalOne=a=>{const chosen=repair(ctx,ids,a,budget,alt);return {chosen,result:ctx.get(chosen,alt)}};let pop=[evalOne(initial),evalOne([]),...Array.from({length:popSize-2},()=>evalOne(shuffle(ids,r).filter(()=>r()<.45)))],trace=[];
 for(let g=0;g<generations;g++){pop.sort((a,b)=>b.result.score-a.result.score);trace.push(pop[0].result.score);const next=pop.slice(0,2);while(next.length<popSize){const a=pop[Math.floor(r()*Math.min(5,pop.length))].chosen,b=pop[Math.floor(r()*Math.min(5,pop.length))].chosen;let gene=ids.filter(id=>(r()<.5?a:b).includes(id));if(r()<.8){const id=ids[Math.floor(r()*ids.length)];gene=gene.includes(id)?gene.filter(x=>x!==id):[...gene,id]}next.push(evalOne(shuffle(gene,r)))}pop=next}
 pop.sort((a,b)=>b.result.score-a.result.score);trace.push(pop[0].result.score);return {...pop[0],trace,seed,generations,popSize}
}
function anneal(ctx,ids,budget,seed,initial,alt='revised',steps=65){const r=rng(seed);let chosen=initial.slice(),cur=ctx.get(chosen,alt),best={chosen:chosen.slice(),result:cur},trace=[cur.score];for(let i=0;i<steps;i++){const id=ids[Math.floor(r()*ids.length)];let next=chosen.includes(id)?chosen.filter(x=>x!==id):[...chosen,id];if(r()<.35&&next.length){const remove=next[Math.floor(r()*next.length)];next=next.filter(x=>x!==remove)}next=repair(ctx,ids,shuffle(next,r),budget,alt);const m=ctx.get(next,alt),temp=.7*Math.pow(.02/.7,i/Math.max(1,steps-1));if(m.score>=cur.score||r()<Math.exp((m.score-cur.score)/temp)){chosen=next;cur=m}if(cur.score>best.result.score)best={chosen:chosen.slice(),result:cur};trace.push(best.result.score)}return {...best,trace,seed,steps}}
function exact(ctx,ids,budget,alt='revised'){let best={chosen:[],result:ctx.get([],alt)},feasible=0,trace=[];for(let mask=0;mask<2**ids.length;mask++){let x=ids.filter((id,i)=>mask&(1<<i)),m=ctx.evaluate(x,budget,alt);if(m){feasible++;if(m.score>best.result.score)best={chosen:x,result:m}}trace.push(best.result.score)}return {...best,trace,feasible,enumerated:2**ids.length}}
function timed(ctx,label,fn){const before=ctx.stats(),t=performance.now(),out=fn(),after=ctx.stats();return {...out,algorithm:label,ms:elapsed(t),uniqueEvaluations:after.evaluations-before.evaluations,cacheHits:after.cacheHits-before.cacheHits}}
function pathBetween(a,b,D,max=4){const len=ii(a,b),pW=Object.fromEntries(D.p),jW=Object.fromEntries(D.jobs),maxP=Math.max(1,...Object.values(pW)),maxJ=Math.max(1,...Object.values(jW));const cand=uniq([...D.p.map(x=>x[0]),...D.jobs.map(x=>x[0])]).filter(n=>n!==a&&n!==b&&ii(a,n)+ii(n,b)<=len*1.35&&ii(a,n)>=1&&ii(b,n)>=1).map(n=>({n,progress:(ii(a,n)**2+len**2-ii(b,n)**2)/(2*len**2),value:div(pW[n]??0,maxP)+div(jW[n]??0,maxJ)})).filter(x=>x.progress>.08&&x.progress<.92).sort((a,b)=>b.value-a.value);const chosen=[];for(const x of cand)if(chosen.length<max&&chosen.every(y=>Math.abs(y.progress-x.progress)>.16)){const test=[a,...[...chosen,x].sort((a,b)=>a.progress-b.progress).map(y=>y.n),b],length=test.slice(1).reduce((s,n,i)=>s+ii(test[i],n),0);if(length<=len*1.35)chosen.push(x)}return [a,...chosen.sort((a,b)=>a.progress-b.progress).map(x=>x.n),b]}
function generate(D){const rail=uniq(baselineRoutes.flatMap(r=>r.stops)),nearest=n=>rail.slice().sort((a,b)=>ii(n,a)-ii(n,b))[0],p=D.p.slice().sort((a,b)=>b[1]-a[1]),j=D.jobs.slice().sort((a,b)=>b[1]-a[1]),out=[];const endpointVolume={};for(const row of D.rows){endpointVolume[row.o]=(endpointVolume[row.o]??0)+row.v;endpointVolume[row.d]=(endpointVolume[row.d]??0)+row.v}const demandHubs=Object.entries(endpointVolume).filter(([n])=>ii(n,nearest(n))>2.5).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]); const hubs=uniq([...p.filter(x=>ii(x[0],nearest(x[0]))>2.5).slice(0,7).map(x=>x[0]),...j.filter(x=>ii(x[0],nearest(x[0]))>2.5).slice(0,4).map(x=>x[0]),...demandHubs,'RGIA Airport','Charlapalli Railway','Lingampally Railway','Kacheguda Railway','MGBS','JBS']);
 for(const h of hubs){const a=nearest(h);if(a===h||ii(a,h)<1.5)continue;const stops=pathBetween(a,h,D);out.push({id:'gen'+out.length,name:'Spatial candidate '+a+' – '+h,phase:1,generated:true,stops,color:['#38bdf8','#f472b6','#a3e635','#fbbf24','#c084fc'][out.length%5]})}
 return out
}
function historical(c,rate,term){const a=R.audited,principal=13538.53,r=rate/100,service=payment(principal,r,term),revenue=a.totalIncome-27.72,opex=a.operating+a.staff+a.admin,ebitda=revenue-opex,interest=principal*r,profit=ebitda-a.depreciation-interest,net=ebitda-service;return {rate,term,principal,revenue,opex,ebitda,interest,principalRepay:service-interest,service,profit,net,dscr:service>0?ebitda/service:null,subsidy:Math.max(0,-net),minIncome:opex+service,requiredExtraIncome:Math.max(0,-net),note:'Existing debt hypothetical level annual payments; actual IRFC quarterly terms and rate unverified; excludes reserves, depreciation from cash, taxes, financing fees.'}}
return {T,def,originalCfg,prep,topology,routing,modeChoice,ii,model,relative,finance,context,staticGreedy,dynamic,genetic,anneal,exact,timed,generate,pathBetween,historical,routeSet,candidateRoutes,baselineRoutes,compact}
})();
