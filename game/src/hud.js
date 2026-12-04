import { WORLD, COLORS, SITES_NEEDED, clamp } from './config.js';
function panel(ctx,x,y,w,h){ ctx.fillStyle=COLORS.panel; ctx.strokeStyle=COLORS.line; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.roundRect(x,y,w,h,14); ctx.fill(); ctx.stroke(); }
function bar(ctx,x,y,w,label,val,color){
  ctx.font='700 15px system-ui'; ctx.textAlign='left'; ctx.fillStyle='#fff'; ctx.fillText(label,x,y+4);
  ctx.fillStyle='rgba(255,255,255,.14)'; ctx.beginPath(); ctx.roundRect(x+62,y-10,w,16,8); ctx.fill();
  ctx.fillStyle=val<25?COLORS.red:color; ctx.beginPath(); ctx.roundRect(x+62,y-10,w*clamp(val,0,100)/100,16,8); ctx.fill();
  ctx.font='700 15px system-ui'; ctx.fillStyle='#fff'; ctx.fillText(Math.round(val)+'',x+70+w,y+4);
}
export function drawResourcePanel(ctx,state,W){
  panel(ctx,16,14,430,118);
  ctx.font='800 21px system-ui'; ctx.textAlign='left'; ctx.fillStyle=COLORS.gold;
  ctx.fillText('THE QUIET REACH',34,44);
  ctx.font='600 13px system-ui'; ctx.fillStyle=COLORS.dim; ctx.fillText('Star Cartographer · chart '+SITES_NEEDED+' sites, then return home',34,64);
  bar(ctx,34,88,190,'FUEL',state.ship.fuel,COLORS.cyan);
  bar(ctx,34,114,190,'HULL',state.ship.hull,COLORS.green);
  ctx.font='800 17px system-ui'; ctx.fillStyle='#fff';
  ctx.fillText('⬢ '+state.credits+' cr',330,92);
  ctx.fillText('◆ '+state.samples+' samples',330,118);
  // mission strip
  panel(ctx,462,14,440,52);
  ctx.textAlign='center'; ctx.font='800 17px system-ui'; ctx.fillStyle='#fff';
  const home=state.charted>=SITES_NEEDED;
  ctx.fillText(home?'★ CHART COMPLETE — return home (E)':'MISSION: chart '+state.charted+' / '+SITES_NEEDED+' sites · SPACE to scan',682,48);
}
export function drawDiscoveryLog(ctx,state,W,H){
  const x=W-356,y=82,w=340,h=330; panel(ctx,x,y,w,h);
  ctx.textAlign='left'; ctx.font='800 18px system-ui'; ctx.fillStyle=COLORS.gold; ctx.fillText('✦ DISCOVERY LOG',x+18,y+32);
  ctx.font='600 13px system-ui'; ctx.fillStyle=COLORS.dim; ctx.fillText('Charted '+state.charted+' / '+SITES_NEEDED+' needed · '+state.world.sites.length+' sites exist',x+18,y+54);
  let yy=y+86;
  if(!state.log.length){ ctx.font='15px system-ui'; ctx.fillStyle='#fff';
    ctx.fillText('No discoveries yet.',x+18,yy); ctx.fillStyle=COLORS.dim;
    ctx.fillText('Fly toward a glowing world,',x+18,yy+24); ctx.fillText('then press SPACE to scan it.',x+18,yy+46); }
  for(const e of state.log.slice(0,4)){
    ctx.font='800 16px system-ui'; ctx.fillStyle='#fff'; ctx.fillText('✓ '+e.name,x+18,yy);
    ctx.font='700 13px system-ui'; ctx.fillStyle=COLORS.cyan; ctx.fillText(e.type.toUpperCase(),x+210,yy);
    ctx.font='14px system-ui'; ctx.fillStyle=COLORS.dim;
    wrap(ctx,e.finding,x+18,yy+20,w-36,18,2);
    ctx.font='700 13px system-ui'; ctx.fillStyle=COLORS.green;
    ctx.fillText('+'+e.reward+' credits'+(e.samples?'  ·  +'+e.samples+' sample'+(e.samples>1?'s':''):''),x+18,yy+58);
    yy+=78; if(yy>y+h-30)break;
  }
}
function wrap(ctx,text,x,y,maxW,lh,maxLines){ const words=text.split(' '); let line='',n=0;
  for(const wd of words){ const t=line?line+' '+wd:wd; if(ctx.measureText(t).width>maxW&&line){ ctx.fillText(line,x,y+n*lh); line=wd; n++; if(n>=maxLines)return; } else line=t; }
  if(line&&n<maxLines)ctx.fillText(line,x,y+n*lh); }
export function drawStarChart(ctx,state,W,H){
  const w=300,h=214,x=W-w-16,y=H-h-16; panel(ctx,x,y,w,h);
  ctx.font='800 15px system-ui'; ctx.textAlign='left'; ctx.fillStyle=COLORS.gold; ctx.fillText('STAR CHART',x+14,y+24);
  const mx=x+14,my=y+36,mw=w-28,mh=h-52;
  ctx.fillStyle='rgba(20,32,72,.8)'; ctx.fillRect(mx,my,mw,mh);
  ctx.strokeStyle=COLORS.line; ctx.strokeRect(mx,my,mw,mh);
  for(const s of state.world.sites){ const px=mx+s.x/WORLD.w*mw, py=my+s.y/WORLD.h*mh;
    ctx.fillStyle=s.type==='home'?COLORS.gold:s.found?COLORS.green:'rgba(160,180,230,.55)';
    ctx.beginPath(); ctx.arc(px,py,s.type==='home'?5:s.found?4:2.6,0,7); ctx.fill();
    if(s.found&&s.type!=='home'){ctx.strokeStyle='rgba(123,241,168,.6)';ctx.beginPath();ctx.arc(px,py,7,0,7);ctx.stroke();} }
  const sx=mx+state.ship.x/WORLD.w*mw, sy=my+state.ship.y/WORLD.h*mh;
  ctx.fillStyle='#fff'; ctx.strokeStyle=COLORS.cyan; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(sx,sy,5+Math.sin(state.time*5)*1.5,0,7); ctx.fill(); ctx.stroke();
  ctx.font='600 11px system-ui'; ctx.fillStyle=COLORS.dim; ctx.fillText('● you  ● charted  ● uncharted  ● home',x+14,y+h-8);
}
export function drawControls(ctx,W,H){
  panel(ctx,16,H-96,470,80);
  ctx.font='700 14px system-ui'; ctx.textAlign='left'; ctx.fillStyle='#fff';
  ctx.fillText('WASD / arrows thrust · SHIFT boost · B brake',34,H-62);
  ctx.fillText('SPACE scan · E dock · Click course · P pause · R restart · M mute',34,H-34);
}
export function drawToast(ctx,state,W,H){
  if(state.toastT<=0||!state.toast)return;
  ctx.font='800 20px system-ui'; const w=ctx.measureText(state.toast).width+44;
  panel(ctx,W/2-w/2,H-150,w,48); ctx.textAlign='center'; ctx.fillStyle=COLORS.gold;
  ctx.fillText(state.toast,W/2,H-119);
}
export function drawDockPrompt(ctx,state,site,W,H){
  if(!site||state.mode!=='play')return;
  const txt='Press E to dock at '+site.name+(site.type==='station'||site.type==='home'?' — refuel & repair':'');
  ctx.font='800 19px system-ui'; const w=ctx.measureText(txt).width+44;
  panel(ctx,W/2-w/2,80,w,46); ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText(txt,W/2,110);
}
export function drawOverlay(ctx,state,W,H){
  if(state.mode==='play')return;
  ctx.fillStyle='rgba(3,6,20,.62)'; ctx.fillRect(0,0,W,H);
  const w=660,h=state.mode==='menu'?520:470,x=W/2-w/2,y=H/2-h/2; panel(ctx,x,y,w,h);
  ctx.textAlign='center';
  if(state.mode==='menu'){
    ctx.font='900 52px system-ui'; ctx.fillStyle=COLORS.gold; ctx.fillText('THE QUIET REACH',W/2,y+78);
    ctx.font='700 22px system-ui'; ctx.fillStyle=COLORS.cyan; ctx.fillText('— Star Cartographer —',W/2,y+114);
    ctx.font='18px system-ui'; ctx.fillStyle='#fff';
    ['You are the lone charter of the Vesper-1.','Chart '+SITES_NEEDED+' worlds, stations and anomalies,','gather samples, mind your fuel — then come home.'].forEach((l,i)=>ctx.fillText(l,W/2,y+162+i*30));
    ctx.font='700 17px system-ui'; ctx.fillStyle=COLORS.dim;
    ['WASD thrust · SHIFT boost · B brake · SPACE scan','E dock (refuel at stations) · Click sets a course','P pause · R restart · M mute · touch: drag to steer'].forEach((l,i)=>ctx.fillText(l,W/2,y+286+i*28));
    button(ctx,W/2-150,y+392,300,58,'▶  LAUNCH  (Enter)');
  } else if(state.mode==='pause'){
    ctx.font='900 44px system-ui'; ctx.fillStyle='#fff'; ctx.fillText('PAUSED',W/2,y+90);
    ctx.font='19px system-ui'; ctx.fillStyle=COLORS.dim;
    ctx.fillText('Charted '+state.charted+' / '+SITES_NEEDED+' · '+state.credits+' credits · '+state.samples+' samples',W/2,y+140);
    button(ctx,W/2-150,y+210,300,58,'▶  RESUME  (P)');
    ctx.font='16px system-ui'; ctx.fillStyle=COLORS.dim; ctx.fillText('R — restart voyage',W/2,y+320);
  } else if(state.mode==='dock'){
    const s=state.docked;
    ctx.font='900 38px system-ui'; ctx.fillStyle=COLORS.gold; ctx.fillText('⚓ '+s.name,W/2,y+72);
    ctx.font='700 17px system-ui'; ctx.fillStyle=COLORS.cyan; ctx.fillText(s.type.toUpperCase()+(s.found?' · ✓ charted':''),W/2,y+104);
    ctx.font='18px system-ui'; ctx.fillStyle='#fff'; wrapC(ctx,s.finding,W/2,y+146,600,26);
    ctx.font='800 20px system-ui';
    ctx.fillText('FUEL '+Math.round(state.ship.fuel)+' / 100      HULL '+Math.round(state.ship.hull)+' / 100',W/2,y+226);
    ctx.fillText('CREDITS '+state.credits+'      SAMPLES '+state.samples+'      CHARTED '+state.charted+' / '+SITES_NEEDED,W/2,y+262);
    if(s.type==='station'||s.type==='home') button(ctx,W/2-230,y+300,460,56,'⛽ REFUEL + REPAIR  (F)');
    else { ctx.font='17px system-ui'; ctx.fillStyle=COLORS.dim; ctx.fillText('No fuel here — stations refuel for credits.',W/2,y+330); }
    button(ctx,W/2-150,y+376,300,52,'↩ UNDOCK  (E)');
  } else { // win / lose
    const win=state.mode==='win';
    ctx.font='900 46px system-ui'; ctx.fillStyle=win?COLORS.green:COLORS.red;
    ctx.fillText(win?'★ MISSION COMPLETE':'✕ VOYAGE LOST',W/2,y+84);
    ctx.font='19px system-ui'; ctx.fillStyle='#fff';
    ctx.fillText(win?'The chart is whole, and Vesper-1 is home.':' '+(state.loseReason||'The Reach keeps its secrets.'),W/2,y+130);
    ctx.font='800 21px system-ui';
    const mins=Math.floor(state.elapsed/60), secs=Math.floor(state.elapsed%60);
    [['Sites charted',state.charted+' / '+state.world.sites.length],['Samples recovered',state.samples],
     ['Credits earned',state.credits],['Voyage time',mins+':'+String(secs).padStart(2,'0')],
     ['Fuel remaining',Math.round(state.ship.fuel)],['Hull remaining',Math.round(state.ship.hull)]]
     .forEach((r,i)=>{ ctx.textAlign='left'; ctx.fillStyle=COLORS.dim; ctx.fillText(r[0],W/2-210,y+190+i*36);
       ctx.textAlign='right'; ctx.fillStyle='#fff'; ctx.fillText(''+r[1],W/2+210,y+190+i*36); });
    ctx.textAlign='center'; button(ctx,W/2-170,y+402,340,54,'↻ NEW VOYAGE  (R)');
  }
}
function wrapC(ctx,text,cx,y,maxW,lh){ ctx.textAlign='center'; const words=text.split(' '); let line='',n=0;
  for(const wd of words){ const t=line?line+' '+wd:wd; if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,cx,y+n*lh);line=wd;n++;}else line=t; }
  if(line)ctx.fillText(line,cx,y+n*lh); }
function button(ctx,x,y,w,h,label){ ctx.fillStyle='#1d4ed8'; ctx.strokeStyle=COLORS.cyan; ctx.lineWidth=2;
  ctx.beginPath(); ctx.roundRect(x,y,w,h,14); ctx.fill(); ctx.stroke();
  ctx.font='800 20px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText(label,x+w/2,y+h/2+7); }
