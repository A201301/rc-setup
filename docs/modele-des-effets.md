# Modèle des effets : comment les « points » sont attribués

Ce document explique d'où viennent les chiffres du panneau **Effet en direct** (barres Inscription, Milieu de virage, Sortie, Motricité, Stabilité, Réactivité et curseur d'équilibre) des pages Roche P10W EVO2 et XRAY XP10, et ce qu'ils valent.

## À lire d'abord : le degré de fiabilité

- **Le sens** d'un effet (▲ / ▼) est fiable quand le réglage porte le badge **Manuel p.X** : il reprend ce que dit le manuel du constructeur. Avec le badge **Général**, c'est une règle courante de pan-car, pas une donnée constructeur.
- **L'amplitude** (0,1 à 1,5) n'est **jamais** issue d'une source. Les manuels donnent seulement le sens, sans intensité. Les amplitudes ont été estimées par une session Claude, avant la création du dépôt : elles sont déjà dans le premier commit (`561fa8a`, 29/11/2026, page Roche), puis ont été reprises et adaptées pour l’XP10 (commit `7f35d33`, 02/12/2026). Elles n'ont pas été mesurées, ni testées sur piste, ni relues par un pilote.
- Conséquence : la page sert à voir **dans quel sens** va un ensemble de modifications et lesquelles pèsent *à peu près* le plus. Les valeurs chiffrées (« +1,3 ») ne sont pas des mesures et deux réglages à 0,4 ne sont pas forcément équivalents sur la voiture.

## Les six critères

| Lettre | Critère | Sens « + » |
|---|---|---|
| E | Inscription (turn-in) | plus de direction en entrée de virage |
| M | Milieu de virage | plus de direction en courbe |
| X | Direction en sortie | plus de direction à l'accélération |
| T | Motricité arrière | plus de grip arrière |
| S | Stabilité | voiture plus stable, plus facile |
| R | Réactivité | voiture plus vive, réponse plus directe |

## Échelle utilisée

Chaque réglage a un vecteur `fx` dans `js/data/model.js` : la variation de chaque critère pour **une unité de variation** du réglage. L'unité dépend du type de champ :

| Type de champ | Unité de variation | Exemple |
|---|---|---|
| Nombre (`num`) | `per` unités (souvent 1 mm, 1°, 0,5 mm…) | cambrure : pour 1° |
| Huile (`oil`) | un **doublement** de viscosité (calcul en log₂) | 10K → 20K = 1 unité ; 10K → 60K ≈ 2,6 unités |
| Option ordonnée (`opt` + `ord`) | un cran dans la liste | ressort avant Soft → Medium |
| Option non ordonnée (`opt`) | `fx` propre à chaque option ; l'effet est la différence entre l'option choisie et celle de la référence | essieu avant, position d'Ackermann |
| Vis multiples (`multi`) | une vis ajoutée | points de rigidité du châssis |
| Zones (`bands`) | de nulle à totale | surface d'additif |

Repères de l'échelle (126 coefficients Roche, 122 XP10, de 0,1 à 1,5, médiane 0,4) :

- **0,1–0,2** : effet secondaire, à peine sensible seul ;
- **0,3–0,5** : effet net d'un cran courant ;
- **0,6–0,8** : effet principal du réglage ;
- **1 et plus** : réglage parmi les plus puissants de la voiture.

Ces repères décrivent l'intention de l'échelle, pas une calibration.

## Calcul

1. Pour chaque réglage différent de la référence : `effet = fx × nombre d'unités de variation` (code : `analyse()` dans `js/app.js`). Les composantes inférieures à 0,05 sont ignorées.
2. Les effets de tous les réglages modifiés sont **additionnés** critère par critère. Le modèle est linéaire : aucune interaction entre réglages, aucune saturation (sauf l'affichage).
3. Barres : la barre est pleine à ±4.
4. Curseur d'équilibre : `0,4·E + 0,35·M + 0,25·X − 0,6·T − 0,35·S`, ramené sur ±3 pour la position. Libellé : moins de 0,2 = « Globalement neutre », moins de 0,8 = « Léger », moins de 1,8 = « Net », au-delà = « Fort ». Ces pondérations sont elles aussi des choix, pas des données.

## Limites connues

- Linéarité : doubler une modification double l'effet, ce qui est faux aux extrêmes (une huile de 60K n'a pas forcément 2,6 fois l'effet d'un doublement).
- Indépendance : en réalité, l'effet d'un réglage dépend des autres (par exemple l'huile des tubes latéraux et la dureté des ressorts latéraux).
- Les conditions (adhérence, surface) ne changent pas les coefficients ; elles servent seulement aux conseils du manuel dans le panneau latéral (XP10).
- Les deux voitures ont des échelles indépendantes : comparer un chiffre Roche et un chiffre XP10 n'a pas de sens.

## Comment améliorer la fiabilité

- Relire les tableaux ci-dessous avec un pilote expérimenté et corriger les amplitudes qui semblent fausses.
- Noter les essais sur piste (modification unique, ressenti sur chaque critère) et ajuster les coefficients en conséquence.
- Garder la règle : le **sens** vient du manuel quand il existe ; seule l'amplitude est à régler.

## Tableaux des coefficients

Tableaux générés depuis le code (ne pas les modifier à la main). Pour les régénérer après une modification de `model.js` :

```sh
node tools/fx_table.js Roche-P10Evo/js/data/model.js
node tools/fx_table.js Xray-XP10/js/data/model.js
```

Les options sans effet (souvent l'option du kit) ne sont pas listées : leur `fx` vaut 0.

### XRAY XP10

#### Front suspension

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Front springs | `f_spring` | par cran | Manuel p.10 | +0,4 | -0,6 |  |  | +0,1 | +0,7 |
| Kingpin oil | `kp_oil` | par doublement de viscosité | Manuel p.10 | -0,3 | -0,4 |  |  | +0,7 | -0,7 |
| Caster | `caster` | pour 1 ° | Manuel p.7 | +0,2 | +0,3 | +0,7 |  | -0,1 |  |
| Camber | `camber` | par cran | Manuel p.9 | +0,5 | +0,8 |  |  | -0,4 | +0,2 |
| Front droop | `f_droop` | pour 1 mm | Manuel p.10 |  | +0,7 |  |  | -0,3 | -0,6 |
| Front ride height | `f_rh` | pour 1 mm | Manuel p.10 | -0,1 |  |  |  | +0,4 | -0,4 |
| Bump steer shim | `bump_shim` | pour 1 mm | Manuel p.8 |  | -0,6 |  |  | +0,4 |  |
| Front brace | `f_brace` | par cran | Manuel p.8 |  | -0,4 |  |  | -0,1 | +0,7 |
| Front wheel axle — 1 mm less trail | `w_axle=trail` | option (écart avec une option sans effet) | Manuel p.8 |  | -0,4 |  |  |  | +0,3 |
| Ackermann position — Outside | `ack_pos=outside` | option (écart avec une option sans effet) | Manuel p.8 | +0,5 | +0,4 |  |  | -0,2 | +0,3 |
| Servo saver — Alu adj. inner | `servo_saver=adj_in` | option (écart avec une option sans effet) | Manuel p.25 |  |  |  |  |  | +0,4 |
| Servo saver — Alu adj. center | `servo_saver=adj_mid` | option (écart avec une option sans effet) | Manuel p.25 |  |  |  |  |  | +0,4 |
| Servo saver — Alu adj. outer | `servo_saver=adj_out` | option (écart avec une option sans effet) | Manuel p.25 |  |  |  |  |  | +0,4 |
| Servo saver — Alu fixed | `servo_saver=fixed` | option (écart avec une option sans effet) | Manuel p.25 |  |  |  |  |  | +0,5 |
| Front width | `f_width` | pour 1 mm | Manuel p.31 | -0,2 | -0,2 |  |  | +0,25 | -0,2 |
| Toe-out | `toe` | pour 1 ° | Général | +0,8 |  |  |  | -0,8 | +0,5 |
| Wheelbase | `wheelbase` | par cran | Manuel p.7 | +0,4 | +0,5 |  |  | -0,6 |  |

#### Chassis & layout

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Chassis flex (side brace points) | `flex` | par vis ajoutée | Manuel p.24 |  | -0,25 |  | -0,25 | +0,3 | +0,3 |

#### Center shock & bump spring

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Shock oil | `c_oil` | par doublement de viscosité | Général | +0,4 |  |  | -0,3 | +0,4 | +0,2 |
| Shock rebound | `c_rebound` | pour 10 % | Général |  |  |  | +0,3 | +0,2 | -0,2 |
| Tube oil | `tube_oil` | par doublement de viscosité | Général |  |  |  |  | +0,4 | -0,3 |
| Shock shim front | `shock_fr_shim` | pour 1 mm | Manuel p.25 |  |  | -0,5 |  | +0,3 |  |
| Shock shim rear | `shock_re_shim` | pour 1 mm | Manuel p.25 |  |  | +0,5 |  | -0,3 |  |
| Bump spring type — Straight-linear | `b_type=straight` | option (écart avec une option sans effet) | Manuel p.16 |  |  | -0,2 |  | +0,4 | -0,3 |

#### Side damping & springs

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Side tube oil | `s_oil` | par doublement de viscosité | Général |  | -0,2 |  | -0,2 | +0,5 | -0,2 |
| Side springs | `s_spring` | par cran | Général | +0,2 |  |  | -0,3 | +0,2 | +0,3 |
| Side spring preload | `preload` | par cran | Général |  |  |  | -0,1 | +0,1 | +0,2 |

#### Rear pod

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Pod angle | `pod_angle` | pour 1 mm | Manuel p.12 |  |  | -0,6 | +0,6 |  |  |
| Roll-center shim (under) | `rc_under` | pour 1 mm | Manuel p.14 | +0,4 | +0,4 | +0,3 | -0,3 |  |  |
| Pivot mounting | `pivot_pos` | par cran | Manuel p.14 | +0,5 | +0,4 |  | -0,4 | -0,3 |  |
| Side link shims front | `link_fr_shim` | pour 1 mm | Manuel p.15 |  | -0,5 |  |  | +0,4 |  |
| Side link shims rear | `link_re_shim` | pour 1 mm | Manuel p.15 |  | -0,5 |  |  | +0,3 |  |
| Pod link position | `pod_link` | par cran | Manuel p.15 |  | +0,5 |  |  | -0,4 |  |
| Rear ride height | `r_rh` | pour 1 mm | Général | +0,2 |  |  | +0,4 | -0,2 | -0,4 |
| Rear droop | `droop` | pour 1 mm | Général |  | +0,3 |  | +0,5 |  | -0,4 |
| Diff setting | `diff` | par cran | Général | -0,2 |  | -0,5 | +0,4 | +0,4 |  |
| Gear diff oil | `diff_oil` | par doublement de viscosité | Général |  |  | -0,3 | +0,3 |  |  |
| Rear axle — Steel | `r_axle=steel` | option (écart avec une option sans effet) | Général |  |  |  | +0,3 | +0,3 | -0,3 |
| Rear width | `r_width` | pour 1 mm | Général |  | -0,1 |  | +0,1 | +0,2 |  |

#### Tyres

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Front diameter | `f_dia` | pour 1 mm | Général | +0,3 | +0,3 |  |  |  |  |
| Front additive time | `f_time` | pour 1 min | Général | +0,3 | +0,4 |  |  |  |  |
| Front additive area | `f_area` | de nulle à totale | Général | +0,8 | +1 |  |  |  |  |
| Rear diameter | `r_dia` | pour 1 mm | Général |  |  |  | +0,3 |  |  |
| Rear additive time | `r_time` | pour 1 min | Général |  |  |  | +0,5 |  |  |
| Rear additive area | `r_area` | de nulle à totale | Général |  |  |  | +1,5 |  |  |

### Roche Rapide P10W EVO2

#### Plastic material

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Pod link — Hard | `podlink=hard` | option (écart avec une option sans effet) | Général |  |  |  | -0,3 |  | +0,4 |
| Upper arm — Hard | `upperarm=hard` | option (écart avec une option sans effet) | Général |  | -0,2 |  |  |  | +0,3 |
| Front lower arm pivot — Hard | `flap1=hard` | option (écart avec une option sans effet) | Général |  | -0,2 |  |  |  | +0,2 |
| Front caster block — Hard | `casterblock=hard` | option (écart avec une option sans effet) | Général |  | -0,1 |  |  | +0,2 | +0,3 |

#### Caster

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Caster spacer | `caster` | par cran | Général | -0,7 |  | +0,7 |  | +0,8 | -0,4 |
| Reactive caster | `reactive` | par cran | Manuel p.8 | +0,7 | -0,6 |  |  | -0,3 |  |

#### Front suspension

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Front spring | `f_spring` | par cran | Général | -0,3 | -0,8 |  |  | +0,2 | +0,8 |
| Roll-centre shim | `rc_shim` | pour 0,5 mm | Manuel p.9 | +0,6 |  |  |  | -0,2 | +0,5 |
| Ackermann (knuckle ball) — Inner | `ackermann=inner` | option (écart avec une option sans effet) | Manuel p.8 | +0,3 |  |  |  |  | +0,6 |
| Front damper oil | `f_oil` | par doublement de viscosité | Général | -0,6 | +0,2 |  |  | +0,8 | -0,8 |
| Camber | `camber` | pour 1 ° | Général | -0,4 | -1 |  |  |  |  |
| Toe per wheel | `toe` | pour 1 ° | Général | -1,2 |  |  |  | +1 | -0,8 |
| Front ride height | `f_rh` | pour 1 mm | Général | +0,4 | +0,5 |  |  | -0,2 | -0,5 |
| Front width | `f_width` | pour 1 mm | Général | -0,15 | -0,15 |  |  | +0,2 |  |
| Width spacers | `w_spacer` | pour 1 mm | Général | -0,3 | -0,3 |  |  | +0,4 |  |
| Front chassis brace — Fitted | `f_brace=yes` | option (écart avec une option sans effet) | Manuel p.10 | +0,2 |  |  |  |  | +0,7 |

#### Chassis & layout

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Upper deck screws | `deck` | par vis ajoutée | Manuel p.4 |  | -0,25 |  | -0,25 | +0,1 | +0,35 |
| Battery position — Inline forward | `battery=forward` | option (écart avec une option sans effet) | Manuel p.16 | +0,4 | +0,3 |  | -0,3 |  |  |
| Battery position — Cross chassis | `battery=cross` | option (écart avec une option sans effet) | Manuel p.16 | -0,4 | -0,2 |  |  | +0,5 | -0,5 |
| Rear chassis brace — Fitted | `r_brace=yes` | option (écart avec une option sans effet) | Manuel p.3 |  |  |  | +0,2 | +0,7 |  |

#### DVS-V3 rear center shock

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Damper type — Long | `damper=long` | option (écart avec une option sans effet) | Manuel p.14 | -0,3 |  |  | +0,6 | +0,3 | -0,5 |
| Oil | `c_oil` | par doublement de viscosité | Général | +0,6 |  |  | -0,5 | +0,4 | +0,3 |
| Spring | `c_spring` | par cran | Général | +0,5 |  |  | -0,5 |  | +0,5 |
| Piston — 4 holes | `c_piston=4` | option (écart avec une option sans effet) | Général | -0,4 |  |  | +0,4 | -0,3 |  |
| O-ring — Double | `c_oring=double` | option (écart avec une option sans effet) | Général | +0,2 |  |  |  | +0,3 | -0,2 |
| Rebound | `c_rebound` | pour 10 % | Général |  |  |  | +0,3 | +0,2 | -0,2 |

#### Micro side shocks

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Spring — M.Hard | `s_spring=mhard` | option (écart avec une option sans effet) | Général | +0,4 |  |  | -0,5 |  | +0,5 |
| Oil | `s_oil` | par doublement de viscosité | Général | +0,3 |  |  | -0,3 | +0,6 | -0,3 |
| Rebound | `s_rebound` | pour 10 % | Général |  |  |  | +0,2 | +0,1 |  |
| Piston — 3 holes | `s_piston=3` | option (écart avec une option sans effet) | Général |  |  |  | +0,3 | -0,4 | +0,2 |

#### Rear pod & links

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Side link position | `link_pos` | par cran | Manuel p.2 |  | -0,6 |  | +0,3 | +0,6 |  |
| Side link angle — Angle more | `link_angle=more` | option (écart avec une option sans effet) | Manuel p.2 | +0,2 | +0,6 |  |  | -0,3 |  |
| Upper pod plate — Forward | `pod_plate=forward` | option (écart avec une option sans effet) | Manuel p.4 |  |  |  | +0,3 | +0,5 |  |
| Upper pod plate — Rearward | `pod_plate=rearward` | option (écart avec une option sans effet) | Manuel p.4 |  |  | +0,6 |  | -0,2 |  |
| Center pivot brace — -0.5 | `pivot_brace=-0.5` | option (écart avec une option sans effet) | Manuel p.2 |  |  |  | +0,3 | +0,6 |  |
| Rear ride height | `r_rh` | pour 1 mm | Général | +0,3 |  |  | +0,5 | -0,2 | -0,5 |
| Droop | `droop` | pour 1 mm | Général |  | +0,3 |  | +0,6 |  | -0,5 |
| Diff setting | `diff` | par cran | Général | +0,3 |  | +0,5 | -0,3 | -0,4 |  |
| Differential axle — Steel | `diff_axle=steel` | option (écart avec une option sans effet) | Général |  |  |  | +0,3 | +0,4 | -0,4 |

#### Tyres

| Réglage | `id` | Variation | Source | E | M | X | T | S | R |
|---|---|---|---|--:|--:|--:|--:|--:|--:|
| Front diameter | `f_dia` | pour 1 mm | Général | +0,3 | +0,3 |  |  |  |  |
| Front additive time | `f_time` | pour 1 min | Général | +0,3 | +0,4 |  |  |  |  |
| Front additive area | `f_area` | de nulle à totale | Général | +0,8 | +1 |  |  |  |  |
| Rear diameter | `r_dia` | pour 1 mm | Général |  |  |  | +0,3 |  |  |
| Rear additive time | `r_time` | pour 1 min | Général |  |  |  | +0,5 |  |  |
| Rear additive area | `r_area` | de nulle à totale | Général |  |  |  | +1,5 |  |  |
