{
const $=i=>document.getElementById(i),au=$('au'),FIN=75; // secondes de fin douce, comme dans son.js
const BRUITS=[
 ['chut','Chhh, chhh','<path d="M8 10h12a4 4 0 1 0-4-4M4 16h20a4.5 4.5 0 1 1-4.5 4.5M8 22h6"/>'],
 ['coeur','Battement de cœur','<path d="M16 26C6 19 4 14 6 10s7-4 10 1c3-5 8-5 10-1s0 9-10 16Z"/>'],
 ['ventre','Dans le ventre','<circle cx="16" cy="16" r="12"/><circle cx="17" cy="12" r="3.5"/><path d="M13 17c-3 4 1 7 5 6s5-4 3-6"/>'],
 ['pluie','Pluie','<path d="M9 17a5 5 0 0 1 0-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 1 9M10 22l-1 4M16 21l-1 4M22 22l-1 4"/>'],
 ['vagues','Vagues','<path d="M3 12c4-5 7-5 9 0s5 5 8 0 6-4 9 0M3 21c4-5 7-5 9 0s5 5 8 0 6-4 9 0"/>'],
 ['ruisseau','Ruisseau','<path d="M6 5c6 4-3 7 3 11s-3 7 3 11M16 5c6 4-3 7 3 11s-3 7 3 11M26 5c4 4-3 7 1 11s-2 7 1 11"/>'],
 ['feu','Feu de cheminée','<path d="M16 4c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 3-9 3 1 4 3 4 5 2-3 2-7 1-11Z"/>'],
 ['grillons','Nuit d’été','<path d="M21 18a10 10 0 1 1-8-13 8 8 0 0 0 8 13ZM24 5v4M22 7h4M27 13v2"/>'],
 ['ronron','Ronron du chat','<path d="M7 14V5l5 4h8l5-4v9a9 9 0 1 1-18 0ZM12 15v1M20 15v1M14 20q2 2 4 0"/>'],
 ['seche','Sèche-cheveux','<path d="M5 6h13a6 6 0 0 1 0 12H5ZM11 18l2 9h5l-1-9M27 9h2M27 12h3M27 15h2"/>'],
 ['ventilateur','Ventilateur','<circle cx="16" cy="13" r="10"/><path d="M16 13c-4-3-3-7 0-7s2 5 0 7c4-2 7 1 5 4s-5-1-5-4c0 5-4 6-6 3s2-5 6-3M16 23v5M11 28h10"/>'],
 ['train','Train de nuit','<path d="M8 6h16v15H8ZM8 14h16M12 21l-4 6M20 21l4 6M13 18h0M19 18h0"/>'],
 ['doux','Souffle doux','<path d="M5 9h22M8 14h16M5 19h22M11 24h10"/>']];
const note='<path d="M12 23V8l12-3v15"/><circle cx="9" cy="23" r="3.5"/><circle cx="21" cy="20" r="3.5"/>';
const suite='<path d="M6 8h20M6 15h20M6 22h9M20 20v8l7-4Z"/>',air=([i,n])=>[i,n,note];
const BERCEUSES=[['suite1','Toutes les berceuses à la suite',suite],...[['dodo','Dodo, l’enfant do'],['colas','Fais dodo, Colas'],['brahms','Berceuse de Brahms'],['fontaine','À la claire fontaine'],['etoile','Ah ! vous dirai-je, maman'],['lune','Au clair de la lune']].map(air)];
const COMPTINES=[['suite2','Toutes les comptines à la suite',suite],...[['jacques','Frère Jacques'],['ainsi','Ainsi font, font, font'],['souris','Une souris verte'],['pont','Sur le pont d’Avignon'],['bergere','Il pleut, bergère']].map(air)];
const TOUS=[...BRUITS,...BERCEUSES,...COMPTINES],MIN=[10,20,30,60];
const S={son:'chut',min:30,beige:70}; // les réveils notés dans l'ancienne version (rv) restent enregistrés, sans être affichés
try{Object.assign(S,JSON.parse(localStorage.getItem('hdodo'))||{})}catch(e){}
let VOIX=[]; // [{id,nom,duree}], le son lui-même reste dans IndexedDB
const estVoix=()=>S.son.startsWith('voix:');
if(typeof S.son!=='string'||(!estVoix()&&!TOUS.some(s=>s[0]===S.son)))S.son='chut';if(!MIN.includes(S.min))S.min=30;
const garder=()=>{try{localStorage.setItem('hdodo',JSON.stringify(S))}catch(e){}};
const nom=()=>estVoix()?VOIX.find(v=>'voix:'+v.id===S.son)?.nom||'Ma voix':TOUS.find(s=>s[0]===S.son)[1];

// --- lecteur : repos | attente | boucle | fin
let mode='repos',arret=0,pret=null,w=null,mot='',essai=0;
function ouvrier(){if(w)w.terminate();w=new Worker('son.js');
 w.onmessage=e=>{const u=b=>URL.createObjectURL(new Blob([b],{type:'audio/wav'}));if(pret)for(const x of[pret.boucle,pret.fin])URL.revokeObjectURL(x);
  pret={nom:e.data.nom,boucle:u(e.data.boucle),fin:u(e.data.fin)};if(mode==='attente'&&pret.nom===S.son)boucle()};
 w.onerror=()=>{if(mode==='attente'){mode='repos';mot='Le son n’a pas pu se préparer. Recharge l’appli.';dessin()}}}
const fabrique=async()=>{ouvrier();const moi=w,n=S.son;if(!estVoix())return w.postMessage({nom:n});
 let v=null;try{v=await base('readonly',s=>s.get(+n.slice(5)))}catch(e){}
 if(w!==moi)return;if(v)w.postMessage({nom:n,boucle:v.son});else{S.son='chut';garder();if(mode==='attente')stop('Cet enregistrement n’est plus là.');fabrique();dessin()}};
function lancer(){if(prise)return;mot='';arret=Date.now()+S.min*6e4;if(pret?.nom===S.son)return boucle();mode='attente';silence();if(!w)fabrique();dessin()}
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
au.onended=()=>{if(mode==='fin')stop('Chut… bonne nuit.')};
// Un appel ou une autre appli a coupé le son
au.onpause=()=>{if(mode==='boucle'||(mode==='fin'&&!au.ended)){const k=essai;setTimeout(()=>{if(k===essai&&au.paused&&mode!=='repos'&&!au.ended)stop()},400)}};
if('mediaSession'in navigator)for(const[a,f]of[['play',()=>lancer()],['pause',()=>stop()],['stop',()=>stop()]])try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}

// --- affichage
$('bruits').innerHTML=BRUITS.map(carte).join('');$('berceuses').innerHTML=BERCEUSES.map(carte).join('');$('comptines').innerHTML=COMPTINES.map(carte).join('');
function carte([id,n,p]){return`<button data-son="${id}"${id.startsWith('suite')?' class="suite"':''}><svg viewBox="0 0 32 32" aria-hidden="true">${p}</svg>${n}</button>`}
$('min').innerHTML=MIN.map(m=>`<button data-min="${m}">${m} min</button>`).join('');
function dessin(){const on=mode!=='repos',r=Math.max(0,Math.ceil((arret-Date.now())/6e4));
 const t=mode==='attente'?'Le son se prépare…':mode==='fin'?'Le son s’éteint doucement…':on?`${nom()}, encore ${r} min`:mot||`${nom()}, ${S.min} min`;
 for(const i of['etat','vet'])if($(i).textContent!==t)$(i).textContent=t;
 document.body.classList.toggle('joue',on);$('jouer').setAttribute('aria-label',on?'Arrêter le son':'Lancer le son');$('ico').setAttribute('d',on?'M7 6h10v12H7z':'M8 5v14l11-7z');
 for(const b of document.querySelectorAll('[data-son]'))b.setAttribute('aria-pressed',b.dataset.son===S.son);
 for(const b of document.querySelectorAll('[data-min]'))b.setAttribute('aria-pressed',+b.dataset.min===S.min)}
$('jouer').onclick=()=>mode==='repos'?lancer():stop();
document.addEventListener('click',e=>{const s=e.target.closest('[data-son]'),m=e.target.closest('[data-min]');
 if(s&&prise)return;
 if(s){$('essai')?.pause();const change=S.son!==s.dataset.son;if(!change&&mode!=='repos')return;S.son=s.dataset.son;garder();if(change)fabrique();lancer()} // toucher un son le fait entendre tout de suite
 if(m){S.min=+m.dataset.min;garder();mot='';if(mode==='fin')lancer();else{arret=Date.now()+S.min*6e4;dessin()}}});
setInterval(pas,1000);

// --- ma voix
function base(m,f){return new Promise((ok,no)=>{const o=indexedDB.open('nuitdouce',1);o.onupgradeneeded=()=>o.result.createObjectStore('voix',{keyPath:'id'});o.onerror=()=>no(o.error);
 o.onsuccess=()=>{const t=o.result.transaction('voix',m),r=f(t.objectStore('voix'));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=t.onabort=()=>{o.result.close();no(t.error)}}})}
const MAX=300,mmss=s=>(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,'0');
const MIC='<path d="M12 8a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0ZM7 15a9 9 0 0 0 18 0M16 24v4M11 28h10"/>';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
function mesVoix(){$('mesvoix').replaceChildren(...VOIX.map(v=>{
 const b=el('button');b.dataset.son='voix:'+v.id;b.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true">${MIC}</svg>`;b.append(el('span',{},v.nom,el('small',{textContent:mmss(v.duree)})));
 const x=el('button',{className:'sup',textContent:'Supprimer'});x.setAttribute('aria-label','Supprimer '+v.nom);
 x.onclick=async()=>{if(!x.dataset.ok){x.dataset.ok=1;x.textContent='Sûr ?';x.setAttribute('aria-label','Confirmer la suppression de '+v.nom);setTimeout(()=>{if(x.isConnected)mesVoix()},4000);return}
  try{await base('readwrite',s=>s.delete(v.id))}catch(e){return}VOIX=VOIX.filter(y=>y!==v);
  if(S.son==='voix:'+v.id){if(mode!=='repos')stop();S.son='chut';garder();fabrique()}mesVoix();dessin()};
 return el('div',{className:'sons vx'},b,x)}));dessin()}
let prise=null; // enregistrement en cours
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const BLOQUE='Le micro est bloqué. '+(IOS?'Ferme complètement l’appli et rouvre-la, puis touche «\u00a0Autoriser\u00a0». Si rien ne s’affiche\u00a0: Réglages de l’iPhone, Apps, Safari, Microphone, puis Autoriser.':'Appuie longtemps sur l’icône de l’appli, puis Infos, Autorisations, Micro, Autoriser. Fais de même pour Chrome, puis réessaie.');
function micro(msg='',aide=false){$('micro').innerHTML='<button class="large" id="enr">Enregistrer ma voix</button><p class="petit" id="mm"></p><label class="imp" for="fic">Importer un enregistrement</label><input type="file" id="fic" accept="audio/*,video/*,.m4a,.mp3,.wav,.aac"><details id="aide"><summary>Le micro ne marche pas\u00a0? Utilise le Dictaphone</summary><ol><li>Ouvre l’appli <b>Dictaphone</b> du téléphone et enregistre ta chanson.</li><li>Touche l’enregistrement, puis <b>…</b> ou Partager, puis <b>Enregistrer dans Fichiers</b>.</li><li>Reviens ici, touche <b>Importer un enregistrement</b>, puis <b>Choisir le fichier</b>.</li></ol></details>';
 $('fic').onchange=()=>{const f=$('fic').files[0];if(f)importer(f)};if(aide)$('aide').open=true;
 $('mm').textContent=msg||(VOIX.length?'':'Chante une fois, l’appli rejoue ta voix en boucle. Elle reste dans ton téléphone.');$('enr').onclick=enregistrer}
async function lire(blob){
 const brut=await blob.arrayBuffer(),dec=(c,b)=>new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);p?.then?.(ok,no)}),C=window.OfflineAudioContext||window.webkitOfflineAudioContext;let d;
 try{d=await dec(new C(1,1,22050),brut.slice(0))}catch(e){const c=new(window.AudioContext||window.webkitAudioContext)();try{d=await dec(c,brut)}finally{c.close().catch(()=>{})}}
 const q=d.sampleRate/22050,n=Math.min(Math.floor(d.length/q),MAX*22050),x=new Float32Array(n);
 for(let c=0;c<d.numberOfChannels;c++){const y=d.getChannelData(c);for(let i=0;i<n;i++){const t=i*q,k=t|0,f=t-k;x[i]+=(y[k]*(1-f)+(y[k+1]||0)*f)/d.numberOfChannels}}
 return new Promise((ok,no)=>{const k=new Worker('son.js');k.onmessage=e=>{k.terminate();ok(e.data.boucle)};k.onerror=e=>{k.terminate();no(e)};k.postMessage({brut:x},[x.buffer])})}
async function importer(f){essaiMicro++;prise=null;if(mode!=='repos')stop();if(f.size>3e8)return micro('Ce fichier est trop gros. Choisis un enregistrement de moins de 5 minutes.');
 $('micro').innerHTML='<p>Je prépare ta voix…</p>';
 try{const son=await lire(f);if(!son)return micro('Je n’ai rien entendu dans ce fichier.');verifier(son,f.name.replace(/\.[^.]+$/,''))}
 catch(e){micro('Ce fichier n’a pas pu être lu. Choisis un enregistrement du Dictaphone, en m4a, mp3 ou wav.',true)}}
let essaiMicro=0;
async function enregistrer(){const moi=++essaiMicro;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return micro('Ce navigateur ne permet pas d’enregistrer. Essaie avec Safari sur iPhone ou Chrome sur Android.');
 if(mode!=='repos')stop();prise={};$('enr').disabled=true;$('mm').textContent='Autorise le micro si le téléphone le demande.';
 let flux;
 // Sur iPhone, la demande reste parfois sans réponse : on propose une autre voie sans l'interrompre
 const lent=setTimeout(()=>{if(moi!==essaiMicro||!$('enr'))return;prise=null;$('enr').disabled=false;$('mm').textContent='Le téléphone ne répond pas. Ferme l’appli complètement et rouvre-la, ou utilise le Dictaphone ci-dessous.';$('aide').open=true},9000);
 const refus=e=>e.name==='NotAllowedError'||e.name==='SecurityError',demander=a=>navigator.mediaDevices.getUserMedia({audio:a});
 try{try{flux=await demander({echoCancellation:false,noiseSuppression:false,autoGainControl:true})}catch(e){if(refus(e))throw e;flux=await demander(true)}}
 catch(e){clearTimeout(lent);if(moi!==essaiMicro)return;prise=null;return micro((refus(e)?BLOQUE:e.name==='NotFoundError'?'Aucun micro trouvé.':'Le micro n’est pas disponible. Termine tout appel en cours, ferme les autres applis, puis réessaie.')+' (code\u00a0: '+e.name+')',true)}
 clearTimeout(lent);if(moi!==essaiMicro)return flux.getTracks().forEach(t=>t.stop());
 let r;try{r=new MediaRecorder(flux)}catch(e){flux.getTracks().forEach(t=>t.stop());prise=null;return micro('L’enregistrement n’a pas pu démarrer.')}
 const bouts=[],t0=Date.now();prise={};let jeter=false,veilleur=null;
 navigator.wakeLock?.request('screen').then(v=>{if(prise)veilleur=v;else v.release()}).catch(()=>{});
 $('micro').innerHTML='<div class="pan"><p class="rec"><i></i>Je t’écoute</p><div class="chrono" id="chr">0:00</div><div class="niv"><i id="niv"></i></div><p class="petit" id="ent"></p><button class="large" id="arr">Terminer</button><button class="lien" id="ann">Annuler</button></div>';
 const fin=()=>{if(r.state!=='inactive')r.stop()};$('arr').onclick=fin;$('ann').onclick=()=>{jeter=true;fin()};$('arr').focus();
 // La barre bouge quand le micro entend ; sinon l'appli prévient tout de suite
 const piste=flux.getAudioTracks()[0];let ctx=null,an=null,entendu=0;const tp=new Float32Array(1024);
 try{ctx=new(window.AudioContext||window.webkitAudioContext)();an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(flux).connect(an);ctx.resume().catch(()=>{})}catch(e){an=null}
 const h=setInterval(()=>{const s=(Date.now()-t0)/1e3;
  if(an&&ctx.state==='running'&&$('niv')){an.getFloatTimeDomainData(tp);let m=0;for(const v of tp)m=Math.max(m,Math.abs(v));if(m>.004)entendu=Date.now();$('niv').style.width=Math.min(100,Math.sqrt(m)*130)+'%'}
  if($('ent')){const t=piste.muted?'Le téléphone a coupé le micro. Termine tout appel en cours et vérifie que le micro est autorisé.':an&&ctx.state==='running'&&Date.now()-(entendu||t0)>4000?'Je n’entends rien. Rapproche-toi du micro, en bas du téléphone.':'';if($('ent').textContent!==t)$('ent').textContent=t}
if($('chr'))$('chr').textContent=mmss(s);if(s>=MAX)fin()},150);
 r.ondataavailable=e=>{if(e.data.size)bouts.push(e.data)};
 r.onstop=async()=>{clearInterval(h);ctx?.close().catch(()=>{});flux.getTracks().forEach(t=>t.stop());veilleur?.release().catch(()=>{});prise=null;
  if(jeter)return micro();$('micro').innerHTML='<p>Je prépare ta voix…</p>';
  try{const son=await lire(new Blob(bouts,{type:r.mimeType}));
   if(!son)return micro('Je n’ai rien entendu. Vérifie que la barre orange bouge quand tu chantes, ou utilise le Dictaphone.',true);verifier(son)}
  catch(e){micro('Cet enregistrement n’a pas pu être lu. Réessaie, ou utilise le Dictaphone.',true)}};
 r.start()}
function verifier(son,titre=''){const u=URL.createObjectURL(new Blob([son],{type:'audio/wav'})),n=VOIX.length+1;
 $('micro').innerHTML='<form class="pan" id="gf"><p><b>Écoute, puis garde ou recommence.</b></p><audio controls id="essai"></audio><label for="gn">Nom de la chanson</label><input id="gn" maxlength="40" autocomplete="off"><button class="large">Garder</button><button type="button" class="lien" id="re">Effacer et recommencer</button><p class="petit" id="gm"></p></form>';
 $('essai').src=u;$('gn').value=(titre||'Ma voix '+n).slice(0,40);$('essai').onplay=()=>{if(mode!=='repos')stop()};
 const fini=m=>{$('essai').pause();URL.revokeObjectURL(u);micro(m)};
 $('re').onclick=()=>{fini();if(!titre)enregistrer()};
 $('gf').onsubmit=async e=>{e.preventDefault();const v={id:Date.now(),nom:$('gn').value.trim()||'Ma voix '+n,duree:(son.byteLength-44)/44100-2,son};
  try{await base('readwrite',s=>s.put(v))}catch(e){return $('gm').textContent='Pas assez de place dans le téléphone pour garder cet enregistrement.'}
  navigator.storage?.persist?.().catch(()=>{});VOIX.push({id:v.id,nom:v.nom,duree:v.duree});fini('Gardé. Touche son nom pour lancer ta voix en boucle.');mesVoix()}}
async function chargerVoix(){const L=[];try{await base('readonly',s=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){const{id,nom,duree}=c.value;L.push({id,nom,duree});c.continue()}};return r})}catch(e){}VOIX=L;mesVoix();micro()}

// --- veilleuse
let verrou=null,cache=0;
const eveil=async()=>{try{const v=await navigator.wakeLock.request('screen');if($('veille').hidden)v.release();else verrou=v}catch(e){}};
const lueur=()=>$('lueur').style.opacity=(S.beige/100)**1.2;
const montrer=()=>{$('vcmd').classList.remove('off');clearTimeout(cache);cache=setTimeout(()=>$('vcmd').classList.add('off'),6000)};
$('lum').value=S.beige;lueur();
$('lum').oninput=()=>{S.beige=+$('lum').value;lueur();garder();montrer()};
function eteindre(){$('veille').hidden=true;document.body.style.overflow='';clearTimeout(cache);verrou?.release().catch(()=>{});verrou=null;$('vl').focus()}
$('vl').onclick=()=>{$('veille').hidden=false;document.body.style.overflow='hidden';montrer();eveil();$('vx').focus()};
$('vx').onclick=eteindre;
$('veille').onclick=e=>{if(e.target.closest('#vcmd'))return montrer();if($('vcmd').classList.contains('off'))montrer();else{clearTimeout(cache);$('vcmd').classList.add('off')}};
document.addEventListener('keydown',e=>{if($('veille').hidden)return;if(e.key==='Escape')eteindre();else{montrer();if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('vx')?$('lum'):$('vx')).focus()}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!$('veille').hidden)eveil();pas()});

dessin();micro();fabrique();chargerVoix();
if('serviceWorker'in navigator&&location.protocol==='https:'&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
