// Construcción de la página sin HTML escrito a mano: todo se crea con createElement y textContent,
// así que ningún texto (guardado, importado o escrito) puede convertirse en código.
const $=s=>document.querySelector(s);
const pon=(e,...hijos)=>{for(const x of hijos.flat(9))if(x!==null&&x!==undefined&&x!==false&&x!=='')e.append(x.nodeType?x:document.createTextNode(String(x)));return e};
// h('button.b.q',{'data-a':'algo'},'Texto')
function h(que,attrs,...hijos){
  const[et,...cl]=que.split('.'),e=document.createElement(et||'div');
  if(cl.length)e.className=cl.join(' ');
  if(attrs&&(attrs.nodeType||typeof attrs!=='object'||Array.isArray(attrs))){hijos.unshift(attrs);attrs=null}
  for(const[k,v]of Object.entries(attrs||{})){
    if(/^on/i.test(k)||v===null||v===undefined||v===false)continue;
    if(k==='href'&&!/^(https:|#)/.test(v))continue;
    if(k==='style'){e.style.cssText=v;continue}
    e.setAttribute(k,v===true?'':String(v))}
  return pon(e,...hijos)}
const vacia=(e,...hijos)=>{e.replaceChildren();return pon(e,...hijos)};
const sinTildes=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").trim();
const es=en=>ES[en]||en;
// Tipo de ficha que tiene cada nombre
const tipo=en=>Object.hasOwn(JEFES,en)?'je':Object.hasOwn(EVENTOS,en)?'ev':Object.hasOwn(NPC,en)?'np':Object.hasOwn(BIOMAS,en)?'bi':Object.hasOwn(OBJ,en)?'it':'';
const igual=en=>sinTildes(es(en))===sinTildes(en);
// «Nombre en español» y al lado el nombre exacto del juego
const ingles=en=>igual(en)?null:h('span.en',{lang:'en'},en);
function nombre(en,enlace=true,txt=es(en)){
  const k=enlace&&tipo(en);
  return h('span.nm',k?h('button.lk',{type:'button','data-a':'ficha','data-k':k,'data-v':en},txt):txt,igual(en)?null:' ',ingles(en))}
// Une el nombre con lo que lleva delante: «de» + «El Inframundo» es «del Inframundo», y a mitad de frase el artículo va en minúscula
function une(antes,txt){
  const m=/^(El|La|Los|Las|Lo) (.+)$/.exec(txt);if(!m||!antes||/[.:«(]\s*$/.test(antes))return[antes,txt];
  const ar=m[1].toLowerCase();
  if(new RegExp('(^|\\s)'+ar+' $','i').test(antes))return[antes,m[2]];
  if(ar==='el'&&/(^|\s)(de|a) $/i.test(antes))return[antes.slice(0,-1)+'l ',m[2]];
  return[antes+ar+' ',m[2]]}
// Parte un texto con {Nombre} o {Nombre~forma en español} en trozos
function trozos(t){
  const r=[];let i=0;t=String(t);
  for(const m of t.matchAll(/\{([^{}~]+)(?:~([^{}]+))?\}/g)){const[a,b]=une(t.slice(i,m.index),m[2]||es(m[1]));r.push(a,{en:m[1],txt:b});i=m.index+m[0].length}
  r.push(t.slice(i));return r}
const rico=(t,enlace=true)=>trozos(t).map(x=>typeof x==='string'?x:nombre(x.en,enlace,x.txt));
const plano=t=>trozos(t).map(x=>typeof x==='string'?x:x.txt).join('');
const lista=(xs,cl)=>h('ul.'+(cl||'pts'),xs.map(x=>h('li',x)));
const wiki=en=>h('a.b.q',{href:'https://terraria.wiki.gg/wiki/'+encodeURIComponent(en.replace(/ /g,'_')),target:'_blank',rel:'noopener noreferrer'},'Ver cómo es en la wiki');
