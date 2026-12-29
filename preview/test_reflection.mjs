import * as T from 'three';
import assert from 'node:assert/strict';
import {westPlane} from './sandsmirror.js';
import {tower} from './sandsprofile.js';

// Independent ray-plane intersection, including a low eye and two lateral
// bearings. The reflected point must land at the correct glass coordinates.
const eyes=[[-365,8,25],[-242,179,-273],[-934,209,-1056],[-61,33,103]];
let tests=0;
for(const i of [0,1,2]){
 const mirror=westPlane(i),{camera,center,right,normal}=mirror;
 assert(!mirror.aim(center.clone().addScaledVector(normal,-10)));
 const sitePoints=[[-195,30,16],[-138,43,-4],[-220,27,76],[-865,150,-205]];
 for(const point of eyes){
   const eye=new T.Vector3(...point),d=eye.clone().sub(center).dot(normal);
   if(d<0)continue;
   assert(mirror.aim(eye));
   assert(Math.abs(camera.position.clone().sub(center).dot(normal)+d)<1e-6);
   for(const v of sitePoints){
     const roof=new T.Vector3(...v);
     const reflected=roof.clone().addScaledVector(normal,-2*roof.clone().sub(center).dot(normal));
     const ray=reflected.sub(eye);
     const hit=eye.clone().addScaledVector(ray,-d/ray.dot(normal)).sub(center);
     const ndc=roof.project(camera);
     assert(Math.abs(ndc.x-hit.dot(right)/35)<1e-6);
     assert(Math.abs(ndc.y-(2*(hit.y+1)/178-1))<1e-6);
     tests++;
   }
   for(const h of [0,22,89,175])for(const u of [0,.3,1]){
     const p=tower(i).p(u,0,h);p.y+=1.5;p.project(camera);
     assert(Math.abs(p.z+1)<1e-6&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1);
   }
 }
}
assert(tests>=44);console.log('Three west wall planes verified,',tests,'reflected sightlines.');

// Exercise visibility, cache invalidation, and restoration after a failed pass.
import {installMirrors} from './sandsmirror.js';
import {addArrival} from './arrival.js';
import {finishSands} from './sandsfinish.js';
globalThis.innerWidth=1280;
const scene=new T.Scene(),hotel=new T.Group(),water=new T.Group(),sky=new T.Group();
const textures=Object.fromEntries(['01','02','06','49','51','52','54','55','58','62','63','MBS','MBSnight'].map(id=>[id,new T.Texture()]));
finishSands(hotel,textures);addArrival(hotel,textures);
hotel.position.y=1.5;scene.add(hotel,water,sky);
const visitor={frame:new T.Group(),shadow:new T.Group(),focus:{intensity:.9}};
const eye=new T.PerspectiveCamera(65,16/9,.1,11000);
let entryPasses=0,calls=0,target=null,fail=false;
const renderer={extensions:{has:()=>true},shadowMap:{autoUpdate:true},
 getRenderTarget:()=>target,setRenderTarget:t=>target=t,
 render:(s,c)=>{
   assert(!water.visible&&!renderer.shadowMap.autoUpdate&&c!==eye);
   if(fail)throw Error('injected render failure');
   if(hotel.visible){assert(!hotel.getObjectByName('Arrival | door glazing').visible);entryPasses++}
   calls++;
 }};
const update=installMirrors(scene,renderer,hotel,water,sky,visitor);
function view(from,to){
 eye.position.set(...from);eye.lookAt(...to);
 update(eye,'noon',1)
}
view(eyes[0],[24,70,23]);assert.equal(calls,3);
update(eye,'noon',1);assert.equal(calls,3);
update(eye,'night',0);assert.equal(calls,6);
view([.1,3.36,189.64],[10.7,5.6,173.87]);assert.equal(entryPasses,1);
fail=true;
assert.throws(()=>update(eye,'dusk',.3),/injected/);
assert(hotel.visible&&water.visible&&visitor.focus.intensity===.9&&renderer.shadowMap.autoUpdate);
assert.equal(target,null);assert(hotel.getObjectByName('Arrival | door glazing').visible);
console.log('Four planar captures, stationary reuse, time refresh and failure restoration passed.');
