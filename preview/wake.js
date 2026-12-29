// Record the path of the water contact in the fixed chart frame. Trace the
// disturbed water along that path instead of rotating old foam with the helm.
import * as T from 'three';

const {sin,cos}=Math;
const clamp=T.MathUtils.clamp;
export function createWake(root,surface,water,motor=false){
 const rows=120,cols=20,scale=motor?3.13:1,width=motor?2.67:1,step=.34*scale,life=motor?12:8;
 const strip=new T.PlaneGeometry(1,1,cols,rows);
 const p=strip.attributes.position;
 const track=new T.BufferAttribute(new Float32Array(p.count*3),3);
 strip.setAttribute('track',track);
 p.setUsage(T.DynamicDrawUsage);track.setUsage(T.DynamicDrawUsage);
 const uniforms={clock:{value:0},dusk:{value:0}};
 const mat=new T.ShaderMaterial({
   uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:`
     attribute vec3 track;
     varying vec3 trail;
     varying vec2 sea;
     void main(){
       sea=position.xz;
       trail=track;
       gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec3 trail;
     varying vec2 sea;
     uniform float clock,dusk;
     float hash(vec2 p){
       vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
       a+=dot(a,a.yzx+33.33);
       return fract((a.x+a.y)*a.z);
     }
     float noise(vec2 p){
       vec2 i=floor(p),f=fract(p);
       f=f*f*(3.-2.*f);
       return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
         mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
     }
     void main(){
       float x=abs(trail.x),d=trail.y;
       // Low-frequency eddies carry the finer bubbles along the current.
       vec2 uv=sea*.83+vec2(.13,-.083)*clock;
       float eddy=noise(uv);
       float grain=noise(uv*4.1+eddy*3.2-clock*.32);
       float lace=noise(uv*12.7-grain*1.5+clock*.47);
       float beam=.1+1.12*smoothstep(-.46,3.04,d)-.19*smoothstep(4.34,7.54,d);
       float angle=max(0.,d-4.54);
       float ridge=x-beam-.17*angle-.08+(.5-eddy)*(.13+.063*angle);
       float bow=exp(-abs(ridge)*5.8/(.84+.097*d))*(1.-smoothstep(6.1,26.,d));
       // Twin rudder swirls spread from separate shoulders. Leave darker
       // lanes in the churn so that the underlying reflections survive.
       float downstream=max(0.,d-7.5);
       float spots=sin(d*1.95-x*3.6+eddy*5.+grain*1.53);
       float turn=.76+.031*downstream+.18*spots;
       float vortices=exp(-abs(x-turn)*2.8/(1.+.1*downstream));
       float stern=smoothstep(7.1,8.2,d)*(1.-smoothstep(.32,1.45+.067*downstream,x));
       float edge=exp(-abs(x-.249*d)*1.87)*smoothstep(5.,11.,d);
       float body=clamp(bow*1.18+stern*(.18+.13*spots+.78*vortices)+edge*.37,0.,1.);
       float bubbly=.29*eddy+.39*grain+.32*lace;
       float froth=smoothstep(.4,.79,bubbly+.27*body-.12)*body;
       float torn=1.-smoothstep(.038,.14,abs(grain-.49));
       float opacity=(.16*body+.82*froth+.14*body*torn)*trail.z*smoothstep(.18,1.34,d);
       vec3 tint=mix(vec3(.068,.285,.299),vec3(1.23,1.34,1.42),smoothstep(.046,.64,froth));
       tint*=mix(vec3(1.),vec3(.046,.066,.104),dusk);
       gl_FragColor=vec4(tint,opacity);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 const ribbon=new T.Mesh(strip,mat);
 ribbon.frustumCulled=false;ribbon.renderOrder=2;
 ribbon.name='Keel track and bow waves';root.add(ribbon);
 // Finite, deterministic arcs of spray, emitted at the two bow shoulders.
 const count=432,points=new T.BufferGeometry();
 const xyz=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
 const size=new T.BufferAttribute(new Float32Array(count),1);
 const alpha=new T.BufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
 const drop=new Float32Array(count*6);
 const born=new Float64Array(count);
 points.setAttribute('fade',alpha);
 points.setAttribute('position',xyz);points.setAttribute('radius',size);
 for(let i=0;i<count;i++)size.setX(i,.008+.038*((i*37%101)/101)**2);
 const spray=new T.Points(points,new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,
   vertexShader:`
     attribute float radius,fade;
     varying float density;
     void main(){
       vec4 p=viewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*p;
       gl_PointSize=clamp(760.*radius/max(.1,-p.z),.78,6.);
       density=fade;
     }`,
   fragmentShader:`
     uniform float dusk;
     varying float density;
     void main(){
       float a=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
       gl_FragColor=vec4(vec3(1.42,1.67,1.71)*(1.-.92*dusk),a*density);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }));
 spray.name='Bow spray';spray.frustumCulled=false;spray.renderOrder=3;root.add(spray);
 const log=[];
 function reset(){
   log.length=0;born.fill(-1);
   if(water?.drive)water.drive.value=-1
 }
 function update(boat,speed,night,t){
   const x=boat.position.x,z=boat.position.z,a=boat.rotation.y;
   const tip={x,z,c:cos(a),s:sin(a),speed,t};
   if(!log.length)for(let j=0;j<=rows;j++){
     const d=j*step;log.push({...tip,x:x+tip.s*d,z:z+tip.c*d,t:t-d/Math.max(1,speed)})
   }
   let h=log[0],dist=Math.hypot(x-h.x,z-h.z);
   while(dist>=step){
     const u=step/dist;
     h={x:h.x+(x-h.x)*u,z:h.z+(z-h.z)*u,c:h.c+(tip.c-h.c)*u,s:h.s+(tip.s-h.s)*u,
       t:h.t+(t-h.t)*u,speed:h.speed+(speed-h.speed)*u};
     log.unshift(h);log.pop();dist-=step
   }
   uniforms.clock.value=t;uniforms.dusk.value=night;
   const thrust=clamp(speed/7.3,0,1);
   if(water?.hull)water.hull.value.set(x,z,tip.c,tip.s);
   if(water?.drive)water.drive.value=thrust;
   spray.visible=speed>1.2;
   if(spray.visible){
     for(let i=0;i<count;i++){
       // Store a world-space launch, velocity and epoch. Existing droplets
       // continue ballistically instead of rotating away as the boat turns.
       const j=i*6,seed=(i*29%97)/97,side=i%2?1:-1;
       const duration=.142+.358*seed;
       const cycle=Math.floor(t/duration+i*.618034);
       const start=(cycle-i*.618034)*duration,age=t-start;
       if(born[i]!==start){
         const spraySeed=(i*47+cycle*31)%127/127;
         const dz=(-2.92+spraySeed*1.88)*scale;
         const dx=side*width*(.29+.82*spraySeed+.08*seed);
         const ox=x+tip.c*dx+tip.s*dz,oz=z-tip.s*dx+tip.c*dz;
         const lateral=side*thrust*(motor?1.6:1)*(.58+seed*1.61);
         const advance=speed*(.48+.28*spraySeed);
         drop[j]=ox+tip.s*speed*age;drop[j+1]=surface(ox,oz,t,true)+.048;
         drop[j+2]=oz+tip.c*speed*age;
         drop[j+3]=tip.c*lateral-tip.s*advance;
         drop[j+4]=4.905*duration*(.52+.48*thrust);
         drop[j+5]=-tip.s*lateral-tip.c*advance;
         born[i]=start
       }
       const f=age/duration;
       alpha.setX(i,thrust*.73*(1-f*f));
       xyz.setXYZ(i,drop[j]+age*drop[j+3],drop[j+1]+age*(drop[j+4]-4.905*age),drop[j+2]+age*drop[j+5])
     }
     xyz.needsUpdate=alpha.needsUpdate=true
   }
   for(let i=0;i<=rows;i++){
     // First eight metres follow the hull. Older stations stay in the sea.
     const d=i*step/scale,back=Math.max(0,d-7.5)*scale,num=Math.max(0,(back-dist)/step);
     const j=Math.floor(num),u=num-j;
     const A=back<=dist?tip:log[j],B=back<=dist?log[0]:log[j+1];
     const v=back===0?0:back<=dist?back/dist:u;
     const c=A.c+(B.c-A.c)*v,s=A.s+(B.s-A.s)*v;
     const cx=A.x+(B.x-A.x)*v+s*(Math.min(7.5,d)-3.54)*scale;
     const cz=A.z+(B.z-A.z)*v+c*(Math.min(7.5,d)-3.54)*scale;
     const age=t-(A.t+(B.t-A.t)*v);
     const energy=back===0?speed:A.speed+(B.speed-A.speed)*v;
     const alpha=clamp(energy/5,0,1)*(1-clamp(age/life,0,1))**1.25*(1-i/rows)**.65;
     const beam=.1+1.12*T.MathUtils.smoothstep(d,-.46,3.04)-.19*T.MathUtils.smoothstep(d,4.34,7.54);
     const ridge=beam+.17*Math.max(0,d-4.54)+.08;
     for(let k=0;k<=cols;k++){
       const id=i*(cols+1)+k,dx=(k*2/cols-1)*(.65+.13*d+ridge);
       const xx=cx+c*dx*width,zz=cz-s*dx*width;
       const peak=.06*alpha*Math.exp(-4*Math.abs(Math.abs(dx)-ridge));
       p.setXYZ(id,xx,surface(xx,zz,t,true)+.023+peak,zz);
       track.setXYZ(id,dx,d,k&&k<cols?alpha:0)
     }
   }
   p.needsUpdate=track.needsUpdate=true
 }
 return {reset,update}
}
