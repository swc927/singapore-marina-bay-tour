import * as T from 'three';
import assert from 'node:assert/strict';
import {finishSands} from './sandsfinish.js';
import {levels,tower} from './sandsprofile.js';
import {measureBays,patchBays,balconyRooms} from './rooms17.js';

const hotel=new T.Group();
const photos=Object.fromEntries(['01','02','06','49','51','52','54','55','58','MBS','MBSnight'].map(s=>[s,new T.Texture()]));
const update=finishSands(hotel,photos);
update(.2,.8);
const count=hotel.children.length;
balconyRooms(hotel,{value:.2},{value:1},()=>{});
const source=()=>({uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,
  fragmentShader:T.ShaderLib.standard.fragmentShader});
const shader=source();
patchBays(shader);
assert(shader.fragmentShader.indexOf('vec3 room17')>shader.fragmentShader.indexOf('#include <emissivemap_pars_fragment>'));
assert(shader.fragmentShader.indexOf('vec3 room17')<shader.fragmentShader.indexOf('void main()'));
assert(shader.vertexShader.includes('mbsOpening=bayMetric'));
let active=0,excluded=0;
for(const [label,east] of [['west curtain wall',false],['street glazing',false],['recessed balcony doors',true],['silver balcony glazing',true]]){
  const mesh=hotel.getObjectByName('MBS | '+label);
  const g=mesh.geometry;
  if(east){
    const s=source();mesh.material.onBeforeCompile(s);
    assert(s.fragmentShader.includes('room17(outgoingLight,vViewPosition,roomDay,roomActive)'));
  }else measureBays(mesh);
  const {position:p,bayFrame:f,bayMetric:m,bayCentre:uv,uv1}=g.attributes;
  for(const att of [f,m,uv])assert(att.count===p.count&&att.array.every(Number.isFinite));
  for(let i=0;i<p.count;i+=4){
    const id=f.getZ(i),height=p.getY(i);
    const eligible=height>=levels[5]&&(height<levels[22]||height>=levels[24]);
    assert.equal(id!==0,eligible);
    if(eligible)active++;else excluded++;
    const vx=f.getX(i),vz=f.getY(i);
    assert(Math.abs(Math.hypot(vx,vz)-1)<1e-5);
    assert.equal(vz<0,east);
    const width=m.getZ(i);
    assert(width>3.7&&width<6.2&&m.getW(i)>2.3);
    assert(Math.abs(vx*width-(p.getX(i+1)-p.getX(i)))<1e-4);
    assert(Math.abs(vz*width-(p.getZ(i+1)-p.getZ(i)))<1e-4);
    let cx=0,cy=0;
    for(let j=i;j<i+4;j++){
      assert.equal(f.getZ(j),id);
      cx+=uv1.getX(j)*.25;cy+=uv1.getY(j)*.25;
      assert.equal(uv.getX(i),uv.getX(j));assert.equal(uv.getY(i),uv.getY(j));
    }
    assert(Math.abs(cx-uv.getX(i))<1e-6&&Math.abs(cy-uv.getY(i))<1e-6);
  }
}
// At normal incidence a ray reaches the rear plane straight ahead. A
// horizontal eye shift changes the apparent position at each depth.
for(let k=0;k<3;k++){
  const {p}=tower(k);
  const centre=p(.5,0,112),axis=p(.6,0,112).sub(centre).normalize();
  const inward=new T.Vector3(axis.z,0,-axis.x);
  const eye=p(.5,-10,112).addScaledVector(axis,1.5);
  const ray=centre.clone().sub(eye).normalize();
  const at=depth=>ray.dot(axis)*depth/ray.dot(inward);
  assert(Math.abs(at(.2)+.03)<1e-6);
  assert(Math.abs(at(7)+1.05)<1e-6);
}
assert.equal(hotel.children.length,count);
assert.equal(active,48*(3*11+12+12+14));
console.log('Sands room mapping passed.',active,'glazing bays,',excluded,'excluded panels, six orientations and night-map centres.');
