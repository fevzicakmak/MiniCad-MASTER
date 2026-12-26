()=>{
 const a=[1,1],b=[1,2],col={id:'s',name:'S1',a,type:'Kolon',w:30,h:60,rot:-50,anchor:6,grid:5};
 // Local width points up/right. Local height points down/right.
 const w={type:'Perde',name:'P3',id:'p',a,b,w:25,h:60,wallHeight:300,grid:5,beamGrip:25};
 M={x:[-120,0,130],y:[-100,0,170],outline:[[0,0],a,b,[2,2],[2,0]],floors:[{name:'Zemin',h:300,e:[col,w]}]};
 fi=0;tool='Kolon';selected=null;view='form';ensureFloorAxes(M);setup();fit();
 const f=F(),pc=polygonClipping;
 for(const angle of [-50,-25,-60]){
  col.rot=angle;
  for(const rev of [false,true]){
   w.a=rev?b:a;w.b=rev?a:b;
   const net=wallSolids(M,f),p=net.get(w);
   if(p.length!==1)throw Error(JSON.stringify(net.issues));
   if(net.joints.length!==1)throw Error('missing warning');
   const plan=columnJointPlan(M,f,net.joints[0]);
   const model=JSON.parse(JSON.stringify(plan.model)),floor=model.floors[0], [column,wall]=floor.e;
   validateProject(model);
   const corrected=wallSolids(model,floor);
   if(corrected.joints.length||!column.cutProfile||plan.newArea<=plan.oldArea)throw Error('profile');
   if(Math.abs(wallColumnContact(corrected.get(wall),rect(column,model))-25)>1e-5)throw Error('contact length');
   const expected=4250;
   const area=Math.abs(signedArea(p[0][0]));
   if(Math.abs(area-expected)>.0001)throw Error(JSON.stringify({angle,area,expected,p}));
   if(pc.intersection(p,[rect(col)]).length||pc.difference(p,[M.outline.map(n=>pt(n))]).length)throw Error('overlap');
   for(view of ['plan','form','3d'])render();
  }
 }
 col.a=[0,0];
 if(Math.abs(Math.abs(signedArea(wallSolids(M,f).get(w)[0][0]))-4250)>.001)throw Error('unrelated column');
 col.a=a;col.rot=-50;w.a=a;w.b=b;view='form';setup();fit();return 'corners passed'
}
