# Minuit Écarlate (titre provisoire)

Survivor en pixel art, jouable dans le navigateur et hébergé sur GitHub Pages.
Le contenu du jeu (persos, ennemis, chiffres, jalons) est dans `GAME_DESIGN.md`. Lis-le avant de coder.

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
sprites.html        galerie de tous les sprites, pour les juger hors du jeu
src/
  main.js           démarrage et boucle
  game/             logique pure : joueur, ennemis, armes, XP, vagues, collisions
  render/           caméra, décor, sprites, particules, éclairage
  ui/               menus, HUD, choix d'amélioration
  input/            clavier, tactile
  audio/            sons générés avec Web Audio
  data/             persos, armes, ennemis, vagues, textes
  sprites/          sprites dessinés en code
tests/
```

- `game/` n'accède jamais au DOM ni au canvas, pour pouvoir être testé avec `node --test`.
- Tout l'équilibrage est dans `data/`. Aucun chiffre de gameplay en dur ailleurs.
- Ajouter un perso, une arme ou un ennemi doit se faire surtout en ajoutant des données.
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
- Si tu changes une règle ou un chiffre important, mets `GAME_DESIGN.md` à jour.
- Persos, noms et sprites originaux : ne reprends rien de Castlevania ni de Vampire Survivors.
