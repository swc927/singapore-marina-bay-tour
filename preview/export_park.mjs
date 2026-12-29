// Static contextual model, with no simulated water, borrowed imagery or logo assets.
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFile,writeFile,rename} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {installMerlion,park,height,crest,jet} from './merlion.js';
import {installFullerton,prepareFullerton} from './fullerton17.js';

const scene=new T.Scene();
scene.name='Merlion Park and Fullerton waterfront';
scene.userData={
  attribution:'Map geometry © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright',
  origin:'Metres east, up, south from 1.284 N and 103.860 E, water plane at Y 0.',
  note:'Architectural study of the waterfront. Estimated profiles, not a site scan. Dynamic jet, tile shader and photo finishes appear in the HTML tour.',
  sculpture:'Merlion by Lim Nang Seng after Kwan Sai Kheong. Shown in its waterfront setting. No affiliation with STB.',
  sources:'https://github.com/swc927/singapore-marina-bay-tour/blob/main/preview/MERLION.md'
};
prepareFullerton();
const update=installFullerton(scene);
// Omit the interactive shader flag from the portable materials.
scene.traverse(o=>{if(o.material?.userData)delete o.material.userData.mirrorGlass});
const fountain=installMerlion(scene);
update(1,0);fountain(0,1,0);
const stone=scene.getObjectByName('Merlion | carved figure');
const base=scene.getObjectByName('Merlion | tiled wave crest');
const jetObject=scene.getObjectByName('Merlion | fountain and splash');
assert(Math.abs(new T.Box3().setFromObject(stone).max.y-park[1]-crest-height)<.001);
assert.equal(jet(1).y,0);
assert(Math.abs(jet(0).y-park[1]-crest-6.415)<.0001);
assert(jet(1).x>14&&jet(1).x<17);
for(let i=0;i<100;i++)assert(jet((i+1)/100).y<jet(i/100).y);
fountain(8,0,1);
assert(stone.material.emissiveIntensity>.45&&base.material.emissiveIntensity>.1);
assert.equal(jetObject.children[0].material.uniforms.clock.value,8);
assert(stone.geometry.index.count>100000);
fountain(9,1,0);
jetObject.removeFromParent();
const check=root=>{
  let n=0,tri=0;
  root.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),m.name);
    assert(g.index.array.every(i=>i<g.attributes.position.count),m.name);
    tri+=g.index.count/3;n++;
  });
  return [n,tri]
};
const counts=check(scene);
assert(counts[0]>=12);
globalThis.FileReader=class{
  readAsArrayBuffer(blob){blob.arrayBuffer().then(data=>{this.result=data;this.onloadend?.()})}
};
const target='.cache/atlas/Merlion-Park.glb',temp=target+'.tmp';
const data=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:true});
await writeFile(temp,new Uint8Array(data));
const disk=await readFile(temp);
const parsed=await new GLTFLoader().parseAsync(disk.buffer.slice(disk.byteOffset,disk.byteOffset+disk.byteLength),'');
assert.deepEqual(check(parsed.scene),counts);
const box=model=>new T.Box3().setFromObject(model);
assert(box(parsed.scene).max.distanceTo(box(scene).max)<.01);
assert(box(parsed.scene).min.distanceTo(box(scene).min)<.01);
await rename(temp,target);
console.log('Verified Merlion crest, jet, light, full park reimport',...counts,'meshes and triangles',data.byteLength,'bytes');
