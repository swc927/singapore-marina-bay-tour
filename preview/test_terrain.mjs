import {addArrival} from './arrival.js';
// Reproduce the principal movement checks using the actual nine landmark models.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import site from '../models/site.json' with {type:'json'};
import {finishSands} from './sandsfinish.js';
import {finishApple} from './apple.js';
import {createShoppes} from './shoppes.js';
import {guidedWalk} from './stroll.js';
import {createWharf,wharfPoint,bridgePoint,bridgeLength} from './wharf.js';
import {createTerrain} from './terrain.js';
import {createTransfers} from './transfers.js';
import {cityBlocks} from './facades.js';
import {createLandscape} from './landscape.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
globalThis.ProgressEvent=class{constructor(type,info){Object.assign(this,info)}};
const rows=fs.readFileSync('models/PLACEMENT.tsv','utf8').trim().split(/\r?\n/).slice(1);
const loaded={},scene=new T.Scene();
assert.equal(rows.length,9);
for(const row of rows){
 const [id,x,y,z]=row.split('\t');
 const file=fs.readFileSync('models/built/'+id+'.glb');
 const model=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'');
 loaded[id]=model.scene;
 model.scene.position.set(+x,+z,-y);
 scene.add(model.scene);
}
const blocks=cityBlocks(site);
assert.equal(blocks.length,1878);
assert(!blocks.some(([id])=>id>=530727673&&id<=530727727));
createLandscape(scene,site,{},blocks);
const photos=Object.fromEntries(['01','02','06','07','08','09','49','51','52','54','55','58','62','63','64','65','MBS','MBSnight'].map(key=>[key,new T.Texture()]));
const hotel=loaded['Marina-Bay-Sands'];
const sun=finishSands(hotel,photos,{});
sun(1,0);
let triangles=0;
for(const mesh of hotel.children){
 const g=mesh.geometry;
 for(const a of Object.values(g.attributes)){
   assert.equal(a.count,g.attributes.position.count);
   assert(a.array.every(Number.isFinite),mesh.name);
 }
 assert(g.index.array.every(i=>i<g.attributes.position.count),mesh.name);
 triangles+=g.index.count/3;
}
assert(triangles>100000);
sun(0,1);
assert(hotel.children.filter(m=>m.material.emissive.getHex()&&m.material.emissiveIntensity>0).length>=8);
console.log('MBS geometry and lighting passed.',triangles,'triangles.');
finishApple(loaded['Apple-Marina-Bay-Sands'],photos,{})(.5,.5);
loaded.Shoppes=createShoppes(scene,photos,{});
loaded.Wharf=createWharf(scene,photos,{});
for(const group of [loaded.Shoppes,loaded.Wharf])group.userData.light(.5,.5);
const arrival=addArrival(hotel,photos,{});arrival(1,0);
const env=createTerrain(scene,loaded),near=createTransfers(env);
assert(Math.abs(env.spawn(21).y-192.50)<.01);
for(const [x,z] of [[114.5816,-109.0886],[68.8016,34.5664],[35.8256,118.3774]]){
 const p=new T.Vector3(x,192.6,z);
 assert(env.land(p)&&Math.abs(p.y-192.50)<.01,'Terrace landing');
 env.move(p,new T.Vector3(0,0,-2),false);
 assert(Math.abs(p.z-z+2)<.002,'Blocked terrace');
}
assert(!env.land(new T.Vector3(57.7856,192.55,29.8024)),'Landed in pool');
console.log('SkyPark walking and pool exclusion passed.');
for(let i=0;i<18;i++){
 const p=env.spawn(i),a=env.heading(i);
 assert(Number.isFinite(a)&&p.toArray().every(Number.isFinite));
 assert.equal(p.y,env.surface(p.x,p.z));
 const d=new T.Vector3(.085*Math.sin(a),0,.085*Math.cos(a));
 for(let k=0;k<60;k++){
  env.move(p,d.clone(),false);
  const floor=env.surface(p.x,p.z,p.y+.05);
  assert(floor!==null&&Math.abs(p.y-floor)<.001,'Floor '+i);
 }
}
for(const [x,z] of [[24.42,-244.68],[44.77,-521.15],[419.58,277.60],[474.94,189.96]]){
 const p=new T.Vector3(x,env.surface(x,z,2),z);
 const upper=near(p);assert(upper&&upper.point.y>p.y);
 const lower=near(upper.point);assert(lower&&lower.point.distanceTo(p)<.001);
}
const bay=new T.Vector3(-564,112,-332);
assert.equal(env.land(bay),false);
const helix=env.spawn(5);
assert(helix.y>5&&helix.y<9);
assert(Math.abs(env.spawn(13).y-23.5)<.1);
console.log('Walking checks passed. 18 starts, 1080 steps, four return transfers, deck heights and blocked bay landing.');

// Exercise geometry in both directions. The visitor walks continuously from the
// lower promenade to the upper level, and out over the water to the store.
function walk(name,get,a,b){
 const p=get(a);
 p.y=env.surface(p.x,p.z);
 assert(p.y!==null,name+' invalid start');
 const n=Math.ceil(Math.abs(b-a)/.095);
 let travelled=0;
 for(let j=1;j<=n;j++){
   const s=a+(b-a)*j/n,target=get(s);
   const before=p.clone();
   env.move(p,target.clone().sub(p));
   travelled+=before.distanceTo(p);
   assert(p.distanceTo(target)<.055,name+' stopped at '+s+' '+p.toArray()+' vs '+target.toArray());
 }
 return travelled;
}
const stairs=u=>wharfPoint(73.1,u,1.68+2.24*T.MathUtils.clamp((u-7.7)/8.24,0,1));
for(const [name,get,a,b] of [
 ['Promenade',s=>wharfPoint(s,4),0,100],
 ['Bridge',s=>bridgePoint(s),0,bridgeLength-.9],
 ['Link to bridge',u=>wharfPoint(73.1,u),.15,4],
 ['Upper promenade',s=>wharfPoint(s,20),.5,99.5],
 ['Stairs',stairs,4,18]
]){
 const metres=walk(name,get,a,b);
 assert(Math.abs(metres-walk(name,get,b,a))<.01,'Route length mismatch '+name);
 if(name==='Promenade')assert(metres>=100,'Boardwalk shorter than 100 m');
 const p=get((a+b)/2),dest=p.clone();
 env.move(p,new T.Vector3(0,9,0),true);
 assert(p.y>dest.y+8.9&&env.land(p)&&Math.abs(p.y-dest.y)<.05,name+' flight and landing');
 console.log(name,metres.toFixed(2)+' m walked both ways, takeoff and landing passed.');
}
for(const [i,p] of [[2,wharfPoint(3,5)],[16,wharfPoint(71.5,3.5)],[17,bridgePoint(24)]])
 assert(env.spawn(i).distanceTo(p)<.002,'Start '+i+' moved from promenade or bridge');

// Guardrails stop a walk. The same crossing works when the visitor flies above them.
const at=wharfPoint(20,.87),off=wharfPoint(20,-3),cross=off.clone().sub(at);
const foot=at.clone();
env.move(foot,cross);
assert(foot.distanceTo(off)>3,'Visitor crossed guardrail');
env.move(foot,new T.Vector3(0,8,0),true);
const far=off.clone().setY(foot.y);
env.move(foot,far.clone().sub(foot),true);
assert(foot.distanceTo(far)<.005,'Flight across railing blocked');
assert(!env.land(foot),'Landed on water');
console.log('Wharf guardrail, flight above rail and bay landing restriction passed.');

const under=wharfPoint(30,20,2);
assert.equal(env.surface(under.x,under.z,under.y),null,'Found floor inside retaining wall');
const closed=bridgePoint(bridgeLength);
assert.equal(env.surface(closed.x,closed.z),null,'Walked through glass entrance');

// The hands-free walk uses ordinary motion, including frame-rate smoothing.
for(const dt of [1/60,.12]){
 const route=guidedWalk(),p=route.start.clone(),speed=new T.Vector3();
 let seconds=0;
 while(seconds<90){
   const next=route.steer(p);
   if(!next)break;
   if(seconds>30)route.unlock();
   speed.lerp(next.velocity,1-Math.exp(-16*dt));
   env.move(p,speed.clone().multiplyScalar(dt));
   seconds+=dt;
 }
 assert(seconds>70&&seconds<80&&p.distanceTo(wharfPoint(100,4))<.11);
 console.log('Guided walk passed in',seconds.toFixed(2),'simulation seconds.');
}
const garden=env.spawn(26);
console.log('Garden link spawn',garden.toArray());
assert(Math.abs(garden.y-17.1)<.005);
const linkEnd=garden.clone();
for(const [x,z] of [[140.55,154.15],[114.68,143.01],[60.11,120.62],[114.68,143.01],[140.55,154.15],[160,163.60]]){
 env.move(linkEnd,new T.Vector3(x-linkEnd.x,0,z-linkEnd.z),false);
 assert(Math.hypot(linkEnd.x-x,linkEnd.z-z)<.01&&Math.abs(linkEnd.y-17.1)<.005,'Garden link blocked');
}
env.move(linkEnd,new T.Vector3(0,6,0),true);
assert(env.land(linkEnd)&&Math.abs(linkEnd.y-17.1)<.005,'Garden link landing failed');
console.log('Hotel approach walked in both directions and flight landing passed.');

const arrivalPoint=env.spawn(30);
assert(doorDistance(arrivalPoint)<.01&&Math.abs(arrivalPoint.y-1.66)<.01);
function doorDistance(v){return Math.hypot(v.x-.1,v.z-189.64)}
for(let i=0;i<100;i++)env.move(arrivalPoint,new T.Vector3(.106,0,-.1577),false);
const walked=doorDistance(arrivalPoint);
assert(walked>17.2&&walked<18&&Math.abs(arrivalPoint.y-1.76)<.01);
const beforeDoor=arrivalPoint.clone();
env.move(arrivalPoint,new T.Vector3(.212,0,-.3154),false);
assert(arrivalPoint.distanceTo(beforeDoor)<.12,'Crossed glass doors');
env.move(arrivalPoint,new T.Vector3(.1-arrivalPoint.x,0,189.64-arrivalPoint.z),false);
assert(doorDistance(arrivalPoint)<.06);
console.log('Arrival court walked both ways. Door collision at',walked.toFixed(2),'metres.');
