// Headless CPU coverage of the actual visitor skeleton and rooftop model.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createVisitor} from './visitor.js';
import {installPool} from './poolwater.js';
import {finishSands} from './sandsfinish.js';

globalThis.self=globalThis;
globalThis.innerWidth=1280;
globalThis.createImageBitmap=async()=>({width:1024,height:1024});
globalThis.ProgressEvent=class{constructor(type,info){Object.assign(this,info)}};
const raw=fs.readFileSync('.cache/visitor/Visitor.glb');
const model=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'');
const V=(...a)=>new T.Vector3(...a);
const hotel=new T.Group(),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1.5,.054,11000);
const sky=new T.Group(),bay=new T.Group();
hotel.position.y=1.5;
const photos=Object.fromEntries(['01','02','06','49','51','52','54','55','58','MBS','MBSnight'].map(k=>[k,new T.Texture()]));
finishSands(hotel,photos);scene.add(hotel,bay,sky);
const pool=hotel.getObjectByName('SkyPark | infinity pool');
const p=pool.geometry.attributes.position;
const point=i=>V().fromBufferAttribute(p,i).add(hotel.position);
const edge=point(40),across=point(43).sub(edge).normalize(),along=V(across.z,0,-across.x);
function check(v,margin){
  const s=along.dot(v.clone().sub(edge)),i=Math.floor(s/5);
  assert(s>=margin+.42&&s<=50.02-margin,'crosses pool break '+s);
  const start=point(40+i*4).lerp(point(44+i*4),s/5-i);
  const d=across.dot(v.clone().sub(start));
  assert(d>=margin&&d<=9.43-margin,'crosses rim '+d)
}
const v=createVisitor(scene,model,cam,{move:(a,b)=>{a.add(b);return false},camera:()=>{}},()=>{});
await v.textileReady;
let target=null,passes=0;
const renderer={shadowMap:{autoUpdate:true},extensions:{has:()=>true},
  getRenderTarget:()=>target,setRenderTarget:t=>target=t,render:(s,c)=>{
    if(c.isOrthographicCamera){
      passes++;
      assert(target.depthTexture);
      assert(!s.children.includes(hotel)&&s.children.includes(v.frame));
      assert.equal(v.frame.parent,scene)
    }
  }};
const light=installPool(scene,renderer,hotel,bay,sky,v,V(0,1,0),V());
const bone=n=>model.scene.getObjectByName('mixamorig'+n).getWorldPosition(V());
const step=(dt,...keys)=>v.update(dt,new Set(keys),0);
v.swim();step(0);
const at=v.foot.clone();
assert(v.swimming&&!v.flying&&!v.first&&v.frame.visible&&!v.shadow.visible);
const u=pool.material.uniforms;
light(cam,0,1,0,false);
assert(passes===1&&u.submerged.value===1&&renderer.shadowMap.autoUpdate&&target===null);
v.wave();
for(let i=0;i<60;i++)step(1/30);
assert(v.foot.distanceTo(at)<.001&&v.swimWake.stroke.y===0);
assert(bone('Head').y-bone('Hips').y>.52);
let narrow=2,wide=0;
for(let i=0;i<130;i++){
  step(1/30,'KeyW');
  const head=bone('Head').y-edge.y;
  assert(head>.03&&head<.15);
  if(i<30)continue;
  const span=bone('LeftHand').distanceTo(bone('RightHand'));
  wide=Math.max(wide,span);narrow=Math.min(narrow,span);
  assert(bone('Head').distanceTo(bone('LeftFoot'))>.95);
  assert(Math.abs(bone('Head').y-bone('Hips').y)<.38)
}
assert(wide>.75&&narrow<.20);
assert(v.foot.distanceTo(at)>3.5&&v.foot.distanceTo(at)<5.2);
v.switchView();step(1/60);
assert(!v.frame.visible&&v.first&&cam.position.y>edge.y+.10&&cam.position.y<edge.y+.24);
light(cam,1,1,0,false);assert(passes===1&&u.submerged.value===0);
v.switchView();
for(const key of ['W','A','S','D','W']){
  v.distance(150);v.look(0,key==='S'?300:-90);
  for(let i=0;i<165;i++){
    step(.20,'Key'+key,'ShiftLeft','KeyE');
    check(v.foot,1.41);check(cam.position,.1);
    assert(Math.abs(v.foot.y-edge.y)<.001&&cam.position.y>edge.y);
    assert(cam.quaternion.toArray().every(Number.isFinite))
  }
}
v.toggleFlight();step(1/30);
assert(v.flying&&!v.swimming&&v.foot.y>edge.y&&v.swimWake.stroke.x===0);
v.swim();step(0);v.stopSwim();
assert(!v.swimming&&v.swimWake.stroke.x===0);
v.swim();step(0);v.place(V(),0);step(1/60);
assert(!v.swimming&&!v.flying&&v.shadow.visible);
assert(bone('Head').y>1.42);
console.log('SkyPark swim passed. Tread, stroke, confinement, camera, underwater pass, wake, takeoff and return.');
