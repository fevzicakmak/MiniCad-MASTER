"""Real pointer flow for selected-member trim (run only with Chromium installed)."""
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
FIXTURE="""()=>{
 M=validateProject({title:'Trim sentetik',x:[0,400,800],y:[0,500],floors:[
 {name:'Alt',h:300,ground:true,e:[{id:'b',name:'K1',type:'Kiriş',a:[0,0],b:[2,0],w:30,h:60,beamGrip:15}]},
 {name:'Üst',h:300,e:[{id:'c',name:'S1',type:'Kolon',a:[2,1],w:60,h:60,anchor:4,rot:0}]}
 ]});activeId=null;fi=0;tool='Seç';view='form';selected=null;pending=null;history=[];setup();fit()
}"""
def settle(page):
    page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})""")
        page.set_content((ROOT/'product-preview/index.html').read_text())
        page.evaluate(FIXTURE);settle(page);page.locator('#fit').click();settle(page)
        point=page.evaluate("()=>{let p=xy([200,0]);return {x:p[0],y:p[1]}}")
        page.locator('#c').click(position=point);settle(page)
        assert page.evaluate("()=>selected")=='b'
        before=page.evaluate("()=>JSON.stringify(M)")
        page.locator('[data-trim-open]').click()
        expect(page.locator('[data-trim-apply]')).to_be_disabled()
        page.locator('[data-trim-axis]').select_option(label='B · Düşey (400.00 cm)')
        page.locator('[data-trim-keep]').select_option('-1')
        expect(page.locator('[data-trim-apply]')).to_be_enabled()
        expect(page.locator('[data-trim-status]')).to_contain_text('400.00')
        assert page.evaluate("()=>JSON.stringify(M)")==before
        page.once('dialog',lambda d:d.accept())
        page.locator('[data-trim-apply]').click();settle(page)
        assert page.evaluate("()=>pt(F().e[0].b)") == [400,0]
        assert page.evaluate("()=>F().e[0].id")=='b'
        assert page.evaluate("()=>history.length")==1
        page.locator('#undo').click();settle(page)
        assert page.evaluate("()=>JSON.stringify(M)")==before
        assert not errors,errors
        browser.close()
        print('Actual selected-axis trim, preview, confirmation, retained ID and undo accepted')
if __name__=='__main__':main()
