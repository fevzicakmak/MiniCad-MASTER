"""Synthetic canvas pointer regression: two taps, non-grid supports and one undo."""
from pathlib import Path
import os
import shutil
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HTML=Path(os.environ.get('MINICAD_TEST_HTML',ROOT/'product-preview/index.html'))
FIXTURE="""()=> {
 let m={title:'Sentetik kiriş hattı',x:[0,200,400,600,800,1000,1200],y:[0,400,800],
   floors:[{name:'Alt',ground:true,h:300,e:[]},{name:'Üst',h:300,e:[]}]};
 function c(id,a){return {id,name:id,type:'Kolon',a,w:60,h:60,anchor:4,rot:0}}
 function b(id,a,z){return {id,name:id,type:'Kiriş',a,b:z,w:30,h:60,beamGrip:15,grid:5}}
 m.floors[0].e=[c('C1',[0,1]),c('C2',[2,1]),c('C3',[6,1]),b('old',[4,0],[4,2])];
 m.floors[1].e=[c('foreign',[3,1])];
 M=validateProject(m);fi=0;tool='Seç';view='form';selected=null;pending=null;history=[];beamChainDraft=null;beamChainModeFloor=null;
 setup();fit();return JSON.stringify(M);
}"""
ENDPOINT_FIXTURE="""()=> {
 let m={title:'Sentetik uçlar',x:[0,400,800,1200],y:[0,400,800],
   floors:[{name:'Alt',ground:true,h:300,e:[
      {id:'L',name:'K1',type:'Kiriş',a:[0,0],b:[0,2],w:30,h:60,beamGrip:15},
      {id:'R',name:'K2',type:'Kiriş',a:[3,0],b:[3,2],w:30,h:60,beamGrip:15},
      {id:'D',name:'K3',type:'Kiriş',a:[1,0],b:[2,2],w:30,h:60,beamGrip:15}
   ]}]};
 M=validateProject(m);fi=0;tool='Seç';view='form';selected=null;pending=null;history=[];beamChainDraft=null;beamChainModeFloor=null;
 setup();fit();return JSON.stringify(M);
}"""
def settle(page):
    page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
def tap_world(page,x,y):
    settle(page)
    p=page.evaluate("([x,y])=>{const p=xy([x,y]);return {x:p[0],y:p[1]}}",[x,y])
    page.locator('#c').click(position=p)
def fit(page):
    settle(page);page.locator('#fit').click();settle(page)
def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1200,'height':850},has_touch=True)
        errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})""")
        page.set_content(HTML.read_text(encoding='utf-8'))
        original=page.evaluate(FIXTURE)
        page.locator('#tools').get_by_role('button',name='Kiriş',exact=True).click()
        fit(page);tap_world(page,0,400)
        assert page.evaluate("()=>beamChainDraftActive()&&beamChainDraft.point[0]===0")
        tap_world(page,1200,400)
        spans=page.evaluate("""()=>F().e.filter(e=>e.type==='Kiriş'&&e.id!=='old').map(e=>[pt(e.a),pt(e.b)])""")
        assert spans==[[[0,400],[400,400]],[[400,400],[800,400]],[[800,400],[1200,400]]],(spans,page.locator('#status').inner_text())
        assert page.evaluate("()=>history.length===1&&F().e.some(e=>e.id==='old')")
        page.locator('#undo').click();assert page.evaluate("()=>JSON.stringify(M)")==original
        # Selected old beam body still edits rather than starting an accidental line.
        fit(page);tap_world(page,800,200);assert page.evaluate("()=>selected==='old'&&!pending")
        original=page.evaluate(ENDPOINT_FIXTURE)
        page.locator('#tools').get_by_role('button',name='Kiriş',exact=True).click()
        page.get_by_role('button',name='Taşıyıcı uçlarından çiz',exact=True).click()
        fit(page);tap_world(page,0,180)
        assert page.evaluate("()=>beamChainDraftActive()&&!beamChainDraft.isGrid")
        tap_world(page,1200,180)
        info=page.evaluate("""()=>({created:F().e.filter(e=>!['L','R','D'].includes(e.id)).map(e=>[pt(e.a),pt(e.b)]),old:F().e.slice(0,3).map(e=>[pt(e.a),pt(e.b)]),history:history.length,pending})""")
        assert len(info['created'])==2 and info['history']==1 and info['pending'] is None,(info,page.locator('#status').inner_text())
        # Actual canvas click rounding is allowed within a pixel; crossing is exactly shared.
        a,b=info['created'];assert a[1]==b[0] and abs(a[0][1]-180)<5 and abs(b[1][1]-180)<5,info
        assert info['old']==[[[0,0],[0,800]],[[1200,0],[1200,800]],[[400,0],[800,800]]],info
        page.locator('#undo').click();assert page.evaluate("()=>JSON.stringify(M)")==original
        assert not errors,errors
        print('Real canvas: automatic 3-span line, old-beam selection, non-grid beam-to-beam endpoints, preserved crossings, single undo passed.')
        browser.close()
if __name__=='__main__':main()
