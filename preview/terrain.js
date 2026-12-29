import {wharfPoint,bridgePoint,bridgeLength} from './wharf.js';
import {bridgeStart} from './sandsapproach.js';
import {cityBlocks} from './facades.js';
import {Vector3,Box3,Triangle,MathUtils} from 'three';
import site from '../models/site.json' with {type:'json'};

// World space uses metres east, up, south. Site polygons are east, north.
// All geometry stays in the existing scene. This module creates no scenery.
const R=.285,H=1.82,STEP=.3,SKIN=.065,EPS=.0005;
const ground=1.5,grass=1.53,sea=.55;
const clamp=MathUtils.clamp;
const deflections=[15,30,45,60,75].map(degrees=>{
 const t=degrees*Math.PI/180;
 return [Math.cos(t)**2,Math.sin(t)*Math.cos(t)];
});
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
function ring(points){
 let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity;
 const vertices=points.map(([x,n])=>{
   const z=-n;
   xmin=Math.min(x,xmin);xmax=Math.max(x,xmax);
   zmin=Math.min(z,zmin);zmax=Math.max(z,zmax);
   return [x,z];
 });
 return {vertices,xmin,xmax,zmin,zmax};
}
// +1 inside, 0 within the requested radius of an edge, -1 outside.
function test(p,x,z,r=0){
 if(x<p.xmin-r||x>p.xmax+r||z<p.zmin-r||z>p.zmax+r)return -1;
 const v=p.vertices;
 let inRing=false,u=v[v.length-1][0],w=v[v.length-1][1];
 for(let i=0;i<v.length;i++){
   const a=v[i][0],b=v[i][1];
   if((b>z)!==(w>z)&&x<a+(z-b)*(u-a)/(w-b))inRing=!inRing;
   if(r&&Math.min(b,w)<=z+r&&Math.max(b,w)>=z-r&&Math.min(a,u)<=x+r&&Math.max(a,u)>=x-r){
     const dx=u-a,dz=w-b;
     const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
     if((a+t*dx-x)**2+(b+t*dz-z)**2<=r*r)return 0;
   }
   u=a;w=b;
 }
 return inRing?1:-1;
}
function grid(size){
 const buckets=new Map();
 const key=(i,j)=>i*65536+j;
 function add(item,pad=0){
   for(let i=Math.floor((item.xmin-pad)/size);i<=Math.floor((item.xmax+pad)/size);i++)
     for(let j=Math.floor((item.zmin-pad)/size);j<=Math.floor((item.zmax+pad)/size);j++){
       const k=key(i,j);
       if(!buckets.has(k))buckets.set(k,[]);
       buckets.get(k).push(item);
     }
 }
 const empty=[];
 return {add,at:(x,z)=>buckets.get(key(Math.floor(x/size),Math.floor(z/size)))||empty};
}
// A footprint mask keeps starting points out of closed interiors where no
// public floor is modelled. Upper floors and overhangs use their real meshes.
function hull(vertices){
 const points=[];
 for(let i=0;i<vertices.length;i+=3)points.push([vertices[i],-vertices[i+2]]);
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function side(seq){
   const result=[];
   for(const p of seq){
     while(result.length>1){
       const a=result[result.length-2],b=result[result.length-1];
       if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
       result.pop();
     }
     result.push(p);
   }
   return result.slice(0,-1);
 }
 return ring(side(points).concat(side(points.reverse())));
}
// bay.py emits both handrails along the whole mapped strip. At the two
// self-joins the inside rails cross the walking line. End those four runs at
// their own intersections, in the displayed scene and the collision index.
function joinRails(rail){
 if(!rail)return;
 const original=rail.geometry;
 if(original.attributes.position.count!==4740||original.index?.count!==14220)return;
 const g=original.clone(),v=g.attributes.position;
 function centre(i){
   const p=V(),tmp=V();
   for(let k=i;k<i+5;k++)p.add(tmp.fromBufferAttribute(v,k));
   return p.multiplyScalar(.2);
 }
 function shift(i,d,n=5){
   for(let k=i;k<i+n;k++)v.setXYZ(k,v.getX(k)+d.x,v.getY(k),v.getZ(k)+d.z);
 }
 // Each strip segment has two sides, each with three five-sided tubes.
 for(const [first,last] of [[0,17],[47,78]]){
   const i=60*first,j=60*last;
   const a=centre(i),b=centre(i+5),c=centre(j),d=centre(j+5);
   const cross=(u,w)=>u.x*w.z-u.z*w.x;
   const u=b.clone().sub(a),w=d.clone().sub(c),q=c.clone().sub(a);
   const t=cross(q,w)/cross(u,w),s=cross(q,u)/cross(u,w);
   if(!(t>.1&&t<.9&&s>.1&&s<.9))continue;
   const start=u.multiplyScalar(t),end=w.multiplyScalar(s-1);
   shift(i,start);shift(i+10,start);shift(i+20,start,10);
   shift(j+5,end);shift(j+15,end);
 }
 g.computeBoundingBox();g.computeBoundingSphere();
 rail.geometry=g;
}
export function createTerrain(scene,loaded){
 const land=site.land.map(p=>p.map(ring)),parks=site.parks.map(ring);
 const buildings=grid(40),meshes=grid(8),floors=grid(4),embankment=grid(4),masks=grid(32),paths=grid(24);
 const limits={xmin:Infinity,xmax:-Infinity,zmin:Infinity,zmax:-Infinity,maxY:1900};
 for(const [p] of land){
   for(const k of ['xmin','zmin'])limits[k]=Math.min(limits[k],p[k]);
   for(const k of ['xmax','zmax'])limits[k]=Math.max(limits[k],p[k]);
 }
 for(const [,top,base,outline] of cityBlocks(site)){
   buildings.add({...ring(outline),ymin:ground+base,ymax:ground+top},R);
 }
 const point=V();
 const box=new Box3(),triangle=new Triangle();
 function register(n,overlay=false){
   if(!n.isMesh||n.userData.noCollision||!n.geometry.attributes.position)return;
   const attr=n.geometry.attributes.position,index=n.geometry.index?.array;
   const v=new Float32Array(attr.count*3);
   for(let i=0;i<attr.count;i++)point.fromBufferAttribute(attr,i).applyMatrix4(n.matrixWorld).toArray(v,3*i);
   const name=n.name.replaceAll('_',' ');
   const deck=n.userData.walkable||n.material.name==='Deck'||/OCBC Skyway deck/i.test(name);
   if(/west leg|curved east leg|plinth Foundation|level 3 tension ring|planted column|black glass plinth/i.test(name))masks.add(hull(v),R);
   // Consecutive groups of triangles usually belong to the same tube or panel.
   // Index these tight boxes instead of copying hundreds of thousands of faces.
   const count=index?.length??attr.count,chunk=overlay||n.userData.walkable?6:36;
   for(let start=0;start<count;start+=chunk){
     const stop=Math.min(start+chunk,count);
     let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity,ymin=Infinity,ymax=-Infinity;
     for(let j=start;j<stop;j++){
       const i=3*(index?index[j]:j);
       xmin=Math.min(xmin,v[i]);xmax=Math.max(xmax,v[i]);
       ymin=Math.min(ymin,v[i+1]);ymax=Math.max(ymax,v[i+1]);
       zmin=Math.min(zmin,v[i+2]);zmax=Math.max(zmax,v[i+2]);
     }
     const item={v,index,start,stop,xmin,xmax,zmin,zmax,ymin,ymax,slope:n.userData.walkable};
     if(overlay){paths.add(item);continue}
     meshes.add(item,R);
     if(deck)floors.add(item);
     if(n.userData.filled)embankment.add(item);
   }
 }
 // Match the drawn paths and streets only where the base polygon is land.
 const landscape=scene.getObjectByName('Singapore | mapped ground and planting');
 if(landscape){
   landscape.updateWorldMatrix(true,true);
   for(const item of landscape.children){
     if(/^(Garden and grass boundaries|Above-ground roads|Footpaths|Asphalt paths|Timber boardwalks)/.test(item.name))register(item,true);
   }
 }
 joinRails(loaded['Supertree-Grove']?.getObjectByName('Skyway_handrails'));
 for(const group of Object.values(loaded)){
   group.updateWorldMatrix(true,true);
   group.traverse(register);
 }
 function terrainHeight(x,z,margin=0){
   for(const loops of land){
     if(test(loops[0],x,z,margin)!==1)continue;
     let water=false;
     for(let i=1;i<loops.length;i++)if(test(loops[i],x,z,margin)>=0){water=true;break}
     if(!water)return Math.max(parks.some(p=>test(p,x,z)===1)?grass:ground,deckHeight(x,z,false,paths));
   }
   return null;
 }
 function outside(x,z){
   return x<limits.xmin+R||x>limits.xmax-R||z<limits.zmin+R||z>limits.zmax-R;
 }
 // Barycentric height of the upper face. Resolve top and bottom of each
 // closed slab together so its underside is never offered as a floor.
 function deckHeight(x,z,join=true,source=floors){
   let best=-Infinity;
   for(const p of source.at(x,z)){
     if(x<p.xmin||x>p.xmax||z<p.zmin||z>p.zmax||best>=p.ymax)continue;
     const {v,index,start,stop}=p;
     for(let j=start;j<stop;j+=3){
       const i=3*(index?index[j]:j),b=3*(index?index[j+1]:j+1),c=3*(index?index[j+2]:j+2);
       const u=x-v[i],w=z-v[i+2],bx=v[b]-v[i],bz=v[b+2]-v[i+2],cx=v[c]-v[i],cz=v[c+2]-v[i+2];
       const det=bx*cz-bz*cx;
       if(Math.abs(det)<1e-9)continue;
       const l=(u*cz-w*cx)/det,m=(w*bx-u*bz)/det;
       if(l>=-1e-6&&m>=-1e-6&&l+m<=1.000001)
         best=Math.max(best,v[i+1]+l*(v[b+1]-v[i+1])+m*(v[c+1]-v[i+1]));
     }
   }
   // At the four pod throats the two differently tessellated arcs can
   // leave a few millimetres between otherwise touching top surfaces.
   if(join&&best===-Infinity&&floors.at(x,z).length){
     for(const [dx,dz] of [[.006,0],[-.006,0],[0,.006],[0,-.006]]){
       best=deckHeight(x+dx,z+dz,false);
       if(best!==-Infinity)break;
     }
   }
   return best;
 }
 function blocked(x,z,low,high,r=R,onDeck=false){
   for(const p of buildings.at(x,z)){
     if(p.ymin<=high&&p.ymax>=low&&test(p,x,z,r)>=0)return true;
   }
   const x0=x-r,x1=x+r,z0=z-r,z1=z+r;
   box.min.set(x0,low,z0);box.max.set(x1,high,z1);
   for(const p of meshes.at(x,z)){
     // A square footprint straddling a slope meets the uphill side of its
     // own walking plane. Keep the full obstruction for camera and flight.
     if(onDeck&&p.slope&&low>=p.ymin-.085&&low<p.ymax+.3)continue;
     if(x1<p.xmin||x0>p.xmax||high<p.ymin||low>p.ymax||z1<p.zmin||z0>p.zmax)continue;
     const {v,index,start,stop}=p;
     for(let j=start;j<stop;j+=3){
       const i=3*(index?index[j]:j),b=3*(index?index[j+1]:j+1),c=3*(index?index[j+2]:j+2);
       if(Math.max(v[i],v[b],v[c])<x0||Math.min(v[i],v[b],v[c])>x1||
          Math.max(v[i+1],v[b+1],v[c+1])<low||Math.min(v[i+1],v[b+1],v[c+1])>high||
          Math.max(v[i+2],v[b+2],v[c+2])<z0||Math.min(v[i+2],v[b+2],v[c+2])>z1)continue;
       triangle.a.fromArray(v,i);triangle.b.fromArray(v,b);triangle.c.fromArray(v,c);
       if(box.intersectsTriangle(triangle))return true;
     }
   }
   return false;
 }
 function surface(x,z,y=Infinity){
   if(outside(x,z))return null;
   const deck=deckHeight(x,z);
   if(deck>-Infinity&&deck<=y+EPS&&!blocked(x,z,deck+SKIN,deck+H,R,true)){
     // The unrailed ends need a setback as well.
     if(deckHeight(x-R,z)>deck-.2&&deckHeight(x+R,z)>deck-.2&&
        deckHeight(x,z-R)>deck-.2&&deckHeight(x,z+R)>deck-.2)return deck;
   }
   const base=terrainHeight(x,z,R);
   if(base===null||base>y+EPS||blocked(x,z,base+SKIN,base+H))return null;
   if(deckHeight(x,z,false,embankment)>base+STEP)return null;
   for(const p of masks.at(x,z))if(test(p,x,z,R)>=0)return null;
   return base;
 }
 function landAt(pos){
   const y=surface(pos.x,pos.z,pos.y+.05);
   if(y===null||blocked(pos.x,pos.z,y+SKIN,pos.y+H,R,true))return false;
   pos.y=y;return true;
 }
 function move(pos,delta,flying=false){
   // Limit the advance of each check to less than the character half width.
   const count=Math.max(1,Math.ceil(delta.length()/.24));
   const dx=delta.x/count,dz=delta.z/count,dy=flying?delta.y/count:0;
   function tryStep(u,v,w){
     const x=pos.x+u,z=pos.z+w;
     if(outside(x,z))return false;
     let y;
     if(flying){
       y=clamp(pos.y+v,sea,limits.maxY);
       if(y<1.66){
         const groundY=terrainHeight(x,z);
         if(groundY!==null&&y<groundY){
           if(pos.y<groundY-STEP)return false;
           y=groundY;
         }
       }
       const deck=deckHeight(x,z);
       if(deck<=pos.y+.035&&y<=deck)y=deck;
       if(deckHeight(x,z,false,embankment)>y+.04)return false;
       if(blocked(x,z,y+SKIN,y+H,R,Math.abs(y-deck)<.065))return false;
     }else{
       y=surface(x,z,pos.y+STEP);
       if(y===null||y<pos.y-STEP)return false;
     }
     pos.set(x,y,z);
     return true;
   }
   for(let k=0;k<count;k++){
     if(tryStep(dx,dy,dz))continue;
     const climbed=dy&&tryStep(0,dy,0);
     if(!dx&&!dz)break;
     if(dy&&tryStep(dx,0,dz))continue;
     // Project onto nearby directions so a diagonal quay or rail also
     // permits sliding when the requested movement is due east or north.
     let slid=false;
     for(const [a,b] of deflections){
       if(tryStep(a*dx-b*dz,0,a*dz+b*dx)||tryStep(a*dx+b*dz,0,a*dz-b*dx)){
         slid=true;break;
       }
     }
     if(!slid&&!climbed)break;
   }
   const floor=surface(pos.x,pos.z,pos.y+EPS);
   return floor!==null&&Math.abs(floor-pos.y)<=EPS;
 }
 function camera(target,desired){
   const d=desired.distanceTo(target);
   if(!d)return desired;
   const steps=Math.ceil(d/.15);
   for(let i=1;i<=steps;i++){
     point.lerpVectors(target,desired,i/steps);
     const {x,y,z}=point;
     if(y<.15||(y<1.76&&y<(terrainHeight(x,z)??0)+.1)||blocked(x,z,y-.095,y+.095,.095)){
       desired.lerp(target,1-Math.max(0,(i-1)/steps-.08/d));
       break;
     }
   }
   return desired;
 }
 // [foot east, foot south, look east, look south], in viewpoint order.
 const first=wharfPoint(3,5),atShore=wharfPoint(71.5,3.5);
 const mid=bridgePoint(bridgeLength*.5),curve=bridgePoint(24),door=bridgePoint(bridgeLength);
 const starts=[
   [-635,-305,60,0],[-180,0,40,-2],[first.x,first.z,-257,87],[-97,-122,-158,-126],
   [-112,-170,-90,-231],[49.78113254,-505.37526491,54,-491],[270,-551,348,-598],
   [417,222,438,228],[513,-132,551,-65],[1340,-2244,1595,-2260],[149,-96,80,-60],
   [994,-527,400,-120],[-185,0,-245,-46],[397.17,228.86,397.8,213],[-618,-272,0,0],
   [481,317,440,225],
   [atShore.x,atShore.z,mid.x,mid.z],[curve.x,curve.z,door.x,door.z],
   [first.x,first.z,-257,87],
   ...Array.from({length:7},()=>[114.5816,-109.0886,-670,258]),
   bridgeStart,
   [.1,189.64,10.7,173.87],[first.x,first.z,-257,87],[114.5816,-109.0886,-670,258],
   [.1,189.64,10.7,173.87],[first.x,first.z,-257,87],[114.5816,-109.0886,-670,258]
 ];
 // Waterfront centre lines remain above the corrected stepped decking.
 starts[39]=[-582.05,-324.73,-611.72,-307.75];
 starts[40]=[-612.2,-315.5,-611.72,-307.75];
 starts[41]=[-616.2,-315.5,-606,-301];
 starts[42]=[-621.8,-325.61,-625,-278];
 function heading(id=0){
   const [x,z,u,w]=starts[id]||starts[0];
   return Math.atan2(u-x,w-z);
 }
 function spawn(id=0){
   const [x,z]=starts[id]||starts[0];
   const base=surface(x,z);
   if(base!==null)return V(x,base,z);
   // Search locally if a later map revision places an obstacle on a start.
   for(let r=1;r<=220;r+=2)for(let i=0;i<48;i++){
     const a=i*Math.PI/24,u=x+Math.cos(a)*r,w=z+Math.sin(a)*r;
     const y=surface(u,w);
     if(y!==null)return V(u,y,w);
   }
   throw new Error('No mapped walking surface near viewpoint '+id);
 }
 return {surface,move,spawn,heading,land:landAt,camera,limits};
}
