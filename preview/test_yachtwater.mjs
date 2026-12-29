import assert from 'node:assert/strict';
import * as T from 'three';
import {createBay} from './baywater.js';

globalThis.innerWidth=1280;globalThis.innerHeight=720;
const sheet=createBay(new T.Vector3(1,0,0),new T.Color());
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,16/9,.032,11000);
scene.add(sheet);scene.updateMatrixWorld(true);
const target=sheet.getRenderTarget(),u=sheet.material.uniforms;
// Run the real Three.js reflection camera and clipping math. Stand in for
// the drawing calls to count captures and verify render-state restoration.
let bound=null,captures=0;
const renderer={
 xr:{enabled:false},shadowMap:{autoUpdate:true},autoClear:true,
 state:{buffers:{depth:{setMask(){}}}},
 setRenderTarget(t){bound=t},getRenderTarget(){return bound},
 render(s,c){
   assert.equal(s,scene);assert.equal(c,sheet.getReflectionCamera(camera));
   assert.equal(bound,target);assert(!sheet.visible);captures++
 }
};
function frame(motor){
 const before=captures;
 u.motor.value=motor;u.drive.value=motor?.76:-1;
 sheet.onBeforeRender(renderer,scene,camera);
 assert.equal(captures,before+1);
 assert.equal(bound,null);assert(sheet.visible&&renderer.shadowMap.autoUpdate);
 assert.equal(u.mirrorDepth.value,target.depthTexture);
 assert.equal(!!target.depthTexture,motor===1)
}
const position=new T.Vector3(1840,0,1170);
camera.position.set(1840,2,1200);camera.lookAt(position);camera.updateMatrixWorld();
frame(0);
let depth;
for(const yaw of [0,.61,2.4,-1.7]){
 const turn=new T.Matrix4().makeRotationY(yaw);
 u.hull.value.set(position.x,position.z,Math.cos(yaw),Math.sin(yaw));
 for(const height of [1.68,10.55,24]){
   camera.position.set(26,height,16).applyMatrix4(turn).add(position);
   camera.lookAt(1840,3.24,1170);camera.updateMatrixWorld();
   frame(1);
   depth??=target.depthTexture;
   assert.equal(target.depthTexture,depth);
   const mirror=sheet.getReflectionCamera(camera);
   // Project a chine, cabin, mast and distant object, quantize depth and
   // reconstruct each sample in the yacht's frame with the shader matrix.
   for(const point of [[3.08,.32,2],[-2.4,4,-5],[0,8.2,6],[-60,10,-30]]){
     const local=new T.Vector3(...point);
     const clip=local.clone().applyMatrix4(turn).add(position).project(mirror);
     assert(clip.z>=-1&&clip.z<=1);
     clip.z=Math.round((clip.z+1)*.5*16777215)*2/16777215-1;
     const hit=clip.applyMatrix4(u.mirrorToHull.value);
     assert(hit.distanceTo(local)<.001);
   }
 }
}
frame(0);frame(1);
assert.notEqual(target.depthTexture,depth);
frame(0);sheet.dispose();
console.log('Yacht mirror passed. One pass per frame, projected depth, four headings, three elevations and mode changes.');
