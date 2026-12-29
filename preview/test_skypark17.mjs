import assert from 'node:assert/strict';
import * as T from 'three';
import {finishSands} from './sandsfinish.js';
import {installSkyPark} from './skypark17.js';
import {installPool} from './poolwater.js';

const scene=new T.Scene(),hotel=new T.Group();
hotel.position.y=1.5;scene.add(hotel);
const photos=Object.fromEntries(['01','02','06','49','51','52','54','55','58','MBS','MBSnight'].map(k=>[k,new T.Texture()]));
const resources=Object.fromEntries(['fern_02_diff','fern_02_alpha','palm_bark_diff','japanese_cedar_planks_diff'].map(k=>[k+'_1k.jpg',new T.Texture()]));
const update=finishSands(hotel,photos,resources);
const find=name=>hotel.getObjectByName('SkyPark | '+name);
const water=find('infinity pool').geometry,deck=find('terrace').geometry;
const bearing=hotel.getObjectByName('MBS | inclined circular supports').geometry;
const original=bearing.attributes.position.array.slice();
const terrace=deck.attributes.position.array.slice(),pool=water.attributes.position.array.slice();
console.time('install roof detail');
const light=installSkyPark(scene,hotel,resources);
console.timeEnd('install roof detail');
const detail=find('outer cladding and roof details');
assert.deepEqual(original,bearing.attributes.position.array);
assert.deepEqual(terrace,deck.attributes.position.array);
assert.deepEqual(pool,water.attributes.position.array);
assert.equal(find('terrace').userData.walkable,true);
assert.equal(find('infinity pool').userData.noCollision,false);
let triangles=0;
for(const mesh of detail.children){
  const geo=mesh.geometry;
  assert(mesh.userData.noCollision);
  assert(geo.index.count>0);
  for(const attr of Object.values(geo.attributes)){
    assert.equal(attr.count,geo.attributes.position.count,mesh.name);
    assert(attr.array.every(Number.isFinite),mesh.name)
  }
  assert(geo.index.array.every(i=>i>=0&&i<geo.attributes.position.count),mesh.name);
  if(mesh.isInstancedMesh)assert(mesh.instanceMatrix.array.every(Number.isFinite));
  const source=mesh.isInstancedMesh?mesh:geo;source.computeBoundingBox();
  assert(source.boundingBox.min.y>181&&source.boundingBox.max.y<206,mesh.name);
  triangles+=geo.index.count/3*(mesh.count||1);
  console.log(mesh.name,geo.index.count/3,mesh.count||1)
}
const plates=find('folded aluminium faces');
const count=plates.geometry.index.count/3;
assert(count>9000&&count<10800);
assert(!find('triangular seams').visible);
assert(!find('palms and foliage').visible);
const rim=find('sill fixings').geometry.attributes.position;
let high=0,cables=0;
for(let i=0;i<rim.count;i++){
  const r=Math.hypot(rim.getX(i)-114.73738,rim.getZ(i)+117.73873);
  if(rim.getY(i)>198.1&&r<.25)high++;
  if(Math.abs(r-3.17)<.05&&rim.getY(i)>195.38)cables++
}
assert(high>=12&&cables>=16,'Ring supports missing');
assert.equal(find('palm pinnate crowns').count,find('palm trunks').count);
assert.equal(find('palm pinnate crowns').count,59);
const stem=new T.Matrix4(),crown=new T.Matrix4();
for(let i=0;i<59;i++){
  find('palm trunks').getMatrixAt(i,stem);find('palm pinnate crowns').getMatrixAt(i,crown);
  const tip=new T.Vector3(0,1,0).applyMatrix4(stem),anchor=new T.Vector3().setFromMatrixPosition(crown);
  assert(tip.distanceTo(anchor)<.001);
  if(i<28)assert(tip.y>=194&&tip.y<195.1);
}
assert(find('pool decking').geometry.index.count>6000);
assert(find('palm pinnate crowns').geometry.index.count>11000);
for(const [day,night] of [[0,1],[1,0]]){
  update(day,night);light(day,night);
  for(const name of ['pavilion lighting','folded aluminium faces'])
    assert.equal(find(name).material.emissiveIntensity>0,!!night)
}
globalThis.innerWidth=1280;
const standIn={extensions:{has:()=>true}};
installPool(scene,standIn,hotel,new T.Group(),new T.Group(),{frame:new T.Group(),shadow:new T.Group()},new T.Vector3(0,1,0),new T.Color());
console.log('Roof panels, instance buffers, terrace and pool footprints, lighting and water integration passed.',triangles,'detail triangles');
