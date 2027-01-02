from pathlib import Path
s=Path('original.html').read_text()
def edit(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
edit(" if(held.length)throw Error('v0.68c:", " if(cap214Enabled)rows.push(...cap214(k,x.d61));\n if(held.length)throw Error('v0.68c:")
edit("let t=orient(c,d,a),u=orient(d,c,b);if(Math.min(score(t),score(u))<=Math.min(score(tri[p.i]),score(tri[q.i]))+1e-7)continue;", """let t=orient(c,d,a),u=orient(d,c,b);
   // Both edge directions of an angle inherit endpoint rounding. Compare
   // old and new angles in degrees at the local coordinate resolution.
   const length=(i,j)=>Math.hypot(...sub2(pts[i],pts[j]));
   const shortest=Math.min(length(a,b),length(c,d),length(a,c),length(a,d),length(b,c),length(b,d));
   const resolution=Math.max(1e-7,4*Math.asin(Math.min(1,Math.SQRT2*MESH_EPS/shortest))*180/Math.PI);
   if(Math.min(score(t),score(u))<=Math.min(score(tri[p.i]),score(tri[q.i]))+resolution)continue;""")
# Record signed vertical contributions before and after explicit load records.
edit("const add=(c,nd,v)=>{v.forEach", """const sources168=new Map();
 const add=(c,nd,v,kind)=>{
  if(c==='G'||c==='Q'){
   if(!sources168.has(nd.element))sources168.set(nd.element,{id:nd.element,self:0,extra:0,point:0,line:0,surface:0,live:{point:0,line:0,surface:0}});
   const source=sources168.get(nd.element);
   if(c==='Q')source.live[kind]+=v[2];
   else if(kind){source.extra+=v[2];source[kind]+=v[2]}else source.self+=v[2];
  }
  v.forEach""")
edit("add(r.case,nd,[...q,...m])","add(r.case,nd,[...q,...m],r.kind)")
edit("add(r.case,x.nd[i],v)","add(r.case,x.nd[i],v,r.kind)")
edit("volumeM3,totalMassT,loadVectors:F", "volumeM3,totalMassT,sources168:[...sources168.values()],loadVectors:F")
# Keep the exact local and global matrices used in effective assembly for modal recovery.
edit('eff.push({dofs:a.dofs,Kglobal:b.Kglobal})',
     'eff.push({dofs:a.dofs,Kglobal:b.Kglobal});opts.capture117?.({...a,...b})')
# Only the torsion comparison worker can request the larger subspace.
edit('requested>16||requested>n)', 'requested>(d.compare99===true?32:16)||requested>n)')
edit('12000 DOF ve 16 mod.', '12000 DOF ve 16 mod (burulma karşılaştırmasında 32).')
edit("r.modes.length>16||r.modes.some((q,i)=>q.mode!==i+1", "r.modes.length>(d.compare99===true?32:16)||r.modes.some((q,i)=>q.mode!==i+1")
edit('const {floorIndex,start,end,dimensions,beamKind=',"const {wall=false,floorIndex,start,end,dimensions,beamKind=")
edit('columns=[],junctions=[]','columns=[],junctions=[],overhead=[]')
edit('columns.push({interval',"""if(wall){
     const signed=poly.map(p=>cross(u,sub(p,start)));
     if(Math.min(...signed)>=-EPS||Math.max(...signed)<=EPS)continue;
     covered.push(interval);interval.forEach(add);continue;
    }
    columns.push({interval""")
edit("if(h-f.h<=-d.h+EPS)","if(!wall&&h-f.h<=-d.h+EPS)")
edit("if(Math.abs(den)>PARALLEL){\n     const t=cross(q,vUnit)", """if(wall&&e.type==='Kiriş'&&d.wallHeight<f.h-e.h-EPS)continue;
    if(Math.abs(den)>PARALLEL){
     const t=cross(q,vUnit)""")
edit("covered.push([lo,hi]);add(lo);add(hi);","""if(wall){
       need(f.h>e.h&&d.wallHeight<=f.h+EPS,'Kiriş alt kotunu ve perde yüksekliğini kontrol edin.');
       const g=e.beamGrip??e.w/2;
       const side=dot(u,vUnit)>0?g:e.w-g;
       need(Math.min(side,beamGrip)+Math.min(e.w-side,d.w-beamGrip)>EPS,'Kiriş ve perde genişlikleri temas etmiyor.');
       overhead.push({lo,hi,h:f.h-e.h});
      }else covered.push([lo,hi]);
      add(lo);add(hi);""")
edit("need(spans.length,'Seçilen hat zaten mevcut kirişlerle kaplı.');","""need(spans.length,wall?'Perde için kolon dışında açıklık kalmadı.':'Seçilen hat zaten mevcut kirişlerle kaplı.');
  const {candidate,nodes,inserted,target}=encodePoints(m,floorIndex,[...new Set(spans.flat())],at);""")
i=s.index('  const candidate=copy(m),required=')
j=s.index('  const ids=new Set(candidate',i)
part=s[i:j].replace('required=[...new Set(spans.flat())],','')
s=s[:i]+s[j:]
edit(' return {plan,point,columnFootprint};',""" function encodePoints(m,floorIndex,required,at){const f=m.floors[floorIndex];
"""+part+"""  return {candidate,nodes,inserted,target};
 }
 return {plan,point,columnFootprint,encodePoints};""")
edit("let i=1;while(names.has('K'+i))i++;const name='K'+i;", "const prefix=wall?'P':'K';let i=1;while(names.has(prefix+i))i++;const name=prefix+i;")
edit("if(beamKind!=='auto')e.beamKind=beamKind;", """if(wall){
    e.type='Perde';
    const mid=(lo+hi)/2;
    e.wallHeight=Math.min(d.wallHeight,...overhead.filter(r=>mid>=r.lo&&mid<=r.hi).map(r=>r.h));
   }else if(beamKind!=='auto')e.beamKind=beamKind;""")
edit("if(!change(()=>F().e.push(created)))return;", """if(tool==='Perde')return createWallChain(a,b,d);
if(!change(()=>F().e.push(created)))return;""")
edit("Perde için iki düğüm seçin; gövdesini grid ile kaydırın veya Taşı modunda başka düğümlere taşıyın.","İki düğüm seçin. Perde birleşimlerde bölünür, kolon yüzlerinde ve aynı hattaki kiriş altında kesilir.")
edit("need(lo.every(x=>x<=EPS)&&hi.every(x=>x>=-EPS),'Mevcut referans düğümü kesit dışında kalamaz; önce düğümü düzenleyin.');","""if(lo[i]>EPS||hi[i]<-EPS){
    need(e.type==='Kolon','Referans düğümü kesit dışında kalamaz.');
    const dir=i?v:u;
    wanted=[[a[0]+dir[0]*cut,a[1]+dir[1]*cut]];
    newEndpoint='a';lo[i]-=cut;hi[i]-=cut;
   }""")
edit('return {plan,supports};','return {plan,supports,encode};')
edit("b.dataset.trimOpen=''","""b.dataset.trimOpen='';
if(picked.type==='Perde')btn('Mesnet kontrolü',()=>wallContactReport(picked));
if(!isRadye(picked))btn('Hizala / Açı',()=>openAlignment(picked.id))""")
edit("function openAxisTrim(elementId){",Path('edit.js').read_text()+"\nfunction openAxisTrim(elementId,pickedAxis){")
edit("const l=make('label','Kesim aksı ", """make('button','Planda aksa dokun',root).onclick=()=>pickDrawingAxis(ax=>openAxisTrim(elementId,ax));
 const l=make('label','Kesim aksı """)
edit("fn();validateProject(M,true);","fn();checkWallChanges(before,M);validateProject(M,true);")
edit(" refresh();\n}\n\n/* MINICAD_AXIS_TRIM_END */", " if(pickedAxis)axSelect.value=String(available.findIndex(a=>a.k===pickedAxis.k&&a.i===pickedAxis.i));\n refresh();\n}\n\n/* MINICAD_AXIS_TRIM_END */")
exec(Path('polygon.py').read_text())
exec(Path('rotate.py').read_text())
exec(Path('walls.py').read_text())
exec(Path('profile.py').read_text())
exec(Path('axis-rule.py').read_text())
# A copy can import existing source axes, never axes generated by the edit.
edit('function change(fn){','function change(fn,copy125){')
edit('fn();checkMemberAxes(before,M);','fn();checkMemberAxes(before,M,copy125);')
edit('function checkMemberAxes(before,after){','function checkMemberAxes(before,after,copy125){')
edit('const original=new Map((prev?.e||[])',"""if(copy125?.ids.includes(i)){
   const source=floorAxes(before,before.floors[copy125.src]);
   oldList.push(...source.filter(a=>!oldList.some(b=>a.k===b.k&&a.i===b.i)));
  }
  const original=new Map((prev?.e||[])""")
edit("length}}))return;setup();window.Kutuk.record('kat_kopyalama'", """length}},copyAxes?{src,ids}:null)){
 make('p',copyAxes?'Kopyalama geri alındı. Eleman ve aks bağlantılarını denetleyin.':'Hedef akslar eksik olabilir. Akslar seçeneğiyle tekrar deneyin.',e);return
}setup();window.Kutuk.record('kat_kopyalama'""")
edit('cadDraw2DLabels(cadItems);drawSlabDraft();','cadDraw2DLabels(cadItems);drawFocus125(cadItems);drawSlabDraft();')
exec(Path('gestures.py').read_text())
exec(Path('splash.py').read_text())
exec(Path('beam-physical.py').read_text())
exec(Path('stations.py').read_text())
exec(Path('worker-build.py').read_text())
# Verify worker offsets against the final distribution.
final_main, final_tail = s.split(marker)
final_parts = json.JSONDecoder().raw_decode(final_tail.split('new Blob(', 1)[1])[0]
if unpack(final_parts, final_main.rsplit('<script>', 1)[1].encode('utf-16-le')) != worker:
 raise ValueError('Worker payload changed after packaging')
Path('minicad/index.html').write_text(s)
