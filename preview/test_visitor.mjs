// CPU tests of rig, movement and camera. Run after fetching the MIT visitor.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createVisitor} from './visitor.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
globalThis.self=globalThis;
// Pixel decoding is exercised separately in a real browser.
globalThis.createImageBitmap=async()=>({width:1024,height:1024});
globalThis.ProgressEvent=class{constructor(type,info){Object.assign(this,info)}};
const raw=fs.readFileSync('.cache/visitor/Visitor.glb');
const g=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'');
let bones=0;
g.scene.traverse(o=>{if(o.isBone)bones++});
assert.equal(bones,80);
assert.deepEqual(g.animations.map(a=>a.name),['Idle','Walk','Wave']);
const scene=new T.Scene(),cam=new T.PerspectiveCamera();
const terrain={
  move:(p,d)=>{p.add(d);p.y=Math.max(0,p.y);return p.y===0},
  land:p=>p.x<10,surface:()=>0,camera:(a,b)=>b
};
const msgs=[];
const outfit=g.scene.getObjectByName('Outfit_original'),hair=g.scene.getObjectByName('Hair');
const triangles=outfit.geometry.index.count/3,rest=hair.geometry.attributes.position.array.slice();
const v=createVisitor(scene,g,cam,terrain,m=>msgs.push(m));
const scan=await v.textileReady;
assert.equal(scan,Number.isInteger(outfit.userData.textileNormal));
if(scan){
 const map=await g.parser.getDependency('texture',outfit.userData.textileNormal);
 assert(map.isTexture&&map.wrapS===T.RepeatWrapping&&map.wrapT===T.RepeatWrapping);
}
assert(outfit.material.isMeshPhysicalMaterial&&hair.material.isMeshPhysicalMaterial);
assert.equal(outfit.geometry.index.count/3,triangles*4);
const cloth=outfit.geometry.attributes;
for(const attr of Object.values(cloth))assert(attr.array.every(Number.isFinite));
for(let i=0;i<cloth.skinWeight.count;i++){
 let sum=0;
 for(let j=0;j<4;j++){
   assert(cloth.skinIndex.getComponent(i,j)<bones);
   sum+=cloth.skinWeight.getComponent(i,j);
 }
 assert(Math.abs(sum-1)<.00002);
}
const keys=new Set();
const tick=(n)=>{
 for(let i=0;i<n;i++){
   v.update(1/60,keys,0);
   scene.updateMatrixWorld(true);
   assert.ok(cam.position.toArray().every(Number.isFinite));
   const head=g.scene.getObjectByName('mixamorigHead').getWorldPosition(new T.Vector3());
   assert.ok(head.distanceTo(v.foot)<2.05);
   assert.ok(head.y-v.foot.y>1.1);
 }
};
v.place(new T.Vector3(),0);
tick(100);
assert.equal(v.foot.length(),0);
assert(v.shadow.visible);
const contact=v.shadow.material.uniforms;
const tip=contact.leftToe.value.clone();
for(const joint of [contact.left,contact.leftToe,contact.right,contact.rightToe])
 assert(joint.value.toArray().every(Number.isFinite));
keys.add('KeyW');tick(180);
assert.ok(v.foot.z>3.9&&v.foot.z<4.2);
assert(tip.distanceTo(contact.leftToe.value)>.05);
v.toggleFlight();tick(110);
assert.ok(v.flying&&v.foot.y>1&&!v.shadow.visible);
const moving=hair.geometry.attributes.position.array;
let displacement=0;
for(let i=0;i<rest.length;i+=3){
 if(rest[i+1]>1.63)assert.equal(moving[i+2],rest[i+2]);
 displacement=Math.max(displacement,rest[i+2]-moving[i+2])
}
assert(displacement>.028&&displacement<.13);
keys.add('KeyE');tick(60);
assert.ok(v.foot.y>8);
keys.clear();v.toggleFlight();tick(220);
assert.ok(!v.flying&&v.foot.y===0);
v.switchView();tick(1);assert.ok(!v.frame.visible);
v.switchView();v.wave();tick(340);assert.ok(v.frame.visible);
v.place(new T.Vector3(20,24,10),0,true);v.toggleFlight();tick(40);
assert.ok(v.flying&&msgs.length===1);
console.log('Visitor checks passed. 80 bones, 3 clips, walking, flight, camera switch, landing and obstruction.');
console.log('Visitor material checks passed.',outfit.geometry.index.count/3,'outfit triangles, normalized weights, contact shadows, anchored hair. Measured textile loaded:',scan);
