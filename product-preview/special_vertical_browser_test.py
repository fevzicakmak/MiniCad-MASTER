"""Real mobile-viewport Worker/form acceptance, using only an isolated synthetic long-span fixture."""
import json, os, shutil
from playwright.sync_api import sync_playwright, expect
from build import build
from browser_test import prepare_form

def main():
    html=build()
    key="id:'R1',title:'Tek katlı dikdörtgen',x:[0,400]"
    assert html.count(key)==1
    html=html.replace(key,key.replace('400','2e3'))
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(html)
        page.evaluate("()=>{activeId=null;M=validateProject(reference68a.project('R1'));fi=0;render()}")
        page.locator('#miniProductStaticOpen').click()
        prepare_form(page.locator('#miniStaticInputForm'))
        panel=page.locator('#miniProductDynamic')
        for key,value in dict(modeCount='8',SDS='1',SD1='.4',source='Sentetik düşey spektrum',verticalSource='Sentetik DTS 1',snowSource='Sentetik kar',earthSource='Perde yok').items():
            if key in ('verticalSource','snowSource','earthSource'):continue
            panel.locator(f'input[data-dynamic="{key}"]').fill(value)
        panel.locator('input[data-dynamic="confirm"]').check()
        panel.locator('input[data-dynamic="effects"]').check()
        panel.locator('input[data-dynamic="separateEffects"]').check()
        panel.locator('select[data-dynamic="effectsDTS"]').select_option('1')
        for key,value in dict(verticalSource='Sentetik DTS 1',snowSource='Sentetik kar',earthSource='Perde yok').items():
            panel.locator(f'input[data-dynamic="{key}"]').fill(value)
        for field in panel.locator('input[data-dynamic^="snow:"]').all(): field.fill('.6')
        run=panel.get_by_role('button',name='Dinamik tanıyı çalıştır',exact=True)
        download=panel.get_by_role('button',name='Dinamik tanı JSON indir',exact=True)
        run.click()
        expect(download).to_be_enabled(timeout=240000)
        section=panel.locator('[data-special-vertical]')
        expect(section).to_be_visible()
        expect(section).to_contain_text('R/I=1')
        expect(section).to_contain_text('tam birleşim değil')
        expect(section).to_contain_text('iki aramada eşleşen mod')
        expect(section).to_contain_text('Gözlenen yakın/tekrarlı özuzay')
        expect(section).to_contain_text('Aralıklı özdeğer sayımı')
        expect(section).to_contain_text('Temsil edilen K pozitif')
        expect(section).to_contain_text('2×2 pivotlu doğrulanmış kaydırma')
        expect(section).to_contain_text('Doğrulanan aralık boşluklarında')
        expect(section).to_contain_text('My koşullu toplam / kalan mod üst sınırı')
        with page.expect_download() as d: download.click()
        doc=json.loads(d.value.path().read_text())
        v=doc['specialVertical']
        assert v['status']=='PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC',v.get('reason',[(s['seed'],s.get('reason')) for s in v['systems']])
        assert v['candidateCount']==2 and len(v['systems'])==2 and not v['skipped']
        assert v['profile']['RoverI']==v['profile']['D']==1
        assert doc['additionalEffects']['status']=='BLOCKED_SPECIAL_VERTICAL_MODAL_REQUIRED'
        assert not any(v[k] for k in ('designAllowed','normVerified','verticalSpecialModalVerified','combinedContactVerified','combinationTransferAllowed'))
        assert all(s['status']=='PARTIAL_RETAINED_GLOBAL_MODES' and s['contactHash']==v['contactHash'] and s['parts'] for s in v['systems'])
        for s in v['systems']:
            tm=s['targetedModes']
            assert tm['status']=='MATCHED_RITZ_PARTIAL_SPECTRUM',tm.get('reason')
            assert tm['modes'] and tm['highCount']==40 and tm['lowCount']==32
            assert tm['contactHash']==s['contactHash'] and tm['geometryHash']==s['geometryHash']
            assert isinstance(tm['clusters'],list) and tm['matchedClusterCount']==sum(c['status']=='MATCHED' for c in tm['clusters'])
            assert not tm['clusterCompleteMultiplicityVerified']
            assert not tm['completeModeSetVerified'] and not tm['omittedStationForceBoundVerified'] and not tm['combinationTransferAllowed']
            assert tm['matchedClusterCount']>=1
            ir=tm['inertia']
            assert ir['stiffness']['intervalVerified'] and ir['stiffness']['negative']==0 and ir['outsideSpectrumLongPeriodCount']==0
            assert ir['matchedBracketCount']>=8 and ir['certifiedDoublePivotShifts']>0 and ir['minimumEigenvaluesInVerifiedGaps']>=1 and not ir['completeModeSetVerified'] and not ir['clusterCompleteMultiplicityVerified']
            assert all(c['conditionalForceBound']['scope']=='CONDITIONAL_IN_DOMAIN_TOTAL_AND_TAIL' and not c['conditionalForceBound']['omittedStationForceBoundVerified'] for p in tm['records'] for st in p['stations'] for c in st['components'])
            assert len(tm['records'])==len(s['parts']) and tm['highReturned']==len(tm['modes'])+len(tm['excluded'])
        for s in v['systems']:
            for p in s['parts']:
                for st in p['stations']:
                    for c in st['components']:
                        assert abs(c['partialMax']-(c['staticValue']+.3*c['fullCqc']))<1e-8
                        assert abs(c['partialMin']-(c['staticValue']-.3*c['fullCqc']))<1e-8
        panel.locator('input[data-dynamic="SDS"]').fill('1.1')
        expect(download).to_be_disabled()
        expect(section).to_be_hidden()
        browser.close()
        print('Long Chromium: real form/Worker, two special candidates, locked station arithmetic, stale spectrum invalidation')
if __name__=='__main__': main()
