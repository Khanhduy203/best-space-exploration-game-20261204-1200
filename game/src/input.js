import { initAudio } from './audio.js';
export function bindInput(canvas,state,actions){
  const keys=new Set();
  addEventListener('keydown',e=>{ initAudio(); const k=e.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
    if(!e.repeat) actions.onKey(k);
    keys.add(k===' '?' ':k); });
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  addEventListener('blur',()=>keys.clear());
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{ initAudio(); drag={x:e.clientX,y:e.clientY};
    actions.onClick(e.clientX,e.clientY); });
  canvas.addEventListener('pointermove',e=>{ if(drag) actions.onDrag(e.clientX,e.clientY); });
  addEventListener('pointerup',()=>{ drag=null; actions.onDragEnd(); });
  return keys;
}
