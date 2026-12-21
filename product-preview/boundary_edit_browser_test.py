"""Real mobile browser acceptance: editable outline/raft, preview, fail-closed and undo.
Only synthetic reference models are used. No design or engineering approval."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect
from build import build

def fixture(page, linked=False):
    page.evaluate("""linked=>{M=validateProject(reference68a.project('R1'));fi=0;
        if(linked)M.outline=clone(M.floors[0].e.find(isRadye).nodes);
        M=validateProject(M);selected=null;history.length=0;setup();fit()}""",linked)

def snapshot(page):
    return page.evaluate("""()=>({
        outline:M.outline.map(n=>pt(n,M)),
        raft:M.floors[0].e.find(isRadye)?.nodes.map(n=>pt(n,M)),
        raftId:M.floors[0].e.find(isRadye)?.id,
        elements:M.floors.map(f=>f.e.filter(e=>!isRadye(e)).map(e=>({
            id:e.id,type:e.type,w:e.w,h:e.h,rot:e.rot,
            a:e.a?pt(e.a,M):null,b:e.b?pt(e.b,M):null,
            slab:e.type==='Döşeme'?slabReferencePolygon(e,M,f):null
        }))),axes:{x:M.x.slice(),y:M.y.slice()},undoCount:history.length
    })""")

def open_editor(page,kind):
    panel=page.locator('#panel')
    tool='Aks' if kind=='outline' else 'Temel'
    page.locator('#tools').get_by_role('button',name=tool,exact=True).click()
    if kind=='raft':
        panel.get_by_role('button',name='Radye',exact=True).click()
    label='Kitleyi düzenle' if kind=='outline' else 'Radye temeli düzenle'
    panel.get_by_role('button',name=label,exact=True).click()
    editor=page.locator(f'#manager [data-boundary-editor="{kind}"]')
    expect(editor).to_be_visible()
    expect(editor.locator('[data-boundary-preview]')).to_be_visible()
    expect(editor.locator('[data-boundary-status]')).to_be_visible()
    expect(editor.locator('[data-boundary-offset]')).to_have_count(4)
    return editor

def moved(poly,edge,offset):
    # R1's rectangle uses lower-left, lower-right, upper-right, upper-left.
    assert edge==1
    return [[x+(offset if i in (1,2) else 0),y] for i,(x,y) in enumerate(poly)]

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page.evaluate("()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})")
        page.set_content(build())
        fixture(page)
        before=snapshot(page)
        e=open_editor(page,'raft')
        o=e.locator('[data-boundary-offset="1"]')
        o.fill('50')
        # A draft preview is not a committed geometry edit.
        assert snapshot(page)==before
        e.get_by_role('button',name='Vazgeç',exact=True).click()
        expect(e).to_be_hidden()
        assert snapshot(page)==before

        e=open_editor(page,'raft')
        e.locator('[data-boundary-offset="1"]').fill('-100')
        apply=e.get_by_role('button',name='Uygula',exact=True)
        if apply.is_enabled():
            apply.click()
        expect(e).to_be_visible()
        assert snapshot(page)==before
        # Re-enter the valid positive extension after the invalid draft.
        e.locator('[data-boundary-offset="1"]').fill('50')
        expect(apply).to_be_enabled()
        apply.click()
        expect(e).to_be_hidden()
        after=snapshot(page)
        assert after['raft']==moved(before['raft'],1,50)
        assert after['outline']==before['outline'] and after['raftId']==before['raftId']
        assert after['elements']==before['elements']
        assert all(x in after['axes']['x'] for x in before['axes']['x'])
        assert after['undoCount']==before['undoCount']+1
        page.locator('#undo').click()
        assert snapshot(page)==before

        # Explicitly unlinked outline editing leaves the original raft intact.
        e=open_editor(page,'outline')
        link=e.locator('[data-boundary-link]')
        expect(link).to_be_checked()
        link.uncheck()
        e.locator('[data-boundary-offset="1"]').fill('25')
        assert snapshot(page)==before
        e.get_by_role('button',name='Uygula',exact=True).click()
        expect(e).to_be_hidden()
        after=snapshot(page)
        assert after['outline']==moved(before['outline'],1,25)
        assert after['raft']==before['raft'] and after['raftId']==before['raftId']
        assert after['elements']==before['elements']
        page.locator('#undo').click()
        assert snapshot(page)==before

        # Identical polygon linkage; real model otherwise unchanged.
        fixture(page,linked=True)
        linked_before=snapshot(page)
        assert linked_before['outline']==linked_before['raft']
        e=open_editor(page,'outline')
        expect(e.locator('[data-boundary-link]')).to_be_checked()
        e.locator('[data-boundary-offset="1"]').fill('50')
        e.get_by_role('button',name='Uygula',exact=True).click()
        expect(e).to_be_hidden()
        linked=snapshot(page)
        assert linked['outline']==moved(linked_before['outline'],1,50)
        assert linked['raft']==linked['outline'] and linked['raftId']==linked_before['raftId']
        assert linked['elements']==linked_before['elements']
        page.locator('#undo').click()
        assert snapshot(page)==linked_before
        browser.close()
        print('PASS: mobile boundary preview, cancel, support rejection, raft-only commit, outline unlink and exact linkage, stable elements and real Undo.')

if __name__=='__main__':
    main()
