import assert from 'node:assert/strict';
import * as T from 'three';
import {paneIndex,reflectedEye,installVisitorReflection} from './visitorreflection.js';
import {tower} from './sandsprofile.js';

const V=(...p)=>new T.Vector3(...p);
for(let i=0;i<3;i++){
 const {p}=tower(i),mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial());
 mesh.geometry.setFromPoints([p(0,0,20),p(1,0,20),p(1,0,171),p(0,0,171)]);
 mesh.geometry.setIndex([0,1,2,0,2,3]);mesh.position.y=1.5;
 const nearest=paneIndex([mesh]),cam=new T.PerspectiveCamera();
 for(const x of [.19,.57,.86]){
   const centre=p(x,-2.1,116.8),eye=p(x+.027,-6.42,117.1);
   const plane=nearest(centre,eye);
   assert(plane);
   reflectedEye(cam,eye,centre,plane);
   assert(Math.abs(plane.distanceToPoint(eye)+plane.distanceToPoint(cam.position))<1e-6);
   for(const target of [centre,centre.clone().add(V(.25,.72,-.13)),centre.clone().add(V(-.31,-.87,.03))]){
     const hit=plane.intersectLine(new T.Line3(cam.position,target),V());
     const bounce=hit.clone().sub(eye).normalize().reflect(plane.normal);
     assert(bounce.distanceTo(target.clone().sub(hit).normalize())<1e-6);
     const axis=cam.getWorldDirection(V()),t=centre.clone().sub(hit).dot(axis)/bounce.dot(axis);
     const sample=hit.clone().addScaledVector(bounce,t).project(cam);
     const expected=target.clone().project(cam);
     assert(Math.hypot(sample.x-expected.x,sample.y-expected.y)<1e-6);
     assert(Math.max(Math.abs(sample.x),Math.abs(sample.y))<1)
   }
   assert(!nearest(centre,p(x,1,117)),'opposite side of glass');
   assert(!nearest(p(x,-28,118),eye),'out of range')
 }
}
// Exercise target state, first-person visibility and skipped passes using
// a real mesh and camera. WebGL compilation is checked in the viewer.
const scene=new T.Scene(),mat=new T.MeshStandardMaterial(),pane=new T.Mesh(new T.PlaneGeometry(8,8),mat);
pane.name='Arrival | door glazing';
const eye=new T.PerspectiveCamera(),frame=new T.Group(),focus=new T.PointLight();
scene.add(pane,focus,frame);frame.position.z=2;eye.position.set(.6,1.64,2);
frame.visible=false;focus.intensity=0;
const visitor={frame,focus},colour=new T.Color(0x654321);
let count=0,current=null,alpha=.4,fail=false;
const renderer={extensions:{has:()=>true},shadowMap:{autoUpdate:true},
 getClearColor:c=>c.copy(colour),getClearAlpha:()=>alpha,getRenderTarget:()=>current,
 setClearColor:(c,a)=>{colour.set(c);alpha=a},setRenderTarget:t=>{current=t},
 render:(s,c)=>{
   count++;assert(current&&s===scene&&frame.visible&&focus.intensity>0);
   assert(c.layers.test(frame.layers)&&!c.layers.test(pane.layers));
   if(fail)throw Error('test interruption')
 }};
globalThis.innerWidth=999;
const render=installVisitorReflection(scene,renderer,visitor);
const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'};
mat.onBeforeCompile(shader,renderer);
const active=()=>shader.uniforms.figureActive.value;
render(eye,true,.7,()=>assert.equal(active(),1));
render(eye,false,.7,()=>assert.equal(active(),0));
visitor.swimming=true;render(eye,true,.7,()=>assert.equal(active(),0));
assert.equal(count,1);
visitor.swimming=false;fail=true;
assert.throws(()=>render(eye,true,.7,()=>{}),/test interruption/);
assert(!frame.visible&&focus.intensity===0&&renderer.shadowMap.autoUpdate);
assert.equal(colour.getHex(),0x654321);assert.equal(alpha,.4);assert.equal(current,null);assert.equal(active(),0);
console.log('Passed 27 direct ray checks on 3 towers, camera layers, hidden rig, distance, swimming and state restoration.');
