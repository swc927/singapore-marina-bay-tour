// Run from the project root. Writes the public, self-contained guide into the site stage.
import {readFileSync,writeFileSync} from 'node:fs';
import {evidence} from './merchandise.js';
import assert from 'node:assert/strict';
const list=JSON.parse(readFileSync('preview/retailguide.json','utf8'));
const marks=JSON.parse(readFileSync('preview/lettering.json','utf8'));
import films from './shopfilms.json' with {type:'json'};
import photos from './angles.json' with {type:'json'};
import profiles from './boutiques.json' with {type:'json'};
const version='1.15.0';
const site='https://swc927.github.io/singapore-marina-bay-tour/light.html?v='+version+'&start=';
const yt=(id,t)=>'https://www.youtube.com/watch?v='+id+'&t='+t+'s';
const day='ryqtOxpgwQQ',dusk='EattBXhtNz4';
const apple={url:'https://www.apple.com/sg/retail/marinabaysands/',note:'Twin escalators descend from the glass dome to oak tables and illuminated wall displays.'};
const lv={url:'https://www.wallpaper.com/fashion/louis-vuitton-island-singapore',note:'The opening display paired timber stairs and suspended shades with an exhibition gallery and bookshop.'};
const pavilion=new Map([['Apple Marina Bay Sands',apple],['Louis Vuitton Island Maison',lv]]);
const rows=list.map(({name,category,unit,outside,url})=>{
 const ref=evidence({name,category,unit,outside,url})||pavilion.get(name);
 const film=ref?.video||(['Gucci','Prada'].includes(name)?yt(day,407):null);
 const videos=films[name]||[];
 const direct=!profiles[name]||!!profiles[name].specific;
 for(const v of videos)assert.equal(new URL(v.url).origin,'https://www.youtube.com');
 const start=name==='Apple Marina Bay Sands'?'apple':name==='Louis Vuitton Island Maison'?'lv':undefined;
 const kind=ref?.kind??(ref?'photo':'directory');
 for(const u of [url,ref?.url,film])if(u)assert.equal(new URL(u).protocol,'https:');
 const m=marks[name]||{type:'pavilion',source:'https://commons.wikimedia.org/wiki/File:'+(start==='apple'?'Apple_logo_black.svg':'Louis_Vuitton_logo.svg')};
 assert.equal(new URL(m.source).protocol,'https:');
 return {name,category,unit,url,kind,start,direct,collection:profiles[name]?.collection,angles:photos[name],videos,mark:m?.source,form:m?.type,outside:outside||undefined,photo:ref?.url,note:ref?.note,film:film||undefined}
}).sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
assert(rows.length>0);
assert.equal(new Set(rows.map(i=>i.name)).size,rows.length);
const stats=Object.fromEntries(['photo','product','text','directory'].map(k=>[k,rows.filter(d=>d.kind===k).length]));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const link=(u,name,css='')=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer" class="'+css+'">'+esc(name)+'</a>';
const launch=(slug,name,css='start')=>link(site+encodeURIComponent(slug),name,css);
const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const tour=(id,marks)=>marks.map(([t,label])=>'<a class="film" href="'+esc(yt(id,t))+'" target="_blank" rel="noopener noreferrer"><span class="time">'+time(t)+'</span><span>'+esc(label)+'</span></a>').join('');
// Original line drawing for the masthead. All photos remain with their publishers.
const seq=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
const skyline=`<svg viewBox="0 0 540 266" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
 <linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#092c36"/><stop offset=".7" stop-color="#29505a"/><stop offset="1" stop-color="#755844"/></linearGradient>
 <linearGradient id="sea" x2="0%" y2="100%"><stop stop-color="#28515b"/><stop offset="1" stop-color="#092c36"/></linearGradient>
 <g id="tower" stroke="#ddbc85" stroke-width="1.1" fill="#173b45">
  <path d="M0 49H61L62 199H-26 Q-3 124 0 49Z"/>
  <path d="M9 49Q2 122 -10 199M14 49V199 M54 49V199" fill="none"/>
  <path d="${seq(37,i=>'M14 '+(54+i*3.85)+'h40')}" stroke="#b79b73" opacity=".65" stroke-width=".75"/>
  <path d="${seq(9,i=>'M'+(18+i*4)+' 49v150')}" stroke="#ead2a7" opacity=".36" stroke-width=".75"/>
  <path d="${seq(35,i=>'M'+(17+4*(i*7%9))+' '+(54+(i*11%37)*3.85)+'h3')}" stroke="#ffdfa4" stroke-width="1.9"/>
 </g></defs>
<rect width="540" height="204" fill="url(#sky)"/><circle cx="446" cy="106" r="46" fill="#ffcf99"/>
<path d="M390 116H521M394 111h57M7 82h80M344 85h92M14 155h60" stroke="#ffc393" opacity=".6"/>
<path d="${seq(19,i=>'M'+(i*29-4)+' 205v-'+(16+((i*13)%38))+'h26V205Z')}" fill="#31494a"/>
<use href="#tower" x="108"/><use href="#tower" x="219"/><use href="#tower" x="330"/>
<g stroke="#e9c78e" stroke-width="1.4" fill="#193a43">
<path d="M46 36L407 31Q426 31 424 39L419 47L82 53Q62 51 46 36Z"/>
<path d="M53 40L424 35M60 44L422 39M68 48L421 43"/>
<path d="M78 34v-5l311-4v5" stroke-width=".75"/>
<path d="M6 201V178Q98 152 260 168Q365 149 522 180V201Z"/>
<path d="M7 182Q98 156 260 172Q365 153 523 184M6 189H522" stroke-width="1"/>
<path d="${seq(50,i=>'M'+(i*10+12)+' 190v11')}" stroke-width="2" opacity=".7"/></g>
<rect y="201" width="540" height="65" fill="url(#sea)"/>
<g stroke="#ffe1aa" stroke-linejoin="round"><path d="M36 209V173L81 136L148 162L139 209Z" fill="#0b2c36" stroke-width="1.6"/>
<path d="M36 173L92 181L148 162M81 136L92 181L100 209M44 166L93 173L132 155M42 199L98 203L141 190" fill="none"/>
<path d="M368 208A58 58 0 0 1 484 208Z" fill="#0c303a" stroke-width="1.7"/>
<path d="M369 199H483M371 189H481M375 179H477M382 170H470M393 160H459M426 151V207M410 154Q395 173 394 208M442 154Q457 173 458 208" fill="none"/>
<path d="M6 211H518M16 216H107M395 216H499" opacity=".8"/></g>
<path d="${seq(102,i=>'M'+(i*113%514)+' '+(216+(i*37%46))+'h'+(i*17%30+5))}" stroke="#a6c5c2" opacity=".37"/>
<path d="${seq(26,i=>'M'+(i%2?400+i*19%53:60+i*19%58)+' '+(216+i*7%32)+'h'+(i*11%25+3))}" stroke="#ffca8c" opacity=".75"/>
</svg>`;
const html=`<!doctype html>
<html lang="en-SG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#092c36"><title>Walking The Shoppes · Marina Bay Sands, Singapore</title>
<style>
:root{--ink:#102f36;--teal:#00665d;--gold:#986128;--sun:#ffcf98;--muted:#50656a;--cream:#faf8f2;--border:#d7dbd5;--serif:Georgia,'Times New Roman',serif}
*{box-sizing:border-box}html{scroll-padding-top:1rem}body{margin:0;background:var(--cream);color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;-webkit-font-smoothing:antialiased}
header{background:#092c36;color:#fff7e8}.wrap{width:min(1100px,91%);margin:auto}a{color:var(--teal);text-decoration-thickness:1px;text-underline-offset:4px}a:hover{text-decoration-thickness:2px}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #da702b;outline-offset:3px}
nav,.links,.row,.stack,.controls,.actions,.topline{display:flex;gap:18px;align-items:center;flex-wrap:wrap}nav,.row,.topline{justify-content:space-between}nav{padding:19px 0;border-bottom:1px solid #ffffff36;font-size:.87rem}nav a{color:#f8f1e4;text-decoration:none}nav a:hover{color:var(--sun);text-decoration:underline}.brand{font:italic 1.33rem var(--serif);letter-spacing:-.02em}.brand:before{content:'✳';font:normal 1.3rem Arial;margin-right:10px;color:var(--sun)}
.hero{display:grid;grid-template-columns:1.05fr 1fr;align-items:center;gap:1rem;padding:38px 0 43px}.hero svg{width:100%;display:block}h1,h2,h3,p{margin:0}h1,h2,h3{font:normal 2rem/1.08 var(--serif);letter-spacing:-.035em}h1{font-size:clamp(3.3rem,5.3vw,4.5rem);line-height:.98;margin:.22em 0 .25em}h1 i{font-weight:normal;color:var(--sun)}.hero p{color:#d6e5e3;max-width:27em;line-height:1.5}.hero .actions{margin-top:25px}
.k{font-size:.71rem;text-transform:uppercase;font-weight:680;letter-spacing:.15em;color:var(--gold)}.hero .k{color:var(--sun)}
.start,button{display:inline-flex;align-items:center;justify-content:center;gap:.7em;cursor:pointer;background:var(--teal);color:#fff;text-decoration:none;font:600 .87rem/1.18 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;padding:13px 17px;border:1px solid transparent;border-radius:5px;min-height:44px}.start:hover,button:hover{filter:brightness(.88)}.start:after,.film:after{content:'↗';font-size:1.02rem}.hero .start{background:var(--sun);color:#092c36}.actions{gap:20px}.hero .more{color:#fff7e8;font-size:.94rem}
section{padding:37px 0;border-bottom:1px solid var(--border)}h2{font-size:clamp(2.1rem,4.1vw,3.2rem);margin:.13em 0}.sub{color:var(--muted);max-width:52em}.pair{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:23px}.route{position:relative;padding:18px 0 0;border-top:2px solid #b69a70;display:flex;flex-direction:column;align-items:start}.route p{font-size:.97rem;color:#394f51;max-width:34em;margin:11px 0 17px;flex:1}.route h3{font-size:clamp(1.64rem,2.55vw,2rem)}.route .links{font-size:.86rem;gap:1em}.route .links a:not(.start){display:inline-flex;align-items:center;min-height:40px}
#films{padding-top:30px}.film{padding:14px 0;display:grid;align-items:center;grid-template-columns:4.2rem auto 1.4rem;border-bottom:1px solid var(--border);text-decoration:none;font-size:.96rem;color:var(--ink)}.film:hover{background:#e4efe9}.film:after{color:var(--teal);justify-self:end}.time{color:var(--teal);font-variant-numeric:tabular-nums;font-weight:600}.filmgroup h3{font-size:1.69rem;padding-bottom:12px;border-bottom:2px solid #b69a70}
.details{color:var(--muted);font-size:.91rem;margin:1em 0 0}.controls{margin:23px 0 13px;display:grid;grid-template-columns:2.1fr 1fr .83fr 1fr;gap:12px}label{font-size:.82rem;font-weight:600;display:block}input,select{line-height:1.4;font-family:inherit;font-size:16px;font-weight:400;height:48px;background:white;color:var(--ink);padding:9px 11px;border:1px solid #9aaea9;border-radius:5px;width:100%;margin-top:6px}input::placeholder{color:#566c70;opacity:1}.row{font-size:.9rem;color:var(--muted)}.row button{font-size:.9rem;background:none;color:var(--teal);padding:5px 0;border:none;text-decoration:underline;text-underline-offset:3px}
#stores{margin:5px 0 0;padding:0;list-style:none;border-top:1px solid #a0b1ac}#stores li{padding:19px 0;display:grid;grid-template-columns:1fr 1.42fr auto;align-items:center;gap:18px;border-bottom:1px solid var(--border)}#stores h3{font-size:1.47rem;margin:0 0 6px;line-height:1.16;overflow-wrap:anywhere}.meta{font-size:.83rem;color:var(--muted)}.tag{color:var(--gold);font-size:.69rem;letter-spacing:.11em;text-transform:uppercase;font-weight:690;display:block;margin-bottom:3px}.note{font-size:.915rem;line-height:1.43;color:#294346}.evidence{display:flex;flex-wrap:wrap;gap:.9em;margin-top:6px;font-size:.84rem}.evidence a{padding:4px 0}.end{margin-top:20px;text-align:center}.end a{display:inline-block;padding:10px;font-size:.92rem}.end button{margin-right:8px}.empty{padding:30px 0}footer{padding:22px 0 36px;color:var(--muted);font-size:.88rem}footer p{max-width:55em}footer p+p{margin-top:.75em}[hidden]{display:none!important}
@media(max-width:840px){.hero{grid-template-columns:1.2fr 1fr}.hero h1{font-size:2.98rem}.pair{gap:20px}.route .links{gap:8px 14px}.route .start{width:100%}.controls{grid-template-columns:2fr 1fr 1fr}.controls label:first-child{grid-column:1/-1}#stores li{grid-template-columns:1fr 1.2fr}#stores .start{grid-column:1;grid-row:2;justify-self:start}#stores .proof{grid-column:2;grid-row:1/span 2}}
@media(max-width:660px){.wrap{width:89%}nav{padding:14px 0;gap:12px}nav .links{width:100%;justify-content:space-between;gap:8px}.hero{grid-template-columns:1fr;padding:25px 0 7px;gap:8px}.hero h1{font-size:clamp(2.85rem,10vw,3.6rem)}.hero svg{max-width:425px;justify-self:center}.hero .actions{margin-top:19px;gap:14px}.hero .more{font-size:.85rem}.hero p,.sub{font-size:.94rem}.pair{grid-template-columns:1fr;gap:24px}section{padding:28px 0}.route .start{width:auto}.route .links{gap:6px 12px}.route .links a:not(.start){min-height:44px}.route p{margin-bottom:12px}.controls{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.controls label:nth-of-type(2){grid-column:1/-1}#stores li{display:flex;flex-direction:column;align-items:start;gap:10px}#stores .start{min-height:44px;padding:11px 14px}.evidence a{display:inline-flex;align-items:center;min-height:40px}.evidence{margin-top:3px}#stores h3{font-size:1.62rem}.row{gap:6px}#films .pair{gap:30px}.film{font-size:.94rem;grid-template-columns:3.6rem auto 1.3rem}.details{font-size:.87rem}}
@media print{header{background:white;color:#111}.hero p,.hero .k,h1 i,.hero .more{color:#222}.hero svg,nav,.controls,.end,.row,.start{display:none}.hero,.pair,#stores li{display:block}#stores li,.route,.filmgroup{break-inside:avoid}a{color:inherit}}
.clips{margin-top:.65em;font-size:.88rem;overflow-wrap:anywhere}.clips summary{color:var(--teal);font-weight:640;cursor:pointer}.clip{padding:.7em 0;border-bottom:1px solid #c7d4cf}.clip a{font-weight:600}.clip .meta{padding-top:.3em}.proof{min-width:0}
</style></head>
<body id="top">
<header><div class="wrap">
<nav aria-label="Guide"><span class="brand">After the Rain</span><span class="links"><a href="#routes">Walking routes</a><a href="#directory">Directory</a><a href="#films">YouTube tours</a></span></nav>
<div class="hero"><div><span class="k">Singapore &nbsp; / &nbsp; Marina Bay Sands</span>
<h1>Walking <br><i>The Shoppes</i></h1>
<p>Follow two passages beneath the bay, find a shop in the 3D tour and compare the view with photographs and walking videos.</p>
<div class="actions">${launch('canal','Start at B2 Canal')}<a href="#directory" class="more">Find a shop ↓</a></div></div>${skyline}</div>
</div></header>
<main class="wrap">
<section id="routes"><span class="k">01 &nbsp; / &nbsp; In the 3D tour</span>
<h2>Two walks under the bay</h2>
<p class="sub">Start at either pavilion and select <strong>Walk to mall</strong> for a guided walk to B2. Drag to look around or use <strong>WASD</strong> to take control. Once inside, open <strong>Store guide</strong>, pick a destination and choose <strong>Walk here</strong> to stay on foot.</p>
<div class="pair">
<article class="route"><h3>Apple Marina Bay Sands</h3>
<p>Enter from the boardwalk and turn left before the bench. Follow the glass rail and turn right twice to face the escalators. Walk down either lane, then follow the oak tables past the accessory walls into the mall.</p>
<div class="links">${launch('apple','Start at Apple')}${link(apple.url,'Apple photos')}${link('https://www.archigardener.com/2020/11/inside-apples-first-floating-store.html','Gallery views')}</div></article>
<article class="route"><h3>Louis Vuitton Island Maison</h3>
<p>Walk past the round display and turn right twice to descend the travelator. Turn right by the exhibits, then left into the bookshop. Keep straight for B2 or climb the timber spiral to the watch and jewellery salon.</p>
<div class="links">${launch('lv','Start at LV')}${link(lv.url,'Bookshop photos')}${link('https://eventscape.com/portfolio/louis-vuitton/','Pavilion views')}</div></article>
</div>
<p class="details">You can reverse both routes. The escalators and travelator are stationary walking surfaces. Each start link opens the 3D tour at your chosen location.</p>
</section>
<section id="directory">
<span class="k">02 &nbsp; / &nbsp; Store directory</span><h2>Find your next stop</h2>
<p class="sub">Of ${rows.length} listings, ${stats.photo} link to venue photos, including historical and exterior views. ${stats.product===1?'One listing has a product photo only. ':stats.product?stats.product+' listings have product photos only. ':''}${stats.directory===1?'One listing relies on directory information. ':stats.directory?stats.directory+' listings rely on directory information. ':''} ${stats.text?stats.text+' use published descriptions. ':''} Interiors and products are approximate. Use the 13 redesigned shops filter to see the new models. YouTube links cover ${rows.filter(s=>s.film||s.videos.length).length} businesses. Some clips show only a storefront or event. Notes labelled “Scene checked” describe frames reviewed in the player. Other video notes rely on creator titles, chapters and descriptions.</p>
<form class="controls" id="filters" role="search">
<label>Search<input id="q" type="search" placeholder="Shop, unit or design detail" autocomplete="off" aria-controls="stores"></label>
<label>Category<select id="category"><option value="">All categories</option>${[...new Set(rows.map(s=>s.category))].sort().map(s=>'<option>'+esc(s)+'</option>').join('')}</select></label>
<label>Level<select id="floor"><option value="">All levels</option><option value="02">L2</option><option value="01">L1</option><option>B1</option><option>B2</option><option>B2M</option><option value="outside">Waterfront</option></select></label>
<label>Reference<select id="type"><option value="">All sources</option><option value="photo">Shop photo</option><option value="product">Product only</option><option value="film">YouTube references</option><option value="thirteen">13 redesigned shops</option>${stats.directory?'<option value="directory">Directory only</option>':''}</select></label>
</form>
<div class="row"><span id="counter" aria-live="polite"></span><button type="reset" form="filters">Reset filters</button></div>
<noscript>Enable JavaScript to browse the local directory. The walking routes, video chapters and official directory links are available without it.</noscript>
<ul id="stores"></ul><p class="empty" hidden>No matching shops. Try another name or reset the filters.</p>
<div class="end"><button type="button" id="more" hidden>Show more</button><a href="#directory">Back to filters ↑</a></div>
</section>
<section id="films"><span class="k">03 &nbsp; / &nbsp; YouTube chapters</span>
<h2>See the real walk</h2>
<p class="sub">Select a time to open the original video at that moment. Look for changes in reflections, materials and light as the camera moves between shops.</p>
<div class="pair">
<article class="filmgroup"><h3>Inside The Shoppes</h3>
${tour(day,[[407,'B1 · Gucci, Prada, parapets and the curved ceiling'],[748,'Rasapura Masters food court'],[1010,'White bridges over red-brown reflective floors'],[1320,'Zara storefront'],[1513,'Gentle Monster and Moncler']])}
</article>
<article class="filmgroup"><h3>Evening on the waterfront</h3>
${tour(dusk,[[278,'Timber decking at the waterfront'],[1161,'Food court at night'],[1742,'Dior’s illuminated façade']])}
</article></div>
<p class="details">More pavilion tours on YouTube &nbsp; ${link('https://www.youtube.com/watch?v=fUai5u0MSIM','Apple pavilion')} &nbsp; ${link('https://www.youtube.com/watch?v=t4VWvGGOeec','Louis Vuitton · Frame Walker')}</p>
</section>
</main>
<footer class="wrap"><p><strong>How to read this guide.</strong> A photo may show just the façade or one display. The LV model draws on its opening design. The 3D tour compresses distances and uses sample merchandise. Gallery photo numbers can change as publishers reorder images. Shop locations, layouts and stock can change. Check the ${link('https://www.marinabaysands.com/shopping/store-directory.html','official MBS directory')} before an in-person visit.</p>
<p>The listings and search work offline. The 3D tour, photo pages and videos need internet access. Photos and videos remain on their publishers’ sites.</p>
<p>Independent visitor guide &nbsp; · &nbsp; After the Rain ${version} &nbsp; · &nbsp; <a href="#top">Back to top ↑</a></p></footer>
<script>
'use strict';
const catalog=${JSON.stringify(rows).replaceAll('<','\\u003c')};
const site=${JSON.stringify(site)};
const select=s=>document.querySelector(s),stores=select('#stores'),filters=select('#filters'),more=select('#more');
const fold=s=>s.normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9%]+/g,' ').trim();
const kinds={photo:'Shop photo',product:'Product only',text:'Description only',directory:'Directory only'};
for(const d of catalog){
 const alias=d.name==='Louis Vuitton Island Maison'?'LV':d.name==='Apple Marina Bay Sands'?'Apple MBS':'';
 d.subject=fold([d.name,d.unit,alias].join(' '));
 d.search=fold([d.subject,d.category,d.note,d.outside?'waterfront':''].join(' '))
}
function el(parent,tag,text,css){
 const e=document.createElement(tag);
 if(text)e.textContent=text;
 if(css)e.className=css;
 parent.appendChild(e);
 return e
}
function link(parent,url,label,css){
 const a=el(parent,'a',label,css);
 a.href=url;a.target='_blank';a.rel='noopener noreferrer';
 return a
}
function clock(url){
 const n=parseInt(new URL(url).searchParams.get('t'),10);
 return isFinite(n)?' · '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):''
}
function display(s){
 const li=el(stores,'li'),head=el(li,'div'),proof=el(li,'div','','proof');
 el(head,'h3',s.name);
 el(head,'div',s.unit+'   ·   '+s.category+(s.outside?'   ·   Waterfront':''),'meta');
 el(proof,'span',kinds[s.kind]+(s.direct?'  ·  Individual model':''),'tag');
 el(proof,'div',s.note||'Illustrative layout and displays based on the shop category.','note');
 const source=el(proof,'div','','evidence');
 if(s.photo){
   const host=new URL(s.photo).hostname.replace(/^www\\./,'');
   const names={'visitbayfront.com':'Visit Bayfront','theasylum.com.sg':'The Asylum','indesignlive.com':'Indesign','thehourglass.com':'The Hour Glass','apple.com':'Apple','wallpaper.com':'Wallpaper*'};
   link(source,s.photo,(names[host]||host)+(s.photo===s.mark?(s.form==='parent'?' · Parent brand':s.form==='frontage'?' · Store sign':' · Logo'):''));
 }
 if(s.mark&&s.mark!==s.photo)link(source,s.mark,s.form==='parent'?'Parent brand':s.form==='frontage'?'Store sign':'Logo source');
 if(s.angles?.other)link(source,s.angles.other,s.angles.label||'More photos');
 if(s.angles?.photos)el(proof,'div','Visit Bayfront gallery · Photo '+s.angles.photos.join(' and '),'meta');
 if(s.film)link(source,s.film,'Walking tour'+clock(s.film));
 if(s.videos.length){
   const d=el(proof,'details',null,'clips');
   el(d,'summary','YouTube references ('+s.videos.length+')');
   for(const v of s.videos){
     const row=el(d,'div',null,'clip');
     link(row,v.url,v.by+clock(v.url)+' ↗');
     el(row,'div',(v.viewed?'Scene checked · ':'')+v.note,'meta')
   }
 }
 if(s.photo!==s.url)link(source,s.url,s.url.includes('store-directory')?'MBS directory':'MBS page');
 for(const a of source.children)a.setAttribute('aria-label',a.textContent+' for '+s.name);
 link(li,site+encodeURIComponent(s.start||s.name),'Start here','start').setAttribute('aria-label','Start the 3D tour at '+s.name)
}
let filtered=[],visible=0;
function next(count=12){
 const stop=Math.min(filtered.length,visible+count);
 while(visible<stop)display(filtered[visible++]);
 const left=filtered.length-visible;
 more.hidden=left===0;
 more.textContent='Show '+Math.min(left,24)+' more';
 select('#counter').textContent=visible+' of '+filtered.length+' '+(filtered.length===1?'listing':'listings');
 select('.empty').hidden=filtered.length>0
}
function refresh(){
 const terms=fold(select('#q').value).split(' '),floor=select('#floor').value,type=select('#type').value,category=select('#category').value;
 filtered=catalog.filter(s=>(!category||s.category===category)&&(!floor||floor==='outside'&&s.outside||s.unit.includes('#'+floor+'-'))&&(!type||type===s.kind||type==='film'&&(s.film||s.videos.length)||type==='thirteen'&&s.collection==='thirteen')&&terms.every(t=>s.search.includes(t)));
 const byName=s=>terms.every(t=>s.subject.split(' ').includes(t))?2:Number(terms.every(t=>s.subject.includes(t)));
 if(terms[0])filtered.sort((a,b)=>Number(byName(b))-Number(byName(a)));
 stores.replaceChildren();visible=0;next()
}
filters.addEventListener('input',refresh);
filters.addEventListener('reset',()=>setTimeout(refresh,0));
filters.addEventListener('submit',e=>{e.preventDefault();refresh()});
more.addEventListener('click',()=>{
 const first=visible;next(24);
 const heading=stores.children[first]?.querySelector('h3');
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'})}
});
addEventListener('beforeprint',()=>next(filtered.length));
refresh()
</script>
</body></html>`;
writeFileSync('dist/site/walks.html',html);
console.log('Walk guide',stats,{clips:rows.filter(s=>s.film||s.videos.length).length,bytes:Buffer.byteLength(html)});
