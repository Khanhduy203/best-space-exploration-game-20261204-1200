import { WORLD, SHIP_START, PLANET_KINDS, mulberry } from './config.js';
const NAMES=['Aurelia','Boreas','Cygnus Minor','Dunewake','Erebos','Fable','Glimmer','Hollowmere','Ithaca','Juniper','Kestrel','Lumen','Morrow','Nacre','Ondine','Pale Fire','Quill','Rookery','Solace','Threnody'];
export function generatePlanetsAndStations(seed=20261204){
  const rnd=mulberry(seed), sites=[];
  const place=(minD)=>{ for(let i=0;i<300;i++){ const p={x:260+rnd()*(WORLD.w-520),y:240+rnd()*(WORLD.h-480)};
    if(Math.hypot(p.x-SHIP_START.x,p.y-SHIP_START.y)<420) continue;
    if(sites.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>minD)) return p; } return {x:1000+rnd()*3000,y:800+rnd()*2000}; };
  for(let i=0;i<14;i++){ const p=place(520), k=PLANET_KINDS[i%PLANET_KINDS.length];
    sites.push({id:'p'+i,type:'planet',name:NAMES[i],x:p.x,y:p.y,r:52+rnd()*46,kind:k,ring:i%4===1,found:false,reward:40+Math.round(rnd()*60),finding:k.finding}); }
  for(let i=0;i<4;i++){ const p=place(760);
    sites.push({id:'s'+i,type:'station',name:['Lantern Post','Wayfarer Dock','Cinder Relay','Harbour Nine'][i],x:p.x,y:p.y,r:34,found:false,reward:25,finding:'Fuel, repairs and hot tea for charters.'}); }
  for(let i=0;i<5;i++){ const p=place(460);
    sites.push({id:'a'+i,type:i%2?'derelict':'anomaly',name:(i%2?'Derelict ':'Anomaly ')+NAMES[14+i],x:p.x,y:p.y,r:26,found:false,reward:90+Math.round(rnd()*90),finding:i%2?'A silent hull; its log ends mid-song.':'Space folds here, gently, like cloth.'}); }
  sites.push({id:'home',type:'home',name:'Home Port Vesper',x:SHIP_START.x,y:SHIP_START.y,r:44,found:true,reward:0,finding:'Where every chart begins and ends.'});
  const rocks=[]; for(let i=0;i<130;i++) rocks.push({x:rnd()*WORLD.w,y:rnd()*WORLD.h,r:8+rnd()*30,rot:rnd()*6.28,spin:(rnd()-.5)*.4,verts:7+Math.floor(rnd()*4),seed:rnd()*10});
  const stars=[]; for(let i=0;i<900;i++) stars.push({x:rnd()*WORLD.w,y:rnd()*WORLD.h,s:rnd()*1.8+.4,layer:.25+rnd()*.65,tw:rnd()*6.28});
  const neb=[]; for(let i=0;i<16;i++) neb.push({x:rnd()*WORLD.w,y:rnd()*WORLD.h,r:260+rnd()*480,hue:[222,262,190,320][i%4]});
  return {sites,rocks,stars,neb};
}
export function discoverSite(state,site){
  if(site.found) return null; site.found=true;
  const credits=site.reward, samples=site.type==='planet'?1:(site.type==='anomaly'||site.type==='derelict'?2:0);
  state.credits+=credits; state.samples+=samples; state.charted++;
  const entry={name:site.name,type:site.type,finding:site.finding,reward:credits,samples};
  state.log.unshift(entry); return entry;
}
