// Local lighting for the Grande's fixed joinery. One texel represents 1/64 m.
// Group the two deck plans in a single texture. R/B carry diffuse pools and
// G/A the smaller luminous apertures reflected in polished surfaces.
import * as T from 'three';

const width=512,height=2048;
export function cabinLight({m}){
 if(m.cabin)return m.cabin;
 const field=new Uint8Array(width*height*4);
 const atlas=new T.DataTexture(field,width,height);
 atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter;
 atlas.generateMipmaps=true;atlas.needsUpdate=true;
 const night=m.cabinNight={value:0};
 function stamp(x,y,z,channel,radius,amount,sx=0,sz=0){
   const u=x*64+256,v=(z+(y<2.3?29:11))*64;
   const dx=sx*32,dz=sz*32,r=radius*64;
   for(let j=Math.max(0,Math.floor(v-dz-r));j<Math.min(height,v+dz+r);j++){
     for(let i=Math.max(0,Math.floor(u-dx-r));i<Math.min(width,u+dx+r);i++){
       const a=Math.max(0,Math.abs(i+.5-u)-dx),b=Math.max(0,Math.abs(j+.5-v)-dz);
       const f=Math.max(0,1-(a*a+b*b)/(r*r));
       const k=(j*width+i)*4+channel;
       field[k]=Math.min(255,field[k]+Math.round(255*amount*f*f*f));
     }
   }
 }
 function down(x,y,z,r=.046,power=.72,sx=0,sz=0){
   stamp(x,y,z,0,1.41,power,sx,sz);
   stamp(x,y,z,1,r*2.4,1,sx,sz)
 }
 function lamp(x,y,z,r=.103,sx=0,sz=0){
   stamp(x,y,z,2,.815,1,sx,sz);
   stamp(x,y,z,3,r*2.1,1,sx,sz)
 }
 function finish(src,roughness=src.roughness){
   const mat=src.clone();mat.roughness=roughness;
   mat.userData.cabin=true;
   mat.customProgramCacheKey=()=> 'grande-cabin-v1';
   mat.onBeforeCompile=shader=>{
     shader.uniforms.cabinNight=night;
     shader.uniforms.cabinLights={value:atlas};
     shader.vertexShader=localVertex+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       cabinP=position; cabinN=normal;
       cabinEye=-modelViewMatrix[3].xyz*mat3(modelViewMatrix);
     `);
     shader.fragmentShader=localVertex+lighting+shader.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight=cabinShade(outgoingLight,diffuseColor.rgb,roughnessFactor);
       #include <opaque_fragment>
     `);
   };
   return mat
 }
 const finishes={
   chrome:finish(m.chrome,.16),glass:finish(m.glass,.19),tint:finish(m.tint,.24),steel:finish(m.hull,.31),
   oak:finish(m.oak,.385),walnut:finish(m.walnut,.325),lacquer:finish(m.lacquer,.18),
   marble:finish(m.marble,.21),carpet:finish(m.carpet),ivory:finish(m.ivory,.55),
   leather:finish(m.leather,.57),sand:finish(m.sand),porcelain:finish(m.ivory,.24)
 };
 // Interior hardware has no direct view of the ocean. Its highlights
 // are local to the joinery, ceiling fixtures and openings above.
 finishes.chrome.metalness=.69;
 finishes.glass.opacity=.15;
 return m.cabin={down,lamp,...finishes}
}

// Positions are in the merged mesh's frame. Both incidence and the reflected
// window/ceiling intersections therefore follow the moving, pitching hull.
const localVertex='varying vec3 cabinP,cabinEye,cabinN;\n';
const lighting=`
 uniform sampler2D cabinLights;
 uniform float cabinNight;
 vec4 cabinSample(vec2 at,float deck,float blur){
   vec2 uv=(at+vec2(4.,11.+18.*deck))/vec2(8.,32.);
   return textureLod(cabinLights,uv,blur);
 }
 vec3 cabinShade(vec3 light,vec3 albedo,float rough){
   vec3 p=cabinP;
   if(p.y>4.74||p.z>6.97)return light;
   float deck=1.-step(2.3,p.y),floorY=2.4*(1.-deck),top=mix(4.625,2.20,deck);
   bool guest=deck>.5,owner=!guest&&p.z< -5.1;
   bool galley=!guest&&p.x<-.68&&p.z<-.23&&!owner;
   float lampY=floorY+(galley?1.45:.91);
   vec3 n=normalize(cabinN),eye=normalize(cabinEye-p);
   float h=p.y-floorY;
   vec4 field=cabinSample(p.xz,deck,1.);
   float pool=field.r*(.53+.47*n.y)*(.78+.22*h);
   float sideLight=field.b/(1.+6.*(p.y-lampY)*(p.y-lampY));
   vec3 warm=vec3(1.,.725,.452);
   // Cushion seams, skirtings and ceiling returns retain a contact shadow.
   float edge=exp(-10.*max(0.,min(h,top-p.y)));
   light*=1.-.29*edge*(1.-abs(n.y));
   light+=albedo*warm*((.21+.19*cabinNight)*pool+(.52+.27*cabinNight)*sideLight+.049*cabinNight);
   if(rough>.5)return light;

   // Bound the ray by the room's bulkheads before looking up a fixture.
   vec3 ray=reflect(-eye,n);
   float side=guest?2.77:(owner?2.23:2.12);
   vec2 x=vec2(-side,side),z=vec2(-.22,6.95);
   if(guest){
     if(p.x<0.)x.y=0.;else x.x=0.;
     z=p.z< -4.38?vec2(-6.46,-4.38):(p.z< -2.2?vec2(-4.38,-2.2):vec2(-2.2,2.36));
   }else if(owner)z=p.z< -8.36?vec2(-10.5,-8.36):vec2(-8.36,-5.1);
   else if(p.z<-.22){
     z=vec2(-5.1,-.22);
     if(galley)x.y=-.68;else x.x=.68;
   }
   float dx=abs((ray.x<0.?x.x:x.y)-p.x)/max(.001,abs(ray.x));
   float dz=abs((ray.z<0.?z.x:z.y)-p.z)/max(.001,abs(ray.z));
   float wall=min(dx,dz);
   float blur=clamp((rough-.16)*12.,.25,3.7);
   float ceiling=abs(top-p.y)/max(.01,ray.y);
   float t=(lampY-p.y)/(abs(ray.y)<.001?.001:ray.y);
   float shine=0.;
   if(ray.y>0.&&ceiling<wall){
     shine=cabinSample(p.xz+ray.xz*ceiling,deck,blur).g;
   }
   if(t>0.&&t<wall)shine+=cabinSample(p.xz+ray.xz*t,deck,blur).a;
   vec3 hit=p+ray*wall;
   float pane=0.;
   if(dx<dz&&abs(hit.x)>side-.1&&!(owner&&p.z< -8.36)){
     float w=guest?max(.95-abs(hit.z-.183),.59-abs(hit.z+5.401)):
       (owner?1.24-abs(hit.z+6.71):min(min(hit.z,6.78-hit.z),abs(hit.z-3.43)-.22));
     float aperture=guest?.54:.826;
     float inset=min(w,aperture-abs(hit.y-floorY-1.244));
     pane=smoothstep(-.08,.13,inset);
     if(!guest&&!owner){
       float frame=min(abs(hit.z-1.62),abs(hit.z-5.24));
       pane*=.74*(.28+.72*smoothstep(.009,.058,frame));
       pane*=.63+.37*smoothstep(.03,.38,ray.y);
     }
     if(guest||owner)pane*=.76+.16*cos(141.*hit.y)*(1.-smoothstep(.22,.36,rough));
   }
   float fresnel=pow(1.-clamp(abs(dot(n,eye)),0.,1.),4.);
   float gloss=(1.-smoothstep(.20,.51,rough))*(.052+.245*fresnel);
   vec3 sky=mix(vec3(1.22,1.53,1.87),vec3(.043,.092,.17),cabinNight);
   return light+gloss*(sky*pane+warm*shine*(2.25+1.1*cabinNight));
 }
`;

// A flat mirror of static fittings only. Draw copies of the nearby furniture
// behind the pane in the ordinary opaque pass. Their projected X/Y and W stay
// exact. Compress only Z so the bulkhead behind the glass cannot hide them.
export function cabinMirror({m,root,mesh},start,centre,width,height,room,gap=0){
 const [,cy,z]=centre,[left,right,front]=room;
 const vertices=[],colours=[],p=new T.Vector3(),n=new T.Vector3(),matrix=new T.Matrix3();
 for(const item of root.children.slice(start)){
   const mat=item.material,{x,y,z:q}=item.position;
   if(!item.isMesh||item.userData.dynamic||mat.transparent||
      x<left||x>right||y<cy-1.64||y>cy+1.09||q<front||q>z-.03)continue;
   item.updateMatrix();matrix.getNormalMatrix(item.matrix);
   const {index,attributes:{position,normal}}=item.geometry;
   const {r,g,b}=mat.color;
   for(let i=0;i<(index||position).count;i++){
     const j=index?index.getX(i):i;
     p.fromBufferAttribute(position,j).applyMatrix4(item.matrix);
     n.fromBufferAttribute(normal,j).applyNormalMatrix(matrix);
     const f=mat===m.light?3.1:(mat.map ? .33 : .45)*(.83+.29*n.y+.12*n.x+.13*n.z);
     vertices.push(p.x,p.y,2*z-p.z);colours.push(r*f,g*f,b*f)
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.userData.cabin=true;
 mat.customProgramCacheKey=()=> 'grande-mirror-v1';
 mat.onBeforeCompile=shader=>{
   shader.uniforms.cabinNight=m.cabinNight;
   shader.uniforms.pane={value:new T.Vector3(...centre)};
   shader.uniforms.trim={value:new T.Vector3(width/2,height/2,gap)};
   const vary='uniform vec3 pane, trim;varying vec3 toGlass, behind;\n';
   shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     toGlass=pane+modelViewMatrix[3].xyz*mat3(modelViewMatrix);
     behind=position-pane;
     if(toGlass.z<.025||toGlass.z>6.)gl_Position=vec4(0.,0.,2.,1.);
     else gl_Position.z+=projectionMatrix[3].z*.997*behind.z/toGlass.z;
   `);
   shader.fragmentShader=vary+'uniform float cabinNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 hit=(behind.xy*toGlass.z-toGlass.xy*behind.z)/max(.001,toGlass.z+behind.z);
     if(behind.z<=0.||any(greaterThan(abs(hit),trim.xy))||abs(hit.x)<trim.z)discard;
     outgoingLight=vec3(.019,.025,.032)+outgoingLight*mix(vec3(.91,.96,1.),vec3(.46,.34,.27),cabinNight);
     #include <opaque_fragment>
   `);
 };
 const reflection=mesh(mat,geo);
 reflection.name='Cabin mirror';reflection.userData.dynamic=true;
}
