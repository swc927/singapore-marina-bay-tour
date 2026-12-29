// The Shoppes, Sands Expo, casino and theatre roofs. Arup Journal 1/2012,
// pp. 32–34 and 67, OSM footprints and photos 01, 05, 49. See SHOPPES.md.
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const at=(p,h)=>p.clone().setY(h);
const blend=(a,b,t)=>a.clone().lerp(b,t);
const arc=t=>4*t*(1-t);
const image=(x,y)=>[x/8192,1-y/4096];
const toWorld=v=>V(v.x,0,-v.y);

// The 44 roof strips in the map share plan polylines. Read the
// shared seams in west-to-east order, preserving the three different fans.
export function podiumRoof(rings,photos,{finish,panel,bar},steel,frame,glow){
  const cap=finish('podium_wave',{color:0xece9e2,roughness:.46,metalness:.26});
  const flank=finish('podium_spandrels',{color:0x353840,roughness:.53});
  const corrugated=finish('podium_ribs',{color:0xb4b4be,roughness:.5,metalness:.39,map:photos['01']});
  const slit=finish('podium_recess',{color:0x1c2631,roughness:.57});
  const roofs=[0xef371a,0xb63192,0x128f60].map((t,i)=>
    finish('podium_accent_'+i,{color:0x525665,emissive:t,metalness:.3,roughness:.55}));
  const pieces=[
    // first/last section, footprint, waterfront vertices, end sections
    [264,280,1056849313,[5,6,7,8,9],[8,7,6,5],[0,1,2,3]],
    [281,294,1056849314,[3,4,5],[7,6,5,4],[0,1,2,3]],
    [295,307,1056849315,[5,6,7,8,9,10,11,12,13,14,15,16],[4,3,2,1],[3,4,5,6]]
  ];
  pieces.forEach(([first,last,id,front,start,end],section)=>{
    const roof=rings.get(id);
    if(!roof)return;
    const strip=k=>rings.get(827847000+k);
    const western=new T.CurvePath();
    for(let i=1;i<front.length;i++)
      western.add(new T.LineCurve3(toWorld(roof[front[i-1]]),toWorld(roof[front[i]])));
    const count=last-first+1;
    const lines=[start.map(i=>strip(first)[i])];
    for(let k=first;k<last;k++){
      const points=strip(k).filter(p=>strip(k+1).some(q=>p.equals(q))).sort((a,b)=>a.x-b.x);
      lines.push(points.filter((p,j)=>j===0||p.distanceTo(points[j-1])>3));
    }
    lines.push(end.map(i=>strip(last)[i]));
    const stations=lines.map((line,i)=>{
      const t=i/count;
      const from=western.getPoint(t),to=toWorld(line[0]);
      // The dark western surface is smooth across bays. The separate
      // eastern petals rise in steps, each cantilevering over its neighbour.
      const crest=26.86+[6.2,5.8,5.3][section]*Math.sin(Math.PI*t);
      const cu=s=>at(blend(from,to,s),26.63+(crest-26.63)*s**1.8);
      const cd=new T.CatmullRomCurve3(line.map(toWorld));
      return {cu,cd,crest,from};
    });
    for(let i=0;i<count;i++){
      const a=stations[i],b=stations[i+1];
      const roof=roofs[section];
      const height=1.5+([30,31,32,33,34,35,36,35,34,33,32,31,30,29,28,27,26,
        30,31,32,33,34,35,34,32,31,30,29,28,27,26,30,31,32,33,34,33,32,31,30,29,28,27,26][first+i-264]);
      const h=Math.max(a.crest+.46,b.crest+.46,height);
      const top=(line,t,y=0)=>{
        const pos=line.cd.getPointAt(Math.max(0,t));
        if(t<0)pos.addScaledVector(line.cd.getTangentAt(0),t*line.cd.getLength());
        return pos.setY(h+(26.94-h)*t*t+1.05*arc(t)+y);
      };
      const x=-.045;
      for(let k=0;k<12;k++){
        const t=k/12,u=(k+1)/12;
        const tex=(s,v)=>image(6270+42*s-31*v,2189-5*s-39*v);
        panel(corrugated,a.cu(t),b.cu(t),b.cu(u),a.cu(u),
          [...tex(0,t),...tex(1,t),...tex(1,u),...tex(0,u)]);
        if(!i)panel(flank,a.cu(t),a.cu(u),at(a.cu(u),26.4),at(a.cu(t),26.4));
        if(i===count-1)panel(flank,b.cu(t),b.cu(u),at(b.cu(u),26.4),at(b.cu(t),26.4));
        const v=t*(1-x)+x,w=u*(1-x)+x;
        panel(cap,top(a,v),top(b,v),top(b,w),top(a,w));
        for(const line of [a,b]){
          panel(flank,top(line,v),top(line,w),at(top(line,w),26.49),at(top(line,v),26.49));
          panel(steel,top(line,v),top(line,w),top(line,w,-.18),top(line,v,-.18));
        }
        if(k%2===1)bar(steel,top(a,w),top(b,w),.036,4);
      }
      for(let k=1;k<=9;k++){
        const f=k/10;
        for(let n=0;n<3;n++)
          bar(frame,blend(a.cu(n/3),b.cu(n/3),f),blend(a.cu((n+1)/3),b.cu((n+1)/3),f),.033,3);
      }
      panel(slit,a.cu(1),b.cu(1),top(b,0),top(a,0));
      panel(roof,a.cu(1),b.cu(1),top(b,x,-.2),top(a,x,-.2));
      panel(cap,top(a,x),top(b,x),top(b,x,-.22),top(a,x,-.22));
      panel(flank,top(a,1),top(b,1),at(top(b,1),26.47),at(top(a,1),26.47));
      const mid=blend(a.cu(1),b.cu(1),.5);
      for(const line of [a,b])bar(steel,mid,top(line,x,-.17),.075);
      bar(glow,top(a,x,-.22),top(b,x,-.22),.036);
      bar(steel,a.cu(0),b.cu(0),.094);
    }
  });
  // Two glazed view corridors between the three fans. A crown above
  // the lower wall line leaves a silhouette even at promenade level.
  const corridor=finish('gallery_vault',{color:0x405868,metalness:.53,roughness:.22});
  for(const [i,j,k,l] of [[313,314,[9,10],[3,1]],[314,315,[5,6],[5,4]]]){
    const left=rings.get(1056849000+i),right=rings.get(1056849000+j);
    if(!left||!right)continue;
    const p=(u,t)=>at(blend(blend(toWorld(left[k[0]]),toWorld(left[k[1]]),t),
      blend(toWorld(right[l[0]]),toWorld(right[l[1]]),t),u),22.25+5.94*arc(u));
    for(let a=0;a<14;a++){
      const u=a/14,v=(a+1)/14;
      for(let b=0;b<12;b++){
        const t=b/12,q=(b+1)/12;
        panel(corridor,p(u,t),p(v,t),p(v,q),p(u,q));
        bar(frame,p(u,t),p(v,t),.087,4);
        bar(frame,p(u,t),p(u,q),.071,4);
      }
      for(const t of [0,1]){
        const A=p(u,t),B=p(v,t);
        panel(corridor,at(A,1.4),at(B,1.4),B,A);
        bar(steel,A,B,.22);
        bar(frame,at(A,1.4),A,.095);
        for(let h=4.25;h<22;h+=2.6)bar(frame,at(A,h),at(B,h),.067);
      }
    }
  }
  return roofs;
}

// Northern arcade. Coordinates in metres east and south, way 116801003.
// The outer and inner edges curve at different rates around the theatre.
const stations=[
 [-174.31,48.54,-136.86,58],[-131.68,-26.63,-118.2,13.63],
 [-120.38,-50.43,-106,-10],[-105.18,-82.92,-87,-49],
 [-93.83,-112.26,-66.26,-94.87],[-86.73,-124.51,-60.44,-114.48],
 [-77.36,-156.28,-56.16,-132.7],[-73.4,-167.9,-49,-148],
 [-67.9,-178.62,-42.41,-161.9],[-61.7,-188.28,-32.29,-176.46],
 [-53.26,-198,-25.78,-183.37],[-45.02,-205.29,-18.01,-188.03],
 [-35.79,-213.9,-8.34,-194.22],[-25.09,-220.02,3.33,-198.99],
 [-15.2,-224.28,15.98,-200.43],[-2.96,-228.59,25.2,-200.25],
 [2.49,-245.14,32,-199],[32.65,-242.03,45.36,-195.76],
 [33.52,-235.26,46,-195],[47.25,-232.66,53.68,-192.17],
 [58.55,-228.8,61.96,-195.54],[69.67,-223.95,61.96,-195.54]
].map(([x,z,u,w])=>[V(x,0,z),V(u,0,w)]);

export function retailArcade({finish,panel,bar},photos,metal,frame,glass,wire,light,roof,soffit){
  const dark=finish('retail_skylights',{color:0x394957,metalness:.48,roughness:.27});
  const lobby=finish('event_glass',{color:0xcddedd,map:photos['01'],roughness:.29,metalness:.11,
    emissive:0xffd7a0,emissiveMap:photos['01']});
  const front=(i,j,t,f,y)=>at(blend(blend(stations[i][0],stations[j][0],t),
    blend(stations[i][1],stations[j][1],t),f),y);
  for(let i=0;i<stations.length-1;i++){
    const plaza=i===0,n=plaza?9:Math.max(1,Math.round(stations[i][0].distanceTo(stations[i+1][0])/9.2));
    const p=(s,d,h)=>front(i,i+1,s/n,d,h);
    const rise=s=>plaza?2.3+3.9*arc(s/n):i===4?2.85:0;
    const crown=(s,d)=>p(s,d,15.54+rise(s)+4.02*arc(d*.78));
    const tex=(u,v)=>image(6281+34*u-46*v,2366-7*u-40*v);
    for(let j=0;j<n;j++){
      const k=j+1;
      for(let l=0;l<12;l++){
        const f=l/12,g=(l+1)/12;
        const a=crown(j,f),b=crown(k,f),c=crown(k,g),d=crown(j,g);
        if(l>=9)panel(dark,a,b,c,d);
        else panel(roof,a,b,c,d,[...tex(0,f),...tex(1,f),...tex(1,g),...tex(0,g)]);
        panel(soffit,at(a,a.y-.38),at(b,b.y-.38),at(c,c.y-.38),at(d,d.y-.38));
        bar(metal,a,d,.125,6);
        if(l<6)bar(metal,a,b,.073,4);
        if((i===1||i===4||i===5)&&!j){
          panel(dark,p(j,f,1.34),p(j,g,1.34),d,a);
          bar(metal,p(j,f,1.34),a,.081);
        }
      }
      const a=crown(j,0),b=crown(k,0);
      panel(metal,a,b,at(b,b.y-.45),at(a,a.y-.45));
      const depth=plaza ? .84 : 0;
      const x=(s,d,h)=>p(s,depth+d,h);
      const y=(s,d)=>at(x(s,d,0),crown(s,depth).y-.39);
      const uv=(s,h)=>plaza?image(5538+360*s/n,2457-14*s/n-h*45):
        image(4860+95*s/n,2515-10*s/n-h*25);
      panel(lobby,x(j,.022,1.4),x(k,.022,1.4),y(k,.022),y(j,.022),
        [...uv(j,0),...uv(k,0),...uv(k,1),...uv(j,1)]);
      panel(glass,x(k,.009,1.43),x(j,.009,1.43),y(j,.009),y(k,.009));
      for(let l=0;l<=3;l++){
        const s=j+l/3;
        bar(frame,x(s,.006,1.42),y(s,.006),.057);
        if(l===0)bar(metal,x(s,0,1.43),y(s,0),.11);
      }
      for(let h=5;h<Math.min(y(j,0).y,y(k,0).y);h+=2.6)
        bar(frame,x(j,.004,h),x(k,.004,h),.066);
      bar(light,x(j,0,5.25),x(k,0,5.25),.05);
      if(!plaza)for(let h=10.3;h<15;h+=.72)
        panel(frame,x(j,0,h),x(k,0,h),x(k,-.012,h-.11),x(j,-.012,h-.11));
      if(j%2===0){
        const pole=p(j,.94,plaza?32:27.18);
        bar(metal,p(j,.94,17.29),pole,.185,9);
        for(const s of [j,Math.max(0,j-1),k])bar(wire,pole,crown(s,.11),.055);
      }
    }
  }
  return night=>{lobby.mat.emissiveIntensity=.035+night*1.32};
}

// South arcade end. Cross-fade two different photographic controls on
// the same arc. The holiday decorations and people in 64 are excluded.
export function southEnd({finish,panel,bar},photos,metal,frame,glass,light){
  const base=V(-316.2,1.5,210.98);
  const axis=V(27.91,0,29.71).normalize(),out=V(-axis.z,0,axis.x);
  const p=(u,h,d=.21)=>base.clone().addScaledVector(axis,u).addScaledVector(out,d).setY(h);
  const evening=photos['64']?.clone();
  if(evening){evening.channel=1;evening.needsUpdate=true}
  const shop=finish('arch_entry',{map:photos['65'],roughness:.31,metalness:.17,
    emissive:0xfff5de,emissiveMap:evening},false);
  const trim=finish('entry_finish',{color:0xd1cfc8,roughness:.41});
  const x=f=>2.3+32.2*f;
  const top=f=>7.9+10.66*Math.sqrt(1-Math.max(0,1-1.71*f)**2)-2.15*Math.max(0,f-.55)**2;
  const day=(f,h)=>{
    const x=283+696*f+(8-42*f)*h/17;
    // Keep the photographed lettering just above the real projecting beam.
    const head=642+4*f;
    const y=h<7.9?T.MathUtils.lerp(791-6*f,head,(h-1.5)/6.4):head-(h-7.9)*30.2;
    return [x/1280,1-y/854];
  };
  const night=(f,h)=>[(502+396*f)/1280,1-(589-Math.max(0,h-8.6)*24.45)/960];
  for(let j=0;j<24;j++){
    const s=j/24,t=(j+1)/24,a=x(s),b=x(t),u=top(s),v=top(t);
    for(const [y,m,n] of [[1.38,7.9,7.9],[7.9,u,v]]){
      panel(shop,p(a,y),p(b,y),p(b,n),p(a,m),
        [...day(s,y),...day(t,y),...day(t,n),...day(s,m)],
        [...night(s,y),...night(t,y),...night(t,n),...night(s,m)]);
      panel(glass,p(a,y,.25),p(b,y,.25),p(b,n,.25),p(a,m,.25));
    }
    bar(trim,p(a,u,.41),p(b,v,.41),.24,8);
    if(!(j%2))bar(frame,p(a,7.93,.32),p(a,u+.12,.32),.054);
    for(let h=9.7;h<Math.min(u,v);h+=1.62)bar(frame,p(a,h,.31),p(b,h,.31),.046);
    // Swept sun louvres on the outer half, continuous soffit over the other.
    const soff=f=>15.76+3.07*arc(f)+.58*f;
    const lhs=(d,w=0)=>p(a-2+3*s,soff(s)+w,d),rhs=(d,w=0)=>p(b-2+3*t,soff(t)+w,d);
    for(const d of [-.55,3.7,7.1])bar(metal,lhs(d),rhs(d),.19,6);
    panel(trim,lhs(-.75),rhs(-.75),rhs(.03),lhs(.03));
    if(j%4===0)bar(metal,lhs(-.65),lhs(7.1),.14,6);
    if(j<13){
      panel(trim,lhs(.02),lhs(7.1),lhs(7.1,-.44),lhs(.02,-.44));
      panel(metal,lhs(.02),lhs(7.1),p(a-1.38+3*s,soff(s),7.1),p(a-1.38+3*s,soff(s),.02));
    }else panel(trim,lhs(.02),rhs(.02),rhs(7.1),lhs(7.1));
  }
  for(const f of [0,.333,.666,1]){
    const a=x(f);
    panel(trim,p(a-.29,1.28,.51),p(a+.29,1.28,.51),p(a+.29,7.92,.51),p(a-.29,7.92,.51));
  }
  for(let j=0;j<18;j++){
    const a=x(j/18),b=x((j+1)/18);
    bar(frame,p(a,1.38,.32),p(a,7,.32),.042);
    bar(metal,p(a,5.52,.35),p(b,5.52,.35),.067);
  }
  panel(trim,p(34.5,1.4,.37),p(40.55,1.4,.37),p(40.55,18.92,.37),p(34.5,18.92,.37));
  for(const h of [7.4,12.7,18.9]){
    panel(frame,p(34.93,h-4.89,.45),p(40.2,h-4.89,.45),p(40.2,h-.26,.45),p(34.93,h-.26,.45));
    bar(metal,p(34.7,h-4.1,.50),p(40.42,h-4.1,.50),.093);
  }
  panel(trim,p(1.4,7,.52),p(35.1,7,.52),p(35.1,7.93,.52),p(1.4,7.93,.52));
  bar(light,p(2,6.96,.48),p(34.5,6.96,.48),.057);
  return night=>{shop.mat.emissiveIntensity=evening?night*.89:0};
}

// Plaza boundaries in local east/south metres. Way 172015629 and the
// arcade corners of 116801003. The low overlays join the normal path index.
export function eventPlaza(scene,resources={},tools,photos,metal,frame,light,glass){
  const {finish,bar,panel}=tools;
  const landscape=scene.getObjectByName('Singapore | mapped ground and planting');
  const surface=(points,wood)=>{
    if(!landscape)return;
    const texture=(channel,colour=false)=>{
      const key=wood?'japanese_cedar_planks':'grey_tiles';
      const t=resources[key+'_'+channel+'_1k.jpg']?.clone();
      if(!t)return null;
      t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
      t.repeat.setScalar(wood?1:1/2.2);
      t.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;
    };
    const geom=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))));
    geom.rotateX(-Math.PI/2).translate(0,wood?1.655:1.637,0);
    const {position,uv}=geom.attributes;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i)+144.85,z=position.getZ(i)-8.3;
      uv.setXY(i,.493*x-.87*z,.87*x+.493*z);
    }
    const mat=new T.MeshStandardMaterial({color:wood?0xbaa9a5:0xd7dde3,map:texture('diff',true),
      normalMap:texture('nor_gl'),roughnessMap:texture('arm'),roughness:.89,normalScale:new T.Vector2(.52,.52)});
    if(!wood)mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 plazaUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nplazaUV=uv;');
      shader.fragmentShader='varying vec2 plazaUV;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float band=abs(mod(plazaUV.x,10.8)-5.4);
        float under=smoothstep(-17.,9.,plazaUV.y);
        float corner=smoothstep(29.,41.,abs(plazaUV.x))*smoothstep(-9.,2.,plazaUV.y);
        float contact=smoothstep(10.,15.,length(plazaUV));
        diffuseColor.rgb*=mix(.41,1.,smoothstep(.16,.42,band))*
          (1.-.38*under-.29*corner)*mix(.34,1.,contact);
      `);
    };
    const mesh=new T.Mesh(geom,mat);
    mesh.name=wood?'Timber boardwalks | Event Plaza':'Footpaths | Event Plaza';
    mesh.receiveShadow=true;landscape.add(mesh);
  };
  surface([[-137.78,-41.82],[-150.85,-64.13],[-152.7,-67.32],[-173.89,-49.83],
    [-181.77,-39.44],[-189.81,-26.59],[-201.3,-16.61],[-207.33,1.47],
    [-208.31,22.13],[-203.12,24.78],[-187.53,32.73]],true);
  surface([[-187.53,32.73],[-174.31,48.54],[-136.86,58],[-118.2,13.63],
    [-131.68,-26.63],[-137.78,-41.82]],false);

  // A shallow representation of the acrylic funnel. The lower canal is
  // outside this model. Its 22 m rim follows mapped way 172307481.
  const bowl=finish('oculus_basin',{color:0x26434b,metalness:.62,roughness:.15});
  const centre=(f,r,h)=>V(-144.85+r*Math.cos(f*Math.PI*2),h,8.3+r*Math.sin(f*Math.PI*2));
  for(let j=0;j<72;j++){
    const a=j/72,b=(j+1)/72;
    const p=(t,r)=>centre(t,r,1.68+.69*(r/11)**2);
    for(const r of [0,4,8]){
      const s=Math.min(r+4,11);
      panel(bowl,p(a,r),p(a,s),p(b,s),p(b,r));
    }
    panel(bowl,p(a,11),p(b,11),centre(b,11,1.56),centre(a,11,1.56));
    bar(metal,p(a,11),p(b,11),.113);
    if(j%4===0)bar(frame,p(a,1.6),p(a,11),.069);
  }
  // Recessed doors, projecting lintel and horizontal divisions on the
  // returns. Image 01 shows the plaza and the shaded upper galleries.
  const walls=finish('gallery_recess',{color:0xeae6db,map:photos['01'],roughness:.38,metalness:.22,
    emissive:0xffd0a6,emissiveMap:photos['01'],emissiveIntensity:.41});
  const p=(s,d,h)=>at(blend(blend(stations[0][0],stations[1][0],s),
    blend(stations[0][1],stations[1][1],s),d),h);
  for(let k=0;k<3;k++){
    const pos=(s,h,d=0)=>k===0?p(s,.812-d,h):p(k===1?.013+d:.987-d,s*.815,h);
    for(let j=0;j<12;j++){
      const u=j/12,v=(j+1)/12;
      const xy=(f,w)=>image(5538+360*f,2457-14*f-w*45);
      const top=k===0?18:15.1;
      panel(walls,pos(u,1.48),pos(v,1.48),pos(v,top),pos(u,top),
        [...xy(u,0),...xy(v,0),...xy(v,1),...xy(u,1)]);
      panel(glass,pos(v,1.49,.006),pos(u,1.49,.006),pos(u,top,.006),pos(v,top,.006));
      for(const h of [4.68,7.2,9.92,12.48,15])
        bar(h===4.68?metal:frame,pos(u,h,.01),pos(v,h,.01),h===4.68?.19:.075);
      bar(metal,pos(u,1.5,.01),pos(u,top,.01),j%4===0?.2:.075);
      bar(light,pos(u,4.4,.01),pos(v,4.4,.01),.055);
      bar(frame,pos((u+v)*.5,1.46,.01),pos((u+v)*.5,4.66,.01),.059);
    }
  }
}
