import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFileSync} from 'node:fs';
import {paintPavilion,appleSymbol,hotelCanopy,finishIslandSign} from './pavilionlogos.js';

const size=g=>{
 assert(g.attributes.position.array.every(Number.isFinite));
 g.computeBoundingBox();
 return g.boundingBox.getSize(new T.Vector3())
};
for(const depth of [0,.043]){
 const shape=appleSymbol(1.54,depth),v=size(shape);
 if(!depth)assert(shape.attributes.normal.getZ(0)>.99);
 assert(Math.abs(v.x/v.y-.814)<.003);
 assert(Math.abs(v.y-1.54)<.003);
 assert(Math.abs(v.z-depth)<1e-5)
}
const batch=()=>({x:[],idx:[],c:[]}),face=batch(),edge=batch();
hotelCanopy((x,y,z)=>({x,y,z}),face,edge);
for(const part of [face,edge]){
 assert(part.x.length>900&&part.x.length===part.c.length);
 assert(part.x.length===part.idx.length*3);
 const bounds=new T.Box3().setFromArray(part.x);
 assert(bounds.min.x>19&&bounds.max.x<47&&bounds.min.z>8.6&&bounds.max.z<10.25);
 assert(bounds.min.y>=18.6&&bounds.max.y<18.81)
}
const drawn=[];
globalThis.Path2D=class{constructor(d){assert.match(d,/^M [\dMLHVCZ. -]+$/);this.d=d}};
const ctx={translate(x,y){assert(Number.isFinite(x+y))},scale(x,y){assert(x===y&&x>0)},save(){},restore(){},
 fill(v,rule){assert.equal(rule,'evenodd');drawn.push(v.d)}};
for(const role of ['apple','lv','monogram','hotel','shoppes'])paintPavilion(ctx,role,0,0,450,93);
assert.equal(drawn.length,4+'THE SHOPPES AT MARINA BAY SANDS'.replaceAll(' ','').length);
assert.equal(new Set(drawn.slice(0,4)).size,4);

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1});
globalThis.ProgressEvent=class{constructor(type,info){Object.assign(this,info)}};
const raw=readFileSync('models/built/North-Crystal-Pavilion.glb');
const g=(await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')).scene;
const sign=finishIslandSign(g);
assert(sign.userData.noCollision);
assert(!finishIslandSign(g));
const v=size(sign.geometry);
assert(v.x>3.38&&v.x<3.52&&v.y>3.39&&v.y<3.45);
const normal=new T.Vector3(0,0,1).applyQuaternion(sign.quaternion);
assert(normal.x>.66&&normal.z>.61);
const ray=new T.Raycaster(sign.position.clone().addScaledVector(normal,1),normal.clone().negate());
const wing=g.getObjectByName('SM_Glass_3');wing.material.side=T.DoubleSide;
g.updateMatrixWorld(true);
const hit=ray.intersectObject(wing)[0];
assert(hit&&Math.abs(hit.distance-1)<.18);
assert(Math.abs(hit.uv.x*1280-1024)<3&&Math.abs(hit.uv.y*735-273)<3);
console.log('PASS five sign treatments, canopy and Apple proportions, high-wing projection and collision exclusion');
