import * as T from 'three';
import {coastMask} from './seacoast.js';
import {seaGrid,waveVertex,seaSpray} from './swell.js';
import {bridgePoint,bridgeLength} from './wharf.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

// Two-dimensional wave slopes. Sum periodic Fourier components once at load.
// The GPU can then filter the short waves at grazing angles instead of
// sampling a few high frequencies directly at each pixel.
function waveSlopes(){
 const n=256,pi=2*Math.PI,a=new Float32Array(n*n*2),bytes=new Uint8Array(n*n*4);
 let seed=847;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<72;i++){
   const f=2+Math.pow(random(),1.8)*33,b=random()*2.6-.4;
   const kx=Math.round(Math.sin(b)*f),kz=Math.round(Math.cos(b)*f);
   const phase=random()*pi,w=.050*(.65+random())/f;
   const row=new Float32Array(n);
   for(let j=0;j<n;j++)row[j]=w*Math.sin(pi*j/n+phase);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const p=2*(y*n+x),v=row[(x*kx+y*kz)&255];a[p]+=kx*v;a[p+1]+=kz*v
   }
 }
 for(let i=0;i<n*n;i++){
   for(let j=0;j<2;j++)bytes[4*i+j]=T.MathUtils.clamp(Math.round(127.5+152*a[2*i+j]),0,255);
   bytes[4*i+3]=255;
 }
 const t=new T.DataTexture(bytes,n,n);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t
}

// Use the existing reflection pass. Only the motor yacht needs to sample
// its depth. Keep the ordinary renderbuffer in the bay and when sailing.
function yachtMirror(sheet){
 const capture=sheet.onBeforeRender,rt=sheet.getRenderTarget(),u=sheet.material.uniforms;
 const toHull=new T.Matrix4();
 u.mirrorDepth={value:null};u.mirrorToHull={value:toHull};
 sheet.onBeforeRender=function(renderer,scene,camera){
   const active=u.motor.value>.5;
   if(active!==!!rt.depthTexture){
     rt.dispose();
     rt.depthTexture=active?new T.DepthTexture(rt.width,rt.height):null;
     u.mirrorDepth.value=rt.depthTexture
   }
   capture.call(this,renderer,scene,camera);
   if(!active)return;
   // Reflector changes the projection for oblique clipping. Invert the
   // actual capture transform, including that clip and the current yaw.
   const reflected=sheet.getReflectionCamera(camera);
   const {x,y:z,z:c,w:s}=u.hull.value;
   toHull.set(c,0,s,x, 0,1,0,0, -s,0,c,z, 0,0,0,1)
     .premultiply(reflected.matrixWorldInverse).premultiply(reflected.projectionMatrix).invert()
 }
}

export function createBay(sunDir,haze){
 const sheet=new Reflector(seaGrid(innerWidth<760?256:384),{textureWidth:16,textureHeight:16,clipBias:.00004,multisample:0});
 sheet.rotation.x=-Math.PI/2;
 sheet.frustumCulled=false;
 const wm=sheet.material;
 Object.assign(wm.uniforms,{coast:{value:coastMask()},channelAxis:{value:new T.Vector2(1,0)},
   hull:{value:new T.Vector4()},motor:{value:0},drive:{value:-1},
   heightPx:{value:innerHeight},passage:{value:0},gust:{value:1}});
 wm.side=T.DoubleSide;
 sheet.userData.resize=()=>{
   const s=Math.min(1.12,1728/Math.max(innerWidth,innerHeight));
   sheet.getRenderTarget().setSize(Math.floor(innerWidth*s),Math.floor(innerHeight*s));
 };
 sheet.userData.resize();
 yachtMirror(sheet);
 const piers=Array.from({length:10},(_,i)=>{
   const q=bridgePoint((i+.55)*bridgeLength/10);return new T.Vector2(q.x,q.z)
 });
 Object.assign(wm.uniforms,{piers:{value:piers},sunDir:{value:sunDir},time:{value:0},day:{value:1},surfaceHaze:{value:haze},slopes:{value:waveSlopes()}});
 wm.vertexShader=waveVertex;
 sheet.userData.spray=seaSpray(wm);
 wm.fragmentShader=`
 uniform float time,day,passage,gust,drive,motor;
 uniform vec4 hull;
 uniform vec3 surfaceHaze,sunDir;
 uniform sampler2D tDiffuse,slopes,mirrorDepth;
 uniform mat4 mirrorToHull;
 uniform vec2 piers[10];
 varying vec4 vUv,zone;
 varying vec3 wPos,grad,ridge;
 vec2 ripple(vec2 p){return texture2D(slopes,p).rg-.5;}
 vec3 mirror(vec2 p){return texture2D(tDiffuse,clamp(p,.001,.999)).rgb;}
 // Use the same distorted ray as the colour sample. Unproject at the
 // depth texel centre to avoid parallax errors at grazing incidence.
 float yachtHit(vec2 sampleUV){
   vec2 size=vec2(textureSize(mirrorDepth,0));
   ivec2 pixel=ivec2(clamp(sampleUV,.001,.999)*size);
   float depth=texelFetch(mirrorDepth,pixel,0).x;
   if(depth>=1.)return 0.;
   vec2 uv=(vec2(pixel)+.5)/size;
   vec4 hit=mirrorToHull*vec4(vec3(uv,depth)*2.-1.,1.);
   if(hit.w<=0.)return 0.;
   vec3 local=abs(hit.xyz/hit.w);
   // 26.78 m by 6.59 m, with clearance for heel, rails and antennae.
   vec3 fade=smoothstep(vec3(3.6,10.,13.65),vec3(4.3,11.,14.4),local);
   return (1.-fade.x)*(1.-fade.y)*(1.-fade.z);
 }
 void main(){
   vec3 eye=cameraPosition-wPos;
   float dist=max(length(eye),.01);eye/=dist;
   float t=time;
   float sea=zone.x,crest=zone.z,bank=zone.w;
   vec2 p=wPos.xz;
   mat2 rot=mat2(.8,.6,-.6,.8);
   vec2 longWave=ripple(rot*p*.0097+vec2(t*.006,-t*.004));
   vec2 delta=p-vec2(-270.295,74.041);
   float radius=length(delta),under=0.,edge=0.;
   vec2 rebound=vec2(0.);
   if(radius<48.){
     float nearest=100.;
     for(int i=0;i<10;i++)nearest=min(nearest,length(p-piers[i]));
     under=1.-smoothstep(.45,3.2,nearest);
     edge=max(1.-smoothstep(.19,.84,nearest),1.-smoothstep(14.,17.3,radius));
     rebound=delta/max(radius,.001)*sin(7.1*radius-4.5*t+3.*longWave.r)
          *.019*(1.-smoothstep(14.,21.,radius));
   }
   // Shift the short scales with the swells. Stretch along the face so
   // fine ripples survive on steep crests as well as horizontal surfaces.
   vec2 surf=p+ridge.z*vec2(.26,.48)*passage;
   vec2 swell=ripple(surf*.043+vec2(t*.019,-t*.012)+.057*longWave);
   vec2 chop=ripple(rot*surf*.164+vec2(-t*.033,t*.021)+.043*swell);
   vec2 wind=ripple(surf.yx*.69+vec2(t*.059,t*.016)+.061*chop);
   vec2 micro=ripple(surf*1.91-vec2(.063,.084)*t+.028*wind);
   float breeze=gust*(1.+.68*sea)*(1.+.97*longWave.y-.45*under);
   breeze*=mix(1.,.37+bank*.69,passage);
   vec2 fine=longWave*.045+swell*.096+chop*.147+wind*.113+micro*.074;
   vec2 slope=-grad.xy+rebound+fine*breeze*(1.+crest*5.);
   float offshore=sea*(1.-passage);
   // Shorter capillary ripples gather in moving streaks. Vary their
   // strength across the swells without changing the protected reservoir.
   vec2 rel=p-hull.xy;
   vec2 keel=vec2(dot(rel,vec2(hull.z,-hull.w)),dot(rel,hull.wz));
   float clearance=0.;
   if(motor>.5){
     // The guest deck straddles the mean waterline. Keep wave crests
     // out of the watertight volume, including while the yacht heels.
     if(abs(keel.x)<2.84 && keel.y> -6.48 && keel.y<2.43)discard;
     // Match the flared entry and transom at the waterline in grande.js.
     float bow=clamp((-keel.y-3.7)/9.69,0.,1.);
     float aft=clamp((keel.y-6.)/7.4,0.,1.);
     float width=3.08-.20*aft*aft-1.84*bow*bow-1.42*pow(bow,7.);
     clearance=max(abs(keel.x)-width,max(-12.32-keel.y,keel.y-12.69));
     keel/=vec2(2.67,3.13);
   }
   float shadow=0.,wash=0.;
   float rough=clamp(.66+.27*gust+.39*longWave.y+.67*grad.z,.52,1.55);
   if(offshore>.0){
     vec2 windUV=rot*surf*vec2(.236,.91)+vec2(-.14,.073)*t;
     vec2 ruffle=ripple(windUV+.043*swell+.02*wind);
     vec2 catspaw=ripple(surf*vec2(.06,.013)+vec2(.035,-.007)*t);
     slope+=offshore*(ruffle*.16+chop*.084+wind*.065)*gust*(rough+.72*catspaw.x);
   }
   // Local contact shadow, bow pressure and the two diverging shoulder
   // waves. Deflect the mirror as well as the white surface overlay.
   if(drive>=0.&&offshore>.0&&dot(rel,rel)<529.){
     float aft=keel.y;
     float beam=.1+1.12*smoothstep(-4.,-.5,aft)-.19*smoothstep(.8,4.,aft);
     float side=abs(keel.x)-beam;
     float along=smoothstep(-4.5,-3.6,aft)*(1.-smoothstep(3.9,4.65,aft));
     shadow=(1.-smoothstep(-.13,1.03,side))*along;
     if(motor>.5)shadow=1.-smoothstep(-.08,1.34,clearance);
     float backEdge=max(0.,aft-1.);
     float arc=side-.17*backEdge-.08+.07*swell.x;
     float envelope=exp(-abs(arc)*3.1)*smoothstep(-3.73,-2.22,aft)*(1.-smoothstep(3.,8.,aft));
     wash=drive*envelope;
     vec2 away=vec2(hull.z,-hull.w)*sign(keel.x);
     vec2 normalOut=away-vec2(hull.w,hull.z)*(.16+.32*(1.-smoothstep(-4.,0.,aft)));
     slope+=normalOut*(sin(arc*11.)+.75*chop.x)*(.49*wash);
   }
   vec3 norm=normalize(vec3(slope.x,1.,slope.y));
   // Average subpixel glints into a continuous distant band.
   norm=normalize(mix(norm,vec3(0.,1.,0.),.79*smoothstep(52.,394.,dist)*sea));
   float nv=clamp(dot(eye,norm),.001,1.);
   float f=.026+.974*pow(1.-nv,4.9);
   // A back-facing wave hides rather than reflecting the entire sky.
   // Blend towards a rougher grazing response on the open water.
   float facing=smoothstep(-.08,.22,dot(eye,norm));
   float glaze=.023+.977*pow(1.-clamp(nv+.12*rough,.0,1.),5.);
   f=mix(f,glaze*(.42+.58*facing),offshore);
   vec2 uv=vUv.xy/max(.0001,vUv.w);
   vec2 glint=(viewMatrix*vec4(slope.x,0.,slope.y,0.)).xz;
   float mag=smoothstep(0.,3.,dist)*(.48+.52/(1.+.007*dist));
   vec2 offset=clamp(glint*vec2(.109+.17*eye.y,.57)*mag,vec2(-.105,-.139),vec2(.105,.139));
   // An inclined facet can reflect a ray below the far horizon. Soften
   // this transition using the local sky colour instead of the clear value.
   float margin=max(.004,.36*abs(eye.y));
   offset.y=mix(offset.y,margin*tanh(offset.y/margin),sea);
   offset.y*=1.-sea*.36*smoothstep(28.,104.,dist);
   // Keep the edges of the render target from streaking into the view.
   vec2 room=min(uv,1.-uv);
   offset*=smoothstep(vec2(.0),vec2(.085,.15),room);
   float yacht=0.;
   if(motor>.5&&offshore>0.&&drive>=0.){
     // Nearby reflections travel a shorter distance after the bounce.
     // Keep the waterline attached and allow the wake to break it up.
     float nearHull=1.-smoothstep(0.,clamp(.55*dist,3.,18.),clearance);
     offset*=1.-nearHull*(.84-.27*wash);
     yacht=yachtHit(uv+offset)*offshore;
     // The distant sea integrates many sky directions. For resolved
     // hull facets retain the stronger grazing reflection and contrast.
     float resolved=.026+.974*pow(1.-nv,3.8);
     f=mix(f,resolved*(.46+.54*facing),yacht);
   }
   vec2 blur=vec2(.00063,.00193)*mag;
   vec3 refl=.49*mirror(uv+offset)+.145*mirror(uv+offset+blur)+.145*mirror(uv+offset-blur)
            +.11*mirror(uv+offset*.61)+.11*mirror(uv+offset*1.24);
   vec2 spread=vec2(.15*offset.x,.008+abs(offset.y)*.74);
   vec3 trail=.5*(mirror(uv+offset+spread)+mirror(uv+offset-spread));
   refl=mix(refl,trail,(1.-day)*(.13+.16*f));
   float skyMix=sea*smoothstep(35.,125.,dist)*day*(1.-yacht);
   float lightness=dot(refl,vec3(.265,.61,.125));
   refl=mix(refl,surfaceHaze*.53,skyMix*(1.-smoothstep(.01,.12,lightness)));
   vec3 reflectedSky=surfaceHaze*(.87+.38*max(0.,norm.y));
   // Integrate off-axis radiance from the sky in rougher patches. Keep
   // the captured boat, coast and the colour of the night trails.
   refl=mix(refl,reflectedSky,offshore*day*(1.-yacht)*clamp(.065+.17*rough+.31*(1.-facing),0.,.53));
   vec3 deep=mix(vec3(.014,.079,.086),vec3(.004,.043,.088),sea);
   float sediment=clamp(.45+.71*longWave.x+.32*swell.y+.16*wind.x,.0,1.);
   deep=mix(deep,mix(vec3(.024,.068,.111),vec3(.052,.13,.14),sediment),offshore);
   float face=clamp(.47+.47*dot(norm,sunDir)+.14*longWave.y,.0,1.);
   vec3 base=deep*(.55+.65*face+.24*swell.x+.16*chop.y);
   float back=pow(max(dot(-eye.xz,sunDir.xz),0.),3.);
   float trans=clamp(grad.z*2.2+.37*ridge.y+.12,.0,1.);
   base+=vec3(.013,.136,.113)*trans*(.24+.76*back)*sea;
   base-=offshore*vec3(.01,.085,.076)*trans*(.24+.76*back);
   base*=1.-offshore*.25*(1.-facing);
   base=mix(vec3(.00075,.0028,.006),base,day);
   base*=1.-yacht*(.32+.47*shadow);
   vec3 col=mix(base,refl,clamp(.064+.89*f,.0,1.));
   col+=max(refl-vec3(.24-.16*yacht),0.)*(1.-day)*(.27+.34*f);
   col*=(1.-.51*edge-.13*under)*mix(.29,1.,smoothstep(14.,22.,radius));
   float golden=1.-smoothstep(.025,.26,sunDir.y);
   vec3 sunlight=mix(vec3(1.,.93,.79),vec3(1.,.50,.147),golden);
   float visible=day*smoothstep(-.007,.044,sunDir.y);
   vec3 h=normalize(eye+sunDir);
   float cosine=clamp(dot(h,norm),0.,1.);
   float spec=pow(cosine,2450.)*6.2+pow(cosine,442.)*.58+pow(cosine,78.)*.046;
   // Narrow sun sparks on resolved facets. At grazing incidence a
   // wider lobe integrates subpixel glints without a painted silver line.
   float distant=smoothstep(15.,240.,dist);
   float gloss=mix(3600.,390.,distant)/rough;
   float sparks=pow(cosine,gloss)*(.0032*gloss+.24);
   float halo=.26*pow(cosine,118./rough);
   float glitter=(sparks+halo)*facing*(.68+.32*max(0.,dot(norm,sunDir)));
   spec=mix(spec,glitter,offshore);
   float solarBand=pow(max(dot(normalize(-eye.xz+.00001),normalize(sunDir.xz+.00001)),0.),102.);
   col+=sunlight*visible*(spec+golden*solarBand*pow(max(0.,1.-abs(eye.y)),4.)*.28*(1.-.83*offshore));
   // Derive aerated crests from wave compression, current height and
   // sheared, advected capillary scales instead of scrolling white lines.
   float bubbles=1.34*swell.y+.84*swell.x+.82*chop.x-.66*chop.y+.49*wind.y+.33*micro.x;
   float froth=smoothstep(.27,.49,grad.z+.14*bubbles)*sea*(1.-smoothstep(100.,455.,dist));
   float capFraction=smoothstep(.232,.426,grad.z*gust+.093*bubbles);
   froth=mix(froth,capFraction*smoothstep(.08,.56,bubbles)*(1.-smoothstep(68.,350.,dist)),offshore);
   // The hull shades the water, but reflected lamps remain visible.
   col*=1.-.56*shadow*(1.-yacht);
   col+=vec3(.045,.114,.112)*wash*(.2+.8*day);
   float breaker=passage*smoothstep(.05,.6,bank);
   float foam=max(.72*froth,.22*edge*max(0.,.5+bubbles));
   if(breaker>.001){
      // A second projection down the raised face keeps foam from
      // stretching where the slope becomes nearly vertical.
      vec2 sheetCoord=vec2(p.x+.37*p.y, wPos.y+.15*p.y);
      vec2 foamFlow=ripple(sheetCoord*.105+vec2(.015,.109)*t+.13*swell);
      vec2 streak=ripple(sheetCoord*vec2(.58,.34)+.077*foamFlow+vec2(-.02,.38)*t);
      vec2 bead=ripple(sheetCoord*.99+.063*streak+vec2(.2,.68)*t);
      float churn=dot(foamFlow,vec2(.94,1.31))+dot(streak,vec2(-.69,.88))+.66*bead.x;
      bubbles=mix(bubbles,churn,.62);
      float cap=smoothstep(.48,1.08,crest+.47*bubbles+.033*ridge.z-.23);
      float falling=smoothstep(.23,.82,.52*bubbles+crest*.45+.098*sin(2.*ridge.x-time*1.15));
      float lace=(1.-smoothstep(.2,2.2,ridge.z))*smoothstep(-7.3,-4.8,ridge.x+.75*bubbles);
      float veils=pow(clamp(1.-abs(churn)*2.35,0.,1.),3.)*.123;
      foam=max(foam,breaker*clamp(.81*cap+.56*falling+.67*lace+veils,.0,.97));
      vec3 blue=mix(vec3(.006,.028,.085),vec3(.054,.267,.37),face*.75+.17*crest);
      blue*=.55+.63*face+.38*bubbles;
      blue+=vec3(.091,.116,.166)*back*crest;
      col=mix(col,blue*(.095+.95*day)+refl*.071,breaker*.88);
   }
   vec3 white=mix(vec3(.305,.426,.62),vec3(1.34,1.53,1.59),face);
   white+=sunlight*golden*back*max(0.,.6+grad.z)*.49;
   col=mix(col,white*(.046+day*.96),foam);
   // Four underwater stern lamps. Scatter light into the water under
   // each beam and modulate it with the swell and the aerated wake.
   if(motor>.5&&day<1.&&dot(rel,rel)<1156.){
     vec2 stern=keel*vec2(2.67,3.13)-vec2(0.,12.69);
     float reach=stern.y+.18*swell.y;
     float spread=.4+.30*max(0.,reach);
     float flux=0.;
     for(int i=0;i<4;i++){
       float dx=(stern.x-(float(i)-1.5)*1.44+.16*chop.x+.32*swell.x)/spread;
       flux+=exp(-dx*dx);
     }
     float scatter=flux*exp(-.48*max(0.,reach))*smoothstep(-.54,.6,reach);
     scatter*=max(.18,.91+.55*chop.x+.59*swell.y+.25*wind.x+.54*foam);
     col+=vec3(.009,.51,.66)*scatter*(1.-day)*(.27+.73*nv);
   }
   col=mix(col,surfaceHaze*.77,smoothstep(810.,4200.,dist));
   gl_FragColor=vec4(max(col,vec3(0.)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
 return sheet
}

// A single nearby radiance probe includes the actual promenade and hotel.
// Use the panorama on the rest of the city and during the offscreen capture.
export function glassProbe(scene,renderer,dome,water,sky,visitor){
 const rt=new T.WebGLCubeRenderTarget(innerWidth<820?192:384,{type:T.HalfFloatType});
 const probe=new T.CubeCamera(.3,12000,rt);
 probe.position.copy(dome.position);probe.position.y=9;
 const floor=new T.Mesh(new T.PlaneGeometry(14000,14000),new T.MeshBasicMaterial());
 floor.rotation.x=-Math.PI/2;floor.visible=false;scene.add(floor);
 const omit=[dome,water,visitor.frame,visitor.shadow];
 scene.traverse(o=>{
   if(o.isInstancedMesh&&/^(Leafy planting|Palms|Palm stems|Palm crowns|Fern 02|Hotel planting)/.test(o.name))omit.push(o)
 });
 const mats=new Set();
 dome.traverse(o=>{if(o.material?.isMeshStandardMaterial)mats.add(o.material)});
 let key='',request='',at=0;
 return (stamp,now,day,force)=>{
   if(stamp===key)return;
   if(request!==stamp){request=stamp;at=now}
   if(!force&&now-at<280)return;
   key=stamp;
   const vis=omit.map(o=>o.visible),eye=sky.position.clone(),lamp=visitor.focus.intensity;
   const shadows=renderer.shadowMap.autoUpdate;
   omit.forEach(o=>o.visible=false);visitor.focus.intensity=0;
   floor.material.color.setHex(0x345755).multiplyScalar(.04+day);
   floor.visible=true;sky.position.copy(probe.position);
   renderer.shadowMap.autoUpdate=false;
   try{probe.update(renderer,scene)}finally{
     renderer.shadowMap.autoUpdate=shadows;
     omit.forEach((o,i)=>o.visible=vis[i]);visitor.focus.intensity=lamp;
     floor.visible=false;sky.position.copy(eye)
   }
   for(const m of mats)if(m.envMap!==rt.texture){m.envMap=rt.texture;m.needsUpdate=true}
 }
}
