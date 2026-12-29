// Showroom reconstructions. X measures depth into the bay, Z runs to the
// right and Y is the height above the mall floor. Views and limits in RUNWAY.md.
const names=new Set(['Acne Studios','adidas','Alo Yoga',"Arc'teryx",'Balenciaga','Bally','ba&sh',
 'Beyond The Vines','Burberry','Celine','Charles & Keith','Chloé','COS','Ferragamo',
 'Kate Spade New York','Longchamp','Lululemon','Polène','Roger Vivier','Saint Laurent','Valentino','Versace','Zegna']);
const black=0x19191d,white=0xf4f3ee,cream=0xf4e8d6,steel=0xb3b9bc,nickel=0x7b8082,gold=0xbe9454,
      charcoal=0x343438,tan=0xb9916a,walnut=0x6c432c,red=0xb31e24,wine=0x702131,
      blush=0xe1a4ac,leaf=0x356040,navy=0x1e3550,denim=0x5475a4,purple=0x49366c,
      wood='timber',stone='stone',metal='metal',lit='lit',glass='glass',sides=[-1,1];
const {sin,cos,PI}=Math;
const neutral=[black,cream,white,navy,tan,black],colour=[blush,white,red,denim,navy,leaf],coats=[tan,cream,black,navy,white];
export function runway({name},kit){
 if(!names.has(name))return false;
 const {b,p,o,r,block,glow,shade}=kit;
 function room(floor,rear,left,right=left,ceiling=white,finish=stone){
   b(3.41,.023,0,6.818,.009,9.66,floor,finish);
   b(6.696,2.244,0,.084,4.463,9.607,rear,finish);
   b(3.404,4.515,0,6.815,.05,9.616,ceiling);
   for(const s of sides){
     b(3.402,2.253,s*4.766,6.803,4.456,.084,s<0?left:right,finish);
     shade(3.455,.005,s*4.62,6.593,.856)
   }
   shade(6.514,.005,0,.947,9.384)
 }
 function trim(x,y,z,w,d,c,t=.027,m=metal){
   for(const s of sides){
     b(x+t*.01,y,z+s*d/2,w,t,t,c,m);
     b(x+s*w/2,y,z,t,t,d+t,c,m)
   }
 }
 function tracks(zs,c=black,n=5){
   for(const z of zs){
     b(3.42,4.422,z,6.13,.064,.076,c,metal);
     for(let i=0;i<n;i++){
       const x=.813+i*5.174/(n-1);
       p(x,4.339,z,.111,.194,.117,c,metal,0,.241);
       p(x+.024,4.239,z,.088,.025,.079,white,lit,0,.241)
     }
   }
 }
 function spots(nx,nz,c){
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const x=.678+i*5.402/(nx-1),z=(j/(nz-1)-.5)*7.691;
     p(x,4.439,z,.138,.061,.138,c,metal);
     p(x,4.398,z,.088,.024,.088,white,lit)
   }
 }
 function base(x,z,w,d,h,c,m=stone){
   b(x,(h+.03)/2,z,w,h-.03,d,c,m);
   block(x,0,z,w,d,h+.531);
   shade(x,.021,z,w+.663,d+.61)
 }
 function pedestal(x,z,d,h,c,style=stone){
   p(x,(h+.03)/2,z,d,h-.03,d,c,style);
   shade(x,.018,z,d+.494,d+.521);block(x,0,z,d,d,h+.554)
 }
 function plant(x,z,height,body=white){
   pedestal(x,z,.576,.638,body);
   p(x,.643,z,.529,.029,.529,walnut);
   p(x,(height+.602)/2,z,.058,height-.61,.056,walnut,wood);
   for(let j=0;j<28;j++){
     const a=j*2.39996;
     o(x+.308*cos(a),height-.623+.471*sin(j*.753),z+.387*sin(a),.181,.567,.344,j%2?leaf:0x6b874b,undefined,-a,.881)
   }
 }
 function chair(x,z,c,d=1.038){
   r(x,.344,z,.956,.547,d,c);
   r(x+.361,.729,z,.236,.581,d,c);
   for(const s of sides)r(x,.642,z+s*(d/2-.094),.876,.174,.188,c);
   shade(x,.026,z,1.511,d+.613);
   block(x,0,z,.982,d,1.08)
 }
 function bag(x,y,z,c,type=0){
   const w=type===2?.311:.413,h=type===2?.199:.259;
   (type===1?o:b)(x,y+.5*h,z,.165,h,w,c);
   b(x-.079,y+h*.721,z,.026,h*.383,w*.916,c);
   b(x-.095,y+h*.495,z,.021,.052,.043,gold,metal);
   for(let i=0;i<5;i++){
     const a=(i+.5)*PI/5;
     b(x-.021,y+h+.131*sin(a),z+.091*cos(a),.021,.083,.018,c,undefined,0,0,-a)
   }
 }
 function shoe(x,y,z,c,trainer=true){
   o(x,y+.041,z,.143,.061,.348,trainer?white:c);
   o(x,y+.079,z,.144,.104,.351,c);
   o(x,y+.125,z+.082,.133,.148,.154,c);
   o(x,y+.188,z+.083,.079,.031,.098,black);
   if(trainer)for(let j=0;j<3;j++)b(x,y+.125+j*.014,z-.082+j*.032,.113,.01,.012,c===white?black:white);
   else p(x,y+.042,z+.138,.021,.089,.02,gold,metal)
 }
 function folded(x,y,z,c,k=3){
   for(let i=0;i<k;i++){
     b(x,y+.039+i*.068,z,.424,.063,.452,c);
     b(x-.219,y+.046+i*.068,z,.013,.023,.067,cream)
   }
 }
 function rail(x,z,w,palette=neutral,along=false,n=9,h=2.226){
   function put(dx,y,t,l,height,d,c,m,yaw=0){
     if(along)b(x+t,y,z-dx,d,height,l,c,m,yaw);
     else b(x+dx,y,z+t,l,height,d,c,m,yaw)
   }
   for(const s of sides)put(0,h*.5,s*w/2,.024,h,.026,nickel,metal);
   put(0,h,0,.039,.039,w,steel,metal);
   for(let i=0;i<n;i++){
     const t=(i+.5-n/2)*w*.936/n,c=palette[Math.floor(i*palette.length/n)],length=.709+(i%4)*.136;
     put(0,h-.06,t,.014,.14,.014,nickel,metal);
     put(0,h-.141,t,.473,.052,.044,tan,wood,-.122);
     put(0,h-.147-.5*length,t,.39,length,.093,c,undefined,-.122);
     for(const s of sides)put(s*.213,h-.466,t+.033*s,.098,.621,.104,c,undefined,-.122)
   }
   block(x,0,z,along?w:.622,along?.622:w,h+.04);
   shade(x,.022,z,along?w:1.149,along?1.149:w)
 }
 function model(x,y,z,top,legs,skin=cream){
   for(const s of sides){
     const offset=s*.052;
     o(x-.041+offset,y+.069,z+.119*s,.229,.117,.132,black);
     p(x+offset,y+.506,z+.106*s,.147,.817,.156,legs,undefined,0,.075*s);
     p(x,y+1.319,z+.232*s,.114,.428,.117,top,undefined,0,-.104,s*.157);
     p(x-.057,y+.995,z+.244*s,.099,.276,.093,skin,undefined,0,-.201,-s*.164);
     o(x-.097,y+.851,z+.217*s,.064,.143,.078,skin)
   }
   p(x,y+1.109,z,.291,.495,.394,top);
   o(x,y+1.408,z,.299,.321,.532,top);
   p(x,y+1.576,z,.089,.192,.09,skin);
   o(x-.018,y+1.761,z,.201,.264,.183,skin);
   o(x-.041,y+1.699,z,.152,.177,.163,skin);
   b(x-.151,y+1.201,z,.012,.553,.009,nickel,metal);
   block(x,0,z,.452,.609,1.917+y);
   shade(x,.018,z,.722,.901)
 }
 function backWall(w,y,n,c,colors,kind='bag',light=true){
   for(let i=0;i<n;i++){
     const level=y+i*.711;
     b(6.211,level,0,.667,.044,w,c,metal);
     if(light)glow(6.012,level-.033,0,.041,w-.053);
     const count=Math.floor(w/.868);
     for(let j=0;j<count;j++){
       const z=(j+.5-count*.5)*w/count,color=colors[(i+j)%colors.length];
       if(kind==='bag')bag(6.193,level+.026,z,color,(i+j)%3);
       else if(kind==='shoe')shoe(6.193,level+.026,z,color);
       else folded(6.193,level+.026,z,color,3+(i+j)%2)
     }
   }
   block(6.232,0,0,.691,w,y+n*.712)
 }
 function planks(tint){
   for(let i=0;i<32;i++)b(3.382,.029,(i-15.5)*.293,6.619,.002,.009,tint)
 }
 function arch(x,z,width,spring,t,c,m){
   for(const s of sides)b(x,spring/2,z+s*width/2,t,spring,t,c,m);
   for(let k=0;k<24;k++){
     const a=(k+.5)*PI/24;
     b(x,spring+width*.5*sin(a),z+width*.5*cos(a),t,t,width*.069,c,m,0,0,PI/2-a)
   }
 }

 if(name==='Beyond The Vines'){
   const electric=0x1d64af,blue=0x213c75,orange=0xe24c23;
   room(blue,white,white,tan,steel);
   for(let j=0;j<26;j++)b(3.352,4.37,(j-12.5)*.36,6.278,.088,.026,nickel,metal);
   for(let j=0;j<19;j++)b(.359+.338*j,4.372,0,.026,.088,9.074,nickel,metal);
   for(const s of sides){
     b(.345,1.788,s*3.296,.139,3.486,.261,electric);
     block(.346,0,s*3.296,.143,.261,3.565);
     b(.324,3.416,s*2.942,.136,.211,3.63,electric)
   }
   const nylon=[0x96b782,0xc172ac,0x94d3de,0xe46637,0xeebf52,0x554b96,0x376861,cream];
   // Small ruched bags suspended by narrow woven straps.
   function dumpling(x,y,z,c,side=false){
     o(x,y+.158,z,side?.398:.167,.257,side?.167:.398,c);
     for(const s of sides){
       o(x+(side?s*.135:0),y+.246,z+(side?0:s*.135),.116,.113,.114,c);
       b(x+(side?s*.074:0),y+.393,z+(side?0:s*.074),.023,.311,.024,c,undefined,0,side?s*.341:0,side?0:-s*.341)
     }
   }
   for(let i=0;i<7;i++){
     const z=(i-3)*1.176;
     b(6.551,2.161,z,.124,3.727,1.141,0xe9e6df);
     b(6.434,2.17,z-.553,.05,3.659,.019,white,lit);
     for(let j=0;j<4;j++){
       b(6.251,.623+j*.742,z,.541,.028,1.013,white);
       dumpling(6.236,.648+j*.742,z,nylon[(j*3+i)%8])
     }
   }
   block(6.215,0,0,.618,8.278,3.728);
   const x=3.284,z=-2.279;
   pedestal(x,z,1.943,.354,electric);
   p(x,2.087,z,.566,3.665,.566,orange);
   for(const y of [.391,1.19,1.989,2.788]){
     p(x,y,z,1.899,.047,1.899,white);
     for(let j=0;j<8;j++){
       const a=j*PI/4;
       dumpling(x+.638*cos(a),y+.028,z+.638*sin(a),nylon[(j+Math.floor(y*3))%8],j===2||j===6)
     }
   }
   p(x,3.942,z,1.967,.243,1.967,tan,wood);
   p(x,3.805,z,1.851,.036,1.851,white,lit);
   base(3.314,2.713,3.452,.987,.975,white);
   for(let j=0;j<8;j++){
     b(1.94+j*.389,1.521,2.694,.225,1.057,.176,nylon[j]);
     for(let k=0;k<3;k++)b(1.94+j*.389,.277+k*.238,2.196,.332,.178,.184,nylon[(j+k)%8])
   }
   for(const t of sides)b(3.314+t*1.651,1.514,2.719,.049,1.338,.047,steel,metal);
   b(3.314,2.161,2.719,3.34,.059,.049,steel,metal);
   return true
 }

 if(name==='Polène'){
   room(0xe6d8c6,walnut,0xd7c1a4);
   // Fragmented canopy. Each step is pitched toward the central axis,
   // with a seam of reflected light visible between the timber plates.
   for(let j=0;j<9;j++){
     const a=(j-4)*.292,z=4.838*sin(a),y=2.841+1.291*cos(a);
     for(let k=0;k<8;k++){
       const x=.593+k*.767;
       b(x,y-.067*((j+k)%3),z,.714,.118,1.201-.131*Math.abs(j-4),[cream,0xc6a988,0xae895f,0xd9bf9e][(k*3+j)%4],k%3?wood:metal,0,0,a*.418)
     }
     if(j%2===1)glow(3.326,y-.206,z,6.123,.063)
   }
   for(const s of sides){
     base(3.366,s*4.051,5.953,.933,.674,walnut,wood);
     for(let i=0;i<5;i++){
       const x=1.061+i*1.151;
       b(x,2.251,s*4.616,1.105,3.622,.074,i===2?0x644934:cream,stone);
       for(let j=0;j<3;j++){
         b(x,.891+j*.837,s*4.12,1.116,.059,.696,walnut,wood);
         b(x,1.076+j*.837,s*4.044,.43,.314,.193,[walnut,cream,black,wine][(i+j)%4]);
         for(let k=0;k<8;k++){
           const a=(k+.5)*PI/8;
           b(x+.117*cos(a),1.238+j*.837+.144*sin(a),s*4.029,.059,.018,.026,walnut,undefined,0,a-PI/2)
         }
       }
     }
     for(let j=0;j<5;j++)b(.259,.463+j*.67,s*(3.418+j*.131),.233,.637,1.613-j*.194,j%2?cream:0xceb896,stone);
     block(.264,0,s*3.489,.238,1.611,3.524)
   }
   for(let i=0;i<25;i++)b(6.533,2.092,(i-12)*.339,.109,4.137,.318,i%2?walnut:0x865338,wood);
   for(const s of sides)arch(6.194,s*2.61,2.827,2.151,.15,0xc7ad8d,metal);
   block(6.177,0,0,.246,8.195,3.92);
   base(4.494,0,1.247,3.57,.911,walnut,wood);
   b(4.494,.956,0,1.461,.146,3.814,0x885635,wood);
   for(let j=0;j<5;j++)bag(4.317,1.036,(j-2)*.69,[tan,wine,cream,black,walnut][j],j%2);
   return true
 }

 const alo=name==='Alo Yoga',arc=name==="Arc'teryx",lulu=name==='Lululemon';
 if(alo||arc||lulu||name==='adidas'){
   const adidas=name==='adidas',shell=arc?0x514b45:alo?cream:lulu?tan:steel;
   const fabrics=alo?[black,blush,white,0x8a8193,navy]:arc?[0x87aac2,white,black,blush,0x996d97]:lulu?[leaf,0xa1c0c5,navy,cream,black]:[0xe8cb36,red,black,white,navy];
   room(alo?cream:adidas?0x99968e:0xd4b087,shell,shell,white,white,arc||lulu?wood:stone);
   if(arc||lulu)planks(0x946c4f);
   if(alo){
     for(const s of sides){
       plant(.919,s*1.999,2.349,black);
       plant(4.981,s*3.038,2.497,0x826044);
       rail(3.858,4.179*s,3.996,fabrics,true,14,2.069);
       base(3.038,1.984*s,1.986,1.194,.655,0xc69868,wood);
       for(let k=0;k<3;k++)for(const t of sides)folded(2.443+.597*k,.656,s*1.984+t*.266,fabrics[(k+t+1)%5],k%2?4:3)
     }
     for(let j=0;j<13;j++)for(const s of sides)b(1.692,1.875,3.329+(j-6)*.172,.059,3.623,.057,tan,wood,0,0,s*.137);
     block(1.694,0,3.329,.116,2.623,3.564);
     for(let j=0;j<3;j++)model(.779,.042,2.804+j*.693,j===1?black:white,black);
     for(let i=0;i<3;i++)rail(6.046,(i-1)*2.736,2.438,fabrics,false,9);
     spots(5,4,0xd7d3ca)
   }else if(arc){
     for(const s of sides){
       b(.481,1.781,s*2.521,.602,3.525,.691,0x3f3f3b,stone);
       b(.167,1.778,s*2.227,.038,3.511,.054,white,lit);
       block(.481,0,s*2.521,.617,.691,3.55);
       for(let j=0;j<26;j++)b(.541+j*.226,2.156,s*4.622,.071,4.146,.095,0x343631,stone,0,0,0);
       for(let i=0;i<5;i++){
         b(3.396,.638+i*.578,s*4.26,5.436,.043,.749,steel,metal);
         glow(3.396,.603+i*.578,s*4.046,5.283,.069);
         for(let j=0;j<5;j++)shoe(1.28+j*1.055,.669+i*.578,s*4.194,fabrics[(i+j)%5])
       }
       block(3.396,0,s*4.26,5.436,.749,3.574)
     }
     for(let j=0;j<3;j++){
       rail(6.079,(j-1)*2.733,2.528,fabrics,false,9);
       b(6.535,3.066,(j-1)*2.733,.066,1.033,2.522,0xa1907d,stone);
       glow(6.248,3.736,(j-1)*2.733,.262,2.569)
     }
     base(4.692,0,1.362,2.07,.426,0x996f4c,wood);
     model(4.795,.441,.408,black,0x70574b,0x2d2e2b);
     model(2.776,.039,-1.996,0x918092,black);
     tracks([-3.627,-1.419,1.419,3.627])
   }else if(lulu){
     // Changing-height timber fins converge in the ceiling over the rails.
     for(let j=0;j<22;j++){
       const x=.397+j*.283,h=.284+.391*(1+sin(j*.319));
       b(x,4.388-h/2,-.918,.113,h,6.961,0x805033,wood,.082*sin(j*.332));
       if(j%4===0)glow(x,4.373-h,-.626,.037,6.192)
     }
     for(const s of sides){
       rail(3.876,s*4.12,4.61,[white,0x7f998c,black,navy,blush],true,14);
       for(let j=0;j<2;j++){
         const x=1.659+j*2.659;
         base(x,2.314*s,1.933,1.082,.227,tan,wood);
         rail(x,2.314*s,1.73,fabrics,true,8,1.675)
       }
     }
     backWall(7.962,.573,4,cream,fabrics,'fold');
     tracks([2.919,4.003],white)
   }else{
     for(let j=0;j<3;j++){
       b(3.36,4.241,(j-1)*.622,4.454,.118,.53,black,metal);
       b(3.36,4.169,(j-1)*.622,4.285,.032,.406,0x9ed6eb,lit)
     }
     tracks([-4.068,-2.026,2.026,4.068],black,7);
     for(const s of sides){
       rail(3.276,4.228*s,5.205,fabrics,true,18);
       for(let i=0;i<3;i++)rail(1.047+i*1.702,2.287*s,1.627,i%2?neutral:fabrics,false,6,1.826);
       model(.686,.04,s*1.584,s>0?red:0xc0b49e,black,charcoal)
     }
     backWall(7.828,.611,5,white,neutral,'shoe');
     base(4.623,0,1.244,1.961,.353,black);
     for(const t of sides){
       base(4.694,t*.571,.837,.739,.706,white);
       shoe(4.526,.728,t*.571,0xd4d638)
     }
   }
   return true
 }

 const burberry=name==='Burberry',kate=name==='Kate Spade New York';
 if(burberry||kate){
   room(0xd9c397,cream,cream,white,white,wood);
   planks(0xaa835e);
   const cloth=burberry?[tan,cream,0x44446a,0x7b383a,0x254873]:[blush,leaf,0xb65a4e,black,white];
   for(const s of sides){
     rail(3.48,s*4.184,4.221,cloth,true,11);
     glow(3.441,3.339,s*4.227,5.264,.059)
   }
   if(burberry){
     p(4.061,.039,0,3.822,.018,5.803,0xd6a441);
     for(const s of sides){
       chair(3.941,s*1.835,purple,1.25);
       for(let j=0;j<9;j++)for(const t of sides)b(3.458,.445,s*1.835+(j-4)*.118,.014,.413,.024,0x704892,undefined,0,0,t*.774)
     }
     base(4.648,0,.951,1.163,.513,tan,wood);
     tracks([-3.651,-1.643,1.643,3.651]);
     rail(6.074,2.448,3.521,cloth,false,13);
     for(let i=0;i<3;i++)for(let j=0;j<4;j++){
       const z=-3.511+j*.907,y=.691+i*.911;
       b(6.237,y,z,.661,.042,.919,tan,wood);
       b(6.236,y+.45,z-.449,.662,.892,.04,tan,wood);
       bag(6.23,y+.034,z,cloth[(j+i)%5])
     }
     block(6.222,0,-2.136,.712,3.793,3.408)
   }else{
     arch(6.221,0,4.15,1.94,.169,0xd29d69,wood);
     arch(6.124,0,4.028,1.941,.043,white,lit);
     for(const s of sides){
       b(6.391,1.814,3.41*s,.158,3.568,1.178,0x60572d);
       block(6.377,0,s*3.416,.189,1.18,3.626)
     }
     backWall(3.896,.713,3,tan,cloth);
     chair(4.612,-1.94,cream,2.661);
     chair(3.473,2.117,white);chair(4.608,2.179,cream);
     pedestal(4.321,0,.973,.526,0xc58651,wood);bag(4.292,.526,0,red,2);
     spots(3,5,gold);
     trim(3.4,4.418,0,5.932,8.821,gold,.042)
   }
   return true
 }

 if(name==='Versace'||name==='Ferragamo'){
   const versace=name==='Versace';
   room(cream,0xe2cb9f,cream,white,cream);
   const dye=versace?0x95623d:0x875f48;
   // Rounded mosaic motifs from the overhead and garment-rail photographs.
   for(const x of [1.733,4.808])for(const z of [-3.119,0,3.119]){
     for(let k=0;k<4;k++)p(x,.032+.004*k,z,2.881-k*.582,.004,2.881-k*.582,k%2?cream:dye,stone);
     for(let k=0;k<32;k++){
       const a=k*PI/16;
       b(x+1.079*cos(a),.054,z+1.079*sin(a),.184,.004,.089,dye,stone,-a)
     }
   }
   for(const s of sides){
     rail(3.636,4.063*s,4.117,versace?[black,black,navy,0x603931]:neutral,true,13);
     if(versace){
       glow(3.494,3.326,4.402*s,5.338,.089);
       b(3.494,.342,4.396*s,5.426,.17,.373,white);
       p(2.863,2.934,s*2.611,.021,3.055,.021,gold,metal);
       b(2.863,1.38,s*2.611,.516,.042,1.076,black,metal);
       bag(2.864,1.41,s*2.611,black)
     }else{
       base(1.29,s*2.716,1.529,2.189,.61,white);
       for(let i=0;i<3;i++){
         const z=(1.992+i*.734)*s;
         b(1.263,.881,z,.456,.537,.539,[0x337a62,0x9eb4c5,0xcf9177][i]);
         bag(1.254,1.159,z,neutral[i],2)
       }
       for(let i=0;i<4;i++)p(3.829,2.213,s*(2.041+i*.275),.063,4.361,.059,gold,metal);
       block(3.829,0,s*2.45,.14,.986,4.37)
     }
   }
   if(versace){
     rail(6.039,0,5.467,[black,0x694328,black,navy],false,14);
     for(let j=0;j<3;j++)glow(2.421+j*1.338,4.393,0,.041,6.125)
   }else{
     backWall(8.311,.837,4,walnut,[leaf,navy,walnut,black,red]);
     trim(3.436,4.358,0,5.903,8.878,cream,.076,lit);spots(4,4,gold)
   }
   return true
 }

 const ck=name==='Charles & Keith',vivier=name==='Roger Vivier';
 if(ck||vivier||name==='Valentino'){
   room(ck?0xa9a5a0:cream,white,white,white,white);
   const tone=ck?steel:vivier?gold:0xa99d91;
   for(const s of sides){
     for(let j=0;j<4;j++){
       const y=.561+j*.696;
       b(3.62,y,s*4.274,5.071,.045,.702,tone,metal);
       glow(3.674,y-.039,s*4.127,4.982,.049);
       for(let k=0;k<6;k++)shoe(1.58+k*.811,y+.033,s*4.176,coats[(j+k)%5],ck)
     }
     block(3.636,0,s*4.214,5.169,.78,3.207)
   }
   backWall(7.737,.752,3,white,[tan,black,wine,navy,cream]);
   if(ck){
     for(const s of sides){
       for(let i=0;i<2;i++){
         const x=1.982+i*2.544,z=s*2.533;
         base(x,z,2.048,1.33,.644,0xe3e0dd);
         b(x,.779,z,1.697,.241,.567,white);
         for(let j=0;j<3;j++){
           bag(x-.631+j*.648,.911,z,[black,0xc95c21,tan][(j+i)%3],j);
           shoe(x-.651+j*.646,.659,z-s*.481,coats[(i+j)%5],true)
         }
       }
     }
     spots(6,6,steel)
   }else if(vivier){
     for(const s of sides){
       for(const t of sides){
         const z=s*(2.84+t*.592);
         pedestal(.842,z,.878,t>0?1.042:.811,red);
         bag(.825,t>0?1.058:.833,z,t>0?black:0xe1b82b);
         p(1.161,1.418,z,.837,.051,.837,gold,metal,0,PI/2);
         p(1.123,1.418,z,.727,.032,.727,0x635646,metal,0,PI/2)
       }
       base(3.508,2.414*s,1.783,1.186,.774,0x64362b,wood);
       trim(3.508,1.141,2.414*s,1.739,1.13,gold);
       b(3.508,.949,2.414*s,1.75,.361,1.147,0xb6d6d5,glass);
       shoe(3.315,.781,2.414*s,black,false)
     }
     spots(4,5,gold)
   }else{
     b(3.318,.044,0,5.361,.021,7.132,0x752637);
     for(const s of sides){
       for(let i=0;i<3;i++){
         r(2.107+i*1.063,.361,2.431*s,.966,.621,1.259,wine);
         o(2.107+i*1.063,.688,2.431*s,.923,.328,1.171,0x632130)
       }
       block(3.17,0,s*2.431,3.215,1.267,.92)
     }
     spots(6,6,steel);model(4.671,.049,0,red,black)
   }
   return true
 }
 function shelves(s,c,colors,foot=false,span=5.52,mid=3.25){
   for(let i=0;i<4;i++){
     const h=.472+i*.627;
     b(mid,h,s*4.303,span,.034,.572,c,metal);
     glow(mid,h-.029,s*4.078,span,.024);
     const n=Math.floor(span/.714);
     for(let j=0;j<n;j++){
       const x=mid+(j+.5-n*.5)*span/n,col=colors[(i+j)%colors.length];
       if(foot)shoe(x,h+.019,s*4.276,col,false);
       else{
         const w=(i+j)%2?.343:.434;
         b(x,h+.152,s*4.292,w,.268,.144,col);
         b(x,h+.191,s*4.218,w*.954,.111,.022,col);
         b(x,h+.142,s*4.202,.044,.041,.014,gold,metal);
         for(const t of sides)b(x+t*.078,h+.339,s*4.28,.024,.139,.018,col);
         b(x,h+.406,s*4.28,.175,.022,.022,col)
       }
     }
   }
   block(mid,0,s*4.299,span,.627,2.883)
 }
 if(name==='Acne Studios'){
   room(0xcbbdbb,steel,0xd4cccd,steel);
   tracks([-3.41,0,3.41],steel);
   rail(3.241,-4.142,5.392,[blush,white,black,denim],true,19);
   shelves(1,steel,[black,blush,wine]);
   for(let i=0;i<14;i++)b(6.59,2.031,(i-6.5)*.644,.084,4.026,.621,i%2?steel:nickel,metal);
   backWall(7.28,.655,4,steel,[blush,black,white]);
   base(2.35,2.173,1.925,1.261,.773,steel,metal);
   bag(2.22,.777,2.12,blush,1)
 }
 if(name==='Balenciaga'){
   room(0x888785,0xb3b3b2,0x183729,0x858580,steel);
   for(let i=0;i<7;i++)b(.591+i*.936,4.416,0,.124,.089,8.931,white,lit);
   shelves(-1,steel,[red,black,white]);
   rail(3.242,4.167,5.721,[black,charcoal,navy,white],true,18);
   backWall(7.213,.471,4,steel,[white,black,red],'shoe');
   for(const s of sides){
     for(const t of sides)b(2.64+t*1.121,.497,s*2.298,.068,.938,.938,steel,metal);
     for(const h of [.261,.994]){
       b(2.64,h,s*2.298,2.451,.045,1.041,steel,metal);
       for(let i=0;i<5;i++)shoe(1.821+i*.421,h+.024,s*2.298,neutral[i])
     }
     block(2.64,0,s*2.298,2.451,1.041,1.32)
   }
 }
 if(name==='Bally'){
   room(cream,0xe2c6be,white);spots(5,5,gold);
   shelves(-1,gold,coats,true);shelves(1,gold,neutral);
   base(5.451,0,1.022,3.154,1.048,black);
   base(2.623,-2.251,2.253,1.262,.866,0xd9a89e);
   for(let i=0;i<3;i++)bag(1.927+i*.658,.868,-2.251,[black,cream,red][i],i);
   chair(3.542,2.271,0xd9a89e)
 }
 if(name==='ba&sh'||name==='COS'){
   const cosShop=name==='COS';
   room(cosShop?0xd2b597:white,white,white);
   tracks([-3.591,3.591]);
   if(cosShop)planks(tan);
   for(let i=0;i<3;i++){
     const x=cosShop?4.753:1.32+1.623*i,z=cosShop?(i-1)*1.441:0;
     p(x,3.917,z,.017,1.065,.017,black);
     o(x,3.267,z,.678,.678,.678,cream,lit)
   }
   rail(3.184,-4.029,5.739,[white,cream,black],true,23);
   rail(3.184,4.029,5.739,cosShop?coats:[red,wine,red],true,21);
   if(cosShop){
     base(5.204,0,.969,5.333,1.069,tan,wood);
     for(let i=0;i<31;i++)b(4.706,.563,(i-15)*.171,.019,.968,.023,walnut,wood);
     for(const s of sides){
       rail(2.514,2.29*s,1.721,neutral,false,10,1.721);
       b(5.124,1.187,s*1.741,.073,.24,.433,black)
     }
   }else{
     for(const s of sides)model(1.068,.064,2.239*s,s>0?red:white,black);
     pedestal(3.031,2.237,.839,.976,tan,wood);
     bag(3.031,.978,2.237,wine,1);backWall(5.07,.69,3,white,neutral)
   }
 }
 if(name==='Celine'){
   room(0xece7df,cream,white);
   trim(3.332,4.433,0,5.691,8.661,white,.101,lit);
   for(let i=0;i<80;i++)b(6.579,2.113,(i-39.5)*.114,.126,4.104,.041,0xe0d2bf,stone);
   backWall(8.282,.694,4,cream,[black,white,tan]);
   for(const s of sides){
     shelves(s,white,neutral,false,3.512,4.027);
     base(2.096,s*2.336,1.954,1.13,.762,black,metal);
     b(2.096,.967,s*2.336,1.93,.391,1.09,steel,glass);
     trim(2.096,1.168,s*2.336,1.917,1.094,black);
     bag(2.096,.766,s*2.336,tan,2)
   }
 }
 if(name==='Chloé'){
   room(cream,white,white);spots(5,6,tan);
   b(3.332,.036,0,4.312,.013,5.771,0xcbb7a1);
   for(const s of sides){
     for(let i=0;i<24;i++)b(.361+i*.256,2.172,s*4.609,.241,4.116,.077,cream,stone,s*.409);
     shelves(s,gold,[tan,cream,white],true);
     base(3.441,s*2.021,1.71,.822,.364,tan,wood);
     r(3.441,.433,s*2.021,1.717,.157,.831,cream)
   }
   backWall(5.072,.592,3,tan,[tan,cream,blush])
 }
 if(name==='Longchamp'){
   room(cream,tan,cream);spots(6,4,white);
   for(const s of sides){
     shelves(s,tan,[leaf,navy,red,tan]);
     p(3.114,.039,s*2.044,3.623,.017,3.623,s>0?leaf:navy);
     p(3.114,.052,s*2.044,2.856,.013,2.856,s<0?leaf:navy);
     pedestal(3.114,s*2.044,1.424,.857,tan,wood);
     for(const t of sides)bag(3.114,.858,s*2.044+t*.343,t>0?red:navy)
   }
   backWall(6.991,.697,3,tan,colour)
 }
 if(name==='Zegna'){
   room(tan,cream,walnut);planks(walnut);
   for(const s of sides){
     for(let i=0;i<46;i++)b(.357+i*.132,2.186,s*4.608,.065,4.28,.106,0x925d3c,wood);
     rail(3.343,s*4.027,5.699,coats,true,16);
     model(1.248,.031,s*2.371,s>0?cream:tan,s>0?tan:cream);
     p(3.391,3.912,s*2.717,.019,1.108,.019,black)
   }
   b(3.391,3.355,0,.211,.133,6.725,cream,lit);
   backWall(7.715,.52,4,cream,coats,'fold');
   base(3.221,-2.171,2.026,.985,.917,walnut,wood);
   for(let i=0;i<3;i++)folded(2.631+i*.602,.918,-2.171,coats[i])
 }
 if(name==='Saint Laurent'){
   room(white,white,black,black,black);
   spots(6,6,black);
   backWall(7.57,.478,4,black,[black,tan,white,red]);
   for(const s of sides){
     b(1.121,1.793,s*3.745,.421,3.543,1.341,black,stone);
     block(1.121,0,s*3.745,.421,1.341,3.543);
     rail(3.236,s*2.545,2.458,[black,0xc55425,red,tan],true,9);
     for(let i=0;i<5;i++)b(6.442,1.921,s*(.836+i*.821),.161,3.74,.025,black,metal)
   }
 }
 return true
}
