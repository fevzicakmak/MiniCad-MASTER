// Signed ring integrals about a nearby origin, cm. Holes subtract.
function section18(pieces){
 const [ox,oy]=pieces[0][0][0];
 let A=0,X=0,Y=0,XX=0,YY=0,XY=0;
 for(const poly of pieces)for(const [index,ring] of poly.entries()){
  let a=0,x=0,y=0,xx=0,yy=0,xy=0;
  ring.forEach(([u,v],i)=>{
   const [p,q]=ring[(i+1)%ring.length];
   const l=u-ox,b=v-oy,r=p-ox,t=q-oy,d=l*t-r*b;
   a+=d/2;x+=d*(l+r)/6;y+=d*(b+t)/6;
   xx+=d*(l*l+l*r+r*r)/12;yy+=d*(b*b+b*t+t*t)/12;
   xy+=d*(2*l*b+l*t+r*b+2*r*t)/24;
  });
  const sign=Math.sign(a)*(index?-1:1);
  A+=sign*a;X+=sign*x;Y+=sign*y;XX+=sign*xx;YY+=sign*yy;XY+=sign*xy;
 }
 const Ix=YY-Y*Y/A,Iy=XX-X*X/A,Ixy=XY-X*Y/A;
 if(![A,X,Y,Ix,Iy,Ixy].every(Number.isFinite)||A<=0||Ix<=0||Iy<=0||Ix*Iy<=Ixy*Ixy)throw Error('Geçersiz kesit alanı veya atalet momenti.');
 return {A,x:ox+X/A,y:oy+Y/A,Ix,Iy,Ixy};
}
// Rigid horizontal plate, pinned linear axial supports. No lateral stiffness.
function solve18({supports,H,E,P,x,y},allowZero=false){
 if(!(P===0&&allowZero||Number.isFinite(P)&&P>0)||![H,E].every(t=>Number.isFinite(t)&&t>0)||![x,y].every(Number.isFinite))throw Error('E, yük ve yük konumunu kontrol edin.');
 if(supports.length<3)throw Error('Aynı doğru üzerinde olmayan en az üç mesnet gerekli.');
 const rows=supports.map(({name,pieces})=>({name,...section18(pieces)}));
 const area=rows.reduce((a,r)=>a+r.A,0);
 const cx=rows.reduce((a,r)=>a+r.x*r.A,0)/area,cy=rows.reduce((a,r)=>a+r.y*r.A,0)/area;
 const span=rows.reduce((a,r)=>Math.max(a,Math.abs(r.x-cx),Math.abs(r.y-cy)),1);
 const K=Array.from({length:3},()=>[0,0,0]);
 for(const r of rows){
  r.k=E*r.A/(100*H); // kN/mm
  r.b=[1,(r.x-cx)/span,(r.y-cy)/span];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)K[i][j]+=r.k*r.b[i]*r.b[j];
 }
 const rhs=[P,P*(x-cx)/span,P*(y-cy)/span];
 const size=K[0][0];
 for(let i=0;i<3;i++){
  const d=K[i][i];
  if(!(d>size*1e-10))throw Error('Mesnetler aynı doğru üzerinde veya sistem kararsız.');
  for(let j=0;j<3;j++)K[i][j]/=d;
  rhs[i]/=d;
  for(let j=0;j<3;j++)if(i!==j){
   const factor=K[j][i];
   for(let k=0;k<3;k++)K[j][k]-=factor*K[i][k];
   rhs[j]-=factor*rhs[i];
  }
 }
 let sum=0,mx=0,my=0;
 for(const r of rows){
  r.mm=r.b.reduce((v,t,i)=>v+t*rhs[i],0);r.N=r.k*r.mm;
  r.stressMPa=10*r.N/r.A; // kN / cm² -> N / mm²
  if(!Number.isFinite(r.stressMPa))throw Error('Kesit gerilmesi hesaplanamadı.');
  sum+=r.N;mx+=r.N*(r.y-y);my+=r.N*(r.x-x);
 }
 const residual=Math.max(Math.abs(sum-P),Math.abs(mx)/span,Math.abs(my)/span);
 if(!Number.isFinite(residual)||residual>P*1e-7)throw Error('Kuvvet ve moment dengesi doğrulanamadı.');
 return {rows,sum,mx:mx/100,my:my/100,residual,cx,cy,plane:[rhs[0],rhs[1]/span,rhs[2]/span]};
}

// Relative plate motions are independent when the base is fixed and
// each spring connects the same plan coordinate on adjacent plates.
function solve19({stories,allowZero=false}){
 if(!stories.length)throw Error('Kat bulunamadı.');
 const levels=[];
 let P=0,X=0,Y=0;
 for(let i=stories.length-1;i>=0;i--){
  const s=stories[i];
  try{
   if(!(s.P>0||allowZero&&s.P===0)||![s.P,s.x,s.y].every(Number.isFinite))throw Error('Pozitif kat yükü ve konumu gerekli.');
   P+=s.P;X+=s.P*s.x;Y+=s.P*s.y;
   levels[i]=solve18({...s,P,x:P?X/P:0,y:P?Y/P:0},allowZero);
  }catch(err){throw Error(s.name+' · '+err.message)}
 }
 let a=0,b=0,c=0;
 for(const q of levels){
  const [d,u,v]=q.plane;
  a+=d-u*q.cx-v*q.cy;b+=u;c+=v;
  for(const r of q.rows){
   r.totalMM=a+b*r.x+c*r.y;
   if(!Number.isFinite(r.totalMM))throw Error('Geçersiz yer değiştirme.');
  }
 }
 return levels;
}
