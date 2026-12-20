import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const js=readFileSync(new URL('./special_vertical_modes.js',import.meta.url),'utf8');
const count=new Function(js+'\nreturn specialVerticalInertiaCount;')();
const rows=(a,explicitZeros=false)=>a.map(r=>new Map(r.flatMap((v,j)=>v!==0||explicitZeros?[[j,v]]:[])));
const diagonal=d=>rows(d.map((x,i)=>d.map((_,j)=>i===j?x:0)));
const snapshot=a=>JSON.stringify(a.map(r=>[...r]));
const cases=[];
let verified=0,unresolved=0,checks=0;
function run(name,K,M,shift,expected,budget,allowUnresolved=false){
 const beforeK=Array.isArray(K)&&K.every(r=>r instanceof Map)?snapshot(K):null;
 const beforeM=Array.isArray(M)&&M.every(r=>r instanceof Map)?snapshot(M):null;
 const result=count({K,M,shift,...(budget===undefined?{}:{budget})});
 assert.ok(result&&typeof result==='object',name);
 if(beforeK!==null)assert.equal(snapshot(K),beforeK,name+': K was mutated');
 if(beforeM!==null)assert.equal(snapshot(M),beforeM,name+': M was mutated');
 if(expected===null||allowUnresolved&&result.status==='UNRESOLVED'){
  assert.equal(result.status,'UNRESOLVED',name+': '+JSON.stringify(result));
  assert.equal(result.intervalVerified,false,name);
  assert.equal(result.negative,null,name);
  assert.equal(result.positive,null,name);
  assert.ok(typeof result.reason==='string'&&result.reason.length>0,name+': missing reason');
  unresolved++;
 }else{
  assert.equal(result.status,'INTERVAL_COUNT',name+': '+JSON.stringify(result));
  assert.equal(result.intervalVerified,true,name);
  assert.equal(result.negative,expected,name+': negative inertia');
  assert.equal(result.positive,K.length-expected,name+': positive inertia');
  assert.ok(Number.isFinite(result.minimumPivotMargin)&&result.minimumPivotMargin>0,name+': no positive pivot margin');
  assert.ok(Number.isFinite(result.work)&&result.work>0,name+': no work accounting');
  verified++;
 }
 checks++;
 cases.push({name,shift,expected,status:result.status,negative:result.negative,positive:result.positive,minimumPivotMargin:result.minimumPivotMargin??null,work:result.work??null,reason:result.reason??null});
 return result;
}

// Congruences with S nonsingular are generated independently of the sparse
// inertia routine. For exact integer/dyadic inputs, K=S^T diag(k) S,
// M=S^T diag(m) S; Sylvester's law gives the inertia from the diagonal pencil.
// A zero m_i represents a massless direction, not a finite eigenvalue.
function congruence(k,m,S){
 const n=k.length;
 const matrix=d=>rows(Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>d.reduce((a,x,r)=>a+x*S[r][i]*S[r][j],0))));
 return {K:matrix(k),M:matrix(m)};
}
function fixture(name,k,m,S,shifts){
 const {K,M}=congruence(k,m,S);
 for(const shift of shifts){
  const pencil=k.map((x,i)=>x-shift*m[i]);
  assert.ok(pencil.every(x=>x!==0),name+': test shift must not coincide');
  run(name+' @ '+shift,K,M,shift,pencil.filter(x=>x<0).length);
 }
}
const identity=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
const triangular=[[1,1,0,1],[0,1,-1,0],[0,0,1,1],[0,0,0,1]];
fixture('diagonal positive, repeated and massless',[3,24,24,7],[1,2,2,0],identity(4),[0,1,4,11,13,1e4]);
fixture('coupled, hidden double finite eigenvalue and massless',[3,24,24,7],[1,2,2,0],triangular,[0,4,11,13,64]);
fixture('coupled first negative pivot',[3,24,24,7],[1,2,2,0],triangular,[4,13]);
// Direction scaling powers of two preserves the represented congruence
// exactly, while introducing mixed translational/rotational unit scales.
const powers=[2**-30,2**30,2**-12,2**15];
const mixed=triangular.map(r=>r.map((x,i)=>x*powers[i]));
fixture('dyadic mixed-unit scale (ratio 2^60)',[3,24,24,7],[1,2,2,0],mixed,[0,4,13,64]);
const reverse=triangular.map(r=>r.slice().reverse());
fixture('reversed DOF ordering',[3,24,24,7],[1,2,2,0],reverse,[0,4,13,64]);
// All mass entries zero: stiffness is positive, independent of shift.
fixture('entirely massless positive stiffness',[2,3,5,7],[0,0,0,0],triangular,[0,1e5]);
fixture('nontrivial coupled rank-one mass',[3,12,7,11],[0,2,0,0],triangular,[0,3,7,32]);

// Tridiagonal Dirichlet chain: exact analytic eigenvalues
// 2 - 2 cos(j*pi/(n+1)), for j=1,...,n. Its inertia is a separate
// reference, not assembled from diagonal congruences or production LDL.
for(const n of [5,11,31]){
 const K=Array.from({length:n},(_,i)=>new Map([[i,2],...(i>0?[[i-1,-1]]:[]),...(i<n-1?[[i+1,-1]]:[])]));
 const M=diagonal(Array(n).fill(1));
 const eigen=Array.from({length:n},(_,i)=>2-2*Math.cos((i+1)*Math.PI/(n+1)));
 for(const shift of [0,.15,.93,2.123,3.71,4.2]){
  assert.ok(eigen.every(x=>Math.abs(x-shift)>1e-5));
  // A 1x1-only method may fail near an intermediate zero pivot even when
  // the full pencil is nonsingular. These shifts avoid those boundaries.
  run('analytic sparse chain n='+n+' @ '+shift,K,M,shift,eigen.filter(x=>x<shift).length);
 }
}

// Deterministic small congruences, all exact integer entries. Upper triangular
// unit diagonal S is nonsingular without using any numerical determinant.
for(let seed=1;seed<=6;seed++){
 const n=3+seed,k=Array.from({length:n},(_,i)=>(i+2)*(2+(i%3))),m=Array.from({length:n},(_,i)=>i%4===3?0:1+(i%2));
 const S=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j===i?1:j>i&&(j-i<=2)?((i*7+j*13+seed)%3-1):0));
 fixture('deterministic integer congruence '+seed,k,m,S,[0,1.25,3.125,7.375,25.125]);
}

// Fail closed at an exact eigenvalue, with a mathematically singular pencil.
// Low modal residual or hidden repeated roots cannot justify a count here.
const repeated=congruence([3,24,24,7],[1,2,2,0],triangular);
run('exact hidden double-root shift',repeated.K,repeated.M,12,null);
run('exact scalar singular shift',diagonal([1]),diagonal([1]),1,null);
// The represented binary64 0.1 is slightly larger than 1/10: 10*0.1
// rounds to 1. A scalar noninterval subtraction would incorrectly report a
// zero; the expected conservative interval result is unresolved.
run('rounding-dominated near-root shift',diagonal([1]),diagonal([10]),.1,null);
// Both diagonal pivots vanish, but the 2x2 pencil [[0,-1],[-1,0]]
// has one positive and one negative direction. No 2x2 fallback is allowed.
run('invertible zero-diagonal 2x2 cannot certify with 1x1 pivots',rows([[2,-1],[-1,2]]),diagonal([1,1]),2,null);

// Exact binary64 dyadics furnish a second reference independent of LDL and
// of rounded K-shift*M subtraction. For 2x2 symmetric real matrices the
// determinant and trace signs uniquely determine every nonsingular inertia.
// BigInt keeps all products and sums exact, including subnormal operands.
const bits=new DataView(new ArrayBuffer(8)),mask=(1n<<52n)-1n;
function dyadic(x){
 assert.ok(Number.isFinite(x));
 bits.setFloat64(0,x);const b=bits.getBigUint64(0),raw=Number((b>>52n)&2047n),f=b&mask;
 return [(b>>63n?-1n:1n)*(raw?(1n<<52n)+f:f),raw?raw-1075:-1074];
}
function add(a,b){
 const e=Math.min(a[1],b[1]);return [(a[0]<<BigInt(a[1]-e))+(b[0]<<BigInt(b[1]-e)),e];
}
const subtract=(a,b)=>add(a,[-b[0],b[1]]);
const multiply=(a,b)=>[a[0]*b[0],a[1]+b[1]];
function oracle2(K,M,shift){
 const q=dyadic(shift),entry=(i,j)=>subtract(dyadic(K[i].get(j)??0),multiply(q,dyadic(M[i].get(j)??0)));
 const a=entry(0,0),b=entry(0,1),d=entry(1,1),det=subtract(multiply(a,d),multiply(b,b))[0],trace=add(a,d)[0];
 if(det<0n)return 1;
 if(det===0n)return null;
 assert.notEqual(trace,0n);return trace<0n?2:0;
}
function exact2(name,k,m,shift){
 const K=rows(k),M=rows(m),expected=oracle2(K,M,shift);
 return run('exact represented 2x2: '+name,K,M,shift,expected,undefined,true);
}
for(const p of [20,30,40,47,50,52,53,54]){
 const e=2**-p;
 exact2('small indefinite determinant 2^-'+p,[[1+e,1],[1,1-e]],[[0,0],[0,0]],0);
 exact2('small positive/zero determinant 2^-'+p,[[1,1],[1,1+e]],[[0,0],[0,0]],0);
}
exact2('off-diagonal decimal cancellation',[[3,1],[1,3]],[[20,10],[10,20]],.1);
exact2('all negative, diagonal product rounds to zero',[[1,.1],[.1,1]],[[10,1],[1,10]],.1);
exact2('one small negative, one positive',[[1,.1],[.1,1+2**-48]],[[10,1],[1,10]],.1);
exact2('non-dyadic stiffness and mass values',[[3.1,-.7],[-.7,2.3]],[[1.2,.1],[.1,.8]],2.7);
exact2('mixed-scale decimal coefficients',[[3.1e-20,-.7],[-.7,2.3e20]],[[1.2e-20,.1],[.1,.8e20]],2.7);
exact2('extreme but finite dyadic scales',[[2**-900,1],[1,3*2**900]],[[2**-900,0],[0,2**900]],.75);
exact2('subnormal stiffness diagonal',[[Number.MIN_VALUE,0],[0,1]],[[0,0],[0,1]],.5);

const good=diagonal([2,3]),goodM=diagonal([1,1]);
const explicit=rows([[2,0],[0,3]],true);
run('explicit symmetric zeros are legal',explicit,goodM,.5,0);
run('empty matrix',[],[],1,null);
run('mismatched dimensions',good,diagonal([1]),1,null);
run('unsymmetric K values',rows([[2,1],[2,3]]),goodM,1,null);
run('unsymmetric M values',good,rows([[1,1],[0,1]]),1,null);
run('absent reciprocal entry',rows([[2,1],[0,3]]),goodM,1,null);
run('non-finite K',diagonal([2,Infinity]),goodM,1,null);
run('non-finite M',good,diagonal([1,NaN]),1,null);
run('non-integer map column',[new Map([[0,2],[.5,1]]),new Map([[1,3]])],goodM,1,null);
run('out-of-range map column',[new Map([[0,2],[2,1]]),new Map([[1,3]])],goodM,1,null);
run('non-map row',[new Map([[0,2]]),{1:3}],goodM,1,null);
run('negative shift',good,goodM,-1,null);
run('non-finite shift',good,goodM,NaN,null);
run('infinite shift',good,goodM,Infinity,null);

const budget={work:0,limit:1000000};
run('shared budget first call',repeated.K,repeated.M,4,1,budget);
const spent=budget.work;assert.ok(Number.isFinite(spent)&&spent>0,'budget was not debited');
run('shared budget second call',repeated.K,repeated.M,13,3,budget);
assert.ok(budget.work>spent,'shared budget was not cumulative');
budget.limit=budget.work;
run('shared budget exhausted',repeated.K,repeated.M,0,null,budget);
run('fresh tiny budget',repeated.K,repeated.M,0,null,{work:0,limit:1});

console.log(JSON.stringify({checks,verified,unresolved,cases},null,2));
