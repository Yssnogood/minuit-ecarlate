# Minuit Écarlate (titre provisoire)

Survivor en pixel art, jouable dans le navigateur et hébergé sur GitHub Pages.
Le contenu du jeu (persos, ennemis, chiffres, jalons) est dans `GAME_DESIGN.md`, et celui de la V1.5 (jalons 7 à 12) dans `EXTENSION_V1-5.md`. Lis-les avant de coder.

## Contraintes techniques

- HTML, CSS et JavaScript pur (modules ES), rendu Canvas 2D. Pas de framework, pas de dépendance, pas d'étape de build.
- Chemins relatifs uniquement (`./src/main.js`) : le site est servi depuis un sous-dossier `/nom-du-repo/`.
- Aucun serveur, aucune clé d'API. Sauvegarde dans `localStorage`, avec un numéro de version et un `try/catch`.
- Pour tester en local, il faut un petit serveur (`python -m http.server 8000`) : les modules ES ne se chargent pas en ouvrant le fichier directement.
- Doit fonctionner sur Chrome, Firefox et Safari, au clavier et au tactile.
- Textes du jeu en français, regroupés dans un seul fichier.

## Architecture

```
index.html
sprites.html          galerie de tous les sprites, pour les juger hors du jeu
src/
  main.js             point d'entrée : lit l'URL, branche les modules, lance l'app
  app/                coquille navigateur : boucle, pause, focus, redimensionnement, sauvegarde
    scenes/           une scène par écran : titre, choix du perso, partie
  core/               outils purs et génériques : hasard, boucle à pas fixe, directions,
                      pools d'objets, grille spatiale
  game/               règles du jeu, pures : état de la partie, ordre de mise à jour
    player/           le perso joué
    world/            la plaine
    night/            horloge, Lune de sang, répit
    enemies/          ennemis, comportements (poursuite, tir, charge…), tirs ennemis, vagues
    combat/           dégâts, contacts, états (feu, gel, poison), réactions entre éléments
    powers/           pouvoirs = forme + élément + modificateurs (shapes/ : orbite, arc, projectile, zone, rayon,
                      frappe du ciel, onde, balayage)
    progression/      gemmes d'XP, niveaux, choix d'amélioration, coffres des élites
    boss/             la Comtesse (attaques, phases, rage), Vorgath (boss de la Lune de sang)
                      et la fin : lever du soleil, victoire
  render/             caméra, zoom entier, orchestration du rendu
    passes/           une couche visuelle par fichier : sol, gemmes, entités, pouvoirs, dangers
                      (tirs ennemis, coffres), boss (marques au sol, nuée), effets, atmosphère, HUD
  sprites/            pixel art dessiné en code
    lib/              outils : grilles, calques, contours, animations
    heroes/ enemies/ fx/ icons/ world/   les dessins
    index.js          registre : le reste du code demande un sprite par identifiant
  input/              clavier, tactile
  ui/                 interface HTML : titre, choix du perso, options, pause, choix d'amélioration,
                      fin de partie, barre du boss, bandeaux, aide
  audio/              moteur Web Audio : bruitages synthétisés, séquenceur pour la musique
  debug/              mode debug, chargé seulement avec ?debug=1
  gallery/            script de sprites.html
  data/               contenu et équilibrage : persos, armes, éléments, réactions, ennemis, boss, vagues, nuit, décor,
                      bruitages, musique, textes
  config/             réglages techniques et de ressenti : moteur, commandes, caméra, ambiance,
                      mixage audio, options par défaut, debug
tests/                même arborescence que src/, plus architecture.test.js
```

- Dépendances à sens unique, vérifiées par `tests/architecture.test.js` :
  `core` ← `game` ← `render` ; `sprites`, `ui` et `audio` ne dépendent de rien ; `app`, `debug` et `main.js` assemblent le tout.
- `core/`, `game/`, `sprites/`, `data/` et `config/` n'accèdent jamais au DOM ni au canvas, pour être testés avec `node --test`.
- `game/` n'importe ni `data/` ni `config/` : il reçoit ses réglages en paramètres.
- Tout l'équilibrage est dans `data/`, les réglages techniques dans `config/`. Aucun chiffre de gameplay en dur ailleurs.
- Ajouter un perso, une arme ou un ennemi doit se faire surtout en ajoutant des données, plus un dessin enregistré dans `sprites/index.js`.
- Un pouvoir = **forme + élément + modificateurs**, dès la V1. Le créateur de pouvoirs de la V2 repose dessus.

## Règles de jeu à respecter dans le code

- Logique à pas fixe (60 Hz), séparée du rendu. La vitesse du jeu ne dépend pas de l'écran.
- Pause automatique quand l'onglet perd le focus.
- 60 FPS avec 400 ennemis à l'écran : grille spatiale pour les collisions, objets réutilisés plutôt que recréés.
- Pixels nets : zoom entier, `imageSmoothingEnabled = false`, positions arrondies au rendu.
- Hasard via un générateur à graine, pour pouvoir rejouer une partie à l'identique.

## Mode debug

Avec `?debug=1` dans l'URL : invincibilité, accélération du temps, saut à une minute donnée, montée de niveau, apparition d'un ennemi au choix, affichage des FPS et des hitbox.

## Façon de travailler

- Un jalon à la fois, dans l'ordre de `GAME_DESIGN.md`. Ne commence pas le suivant sans mon accord.
- Le jeu doit rester jouable à la fin de chaque jalon.
- Avant de dire qu'un jalon est fini : lance les tests, vérifie que le jeu se charge sans erreur dans la console et passe en revue chaque critère.
- Termine chaque jalon par un résumé court : ce qui marche, ce que je dois tester à la main, ce qui reste bancal.
- Si une idée du document pose problème, dis-le et propose autre chose avant de coder.
- Si tu changes une règle ou un chiffre important, mets `GAME_DESIGN.md` à jour (ou `EXTENSION_V1-5.md` pour la V1.5).
- Persos, noms et sprites originaux : ne reprends rien de Castlevania ni de Vampire Survivors.
- Commentaires du code en anglais. Textes du jeu en français, dans `src/data/texts.js`.
- Git : jamais de commit direct sur `main`. Une branche par sujet (`feat/…`, `fix/…`, `refactor/…`, `docs/…`), puis une PR. Commits (Conventional Commits), branches, issues et PR en anglais. Fusion seulement après mon accord.

## Habitudes de travail

- **Avant de coder un jalon :** relis sa partie du document et pose-moi tes questions sur ce qui est flou ou contradictoire (avec une option recommandée), puis code avec mes réponses.
- **Commits :** plusieurs commits logiques par jalon (dessin, logique et tests, rendu, interface et son, docs), chacun avec les tests qui passent. Messages soignés, avec un corps qui explique le pourquoi.
- **PR :** un résumé, les chiffres d'équilibrage s'il y en a, et un plan de test en cases à cocher (ce qui est vérifié, ce qui reste à tester à la main).
- **Chiffres d'équilibrage :** ne les fixe pas au jugé. Simule des parties complètes avec un bot (plusieurs persos, builds et graines), compare avec les jalons précédents, et note les résultats dans le document du jalon (section « À surveiller » si besoin).
- **Vérification visuelle :** regarde chaque nouveau sprite agrandi et en jeu (captures avec un Chrome sans interface et `?debug=1`), et vérifie la galerie.
- **Après une fusion :** mets `main` à jour en local, supprime la branche et attends la fin du déploiement GitHub Pages avant de donner le lien du jeu.
- **Mes messages :**
  - Écris-moi en français.
  - Commence chaque fin de jalon par l'état de la PR (fusionnée ou non) et son lien.
  - Termine en me demandant si tu dois fusionner, dans un paragraphe à part.
