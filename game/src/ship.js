import { WORLD, clamp, dist } from './config.js';
import { discoverSite } from './world.js';
export function applyThrustAndDrift(state,keys,dt){
  const s=state.ship; let ax=0,ay=0;
  if(keys.has('a')||keys.has('arrowleft'))ax-=1; if(keys.has('d')||keys.has('arrowright'))ax+=1;
  if(keys.has('w')||keys.has('arrowup'))ay-=1; if(keys.has('s')||keys.has('arrowdown'))ay+=1;
  const boost=(keys.has('shift'))?1.9:1, thrusting=(ax||ay)&&s.fuel>0;
  if(thrusting){ const m=Math.hypot(ax,ay); s.vx+=ax/m*340*boost*dt; s.vy+=ay/m*340*boost*dt;
    s.fuel=Math.max(0,s.fuel-(boost>1?7.5:3.2)*dt); s.angle=Math.atan2(ay,ax); s.thrust=boost; }
  else s.thrust=0;
  if(keys.has('b')){ s.vx*=Math.pow(.08,dt); s.vy*=Math.pow(.08,dt); } // brake
  s.vx*=Math.pow(.55,dt); s.vy*=Math.pow(.55,dt);
  const sp=Math.hypot(s.vx,s.vy), max=430;
  if(sp>max){s.vx*=max/sp;s.vy*=max/sp;}
  s.x=clamp(s.x+s.vx*dt,40,WORLD.w-40); s.y=clamp(s.y+s.vy*dt,40,WORLD.h-40);
  if(sp>18&&!thrusting) s.angle=Math.atan2(s.vy,s.vx);
  return thrusting;
}
export function scanPulse(state){
  if(state.scanCooldown>0||state.mode!=='play') return [];
  state.scanCooldown=1.2; state.pulses.push({x:state.ship.x,y:state.ship.y,r:10,t:0});
  const found=[];
  for(const site of state.world.sites){ if(!site.found&&dist(state.ship,site)<560){ const e=discoverSite(state,site); if(e)found.push(e); } }
  if(found.length) state.toast='Charted: '+found.map(f=>f.name).join(', ');
  else state.toast='Scan echo: nothing new in range — fly closer to a world.';
  state.toastT=3.2; return found;
}
export function nearestDockable(state){
  let best=null,bd=1e9;
  for(const site of state.world.sites){ if(site.type==='home'||site.type==='station'||site.type==='planet'){ const d=dist(state.ship,site)-site.r; if(d<bd){bd=d;best=site;} } }
  return bd<150?best:null;
}
export function dockAt(state,site){
  state.docked=site; state.mode='dock';
  if(!site.found) discoverSite(state,site);
}
export function refuelAndRepair(state){
  const s=state.ship, needFuel=100-s.fuel, needHull=100-s.hull;
  const cost=Math.ceil(needFuel*.6+needHull*.8);
  if(cost===0){state.toast='Tanks full, hull sound.';state.toastT=2.5;return 0;}
  if(state.credits<cost){ const part=Math.floor(state.credits/.6); s.fuel=Math.min(100,s.fuel+part); state.credits=0;
    state.toast='Partial refuel — credits spent.'; state.toastT=3; return cost; }
  state.credits-=cost; s.fuel=100; s.hull=100; state.toast='Refuelled & repaired for '+cost+' credits.'; state.toastT=3; return cost;
}
