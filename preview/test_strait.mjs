import assert from 'node:assert/strict';
import * as T from 'three';
import {createRoadstead,ships} from './roadstead.js';
import {coastMask} from './seacoast.js';
import {straitHotel} from './straithotel.js';
import {createSailing} from './sailing.js';
const scene=new T.Scene(),coast=coastMask(),map=coast.image;
const update=createRoadstead(scene,{material:{uniforms:{coast:{value:coast}}}});
const fleet=scene.children[0],lights=fleet.children[0];
assert(!fleet.visible);update(true,1,0,1);assert(fleet.visible&&!lights.visible);
update(true,0,1,2);assert(lights.visible&&lights.material.opacity>0);
update(false,0,1,3);assert(!fleet.visible);
assert.equal(lights.geometry.attributes.position.count,ships.length*6);
const pos=fleet.geometry.attributes.position;
let minClear=1e6,minGap=1e6;
function check(x,z){
 const k=2*(map.width*Math.floor((5400+z)*map.width/10800)+Math.floor((5400+x)*map.width/10800));
 assert(map.data[k]===255&&map.data[k+1]>=204,'Land near '+x+' '+z);
 const d=Math.hypot(Math.max(-1665-x,x-2465,0),Math.max(-1265-z,z-1265,0));
 minClear=Math.min(minClear,d);assert(d>180)
}
for(let i=0;i<pos.count;i++)check(pos.getX(i),pos.getZ(i));
for(const [x,z,len,yaw] of ships){
 const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 for(let u=-len*.51;u<=len*.51;u+=2)for(let v=-len*.1;v<=len*.1;v+=2)check(x+c*u-s*v,z+s*u+c*v);
 for(const [qx,qz,l] of ships){
   if(qx===x&&qz===z)continue;
   minGap=Math.min(minGap,Math.hypot(qx-x,qz-z)-.52*(len+l))
 }
}
assert(minGap>0);console.log({ships:ships.length,triangles:pos.count/3,vertices:pos.count,minClear,minGap})

const hotel=straitHotel(scene);
const sands=scene.getObjectByName('Sands from the Strait');
hotel(true,1);assert(sands.visible);
assert(sands.geometry.getAttribute('lit').array.some(x=>x>.9));
const bounds=new T.Box3().setFromObject(sands);
assert(bounds.max.y>194&&bounds.max.y<207&&bounds.min.y===1.5);
hotel(false,0);assert(!sands.visible);

const cam=new T.PerspectiveCamera(55,16/9,.054,12000);
let held,free=false;
const visitor={foot:new T.Vector3(),frame:new T.Group(),focus:new T.PointLight(),shadow:new T.Group(),
 place(){},update(){},helm({grip}){held=grip.clone()},releaseHelm(){free=true}};
const sailing=createSailing(scene,cam,visitor);
const tick=(k='',n=1)=>{for(let i=0;i<n;i++)sailing.update(.1,new Set([k]),0,i*.1)};
sailing.enter();tick();
const kite=scene.getObjectByName('Asymmetric spinnaker');
assert(kite.visible);
const p=kite.geometry.attributes.position;
assert(p.array.every(Number.isFinite));
assert.equal(p.getY(0).toFixed(2),'11.76');
assert.equal(p.getZ(p.count-37).toFixed(2),'-5.08');
sailing.toggleHelm();tick('KeyD',6);
assert(scene.getObjectByName("Rudder port").rotation.y>0);
assert(sailing.close&&visitor.frame.visible&&cam.position.distanceTo(visitor.foot)<4);
const grip=scene.getObjectByName('Tiller extension').getWorldPosition(new T.Vector3());
assert(Math.abs(grip.distanceTo(held)-.026)<1e-5);
sailing.toggleView();tick();assert(!sailing.close&&sailing.first&&!visitor.frame.visible);
tick('KeyS',65);assert(!kite.visible);
sailing.exit();assert(free&&!sailing.active);sailing.enter();tick();
assert(kite.visible&&!sailing.close&&!sailing.first);
console.log('Checked offshore hotel, sail trim, hand control, camera switching and reset.');

sailing.toggleWaterline();tick();
assert(sailing.low&&!sailing.close&&cam.position.y>=.81&&cam.position.y<1.75);
sailing.toggleHelm();tick();
assert(!sailing.low&&sailing.close);
sailing.toggleView();tick();
assert(!sailing.low&&!sailing.close&&sailing.first);
sailing.exit();
console.log('Waterline view, close helm and deck toggles passed.');
