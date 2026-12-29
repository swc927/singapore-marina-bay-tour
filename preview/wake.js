// Record the path of the water contact in the fixed chart frame. Trace the
// disturbed water along that path instead of rotating old foam with the helm.
import * as T from 'three';

const {sin,cos,PI}=Math;
const clamp=T.MathUtils.clamp;
export function createWake(root,surface){
 const rows=120,cols=20,step=.34,life=8;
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
       float ridge=x-(.24*min(d,3.7)+.095*d)+(.5-eddy)*(.2+.11*d);
       float bow=exp(-abs(ridge)*5./(.8+.19*d))*(1.-smoothstep(4.,19.,d));
       float twirl=.5+.5*sin(d*2.6-x*4.4+eddy*6.+grain*1.7);
       float stern=smoothstep(6.8,8.7,d)*(1.-smoothstep(.35,1.8+.105*d,x));
       float fringe=exp(-abs(x-.205*d)*1.47)*smoothstep(5.,11.,d)*twirl;
       float body=clamp(bow*1.6+stern*(.44+.6*twirl)+fringe*.72,0.,1.);
       float mixin=.33*eddy+.37*grain+.3*lace;
       float froth=smoothstep(.34,.77,mixin+.27*body-.17)*body;
       float opacity=(.18*body+.84*froth)*trail.z*smoothstep(.2,1.4,d);
       vec3 tint=mix(vec3(.071,.43,.47),vec3(1.35,1.59,1.57),smoothstep(.12,.78,froth));
       tint*=mix(vec3(1.),vec3(.069,.112,.18),dusk);
       gl_FragColor=vec4(tint,opacity);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 const ribbon=new T.Mesh(strip,mat);
 ribbon.frustumCulled=false;ribbon.renderOrder=2;
 ribbon.name='Keel track and bow waves';root.add(ribbon);
 // Finite, deterministic arcs of spray, emitted at the two bow shoulders.
 const count=236,points=new T.BufferGeometry();
 const xyz=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
 const size=new T.BufferAttribute(new Float32Array(count),1);
 points.setAttribute('position',xyz);points.setAttribute('radius',size);
 for(let i=0;i<count;i++)size.setX(i,.008+.038*((i*37%101)/101)**2);
 const spray=new T.Points(points,new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,
   vertexShader:`
     attribute float radius;
     void main(){
       vec4 p=viewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*p;
       gl_PointSize=clamp(830.*radius/max(.1,-p.z),.85,6.);
     }`,
   fragmentShader:`
     uniform float dusk;
     void main(){
       float a=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
       gl_FragColor=vec4(vec3(1.42,1.67,1.71)*(1.-.92*dusk),a*.76);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }));
 spray.name='Bow spray';spray.frustumCulled=false;spray.renderOrder=3;root.add(spray);
 const log=[];
 function reset(){log.length=0}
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
   spray.visible=speed>1.2;
   if(spray.visible){
     for(let i=0;i<count;i++){
       const phase=(t*(1.83+i%13*.077)+i*.618034)%1,seed=(i*29%97)/97;
       const dx=(i%2?1:-1)*(.59+.45*seed+phase*thrust*(.56+seed));
       const dz=-2.36+seed*2.26+phase*speed*.35;
       const xx=x+tip.c*dx+tip.s*dz,zz=z-tip.s*dx+tip.c*dz;
       xyz.setXYZ(i,xx,surface(xx,zz,t,true)+thrust*(.07+phase*(1-phase)*(1.1+seed))-.07,zz)
     }
     xyz.needsUpdate=true
   }
   for(let i=0;i<=rows;i++){
     // First eight metres follow the hull. Older stations stay in the sea.
     const d=i*step,back=Math.max(0,d-7.5),num=Math.max(0,(back-dist)/step);
     const j=Math.floor(num),u=num-j;
     const A=back<dist?tip:log[j],B=back<dist?log[0]:log[j+1];
     const v=back<dist?back/dist:u;
     const c=A.c+(B.c-A.c)*v,s=A.s+(B.s-A.s)*v;
     const cx=A.x+(B.x-A.x)*v+s*(Math.min(7.5,d)-3.54);
     const cz=A.z+(B.z-A.z)*v+c*(Math.min(7.5,d)-3.54);
     const age=t-(A.t+(B.t-A.t)*v);
     const energy=back===0?speed:A.speed+(B.speed-A.speed)*v;
     const alpha=clamp(energy/5,0,1)*(1-clamp(age/life,0,1))**1.25*(1-i/rows)**.65;
     for(let k=0;k<=cols;k++){
       const id=i*(cols+1)+k,dx=(k*2/cols-1)*(.8+.35*d);
       const xx=cx+c*dx,zz=cz-s*dx;
       const peak=.04*alpha*cos(PI*Math.min(1,Math.abs(Math.abs(dx)-.29*d)));
       p.setXYZ(id,xx,surface(xx,zz,t,true)+.036+Math.max(0,peak),zz);
       track.setXYZ(id,dx,d,k&&k<cols?alpha:0)
     }
   }
   p.needsUpdate=track.needsUpdate=true
 }
 return {reset,update}
}
