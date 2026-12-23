"""Do not silently create one slab across an internal same-level support."""
def apply_slab_eye_scope(s):
    start=s.index('function eyeAt(')
    end=s.index('\n',start)
    old=s[start:end]
    if 'eyeFaces' not in old:raise ValueError('slab eye source changed')
    guard="""function slabEyeInteriorMembers(poly,m,f,d){
 // Partition each finite support line at the polygon boundary. A positive
 // interior interval, rather than a tangent point or boundary, blocks an eye.
 if(!Array.isArray(poly)||poly.length<3)return [];
 return f.e.filter(e=>{
  if(!['Kiriş','Perde'].includes(e.type)||!supportAt(e,f,d))return false;
  const a=pt(e.a,m),b=pt(e.b,m),u=sub2(b,a),len=Math.hypot(...u);
  if(!Number.isFinite(len)||len<=SEPS)return false;
  const ts=[0,1];
  for(let i=0;i<poly.length;i++){
   const c=poly[i],q=poly[(i+1)%poly.length],v=sub2(q,c),w=sub2(c,a),det=segCross(u,v);
   if(Math.abs(det)>SEPS){const t=segCross(w,v)/det,k=segCross(w,u)/det;if(t>0&&t<1&&k>=-SEPS&&k<=1+SEPS)ts.push(t)}
   else if(Math.abs(segCross(u,w))/len<=SEPS){for(const z of [c,q]){const t=dot2(sub2(z,a),u)/(len*len);if(t>0&&t<1)ts.push(t)}}
  }
  ts.sort((a,b)=>a-b);
  return ts.slice(1).some((t,i)=>{if((t-ts[i])*len<=SEPS)return false;const p=lerp2(a,b,(t+ts[i])/2);return inside(p,poly)&&!poly.some((z,j)=>onSeg2(p,z,poly[(j+1)%poly.length]))})
 })
}
"""
    guarded=old.replace("let outline=", "const d=(tool==='Döşeme'?slabInputs():null)||{h:slabDefaultH,kot:slabDefaultKot};let outline=")
    guarded=guarded.replace("if(result.length)return result.sort((a,b)=>areaOf(a.p)-areaOf(b.p))[0]", "let valid=result.filter(e=>!slabEyeInteriorMembers(e.p,m,f,d).length);if(valid.length)return valid.sort((a,b)=>areaOf(a.p)-areaOf(b.p))[0]")
    s=s[:start]+guard+guarded+s[end:]
    old="eye.p=polygonFromBoundary(eye.boundary);if(!slabClearGeometry"
    assert s.count(old)==1
    s=s.replace(old,"eye.p=polygonFromBoundary(eye.boundary);if(slabEyeInteriorMembers(eye.p,M,F(),d).length)return msg('Döşeme gözü içinden taşıyıcı kiriş/perde geçiyor. Taşıyıcı sınırları kontrol edip gözleri yeniden seçin.');if(!slabClearGeometry")
    return s
