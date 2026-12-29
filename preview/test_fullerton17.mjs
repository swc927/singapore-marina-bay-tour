import * as T from 'three';
import assert from 'node:assert/strict';
import {installFullerton,prepareFullerton} from './fullerton17.js';
import {createLandscape} from './landscape.js';
import {createTerrain} from './terrain.js';
import site from '../models/site.json' with {type:'json'};

prepareFullerton();
prepareFullerton(); // Idempotent when another view reuses the imported map.
const scene=new T.Scene();
createLandscape(scene,site);
const update=installFullerton(scene,{}, {'27':new T.Texture()});
const env=createTerrain(scene,{Fullerton:update.walkable});
const light=scene.getObjectByName('Fullerton | Lamp glass').material;
update(0,1);assert(light.emissiveIntensity>4);
update(1,0);assert(light.emissiveIntensity<.2);
for(const g of [update.walkable,scene.getObjectByName('Fullerton | frontage and promenade')]){
  for(const m of g.children){
    assert(m.geometry.attributes.position.array.every(Number.isFinite),m.name);
    assert(m.geometry.index.array.every(x=>x<m.geometry.attributes.position.count),m.name);
  }
}
const start=[-582.05,-324.73],stair=[-612.2,-315.5],centre=[-611.72,-307.75];
assert(Math.abs(env.surface(...start)-2.68)<.001);
assert(Math.abs(env.surface(...stair)-1.78)<.001);
assert.equal(env.surface(...centre),null);
assert.equal(env.surface(-600,-315),null);
const follow=(route,label)=>{
  const [x,z]=route[0],p=new T.Vector3(x,env.surface(x,z),z);
  let distance=0;
  for(const [a,b] of [...route.slice(1),...route.slice(0,-1).reverse()]){
    const step=new T.Vector3(a-p.x,0,b-p.z);
    distance+=step.length();
    env.move(p,step,false);
    assert(Math.hypot(p.x-a,p.z-b)<.015,label+' missed '+[a,b]+' at '+p.toArray());
  }
  console.log(label, distance.toFixed(2),'m outward and back');
};
follow([start,[-594.37,-336.27],[-621.8,-325.61],[-616.91,-287.76]],'Merlion pier and promenade');
follow([[-621.8,-325.61],[-620.48,-330.73],[-626.41,-350.16],[-629.37,-370.3],[-631.16,-396.39],
  [-630.56,-419.22],[-628.73,-437.38],[-624.96,-456.59],[-613.69,-489.19],[-596.1,-520.6],
  [-582.55,-539.2],[-579.1,-543.5]],'Jubilee Bridge');
follow([[-618,-315.5],stair,[-608.8,-315.5]],'Merlion steps');

// Geometry of the two text planes. One is read from the park (-Z),
// the other faces the waterfront (+X). Exercise canvas placement in Node.
globalThis.document={createElement:()=>({getContext:()=>({fillText(){}})})};
const signs=new T.Scene();
installFullerton(signs);
delete globalThis.document;
for(const [title,axis] of [['ONE FULLERTON',[0,0,-1]],['THE FULLERTON HOTEL',[1,0,0]]]){
  const g=signs.getObjectByName('Fullerton | '+title).geometry;
  const u=new T.Vector3().fromBufferAttribute(g.attributes.position,1)
    .sub(new T.Vector3().fromBufferAttribute(g.attributes.position,0));
  const normal=u.cross(new T.Vector3(0,1,0)).normalize();
  assert(normal.dot(new T.Vector3(...axis))>.99,title);
}
