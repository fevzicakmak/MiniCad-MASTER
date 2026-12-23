"""Real engineering-editor regression with synthetic inputs; no design result."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect
from build import build

FIXTURE = """()=>{
  M=validateProject(blankProject('Girdi sırası sentetik test'));
  activeId=null;fi=0;selected=null;tool='Seç';view='form';setup();fit();
  const e=engData(M),value=s=>s.type==='number'?(s.min===0?0:1):s.type==='select'?s.options[0]:s.type==='date'?'2025-01-01':'Sentetik kaynak — gerçek proje değil';
  // Model a previously saved project whose raw values are complete but have
  // not yet been reviewed in the new wizard. One identity field is incomplete.
  for(const spec of engSpecs(M)){
    const targets=spec.path==='floors'?M.floors.map(f=>f.design={}):[e[spec.path]];
    for(const obj of targets)for(const s of spec.fields)if(s.required!==false)obj[s.key]=value(s);
  }
  delete e.identity.sheet;
  e.hazard.designLevel='DD-2';e.hazard.levels['DD-2']={ss:0,s1:0,source:'Sentetik kaynak'};e.soil.waterDepth=0;
  for(const f of M.floors){f.design.diaphragm='Rijit';f.design.diaphragmSource='Sentetik kaynak';}
}"""


def run():
    html=build()
    assert 'MINICAD_ENGINEERING_SEQUENCE_BEGIN' in html
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.set_default_timeout(20000)
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})""")
        errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
        page.set_content(html)
        page.evaluate(FIXTURE)
        page.locator('#analysisMenu').click()
        page.locator('#engOpen').click()
        def step(path): return page.locator(f'#engSequenceTabs [data-eng-step="{path}"]')
        def status(count): expect(page.locator('#engSequenceStatus')).to_contain_text(f'{count}/8 giriş adımı')
        next_button=page.locator('#engSequenceNext')
        status(0)
        expect(next_button).to_be_disabled()
        expect(step('soil')).to_be_disabled()
        expect(step('hazard')).to_be_disabled()
        expect(page.locator('#engSequenceMissing')).to_contain_text('Pafta')
        page.locator('#eng-identity-sheet').fill('Sentetik pafta')
        expect(next_button).to_be_enabled()
        page.get_by_role('button',name='Taslağı kaydet',exact=True).click()
        status(0)
        expect(step('identity')).to_have_attribute('aria-current','step')
        expect(step('soil')).to_be_disabled() # filling/saving alone is not review
        next_button.click()
        status(1)
        expect(step('soil')).to_have_attribute('aria-current','step')
        expect(step('hazard')).to_be_disabled()
        expect(page.locator('#eng-soil-waterDepth')).to_have_value('0')
        page.locator('#eng-soil-waterDepth').fill('')
        expect(next_button).to_be_disabled()
        expect(page.locator('#engSequenceMissing')).to_contain_text('Su seviyesi derinliği')
        page.locator('#eng-soil-waterDepth').fill('0')
        expect(next_button).to_be_enabled()
        next_button.click()
        status(2)
        expect(step('hazard')).to_have_attribute('aria-current','step')
        for count,path in enumerate(('building','material','floors','system','boundary'),3):
            expect(next_button).to_be_enabled();next_button.click();status(count)
            expect(step(path)).to_have_attribute('aria-current','step')
        next_button.click();status(8)
        expect(page.locator('#engAnalyze')).to_be_disabled()
        assert page.evaluate('()=>engAnalysisGate().allowed') is False
        # Edit an earlier field without erasing downstream raw values. A draft
        # immediately restores locks; confirmation only opens the next step.
        step('soil').click()
        page.locator('#eng-soil-ks').fill('2')
        page.get_by_role('button',name='Taslağı kaydet',exact=True).click()
        status(1)
        expect(step('hazard')).to_be_disabled()
        assert page.evaluate('()=>engData().hazard.levels["DD-2"].source')=='Sentetik kaynak'
        next_button.click();status(2)
        expect(step('hazard')).to_contain_text('Yeniden gözden geçir')
        expect(page.locator('#eng-DD-2-source')).to_have_value('Sentetik kaynak')
        # A detached stale editor cannot write to the model if it was swapped.
        page.evaluate('()=>{M=clone(M); M.title="Başka sentetik proje"}')
        page.get_by_role('button',name='Taslağı kaydet',exact=True).click()
        expect(page.locator('.engError')).to_contain_text('Aktif proje veya model değişti')
        assert page.evaluate('()=>M.title')=='Başka sentetik proje'
        page.get_by_role('button',name='Kapat',exact=True).click()
        # The independent diagnostic route still opens and points to the
        # guided inputs; it cannot unlock the engineering final design gate.
        page.locator('#analysisMenu').click()
        page.locator('#miniProductStaticOpen').click()
        expect(page.locator('#miniEngineeringSequenceStatus')).to_contain_text('0/8 gözden geçirildi')
        page.get_by_role('button',name='Sıralı proje girdilerini aç',exact=True).click()
        expect(page.locator('#miniProductStatic')).to_be_hidden()
        expect(step('identity')).to_have_attribute('aria-current','step')
        expect(page.locator('#engAnalyze')).to_be_disabled()
        assert not errors,errors
        browser.close()
        print('Engineering wizard: real ordered input controls, required values, draft vs review, upstream relock, stale project refusal, separate diagnostic entry and final gate locked: PASS')

if __name__=='__main__':
    run()
