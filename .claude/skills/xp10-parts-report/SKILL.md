---
name: xp10-parts-report
description: Refresh the XRAY XP10 spare-parts report (availability and price at Aigoin Racing and Tonisport for every part of the XP10 parts list) and update its dashboard page. Use when the user asks to redo / refresh the XP10 parts availability, stock or price report.
---

# XP10 parts report

Re-checks every XP10 kit part of the XRAY parts list at Aigoin Racing and Tonisport, then updates
the report page https://claude.ai/artifact/2UChQMdvGReFAoTWQG5ib1 (artifact slug
`0be56dc1-8dac-4ea7-b433-306af587bea8`, a Data dashboard; its dataset `datasets/pieces` is a CSV file).

## 1. Run the script

```sh
tools/.venv/bin/python tools/parts_report.py            # kit parts (134)
tools/.venv/bin/python tools/parts_report.py --options  # kit + option parts (~475), only if the user asks
```

- It needs network access (run the Bash call outside the sandbox) and takes about 30 s (several minutes with `--options`).
- It needs `Xray-XP10/doc/x10_2026_part_list.pdf` (not versioned). If it is missing, download it from
  https://teamxray.com/downloads/72/x10_2026_part_list.pdf into `Xray-XP10/doc/`, after asking the user.
- It writes `tools/out/xp10_parts_<date>.csv` and prints: counts, the parts available nowhere, and the changes
  since the previous CSV in `tools/out/`.
- Sanity check before publishing: each store listing should report roughly 120-140 products. If one says 0 or
  every part is "Non référencé" for a store, the store's HTML changed: fix the parser in `tools/parts_report.py`
  (Aigoin is PrestaShop `article.product-miniature`, Tonisport is Shopware `.card.product-box`), do not publish.

## 2. Update the page

1. `upload_asset` the new CSV to the artifact (name `xp10_parts.csv`) and note the returned `/_blob/...` url.
2. `db_get` `datasets/pieces` for its version, then `db_write` one `update` with `ifVersion`:
   `source.url` = that url (copy it exactly from the upload result), `updated.at` = the current UTC time from
   `date -u +%Y-%m-%dT%H:%M:%SZ`, `updated.by` = `Claude (tools/parts_report.py)`.
   With `--options`, also set `title` to "Pièces XP10 (kit et options), prix et stocks".
3. The page draws the date from the CSV's `releve` column: no page edit is needed.
4. `db_whoami`, then read `data/users/<id>/check` and `runs` a few seconds later: `passed` and no `runs` is good.

## 3. Report to the user (in French)

Link to the page, the counts (available at Aigoin / Tonisport, parts available nowhere with their names),
and the changes since the last report (stock status and prices), as the script printed them.
