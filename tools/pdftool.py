#!/usr/bin/env python3
"""Cut sections of a car manual (PDF) into SVG or bitmap files for the setup pages.

Coordinates are PDF points (1/72 inch), origin top-left, as shown on the `preview` grid.
A rect is x0,y0,x1,y1 (e.g. 40,120,300,380).

  pdftool.py info    MANUAL.pdf
  pdftool.py preview MANUAL.pdf --pages 6-8 [--dpi 80] [--grid 50] [--out DIR]
  pdftool.py svg     MANUAL.pdf PAGE x0,y0,x1,y1 OUT.svg [--text] [--jpeg 82] [--max-px 1400] [--keep-stroke #RRGGBB]
  pdftool.py img     MANUAL.pdf PAGE x0,y0,x1,y1 OUT.png|OUT.jpg [--dpi 200] [--jpeg 82]
  pdftool.py batch   SPEC.json [--only name1,name2]

PAGE is the 1-based page number of the PDF file (not the number printed on the page).
Run it with the virtualenv made by tools/setup.sh: tools/.venv/bin/python tools/pdftool.py ...
"""
import argparse
import base64
import json
import os
import re
import sys

import pymupdf

PNG_DATA = re.compile(r'data:image/png;base64,([A-Za-z0-9+/=\s]+)')


def open_pdf(path):
    if not os.path.isfile(path):
        sys.exit(f'No such PDF: {path}')
    return pymupdf.open(path)


def parse_rect(text):
    try:
        x0, y0, x1, y1 = (float(v) for v in text.split(','))
    except ValueError:
        sys.exit(f'Bad rect "{text}": expected x0,y0,x1,y1 in PDF points')
    if x1 <= x0 or y1 <= y0:
        sys.exit(f'Bad rect "{text}": x1 must be > x0 and y1 > y0')
    return pymupdf.Rect(x0, y0, x1, y1)


def parse_pages(text, count):
    pages = []
    for part in text.split(','):
        a, _, b = part.partition('-')
        lo, hi = int(a), int(b or a)
        pages += range(lo, hi + 1)
    bad = [p for p in pages if not 1 <= p <= count]
    if bad:
        sys.exit(f'Page(s) {bad} outside 1-{count}')
    return pages


def get_page(doc, page_no):
    if not 1 <= page_no <= doc.page_count:
        sys.exit(f'Page {page_no} outside 1-{doc.page_count}')
    return doc[page_no - 1]


def clipped_doc(doc, page_no, rect):
    """A one-page document holding only `rect` of the source page.

    Clipping alone keeps everything that lies outside (hidden but still in the file): manual art is
    often one big bitmap under the whole page. So the page is copied first and everything outside
    `rect` is redacted: bitmap pixels there turn white (they then compress to almost nothing), text
    and vector paths lying fully outside are dropped."""
    src = get_page(doc, page_no)
    rect = rect & src.rect
    if rect.is_empty:
        sys.exit(f'Rect is outside page {page_no} ({src.rect})')
    work = pymupdf.open()
    work.insert_pdf(doc, from_page=page_no - 1, to_page=page_no - 1)
    wp, P = work[0], work[0].rect
    for strip in (pymupdf.Rect(P.x0, P.y0, P.x1, rect.y0), pymupdf.Rect(P.x0, rect.y1, P.x1, P.y1),
                  pymupdf.Rect(P.x0, rect.y0, rect.x0, rect.y1), pymupdf.Rect(rect.x1, rect.y0, P.x1, rect.y1)):
        if not strip.is_empty:
            wp.add_redact_annot(strip, fill=False)
    wp.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_PIXELS,
                        graphics=pymupdf.PDF_REDACT_LINE_ART_REMOVE_IF_COVERED,
                        text=pymupdf.PDF_REDACT_TEXT_REMOVE)
    out = pymupdf.open()
    page = out.new_page(width=rect.width, height=rect.height)
    page.show_pdf_page(page.rect, work, 0, clip=rect)
    work.close()
    return out, page


def to_jpeg(png_bytes, quality, max_px):
    """Re-encode one embedded PNG as JPEG (alpha flattened on white), optionally downscaled."""
    pix = pymupdf.Pixmap(png_bytes)
    if pix.alpha:
        pix = pymupdf.Pixmap(pix, 0)  # drop alpha; transparent areas of manual art are white paper
    if max_px and max(pix.width, pix.height) > max_px:
        f = 0
        while max(pix.width, pix.height) >> (f + 1) >= max_px:
            f += 1
        if f:
            pix.shrink(f)
    return pix.tobytes('jpeg', jpg_quality=quality)


def shrink_images(svg, quality, max_px):
    def repl(m):
        raw = base64.b64decode(re.sub(r'\s', '', m.group(1)))
        jpg = to_jpeg(raw, quality, max_px)
        if len(jpg) >= len(raw):
            return m.group(0)
        return 'data:image/jpeg;base64,' + base64.b64encode(jpg).decode()
    return PNG_DATA.sub(repl, svg)


B64_DATA = re.compile(r'(data:image/[a-z]+;base64,)([A-Za-z0-9+/=\s]+)')
B64_WIDTH = 40


def wrap_base64(svg):
    """Re-wrap embedded base64 images in short lines.

    White areas of bitmaps encode as long runs of 'A'. On a 64+ char line they can look like a
    Dropbox access token (11 chars + 'AAAAAAAAAA' + 43 chars) and GitHub push protection then
    refuses the push. Lines of 40 chars are too short to match; browsers ignore the line breaks."""
    def repl(m):
        b = re.sub(r'\s', '', m.group(2))
        return m.group(1) + '\n' + '\n'.join(b[i:i + B64_WIDTH] for i in range(0, len(b), B64_WIDTH))
    return B64_DATA.sub(repl, svg)


PATH_TOKEN = re.compile(r'[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')
MATRIX = re.compile(r'matrix\(([^)]*)\)')


def fmt_num(v, nd):
    s = f'{v:.{nd}f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def path_to_abs(d, m, nd):
    """Path data `d` under matrix m=(a,b,c,d,e,f) with b=c=0, as absolute coordinates.
    Handles the absolute M L H V C Z commands that PyMuPDF writes; returns a list of
    subpaths, each a list of (cmd, [x, y, ...]) in output coordinates."""
    a, b, c, dd, e, f = m
    if abs(b) > 1e-9 or abs(c) > 1e-9:
        raise ValueError('rotated or skewed path transforms are not handled')
    tx = lambda x: a * x + e
    ty = lambda y: dd * y + f
    out, cur, cmd, x, y = [], None, None, 0.0, 0.0
    toks = PATH_TOKEN.findall(d)
    i = 0
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t
            i += 1
            if cmd == 'Z':
                cur.append(('Z', []))
            continue
        if cmd in 'ML':
            x, y = float(toks[i]), float(toks[i + 1])
            i += 2
            if cmd == 'M':
                cur = [('M', [tx(x), ty(y)])]
                out.append(cur)
                cmd = 'L'  # implicit lineto after the first pair
            else:
                cur.append(('L', [tx(x), ty(y)]))
        elif cmd == 'H':
            x = float(toks[i])
            i += 1
            cur.append(('L', [tx(x), ty(y)]))
        elif cmd == 'V':
            y = float(toks[i])
            i += 1
            cur.append(('L', [tx(x), ty(y)]))
        elif cmd == 'C':
            p = [float(v) for v in toks[i:i + 6]]
            i += 6
            x, y = p[4], p[5]
            cur.append(('C', [tx(p[0]), ty(p[1]), tx(p[2]), ty(p[3]), tx(x), ty(y)]))
        else:
            raise ValueError(f'path command {cmd!r} not handled')
    return out


def subpath_bbox(sp):
    xs = [v for _, pts in sp for v in pts[0::2]]
    ys = [v for _, pts in sp for v in pts[1::2]]
    return min(xs), min(ys), max(xs), max(ys)


def subpath_d(sp, nd):
    parts = []
    for cmd, pts in sp:
        parts.append(cmd + ' '.join(fmt_num(v, nd) for v in pts))
    return ''.join(parts)


def cut_out(sp, x0, y0, x1, y1):
    """Split subpath `sp` into pieces that stay outside the rect: segments ending inside are dropped,
    straight segments that cross the edge are cut at it."""
    ins = lambda x, y: x0 < x < x1 and y0 < y < y1
    pieces, cur, px, py = [], None, None, None
    for cmd, pts in sp:
        if cmd == 'M':
            px, py = pts
            cur = [('M', pts)] if not ins(px, py) else None
            if cur:
                pieces.append(cur)
            continue
        if cmd == 'Z':
            if cur and len(cur) > 1 and not ins(*sp[0][1]):
                cur.append(('L', sp[0][1]))
            px, py = sp[0][1]
            continue
        x, y = pts[-2], pts[-1]
        a, b = ins(px, py), ins(x, y)
        if not a and not b:
            if cur is None:
                cur = [('M', [px, py])]
                pieces.append(cur)
            cur.append((cmd, pts))
        elif cmd == 'L' and a != b:
            ox, oy, ix, iy = (x, y, px, py) if a else (px, py, x, y)
            t = 1.0  # fraction from the outside point to the edge
            for lim, o, i in ((x0, ox, ix), (x1, ox, ix), (y0, oy, iy), (y1, oy, iy)):
                if (o - lim) * (i - lim) < 0:
                    t = min(t, (lim - o) / (i - o))
            ex, ey = ox + t * (ix - ox), oy + t * (iy - oy)
            if a:
                cur = [('M', [ex, ey]), ('L', [x, y])]
                pieces.append(cur)
            else:
                if cur is None:
                    cur = [('M', [px, py])]
                    pieces.append(cur)
                cur.append(('L', [ex, ey]))
                cur = None
        else:
            cur = None
        px, py = x, y
    return [p for p in pieces if len(p) > 1]


def strokes_only(svg, color, mirrors=(), nd=2):
    """Keep only the paths stroked with `color` (e.g. '#575756') and no fill, merged into one <path>.

    For a drawing over which a setup sheet has put its boxes, labels and arrows in another colour:
    what is left is the bare drawing. Clip paths and masks are ignored (check they only clip to the
    page before using this). `mirrors` is a list of (x0, y0, x1, y1, axis_y) in output coordinates:
    subpaths lying fully inside the rect are copied, mirrored about the horizontal line y = axis_y,
    and the lines already lying inside the area the copy covers are cut away."""
    w = re.search(r'\bwidth="([^"]+)"', svg).group(1)
    h = re.search(r'\bheight="([^"]+)"', svg).group(1)
    body = svg.split('</defs>', 1)[-1]
    subpaths, widths = [], set()
    for tag in re.findall(r'<path\b[^>]*>', body):
        if f'stroke="{color}"' not in tag or 'fill="none"' not in tag:
            continue
        m = MATRIX.search(tag)
        mat = tuple(float(v) for v in m.group(1).split(',')) if m else (1, 0, 0, 1, 0, 0)
        subpaths += path_to_abs(re.search(r'\bd="([^"]*)"', tag).group(1), mat, nd)
        widths.add(re.search(r'stroke-width="([^"]+)"', tag).group(1))
    inside = lambda sp, x0, y0, x1, y1: (lambda b: b[0] >= x0 and b[1] >= y0 and b[2] <= x1 and b[3] <= y1)(
        subpath_bbox(sp))
    for x0, y0, x1, y1, axis in mirrors:
        part = [sp for sp in subpaths if inside(sp, x0, y0, x1, y1)]
        b = [subpath_bbox(sp) for sp in part]
        bx0, bx1 = min(v[0] for v in b), max(v[2] for v in b)
        ty0, ty1 = 2 * axis - max(v[3] for v in b), 2 * axis - min(v[1] for v in b)
        # the copy is a solid part (a wheel): lines found where it lands would show through it
        subpaths = [piece for sp in subpaths for piece in cut_out(sp, bx0, ty0, bx1, ty1)]
        subpaths += [[(c, [v if k % 2 == 0 else 2 * axis - v for k, v in enumerate(p)]) for c, p in sp]
                     for sp in part]
    if len(widths) > 1:
        print(f'  note: several stroke widths {sorted(widths)}, using {max(widths)}', file=sys.stderr)
    d = ''.join(subpath_d(sp, nd) for sp in subpaths)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n'
            f'<path fill="none" stroke="{color}" stroke-width="{max(widths)}" stroke-linecap="round" '
            f'stroke-linejoin="round" d="{d}"/>\n</svg>\n')


def export_svg(doc, page_no, rect, out, text=False, jpeg=None, max_px=None, keep_stroke=None, mirror=()):
    tmp, page = clipped_doc(doc, page_no, rect)
    svg = page.get_svg_image(text_as_path=not text)
    if keep_stroke:
        rect = rect & get_page(doc, page_no).rect
        mirrors = [(x0 - rect.x0, y0 - rect.y0, x1 - rect.x0, y1 - rect.y0, ay - rect.y0)
                   for x0, y0, x1, y1, ay in mirror]
        svg = strokes_only(svg, keep_stroke, mirrors)
    if jpeg:
        svg = shrink_images(svg, jpeg, max_px)
    svg = wrap_base64(svg)
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(svg)
    tmp.close()
    return len(svg.encode())


def export_img(doc, page_no, rect, out, dpi=200, jpeg=82):
    page = get_page(doc, page_no)
    pix = page.get_pixmap(clip=rect & page.rect, dpi=dpi, alpha=False)
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    if out.lower().endswith(('.jpg', '.jpeg')):
        data = pix.tobytes('jpeg', jpg_quality=jpeg)
        with open(out, 'wb') as f:
            f.write(data)
    else:
        pix.save(out)
    return os.path.getsize(out), pix.width, pix.height


def cmd_info(a):
    doc = open_pdf(a.pdf)
    print(f'{a.pdf}: {doc.page_count} pages')
    for i, p in enumerate(doc, 1):
        imgs = p.get_images(full=True)
        sizes = sorted(((x[2], x[3]) for x in imgs), key=lambda s: -s[0] * s[1])[:3]
        print(f'p{i:>3}  {p.rect.width:.0f}x{p.rect.height:.0f} pt  vector paths={len(p.get_drawings()):>5}'
              f'  words={len(p.get_text("words")):>5}  images={len(imgs):>3}  largest={sizes}')


def cmd_preview(a):
    doc = open_pdf(a.pdf)
    pages = parse_pages(a.pages, doc.page_count)
    os.makedirs(a.out, exist_ok=True)
    for n in pages:
        tmp = pymupdf.open()
        tmp.insert_pdf(doc, from_page=n - 1, to_page=n - 1)
        p = tmp[0]
        w, h = p.rect.width, p.rect.height
        step = a.grid
        for v in range(0, int(w) + 1, step):
            major = v % (step * 2) == 0
            p.draw_line((v, 0), (v, h), color=(1, 0, 0) if major else (1, .6, .6), width=.4 if major else .2)
            if major:
                p.insert_text((v + 1.5, 7), str(v), fontsize=6, color=(1, 0, 0))
        for v in range(0, int(h) + 1, step):
            major = v % (step * 2) == 0
            p.draw_line((0, v), (w, v), color=(1, 0, 0) if major else (1, .6, .6), width=.4 if major else .2)
            if major:
                p.insert_text((1.5, v - 1.5), str(v), fontsize=6, color=(1, 0, 0))
        out = os.path.join(a.out, f'p{n:02d}.png')
        p.get_pixmap(dpi=a.dpi).save(out)
        tmp.close()
        print(out)


def cmd_svg(a):
    doc = open_pdf(a.pdf)
    size = export_svg(doc, a.page, parse_rect(a.rect), a.out, a.text, a.jpeg, a.max_px, a.keep_stroke)
    print(f'{a.out}  {size / 1024:.0f} KB')


def cmd_img(a):
    doc = open_pdf(a.pdf)
    size, w, h = export_img(doc, a.page, parse_rect(a.rect), a.out, a.dpi, a.jpeg)
    print(f'{a.out}  {w}x{h}px  {size / 1024:.0f} KB')


def cmd_batch(a):
    """SPEC.json: {"pdf": "path", "out": "dir", "defaults": {...}, "figs": [{"name", "page", "rect", ...}]}.
    Paths are relative to the spec file. Each fig may set format (svg|png|jpg), text, jpeg, max_px, dpi."""
    with open(a.spec, encoding='utf-8') as f:
        spec = json.load(f)
    base = os.path.dirname(os.path.abspath(a.spec))
    doc = open_pdf(os.path.join(base, spec['pdf']))
    out_dir = os.path.join(base, spec.get('out', '.'))
    only = set(a.only.split(',')) if a.only else None
    defaults = spec.get('defaults', {})
    done = 0
    for fig in spec['figs']:
        if only and fig['name'] not in only:
            continue
        o = {**defaults, **fig}
        fmt = o.get('format', 'svg')
        rect = parse_rect(o['rect']) if isinstance(o['rect'], str) else pymupdf.Rect(*o['rect'])
        out = os.path.join(out_dir, f"{o['name']}.{fmt}")
        if fmt == 'svg':
            size = export_svg(doc, o['page'], rect, out, o.get('text', False), o.get('jpeg'), o.get('max_px'),
                              o.get('keep_stroke'), o.get('mirror', ()))
            print(f"{o['name']:<16} p{o['page']:<3} svg  {size / 1024:6.0f} KB")
        else:
            size, w, h = export_img(doc, o['page'], rect, out, o.get('dpi', 200), o.get('jpeg', 82))
            print(f"{o['name']:<16} p{o['page']:<3} {fmt}  {size / 1024:6.0f} KB  {w}x{h}px")
        done += 1
    if only and done < len(only):
        sys.exit(f'Not found in spec: {sorted(only - {f["name"] for f in spec["figs"]})}')
    print(f'{done} file(s) written to {os.path.relpath(out_dir)}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)

    s = sub.add_parser('info', help='list pages: size, vector paths, words, embedded images')
    s.add_argument('pdf')
    s.set_defaults(fn=cmd_info)

    s = sub.add_parser('preview', help='PNG of pages with a point grid, to read crop coordinates')
    s.add_argument('pdf')
    s.add_argument('--pages', required=True, help='e.g. 6 or 6-8 or 2,5,9-11')
    s.add_argument('--dpi', type=int, default=80)
    s.add_argument('--grid', type=int, default=25, help='grid step in points (labels every 2 steps)')
    s.add_argument('--out', default='tools/out/preview')
    s.set_defaults(fn=cmd_preview)

    s = sub.add_parser('svg', help='export a page region as SVG')
    s.add_argument('pdf')
    s.add_argument('page', type=int)
    s.add_argument('rect')
    s.add_argument('out')
    s.add_argument('--text', action='store_true', help='keep text as <text> (smaller, needs fonts) instead of paths')
    s.add_argument('--jpeg', type=int, metavar='Q', help='re-encode embedded bitmaps as JPEG quality Q')
    s.add_argument('--max-px', type=int, help='with --jpeg: halve embedded bitmaps until under this size')
    s.add_argument('--keep-stroke', metavar='#RRGGBB',
                   help='keep only the unfilled paths stroked in this colour, merged into one path')
    s.set_defaults(fn=cmd_svg)

    s = sub.add_parser('img', help='export a page region as PNG or JPEG')
    s.add_argument('pdf')
    s.add_argument('page', type=int)
    s.add_argument('rect')
    s.add_argument('out')
    s.add_argument('--dpi', type=int, default=200)
    s.add_argument('--jpeg', type=int, default=82, metavar='Q', help='JPEG quality when OUT is .jpg')
    s.set_defaults(fn=cmd_img)

    s = sub.add_parser('batch', help='export every section listed in a JSON spec')
    s.add_argument('spec')
    s.add_argument('--only', help='comma-separated fig names')
    s.set_defaults(fn=cmd_batch)

    a = ap.parse_args()
    a.fn(a)


if __name__ == '__main__':
    main()
