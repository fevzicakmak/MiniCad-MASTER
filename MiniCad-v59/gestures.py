edit('function resize(){let r=cv.getBoundingClientRect();W=r.width;',"""function resize(){let r=cv.getBoundingClientRect();
 if(!r.width||!r.height)return;
 const first=!W||!H;
 W=r.width;""")
edit('ctx.setTransform(d,0,0,d,0,0);fit()}function xy','ctx.setTransform(d,0,0,d,0,0);if(first)fit();else render()}function xy')
edit('cv.onpointerdown=e=>{e.preventDefault();',Path('gestures.js').read_text()+"""
cv.onpointerdown=e=>{e.preventDefault();
 if(e.isPrimary&&pointers.size)cancelCanvasGesture();
 if(pointers.size>=2){cancelCanvasGesture();return}
 """)
edit('cv.onpointercancel=e=>{pointers.delete(e.pointerId);if(holeDrag&&holeState)holeState.p=holeDrag.original;clearGesture();drag=!!pointers.size;render()};','')
edit('clearReviewFocus();beamChainModeFloor=null;beamChainDraft=null;tool=n;', 'cancelCanvasGesture();clearReviewFocus();beamChainModeFloor=null;beamChainDraft=null;tool=n;')
edit('let previousView=view;view=b.dataset.view;', 'cancelCanvasGesture();let previousView=view;view=b.dataset.view;')
edit("if(previousView==='3d'&&view!=='3d')fit();else render();","render();")
edit('selected=id;pending=null;setup();fit();msg(e.name+', 'selected=id;pending=null;setup();render();msg(e.name+')
edit('selected=elementId;mgr.hidden=true;setup();fit();','selected=elementId;mgr.hidden=true;setup();render();')
edit('selected=null;store();setup();fit()}};', 'selected=null;store();setup();render()}};')
edit("scale*=f;ox=other[0]+(ox-other[0])*f;oy=other[1]+(oy-other[1])*f", """scale*=f;
 const cx=(old[0]+other[0])/2,cy=(old[1]+other[1])/2;
 ox=cx+dx/2+(ox-cx)*f;oy=cy+dy/2+(oy-cy)*f""")
