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
        for key in ('reduction','scale','physicalBase','eccentric','fullEccentric'):
            panel.locator(f'input[data-dynamic="{key}"]').check()
        for key,value in dict(I='1.2',RX='8',DX='3',RY='7',DY='2.5',reductionSource='Sentetik R/D/I',TpX='.9',TpAX='.25',TpY='.12',TpAY='.4',scaleSource='Sentetik periyotlar',baseZM='0',baseSource='Sentetik bodrumsuz',fullEccentricSource='Sentetik kat planı').items():
            panel.locator(f'input[data-dynamic="{key}"]').fill(value)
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
        expect(section).to_contain_text('Doğrulanmış boşluklardan eksik mod araması')
        expect(section).to_contain_text('ek global özmod boşluklarda sayısal olarak eşleşti')
        expect(section).to_contain_text('yalnız boşluk My Z CQC')

        assert panel.locator('[data-special-vertical-unified]').count()==2
        assert panel.locator('[data-special-vertical-coverage]').count()==2
        combination=panel.locator('[data-special-vertical-combination]')
        expect(combination).to_be_visible()
        expect(combination).to_contain_text('Yaklaşık EZ/G kullanılmaz')
        expect(combination).to_contain_text('Statik çözüm ve temas eşleşti')
        expect(combination).to_contain_text('azaltılmamış, kaydırılmamış elastik tek bileşen adayı')
        expect(combination).to_contain_text('Tam 4.11/4.12 birleşimi veya tasarım zarfı değildir')
        scaled_section=panel.locator('[data-special-vertical-branch="CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES"]')
        eccentric_section=panel.locator('[data-special-vertical-branch="CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE"]')
        expect(scaled_section).to_contain_text('tek bileşen adayı')
        expect(eccentric_section).to_contain_text('tek bileşen adayı')
        expect(eccentric_section).to_contain_text('kaydırılmış düşey mod')

        with page.expect_download() as d: download.click()
        doc=json.loads(d.value.path().read_text())
        v=doc['specialVertical']
        assert v['status']=='PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC',v.get('reason',[(s['seed'],s.get('reason')) for s in v['systems']])
        assert v['candidateCount']==2 and len(v['systems'])==2 and not v['skipped']
        assert v['profile']['RoverI']==v['profile']['D']==1
        gp=v['globalPrefix']
        assert not gp['designAllowed'] and not gp['combinationTransferAllowed']
        expect(panel.locator('[data-vertical-global-prefix]')).to_contain_text('global mod taraması')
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
            gp,gr=tm['gapPlan'],tm['gapRecovery']
            assert gp['status']=='GAP_PREFIX_SEARCH_PLANNED' and gp['lowCount']<gp['highCount']<=40
            assert gr['status']=='MATCHED_GAP_MODES_DIAGNOSTIC',gr.get('reason')
            assert gr['recoveredCount']==ir['minimumEigenvaluesInVerifiedGaps'] and not any(gr[k] for k in ('designAllowed','eigenvectorLocalizationVerified','completeModeSetVerified','omittedStationForceBoundVerified'))
            u=tm['unified']
            assert u['status']=='UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC',u.get('reason')
            assert u['count']==len(u['modes'])==len(tm['modes'])+gr['recoveredCount']
            assert not any(u[k] for k in ('designAllowed','completeModeSetVerified','omittedStationForceBoundVerified','combinationTransferAllowed'))
            assert len(u['records'])==len(s['parts'])
            cv=u['coverage']
            assert cv['status']=='REPRESENTED_ROOT_INVENTORY',cv.get('reason')
            assert cv['matchedIntervalRootCount']<=u['count']
            assert cv['countOutsideMatchedIntervalsThroughCheckpoint']==cv['rootCountThroughCheckpoint']-cv['matchedIntervalRootCount']
            assert not any(cv[k] for k in ('designAllowed','completeModeSetVerified','omittedStationForceBoundVerified','combinationTransferAllowed'))

            for gap in gr['gaps']:
                if gap['status']!='MATCHED_GAP_MODES_DIAGNOSTIC': continue
                assert len(gap['modes'])==gap['multiplicity'] and len(gap['records'])==len(s['parts'])
                assert all(gap['lowerLambda']<m['lambda']<gap['upperLambda'] for m in gap['modes'])
        assert 2<=len(v['gapGlobalSearches'])<=4

        for s in v['systems']:
            for p in s['parts']:
                for st in p['stations']:
                    for c in st['components']:
                        assert abs(c['partialMax']-(c['staticValue']+.3*c['fullCqc']))<1e-8
                        assert abs(c['partialMin']-(c['staticValue']-.3*c['fullCqc']))<1e-8
        static=doc['specialVerticalStatic']
        assert static['status']=='SPECIAL_VERTICAL_STATIC_BASELINES',static.get('reason')
        assert {c['id']:c['weights'] for c in static['cases']}=={'GQ_S':{'G':1,'Q':1,'S':.2,'H':0},'G09_H':{'G':.9,'Q':0,'S':0,'H':1}}
        combos=doc['specialVerticalCombinations']
        assert combos['status']=='CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES',combos.get('reason')
        assert combos['candidateCount']>0 and not any(combos[k] for k in ('designAllowed','normVerified','verticalSpecialModalVerified','combinedContactVerified','combinationTransferAllowed','simultaneousVector'))
        accepted={c['id'] for c in static['cases'] if c['status']=='STATIC_EFFECTS_CONTACT_MATCHED'}
        values=[b for sys in combos['systems'] for p in sys['records'] for st in p['stations'] for c in st['components'] for b in c['baselines']]
        assert accepted and 16*len(values)==combos['candidateCount']
        for b in values:
            assert b['caseId'] in accepted and len(b['values'])==16
            v=[x['value'] for x in b['values']]
            assert min(v)==b['min'] and max(v)==b['max']
        ss,ee=doc['specialVerticalScaled'],doc['specialVerticalEccentric']
        assert ss['status']=='CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES',ss.get('reason')
        assert ee['status']=='CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE',ee.get('reason')
        assert ss['candidateCount']>0 and ee['candidateCount']==16*ss['candidateCount']
        assert len(doc['fullEccentric']['caseDirections'])==6
        for case in doc['fullEccentric']['caseDirections']:
            assert case['specialPartsStatus']=='SIGNED_SPECIAL_FRAME_HORIZONTAL_CASE'
            assert all(p['cls'] in ('beam','column') and p['stations'] for p in case['specialParts'])
        for v in (ss,ee):
            assert not any(v[k] for k in ('designAllowed','normVerified','combinationTransferAllowed','verticalSpecialModalVerified','combinedContactVerified','simultaneousVector'))
        panel.locator('input[data-dynamic="SDS"]').fill('1.1')
        expect(download).to_be_disabled()
        expect(section).to_be_hidden()
        expect(combination).to_be_hidden()
        browser.close()
        print('Long Chromium: real form/Worker, two special candidates, locked station arithmetic, stale spectrum invalidation')
if __name__=='__main__': main()
