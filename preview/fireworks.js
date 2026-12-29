// Original, silent Marina Bay display. Positions are local scene metres east,
// up and south. The four parts and visual references are in FIREWORKS.md.
import * as T from 'three';

export const fireworksDuration=48;
const tau=2*Math.PI;
const ivory=[1,.73,.4],silver=[.72,.82,1],gold=[1,.43,.066],
  scarlet=[1,.016,.011],rose=[1,.045,.21],lilac=[.39,.18,1],jade=[.024,1,.58];

function randomStream(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}

// A row of virtual emitters across open water. The curve and choreography
// are artistic approximations, independent of the filmed performances.
function cues(star,haze,compact){
  const random=randomStream(291267);
  const signed=()=>2*random()-1;
  const raft=u=>[-370-44*u+16*u*u,1.1,-42+111*u];
  function cloud(t,p,c,radius,gain){
    haze(t,p,c,radius,gain,random());
  }
  function comet(t,base,target,duration,c,power,length){
    const velocity=target.map((v,i)=>(v-base[i])/duration+(i===1?4.905*duration:0));
    // Match the airborne drift term so each lift arrives at its own bloom.
    velocity[0]+=.34*duration; velocity[2]-=.49*duration;
    star(base,velocity,t,duration,length,0,c,ivory,power,random());
  }
  function volley(time,colour,span=1,drift=0,altitude=1){
    for(let i=-5;i<=5;i++){
      const u=i*.2,base=raft(u);
      const t=time+drift*(1+u)*.5;
      cloud(t,base,colour,13,.45);
      for(let j=-1;j<=1;j++){
        const d=span*(20*j+signed()*1.9);
        const point=[base[0]-.36*d,altitude*(j===0?53:37)+signed()*3,base[2]+d];
        comet(t+.04*Math.abs(j),base,point,1.25+random()*.3,j===0?ivory:colour,1.55,1.);
      }
    }
  }
  function shell(t,lane,height,radius,outer,heart,style='peony'){
    const willow=style==='willow',ring=style==='ring',petals=style==='petals';
    const base=raft(Math.round(lane*5)/5);
    const origin=[base[0]+signed()*11,height,base[2]+signed()*5];
    const lift=Math.min(2.7,1+height*.008);
    comet(t-lift,base,origin,lift,gold,1.5,.78);
    cloud(t-lift,base,ivory,10,.46);
    cloud(t,origin,outer,radius*1.23,1);
    for(let i=0;i<4;i++){
      const p=origin.map(v=>v+signed()*radius*.44);
      cloud(t+.12+random()*.16,p,i%2?outer:heart,radius*.75,.31);
    }
    const size=Math.round((compact ? .69:1)*(35+radius*1.33));
    const turn=random()*tau,tilt=signed()*.41;
    for(let i=0;i<size;i++){
      const center=i<size*.19;
      let a=turn+tau*(i+signed()*.25)/size;
      let radial=signed(),extent=Math.sqrt(1-radial*radial);
      let y=Math.sin(a)*extent,x=radial,z=Math.cos(a)*extent;
      if(!center&&(ring||petals)){
        // Two tilted, nearly concentric planes of stars or five rose petals.
        a=turn+tau*(i-size*.19+signed()*.13)/(size*.81);
        const reach=petals ? .73+.28*Math.cos(a*5+turn):1;
        y=Math.sin(a)*reach;z=Math.cos(a)*reach;
        x=tilt*z+.23*y+signed()*(petals ? .17:.036);
      }
      const life=(willow?3.96:petals?2.42:ring?2.1:2.72)*(.82+.32*random())*(center ? .68:1);
      const speed=radius*(center ? .41:.93)*(1+signed()*(ring ? .021:.087));
      const colour=center?heart:outer;
      const last=willow?gold:ring?heart:random()<.23?ivory:colour;
      const length=(willow?2.55:ring ? .36:1.13)*(.8+random()*.41);
      star(origin,[x*speed,y*speed+6,z*speed],t+.028*random(),life,length,
        willow ? .86:1.01,colour,last,.68+random()*.59,random());
    }
  }

  // Silver and gold canopy. A few comets are already rising on opening.
  volley(-.23,lilac,1,.16);
  shell(.8,0,149,65,ivory,gold,'willow');
  for(const side of [-1,1])shell(1.06,side*.78,103,48,silver,rose);
  volley(3.05,gold,.76,.55,.87);
  for(const side of [-1,1])shell(4.08,side*.53,120,53,rose,ivory,'petals');
  shell(5.61,0,173,69,gold,silver);
  volley(7.03,lilac,1,0,1.19);
  for(let i=-2;i<=2;i++)shell(7.94+Math.abs(i)*.12,i*.48,175-i*i*17,53,ivory,scarlet,'willow');
  // Sequential red and blue concentric rings and flower-like star clusters.
  volley(11.01,scarlet,.8,1.21);
  for(let j=0;j<5;j++)shell(11.7+j*.49,j*.47-.94,106+j*12,39,j%2?lilac:scarlet,ivory,'ring');
  shell(15.59,.04,148,64,rose,silver,'petals');
  volley(16.1,rose,1.24,-.64,.82);
  for(const side of [-1,1])shell(16.63,side*.87,86,42,scarlet,gold);
  shell(18.53,0,192,72,gold,silver,'willow');
  volley(18.78,silver,.87,.37,1.16);
  for(const side of [-1,1])shell(19.21,side*.68,123,52,lilac,rose,'ring');
  for(let i=-1;i<=1;i++)shell(21.4+i*.27,i*.79,120+signed()*17,47,rose,ivory,'petals');
  // Cooler interlude, then hanging gold trails lit over a violet haze.
  volley(23.41,jade,1.14,.97);
  for(const side of [-1,1])shell(24.34,side*.42,142,48,jade,ivory,'ring');
  shell(26.11,.07,178,63,silver,lilac);
  for(let i=-2;i<=2;i++)shell(28+i*.37,i*.48,103+i*8,40,lilac,ivory);
  volley(30.03,lilac,1.29,.34,1.12);
  for(let i=-2;i<=2;i++)shell(30.9+Math.abs(i)*.09,i*.49,193-i*i*14,62,gold,ivory,'willow');
  volley(33.14,silver,.7,-.44);
  for(const side of [-1,1])shell(34.46,side*.61,108,51,scarlet,rose,'petals');
  // Low fans under two tiers of warm white and gold stars.
  for(let i=-2;i<=2;i++)shell(36.68+i*.3,i*.45,118,45,i%2?silver:gold,scarlet);
  volley(37.29,scarlet,1.1,.37);
  shell(38.41,0,181,65,silver,ivory,'willow');
  for(const side of [-1,1])shell(39.78,side*.8,104,47,rose,ivory);
  volley(40.47,lilac,1,.22,1.18);
  for(let i=-2;i<=2;i++)shell(41.97+i*.1,i*.49,191-i*i*7,56,ivory,gold,'willow');
  for(let i=-1;i<=1;i++)shell(42.61,i*.69,99+signed()*6,49,gold,scarlet);
  volley(42.76,gold,.87,0,1.18);
  shell(43.31,0,192,76,gold,silver,'willow');
}

// Star paths have analytical linear drag and gravity. The start velocity
// and age are enough to reconstruct the head and every previous trail point.
// Liftoff and the shorter rises use the ballistic limit as drag tends to zero.
const pathShader=`
uniform float clock,viewport;
attribute vec3 origin,impulse,first,last;
attribute vec4 cue;
attribute vec2 variation;
varying vec3 tint;
varying float opacity;
vec3 samplePath(float t){
  float k=cue.w;
  float d=k==0.?t:(1.-exp(-k*t))/k;
  float drop=k==0.?4.905*t*t:9.81*(t-d)/k;
  return origin+impulse*d+vec3(-.34*t*t,-drop,.49*t*t);
}
vec3 temperature(float age){
  return mix(first,last,smoothstep(.26,.76,age/cue.y));
}
float decay(float age){
  float a=age/cue.y;
  return (1.-smoothstep(.59,1.,a))*(.7+.3*exp(-a*5.));
}
bool hidden(float age){
  return age<0. || age>cue.y+cue.z;
}
`;

const glowVertex=pathShader+`
void main(){
  float age=clock-cue.x;
  float seed=variation.y;
  float lag=position.x;
  bool head=lag<.001;
  float t=age-lag*cue.z;
  if(hidden(age)||t<0.||t>cue.y){
    gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
  }
  vec3 p=samplePath(t);
  float grain=fract(seed*113.+lag*29.4);
  if(!head){
    p+=lag*vec3(2.2*grain-1.1, -1.82*lag, 2.2*fract(grain*135.)-1.1);
  }
  vec4 view=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*view;
  float ppm=viewport*projectionMatrix[1][1]*.5/max(-view.z,1.);
  float glimmer=pow(.5+.5*cos(clock*(11.+3.*grain)+seed*173.+lag*63.),6.);
  bool launcher=cue.w==0.;
  float size=head?(launcher?3.95:2.52):1.04;
  gl_PointSize=clamp(size*ppm,head?3.55:1.48,head?30.:8.);
  opacity=variation.x*decay(t)*min(1.,ppm*2.5);
  if(head){
    opacity*=1.28+glimmer*1.7;
    tint=temperature(t);
  }else{
    opacity*=(1.-lag)*(.07+glimmer*1.54);
    tint=mix(temperature(t),vec3(1.,.47,.14),.41);
  }
  opacity*=smoothstep(.5,6.,-view.z)*smoothstep(.5,4.,p.y);
}`;
const glowFragment=`
varying vec3 tint;
varying float opacity;
void main(){
  vec2 v=gl_PointCoord-.5;
  float r2=dot(v,v);
  float core=exp(-r2*61.);
  vec3 radiance=tint*(core*4.3+.38*max(0.,exp(-r2*13.)-.039));
  radiance+=core*core*.47;
  gl_FragColor=vec4(radiance,opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const trailVertex=pathShader+`
varying float across,tail;
void main(){
  float age=clock-cue.x;
  if(hidden(age)){
    gl_Position=vec4(2.,2.,2.,1.);return;
  }
  // Form a narrow camera-facing ribbon using the projected trajectory
  // derivative, so the correct side faces each mirror camera too.
  float t=mix(min(age,cue.y),max(0.,age-cue.z),position.y);
  vec3 p=samplePath(t);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vec3 delta=mat3(modelViewMatrix)*(samplePath(t+.012)-p);
  vec2 tangent=delta.xy-delta.z*eye.xy/min(-1.,eye.z);
  vec2 normal=vec2(-tangent.y,tangent.x)/max(.001,length(tangent));
  float scale=viewport*projectionMatrix[1][1]*.5/max(1.,-eye.z);
  across=position.x;
  tail=(age-t)/cue.z;
  float thickness=(cue.w==0. ? .85 : .45)*variation.x*(1.-.58*tail);
  float halfWidth=clamp(scale*thickness,1.,7.);
  eye.xy+=normal*halfWidth/scale*across;
  gl_Position=projectionMatrix*eye;
  tint=mix(temperature(t),vec3(1.,.43,.105),tail*.54);
  float wind=.82+.18*sin(64.*t+variation.y*97.);
  opacity=decay(t)*wind*min(1.,scale*1.6)*variation.x*1.47;
  opacity*=smoothstep(.5,7.,-eye.z)*smoothstep(.2,2.,p.y);
}`;
const trailFragment=`
varying vec3 tint;
varying float opacity,across,tail;
void main(){
  float f=max(0.,1.-tail);
  float hot=exp(-3.6*across*across);
  gl_FragColor=vec4(tint,opacity*f*sqrt(f)*hot);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Deterministic, seamless density field for expanding clouds of drifting smoke.
function noiseMap(){
  const side=128,random=randomStream(817);
  const temp=new Float32Array(side*side),pixels=new Uint8Array(temp.length);
  const smooth=x=>x*x*(3-2*x);
  for(let n=4;n<=side;n*=2){
    const grid=Float32Array.from({length:n*n},random);
    const get=(x,y)=>grid[(x%n)+(y%n)*n];
    for(let i=0;i<temp.length;i++){
      const x=(i%side)*n/side,y=Math.floor(i/side)*n/side;
      const ix=Math.floor(x),iy=Math.floor(y),a=smooth(x-ix),b=smooth(y-iy);
      temp[i]+=((1-b)*((1-a)*get(ix,iy)+a*get(ix+1,iy))+
         b*((1-a)*get(ix,iy+1)+a*get(ix+1,iy+1)))*2/n;
    }
  }
  for(let i=0;i<temp.length;i++)pixels[i]=255*temp[i];
  const texture=new T.DataTexture(pixels,side,side,T.RedFormat);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
const smokeVertex=`
attribute vec3 origin,first;
attribute vec4 cue;
uniform float clock;
varying vec2 q;
varying vec3 tint;
varying float age,seed,gain,fade;
void main(){
  age=clock-cue.x;
  if(age<0.||age>6.5){
    gl_Position=vec4(2.,2.,2.,1.);return;
  }
  q=position.xy;
  seed=cue.w;
  tint=first;
  gain=cue.z;
  vec3 p=origin+vec3(-1.3,1.45,4.1+1.7*seed)*age;
  vec4 view=modelViewMatrix*vec4(p,1.);
  fade=smoothstep(5.,54.,-view.z)*(1.-smoothstep(3.1,6.5,age));
  float radius=cue.y*(.45+.6*sqrt(age));
  view.xy+=q*radius*vec2(1.+.12*age,.88);
  gl_Position=projectionMatrix*view;
}`;
const smokeFragment=`
uniform sampler2D density;
uniform vec3 bounce;
varying vec2 q;
varying vec3 tint;
varying float age,seed,gain,fade;
void main(){
  float r2=dot(q,q);
  if(r2>1.)discard;
  vec2 p=q*.63+vec2(seed*12.6,seed*31.+age*.033);
  float n=texture2D(density,p).r+.42*texture2D(density,p*2.37).r;
  float gas=smoothstep(.28,.97,n)*(1.-r2)*(1.-r2);
  float bloom=exp(-r2*23.-age*8.);
  vec3 col=vec3(.083,.071,.131)+.5*bounce;
  col+=tint*(1.8*exp(-age*1.93))*(1.-r2);
  col+=bloom*mix(tint,vec3(1.),.53)*9.;
  float alpha=(gas*.53+bloom*.48)*gain*fade;
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function ribbon(steps){
  const pos=[],indices=[];
  for(let i=0;i<=steps;i++){
    const s=i*2;
    pos.push(-1,i/steps,0, 1,i/steps,0);
    if(i>0)indices.push(s-2,s-1,s,s,s-1,s+1);
  }
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setIndex(indices);
  return geometry;
}

export function createFireworks(scene){
  const group=new T.Group();
  group.name='Marina Bay | Fireworks';
  group.visible=false;
  scene.add(group);
  const compact=typeof innerWidth!=='undefined'&&innerWidth<820;
  const viewport=new T.Vector4();
  const haze={origin:[],first:[],cue:[]},batches=[];
  const uniforms={clock:{value:0},viewport:{value:800},bounce:{value:new T.Vector3()}};
  function shader(vertexShader,fragmentShader,smoke=false){
    return new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,
      blending:smoke?T.NormalBlending:T.AdditiveBlending,
      side:T.DoubleSide,forceSinglePass:true
    });
  }
  function prepare(){
    // Keep just the current and overlapping three-second batches in the
    // render list. No particle buffers or texture uploads change mid-show.
    const batchesByTime=new Map();
    function star(p,v,start,life,trail,drag,a,b,brightness,seed){
      const key=Math.floor(start/3);
      let batch=batchesByTime.get(key);
      if(!batch){
        batch={begin:start,end:start,data:{origin:[],impulse:[],cue:[],first:[],last:[],variation:[]}};
        batchesByTime.set(key,batch);
      }
      batch.begin=Math.min(batch.begin,start);
      batch.end=Math.max(batch.end,start+life+trail);
      const d=batch.data;
      d.origin.push(...p);d.impulse.push(...v);
      d.cue.push(start,life,trail,drag);d.first.push(...a);d.last.push(...b);
      d.variation.push(brightness,seed);
    }
    function cloud(t,p,c,r,gain,seed){
      haze.origin.push(...p);haze.first.push(...c);haze.cue.push(t,r,gain,seed);
    }
    cues(star,cloud,compact);
    uniforms.density={value:noiseMap()};
    function add(parent,object,label,index){
      object.name=label;object.frustumCulled=false;object.renderOrder=index;
      object.onBeforeRender=renderer=>{
        uniforms.viewport.value=renderer.getCurrentViewport(viewport).w;
      };
      parent.add(object);
    }
    function attach(data,meshes){
      for(const [key,values] of Object.entries(data)){
        const count=key==='cue'?4:key==='variation'?2:3;
        const attribute=new T.InstancedBufferAttribute(new Float32Array(values),count);
        for(const geometry of meshes){
          geometry.setAttribute(key,attribute);
          geometry.instanceCount=attribute.count;
        }
      }
    }
    const trails=shader(trailVertex,trailFragment),heads=shader(glowVertex,glowFragment);
    for(const {begin,end,data} of batchesByTime.values()){
      const part=new T.Group();
      part.name='Aerial stars and launch fans';
      group.add(part);batches.push({begin,end,part});
      const band=ribbon(compact?8:13);
      const sparks=new T.InstancedBufferGeometry();
      const delay=[];
      const n=compact?4:7;
      for(let i=0;i<n;i++)delay.push(i/n,0,0);
      sparks.setAttribute('position',new T.Float32BufferAttribute(delay,3));
      attach(data,[band,sparks]);
      add(part,new T.Mesh(band,trails),'Trailing sparks',53);
      add(part,new T.Points(sparks,heads),'Glowing stars and embers',54);
    }
    const puffs=ribbon(1);
    puffs.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
    attach(haze,[puffs]);
    add(group,new T.Mesh(puffs,shader(smokeVertex,smokeFragment,true)),'Drifting smoke',52);
  }
  return (seconds,active)=>{
    group.visible=!!active;
    if(!active)return;
    if(!batches.length)prepare();
    const t=Math.max(seconds,0)%fireworksDuration;
    uniforms.clock.value=t;
    for(let i=0;i<batches.length;i++){
      const b=batches[i];
      b.part.visible=t>=b.begin&&t<=b.end;
    }
    // Coarse spill from the current bursts on older clouds.
    const light=uniforms.bounce.value.set(0,0,0);
    for(let i=0,j=0;i<haze.cue.length;i+=4,j+=3){
      const age=t-haze.cue[i];
      if(age<0||age>.98||haze.cue[i+2]<.9)continue;
      const power=.55*Math.exp(-age*4.);
      light.x+=haze.first[j]*power;
      light.y+=haze.first[j+1]*power;
      light.z+=haze.first[j+2]*power;
    }
  };
}
