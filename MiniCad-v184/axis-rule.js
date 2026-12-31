function memberAxis(list,start,end){
 return list.find(a=>[start,end].every(([x,y])=>Math.abs(a.nx*x+a.ny*y-a.d)<=1e-6));
}
function requireMemberAxis(list,start,end,type){
 if(!memberAxis(list,start,end)){
  const diagonal=Math.abs(start[0]-end[0])>1e-6&&Math.abs(start[1]-end[1])>1e-6;
  throw Error(type+' için iki uç aynı kat aksında olmalı. Önce '+(diagonal?'eğik aksı':'aksı')+' oluşturun.');
 }
}
// Allow an existing off-axis member to remain untouched while its axis is repaired.
function checkMemberAxes(before,after){
 for(const [i,f] of after.floors.entries()){
  const prev=before.floors[i],list=floorAxes(after,f),oldList=prev?floorAxes(before,prev):[];
  const original=new Map((prev?.e||[]).map(e=>[e.id,e]));
  for(const e of f.e){
   if(e.type==='Kolon'){
    checkColumnNode(e,after,list,prev,oldList,original.get(e.id),before);
    continue;
   }
   if(e.type!=='Kiriş'&&e.type!=='Perde')continue;
   const a=pt(e.a,after),b=pt(e.b,after);
   if(memberAxis(list,a,b))continue;
   const prior=original.get(e.id);
   if(prior?.type===e.type){
    const x=pt(prior.a,before),y=pt(prior.b,before);
    if(!memberAxis(oldList,x,y)&&Math.hypot(...sub2(x,a))<=1e-6&&Math.hypot(...sub2(y,b))<=1e-6)continue;
   }
   requireMemberAxis(list,a,b,e.name+' · '+e.type);
  }
 }
}

const columnAxisMessage='Kolon için bu katta en az iki aksın kesiştiği bir düğüm seçin.';
function columnIntersection(list,p){
 const through=list.filter(a=>Math.abs(a.nx*p[0]+a.ny*p[1]-a.d)<=1e-6);
 return through.some((a,i)=>through.slice(i+1).some(b=>{
  const q=intersection(a,b);
  return Math.hypot(q[0]-p[0],q[1]-p[1])<=1e-6;
 }));
}
function checkColumnNode(e,m,list,prev,oldList,prior,before){
 const keys=nodeAxisKeys(e.a),pair=list.filter(a=>keys.includes(axisKey(a.k,a.i)));
 const p=pt(e.a,m);
 if(pair.length!==2||!columnIntersection(pair,p))throw Error(columnAxisMessage);
 if(!prev)return;
 // A generated helper axis must not authorize the placement that created it.
 if(prior?.type==='Kolon'){
  const old=pt(prior.a,before);
  if(Math.hypot(...sub2(old,p))<=1e-6)return;
  if(same(prior.a,e.a)&&keys.every(k=>oldList.some(a=>axisKey(a.k,a.i)===k)))return;
 }
 if(!columnIntersection(oldList,p))throw Error(columnAxisMessage);
}
