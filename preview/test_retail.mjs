import assert from 'node:assert/strict';
import * as T from 'three';
import {retailDistrict,isRetail,routes,onQuay} from './retail.js';

const V=(...a)=>new T.Vector3(...a);
const scene=new T.Scene(),loaded={};
for(const name of ['North-Crystal-Pavilion','Apple-Marina-Bay-Sands','Marina-Bay-Sands','Shoppes']){
 loaded[name]=new T.Group();scene.add(loaded[name])
}
const sea=new T.Group();
const district=retailDistrict(scene,loaded,sea);
const visitor={place(v,yaw){this.foot=v;this.yaw=yaw},switchView(){}};
const step=(forward,right=0)=>{
 const {foot,yaw}=visitor;
 const v=V(forward*Math.sin(yaw)-right*Math.cos(yaw),0,forward*Math.cos(yaw)+right*Math.sin(yaw));
 for(let i=0;i<100;i++){
   district.update(.07,foot,0);
   district.move(foot,v.clone().multiplyScalar(.01))
 }
 district.update(.125,foot,1)
};
for(const key of Object.keys(routes)){
 assert(isRetail(key));
 district.enter(visitor,key);
 assert(district.active);
 const a=visitor.foot.clone();
 const eye=a.clone();eye.y+=1.6;
 const back=eye.clone().add(V(0,.75,4));
 const camera=district.camera(eye,back);
 assert(camera.toArray().every(Number.isFinite));
 if(key==='lobby'){
   assert(!loaded['Marina-Bay-Sands'].visible);
   step(21.75);step(0,-10.5);
   assert.equal(district.link(visitor.foot)?.destination,'room');
   assert.equal(district.name(visitor.foot),'Guest lifts')
 }else if(key==='apple'){
   assert(!loaded['Apple-Marina-Bay-Sands'].visible);
   step(13.4);step(0,-3);step(9.1);step(0,3);
   assert.equal(district.link(visitor.foot),null);
   assert.match(district.name(visitor.foot),/Escalators/)
 }else if(key==='lv'){
   assert(!loaded['North-Crystal-Pavilion'].visible);
   step(16.8);step(0,-3.5);step(13);
   assert(visitor.foot.y>a.y+4.6)
 }else if(key==='gallery'){
   assert(!loaded.Shoppes.visible);
   step(17.2);
   assert.equal(district.link(visitor.foot)?.destination,'lobby')
 }else{
   step(1.2);assert(district.name(visitor.foot));assert(a.distanceTo(visitor.foot)>.99)
 }
 district.exit();
 assert(!district.active);
 assert(Object.values(loaded).every(o=>o.visible))
}
assert(!isRetail('toString'));
assert.equal(onQuay(V(-284,4.5,83)).destination,'apple');
assert.equal(onQuay(V(9,2,180)).destination,'lobby');
// Sample the real visitor's velocity smoothing and world/local transforms.
// There must be no placement or jump at a waterline or underground seam.
for(const key of ['apple','lv']){
 for(const dt of [.016,.05]){
   district.enter(visitor,key);
   const foot=visitor.foot,top=foot.y,velocity=V();
   const guide=district.guide(foot,district.next(foot));
   assert(guide);
   for(let i=0;i<5000;i++){
     const instruction=guide.steer(foot,dt);
     if(!instruction)break;
     const before=foot.clone();
     velocity.lerp(instruction.velocity,1-Math.exp(-16*dt));
     district.move(foot,velocity.clone().multiplyScalar(dt));
     assert(foot.distanceTo(before)<=dt*4.25);
     assert.equal(district.link(foot),null);
     assert.equal(visitor.foot,foot)
   }
   assert(!guide.blocked);
   assert(Math.abs(top-foot.y-10)<.01);
   assert.match(district.name(foot),/Canal/);
   district.update(dt,foot,.5);assert(!sea.visible);
   district.exit();assert(sea.visible);assert.equal(sea.position.y,0)
 }
}
console.log('PASS ten entrances, world-space crossings, guest lift and pavilion-to-mall walks at two frame rates');
