import * as T from 'three';

// Endpoints are shared with retailDistrict. The interior is a compressed
// study of the opening layout, using metres from the pavilion floor.
const cx=7.4,top=-3.65,base=30,drop=10,run=base-top,half=1.52;
const Y=z=>-drop*T.MathUtils.clamp((z-top)/run,0,1);
const V=(...args)=>new T.Vector3(...args);
export const lvPath=[[0,0,21.8],[0,0,-5.2],[cx,0,-5.2],[cx,0,top],
 [cx,-drop,base],[cx,-drop,34.4],[0,-drop,34.4],[0,-drop,48]];
const coffee=0x402621,cream=0xffefcd,oak=0xb17041,bronze=0xad8052,ink=0x272125,brass=0xdda85f;
const tau=Math.PI*2;
const palette=[0xb55430,0x2b354d,0xe1bd62,0x2e5e63,0x6d2731,0xf3dca0,0x3b2922,0xf3c17d];

export function passage({at,b,soft,bar,glass,rail,block,shade,group,solid}){
 // Cut the mouth of the moving walk into the timber slab. The pool and
 // outdoor terrain are masked by the enclosing district while underground.
 function slab(x1,x2,z1,z2){
   b((x1+x2)/2,-.24,(z1+z2)/2,x2-x1,.48,z2-z1,0xbb6d42,'parquet')
 }
 slab(-14,cx-half,-17,17);slab(cx+half,14,-17,17);
 slab(cx-half,cx+half,-17,top);slab(cx-half,cx+half,9,17);
 for(const s of [-1,1]){
   // Return the opaque edge of the old plinth below the glazed pavilion.
   b(13.89*s,-3.42,0,.13,6.1,33.9,0x584f49,'alloy');
   if(s===1){
     b(-4.52,-3.42,16.89,18.86,6.1,.12,0x584f49,'alloy');
     b(12.16,-3.42,16.89,3.57,6.1,.12,0x584f49,'alloy')
   }else b(0,-3.42,-16.89,27.9,6.1,.12,0x584f49,'alloy')
 }
 // Ribbed inclined travelator alongside a glass balustrade with a dark grip.
 const pitch=Math.atan2(drop,run),length=Math.hypot(drop,run);
 function belt(offset,h,w,tint,kind){
   b(cx+offset,h-drop/2,(top+base)/2,w,.079,length,tint,kind,pitch)
 }
 belt(0,-.039,2.96,0x6e6a69,'alloy');
 for(let j=-24;j<=24;j++)belt(j*.052,-.034,.012,0xb1a291,'alloy');
 for(let j=0;j<70;j++){
   const z=top+run*j/70;
   b(cx,Y(z)+.005,z,2.78,.01,.016,ink,'alloy',pitch)
 }
 for(const s of [-1,1]){
   const x=cx+s*half;
   belt(1.314*s,-.024,.039,0xe7c576,'lamp');
   belt(1.46*s,.039,.18,bronze,'alloy');
   glass(x,-4.47,(top+base)/2,.047,1.04,length,pitch);
   rail(V(x,1,top),V(x,-9,base),.105,ink);
   rail(V(x,.922,top),V(x,-9.078,base),.034,cream,'lamp');
   b(x,-5.25,(top+base)/2,.103,.48,length,0xb56a3d,'veneer',pitch);
   for(let i=0;i<45;i++){
     const z=top+(i+.5)*(9-top)/45,h=-Y(z);
     b(x,-h/2-.064,z,.088,h+.128,.285,0x935025,'veneer')
   }
   // The shaft walls above should only reach the sides of the opening.
   const outer=cx+1.63*s;
   glass(outer,.512,(9+top)/2,.066,.973,9-top);
   rail(V(outer,1.031,top),V(outer,1.031,9),.083,ink);
   block(outer,(9+top)/2,.17,9-top,0,1.1);
   for(let i=0;i<9;i++)bar(outer,.523,top+i*(9-top)/8,.041,1.045,.041,brass,'alloy');
   // Timber enclosure beginning just under the lip of the sales floor.
   b(cx+2.34*s,-5.32,19.5,.18,4.02,22.97,0x985531,'veneer',pitch);
   b(cx+1.84*s,-3.27,19.5,.085,.034,22.97,cream,'lamp',pitch)
 }
 glass(cx,.54,9,3.28,.99,.058);
 b(cx,1.053,9,3.28,.09,.09,ink);block(cx,9,3.3,.179,0,1.09);
 b(cx,-3.29,19.56,4.72,.16,22.21,cream,'veneer',pitch);
 for(let i=0;i<17;i++){
   const z=9.48+1.247*i;
   b(cx,Y(z)+3.462,z,4.51,.13,.256,0xfbf2dc,'lamp',pitch);
   for(const s of [-1,1]){
     const wall=cx+s*2.18;
     b(wall,Y(z)+1.76,z,.125,3.58,1.318,i%2?oak:0x9a6237,'veneer',pitch);
     if(i%2===0)b(wall-s*.084,Y(z)+1.85,z,.05,1.616,.936,cream,'shelf',pitch)
   }
 }
 // Art passage and bookstore. The under-bay bend is shortened for this scene.
 function wall(x,z,w,d,y=-10,h=3.8,col=oak){
   b(x,y+h/2,z,w,h,d,col,'veneer');block(x,z,w,d,y,h)
 }
 b(3.76,-10.114,33.43,12.71,.228,6.88,0xde9b5c,'parquet');
 b(3.76,-6.31,33.43,12.71,.23,6.88,0x864629,'veneer');
 wall(10.01,33.4,.19,6.92);wall(-2.52,33.4,.19,6.92);
 wall(1.65,30.04,8.34,.19);wall(9.505,30.04,.91,.19);
 wall(6.21,36.72,7.63,.18);
 // Photographs show a lit hanging system and a long wall rail. The
 // asymmetric colour studies here are originals, not copies of the works.
 for(const side of [-1,1]){
   b(3.73,-6.49,33.41+side*2.82,12.38,.066,.284,cream,'lamp');
   const x=side>0?6.16:1.64,z=side>0?36.584:30.176;
   b(x,-8.34,z,7.73,2.92,.074,cream);
   b(x,-7.12,z-side*.185,7.73,.08,.26,0xffffed,'lamp');
   b(x,-9.06,z-side*.22,7.88,.09,.316,0x613124,'veneer');
   for(let j=0;j<5;j++){
     const v=x+(j-2)*1.531;
     b(v,-8.12,z-side*.101,1.32,1.48,.06,ink);
     b(v,-8.12,z-side*.14,1.25,1.409,.032,0xffebbf);
     b(v,-8.12,z-side*.166,1.112,1.241,.029,palette[(j+2*side+8)%8]);
     for(let i=0;i<9;i++){
       const k=(i+10*j)*2.43;
       b(v+.27*Math.cos(k),-8.122+.28*Math.sin(k),z-side*(.196+.008*i),.23,.05+.135*(i%4),.013,palette[(j*3+i)%8],'stone',0,0,k)
     }
   }
 }
 for(const s of [-1,1])for(let j=0;j<27;j++){
   const z=30.233+.247*j;
   b(3.85,-6.497,z,.534,.027,.157,cream,'lamp',0,0,.05*s)
 }
 // Two storeys on the mall side, with a stair between the two.
 b(-1.905,-10.127,42.39,13.52,.254,11.22,0xbd7a41,'parquet');
 b(1.02,-6.17,42.39,7.68,.26,11.22,0xa56432,'veneer');
 for(const x of [-8.55,4.779])wall(x,42.365,.15,11.27);
 wall(-5.47,36.86,6.13,.174);wall(3.62,36.86,2.43,.174);
 for(const s of [-1,1]){
   const x=s<0?-5.51:3.67;
   wall(x,47.904,s<0?6.02:2.34,.184);
   b(s*2.49,-8.24,47.896,.096,3.515,.189,brass,'alloy');
   b(s*2.415,-8.274,47.912,.033,3.454,.086,cream,'lamp')
 }
 b(0,-6.39,47.904,5.06,.521,.19,ink);
 b(0,-6.379,48.006,2.926,.46,.036,0xffffff,'letters');
 for(let j=0;j<26;j++){
   const z=36.99+j*.414;
   b(0,-6.343,z,4.832,.126,.328,0xfffbec,'lamp');
   b(0,-6.431,z,4.88,.068,.063,brass,'alloy')
 }

 // Differently bound art books, broad shelving and a yellow display plinth.
 function book(x,y,z,i,turn=0){
   const tone=palette[(i*5)%8],w=.21+.023*(i%4),d=.28+.018*(i%3);
   b(x,y,z,w,.041,d,tone,'stone',0,turn);
   b(x,y,z,w*.954,.032,d*1.006,0xffe2ab,'stone',0,turn);
   b(x,y+.023,z,w*.79,.008,.128,palette[(i+3)%8],'stone',0,turn);
   b(x,y+.028,z-.092,w*.63,.004,.018,cream,'stone',0,turn)
 }
 at(4.41,-10,42.48,-Math.PI/2,()=>{
   b(0,1.76,0,7.72,3.5,.33,0xa35e38,'veneer');
   b(0,1.896,.186,7.14,1.93,.09,0xffe1ae,'lamp');
   for(let i=0;i<13;i++){
     const x=(i-6)*.514;
     b(x,1.88+Math.sin(i*4)*.38,.34,.317,.411,.06,palette[i%8]);
     b(x,1.93+Math.sin(i*4)*.38,.375,.227,.235,.016,palette[(i+3)%8]);
     b(x,1.64+Math.sin(i*4)*.38,.284,.355,.048,.239,brass,'alloy')
   }
   for(let q=0;q<2;q++){
     const y=.17+q*.425;
     b(0,y,.29,7.23,.037,.47,coffee,'veneer');
     for(let i=0;i<91;i++){
       const h=.277+.033*(i%4);
       b((i-45)*.078,y+h/2,.28,.074,h,.286,palette[i%8]);
       b((i-45)*.078,y+h*.74,.426,.058,.027,.018,cream)
     }
   }
   block(0,.28,7.73,.56,0,3)
 });
 for(const s of [-1,1]){
   const x=s*2.677,z=s===1?42.1:44.077,tint=s===1?0x52342a:0xeab31f;
   shade(x,-10,z,2.765,4.233);block(x,z,1.092,2.836,-10,1.077);
   b(x,-9.54,z,1.06,.92,2.83,tint,'veneer');
   b(x,-9.969,z,.941,.068,2.66,ink);
   b(x,-9.087,z,1.074,.037,2.83,tint,'alloy');
   for(let i=0;i<18;i++){
     const xx=x+.292*((i%3)-1),zz=z+.386*(Math.floor(i/3)-2.49);
     for(let j=0;j<=i%3;j++)book(xx,-9.037+j*.057,zz,i,.03*Math.sin(i))
   }
 }
 // Spiral and upper watch salon, recessed display cases and reading lamps.
 const pivot=-5.92,zc=42,radius=1.58,ring=.715,N=36;
 for(let i=0;i<N;i++){
   const a=i/N*tau,h=-10+i/N*5;
   const x=pivot+Math.cos(a)*radius,z=zc+Math.sin(a)*radius;
   b(x,h-.097,z,1.48,.184,.415,oak,'veneer',0,-a);
   for(const rad of [radius-ring,radius+ring]){
     const pos=(k,y)=>V(pivot+Math.cos(k)*rad,y,zc+Math.sin(k)*rad);
     const cur=pos(a,h+.965),next=pos(a+tau/N,h+.965+5/N);
     if(i%2===0)bar(cur.x,h+.45,cur.z,.034,1.059,.034,brass,'alloy');
     rail(cur,next,.061,0x63351d,'veneer')
   }
 }
 // A clear opening through the display wall links the gallery and bookshop.
 b(0,-6.46,36.918,4.87,.311,.33,coffee,'veneer');
 b(0,-6.633,36.919,4.64,.043,.136,cream,'lamp');
 b(-1.92,-6.127,47.863,13.25,.28,.164,coffee,'veneer');
 for(const [x,z,w,d] of [[.767,42.39,8.09,11.22],[-5.91,38.171,5.25,2.74],[-5.91,46.25,5.25,3.501]]){
   b(x,-5.155,z,w,.31,d,0xa86c48,'parquet')
 }
 for(const x of [-8.55,4.779])wall(x,42.35,.168,11.37,-6.23,4.71);
 for(const z of [36.88,47.87])wall(-1.871,z,13.36,.14,-6.23,4.71);
 b(-1.89,-1.72,42.31,13.5,.24,11.39,0x63402f,'veneer');
 for(let i=0;i<8;i++){
   const x=-7.75+1.585*i;
   for(const y of [-7.71,-4.64,-2.98]){
     const k=i+(y===-7.71?3:0);
     if(y===-7.71&&Math.abs(x)<3.2)continue;
     b(x,y,37.024,1.481,1.46,.15,palette[k%8]);
     for(let j=0;j<6;j++)b(x+.38*Math.sin(k*3.6+j),y+.32*Math.cos(k+j),37.109+j*.007,.322,.493,.034,palette[(i+2*j)%8],'stone',0,0,k+j)
   }
   b(x,-1.89,42.395,.227,.08,.246,cream,'lamp');
   b(x,-1.89,45.7,.209,.08,.213,cream,'lamp')
 }
 for(const z of [39.549,44.48]){
   b(-5.91,-4.456,z,5.264,.864,.055,0xb4d0dc,'glass');
   b(-5.91,-4.021,z,5.264,.074,.083,coffee,'veneer');block(-5.905,z,5.26,.126,-5,1.09)
 }
 for(const z of [40.61,43.92]){
   b(-3.32,-4.485,z,.05,.955,1.05,0xbcd6da,'glass');
   b(-3.32,-4.012,z,.077,.086,1.07,coffee,'veneer');block(-3.32,z,.221,1.158,-5,1.08)
 }
 for(const z of [39.52,45.49]){
   b(.025,-4.53,z,4.308,.917,1.18,coffee,'veneer');block(.025,z,4.34,1.22,-5,1.53);
   b(.025,-4.039,z,4.18,.07,1.13,0xffe8ba,'lamp');
   glass(.025,-3.779,z,4.31,.46,1.17);
   for(let i=-3;i<=3;i++){
     soft(i*.546,-3.934,z,.338,.139,.437,ink);
     soft(i*.546,-3.847,z,.066,.021,.293,i%2?coffee:brass,'alloy');
     bar(i*.546,-3.814,z,.098,.022,.098,brass,'alloy');
     bar(i*.546,-3.793,z,.079,.021,.079,i%2?ink:cream)
   }
 }
 b(4.235,-3.393,42.422,.595,3.24,9,coffee,'veneer');
 for(let i=0;i<5;i++){
   const z=39.12+i*1.626;
   b(3.93,-3.404,z,.43,1.184,.998,0xd4a877,'shelf');
   b(3.677,-3.425,z,.10,.885,.698,ink);
   for(let k=0;k<=16;k++)bar(3.621,-3.25-.346*Math.sin(k/16*Math.PI),z+.21*Math.cos(k/16*Math.PI),.029,.029,.029,brass,'alloy',Math.PI/2)
 }
 block(4.054,42.422,.849,9,-5,3);
 const low=-10,up=-5;
 const nearBend=(x,z)=>x>=-2.21&&x<=9.631&&z>=30.24&&z<=36.71;
 function stairPoint(p,x,z){
   const old=Math.atan2(p.z-zc,p.x-pivot),angle=Math.atan2(z-zc,x-pivot);
   const delta=Math.atan2(Math.sin(angle-old),Math.cos(angle-old));
   const d=Math.hypot(x-pivot,z-zc);
   const ringEdge=d>radius-ring+.203&&d<radius+ring-.203;
   const twisting=p.y>low&&p.y<up;
   if(twisting){
     if(!ringEdge)return false;
     const y=p.y+delta*5/tau;
     if(Math.abs(y-p.y)>.136)return false;
     p.set(x,y<low+.000001?low:y>up-.000001?up:y,z);return true
   }
   if(!ringEdge||Math.abs(angle)>.164||Math.abs(old)>.164)return null;
   if(p.y<up&&angle>=0&&old<=1e-7&&delta>0||p.y===up&&angle<0&&old>=-1e-7&&delta<0){
     p.set(x,p.y+angle*5/tau,z);return true
   }
   return null
 }
 function basement(p,x,z){
   if(z<base||p.z<base&&Math.abs(p.x-cx)<1.4){
     if(Math.abs(x-cx)>1.256||z<top-.15||Math.abs(Y(z)-p.y)>.096)return;
     p.set(x,Y(z),z);return
   }
   if(z>48.12||x< -8.206||x>9.668)return;
   if(z>39.266&&z<44.802&&x< -3.27){
     const state=stairPoint(p,x,z);
     if(state!==null)return
   }
   if(p.y>low+.001&&p.y<up-.001)return;
   const y=p.y===up?up:low;
   if(solid(x,y,z,.231,1.723))return;
   if(y===up){
     if(x< -3.276&&z>39.6&&z<44.43){
       if(x< -4.667||Math.abs(z-zc)>1.06)return
     }
     if(z<37.15||z>47.55||x>4.33)return
   }else{
     if(z<=36.954&&!nearBend(x,z)&&!(Math.abs(x-cx)<1.256&&z>=30&&z<30.61)&&!(z>36.33&&Math.abs(x)<2.11))return;
     if(z>36.954&&x>4.411)return;
     if(z>47.54&&Math.abs(x)>2.193)return;
     if(z>40.08&&z<44.53&&x< -3.4){
       const a=Math.atan2(z-zc,x-pivot);
       if(a>=0&&a<2.87&&Math.hypot(x-pivot,z-zc)<2.56&&p.z>zc+.089)return
     }
   }
   p.set(x,y,z)
 }
 function handle(p,x,z){
   if(p.y<-.00001){basement(p,x,z);return true}
   if(p.y>.001)return false;
   if(Math.abs(x-cx)<half+.25&&z>=top&&z<9.104){
     if(p.z<=top+.001&&Math.abs(x-cx)<=1.256&&z<=top+.091)p.set(x,Y(z),z);
     return true
   }
   return false
 }
 function cameraClear(x,y,z){
   if(z>=top&&z<9&&Math.abs(x-cx)<1.425&&y>Y(z)+.13)return true;
   if(y>=.124)return null;
   if(z<base)return Math.abs(x-cx)<1.4&&z>=top&&y>Y(z)+.13&&y<Y(z)+3.24;
   if(y<low+.138||solid(x,y,z,.09,.12)||z>48.17||x< -8.3||x>9.72)return false;
   if(z<36.64)return nearBend(x,z)||Math.abs(x-cx)<1.425;
   if(z>47.76)return Math.abs(x)<2.34&&y< -6.68;
   if(x>4.49)return false;
   if(y> -5.315&&y< -4.96&&x> -3.25)return false;
   if(y> -6.404&&y< -6.075&&x> -2.9)return false;
   return y< -1.99
 }
 function label(p){
   if(p.y<-.00001||p.z>=top&&p.z<9&&Math.abs(p.x-cx)<half){
     if(p.z<base)return 'Island Maison · Travelator';
     if(p.z<36.73)return 'Island Maison · Art passage';
     if(p.y===up)return 'Watches & jewellery';
     if(p.y>low)return 'Island Maison · Spiral stair';
     return 'Island Maison · Bookstore'
   }
   return null
 }
 return {handle,cameraClear,label}
}
