# Minuit Écarlate : extension V1.5

Complète `GAME_DESIGN.md`. La V1 (jalons 1 à 6) est terminée : la V1.5 couvre les jalons 7 à 12.
Les chiffres sont des valeurs de départ. Si l'équilibrage de la V1 a changé depuis, adapte-les en gardant les proportions.
Ceux qui manquent (niveaux 2 à 5 des nouvelles armes, portées, rayons, poison) sont fixés pendant le jalon concerné, puis notés ici.

## 1. Règles des nouvelles armes

- Chaque perso a ses **armes exclusives**, jamais proposées aux autres : 3 nouvelles armes (4 pour Mira).
- **Pot commun** pour tous : les 6 armes de la V1 (Orbes de lumière, Lame du renard, Boule de feu, Dague de givre, Eau bénite, Éclair). Chaque perso commence avec la sienne, et les armes de départ des deux autres lui restent accessibles.
- Le poison est réservé à Mira. C'est voulu : tous les persos n'ont pas accès à toutes les réactions.
- La limite est de 4 armes par partie, avec 5 niveaux chacune. Un **5e emplacement** se débloque en battant le boss de la Lune de sang (section 4).
- Tant que le joueur n'a aucune arme exclusive, l'un des 3 choix de montée de niveau en propose une (si un emplacement est libre). Si aucune des 3 cartes n'en propose, la dernière est remplacée.
- Une arme peut avoir **plusieurs éléments** (nécessaire pour les bonus des lieux).
- Les objets passifs s'appliquent aux nouvelles armes comme aux anciennes. Pour Pas de l'ombre, le Sablier réduit la distance entre deux entailles. Le bonus de zone de Mira agrandit toutes les zones, ondes et explosions.
- Les dégâts des réactions, des flaques et des explosions profitent du Rosaire et du pacte de l'Autel de sang, comme ceux des armes.

### Lys : lumière

| Arme | Forme | Dégâts | Cadence | Effet |
|---|---|---|---|---|
| Pluie d'étoiles | Zone | 14 | 2,2 s | 3 étoiles visent les groupes les plus denses |
| Cloche sacrée | Zone autour d'elle | 10 | 3,0 s | Onde de 70 px, fort recul |
| Rayon d'aube | Rayon | 5 par touche | 6,0 s | Balaie un demi-tour en 2 s, touche toutes les 0,25 s |

### Kaen : lames

| Arme | Forme | Élément | Dégâts | Cadence | Effet |
|---|---|---|---|---|---|
| Kunaïs | Projectile | Physique | 7 | 1,1 s | 5 en éventail, +10 % de critique |
| Pas de l'ombre | Zone | Physique | 9 | Tous les 40 px parcourus | Entaille au sol pendant 1 s |
| Feux follets | Projectile | Feu | 8 | 1,8 s | 2 flammes bleues à tête chercheuse |

### Mira : éléments

| Arme | Forme | Élément | Dégâts | Cadence | Effet |
|---|---|---|---|---|---|
| Blizzard | Zone, 3 s | Glace | 4 toutes les 0,5 s | 4,5 s | Gèle 1 s après 2 s passées dedans |
| Nuage grognon | Rayon vertical | Foudre | 16 | 1,4 s | La suit, foudroie un ennemi au hasard à moins de 110 px |
| Potion ratée | Projectile + explosion | Aléatoire | 18 | 2,0 s | Feu, glace, foudre ou poison, selon la couleur de la fiole |
| Fiole de poison | Zone, 3 s | Poison | 3 toutes les 0,5 s | 3,2 s | Ajoute 1 charge de poison par touche |

Le gel ne fonctionne pas sur les boss, les élites ni le Coffre mordeur : ils sont seulement ralentis.

**Détail (jalon 7, les chiffres sont dans `src/data/weapons.js`) :**

| Arme | Portée et taille | Niv. 2 | Niv. 3 | Niv. 4 | Niv. 5 |
|---|---|---|---|---|---|
| Blizzard | Tombe sur un ennemi à moins de 110 px, rayon 30 | Dégâts 5 | Rayon 38 | Durée 4 s, gel après 1,5 s | 2 tempêtes, dégâts 6 |
| Nuage grognon | Ennemis à moins de 110 px, touche aussi à 10 px autour de la cible | Dégâts 20 | 2 éclairs | Portée 140, dégâts 24 | 3 éclairs, recharge 1,1 s |
| Potion ratée | Vise l'ennemi le plus proche, explosion de 26 px à 70 % des dégâts | Dégâts 22 | Explosion 32 px | 2 fioles | Dégâts 28, recharge 1,6 s |
| Fiole de poison | Tombe sur un ennemi à moins de 110 px, rayon 24 | Dégâts 4 | Rayon 30 | 2 flaques | Dégâts 5, durée 4 s |

- **Gel :** le temps passé dans un Blizzard se compte à chaque coup de la tempête ; il est oublié si l'ennemi en sort plus de 0,8 s. Un ennemi gelé ne bouge plus, n'attaque plus et ne blesse plus au contact.
- **Poison :** chaque coup ajoute une charge (5 au plus) et relance la durée de 4 s. Toutes les 0,5 s, l'ennemi perd 1 PV par charge, avec le bonus de dégâts du héros.
- **Nuage grognon :** il flotte au-dessus de Mira, et ses éclairs tombent de lui sur la cible.

**Détail (jalon 8) :**

| Arme | Portée et taille | Niv. 2 | Niv. 3 | Niv. 4 | Niv. 5 |
|---|---|---|---|---|---|
| Pluie d'étoiles | Groupes à moins de 170 px, rayon 22, chute en 0,45 s | Dégâts 18 | 4 étoiles | Rayon 28, dégâts 22 | 5 étoiles, recharge 1,8 s |
| Cloche sacrée | Onde de 70 px en 0,35 s, recul ×3 | Dégâts 14 | Rayon 84 | Recul ×4, dégâts 18 | Rayon 100, recharge 2,4 s |
| Rayon d'aube | Rayon de 120 px, large de 6 | Dégâts 7 | Longueur 150 | Dégâts 9, largeur 9 | 2 rayons opposés, recharge 5 s |
| Kunaïs | Vise l'ennemi le plus proche, portée d'environ 160 px | Dégâts 8 | 6 kunaïs | Dégâts 10, transperce 1 ennemi | Dégâts 12, recharge 1,0 s |
| Pas de l'ombre | Entaille de rayon 18, touche une fois | Dégâts 12 | Rayon 24 | Tous les 32 px, dégâts 15 | Dure 1,5 s, dégâts 19 |
| Feux follets | Cherchent une cible à moins de 160 px, vivent 3 s | Dégâts 11 | 3 flammes | Dégâts 14, plus rapides | 4 flammes, recharge 1,4 s |

- **Pluie d'étoiles :** les étoiles tombent à au moins un rayon l'une de l'autre. Contre un boss, une seule étoile le touche : c'est une arme contre la horde. Un cercle doré au sol annonce chaque impact.
- **Cloche sacrée :** l'onde touche chaque ennemi une seule fois par coup de cloche.
- **Rayon d'aube :** il commence juste avant l'ennemi le plus proche, pour le balayer en entier. Le sens du balayage est tiré au hasard.

## 2. Réactions entre éléments

| Réaction | Déclencheur | Effet |
|---|---|---|
| **Choc thermique** | Feu sur un ennemi ralenti ou gelé, ou glace sur un ennemi en feu | Ce coup fait x2, les deux effets disparaissent |
| **Conduction** | Foudre sur un ennemi ralenti ou gelé | L'éclair saute sur 6 ennemis ralentis ou gelés à moins de 80 px, à 60 % des dégâts |
| **Explosion toxique** | Feu sur un ennemi empoisonné | Explosion de 40 px, 10 dégâts par charge de poison, le poison disparaît |

- **Seuls les coups directs déclenchent une réaction.** La brûlure, le poison et les coups répétés des zones (Blizzard, Fiole de poison, flaques) posent les états, mais n'en déclenchent pas. Sinon, chaque coup de 4 dégâts du Blizzard effacerait les brûlures en continu, et le duo feu et glace deviendrait mauvais.
- Une seule réaction par coup. Si plusieurs sont possibles, l'ordre est : Explosion toxique, puis Choc thermique, puis Conduction.
- Délai de 1 s par ennemi entre deux réactions.
- Une réaction ne peut pas en déclencher une autre, pour éviter les chaînes infinies.
- Chaque réaction a son effet visuel et son bruitage. Son nom s'affiche la première fois qu'elle se produit dans une partie.

### Sainte colère (bonus de la lumière)

Ce n'est pas une réaction : il n'y a ni déclencheur ni délai. Pendant la Lune de sang, la lumière fait **+30 % de dégâts sur tous les ennemis**. Ce bonus se cumule avec le bonus de la lumière contre les vampires : x1,25 puis x1,3 sur une chauve-souris.

### Lisibilité des états

On doit pouvoir viser une réaction, donc voir l'état de chaque ennemi :

- **Ralenti :** teinte bleu pâle
- **Gelé :** bleu glacé uni, immobile
- **En feu :** teinte orange qui scintille
- **Empoisonné :** teinte verte qui pulse
- **Réaction :** l'ennemi clignote dans la couleur de la réaction au moment où elle se déclenche

Les teintes sont calculées une fois par sprite, comme le flash blanc, pour ne rien coûter pendant la partie.

## 3. Nouveaux ennemis

| Ennemi | PV | Vitesse | Dégâts | XP | Dès |
|---|---|---|---|---|---|
| Gelée de sang | 24 | 26 | 8 | 2 | 1:30 |
| Gargouille | 60 | 42 | 14 | 4 | 2:00 |
| Nécromancien | 45 | 24 | 8 | 5 | 3:00 |
| Coffre mordeur | 120 | 50 | 18 | 10 | 3:00 |
| Spectre | 18 | 45 | 12 | 3 | 5:00 |
| Armure hantée | 50 | 20 | 14 | 4 | 6:00 |

- **Gelée de sang :** se divise en 2 petites (10 PV, vitesse 40, 5 dégâts, 1 XP), qui ne se divisent plus.
- **Gargouille :** ressemble aux statues de gargouille ajoutées au décor, qui, elles, ne bougent jamais. Elle apparaît sur le chemin du joueur et s'anime à 70 px, avec un signal de 0,5 s, ou dès qu'on la frappe.
- **Nécromancien :** garde ses distances et relève jusqu'à 3 goules mortes toutes les 5 s. Les relevées ne donnent **pas d'XP**. 2 nécromanciens maximum à l'écran.
- **Coffre mordeur :** faux coffre, 1 par partie. Comme un vrai, il est signalé par une flèche dorée quand il est hors de l'écran : c'est le piège. Un détail le trahit (il cligne des yeux de temps en temps). Avance par bonds et lâche un vrai coffre.
- **Spectre :** intouchable et transparent, se matérialise 1,2 s pour attaquer. Les armes à visée automatique l'ignorent tant qu'il est intouchable.
- **Armure hantée :** les projectiles et les arcs qui la frappent de face ne font que **20 % de leurs dégâts**, avec un tintement métallique. Elle tourne lentement : en la contournant, on peut la frapper de dos à plein. Les zones, orbites et rayons passent toujours. Aucun build ne reste ainsi bloqué face à elle, même un Kaen tout en lames.

Ces ennemis **remplacent** une partie des apparitions, ils ne s'ajoutent pas au total prévu par vague.

**Détail (jalon 9, les chiffres sont dans `src/data/enemies.js` et `src/data/waves.js`) :**

- **Gelée de sang :** avance par petits bonds. Les deux petites apparaissent de part et d'autre de la grosse.
- **Gargouille :** sa vitesse passe de 48 à 42 pour qu'on puisse la semer, même avec Mira (52). En pierre, elle ne blesse pas, ne recule pas et n'a pas d'ombre, exactement comme les statues du décor (environ une prop isolée sur dix). Réveillée, elle vole en ondulant, comme une chauve-souris lourde.
- **Nécromancien :** reste entre 110 et 160 px du héros et relève les goules tombées à moins de 180 px de lui. Une tombe est oubliée au bout de 30 s. Une goule relevée peut être relevée à nouveau, toujours sans XP.
- **Coffre mordeur :** arrive une fois par partie entre 3:00 et 4:30, devant le héros. Il se réveille à 45 px ou dès qu'on le frappe, puis bondit : 0,35 s de saut à 3 fois sa vitesse, 0,45 s de pause. Il ne gèle pas.
- **Spectre :** se matérialise à 40 px du héros. Pendant 0,25 s il est visible et peut être frappé, mais il ne blesse pas encore (point d'exclamation). Il fonce ensuite à 1,1 fois sa vitesse jusqu'à la fin des 1,2 s, puis redevient intouchable 2 s. Il traverse la foule.
- **Armure hantée :** tourne de 0,7 rad/s vers le héros et marche toujours devant elle. Son bouclier montre de quel côté elle se protège. Elle est gelable.
- **Arrivée dans les vagues :** gelées dès 1:30, gargouilles dès 2:00, nécromanciens dès 3:00, spectres pendant la Lune de sang (5:00), armures dès 6:00. Le calme autour de la Comtesse ne change pas.

## 4. Boss de la Lune de sang : Vorgath, la Bête lunaire

Un loup-garou géant enchaîné, présent **uniquement pendant la Lune de sang**. Boss optionnel : on peut l'éviter et finir la partie normalement.

| PV | Vitesse | Dégâts | XP | Taille |
|---|---|---|---|---|
| 3 500 (sans multiplicateur de temps) | 48 (sans le bonus de la Lune) | 18 | 40 | 64 x 64 |

Les 1 800 PV prévus au départ tombaient en 15 à 30 s : il colle au héros, donc il prend bien plus de coups que la Comtesse, qui garde ses distances. Voir « Équilibrage » plus bas.

### Déroulé

- **5:00 :** hurlement, il arrive avec la Lune de sang. Sa barre de vie s'affiche **en bas de l'écran**, au même endroit que celle de la Comtesse, avec le temps restant. Le haut est déjà pris par la barre d'XP et l'horloge.
- **Tant qu'il est là :** le nombre d'ennemis visés à l'écran est multiplié par 0,72, soit environ 270 au lieu de 375, pour garder le combat lisible.
- **6:45 :** ses chaînes brillent et le compte à rebours clignote.
- **7:00 :** la Lune part, et lui aussi. Il disparaît dans la brume, sans récompense.
- Il poursuit le joueur sans arrêt. S'il se retrouve à plus de 90 px du bord de l'écran, il réapparaît juste hors de vue. Il ne récupère jamais de PV.
- Il a son propre thème musical, qui remplace celui de la Lune de sang tant qu'il est là.

### Attaques, toutes annoncées

1. **Bond :** quand le héros est entre 50 et 230 px. Il s'accroupit 0,5 s, puis saute 0,3 s : un cercle rouge marque le point de chute pendant ces 0,8 s et se remplit jusqu'à l'impact. L'onde de choc fait 20 dégâts dans un rayon de 40 px. Pendant le saut, il passe au-dessus de la horde et ne blesse pas au contact.
2. **Chaînes :** quand le héros est à moins de 140 px. Un anneau et un « ! » l'annoncent 0,7 s, puis il fait tournoyer ses chaînes 2,4 s en avançant lentement : 14 dégâts par coup dans un rayon de 50 px. Il faut s'éloigner.
3. **Hurlement :** invoque 4 loups-garous. Seulement sous 50 % de PV, toutes les 20 s au maximum, annoncé par 0,9 s de hurlement.

Après chaque bond, il reste immobile 1,2 s : c'est le moment pour l'attaquer. Entre deux attaques, il poursuit le héros pendant 1,3 à 2,1 s.

### Récompense

- **5e emplacement d'arme** jusqu'à la fin de la partie.
- Un choix immédiat entre 3 armes que le joueur n'a pas encore, pour en profiter tout de suite.
- Dans le HUD, le 5e emplacement est visible dès le début, verrouillé par une lune rouge.
- Une marque « Vorgath vaincu » s'ajoute au record du perso la première fois qu'il le bat (au jalon 12 ; la partie retient déjà s'il a été battu ou s'il est parti).
- S'il part avec la Lune, l'emplacement reste verrouillé, et sa lune rouge pâlit.

### Équilibrage

Objectif : le battre environ **une fois sur trois** avec une bonne partie en cours, et rarement lors des premières. S'il meurt trop vite ou jamais, ajuster d'abord ses PV.

Simulé au jalon 10 sur 36 parties (3 persos, 2 builds chacun, 6 graines). Le héros simulé ramasse les gemmes et reste invincible jusqu'à 5:00, puis repart avec tous ses PV et doit survivre en esquivant le bond et les chaînes :

| PV de Vorgath | Battu |
|---|---|
| 1 800 | 17 fois sur 24 |
| 3 000 | 16 fois sur 36 |
| **3 500** | **11 fois sur 36** |
| 4 000 | 6 fois sur 24 |

À 3 500 PV, un héros invincible le bat en 16 à 66 s (26 s en médiane), donc la difficulté vient surtout de survivre à côté de lui. Il inflige au héros simulé plus de dégâts que toute la horde, surtout au contact et avec ses chaînes. Kaen ne le bat qu'une fois sur 12 : sa lame frappe devant elle alors que le bot fuit, ce qui la désavantage. À vérifier en jouant.

## 5. Lieux à explorer

### Fonctionnement

1. Trois lieux par partie, à une distance de 900 à 1 300 px du départ, dans trois directions différentes.
2. À partir de 1:00, une petite icône au bord de l'écran indique leur direction.
3. Quatre **chevaliers de pierre** montent la garde autour de chaque lieu, immobiles comme des statues. Entrer dans le cercle lance le **rituel** : les chevaliers s'animent et attaquent. Le rituel se termine quand on a passé 6 s dans le cercle (sortir le met en pause) **et** détruit les 4 chevaliers.
4. Le jeu se met en pause et affiche le bonus **et** le malus. Le joueur accepte ou refuse.
5. Chaque lieu ne sert qu'une fois, et son effet dure jusqu'à la fin de la partie.

**Chevalier de pierre :** 80 PV (multipliés par le temps comme les autres ennemis), vitesse 20, 14 dégâts, 5 XP, impossible à repousser. Il lâche des éclats de pierre en mourant. Les vagues normales continuent pendant le rituel.

**Règle des affinités :** chaque perso a un lieu à lui, avec un bonus plus fort et **sans malus**. Les deux autres donnent un bonus avec un malus.

Le malus est toujours affiché avant de choisir. Aucune mauvaise surprise.

### Église en ruine (affinité : Lys)

| Perso | Bonus | Malus |
|---|---|---|
| **Lys** | *Grâce* : +2 orbes, soin toutes les 8 gemmes au lieu de 12 | Aucun |
| **Kaen** | *Lame bénie* : la Lame du renard gagne l'élément lumière | -15 PV max |
| **Mira** | *Cierges* : les Boules de feu laissent une flaque de lumière pendant 2 s (4 dégâts toutes les 0,5 s) | -8 % de vitesse |

### Forge détruite (affinité : Kaen)

| Perso | Bonus | Malus |
|---|---|---|
| **Kaen** | *Double lame* : chaque coup de la Lame du renard frappe deux fois, en croix, et fait +20 % de dégâts | Aucun |
| **Lys** | *Orbes d'acier* : +40 % de dégâts des orbes, avec un recul | -8 % de vitesse |
| **Mira** | *Chaudron blindé* : -3 dégâts reçus par coup (minimum 1) | +10 % de temps de recharge |

La Lame du renard frappe déjà derrière elle à partir du niveau 3 : la Double lame apporte donc un second coup au lieu d'une frappe arrière, pour rester utile à tous les niveaux.

### Boutique d'alchimie (affinité : Mira)

| Perso | Bonus | Malus |
|---|---|---|
| **Mira** | *Double dose* : chaque Boule de feu en lance une 2e, d'un élément aléatoire | Aucun |
| **Lys** | *Eau de jouvence* : ressuscite une fois, à 30 % des PV | -10 % de dégâts |
| **Kaen** | *Huile de flamme* : la Lame du renard gagne l'élément feu | +2 dégâts reçus par coup |

Les bonus de Lys et de Mira touchent les Orbes ou les Boules de feu, même s'ils ont été pris par un autre perso que celui de départ : ils s'appliquent à l'arme si le joueur la possède.

### Autel de sang (lieu secret, tous les persos)

- Apparaît près du joueur **uniquement pendant la Lune de sang**, puis disparaît.
- Pas de rituel, juste le choix.
- Prendre le pacte aide à battre Vorgath à temps, mais le combat devient plus dangereux.
- **Pacte :** +30 % de dégâts jusqu'à l'aube, mais -30 % de PV max, et la Comtesse a +20 % de PV.

### Visuel

- Environ 96 x 96, visibles de loin grâce à une lumière propre : dorée pour l'église, orange pour la forge, verte pour l'alchimie, rouge pour l'autel.
- Éteints une fois utilisés.
- Les bonus actifs apparaissent dans le HUD et sur l'écran de fin.

### Choix faits au jalon 11

- **Refuser** laisse le lieu allumé : on peut revenir accepter plus tard sans refaire le rituel. L'offre se rouvre quand on ressort du cercle puis qu'on y rentre.
- **Les chevaliers poursuivent** le héros comme les autres ennemis une fois réveillés, mais ils ne sont jamais téléportés devant lui comme les traînards. Le chrono du cercle se met en pause dehors.
- **L'Autel de sang** surgit à 5:15 (15 s après Vorgath, pour ne pas couvrir son bandeau), à 220 px devant le héros, avec une flèche rouge au bord de l'écran. Il s'enfonce sous terre à 7:00 avec la Lune si le pacte n'a pas été scellé.
- **Le cercle** fait 44 px de rayon ; les chevaliers attendent à 62 px du centre, sur des socles.
- **Double lame :** la 2e frappe part 0,1 s après la première, verticale, du même côté : ce qui se trouve au croisement est touché deux fois.
- **Double dose :** la 2e Boule de feu part légèrement décalée (0,18 rad) et prend un élément au hasard parmi feu, glace, foudre et poison.
- **Eau de jouvence :** Lys se relève à 30 % de ses PV, avec 2 s d'invulnérabilité.
- Les bonus d'arme de Lys et de Mira restent en attente si l'arme n'est pas encore là : ils s'appliquent dès qu'elle est prise.

### Simulations du jalon 11

Héros invincible qui va chercher les gemmes, 3 graines par build. Trois cas : aucun lieu, le lieu d'affinité pris à 2:00, les trois lieux pris à 2:00, 3:00 et 4:00. Moyennes des dégâts reçus sur la partie et du temps contre la Comtesse :

| Perso, build | Aucun lieu | Affinité | Les trois |
|---|---|---|---|
| Kaen, armes de la V1 | 1 340 · 31 s | 925 · 20 s | 1 095 · 23 s |
| Kaen, tout en lames | 1 440 · 38 s | 1 045 · 27 s | 990 · 25 s |
| Lys, armes de la V1 | 2 010 · 31 s | 1 585 · 33 s | 1 885 · 31 s |
| Lys, tout en lumière | 2 480 · 51 s | 2 660 · 57 s | 2 490 · 45 s |
| Mira, armes de la V1 | 1 580 · 30 s | 1 160 · 21 s | 1 325 · 24 s |
| Mira, alchimie | 1 100 · 20 s | 975 · 22 s | 955 · 21 s |

- Tous les builds gagnent sans aucun lieu : le détour n'est pas obligatoire.
- Le lieu d'affinité de Kaen et de Mira vaut nettement le détour : environ 30 % de dégâts reçus en moins et 10 s de moins contre la Comtesse.
- Les deux autres lieux sont à peu près neutres : leur malus compense leur bonus. C'est voulu.
- Le compteur de dégâts ignore l'armure (Chaudron blindé, Huile de flamme) et l'Eau de jouvence ne sert jamais avec un héros invincible : ces bonus-là ne se voient pas dans le tableau.

## 6. Interface, son et objets

- **Grimoire :** une page accessible depuis l'écran titre, en deux onglets. *Réactions* : les réactions découvertes, avec leur déclencheur et leur effet ; celles qu'on n'a pas encore vues apparaissent en « ??? » avec un indice. *Bestiaire* : les ennemis et les deux boss déjà croisés, avec leur sprite et une ligne sur la façon de les affronter ; les autres en silhouette. Sauvegardé dans le navigateur ; l'écran de fin cite ce qui vient d'être découvert.
- **Écran de fin :** en plus des statistiques actuelles, les réactions déclenchées (nombre par réaction), Vorgath vaincu ou non, et les bonus de lieux pris.
- **Sons :** un bruitage par réaction, le hurlement et le thème de Vorgath, une ambiance pour le rituel, le réveil des gargouilles et des chevaliers, le tintement de l'Armure hantée.
- **Records :** la marque « Vorgath vaincu » apparaît sur la fiche du perso, à l'écran de choix.
- **Aide :** le premier lancement explique en plus les réactions, la première fois qu'un ennemi change de teinte. Montrée une seule fois, y compris aux joueurs qui avaient déjà fini le tutoriel de la V1.

### Objets au sol (ajoutés au jalon 12)

Plutôt que d'adoucir les nouveaux ennemis, la difficulté reste la même et la nuit offre de quoi se soigner et se protéger. Les objets tombent des ennemis tués, mais pas au hasard à chaque mort : chaque type a son minuteur, et quand il sonne, le prochain ennemi tué lâche l'objet. Le rythme reste ainsi le même, que la horde soit grosse ou petite.

| Objet | Effet | Fréquence |
|---|---|---|
| Petit cœur | +15 PV | environ 1,5 cœur par minute (un toutes les 30 à 50 s), dont 3 petits pour 1 grand |
| Grand cœur (contour doré) | +40 PV | |
| Bulle de lune | absorbe 40 dégâts pendant 20 s, puis éclate ou s'efface | une toutes les 150 à 210 s, environ 3 par nuit |
| Aimant de lune | toutes les gemmes au sol volent vers le héros, même hors de l'écran | tiré une fois par minute à 1 chance sur 30 : environ une nuit sur trois |

- Un objet reste 45 s au sol et clignote pendant ses 8 dernières secondes.
- Un cœur ne se ramasse pas tant que le héros a tous ses PV : il attend au sol.
- La bulle encaisse les coups après l'armure. Un coup entièrement absorbé donne quand même le court temps d'invulnérabilité, sinon une foule au contact la viderait en une image. Elle est dessinée autour du héros et clignote pendant ses 3 dernières secondes.
- La bulle et l'aimant affichent un bandeau quand on les ramasse ; les cœurs affichent seulement leur nombre de PV.
- Les cœurs sont roses : le rouge vif reste réservé aux tirs ennemis.

### Briser les tirs ennemis (ajouté au jalon 12)

Certaines armes ont une chance d'effacer un trait de sang qu'elles touchent, ce qui donne une réponse aux acolytes en masse pendant la Lune de sang. Chaque arme (chaque dague, chaque orbite, chaque coup de lame) ne tente sa chance qu'une fois par trait.

| Arme | Chance |
|---|---|
| Lame du renard | 50 % |
| Dague de givre, Kunaïs | 35 % |
| Orbes de lumière | 30 % |
| Feux follets | 25 % |
| Boule de feu | 20 % |

Une dague qui n'a plus de perforation disparaît en brisant un trait, comme si elle avait touché un ennemi.

## 7. Jalons

Le mode debug s'enrichit à chaque jalon : donner une arme, forcer un état ou une réaction, faire apparaître chaque nouvel ennemi ou Vorgath, débloquer le 5e emplacement, se téléporter à un lieu.

### Jalon 7 : réactions ✅
Armes exclusives et pot commun, armes à plusieurs éléments, gel et poison, les 3 réactions et la Sainte colère, les teintes d'état, les 4 armes de Mira (elle a accès à tous les éléments : c'est le meilleur terrain d'essai).
**Fini quand :** on comprend quand une réaction se déclenche, et Mira a au moins deux façons de jouer viables.

### Jalon 8 : arsenal ✅
Les 3 armes de Lys et les 3 de Kaen.
**Fini quand :** chaque perso a au moins deux façons de jouer viables.

### Jalon 9 : ennemis ✅
Les 6 nouveaux ennemis intégrés aux vagues, et les statues de gargouille du décor.
**Fini quand :** chaque ennemi se reconnaît tout de suite et oblige à jouer autrement, toujours à 60 FPS avec 400 ennemis.

### Jalon 10 : Vorgath ✅
Le boss de la Lune de sang, son thème, le 5e emplacement d'arme. Réutiliser le système de boss de la Comtesse.
**Fini quand :** Vorgath part bien avec la Lune, et il est battu environ une fois sur trois en simulation avec un bon build.

### Jalon 11 : lieux ✅
Les 3 lieux, les chevaliers de pierre et les rituels, les 9 bonus et l'Autel de sang.
**Fini quand :** faire le détour vaut le coup, sans être obligatoire pour gagner.

### Jalon 12 : équilibrage et finitions ✅
Une partie avec chaque perso, plus des simulations. Le grimoire, l'écran de fin complet, la marque « Vorgath vaincu », l'aide mise à jour. Ajoutés en cours de route : les objets au sol (cœurs, bulle, aimant) et la destruction des tirs ennemis.
**Fini quand :** chaque perso peut gagner, aucun build ne domine nettement, et l'écran reste lisible pendant la Lune de sang.

**Choix faits :** la difficulté des nouveaux ennemis est gardée telle quelle. Le manque venait de l'absence de soins, d'où les objets au sol plutôt qu'une baisse des chiffres des ennemis.

**Simulations (héros invincible jusqu'à 3:00 puis mortel, 8 graines par build, avant l'ajout des objets) :**

| Perso | Build | Victoires |
|---|---|---|
| Kaen | armes de la V1 | 6 / 8 |
| Kaen | lames | 1 / 8 |
| Lys | armes de la V1 | 4 / 8 |
| Lys | lumière | 6 / 8 |
| Mira | armes de la V1 | 4 / 8 |
| Mira | alchimie | 7 / 8 |

Le bot ne ramasse aucun soin et n'esquive presque pas, ce qui le désavantage : ces chiffres sont un plancher. Les loups-garous et les traits des acolytes sont les premières sources de dégâts. Une Lune de sang moins peuplée (×1,25 au lieu de ×1,5) ne changeait rien.

## 8. À surveiller

- **Jeu devenu trop facile :** après chaque jalon, refaire une partie avec chaque perso.
- **Écran illisible :** si on ne voit plus les projectiles ennemis, rendre les effets du joueur plus transparents.
- **Potion ratée et Double dose :** le hasard doit rester amusant, aucun élément ne doit être inutile.
- **Builds de Mira (simulés au jalon 7, héros invincible) :** feu et glace, tempête (Nuage, Blizzard, Éclair, Dague) et alchimie (Fiole, Boule de feu, Potion) valent tous au moins le build de la V1. L'alchimie est la plus forte : au maximum, elle bat la Comtesse en 30 à 40 s, comme les meilleurs builds de la V1. À surveiller en jouant.
- **Builds de Lys et de Kaen (simulés au jalon 8, héros invincible qui va chercher les gemmes) :** tous gagnent.
  - Lys, tout en lumière : c'est elle qui tue le plus d'ennemis avant 9:00, mais elle met 64 à 77 s à battre la Comtesse, contre 33 à 59 s pour ses autres builds.
  - Kaen, kunaïs : 18 à 36 s contre la Comtesse, la plus rapide de tous, car la salve entière touche une grande cible. Leur progression a déjà été allégée. À surveiller en jouant.
- **Difficulté après le jalon 9 :** à build égal, le héros simulé subit 20 à 60 % de dégâts en plus qu'en V1 (loups-garous, puis gargouilles et spectres). Au jalon 12, on a gardé ces chiffres et ajouté des cœurs, la bulle et la destruction des tirs. Si la nuit reste trop dure en jouant, augmenter d'abord la fréquence des cœurs, avant de toucher aux ennemis.
- **Kaen, build lames :** le plus faible en simulation (1 victoire sur 8). Sa lame frappe devant elle alors que le bot fuit : à juger en jouant.
- **Objets au sol :** environ 30 PV par minute rendus en moyenne. S'ils rendent la nuit trop facile, espacer les cœurs (35 à 60 s) avant de toucher à leurs montants.
- **Grâce (Lys) :** dans les simulations, son lieu d'affinité l'aide moins que ceux de Kaen et de Mira, et pas du tout en build lumière (les écarts restent dans le bruit des 3 graines). Si ça se confirme en jouant, passer à +3 orbes ou à un soin toutes les 6 gemmes.
- **Teintes d'état :** elles ne doivent jamais se confondre avec le rouge vif des projectiles ennemis ni avec le contour doré des élites.
