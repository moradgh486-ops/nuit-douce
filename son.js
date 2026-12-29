// Fabrique les sons de Nuit Douce dans le téléphone : aucun fichier à télécharger.
// Chaque son est une boucle sans raccord, livrée avec une fin qui s'éteint tout doucement.
const SR=22050,DUREE=96,FIN=75,TAU=2*Math.PI;
const tab=n=>new Float32Array(n);
function filtre(x,f,haut){const a=1-Math.exp(-TAU*f/SR),y=tab(x.length);let l=0;for(let i=0;i<x.length;i++){l+=a*(x[i]-l);y[i]=haut?x[i]-l:l}return y}
const bas=(x,f)=>filtre(x,f,false),haut=(x,f)=>filtre(x,f,true);
// Bruit filtré dont la fin se fond dans le début
function bruit(n,f){const X=SR*2,x=tab(n+X);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
 const y=f(x),z=y.slice(0,n);for(let i=0;i<X;i++){const t=i/X*Math.PI/2;z[i]=y[i]*Math.sin(t)+y[n+i]*Math.cos(t)}return norme(z,1)}
function norme(x,r){let s=0;for(const v of x)s+=v*v;const k=r/Math.sqrt(s/x.length||1);for(let i=0;i<x.length;i++)x[i]*=k;return x}
const rose=x=>{let a=0,b=0,c=0;const y=tab(x.length);for(let i=0;i<x.length;i++){const w=x[i];a=.99765*a+w*.099;b=.963*b+w*.2965;c=.57*c+w*1.0527;y[i]=a+b+c+w*.1848}return haut(y,60)};
const lisse=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Battements : graves, avec assez de médium pour s'entendre sur un haut-parleur de téléphone
function coeur(n,per){const y=tab(n),coup=(t0,f,g)=>{let ph=0;for(let i=0;i<SR*.32;i++){const t=i/SR;ph+=TAU*(f*(1+1.1*Math.exp(-t*28)))/SR;y[(t0+i)%n]+=g*Math.tanh(1.8*Math.sin(ph))*Math.exp(-t*15)*lisse(t/.012)}};
 for(let t=0;t<n;t+=per){coup(Math.round(t),82,1);coup(Math.round(t+.3*SR),104,.62)}return norme(bas(y,700),1)}

const DO=60,N={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
// Notes : nom, « , » ou « ' » pour l'octave, puis durée en temps
const AIRS={
 // Partitions : Wikipédia et apprendrelaflute.com, ramenées en do majeur
 dodo:{t:1.05,p:4,a:'E1 C1 E.5 E.5 C1 D.5 E.5 F.5 E.5 D.5 G.5 E.5 C.5 E1 C1 E.5 E.5 C1 D.5 E.5 F.5 E.5 D.5 G.5 C1 E1 C1 E.5 E.5 C1 D.5 E.5 F.5 E.5 D.5 G.5 E.5 C.5 E1 C1 E.5 E.5 C1 D.5 E.5 F.5 E.5 D.5 G.5 C3'},
 colas:{t:.56,p:3,a:'E2 D1 C2 C1 D1 C1 D1 E2 C1 E2 D1 C2 C1 D1 E1 D1 C2 G1 G1 E1 G1 G2 G1 G1 E1 G1 G2 E1 E1 F1 G1 D2 E1 E1 F1 G1 D3 E2 D1 C2 C1 D1 C1 D1 E2 C1 E2 D1 C2 C1 D1 E1 D1 C4'},
 fontaine:{t:.62,p:4,a:'C2 C1 E1 E1 D1 E1 C1 C2 C1 E1 E1 D1 E2 E2 E1 D1 C1 E1 G1 E1 G2 G1 E1 C1 E1 D2 C2 C1 E1 E1 D.5 C.5 E1 C1 E2 E1 D.5 C.5 E1 D1 C4'},
 pont:{t:.8,p:2,a:'C.5 C.5 C1 D.5 D.5 D1 E.5 F.5 G.5 C.5 B,.5 C.5 D.5 G,.5 C.5 C.5 C1 D.5 D.5 D1 E.5 F.5 G.5 C.5 D.5 B,.5 C1 C.5 C.5 C.5 C.5 D1 C1 C.5 C.5 C.5 C.5 D1 C1 C.5 C.5 C1 D.5 D.5 D1 E.5 F.5 G.5 C.5 B,.5 C.5 D.5 G,.5 C.5 C.5 C1 D.5 D.5 D1 E.5 F.5 G.5 C.5 D.5 B,.5 C2'},
 souris:{t:.92,p:2,a:'C.5 C.5 C.5 D.5 C1 G,1 C.5 C.5 C.5 D.5 C1 G,1 F.5 E.5 D.5 E.5 F.5 E.5 D1 F.5 E.5 D.5 E.5 F.5 E.5 D1 C.5 C.5 C.5 D.5 C1 G,1 C.5 C.5 C.5 D.5 C1 G,1 C.5 C.5 C.5 C.5 D1 C.5 C.5 D.5 C.5 D.5 G.5 C1 G1 C1 C.5 C.5 C.5 C.5 C.5 C.5 D1 C.5 C.5 C.5 C.5 C.5 C.5 D1 C.5 C.5 C.5 C.5 C.5 C.5 D1 C.5 C.5 C.5 C.5 D.5 G.5 C2'},
 ainsi:{t:.84,p:2,a:'E.5 E.5 C1 E1 G1 F.5 E.5 F.5 D.5 C.5 B,.5 C.5 G,.5 E.5 E.5 C1 E1 G1 F.5 E.5 F.5 D.5 C.5 B,.5 C1 E.5 E.5 C1 E1 D1 C.5 B,.5 A,.5 G,.5 A,.5 B,.5 C.5 G,.5 E.5 E.5 C1 E1 D1 C.5 B,.5 A,.5 G,.5 A,.5 B,.5 C1 E.5 E.5 C1 E1 G1 F.5 E.5 F.5 D.5 C.5 B,.5 C.5 G,.5 E.5 E.5 C1 E1 G1 F.5 E.5 F.5 D.5 C.5 B,.5 C2'},
 bergere:{t:.36,p:6,a:'E1 G2 E1 G2 E1 C3 G,3 C1 B,1 C1 D2 D1 E6 E1 D1 E1 F2 F1 G3 E3 G1 A1 G1 F2 E1 E3 D3 D1 E1 D1 F2 F1 E3 G3 F1 E1 D1 E2 C1 E3 D2 E1 G2 E1 G2 E1 F3 A3 G1 A1 G1 D2 E1 C5'},
 etoile:{t:.78,p:2,a:'C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C2 G1 G1 F1 F1 E1 E1 D2 G1 G1 F1 F1 E1 E1 D2 C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C4'},
 lune:{t:.68,p:4,a:'C1 C1 C1 D1 E2 D2 C1 E1 D1 D1 C4 C1 C1 C1 D1 E2 D2 C1 E1 D1 D1 C4 D1 D1 D1 D1 A,2 A,2 D1 C1 B,1 A,1 G,4 C1 C1 C1 D1 E2 D2 C1 E1 D1 D1 C4'},
 jacques:{t:.72,p:4,a:'C1 D1 E1 C1 C1 D1 E1 C1 E1 F1 G2 E1 F1 G2 G.5 A.5 G.5 F.5 E1 C1 G.5 A.5 G.5 F.5 E1 C1 C1 G,1 C2 C1 G,1 C4'},
 brahms:{t:.86,p:3,a:"E.5 E.5 G1.5 E.5 E1 G2 E.5 G.5 C'1 B1.5 A.5 A1 G1 D.5 E.5 F1 D1 D.5 E.5 F2 D.5 F.5 B.5 A.5 G1 B1 C'2 C.5 C.5 C'2 A.5 F.5 G2 E.5 C.5 F1 G1 A1 G2 C.5 C.5 C'2 A.5 F.5 G2 E.5 C.5 F1 E1 D1 C4"}};
const BERCEUSES=['dodo','colas','brahms','fontaine','etoile','lune'],COMPTINES=['jacques','ainsi','souris','pont','bergere'];
function lire(a){return a.trim().split(/\s+/).map(s=>{const[,n,o,d]=s.match(/^([A-G])([,']?)([\d.]+)$/);return{m:DO+N[n]+(o===','?-12:o?12:0),d:+d}})}
function boite(nom){const{t,a}=AIRS[nom],notes=lire(a),temps=notes.reduce((s,x)=>s+x.d,0)+2,n=Math.round(temps*t*SR),y=tab(n);
 const note=(i0,m,g)=>{const f=440*2**((m-69)/12);for(const[h,k,d]of[[1,1,1.5],[2,.22,2.6],[3.01,.1,5],[5.4,.035,11]]){if(f*h>9000)continue;const w=TAU*f*h/SR,L=SR*3.2;for(let i=0;i<L;i++){const s=i/SR;y[(i0+i)%n]+=g*k*Math.sin(w*i)*Math.exp(-s*d)*lisse(s/.006)*lisse((3.2-s)/.5)}}};
 let b=0;for(const x of notes){const i=Math.round(b*t*SR);note(i,x.m+12,1);if(x.d>=2)note(i,x.m,.3);b+=x.d}
 // un peu de pièce autour de la boîte à musique
 const z=tab(n);for(let i=0;i<n;i++)z[i]=y[i]+.22*y[(i-Math.round(.13*SR)+n)%n]+.13*y[(i-Math.round(.29*SR)+n)%n];
 return norme(bas(z,4200),1)}

// Petits événements semés au hasard sur la boucle
const semer=(x,nb,duree,f)=>{for(let k=0;k<nb;k++){const i0=Math.random()*x.length|0,n=duree*SR|0,g=f();for(let i=0;i<n;i++)x[(i0+i)%x.length]+=g(i/SR)}};
const suite=noms=>{const L=noms.map(boite),y=tab(L.reduce((s,x)=>s+x.length,0));let o=0;for(const x of L){y.set(x,o);o+=x.length}return y};
const SONS={
 ventilateur(){const n=DUREE*SR,x=bruit(n,x=>bas(rose(x),1500));for(let i=0;i<n;i++){const t=i/SR;x[i]=x[i]*(1+.13*Math.sin(TAU*5*t)+.07*Math.sin(TAU*t/8))+.1*Math.sin(TAU*98*t)+.06*Math.sin(TAU*196*t)}return x},
 seche(){const n=DUREE*SR,x=bruit(n,x=>bas(haut(x,320),3000));for(let i=0;i<n;i++){const t=i/SR;x[i]+=.12*Math.sin(TAU*236*t)+.06*Math.sin(TAU*472*t+.6*Math.sin(TAU*3*t))}return x},
 ronron(){const n=DUREE*SR,x=bruit(n,x=>bas(bas(haut(x,90),520),900));for(let i=0;i<n;i++){const t=i/SR,c=t%3.2,in_=c<1.5,e=in_?lisse(c/.35)*(1-lisse((c-1.15)/.35)):lisse((c-1.6)/.35)*(1-lisse((c-2.75)/.42));const v=.5+.5*Math.sin(TAU*(in_?27:24)*(in_?c:c-1.6));x[i]*=.05+e*(in_?.8:1)*(.12+1.2*v*v*v)}return x},
 train(){const n=DUREE*SR,x=bruit(n,x=>bas(rose(x),380)),c=bruit(n,x=>bas(haut(x,260),1100)),p=1.6*SR;for(let i=0;i<n;i++){const t=(i%p)/SR;let e=0;for(const[d,g]of[[.1,1],[.3,.75],[.85,.8],[1.05,.6]])if(t>d)e+=g*lisse((t-d)/.012)*Math.exp(-(t-d)*17);x[i]=x[i]*.8+c[i]*(.05+.75*e)}return x},
 ruisseau(){const n=DUREE*SR,x=bruit(n,x=>bas(haut(rose(x),450),3800));for(let i=0;i<n;i++)x[i]*=.55;semer(x,DUREE*42,.09,()=>{const f=420+Math.random()*1300,g=.15+Math.random()**2*.75,m=1+Math.random()*4;return t=>g*Math.sin(TAU*f*(t+m*t*t))*Math.exp(-t*42)*lisse(t/.004)});return x},
 feu(){const n=DUREE*SR,x=bruit(n,x=>bas(rose(x),480));for(let i=0;i<n;i++){const t=i/SR;x[i]*=.75+.16*Math.sin(TAU*t/6)+.09*Math.sin(TAU*t/3.2+1)}const cr=(nb,g0)=>semer(x,nb,.03,()=>{const g=g0*(.3+Math.random()**3),d=170+Math.random()*260,f=700+Math.random()*1700;return t=>g*(Math.random()*1.2-.6+Math.sin(TAU*f*t))*Math.exp(-t*d)*lisse(t/.0008)});cr(DUREE*9,.9);cr(DUREE*.8,2.4);return bas(x,3600)},
 grillons(){const n=DUREE*SR,x=bruit(n,x=>bas(haut(rose(x),200),1400));for(let i=0;i<n;i++){const t=i/SR;x[i]*=.5;for(const[f,p,d,g]of[[2650,1.6,0,.34],[2890,2.4,.7,.22],[2480,3.2,1.9,.17]]){const c=(t+d)%p;if(c<.42){const k=c%.07;x[i]+=g*Math.sin(TAU*f*t)*lisse(k/.012)*(1-lisse((k-.03)/.025))*lisse(c/.08)}}}return x},
 suite1:()=>suite(BERCEUSES),suite2:()=>suite(COMPTINES),
 chut(){const n=DUREE*SR,x=bruit(n,x=>bas(bas(haut(x,900),5200),5200)),p=2.4*SR;for(let i=0;i<n;i++){const t=(i%p)/SR;x[i]*=.1+.9*lisse(t/.35)*(1-lisse((t-1)/.95))}return x},
 coeur(){return coeur(DUREE*SR,SR)},
 ventre(){const n=DUREE*SR,p=.8*SR,c=coeur(n,p),x=bruit(n,x=>bas(bas(haut(x,70),420),420));for(let i=0;i<n;i++){const t=(i%p)/SR;x[i]=x[i]*(.62+.5*Math.exp(-(((t-.2)/.14)**2)))+.38*c[i]}return x},
 doux(){return bruit(DUREE*SR,x=>bas(rose(x),2600))},
 pluie(){const n=DUREE*SR,x=bruit(n,x=>bas(haut(rose(x),350),6000));for(let k=0;k<DUREE*26;k++){const i0=Math.random()*n|0,f=900+Math.random()*2600,g=.25+Math.random()**3*1.1;for(let i=0;i<SR*.03;i++)x[(i0+i)%n]+=g*Math.sin(TAU*f*i/SR)*Math.exp(-i/SR*190)*lisse(i/20)}return x},
 vagues(){const n=DUREE*SR,g=bruit(n,x=>bas(rose(x),420)),c=bruit(n,x=>bas(haut(x,500),3200)),p=12*SR,F=[1,.75,.95,.7,.9,.8,1,.72];for(let i=0;i<n;i++){const k=i/p|0,t=(i%p)/p,e=F[k]*lisse(t/.38)*(1-lisse((t-.4)/.58));g[i]=g[i]*(.3+.55*e)+c[i]*(.03+.62*e*e)}return g}};
for(const n in AIRS)SONS[n]=()=>boite(n);

function wav(x){const b=new ArrayBuffer(44+x.length*2),v=new DataView(b),s=(o,t)=>{for(let i=0;i<4;i++)v.setUint8(o+i,t.charCodeAt(i))};
 s(0,'RIFF');v.setUint32(4,36+x.length*2,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,x.length*2,true);
 const d=new Int16Array(b,44);for(let i=0;i<x.length;i++)d[i]=Math.max(-1,Math.min(1,x[i]))*32767;return b}
const fondu=x=>{const f=tab(FIN*SR);for(let i=0;i<f.length;i++)f[i]=x[i%x.length]*(1-i/f.length)**2;return wav(f)};
// Début et fin du chant, sans les silences ni les petits bruits isolés (doigt qui touche « arrêter »). Rend null si on n'entend rien.
function couper(x){const P=SR*.02|0,e=[];for(let i=0;i+P<=x.length;i+=P){let s=0;for(let j=0;j<P;j++)s+=x[i+j]**2;e.push(Math.sqrt(s/P))}
 const o=[...e].sort((a,b)=>a-b),m=o[o.length*.97|0]||0;if(!(m>.003))return null;
 const seuil=Math.min(m*.22,Math.max(m*.07,o[o.length*.05|0]*2.5)),K=14,tenu=[];let n=0; // un chant dure : 10 tranches sur 14, soit 0,2 s
 for(let i=0;i<e.length;i++){n+=e[i]>seuil;if(i>=K)n-=e[i-K]>seuil;if(n>=10)tenu.push(i)}
 if(!tenu.length)return null;let a=Math.max(0,tenu[0]-K+1),b=tenu[tenu.length-1];while(e[a]<=seuil)a++;while(e[b]<=seuil)b--;
 const y=x.slice(Math.max(0,a*P-SR*.08|0),Math.min(x.length,(b+1)*P+SR*.2|0)),B=SR*.06|0;for(let i=0;i<y.length;i++)y[i]*=lisse(i/B)*lisse((y.length-1-i)/B);return y}
function voix(x){const y=couper(haut(x,70));if(!y)return null;let s=0;for(const v of y)s+=v*v;const g=Math.min(25,.13/Math.sqrt(s/y.length));for(let i=0;i<y.length;i++)y[i]=Math.tanh(y[i]*g);return wav(y)}
// Coupe à chaque lecture (les anciens enregistrements en profitent) et reprend après une courte respiration
function rejouer(b){const d=new Int16Array(b,44),x=tab(d.length);for(let i=0;i<d.length;i++)x[i]=d[i]/32767;const y=couper(x)||x,z=tab(y.length+SR*.2|0);z.set(y);return{boucle:wav(z),fin:fondu(z)}}
function fabriquer(nom){const x=norme(SONS[nom](),.13);
 let m=0;for(const v of x)m=Math.max(m,Math.abs(v));if(m>.95)for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]); // jamais de crête brutale
 return{boucle:wav(x),fin:fondu(x)}}
if(typeof self!=='undefined'&&typeof importScripts==='function')onmessage=({data:q})=>{
 if(q.brut){const b=voix(q.brut);return postMessage({boucle:b},b?[b]:[])}
 const r=q.boucle?rejouer(q.boucle):fabriquer(q.nom);postMessage({nom:q.nom,...r},[r.boucle,r.fin])};
if(typeof module!=='undefined')module.exports={SONS,AIRS,lire,fabriquer,voix,rejouer,SR,FIN};
