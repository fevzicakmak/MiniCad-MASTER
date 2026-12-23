"""Install the dependency-ordered engineering editor before Worker slicing.

This is user-interface/data-entry state only; it does not alter the
analytical worker, diagnostic source acceptance, or design safety locks.
"""
from pathlib import Path

def apply_engineering_sequence(html):
    start = 'function engineeringWizard(step=0){'
    end = '// v0.41: geometry-derived analytical preparation.'
    if html.count(start) != 1 or html.count(end) != 1:
        raise ValueError('Engineering wizard source anchors changed; review integration')
    i, j = html.index(start), html.index(end)
    if i >= j:
        raise ValueError('Engineering wizard source bounds changed')
    script = (Path(__file__).parent / 'engineering_sequence.js').read_text(encoding='utf-8')
    if '</script' in script.lower():
        raise ValueError('Unexpected script terminator')
    return html[:i]+'/* MINICAD_ENGINEERING_SEQUENCE_BEGIN */\n'+script+'/* MINICAD_ENGINEERING_SEQUENCE_END */\n\n'+html[j:]
