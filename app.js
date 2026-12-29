// Secciones, fichas y navegación.
const SEC=[['ahora','Ahora'],['jefes','Jefes'],['objetos','Objetos'],['partida','Mi partida'],['equipo','Equipo'],['npc','NPC'],['biomas','Biomas y minerales'],['donde','Dónde mirar'],['ajustes','Ajustes']];
const BARRA=['ahora','jefes','objetos','partida'],SEC_OK=k=>SEC.some(x=>x[0]===k),tit=k=>SEC.find(x=>x[0]===k)[1];
const RES={equipo:'Qué llevar en cada fase, según tu clase',npc:'Quién falta, qué vende y cómo tenerlo contento',biomas:'Qué hay en cada sitio y qué pico necesitas',donde:'En qué menú del juego está cada dato',ajustes:'Copia de seguridad e instalación'};
const CAT={mat:'Material',min:'Mineral o lingote',est:'Estación de trabajo',cas:'Casa y arena',inv:'Invocar',poc:'Poción',her:'Herramienta',mov:'Movilidad',acc:'Accesorio',arm:'Armadura',wm:'Arma cuerpo a cuerpo',wr:'Arma a distancia',wg:'Arma mágica',ws:'Arma de invocador',mun:'Munición'};
const TIPO={je:'Jefe',ev:'Evento',np:'NPC',bi:'Bioma',it:'Objeto'};
const FCORTA=['Inicio','Tras el 1.er jefe','Tras Esqueletrón','Modo difícil','Tras los mecánicos','Tras Plantera','Tras Gólem','Pilares','Final'];
// filtros de pantalla: no son progreso, así que no se guardan
const F={q:'',cat:'',fa:'',ver:30,jf:'todos',nf:'faltan',ef:-1,ec:'',mq:''};
let sec='ahora',pila=[];
const btn=(t,a,cl,x)=>h('button.b'+(cl?'.'+cl:''),{type:'button','data-a':a,...x},t);
const ir=(k,t)=>btn(t,'ir','q',{'data-v':k});
// Casilla grande: guarda el dato de verdad (d: dónde, k: qué)
const casilla=(d,k,si,texto,sub)=>h('label.chk',h('input',{type:'checkbox','data-m':d,'data-k':k,checked:!!si}),h('span.caja',{'aria-hidden':'true'}),h('span.ct',texto,sub?h('small',sub):null));
const dondeLo=(i,t)=>h('button.lk.dl',{type:'button','data-a':'ficha','data-k':'do','data-v':i},t||'¿Dónde lo veo en el juego?');
const fichas=(ids,o={})=>h('ul.chips',ids.map(x=>h('li',h('button.chip'+(S.t[x]?'.si':''),{type:'button','data-a':'ficha','data-k':tipo(x),'data-v':x},es(x),igual(x)?null:h('span.en',{lang:'en'},x),o.n?h('b','×'+o.n[x]):null))));
const bar=(a,b)=>h('div.bar',{role:'img','aria-label':`${a} de ${b}`},h('i',{style:`width:${Math.round(100*a/b)}%`}));
const card=(t,...x)=>h('section.card',t?h('h2',t):null,x);
const sel=(id,ops,val,extra)=>h('select',{id,...extra},ops.map(([v,l])=>h('option',{value:v,selected:String(v)===String(val)},l)));

// ---------- Ahora
function testigo(){const f=fase();return h('div.testigo',{role:'group','aria-label':'Fases de la partida'},FASES.map((x,i)=>h('button',{type:'button',class:'t'+i+(i<f?' ya':i===f?' es':''),'data-a':'ficha','data-k':'fa','data-v':i,'aria-label':`Fase ${i+1}: ${x.n}${i<f?', hecha':i===f?', ahora':''}`},h('span',i+1))))}
function pasoFila(p){
  const ok=pasoHecho(p);let t,sub;
  if(p.j||p.e){const n=p.j||p.e;t=[p.j?'Derrota a ':'Supera ',nombre(n)];sub=p.j?rico(JEFES[n].como):rico(EVENTOS[n].cuando)}
  else{t=rico(p.t);sub=rico(p.d)}
  const[k,...v]=p.ver||[];let a=null;
  if(k==='ir')a=ir(v[0],'Ver equipo');
  else if(k==='ns')a=btn('Ver cómo','ficha','q',{'data-k':'ca','data-v':'casa'});
  else if(k){const q=k==='do'?v:v.filter(x=>!S.m||!/Corruption|Crimson|Shadow armor|Nightmare|Deathbringer/.test(x)||(S.m==='corr'?/Corruption|Shadow|Nightmare/:/Crimson|Deathbringer/).test(x));a=q.map(x=>btn(q.length>1?es(x):'Ver ficha','ficha','q',{'data-k':k,'data-v':x}))}
  else if(p.j||p.e||p.n)a=btn('Ver ficha','ficha','q',{'data-k':p.j?'je':p.e?'ev':'np','data-v':p.j||p.e||p.n});
  if(p.mal0&&!ok)return h('li.paso',h('div.pt',h('b',t),p.o?h('em','Opcional'):null),h('p',sub),h('div.row',btn('Es Corrupción','mal','',{'data-v':'corr'}),btn('Es Carmesí','mal','',{'data-v':'carm'}),a));
  return h('li.paso'+(ok?'.ok':''),casilla('paso',p.i,ok,[h('b',t),p.o?h('em','Opcional'):null]),h('p',sub),a?h('div.row',a):null)}
function listo(j){const o=JEFES[j],P=o.p.map(t=>!!S.h[prepId(j,t)]);return[P.filter(Boolean).length,P.length]}
function tarjetaJefe(){
  const j=siguienteJefe();if(!j)return card('Has derrotado a todos los jefes principales',h('p','Quedan los opcionales, el Cénit y los mundos en otras dificultades.'),h('div.row',ir('jefes','Ver jefes')));
  const dudoso=JEFES[j].m&&!S.m,o=JEFES[j],[a,b]=listo(j);
  if(dudoso)return h('section.card.jefe',h('p.ante','Siguiente jefe'),h('h2',nombre('Eater of Worlds'),' o ',nombre('Brain of Cthulhu')),h('p','Depende del bioma maligno de tu mundo. Mira si la hierba es morada o roja.'),h('div.row',btn('Morada: Corrupción','mal','',{'data-v':'corr'}),btn('Roja: Carmesí','mal','',{'data-v':'carm'})),dondeLo('mal'));
  return h('section.card.jefe',h('p.ante','Siguiente jefe'),h('h2',nombre(j)),h('p',rico(o.como)),
    h('dl.datos',h('div',h('dt','Vida aconsejada'),h('dd'+(S.vida>=o.v?'.bien':''),`${o.v} (tienes ${S.vida})`)),h('div',h('dt','Preparativos'),h('dd'+(a===b?'.bien':''),`${a} de ${b}`))),
    h('div.row',btn('Prepararme','ficha','',{'data-k':'je','data-v':j}),btn('Ya lo he derrotado','jefeok','q',{'data-v':j})))}
function siguientePico(){
  const p=potencia(),metas=[[55,'obsidiana y los minerales malignos'],[65,'piedra infernal'],[100,'cobalto y paladio'],[110,'mithril y oricalco'],[150,'adamantita y titanio'],[200,'clorofita'],[210,'los ladrillos del Templo'],[225,'todo, y muy deprisa']],m=metas.find(x=>x[0]>p);
  if(!m)return null;
  let c=PICOS.filter(x=>x[1]>=m[0]);const min=c[0][1];c=c.filter(x=>x[1]<min+(m[0]===55?5:m[0]===65?6:m[0]===110?21:m[0]===150?16:1)).map(x=>x[0]);
  if(m[0]===65&&S.m)c=[S.m==='corr'?'Nightmare Pickaxe':'Deathbringer Pickaxe'];
  return{m,c}}
function vAhora(){
  const f=fase(),P=PASOS.filter(pasoVa),de=P.filter(p=>p.f===f),pend=de.filter(p=>!pasoHecho(p)),hechos=de.filter(pasoHecho),antes=P.filter(p=>p.f<f&&!pasoHecho(p)&&!p.o);
  const obl=pend.filter(p=>!p.o),orden=[...obl,...pend.filter(p=>p.o)],E=S.c?EQUIPO[f][S.c]:null,pi=siguientePico(),ve=puedenVenir().slice(0,3);
  return[
    !S.ini?h('section.card.hola',h('h2','Cuéntame tu partida'),h('p','He dado por hecho que acabas de empezar, en Clásico. Si llevas más, marca en Mi partida lo que ya tengas y esta página cambiará.'),h('div.row',btn('Ir a Mi partida','hola','',{'data-v':'partida'}),btn('Acabo de empezar','hola','q'))):null,
    h('div.dos',h('div',
      card('Lo siguiente',h('p.sub',`${hechos.length} de ${de.length} pasos hechos en esta fase. Lo que marcas queda guardado.`),bar(hechos.length,de.length),
        orden.length?h('ul.pasos',orden.slice(0,4).map(pasoFila)):h('p','Has hecho todo lo de esta fase.'),
        h('div.row',btn('Ver la fase entera','ficha','q',{'data-k':'fa','data-v':f}),antes.length?btn(`Pendiente de antes: ${antes.length}`,'ficha','q',{'data-k':'an','data-v':'antes'}):null))),
     h('div',tarjetaJefe(),
      card('Tu equipo para esta fase',E?[h('h3','Armas'),fichas(E[0].slice(0,4)),h('h3','Armadura'),fichas(E[1].slice(0,3)),h('h3','Accesorios'),fichas(E[2].slice(0,3)),h('div.row',ir('equipo','Ver todo el equipo'))]
        :[h('p','Elige una clase y te digo qué armas y armadura buscar. Puedes cambiarla cuando quieras.'),h('div.clases',Object.entries(CLASES).map(([k,c])=>btn([c[0],h('span.en',{lang:'en'},c[1])],'clase','q',{'data-v':k}))),h('p.sub','Si no lo tienes claro, empieza cuerpo a cuerpo: es la que más aguanta.')]),
      pi?card('Tu próximo pico',h('p','Ahora: ',nombre(S.pico),`, ${potencia()} %. Con un ${pi.m[0]} % podrás picar ${pi.m[1]}.`),fichas(pi.c),h('div.row',ir('biomas','Ver minerales'))):null,
      card('NPC que pueden llegar ya',ve.length?h('ul.pasos',ve.map(n=>h('li.paso',casilla('n',n,0,h('b',nombre(n,false))),h('p',rico(NPC[n].q)),h('div.row',btn('Ver ficha','ficha','q',{'data-k':'np','data-v':n}))))):h('p','Ahora mismo no falta ninguno de los que pueden venir.'),h('p.sub','Cada uno necesita una casa libre.'),h('div.row',ir('npc','Ver todos'),btn('Cómo hacer una casa','ficha','q',{'data-k':'ca','data-v':'casa'})))))]}

// ---------- Jefes
// Devoramundos y Cerebro cuentan como uno: cada mundo solo tiene uno de los dos
const cuentaJefes=()=>{const L=Object.keys(JEFES).filter(j=>!JEFES[j].m);return[L.filter(j=>S.j[j]).length+(segundo()?1:0),L.length+1]};
const jefeFila=(j,o,d)=>h('li.fila'+(S.j[j]?'.ok':''),casilla('j',j,S.j[j],h('span.oculto',`${es(j)}, ${d==='ev'?'superado':'derrotado'}`)),h('button.abre',{type:'button','data-a':'ficha','data-k':d,'data-v':j},h('b',es(j)),igual(j)?null:h('span.en',{lang:'en'},j),h('small',[o.o?'Opcional':null,o.v?`Vida aconsejada ${o.v}`:null].filter(Boolean).join('. ')||(d==='ev'?'Evento':''))));
function vJefes(){
  const[n,T]=cuentaJefes();
  return[h('p.lead',`${n} de ${T} jefes derrotados. Están en el orden en que conviene enfrentarse a ellos. Marca la casilla al vencerlos.`),
    h('div.seg',{role:'group','aria-label':'Mostrar'},[['todos','Todos'],['faltan','Me faltan'],['eventos','Eventos']].map(([k,l])=>h('button',{type:'button','data-a':'jf','data-v':k,'aria-pressed':String(F.jf===k)},l))),
    F.jf==='eventos'?h('ul.filas',Object.entries(EVENTOS).map(([e,o])=>o.m?jefeFila(e,{},'ev'):h('li.fila',h('span.hueco'),h('button.abre',{type:'button','data-a':'ficha','data-k':'ev','data-v':e},h('b',es(e)),h('span.en',{lang:'en'},e),h('small','No hace falta marcarlo')))))
    :FASES.map((f,i)=>{const L=Object.entries(JEFES).filter(([j,o])=>o.f===i&&sirve(j)&&(F.jf==='todos'||!S.j[j]));return L.length?h('section.grupo',h('h2',f.n),h('ul.filas',L.map(([j,o])=>jefeFila(j,o,'je')))):null}),
    S.m?h('p.sub',`Se muestra el jefe de ${S.m==='corr'?'la Corrupción':'el Carmesí'}, que es lo que tiene tu mundo.`):h('p.sub','Un mundo solo tiene uno de estos dos: Devoramundos o Cerebro de Cthulhu.')]}

// ---------- Objetos
const INDICE=[...Object.keys(OBJ).map(k=>['it',k]),...Object.keys(JEFES).map(k=>['je',k]),...Object.keys(EVENTOS).map(k=>['ev',k]),...Object.keys(NPC).map(k=>['np',k]),...Object.keys(BIOMAS).map(k=>['bi',k])].map(([t,k])=>[t,k,sinTildes(es(k)),sinTildes(k)]);
const VISIBLES=INDICE.filter(x=>!(x[0]==='bi'&&tipo(x[1])!=='bi'));
function busca(q,cat,fa){
  q=sinTildes(q);const pal=q.split(/\s+/).filter(Boolean);
  let L=VISIBLES.filter(([t,k,a,b])=>(!cat||(t==='it'&&OBJ[k][0]===cat))&&(fa===''||(t==='it'&&OBJ[k][1]===+fa))&&(pal.every(p=>a.includes(p))||pal.every(p=>b.includes(p))));
  const nota=([,k,a,b])=>a===q||b===q?0:a.startsWith(q)||b.startsWith(q)?1:2;
  if(q)L=L.map(x=>[nota(x),x]).sort((x,y)=>x[0]-y[0]||x[1][2].localeCompare(y[1][2])).map(x=>x[1]);
  else L=L.filter(x=>x[0]==='it').sort((x,y)=>OBJ[x[1]][1]-OBJ[y[1]][1]||x[2].localeCompare(y[2]));
  return L}
// primera frase, con los nombres en los dos idiomas pero sin enlaces (va dentro de un botón)
const corta=t=>rico(t.split(/\. /)[0].replace(/\.$/,''),false);
const resFila=([t,k])=>h('li.fila'+(S.t[k]?'.ok':''),h('button.abre',{type:'button','data-a':'ficha','data-k':t,'data-v':k},h('b',es(k)),igual(k)?null:h('span.en',{lang:'en'},k),h('small',t==='it'?[CAT[OBJ[k][0]]+'. ',corta(OBJ[k][2])]:TIPO[t])));
function pintaRes(){const L=busca(F.q,F.cat,F.fa),c=$('#res');if(!c)return;
  vacia(c,h('p.sub',{role:'status'},L.length?`${L.length} ${L.length===1?'resultado':'resultados'}`:'Nada con ese nombre. Prueba con otra palabra, en español o en inglés.'),h('ul.filas',L.slice(0,F.ver).map(resFila)),L.length>F.ver?h('div.row',btn('Ver más','mas_res','q')):null)}
function vObjetos(){
  setTimeout(pintaRes);
  return[h('div.busca',h('label.oculto',{for:'oq'},'Buscar en español o en inglés'),h('input',{id:'oq',type:'search',placeholder:'Busca en español o en inglés',value:F.q,autocomplete:'off',autocapitalize:'off',spellcheck:'false',enterkeyhint:'search',maxlength:60}),
    h('div.filtros',h('label',h('span','Tipo'),sel('ocat',[['','Todos'],...Object.entries(CAT)],F.cat)),h('label',h('span','Fase'),sel('ofa',[['','Todas'],...FCORTA.map((x,i)=>[i,x])],F.fa)))),h('div',{id:'res'})]}

// ---------- Equipo
function vEquipo(){
  const f=F.ef<0?fase():F.ef,c=F.ec||S.c||'m',E=EQUIPO[f][c],N=['Armas','Armadura (elige una)','Accesorios','Pociones y ayudas','Munición'];
  return[h('div.seg',{role:'group','aria-label':'Clase'},Object.entries(CLASES).map(([k,x])=>h('button',{type:'button','data-a':'ec','data-v':k,'aria-pressed':String(c===k)},x[0]))),
    h('p.sub',CLASES[c][2]),S.c!==c?h('div.row',btn(`Usar ${CLASES[c][0].toLowerCase()} como mi clase`,'clase','q',{'data-v':c})):null,
    h('div.pasa',btn('Fase anterior','ef','q',{'data-v':f-1,disabled:f===0}),h('div',h('b',FASES[f].n),h('small',f===fase()?'Tu fase actual':FCORTA[f])),btn('Fase siguiente','ef','q',{'data-v':f+1,disabled:f===8})),
    h('div.eq',N.map((t,i)=>E[i]?card(t,h('ul.filas',E[i].map(x=>h('li.fila'+(S.t[x]?'.ok':''),casilla('t',x,S.t[x],h('span.oculto',`Tengo ${es(x)}`)),h('button.abre',{type:'button','data-a':'ficha','data-k':'it','data-v':x},h('b',es(x)),igual(x)?null:h('span.en',{lang:'en'},x),h('small',corta(OBJ[x][2]))))))):null)),
    h('p.sub','Marca lo que ya tienes: queda guardado y se tiene en cuenta en tus metas. No necesitas todo, con una o dos armas basta.')]}

// ---------- NPC
function vNPC(){
  const T=Object.keys(NPC),L=T.filter(n=>F.nf==='todos'||(F.nf==='faltan'?!S.n[n]:S.n[n])),pu=puedenVenir();
  if(F.nf==='faltan')L.sort((a,b)=>pu.includes(b)-pu.includes(a));
  return[h('p.lead',`Tienes ${nNPC()} de ${T.length}. Marca los que ya viven en tu mundo.`),dondeLo('npc'),
    h('div.dos.igual',card('Casa válida',h('p','Cada NPC necesita una habitación con luz, mesa, asiento, entrada y pared de fondo.'),h('div.row',btn('Ver paso a paso','ficha','',{'data-k':'ca','data-v':'casa'}))),card('Tenerlos contentos',h('p','Cobran menos y te venden torres de teletransporte.'),h('div.row',btn('Ver cómo','ficha','',{'data-k':'fe','data-v':'feliz'})))),
    h('div.seg',{role:'group','aria-label':'Mostrar'},[['faltan','Me faltan'],['tengo','Los que tengo'],['todos','Todos']].map(([k,l])=>h('button',{type:'button','data-a':'nf','data-v':k,'aria-pressed':String(F.nf===k)},l))),
    L.length?h('ul.filas.dobles',L.map(n=>h('li.fila'+(S.n[n]?'.ok':''),casilla('n',n,S.n[n],h('span.oculto',`${es(n)} ya vive aquí`)),h('button.abre',{type:'button','data-a':'ficha','data-k':'np','data-v':n},h('b',es(n)),igual(n)?null:h('span.en',{lang:'en'},n),h('small',!S.n[n]&&pu.includes(n)?h('strong','Puede venir ya. '):null,corta(NPC[n].q)))))):h('p',F.nf==='faltan'?'Los tienes todos.':'Todavía no has marcado ninguno.'),
    h('p.sub','También pasan por tu mundo ',nombre('Traveling Merchant',false),', que visita tu pueblo un día, y ',nombre('Skeleton Merchant',false),', en las cavernas. No necesitan casa.')]}

// ---------- Biomas y minerales
function vBiomas(){const p=potencia();
  return[h('p.lead','De arriba abajo, como en el mundo.'),
    h('div.corte',CAPAS.map(([k,l])=>h('section.capa.'+k,h('h2',nombre(l,false)),h('ul.filas.dobles',Object.entries(BIOMAS).filter(([,b])=>b.k===k).map(([n,b])=>h('li.fila',h('button.abre',{type:'button','data-a':'ficha','data-k':'bi','data-v':n},h('b',es(n)),h('span.en',{lang:'en'},n),h('small',corta(b.d))))))))),
    card('Minerales, en orden',h('p','Tu pico: ',nombre(S.pico),`, ${p} %. `),dondeLo('pico'),h('ol.vetas',VETAS.map(([m,q,d,u])=>h('li'+(q<=p?'.va':''),h('div.vm',m.map((x,i)=>[i?h('span',' o '):null,nombre(x)])),h('div.vp',q?`Pico del ${q} %`:'Cualquier pico',h('span',q<=p?'Lo puedes picar':'Aún no')),h('p',rico(d+'. '+u+'.'))))),h('p.sub','Cada mundo tiene uno de cada pareja.')),
    card('Picos',h('p','Toca el que tienes ahora.'),h('ul.picos',PICOS.map(([x,n])=>h('li',h('button'+(x===S.pico?'.es':''),{type:'button','data-a':'pico','data-v':x,'aria-pressed':String(x===S.pico)},h('b',n+' %'),h('span',es(x)),h('span.en',{lang:'en'},x))))))]}

// ---------- Mi partida
function arbol(meta,f){return h('ul.falta',f.map(x=>h('li',casilla('g:'+meta,x.k,x.ok,[nombre(x.x,false),x.n>1?h('b',' ×'+x.n):null]),tipo(x.x)?h('button.lk.fi',{type:'button','data-a':'ficha','data-k':'it','data-v':x.x,'aria-label':'Ficha de '+es(x.x)},'Ficha'):null,x.sub.length?arbol(meta,x.sub):null)))}
function metaCard(m){
  const id=m.slice(2),e=estadoMeta(m),quita=btn('Quitar meta','quitameta','q',{'data-v':m});
  let c;
  if(e.ok)c=h('p.bien',m[0]==='j'?'Derrotado.':'Conseguida.');
  else if(m[0]==='i')c=e.f.length?[h('p.sub',nombre(recetaDe(id)[1],false),'. Te falta:'),arbol(m,e.f)]:h('p',rico(OBJ[id][3]||OBJ[id][2]));
  else if(m[0]==='n')c=h('p',rico(NPC[id].q));
  else c=[h('p.sub','Te falta:'),h('ul.falta',JEFES[id].p.map(t=>h('li',casilla('h',prepId(id,t),S.h[prepId(id,t)],rico(t,false)))))];
  const d=m[0]==='i'?['t','Ya lo tengo']:m[0]==='n'?['n','Ya vive aquí']:['j','Derrotado'];
  return h('li.meta'+(e.ok?'.ok':''),h('h3',nombre(id)),casilla(d[0],id,e.ok,d[1]),c,h('div.row',quita))}
const SUG=['i:Terraspark Boots','i:Night\'s Edge','i:Grappling Hook','i:Ankh Shield','i:Cell Phone','i:Zenith'];
function buscaMeta(){const c=$('#mres');if(!c)return;const q=F.mq;vacia(c,q.length>1?h('ul.chips',busca(q,'','').filter(x=>['it','je','np'].includes(x[0])).slice(0,8).map(([t,k])=>h('li',h('button.chip',{type:'button','data-a':'meta','data-v':(t==='it'?'i:':t==='je'?'j:':'n:')+k},es(k),igual(k)?null:h('span.en',{lang:'en'},k))))):null)}
function vPartida(){
  const[n,T]=cuentaJefes(),sug=SUG.filter(x=>!S.metas.includes(x));
  return[h('p.lead','Todo se guarda al momento, solo en este dispositivo.'),
    h('div.dos',h('div',
     card('Tu personaje',
      h('div.campo',h('span','Clase'),h('div.seg.env',{role:'group','aria-label':'Clase'},[...Object.entries(CLASES).map(([k,c])=>[k,c[0]]),['','Aún no lo sé']].map(([k,l])=>h('button',{type:'button','data-a':'clase','data-v':k,'aria-pressed':String(S.c===k)},l)))),
      h('p.sub',S.c?CLASES[S.c][2]:'No hace falta decidirlo ahora. Hasta el segundo jefe puedes usar de todo.'),
      h('label.campo',h('span','Vida máxima'),sel('pvida',VIDAS.map(v=>[v,v]),S.vida)),dondeLo('vida'),
      h('label.campo',h('span','Pico que usas'),sel('ppico',PICOS.map(([x,p])=>[x,`${es(x)} (${x}), ${p} %`]),S.pico)),dondeLo('pico')),
     card('Tu mundo',
      h('div.campo',h('span','Bioma maligno'),h('div.seg.env',{role:'group','aria-label':'Bioma maligno'},[['corr','Corrupción'],['carm','Carmesí'],['','Aún no lo sé']].map(([k,l])=>h('button',{type:'button','data-a':'mal','data-v':k,'aria-pressed':String(S.m===k)},l)))),dondeLo('mal'),
      casilla('j','Wall of Flesh',hm(),['Modo difícil ',h('span.en',{lang:'en'},'Hardmode')],'Es lo mismo que haber derrotado al Muro carnoso.'),dondeLo('hm')),
     card('Progreso',h('div.prog',h('div',h('span','Fase'),h('b',`${fase()+1}. ${FASES[fase()].n}`))),h('p',`Jefes: ${n} de ${T}`),bar(n,T),h('p',`NPC: ${nNPC()} de ${Object.keys(NPC).length}`),bar(nNPC(),Object.keys(NPC).length),h('div.row',ir('jefes','Marcar jefes'),ir('npc','Marcar NPC')))),
    h('div',card('Mis metas',S.metas.length?h('ul.metas',S.metas.map(metaCard)):h('p','Añade algo que quieras conseguir y verás lo que te falta.'),
      h('label.campo',h('span','Añadir una meta'),h('input',{id:'mq',type:'search',placeholder:'Objeto, jefe o NPC',value:F.mq,autocomplete:'off',spellcheck:'false',maxlength:60})),h('div',{id:'mres'}),
      sug.length?[h('p.sub','Ideas:'),h('ul.chips',sug.map(x=>h('li',h('button.chip',{type:'button','data-a':'meta','data-v':x},es(x.slice(2)),h('span.en',{lang:'en'},x.slice(2))))))]:null),
     card('Lo que tengo',Object.keys(S.t).length?fichas(Object.keys(S.t).sort((a,b)=>es(a).localeCompare(es(b)))):h('p','Aquí sale lo que marques como «Ya lo tengo» en su ficha o en Equipo.'))))]}
const vDonde=()=>[h('p.lead','En qué pantalla del juego está cada dato que apuntas aquí. Los nombres de los menús van en inglés, como los verás.'),
  h('p.nota','En Android muchos botones son iconos sin texto, y su posición cambia si has personalizado los controles.'),
  h('ul.filas.dobles',DONDE.map(d=>h('li.fila',h('button.abre',{type:'button','data-a':'ficha','data-k':'do','data-v':d.i},h('b',d.t),h('small',d.q)))))];
const VISTA={ahora:vAhora,jefes:vJefes,objetos:vObjetos,equipo:vEquipo,npc:vNPC,biomas:vBiomas,partida:vPartida,donde:vDonde,ajustes:()=>vAjustes()};

// ---------- fichas
const bloque=(t,...x)=>h('div.blo',h('h3',t),x);
const cab=(en,sub)=>[h('p.ante',sub),h('h2',{id:'ft',tabindex:'-1'},es(en)),igual(en)?null:h('p.en.gr',{lang:'en'},en),PROPIOS.includes(en)?h('p.sub','El juego no tiene nombre en español para esto, o no lo he encontrado: es traducción mía.'):null];
const USOS={};for(const[r,L]of Object.entries(REC))for(const[,,a]of L)for(const[x]of a)(USOS[x]??=new Set).add(r);
const GRUPO={'Any Wood':['Wood','Rich Mahogany'],'Any Iron Bar':['Iron Bar','Lead Bar'],'Any Silver Bar':['Silver Bar','Tungsten Bar'],'Any Adamantite Bar':['Adamantite Bar','Titanium Bar'],'Any Stone Block':['Stone Block'],'Any Emblem':['Warrior Emblem','Ranger Emblem','Sorcerer Emblem','Summoner Emblem'],'Any Counterweight':['Black Counterweight']};
const EST_EXTRA={'Iron Anvil':'o Yunque de plomo (Lead Anvil), o cualquiera mejor','Mythril Anvil':'o Yunque de oricalco (Orichalcum Anvil)','Adamantite Forge':'o Forja de titanio (Titanium Forge)','Demon Altar':'o Altar carmesí (Crimson Altar)','Furnace':'o Forja infernal (Hellforge)','Placed Bottle':'o Mesa de alquimia (Alchemy Table)'};
const usosDe=x=>{const u=new Set(USOS[x]||[]);for(const[g,l]of Object.entries(GRUPO))if(l.includes(x))for(const y of USOS[g]||[])u.add(y);return[...u]};
function receta([n,est,ing]){return h('div.rec',h('p',h('b','Estación: '),nombre(est),EST_EXTRA[est]?h('small',' '+EST_EXTRA[est]):null,n>1?h('small',`. Salen ${n}`):null),h('ul.ing',ing.map(([x,q])=>h('li',h('b',q+' × '),nombre(x),GRUPO[x]&&GRUPO[x].length>1?h('small',' (',GRUPO[x].map((y,i)=>[i?', ':'',nombre(y)]),')'):null))))}
function fItem(x){const[c,f,q,d]=OBJ[x],R=recetasDe(x),U=usosDe(x),en=[];
  EQUIPO.forEach((E,i)=>{for(const k of 'mrgs')if(E[k].flat().includes(x))en.push([i,k])});
  const meta='i:'+x,pk=PICOS.some(p=>p[0]===x),br=Object.entries(BIOMAS).filter(([,b])=>b.b.includes(x)).map(b=>b[0]);
  return[cab(x,`${CAT[c]}. ${FCORTA[f]}`),h('p.lead',rico(q)),
    h('div.acc',casilla('t',x,S.t[x],'Ya lo tengo'),pk?btn(S.pico===x?'Es tu pico actual':'Es mi pico actual','pico','q',{'data-v':x,disabled:S.pico===x}):null,btn(S.metas.includes(meta)?'Quitar de mis metas':'Añadir a mis metas',S.metas.includes(meta)?'quitameta':'meta','q',{'data-v':meta})),
    d||br.length?bloque('Dónde se consigue',d?h('p',rico(d)):null,br.length?h('p',h('b','Biomas: '),br.map((b,i)=>[i?', ':'',nombre(b)])):null):null,
    R.length?bloque(R.length>1?'Cómo se fabrica (una de estas)':'Cómo se fabrica',R.map(receta)):bloque('Cómo se fabrica',h('p',c==='arm'||!d.includes('Se fabrica')?'No se fabrica: se consigue como dice arriba.':'Mira arriba.')),
    U.length?bloque('Se usa para fabricar',fichas(U.slice(0,40))):null,
    en.length?bloque('Recomendado para',h('ul.pts',en.map(([i,k])=>h('li',`${CLASES[k][0]}: ${FASES[i].n.toLowerCase()}`)))):null,
    h('div.row',wiki(x))]}
function fJefe(j){const o=JEFES[j],E=S.c?EQUIPO[o.f][S.c]:null;
  return[cab(j,`Jefe${o.o?' opcional':''}. ${FASES[o.f].n}`),
    h('div.acc',casilla('j',j,S.j[j],'Derrotado'),btn(S.metas.includes('j:'+j)?'Quitar de mis metas':'Añadir a mis metas',S.metas.includes('j:'+j)?'quitameta':'meta','q',{'data-v':'j:'+j})),
    h('dl.datos',h('div',h('dt','Vida del jefe'),h('dd',o.hp)),h('div',h('dt','Tu vida aconsejada'),h('dd'+(S.vida>=o.v?'.bien':''),`${o.v} (tienes ${S.vida})`))),
    bloque('Cómo se invoca',h('p',rico(o.como)),j==='Skeletron'?dondeLo('esq'):null),bloque('Dónde y cuándo',h('p',rico(o.donde))),
    bloque('Preparativos',h('ul.falta',o.p.map(t=>h('li',casilla('h',prepId(j,t),S.h[prepId(j,t)],rico(t))))),),
    bloque('La arena',h('p',rico(o.arena))),bloque('Cómo luchar',h('p',rico(o.lucha))),
    bloque('Equipo recomendado',E?[h('p.sub',`Para ${CLASES[S.c][0].toLowerCase()}:`),fichas(E[0].slice(0,5)),fichas(E[1]),fichas(E[2].slice(0,4)),E[4]?fichas(E[4]):null]:Object.entries(CLASES).map(([k,c])=>[h('h4',c[0]),fichas([...EQUIPO[o.f][k][0].slice(0,3),...EQUIPO[o.f][k][1].slice(0,2)])])),
    bloque('Qué suelta',fichas(o.suelta),o.extra?h('p',rico(o.extra)):null),h('div.row',wiki(j))]}
const fEvento=e=>{const o=EVENTOS[e];return[cab(e,`Evento. ${FASES[o.f].n}`),o.m?h('div.acc',casilla('j',e,S.j[e],'Superado')):null,bloque('Cuándo ocurre',h('p',rico(o.cuando))),bloque('Qué pasa',h('p',rico(o.que))),bloque('Qué te conviene',h('p',rico(o.haz))),h('div.row',wiki(e))]};
const gente=l=>l.length?l.map((n,i)=>[i?', ':'',nombre(n)]):'Nadie';
function fNPC(n){const o=NPC[n],m='n:'+n,ok=PUEDE[n]?.();
  return[cab(n,`NPC. ${FASES[o.f].n}`),h('div.acc',casilla('n',n,S.n[n],'Ya vive aquí'),!S.n[n]?btn(S.metas.includes(m)?'Quitar de mis metas':'Añadir a mis metas',S.metas.includes(m)?'quitameta':'meta','q',{'data-v':m}):null),
    bloque('Qué hace falta para que llegue',h('p',rico(o.q)),n!=='Guide'&&!S.n[n]?h('p.sub',ok?'Por lo que has apuntado, ya puede venir.':'Por lo que has apuntado, todavía no puede venir.'):null,n!=='Guide'?h('p','Y una casa libre. ',h('button.lk',{type:'button','data-a':'ficha','data-k':'ca','data-v':'casa'},'Cómo hacer una casa')):null),
    bloque('Qué ofrece',h('p',rico(o.v)),o.it.length?fichas(o.it):null),
    bloque('Dónde es más feliz',n==='Princess'?h('p','No tiene bioma preferido. No le gusta estar sola: ponle vecinos.'):h('dl.gustos',h('div',h('dt',n==='Santa Claus'?'Bioma que adora':'Bioma que le gusta'),h('dd',nombre(o.b[0]))),h('div',h('dt','Bioma que no'),h('dd',nombre(o.b[1]))),[['Adora vivir con',0],['Le gusta vivir con',1],['No le gusta',2],['Odia a',3]].map(([t,i])=>h('div',h('dt',t),h('dd',gente(o.ve[i])))))),
    h('div.row',btn('Trucos para tenerlos contentos','ficha','q',{'data-k':'fe','data-v':'feliz'}),wiki(n))]}
const fBioma=b=>{const o=BIOMAS[b];return[cab(b,`Bioma. ${es(CAPAS.find(c=>c[0]===o.k)[1])}`),h('p.lead',rico(o.d)),o.b.length?bloque('Qué buscar',fichas(o.b)):null,bloque('Ten en cuenta',h('p',rico(o.x)),h('p.sub',`Mejor a partir de: ${FASES[o.f].n.toLowerCase()}.`)),h('div.row',wiki(b))]};
const fDonde=i=>{const d=DONDE.find(x=>x.i===i);return[h('p.ante','Dónde mirar'),h('h2',{id:'ft',tabindex:'-1'},d.t),h('p.sub',`Sirve para: ${d.q}.`),h('ol.num',d.p.map(x=>h('li',rico(x)))),d.n?h('p.nota',rico(d.n)):null]};
function fFase(i){i=+i;const F1=FASES[i],P=PASOS.filter(p=>p.f===i&&pasoVa(p)),a=P.filter(p=>!pasoHecho(p)),b=P.filter(pasoHecho);
  return[h('p.ante',`Fase ${i+1} de 9. `,rico(F1.c,false)),h('h2',{id:'ft',tabindex:'-1'},F1.n),h('p.lead',rico(F1.t)),a.length?bloque('Por hacer',h('ul.pasos',a.map(pasoFila))):h('p.bien','Todo hecho.'),b.length?bloque('Hecho',h('ul.pasos',b.map(pasoFila))):null]}
const fAntes=()=>{const L=PASOS.filter(p=>p.f<fase()&&pasoVa(p)&&!pasoHecho(p)&&!p.o);return[h('p.ante','Lo siguiente'),h('h2',{id:'ft',tabindex:'-1'},'Pendiente de fases anteriores'),h('p.lead','No es obligatorio. Marca lo que ya hiciste.'),L.length?h('ul.pasos',L.map(pasoFila)):h('p.bien','Nada pendiente.')]};
const fCasa=()=>[h('p.ante','NPC'),h('h2',{id:'ft',tabindex:'-1'},'Cómo hacer una casa válida'),h('ol.num',CASA.map(([t,d])=>h('li',h('b',t+'. '),rico(d)))),h('p.nota','Receta rápida: caja de 10 de ancho por 6 de alto, pared de fondo, antorcha, mesa, silla y puerta.'),h('div.row',btn('Comprobarla en el juego','ficha','',{'data-k':'do','data-v':'casa'}))];
const fFeliz=()=>[h('p.ante','NPC'),h('h2',{id:'ft',tabindex:'-1'},'Tenerlos contentos'),lista(FELIZ.map(rico)),h('div.row',btn('Verlo en el juego','ficha','q',{'data-k':'do','data-v':'feliz'}),btn('Torre de teletransporte','ficha','q',{'data-k':'it','data-v':'Forest Pylon'}))];
const fMas=()=>[h('h2',{id:'ft',tabindex:'-1'},'Más secciones'),h('ul.menu',SEC.filter(x=>RES[x[0]]).map(([k,l])=>h('li',h('button',{type:'button','data-a':'ir','data-v':k,'aria-current':k===sec?'page':null},icono(k),h('span',h('b',l),h('small',RES[k]))))))];
const FICHA={it:fItem,je:fJefe,ev:fEvento,np:fNPC,bi:fBioma,do:fDonde,fa:fFase,an:fAntes,ca:fCasa,fe:fFeliz,ma:fMas};
const fichaVale=x=>Array.isArray(x)&&x.length===2&&({it:OBJ,je:JEFES,ev:EVENTOS,np:NPC,bi:BIOMAS})[x[0]]?Object.hasOwn(({it:OBJ,je:JEFES,ev:EVENTOS,np:NPC,bi:BIOMAS})[x[0]],x[1]):x?.[0]==='do'?DONDE.some(d=>d.i===x[1]):x?.[0]==='fa'?/^[0-8]$/.test(x[1]):['an','ca','fe','ma'].includes(x?.[0]);

// ---------- navegación: cada sección y cada ficha es una entrada del historial, para que Atrás haga lo esperado
let foco=null;
function pintaFicha(alto){
  const f=$('#ficha'),x=pila.at(-1);document.body.classList.toggle('con',!!x);$('#app').inert=!!x;$('#velo').hidden=!x;
  if(!x){if(!f.hidden){f.hidden=true;vacia($('#fc'));foco?.isConnected&&foco.focus({preventScroll:true});foco=null}return}
  const y=$('#fc').scrollTop,nueva=f.hidden||alto;f.hidden=false;$('#fatras').hidden=pila.length<2;
  vacia($('#fc'),FICHA[x[0]](x[1]));$('#fc').scrollTop=nueva?0:y;if(nueva)$('#ft')?.focus({preventScroll:true})}
function cabecera(){
  const f=fase();document.body.dataset.s=sec;
  if($('#arte').dataset.k!==sec){$('#arte').dataset.k=sec;vacia($('#arte'),paisaje(sec))}
  vacia($('#cab'),sec==='ahora'?[h('p.ante',`Fase ${f+1} de 9. `,rico(FASES[f].c,false)),h('h1',FASES[f].n),h('p',rico(FASES[f].t,false)),testigo()]:h('h1',tit(sec)));
  vacia($('#navs'),SEC.map(([k,l])=>h('button'+(BARRA.includes(k)?'':'.pc'),{type:'button','data-a':'ir','data-v':k,'aria-current':k===sec?'page':null},icono(k),h('span',l))),h('button.mv',{type:'button','data-a':'ficha','data-k':'ma','data-v':'mas','aria-current':BARRA.includes(sec)?null:'page'},icono('mas'),h('span',BARRA.includes(sec)?'Más':sec==='biomas'?'Biomas':sec==='donde'?'Dónde':tit(sec))));
  document.title=sec==='ahora'?'Guía Terraria':tit(sec)+' · Guía Terraria'}
function pinta(){cabecera();const a=document.activeElement,id=a?.id,m=a?.dataset?.m,k=a?.dataset?.k;vacia($('#vista'),VISTA[sec]());
  if(!pila.length&&document.activeElement===document.body){const e=id?document.getElementById(id):m?[...document.querySelectorAll('#vista [data-m]')].find(x=>x.dataset.m===m&&x.dataset.k===k):null;e?.focus({preventScroll:true})}}
const estado=()=>({s:sec,p:pila});
function va(k){
  if(!SEC_OK(k))return;const desde=sec,habia=pila.length;
  if(k===desde&&!habia){scrollTo({top:0,behavior:'smooth'});return}
  // desde Ahora se añade una entrada; entre secciones se sustituye, así Atrás siempre lleva a Ahora
  sec=k;pila=[];F.ver=30;
  if(habia||desde==='ahora')history.pushState(estado(),'','#'+k);else history.replaceState(estado(),'','#'+k);
  try{localStorage.setItem(K_SEC,k)}catch{}
  pinta();pintaFicha();scrollTo(0,0)}
function abre(k,v){const x=[k,String(v)];if(!fichaVale(x))return;if(!pila.length)foco=document.activeElement;pila=[...pila,x].slice(-30);history.pushState(estado(),'',location.hash||'#'+sec);pintaFicha(true)}
const cierra=()=>{if(pila.length)history.go(-pila.length)};
addEventListener('popstate',e=>{const st=e.state||{},antes=sec;sec=SEC_OK(st.s)?st.s:'ahora';pila=Array.isArray(st.p)?st.p.filter(fichaVale):[];if(sec!==antes)scrollTo(0,0);pinta();pintaFicha(true)});

// ---------- cambios: siempre guardan
let avT=0;
function aviso(t,boton,fn){const a=$('#av');vacia(a,h('span',t));if(boton){const b=btn(boton,'','q');b.addEventListener('click',()=>{a.hidden=true;fn()});a.append(b)}a.hidden=false;clearTimeout(avT);avT=setTimeout(()=>a.hidden=true,boton?7000:4500)}
function cambia(fn,txt){const antes=JSON.stringify(S),f0=fase();fn();S.ini=1;const ok=guarda();pinta();pintaFicha();
  if(!ok)return aviso('No se ha podido guardar en este dispositivo.');
  const f1=fase(),t=f1>f0?`Guardado. Empieza una fase nueva: ${FASES[f1].n}.`:txt;
  if(t)aviso(t,'Deshacer',()=>{S=sanea(JSON.parse(antes));guarda();pinta();pintaFicha()})}
function alMarcar(e){const{m,k}=e.dataset,si=e.checked;
  cambia(()=>{if(m==='paso')marcaPaso(PASOS.find(p=>p.i===k),si);
    else if(m.startsWith('g:')){const meta=m.slice(2),x=k.split('>')[1],n=recetaDe(k.split('>')[0])?.[2].find(y=>y[0]===x)?.[1];S.g[meta]??={};marca('t',x,n===1&&Object.hasOwn(OBJ,x)?si:!!S.t[x]);if(si)S.g[meta][k]=1;else delete S.g[meta][k]}
    else if(['j','n','h','t'].includes(m))marca(m,k,si)},si?'Guardado en tu progreso.':'Desmarcado.')}
const ACC={
  ir:v=>va(v),ficha:(v,b)=>abre(b.dataset.k,v),jf:v=>{F.jf=v;pinta()},nf:v=>{F.nf=v;pinta()},ec:v=>{F.ec=v;pinta()},ef:v=>{F.ef=Math.min(8,Math.max(0,+v));pinta()},mas_res:()=>{F.ver+=40;pintaRes()},
  jefeok:v=>cambia(()=>marca('j',v,1),`Guardado: ${es(v)} derrotado.`),
  clase:v=>cambia(()=>{S.c=v;F.ec=''},v?`Tu clase: ${CLASES[v][0].toLowerCase()}.`:'Clase sin decidir.'),
  mal:v=>cambia(()=>S.m=v,v?`Tu mundo tiene ${v==='corr'?'Corrupción':'Carmesí'}.`:'Bioma maligno sin decidir.'),
  pico:v=>cambia(()=>S.pico=v,`Tu pico: ${es(v)}.`),
  meta:v=>metaVale(v)&&cambia(()=>{if(!S.metas.includes(v))S.metas.push(v);F.mq=''},`Meta añadida: ${es(v.slice(2))}.`),
  quitameta:v=>cambia(()=>{S.metas=S.metas.filter(x=>x!==v);delete S.g[v]},'Meta quitada.'),
  hola:v=>{S.ini=1;guarda();if(v)va(v);else pinta()},
  cierra:()=>cierra(),atras:()=>history.back()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&b.dataset.a)(ACC[b.dataset.a]||AJ[b.dataset.a])?.(b.dataset.v,b)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.m)alMarcar(t);else if(t.id==='pvida')cambia(()=>S.vida=+t.value,`Vida máxima: ${t.value}.`);else if(t.id==='ppico')cambia(()=>S.pico=t.value,`Tu pico: ${es(t.value)}.`);
  else if(t.id==='ocat'){F.cat=t.value;F.ver=30;pintaRes()}else if(t.id==='ofa'){F.fa=t.value;F.ver=30;pintaRes()}});
document.addEventListener('input',e=>{if(e.target.id==='oq'){F.q=e.target.value;F.ver=30;pintaRes()}if(e.target.id==='mq'){F.mq=e.target.value;buscaMeta()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pila.length&&$('#pregunta').hidden)history.back()});
// Si la guía está abierta en dos pestañas, la otra se pone al día y no pisa lo guardado
addEventListener('storage',e=>{if(e.key===K){S=lee()||NUEVA();pinta();pintaFicha()}});
