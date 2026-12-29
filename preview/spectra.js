// Original silent 48 s waterfront study. Real Spectra duration 15 minutes.
// Source: https://www.marinabaysands.com/attractions/spectra.html
// Pontoon and fountain positions rounded from © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/way/1387783261 and nodes 12846856838–12846856857.
// ENU origin 1.284 N 103.860 E, Three.js X east, −Z north. Water at Y 0.
import * as THREE from 'three';

export function createSpectra(scene) {
  const group = new THREE.Group();
  group.name = 'Event Plaza | silent water and light study';
  group.visible = false;
  scene.add(group);
  const clock = {value: 0}, scale = {value: 800};
  const uniforms = {clock, scale};
  const tau = Math.PI * 2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const mix = (a,b,k) => a+(b-a)*k;
  const centre = [-259.1,-60.4], prism = [-281.8,-73.3];
  const left = [-239.2,28.6], right = [-172.4,-91.5];
  const front = [left,[-233.5,11.7],[-227.6,-2.3],[-222.4,-15.5],[-216.7,-28.9],
    [-210.2,-40.1],[-201.9,-53.5],[-193.7,-65.7],[-184.7,-77.5],right];
  const screens = [[-287.3,-7.2],[-268.2,-66.2],[-227.2,-113.7]];
  const spots = [[-239.1,-7],[-233.3,-21.7],[-229.8,-45.9],[-212.1,-59.3],[-203.4,-72.1]];
  const glsl = `
    uniform float clock;
    const float tau=6.28318530718;
    float pulse(float t,float c,float sharpness){
      return pow(.5+.5*cos((t-c)*tau/48.),sharpness);
    }
    vec3 hue(float t,float x){
      vec3 ice=vec3(.13,.74,1.);
      vec3 orchid=vec3(.65,.19,1.);
      vec3 rose=vec3(1.,.18,.47);
      vec3 gold=vec3(1.,.66,.19);
      vec3 c=mix(ice,orchid,.5+.5*cos(t*tau/16.+3.5*x));
      c=mix(c,rose,pulse(t+x*2.,19.,3.));
      c=mix(c,gold,pulse(t-x*3.,31.,5.));
      return mix(c,vec3(.45,.93,1.),pulse(t,42.,9.)*.64);
    }
  `;
  const attr = (g,name,data,n) => g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
  const shader = (vs,fs) => new THREE.ShaderMaterial({
    uniforms,vertexShader:glsl+vs,fragmentShader:glsl+fs,
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    toneMapped:false,side:THREE.DoubleSide,forceSinglePass:true
  });
  function add(mesh,name){
    mesh.name=name;mesh.frustumCulled=false;group.add(mesh);return mesh;
  }
  // Fixed seeds give identical trajectories after scrubbing or switching viewpoints.
  let seed=7381;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const xyz=[],kind=[],random=[];
  function emitter(point,index,type,count,offset=0){
    for(let i=0;i<count;i++){
      xyz.push(point[0],.29,point[1]);
      kind.push(index,type,offset,(i+rand())/count);
      random.push(rand(),rand(),rand(),rand());
    }
  }
  // Long arms of the V carry vertical jets, inshore positions carry arch jets.
  for(const sign of [-1,1]){
    const end=sign<0?left:right;
    for(let i=1;i<=14;i++){
      const q=i/14;
      emitter([mix(centre[0],end[0],q),mix(centre[1],end[1],q)],sign*q,0,500);
    }
  }
  for(let i=0;i<front.length;i++){
    const u=2*i/(front.length-1)-1;
    for(const sign of [-1,1])emitter(front[i],u,1,296,sign);
  }
  screens.forEach((point,i)=>emitter(point,i-1,2,3100));
  spots.forEach((point,i)=>{
    for(let j=-2;j<=2;j++)emitter(point,(i-2)/2,3,204,j/2);
  });
  for(let i=0;i<8;i++)emitter(centre,0,4,180,i/8);
  const spray=new THREE.BufferGeometry();
  attr(spray,'position',xyz,3);attr(spray,'kind',kind,4);attr(spray,'randoms',random,4);
  const jets = add(new THREE.Points(spray,shader(`
    uniform float scale;
    attribute vec4 kind,randoms;
    varying vec4 light;
    void main(){
      float n=kind.x,k=kind.y,lane=kind.z;
      vec4 r=randoms;
      // Each drop retains its initial velocity. Actual fall acceleration is 9.81 m/s².
      float life=k<.5?6.:k<1.5?4.:k<2.5?6.:k<3.5?3.:4.;
      float age=fract(clock/life+kind.w)*life;
      float launch=clock-age;
      float beat=launch*tau/48.;
      float crest=.5+.5*cos(beat*6.-abs(n)*5.4);
      float high=pulse(launch,39.,5.);
      float low=pulse(launch,25.,5.);
      float wave=.5+.5*sin(beat*8.+7.*n);
      float height=1.,size=.19,alpha=.22,angle=0.;
      vec2 speed=vec2(0.);
      vec2 across=vec2(.485,-.875),outward=vec2(-.875,-.485);
      if(k<.5){
        height=(4.+(13.+9.*high)*(.15+.85*crest)+7.*wave)*(1.-.71*low);
        speed=across*(.43*sin(beat*4.+n*4.))+outward*.25;
        alpha=.125; size=.72;
      }else if(k<1.5){
        height=2.4+7.6*wave+3.3*low;
        speed=across*lane*(4.8+1.4*cos(beat*5.+n*2.))+outward*2.2;
        alpha=.18;size=.48;
      }else if(k<2.5){
        angle=(2.*r.x-1.)*1.06;
        float spread=(.67+.33*r.y)*(.85+.15*cos(beat*3.+n));
        height=19.*pow(cos(angle),2.)*spread;
        speed=across*(14.*sin(angle)*spread)+outward*((r.w-.5)*2.);
        alpha=.039*(.35+.65*pulse(launch,18.,2.)+.47*high);
        size=.76+.71*r.z;
      }else if(k<3.5){
        height=1.3+5.8*crest+1.3*low;
        speed=across*(lane*4.8+1.75*sin(beat*8.+n*3.))+outward*(.9+1.4*wave);
        alpha=.107; size=.48;
      }else{
        float spin=lane*tau+beat*6.;
        speed=vec2(cos(spin),sin(spin))*3.5;
        height=4.+11.*crest; size=.51; alpha=.094;
      }
      float vy=sqrt(19.62*height)*(.965+.07*r.z);
      float rise=age*(vy-4.905*age);
      float tend=2.*vy/9.81;
      float u=clamp(age/tend,0.,1.);
      vec3 pos=position;
      float scatter=(.034+1.15*u*u)*(k>1.5&&k<2.5?2.:1.);
      pos.xz+=age*(speed+(r.xy-.5)*scatter)+vec2(-.10,.05)*age*age;
      pos.y+=rise;
      vec4 view=modelViewMatrix*vec4(pos,1.);
      gl_Position=projectionMatrix*view;
      float diameter=scale*projectionMatrix[1][1]*size/max(1.,-view.z);
      gl_PointSize=clamp(diameter*(1.23+1.45*u)*(.78+.4*r.w),1.2,36.);
      vec3 c=hue(clock,n);
      if(k>1.5&&k<2.5)c=mix(c,hue(clock+5.,r.x),.54);
      else c=mix(c,vec3(1.),.045+.19*r.w*r.w);
      float brightness=alpha*(1.-.91*u*u)*(.7+.53*r.w);
      if(rise<0.||view.z>-.7){brightness=0.;gl_Position=vec4(2.,2.,2.,1.);}
      light=vec4(c,brightness);
    }`,`
    varying vec4 light;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;float q=dot(p,p);
      if(q>1.)discard;
      gl_FragColor=vec4(light.rgb,light.a*(exp(-3.8*q)-.022));
    }`)),'Gravity-driven water jets and atomized spray');
  const vp=new THREE.Vector2();
  jets.onBeforeRender=(renderer)=>{renderer.getDrawingBufferSize(vp);scale.value=vp.y*.74;};
  // Three translucent fan-shaped mist projections, with a travelling wave
  // calculated in the screen's own coordinates rather than in camera space.
  const mist=shader(`
    varying vec2 st;
    void main(){
      st=uv;
      vec3 p=position;
      p.z+=.24*sin(uv.x*25.+clock*tau/6.)*uv.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,`
    varying vec2 st;
    void main(){
      vec2 p=vec2((st.x-.5)*2.,st.y);
      float r=length(p),theta=atan(p.x,p.y+.015),a=clock*tau/48.;
      float mask=smoothstep(0.,.14,p.y)*(1.-smoothstep(.58,1.,r));
      float ribs=.53+.21*sin(theta*77.+a*17.+r*8.)+.24*sin(theta*133.-a*12.-r*15.);
      float lace=.5+.5*cos(18.*r+5.*cos(4.*theta+a*6.)-a*12.);
      float strength=(.21+.81*pulse(clock,17.,3.)+.37*pulse(clock,37.,7.));
      vec3 c=mix(hue(clock,p.x),hue(clock+8.,-p.x),lace);
      gl_FragColor=vec4(c,strength*mask*(ribs*.22+pow(lace,3.)*.34));
    }`);
  for(const [x,z] of screens){
    const p=add(new THREE.Mesh(new THREE.PlaneGeometry(47,20,32,10),mist),'Projected water veil');
    p.rotation.y=1.064;p.position.set(x,10.2,z);
  }
  // Light sheets and soft luminous threads are rendered as one batched mesh.
  const rays=[],params=[],idx=[];
  function shaft(origin,target,width,phase,style){
    const base=rays.length/3;
    for(const t of [0,1])for(const side of [-1,1]){
      rays.push(...origin);params.push(t,side,width,phase);
      tips.push(...target,style);
    }
    idx.push(base,base+1,base+2,base+2,base+1,base+3);
  }
  const tips=[];
  for(let i=-9;i<=9;i++){
    const u=i/9;
    const start=[prism[0],9.6,prism[1]],end=[-393+61*u,32+35*(1-u*u),-134-110*u];
    shaft(start,end,.45,u,0);shaft(start,end,3.6,u,1);
  }
  // A restrained shaft connects the high roof and prism during the bright passage.
  for(const w of [.23,2.1])shaft([78,199,35],[prism[0],10.6,prism[1]],w,0,w<1?2:3);
  const rayGeo=new THREE.BufferGeometry();
  attr(rayGeo,'position',rays,3);attr(rayGeo,'beam',params,4);attr(rayGeo,'tip',tips,4);
  rayGeo.setIndex(idx);
  add(new THREE.Mesh(rayGeo,shader(`
    attribute vec4 beam,tip;
    varying vec4 v;
    void main(){
      float a=clock*tau/48.;
      vec3 end=tip.xyz;
      if(tip.w<1.5)end.y+=12.*sin(a*5.+beam.w*2.)+4.*cos(a*7.+beam.w*3.);
      vec3 p=(modelViewMatrix*vec4(position,1.)).xyz;
      vec3 q=(modelViewMatrix*vec4(end,1.)).xyz;
      vec3 dir=q-p;
      vec3 wing=normalize(cross(dir,p)+vec3(.00001));
      vec3 outPos=mix(p,q,beam.x)+wing*beam.y*beam.z*(.44+.56*beam.x);
      v=vec4(beam.xy,beam.w,tip.w);
      gl_Position=projectionMatrix*vec4(outPos,1.);
    }`,`
    varying vec4 v;
    void main(){
      float glow=mod(v.w,2.);
      float passage=.08+.72*pulse(clock,9.,3.)+.84*pulse(clock,37.,4.);
      float fall=v.w<1.5?(1.-smoothstep(.31,1.,v.x)):.64;
      float intensity=passage*fall*exp(-3.*v.y*v.y)*mix(.82,.091,glow);
      vec3 col=mix(hue(clock,v.z),vec3(.65,1.,1.),.22);
      gl_FragColor=vec4(col,intensity);
    }`)),'Slowly sweeping light fan');
  const base=new THREE.MeshBasicMaterial({color:0x142435});
  function pontoon(a,b,width){
    const line=add(new THREE.Mesh(new THREE.BoxGeometry(width,.32,Math.hypot(a[0]-b[0],a[1]-b[1])),base),'Floating jet support');
    line.position.set((a[0]+b[0])*.5,.10,(a[1]+b[1])*.5);
    line.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  }
  pontoon(left,[-264.6,-85.1],1.6);pontoon(right,[-283.9,-51.3],1.6);
  const jewelMat=new THREE.MeshBasicMaterial({color:0xa6ebff,transparent:true,opacity:.68,side:THREE.DoubleSide,depthWrite:false});
  const jewel=add(new THREE.Mesh(new THREE.OctahedronGeometry(1),jewelMat),'12 m prism | visual approximation');
  jewel.scale.set(2.35,6,2.35);jewel.position.set(prism[0],6.08,prism[1]);
  const lines=new THREE.LineSegments(new THREE.EdgesGeometry(jewel.geometry),new THREE.LineBasicMaterial({color:0xb3f6ff,transparent:true,opacity:.72}));
  jewel.add(lines);
  // Low flares on the pontoon lights. The host water pass captures the geometry.
  const pools=[...front,...spots,...screens,centre,prism];
  const halos=new THREE.BufferGeometry();
  attr(halos,'position',pools.flatMap(([x,z])=>[x,.5,z]),3);
  add(new THREE.Points(halos,shader(`
    uniform float scale;
    varying vec3 c;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(scale*projectionMatrix[1][1]*5./max(-p.z,1.),2.,64.);
      c=hue(clock,(-position.z-39.)/65.);
    }`,`
    varying vec3 c;
    void main(){
      vec2 q=gl_PointCoord-.5;float r=dot(q,q);
      if(r>.25)discard;
      gl_FragColor=vec4(c,.38*exp(-22.*r)+.56*exp(-460.*r));
    }`)),'Pontoon lamps');
  return function updateSpectra(t,active){
    group.visible=Boolean(active);
    if(!group.visible)return;
    clock.value=((t%48)+48)%48;
    jewelMat.color.setHSL(.61+.17*Math.sin(tau*clock.value/24),.89,.69);
  };
}
