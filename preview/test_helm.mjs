// Run with node preview/test_helm.mjs after fetching the MIT visitor.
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
const outfit=g.scene.getObjectByName('Outfit_original');
const j=name=>g.scene.getObjectByName('mixamorig'+name);
const pos=name=>j(name).getWorldPosition(new T.Vector3());
const start=new T.Vector3(1500,.2,800),faceBow=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
const station=new T.Vector3(.43,.527,2.99),q=new T.Quaternion();
v.place(start,Math.PI);
const errors={};
let minSole=1,maxSole=-1,count=0,rest,collar;
for(const turn of [-.86,-.43,0,.43,.86])for(const pitch of [-.19,-.06,0,.08,.19])for(const heel of [-.45,-.2,0,.17,.48]){
 q.setFromEuler(new T.Euler(pitch,turn+.74,heel,'YXZ'));
 v.foot.copy(station).applyQuaternion(q).add(start);
 v.frame.quaternion.identity();
 v.update(.12,new Set(),0);
 if(collar)assert.equal(collar.visible,false);
 v.frame.quaternion.copy(q).multiply(faceBow);
 rest=['LeftHandIndex2','RightLeg','Spine','Head','LeftHand'].map(n=>[j(n),j(n).quaternion.clone()]);
 const grip=new T.Vector3(.21-.085*turn,1.515,2.66-.021*turn).applyQuaternion(q).add(start);
 v.helm({dt:.12,t:++count*.12,turn,grip,heel,pitch});
 scene.updateMatrixWorld(true);
 collar??=g.scene.getObjectByName('Sailing | flotation collar');
 assert.ok(collar.visible);
 for(const [joint,original] of rest)assert.ok(joint.quaternion.angleTo(original)>.001,joint.name);
 const err=(name,value,expected)=>{errors[name]=Math.max(errors[name]??0,value.distanceTo(expected))};
 const inv=q.clone().invert(),boat=vec=>vec.sub(start).applyQuaternion(inv);
 const palm=new T.Vector3(.094,.031,.012).applyQuaternion(j('LeftHand').getWorldQuaternion(new T.Quaternion()));
 err('grip',pos('LeftHand').add(palm),grip);
 err('left',boat(pos('LeftFoot')),new T.Vector3(.264,.630,2.94));
 err('right',boat(pos('RightFoot')),new T.Vector3(.613,.629,3.133));

 // Skin the actual shoes to detect floating or dipping into the deck.
 const p=new T.Vector3(),soles=[2,2];
 outfit.skeleton.update();
 for(let i=0;i<outfit.geometry.attributes.position.count;i++){
    if(outfit.geometry.attributes.position.getY(i)>.145)continue;
    boat(outfit.getVertexPosition(i,p).applyMatrix4(outfit.matrixWorld));
    const k=Number(p.x>.43);
    soles[k]=Math.min(soles[k],p.y)
 }
 minSole=Math.min(minSole,...soles);maxSole=Math.max(maxSole,...soles)
}
assert.ok(Object.values(errors).every(e=>e<1e-5),JSON.stringify(errors));
assert.ok(Math.abs(minSole-.522)<.005&&Math.abs(maxSole-.522)<.005,[minSole,maxSole].join());
v.releaseHelm();
for(const [joint,original] of rest)assert.ok(joint.quaternion.equals(original),joint.name);
assert.equal(collar.visible,false);
v.place(new T.Vector3(0,0,0),0);
v.update(.016,new Set(['KeyW']),0);
assert.equal(collar.visible,false);
console.log({count,errors,minSole,maxSole});
