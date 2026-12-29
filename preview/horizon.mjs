// Compile the actual mapped solids once. Preserve the wall attributes used by
// the Raffles Place shader, including the photographic crop for each block.
import * as T from 'three';
import {gzipSync} from 'node:zlib';
import {prepareFullerton} from './fullerton17.js';
import {createLandscape} from './landscape.js';
import {createSuite} from './suite.js';
import {cityBlocks,createFacades} from './facades.js';
import site from '../models/site.json' with {type:'json'};
import {horizonNames} from './horizon.js';
export function bakeHorizon(){
 const scene=new T.Scene(),parts=[],chunks=[];
 prepareFullerton();
 const dummy=Object.fromEntries(['01','09','22','23','24','28','29','30','31','32','65'].map(id=>[id,new T.Texture()]));
 createFacades(scene,site,dummy);
 const terrain=createLandscape(scene,site,{},cityBlocks(site));
 const meshes=new Map();
 const trees=[],matrix=new T.Matrix4();
 scene.traverse(o=>{
   if(!o.isMesh)return;
   if(o.isInstancedMesh){
     if(o.name.endsWith(' | foliage'))for(let k=0;k<o.count;k++){
       o.getMatrixAt(k,matrix);
       const e=matrix.elements;
       trees.push(e[12],e[13]+e[5]*.62,e[14],e[5])
     }
   }else if(o.parent===terrain||horizonNames.includes(o.name)||o.name.startsWith('Photograph elevations ')||
       ['Esplanade and Millenia roof shells','Shoppes_podium_wave','Shoppes_gallery_vault'].includes(o.name)){
     meshes.set(o.name,o.geometry)
   }
 });
 meshes.set('Crowns',new T.BufferGeometry().setAttribute('tree',new T.Float32BufferAttribute(trees,4)));
 createSuite().group.traverse(m=>{if(m.isMesh)meshes.set(m.geometry.name,m.geometry)});
 for(const [name,geo] of meshes){
   const a=geo.attributes,fields=[];
   const keys=['position','normal','color','building','glassCrop','tree','#'];
   if(name.startsWith('Guest ')||name.startsWith('Photograph '))keys.push('uv','uv1');
   if(geo.index)a['#']=new T.Float32BufferAttribute(geo.index.array,1);
   for(const key of keys){
     if(!a[key])continue;
     const {array,itemSize}=a[key];
     if(!(array instanceof Float32Array)||!array.every(Number.isFinite))throw Error('Invalid horizon '+key);
     fields.push([key,itemSize,array.length]);
     chunks.push(Buffer.from(array.buffer,array.byteOffset,array.byteLength))
   }
   delete a['#'];
   parts.push([name,fields])
 }
 const header=JSON.stringify(parts);
 const bytes=Buffer.concat([Buffer.from(header.padEnd(Math.ceil((header.length+1)/4)*4-1)+'\n'),...chunks]);
 const data=gzipSync(bytes,{level:6});
 console.log('Mapped horizon',parts.length,'batches',data.length,'bytes');
 return data.toString('base64')
}
