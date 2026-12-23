// Screen-space CAD selection and area tags. Does not alter model, solver or quantities.
// All geometry used to paint is the same visible active-floor footprint.
const cadTagGeometry=(()=>{
 const eps=1e-7, cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
 const valid=p=>Array.isArray(p)&&p.length>=3&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite));
 const rect=(p,w,h)=>[p[0]-w/2,p[1]-h/2,p[0]+w/2,p[1]+h/2];
 const corners=r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];
 const overlaps=(a,b)=>a[0]<=b[2]+eps&&a[2]>=b[0]-eps&&a[1]<=b[3]+eps&&a[3]>=b[1]-eps;
 const within=(p,r)=>p[0]>=r[0]-eps&&p[0]<=r[2]+eps&&p[1]>=r[1]-eps&&p[1]<=r[3]+eps;
 const segHit=(a,b,c,d)=>{
   if(!overlaps(box([a,b]),box([c,d])))return false;
   let u=cross(a,b,c),v=cross(a,b,d),w=cross(c,d,a),t=cross(c,d,b);
   return (Math.abs(u)<eps||Math.abs(v)<eps||Math.sign(u)!==Math.sign(v))&&(Math.abs(w)<eps||Math.abs(t)<eps||Math.sign(w)!==Math.sign(t));
 };
 const inside=(p,poly)=>{
   let hit=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[j],b=poly[i];
    if(Math.abs(cross(a,b,p))<=eps&&within(p,box([a,b])))return true;
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;
   }return hit;
 };
 const intersectsEdges=(q,p)=>q.some((a,i)=>p.some((b,j)=>segHit(a,q[(i+1)%q.length],b,p[(j+1)%p.length])));
 const rectIn=(r,p)=>{let q=corners(r);return q.every(a=>inside(a,p))&&!intersectsEdges(q,p)};
 const rectHits=(r,p)=>{let q=corners(r);return q.some(a=>inside(a,p))||p.some(a=>within(a,r))||intersectsEdges(q,p)};
 function centroid(p){
  let a=0,x=0,y=0;for(let i=0;i<p.length;i++){let q=p[i],r=p[(i+1)%p.length],d=q[0]*r[1]-r[0]*q[1];a+=d;x+=(q[0]+r[0])*d;y+=(q[1]+r[1])*d}
  return Math.abs(a)>eps?[x/(3*a),y/(3*a)]:[(box(p)[0]+box(p)[2])/2,(box(p)[1]+box(p)[3])/2];
 }
 function place(p,holes,blockers,reserved,viewport,w,h){
  if(!valid(p)||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return null;
  let b=box(p),l=Math.max(viewport[0],b[0]),r=Math.min(viewport[2],b[2]),u=Math.max(viewport[1],b[1]),v=Math.min(viewport[3],b[3]);
  if(r-l<w||v-u<h)return null;
  const center=centroid(p),visibleCenter=[(l+r)/2,(u+v)/2];
  let candidates=[center,visibleCenter];
  // Deterministic bounded search across the visible footprint, nearest center first.
  for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)candidates.push([l+w/2+(r-l-w)*i/10,u+h/2+(v-u-h)*j/10]);
  candidates.sort((a,b)=>Math.hypot(a[0]-center[0],a[1]-center[1])-Math.hypot(b[0]-center[0],b[1]-center[1]));
  let obstacles=[...holes,...blockers].filter(q=>valid(q)&&overlaps(box(q),[l,u,r,v])).map(q=>({q,b:box(q)}));
  for(let c of candidates){
   let q=rect(c,w,h);
   if(!corners(q).every(a=>within(a,viewport))||reserved.some(k=>overlaps(k,q))||!rectIn(q,p))continue;
   if(obstacles.some(o=>overlaps(o.b,q)&&rectHits(q,o.q)))continue;
   return {center:c,rect:q};
  }
  return null;
 }
 return {valid,box,inside,centroid,place,rectIn,rectHits};
})();
function cadOpeningList(e){return Array.isArray(e.openings)?e.openings.filter(h=>h&&cadTagGeometry.valid(h.p)):[]}
function cadAreaTagText(e){
 const name=String(e.name??'').trim();
 if(isRadye(e))return [name,'Radye · h='+e.thickness+' cm'];
 return [name,'h='+e.h+' cm'+(e.extensionKind?' · '+e.extensionKind:'')];
}
function cadTagBox(text,point,font='11px system-ui'){
 ctx.save();ctx.font=font;let w=ctx.measureText(text).width;ctx.restore();
 return [point[0]-2,point[1]-11,point[0]+w+2,point[1]+3];
}
function cadPaintAreaTag(item,lines,found){
 let e=item.e,[x,y]=found.center,[l,t,r,b]=found.rect,active=e.id===selected;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=1;
 ctx.fillStyle=active?'#103f3d':'rgba(14,30,41,.92)';ctx.fillRect(l,t,r-l,b-t);
 ctx.strokeStyle=active?'#75ffdb':isRadye(e)?'#c5aa83':'#85adbd';ctx.strokeRect(l+.5,t+.5,r-l-1,b-t-1);
 ctx.font='600 12px system-ui';ctx.fillStyle=active?'#e4fff6':'#f0f4f6';
 ctx.fillText(lines[0],x,y-(lines.length===2?6:0));
 if(lines.length===2){ctx.strokeStyle=active?'#5fffd5':'#658899';ctx.beginPath();ctx.moveTo(l+5,y+1);ctx.lineTo(r-5,y+1);ctx.stroke();ctx.font='10px system-ui';ctx.fillStyle=active?'#d5fff2':'#c4d5dc';ctx.fillText(lines[1],x,y+8)}
 ctx.restore();
}
function cadDraw2DSelection(item){
 if(!item||!cadTagGeometry.valid(item.p))return;
 ctx.save();ctx.beginPath();ringPath(item.p);for(let h of item.holes)ringPath(h);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(item.invalid?[6,4]:[]);
 // Dark under-stroke is visible over both the light columns and plan background.
 ctx.strokeStyle='#10222e';ctx.lineWidth=6;ctx.stroke();
 ctx.strokeStyle='#75ffdb';ctx.lineWidth=3;ctx.stroke();
 ctx.restore();
}
function cadDraw2DLabels(items){
 let reserved=[],areas=items.filter(q=>q.area&&!q.invalid),solid=items.filter(q=>!q.area).map(q=>q.p);
 // Reserve the actual label extents of nearby solid members and opening tags.
 for(let item of items){
  let e=item.e;
  if(item.text&&item.label){
   let active=e.id===selected,pt=item.label;
   if(active){
    let [l,t,r,b]=cadTagBox(item.text,pt,'600 11px system-ui');
    ctx.save();ctx.fillStyle='#103f3d';ctx.fillRect(l,t,r-l,b-t);ctx.strokeStyle='#75ffdb';ctx.strokeRect(l,t,r-l,b-t);ctx.font='600 11px system-ui';ctx.fillStyle='#e4fff6';ctx.fillText(item.text,pt[0],pt[1]);ctx.restore();reserved.push([l,t,r,b]);
   }else{label(item.text,pt,item.invalid?'#ffbb70':'#bdd2df');reserved.push(cadTagBox(item.text,pt))}
  }
  if(e.type==='Döşeme'&&view==='form'){
   for(let h of cadOpeningList(e)){
    let b=cadTagGeometry.box(h.p.map(xy));
    reserved.push(cadTagBox(h.name+' · '+(areaOf(h.p)/10000).toFixed(2)+' m²',[b[0]+3,b[1]+12]));
   }
  }
 }
 // Selected area gets first choice; then slab tags before the radye tag.
 areas.sort((a,b)=>Number(b.e.id===selected)-Number(a.e.id===selected)||Number(isRadye(a.e))-Number(isRadye(b.e)));
 for(let item of areas){
  let full=cadAreaTagText(item.e);
  if(!full[0])continue;
  // No overlap with any opening, solid structural footprint, or previous label.
  // A name-only tag is used in compact eyes; if not even that fits, zoom in.
  const allHoles=items.flatMap(q=>q.holes);
  for(let lines of [full,[full[0]]]){
   ctx.save();ctx.font='600 12px system-ui';let w=ctx.measureText(lines[0]).width;if(lines.length===2){ctx.font='10px system-ui';w=Math.max(w,ctx.measureText(lines[1]).width)}ctx.restore();
   let found=cadTagGeometry.place(item.p,allHoles,solid,reserved,[3,3,W-3,H-3],Math.ceil(w)+14,lines.length===2?31:20);
   if(found){cadPaintAreaTag(item,lines,found);reserved.push(found.rect);break}
  }
 }
}
function cadPickVisible(x,y){
 if(view==='3d')return null;
 let p=[x,y],items=F().e.filter(visible2DElement);
 const tier=e=>isRadye(e)?2:e.type==='Döşeme'?1:0;
 // Last-drawn solid member wins exact coincident visible hits, before area.
 items=items.slice().reverse().sort((a,b)=>tier(a)-tier(b));
 let frame=typeof joinDrawingFrame==='function'?joinDrawingFrame(M,F()):null;
 for(let e of items){
  let poly=(e.type!=='Döşeme'&&frame&&typeof joinPlanShape==='function'?joinPlanShape(e,frame):shape(e)).map(xy);
  if(!cadTagGeometry.valid(poly)||!cadTagGeometry.inside(p,poly))continue;
  if(e.type==='Döşeme'&&cadOpeningList(e).some(h=>cadTagGeometry.inside(p,h.p.map(xy))))continue;
  return e;
 }
 return null;
}
function cadSelectVisible(x,y){
 let e=cadPickVisible(x,y);
 if(!e){selected=null;setup();msg('Eleman bulunamadı.');return null}
 tool=e.type;if(tool==='Temel')foundationMode=isRadye(e)?'radye':'tekil';
 selected=e.id;anchor=e.anchor??4;rot=e.rot??0;setup();return e;
}
function cadClearHiddenSelection(){
 if(!selected||F().e.some(e=>e.id===selected&&visible2DElement(e)))return false;
 selected=null;setup();return true;
}
