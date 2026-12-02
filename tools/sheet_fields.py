#!/usr/bin/env python3
"""Read the form fields of a fillable setup-sheet PDF and write them as JSON.

  sheet_fields.py FILLED.pdf OUT.json [--page 1]

For each field name:
  text  -> {"type": "text",  "rect": [x0,y0,x1,y1], "value": "..."}
           (a name used by several text boxes also gets "rects": every box, in page order,
            and a warning: the sheet maker reused a name; pick the right box with "index" in the map)
  check -> {"type": "check", "options": {"<on value>": [[x0,y0,x1,y1], ...]}, "value": "<on value>" | ""}
           (a group of check boxes sharing one name; the same value may sit at several places,
            e.g. the left and right side of the car)
Rects are PDF points, origin top-left, same as tools/pdftool.py. "near" is the printed text
around each box, to help recognise what it is. Run with tools/.venv/bin/python.
"""
import argparse
import json
import sys

import pymupdf


def r4(rect):
    return [round(v, 1) for v in rect]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('pdf')
    ap.add_argument('out')
    ap.add_argument('--page', type=int, default=1)
    a = ap.parse_args()

    doc = pymupdf.open(a.pdf)
    if not doc.is_form_pdf:
        sys.exit(f'{a.pdf} has no form fields')
    page = doc[a.page - 1]
    words = page.get_text('words')

    def near(rect, dx=50, dy=2):
        box = pymupdf.Rect(rect.x0 - 4, rect.y0 - dy, rect.x1 + dx, rect.y1 + dy)
        return ' '.join(w[4] for w in words if pymupdf.Rect(w[:4]).intersects(box))[:60]

    fields = {}
    for w in page.widgets():
        name, kind = w.field_name, w.field_type_string
        if kind == 'Text':
            if name in fields:
                f = fields[name]
                f.setdefault('rects', [f['rect']]).append(r4(w.rect))
                print(f'WARNING: text field "{name}" is used by {len(f["rects"])} boxes: {f["rects"]}')
                continue
            fields[name] = {'type': 'text', 'rect': r4(w.rect), 'value': w.field_value or '', 'near': near(w.rect, 0, 0)}
        elif kind in ('CheckBox', 'RadioButton'):
            f = fields.setdefault(name, {'type': 'check', 'options': {}, 'value': '', 'near': {}})
            on = [s for s in ((w.button_states() or {}).get('normal') or []) if s != 'Off']
            v = on[0] if on else '?'
            f['options'].setdefault(v, []).append(r4(w.rect))
            f['near'].setdefault(v, near(w.rect))
            if w.field_value not in (None, '', 'Off', False):
                f['value'] = str(w.field_value)
        # push buttons (e.g. "reset all") are skipped

    out = {'source': a.pdf.split('/')[-1], 'page': [round(page.rect.width, 2), round(page.rect.height, 2)],
           'fields': dict(sorted(fields.items()))}
    with open(a.out, 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    n_text = sum(1 for f in fields.values() if f['type'] == 'text')
    filled = sum(1 for f in fields.values() if f['value'])
    print(f'{a.out}: {n_text} text fields, {len(fields) - n_text} check groups, {filled} filled')


if __name__ == '__main__':
    main()
