# Outils : découper le manuel en SVG

`pdftool.py` découpe des sections d'un manuel PDF en fichiers **SVG** (ou PNG / JPEG) pour les schémas des fiches de réglage.

## Installation (une fois)

```sh
tools/setup.sh
```

Crée `tools/.venv` avec PyMuPDF (version figée dans `requirements.txt`). Le dossier `.venv` n'est pas versionné.

## Repérer une section

```sh
tools/.venv/bin/python tools/pdftool.py info    Xray-XP10/doc/x10_2026_manual_v01_low.pdf
tools/.venv/bin/python tools/pdftool.py preview Xray-XP10/doc/x10_2026_manual_v01_low.pdf --pages 6-8
```

- `info` liste les pages : nombre de tracés vectoriels, de mots et d'images intégrées.
- `preview` crée `tools/out/preview/pNN.png` avec une grille en **points PDF** (traits tous les 25 pt, valeurs tous les 50 pt). On y lit le rectangle `x0,y0,x1,y1` de la section voulue.

Le numéro de page est celui du **fichier PDF** (1 = première page), pas le numéro imprimé sur la page.

## Extraire une section

```sh
tools/.venv/bin/python tools/pdftool.py svg Xray-XP10/doc/x10_2026_manual_v01_low.pdf 6 405,500,557,602 Xray-XP10/svg/f_spring.svg --jpeg 82
tools/.venv/bin/python tools/pdftool.py img Xray-XP10/doc/x10_2026_manual_v01_low.pdf 6 405,500,557,602 out.jpg --dpi 200
```

- `svg` : textes et traits restent **vectoriels** (nets à toutes les tailles). Le texte est converti en tracés, donc le rendu ne dépend pas des polices installées (`--text` garde du vrai texte, plus léger).
- Tout ce qui est hors du rectangle est retiré du fichier : les pixels des images y deviennent blancs, les textes et traits entièrement dehors sont supprimés.
- `--jpeg 82` recompresse les images intégrées en JPEG (qualité 82) : fichiers 2 à 3 fois plus légers. `--max-px 1400` réduit en plus les très grandes images.
- `img` : la section en PNG ou JPEG, à la résolution `--dpi`.

## Tout régénérer d'un coup

Les sections retenues sont listées dans un fichier JSON par voiture, par exemple `tools/specs/xp10.json` :

```json
{
  "pdf": "../../Xray-XP10/doc/x10_2026_manual_v01_low.pdf",
  "out": "../../Xray-XP10/svg",
  "defaults": {"format": "svg", "jpeg": 82},
  "figs": [
    {"name": "f_spring", "page": 6, "rect": [405, 500, 557, 602], "note": "Front coil springs table (manual p.6)"}
  ]
}
```

```sh
tools/.venv/bin/python tools/pdftool.py batch tools/specs/xp10.json
tools/.venv/bin/python tools/pdftool.py batch tools/specs/xp10.json --only f_spring
```

Les chemins sont relatifs au fichier JSON. Chaque section peut changer `format` (`svg`, `png`, `jpg`), `jpeg`, `max_px`, `dpi` ou `text`.

## Bon à savoir

- Les manuels XRAY dessinent les pièces en **images** (rendus 3D), avec textes, cotes et tableaux en vectoriel : un SVG extrait contient donc les deux. Le manuel Roche était entièrement vectoriel.
- Les PDF des manuels restent hors de Git (`*/doc/` dans `.gitignore`) ; `tools/out/` aussi (aperçus et essais).

## Fiche de réglage d'une voiture : positions des cases et setup de base

Quand le constructeur fournit une fiche **remplie** sous forme de formulaire PDF (cas de la XRAY XP10) :

```sh
tools/.venv/bin/python tools/sheet_fields.py Xray-XP10/doc/xp10_2026_set_up_basic.pdf tools/specs/xp10-sheet-fields.json
python3 tools/sheet_layout.py tools/specs/xp10-sheet-map.json
```

- `sheet_fields.py` lit les champs du formulaire : nom, position, options et valeur.
- `tools/specs/xp10-sheet-map.json` relie chaque réglage de la page à son champ sur la fiche.
- `sheet_layout.py` génère `js/data/sheet-layout.js` (où écrire chaque valeur sur `svg/sheet.svg`) et `js/data/basic-setup.js` (le setup de base). Ces deux fichiers ne se modifient pas à la main.
