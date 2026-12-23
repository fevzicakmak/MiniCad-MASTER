"""Install derived plan/form junction-line cleanup. Do not touch worker source."""
from pathlib import Path
def apply_join_correction(html):
    src=(Path(__file__).resolve().parent.parent/'product-preview/join_correction.js').read_text()
    def replace(a,b):
        nonlocal html
        if html.count(a)!=1:raise ValueError('Join cleanup anchor not unique: '+a[:100])
        html=html.replace(a,b,1)
    replace("function render(){if(view!=='3d')clearReviewFocus();",src+"\nfunction render(){if(view!=='3d')clearReviewFocus();")
    replace('let order=e=>isRadye(e)?-2:', 'let joinFrame=joinDrawingFrame(M,F());let order=e=>isRadye(e)?-2:')
    replace(':shape(shown)).map(xy);',':joinPlanShape(shown,joinFrame)).map(xy);')
    replace("const manual=data.issues.filter(x=>x.kind==='manual'),auto=", "joinReport(data,r,button);const manual=data.issues.filter(x=>x.kind==='manual'),auto=")
    replace("const geoIssueNames={", "const geoIssueNames={JOIN_GEOMETRY:'Birleşim çizgisi elle inceleme',")
    return html
