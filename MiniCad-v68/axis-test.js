()=>{
 const reset=()=>{
 M={x:[0,300,600],y:[0,300,600],floors:[{name:'Zemin',h:300,e:[]}]};
 fi=0;pending=null;selected=null;view='form';ensureFloorAxes(M);setup();fit();
 };
 for(const type of ['Kiriş','Perde']){
  tool=type;reset();
  const key=JSON.stringify(M),count=history.length;
  click(...xy([0,0]));click(...xy([600,600]));
  if(JSON.stringify(M)!==key||history.length!==count||!$('status').textContent.includes('eğik aks'))throw Error(type+' '+$('status').textContent);
  click(...xy([600,0]));
  if(F().e.length!==1)throw Error('horizontal '+type);
  const id=F().e[0].id;
  try{alignedModel(id,null,45);throw Error('rotation allowed')}catch(err){if(!err.message.includes('eğik aks'))throw err}
  reset();
  const opts={wall:type==='Perde',floorIndex:0,start:[0,0],end:[600,600],dimensions:{w:25,h:60,wallHeight:300,grid:5},beamGrip:12.5,idFactory:()=>Math.random().toString()};
  M.oblique=[{nx:-Math.SQRT1_2,ny:Math.SQRT1_2,d:0}];
  try{miniCadBeamChain.plan(M,opts);throw Error('foreign axis')}catch(err){if(!err.message.includes('eğik aks'))throw err}
  F().axisKeys.push('o:0');
  const r=miniCadBeamChain.plan(M,opts);
  if(!change(()=>{M=r.model}))throw Error('oblique '+type);
  if(change(()=>{M.oblique=[];F().axisKeys=F().axisKeys.filter(k=>k!=='o:0')}))throw Error('axis deletion');
  if(change(()=>{F().e[0].b=[2,1]}))throw Error('move');
  if(!miniCadBeamChain.plan(M,{...opts,end:[0,600]}).created.length)throw Error('vertical');
 }
 return 'axis tests passed'
}
