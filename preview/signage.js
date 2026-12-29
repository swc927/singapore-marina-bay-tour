import * as T from 'three';
import marks from './lettering.json' with {type:'json'};

// One shared sheet for the district. A cell has a clear gutter on all sides.
// Coordinates refer to texel edges in the vertically flipped WebGL texture.
const W=3072,H=2048;
export function region({slot,w,h}){
 const x=slot%8*384+Math.floor((384-w)/2);
 const y=Math.floor(slot/8)*64+Math.floor((64-h)/2);
 return new T.Vector4(x/W,1-(y+h)/H,w/W,h/H)
}
let letters;
function sheet(){
 if(!letters){
   letters=typeof PHOTOS==='undefined'?new T.Texture():new T.TextureLoader().load(PHOTOS.lettering);
   letters.colorSpace=T.SRGBColorSpace;
   letters.anisotropy=4;
 }
 return letters
}
const vertexShader=`
 varying vec2 st;
 varying vec3 viewLocal;
 void main(){
   st=uv;
   // The shop planes are rigid and have no scale, including within the cutaway.
   viewLocal=(vec4(cameraPosition-modelMatrix[3].xyz,0.)*modelMatrix).xyz-position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fragmentShader=`
 uniform sampler2D sheet;
 uniform vec4 cell;
 uniform vec2 metres;
 uniform vec3 ink;
 uniform float late,porcelain,bright;
 varying vec2 st;
 varying vec3 viewLocal;
 vec4 glyph(vec2 uv){
   vec2 p=clamp(uv,vec2(0.),vec2(1.));
   vec4 t=texture2D(sheet,cell.xy+p*cell.zw);
   t.a*=step(0.,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
   return t;
 }
 void main(){
   vec2 uv=(st-.5)*(metres+.28)/metres+.5;
   vec2 m=1./metres;
   // March a shallow return behind the cut face. At grazing angles the
   // metal edge is visible only on the side facing the viewer.
   vec2 back=-.033*m*clamp(viewLocal.xy/max(.2,viewLocal.z),vec2(-3.),vec2(3.));
   vec4 logo=glyph(uv);
   float edge=0.;
   for(int i=1;i<=5;i++)edge=max(edge,glyph(uv+back*(float(i)/5.)).a);
   float halo=0.;
   for(int i=0;i<8;i++){
     float a=float(i)*2.39996;
     vec2 off=m*vec2(cos(a),sin(a))*(.016+.008*float(i));
     halo+=glyph(uv+back+off+vec2(-.009,.021)*m).a;
   }
   halo=smoothstep(0.,1.,halo*.125);
   float alpha=max(logo.a,max(edge,halo*(.35+.23*late)));
   if(alpha<.012)discard;
   vec3 warm=vec3(1.,.80,.55);
   vec3 colour=mix(vec3(.026,.013,.008),warm*1.8,bright);
   vec3 side=mix(vec3(.11,.072,.047),vec3(.47,.37,.235),bright);
   colour=mix(colour,side,edge/alpha);
   vec3 face=mix(ink,logo.rgb,porcelain);
   colour=mix(colour,face*(1.+.23*late+.18*bright),logo.a/alpha);
   gl_FragColor=vec4(colour,alpha);
   #include <colorspace_fragment>
 }`;

export function shopSign(root,night,nearby){
 return (name,x,y,z,yaw,tint,maxWidth=6.84,maxHeight)=>{
   const entry=marks[name],ratio=entry.w/entry.h;
   const h=Math.min(maxHeight??(ratio<3?.87:.75),maxWidth/ratio),w=h*ratio;
   const ink=new T.Color(tint);
   const material=new T.ShaderMaterial({
     uniforms:{sheet:{value:sheet()},cell:{value:region(entry)},metres:{value:new T.Vector2(w,h)},
       ink:{value:ink},late:night,porcelain:{value:+!!entry.colour},bright:{value:+(ink.g>.45)}},
     transparent:true,depthWrite:false,toneMapped:false,vertexShader,fragmentShader
   });
   const sign=new T.Mesh(new T.PlaneGeometry(w+.28,h+.28),material);
   sign.name='Storefront · '+name;
   sign.position.set(x,y,z);sign.rotation.y=yaw;
   root.add(sign);nearby.push([sign,z,71])
 }
}
