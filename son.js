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
 etoile:{t:.78,p:2,a:'C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C2 G1 G1 F1 F1 E1 E1 D2 G1 G1 F1 F1 E1 E1 D2 C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C4'},
 lune:{t:.68,p:4,a:'C1 C1 C1 D1 E2 D2 C1 E1 D1 D1 C4 C1 C1 C1 D1 E2 D2 C1 E1 D1 D1 C4 D1 D1 D1 D1 A,2 A,2 D1 C1 B,1 A,1 G,4 C1 C1 C1 D1 E2 D2 C1 E1 D1 D1 C4'},
 jacques:{t:.72,p:4,a:'C1 D1 E1 C1 C1 D1 E1 C1 E1 F1 G2 E1 F1 G2 G.5 A.5 G.5 F.5 E1 C1 G.5 A.5 G.5 F.5 E1 C1 C1 G,1 C2 C1 G,1 C4'},
 brahms:{t:.86,p:3,a:"E.5 E.5 G1.5 E.5 E1 G2 E.5 G.5 C'1 B1.5 A.5 A1 G1 D.5 E.5 F1 D1 D.5 E.5 F2 D.5 F.5 B.5 A.5 G1 B1 C'2 C.5 C.5 C'2 A.5 F.5 G2 E.5 C.5 F1 G1 A1 G2 C.5 C.5 C'2 A.5 F.5 G2 E.5 C.5 F1 E1 D1 C4"}};
function lire(a){return a.trim().split(/\s+/).map(s=>{const[,n,o,d]=s.match(/^([A-G])([,']?)([\d.]+)$/);return{m:DO+N[n]+(o===','?-12:o?12:0),d:+d}})}
function boite(nom){const{t,a}=AIRS[nom],notes=lire(a),temps=notes.reduce((s,x)=>s+x.d,0)+2,n=Math.round(temps*t*SR),y=tab(n);
 const note=(i0,m,g)=>{const f=440*2**((m-69)/12);for(const[h,k,d]of[[1,1,1.5],[2,.22,2.6],[3.01,.1,5],[5.4,.035,11]]){if(f*h>9000)continue;const w=TAU*f*h/SR,L=SR*3.2;for(let i=0;i<L;i++){const s=i/SR;y[(i0+i)%n]+=g*k*Math.sin(w*i)*Math.exp(-s*d)*lisse(s/.006)*lisse((3.2-s)/.5)}}};
 let b=0;for(const x of notes){const i=Math.round(b*t*SR);note(i,x.m+12,1);if(x.d>=2)note(i,x.m,.3);b+=x.d}
 // un peu de pièce autour de la boîte à musique
 const z=tab(n);for(let i=0;i<n;i++)z[i]=y[i]+.22*y[(i-Math.round(.13*SR)+n)%n]+.13*y[(i-Math.round(.29*SR)+n)%n];
 return norme(bas(z,4200),1)}

const SONS={
 chut(){const n=DUREE*SR,x=bruit(n,x=>bas(bas(haut(x,900),5200),5200)),p=2.4*SR;for(let i=0;i<n;i++){const t=(i%p)/SR;x[i]*=.1+.9*lisse(t/.35)*(1-lisse((t-1)/.95))}return x},
 coeur(){return coeur(DUREE*SR,SR)},
 ventre(){const n=DUREE*SR,p=.8*SR,c=coeur(n,p),x=bruit(n,x=>bas(bas(haut(x,70),420),420));for(let i=0;i<n;i++){const t=(i%p)/SR;x[i]=x[i]*(.62+.5*Math.exp(-(((t-.2)/.14)**2)))+.38*c[i]}return x},
 doux(){return bruit(DUREE*SR,x=>bas(rose(x),2600))},
 pluie(){const n=DUREE*SR,x=bruit(n,x=>bas(haut(rose(x),350),6000));for(let k=0;k<DUREE*26;k++){const i0=Math.random()*n|0,f=900+Math.random()*2600,g=.25+Math.random()**3*1.1;for(let i=0;i<SR*.03;i++)x[(i0+i)%n]+=g*Math.sin(TAU*f*i/SR)*Math.exp(-i/SR*190)*lisse(i/20)}return x},
 vagues(){const n=DUREE*SR,g=bruit(n,x=>bas(rose(x),420)),c=bruit(n,x=>bas(haut(x,500),3200)),p=12*SR,F=[1,.75,.95,.7,.9,.8,1,.72];for(let i=0;i<n;i++){const k=i/p|0,t=(i%p)/p,e=F[k]*lisse(t/.38)*(1-lisse((t-.4)/.58));g[i]=g[i]*(.3+.55*e)+c[i]*(.03+.62*e*e)}return g},
 etoile:()=>boite('etoile'),lune:()=>boite('lune'),jacques:()=>boite('jacques'),brahms:()=>boite('brahms')};

function wav(x){const b=new ArrayBuffer(44+x.length*2),v=new DataView(b),s=(o,t)=>{for(let i=0;i<4;i++)v.setUint8(o+i,t.charCodeAt(i))};
 s(0,'RIFF');v.setUint32(4,36+x.length*2,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,x.length*2,true);
 const d=new Int16Array(b,44);for(let i=0;i<x.length;i++)d[i]=Math.max(-1,Math.min(1,x[i]))*32767;return b}
function fabriquer(nom){const x=norme(SONS[nom](),.13);
 let m=0;for(const v of x)m=Math.max(m,Math.abs(v));if(m>.95)for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]); // jamais de crête brutale
 const f=tab(FIN*SR);for(let i=0;i<f.length;i++)f[i]=x[i%x.length]*(1-i/f.length)**2;
 return{boucle:wav(x),fin:wav(f)}}
if(typeof self!=='undefined'&&typeof importScripts==='function')onmessage=e=>{const r=fabriquer(e.data);postMessage({nom:e.data,...r},[r.boucle,r.fin])};
if(typeof module!=='undefined')module.exports={SONS,AIRS,lire,fabriquer,SR,FIN};
