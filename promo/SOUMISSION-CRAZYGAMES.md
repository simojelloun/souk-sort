# Soumettre Souk Sort sur CrazyGames

## 1. Créer le compte développeur
- Aller sur https://developer.crazygames.com et créer un compte (gratuit).
- Renseigner les informations de paiement plus tard (elles ne servent qu'après le « Full Launch »).

## 2. Nouvelle soumission : « Submit game »

| Champ | Valeur |
|---|---|
| Nom du jeu | **Souk Sort** |
| Type de build | **HTML5** |
| Fichiers | Un zip contenant uniquement **`index.html`** (à la racine du zip) |
| Orientation | Paysage **et** portrait (le plateau s'adapte) |
| Mobile | Oui |
| Progress save | Activer **« Progress Save » / module Data** (le jeu sauvegarde via le SDK) |
| Catégorie | Puzzle |
| Tags | Sorting, Puzzle, Casual, Relaxing, Brain, Match, 1 Player |

Créer le zip (depuis le dossier du jeu) :

```bash
zip souk-sort.zip index.html
```

## 3. Textes (à copier tels quels, en anglais)

**Short description**
> Sort spices, teapots and lanterns across the stalls of a Moroccan souk in this relaxing color-sorting puzzle.

**Description**
> Welcome to the souk! The market stalls are a mess: spices, babouches, silver teapots, lanterns, olives, honey and more are all mixed up. Tap a stall to pick up the items on top, then tap another stall to drop them – but you can only place an item on a matching one or in an empty stall. Fill every stall with four identical items to complete the level.
>
> Features:
> - Endless hand-crafted puzzles that get harder as you go
> - 12 beautifully drawn Moroccan items
> - Relaxing oriental sound effects and a cozy night-market atmosphere
> - Undo, extra stall and hint power-ups when you get stuck
> - Earn up to 3 stars and coins on every level

**Controls**
> Mouse / touch: tap a stall to pick up the top items, then tap another stall to drop them.
> ↩ Undo the last move · ＋ Add an extra empty stall · ✦ Show a hint · ⟳ Restart the level.

## 4. Images (dans ce dossier)
- `cover-1920x1080.png` → couverture paysage 16:9
- `cover-800x1200.png` → couverture portrait 2:3
- `cover-800x800.png` → couverture carrée 1:1

Elles respectent les règles : seul le titre est écrit, pas de bordure, pas de logo.

## 5. Vidéos de présentation (à faire vous-même)
CrazyGames demande aussi de courtes vidéos. Le plus simple :
1. Ouvrir https://simojelloun.github.io/souk-sort/ en plein écran.
2. Enregistrer l'écran (sur Mac : Cmd + Maj + 5 → « Enregistrer une portion »), 15 à 20 secondes de jeu, avec un étal complété (étincelles) et l'écran de victoire.
3. Faire une version paysage et une version portrait (fenêtre étroite).

## 6. Ce qui est déjà conforme dans le jeu
- SDK CrazyGames v3 chargé et initialisé ; `loadingStart/Stop`, `gameplayStart` à chaque niveau, `gameplayStop` à la victoire.
- Pubs **midgame** entre les niveaux (à partir du niveau 3 ; le SDK gère la fréquence) et pubs **récompensées** sur Annuler (après 3 gratuits), ＋ Étal et Indice.
- Jeu bloqué pendant la pub, son coupé quand la pub démarre, réglage « muteAudio » de CrazyGames respecté.
- Si la pub échoue (pas de pub, AdBlock, Basic Launch), la récompense est quand même donnée : aucun bouton « sans effet ».
- Aucune fausse pub, aucun lien externe, pas de bouton plein écran.
- Anglais par défaut, français si l'appareil est en français.
- Le plateau s'adapte aux petites fenêtres (testé en 907×510).

## 7. Après l'envoi
- Le jeu passe d'abord en **Basic Launch** : il est testé par un petit nombre de joueurs, **sans revenus**.
- Si les statistiques sont bonnes (temps de jeu, retour des joueurs), il passe en **Full Launch** : les pubs sont activées et vous touchez une part des revenus.
- Pour améliorer les chances : faire tester le jeu à des proches, et soigner les premiers niveaux (ce sont eux qui retiennent les joueurs).
