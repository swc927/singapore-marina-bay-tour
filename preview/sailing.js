// Local axes are starboard, up, aft. Heading runs clockwise from north.
// See SAILING.md for reference, dimensions, assisted helm and limits.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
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
 const half=u=>.019+1.25*(1-(1-u)**2.23)-.24*u**7;
 const rim=u=>.83+.19*(1-u)**3-.095*u;
 const profile=[[0,-.53,navy],[.43,-.46,navy],[.81,-.19,navy],[.872,.042,navy],
   [.892,.094,0xec844f],[.9,.119,ivory],[.971,.39,ivory],[1,-1,ivory]];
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
     return [side*half(1)*scale*u,y===-1?rim(1):y*.4,3.99,color]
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
   block([side*.74,.085,4.04],.07,1.33,.188,ivory);
   rod([side*.74,.718,4.04],[0,.8,3.68],.026,carbon);
   rod([side*1.18,.82,.18],[side*.83,6.86,-.76],.009,steel);
   rod([0,6.86,-.76],[side*.83,6.86,-.76],.022,carbon);
   rod([side*.83,6.86,-.76],[0,11.8,-.76],.008,steel);
   rod([side*1.18,.82,.18],[0,6.86,-.76],.008,steel);
   for(const x0 of [.12,.18,.24])rod([side*x0,1.19,-.76],[side*.6,1.19,.84],.013,x0===.12?0xbe4a37:carbon);
   block([side*.746,1.032,-.034],.056,.162,1.52,navy);
   rod([side*.546,1.178,-.84],[side*.546,1.246,-.84],.017,steel);
   rod([side*.546,1.178,.36],[side*.546,1.246,.36],.017,steel);
   rod([side*.546,1.246,-.84],[side*.546,1.246,.36],.017,steel);
   block([side*.178,1.226,.54],.241,.022,.033,steel);
   block([side*.36,.94,.88],.115,.46,.136,ivory);
 }
 // Recessed cockpit, coach house, companionway, tiller and furling gear.
 block([0,.447,2.48],1.51,.12,2.99,0x563622);
 for(let i=-9;i<=9;i++)block([.077*i,.51,2.48],.074,.024,2.99,i%3?0xb58460:teak);
 block([0,.85,-.246],1.46,.59,2.3,ivory);
 block([0,1.15,-.22],1.34,.052,2.26,ivory);
 block([0,1.187,.28],.72,.061,.89,carbon);
 block([0,.879,.91],.776,.516,.074,navy);
 block([0,.748,.956],.643,.028,.05,steel);
 block([0,.846,-1.99],.74,.13,.8,navy);
 block([0,-.984,0],.122,1.16,.62,carbon);
 rod([0,1,-.76],[0,12.2,-.76],.06,carbon);
 rod([0,11.08,-.76],[0,1.04,-3.96],.012,steel);
 rod([0,1.04,-3.95],[0,1.04,-4.42],.032,carbon);
 batch(boat);
 const tiller=new T.Group();boat.add(tiller);tiller.position.set(0,.8,3.68);
 rod([0,0,0],[0,.34,-.97],.036,teak);rod([0,.34,-.97],[.33,.46,-1.22],.024,carbon);batch(tiller);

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
   piece(cloth);
   if(!jib){
     rod([0,2.76,0],[0,2.8,4.09],.055,carbon);
     rod([0,1.28,0],[0,2.76,1.43],.028,steel)
   }
   const o=batch(rig);o.receiveShadow=false;
   return rig
 }
 const main=sail(false),jib=sail(true);
 return {boat,main,jib,tiller,lamp}
}

// Long-wave component of the same train used in swell.js. Average bow
// and stern samples for pitch. Short ripples influence foam, not the rig.
export function swellAt(x,z,t,foam=false){
 const train=(a,b,k,h,p)=>h*sin(k*(a*x+b*z)-Math.sqrt(9.81*k)*t+p);
 return train(-.96,.28,.323,.285,.6)+train(-.83,-.558,.517,.164,2.6)
   +train(.45,.893,.815,.082,4.1)+train(-.999,-.045,1.129,.057,1.7)
   +(foam?1.34*(train(-.74,.673,1.815,.037,1.2)+train(.54,.842,2.803,.017,.4)+train(-.964,-.266,4.612,.012,1.84)):0)
}

function foam(parent){
 const m=new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false});
 const g=new T.PlaneGeometry(1,1,6,104),pos=g.attributes.position;
 const color=new T.Float32BufferAttribute(new Float32Array(4*pos.count),4);
 g.setAttribute('color',color);
 const sides=[-1,1].map((s,i)=>{
   const o=mesh(parent,i?g.clone():g,m);
   o.frustumCulled=false;o.renderOrder=2;return o.geometry.attributes
 });
 return (boat,speed,turn,night,t)=>{
   const a=boat.rotation.y,c=cos(a),s=sin(a);
   const white=1-.84*night;
   m.opacity=clamp(speed/4,0,1);
   for(let i=0;i<2;i++){
     const {position:p,color:r}=sides[i];
     for(let j=0;j<p.count;j++){
       const v=Math.floor(j/7)/104,u=(j%7)/6,d=v*23;
       const width=.14+1.12*(1-Math.exp(-d*.62))+.185*d;
       const seed=sin(314.5*sin((j+751*i)*.618)+t*2.7)*.43+sin(d*4-t*10+.7*i)*.29;
       const dx=(2*i-1)*(width+(u-.56)*(.32+.163*d)+seed*.076)+clamp(turn,-.35,.35)*d*d*.025;
       const dz=d-3.54;
       const x=boat.position.x+c*dx+s*dz,z=boat.position.z-s*dx+c*dz;
       p.setXYZ(j,x,swellAt(x,z,t,true)+.029,z);
       r.setXYZW(j,.88*white,.991*white,white,clamp((1-v)**1.4*sin(u*PI)*(.77+seed*.95),0,1))
     }
     p.needsUpdate=r.needsUpdate=true
   }
 }
}

export function createSailing(scene,cam,visitor){
 // Share the ocean shader's coarse shore-distance chart, built once.
 const water=scene.children.find(o=>o.material?.uniforms?.coast);
 let map=water?.material.uniforms.coast.value.image;
 const root=new T.Group();scene.add(root);root.visible=false;
 let rig,wake,first,blocked,bearing,speed,trim,turn,pan,pitch,range,windSide,heel;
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
   if(!rig){rig=yacht(root);wake=foam(root)}
   root.visible=true;first=blocked=false;
   position.set(1840,0,1170);bearing=325*PI/180;speed=2.82;trim=.71;
   turn=heel=0;windSide=1;pan=.46;pitch=.126;range=18;
   visitor.place(position,PI)
 }
 function exit(){
   if(!root.visible)return;
   root.visible=false;first=false;
   visitor.frame.visible=false;visitor.frame.quaternion.identity();
   visitor.shadow.visible=false;visitor.focus.intensity=0
 }
 function update(dt,keys,night,t){
   if(!root.visible)return;
   const {boat,main,jib,tiller,lamp}=rig;
   const key=(k,a)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a));
   const rudder=key('D','Right')-key('A','Left');
   trim=clamp(trim+dt*(key('W','Up')*.69-key('S','Down')*1.14),0,1);
   turn=damp(turn,rudder*(.54+speed*.069),4.23,dt);
   bearing=(bearing+turn*dt+tau)%tau;
   const c=cos(bearing),s=sin(bearing);
   // Assisted helm keeps the boat manoeuvrable while tacking.
   const wind=1.98-bearing+.084*sin(t*.49);
   const gust=water?.material.uniforms.gust?.value||1;
   const drive=.29+.71*T.MathUtils.smoothstep(1-cos(wind),.05,.96);
   const power=drive*(1-.21*Math.max(0,-cos(wind)))*(1+.31*(gust-1));
   const target=5.91*trim*power*(1-.263*Math.abs(turn));
   speed=damp(speed,target,target>speed?.85:1.55,dt);
   const x=position.x+s*speed*dt,z=position.z-c*speed*dt;
   blocked=(!clear(x,z)||!clear(x+s*5,z-c*5));
   if(blocked)speed=0;else position.set(x,0,z);
   const level=(right,aft)=>swellAt(position.x+c*right-s*aft,position.z+s*right+c*aft,t);
   const bow=level(0,-2.64),aft=level(0,2.64);
   position.y=.5*level(0,0)+.25*(bow+aft);
   const cross=sin(wind),roll=(level(1.09,0)-level(-1.09,0))*.32;
   heel=damp(heel,cross*speed*.061-.048*turn,2.2,dt);
   boat.position.copy(position);
   boat.rotation.set((bow-aft)/5.28,-bearing,heel+roll,'YXZ');
   tiller.rotation.y=turn*.53;
   if(Math.abs(cross)>.15)windSide=Math.sign(cross);
   const sheet=-windSide*(.16+.46*(1-cos(wind)))+.017*sin(t*2.62);
   main.rotation.y=damp(main.rotation.y,sheet,4,dt);
   jib.quaternion.setFromAxisAngle(stay,main.rotation.y*.63);
   jib.position.copy(pivot).applyQuaternion(jib.quaternion).negate().add(pivot);jib.position.z-=3.91;
   lamp.color.setScalar(.7+night*5);
   wake(boat,speed,turn,night,t);

   // Let the existing visitor rig supply her idle, blink and wave animation.
   // Keep all three Euler components out of the next walking animation.
   const {frame,foot,focus}=visitor;
   foot.copy(station).applyQuaternion(boat.quaternion).add(position);
   frame.quaternion.identity();visitor.update(dt,none,night);
   frame.quaternion.copy(boat.quaternion).multiply(faceBow);
   frame.visible=!first;visitor.shadow.visible=false;
   focus.position.copy(foot).add(V(-s,1.96,c));focus.intensity=.4+night*6.7;

   const a=bearing-pan;
   offset.set(-sin(a)*cos(pitch),sin(pitch),cos(a)*cos(pitch));
   if(first){
     cam.position.set(.47,2.128,2.81).applyQuaternion(boat.quaternion).add(position);
     cam.lookAt(cameraTarget.copy(cam.position).sub(offset))
   }else{
     const d=range*(cam.aspect<.85?1.17:1);
     cameraTarget.copy(position);cameraTarget.y+=4.78;
     cam.position.copy(cameraTarget).addScaledVector(offset,d);
     cam.position.y=Math.max(1.34,cam.position.y);cam.lookAt(cameraTarget)
   }
 }
 return {
   enter,exit,update,position,
   get active(){return root.visible},get first(){return !!first},
   get heading(){return (bearing||0)*180/PI},
   get status(){
     const course=String(Math.round(this.heading)%360).padStart(3,'0');
     return (blocked?'Turn back · ':'')+course+'° · '+((speed||0)*1.94384).toFixed(1)+' kn'
   },
   look(dx,dy){
     pan-=dx*.0041;pitch=clamp(pitch+dy*.0041,first?-1.42:-.133,1.35)
   },
   distance(dy){range=clamp(range*Math.exp(clamp(dy,-150,150)*.0017),12,37)},
   toggleView(){first=!first;pan=first?0:.46;pitch=first?.064:.126}
 }
}
