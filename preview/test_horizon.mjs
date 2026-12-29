import assert from 'node:assert/strict';
import * as T from 'three';
import {bakeHorizon} from './horizon.mjs';
import {readHorizon,skyline} from './horizon.js';
import {guestFloor} from './guestfloor.js';
import {createSuite} from './suite.js';
import {createFacades} from './facades.js';
import site from '../models/site.json' with {type:'json'};
const g=await readHorizon(bakeHorizon()),scene=new T.Scene();
const dummy=Object.fromEntries(['01','09','22','23','24','26','28','29','30','31','32','65','skyline'].map(id=>[id,new T.Texture()]));
const city=new T.Group();createFacades(city,site,dummy);
const update=skyline(scene,g,dummy);update(1,0);update(0,1);
for(const obj of Object.values(g)){
 for(const a of Object.values(obj.attributes))assert(a.array.every(Number.isFinite));
 if(obj.index)assert(obj.index.array.every(i=>i<obj.attributes.position.count));
}
for(const name of ['Office envelopes','Marina Bay Sands podium','Lower city buildings']){
 const src=city.getObjectByName(name).geometry;
 for(const [key,attr] of Object.entries(g[name].attributes))assert.deepEqual(attr.array,src.attributes[key].array)
}
for(const o of scene.children)if(o.isMesh)assert(o.geometry.attributes.position.count);
const suite=createSuite(),cached=createSuite(g);
function collect(root){const list=[];root.traverse(m=>{if(m.isMesh)list.push(m)});return list}
const a=collect(suite.group),b=collect(cached.group);assert.equal(a.length,b.length);
for(const [i,m] of a.entries()){
 assert.equal(m.name,b[i].name);
 assert.deepEqual(m.geometry.attributes.position.array,b[i].geometry.attributes.position.array);
 assert(m.geometry.index.array.every((v,k)=>b[i].geometry.index.array[k]===v))
}
const floor=guestFloor(scene,g);let foot,heading;
const guest={place(p,a){foot=p;heading=a},switchView(){}};
for(const second of [false,true]){
 floor.enter(guest,second);assert.equal(floor.name(foot),'Corridor');
 const step=new T.Vector3(Math.sin(heading),0,Math.cos(heading)).multiplyScalar(.09);
 for(let i=0;i<136;i++){floor.update(.075,foot,0);floor.move(foot,step)}
 assert.equal(floor.name(foot),second?'Two queens':'King');
 assert(floor.local(foot).z>9.45&&floor.local(foot).z<10);
 step.negate();
 for(let i=0;i<136;i++){floor.update(.075,foot,1);floor.move(foot,step)}
 assert.equal(floor.name(foot),'Corridor');floor.exit();assert.equal(floor.active,false)
}
console.log('PASS skyline, room geometry parity and both world-space door routes')
