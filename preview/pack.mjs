import {build} from 'esbuild';
import fs from 'node:fs';
const text=p=>fs.readFileSync(p,'utf8');
const files=fs.readdirSync('models/built').filter(f=>f.endsWith('.glb'));
const blobs=Object.fromEntries(files.map(f=>[f.slice(0,-4),fs.readFileSync('models/built/'+f).toString('base64')]));
const software=['three','suncalc'].map(name=>name+'\n'+text('node_modules/'+name+'/LICENSE')).join('\n\n');
const [source]=(await build({entryPoints:['preview/scene.js'],write:false,bundle:true,minify:true,format:'iife',target:'es2022',legalComments:'inline'})).outputFiles;
const js='const NIGHT_PHOTO="data:image/jpeg;base64,'+fs.readFileSync('.cache/06.jpg').toString('base64')+'";const MODELS='+JSON.stringify(blobs)+';const COPYRIGHT='+JSON.stringify(software)+';'+source.text;
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Singapore-Light-Study.html',text('preview/index.html').replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script')));
console.log('Embedded',Object.keys(blobs));

fs.mkdirSync('dist/site/models',{recursive:true});
const online=Object.fromEntries(files.map(f=>[f.slice(0,-4),'./models/'+f]));
for(const file of files) fs.copyFileSync('models/built/'+file,'dist/site/models/'+file);
fs.copyFileSync('.cache/06.jpg','dist/site/06.jpg');
const published='const NIGHT_PHOTO="./06.jpg";const MODELS='+JSON.stringify(online)+';const COPYRIGHT='+JSON.stringify(software)+';'+source.text;
fs.writeFileSync('dist/site/light.html',text('preview/index.html').replace('/*BUNDLE*/',()=>published.replace(/<\/script/gi,'<\\/script')));
