// Dibujos propios: cortes del terreno facetados e iconos. Se generan con código, sin imágenes del juego.
const SVG='http://www.w3.org/2000/svg';
const s=(et,a,...hj)=>{const e=document.createElementNS(SVG,et);for(const[k,v]of Object.entries(a||{}))e.setAttribute(k,v);e.append(...hj);return e};
const TRAZO={
 ahora:'M12 2l3 7h7l-5.500 5 2 8L12 17.500 5.500 22l2-8L2 9h7z',
 jefes:'M4 3l4 4h8l4-4v9l-3 6-5 3-5-3-3-6zM8 11l1 3 2-1zM16 11l-1 3-2-1z',
 objetos:'M7 3h10l5 6-10 12L2 9zM7 3l5 6 5-6M2 9h20M12 9v12',
 partida:'M5 21V3l13 4.500L5 12',
 mas:'M4 6h16M4 12h16M4 18h16',
 equipo:'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM12 2v20',
 npc:'M3 11l9-8 9 8M6 9v12h12V9M10 21v-6h4v6',
 biomas:'M2 20l6-11 4 6 3-4 7 9zM16 5l2-2 2 2-2 2z',
 donde:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM15.500 15.500L22 22',
 ajustes:'M4 7h9M17 7h3M4 17h3M11 17h9M13 4.500v5l4-2.500zM11 14.500v5l-4-2.500z'};
const icono=k=>s('svg',{class:'ic',viewBox:'0 0 24 24','aria-hidden':'true'},s('path',{d:TRAZO[k]||TRAZO.mas}));
// Azar con semilla: el mismo dibujo siempre
const azar=n=>()=>((n=Math.imul(n^n>>>15,2246822519)^Math.imul(n^n>>>13,3266489917))>>>0)/4294967296;
// Paisaje de cada sección: capas de arriba abajo, y adorno
const PAISAJE={
 ahora:{c:['#8ec9e0','#5f9c4a','#8a5a36','#6b452b','#4d5566'],a:'isla'},
 jefes:{c:['#2b1d2e','#4a2230','#7a2c26','#c4461f','#f08a24'],a:'pinchos'},
 objetos:{c:['#39415a','#2c3350','#242a45','#1d2239','#171b2f'],a:'gemas'},
 partida:{c:['#c9b28a','#8d6238','#6f4a2c','#575f70','#3c4457'],a:'gemas'},
 equipo:{c:['#4b566b','#3e485d','#333c50','#8a6a24','#5f4a1f'],a:'gemas'},
 npc:{c:['#a9d3dc','#77a95a','#568a45','#7d5535','#5c3f29'],a:'casas'},
 biomas:{c:['#1f4d46','#256152','#1d5146','#4a3a2a','#33424f'],a:'setas'},
 donde:{c:['#cfe6ef','#a8cddd','#7fb0c9','#5688a8','#3c6688'],a:'pinchos'},
 ajustes:{c:['#8d95a5','#727b8e','#5b6478','#474f62','#363d4e'],a:'gemas'}};
function borde(r,y,an,am){const p=[];for(let x=0;x<=1200;x+=an)p.push([x,y+(r()-.5)*am*2]);return p}
const pts=p=>p.map(q=>q.map(n=>Math.round(n)).join(',')).join(' ');
const gema=(x,y,t,c)=>s('g',{transform:`translate(${x|0} ${y|0}) scale(${t.toFixed(2)})`},s('polygon',{points:'-10,-4 -5,-10 5,-10 10,-4 0,10',fill:c}),s('polygon',{points:'-10,-4 -5,-10 0,-4 0,10',fill:'#fff','fill-opacity':'.28'}),s('polygon',{points:'5,-10 10,-4 0,10 0,-4',fill:'#000','fill-opacity':'.16'}));
const GEMAS=['#9b5fd6','#e0a92e','#3f7fdc','#37a566','#d8434b','#dfeaf2','#e07b2c'];
function paisaje(k){
  const P=PAISAJE[k]||PAISAJE.ahora,r=azar(k.length*977+k.charCodeAt(0)*131+7),g=s('svg',{viewBox:'0 0 1200 260',preserveAspectRatio:'xMidYMax slice','aria-hidden':'true'});
  g.append(s('rect',{width:1200,height:260,fill:P.c[0]}));
  if(P.a==='isla'||P.a==='casas'){g.append(s('polygon',{points:'940,38 962,20 990,22 1006,44 996,70 966,78 942,64',fill:'#ffe9a8'}));
    for(let i=0;i<5;i++){const x=r()*1100,y=18+r()*50;g.append(s('polygon',{points:pts([[x,y+14],[x+18,y+2],[x+46,y],[x+70,y+8],[x+92,y+16],[x+60,y+22],[x+20,y+22]]),fill:'#fff','fill-opacity':'.55'}))}}
  if(P.a==='isla')for(const[x,y,t]of[[250,64,1],[700,44,.7]])g.append(s('g',{transform:`translate(${x} ${y}) scale(${t})`},s('polygon',{points:'-70,0 70,0 40,24 8,46 -18,40 -48,20',fill:'#8a5a36'}),s('polygon',{points:'-76,-6 -40,-12 30,-12 76,-6 70,4 -70,4',fill:'#5f9c4a'}),s('polygon',{points:'8,46 40,24 70,0 10,4',fill:'#000','fill-opacity':'.16'})));
  const alt=[0,96,132,176,222];
  for(let i=1;i<5;i++){const b=borde(r,alt[i],60,i===1?12:14);
    g.append(s('polygon',{points:pts([...b,[1200,260],[0,260]]),fill:P.c[i]}));
    // facetas
    for(let q=0;q<b.length-1;q++)if(r()>.45){const[a,c]=[b[q],b[q+1]];g.append(s('polygon',{points:pts([a,c,[a[0]+30+r()*20,a[1]+26+r()*18]]),fill:r()>.5?'#fff':'#000','fill-opacity':(.05+r()*.07).toFixed(2)}))}
    if(i===1&&(P.a==='isla'||P.a==='casas'))for(let q=0;q<9;q++){const x=30+q*132+r()*50,y=100;if(P.a==='casas'&&q%3===1){g.append(s('polygon',{points:pts([[x,y+4],[x,y-30],[x+50,y-30],[x+50,y+4]]),fill:'#e8d6b0'}),s('polygon',{points:pts([[x-8,y-30],[x+25,y-56],[x+58,y-30]]),fill:'#a44a34'}),s('rect',{x:x+18,y:y-20,width:14,height:24,fill:'#6b452b'}))}
      else{const t=20+r()*16;g.append(s('rect',{x:x-3,y:y-t*.5,width:6,height:t*.6,fill:'#5b3d28'}),s('polygon',{points:pts([[x-t*.6,y-t*.45],[x-t*.3,y-t*1.3],[x+t*.35,y-t*1.35],[x+t*.62,y-t*.5]]),fill:'#3f7a3a'}),s('polygon',{points:pts([[x,y-t*.48],[x+t*.35,y-t*1.35],[x+t*.62,y-t*.5]]),fill:'#000','fill-opacity':'.14'}))}}}
  if(P.a==='pinchos')for(let x=10;x<1200;x+=46+r()*50){const l=24+r()*52,w=12+r()*14;g.append(s('polygon',{points:pts([[x-w,0],[x+w,0],[x+r()*6-3,l]]),fill:P.c[1]}),s('polygon',{points:pts([[x,0],[x+w,0],[x,l]]),fill:'#000','fill-opacity':'.15'}))}
  if(P.a==='setas')for(let i=0;i<13;i++){const x=30+i*92+r()*30,y=108+r()*20,t=.7+r()*.9;g.append(s('g',{transform:`translate(${x|0} ${y|0}) scale(${t.toFixed(2)})`},s('polygon',{points:'-3,0 -2,-26 2,-26 4,0',fill:'#c9f0e6'}),s('polygon',{points:'-20,-24 -12,-38 6,-41 19,-30 21,-23',fill:'#46c7b2'}),s('polygon',{points:'6,-41 19,-30 21,-23 2,-24',fill:'#000','fill-opacity':'.15'})))}
  const n=P.a==='gemas'?17:7;for(let i=0;i<n;i++)g.append(gema(30+(i+r()*.7)*1160/n,(P.a==='gemas'?70:165)+r()*(P.a==='gemas'?150:70),.8+r()*1.1,GEMAS[r()*GEMAS.length|0]));
  return g}
