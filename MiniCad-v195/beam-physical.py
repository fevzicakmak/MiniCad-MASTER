edit('function wallSolids(m,f,enabled=joinDrawingEnabled){',Path('beam-physical.js').read_text()+'\nfunction wallSolids(m,f,enabled=joinDrawingEnabled,beamMode=false){')
edit("const walls=f.e.filter(e=>e.type==='Perde');","const walls=f.e.filter(e=>e.type===(beamMode?'Kiriş':'Perde'));")
edit("if(!limit)return e;","if(!limit||beamMode)return e;")
edit("h:wallHeight(e,f)}));","h:beamMode?e.h:wallHeight(e,f)}));")
edit("if(contacts.length){\n   // A wall", """if(contacts.length){
   if(beamMode){
    // Extend a short end to a real inclined support face within its finite span.
    for(const poly of contacts)for(let i=0;i<poly.length;i++){
     const r=poly[i],s=poly[(i+1)%poly.length],v=sub2(s,r);
     if(cross(v,u)>=-eps||distance(r,a)+distance(a,s)>distance(r,s)+eps)continue;
     const tips=side.map(k=>meet(part.p[k],u,r,v));
     if(tips.some((q,j)=>!q||distance(q,part.p[side[j]])>2*part.e.w||distance(q,r)+distance(q,s)>distance(r,s)+eps))continue;
     const candidate=part.p.slice();side.forEach((k,j)=>candidate[k]=tips[j]);
     if(polygonWorldValid(candidate)&&signedArea(candidate)>eps)part.p=candidate;
    }
    continue;
   }
   // A wall""")
edit(' const occupied=[];\n for(const {e,p} of parts.sort',""" if(beamMode)return parts.sort((a,b)=>b.h-a.h).map(q=>({...q,limit}));
 const occupied=[];
 for(const {e,p} of parts.sort""")
edit('const net=wallSolids(m,f,true);\n for(const [e,parts] of net)', 'const net=physicalSolids(m,f,true);\n for(const [e,parts] of net)')
edit('joinFrame.net:wallSolids(M,preview?', 'joinFrame.net:physicalSolids(M,preview?')
edit('frame?.net||wallSolids(M,F())','frame?.net||physicalSolids(M,F())')
edit("solids=tool==='Perde'?wallSolids(M,F())","solids=['Perde','Kiriş'].includes(tool)?physicalSolids(M,F())")
edit("if(tool==='Perde'||active)drawBeamGrid(shown);","if(tool===e.type||active)drawBeamGrid(shown);")
edit("item.text=e.name+' · H='+wallHeight(e,F())+' cm';","item.text=e.name+(e.type==='Kiriş'?(beamKind(e)==='Konsol'?' · Konsol':''):' · H='+wallHeight(e,F())+' cm');")
edit("solids=wallSolids(M,f);for(let e of f.e)", "solids=physicalSolids(M,f);for(let e of f.e)")
edit("for(const solid of solids.get(e)||[null]){let p=", "for(const layer of solids.layers.get(e)||(solids.get(e)||[null]).map(ring=>({ring}))){const solid=layer.ring;let p=")
edit("if(marked)wire={p,bot,top};let signed=", "if(layer.high!==undefined){bot=z+layer.low;top=z+layer.high}if(marked)wire={p,bot,top};let signed=")
edit("return {scope,floorIndices,labels,issues,count,volume,complete};", """try{volume=physicalVolume(m,floorIndices)}catch(err){
 complete=false;volume=null;
 add(floorIndices[0],null,'NET_VOLUME','Net hacim doğrulanamadı. '+err.message);
 }
 return {scope,floorIndices,labels,issues,count,volume,complete};""")
i=s.index(" make('p','Yaklaşık geometrik beton hacmi:")
j=s.index('\n',i)
s=s[:i]+""" make('p',data.volume==null?'Net beton hacmi doğrulanamadı.':'Geometrik net beton hacmi '+(data.volume/1e6).toFixed(3)+' m³. Ortak beton kotlara göre bir kez sayılır. Analitik yük hesabı ayrıdır.',r);"""+s[j:]
edit('Perde konturları planda ve 3B görünümde düzeltilir. Akslar, analitik bağlantı ve beton metrajı değişmez.', 'Kiriş ve perde konturları net geometriye göre çizilir. Analitik bağlantılar değişmez.')
edit("if(picked.type==='Perde')btn('Mesnet kontrolü'", "if(picked.type==='Kiriş')btn('Net hacim',()=>beamQuantity(picked));if(picked.type==='Perde')btn('Mesnet kontrolü'")
