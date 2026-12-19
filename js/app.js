{
const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const url=s=>encodeURI(s).replace(/'/g,'%27');
// photos HD : le navigateur choisit la petite (800 px) ou la grande version
const src=(s,t='460px',d='')=>/\/hd\/.*\.webp$/.test(s)?`${d}srcset="${url(s.replace('.webp','-800.webp'))} 800w, ${url(s)} 1800w" sizes="${t}" ${d}src="${url(s)}"`:`${d}src="${url(s)}"`;

/* ---------- Contenu ---------- */
$('couches').innerHTML=GARNITURES.map((g,i)=>`<div class="g" data-i="${i}"><div class="ph"><img alt="Chocolat ouvert, garniture ${g.nom}" ${src(g.img,'(max-aspect-ratio:1/1) 155vw, 66vw','data-')} onerror="this.style.opacity=0"></div><p class="nom fr">${g.nom}</p></div>`).join('');
$('pts').innerHTML=GARNITURES.map((g,i)=>`<button type="button" style="--c:${g.c}" data-i="${i}" aria-label="${g.nom}" title="${g.nom}"></button>`).join('');
const volets=(el,L)=>{
  el.innerHTML=L.map((g,i)=>`<button type="button" aria-pressed="${!i}" style="--x:${g.x||'52%'}"><img ${src(g.img,'(max-width:700px) 130vw, 70vw')} alt="" loading="lazy" onerror="this.remove()"><span>${g.nom}</span></button>`).join('');
  const on=e=>{const b=e.target.closest('button');if(b)for(const o of el.children)o.setAttribute('aria-pressed',o===b)};
  el.addEventListener('click',on);el.addEventListener('focusin',on);
  el.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')on(e)});
};
volets($('v-melties'),MELTIES);volets($('v-kunefa'),KUNEFA);

// « Nouveau » : de la date d'ajout jusqu'à DUREE_NOUVEAU heures plus tard
const finNeuf=p=>{const d=p.nouveau?Date.parse(p.nouveau.trim().replace(' ','T')+'+01:00'):NaN;return Date.now()>=d?d+DUREE_NOUVEAU*36e5:0};
const neuf=p=>finNeuf(p)>Date.now();
const NEUFS=PRODUITS.filter(neuf).sort((a,b)=>finNeuf(b)-finNeuf(a));

const stepper=p=>`<div class="qte" data-q="${p.id}" data-n="0"><button type="button" class="aj" data-i="${p.id}" data-d="1" aria-label="Ajouter ${p.nom} au panier">Ajouter</button><button type="button" data-i="${p.id}" data-d="-1" aria-label="Retirer un ${p.nom}">−</button><output>0</output><button type="button" data-i="${p.id}" data-d="1" aria-label="Ajouter un ${p.nom}">+</button></div>`;
$('rail').innerHTML=PRODUITS.map(p=>`<article class="carte${neuf(p)?' neuve':''}" data-fam="${p.fam}"><div class="im"><img ${src(p.img)} alt="${p.nom}" loading="lazy" draggable="false" onerror="this.remove()"><button type="button" class="voir" data-fiche="${p.id}" aria-label="Découvrir ${p.nom}"><span><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.5v17l15-8.5z"/></svg>Découvrir</span></button>${neuf(p)?'<b class="neuf">Nouveau</b>':''}</div><h3 class="fr" data-fiche="${p.id}">${p.nom}</h3><p>${p.desc}</p><div class="pied"><span class="prix">${p.prix} DT</span>${stepper(p)}</div></article>`).join('');
const FAM=[...new Set(PRODUITS.map(p=>p.fam))];
$('filtres').innerHTML=FAM.map(f=>`<button type="button" data-f="${f}">${f}${NEUFS.some(p=>p.fam===f)?'<b class="neuf">Nouveau</b>':''}</button>`).join('');
if(NEUFS.length){
  const p=NEUFS[0],a=$('alerte');a.hidden=false;
  a.innerHTML=`<img ${src(p.img,'72px')} alt=""><span><b class="neuf">Nouveau</b><strong>${p.nom}</strong><small>${p.prix} DT, à découvrir</small></span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
  a.onclick=()=>ouvrirFiche(p.id,a);
}
// page restée ouverte : l'alerte disparaît à l'heure dite
for(const p of NEUFS)setTimeout(()=>{
  const i=PRODUITS.indexOf(p),c=$('rail').children[i];c.classList.remove('neuve');c.querySelector('.neuf')?.remove();
  if(!PRODUITS.some(o=>o.fam===p.fam&&neuf(o)))$('filtres').querySelector(`[data-f="${p.fam}"] .neuf`)?.remove();
  if(p===NEUFS[0])$('alerte').hidden=true;
},Math.min(finNeuf(p)-Date.now()+500,2e9));

/* ---------- Panier ---------- */
let qty={},choisis={};const CLE='meltin-panier',CLE2='meltin-garnitures';
const liste=p=>p.choix==='coffret'?GARNITURES:p.choix==='pot'?MELTIES:[];
try{const s=JSON.parse(localStorage.getItem(CLE)||'{}');for(const p of PRODUITS){const n=Math.floor(+s[p.id]);if(n>0&&n<1000)qty[p.id]=n}}catch(e){}
try{const s=JSON.parse(localStorage.getItem(CLE2)||'{}');for(const p of PRODUITS){const L=liste(p).map(g=>g.nom).filter(n=>Array.isArray(s[p.id])&&s[p.id].includes(n));if(L.length)choisis[p.id]=L}}catch(e){}
const garnies=p=>liste(p).length?(choisis[p.id]?.length?choisis[p.id].join(', '):'Assortiment'):'';
const total=()=>PRODUITS.reduce((t,p)=>t+(qty[p.id]||0)*p.prix,0);
const nombre=()=>PRODUITS.reduce((t,p)=>t+(qty[p.id]||0),0);
function rendre(){
  const L=PRODUITS.filter(p=>qty[p.id]>0),act=document.activeElement,garde=$('cart').contains(act)&&act.dataset.i?`[data-i="${act.dataset.i}"][data-d="${act.dataset.d}"]:not(.aj)`:null;
  $('cart').innerHTML=L.length?L.map(p=>`<div class="ligne"><img ${src(p.img,'90px')} alt=""><h3>${p.nom}</h3><b>${qty[p.id]*p.prix} DT</b>${garnies(p)?`<small>Garnitures : ${garnies(p)}</small>`:''}${p.attention?`<small class="gare">${p.attention[0]}</small>`:''}${stepper(p)}</div>`).join('')+`<div class="total"><span>Total</span><span class="prix">${total()} DT</span></div>`
    :`<div class="vide"><p>Votre panier est vide. Ajoutez des chocolats pour commander.</p><button class="btn" type="button" data-voir>Voir les chocolats</button></div>`;
  $('form').hidden=!L.length;
  document.querySelectorAll('[data-q]').forEach(q=>{const n=qty[q.dataset.q]||0;q.dataset.n=n;q.querySelector('output').textContent=n});
  const n=nombre();$('nb').textContent=n;$('pilule').textContent=n?total()+' DT':'Panier';
  $('ouvrir').setAttribute('aria-label',n?`Ouvrir le panier, ${n} article${n>1?'s':''}, ${total()} DT`:'Ouvrir le panier, vide');
  $('ouvrir').style.setProperty('--plein',n?clamp(.3+n*.1):0);
  if(garde)($('cart').querySelector(garde)||$('fermer')).focus();
  const fp=$('f-panier');if(fp){fp.hidden=!n;fp.textContent=`Voir mon panier, ${total()} DT`}
  try{localStorage.setItem(CLE,JSON.stringify(qty));localStorage.setItem(CLE2,JSON.stringify(choisis))}catch(e){}
}
function goutte(de){
  const c=$('ouvrir');
  if(calme||!de.animate)return;
  const a=de.getBoundingClientRect(),b=$('nb').getBoundingClientRect(),d=document.createElement('div');d.className='goutte';document.body.append(d);
  const x0=a.left+a.width/2-13,y0=a.top,x1=b.left+6,y1=b.top+6,K=[];
  for(let i=0;i<=16;i++){const t=i/16,x=mix(x0,x1,t),y=mix(y0,y1,t)-Math.sin(t*Math.PI)*90;K.push({transform:`translate(${x}px,${y}px) scale(${mix(1.5,.7,t)},${mix(1.2,1.1,t)+Math.sin(t*Math.PI)*.5})`})}
  d.animate(K,{duration:720,easing:'cubic-bezier(.5,0,.6,1)'}).onfinish=()=>{d.remove();c.animate([{transform:'none'},{transform:'scale(1.12,.84)'},{transform:'scale(.94,1.14)'},{transform:'scale(1.03,.97)'},{transform:'none'}],{duration:620,easing:'ease-out'})};
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-d]');if(!b||!b.dataset.i)return;
  const p=PRODUITS.find(p=>p.id==b.dataset.i),avant=qty[p.id]||0,n=clamp(avant+ +b.dataset.d,0,999),carte=b.closest('.carte,.f-achat');
  if(n)qty[p.id]=n;else delete qty[p.id];
  if(b.dataset.d>0&&carte?.matches('.carte'))goutte(b);
  rendre();
  if(carte&&(!avant||!n))carte.querySelector(n?'[data-d="1"]:not(.aj)':'.aj').focus({preventScroll:true});
  $('annonce').textContent=`${p.nom} : ${n} dans le panier. Total ${total()} DT.`;
});

const T=$('tiroir');let fermeture=0;
function ouvrir(){clearTimeout(fermeture);$('merci').hidden=true;$('cart').hidden=false;rendre();if(!T.open)T.showModal();T.scrollTop=0;document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>requestAnimationFrame(()=>T.classList.add('la')))}
function fermer(){T.classList.remove('la');document.documentElement.style.overflow='';clearTimeout(fermeture);fermeture=setTimeout(()=>T.close(),calme?0:420)}
$('ouvrir').onclick=$('ouvrir2').onclick=ouvrir;$('fermer').onclick=$('finir').onclick=fermer;
T.addEventListener('cancel',e=>{e.preventDefault();fermer()});
T.addEventListener('close',()=>{T.classList.remove('la');document.documentElement.style.overflow=''});
T.addEventListener('click',e=>{if(e.target===T)fermer();if(e.target.closest('[data-voir]')){fermer();setTimeout(()=>$('produits').scrollIntoView({block:'start'}),calme?20:440)}});

const j=new Date();$('date').min=[j.getFullYear(),String(j.getMonth()+1).padStart(2,'0'),String(j.getDate()).padStart(2,'0')].join('-');
$('form').addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('err').textContent=''});
$('form').addEventListener('submit',async e=>{
  e.preventDefault();const err=$('err'),btn=$('send'),v=i=>$(i).value.trim();
  if(btn.disabled)return;
  if(!total()){err.textContent='Ajoutez au moins un chocolat au panier.';return}
  const manque=['nom','tel','adr'].filter(i=>!v(i));
  if(manque.length){manque.forEach(i=>$(i).setAttribute('aria-invalid','true'));err.textContent='Indiquez votre nom, votre téléphone et votre adresse.';$(manque[0]).focus();return}
  if(v('tel').replace(/\D/g,'').length<8){$('tel').setAttribute('aria-invalid','true');err.textContent='Ce numéro semble incomplet. Il faut au moins 8 chiffres.';$('tel').focus();return}
  if(v('date')&&v('date')<$('date').min){$('date').setAttribute('aria-invalid','true');err.textContent="Choisissez une date à partir d'aujourd'hui.";$('date').focus();return}
  err.textContent='';
  if(APERCU){err.textContent="Mode test : la commande n'est pas envoyée depuis ton ordinateur.";return}
  let t='Bonjour, je souhaite commander :\n';
  PRODUITS.forEach(p=>{const n=qty[p.id]||0;if(n)t+=`- ${n} × ${p.nom} (${n*p.prix} DT)\n${garnies(p)?`  Garnitures : ${garnies(p)}\n`:''}`});
  t+=`\nTotal : ${total()} DT\nNom : ${v('nom')}\nTéléphone : ${v('tel')}\nAdresse : ${v('adr')}`;
  if(v('date'))t+=`\nDate souhaitée : ${v('date')}`;
  if(v('msg'))t+=`\nMessage : ${v('msg')}`;
  btn.disabled=true;btn.textContent='Envoi en cours…';
  try{
    const r=await fetch(WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t})});
    if(!r.ok)throw 0;
    qty={};choisis={};$('form').reset();rendre();$('cart').hidden=true;$('form').hidden=true;$('merci').hidden=false;T.scrollTop=0;$('merci').firstElementChild.focus();
  }catch(x){err.textContent="L'envoi a échoué. Vérifiez votre connexion et réessayez."}
  btn.disabled=false;btn.textContent='Envoyer ma commande';
});
rendre();

/* ---------- Fiche produit ---------- */
const X=$('fiche'),xv=$('f-video'),xm=$('f-media');let courant=null,clos=0,retour=0,minuteur=0;
const dt=n=>n.toLocaleString('fr-FR',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})+' DT';
function remplir(p){
  courant=p;clearTimeout(minuteur);$('f-coeur').classList.remove('la');
  const L=liste(p),C=choisis[p.id]||[],inf=[['Contenu',p.desc]];
  if(p.pieces)inf.push(['Prix à la pièce',`${dt(p.prix/p.pieces)} ${p.unite||'le chocolat'}`]);
  inf.push(...(p.infos||[]),['Allergies',"Nos garnitures comprennent notamment noisette, pistache, speculoos et Oreo. Signalez votre allergie dans le message de commande, nous vous répondons avant de préparer."],['Paiement','À la réception, après confirmation de votre commande.']);
  $('f-texte').innerHTML=`<h2 class="fr" id="f-nom" tabindex="-1">${p.nom}</h2><p class="f-sous">${p.desc}</p><p class="f-desc">${p.texte||''}</p>
    ${p.attention?`<div class="attention" role="note"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5L22 20.5H2z"/><path d="M12 10v4.5M12 17.6v.1"/></svg><p><strong>${p.attention[0]}</strong>${p.attention[1]||''}</p></div>`:''}
    <div class="f-achat"><span class="prix">${p.prix} DT</span>${stepper(p)}<button type="button" class="f-panier" id="f-panier" hidden></button></div>
    ${L.length?`<h3 class="fr">Choisissez vos garnitures</h3><p>Une ou plusieurs. Sans choix, nous préparons un assortiment.</p><div class="f-choix ${p.choix}" role="group" aria-label="Garnitures">${L.map(g=>`<button type="button" data-g="${g.nom}" aria-pressed="${C.includes(g.nom)}"><span><img ${src(g.img,'200px')} alt="" loading="lazy"></span>${g.nom}</button>`).join('')}</div>`:''}
    <dl class="f-infos">${inf.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  $('f-texte').scrollTop=0;X.scrollTop=0;
  const im=$('f-img');im.removeAttribute('srcset');im.alt=p.nom;if(/\/hd\//.test(p.img)){im.sizes='(max-width:820px) 130vw, 620px';im.srcset=`${url(p.img.replace('.webp','-800.webp'))} 800w, ${url(p.img)} 1800w`}im.src=url(p.img);
  xm.classList.add('photo');xv.classList.remove('joue');xv.pause();xv.removeAttribute('src');xv.load();$('f-pause').hidden=true;
  if(p.video){xv.src=url(p.video);if(calme){xv.preload='metadata';$('f-pause').hidden=false;$('f-pause').classList.add('stop')}else xv.play().catch(()=>{})}
  rendre();
}
xv.addEventListener('playing',()=>{xv.classList.add('joue');xm.classList.remove('photo');$('f-pause').hidden=false;$('f-pause').classList.remove('stop');$('f-pause').setAttribute('aria-label','Mettre la vidéo en pause')});
xv.addEventListener('pause',()=>{$('f-pause').classList.add('stop');$('f-pause').setAttribute('aria-label','Lire la vidéo')});
xv.addEventListener('error',()=>{$('f-pause').hidden=true;xv.classList.remove('joue');xm.classList.add('photo')});
$('f-pause').onclick=()=>xv.paused?xv.play().catch(()=>{}):xv.pause();
function montrerCoeur(g){
  clearTimeout(minuteur);const c=$('f-coeur');
  c.innerHTML=`<img ${src(g.img,'(max-width:820px) 130vw, 620px')} alt="">`;c.classList.remove('la');void c.offsetWidth;c.classList.add('la');
  minuteur=setTimeout(()=>c.classList.remove('la'),2600);
}
function ouvrirFiche(id,de){
  const p=PRODUITS.find(p=>p.id==id);if(!p)return;
  clearTimeout(clos);retour=de||null;remplir(p);if(!X.open)X.showModal();document.documentElement.style.overflow='hidden';
  requestAnimationFrame(()=>X.classList.add('la'));$('f-nom').focus({preventScroll:true});
  const im=de?.closest('.carte')?.querySelector('.im');
  if(im&&!calme&&X.animate){ // la photo de la carte grandit jusqu'à devenir la vidéo
    const a=im.getBoundingClientRect(),b=xm.getBoundingClientRect(),R=X.getBoundingClientRect();
    xm.animate([{transformOrigin:'0 0',transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.9,.25,1)'});
    $('f-texte').animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:520,delay:140,fill:'backwards',easing:'ease-out'});
  }
}
function fermerFiche(suite){
  X.classList.remove('la');xv.pause();document.documentElement.style.overflow='';clearTimeout(clos);clearTimeout(minuteur);
  clos=setTimeout(()=>{X.close();suite?suite():retour?.focus?.({preventScroll:true})},calme?0:280);
}
const voisin=d=>{const i=PRODUITS.indexOf(courant),p=PRODUITS[(i+d+PRODUITS.length)%PRODUITS.length];remplir(p);retour=document.querySelector(`.voir[data-fiche="${p.id}"]`);versCarte(PRODUITS.indexOf(p));
  if(!calme)for(const e of[xm,$('f-texte')])e.animate([{opacity:.2,transform:`translateX(${d*40}px)`},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.25,1)'});$('annonce').textContent=p.nom};
$('f-prec').onclick=()=>voisin(-1);$('f-suiv').onclick=()=>voisin(1);$('f-fermer').onclick=()=>fermerFiche();
X.addEventListener('cancel',e=>{e.preventDefault();fermerFiche()});
X.addEventListener('keydown',e=>{if(e.key==='ArrowRight')voisin(1);if(e.key==='ArrowLeft')voisin(-1)});
X.addEventListener('click',e=>{
  if(e.target===X)return fermerFiche();
  if(e.target.closest('#f-panier'))return fermerFiche(ouvrir);
  const b=e.target.closest('[data-g]');if(!b)return;
  const p=courant,L=liste(p),set=new Set(choisis[p.id]||[]),on=!set.has(b.dataset.g);on?set.add(b.dataset.g):set.delete(b.dataset.g);
  b.setAttribute('aria-pressed',on);const C=L.map(g=>g.nom).filter(n=>set.has(n));if(C.length)choisis[p.id]=C;else delete choisis[p.id];
  if(on)montrerCoeur(L.find(g=>g.nom===b.dataset.g));rendre();
});
$('rail').addEventListener('click',e=>{const b=e.target.closest('[data-fiche]');if(b)ouvrirFiche(b.dataset.fiche,b.closest('.carte').querySelector('.voir'))});
// survol d'une carte : le clip démarre dans la carte
if(!calme&&matchMedia('(hover:hover)').matches)$('rail').querySelectorAll('.carte').forEach((c,i)=>{
  const p=PRODUITS[i],im=c.querySelector('.im');if(!p.video)return;let v=null,mort=false;
  im.addEventListener('pointerenter',()=>{if(mort)return;if(!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.onplaying=()=>v.classList.add('joue');v.onerror=()=>{mort=true;v.remove()};v.src=url(p.video);im.insertBefore(v,im.lastElementChild)}v.play().catch(()=>{})});
  im.addEventListener('pointerleave',()=>{if(v){v.pause();v.classList.remove('joue')}});
});

/* ---------- Musique ---------- */
// Les navigateurs interdisent le son avant un premier geste : la musique part au premier clic, toucher ou appui sur une touche.
{const b=$('musique'),C3='meltin-musique';C4='meltin-morceau';let a=null,veut=true,fondu=0,m=0,rates=0;
try{veut=localStorage.getItem(C3)!=='non'}catch(e){}
if(!MUSIQUE.length)b.hidden=true;else{
  const etat=on=>{b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Couper la musique':'Lancer la musique')};
  const vers=(v,fin)=>{clearInterval(fondu);fondu=setInterval(()=>{const d=v-a.volume;if(Math.abs(d)<.02){a.volume=v;clearInterval(fondu);fin?.()}else a.volume=clamp(a.volume+Math.sign(d)*.02)},40)};
  const jouer=()=>{if(!a){
      let t=0;try{const s=JSON.parse(sessionStorage.getItem(C4)||'{}');if(MUSIQUE[s.m]){m=s.m;t=+s.t||0}}catch(e){}
      a=new Audio(url(MUSIQUE[m]));a.volume=0;if(t)a.addEventListener('loadedmetadata',()=>{if(t<a.duration-5)a.currentTime=t},{once:true});
      const suivant=()=>{m=(m+1)%MUSIQUE.length;a.src=url(MUSIQUE[m]);a.play().catch(()=>{})};
      a.addEventListener('ended',suivant);a.addEventListener('playing',()=>{rates=0});
      a.addEventListener('error',()=>{if(++rates>=MUSIQUE.length)b.hidden=true;else suivant()});
      addEventListener('pagehide',()=>{try{sessionStorage.setItem(C4,JSON.stringify({m,t:a.currentTime}))}catch(e){}});
    }return a.play().then(()=>{etat(true);vers(VOLUME);finir()}).catch(()=>{})};
  const couper=()=>{etat(false);vers(0,()=>a.pause())};
  const geste=e=>{if(e.target.closest?.('#musique'))return;if(e.type==='keydown'&&(e.key==='Escape'||e.key==='Tab'))return;jouer()};
  const G2=['click','keydown'],finir=()=>G2.forEach(t=>removeEventListener(t,geste,true));
  if(veut)G2.forEach(t=>addEventListener(t,geste,true));
  b.onclick=()=>{const on=b.getAttribute('aria-pressed')==='true';veut=!on;finir();try{localStorage.setItem(C3,veut?'oui':'non')}catch(e){}on?couper():jouer()};
  document.addEventListener('visibilitychange',()=>{if(!a||b.getAttribute('aria-pressed')!=='true')return;if(document.hidden){clearInterval(fondu);a.pause()}else a.play().then(()=>vers(VOLUME)).catch(()=>etat(false))});
}}

/* ---------- Lettres qui fondent ---------- */
const couper=el=>{const t=el.textContent;el.setAttribute('aria-label',t);el.innerHTML=[...t].map(c=>c===' '?' ':`<i aria-hidden="true">${c}</i>`).join('');return[...el.querySelectorAll('i')]};
const mot=couper($('mot')).map((el,i)=>({el,s:0,cible:0,r:[.5,.9,.35,.8,.6,1,.45][i%7]}));
const titres=calme?[]:[...document.querySelectorAll('.titre')].map(el=>({el,L:couper(el)}));

/* ---------- Carrousel ---------- */
const rail=$('rail'),cartes=[...rail.children];let tire=null,bouge=0,cibleX=null,choix=null,vit=0,dernierX=0;
const pas=()=>cartes[1].offsetLeft-cartes[0].offsetLeft,maxX=()=>rail.scrollWidth-rail.clientWidth;
const aller=x=>{x=clamp(x,0,maxX());if(calme||matchMedia('(pointer:coarse)').matches)rail.scrollTo({left:x,behavior:calme?'auto':'smooth'});else cibleX=x};
const versCarte=i=>{choix=null;aller(i*pas())};
$('suiv').onclick=()=>versCarte(Math.round((cibleX??rail.scrollLeft)/pas())+1);
$('prec').onclick=()=>versCarte(Math.ceil((cibleX??rail.scrollLeft)/pas()-.05)-1);
rail.addEventListener('keydown',e=>{if(e.target!==rail)return;if(e.key==='ArrowRight'){e.preventDefault();$('suiv').click()}if(e.key==='ArrowLeft'){e.preventDefault();$('prec').click()}});
$('filtres').addEventListener('click',e=>{const f=e.target.closest('button')?.dataset.f;if(f){versCarte(cartes.findIndex(c=>c.dataset.fam===f));choix=f}});
rail.addEventListener('wheel',()=>{cibleX=choix=null},{passive:true});rail.addEventListener('touchstart',()=>{choix=null},{passive:true});
rail.addEventListener('focusin',e=>{if(e.target!==rail&&!tire)cibleX=null});
rail.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;cibleX=choix=null;tire={x:e.clientX,s:rail.scrollLeft,h:[[performance.now(),e.clientX]]};bouge=0});
addEventListener('pointermove',e=>{if(!tire)return;const d=e.clientX-tire.x;bouge=Math.max(bouge,Math.abs(d));if(bouge>5){rail.classList.add('tire');rail.scrollLeft=tire.s-d}tire.h.push([performance.now(),e.clientX]);if(tire.h.length>6)tire.h.shift()});
const lacher=()=>{if(!tire)return;const h=tire.h,a=h[0],b=h[h.length-1],v=bouge>5&&performance.now()-b[0]<80?(b[1]-a[1])/Math.max(8,b[0]-a[0]):0;tire=null;rail.classList.remove('tire');if(bouge>5)versCarte(Math.round((rail.scrollLeft-v*320)/pas()))};
addEventListener('pointerup',lacher);addEventListener('pointercancel',lacher);addEventListener('blur',lacher);
rail.addEventListener('click',e=>{if(bouge>5){e.preventDefault();e.stopPropagation()}bouge=0},true);

/* ---------- Coulures entre les sections ---------- */
const coul=[...document.querySelectorAll('.drips')].map((s,k)=>{
  s.innerHTML=`<path fill="${s.dataset.c}"/><path fill="none" stroke="#fff" stroke-opacity="${k?.55:.28}" stroke-width="5" stroke-linecap="round"/>`;
  return{s,a:s.children[0],b:s.children[1],amp:-1,k};
});
const hasard=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
function dessiner(c,amp){
  const W=c.s.clientWidth,n=Math.max(5,Math.round(W/105)),e=W/n;let d=`M0,0H${W}V14`,h='';
  for(let i=n-1;i>=0;i--){const r=hasard(i+c.k*40),q=hasard(i*3+c.k*17+9),x=e*(i+.5)+(q-.5)*e*.25,w=Math.min(e*.3,9+q*17),l=(14+r*r*Math.min(190,W*.2))*amp+w*.4,b=14;
    const g=e*.5;d+=`L${Math.min(W,x+g*.96)},${b}C${x+w},${b} ${x+w},${b+l*.3} ${x+w},${b+l}A${w},${w} 0 0 1 ${x-w},${b+l}C${x-w},${b+l*.3} ${x-w},${b} ${Math.max(0,x-g*.96)},${b}`;
    if(l>46&&w>12)h+=`M${x-w*.42},${b+l*.62}V${b+l-1}`}
  c.a.setAttribute('d',d+'L0,14Z');c.b.setAttribute('d',h);
}

/* ---------- Chocolat liquide (WebGL) ---------- */
const N=9,cv=$('liquide');
const gl=calme?null:cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
let U=null,perdu=false;
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R;uniform float T,F,H,V;uniform vec4 D[${N}];uniform vec3 P,B;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float map(vec2 p){
  float w=.011*sin(p.x*6.+T*.5)+.007*sin(p.x*13.-T*.37);
  float d=p.y-F-w;
  for(int i=0;i<${N};i++){vec4 k=D[i];float q=p.y-k.y;float r=mix(k.z,k.w,smoothstep(-k.w*6.,0.,q));
    float e=q<0.?sqrt((p.x-k.x)*(p.x-k.x)+.00003)-r:sqrt((p.x-k.x)*(p.x-k.x)+q*q*.8+.00003)-k.w;d=smin(d,e,.1);}
  if(B.z>0.)d=smin(d,length((p-B.xy)*vec2(1.,.82))-B.z,.03);
  if(P.z>.001)d=smin(d,length(p-P.xy)-P.z,.12);
  float t=H+.022*sin(p.x*5.+T*.6+2.)+.012*sin(p.x*11.-T*.5)-p.y;
  return -smin(-d,-t,.06);
}
float plis(vec2 p){
  vec2 q=vec2(p.x*3.2,p.y*1.15-T*.07-V*.5);
  q.x+=.55*sin(q.y*2.1+T*.12)+.22*sin(q.y*5.3-1.3);
  q.y+=.3*sin(q.x*1.7+T*.1);
  return sin(q.x*2.4+sin(q.y*2.6)*1.1)*.5+sin(q.x*4.7-q.y*3.+1.7)*.22;
}
float haut(vec2 p,float d){float t=clamp(-d/.075,0.,1.);float b=sqrt(max(0.,1.-(1.-t)*(1.-t)));return b*.05+plis(p)*.05*smoothstep(.1,1.,t);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.y;float px=1./R.y;
  float d=map(p);
  float om=.34*(1.-smoothstep(-.012,.03,map(p-vec2(.008,.02))));
  if(d>px*1.5){gl_FragColor=vec4(vec3(.2,.01,.05)*om,om);return;}
  float e=.0035;float h=haut(p,d);
  vec2 px1=p+vec2(e,0.),py1=p+vec2(0.,e);
  vec3 n=normalize(vec3(h-haut(px1,map(px1)),h-haut(py1,map(py1)),e*1.25));
  float bord=1.-n.z;
  vec3 c=mix(vec3(.17,.058,.03),vec3(.36,.15,.078),clamp(.5+n.x*-.35+n.y*-.6+plis(p)*.22,0.,1.));
  vec3 L=normalize(vec3(-.45,-.75,.75));vec3 hv=normalize(L+vec3(0.,0.,1.));
  float s1=pow(max(dot(n,hv),0.),70.);
  vec3 L3=normalize(vec3(-.85,-.12,.62));float s3=pow(max(dot(n,normalize(L3+vec3(0.,0.,1.))),0.),55.);
  float s4=pow(max(dot(n,normalize(vec3(-.12,-.2,1.))),0.),34.);
  vec3 L2=normalize(vec3(.75,.1,.6));float s2=pow(max(dot(n,normalize(L2+vec3(0.,0.,1.))),0.),26.);
  float bande=smoothstep(.36,.46,-n.y+n.x*.15)*(1.-smoothstep(.58,.74,-n.y+n.x*.15));
  c+=vec3(1.,.9,.84)*(s1*.7+s3*.62)+vec3(.62,.31,.2)*s4*.34+vec3(1.,.55,.5)*s2*.16+vec3(1.,.82,.74)*bande*.2;
  c+=vec3(.75,.2,.3)*pow(bord,2.6)*.4;
  c*=1.-.35*smoothstep(-.014,0.,d)*smoothstep(0.,.6,n.y);
  float a=smoothstep(px*1.5,-px*1.5,d);
  float A=a+om*(1.-a);
  gl_FragColor=vec4(c*a+vec3(.2,.01,.05)*om*(1.-a),A);
}`;
function initGL(){
  if(!gl)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  try{
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    U={};for(const u of['R','T','F','H','V','D','P','B'])U[u]=gl.getUniformLocation(pr,u);
  }catch(e){console.warn('Chocolat liquide indisponible :',e.message);U=null;cv.hidden=true}
}
initGL();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();perdu=true});
cv.addEventListener('webglcontextrestored',()=>{perdu=false;initGL()});

/* ---------- Mise en scène ---------- */
const scene=$('haut'),colle=$('colle'),hero=$('hero'),boite=$('boite').firstElementChild;
const G=[...document.querySelectorAll('.g')].map(el=>({el,img:el.querySelector('img'),nom:el.querySelector('.nom')})),pts=[...$('pts').children];
const D0=1.45,HOLD=.22,TR=.6,REST=.07;               // durées en hauteurs d'écran
const debut=k=>k?D0+HOLD+(k-1)*(TR+HOLD):0,duree=k=>k?TR:D0;
const FIN=debut(G.length-1)+TR+HOLD;
let vw=0,vh=0,echelle=1;
function mesurer(){
  vw=colle.clientWidth;vh=colle.clientHeight;scene.style.height=vh*(FIN+1)+'px';
  if(gl){const d=Math.min(devicePixelRatio||1,1.5);echelle=Math.min(d,Math.sqrt(1.5e6/(vw*vh)));cv.width=Math.round(vw*echelle);cv.height=Math.round(vh*echelle);gl.viewport(0,0,cv.width,cv.height)}
  coul.forEach(c=>c.amp=-1);
}
mesurer();let tm;addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(mesurer,80)});
const charger=k=>{const g=G[k],d=g?.img.dataset;if(d?.src){if(d.srcset){g.img.sizes='(max-aspect-ratio:1/1) 155vw, 66vw';g.img.srcset=d.srcset}g.img.src=d.src;delete d.src}};
const versGarniture=k=>scrollTo({top:scene.offsetTop+(debut(k)+duree(k)+HOLD*.4)*vh,behavior:calme?'auto':'smooth'});
$('pts').addEventListener('click',e=>{const i=e.target.dataset.i;if(i!=null)versGarniture(+i)});
document.querySelectorAll('a[href="#garnitures"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();versGarniture(0)}));
const alarm=()=>{if(location.hash==='#garnitures')versGarniture(0)};addEventListener('load',alarm);

// Coulures : position x (0-1), longueur, largeur, rayon du bout
const DR=[[.045,.15,.016,.027],[.14,.07,.012,.02],[.235,.13,.015,.026],[.35,.2,.016,.029],[.45,.08,.011,.018],[.54,.3,.017,.03],[.665,.09,.012,.019],[.79,.19,.015,.026],[.95,.38,.019,.034]];
const DRm=[[.1,.1,.013,.022],[.3,.2,.014,.026],[.52,.07,.011,.018],[.72,.12,.012,.021],[.93,.24,.014,.026]];
const buf=new Float32Array(N*4),souris={x:-1,y:-1,r:0,on:0,nx:0,ny:0};let gouttiere=null,prochaine=2.5;
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;souris.x=e.clientX;souris.y=e.clientY;souris.on=1},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>souris.on=0);
const suivi={x:0,y:0};

function liquide(t,dt,F,H,V,repos){
  if(!U||perdu)return;
  const asp=vw/vh,L=asp<1?DRm:DR,intro=clamp((t-.15)/1.5),pousse=1-Math.pow(1-intro,3);
  for(let i=0;i<N;i++){
    const d=L[i];if(!d){buf.set([-9,-9,0,.001],i*4);continue}
    const x=d[0]*asp,respire=1+.09*Math.sin(t*.55+i*1.9);
    let pres=0;if(souris.on&&repos){const dx=x-souris.x/vh;pres=Math.exp(-dx*dx*60)*.09*clamp(1-(souris.y/vh-.2)*1.6)}
    const l=F+(d[1]*respire*(repos?pousse:1)+pres)*(1+Math.abs(V)*.25);
    buf.set([x,l,d[2],d[3]],i*4);
  }
  // une goutte se détache de temps en temps
  let b=[0,0,0];
  if(repos&&intro===1){
    if(!gouttiere&&t>prochaine){const i=Math.floor(Math.random()*L.length);gouttiere={i,x:L[i][0]*asp,y:buf[i*4+1],v:0,r:L[i][3]*.72}}
    if(gouttiere){gouttiere.v+=dt*(gouttiere.y<buf[gouttiere.i*4+1]+.05?.25:1.7);gouttiere.y+=gouttiere.v*dt;b=[gouttiere.x,gouttiere.y,gouttiere.r];if(gouttiere.y>1.15){gouttiere=null;prochaine=t+2+Math.random()*3}}
  }else gouttiere=null;
  suivi.x+=(souris.x/vh-suivi.x)*(1-Math.exp(-dt*9));suivi.y+=(souris.y/vh-suivi.y)*(1-Math.exp(-dt*9));
  const cr=souris.on&&repos?.036*clamp(1.25-(suivi.y-F)*2.6):0;souris.r+=(cr-souris.r)*(1-Math.exp(-dt*6));
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,t);gl.uniform1f(U.F,F);gl.uniform1f(U.H,H);gl.uniform1f(U.V,V);
  gl.uniform4fv(U.D,buf);gl.uniform3f(U.P,suivi.x,suivi.y,souris.r);gl.uniform3fv(U.B,b);
  gl.drawArrays(gl.TRIANGLES,0,3);
}

// si l'appareil peine, on baisse la résolution du chocolat, jamais la fluidité
let nF=0,tF=0,prec=0;
function fluide(now){const d=now-prec;prec=now;if(d>200)return;tF+=d;if(++nF<45)return;const m=tF/nF;nF=tF=0;
  if(m>25&&echelle>.45){echelle*=.78;cv.width=Math.round(vw*echelle);cv.height=Math.round(vh*echelle);gl.viewport(0,0,cv.width,cv.height)}}

let s=null,avantS=0,vs=0,t0=0,actif=-9,vide=false,pY=0,vY=0;
function image(now){
  requestAnimationFrame(image);
  const t=now/1000,dt=Math.min(.05,t-t0||.016);t0=t;
  const Y=scrollY,but=clamp((Y-scene.offsetTop)/vh,0,FIN+1.2);
  if(s===null){s=but;avantS=s;pY=Y}
  s+=(but-s)*(calme?1:1-Math.exp(-dt*8));if(Math.abs(but-s)<.0004)s=but;
  vs+=((s-avantS)/dt-vs)*.2;avantS=s;vY+=((Y-pY)/dt/vh-vY)*.15;const dY=Y-pY;pY=Y;
  if(Math.abs(dY)>2)document.querySelector('.barre').classList.toggle('cache',dY>0&&Y>scene.offsetTop+scene.offsetHeight-vh*.5);

  if(Y<scene.offsetTop+scene.offsetHeight){
    // transition en cours : front (bas du chocolat), traîne (haut), limite (milieu, caché sous le chocolat)
    let k=0;while(k<G.length-1&&s>=debut(k+1))k++;
    const u=clamp((s-debut(k))/duree(k));let F,H;
    if(k===0){F=mix(REST,1.45,ease(clamp(u/.62)));H=mix(-.4,1.5,ease(clamp((u-.36)/.64)))}
    else{F=mix(-.5,1.62,u);H=F-.62}
    const lim=calme?(u>.5?1:0):U?clamp((F+H)/2):clamp(u*1.2-.1);
    if(k===0&&u<.02)F=REST*(1-Math.pow(1-clamp((t-.05)/.9),3))+u*0;
    hero.style.visibility=k===0&&lim<1?'visible':'hidden';
    G.forEach((g,i)=>{const on=i===k?lim>0:i===k-1&&lim<1;g.el.style.visibility=on?'visible':'hidden';
      if(on){g.el.style.clipPath=i===k&&lim<1?`inset(0 0 ${((1-lim)*100).toFixed(2)}% 0)`:'none';
        const z=i===k?clamp(u):1+clamp((s-debut(k))/duree(k));
        if(!calme){g.img.style.transform=`scale(${(1.14-.07*z).toFixed(4)})`;g.nom.style.transform=`translateY(${((1-z)*-6).toFixed(2)}vh)`;g.nom.style.fontVariationSettings=`'SOFT' ${Math.round(z*50)},'WONK' 0`}}});
    const cur=lim>.5?k:k-1;
    colle.classList.toggle('parti',scrollY>vh*.12);
    if(cur!==actif){actif=cur;colle.classList.toggle('voit',cur>=0);pts.forEach((b,i)=>b.setAttribute('aria-current',i===cur))}
    for(let i=0;i<=k+2&&(s>.02||i<1);i++)charger(i);
    if(U){const dehors=F<-.45||H>1.1;if(!dehors){fluide(now);liquide(t,dt,F,H,clamp(vs,-2,2),k===0&&u<.12);vide=false}else if(!vide){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);vide=true}}
    // logo géant et coffret
    if(k===0&&u<.7&&!calme){
      const nx=souris.on?souris.x/vw-.5:0,ny=souris.on?souris.y/vh-.5:0;souris.nx+=(nx-souris.nx)*.06;souris.ny+=(ny-souris.ny)*.06;
      boite.style.transform=`rotateY(${(souris.nx*26).toFixed(2)}deg) rotateX(${(-souris.ny*22).toFixed(2)}deg) rotate(${(9+Math.sin(t*.7)*1.6-u*14).toFixed(2)}deg) translateY(${(Math.sin(t*.9)*1.4-u*30).toFixed(2)}%)`;
      mot.forEach((m,i)=>{const c=(i+.5)/mot.length-.5,pr=souris.on&&souris.y>vh*.45?Math.exp(-Math.pow((souris.x/vw-.5)-c,2)*38)*.16:0;
        m.s+=(pr+u*m.r*.9+.012*Math.sin(t*1.1+i*1.4)-m.s)*.09;m.el.style.transform=`scaleY(${(1+m.s).toFixed(4)}) translateY(${(u*m.r*9).toFixed(2)}%)`});
    }
  }
  // titres : fins puis ronds et gras en remontant
  for(const h of titres){const r=h.el.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)continue;
    const p=clamp((innerHeight-r.top)/(innerHeight*.62));if(Math.abs(p-h.p)<.002)continue;h.p=p;
    h.L.forEach((c,i)=>{const q=ease(clamp(p*1.7-i/h.L.length*.7));c.style.fontWeight=Math.round(mix(120,900,q));c.style.fontVariationSettings=`'SOFT' ${Math.round(q*100)},'WONK' 0`;c.style.transform=`scaleY(${(1+Math.sin(q*Math.PI)*.35).toFixed(3)})`})}
  // coulures
  for(const c of coul){const r=c.s.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;
    const a=calme?.8:clamp((innerHeight-r.top)/(innerHeight*.95))*1.05+clamp(Math.abs(vY)*.05,0,.16);const n=c.amp<0?a:c.amp+(a-c.amp)*.12;if(Math.abs(n-c.amp)>.001){c.amp=n;dessiner(c,n)}}
  // carrousel
  if(cibleX!==null){const x=rail.scrollLeft,n=x+(cibleX-x)*(1-Math.exp(-dt*8));rail.scrollLeft=Math.abs(cibleX-x)<1.2?cibleX:n+(cibleX>x?.5:-.5);if(Math.abs(cibleX-x)<1.2)cibleX=null}
  const x=rail.scrollLeft,v=x-dernierX;dernierX=x;vit+=(clamp(v*.16,-7,7)-vit)*.14;
  const rr=rail.getBoundingClientRect();
  if(rr.top<innerHeight+400&&rr.bottom>0){
    const m=Math.max(1,maxX());$('fil').style.setProperty('--a',clamp(rail.clientWidth/rail.scrollWidth+(1-rail.clientWidth/rail.scrollWidth)*x/m));
    if(!calme){rail.style.setProperty('--v',(-vit).toFixed(3));for(const c of cartes)c.style.setProperty('--p',clamp((c.offsetLeft+c.offsetWidth/2-x-vw/2)/vw,-1,1).toFixed(3))}
    const i=x>=m-4?null:Math.round(x/pas()),f=choix||(i===null&&m>4)?choix||FAM[FAM.length-1]:cartes[clamp(i||0,0,cartes.length-1)].dataset.fam;
    if($('filtres').dataset.f!==f){$('filtres').dataset.f=f;for(const b of $('filtres').children)b.setAttribute('aria-current',b.dataset.f===f)}
  }
}
for(const b of $('etapes').querySelectorAll('b')){b.style.setProperty('--s',1)}
requestAnimationFrame(image);
}
