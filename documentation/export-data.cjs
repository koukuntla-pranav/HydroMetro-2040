// Export the exact bundled inputs as independent databases for data provenance/licences.
const fs=require('fs'),vm=require('vm');
const R=vm.runInNewContext(fs.readFileSync('dist/research-data.js','utf8')+'\nresearchData');
fs.mkdirSync('data',{recursive:true});
fs.writeFileSync('data/worldpop-2026-hyderabad-crop.json',JSON.stringify(R.population)+'\n');
fs.writeFileSync('data/osrm-road-matrix.json',JSON.stringify(R.roadMatrix)+'\n');
