# RC Setup

Outils de réglage pour voitures RC, faits par des pilotes pour des pilotes.

## Roche Rapide P10W EVO2

Fiche de réglage interactive pour la Roche P10W EVO2 (pan-car 1/10).

👉 **https://a201301.github.io/rc-setup/Roche-P10Evo/p10w-evo2-setup.html**

Fonctionne sur ordinateur et sur téléphone, sans rien installer.

### Ce que fait la page

- **Tous les réglages de la voiture** : train avant, châssis, amortos, pod arrière, pneus, motorisation, poids, avec les valeurs d'origine du kit.
- **Effet en direct** : chaque modification par rapport à la référence montre son effet sur le comportement (inscription, milieu de virage, sortie, motricité, stabilité, réactivité). Les effets marqués « Manuel » viennent du manuel Roche, les autres sont des règles générales de pan-car.
- **Schémas du manuel** pour chaque réglage concerné, avec la page du manuel.
- **Fiche Roche officielle** remplie automatiquement, à imprimer ou à télécharger.
- **Aide-mémoire** ([`cheatsheet.html`](https://a201301.github.io/rc-setup/Roche-P10Evo/cheatsheet.html)) : l'effet de chaque réglage sur une seule page, avec la voiture vue de dessus, à imprimer en A4.
- **Setups intégrés** : réglage d'origine du kit, Ollie Payne (Eastbourne), Pat Ghee (MRTE).
- **Rapport final et développement** calculés à partir du pignon, de la couronne et du diamètre des pneus.
- Français / anglais, thème clair / sombre.

### Partager un setup

Les setups sont enregistrés **dans le navigateur** de chacun (rien n'est envoyé sur un serveur).

1. Menu **•••** → **Export…** : télécharge un fichier `.json`.
2. Envoie le fichier à un copain.
3. Il fait **•••** → **Import…** et choisit le fichier.

Pour qu'un setup apparaisse chez tout le monde dans **Setups…**, il faut l'ajouter dans [`js/data/presets.js`](Roche-P10Evo/js/data/presets.js) (voir plus bas).

## Organisation du projet

```
index.html                  page d'accueil (même contenu que ce README)
Roche-P10Evo/
├── p10w-evo2-setup.html    la page (structure seule)
├── cheatsheet.html         aide-mémoire des réglages (page autonome)
├── css/style.css           styles
├── js/
│   ├── data/
│   │   ├── model.js        réglages, effets, limites, conseils du manuel
│   │   ├── presets.js      setups intégrés
│   │   ├── figs.js         légendes des schémas
│   │   └── sheet-layout.js position des cases sur la fiche Roche
│   ├── i18n/fr.js          traduction française
│   └── app.js              logique de la page
├── svg/                    fiche Roche et schémas du manuel
├── img/top-view.jpg        vue de dessus du manuel (aide-mémoire)
└── doc/                    manuel et fiche vierge en PDF (non publiés, ignorés par Git)
```

C'est un site **100 % statique** : pas de serveur, pas de base de données, pas de dépendance. GitHub Pages publie le dépôt tel quel à chaque `git push`.

## Travailler sur la page

### Tester en local

Depuis le dossier `Roche-P10Evo` :

```sh
python3 -m http.server
```

puis ouvrir http://localhost:8000/p10w-evo2-setup.html.

La page s'ouvre aussi par double-clic, mais l'impression et le téléchargement de la fiche Roche ne marchent alors pas (le navigateur bloque la lecture de `svg/sheet.svg` en fichier local).

### Ajouter un setup intégré

1. Dans la page, remplir le setup puis **Export…**.
2. Dans [`js/data/presets.js`](Roche-P10Evo/js/data/presets.js), ajouter un objet avec le contenu de `cur` du fichier exporté, puis l'ajouter à la liste `PRESETS` :

   ```js
   const MON_SETUP={driver:'…',track:'…',caster:'0.8', /* … */};
   const PRESETS=[
     /* … */
     {name:'Pilote – Piste (date)',data:MON_SETUP}
   ];
   ```

3. Commit + push. Pense à ne pas publier de nom ou d'information que le pilote ne veut pas rendre publics.

### Après un push

GitHub Pages met quelques minutes à publier, et les navigateurs gardent les fichiers en cache jusqu'à 10 minutes. Pour voir la nouvelle version tout de suite : rechargement forcé (**Cmd + Maj + R** sur Mac, **Ctrl + Maj + R** sous Windows).

## Crédits

Schémas, fiche de réglage et valeurs d'origine tirés du manuel de la Roche Rapide P10W EVO2. Projet non officiel, sans lien avec Roche.
