import assert from 'node:assert/strict';
import data from './retailguide.json' with {type:'json'};
import films from './shopfilms.json' with {type:'json'};
import angles from './angles.json' with {type:'json'};
import profiles from './boutiques.json' with {type:'json'};
import {surfaces} from './fitout.js';
import {displayLight} from './displaylight.js';
import {evidence} from './merchandise.js';
import {collections} from './collections.js';
import {timepieces} from './timepieces.js';
import {perfumery} from './perfumery.js';
import {teahouses} from './teahouses.js';
import {couture} from './couture.js';
import {accessories} from './accessories.js';
import {specialists} from './specialists.js';
import {runway} from './runway.js';
import {horology} from './horology.js';
import {restaurants} from './restaurants.js';
import {tailors} from './tailors.js';
import {jewellers} from './jewellers.js';
import {leather} from './leather.js';
import {dining} from './dining.js';

import {sanctuary} from './sanctuary.js';
import {islands} from './islands.js';
import {vanities} from './vanities.js';
import {clothiers} from './clothiers.js';
const models={sanctuary,islands,vanities,clothiers,tailors,jewellers,restaurants,leather,collections,timepieces,perfumery,teahouses,couture,accessories,specialists,runway,horology,dining};
const kit=Object.fromEntries(['b','r','p','o','sign','shade','glow','block'].map(k=>[k,()=>{}]));
const ids=new Set();
let count=0;
for(const item of data){
 const {name}=item,profile=profiles[name];
 const active=Object.keys(models).filter(k=>models[k](item,kit));
 assert.deepEqual(active,profile?.specific?[profile.specific]:[],name);
 if(!profile){
   assert(['Apple Marina Bay Sands','Louis Vuitton Island Maison'].includes(name));
   continue
 }
 if(active.length)count++;
 assert.equal(data[profile.id].name,name);
 assert(Number.isInteger(surfaces[profile.base])&&Number.isInteger(surfaces[profile.accent]),name);
 ids.add(profile.id)
}
assert.equal(ids.size,243);
assert.equal(count,243);
const recent=Object.keys(profiles).filter(n=>profiles[n].collection==='thirteen');
assert.equal(recent.length,13);
assert.equal(recent.filter(n=>profiles[n].layout==='open').length,7);
for(const n of recent){
 const isKiosk=data[profiles[n].id].unit.startsWith('#B2-K');
 assert.equal(profiles[n].layout==='open',isKiosk,n);
 assert(evidence({name:n}).note.length>42,n)
}
const videos=new Set(),refs=Object.values(films).flat();
assert.equal(Object.keys(films).length,130);
for(const name of new Set([...Object.keys(films),...Object.keys(angles)])){
 assert(data.some(r=>r.name===name),name);
 const gallery=angles[name];
 if(gallery?.other)assert.equal(new URL(gallery.other).protocol,'https:');
 if(gallery?.photos){
   assert.equal(new URL(evidence({name}).url).hostname,'visitbayfront.com',name);
   assert(gallery.photos.length&&gallery.photos.every(n=>Number.isInteger(n)&&n>=1),name)
 }
 for(const {url,by,note} of films[name]||[]){
   assert.match(url,/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}&t=\d+s$/);
   assert(by&&note,name);videos.add(url.split('&')[0])
 }
}
assert.equal(videos.size,159);
assert.equal(refs.length,217);
assert.equal(refs.filter(v=>v.viewed).length,9);
// Both banks have equal lighting for equal, mirrored lamp and furniture positions.
const bake=displayLight();
for(const dir of [-1,1]){
 bake.begin({x:5,y:-5,z:8,dir},{base:'dark',id:dir===1?0:1});
 bake.lamp(5+dir*3,-1,7,.7,.2,.1);bake.shadow(5+dir*3,-4,7,.8,1.4,.8);
 bake.end()
}
const px=bake.texture.image.data;
for(let y=0;y<48;y++)assert.deepEqual(px.slice(y*8192,y*8192+512),px.slice(y*8192+512,y*8192+1024));
assert(px.some((v,i)=>i%4===0&&v>0)&&px.some((v,i)=>i%4===1&&v>0));
console.log('PASS',count,'individual gallery models, lighting on both banks,',Object.keys(angles).length,'gallery or extra links,',videos.size,'YouTube videos')
