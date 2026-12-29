// The two calibrated images have different sightlines and colour casts.
// STADIUM.md records their credits and the parts we can project.
import * as T from 'three';

const southwest=[
  [[608,431],[643,363],[664,357],[703,303],[749,270],[769,265],
   [850,298],[928,344],[807,382],[700,407]],
  [[315,356],[387,311],[455,282],[430,347],[430,361],[447,366],[435,424],[359,394]]
];
const side=[
  [[306,336],[378,287],[445,259],[510,251],[573,252],[640,264],
   [710,281],[790,263],[850,281],[920,315],[1003,378],[972,378],
   [930,349],[868,332],[734,339],[594,330],[435,324]]
];

// Signed distance to the photographic boundaries, in source pixels.
// Keep all samples on the roof and feather towards the original material.
function mask(u,v,polys){
  let result=0;
  for(const poly of polys){
    let inside=false,d=Infinity;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [x,y]=poly[i],[a,b]=poly[j],dx=a-x,dy=b-y;
      if((y>v)!=(b>v) && u<x+(v-y)*dx/dy)inside=!inside;
      const t=T.MathUtils.clamp(((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy),0,1);
      d=Math.min(d,Math.hypot(u-x-t*dx,v-y-t*dy));
    }
    if(inside)result=Math.max(result,T.MathUtils.smoothstep(d,1,8));
  }
  return result;
}

function project(x,y,z,camera,polys){
  const [cx,cy,scale,e,t,range,height]=camera;
  const d=x*Math.sin(t)-y*Math.cos(t), h=z-9;
  const k=scale/(1-(d*Math.cos(e)+h*Math.sin(e))/range);
  const u=cx+k*(x*Math.cos(t)+y*Math.sin(t));
  const v=cy-k*(h*Math.cos(e)-d*Math.sin(e));
  const incidence=(d*Math.cos(e)+(z+129.82857)*Math.sin(e))/208.82857;
  const w=T.MathUtils.smoothstep(incidence,.13,.31)*mask(u,v,polys);
  return [u/1280,1-v/height,w];
}

const A=[628.513265,421.163086,2.53321056,.0684140975,.279199485,2610,738];
const B=[627.644712,408.171495,2.69610627,.0324667212,2.29532525,1526.81883,853];

export function finishStadium(group,photos){
  const fixed=[];
  let mat;
  group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    if(/^SM_Fixed_skin/.test(mesh.name)){
      fixed.push(mesh);
      if(mesh.material.name==='Fixed cladding')mat=mesh.material;
    }
    // Distinguish the dark louvre headers and the lighter framing seen in 43.
    if(/^SM_Giant_louvre_header/.test(mesh.name)){
      mesh.material=mesh.material.clone();
      mesh.material.color.setHex(0x464c5b);
    }
    if(/^SM_Diagonal_flashing/.test(mesh.name)){
      mesh.material=mesh.material.clone();
      mesh.material.color.setHex(0xe5e9ef);
      mesh.material.metalness=.28;
    }
  });
  if(!mat||!photos[43]||!photos[46])return;
  for(const image of [photos[43],photos[46]])image.anisotropy=4;
  const heading=50.2*Math.PI/180, c=Math.cos(heading),s=Math.sin(heading);
  for(const mesh of fixed){
    const p=mesh.geometry.attributes.position;
    const a=[],b=[];
    for(let i=0;i<p.count;i++){
      const east=p.getX(i),north=-p.getZ(i),height=p.getY(i);
      const x=east*c-north*s,y=east*s+north*c;
      a.push(...project(x,y,height,A,southwest));
      b.push(...project(x,y,height,B,side));
    }
    mesh.geometry.setAttribute('viewA',new T.Float32BufferAttribute(a,3));
    mesh.geometry.setAttribute('viewB',new T.Float32BufferAttribute(b,3));
    // The SW projection in the GLB shares a material with the moving panels.
    // Only the fixed skin uses this two-view treatment.
    mesh.material=mat;
  }
  mat.color.setRGB(.327,.35,.385);
  mat.metalness=.24;
  mat.roughness=.46;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.stadSW={value:photos[43]};
    shader.uniforms.stadSide={value:photos[46]};
    const vars='varying vec3 roofA,roofB;\n';
    shader.vertexShader=vars+'attribute vec3 viewA,viewB;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n roofA=viewA;roofB=viewB;');
    shader.fragmentShader=vars+'uniform sampler2D stadSW,stadSide;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`
        #include <map_fragment>
        vec3 sw=texture2D(stadSW,roofA.xy).rgb*vec3(.65,.67,.7);
        vec3 se=texture2D(stadSide,roofB.xy).rgb*vec3(.92,.88,.89);
        diffuseColor.rgb=mix(diffuseColor.rgb,se,roofB.z);
        diffuseColor.rgb=mix(diffuseColor.rgb,sw,roofA.z);
      `);
  };
  mat.customProgramCacheKey=()=>'stadiumPhotoPair';
  mat.needsUpdate=true;
}
