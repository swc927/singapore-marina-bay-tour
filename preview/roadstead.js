import * as T from 'three';
import {coastMask} from './seacoast.js';

// Illustrative anchorages, not live AIS. East, south, length in metres,
// direction from east, and whether the holds carry stacked containers.
// Keep beyond the helm boundary even at the nearest tip of each hull.
export const ships=[
 [647,1645,147,-14,0], [368,2020,177,158,1], [-549,2390,124,17,0],
 [932,2755,219,-23,0], [1430,2290,154,13,1], [1880,3360,233,175,1],
 [2220,2430,124,-35,0], [2850,2760,165,143,1], [3180,2010,189,-16,0],
 [3540,1470,143,165,1], [3740,960,196,-41,0], [4080,2160,119,20,0]
];
function clear(map,x,z,length,c,s){
 const n=map.width;
 for(let i=-.52*length;i<.52*length;i+=8)
   for(let j=-.11*length;j<.11*length;j+=8){
     const k=2*(n*Math.floor((5400+z+i*s+j*c)*n/10800)+Math.floor((5400+x+i*c-j*s)*n/10800));
     if(map.data[k]!==255||map.data[k+1]<204)return false
   }
 return true
}

export function createRoadstead(scene,water){
 const map=water?.material?.uniforms?.coast?.value?.image??coastMask().image;
 const positions=[],colors=[],lamps=[],rgb=new T.Color();
 const cargo=[0x784336,0x495b63,0x435255,0x344c64,0xa49981,0x813e33,0x62716a];
 const chalk=0xcacbc2,iron=0x3b4247,glass=0x1a2830,ochre=0xaa8961;
 for(const [x,z,length,angle,loaded] of ships){
   const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),scale=length/160;
   if(!clear(map,x,z,length,c,s))continue;
   const point=([u,y,v])=>[x+scale*(c*u-s*v),scale*y,z+scale*(s*u+c*v)];
   function face(p,q,r,w,color){
     rgb.setHex(color);
     for(const vertex of [p,q,r,p,r,w]){
       positions.push(...point(vertex));colors.push(rgb.r,rgb.g,rgb.b)
     }
   }
   function box(u,y,v,l,h,b,col,tilt=0){
     const p=(i,j,k)=>[u+l*i*.5,y+h*j+tilt*i*.5,v+b*k*.5];
     for(const i of [-1,1]){
       face(p(-1,0,i),p(1,0,i),p(1,1,i),p(-1,1,i),col);
       face(p(i,0,-1),p(i,1,-1),p(i,1,1),p(i,0,1),col)
     }
     face(p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1),col)
   }
   // Taper bow, transom and lower waterline. Raise the forecastle.
   const deck=loaded?8:6,paint=loaded?0x1c3045:0x292d30;
   const sections=[[-79,8,1],[-69,12,0],[49,12,0],[66,8,2],[80,.3,4]];
   for(let i=1;i<sections.length;i++){
     const p=(n,j,k)=>{
       const [u,b,rise]=sections[n];
       return [u-(j<2&&u>60?j===0?6:3:0),[-2,1.6,deck+rise][j],b*k*(j===0?.84:1)]
     };
     for(const side of [-1,1])for(const j of [0,1])
       face(p(i-1,j,side),p(i,j,side),p(i,j+1,side),p(i-1,j+1,side),j?paint:0x814633);
     face(p(i-1,2,-1),p(i-1,2,1),p(i,2,1),p(i,2,-1),iron);
     if(i===1)face(p(0,0,-1),p(0,0,1),p(0,2,1),p(0,2,-1),paint)
   }
   box(-62,deck,0,17,12,17,chalk);
   box(-59,deck+12,0,11,3,23,chalk);
   box(-59,deck+15,0,10,1.6,19,glass);
   box(-59,deck+16.6,0,11,1,21,chalk);
   box(-72,deck,0,6,13,7,0x964538);
   box(-72,deck+13,0,6,2,7,iron);
   box(-59,deck+17,0,.95,7,1,chalk);
   box(-59,deck+21,0,1,1,6,chalk);
   box(71,deck+2,0,1,9,1,chalk);
   if(loaded){
     for(let i=0;i<9;i++){
       const rows=i===8?2:3+(i+length)%2;
       for(let j=0;j<rows;j++)
         box(-46+i*12.5,deck+j*2.7,0,12,2.5,21-(i===8?4:0),cargo[(length+i*5+j*3)%cargo.length])
     }
     for(const u of [-27,10,47]){
       box(u,deck,0,2,18,2,ochre);
       box(u-9,deck+14,0,19,.96,1,ochre,5);
       box(u-18,deck+10,0,.5,2,.6,iron)
     }
   }else{
     box(1,deck,0,108,1.6,4,0x8b8170);
     for(let i=-42;i<=48;i+=15){
       box(i,deck,0,7,1.2,19,0x745348);
       box(i,deck+1,0,1,3,1,ochre)
     }
   }
   for(const loc of [[-59,deck+24,0],[71,deck+11,0],[-60,deck+16,10],[-60,deck+16,-10],[22,deck+1.5,11],[22,deck+1.5,-11]])
     lamps.push(...point(loc))
 }
 // A single opaque batch and a single set of warm running lights.
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const fleet=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 fleet.name='Strait anchorage';fleet.visible=false;scene.add(fleet);
 const points=new T.BufferGeometry();
 points.setAttribute('position',new T.Float32BufferAttribute(lamps,3));
 const lights=new T.Points(points,new T.PointsMaterial({color:0xffdf99,size:1.7,sizeAttenuation:false,
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 fleet.add(lights);
 return function update(active,day,night,t){
   fleet.visible=!!active;
   if(!active)return;
   fleet.position.y=.045*Math.sin(.75*t);
   lights.visible=night>.01;
   lights.material.opacity=.84*night
 }
}
