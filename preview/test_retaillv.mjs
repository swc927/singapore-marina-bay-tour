import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {createRetailLV} from './retaillv.js';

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
