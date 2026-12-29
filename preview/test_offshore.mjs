import assert from 'node:assert/strict';
import * as T from 'three';
import {createOffshore} from './offshore.js';

const scene=new T.Scene();
const update=createOffshore(scene);
const meshes=()=>{
  const list=[];
  scene.traverseVisible(o=>{if(o.isMesh)list.push(o)});
  return list;
};
update(false,1,0,false);
assert.equal(meshes().length,0);
update(true,1,0,false);
const full=meshes();
assert.equal(full.length,5);
let triangles=0;
for(const mesh of full){
  const g=mesh.geometry;
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),mesh.name);
  if(mesh.isInstancedMesh){
    assert(mesh.instanceMatrix.array.every(Number.isFinite));
    assert(mesh.instanceColor.array.every(Number.isFinite));
  }
  triangles+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1);
}
assert(triangles<70000);
const garden=new T.Box3().setFromObject(full.find(o=>o.name.startsWith('Flower Dome')));
assert(garden.min.x<380&&garden.max.x>720);
assert(garden.max.y>59&&garden.max.y<62);
const lights=full.find(o=>o.name.startsWith('Marina Barrage')&&o.material.isMeshBasicMaterial);
const bounds=new T.Box3().setFromObject(lights);
assert(bounds.min.x<1140&&bounds.max.x>1520&&bounds.max.z>475);
const day=lights.material.color.r;
update(true,0,1,true);
assert(lights.material.color.r>day);
assert.equal(meshes().length,3);
assert(!meshes().some(o=>o.name.startsWith('Flower Dome')));
update(false,0,1,true);
assert.equal(meshes().length,0);
update(true,1,0,false);
assert(meshes().every((m,i)=>m===full[i]));
assert.equal(lights.material.color.r,day);
console.log('Offshore scenery checks passed.',{triangles,draws:full.length});
