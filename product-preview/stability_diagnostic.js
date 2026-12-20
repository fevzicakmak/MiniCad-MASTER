// Bounded frozen-prestress stability diagnostic. For represented symmetric K,G,
// positive K and K+s1*G imply positive definiteness for every 0<=s<=s1
// by convexity. A strictly negative inertia direction at s2 proves that the
// first loss lies below s2; it cannot regain positive definiteness as s grows.
// Use the existing outward-rounded inertia count, NEVER a failed numerical
// factor as evidence of instability. No physical buckling/design certification.
function geometricStabilityDiagnostic({K,G,dimension,locks={},maxScale=256,maxChecks=10,workLimit=16000000,relativeTolerance=.02}={}){
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)};
 const safety={...Object.fromEntries(Object.keys(locks??{}).map(k=>[k,false])),designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,stabilityVerified:false,normativeSecondOrderVerified:false,localBucklingVerified:false,globalBucklingVerified:false,geometricNonlinearSolvePerformed:false};
 const scope='Temsil edilen indirgenmiş K + s Kg kaleminin sabit öngerilme/temas doğrultusunda aralık hesabıyla pozitif tanımlılık kaybı. Ölçek bütün geometrik rijitliğe uygulanır; gerçek yük artırımı, temas değişimi, yerel/global burkulma, kapasite veya normatif tasarım onayı değildir.';
 const blank=(reason,status='UNRESOLVED_FROZEN_PRESTRESS')=>({...safety,scope,status,reason,dimension:null,intervalVerified:false,current:{scale:1,status:'UNRESOLVED',negative:null,positive:null,intervalVerified:false},bracket:null,checks:[],work:0});
 try{
  need(locks&&typeof locks==='object'&&Object.values(locks).every(v=>v===false),'Güvenlik kilidi açık.');
  need(finite(maxScale)&&maxScale>=1&&maxScale<=1e4&&Number.isInteger(maxChecks)&&maxChecks>=2&&maxChecks<=40&&Number.isSafeInteger(workLimit)&&workLimit>=1&&workLimit<=100000000&&finite(relativeTolerance)&&relativeTolerance>=1e-6&&relativeTolerance<=.5,'Stabilite arama/bütçe sınırı.');
  const n=dimension??(K?.length&&K[0] instanceof Map?K.length:null);
  need(Number.isInteger(n)&&n>=1&&n<=2400,'Aralık stabilite boyut sınırı (1–2400 indirgenmiş DOF).');
  // Copy only for upper-list inputs or sign reversal. Do not mutate either source.
  function rows(A){
   need(Array.isArray(A),'Stabilite matris girdisi.');
   if(A.length===n&&A.every(r=>r instanceof Map))return A;
   const R=Array.from({length:n},()=>new Map());
   need(A.length<=300000,'Stabilite üst matris sınırı.');
   for(const t of A){need(Array.isArray(t)&&t.length===3,'Üst matris kaydı.');const [i,j,v]=t;
    need(Number.isInteger(i)&&Number.isInteger(j)&&i>=1&&j>=i&&j<=n&&finite(v)&&!R[i-1].has(j-1),'Üst matris indeks/değer/tekrar.');
    R[i-1].set(j-1,v);R[j-1].set(i-1,v);}
   return R;
  }
  const KR=rows(K),GR=rows(G);
  let zeroGeometric=true;
  for(const [a,geo] of [[KR,false],[GR,true]]){
   let count=0;
   for(let i=0;i<n;i++){
    need(a[i] instanceof Map,'Seyrek satır girdisi.');
    if(!geo)need(finite(a[i].get(i))&&a[i].get(i)>0,'Pozitif elastik köşegen gerekli.');
    for(const [j,v] of a[i]){
     need(Number.isInteger(j)&&j>=0&&j<n&&finite(v)&&v===(a[j].get(i)??0)&&++count<=600000,'Seyrek simetri/değer/kaynak sınırı.');
     if(geo&&v!==0)zeroGeometric=false;
    }
   }
  }
  const M=GR.map(r=>new Map([...r].map(([i,v])=>[i,-v]))),budget={work:0,limit:workLimit},checks=[];
  const cache=new Map();let lower=null,upper=null;
  const unresolved=(scale,reason)=>({scale,status:'UNRESOLVED',negative:null,positive:null,intervalVerified:false,reason});
  function evaluate(scale){
   if(cache.has(scale))return cache.get(scale);
   if(checks.length>=maxChecks||budget.work>=budget.limit)return unresolved(scale,'Aralık arama bütçesi.');
   const result=specialVerticalInertiaCount({K:KR,M,shift:scale,budget,scaling:'shift-aware'});
   let check;
   if(result.status==='INTERVAL_COUNT'&&result.intervalVerified===true&&Number.isInteger(result.negative)&&Number.isInteger(result.positive)&&result.negative>=0&&result.positive>=0&&result.negative+result.positive===n){
    check={scale,status:result.negative===0?'POSITIVE_DEFINITE':'NEGATIVE_DIRECTIONS',negative:result.negative,positive:result.positive,intervalVerified:true,minimumPivotMargin:result.minimumPivotMargin,work:result.work};
    if(result.negative===0)lower=lower===null?scale:Math.max(lower,scale);else upper=upper===null?scale:Math.min(upper,scale);
   }else check={...unresolved(scale,result.reason||'Inertia çözülmedi.'),work:result.work??null};
   checks.push(check);cache.set(scale,check);return check;
  }
  const result=(status,reason,current,intervalVerified,bracket=null)=>({...safety,scope,status,reason,dimension:n,maxScale,maxChecks,relativeTolerance,workLimit,work:budget.work,intervalVerified,zeroGeometric,current,bracket,checks});
  const elastic=evaluate(0);
  if(elastic.status!=='POSITIVE_DEFINITE'){
   return result(elastic.status==='NEGATIVE_DIRECTIONS'?'ELASTIC_K_NOT_POSITIVE':'UNRESOLVED_FROZEN_PRESTRESS','s=0 elastik referansının pozitif tanımlılığı doğrulanmadı.',unresolved(1,'Pozitif elastik başlangıç gerekli.'),false);
  }
  if(zeroGeometric){
   const current={...elastic,scale:1,derivedFromScale:0};
   return result('NO_LOSS_FOR_ZERO_GEOMETRIC_MATRIX','Kg tam sıfır; temsil edilen kalem s ile değişmez.',current,true,{lowerScale:maxScale,upperScale:null,lowerStrict:true,upperStrict:false});
  }
  // For the larger product pencil, check the horizon and one midpoint
  // before s=1: if a larger positive scale is proved, convexity gives
  // the current positive tangent for free. Otherwise test s=1 directly.
  if(n>=100&&maxScale>1&&maxChecks>=3){
   evaluate(maxScale);
   if(upper!==null&&maxChecks>=4)evaluate((1+maxScale)/2);
  }
  let current;
  if(lower!==null&&lower>1)current={scale:1,status:'POSITIVE_DEFINITE',negative:0,positive:n,intervalVerified:true,derivedFromScale:lower};
  else if(upper!==null&&upper<1)current={scale:1,status:'NEGATIVE_DIRECTION_EXISTS',negative:null,positive:null,intervalVerified:true,inertiaCountVerified:false,derivedFromScale:upper};
  else current=evaluate(1);
  // Check the bounded horizon if a negative endpoint is not yet established.
  if(maxScale>1&&upper===null&&lower!==maxScale)evaluate(maxScale);
  // If the cap was nonsingular and negative, bisection tightens the bound.
  // At an unresolved midpoint (including an exact singular root) try one
  // point on each side. Those unknown points do NOT become bounds.
  while(upper!==null&&lower!==null&&upper>lower&&upper-lower>relativeTolerance*Math.max(upper,1e-12)&&checks.length<maxChecks&&budget.work<budget.limit){
   let progress=false;
   const lo=lower,hi=upper;
   for(const ratio of [.5,.375,.625]){
    const scale=lo+(hi-lo)*ratio;
    if(!(scale>lower&&scale<upper)||cache.has(scale)||checks.length>=maxChecks||budget.work>=budget.limit)continue;
    const c=evaluate(scale);
    if(c.intervalVerified){progress=true;break;}
   }
   if(!progress)break;
  }
  // Infer *sign possibility only* from demonstrated convexity of the pencil
  // or persistence of a strictly negative Rayleigh direction at larger s.
  // Do not invent an inertia count on an unevaluated/uncertain endpoint.
  if(current.status==='UNRESOLVED'){
   if(lower!==null&&lower>1)current={...current,status:'POSITIVE_DEFINITE',negative:0,positive:n,intervalVerified:true,derivedFromScale:lower};
   else if(upper!==null&&upper<1)current={...current,status:'NEGATIVE_DIRECTION_EXISTS',intervalVerified:true,inertiaCountVerified:false,derivedFromScale:upper};
  }
  if(upper!==null&&lower!==null&&lower<upper)return result('BRACKETED_FROZEN_PRESTRESS_LOSS','Pozitif ve kesin negatif yön gösteren uçlar arasında temsil edilen ilk kayıp.',current,true,{lowerScale:lower,upperScale:upper,lowerStrict:true,upperStrict:true,relativeWidth:(upper-lower)/upper});
  if(lower===maxScale)return result('NO_LOSS_THROUGH_LIMIT','Belirtilen son ölçeğe kadar temsil edilen kalem pozitif tanımlı; ötesi araştırılmadı.',current,true,{lowerScale:lower,upperScale:null,lowerStrict:true,upperStrict:false});
  return result('PARTIAL_FROZEN_PRESTRESS_CHECK','Sonlu arama içinde negatif yönlü üst uç doğrulanamadı.',current,lower!==null,{lowerScale:lower,upperScale:null,lowerStrict:lower!==null,upperStrict:false});
 }catch(err){return blank(err.message)}
}
