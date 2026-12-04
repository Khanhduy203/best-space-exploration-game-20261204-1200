let ctx=null, muted=false;
export function initAudio(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(ctx&&ctx.state==='suspended')ctx.resume(); }
export function toggleMute(){ muted=!muted; return muted; }
export function isMuted(){ return muted; }
function tone(f,d=.18,type='sine',g=.08,slide=0){ if(!ctx||muted)return; const o=ctx.createOscillator(),v=ctx.createGain();
  o.type=type;o.frequency.value=f; if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),ctx.currentTime+d);
  v.gain.setValueAtTime(g,ctx.currentTime); v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);
  o.connect(v).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+d); }
export const sfx={ scan:()=>{tone(880,.35,'sine',.07,660);}, found:()=>{tone(660,.2);setTimeout(()=>tone(990,.3),110);},
  dock:()=>tone(440,.25,'triangle',.09,220), hurt:()=>tone(140,.3,'sawtooth',.07,-70),
  win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.4,'triangle',.09),i*140));},
  lose:()=>tone(220,.8,'triangle',.09,-140), click:()=>tone(720,.07,'sine',.05) };
