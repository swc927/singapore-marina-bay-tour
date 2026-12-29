import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const tau=Math.PI*2, door=Math.atan2(-.837,.548), forum=door+Math.PI, {sin,cos}=Math;
const v=(...p)=>new T.Vector3(...p);
const standard=(name,color,params={})=>new T.MeshStandardMaterial({name,color,...params});
function patch(source,x,y,w,h,width,height){
 if(!source)return null;
 const map=source.clone();
 map.repeat.set(w/width,h/height);
 map.offset.set(x/width,1-(y+h)/height);
 map.anisotropy=4;
 map.needsUpdate=true;
 return map;
}

// Angle-dependent scene reflection plus the real geometry behind the glass.
// The air side and shop side of each pane share one optical surface.
function glazing(name){
 const mat=standard(name,0xbbd5ec,{roughness:.07,metalness:.5,
    transparent:true,depthWrite:false,side:T.DoubleSide});
 mat.forceSinglePass=true;
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    #ifdef ENVMAP_TYPE_PMREM
      vec3 eyeDir=normalize(vViewPosition);
      float fresnel=pow(1.0-clamp(dot(eyeDir,normal),0.,1.),4.);
      vec3 worldRay=transformDirectionByInverseViewMatrix(reflect(-eyeDir,normal),viewMatrix);
      vec3 sceneRGB=textureLod(envMap,envMapRotation*worldRay,0.16).rgb;
      float frontFactor=gl_FrontFacing?1.:.35;
      diffuseColor.a=mix(opacity,0.97,fresnel)*frontFactor;
      outgoingLight=sceneRGB*vec3(.79,.905,1.)+reflectedLight.directSpecular*.28;
    #endif
    #include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=> 'MarinaAppleGlass1';
 return mat;
}

export function finishApple(group,photos,resources){
 // The projection was recorded at a single camera position and has a fixed sky.
 group.getObjectByName('SM_Measured_view_07')?.removeFromParent();
 const panes=[],lights=[],batches=new Map();
 function lit(mat,color,day,night){
   mat.emissive.set(color);
   lights.push([mat,day,night]);
   return mat;
 }
 const steel=standard('Brushed stainless trim',0xcad6db,{metalness:.88,roughness:.22});
 const black=standard('Dark reveals',0x142025,{metalness:.49,roughness:.28});
 lit(steel,0x9fb5c3,.078,.020);
 const led=lit(standard('Recessed strip',0xfbf6ed,{side:T.DoubleSide}),0xffdfbd,.73,1.82);
 const warm=lit(standard('Planter shell',0xdedbd0),0xffdbb7,.038,.25);
 const wood=lit(standard('Pale timber',0xffda9a,{roughness:.34,
     map:patch(resources['wood_floor_deck_diff_1k.jpg'],167,354,426,45,1024,1024)}),0xe7ad65,.115,.32);
 const floor=lit(standard('Honed retail floor',0xd6cbbd,{roughness:.25,
     map:resources['grey_tiles_diff_1k.jpg']||null}),0xffdeb9,.055,.096);
 const shades=lit(standard('Acoustic ring finish',0xcdc8bd,{roughness:.64}),0xffdcc1,.092,.22);
 // Distance from the perimeter and the face orientation determine spill
 // from the recessed ring lighting. Leave the outer lip in shadow.
 shades.vertexColors=true;
 shades.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb*vColor.rgb;');
 };
 shades.customProgramCacheKey=()=> 'AppleSunshades1';
 const frame=standard('Black anodised profile',0x20272e,{metalness:.62,roughness:.21});
 const base=standard('Black laminated panels',0xffffff,{roughness:.112,metalness:.19,
    map:patch(photos['07'],530,1165,191,111,1280,1707)});
 if(!base.map)base.color.setHex(0x152429);
 base.color.multiplyScalar(1.36);
 base.envMapIntensity=1.81;
 lit(base,0x203134,.42,.05);
 lit(frame,0x202e37,.33,.03);
 function pane(name,day,night){
   const mat=glazing(name);
   panes.push([mat,day,night]);
   return mat;
 }
 group.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const mat=mesh.material.name,g=mesh.geometry;
   if(mat.startsWith('Glass |')){
     const a=mat.split(' | ')[1];
     const weights={'view level':[.36,.08],'mid courses':[.59,.105],
       'upper courses':[.69,.13],crown:[.78,.22],oculus:[.34,.12]};
     mesh.material=pane(mat,...(weights[a]||weights.crown));
     if(a==='view level'&&g.index){
       // An eight-panel tessellation gap at the jamb avoids a second
       // reflection across the entrance behind the door glass.
       const indices=g.index.array,p=g.attributes.position,kept=[];
       g.rotateY(door);
       for(let t=0;t<indices.length;t+=3){
         let right=0,radial=0;
         for(let j=0;j<3;j++){
           const k=indices[t+j],x=p.getX(k),z=p.getZ(k);
           right+=cos(door)*x-sin(door)*z;
           radial+=sin(door)*x+cos(door)*z;
         }
         if(Math.abs(right)>3*1.88||radial<0)kept.push(indices[t],indices[t+1],indices[t+2]);
       }
       g.setIndex(kept);
     }
     mesh.castShadow=false;
     mesh.renderOrder=4;
   }else if(mat.startsWith('Glazing frame')){
     g.rotateY(door-tau/40);
     mesh.material=frame;
   }else if(mat.startsWith('Brushed edge')){
     mesh.material=steel;
   }else if(mat.startsWith('Perimeter reveals')){
     mesh.material=frame;
   }else if(mat.startsWith('Acoustic')){
     mesh.material=shades;
     const p=g.attributes.position,n=g.attributes.normal,values=[];
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i)-6.5,z=p.getZ(i),r=Math.hypot(x,y,z);
       const normalOut=(x*n.getX(i)+y*n.getY(i)+z*n.getZ(i))/r;
       const edge=normalOut>.87;
       const d=T.MathUtils.smoothstep(14.97-r,.09,.84);
       const b=edge?.138:(.46+.65*d);
       values.push(b,b,b);
     }
     g.setAttribute('color',new T.Float32BufferAttribute(values,3));
     mesh.castShadow=true;
   }else if(mat.startsWith('Floor plane')||mat.startsWith('Black glass')){
     const isFloor=mat.startsWith('Floor');
     const p=g.attributes.position,uv=[];
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
       if(isFloor)uv.push(x/6,z/6);
       else uv.push(.5+.49*sin(10*Math.atan2(x,z)),y/4.5);
     }
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     mesh.material=isFloor?floor:base;
     mesh.receiveShadow=true;
   }
 });
 function add(material,geo,x=0,y=0,z=0,yaw=0){
   const item=geo.index?geo.toNonIndexed():geo;
   item.translate(x,y,z).rotateY(yaw);
   if(!batches.has(material))batches.set(material,[]);
   batches.get(material).push(item);
 }
 const box=(mat,w,h,d,...pos)=>add(mat,mat===wood?
    new RoundedBoxGeometry(w,h,d,1,.013):new T.BoxGeometry(w,h,d),...pos);
 const sweep=(mat,path,n,...pos)=>add(mat,new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)),n),...pos);
 const upright=(a,b,r1,r2)=>{
   const dir=b.clone().sub(a),c=a.clone().lerp(b,.5);
   const branch=new T.CylinderGeometry(r2,r1,dir.length(),6,1,true);
   branch.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()));
   add(bark,branch,...c);
 };
 // A compact radial falloff anchors the planter and table feet at night.
 const contact=new T.MeshBasicMaterial({name:'Soft floor occlusion',color:0x251d14,
   transparent:true,opacity:.58,depthWrite:false,vertexColors:true});
 function shadow(width,depth,x,z,yaw=0){
   const disk=new T.CircleGeometry(1,24).rotateX(-Math.PI/2).scale(width,1,depth);
   const colors=[];
   for(let i=0;i<disk.attributes.position.count;i++)colors.push(1,1,1,i===0?1:0);
   disk.setAttribute('color',new T.Float32BufferAttribute(colors,4));
   add(contact,disk,x,4.505,z,yaw);
 }
 // The ring centres and taper match models/apple/apple.py.
 const phi=[3.8,15.1,26.3,37.2,47.5,56.7,64.8,71.4,76.7,80.8,84].map(a=>a*tau/360);
 for(let i=0;i<25;i++){
   const t=9.85*(i/24)**1.16,j=Math.floor(t);
   const mix=(a,b)=>T.MathUtils.lerp(a,b,t-j);
   const p=mix(phi[j],phi[j+1]);
   const r=mix(j?15*cos(phi[j]):15,15*cos(phi[j+1]))-.12*cos(p);
   const y=6.5+15*mix(sin(phi[j]),sin(phi[j+1]))-.12*sin(p);
   const w=.95-.52*i/24,rr=r-(w+.003)*cos(p*.94),yy=y-(w+.003)*sin(p*.94);
   // Keep a narrow bright underside visible through the dark transoms.
   const u=cos(p*.94),v=sin(p*.94),offset=.058-.015*i/24;
   const edge=[rr+v*offset,yy-u*offset];
   sweep(led,[[edge[0]-.002,edge[1]+.025],edge,[edge[0]+.053*u,edge[1]+.053*v]],144);
 }
 for(let i=0;i<10;i++){
   const a=door+tau*(i+.5)/10;
   for(const [bottom,top,r1,r2] of [[.29,1.58,13.73,14.29],[1.77,4.32,14.34,14.88]]){
     const length=Math.hypot(top-bottom,r2-r1);
     add(black,new T.BoxGeometry(.021,length,.035).rotateX(Math.atan2(r2-r1,top-bottom)),0,(bottom+top)/2,(r1+r2)/2,a);
   }
 }
 // Threshold on the bridge centreline. Coordinates in metres from the shop axis.
 const entry=pane('Door and return panes',.23,.08);
 box(black,3.82,.29,1.76,0,4.35,15.45,door);
 box(steel,3.83,.045,1.76,0,4.478,15.45,door);
 box(frame,3.84,.1,1.67,0,7.423,15.5,door);
 box(led,3.54,.015,.026,0,7.366,16.15,door);
 for(const s of [-1,1]){
   add(entry,new T.PlaneGeometry(1.89,2.83),s*.95,5.94,16.3,door);
   add(entry,new T.PlaneGeometry(1.52,2.83).rotateY(s*tau/4),1.884*s,5.94,15.54,door);
   for(const x of [.016,1.884])box(steel,.024,2.84,.041,s*x,5.94,16.3,door);
   for(const y of [4.54,7.344])box(steel,1.86,.052,.053,s*.95,y,16.3,door);
   add(steel,new T.CylinderGeometry(.017,.017,1.24,12),s*.16,5.62,16.38,door);
   for(const y of [5.12,6.12])box(steel,.022,.025,.083,s*.16,y,16.34,door);
 }
 // Interior rhythm based on the perimeter visible in the two night views.
 const leather=lit(standard('Planter seat trim',0xbb9e7c,{roughness:.55}),0x996735,.055,.37);
 const bark=lit(standard('Tree branches',0x6d5340),0xba854d,.02,.14);
 const leaves=lit(standard('Tree canopy',0xd2ec85,{
   side:T.DoubleSide,map:patch(photos['08'],209,368,36,21,1280,697)}),0x8b932e,.12,.355);
 leaves.vertexColors=true;
 leaves.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
 };
 leaves.customProgramCacheKey=()=> 'ApplePlanting1';
 let seed=7231;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const leafVerts=[],leafUV=[],leafColors=[];
 for(let i=0;i<12;i++){
   const a=door+tau*(i+.5)/12,x=12.52*sin(a),z=12.52*cos(a);
   sweep(warm,[[.51,0],[.51,.053],[.66,.095],[.711,.17],[.735,.53],[.712,.58],[.62,.59],[.61,.52]],28,x,4.5,z);
   shadow(1.3,1.3,x,z);
   sweep(leather,[[.73,0],[.727,.031],[.707,.043],[.324,.043],[.308,.031],[.308,-.04]],28,x,5.085,z);
   add(black,new T.CylinderGeometry(.31,.31,.043,24),x,5.04,z);
   const root=v(x,5.03,z),fork=v(x+.15*rand(),6.6+rand()*.6,z-.13*rand());
   upright(root,fork,.074,.05);
   for(let k=0;k<10;k++){
     const b=k*2.4+a,dist=.31+rand()*.76;
     const tip=v(x+sin(b)*dist,8.24+rand()*1.25-dist*.63,z+cos(b)*dist);
     const mid=tip.clone().lerp(fork,.48).add(v(.12,-.2,.15));
     const tangent=sin(b-a)*dist*.52;
     tip.x+=cos(a)*tangent;tip.z-=sin(a)*tangent;
     upright(fork,mid,.038,.022);
     upright(mid,tip,.022,.008);
     for(let n=0;n<87;n++){
       const az=tau*rand(),el=2*rand()-1,d=.78*rand()**.33,rad=d*Math.sqrt(1-el*el);
       const p=tip.clone().add(v(rad*sin(az),d*el,rad*cos(az)));
       const l=.071+.105*rand(),ang=tau*rand(),w=v(l*sin(ang),0,l*cos(ang));
       const h=v(-l*cos(ang),l*(1.97*rand()-.85),l*sin(ang)).multiplyScalar(.76);
       const lft=p.clone().sub(w),rgt=p.clone().add(w),top=p.clone().add(h),bot=p.clone().sub(h);
       leafVerts.push(...lft,...top,...rgt,...rgt,...bot,...lft);
       leafUV.push(0,.5,.5,1,1,.5,1,.5,.5,0,0,.5);
       const value=(.14+1.23*rand())*(1.15-.28*el);
       for(let j=0;j<6;j++)leafColors.push(value*(.84+rand()*.3),value,value*.73);
     }
   }
 }
 const leafGeo=new T.BufferGeometry();
 leafGeo.setAttribute('position',new T.Float32BufferAttribute(leafVerts,3));
 leafGeo.setAttribute('uv',new T.Float32BufferAttribute(leafUV,2));
 leafGeo.setAttribute('color',new T.Float32BufferAttribute(leafColors,3));
 leafGeo.computeVertexNormals();
 add(leaves,leafGeo);
 const display=lit(standard('Retail screens',0xe1e6ed),0xb9d7ff,.4,1.13);
 for(let i=0;i<10;i++){
   const offset=[.05,.145,.235,.325,.405,.595,.675,.765,.855,.95][i];
   const a=door+tau*offset;
   shadow(1.3,2.52,0,8.16,a);
   box(wood,1.23,.085,3.28,0,5.27,8.16,a);
   for(const s of [-1,1]){
     box(wood,1.21,.737,.072,0,4.866,8.16+s*1.52,a);
     for(let j=-1;j<=1;j++){
       const z=8.16+j*.9;
       if(i%3===1){
         // Low, angled displays share the same counter with taller laptops.
         const size=i%2?.1:.18;
         const baseHeight=5.324+size*.27;
         add(steel,new T.BoxGeometry(size*1.35,.023,size).rotateZ(-.36*s),.345*s,baseHeight,z,a);
         add(display,new T.BoxGeometry(size*1.26,.008,size*.94).rotateZ(-.36*s),.345*s,baseHeight+.016,z,a);
         continue;
       }
       box(steel,.23,.014,.322,.377*s,5.322,z,a);
       add(frame,new T.BoxGeometry(.012,.21,.323).rotateZ(.2*s),.246*s,5.421,z,a);
       add(display,new T.BoxGeometry(.012,.197,.312).rotateZ(.2*s),.253*s,5.423,z,a);
     }
   }
 }
 // Photo 09 places the mark just right of the centre from the NE walk.
 // The opposite side of the screen is visible from the approach in 08.
 // Align the Forum approximately across the room from the entrance.
 const mirror=standard('Mirrored Forum reverse',0xa1a7ab,{metalness:.98,roughness:.048});
 box(mirror,6.52,3.88,.023,0,6.47,9.43,forum);
 for(const row of [3.68,4.62,5.56]){
   for(const x of [-1.8,-1.08,-.36,.36,1.08,1.8]){
     box(wood,.46,.45,.46,x,4.727,row,forum);
     shadow(.5,.5,x,row,forum);
   }
 }
 box(frame,6.55,3.91,.29,0,6.47,9.28,forum);
 const video=lit(standard('Forum screen',0xfcfcff),0xdbd8ff,.65,1.55);
 const image=patch(photos['08'],624,423,36,19,1280,697);
 video.emissiveMap=video.map=image;
 box(video,6.32,3.50,.027,0,6.53,9.12,forum);
 const logo=lit(standard('Illuminated mark',0xffffff),0xf7faff,1.8,3.75);
 const body=new T.Shape();
 body.moveTo(0,.36);
 body.bezierCurveTo(-.8,.75,-.76,-.36,-.32,-.69);
 body.bezierCurveTo(-.19,-.78,-.12,-.64,.026,-.65);
 body.bezierCurveTo(.26,-.67,.32,-.85,.56,-.34);
 body.bezierCurveTo(.32,-.21,.31,.086,.516,.247);
 body.bezierCurveTo(.36,.49,.19,.45,0,.36);
 const leaf=new T.Shape();
 leaf.moveTo(.015,.445);
 leaf.bezierCurveTo(-.01,.613,.14,.795,.331,.814);
 leaf.bezierCurveTo(.34,.644,.206,.44,.015,.445);
 add(logo,new T.ExtrudeGeometry([body,leaf],{depth:.034,bevelSize:.007,bevelThickness:.007,bevelSegments:2}),0,6.66,9.45,forum);
 for(const [mat,geos] of batches){
   const geometry=mergeGeometries(geos);
   // A warm overhead wash attenuates down the sides of the fittings.
   // Tint the night-time fill with the same falloff as the diffuse finish.
   if([warm,bark,wood,leather].includes(mat)){
     const p=geometry.attributes.position,n=geometry.attributes.normal,values=[];
     for(let i=0;i<p.count;i++){
       const height=p.getY(i)-4.5;
       const key=.33*n.getX(i)+.49*n.getY(i)+.21*n.getZ(i);
       const falloff=.48+.52*T.MathUtils.smoothstep(height,0,.52);
       const value=Math.max(.23,.76+key)*falloff;
       values.push(value,value,value);
     }
     geometry.setAttribute('color',new T.Float32BufferAttribute(values,3));
     mat.vertexColors=true;
     mat.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
         '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
     };
     mat.customProgramCacheKey=()=> 'ApplePlanting1';
   }
   const mesh=new T.Mesh(geometry,mat);
   mesh.name='Apple | '+mat.name;
   mesh.castShadow=!mat.transparent&&![led,logo,display,video].includes(mat);
   mesh.receiveShadow=mesh.castShadow;
   if(mat===entry)mesh.renderOrder=5;
   if(mat===contact)mesh.renderOrder=-1;
   group.add(mesh);
 }
 function update(day,night){
   for(const [mat,dayLevel,dark] of panes)mat.opacity=T.MathUtils.lerp(dark,dayLevel,day);
   for(const [mat,a,b] of lights)mat.emissiveIntensity=T.MathUtils.lerp(a,b,Math.max(night,1-day));
 }
 update(1,0);
 return update;
}
