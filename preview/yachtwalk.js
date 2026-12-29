// Positions are in metres on the moving vessel. The same floor sampler
// handles direct movement, guided walks and the third-person camera.
import * as T from 'three';
const {abs,min,max,hypot}=Math;
export const destinations={
 cockpit:['Aft terrace',.97,2.4,8.71,Math.PI],
 salon:['Saloon',.88,2.4,5.94,-2.26],
 dining:['Dining room',1.04,2.4,2.87,-2.1],
 galley:['Galley',-1.10,2.4,-.81,3.3],
 owner:['Owner’s suite',1.65,2.4,-7.73,-.96],
 bath:['Owner’s bathroom',1.44,2.4,-9.37,-1.56],
 vipL:['Port VIP',-1.4,0,-1.63,-.39],
 vipR:['Starboard VIP',1.4,0,-1.63,.39],
 twinL:['Port twin',-1.4,0,-4.12,Math.PI],
 twinR:['Starboard twin',1.4,0,-4.12,Math.PI],
 fly:['Flybridge',-.28,4.96,5.08,Math.PI],
 bridge:['Wheelhouse',.54,4.96,-1.95,Math.PI],
 bow:['Bow lounge',0,4.96,-7.61,Math.PI],
 swim:['Swim platform',.05,.58,12.99,0]
};
export function label({x,y,z}){
 if(y<1&&z>10)return 'Swim platform';
 if(y===4.96){
   if(z< -5)return 'Bow lounge';
   if(z<1.55&&abs(x)<1.78)return 'Wheelhouse';
   return 'Flybridge'
 }
 if(y===0){
   if(abs(x)<.9&&z< -2)return 'Guest landing';
   return (x<0?'Port':'Starboard')+(z< -3.74?' twin':' VIP')
 }
 if(y!==2.4)return 'Steps';
 if(abs(x)>2.23&&z<7)return 'Side deck';
 if(z>6.96)return 'Aft terrace';
 if(z>3.21)return 'Saloon';
 if(z>.22)return 'Dining room';
 if(z> -5.1)return x<-.6?'Galley':'Passage';
 return z< -8.34?'Owner’s bathroom':'Owner’s suite'
}
export function floorPlan(blocks){
 const zones=[0,2.4,4.96].map(y=>blocks.filter(b=>abs(y-b.y)<.05));
 function clear(x,z,k,r=.2){
   for(const b of zones[k])if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return false;
   return true
 }
 function height(x,z,y){
   // Treat a coordinate reached by many tiny steps and the identical
   // grid boundary as the same millimetre, including at the stair rails.
   x=Math.round(x*1000)/1000;z=Math.round(z*1000)/1000;
   const a=abs(x);
   if(z< -11.35||a>3.1||z>13.15)return null;
   // The stairwell, the side decks and the bathing platform overlap
   // other floors in plan. A walker can only join at a matching height.
   if(z>=-3.6&&z<=-.2&&a<.422&&y<2.65){
     const h=2.4*(z+3.6)/3.4;
     if(abs(h-y)<.146)return h
   }
   if(z>=5.65&&z<=8.5&&x>=-2.16&&x<=-1.47){
     const h=2.4+2.56*(8.5-z)/2.85;
     if(abs(h-y)<.146)return h
   }
   if(z<=-.6&&z>=-4.6&&a>=2.5&&a<=3.01){
     const h=2.4+2.56*(-z-.6)/4;
     if(abs(h-y)<.146)return h
   }
   if(z>=10.82&&z<=12.56&&a>=2.22&&a<=2.76){
     const h=2.4-1.82*(z-10.82)/1.74;
     if(abs(h-y)<.146)return h
   }
   if(z>=12.56&&a<=2.74&&abs(y-.58)<.145)return .58;
   if(abs(y)<.14&&z>=-6.22&&z<=2.14&&a<=2.59){
     if(a<.79&&z<.005&&(z> -3.60||a>.421&&z> -3.79))return null;
     if(clear(x,z,0))return 0
   }
   if(abs(y-2.4)<.14&&z>=-10.29&&z<=10.82&&a<=3.035){
     if(z<7.14){
       if(a>2.24){
         if(a<2.47||z<-.6)return null
       }else if(a>(z< -8.32?1.8:z< -5.10?2.07:2.015))return null;
     }
     if(z<-.2&&z> -3.82&&a<.816)return null;
     if(z>=5.47&&z<8.5&&x> -2.54&&x< -1.09)return null;
     if(clear(x,z,1))return 2.4
   }
   if(abs(y-4.96)<.14&&z<=10.72){
     const width=z>-.55?2.30:z> -4.6?2.108:min(2.88,2.90+(z+4.6)*.213);
     if(a>width)return null;
     if(z>5.65&&z<8.7&&x> -2.54&&x< -1.09)return null;
     if(a>1.49&&a<1.94&&z<1.65&&z> -4.6)return null;
     if(z> -4.64&&z< -4.15&&a<1.94)return null;
     if(clear(x,z,2))return 4.96
   }
   return null
 }
 function move(p,d){
   const steps=Math.max(1,Math.ceil(hypot(d.x,d.z)/.046));
   for(let j=0;j<steps;j++){
     const x=p.x+d.x/steps,z=p.z+d.z/steps;
     const h=height(x,z,p.y);
     if(h!==null){p.set(x,h,z);continue}
     const a=height(x,p.z,p.y);if(a!==null)p.set(x,a,p.z);
     const b=height(p.x,z,p.y);if(b!==null)p.set(p.x,b,z)
   }
   return true
 }
 // Sample along the requested camera arm. Drop into first person in tight cabins.
 function camera(a,b){
   const d=b.clone().sub(a),n=Math.ceil(d.length()/.06);
   const p=a.clone();let y=p.y-1.07;
   for(let i=1;i<=n;i++){
     p.copy(a).addScaledVector(d,i/n);
     const h=height(p.x,p.z,y);
     if(h===null||p.y<h+.17||(h<4.96&&p.y>h+2.16)){
       b.copy(a).addScaledVector(d,max(0,i-3)/n);break
     }
     y=h
   }
   return b
 }
 function route(start,target){
   // A* in deck coordinates. The deck id is essential at crossings.
   const [,gx,gy,gz]=target;
   const seen=new Map(),open=[];
   const key=(i,j,h)=>((i+60)*400+j+200)*64+Math.round(10*h);
   function push(n){
     let i=open.length;open.push(n);
     while(i>0){
       const p=(i-1)>>1;
       if(open[p].f<=n.f)break;
       open[i]=open[p];i=p
     }
     open[i]=n
   }
   function pop(){
     const head=open[0],last=open.pop();
     if(open.length){
       let i=0;
       for(let j=1;j<open.length;j=2*i+1){
         if(j+1<open.length&&open[j+1].f<open[j].f)j++;
         if(open[j].f>=last.f)break;
         open[i]=open[j];i=j
       }
       open[i]=last
     }
     return head
   }
   const stride=.10;
   push({p:start.clone(),i:0,j:0,g:0,f:0});
   while(open.length&&seen.size<32000){
     const here=pop(),{p,i,j,g}=here;
     if(seen.get(here.id)<g)continue;
     if(hypot(gx-p.x,gz-p.z,gy-p.y)<.122){
       const pts=[];
       for(let n=here;n.parent;n=n.parent)pts.push(n.p);
       return pts.reverse()
     }
     for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
       if(!dx&&!dz)continue;
       const x=start.x+(i+dx)*stride,z=start.z+(j+dz)*stride;
       const y=height(x,z,p.y);
       if(y===null)continue;
       const id=key(i+dx,j+dz,y),cost=g+hypot(stride*dx,stride*dz,y-p.y);
       if((seen.get(id)??Infinity)<=cost+1e-6)continue;
       if(dx&&dz&&(height(x,p.z,p.y)===null||height(p.x,z,p.y)===null))continue;
       seen.set(id,cost);
       push({id,i:i+dx,j:j+dz,g:cost,f:cost+1.025*hypot(gx-x,gz-z,gy-y),parent:here,p:new T.Vector3(x,y,z)})
     }
   }
   return null
 }
 return {height,move,camera,route}
}
