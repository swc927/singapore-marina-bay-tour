import * as T from 'three';
import {assembly,canal,polish} from './galleryfinish.js';
import {studyOf,surfaces} from './fitout.js';
import {moonGate} from './sanctuary.js';
import {shopSign} from './signage.js';
import {fascia,furnish} from './merchandise.js';

const V=(...args)=>new T.Vector3(...args),{PI,abs}=Math;
const ivory=0xf7eedc,steel=0x756e60,brass=0xcd9c5c,wood=0x955933,ink=0x241e1e;
export const piers=[
 {key:'apple',name:'Apple Marina Bay Sands',x:-61,z:155,end:23.53,width:1.8},
 {key:'lv',name:'Louis Vuitton Island Maison',x:-48,z:-115,end:29,width:2.1}
];
export const bridges=[-207,-157,-97,-37,37,97,157,207];
export const stairs=[{z:14,dir:1,y:0},{z:-14,dir:-1,y:-5}];
const slots=Array.from({length:44},(_,i)=>215-10*i);
const landing=z=>abs(z)===5||piers.some(p=>p.z===z);
const portal=(x,y,z)=>x===7&&(y===0&&landing(z)||y===-10&&piers.some(p=>p.z===z))||x===27&&y!==-5&&z===5;
// Give each listing one address in the playable model. Kiosks get a full
// display bay. A multi-level address is represented on the first listed level.
export function retailPlan(records){
 const plan=new Map();
 const roster=records.filter(r=>!piers.some(p=>p.name===r.name)).sort((a,b)=>a.unit.localeCompare(b.unit,'en',{numeric:true}));
 function allocate(items,bays){
   for(const item of items){
     const [x,y,z]=bays.shift(),id=item.unit.slice(1).split(',')[0],dir=x===7?-1:1;
     plan.set(item.name,{item,name:item.name,id,x,y,z,dir,outside:item.outside})
   }
 }
 const outside=slots.filter(z=>abs(z)<50&&abs(z)>5&&z!==-45);
 allocate(roster.filter(r=>r.outside),outside.map(z=>[0,0,z]));
 for(const [code,y] of [['01',0],['B1',-5],['B2',-10],['B2M',-7.5],['02',5]]){
   const items=roster.filter(r=>r.unit.startsWith('#'+code+'-')&&!r.outside);
   const bays=[];
   for(const z of slots){
     if(y===5||y===-7.5){
       if(abs(z)<(y===5?10:160))bays.push([42,y,z]);
       continue
     }
     for(const x of [27,7]){
       if(portal(x,y,z)||x===7&&(y===0&&outside.includes(z)||[15,25,-15,-25].includes(z)))continue;
       bays.push([x,y,z])
     }
   }
   // The footage shows these neighbours together, one level above Zara.
   for(const [name,z] of [['Zara',155],['Moncler',145],['Gentle Monster',155],['Dior',-115]]){
     const at=items.findIndex(a=>a.name===name);
     if(at>=0)allocate(items.splice(at,1),bays.splice(bays.findIndex(([x,,c])=>x===27&&c===z),1))
   }
   const spread=items.map((_,i)=>bays[Math.floor((i+.5)*bays.length/items.length)]);
   allocate(items,spread)
 }
 return plan
}
// Mount the sign on its photographed fixture. Coordinates in shop space
// are depth, height, lateral position and maximum artwork dimensions.
const mounts=new Map([
 ['Ray-Ban',[.965,2.836,0,2.37,.46]],
 ['Crocs',[1.145,2.117,-2.55,1.58,.343]],
 ['Clé de Peau Beauté',[.452,3.052,0,2.39,.471]]
]);
function shop(site,kit,detail=false){
 const {x,y,z,dir:s,item,name}=site,turn=s===1?0:PI;
 // Rotate a store (including every display and obstacle) as one rigid unit.
 const solid=fn=>(a,u,c,w,h,d,color,style,angle=0,roll,tilt)=>fn(x+s*a,y+u,z+s*c,w,h,d,color,style,turn+angle,roll,tilt);
 const planar=fn=>(a,u,c,...rest)=>fn(x+s*a,y+u,z+s*c,...rest);
 const scheme=studyOf(name),frame=surfaces[scheme.accent];
 const {base,tint}=fascia(item),color=parseInt(base.slice(1),16),heading=turn-PI/2;
 const b=solid(kit.b),block=planar(kit.block),glow=planar(kit.glow);
 const sign=(text,a,u,c,w,h,yaw=-PI/2,...rest)=>kit.sign(text,x+s*a,y+u,z+s*c,w,h,turn+yaw,...rest);
 if(!detail){
   const island=scheme.layout==='open';
   b(6.935,2.36,0,.16,4.72,9.98,island?0x665145:ivory,'stone');block(6.93,0,0,.16,10);
   b(3.5,4.66,0,7,.21,10,0xf1e4d3);
   b(3.49,.009,0,6.98,.016,9.95,/Moncler|Dior|Zara/.test(name)?0xe6dcca:0xc8b19b,'stone');
   const gap=({cart:2.75,booths:2.18,table:1.35,drum:1.73,boutique:2.27,island:2.21,
     linear:1.74,gallery:2.41,niche:1.44,salon:1.71,long:2.5,counter:2.79})[scheme.layout];
   const heavy=['niche','table','salon'].includes(scheme.layout);
   for(const d of [-1,1]){
     // Keep a walk-through opening between consecutive B2 stands.
     if(island&&kit.open.has([x,y,z+10*s*d].join('/')))continue;
     b(3.5,2.36,4.957*d,7,4.72,.08,ivory,'stone');block(3.5,0,4.957*d,7,.08);
     // The seven open display islands have no glass across their sides.
     if(scheme.layout==='open')continue;
     if(scheme.layout==='moon'){
       b(0,2.28,4.252*d,.132,4.56,1.48,0xe4e4da,'stone');
       block(0,0,3.114*d,.21,3.772);
       continue
     }
     b(0,1.76,d*(gap+5)/2,.054,3.52,5-gap,0xaccacf,'glass');block(0,0,d*(gap+5)/2,.06,5-gap);
     for(const edge of heavy?[gap,(gap+5)/2,4.943]:[gap,4.943])
       b(-.014,1.765,d*edge,.09,3.53,heavy?.077:.036,heavy?frame:steel,'metal');
     if(heavy){
       b(-.023,1.777,d*4.62,.156,3.541,.73,color,'stone');
       b(-.109,1.775,d*4.284,.027,3.48,.035,brass,'metal');
       b(-.014,.185,d*(gap+5)/2,.129,.365,5-gap,color,'stone')
     }
     if(scheme.light==='slat'||name==='Hermès')for(let j=0;j<12;j++)
       b(-.041,1.76,d*(4.037+j*.075),.086,3.52,.029,frame,'timber');
     b(-.02,.087,d*(gap+5)/2,.102,.17,5-gap,brass,'metal');
     glow(.058,3.5,d*2.47,.07,4.94);
     if(name==='Dior'||name==='Gentle Monster'){
       for(let j=0;j<22;j++)b(-.039,2.19,d*(4.12+j*.039),.089,4.38,.022,ivory,j%2?'lit':'stone')
     }
   }
   if(mounts.has(name)){
     // The room beyond the photographed stand is unknown. Continue the
     // arcade floor and use restrained cladding behind the open display.
     const cool=name==='Crocs',pale=name==='Clé de Peau Beauté';
     for(let j=-3;j<=3;j++){
       b(6.779,2.272,j*1.42,.087,4.49,1.413,cool?0xe6e4d8:pale?0xe5d9bd:0x392823,pale?'stone':'silk');
       b(6.724,.091,j*1.42,.036,.169,1.408,pale?brass:steel,'metal')
     }
     b(3.396,.019,0,6.752,.002,9.92,pale?0xf7f3df:cool?0xd7d4c8:0x884731,pale?'stone':'timber');
     if(pale){
       b(.548,3.055,0,.156,.583,2.527,0x132135,'metal');
       b(.546,2.752,0,.124,.017,2.419,brass,'metal')
     }
     return
   }
   if(island){
     // Recessed arcade joinery behind the displays. The glass and timber
     // layers stay separate so highlights travel relative to the mullions.
     for(let i=-3;i<=3;i++){
       const u=i*1.42;
       b(6.792,2.23,u,.065,4.46,1.395,i%2?0x674c3c:0x7d604b,'timber');
       b(6.739,2.14,u,.022,3.75,1.326,0x394041,'metal');
       for(let j=-3;j<=3;j++)
         b(6.683,2.16,u+j*.185,.088,3.74,.056,0x9b714d,'timber',.36);
       b(6.577,2.13,u,.023,3.78,1.37,0x9aafab,'glass');
       b(6.524,2.14,u+.695,.116,4.28,.036,brass,'metal');
       b(6.584,4.068,u,.148,.058,1.365,0xffebcd,'lit')
     }
     block(6.69,0,0,.43,10);
     b(6.48,.186,0,.19,.372,9.99,0x363330,'stone');
     b(6.43,.345,0,.135,.038,9.994,brass,'metal');
     for(const t of [-1,1]){
       b(3.477,4.397,t*4.827,6.922,.124,.286,ivory,'stone');
       glow(3.477,4.33,t*4.788,6.875,.064)
     }
   }
   if(scheme.layout==='moon'){
     moonGate(kit.root,site,kit.nearby);
     b(-.124,1.618,-2.61,.052,1.322,.913,0x171818,'metal')
   }else b(0,4.045,0,.22,1.105,10,color);
   return
 }
 const [depth,high,offset,maxWidth,maxHeight]=mounts.get(name)??[-.146,4.035,0];
 kit.mark(name,x+s*depth,y+high,z+s*offset,heading,tint,maxWidth,maxHeight);
 kit.light.begin(site,scheme);
 furnish(item,{b,block,glow,sign,p:solid(kit.p),r:solid(kit.r),o:solid(kit.o),shade:planar(kit.shade)});
 kit.light.end()
}

export function createGallery(plan){
 const group=new T.Group(),batch=assembly(group),{b,p,o,sign,finish,night,nearby}=batch;
 group.name='The Shoppes · promenade, galleries and canal';
 const bounds=new Map(),sites=[...plan.values()];
 function block(x,y,z,w,d,h=4.9){
   const rect=[x-w/2,x+w/2,z-d/2,z+d/2,y,y+h];
   for(let i=Math.floor((z-d/2-.32)/10);i<=Math.floor((z+d/2+.32)/10);i++){
     if(!bounds.has(i))bounds.set(i,[]);
     bounds.get(i).push(rect)
   }
 }
 function wall(x,y,z,w,d,c=ivory,style='stone'){b(x,y+2.36,z,w,4.72,d,c,style);block(x,y,z,w,d)}
 function glow(x,y,z,w,d){b(x,y,z,w,.032,d,0xffebbf,'lit')}
 function shade(x,y,z,w,d){b(x,y+.025,z,w,.002,d,0xffffff,'ao')}
 function balustrade(x,y,z,length,across=false){
   b(x,y+.56,z,across?length:.043,1.10,across?.043:length,0xaed3d5,'glass');
   b(x,y+1.123,z,across?length:.076,.074,across?.076:length,wood,'timber');
   for(let j=-length*.5;j<=length*.5+.01;j+=1.5)
     p(x+(across?j:0),y+.55,z+(across?0:j),.045,1.1,.045,steel,'metal');
   block(x,y,z,across?length:.072,across?.072:length,1.16)
 }
 function deck(l,r,y,a,c,color=0x975548,style='floor'){
   b((l+r)/2,y-.155,(a+c)/2,r-l,.31,c-a,color,style)
 }
 function lightwell(x,y,z,w,d){
   b(x,y+4.605,z,w,.181,d,ivory,'stone');
   for(const s of [-1,1]){
     b(x+s*(w/2-.37),y+4.504,z,.201,.016,d,ink);
     glow(x+s*(w/2-.37),y+4.491,z,.088,d);
     for(let i=-4;i<5;i+=2)p(x+s*(w/2-1.24),y+4.506,z+i,.138,.044,.138,ivory,'lit')
   }
 }
 function rail(x,y,gaps){
   let a=-220;
   for(const [start,end] of [...gaps,[220,220]]){
     balustrade(x,y,(start+a)/2,start-a);
     a=end
   }
 }
 for(const y of [0,-5,-10]){
   const stair=stairs.find(s=>s.y===y);
   for(const z of slots){
     const a=z-5,c=z+5;
     deck(19.5,34,y,a,c);
     deck(0,8.355,y,a,c);
     deck(10.925,12.5,y,a,c);
     const from=stair?Math.min(stair.z,stair.z+stair.dir*10):999;
     if(c<=from||a>=from+10)deck(8.355,10.925,y,a,c);
     else{
       if(a<from)deck(8.355,10.925,y,a,from);
       if(c>from+10)deck(8.355,10.925,y,from+10,c)
     }
     for(const x of [7,27]){
       const d=x===7?-1:1,side=x===7?12.5:19.5;
       b(side-d*.217,y+.003,z,.42,.006,10,ivory,'stone');
       b(x-d*.513,y+.003,z,1.01,.006,10,ivory,'stone');
       b((x+side)/2,y+.006,a+.10,abs(x-side),.01,.2,ivory,'stone');
       if(x===27){
         lightwell(24.73,y,z,4.55,10);
         if(!(z===5&&y===0)){
           p(25.83,y+2.24,a,.41,4.5,.41,ivory,'stone');p(25.83,y+.24,a,.46,.48,.46,brass,'metal');
           shade(25.83,y,a,2.12,2.14);block(25.83,y,a,.42,.42)
         }
       }
       if(portal(x,y,z))continue;
       const site=sites.find(i=>i.y===y&&i.z===z&&(i.x===x||x===7&&!i.x));
       if(!site){
         wall(x+3.5*d,y,z,6.94,10,0xba9470,'timber');
         for(let i=-4;i<=4;i++)b(x-d*.023,y+2.26,z+i,.11,4.52,.061,brass,'metal');
         glow(x-d*.141,y+4.342,z,.041,9.96)
       }
       if(x===7&&y===0&&site?.x!==0){
         b(-.035,2.315,z,.074,4.63,9.98,0x58392b,'timber');
         for(let i=-4;i<=4;i++)b(-.14,2.31,z+i,.19,4.62,.172,brass,'metal')
       }
     }
     if(y> -10){
       // A pale soffit masks the underside of the russet paving. Leave
       // the stair openings clear on both levels.
       for(const [l,r] of [[19.5,22.46],[7,8.35],[10.935,12.5]]){
         b((l+r)/2,y-.362,z,r-l,.102,10,ivory,'stone');
         glow((l+r)/2,y-.423,z,.051,10)
       }
       if(c<=from||a>=from+10)b(9.64,y-.362,z,2.59,.102,10,ivory,'stone')
     }
     if(y===0){
       deck(-12.5,0,y,a,c,0x9a6a49,'timber');
       for(let i=0;i<40;i++)b(-6.25,.002,a+i*.25,12.5,.003,.011,0x503226);
       if(!landing(z)){
         p(-10,2.1,z,.078,4.2,.078,steel,'metal');p(-10,4.2,z,.4,.21,.4,ivory,'lit');
         p(-8.4,.38,z,1.32,.76,1.32,0xb6aaa1,'stone');p(-8.4,1.9,z,.271,3.1,.27,wood,'timber');
         block(-8.4,0,z,1.44,1.44);block(-10,0,z,.15,.15);shade(-8.4,0,z,4,3.81);
         for(let f=0;f<27;f++)o(-8.4+Math.sin(f*2.4)*1.03,3.7+.74*Math.cos(f*4),z+Math.cos(f*2.4),1.28,1.56,1.21,f%2?0x426731:0x60783d)
       }
     }
   }
   for(const s of [-1,1]){
     wall(17,y,220*s,34,.13,0xa5764e,'timber');
     const side=16+s*3.5;
     if(y===-10){
       let a=-24;
       for(const z of [...bridges.filter(v=>v>0),222.46]){
         balustrade(side,y,(a+z-2.46)/2,z-2.46-a);a=z+2.46
       }
     }else rail(side,y,bridges.map(z=>[z-2.46,z+2.46]));
     b(side,y-.162,0,.222,.365,440,ivory,'stone');
     glow(side-.118*s,y-.144,0,.024,440);
     for(const z of bridges)if(y!==-10||z>0)balustrade(16,y,z+2.45*s,7,true)
   }
   for(const z of bridges)if(y!==-10||z>0)deck(12.5,19.5,y,z-2.46,z+2.46,0xe3cdb1,'stone')
 }
 for(let a=-220;a< -24;a+=10)deck(12.5,19.5,-10,a,Math.min(-24,a+10));
 balustrade(16,-10,-24,7,true);
 // Mall thresholds, with full headroom for the two lower landings.
 for(const {key,x,z,end,width} of piers){
   const start=x+end;
   deck(start,-12.5,0,z-width,z+width,0x956543,'timber');
   for(const s of [-1,1]){
     balustrade((start-12.5)/2,0,z+s*width,-12.5-start,true);
     glow((start-12.5)/2,.065,z+s*(width-.086),-12.5-start,.046)
   }
   for(const y of [0,-10]){
     lightwell(3.5,y,z,7,10);
     for(const s of [-1,1]){
       wall(3.5,y,z+s*3.75,7,2.5,0xa5734d,'timber');
       glow(3.5,y+3.32,z+s*2.47,6.98,.048);
       b(3.5,y+.008,z+s*2.39,7,.013,.122,brass,'metal')
     }
     sign(y?'B2    /    CANAL':'THE   SHOPPES',-.09,y+3.832,z,4.97,.687);
     b(3.47,y+3.94,z,7.06,1.1,5,ink);
     sign(key==='apple'?'APPLE   MARINA BAY SANDS':'LOUIS   VUITTON',7.043,y+3.84,z,4.98,.71,PI/2)
   }
 }
 rail(-12.4,0,piers.map(p=>[p.z-p.width,p.z+p.width]).reverse());
 for(const s of [-1,1]){
   wall(3.5,0,s*6.775,7,6.45,wood,'timber');glow(3.5,3.423,s*3.53,6.98,.052)
 }
 sign('T H E   S H O P P E S',-.065,4.01,0,6.52,.93);
 b(3.5,4.093,0,7.1,1.34,7.1,ink);
 // The mezzanine and L2 displays are offset to keep real headroom.
 for(const [y,top,right,limit,label] of [[-10,-7.5,34,160,'B2M'],[0,5,37,10,'L2']]){
   deck(right,49,top,-limit,limit,0xd1b597);
   b((right+49)/2,top+4.715,0,49-right,.213,2*limit,ivory);
   for(const s of [-1,1]){
     wall((right+49)/2,top,s*limit,49-right,.11,wood,'timber');
     const span=limit-2+s*(-5);
     wall(right,top,5+s*(2+span/2),.128,span,wood,'timber');
     wall((right+27)/2,y,5+s*3.5,right-27,3,wood,'timber');
     b((right+27)/2,(y+top)/2+.937,5+s*1.875,Math.hypot(right-27,top-y),.107,.13,brass,'metal',0,Math.atan2(top-y,right-27))
   }
   if(top<0)for(const z of slots)if(abs(z)<limit&&!sites.some(s=>s.y===top&&s.z===z))wall(45.5,top,z,7,10,wood,'timber');
   for(let z=-limit+5;z<limit;z+=10)lightwell((right+42)/2,top,z,42-right,10);
   const steps=top===5?30:20;
   for(let i=0;i<steps;i++){
     const w=(right-27)/steps;
     b(27+(i+.5)*w,y+(top-y)*(i+.5)/steps-.161,5,w+.002,.322,4,steel,'metal')
   }
   sign('↑   '+label,26.86,y+3.762,5,3.97,.71);
   if(y===0)b(32,7.14,5,11,.217,4.3,ivory,'stone')
 }
 // Two escalator flights occupy the west gallery. The visitor may walk
 // either way. Keep both landings flush with the finished floors.
 for(const stair of stairs){
   const {z,y,dir}=stair;
   for(let i=0;i<30;i++){
     const t=i/30;
     b(9.64,y-t*5-.105,z+dir*(i+.5)/3,2.42,.21,.338,steel,'metal');
     b(9.64,y-t*5+.001,z+dir*(i+.91)/3,2.4,.023,.018,brass,'metal')
   }
   for(const s of [-1,1]){
     for(const [h,w,c] of [[.45,1,0x94aeb4],[1,.093,ink],[-.28,.44,ivory]])
       b(9.64+s*1.217,y-2.5+h,z+dir*5,.131,w,11.2,c,h===.45?'glass':'silk',0,0,dir*Math.atan(.5));
     block(9.64+s*1.217,y-5,z+dir*5,.145,10,6.4)
   }
   sign('↓  '+(y===0?'B1  ·  GALLERIA':'B2  ·  CANAL'),9.64,y+2.91,z,2.38,.48,dir===1?PI:0)
 }
 // A double barrel vault, slatted soffits and white exposed ribs.
 for(const s of [-1,1]){
   for(let j=0;j<=18;j++){
     const a=(j/18-.5)*2.56;
     const x=16.5+s*8.5+Math.sin(a)*8.83,h=5.22+Math.cos(a)*5.14;
     const tilt=-Math.atan(.582*Math.tan(a));
     for(let i=-219;i<=219;i+=6)b(x,h,i,1.49,.20,.22,ivory,'silk',0,tilt);
     b(x,h+.133,0,1.42,.084,440,j<6||j>12?0xbb9163:0xa7cedf,j<6||j>12?'timber':'glass',0,tilt);
     b(x,h-.057,0,.063,.125,440,ivory);
   }
 }
 for(let i=-219;i<=219;i+=6){
   for(const x of [0,16.5,33])p(x,5.76,i,.22,2.23,.22,ivory);
   b(16.5,6.865,i,33,.144,.174,ivory)
 }
 for(const s of [-1,1]){
   b(16.5,7.161,s*220,33,5.666,.101,0xbaccca,'glass');
   b(16.5,5.73,s*220,33,.176,.31,steel);
   for(let j=0;j<34;j+=2)b(j,7.161,s*220,.084,5.666,.121,ivory)
 }
 for(let j=0;j<64;j++){
   const angle=(j+.5)*2*PI/64;
   const x=Math.cos(angle),z=Math.sin(angle);
   b(16+x*3.37,.11,z*3.37,.15,.19,.34,steel,'metal',-angle);
   b(16+x*1.96,-.25,z*1.96,2.881,.055,.251,0x82b5be,'glass',-angle,.22);
   if(j%4===0)b(16+x*1.96,-.27,z*1.96,2.876,.08,.082,steel,'metal',-angle,.22)
 }
 for(let i=0;i<18;i++){
   const u=i/17,z=11+u*5.42,w=.24+1.337*Math.pow(Math.sin(u*PI),.52);
   b(16,-10.13,z,w,.35,.34,0x763721,'timber');
   b(16,-9.92,z,w*.94,.11,.339,i%5===1?0xb58156:0x552214,'timber');
   for(const s of [-1,1])b(16+s*w*.493,-9.846,z,.092,.149,.349,0xb44729)
 }
 b(16,-10.85,0,7.32,.2,440,0x2b636b);
 const ripple=canal(group),shine=polish(group);
 const open=new Set(sites.filter(a=>studyOf(a.name).layout==='open').map(a=>[a.x,a.y,a.z].join('/')));
 const kit={...batch,root:group,nearby,open,block,shade,glow,mark:shopSign(group,night,nearby)},built=new Set(),complete=new Set();
 for(const site of sites)shop(site,kit);
 finish();
 // Keep architectural shells present. Defer illuminated signs, product meshes
 // and casework until the visitor approaches that stretch of the arcade.
 // The inner walls of the side galleries enclose each floor. An eye
 // looking through a bank of shopfronts cannot see the opposite aisle.
 // Test all four view rays at the frontage. Reflections across the
 // horizontal floor have the same horizontal footprint.
 const eye=V(),ray=V(),inv=new T.Matrix4();
 function frontage(q,cam){
   if(!cam||![0,-5,-10].includes(q.y))return;
   const x=q.x<12.5?7:q.x>19.5?27:null;
   if(!x)return;
   const dir=x===7?-1:1;
   inv.copy(group.matrixWorld).invert();
   eye.copy(cam.position).applyMatrix4(inv);
   if((x-eye.x)*dir>5||eye.y<=q.y||eye.y>q.y+3.8)return;
   for(const u of [-1,1])for(const v of [-1,1]){
     ray.set(u,v,.5).applyMatrix4(cam.projectionMatrixInverse).applyQuaternion(cam.quaternion).transformDirection(inv);
     if(dir*ray.x<.28||Math.abs(ray.z/ray.x)>2.1)return
   }
   // Leave an extra bay either side, including open-sided stands.
   const centre=Math.round((eye.z-5)/10)*10+5;
   for(let z=centre-20;z<=centre+20;z+=10)
     if(portal(x,q.y,z))return;
   if(x===7&&q.y===0||x===7&&q.y===-5&&Math.abs(eye.z+19)<20)return;
   return x
 }
 function dress(z,side,y){
   const centre=Math.floor(z/40);
   for(const section of [centre,centre-1,centre+1]){
     if(complete.has(section))continue;
     if(!side)complete.add(section);
     let changed=false;
     for(const site of sites){
       if(built.has(site)||Math.floor(site.z/40)!==section)continue;
       if(side&&(site.x!==side||site.y!==y||abs(site.z-z)>30+1e-6))continue;
       built.add(site);shop(site,kit,true);changed=true
     }
     if(changed)finish()
   }
 }
 if(typeof document==='undefined')for(const z of slots)dress(z);

 function entrance(where='gallery'){
   const s=plan.get(where);
   if(s)return {position:V(s.x-s.dir*4.36,s.y,s.z),yaw:s.dir*PI/2};
   return ({
     gallery:{position:V(-7.56,0,0),yaw:PI/2},waterfront:{position:V(-4.5,0,17),yaw:2.88},
     arcade:{position:V(22.52,0,30),yaw:.26},galleria:{position:V(22.46,-5,29),yaw:.26},
     canal:{position:V(11.67,-10,8.34),yaw:2.61},
     mezzanine:{position:V(38,-7.5,2),yaw:.71},upper:{position:V(39,5,1),yaw:.87}
   })[where]
 }
 function onRamp(q){
   if(q.x>26.999&&abs(q.z-5)<1.86){
     for(const [y,h,w] of [[0,5,10],[-10,2.5,7]]){
       const rise=y+h*(q.x-27)/w;
       if(q.x<=27+w&&abs(rise-q.y)<.35)return rise
     }
   }
   for(const s of stairs){
     const u=(q.z-s.z)*s.dir;
     if(u>=0&&u<=10&&abs(q.x-9.64)<1.15&&abs(s.y-u*.5-q.y)<.42)return s.y-.5*u
   }
   return null
 }
 function ok(q,eye=false){
   const {x,y,z}=q;
   if(abs(z)>219.56||x>48.59)return false;
   if(x>33.71){
     if(y< -6.5){
       if(abs(z)>159.6||y< -8.2)return false
     }else if(y<3.18||abs(z)>9.6||x<37&&abs(z-5)>1.82)return false
   }
   if(x<(y<-.15?0:-12.12)&&!(y>-.15&&piers.some(p=>x>=p.x+p.end-.02&&abs(z-p.z)<p.width-.21)))return false;
   if(x>12.24&&x<19.76&&(y> -8||z> -24)&&!bridges.some(c=>abs(z-c)<2.15))return false;
   for(const s of stairs){
     const d=(z-s.z)*s.dir;
     if(abs(x-9.64)<1.2&&d>1.5&&d<10&&y>s.y-.37)return false;
     if(abs(x-9.64)<1.2&&d>0&&d<8.5&&abs(y-s.y+5)<.37)return false
   }
   const r=eye?.083:.24;
   return !bounds.get(Math.floor(z/10))?.some(([l,h,a,b,lo,hi])=>x>l-r&&x<h+r&&z>a-r&&z<b+r&&y>lo-.15&&y<hi)
 }
 function move(a,c){
   const q=a.clone(),n=Math.ceil(a.distanceTo(c)/.105);
   for(let j=0;j<n;j++)for(const key of ['x','z']){
     const p=q.clone();p[key]+=(c[key]-a[key])/n;
     p.y=onRamp(p)??(p.x>=34&&q.y< -6?-7.5:Math.round(q.y/5)*5);
     if(abs(p.y-q.y)<.28&&ok(p))q.copy(p)
   }
   return q
 }
 function camera(a,c){
   const q=a.clone();
   for(let i=1;i<=36;i++){
     const p=a.clone().lerp(c,i/36);if(!ok(p,true))break;q.copy(p)
   }
   return q
 }
 function label(q){
   const site=sites.find(s=>abs(q.y-s.y)<.23&&abs(q.z-s.z)<4.96&&(q.x-s.x)*s.dir>=-.44&&(q.x-s.x)*s.dir<7);
   if(site)return site.name+' · '+site.id;
   if(onRamp(q)!==null)return 'The Shoppes · Stairs';
   if(q.y>4.9)return 'L2 · The Shoppes';
   if(q.x>33.9&&q.y< -6)return 'B2M · Mezzanine';
   return q.y<-7?'B2 · Canal level':q.y<-2?'B1 · Galleria':q.x<0?'Bayfront promenade':'L1 · The Shoppes'
 }
 return {group,move,camera,label,entrance,update(dt,q,n,cam){
   night.value=n;
   const side=frontage(q,cam);
   if(q.x> -14)dress(q.z,side,q.y);
   ripple(dt,q);shine(dt,q);
   for(const [mesh,z,reach] of nearby)mesh.visible=abs(q.z-z)<(reach??47);
   return side
 }}
}
