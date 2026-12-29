// Heights and crown spacing interpreted from the promenade in photograph 09.
// Local coordinate u is the distance inland, s the distance along the deck.
import * as T from 'three';
import {wharfPoint} from './wharf.js';

import fernData from '../.cache/scans/ferns.json' with {type:'json'};

export function scanGeometry(data){
  const g=new T.BufferGeometry();
  for(const [k,attribute,n] of [['p','position',3],['n','normal',3],['uv','uv',2],['i','index',1]]){
    const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(data[k]):Uint8Array.from(atob(data[k]),c=>c.charCodeAt(0));
    if(k==='i')g.setIndex(new T.BufferAttribute(new Uint16Array(raw.buffer),1));
    else g.setAttribute(attribute,new T.BufferAttribute(new Float32Array(raw.buffer),n))
  }
  return g
}

export function plantWharf(scene,resources={}){
 const group=new T.Group();scene.add(group);group.name='Promenade | palms and border planting';
 const v=(...a)=>new T.Vector3(...a),Y=v(0,1,0),tau=2*Math.PI;
 let seed=2024;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function surface(name,colour=false,flip=true){
   const map=resources[name+'_1k.jpg']?.clone();
   if(!map)return null;
   map.flipY=flip;
   map.wrapS=map.wrapT=flip?T.RepeatWrapping:T.ClampToEdgeWrapping;
   map.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;
   map.anisotropy=4;map.needsUpdate=true;
   return map
 }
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
 const strength={value:0},wind={value:0};
 const palmSkin=surface('palm_bark_disp');
 const palmMaterial=new T.MeshStandardMaterial({map:surface('palm_bark_diff',true),bumpMap:palmSkin,bumpScale:.0055,
   displacementMap:palmSkin,displacementScale:.017,displacementBias:-.009,roughness:.84,vertexColors:true});
 const fernARM=surface('fern_02_arm',false,false);
 const fernMaterial=new T.MeshStandardMaterial({map:surface('fern_02_diff',true,false),normalMap:surface('fern_02_nor_gl',false,false),
   normalScale:new T.Vector2(.72,.72),alphaMap:surface('fern_02_alpha',false,false),alphaTest:.43,
   roughnessMap:fernARM,aoMap:fernARM,aoMapIntensity:.78,roughness:.92,side:T.DoubleSide,forceSinglePass:true});
 function illuminate(mat,kind){
   mat.customProgramCacheKey=()=> 'botanical-'+kind;
   mat.onBeforeRender=()=>{wind.value=performance.now()*.001};
   mat.onBeforeCompile=s=>{
     s.uniforms.wash=strength;s.uniforms.breeze=wind;
     const flexible=kind==='fern'?'max(0.,position.y-.09)*.042':kind==='crown'?'length(position.xz)*.027':'0.';
     s.vertexShader='uniform float breeze; varying float leafWash;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float phase=breeze+instanceMatrix[3].x*.59+instanceMatrix[3].z*.19;
       float bend=(${flexible})*(.62*sin(phase+.49*position.x)+.36*sin(2.26*phase+position.z));
       transformed.xz+=vec2(bend,.65*bend);
       leafWash=.34+.60*abs(normal.y)+.27*cos(3.4*position.y);
       ${kind==='trunk'?'leafWash=1.65*exp(-.24*position.y)+.12+.21*normal.x;':''}
       ${kind==='fern'?'leafWash*=1.5*smoothstep(.0,.25,position.y);':''}
     `);
     s.fragmentShader='uniform float wash;varying float leafWash;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.19,.98,.63)*leafWash*wash;');
   }
 }
 illuminate(material,'crown');illuminate(palmMaterial,'trunk');illuminate(fernMaterial,'fern');
 const plant=new T.Object3D();
 function cluster(places,title){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices);g.computeVertexNormals();
   repeated(g,material,places,title);
   pos.length=col.length=indices.length=0
 }
 function repeated(g,mat,places,title){
   if(!places.length)return;
   const obj=new T.InstancedMesh(g,mat,places.length);
   obj.receiveShadow=true;obj.castShadow=true;obj.name=title;
   places.forEach(([pt,w,h],i)=>{
     plant.position.copy(pt);plant.scale.set(w,h,w);plant.rotation.y=tau*rand();plant.updateMatrix();
     obj.setMatrixAt(i,plant.matrix);
     obj.setColorAt(i,new T.Color(.81+.23*rand(),.8+.2*rand(),.75+.24*rand()))
   });
   obj.computeBoundingSphere();group.add(obj)
 }
 // Continuous ridged trunks. A cylindrical unwrap keeps the bark bands
 // horizontal around each stem. Palm roots flare at the paving line.
 const heart=new T.Color(0x807749);
 const tree=new T.BufferGeometry(),uv=[];
 let point;
 for(let i=0;i<=126;i++){
   const t=i/126,y=9.6*t;
   point=v(t*t*.18,y-.025,-.06*Math.sin(4*t));
   const r=.157+.168*Math.exp(-29*t)+.023*Math.sin(14*t)+.069*t**9+.003*Math.cos(391*t);
   for(let j=0;j<=16;j++){
     const a=j*tau/16,rad=r*(1+.015*Math.cos(5*a+t));
     const tint=new T.Color(0xeadaba);
     const k=vertex(point.clone().add(v(Math.sin(a)*rad,0,Math.cos(a)*rad)),tint,(.88+.14*rand())*Math.min(1,.25+4*y));
     uv.push(j/16,y/1.43);
     if(i&&j)indices.push(k-18,k-17,k-1,k-1,k-17,k)
   }
 }
 tree.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 tree.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 tree.setAttribute('color',new T.Float32BufferAttribute(col,3));
 tree.setIndex(indices);tree.computeVertexNormals();
 pos.length=col.length=indices.length=0;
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
 // Use the exact same instance transforms for crowns and stems.
 const state=seed;
 repeated(tree,palmMaterial,palms,'Palm stems | bark and surface relief');
 seed=state;
 cluster(palms,'Palm crowns | pinnate foliage');
 // Vary crown size and stagger fern roots inside the photographed planter.
 const plants=[[],[],[],[]];
 for(let s=.35,i=0;s<99.7;s+=.324+.18*rand(),i++){
   if(s>70.4&&s<75.8)continue;
   const k=i%7===0?i%2:2+i%2,scale=(k<2?.91:1.14)+rand()*.21;
   plants[k].push([wharfPoint(s,8.91+.21*rand(),2.305),scale,(k<2?1.01:1.43)+.36*rand()])
 }
 fernData.forEach((data,i)=>repeated(scanGeometry(data),fernMaterial,plants[i],'Fern 02 | clump '+(i+1)));
 return (day,night)=>{
   strength.value=night*.69;
   fernMaterial.color.setRGB(1.86,1.82,1.34);
   material.color.setRGB(1+.22*night,1,.91)
 }
}
