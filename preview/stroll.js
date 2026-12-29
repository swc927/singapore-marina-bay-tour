import {wharfPoint} from './wharf.js';

// Distance along the lower walk differs a little from shoreline chainage at
// the bend. Follow a short look-ahead along the actual walking line. Only
// request velocities here. The same controller handles feet and collision.
export function guidedWalk(){
 const points=Array.from({length:1001},(_,i)=>wharfPoint(i*.1,4));
 let i=0,free=false;
 return {
   start:points[0].clone(),
   unlock(){free=true},
   steer(foot){
     while(i<1000&&foot.distanceToSquared(points[i+1])<=foot.distanceToSquared(points[i]))i++;
     const dest=points[Math.min(1000,i+9)];
     const delta=dest.clone().sub(foot);delta.y=0;
     if(i>994&&delta.length()<.105)return null;
     delta.multiplyScalar(3.7).clampLength(0,1.38);
     const yaw=Math.atan2(-270.295-foot.x,74.041-foot.z);
     const pitch=Math.atan2(5.9,Math.hypot(-270.295-foot.x,74.041-foot.z));
     return {velocity:delta,aim:!free,yaw,pitch}
   }
 }
}
