// Exercise the browser's demand-built gallery with a real Three.js camera.
// Node normally builds all interiors eagerly for the walking tests.
import assert from 'node:assert/strict';
import * as T from 'three';
import {retailDistrict} from './retail.js';
import {retailPlan} from './gallery.js';
import {studyOf} from './fitout.js';
import records from './retailguide.json' with {type:'json'};

const plan=retailPlan(records);
const scene=new T.Scene(),water=new T.Group();
const district=retailDistrict(scene,{},water);
const cam=new T.PerspectiveCamera(62,16/9,.1,800);
const visitor={
 foot:new T.Vector3(),
 place(point,yaw){this.foot.copy(point);this.yaw=yaw},
 switchView(){}
};
// Only the first district creation reads document to select how to build.
// Supply inert canvas drawing operations for the architectural shell, then
// immediately restore Node defaults. No rendering or network is needed.
const noop=()=>{};
const paint=Object.fromEntries('beginPath moveTo lineTo bezierCurveTo stroke strokeRect clearRect fillRect fillText save restore translate scale fill'.split(' ').map(key=>[key,noop]));
paint.createRadialGradient=()=>({addColorStop:noop});
const old=globalThis.Path2D;
assert.equal(typeof document,'undefined');
try{
 globalThis.document={createElement(tag){
   assert.equal(tag,'canvas');
   return {getContext:()=>paint}
 }};
 globalThis.Path2D=class {};
 district.enter(visitor,'BOSS Green')
}finally{
 delete globalThis.document;
 if(old===undefined)delete globalThis.Path2D;else globalThis.Path2D=old
}
const root=scene.children[0],gallery=root.children[0];
function rooms(){
 const signs=new Set(),counts=new Map();
 for(const obj of gallery.children){
   if(obj.name.startsWith('Storefront · ')){
     const name=obj.name.slice('Storefront · '.length);
     assert(plan.has(name)&&!signs.has(name),'Unexpected or repeated sign '+name);
     signs.add(name)
   }
   const suite=obj.geometry?.attributes.suite;
   if(!suite)continue;
   for(let i=0;i<suite.count;i++){
     const id=suite.getW(i);if(id<0)continue;
     const name=records[id].name;
     counts.set(name,(counts.get(name)??0)+1)
   }
 }
 assert.deepEqual(signs,new Set(counts.keys()),'Signs and populated interiors must match');
 return counts
}
assert.equal(rooms().size,0,'Interiors built before the first frame');
function render(direction=1){
 const {foot,yaw}=visitor;
 cam.position.copy(foot);cam.position.y+=1.62;
 cam.lookAt(cam.position.clone().add(new T.Vector3(Math.sin(yaw)*direction,-.17,Math.cos(yaw)*direction)));
 cam.updateMatrixWorld();
 district.update(1/60,foot,.25,cam)
}
const initial=new Set();
for(const name of ['BOSS Green','AHKAH','Cartier','Dior','Rare']){
 const site=plan.get(name);
 district.enter(visitor,name);
 const {foot}=visitor,origin=foot.clone();
 const local=root.worldToLocal(origin.clone());
 assert(Math.abs(local.z-site.z)<1e-6&&Math.abs(local.y-site.y)<1e-6,name+' wrong door');
 assert(Math.abs((site.x-local.x)*site.dir-4.36)<1e-6,name+' exterior start');
 render();
 for(const other of plan.values()){
   if(site.x===other.x&&site.y===other.y&&Math.abs(site.z-other.z)<=30)initial.add(other.name)
 }
 const front=rooms();
 assert.deepEqual(new Set(front.keys()),initial,name+' should build only nearby same-floor shops on this side');
 assert(front.get(name)>100,name+' missing interior');
 assert(gallery.getObjectByName('Storefront · '+name).visible,name+' missing sign');
 assert.equal(root.children.length,1,name+' loaded an occluded pavilion');
 render();assert.deepEqual(rooms(),front,name+' duplicate on repeated frame');
 const inward=new T.Vector3(7.08*site.dir,0,0).applyQuaternion(root.quaternion);
 district.move(foot,inward);
 assert.equal(district.name(foot),name+' · '+site.id,name+' wrong room');
 district.move(foot,inward.negate());
 assert(foot.distanceTo(origin)<1e-5,name+' return blocked');
 console.log('Facing',name,studyOf(name).layout,site.dir,front.size)
}
for(const [name,pavilion] of [['BOSS Green','Apple'],['AHKAH','Island Maison']]){
 district.enter(visitor,name);
 const before=rooms();
 render(-1);
 const after=rooms(),site=plan.get(name);
 assert(after.size>before.size,name+' turning away should load the wider scene');
 for(const [key,n] of before)assert.equal(after.get(key),n,key+' duplicated after turn');
 for(const other of plan.values())if(Math.abs(other.z-site.z)<30)assert(after.has(other.name),other.name+' missing fallback');
 const zone=root.children.find(obj=>obj.name.startsWith(pavilion));
 assert(zone?.visible,pavilion+' should appear after turning away');
 render();assert(!zone.visible,pavilion+' should hide when returning to the shop');
 render(-1);assert.deepEqual(rooms(),after,'Repeated turn must reuse all existing details');
 assert.equal(root.children.filter(obj=>obj.name.startsWith(pavilion)).length,1)
}
// The B2 ramp opening and the open promenade break the wall assumption.
// A landscape frustum with side rays down the arcade also needs both banks.
for(const [name,aspect] of [['Polo Ralph Lauren',16/9],['Cartier',4],['Miu Miu',16/9]]){
 district.enter(visitor,name);
 const prior=rooms().size;
 cam.aspect=aspect;cam.updateProjectionMatrix();
 render();
 const nearby=rooms(),site=plan.get(name);
 assert(nearby.size>prior,name+' fallback did not reach any fresh section');
 for(const other of plan.values())if(Math.abs(other.z-site.z)<20)
   assert(nearby.has(other.name),name+' broad view missing '+other.name)
}
// Exhaust remaining sections with no camera. Previously created interiors
// should not be appended to a second batch when their section becomes full.
const partial=rooms();
for(const name of ['Cartier','Dior','Polo Ralph Lauren','La Prairie','BOSS Green']){
 district.enter(visitor,name);
 district.update(1/60,visitor.foot,.8)
}
const full=rooms();
assert.equal(full.size,plan.size);
for(const [name,count] of partial)assert.equal(full.get(name),count,name+' repopulated in full view');
console.log('PASS selective frontage, entry and return, pavilion and wide-angle fallbacks,',full.size,'shops')
