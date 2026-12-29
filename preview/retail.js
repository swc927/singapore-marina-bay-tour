import {createRetailLobby} from './retaillobby.js';
import * as T from 'three';
import {createRetailApple} from './retailapple.js';
import {createRetailLV} from './retaillv.js';
import {retailPlan,createGallery} from './gallery.js';
import list from './retailguide.json' with {type:'json'};

const plan=retailPlan(list);
export const routes={lobby:'Hotel lobby',gallery:'Mall entrance',waterfront:'Bayfront promenade',arcade:'L1 · The Shoppes',galleria:'B1 · Galleria',canal:'B2 · Canal',apple:'Apple Marina Bay Sands',lv:'Louis Vuitton'};
const V=(...a)=>new T.Vector3(...a);
const destinations=new Map([['Apple Marina Bay Sands','apple'],['Louis Vuitton Island Maison','lv'],...[...plan.keys()].map(n=>[n,n])]);
export const isRetail=key=>Object.hasOwn(routes,key)||plan.has(key);
export function retailDistrict(scene,loaded){
 const zones={},restore=new Map();
 let section,zone,local,world;
 function exit(){
   if(zone)zone.group.visible=false;
   for(const [o,v] of restore)o.visible=v;
   restore.clear();zone=null
 }
 const localPoint=v=>local(v.clone()),worldPoint=v=>world(v.clone());
 return {
  get active(){return !!zone},
  get destination(){return section},
  enter(visitor,key){
    exit();
    section=key;
    const dome=key==='apple',island=key==='lv',lobby=key==='lobby';
    const name=dome||island||lobby?key:'gallery';
    if(!zones[name]){
      const z=lobby?createRetailLobby():dome?createRetailApple():island?createRetailLV():createGallery(plan);
      const g=z.group;
      scene.add(g);
      // Only the pavilion scenes are in direct registration. The stacked
      // cutaway sits above terrain so the basement cannot flood with bay water.
      if(lobby){g.position.set(21.87,1.76,157.28);g.rotation.y=-.592}
      else if(dome){g.position.set(-270.295,4.5,74.041);g.rotation.y=Math.atan2(-.837,.548)}
      else if(island){g.position.set(-158.476,6.21,-125.945);g.rotation.y=2.66}
      else {g.position.set(-165,16.9,12);g.rotation.y=-.604}
      g.updateMatrixWorld(true);zones[name]=z
    }
    zone=zones[name];zone.group.visible=true;
    function hide(o){if(o&&!restore.has(o)){restore.set(o,o.visible);o.visible=false}}
    if(dome)hide(loaded['Apple-Marina-Bay-Sands']);
    if(island)hide(loaded['North-Crystal-Pavilion']);
    if(lobby){
      hide(loaded['Marina-Bay-Sands']);
      scene.traverse(o=>{if(o.userData.hotelBackdrop||o.name==='Marina Bay Sands podium')hide(o)})
    }
    if(!dome&&!island&&!lobby){
      hide(loaded.Shoppes);
      scene.traverse(o=>{if(/^Shoppes_|^Marina Bay Sands podium/.test(o.name))hide(o)})
    }
    const inv=zone.group.matrixWorld.clone().invert(),fwd=zone.group.matrixWorld.clone();
    local=p=>p.applyMatrix4(inv);world=p=>p.applyMatrix4(fwd);
    const {position,yaw}=zone.entrance?zone.entrance(key):{position:zone.spawn,yaw:zone.yaw};
    visitor.place(worldPoint(position),yaw+zone.group.rotation.y,false,lobby?.04:dome?.055:island?.025:key==='canal'?.025:.007);
    visitor.switchView()
  },
  exit,
  move(foot,delta){
    foot.copy(worldPoint(zone.move(localPoint(foot),localPoint(foot.clone().add(delta)))));
    return true
  },
  camera(a,b){return b.copy(worldPoint(zone.camera(localPoint(a),localPoint(b))))},
  update(dt,foot,night){zone.update(dt,localPoint(foot),night)},
  name(foot){return zone.label(localPoint(foot))},
  link(foot){
    const q=localPoint(foot);
    if(zone.nearLift?.(q))return {label:'Guest floor',destination:'room'};
    if(zone.nearExit?.(q)&&section==='lobby')return {label:'The Shoppes',destination:'gallery'};
    if(zone.nearMall?.(q))return {label:'B2 · Canal',destination:'canal'};
    if(zone.nearExit?.(q))return {label:'Waterfront',destination:'waterfront'};
    if(zone.entrance){
      if(q.x<0&&q.z>15)return {label:'Apple',destination:'apple'};
      if(q.x<0&&q.z< -15)return {label:'Louis Vuitton',destination:'lv'};
      if(q.x< -10&&Math.abs(q.z)<3)return {label:'The Shoppes',destination:'gallery'};
      if(q.y< -7&&q.x<5)return {label:q.z>0?'Apple':'Louis Vuitton',destination:q.z>0?'apple':'lv'};
      if(q.x>8.5&&q.x<12&&Math.abs(q.z)<2.5&&q.y>-.2)return {label:'Hotel lobby',destination:'lobby'}
    }
    return null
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

export function shoppingGuide(open,stop){
 const $=k=>document.getElementById(k),dialog=$('directory'),field=$('retailSearch'),area=$('retailList');
 const create=(el,text)=>{const item=document.createElement(el);item.textContent=text;return item};
 function go(key){dialog.close();open(key)}
 function link(text,url){
   const a=create('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 for(const [k,v] of Object.entries(routes)){
   const action=create('button',v);
   action.dataset.visit=k;action.onclick=()=>go(k);$('retailRoutes').append(action)
 }
 function populate(){
   const sought=field.value.trim().toLowerCase(),filter=$('retailFilter').value;
   const visible=list.filter(r=>(!sought||(r.name+' '+r.unit+' '+r.category).toLowerCase().includes(sought))&&
     (filter==='all'||filter==='walk'&&destinations.has(r.name)||filter==='outside'&&r.outside||r.unit.includes('#'+filter+'-')));
   $('shopsCount').textContent=visible.length+' of '+list.length+' listings';
   area.replaceChildren();
   for(const r of visible){
     const row=document.createElement('div'),title=document.createElement('div');
     title.append(create('strong',r.name),create('small',r.unit+' · '+r.category+(r.outside?' · Waterfront':'')));
     row.append(title);
     if(destinations.has(r.name)){
       const button=create('button','Walk in');button.onclick=()=>go(destinations.get(r.name));row.append(button)
     }
     row.append(link(r.url.includes('store-directory')?'Directory ↗':'MBS ↗',r.url));area.append(row)
   }
   if(!visible.length)area.append(create('p','No matches. Try a different name, floor or unit.'));
   area.scrollTop=0
 }
 field.oninput=populate;$('retailFilter').onchange=populate;
 $('retail').onclick=()=>{stop();populate();dialog.showModal()};
 $('resetSearch').onclick=()=>{field.value='';$('retailFilter').value='all';populate();field.focus()}
}
