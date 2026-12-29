// Approximate gallery-scale reconstructions. See COUTURE.md for reference
// views and the limits of each interpretation. Local X runs into the shop.
const chalk=0xf5f3ed,plaster=0xece3d6,ink=0x1a1920,coal=0x312d30,
      brass=0xc4a269,nickel=0xbcbcc0,blush=0xda9c9f,walnut=0x593927,
      stone='stone',metal='metal',wood='timber',lit='lit',glass='glass',
      PI=Math.PI,sides=[-1,1];
const designs=new Set(['Dior','Dior Men','Baby Dior','Chanel','Gucci','Gucci Kids','Moncler','Zara','Gentle Monster']);

export function couture({name},kit){
 if(!designs.has(name))return false;
 const {b,r,o,p,block,shade,glow}=kit;
 const floor=.024;
 function lineRoom(back,side,ground,ceiling,material=stone){
   b(3.49,.021,0,6.96,.006,9.73,ground,material);
   b(6.707,2.28,0,.099,4.53,9.68,back,stone);
   b(3.47,4.53,0,6.85,.039,9.65,ceiling);
   for(const s of sides){
     b(3.44,2.265,s*4.788,6.72,4.52,.108,side,stone);
     b(3.44,.091,s*4.704,6.73,.138,.068,ceiling,metal);
     shade(3.44,.001,s*4.65,6.72,.69)
   }
   shade(6.54,.001,0,.87,9.49)
 }
 function trimRect(x,y,z,w,d,c,t=.038,style=metal){
   for(const s of sides){
     b(x+s*w/2,y,z,t,t,d+t,c,style);
     b(x,y,z+s*d/2,w,t,t,c,style)
   }
 }
 function spots(xs,zs,tone=ink,size=.128){
   for(const x of xs)for(const z of zs){
     b(x,4.475,z,size,.079,size,tone,metal);
     p(x,4.434,z,size*.57,.023,size*.57,chalk,lit)
   }
 }
 function plinth(x,z,w,d,h,c,style=stone){
   b(x,(h+floor)/2,z,w,h-floor,d,c,style);
   shade(x,.004,z,w+.62,d+.64);block(x,0,z,w,d,h+.64)
 }
 // An upright tote or a small flap bag, with curved handle, hardware and foot.
 function bag(x,y,z,c,small=false,edge=brass){
   const s=small?.76:1;
   (small?b:r)(x,y+.136*s,z,.177*s,.264*s,.39*s,c);
   b(x-.088*s,y+.18*s,z,.017*s,.12*s,.354*s,c);
   b(x-.102*s,y+.126*s,z,.016*s,.044*s,.055*s,edge,metal);
   for(const a of sides){
     b(x-.023*s,y+.268*s,z+a*.087*s,.024*s,.054*s,.025*s,edge,metal);
     const t=a*.55;
     b(x-.023*s,y+.317*s,z+a*.062*s,.021*s,.112*s,.021*s,c,undefined,0,0,-t)
   }
   b(x-.023*s,y+.363*s,z,.02*s,.022*s,.084*s,c)
 }
 // The rail faces the passage. Cloth sits below the hook, stands clear
 // of the wall and overlaps adjacent items, as on a dressed rack.
 function rack(x,z,length,ys,colours,n,alongX=false,kids=false){
   const rod=alongX?[length,.023,.023]:[.023,.023,length],s=kids?.68:1;
   for(const t of sides)b(x+(alongX?t*length/2:0),ys*.5,z+(alongX?0:t*length/2),.023,ys,.023,ink,metal);
   b(x,ys,z,...rod,ink,metal);
   for(let j=0;j<n;j++){
     const c=colours[Math.floor(j*colours.length/n)],q=((j+.5)/n-.5)*length*.91,
       xx=x+(alongX?q:0),zz=z+(alongX?0:q),h=(.74+(j%3)*.13)*s;
     const part=(dx,dy,dz,w,height,d,col,yaw=0,roll=0)=>{
       if(alongX)b(xx+dz,ys+dy,zz-dx,d,height,w,col,undefined,yaw,0,-roll);
       else b(xx+dx,ys+dy,zz+dz,w,height,d,col,undefined,yaw,roll)
     };
     part(0,-.06,0,.011,.125,.011,nickel);
     for(const t of sides)part(t*.109*s,-.146,t*.012,.244*s,.035,.04,walnut,-.12,-t*.29);
     part(0,-.159-h/2,0,.38*s,h,.088*s,c,-.17);
     for(const t of sides)part(t*.206*s,-.157-h*.39,t*.036,.099*s,h*.819,.084*s,c,-.18,t*.11)
   }
 }
 // Window forms face outwards. The coats have separate sleeves, waist,
 // collars, closures and, at Moncler, horizontal filled baffles.
 function mannequin(x,y,z,coat,leg,kind='coat',skin=chalk){
   const child=kind==='child',size=child?.7:1,puff=kind==='down',dress=kind==='dress';
   const part=fn=>(dx,dy,dz,w,h,d,c,style,roll=0,tilt=0)=>
     fn(x+dx*size,y+dy*size,z+dz*size,w*size,h*size,d*size,c,style,0,roll,tilt);
   const cube=part(b),ball=part(o),cyl=part(p);
   for(const s of sides){
     const foot=s===1?-.034:.035;
     ball(foot-.06,.057,s*.123,.247,.095,.117,ink);
     cyl(foot,.324,s*.123,.123,.51,.127,leg,undefined,foot*.64);
     cyl(foot*.45,.725,s*.1,.144,.368,.145,leg,undefined,foot*1.62,-s*.08);
     if(!dress)cube(foot-.065,.39,s*.12,.011,.553,.011,coal);
     const h=puff?.17:.117;
     cyl(-.007,1.326,s*.258,h,.355,h,coat,undefined,-.093,s*.13);
     cyl(-.044,1.06,s*.28,h*.91,.299,h*.92,coat,undefined,-.22,-s*.065);
     ball(-.092,.864,s*.271,.07,.155,.067,skin);
     ball(0,1.481,s*.213,.192,.155,h,coat)
   }
   ball(0,1.433,0,.256,.241,.497,coat);
   if(puff){
     for(let j=0;j<6;j++)ball(0,.928+j*.11,0,.414,.224,.574+Math.abs(j-2)*.018,coat);
     ball(.074,1.55,0,.295,.21,.411,coat)
   }else{
     cyl(0,1.248,0,.28,.452,.401,coat);
     cyl(0,.963,0,.303,.216,.424,coat)
   }
   if(dress){
     for(let j=0;j<6;j++)cyl(0,.71+.066*j,0,.359-j*.014,.079,.564-j*.03,coat);
     cyl(0,1.109,0,.294,.041,.42,ink);
     for(let j=0;j<5;j++)ball(-.15,1.169+j*.065,0,.02,.022,.022,brass,metal)
   }
   cube(puff?-.2:-.143,1.207,0,.016,.562,.011,puff?nickel:ink,metal);
   for(const s of sides)cube(-.12,1.449,s*.068,.05,.218,.061,coat,undefined,0,-s*.45);
   cyl(0,1.59,0,.087,.157,.091,skin);
   ball(-.01,1.752,0,.192,.257,.17,skin);
   ball(-.042,1.688,0,.142,.143,.142,skin);
   shade(x,.001,z,.82,.74)
 }
 function pillar(x,z,w,d,c){
   b(x,2.27,z,w,4.49,d,c,stone);
   block(x,0,z,w,d,4.5);
   shade(x,.004,z,w+.6,d+.66)
 }
 function salonChair(x,z,c){
   r(x,.362,z,.76,.28,.747,c);
   r(x+.307,.63,z,.212,.506,.788,c);
   for(const s of sides){
     r(x,.517,z+s*.329,.74,.245,.154,c);
     for(const t of sides)b(x+t*.266,.138,z+s*.236,.052,.232,.053,walnut,wood,0,t*.12)
   }
   block(x,0,z,.821,.83,1.04);shade(x,.009,z,1.32,1.33)
 }

 if(name==='Dior'||name==='Dior Men'){
   const navy=name==='Dior Men',snow=0xf4eee2,bags=navy?[0x172436,0x283953,0x857c79,coal]:[0xe9d279,0xacc7a5,0xf2dbd0,0x3a3540];
   lineRoom(snow,0xf3e9dc,snow,0xfaf7f7);
   b(3.804,.031,0,5.345,.011,7.74,navy?0x283957:0xcfbfa8);
   if(navy){
     // Crossing pale batons on the blue carpet.
     for(let i=0;i<14;i++)for(let j=0;j<18;j++){
       b(1.38+i*.374,.038,-3.632+j*.427,.294,.002,.099,(i+j)%3?0x8698b0:plaster,undefined,(i+j)%2?.29:1.82)
     }
   }
   trimRect(3.55,4.396,0,5.489,8.096,snow,.06,lit);
   spots([.67,1.83,3.14,5.29,6.09],[-3.46,-2,0,2,3.46],nickel);
   // Stepped black hanging frames flank the entry, suspended from the ceiling.
   for(const s of sides){
     for(let k=0;k<20;k++)b(.214+k*.058,1.78,s*4.568,.027,3.54,.092,k%3?snow:chalk,k%3?stone:lit);
     const posts=[[1.64,1.592],[2.15,1.592],[2.82,.939],[3.34,.939]];
     for(const [z,base] of posts)b(.74,(4.5+base)/2,z*s,.026,4.5-base,.023,coal,metal);
     for(const [z,level,length] of [[2.49,2.77,1.72],[2.49,2.175,1.72],[1.897,1.587,.539],[3.087,.94,.539]]){
       b(.74,level,z*s,.56,.044,length,coal,metal);
       b(.74,level+.028,z*s,.55,.022,length-.019,snow);
     }
     for(const [i,t] of [[3,[3.085,.984]],[1,[1.9,1.628]],[0,[2.578,2.216]],[2,[2.944,2.812]]])bag(.695,t[1],s*t[0],bags[i]);
     block(.74,0,s*2.5,.622,1.736,3.21);
     for(let j=0;j<3;j++){
       const x=2.336+j*1.55;
       b(x,2.024,s*4.668,1.459,3.541,.068,j===1?0xd3c3b4:plaster,stone);
       for(const e of sides)b(x+e*.742,2.024,s*4.55,.041,3.56,.22,nickel,metal);
       glow(x,3.768,s*4.533,1.411,.103);
       if(j===1&&navy)rack(x,s*4.274,1.309,2.03,bags,5,true);
       else for(let a=0;a<3;a++){
         const y=.829+a*.798;
         b(x,y,s*4.38,1.393,.042,.612,snow);
         bag(x,y+.022,s*4.37,bags[(a+j)%4],true)
       }
     }
     if(!navy){
       b(3.913,.386,s*3.564,4.372,.402,.893,snow,stone);
       b(3.913,.861,s*3.564,4.346,.538,.881,0xc6d7d8,glass);
       trimRect(3.913,1.136,s*3.564,4.329,.88,nickel,.016);
       for(let j=0;j<4;j++)bag(2.327+j*1.066,.598,s*3.521,bags[j],true);
       block(3.913,0,s*3.564,4.372,.893,1.236)
     }
     block(3.9,0,s*4.372,4.536,.669,2.64)
   }
   for(let j=0;j<5;j++){
     const z=(j-2)*1.65;
     b(6.608,2.06,z,.057,3.352,1.516,j%2===1?0xe8d8ce:0xdecfbd,stone);
     b(6.51,3.609,z,.14,.05,1.45,snow,lit);
     for(let i=0;i<3;i++){
       const y=.796+i*.81;
       b(6.31,y,z,.494,.045,1.326,snow,stone);
       glow(6.292,y-.027,z,.345,1.207);
       bag(6.299,y+.024,z,bags[(i+j)%4],(j+i)%2===0)
     }
   }
   block(6.316,0,0,.558,8.344,3.6);
   p(4.79,.452,-.66,.491,.821,.491,snow,stone);
   p(4.79,.886,-.66,1.378,.084,1.378,snow,stone);
   shade(4.79,.02,-.66,1.831,1.819);block(4.79,0,-.66,1.382,1.382,1.31);
   bag(4.79,.928,-.926,bags[3],true);bag(4.744,.928,-.386,bags[0],true);
   mannequin(4.474,.041,.637,navy?0x735444:0xadadb0,navy?0x503526:0xe7e3d8,navy?'coat':'dress');
   block(4.474,0,.637,.466,.663,1.84);
   return true
 }
 if(name==='Chanel'){
   lineRoom(0xd6c7b0,ink,0xede3d5,0xf4ebdc);
   const quilt=[ink,0xefd3c2,0xcb8c95,0xe7cf91,ink,0x892e40,plaster];
   // Bright platform windows with dark forms and a lowered black soffit.
   for(const s of sides){
     plinth(.95,s*3.081,1.5,2.987,.153,plaster);
     b(.91,3.531,s*3.085,1.55,.132,3.012,ink);
     for(let j=0;j<6;j++)p(.38,3.46,s*(1.82+j*.493),.09,.024,.09,chalk,lit);
     for(const [j,c] of (s>0?[0x928458,ink,0xae6a37]:[plaster,0xc1a880]).entries()){
       const z=s*(j===2?3.983:2.133+j*.901);
       mannequin(.839+j*.239,.164,z,c,j===0?0x766244:ink,j===1?'coat':'dress',0x272024);
       if(!j||j===2){
         b(.65+j*.239,1.389,z-.029,.013,.598,.018,brass,metal,0,0,-.42);
         bag(.611+j*.239,1.006,z+.106,j?ink:0x725e42,true)
       }
     }
     b(1.702,2.271,s*3.824,.075,4.453,1.742,coal,stone);
     pillar(1.748,s*2.99,.165,.183,brass);
     b(1.691,2.218,s*3.67,.028,3.45,1.23,s>0?0x827669:0x374444,stone);
     b(1.65,2.407,s*4.298,.03,3.431,.012,brass,lit);
     // Edge-lit black lacquer niches.
     for(let j=0;j<3;j++){
       const x=2.571+j*1.472;
       b(x,2.199,s*4.649,1.367,3.722,.057,0xf0eee6);
       for(let k=0;k<3;k++){
         b(x,1.041+k*.786,s*4.393,1.319,.041,.489,ink);
         b(x,1.02+k*.786,s*4.232,1.295,.02,.029,brass,lit);
         bag(x,1.068+k*.786,s*4.369,quilt[(j+k*2)%7])
       }
       for(const t of sides)b(x+t*.697,2.199,s*4.451,.021,3.618,.233,ink,metal)
     }
     block(4.044,0,s*4.419,4.306,.585,3.11)
   }
   for(let i=0;i<4;i++){
     const z=(i-1.5)*2.236;
     b(6.592,2.284,z,.123,4.31,2.149,i%3?ink:plaster);
     b(6.529,2.024,z,.022,3.48,1.815,i%3?0xe9ddd5:0xa38f74,stone);
     for(const s of sides)b(6.373,2.026,z+s*.931,.312,3.52,.026,brass,metal);
     glow(6.345,3.75,z,.319,1.833);
     if(i%3)for(let a=0;a<3;a++){
       b(6.265,.866+.834*a,z,.563,.047,1.749,ink);
       for(const s of sides)bag(6.224,.893+.834*a,z+s*.394,quilt[(a+i+(s+1)*2)%7],s<0)
     }
     else rack(6.165,z,1.74,2.14,[ink,plaster,0xb08156],8)
   }
   block(6.249,0,0,.761,9.026,3);
   b(4.468,.03,0,2.761,.011,7.422,0xb09b89);
   for(let k=0;k<73;k++)b(4.468,.036,-3.604+k*.099,2.761,.001,.016,k%2?0xb49f91:0xc3b19e);
   plinth(3.446,-2.246,1.13,1.955,.692,coal,wood);
   b(3.446,.86,-2.246,1.108,.342,1.943,0xb2d7d2,glass);
   for(const s of sides)for(const t of sides)b(3.446+s*.547,.858,-2.246+t*.955,.026,.359,.024,brass,metal);
   trimRect(3.446,1.034,-2.246,1.1,1.943,brass,.031);
   for(let i=0;i<4;i++)bag(3.436,.701,-2.926+.452*i,quilt[i],true);
   salonChair(4.847,1.907,0xc3b5a8);salonChair(4.847,2.858,0xc3b5a8);
   p(3.851,.212,2.324,.794,.357,.794,ink,stone);
   p(3.851,.421,2.324,.845,.052,.845,brass,metal);
   block(3.851,0,2.324,.847,.847,.55);
   trimRect(4.385,4.466,0,4.045,8.472,ink,.056);
   spots([2.808,4.091,5.736],[-3.758,-2.457,-.912,.912,2.457,3.758]);
   return true
 }

 if(name==='Gucci'||name==='Gucci Kids'){
   const kids=name==='Gucci Kids',rose=0xd59593,frame=0xf5e8d4;
   lineRoom(frame,frame,kids?0xa37344:0xe4d4b9,plaster,kids?wood:stone);
   const colours=kids?[0xb23d42,0xe0b343,0x4c764f,plaster,0x4173a1,blush]:[ink,0x6a3843,plaster,coal,0x2a3a55];
   // Grandwork photographs show a patterned stone salon adjoining parquet.
   if(!kids)for(let i=0;i<9;i++)for(let j=0;j<13;j++){
     const x=.43+i*.725,z=(j-6)*.725;
     b(x,.027,z,.513,.004,.513,(i+j)%2?0x614841:0x403738,stone,PI/4);
     b(x,.031,z,.32,.004,.32,(i+j)%2?0xb7846b:0x584747,stone,PI/4)
   }
   else for(let j=0;j<36;j++)b(3.409,.026,(j-17.5)*.262,6.558,.002,.005,0x5c3a27);
   trimRect(3.25,4.44,0,5.555,8.44,ink,.078);
   trimRect(3.25,4.475,0,5.897,8.791,frame,.046,lit);
   spots([1.019,2.153,4.536,5.611],[-3.611,-1.796,0,1.796,3.611]);
   for(const s of sides){
     for(let j=0;j<3;j++){
       const x=1.29+j*2.081;
       pillar(x-.959,s*4.587,.146,.283,frame);
       b(x,2.163,s*4.656,1.735,3.731,.151,rose);
       for(let i=0;i<5;i++){
         b(x,.624+i*.69,s*4.397,1.731,.048,.604,frame);
         glow(x,.594+i*.69,s*4.238,1.711,.058);
         for(const t of sides){
           const u=x+t*.371,y=.658+i*.69,c=colours[(i+j+t+1)%colours.length];
           // A shallow presentation folded into the side shelving.
           b(u,y+.132,s*4.39,.381,.265,.182,c);
           b(u,y+.19,s*4.301,.365,.106,.022,c);
           for(const e of sides)b(u+e*.081,y+.3,s*4.369,.015,.113,.024,brass,metal);
           b(u,y+.359,s*4.369,.181,.021,.028,brass,metal)
         }
       }
     }
     block(3.43,0,s*4.434,6.26,.622,3.67);
     rack(1.472,s*2.845,2.527,kids?1.495:1.991,colours,8,false,kids);
     block(1.472,0,s*2.845,.568,2.533,2.04);
     shade(1.472,.014,s*2.845,1.425,3.14);
     mannequin(.901,.03,s*1.945,colours[s+1],kids?0x634c3b:coal,kids?'child':'coat',plaster)
   }
   for(let j=0;j<6;j++){
     const z=(j-2.5)*1.551;
     b(6.556,2.175,z,.171,3.91,1.48,plaster,wood);
     for(let k=0;k<2;k++)for(const t of sides){
       b(6.448,2.07,z+t*(.676-k*.087),.058,3.366-k*.221,.053,frame);
       b(6.448,2.07+t*(1.682-k*.111),z,.058,.058,1.361-k*.174,frame)
     }
   }
   rack(6.062,-2.346,4.147,kids?1.677:2.145,colours,11,false,kids);
   block(6.038,0,-2.346,.633,4.174,2.26);
   if(kids){
     for(let i=0;i<2;i++){
       const z=1.498+i*1.286;
       r(4.45,.283,z,1.212,.527,1.11,i?0x536e6c:0xca7659);
       block(4.45,0,z,1.212,1.111,.737)
     }
   }else{
     b(4.691,.037,2.294,3.372,.006,3.322,0x833231);
     trimRect(4.691,.042,2.294,3.138,3.112,0xd8ae79,.019,'silk');
     salonChair(5.642,1.736,0x833339);salonChair(5.642,2.847,0x9d5951);
     p(4.509,.306,2.346,.835,.54,1.24,0x483537);
     block(4.509,0,2.346,.845,1.24,.67)
   }
   for(const z of [-1.72,-2.727]){
     p(4.327,.428,z,.162,.764,.162,walnut,wood);
     p(4.327,.084,z,.579,.068,.579,ink,metal);
     p(4.327,.841,z,.99,.084,.99,0x453034,wood);
     bag(4.327,.891,z,z< -2?0x782935:walnut);
     block(4.327,0,z,.986,.989,1.322)
   }
   return true
 }

 if(name==='Zara'||name==='Moncler'){
   const down=name==='Moncler',off=down?0xeae5d8:0xf2f1ef,
     colours=down?[0x3f393a,plaster,0x716460,ink,0x384230]:[ink,0x5c6170,plaster,0x85272c,0x424146,0xdcb38a];
   lineRoom(down?walnut:off,off,down?0x827d79:0xbbbdb7,down?0xcfc6b8:chalk);
   // Two different shop thresholds. Zara has dark mirrored reveals,
   // Moncler has deep padded black-stone window frames and a central tower.
   for(const s of sides){
     if(down){
       for(let i=0;i<3;i++)for(let j=0;j<5;j++){
         if(i!==2&&j!==4)continue;
         const z=(1.821+i*1.01)*s;
         b(.278,.425+.826*j,z,.192,.809,.997,ink,stone);
         o(.239,.425+.826*j,z,.236,.791,.975,0x303037,metal);
       }
       block(.31,0,s*3.84,.35,1.01,4.22);
       pillar(.428,s*4.55,.52,.331,ink);
       plinth(1.592,2.779*s,1.507,2.441,.176,off);
       mannequin(1.574,.187,s*2.216,ink,coal,'down',ink);
       mannequin(1.674,.187,s*3.281,0xaa8b60,ink,'down',ink)
     }else{
       pillar(.592,s*4.282,.882,.593,ink);
       b(.19,1.797,s*3.138,.083,3.49,1.397,0x27282b,metal);
       b(.138,1.797,s*3.137,.018,3.461,1.364,0xb9ceca,glass);
       block(.242,0,s*3.133,.211,1.389,3.48);
       pillar(2.963,s*3.327,.441,.444,plaster);
       b(2.712,1.813,s*3.327,.065,3.566,.365,0x444646,metal);
       mannequin(1.932,.026,1.949*s,s===1?ink:plaster,ink);
       rack(2.552,1.948*s,1.232,1.81,colours,6);
       block(2.299,0,1.948*s,1.241,1.238,2.185);
       glow(2.451,4.385,s*2.077,4.3,.057)
     }
     for(let k=0;k<3;k++){
       const x=1.248+k*2.196;
       b(x,1.981,s*4.63,2.146,3.754,.124,off,stone);
       b(x,2.722,s*4.27,2.068,.071,.754,off);
       glow(x,2.667,s*4.255,2.06,.064);
       rack(x,s*4.175,1.983,2.157,colours,9,true);
       if(down)for(const e of sides){
         o(x+e*.459,2.865,s*4.269,.23,.214,.217,coal);
         b(x+e*.459,2.804,s*4.083,.255,.032,.21,ink)
       }
     }
     block(3.457,0,s*4.31,6.324,.909,3.196)
   }
   if(down){
     for(let i=0;i<7;i++)b(3.491,.028,(i-3)*1.35,6.753,.004,.013,plaster);
     for(let i=0;i<5;i++)b(.796+i*1.35,.03,0,.014,.003,9.45,plaster);
     plinth(4.566,.043,1.155,1.53,.286,off);
     for(const t of sides)for(const s of sides)b(4.566+s*.572,2.303,.043+t*.761,.051,4.28,.052,ink,metal);
     for(let i=0;i<4;i++){
       b(4.566,.729+i*.811,.043,1.145,.054,1.506,0x584d47,metal);
       glow(4.321,.689+i*.811,.043,.421,1.417);
       for(let j=0;j<4;j++)b(4.397,.797+i*.811+j*.082,.043,.506,.083,.565,colours[i])
     }
   }else{
     for(let j=0;j<2;j++){
       const x=4.529+j*.691;
       b(x,.779,0,.666,.079,2.295,off);
       for(const s of sides)b(x,.405,s*1.046,.603,.716,.044,ink,metal);
       for(let i=0;i<4;i++)for(let k=0;k<4;k++)b(x,.856+k*.074,(i-1.5)*.562,.471,.071,.445,colours[(j+i)%6])
     }
     block(4.863,0,0,1.367,2.276,1.198)
   }
   for(let i=0;i<3;i++){
     const z=(i-1)*2.85;
     b(6.441,3.445,z,.333,.079,2.784,ink,metal);
     glow(6.325,3.38,z,.197,2.736);
     rack(6.076,z,2.619,2.197,colours,down?9:12);
     block(6.154,0,z,.754,2.621,2.219)
   }
   for(let i=0;i<4;i++)b(3.482,4.472,(i-1.5)*2.196,6.62,.04,.085,ink,metal);
   spots([.693,1.64,2.84,3.94,5.051,6.186],[-3.294,-1.098,1.098,3.294]);
   return true
 }

 if(name==='Baby Dior'){
   const grey=0xa7a4a2,oak=0xca9868,soft=0xe8d7c7;
   lineRoom(grey,grey,oak,soft,wood);
   for(let i=0;i<16;i++)for(let j=0;j<8;j++){
     const x=.787+j*.748;
     b(x,.028,(i-7.5)*.57,.766,.003,.197,(i+j)%2?0xd8ae88:0xbd8557,wood,i%2?-.75:.75)
   }
   p(4.09,.035,0,4.424,.012,5.478,0xb1947e);
   for(const s of sides){
     for(let j=0;j<3;j++){
       const x=1.362+j*2.129;
       b(x,2.234,s*4.708,1.989,4.285,.057,0xc5b9ad);
       for(const t of sides){
         b(x+t*.924,2.232,s*4.652,.041,3.954,.055,soft);
         b(x,2.232+t*1.977,s*4.652,1.884,.046,.057,soft)
       }
       b(x,2.399,s*4.247,1.866,.052,.606,soft);
       glow(x,2.366,s*4.121,1.82,.068);
       rack(x,s*4.148,1.766,1.779,[plaster,0x777c91,blush,soft,0x738997],7,true,true)
     }
     block(3.44,0,s*4.309,6.277,.887,2.63);
     plinth(1.398,s*2.722,1.28,1.735,.112,soft);
     mannequin(1.289,.117,s*2.761,s>0?0xf3d0af:0x384056,soft,'child');
     for(let i=0;i<10;i++){
       const z=(2.13+.152*i)*s,y=1.896+.371*Math.sin(2*i);
       b(1.875,y+.86,z,.008,1.752,.008,brass,metal);
       o(1.875,y,z,.11,.113,.107,i%2?0xf6e4b9:0xd4e8eb,glass)
     }
   }
   // The tall panel and curtains follow the rear sitting area.
   b(6.591,2.211,-.39,.126,3.977,2.047,0xb3c3bd,lit);
   for(let i=0;i<5;i++)b(6.498,.302+i*.95,-.39,.077,.062,2.104,plaster);
   b(6.493,2.201,-.39,.079,3.914,.067,plaster);
   for(const s of sides)for(let i=0;i<12;i++)p(6.355+.056*Math.cos(i*PI),2.146,-.39+s*(1.067+i*.085),.151,4.107,.115,0xb7aa9c);
   salonChair(5.663,-.464,plaster);
   // Small white elephant supporting a case, referencing the patterned
   // presentation sculpture in the store photographs.
   const x=4.544,z=-2.079;
   block(x,0,z,1.044,1.252,1.313);shade(x,.02,z,1.78,1.868);
   for(const a of sides)for(const s of sides)p(x+a*.218,.383,z+s*.303,.176,.67,.181,plaster,stone);
   o(x,.709,z,.76,.693,1.138,plaster,stone);
   o(x,.813,z+.49,.504,.544,.466,plaster,stone);
   for(const a of sides){
     o(x+a*.249,.839,z+.403,.113,.484,.351,0xc8d1d4);
     o(x+a*.177,.896,z+.645,.037,.038,.036,coal)
   }
   for(let i=0;i<8;i++)o(x, .764-.069*i,z+.697+.092*Math.sin(i*.81),.153-i*.009,.154,.141,plaster,stone);
   for(let i=0;i<4;i++)for(let j=0;j<7;j++){
     const a=(i-1.5)*.308,t=(j-3)*.3;
     o(x-.379*Math.cos(a)*Math.cos(t),.71+.346*Math.sin(a),z+.564*Math.sin(t)*Math.cos(a),.022,.028,.028,0x90a4b5)
   }
   b(x,1.084,z,.944,.093,.919,plaster);
   b(x,1.315,z,.919,.389,.892,0xb2d9ef,glass);
   trimRect(x,1.521,z,.914,.886,brass,.016);
   bag(x,1.133,z,blush,true);
   rack(3.597,2.536,2.117,1.778,[plaster,blush,0x425281,0xe3c9a6],10,true,true);
   rack(3.597,2.536,2.117,.923,[blush,0xbfc7dd,plaster],10,true,true);
   block(3.597,0,2.536,2.122,.567,1.897);
   spots([.863,2.212,3.717,4.987,6.065],[-3.753,-2.063,0,2.063,3.753],brass,.101);
   for(let i=0;i<24;i++){
     const a=i*PI/12,x=3.497+Math.sin(a)*.719,z=Math.cos(a)*.719,y=3.251+.14*Math.sin(a*4);
     p(x,(4.504+y)/2,z,.01,4.504-y,.01,brass,metal);
     o(x,y,z,.142,.202,.145,plaster,i%3===0?lit:glass)
   }
   return true
 }

 // Gentle Monster, kinetic installation level. The physical store has a
 // separate lower-level display. Avoid merging the two art installations.
 lineRoom(0xc9cac5,0xd5d7d3,0xf4f5f1,ink);
 for(let i=0;i<7;i++)b(3.422,.026,(i-3)*1.38,6.592,.002,.008,0x6f7479);
 for(let i=0;i<5;i++)b(.81+i*1.411,.028,0,.008,.002,9.292,0x6f7479);
 for(let i=0;i<6;i++)b(3.38,4.438,(i-2.5)*1.509,6.31,.141,.226,0x0e1016,metal);
 spots([.671,1.879,3.91,5.548],[-3.648,-2.284,-.706,.706,2.284,3.648],ink,.156);
 function frames(x,y,z,c){
   for(const t of sides){
     o(x,y+.057,z+t*.055,.024,.094,.116,c,metal);
     o(x-.011,y+.057,z+t*.055,.021,.073,.089,0x434758,metal);
     b(x+.083,y+.083,z+t*.107,.167,.012,.011,c,metal)
   }
   b(x,y+.068,z,.019,.018,.037,c,metal)
 }
 for(let j=0;j<4;j++){
   const y=.881+j*.511;
   b(6.21,y,0,.602,.08,8.992,chalk,stone);
   glow(6.055,y-.059,0,.137,8.948);
   for(let i=0;i<13;i++)frames(6.102,y+.047,(i-6)*.697,[ink,nickel,0x683c2c,ink][(i+j)%4])
 }
 block(6.229,0,0,.684,9.146,2.684);
 for(const s of sides){
   b(3.556,1.741,s*4.602,5.991,3.224,.166,0x949ba1,metal);
   for(let i=0;i<3;i++){
     const y=1.049+i*.634;
     b(3.556,y,s*4.297,5.94,.075,.536,chalk);
     glow(3.556,y-.046,s*4.141,5.94,.066);
     for(let j=0;j<6;j++){
       const x=1.11+j*.891;
       for(const t of sides){
         o(x+t*.054,y+.105,s*4.157,.112,.088,.019,ink,metal);
         o(x+t*.054,y+.105,s*4.148,.098,.074,.014,0x576373,metal)
       }
       b(x,y+.123,s*4.16,.031,.011,.02,nickel,metal)
     }
   }
   block(3.443,0,4.414*s,6.131,.719,3.514)
 }
 // Oversized masks, exposed supports and loops. Each abstract face has
 // a different width, gaze and height. The installation is stationary.
 p(1.718,.046,-2.847,3.21,.027,3.58,0x435880);
 for(let i=1;i<=91;i++){
   const a=i*2.39996,t=Math.sqrt(i/91);
   b(1.718+1.528*t*Math.cos(a),.062,-2.847+1.702*t*Math.sin(a),.042,.003,.028,i%3?0xb3bfdb:chalk,undefined,a)
 }
 p(1.467,.127,-2.973,1.85,.091,2.989,0xc6c6c5,metal);
 block(1.467,0,-2.973,1.85,2.989,2.89);
 for(const s of sides){
   p(5.48,2.236,s*3.859,.515,4.359,.515,0x9b9da2,metal);
   for(let i=0;i<4;i++)p(5.48,.881+i*.511,s*3.859,1.177,.08,1.177,chalk,stone);
   block(5.48,0,s*3.859,1.121,1.121,4.387)
 }
 for(const [x,z,k,y] of [[.953,-3.921,.516,1.564],[1.338,-2.883,1,2.007],[1.976,-1.913,.752,1.873]]){
   const tone=0xe5d4a8;
   p(x,.878,z,.131,1.41,.131,coal,metal);
   for(const s of sides){
     b(x+.149,.901,z+s*k*.291,.077,1.448,.069,nickel,metal,0,0,s*.105);
     p(x+.105,.545,z+s*.266,.128,.441,.128,nickel,metal);
     o(x+.083,1.084,z+s*.241,.196,.197,.196,coal,metal)
   }
   const mask=(dx,dy,dz,w,h,d,c)=>o(x+k*dx,y+k*dy,z+k*dz,w*k,h*k,d*k,c);
   mask(0,.123,0,.771,1.459,1.094,tone);
   mask(-.036,-.359,0,.647,.911,.872,tone);
   mask(-.072,-.666,0,.496,.47,.528,tone);
   for(const s of sides){
     mask(-.26,.061,s*.243,.213,.152,.398,0xbc9d71);
     mask(-.285,-.135,s*.269,.202,.293,.309,tone);
     mask(-.314,.147,s*.208,.214,.172,.397,tone);
     if(k<1){
       mask(-.326,.04,s*.246,.119,.102,.228,chalk);
       mask(-.384,.046,s*.232,.026,.084,.073,ink)
     }else mask(-.366,.036,s*.244,.032,.034,.231,0x886b4a)
   }
   mask(-.374,-.053,0,.221,.449,.158,tone);
   mask(-.425,-.234,0,.278,.148,.208,tone);
   mask(-.357,-.465,0,.09,.038,.32,0x7a4d39);
   mask(-.336,-.514,0,.109,.071,.249,0xd9a77d);
   for(let i=0;i<18;i++){
     const a=i*PI/9;
     b(x+.11+.479*Math.cos(a),.319+.098*Math.sin(a*3),z+.37*Math.sin(a),.172,.066,.068,nickel,metal,PI/2-a)
   }
 }
 plinth(3.251,2.51,2.832,1.32,.94,0x636d80,metal);
 b(3.251,.987,2.51,2.879,.071,1.369,0xb6c6da,metal);
 for(let k=0;k<6;k++)for(let j=0;j<2;j++)frames(2.058+j*.936+k*.271,1.024,2.251+j*.521,k%2?ink:0x862f26);
 return true
}
