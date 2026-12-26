edit('function openAxisTrim(elementId,pickedAxis){',Path('profile.js').read_text()+'\nfunction openAxisTrim(elementId,pickedAxis){')
edit("let b=btn('Aksa göre trimle'", "if(picked.type==='Kolon')btn('Çokgen kolon',()=>editColumnProfile(picked));let b=btn('Aksa göre trimle'")
edit('Ortadan taşıyın, köşelerden döndürün.', 'Seçili kolonun kesitini Çokgen kolon ile düzenleyin.')
edit('const poly=columnFootprint(m,e),interval=columnInterval(start,u,length,poly);if(!interval)continue;',"""const poly=columnFootprint(m,e);
    let intervals=[];
    if(e.cutProfile){
     const cuts=[0,length];
     for(let i=0;i<poly.length;i++){
      const p=sub(poly[i],start),q=sub(poly[(i+1)%poly.length],start),a=cross(u,p),b=cross(u,q);
      if(Math.abs(a)<EPS)cuts.push(clamp(dot(u,p)));
      if(a*b<0)cuts.push(clamp(dot(u,p)+a/(a-b)*dot(u,sub(q,p))));
     }
     cuts.sort((a,b)=>a-b);
     for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i],mid=at((lo+hi)/2);
      if(hi-lo<=EPS||!inside(mid,poly)||poly.some((v,j)=>onSeg2(mid,v,poly[(j+1)%poly.length])))continue;
      if(intervals.length&&Math.abs(intervals.at(-1)[1]-lo)<EPS)intervals.at(-1)[1]=hi;
      else intervals.push([lo,hi]);
     }
    }else intervals=[columnInterval(start,u,length,poly)].filter(Boolean);
    for(const interval of intervals){""")
edit("junctions.push({station,name:e.name||e.id,kind:'column'});","junctions.push({station,name:e.name||e.id,kind:'column'});}")
