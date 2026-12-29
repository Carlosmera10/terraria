// Ajustes, copia de seguridad, instalación y arranque.
let pideInst=null;
const instalada=()=>matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pideInst=e;pintaInst()});
addEventListener('appinstalled',()=>{pideInst=null;pintaInst();aviso('App instalada. Ábrela desde su icono.')});
const dato=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{return null}};
function pintaInst(){$('#inst').hidden=!(pideInst&&!instalada()&&!dato(K_INST));if(sec==='ajustes')pinta()}
const tema=()=>{const t=dato(K_TEMA);return['light','dark'].includes(t)?t:''};
const ponTema=()=>{const t=tema();if(t)document.documentElement.dataset.tema=t;else delete document.documentElement.dataset.tema};
const resumen=o=>`${Object.keys(o.j).length} jefes y eventos, ${Object.keys(o.n).length} NPC, ${Object.keys(o.h).length} pasos y ${o.metas.length} metas`;
function vAjustes(){return[h('div.dos',h('div',
  card('Copia de seguridad',h('p','Tu progreso se guarda solo en este dispositivo. Si borras los datos de Chrome o desinstalas la app, se pierde. Guarda una copia de vez en cuando.'),h('p.sub',`Ahora tienes: ${resumen(S)}.`),h('div.row',btn('Guardar copia','exp'),btn('Recuperar copia','imp','q'))),
  card('Empezar de cero',h('p','Borra todo lo apuntado, por ejemplo para un mundo nuevo.'),h('div.row',btn('Empezar de cero','cero','q')))),
 h('div',card('Instalar la app',instalada()?h('p','Ya la tienes instalada.'):pideInst?[h('p','Se abre a pantalla completa y funciona sin conexión.'),h('div.row',btn('Instalar','inst'))]:[h('p',h('b','Android: '),'en Chrome, menú ⋮, «Añadir a pantalla de inicio» y luego «Instalar».'),h('p',h('b','Ordenador: '),'en Chrome o Edge, icono de instalar a la derecha de la barra de direcciones.')]),
  card('Aspecto',h('label.campo',h('span','Colores'),sel('tema',[['','Como el dispositivo'],['light','Claro'],['dark','Oscuro']],tema()))),
  card('Sobre esta guía',h('p','Herramienta de aficionado, sin relación con Re-Logic ni 505 Games. Terraria es una marca de Re-Logic.'),h('p','Datos comprobados para la versión 1.4.6 de Android, dificultad Clásico, en la wiki oficial (terraria.wiki.gg), con textos propios.'))))]}
// Pregunta con botones: devuelve la clave elegida o ''
function pregunta(t,x,bs){return new Promise(ok=>{const p=$('#pregunta'),antes=document.activeElement,fin=v=>{p.hidden=true;document.removeEventListener('keydown',tecla,true);antes?.isConnected&&antes.focus({preventScroll:true});ok(v)},tecla=e=>{if(e.key==='Escape'){e.stopPropagation();fin('')}};
  const b=bs.map(([k,l],i)=>{const q=btn(l,'',i?'q':'',{'data-r':k});q.addEventListener('click',()=>fin(k));return q});
  vacia(p,h('div.card',{role:'alertdialog','aria-modal':'true','aria-labelledby':'pt'},h('h2',{id:'pt'},t),h('p',x),h('div.row',b)));p.hidden=false;document.addEventListener('keydown',tecla,true);b.at(-1).focus()})}
async function importa(f){$('#copia').value='';if(!f)return;if(f.size>2e6)return aviso('Ese archivo es demasiado grande para ser una copia de esta guía.');
  let o=null;try{const x=JSON.parse(await f.text());if(x?.app==='terraria-guia')o=sanea(x.estado)}catch{}
  if(!o)return aviso('Ese archivo no es una copia de esta guía.');
  if(await pregunta('¿Recuperar esta copia?',`Sustituye lo que tienes ahora (${resumen(S)}) por la copia: ${resumen(o)}.`,[['si','Recuperar copia'],['','Cancelar']])==='si')cambia(()=>S=o,'Copia recuperada.')}
const AJ={
  exp(){const d=new Date(),z=n=>String(n).padStart(2,'0'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'terraria-guia',v:1,estado:S})],{type:'application/json'}));a.download=`guia-terraria-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);aviso('Copia guardada en Descargas.')},
  imp(){$('#copia').click()},
  async cero(){if(await pregunta('¿Empezar de cero?',`Se borra lo apuntado: ${resumen(S)}.`,[['si','Empezar de cero'],['','Cancelar']])==='si')cambia(()=>S=NUEVA(),'Partida nueva.')},
  async inst(){if(!pideInst)return;const p=pideInst;pideInst=null;p.prompt();await p.userChoice;pintaInst()},
  noinst(){dato(K_INST,'1');pintaInst()}};
document.addEventListener('change',e=>{if(e.target.id==='tema'){dato(K_TEMA,e.target.value||null);ponTema()}if(e.target.id==='copia')importa(e.target.files[0])});
$('#velo').addEventListener('click',cierra);

// ---------- arranque
if(window.top!==window.self)throw new Error('Dentro de un marco no se arranca (ver marco.js)');
{const l=lee();if(l)S=l;else{const roto=dato(K);if(roto)dato(K+'_ilegible',roto.slice(0,2e5))}}
ponTema();
{const st=history.state,q=new URLSearchParams(location.search).get('abrir'),deHash=location.hash.slice(1);
 if(st&&SEC_OK(st.s)){sec=st.s;pila=Array.isArray(st.p)?st.p.filter(fichaVale):[]} // recarga: mismo sitio
 else{const v=[q,deHash].find(x=>x&&SEC_OK(x))||'ahora';history.replaceState({s:'ahora',p:[]},'',location.pathname+(q?'':location.search)+'#ahora');if(v!=='ahora'){sec=v;history.pushState({s:v,p:[]},'','#'+v)}}}
pinta();pintaFicha();pintaInst();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!/[?&]nosw\b/.test(location.search)){const W=navigator.serviceWorker,habia=!!W.controller;
  W.addEventListener('controllerchange',()=>{if(habia)aviso('Hay una versión nueva de la guía.','Actualizar',()=>location.reload())});
  W.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{})}
