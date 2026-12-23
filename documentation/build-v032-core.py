"""Create the version-specific counterfactual extension without modifying v0.3.1."""
from pathlib import Path
p=Path('dist/experiment-core.js')
s=p.read_text().replace('const Experiments=','const CounterfactualEngine=',1)
# Unchanged baseline behavior if no new options are set.
old="function topology(rs,c){"
s=s.replace(old,old+"\n const closedStation=new Set(c.closedStations??[]),closedSegments=c.closedSegments??[];")
s=s.replace("const key=a+'|'+b+'|'+train;if(linkSeen.has(key))return;", "if(train&&closedSegments.some(e=>e.line===nodes[a].l&&((e.a===nodes[a].n&&e.b===nodes[b].n)||(e.b===nodes[a].n&&e.a===nodes[b].n))))return;const key=a+'|'+b+'|'+train;if(linkSeen.has(key))return;")
s=s.replace("if(!(c.skipTerminal??[]).includes(name))for(const a of ids)","if(!(c.skipTerminal??[]).includes(name)&&!closedStation.has(name))for(const a of ids)")
s=s.replace("||(c.skipTerminal??[]).includes(name))continue;", "||(c.skipTerminal??[]).includes(name)||(c.closedStations??[]).includes(name))continue;")
start=s.index("  const opts=[{id:'walk'")
end=s.index("  m.forEach",start)
body=s[start:end]
body=body.replace("const m=opts.filter","for(const o of opts)o.prior*=c.modeMultipliers?.[o.id]??1;const m=opts.filter")
s=s[:start]+"  const {m,w,den}=modeChoice(r,drive,j,c);\n"+s[end:]
s=s.replace("function model(ids,alt,D,custom=[]){","function modeChoice(r,drive,j,c){const km=r.km;\n"+body+"return {m,w,den};}\nfunction model(ids,alt,D,custom=[]){")
# Carry purpose, don't change base model or aggregate OD except optional case.
s=s.replace("const modes={},modeStats={};","const modes={},modeStats={},purposeStats={};")
s=s.replace("for(const {o,d,v,r} of D.rows)","for(const {o,d,v,r,purpose} of D.rows)",1)
s=s.replace("modes[x.id]=(modes[x.id]??0)+n;personMinutes", "modes[x.id]=(modes[x.id]??0)+n;if(purpose){purposeStats[purpose]??={total:0,rail:0,minutes:0};purposeStats[purpose].total+=n;purposeStats[purpose].rail+=x.id==='metro'?n:0;purposeStats[purpose].minutes+=n*x.t;}personMinutes")
s=s.replace("westernShare:D.westernShare,terminalMetrics}", "westernShare:D.westernShare,terminalMetrics,purposeStats}")
s=s.replace("return {T,def,originalCfg,prep,model,", "return {T,def,originalCfg,prep,topology,routing,modeChoice,ii,model,")
Path('dist/counterfactual-core.js').write_text(s)
