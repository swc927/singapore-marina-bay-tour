// Additive sailing layer for the existing Mixamo rig. The stance, reach and
// amount of counter-roll are fitted to this cockpit and this character.
// The left hand uses a dagger grip, with the little finger towards the joint.
// https://www.ukmirrorsailing.com/index.php?Itemid=953&id=1772&option=com_content&view=article
import * as T from 'three';

const {clamp}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion();
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);

export function createHelm(joints,frame,avatar){
 const saved=[],rest=V(),forward=Q(),inverse=Q();
 const bone=name=>{
   const b=joints[name];
   saved.push([b,Q()]);return b
 };
 const head=bone('Head'),neck=bone('Neck'),back=bone('Spine'),ribs=bone('Spine2');
 const chain=(upper,lower,end)=>({
   upper:bone(upper),lower:bone(lower),end:bone(end),
   a:joints[lower].position.length(),b:joints[end].position.length()
 });
 const legs=['Left','Right'].map((side,i)=>({
   ...chain(side+'UpLeg',side+'Leg',side+'Foot'),
   // A staggered stance, both soles on the same cockpit floor.
   ankle:i?V(-.183,.102,-.143):V(.166,.103,.05),
   pole:V(i?-.2:.22,0,1),flat:Q()
 }));
 const left=chain('LeftArm','LeftForeArm','LeftHand');
 const right=chain('RightArm','RightForeArm','RightHand');
 const fingers=['Index','Middle','Ring','Pinky'].map(name=>
   [1,2,3].map(i=>bone('LeftHand'+name+i)));
 const thumb=bone('LeftHandThumb2');
 const palm=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(Z,V(-1,0,0),V(0,-1,0)));
 const gripOffset=V(.094,.031,.012);
 let active=false,planted=false,collar;
 function restore(){
   if(!active)return;
   avatar.position.copy(rest);
   for(const [b,q] of saved)b.quaternion.copy(q);
   collar.visible=false;active=false
 }
 function release(){restore();planted=false}

 // Solve in the boat-aligned frame. All bones keep their authored lengths.
 // A pole chooses the stable bend direction even when the yacht changes tack.
 const start=V(),axis=V(),bend=V(),mid=V(),target=V(),before=V(),after=V();
 const point=V(),pole=V(),q=Q(),rot=Q(),base=Q();
 function setWorld(b,rotation){
   b.parent.getWorldQuaternion(base).invert();
   b.quaternion.multiplyQuaternions(base,rotation)
 }
 function tilt(b,around,angle){
   b.getWorldQuaternion(q);
   rot.setFromAxisAngle(axis.copy(around).applyQuaternion(forward),angle);
   setWorld(b,q.premultiply(rot))
 }
 function align(b,child,dest){
   b.getWorldPosition(start);
   child.getWorldPosition(before).sub(start).normalize();
   after.copy(dest).sub(start).normalize();
   rot.setFromUnitVectors(before,after);
   setWorld(b,b.getWorldQuaternion(q).premultiply(rot))
 }
 function solve({upper,lower,end,a,b},goal,direction){
   upper.getWorldPosition(start);
   axis.copy(goal).sub(start);
   const d=clamp(axis.length(),Math.abs(a-b)+1e-5,a+b-1e-5);
   axis.normalize();
   const along=(a*a-b*b+d*d)/(2*d);
   bend.copy(direction).applyQuaternion(forward);
   bend.addScaledVector(axis,-axis.dot(bend)).normalize();
   mid.copy(start).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
   target.copy(start).addScaledVector(axis,d);
   align(upper,lower,mid);align(lower,end,target)
 }
 const wrist=V(),hand=Q();
 function helm({t,heel,turn,pitch,grip}){
   restore();
   rest.copy(avatar.position);
   for(const [b,snapshot] of saved)snapshot.copy(b.quaternion);
   collar??=flotationCollar(ribs);
   collar.visible=true;active=true;
   frame.getWorldQuaternion(forward);inverse.copy(forward).invert();
   if(!planted){
     for(const leg of legs)leg.end.getWorldQuaternion(leg.flat).premultiply(inverse);
     planted=true
   }

   const roll=clamp(heel,-.51,.51),trim=clamp(pitch,-.24,.24);
   const steer=clamp(turn,-1,1);
   const flex=.073+.048*Math.abs(roll)+.057*Math.abs(trim)+.015*Math.abs(steer);
   avatar.position.y-=flex;
   avatar.position.x-=.089*roll+.025*steer;
   avatar.position.z+=.013+.075*trim;
   tilt(back,Z,.32*roll);
   tilt(back,X,.105+.34*trim);
   tilt(ribs,Y,.072-.09*steer);
   tilt(ribs,Z,.16*roll+.045*steer);
   tilt(neck,X,-.053+.12*trim);
   tilt(head,Z,.29*roll);
   tilt(head,Y,-.37*steer+.066*Math.sin(t*.73)+.035*Math.sin(t*1.93));
   tilt(head,X,-.036+.017*Math.sin(t*1.17));

   // The legs of this rig descend from Spine. Solve them after the lean.
   for(const leg of legs){
     solve(leg,point.copy(leg.ankle).applyMatrix4(frame.matrixWorld),leg.pole);
     setWorld(leg.end,q.multiplyQuaternions(forward,leg.flat))
   }

   // Pivot the hand around the shaft, then solve to the displaced wrist.
   hand.setFromAxisAngle(Y,.18-.4*steer).multiply(palm).premultiply(forward);
   wrist.copy(gripOffset).applyQuaternion(hand).negate().add(grip);
   solve(left,wrist,pole.set(.58,-.8,-1));
   setWorld(left.end,hand);
   for(const [i,[first,middle,last]] of fingers.entries()){
     first.quaternion.setFromAxisAngle(Z,.79-.071*i);
     middle.quaternion.setFromAxisAngle(Z,1.35+.054*i);
     last.quaternion.setFromAxisAngle(Z,.91)
   }
   thumb.rotateZ(.44);

   // The free arm opens as the deck heels. Preserve its animated hand.
   point.set(-.278-.124*Math.abs(roll)-.028*Math.sin(t*1.4),
     .936+.061*Math.abs(steer),.147+.049*steer+.024*Math.sin(t*1.07));
   solve(right,point.applyMatrix4(frame.matrixWorld),pole.set(-.8,-.6,-1))
 }
 return {helm,restore,release}
}

// The paired red lobes and dark waist webbing take their proportions from
// public Singapore sailing previews oUvgnAHg2TE and KpJbwo4sjYk. The
// unbranded mesh is attached only when first boarding, in chest space.
function flotationCollar(chest){
 const positions=[],colours=[],indices=[];
 const red=0xd22a16,binding=0x441922,webbing=0x192129,tape=0xe9e5d2;
 const paint=new T.Color(),at=V(),width=V(),out=V(),along=V();
 function profile(steps,centre,halfWidth,depth,colour,strap=false){
   const offset=positions.length/3,ring=16;
   for(let i=0;i<=steps;i++){
     const t=i/steps;
     const p=centre.getPoint(t);
     centre.getTangent(t,along);
     if(strap)width.copy(Y);
     else width.copy(X).addScaledVector(along,-along.x).normalize();
     out.crossVectors(width,along).normalize();
     for(let j=0;j<ring;j++){
       const angle=Math.PI*2*j/ring;
       const shape=x=>Math.sign(x)*Math.pow(Math.abs(x),.53);
       at.copy(p).addScaledVector(width,halfWidth*shape(Math.cos(angle)))
         .addScaledVector(out,depth*shape(Math.sin(angle)));
       positions.push(at.x,at.y,at.z);
       paint.set(colour(t,j)).toArray(colours,colours.length);
       if(!i)continue;
       const a=offset+(i-1)*ring+j,b=offset+(i-1)*ring+(j+1)%ring;
       indices.push(a,a+ring,b,b,a+ring,b+ring)
     }
   }
 }
 const belt=[];
 for(let i=0;i<24;i++){
   const a=Math.PI*i/12;
   belt.push(V(.164*Math.cos(a),-.18,.129*Math.sin(a)-.006))
 }
 profile(42,new T.CatmullRomCurve3(belt,true),.024,.008,()=>webbing,true);
 for(const side of [-1,1]){
   const path=[
     [.065,-.194,.087],[.065,-.176,.131],[.081,-.096,.146],
     [.091,-.027,.161],[.102,.071,.128],[.104,.166,.051],
     [.105,.187,-.03],[.103,.162,-.114],[.079,.092,-.144],
     [.055,.04,-.147],[.039,-.05,-.142],[.033,-.173,-.128],
     [.033,-.188,-.113]
   ].map(([x,y,z])=>V(x*side,y,z));
   profile(68,new T.CatmullRomCurve3(path),.049,.024,(t,j)=>{
     if(j===0||j===8)return binding;
     if(t>.73||t<.04)return webbing;
     if(t>.29&&t<.33||t>.59&&t<.636)return tape;
     return red
   })
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
 g.setIndex(indices);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide}));
 mesh.name='Sailing | flotation collar';mesh.castShadow=mesh.receiveShadow=true;
 // Neutral Spine2 orientation of the existing visitor rig.
 mesh.quaternion.set(.5169,.4961,.4716,.514).normalize().invert();
 chest.add(mesh);return mesh
}
