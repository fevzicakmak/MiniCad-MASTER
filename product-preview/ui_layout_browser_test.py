"""Mobile UI regression: tool grouping, floor copy, library and selected deletion.

Use --static ONLY for markup/source checks if no real browser is installed.
Default mode runs actual browser interactions against a freshly generated build.
No real customer model is loaded or modified.
"""
import os
import json
import re
import shutil
import sys
from collections import Counter
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright, expect
from build import build
from browser_test import open_static

EXPECTED_TOOLS=['Seç','Aks','Kolon','Kiriş','Perde','Döşeme','Boşluk','Çıkma','Temel','Parapet']
ANALYSIS_IDS=['amOpen','engOpen','controlOpen','logOpen','miniProductStaticOpen']

class Ids(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=Counter()
    def handle_starttag(self,tag,attrs):
        key=dict(attrs).get('id')
        if key:
            self.ids[key]+=1

def static_contract(html):
    p=Ids()
    p.feed(html)
    for key in ['tools','panel','manager','addfloor','projectMenu','analysisMenu','analysisActions']:
        assert p.ids[key]==1, f'{key}: {p.ids[key]} occurrence(s) in initial markup'
    assert p.ids['copy']==0, 'Redundant top-level #copy retained'
    # Model tool order must come from the actual setup() source. Script strings
    # for Worker exports are not initial HTML elements and must not count as IDs.
    names=re.search(r'const names\s*=\s*\[([^\]]+)\]',html)
    assert names, 'Model tool array missing'
    assert re.findall(r"['\"]([^'\"]+)['\"]",names.group(1))==EXPECTED_TOOLS,names.group(1)
    for key in ANALYSIS_IDS:
        assert key in html, f'{key}: action source missing'
        assert p.ids[key]<=1, f'{key}: duplicate initial ID'
    # This check cannot establish computed visibility, button wiring or behavior.
    print('STATIC ONLY: build, unique initial control IDs, toolbar source order and action declarations passed.')

def close_manager(page):
    mgr=page.locator('#manager')
    if mgr.is_visible():
        mgr.get_by_role('button',name='Kapat',exact=True).first.click()
        expect(mgr).to_be_hidden()

def analysis_open(page):
    actions=page.locator('#analysisActions')
    menu=page.locator('#analysisMenu')
    if not actions.is_visible():
        menu.click()
    expect(actions).to_be_visible()
    expect(menu).to_have_attribute('aria-expanded','true')
    expect(menu).to_have_attribute('aria-controls','analysisActions')
    for key in ANALYSIS_IDS:
        locator=actions.locator('#'+key)
        expect(locator).to_have_count(1)
        expect(locator).to_be_visible()
        expect(locator).to_be_enabled()
    return actions

def analysis_close(page):
    if page.locator('#analysisActions').is_visible():
        page.locator('#analysisMenu').click()
    expect(page.locator('#analysisActions')).to_be_hidden()
    expect(page.locator('#analysisMenu')).to_have_attribute('aria-expanded','false')

def assert_widths(page,width):
    dimensions=page.evaluate("""()=>{
        const toolbar=document.querySelector('#tools'),r=toolbar.getBoundingClientRect();
        const manager=document.querySelector('#manager');
        return {
            viewport:window.innerWidth,doc:document.documentElement.scrollWidth,
            body:document.body.scrollWidth,toolbar:toolbar.scrollWidth,client:toolbar.clientWidth,
            buttonRects:Array.from(toolbar.querySelectorAll('button')).map(b=>{
                const t=b.getBoundingClientRect();
                return {name:b.textContent,left:t.left-r.left,right:t.right-r.left,width:t.width,height:t.height,top:t.top-r.top};
            }),
            managerRect:manager.hidden?null:{left:manager.getBoundingClientRect().left,right:manager.getBoundingClientRect().right}
        };
    }""")
    assert abs(dimensions['viewport']-width)<=1,dimensions
    assert dimensions['doc']<=width+1 and dimensions['body']<=width+1,dimensions
    assert dimensions['toolbar']<=dimensions['client']+1,dimensions
    assert all(x['width']>0 and x['left']>=-1 and x['right']<=dimensions['client']+1 for x in dimensions['buttonRects']),dimensions
    buttons=dimensions['buttonRects']
    assert len(buttons)==len(EXPECTED_TOOLS),dimensions
    # A responsive strip may change the number of rows, not the button sizes.
    assert max(x['width'] for x in buttons)-min(x['width'] for x in buttons)<=1,dimensions
    assert max(x['height'] for x in buttons)-min(x['height'] for x in buttons)<=1,dimensions
    if dimensions['managerRect'] is not None:
        assert dimensions['managerRect']['left']>=-1 and dimensions['managerRect']['right']<=width+1,dimensions

def assert_context_alignment(page,width,height):
    # Exercise the real controls for each modelling mode, not just the empty
    # initial selection. Horizontal scrolling of a populated compact panel is
    # intentional; unequal control heights or row baselines are not.
    wide=width>=840 and height>=510
    upper=page.evaluate("""()=>{
        const boxes=selector=>Array.from(document.querySelectorAll(selector)).map(el=>{
            const r=el.getBoundingClientRect();return {w:r.width,h:r.height,t:r.top,b:r.bottom,l:r.left,r:r.right};
        });
        return {header:boxes('header > button'),floor:boxes('#floorWrap,#addfloor'),views:boxes('#views > button')};
    }""")
    for group in upper.values():
        assert all(x['l']>=-1 and x['r']<=width+1 and x['h']>0 for x in group),upper
        assert max(x['h'] for x in group)-min(x['h'] for x in group)<=1,upper
    # Header labels may have different intrinsic widths; the three view
    # tabs and the two icon actions are equal-width groups by design.
    for group in (upper['views'][:3],upper['views'][3:]):
        assert max(x['w'] for x in group)-min(x['w'] for x in group)<=1,upper
    rows=page.locator('#tools').evaluate("""el=>new Set([...el.querySelectorAll('button')].map(b=>Math.round(b.getBoundingClientRect().top))).size""")
    assert rows==(1 if wide or (width>=650 and height<=470) else 2),(width,height,rows)
    for tool in EXPECTED_TOOLS:
        page.locator('#tools').get_by_role('button',name=tool,exact=True).click()
        sizes=page.locator('#panel').evaluate("""p=>{
            const r=p.getBoundingClientRect();
            const controls=[...p.querySelectorAll('input,select,button')].map(e=>{
                const q=e.getBoundingClientRect();return {tag:e.tagName,w:q.width,h:q.height,t:q.top,b:q.bottom,l:q.left,r:q.right,name:e.id||e.textContent};
            }).filter(x=>x.w>0&&x.h>0);
            return {l:r.left,r:r.right,client:p.clientWidth,scroll:p.scrollWidth,controls};
        }""")
        controls=sizes['controls']
        assert sizes['l']>=-1 and sizes['r']<=width+1,(tool,sizes)
        assert all(abs(x['h']-44)<=1 and x['w']>=43 for x in controls),(tool,sizes)
        for i,a in enumerate(controls):
            for b in controls[i+1:]:
                # Controls sharing a physical row must line up at their bottoms.
                if min(a['b'],b['b'])-max(a['t'],b['t'])>1:
                    assert abs(a['b']-b['b'])<=1,(tool,sizes)
        if not wide:
            assert all(abs(x['w']-68)<=1 for x in controls if x['tag']=='INPUT'),(tool,sizes)
            if sizes['scroll']>sizes['client']+1:
                reachable=page.locator('#panel').evaluate("""p=>{
                    p.scrollLeft=p.scrollWidth;
                    const max=Math.max(...[...p.querySelectorAll('input,select,button')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0).map(r=>r.right));
                    const ok=max<=p.getBoundingClientRect().right+1;p.scrollLeft=0;return ok;
                }""")
                assert reachable,(tool,sizes)
        else:
            assert sizes['scroll']<=sizes['client']+1,(tool,sizes)
        assert_widths(page,width)
    page.locator('#tools').get_by_role('button',name='Seç',exact=True).click()

def responsive_viewports(browser,html):
    for width,height,mobile in [(320,568,True),(375,667,True),(390,844,True),(667,375,True),(844,390,True),(768,1024,True),(1024,768,False)]:
        page=browser.new_page(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile)
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{
            getItem:()=>null,setItem:()=>{},removeItem:()=>{}
        }})""")
        page.set_content(html)
        expect(page.locator('#tools')).to_be_visible()
        assert [x.strip() for x in page.locator('#tools button:visible').all_text_contents()]==EXPECTED_TOOLS
        assert_widths(page,width)
        assert_context_alignment(page,width,height)
        page.locator('#addfloor').click()
        mgr=page.locator('#manager')
        expect(mgr.get_by_role('heading',name='Kat yönetimi',exact=True)).to_be_visible()
        assert_widths(page,width)
        mgr.get_by_role('button',name='Kat kopyala',exact=True).click()
        expect(mgr.locator('.copyFlow')).to_be_visible()
        assert_widths(page,width)
        close_manager(page)
        analysis_open(page)
        assert_widths(page,width)
        page.keyboard.press('Escape')
        expect(page.locator('#analysisActions')).to_be_hidden()
        expect(page.locator('#analysisMenu')).to_have_attribute('aria-expanded','false')
        assert_widths(page,width)
        page.close()
        print(f'{width}×{height}: equal tool cells, aligned upper and contextual controls, no page overflow; floor manager/copy and analysis menu fit.')

def run_browser(html):
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True,is_mobile=True,has_touch=True)
        page.set_default_timeout(20000)
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{
            getItem:()=>null,setItem:()=>{},removeItem:()=>{}
        }})""")
        errors=[]
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.set_content(html)
        # Use a single isolated synthetic column: no slab/beam dependency to
        # mask the contextual-delete UI or trigger an intentionally blocked deletion.
        fixture=page.evaluate("""()=>{
            const m=reference68a.project('R1');
            const col=m.floors[0].e.find(e=>e.type==='Kolon');
            m.floors[0].e=[col];m.title='UI regresyon';M=validateProject(m);
            activeId=null;fi=0;selected=null;tool='Seç';view='form';setup();fit();
            return {id:col.id,floorCount:M.floors.length,name:col.name};
        }""")
        assert fixture['floorCount']==1
        tools=page.locator('#tools button:visible')
        assert [x.strip() for x in tools.all_text_contents()]==EXPECTED_TOOLS
        expect(page.locator('#copy')).to_have_count(0)
        analysis_close(page)
        expect(page.locator('#panel .deleteSelected:visible')).to_have_count(0)
        # Actual analysis menu routes, not merely selector existence.
        analysis_open(page).locator('#amOpen').click()
        mgr=page.locator('#manager')
        expect(mgr).to_be_visible()
        expect(mgr.get_by_role('heading',name='Analitik ön model',exact=True)).to_be_visible()
        close_manager(page)
        analysis_open(page).locator('#engOpen').click()
        expect(mgr).to_be_visible()
        expect(mgr.get_by_role('heading',name='Proje ve analiz ayarları',exact=True)).to_be_visible()
        close_manager(page)
        analysis_open(page).locator('#controlOpen').click()
        expect(page.locator('#report')).to_be_visible()
        page.locator('#report').get_by_role('button',name='Kapat',exact=True).first.click()
        expect(page.locator('#report')).to_be_hidden()
        analysis_open(page).locator('#logOpen').click()
        expect(mgr.get_by_role('heading',name='Hata ve işlem kütüğü',exact=True)).to_be_visible()
        close_manager(page)
        open_static(page)
        expect(page.locator('#miniProductStatic')).to_be_visible()
        # The one-column model deliberately has no raft; the existing safety
        # gate must reject form creation while still opening the live analysis.
        expect(page.locator('#miniStaticInputForm')).to_have_count(0)
        expect(page.locator('#miniProductStatic')).to_contain_text('radye')
        page.get_by_role('button',name='Modele dön',exact=True).click()
        expect(page.locator('#miniProductStatic')).to_be_hidden()
        analysis_close(page)
        # The existing library remains reachable through Proje, without
        # duplicating project operations on the main modelling toolbar.
        page.locator('#projectMenu').click()
        expect(mgr.get_by_role('heading',name='Açık proje',exact=True)).to_be_visible()
        expect(mgr.get_by_role('heading',name='Kayıtlı projeler',exact=True)).to_be_visible()
        for label in ['Yeni proje','Kaydet','Farklı kaydet','Dosyadan aç','Dosyaya yedekle']:
            expect(mgr.get_by_role('button',name=label,exact=True)).to_be_visible()
        # The advertised JSON backup is a download, not an alias for local save.
        with page.expect_download() as downloaded:
            mgr.get_by_role('button',name='Dosyaya yedekle',exact=True).click()
        with open(downloaded.value.path(),encoding='utf-8') as f:
            backup=json.load(f)
        assert backup['title']=='UI regresyon' and len(backup['floors'][0]['e'])==1
        mgr.get_by_role('button',name='Proje ayarları',exact=True).click()
        with page.expect_download() as downloaded:
            mgr.get_by_role('button',name='JSON yedekle',exact=True).click()
        assert downloaded.value.suggested_filename.endswith('.statik.json')
        with page.expect_file_chooser() as chooser:
            mgr.get_by_role('button',name='JSON aç',exact=True).click()
        assert chooser.value.element.get_attribute('id')=='file'
        close_manager(page)
        # Both floor creation and copying now live under one entry point.
        page.locator('#addfloor').click()
        expect(mgr).to_be_visible()
        expect(mgr.get_by_role('button',name='Katlar',exact=True)).to_be_visible()
        expect(mgr.get_by_role('button',name='Kat kopyala',exact=True)).to_be_visible()
        for label in ['Üste ekle','Alta ekle','Katı sil']:
            expect(mgr.get_by_role('button',name=label,exact=True)).to_be_visible()
        mgr.get_by_role('button',name='Üste ekle',exact=True).click()
        assert page.evaluate("()=>M.floors.length")==2
        assert page.evaluate("()=>M.floors[1].e.length")==0
        mgr.get_by_role('button',name='Kat kopyala',exact=True).click()
        expect(mgr.locator('.copyFlow')).to_be_visible()
        mgr.get_by_role('combobox',name='Kaynak kat',exact=True).select_option('0')
        mgr.get_by_role('button',name='Üst katlar',exact=True).click()
        go=mgr.locator('.copyGo')
        expect(go).to_be_enabled()
        go.click()
        assert page.evaluate("()=>M.floors.map(f=>f.e.map(e=>e.type))")==[['Kolon'],['Kolon']]
        ids=page.evaluate("()=>M.floors.map(f=>f.e[0].id)")
        assert ids[0]==fixture['id'] and ids[1]!=ids[0],ids
        close_manager(page)
        # Select the copied element with the actual canvas/pointer action.
        page.locator('#tools').get_by_role('button',name='Seç',exact=True).click()
        expect(page.locator('#panel .deleteSelected:visible')).to_have_count(0)
        page.locator('#floor').select_option('1')
        page.evaluate("()=>fit()")
        # Calculate the centre from its displayed projected polygon, not
        # an element index or magic coordinate; click the visible canvas.
        point=page.evaluate("""()=>{
            const e=M.floors[fi].e[0],p=shape(e).map(xy);
            return {x:p.reduce((s,v)=>s+v[0],0)/p.length,y:p.reduce((s,v)=>s+v[1],0)/p.length};
        }""")
        page.locator('#c').click(position=point)
        assert page.evaluate("()=>selected")==ids[1]
        delete=page.locator('#panel').get_by_role('button',name='Seçili elemanı sil',exact=True)
        expect(delete).to_be_visible()
        expect(delete).to_be_enabled()
        received=[]
        def confirm(dialog):
            received.append(dialog.type)
            dialog.accept()
        page.once('dialog',confirm)
        delete.click()
        assert received==['confirm'],received
        assert page.evaluate("()=>M.floors.map(f=>f.e.length)")==[1,0]
        expect(page.locator('#panel .deleteSelected:visible')).to_have_count(0)
        assert [x.strip() for x in page.locator('#tools button:visible').all_text_contents()]==EXPECTED_TOOLS
        assert not errors,errors
        page.close()
        responsive_viewports(browser,html)
        browser.close()
        print('390×844 mobile browser: toolbar + accessible analysis menu / library / floor copy / contextual deletion passed.')

if __name__=='__main__':
    html=build()
    static_contract(html)
    if '--static' not in sys.argv[1:]:
        run_browser(html)
