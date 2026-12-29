import {Vector3} from 'three';

// Instant shortcuts between existing surfaces. East and south are metres.
// For the Skyway, the whole loop is reachable from the centre span. The
// final pair of coordinates identifies the Supertree at its centre.
const links=[
 ['To Helix Bridge','To Bayfront',24.42,-244.68,27.1596,-250.5499],
 ['To Helix Bridge','To Youth Olympic Park',44.77,-521.15,45.2156,-516.4719],
 ['To OCBC Skyway','To Supertree Grove',419.58,277.60,417.76,272.64,415.23,267.07],
 ['To OCBC Skyway','To Supertree Grove',474.94,189.96,469.03,187.27,463.31,185.05]
];

export function createTransfers(terrain){
 const stops=[];
 for(const [up,down,x,z,u,w,cx,cz] of links){
   const base=terrain.surface(x,z,2),deck=terrain.surface(u,w);
   const loop=cx!==undefined;
   // Omit a connection if either destination disappears in a model revision.
   if(base===null||deck===null||Math.abs(deck-(loop?23.5:5.575))>.1)continue;
   const ground=new Vector3(x,base,z),top=new Vector3(u,deck,w);
   stops.push([up,ground,top,loop?cx:x,loop?cz:z,loop?14:8]);
   stops.push([down,top,ground,loop?cx:u,loop?cz:w,loop?10:6]);
 }
 return function nearby(foot){
   for(const [label,from,to,x,z,r] of stops){
     if(Math.abs(foot.y-from.y)>.75||(foot.x-x)**2+(foot.z-z)**2>r*r)continue;
     const floor=terrain.surface(foot.x,foot.z,foot.y+.05);
     if(floor!==null&&Math.abs(foot.y-floor)<.05)return {label,point:to.clone()};
   }
   return null;
 };
}
