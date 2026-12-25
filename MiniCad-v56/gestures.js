// Cancel a preview without committing an element or finishing a tap.
function cancelCanvasGesture(){
 if(!pointers.size&&!turnState&&!holeDrag&&!columnDrag&&!beamDrag&&!otherDrag)return;
 const ids=[...pointers.keys()];
 pointers.clear();
 if(holeDrag&&holeState)holeState.p=holeDrag.original;
 clearGesture();
 for(const id of ids)try{if(cv.hasPointerCapture(id))cv.releasePointerCapture(id)}catch{}
 render();
}
function interruptedPointer(ev){
 if(pointers.has(ev.pointerId))cancelCanvasGesture();
}
cv.addEventListener('lostpointercapture',interruptedPointer);
cv.addEventListener('pointercancel',interruptedPointer);
window.addEventListener('pointerup',ev=>{if(ev.target!==cv)interruptedPointer(ev)},true);
window.addEventListener('pointercancel',interruptedPointer,true);
window.addEventListener('blur',cancelCanvasGesture);
window.addEventListener('pagehide',cancelCanvasGesture);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCanvasGesture()});
document.addEventListener('touchend',ev=>{if(!ev.touches.length)cancelCanvasGesture()},{passive:true});
