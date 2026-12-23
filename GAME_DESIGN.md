# Minuit Écarlate : document de conception

Titre provisoire. Tous les chiffres sont des valeurs de départ, à ajuster en jouant.

## 1. Le jeu en bref

Une nuit, une plaine, une horde de vampires. Le joueur se déplace, ses armes attaquent toutes seules, et il doit tenir de minuit jusqu'à l'aube.

- **Genre :** survivor, parties d'environ 10 minutes
- **Ambiance :** fantasy gothique, héros chibi colorés face à des monstres sombres
- **Boucle :** esquiver → tuer → ramasser l'XP → choisir une amélioration → devenir surpuissant
- **Commandes :** ZQSD, WASD ou flèches ; joystick virtuel flottant au tactile ; Échap ou P pour la pause, bouton pause à l'écran au tactile

## 2. Mécanique signature : la nuit

L'horloge du HUD va de minuit à 6 h. 10 minutes réelles = une nuit complète.

| Temps réel | Heure | Ce qui se passe |
|---|---|---|
| 0:00 | Minuit | Début calme, lumière bleue |
| 5:00 | 3 h 00 | **Lune de sang** : écran rougi, ennemis 20 % plus rapides, nombre visé x1,5 (250 → 375, plafond 400), **XP doublée** |
| 7:00 | 4 h 12 | Fin de la Lune de sang, court répit de 10 s : plus aucune apparition, la lumière rouge s'estompe |
| 9:00 | 5 h 24 | La Comtesse Écarlate arrive, les apparitions normales ralentissent |
| 10:00 | 6 h 00 | L'horloge **se bloque** tant que la Comtesse est en vie |

- À la mort de la Comtesse, le soleil se lève : une vague de lumière balaie l'écran et réduit la horde en cendres. Écran de victoire.
- Si elle meurt avant 6 h, l'horloge file jusqu'à 6 h avant le lever du soleil.
- Déroulé de la fin : arrêt sur image de 0,4 s, l'horloge file jusqu'à 6 h en 2,5 s, puis la vague de lumière traverse l'écran en 1,6 s et lumière du matin. Pendant ce temps, plus d'apparition, la horde est figée et Lys ne peut plus être blessée. Les ennemis réduits en cendres comptent comme vaincus.
- Si elle est encore en vie à 11:00, elle s'enrage : +50 % de vitesse et de dégâts.
- La Lune de sang est annoncée 5 s avant, par un son et un changement de lumière : la lumière rouge monte pendant ces 5 s, un bandeau « La lune rougit… » s'affiche (le son viendra avec l'audio, au jalon 6).
- Les élites, la Lune de sang et les récompenses de coffre sont annoncés par un bandeau en haut de l'écran.
- Vers la fin de la nuit (à partir de 8:30), une lueur d'aube monte doucement du bas de l'écran.

## 3. Personnages

| Perso | PV | Vitesse (px/s) | Arme de départ | Particularité |
|---|---|---|---|---|
| **Lys**, apprentie prêtresse | 100 | 60 | Orbes de lumière | Récupère 1 PV toutes les 12 gemmes ramassées |
| **Kaen**, épéiste renarde | 80 | 72 | Lame du renard | 15 % de critiques (x2), contre 5 % pour les autres |
| **Mira**, sorcière de minuit | 90 | 52 | Boule de feu | +20 % de taille de zone |

- **Lys :** cheveux blonds pâles, robe blanche et or, bâton trop grand pour elle
- **Kaen :** renarde blanche, mi-samouraï mi-ninja : cheveux, oreilles et queue blancs (pointe azur), bandeau azur aux longs pans, kimono blanc à col azur, hakama azur, katana à poignée tressée
- **Mira :** sorcière élégante en noir et rouge : longs cheveux noirs, grand chapeau noir à ruban cramoisi et rose rouge, cape cramoisie à col haut, robe noire à ceinture rouge, bottes à talons, baguette noire à gemme rouge. Sûre d'elle, même si ses potions ratent encore

- Les trois persos partagent la même base chibi (tête, pieds, rythme de marche), dans le style « chibi net » retenu au jalon 6.
- Le bonus de zone de Mira s'applique à toutes les zones d'effet : explosion de la Boule de feu, flaques d'Eau bénite, portée de la Lame du renard, rayon et taille des Orbes.
- Les trois persos sont jouables dès le départ (les persos à débloquer arriveront en V3).

## 4. Pouvoirs

Chaque pouvoir est une donnée composée de trois parties :

- **Forme :** projectile, orbite, arc, zone, rayon
- **Élément :** physique, lumière, feu, glace, foudre, poison
- **Modificateurs :** perforation, rebond, explosion, chaîne

### Effets des éléments

| Élément | Effet |
|---|---|
| Physique | Recul plus fort |
| Lumière | +25 % de dégâts sur les vampires (chauves-souris, acolytes, Comtesse) |
| Feu | Brûlure pendant 3 s : 10 % des dégâts du coup toutes les 0,5 s (un nouveau coup la relance, sans cumul) |
| Glace | Ralentit de 30 % pendant 2 s |
| Foudre | 25 % de chance qu'un coup saute sur 1 ennemi proche (48 px), à demi-dégâts ; un saut ne ressaute pas |
| Poison | 1 dégât par charge toutes les 0,5 s pendant 4 s, 5 charges au plus (V1.5, réservé à Mira) |

L'élément Foudre et le modificateur Chaîne se cumulent : la Chaîne rebondit à coup sûr sur N ennemis, l'élément ajoute une chance de saut à chaque coup.

### Armes de la V1 (5 niveaux chacune)

| Arme | Forme | Élément | Modificateur | Dégâts | Cadence |
|---|---|---|---|---|---|
| Orbes de lumière | Orbite, 2 orbes | Lumière | aucun | 6 | Contact, toutes les 0,5 s |
| Lame du renard | Arc devant le perso | Physique | aucun | 12 | 0,9 s |
| Boule de feu | Projectile | Feu | Explosion | 15 | 1,6 s |
| Dague de givre | Projectile | Glace | Perforation | 8 | 1,0 s |
| Eau bénite | Zone au sol, 3 s | Lumière | aucun | 5 | 3,5 s |
| Éclair | Rayon | Foudre | Chaîne | 14 | 2,0 s |

**Visée :** la Boule de feu et l'Éclair visent les ennemis les plus proches, la Dague de givre part dans la direction du dernier mouvement, la Lame du renard frappe du côté où regarde le perso, l'Eau bénite tombe sur un ennemi au hasard dans un rayon de 100 px.

**Niveaux** (ce qui change à chaque niveau, le détail est dans `src/data/weapons.js`) :

| Arme | Niv. 2 | Niv. 3 | Niv. 4 | Niv. 5 |
|---|---|---|---|---|
| Orbes de lumière | 3 orbes | Dégâts 8 | Rayon et vitesse +20 % | 4 orbes, dégâts 10 |
| Lame du renard | Dégâts 16 | Frappe aussi derrière | Portée +24 %, dégâts 18 | Dégâts 24, recharge 0,75 s |
| Boule de feu | Dégâts 20 | 2 boules | Explosion +36 %, dégâts 25 | 3 boules, recharge 1,3 s |
| Dague de givre | 2 dagues | Dégâts 11, perfore 2 | 3 dagues | Dégâts 14, perfore 3, recharge 0,8 s |
| Eau bénite | Dégâts 7 | 2 flaques | Rayon +30 %, durée 3,5 s | 3 flaques, dégâts 9 |
| Éclair | Dégâts 18 | 3 rebonds | 2 éclairs | Dégâts 24, 4 rebonds, recharge 1,6 s |

La Boule de feu explose sur 22 px et inflige 60 % de ses dégâts autour. Les rebonds de l'Éclair font 75 % des dégâts.

### Objets passifs de la V1 (5 niveaux chacun)

| Objet | Effet par niveau |
|---|---|
| Rosaire | +8 % de dégâts |
| Sablier | -6 % de temps de recharge (les orbes tournent plus vite d'autant) |
| Bottes | +6 % de vitesse |
| Aimant | +25 % de portée de ramassage (32 px de base) |
| Cœur gothique | +15 PV max (et autant de PV soignés) |
| Cape épaisse | -1 dégât reçu (minimum 1) |

4 armes et 4 objets passifs maximum par partie.

## 5. XP et niveaux

- Les ennemis lâchent des gemmes, aspirées quand le joueur s'approche (32 px autour du corps, avant l'Aimant). Trois tailles selon la valeur : 1-2, 3-9, 10 et plus.
- XP nécessaire au niveau n : `5 + 4 x (n - 1)` jusqu'au niveau 19, puis `81 + 8 x (n - 20)`.
- Objectif : premier niveau en moins de 20 s, niveau 25 à 30 à la fin d'une bonne partie.
- À chaque niveau, le jeu se met en pause et propose **3 choix**, avec 1 relance gratuite par partie. Les choix sont tirés au hasard parmi : nouvelle arme ou nouvel objet (s'il reste une place), niveau supplémentaire d'une arme ou d'un objet possédé. Plusieurs niveaux d'un coup = plusieurs écrans à la suite.
- Si tout est au maximum : soin de 30 PV (le bonus d'or attendra l'or, en V3).
- S'il y a trop de gemmes au sol (plus de 300), les plus lointaines fusionnent.

## 6. Ennemis de la plaine

| Ennemi | PV | Vitesse | Dégâts | XP | Comportement |
|---|---|---|---|---|---|
| Chauve-souris | 4 | 55 | 5 | 1 | Arrive en nuée, vole en ondulant |
| Goule | 20 | 22 | 10 | 2 | Marche tout droit, difficile à repousser |
| Acolyte | 12 | 28 | 8 | 2 | Garde ses distances, tire un projectile de sang lent |
| Loup-garou | 35 | 35 | 14 | 3 | S'arrête 0,6 s (signal visible), puis charge à 160 |

- **Acolyte :** reste entre 80 et 120 px du joueur, recule s'il s'approche, tourne autour de lui sinon. Tire toutes les 2,2 à 3 s s'il est à moins de 170 px : un trait de sang à 60 px/s, 8 dégâts, qui disparaît après 4 s.
- **Loup-garou :** s'il est à moins de 120 px, il s'arrête 0,6 s en se cabrant, avec un « ! » rouge clignotant. Sa visée est figée au début de l'élan : un pas de côté suffit pour l'esquiver. Il charge alors en ligne droite à 160 px/s pendant 0,7 s, sans pouvoir être repoussé, puis souffle 0,5 s. Il attend ensuite 2,5 s avant de pouvoir recharger.

- PV multipliés par `1 + 0,12 x minutes écoulées`.
- Après un coup reçu, le joueur est invincible 0,5 s.
- Les ennemis apparaissent juste hors de l'écran, jamais sur le joueur. Ceux qui sont trop loin sont replacés devant lui.

### Vagues

| Minutes | Ennemis | Visés à l'écran |
|---|---|---|
| 0 à 1 | Chauves-souris | 20 |
| 1 à 2 | + goules | 45 |
| 2 à 4 | + acolytes, nuées toutes les 28 à 36 s | 80 |
| 4 à 5 | + loups-garous, nuées toutes les 22 à 30 s | 120 |
| 5 à 7 (Lune de sang) | Tous, nuées toutes les 8 à 12 s | 250 (x1,5 = 375) |
| 7 à 9 | Tous, plus de costauds | 220 |
| 9 et plus | Chauves-souris et goules autour du boss | 80 |

- En entrant dans une nouvelle ligne, le nombre visé glisse depuis l'ancien en 25 s : pas de saut brutal, pas de creux.
- Au plus 24 apparitions par seconde, et jamais plus de 400 ennemis à la fois.
- Une nuée, c'est 10 à 24 chauves-souris d'un seul côté de l'écran (la taille et la fréquence sont dans `src/data/waves.js`).

### Élites

Un élite à **2:30, 4:30 et 7:30** : version agrandie avec un contour doré, PV x12, lâche un coffre qui améliore 1 arme ou objet déjà possédé.

- 2:30 une goule, 4:30 un acolyte, 7:30 un loup-garou.
- Taille x2 : chaque pixel est doublé pour rester net. Dégâts x1,5, XP x10, presque impossible à repousser. L'acolyte élite tire 3 traits en éventail, plus gros.
- Le coffre s'ouvre quand on marche dessus. Une flèche dorée au bord de l'écran l'indique s'il est hors de vue. S'il n'y a rien à améliorer, il soigne de 30 PV.
- Sauter dans le temps en mode debug ne fait pas apparaître les élites déjà passés.

### Boss : la Comtesse Écarlate

3 000 PV, robe rouge, cheveux blancs, ombrelle. Trois attaques, toutes annoncées :

1. **Éventail de sang :** 7 projectiles en cône
2. **Nuée :** elle devient une nuée de chauves-souris, intouchable pendant 2 s, puis réapparaît ailleurs
3. **Valse :** elle tourne sur elle-même en fonçant vers le joueur

Sous 50 % de PV, elle enchaîne plus vite et invoque des chauves-souris.

**Détail (jalon 5, les chiffres sont dans `src/data/boss.js`) :**

| | |
|---|---|
| PV | 3 000, **fixes** : ils ne grandissent pas avec le temps, contrairement aux autres ennemis |
| Vitesse | 30, 15 dégâts au contact, impossible à repousser |
| Arrivée | à 9:00, elle marche vers Lys jusqu'à 150 px (4 s au plus) |
| Rythme | 1,6 à 2,4 s entre deux attaques, jamais deux fois la même d'affilée |
| Éventail | 0,8 s d'élan (cône rouge en pointillés au sol), 7 traits de sang sur 63°, 75 px/s, 12 dégâts. Visée figée au début de l'élan |
| Nuée | 0,5 s d'élan, puis 2 s en nuée intouchable qui file vers un point à 90 à 130 px de Lys, marqué au sol. La nuée blesse au contact (10 dégâts) |
| Valse | 0,7 s d'élan avec un « ! », puis 2,6 s de course à 95 px/s en tournant lentement (1,6 rad/s) : on l'esquive par un pas de côté. Elle s'arrête au premier contact, donc une valse ne touche qu'une fois |
| Phase 2 (sous 50 %) | pauses x0,6, 12 chauves-souris en entrant dans la phase, puis 6 à chaque réapparition après une nuée |
| Rage (11:00) | vitesse et dégâts x1,5 |

- **Pourquoi des PV fixes :** au milieu de la horde, de la nuée et de ses déplacements, un build ne lui inflige qu'environ un tiers de ses dégâts sur cible fixe. Avec 3 000 × 2,08 = 6 200 PV, le combat durait 2 à 3 minutes avec un bon build. Avec 3 000 PV fixes : environ 1 min avec un bon build, 30 s avec un build au maximum (mesuré en simulation).
- **Les armes la visent en priorité :** les armes à visée automatique choisissent la Comtesse dès qu'elle est à portée, sinon elles frappent les chauves-souris autour d'elle. L'Eau bénite tombe sur elle une fois sur deux.
- **Pendant la nuée**, elle n'est ni touchable ni ciblée.
- Elle n'est jamais replacée devant le joueur comme les ennemis trop loin. Une flèche rouge au bord de l'écran l'indique quand elle est hors de vue.
- **Écran :** sa barre de vie et son nom s'affichent en bas de l'écran pendant tout le combat (la barre devient plus vive quand elle s'enrage). Bandeaux à son arrivée, en phase 2, à la rage, à sa mort et au lever du soleil.

## 7. Direction artistique

- **Résolution interne :** le petit côté de l'écran montre environ 270 pixels de jeu, agrandis par un zoom entier (480 x 270 sur un écran 16:9). Pas de bandes noires : la zone visible s'adapte à la forme de l'écran, mobile en portrait compris.
- **Tailles :** persos et ennemis 32 x 32, chauve-souris 16 x 16, boss 64 x 64.
- **Persos :** chibi, tête à peu près aussi haute que le corps, grands yeux, contour sombre coloré.
- **Ennemis :** tons violets, bordeaux et gris, yeux lumineux. Chaque silhouette se reconnaît en un coup d'œil.
- **Animations :** 2 images au repos, 4 en marche, flash blanc quand un ennemi est touché.
- **Décor :** herbe bleutée, tombes, arbres morts, clôtures, brume légère. Le château n'apparaît que sur l'écran titre.
- **Lisibilité avant tout :** projectiles ennemis toujours rouge vif avec un contour clair ; attaques du joueur jamais rouge vif.

| Usage | Couleurs |
|---|---|
| Nuit | `#0d0b1f` `#1b1a3a` `#2e3566` `#4a5a8c` |
| Herbe | `#16302f` `#24494a` `#3b6b5e` |
| Ennemis | `#2a1430` `#54204a` `#7d2f4f` `#8a8499` |
| Sang et Lune | `#ff2e4c` `#b3122f` |
| Lumière et or | `#fff3c4` `#ffd166` |
| XP | `#5ce1e6` |

### Ressenti

- Chiffres de dégâts, petites particules à la mort, léger recul
- Tremblement d'écran réservé aux explosions, aux élites et au boss
- Très court arrêt sur image (0,12 s) à la mort d'un élite, plus long (0,4 s) à celle de la Comtesse. Pas sur les critiques : avec 5 % de critiques et des dizaines de coups par seconde, le jeu saccaderait sans arrêt.
- Le perso joué est toujours dessiné devant les ennemis, pour qu'un élite ou une foule ne le cache jamais.
- Options : volume de la musique, volume des effets, tremblement désactivable, chiffres de dégâts désactivables. Accessibles depuis l'écran titre et la pause, appliquées et sauvegardées tout de suite.

### Son

Tout est généré en code avec Web Audio : aucun fichier, aucune question de droits.

- **Bruitages :** coups, critiques, morts, coups de lame et tirs, explosions, éclairs, flaques, gemmes, niveaux, coffres, glas de la Lune de sang, apparition et attaques de la Comtesse, lever du soleil, menus. Un même son ne se répète pas plus vite qu'un certain intervalle, et 24 sons au plus jouent en même temps.
- **Musique :** cinq thèmes originaux en la mineur. Titre (orgue lent), nuit, Lune de sang (plus rapide, avec percussions), Comtesse, et l'aube, seul thème en majeur, joué une fois à la victoire. La musique se règle sur l'état de la nuit, en fondu.

## 8. Écrans

Titre → choix du perso → partie → choix d'amélioration → pause → fin de partie (temps, niveau, ennemis tués, dégâts par arme) → rejouer en un clic.

- **Titre :** le nom du jeu au-dessus du château de la Comtesse, l'objectif en une phrase (« Tiens de minuit jusqu'à l'aube »), la boucle en quatre étapes (bouge et esquive, tes armes frappent seules, ramasse les gemmes, tiens jusqu'à 6 h), Jouer et Options.
- **Choix du perso :** une fiche par perso avec son portrait animé, ses PV et sa vitesse en barres, son arme de départ, sa particularité et son record. Le dernier perso joué est présélectionné. Sur téléphone, les fiches se réduisent et le détail du perso choisi s'affiche dessous.
- **Pause :** Reprendre, Options, Quitter la partie (retour au titre).
- **Fin de partie :** Rejouer (même perso) ou Changer de perso, et « Nouveau record ! » si c'en est un.
- **Record par perso :** l'heure la plus tardive atteinte ; une fois l'aube atteinte, le temps le plus court pour vaincre la Comtesse. Sauvegardé dans le navigateur.
- **Aide :** chaque partie s'ouvre sur un bandeau « Minuit · Tiens jusqu'à l'aube ». À la toute première partie, trois conseils se succèdent en bas de l'écran : comment bouger, « tes armes frappent toutes seules », puis « ramasse les gemmes bleues » (sauté si on a déjà monté de niveau).

**Victoire :** même écran que la défaite, dans des tons d'aube, titré « L'aube s'est levée », avec en plus le temps mis à vaincre la Comtesse.

**HUD :** barre d'XP en haut, horloge de la nuit centrée dessous (lune, lune rouge pendant la Lune de sang, soleil à 6 h), PV sous le perso, armes et objets dans un coin.

## 9. Jalons de la V1

### Jalon 1 : bouger
Page, boucle de jeu, caméra, plaine sans bord, Lys jouable au clavier et au tactile, mode debug de base.
**Fini quand :** le jeu tourne en ligne sur GitHub Pages et le déplacement est agréable.

### Jalon 2 : se battre
Chauves-souris et goules, Orbes de lumière, collisions, PV, mort, relance.
**Fini quand :** on peut perdre et relancer, et le jeu tient 60 FPS avec 400 ennemis.

### Jalon 3 : progresser
Gemmes, niveaux, écran des 3 choix, les 6 armes et les 6 objets passifs.
**Fini quand :** deux parties avec des choix différents se jouent différemment.

### Jalon 4 : la nuit
Horloge, vagues, acolytes, loups-garous, élites, Lune de sang.
**Fini quand :** la difficulté monte sans temps mort et la Lune de sang se ressent vraiment.

### Jalon 5 : la Comtesse
Boss, lever de soleil, victoire, écran de fin avec statistiques.
**Fini quand :** on peut gagner une partie complète.

### Jalon 6 : finitions
Kaen et Mira, choix du perso, écran titre, sons, effets, options, meilleur temps sauvegardé.
**Fini quand :** quelqu'un qui ne connaît pas le jeu comprend quoi faire sans explication.

## 10. Feuille de route

**V1.5** : nouvelles armes, réactions entre éléments, nouveaux ennemis, Vorgath (boss de la Lune de sang), lieux à explorer. Tout est dans `EXTENSION_V1-5.md`, jalons 7 à 12.

**V2**
- **Jalon 13 : évolutions d'armes.** Une arme au maximum, plus le bon objet passif, donne une version surpuissante. D'abord les 6 armes de la V1, une par objet passif. Les associations et la façon d'obtenir une évolution seront proposées avant de coder.

**Mis de côté pour l'instant**
- Créateur de perso : tête, corps, couleurs
- Créateur de pouvoir : forme + élément + modificateur, avec un budget de points

Le code garde quand même un pouvoir = forme + élément + modificateurs et une base chibi commune aux persos, pour que ces deux créateurs restent possibles plus tard.

**V3**
- Or et améliorations permanentes
- Persos à débloquer par défis
- Événements : orage, marchand ambulant
- Nouveaux niveaux : village abandonné, forêt maudite, cimetière, château

## 11. Décisions à prendre

- Titre définitif
