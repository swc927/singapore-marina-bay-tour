import {belowGrade,retailDistrict,shoppingGuide,isRetail,onQuay,routes} from './retail.js';
import {guestFloor,visitorGround} from './guestfloor.js';
import {createOffshore} from './offshore.js';
import {straitHotel} from './straithotel.js';
import {createRoadstead} from './roadstead.js';
import {createMotorYacht} from './yacht.js';
import {destinations} from './yachtwalk.js';
import {createSailing} from './sailing.js';
import {readHorizon,skyline} from './horizon.js';
import {installMerlion} from './merlion.js';
import {prepareFullerton,installFullerton} from './fullerton17.js';
import {installSkyPark} from './skypark17.js';
import {createFireworks,fireworksDuration} from './fireworks.js';
import {installPool} from './poolwater.js';
import {addCoast} from './seacoast.js';
import {addArrival} from './arrival.js';
import {installMirrors} from './sandsmirror.js';
import {plantHotel} from './hotelplants.js';
import {guidedWalk} from './stroll.js';
import {lens} from './optics.js';
import {installVisitorReflection} from './visitorreflection.js';
import {tower,westLens,westView} from './sandsprofile.js';
import {finishSands} from './sandsfinish.js';
import {finishStadium} from './stadiumfinish.js';
import references from './references.json' with {type:'json'};
import {createTransfers} from './transfers.js';
import {finishGrove} from './grovefinish.js';
import {createVisitor} from './visitor.js';
import {createTerrain} from './terrain.js';
import {createFacades,cityBlocks} from './facades.js';
import {createLandscape} from './landscape.js';
import {createSpectra} from './spectra.js';
import {createRhapsody} from './rhapsody.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createBay,glassProbe} from './baywater.js';
import {finishIslandSign} from './pavilionlogos.js';
import {finishApple} from './apple.js';
import {createWharf} from './wharf.js';
import {createShoppes} from './shoppes.js';
import {plantWharf} from './palms.js';

import * as sunCalc from 'suncalc';
import site from '../models/site.json' with {type:'json'};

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
 ['Apple Marina Bay Sands',[-305,10,100],[-269,10,72]],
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
 ['Gardens from above',[315,113,388],[448,21,208]],
 ['Apple • bridge approach',[-253,19,129],[-278,7,93]],
 ['Apple • glass entrance',[-305,9,90],[-281,7,83]],
 ['Apple & Marina Bay Sands',[-365,8,25],[0,7,61]],
 ['Sands • rooftop',[-138,264.6,-120],[52,167.6,13]],
 ['Sands • Gardens side',[371,355,84],[65,107,13]],
 ['SkyPark • walk on deck',[113,207.6,-138],[26,185.6,96]],
 ['Sands • bay elevation',...westView],
 ['Sands • glass fins',[-61,33,103],[5,113,94]],
 ['Sands • looking up',[288,9,136],[61,95,35]],
 ['Sands • balconies',[147,105,126],[84,100,30]],
 ['Sands • garden link',[194,51,170],[65,27,99]],
 ['Sands • Tower 1 entrance',[-24.36,5.5,184.74],[9.86,9.8,175.12]],
 ['Shoppes • Event Plaza',[-253,58,-42],[-143,15,27]],
 ['Sands • bay reflections',[-242,179,-273],[43,88,20]],
 ['Sands • arrival court',[.10,3.36,189.64],[10.7,5.6,173.87]],
 ['Shoppes • south entrance',[-324,8,253],[-302,10,226]],
 ['Sands • roof panorama',[-822,215,-1000],[26,64,37]],
 ['SkyPark • infinity pool',[63.58,194.05,31.22],[53.58,192.85,29.53]],
 ['Marina Bay • fireworks',[-705,6,-79],[-370,74,-42]],
 ['Singapore Strait • open sea',[1720,3.1,910],[1810,2.6,913]],
 ['Wave passage • fantasy',[1720,2.95,910],[1812,2.87,911]],
 ['SkyPark • along the pool',[65.05,194.6,28.8],[57,193,42]],
 ['Apple • waterline',[-323,2.5,106],[-240,1.9,63]],
 ['Merlion Park • fountain',[-599,5.8,-321],[-609,5.8,-308]],
 ['Merlion • from the bay',[-589.7,6.6,-312.6],[-611.72,6.55,-307.75]],
 ['Merlion • towards Sands',[-615.54,6.15,-320.52],[-603.66,6,-303.46]],
 ['Fullerton • waterfront',[-562,39,-287],[-639,9,-274]],
 ['Sands • inside the glass',[46.43,117.3,27.54],[52.97,117.14,37.11]],
 ['Sands • east windows',[88.96,117.3,50.03],[77.1,117.14,51.93]],
 ['SkyPark • north tip',[58,219,-207],[99,186,-109]],
 ['SkyPark • underside',[10,152,-164],[77,151,-120]],
 ['SkyPark • observation deck',[117.3,194.18,-127.52],[114.7,194.1,-117.74]]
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
const draw=lens(renderer,scene,cam);
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<850?1.35:1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.domElement.setAttribute('aria-label','Interactive model of Marina Bay and Kallang');
document.body.prepend(renderer.domElement);
const controls=new OrbitControls(cam,renderer.domElement);
controls.minDistance=1;controls.maxDistance=2750;controls.maxPolarAngle=Math.PI*.499;
controls.enableDamping=true;controls.dampingFactor=.12;
let roofDetail=()=>{};
let fullerton=()=>{},merlion=()=>{},skypark=()=>{};
let visitor,terrain,model,overview=false,nightLevel=0,facades=()=>{},sands=()=>{};
let stroll=null,lastFlight=false,transfer=null,nearby=()=>null;
const photos={},resources={};
let roomTwo=false,noticeTimer,accommodation,boat,sailer,yacht,loading=true,cityReady=false,hotelReady=false;
let geometry,background,lowHotel,district,shore,anchorage,straitSands;
const shopping=()=>!!district?.active;
const yachting=()=>!!boat?.motor&&boat.active;
const aboard=()=>!!boat?.active,indoors=()=>!!accommodation?.active;
const tourGround=visitorGround(()=>terrain,()=>shopping()?district:accommodation,()=>boat);
const hotelGroup=()=>loaded['Marina-Bay-Sands'];
const mark=label=>performance.mark('tour-'+label);
const notify=msg=>{
 $('notice').textContent=msg;$('notice').hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3500)
};
function frameLayout(){
 const w=innerWidth,h=innerHeight;
 if(shopping()){
   cam.near=.045;cam.fov=w/h<.82?88:65;
   cam.setViewOffset(w,h,0,0,w,h);return
 }
 if(indoors()||aboard()){
   cam.near=indoors()||yachting()?.032:.08;
   cam.fov=indoors()||yachting()&&boat.walking?(w/h<.82?84:68):(w/h<.82?76:57);
   cam.setViewOffset(w,h,0,0,w,h);return
 }
 const waterView=overview?+$('place').value:0;
 if(waterView>=39){
   cam.near=waterView<=42?1.12:waterView===47?.17:.31;
   const portrait=w/h<.82;
   const fov=[44,37,53,50,48,48,40,48,55][waterView-39];
   cam.fov=portrait?Math.min(88,1.61*fov):fov;
   const shift=({39:.171,40:.127,41:.172,46:.37,47:.13})[waterView]||0;
   cam.setViewOffset(w,h,0,-h*shift*(portrait?.53:1),w,h);
   return
 }
 if(waterView>=33){
   cam.near=.11;
   const tall=w/h<.82;
   cam.fov=waterView===34?(tall?83:59):waterView===33||waterView===37?(tall?78:49):
     waterView===36?(tall?91:65):(tall?78:52);
   cam.setViewOffset(w,h,0,waterView===34?-h*.024:0,w,h);return
 }
 const shore=overview&&$('place').value==='18';
 if(overview&&$('place').value==='32'){
   cam.near=4;cam.fov=w/h<.8?32:w/h<1.23?20:13.4;
   cam.setViewOffset(w,h,0,0,w,h);return
 }
 if(overview&&$('place').value==='22'){
   westLens(cam,w,h);return
 }
 if(overview&&[23,24,25,27,28,29,30,31,32].includes(+$('place').value)){
   cam.near=.24;cam.fov=w/h<.8?82:w/h<1.23?68:54;
   cam.setViewOffset(w,h,0,0,w,h);return
 }
 if(overview&&$('place').value==='20'){
   cam.near=.35;cam.fov=w/h<.8?80:w/h<1.23?56:41;
   cam.setViewOffset(w,h,0,0,w,h);return
 }
 if(shore){
   cam.near=.24;
   cam.fov=w/h<.8?84:w/h<1.23?60:48;
   cam.setViewOffset(w,h,0,-h*(w/h<.8?.116:.204),w,h);return
 }
 cam.near=overview?.38:.054;
 cam.fov=overview?(w/h<.8?72:52):(w/h<.8?72:55);
 cam.setViewOffset(w,h,0,h*(overview?(w<700?.105:.058):-.012),w,h)
}
frameLayout();
const skyLight=new T.HemisphereLight(0xccedff,0x947f74,1.6),sun=new T.DirectionalLight(0xffe2b4,2.9);
scene.add(skyLight,sun,sun.target);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.bias=-.00018;sun.shadow.normalBias=.021;
scene.fog=new T.FogExp2(0xbcdae4,.000248);
const haze=C(0xdcb58a),zenith=C(0x184569);
const sky=new T.Mesh(new T.SphereGeometry(9300,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{offshore:{value:0},seaTime:{value:0},cloudEast:{value:null},cloudWest:{value:null},pano:{value:null},day:{value:1},direction:{value:V(1,1,0)},haze:{value:haze},zenith:{value:zenith},shine:{value:1}},
 vertexShader:'varying vec3 dir; void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 dir;
 uniform vec3 direction,haze,zenith;
 uniform float shine,day,offshore,seaTime;uniform sampler2D pano,cloudEast,cloudWest;
 void main(){
  vec3 d=normalize(dir); float a=max(dot(d,direction),0.);
  float v=pow(clamp(d.y,0.,1.),.53);
  vec3 c=mix(haze,zenith,v);
  // Sample only sky above the skyline from Marina Bay panorama 01.
  vec3 old=d;
  d=normalize(d+vec3(.0027,0.,.0011)*offshore*d.y*sin(.038*seaTime));
  float u=fract(.314+atan(d.x,-d.z)/6.2831853);
  float elev=asin(clamp(d.y,0.,1.))/1.5707963;
  float cap=.592+.04*smoothstep(.52,.554,u)*(1.-smoothstep(.702,.738,u));
  // Wrap UV derivatives as well as longitude. Without this, a pixel
  // pair straddling 0/1 samples the blurriest mip and draws a vertical dash.
  vec2 skyUV=vec2(u,mix(cap,1.,elev));
  vec2 sx=dFdx(skyUV),sy=dFdy(skyUV);
  sx.x-=floor(sx.x+.5);sy.x-=floor(sy.x+.5);
  vec3 clouds=textureGrad(pano,skyUV,sx,sy).rgb;
  // Project two open portions of the 10,690 px image above the water.
  // Azimuth and elevation are tied to the world even during a full turn.
  vec2 patchUV=vec2(.5+.54*atan(d.z*sign(d.x),abs(d.x)),elev*1.91);
  vec2 fade=smoothstep(vec2(0.),vec2(.14,.24),min(patchUV,1.-patchUV));
  vec3 banks=d.x>0.?texture2D(cloudEast,clamp(patchUV,0.,1.)).rgb:
                    texture2D(cloudWest,clamp(patchUV,0.,1.)).rgb;
  float local=fade.x*fade.y;
  clouds=mix(clouds,banks,.9*local);
  float blend=smoothstep(-.012,.152,d.y)*(.74+.2*day);
  float low=1.-smoothstep(.0,.36,direction.y);
  vec3 skylight=mix(vec3(.77,.98,1.24),vec3(1.36,.825,.60),low*pow(a,3.));
  vec3 daylight=pow(max(clouds,vec3(0.)),vec3(1.19))*skylight*1.27;
  daylight=mix(daylight,daylight*vec3(.85,.84,.89),local);
  daylight+=low*vec3(.32,.094,.037)*pow(a,4.)*(1.-v);
  float streak=clamp((clouds.g-.34)*3.7,-.49,.9);
  vec3 nite=c*(.9+.5*streak)+vec3(.094,.066,.067)*max(streak,0.)*(1.-v);
  nite=mix(nite,c*(.52+1.12*banks.g)+vec3(.3,.135,.065)*max(0.,banks.g-.45)*(1.-v),local);
  nite*=mix(.28,1.,smoothstep(.004,.11,haze.b));
  c=mix(c,mix(nite,daylight,day),blend);
  c+=shine*vec3(1.,.63,.31)*(pow(a,21.)*.43+pow(a,590.)*1.25+smoothstep(.99997,.999994,a)*8.);
  if(offshore>.5){
    float mist=exp(-max(0.,old.y)*8.);
    float rose=pow(a,5.)*low*shine;
    vec3 peach=vec3(1.,.39,.145);
    c+=peach*rose*(.53*mist+.26*max(.0,clouds.g-.27));
    c+=mist*vec3(.09,.1,.105)*day;
    float cbd=max(0.,dot(old,normalize(vec3(-1.,0.,-.37))));
    c+=pow(cbd,4.)*mist*vec3(.105,.061,.047)*(1.-day);
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
}));
scene.add(sky);
const water=createBay(sky.material.uniforms.direction.value,haze);
const wm=water.material;
const idle=()=>{};
let arrival=idle,reflectVisitor=(_c,_active,night,render)=>render(night),mirrors=idle,greenery=idle,appleLight=idle,plants=idle,probe=idle,solarKey='',circle=null;
const spray=water.userData.spray;
scene.add(water,spray);
let poolLight=()=>{},fireworks=()=>{},breeze=false;
let waterClock=0,showTime=0;
const waterPlaces=[33,34,35,36,37,38];
const poolPlaces=[33,37];
function waterMode(){
 const i=+locationPicker.value;
 const waves=i===36,atPool=poolPlaces.includes(i);
 spray.visible=waves;
 wm.uniforms.passage.value=waves?1:0;
 wm.uniforms.gust.value=breeze?1.58:1;
 $('waves').classList.toggle('on',waves);
 $('waves').setAttribute('aria-pressed',waves);
 $('ocean').classList.toggle('on',i===35);
 $('pool').classList.toggle('on',atPool);
 $('pool').textContent=atPool&&autoShow==='fireworks'?'Bay view':'Infinity pool';
 $('compare').hidden=waves||i===35;
 $('wind').classList.toggle('on',breeze);
 $('wind').setAttribute('aria-pressed',breeze);
}
function setWavesAtDawn(){
 // Track the Singapore sunrise bearing at this date. The light comes
 // from the solar clock. Only the wall of water is a fantasy effect.
 const solar=sunCalc.getTimes(new Date(date.value+'T12:00:00+08:00'),1.284,103.86,0,480);
 time.value=mins(solar.sunrise)+18;
 const instant=new Date(Date.parse(date.value+'T00:00:00+08:00')+(+time.value)*60000);
 const bearing=sunCalc.getPosition(instant,1.284,103.86).azimuth*rad;
 const axis=wm.uniforms.channelAxis.value.set(Math.sin(bearing),-Math.cos(bearing));
 const [x,,z]=views[36][1];
 views[36][2]=[x+90*axis.x,2.8,z+90*axis.y];
}

const textureLoader=new T.TextureLoader();
const firstTextures=['01','cloudEast','cloudWest','26','skyline','crowns','22','23','24','28','29','30','31'];
const hotelTexture=key=>['MBS','MBSnight','49','51','52','54','55','62','63','64','65'].includes(key)||
 /^(grey_tiles|fern_02|wood_floor_deck|japanese_cedar_planks)_/.test(key);
async function setupTextures(stage){
 await Promise.all(Object.entries(PHOTOS).map(async ([key,src])=>{
   if(!key.endsWith('.jpg')&&!['MBS','MBSnight','offices','skyline','crowns','cloudEast','cloudWest','49','51','52','54','55','58','62','63','64','65','01','02','04','06','07','08','09','43','46','22','23','24','26','27','28','29','30','31','32','35','36','37'].includes(key))return;
   if(stage==='horizon'&&!firstTextures.includes(key)||stage==='hotel'&&!hotelTexture(key))return;
   if(resources[key]||photos[key]&&!(key==='01'&&stage==='city'))return;
   const t=await textureLoader.loadAsync(key==='01'&&stage==='horizon'?SKY_MIP:src);
   if(key.endsWith('.jpg'))resources[key]=t;
   else {t.colorSpace=T.SRGBColorSpace;photos[key]=t}
 }));

 if(stage==='hotel')return;
 const dome=photos['01'];
 dome.wrapS=T.RepeatWrapping;
 sky.material.uniforms.pano.value=dome;
 sky.material.uniforms.cloudEast.value=photos.cloudEast;
 sky.material.uniforms.cloudWest.value=photos.cloudWest;
 // Build a small environment from real local photography for glass, water and steel.
 if(stage==='horizon')return;
 const env=new T.WebGLCubeRenderTarget(128);
 env.fromEquirectangularTexture(renderer,dome);
 scene.environment=env.texture;
 scene.environmentRotation.y=-.38;
}
const lights=[],loaded={},keys=new Set(),loader=new GLTFLoader();
async function addModel([name,blob]){
 if(loaded[name]||name==='Visitor'&&model)return;
 if(name==='Marina-Bay-Sands'){
   // This landmark is fully rebuilt after the photograph set has loaded.
   const g=new T.Group();g.name=name;g.position.copy(place[name]);scene.add(g);loaded[name]=g;return
 }
 const raw=blob.endsWith('.glb') ? new Uint8Array(await fetch(blob).then(r=>{
   if(!r.ok)throw new Error('Unable to load '+name+'. Refresh the page to retry.');
   return r.arrayBuffer()
 })) :
    Uint8Array.fromBase64 ? Uint8Array.fromBase64(blob) : Uint8Array.from(atob(blob),c=>c.charCodeAt(0));
 const parsed=await loader.parseAsync(raw.buffer,'');
 if(name==='Visitor'){model=parsed;return}
 const g=parsed.scene;
 if(name==='DistantHotel'){
   lowHotel=g;g.userData.hotelBackdrop=true;g.position.copy(place['Marina-Bay-Sands']);background.add(g);return
 }
 g.name=name;g.position.copy(place[name]);scene.add(g);loaded[name]=g;
 const mats=new Set();
 g.traverse(m=>{
  if(!m.isMesh)return;
  let a=m.material;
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
// Follow the bridge's fitted centre arc when projecting the photographic stone.
function finishHelix(group){
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const mat=mesh.material;
  if(mat.name==='Deck'){
   const points=mesh.geometry.attributes.position,uv=[];
   for(let i=0;i<points.count;i++){
     const x=points.getX(i)+269.22053,y=-points.getZ(i)-16.43118;
     uv.push(Math.hypot(x,y)-289.22776,Math.atan2(y,x)*289.22776);
   }
   mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   mat.map=resources['grey_tiles_diff_1k.jpg'];
   mat.normalMap=resources['grey_tiles_nor_gl_1k.jpg'];
   mat.normalScale.setScalar(.62);
   mat.color.setHex(0x86898e);mat.roughness=.63;mat.needsUpdate=true;
  }else if(['Spiral','Brushed','Cable'].includes(mat.name)){
   mat.envMapIntensity=1.28;mat.roughness=.19;
  }else if(mat.name==='Mesh'){
   mat.opacity=.64;mat.color.setHex(0x253237);
  }
 })
}
const atApple=()=>[2,16,17].includes(+locationPicker.value);
const atSands=()=>[1,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,43,44,45,46,47].includes(+locationPicker.value);
const atPark=()=>[39,40,41,42].includes(+locationPicker.value);
const alternate=()=>atPark()?(+locationPicker.value===42?[42,41]:[41,42]):waterPlaces.includes(+locationPicker.value)?
 ({33:[20,10,18],37:[20,10,18],34:[14,1,38],38:[2,16,17]}[locationPicker.value]||[10]):atSands()?({
  43:[21,39,1,22],44:[24,25,27],45:[20,18,10],46:[18,20,1],47:[20,18,10],
  27:[31,32,35,39,40],
  28:[36,38,33,34,35],
  29:[37,38,36,39,35],
  30:[32,31,40,39],
  31:[34,33,35],
  32:[38,36,37,35],
  26:[18,23,25,24],
  23:[21,39,37,36,1,22,14,24],
  24:[25,24,18,19,23,27],
  25:[23,24,25,18,27],
  20:[18,25,19,23,20,1,14,21,22,24,26,27],
  19:[20,18,24,26,27,1,14,19,21,22,23,25],
  21:[20,10,18,24,26,27,1,14,19,21,22,23,25]
 }[locationPicker.value]||[1,14,18,20,19,21,22,23,24,25,26,27,36,37,38,39,40]):atApple()?[16,2,17,28,29,30]:[+locationPicker.value];
let applePhoto=0;
$('nextPhoto').onclick=()=>{applePhoto=(applePhoto+1)%alternate().length;openPhoto()};
$('compare').onclick=()=>{applePhoto=0;openPhoto()};
function openPhoto(){
 $('nextPhoto').hidden=alternate().length===1;
 const p=references[alternate()[applePhoto]];
 keys.clear();
 $('photoTitle').textContent=p.title+' · '+p.year;
 $('comparison').alt=p.title;$('comparison').src=PHOTOS[p.id];
 $('original').textContent=p.sourceTitle;$('original').href=p.source;
 $('photographer').textContent=' · '+p.credit;
 $('photoLicence').href=p.licenseUrl;$('photoLicence').textContent=p.license;
 if(!$('reference').open)$('reference').showModal()
};
const time=$('time'),date=$('date'),locationPicker=$('place');
let play=false,animMin=0,direction=V(),autoShow='',showEpoch=0;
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
 nightLevel=night;
 scene.environmentIntensity=.065+.66*day;
 sky.material.uniforms.day.value=day;
 fullerton(day,night);skypark(day,night);
 facades(day,night);sands(day,night);arrival(day,night);
 sun.intensity=3.04*T.MathUtils.smoothstep(el,-.65,8)+.68*T.MathUtils.smoothstep(el,8,29);
 sun.color.copy(C(0xff9053).lerp(C(0xfff4de),T.MathUtils.smoothstep(el,0,23)));
 sun.castShadow=el>-.5;
 skyLight.intensity=.27+1.28*day+.5*twilight;
 skyLight.color.copy(C(0x9ebbf4).lerp(C(0xd3ecff),day));
 skyLight.groundColor.copy(C(0x51495e).lerp(C(0xb1a59b),day));
 haze.copy(C(0x101c32).lerp(C(0x456bac),twilight).lerp(C(0x9bbbd1),day).lerp(C(0xffb487),gold*.42));
 zenith.copy(C(0x02071a).lerp(C(0x112654),twilight).lerp(C(0x296aab),day));
 sky.material.uniforms.direction.value.copy(direction);
 sky.material.uniforms.shine.value=T.MathUtils.smoothstep(el,-5,1);
 scene.fog.color.copy(haze).multiplyScalar(.69);wm.uniforms.day.value=day;
 renderer.toneMappingExposure=.93+night*.38;
 for(const [m,k] of lights)m.emissiveIntensity=k*night;
 appleLight(day,night);plants(day,night);
 loaded.Wharf?.userData.light?.(day,night);loaded.Shoppes?.userData.light?.(day,night);
 solarKey=date.value+'-'+minute;
 $('clock').textContent=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
 $('period').textContent='SGT · '+(el< -6?'Night':el<0?'Twilight':el<9?'Low sun':'Day');
 $('stats').textContent='Sun '+az.toFixed(1)+'° bearing  /  '+el.toFixed(1)+'° elevation';
 followShadow()
}
function followShadow(){
 const target=overview||!visitor?controls.target:visitor.foot;
 const width=yachting()?29:aboard()?13:!overview&&visitor?(visitor.flying?86:55):Math.max(68,Math.min(1000,cam.position.distanceTo(controls.target)*1.03));
 sun.shadow.bias=overview?-.000085:-.000024;
 sun.position.copy(target).addScaledVector(direction,2200);sun.target.position.copy(target);
 Object.assign(sun.shadow.camera,{left:-width,right:width,top:width,bottom:-width,near:overview?80:1500,far:overview?4950:2900});
 sun.shadow.camera.updateProjectionMatrix();
}
const pause=()=>{play=false;$('play').textContent='▷ Time lapse'};
function show(name){
 autoShow=name;showEpoch=performance.now();showTime=0;
 document.body.classList.toggle('fireworks',name==='fireworks');
 $('fireworks').setAttribute('aria-pressed',name==='fireworks');
 waterMode();
 for(const el of document.querySelectorAll('[data-show]'))el.classList.toggle('on',el.dataset.show===name);
 $('stop').hidden=!name;
 document.body.classList.toggle('showing',!!name||!overview);
 $('sequence').textContent=name==='spectra'?'48 s · silent study':name==='rhapsody'?'72 s · silent study':name==='fireworks'?fireworksDuration+' s · silent study':'Silent light studies';
 $('pausefx').hidden=!name;
 pausedAt=0;
 $('pausefx').textContent='Pause';
}
let pausedAt=0;
function displayTime(seconds){
 const value=seconds%fireworksDuration;
 $('seekfx').value=value;
 const label='00:'+String(Math.floor(value)).padStart(2,'0');
 if($('elapsed').textContent!==label)$('elapsed').textContent=label;
}
$('seekfx').max=fireworksDuration-.01;
$('seekfx').oninput=()=>{showTime=+$('seekfx').value;displayTime(showTime)};
$('finale').onclick=()=>{showTime=42.9;displayTime(showTime)};
$('pausefx').onclick=()=>{
 if(pausedAt){showEpoch+=performance.now()-pausedAt;pausedAt=0}
 else pausedAt=performance.now();
 $('pausefx').textContent=pausedAt?'Resume':'Pause'
};
$('expandtime').onclick=()=>document.body.classList.toggle('showing');
function performanceView(name){
 if(name==='fireworks'&&autoShow===name){show('');document.body.classList.add('showing');return}
 pause();show(name);
 if(name==='fireworks'){
   time.value=1260;locationPicker.value=poolPlaces.includes(+locationPicker.value)?'33':'34';
 }else if(name==='spectra'){
  time.value=1200;locationPicker.value='14';
 }else{
  time.value=1185;locationPicker.value='13';
 }
 jump()
}
for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>performanceView(b.dataset.show);
$('stop').onclick=()=>show('');
$('wind').onclick=()=>{breeze=!breeze;waterMode()};
$('waves').onclick=()=>waterView(+locationPicker.value===36?35:36);
$('pool').onclick=()=>waterView(autoShow==='fireworks'&&poolPlaces.includes(+locationPicker.value)?34:33);
$('merlion').onclick=()=>{
 pause();if(autoShow)show('');
 locationPicker.value='39';jump();document.body.classList.add('showing')
};
$('ocean').onclick=()=>waterView(35);
function waterView(i){
 pause();
 if(autoShow&&!(autoShow==='fireworks'&&[33,34,37,38].includes(i)))show('');
 if(i===36)setWavesAtDawn();
 if(i===34&&!autoShow){time.value=1260;show('fireworks')}
 locationPicker.value=String(i);jump();
 document.body.classList.add('showing')
}
function manual(){if(!date.value||!date.validity.valid)date.value=date.defaultValue;pause();show('');document.body.classList.remove('showing');applySolar()}
time.oninput=date.onchange=manual;
$('play').onclick=()=>{if(play)return pause();show('');document.body.classList.remove('showing');animMin=+time.value;play=true;$('play').textContent='Ⅱ Pause'};
$('now').onclick=()=>{date.value=new Date(Date.now()+8*3600000).toISOString().slice(0,10);time.value=mins(Date.now());manual()};
document.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{
 const t=sunCalc.getTimes(new Date(date.value+'T12:00:00+08:00'),1.284,103.86,0,480);
 time.value=b.dataset.at==='night'?1260:mins(t[b.dataset.at]);manual();
});
function refresh(){
 waterMode();
 const cabin=indoors(),sail=aboard();
 const active=visitor?.flying&&!overview&&!sail&&!cabin,swimming=!!visitor?.swimming&&!overview;
 $('swim').textContent=swimming?'Exit pool':'Swim';
 $('swim').classList.toggle('on',swimming);
 $('swim').setAttribute('aria-pressed',swimming);
 $('swim').title=swimming?'Step back onto the SkyPark deck':'Swim in the central SkyPark pool';
 lastFlight=active;
 document.body.classList.toggle('walking',!active);
 $('flight').textContent=active?(visitor.landing?'Cancel landing':'Land'):'Fly';
 $('walk').hidden=overview&&[35,36].includes(+locationPicker.value);
 $('walk').textContent=overview?(atPark()?'Walk in park':[33,37,43,44,45,46,47].includes(+locationPicker.value)?'Walk on roof':+locationPicker.value===34?'Walk at Apple':+locationPicker.value===38?'Walk at Apple':([27,30].includes(+locationPicker.value)?'Walk to doors':[28,31].includes(+locationPicker.value)?'Walk at Apple':[19,20,21,22,23,24,25,29,32].includes(+locationPicker.value)?'Walk on roof':+locationPicker.value===26?'Walk on link':+locationPicker.value===18?'Walk at Apple':'Walk here')):'Overview';
 $('stroll').textContent=stroll?'Stop walk':'Walk 100 m';
 $('stroll').classList.toggle('on',!!stroll);
 $('circle').textContent=circle&&!circle.sands?'Stop orbit':'Apple 360°';
 $('hotel').textContent=circle?.sands?'Stop flight':'MBS flight';
 $('hotel').classList.toggle('on',!!circle?.sands);
 $('circle').classList.toggle('on',!!circle&&!circle.sands);
 $('view').hidden=overview;
 $('view').textContent=sail?(boat.first?'Chase view':'Deck view'):visitor?.first?'Third person':'First person';
 document.body.classList.toggle('sailing',sail);
 $('waterline').setAttribute('aria-pressed',sail&&boat.low);
 $('waterline').classList.toggle('on',sail&&boat.low);
 $('waterline').textContent=sail&&boat.low?'Chase view':'Waterline';
 $('helm').setAttribute('aria-pressed',sail&&boat.close);
 $('helm').classList.toggle('on',sail&&boat.close);
 $('helm').textContent=sail&&boat.close?'Chase view':'Helm';
 document.body.classList.toggle('lodging',cabin);
 document.body.classList.toggle('shopping',shopping());
 $('retail').textContent=shopping()?'Store guide':'Shoppes';
 $('room').textContent=cabin?'Leave rooms':'Hotel rooms';
 $('sail').textContent=sail?'Return ashore':'Sail';
 for(const [key,state] of [['room',cabin],['sail',sail]]){
   $(key).setAttribute('aria-pressed',state);$(key).classList.toggle('on',state)
 }
 $('route').hidden=!(sail||cabin||shopping());
 locationPicker.querySelector('[value="43"]').textContent=cabin?'Sands • guest floor':views[43][0];
 locationPicker.querySelector('[value="35"]').textContent=sail?'Singapore Strait • sailing':views[35][0];
 if(cabin||sail){
   $('walk').textContent=cabin?'Other room':'Go ashore';
   $('walk').hidden=sail;
   $('compare').hidden=true
 }
 if(shopping()){
   $('walk').textContent=stroll?'Stop walk':mallAction();
   $('walk').hidden=false;$('compare').hidden=true;
 }
 $('flight').title=cabin?'Fly outside Tower 2 (F)':'Take off or land (F)';
 $('forward').textContent=sail?'Faster':'Forward';
 $('back').textContent=sail?'Slower':'Back';
 $('touch').classList.toggle('active',!overview);
 $('flight').classList.toggle('on',active);
 $('navhint').textContent=shopping()?(stroll?'Walking · WASD to take control · Drag to look · V camera':'WASD walk · Drag to look · V camera · Store guide for walking routes'):sail?'A / D steer · W / S speed · Drag to look · V camera · F fly':cabin?'WASD walk · Drag to look · V camera · Walk up to a door to open it':swimming?'WASD swim · Drag to turn · V waterline · F fly · Exit pool for deck':stroll?'Drag to look around · WASD to take control · V for visitor':circle?'Drag to stop · F to take control':overview?'Drag to orbit · Scroll to zoom · F to take off':
   (active?'WASD steer · E / Q rise and descend · Shift fast · F land':'WASD move · Drag to look · F fly · V camera · G wave');
 const motor=yachting();
 document.body.classList.toggle('yachting',motor);
 $('yacht').setAttribute('aria-pressed',motor);
 $('yacht').textContent=motor?'Return ashore':'Luxury yacht';
 $('sail').title=motor?'Switch to the sailboat':'Sail on Singapore Strait';
 if(motor){
   frameLayout();
   locationPicker.querySelector('[value="35"]').textContent='Singapore Strait • yacht';
   $('sail').textContent='Sailboat';$('sail').classList.remove('on');$('sail').setAttribute('aria-pressed','false');
   $('cruise').textContent=boat.walking?'Drive yacht':'Walk aboard';
   $('view').textContent=boat.first?'Third person':'First person';
   $('forward').textContent=boat.walking?'Forward':'Faster';
   $('back').textContent=boat.walking?'Back':'Slower';
   $('navhint').textContent=boat.walking?'WASD walk · Drag to look · V camera · Walk to for a guided route':'A / D steer · W / S speed · Drag to orbit · Walk aboard to explore';
 }
}
function leaveSpecial(){
 boat?.exit();accommodation?.exit();district?.exit();
 if(hotelGroup())hotelGroup().visible=true;
 if(lowHotel)lowHotel.visible=!hotelReady;
 drag=null
}
function visit(mode,second=false){
 if(backdropPending&&!belowGrade(mode))return requestLayer('horizon',()=>visit(mode,second));
 if(autoShow)show('');
 leaveSpecial();keys.clear();circle=stroll=null;
 overview=false;controls.enabled=false;
 if(isRetail(mode)){
   locationPicker.value=Object.hasOwn(routes,mode)?mode:'gallery';
   district??=retailDistrict(scene,loaded,water);
   district.enter(visitor,mode);mark('shop');
   frameLayout();visitor.update(0,keys,nightLevel)
 }else if(mode==='room'){
   locationPicker.value='43';
   accommodation??=guestFloor(scene,geometry);
   if(hotelGroup())hotelGroup().visible=false;
   if(lowHotel)lowHotel.visible=false;
   roomTwo=second;accommodation.enter(visitor,second);mark('room');
   frameLayout();visitor.update(0,keys,nightLevel)
 }else{
   locationPicker.value='35';boat=mode==='yacht'?(yacht??=createMotorYacht(scene,cam,visitor,notify,photos['01'])):(sailer??=createSailing(scene,cam,visitor));
   shore??=createOffshore(scene);
   anchorage??=createRoadstead(scene,water);
   straitSands??=straitHotel(scene);
   boat.enter();frameLayout();boat.update(0,keys,nightLevel,waterClock)
 }
 refresh();applySolar();gate();document.body.classList.add('showing')
}
function mallAction(){
 const dest=district.next(visitor.foot);
 return dest==='waterfront'?'Walk outside':dest==='arcade'?'Walk to L1':dest?'Walk to mall':'Enter mall'
}
function guideTo(key){
 if(!district.next(visitor.foot))return visit('gallery');
 keys.clear();
 stroll=district.guide(visitor.foot,key);
 refresh();
 if(!stroll)notify('Step into the centre aisle to start the walk')
}
function toggleWalk(){
 if(stroll){stroll=null;refresh();return}
 guideTo(district.next(visitor.foot))
}
shoppingGuide(k=>visit(k),()=>{keys.clear();drag=null;if(stroll){stroll=null;refresh()}},
 ()=>shopping()&&district.destination!=='lobby',guideTo);
function ashore(){locationPicker.value='2';placeVisitor()}
$('room').onclick=()=>{
 if(!indoors())return visit('room');
 locationPicker.value='30';placeVisitor()
};
$('sail').onclick=()=>aboard()&&!yachting()?ashore():visit('sail');
$('yacht').onclick=()=>yachting()?ashore():visit('yacht');
for(const [id,[name]] of Object.entries(destinations))$('deckplan').add(new Option(name,id));
$('deckplan').onchange=()=>{
 if(!yachting())return;
 keys.clear();
 const id=$('deckplan').value;
 if(id)boat.walkTo(id);else boat.cancel();
 $('deckplan').blur();$('deckplan').value='';refresh()
};
$('cruise').onclick=()=>{if(yachting()){keys.clear();boat.toggleHelm();refresh()}};
$('stopGuide').onclick=()=>{if(yachting()){keys.clear();boat.cancel();gate()}};
function placeVisitor(air=false){
 leaveSpecial();
 circle=null;stroll=null;
 if(!air&&[33,37].includes(+locationPicker.value))locationPicker.value='21';
 else if(!air&&[34,35,36,38].includes(+locationPicker.value))locationPicker.value='2';
 else if(!air&&['27','30'].includes(locationPicker.value))locationPicker.value='30';
 else if(!air&&['28','31'].includes(locationPicker.value))locationPicker.value='2';
 else if(!air&&atSands()&&+locationPicker.value!==26)locationPicker.value=+locationPicker.value>=19?'21':+locationPicker.value===18?'2':'1';
 const i=+locationPicker.value;
 overview=false;controls.enabled=false;keys.clear();
 if(air){
   const [,from,to]=views[i];
   visitor.place(V(...from),Math.atan2(to[0]-from[0],to[2]-from[2]),true,-.16)
 }else{
   const portrait=1-T.MathUtils.smoothstep(innerWidth/innerHeight,.5,1.32);
   visitor.place(terrain.spawn(i),terrain.heading(i)-(i===2?.34:i===16?.32:0)*portrait,false,atPark()?.104:i===2?.105:atApple()?.116:i===21?-.223:-.125);
   if(atPark()||atApple()||i===21||i===26||i===30)visitor.switchView()
 }
 frameLayout();refresh();
 visitor.update(0,keys,nightLevel);
 document.body.classList.add('showing');applySolar()
}
function gate(){
 let label='';
 if(shopping()){
   label=district.name(visitor.foot);
   if(!stroll&&$('walk').textContent!==mallAction())$('walk').textContent=mallAction()
 }
 if(aboard())label=(yachting()?'':'Singapore Strait  ·  ')+boat.status;
 const guided=!!(yachting()&&boat.guiding);
 if($('stopGuide').hidden===guided)$('stopGuide').hidden=!guided;
 if(indoors()){
   const name=accommodation.name(visitor.foot);
   label=name==='Corridor'?'Walk forward through the door':'Sands Premier  ·  '+name;
   if(name!=='Corridor')roomTwo=name==='Two queens';
   if($('route').dataset.room!==name)$('route').dataset.room=name
 }
 if($('route').textContent!==label)$('route').textContent=label;
 transfer=shopping()?district.link(visitor.foot):
   (!overview&&!visitor.flying&&!visitor.swimming&&!indoors()&&!aboard())?
   (onQuay(visitor.foot)??nearby(visitor.foot)):null;
 if(indoors()&&accommodation.name(visitor.foot)==='Corridor'&&accommodation.local(visitor.foot).x< -2.32)
   transfer={label:'Hotel lobby',destination:'lobby'};
 const el=$('transfer');
 if(el.hidden!==!transfer)el.hidden=!transfer;
 if(transfer&&el.textContent!==transfer.label+' · Instant')el.textContent=transfer.label+' · Instant'
}
$('transfer').onclick=()=>{
 if(!transfer)return;
 if(transfer.destination)return visit(transfer.destination);
 const aim=cam.getWorldDirection(V());
 keys.clear();visitor.place(transfer.point,Math.atan2(aim.x,aim.z));
 refresh();visitor.update(0,keys,nightLevel);gate()
};
$('stroll').onclick=()=>{
 if(stroll){stroll=null;refresh();return}
 if(autoShow)show('');
 locationPicker.value='2';placeVisitor();
 stroll=guidedWalk();
 visitor.place(stroll.start,terrain.heading(2),false,.09);
 visitor.switchView();visitor.update(0,keys,nightLevel);
 refresh()
};
function closeVisit(swim){
 leaveSpecial();
 if(autoShow)show('');
 circle=stroll=null;keys.clear();overview=false;controls.enabled=false;
 locationPicker.value=swim?'37':'43';
 if(swim)visitor.swim();
 else{
   const {p}=tower(1),pt=p(.589,-1.76,116.04);
   const goal=p(innerWidth/innerHeight<.82?.5825:.576,0,116.04);
   visitor.place(pt,Math.atan2(goal.x-pt.x,goal.z-pt.z),true,-.094)
 }
 frameLayout();refresh();visitor.update(0,keys,nightLevel);gate();
 document.body.classList.add('showing');applySolar()
}
$('mirror').onclick=()=>closeVisit(false);
$('swim').onclick=()=>{
 if(visitor.swimming){locationPicker.value='21';placeVisitor();gate()}
 else closeVisit(true)
};
function takeOff(){
 if(loading)return;
 if(!cityReady)return requestLayer('city',beginFlight);
 beginFlight()
}
function beginFlight(){
 if(shopping()){
   locationPicker.value=district.destination==='lobby'?'30':district.destination==='lv'?'3':district.destination==='apple'?'2':'31';
   placeVisitor(true);return
 }
 if(indoors())return closeVisit(false);
 if(aboard()){
   const point=boat.position.clone().setY(12.8),aim=cam.getWorldDirection(V());
   leaveSpecial();keys.clear();visitor.place(point,Math.atan2(aim.x,aim.z),true,-.16);
   visitor.update(0,keys,nightLevel);frameLayout();refresh();return
 }
 stroll=null;
 if(!visitor)return;
 if(overview&&(atApple()||atSands()||waterPlaces.includes(+locationPicker.value))&&cam.position.y>1.85){
   const here=cam.position.clone(),aim=cam.getWorldDirection(V());
   // Preserve the centre ray when leaving an off-axis architectural view.
   if(cam.view?.enabled)aim.set(0,0,.1).unproject(cam).sub(cam.position).normalize();
   here.y-=1.73;circle=null;overview=false;controls.enabled=false;keys.clear();
   visitor.place(here,Math.atan2(aim.x,aim.z),true,Math.asin(aim.y));visitor.switchView();
   frameLayout();visitor.update(0,keys,nightLevel);
 }else if(overview)placeVisitor(true);
 else visitor.toggleFlight();
 refresh()
}
// Keep a complete loop over the water and above the palms. The orbit
// hands control back at the current viewpoint on a drag or takeoff.
function stopCircle(){
 if(!circle)return;
 circle=null;controls.enabled=true;controls.update();refresh()
}
function orbitFrame(dt){
 circle.elapsed+=dt;
 if(circle.sands){
   const p=Math.min(1,circle.elapsed/46);
   hotelFrame(p);
   if(p>=1)stopCircle();
   return
 }
 const p=Math.min(1,circle.elapsed/36);
 const a=-.9-p*2*Math.PI,r=45+4*Math.sin(Math.PI*2*p)+(innerWidth<innerHeight?13:0);
 const y=11+23*Math.sin(p*Math.PI)**2;
 cam.position.set(apple.x+Math.sin(a)*r,y,apple.z+Math.cos(a)*r);
 cam.lookAt(controls.target);
 followShadow();
 if(p===1)stopCircle();
}
// The hotel loop begins at the same bay-facing view as the landing page.
function shoreline(){
 return innerWidth/innerHeight<.8?[-522,8,32]:[-365,8,25]
}
function hotelFrame(p){
 const a=p*2*Math.PI, lift=Math.sin(p*Math.PI)**2;
 const portrait=innerWidth/innerHeight<.8;
 const radius=portrait?574:417;
 const y=8+275*Math.pow(Math.max(0,Math.sin(p*Math.PI)),1.35);
 const r=radius-134*lift;
 cam.position.set(52-Math.cos(a)*r,y,25+(portrait?7:0)-Math.sin(a)*(r*.91+61));
 controls.target.set(52,7+121*Math.min(1,lift*2.55),25+(portrait?35:41)*(1-lift));
 const w=innerWidth,h=innerHeight;
 cam.fov=(portrait?84:w/h<1.23?60:48)+lift*4;
 cam.setViewOffset(w,h,0,-h*(portrait?.116:.204)*(1.-Math.min(1,lift*2.55)),w,h);
 cam.lookAt(controls.target);followShadow()
}
$('hotel').onclick=()=>{
 if(circle?.sands)return stopCircle();
 if(autoShow)show('');
 locationPicker.value='18';jump();controls.enabled=false;
 circle={elapsed:0,sands:true};orbitFrame(0);refresh();
 document.body.classList.add('showing')
};
$('circle').onclick=()=>{
 if(circle&&!circle.sands)return stopCircle();
 if(autoShow)show('');
 locationPicker.value='2';jump();controls.enabled=false;
 controls.target.copy(apple).y=10;
 circle={elapsed:0};orbitFrame(0);refresh();
 document.body.classList.add('showing')
};
function jump(){
 leaveSpecial();
 circle=null;stroll=null;
 const i=+locationPicker.value;
 const [,from,to]=views[i];
 keys.clear();overview=true;controls.enabled=true;frameLayout();
 visitor.stopSwim();visitor.frame.visible=false;visitor.shadow.visible=false;visitor.focus.intensity=0;
 controls.enableDamping=false;controls.update();controls.enableDamping=true;
 cam.position.set(...(i===18?shoreline():from));controls.target.set(...to);
 if(i===18&&innerWidth/innerHeight<.8)controls.target.z=60;
 controls.update();
 refresh();applySolar()
}
for(const [id,name] of Object.entries(routes))locationPicker.add(new Option('Walk · '+name,id));
for(const i of [18,39,40,41,42,43,44,45,46,47,2,16,17,1,22,23,24,25,26,27,30,28,29,31,32,33,34,35,36,37,38,19,21,20,0,3,4,5,6,7,8,9,10,11,12,13,14,15])
 locationPicker.add(new Option(views[i][0],String(i)));
locationPicker.onchange=()=>{
 if(!visitor)return;
 const i=+locationPicker.value;
 if(waterPlaces.includes(i))return waterView(i);
 if(i===21){if(autoShow)show('');placeVisitor()}
 else if(i>=18){if(autoShow)show('');jump();document.body.classList.add('showing')}
 else if(i===12||i===14){show('spectra');pause();time.value=1200;jump()}
 else if(i===13||i===15){show('rhapsody');pause();time.value=1185;jump()}
 else{
  if(autoShow)show('');
  if(atApple())placeVisitor();else if(overview)jump();else placeVisitor(i===10||i===11||visitor.flying)
 }
};
$('reset').onclick=()=>shopping()?visit(district.destination):indoors()?visit('room',roomTwo):aboard()?visit(yachting()?'yacht':'sail'):visitor?.swimming?closeVisit(true):overview?jump():placeVisitor(false);
$('flight').onclick=takeOff;
$('walk').onclick=()=>shopping()?toggleWalk():indoors()?visit('room',!roomTwo):aboard()?ashore():overview?placeVisitor():jump();
$('waterline').onclick=()=>{if(aboard()){boat.toggleWaterline();refresh()}};
$('helm').onclick=()=>{if(aboard()){boat.toggleHelm();refresh()}};
$('view').onclick=()=>{if(aboard())boat.toggleView();else visitor.switchView();refresh()};
$('hide').onclick=()=>{document.body.classList.add('clean');$('restore').hidden=false};
$('restore').onclick=()=>{document.body.classList.remove('clean');$('restore').hidden=true};
$('creditlink').onclick=$('about').onclick=e=>{e.preventDefault();keys.clear();$('info').showModal()};
$('licenses').textContent=COPYRIGHT;
let drag=null;
const canvas=renderer.domElement;
canvas.addEventListener('pointerdown',stopCircle,true);
canvas.addEventListener('wheel',stopCircle,{capture:true,passive:true});
canvas.addEventListener('pointerdown',e=>{if(!overview&&visitor){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{
 if(!drag||overview)return;
 stroll?.unlock();(aboard()?boat:visitor).look(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];
});
canvas.addEventListener('wheel',e=>{if(!overview&&visitor){e.preventDefault();(aboard()?boat:visitor).distance(e.deltaY)}},{passive:false});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
addEventListener('keydown',e=>{
 if(e.target.matches?.('input,select')&&e.code.startsWith('Arrow'))return;
 if(loading||!visitor||$('directory').open||$('info').open||$('reference').open||e.ctrlKey||e.altKey||e.metaKey||e.target.type==='date')return;
 if(stroll&&e.code.startsWith('Arrow'))stroll.unlock();
 if(e.code==='KeyF'&&!e.repeat)takeOff();
 if((circle||overview&&atSands())&&['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ'].includes(e.code))takeOff();
 if(e.code==='KeyV'&&!overview&&!e.repeat)$('view').click();
 if(e.code==='KeyT'&&transfer&&!e.repeat)$('transfer').click();
 if(e.code==='KeyG'&&!overview&&!e.repeat)visitor.wave();
 if(e.code==='Escape')$('restore').click();
 if(e.code==='Space'&&visitor.flying){e.preventDefault();keys.add('KeyE')}
 if(e.code==='KeyC'&&visitor.flying)keys.add('KeyQ');
 keys.add(e.code)
});
addEventListener('keyup',e=>{
 keys.delete(e.code);
 if(e.code==='Space')keys.delete('KeyE');
 if(e.code==='KeyC')keys.delete('KeyQ')
});
addEventListener('blur',()=>{drag=null;keys.clear()});
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();keys.add(b.dataset.key);b.setPointerCapture(e.pointerId)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
addEventListener('resize',()=>{
 frameLayout();renderer.setSize(innerWidth,innerHeight);water.userData.resize();
 if(overview&&!circle&&locationPicker.value==='18'&&cam.position.y<9&&cam.position.x< -360)jump()
});
let last=0,lastProbe=0;
function frame(now){
 if(loading)return;
 const dt=Math.max(0,Math.min(.12,(now-last)*.001));last=now;
 if(play){
  animMin+=dt*12;
  if(animMin>=1440){animMin-=1440;date.value=new Date(Date.parse(date.value)+86400000).toISOString().slice(0,10)}
  time.value=Math.floor(animMin);applySolar()
 }
 if(aboard()){
   boat.update(dt,keys,nightLevel,waterClock+dt);followShadow()
 }else if(!overview){
  if(indoors())accommodation.update(dt,visitor.foot,nightLevel);
  if(stroll&&['KeyW','KeyA','KeyS','KeyD'].some(key=>keys.has(key))){stroll=null;refresh()}
  const guidance=stroll?.steer(visitor.foot,dt);
  if(stroll&&!guidance){
    const msg=stroll.blocked?'Path blocked · Move into the aisle':stroll.shopping?'Arrived · '+district.name(visitor.foot):'End of the 100 m walk';
    stroll=null;refresh();notify(msg)
  }
  visitor.update(dt,keys,nightLevel,guidance);
  if(shopping())district.update(dt,visitor.foot,nightLevel,cam);
  if(lastFlight!==visitor.flying||visitor.landing!==($('flight').textContent==='Cancel landing'))refresh();
  followShadow()
 }else if(circle)orbitFrame(dt);else controls.update();
 gate();sky.position.copy(cam.position);
 // Clamp pauses from tab suspension and shader compilation. Lost time
 // should not skip a whole burst. Show pause leaves the moving water live.
 waterClock+=dt;
 wm.uniforms.time.value=waterClock;
 const sailing=aboard();
 sky.material.uniforms.offshore.value=sailing?1:0;
 sky.material.uniforms.seaTime.value=waterClock;
 shore?.(sailing,wm.uniforms.day.value,nightLevel,cityReady);
 anchorage?.(sailing,wm.uniforms.day.value,nightLevel,waterClock);
 straitSands?.(sailing&&!hotelReady,nightLevel);
 if(lowHotel&&sailing)lowHotel.visible=false;
 if(!pausedAt&&autoShow)showTime+=Math.min(dt,Math.max(0,now-showEpoch)*.001);
 const t=showTime;
 const fire=autoShow==='fireworks';
 if(fire)displayTime(t);
 fireworks(t,fire);
 fx(t,autoShow==='spectra');groveFx(t,autoShow==='rhapsody');
 roofDetail();greenery(cam.position);
 if(!document.body.dataset.ready)mark('scene-ready');
 if(!shopping()&&cam.position.distanceToSquared(apple)<160000){
   if(!play)probe(solarKey,now,wm.uniforms.day.value,false);
   else if(now-lastProbe>3500){probe(solarKey,now,wm.uniforms.day.value,true);lastProbe=now}
 }
 merlion(waterClock,wm.uniforms.day.value,nightLevel,cam);
 poolLight(cam,waterClock,wm.uniforms.day.value,nightLevel,fire,breeze?1:0);
 if(!shopping()&&!indoors()&&!aboard()&&!visitor.swimming)mirrors(cam,solarKey,wm.uniforms.day.value);
 reflectVisitor(cam,!shopping()&&!overview&&!indoors()&&!aboard(),nightLevel,draw);
 requestAnimationFrame(frame)
}
const paint=()=>new Promise(r=>setTimeout(r,32));
function failed(e){
 delete document.body.dataset.ready;
 loading=true;
 $('splash').hidden=false;$('status').hidden=false;
 $('status').textContent='Could not open this view. '+e.message+' Reload to retry.';
 console.error(e)
}
async function progress(text){
 $('status').textContent=text;
 await paint()
}
function present(){
 // The first real scene is drawn before dismissing the loading layer.
 // Compile only the materials visible from this camera.
 loading=false;showEpoch=last=performance.now();
 frame(last);
 mark('interactive');
 document.body.dataset.ready='yes';
 $('status').hidden=true;$('splash').hidden=true
}
// Only enclosed B1/B2 shop starts can postpone the skyline. Keep the
// original full-resolution visitor and every visible finish in the first frame.
let backdropPending=false,backdropTask;
async function buildBackdrop(){
 if(!background){background=new T.Group();scene.add(background)}
 const results=await Promise.allSettled([
   setupTextures('horizon'),geometry||readHorizon(HORIZON).then(g=>geometry=g),
   ...['ArtScience-Museum','Apple-Marina-Bay-Sands','Singapore-Flyer'].map(k=>addModel([k,MODELS[k]])),
   lowHotel||addModel(['DistantHotel',MODELS['Marina-Bay-Sands']])
 ]);
 const missing=results.find(r=>r.status==='rejected');
 if(missing)throw missing.reason;
 facades=skyline(background,geometry,photos);
 addCoast(background);
 if(backdropPending){
   district.syncBackdrop();sky.visible=true;applySolar();backdropPending=false
 }
 mark('backdrop')
}
function backdrop(){
 return backdropTask??=buildBackdrop().catch(error=>{backdropTask=null;throw error})
}
async function loadHorizon(start){
 backdropPending=belowGrade(start);
 if(backdropPending)sky.visible=false;
 await progress(backdropPending?'Opening the gallery and visitor…':'Opening the waterfront and visitor…');
 await Promise.all([addModel(['Visitor',MODELS.Visitor]),backdropPending?null:backdrop()]);
 mark('local-assets');
 visitor=createVisitor(scene,model,cam,tourGround,notify);
 mark('visitor')
}
async function loadHotel(){
 if(hotelReady)return;
 await progress('Opening the hotel and SkyPark…');
 if(!photos.MBS)await setupTextures('hotel');
 await addModel(['Marina-Bay-Sands',MODELS['Marina-Bay-Sands']]);
 const hotel=hotelGroup();
 if(lowHotel)lowHotel.visible=false;
 sands=finishSands(hotel,photos,resources,{denseBeds:true});
 arrival=addArrival(hotel,photos,resources);
 skypark=installSkyPark(scene,hotel,resources);
 const skin=hotel.getObjectByName('SkyPark | aluminium shell');
 const panels=hotel.getObjectByName('SkyPark | folded aluminium faces');
 const flanges=hotel.getObjectByName('SkyPark | folded returns');
 const deep=skin.material,roofCentre=V(55,185,18);
 roofDetail=()=>{
   const close=cam.position.distanceToSquared(roofCentre)<420**2;
   skin.material=close?deep:panels.material;
   panels.visible=flanges.visible=close
 };
 // Bind the original curved channel before the water shader subdivides it.
 if(!visitor)visitor=createVisitor(scene,model,cam,tourGround,notify);
 else visitor.registerPool(hotel.getObjectByName('SkyPark | infinity pool'));
 poolLight=installPool(scene,renderer,hotel,water,sky,visitor,sky.material.uniforms.direction.value,haze);
 hotel.visible=!indoors();
 hotelReady=true;mark('skypark')
}
async function loadCity(){
 if(cityReady)return;
 await progress('Opening the full city for walking and flight…');
 const entries=Object.entries(MODELS).filter(([name])=>!loaded[name]&&!(name==='Visitor'&&model));
 let count=0;
 const [trees]=await Promise.all([typeof PLANTS==='string'?fetch(PLANTS).then(r=>{
   if(!r.ok)throw Error('Unable to load the plant scans');
   return r.json()
 }):PLANTS,setupTextures('city'),geometry||readHorizon(HORIZON).then(g=>geometry=g),
   ...entries.map(async pair=>{
     await addModel(pair);
     $('status').textContent='Opening landmarks · '+(++count)+' / '+entries.length
   })]);
 mark('city-assets');
 if(background){
   scene.remove(background);
   // Office geometry is shared with the street view.
   background.traverse(o=>{if(o.isMesh){
     if(!Object.values(geometry).includes(o.geometry))o.geometry.dispose();
     o.material.dispose()
   }});
   background=null;lowHotel=null
 }
 await progress('Mapping the streets and gardens…');
 prepareFullerton();
 createLandscape(scene,site,resources,cityBlocks(site));addCoast(scene);
 facades=createFacades(scene,site,{...photos,'09':photos.offices,'32':photos.skyline},geometry);
 finishHelix(loaded.Helix);
 await loadHotel();
 greenery=plantHotel(scene,resources,trees);
 finishStadium(loaded['National-Stadium'],photos);
 lights.push(...finishGrove(loaded['Supertree-Grove'],photos));
 await progress('Opening the promenade and Merlion Park…');
 finishIslandSign(loaded['North-Crystal-Pavilion']);
 appleLight=finishApple(loaded['Apple-Marina-Bay-Sands'],photos,resources);
 loaded.Wharf=createWharf(scene,photos,resources);
 loaded.Shoppes=createShoppes(scene,{...photos,'32':photos.skyline},resources);
 plants=plantWharf(scene,resources,trees.ferns);
 fullerton=installFullerton(scene,resources,photos);
 loaded.Fullerton=fullerton.walkable;merlion=installMerlion(scene);
 mark('city-geometry');
 await progress('Checking the walking surfaces…');
 terrain=createTerrain(scene,loaded);
 nearby=createTransfers(terrain);
 fireworks=createFireworks(scene);
 fx=createSpectra(scene);groveFx=createRhapsody(scene,loaded['Supertree-Grove']);
 await progress('Preparing light and reflections…');
 mirrors=installMirrors(scene,renderer,hotelGroup(),water,sky,visitor);
 reflectVisitor=installVisitorReflection(scene,renderer,visitor);
 probe=glassProbe(scene,renderer,loaded['Apple-Marina-Bay-Sands'],water,sky,visitor);
 cityReady=true;mark('city');applySolar()
}
async function requestLayer(layer,action){
 if(loading)return;
 if(cityReady||layer==='hotel'&&hotelReady)return action();
 loading=true;keys.clear();drag=null;
 delete document.body.dataset.ready;
 $('splash').hidden=false;$('status').hidden=false;
 try{
   if(backdropPending){
     await progress('Opening the waterfront…');await backdrop()
   }
   if(layer==='city')await loadCity();else if(layer==='hotel')await loadHotel();
   action();present()
 }catch(e){failed(e)}
}
function installTrips(){
 // Every route into a heavier layer uses the same gate on touch and desktop.
 for(const id of ['room','sail','yacht','swim','mirror','hotel','walk','stroll','circle','pool','merlion','ocean','waves','fireworks']){
   const el=$(id),action=el.onclick;
   el.onclick=()=>{
     if(loading)return;
     if(id==='room'&&!indoors()||id==='sail'&&(!aboard()||yachting())||id==='yacht'&&!yachting()||id==='walk'&&(indoors()||shopping()))return action();
     if(id==='swim'){
       if(!visitor.swimming)return requestLayer('hotel',action);
       if(!terrain)terrain=createTerrain(scene,{'Marina-Bay-Sands':hotelGroup()});
       return action()
     }
     return requestLayer('city',action)
   }
 }
 for(const el of document.querySelectorAll('[data-show]:not(#fireworks)')){
   const action=el.onclick;
   el.onclick=()=>requestLayer('city',action)
 }
 const select=locationPicker.onchange;
 locationPicker.onchange=()=>isRetail(locationPicker.value)?visit(locationPicker.value):requestLayer('city',select)
}
async function init(){
 date.value=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
 $('splash').style.backgroundImage='linear-gradient(180deg,#03151c22 0%,#07111ad9 89%),url("'+PHOTOS['09']+'")';
 installTrips();
 const query=new URLSearchParams(location.search);
 const requested=query.get('start')||'room';
 const start=requested==='Apple Marina Bay Sands'?'apple':requested==='Louis Vuitton Island Maison'?'lv':requested;
 locationPicker.value=start==='bridge'?'16':start==='door'?'17':'2';
 const light=query.get('light');
 const localSun=sunCalc.getTimes(new Date(date.value+'T12:00:00+08:00'),1.284,103.86,0,480);
 time.value=light==='night'?1260:light==='noon'?mins(localSun.solarNoon):
   light==='gold'?mins(localSun.sunset)-24:mins(localSun.dusk)-9;
 if(isRetail(start)||['room','queen','sail','yacht','swim'].includes(start)){
   await loadHorizon(start);
   await progress(isRetail(start)?'Opening The Shoppes…':start==='yacht'?'Boarding the yacht…':start==='sail'?'Rigging the sailboat…':start==='swim'?'Preparing the pool…':'Opening the guest floor…');
   if(!light)time.value=isRetail(start)?980:start==='sail'||start==='yacht'?1042:start==='swim'?960:910;
   if(start==='swim')await loadHotel();
   if(isRetail(start))visit(start);
   else if(start!=='swim')visit(start==='sail'||start==='yacht'?start:'room',start==='queen');
   if(start==='yacht'&&query.get('camera')==='deck'){boat.toggleView();refresh()}
   if(start==='sail'&&query.get('camera')==='waterline'){boat.toggleWaterline();refresh()}
 }else{
   await loadCity();placeVisitor()
 }
 if(start==='waves')setWavesAtDawn();
 if((start==='pool'||start==='sea'||start==='length'||start==='water')&&!light)time.value=960;
 if(start==='fireworks'||start==='poolshow')time.value=1260;
 if(!light&&['merlion','fountain','merlionWalk'].includes(start))time.value=584;
 if(!light&&['fullerton','park','skypark','soffit','observation'].includes(start))time.value=950;
 if(!light&&['rooms','windows'].includes(start))time.value=1230;
 const closeViews={merlion:39,merlionWalk:39,fountain:40,park:41,fullerton:42,rooms:43,windows:44,skypark:45,soffit:46,observation:47,pool:33,poolshow:33,fireworks:34,sea:35,waves:36,length:37,water:38,elevation:22,fins:23,gardens:24,balconies:25,link:26,entrance:27,mall:28,glass:29,court:30,shops:31,panorama:32};
 if(Object.hasOwn(closeViews,start)){
   locationPicker.value=String(closeViews[start]);jump();document.body.classList.add('showing')
 }else if(['sands','hotel','roof','east'].includes(start)){
   locationPicker.value=start==='roof'?'19':start==='east'?'20':'18';
   jump();document.body.classList.add('showing')
 }
 if(start==='swim'||start==='mirror'){
   if(!light)time.value=start==='swim'?960:939;
   closeVisit(start==='swim')
 }
 if(start==='fireworks'||start==='poolshow')show('fireworks');
 if(start==='merlionWalk')placeVisitor();
 if(start==='arrival'){locationPicker.value='30';placeVisitor()}
 if(start==='crossing'){locationPicker.value='26';placeVisitor()}
 if(start==='deck'){locationPicker.value='21';placeVisitor()}
 loading=false;
 if(start==='orbit')$('circle').click();
 if(start==='hotel')$('hotel').click();
 if(start==='walk')$('stroll').click();
 present();
 // Run after presentation. Leaving the arcade early joins the same promise.
 if(backdropPending)requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(backdropPending&&!loading)backdrop().catch(()=>{
     if(!loading)notify('Waterfront unavailable · Will retry when you leave the gallery')
   })
 }))
}
init().catch(failed);
