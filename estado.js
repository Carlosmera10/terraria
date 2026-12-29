// El progreso: se guarda entero en este dispositivo en cada cambio y se comprueba que ha quedado escrito.
const K='terraria_v1',K_TEMA='terraria_tema',K_SEC='terraria_seccion',K_INST='terraria_noinst';
const NUEVA=()=>({v:1,j:{},n:{Guide:1},h:{},t:{},g:{},metas:[],c:'',m:'',vida:100,pico:'Copper Pickaxe',ini:0});
let S=NUEVA();
const REQ=['Eye of Cthulhu','Eater of Worlds','Brain of Cthulhu','Skeletron','Wall of Flesh','The Destroyer','The Twins','Skeletron Prime','Plantera','Golem','Lunatic Cultist','Moon Lord'];
const MEC=['The Destroyer','The Twins','Skeletron Prime'];
// clave de cada preparativo: jefe y principio del texto, para que siga valiendo aunque cambie el orden de la lista
const prepId=(j,t)=>'p:'+j+':'+sinTildes(plano(t)).replace(/[^a-z0-9]+/g,'-').slice(0,28);
const HECHOS=new Set([...PASOS.map(p=>p.i),...Object.entries(JEFES).flatMap(([j,o])=>o.p.map(t=>prepId(j,t)))]);
const VIDAS=[...Array(16)].map((_,i)=>100+i*20).concat([...Array(20)].map((_,i)=>405+i*5));
const potencia=()=>PICOS.find(p=>p[0]===S.pico)?.[1]||35;
const metaVale=x=>{const m=/^([ijn]):(.+)$/.exec(String(x));return!!m&&(m[1]==='i'?Object.hasOwn(OBJ,m[2]):m[1]==='j'?Object.hasOwn(JEFES,m[2]):Object.hasOwn(NPC,m[2]))};
// Solo pasan campos y nombres conocidos, venga de una copia o del propio navegador (otra app del dominio podría haberlo cambiado)
function sanea(o){
  if(!o||typeof o!=='object'||Array.isArray(o)||o.v!==1)return null;
  const r=NUEVA(),ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},marcas=(x,vale)=>{const q={};for(const k of Object.keys(ob(x)).slice(0,5000))if(vale(k)&&x[k])q[k]=1;return q};
  r.j=marcas(o.j,k=>Object.hasOwn(JEFES,k)||Object.hasOwn(EVENTOS,k));
  r.n={...marcas(o.n,k=>Object.hasOwn(NPC,k))};
  r.h=marcas(o.h,k=>HECHOS.has(k));
  r.t=marcas(o.t,k=>Object.hasOwn(OBJ,k));
  r.metas=[...new Set((Array.isArray(o.metas)?o.metas:[]).slice(0,2000).map(String).filter(metaVale))];
  for(const k of r.metas){const q=marcas(ob(o.g)[k],x=>x.split('>').length===2&&x.split('>').every(y=>Object.hasOwn(ES,y)));if(Object.keys(q).length)r.g[k]=q}
  r.c=Object.hasOwn(CLASES,o.c)?o.c:'';r.m=['corr','carm'].includes(o.m)?o.m:'';
  r.vida=VIDAS.includes(+o.vida)?+o.vida:100;
  r.pico=PICOS.some(p=>p[0]===o.pico)?o.pico:'Copper Pickaxe';
  r.ini=o.ini?1:0;
  return r}
const lee=()=>{try{return sanea(JSON.parse(localStorage.getItem(K)))}catch{return null}};
// Guarda y vuelve a leer lo escrito: si no coincide, avisa en vez de callarse
function guarda(){
  const t=JSON.stringify(S);let ok=false;
  try{localStorage.setItem(K,t);ok=localStorage.getItem(K)===t}catch{}
  const a=$('#noguarda');if(a)a.hidden=ok;
  if(ok)navigator.storage?.persist?.().catch(()=>{});
  return ok}
const hm=()=>!!S.j['Wall of Flesh'];
function fase(){const j=S.j;return j['Moon Lord']?8:j['Lunatic Cultist']?7:j.Golem?6:j.Plantera?5:MEC.every(x=>j[x])?4:hm()?3:j.Skeletron?2:j['Eye of Cthulhu']||j['Eater of Worlds']||j['Brain of Cthulhu']?1:0}
const segundo=()=>S.j['Eater of Worlds']||S.j['Brain of Cthulhu'];
const sirve=j=>!JEFES[j].m||(S.m?JEFES[j].m===S.m:!segundo()||S.j[j]);
const siguienteJefe=()=>REQ.find(j=>!S.j[j]&&!(JEFES[j].m&&(segundo()||!sirve(j))));
const nNPC=()=>Object.keys(S.n).length;
// ---------- pasos
const pasoHecho=p=>p.j?!!S.j[p.j]:p.e?!!S.j[p.e]:p.n?!!S.n[p.n]:p.pico?potencia()>=p.pico:p.vida?S.vida>=p.vida:p.mal0?!!S.m:!!S.h[p.i];
const pasoVa=p=>(!p.c||p.c===S.c||!!S.h[p.i])&&(!p.mal||(S.m?S.m===p.mal:!segundo()||!!S.j[p.j]));
function marcaPaso(p,si){
  if(p.j)return marca('j',p.j,si);if(p.e)return marca('j',p.e,si);if(p.n)return marca('n',p.n,si);
  if(p.pico){S.pico=si?PICOS.find(x=>x[1]>=p.pico)[0]:PICOS.filter(x=>x[1]<p.pico).at(-1)[0];return}
  if(p.vida){S.vida=si?Math.max(S.vida,p.vida):p.vida===500?495:p.vida-20;return}
  if(p.mal0){if(!si)S.m='';return}
  marca('h',p.i,si)}
function marca(d,k,si){if(si)S[d][k]=1;else delete S[d][k]}
// ---------- NPC: ¿puede venir ya?
const PUEDE={Merchant:()=>1,Nurse:()=>S.n.Merchant&&S.vida>100,Demolitionist:()=>S.n.Merchant,'Dye Trader':()=>nNPC()>=4,Angler:()=>1,Zoologist:()=>1,Dryad:()=>S.j['Eye of Cthulhu']||segundo()||S.j.Skeletron,Painter:()=>nNPC()>=8,Golfer:()=>fase()>=1,'Arms Dealer':()=>S.h.orbe||S.t.Minishark||S.t.Musket||S.t['The Undertaker'],Tavernkeep:segundo,Stylist:()=>fase()>=1,'Goblin Tinkerer':()=>S.j['Goblin Army'],'Witch Doctor':()=>S.j['Queen Bee'],Clothier:()=>S.j.Skeletron,Mechanic:()=>S.j.Skeletron,'Party Girl':()=>nNPC()>=20,Wizard:hm,'Tax Collector':()=>hm()&&S.n.Dryad,Truffle:hm,Pirate:()=>S.j['Pirate Invasion'],Steampunker:()=>MEC.some(x=>S.j[x]),Cyborg:()=>S.j.Plantera,'Santa Claus':()=>S.j['Frost Legion'],Princess:()=>Object.keys(NPC).every(n=>n==='Princess'||n==='Santa Claus'||S.n[n])};
const puedenVenir=()=>Object.keys(NPC).filter(n=>!S.n[n]&&PUEDE[n]?.());
// Si hay dos recetas (Corrupción o Carmesí), primero la de tu mundo
const DEL_OTRO={corr:/^(Crim|Vicious|Vertebra|Tissue|Blood Butcherer)/,carm:/^(Demonite|Vile|Rotten|Shadow Scale|Worm Tooth|Light's Bane)/};
const recetasDe=x=>{const R=REC[x]||[],o=DEL_OTRO[S.m];return o&&R.length>1?[...R].sort((a,b)=>a[2].some(i=>o.test(i[0]))-b[2].some(i=>o.test(i[0]))):R};
const recetaDe=x=>recetasDe(x)[0];
// ---------- metas: lo que falta
const EXPANDE=['wm','wr','wg','ws','acc','arm','mov','her','est','inv'];
function faltaObjeto(meta,id,nivel=0,vistos=[]){
  const r=recetaDe(id);if(!r||nivel>5||vistos.includes(id))return[];
  return r[2].map(([x,n])=>{const k=id+'>'+x,tengo=!!(S.t[x]&&n===1)||!!S.g[meta]?.[k];return{x,n,k,ok:tengo,sub:!tengo&&EXPANDE.includes(OBJ[x]?.[0])?faltaObjeto(meta,x,nivel+1,[...vistos,id]):[]}})}
function estadoMeta(m){
  const[t,id]=[m[0],m.slice(2)];
  if(t==='i'){const f=faltaObjeto(m,id);return{ok:!!S.t[id],f}}
  if(t==='n')return{ok:!!S.n[id],f:[]};
  return{ok:!!S.j[id],f:[]}}
