edit("let joinDrawingEnabled=true;", "let joinDrawingEnabled=true;\n/*"+Path('clipping-license.txt').read_text()+"*/\n"+Path('clipping.js').read_text().split('//# sourceMappingURL')[0]+"\n"+Path('walls.js').read_text())
edit("let joinFrame=joinDrawingFrame(M,F());","""let joinFrame=joinDrawingFrame(M,F());
 const preview=(beamDrag||columnDrag||otherDrag)?.preview;
 const solids=!preview&&joinFrame.net?joinFrame.net:wallSolids(M,preview?{...F(),e:F().e.map(q=>q.id===preview.id?preview:q)}:F());""")
edit("otherDrag.preview:e;let sg=", "otherDrag.preview:e;if(solids.has(shown)){paintWall(e,solids.fitted.get(shown),solids.get(shown),cadItems);continue}let sg=")
edit("cadDraw2DSelection(cadItems.find(item=>item.e.id===selected));","cadItems.filter(item=>item.e.id===selected).forEach(cadDraw2DSelection);")
edit("for(let e of items){\n  let poly=", """const solids=frame?.net||wallSolids(M,F());
 for(let e of items){
  if(solids.get(e)?.length){if(wallHit(solids.get(e),holeWorld(p)))return e;continue}
  let poly=""")
edit("let best=null,dist=9;for(let e of [...F().e].reverse())","let best=null,dist=9,solids=tool==='Perde'?wallSolids(M,F()):new Map();for(let e of [...F().e].reverse())")
edit("let d=hitDistance([x,y],shape(e).map(xy));","let d=solids.get(e)?.length?(wallHit(solids.get(e),holeWorld([x,y]))?0:Infinity):hitDistance([x,y],shape(e).map(xy));")
edit("let z=floorBase(i);for(let e of f.e){let marked", "let z=floorBase(i),solids=wallSolids(M,f);for(let e of f.e){let marked")
edit("let p=g?g.p:shape(e);if(p.some", "for(const solid of solids.get(e)||[null]){let p=solid?solid[0]:g?g.p:shape(e);if(p.some")
edit("let cutouts=e.type==='Döşeme'?holes(e).map(h=>h.p):[];", "let cutouts=solid?solid.slice(1):e.type==='Döşeme'?holes(e).map(h=>h.p):[];")
edit("opacity,cutouts,marked)}});faces.sort","opacity,cutouts,marked)}}});faces.sort")
edit("p.length!==4||!p.every(joinPoint)","p.length<3||!p.every(joinPoint)")
edit("return {corrected,manual,changes,enabled:true};", """const net=wallSolids(m,f,true);
 for(const [e,parts] of net){
  if(!parts.length)continue;
  corrected.set(e,parts[0][0]);
 }
 manual.push(...net.issues);
 return {corrected,manual,changes,enabled:true,net};""")
edit("Yalnız 2B görünür kontur; aks, boyut, kot, 3B, analitik bağlantı ve beton metrajı değişmez.","Perde konturları planda ve 3B görünümde düzeltilir. Akslar, analitik bağlantı ve beton metrajı değişmez.")
edit("make('h2',w.name+' · Mesnet ön kontrolü',root);","""make('h2',w.name+' · Mesnet ön kontrolü',root);
 const net=wallSolids(M,f,true),pieces=net.get(w)||[];
 const area=pieces.reduce((s,[outer,...holes])=>s+Math.abs(signedArea(outer))-holes.reduce((a,h)=>a+Math.abs(signedArea(h)),0),0);
 make('p','Net çizim alanı '+area.toFixed(1)+' cm² · '+pieces.length+' parça. Mesnet ön kontrolü referans hattını kullanır.',root);
 for(const col of f.e.filter(q=>q.type==='Kolon')){
  const length=wallColumnContact(pieces,rect(col));
  if(length>1e-6)make('p',col.name+' · Planda ortak kenar '+length.toFixed(1)+' cm',root);
 }
 for(const issue of net.issues)if(f.e[issue.target]===w)make('p',issue.reason,root);""")
edit("const solids=!preview&&joinFrame.net?", "const solids=!preview&&joinFrame.net?")
edit("let order=e=>isRadye(e)?", "if(!preview)jointWarning(solids);let order=e=>isRadye(e)?")
edit("if(view==='3d'){solidRender();return}", "if(view==='3d'){jointWarning(null);solidRender();return}")
edit("if(ev.target.closest('#amOpen,#engOpen,#controlOpen')&&M.floors.some", """if(ev.target.closest('#amOpen,#engOpen')&&M.floors.some(f=>wallSolids(M,f,true).joints.length)){
 ev.stopImmediatePropagation();alert('Noktasal perde ve kolon birleşimini düzeltmeden analize geçilemez.');return;
 }
 if(ev.target.closest('#amOpen,#engOpen,#controlOpen')&&M.floors.some""")
