import * as T from 'three';

// The paired entrance and room images in SANCTUARY.md show two views,
// not the distance or direction between them. Place the room off the aisle.
const ash=0xc3945d,oak=0x9e6736,deep=0x402818,linen=0xf7ebd5,brass=0xc8924e;
const {PI,sin,cos}=Math;
export function moonGate(root,site,nearby){
 // The arch is an actual curved opening with a deep reveal, not a decal.
 const shape=new T.Shape(),radius=1.77,rise=1.27,angle=Math.asin(rise/radius);
 const foot=radius*cos(angle);
 shape.moveTo(-3.53,0);shape.lineTo(-foot,0);
 shape.absarc(0,rise,radius,PI+angle,-angle,true);
 shape.lineTo(3.53,0);shape.lineTo(3.53,4.55);shape.lineTo(-3.53,4.55);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:.16,curveSegments:54,bevelEnabled:false});
 // A continuous banded stone over the entire face. The turbulence is
 // deterministic so the veins stay fixed as the visitor moves.
 const n=512,texels=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=i/n,v=j/n,k=4*(j*n+i),t=u*PI*2;
   const grain=(Math.sin((i+391)*74.31+(j+73)*210.47)*41735.23)%1;
   const fold=v+.072*sin(t+v*5)+.033*cos(2*t-4*v)+.017*sin(5*t+v*6);
   const wave=fold+.003*sin(9*t+fold*19)+.004*sin(24*t+fold*51)+.0016*grain;
   const seam=Math.pow(.5+.5*cos(wave*39+1.5*sin(wave*72)),4);
   const dark=49*seam+29*Math.pow(.5+.5*sin(wave*256),8)+12*cos(wave*174)+13*grain;
   texels[k]=189-dark;texels[k+1]=201-dark;texels[k+2]=194-dark;texels[k+3]=255
 }
 const map=new T.DataTexture(texels,n,n);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;
 map.generateMipmaps=true;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.repeat.set(1/7.06,1/4.55);map.offset.x=.5;map.needsUpdate=true;
 const gate=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.35,emissive:0x40433b}));
 gate.name='Joyre · stone portal';
 gate.rotation.y=-site.dir*PI/2;
 gate.position.set(site.x+site.dir*.055,site.y,site.z);
 root.add(gate);nearby.push([gate,site.z,85])
}

export function sanctuary({name},kit){
 if(name!=='Joyre TCMedi Spa')return false;
 const {b,p,r,o,shade,block}=kit;
 const lamp=0xffe2ac;
 function base(x,z,w,d,h){
   block(x,0,z,w,d,h);shade(x,.008,z,w+.59,d+.48)
 }
 // Timber-lined reception, off-centre stone desk with taps, sample
 // bottles and a fine, suspended screen in two layers.
 b(3.45,.022,0,6.86,.011,9.79,0xdacbb5,'stone');
 b(3.48,4.462,0,6.89,.116,9.81,0xf4dcac);
 for(const side of [-1,1]){
   b(3.5,2.21,side*4.79,6.88,4.42,.11,ash,'timber');
   b(3.5,4.32,side*4.59,6.66,.055,.12,lamp,'lit')
 }
 b(6.71,2.2,0,.16,4.4,9.63,ash,'timber');
 for(let j=-7;j<=7;j++)b(6.614,2.21,j*.62,.016,4.4,.014,oak,'timber');
 b(6.49,3.94,0,.18,.45,9.45,oak,'timber');
 b(6.426,3.709,0,.073,.04,9.43,lamp,'lit');
 base(4.38,.67,1.05,3.29,1.1);
 b(4.38,.48,.67,1.03,.96,3.28,0xa6ada1,'stone');
 b(4.38,1,.67,1.093,.081,3.32,0xc9cbc1,'stone');
 b(3.85,.08,.67,.028,.071,3.287,brass,'metal');
 for(let j=0;j<3;j++)b(3.861,.512,-.28+j*.872,.014,.919,.009,0x686e63,'metal');
 for(let j=0;j<8;j++){
   const z=-.708+j*.214;
   p(4.14,1.138,z,.103,.188,.103,0x9c651a,'metal');
   p(4.14,1.139,z,.108,.113,.108,linen);
   p(4.14,1.269,z,.078,.082,.078,brass,'metal');
   b(4.085,1.154,z,.008,.018,.063,oak)
 }
 p(4.57,1.222,1.874,.041,.392,.041,brass,'metal');
 b(4.47,1.418,1.874,.231,.032,.038,brass,'metal');
 p(4.356,1.381,1.874,.036,.081,.036,brass,'metal');
 b(4.267,1.044,1.855,.58,.007,.495,0x6e766c,'metal');
 for(let j=0;j<=22;j++)b(4.793,2.712,-.88+j*.108,.024,3.353,.015,deep,'metal');
 for(let j=0;j<=31;j++)b(4.818,1.061+j*.106,.29,.023,.014,2.39,oak,'metal');
 for(const z of [-.66,.67,2.48,3.64]){
   p(4.077,4.39,z,.143,.04,.143,deep);
   p(4.077,4.36,z,.101,.036,.101,lamp,'lit')
 }
 // Partition with side access. The guest can walk around the bed.
 b(4.97,2.2,-1.32,3.47,4.4,.125,ash,'timber');
 block(4.97,0,-1.32,3.47,.125,4.4);
 b(4.35,.031,-3.068,4.7,.006,3.325,deep,'timber');
 b(6.49,2.035,-3.07,.124,4.07,3.34,0xe7ceae);
 b(4.26,3.47,-3.067,4.45,.174,3.369,0xf9e4c9);
 // Warm recessed ceiling disc with pinpoints.
 p(4.33,3.375,-3.16,2.12,.034,2.12,lamp,'lit');
 p(4.33,3.353,-3.16,2.035,.026,2.035,0xe9c795);
 for(let j=1;j<70;j++){
   const rad=.109*Math.sqrt(j);
   p(4.33+cos(j*2.4)*rad,3.338,-3.16+sin(j*2.4)*rad,.018,.012,.018,linen,'lit')
 }
 // Draped treatment couch, coverlet, headrest and metal foot rail.
 base(4.76,-3.05,1.002,2.28,.872);
 b(4.76,.197,-3.05,.931,.295,2.115,deep,'timber');
 r(4.76,.411,-3.05,.978,.381,2.181,0xb69777);
 r(4.76,.622,-3.05,1.024,.246,2.308,linen);
 r(4.76,.752,-2.183,.832,.132,.427,0xfff5e2);
 for(const s of [-1,1]){
   r(4.76+s*.493,.522,-3.236,.066,.41,1.884,linen);
   r(4.76+s*.52,.484,-3.011,.044,.543,.453,0xd8bc94)
 }
 r(4.76,.761,-3.011,1.073,.041,.458,0xd8bc94);
 for(let j=0;j<8;j++)b(4.218,.232,-3.2+j*.055,.011,.052,.008,0xe3c695);
 // Marble vanity, globe lamps, copper basin and gathered curtains.
 b(5.922,1.6,-1.501,.964,3.18,.2,0x999485,'stone');
 b(5.909,1.006,-1.626,.989,.14,.294,0xcfc3ae,'stone');
 block(5.92,0,-1.562,1,.42,3.1);
 for(const y of [1.593,1.917]){
   p(5.53,y,-1.645,.139,.093,.139,brass,'metal',0,0,PI/2);
   o(5.53,y,-1.736,.137,.137,.137,lamp,'lit')
 }
 base(2.31,-4.046,1.811,.981,.757);
 r(2.31,.386,-4.046,1.824,.685,.945,0xb15d3b,'metal');
 r(2.31,.722,-4.046,1.848,.071,.963,brass,'metal');
 r(2.31,.755,-4.046,1.721,.025,.84,0x8d4a2d,'metal');
 for(const x of [1.55,3.19])for(let i=0;i<8;i++){
   const u=x+(i-3.5)*.055;
   p(u,1.881,-3.403+sin(i*1.9)*.038,.078,2.999,.085,linen)
 }
 for(const x of [1.55,3.19])b(x,1.185,-3.374,.465,.092,.155,brass,'metal');
 for(const [d,c] of [[.878,deep],[.77,0x215d56],[.56,0x286b73],[.38,0x123638],[.194,linen]])
   p(2.163,1.994,-4.602-.099*d,d,.043,d,c,'metal',0,0,PI/2);
 return true
}
