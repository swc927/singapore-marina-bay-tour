// SkyPark along a local axis 23.4 degrees east of north.
// Cross sections refit the mapped outline 116800998 and taper at the bow.
import * as T from 'three';

const V=(x,y,z)=>new T.Vector3(x,y,z),mix=T.MathUtils.lerp;
const stations=[
  [-7,4,4.1],[-6,-2,14],[-5,-5,19],[0,-13,20],[5,-18,22],[29,-11,28],
  [69,-3,36],[96,2,40],[138,5,44],[172,6,45],[210,5,44],[247,1,40],
  [276,-3,34],[299,-5,27],[307,-6,25],[315,-7,20],[321,-7,17],
  [325,-6,14],[329,-4,11],[331,-3,9],[332,-1,7],[333,2.9,3.1]
];
function limits(s){
  const i=stations.findIndex((row,k)=>k>0&&row[0]>=s);
  const a=stations[i-1],b=stations[i],t=(s-a[0])/(b[0]-a[0]);
  return [mix(a[1],b[1],t),mix(a[2],b[2],t)]
}
function loc(s,d,h){
  // Recentre the deck over the three cores. The mapped outline is
  // displaced east relative to the tower controls in oblique imagery.
  d-=10.8;
  return V(-5+.397*s+.918*d,h,177-.918*s+.397*d)
}
const deck=(s,w,h)=>loc(s,mix(...limits(s),w),h);
const rim=(s,w,h)=>loc(s,limits(s)[0]+w,h);
function belly(s,k){
  const [a,b]=limits(s),ratio=Math.min(1,Math.sqrt((b-a)/36));
  const angle=Math.PI*k;
  return loc(s,mix(a,b,(1-Math.cos(angle))*.5),199.98-8.85*ratio*Math.pow(Math.sin(angle),.78))
}
export function skyPark(batch,photos,{light,ceramic,lantern,glazing,dark,trim,random,nightMap,resources}){
  const {mat,quad,cuboid,beam}=batch;
  const palladium=light(mat('SkyPark | aluminium shell',0xacaeb0,{roughness:.56,metalness:.32,emissiveMap:nightMap},true),0xffffff,1.75);
  // Dusk soffit from the visible rim to the last unobscured strip on 06.
  const strip=[[-7,923,55,62],[13,880,44,56],[69,804,71,79],[123,752,89,97],
    [184,678,106,116],[222,627,116,124],[280,555,126,133],[319,511,134,142],[333,498,136,138]];
  function uv(s,k){
    const i=strip.findIndex((v,j)=>j>0&&v[0]>=s),a=strip[i-1],b=strip[i];
    const x=(s-a[0])/(b[0]-a[0]),u=mix(a[1],b[1],x),v=mix(mix(a[2],b[2],x),mix(a[3],b[3],x),k);
    return photos.MBSnight?[(u-465)/473,1-(v-24)/324]:[u/1280,1-v/703]
  }
  const joints=light(mat('SkyPark | triangular seams',0x6c7677,{roughness:.6},false,false),0x88629a,.06);
  const scan=(key,color=false,repeat=null)=>{
    const t=resources[key+'_1k.jpg']?.clone();
    if(!t)return null;
    t.anisotropy=4;
    t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
    if(repeat){
      t.wrapS=t.wrapT=T.RepeatWrapping;
      t.repeat.set(...repeat)
    }
    t.needsUpdate=true;return t
  };
  const paving=scan('grey_tiles_diff',true,[85,10]);
  const cap=mat('SkyPark | terrace',paving?0xe4dfd4:0xaea99c,{roughness:.72,map:paving,
    normalMap:scan('grey_tiles_nor_gl',false,[85,10]),normalScale:new T.Vector2(.47,.47)},true);
  const pavingUV=(s,k)=>[(s+7)/340,k];
  const hedge=mat('SkyPark | planted beds',0x789454,{map:scan('fern_02_diff',true),
    alphaMap:scan('fern_02_alpha'),alphaTest:.38,roughness:.85,metalness:0},false,false);
  const glass=mat('SkyPark | glass safety screen',0x91acb4,{roughness:.17,metalness:.48,opacity:.49,transparent:true,depthWrite:false},true,false);
  const pool=light(mat('SkyPark | infinity pool',0xa0ffff,{map:photos['51'],roughness:.09,metalness:.39,envMapIntensity:1.25},true),0x18bfc3,.21);
  const uv51=(x,y)=>[x/1280,1-y/719];
  const leaves=mat('SkyPark | palms and foliage',0x74823f,{roughness:.85,metalness:0},false,false);
  const shade=mat('SkyPark | canopy',0x9e302b,{roughness:.73},false,false);
  const soffit=mat('SkyPark | dark soffit trim',0x494a4d,{roughness:.53,metalness:.37},false,false);
  const solar=mat('SkyPark | roof arrays',0xffffff,{map:photos['51'],roughness:.46,metalness:.21});
  const cuts=[-7];
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1][0],b=stations[i][0],n=Math.ceil((b-a)/3.82);
    for(let j=1;j<=n;j++)cuts.push(mix(a,b,j/n))
  }
  const n=16;
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i];
    // The triangular movement joints follow the triangulated soffit.
    for(let j=0;j<n;j++){
      const l=j/n,r=(j+1)/n;
      const A=belly(a,l),B=belly(b,l),C=belly(b,r),D=belly(a,r);
      const tint=.8+.14*random()+.17*Math.cos(l*6.28);
      quad(palladium,A,B,C,D,tint,null,[uv(a,l),uv(b,l),uv(b,r),uv(a,r)]);
      const bias=V(0,-.028,0),pa=A.clone().add(bias),pb=B.clone().add(bias),pc=C.clone().add(bias),pd=D.clone().add(bias);
      // Shallow strips rather than tubing give the grooves at grazing angles.
      const join=(p,q,d,v)=>{
        quad(joints,p,q,q.clone().lerp(v,.017),p.clone().lerp(d,.017));
      };
      join(pa,pb,pd,pc);join(pa,pd,pb,pc);
      quad(joints,pa,pc.clone().lerp(pb,.017),pc,pa.clone().lerp(pd,.017))
    }
    const h=201.4;
    quad(cap,deck(a,0,h),deck(b,0,h),deck(b,1,h),deck(a,1,h),1,
      [pavingUV(a,0),pavingUV(b,0),pavingUV(b,1),pavingUV(a,1)]);
    for(const k of [0,1]){
      const p=(s,y)=>deck(s,k,y);
      quad(ceramic,p(a,199.98),p(b,199.98),p(b,h),p(a,h),.88);
      quad(glass,p(a,h),p(b,h),p(b,h+1.41),p(a,h+1.41));
      beam(trim,p(a,h+1.41),p(b,h+1.41),.056);
      beam(trim,p(a,200),p(a,h+1.41),.053);
      beam(ledAt(a,k),p(a,200.48),p(b,200.48),.06);
      beam(trim,p(a,200.87),p(b,200.87),.055)
    }
  }
  function ledAt(s,k){return k===0&&s>295?lantern:trim}
  // The infinity pool is split at the two joints. Its eastern edge follows
  // the planted strip facing the low rectangular roof in photographs 49/51.
  for(let i=0;i<3;i++){
    const start=69+50*i;
    for(let z=0;z<10;z++){
      const a=start+z*5,b=a+4.995;
      cuboid(ceramic,rim,a,b,1.16,11.0,201.4,201.93,.81);
      const water=(s,k)=>uv51(mix(592,661,s)+k*6,mix(355,333,s)+k*11);
      quad(pool,rim(a,1.39,201.94),rim(b,1.39,201.94),rim(b,10.8,201.94),rim(a,10.8,201.94),1.17,
        [water(z/10,0),water((z+1)/10,0),water((z+1)/10,1),water(z/10,1)]);
      beam(lantern,rim(a,1.15,201.78),rim(b,1.15,201.78),.065);
      if(!z)cuboid(dark,rim,a,a+.43,1.15,11,201.94,201.965);
      for(const q of [.3,2.7]){
        cuboid(trim,rim,a+q,a+q+1.05,11.1,13.4,201.45,201.72);
        cuboid(ceramic,rim,a+q,a+q+1.05,12.85,13.4,201.72,202.02,.82)
      }
    }
  }
  // Tower lift overruns, the central restaurant roof and its panel banks.
  for(const [a,b,l,r,h] of [[8,57,.16,.83,205.9],[116,198,.57,.91,205.4],[247,291,.14,.77,206.55]]){
    for(let s=a;s<b;s+=5){
      const t=Math.min(s+5,b);
      cuboid(glazing,deck,s,t,l,r,201.41,h);
      cuboid(ceramic,deck,s,t,l-.032,r+.025,h,h+.52,.93);
      for(const k of [l-.003,r+.003]){
        beam(trim,deck(s,k,201.4),deck(s,k,h),.12);
        beam(lantern,deck(s,k,h-.18),deck(t,k,h-.18),.108)
      }
      if(a===116){
        // The rooftop array is resolved in 51. Sample the narrowing strip in
        // its own perspective, split at each change of deck tangent.
        const uv=(x,k)=>{
          const u=(x-a)/(b-a),v=u/(.8+.2*u);
          return uv51(mix(691,942,v)+k*mix(31,83,v),mix(387,247,v)+k*mix(44,24,v))
        };
        const p=(x,k)=>deck(x,mix(l,r,k),h+.58);
        quad(solar,p(s,0),p(t,0),p(t,1),p(s,1),1,[uv(s,0),uv(t,0),uv(t,1),uv(s,1)])
      }
    }
    // Rear/front clerestories and exposed framing around each roof edge.
    for(const e of [a-.03,b+.03]){
      for(let i=0;i<=14;i++)beam(trim,deck(e,mix(l,r,i/14),201.41),deck(e,mix(l,r,i/14),h),.063);
      for(const k of [201.57,h-1.12,h-.1])beam(trim,deck(e,l,k),deck(e,r,k),.052);
      beam(lantern,deck(e,l,h-.2),deck(e,r,h-.2),.082);
      beam(soffit,deck(e,l,h+.08),deck(e,r,h+.08),.15)
    }
    if(a!==116){
      const u=a===8?34:253;
      cuboid(ceramic,deck,u,u+18,.29,.665,h+.52,h+9.35,.77);
      for(let i=0;i<6;i++){
        const y=h+.85+i*1.45;
        for(const v of [.288,.667])beam(trim,deck(u,v,y),deck(u+18,v,y),.046);
        for(const e of [u-.04,u+18.04])beam(trim,deck(e,.29,y),deck(e,.665,y),.039)
      }
      // Lift overrun roof patches. In 51 both caps have visible machinery
      // and the south cap has two groups of dark rectangular panels.
      const lid=(s,t,k,m,y,grid)=>{
        const p=(x,v)=>deck(x,v,y);
        quad(solar,p(s,k),p(t,k),p(t,m),p(s,m),1.1,grid.map(pair=>uv51(...pair)))
      };
      if(a===8){
        lid(u,u+18,.29,.665,h+9.4,[[321,372],[419,357],[448,401],[336,423]]);
        lid(a+5,u,.23,.78,h+.58,[[155,451],[315,416],[334,527],[177,566]])
      }else{
        lid(u,u+18,.29,.665,h+9.4,[[1048,112],[1085,92],[1125,107],[1088,129]]);
        lid(u+18,b-2,.19,.71,h+.58,[[1083,95],[1096,89],[1133,99],[1122,105]])
      }
    }
  }
  // A few faceted parasols at the photographed northern end.
  for(let i=0;i<9;i++){
    const o=deck(293+i*2.56,.32,203.95);
    beam(trim,o,o.clone().setY(201.4),.036);
    for(let j=0;j<6;j++){
      const p=(x,r,y)=>o.clone().add(V(Math.cos(x)*r,y,Math.sin(x)*r));
      const a=j*Math.PI/3,b=(j+1)*Math.PI/3;
      quad(shade,p(a,.08,.25),p(b,.08,.25),p(b,1.17,0),p(a,1.17,0))
    }
  }
  function palm(pt,h){
    const o=pt.clone().setY(pt.y+h);
    beam(trim,pt,o,.124,.59);
    for(let i=0;i<13;i++){
      const a=i*2.4,t=random(),d=V(Math.cos(a),0,Math.sin(a)),left=V(-d.z,0,d.x);
      let l=o.clone().addScaledVector(left,-.024),r=o.clone().addScaledVector(left,.024);
      for(let k=1;k<=4;k++){
        const u=k*.25,v=o.clone().addScaledVector(d,(1.1+1.8*t)*u);
        v.y+=u*(1.96-.6*t)-u*u*(1+1.55*t);
        const w=.24*Math.sin(Math.PI*u)+.012;
        const p=v.clone().addScaledVector(left,-w),q=v.clone().addScaledVector(left,w);
        quad(leaves,l,r,q,p,.54+.65*random());
        l=p;r=q
      }
    }
  }
  for(let s=68;s<220;s+=5.55)palm(rim(s,13.95,201.4),4.8+2.6*random());
  for(const [a,b] of [[46,110],[204,252],[269,292]]){
    for(let s=a;s<b;s+=3.15){
      const u=.51+.33*random();
      const x=Math.floor((s-a)/3.15);
      if(x%2===0)palm(deck(s+1.5,u,201.4),3+4.6*random());
      cuboid(ceramic,deck,s,s+3.1,u-.053,u+.053,201.45,202.06,.66);
      for(let i=0;i<4;i++){
        const o=deck(s+.4+(i%2)*1.43,u+(i<2?.029:-.029),202.02);
        const r=.7+1.4*random();
        for(let j=0;j<12;j++){
          const az=j*2.4;
          const dir=V(Math.cos(az),0,Math.sin(az)),left=V(-dir.z,0,dir.x);
          const p=(sx,u)=>o.clone().addScaledVector(dir,u*r*(.6+.28*(j%3))).addScaledVector(left,sx*r*.22)
            .addScaledVector(V(0,1,0),r*(u*2.36-u*u*(1.04+.35*(j%3))));
          const uv=(sx,u)=>[.163+sx*.083,.062+u*.83];
          for(const [a,b] of [[0,.51],[.51,1]])quad(hedge,p(-1,a),p(1,a),p(1,b),p(-1,b),1.16+random(),
            [uv(-1,a),uv(1,a),uv(1,b),uv(-1,b)])
        }
      }
    }
  }
}
