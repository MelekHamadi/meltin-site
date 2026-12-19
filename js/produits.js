/* ============ À MODIFIER ICI : produits, prix, garnitures ============ */
const WORKER_URL="https://meltin.store-m.workers.dev/";
// Sur ton PC (fichier ouvert ou Live Server), les commandes ne partent pas. Sur le vrai site, elles partent.
// Les 16 morceaux (1 heure), joués à la suite puis en boucle. Liste vide [] = pas de musique
const MUSIQUE=Array.from({length:16},(_,i)=>`Ressources/audio/sax-${String(i+1).padStart(2,"0")}.mp3`);
const VOLUME=0.45; // de 0 à 1
const APERCU=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname);
const DUREE_NOUVEAU=48; // durée de l'alerte « Nouveau », en heures
/* PRODUITS
   img    : photo          video : clip du pop-up et du survol (facultatif : sans clip, la photo s'anime)
   pieces : nombre de chocolats (affiche le prix à la pièce)
   choix  : garnitures au choix ("coffret", "pot" ou rien)
   nouveau: date et heure d'ajout (heure de Tunis), ex. "2026-12-19 15:40" : alerte « Nouveau » pendant DUREE_NOUVEAU heures, puis elle disparaît seule
   attention: avertissement mis en évidence sur la fiche et dans le panier, ex. ["Titre","Explication"]
   texte  : description    infos : lignes en plus, ex. [["Poids","180 g"],["Conservation","3 semaines au frais"]] */
const PRODUITS=[
 {id:1,fam:"Coffrets",nom:"Coffret Melt'in",img:"Ressources/hd/coffret12.webp",video:"Ressources/videos/coffret12.mp4",desc:"Boîte de 12",pieces:12,choix:"coffret",prix:30,infos:[],
  texte:"Douze bouchées à offrir, ou à garder pour vous. Une coque de chocolat qui craque, puis un cœur fondant."},
 {id:2,fam:"Coffrets",nom:"Coffret Melt'in-Medium",img:"Ressources/hd/coffret16.webp",video:"Ressources/videos/coffret16.mp4",desc:"Boîte de 16",pieces:16,choix:"coffret",prix:40,infos:[],
  texte:"Seize chocolats fourrés, rangés un par un dans leur écrin. Assez pour partager, trop bons pour en laisser."},
 {id:3,fam:"Coffrets",nom:"Coffret Melt'in-Medium-Plus",img:"Ressources/hd/coffret25.webp",video:"Ressources/videos/coffret25.mp4",desc:"Boîte de 25",pieces:25,choix:"coffret",prix:50,infos:[],
  texte:"Vingt-cinq chocolats pour goûter à toutes nos garnitures. Le coffret qui fait le tour de la table."},
 {id:4,fam:"Coffrets",nom:"Coffret Melt'in-Premium",img:"Ressources/hd/coffret48.webp",video:"Ressources/videos/coffret48.mp4",desc:"Boîte de 48",pieces:48,choix:"coffret",prix:80,infos:[],
  texte:"Quarante-huit chocolats dans notre plus grand coffret. Pour les fêtes, les grandes familles et les grandes envies."},
 {id:5,fam:"Pots",nom:"Pot Melties-Small",img:"Ressources/hd/pot-small.webp",video:"Ressources/videos/pot-small.mp4",desc:"Petit pot",choix:"pot",prix:10,infos:[],
  texte:"Des billes de chocolat brillantes avec une surprise au milieu. Le petit pot qui se glisse dans le sac."},
 {id:6,fam:"Pots",nom:"Pot Melties-Medium",img:"Ressources/hd/pot-medium.webp",video:"Ressources/videos/pot-medium.mp4",desc:"Moyen pot",choix:"pot",prix:20,infos:[],
  texte:"On ouvre, on en prend une, on y revient. Des billes de chocolat au cœur croquant, à poser au milieu du salon."},
 {id:7,fam:"Pots",nom:"Pot Melties-Large",img:"Ressources/hd/pot-large.webp",video:"Ressources/videos/pot-large.mp4",desc:"Grand pot",choix:"pot",prix:30,infos:[],
  texte:"Le grand format de nos billes au chocolat, pour les soirées film et les invités qui restent."},
 {id:8,fam:"Noël",nom:"Sapin Melt'in",img:"Ressources/hd/sapin.webp",video:"Ressources/videos/sapin.mp4",desc:"Sapin de Noël",prix:45,infos:[],
  texte:"Un sapin tout en chocolat, décoré de billes colorées et noué d'un ruban. Il est déjà emballé, il ne reste qu'à l'offrir."},
 {id:11,fam:"Nounours",nom:"Nounours Melt'in",img:"Ressources/hd/nounours.webp",video:"Ressources/videos/nounours.mp4",desc:"Nounours en chocolat, surprise à l'intérieur",prix:25,nouveau:"2026-12-19 15:40",
  attention:["Contient un petit objet qui ne se mange pas","Ouvrez le nounours et retirez la surprise avant de le donner à un enfant. Ne convient pas aux enfants de moins de 3 ans : risque d'étouffement."],
  infos:[["Présentation","Boîte kraft à fenêtre, fermée par un nœud"]],
  texte:"Un nounours tout en chocolat, et une petite surprise cachée à l'intérieur. Laquelle ? Il faudra l'ouvrir pour le savoir."},
 {id:9,fam:"Kunefa",nom:"Melt'in kunefa pistache",img:"Ressources/hd/barres-pistache.webp",video:"Ressources/videos/barres-pistache.mp4",desc:"3 barres",pieces:3,unite:"la barre",prix:40,infos:[],coeur:"Ressources/hd/kunefa-pistache.webp",
  texte:"Trois barres épaisses, un cœur de kunefa et de pistache. Ça craque, puis ça fond."},
 {id:10,fam:"Kunefa",nom:"Melt'in kunefa noisette",img:"Ressources/hd/barres-noisette.webp",video:"Ressources/videos/barres-noisette.mp4",desc:"3 barres",pieces:3,unite:"la barre",prix:35,infos:[],coeur:"Ressources/hd/kunefa-noisette.webp",
  texte:"Trois barres généreuses, un cœur de kunefa et de noisette qui coule à la première bouchée."}
];
const GARNITURES=[ // plein écran, au défilement, et au choix dans les coffrets (c = couleur de la pastille)
 {nom:"Caramel",img:"Ressources/hd/caramel.webp",c:"#C8741C"},
 {nom:"Praliné noisette",img:"Ressources/hd/praline-noisette.webp",c:"#B98A2E"},
 {nom:"Rocher",img:"Ressources/hd/rocher.webp",c:"#7A4A33"},
 {nom:"Oreo",img:"Ressources/hd/oreo.webp",c:"#EFE8DC"},
 {nom:"Baklawa-Pistache",img:"Ressources/hd/baklawa-pistache.webp",c:"#8FA336"},
 {nom:"Speculoos",img:"Ressources/hd/speculoos.webp",c:"#A9743C"},
 {nom:"Café",img:"Ressources/hd/cafe.webp",c:"#DDB27A"},
 {nom:"Framboise",img:"Ressources/hd/framboise.webp",c:"#D2456A"}
];
const MELTIES=[ // au choix dans les pots
 {nom:"Céréale",img:"Ressources/hd/melties-cereale.webp"},{nom:"Speculoos",img:"Ressources/hd/melties-speculoos.webp"},
 {nom:"Fraise Lyophilisée",img:"Ressources/hd/melties-fraise.webp"},{nom:"Noisette",img:"Ressources/hd/melties-noisette.webp"}
];
const KUNEFA=[{nom:"Kunefa Pistache",img:"Ressources/hd/kunefa-pistache.webp",x:"60%"},{nom:"Kunefa Noisette",img:"Ressources/hd/kunefa-noisette.webp",x:"60%"}];
/* ===================================================================== */
