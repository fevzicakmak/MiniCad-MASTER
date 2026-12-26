from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""()=>{
 const f=F();f.e=[{id:'s1',type:'Kolon',name:'S1',a:[0,0],w:40,h:40,grid:5,rot:0}];
 const {data,frame}=frame58();
 const index=dofIndex58(frame.stations,frame.dofCount);
 if(index.size!==12||index.get(12).axis!=='Rz'||frame.stations.length!==2)throw Error(JSON.stringify(data.issues));
 if(Math.abs(frame.stations[1].xyzM[2]-frame.stations[0].xyzM[2]-f.h/100)>1e-8)throw Error('height');
 try{dofIndex58([...frame.stations,...frame.stations],24);return 'bad'}catch(e){if(!e.message.includes('yinelenmiş'))throw e}
 return ['G01 stations',frame.dofCount,frame.pending.map(x=>x.code)]
 }"""))
 print(p.evaluate("""()=>{
 const nodes=[[0,0,0],[4,0,0],[0,3,0]].map((xyzM,i)=>({element:'F',meshNode:i+1,xyzM,dofs:MC_DOF.map((_,j)=>i*6+j+1)}));
 const intent={kind:'support',source:'synthetic',distribution:{mode:'area-nodal-v1',beddingK:2000},dofs:['fixed','spring','unassigned','free','free','free'].map(type=>({type,k:type==='spring'?900:null}))};
 const foundation={element:'F',...ground50Allocate(nodes,[[1,2,3]],intent,6)};
 const index=dofIndex58(nodes,18),states=restraints58(index,[foundation],[]);
 for(const n of nodes){
  const [x,y,z,r]=n.dofs;
  if(states.get(x).kind!=='fixed'||states.get(y).k!==300||states.get(z).k!==4000||states.has(r))throw Error('allocation')
 }
 if(!audit58().issues.some(i=>i.message.includes('ankastre')))throw Error('support');
 return '6 m² · 3 fixed, 6 springs OK'
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#dof58').tap()
 mgr=p.locator('#manager')
 assert '12 serbestlik' in mgr.inner_text()
 mgr.get_by_text('Sonraki',exact=True).tap()
 assert 'Rz #12' in mgr.inner_text()
 p.evaluate("F().h+=10")
 mgr.get_by_text('Önceki',exact=True).tap()
 assert 'yeniden açın' in mgr.inner_text() and 'Rz #12' not in mgr.inner_text()
 print('Mobile and stale state OK')
 print(p.evaluate("""()=>{
 F().e.push({id:'r',type:'Temel',kind:'radye',name:'RT1',a:[0,0],nodes:[[0,0],[1,0],[1,1],[0,1]],w:1,h:1,thickness:50});
 const r=audit58();
 if(!r.link?.shellNodes.length||r.foundations.length||!r.issues.some(i=>i.code==='GROUND_PENDING'))throw Error(JSON.stringify(r.issues).slice(-350));
 return ['unassigned raft',r.link.shellNodes.length]
 }"""))
 print(p.evaluate("""()=>{
 const data=amBuild(),e=data.elements.find(x=>x.type==='Temel');
 const record={key:e.key,signature:acContext(data,e).signature,kind:'support',source:'test',distribution:{mode:'area-nodal-v1',beddingK:2000},dofs:['fixed','spring','unassigned','free','free','free'].map(type=>({type,k:type==='spring'?900:null}))};
 M.engineering??={}; M.engineering.connectionIntent={schema:1,records:[record]};
 const r=audit58(),f=r.foundations[0];
 const area=Math.abs((M.x[1]-M.x[0])*(M.y[1]-M.y[0]))/10000;
 if(!f||Math.abs(f.totalKNperM[2]-area*2000)>1e-6||Math.abs(f.totalKNperM[1]-900)>1e-6||f.rows.length!==f.nodes.length)throw Error(JSON.stringify(r.issues).slice(-350));
 $('dof58').click();
 return ['active raft',area,f.totalKNperM]
 }"""))
 p.get_by_label('3B eleman').select_option(index=1)
 assert 'Öteleme tutulu' in mgr.inner_text() and 'kN/m' in mgr.inner_text()
 assert p.evaluate("()=>{acStore().records[0].signature='stale';return audit58().foundations.length===0}")
