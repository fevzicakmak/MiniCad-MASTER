()=>{
 const c={type:'Kolon',a:[1,1],w:30,h:60,id:'s',name:'S1',grid:5};
 M={x:[0,500,1000],y:[0,420,840],floors:[{name:'Zemin',h:300,e:[c]}]};
 fi=0;view='form';tool='Perde';selected=pending=null;ensureFloorAxes(M);setup();fit();
 const plan=(start,end)=>miniCadBeamChain.plan(M,{wall:true,floorIndex:0,start,end,dimensions:{w:25,h:60,wallHeight:100,grid:5},beamGrip:12.5,idFactory:()=>Math.random().toString()});
 const r=plan([0,420],[1000,420]);
 if(r.model.x.length!==3||r.model.y.length!==3||r.created.length!==2)throw Error('extra axes');
 const next=JSON.parse(JSON.stringify(r.model));validateProject(next);
 if(!change(()=>{M=next}))throw Error('cannot store');
 const ends=F().e.slice(1);
 if(pt(ends[0].b)[0]!==485||pt(ends[1].a)[0]!==515||visibleFloorNodes().length!==9)throw Error('station');
 if(cleanupStations(M).length)throw Error('spurious cleanup');
 F().e=[c];M.oblique=[{nx:-420/Math.hypot(420,500),ny:500/Math.hypot(420,500),d:0}];F().axisKeys.push('o:0');
 const diag=plan([0,0],[1000,840]);
 if(diag.model.x.length!==3||diag.model.y.length!==3||diag.created.length!==2)throw Error('diagonal');
 validateProject(diag.model);
 return 'station test passed'
}
