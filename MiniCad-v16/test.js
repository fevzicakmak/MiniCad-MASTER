()=>{
 const col={id:'s',type:'Kolon',name:'S1',a:[1,1],w:40,h:60,grid:5};
 const beam={id:'k',type:'Kiriş',name:'K1',a:[0,1],b:[2,1],w:30,h:60,grid:5};
 M={x:[0,500,1000],y:[0,420,840],floors:[{name:'Zemin',h:300,e:[col,beam]}]};fi=0;ensureFloorAxes(M);
 const d={w:25,h:60,grid:5,wallHeight:300};
 const plan=()=>miniCadBeamChain.plan(M,{wall:true,floorIndex:0,start:[0,420],end:[1000,420],dimensions:d,beamGrip:12.5,idFactory:()=>Math.random().toString()});
 const t=plan();validateProject(t.model);
 const ws=t.model.floors[0].e.slice(2);
 if(ws.length!==2||ws.some(w=>w.wallHeight!==240)||pt(ws[0].b,t.model)[0]!==480)throw Error('split');
 M.floors[0].e=[col];
 let r=miniCadAxisTrim.plan(M,{floorIndex:0,elementId:'s',axis:axes()[1],keep:1});validateProject(r.model);
 if(r.after.w!==20)throw Error('trim');
 M.oblique=[{nx:-Math.SQRT1_2,ny:Math.SQRT1_2,d:0}];F().axisKeys.push('o:0');
 try{alignedModel('s',axes().at(-1),45);throw Error('single axis')}catch(err){if(err.message!==columnAxisMessage)throw err}
 M.oblique.unshift({nx:Math.SQRT1_2,ny:Math.SQRT1_2,d:920*Math.SQRT1_2});F().axisKeys.push('o:1');
 const m=alignedModel('s',axes().at(-1),45);validateProject(m);
 if(Math.abs(pt(m.floors[0].e[0].a,m)[0]-460)>1e-6)throw Error('align');
 const w={...beam,type:'Perde',id:'p',name:'P1',wallHeight:300};
 const z=clone(M);z.floors.push({name:'Üst',h:300,e:[w]});
 const base=clone(M);
 M.x.splice(2,0,510);ensureFloorAxes(M);F().axisKeys.push('x:3');
 const cut=miniCadAxisTrim.plan(M,{floorIndex:0,elementId:'s',axis:axes()[2],keep:1});
 validateProject(cut.model);
 if(cut.after.w!==10||pt(cut.model.floors[0].e[0].a,cut.model)[0]!==510)throw Error('new anchor');
 M=base;
 F().e=[{...beam,a:[1,0],b:[1,2]}];
 if(plan().created.length!==2)throw Error('junction');
 F().e=[];
 if(plan().created.length!==1)throw Error('bare axis');
 F().e=[col];
 const chain=miniCadBeamChain.plan(M,{floorIndex:0,start:[0,420],end:[1000,420],dimensions:d,beamGrip:12.5,idFactory:()=>Math.random().toString()});
 if(chain.created.length!==2)throw Error('beam regression');
 for(const type of ['Perde','Kiriş']){
  F().e=[{...beam,type}];
  const rotated=alignedModel('k',axes().at(-1),45);
  validateProject(rotated);
  const line=rotated.floors[0].e[0],pa=pt(line.a,rotated),pb=pt(line.b,rotated);
  if(Math.abs(pb[0]-pb[1])>1e-6||Math.abs(Math.hypot(pb[0]-pa[0],pb[1]-pa[1])-1000)>1e-6)throw Error('rotation');
 }
 F().e=[col];
 if(!wallBearing(z,1,w).includes('(c)'))throw Error('col');
 z.floors[0].e=[beam];if(!wallBearing(z,1,w).includes('(d)'))throw Error('beam');
 z.floors[0].e=[w];if(wallBearing(z,1,w))throw Error('support');
 selected='s';tool='Kolon';setup();fit();openAxisTrim('s',axes()[1]);return [$('status').textContent,document.querySelector('[data-trim-status]').textContent]
}
