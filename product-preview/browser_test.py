"""Real browser acceptance: form -> existing worker -> inspect/download, no design unlock."""
import os, json, shutil
from playwright.sync_api import sync_playwright, expect
from build import build
def open_static(page):
    """The active-analysis entry now lives in the collapsible top menu."""
    entry=page.locator('#miniProductStaticOpen')
    if not entry.is_visible():
        page.locator('#analysisMenu').click()
    expect(entry).to_be_visible()
    entry.click()

def prepare_form(form):
    for key,val in {'source':'Sentetik tarayıcı kabul testi','h':'200','psi':'.3','bulkE':'30000','bulkNu':'.2','bulkGamma':'25','bulkLineG':'0','bulkLineQ':'0','bulkSurfaceG':'1','bulkSurfaceQ':'2'}.items():
        form.locator(f'input[data-field="{key}"]').first.fill(val)
    form.get_by_role('button',name='Dolu ortak değerleri elemanlara uygula').click()
    form.locator('input[data-field="mass"]').check()
    form.locator('input[data-field="confirm"]').check()
    for key,val in {'ks':'20000','kx':'10000','ky':'10000'}.items():
        form.locator(f'input[data-field="{key}"]').fill(val)
    form.get_by_role('button',name='Analiz girdilerini hazırla').click()

def check_column_lab(page,inspector,element,ready,batch_doc,rectangular=False):
    # The experiment must use an actual selected model column, load case, analytical part and station.
    column=element.locator('option').evaluate_all("opts=>opts.find(o=>o.textContent.startsWith('column ·')).value")
    element.select_option(column)
    expect(ready).to_be_enabled(timeout=30000)
    lab=inspector.locator('[aria-label="Kolon kesit laboratuvarı"]')
    expect(lab).to_be_visible()
    part=lab.get_by_role('combobox',name='Kolon analitik parçası',exact=True)
    part_id=part.locator('option').evaluate_all('opts=>opts.find(o=>o.value&&!o.disabled).value')
    part.select_option(part_id)
    station=lab.locator('[aria-label="Kolon kesit konumu (0–1)"]')
    station.fill('.37')
    run=lab.get_by_role('button',name='Kolon kesitini incele (laboratuvar)',exact=True)
    result=lab.locator('[aria-label="Kolon laboratuvarı sonucu"]')
    lab_download=lab.get_by_role('button',name='Kolon laboratuvarı JSON indir',exact=True,include_hidden=True)
    expect(lab_download).to_be_disabled()
    run.click()
    expect(result).to_contain_text('RED')
    expect(lab_download).to_be_disabled()
    for name,val in {'Beton dayanımı (MPa)':'20','Çelik dayanımı (MPa)':'365','Çelik elastisite modülü (MPa)':'200000','Basınç bloğu k':'.82','Beton sınır gerinimi':'.003','Beton yüzü–çubuk dışı (mm)':'35','Çubuk çapı (mm)':'16','Malzeme ve donatı kaynağı':'Sentetik laboratuvar kabul testi'}.items():
        lab.locator(f'[aria-label="{name}"]').fill(val)
    lab.get_by_role('checkbox',name='Laboratuvar girdilerini beyan ediyorum',exact=True).check()
    layout=lab.get_by_role('combobox',name='Çubuk sıra düzeni',exact=True)
    nx=lab.locator('[aria-label="Kesit x yönünde çubuk adedi"]')
    ny=lab.locator('[aria-label="Kesit y yönünde çubuk adedi"]')
    n=lab.locator('[aria-label="Her kenardaki çubuk adedi"]')
    if rectangular:
        expect(layout).to_have_value('separate')
        expect(layout.locator('option[value="equal"]')).to_be_disabled()
        expect(n).to_be_hidden()
        nx.fill('3')
        run.click()
        expect(result).to_contain_text('RED')
        expect(lab_download).to_be_disabled()
        ny.fill('4')
    else:
        expect(layout).to_have_value('equal')
        expect(nx).to_be_hidden()
        expect(ny).to_be_hidden()
        n.fill('3')
    run.click()
    expect(lab_download).to_be_enabled(timeout=120000)
    expect(result).to_contain_text('48 açılı örnek')
    expect(result).to_contain_text('tasarım kilitli')
    with page.expect_download() as d:
        lab_download.click()
    lab_doc=json.loads(d.value.path().read_text())
    demand=lab_doc['demand']
    assert lab_doc['scope']=='COLUMN_N_MM_LAB_ONLY' and lab_doc['designAllowed'] is False and lab_doc['rcDesignAllowed'] is False
    assert demand['elementId']==column and demand['partId']==part_id and demand['caseId']=='GQ' and demand['weights']=={'G':1,'Q':1}
    assert demand['station']['s']==.37 and demand['replayResidual']<1e-8 and demand['designAllowed'] is False
    assert demand['sameEngineReplay'] is True and demand['independentSolverVerified'] is False
    assert demand['geometry']['geometryVerified'] is True
    if rectangular:
        g=demand['geometry']
        assert (g['b'],g['h'],g['rotationDeg'])==(400,550,90)
        assert (lab_doc['material']['nx'],lab_doc['material']['ny'])==(3,4)
        assert max(abs(a-b) for row,expected in zip(g['labAxes'],[[0,1,0],[-1,0,0],[0,0,1]]) for a,b in zip(row,expected))<1e-8
    else:
        assert lab_doc['material']['nx']==lab_doc['material']['ny']==3
    # Independent equation check from the downloaded batch frame's actual load/force data.
    frame=next(f for r in batch_doc['results'] if r['caseId']=='GQ' for f in r['frames'] if f['id']==part_id)
    x=.37*frame['sectionLoad']['lengthM']
    qx,qy,qz=frame['sectionLoad']['qLocalKNm']
    N,Vy,Vz,T,My,Mz=frame['I']
    signed=[N-qx*x,Vy-qy*x,Vz-qz*x,T,My+Vz*x-qz*x*x/2,Mz-Vy*x+qy*x*x/2]
    assert len(demand['signed'])==6 and all(abs(a-b)<1e-7 for a,b in zip(signed,demand['signed']))
    assert len(lab_doc['ring'])==48 and all(abs(r['N']-demand['mapped']['N'])<1e-6 for r in lab_doc['ring'])
    if rectangular:
        return lab_download
    station.fill('.5')
    expect(lab_download).to_be_disabled()
    expect(result).not_to_contain_text('48 açılı örnek')
    run.click()
    expect(lab_download).to_be_enabled(timeout=120000)
    return lab_download

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(build())
        page.evaluate("()=>{activeId=null;M=validateProject(reference68a.project('R1'));fi=0;render()}")
        open_static(page)
        form=page.locator('#miniStaticInputForm')
        expect(form).to_be_visible()
        expect(page.locator('#active-gravity-69j')).to_be_hidden()
        page.get_by_role('button',name='Analiz girdilerini hazırla',exact=True).click()
        expect(page.locator('#miniProductStatic [role=status]').first).to_contain_text('Eksik/geçersiz')
        prepare_form(form)
        p=page.locator('#active-gravity-69j')
        expect(p).to_be_visible()
        assert page.locator('#miniProductStatic #punching-report-69j').count()==0
        expect(p.get_by_role('textbox',name='Aktif proje analiz girdileri',exact=True)).to_be_hidden()
        expect(p.get_by_role('button',name='Aktif proje girdi şablonu',exact=True,include_hidden=True)).to_be_hidden()
        # Normal row entry is the default, with no silently chosen weights.
        editor=p.locator('[data-product-case-editor]')
        rows=editor.locator('[data-case-row]')
        batch_input=p.locator('textarea[aria-label="Aktif statik yük durumları JSON"]')
        add=editor.get_by_role('button',name='Yük durumu ekle',exact=True)
        expect(rows).to_have_count(1)
        expect(batch_input).to_be_hidden()
        assert json.loads(batch_input.input_value())==[{'id':'','G':None,'Q':None}]
        expect(rows.first.get_by_role('button',name='Yük durumunu sil 1',exact=True)).to_be_disabled()
        rows.first.locator('[data-case-field="id"]').fill('Manual')
        rows.first.locator('[data-case-field="G"]').fill('1.25')
        rows.first.locator('[data-case-field="Q"]').fill('-0.25')
        assert json.loads(batch_input.input_value())==[{'id':'Manual','G':1.25,'Q':-.25}]
        rows.first.locator('[data-case-field="Q"]').fill('')
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        expect(p.locator('pre[role=status]').nth(1)).to_contain_text('G/Q katsayı sınırı')
        p.get_by_role('button',name='G / G+Q deney durumlarını hazırla',exact=True).click()
        cases=json.loads(batch_input.input_value())
        assert cases==[{'id':'G','G':1,'Q':0},{'id':'GQ','G':1,'Q':1}]
        expect(rows).to_have_count(2)
        expect(rows.nth(0).locator('[data-case-field="id"]')).to_have_value('G')
        expect(rows.nth(0).locator('[data-case-field="Q"]')).to_have_value('0')
        expect(rows.nth(1).locator('[data-case-field="id"]')).to_have_value('GQ')
        expect(rows.nth(1).locator('[data-case-field="Q"]')).to_have_value('1')
        rows.nth(1).locator('[data-case-field="id"]').fill('G')
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        expect(p.locator('pre[role=status]').nth(1)).to_contain_text('Benzersiz yük durumu kimliği gerekli')
        rows.nth(1).locator('[data-case-field="id"]').fill('GQ')
        for i in range(6):
            add.click()
        expect(rows).to_have_count(8)
        expect(add).to_be_disabled()
        assert json.loads(batch_input.input_value())[-1]=={'id':'','G':None,'Q':None}
        for i in range(8,2,-1):
            rows.last.get_by_role('button',name=f'Yük durumunu sil {i}',exact=True).click()
        expect(rows).to_have_count(2)
        expect(add).to_be_enabled()
        assert json.loads(batch_input.input_value())==cases
        p.get_by_role('button',name='Aktif projeyi statik çöz',exact=True).click()
        download=p.get_by_role('button',name='Aktif statik tanı JSON indir',exact=True)
        expect(download).to_be_enabled(timeout=120000)
        summary=p.locator('[data-product-summary="single"]')
        expect(summary).to_be_visible()
        expect(summary).to_contain_text('En büyük mutlak düşey deplasman')
        expect(summary).to_contain_text('Kesin tasarım kapalı')
        with page.expect_download() as d:
            download.click()
        doc=json.loads(d.value.path().read_text())
        assert doc['designAllowed'] is False and doc['equilibriumError']<1e-7
        assert len(doc['frames']) and len(doc['shells'])
        p.get_by_role('button',name='Tekil statik sonucu incele',exact=True).click()
        expect(page.locator('#active-static-inspector-69j')).to_be_visible(timeout=30000)
        # Exercise the actual multi-case Worker, download and result inspector.
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        batch_download=p.get_by_role('button',name='Yük durumları tanı JSON indir',exact=True)
        expect(batch_download).to_be_enabled(timeout=120000)
        batch_summary=p.locator('[data-product-summary="batch"]')
        expect(batch_summary).to_be_visible()
        expect(batch_summary).to_contain_text('G · G=1 / Q=0')
        expect(batch_summary).to_contain_text('GQ · G=1 / Q=1')
        expect(batch_summary).to_contain_text('Kesin tasarım kapalı')
        with page.expect_download() as d:
            batch_download.click()
        batch_doc=json.loads(d.value.path().read_text())
        assert batch_doc['designAllowed'] is False and batch_doc['cases']==cases
        assert [r['caseId'] for r in batch_doc['results']]==['G','GQ']
        assert all(r['designAllowed'] is False and 0<=r['equilibriumError']<1e-7 for r in batch_doc['results'])
        p.get_by_role('button',name='Çoklu statik sonuçları incele',exact=True).click()
        inspector=p.locator('#active-static-inspector-69j')
        ready=inspector.get_by_role('button',name='MPC bağlantı tepkilerini incele (aday)',exact=True)
        expect(ready).to_be_enabled(timeout=30000)
        case=inspector.get_by_role('combobox',name='İnceleme yük durumu',exact=True)
        expect(case).to_have_value('G')
        case.select_option('GQ')
        expect(ready).to_be_enabled(timeout=30000)
        expect(case).to_have_value('GQ')
        element=inspector.get_by_role('combobox',name='İnceleme elemanı',exact=True)
        alternate=element.locator('option').evaluate_all('(opts)=>opts.find(o=>!o.selected).value')
        element.select_option(alternate)
        expect(ready).to_be_enabled(timeout=30000)
        expect(element).to_have_value(alternate)
        expect(case).to_have_value('GQ')
        lab_download=check_column_lab(page,inspector,element,ready,batch_doc)
        expect(batch_download).to_be_enabled()
        expect(download).to_be_enabled()
        # Editing only the batch invalidates its receipt/inspection, not the single.
        rows.nth(1).locator('[data-case-field="G"]').fill('0')
        expect(batch_download).to_be_disabled()
        expect(batch_summary).to_be_hidden()
        expect(inspector).to_be_hidden()
        expect(lab_download).to_be_disabled()
        expect(download).to_be_enabled()
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        expect(p.locator('pre[role=status]').nth(1)).to_contain_text('G/Q katsayı sınırı')
        expect(batch_download).to_be_disabled()
        # The expert input remains synchronized, and malformed JSON cannot silently reuse old rows.
        editor.get_by_text('Teknik yük durumu JSON düzenleyicisi',exact=True).click()
        expect(batch_input).to_be_visible()
        batch_input.fill('not JSON')
        expect(rows).to_have_count(0)
        expect(add).to_be_disabled()
        expect(batch_input).to_have_value('not JSON')
        expect(editor.get_by_role('button',name='Boş yük durumu ile yeniden başla',exact=True)).to_be_visible()
        batch_input.fill(json.dumps([{'id':'Q','G':0,'Q':1}]))
        expect(rows).to_have_count(1)
        expect(rows.first.locator('[data-case-field="id"]')).to_have_value('Q')
        expect(rows.first.locator('[data-case-field="G"]')).to_have_value('0')
        expect(rows.first.locator('[data-case-field="Q"]')).to_have_value('1')
        expect(download).to_be_enabled()
        p.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        expect(p.locator('pre[role=status]').nth(1)).to_contain_text('G/Q katsayı sınırı')
        form.locator('input[data-field="psi"]').fill('.4')
        expect(p).to_be_hidden()
        # Role queries exclude hidden ancestors by default; verify actual DOM state.
        for name in ['Aktif statik tanı JSON indir','Yük durumları tanı JSON indir','Tekil statik sonucu incele','Çoklu statik sonuçları incele']:
            hidden_button=p.get_by_role('button',name=name,exact=True,include_hidden=True)
            expect(hidden_button).to_have_count(1)
            expect(hidden_button).to_be_disabled()
            expect(hidden_button).to_be_hidden()
        expect(summary).to_be_hidden()
        expect(batch_summary).to_be_hidden()
        expect(inspector).to_be_hidden()
        expect(p.locator('..')).to_be_hidden()
        # Launch and leave in the same event turn, so a pending Worker must be terminated synchronously.
        for action in ['Güncel projeden form oluştur','Modele dön']:
            prepare_form(form)
            expect(p).to_be_visible()
            lifecycle=page.evaluate('''action=>{
                const panel=document.querySelector('#miniProductStatic #active-gravity-69j');
                const button=(root,name)=>Array.from(root.querySelectorAll('button')).find(b=>b.textContent===name);
                const old=Worker.prototype.terminate;let terminated=0;
                Worker.prototype.terminate=function(){terminated++;return old.call(this)};
                try{
                    button(panel,'Aktif projeyi statik çöz').click();
                    const running=!button(panel,'Statik hesabı iptal et').disabled;
                    button(document.querySelector('#miniProductStatic'),action).click();
                    return {running,terminated,detached:!panel.isConnected};
                }finally{Worker.prototype.terminate=old}
            }''',action)
            assert lifecycle['running'] and lifecycle['terminated']>=1 and lifecycle['detached'],lifecycle
            if action=='Modele dön':
                expect(page.locator('#miniProductStatic')).to_be_hidden()
                open_static(page)
            expect(form).to_be_visible()
            expect(p).to_be_hidden()
            expect(form.locator('input[data-field="source"]').first).to_have_value('')
            assert page.locator('#miniProductStatic [data-product-summary]:visible').count()==0
        page.get_by_role('button',name='Modele dön',exact=True).click()
        expect(page.locator('#miniProductStatic')).to_be_hidden()
        # Separate rotated rectangular model; the browser must expose nx/ny and
        # must not run if either count is absent.
        rect_page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        rect_page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        rect_page.set_content(build())
        rect_page.evaluate("()=>{activeId=null;const model=reference68a.project('R1');for(const f of model.floors)for(const e of f.e)if(e.type==='Kolon'){e.w=40;e.h=55;e.rot=90;e.grabX=20;e.grabY=27.5};M=validateProject(model);fi=0;render()}")
        open_static(rect_page)
        prepare_form(rect_page.locator('#miniStaticInputForm'))
        rect_panel=rect_page.locator('#active-gravity-69j')
        rect_panel.get_by_role('button',name='G / G+Q deney durumlarını hazırla',exact=True).click()
        rect_panel.get_by_role('button',name='Yük durumlarını ayrı ayrı çöz',exact=True).click()
        rect_download=rect_panel.get_by_role('button',name='Yük durumları tanı JSON indir',exact=True)
        expect(rect_download).to_be_enabled(timeout=120000)
        with rect_page.expect_download() as d:
            rect_download.click()
        rect_doc=json.loads(d.value.path().read_text())
        rect_panel.get_by_role('button',name='Çoklu statik sonuçları incele',exact=True).click()
        rect_inspector=rect_page.locator('#active-static-inspector-69j')
        rect_ready=rect_inspector.get_by_role('button',name='MPC bağlantı tepkilerini incele (aday)',exact=True)
        expect(rect_ready).to_be_enabled(timeout=30000)
        rect_inspector.get_by_role('combobox',name='İnceleme yük durumu',exact=True).select_option('GQ')
        expect(rect_ready).to_be_enabled(timeout=30000)
        check_column_lab(rect_page,rect_inspector,rect_inspector.get_by_role('combobox',name='İnceleme elemanı',exact=True),rect_ready,rect_doc,rectangular=True)
        browser.close()
        print('R1 mobile viewport: editable 1–8 load cases, JSON fallback, single/batch worker, locked downloads, case/element inspection, square/rotated rectangular column lab demand/receipt/invalidation, Q-only rejection, scoped invalidation, synchronous Worker cleanup and fresh reopen')
if __name__=='__main__': main()
