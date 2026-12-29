// Heights and crown spacing interpreted from the promenade in photograph 09.
// Local coordinate u is the distance inland, s the distance along the deck.
import * as T from 'three';
import {wharfPoint} from './wharf.js';

export function plantWharf(scene){
 const group=new T.Group();scene.add(group);group.name='Promenade | palms and border planting';
 const v=(...a)=>new T.Vector3(...a),Y=v(0,1,0),tau=2*Math.PI;
 let seed=2024;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pos=[],col=[],indices=[];
 function vertex(p,c,b){
   col.push(c.r*b,c.g*b,c.b*b);pos.push(p.x,p.y,p.z);return pos.length/3-1
 }
 function blade(a,b,c,width,side,tint,gain){
   const j=vertex(a,tint,gain*.43);
   vertex(b.clone().addScaledVector(side,width),tint,gain*.83);
   vertex(b.clone().addScaledVector(side,-width),tint,gain);
   vertex(c,tint,gain*.72);indices.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 function trunk(a,b,r1,r2,tint,n){
   const axis=b.clone().sub(a).normalize();
   const tangent=v(1,0,0).cross(axis).normalize(),normal=tangent.clone().cross(axis);
   const j=pos.length/3;
   for(let i=0;i<n;i++){
     const radial=tangent.clone().multiplyScalar(Math.cos(i*tau/n)).addScaledVector(normal,Math.sin(i*tau/n));
     const b0=.74+.46*rand();
     vertex(a.clone().addScaledVector(radial,r1),tint,b0*.67);
     vertex(b.clone().addScaledVector(radial,r2),tint,b0);
     const k=2*i+j,l=(i+1)%n*2+j;indices.push(k,l,k+1,l,l+1,k+1)
   }
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79});
 const strength={value:0};
 material.onBeforeCompile=s=>{
   s.uniforms.wash=strength;
   s.vertexShader='varying float leafWash;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nleafWash=0.32+0.62*abs(normal.y)+0.35*cos(3.4*position.y);');
   s.fragmentShader='uniform float wash;varying float leafWash;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.25,.9,.58)*leafWash*wash;');
 };
 const plant=new T.Object3D();
 function cluster(places,title){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices);g.computeVertexNormals();
   const obj=new T.InstancedMesh(g,material,places.length);
   obj.receiveShadow=true;obj.castShadow=true;obj.name=title;
   places.forEach(([pt,w,h],i)=>{
     plant.position.copy(pt);plant.scale.set(w,h,w);plant.rotation.y=tau*rand();plant.updateMatrix();
     obj.setMatrixAt(i,plant.matrix);
     obj.setColorAt(i,new T.Color(.81+.23*rand(),.8+.2*rand(),.75+.24*rand()))
   });
   obj.computeBoundingSphere();group.add(obj);
   pos.length=col.length=indices.length=0
 }
 const bark=new T.Color(0xa28a70),heart=new T.Color(0x807749);
 let point=v(0,-.03,0);
 for(let i=0;i<62;i++){
   const t=(i+1)/62,top=v(t*t*.18,9.6*t,-.06*Math.sin(4*t));
   const r=.159+.086*Math.exp(-14*t)+.018*Math.sin(14*t);
   trunk(point,top,r+.005,r-.002,bark.clone().multiplyScalar((.7+rand()*.5)*Math.min(1,.38+7*t)),12);point=top
 }
 trunk(point,point.clone().addScaledVector(Y,.93),.205,.114,heart,12);
 for(let j=0;j<26;j++){
   const b=j*2.39996,age=(j+rand())/26,axis=v(Math.sin(b),0,Math.cos(b)),side=v(axis.z,0,-axis.x);
   const length=(2.6+.98*rand())*(.39+.75*Math.sin(2.7*age));
   const shade=new T.Color(age>.8?0x777531:age<.16?0x92a941:0x54772c);
   shade.multiplyScalar(.76+.68*rand());
   const tip=t=>point.clone().addScaledVector(axis,t*length)
     .addScaledVector(Y,.9-.55*age+t*(4.25-3.55*age)-t*t*(1.55+1.3*age))
     .addScaledVector(side,.18*Math.sin(4*t));
   for(let k=0;k<8;k++)trunk(tip(k/8),tip((k+1)/8),.067-.0077*k,.059-.0072*k,heart,4);
   for(let k=0;k<42;k++)for(const sign of [-1,1]){
     const t=.085+.91*(k+rand())/42;
     const origin=tip(t),len=(.37+.457*Math.sin(Math.PI*t))*(.8+.34*rand());
     const offset=side.clone().multiplyScalar(sign*len*(.84-.43*t)).addScaledVector(axis,len*(.13+.52*t));
     const mid=origin.clone().addScaledVector(offset,.42).addScaledVector(Y,len*(.13-.42*age+.12*rand()));
     const end=origin.clone().add(offset).addScaledVector(Y,len*(.03-1.05*age-.4*rand()));
     blade(origin,mid,end,.035+.017*rand(),axis,shade,.68+.58*rand())
   }
 }
 const palms=[];
 for(let i=3;i<103;i+=6.45){
   if(i>70&&i<80)continue;
   palms.push([wharfPoint(i,15.6),.87+.22*rand(),.79+.24*rand()])
 }
 cluster(palms,'Ringed palm trunks and pinnate foliage');
 for(let i=0;i<57;i++){
   const a=rand()*tau,d=v(Math.sin(a),0,Math.cos(a));
   const p=v((rand()-.5)*.38,-.05,(rand()-.5)*.38),h=.17+.38*rand();
   const end=p.clone().addScaledVector(d,.08+.29*rand()).addScaledVector(Y,h);
   const middle=p.clone().lerp(end,.55).addScaledVector(Y,.12);
   blade(p,middle,end,.044+.036*rand(),v(-d.z,.28,d.x),new T.Color(i%6?0x658442:0x98b650),.71+.56*rand())
 }
 const rows=[];
 for(let s=.15;s<100;s+=.26)if(s<70.6||s>75.55){
   rows.push([wharfPoint(s,9.05+.19*rand(),2.32),.78+.18*rand(),.54+.42*rand()])
 }
 cluster(rows,'Lower promenade | border planting');
 return (day,night)=>{
   strength.value=night*.68;
   material.color.setRGB(1+.22*night,1,.91)
 }
}
