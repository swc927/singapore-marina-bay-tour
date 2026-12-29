import assert from 'node:assert/strict';
import * as T from 'three';
import {seaGrid,channelOrigin,swellAt} from './swell.js';
import {createWake} from './wake.js';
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

// Recompute heights from the compiled shader input, independently of the
// wake sampler. This also catches accidentally swapping x and the z axis.
const spectrum=sheet.material.vertexShader.split('else if(openWater>.0){')[1];
function heights(key){
 const calls=[...spectrum.matchAll(/train\((e|local),p,vec2\(([^)]+)\),([^)]+)\);/g)]
   .filter(m=>m[1]===key).map(m=>(m[2]+','+m[3]).split(',').map(Number));
 assert.equal(calls.length,key==='e'?8:3);
 return (x,z,t)=>calls.reduce((h,[a,b,k,m,p])=>h+m*Math.sin(k*(x*a+z*b)-Math.sqrt(9.81*k)*t+p),0)
}
const seaHeight=heights('e'),nearHeight=heights('local');
for(let i=0;i<40;i++){
 const x=1810+i,z=1070-i*.44,t=1.72*i;
 assert(Math.abs(swellAt(x,z,t)-seaHeight(x,z,t))<1e-10);
 assert(Math.abs(swellAt(x,z,t,true)-seaHeight(x,z,t)-1.34*nearHeight(x,z,t))<1e-10)
}
const boat=new T.Group(),root=new T.Group(),u=sheet.material.uniforms;
const wake=createWake(root,swellAt,u);
assert.equal(u.drive.value,-1);
boat.position.set(1840,0,1170);
boat.rotation.y=.6;
wake.reset();wake.update(boat,6.1,0,3.12);
assert(u.drive.value>.7&&u.drive.value<=1);
assert.deepEqual(u.hull.value.toArray(),[1840,1170,Math.cos(.6),Math.sin(.6)]);
const drops=root.getObjectByName('Bow spray').geometry.attributes;
const first=Array.from(drops.position.array);
// Two updates at a fixed epoch. A turning boat cannot drag launched droplets.
boat.rotation.y=.63;
wake.update(boat,6.1,0,3.12);
assert.deepEqual(Array.from(drops.position.array),first);
assert(drops.fade.array.every(f=>f>=0&&f<=1));
for(const obj of root.children){
 for(const attrib of Object.values(obj.geometry.attributes))assert(attrib.array.every(Number.isFinite));
 obj.geometry.dispose();obj.material.dispose()
}
wake.reset();assert.equal(u.drive.value,-1);
sheet.dispose();
console.log('Sea mask, four sunrise corridors, height parity, hull contact, free spray and reset passed.');
