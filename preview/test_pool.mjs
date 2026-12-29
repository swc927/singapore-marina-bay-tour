// Independent geometry, cache and pass-isolation checks. Browser checking is
// still necessary for the shader, moving surface and rendered reflections.
import assert from 'node:assert/strict';
import * as T from 'three';
import {finishSands} from './sandsfinish.js';
import {installPool} from './poolwater.js';
const V=(...a)=>new T.Vector3(...a);
globalThis.innerWidth=1280;
const hotel=new T.Group(),water=new T.Group(),sky=new T.Group(),scene=new T.Scene();
hotel.position.y=1.5;
const photos=Object.fromEntries(['01','02','06','49','51','52','54','55','58','MBS','MBSnight'].map(k=>[k,new T.Texture()]));
finishSands(hotel,photos);
const pool=hotel.getObjectByName('SkyPark | infinity pool');
const old=pool.geometry;
const visitor={frame:new T.Group(),shadow:new T.Group(),focus:{intensity:.9}};
visitor.shadow.visible=false;
scene.add(hotel,sky,water);
const sun=V(0,1,0),eye=new T.PerspectiveCamera(49,1280/720,.24,11000);
const expectedHeight=old.attributes.position.getY(0)+1.5;
const view=(from,to)=>{eye.position.set(...from);eye.lookAt(...to)};
view([63.58,194.05,31.22],[53.58,192.85,29.53]);
const originalTarget={},skyPos=V(42,22,52);
sky.position.copy(skyPos);
let target=originalTarget,calls=0,fail=false;
const renderer={
  extensions:{has:()=>true},shadowMap:{autoUpdate:true},
  getRenderTarget:()=>target,setRenderTarget:t=>target=t,
  render:(s,c)=>{
    ++calls;
    assert.equal(s,scene);
    assert(!pool.visible&&!water.visible&&!visitor.frame.visible&&!visitor.shadow.visible&&!visitor.focus.intensity);
    assert(!renderer.shadowMap.autoUpdate&&target!==originalTarget);
    assert(c.position.equals(sky.position)&&c!==eye);
    assert(Math.abs(c.position.y+eye.position.y-2*expectedHeight)<1e-5);
    // A projected spark and its independently computed reflection must
    // project to the same pixel in the pool camera.
    const spark=V(-370,254,-42);
    const hit=c.position.clone().lerp(spark,(expectedHeight-c.position.y)/(spark.y-c.position.y));
    const a=spark.clone().project(c),b=hit.clone().project(c);
    assert(Math.hypot(a.x-b.x,a.y-b.y)<1e-5);
    assert(a.z>=-1&&a.z<=1);
    assert(hit.clone().setY(expectedHeight-.15).project(c).z < -1);
    if(fail)throw Error('Injected pool render error')
  }
};
const update=installPool(scene,renderer,hotel,water,sky,visitor,sun,new T.Color(0x99bbaa));
const checkRestored=()=>{
  assert(target===originalTarget&&renderer.shadowMap.autoUpdate&&pool.visible&&water.visible);
  assert(visitor.frame.visible&&!visitor.shadow.visible&&visitor.focus.intensity===.9&&sky.position.equals(skyPos))
};
assert.notEqual(pool.geometry,old);
const g=pool.geometry;
assert(g.attributes.position.count>16000);
for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
for(const v of g.attributes.uv.array)assert(v>=0&&v<=1);
assert(g.attributes.normal.getY(0)>.99);
const glass=hotel.getObjectByName('SkyPark | glass safety screen').geometry.attributes.position;
let lowered=0;
for(let i=0;i<glass.count;i++){
  const x=glass.getX(i)+5,z=glass.getZ(i)-177,d=.918*x+.397*z+10.8,s=.397*x-.918*z;
  if(s>73&&s<215&&d<7){
    assert(glass.getY(i)+1.5<expectedHeight);
    lowered++
  }
}
assert(lowered>100);
update(eye,0,1,0,false);checkRestored();assert.equal(calls,1);
const u=pool.material.uniforms;
assert.equal(u.live.value,1);assert.equal(u.picture.value,photos['51']);
update(eye,1,1,0,false,1);assert.equal(calls,1);assert.equal(u.breeze.value,1);
sun.set(-1,-.03,0).normalize();
update(eye,2,0,1,false);assert.equal(calls,2);
update(eye,3,0,1,true);assert.equal(calls,3);
update(eye,3.001,0,1,true);assert.equal(calls,3);
update(eye,3.05,0,1,true);assert.equal(calls,4);
update(eye,3.07,0,1,false);assert.equal(calls,5);
fail=true;eye.position.x+=.35;
assert.throws(()=>update(eye,4,0,1,false),/Injected/);
checkRestored();
view([-365,8,25],[0,7,61]);update(eye,5,1,0,false);
assert.equal(u.live.value,0);
view([-565,232,25],[0,187,61]);update(eye,6,1,0,false);
assert.equal(u.live.value,0);
view([63,195,28],[72,212,29]);update(eye,7,1,0,false);assert.equal(u.live.value,0);
console.log('Pool shape, service rail, clipped spark projection, visibility gates, time refresh and state restoration passed.');
