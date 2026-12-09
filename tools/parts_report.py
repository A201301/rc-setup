#!/usr/bin/env python3
"""XRAY XP10 spare parts: availability and price at Aigoin Racing and Tonisport.

Reads the kit parts from the XRAY parts list PDF (X10'26 & XP10, columns X10'26 / XP10),
fetches both stores' XP10 spare-parts listings, searches each store for the parts its listing
lacks, and writes one CSV row per part.

  tools/.venv/bin/python tools/parts_report.py [--options] [--out FILE]

--options  also list the parts marked OPTION for the XP10 (about 340 more, many store searches).
Needs network access. Prices are the stores' displayed prices, tax included, in euros.
"""
import argparse
import csv
import datetime
import html
import os
import re
import sys
import time
import urllib.parse
import urllib.request

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, 'Xray-XP10', 'doc', 'x10_2026_part_list.pdf')
AIGOIN = 'https://www.aigoinracing.business'
AIGOIN_CAT = AIGOIN + '/en/spare-parts-x10-and-xp10-2026_c1404.html'
TONI = 'https://www.tonisport.de'
TONI_CAT = TONI + '/en/spare-parts/xray/xp10/'
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
REF = r'\d{6}(?:-[A-Z0-9]+)?'


def get(url):
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'en'})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:  # network hiccup: retry, then give up on this page
            if attempt == 2:
                print(f'  ! {url}: {e}', file=sys.stderr)
                return ''
            time.sleep(2)


def text(fragment):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', fragment))).strip()


# ---------- parts list PDF ----------

def kit_parts(with_options):
    page = pymupdf.open(PDF)[0]
    W = page.get_text('words')
    heads = sorted([w for w in W if w[4] == 'NUMBER' and w[1] < 50], key=lambda w: w[0])
    cols = []
    for h in heads:
        x0 = h[0] - 12
        x10 = min((w for w in W if w[4].startswith('X10') and abs(w[1] - h[1]) < 1 and w[0] > x0), key=lambda w: w[0])[0]
        xp = min((w for w in W if w[4] == 'XP10' and abs(w[1] - h[1]) < 1 and w[0] > x0), key=lambda w: w[0])[0]
        cols.append((x0, x10, xp))
    out, seen = [], set()
    for w in W:
        if not re.fullmatch(REF, w[4]):
            continue
        col = next((c for c in cols if c[0] <= w[0] < c[0] + 30), None)
        if not col:
            continue
        x0, x10, xp = col
        y = (w[1] + w[3]) / 2
        line = [v for v in W if abs((v[1] + v[3]) / 2 - y) < 2.5 and x0 <= v[0] < xp + 40]
        desc = ' '.join(v[4] for v in sorted(line, key=lambda v: v[0]) if w[2] < v[0] < x10 - 8)
        mark = lambda cx: {v[4] for v in line if cx - 10 <= v[0] < cx + 20 and v[4] in ('', 'OPTION')}
        m10, mxp = mark(x10), mark(xp)
        kind = 'kit' if '' in mxp else 'option' if 'OPTION' in mxp else None
        if kind is None or (kind == 'option' and not with_options) or w[4] in seen:
            continue
        seen.add(w[4])
        out.append({'ref': w[4], 'description': desc, 'type': kind, 'x10': '' in m10})
    return out


# ---------- Aigoin Racing (PrestaShop) ----------

def aigoin_cards(page_html):
    res = {}
    for art in page_html.split('<article class="product-miniature')[1:]:
        t = text(art.split('</article>')[0])
        # the reference ends the name ("... - XRAY - 902310"), sometimes glued to a dash ("-XRAY -951438")
        m = re.search(r'(?<!\w)(' + REF + r')(?![\w-])', t, re.I)
        if not m:
            continue
        ref = m.group(1).upper()
        price = re.search(r'€\s?([\d.,]+)', t)
        st = ('last' if re.search(r'last items', t, re.I) else 'stock' if re.search(r'in stock', t, re.I)
              else 'out' if re.search(r'out of stock|out-of-stock', t, re.I) else '?')
        res.setdefault(ref, (float(price.group(1).replace(',', '')) if price else None, st))
    return res


def aigoin_all():
    res = {}
    for p in range(1, 20):
        h = get(f'{AIGOIN_CAT}?page={p}')
        cards = aigoin_cards(h)
        if not cards or set(cards) <= set(res):
            break
        res.update({k: v for k, v in cards.items() if k not in res})
    return res


def aigoin_search(ref):
    h = get(f'{AIGOIN}/en/search?controller=search&s={urllib.parse.quote(ref)}')
    return aigoin_cards(h).get(ref)


# ---------- Tonisport (Shopware) ----------

def toni_cards(page_html):
    res = {}
    for box in page_html.split('class="card product-box')[1:]:
        t = text('<x ' + box)
        m = re.search(r'\b[A-Z]{2}-(' + REF + r')(?![\w-])', t)
        if not m:
            continue
        price = re.search(r'€\s?([\d.,]+)', t)
        st = 'out' if re.search(r'out of stock', t, re.I) else 'stock' if re.search(r'in stock', t, re.I) else '?'
        res.setdefault(m.group(1).upper(), (float(price.group(1).replace(',', '')) if price else None, st))
    return res


def toni_all():
    res = {}
    for p in range(1, 30):
        cards = toni_cards(get(f'{TONI_CAT}?p={p}'))
        if not cards or set(cards) <= set(res):
            break
        res.update({k: v for k, v in cards.items() if k not in res})
    return res


def toni_search(ref):
    return toni_cards(get(f'{TONI}/en/search?search={urllib.parse.quote(ref)}')).get(ref)


# ---------- report ----------

A_LABEL = {'stock': 'En stock', 'last': 'Derniers articles', 'out': 'Rupture', '?': 'Inconnu'}
T_LABEL = {'stock': 'En stock', 'out': 'Rupture', '?': 'Inconnu'}

# Parts most likely to break or wear out, from general 1/10 pan car experience (no breakage statistics).
RISK = {
    'Choc avant': ['372261', '375220', '372143', '372096', '371215', '372215', '372225'],
    'Direction': ['372661', '372662', '322610', '372503'],
    'Arrière': ['375012', '375892', '371187', '371186'],
    'Usure': ['375080', '375050', '106211', '378141', '378153', '309402'],
}
RISK_OF = {ref: kind for kind, refs in RISK.items() for ref in refs}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--options', action='store_true', help='also list the XP10 option parts')
    ap.add_argument('--out', help='CSV path (default tools/out/xp10_parts_<date>.csv)')
    a = ap.parse_args()
    today = datetime.date.today().isoformat()
    out = a.out or os.path.join(ROOT, 'tools', 'out', f'xp10_parts_{today}.csv')

    parts = kit_parts(a.options)
    print(f'{len(parts)} parts from the parts list')
    A = aigoin_all(); print(f'Aigoin listing: {len(A)} products')
    T = toni_all(); print(f'Tonisport listing: {len(T)} products')
    for p in parts:
        r = p['ref']
        if r not in A:
            hit = aigoin_search(r)
            if hit: A[r] = hit
        if r not in T:
            hit = toni_search(r)
            if hit: T[r] = hit

    os.makedirs(os.path.dirname(out), exist_ok=True)
    ok = lambda s: s in ('stock', 'last')
    with open(out, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['ref', 'description', 'type', 'x10_aussi', 'aigoin_prix', 'aigoin_dispo',
                    'tonisport_prix', 'tonisport_dispo', 'risque', 'releve'])
        for p in parts:
            ap_, tp = A.get(p['ref']), T.get(p['ref'])
            w.writerow([p['ref'], p['description'], p['type'], 'oui' if p['x10'] else 'non',
                        f'{ap_[0]:.2f}' if ap_ and ap_[0] is not None else '', A_LABEL[ap_[1]] if ap_ else 'Non référencé',
                        f'{tp[0]:.2f}' if tp and tp[0] is not None else '', T_LABEL[tp[1]] if tp else 'Non référencé',
                        RISK_OF.get(p['ref'], ''), today])

    none = [p for p in parts if not ok((A.get(p['ref']) or (0, ''))[1]) and not ok((T.get(p['ref']) or (0, ''))[1])]
    print(f"Aigoin: {sum(ok((A.get(p['ref']) or (0, ''))[1]) for p in parts)} available, "
          f"Tonisport: {sum(ok((T.get(p['ref']) or (0, ''))[1]) for p in parts)} available, "
          f'{len(none)} available nowhere')
    for p in none:
        print(f"  - {p['ref']} {p['description']}")
    compare(out)
    print(out)


def compare(out):
    """Print what changed since the previous report in the same folder."""
    folder = os.path.dirname(out)
    older = sorted(f for f in os.listdir(folder)
                   if re.fullmatch(r'xp10_parts_\d{4}-\d{2}-\d{2}\.csv', f) and os.path.join(folder, f) != out)
    if not older:
        return
    prev = {r['ref']: r for r in csv.DictReader(open(os.path.join(folder, older[-1])))}
    changes = []
    for r in csv.DictReader(open(out)):
        o = prev.get(r['ref'])
        if not o:
            continue
        for shop in ('aigoin', 'tonisport'):
            if o[shop + '_dispo'] != r[shop + '_dispo']:
                changes.append(f"  - {r['ref']} {shop}: {o[shop + '_dispo']} -> {r[shop + '_dispo']}")
            if o[shop + '_prix'] != r[shop + '_prix'] and o[shop + '_prix'] and r[shop + '_prix']:
                changes.append(f"  - {r['ref']} {shop}: {o[shop + '_prix']} € -> {r[shop + '_prix']} €")
    print(f'Changes since {older[-1]}: {len(changes) or "none"}')
    print('\n'.join(changes))


if __name__ == '__main__':
    main()
