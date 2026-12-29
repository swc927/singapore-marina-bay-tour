// Photograph corners in native Commons pixels, TL TR BL BR. These are
// building signs as photographed. Dates and credits in TOWERLOGOS.md.
import * as T from 'three';

const crops={
 dbs:['30',796,311,973,330,796,368,973,394],
 dbsN:['09',3062,902,3219,921,3062,970,3219,994],
 hsbc:['30',1283,357,1500,364,1283,411,1500,418],
 hsbcN:['09',3494,912,3704,911,3494,970,3704,971],
 sc:['30',1417,645,1665,663,1417,744,1665,764],
 scN:['09',3723,1173,3961,1188,3723,1277,3961,1286],
 citi:['09',4257,1311,4355,1311,4257,1387,4355,1384],
 mufg:['26',618,1006,713,1008,618,1029,713,1032],
 ntuc:['28',178,39,318,37,178,129,318,126],
 ntucN:['32',3247,1264,3357,1249,3247,1363,3357,1345],
 oue:['28',563,389,668,413,563,440,668,470],
 oueN:['32',3577,1601,3703,1599,3577,1649,3703,1647],
 bofa:['26',1368,1127,1476,1133,1368,1155,1476,1161],
 singaporeLand:['26',2524,316,2776,296,2524,360,2776,340],
 myp:['26',2722,389,2867,413,2722,439,2867,464],
 mypSide:['26',2615,443,2693,407,2615,478,2693,442],
 mypN:['32',5304,1385,5381,1384,5304,1428,5381,1425],
 capita:['26',2391,716,2524,734,2391,762,2524,779],
 wework:['26',2590,755,2714,766,2590,789,2714,800],
 weworkN:['32',5297,1642,5404,1641,5297,1675,5404,1674],
 capitaN:['32',5432,1357,5532,1363,5432,1406,5532,1412],
 maybank:['31',5122,1449,5302,1436,5122,1483,5302,1470],
 maybankN:['32',5835,1319,5921,1340,5835,1341,5921,1363],
 boc:['32',5627,1314,5709,1299,5627,1353,5709,1337],
 jpm:['31',4676,1372,4807,1350,4676,1410,4807,1389],
 jpmN:['32',4468,1131,4583,1131,4468,1163,4583,1164],
 uob:['31',5798,1026,5834,1025,5798,1097,5834,1096],
 uobN:['32',5268,1076,5297,1070,5268,1122,5297,1115]
};

// Keep a small border around each extract for mip filtering. Linear
// sampling interpolates the original sign corners on its fitted plane.
export const atlasSize=[1024,512];
export function signRegions(){
 let x=0,y=0,h=0;
 const regions={};
 for(const [key,[photo,...pts]] of Object.entries(crops)){
   const xs=pts.filter((_,i)=>i%2===0),ys=pts.filter((_,i)=>i%2);
   const left=Math.min(...xs)-5,top=Math.min(...ys)-5;
   const width=Math.max(...xs)-left+6,height=Math.max(...ys)-top+6;
   if(x+width>atlasSize[0]){x=0;y+=h;h=0}
   if(y+height>atlasSize[1])throw Error('Skyline sign atlas overflow');
   const uv=pts.map((v,i)=>i%2?1-(y+v-top)/atlasSize[1]:(x+v-left)/atlasSize[0]);
   regions[key]={photo,extract:{left,top,width,height},x,y,uv};
   h=Math.max(h,height);x+=width
 }
 return regions
}

// OSM way and face endpoints, fraction from the left when seen from
// outside, centre elevation, width and height (approximate metres).
export const panels=[
 ['dbs','dbsN',116905041,0,2,.36,229,34,9.9],
 ['hsbc','hsbcN',116905042,4,0,.43,237,25,6],
 ['sc','scN',116905040,2,3,.54,173,30,11],
 [null,'citi',407941841,0,1,.72,216,10,7],
 ['mufg',null,463857946,8,9,.33,202.7,25,4.5],
 ['ntuc','ntucN',172915350,19,20,.58,155.8,24,13],
 ['oue','oueN',679032154,2,3,.19,94.9,16.4,5.6],
 ['bofa',null,679032154,1,2,.50,90,14,3.6],
 ['singaporeLand',null,46595418,2,3,.5,184.5,32,5.3],
 ['myp',null,406900505,3,4,.5,139.6,19,5.5],
 ['mypSide','mypN',406900505,4,5,.54,139.6,12.3,5.2],
 ['capita',null,46595384,5,6,.5,90.4,12,4.6],
 ['wework','weworkN',46595384,3,5,.5,90.4,10.7,3.35],
 [null,'capitaN',106193384,2,3,.25,167.9,15,6],
 ['maybank','maybankN',1075240988,5,0,.5,164.5,13.7,3.5],
 [null,'boc',172916312,21,22,.5,164,8.95,3.45],
 ['jpm','jpmN',1157548672,4,5,.5,256.6,21.7,5.8],
 ['uob','uobN',1566728335,27,28,.5,275.5,3.6,5.45]
];
export const signLayer='Photograph elevations crowns';
// Keep the lower window samples at their original UVs. Their upper
// strips already contain a blurry copy of these signs.
export const crownStart={116905041:218,116905042:226,116905040:161,679032154:88,172915350:148};

export function makeSigns(rings){
 const regions=signRegions(),g=new T.BufferGeometry();
 const pos=[],uv=[],uv1=[],gain=[],indices=[];
 for(const [day,night,id,i,j,u,h,w,height] of panels){
   const ring=rings.get(id);
   if(!ring)continue;
   const clockwise=T.ShapeUtils.isClockWise(ring);
   const left=ring[clockwise?j:i],right=ring[clockwise?i:j];
   const axis=new T.Vector3(right.x-left.x,0,left.y-right.y).normalize();
   const centre=new T.Vector3(T.MathUtils.lerp(left.x,right.x,u),1.5+h,-T.MathUtils.lerp(left.y,right.y,u));
   centre.addScaledVector(new T.Vector3(-axis.z,0,axis.x),.52);
   const off=pos.length/3;
   for(const k of [2,3,0,1]){
     const point=centre.clone().addScaledVector(axis,(k%2-.5)*w);
     point.y+=height*(k<2?.5:-.5);
     pos.push(...point.toArray());
     uv.push(...regions[day||night].uv.slice(k*2,k*2+2));
     uv1.push(...regions[night||day].uv.slice(k*2,k*2+2));
     gain.push(day?1.32:.83,night?1.15:.19,k)
   }
   indices.push(off,off+1,off+2,off+2,off+1,off+3)
 }
 g.setIndex(indices);
 for(const [key,data,width] of [['position',pos,3],['uv',uv,2],['uv1',uv1,2],['color',gain,3]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,width));
 g.computeVertexNormals();
 return g
}

export function mountSigns(parent,g,photos){
 const atlas=photos.crowns;
 if(atlas){atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4}
 const uniforms={plate:{value:atlas||null},light:{value:new T.Vector2(1,0)}};
 const mat=new T.ShaderMaterial({
   uniforms,vertexColors:true,transparent:true,depthWrite:false,
   vertexShader:`
     attribute vec2 uv1;
     varying vec2 dayUV,nightUV,gain,localUV;
     void main(){
       dayUV=uv; nightUV=uv1; gain=color.xy;
       localUV=vec2(mod(color.z,2.),floor(color.z*.5));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform sampler2D plate;
     uniform vec2 light;
     varying vec2 dayUV,nightUV,gain,localUV;
     void main(){
       vec3 d=texture2D(plate,dayUV).rgb*gain.x;
       vec3 n=texture2D(plate,nightUV).rgb*gain.y;
       vec2 edge=min(localUV,vec2(1.)-localUV);
       float mask=smoothstep(0.,.045,min(edge.x,edge.y*.42));
       gl_FragColor=vec4(mix(d*(.32+.68*light.x),n,smoothstep(0.,.85,light.y)),mask);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 });
 const mesh=new T.Mesh(g,mat);
 mesh.name=signLayer;mesh.visible=!!atlas;
 parent.add(mesh);
 return (d,n)=>uniforms.light.value.set(d,n)
}
