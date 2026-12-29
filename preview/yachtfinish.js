// Second reflection on the hull. Follow the eye ray to the mean water plane,
// re-sample the Strait slope texture there, then reflect into the moving sky.
// The water's own mirror target is in use while it draws this boat. Sampling
// that target here would create a WebGL feedback loop.
const surface = `
uniform vec3 ySun,yHaze;
uniform float yTime,yDay,yGust;
uniform sampler2D ySea,yPano;
uniform vec3 yFinish;
varying vec3 yWorld,yLocal;
vec2 ySlope(vec2 p){return texture2D(ySea,p).rg-.5;}
vec3 yRadiance(vec3 ray){
  vec3 d=normalize(ray);
  vec2 uv=vec2(.314+atan(d.x,-d.z)/6.2831853,.602+.398*asin(clamp(d.y,0.,1.))/1.5707963);
  vec3 clouds=texture2D(yPano,uv).rgb;
  float facing=max(0.,dot(d,ySun));
  float low=1.-smoothstep(.015,.32,ySun.y);
  vec3 gold=mix(vec3(1.,.926,.805),vec3(1.,.49,.19),low);
  vec3 sky=mix(yHaze,clouds*vec3(.96,1.08,1.25)*yDay,smoothstep(.0,.16,d.y)*.92);
  sky+=gold*yDay*(pow(facing,26.)*.52+pow(facing,332.)*2.1+low*pow(facing,5.)*.49);
  float cbd=max(0.,dot(d,normalize(vec3(-1.,0.,-.37))));
  return sky+pow(cbd,4.)*vec3(.095,.059,.041)*(1.-yDay)*exp(-abs(d.y)*9.);
}
vec3 yOcean(vec3 ray){
  vec2 p=yWorld.xz+ray.xz*(max(.08,yWorld.y)/max(.018,-ray.y));
  mat2 rot=mat2(.8,.6,-.6,.8);
  vec2 longWave=ySlope(rot*p*.0097+vec2(.006,-.004)*yTime);
  vec2 swell=ySlope(p*.043+vec2(.019,-.012)*yTime+.057*longWave);
  vec2 chop=ySlope(rot*p*.164+vec2(-.033,.021)*yTime+.043*swell);
  vec2 wind=ySlope(p.yx*.69+vec2(.059,.016)*yTime+.061*chop);
  vec2 tilt=(.27*longWave+.32*swell+.25*chop+.12*wind)*(.65+.35*yGust);
  vec3 n=normalize(vec3(tilt.x,1.,tilt.y));
  vec3 second=reflect(ray,n);
  float v=clamp(-dot(ray,n),0.,1.);
  float fresnel=.024+.976*pow(1.-v,5.);
  vec3 base=mix(vec3(.001,.004,.008),vec3(.021,.095,.124)*(.84+1.15*swell.x+.68*chop.y),yDay);
  float sparkle=max(0.,dot(second,ySun));
  vec3 sun=mix(vec3(1.,.51,.235),vec3(1.,.963,.844),smoothstep(0.,.32,ySun.y));
  return mix(base,yRadiance(second),fresnel)+sun*yDay*(pow(sparkle,380.)*3.8+pow(sparkle,95.)*.31);
}
`;

const coat = `
  vec3 eyeY=normalize(cameraPosition-yWorld);
  vec3 ny=inverseTransformDirection(normal,viewMatrix);
  float grazing=pow(1.-clamp(dot(eyeY,ny),0.,1.),4.);
  vec3 yr=reflect(-eyeY,ny);
  vec3 incoming=yRadiance(yr);
  if(yr.y<.016)incoming=mix(yOcean(yr),incoming,smoothstep(-.05,.016,yr.y));
  // Metallic paint, laminated glass and stainless steel have different
  // normal-incidence returns. Retain direct, shadowed sun from the PBR model.
  float share=mix(yFinish.x,yFinish.y,grazing);
  // Keep the smoked glazing darker than the metallic grey topsides.
  if(yFinish.z>0.)incoming*=vec3(.52,.60,.66);
  else if(yFinish.x<.5){
    incoming=mix(incoming,vec3(dot(incoming,vec3(.23,.68,.09))),.43);
    incoming*=mix(.75,1.02,smoothstep(1.9,2.55,yLocal.y));
  }
  outgoingLight=mix(outgoingLight,incoming,share);
  if(yDay<1.){
    vec3 lp=yLocal;
    // Soft pools cast down the raked door from the five fittings in grande.js.
    float drop=2.17-lp.y;
    float wash=0.;
    if(lp.z>10.82&&abs(lp.x)<1.94&&drop>0.&&lp.y>.54){
      float dx=lp.x-.72*clamp(floor(lp.x/.72+.5),-2.,2.);
      float a=dx/(.06+.42*drop);
      wash=.95*exp(-a*a-1.12*drop)*smoothstep(.0,.08,drop);
    }
    // Cabin light transmitted through smoked glass, concentrated near
    // the downlights. Keep a clear view through the glass from inside.
    if(yFinish.z>0.&&abs(lp.x)>2.15){
      float edge=smoothstep(.05,.86,abs(ny.y));
      float room=lp.y<2.?exp(-1.6*abs(lp.y-1.52)):exp(-.93*abs(lp.y-4.57));
      wash+=(1.-edge)*room*.18;
    }
    outgoingLight+=vec3(1.,.612,.29)*wash*(1.-yDay);
    if(yFinish.x>.5)outgoingLight+=vec3(.074,.082,.10)*(.30+.7*abs(ny.y))*(1.-yDay);
  }
  if(yFinish.z>0.){
    // Through-glass view stays open from inside. At grazing angles the
    // specular lobe progressively obscures the transmitted interior.
    diffuseColor.a=mix(diffuseColor.a,.92,grazing);
    outgoingLight+=yFinish.z*totalSpecular*.34;
  }
`;

// The hardtop and aft overhang have rows of recessed lights. Use their
// measured local spacing so the warm falloff moves with the furniture.
const deckLight = `
  vec3 p=yLocal;
  if(yDay<1.&&p.z>-.4&&p.z<12.7){
    bool upper=p.y>=4.93;
    float dx=abs(p.x)-(upper?1.992:1.85);
    float dz=upper?p.z-.97:p.z-7.5;
    float pitchY=upper?1.202:1.46;
    dz-=pitchY*clamp(floor(dz/pitchY+.5),0.,upper?5.:2.);
    float drop=(upper?7.08:4.70)-p.y;
    float cone=.095+max(0.,drop)*.56;
    float amount=exp(-(dx*dx+dz*dz)/(cone*cone))/(1.+.37*drop*drop);
    if(!upper&&p.z<6.93)amount=0.;
    if(drop>.0&&drop<2.39){
      outgoingLight+=diffuseColor.rgb*vec3(1.,.677,.397)*(1.-yDay)*(.064+.77*amount);
    }
  }
`;

export function yachtFinish(m,water,pano){
  if(!water?.slopes||!pano)return;
  for(const mat of [m.teak,m.ivory,m.leather,m.sand]){
    mat.customProgramCacheKey=()=>'strait-deck-lamps';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.yDay=water.day;
      shader.vertexShader='varying vec3 yLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n yLocal=position;');
      shader.fragmentShader='uniform float yDay; varying vec3 yLocal;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',deckLight+'\n#include <opaque_fragment>');
    };
  }
  for(const [mat,profile] of [[m.hull,[.32,.77,0]],[m.tint,[.44,.89,1]],[m.glass,[.36,.87,1]],[m.chrome,[.63,.93,0]]]){
    mat.customProgramCacheKey=()=>'strait-yacht-finish';
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{ySun:water.sunDir,yHaze:water.surfaceHaze,
        yDay:water.day,yTime:water.time,yGust:water.gust,ySea:water.slopes,
        yPano:{value:pano},yFinish:{value:profile}});
      shader.vertexShader='varying vec3 yWorld,yLocal;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n yLocal=position; yWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader=surface+shader.fragmentShader.replace('#include <opaque_fragment>',coat+'\n#include <opaque_fragment>');
    };
  }
}
