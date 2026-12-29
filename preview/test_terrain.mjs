// Reproduce the principal movement checks using the actual nine landmark models.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import site from '../models/site.json' with {type:'json'};
import {createTerrain} from './terrain.js';
import {createTransfers} from './transfers.js';
import {cityBlocks} from './facades.js';
import {createLandscape} from './landscape.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
globalThis.ProgressEvent=class{constructor(type,info){Object.assign(this,info)}};
const rows=fs.readFileSync('models/PLACEMENT.tsv','utf8').trim().split(/\r?\n/).slice(1);
const loaded={},scene=new T.Scene();
assert.equal(rows.length,9);
for(const row of rows){
 const [id,x,y,z]=row.split('\t');
 const file=fs.readFileSync('models/built/'+id+'.glb');
 const model=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'');
 loaded[id]=model.scene;
 model.scene.position.set(+x,+z,-y);
 scene.add(model.scene);
}
const blocks=cityBlocks(site);
assert.equal(blocks.length,1883);
assert(!blocks.some(([id])=>id>=530727673&&id<=530727727));
createLandscape(scene,site,{},blocks);
const env=createTerrain(scene,loaded),near=createTransfers(env);
for(let i=0;i<16;i++){
 const p=env.spawn(i),a=env.heading(i);
 assert(Number.isFinite(a)&&p.toArray().every(Number.isFinite));
 assert.equal(p.y,env.surface(p.x,p.z));
 const d=new T.Vector3(.085*Math.sin(a),0,.085*Math.cos(a));
 for(let k=0;k<60;k++){
  env.move(p,d.clone(),false);
  const floor=env.surface(p.x,p.z,p.y+.05);
  assert(floor!==null&&Math.abs(p.y-floor)<.001,'Floor '+i);
 }
}
for(const [x,z] of [[24.42,-244.68],[44.77,-521.15],[419.58,277.60],[474.94,189.96]]){
 const p=new T.Vector3(x,env.surface(x,z,2),z);
 const upper=near(p);assert(upper&&upper.point.y>p.y);
 const lower=near(upper.point);assert(lower&&lower.point.distanceTo(p)<.001);
}
const bay=new T.Vector3(-564,112,-332);
assert.equal(env.land(bay),false);
const helix=env.spawn(5);
assert(helix.y>5&&helix.y<9);
assert(Math.abs(env.spawn(13).y-23.5)<.1);
console.log('Walking checks passed. 16 starts, 960 steps, four return transfers, deck heights and blocked bay landing.');
