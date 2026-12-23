"""Replace only MiniCad's geometry report in the live UI before worker slicing.

Existing analytical checks remain read-only and the safe repair is metadata-only.
"""
from pathlib import Path

def apply_geometry_review(html):
    start = html.index('function report(){')
    end = html.index('function validateProject(', start)
    if 'MODEL ÖN KONTROLÜ' not in html[start:end]:
        raise ValueError('Existing geometry review anchor unexpectedly changed.')
    source = (Path(__file__).resolve().parent.parent / 'product-preview' / 'geometry_review.js').read_text(encoding='utf-8')
    return html[:start] + source + '\n' + html[end:]
