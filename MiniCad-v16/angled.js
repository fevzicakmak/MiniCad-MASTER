()=>{
 const col={type:'Kolon',id:'s2',name:'S2',a:[0,0],w:60,h:30,anchor:0,grid:5};
 M={x:[0,500],y:[0,420],oblique:[{nx:-.6,ny:.8,d:0}],floors:[{name:'Zemin',h:300,e:[col]}]};
 fi=0;tool='Kolon';selected='s2';ensureFloorAxes(M);setup();fit();
 for(const d of [0,4,-4]){
  M.oblique[0].d=d;
  let total=0;
  for(const keep of [-1,1]){
   const r=miniCadAxisTrim.plan(M,{floorIndex:0,elementId:'s2',axis:axes().at(-1),keep});
   const model=JSON.parse(JSON.stringify(r.model));validateProject(model);
   const poly=rect(model.floors[0].e[0],model);
   if(poly.some(([x,y])=>keep*(-.6*x+.8*y-d)<-1e-6))throw Error('incorrect side');
   total+=Math.abs(signedArea(poly));
  }
  if(Math.abs(total-1800)>1e-5)throw Error('area');
 }
 M.oblique[0].d=0;openAxisTrim('s2',axes().at(-1));return document.querySelector('[data-trim-status]').textContent;
}
