import assert from 'node:assert/strict';
import * as T from 'three';
import site from '../models/site.json' with {type:'json'};
import {cityBlocks, createFacades} from './facades.js';
import {distinctVolumes,profileHeight} from './city18.js';

const blocks=cityBlocks(site),ids=new Set(blocks.map(row=>row[0]));
for(const id of [172915346,1075553558,325793730]){
  assert.equal(ids.has(id),false);
  assert.equal(distinctVolumes(new Set(),id),true);
}
for(const id of [1075240988,46595387,1566589606,1566589607,1566589608])assert(ids.has(id));
assert.equal(profileHeight(46595387,-924,99,245),215);
assert.equal(profileHeight(46595387,-849,86,245),245);
const scene=new T.Scene();
const photos=Object.fromEntries(Array.from({length:74},(_,i)=>[String(i+1).padStart(2,'0'),new T.Texture()]));
const update=createFacades(scene,site,photos);
const styles=new Set();
for(const name of ['Office envelopes','Lower city buildings']){
  const city=scene.getObjectByName(name);
  const {position,building,glassCrop}=city.geometry.attributes;
  assert.equal(building.count,position.count);
  assert.equal(glassCrop.count,position.count);
  assert(glassCrop.array.every(x=>x>=0&&x<=1));
  assert(position.array.every(Number.isFinite));
  for(let i=0;i<building.count;i++){
    styles.add(building.getX(i));
    assert(building.getY(i)>0&&building.getZ(i)>0)
  }
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'};
  city.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.cityPhoto.value,photos['26']);
  assert(shader.fragmentShader.includes('#include <opaque_fragment>'));
  assert(city.material.userData.mirrorGlass.includes('wallMask'));
  update(0,1);
  assert.equal(shader.uniforms.streetDay.value,0);
  assert.equal(shader.uniforms.streetNight.value,1);
}
for(let k=1;k<=12;k++)assert(styles.has(k));
const cladding=scene.getObjectByName('Quay | cladding and masonry');
const lights=scene.getObjectByName('Quay | roof lighting');
assert(cladding.count>1700&&lights.count>110);
assert(cladding.instanceMatrix.array.every(Number.isFinite));
assert.equal(lights.material.emissiveIntensity,1.86);
update(1,0);
assert.equal(lights.material.emissiveIntensity,0);
console.log('City facades passed',blocks.length,'volumes',cladding.count,'panels',lights.count,'lights');
