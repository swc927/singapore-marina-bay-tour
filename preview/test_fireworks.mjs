import assert from 'node:assert/strict';
import * as T from 'three';
import site from '../models/site.json' with {type:'json'};
import {createFireworks,fireworksDuration} from './fireworks.js';

function inside(loop,x,z){
  let within=false;
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const [a,n]=loop[i], [b,m]=loop[j];
    if((n>-z)!==(m>-z)&&x<a+(b-a)*(-z-n)/(m-n))within=!within;
  }
  return within;
}
function exercise(width){
  globalThis.innerWidth=width;
  const scene=new T.Scene(),fx=createFireworks(scene),root=scene.children[0];
  assert(!root.visible);
  fx(0,false);
  assert.equal(root.children.length,0);
  fx(0,true);
  let stars=0,launchers=0,peak=0;
  const emitters=new Set(),parts=[];
  root.traverse(o=>{
    if(!o.isMesh&&!o.isPoints)return;
    parts.push(o);
    assert(o.material.transparent&&!o.material.depthWrite&&o.material.depthTest);
    const attrs=o.geometry.attributes;
    for(const attr of Object.values(attrs)){
      assert(attr.array.every(Number.isFinite));
      if(attr.isInstancedBufferAttribute)assert.equal(attr.count,o.geometry.instanceCount);
    }
    if(!o.isPoints)return;
    for(let i=0;i<attrs.origin.count;i++){
      const p=new T.Vector3().fromBufferAttribute(attrs.origin,i);
      const v=new T.Vector3().fromBufferAttribute(attrs.impulse,i);
      const [start,life,trail,drag]=new T.Vector4().fromBufferAttribute(attrs.cue,i).toArray();
      assert(start<fireworksDuration&&life>0&&trail>0&&drag>=0);
      if(!drag){
        launchers++;
        emitters.add(p.x+','+p.z);
        assert(!site.land.some(([land,...holes])=>
          inside(land,p.x,p.z)&&!holes.some(h=>inside(h,p.x,p.z))));
      }else{
        stars++;
        const t=Math.min(life,Math.log1p(Math.max(0,v.y)*drag/9.81)/drag);
        const d=(1-Math.exp(-drag*t))/drag;
        peak=Math.max(peak,p.y+v.y*d-9.81*(t-d)/drag);
      }
    }
  });
  assert.equal(emitters.size,11);
  assert(peak>225&&peak<280);
  assert(stars>2900);
  const uniforms=parts[0].material.uniforms;
  const visible=()=>parts.map(o=>o.parent.visible);
  fx(8.5,true);const first=visible(),spill=uniforms.bounce.value.clone();
  fx(43.5,true);
  assert.notDeepEqual(visible(),first);
  fx(8.5+fireworksDuration,true);
  assert.deepEqual(visible(),first);
  assert.deepEqual(uniforms.bounce.value,spill);
  assert.equal(uniforms.clock.value,8.5);
  let maxPasses=0;
  for(let i=0;i<fireworksDuration*10;i++){
    fx(i*.1,true);
    maxPasses=Math.max(maxPasses,visible().filter(Boolean).length);
    assert(parts.some(p=>p.isPoints&&p.parent.visible));
  }
  assert(maxPasses<=9);
  fx(2,false);
  assert(!root.visible);
  fx(0,true);assert(root.visible);
  root.traverse(o=>{if(o.material)assert(parts.includes(o))});
  console.log(width,'px fireworks passed.',stars,'stars,',launchers,'comets,',
    emitters.size,'water positions,',peak.toFixed(1),'m peak,',maxPasses,'maximum draw calls per view.');
  return stars;
}
assert(exercise(1280)>exercise(390));
