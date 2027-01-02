# Recover the original worker against the exact script its UTF-16 offsets describe.
import json
marker='const verticalWorkerSource69j='
base,tail=Path('original.html').read_text().split(marker)
original_script=base.rsplit('<script>',1)[1].encode('utf-16-le')
parts=json.JSONDecoder().raw_decode(tail.split('new Blob(',1)[1])[0]
def unpack(items,raw):
 return ''.join(p if isinstance(p,str) else raw[p[0]*2:p[1]*2].decode('utf-16-le') for p in items)
worker=unpack(parts,original_script)
helpers=Path('stations.js').read_text().split('function cleanupStations')[0]
worker=worker.replace('function pt(n,m=M){',helpers+"\nfunction pt(n,m=M){if(n[0]==='station')return stationPosition(m,n);",1)
worker=worker.replace('function nodeAxisKeys(n){',"function nodeAxisKeys(n){if(n?.[0]==='station')return [axisKey(n[1],n[2])];",1)
worker=Path('axial.js').read_text()+'\n'+worker
worker=worker.replace('self.onmessage=({data})=>{',"""self.onmessage=({data})=>{
 if(data.kind==='axial18'){
  try{postMessage({result:data.input.stories?solve19(data.input):solve18(data.input)})}catch(err){postMessage({error:err.message})}
  return;
 }
 if(data.kind==='geometry-check'){
  try{
   const m=data.model;
   const coordinates=data.nodes.map(n=>pt(n,m));
   if(coordinates.some(p=>!p.every(Number.isFinite)))throw Error('Geçersiz düğüm konumu.');
   postMessage({coordinates});
  }catch(err){postMessage({error:err.message})}
  return;
 }
 if(data.model?.floors?.some(f=>f.e.some(e=>e.cutProfile))){
  postMessage({error:'Çokgen kolon hesabı desteklenmiyor.'});return;
 }
""",1)
assert "data.kind==='geometry-check'" in worker
edit('<button id="amOpen">','<button id="base68">3B → Radye</button><button id="stiff59">Rijitlik ve denge</button><button id="dof58">3B düğüm ve mesnetler</button><button id="trace57">Düğüm ve yük denetimi</button><button id="continuous55">Sürekli kiriş ön hesabı</button><button id="audit33">Kat yük özeti</button><button id="axial19">Kat kat yük aktarımı</button><button id="axial18">Düşey yük ön hesabı</button><button id="geometryCheck">Düğüm aktarımını kontrol et</button><button id="amOpen">')
edit("let h=field('height',e?.h??slabDefaultH", "if(e)btn('Döşeme yükleri',()=>slabLoads29(e));let h=field('height',e?.h??slabDefaultH")
edit("function validateProject(m,skipOpeningGeometry=false){","function validateProject(m,skipOpeningGeometry=false){for(const f of m.floors){validate30(f);beamLoads54(m,f);}for(const f of m.floors)for(const e of f.e)if(e.type==='Döşeme'&&e.gravity29!==undefined)gravity29(e);")
edit("drawColumnHandles()}","drawColumnHandles();drawLoads31()}")
edit("if(view!=='3d'&&miniCadAxisTrim.supports(picked)", """if(tool==='Seç'&&view!=='3d'){
 const b=btn(loadMode31===true?'Yük düzenlemeyi bitir':'Noktasal yükler',()=>{
  loadMode31=loadMode31!==true;selected=null;pending=null;setup();render();
  msg(loadMode31?'Yük eklemek için plana, düzenlemek için yük işaretine dokunun.':'Yük düzenleme kapatıldı.');
 });
 b.setAttribute('aria-pressed',String(loadMode31===true));
 const slab=btn(loadMode31==='slabs'?'Yayılı yükleri kapat':'Yayılı yükler',()=>{
  loadMode31=loadMode31==='slabs'?false:'slabs';selected=null;pending=null;setup();render();
  msg(loadMode31?'Yükleri düzenlemek için döşemenin içine dokunun.':'Yayılı yük görünümü kapatıldı.');
 });
 slab.setAttribute('aria-pressed',String(loadMode31==='slabs'));
 if(loadMode31==='slabs'){$('propertyTitle').textContent='Yayılı yükler · '+F().name;render();return}
 if(loadMode31){$('propertyTitle').textContent='Noktasal yükler · '+(F().vertical30?.points.length||0);render();return}
}else loadMode31=false;
if(view!=='3d'&&miniCadAxisTrim.supports(picked)""")
edit("function click(x,y){if(view==='3d')return;", "function click(x,y){if(view==='3d')return;if(tool==='Seç'&&loadMode31)return loadMode31==='slabs'?pickSlab32(x,y):pickLoad31(x,y);")
edit("if(picked.type==='Kiriş')btn('Net hacim'", "if(picked.type==='Kiriş')btn('Kiriş yükleri',()=>edit54(picked));if(picked.type==='Kiriş')btn('Net hacim'")
before74,part74=s.split('function live65dMesh(',1)
body74,after74=part74.split('function run65d(',1)
body74=body74.replace('return {schema:1,modelHash:t.modelHash,source:s.source.trim()', 'return {schema:1,...(s.floor75===true?{floor75:true}:{}),...(s.points74===true?{points74:true}:{}),modelHash:t.modelHash,source:s.source.trim()')
body74=body74.replace('let d61=amBuild();if(d61.nonStructural.length','let d61=amBuild();const pts74=inputs.points74?points74(d61):[];if(d61.nonStructural.length')
body74=body74.replace(' let t61=integrate61bTemplate(d61,m61);t61.source=', ' if(inputs.floor75)s61.loads.push(...floor75(d61,m61,inputs.source));if(pts74.length)s61.loads.push(...station74(d61,m61,pts74,inputs.source));let t61=integrate61bTemplate(d61,m61);t61.source=')
body74=body74.replace('if(!elements.some(r=>r.q>0))', 'if(!elements.some(r=>r.q>0)&&!pointQ77(s))')
assert body74.count('pts74.length')==1
s=before74+'function live65dMesh('+body74+'function run65d('+after74
s=s.replace('result.audit={upper:k.upper','result.audit={shell82:x.m61.surfaces.map(({element,triangles})=>({element,triangles})),raftMesh68:x.m61.surfaces.filter(t=>t.kind==="foundation-midplane"),upper:k.upper')
s=s.replace('frame.push({id:f.id,element:f.element,type:types.get(f.element),...r})','frame.push({id:f.id,element:f.element,start80:a,end80:b,u81:ul,method:f.method,phiY:f.phiY,phiZ:f.phiZ,type:types.get(f.element),...r})')
edit(marker,Path('axial.js').read_text()+Path('axial-panel.js').read_text()+Path('worker-panel.js').read_text()+Path('flex64.js').read_text()+Path('base68.js').read_text()+'\n'+marker)
# Specialize the existing bounded Krylov kernel for a signed horizontal force.
start=s.index('function verticalRitz69j(')
kernel=s[start:s.index('\n}',start)+2]
kernel=kernel.replace('verticalRitz69j(d,local,count=16)','signedRitz100(d,force,count=16)').replace('Düşey Ritz','Yatay Ritz')
kernel=kernel.replace('local.mass','force').replace('m>=0&&m<=w*(1+1e-8)','(!m||(w>0&&[0,1].includes(axes[i])))')
kernel=kernel.replace('if(axes[i]===2){','if(m!==0){').replace('referenceMassT+=m;','referenceMassT+=Math.abs(m);')
kernel=kernel.replace('referenceMassT','absoluteLoad').replace('Etkin yerel Z yükü','Etkin yatay yük').replace('Yerel Z yüküne','Ek momente')
assert 'if(m!==0)' in kernel and '(!m||(w>0' in kernel and 'local.mass' not in kernel
edit('function force100(',kernel+'\nfunction force100(')
# Deduplicate long identical runs. Verify the reconstructed payload before writing.
import difflib,itertools
prefix=s.split(marker)[0]
main=prefix.rsplit('<script>',1)[1]
lines=main.splitlines(True)
engine=worker.splitlines(True)
pos=list(itertools.accumulate((len(x.encode('utf-16-le'))//2 for x in lines),initial=0))
encoded=[]
for tag,i,j,a,b in difflib.SequenceMatcher(None,lines,engine,autojunk=False).get_opcodes():
 if tag=='equal':encoded.append([pos[i],pos[j]])
 elif a<b:encoded.append(''.join(engine[a:b]))
assert unpack(encoded,main.encode('utf-16-le'))==worker
payload=json.dumps(encoded,ensure_ascii=False).replace('<','\\u003c')
s=prefix+marker+tail.split('new Blob(',1)[0]+'new Blob('+payload+tail[tail.rindex(".map(x=>typeof x==='string'?x:source.slice"):]
