// No asset downloads. Check measurable geometry and the fixed west photo fit.
import assert from 'node:assert/strict';
import * as T from 'three';
import {levels,width,projection,tower,westLens,westView} from './sandsprofile.js';
import {finishSands} from './sandsfinish.js';
import {soffitHeight} from './sandsroof.js';
const ref=[
 [[1266,178,1573,164],[1296,652,1575,649],[1300,755,1575,751]],
 [[780,191,1083,182],[809,661,1086,658],[815,767,1086,762]],
 [[310,198,602,192],[339,679,604,676],[343,773,606,770]]
];
const near=(a,b,t=.0001)=>assert(Math.abs(a-b)<t,a+' vs '+b);
const cam=new T.PerspectiveCamera(52,1,.5,11000);
cam.position.set(...westView[0]);cam.lookAt(...westView[1]);cam.updateMatrixWorld();
const w=1692,h=948;
westLens(cam,w,h);
assert(levels.every((v,i)=>i===0||v>levels[i-1]));
near(width(levels[5]),55);near(width(levels[55]),66);
near(projection(levels[5]),1.2);near(projection(levels[55]),1.2);
near(projection((levels[5]+levels[55])/2),.6);
const errors=[[],[]];
for(let j=0;j<3;j++){
  const {p,rear}=tower(j);
  near(rear(0)-26,[40,20,10][j]);
  assert(levels.every(y=>rear(y)>26));
  for(const [r,index] of [55,23,15].entries())for(const u of [0,1]){
    const pt=p(u,0,levels[index]);
    pt.y+=1.5;pt.project(cam);
    const dx=(pt.x+1)*w/2-ref[j][r][u*2],dy=(1-pt.y)*h/2-ref[j][r][u*2+1];
    errors[r===2?1:0].push(dx*dx+dy*dy);
  }
}
const rms=errors.map(e=>Math.sqrt(e.reduce((a,b)=>a+b,0)/e.length));
console.log('West crop point RMS, 12 fitted and 6 excluded (px)',...rms.map(n=>n.toFixed(2)));
assert(rms[0]<21&&rms[1]<22);
const g=new T.Group();
const photos=Object.fromEntries(['01','02','06','49','51','52','54','55','58','MBS','MBSnight'].map(k=>[k,new T.Texture()]));
const update=finishSands(g,photos);
const points=name=>g.getObjectByName(name).geometry.attributes.position;
const vertex=(a,i)=>new T.Vector3().fromBufferAttribute(a,i);
assert.equal(points('MBS | frameless glass fins').count,3*50*12*4);
const shell=points('SkyPark | aluminium shell');
for(let i=0;i<shell.count;i++){
  const q=vertex(shell,i),y=soffitHeight(q.x,q.z);
  assert(y!==null);near(q.y,y,.015)
}
// Verify contact with the actual triangles, not just the analytical formula.
const mounts=points('MBS | inclined circular supports');
assert.equal(mounts.count,36*12*4);
const ray=new T.Raycaster();
const skin=g.getObjectByName('SkyPark | aluminium shell');
for(let i=0;i<mounts.count;i+=48){
  const tip=vertex(mounts,i+2).lerp(vertex(mounts,i+26),.5);
  ray.set(tip.clone().setY(175),new T.Vector3(0,1,0));
  const hit=ray.intersectObject(skin,false)[0];
  assert(hit&&hit.point.y<=tip.y&&tip.y-hit.point.y<.65,'Detached roof support')
}
const area=name=>{
  const geo=g.getObjectByName(name).geometry,a=geo.attributes.position,idx=geo.index.array;
  let sum=0;
  for(let i=0;i<idx.length;i+=3)sum+=new T.Triangle(...[0,1,2].map(k=>vertex(a,idx[i+k]))).getArea();
  return sum
};
const terrace=area('SkyPark | terrace'),pool=area('SkyPark | infinity pool');
near(terrace,12408,240);near(pool,1400,25);
console.log('36 roof contacts,',shell.count,'shell vertices. Terrace and pool plan areas (m²)',terrace.toFixed(1),pool.toFixed(1));
for(const mesh of g.children){
  const a=mesh.geometry.attributes;
  for(const [key,attr] of Object.entries(a))if(key.startsWith('uv')){
    assert.equal(attr.count,a.position.count);
    assert(attr.array.every(v=>v>=0&&v<=1),mesh.name)
  }
}
const dusk=g.children.filter(m=>m.material.emissive.getHex());
update(1,0);assert(dusk.every(m=>m.material.emissiveIntensity===0));
update(0,1);assert(dusk.length>=10&&dusk.every(m=>m.material.emissiveIntensity>0));
console.log('Texture bounds and day/night switching passed.');
