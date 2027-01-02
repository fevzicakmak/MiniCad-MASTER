// Section coordinates in centimetres, relative to the selected axis node.
function sectionDelta(points){
 if(!polygonWorldValid(points))throw Error('Kesit kapanmalı. Çakışan veya kesişen kenarları düzeltin.');
 if(hitDistance([0,0],points)>1e-6)throw Error('Aks düğümü kesitin içinde veya kenarında kalmalı.');
 const p=signedArea(points)<0?points.slice().reverse():points;
 const [x,y,X,Y]=bounds2(p),w=X-x,h=Y-y;
 if(w>10000||h>10000)throw Error('Kesit boyutu sınırı aşıldı.');
 return {w,h,grabX:Math.max(0,-x),grabY:Math.max(0,-y),cutProfile:p.map(([u,v])=>[(u-x)/w,(v-y)/h])};
}
function editColumnProfile(e){
 const key=JSON.stringify(M),floor=fi,origin=pt(e.a);
 const initial=rect({...e,rot:0}).map(p=>sub2(p,origin));
 let points=clone(initial),idx=0,dragging=null,box;
 mgr.hidden=false;mgr.scrollTop=0;mgr.classList.remove('engMode');mgr.replaceChildren();managerMode='axisTrim';
 const root=make('section',undefined,mgr);
 root.style.cssText='display:grid;gap:8px;min-width:0;padding:6px';
 make('h2',e.name+' · Çokgen kolon',root);
 const tools=make('div',undefined,root);tools.style.cssText='display:flex;gap:5px;flex-wrap:wrap';
 const canvas=make('canvas',undefined,root);canvas.width=640;canvas.height=424;
 canvas.style.cssText='display:block;width:100%;background:#10212e;touch-action:none;border-radius:9px';
 const g=canvas.getContext('2d');
 const radians=(e.rot||0)*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
 const plan=([u,v])=>[u*cos-v*sin,u*sin+v*cos];
 const fromPlan=([u,v])=>[u*cos+v*sin,-u*sin+v*cos];
 const axesHere=floorAxes(M,F()).filter(a=>Math.abs(a.nx*origin[0]+a.ny*origin[1]-a.d)<1e-6)
  .map(a=>({...a,title:a.k==='o'?'E'+(a.i+1):a.k==='x'?axname(a.i):String(a.i+1)}));
 const distanceTo=(a,p)=>a.nx*p[0]+a.ny*p[1];
 const projectTo=(a,p)=>{const d=distanceTo(a,p);return [p[0]-a.nx*d,p[1]-a.ny*d]};
 let snap=true;
 const axisBar=make('div',undefined,root);axisBar.style.cssText=tools.style.cssText;
 const toggle=make('button','Yakalama açık',axisBar);toggle.setAttribute('aria-pressed','true');
 toggle.onclick=()=>{snap=!snap;toggle.textContent=snap?'Yakalama açık':'Yakalama kapalı';toggle.setAttribute('aria-pressed',String(snap))};
 for(const a of axesHere){
  const btn=make('button',a.title,axisBar);btn.dataset.profileAxis=a.title;
  btn.style.color=a.k==='o'?'#d5baff':'#95dafa';
  btn.onclick=()=>{points[idx]=fromPlan(projectTo(a,plan(points[idx])));refresh()};
 }
 function drawAxes(){
  const [u,v]=position([0,0]),placed=[];
  g.save();g.font='bold 22px sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(const a of axesHere){
   const dx=a.ny,dy=-a.nx,at=t=>[u+dx*t,v+dy*t];
   const on=Math.abs(distanceTo(a,plan(points[idx])))<1e-6;
   const color=on?'#73ffd1':a.k==='o'?'#d5baff':'#95dafa';
   g.beginPath();g.moveTo(...at(-900));g.lineTo(...at(900));
   g.setLineDash([13,8]);g.lineWidth=on?3:2;g.strokeStyle=color;g.stroke();g.setLineDash([]);
   const reach=(x,d,max)=>Math.abs(d)<1e-9?Infinity:((d>0?max:0)-x)/d;
   const tips=[1,-1].map(sign=>at(sign*Math.min(reach(u-34,sign*dx,572),reach(v-24,sign*dy,376))));
   const free=q=>[...placed,...points.map(position)].every(p=>Math.hypot(...sub2(p,q))>47);
   const q=tips.find(free)||tips[0];placed.push(q);
   g.fillStyle='#10212e';g.fillRect(q[0]-29,q[1]-16,58,32);g.fillStyle=color;g.fillText(a.title,...q);
  }
  g.restore();
 }
 const info=make('small','Sarı artı bağlı düğümdür. Köşeyi sürükleyin veya seçili köşeyi aksa oturtmak için aks adına dokunun.',root);
 const row=make('div',undefined,root);row.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px';
 function field(title,tag){
  const l=make('label',title,row),input=make(tag,undefined,l);
  input.style.cssText='width:100%;min-width:0;min-height:38px;font-size:16px;box-sizing:border-box';
  if(tag==='input'){input.type='number';input.step='any'}
  return input;
 }
 const select=field('Köşe','select'),x=field('X (cm)','input'),y=field('Y (cm)','input');
 const controls=make('div',undefined,root);controls.style.cssText=tools.style.cssText;
 const stat=make('div',undefined,root);stat.setAttribute('role','status');
 make('small','Düğümden itibaren planda +X sağa, +Y aşağıya. Kolonun dönüş açısı korunur. Çokgen kolonlarda statik analiz kilitlidir.',root);
 const actions=make('div',undefined,root);actions.style.cssText=tools.style.cssText;
 const save=make('button','Kesiti uygula',actions);
 make('button','Vazgeç',actions).onclick=()=>mgr.hidden=true;
 function reset(p){points=p;idx=0;refresh()}
 const w=e.w,h=e.h,a=e.anchor??4,gx=e.grabX??(a%3*w/2),gy=e.grabY??(Math.floor(a/3)*h/2);
 const presets={'Dikdörtgen':[[0,0],[1,0],[1,1],[0,1]],'L':[[0,0],[1,0],[1,.5],[.5,.5],[.5,1],[0,1]],'T':[[0,0],[1,0],[1,.4],[.7,.4],[.7,1],[.3,1],[.3,.4],[0,.4]],'Altıgen':[[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5]]};
 for(const [name,p] of Object.entries(presets))make('button',name,tools).onclick=()=>reset(p.map(([u,v])=>[w*u-gx,h*v-gy]));
 make('button','Sıfırla',tools).onclick=()=>reset(clone(initial));
 const mid=i=>points[i].map((v,j)=>(v+points[(i+1)%points.length][j])/2);
 function add(i){points.splice(i+1,0,mid(i));idx=i+1;refresh()}
 make('button','+ Köşe ekle',controls).onclick=()=>add(idx);
 const del=make('button','Köşeyi sil',controls);
 del.onclick=()=>{if(points.length<=3)return;points.splice(idx,1);idx%=points.length;refresh()};
 select.onchange=()=>{idx=+select.value;refresh()};
 function position(point){const p=plan(point);return [320+(p[0]-box.cx)*box.k,212+(p[1]-box.cy)*box.k]}
 function refresh(sync=true){
  if(!dragging){
   const [l,t,r,b]=bounds2([...points.map(plan),[0,0]]);
   box={cx:(l+r)/2,cy:(t+b)/2,k:Math.min(464/Math.max(1,r-l),280/Math.max(1,b-t))};
  }
  if(sync){
   select.replaceChildren(...points.map((_,i)=>new Option(String(i+1),String(i))));
   select.value=idx;const q=plan(points[idx]);x.value=+q[0].toFixed(5);y.value=+q[1].toFixed(5);
  }
  del.disabled=points.length<=3;
  try{
   sectionDelta(points);
   stat.textContent=points.length+' köşe · '+Math.abs(signedArea(points)).toFixed(1)+' cm² · Sonraki kenar '+Math.hypot(...sub2(points[idx],points[(idx+1)%points.length])).toFixed(2)+' cm';
   save.disabled=false;
  }catch(err){stat.textContent=err.message;save.disabled=true}
  g.clearRect(0,0,640,424);g.beginPath();
  points.map(position).forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();
  g.fillStyle='#375c74';g.fill();g.strokeStyle=save.disabled?'#ff9780':'#6df6ce';g.lineWidth=4;g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.font='bold 23px sans-serif';
  function mark(p,color,text,r){
   g.beginPath();g.arc(...p,r,0,2*Math.PI);g.fillStyle=color;g.fill();g.fillStyle='#10212e';g.fillText(text,...p);
  }
  drawAxes();
  points.forEach((_,i)=>mark(position(mid(i)),'#a6c8dc','+',15));
  points.forEach((p,i)=>mark(position(p),i===idx?'#5af2bd':'#e4f2ff',String(i+1),20));
  const [u,v]=position([0,0]);g.beginPath();g.moveTo(u-26,v);g.lineTo(u+26,v);g.moveTo(u,v-26);g.lineTo(u,v+26);g.strokeStyle='#ffbf4d';g.lineWidth=3;g.stroke();
 }
 x.oninput=y.oninput=()=>{
  if(!Number.isFinite(x.valueAsNumber)||!Number.isFinite(y.valueAsNumber)){stat.textContent='X ve Y değerlerini girin.';save.disabled=true;return}
  points[idx]=fromPlan([x.valueAsNumber,y.valueAsNumber]);refresh(false);
 };
 function local(ev){const r=canvas.getBoundingClientRect();return [(ev.clientX-r.left)*640/r.width,(ev.clientY-r.top)*424/r.height]}
 canvas.onpointerdown=ev=>{
  if(dragging)return;
  const p=local(ev),dist=q=>Math.hypot(...sub2(position(q),p));
  const hits=points.flatMap((q,i)=>[{i,d:dist(q)},{i,d:dist(mid(i)),add:true}]).sort((a,b)=>a.d-b.d);
  if(hits[0].d>36)return;
  if(hits[0].add)return add(hits[0].i);
  idx=hits[0].i;dragging={id:ev.pointerId,p,start:points[idx]};canvas.setPointerCapture(ev.pointerId);refresh();
 };
 canvas.onpointermove=ev=>{
  if(dragging?.id!==ev.pointerId)return;
  const diff=sub2(local(ev),dragging.p);
  let q=plan(dragging.start).map((v,j)=>Math.round((v+diff[j]/box.k)*10)/10);
  if(snap){
   let best=10*640/(canvas.getBoundingClientRect().width*box.k),target=null;
   if(Math.hypot(...q)<best)q=[0,0];
   else{
    for(const a of axesHere){
     const d=Math.abs(distanceTo(a,q));if(d<best){best=d;target=a}
    }
    if(target)q=projectTo(target,q);
   }
  }
  points[idx]=fromPlan(q);refresh();
 };
 canvas.onpointerup=canvas.onpointercancel=ev=>{
  if(dragging?.id!==ev.pointerId)return;
  if(ev.type==='pointercancel')points[idx]=dragging.start;
  dragging=null;refresh();
 };
 save.onclick=()=>{
  if(fi!==floor||JSON.stringify(M)!==key){stat.textContent='Model değişti. Kesiti yeniden açın.';return}
  try{
   const delta=sectionDelta(points),target=F().e.find(q=>q.id===e.id);
   if(delta.cutProfile.length===4&&delta.cutProfile.every(p=>p.every(v=>v===0||v===1)))delete delta.cutProfile;
   if(!change(()=>{delete target.cutProfile;Object.assign(target,delta)})){stat.textContent=$('status').textContent;return}
   mgr.hidden=true;setup();render();msg(e.name+' · '+points.length+' köşeli kesit kaydedildi. Bağlantıları kontrol edin.');
  }catch(err){stat.textContent=err.message}
 };
 refresh();
}
