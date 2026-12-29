// Five-cabin Grande 27M study. See YACHT.md for the plan, photographs and design limits.
import * as T from 'three';
import {buildGrande} from './grande.js';
import {buildSalon} from './grandesalon.js';
import {buildSuites} from './grandesuites.js';
import {yachtKit} from './yachtkit.js';
import {destinations,floorPlan,label} from './yachtwalk.js';
import {swellAt} from './swell.js';
import {yachtFinish} from './yachtfinish.js';
import {createWake} from './wake.js';
import {coastMask} from './seacoast.js';

const {PI,sin,cos,abs,hypot}=Math,{clamp,damp}=T.MathUtils;
const V=(...a)=>new T.Vector3(...a),none=new Set();
export function buildMotorYacht(){
 const kit=yachtKit(),{root,block,box,rod,m,blocks}=kit;
 root.name='Grande 27M · five-cabin study';
 buildGrande(kit);buildSuites(kit);buildSalon(kit);
 // The straight companionway and open bulkhead replace the winder on the drawing.
 for(let j=0;j<14;j++){
   const z=-3.60+(j+.5)*3.4/14,y=2.4*(j+1)/14;
   box(m.walnut,0,y-.097,z,1.2,.19,.258,.011);
   box(m.oak,0,y-.013,z,1.17,.029,.252,.007);
   box(m.light,0,y-.06,z-.128,1.05,.011,.01)
 }
 for(const side of [-1,1]){
   const x=.60*side;
   box(m.oak,x,1.20,-1.9,.078,2.40,3.4);
   box(m.cabin.glass,x,2.89,-1.92,.036,.98,3.42);
   rod(m.cabin.chrome,[x,3.4,-.23],[x,3.4,-3.58],.028);
   for(const z of [-.23,-1.9,-3.58])rod(m.cabin.chrome,[x,2.4,z],[x,3.39,z],.021);
   rod(m.gold,[x*.86,.91,-3.57],[x*.86,3.31,-.2],.025)
 }
 box(m.walnut,0,1.19,-.205,1.24,2.38,.058);
 box(m.oak,0,3.59,-3.65,1.24,2.38,.081);
 box(m.light,0,4.68,-3.6,1.1,.025,.022);
 block(2.4,-.62,.62,-3.7,-3.6);
 kit.finish();
 return {root,plan:floorPlan(blocks),m,blocks}
}

export function createMotorYacht(scene,cam,visitor,notify,skyMap){
 const water=scene.children.find(o=>o.material?.uniforms?.coast)?.material.uniforms;
 const chart=water?.coast.value.image||coastMask().image;
 const {root:body,plan,m}=buildMotorYacht(),group=new T.Group();
 group.add(body);group.visible=false;scene.add(group);
 // Reuse the licensed panorama already decoded by the tour. The offshore
 // start skips the full-city environment, but the fittings still need one.
 yachtFinish(m,water,skyMap);
 const polished=[];
 if(skyMap){
   const environment=skyMap.clone();
   environment.mapping=T.EquirectangularReflectionMapping;
   environment.needsUpdate=true;
   body.traverse(o=>{
     const mat=o.material;
     if(mat?.isMeshStandardMaterial&&!mat.userData.cabin&&(mat.metalness>.10||mat.transparent)){
       mat.envMap=environment;mat.envMapRotation.y=-.38;polished.push(mat)
     }
   })
 }
 const wake=createWake(group,swellAt,water,true);
 const local=V(),position=body.position;
 let speed,course,engine,turn,pan,pitch,range,walking,low,blocked,guide,aim;
 const shadow0=visitor.shadow.quaternion.clone();
 function clear(x,z){
   const n=chart.width,i=Math.floor((x+5400)*n/10800),j=Math.floor((z+5400)*n/10800);
   if(x< -1640||x>2440||z< -1240||z>1240)return false;
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
     const k=2*((j+u)*n+i+v);
     if(chart.data[k]!==255||chart.data[k+1]<204)return false
   }
   return true
 }
 function enter(){
   course=325*PI/180;turn=0;engine=.47;speed=6.38;
   walking=low=blocked=false;pan=1.00;pitch=.221;range=32;
   guide=aim=null;
   group.visible=true;position.set(1840,0,1170);body.quaternion.identity();
   local.set(.97,2.4,8.71);visitor.place(local,PI,false,-.115);visitor.switchView();
   wake.reset();
   if(water?.motor)water.motor.value=1
 }
 function exit(){
   if(!group.visible)return;
   group.visible=false;wake.reset();guide=aim=null;
   if(water?.motor)water.motor.value=0;
   visitor.frame.visible=false;visitor.frame.quaternion.identity();
   visitor.shadow.visible=false;visitor.shadow.quaternion.copy(shadow0);
   visitor.focus.intensity=0
 }
 function walkTo(id){
   const target=destinations[id];
   if(!target)return false;
   const path=plan.route(local,target);
   if(!path){notify('No clear route · Step into the aisle');return false}
   guide={path,target,last:local.clone(),still:0};aim=null;
   walking=true;low=false;
   if(!visitor.first)visitor.switchView();
   return true
 }
 function footpath(keys,dt){
   if(!walking)return null;
   if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].some(k=>keys.has(k)))guide=aim=null;
   if(!guide)return aim;
   guide.still=guide.last.distanceToSquared(local)<.000001?guide.still+dt:0;
   guide.last.copy(local);
   if(guide.still>1.25){
     guide=null;notify('Walk paused · Step into the aisle and choose a room again');return null
   }
   const {target,path}=guide;
   while(path.length&&hypot(path[0].x-local.x,path[0].z-local.z)<.098)path.shift();
   if(!path.length){
     guide=null;notify('Arrived · '+target[0]);
     return aim={aim:true,tracking:true,yaw:target[4],pitch:-.18,velocity:V()}
   }
   // Follow the short corner accurately, aim the camera a little farther along.
   const next=path[0],focus=path[Math.min(6,path.length-1)];
   const vel=next.clone().sub(local).setY(0).normalize().multiplyScalar(1.10);
   const h=focus.y-local.y;
   return {velocity:vel,tracking:!guide.free,yaw:Math.atan2(focus.x-local.x,focus.z-local.z),pitch:clamp(h*.73-.17,-.67,.34),aim:!guide.free}
 }
 function update(dt,keys,night,t){
   if(!group.visible)return;
   const pressed=(k,a)=>!walking&&(keys.has('Key'+k)||keys.has('Arrow'+a))?1:0;
   const steer=pressed('D','Right')-pressed('A','Left');
   engine=clamp(engine+dt*(pressed('W','Up')*.31-pressed('S','Down')*.63),0,1);
   turn=damp(turn,.34*steer,3.2,dt);course=(course+turn*dt+PI*2)%(2*PI);
   const target=14.404*engine*(1-.66*abs(turn));
   speed=damp(speed,target,speed>target?1.28:.67,dt);
   if(speed<.02&&engine===0)speed=0;
   const s=sin(course),c=cos(course);
   const x=position.x+s*speed*dt,z=position.z-c*speed*dt;
   const stop=!clear(x,z)||!clear(x+14*s,z-14*c);
   if(stop){
     if(!blocked&&engine)notify('Sea boundary · Steer back and accelerate');
     speed=engine=0
   }else{position.x=x;position.z=z}
   blocked=stop;
   const level=(side,aft)=>swellAt(position.x+c*side-s*aft,position.z+s*side+c*aft,t);
   const bow=level(0,-9),stern=level(0,9),plane=T.MathUtils.smoothstep(speed,4,14);
   position.y=damp(position.y,(bow+stern+level(0,0)*2)*.25+plane*.12,4,dt);
   const lift=damp(body.rotation.x,(bow-stern)/18+.036*plane,3.6,dt);
   const roll=damp(body.rotation.z,(level(2.7,0)-level(-2.7,0))*.087-turn*speed*.022,3,dt);
   body.rotation.set(lift,-course,roll,'YXZ');
   if(m.cabinNight)m.cabinNight.value=night;
   m.light.emissiveIntensity=1.4+night*2.15;
   for(const mat of polished)mat.envMapIntensity=(mat.transparent?.76:1.03)*(1-.88*night);
   wake.update(body,speed,night,t);
   // Run gait and collisions in deck space, then apply one rigid transform
   // to the body, feet, shadow, camera and lamp, including during turns.
   const {foot,frame,shadow,focus}=visitor;
   const world=v=>v.applyQuaternion(body.quaternion).add(position);
   foot.copy(local);frame.quaternion.identity();shadow.quaternion.copy(shadow0);
   visitor.update(dt,walking?keys:none,night,footpath(keys,dt));
   local.copy(foot);
   world(foot);world(frame.position);frame.quaternion.premultiply(body.quaternion);
   world(shadow.position);shadow.quaternion.premultiply(body.quaternion);
   world(cam.position);cam.quaternion.premultiply(body.quaternion);
   if(!walking){
     frame.visible=true;
     const a=course-pan,d=range*(cam.aspect<.95?1.36:1);
     cam.position.set(-sin(a)*cos(pitch),sin(pitch),cos(a)*cos(pitch)).multiplyScalar(d).add(position);
     cam.position.y+=low?1.37:3.54;
     cam.position.y=Math.max(cam.position.y,1.02+swellAt(cam.position.x,cam.position.z,t)*.6);
     cam.lookAt(position.x,position.y+3.24,position.z)
   }
   const ceiling=local.y<.24?2.07:local.y===2.4?4.47:local.y+1.99;
   focus.position.set(local.x*.86,ceiling,local.z-.45);world(focus.position);
   focus.intensity=walking?3.8+night*4.4:2.2+night*3;
 }
 return {
   enter,exit,update,position,walkTo,local,plan,motor:true,
   move:plan.move,camera:plan.camera,
   get walking(){return walking},get guiding(){return !!guide},
   get active(){return group.visible},get low(){return low},get close(){return false},
   get first(){return walking&&visitor.first},
   get status(){
     const name=guide?'To '+guide.target[0]:walking?label(local):'Grande 27M';
     return name+' · '+(blocked?'Turn back':String(Math.round(course*180/PI)%360).padStart(3,'0')+'°')+' · '+(speed*1.94384).toFixed(1)+' kn'
   },
   cancel(){guide=aim=null},
   look(dx,dy){
     if(walking){if(guide)guide.free=true;aim=null;visitor.look(dx,dy);return}
     pan-=dx*.0041;pitch=clamp(pitch+dy*.0041,low?-.02:-.08,1.38)
   },
   distance(d){if(walking)visitor.distance(d);else range=clamp(range*Math.exp(clamp(d,-150,150)*.0017),19,61)},
   toggleView(){if(!walking){walking=true;low=false;if(!visitor.first)visitor.switchView()}else visitor.switchView()},
   toggleHelm(){guide=aim=null;walking=!walking;low=false;if(walking&&!visitor.first)visitor.switchView()},
   toggleWaterline(){walking=false;guide=aim=null;low=!low;pitch=low?.012:.223;range=low?26:32}
 }
}
