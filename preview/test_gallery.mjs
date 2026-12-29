import assert from 'node:assert/strict';
import * as T from 'three';
import {studyOf} from './fitout.js';
import {retailPlan,createGallery,bridges} from './gallery.js';
import data from './retailguide.json' with {type:'json'};
const V=(...a)=>new T.Vector3(...a);
const plan=retailPlan(data);
assert.equal(plan.size,243);assert.equal(data.length,245);
assert.equal(new Set(data.map(d=>d.name)).size,245);
assert.equal(data.filter(r=>r.outside).length,9);
for(const record of data){
 const url=new URL(record.url);
 assert.equal(url.origin,'https://www.marinabaysands.com');
 assert(record.name&&record.unit&&record.category);
 assert.equal(typeof record.outside,'boolean')
}
const g=createGallery(plan);
let tris=0,atlas;
const rooms=new Set();
g.group.traverse(obj=>{
 if(obj.isInstancedMesh){
   assert(obj.instanceMatrix.array.every(Number.isFinite));
   assert(obj.instanceColor.array.every(Number.isFinite));
   const suite=obj.geometry.attributes.suite;
   if(suite){
     assert.equal(suite.count,obj.count);
     for(let j=0;j<suite.count;j++){
       const id=suite.getW(j);
       if(id>=0)rooms.add(id)
     }
     if(!atlas&&obj.material.isMeshStandardMaterial){
       const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'};
       obj.material.onBeforeCompile(shader);
       atlas=shader.uniforms.baked?.value.image.data
     }
   }
   tris+=obj.count*(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3
 }
});
assert.equal(rooms.size,243);
for(const id of rooms){
 let peak=0;
 for(let j=0;j<48;j++)for(let i=0;i<128;i++){
   const px=((Math.floor(id/16)*48+j)*2048+id%16*128+i)*4;
   assert(atlas[px+3]>0);
   peak=Math.max(peak,atlas[px])
 }
 assert(peak>0,'Missing lamp for '+data[id].name)
}
// Node builds the whole mall for the route tests. Also bound what a walker
// actually sees with the renderer’s distance and detail switches applied.
assert(tris<4000000);
let busiest=0;
for(let z=-215;z<=215;z+=5){
 g.update(.016,V(23,0,z),.4);
 let current=0;
 g.group.traverseVisible(obj=>{
   if(obj.isInstancedMesh)current+=obj.count*(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3
 });
 busiest=Math.max(busiest,current)
}
console.log('Peak active instanced triangles',busiest,'of',tris);
assert(busiest<1600000);
for(const [name,site] of plan){
 const here=g.entrance(name).position;
 const dx=site.dir;
 const shop=g.move(here,here.clone().add(V(dx*7.12,0,0)));
 assert.ok((shop.x-site.x)*dx>2.7,name+' door');
 assert.ok(g.label(shop).startsWith(name));
 assert(g.move(shop,here).distanceTo(here)<1e-4);
 const facade=here.clone().add(V(0,0,3.1));
 if(studyOf(name).layout==='open'){
   for(const side of [-1,1]){
     const a=here.clone().add(V(0,0,3.1*side)),end=a.clone().add(V(dx*4.42,0,0));
     assert(g.move(a,end).distanceTo(end)<1e-4,name+' side opening')
   }
 }else assert((g.move(facade,facade.clone().add(V(dx*7,0,0))).x-site.x)*dx<0,name+' facade');
 assert((g.move(shop,shop.clone().add(V(dx*16,0,0))).x-site.x)*dx<7,name+' back wall');
 g.update(.016,shop,.9)
}
// Test the four shared boundaries with actual positions on each bank.
let passages=0;
for(const a of plan.values()){
 if(studyOf(a.name).layout!=='open')continue;
 const b=[...plan.values()].find(s=>s.x===a.x&&s.y===a.y&&s.z===a.z+10);
 if(!b||studyOf(b.name).layout!=='open')continue;
 const from=V(a.x+a.dir*.64,a.y,a.z+4.5),to=from.clone().add(V(0,0,1));
 assert(g.move(from,to).distanceTo(to)<1e-5,a.name+' to '+b.name);
 assert(g.move(to,from).distanceTo(from)<1e-5,b.name+' to '+a.name);
 passages++
}
assert.equal(passages,4);
const spa=plan.get('Joyre TCMedi Spa');
const pt=(x,z)=>V(spa.x+spa.dir*x,spa.y,spa.z+spa.dir*z);
const way=[pt(-1,0),pt(2,0),pt(2,-2.48),pt(3.78,-2.48)];
for(const points of [way,way.slice().reverse()])for(let i=1;i<points.length;i++)
 assert(g.move(points[i-1],points[i]).distanceTo(points[i])<1e-5,'Spa access');
const first=g.entrance().position;
assert(g.move(first,V(10,0,0)).x>9);
for(const d of [1,-1]){
 const y=d===1?0:-5;
 const top=V(9.64,y,13*d);
 let foot=top.clone();
 for(let i=0;i<100;i++)foot=g.move(foot,foot.clone().add(V(0,0,d*.121)));
 assert(foot.y===y-5&&Math.abs(foot.z)>25,'descent '+foot.toArray());
 for(let i=0;i<100;i++)foot=g.move(foot,foot.clone().add(V(0,0,-d*.121)));
 assert(foot.distanceTo(top)<.01,'ascent '+foot.toArray())
}
for(const y of [0,-5,-10]){
 assert(g.move(V(10,y,0),V(25,y,0)).x<12.6);
 for(const z of bridges)assert(g.move(V(10,y,z),V(23,y,z)).x>22.9)
}
for(const [floor,landing] of [[-10,-7.5],[0,5]]){
 const start=V(23,floor,5),end=V(40,landing,5);
 const foot=g.move(start,end);assert(foot.distanceTo(end)<.01);
 assert(g.move(foot,start).distanceTo(start)<.01)
}
console.log('PASS 243 doors, thresholds and back walls, four stair runs, 24 bridges, triangles',tris);
