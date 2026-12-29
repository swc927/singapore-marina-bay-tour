import * as T from 'three';
import assert from 'node:assert/strict';
import {finishSands} from './sandsfinish.js';
import {levels,tower} from './sandsprofile.js';
import {measureBays,patchBays,balconyRooms,roomFinishes} from './rooms17.js';

// The headless exporter needs no canvas. Exercise the procedural atlas
// separately with a recording context, including reuse across elevations.
assert.equal(roomFinishes(),null);
let canvases=0,saves=0;
const panels=[];
const context={
  save(){saves++},restore(){saves--},
  beginPath(){},clip(){},rect(){},stroke(){},fill(){},strokeRect(){},
  fillRect(x,y,w,h){if(w>=512)panels.push([x,y,w,h])},
  lineTo(x,y){assert(Number.isFinite(x+y))},
  ellipse(x,y,a,b,angle){assert(Number.isFinite(x+y+angle)&&a>0&&b>0)}
};
globalThis.document={createElement(name){
  assert.equal(name,'canvas');
  canvases++;
  return {getContext(mode){assert.equal(mode,'2d');return context}};
}};
const atlas=roomFinishes();
delete globalThis.document;
assert(atlas.isCanvasTexture&&atlas.generateMipmaps);
assert.equal(atlas.colorSpace,T.SRGBColorSpace);
assert.equal(atlas.image.width,1024);
assert.equal(atlas.image.height,1024);
assert.equal(saves,0);
assert.deepEqual(panels,[[0,0,512,768],[512,0,512,768],[0,768,512,256],[512,768,512,256]]);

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
assert.equal(shader.uniforms.finishes18.value,atlas);
assert(shader.fragmentShader.includes('textureLod(finishes18'));
assert.equal(shader.fragmentShader.split('#include <opaque_fragment>').length,2);
assert(shader.fragmentShader.indexOf('vec3 room17')>shader.fragmentShader.indexOf('#include <emissivemap_pars_fragment>'));
assert(shader.fragmentShader.indexOf('vec3 room17')<shader.fragmentShader.indexOf('void main()'));
assert(shader.vertexShader.includes('mbsOpening=bayMetric'));
let active=0,excluded=0;
for(const [label,east] of [['west curtain wall',false],['street glazing',false],['recessed balcony doors',true],['silver balcony glazing',true]]){
  const mesh=hotel.getObjectByName('MBS | '+label);
  const g=mesh.geometry;
  if(east){
    const s=source();mesh.material.onBeforeCompile(s);
    assert.equal(s.uniforms.finishes18.value,atlas);
    assert.equal(s.fragmentShader.split('#include <opaque_fragment>').length,2);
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
    // Check the tightest physical clearances for the minibar, beds and
    // window trolley even on the narrower edge of a tapering bay.
    const narrow=Math.min(width,m.getZ(i+2));
    assert(narrow*.56-.708>1.25&&narrow*.56+.708<narrow);
    assert(narrow-.135-2.15>.441);
    assert(.236+.25+1.405+.362<narrow);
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
assert.equal(canvases,1);
assert.equal(hotel.children.length,count);
assert.equal(active,48*(3*11+12+12+14));
console.log('Sands room mapping passed.',active,'glazing bays,',excluded,'excluded panels, six orientations and night-map centres.');
