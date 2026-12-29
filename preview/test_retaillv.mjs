import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {createRetailLV,lvPath} from './retaillv.js';

const shop=createRetailLV(),bridge=shop.spawn;
const walk=(a,x,z)=>shop.move(a,new Vector3(x,a.y,z));
const close=(a,b,err=.001)=>assert.ok(Math.abs(a-b)<err,[a,b].join(' vs '));
const V=(x,y,z)=>new Vector3(x,y,z);
assert.equal(shop.yaw,Math.PI);
assert.ok(shop.nearExit(bridge));
const doors=shop.group.children.filter(g=>g.isGroup);
assert.equal(doors.length,2);
shop.update(1,V(0,0,17),0);
for(const door of doors)assert.ok(Math.abs(door.position.x)>2.56);
shop.update(1,bridge,1);
for(const door of doors)assert.ok(Math.abs(door.position.x)<1);
assert.ok(walk(bridge,8,21).x<2.3);
assert.ok(walk(bridge,0,42).z<29);
const entry=walk(bridge,0,10.08);
close(entry.z,10.08);
assert.equal(shop.label(entry),'Leather goods');
assert.ok(!shop.nearExit(entry));
for(const s of [-1,1]){
 const stop=walk(entry,s*10,entry.z);
 assert.ok(Math.abs(stop.x)>2&&Math.abs(stop.x)<2.65);
 const eye=V(0,1.12,10.08);
 assert.ok(Math.abs(shop.camera(eye,V(s*5,eye.y,eye.z)).x)<2.64)
}
const pass=walk(entry,0,5),approach=walk(pass,-3.5,5);
close(approach.x,-3.5);
const mid=walk(approach,-3.5,-1.5);
close(mid.y,2.45);assert.equal(shop.label(mid),'Mezzanine stairs');
for(const s of [-1,1])assert.ok(Math.abs(walk(mid,-3.5+s*7,mid.z).x+3.5)<1.31);
const top=walk(mid,-3.5,-9);
close(top.y,4.9);assert.equal(shop.label(top),'Travel Room');
const gallery=walk(top,0,-9);
close(gallery.x,0);close(gallery.y,4.9);
const stop=walk(gallery,0,1);
assert.ok(stop.z < -6);close(stop.y,4.9);
const down=walk(walk(gallery,-3.5,-9),-3.5,5);
close(down.z,5);close(down.y,0);
assert.ok(shop.nearExit(walk(walk(down,0,5),0,22)));
const below=walk(pass,0,-9);
close(below.y,0);close(below.z,-9);
let triangles=0,draws=0;
shop.group.traverse(o=>{
 if(!o.isMesh)return;
 draws++;
 if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
 triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*o.count
});
assert.ok(draws<42&&triangles>50000&&triangles<215000);
console.log('Island Maison bridge, cases, stairs, gallery and return passed',draws,'meshes',triangles,'triangles')

const linked=createRetailLV({connected:true});
function trip(from,points){
 const a=from.clone();
 for(const coords of points){
   const target=V(...coords),start=a.clone();
   const frames=Math.max(1,Math.ceil(a.distanceTo(target)/.11));
   for(let j=1;j<=frames;j++){
     const q=new Vector3().lerpVectors(start,target,j/frames);
     const next=linked.move(a,V(q.x,a.y,q.z));
     assert.ok(next.distanceTo(a)<.125,'No discontinuous change in position');
     a.copy(next)
   }
   close(a.distanceTo(target),0)
 }
 return a
}
const exit=trip(linked.spawn,lvPath.slice(1));
assert.equal(linked.label(exit),'Island Maison · Bookstore');
assert.equal(linked.nearExit(exit),false);
trip(exit,lvPath.slice(0,-1).reverse().concat([[0,0,29]]));
const belt=V(7.4,-5,13.175);
assert.equal(linked.label(belt),'Island Maison · Travelator');
for(const s of [-1,1]){
 assert.ok(Math.abs(linked.move(belt,V(7.4+5*s,-5,13)).x-7.4)<1.3);
 assert.ok(Math.abs(linked.camera(V(7.4,-3.8,13),V(7.4+4*s,-3.8,13)).x-7.4)<1.42)
}
const side=[[-4.34,-10,39],[-4.34,-10,42]];
for(let i=1;i<=128;i++){
 const a=Math.PI*i/64;
 side.push([-5.92+1.58*Math.cos(a),-10+5*i/128,42+1.58*Math.sin(a)])
}
side.push([0,-5,42]);
const salon=trip(V(0,-10,39),side);
assert.equal(linked.label(salon),'Watches & jewellery');
trip(salon,side.slice(0,-1).reverse().concat([[0,-10,39]]));
console.log('Island Maison travelator, art passage, bookstore, spiral stair and B2 round trip passed')
