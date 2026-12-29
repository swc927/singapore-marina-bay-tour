// Central SkyPark basin. Sample both sides directly from the 10 original
// surface quads before installPool tessellates them for the waves.
import * as T from 'three';
const V=(...a)=>new T.Vector3(...a);
const X=V(1,0,0),{clamp,damp,lerp,smoothstep}=T.MathUtils;

function channel(pool){
  pool.updateWorldMatrix(true,false);
  const p=pool.geometry.attributes.position;
  const point=i=>V().fromBufferAttribute(p,i).applyMatrix4(pool.matrixWorld);
  const bank=Array.from({length:11},(_,i)=>point((10+i)*4));
  const across=point(43).sub(bank[0]),width=across.length();
  across.normalize();
  const along=V(across.z,0,-across.x);
  const stations=bank.map(b=>along.dot(b.clone().sub(bank[0])));
  const length=stations[10];
  const tangent=V(),origin=V();
  function sample(s){
    let i=0;
    while(i<9&&s>stations[i+1])i++;
    return origin.lerpVectors(bank[i],bank[i+1],(s-stations[i])/(stations[i+1]-stations[i]))
  }
  return {
    start(p){
      p.copy(sample(length*.69)).addScaledVector(across,width*.47);
      tangent.subVectors(bank[5],bank[7]);
      return Math.atan2(tangent.x,tangent.z)
    },
    constrain(p,margin){
      const height=p.y;
      const s=clamp(tangent.subVectors(p,bank[0]).dot(along),margin+.44,length-margin);
      const d=clamp(tangent.subVectors(p,sample(s)).dot(across),margin,width-margin);
      p.copy(origin).addScaledVector(across,d);p.y=height
    }
  }
}

// Each key describes upper arm, forearm, thigh and shin directions in
// swimmer space. The heels recover as the hands come in, then kick back
// as the arms extend. Leave room for a glide before the next pull.
const keys=[
  [0,   -.18,-.07,1,  -.26,.04,1,   .05,-.08,-1,  .02,.08,-1],
  [.17,  .68,-.10,.8,  .34,.09,1,   .05,-.1,-1,   .01,.1,-1],
  [.31,  .88,-.28,.1, -.12,-.4,1,   .14,-.21,-1, -.07,.3,-1],
  [.46,  .6,-.63,-.4, -.9,-.1,.3,   .48,-.64,-.7, -.22,.76,-.58],
  [.565, .1,-.6,-.23, -.61,.26,.8,  .59,-.8,-.45, -.28,.83,-.51],
  [.67, -.05,-.45,.68,-.46,.36,1,   .64,-.6,-.82, .49,.43,-.88],
  [.81, -.18,-.07,1,  -.26,.04,1,   .24,-.17,-1,  .15,.15,-1],
  [1,   -.18,-.07,1,  -.26,.04,1,   .05,-.08,-1,  .02,.08,-1]
];
export function createSwimmer(scene,joints,frame,avatar,foot,cam,focus,tilt){
  const pool=scene.getObjectByName('SkyPark | infinity pool');
  let lane=pool&&channel(pool);
  const wake={swimmer:new T.Vector4(),hands:new T.Vector4(),stroke:new T.Vector4(0,0,0,0)};
  let cycle=0,effort=0,time=0;
  const q=new T.Quaternion(),parent=new T.Quaternion(),turn=new T.Quaternion();
  const from=V(),to=V(),rest=V(),target=V(),orbit=V(),wrist=V();
  // This rig's limb segments all extend along local +X. Keep the original
  // roll about that axis and solve parent before child, in world space.
  function direct(bone,direction){
    bone.getWorldQuaternion(q);
    from.copy(X).applyQuaternion(q);
    direction.normalize().applyQuaternion(frame.quaternion);
    turn.setFromUnitVectors(from,direction);
    bone.parent.getWorldQuaternion(parent).invert();
    bone.quaternion.copy(parent).multiply(turn).multiply(q).normalize()
  }
  return {
    wake,
    register(pool){lane=channel(pool)},
    start(){
      if(!lane)throw Error('Load the SkyPark pool before swimming.');
      cycle=effort=time=0;
      return lane.start(foot)
    },
    move(velocity,dt){
      if(!dt||!velocity.lengthSq())return;
      const kick=1+.24*effort*Math.cos((cycle-.82)*Math.PI*2);
      foot.addScaledVector(velocity,dt*kick);
      lane.constrain(foot,1.46)
    },
    pose(dt,horizontal,facing,yaw,pitch,first,zoom,night){
      time+=dt;
      effort=damp(effort,clamp(horizontal/.63,0,1),5,dt);
      cycle=(cycle+dt*(.42+.246*Math.min(1.7,horizontal)))%1;
      const k=keys.findIndex(a=>a[0]>cycle),a=keys[k-1],b=keys[k],f=smoothstep(cycle,a[0],b[0]);
      const pull=.5+.5*Math.cos((cycle-.455)*Math.PI*2);
      const lift=effort*.061*pull+.014*Math.sin(time*3.6);
      const lean=lerp(.24,1.435-.182*pull,effort);
      avatar.rotation.set(lean,0,.027*Math.sin(time*3.1)*(1-.8*effort),'ZXY');
      avatar.position.set(0,0,-.22*effort);
      tilt('Spine2',X,-lean*.165);
      tilt('Neck',X,-lean*.275);
      tilt('Head',X,-lean*.42);
      // Drive buoyancy at the actual skull pivot, including idle hip sway.
      avatar.position.y=foot.y+.053+lift-joints.Head.getWorldPosition(wrist).y;
      for(const sign of [1,-1]){
        const side=sign===1?'Left':'Right';
        const scull=Math.sin(time*4.05),step=sign*Math.sin(time*3.4);
        function aim(name,i,x,y,z){
          rest.set(x*sign,y,z).normalize();
          to.set(sign*lerp(a[i],b[i],f),lerp(a[i+1],b[i+1],f),lerp(a[i+2],b[i+2],f));
          direct(joints[side+name],to.normalize().lerp(rest,1-effort))
        }
        aim('Arm',1,.86,-.43+.09*scull,.22+.14*scull);
        aim('ForeArm',4,.15-.62*scull,.35,.95);
        aim('UpLeg',7,.37,-.57+.19*step,.74+.17*step);
        aim('Leg',10,.09,-.45-.22*step,-.93);
        joints[side+'Hand'].getWorldPosition(wrist);
        if(sign===1){wake.hands.x=wrist.x;wake.hands.y=wrist.z}
        else{wake.hands.z=wrist.x;wake.hands.w=wrist.z}
      }
      wake.swimmer.set(foot.x,foot.z,Math.sin(facing),Math.cos(facing));
      wake.stroke.set(1,effort,time,cycle);
      target.copy(foot);target.y+=.057+lift*.48;
      orbit.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
      frame.visible=!first;
      if(first){
        cam.position.copy(foot);cam.position.y+=.145+lift*.56;
        cam.position.x+=.32*effort*Math.sin(facing);
        cam.position.z+=.32*effort*Math.cos(facing);
        cam.lookAt(target.copy(cam.position).add(orbit))
      }else{
        cam.position.copy(target).addScaledVector(orbit,-zoom);
        cam.position.y=Math.max(cam.position.y,foot.y+.205);
        lane.constrain(cam.position,.17);
        cam.lookAt(target)
      }
      focus.position.copy(cam.position);focus.position.y+=.94;
      focus.intensity=first?0:1.2+night*3.9
    }
  }
}
