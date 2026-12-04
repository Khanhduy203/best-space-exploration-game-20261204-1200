import { WORLD, COLORS, mulberry, clamp } from './config.js';
export function drawStarfield(ctx,state,cam,W,H){
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#05081c'); g.addColorStop(.6,'#0a1030'); g.addColorStop(1,'#120b2e');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(const n of state.world.neb){ const x=n.x-cam.x*.55,y=n.y-cam.y*.55; if(x<-n.r||y<-n.r||x>W+n.r||y>H+n.r)continue;
    const rg=ctx.createRadialGradient(x,y,0,x,y,n.r); rg.addColorStop(0,`hsla(${n.hue},85%,62%,.20)`); rg.addColorStop(1,'transparent');
    ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(x,y,n.r,0,7); ctx.fill(); }
  for(const s of state.world.stars){ const x=((s.x-cam.x*s.layer)%W+W)%W, y=((s.y-cam.y*s.layer)%H+H)%H;
    const tw=.55+.45*Math.sin(state.time*2+s.tw); ctx.fillStyle=`rgba(230,240,255,${.35+.6*tw*s.layer})`;
    ctx.fillRect(x,y,s.s,s.s); }
  // world border
  ctx.strokeStyle='rgba(103,232,249,.35)'; ctx.setLineDash([10,8]); ctx.lineWidth=2;
  ctx.strokeRect(-cam.x,-cam.y,WORLD.w,WORLD.h); ctx.setLineDash([]);
}
export function drawPlanet(ctx,site,cam,time){
  const x=site.x-cam.x,y=site.y-cam.y,r=site.r; if(x<-220||y<-220||x>1500||y>950)return;
  const glow=ctx.createRadialGradient(x,y,r*.6,x,y,r*2.1);
  glow.addColorStop(0,site.kind?site.kind.base+'55':'rgba(255,209,102,.35)'); glow.addColorStop(1,'transparent');
  ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(x,y,r*2.1,0,7); ctx.fill();
  if(site.ring){ ctx.save(); ctx.translate(x,y); ctx.rotate(-.35); ctx.strokeStyle='rgba(255,230,180,.75)'; ctx.lineWidth=r*.16;
    ctx.beginPath(); ctx.ellipse(0,0,r*1.75,r*.48,0,0,7); ctx.stroke(); ctx.restore(); }
  const g=ctx.createRadialGradient(x-r*.4,y-r*.45,r*.1,x,y,r);
  g.addColorStop(0,site.kind.band); g.addColorStop(.55,site.kind.base); g.addColorStop(1,'#0b1026');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.clip();
  const rnd=mulberry(site.id.charCodeAt(1)*97+13);
  ctx.globalAlpha=.28; ctx.fillStyle=site.kind.band;
  for(let i=0;i<5;i++){ const yy=y-r+ (i+.5)*(2*r/5)+Math.sin(time*.3+i)*3; ctx.fillRect(x-r,yy,r*2,r*.16); }
  ctx.globalAlpha=.35; ctx.fillStyle='#ffffff';
  for(let i=0;i<7;i++){ ctx.beginPath(); ctx.ellipse(x+(rnd()-.5)*r*1.4,y+(rnd()-.5)*r*1.4,r*(.12+rnd()*.2),r*.07,rnd(),0,7); ctx.fill(); }
  ctx.globalAlpha=1; ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke();
  label(ctx,site,x,y+r+22);
}
function label(ctx,site,x,y){
  ctx.font='600 15px system-ui,sans-serif'; ctx.textAlign='center';
  ctx.fillStyle=site.found?'#ffffff':'rgba(200,215,255,.75)';
  ctx.fillText(site.found?site.name:'? uncharted',x,y);
  if(site.found){ ctx.font='12px system-ui'; ctx.fillStyle=COLORS.gold; ctx.fillText('✓ charted',x,y+16); }
}
export function drawStation(ctx,site,cam,time,home=false){
  const x=site.x-cam.x,y=site.y-cam.y; if(x<-160||y<-160||x>1450||y>900)return;
  ctx.save(); ctx.translate(x,y); ctx.rotate(Math.sin(time*.25)*.12);
  ctx.strokeStyle=home?COLORS.gold:COLORS.cyan; ctx.lineWidth=5;
  ctx.beginPath(); ctx.arc(0,0,34,0,7); ctx.stroke();
  ctx.lineWidth=3; for(let i=0;i<4;i++){ const a=i*Math.PI/2+time*.15;
    ctx.beginPath(); ctx.moveTo(Math.cos(a)*14,Math.sin(a)*14); ctx.lineTo(Math.cos(a)*48,Math.sin(a)*48); ctx.stroke();
    ctx.fillStyle=i%2?COLORS.gold:'#fff'; ctx.beginPath(); ctx.arc(Math.cos(a)*52,Math.sin(a)*52,5,0,7); ctx.fill(); }
  ctx.fillStyle='#dbeafe'; ctx.beginPath(); ctx.arc(0,0,15,0,7); ctx.fill();
  ctx.fillStyle='#1e3a8a'; ctx.beginPath(); ctx.arc(0,0,8,0,7); ctx.fill(); ctx.restore();
  label(ctx,site,x,y+72);
}
export function drawAnomaly(ctx,site,cam,time){
  const x=site.x-cam.x,y=site.y-cam.y; if(x<-140||y<-140||x>1420||y>880)return;
  if(site.type==='derelict'){ ctx.save(); ctx.translate(x,y); ctx.rotate(.7+Math.sin(time*.4)*.05);
    ctx.fillStyle='#5b6478'; ctx.beginPath(); ctx.moveTo(-42,0); ctx.lineTo(10,-14); ctx.lineTo(44,4); ctx.lineTo(6,16); ctx.lineTo(-30,12); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#2c3242'; ctx.fillRect(-8,-22,26,10); ctx.fillStyle=COLORS.red;
    if(Math.sin(time*4)>0){ctx.beginPath();ctx.arc(28,2,4,0,7);ctx.fill();} ctx.restore(); }
  else { for(let i=0;i<3;i++){ ctx.strokeStyle=`hsla(${275+i*25},90%,72%,${.8-i*.2})`; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(x,y,16+i*13+Math.sin(time*2+i)*4,time*(.6+i*.3),time*(.6+i*.3)+4.2); ctx.stroke(); }
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x,y,6,0,7); ctx.fill(); }
  label(ctx,site,x,y+58);
}
export function drawAsteroids(ctx,state,cam){
  for(const r of state.world.rocks){ const x=r.x-cam.x,y=r.y-cam.y; if(x<-70||y<-70||x>1350||y>800)continue;
    ctx.save(); ctx.translate(x,y); ctx.rotate(r.rot+state.time*r.spin);
    ctx.fillStyle='#6b7280'; ctx.strokeStyle='#9ca3af'; ctx.lineWidth=1.5; ctx.beginPath();
    for(let i=0;i<r.verts;i++){ const a=i/r.verts*6.283, rr=r.r*(.84+.16*Math.sin(r.seed+i*2.7));
      const px=Math.cos(a)*rr,py=Math.sin(a)*rr; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
export function drawShip(ctx,state,cam){
  const s=state.ship,x=s.x-cam.x,y=s.y-cam.y;
  for(const q of (state.trail||[])){ const a=Math.max(0,q.life/q.max);
    ctx.fillStyle=q.warm?`rgba(255,${150+Math.round(70*a)},70,${.55*a})`:`rgba(103,232,249,${.4*a})`;
    ctx.beginPath(); ctx.arc(q.x-cam.x,q.y-cam.y,q.r*(1.6-a*.6),0,7); ctx.fill(); }
  if(state.course){ ctx.strokeStyle='rgba(255,209,102,.8)'; ctx.setLineDash([6,7]); ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(state.course.x-cam.x,state.course.y-cam.y); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle=COLORS.gold; ctx.beginPath(); ctx.arc(state.course.x-cam.x,state.course.y-cam.y,12+Math.sin(state.time*5)*3,0,7); ctx.stroke(); }
  ctx.save(); ctx.translate(x,y); ctx.rotate(s.angle);
  ctx.scale(1.2,1.2);
  const halo=ctx.createRadialGradient(0,0,4,0,0,44);
  halo.addColorStop(0,'rgba(125,211,252,.38)'); halo.addColorStop(1,'rgba(125,211,252,0)');
  ctx.fillStyle=halo; ctx.beginPath(); ctx.arc(0,0,44,0,7); ctx.fill();
  if(s.thrust){ const fl=26+Math.random()*16*(s.thrust>1?1.7:1);
    const fg=ctx.createLinearGradient(-14,0,-14-fl,0); fg.addColorStop(0,'#fff7cc'); fg.addColorStop(.4,'#ffb347'); fg.addColorStop(1,'transparent');
    ctx.fillStyle=fg; ctx.beginPath(); ctx.moveTo(-13,-6); ctx.lineTo(-14-fl,0); ctx.lineTo(-13,6); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle='#e8eefc'; ctx.strokeStyle='#7dd3fc'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(26,0); ctx.lineTo(6,-9); ctx.lineTo(-16,-20); ctx.lineTo(-11,-6); ctx.lineTo(-16,0); ctx.lineTo(-11,6); ctx.lineTo(-16,20); ctx.lineTo(6,9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#2563eb'; ctx.beginPath(); ctx.ellipse(9,0,9,5.5,0,0,7); ctx.fill();
  ctx.fillStyle=COLORS.gold; ctx.fillRect(-13,-3,7,6); ctx.restore();
  ctx.font='600 13px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText('VESPER-1',x,y+38);
}
export function drawPulses(ctx,state,cam){
  for(const p of state.pulses){ ctx.strokeStyle=`rgba(103,232,249,${Math.max(0,.85-p.t*.8)})`; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(p.x-cam.x,p.y-cam.y,p.r,0,7); ctx.stroke(); }
  for(const p of state.pulses){ const fade=Math.max(0,.6-p.t*.55);
    ctx.strokeStyle=`rgba(165,243,252,${fade})`; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(p.x-cam.x,p.y-cam.y,p.r*.68,0,7); ctx.stroke();
    ctx.strokeStyle=`rgba(255,209,102,${fade*.8})`;
    for(let i=0;i<4;i++){ const a=state.time*1.4+i*Math.PI/2, px=p.x-cam.x, py=p.y-cam.y;
      ctx.beginPath(); ctx.moveTo(px+Math.cos(a)*p.r*.92,py+Math.sin(a)*p.r*.92);
      ctx.lineTo(px+Math.cos(a)*p.r*1.06,py+Math.sin(a)*p.r*1.06); ctx.stroke(); } }
}
export { clamp };
