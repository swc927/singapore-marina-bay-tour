// Plant scans from Poly Haven, see SCANS.md. The species, spacing and size
// here are representative. Keep the actual arrival and bridge paths clear.
import * as T from 'three';
import pachira from '../.cache/scans/pachira.json' with {type:'json'};
import ferns from '../.cache/scans/ferns.json' with {type:'json'};
import {arrivalBeds,arrivalBorder} from './arrival.js';
import {scanGeometry} from './palms.js';
import {linkBeds} from './sandsapproach.js';

export function plantHotel(scene,resources){
 const collection=new T.Group();collection.name='Hotel planting';scene.add(collection);
 function sample(name,color=false){
   const t=resources[name+'_1k.jpg']?.clone();
   if(!t)return null;
   t.flipY=false;t.anisotropy=4;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
 }
 const bark=new T.MeshStandardMaterial({map:sample('pachira_aquatica_01_bark_diff',true),
   normalMap:sample('pachira_aquatica_01_bark_nor_gl'),roughness:.79});
 function canopy(key){
   const arm=sample(key+'_arm');
   const mat=new T.MeshStandardMaterial({map:sample(key+'_diff',true),alphaMap:sample(key+'_alpha'),
     normalMap:sample(key+'_nor_gl'),normalScale:new T.Vector2(.58,.58),alphaTest:.34,side:T.DoubleSide,
     roughnessMap:arm,roughness:.94,aoMap:arm,aoMapIntensity:.67});
   mat.customProgramCacheKey=()=> 'hotel-leaf';
   mat.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       // Approximate back light in thin leaves.
       outgoingLight+=diffuseColor.rgb*irradiance*.057*(1.-abs(normal.z)*.48);
       #include <opaque_fragment>`)
   };
   return mat
 }
 const leaves=canopy('pachira_aquatica_01_leaves'),fern=canopy('fern_02');
 let seed=4986;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const batch=(data,mat,sites,label,parent,shadow)=>{
   if(!sites.length)return;
   const mesh=new T.InstancedMesh(scanGeometry(data),mat,sites.length);
   mesh.name='Hotel planting | '+label;
   sites.forEach(([x,z,y,f,yaw,c],i)=>{
     const m=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(f,f,f));
     m.setPosition(x,y,z);mesh.setMatrixAt(i,m);
     mesh.setColorAt(i,new T.Color(c,c*.97,c*.83))
   });
   mesh.userData.noCollision=true;mesh.castShadow=shadow;mesh.receiveShadow=true;
   mesh.computeBoundingSphere();parent.add(mesh)
 };
 const site=([x,z,y],scale)=>[x,z,y,scale,rand()*Math.PI*2,.68+.5*rand()];
 const trees=arrivalBeds.map((p,i)=>site(p,i%3===1?3.6+.9*rand():3.1+1.3*rand()));
 for(const k of [0,1]){
   const sites=trees.filter((p,i)=>Number(i%3===1)===k);
   batch(pachira[2*k],bark,sites,'trunks '+k,collection,true);
   batch(pachira[2*k+1],leaves,sites,'branches '+k,collection,true);
 }
 const hedge=arrivalBorder.map(p=>site(p,.94+.51*rand()));
 const bridge=new T.Group();bridge.name='Bridge understory';scene.add(bridge);
 const rows=linkBeds().map(p=>site(p,1.02+.45*rand()));
 for(let k=0;k<4;k++){
   const lane=(_,i)=>i%4===k;
   batch(ferns[k],fern,hedge.filter(lane),'forecourt '+k,collection,true);
   batch(ferns[k],fern,rows.filter(lane),'bridge '+k,bridge,false)
 }
 const courtCenter=new T.Vector3(11,5,178),bridgeCenter=new T.Vector3(122,17,146);
 return eye=>{
   collection.visible=eye.distanceToSquared(courtCenter)<540*540;
   bridge.visible=eye.distanceToSquared(bridgeCenter)<440*440
 }
}
