import { WORLD, SHIP_START, SITES_NEEDED, clamp, dist } from './config.js';
import { generatePlanetsAndStations, discoverSite } from './world.js';
import { applyThrustAndDrift, scanPulse, nearestDockable, dockAt, refuelAndRepair } from './ship.js';
import { drawStarfield, drawPlanet, drawStation, drawAnomaly, drawAsteroids, drawShip, drawPulses } from './render.js';
import { drawResourcePanel, drawDiscoveryLog, drawStarChart, drawControls, drawToast, drawDockPrompt, drawOverlay } from './hud.js';
import { bindInput } from './input.js';
import { sfx, toggleMute, initAudio } from './audio.js';

const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
let W=1280,H=720;
function resize(){ const d=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight;
  canvas.width=W*d; canvas.height=H*d; canvas.style.width=W+'px'; canvas.style.height=H+'px'; ctx.setTransform(d,0,0,d,0,0); }
addEventListener('resize',resize); resize();

function newState(){
  return { mode:'menu', time:0, elapsed:0, world:generatePlanetsAndStations(),
    ship:{x:SHIP_START.x+120,y:SHIP_START.y,vx:0,vy:0,angle:0,fuel:100,hull:100,thrust:0},
    credits:60, samples:0, charted:0, log:[], pulses:[], scanCooldown:0,
    toast:'', toastT:0, docked:null, course:null, loseReason:'', hurtCooldown:0, dragTarget:null };
}
let state=newState();
const cam={x:0,y:0};
function updateCamera(){ cam.x=clamp(state.ship.x-W/2,0,Math.max(0,WORLD.w-W));
  cam.y=clamp(state.ship.y-H/2,0,Math.max(0,WORLD.h-H)); }

function checkEnd(){
  const s=state.ship;
  if(s.hull<=0){ state.mode='lose'; state.loseReason='Hull breached among the asteroids.'; sfx.lose(); return; }
  if(s.fuel<=0&&Math.hypot(s.vx,s.vy)<14&&!nearestDockable(state)){
    state.mode='lose'; state.loseReason='Stranded: tanks dry, no station in reach.'; sfx.lose(); }
}
function tryDock(){
  const site=nearestDockable(state); if(!site)return;
  if(site.type==='home'&&state.charted>=SITES_NEEDED){ state.mode='win'; sfx.win(); return; }
  dockAt(state,site); sfx.dock();
}
const actions={
  onKey(k){
    if(k==='m'){ state.toast=toggleMute()?'Muted':'Sound on'; state.toastT=1.6; return; }
    if(state.mode==='menu'){ if(k==='enter'||k===' '){state.mode='play';sfx.click();} return; }
    if(k==='r'){ const keep=state.mode; state=newState(); state.mode='play'; return; }
    if(k==='p'||k==='escape'){ if(state.mode==='play')state.mode='pause'; else if(state.mode==='pause')state.mode='play'; return; }
    if(state.mode==='dock'){ if(k==='e'||k==='escape')state.mode='play';
      if(k==='f'&&(state.docked.type==='station'||state.docked.type==='home')){ refuelAndRepair(state); sfx.dock(); } return; }
    if(state.mode!=='play')return;
    if(k===' '){ const f=scanPulse(state); if(f.length)sfx.found(); else sfx.scan(); }
    if(k==='e')tryDock();
  },
  onClick(cx,cy){ initAudio();
    if(state.mode==='menu'){ state.mode='play'; sfx.click(); return; }
    if(state.mode==='win'||state.mode==='lose'){ state=newState(); state.mode='play'; return; }
    if(state.mode==='pause'){ state.mode='play'; return; }
    if(state.mode==='dock'){ // bottom half = undock, upper button zone = refuel
      if(cy>H/2+120)state.mode='play';
      else if(state.docked.type==='station'||state.docked.type==='home'){ refuelAndRepair(state); sfx.dock(); }
      return; }
    if(state.mode==='play'){ state.course={x:cx+cam.x,y:cy+cam.y}; state.dragTarget={x:cx+cam.x,y:cy+cam.y}; sfx.click(); }
  },
  onDrag(cx,cy){ if(state.mode==='play')state.dragTarget={x:cx+cam.x,y:cy+cam.y}; },
  onDragEnd(){ state.dragTarget=null; }
};
const keys=bindInput(canvas,state,actions);

function step(dt){
  state.time+=dt;
  if(state.toastT>0)state.toastT-=dt;
  if(state.scanCooldown>0)state.scanCooldown-=dt;
  state.pulses=state.pulses.filter(p=>{ p.t+=dt; p.r+=620*dt; return p.t<1.05; });
  if(!state.trail)state.trail=[];
  state.trail=state.trail.filter(q=>{ q.life-=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; return q.life>0; });
  if(state.mode==='play'&&(state.ship.thrust||Math.hypot(state.ship.vx,state.ship.vy)>55)){
    const sp=state.ship, bx=sp.x-Math.cos(sp.angle)*24, by=sp.y-Math.sin(sp.angle)*24;
    for(let i=0;i<2;i++) state.trail.push({x:bx+(Math.random()-.5)*7,y:by+(Math.random()-.5)*7,
      vx:-Math.cos(sp.angle)*70-sp.vx*.22,vy:-Math.sin(sp.angle)*70-sp.vy*.22,
      life:.85,max:.85,r:4.5+Math.random()*3,warm:i===0});
    if(state.trail.length>150)state.trail.splice(0,state.trail.length-150); }
  if(state.mode!=='play')return;
  state.elapsed+=dt;
  // touch / drag steering: thrust toward drag point
  if(state.dragTarget&&state.ship.fuel>0){ const dx=state.dragTarget.x-state.ship.x, dy=state.dragTarget.y-state.ship.y, d=Math.hypot(dx,dy);
    if(d>60){ state.ship.vx+=dx/d*300*dt; state.ship.vy+=dy/d*300*dt;
      state.ship.fuel=Math.max(0,state.ship.fuel-3.2*dt); state.ship.angle=Math.atan2(dy,dx); state.ship.thrust=1; } }
  applyThrustAndDrift(state,keys,dt);
  if(state.hurtCooldown>0)state.hurtCooldown-=dt;
  for(const r of state.world.rocks){ if(dist(state.ship,r)<r.r+16&&state.hurtCooldown<=0){
    const sp=Math.hypot(state.ship.vx,state.ship.vy);
    if(sp>70){ state.ship.hull=Math.max(0,state.ship.hull-Math.round(sp/14)); state.hurtCooldown=1;
      state.toast='Asteroid impact! Hull '+Math.round(state.ship.hull); state.toastT=2.4; sfx.hurt(); }
    state.ship.vx*=-.45; state.ship.vy*=-.45; } }
  // passive proximity charting for very close flybys
  for(const site of state.world.sites){ if(!site.found&&dist(state.ship,site)<site.r+70){
    const e=discoverSite(state,site); if(e){ state.toast='Charted '+site.name+'  +'+e.reward+' cr'; state.toastT=3; sfx.found(); } } }
  checkEnd();
}
function draw(){
  updateCamera();
  drawStarfield(ctx,state,cam,W,H);
  for(const s of state.world.sites){ if(s.type==='planet')drawPlanet(ctx,s,cam,state.time);
    else if(s.type==='station')drawStation(ctx,s,cam,state.time);
    else if(s.type==='home')drawStation(ctx,s,cam,state.time,true);
    else drawAnomaly(ctx,s,cam,state.time); }
  drawAsteroids(ctx,state,cam); drawPulses(ctx,state,cam); drawShip(ctx,state,cam);
  drawResourcePanel(ctx,state,W); drawDiscoveryLog(ctx,state,W,H);
  drawStarChart(ctx,state,W,H); drawControls(ctx,W,H);
  drawDockPrompt(ctx,state,nearestDockable(state),W,H);
  drawToast(ctx,state,W,H); drawOverlay(ctx,state,W,H);
}
let last=performance.now();
function frame(now){ const dt=Math.min(.05,(now-last)/1000); last=now; step(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);

// deterministic screenshot states + debug handle
const shot=new URLSearchParams(location.search).get('shot');
function placeNear(site,dx=210,dy=90){ state.ship.x=site.x+dx; state.ship.y=site.y+dy; state.ship.vx=60; state.ship.vy=-18; state.ship.angle=-.3; }
if(shot){
  const sites=state.world.sites, planets=sites.filter(s=>s.type==='planet'),
        stations=sites.filter(s=>s.type==='station'), home=sites.find(s=>s.type==='home');
  state.mode='play'; state.elapsed=754;
  if(shot==='cover'){ // mid-flight: ringed planet + station in frame, some log entries
    const ring=planets.find(p=>p.ring)||planets[0];
    [planets[0],planets[2],stations[0]].forEach(s=>discoverSite(state,s));
    stations[0].x=ring.x-560; stations[0].y=ring.y+230; // frame planet + station together
    placeNear(ring,-60,215); state.ship.thrust=1.9; state.ship.fuel=72; state.ship.hull=88; state.ship.angle=-.5;
    state.course={x:ring.x+40,y:ring.y-40}; state.pulses.push({x:state.ship.x,y:state.ship.y,r:240,t:.35});
    state.pulses.push({x:state.ship.x,y:state.ship.y,r:118,t:.06});
    state.trail=[]; for(let i=1;i<=17;i++){ const d=26+i*15, sway=Math.sin(i*1.7)*5;
      state.trail.push({x:state.ship.x-Math.cos(-.5)*d-Math.sin(-.5)*sway,
        y:state.ship.y-Math.sin(-.5)*d+Math.cos(-.5)*sway,vx:-38,vy:20,
        life:1.05-i*.04,max:1.05,r:4+i*.6,warm:i%2===1}); }
    state.toast='Charted '+planets[2].name+'  +'+planets[2].reward+' cr'; state.toastT=99;
  } else if(shot==='chart'){
    sites.filter(s=>s.type!=='home').slice(0,13).forEach(s=>discoverSite(state,s));
    placeNear(planets[5],260,140); state.ship.fuel=58; state.ship.hull=81;
    state.toast='Chart complete soon — '+state.charted+' sites logged'; state.toastT=99;
  } else if(shot==='dock'){
    [planets[1],planets[3],stations[1]].forEach(s=>discoverSite(state,s));
    const st=stations[0]; placeNear(st,90,40); state.ship.fuel=34; state.ship.hull=67;
    dockAt(state,st);
  } else if(shot==='end'){
    sites.filter(s=>s.type!=='home').slice(0,12).forEach(s=>discoverSite(state,s));
    placeNear(home,190,80); state.ship.fuel=41; state.ship.hull=76; state.mode='win';
  }
  draw();
}
window.__reach={ get state(){return state;}, scan:()=>scanPulse(state), dock:tryDock,
  refuel:()=>refuelAndRepair(state), restart:()=>{state=newState();state.mode='play';},
  winNow:()=>{ state.world.sites.filter(s=>!s.found).slice(0,SITES_NEEDED).forEach(s=>discoverSite(state,s));
    const home=state.world.sites.find(s=>s.type==='home'); state.ship.x=home.x+90; state.ship.y=home.y; tryDock(); },
  loseNow:()=>{ state.ship.hull=0; checkEnd(); } };
