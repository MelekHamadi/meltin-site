# Site Melt'in

## Ouvrir
Dans VS Code : Fichier > Ouvrir le dossier, puis choisir `meltin-site`.
Pour voir le site : double-clic sur `index.html`, ou clic droit > Open with Live Server (extension Live Server).

## Fichiers
- `index.html` : la structure et les textes
- `css/style.css` : les couleurs, polices et mises en page
- `js/produits.js` : **produits, prix et garnitures, à modifier ici**
- `js/app.js` : les animations, le panier et l'envoi des commandes
- `Ressources/` : les photos

## Photos et vidéos
- `Ressources/hd/` : photos utilisées par le site, en HD et légères. Chaque photo existe en deux tailles (`nom.webp` et `nom-800.webp`).
- `Ressources/videos/` : un clip par produit, au format portrait 3:4. Sans clip, la photo s'anime toute seule.
- Les autres fichiers de `Ressources/` sont les originales : gardées en réserve, non utilisées par le site (sauf le logo `meltin.png`).

## Fiche produit (pop-up)
Textes, garnitures au choix et lignes d'information se règlent produit par produit dans `js/produits.js`.
Exemple pour ajouter des lignes : `infos:[["Poids","180 g"],["Conservation","3 semaines au frais"]]`

## Alerte « Nouveau » (48 h)
Dans `js/produits.js`, ajouter au produit sa date et son heure de mise en ligne (heure de Tunis) : `nouveau:"2026-12-19 15:40"`.
L'alerte s'affiche en haut du site, dans la barre des familles et sur la carte, puis disparaît seule. Durée : `DUREE_NOUVEAU`.
Avertissement mis en évidence : `attention:["Titre","Explication"]`.

## Commandes
Ouvert sur ton ordinateur, le site est en mode test : aucune commande n'est envoyée.
Une fois en ligne, les commandes partent vers l'adresse `WORKER_URL` de `js/produits.js`.
