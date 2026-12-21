"""Active floor UI scope. Call before Worker script slicing in the review generator.

The two membership-only replacements may also be applied to the legacy worker
source, since persisted explicit axes and validation must agree with the UI.
All other replacements are display/interaction only; original gridBox is kept.
"""
def _one(source, old, new):
    if source.count(old) != 1:
        raise ValueError(f'Active floor anchor expected once ({source.count(old)}): {old[:130]}')
    return source.replace(old, new, 1)


def apply_floor_membership(source):
    source = _one(source,
        'f.axisKeys=clean([...f.axisKeys,...(m.outline||[]).flatMap(nodeAxisKeys),...f.e.flatMap(elementAxisKeys)])',
        'f.axisKeys=clean([...f.axisKeys,...f.e.flatMap(elementAxisKeys)])')
    source = _one(source,
        'return new Set([...(f?.axisKeys??all),...(m.outline||[]).flatMap(nodeAxisKeys),...(f?.e||[]).flatMap(elementAxisKeys)])',
        'return new Set([...(f?.axisKeys??m.baseAxisKeys??all),...(f?.e||[]).flatMap(elementAxisKeys)])')
    return source


ACTIVE_HELPERS = r'''// Active 2D view bounds are separate from the global 3D/analytical gridBox.
// Saved explicit axisKeys remain authoritative (legacy data may already contain
// common outline axes); only actual element references are automatically added.
function activeOutlineReference(){
 let outline=M.outline;if(!outline?.length)return null;
 let keys=floorAxisKeys(M,F());
 // The project outline is available as a reference while placing a radye,
 // but it never grants axis membership or snap targets to another floor.
 return outline.every(n=>nodeAxisKeys(n).every(k=>keys.has(k)))||(tool==='Temel'&&foundationMode==='radye')?outline:null;
}
function activeFloorBox(){
 let aa=floorAxes(),xs=aa.filter(a=>a.k==='x').map(a=>a.d),ys=aa.filter(a=>a.k==='y').map(a=>a.d),pts=[];
 const add=p=>{if(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))pts.push(p)};
 for(let e of F().e){for(let n of axisNodes(e))add(pt(n));try{for(let p of (e.type==='Döşeme'?slabReferencePolygon(e,M,F()):shape(e)))add(p)}catch(_){/* invalid geometry already reported by existing model checks */}}
 for(let n of activeOutlineReference()||[])add(pt(n));
 let x=[...xs,...pts.map(p=>p[0])],y=[...ys,...pts.map(p=>p[1])];
 if(!x.length)x=[0];if(!y.length)y=[0];
 let lo=[Math.min(...x),Math.min(...y)],hi=[Math.max(...x),Math.max(...y)],c=lo.map((v,i)=>(v+hi[i])/2),span=Math.max(100,hi[0]-lo[0],hi[1]-lo[1]);
 add(lo);add(hi);
 // Project oblique axes onto the local bounds; remote intersections of nearly
 // parallel lines must not make an otherwise local drawing vanish during fit.
 for(let a of aa.filter(a=>a.k==='o')){
  let d=a.d-a.nx*c[0]-a.ny*c[1];add([c[0]+a.nx*d,c[1]+a.ny*d]);
  for(let v of [lo[0],hi[0]])if(Math.abs(a.ny)>1e-8){let t=(a.d-a.nx*v)/a.ny;if(Math.abs(t-c[1])<=2*span+Math.abs(d))add([v,t])}
  for(let v of [lo[1],hi[1]])if(Math.abs(a.nx)>1e-8){let t=(a.d-a.ny*v)/a.nx;if(Math.abs(t-c[0])<=2*span+Math.abs(d))add([t,v])}
 }
 return [0,1].map(i=>[Math.min(...pts.map(p=>p[i]))-100,Math.max(...pts.map(p=>p[i]))+100]);
}
function nodeVisible(n,b=activeFloorBox()){
 let p=pt(n),keys=floorAxisKeys(M,F());
 if(!nodeAxisKeys(n).every(k=>keys.has(k))||!p.every((v,i)=>Number.isFinite(v)&&v>=b[i][0]-SEPS&&v<=b[i][1]+SEPS))return false;
 if(n[0]!=='ob'&&!outlineDraft&&activeOutlineReference()){
  let a=axisExtent('x',p[0],b),c=axisExtent('y',p[1],b);
  if(a&&c&&(p[1]<a[0]||p[1]>a[1]||p[0]<c[0]||p[0]>c[1]))return false;
 }
 return true;
}
function visibleFloorNodes(b=activeFloorBox()){return allNodes().filter(n=>nodeVisible(n,b))}
function visible2DElement(e){return view!=='plan'||!['Kiriş','Döşeme'].includes(e.type)}'''


def apply_active_floor_view(html):
    html = apply_floor_membership(html)
    html = _one(html,
        'function fit(){if(view===\'3d\')zoom3=1;let [[xmin,xmax],[ymin,ymax]]=gridBox();',
        'function fit(){if(view===\'3d\')zoom3=1;let [[xmin,xmax],[ymin,ymax]]=view===\'3d\'?gridBox():activeFloorBox();')
    html = _one(html,
        'function nodeVisible(n){let p=pt(n),b=gridBox();return p.every((v,i)=>v>=b[i][0]-SEPS&&v<=b[i][1]+SEPS)||F().e.some(e=>axisNodes(e).some(q=>same(q,n)))}',
        ACTIVE_HELPERS)
    # Existing outline clipping is retained, but only the active floor's
    # extents participate. No global axes or other floor elements in these bounds.
    start=html.index('function axisExtent(k,v){')
    end=html.index('function outlineClick(',start)
    old=html[start:end]
    new=r'''function axisExtent(k,v,box=activeFloorBox()){let outline=activeOutlineReference();if(!outline)return null;let p=outline.map(n=>pt(n)),i=k==='x'?0:1,j=1-i,h=[];if(box[0][0]+100<Math.min(...p.map(q=>q[0]))-SEPS||box[0][1]-100>Math.max(...p.map(q=>q[0]))+SEPS||box[1][0]+100<Math.min(...p.map(q=>q[1]))-SEPS||box[1][1]-100>Math.max(...p.map(q=>q[1]))+SEPS)return box[j];for(let a=0;a<p.length;a++){let q=p[a],r=p[(a+1)%p.length];if(v<Math.min(q[i],r[i])||v>Math.max(q[i],r[i]))continue;if(q[i]===r[i]){h.push(q[j],r[j]);continue}h.push(q[j]+(r[j]-q[j])*(v-q[i])/(r[i]-q[i]))}return h.length?[Math.min(...h)-100,Math.max(...h)+100]:box[j]}'''
    html=_one(html,old,new)
    start=html.index('function obliqueExtent(a){')
    end=html.index('function drawOblique()',start)
    html=_one(html,html[start:end],"function obliqueExtent(a,box=activeFloorBox()){return clipAxisToBox(a,box)}")
    html=_one(html,
        "function drawOblique(){for(let a of floorAxes().filter(a=>a.k==='o')){let p=obliqueExtent(a);",
        "function drawOblique(box=activeFloorBox()){for(let a of floorAxes().filter(a=>a.k==='o')){let p=obliqueExtent(a,box);")
    html=_one(html,
        "for(let n of allNodes().filter(n=>n[0]==='ob')){let p=xy(pt(n));if(!nodeVisible(n))continue;",
        "for(let n of visibleFloorNodes(box).filter(n=>n[0]==='ob')){let p=xy(pt(n));")
    # Replace only the pre-element axis drawing portion of render.
    start=html.index("if(view==='3d'){solidRender();return}M.x.forEach")
    end=html.index("if(tool==='Aks'&&axisDir==='o'",start)
    new=r'''if(view==='3d'){solidRender();return}let box=activeFloorBox(),localAxes=floorAxes(),outline=activeOutlineReference();
 for(let k of ['x','y']){
  let aa=localAxes.filter(q=>q.k===k),i=k==='x'?0:1,j=1-i;
  for(let [idx,ax] of aa.entries()){
   let ex=axisExtent(k,ax.d,box),lo=ex?ex[0]:box[j][0]+100,hi=ex?ex[1]:box[j][1]-100;
   let a=xy(k==='x'?[ax.d,lo]:[lo,ax.d]),b=xy(k==='x'?[ax.d,hi]:[hi,ax.d]);
   let selectedAxis=axisSel?.k===k&&axisSel.i===ax.i&&tool==='Aks';
   let from=k==='x'?[a[0],a[1]-(ex?0:25)]:[a[0]-(ex?0:25),a[1]],to=k==='x'?[b[0],b[1]+(ex?0:22)]:[b[0]+(ex?0:22),b[1]];
   line(from,to,selectedAxis?'#60ffd1':'#55758d',selectedAxis?2:1,[7,4]);
   label(k==='x'?axname(ax.i):String(ax.i+1),k==='x'?[a[0]-4,a[1]-30]:[a[0]-35,a[1]+4]);
   let prev=aa[idx-1];if(prev){let p=xy(k==='x'?[prev.d,lo]:[lo,prev.d]);label(String(ax.d-prev.d),k==='x'?[(a[0]+p[0])/2-10,a[1]-12]:[a[0]-32,(a[1]+p[1])/2])}
  }
 }
 drawOblique(box);'''
    html=_one(html,html[start:end],new)
    # Only active-floor reference outlines are visible; draw the single shared
    # reference once after the active element polygons so it remains legible.
    old="if(M.outline){let p=M.outline.map(n=>xy(pt(n)));p.forEach((q,i)=>line(q,p[(i+1)%p.length],'#f0c66d',2));}"
    if html.count(old)!=2:raise ValueError('Expected two duplicate outline strokes in render')
    html=html.replace(old,'',1)
    html=_one(html,old,"if(outline){let p=outline.map(n=>xy(pt(n)));p.forEach((q,i)=>line(q,p[(i+1)%p.length],'#f0c66d',2));}")
    html=_one(html,"if(view==='plan'&&['Kiriş','Döşeme'].includes(e.type))continue;","if(!visible2DElement(e))continue;")
    start=html.index('for(let i=0;i<M.x.length;i++)for(let j=0;j<M.y.length;j++){if(M.outline&&!outlineDraft)')
    end=html.index('drawSlabDraft();',start)
    html=_one(html,html[start:end],"for(let n of visibleFloorNodes(box).filter(n=>n[0]!=='ob')){let p=xy(pt(n));ctx.fillStyle=pending&&same(pending,n)?'#63ffbf':'#85b4c6';ctx.beginPath();ctx.arc(...p,pending&&same(pending,n)?5:2,0,Math.PI*2);ctx.fill()}")
    # Snap to exactly the same floor-scoped nodes that the drawing exposes.
    html=_one(html,'function drawBeamNodes(){for(const n of allNodes())','function drawBeamNodes(){for(const n of visibleFloorNodes())')
    html=_one(html,'function nearest(x,y){let best=null,d=22;for(let n of allNodes())','function nearest(x,y){let best=null,d=22;for(let n of visibleFloorNodes())')
    html=_one(html,'left=[base[0]+dx,base[1]+dy],best=null;for(let n of allNodes())','left=[base[0]+dx,base[1]+dy],best=null;for(let n of visibleFloorNodes())')
    html=_one(html,'let q=pt(o.b);b=allNodes().find(n=>','let q=pt(o.b);b=visibleFloorNodes().find(n=>')
    html=_one(html,'if(!matchesTool(e,tool,foundationMode))continue;let d=hitDistance','if(!visible2DElement(e)||!matchesTool(e,tool,foundationMode))continue;let d=hitDistance')
    html=_one(html,"let e=[...F().e].sort((a,b)=>(isRadye(a)?2:a.type==='Döşeme'?1:0)","let e=F().e.filter(visible2DElement).sort((a,b)=>(isRadye(a)?2:a.type==='Döşeme'?1:0)")
    # Reset stale gesture previews on floor change and fit the newly active
    # floor in 2D. Preserve explicit all-floor 3D camera behavior.
    html=_one(html,"$('floor').onchange=()=>{clearReviewFocus();fi=+$('floor').value;pending=null;selected=null;axisSel=null;outlineDraft=null;obDraft=null;setup()}","$('floor').onchange=()=>{clearReviewFocus();clearGesture();pointers.clear();fi=+$('floor').value;pending=null;selected=null;axisSel=null;outlineDraft=null;obDraft=null;setup();if(view!=='3d')fit()}")
    html=_one(html,"()=>{fi=i;selected=null;pending=null;axisSel=null;outlineDraft=null;obDraft=null;setup();manager(mode)}","()=>{clearGesture();pointers.clear();fi=i;selected=null;pending=null;axisSel=null;outlineDraft=null;obDraft=null;setup();if(view!=='3d')fit();manager(mode)}")
    html=_one(html,"b.onclick=()=>{view=b.dataset.view;slabDraft=[];pending=null;holeState=null;", "b.onclick=()=>{let previousView=view;view=b.dataset.view;slabDraft=[];pending=null;holeState=null;")
    html=_one(html,"document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===b));render()});function report()", "document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===b));if(previousView==='3d'&&view!=='3d')fit();else render()});function report()")
    return html
