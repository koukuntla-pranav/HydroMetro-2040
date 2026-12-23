// Optional browser QA. Run locally after npm install --no-save playwright && npx playwright install chromium.
// Local-only server, no uploads, no external tile requests. FULL=1 runs heavier retained legacy actions.
const assert=require('assert/strict'),fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.csv':'text/csv'};
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),relative=decodeURIComponent(url.pathname).replace(/^\/hydrometro\/|^\//,'');let f=path.resolve(root,relative||'index.html');if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end('Not found')}res.setHeader('Content-Type',types[path.extname(f)]||'text/plain');fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+'/hydrometro/';
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{const page=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true});page.setDefaultTimeout(30000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text())});
 // Simulate a valid tile response without accessing the live OSM service.
 await page.route('https://tile.openstreetmap.org/**',route=>route.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jL2kAAAAASUVORK5CYII=','base64')}));
 const $=id=>page.locator('#'+id),click=id=>$(id).click(),select=(id,v)=>$(id).selectOption(v),tabs=['network','analysis','research','experiments','counterfactual','lastmile','method'],tab=async id=>{await page.locator('[data-tab="'+id+'"]').click();assert.ok(await $(id).isVisible(),id);assert.equal(await page.locator('main > .view:visible').count(),1);};
 const variants=async id=>{for(const option of await $(id).locator('option').evaluateAll(o=>o.map(x=>x.value)))await select(id,option)};
 const dl=async id=>{const [d]=await Promise.all([page.waitForEvent('download'),click(id)]);assert.ok(d.suggestedFilename());assert.equal(await d.failure(),null)};
 const status=async pattern=>{await page.waitForFunction(p=>new RegExp(p).test(document.getElementById('rStatus')?.textContent||''),pattern,{timeout:180000});const s=await $('rStatus').textContent();assert.ok(!/Error:|failed/i.test(s),s)};
 await page.goto(url);assert.ok((await page.title()).includes('v0.3.4'));
 for(const id of tabs)await tab(id);
 await tab('network');
 for(const id of ['researchPreset','alignment','speedPreset'])await variants(id);
 for(const button of await page.locator('#phases button').all())await button.click();
 // Toggle each corridor and restore it; each re-render may replace DOM nodes.
 const lines=await page.locator('#lines input').evaluateAll(xs=>xs.map(x=>x.dataset.line));
 for(const id of lines){let l=page.locator('#lines input[data-line="'+id+'"]');const checked=await l.isChecked();await l.setChecked(!checked);await l.setChecked(checked)}
 for(const id of ['itFocus','gradeToggle','hotToggle','labelsToggle','zoomIn','zoomOut','fit','baseToggle','baseToggle','fullscreenToggle','fullscreenToggle','reset'])await click(id);
 for(const input of await page.locator('#inputs input[type=range]').all()){await input.press('ArrowRight');await input.press('ArrowLeft')}
 const start=await $('from').locator('option').nth(0).getAttribute('value'),end=await $('to').locator('option').nth(1).getAttribute('value');await select('from',start);await select('to',end);await click('plan');assert.ok((await $('journeyResult').innerText()).length>0);await dl('export');
 await click('compareBtn');assert.ok(await $('scenarioTable').locator('tbody tr').count()>0);await page.locator('#scenarioChart .scenario-row').first().click();assert.ok(await $('network').isVisible());
 await tab('research');await status('Calculated|Calculation failed');
 await variants('financing');await select('financing','1');
 // Representative changes to every research field; return each to its original value.
 for(const field of await page.locator('[data-cfg]').all()){const data=await field.evaluate(e=>({tag:e.tagName,old:e.value,min:e.min,max:e.max,step:e.step,opts:[...e.options||[]].map(o=>o.value)}));await field.evaluate(e=>{const d=e.closest('details');if(d)d.open=true});if(data.tag==='SELECT'){const other=data.opts.find(v=>v!==data.old);if(other!==undefined){await field.selectOption(other);await field.selectOption(data.old)}}else{const other=Math.min(+data.max,+data.old+(+data.step||1));if(Number.isFinite(other)&&String(other)!==data.old){await field.fill(String(other));await field.press('Tab');await field.fill(data.old);await field.press('Tab')}}}
 await click('rRun2');await status('Calculated|Calculation failed');await dl('rExportJson');await dl('rExportCsv');await click('rMonte');await page.waitForFunction(()=>document.getElementById('rUncertainty')?.innerText.length>20,null,{timeout:180000});
 // Exercise import error handling and restore, without sending anything off-device.
 for(const id of ['popFile','jobsFile','roadFile']){await $(id).setInputFiles({name:id==='roadFile'?'bad.json':'bad.csv',mimeType:'text/plain',buffer:Buffer.from('invalid')});await status('Import rejected')}
 await click('rClearImports');await status('Calculated|Calculation failed');
 if(process.env.FULL==='1'){await click('rCompare');await status('Complete and capped|Error:');await click('rMarginal');await status('Marginal tests complete|Error:');await click('rYears');await page.waitForFunction(()=>document.getElementById('rForecast')?.innerText.length>20,null,{timeout:180000});await click('loadOpt');assert.ok(await $('network').isVisible())}
 await tab('network');for(const v of ['pop','jobs','none','road','none'])await select('researchLayer',v);
 await tab('research');await status('Calculated|Calculation failed');await tab('network');for(const v of ['rides','access30','access45','access60','none']){await select('researchLayer',v);if(await $('research').isVisible()){await status('Calculated|Calculation failed');await tab('network')}}
 await tab('experiments');for(const id of ['xbudget','xfinNet','xfinRate','xcustomPattern','xcustomAlg'])await variants(id);await dl('xJSON');await dl('xCSV');await click('xLoadMap');assert.ok(await $('network').isVisible());await tab('experiments');
 if(process.env.FULL==='1'){await $('xcustomBudget').fill('10000');await $('xcustomWest').fill('1');await $('xcustomSeed').fill('2040');await select('xcustomAlg','dynamic');await click('xRunCustom');await page.waitForFunction(()=>/Complete|failed/.test(document.getElementById('xCustomStatus')?.innerText),null,{timeout:180000});assert.match(await $('xCustomStatus').innerText(),/^Complete/)}
 await tab('counterfactual');for(const id of ['cfScenario','cfKok','cfSort','cfPeriod','cfPurposeNetwork','cfResNet'])await variants(id);await dl('cfJson');await dl('cfCsv');
 await tab('lastmile');for(const id of ['lmNet','lmPeriod','lmLinkScenario'])await variants(id);for(const pct of [0,25,50,75,100]){await $('lmShare').fill(String(pct));assert.equal(await $('lmPct').innerText(),pct+'%')}assert.equal(await $('lmTransport').locator('tbody tr').count(),5);assert.equal(await $('lmAllShares').locator('tbody tr').count(),5);for(const id of ['lmJSON','lmCSV','lmShareCSV'])await dl(id);
 // Check page-level horizontal overflow and tab activation at common viewport sizes.
 for(const width of [1440,1024,768,390,320]){await page.setViewportSize({width,height:900});for(const id of tabs){await tab(id);await page.waitForTimeout(120);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(overflow<=2,id+' overflows by '+overflow+'px at '+width);}}
 assert.deepEqual(errors,[],'JavaScript errors');console.log('PASS: browser tab/control/download/responsiveness smoke checks'+(process.env.FULL==='1'?' + heavier calculations':' (heavier checks skipped; FULL=1 to run)'));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
