// Interactive SkyPark water. The exported daytime mesh retains the source
// UVs from photo 51. See POOL.md for the picture angles and optical depth.
import * as T from 'three';

const V=(...a)=>new T.Vector3(...a);
const up=V(0,1,0);

// A small, periodic field of slopes plus signed curvature, reused at
// different scales. Mip filtering attenuates the finest ripples at distance.
function waveField(){
  const size=128,values=new Float32Array(size*size*4);
  for(let i=0;i<30;i++){
    const a=i*2.39996,k=2+(i%6)**1.55;
    const u=Math.round(k*Math.cos(a)),v=Math.round(k*Math.sin(a));
    const x=u/Math.hypot(u,v),y=v/Math.hypot(u,v);
    const row=Array.from({length:size},(_,j)=>Math.sin(j*2*Math.PI/size+i*1.83));
    for(let r=0;r<size;r++)for(let c=0;c<size;c++){
      const off=4*(c+size*r),t=(u*c+v*r)&127;
      values[off]+=x*row[t];
      values[off+1]+=y*row[t];
      values[off+2]+=x*x*row[(t+32)&127];
      values[off+3]+=y*y*row[(t+32)&127];
    }
  }
  const tex=new T.DataTexture(Uint8Array.from(values,v=>T.MathUtils.clamp(Math.round(127.5+17*v),0,255)),size,size);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true;return tex
}

// Follow the existing rim, including the deck tangent changes. Subdivide
// only the water so that troughs and the crest silhouette move in 3D.
function surface(pool){
  const old=pool.geometry,p=old.attributes.position;
  const positions=[],indexes=[],coords=[],st=[],bounds=[];
  const corner=i=>V().fromBufferAttribute(p,i);
  const nx=18,ny=32;
  for(let j=0;j<p.count/4;j++){
    const i=j*4,a=corner(i),d=corner(i+3);
    const next=i+4<p.count;
    const b=corner(next?i+4:i+1),c=corner(next?i+7:i+2);
    bounds.push(new T.Box3().setFromPoints([a,b,c,d]).expandByScalar(.04));
    for(let u=0;u<=nx;u++){
      const f=u/nx,left=a.clone().lerp(b,f),right=d.clone().lerp(c,f);
      for(let v=0;v<=ny;v++){
        const g=v/ny,k=positions.length/3;
        positions.push(...left.clone().lerp(right,g).toArray());
        coords.push((j+f)*5,g*9.41);
        const uv=old.attributes.uv;
        for(let h=0;h<2;h++){
          const get=n=>uv.getComponent(i+n,h);
          st.push(T.MathUtils.lerp(T.MathUtils.lerp(get(0),get(1),f),T.MathUtils.lerp(get(3),get(2),f),g))
        }
        if(v<ny&&u<nx)indexes.push(k,k+1,k+ny+2,k,k+ny+2,k+ny+1)
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('metres',new T.Float32BufferAttribute(coords,2));
  geo.setAttribute('uv',new T.Float32BufferAttribute(st,2));
  geo.setIndex(indexes);geo.computeVertexNormals();
  pool.geometry=geo;pool.castShadow=false;
  old.dispose();
  pool.updateWorldMatrix(true,false);
  return bounds.map(b=>b.applyMatrix4(pool.matrixWorld))
}

const vertexShader=`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec2 metres;
uniform float seconds,breeze;
varying vec3 world;
varying vec2 basin,photoUv,swell;
void main(){
  basin=metres;photoUv=uv;
  vec3 transformedNormal=normalMatrix*normal;
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  vec2 p=worldPosition.xz;
  vec3 phase=vec3(dot(p,vec2(3.1,1.25)),dot(p,vec2(-2.1,4.7)),dot(p,vec2(1.3,-5.8)))
            -seconds*vec3(5.73,7.1,7.63);
  vec3 amp=vec3(.0068,.004,.0032)*(1.+.87*breeze);
  float margin=min(min(basin.x,150.-basin.x),min(basin.y,9.41-basin.y));
  float fade=smoothstep(.015,.4,margin);
  worldPosition.y+=fade*(.0058+.012*breeze+dot(sin(phase),amp));
  vec3 grad=cos(phase)*amp;
  swell=fade*vec2(-dot(grad,vec3(3.1,-2.1,1.3)),-dot(grad,vec3(1.25,4.7,-5.8)));
  world=worldPosition.xyz;
  vec4 mvPosition=viewMatrix*worldPosition;
  gl_Position=projectionMatrix*mvPosition;
  #include <shadowmap_vertex>
}`;

const fragmentShader=`
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 world;
varying vec2 basin,photoUv,swell;
uniform vec3 sunDir,haze;
uniform float seconds,day,night,live,breeze;
uniform mat4 poolProject;
uniform sampler2D picture,skyline,waves;
uniform sampler2D swimmerMap,swimmerDepth;
uniform vec4 swimmer,hands,stroke;
uniform float submerged;

vec2 ripple(vec2 d,float t,float phase){
  float r=length(d);
  return d/max(.05,r)*sin(r*34.-t*10.+phase)*exp(-r*3.4);
}
// The hand positions come from the live skeleton. The first ripple train
// persists during the tread. The trailing wake builds with travel speed.
float swimRipples(vec2 p,vec2 noise,inout vec2 slope){
  vec2 f=swimmer.zw,right=vec2(f.y,-f.x);
  vec2 d=p-swimmer.xy;
  float aft=-dot(d,f),side=dot(d,right);
  float extent=smoothstep(-.3,.46,aft)*(1.-smoothstep(.62,3.58,aft))*stroke.y;
  float wave=abs(side)-.33-.365*aft;
  float t=stroke.z;
  vec2 l=p-hands.xy,r=p-hands.zw;
  float row=sin(30.*wave+noise.y*2.+t*5.);
  slope+=.068*ripple(d-.28*f,t*.68,0.);
  slope+=.128*(ripple(l,t,0.)+ripple(r,t,0.));
  slope+=extent*row*exp(-3.38*abs(wave))*.107*(right*sign(side)+.36*f);
  float trail=extent*exp(-5.*abs(side))*(.68+.32*cos(6.283185*stroke.w-5.*aft));
  float cuff=exp(-6.5*min(length(l),length(r)));
  slope+=noise*(trail*.25+cuff*.45);
  return smoothstep(.035,.49,(trail*.77+cuff)*(.15+noise.x+.5*noise.y));
}
// Intersect a short refracted ray with a live top-down depth capture of
// the swimmer. The rest of the roof has no geometry in this pass.
vec3 throughWater(vec3 body,vec2 p,vec3 ray,float lines){
  vec2 stepXZ=ray.xz/max(.35,-ray.y);
  for(int i=0;i<13;i++){
    float h=.032+float(i)*.092;
    vec2 uv=.5+(p-swimmer.xy+h*stepXZ)*vec2(1.,-1.)/3.4;
    if(any(greaterThan(abs(uv-.5),vec2(.499))))continue;
    float depth=.1+3.9*textureLod(swimmerDepth,uv,0.).x-2.5;
    if(depth>=-.044&&depth<h+.05&&depth>h-.17){
      vec3 cloth=textureLod(swimmerMap,uv,0.).rgb;
      vec3 tint=exp(-vec3(2.6,1.3,.92)*h);
      return cloth*tint*(.96+.4*lines)+body*(1.-tint)*.86;
    }
  }
  return body;
}

vec4 field(vec2 p){return texture2D(waves,p)-.5;}
float finishTile(vec2 tile,float variation,float width){
  vec2 d=abs(fract(tile)-.5);
  float pixel=max(fwidth(tile.x),fwidth(tile.y));
  float seam=max(.5*pixel,.5*width);
  float joints=smoothstep(.5-width-seam,.5-width+seam,max(d.x,d.y));
  float shade=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
  return 1.+(variation*(shade-.5)-.32*joints*min(1.,width/seam))*(1.-smoothstep(.26,1.03,pixel));
}
// Light concentrates along folds of the moving refracted wave field.
float focus(vec2 q,float t){
  vec4 a=field(.186*q+vec2(.025,-.037)*t);
  vec4 b=field(.307*q.yx+vec2(-.03,.016)*t+.088*a.xy);
  vec2 folds=(a.zw+b.wz)*1.9;
  float det=(1.+folds.x)*(1.+folds.y)-.75*pow(abs(a.y+b.x),2.);
  float width=.075+min(fwidth(det),1.)*.72;
  return .078/(width+abs(det))+.18/(1.+6.*abs(det));
}
void main(){
  float t=seconds;
  vec3 v=cameraPosition-world;
  float dist=max(length(v),.001);v/=dist;
  vec2 p=world.xz;
  vec4 a=field(p*.132+vec2(.045,.017)*t);
  vec4 b=field(p.yx*.284+vec2(-.061,.023)*t+.068*a.xy);
  vec4 c=field(p*.717+vec2(.079,-.051)*t+.06*b.yx);
  float rim=min(basin.y,9.41-basin.y);
  vec2 slope=swell+(.105*a.xy+.119*b.yx+.068*c.xy)*(1.+.48*breeze);
  slope+=vec2(.918,.397)*(.024*sin(basin.y*21.-t*6.+a.x*3.)*exp(-rim*1.17));
  float foam=0.;
  if(stroke.x>.5&&distance(p,swimmer.xy)<4.)foam=swimRipples(p,b.xy+c.yx,slope);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  float facing=clamp(dot(v,n),0.,1.);
  float fresnel=.026+.934*pow(1.-facing,4.6);
  // Follow the submerged ray until the first wall or the mosaic floor.
  vec3 ray=refract(-v,n,.75019);
  mat2 basis=mat2(.397,.918,-.918,.397);
  vec2 dir=basis*ray.xz;
  float depth=basin.x<50.?.50:1.20;
  float bottom=depth/max(.001,-ray.y);
  vec2 wall=mix(basin,vec2(150.,9.41)-basin,step(vec2(0.),dir))/max(abs(dir),vec2(.0001));
  float path=max(0.,min(bottom,min(wall.x,wall.y)));
  vec2 hit=basin+path*dir;
  vec2 tiles=path==bottom?hit:vec2(wall.x<wall.y?hit.y:hit.x,-ray.y*path);
  // Laticrete specifies 30 cm stone interspersed with glass mosaics.
  // The narrower glass border and joint spacing here are visual estimates.
  float edge=min(hit.y,9.41-hit.y);
  float tile=mix(finishTile(tiles/.30,.136,.012),finishTile(tiles/.04,.335,.047),1.-smoothstep(.4,.46,edge));
  vec3 sunlight=refract(-sunDir,vec3(0.,1.,0.),.75019);
  vec2 floorXZ=p+ray.xz*path-sunlight.xz*(ray.y*path/min(sunlight.y,-.001));
  float lines=focus(floorXZ,t);
  float shadow=getShadowMask();
  float direct=shadow*smoothstep(.0,.35,sunDir.y);
  float cameraFade=1.-smoothstep(7.,65.,dist);
  float source=texture2D(picture,photoUv).g;
  float pigment=.96+.21*(source-.3);
  vec3 floorLight=vec3(.055,.372,.421)*(.42+.58*direct)*day;
  floorLight+=vec3(.004,.062,.088)*(.38+.62*night);
  float lamp=length(vec2(fract(hit.x*.205+.1)-.5,(9.41-hit.y)*.126));
  floorLight+=night*vec3(.011,.31,.45)*exp(-6.8*lamp);
  vec3 body=floorLight*pigment*tile*(1.+cameraFade*(.36+1.37*direct)*(lines-.123));
  body*=exp(-vec3(.51,.184,.142)*path);
  body*=mix(.54,1.,smoothstep(.04,.38,rim));
  if(path<bottom)body*=.64;
  if(submerged>.5&&distance(p,swimmer.xy)<2.8)body=throughWater(body,p,ray,lines);
  // Perturb the actual reflected sightline, keeping the sampled ray above
  // the lip. Fade smoothly into the atmospheric fallback off the image.
  vec3 r=reflect(-v,n);
  r.y=max(.003,r.y);
  vec4 clip=poolProject*vec4(r,0.);
  vec2 st=.5+.5*clip.xy/max(.001,clip.w);
  vec2 border=min(st,1.-st);
  float weight=live*smoothstep(.001,.035,min(border.x,border.y))*step(.0001,clip.w);
  vec3 actual=textureLod(skyline,clamp(st,.001,.999),.5).rgb;
  vec3 fallback=mix(haze,vec3(.085,.25,.48)*day,sqrt(clamp(r.y,0.,1.)));
  vec3 colour=mix(body,mix(fallback,actual,weight),fresnel);
  float sun=clamp(dot(n,normalize(v+sunDir)),0.,1.);
  float glitter=4.6*pow(sun,2400.)+.39*pow(sun,435.);
  colour+=mix(vec3(1.,.835,.58),vec3(1.,.53,.19),1.-smoothstep(.0,.48,sunDir.y))*glitter*(1.+.52*breeze)*shadow*smoothstep(.001,.14,sunDir.y);
  colour+=vec3(.008,.092,.116)*exp(-33.*basin.y)*(.36+night);
  colour=mix(colour,vec3(.68,.92,.98)*(.21+.67*day),.54*foam);
  // Grazing triangles can produce out-of-range depth or reflected values.
  // Keep single hot samples from flooding the wide bloom mip levels.
  if(any(isnan(colour))||any(isinf(colour)))colour=fallback;
  gl_FragColor=vec4(mix(clamp(colour,0.,8.),haze,smoothstep(550.,3200.,dist)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// In photo 03 the railing runs on the service strip below the overflow.
// Apply only to the old western barrier. Leave the terrain blockers intact.
function lowerScreen(hotel){
  for(const label of ['SkyPark | glass safety screen','MBS | satin aluminium']){
    const screen=hotel.getObjectByName(label);
    if(!screen)continue;
    const geo=screen.geometry,p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+5,z=p.getZ(i)-177,y=p.getY(i);
      const s=(.397*x-.918*z)/(.397**2+.918**2),d=.918*x+.397*z+10.8;
      if(s<68.85||s>219.18||d>6.16||y<192.33||y>192.48)continue;
      p.setY(i,y-1.05)
    }
    p.needsUpdate=true;
    geo.computeVertexNormals()
  }
}

// Mirror a perspective eye across y=surfaceY. Replace its near clip plane
// with the actual waterline so the roof and rooms below cannot leak in.
function reflectCamera(eye,mirror,surfaceY,project){
  mirror.position.copy(eye.position);mirror.position.y=2*surfaceY-eye.position.y;
  mirror.up.copy(up).applyQuaternion(eye.quaternion).reflect(up);
  mirror.lookAt(eye.getWorldDirection(V()).reflect(up).add(mirror.position));
  mirror.updateMatrixWorld();
  mirror.far=eye.far;mirror.near=eye.near;
  const m=mirror.projectionMatrix.copy(eye.projectionMatrix);
  m.elements[8]*=-1;
  // Reserve a border for wind-distorted rays near the screen edges.
  m.elements[0]*=.86;m.elements[5]*=.86;
  const plane=new T.Plane(up.clone(),-surfaceY+.002).applyMatrix4(mirror.matrixWorldInverse);
  const clip=new T.Vector4(...plane.normal,plane.constant);
  const corner=new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(m.clone().invert());
  const denom=clip.dot(corner);
  if(denom<.001)return false;
  clip.multiplyScalar(2/denom);
  for(let i=0;i<4;i++)m.elements[i*4+2]=clip.getComponent(i)-m.elements[i*4+3];
  mirror.projectionMatrixInverse.copy(m).invert();
  project.multiplyMatrices(m,mirror.matrixWorldInverse);
  return true
}

export function installPool(scene,renderer,hotel,water,sky,visitor,sunDir,haze){
  const pool=hotel.getObjectByName('SkyPark | infinity pool');
  if(!pool)throw Error('The rooftop pool must be loaded first.');
  lowerScreen(hotel);
  const boxes=surface(pool),height=boxes[0].getCenter(V()).y;
  const mobile=innerWidth<820;
  const target=new T.WebGLRenderTarget(mobile?448:896,mobile?320:560,{
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
  });
  target.texture.name='Infinity pool | skyline';
  const project=new T.Matrix4(),camera=new T.PerspectiveCamera(),frustum=new T.Frustum(),vp=new T.Matrix4();
  // Render a tiny swimmer-only pass when the avatar is in the water.
  // The frame keeps its world transform and its original scene parent.
  const wet=new T.Scene(),eyeDown=new T.OrthographicCamera(-1.7,1.7,1.7,-1.7,.1,4);
  const fill=new T.HemisphereLight(0xe5f5ff,0x41b8c1);
  wet.add(fill);wet.children.push(visitor.frame);
  const size=mobile?192:288;
  const capture=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size)});
  const wake=visitor.swimWake;
  function swimmerPass(day){
    const prev=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
    eyeDown.position.copy(visitor.foot);eyeDown.position.y+=2.5;
    eyeDown.up.set(0,0,-1);eyeDown.lookAt(visitor.foot);
    fill.intensity=1.5+day*2.6;
    try{
      renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(capture);
      renderer.render(wet,eyeDown)
    }finally{
      renderer.setRenderTarget(prev);
      renderer.shadowMap.autoUpdate=auto
    }
  }
  const uniforms={
    ...T.UniformsUtils.clone(T.UniformsLib.lights),
    day:{value:1},night:{value:0},sunDir:{value:sunDir},haze:{value:haze},
    seconds:{value:0},breeze:{value:0},live:{value:0},
    picture:{value:pool.material.map},skyline:{value:target.texture},waves:{value:waveField()},
    poolProject:{value:project},
    swimmer:{value:wake?.swimmer??new T.Vector4()},hands:{value:wake?.hands??new T.Vector4()},
    stroke:{value:wake?.stroke??new T.Vector4()},submerged:{value:0},
    swimmerMap:{value:capture.texture},swimmerDepth:{value:capture.depthTexture}
  };
  pool.material=new T.ShaderMaterial({name:pool.name,lights:true,uniforms,vertexShader,fragmentShader,side:T.DoubleSide});
  const omit=[pool,water,visitor.frame,visitor.shadow];
  const last=new T.Matrix4(),previousSun=V();
  let ready=false,wasShow=false,lastCapture=-Infinity;
  return (eye,seconds,day,night,fireworksActive,swell=0)=>{
    uniforms.seconds.value=seconds;
    uniforms.breeze.value=T.MathUtils.clamp(+swell||0,0,1);
    uniforms.day.value=day;uniforms.night.value=night;
    uniforms.live.value=0;uniforms.submerged.value=0;
    if(eye.position.y<=height+.012||eye.position.y>height+320)return;
    eye.updateMatrixWorld();
    vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    frustum.setFromProjectionMatrix(vp);
    if(!boxes.some(b=>b.distanceToPoint(eye.position)<345&&frustum.intersectsBox(b)))return;
    uniforms.live.value=1;
    if(visitor.swimming&&visitor.frame.visible){
      swimmerPass(day);uniforms.submerged.value=1
    }
    const show=!!fireworksActive;
    const changed=!ready||!last.equals(vp)||!sunDir.equals(previousSun)||show!==wasShow;
    if(!changed&&(!show||Math.abs(seconds-lastCapture)<1/(mobile?20:30)))return;
    if(!reflectCamera(eye,camera,height,project)){uniforms.live.value=0;return}
    const prev=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
    const vis=omit.map(o=>o.visible),at=sky.position.clone(),intensity=visitor.focus.intensity;
    try{
      omit.forEach(o=>o.visible=false);
      sky.position.copy(camera.position);
      renderer.shadowMap.autoUpdate=false;
      visitor.focus.intensity=0;
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      ready=true;last.copy(vp);previousSun.copy(sunDir);
      lastCapture=seconds;wasShow=show
    }finally{
      omit.forEach((o,i)=>o.visible=vis[i]);
      sky.position.copy(at);
      renderer.shadowMap.autoUpdate=auto;
      visitor.focus.intensity=intensity;
      renderer.setRenderTarget(prev)
    }
  }
}
