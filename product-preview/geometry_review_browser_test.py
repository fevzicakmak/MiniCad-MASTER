"""Mobile Chromium acceptance for the real geometry review, preview and undo.

No customer files are loaded. The fixture intentionally bypasses load-time slab
splitting so the inspector must diagnose an older unresolved slab.
"""
import os
import shutil
from playwright.sync_api import sync_playwright, expect
from build import build

FIXTURE = """()=>{
    const column=(id,name,a)=>({id,name,type:'Kolon',a,w:40,h:40,anchor:4,rot:0});
    const member=(id,name,a,b)=>({id,name,type:'Kiriş',a,b,w:30,h:60,beamGrip:15});
    M=validateProject({title:'Geometri sentetik',x:[0,300,600,900],y:[0,200,400],floors:[
      {name:'Alt',h:300,ground:true,e:[
       column('c1','S1',[0,0]),column('c2','S1',[3,0]),
       member('b1','K1',[1,0],[1,2]),member('b2','K2',[2,0],[2,2]),
       {id:'d1',name:'D1',type:'Döşeme',a:[0,0],b:[3,2],w:1,h:15,kot:0}
      ]},
      {name:'Üst',h:300,e:[column('c3','',[1,1])]}
    ]});
    activeId=null;history=[];fi=0;tool='Seç';view='form';selected=null;pending=null;setup();fit();
    return JSON.stringify(M);
}"""


def open_review(page):
    page.locator('#analysisMenu').click()
    page.locator('#controlOpen').click()
    expect(page.locator('#report')).to_be_visible()


def run():
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.set_default_timeout(20000)
        errors=[];page.on('pageerror',lambda err: errors.append(str(err)))
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(build())
        initial=page.evaluate(FIXTURE)
        open_review(page)
        expect(page.locator('#geoReviewSummary')).to_contain_text('2 kat · 6 eleman')
        expect(page.locator('[data-geometry-issue="SLAB_BARRIER"]')).to_contain_text('K1, K2')
        expect(page.locator('[data-geometry-kind="auto"]')).to_have_count(2)
        page.locator('#geoReviewScope').select_option('active')
        expect(page.locator('#geoReviewSummary')).to_contain_text('1 kat · 5 eleman')
        expect(page.locator('[data-geometry-kind="auto"]')).to_have_count(1)
        page.locator('#geoReviewFilter').select_option('auto')
        expect(page.locator('[data-geometry-kind="manual"]')).to_have_count(0)
        label_card=page.locator('[data-geometry-issue="DUPLICATE_LABEL"]')
        label_card.get_by_role('button',name='Planda göster').click()
        expect(page.locator('#report')).to_be_hidden()
        assert page.evaluate("()=>({fi,selected,view})")=={'fi':0,'selected':'c2','view':'form'}
        open_review(page)
        page.locator('#geoReviewFilter').select_option('all')
        toggle=page.get_by_role('button',name='Ad düzeltmesini önizle (1)',exact=True)
        toggle.click()
        expect(page.locator('#geoRepairPreview')).to_contain_text('S1 → S2')
        assert page.evaluate('()=>JSON.stringify(M)')==initial
        # A changed model invalidates already displayed preview.
        page.evaluate("()=>M.floors[0].e[1].name='S9'")
        page.locator('#geoRepairApply').click()
        assert page.evaluate('()=>M.floors[0].e[1].name')=='S9'
        assert page.evaluate('()=>history.length')==0
        page.evaluate("()=>M.floors[0].e[1].name='S1'")
        page.get_by_role('button',name='Yeniden kontrol').click()
        page.get_by_role('button',name='Ad düzeltmesini önizle (1)',exact=True).click()
        page.locator('#geoRepairApply').click()
        assert page.evaluate('()=>history.length')==1
        assert page.evaluate('()=>M.floors[0].e[1].name')=='S2'
        assert page.evaluate('()=>M.floors[1].e[0].name')==''
        assert page.evaluate('initial=>{const expected=JSON.parse(initial);expected.floors[0].e[1].name="S2";return JSON.stringify(M)===JSON.stringify(expected)}',initial)
        expect(page.locator('[data-geometry-issue="SLAB_BARRIER"]')).to_be_visible()
        page.get_by_role('button',name='Son işlemi geri al',exact=True).click()
        assert page.evaluate('()=>JSON.stringify(M)')==initial
        expect(page.locator('[data-geometry-kind="auto"]')).to_have_count(1)
        page.locator('[data-geometry-issue="SLAB_BARRIER"]').get_by_role('button',name='3B göster').click()
        assert page.evaluate('()=>({view,id:reviewFocus?.id})')=={'view':'3d','id':'d1'}
        assert not errors,errors
        browser.close()
        print('Mobile report scope, issue filter, plan/3D focus, stale preview rejection, atomic label-only apply and exact undo passed.')

if __name__=='__main__':
    run()
