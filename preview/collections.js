// Specialist store interiors. See COLLECTIONS.md for the photographed views,
// fit-out dates where known and deliberate changes for walking clearance.
const PI=Math.PI,cream=0xfff3df,white=0xfdfcfa,black=0x181719,gold=0xcfa264;
const steel=0xc2c2c8,dark=0x412920,oak=0xbd8e66,walnut=0x744632;
const wood='timber',stone='stone',glass='glass',lit='lit',metal='metal';
const fit=new Map([
 ['1855 The Bottle Shop',vault],['The Whisky Distillery',cabinet],['The Oaks Cellars',cellars],
 ['Hästens',checks],['Frette',linens],['Silky Miracle',silk],
 ['Leica',cameras],['Devialet',audio],['Orient Crown',safes],
 ['CASETiFY',charms],['The Digital Gadgets',gadgets],['ActionCity',toys],
 ['Baccarat',crystal],['Christofle',silver]
]);

export function collections(item,kit){
 const model=fit.get(item.name);
 if(!model)return false;
 const {b,r,p,o,glow,shade,block}=kit;
 function base(wall,floor,ceiling,edging,material=stone){
   b(3.429,.022,0,6.839,.009,9.825,floor,material);
   b(3.43,4.525,0,6.83,.062,9.812,ceiling);
   b(6.758,2.26,0,.161,4.51,9.568,wall,stone);
   b(6.625,.139,0,.065,.213,9.477,edging,material);
   block(6.657,0,0,.278,9.416,4.538);
   for(const s of [-1,1]){
     b(3.464,2.258,s*4.804,6.879,4.507,.142,wall,stone);
     b(3.464,.114,s*4.688,6.821,.176,.107,edging,material);
     block(3.446,0,s*4.61,6.565,.402,4.359);
     for(let j=0;j<4;j++){
       p(1.053+1.528*j,4.443,s*2.73,.132,.073,.132,edging,metal);
       p(1.053+1.528*j,4.405,s*2.73,.093,.023,.093,white,lit)
     }
   }
 }
 function stand(x,z,w,d,h=1.233){
   shade(x,.009,z,w+.862,d+.837);
   block(x,0,z,w,d,h)
 }
 function desk(x,z,w,d,h,c,top,open=false){
   stand(x,z,w,d,h+.41);
   if(open){
     for(const a of [-1,1])for(const s of [-1,1])b(x+a*(w/2-.082),h*.5,z+s*(d/2-.082),.085,h,.081,c,wood)
   }else{
     b(x,h*.485,z,w-.089,h*.92,d-.098,c,wood);
     b(x,.138,z,w-.061,.163,d-.067,c,metal)
   }
   b(x,h-.045,z,w,.088,d,top,stone)
 }
 function bottle(x,y,z,k,spirit=false){
   const w=spirit?.149:.113,h=spirit?.197:.249;
   const c=spirit?[0x9a460c,0xd29132,0x774221,0x572d1b]:[0x221411,0x263625,0x241123,0x152513];
   const foil=[gold,0xad1830,black,cream];
   p(x,y+h*.5,z,w,h,w,c[k%4]);
   p(x,y+h*.506,z,w+.003,h*.464,w+.003,[cream,white,0xbf9a73,black,0x802b38][k%5]);
   p(x,y+h+.041,z,.059,.119,.059,c[k%4]);
   p(x,y+h+.107,z,spirit?.08:.061,.067,spirit?.08:.061,foil[k%4],metal)
 }
 function bed(x,z,w,d,cover,pillow,back,quilt=false){
   stand(x,z,w,d);
   b(x,.24,z,w-.098,.411,d-.077,back,wood);
   r(x,.539,z,w,.279,d,white);
   r(x+.5*w-.077,.822,z,.192,1.566,d+.099,back);
   r(x-.308,.729,z,w-.59,.174,d+.01,cover);
   r(x-.402*w,.838,z,.459,.086,d+.015,pillow);
   for(const s of [-1,1]){
     r(x+.312*w,.91,z+s*d*.237,.511,.307,d*.412,pillow,'silk',0,-.262);
     if(!quilt)r(x+.221*w,1.021,z+s*d*.211,.327,.402,d*.332,cover,'silk',0,-.362)
   }
   for(let i=0;i<14;i++){
     const x0=x-.5*w+.083+i*(w-.59)/14;
     for(const s of [-1,1])b(x0,.701,s*d*.5+z,.068,.207,.027,cover,'silk',0,.165)
   }
   if(!quilt)return;
   for(let i=0;i<15;i++)for(let j=0;j<13;j++){
     const x0=x-.5*w+(i+.5)*(w-.59)/15,z0=z-d*.5+(j+.5)*d/13;
     const c=[white,0x7b8caf,0x132855][i%2+j%2];
     b(x0,.817,z0,(w-.59)/15,.008,d/13,c);
     if(!i)for(let k=0;k<4;k++)b(x-.503*w,.46+k*.093,z0,.013,.092,d/13,
       [white,0x7b8caf,0x132855][j%2+k%2])
   }
 }
 function folds(z,colors,w=4.916){
   stand(3.504,z,w,.621,3.7);
   for(let j=0;j<5;j++){
     const y=.654+j*.621;
     b(3.504,y,z,w,.067,.67,oak,wood);
     glow(3.504,y-.052,z-Math.sign(z)*.194,w-.072,.068);
     for(let i=0;i<5;i++)for(let l=0;l<2+(j+i)%2;l++){
       const x=3.503+(i-2)*w/5;
       b(x,y+.112+.145*l,z,.165*w,.134,.514,colors[(j*2+i)%colors.length]);
       b(x,y+.144+.145*l,z-Math.sign(z)*.259,.164*w,.015,.012,colors[(j*2+i+1)%colors.length])
     }
   }
 }
 model({...kit,base,stand,desk,bottle,bed,folds});
 return true
}

// Backlit bottle arch and successive arched ribs in dark oak.
function vault({b,p,base,stand,bottle,glow}){
 base(0x603821,0x38221c,0x57321e,walnut);
 for(let i=0;i<5;i++){
   const x=1.154+i*1.271,w=i===4?1.331:1.794;
   for(const s of [-1,1])b(x,1.239,s*w,.143,2.433,.137,dark,wood);
   for(let j=0;j<19;j++){
     const a=(j+.5)*PI/19;
     b(x,2.453+w*Math.sin(a),w*Math.cos(a),.157,.159,w*.179,dark,wood,0,0,-PI/2-a);
     if(i===4)b(x-.086,2.453+w*Math.sin(a),w*Math.cos(a),.018,.111,.034,0xffbd57,lit,0,0,-PI/2-a)
   }
   if(i!==4)for(const s of [-1,1])stand(x,s*w,.137,.132,3.17);
   p(x,4.255,0,.091,.032,.091,0xffdeb4,lit)
 }
 b(6.544,2.183,0,.162,3.68,2.48,0x452615);
 for(let j=0;j<6;j++){
   const y=.441+.443*j;
   b(6.288,y,0,.424,.042,2.39,oak,wood);
   glow(6.293,y-.044,0,.394,2.273);
   for(let i=0;i<7;i++)bottle(6.252,y+.023,(i-3)*.305,i+j)
 }
 stand(6.253,0,.442,2.91,3.934);
 for(const s of [-1,1]){
   for(let j=0;j<6;j++){
     const y=.646+j*.486;
     b(3.473,y,s*4.338,5.999,.038,.609,walnut,wood);
     glow(3.482,y-.041,4.521*s,5.944,.124);
     for(let i=0;i<12;i++)bottle(.861+i*.474,y+.023,4.28*s,i+j)
   }
   for(let i=0;i<=12;i++)b(.622+i*.474,1.986,s*4.358,.061,3.763,.566,oak,wood);
   stand(3.483,s*4.33,5.947,.624,3.74);
   glow(3.442,.083,s*3.935,6.119,.046)
 }
}

function cabinet({b,stand,desk,bottle,base,glow}){
 base(0x251b18,0xe4d9c3,0xfbe6ca,black);
 // Front-facing vitrines frame a lateral route past the counter.
 for(const [x,z,d] of [[.786,-3.141,2.952],[.786,3.141,2.952],[6.197,0,8.63]]){
   stand(x,z,.694,d,3.697);
   const n=d>4?16:6;
   for(const s of [-1,1])b(x,1.826,z+s*d*.5,.716,3.597,.092,black);
   b(x+.317,1.882,z,.056,3.451,d,0xa9865b,metal);
   b(x-.324,1.882,z,.032,3.451,d,0xc7e6fa,glass);
   for(let j=0;j<5;j++){
     const y=.534+j*.663;
     b(x,y,z,.69,.093,d,black);
     glow(x,y-.057,z,.576,d-.051);
     for(let i=0;i<n;i++){
       const z0=z+(i-(n-1)/2)*(d-.164)/n,k=i+j;
       if(k%3!==1)bottle(x,y+.053,z0,k,true);
       else{
         b(x,y+.291,z0,.266,.483,.311,[0x42272b,0xe3c598,0x263a57,black][k%4]);
         b(x-.139,y+.34,z0,.019,.158,.219,cream)
       }
     }
   }
 }
 desk(3.616,-2.513,1.214,2.215,1.125,0x291d18,black);
 for(let j=0;j<5;j++)bottle(3.541,1.13,-2.557+j*.237,j,true);
 for(const s of [-1,1])for(let i=0;i<4;i++){
   const y=1.02+i*.573;
   b(3.604,y,4.341*s,3.798,.071,.649,walnut,wood);
   glow(3.604,y-.065,4.166*s,3.701,.062);
   for(let j=0;j<7;j++)bottle(2.153+j*.493,y+.041,4.274*s,j+i,true)
 }
 for(const s of [-1,1])stand(3.604,4.341*s,3.798,.649,3.282)
}

function cellars({b,p,base,desk,stand,bottle,glow}){
 base(0xbe8c63,0x866448,0xb57f53,walnut,wood);
 for(const s of [-1,1]){
   stand(3.453,4.238*s,5.871,.849,3.623);
   for(let j=0;j<6;j++){
     const y=.412+j*.545;
     b(3.472,y,4.265*s,5.979,.055,.761,oak,wood);
     glow(3.464,y-.056,s*4.499,5.954,.097);
     for(let i=0;i<15;i++){
       const x=.833+i*.376;
       if(j>2)bottle(x,y+.029,4.229*s,i+j);
       else{
         const a=s*(PI/2-.291);
         p(x,y+.152,s*4.243,.182,.41,.182,0x2d241f,'silk',0,0,a);
         p(x,y+.153,s*4.235,.186,.18,.186,cream,'silk',0,0,a);
         p(x,y+.217,s*4.467,.081,.192,.081,gold,metal,0,0,a)
       }
     }
   }
 }
 for(let i=0;i<3;i++){
   const y=1.36+.68*i;
   b(6.288,y,0,.738,.051,7.91,oak,wood);
   for(let j=0;j<13;j++)bottle(6.214,y+.026,(j-6)*.556,j,true)
 }
 stand(6.316,0,.692,7.931,3.241);
 desk(4.759,1.853,1.324,2.646,1.051,walnut,oak)
}

function checks({b,p,base,bed,stand,sign}){
 const blue=0x0b2145;
 base(0x222b37,0xdcb383,white,blue,wood);
 for(let j=0;j<18;j++)for(let i=0;i<8;i++)b(6.567,.316+.539*i,(j-8.5)*.492,
   .119,.537,.491,(j+i)%2?0x33333b:0x434041);
 for(let j=0;j<5;j++)for(const s of [-1,1]){
   b(1.117+j*1.197,4.421,s*1.898,1.189,.039,.041,black);
   p(1.117+j*1.197,4.366,s*1.898,.089,.092,.089,black);
   p(1.117+j*1.197,4.312,s*1.898,.076,.017,.076,white,lit)
 }
 b(2.976,.031,0,5.897,.004,2.383,blue);
 bed(2.513,-2.934,2.419,2.349,blue,cream,blue,true);
 bed(3.579,2.979,2.453,2.376,0xe2c5b0,white,oak);
 for(const s of [-1,1])b(.258,1.796,1.574*s,.194,3.495,.311,blue);
 sign?.('Hästens',6.485,2.921,0,2.253,.644,-PI/2,'#102649','#fcffff')
}

function linens({b,p,base,bed,desk,folds,glow}){
 base(0xc0a98f,0x98623c,0xd9c7a9,walnut,wood);
 bed(2.201,-2.682,2.634,2.155,0xf0e5cd,0xc39061,dark);
 desk(4.952,-.114,1.672,3.511,.884,walnut,0x975533);
 for(const s of [-1,1]){
   folds(s*4.308,[white,cream,0xb78d65,0x514643,0x9f9392],s<0?2.971:4.836);
   b(3.432,4.44,s*2.912,5.887,.061,.068,black);
   glow(3.461,4.392,s*2.911,5.851,.051)
 }
 for(let j=0;j<9;j++){
   const t=j*2.401,x=4.913+.48*Math.sin(t),z=.873*Math.cos(t),y=3.434-.426*Math.cos(j);
   p(x,(y+4.488)*.5,z,.014,4.488-y,.014,gold,metal);
   b(x,y,z,.033,.717,.033,white,lit,0,j*.661)
 }
 for(let j=0;j<5;j++){
   const z=(j-2)*1.45;
   b(6.57,2.061,z,.165,3.766,1.347,walnut,wood);
   b(6.451,2.144,z,.079,3.345,1.273,0xf8e9d1,stone)
 }
 for(let j=0;j<6;j++)b(4.882,.936+.088*(j%3),(j<3?-1:1)*1.114,.703,.079,.612,j<3?white:cream)
}

function silk({b,p,base,bed,folds,glow,desk}){
 base(0xfff6e6,0xf9f0df,white,cream);
 const x=4.939;
 p(x,.032,0,3.58,.006,3.58,0x9d8a85,stone);
 p(x,4.315,0,3.65,.183,3.65,white,lit);
 p(x,4.225,0,3.439,.158,3.439,cream);
 p(x,4.137,0,3.115,.057,3.115,white,lit);
 p(x,4.099,0,2.985,.056,2.985,white);
 bed(5.065,0,2.44,2.428,0xf1ced3,white,cream);
 folds(4.251,[white,cream,0x4d786b,0xefc2c3]);
 desk(1.549,-2.849,1.137,2.367,.995,white,white);
 for(const z of [-3.691,-2.055,2.055,3.691]){
   b(6.449,2.781,z,.082,.04,1.534,gold,metal);
   for(let j=0;j<6;j++){
     const q=z+(j-2.5)*.225;
     b(6.376,1.943,q,.526,1.414,.153,[0x153439,0x172126,0xf3d5ca,cream][j%4]);
     b(6.381,2.695,q,.381,.191,.039,gold,metal)
   }
 }
 for(let j=0;j<14;j++)b(3.282,.03,(j-6.5)*.651,6.501,.005,.015,0xf1e7dd)
}

function cameras({b,p,o,r,base,desk,stand,glow,sign}){
 base(0xe4cca1,0xcacaca,0xf4f3ed,oak);
 function camera(x,y,z,k){
   const chrome=k%3===0?steel:black;
   b(x,y+.096,z,.122,.168,.255,black);
   b(x,y+.175,z,.13,.052,.258,chrome,metal);
   b(x,y+.212,z+.079,.081,.031,.073,black);
   p(x-.112,y+.102,z,.146,.139,.146,black,metal,0,PI/2);
   p(x-.184,y+.102,z,.126,.027,.126,steel,metal,0,PI/2);
   p(x-.201,y+.102,z,.102,.015,.102,0x173047,metal,0,PI/2);
   p(x-.074,y+.146,z+.094,.032,.022,.032,0xbe0022,'silk',0,PI/2)
 }
 for(let i=0;i<5;i++){
   const z=(i-2)*1.741;
   b(6.609,2.287,z,.094,3.968,1.721,i===2||i===3?0xcc211d:0xb2926c,wood);
   if(i===0){
     b(6.519,2.475,z,.066,1.232,1.506,black);
     b(6.463,2.475,z,.055,1.121,1.401,cream);
     p(6.407,2.472,z,.789,.105,.789,black,metal,0,PI/2);
     p(6.347,2.471,z,.562,.053,.562,0x444441,metal,0,PI/2);
     continue
   }
   for(let j=0;j<4;j++){
     const y=1.124+j*.624;
     b(6.257,y,z,.602,.047,1.657,black,metal);
     glow(6.264,y-.039,z,.474,1.622);
     for(let k=0;k<3;k++)camera(6.287,y+.028,z+(k-1)*.492,k+j)
   }
 }
 desk(6.212,0,.693,8.683,.858,oak,oak);
 stand(6.238,0,.631,8.729,3.427);
 for(let j=0;j<4;j++){
   const x=1.112+1.429*j;
   b(x,2.216,-4.577,1.269,1.061,.119,black);
   b(x,2.216,-4.492,1.176,.963,.083,white);
   // Abstract tonal planes suggest the framed photography, without
   // reproducing any of the photographer's images.
   for(let i=0;i<7;i++)
     b(x+(i-3)*.137,2.169+.156*Math.sin(i*1.75+j),-4.428,.126,.538,.016,[0x4f4d49,0x969491,0x212224][(i+j)%3])
 }
 for(const z of [0,-2.29,2.29]){
   b(3.421,4.441,z,6.391,.052,.065,black);
   for(let i=0;i<7;i++){
     p(.814+.843*i,4.329,z,.107,.205,.107,black,metal);
     p(.814+.843*i,4.219,z,.086,.023,.086,white,lit)
   }
 }
 for(const x of [1.568,3.883]){
   desk(x,2.654,1.13,2.377,.919,oak,0xc52618);
   b(x,1.132,2.654,1.093,.43,2.315,0xc8d8df,glass);
   for(let j=0;j<4;j++)camera(x,.922,1.871+j*.515,j)
 }
 desk(4.427,-2.632,1.469,2.179,1.014,oak,0xb92b24,true);
 for(const z of [-3.238,-2.111]){
   p(3.354,.698,z,.536,.109,.536,dark);
   p(3.354,.35,z,.067,.654,.067,black,metal);
   stand(3.354,z,.574,.574)
 }
 // Three tripod legs converge under the head at hip height.
 const x=1.573,z=-2.511;
 for(let j=0;j<3;j++){
   const a=2*PI*j/3;
   b(x+.211*Math.cos(a),.676,z+.211*Math.sin(a),.061,1.351,.059,black,metal,-a,.323)
 }
 p(x,1.339,z,.231,.078,.231,black,metal);
 camera(x,1.382,z,0);stand(x,z,.963,.983,1.763);
 p(6.241,3.774,1.729,.563,.077,.563,0xcc1024,'silk',0,PI/2);
 sign?.('Leica',6.191,3.774,1.729,.421,.139,-PI/2,'#cc1024','#ffffff')
}

function audio({b,p,r,o,base,stand,glow,desk,sign}){
 base(white,0xeac494,white,white,wood);
 function speaker(x,y,z,c,cone){
   o(x,y+.25,z,.527,.479,.639,c);
   p(x-.231,y+.253,z,.289,.095,.289,cone,metal,0,PI/2);
   p(x-.284,y+.252,z,.249,.023,.249,c,metal,0,PI/2);
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     b(x-.303,y+.253+.084*Math.cos(a),z+.084*Math.sin(a),.012,.069,.011,cone,metal,0,0,a)
   }
   for(const s of [-1,1])o(x,y+.256,z+.246*s,.344,.34,.152,cone,metal)
 }
 for(let i=0;i<15;i++)b(3.48,.028,(i-7)*.604,6.823,.003,.009,0xcfa271);
 for(let j=0;j<3;j++){
   const x=1.584+1.471*j;
   for(const s of [-1,1]){
     const z=s*(1.779+.488*(j%2)),h=.671+.223*((j+1)%3);
     desk(x,z,.831,.959,h,white,white);
     speaker(x,h,z,s>0?white:black,[gold,steel,0x333333][j])
   }
   b(x,2.651,-4.612,1.429,2.316,.169,j===1?0xbcd4eb:white,lit);
   r(x,.413,-4.011,1.445,.798,.914,white);
   r(x,.414,4.011,1.445,.798,.914,white)
 }
 for(const s of [-1,1]){
   stand(3.066,4.037*s,4.391,.993);
   glow(3.384,4.409,s*3.88,6.324,.067)
 }
 b(6.595,2.234,0,.157,4.441,6.481,oak,wood);
 for(let j=0;j<3;j++){
   const y=.778+j*.943;
   b(6.128,y,0,.697,.084,6.295,white);
   glow(6.188,y-.071,0,.516,6.219);
   for(let i=0;i<6;i++)speaker(6.127,y+.05,(i-2.5)*.955,j===0?black:white,[0x38332d,gold,steel][(i+j)%3])
 }
 stand(6.136,0,.804,6.422,3.471);
 b(6.221,3.716,0,.038,.693,3.733,white);
 sign?.('D E V I A L E T',6.195,3.719,0,2.376,.462,-PI/2,'#ffffff','#262425')
}

function safes({b,p,r,base,desk,stand,glow,sign}){
 base(0x353438,0xe6dfcd,0x25252c,steel);
 const colors=[black,0x975733,0x283f89,0xae6827,0x645353];
 function box(x,y,z,w,h,k){
   b(x,y+h/2,z,w*.733,h,w,colors[k%5],metal);
   b(x-w*.387,y+h/2,z,.072,h*.874,w*.843,black,metal);
   for(let t=0;t<4;t++){
     const u=y+h*(.322+(t%2)*.326),v=z+w*(t<2?-.183:.183);
     p(x-w*.441,u,v,w*.229,.07,w*.229,steel,metal,0,PI/2);
     p(x-w*.479,u,v,w*.177,.03,w*.177,black,metal,0,PI/2);
     b(x-w*.496,u,v,.019,w*.147,w*.073,gold,metal)
   }
   b(x-w*.439,y+h*.469,z+w*.347,.059,h*.328,.051,gold,metal)
 }
 for(let i=0;i<7;i++){
   const z=(i-3)*1.195;
   box(6.062,.242,z,1.024,1.679,i);box(6.062,1.924,z,1.024,1.106,i+1)
 }
 stand(6.034,0,.986,8.54,3.359);
 sign?.('ORIENT  CROWN',6.452,3.643,0,3.814,.582,-PI/2,'#343437','#fcfcfc');
 for(const s of [-1,1]){
   glow(3.47,4.428,s*2.845,6.121,.112);
   desk(4.263,s*2.537,1.197,2.221,.83,black,steel);
   for(let j=0;j<3;j++)box(4.302,.84,s*2.537+(j-1)*.687,.593,.799,j+1);
   r(2.092,.533,s*2.317,1.192,.673,1.125,0x976945);
   r(2.544,1.053,s*2.317,.381,.883,1.124,0x976945);
   for(const d of [-1,1])r(2.057,.842,s*2.317+d*.492,.984,.383,.236,0x976945);
   stand(2.137,s*2.317,1.246,1.232)
 }
}

// CASETiFY's customisation station and curved pink display wall.
function charms({b,p,o,base,stand,desk,glow}){
 const pink=0xf7c7d6;
 base(pink,0xf9f6f4,white,pink);
 for(let i=0;i<21;i++){
   const a=(i-10)*.088,z=5.441*Math.sin(a),x=1.023+5.441*Math.cos(a);
   b(x,2.199,z,.111,4.296,.505,pink,'silk',-a);
   for(let j=0;j<6;j++){
     const y=1.029+j*.417;
     const c=[0xfcefd1,0xb3859f,0x223147,0xc5dabe,0xa34951,white,black][(i*3+j)%7];
     b(x-.082*Math.cos(a),y,z-.082*Math.sin(a),.076,.329,.187,c,'silk',-a);
     b(x-.124*Math.cos(a),y+.096,z-.124*Math.sin(a),.029,.083,.091,black,metal,-a);
     b(x-.129*Math.cos(a),y-.018,z-.129*Math.sin(a),.028,.049,.114,white,'silk',-a)
   }
   stand(x,z,.391,.502,4.421)
 }
 for(const s of [-1,1])glow(3.427,4.371,4.376*s,6.594,.079);
 const x=2.377,z=2.345;
 p(x,.472,z,1.777,.877,1.777,white);
 p(x,.925,z,2.079,.106,2.079,white);
 p(x,1.014,z,1.14,.16,1.14,pink);
 p(x,2.553,z,.74,2.898,.74,white);
 for(let i=0;i<24;i++){
   const a=i*PI/12;
   for(let j=0;j<4;j++){
     const t=.627+j*.101;
     b(x+t*Math.cos(a),1.006,z+t*Math.sin(a),.081,.048,.137,[0x3486ad,0x5d3137,0xb83434,0xba7abe,0xe9ba37][i%5],'silk',-a)
   }
 }
 stand(x,z,2.134,2.134,4.003);
 desk(2.434,-2.546,1.083,2.421,.995,white,white);
 for(let i=0;i<4;i++)for(let j=0;j<11;j++){
   const a=j*.475;
   o(2.134+i*.213+.119*Math.cos(a),1.039,-2.877+.371*Math.sin(a),.043,.044,.043,[gold,white,0xb93f7c][j%3])
 }
 b(2.746,1.572,-1.895,.097,1.168,.766,black);
 for(let i=0;i<7;i++)b(2.685,1.144+i*.141,-1.891,.041,.127,.711,[pink,0x424eaf,0xa78e49][i%3]);
 for(const u of [1.385,2.41,3.613]){
   p(u,2.29,-4.615,1.083,.087,1.083,cream,lit,0,0,PI/2);
   p(u,2.29,-4.551,.993,.081,.993,steel,metal,0,0,PI/2)
 }
}

function gadgets({b,base,desk,glow,stand}){
 base(0x313236,0xc7c0b3,white,0xbabf46);
 for(const s of [-1,1]){
   const z=2.979*s;
   desk(1.531,z,1.699,2.543,1.177,black,0xc1ca54);
   for(let j=0;j<3;j++)for(let i=0;i<9;i++){
     b(.648,.268+j*.29,z+(i-4)*.253,.066,.249,.167,white);
     b(.599,.247+j*.29,z+(i-4)*.253,.048,.171,.113,[0x3b6a73,0x717a66,0xae6690,black][(i+j)%4])
   }
   for(let j=0;j<8;j++){
     const y=.646+.399*j;
     b(3.483,y,4.358*s,5.814,.042,.524,black);
     glow(3.479,y-.046,4.204*s,5.644,.042);
     for(let i=0;i<17;i++)b(.896+i*.319,y+.173,4.369*s,.234,.286,.157,[0xeeeeeb,0xc9d3de,black,0xc6c795][(i*3+j)%4])
   }
   stand(3.484,s*4.351,5.824,.545,3.812)
 }
 desk(5.763,0,1.24,3.511,1.055,black,0xc6c350);
 for(let i=0;i<13;i++)b(5.514,1.189,(i-6)*.194,.081,.26,.135,[white,0x75aeb9,black][i%3])
}

function toys({b,p,o,base,stand,desk,glow}){
 base(white,0xe4d9c9,white,0x1f3448);
 const colors=[0x1072a4,0xc94339,0xf5ae2c,0x376364,0x42327a,0xd07880];
 // Independent geometric collectibles. No licensed character meshes.
 function figure(x,y,z,k,s){
   const c=colors[k%6];
   b(x,y+.162*s,z,.21*s,.304*s,.236*s,c);
   o(x,y+.444*s,z,.316*s,.332*s,.336*s,c,metal);
   p(x-.144*s,y+.447*s,z,.142*s,.085*s,.142*s,gold,metal,0,PI/2);
   for(const a of [-1,1])b(x,y+.211*s,z+.177*s*a,.085*s,.211*s,.101*s,c,'silk',0,0,a*.47)
 }
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     const y=.573+j*.617;
     b(3.374,y,s*4.357,5.973,.052,.566,gold,metal);
     glow(3.376,y-.048,s*4.277,5.891,.07);
     for(let i=0;i<10;i++)figure(.74+i*.573,y+.026,s*4.33,i+j,.782)
   }
   stand(3.374,s*4.36,5.988,.59,3.84);
   for(let j=0;j<4;j++)b(.417+j*1.977,2.105,s*4.074,.053,3.859,.055,gold,metal)
 }
 desk(4.929,0,2.013,3.021,.347,0xf47132,0xff9634);
 figure(4.921,.349,0,0,4.613);
 for(const s of [-1,1]){
   desk(1.694,2.851*s,1.187,1.669,.786,oak,white);
   figure(1.712,.787,s*2.853,s+2,1.942)
 }
}

function crystal({b,p,o,r,base,stand,desk,glow}){
 const red=0xab1722;
 base(0xf1eadf,0xdcb581,cream,gold,wood);
 b(3.697,.039,0,5.207,.02,4.849,red);
 // Glass candelabra, light sources, curved arms and dangling drops.
 p(3.771,4.185,0,.036,.62,.036,steel,metal);
 for(let i=0;i<5;i++)o(3.771,3.837-.259*i,0,.547-.076*i,.396,.547-.076*i,white,glass);
 for(let i=0;i<13;i++){
   const a=2*PI*i/13,z=.892*Math.sin(a),x=3.771+.892*Math.cos(a);
   for(let j=0;j<6;j++){
     const t=(j+.5)*PI/6,h=2.979-.269*Math.sin(t),rad=.892*(j+.5)/6;
     b(3.771+rad*Math.cos(a),h,rad*Math.sin(a),.21,.043,.043,steel,metal,-a,-.734*Math.cos(t))
   }
   p(x,3.056,z,.209,.097,.209,steel,metal);
   p(x,3.233,z,.061,.314,.061,white,lit);
   o(x,3.441,z,.087,.164,.087,cream,lit);
   for(let t=0;t<3;t++)o(x,2.946-.168*t,z,.094,.211,.094,t===2?white:steel,t===2?lit:metal)
 }
 r(5.441,.461,0,1.198,.477,2.962,0x696869);
 r(5.919,.845,0,.315,.96,2.873,0x777377);
 for(const s of [-1,1])r(5.486,.731,s*1.368,1.117,.444,.244,0x767279);
 stand(5.461,0,1.263,3.052);
 p(4.103,.527,.217,.869,.079,.869,white,stone);
 p(4.103,.323,.217,.084,.424,.084,black,metal);
 stand(4.151,.217,.689,.872);
 for(const s of [-1,1]){
   glow(3.459,4.38,s*4.277,6.411,.073);
   desk(3.413,4.153*s,5.631,.881,.772,cream,black);
   for(let j=0;j<4;j++){
     const y=.843+.694*j;
     b(3.447,y,s*4.267,5.422,.035,.537,steel,metal);
     glow(3.446,y-.053,s*4.378,5.412,.063);
     for(let i=0;i<9;i++){
       const x=1.217+i*.554,z=s*4.241;
       p(x,y+.048,z,.174,.043,.174,white,metal);
       p(x,y+.116,z,.03,.166,.03,white,metal);
       o(x,y+.273,z,.204,.236,.204,(j+i)%7?white:red,(j+i)%7?glass:metal);
       p(x,y+.368,z,.177,.016,.177,white,metal)
     }
   }
   for(let k=-1;k<=1;k++)b(3.425+k*2.738,2.224,s*4.556,.082,3.922,.228,gold,metal)
 }
 for(const z of [-2.614,2.614]){
   p(1.623,.416,z,.079,.754,.079,black,metal);
   p(1.622,.842,z,.612,.135,.612,red);
   stand(1.623,z,.638,.638)
 }
}

function silver({b,o,p,base,stand,desk,glow}){
 const green=0x586141;
 base(white,0xd8bca1,white,green,wood);
 for(let row=0;row<2;row++)for(let j=0;j<14;j++){
   const x=.504+j*.459;
   b(x,.03,-1.535+row*3.065,.017,.004,3.459,0xaf8f6b,wood,(row-.5)*.929)
 }
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     const x=1.554+1.885*j;
     b(x,2.151,s*4.541,1.814,3.546,.276,s===1?0xf3cc9f:green);
     b(x-.922,2.138,4.284*s,.089,3.552,.662,cream,stone);
     for(let k=0;k<4;k++){
       const y=.832+.711*k;
       b(x,y,4.084*s,1.807,.061,.714,cream,stone);
       glow(x,y-.049,4.071*s,1.782,.079);
       for(let i=0;i<3;i++){
         const u=x+(i-1)*.453;
         if(k%2===0){
           p(u,y+.294,s*4.191,.396,.034,.396,steel,metal,0,0,PI/2);
           p(u,y+.294,s*4.161,.305,.021,.305,white,(i+j)%3===0?metal:stone,0,0,PI/2)
         }else{
           p(u,y+.082,s*4.182,.201,.095,.201,steel,metal);
           o(u,y+.227,s*4.182,.236,.342,.236,steel,metal);
           p(u,y+.413,s*4.182,.143,.163,.143,steel,metal)
         }
       }
     }
   }
   stand(3.453,s*4.152,5.741,.871,3.937)
 }
 b(6.492,2.153,0,.266,4.136,4.114,green);
 for(let j=0;j<3;j++){
   const y=1.521+.751*j;
   b(6.084,y,0,.617,.044,3.854,cream);
   glow(6.133,y-.044,0,.391,3.734);
   for(let i=0;i<6;i++){
     const z=(i-2.5)*.534;
     p(6.124,y+.292,z,.484,.052,.484,steel,metal,0,PI/2);
     p(6.085,y+.292,z,.358,.033,.358,cream,stone,0,PI/2)
   }
 }
 desk(6.11,0,.828,3.896,.954,green,cream);
 desk(4.547,0,1.344,2.198,.932,oak,oak,true);
 for(let j=0;j<4;j++){
   const z=(j-1.5)*.474;
   p(4.529,.993,z,.387,.101,.387,steel,metal);
   p(4.529,1.062,z,.337,.052,.337,white)
 }
}
