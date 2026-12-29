// Local axes are starboard, up, aft. Heading runs clockwise from north.
// See SAILING.md for reference, dimensions, assisted helm and limits.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {swellAt} from './swell.js';
import {reacher} from './reacher.js';
export {swellAt};
import {createWake} from './wake.js';
import {coastMask} from './seacoast.js';

const V=(...p)=>new T.Vector3(...p);
const {sin,cos,PI}=Math,{damp,clamp}=T.MathUtils;
const up=V(0,1,0),tau=2*PI,none=new Set();
const steel=0x849398,carbon=0x1b2937,teak=0xa16441,ivory=0xfffdf5,navy=0x0b3444;
function mesh(parent,geometry,material){
 const o=new T.Mesh(geometry,material);parent.add(o);return o
}

// Build a contiguous grid between sections of the hull or a sail.
function grid(width,height,sample){
 const p=[],c=[],index=[];
 for(let i=0;i<=height;i++)for(let j=0;j<=width;j++){
   const [x,y,z,color]=sample(j/width,i/height,j,i);
   p.push(x,y,z);new T.Color(color).toArray(c,c.length);
   if(i&&j){
     const d=i*(width+1)+j,b=d-width-1;
     index.push(b-1,b,d,d,d-1,b-1)
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setIndex(index);g.computeVertexNormals();return g
}

function yacht(parent){
 const boat=new T.Group();parent.add(boat);
 boat.name='Singapore Strait | day sailer';
 const paint=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.48});
 // Local deck coordinates lock the grain, cockpit shading and spray rail
 // to the hull through turns. The clear finish catches grazing skylight.
 paint.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 deckP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndeckP=position;');
   s.fragmentShader='varying vec3 deckP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=deckP;
     float wood=smoothstep(.12,.2,diffuseColor.r-diffuseColor.g)*step(diffuseColor.g,diffuseColor.r*.8);
     float g=p.x*850.+sin(36.*p.x+p.z*3.)*1.9+2.2*sin(8.*p.z);
     float grain=(.051*sin(g)+.042*sin(g*.42)+.035*cos(g*.123))*(1.-smoothstep(1.,4.,fwidth(g)));
     float well=smoothstep(.91,1.06,p.z)*(1.-smoothstep(.72,.75,abs(p.x)))*(1.-smoothstep(.52,.7,p.y));
     diffuseColor.rgb*=1.+wood*grain-well*(.19+.51*exp(-32.*abs(abs(p.x)-.73))+.37*exp(-7.*abs(p.z-.93)));
   `).replace('#include <opaque_fragment>',`
     float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
     outgoingLight+=vec3(.13,.185,.215)*rim*min(1.,length(outgoingLight)*2.5);
     #include <opaque_fragment>
   `);
 };
 const parts=[];
 function piece(geometry,color){
   const g=geometry.index?geometry.toNonIndexed():geometry;
   g.deleteAttribute('uv');
   if(color){
     const tint=new T.Color(color),rgb=new Float32Array(3*g.attributes.position.count);
     for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
     g.setAttribute('color',new T.BufferAttribute(rgb,3))
   }
   parts.push(g)
 }
 function block(p,x,y,z,color,angle=0){
   piece(new T.BoxGeometry(x,y,z).rotateY(angle).translate(...p),color)
 }
 function rod(a,b,r,color){
   const start=V(...a),v=V(...b).sub(start),mid=start.addScaledVector(v,.5);
   const g=new T.CylinderGeometry(r,r,v.length(),8);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
   piece(g.translate(...mid.toArray()),color)
 }
 function batch(node){
   const merged=mergeGeometries(parts.splice(0));
   const o=mesh(node,merged,paint);
   o.castShadow=o.receiveShadow=true;return o
 }
 const rudders=[];
 const half=u=>.019+1.25*(1-(1-u)**2.23)-.24*u**7;
 const rim=u=>.83+.19*(1-u)**3-.095*u;
 const profile=[[0,-.53,navy],[.43,-.46,navy],[.81,-.19,navy],[.872,.042,navy],
   [.892,.094,0xbe3828],[.904,.128,0xd13e24],[.906,.143,ivory],[.927,.225,0x9fbfbe],
   [.971,.39,0xe2e9e3],[.988,.54,ivory],[.989,.548,0x52697b],[.991,.565,0x52697b],
   [.992,.571,ivory],[1,-1,ivory]];
 for(const side of [-1,1]){
   piece(grid(45,profile.length-1,(u,v,i,k)=>{
     const [scale,y,color]=profile[k];
     return [side*half(u)*scale,y===-1?rim(u):y*(.4+.6*sin(PI*u)),7.99*u-4,color]
   }));
   piece(grid(45,1,(u,v)=>{
     const w=half(u),gap=u>.606?.744:0;
     return [side*(gap+(w-gap)*v),rim(u),7.99*u-4,ivory]
   }));
   piece(grid(1,profile.length-1,(u,v,i,k)=>{
     const [scale,y,color]=profile[k];
     // Low open transom, with solid shoulders either side of the cockpit.
     return [side*half(1)*scale*u,y===-1?.512+.218*T.MathUtils.smoothstep(u,.67,.75):y*.4,3.99,color]
   }));
   let last=null;
   for(const u of [.035,.146,.369,.59,.79,.99]){
     const x=(half(u)-.028)*side,y=rim(u),z=7.99*u-4;
     rod([x,y,z],[x,y+.48,z],.014,steel);
     for(const h of [.226,.48])if(last)rod([x,y+h,z],[last.x,last.y+h,last.z],.006,steel);
     last={x,y,z}
   }
   rod([last.x,last.y+.48,last.z],[.44*side,1.23,3.92],.015,steel);
   rod([.44*side,1.23,3.92],[.44*side,.745,3.92],.015,steel);
   const x=side*.78;
   block([x,.6,2.46],.103,.38,3.06,ivory);
   for(let j=0;j<4;j++)block([x+side*(.012+j*.071),.818,2.36],.069,.044,2.62,j%2?teak:0xb9825a);
   for(const z of [1.34,2.72]){
     rod([x,.84,z],[x,1,z],.082,carbon);
     rod([x,.96,z],[x,.99,z],.094,steel);
     rod([x,.92,z],[x,.95,z],.086,0xcd6446)
   }
   for(const h of [.19,.51]){
     block([side*.74,h,4.025],.156,.104,.094,carbon);
     rod([side*.74,h,4.04],[side*.74,h,4.18],.032,steel)
   }
   // Recessed side lights and a fine coaming along the sheer.
   for(let j=0;j<18;j++){
     const u=.37+j*.012,w=side*half(u),z=u*7.99-4;
     const slope=-Math.atan(side*(half(u+.012)-half(u))/.09588);
     block([w*.999,rim(u)-.104,z],.024,.106,.104,carbon,slope);
     if(j!==6&&j!==13)block([w*1.003,rim(u)-.102,z],.024,.077,.105,0x28627a,slope)
   }
   for(let i=0;i<16;i++){
     const a=.14+i*.31,b=a+.21;
     rod([x+.16*side,.834,a],[x+.16*side,.834,b],.007,steel)
   }
   for(const d of [1.1,3.41]){
     rod([x,.82,d],[x,.925,d],.022,steel);
     rod([x,.925,d-.086],[x,.925,d+.086],.015,steel)
   }
   rod([side*.74,.718,4.04],[0,.8,3.68],.026,carbon);
   rod([side*1.18,.82,.18],[side*.83,6.86,-.76],.009,steel);
   rod([0,6.86,-.76],[side*.83,6.86,-.76],.022,carbon);
   rod([side*.83,6.86,-.76],[0,11.8,-.76],.008,steel);
   rod([side*1.18,.82,.18],[0,6.86,-.76],.008,steel);
   for(const x0 of [.12,.18,.24])rod([side*x0,1.19,-.76],[side*.6,1.19,.84],.013,x0===.12?0xbe4a37:carbon);
   // Bonded dark acrylic with polished trim and pane breaks.
   for(let k=0;k<3;k++){
     const z=-.63+.53*k;
     block([side*.742,1.029,z],.04,.179,.524,carbon);
     block([side*.76,1.047,z],.014,.12,.49,0x284c5b);
     block([side*.769,1.105,z],.006,.006,.49,0x96b3b9)
   }
   rod([side*.95,.851,1.31],[side*1.081,.88,2.47],.009,0x305e65);
   rod([side*1.081,.88,2.47],[side*.78,.915,2.72],.009,0x305e65);
   for(let i=0;i<4;i++)rod([side*.78,.855+i*.016,1.34],[side*.78,.869+i*.016,1.34],.087,i%2?0xd6b590:0xe4ded3);
   for(let i=0;i<6;i++)block([side*.537-.084+i*.031,1.022,.967],.017,.012+.039*(i%3),.005,navy);
   rod([side*.546,1.178,-.84],[side*.546,1.246,-.84],.017,steel);
   rod([side*.546,1.178,.36],[side*.546,1.246,.36],.017,steel);
   rod([side*.546,1.246,-.84],[side*.546,1.246,.36],.017,steel);
   block([side*.178,1.226,.54],.241,.022,.033,steel);
   block([side*.36,.94,.88],.115,.46,.136,ivory);
 }
 // Recessed cockpit, coach house, companionway, tiller and furling gear.
 block([0,.447,2.48],1.51,.12,2.99,0x563622);
 for(let i=-9;i<=9;i++)block([.077*i,.51,2.48],.074,.024,2.99,i%3?0xb58460:teak);
 piece(grid(14,4,(u,v,i,j)=>{
   const x=u*2-1;
   const edge=[.83,.815,.782,.727,.672][j];
   return [edge*x,[.78,.92,1.035,1.139,1.166][j],-.25-1.22+.22*x*x+.11*v,ivory]
 }));
 block([0,.85,-.185],1.46,.59,2.18,ivory);
 block([0,1.15,-.22],1.34,.052,2.26,ivory);
 block([0,1.187,.28],.72,.061,.89,carbon);
 block([0,.879,.91],.776,.516,.074,navy);
 block([0,.748,.956],.643,.028,.05,steel);
 block([0,.846,-1.99],.74,.13,.8,navy);
 block([0,-.984,0],.122,1.16,.62,carbon);
 rod([0,1,-.76],[0,12.2,-.76],.06,carbon);
 rod([0,11.08,-.76],[0,1.04,-3.96],.012,steel);
 rod([0,1.04,-3.95],[0,1.06,-5.08],.039,carbon);
 rod([0,1.06,-5.08],[0,.56,-3.97],.012,steel);
 // Mainsheet traveller, coiled sheets and companionway instruments.
 block([0,.575,3.63],1.42,.055,.081,carbon);
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const g=new T.TorusGeometry(.097+.009*j,.008,6,24).rotateX(PI/2);
     piece(g.translate(.91*side,.852+.006*j,1.77),side===1?0xd94a2d:0x197587)
   }
   for(let j=0;j<3;j++){
     const z=1.36+j*.34;
     block([side*.545,1.203,z-1.7],.084,.062,.207,carbon);
     block([side*.545,1.244,z-1.7],.06,.02,.167,steel)
   }
   block([side*.537,1.015,.923],.241,.177,.055,carbon);
   block([side*.537,1.02,.958],.206,.132,.013,0x6fadaf);
   for(let i=0;i<4;i++)block([side*.537-.066+.044*i,.965,.971],.026,.011,.01,ivory);
   rod([side*.117,.462,4.02],[side*.117,.462,4.225],.014,steel);
   rod([side*.117,.462,4.225],[side*.117,-.11,4.225],.014,steel)
 }
 for(let j=0;j<3;j++)rod([-.117,.375-.211*j,4.226],[.117,.375-.211*j,4.226],.019,teak);
 const ring=new T.TorusGeometry(.245,.062,12,48).rotateY(-.42);
 piece(ring.translate(-.697,1.06,3.985),0xf05717);
 for(let j=0;j<4;j++){
   const a=j*PI/2;
   piece(new T.TorusGeometry(.245,.064,10,6,.31).rotateZ(a-.15).rotateY(-.42).translate(-.697,1.06,3.985),ivory)
 }
 for(const h of [.7,1.17])rod([-.69,h,3.991],[-.69,h+.135,3.992],.013,navy);
 batch(boat);
 for(const side of [-1,1]){
   const r=new T.Group();rudders.push(r);boat.add(r);r.position.set(.74*side,.62,4.148);
   r.name='Rudder '+(side===1?'starboard':'port');
   rod([0,-.55,0],[0,.21,0],.036,carbon);
   block([0,-.635,.054],.072,1.155,.195,ivory);
   block([0,-.067,.054],.085,.181,.223,navy);
   batch(r)
 }
 const tiller=new T.Group();boat.add(tiller);tiller.position.set(0,.8,3.68);
 rod([0,0,0],[0,.34,-.97],.036,teak);batch(tiller);
 const hinge=mesh(boat,new T.CylinderGeometry(.017,.017,1,10),new T.MeshStandardMaterial({color:steel}));
 const handle=mesh(boat,new T.CylinderGeometry(.019,.019,.215,12),new T.MeshStandardMaterial({color:carbon}));
 handle.name='Tiller extension';handle.castShadow=hinge.castShadow=true;
 const pivot=V(),delta=V(),grip=V();
 function steer(turn){
   tiller.rotation.y=turn*.16;
   pivot.set(0,.34,-.97).applyQuaternion(tiller.quaternion).add(tiller.position);
   grip.set(.21-.085*turn,1.515,2.66-.021*turn);
   handle.position.copy(grip);handle.position.y-=.026;
   delta.copy(grip).sub(pivot);delta.y-=.131;
   hinge.position.copy(pivot).addScaledVector(delta,.5);
   hinge.scale.y=delta.length();hinge.quaternion.setFromUnitVectors(up,delta.normalize());
   return grip.applyQuaternion(boat.quaternion).add(boat.position)
 }

 const lamp=new T.MeshBasicMaterial({color:0xffddb2});
 const lens=mesh(boat,new T.SphereGeometry(.055,10,8),lamp);lens.position.set(0,12.18,-.76);
 for(const s of [-1,1]){
   const o=mesh(boat,lens.geometry,new T.MeshBasicMaterial({color:s>0?0x2bf390:0xff462a}));
   o.position.set(.088*s,1.39,-3.72)
 }
 // Battens, seams and a coloured leech panel are part of the curved cloth.
 function sail(jib){
   const rig=new T.Group();boat.add(rig);rig.position.set(0,0,jib?-3.91:-.76);
   const height=jib?9.79:9.21,lower=jib?1.13:2.84;
   const point=(u,v)=>{
     const chord=jib?3.06*(1-v)+.006:4.01-3.29*v+.55*sin(PI*v);
     return [.122*chord*sin(PI*u)*(1-.39*v),lower+height*v+(jib?.48*(1-v)*u:.045*u),
        (jib?v*3.09:0)+.02+chord*u]
   };
   const cloth=grid(28,80,(u,v,i,j)=>{
     // Concentrate rows at the horizontal seams without adding geometry.
     if(j%10===1)v-=.0093;
     if(j%10===9)v+=.0093;
     const edge=i===28||!i||!j||j===80;
     const stripe=jib?j<4:(j>=63&&j<=66);
     const tone=edge?carbon:stripe?0xd45939:j%10===0?0xc3c1bb:i===27?0x9bb1b6:ivory;
     return [...point(u,v),tone]
   });
   // Separate cloth from the spars. Sail camber changes with tack.
   const fabric=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78});
   // Radial reinforcement around the corners, panel joints and fine
   // fibre shading follow the curved sail coordinates through a tack.
   const uv=new Float32Array(2*cloth.attributes.position.count);
   for(let j=0;j<=80;j++)for(let i=0;i<=28;i++){
     const k=(j*29+i)*2;uv[k]=i/28;uv[k+1]=j/80
   }
   cloth.setAttribute('uv',new T.BufferAttribute(uv,2));
   fabric.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 panelUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanelUV=uv;');
     s.fragmentShader='varying vec2 panelUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 q=panelUV*vec2(3.82,9.31);
       float u=min(q.x,3.82-q.x);
       float corner=length(vec2(u,q.y));
       float cornerLayer=1.-smoothstep(.49,.5,corner);
       float radial=sin(atan(q.y,u+.001)*35.+corner*1.5);
       float joint=abs(fract((q.x-.16*q.y)*1.36)-.5);
       float seam=1.-smoothstep(.005,.005+fwidth(joint),joint);
       float wrinkles=sin(5.*q.x+19.*q.y+.25*sin(21.*q.x));
       diffuseColor.rgb*=1.-.11*seam-.145*cornerLayer+radial*(.07*cornerLayer+.09*exp(-corner*1.5))
         +.055*wrinkles*exp(-1.72*u);
     `);
   };
   const panel=mesh(rig,cloth,fabric);panel.castShadow=true;
   const v=cloth.attributes.position,rest=v.array.slice();
   rig.userData.fill=(pressure,t,night)=>{
     for(let i=0;i<v.count;i++){
       const y=rest[i*3+1],z=rest[i*3+2],x=rest[i*3];
       const h=(y-lower)/height;
       const chord=z-(jib?3.09*h:0)-.02;
       const bend=x*(pressure+.035*sin(4.4*t-3.2*y+2.4*z)+.016*sin(7.2*t+y*5.2));
       const twist=-pressure*h*(.135+.03*sin(t*1.4+h*2));
       v.setXYZ(i,bend+chord*sin(twist),y,z+chord*(cos(twist)-1));
     }
     v.needsUpdate=true;cloth.computeVertexNormals();
     fabric.emissive.setRGB(.024*night,.033*night,.048*night)
   };
   for(const [i,j] of [[0,0],[28,0],[0,80]]){
     const k=(j*29+i)*3;
     piece(new T.TorusGeometry(.038,.009,6,10).rotateY(PI/2).translate(...rest.slice(k,k+3)),steel)
   }
   if(!jib){
     rod([0,2.76,0],[0,2.8,4.09],.055,carbon);
     rod([0,1.28,0],[0,2.76,1.43],.028,steel)
   }
   const o=batch(rig);o.receiveShadow=false;
   return rig
 }
 const main=sail(false),jib=sail(true);
 // A running sheet follows the boom and traveller through a tack.
 const ropes=new T.BufferGeometry(),ends=new T.BufferAttribute(new Float32Array(18),3);
 ropes.setAttribute('position',ends);
 const tackle=new T.LineSegments(ropes,new T.LineBasicMaterial({color:0x514040}));
 tackle.frustumCulled=false;boat.add(tackle);
 function sheets(){
   for(let i=0;i<3;i++){
     const d=3.69+i*.032;
     ends.setXYZ(2*i,.035*(i-1),.62,3.63);
     ends.setXYZ(2*i+1,d*sin(main.rotation.y),2.801,d*cos(main.rotation.y)-.76)
   }
   ends.needsUpdate=true
 }
 return {boat,main,jib,steer,lamp,rudders,sheets,kite:reacher(boat)}
}

export function createSailing(scene,cam,visitor){
 // Share the ocean shader's coarse shore-distance chart, built once.
 const water=scene.children.find(o=>o.material?.uniforms?.coast);
 let map=water?.material.uniforms.coast.value.image;
 const root=new T.Group();scene.add(root);root.visible=false;
 let rig,wake,first,close,low,trimPitch,bank,heave,blocked,bearing,speed,trim,turn,pan,pitch,range,windSide,heel;
 const position=V(),cameraTarget=V(),offset=V(),station=V(.43,.527,2.99);
 const faceBow=new T.Quaternion().setFromAxisAngle(up,PI);
 const stay=V(0,9.79,3.09).normalize(),pivot=V(0,1.13,0);
 function clear(x,z){
   // Keep the chase camera and the user's next flight inside terrain limits.
   if(x< -1665||x>2465||z< -1265||z>1265)return false;
   const n=map.width,row=Math.floor((z+5400)*n/10800),col=Math.floor((x+5400)*n/10800);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const k=2*((row+i)*n+col+j);
     if(map.data[k]!==255||map.data[k+1]<204)return false
   }
   return true
 }
 function enter(){
   map??=coastMask().image;
   if(!rig){rig=yacht(root);wake=createWake(root,swellAt,water?.material?.uniforms)}
   wake.reset();rig.kite.reset();rig.main.rotation.y=-.94;
   root.visible=true;first=low=close=blocked=false;trimPitch=bank=heave=0;
   position.set(1840,0,1170);bearing=325*PI/180;speed=4.3;trim=.77;
   turn=heel=0;windSide=1;pan=.68;pitch=.228;range=17.6;
   visitor.place(position,PI)
 }
 function exit(){
   if(!root.visible)return;
   root.visible=false;first=low=close=false;wake.reset();visitor.releaseHelm?.();
   visitor.frame.visible=false;visitor.frame.quaternion.identity();
   visitor.shadow.visible=false;visitor.focus.intensity=0
 }
 function update(dt,keys,night,t){
   if(!root.visible)return;
   const {boat,main,jib,lamp}=rig;
   const key=(k,a)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a));
   const rudder=key('D','Right')-key('A','Left');
   trim=clamp(trim+dt*(key('W','Up')*.83-key('S','Down')*1.35),0,1);
   turn=damp(turn,rudder*(.54+.16*Math.min(speed,2)-.038*Math.max(0,speed-3)),3.8,dt);
   bearing=(bearing+turn*dt+tau)%tau;
   const c=cos(bearing),s=sin(bearing);
   // Assisted helm keeps the boat manoeuvrable while tacking.
   const wind=1.98-bearing+.084*sin(t*.49);
   const gust=water?.material.uniforms.gust?.value||1;
   const drive=.29+.71*T.MathUtils.smoothstep(1-cos(wind),.05,.96);
   const power=drive*(1-.21*Math.max(0,-cos(wind)))*(1+.31*(gust-1));
   // Planing assistance at the top of the trim range, with drag in turns.
   const target=8.65*trim*power*(1-.32*Math.abs(turn));
   speed=damp(speed,target,target>speed?1.04:1.68,dt);
   const x=position.x+s*speed*dt,z=position.z-c*speed*dt;
   blocked=(!clear(x,z)||!clear(x+s*5,z-c*5));
   if(blocked)speed=0;else position.set(x,0,z);
   const level=(right,aft)=>swellAt(position.x+c*right-s*aft,position.z+s*right+c*aft,t);
   const bow=level(0,-2.64),aft=level(0,2.64);
   const plane=T.MathUtils.smoothstep(speed,4,8.8);
   const surface=.5*level(0,0)+.25*(bow+aft)+.061*plane;
   // The waterline reacts before the rig. Filter very short chop while
   // leaving enough pitch to see the bow rise on the next crest.
   heave=dt?damp(heave,surface,18,dt):surface;
   position.y=heave;
   const cross=sin(wind),roll=(level(1.09,0)-level(-1.09,0))*.32;
   heel=damp(heel,cross*speed*.048-.076*turn,2.2,dt);
   boat.position.copy(position);
   const lift=(bow-aft)/5.28+.037*plane;
   trimPitch=dt?damp(trimPitch,lift,8.7,dt):lift;
   bank=dt?damp(bank,roll,6.3,dt):roll;
   boat.rotation.set(trimPitch,-bearing,heel+bank,'YXZ');
   const grip=rig.steer(turn);
   for(const r of rig.rudders)r.rotation.y=turn*.53;
   if(Math.abs(cross)>.15)windSide=Math.sign(cross);
   const sheet=-windSide*(.16+.46*(1-cos(wind)))+.017*sin(t*2.62);
   main.rotation.y=damp(main.rotation.y,sheet,4,dt);
   jib.quaternion.setFromAxisAngle(stay,main.rotation.y*.63);
   jib.position.copy(pivot).applyQuaternion(jib.quaternion).negate().add(pivot);jib.position.z-=3.91;
   lamp.color.setScalar(.7+night*5);
   const pressure=-Math.tanh(4*main.rotation.y)*(.66+.43*drive);
   rig.main.userData.fill(pressure,t,night);rig.jib.userData.fill(pressure,t+.45,night);
   rig.kite.update(dt,wind,speed,windSide,t,night);
   rig.sheets();wake.update(boat,speed,night,t);

   // Let the existing visitor rig supply her idle, blink and wave animation.
   // Keep all three Euler components out of the next walking animation.
   const {frame,foot,focus}=visitor;
   foot.copy(station).applyQuaternion(boat.quaternion).add(position);
   frame.quaternion.identity();visitor.update(dt,none,night);
   frame.quaternion.copy(boat.quaternion).multiply(faceBow);
   visitor.helm?.({dt,t,heel:boat.rotation.z,turn,pitch:boat.rotation.x,grip});
   frame.visible=!first;visitor.shadow.visible=false;
   focus.position.copy(foot).add(V(-s,1.96,c));focus.intensity=.4+night*6.7;

   const a=bearing-pan-(first?0:turn*.21);
   offset.set(-sin(a)*cos(pitch),sin(pitch),cos(a)*cos(pitch));
   if(first){
     cam.position.set(.47,2.128,2.81).applyQuaternion(boat.quaternion).add(position);
     cam.lookAt(cameraTarget.copy(cam.position).sub(offset));
     cam.rotateZ((heel+bank)*.41*cos(pan));
     cam.rotateX(trimPitch*.54*cos(pan))
   }else{
     const d=range*(cam.aspect<.85?1.17:1);
     const wide=T.MathUtils.smoothstep(range,4.2,14);
     cameraTarget.set(.43*(1-wide),1.51+2.8*wide,2.97*(1-wide))
       .applyAxisAngle(up,-bearing).add(position);
     cam.position.copy(cameraTarget).addScaledVector(offset,d);
     if(low){
       // Follow the local wave under the camera, separately from the bow.
       const y=swellAt(cam.position.x,cam.position.z,t);
       cam.position.y=1.22+.69*y+Math.sin(pitch)*d;
       cameraTarget.y-=.21;
     }
     cam.position.y=Math.max(low?.81:1.34,cam.position.y);cam.lookAt(cameraTarget)
   }
 }
 return {
   enter,exit,update,position,
   get low(){return !!low},get close(){return !!close},get active(){return root.visible},get first(){return !!first},
   get heading(){return (bearing||0)*180/PI},
   get status(){
     const course=String(Math.round(this.heading)%360).padStart(3,'0');
     return (blocked?'Turn back · ':'')+course+'° · '+((speed||0)*1.94384).toFixed(1)+' kn'
   },
   look(dx,dy){
     pan-=dx*.0041;pitch=clamp(pitch+dy*.0041,first?-1.42:low?-.028:-.234,1.35)
   },
   distance(dy){if(!first)range=clamp(range*Math.exp(clamp(dy,-150,150)*.0017),low?7:2.7,37)},
   toggleHelm(){
     close=!close;low=first=false;
     pan=close?1.93:.68;pitch=close?.115:.228;range=close?3.12:17.6
   },
   toggleWaterline(){
     low=!low;close=first=false;
     pan=low?.98:.68;pitch=low?0:.228;range=low?16.9:17.6
   },
   toggleView(){if(close||low)range=17.6;close=low=false;first=!first;pan=first?0:.68;pitch=first?.064:.228}
 }
}
