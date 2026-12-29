import {strict as assert} from 'node:assert';
import {Vector3} from 'three';
import {createRetailApple,applePath} from './retailapple.js';

const store=createRetailApple(),v=(x,z,y=0)=>new Vector3(x,y,z);
let triangles=0,meshes=0;
store.group.traverse(m=>{
 if(!m.isMesh)return;
 meshes++;
 const g=m.geometry;
 for(const attr of Object.values(g.attributes)){
   assert(attr.array.every(Number.isFinite));
   assert.equal(attr.count,g.attributes.position.count)
 }
 if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count));
 if(m.instanceMatrix)assert(m.instanceMatrix.array.every(Number.isFinite));
 triangles+=(g.index?.count||g.attributes.position.count)/3*(m.count||1)
});
assert(meshes<=48&&triangles<130000);
assert.equal(store.yaw,Math.PI);
assert(store.nearExit(store.spawn));
assert(!store.nearMall(store.spawn));
const doors=store.group.children.filter(o=>o.isGroup);
assert.equal(doors.length,2);
store.update(1,v(0,17),0);
assert(doors.every(o=>Math.abs(o.position.x)>1.81));
assert(store.move(store.spawn,v(9,19.4)).x<1.6);
const inside=store.move(store.spawn,v(0,6));
assert(inside.distanceTo(v(0,6))<1e-5);
store.update(1,inside,1);
assert(doors.every(o=>Math.abs(o.position.x)<.01));
assert(!store.nearExit(inside));
assert(store.move(inside,v(0,-6)).z>5.5);
assert(store.move(v(-3,6),v(-3,8)).z<7,"display table");
for(const sign of [-1,1]){
 const x=-3;
 let p=inside;
 for(const point of [v(x,6),v(x,-3.1),v(0,-3.1)]){
   p=store.move(p,point);
   assert(p.distanceTo(point)<1e-5,'walk around escalator')
 }
 assert(store.nearMall(p));
 assert(store.move(p,v(0,7)).z< -2.55,'glass guard');
 assert(store.move(p,v(0,-11)).z> -3.6,'Forum bench');
 const aisle=store.move(p,v(4*sign,-3.1));
 const seats=store.move(aisle,v(4*sign,-9.26));
 const forum=store.move(seats,v(0,-9.26));
 assert.match(store.label(forum),/Forum/);
 assert(forum.distanceTo(v(0,-9.26))<1e-4);
 assert(store.move(forum,v(0,-20)).z> -11.5,'screen');
 assert(store.camera(v(0,-9,1.6),v(0,-15,1.7)).z> -11.6,'camera stops at wall')
}
assert(store.camera(v(0,19,1.2),v(10,19,1.3)).x<1.8);
assert(store.move(inside,v(0,25)).z<23.54);
console.log('Apple · entrance, aisles, escalators, Forum, glass and camera passed',{triangles,meshes});

const connected=createRetailApple({connected:true});
const bridge=v(0,23.53);
for(const sign of [1,-1]){
 const path=applePath.map(([x,y,z])=>v(x===-3?x:x*sign,z,y));
 // Both lanes use the same approach on the side opposite the lift.
 let p=connected.move(connected.spawn,bridge);
 assert(p.distanceTo(bridge)<1e-6);
 for(const q of [...path,...path.slice().reverse(),bridge]){
   const target=q.clone(),distance=q.distanceTo(p);
   const n=Math.max(1,Math.ceil(distance/.135));
   const delta=q.clone().sub(p).divideScalar(n);
   for(let j=0;j<n;j++){
     const d=connected.move(p,p.clone().add(delta));
     assert(d.distanceTo(p)<=.136,'no jumps');
     p=d
   }
   assert(p.distanceTo(target)<1e-6,'route blocked at '+p.toArray()+' en route to '+target.toArray())
 }
}
const descent=connected.move(v(.817,-3.1),v(.817,6));
assert.match(connected.label(descent),/Escalators/);
assert(descent.y< -4);
assert(connected.move(descent,v(-2,6)).x>0,'centre handrail');
assert(connected.move(descent,v(2,6)).x<1.46,'outer handrail');
assert(connected.move(v(-3,1),v(0,1)).x< -1.7,'upper balustrade');
assert(connected.move(v(0,20,-10),v(0,61,-10)).z<22,'product table');
assert(!connected.nearExit(v(0,19,-10)));
assert.match(connected.label(v(1.45,24,-10)),/Mac/);
assert.match(connected.label(v(-2.88,24,-10)),/Accessories/);
assert(connected.camera(v(1.5,24,-8.4),v(5,24,-8.4)).x<3.34,'Avenue wall');
assert(connected.camera(v(1.5,24,-8.4),v(1.5,24,-4)).y< -6.7,'Avenue ceiling');
assert(connected.move(v(0,59,-10),v(0,70,-10)).z<=61.000001);
console.log('Apple · continuous walk from bridge to B2 and back on both lanes, level separation, camera and displays passed');
