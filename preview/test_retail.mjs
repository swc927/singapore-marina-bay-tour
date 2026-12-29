import assert from 'node:assert/strict';
import * as T from 'three';
import {retailDistrict,isRetail,routes,onQuay} from './retail.js';

const V=(...a)=>new T.Vector3(...a);
const scene=new T.Scene(),loaded={};
for(const name of ['North-Crystal-Pavilion','Apple-Marina-Bay-Sands','Marina-Bay-Sands','Shoppes']){
 loaded[name]=new T.Group();scene.add(loaded[name])
}
const district=retailDistrict(scene,loaded);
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
   assert.equal(district.link(visitor.foot)?.destination,'canal')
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
console.log('PASS 8 indoor and waterfront routes, world-space crossings, guest lift, Apple landing and upper LV gallery');
