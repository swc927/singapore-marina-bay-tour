import {MathUtils,Vector3} from 'three';

// Same fitted circle (R, a, b, d0) and deck crown as P(s, x, z) in
// models/helix/helix.py, from centreline.json © OpenStreetMap contributors.
// Stations run north. The GLB converts Blender north to negative Z.
const R=289.2277644741683,a=-269.22052647873454,b=16.431181006625337;
const d0=-160.10843583853944,length=281,eye=1.63;
const theta=s=>(s+d0)/R;
const rise=s=>5.4+6.2*(1-(2*s/length-1)**2);
const slope=s=>Math.atan(24.8*(2*s/length-1)/length);
export function createWalk(cam,origin){
 let station,side;
 const delta=new Vector3();
 function place(){
   const t=theta(station);
   delta.set(a+(R-side)*Math.cos(t),rise(station)+eye,-b-(R-side)*Math.sin(t));
   cam.position.copy(origin).add(delta);
 }
 function start(){
   station=267;
   side=0;
   place();
   // Start facing the south end. Look a few metres around the bend.
   cam.rotation.set(slope(station)+.034,theta(station)-Math.PI-8/R,0,'YXZ');
 }
 function move(keys,dt){
   const along=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
   const across=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
   if(!along&&!across)return false;
   const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?4.8:1.65;
   const step=dt*speed/Math.hypot(along,across);
   const old=station,oldSide=side;
   // The deck has handrails at ±3 m. Stay in the clearance tested by
   // models/helix/check.py even where a viewing pod opens to the side.
   station=MathUtils.clamp(old-step*along,.75,length-.75);
   side=MathUtils.clamp(side+step*across,-2.45,2.45);
   if(old===station&&oldSide===side)return false;
   place();
   // Preserve independent drag-look as the path bends under the camera.
   cam.rotation.reorder('YXZ');
   cam.rotation.y+=(station-old)/R;
   cam.rotation.x=MathUtils.clamp(cam.rotation.x+slope(station)-slope(old),-1.56,1.56);
   return true;
 }
 return {start,move};
}
