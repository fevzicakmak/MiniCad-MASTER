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
