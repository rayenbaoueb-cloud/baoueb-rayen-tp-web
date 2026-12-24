# TP Programmation Web — Mini-projets HTML / CSS / JavaScript

Cinq mini-projets réalisés sans framework ni bibliothèque externe, conformément au
cahier des charges de l'ESEN La Manouba (2026–2027).

## Structure

```
prenom-nom-tp-web/
├── index.html                  Page d'accueil (cartes cliquables vers les 5 projets)
├── css/style.css               Feuille de style de la page d'accueil
├── images/*.svg                Vignettes des 5 projets (créées pour ce TP)
├── README.md                   Ce fichier
├── cv-portfolio/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── images/portrait.svg
├── restaurant/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── images/*.svg
├── todo-list/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
├── convertisseur/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
└── pierre-feuille-ciseaux/
    ├── index.html
    ├── css/style.css
    ├── js/script.js
    └── images/*.svg
```

## Personnalisation avant remise

1. Remplacer `Prénom Nom` et `Filière : à compléter` dans `index.html` et dans
   `cv-portfolio/index.html` par vos propres informations.
2. Adapter les formations, expériences, compétences, coordonnées et tarifs/taux
   (dans `convertisseur/js/script.js`) selon vos besoins.
3. Remplacer `images/portrait.svg` par votre propre photo si vous le souhaitez
   (en conservant un attribut `alt` explicite).

Toutes les illustrations SVG ont été créées pour ce TP : elles sont libres de droits.

## Fonctionnalités par projet

| Projet | Fonctionnalités principales |
| --- | --- |
| `cv-portfolio` | Navigation par ancres, mode sombre/clair mémorisé, barres de compétences animées, bouton retour en haut, formulaire de contact validé |
| `restaurant` | Menu hamburger responsive, carte des plats en grille avec effets au survol, formulaire de réservation validé (nom, date, personnes), horaires et coordonnées |
| `todo-list` | Ajout (bouton/Entrée), validation des champs vides, terminé/supprimer, compteur, filtres, édition, persistance `localStorage` |
| `convertisseur` | Longueur, masse, température et devises, calcul dynamique, inversion des unités, gestion des erreurs, résultat arrondi |
| `pierre-feuille-ciseaux` | Choix illustrés, tirage aléatoire, scores, historique, premier à 5 points, bouton « Rejouer / Réinitialiser » |

## Déploiement avec GitHub Pages

1. Renommer ce dossier `prenom-nom-tp-web` (minuscules, sans espaces ni accents) et
   créer un dépôt public du même nom sur GitHub.
2. Pousser les fichiers (`git init`, `git add .`, `git commit -m "..."`, `git push`).
3. Dans le dépôt : **Settings → Pages → Source : branche `main`, dossier `/ (root)` → Save**.
4. Vérifier en ligne que la page d'accueil et chaque projet se chargent correctement
   (respecter la casse des noms de fichiers : `style.css` ≠ `Style.css`).

Le site est alors accessible à `https://votre-pseudo.github.io/prenom-nom-tp-web/`.
