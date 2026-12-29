import {createWalk} from './walk.js';
import {createSpectra} from './spectra.js';
import {createRhapsody} from './rhapsody.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as sunCalc from 'suncalc';
import site from '../models/site.json';

const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a);
const C=x=>new T.Color(x), rad=Math.PI/180;
const pos=(lat,lon,h=0)=>V((lon-103.86)*111292,h,-(lat-1.284)*110575);
const hub=pos(1.287477,103.860443),apple=pos(1.2833304,103.8575713);
const lv=pos(1.285139,103.85857605),stad=pos(1.3044408,103.8743463,1.5);
const place={
 'Marina-Bay-Sands':V(0,1.5,0),'ArtScience-Museum':V(-90,1.5,-231),
 'Supertree-Grove':V(445.4,1.5,213.75),'Helix':hub,'National-Stadium':stad,
 'North-Crystal-Pavilion':lv,'Apple-Marina-Bay-Sands':apple,
 'Conservatories':pos(1.2845255,103.8646877,1.5),'Singapore-Flyer':pos(1.2894104,103.8631253,1.5)
};
const views=[
 ['Marina Bay',[-564,112,-332],[5,59,-20]],
 ['Marina Bay Sands',[-303,140,-108],[55,87,13]],
 ['Apple Marina Bay Sands',[-267,9,123],[-270,5,74]],
 ['Louis Vuitton',[-102,9,-161],[-151,6,-131]],
 ['ArtScience Museum',[-167,55,-340],[-90,17,-231]],
 ['Helix Bridge',[-52,30,-319],[54,10,-390]],
 ['Singapore Flyer',[212,44,-791],[345,76,-598]],
 ['Supertree Grove',[357,19,306],[446,18,224]],
 ['Flower Dome & Cloud Forest',[401,64,-315],[578,5,-30]],
 ['National Stadium',[1230,103,-2082],[1595,8,-2260]],
 ['Bay from SkyPark',[121,212,-100],[-473,30,-185]],
 ['Over the reservoir',[1054,552,-561],[21,91,-117]],
 ['Event Plaza • Spectra',[-131,13,14],[-240,7,-46]],
 ['Grove • Garden Rhapsody',[363,11,307],[440,25,220]],
 ['Spectra from the bay',[-549,35,-234],[0,81,-15]],
 ['Gardens from above',[315,113,388],[448,21,208]]
];
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,innerWidth/innerHeight,.55,11000);
function createRenderer(){
 try{return new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}
 catch(error){
   $('status').textContent='This view needs WebGL 2. Enable graphics acceleration or ';
   const link=document.createElement('a');
   link.href='https://swc927.github.io/singapore-marina-bay-tour/guide.html';
   link.textContent='open the photo guide';
   $('status').append(link);throw error
 }
}
const renderer=createRenderer();
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.domElement.setAttribute('aria-label','Interactive model of Marina Bay and Kallang');
document.body.prepend(renderer.domElement);
const controls=new OrbitControls(cam,renderer.domElement);
controls.minDistance=1;controls.maxDistance=2750;controls.maxPolarAngle=Math.PI*.499;
controls.enableDamping=true;controls.dampingFactor=.12;
const bridgeWalk=createWalk(cam,hub);
let walking=false;
function frameLayout(){
 const w=innerWidth,h=innerHeight;
 cam.near=walking?.075:.55;
 cam.fov=walking?(w/h<.8?85:68):(w/h<.8?72:52);
 cam.setViewOffset(w,h,0,h*(walking?.036:w<700?.105:.058),w,h)
}
frameLayout();
const skyLight=new T.HemisphereLight(0xccedff,0x947f74,1.6),sun=new T.DirectionalLight(0xffe2b4,2.9);
scene.add(skyLight,sun,sun.target);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.bias=-.00018;sun.shadow.normalBias=.19;
scene.fog=new T.FogExp2(0xc1d5d6,.00058);
const haze=C(0xdcb58a),zenith=C(0x184569);
const sky=new T.Mesh(new T.SphereGeometry(9300,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{direction:{value:V(1,1,0)},haze:{value:haze},zenith:{value:zenith},shine:{value:1}},
 vertexShader:'varying vec3 dir; void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 dir;
 uniform vec3 direction,haze,zenith;
 uniform float shine;
 void main(){
  vec3 d=normalize(dir); float a=max(dot(d,direction),0.);
  float v=pow(clamp(d.y,0.,1.),.53);
  vec3 c=mix(haze,zenith,v);
  c+=shine*vec3(1.,.63,.31)*(pow(a,21.)*.43+pow(a,590.)*1.25+smoothstep(.99997,.999994,a)*8.);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
}));
scene.add(sky);
const water=new Reflector(new T.PlaneGeometry(10800,10800),{textureWidth:1024,textureHeight:768,clipBias:.00008,multisample:0});
water.rotation.x=-Math.PI/2;
const wm=water.material;
wm.uniforms.time={value:0};wm.uniforms.day={value:1};wm.uniforms.surfaceHaze={value:haze};
wm.vertexShader=wm.vertexShader.replace('varying vec4 vUv;','varying vec4 vUv; varying vec3 wPos;').replace('vUv = textureMatrix','wPos=(modelMatrix*vec4(position,1.)).xyz;vUv = textureMatrix');
wm.fragmentShader=`
uniform float time,day;uniform vec3 surfaceHaze;
uniform sampler2D tDiffuse;
varying vec4 vUv;
varying vec3 wPos;
void main(){
 vec2 p=wPos.xz;
 float d=max(length(cameraPosition-wPos),1.);
 vec2 uv=vUv.xy/vUv.w;
 float a=sin(p.x*.72+p.y*1.55+time*1.6)+.7*sin(p.y*2.74-time*1.26+p.x*.53);
 float b=sin(p.y*6.37+p.x*.96+time*2.5+sin(p.x*3.07-p.y*1.17+time))*.7;
 float h=(a*.57+b)*min(1.,38./sqrt(d));
 uv+=vec2(b*.0023,h*.007)*min(1.,d*.07);
 vec3 refl=texture2D(tDiffuse,uv).rgb*.5+texture2D(tDiffuse,uv+vec2(.0007,.0023)).rgb*.25+texture2D(tDiffuse,uv-vec2(.0007,.0023)).rgb*.25;
 float edge=pow(1.-clamp((cameraPosition.y-wPos.y)/d,0.,1.),3.);
 vec3 base=mix(vec3(.004,.015,.026),vec3(.042,.135,.138),day);
 vec3 c=mix(base,refl,.16+.55*edge)*(1.+.075*h);
 c=mix(c,surfaceHaze,smoothstep(1250.,3900.,d));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
scene.add(water);
function shape(loop){
 return new T.Shape(loop.map(([x,y])=>new T.Vector2(x,y)));
}
function ground(){
 function flat(arr,h,colour){
  const shapes=arr.map(([outline,...holes])=>{const out=shape(outline);out.holes=holes.map(shape);return out});
  const g=new T.ExtrudeGeometry(shapes,{depth:h,bevelEnabled:false});
  const m=new T.Mesh(g.rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:colour,roughness:.86}));
  m.receiveShadow=true;scene.add(m);
 }
 flat(site.land,1.5,0xabaea6);
 flat(site.parks.map(p=>[p]),1.53,0x68896f);
 const lanes=[];
 for(const line of site.paths){
  for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1],[u,v]=line[i];
   lanes.push(x,1.61,-y,u,1.61,-v);
  }
 }
 scene.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lanes,3)),
  new T.LineBasicMaterial({color:0x97a7ac,transparent:true,opacity:.14,depthWrite:false})));
 const blocks=[];
 for(const [id,h,f,outline] of site.buildings){
   const g=new T.ExtrudeGeometry(shape(outline),{depth:h-f,bevelEnabled:false});
   g.rotateX(-Math.PI/2).translate(0,f+1.5,0);
   blocks.push(g);
 }
 const city=new T.Mesh(mergeGeometries(blocks),new T.MeshStandardMaterial({color:0x587187,roughness:.57,metalness:.12}));
 city.name='OSM context | approximate';city.castShadow=city.receiveShadow=true;scene.add(city);
}
const nightTex=new T.TextureLoader().load(NIGHT_PHOTO);
nightTex.colorSpace=T.SRGBColorSpace;
nightTex.anisotropy=4;
const lights=[],loaded={},keys=new Set(),loader=new GLTFLoader();
async function addModel([name,blob]){
 const raw=blob.endsWith('.glb') ? new Uint8Array(await fetch(blob).then(r=>{
   if(!r.ok)throw new Error('Unable to load '+name+'. Refresh the page to retry.');
   return r.arrayBuffer()
 })) :
    Uint8Array.fromBase64 ? Uint8Array.fromBase64(blob) : Uint8Array.from(atob(blob),c=>c.charCodeAt(0));
 const g=(await loader.parseAsync(raw.buffer,'')).scene;
 g.name=name;g.position.copy(place[name]);scene.add(g);loaded[name]=g;
 const mats=new Set();
 g.traverse(m=>{
  if(!m.isMesh)return;
  let a=m.material;
  if(a.name.includes('Photo 02')){
    // Register three quadrilaterals on Jakub Hałun’s CC BY 4.0 evening view (06).
    a=m.material=a.clone();
    const pts=/Tower.?1/.test(m.name)?[803,94,878,68,814,252,884,250]:
      /Tower.?2/.test(m.name)?[677,124,749,105,693,276,756,268]:
      [553,142,624,128,568,298,630,297];
    const xy=m.geometry.getAttribute('position');
    const uvs=[];
    m.geometry.computeBoundingBox();
    const {min,max}=m.geometry.boundingBox;
    for(let i=0;i<xy.count;i++){
      const t=(xy.getY(i)-69)/123;
      const u=T.MathUtils.clamp(.5+((xy.getX(i)-min.x)/(max.x-min.x)-.5)*60/(53+7*t),0,1);
      const mix=(a,b)=>a*u+b*(1-u);
      const x=mix(pts[0],pts[2])*t+mix(pts[4],pts[6])*(1-t);
      const y=mix(pts[1],pts[3])*t+mix(pts[5],pts[7])*(1-t);
      uvs.push(x/1280,1-y/703);
    }
    m.geometry.setAttribute('uv1',new T.Float32BufferAttribute(uvs,2));
    nightTex.channel=1;
    a.emissiveMap=nightTex;a.emissive.set(0xffefdd);
    lights.push([a,2.15]);
    a.polygonOffset=true;a.polygonOffsetFactor=-3;a.polygonOffsetUnits=-4;
    a.side=T.DoubleSide;return;
  }
  m.receiveShadow=true;m.castShadow=!a.transparent;
  if(m.name.includes('Measured_view'))m.renderOrder=5;
  if(mats.has(a))return;
  mats.add(a);
  if(a.map){a.map.anisotropy=4}
  if(!a.transparent)a.side=T.DoubleSide;
  const n=a.name;
  const colour=/Off-white coated|SkyPark.*soffit/.test(n)?0x8ba9ff:
    /Downlight|Acoustic|Skyway|edge shade/.test(n)?0xffbd75:
    /LED|Spiral/.test(n)?0x589cff:
    /Crown \||upper funnel/.test(n)?0xa44bee:
    /Museum \| white|Museum \| titanium|Photo 15/.test(n)?0x787bd3:
    /SkyPark \| soffit|White arch|ETFE|Fixed cladding/.test(n)?0x79a0bf:null;
  if(colour||a.map){
    if(a.map)a.emissiveMap=a.map;
    a.emissive.set(colour||0xffdeba);
    lights.push([a,/LED|Downlight/.test(n)?4:/Basile/.test(n)?1.05:/Acoustic|upper funnel/.test(n)?.4:/Spiral|Museum/.test(n)?.23:.18]);
  }
 });
}
const time=$('time'),date=$('date'),locationPicker=$('place');
let play=false,fly=false,animMin=0,direction=V(),autoShow='',showEpoch=0;
let fx=()=>{},groveFx=()=>{};
const mins=d=>{const t=new Date(+d+8*3600000);return 60*t.getUTCHours()+t.getUTCMinutes()};
function applySolar(){
 if(!date.value)return;
 const minute=Number(time.value);
 const origin=Date.parse(date.value+'T00:00:00+08:00');
 const d=new Date(origin+60000*minute);
 const {altitude:el,azimuth:az}=sunCalc.getPosition(d,1.284,103.86);
 direction.set(Math.sin(az*rad)*Math.cos(el*rad),Math.sin(el*rad),-Math.cos(az*rad)*Math.cos(el*rad));
 const day=T.MathUtils.smoothstep(el,-7.5,10);
 const gold=T.MathUtils.smoothstep(el,-7,1)*(1-T.MathUtils.smoothstep(el,1,18));
 const twilight=T.MathUtils.smoothstep(el,-12,-3)*(1-day);
 const night=1-T.MathUtils.smoothstep(el,-5.6,1);
 sun.intensity=3.04*T.MathUtils.smoothstep(el,-.65,8)+.68*T.MathUtils.smoothstep(el,8,29);
 sun.color.copy(C(0xff9053).lerp(C(0xfff4de),T.MathUtils.smoothstep(el,0,23)));
 sun.castShadow=el>-.5;
 skyLight.intensity=.26+1.65*day+.5*twilight;
 skyLight.color.copy(C(0x9ebbf4).lerp(C(0xd3ecff),day));
 skyLight.groundColor.copy(C(0x51495e).lerp(C(0xb1a59b),day));
 haze.copy(C(0x14273f).lerp(C(0x608acf),twilight).lerp(C(0xcee3ed),day).lerp(C(0xffb679),gold*.77));
 zenith.copy(C(0x02071a).lerp(C(0x162f6a),twilight).lerp(C(0x296aab),day));
 sky.material.uniforms.direction.value.copy(direction);
 sky.material.uniforms.shine.value=T.MathUtils.smoothstep(el,-5,1);
 scene.fog.color.copy(haze);wm.uniforms.day.value=day;
 renderer.toneMappingExposure=1.05+night*.46;
 for(const [m,k] of lights)m.emissiveIntensity=k*night;
 $('clock').textContent=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
 $('period').textContent='SGT · '+(el< -6?'Night':el<0?'Twilight':el<9?'Low sun':'Day');
 $('stats').textContent='Sun '+az.toFixed(1)+'° bearing  /  '+el.toFixed(1)+'° elevation';
 const target=(fly||walking)?cam.position:controls.target;
 const width=walking?68:Math.max(165,Math.min(1000,cam.position.distanceTo(controls.target)*1.03));
 sun.position.copy(target).addScaledVector(direction,2200);sun.target.position.copy(target);
 Object.assign(sun.shadow.camera,{left:-width,right:width,top:width,bottom:-width,near:80,far:4950});
 sun.shadow.camera.updateProjectionMatrix();
}
const pause=()=>{play=false;$('play').textContent='▷ Time lapse'};
function show(name){
 autoShow=name;showEpoch=performance.now();
 for(const el of document.querySelectorAll('[data-show]'))el.classList.toggle('on',el.dataset.show===name);
 $('stop').hidden=!name;
 document.body.classList.toggle('showing',!!name);
 $('sequence').textContent=name==='spectra'?'48 s · silent study':name==='rhapsody'?'72 s · silent study':'Silent light studies';
 $('pausefx').hidden=!name;
 pausedAt=0;
 $('pausefx').textContent='Pause';
}
let pausedAt=0;
$('pausefx').onclick=()=>{
 if(pausedAt){showEpoch+=performance.now()-pausedAt;pausedAt=0}
 else pausedAt=performance.now();
 $('pausefx').textContent=pausedAt?'Resume':'Pause'
};
$('expandtime').onclick=()=>document.body.classList.toggle('showing');
function performanceView(name){
 pause();show(name);
 if(name==='spectra'){
  time.value=1200;locationPicker.value='14';
 }else{
  time.value=1185;locationPicker.value='13';
 }
 jump()
}
for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>performanceView(b.dataset.show);
$('stop').onclick=()=>show('');
function manual(){if(!date.value||!date.validity.valid)date.value=date.defaultValue;pause();show('');applySolar()}
time.oninput=date.onchange=manual;
$('play').onclick=()=>{if(play)return pause();show('');animMin=+time.value;play=true;$('play').textContent='Ⅱ Pause'};
$('now').onclick=()=>{date.value=new Date(Date.now()+8*3600000).toISOString().slice(0,10);time.value=mins(Date.now());manual()};
document.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{
 const t=sunCalc.getTimes(new Date(date.value+'T12:00:00+08:00'),1.284,103.86,0,480);
 time.value=b.dataset.at==='night'?1260:mins(t[b.dataset.at]);manual();
});
function flight(on,walk=false){
 const wasWalking=walking;
 fly=on;walking=walk;
 controls.enabled=!fly&&!walking;
 keys.clear();drag=null;
 if(wasWalking!==walking)frameLayout();
 document.body.classList.toggle('walking',walking);
 if(walking&&matchMedia('(max-width:850px), (max-height:560px)').matches)document.body.classList.add('showing');
 if(wasWalking&&!walking&&!autoShow)document.body.classList.remove('showing');
 $('flight').textContent=fly?'Orbit':'Fly';
 $('walk').textContent=walking?'Orbit':'Walk Helix';
 $('walk').title=walking?'Return to the bridge overview':'Walk on the Helix Bridge';
 $('touch').classList.toggle('active',fly||walking);
 $('flight').classList.toggle('on',fly);
 $('walk').classList.toggle('on',walking);
 $('navhint').textContent=walking?'Drag to look · W / S along bridge · A / D sideways · Shift fast':
    fly?'Drag to look · WASD move · E / Q up & down · Shift fast':'Drag to orbit · Scroll to zoom · F to fly';
 if(controls.enabled){controls.target.copy(cam.position).addScaledVector(cam.getWorldDirection(V()),30);controls.update()}
 if(wasWalking&&on)applySolar()
}
function enterWalk(){
 pause();show('');
 locationPicker.value='5';
 if(!date.value)date.value=date.defaultValue;
 if(direction.y<0)time.value=555;
 flight(false,true);
 bridgeWalk.start();
 applySolar()
}
function go(from,to){
 flight(false);controls.enableDamping=false;controls.update();controls.enableDamping=true;
 cam.position.set(...from);controls.target.set(...to);controls.update();applySolar()
}
for(const [i,v] of views.entries())locationPicker.add(new Option(v[0],String(i)));
function jump(){const [_,from,to]=views[Number(locationPicker.value)];go(from,to)}
locationPicker.onchange=()=>{
 const i=+locationPicker.value;
 if(i===12||i===14){show('spectra');pause();time.value=1200}
 else if(i===13||i===15){show('rhapsody');pause();time.value=1185}
 else if(autoShow)show('');
 jump()
};$('reset').onclick=jump;
$('flight').onclick=()=>flight(!fly);
$('walk').onclick=()=>walking?jump():enterWalk();
$('hide').onclick=()=>{document.body.classList.add('clean');$('restore').hidden=false};
$('restore').onclick=()=>{document.body.classList.remove('clean');$('restore').hidden=true};
$('creditlink').onclick=$('about').onclick=e=>{e.preventDefault();$('info').showModal()};
$('licenses').textContent=COPYRIGHT;
const look=new T.Euler(0,0,0,'YXZ');
let drag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(fly||walking){drag=[e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!drag||!(fly||walking))return;
 look.setFromQuaternion(cam.quaternion);
 look.y-=(e.clientX-drag[0])*.004;
 look.x=T.MathUtils.clamp(look.x-(e.clientY-drag[1])*.004,-1.56,1.56);
 look.z=0;cam.quaternion.setFromEuler(look);drag=[e.clientX,e.clientY];
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(ev,()=>drag=null);
addEventListener('keydown',e=>{
 if($('info').open||e.ctrlKey||e.altKey||e.metaKey||e.target.type==='date')return;
 if(e.code==='KeyF'&&!e.repeat)flight(!fly);
 if(e.code==='Escape')$('restore').click();
 keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{keys.add(b.dataset.key);b.setPointerCapture(e.pointerId)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
addEventListener('resize',()=>{frameLayout();renderer.setSize(innerWidth,innerHeight)});
let last=0;
function frame(now){
 const dt=Math.min(.25,(now-last)*.001);last=now;
 if(play){
  animMin+=dt*12;
  if(animMin>=1440){animMin-=1440;date.value=new Date(Date.parse(date.value)+86400000).toISOString().slice(0,10)}
  time.value=Math.floor(animMin);applySolar()
 }
 if(walking){
  if(bridgeWalk.move(keys,dt))applySolar()
 }else if(fly){
  const rate=(keys.has('ShiftLeft')||keys.has('ShiftRight')?98:16)*dt;
  const axis=(a,b)=>Number(keys.has('Key'+a))-Number(keys.has('Key'+b));
  cam.translateZ(rate*axis('S','W'));cam.translateX(rate*axis('D','A'));cam.position.y+=rate*axis('E','Q');
  cam.position.y=Math.max(1.7,Math.min(1900,cam.position.y));
  if(keys.size)applySolar()
 }else controls.update();
 sky.position.copy(cam.position);
 wm.uniforms.time.value=now*.001;
 const t=Math.max(0,(pausedAt||now)-showEpoch)*.001;
 fx(t,autoShow==='spectra');groveFx(t,autoShow==='rhapsody');
 renderer.render(scene,cam);
 requestAnimationFrame(frame)
}
async function init(){
 date.value=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
 $('status').textContent='Reading shoreline and building footprints…';
 await new Promise(r=>setTimeout(r,40));
 ground();
 $('status').textContent='Opening nine model files…';
 await new Promise(r=>setTimeout(r,40));
 let count=0;
 await Promise.all(Object.entries(MODELS).map(async model=>{
  await addModel(model);
  $('status').textContent='Opened '+(++count)+' of 9 landmarks…'
 }));
 $('status').textContent='Preparing lights and reflections…';
 await new Promise(r=>setTimeout(r,40));
 fx=createSpectra(scene);
 groveFx=createRhapsody(scene,loaded['Supertree-Grove']);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)performanceView('spectra');
 else jump();

 renderer.render(scene,cam);showEpoch=performance.now();$('status').hidden=true;
 document.body.dataset.ready='yes';
 requestAnimationFrame(frame)
}
init().catch(e=>{$('status').textContent=e.message;console.error(e)});
