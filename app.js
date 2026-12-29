{
const $=i=>document.getElementById(i),au=$('au'),FIN=75; // secondes de fin douce, comme dans son.js
const BRUITS=[
 ['chut','Chhh, chhh','<path d="M8 10h12a4 4 0 1 0-4-4M4 16h20a4.5 4.5 0 1 1-4.5 4.5M8 22h6"/>'],
 ['coeur','Battement de cœur','<path d="M16 26C6 19 4 14 6 10s7-4 10 1c3-5 8-5 10-1s0 9-10 16Z"/>'],
 ['ventre','Dans le ventre','<circle cx="16" cy="16" r="12"/><circle cx="17" cy="12" r="3.5"/><path d="M13 17c-3 4 1 7 5 6s5-4 3-6"/>'],
 ['pluie','Pluie','<path d="M9 17a5 5 0 0 1 0-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 1 9M10 22l-1 4M16 21l-1 4M22 22l-1 4"/>'],
 ['vagues','Vagues','<path d="M3 12c4-5 7-5 9 0s5 5 8 0 6-4 9 0M3 21c4-5 7-5 9 0s5 5 8 0 6-4 9 0"/>'],
 ['doux','Souffle doux','<path d="M5 9h22M8 14h16M5 19h22M11 24h10"/>']];
const note='<path d="M12 23V8l12-3v15"/><circle cx="9" cy="23" r="3.5"/><circle cx="21" cy="20" r="3.5"/>';
const AIRS=[['etoile','Ah ! vous dirai-je, maman',note],['lune','Au clair de la lune',note],['jacques','Frère Jacques',note],['brahms','Berceuse de Brahms',note]];
const TOUS=[...BRUITS,...AIRS],MIN=[10,20,30,60];
const RITUEL=['Baisser les lumières et éteindre les écrans','Bain tiède ou petite toilette','Couche propre et turbulette','Tétée ou biberon, au calme','Un câlin et la berceuse','La poser sur le dos, somnolente mais encore éveillée'];

const jour=()=>{const d=new Date(Date.now()-5*36e5);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}; // la nuit appartient à la veille jusqu'à 5 h
const S={son:'chut',min:30,lum:35,jour:'',fait:[],age:'',ev:null,rv:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('hdodo'))||{})}catch(e){}
if(!TOUS.some(s=>s[0]===S.son))S.son='chut';if(!MIN.includes(S.min))S.min=30;if(!Array.isArray(S.fait))S.fait=[];if(!Array.isArray(S.rv))S.rv=[];
const garder=()=>{try{localStorage.setItem('hdodo',JSON.stringify(S))}catch(e){}};
const nom=()=>TOUS.find(s=>s[0]===S.son)[1];

// --- lecteur : repos | attente | boucle | fin
let mode='repos',arret=0,pret=null,w=null,mot='',essai=0;
function ouvrier(){if(w)w.terminate();w=new Worker('son.js');
 w.onmessage=e=>{const u=b=>URL.createObjectURL(new Blob([b],{type:'audio/wav'}));if(pret)for(const x of[pret.boucle,pret.fin])URL.revokeObjectURL(x);
  pret={nom:e.data.nom,boucle:u(e.data.boucle),fin:u(e.data.fin)};if(mode==='attente'&&pret.nom===S.son)boucle()};
 w.onerror=()=>{if(mode==='attente'){mode='repos';mot='Le son n’a pas pu se préparer. Recharge l’appli.';dessin()}}}
const fabrique=()=>{ouvrier();w.postMessage(S.son)};
function lancer(){mot='';arret=Date.now()+S.min*6e4;if(pret?.nom===S.son)return boucle();mode='attente';silence();if(!w)fabrique();dessin()}
// Pendant la préparation, un silence garde l'autorisation de jouer donnée par le doigt (iPhone)
function silence(){au.loop=true;au.src=muet;au.play().catch(()=>{})}
const muet=(()=>{const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt());t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
function jouer(src,loop,m){mode=m;const k=++essai;au.loop=loop;au.src=src;
 au.play().then(()=>{if('mediaSession'in navigator&&window.MediaMetadata){navigator.mediaSession.metadata=new MediaMetadata({title:nom(),artist:'Nuit Douce',artwork:[{src:new URL('icones/512.png',location.href).href,sizes:'512x512',type:'image/png'}]})}})
 .catch(()=>{if(k===essai&&mode!=='repos'){stop('Touche encore le bouton pour lancer le son.')}});dessin()}
const boucle=()=>jouer(pret.boucle,true,'boucle');
function stop(m=''){mode='repos';essai++;au.pause();mot=m;dessin()}
function pas(){if(mode==='boucle'&&Date.now()>=arret-FIN*1e3)jouer(pret.fin,false,'fin');dessin()}
au.ontimeupdate=()=>{if(mode==='boucle')pas()};
au.onended=()=>{if(mode==='fin')stop('Chut… elle dort peut-être.')};
// Un appel ou une autre appli a coupé le son
au.onpause=()=>{if(mode==='boucle'||(mode==='fin'&&!au.ended)){const k=essai;setTimeout(()=>{if(k===essai&&au.paused&&mode!=='repos'&&!au.ended)stop()},400)}};
if('mediaSession'in navigator)for(const[a,f]of[['play',()=>lancer()],['pause',()=>stop()],['stop',()=>stop()]])try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}

// --- affichage
$('bruits').innerHTML=BRUITS.map(carte).join('');$('airs').innerHTML=AIRS.map(carte).join('');
function carte([id,n,p]){return`<button data-son="${id}"><svg viewBox="0 0 32 32" aria-hidden="true">${p}</svg>${n}</button>`}
$('min').innerHTML=MIN.map(m=>`<button data-min="${m}">${m} min</button>`).join('');
function dessin(){const on=mode!=='repos',r=Math.max(0,Math.ceil((arret-Date.now())/6e4));
 const t=mode==='attente'?'Le son se prépare…':mode==='fin'?'Le son s’éteint doucement…':on?`${nom()}, encore ${r} min`:mot||`${nom()}, ${S.min} min`;
 for(const i of['etat','vet'])if($(i).textContent!==t)$(i).textContent=t;
 document.body.classList.toggle('joue',on);$('jouer').setAttribute('aria-label',on?'Arrêter le son':'Lancer le son');$('ico').setAttribute('d',on?'M7 6h10v12H7z':'M8 5v14l11-7z');
 for(const b of document.querySelectorAll('[data-son]'))b.setAttribute('aria-pressed',b.dataset.son===S.son);
 for(const b of document.querySelectorAll('[data-min]'))b.setAttribute('aria-pressed',+b.dataset.min===S.min)}
$('jouer').onclick=()=>mode==='repos'?lancer():stop();
document.addEventListener('click',e=>{const s=e.target.closest('[data-son]'),m=e.target.closest('[data-min]');
 if(s){const change=S.son!==s.dataset.son;if(!change&&mode!=='repos')return;S.son=s.dataset.son;garder();if(change)fabrique();lancer()} // toucher un son le fait entendre tout de suite
 if(m){S.min=+m.dataset.min;garder();mot='';if(mode==='fin')lancer();else{arret=Date.now()+S.min*6e4;dessin()}}});
setInterval(pas,1000);

// --- rituel, remis à zéro chaque soir
function rituel(){if(S.jour!==jour()){S.jour=jour();S.fait=[]}
 $('rituel').innerHTML=RITUEL.map((t,i)=>`<li><label><input type="checkbox" id="r${i}" ${S.fait.includes(i)?'checked':''}><span>${t}</span></label></li>`).join('')}
$('rituel').onchange=e=>{if(S.jour!==jour()){const i=+e.target.id.slice(1),c=e.target.checked;rituel();$('r'+i).checked=c}S.fait=RITUEL.map((_,i)=>i).filter(i=>$('r'+i).checked);garder()};

// --- réveils : S.ev = début du réveil en cours, S.rv = [{d:début, m:minutes ou null, a:ce qui a aidé}]
const AIDES=['Toute seule','Le son','Une main posée','Les bras','Tétée ou biberon','La couche','La tétine'];
const hm=t=>{const d=new Date(t);return d.getHours()+' h '+String(d.getMinutes()).padStart(2,'0')};
const nuitDe=t=>{const d=new Date(t);if(d.getHours()<12)d.setDate(d.getDate()-1);d.setHours(18,0,0,0);return d.getTime()}; // une nuit va de midi à midi, dessinée de 18 h à 10 h
const duree=m=>m==null?'durée non notée':m<1?'moins d’1 min':m+' min';
let quoi=null; // réveil qui vient de finir, en attente de « ce qui a aidé »
function panneau(){const r=$('reveil');
 if(S.ev){r.innerHTML=`<div class="pan"><h2>Réveillée depuis ${hm(S.ev)}</h2><div class="chrono" id="chr"></div><button class="large" id="fini">Elle s’est rendormie</button>
  <ol><li><b>Attends et écoute.</b> Un bébé grogne et bouge aussi en dormant.</li><li><b>Reste dans le noir.</b> Relance le son, pose une main sur elle, parle tout bas.</li><li><b>Vérifie le simple.</b> Faim, couche, rot, trop chaud ou trop froid.</li><li><b>Prends-la dans les bras</b> si elle pleure toujours, puis repose-la sur le dos.</li></ol>
  <button class="lien" id="annul">Annuler, fausse alerte</button></div>`;
  $('fini').onclick=()=>{const m=Math.round((Date.now()-S.ev)/6e4);quoi={d:S.ev,m:m>180?null:m,a:''};S.rv.push(quoi);S.ev=null;garder();panneau();journal()};
  $('annul').onclick=()=>{S.ev=null;garder();panneau()};tic()}
 else if(quoi){r.innerHTML=`<div class="pan"><h2>Qu’est-ce qui l’a aidée ?</h2><div class="puces">${AIDES.map((x,i)=>`<button data-aide="${i}">${x}</button>`).join('')}</div><button class="lien" id="passe">Je ne sais pas, passer</button></div>`;
  for(const b of r.querySelectorAll('[data-aide]'))b.onclick=()=>{quoi.a=AIDES[b.dataset.aide];quoi=null;garder();panneau();journal()};
  $('passe').onclick=()=>{quoi=null;panneau()}}
 else{r.innerHTML='<button class="large" id="ev">Elle se réveille</button>';$('ev').onclick=()=>{S.ev=Date.now();garder();panneau()}}}
function tic(){const c=$('chr');if(c&&S.ev){const s=Math.max(0,Math.floor((Date.now()-S.ev)/1e3)),h=s/3600|0;c.textContent=(h?h+' h ':'')+(s/60%60|0)+' min '+String(s%60).padStart(2,'0')}}
setInterval(tic,1000);
function journal(){S.rv.sort((a,b)=>a.d-b.d);const J=$('journal');
 if(!S.rv.length){J.innerHTML='<p>Au prochain réveil, touche « Elle se réveille », puis « Elle s’est rendormie ». Tu verras ici ses heures de réveil, nuit après nuit, et ce qui l’aide le plus.</p>';return}
 const G=new Map();for(const x of S.rv){const n=nuitDe(x.d);G.has(n)?G.get(n).push(x):G.set(n,[x])}
 const N=[...G].slice(-7),R=N.flatMap(n=>n[1]),av=R.filter(x=>x.m!=null),moy=av.length?Math.round(av.reduce((s,x)=>s+x.m,0)/av.length):null;
 const T={};for(const x of R)if(x.a)T[x.a]=(T[x.a]||0)+1;const top=Object.entries(T).sort((a,b)=>b[1]-a[1])[0];
 const nb=(R.length/N.length).toFixed(1).replace('.0','').replace('.',','),[dn,der]=N.at(-1),nomN=n=>new Date(n).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'});
 J.innerHTML=`<div class="chif"><div><b>${nb}</b><span>réveil${R.length/N.length>=2?'s':''} par nuit notée</span></div><div><b>${moy==null?'–':moy<1?'< 1':moy} min</b><span>pour se rendormir</span></div><div><b>${top?top[1]+' fois':'–'}</b><span>${top?top[0]:'ce qui l’aide'}</span></div></div>
 <div class="nuits">${N.map(([n,L])=>`<div class="nl"><span>${nomN(n)}</span><div class="fr" role="img" aria-label="Réveils : ${L.map(x=>hm(x.d)).join(', ')}">${L.map(x=>{const p=(x.d-n)/576e3;return p<0||p>100?'':`<i style="left:${Math.min(p,98.5)}%;width:${Math.min((x.m||0)/9.6,100-p)}%"></i>`}).join('')}</div><b>${L.length}</b></div>`).join('')}</div><div class="heures" aria-hidden="true"><span>18 h</span><span>22 h</span><span>2 h</span><span>6 h</span><span>10 h</span></div>
 <ul aria-label="Dernière nuit notée">${der.map(x=>`<li><span><b>${hm(x.d)}</b>, ${duree(x.m)}${x.a&&AIDES.includes(x.a)?', '+x.a.toLowerCase():''}</span><button data-sup="${x.d}">Supprimer</button></li>`).join('')}</ul>`;
 for(const b of J.querySelectorAll('[data-sup]'))b.onclick=()=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Sûr ? Touche encore';return}S.rv=S.rv.filter(x=>x.d!==+b.dataset.sup);if(quoi&&!S.rv.includes(quoi)){quoi=null;panneau()}garder();journal()}}
$('aj').onclick=()=>{const f=$('ajf');f.hidden=!f.hidden;$('aj').setAttribute('aria-expanded',!f.hidden);if(!f.hidden&&!$('ajh').value)$('ajh').value='03:00'};
$('ajf').onsubmit=e=>{e.preventDefault();const[h,m]=$('ajh').value.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);if(d>Date.now())d.setDate(d.getDate()-1); // la dernière fois qu'il était cette heure-là
 let t=d.getTime();while(S.rv.some(x=>x.d===t))t++;S.rv.push({d:t,m:Math.min(240,Math.max(1,Math.round(+$('ajd').value))),a:''});garder();journal();$('ajf').hidden=true;$('aj').setAttribute('aria-expanded',false)};
$('cop').onclick=async()=>{const M=t=>$('copm').textContent=t;if(!S.rv.length)return M('Le journal est encore vide.');
 let n=0;const t='Réveils de nuit\n'+S.rv.map(x=>{const k=nuitDe(x.d),z=k!==n?`\nNuit du ${new Date(k).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}\n`:'';n=k;return z+`- ${hm(x.d)}, ${duree(x.m)}${x.a?', '+x.a.toLowerCase():''}`}).join('\n');
 try{await navigator.clipboard.writeText(t);M('Journal copié. Colle-le dans un message ou une note.')}catch(e){M('La copie a été refusée par le téléphone.')}};

// --- conseils selon l'âge
const AGES=[['0-3 mois',['<b>C’est normal.</b> Elle a besoin de manger la nuit. N’espace pas les repas sans l’avis du médecin.','<b>Montre-lui le jour et la nuit.</b> Lumière et voix le jour ; noir, calme et peu de mots la nuit.','<b>Fais au plus simple.</b> Repas, change si besoin, puis retour au lit sans jouer.']],
['4-6 mois',['<b>Son sommeil change.</b> Des réveils plus nombreux pendant quelques semaines sont fréquents à cet âge.','<b>Couche-la somnolente mais éveillée</b> quand c’est possible, pour qu’elle apprenne à s’endormir dans son lit.','<b>Garde le même décor.</b> Si elle s’endort avec un son ou dans les bras, elle peut les réclamer à chaque réveil. Retire cette aide petit à petit.']],
['7-12 mois',['<b>Elle peut avoir peur que tu partes.</b> Une présence courte et une voix calme suffisent souvent.','<b>Joue à te cacher et à revenir</b> dans la journée : elle apprend que tu reviens toujours.','<b>Les repas de nuit</b> deviennent souvent moins nécessaires. Parles-en au médecin avant de les arrêter.']],
['1 an et +',['<b>Garde un coucher régulier</b>, avec une sieste qui ne finit pas trop tard.','<b>Réponds toujours pareil</b> à chaque réveil : les mêmes mots, dans le noir, puis tu sors.','<b>Si elle ronfle souvent</b> ou si les réveils durent depuis des semaines, parles-en au médecin.']]];
function ages(){$('age').innerHTML=AGES.map(([n],i)=>`<button data-age="${i}" aria-pressed="${S.age===i}">${n}</button>`).join('');$('conseils').innerHTML=AGES[S.age]?AGES[S.age][1].map(x=>`<li>${x}</li>`).join(''):'';
 for(const b of document.querySelectorAll('[data-age]'))b.onclick=()=>{S.age=+b.dataset.age;garder();ages();document.querySelector(`[data-age="${S.age}"]`).focus()}}

// --- veilleuse
let verrou=null,cache=0;
const eveil=async()=>{try{const v=await navigator.wakeLock.request('screen');if($('veille').hidden)v.release();else verrou=v}catch(e){}};
const lueur=()=>$('lueur').style.opacity=(S.lum/100)**1.4;
const montrer=()=>{$('vcmd').classList.remove('off');clearTimeout(cache);cache=setTimeout(()=>$('vcmd').classList.add('off'),6000)};
$('lum').value=S.lum;lueur();
$('lum').oninput=()=>{S.lum=+$('lum').value;lueur();garder();montrer()};
function eteindre(){$('veille').hidden=true;document.body.style.overflow='';clearTimeout(cache);verrou?.release().catch(()=>{});verrou=null;$('vl').focus()}
$('vl').onclick=()=>{$('veille').hidden=false;document.body.style.overflow='hidden';montrer();eveil();$('vx').focus()};
$('vx').onclick=eteindre;
$('veille').onclick=e=>{if(e.target.closest('#vcmd'))return montrer();if($('vcmd').classList.contains('off'))montrer();else{clearTimeout(cache);$('vcmd').classList.add('off')}};
document.addEventListener('keydown',e=>{if($('veille').hidden)return;if(e.key==='Escape')eteindre();else{montrer();if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('vx')?$('lum'):$('vx')).focus()}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!$('veille').hidden)eveil();if(S.jour!==jour())rituel();tic();pas()});

rituel();dessin();panneau();journal();ages();fabrique();
if('serviceWorker'in navigator&&location.protocol==='https:'&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
