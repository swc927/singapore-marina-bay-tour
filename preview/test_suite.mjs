import {strict as assert} from 'node:assert';
import {Vector3} from 'three';
import {createSuite} from './suite.js';

const suite=createSuite(),v=(x,z,y=0)=>new Vector3(x,y,z);
let triangles=0,meshes=0;
suite.group.traverse(m=>{
 if(!m.isMesh)return;
 meshes++;const g=m.geometry;
 for(const a of Object.values(g.attributes)){
   assert(a.array.every(Number.isFinite));
   assert.equal(a.count,g.attributes.position.count)
 }
 assert(g.index.array.every(i=>i<g.attributes.position.count));
 triangles+=g.index.count/3
});
assert(meshes<28&&triangles<110000);
// The twin example has the shut lacquer panel. Both examples retain the
// same walking clearance, with the king's drawers inside the old envelope.
let fullPanel=0,openPanel=0;
suite.group.traverse(m=>{
 if(!m.isMesh||m.name!=='Sands · lacquer')return;
 const a=m.geometry.attributes.position,idx=m.geometry.index.array;
 for(let i=0;i<idx.length;i+=3){
   const p=new Vector3().fromBufferAttribute(a,idx[i]);
   const q=new Vector3().fromBufferAttribute(a,idx[i+1]);
   const r=new Vector3().fromBufferAttribute(a,idx[i+2]);
   if(Math.max(p.z,q.z,r.z)-Math.min(p.z,q.z,r.z)<.94)continue;
   if(Math.max(p.y,q.y,r.y)-Math.min(p.y,q.y,r.y)<1.5)continue;
   if(p.x>0)fullPanel++;else openPanel++
 }
});
assert.ok(fullPanel>0&&openPanel===0);
assert.equal(suite.roomAt(suite.spawn),'Corridor');
for(const x of [-1,3.5]){
 const f=v(x,-1.65);
 suite.update(4,v(0,-2.3),0);
 assert(suite.move(f,v(x,2)).z<0,'closed door');
 for(let i=0;i<6;i++)suite.update(.075,f,0);
 const sill=suite.move(f,v(x,12));
 assert(sill.z>9.5&&sill.z<10,'corridor to view');
 assert.equal(suite.roomAt(sill),x<0?'King':'Two queens');
 const bed=suite.move(v(x,5),v(x-4,5));
 assert(bed.x>x-1.15&&bed.x<x-.55,'bed clearance');
 for(const z of [4.205,7.761]){
   const cabinet=suite.move(v(x,z),v(x+1,z));
   assert(cabinet.x>=x&&cabinet.x<x+.17,'bar clearance');
   const camera=suite.camera(v(x,z,1.05),v(x+1,z,1.05));
   assert(camera.x>=x&&camera.x<x+.24,'cabinet camera')
 }
 const bath=suite.move(v(x,1.85),v(x-3.5,1.85));
 assert(bath.x<x-1.7&&bath.x>x-2.5,'bath access');
 const vanity=suite.move(bath,v(bath.x,-2));
 assert(vanity.z>.8&&vanity.z<1,'vanity clearance');
 const eye=suite.camera(v(x,6,1.6),v(x+5,6,1.8));
 assert(eye.x>x&&eye.x<x+.75,'camera through room wall');
 const high=suite.camera(v(x,6,1.6),v(x,6,7));
 assert(high.y<2.6);
 suite.update(4,sill,1);
 assert(suite.move(sill,f).z>0);
 suite.update(1,v(x,1.7),1);
 assert(suite.move(sill,f).distanceTo(f)<.001)
}
assert(suite.move(suite.spawn,v(8,-1.65)).x<4.5);
console.log('Suite · doors, king, two queens, bay, bath, camera and boundaries passed',{triangles,meshes});
