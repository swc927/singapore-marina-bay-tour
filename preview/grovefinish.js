// Photographic material samples, their measured corners and licences are in GROVE.md.
import * as THREE from 'three';

// Top left, top right, bottom left and bottom right, in the 1280px photographs.
const foliage = [611,812,655,812,604,1070,677,1070];
const litFoliage = [1048,515,1180,478,1158,872,1260,817];
const funnel = [548,464,702,464,580,683,664,683];
const litFunnel = [910,295,1020,240,976,404,1047,368];

function sample(uv, quad, height, u, t) {
  const mix = THREE.MathUtils.lerp;
  const at = i => mix(mix(quad[i+4],quad[i+6],u),mix(quad[i],quad[i+2],u),t);
  uv.push(at(0)/1280,1-at(1)/height);
}

// Install after scene.js collects the original materials for solar lighting.
// Each shared core material needs just one additional entry in the solar list.
export function finishGrove(grove,photos) {
  const night = photos['37'].clone();
  night.channel=1;
  night.anisotropy=4;
  night.needsUpdate=true;
  const cores=new Set();
  grove.traverse(node=>{
    if(!node.isMesh || !/^(Planted.column|Upper.bowl)/i.test(node.name))return;
    const column=/^Planted/i.test(node.name);
    const g=node.geometry, p=g.attributes.position, normal=g.attributes.normal;
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    const cx=(min.x+max.x)/2, cz=(min.z+max.z)/2;
    const uv=[],uv1=[];
    const shift=column ? Number(node.name.match(/\d+$/)?.[0]||0)%24 : 0;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-cx, z=p.getZ(i)-cz;
      // The GLB has 48 sides. Mirroring the sample at each quarter turn keeps
      // joins continuous. The integer phase follows an existing frame edge.
      const segment=Math.round(24*Math.atan2(z,x)/Math.PI);
      const u=1-Math.abs(((segment+48+shift)%24)/12-1);
      const t=(p.getY(i)-min.y)/(max.y-min.y);
      if(Math.abs(normal.getY(i))>.999){
        // The roof is not visible in the photographs. Give these flat faces
        // a neutral swatch instead of stretching side detail over the disc.
        sample(uv,column?foliage:funnel,column?1707:853,.26,.89);
        sample(uv1,column?litFoliage:litFunnel,961,.26,.89);
      }else{
        sample(uv,column?foliage:funnel,column?1707:853,u,t);
        sample(uv1,column?litFoliage:litFunnel,961,u,t);
      }
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('uv1',new THREE.Float32BufferAttribute(uv1,2));
    const mat=node.material;
    mat.map=photos[column?'36':'35'];
    mat.map.anisotropy=4;
    mat.emissiveMap=night;
    mat.roughness=column?.88:.55;
    // Compensate for the deep shade in both daylight reference crops.
    if(column){
      mat.color.setRGB(2.55,2.95,2.23);
      mat.emissive.set(0xffefd8);
      mat.emissiveIntensity=0;
      mat.bumpMap=mat.map;
      mat.bumpScale=.045;
      cores.add(mat);
    }else{
      mat.color.setRGB(2.15,2.15,2.18);
    }
    mat.needsUpdate=true;
  });
  return [...cores].map(mat=>[mat,.58]);
}
