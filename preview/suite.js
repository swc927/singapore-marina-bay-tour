import * as T from 'three';
import {studio} from './suiteprops.js';

const gold=0xd0a15e,dark=0x32201c,oak=0x81523c,linen=0xfffbf4,ivory=0xf9eddc;
const wall=0xe8d6bd,stone=0xf9f3ed,teal=0x305f65,lacquer=0x27191a;
const V=T.Vector3;

export function createSuite(cache){
 const group=new T.Group(),night={value:0},art=studio(group,night,cache);
 group.name='Sands Premier · two furnished examples';
 const {box:b,post:p,orb:o,flush}=art.batch(),doors=[],bounds=[];
 function block(x,z,w,d,height=2.76){bounds.push([x-w/2,x+w/2,z-d/2,z+d/2,height])}
 function shadow(x,z,w,d,y=.005){b(x,y,z,w,.001,d,0xffffff,'shadow')}
 function divider(x,z,w,d,col=wall,finish='weave'){
   b(x,1.38,z,w,2.76,d,col,finish);
   b(x,.063,z,w+.019,.126,d+.019,dark,'wood');
   b(x,.13,z,w+.021,.008,d+.021,gold,'brass');
   block(x,z,w,d)
 }
 function light(x,z){p(x,2.692,z,.11,.018,.11,gold,'brass');p(x,2.68,z,.083,.013,.083,ivory,'light')}
 b(0,2.80,3.8,9.15,.08,12.6,ivory);
 b(0,-.05,-1.2,9,.1,2.4,0x9e7456,'carpet');
 for(const z of [-.27,-.33,-2.07,-2.13])b(0,.002,z,9,.003,.017,0xd4b483);
 divider(0,-2.44,9.10,.08,dark,'wood');
 for(let i=-4;i<=4;i++){
   b(i,1.40,-2.389,.932,2.37,.024,i%2?0x966441:0x82543a,'wood');
   b(i+.5,1.42,-2.387,.014,2.55,.026,gold,'brass');
   if(i%2===0){
     b(i,1.50,-2.355,.112,.72,.07,dark);
     b(i,1.5,-2.319,.07,.59,.066,ivory,'light',.018);
     light(i,-1.5)
   }
 }
 for(const x of [-4.54,4.54])divider(x,3.8,.08,12.4);
 divider(0,5,.08,10);
 block(0,10.05,9,.1);

 function entry(x,twin){
   const center=x+3.50;
   divider(x+1.445,0,2.89,.11,oak,'wood');divider(x+4.305,0,.39,.11,oak,'wood');
   b(center,2.52,0,1.22,.48,.11,oak,'wood');
   for(const s of [-1,1]){
     b(center+s*.583,1.15,0,.069,2.30,.185,dark,'wood');
     b(center+s*.548,1.15,-.089,.008,2.30,.018,gold,'brass')
   }
   b(center,2.29,0,1.21,.09,.189,dark,'wood');
   b(center,2.22,0,1.10,.038,.081,gold,'brass');
   b(center,.005,0,1.19,.01,.16,gold,'brass');
   // A pictogram instead of a fabricated hotel room number.
   const sign=center-.87;
   b(sign,1.42,-.085,.29,.215,.045,dark,'wood');
   for(const side of twin?[-1,1]:[0]){
     b(sign+side*.056,1.423,-.113,twin?.091:.166,.086,.02,gold,'brass');
     b(sign+side*.056,1.461,-.127,twin?.07:.133,.021,.012,ivory,'light')
   }
   p(sign-.32,1.55,-.18,.072,.53,.072,ivory,'light');
   const hinge=new T.Group();group.add(hinge);hinge.position.set(center-.544,0,0);
   const door=art.batch(hinge);
   door.box(.543,1.102,0,1.086,2.204,.075,0x60402f,'wood');
   for(const s of [-1,1]){
     door.box(.54,1.15,s*.041,.85,1.79,.009,oak,'wood');
     for(const dx of [.085,.999])door.box(dx,1.15,s*.047,.008,2.02,.009,gold,'brass');
     door.box(.959,1.12,s*.05,.08,.296,.026,dark);
     door.box(.959,1.04,s*.09,.056,.056,.119,gold,'brass');
     door.box(.897,1.04,s*.148,.165,.035,.032,gold,'brass');
     door.box(.54,1.62,s*.057,.022,.023,.018,gold,'brass')
   }
   door.flush();doors.push({center,hinge});
 }
 function bath(x){
   b(x+2.25,-.05,1.85,4.5,.10,3.7,stone,'marble');
   for(let i=1;i<6;i++)b(x+2.24,.0004,i*.61,4.44,.0008,.003,0xcab9ad);
   divider(x+2.805,.56,.09,1.12,stone,'marble');
   divider(x+2.805,3,.09,1.30,stone,'marble');
   b(x+2.805,2.55,1.74,.09,.42,1.26,stone,'marble');
   divider(x+1.41,3.625,2.82,.09,stone,'marble');
   b(x+.065,1.38,1.80,.043,2.76,3.56,stone,'marble');
   b(x+1.39,1.38,.073,2.72,2.76,.033,stone,'marble');
   for(const i of [0,1]){
     let cx=x+.73+1.20*i;
     // Floating timber drawer with a separate brass-supported linen shelf.
     const side=i===0?-1:1;
     b(cx,.579,.372,.974,.205,.539,0xbb8e66,'wood');
     b(cx,.581,.643,.909,.162,.017,0xd5ad86,'wood');
     b(cx,.573,.662,.32,.021,.029,gold,'brass');
     b(cx,.243,.383,.963,.036,.499,0xb18055,'wood');
     for(const dir of [-1,1]){
       b(cx+dir*.467,.488,.591,.012,.484,.017,gold,'brass');
       b(cx+dir*.467,.253,.361,.014,.014,.486,gold,'brass');
       b(cx+dir*.461,.718,.351,.037,.056,.472,dark,'wood')
     }
     for(let j=0;j<2;j++){
       b(cx,.289+j*.051,.407,.49,.051,.374,linen,'linen');
       b(cx,.293+j*.051,.598,.418,.016,.011,ivory,'linen')
     }
     b(cx,.790,.38,1.20,.141,.604,0xc2cabc,'marble',.015);
     // Angled mineral inclusions along the stone's narrow front edge.
     for(let j=0;j<12;j++){
       const u=j/11;
       b(cx+(u-.5)*1.065,.776+.035*Math.sin(8*u),.683,.109,.004+.001*(j%3),.002,
         0x6a826e,'marble',0,0,.255*Math.cos(8*u));
       b(cx+(u-.5)*1.065,.798+.021*Math.sin(10*u),.684,.102,.004,.002,ivory,'marble',0,0,.22*Math.cos(10*u))
     }
     o(cx,.866,.42,.703,.056,.366,0xfbf8f3);
     o(cx,.884,.42,.55,.032,.287,0xada5a0);
     o(cx,.899,.42,.06,.006,.06,gold,'brass');
     p(cx,1.019,.205,.034,.32,.034,gold,'brass');b(cx,1.174,.31,.037,.038,.22,gold,'brass');
     p(cx,1.145,.41,.034,.077,.034,gold,'brass');
     b(cx,1.704,.111,1.072,1.399,.034,gold,'brass',.014);
     b(cx,1.704,.134,1.017,1.344,.017,0x8d9595);
     b(cx,2.39,.148,.968,.014,.018,ivory,'light');
     const end=cx+side*.453;
     p(end,2.024,.239,.088,.243,.088,ivory,'light');
     b(end,2.241,.178,.014,.014,.137,gold,'brass');
     p(end,2.204,.238,.013,.093,.013,gold,'brass');
     for(const y of [1.894,2.155])p(end,y,.239,.109,.036,.109,gold,'brass');
     // Wall-mounted magnifying mirror, towels and a vase at the inner edge.
     b(end,1.479,.214,.022,.019,.16,gold,'brass');
     o(end,1.476,.291,.253,.253,.052,gold,'brass');
     o(end,1.476,.302,.233,.233,.053,0x9ca6a4);
     const vase=cx-side*.421;
     p(vase,.963,.248,.093,.203,.093,stone);
     for(let k=-1;k<=1;k++){
       p(vase+.019*k,1.141,.248,.006,.197,.006,0x606747,'plain',0,0,-.18*k);
       o(vase+.039*k,1.235-.037*Math.abs(k),.248,.049,.059,.045,ivory)
     }
     for(let j=0;j<3;j++){
       const xx=cx+side*(.326+.073*j);
       p(xx,.944,.252,.057,.167,.057,j===2?teal:0xc09e68);
       p(xx,1.043,.252,.033,.033,.033,dark)
     }
   }
   shadow(x+1.3,.476,3.24,.91);block(x+1.33,.38,2.44,.63,.91);
   // Tub with a recessed bowl, built from the rim inwards.
   const tx=x+.62,tz=1.73;
   b(tx,.136,tz,.94,.255,1.79,0xd7cfc4,'plain',.115);
   for(const s of [-1,1]){
     b(tx+.413*s,.36,tz,.126,.51,1.8,linen,'plain',.059);
     b(tx,.36,tz+.838*s,.885,.511,.129,linen,'plain',.059)
   }
   for(let i=0;i<35;i++){
     b(tx+.48,.363,tz-.798+i*.047,.015,.439,.029,0xe2d6c7,'marble')
   }
   b(tx,.264,tz,.758,.042,1.61,0xe5dfd6,'plain',.02);
   p(tx,.29,tz-.63,.064,.009,.064,gold,'brass');block(tx,tz,.97,1.81,.66);
   shadow(tx,tz,1.97,2.91);
   b(x+.228,.81,tz,.32,.039,.04,gold,'brass');
   for(const s of [-1,1])b(x+.12,.81,tz+s*.155,.069,.057,.057,gold,'brass');
   b(x+1.45,.018,3.08,2.51,.036,.95,0xd6c6b8,'marble');
   b(x+.866,1.173,2.64,1.52,2.35,.018,0xc1dfdc,'glass');
   b(x+.866,2.354,2.64,1.52,.023,.028,gold,'brass');
   b(x+1.612,1.173,2.64,.023,2.35,.028,gold,'brass');block(x+.866,2.64,1.53,.033);
   p(x+1.24,2.52,3.13,.036,.41,.036,gold,'brass');p(x+1.24,2.31,3.13,.31,.045,.31,gold,'brass');
   for(let n=0;n<18;n++){
     const a=n*Math.PI/9;
     p(x+1.24+.117*Math.sin(a),2.287,3.13+.117*Math.cos(a),.01,.007,.01,dark)
   }
   b(x+1.802,.038,3.441,.86,.006,.068,dark);
   for(let i=0;i<13;i++)b(x+1.408+i*.065,.043,3.441,.046,.007,.064,gold,'brass');
   b(x+1.24,1.133,3.501,.34,.086,.153,gold,'brass');
   for(let i=0;i<3;i++)b(x+2.686,1.49-.142*i,3.07,.135,.122,.58,linen,'linen',.052);
   block(x+2.68,3.07,.145,.6);
   b(x+4.278,1.31,1.746,.363,2.62,3.13,dark,'wood');
   for(let i=0;i<4;i++){
     b(x+4.094,1.337,.61+i*.764,.051,2.485,.724,oak,'wood');
     b(x+4.037,1.194,.61+i*.764+(i%2?-.253:.253),.091,.38,.019,gold,'brass')
   }
   block(x+4.259,1.76,.475,3.15);
   light(x+1.39,1.54);light(x+1.86,3.1)
 }
 function refreshment(x){
   // King example with an open coffee station. The drawers are staggered
   // within the old cabinet envelope to preserve walking and camera clearance.
   const z=4.205,body=x+4.238;
   b(x+4.405,1.117,z,.064,2.21,1.17,oak,'wood');
   for(const h of [.104,.446,.908,1.617,2.194]){
     b(body,h,z,.419,.049,1.154,h===.908?stone:dark,h===.908?'marble':'wood');
     b(x+4.062,h-.029,z,.021,.009,1.033,ivory,'light')
   }
   b(body,.255,z,.37,.332,1.113,oak,'wood');
   for(const sign of [-1,1]){
     const edge=z+.566*sign;
     b(x+4.22,1.117,edge,.411,2.211,.046,lacquer,'wood');
     b(x+3.914,1.127,edge,.204,2.18,.035,0xffffff,'lacquer');
     b(x+3.809,1.131,edge,.013,2.17,.046,gold,'brass')
   }
   for(const [h,d] of [[.511,.438],[.734,.316]]){
     const front=x+4.241-d;
     b(front+d*.5,h,z,d,.023,1.061,0xcda779,'wood');
     b(front,h+.066,z,.028,.168,1.055,0xffffff,'lacquer');
     b(front-.031,h+.061,z,.037,.025,.182,gold,'brass');
     for(const k of [-.507,0,.507])b(front+d*.5,h+.063,z+k,d,.114,.015,0xe5c599)
   }
   // Coffee capsules, glass tumblers, nut jars and wrapped snack bars.
   for(let i=0;i<6;i++){
     const xx=x+4.011+.065*(i%3),zz=z-.355+.136*Math.floor(i/3);
     p(xx,.777,zz,.055,.064,.055,[0x70264d,0xb57449,gold][i%3],'brass');
     p(xx,.748,zz,.064,.011,.064,gold,'brass')
   }
   for(let i=0;i<2;i++){
     const zz=z+.124+.191*i;
     p(x+4.042,.756,zz,.111,.015,.111,gold,'brass');
     p(x+4.042,.847,zz,.094,.162,.094,0xd4e5e9,'glass');
     p(x+4.042,.779,zz,.092,.019,.092,0x94a6aa);
     const jar=x+3.931;
     p(jar,.599,z-.311+.168*i,.112,.148,.112,0xc89350);
     p(jar,.587,z-.311+.168*i,.113,.069,.113,lacquer);
     p(jar,.673,z-.311+.168*i,.117,.021,.117,gold,'brass')
   }
   for(let i=0;i<4;i++){
     const zz=z+.087+i*.103;
     b(x+3.952,.559,zz,.208,.063,.081,[0xaf5748,0x849657,0x8b452b,ivory][i]);
     b(x+3.952,.592,zz,.113,.005,.079,0xe0c397)
   }
   // Brushed casing, grille, spout and slotted drip tray.
   const machine=z-.283;
   b(x+4.194,1.101,machine,.242,.334,.206,0x8e8c82,'brass',.034);
   b(x+4.063,1.104,machine,.024,.272,.178,0x191918);
   for(let j=0;j<14;j++)b(x+4.049,1.02+j*.013,machine,.007,.002,.144,0x9b998f);
   b(x+4.035,1.222,machine,.142,.076,.134,dark,'plain',.019);
   p(x+3.989,1.167,machine,.023,.053,.023,gold,'brass');
   b(x+4.035,.963,machine,.176,.043,.189,lacquer);
   for(let j=0;j<10;j++)b(x+4.022,.987,machine-.072+j*.016,.132,.005,.005,0xc1bcb0);
   p(x+4.025,1.028,machine,.073,.082,.073,linen);
   p(x+4.025,1.071,machine,.067,.005,.067,dark);
   // Citrus-coloured tea caddy and a rolled linen napkin.
   b(x+4.167,.943,z+.151,.356,.023,.481,0x4d3422);
   o(x+4.194,1.036,z+.096,.152,.146,.152,0xe38037);
   p(x+4.194,1.112,z+.096,.041,.038,.041,gold,'brass');
   for(let j=0;j<3;j++){
     b(x+4.196,1.013,z+.21+j*.043,.092,.138,.035,[0xbe804a,teal,0xd7aa61][j])
   }
   b(x+4.058,.989,z+.173,.068,.057,.222,linen,'linen');
   b(x+4.058,.991,z+.173,.072,.062,.014,gold,'brass');
   for(const pos of [-.294,-.107,.107,.294]){
     p(x+4.161,1.738,z+pos,.103,.193,.103,0xd4dedd,'glass');
     p(x+4.161,1.657,z+pos,.10,.025,.1,0xbcb6a4)
   }
 }
 function cocktail(x,z){
   // Sectional shell, inset round shelves and two open side wings.
   for(const [y,h,d,t] of [[.053,.106,.594,0x69462e],[.146,.073,.58,gold],
     [.54,.077,.579,0xc69760],[.914,.043,.61,gold],[.939,.012,.577,ivory]]){
     p(x,y,z,d,h,d,t,'brass')
   }
   for(let i=-8;i<=8;i++){
     const a=i*Math.PI/16;
     b(x+.286*Math.cos(a),.511,z-.286*Math.sin(a),.025,.804,.058,oak,'wood',0,a)
   }
   for(const side of [-1,1]){
     b(x-.136,.511,z+.315*side,.285,.808,.026,0xc59668,'wood',0,.207*side);
     b(x-.272,.511,z+.342*side,.014,.811,.022,gold,'brass');
     b(x-.26,.517,z+.335*side,.017,.036,.074,dark);
     p(x+.03,1.015,z+.28*side,.014,.139,.014,gold,'brass')
   }
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6;
     b(x+.281*Math.cos(a),1.018,z-.281*Math.sin(a),.011,.019,.151,gold,'brass',0,a)
   }
   for(let i=0;i<8;i++){
     const xx=x+(i<4?-.109:-.133),yy=i<4?.945:.183,zz=z+((i%4)-1.5)*.117;
     const c=[0x9d3b29,0x823327,0xba3625,0x762323,teal,0x601f12,0x9a7542,0x708742][i];
     p(xx,yy+.073,zz,.092,.146,.092,c);
     p(xx,yy+.073,zz,.094,.066,.094,i<4?0x191c31:ivory);
     p(xx,yy+.073,zz,.095,.009,.095,gold,'brass');
     p(xx,yy+.164,zz,.046,.047,.046,i<4?0xb19d8d:lacquer);
     p(xx,yy+.195,zz,.067,.023,.067,i<4?stone:gold,'brass')
   }
   p(x+.093,1.056,z,.126,.222,.126,lacquer,'brass');
   p(x+.093,1.195,z,.086,.061,.086,dark);
   p(x+.093,1.239,z,.055,.037,.055,gold,'brass');
   b(x+.081,.688,z,.046,.219,.17,lacquer);
   b(x+.054,.699,z,.014,.174,.137,0x9f4c37);
   b(x-.09,.622,z,.035,.085,.233,ivory);
   b(x-.113,.622,z,.011,.01,.146,gold,'brass');
   block(x,z,.632,.773,1.27);shadow(x,z,1.19,1.28)
 }
 function bedroom(x,twin){
   const accent=twin?teal:0xaf5434;
   b(x+2.25,-.05,6.85,4.5,.1,6.3,twin?0xd0bda4:0xceb29a,'carpet');
   b(x+.085,1.335,6.03,.092,2.67,4.655,dark,'wood');
   for(let i=0;i<10;i++){
     const z=3.99+.454*i;
     b(x+.142,1.482,z,.077,2.186,.435,0xddc3a5,'screen');
     b(x+.188,1.468,z+.218,.021,2.212,.012,gold,'brass');
   }
   b(x+.164,2.594,6.05,.044,.016,4.565,ivory,'light');
   b(x+.192,.899,6.04,.15,1.13,4.515,0x986443,'linen',.063);
   b(x+.211,1.482,6.04,.161,.037,4.545,gold,'brass',.014);
   for(const z of twin?[5,7.078]:[6.04]){
     const w=twin?1.535:1.99;
     block(x+1.287,z,2.18,w,.74);shadow(x+1.308,z,3.32,w*1.66);
     b(x+1.298,.161,z,2.065,.316,w-.126,dark,'wood',.065);
     b(x+1.309,.295,z,2.139,.084,w+.03,0x96775d,'linen',.041);
     b(x+1.318,.454,z,2.155,.275,w+.044,ivory,'linen',.088);
     b(x+1.382,.559,z,2.12,.219,w+.096,linen,'linen',.106);
     b(x+1.096,.66,z,.306,.088,w+.062,0xf6efe2,'linen',.044);
     for(const s of [-1,1]){
       const zz=z+s*w*.227;
       b(x+.451,.867,zz,.246,.575,w*.438,linen,'linen',.117,0,.206);
       b(x+.656,.825,zz,.272,.439,w*.427,ivory,'linen',.131,0,.311);
       b(x+.82,.807,zz,.144,.309,.477,accent,'linen',.07,0,.351);
       b(x+.891,.813,zz,.027,.272,.048,gold,'brass',.012,0,.351)
     }
     b(x+2.02,.674,z,.385,.014,w+.067,accent,'linen',.006);
     for(const s of [-1,1])b(x+2.02,.54,z+s*(w/2+.045),.385,.263,.016,accent,'linen')
   }
   for(const z of twin?[6.04]:[4.634,7.446]){
     shadow(x+.521,z,1.2,.972);
     block(x+.54,z,.535,.51,1.46);
     p(x+.54,.286,z,.487,.546,.487,dark,'wood');
     for(const y of [.133,.461])p(x+.54,y,z,.495,.018,.495,gold,'brass');
     p(x+.54,.574,z,.526,.046,.526,stone,'marble');
     p(x+.54,.63,z,.16,.064,.16,gold,'brass');
     p(x+.54,.953,z,.029,.62,.029,gold,'brass');
     o(x+.54,.823,z,.151,.305,.151,0x856c5d);
     p(x+.54,1.247,z,.29,.386,.29,ivory,'light');
     for(const y of [1.052,1.44])p(x+.54,y,z,.304,.016,.304,gold,'brass');
     b(x+.666,.615,z+.102,.164,.03,.097,lacquer,'plain',.011);
     b(x+.675,.634,z+.102,.13,.007,.079,0x5a5050)
   }
   // Television, sound bar, writing console and lacquer armoire.
   b(x+4.407,1.522,6.062,.128,2.075,2.265,oak,'wood');
   b(x+4.274,1.507,6.062,.157,.963,1.68,dark);
   b(x+4.19,1.507,6.062,.012,.931,1.651,0x202528);
   b(x+4.172,.945,6.062,.071,.069,1.189,0x201f1e,'linen',.03);
   b(x+4.19,.733,6.062,.492,.097,2.241,oak,'wood',.043);
   for(const z of [5.041,7.074])b(x+4.209,.34,z,.388,.68,.057,gold,'brass');
   block(x+4.223,6.06,.51,2.262,2.03);
   shadow(x+4.285,6.044,1.403,3.2);
   if(twin){
     b(x+4.118,1.124,4.205,.633,2.208,1.173,lacquer,'wood',.033);
     b(x+3.79,1.364,4.205,.035,1.715,1.098,0xffffff,'lacquer');
     for(const z of [3.652,4.758,4.205])b(x+3.767,1.272,z,.031,1.929,.019,gold,'brass');
     for(const z of [4.139,4.271])b(x+3.73,1.195,z,.047,.284,.025,gold,'brass');
     for(const y of [.285,.519,2.228])b(x+3.78,y,4.205,.089,.018,1.114,gold,'brass')
   }else refreshment(x);
   block(x+4.13,4.198,.684,1.201,2.34);
   cocktail(x+4.105,7.761);
   b(x+4.158,.796,6.665,.288,.034,.411,0x342020,'wood',.014);
   b(x+4.158,.817,6.665,.242,.014,.338,ivory,'plain',.006);
   p(x+4.153,.853,5.333,.072,.151,.072,0x6f9895);p(x+4.153,.956,5.333,.038,.055,.038,gold,'brass');
   b(x+4.142,.795,5.655,.069,.029,.207,dark,'plain',.013);
   for(let i=0;i<6;i++)b(x+4.137,.81,5.58+i*.026,.026,.004,.008,i===0?accent:ivory);
   // Low settee, contrasting cushions, stone table and a vase of flowers.
   shadow(x+.739,8.96,1.79,2.642);block(x+.602,8.96,1.006,1.525,1.01);
   for(const sx of [-1,1])for(const sz of [-1,1]){
     const leg=x+.602+sx*.394,pos=8.955+sz*.603;
     p(leg,.119,pos,.079,.236,.079,dark,'wood');p(leg,.038,pos,.085,.062,.085,gold,'brass')
   }
   b(x+.61,.346,8.966,1.013,.316,1.531,0xe1c4ab,'linen',.154);
   b(x+.263,.697,8.97,.279,.655,1.55,0xd6b89c,'linen',.138);
   for(const s of [-1,1]){
     b(x+.624,.594,8.96+s*.691,.997,.415,.164,0xc8ad92,'linen',.081);
     b(x+.553,.763,8.96+s*.324,.236,.48,.438,s===1?accent:ivory,'linen',.117,0,.196)
   }
   const xx=x+1.898;
   shadow(xx,8.974,1.314,1.32);block(xx,8.97,.898,.89,1);
   p(xx,.036,8.97,.472,.054,.472,gold,'brass');p(xx,.26,8.97,.46,.488,.46,dark,'wood');p(xx,.501,8.97,.878,.026,.878,gold,'brass');
   p(xx,.537,8.97,.873,.056,.873,stone,'marble');
   o(xx,.683,8.97,.18,.23,.18,teal);p(xx,.788,8.97,.078,.137,.078,gold,'brass');
   for(let i=0;i<9;i++){
     let a=(i-4)*.077;
     p(xx-a*.106,.913,8.97,.007,.253,.007,0x537245,'plain',0,0,a);
     o(xx-a*.23,1.02+Math.cos(i*4)*.04,8.97+Math.sin(i)*.069,.084,.089,.084,i%2?0xeeae93:0xf1d8bd)
   }
   for(const s of [-1,1]){
     const side=x+2.25+s*2.15;
     b(side,2.61,6.78,.22,.18,5.96,ivory);
     b(side-s*.098,2.695,6.78,.068,.023,5.96,ivory,'light');
     for(let j=0;j<12;j++){
       p(side-s*.043*j,1.327,9.715+Math.cos(j*Math.PI)*.039,.071,2.634,.106,j%2?0x97775f:0xc3a589,'linen');
       p(side-s*(.45+.037*j),1.336,9.867+Math.cos(j*Math.PI)*.02,.054,2.648,.071,ivory,'linen')
     }
   }
   for(const xx of [x+.073,x+1.5,x+3,x+4.42])b(xx,1.365,9.974,.049,2.73,.059,0x4c4542);
   b(x+2.25,.071,9.959,4.454,.141,.103,dark);
   b(x+2.25,2.64,9.901,4.454,.242,.231,ivory);
   for(const z of [.61,2.71,4.81,6.91,9.01])light(x+3.59,z)
 }
 for(const x of [-4.5,0]){entry(x,x===0);bath(x);bedroom(x,x===0)}
 flush();
 const spawn=new V(-1,0,-1.65);
 function update(dt,foot,n){
   night.value=n;
   for(const {center,hinge} of doors){
     const near=Math.hypot(foot.x-center,foot.z)<1.98;
     hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,near?-1.577:0,6.7,dt)
   }
 }
 function clear(pos,r){
   for(const [x0,x1,z0,z1,h] of bounds){
     if(pos.x>x0-r&&pos.x<x1+r&&pos.z>z0-r&&pos.z<z1+r&&pos.y<h+r)return false
   }
   for(const {center,hinge} of doors){
     const dx=pos.x-center+.544,a=hinge.rotation.y;
     const u=dx*Math.cos(a)-pos.z*Math.sin(a),v=dx*Math.sin(a)+pos.z*Math.cos(a);
     if(u>-r&&u<1.09+r&&Math.abs(v)<.05+r)return false
   }
   return true
 }
 function move(from,to){
   const f=from.clone().setY(0),v=to.clone().setY(0).sub(f);
   const count=Math.max(1,Math.ceil(v.length()/.085));
   v.divideScalar(count);
   for(let i=0;i<count;i++)for(const key of ['x','z']){
     f[key]+=v[key];if(!clear(f,.224))f[key]-=v[key]
   }
   return f
 }
 function camera(from,to){
   const count=Math.max(1,Math.ceil(from.distanceTo(to)/.05)),q=new V();
   for(let i=1;i<=count;i++){
     q.lerpVectors(from,to,i/count);
     if(q.y<.15||q.y>2.55||!clear(q,.123))return q.lerpVectors(from,to,(i-1)/count)
   }
   return q
 }
 return {group,spawn,yaw:0,move,camera,update,windowZ:10,roomAt:v=>v.z<=0?'Corridor':v.x<0?'King':'Two queens'}
}
