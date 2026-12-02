#!/usr/bin/env python3
"""Build a setup page's sheet layout and base preset from a filled setup-sheet form.

  sheet_layout.py MAP.json

MAP.json links each setting of the page (its field id in js/data/model.js) to the setup-sheet form
field it is written in (names from the JSON made by tools/sheet_fields.py). It writes:

  layout_out  js/data/sheet-layout.js: where each value is drawn on svg/sheet.svg
              ST    [id, [x0,y0,x1,y1], fmt]       text boxes (fmt: a l|c|r, pl, pr, fs, if [id, value])
              SB    {key: {value: [[rect], ...]}} boxes ticked for an option value (key = id or id~n)
              SDOT  [key, ...]                    SB keys drawn as filled dots (holes on the drawings)
              SFIX  [[rect], ...]                 boxes always ticked (a choice the page does not offer)
              MEMO_BOX                            where extra values and notes are written
  preset_out  js/data/basic-setup.js: const <preset_const> = {...} read from the filled form values

MAP.json:
  text:   [{id, sheet | rect, kind text|num|oil|date|opt, fmt, read, index}]   read: {option: [min, max]}
          index: which box when the sheet maker used the same name for several text boxes
  check:  [{id, sheet, values: {option: sheet value}, dot}]
  points: [{id, points: {name: sheet field}, values: {option: [point names]}, flag: {sheet, on, off}, dot}]
          or with "multi": true (no values): the field is a list of points; SB gets one group per point,
          and the flag group uses the keys __any (some points) / __none (none, value ['0'])
  fixed:  [{sheet, value}]                                             always ticked
  corrections: {id: {value, note}}   base preset values that replace a wrong value on the filled sheet
Paths are relative to MAP.json. Run with tools/.venv/bin/python (plain python3 works too).
"""
import json
import os
import re
import sys


def num(text):
    """'15K' -> 15000, '2,5' -> 2.5, '1.7-1.8' -> None (not a single number)."""
    t = str(text).strip().replace(',', '.')
    m = re.fullmatch(r'(-?\d+(?:\.\d+)?)\s*([kK])?', t)
    if not m:
        return None
    v = float(m.group(1)) * (1000 if m.group(2) else 1)
    return int(v) if v == int(v) else v


def js(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    map_path = sys.argv[1]
    base = os.path.dirname(os.path.abspath(map_path))
    m = json.load(open(map_path, encoding='utf-8'))
    src = json.load(open(os.path.join(base, m['fields']), encoding='utf-8'))
    F = src['fields']
    preset, problems = {}, []

    def field(name, kind):
        f = F.get(name)
        if not f or f['type'] != kind:
            problems.append(f'no {kind} field "{name}" in {m["fields"]}')
            return None
        return f

    st = []
    for t in m['text']:
        if 'rect' in t:
            rect, value = t['rect'], ''
        else:
            f = field(t['sheet'], 'text')
            if not f:
                continue
            rects = f.get('rects', [f['rect']])
            if len(rects) > 1 and 'index' not in t:
                problems.append(f'{t["id"]}: sheet field "{t["sheet"]}" has {len(rects)} boxes, set "index"')
            rect, value = rects[t.get('index', 0)], f['value'].strip()
        st.append([t['id'], rect] + ([t['fmt']] if t.get('fmt') else []))
        if not value or t['id'] in preset:
            continue
        kind = t.get('kind', 'text')
        if kind in ('num', 'oil'):
            v = num(value)
            if v is None:
                problems.append(f'{t["id"]}: "{value}" is not a number')
                continue
            preset[t['id']] = str(v)
        elif kind == 'opt':
            v = num(value)
            hit = [o for o, (lo, hi) in t.get('read', {}).items() if v is not None and lo - 1e-9 <= v <= hi + 1e-9]
            if hit:
                preset[t['id']] = hit[0]
            else:
                preset[t['id']] = 'other'
                preset[t['id'] + '_o'] = value
        elif kind == 'date':
            d = re.fullmatch(r'(\d{1,2})[./-](\d{1,2})[./-](\d{4})', value)
            preset[t['id']] = f'{d.group(3)}-{int(d.group(2)):02d}-{int(d.group(1)):02d}' if d else value
        else:
            preset[t['id']] = value

    sb, sdot = {}, []
    keys = {}

    def key_for(fid):
        keys[fid] = keys.get(fid, 0) + 1
        return fid if keys[fid] == 1 else f'{fid}~{keys[fid]}'

    for c in m['check']:
        f = field(c['sheet'], 'check')
        if not f:
            continue
        k = key_for(c['id'])
        sb[k] = {}
        for opt, sv in c['values'].items():
            if sv not in f['options']:
                problems.append(f'{c["id"]}: sheet value "{sv}" not in {c["sheet"]} {sorted(f["options"])}')
                continue
            sb[k][opt] = f['options'][sv]
        unmapped = set(f['options']) - set(c['values'].values())
        if unmapped:
            problems.append(f'{c["id"]}: sheet values {sorted(unmapped)} of {c["sheet"]} not mapped')
        if c.get('dot'):
            sdot.append(k)
        if f['value']:
            back = [o for o, sv in c['values'].items() if sv == f['value']]
            if back:
                preset[c['id']] = back[0]

    for p in m.get('points', []):
        pts = {}
        for name, sheet in p['points'].items():
            f = field(sheet, 'check')
            if f:
                pts[name] = (sum(f['options'].values(), []), bool(f['value']))
        k = key_for(p['id'])
        flag = p.get('flag')
        fbox = field(flag['sheet'], 'check') if flag else None
        if p.get('multi'):
            # a multi field: one tick group per point, the value is the list of points used
            sb[k] = {n: r for n, (r, _) in pts.items()}
            if p.get('dot'):
                sdot.append(k)
            on = [n for n, (_, checked) in pts.items() if checked]
            if on:
                preset[p['id']] = on
            elif fbox and fbox['value'] == flag['off']:
                preset[p['id']] = ['0']
            if fbox:
                sb[key_for(p['id'])] = {'__any': fbox['options'].get(flag['on'], []), '__none': fbox['options'].get(flag['off'], [])}
            continue
        sb[k] = {opt: sum((pts[n][0] for n in names if n in pts), []) for opt, names in p['values'].items()}
        if p.get('dot'):
            sdot.append(k)
        on = {n for n, (_, checked) in pts.items() if checked}
        match = [opt for opt, names in p['values'].items() if set(names) == on]
        if match:
            preset[p['id']] = match[0]
        elif on:
            problems.append(f'{p["id"]}: checked points {sorted(on)} match no option')
        if fbox:
            fk = key_for(p['id'])
            on_box, off_box = fbox['options'].get(flag['on'], []), fbox['options'].get(flag['off'], [])
            sb[fk] = {opt: (off_box if not names else on_box) for opt, names in p['values'].items()}

    sfix = []
    for x in m.get('fixed', []):
        f = field(x['sheet'], 'check')
        if f:
            if x['value'] in f['options']:
                sfix += f['options'][x['value']]
            else:
                problems.append(f'fixed: value "{x["value"]}" not in {x["sheet"]}')

    layout = os.path.join(base, m['layout_out'])
    os.makedirs(os.path.dirname(layout), exist_ok=True)
    w, h = src['page']
    with open(layout, 'w', encoding='utf-8') as f:
        f.write(f'/* GENERATED by tools/sheet_layout.py from {os.path.basename(map_path)} and {src["source"]}: do not edit by hand. */\n')
        f.write('/* Where each value is drawn on svg/sheet.svg, in PDF points of the sheet page (origin top-left). */\n')
        f.write(f"const SHEET_VB='0 0 {w} {h}';\n")
        f.write('/* text boxes: [field, box, options] - a l|c|r, pl/pr padding (pr keeps room for the printed unit), fs font size, if [field, value] */\n')
        f.write('const ST=[\n' + ',\n'.join(' ' + js(x) for x in st) + '\n];\n')
        f.write('/* boxes ticked for each option value; several boxes = the same mark on both sides of the car */\n')
        f.write('const SB={\n' + ',\n'.join(f' {js(k)}:{js(v)}' for k, v in sb.items()) + '\n};\n')
        f.write('/* SB keys drawn as filled dots: the holes marked on the drawings */\n')
        f.write(f'const SDOT=new Set({js(sdot)});\n')
        f.write('/* boxes always ticked: choices the page does not offer */\n')
        f.write(f'const SFIX={js(sfix)};\n')
        f.write(f'const MEMO_BOX={js(m["memo_box"])};\n')
        f.write('const SBANDS={};\n')
    for fid, c in m.get('corrections', {}).items():
        print(f'correction: {fid} "{preset.get(fid, "")}" -> "{c["value"]}" ({c["note"]})')
        preset[fid] = c['value']

    preset_path = os.path.join(base, m['preset_out'])
    with open(preset_path, 'w', encoding='utf-8') as f:
        f.write(f'/* GENERATED by tools/sheet_layout.py from the form values of {src["source"]}: do not edit by hand. */\n')
        f.write(f'const {m.get("preset_const", "BASIC")}=' + js(dict(sorted(preset.items()))) + ';\n')
    print(f'{os.path.relpath(layout)}: {len(st)} text boxes, {len(sb)} tick groups ({len(sdot)} as dots)')
    print(f'{os.path.relpath(preset_path)}: {len(preset)} values')
    for p in problems:
        print('WARNING:', p)
    if problems:
        sys.exit(1)


if __name__ == '__main__':
    main()
