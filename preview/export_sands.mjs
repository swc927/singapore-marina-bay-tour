import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {installSkyPark} from './skypark17.js';
import {addArrival} from "./arrival.js";
// Run from the repository root after preparing the photographic and terrain caches.
// Encode the indexed, double-sided PBR surfaces of the hotel, arrival court and SkyPark.
// The same module generates the geometry in the interactive view.
import assert from 'node:assert/strict';
import {readFile,writeFile,rename} from 'node:fs/promises';
import {endianness} from 'node:os';
import sharp from 'sharp';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {finishSands} from './sandsfinish.js';
import references from './references.json' with {type:'json'};

const target='.cache/atlas/Sands-SkyPark.glb';
assert.equal(endianness(),'LE','The binary writer requires little-endian typed arrays.');
const credits=references.filter(r=>['02','49','51','52','54','55','62'].includes(r.id));
assert.equal(credits.length,7,'Regenerate preview/references.json before exporting.');
const gltf={
  asset:{version:'2.0',generator:'Singapore Marina Bay Tour • daytime hotel',
    copyright:'Map geometry © OpenStreetMap contributors (ODbL). Photos by '+credits.map(r=>r.credit+' ('+r.license+')').join(', ')+'.',
    extras:{
      orientation:'Metres. +X east, +Y up, +Z south. Hotel grade at Y=0. For the tour add 1.5 m to Y.',
      scope:'Photo-based architectural reconstruction. Approximate dimensions. No measured hotel scan.',
      photographs:credits,adaptations:'Cropped, tinted and UV-mapped photo regions. Each adaptation retains its source licence.',
      map:'https://www.openstreetmap.org/copyright',
      materials:['Wood Floor Deck, Dimitrios Savva, https://polyhaven.com/a/wood_floor_deck',
        'Grey Tiles, Amal Kumar, https://polyhaven.com/a/grey_tiles',
        'Fern 02, Rob Tuytel and Rico Cilliers, https://polyhaven.com/a/fern_02','https://creativecommons.org/publicdomain/zero/1.0/']
    }},
  scene:0,scenes:[{name:'Marina Bay Sands • daylight',nodes:[]}],
  nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}],
  samplers:[{wrapS:33071,wrapT:33071},{wrapS:10497,wrapT:10497}],textures:[],images:[]
};
const blocks=[];
function view(buffer,target){
  const record={buffer:0,byteOffset:gltf.buffers[0].byteLength,byteLength:buffer.length,target};
  const pad=Buffer.alloc((-buffer.length)&3);
  gltf.buffers[0].byteLength+=buffer.length+pad.length;
  blocks.push(buffer,pad);
  return gltf.bufferViews.push(record)-1
}
function accessor(array,size,position=false){
  const componentType=array instanceof Float32Array?5126:array instanceof Uint16Array?5123:5125;
  const a={bufferView:view(Buffer.from(array.buffer,array.byteOffset,array.byteLength),size===1?34963:34962),
    componentType,count:array.length/size,type:['','SCALAR','VEC2','VEC3'][size]};
  if(position){
    const box=new T.Box3().setFromBufferAttribute(new T.BufferAttribute(array,3));
    a.min=box.min.toArray();a.max=box.max.toArray()
  }
  return gltf.accessors.push(a)-1
}

// Preserve the viewer's gains without writing out-of-range COLOR_0 values.
// A linear multiplier shared by every use of an image is baked into its RGB.
// The remaining per-vertex variation stays in the glTF colour attribute.
const textures=new Map();
async function image(key,file,gain=1,alpha=null,repeat=false){
  const src=sharp('.cache/'+file);
  const {data,info}=await src.removeAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(info.channels,3);
  if(gain!==1){
    const lut=Uint8Array.from({length:256},(_,i)=>{
      const v=i/255,linear=(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*gain;
      return Math.round(255*Math.min(1,linear<=.0031308?12.92*linear:1.055*linear**(1/2.4)-.055))
    });
    for(let i=0;i<data.length;i++)data[i]=lut[data[i]]
  }
  const pixels=sharp(data,{raw:info});
  if(alpha){
    const mask=await sharp('.cache/scans/'+alpha).extractChannel('green').raw().toBuffer();
    assert.equal(mask.length,info.width*info.height);
    pixels.joinChannel(mask,{raw:{width:info.width,height:info.height,channels:1}})
  }
  const bytes=await (alpha?pixels.png():pixels.jpeg({quality:96,chromaSubsampling:'4:4:4'})).toBuffer();
  const source=gltf.images.push({bufferView:view(bytes),mimeType:alpha?'image/png':'image/jpeg',name:key})-1;
  const index=gltf.textures.push({source,sampler:repeat?1:0,name:key})-1;
  textures.set(key,{index,gain,width:info.width,height:info.height});
  const t=new T.Texture();t.name=key;return t
}
const photos={MBS:await image('02 (day crop)','atlas/MBS.jpg',2),MBSnight:new T.Texture()};
for(const [key,gain] of [['49',1.55],['51',1.17],['52',1],['54',2.3],['55',2.1],['62',2]])photos[key]=await image(key,key+'.jpg',gain);
const terrain={};
for(const id of ['grey_tiles_diff','grey_tiles_nor_gl']){
  const name=id+'_1k.jpg';terrain[name]=await image(name,'landscape/'+name,id==='grey_tiles_diff'?1.5:1,null,true)
}
terrain['fern_02_diff_1k.jpg']=await image('Fern 02','scans/fern_02_diff_1k.jpg',1,'fern_02_alpha_1k.jpg');
terrain['fern_02_alpha_1k.jpg']=new T.Texture();
const hotel=new T.Group();
finishSands(hotel,photos,terrain)(1,0);
addArrival(hotel,photos,terrain)(1,0);
// Embed the pool deck timber as well. Keep the observation board
// overlay in its warm base colour and the trunks in bark tones.
terrain['wood_floor_deck_diff_1k.jpg']=await image('Pool deck timber','landscape/wood_floor_deck_diff_1k.jpg',1,null,true);
installSkyPark(null,hotel,{...terrain,'japanese_cedar_planks_diff_1k.jpg':new T.Texture()})(1,0);
const boards=hotel.getObjectByName('SkyPark | observation boards');
boards.material.map=null;
// Expand the two instanced planting batches into ordinary portable meshes.
// Bake the original instance colours before the linear material factors.
function expand(mesh){
  if(!mesh.isInstancedMesh)return mesh;
  const instances=[],matrix=new T.Matrix4(),tint=new T.Color();
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);
    assert(matrix.determinant()>0,mesh.name);
    mesh.getColorAt(i,tint);
    const g=mesh.geometry.clone().applyMatrix4(matrix),c=g.attributes.color;
    for(let k=0;k<c.count;k++)c.setXYZ(k,c.getX(k)*tint.r,c.getY(k)*tint.g,c.getZ(k)*tint.b);
    instances.push(g)
  }
  const baked=new T.Mesh(mergeGeometries(instances),mesh.material);
  baked.name=mesh.name;return baked
}

// Replacement furnishings leave intentionally collapsed indices in shared
// runtime batches. Delete them and any zero-area faces, keeping the same
// original split normals and UV seams on the surviving triangles.
function compact(g){
  const p=g.attributes.position,idx=g.index.array;
  const a=new T.Vector3(),b=a.clone(),c=a.clone();
  const remap=new Int32Array(p.count).fill(-1),from=[],to=[];
  assert(idx.length%3===0&&idx.every(i=>i<p.count));
  for(let i=0;i<idx.length;i+=3){
    a.fromBufferAttribute(p,idx[i]);
    b.fromBufferAttribute(p,idx[i+1]).sub(a);
    c.fromBufferAttribute(p,idx[i+2]).sub(a);
    const area=b.cross(c).lengthSq();
    assert(Number.isFinite(area));
    if(area<1e-19)continue;
    for(let k=i;k<i+3;k++){
      const v=idx[k];
      if(remap[v]<0)remap[v]=from.push(v)-1;
      to.push(remap[v])
    }
  }
  assert(to.length>0);
  if(to.length===idx.length&&from.length===p.count)return;
  for(const [key,attr] of Object.entries(g.attributes)){
    const size=attr.itemSize,copy=new attr.array.constructor(size*from.length);
    for(let i=0;i<from.length;i++){
      for(let k=0;k<size;k++)copy[size*i+k]=attr.array[size*from[i]+k]
    }
    g.setAttribute(key,new T.BufferAttribute(copy,size,attr.normalized))
  }
  g.setIndex(to)
}

const meshes=[];
hotel.updateMatrixWorld(true);
hotel.traverseVisible(source=>{
  if(!source.isMesh)return;
  assert(source.matrixWorld.equals(new T.Matrix4()),source.name);
  assert(!source.material.clippingPlanes?.length,source.name);
  const mesh=expand(source);
  compact(mesh.geometry);
  mesh.material.name=mesh.name;
  meshes.push(mesh)
});
assert(meshes.some(m=>m.name==='SkyPark | folded aluminium faces'));
assert(meshes.some(m=>m.name==='SkyPark | palm pinnate crowns'));
assert(!meshes.some(m=>m.name==='SkyPark | triangular seams'||m.name==='SkyPark | palms and foliage'));
let triangles=0;
for(const mesh of meshes){
  const {geometry:g,material:m,name}=mesh;
  assert(mesh.isMesh&&m.isMeshStandardMaterial&&m.side===T.DoubleSide);
  mesh.updateMatrix();assert(mesh.matrix.equals(new T.Matrix4()));
  const map=m.map&&textures.get(m.map.name);
  assert(!m.map||map,name);
  assert(!m.normalMap||textures.has(m.normalMap.name),name);
  const attrs=g.attributes,colour=m.color.toArray();
  const colors=attrs.color.array.map((v,i)=>v*colour[i%3]/(map?.gain??1));
  assert(colors.every(v=>v>=0&&v<=1),name);
  const attributes={POSITION:accessor(attrs.position.array,3,true),NORMAL:accessor(attrs.normal.array,3),COLOR_0:accessor(colors,3)};
  const pbr={metallicFactor:m.metalness,roughnessFactor:m.roughness,baseColorFactor:[1,1,1,m.opacity]};
  const mat={name,doubleSided:true,pbrMetallicRoughness:pbr};
  if(m.map){
    // JPEGs keep their original top-left origin. Bake the V inversion and
    // tile repetition in UVs so viewers need no texture-transform extension.
    const uv=attrs.uv.array.map((v,i)=>i%2?(1-v)*m.map.repeat.y:v*m.map.repeat.x);
    attributes.TEXCOORD_0=accessor(uv,2);
    pbr.baseColorTexture={index:map.index}
  }
  if(m.normalMap)mat.normalTexture={index:textures.get(m.normalMap.name).index,scale:m.normalScale.x};
  if(m.transparent)mat.alphaMode='BLEND';
  if(m.alphaTest){mat.alphaMode='MASK';mat.alphaCutoff=m.alphaTest}
  const material=gltf.materials.push(mat)-1;
  const indices=accessor(g.index.array,1);
  const n=gltf.meshes.push({name,primitives:[{indices,attributes,material}]})-1;
  gltf.scenes[0].nodes.push(gltf.nodes.push({name,mesh:n})-1);
  triangles+=g.index.count/3
}
const json=Buffer.from(JSON.stringify(gltf)),space=Buffer.alloc((-json.length)&3,32);
const words=(...a)=>Buffer.from(Uint32Array.from(a).buffer);
const binLength=gltf.buffers[0].byteLength,jsonLength=json.length+space.length;
const bytes=Buffer.concat([words(0x46546c67,2,28+jsonLength+binLength,jsonLength,0x4e4f534a),
  json,space,words(binLength,0x004e4942),...blocks]);

// Decode the embedded images with sharp in place of the browser's ImageBitmap.
// Reload bytes from disk, then compare the independent GLTFLoader result against
// the original objects before replacing any earlier verified export.
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>{
  const {data,info}=await sharp(Buffer.from(await blob.arrayBuffer())).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  return {data,width:info.width,height:info.height}
};
const tmp=target+'.tmp';
await writeFile(tmp,bytes);
const disk=await readFile(tmp);
const roundtrip=await new GLTFLoader().parseAsync(disk.buffer.slice(disk.byteOffset,disk.byteOffset+disk.byteLength),'');
assert.equal(roundtrip.scene.children.length,meshes.length);
assert.equal(roundtrip.asset.extras.photographs.length,7);
assert.deepEqual(roundtrip.asset.extras.photographs,credits);
assert.equal(textures.size,11);
for(const [i,mesh] of roundtrip.scene.children.entries()){
  const before=meshes[i],g=mesh.geometry,m=mesh.material,orig=before.material;
  assert.equal(m.name,orig.name);
  assert.equal(m.metalness,orig.metalness);assert.equal(m.roughness,orig.roughness);
  assert.equal(m.side,T.DoubleSide);assert.equal(m.opacity,orig.opacity);
  assert.equal(m.transparent,orig.transparent);assert.equal(m.alphaTest,orig.alphaTest);
  assert.deepEqual(g.index.array,before.geometry.index.array);
  const pos=g.attributes.position,indices=g.index.array;
  const tri=new T.Triangle(),normal=new T.Vector3();
  assert.equal(new Set(indices).size,pos.count,m.name);
  for(let j=0;j<pos.count;j++)
    assert(Math.abs(normal.fromBufferAttribute(g.attributes.normal,j).lengthSq()-1)<.0001,m.name);
  for(let j=0;j<indices.length;j+=3){
    tri.setFromAttributeAndIndices(pos,indices[j],indices[j+1],indices[j+2]);
    assert(tri.getArea()>0,m.name);
  }
  assert(g.index.array.every(k=>k<g.attributes.position.count));
  for(const attr of Object.values(g.attributes)){
    assert.equal(attr.count,g.attributes.position.count);
    assert(attr.array.every(Number.isFinite))
  }
  for(const key of ['position','normal'])assert.deepEqual(g.attributes[key].array,before.geometry.attributes[key].array);
  for(const key of ['map','normalMap']){
    assert.equal(!!m[key],!!orig[key]);
    if(!m[key])continue;
    const expected=textures.get(orig[key].name);
    assert.equal(m[key].image.width,expected.width);assert.equal(m[key].image.height,expected.height);
    assert(!m[key].flipY);
    const uv=before.geometry.attributes.uv.array,r=orig[key].repeat;
    assert(g.attributes.uv.array.every((v,k)=>v===Math.fround(k%2?(1-uv[k])*r.y:uv[k]*r.x)));
    if(orig.alphaTest)assert(m[key].image.data.some((v,k)=>k%4===3&&v===0))
  }
}
await rename(tmp,target);
console.log('Verified',target,bytes.length,'bytes,',meshes.length,'meshes,',triangles,'triangles,',textures.size,'embedded images.');
