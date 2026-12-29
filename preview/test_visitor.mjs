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
const v=createVisitor(scene,g,cam,terrain,m=>msgs.push(m));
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
keys.add('KeyW');tick(180);
assert.ok(v.foot.z>3.9&&v.foot.z<4.2);
v.toggleFlight();tick(110);
assert.ok(v.flying&&v.foot.y>1);
keys.add('KeyE');tick(60);
assert.ok(v.foot.y>8);
keys.clear();v.toggleFlight();tick(220);
assert.ok(!v.flying&&v.foot.y===0);
v.switchView();tick(1);assert.ok(!v.frame.visible);
v.switchView();v.wave();tick(340);assert.ok(v.frame.visible);
v.place(new T.Vector3(20,24,10),0,true);v.toggleFlight();tick(40);
assert.ok(v.flying&&msgs.length===1);
console.log('Visitor checks passed. 80 bones, 3 clips, walking, flight, camera switch, landing and obstruction.');
