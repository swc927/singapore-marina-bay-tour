import assert from 'node:assert/strict';
import * as T from 'three';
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
let tris=0;
g.group.traverse(obj=>{
 if(obj.isInstancedMesh){
   assert(obj.instanceMatrix.array.every(Number.isFinite));
   assert(obj.instanceColor.array.every(Number.isFinite));
   tris+=obj.count*(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3
 }
});
assert(tris<2000000);
for(const [name,site] of plan){
 const here=g.entrance(name).position;
 const dx=site.dir;
 const shop=g.move(here,here.clone().add(V(dx*7.12,0,0)));
 assert.ok((shop.x-site.x)*dx>2.7,name+' door');
 assert.ok(g.label(shop).startsWith(name));
 assert(g.move(shop,here).distanceTo(here)<1e-4);
 const facade=here.clone().add(V(0,0,3.1));
 assert((g.move(facade,facade.clone().add(V(dx*7,0,0))).x-site.x)*dx<0,name+' glass');
 assert((g.move(shop,shop.clone().add(V(dx*16,0,0))).x-site.x)*dx<7,name+' back wall');
 g.update(.016,shop,.9)
}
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
