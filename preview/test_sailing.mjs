import assert from 'node:assert/strict';
import * as T from 'three';
import {coastMask} from './seacoast.js';
import {createSailing,swellAt} from './sailing.js';

const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,16/9,.054,12000);
const chart=coastMask();
const water=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({uniforms:{coast:{value:chart},gust:{value:1}}}));
scene.add(water);
const visitor={frame:new T.Group(),foot:new T.Vector3(),focus:new T.PointLight(),shadow:new T.Group(),
 place(p){this.foot.copy(p)},update(){this.frame.position.copy(this.foot)}};
scene.add(visitor.frame);
const sail=createSailing(scene,cam,visitor);
let t=0;
function tick(code,n=1,night=0){
 const keys=new Set(code?[code]:[]);
 for(let i=0;i<n;i++){
   sail.update(.1,keys,night,t+=.1);
   const {x,z}=sail.position;
   const k=2*(512*Math.floor((z+5400)*512/10800)+Math.floor((x+5400)*512/10800));
   assert.equal(chart.image.data[k],255);assert(chart.image.data[k+1]>=204);
   assert(cam.position.y>1&&cam.quaternion.toArray().every(Number.isFinite));
   assert(Math.abs(sail.position.y-swellAt(x,z,t))<.4)
 }
}
assert(!sail.active);
sail.enter();tick();
assert(sail.active&&!sail.first&&visitor.frame.visible);
assert.equal(Math.round(sail.heading),325);
const start=sail.position.clone();
const boat=scene.getObjectByName('Singapore Strait | day sailer');
assert(boat);
boat.traverse(o=>{
 if(o.isMesh)for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite))
});
const box=new T.Box3().setFromObject(boat);
assert(box.max.y>11&&box.min.y<0);
tick('KeyW',50);assert(sail.position.distanceTo(start)>18);
tick('KeyS',65);assert.match(sail.status,/0\.0 kn/);
const prev=sail.heading;
tick('KeyA',8);assert(sail.heading<prev-8);
tick('KeyD',14);assert(sail.heading>prev);
sail.toggleView();tick('',2,1);assert(sail.first&&!visitor.frame.visible);
assert(cam.position.distanceTo(visitor.foot)<1.75);
const dir=cam.getWorldDirection(new T.Vector3());
sail.look(340,54);tick('',1,1);
assert(dir.angleTo(cam.getWorldDirection(new T.Vector3()))>1);
sail.toggleView();sail.distance(-135);tick('ArrowUp',15);
assert(visitor.frame.visible&&cam.position.distanceTo(sail.position)>9);
sail.exit();assert(!visitor.frame.visible&&!sail.active&&!boat.parent.visible);
assert(visitor.frame.quaternion.angleTo(new T.Quaternion())<1e-6);
sail.enter();water.material.uniforms.gust.value=1.58;tick('KeyW',1560);
assert.match(sail.status,/Turn back/);assert(sail.position.distanceTo(start)>600);
const stop=sail.position.clone();
tick('',50);assert(Math.hypot(sail.position.x-stop.x,sail.position.z-stop.z)<.01);
tick('ArrowLeft',58);tick('',65);
assert.doesNotMatch(sail.status,/Turn back/);
assert(sail.position.distanceTo(stop)>8);
sail.exit();
assert.equal(visitor.focus.intensity,0);
console.log('Sailing passed. Course, speed, tacking, offshore boundary, recovery, waves, cameras and character reset checked.');

// Timed speed and wake checks use the original heading in a steady breeze.
water.material.uniforms.gust.value=1;
sail.enter();tick('KeyW',60);
const knots=()=>parseFloat(sail.status.split('·').pop());
const cruise=knots();assert(cruise>12&&cruise<17);
water.material.uniforms.gust.value=1.58;tick('KeyW',45);
const fast=knots();assert(fast>cruise+1&&fast<20);
const track=scene.getObjectByName('Keel track and bow waves').geometry;
const centre=i=>new T.Vector3().fromBufferAttribute(track.attributes.position,i*21+10);
const ahead=centre(0).sub(centre(21)).setY(0).normalize();
tick('KeyA',17);
const newBow=centre(0).sub(centre(21)).setY(0).normalize();
const oldWater=centre(78).sub(centre(108)).setY(0).normalize();
assert(newBow.angleTo(ahead)>.45&&oldWater.angleTo(ahead)<.04,'foam should retain the previous course');
const rudder=boat.getObjectByName('Rudder port');
assert(Math.abs(rudder.rotation.y)>.1);
assert.equal(rudder.rotation.y,boat.getObjectByName('Rudder starboard').rotation.y);
tick('KeyS',138,1);
assert.equal(knots(),0);
assert.equal(scene.getObjectByName('Bow spray').visible,false);
for(let i=0;i<track.attributes.track.count;i++)assert(track.attributes.track.getZ(i)<.001);
sail.exit();
console.log('Straight course',cruise,'kn, Breeze',fast,'kn. Turn history, rudders, spray and foam decay passed.');
