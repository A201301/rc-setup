# XP10 : inventaire des réglages (à valider)

Source : fiche XRAY `xp10_2026_set_up_basic.pdf` (champs de formulaire, voir `xp10-sheet-fields.json`) et manuel `x10_2026_manual_v01_low.pdf`.
Les pages « Manuel p.X » sont les numéros **imprimés** dans le manuel (= page du PDF).

Légende source de l'effet : **M** = sens donné par le manuel XRAY · **G** = règle générale de pan-car · **—** = noté seulement (pas d'effet modélisé).

## Épreuve & conditions

| Réglage | Champ fiche | Type / options | Basic | Effet |
|---|---|---|---|---|
| Épreuve, piste, pilote, date | `race` `track` `name` `date` | texte | « Basic Set-Up XP10 » | — |
| Temp. piste, pos. qualif, pos. finale | `temperature` `qual` `final` | nombre / texte | | — |
| Meilleur tour, série (tours / temps) | `best-lap` `laps` `time` | texte | | — |
| Revêtement | `track_surface` | moquette / asphalte | asphalte | — |
| Type de piste | `track_layout` | technique / mixte / rapide | mixte | — |
| Adhérence | `traction` | faible / moyenne / forte | moyenne | — (sert aux conseils du manuel) |

## Train avant

| Réglage | Champ fiche | Type / options | Basic | Effet |
|---|---|---|---|---|
| Ressort avant | `fr-spring` | C : or 1.5-1.7 / argent 1.8-2.0 / noir 2.1-2.3 (kit XP10) / autre | 2.1 | **M p.10** dur : plus réactif, plus de direction initiale (forte adhérence, piste lisse) ; souple : plus facile sur les bosses, plus de direction en milieu de virage |
| Huile des pivots | `lube` | cSt (kit 10K) | 15K | **M p.10** plus fluide : plus réactif et plus de vitesse en courbe, plus difficile (faible adhérence) ; plus épaisse : plus stable, moins réactif (forte adhérence) |
| Chasse | `link shim` (mal nommé) | degrés | 3 | **M p.7** plus : plus de grip avant (surtout à l'accélération), risque de « traction roll » ; moins : l'inverse |
| Cales de chasse | `caster-shim` | mm (différence avant/arrière : 2 mm = 3°) | 2 | — (sert à obtenir la chasse) |
| Carrossage | `l-camber` + `r-camber` → **un seul champ** | degrés : pivots 0.5° / 1° (kit, 3 points) / 1.5° | 1.0 | **M p.9** plus : plus de direction, plus difficile ; moins : moins de direction, plus facile, évite le « traction roll » |
| Débattement avant | `fr-droop` | mm | 1.0 | **M p.10** plus : moins réactif au début, plus de grip avant en milieu de virage, moins précis ; moins : moins de roulis, change de direction plus vite (forte adhérence) |
| Cales sur / sous la fusée | `king-pin-shim-up` `king-pin-shim-down` | mm (kit 0.3 / 2.0) | 0 / 2 | — (règlent le débattement et la hauteur d'axe) |
| Garde au sol avant | `fr-ride-height` | mm | 5.0 | **M p.10** la plus basse possible ; plus haute sur piste bosselée : plus stable |
| Cales de garde au sol | `ride-height-washer` `ride-height-shims` | mm | 6 / 0 | — |
| Cale anti-bump-steer | `bump-steer-shim` | mm (kit 2) | 2.0 | **M p.8** plus épaisse : moins de direction en courbe, plus facile |
| Renfort avant | `fr-brace` | souple (sans) / moyen (1×, kit) / raide (2×) | moyen | **M p.8** souple : moins réactif, plus de grip mécanique (faible adhérence, asphalte) ; raide : réactivité maximale, moins de grip (forte adhérence) |
| Axe de roue avant | `wheel-axle` | kit / 1 mm moins de chasse dynamique (trail) | kit | **M p.8** 1 mm : libère la voiture, moins de grip avant, plus de vitesse en courbe |
| Bloc de direction | `steer-block1` | alu (kit) / composite | alu | — |
| Trou Ackermann | `acker-position` | intérieur (kit) / extérieur | extérieur | **M p.8** intérieur : plus d'Ackermann, moins agressif, moins de grip avant ; extérieur : plus agressif, plus de grip avant |
| Cales Ackermann (×2) | `ackermann-shims1` `ackermann-shims2` | mm | 0 / 3 | — (M p.25 : réglage fin de l'Ackermann, sans sens donné) |
| Sauve-servo | `servo-saver` | kit / alu réglable intérieur / centre / extérieur / alu fixe | kit | **M p.25** alu : plus rigide, meilleure réponse ; positions = 3 réglages d'Ackermann (sans sens donné) |
| Position tringlerie | `linkage-position` | 1 / 2 | 1 | — |
| Largeur avant | `fr-width` | mm | 215 | **M p.31** plus large : plus facile, moins de direction, moins réactif ; plus étroit : l'inverse |
| Ouverture (parallélisme) | `toe-out` | degrés | 1.0 | **G** plus d'ouverture : entrée plus vive, moins stable |
| Empattement | `wheelbase1` | long (avant) / standard / court (arrière) | standard | **M p.7** long : plus stable, plus facile (grandes pistes) ; court : tourne mieux (pistes serrées) |
| Butée de direction, cale de déport | `steer-lock` `offset-shim` | degrés / mm | — / 1.0 | — |

## Châssis

| Réglage | Champ fiche | Type / options | Basic | Effet |
|---|---|---|---|---|
| Châssis | `chassis` + `chassis-other` | carbone (kit) / autre | carbone | — |
| Raideur du châssis (renforts latéraux) | `side-brace01` + points `side-brace-flex1…4` | souple (sans) / moyen (milieu + arrière) / moyen-raide (+ milieu-avant) / raide (+ avant) | raide (4 points) | **M p.24** souple : plus de grip mécanique (faible adhérence, asphalte) ; raide : plus stable, moins de roulis, moins de grip (forte adhérence) |
| Type d'accu | `battery-type` | shorty / mid size | mid size | — |
| Servo : taille, support, plots | `servo-type1` `servo-mount` `servo-post` | standard / mid / micro · fixe / flottant · 1 / 2 | standard · fixe · 2 | — |

## Arrière

| Réglage | Champ fiche | Type / options | Basic | Effet |
|---|---|---|---|---|
| Angle du pod | `pod-angle` | écart en mm (3.5 = pod à plat) | 3.5 | **M p.12** plus : pro-squat, moins de direction à l'accélération, plus de motricité ; moins : anti-squat, l'inverse |
| Centre de roulis arrière | `roll-center-shim01` `roll-center-shim02` | mm (kit 1) | 1.0 / 1.0 | **M p.14** plus de cales sous le support : centre plus haut, plus de rotation ; sans cale : plus bas, plus de motricité, plus de roulis |
| Position du pivot | `pivot-mounting-pos` | avant / milieu (kit) / arrière | milieu | **M p.14** arrière : plus de direction initiale et de rotation (forte adhérence) ; avant : le plus tolérant, garde la motricité |
| Cales de biellettes avant / arrière | `link-fr-shim` `link-re-shim` | mm (kit 2 / 0 = droites) | 2.0 / 0 | **M p.15** moins de cales à l'avant : plus de direction en courbe, plus difficile ; plus à l'arrière : moins de direction (déconseillé) |
| Position des biellettes | `pod-link` | extérieure (kit) / milieu / intérieure (à éviter) | milieu | **M p.15** extérieure : moins inclinées, plus facile ; milieu : plus de direction en courbe |
| Ressort arrière | `springs2` + `shock-spring` / `Straight-linear` | conique-progressif / droit-linéaire + C | conique 1.7-1.8 | **M p.16** plus raide : plus réactif, plus de direction à l'accélération ; conique : plus agressif, plus rapide ; droit : plus neutre, plus facile |
| Ressorts latéraux | `side-springs` | C 0.5 / 0.6 / 0.9 / 1.2 (kit XP10) / 1.5 / 1.8 | 1.2 | **G** plus durs : moins de roulis, plus réactif, moins de grip arrière |
| Précharge des ressorts latéraux | `preload` | faible / moyenne / forte | faible | **G** |
| Bague excentrique | `ecc-bush` | 11 crans : haut 2.5 … 0 … bas 2.5 | bas 1.0 | — (règle la garde au sol arrière, M p.20) |
| Garde au sol arrière | `re-ride-height` | mm | 5.5 | **G** |
| Débattement arrière | `droop` | mm | 1.5 | **G** (M p.16 : lié à la précharge du ressort arrière) |
| Amortisseur central | `cent-shock` | amortisseur central / tube central | amortisseur | — |
| Huile amortisseur / rebond | `shock-oil` `shock-rebound` | cSt / % | 2000 / 0 | **G** |
| Huile du tube central | `rebound` (mal nommé) | cSt | — | **G** |
| Angle de l'amortisseur | `shock-fr-shim` `shock-re-shim` | mm | 0.5 / 2.0 | **M p.25** plus de cale à l'arrière : amortissement plus progressif, plus de direction à l'accélération ; moins : plus linéaire, plus stable |
| Amortissement latéral (tubes) | `damping-oil` | cSt (kit 10K) | 50K | **M p.18** forte adhérence : huile plus épaisse ; faible adhérence / asphalte : plus fluide |
| Type de différentiel | `differential` | à billes (kit) / à pignons / axe rigide | à billes | — |
| Serrage du diff | `diff-setting` | 5 crans libre → serré | serré | **G** plus serré : plus de motricité, moins de direction en sortie |
| Huile du diff à pignons | `diff-oil` | cSt | — | **G** |
| Axe arrière | `rear-axle` | graphite / acier | acier | **G** acier : plus de motricité et de stabilité |
| Largeur arrière | `rear-width` | mm | 234 | **G** plus large : plus stable |
| Cale (moteur / pod) | `motor-shim` | mm | — | — |

## Pneus

| Réglage | Champ fiche | Type / options | Basic | Effet |
|---|---|---|---|---|
| Caoutchouc / mousse | `rubber-foam` | caoutchouc / mousse | mousse | — |
| Pneus AV / AR | `tires-type-front` `tires-type-re` | texte | | — |
| Diamètre AV / AR | `diameter-front` `diameter-re` | mm | | **G** comme la Roche |
| Additif, temps, essuyage AV / AR | `additive-*` `additive-timing-*` `wipe-of-time-*` | texte / min | | **G** comme la Roche |
| Colle des flancs | `side-wall-glue` | mm | | — |

## Motorisation & électronique

| Réglage | Champ fiche | Type / options | Basic | Effet |
|---|---|---|---|---|
| Couronne, pignon, rapport final | `spur` `pinion` `fdr` | dents ; rapport calculé | | rapport + développement calculés (comme la Roche) |
| Moteur, variateur, servo, accu, carrosserie | `motor` `speedo` `servo` `battery` `body-type` | texte | | — |
| Commentaires | `comments` | texte | | — |

## Ajouts hors fiche (gardés de la page Roche, écrits dans COMMENTS à l'impression)

Poids (châssis, accu, carrosserie, total calculé), avance moteur + boost / turbo du variateur (total calculé), mémo.

## Points à valider

1. Le manuel se contredit sur les pivots de carrossage : p.6 donne 0.5° / **1° (kit)** / 1.5°, p.9 parle de 1.5° (kit) / 1° / 2°. Je suis la p.6, cohérente avec la fiche basic (1.0).
2. Ackermann : le manuel donne « intérieur » comme réglage d'origine, la fiche basic coche « extérieur ». Le setup de base suivra la fiche.
3. Raideur du châssis : la fiche basic coche les 4 points = « raide ».
4. Faut-il garder les champs servo (taille, support, plots), tringlerie, cales Ackermann et la cale moteur, notés seulement ?
