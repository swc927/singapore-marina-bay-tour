import * as T from 'three';

const V=(...a)=>new T.Vector3(...a);
const X=V(1,0,0),Z=V(0,0,1);
const {clamp,damp}=T.MathUtils;
const spin=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const circle=new T.Quaternion(),base=new T.Quaternion();
export function createVisitor(scene,gltf,cam,terrain,notify){
 const body=gltf.scene, avatar=new T.Group(),frame=new T.Group();
 scene.add(frame);frame.add(avatar);avatar.add(body);
 const foot=V(),velocity=V(),desired=V(),old=V(),target=V(),unit=V(),orbit=V();
 const joints={};
 const face=body.getObjectByName('Body');
 body.traverse(o=>{
   if(o.isBone)joints[o.name.replace('mixamorig','')]=o;
   if(!o.isMesh)return;
   o.frustumCulled=false;o.receiveShadow=o.castShadow=true;
   const m=o.material;
   if(m.map)m.map.anisotropy=8;
   m.envMapIntensity=.55;
   if(o.name==='Hair'){
     m.transparent=false;m.alphaTest=.42;m.alphaToCoverage=true;m.depthWrite=true;
     m.roughness=.78;
   }
   if(m.normalMap)m.normalScale.setScalar(.83);
 });
 // Remove the captured horizontal travel while retaining hip sway and lift.
 const mixer=new T.AnimationMixer(body);
 const clip=name=>T.AnimationClip.findByName(gltf.animations,name);
 const gait=clip('Walk').clone();
 const hip=gait.tracks.find(t=>t.name==='mixamorigHips.position');
 const len=hip.values.length;
 const stride=hip.values[len-1]-hip.values[2];
 const x0=hip.values[0],sway=hip.values[len-3]-x0;
 for(let i=0;i<len;i+=3){
   const f=hip.times[i/3]/gait.duration;
   hip.values[i]-=x0+f*sway;
 }
 // Subtract a full stride from the forward channel, preserving local movement.
 const z0=hip.values[2];
 for(let i=2;i<len;i+=3)hip.values[i]-=z0+stride*hip.times[(i-2)/3]/gait.duration;
 const walk=mixer.clipAction(gait).play(),idle=mixer.clipAction(clip('Idle')).play();
 walk.weight=0;
 const wave=mixer.clipAction(clip('Wave')).setLoop(T.LoopOnce,1);
 const flightBones=['Head','Spine2','LeftArm','RightArm','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'];
 // Idle, walk and wave all key the same complete skeleton. Undo the custom
 // flight rotations before mixer evaluation, including on constant tracks.
 const pose=flightBones.map(n=>[joints[n],new T.Quaternion()]);
 function tilt(name,axis,angle){
   const bone=joints[name];
   bone.parent.getWorldQuaternion(base).invert().multiply(frame.quaternion);
   const local=unit.copy(axis).applyQuaternion(base);
   bone.quaternion.premultiply(circle.setFromAxisAngle(local,angle));
 }
 // Ground contact only. Solar direction and cast shadows are handled by the scene.
 const shadow=new T.Mesh(new T.PlaneGeometry(1.08,.74),new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
   vertexShader:'varying vec2 coords;void main(){coords=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 coords;void main(){gl_FragColor=vec4(.008,.012,.017,.38*exp(-16.*dot(coords,coords)));}'
 }));
 shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 let flying=false,landing=false,first=false,yaw=0,pitch=-.12,facing=0,zoom=3.12,
   air=0,pace=0,bank=0,elapsed=0,landFlex=0,boost=0,fast=0,gesturing=false;
 const focus=new T.PointLight(0xffe6cf,0,5,2);scene.add(focus);
 const API={
   foot,frame,shadow,focus,get flying(){return flying},get first(){return first},get landing(){return landing},
   place(point,angle,up=false,view=-.12){
     flying=up;air=up?1:0;pace=boost=bank=fast=0;landing=false;
     foot.copy(point);velocity.setScalar(0);facing=yaw=angle;pitch=view;
     zoom=up?4.65:3.5;first=false;wave.stop();gesturing=false;
   },
   look(dx,dy){yaw-=dx*.0041;pitch=clamp(pitch-dy*.0041,-1.47,1.46)},
   distance(n){zoom=clamp(zoom*Math.exp(clamp(n,-150,150)*.0017),1.5,9)},
   switchView(){first=!first},
   toggleFlight(){
     if(landing){landing=false;velocity.setScalar(0);return}
     if(!flying){
       const test=foot.clone();
       terrain.move(test,V(0,.68,0),true);
       if(test.y<foot.y+.3){notify('Overhead obstruction · Move into open space');return}
       flying=true;boost=.44;velocity.y=3.2;gesturing=false;
       return
     }
     const spot=foot.clone();
     if(!terrain.land(spot)){notify('Fly over open ground or a clear deck to land');return}
     landing=true;boost=0;velocity.setScalar(0)
   },
   wave(){
     if(flying)return;
     gesturing=true;
     wave.reset().play();
   },
   update(dt,keys,night,guide=null){
     if(guide?.aim&&first){
       yaw+=spin(yaw,guide.yaw)*(1-Math.exp(-dt*2.3));
       pitch=damp(pitch,guide.pitch,2.3,dt)
     }
     elapsed+=dt;
     const axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b));
     const u=axis('W','S'),v=axis('D','A'),h=axis('E','Q');
     const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight');
     if(keys.has('ArrowLeft'))yaw+=dt*1.8;
     if(keys.has('ArrowRight'))yaw-=dt*1.8;
     pitch=clamp(pitch+dt*(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'))),-1.47,1.46);
     if(landing&&(u||v||h))landing=false;
     const c=Math.cos(yaw),s=Math.sin(yaw);
     const k=flying?Math.cos(pitch):1;
     const speed=flying?(sprint?73:10.5):(sprint?2.45:1.38);
     desired.set(u*s*k-v*c,flying?h+u*Math.sin(pitch)*T.MathUtils.smoothstep(Math.abs(pitch),.15,.42):0,u*c*k+v*s).clampLength(0,1).multiplyScalar(speed);
     if(guide&&!flying)desired.copy(guide.velocity);
     if(boost>0){boost-=dt;desired.y=3.55}
     if(landing){
       const y=terrain.surface(foot.x,foot.z,foot.y+.06);
       if(y===null)landing=false;
       else desired.y=-Math.min(62,Math.max(.85,(foot.y-y)*2.8))
     }
     velocity.lerp(desired,1-Math.exp(-dt*(flying?6.7:16)));
     if(velocity.length()<.012)velocity.setScalar(0);
     old.copy(foot);
     const onFloor=velocity.lengthSq()>0&&terrain.move(foot,desired.copy(velocity).multiplyScalar(dt),flying);
     if(flying&&onFloor&&velocity.y<=0&&boost<=0){
       flying=false;landing=false;landFlex=1;velocity.setScalar(0)
     }else if(landing&&old.distanceToSquared(foot)<.0000001&&dt>.005){
       landing=false;notify('Landing interrupted · Move to a clear surface')
     }
     const horizontal=Math.hypot(foot.x-old.x,foot.z-old.z)/Math.max(dt,.0001);
     let turn=0;
     if(first||horizontal>.028||flying){
       const to=first||flying?yaw:Math.atan2(velocity.x,velocity.z);
       turn=spin(facing,to);facing+=turn*(1-Math.exp(-12*dt))
     }
     bank=damp(bank,clamp(turn*.54+v*.19,-.49,.49),6,dt);
     fast=damp(fast,clamp(horizontal/9,0,1),6,dt);
     air=damp(air,flying?1:0,flying?5:13,dt);
     landFlex=Math.max(0,landFlex-2.5*dt);
     const flex=Math.sin(landFlex*Math.PI);
     pace=damp(pace,!flying?Math.min(1,horizontal/.5):0,13,dt);
     if(flying||horizontal>.08||!wave.isRunning()){gesturing=false;wave.stop()}
     const w=gesturing?clamp(Math.min(wave.time,wave.getClip().duration-wave.time)*4,0,1):0;
     walk.timeScale=clamp(horizontal*gait.duration/stride,.2,2.2);
     walk.weight=pace*(1-w);idle.weight=(1-pace)*(1-w);wave.weight=w;
     for(const [b,q] of pose)if(q.w!==1)b.quaternion.copy(q);
     mixer.update(dt);
     for(const [b,q] of pose)q.copy(b.quaternion);
     const blink=Math.max(0,1-Math.abs((elapsed%4.9)-3.94)/.085);
     for(const side of ['Left','Right']){
       face.morphTargetInfluences[face.morphTargetDictionary['eyeBlink'+side]]=blink;
       face.morphTargetInfluences[face.morphTargetDictionary['mouthSmile'+side]]=w*.52+.074;
     }
     frame.position.copy(foot);
     frame.rotation.y=facing;
     const lean=air*fast*clamp(.98-pitch*.53,.25,1.28);
     avatar.position.set(0,.925+air*(.15+.04*Math.sin(elapsed*2.25))-.078*flex,0);
     avatar.rotation.set(lean,0,-bank*air,'ZXY');
     body.position.set(0,-.92,0);
     if(air>.002||flex>.002){
       tilt('Head',X,-lean*.64);
       tilt('Spine2',X,-lean*.14+.13*flex);
       for(let side of ['Left','Right']){
         const sign=side==='Left'?1:-1;
         tilt(side+'UpLeg',X,-(sign>0?.28:.08)*air-.42*flex);
         tilt(side+'Leg',X,(sign>0?.58:.32)*air+.81*flex);
         tilt(side+'Arm',Z,sign*air*(.39+fast*.51));
         tilt(side+'Arm',X,-lean*.21);
       }
     }
     shadow.visible=!flying;shadow.position.copy(foot);shadow.position.y+=.014;
     const eye=air*.12+1.61+(first?pace*.012*Math.sin(4*Math.PI*walk.time/gait.duration):0);
     target.copy(foot);target.y+=eye;
     orbit.set(s*Math.cos(pitch),Math.sin(pitch),c*Math.cos(pitch));
     const pivot=target.clone();pivot.y-=.54;
     if(first){
       cam.position.copy(target);cam.lookAt(target.add(orbit));frame.visible=false
     }else{
       cam.position.copy(pivot).addScaledVector(orbit,-zoom);
       terrain.camera(pivot,cam.position);
       frame.visible=cam.position.distanceToSquared(pivot)>.48;
       if(!frame.visible)cam.position.copy(target);
       cam.lookAt(target.copy(cam.position).add(orbit))
     }
     focus.position.copy(foot).addScaledVector(orbit,-1.55);focus.position.y+=2.45;
     focus.intensity=frame.visible?1.6+night*3.6:0;
   }
 };
 return API
}
