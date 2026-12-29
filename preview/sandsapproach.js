// The eastern hotel approach and the narrow annex beside Tower 3.
// Horizontal control from OSM, see MAP-LICENCE.md. Cross section and
// finishes interpreted from the elevated view in photograph 49.
import {Vector3,SRGBColorSpace,RepeatWrapping} from 'three';
import site from '../models/site.json' with {type:'json'};
const V=(...args)=>new Vector3(...args);
const line=[[43,113.37],[60.11,120.62],[114.68,143.01],[140.55,154.15],
  [171.41,169.15],[176.49,171.21],[181.22,173.14],[191.02,177.12]];
const stations=line.map(([x,z])=>V(x,0,z));
const centre=(i,t)=>stations[i].clone().lerp(stations[i+1],t);
const normals=stations.map((p,i)=>{
  const v=stations[Math.min(i+1,line.length-1)].clone().sub(stations[Math.max(0,i-1)]);
  return V(-v.z,0,v.x).normalize()
});
export const bridgeStart=[160,163.60,116,143.6];
export function approach({mat,quad,cuboid,beam},{glazing,dark,trim,ceramic,lantern,foliage,resources,photos}){
  const tile=resources['grey_tiles_diff_1k.jpg']?.clone();
  if(tile){
    tile.colorSpace=SRGBColorSpace;tile.wrapS=tile.wrapT=RepeatWrapping;tile.repeat.set(54,3);tile.needsUpdate=true
  }
  const path=mat('MBS | garden link walkway',0xd6d5cf,{map:tile??null,metalness:0,roughness:.76},true);
  const curb=mat('MBS | garden link parapets',0xbbb9b0,{roughness:.61},true);
  const bed=mat('MBS | garden link planting',0x415932,{roughness:.98,metalness:0},false,false);
  const h=15.6;
  for(let i=0;i<line.length-1;i++){
    const p=(t,k,y)=>centre(i,t).addScaledVector(normals[i].clone().lerp(normals[i+1],t),k).setY(y);
    const at=(t,k,y)=>p(t,k,h+y);
    const st=stations[i].x,en=stations[i+1].x;
    const uv=(x,v)=>[(x-line[0][0])/(line.at(-1)[0]-line[0][0]),v];
    quad(path,at(0,-3.65,0),at(1,-3.65,0),at(1,3.65,0),at(0,3.65,0),1,
      [uv(st,0),uv(en,0),uv(en,1),uv(st,1)]);
    cuboid(curb,at,0,1,-3.65,3.65,-1.28,-.014,.72);
    const count=Math.ceil(stations[i].distanceTo(stations[i+1])/4.2);
    for(const d of [-1,1]){
      cuboid(curb,at,0,1,2.24*d,3.64*d,0,.57);
      cuboid(bed,at,0,1,2.28*d,3.60*d,.57,.77);
      for(const y of [-.28,1.21])beam(trim,at(0,3.56*d,y),at(1,3.56*d,y),.069);
      beam(lantern,at(0,2.22*d,.46),at(1,2.22*d,.46),.039);
      for(let k=0;k<count;k++){
        const u=(k+.5)/count;
        beam(trim,at(u,3.56*d,.45),at(u,3.56*d,1.21),.062);
        if(!foliage)continue;
        for(let a=0;a<5;a++){
          const b=a*2.4+k;
          const l=1+.41*Math.cos(b*3),v=at(u,2.91*d,.64);
          const q=(w,f)=>v.clone().add(V(.8*w*Math.sin(b)+f*Math.cos(b),f*l,-.8*w*Math.cos(b)+f*Math.sin(b)));
          quad(foliage,q(-.58,0),q(.58,0),q(1,1),q(-1,1),.9,[[0,0],[1,0],[1,1],[0,1]])
        }
      }
    }
    if(i===1||i===3||i===6){
      for(const k of [-1.92,1.92]){
        beam(curb,p(0,k,0),p(0,k,h-1.18),.74,.73,10);
        beam(curb,p(0,k,h-4.8),p(0,k*1.6,h-1.19),.41,.65,8)
      }
    }
  }
  // Geometry on the existing mapped 22 m annex. Preserve the city block
  // for terrain and also provide a complete skin for the standalone GLB.
  const [,height,,outline]=site.buildings.find(row=>row[0]===172482919);
  const pts=outline.map(([x,n])=>V(x,0,-n));
  const fan=mat('MBS | north roof plant',0x374247,{roughness:.66,metalness:.31});
  const face=mat('MBS | north annex',0xffffff,{map:photos['49'],roughness:.44});
  const sample=(x,y)=>[x/1280,1-y/719];
  // Ordered south to north along the five outer bays plus the end.
  const pairs=[[6,9],[5,10],[4,11],[3,12],[2,13],[1,0]];
  for(let i=1;i<pairs.length;i++){
    const [a,b]=pairs[i-1],[c,d]=pairs[i];
    const at=(s,w,y)=>pts[a].clone().lerp(pts[c],s).lerp(pts[b].clone().lerp(pts[d],s),w).setY(y);
    const length=pts[a].distanceTo(pts[c]);
    quad(fan,at(0,0,height+.09),at(1,0,height+.09),at(1,1,height+.09),at(0,1,height+.09));
    for(const k of [-.01,1.01]){
      const segments=Math.ceil(length/3.1);
      for(let n=0;n<segments;n++){
        const s=n/segments,t=(n+1)/segments;
        quad(face,at(s,k,0),at(t,k,0),at(t,k,21),at(s,k,21),.85,
          [sample(980,582),sample(985,581),sample(985,566),sample(980,567)]);
        beam(trim,at(s,k,0),at(s,k,22),.118);
      }
      for(const y of [6,12,18,21.3])beam(dark,at(0,k,y),at(1,k,y),.117);
      cuboid(ceramic,at,0,1,k-.024,k+.024,20.85,22.5,.71)
    }
    // Repeated ring outlines on the rooftop, visible in the aerial.
    const count=Math.max(1,Math.round(length/16));
    for(let n=0;n<count;n++){
      const s=(n+.5)/count;
      const ring=a=>at(s+Math.cos(a)*.44/count,.5+Math.sin(a)*.35,height+.32);
      for(let k=0;k<26;k++)beam(trim,ring(k*Math.PI/13),ring((k+1)*Math.PI/13),.21);
      beam(trim,at(n/count,.02,22.31),at(n/count,.98,22.31),.18);
    }
    if(i===pairs.length-1||i===1){
      const s=i===1?0:1;
      quad(glazing,at(s,0,0),at(s,1,0),at(s,1,height),at(s,0,height));
    }
  }
}

// World-space centres of the two raised beds for the interactive planting.
export function linkBeds(){
  const samples=[];
  for(let i=0;i<line.length-1;i++){
    const count=Math.ceil(stations[i].distanceTo(stations[i+1])/1.45);
    for(const side of [-1,1])for(let k=0;k<count;k++){
      const s=(k+.5)/count;
      const p=centre(i,s).addScaledVector(normals[i].clone().lerp(normals[i+1],s),side*2.95);
      samples.push([p.x,p.z,1.5+15.6+.751])
    }
  }
  return samples
}
