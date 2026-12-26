from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 import numpy as np
 rng=np.random.default_rng(19)
 p.locator('#analysisMenu').tap()
 p.locator('#continuous55').tap()
 assert '-45 kN·m' in p.locator('body').inner_text()
 charts=p.locator('svg[role="img"][aria-label$=")"]')
 assert charts.count()==2
 assert 'V sol -37,5 · V sağ 37,5' in p.locator('body').inner_text()
 p.get_by_label('AB d (m)',exact=True).fill('2')
 p.get_by_label('AB P (kN)',exact=True).fill('9')
 p.get_by_text('P (AB)',exact=True).tap()
 assert 'V sol 7,8333 · V sağ -1,1667' in p.locator('body').inner_text(),p.locator('body').inner_text()[-550:]
 charts.first.tap(position={'x':65,'y':44})
 assert charts.first.evaluate('(s)=>s.getBoundingClientRect().right<=390')
 p.get_by_label('AB L (m)',exact=True).fill('0')
 assert 'ölçüleri pozitif' in p.locator('body').inner_text()
 assert charts.count()==0
 for _ in range(80):
  spans=[];K=np.zeros((3,3));F=np.zeros(3)
  for i in range(2):
   L,b,h,q,P=rng.uniform([2,20,35,0,0],[10,50,90,35,100])
   d=L*rng.uniform(.01,.99)
   spans.append(dict(L=L,b=b,h=h,q=q,P=P,d=d))
   k=b*h**3/(12*L)*np.array([[4,2],[2,4]])
   f=np.array([-q*L**2/12-P*d*(L-d)**2/L**2,q*L**2/12+P*d**2*(L-d)/L**2])
   K[i:i+2,i:i+2]+=k;F[i:i+2]+=f
   if i==0:kl,fl=k,f
  theta=np.linalg.solve(K,F)
  result=p.evaluate('s=>continuous55(s)',spans)
  assert np.isclose(result['MB'],(kl@theta[:2]-fl)[1],rtol=1e-9)
  pieces=p.evaluate('s=>{const {parts,MB}=continuous55(s);return sections56(s,parts,MB).map(({a,b})=>[a,b])}',spans)
  for u,v in pieces:
   assert abs(v['M']-u['M']-(v['x']-u['x'])*(v['V']+u['V'])/2)<1e-8
  for prev,nxt,jump in zip(pieces,pieces[1:],[-spans[0]['P'],result['R'][1],-P]):
   assert abs(prev[1]['M']-nxt[0]['M'])<1e-8
   assert abs(nxt[0]['V']-prev[1]['V']-jump)<1e-8
  A,B,C=result['R'];a=spans[0]['L']
  assert abs(A+B+C-sum(s['q']*s['L']+s['P'] for s in spans))<1e-8
  assert abs(B*a+C*(a+L)-sum(s['q']*s['L']*(i*a+s['L']/2)+s['P']*(i*a+s['d']) for i,s in enumerate(spans)))<1e-8
 print('80 FEM + balance checks passed')
 for flip in range(4):
  ds=p.evaluate("""flip=>{
   const beams=[0,1].map(i=>{
    let a=[i,0],b=[i+1,0];
    if(flip&(1<<i))[a,b]=[b,a];
    return {a,b,w:30,h:60,name:'K'+i,beam54:{P:5,d:1}};
   });
   return pairs55(beams,{x:[0,600,1100],y:[0]})[0].spans.map(s=>s.d);
  }""",flip)
  assert ds==[5 if flip&1 else 1,4 if flip&2 else 1]
 print('4 beam orientations passed')
