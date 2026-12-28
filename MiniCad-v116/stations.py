edit('function nodeAxisKeys(n){',Path('stations.js').read_text()+"\nfunction nodeAxisKeys(n){if(n?.[0]==='station')return [axisKey(n[1],n[2])];")
edit('function pt(n,m=M){',"function pt(n,m=M){if(n[0]==='station')return stationPosition(m,n);")
edit('function shiftNode(n,k,i){if(!n)return;', "function shiftNode(n,k,i){if(!n)return;if(n[0]==='station'){if(n[1]===k&&n[2]>=i)n[2]++;return}")
edit('function nodeUsesAxis(n,k,i){',"function nodeUsesAxis(n,k,i){if(n[0]==='station')return n[1]===k&&n[2]===i;")
edit('seen.add(n);if(n[0]==="ob")',"""seen.add(n);if(n[0]==='station'){if(n[1]===k&&n[2]>i)n[2]--;return}if(n[0]==="ob")""")
for fun in ['index','idx','ix']:
 edit("const remap=n=>n[0]==='ob'?", "const remap=n=>n[0]==='station'?['station',n[1],"+fun+"(n[1],n[2]),n[3]]:n[0]==='ob'?")
for key in ['const keys=n','const nodeKeys=n=>n']:
 edit(key+"[0]==='ob'?",key+"[0]==='station'?[key(n[1],n[2])]:n[0]==='ob'?")
for _ in range(2):
 edit("function point(m,n){\n","function point(m,n){if(n?.[0]==='station')return stationPosition(m,n);\n")
edit("if(n){existingNodes.set(t,n);continue}","""if(!n&&matches.length)n=stationNode(axisRef(matches[0].k,matches[0].i,m),p);
   if(n){existingNodes.set(t,n);continue}""")
edit("if(tool==='Aks'){if(!M.outline||outlineDraft){","if(tool==='Aks'){btn('Yardımcı aksları temizle',reviewStations);if(!M.outline||outlineDraft){")
edit('const out=onAxis?miniCadAxisTrim.encode(M,fi,ax,points):','const out=onAxis&&e.type!==\'Kiriş\'&&e.type!==\'Perde\'?miniCadAxisTrim.encode(M,fi,ax,points):')
edit('nodes=onAxis?new Map(out.nodes.entries()):out.nodes;', 'nodes=Array.isArray(out.nodes)?new Map(out.nodes.entries()):out.nodes;')
edit("const {candidate,nodes,inserted,target}=encodePoints(m,floorIndex,[...new Set(spans.flat())],at);","""const {candidate,nodes,inserted,target}=encodePoints(m,floorIndex,[...new Set(spans.flat())],at);
  need(!inserted.x.length&&!inserted.y.length,'Mevcut aks üzerinde birleşim noktası bulunamadı.');""")
edit("const {candidate}=out,target=candidate.floors[fi]", """if(out.inserted.x.length||out.inserted.y.length)throw Error('Hizalama için gereken aksı önce oluşturun.');
 const {candidate}=out,target=candidate.floors[fi]""")
edit("if(!change(()=>{M=r.model})){stat.textContent=", """if(r.addedAxes.x.length||r.addedAxes.y.length){stat.textContent='Kesim için gereken aksı önce oluşturun.';return}
  if(!change(()=>{M=r.model})){stat.textContent=""")
edit("const result=miniCadAxisTrim.plan(source,{floorIndex,elementId,axis:ax,keep:Number(keepSelect.value)});","""const result=miniCadAxisTrim.plan(source,{floorIndex,elementId,axis:ax,keep:Number(keepSelect.value)});
  if(result.addedAxes.x.length||result.addedAxes.y.length)throw Error('Kesim için gereken aksı önce oluşturun.');""")
