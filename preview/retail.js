import {createRetailLobby} from './retaillobby.js';
import * as T from 'three';
import {createShoppes,followRoute} from './mallwalk.js';
import {retailPlan} from './gallery.js';
import {evidence} from './merchandise.js';
import marks from './lettering.json' with {type:'json'};
import films from './shopfilms.json' with {type:'json'};
import photos from './angles.json' with {type:'json'};
import profiles from './boutiques.json' with {type:'json'};
import list from './retailguide.json' with {type:'json'};

const plan=retailPlan(list);
const study=r=>evidence(r)??(r.name==='Apple Marina Bay Sands'?
 {kind:'photo',note:'Glass dome and the Avenue · Approximate displays',url:'https://www.apple.com/sg/retail/marinabaysands/'}:
 r.name==='Louis Vuitton Island Maison'?{kind:'photo',note:'Island Maison · Opening layout study',url:'https://www.wallpaper.com/fashion/louis-vuitton-island-singapore'}:null);
export const routes={lobby:'Hotel lobby',gallery:'Mall entrance',waterfront:'Bayfront promenade',arcade:'L1 · The Shoppes',galleria:'B1 · Galleria',canal:'B2 · Canal',mezzanine:'B2M',upper:'L2',apple:'Apple Marina Bay Sands',lv:'Louis Vuitton'};
const V=(...a)=>new T.Vector3(...a);
const destinations=new Map([['Apple Marina Bay Sands','apple'],['Louis Vuitton Island Maison','lv'],...[...plan.keys()].map(n=>[n,n])]);
export const isRetail=key=>Object.hasOwn(routes,key)||plan.has(key);
export const belowGrade=key=>[-5,-10].includes(plan.get(key)?.y);
export function retailDistrict(scene,loaded,water){
 const zones={},restore=new Map();
 let section,zone,local,world,sea;
 function exit(){
   if(sea){
     water.visible=sea.visible;water.position.y=sea.height;sea=null
   }
   if(zone)zone.group.visible=false;
   for(const [o,v] of restore)o.visible=v;
   restore.clear();zone=null
 }
 const localPoint=v=>local(v.clone()),worldPoint=v=>world(v.clone());
 return {
  get active(){return !!zone},
  get destination(){return section},
  syncBackdrop(){
    if(!zone||section==='lobby')return;
    scene.traverse(o=>{
      if((o===loaded['Apple-Marina-Bay-Sands']||/^Shoppes_|^Marina Bay Sands podium/.test(o.name))&&!restore.has(o)){
        restore.set(o,o.visible);o.visible=false
      }
    })
  },
  enter(visitor,key){
    exit();
    section=key;
    const lobby=key==='lobby';
    const name=lobby?key:'gallery';
    if(!zones[name]){
      const z=lobby?createRetailLobby():createShoppes(plan);
      const g=z.group;
      scene.add(g);
      // The connected district is a cutaway above the terrain. Its
      // basements must clear the city water plane and exterior paths.
      if(lobby){g.position.set(21.87,1.76,157.28);g.rotation.y=-.592}
      else {g.position.set(-165,16.9,12);g.rotation.y=-.604}
      g.updateMatrixWorld(true);zones[name]=z
    }
    zone=zones[name];zone.group.visible=true;
    function hide(o){if(o&&!restore.has(o)){restore.set(o,o.visible);o.visible=false}}
    if(lobby){
      hide(loaded['Marina-Bay-Sands']);
      scene.traverse(o=>{if(o.userData.hotelBackdrop||o.name==='Marina Bay Sands podium')hide(o)})
    }
    else{
      this.syncBackdrop();hide(loaded['North-Crystal-Pavilion']);
      if(water)sea={visible:water.visible,height:water.position.y};
      hide(loaded.Shoppes)
    }
    const inv=zone.group.matrixWorld.clone().invert(),fwd=zone.group.matrixWorld.clone();
    local=p=>p.applyMatrix4(inv);world=p=>p.applyMatrix4(fwd);
    const {position,yaw}=zone.entrance?zone.entrance(key):{position:zone.spawn,yaw:zone.yaw};
    visitor.place(worldPoint(position),yaw+zone.group.rotation.y,false,lobby?.04:key==='apple'?.055:plan.has(key)?.175:.013);
    visitor.switchView()
  },
  exit,
  move(foot,delta){
    foot.copy(worldPoint(zone.move(localPoint(foot),localPoint(foot.clone().add(delta)))));
    return true
  },
  camera(a,b){return b.copy(worldPoint(zone.camera(localPoint(a),localPoint(b))))},
  update(dt,foot,night,cam){
    const q=localPoint(foot);
    if(sea){
      // The bay belongs outside. As soon as the passage is enclosed,
      // skip the expensive sea mirror, including its nested floor passes.
      water.visible=sea.visible&&q.y> -1.1&&q.x<15;
      water.position.y=12.4
    }
    zone.update(dt,q,night,cam)
  },
  name(foot){return zone.label(localPoint(foot))},
  link(foot){
    const q=localPoint(foot);
    if(zone.nearLift?.(q))return {label:'Guest floor',destination:'room'};
    if(zone.nearExit?.(q)&&section==='lobby')return {label:'The Shoppes',destination:'gallery'};
    if(zone.entrance&&q.x>8.5&&q.x<12&&Math.abs(q.z)<2.5&&q.y>-.2)return {label:'Hotel lobby',destination:'lobby'};
    return null
  },
  next(foot){return zone.mainExit?.(localPoint(foot))},
  guide(foot,key){
    const points=zone.directions?.(localPoint(foot),key);
    return points&&followRoute(points.map(worldPoint))
  }
 }
}
export function onQuay(p){
 if(p.y<1||p.y>8.6)return null;
 if(p.distanceTo(V(9.2,1.8,179.6))<19)return {label:'Enter hotel lobby',destination:'lobby'};
 if(p.distanceTo(V(-284.1,4.5,83.1))<5.5)return {label:'Enter Apple',destination:'apple'};
 if(p.distanceTo(V(-149,5,-144))<22||p.distanceTo(V(-97,3,-122))<14)return {label:'Enter Louis Vuitton',destination:'lv'};
 if(p.distanceTo(V(-220,4,109))<18||p.distanceTo(V(-172,4,49))<20)return {label:'Enter The Shoppes',destination:'gallery'};
 return null
}

export function shoppingGuide(open,stop,walking,walk){
 const $=k=>document.getElementById(k),dialog=$('directory'),field=$('retailSearch'),area=$('retailList');
 const create=(el,text)=>{const item=document.createElement(el);item.textContent=text;return item};
 function go(key,start=false){
   dialog.close();
   if(!start&&walking()&&key!=='lobby')walk(key);else open(key)
 }
 function link(text,url){
   const a=create('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 for(const [k,v] of Object.entries(routes)){
   const action=create('button',v);
   action.dataset.visit=k;action.onclick=()=>go(k);$('retailRoutes').append(action)
 }
 function populate(){
   const sought=field.value.trim().toLowerCase(),filter=$('retailFilter').value;
   const visible=list.filter(r=>(!sought||(r.name+' '+r.unit+' '+r.category+(r.name==='Louis Vuitton Island Maison'?' LV':'')).toLowerCase().includes(sought))&&
     (filter==='all'||filter==='thirteen'&&profiles[r.name]?.collection==='thirteen'||
     filter==='film'&&(films[r.name]?.length||study(r)?.video)||study(r)?.kind===filter||filter==='outside'&&r.outside||r.unit.includes('#'+filter+'-')));
   $('shopsCount').textContent=visible.length+' of '+list.length+' listings';
   area.replaceChildren();
   for(const r of visible){
     const row=document.createElement('div'),title=document.createElement('div');
     title.append(create('strong',r.name),create('small',r.unit+' · '+r.category+(r.outside?' · Waterfront':'')));
     const ref=study(r);
     const detail=create('small',(ref&&ref.kind!=='photo'?'Illustrative model · ':'')+(ref?.note||'Illustrative layout and displays'));
     if(ref){
       detail.append(' ',link(({photo:'Photo',product:'Product',text:'Details'})[ref.kind]+' ↗',ref.url));
       if(ref.video)detail.append(' ',link('Tour ↗',ref.video))
     }
     const more=photos[r.name];
     if(more?.other)detail.append(' ',link((more.label||'More photos')+' ↗',more.other));
     if(more?.photos)detail.append(' · Gallery photo '+more.photos.join(', '));
     const clips=films[r.name];
     if(clips?.length){
       const panel=create('details','');
       panel.append(create('summary','YouTube ('+clips.length+')'));
       for(const v of clips){
         const line=create('div','');
         line.append(link(v.by+' ↗',v.url),' · '+(v.viewed?'Scene checked · ':'')+v.note);
         panel.append(line)
       }
       detail.append(panel)
     }
     const mark=marks[r.name];
     if(mark&&mark.source!==ref?.url)detail.append(' ',link(mark.type==='parent'?'Parent brand ↗':'Sign ↗',mark.source));
     title.append(detail);row.append(title);
     if(destinations.has(r.name)){
       const key=destinations.get(r.name);
       if(walking()){
         const button=create('button','Walk here');button.onclick=()=>go(key);row.append(button)
       }
       const start=create('button','Start here');start.className='restart';start.onclick=()=>go(key,true);row.append(start)
     }
     if(ref?.url!==r.url)row.append(link(r.url.includes('store-directory')?'Directory ↗':'MBS ↗',r.url));
     area.append(row)
   }
   if(!visible.length)area.append(create('p','No matches. Try a different name, floor or unit.'));
   area.scrollTop=0
 }
 field.oninput=populate;$('retailFilter').onchange=populate;
 $('retail').onclick=()=>{stop();$('tripNote').textContent=walking()?'Walk here follows the route on foot. Start here moves you to the door.':'Choose a starting point. You can walk to other shops from inside.';populate();dialog.showModal()};
 $('resetSearch').onclick=()=>{field.value='';$('retailFilter').value='all';populate();field.focus()}
}
