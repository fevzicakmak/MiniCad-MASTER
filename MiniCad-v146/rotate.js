function columnAxisSnap(e,node,angle){
 const [x,y]=pt(node),outline=rect({...e,rot:0});
 let best=null,limit=5;
 for(const axis of floorAxes(M,F())){
  if(Math.abs(axis.nx*x+axis.ny*y-axis.d)>1e-6)continue;
  const direction=Math.atan2(-axis.nx,axis.ny)*180/Math.PI;
  outline.forEach(([px,py],i)=>{
   const [qx,qy]=outline[(i+1)%outline.length];
   const base=direction-Math.atan2(qy-py,qx-px)*180/Math.PI;
   const candidate=base+180*Math.round((angle-base)/180);
   const distance=Math.abs(candidate-angle);
   if(distance<=limit){best=candidate;limit=distance}
  });
 }
 return best;
}
let turnState=null;
function handleColumn(){
 if(view==='3d'||pending||!['Kolon','Seç'].includes(tool))return null;
 return F().e.find(e=>e.id===selected&&e.type==='Kolon'&&visible2DElement(e));
}
function columnHandles(e){
 const corners=rect({...e,cutProfile:null}).map(xy);
 const center=corners[0].map((v,i)=>(v+corners[2][i])/2);
 const r=(e.rot||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
 const w=Math.max(30,e.w*scale/2+12),h=Math.max(30,e.h*scale/2+12);
 return [{p:center,move:true},...[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y],i)=>({
  p:[center[0]+c*x-s*y,center[1]+s*x+c*y],corner:corners[i]
 }))];
}
function drawColumnHandles(){
 const e=handleColumn();if(!e)return;
 const handles=columnHandles(columnDrag?.id===e.id&&columnDrag.preview||e);
 ctx.save();ctx.setLineDash([]);
 for(const {p,corner} of handles)if(corner)line(corner,p,'#9dbace',1.5);
 for(const {p,move} of handles){
  ctx.save();ctx.translate(...p);ctx.beginPath();ctx.arc(0,0,move?15:13,0,Math.PI*2);
  ctx.fillStyle=move?'#08796e':'#184e84';ctx.fill();ctx.strokeStyle=move?'#81ffdd':'#b9e1ff';ctx.lineWidth=1.6;ctx.stroke();
  ctx.strokeStyle='white';ctx.lineWidth=2;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();
  if(move){
   for(let i=0;i<4;i++){ctx.moveTo(0,0);ctx.lineTo(0,-9);ctx.moveTo(-3,-6);ctx.lineTo(0,-9);ctx.lineTo(3,-6);ctx.rotate(Math.PI/2)}
  }else{
   ctx.arc(0,0,6,.45,Math.PI*2-.55);ctx.moveTo(1,-3);ctx.lineTo(5.5,-3);ctx.lineTo(5.5,-8);
  }
  ctx.stroke();ctx.restore();
 }
 ctx.restore();
}
function beginHandle(p){
 const e=handleColumn();if(!e)return false;
 const h=columnHandles(e).find(h=>Math.hypot(...sub2(p,h.p))<=20);
 if(!h)return false;
 const bar=$('status'),origin=xy(pt(e.a));
 turnState={e,start:p,origin,move:h.move,style:bar.style.cssText};
 bar.style.cssText+=';box-sizing:border-box;overflow:hidden;height:'+bar.getBoundingClientRect().height+'px';
 columnDrag={original:e,id:e.id,target:e.a,preview:e};
 return true;
}
function moveHandle(ev){
 const t=turnState,p=eventPoint(ev),e=t.e;
 pointers.set(ev.pointerId,p);
 const delta=sub2(p,t.start);
 if(!drag&&Math.hypot(...delta)<3)return;
 drag=true;
 if(t.move){
  const q=t.origin.map((x,i)=>x+delta[i]),n=nearest(...q);
  const blocked=n&&F().e.some(o=>o!==e&&o.type==='Kolon'&&Math.hypot(...sub2(pt(o.a),pt(n)))<1e-6);
  columnDrag.target=blocked?null:n;columnDrag.pointer=q;
  columnDrag.preview=columnDrag.target?{...e,a:n}:{...e,previewX:delta[0]/scale,previewY:delta[1]/scale};
  msg(blocked?'Düğüm dolu.':n?'Düğüme oturdu.':'Aks düğümüne yaklaştırın.');
 }else{
  const a=sub2(t.start,t.origin),b=sub2(p,t.origin);
  if(Math.hypot(...b)<5)return;
  const raw=(e.rot||0)+(Math.atan2(b[1],b[0])-Math.atan2(a[1],a[0]))*180/Math.PI;
  const snap=columnAxisSnap(e,e.a,raw);
  const angle=(((snap??Math.round(raw*10)/10)%360)+360)%360;
  columnDrag.preview={...e,rot:angle};
  msg(e.name+' · '+angle.toFixed(1)+'°'+(snap===null?'':' · Aksa hizalı'));
 }
 render();
}
function endHandle(ev){
 moveHandle(ev);
 const {e,move}=turnState,{preview,target}=columnDrag,apply=drag&&target&&handleColumn()===e;
 pointers.clear();clearGesture();
 if(!apply){render();msg(move?'Ortadan bir aks düğümüne taşıyın.':'Köşeyi sürükleyerek döndürün.');return}
 if(!change(()=>Object.assign(e,move?{a:target}:{rot:preview.rot})))return;
 rot=e.rot||0;setup();render();msg(e.name+' · '+rot.toFixed(1)+'° · '+(move?'Düğüme yerleştirildi.':'Döndürüldü.'));
}
const undoButton=$('undo');
let undoStart=null;
undoButton.addEventListener('touchstart',ev=>{
 undoStart=ev.touches.length===1?ev.touches[0]:null;
},{passive:true});
undoButton.addEventListener('touchcancel',()=>{undoStart=null});
undoButton.addEventListener('touchend',ev=>{
 const start=undoStart,end=ev.changedTouches[0];undoStart=null;
 if(!start||ev.touches.length||!ev.cancelable||start.identifier!==end.identifier||Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>10)return;
 ev.preventDefault();undoButton.click();
},{passive:false});
