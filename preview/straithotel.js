// Long-distance mesh for the light launch. Reuses the measured tower axes,
// storey bands, splayed rear slabs and fitted SkyPark of the walkable model.
import * as T from 'three';
import {tower,levels} from './sandsprofile.js';
import {roofDeck,roofBelly} from './sandsroof.js';

export function straitHotel(scene){
 const xyz=[],col=[],glow=[],ids=[];
 const bronze=0x5f605a,cream=0xefe9d9,blue=0x204654;
 function face(a,b,c,d,tint,light=0){
   const k=xyz.length/3;
   const color=new T.Color(tint),lamp=new T.Color(light);
   for(const p of [a,b,c,d]){
     xyz.push(p.x,p.y,p.z);col.push(color.r,color.g,color.b);glow.push(lamp.r,lamp.g,lamp.b)
   }
   ids.push(k,k+1,k+2,k,k+2,k+3)
 }
 for(let i=0;i<3;i++){
   const {p,rear}=tower(i);
   const edge=(u,h)=>p(u,rear(h),h);
   for(let j=0;j<55;j++){
     const l=levels[j],h=levels[j+1],q=h-.68;
     for(const s of [0,1]){
       const a=rear(l),b=rear(h);
       face(p(s,0,l),p(s,10,l),p(s,10,h),p(s,0,h),cream,0x20160f);
       face(p(s,a-10,l),p(s,a,l),p(s,b,h),p(s,b-10,h),cream,0x251b14);
       if(l>66)face(p(s,10,l),p(s,a-10,l),p(s,b-10,h),p(s,10,h),bronze);
       const u=s?.963:.037;
       face(edge(s,l),edge(u,l),edge(u,q),edge(s,q),cream,0x241e17);
     }
     for(let k=0;k<11;k++){
       const u=.037+k*.926/11,v=u+.926/11;
       const n=Math.sin(9117*i+812*k+326*j)*991;
       const t=n-Math.floor(n);
       const pane=[0x1a343e,0x203840,0x38505a,0x496976,0x324a54][Math.floor(5*t)];
       face(edge(u,l),edge(v,l),edge(v,q),edge(u,q),j===22?bronze:pane,t>.77?0xf5b26a:t>.70?0x889aab:0x060c13)
     }
     face(edge(0,q),edge(1,q),edge(1,h),edge(0,h),j===22?bronze:cream,0x15171b);
     face(p(0,0,l),p(1,0,l),p(1,0,h),p(0,0,h),blue,0x1e2126);
     for(const [a,b] of [[0,10],[11,19]])face(p(0,a,l),p(1,a,l),p(1,b,l),p(0,b,l),blue)
   }
   const r=(u,h)=>p(u,24,h);
   face(r(.06,175.2),r(.94,175.2),r(.94,186),r(.06,186),0x243036,0x181a24)
 }
 for(let i=0;i<85;i++){
   const a=-7+i*4,b=a+4;
   for(let j=0;j<8;j++){
     const u=j/8,v=(j+1)/8;
     face(roofBelly(a,u),roofBelly(b,u),roofBelly(b,v),roofBelly(a,v),j>5?0xaaa9a4:0x555b61,0x6a80b1)
   }
   for(const w of [0,1]){
     face(roofDeck(a,w,190.46),roofDeck(b,w,190.46),roofDeck(b,w,192),roofDeck(a,w,192),cream,0xffd280);
   }
   face(roofDeck(a,0,192),roofDeck(b,0,192),roofDeck(b,1,192),roofDeck(a,1,192),bronze);
   if(i>3&&i<67){
     const h=194.5+1.6*Math.sin(i*7.4)+2*Math.cos(i*.32);
     face(roofDeck(a,.71,192),roofDeck(b,.71,192),roofDeck(b,.71,h),roofDeck(a,.71,h+1),0x344535)
   }
 }
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.42,vertexColors:true});
 const light={value:0};
 mat.onBeforeCompile=s=>{
   s.uniforms.afterDark=light;
   s.vertexShader='attribute vec3 lit;varying vec3 lamp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlamp=lit;');
   s.fragmentShader='uniform float afterDark;varying vec3 lamp;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=lamp*afterDark;\n#include <opaque_fragment>');
 };
 const g=new T.BufferGeometry();
 for(const [name,arr] of [['position',xyz],['color',col],['lit',glow]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
 g.setIndex(ids);g.computeVertexNormals();
 const o=new T.Mesh(g,mat);o.name='Sands from the Strait';o.position.y=1.5;scene.add(o);
 return (active,night)=>{o.visible=active;light.value=night*1.55}
}
