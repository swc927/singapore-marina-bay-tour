import {mountSigns,signLayer} from './towerlogos.js';
import * as T from 'three';
import {facadeLighting} from './city18.js';
export const horizonNames=['Office envelopes','Metal roof bays','Lower city buildings','Marina Bay Sands podium'];

export async function readHorizon(data){
 const bytes=data.startsWith('./')?await fetch(data).then(async r=>{
   if(!r.ok)throw Error('Unable to load the skyline');
   return new Uint8Array(await r.arrayBuffer())
 }):Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const buffer=await new Response(stream).arrayBuffer(),end=new Uint8Array(buffer).indexOf(10);
 const result={};
 let offset=end+1;
 for(const [key,fields] of JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,0,end)))){
   const g=result[key]=new T.BufferGeometry();
   for(const [name,width,length] of fields){
     const values=new Float32Array(buffer,offset,length);
     if(name==='#')g.setIndex(new T.BufferAttribute(new Uint32Array(values),1));
     else g.setAttribute(name,new T.BufferAttribute(values,width));
     offset+=length*4
   }
 }
 if(offset!==buffer.byteLength)throw Error('Incomplete skyline geometry');
 return result
}

// Distant 3D city for the high rooms, pool and sea. The close street scene
// reuses the very same office vertices when the visitor heads outside.
export function skyline(parent,geometry,photos){
 const finishes=[],tints=[];
 const colours={'Mapped land':0xa8a9a3,'Mapped public parks':0x557743,'Garden and grass boundaries':0x729658,
   'Above-ground roads | approximate width':0x4b5256,Footpaths:0xb3afa4,'Asphalt paths':0x697170,
   'Timber boardwalks':0x8f816a,'Shoppes_podium_wave':0xa8b5bf,'Shoppes_gallery_vault':0x547684};
 for(const [name,g] of Object.entries(geometry)){
   if(name.startsWith('Guest '))continue;
   if(name==='Crowns'){
     const attr=g.attributes.tree,leaf=new T.IcosahedronGeometry(1,0);
     const trees=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({color:0x628a49}),attr.count);
     const m=new T.Matrix4(),c=new T.Color();
     for(let i=0;i<attr.count;i++){
       const h=attr.getW(i)*.44;
       m.makeScale(h,.88*h,h).setPosition(attr.getX(i),attr.getY(i),attr.getZ(i));
       trees.setMatrixAt(i,m);trees.setColorAt(i,c.setScalar(.63+(i%17)*.032))
     }
     parent.add(trees);continue
   }
   if(name===signLayer){tints.push(mountSigns(parent,g,photos));continue}
   if(name.startsWith('Photograph ')){
     const [a,b]=name.split(' ').pop().split('/');
     const map=photos[a],night=b==='32'?photos.skyline:photos[b];
     const env=night?.clone();
     if(env){env.channel=1;env.needsUpdate=true}
     const mat=new T.MeshBasicMaterial({map:map||env,polygonOffset:true,polygonOffsetFactor:-1.35,polygonOffsetUnits:-3});
     tints.push((d,n)=>{
       const next=env&&n>.5?env:map||env;
       if(mat.map!==next){mat.map=next;mat.needsUpdate=true}
       mat.color.setScalar(map?d*.89+(env?.96:.07)*n+.025:.29+.5*n)
     });
     parent.add(new T.Mesh(g,mat));continue
   }
   const i=horizonNames.indexOf(name);
   const color=i<0?(colours[name]??0xababa9):[0x597a8e,0xb0b6b9,0xb7b1a5,0x84999d][i];
   const mat=new T.MeshStandardMaterial({color,vertexColors:!!g.attributes.color,
     metalness:i===0?.31:.12,roughness:i===0?.24:.69});
   if(g.attributes.building)finishes.push(mat);
   const mesh=new T.Mesh(g,mat);mesh.name=name;parent.add(mesh)
 }
 const light=facadeLighting(finishes,{...photos,'32':photos.skyline});
 return (d,n)=>{light(d,n);for(const tint of tints)tint(d,n)}
}
