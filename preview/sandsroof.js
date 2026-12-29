// SkyPark along a local axis 23.4 degrees east of north.
// Cross sections refit the mapped outline 116800998 and taper at the bow.
import * as T from 'three';

const V=(x,y,z)=>new T.Vector3(x,y,z),mix=T.MathUtils.lerp;
const stations=[
  [-7,4,4.1],[-6,-2,14],[-5,-5,19],[0,-13,20],[5,-18,22],[29,-11,28],
  [69,-3,36],[96,2,40],[138,5,44.2],[172,6,46],[210,5,44.2],[247,1,40],
  [276,-3,34],[299,-5,27],[307,-6,25],[315,-7,20],[321,-7,17],
  [325,-6,14],[329,-4.3,11],[331,-2.85,9],[332,-1.35,7.2],
  [332.76,.88,5.1],[333,2.96,3.04]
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
// Arup Journal 1/2012 p.25 fig.5 and JFE's SCTT 34 p.5 figs.1–2.
// The truss section, deck build-up and visible fairing have different
// depths. The 10 m maximum box girder projects ABOVE the northern deck.
// Exterior interpolated from photos 02/53/55, not an exposed truss.
// Arup p.30 gives the observation deck as 191 m above grade.
const fascia=190.46, nose=333;
function shellDepth(s){
  const tail=Math.min(1,(s+7)/12);
  const bow=Math.max(0,(s-266.5)/66.5);
  return 6.71*Math.sqrt(1-(1-tail)**2)*Math.sqrt(1-bow**3)
}
function shellY(s,t){
  return fascia-shellDepth(s)*Math.pow(Math.max(0,4*t*(1-t)),.38)
}
function belly(s,k){
  const t=(1-Math.cos(Math.PI*k))*.5;
  return deck(s,t,shellY(s,t))
}
// Analytic surface for the bearings. The cladding itself is faceted.
export function soffitHeight(x,z){
  const r=.397**2+.918**2;
  const raw=(.397*(x+5)-.918*(z-177))/r;
  const s=T.MathUtils.clamp(raw,stations[0][0],nose);
  // Allow a fraction of a millimetre at float32 mesh boundaries.
  const eps=.0001;
  if(!Number.isFinite(raw)||Math.abs(s-raw)>eps)return null;
  const d=(.918*(x+5)+.397*(z-177))/r+10.8;
  const [a,b]=limits(s);
  if(d<a-eps||d>b+eps)return null;
  const t=Math.abs(d-a)<eps?0:Math.abs(d-b)<eps?1:(d-a)/(b-a);
  return shellY(s,t)
}
export function skyPark(batch,photos,{light,ceramic,lantern,glazing,dark,trim,random,nightMap,resources}){
  const {mat,quad,cuboid,beam}=batch;
  const palladium=light(mat('SkyPark | aluminium shell',0x9298a0,{roughness:.47,metalness:.43,emissiveMap:nightMap},true),0xffffff,1.75);
  // Dusk soffit from the visible rim to the last unobscured strip on 06.
  const strip=[[-7,923,55,62],[13,880,44,56],[69,804,71,79],[123,752,89,97],
    [184,678,106,116],[222,627,116,124],[280,555,126,133],[319,511,134,142],[333,498,136,138]];
  function uv(s,k){
    const i=strip.findIndex((v,j)=>j>0&&v[0]>=s),a=strip[i-1],b=strip[i];
    const x=(s-a[0])/(b[0]-a[0]),u=mix(a[1],b[1],x),v=mix(mix(a[2],b[2],x),mix(a[3],b[3],x),k);
    return photos.MBSnight?[(u-465)/473,1-(v-24)/324]:[u/1280,1-v/703]
  }
  const joints=light(mat('SkyPark | triangular seams',0x495053,{roughness:.78},false,false),0x88629a,.06);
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
  const paving=scan('grey_tiles_diff',true,[136,26]);
  const cap=mat('SkyPark | terrace',paving?0xe3f3ff:0xaea99c,{roughness:.72,map:paving,
    normalMap:scan('grey_tiles_nor_gl',false,[136,26]),normalScale:new T.Vector2(.47,.47)},true);
  // Fixed-metre projection avoids stretching tile joints into the bow.
  const pavingUV=(s,k)=>[(s+7)/340,(limits(s)[k]+18.5)/65];
  const hedge=mat('SkyPark | planted beds',0x799c65,{map:scan('fern_02_diff',true),
    alphaMap:scan('fern_02_alpha'),alphaTest:.38,roughness:.85,metalness:0},false,false);
  const glass=mat('SkyPark | glass safety screen',0x91acb4,{roughness:.17,metalness:.48,opacity:.49,transparent:true,depthWrite:false},true,false);
  const pool=light(mat('SkyPark | infinity pool',0xa0ffff,{map:photos['51'],roughness:.09,metalness:.39,envMapIntensity:1.25},true),0x18bfc3,.21);
  const uv51=(x,y)=>[x/1280,1-y/719];
  const leaves=mat('SkyPark | palms and foliage',0x597239,{roughness:.85,metalness:0},false,false);
  const shade=mat('SkyPark | canopy',0xd22f2c,{roughness:.73},false,true);
  const soffit=mat('SkyPark | dark soffit trim',0x494a4d,{roughness:.53,metalness:.37},false,false);
  const solar=mat('SkyPark | roof arrays',0xb0becd,{map:photos['51'],roughness:.46,metalness:.21});
  // Four interfaces between five independently supported plates. Each
  // bridge spans 51 m here (JFE Fig.1), with estimated longitudinal offsets.
  const breaks=[68,119,178,229];
  const bends=stations.map(row=>row[0]).concat(breaks).sort((a,b)=>a-b);
  const cuts=[bends[0]];
  for(let i=1;i<bends.length;i++){
    const a=bends[i-1],b=bends[i],count=Math.ceil((b-a)/2.46);
    for(let j=1;j<count;j++)cuts.push(mix(a,b,j/count));
    cuts.push(b)
  }
  // Arup p.66 gives both joint widths. The seam pattern and distribution
  // of the two sizes are inferred from photos 02, 53 and 55. Offset each
  // seam along its face normal so that it remains visible at the rim.
  function seam(a,b,normal,gap){
    const w=b.clone().sub(a).cross(normal).setLength(gap*.5);
    const p=a.clone().addScaledVector(normal,.013),q=b.clone().addScaledVector(normal,.013);
    quad(joints,p.clone().sub(w),q.clone().sub(w),q.add(w),p.add(w))
  }
  // Four triangular fields per cell, about 9,500 in total.
  const n=16;
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],joint=breaks.includes(a);
    const occlusion=Math.min(...[40,153,250].map(c=>Math.abs(c-a)));
    const dim=.61+.39*T.MathUtils.smoothstep(occlusion,19,37);
    for(let j=0;j<n;j++){
      const l=j/n,r=(j+1)/n;
      const A=belly(a,l),B=belly(b,l),C=belly(b,r),D=belly(a,r);
      // Darken the underside just over the recessed clerestories.
      const tint=(.78+.064*random()+.16*Math.cos((l+r)*Math.PI))*mix(dim,1,Math.abs(l+r-1)**4);
      quad(palladium,A,B,C,D,tint,null,[uv(a,l),uv(b,l),uv(b,r),uv(a,r)]);
      if(a>=332||b<=-6)continue; // smooth formed aluminium nose caps
      const normal=B.clone().sub(A).cross(D.clone().sub(A)).normalize();
      if(normal.y>0)normal.negate();
      seam(A,B,normal,.04);
      seam(A,D,normal,joint ? .10 : .04);
      if(joint)seam(A.clone().lerp(B,.4),D.clone().lerp(C,.4),normal,.10);
      seam(A,C,normal,.04);
      // Follow the facet split A-C so the second diagonal stays on the hull.
      const mid=A.clone().lerp(C,.5);
      seam(B,mid,normal,.04);seam(mid,D,normal,.04)
    }
    const h=191;
    quad(cap,deck(a,0,h),deck(b,0,h),deck(b,1,h),deck(a,1,h),1,
      [pavingUV(a,0),pavingUV(b,0),pavingUV(b,1),pavingUV(a,1)]);
    for(const k of [0,1]){
      const p=(s,y)=>deck(s,k,y);
      quad(soffit,p(a,fascia),p(b,fascia),p(b,190.64),p(a,190.64));
      quad(trim,p(a,190.64),p(b,190.64),p(b,h),p(a,h));
      quad(glass,p(a,h),p(b,h),p(b,h+1.41),p(a,h+1.41));
      beam(trim,p(a,h+1.41),p(b,h+1.41),.052);
      beam(trim,p(a,h),p(a,h+1.41),.042);
      beam(k===0&&a>295?lantern:trim,p(a,190.66),p(b,190.66),.05);
      if(a>291){
        // Observation deck posts and top wires, visible in 02 and 53.
        beam(dark,p(a,h+1.41),p(a,h+2.08),.046);
        for(const y of [h+1.73,h+2.04])beam(dark,p(a,y),p(b,y),.016)
      }
    }
  }
  for(const s of [-7,nose]){
    quad(trim,deck(s,0,fascia),deck(s,1,fascia),deck(s,1,191),deck(s,0,191));
    quad(glass,deck(s,0,191),deck(s,1,191),deck(s,1,192.41),deck(s,0,192.41))
  }
  // The infinity pool is split at the two joints. Its eastern edge follows
  // the planted strip facing the low rectangular roof in photographs 49/51.
  for(let i=0;i<3;i++){
    // Keep the overall 150 m pool enclosure but use the documented
    // 146 m infinity edge (Arup p.30) across the three sections.
    const start=69+50*i;
    for(let z=0;z<10;z++){
      const a=start+z*5,b=a+4.995;
      cuboid(ceramic,rim,a,b,1.16,11.0,191,191.53,.81);
      const water=(s,k)=>uv51(mix(592,661,s)+k*6,mix(355,333,s)+k*11);
      quad(pool,rim(a,1.39,191.54),rim(b,1.39,191.54),rim(b,10.8,191.54),rim(a,10.8,191.54),1.17,
        [water(z/10,0),water((z+1)/10,0),water((z+1)/10,1),water(z/10,1)]);
      const lipA=Math.max(71,a),lipB=Math.min(217,a+5);
      beam(lantern,rim(lipA,1.15,191.38),rim(lipB,1.15,191.38),.065);
      if(!z)cuboid(dark,rim,a,a+.43,1.15,11,191.54,191.565);
      for(const q of [.3,2.7]){
        cuboid(trim,rim,a+q,a+q+1.05,11.1,13.4,191.05,191.32);
        cuboid(ceramic,rim,a+q,a+q+1.05,12.85,13.4,191.32,191.62,.82)
      }
    }
  }
  // Tower lift overruns, the central restaurant roof and its panel banks.
  for(const [a,b,l,r,h] of [[8,57,.16,.83,195.5],[116,198,.57,.91,195],[247,291,.14,.77,196.15]]){
    for(let s=a;s<b;s+=5){
      const t=Math.min(s+5,b);
      cuboid(glazing,deck,s,t,l,r,191.01,h);
      cuboid(ceramic,deck,s,t,l-.032,r+.025,h,h+.52,.74);
      for(const k of [l-.003,r+.003]){
        for(let j=0;j<3;j++){
          const u=mix(s,t,j/3);
          beam(trim,deck(u,k,191),deck(u,k,h),j ? .039 : .084)
        }
        for(const y of [191.3,h-1.16,h+.07])
          beam(soffit,deck(s,k,y),deck(t,k,y),.071);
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
    // Rounded ends visible from above in 49 and 51. Extend each
    // outer pavilion into a bowed clerestory beneath a projecting cap.
    if(a!==116){
      const e=a===8?a:b,sign=a===8?-1:1;
      const arc=(u,y,extra=0)=>{
        const f=(2*u-1)**2;
        return deck(e+sign*((1-f)*3.55+extra),mix(l,r,u),y)
      };
      for(let i=0;i<14;i++){
        const u=i/14,v=(i+1)/14;
        quad(glazing,arc(u,191.01),arc(v,191.01),arc(v,h),arc(u,h),.8);
        beam(trim,arc(u,191.01,.035),arc(u,h,.035),.064);
        quad(soffit,arc(u,h,.95),arc(v,h,.95),arc(v,h+.25,.95),arc(u,h+.25,.95));
        quad(ceramic,arc(u,h+.25,.95),arc(v,h+.25,.95),arc(v,h+.52,.95),arc(u,h+.52,.95),.72);
        const lip=(k,y)=>deck(e,mix(l,r,k),y);
        for(const y of [h,h+.52])
          quad(ceramic,lip(u,y),lip(v,y),arc(v,y,.95),arc(u,y,.95),.8);
        for(const y of [191.3,h-1.16,h-.23])
          beam(y===h-.23?lantern:trim,arc(u,y,.05),arc(v,y,.05),.055)
      }
      for(const k of [0,1]){
        const nose=(y)=>arc(k,y,.95),end=(y)=>deck(e,mix(l,r,k),y);
        quad(ceramic,end(h),nose(h),nose(h+.52),end(h+.52))
      }
    }
    // Rear/front clerestories and exposed framing around each roof edge.
    for(const e of a===116?[a-.03,b+.03]:[a===8?b+.03:a-.03]){
      for(let i=0;i<=14;i++)beam(trim,deck(e,mix(l,r,i/14),191.01),deck(e,mix(l,r,i/14),h),.063);
      for(const k of [191.17,h-1.12,h-.1])beam(trim,deck(e,l,k),deck(e,r,k),.052);
      beam(lantern,deck(e,l,h-.2),deck(e,r,h-.2),.082);
      beam(soffit,deck(e,l,h+.08),deck(e,r,h+.08),.15)
    }
    if(a!==116){
      const u=a===8?34:253;
      cuboid(ceramic,deck,u,u+18,.29,.665,h+.52,h+9.35,.56);
      for(let i=0;i<6;i++){
        const y=h+.85+i*1.45;
        for(const v of [.288,.667])beam(trim,deck(u,v,y),deck(u+18,v,y),.046);
        for(const e of [u-.04,u+18.04])beam(trim,deck(e,.29,y),deck(e,.665,y),.039)
      }
      for(let i=1;i<8;i++)for(const k of [.288,.667]){
        const s=u+18*i/8;
        beam(soffit,deck(s,k,h+.52),deck(s,k,h+9.35),.022)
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
  // In 49 the red shades arc around the raised lounge, leaving an
  // uninterrupted pedestrian path out to the end of the observation deck.
  const lounge=(angle,r,y)=>deck(290+10.8*r*Math.cos(angle),.46+.36*r*Math.sin(angle),y);
  const half=Math.PI/2;
  for(let i=0;i<22;i++){
    const a=i*Math.PI/22-half,b=(i+1)*Math.PI/22-half;
    const p=(t,y,r=1)=>lounge(t,r,y);
    quad(glazing,p(a,191),p(b,191),p(b,192.65),p(a,192.65),.54);
    quad(ceramic,p(a,192.65,.17),p(b,192.65,.17),p(b,192.65),p(a,192.65),.55);
    quad(trim,p(a,191.05,1.005),p(b,191.05,1.005),p(b,192.34,1.005),p(a,192.34,1.005),.71);
    quad(glass,p(a,192.65),p(b,192.65),p(b,193.66),p(a,193.66));
    beam(dark,p(a,192.36),p(b,192.36),.048);
    beam(soffit,p(a,192.65),p(b,192.65),.07);
    beam(trim,p(a,193.66),p(b,193.66),.042);
    beam(trim,p(a,192.65),p(a,193.66),.042)
  }
  // Rounded clerestory inset above the end canopy visible in 49.
  cuboid(glazing,deck,271.2,288,.24,.69,196.67,197.72);
  cuboid(ceramic,deck,270.8,288.2,.22,.71,197.72,197.98,.79);
  for(let i=0;i<12;i++){
    const u=i/12,v=(i+1)/12;
    const at=(t,y)=>deck(288.28+2.82*(1-(2*t-1)**2),.22+.49*t,y);
    quad(glazing,at(u,196.67),at(v,196.67),at(v,197.72),at(u,197.72));
    quad(ceramic,at(u,197.72),at(v,197.72),at(v,197.98),at(u,197.98),.8);
    quad(ceramic,deck(288.2,.22+.49*u,197.98),deck(288.2,.22+.49*v,197.98),at(v,197.98),at(u,197.98),.8);
    beam(trim,at(u,196.67),at(u,197.72),.033)
  }
  // Square shades and ring on a mast in photos 02/49.
  for(let i=0;i<9;i++){
    const a=(i+.5)*Math.PI/9-half;
    const o=lounge(a,.826,194.98);
    beam(trim,o.clone().setY(192.65),o.clone().setY(195.55),.039,1,7);
    const p=(j,r,y)=>o.clone().add(V(Math.cos(j*half-a-.4)*r,y,Math.sin(j*half-a-.4)*r));
    for(let j=0;j<4;j++){
      const k=j+1,tint=.88+.09*Math.cos(j*2);
      quad(shade,p(j,.028,.47),p(k,.028,.47),p(k,.78,.15),p(j,.78,.15),tint);
      quad(shade,p(j,.78,.15),p(k,.78,.15),p(k,1.54,0),p(j,1.54,0),tint);
      quad(shade,p(j,1.54,0),p(k,1.54,0),p(k,1.54,-.084),p(j,1.54,-.084),.8);
      beam(soffit,p(j,.035,.18),p(j,1.53,0),.017,1,3)
    }
  }
  const mast=deck(318,.42,191);
  beam(dark,mast,mast.clone().setY(197.5),.064,1,6);
  const ring=i=>mast.clone().add(V(1.67*Math.cos(i*Math.PI/14),4.1,1.67*Math.sin(i*Math.PI/14)));
  for(let i=0;i<28;i++){
    beam(soffit,ring(i),ring(i+1),.097);
    if(i%7===0)beam(trim,mast.clone().setY(195.1),ring(i),.025)
  }
  function palm(pt,h){
    const o=pt.clone().setY(pt.y+h);
    // installSkyPark builds ringed trunks at these same planting points.
    for(let i=0;i<14;i++){
      const a=i*2.4,t=random(),d=V(Math.cos(a),0,Math.sin(a)),left=V(-d.z,0,d.x);
      let l=o.clone().addScaledVector(left,-.024),r=o.clone().addScaledVector(left,.024);
      for(let k=1;k<=4;k++){
        const u=k*.25,v=o.clone().addScaledVector(d,(1.4+2*t)*u);
        v.y+=u*(1.96-.6*t)-u*u*(1+1.55*t);
        const w=.35*Math.sin(Math.PI*u)+.012;
        const p=v.clone().addScaledVector(left,-w),q=v.clone().addScaledVector(left,w);
        quad(leaves,l,r,q,p,.54+.65*random());
        l=p;r=q
      }
    }
  }
  for(let s=68;s<220;s+=5.55)palm(rim(s,13.95,191),4.8+2.6*random());
  for(const [a,b] of [[8,52],[58,112],[201,245],[248,290]]){
    for(let s=a;s<b;s+=3.15){
      // Keep the peripheral beds outside both glass enclosures.
      const u=a===8 ? .91 : a===248 ? .86 : .49+.35*random();
      const x=Math.floor((s-a)/3.15);
      if(x%2===0)palm(deck(s+1.5,u,191),4.1+3.9*random());
      cuboid(ceramic,deck,s,s+3.1,u-.053,u+.053,191.05,191.66,.66);
      for(let i=0;i<4;i++){
        const o=deck(s+.4+(i%2)*1.43,u+(i<2?.029:-.029),191.62);
        const r=.93+1.56*random();
        for(let j=0;j<9;j++){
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

// Reuse the same silhouette in the lightweight offshore view.
export {deck as roofDeck,belly as roofBelly};
