import * as T from 'three';
import {createRetailApple,applePath} from './retailapple.js';
import {createRetailLV,lvPath} from './retaillv.js';
import {createGallery,piers,bridges,stairs} from './gallery.js';
const V=(...a)=>new T.Vector3(...a),{abs,PI}=Math;
const inside=(p,v)=>V(p.z-v.z,v.y,v.x-p.x);
const outside=(p,v)=>V(v.z+p.x,v.y,p.z-v.x);
const threshold=(p,y)=>y< -4?0:p.x+p.end;
const region=v=>piers.find(p=>abs(v.z-p.z)<22&&v.x<threshold(p,v.y));

// This entire district occupies one coordinate frame. Crossing a seam
// only changes which collision mesh is sampled, never the visitor pose.
export function createShoppes(plan){
 const group=new T.Group(),gallery=createGallery(plan);
 group.name='The Shoppes and Crystal Pavilions';
 group.add(gallery.group);
 const zones=new Map();
 function zone(p){
   if(zones.has(p))return zones.get(p);
   const z=(p.key==='apple'?createRetailApple:createRetailLV)({connected:true});
   group.add(z.group);z.group.rotation.y=PI/2;z.group.position.set(p.x,0,p.z);
   zones.set(p,z);return z
 }
 function entrance(key){
   const p=piers.find(r=>r.key===key);
   return p?{position:outside(p,zone(p).spawn),yaw:zone(p).yaw+PI/2}:gallery.entrance(key)
 }
 function move(a,b){
   const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.075));
   const step=V((b.x-a.x)/n,0,(b.z-a.z)/n);
   let q=a.clone();
   for(let i=0;i<n;i++){
     const c=q.clone().add(step),from=region(q),to=region(c);
     if(from!==to){
       const p=from||to;
       const gap=abs(q.y+10)<.01?2.2:abs(q.y)<.01?p.width-.32:0;
       if(abs(c.z-p.z)<gap&&abs(q.x-threshold(p,q.y))<.08){q=c;continue}
     }
     q=from?outside(from,zone(from).move(inside(from,q),inside(from,c))):gallery.move(q,c)
   }
   return q
 }
 function camera(a,b){
   const p=region(a);
   if(region(b)!==p){
     const door=p||region(b);
     if(abs(b.z-door.z)<1.38&&abs(a.z-door.z)<1.38)return b
   }
   return p?outside(p,zone(p).camera(inside(p,a),inside(p,b))):gallery.camera(a,b)
 }
 function label(v){
   const p=region(v);
   return p?zone(p).label(inside(p,v)):gallery.label(v)
 }
 function update(dt,q,night,cam){
   const side=gallery.update(dt,q,night,cam);
   for(const p of piers){
     const visible=!side&&(abs(q.z-p.z)<74||q.x<0&&q.x> -17&&q.y>-.1);
     if(!visible&&!zones.has(p))continue;
     const z=zone(p);
     z.group.visible=visible;
     if(z.group.visible)z.update(dt,inside(p,q),night)
   }
 }
 const directions=network(plan,entrance,move);
 const mainExit=q=>{
   const p=region(q);
   return p?p.key+'-door':q.x<0?'gallery':q.y===0?'waterfront':'arcade'
 };
 return {group,entrance,move,camera,label,update,directions,mainExit}
}

// The same paths are traversable in both directions by hand. The guide
// chooses a path to a display, never a replacement spawn point.
function network(plan,entrance,move){
 const vertices=new Map(),goals=new Map(),lanes=new Map();
 function point(x,y,z){
   const id=[x,y,z].join('/');
   if(!vertices.has(id))vertices.set(id,{q:V(x,y,z),near:[]});
   return vertices.get(id)
 }
 function connect(...points){
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i];if(a===b)continue;
     a.near.push(b);b.near.push(a)
   }
 }
 function lane(x,y,z){
   const id=[x,y].join('/'),v=point(x,y,z);
   if(!lanes.has(id))lanes.set(id,new Set());
   lanes.get(id).add(v);return v
 }
 for(const y of [0,-5,-10])for(const z of bridges)connect(lane(11.68,y,z),lane(22.5,y,z));
 for(const {z,y,dir:d} of stairs){
   const a=z-d,b=z+11*d;
   connect(lane(11.68,y,a),point(9.64,y,a),point(9.64,y,z),point(9.64,y-5,z+10*d),point(9.64,y-5,b),lane(11.68,y-5,b))
 }
 for(const [y,h,end,x] of [[-10,-7.5,34,38],[0,5,37,39]]){
   connect(lane(22.5,y,5),point(27,y,5),point(end,h,5),lane(x,h,5))
 }
 for(const p of piers){
   const path=(p.key==='apple'?applePath:lvPath).map(a=>point(...outside(p,V(...a)).toArray()));
   const lower=lane(11.68,-10,p.z),upper=lane(-4.5,0,p.z);
   connect(upper,point(p.x+p.end,0,p.z),...path,lower);
   connect(upper,lane(11.68,0,p.z));
   goals.set(p.key,path[1]);goals.set(p.key+'-door',lower)
 }
 for(const z of [0]){
   connect(lane(-4.5,0,z),lane(11.68,0,z))
 }
 for(const s of plan.values()){
   const x=s.outside?-4.5:s.x===7?11.68:s.x===27?22.5:s.y===5?39:38;
   const front=point(s.x-s.dir*1.74,s.y,s.z),centre=point(s.x+s.dir*2.72,s.y,s.z);
   connect(lane(x,s.y,s.z),front,centre);goals.set(s.name,centre)
 }
 for(const [name,x] of Object.entries({arcade:22.5,galleria:22.5,canal:11.68,mezzanine:38,upper:39,gallery:11.68,waterfront:-4.5})){
   const v=entrance(name).position;goals.set(name,lane(x,v.y,v.z))
 }
 for(const row of lanes.values())connect(...[...row].sort((a,b)=>a.q.z-b.q.z));
 return (start,key)=>{
   const dest=goals.get(key);if(!dest)return null;
   // Join the nearest waypoint reachable in a straight collision-tested
   // walk. This also works when a user takes back control part-way down.
   const nearest=[...vertices.values()].filter(v=>v.q.distanceTo(start)<40)
     .sort((a,b)=>a.q.distanceToSquared(start)-b.q.distanceToSquared(start));
   const first=nearest.find(v=>move(start,v.q).distanceTo(v.q)<.045);
   if(!first)return null;
   const cost=new Map([[first,0]]),prev=new Map(),pending=new Set([first]);
   while(pending.size){
     let u;for(const node of pending)if(!u||cost.get(node)<cost.get(u))u=node;
     pending.delete(u);if(u===dest)break;
     for(const next of u.near){
       const d=cost.get(u)+u.q.distanceTo(next.q);
       if(d>=(cost.get(next)??Infinity))continue;
       cost.set(next,d);prev.set(next,u);pending.add(next)
     }
   }
   if(!cost.has(dest))return null;
   const way=[];
   for(let v=dest;v;v=prev.get(v))way.unshift(v.q.clone());
   // Keep the guide at walking speed through collinear vertices.
   for(let i=way.length-2;i>0;i--){
     const a=way[i-1],b=way[i],c=way[i+1];
     if(a.distanceTo(b)+b.distanceTo(c)-a.distanceTo(c)<.00001)way.splice(i,1)
   }
   return way
 }
}

export function followRoute(path){
 let free=false,old=null,stuck=0;
 return {
   shopping:true,unlock(){free=true},
   steer(foot,dt=.016){
     while(path.length&&foot.distanceTo(path[0])<.12)path.shift();
     if(!path.length)return null;
     if(old&&old.distanceTo(foot)<.001)stuck+=dt;else stuck=0;
     old=foot.clone();
     if(stuck>1.3){this.blocked=true;return null}
     const delta=path[0].clone().sub(foot),slope=delta.y;
     delta.y=0;
     const yaw=Math.atan2(delta.x,delta.z),pitch=.64*Math.atan2(slope,delta.length())-.04;
     const speed=delta.length()>15?3.55:2.32;
     return {velocity:delta.multiplyScalar(5.7).clampLength(0,speed),aim:!free,tracking:true,yaw,pitch}
   }
 }
}
