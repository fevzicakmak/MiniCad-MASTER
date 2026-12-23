"""Real canvas regression for active-floor plan/form axes, selection and fit.

Two distant floors deliberately have disjoint explicit axis memberships, with
one upper axis pair required by an element and a global outline on the lower
floor. No customer data is loaded. 3D remains all-floor when selected.
"""
import os
import shutil
from playwright.sync_api import sync_playwright, expect
from build import build

FIXTURE = """()=>{
    const a=Math.SQRT1_2;
    let m={title:'Kat görünümü sentetik',x:[0,400,12000,12400],y:[0,400,12000,12400],
      oblique:[{nx:-a,ny:a,d:0}],outline:[[0,0],[1,0],[1,1],[0,1]],
      baseAxisKeys:['x:0','x:1','y:0','y:1'],floors:[
       {name:'Alt kat',h:300,ground:true,axisKeys:['x:0','x:1','y:0','y:1'],e:[
        {id:'lower-column',name:'ALT_KOLON_TEST',type:'Kolon',a:[0,0],w:60,h:60,anchor:4,rot:0}]},
       {name:'Üst kat',h:300,axisKeys:['x:2','y:2','o:0'],e:[
        {id:'upper-column',name:'UST_KOLON_TEST',type:'Kolon',a:[3,3],w:60,h:60,anchor:4,rot:0},
        {id:'upper-beam',name:'UST_KIRIS_TEST',type:'Kiriş',a:[2,2],b:[3,2],w:30,h:60,beamGrip:15}]}]};
    M=validateProject(m);activeId=null;fi=0;tool='Seç';view='form';selected=null;pending=null;all3=true;
    setup();fit();
    return {axes:M.floors.map(f=>f.axisKeys.slice().sort()),outline:M.outline,global:gridBox()};
}"""


def canvas_state(page):
    return page.evaluate("""()=>{
       // Record the real Canvas rendering calls, not only membership helpers.
       const arcs=[],labels=[],oldArc=ctx.arc,oldText=ctx.fillText;
       ctx.arc=function(...v){arcs.push(v.slice(0,3));return oldArc.apply(this,v)};
       ctx.fillText=function(...v){labels.push(String(v[0]));return oldText.apply(this,v)};
       // Make BOTH floors' positions visible in the canvas so an erroneous
       // all-project node draw cannot pass simply because it was off-screen.
       scale=Math.min((W-70)/12400,(H-70)/12400);ox=35;oy=35;
       try{render()}finally{ctx.arc=oldArc;ctx.fillText=oldText}
       const active=fi===0?[0,0]:[3,3],hidden=fi===0?[3,3]:[0,0];
       const activePx=xy(pt(active)),hiddenPx=xy(pt(hidden));
       const dotAt=p=>arcs.some(([x,y,r])=>Math.hypot(x-p[0],y-p[1])<.1&&Math.abs(r-2)<.01);
       const prev=tool;tool='Kolon';
       const activePick=pickActive(...activePx)?.id??null,hiddenPick=pickActive(...hiddenPx)?.id??null;tool=prev;
       return {labels,activeDot:dotAt(activePx),hiddenDot:dotAt(hiddenPx),
          activeSnap:nearest(...activePx),hiddenSnap:nearest(...hiddenPx),activePick,hiddenPick,
          hiddenPx:{x:hiddenPx[0],y:hiddenPx[1]},activePx:{x:activePx[0],y:activePx[1]},
          visibleNodes:visibleFloorNodes().map(nodeKey),membership:[...floorAxisKeys(M,F())].sort(),
          local:activeFloorBox(),global:gridBox(),w:W,h:H};
    }""")


def assert_scope(page,floor,mode):
    page.locator('#tools').get_by_role('button',name='Seç',exact=True).click()
    page.locator('#floor').select_option(str(floor))
    page.locator(f'#views [data-view="{mode}"]').click()
    expect(page.locator(f'#views [data-view="{mode}"]')).to_have_class('active')
    page.locator('#fit').click()
    fit=page.evaluate("""()=>{
      const active=fi===0?[0,0]:[3,3],hidden=fi===0?[3,3]:[0,0];
      const a=xy(pt(active)),b=xy(pt(hidden));return {scale,a,b,w:W,h:H,local:activeFloorBox(),global:gridBox()};
    }""")
    assert 0<=fit['a'][0]<=fit['w'] and 0<=fit['a'][1]<=fit['h'],fit
    assert not (0<=fit['b'][0]<=fit['w'] and 0<=fit['b'][1]<=fit['h']),fit
    assert fit['local'][0][1]-fit['local'][0][0]<1000,fit
    assert fit['global'][0][1]-fit['global'][0][0]>12000,fit
    state=canvas_state(page)
    selected='lower-column' if floor==0 else 'upper-column'
    own='ALT_KOLON_TEST' if floor==0 else 'UST_KOLON_TEST'
    other='UST_KOLON_TEST' if floor==0 else 'ALT_KOLON_TEST'
    assert own in state['labels'] and other not in state['labels'],state
    assert state['activeDot'] and not state['hiddenDot'],state
    assert state['activeSnap'] is not None and state['hiddenSnap'] is None,state
    assert state['activePick']==selected and state['hiddenPick'] is None,state
    assert state['membership']==(['x:0','x:1','y:0','y:1'] if floor==0 else ['o:0','x:2','x:3','y:2','y:3']),state
    axis_labels=['A','B','1','2'] if floor==0 else ['C','D','3','4','E1']
    other_labels=['C','D','3','4','E1'] if floor==0 else ['A','B','1','2']
    assert all(a in state['labels'] for a in axis_labels),state
    assert not any(a in state['labels'] for a in other_labels),state
    assert ('UST_KIRIS_TEST' in state['labels'])==(floor==1 and mode=='form'),state
    # Click a different floor's column at its visible canvas coordinate; the
    # selection must remain empty, then actually pick the current column.
    p=state['hiddenPx'];assert 0<p['x']<state['w'] and 0<p['y']<state['h'],state
    page.locator('#c').click(position=p)
    assert page.evaluate('()=>selected') is None
    page.locator('#fit').click()
    point=page.evaluate("""()=>{let p=xy(pt(F().e[0].a));return {x:p[0],y:p[1]}}""")
    page.locator('#c').click(position=point)
    assert page.evaluate('()=>selected')==selected
    # In the Plan mode the upper beam is deliberately not painted or hittable;
    # the Kalıp mode preserves the old beam visibility and can select it.
    if floor==1:
        page.locator('#tools').get_by_role('button',name='Seç',exact=True).click()
        # The selection tool changes the properties panel height; wait for
        # ResizeObserver and re-fit before measuring the actual beam footprint.
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        page.locator('#fit').click()
        point=page.evaluate("""()=>{let poly=shape(F().e[1]),p=xy(poly.reduce((r,q)=>[r[0]+q[0]/poly.length,r[1]+q[1]/poly.length],[0,0]));return {x:p[0],y:p[1]}}""")
        page.locator('#c').click(position=point)
        assert page.evaluate('()=>selected')==('upper-beam' if mode=='form' else None)
    print(f'Kat {floor}, {mode}: actual canvas labels/axis dots, hidden hit/snap rejection, current hit and active-only fit passed.')


def run():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.set_default_timeout(20000)
        errors=[];page.on('pageerror',lambda err: errors.append(str(err)))
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})""")
        page.set_content(build())
        fixture=page.evaluate(FIXTURE)
        assert fixture['axes']==[['x:0','x:1','y:0','y:1'],['o:0','x:2','x:3','y:2','y:3']],fixture
        assert fixture['outline']==[[0,0],[1,0],[1,1],[0,1]],fixture
        for floor in [0,1]:
            for mode in ['plan','form']:
                assert_scope(page,floor,mode)
        page.locator('#views [data-view="3d"]').click()
        shapes=page.evaluate("""()=>{const seen=[],old=shape;shape=e=>{seen.push(e.id);return old(e)};try{all3=true;render()}finally{shape=old}return seen}""")
        assert {'lower-column','upper-column','upper-beam'}<=set(shapes),shapes
        assert not errors,errors
        print('3B retains both floors and the global project outline remains intact.')
        browser.close()

if __name__=='__main__':
    run()
