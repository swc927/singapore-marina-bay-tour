import assert from 'node:assert/strict';
import * as T from 'three';
import {createMotorYacht} from './yacht.js';
import {destinations,label} from './yachtwalk.js';
import {visitorGround} from './guestfloor.js';
import {coastMask} from './seacoast.js';

const V=(...v)=>new T.Vector3(...v);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(),velocity=V();
const uniforms={coast:{value:coastMask()},motor:{value:0},drive:{value:-1},hull:{value:new T.Vector4()}};
scene.add(new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({uniforms})));
let boat,t=0;
const ground=visitorGround(()=>null,()=>null,()=>boat);
const visitor={
 foot:V(),frame:new T.Group(),shadow:new T.Group(),focus:new T.PointLight(),first:false,
 place(point){this.foot.copy(point);this.first=false;velocity.setScalar(0)},
 switchView(){this.first=!this.first},
 update(dt,keys,night,guide){
   // Match the pedestrian smoothing in visitor.js, without loading the rig in Node.
   velocity.lerp(guide?guide.velocity:V(),1-Math.exp(-16*dt));
   if(velocity.length()<.012)velocity.setScalar(0);
   ground.move(this.foot,velocity.clone().multiplyScalar(dt),false);
   this.frame.position.copy(this.foot);cam.position.copy(this.foot);cam.position.y+=1.61;
   cam.quaternion.identity()
 }
};
boat=createMotorYacht(scene,cam,visitor,()=>{});
const body=scene.getObjectByName('Grande 27M · five-cabin study');
const bounds=new T.Box3().setFromObject(body).getSize(V());
assert(Math.abs(bounds.z-26.78)<.20&&Math.abs(bounds.x-6.59)<.20);
assert(body.children.length<90);
let triangles=0;
body.traverse(o=>{
 if(!o.isMesh)return;
 assert(o.geometry.attributes.position.array.every(Number.isFinite));
 triangles+=o.geometry.attributes.position.count/3
});
assert(triangles<300000);
const tick=(dt,key='',night=0)=>{
 boat.update(dt,new Set(key?[key]:[]),night,t+=dt);
 assert(cam.position.toArray().every(Number.isFinite));
 assert(visitor.foot.distanceTo(boat.local.clone().applyQuaternion(body.quaternion).add(boat.position))<.0001);
 assert(visitor.frame.position.distanceTo(visitor.foot)<.0001);
};
// Check every directed pair, including both approaches to each stair.
let routes=0;
for(const [a,src] of Object.entries(destinations))for(const [b,dst] of Object.entries(destinations)){
 if(a===b)continue;
 const p=V(...src.slice(1,4)),path=boat.plan.route(p,dst);
 assert(path,a+' cannot reach '+b);
 for(const q of path){
   boat.plan.move(p,q.clone().sub(p));
   assert(p.distanceTo(q)<.002,'Clearance from '+a+' to '+b);
 }
 routes++
}
assert.equal(routes,182);
let visits=0;
for(const dt of [.1,.12,.0333]){
 boat.enter();assert.equal(uniforms.motor.value,1);tick(dt);
 const ids=Object.keys(destinations);
 if(dt===.12)ids.reverse();
 for(const id of ids){
   const dst=V(...destinations[id].slice(1,4));
   assert(boat.walkTo(id),'No route to '+id);
   let n=0;
   while(boat.guiding&&n++<45/dt){
     const last=boat.local.clone();tick(dt,'',id==='owner'?1:0);
     assert(last.distanceTo(boat.local)<.23,'Walk skipped a step');
   }
   assert(!boat.guiding&&boat.local.distanceTo(dst)<.23,'Missed '+id);
   assert.equal(label(boat.local),destinations[id][0]);
   visits++
 }
}
boat.enter();tick(.1);assert(boat.walkTo('owner'));tick(.1);tick(.1,'KeyD');
assert(!boat.guiding);assert(boat.walking);
boat.toggleView();assert(!boat.first);
boat.toggleHelm();assert(!boat.walking);
for(let i=0;i<90;i++)tick(.1,'KeyW');
assert(/27\.\d kn|28\.0 kn/.test(boat.status));
const old=boat.status;
for(let i=0;i<10;i++)tick(.1,'KeyA');
assert.notEqual(old.split('°')[0],boat.status.split('°')[0]);
for(let i=0;i<90;i++)tick(.1,'KeyS');
assert(boat.status.endsWith('0.0 kn'));
boat.toggleWaterline();tick(.1);assert(boat.low&&cam.position.y>.6);
boat.exit();assert(!boat.active&&uniforms.motor.value===0&&uniforms.drive.value===-1);
assert(visitor.frame.quaternion.equals(new T.Quaternion()));
console.log('Grande 27M',routes,'pairs,',visits,'continuous routes, speed, steering, stop, camera and exit passed.',triangles,'triangles',body.children.length,'batches');
