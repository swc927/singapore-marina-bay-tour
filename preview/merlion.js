// Sculpture at OSM 182819157. Metres above the tiled wave crest, +X towards the jet.
// Reference angles, dimensions and the limits of this study are in MERLION.md.
import * as T from 'three';
const {sin,cos,PI,sqrt,exp,pow,abs,max,min}=Math, tau=2*PI;
const V=(...p)=>new T.Vector3(...p);
const C=n=>new T.Color(n);
const bound=x=>max(0,min(x,1));
const ease=x=>bound(x)**2*(3-2*bound(x));
const mix=(x,y,t)=>x+(y-x)*t;
export const park=[-611.72,2.85,-307.75], crest=1.04, height=8.6;
export function buildStone(){
 // All relief shares an indexed surface buffer including the recessed parts.
 const xyz=[],index=[],rgb=[];
 const white=C(0xeae6db),milk=C(0xf2eee4),grey=C(0xcac5bb),deep=C(0x756e63),dark=C(0x211e1c);
 function panel(m,n,point,color=white,flip=false){
   const base=xyz.length/3;
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
     const u=i/m,v=j/n,[x,y,z,f=1]=point(u,v);
     const c=typeof color==='function'?color(u,v):color;
     const k=f*(.97+.03*sin(13*x+7*y)*sin(9*z-3*y));
     xyz.push(x,y,z);rgb.push(k*c.r,k*c.g,k*c.b);
     if(i&&j){
       const a=base+j*(m+1)+i,b=a-m-1;
       if(flip)index.push(b-1,b,a,a,a-1,b-1);
       else index.push(b-1,a,b,a-1,a,b-1)
     }
   }
 }
 function ell(x,y,z,w,h,d,col=white,roll=0,yaw=0){
   panel(32,18,(u,v)=>{
     const a=u*tau,q=(v-.5)*PI;
     const l=w*cos(a)*cos(q),k=h*sin(q),s=d*sin(a)*cos(q);
     const r=l*cos(roll)-k*sin(roll);
     return [x+r*cos(yaw)-s*sin(yaw),y+k*cos(roll)+l*sin(roll),z+r*sin(yaw)+s*cos(yaw),.89+.11*sin(q)]
   },col)
 }
 function line(p,r,col=white,steps=18){
   const path=new T.CatmullRomCurve3(p.map(a=>V(...a))),fr=path.computeFrenetFrames(steps,false);
   const points=path.getSpacedPoints(steps);
   panel(9,steps,(u,t)=>{
     const j=Math.round(t*steps),size=typeof r==='number'?r:r(t);
     const a=points[j].clone().addScaledVector(fr.normals[j],cos(tau*u)*size).addScaledVector(fr.binormals[j],sin(tau*u)*size);
     return [a.x,a.y,a.z,.96+.04*sin(tau*u)]
   },col,true)
 }
 // Elliptical section stations are (elevation, centre, depth, width).
 const section=(table,y)=>{
   const i=max(1,table.findIndex(p=>p[0]>=y));
   const a=table[i-1],b=table[i],t=bound((y-a[0])/(b[0]-a[0]));
   return [1,2,3].map(k=>mix(a[k],b[k],t))
 };
 const torso=[[-.42,-.13,1.14,1.15],[.18,-.16,1.32,1.26],[1.14,-.18,1.40,1.33],[2.4,-.20,1.36,1.25],[3.6,-.14,1.28,1.17],[4.6,-.06,1.22,1.12],[5.7,.05,1.11,1.09],[6.48,0,1.06,1.03]];
 function fish(a,y,dr=0,shade=1){
   const [x,b,c]=section(torso,y);
   return [x+cos(a)*(b+dr),y,sin(a)*(c+dr),shade]
 }
 panel(72,44,(u,v)=>fish(u*tau,6.4*v-.3,0,.58));
 // Overlapping scallops with a radiating, fluted lower lip.
 for(let row=0;row<20;row++)for(let i=0;i<18;i++){
   const a=(i+.5*(row%2))*tau/18,y=.02+row*.278;
   if(cos(a)>.52&&y>1.72||cos(a)<-.42&&y>3.73)continue;
   panel(18,5,(u,v)=>{
     const t=(2*u-1),s=pow(max(0,1-t*t),.62),r=1-v;
     const yy=y+.276*v-.19*s*(1-.45*v);
     const h=(.01+.142*pow(s,.6)*r+.014*cos(t*5*PI)*s*r)*(v===0?.52:1);
     return fish(a+t*.183,yy,h,(.56+.49*sin(PI*pow(v,.55)))*(.94+.06*cos(t*5*PI)))
   },milk)
 }
 // The two rolled shoulder fins flare from the circular recess in the tail.
 for(const side of [-1,1]){
   const origin=[.83,1.54,side];
   for(let j=0;j<7;j++){
     panel(10,13,(u,v)=>{
       const a=-.48+(j+u)*.376, r=.29+v*(.58+1.51*pow(max(0,sin(a-.34)),3));
       const x=origin[0]-cos(a)*r*.92-.24*v*v*sin(a);
       const y=origin[1]+sin(a)*r;
       const [cx,rx,rz]=section(torso,y);
       const z=(rz*sqrt(max(.05,1-((x-cx)/rx)**2))+.066+.107*pow(sin(u*PI),.51)+.09*sin(v*PI)-.06*v**6)*side;
       return [x,y,z,.56+.42*sin(PI*(.04+.9*u))]
     },white,side<0)
   }
   ell(.85,1.54,side*.972,.323,.302,.085,deep,0,-side*.786);
   panel(48,10,(u,v)=>{
     const a=tau*u,r=.23+.23*v;
     return [.85+.689*r*cos(a),1.54+r*sin(a),side*(.984-.695*r*cos(a)+.146*sin(PI*v)),.38+.62*ease(3*v)]
   },grey,side<0)
 }
 // Swept central breast with paired flutes folding back under the chin.
 for(let j=-2;j<=2;j++){
   const side=j*.17;
   line([[1.23,1.96,side*.68],[1.245,2.92,side],[1.36,3.74,side*1.29],[1.72,4.32,side*1.5],[1.86,4.47,side*1.31]],t=>(.146+.06*t)*ease((1-t)*11),j===0?milk:white)
 }
 ell(1.19,3.02,0,.22,1.135,.592,white);
 ell(1.45,3.91,0,.26,.652,.656,white,-.55);
 // Skull, rear fall, three tiers of deeply separated carved locks.
 const skull=[ [4.0,-.13,1.18,1.04],[5.1,-.04,1.19,1.21],[6.25,.02,1.07,1.23],[6.9,.04,1.25,1.26],[7.52,.07,1.33,1.21],[7.98,.03,1.24,1.13],[8.3,-.02,1.06,.94],[8.49,-.01,.67,.66],[8.6,0,.01,.01] ];
 function hair(a,y,d=0,shade=1){
   const [x,b,c]=section(skull,y);
   return [x+(b+d)*cos(a),y,(c+d)*sin(a),shade]
 }
 panel(80,52,(u,v)=>hair(u*tau,4+4.6*v,0,.86),white);
 for(const side of [-1,1]){
   for(let j=0;j<10;j++){
     panel(12,32,(u,v)=>{
       const q=j+u,lo=j<3?3.64+.162*q:j<6?4.42+.05*q:j<8?4.7+.16*(q-6):5.65+.1*(q-8);
       const y=mix(lo,8.585,v);
       const hang=1-ease((y-4.23)/3.16);
       const a=side*(.73+q*(PI-.73)/10-hang*.67*max(0,1-q/4));
       const edge=pow(max(.0001,sin(PI*u)),.38);
       const d=(.06+.157*edge+.24*(1-v)**6+.2*hang)*(1-ease((y-7.25)/1.35));
       return hair(a,y,d*ease(v*33)+.022,(.65+.35*edge)*(.56+.44*ease(v*18)))
     },white,side<0)
   }
   for(let j=0;j<5;j++){
     panel(12,23,(u,v)=>{
       const q=j+u,a=side*(1.83+q*(PI-1.83)/5);
       const y=mix(3.16+.14*sin(1.6*q),6.38,v),s=pow(sin(PI*u),.5);
       return fish(a,y,(.125+.132*s+.335*(1-v)**5)*ease(v*26),.62+.34*s)
     },white,side<0)
   }
 }
 // Snout, lower jaw, open throat, fangs and carved details.
 ell(1.20,6.42,0,.34,.53,.684,dark);
 ell(1.30,6.08,0,.70,.36,.64,white,-.09);
 ell(1.69,6.18,0,.365,.168,.54,milk,.12);
 ell(1.69,6.297,0,.306,.075,.446,deep);
 ell(1.39,7.26,0,.40,.64,.45,white,.45);
 for(const side of [-1,1]){
   const p=(x,y,z)=>[x,y,side*z];
   ell(...p(1.313,7.066,.55),.54,.565,.503,white,.23,side*.25);
   ell(...p(1.725,6.982,.345),.56,.393,.448,milk,-.03,side*.22);
   for(let j=0;j<3;j++){
     const y=7.13-j*.101;
     line([p(1.61,y+.05,.99),p(1.787,y,.874),p(1.974,y-.013,.788),p(2.08,y-.036,.696)],t=>.013*sin(t*PI),deep)
   }
   ell(...p(1.26,7.67,.662),.173,.159,.257,deep,.09,side*.57);
   ell(...p(1.307,7.65,.69),.135,.121,.184,milk,0,side*.58);
   ell(...p(1.413,7.641,.751),.066,.077,.073,dark,0,side*.55);
   ell(...p(1.466,7.686,.77),.017,.016,.018,milk);
   line([p(1.43,7.59,.29),p(1.43,7.797,.522),p(1.274,7.9,.80),p(.95,7.86,1.04),p(.76,7.78,1.12)],t=>.119*pow(sin(PI*t),.45),milk);
   line([p(1.45,7.58,.43),p(1.335,7.48,.711),p(1.053,7.59,1.02)],t=>.076*sin(t*PI),white);
   // Pointed ear folds with a darker inset.
   panel(28,14,(u,v)=>{
     const a=tau*u,k=1-v**1.5;
     return [.46+.32*cos(a)*k-.33*v,7.77+.617*v,side*(1.12+.29*sin(a)*k-.11*v),.9+.1*cos(a)]
   },white,side<0);
   ell(...p(.454,8.03,1.272),.15,.231,.045,grey,.42,-side*.44);
   line([p(1.93,6.85,.412),p(1.88,6.63,.44),p(1.829,6.474,.439)],t=>.104*(1-.99*t),milk);
   line([p(1.81,6.204,.394),p(1.865,6.443,.39)],t=>.075*(1-.994*t),milk)
 }
 ell(1.963,7.282,0,.333,.231,.453,white,-.17);
 for(const b of [-1,1])ell(2.203,7.276,b*.213,.081,.083,.118,deep,.32,b*.67);
 line([[2.238,7.157,0],[2.205,6.89,0],[2.123,6.78,0]],.016,deep);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox();
 return g
}
// Concentric courses of glazed tiles on the undulating oblong plinth.
function mosaic(){
 const pos=[],idx=[],cols=[],uv=[];
 const bands=[0x223d70,0x5a90ab,0xb9d0c3,0x285181,0x497b96,0x8bb4b6,0x31437c,0x415688];
 const steps=136;
 for(let j=0;j<57;j++){
   const k=j/56,a=k*PI*.5,r=cos(a);
   for(let i=0;i<=steps;i++){
     const t=i/steps*tau,x=3.625*r*cos(t),z=2.26*r*sin(t);
     const swell=(.28*cos(1.68*x+.63)+.094*sin(2.37*x-.7))*r;
     const h=.01+sin(a)*(1.14-swell)+.012*sin(k*PI*16);
     pos.push(x,h,z);uv.push(i,j);
     const c=C(bands[min(7,Math.floor(j/7))]).multiplyScalar(.87+.115*cos(2*t+3*k));
     cols.push(c.r,c.g,c.b);
     const q=pos.length/3-1,b=q-steps-1;
     if(j&&i)idx.push(b-1,q,b,q-1,q,b-1)
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 tile;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntile=uv;');
   s.fragmentShader='varying vec2 tile;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 mask=tile*vec2(1.18,.33),px=fwidth(mask);
   vec2 joint=smoothstep(vec2(.405)-px*.4,vec2(.46)+px*.42,abs(fract(mask)-.5));
   float mt=fract(sin(dot(floor(mask),vec2(1.989,7.92)))*3333.);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.78+.38*mt),vec3(.31),max(joint.x,joint.y)*.47);`)
 };
 return new T.Mesh(g,m)
}
// The jet follows a parabola. As the flow breaks apart, its droplets acquire
// independent radii, velocities and a wider fan near the water.
export const jetLength=13.58, lip=2.02;
export function jet(t){
 const y=park[1]+crest+6.415;
 return V(lip+jetLength*t,y*(1-t*t)-1.1*t*(1-t),0)
}
function fountain(){
 const root=new T.Group(),clock={value:0},light={value:1};
 let seed=912;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pos=[],attr=[];
 for(let i=0;i<9700;i++){
   const t=rand(),x=(rand()-.5)+(rand()-.5),z=(rand()-.5)+(rand()-.5);
   pos.push(t,x,z);attr.push(rand(),rand(),rand())
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('seeds',new T.Float32BufferAttribute(attr,3));
 const m=new T.ShaderMaterial({
   uniforms:{clock,light},transparent:true,depthWrite:false,
   vertexShader:`attribute vec3 seeds;uniform float clock;varying float alpha;
    void main(){
      float t=fract(position.x+clock*(.645+.044*seeds.x));
      float spread=.107+(.39+1.3*seeds.x*seeds.x)*t*t;
      float d=3.0*t+seeds.y*6.28;
      vec3 p=vec3(2.02+13.58*t,10.305*(1.-t*t)-1.1*t*(1.-t),0.);
      p.yz+=spread*(position.yz+.137*vec2(sin(d+clock*3.),cos(d)));
      if(seeds.z>.79){
        float a=seeds.x*6.283185;
        p=vec3(15.60,0.,0.)+vec3(cos(a)*1.75*t,1.68*t*(1.-t),sin(a)*t)*(.54+seeds.y);
        p.xz+=position.yz*1.13;
      }
      vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((10.+23.*seeds.y)*projectionMatrix[1][1]/max(1.,-v.z),1.05,9.);
      alpha=(.39+.36*seeds.y)*(1.-.67*t);
    }`,
   fragmentShader:`uniform float light;varying float alpha;
    void main(){
      float mask=1.-smoothstep(.095,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(vec3(.81,.899,1.)*(.39+light*.86),alpha*mask);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 const spray=new T.Points(g,m);spray.frustumCulled=false;root.add(spray);
 const path=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>jet(.55*i/32)));
 const core=new T.Mesh(new T.TubeGeometry(path,52,.069,10,false),new T.MeshStandardMaterial({
   color:0xdbf5ff,emissive:0x61747b,roughness:.18,transparent:true,opacity:.46,depthWrite:false
 }));
 root.add(core);
 const impact=new T.Mesh(new T.PlaneGeometry(6.4,4.5),new T.ShaderMaterial({
   uniforms:{clock,light},transparent:true,depthWrite:false,
   vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform float clock,light;
   void main(){
    float k=length(p);k+=.016*sin(p.x*37.+sin(p.y*76.)+clock*4.);
    float r=.5+.5*cos(35.*k-clock*6.);
    gl_FragColor=vec4(vec3(.61,.71,.75)*(.45+light),(.27*pow(r,4.)+.41*exp(-8.*k*k))*(1.-smoothstep(.25,1.,k)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 impact.rotation.x=-PI/2;impact.position.set(lip+jetLength,.078,0);root.add(impact);
 root.name='Merlion | fountain and splash';
 return {root,clock,light}
}
export function installMerlion(scene){
 const g=new T.Group();g.name='Merlion Park | fountain sculpture';
 g.position.set(park[0],0,park[2]);g.rotation.y=.1068;scene.add(g);
 const stone=new T.Mesh(buildStone(),new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}));
 stone.name='Merlion | carved figure';stone.position.y=park[1]+crest;
 const waves=mosaic();waves.position.y=park[1];waves.name='Merlion | tiled wave crest';
 g.add(stone,waves);
 for(const p of [stone,waves])p.castShadow=p.receiveShadow=true;
 const f=fountain();g.add(f.root);
 // Approximate the warm floodlight grazing the white scales from below.
 stone.material.onBeforeCompile=s=>{
   s.vertexShader='varying float uplight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     uplight=(.5+.5*max(0.,-normal.y))*(1.6-.8*smoothstep(1.,7.7,position.y));`);
   s.fragmentShader='varying float uplight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance*=uplight*diffuseColor.rgb;`)
 };
 stone.material.emissive.set(0xffcc83);waves.material.emissive.set(0x4a6881);
 return function updateMerlion(seconds,day,night,camera){
   const near=!camera||camera.position.distanceToSquared(g.position)<950*950;
   f.root.visible=near;f.clock.value=seconds;f.light.value=day;
   stone.material.emissiveIntensity=night*.74;
   waves.material.emissiveIntensity=night*.27
 }
}
