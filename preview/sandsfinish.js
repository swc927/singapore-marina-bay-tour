import * as T from 'three';

const lerp=T.MathUtils.lerp;
// Left and right limits on the 1,512 × 756 panorama reference grid and
// matching limits at the foreground roof in the 1,280 × 703 night shot.
const lower=[
  [[1020,385,1058,385,1022,403,1057,406],[814,252,884,250,818,272,883,258],[.63,.55,.57],39],
  [[949,384,990,384,952,397,988,398],[693,276,756,268,692,303,756,289],[.97,.66,.70],43],
  [[881,383,919,383,883,393,918,401],[568,298,630,297,568,311,629,314],[.97,.7,.71],42],
];
function quad(p,u,t,w,h){
  return [lerp(lerp(p[0],p[2],u),lerp(p[4],p[6],u),t)/w,
    1-lerp(lerp(p[1],p[3],u),lerp(p[5],p[7],u),t)/h];
}
// West fascia stations in local metres with the north end first. Each entry
// contains station, daylight x/top/bottom, then night x/top/bottom.
const band=[
  [-181,401,129,131,500,136,139],[-151,430,125,136,529,129,141],
  [-119,477,123,135,555,125,135],[-47,564,120,132,624,116,125],
  [-25,615,120,134,676,109,119],[30,707,117,130,748,92,101],
  [78,762,115,129,800,76,87],[146,848,108,121,879,46,59],
  [193,865,111,125,908,50,64]
];
function fascia(p){
  const s=T.MathUtils.clamp(p.z-p.x*.4,-181,193);
  const i=band.findIndex((a,k)=>k>0&&a[0]>=s),a=band[i-1],b=band[i];
  const k=(s-a[0])/(b[0]-a[0]),f=j=>lerp(a[j],b[j],k);
  const v=T.MathUtils.clamp((201.4-p.y)/10.4,0,1);
  return [[f(1)/1280,1-lerp(f(2),f(3),v)/469],[f(4)/1280,1-lerp(f(5),f(6),v)/703]];
}
export function finishSands(group,photos){
  const additions=new T.Group();
  additions.name='Sands photographic details';
  const materials=[];
  const lights={};
  function patch(name,points,index,uv,uv1,day,night,energy,tint=[1,1,1]){
    if(!points.length)return;
    const geometry=new T.BufferGeometry().setFromPoints(points);
    if(index)geometry.setIndex(index);
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('uv1',new T.Float32BufferAttribute(uv1,2));
    geometry.computeVertexNormals();
    if(!lights[night]){
      const t=lights[night]=photos[night].clone();
      t.channel=1;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;
    }
    const material=new T.MeshStandardMaterial({
      map:day?photos[day]:null,emissiveMap:lights[night],
      color:new T.Color(...tint),emissive:day==='01'?0xffefdd:0xffffff,
      roughness:.48,metalness:.05,side:T.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4
    });
    const sheet=new T.Mesh(geometry,material);
    sheet.name=name;
    additions.add(sheet);materials.push([material,energy]);
  }

  const roof=[],roofDay=[],roofNight=[];
  group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const geo=mesh.geometry;
    const {position:pos,normal,uv1:seam}=geo.attributes;
    const point=i=>new T.Vector3().fromBufferAttribute(pos,i);
    const match=mesh.name.match(/Tower.?([123]).*photo/i);
    if(match){
      const num=Number(match[1]);
      const [photo,night,tint,z0]=lower[num-1];
      const edge=[];
      for(let i=0;i<pos.count;i++)if(Math.abs(pos.getY(i)-69)<.001)edge.push(i);
      edge.sort((a,b)=>pos.getX(b)-pos.getX(a));
      if(edge.length!==11)throw Error('Unexpected tower seam in '+mesh.name);
      const center=point(edge[0]).lerp(point(edge[10]),.5);
      const points=[],uv=[],uv1=[],index=[];
      for(let j=0;j<=10;j++)for(let i=0;i<=10;i++){
        const t=j/10,u=i/10,h=lerp(69,z0,t);
        // Same taper as models/bay.py. Retain the original sheet offset and
        // each of the eleven glTF boundary vertices at the shared elevation.
        const q=point(edge[i]).sub(center).multiplyScalar((50+(h-17)*10/176)/(50+52*10/176)).add(center);
        q.y=h;
        points.push(q);
        uv.push(...quad(photo,u,t,1512,756));
        const base=quad(night,u,1,1280,703),head=quad(night,u,0,1280,703);
        uv1.push(lerp(seam?seam.getX(edge[i]):head[0],base[0],t),
                 lerp(seam?seam.getY(edge[i]):head[1],base[1],t));
        const k=points.length-1;
        if(i&&j)index.push(k-12,k-1,k,k-12,k,k-11);
      }
      patch('Tower '+num+' lower west',points,index,uv,uv1,'01','06',2.15,tint);
      return;
    }

    const sky=mesh.name.includes('SkyPark');
    const end=/Tower.?3.*west.?leg/i.test(mesh.name);
    if(!sky&&!end)return;
    const img=[],imgDay=[],imgNight=[];
    const count=geo.index?.count??pos.count;
    const at=i=>geo.index?geo.index.getX(i):i;
    // Reuse the actual selected glTF triangles, including the bends in the
    // underside. The pool, roof plane, bottom and far edge remain unaltered.
    for(let i=0;i<count;i+=3){
      const ix=at(i);
      if(sky&&normal.getX(ix)>-.34)continue;
      if(end&&(normal.getZ(ix)>-.93||pos.getY(ix)<29))continue;
      for(let j=0;j<3;j++){
        const p=point(at(i+j));
        if(sky){
          const [d,n]=fascia(p);roof.push(p);roofDay.push(...d);roofNight.push(...n);
        }else{
          // Northern end of the north tower's straight leg, facing the Helix.
          const u=1-T.MathUtils.clamp(((p.x-99.1)*.962+(p.z+78.59)*.274)/13,0,1);
          const t=T.MathUtils.clamp((193-p.y)/164,0,1);
          img.push(p);imgDay.push(0,0);
          imgNight.push(...quad([525,222,548,216,526,440,540,440],u,t,1280,727));
        }
      }
    }
    patch('Tower 3 north return',img,null,imgDay,imgNight,null,'04',.82,[.68,.70,.71]);
  });
  patch('SkyPark western fascia',roof,null,roofDay,roofNight,'02','06',1.55);
  group.add(additions);
  const update=(day,night)=>{for(const [material,strength] of materials)material.emissiveIntensity=night*strength};
  update(1,0);return update;
}
