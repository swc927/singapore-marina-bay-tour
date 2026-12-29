import assert from 'node:assert/strict';
import * as T from 'three';
import {seaGrid,channelOrigin} from './swell.js';
import {coastMask,addCoast} from './seacoast.js';
import {createBay} from './baywater.js';
import * as sun from 'suncalc';
const chart=coastMask();
const sample=(x,z)=>{
 const i=2*(Math.floor((z+5400)/10800*512)*512+Math.floor((x+5400)/10800*512));
 return Array.from(chart.image.data.slice(i,i+2))
};
for(const xy of [[-570,80],[-310,64],[-370,-42],[380,-615]])assert.equal(sample(...xy)[0],0);
for(const xy of [[1510,580],[1800,1000],[500,2400],channelOrigin])assert.deepEqual(sample(...xy),[255,255]);
// The sunrise bearing moves with the calendar. Check that both sides of
// the fictional corridor stay well clear of the harbour on four dates.
for(const d of ['03-20','06-21','09-22','12-21']){
 const t=sun.getTimes(new Date('2026-'+d+'T12:00:00+08:00'),1.284,103.86,0,480);
 const a=sun.getPosition(new Date(+t.sunrise+18*60000),1.284,103.86).azimuth*Math.PI/180;
 for(let along=-65;along<=255;along+=10)for(let side of [-32,0,32]){
   const x=channelOrigin[0]+along*Math.sin(a)+side*Math.cos(a);
   const z=channelOrigin[1]-along*Math.cos(a)+side*Math.sin(a);
   assert.deepEqual(sample(x,z),[255,255]);
 }
}
const scene=new T.Scene();addCoast(scene);
let faces=0;
scene.traverse(m=>{
 if(!m.geometry)return;
 assert(m.geometry.attributes.position.array.every(Number.isFinite));
 faces+=(m.geometry.index||m.geometry.attributes.position).count/3;
});
assert(faces>2000);
for(const n of [256,384]){
 const g=seaGrid(n),v=g.attributes.position;
 assert.equal(v.count,(n+1)**2);
 assert(v.getX(n)>11000);
 for(let i=1;i<=n;i++)assert(v.getX(i)>v.getX(i-1));
 assert.equal(v.getX(n/2),0);
 assert(v.getX(n/2+1)<.16);
 assert(v.array.every(Number.isFinite));g.dispose()
}
globalThis.innerWidth=1280;globalThis.innerHeight=720;
const sheet=createBay(new T.Vector3(1,0,0),new T.Color());
assert(!sheet.userData.spray.visible);
assert.equal(sheet.material.uniforms.passage.value,0);
assert.equal(sheet.userData.spray.material.uniforms.time,sheet.material.uniforms.time);
assert.equal(sheet.userData.spray.material.uniforms.channelAxis,sheet.material.uniforms.channelAxis);
assert.equal(sheet.material.uniforms.coast.value.format,T.RGFormat);
sheet.dispose();
console.log('Sea mask, four sunrise corridors, coastal geometry, grids and spray synchronisation passed.');
