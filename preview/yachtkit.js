// Shared local-space joinery. All dimensions, including texture repeats, are metres.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function grain(kind){
 const n=512,data=new Uint8Array(4*n*n);
 let seed=1272;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
 const fibres=Array.from({length:n},()=>rand());
 const {sin,cos,PI}=Math;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let v=i*2*PI/n,u=j*2*PI/n;
   const t=v+.017*sin(4*u+sin(v))+.024*sin(u-4*v);
   let light=0;
   if(kind==='teak'){
     const joint=(j+((i>>5)%4)*128)%n;
     light=211+fibres[i]*14+16*fibres[i>>5]+rand()*17+7*sin(91*t);
     if(i%32<2||joint<1)light=78+rand()*28;
     if(i%32===2)light=242;
   }else if(kind==='linen')light=226+rand()*36+((i+j)%2)*11+sin(u*128)*5;
   else if(kind==='marble'){
     const d=.74*sin(2*v+u)+.22*sin(4*u-3*v)+.07*cos(17*v+3*u)+.026*sin(u*51+v*45)+rand()*.014;
     light=240+8*sin(u+v*2)-Math.exp(-Math.abs(d)*38)*55-Math.exp(-Math.abs(d)*6)*26+rand()*6;
   }else light=213+fibres[i]*18+12*sin(37*t+.78*sin(19*v))+7*sin(93*t)+11*sin(7*t)+rand()*12;
   const k=(j*n+i)*4;data[k]=data[k+1]=data[k+2]=Math.min(255,light);data[k+3]=255
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex
}
export function yachtKit(){
 const root=new T.Group(),blocks=[],palette=new Map(),V=(...a)=>new T.Vector3(...a);
 const surface=(color,roughness=.54,metalness=0,other={})=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...other});
 const timber=grain('wood'),linen=grain('linen'),marble=grain('marble');
 const glass=(color,opacity)=>surface(color,.09,.48,{transparent:true,depthWrite:false,opacity,envMapIntensity:1.25});
 const m={
   teak:surface(0xf1c28b,.62,0,{map:grain('teak')}),oak:surface(0xd9b696,.51,0,{map:timber}),
   walnut:surface(0x996e55,.34,0,{map:timber}),lacquer:surface(0x34262a,.17,.16),
   ivory:surface(0xfff7e9,.41),sand:surface(0xe1cbb4,.74,0,{map:linen}),
   leather:surface(0xfbf6ef,.49,0,{map:linen}),stone:surface(0x716865,.31,.12,{map:marble}),
   marble:surface(0xfffcf6,.26,0,{map:marble}),carpet:surface(0xdacfc5,.97,0,{map:linen}),
   glass:glass(0x87a6b5,.235),tint:glass(0x112633,.60),black:surface(0x131b20,.29,.15),
   chrome:surface(0xecf0f4,.115,.94),gold:surface(0xeac28b,.27,.78),hull:surface(0x565358,.165,.65),
   navy:surface(0x193451,.58),light:surface(0xffe7be,.3,0,{emissive:0xffcc88,emissiveIntensity:2.2}),
   screen:surface(0x0b1929,.13,.21,{emissive:0x073451,emissiveIntensity:1.15})
 };
 function mesh(mat,geometry){
   if(typeof mat==='number'||typeof mat==='string'){
     if(!palette.has(mat))palette.set(mat,surface(mat));
     mat=palette.get(mat)
   }
   if(!mat)throw Error('Missing yacht material');
   const part=new T.Mesh(geometry,mat);root.add(part);return part
 }
 function box(mat,x,y,z,w,h,d,r=0,yaw=0){
   const g=r>0?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2,h/2,d/2)):new T.BoxGeometry(w,h,d);
   if(mat.map&&mat.map.isDataTexture){
     const {position:p,normal:n,uv}=g.attributes;
     for(let i=0;i<p.count;i++){
       const a=Math.abs(n.getY(i))>.65;
       const u=Math.abs(n.getX(i))>.68?p.getZ(i):p.getX(i),v=a?p.getZ(i):p.getY(i);
       uv.setXY(i,u*(mat===m.teak?.57:1)+.5,v*(mat===m.teak?.30:.55)+.5)
     }
   }
   const b=mesh(mat,g);b.position.set(x,y,z);b.rotation.y=yaw;return b
 }
 function ball(mat,x,y,z,rx,ry,rz){
   const a=mesh(mat,new T.SphereGeometry(1,16,10));
   a.position.set(x,y,z);a.scale.set(rx,ry,rz);return a
 }
 function rod(mat,a,b,r,n=10){
   const from=V(...a),to=V(...b);
   const c=mesh(mat,new T.CylinderGeometry(r,r,from.distanceTo(to),n));
   c.position.lerpVectors(from,to,.5);c.quaternion.setFromUnitVectors(V(0,1,0),to.sub(from).normalize());return c
 }
 function block(y,x0,x1,z0,z1){
   blocks.push({y,x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1)})
 }
 // Bake static transforms only once. Animation and the avatar stay separate.
 function finish(){
   const batches=new Map(),remove=[];
   root.updateMatrixWorld(true);
   root.traverse(o=>{
     if(!o.isMesh||Array.isArray(o.material)||o.userData.dynamic)return;
     const mat=o.material,src=o.geometry;
     const g=src.index?src.toNonIndexed():src.clone();
     if(!g.attributes.normal)g.computeVertexNormals();
     if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
     for(const k in g.attributes)if(!['position','normal','uv'].includes(k)&&!(mat.vertexColors&&k==='color'))g.deleteAttribute(k);
     g.applyMatrix4(o.matrixWorld);
     if(!batches.has(mat))batches.set(mat,[]);
     batches.get(mat).push(g);remove.push(o);
   });
   for(const o of remove)o.removeFromParent();
   for(const [mat,parts] of batches){
     const obj=mesh(mat,mergeGeometries(parts));obj.receiveShadow=true;
     obj.castShadow=!mat.transparent&&mat!==m.light;
     obj.geometry.computeBoundingSphere()
   }
 }
 return {root,m,box,rod,ball,mesh,block,blocks,finish}
}
