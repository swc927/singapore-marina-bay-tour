import {bakeHorizon} from './horizon.mjs';
import sharp from 'sharp';
import {build} from 'esbuild';
import fs from 'node:fs';
const text=p=>fs.readFileSync(p,'utf8');
const b64=p=>fs.readFileSync(p).toString('base64');
const horizon=bakeHorizon();
// A smaller mip level of the existing panorama for indoor and offshore use.
const skyMip=(await sharp('.cache/01.jpg').resize(2048).jpeg({quality:88}).toBuffer()).toString('base64');
const standalone=!process.argv.includes('--web-only');
const modelNames=fs.readdirSync('models/built').filter(f=>f.endsWith('.glb'));
if(modelNames.length!==9)throw new Error('Expected nine built models');
const models=Object.fromEntries(modelNames.map(f=>[f.slice(0,-4),'models/built/'+f]));
models.Visitor='.cache/visitor/Visitor.glb';
const photos=['01','02','06','09','17','22','23','24','28','29','30','31','32','35','36','37'];
const referenceIds=JSON.parse(text('preview/references.json')).map(r=>r.id);
const textures=fs.readdirSync('.cache/landscape').filter(n=>n.endsWith('.jpg'));
if(textures.length!==6)throw new Error('Check the landscape texture list');
const images=Object.fromEntries([...photos,...referenceIds].map(n=>[n,'.cache/'+n+'.jpg']));
for(const n of textures)images[n]='.cache/landscape/'+n;
for(const n of fs.readdirSync('.cache/scans').filter(n=>n.endsWith('.jpg')))images[n]='.cache/scans/'+n;
for(const n of ['MBS','MBSnight','offices','skyline','crowns','cloudEast','cloudWest'])images[n]='.cache/atlas/'+n+'.jpg';
images.lettering='preview/lettering.webp';
const credits=['three','suncalc'].map(name=>name+'\n'+text('node_modules/'+name+'/LICENSE'));
credits.push(text('preview/VISITOR-LICENSE.txt'));
const [source]=(await build({entryPoints:['preview/scene.js'],write:false,bundle:true,minify:true,format:'iife',target:'es2022',legalComments:'inline'})).outputFiles;
const trees=Object.fromEntries(['ferns','pachira'].map(k=>[k,JSON.parse(text('.cache/scans/'+k+'.json'))]));
function write(file,m,p){
 const web=file==='dist/site/light.html';
 const js='const PLANTS='+JSON.stringify(web?'./terrain/plants.json':trees)+';const HORIZON='+JSON.stringify(web?'./models/horizon.bin':horizon)+';const SKY_MIP='+JSON.stringify(web?'./photos/sky.jpg':'data:image/jpeg;base64,'+skyMip)+';const PHOTOS='+JSON.stringify(p)+';const MODELS='+JSON.stringify(m)+';const COPYRIGHT='+JSON.stringify(credits.join('\n\n'))+';'+source.text;
 // Every route uses the same visitor. Let the browser start the fetch
 // while parsing the scene. Keep the file edition self-contained.
 const preload=web?'<link rel="preload" as="fetch" crossorigin href="./models/Visitor.glb">':'';
 fs.writeFileSync(file,text('preview/index.html').replace('<title>',preload+'<title>').replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script')));
 console.log(file,fs.statSync(file).size)
}
fs.mkdirSync('dist/site/models',{recursive:true});
fs.mkdirSync('dist/site/photos',{recursive:true});
fs.mkdirSync('dist/site/terrain',{recursive:true});
fs.writeFileSync('dist/site/models/horizon.bin',Buffer.from(horizon,'base64'));
fs.writeFileSync('dist/site/terrain/plants.json',JSON.stringify(trees));
fs.writeFileSync('dist/site/photos/sky.jpg',Buffer.from(skyMip,'base64'));
const pairs=(src,convert)=>Object.fromEntries(Object.entries(src).map(([k,path])=>[k,convert(k,path)]));
const copy=(from,to)=>{fs.copyFileSync(from,'dist/site/'+to);return './'+to};
write('dist/site/light.html',pairs(models,(k,p)=>copy(p,'models/'+k+'.glb')),
  pairs(images,(k,p)=>copy(p,k==='lettering'?'photos/lettering.webp':k.endsWith('.jpg')?'terrain/'+k:(['04','06','33'].includes(k)?'':'photos/')+k+'.jpg')));
if(standalone)write('dist/Singapore-Light-Study.html',pairs(models,(k,p)=>b64(p)),pairs(images,(k,p)=>'data:image/'+(k==='lettering'?'webp':'jpeg')+';base64,'+b64(p)));
