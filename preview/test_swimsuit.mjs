import {strict as assert} from 'node:assert';
import fs from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createVisitor} from './visitor.js';

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1024,height:1024});
globalThis.ProgressEvent=class { constructor(type,info){Object.assign(this,info)} };
const raw=fs.readFileSync('.cache/visitor/Visitor.glb');
const model=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'');
const scene=new T.Scene(),cam=new T.PerspectiveCamera();
const V=(...a)=>new T.Vector3(...a);
// The real basin and stroke are covered by test_swimming. A straight test
// lane here isolates skin, outfit and wardrobe changes from hotel geometry.
const pool=new T.Mesh(new T.BufferGeometry());
pool.name='SkyPark | infinity pool';
const points=[];
for(let i=0;i<30;i++)points.push(i*5,0,0,i*5+5,0,0,i*5+5,0,9,i*5,0,9);
pool.geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
scene.add(pool);
const visitor=createVisitor(scene,model,cam,{camera:()=>{},move:()=>false},()=>{});
const cloth=model.scene.getObjectByName('Outfit_original');
const dry=cloth.geometry,dryMat=cloth.material,rig=cloth.skeleton;
const original=dry.attributes.position.array.slice();
visitor.swim();
const suit=cloth.geometry,wetMat=cloth.material;
assert.notEqual(suit,dry);
assert.notEqual(wetMat,dryMat);
assert.equal(wetMat.map,dryMat.map);
assert.equal(cloth.skeleton,rig);
assert.match(wetMat.name,/kneesuit/);
const {position,skinIndex,skinWeight,armPanel}=suit.attributes;
assert.equal(armPanel.count,position.count);
// The seeds address the pinned rig's vertex order. Detect dropped panels,
// missing toe joints and regressions to the original shoe geometry.
assert.equal(suit.index.count/3,11256);
for(const sign of [-1,1]){
  const toe=sign>0?5:9;
  assert.equal(rig.bones[toe].name,sign>0?'mixamorigLeftToeBase':'mixamorigRightToeBase');
  let count=0;
  for(let i=0;i<position.count;i++){
    if(position.getZ(i)>.09&&position.getY(i)<.04&&sign*position.getX(i)>0){
      assert.equal(skinIndex.getY(i),toe);assert.equal(skinWeight.getY(i),1);
      count++
    }
  }
  assert(count>=40)
}
assert(armPanel.array.some(x=>x===1));
assert(suit.index.array.every(x=>x<position.count));
for(const attr of Object.values(suit.attributes))assert(attr.array.every(Number.isFinite));
for(let i=0;i<position.count;i++){
  let sum=0;
  for(let k=0;k<4;k++){
    assert(skinIndex.getComponent(i,k)<rig.bones.length);
    sum+=skinWeight.getComponent(i,k)
  }
  assert(Math.abs(sum-1)<.00001)
}
const step=()=>{
  visitor.update(1/30,new Set(['KeyW']),.45);
  scene.updateMatrixWorld(true);
  for(let i=0;i<position.count;i+=53){
    const point=cloth.localToWorld(cloth.getVertexPosition(i,V()));
    assert(point.distanceTo(visitor.foot)<2.1)
  }
};
for(let i=0;i<48;i++)step();
visitor.switchView();step();assert(!visitor.frame.visible);
visitor.switchView();step();assert(visitor.frame.visible);
for(const exit of [()=>visitor.toggleFlight(),()=>visitor.place(V(),0),()=>visitor.stopSwim()]){
  visitor.swim();step();assert.equal(cloth.geometry,suit);assert.equal(cloth.material,wetMat);
  exit();assert(!visitor.swimming);assert.equal(cloth.geometry,dry);assert.equal(cloth.material,dryMat)
}
assert.deepEqual(dry.attributes.position.array,original);
console.log('Wardrobe passed. Fitted suit, stroke, visibility, footwear, cached swaps and three exits.',suit.index.count/3,'triangles.');
