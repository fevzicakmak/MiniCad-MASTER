()=>{
 const a=[0,1],b=[1,1],c=[2,1],d=[1,0];
 const beam=(id,a,b,h=60)=>({type:'Kiriş',id,name:id,a,b,w:30,h,grid:5,beamGrip:15});
 const col={id:'s',name:'S',a:b,type:'Kolon',w:40,h:60,grid:5};
 const w={...beam('P',d,b),type:'Perde',wallHeight:270};
 const k=beam('K',a,c);
 M={x:[0,200,400],y:[0,200,400],floors:[{name:'Zemin',h:300,e:[col,k]}]};
 fi=0;view='form';selected='K';tool='Kiriş';ensureFloorAxes(M);setup();fit();
 const f=F(),pc=polygonClipping;
 function verify(v){
  const saved=JSON.stringify(M),actual=physicalVolume(M,[0]);
  if(Math.abs(actual-v)>.001)throw Error('volume '+actual+' expected '+v);
  if(Math.abs(geometryReviewScan(M).volume-v)>.001)throw Error('report');
  for(view of ['form','plan','3d'])render();
  if(JSON.stringify(M)!==saved)throw Error('model changed');
 }
 verify(40*60*300+360*30*60);
 f.e=[w,k];verify(30*200*270+400*30*60-30*15*30);
 f.e=[k,beam('K2',[1,0],[1,2],40)];verify(400*30*60+400*30*40-30*30*40);
 f.e=[beam('K',a,c)];M.outline=[[0,0],[1,0],[1,2],[0,2]];
 f.e[0].beamKind='Normal';verify(200*30*60);
 f.e[0].beamKind='Konsol';verify(400*30*60);
 const right=[2,0];M.outline=[[0,0],right,b,a];
 f.e=[{...col,rot:35},beam('K',a,b),beam('K2',b,right),beam('K3',d,b)];
 const net=physicalSolids(M,f),outer=M.outline.map(n=>pt(n));
 for(const [e,rings] of net){
  if(!rings.length)throw Error(e.id+' empty '+JSON.stringify(net.issues));
  if(pc.difference(rings,[outer]).length||pc.intersection(rings,[rect(f.e[0])]).length)throw Error('boundary '+e.id);
  for(const [o,p] of net)if(e!==o&&pc.intersection(rings,p).length)throw Error('duplicate');
 }
 for(view of ['form','plan','3d'])render();
 f.e=[beam('K',a,b),beam('K2',a,b)];
 const report=geometryReviewScan(M);
 if(report.volume!==null||report.complete||!report.issues.some(q=>q.code==='NET_VOLUME'))throw Error('invalid quantity');
 delete M.outline;
 f.e=[beam('K',a,b),beam('K2',b,right)];
 const miter=physicalSolids(M,f);
 if(wallColumnContact(miter.get(f.e[0]),miter.get(f.e[1])[0][0])<30-1e-5)throw Error('miter');
 return 'beam geometry passed'
}
