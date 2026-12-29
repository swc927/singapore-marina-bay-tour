import * as T from 'three';
import {tower} from './sandsprofile.js';
import {createSuite} from './suite.js';

// The corridor and its two west-facing examples share Tower 2's real
// transform with Glass flight. Keep the opaque façade out of the interior
// camera, where it would cover the live bay view from behind.
export function guestFloor(scene,cache){
 const suite=createSuite(cache),{group,spawn,windowZ}=suite;
 const {p}=tower(1),wall=p(.589,0,116.04);
 const inward=p(.589,1,116.04).sub(wall);
 const yaw=Math.atan2(-inward.x,-inward.z);
 group.rotation.y=yaw;
 group.position.copy(wall).addScaledVector(inward,windowZ);
 scene.add(group);group.visible=false;group.updateMatrixWorld(true);
 const here=v=>group.worldToLocal(v.clone());
 const world=v=>group.localToWorld(v.clone());
 return {
   get local(){return here},
   get active(){return group.visible},
   enter(visitor,second=false){
     group.visible=true;
     const foot=spawn.clone();if(second)foot.x+=4.5;
     visitor.place(world(foot),yaw+suite.yaw,false,-.077);
     visitor.switchView()
   },
   exit(){group.visible=false},
   name(foot){return suite.roomAt(here(foot))},
   update(dt,foot,night){
     const local=here(foot);
     suite.update(dt,local,night);
     return suite.roomAt(local)
   },
   move(foot,delta){
     foot.copy(world(suite.move(here(foot),here(foot.clone().add(delta)))));
     return true
   },
   camera(a,b){b.copy(world(suite.camera(here(a),here(b))));return b}
 }
}

export function visitorGround(city,floor,boat){
 return {
   move:(...args)=>(boat()?.active&&boat().motor?boat():floor()?.active?floor():city()).move(...args),
   camera:(a,b)=>boat()?.active?(boat().motor?boat().camera(a,b):b):(floor()?.active?floor():city()).camera(a,b),
   land:p=>city().land(p),
   surface:(...args)=>city().surface(...args)
 }
}
