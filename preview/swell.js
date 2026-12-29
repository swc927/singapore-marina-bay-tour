// The open sea and protected bay use one continuous chart. Signed wave
// derivatives stay in metres. The fictional corridor is local to the strait.
import * as T from 'three';

export const channelOrigin=[1720,910];
export function seaGrid(segments=320){
 // A centred, polynomially graded lattice. The transform stays on y=0
 // for the reflected camera. The shader puts vertices around the real eye.
 const geo=new T.PlaneGeometry(2,2,segments,segments);
 const v=geo.attributes.position;
 const axis=x=>{
   const u=Math.abs(x);
   return Math.sign(x)*(19*u+24*u*u+150*u**5+12000*u**24)
 };
 for(let i=0;i<v.count;i++)v.setXY(i,axis(v.getX(i)),axis(v.getY(i)));
 geo.computeBoundingSphere();
 return geo
}
const passageGLSL=`
uniform float time,passage;
uniform vec2 channelAxis;
const vec2 origin=vec2(1720.,910.);
vec2 lane(vec2 p){
 vec2 d=p-origin;
 return vec2(dot(d,channelAxis),dot(d,vec2(-channelAxis.y,channelAxis.x)));
}
vec4 breaker(vec2 q){
 float s=q.x+sign(q.y)*3.7;
 float u=s*.51-time*.84;
 float v=s*.97+time*1.12;
 float side=sign(q.y);
 float r=abs(q.y);
 float width=10.7+.93*sin(u*.46)+.44*sin(v*.85)+.28*sin(r*1.8+v);
 float lift=8.15+1.9*sin(u*.47)+1.22*cos(v*.86)+.83*sin(u*3.1+v)+.4*sin(3.9*s-time*2.67);
 float reach=smoothstep(-65.,-18.,q.x)*(1.-smoothstep(150.,255.,q.x));
 float coord=(r-width)*mix(.245,.125,smoothstep(0.,2.,r-width));
 float curve=exp(-coord*coord);
 float under=sin(s*2.46+r*2.94-time*2.)*.22+sin(s*4.2-r*3.1+time*2.36)*.12;
 float face=smoothstep(2.9,8.,r);
 float turbulence=.36*sin(1.76*r+v-u)*sin(s*.79-time*1.23)+under;
 float amp=passage*reach;
 return vec4(amp*max(0.,curve*lift+face*turbulence*(.32+curve)),
             amp*curve,amp*face,amp*(r-width));
}`;

// Direction, angular wavenumber, amplitude and phase. A spread of periods
// breaks up repeating ridges. Two slight cross trains lift opposite quarters
// of the hull at different times. These are artistic conditions in metres.
const seaBands=[
 [-.963,.27,.271,.121,.6],[-.83,-.558,.518,.083,2.6],
 [.45,.893,.815,.056,4.1],[-.999,-.045,1.129,.044,1.7],
 [-.648,.762,.417,.062,3.5],[-.37,-.929,.672,.041,.42],
 [-.917,-.399,1.413,.026,2.87],[-.591,.807,1.62,.023,5.37]
];
const nearBands=[[-.74,.673,1.815,.037,1.2],[.54,.842,2.803,.017,.4],[-.964,-.266,4.612,.012,1.84]];
// Derive GPU calls and CPU samples from the same physical parameters. Bow,
// stern and beam contacts average the larger waves. Foam follows all scales.
function sampler(bands){
 const waves=bands.map(([u,v,k,h,p])=>[u*k,v*k,Math.sqrt(9.81*k),h,p]);
 return (x,z,t)=>{
   let height=0;
   for(let i=0;i<waves.length;i++){
     const w=waves[i];
     height+=w[3]*Math.sin(w[0]*x+w[1]*z-w[2]*t+w[4])
   }
   return height
 }
}
const longHeight=sampler(seaBands),shortHeight=sampler(nearBands);
export function swellAt(x,z,t,foam=false){
 return longHeight(x,z,t)+(foam?1.34*shortHeight(x,z,t):0)
}
function emit(bands,target){
 return bands.map(([a,b,k,h,p])=>
   'train('+target+',p,vec2('+a+','+b+'),'+k+','+h+','+p+');').join('\n')
}

export const waveVertex=passageGLSL+`
uniform mat4 textureMatrix;
uniform sampler2D coast;
varying vec4 vUv;
varying vec3 wPos;
varying vec3 grad;
varying vec4 zone;
varying vec3 ridge;
// Deep water angular velocity scales with the square root of frequency.
// The last component is horizontal compression at the crest.
void train(inout vec4 e,vec2 p,vec2 d,float k,float a,float phase){
 float angle=k*dot(d,p)-sqrt(9.81*k)*time+phase;
 vec2 q=vec2(sin(angle),cos(angle));
 e+=vec4(q.x,k*d*q.y,k*q.x)*a;
}
void main(){
 vec2 p=position.xy*vec2(1.,-1.)+cameraPosition.xz;
 float dist=length(position.xy);
 vec2 shore=texture2D(coast,(p+5400.)/10800.).rg;
 float openWater=shore.r*smoothstep(.015,.78,shore.g);
 float fade=1.-smoothstep(115.,480.,dist);
 float sea=openWater*(1.-smoothstep(300.,1660.,dist));
 vec4 e=vec4(0.);

 if(dist<1660.){
   if(passage>.001){
     train(e,p,vec2(-.96,.28),.323,.285,.6);
     train(e,p,vec2(-.83,-.558),.517,.164,2.6);
     train(e,p,vec2(.45,.893),.815,.082,4.1);
     train(e,p,vec2(-.999,-.045),1.129,.057,1.7);
   }else if(openWater>.0){
     ${emit(seaBands,'e')}
   }
   e*=sea;
   vec4 local=vec4(0.);
   ${emit(nearBands,'local')}
   e+=local*fade*(.32+1.02*openWater);
 }
 vec4 wall=vec4(0.);
 if(passage>.001&&distance(p,origin)<275.){
   vec2 q=lane(p);
   wall=breaker(q);
   float factor=smoothstep(2.,10.,abs(q.y));
   e*=.068+factor*.73;
   float h=.23;
   vec2 diff=vec2(breaker(q+vec2(h,0.)).x-breaker(q-vec2(h,0.)).x,
                  breaker(q+vec2(0.,h)).x-breaker(q-vec2(0.,h)).x)/(2.*h);
   e.yz+=diff.x*channelAxis+diff.y*vec2(-channelAxis.y,channelAxis.x);
 }
 // Do not let the camera-relative coarse horizon grid fold against the sky.
 float height=(e.x+wall.x)*(1.-smoothstep(230.,1250.,dist));
 float shape=1.-.42*max(e.w,0.);
 grad=vec3(e.yz/shape,e.w);
 zone=vec4(openWater,shore.g,wall.y,wall.z);
 ridge=vec3(wall.w,e.x,wall.x);
 wPos=vec3(p.x,height+modelMatrix[3].y,p.y);
 vUv=textureMatrix*vec4(p.x,-p.y,-height,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(wPos,1.);
}`;

// Spray particles rise above the same moving crest function as the water.
// Short-lived flecks and larger wisps are drawn in a single transparent pass.
export function seaSpray(wm){
 const count=innerWidth<700?4400:10800;
 const xyz=new Float32Array(3*count);
 let s=5612;
 const rn=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
 for(let i=0;i<xyz.length;i++)xyz[i]=rn();
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(xyz,3));
 const uniforms=wm.uniforms;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{
   time:uniforms.time,passage:uniforms.passage,channelAxis:uniforms.channelAxis,
   day:uniforms.day,sunDir:uniforms.sunDir,heightPx:uniforms.heightPx
 },vertexShader:passageGLSL+`
 uniform float heightPx;
 varying float alpha,mist;
 void main(){
  float side=position.x<.5?-1.:1.;
  float dist=position.y*position.y*130.-8.;
  float seed=position.z;
  float phase=fract(time*(.46+position.x*.28)+seed*53.7);
  float life=4.*phase*(1.-phase);
  mist=step(.72,seed);
  float skirt=step(.930,seed);
  float lateral=10.5+3.*(fract(seed*91.7)-.5)-phase*(1.2+seed*2.8)-skirt*4.26;
  vec2 q=vec2(dist,lateral*side);
  vec4 w=breaker(q);
  vec2 p=origin+channelAxis*q.x+vec2(-channelAxis.y,channelAxis.x)*q.y;
  float y=w.x+life*(.55+1.15*fract(seed*61.4))-.55;
  vec4 view=viewMatrix*vec4(p.x,y,p.y,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp(heightPx*mix(.035+seed*.03,1.04,mist)/max(-view.z,.2),1.,94.);
  alpha=life*passage*(.5+.5*fract(seed*365.1))*mix(.88,.12- .063*skirt,mist);
 }`,fragmentShader:`
 uniform float day;
 uniform vec3 sunDir;
 varying float alpha,mist;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float f=max(0.,1.-dot(p,p));
  vec3 c=mix(vec3(.22,.31,.52),vec3(1.64,1.72,1.94),day);
  c+=vec3(.95,.34,.035)*day*(1.-smoothstep(.0,.28,sunDir.y));
  gl_FragColor=vec4(c,alpha*f*f);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const spray=new T.Points(g,m);spray.name='Sea spray';spray.frustumCulled=false;
 spray.visible=false;spray.renderOrder=4;
 spray.onBeforeRender=(_r,_s,camera)=>{m.uniforms.heightPx.value=innerHeight*camera.projectionMatrix.elements[5]*.5};
 return spray
}
