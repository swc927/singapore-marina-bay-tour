import assert from 'node:assert/strict';
import * as T from 'three';
import site from '../models/site.json' with {type:'json'};
import {cityBlocks,createFacades} from './facades.js';
import {skyline,readHorizon} from './horizon.js';
import {bakeHorizon} from './horizon.mjs';
import {signRegions,signLayer,panels,atlasSize} from './towerlogos.js';

const regions=signRegions(),blocks=cityBlocks(site);
assert.equal(Object.keys(regions).length,28);
assert.equal(panels.length,18);
assert.equal(new Set(panels.map(p=>p[2])).size,15);
assert.deepEqual(new Set(panels.flatMap(p=>p.slice(0,2)).filter(Boolean)),new Set(Object.keys(regions)));
for(const {extract,x,y,uv} of Object.values(regions)){
 assert(uv.every(v=>v>0&&v<1));
 assert(x+extract.width<=atlasSize[0]&&y+extract.height<=atlasSize[1]);
}
const g=await readHorizon(bakeHorizon());
const near=new T.Scene(),far=new T.Scene(),photos=Object.fromEntries(['01','09','22','23','24','26','28','29','30','31','32','65','skyline','crowns'].map(id=>[id,new T.Texture()]));
const update=createFacades(near,site,photos),tint=skyline(far,g,photos);
for(const [scene,fn] of [[near,update],[far,tint]]){
 const mesh=scene.getObjectByName(signLayer);
 assert(mesh.visible);
 assert.equal(mesh.material.uniforms.plate.value,photos.crowns);
 fn(0,1);assert.deepEqual(mesh.material.uniforms.light.value.toArray(),[0,1]);
 fn(1,0);assert.deepEqual(mesh.material.uniforms.light.value.toArray(),[1,0]);
 for(const key of ['position','uv','uv1','normal','color']){
   const attr=mesh.geometry.attributes[key];
   assert.equal(attr.count,4*panels.length);
   assert.deepEqual(attr.array,g[signLayer].attributes[key].array)
 }
}
for(const [k,[a,b,id,i,j,u,h,w,d]] of panels.entries()){
 const [,top,base,points]=blocks.find(row=>row[0]===id);
 const ring=points.map(p=>new T.Vector2(...p));
 const length=ring[i].distanceTo(ring[j]);
 assert(h+d/2<=top&&h-d/2>=base&&Math.min(u,1-u)*length>=w/2,a||b);
 const out=new T.Vector3(ring[i].y-ring[j].y,0,ring[i].x-ring[j].x).normalize();
 if(!T.ShapeUtils.isClockWise(ring))out.negate();
 const normal=new T.Vector3().fromBufferAttribute(g[signLayer].attributes.normal,k*4);
 assert(out.dot(normal)>.9999,a||b);
}
console.log('PASS 28 sign crops, 18 outward-facing placements on 15 OSM volumes, near and distant UVs and illumination')
