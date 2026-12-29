import assert from 'node:assert/strict';
import sharp from 'sharp';
import {Vector3} from 'three';
import {region} from './signage.js';
import marks from './lettering.json' with {type:'json'};
import shops from './retailguide.json' with {type:'json'};
import {retailPlan,createGallery} from './gallery.js';

const plan=retailPlan(shops),gallery=createGallery(plan);
const signs=new Map(),sheets=new Set(),slots=new Set();
gallery.group.traverse(m=>{
 if(m.name.startsWith('Storefront · ')){
   const name=m.name.slice('Storefront · '.length);
   assert(plan.has(name)&&!signs.has(name),name);
   signs.set(name,m);
   sheets.add(m.material.uniforms.sheet.value)
 }
});
assert.equal(signs.size,243);
assert.equal(Object.keys(marks).length,plan.size);
assert.equal(sheets.size,1);
const {data,info:{width,height}}=await sharp('preview/lettering.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
assert.deepEqual([width,height],[3072,2048]);
for(const [name,s] of plan){
 const m=marks[name],panel=signs.get(name);
 assert(m&&panel,name);
 assert.equal(shops[m.slot].name,name);
 assert(!slots.has(m.slot));slots.add(m.slot);
 const source=new URL(m.source);
 assert(source.protocol==='https:'&&!source.username&&!source.password&&!source.search,name);
 assert(['brand','parent','frontage'].includes(m.type));
 const uv=region(m),left=uv.x*width,top=(1-uv.y-uv.w)*height;
 assert(m.w>8&&m.w<=364&&m.h>8&&m.h<=56,name);
 assert(Number.isInteger(left)&&Number.isInteger(top));
 let ink=0,gutter=0;
 for(let y=-2;y<m.h+2;y++)for(let x=-2;x<m.w+2;x++){
   const alpha=data[((top+y)*width+left+x)*4+3];
   if(x<0||x>=m.w||y<0||y>=m.h)gutter+=alpha;
   else ink+=alpha
 }
 assert(ink>255*20&&!gutter,name);
 const u=panel.material.uniforms,{x:w,y:h}=u.metres.value;
 assert(Math.abs(w/h-m.w/m.h)<.001&&h<1&&w<9,name);
 assert(u.cell.value.equals(uv)&&u.porcelain.value===+!!m.colour);
 const eye=gallery.entrance(name).position;
 const normal=new Vector3(0,0,1).applyQuaternion(panel.quaternion);
 assert(normal.dot(eye.clone().sub(panel.position))>4,name);
 const mount={'Ray-Ban':[.965,2.836,0,.46],'Crocs':[1.145,2.117,-2.55,.343],'Clé de Peau Beauté':[.452,3.052,0,.471]}[name];
 if(mount){
   const [d,y,z,limit]=mount;
   assert(panel.position.distanceTo(new Vector3(s.x+s.dir*d,s.y+y,s.z+s.dir*z))<1e-6,name);
   assert(h<=limit,name)
 }else{
   assert(panel.position.z===s.z,name);
   assert(panel.position.y-s.y>3.5&&panel.position.y-s.y<4.5)
 }
 gallery.update(0,eye,.8);assert(panel.visible&&u.late.value===.8);
 gallery.update(0,eye.clone().add(new Vector3(0,0,98)),0);
 assert(!panel.visible&&u.late.value===0)
}
console.log('PASS',signs.size,'storefront signs, unique cells, alpha, aspect, orientation, light and culling, one sheet');
