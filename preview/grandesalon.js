// Grande 27M, main saloon, pantry, cockpit and upper deck.
// Geometry follows the builder's five-cabin plan and the reference rooms.
// Leave the companionways open, including the continuous starboard aisle.
import * as T from 'three';
import {cabinLight} from './cabinlight.js';

export function buildSalon({m,box,rod,ball,mesh,block}){
 const main=2.4,fly=4.96,pi=Math.PI,side=[-1,1];
 const {glass,black,light,gold}=m;
 const cabin=cabinLight({m});
 const {down,lamp,marble,porcelain}=cabin;
 let {chrome,leather,oak,walnut,ivory,carpet,lacquer}=cabin;
 const lavender=0xb4afbb,ice=0x9ab5c5,amber=0xe2b44c,ink=0x261c1c;
 // Local contact darkening under the loose furniture. The sea's shadow
 // camera covers much larger distances than the gap below a chair leg.
 const rgba=new Uint8Array(64*64*4);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
   const x=Math.abs(i-31.5)/32,z=Math.abs(j-31.5)/32;
   const intensity=(1-x**3)**2*(1-z**3)**2;
   rgba.set([255,255,255,Math.round(132*intensity)],4*(j*64+i));
 }
 const map=new T.DataTexture(rgba,64,64);map.needsUpdate=true;map.magFilter=T.LinearFilter;
 const shade=new T.MeshBasicMaterial({map,color:0x311e0f,transparent:true,depthWrite:false});
 function solid(y,x,z,w,d){
   block(y,x-w*.5,x+w*.5,z-d*.5,z+d*.5);
   const contact=mesh(shade,new T.PlaneGeometry(w+.384,d+.384));
   contact.position.set(x,y+(y===main?.024:.018),z);contact.rotation.x=-pi/2;
 }
 const post=(mat,x,y,z,r,h,n=12)=>rod(mat,[x,y,z],[x,y+h,z],r,n);
 function at(x,y,z,a=0){
   const c=Math.cos(a),s=Math.sin(a);
   const pt=(u,v,w)=>[x+u*c+w*s,y+v,z+w*c-u*s];
   return {
     b:(mat,u,v,w,l,h,d,r=0)=>box(mat,...pt(u,v,w),l,h,d,r,a),
     o:(mat,u,v,w,l,h,d)=>{const ob=ball(mat,...pt(u,v,w),l,h,d);ob.rotation.y=a;return ob},
     line:(mat,from,to,r)=>rod(mat,pt(...from),pt(...to),r,7),
     floor:(l,d)=>solid(y,x,z,l*Math.abs(c)+d*Math.abs(s),l*Math.abs(s)+d*Math.abs(c))
   };
 }
 function sofa(x,y,z,a,w,n,depth,pillows){
   const {b,o,floor}=at(x,y,z,a);
   floor(w,depth);
   b(ink,0,.094,0,w-.095,.17,depth-.10,.025);
   b(leather,0,.226,0,w,.166,depth,.053);
   for(let i=0;i<n;i++){
     const width=w/n,u=(i+.5)*width-w/2,back=-depth/2;
     b(leather,u,.351,.068,width-.009,.169,depth-.132,.076);
     b(leather,u,.599,back+.122,width-.011,.555,.195,.086).rotateX(-.125);
     if(pillows){
       // Inset leather buttons either side of the throw cushion.
       for(const s of side)if(width>.77)o(m.sand,u+s*width*.34,.692,back+.213,.018,.018,.009);
       b(pillows[i%pillows.length],u,.565,back+.29,Math.min(width*.78,.465),.298,.145,.071)
         .rotateX(-.325).rotateZ(.072*(i%3-1));
     }
   }
 }
 function books(x,y,z){
   for(let j=0;j<3;j++){
     const angle=.11*j-.13,dx=.194-j*.012,dz=.278-j*.016;
     box([ink,0xb8552d,black][j],x,y+.014+j*.031,z,dx,.028,dz,0,angle);
     box(ivory,x,y+.014+j*.031,z,dx+.002,.021,dz+.002,0,angle);
   }
   box(m.sand,x,y+.092,z,.108,.004,.115,0,.09);
 }
 // A curved upholstered chair shell rises from the front lip into a high back.
 function chair(x,z,a,dining){
   const {b,o,line,floor}=at(x,main,z,a);
   const width=dining?.241:.354,height=dining?.777:.99;
   const mat=dining?leather:lavender;
   const geom=new T.LatheGeometry([
     [width*.65,.35],[width*.87,.42],[width*.91,height-.058],
     [width*.962,height],[width*1.05,height],[width*1.105,height-.048],
     [width*1.07,.42],[width*.88,.303],[width*.65,.35]
   ].map(p=>new T.Vector2(...p)),20,dining?pi*.628:pi*.42,dining?pi*.744:pi*1.16);
   const pos=geom.attributes.position;
   for(let i=0;i<pos.count;i++){
     const angle=Math.atan2(pos.getX(i),-pos.getZ(i));
     const rise=Math.pow((1+Math.cos(angle))/2,dining?1:4);
     if(pos.getY(i)>.53)pos.setY(i,pos.getY(i)-(height-.52)*(1-rise));
     pos.setZ(i,pos.getZ(i)*1.04+.035);
   }
   geom.computeVertexNormals();
   const shell=mesh(mat,geom);
   shell.position.set(x,main,z);shell.rotation.y=a;
   floor(width*2.08,width*2);
   if(dining){
     b(mat,0,.425,.033,width*1.94,.117,width*1.97,.055);
     for(const s of side)for(const t of side)line(ink,[s*.19,.012,t*.19],[s*.144,.405,t*.143],.022);
   }else{
     o(mat,0,.385,.067,width*.955,.106,width);
     o(mat,0,.31,.03,width*.913,.078,width*.994);
     for(const s of side)for(const t of side)line(ink,[s*.215,.022,t*.219],[s*.115,.31,t*.085],.029);
   }
 }
 // Main saloon, looking from the open sliding doors to the dining area.
 box(carpet,0,main+.009,4.94,4.28,.018,3.97);
 box(oak,0,main+.006,1.392,4.28,.012,3.12);
 box(gold,0,main+.016,2.952,4.27,.009,.014);
 for(const s of side){
   const x=s*2.114;
   box(oak,x,3.594,3.43,.093,2.34,.43,.026);
   box(ink,x-s*.052,3.574,3.43,.02,2.26,.398);
   box(oak,x,4.59,s>0?3.48:2.81,.106,.218,s>0?6.94:5.61);
   box(ink,x-s*.06,4.603,s>0?5.042:4.64,.028,.057,s>0?2.56:1.79,.012);
   box(oak,x,2.511,3.47,.098,.208,6.95);
   for(const z of [1.67,s>0?5.08:4.64]){
     // Folded Venetian blinds. Leave the sea view open below the valance.
     for(let j=0;j<6;j++)box(ink,x,4.472-j*.032,z,.073,.01,z>3?(s>0?2.76:1.86):2.93).rotateZ(.23*s);
   }
   if(s<0)continue;
   box(oak,s*1.805,3.56,6.826,.75,2.31,.171,.026);
   box(ink,s*1.4,3.573,6.831,.096,2.288,.175,.019);
   box(glass,s*1.67,3.495,6.946,.745,2.109,.021);
   box(chrome,s*1.288,3.488,6.946,.035,2.125,.04);
   post(chrome,s*1.337,3.206,6.897,.015,.438);
   block(main,1.271,2.21,6.70,6.99);
 }
 // Cut out the stair on the port side of the door.
 box(oak,-1.235,3.562,6.283,.07,2.318,1.337);
 box(oak,-1.713,3.562,5.61,1.017,2.318,.075);
 block(main,-2.21,-1.20,5.58,6.98);
 box(chrome,-1.192,3.488,6.946,.035,2.125,.04);
 box(ink,.455,4.604,6.895,3.42,.178,.144,.032);
 box(chrome,0,2.415,6.868,2.84,.025,.086);
 box(ink,0,4.659,3.423,4.29,.098,.454);
 // Inset ceiling cove and downlights.
 for(const x of [-1.437,1.838]){
   box(ivory,x,4.69,x<0?4.56:5.11,.513,.088,x<0?2.01:3.065,.038);
   down(x*.852,4.659,x<0?4.56:5.11,.019,.095,0,x<0?1.96:2.91);
   box(light,x*.852,4.659,x<0?4.56:5.11,.017,.014,x<0?1.96:2.91);
 }
 for(const z of [1.39,3.957,5.103,6.206]){
   for(const x of [-1.82,1.82,...(z===5.103?[-.63,0,.63]:[])]){
     if(x<0&&z>5.6)continue;
     post(black,x,4.62,z,.062,.155);
     post(light,x,4.614,z,.037,.014);
     down(x,4.614,z,.037,.47);
   }
 }
 // A three-sided arrangement with two chaises facing each other.
 sofa(-1.637,main,4.584,pi/2,1.905,2,.882,[m.sand,ivory]);
 for(const s of side){
   sofa(s>0?-.49:-.644,main,4.79+s*1.396,s>0?pi:0,s>0?1.29:1.363,2,.856,[ink,walnut]);
   chair(1.739,4.9+s*1.069,-pi/2-s*.213,false);
 }
 const tableX=-.442,tableZ=4.775;
 solid(main,tableX,tableZ,.878,1.24);
 ball(m.stone,tableX,main+.181,tableZ,.341,.192,.495);
 const oval=mesh(porcelain,new T.SphereGeometry(1,40,14));
 oval.position.set(tableX,main+.289,tableZ);oval.scale.set(.455,.085,.632);
 post(ink,-.444,main+.363,4.534,.143,.023,32);
 post(gold,-.444,main+.386,4.534,.139,.003,32);
 post(lacquer,-.444,main+.389,4.534,.132,.006,32);
 for(const s of side){
   post(ivory,-.444+s*.059,main+.397,4.534,.049,.008);
   post(ivory,-.444+s*.059,main+.409,4.534,.032,.058,16);
   post(gold,-.444+s*.059,main+.467,4.534,.033,.006,16);
   post(ink,-.444+s*.059,main+.473,4.534,.029,.001,16);
 }
 books(-.442,main+.365,4.986);
 // Low bevelled drinks cabinet and reading lamp opposite the sofa.
 solid(main,1.778,4.885,.663,.743);
 post(ink,1.778,2.421,4.885,.305,.077);
 post(ivory,1.778,2.491,4.885,.336,.451,24);
 post(lacquer,1.778,2.949,4.885,.342,.049,24);
 books(1.778,2.999,4.885);
 post(black,2.026,2.421,4.107,.013,1.348);
 rod(black,[2.026,3.768,4.107],[1.669,3.768,4.107],.013);
 box(black,1.682,3.765,4.107,.249,.074,.096,.021);
 box(light,1.682,3.73,4.107,.184,.011,.071);
 post(ink,-1.043,2.412,6.763,.147,.066);
 post(chrome,-1.043,2.466,6.763,.018,1.41);
 post(light,-1.043,3.66,6.763,.079,.419);
 lamp(-1.043,3.866,6.763,.079);
 lamp(1.682,3.73,4.107,.045,.156);
 post(gold,-1.043,3.851,6.763,.083,.035);
 // Eight seats, stone-tipped fittings and the cluster of glass pendant rods.
 const tx=-.575,tz=1.761;
 solid(main,tx,tz,1.823,.862);
 for(const s of side){
   box(walnut,tx+s*.574,2.799,tz,.104,.774,.676,.044);
   box(gold,tx+s*.574,2.461,tz,.128,.045,.703,.016);
   for(let j=-1;j<=1;j++)chair(tx+j*.561,tz+s*.594,s>0?pi:0,true);
   chair(tx+s*1.105,tz,s*pi*-.5,true);
 }
 box(walnut,tx,3.195,tz,1.897,.068,.874,.033);
 box(lacquer,tx,3.231,tz,1.889,.013,.867,.006);
 for(const s of side){
   post(gold,tx-.517+s*.078,3.237,tz,.066,.048);
   for(const t of side)rod(gold,[tx-.517+s*.078+t*.067,3.28,tz],[tx-.517+s*.078,3.553+s*.051,tz],.006,6);
 }
 for(let j=0;j<15;j++){
   const angle=j*2.4,r=.147+j*.026,x=tx+Math.cos(angle)*r,z=tz+Math.sin(angle)*r*.46;
   const h=.224+.227*(.5+.5*Math.sin(j*7.23));
   post(chrome,x,4.648,z,.029,.105);
   post(light,x,4.653-h,z,.026,h);
   down(x,4.653-h,z,.037,.069);
 }
 // Ventilated side cupboards flanking the stair down to the guest cabins.
 for(const s of side){
   box(oak,s*1.392,2.407,-2.61,1.554,.014,4.806);
   box(walnut,s*.709,3.554,-1.931,.114,2.309,3.331);
   solid(main,s*.709,-1.931,.114,3.331);
   box(light,s*.77,2.485,-1.936,.012,.029,3.273);
   for(const z of [-.32,-1.352,-2.4,-3.515]){
     box(gold,s*.77,3.548,z,.008,2.298,.01);
   }
   for(const z of [-1.153,-2.817,-4.38]){
     post(chrome,s*1.332,4.689,z,.062,.049);
     post(light,s*1.332,4.686,z,.048,.017);
     down(s*1.332,4.686,z);
   }
 }
 box(oak,0,2.407,-4.356,1.24,.014,1.475);
 for(const z of [-.915,-2.465]){
   box(oak,.951,3.556,z,.344,2.308,1.538,.036);
   box(lacquer,1.122,3.374,z,.019,.905,1.473,.008);
   box(ivory,1.122,3.375,z,.021,.774,1.346);
   box(m.stone,1.127,3.375,z,.017,.638,1.175);
   // Fine brass inlay over the two stone panels along the passage.
   for(let k=0;k<4;k++)rod(gold,[1.138,3.152+.075*k,z-.448],[1.138,3.367+.075*k,z+.455],.0029,5);
 }
 solid(main,.953,-1.71,.355,3.103);
 // Galley, two-tone cabinetry, veined worktop and pantry appliances.
 box(walnut,-1.495,2.418,-2.65,1.327,.011,4.607);
 box(ink,-1.914,2.893,-2.567,.477,.885,4.602);
 solid(main,-1.91,-2.567,.546,4.61);
 box(marble,-1.91,3.356,-2.549,.558,.04,4.597,.015);
 box(marble,-2.132,3.631,-2.567,.076,.543,4.592);
 box(lacquer,-1.983,4.239,-2.57,.381,.755,4.615);
 for(let j=0;j<7;j++){
   const z=-.607-j*.641;
   if(j!==2){
     box(ivory,-1.657,2.918,z,.045,.791,.633,.01);
     rod(chrome,[-1.624,3.252,z-.172],[-1.624,3.252,z+.172],.011,8);
   }
   box(j<3?oak:ivory,-1.758,4.232,z,.087,.725,.634,.022);
 }
 box(light,-1.799,3.853,-2.55,.027,.014,4.415);
 lamp(-1.799,3.853,-2.55,.028,0,4.415);
 box(black,-1.863,3.379,-1.915,.417,.008,.625,.003);
 for(const s of side){
   const burner=mesh(chrome,new T.TorusGeometry(.104,.004,4,24));
   burner.rotation.x=pi/2;burner.position.set(-1.862,3.385,-1.915+s*.151);
 }
 // Oven door, vent, pull and controls.
 box(chrome,-1.659,2.927,-1.89,.051,.743,.631);
 box(black,-1.624,2.918,-1.89,.032,.541,.598,.012);
 box(cabin.tint,-1.605,2.908,-1.89,.011,.357,.435);
 rod(chrome,[-1.583,3.161,-2.12],[-1.583,3.161,-1.665],.018);
 for(const s of side)rod(black,[-1.64,3.237,-1.89+s*.2],[-1.598,3.237,-1.89+s*.2],.024);
 // Inset sink and arched mixer.
 box(chrome,-1.894,3.387,-3.327,.374,.021,.73,.01);
 box(m.stone,-1.89,3.398,-3.327,.314,.012,.673,.006);
 for(const s of side)box(black,-1.89,3.407,-3.327+s*.159,.292,.008,.292,.004);
 post(chrome,-2.061,3.389,-3.327,.019,.226);
 rod(chrome,[-2.061,3.606,-3.327],[-1.901,3.605,-3.327],.017);
 post(chrome,-1.903,3.569,-3.327,.017,.047);
 box(lacquer,-1.288,3.57,-4.794,1.136,2.268,.496,.042);
 solid(main,-1.288,-4.794,1.136,.496);
 for(const s of side){
   box(cabin.steel,-1.288+s*.262,3.52,-4.549,.511,2.09,.081,.031);
   post(chrome,-1.288+s*.052,3.17,-4.469,.014,.771);
 }
 // Outside the glass, use the deck finishes with their open sky reflection.
 ({chrome,leather,oak,walnut,ivory,carpet,lacquer}=m);
 // Aft cockpit. Canvas cushions, twin pedestal table with a bright edge,
 // a tea tray and a glazed three-candle lantern on ball feet.
 function pedestal(x,y,z){
   post(chrome,x,y+.004,z,.124,.024);
   post(chrome,x,y+.018,z,.059,.724);
 }
 sofa(0,main,10.656,pi,3.616,5,.787,[ivory,ice,amber]);
 for(const s of side){
   sofa(s*1.479,main,9.855,-s*pi/2,.807,1,.654,[amber]);
   pedestal(s*.663,main,9.886);
   box(ivory,s*1.507,2.524,10.693,.679,.243,.843,.068);
 }
 box(oak,0,3.16,9.878,2.245,.078,.862,.037);
 box(chrome,0,3.154,9.878,2.251,.017,.868,.008);
 solid(main,0,9.878,2.251,.866);
 post(ink,-.49,3.201,9.862,.185,.031,20);
 for(const s of side){
   post(ivory,-.493+s*.069,3.227,9.865,.054,.012);
   post(gold,-.493+s*.069,3.244,9.865,.037,.063);
   post(ivory,-.493+s*.069,3.31,9.865,.039,.008);
   post(ink,-.493+s*.069,3.315,9.865,.035,.004);
   for(const t of side)ball(gold,.534+s*.178,3.22,9.874+t*.09,.017,.021,.017);
 }
 box(lacquer,.534,3.262,9.874,.443,.049,.263,.009);
 box(glass,.534,3.461,9.874,.441,.377,.261);
 for(let i=-1;i<=1;i++){
   const top=3.504+i*.039;
   post(ivory,.534+i*.123,3.285,9.874,.042,top-3.285);
   ball(light,.534+i*.123,top+.014,9.874,.005,.015,.005);
 }
 for(const x of [-.74,.74])for(const z of [7.486,8.831,10.412]){
   post(black,x,4.688,z,.069,.045);post(light,x,4.686,z,.051,.008);
 }
 // Upper deck looking forward from the stern. Two broad loungers with a
 // rounded central section, then the aft sofa, U-banquette and port wet bar.
 solid(fly,0,9.879,4.373,1.974);
 box(ivory,0,5.088,9.889,4.372,.258,1.907,.11);
 for(const s of side){
   box(leather,s*1.47,5.281,9.889,1.425,.203,1.963,.091);
   box(leather,s*1.47,5.411,9.171,1.312,.111,.515,.053);
   box(amber,s*1.495,5.518,9.442,.508,.136,.274,.067).rotation.x=-.33;
   box(ice,s*.429,5.446,9.385,.573,.162,.336,.08).rotation.x=-.22;
 }
 box(leather,0,5.281,9.887,1.466,.201,1.968,.092);
 ball(leather,0,5.268,9.014,.736,.111,.337);
 sofa(1.219,fly,7.194,0,2.126,3,.928,[amber,ice,ivory]);
 sofa(1.848,fly,5.023,-pi/2,2.487,3,.755,[m.sand,ice,ivory]);
 for(const s of side)sofa(.936,fly,5.021+s*.874,s===1?pi:0,1.045,2,.72);
 pedestal(1.009,fly,5.022);
 box(walnut,1.009,5.724,5.022,.791,.073,1.028,.035);
 solid(fly,1.009,5.022,.791,1.028);
 // Wet bar, glass washer, tap, three polished swivel stools.
 solid(fly,-1.268,3.818,.769,1.729);
 box(ivory,-1.268,5.447,3.818,.725,.974,1.66,.091);
 box(walnut,-1.265,5.945,3.818,.796,.088,1.727,.039);
 box(chrome,-1.255,5.997,3.375,.403,.021,.408,.01);
 box(m.stone,-1.255,6.009,3.375,.346,.014,.347,.006);
 post(chrome,-1.529,5.975,3.375,.018,.277);
 rod(chrome,[-1.529,6.236,3.375],[-1.316,6.236,3.375],.018);
 for(const x of [-1.462,-1.157]){
   box(lacquer,x,5.469,4.651,.273,.577,.022,.01);
   post(chrome,x,5.366,4.673,.008,.206,7);
 }
 for(let i=0;i<3;i++){
   const z=3.292+i*.528,x=-.644;
   post(chrome,x,fly,z,.154,.036);
   post(chrome,x,4.99,z,.045,.687);
   post(ink,x,5.679,z,.185,.043,20);
   post(leather,x,5.725,z,.187,.07,20);
   const hoop=mesh(chrome,new T.TorusGeometry(.157,.01,6,23));
   hoop.rotation.x=pi/2;hoop.position.set(x,5.271,z);
   solid(fly,x,z,.37,.37);
 }
 for(const s of side){
   box(ivory,s*1.061,5.314,2.327,1.014,.691,.572,.073);
   box(leather,s*1.061,5.683,2.327,1.046,.158,.652,.07);
   box(leather,s*1.061,5.966,2.599,1.031,.452,.17,.068).rotation.x=.089;
   solid(fly,s*1.061,2.327,1.046,.713);
 }
 // The raised pilothouse. The chair position is left for a standing visitor.
 box(carpet,0,4.968,-.816,3.20,.016,4.525);
 box(walnut,0,5.37,-3.497,2.814,.812,1.189,.042);
 box(black,0,5.793,-3.487,2.881,.086,1.312,.039);
 solid(fly,0,-3.521,2.861,1.649);
 for(let j=0;j<8;j++)box(ink,.545,5.247+j*.032,-2.894,.653,.011,.026);
 sofa(-1.041,fly,-1.55,pi/2,1.798,2,.791);
 // Instrument binnacle, triple displays, twin engine levers and hand wheel.
 box(ivory,.466,5.939,-3.069,1.793,.243,.684,.06);
 box(black,.466,6.091,-3.019,1.727,.069,.579,.032);
 const tilt=-.383;
 box(black,.466,6.29,-3.108,1.716,.477,.141,.053).rotation.x=tilt;
 for(let j=-1;j<=1;j++){
   const x=.466+j*.544;
   box(m.screen,x,6.327,-3.022,.461,.313,.038,.018).rotation.x=tilt;
   const face=at(x,6.327,-3.022);
   // Instrument grid, concentric radar rings and radial marks.
   const detail=(mat,dx,dy,w,h,rot=0)=>{
     face.b(mat,dx,dy*Math.cos(tilt)-.023*Math.sin(tilt),dy*Math.sin(tilt)+.023*Math.cos(tilt),w,h,.003)
       .rotateX(tilt).rotateZ(rot);
   };
   if(j===0){
     for(let n=0;n<19;n++){
       const a=2*pi*n/19;
       detail(n<7?light:chrome,.109*Math.cos(a),.109*Math.sin(a),.014,.004,a);
     }
     detail(light,.029,.026,.109,.004,.675);
   }else if(j===-1){
     for(const r of [.037,.074,.113]){
       const ring=mesh(chrome,new T.TorusGeometry(r,.0019,4,24));
       ring.rotation.x=tilt;ring.position.set(x,6.336,-3.001);
     }
     detail(light,-.034,.033,.095,.004,-.767);
     for(let n=0;n<5;n++)detail(light,.092*Math.sin(n*3.45),.061*Math.sin(2*n),.007,.007);
   }else{
     for(let n=0;n<9;n++){
       const height=.096+.068*Math.sin(1.188*n);
       detail(n===6?light:chrome,-.16+n*.04,height*.5-.078,.021,height);
     }
   }
   for(let n=-2;n<=2;n++)post(n===0?light:chrome,x+.044*n,6.131,-2.865,.012,.014,7);
 }
 for(const s of side){
   const x=1.102+s*.041;
   rod(chrome,[x,6.117,-2.82],[x,6.212,-2.87],.009);
   ball(ink,x,6.212,-2.87,.027,.024,.044);
 }
 const wheel=mesh(ink,new T.TorusGeometry(.193,.019,8,40));
 wheel.position.set(.54,6.04,-2.42);
 rod(chrome,[.54,6.04,-2.817],[.54,6.04,-2.413],.045,15);
 for(let i=0;i<5;i++){
   const a=(i*.4+.5)*pi;
   box(chrome,.54+.111*Math.cos(a),6.04+.111*Math.sin(a),-2.423,.152,.023,.019,.007).rotation.z=a;
 }
 rod(ink,[.54,6.04,-2.431],[.54,6.04,-2.384],.054,16);
 rod(chrome,[.54,6.04,-2.383],[.54,6.04,-2.38],.025,16);
}
