;(()=>{let n=0;const seen={};const send=k=>{k=String(k||'').replace(/\s+/g,' ').slice(0,90);if(!k||n>=5||seen[k]||/ResizeObserver|^Script error|extension:\/\//.test(k))return;seen[k]=1;n++;const o={k};try{if(window.__laReady&&window.LA&&LA.track)LA.track('globe_error',o);else(window.__laq=window.__laq||[]).push(['globe_error',o])}catch(e){}};addEventListener('error',e=>{if(e.filename&&!/brucetools\.com|localhost/.test(e.filename))return;send((e.message||'err')+' @'+String(e.filename||'').split('/').pop().split('?')[0]+':'+(e.lineno||0))});addEventListener('unhandledrejection',e=>{const r=e.reason;send('promise: '+(r&&r.message||r))});const cw=console.warn;console.warn=function(t,e){try{if(e instanceof Error)send('warn '+t+': '+e.message)}catch(_){}return cw.apply(console,arguments)};window.__errSend=send})();
const D=window.WORLDDATA;
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){let a=Array.isArray(r)?r:[r||0];a=a.length===1?[a[0],a[0],a[0],a[0]]:a.length===2?[a[0],a[1],a[0],a[1]]:a.length===3?[a[0],a[1],a[2],a[1]]:a;const m=Math.min(Math.abs(w),Math.abs(h))/2;a=a.map(v=>Math.min(v,m));this.moveTo(x+a[0],y);this.arcTo(x+w,y,x+w,y+h,a[1]);this.arcTo(x+w,y+h,x,y+h,a[2]);this.arcTo(x,y+h,x,y,a[3]);this.arcTo(x,y,x+w,y,a[0]);this.closePath()};
window.__H0=location.hash;window.__Q0=location.search;
// Geodesic hex grid (Goldberg dual of a subdivided icosahedron). Shared by build (node) and the browser.
function makeGrid(f){
  const t=(1+Math.sqrt(5))/2;
  const V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const P=[],key=new Map(),T=[];
  function idx(x,y,z){const n=Math.sqrt(x*x+y*y+z*z);x/=n;y/=n;z/=n;
    const k=((Math.round(x*1e6)+1e6)*2000001+Math.round(y*1e6)+1e6)*2+(Math.round(z*1e6)<0?1:0);let i=key.get(k);
    if(i===undefined){i=P.length/3;key.set(k,i);P.push(x,y,z)}return i}
  for(const [a,b,c] of F){const A=V[a],B=V[b],C=V[c];const g=[];
    for(let i=0;i<=f;i++){g.push([]);for(let j=0;j<=f-i;j++){
      g[i].push(idx(A[0]+(B[0]-A[0])*i/f+(C[0]-A[0])*j/f,A[1]+(B[1]-A[1])*i/f+(C[1]-A[1])*j/f,A[2]+(B[2]-A[2])*i/f+(C[2]-A[2])*j/f))}}
    for(let i=0;i<f;i++)for(let j=0;j<f-i;j++){T.push(g[i][j],g[i+1][j],g[i][j+1]);if(j<f-i-1)T.push(g[i+1][j],g[i+1][j+1],g[i][j+1])}}
  const N=P.length/3,NT=T.length/3;
  // triangle centroids
  const TC=new Float64Array(NT*3);for(let k=0;k<NT;k++){let x=0,y=0,z=0;for(let m=0;m<3;m++){const v=T[k*3+m];x+=P[v*3];y+=P[v*3+1];z+=P[v*3+2]}const n=Math.sqrt(x*x+y*y+z*z);TC[k*3]=x/n;TC[k*3+1]=y/n;TC[k*3+2]=z/n}
  const vt=Array.from({length:N},()=>[]);for(let k=0;k<NT;k++)for(let m=0;m<3;m++)vt[T[k*3+m]].push(k);
  // corners (sorted ccw) and neighbor across edge corner[i]->corner[i+1]
  const corn=[],nb=[];
  for(let v=0;v<N;v++){const px=P[v*3],py=P[v*3+1],pz=P[v*3+2];
    let ux=-py,uy=px,uz=0;if(Math.abs(pz)>0.9){ux=0;uy=-pz;uz=py}let n=Math.sqrt(ux*ux+uy*uy+uz*uz);ux/=n;uy/=n;uz/=n;
    const wx=py*uz-pz*uy,wy=pz*ux-px*uz,wz=px*uy-py*ux;
    const L=vt[v].map(k=>[k,Math.atan2(TC[k*3]*wx+TC[k*3+1]*wy+TC[k*3+2]*wz,TC[k*3]*ux+TC[k*3+1]*uy+TC[k*3+2]*uz)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
    corn.push(L);const nn=[];
    for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];let o=-1;
      for(let m=0;m<3;m++){const w=T[a*3+m];if(w!==v&&(T[b*3]===w||T[b*3+1]===w||T[b*3+2]===w))o=w}nn.push(o)}
    nb.push(nn)}
  return {N,P,TC,corn,nb};
}


const $=id=>document.getElementById(id);
const cv=$('map'),ctx=cv.getContext('2d');let W=0,H=0,DPR=1;
window.__H0=location.hash+'&'+location.search.slice(1);const G=makeGrid(D.f),N=G.N;G.P=Float64Array.from(G.P);
function b64(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
const CC=b64(D.cc),TER=b64(D.ter),ELV=b64(D.elv);const C=D.ctry;const NC=C.length;
const OCEAN=255;
C.forEach((c,i)=>{c.i=i;if(c.pop&&c.area)c.dens=c.pop/c.area});
const byA3={};C.forEach(c=>byA3[c.a3]=c);
const CONT={'Asia':'Asia','Europe':'Europa','Africa':'África','North America':'América del Norte','South America':'América del Sur','Oceania':'Oceanía','Antarctica':'Antártida','Seven seas (open ocean)':'Islas'};
const TCOL={0:'#1d3f5e',1:'#2c6a8a',2:'#9cbf5c',3:'#b9c779',4:'#8fa45a',5:'#4f8a43',6:'#2f7a46',7:'#dcc58e',8:'#b8b18c',9:'#8d8170',10:'#e6edf1',11:'#3f8fbf',13:'#6f9a78'};
const TNAME={0:'Océano',1:'Mar costero',2:'Llanura agrícola',3:'Pradera',4:'Colinas',5:'Bosque',6:'Selva',7:'Desierto',8:'Meseta',9:'Montaña',10:'Nieve y hielo',11:'Lagos',13:'Humedal'};
// city cells
const CITY=new Map();D.cities.forEach(c=>{if(CC[c.k]!==OCEAN||c.cap){const o=CITY.get(c.k);if(!o||o.p<c.p)CITY.set(c.k,c)}});
// ---------- formatting ----------
const __n=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const fmtMoney=v=>{const f=(x,d)=>x.toLocaleString('es-ES',{maximumFractionDigits:d});return v>=1e12?f(v/1e12,2)+' bill. €':v>=1e9?f(v/1e9,v>=1e10?0:1)+' mil M€':f(v/1e6,0)+' M€'};
const fmtPop=v=>v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:v>=1e7?0:1})+' M':Math.round(v).toLocaleString('es-ES');
const fmtUSD=v=>Math.round(v).toLocaleString('es-ES')+' €';const fmtPPP=v=>Math.round(v).toLocaleString('es-ES')+' $ int.';
function ramp(stops,t){t=Math.max(0,Math.min(1,t));const n=stops.length-1,i=Math.min(n-1,Math.floor(t*n)),f=t*n-i;const a=stops[i],b=stops[i+1];return`rgb(${a[0]+(b[0]-a[0])*f|0},${a[1]+(b[1]-a[1])*f|0},${a[2]+(b[2]-a[2])*f|0})`}
const R_GOLD=[[58,40,20],[120,80,25],[190,135,40],[240,195,80],[255,240,170]];
const R_POP=[[30,40,70],[60,60,130],[140,70,150],[220,90,110],[255,170,90],[255,235,170]];
const R_PC=[[40,30,60],[80,50,110],[50,110,140],[70,170,120],[200,220,90],[255,250,180]];
const R_GR=[[150,40,40],[200,110,60],[220,190,110],[150,200,110],[60,170,110],[30,120,160]];
const R_URB=[[70,55,40],[120,95,60],[150,140,110],[110,160,170],[90,170,230],[200,235,255]];
const R_LIFE=[[120,40,50],[180,90,60],[210,170,90],[150,190,110],[80,170,140],[150,230,210]];
const R_CO2=[[40,60,50],[90,110,60],[170,150,60],[210,110,60],[180,50,60],[110,30,50]];
const R_MIL=[[40,40,50],[80,70,60],[140,110,70],[200,140,70],[230,90,60],[255,220,160]];
const R_FERT=[[150,40,70],[200,100,120],[220,190,150],[150,200,150],[60,170,140],[40,110,150]];
const R_UNEMP=[[40,120,120],[110,180,140],[220,210,130],[230,150,80],[200,70,60],[140,30,50]];
const R_IDX=[[150,40,60],[205,95,70],[225,175,95],[175,205,115],[85,175,125],[45,130,150]];
const lg=(v,a,b)=>(Math.log10(Math.max(v,1e-9))-a)/(b-a);
const R_FERTX=[[45,130,150],[85,175,125],[190,200,120],[230,170,90],[205,95,70],[140,40,70]];
const LENSX={rd:{t:"Gasto en I+D",k:'rd',ramp:R_LIFE,norm:v=>v/4,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:2})+' % del PIB',leg:["0 %", "2 %", "4 %+"],src:"Banco Mundial, gasto en I+D (% del PIB), último año (2016–2025)"},old:{t:"Mayores de 65",k:'old',ramp:R_FERTX,norm:v=>(v-2)/28,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["2 %", "16 %", "30 %"],src:"Banco Mundial, población de 65 años o más, 2025"},elec:{t:"Consumo eléctrico",k:'elec',ramp:R_URB,norm:v=>lg(v,1.7,4.4),fmt:v=>Math.round(v).toLocaleString('es-ES')+' kWh/hab.',leg:["50", "1.120", "25.000 kWh"],src:"Banco Mundial, consumo eléctrico anual por habitante, 2024 o 2025"},manf:{t:"Manufactura",k:'manf',ramp:R_GOLD,norm:v=>lg(v,8,12.8),fmt:fmtMoney,leg:["88 M€", "22 mil M€", "5,6 bill. €"],src:"Banco Mundial, valor añadido manufacturero, último año"},pat:{t:"Patentes",k:'pat',ramp:R_PC,norm:v=>lg(v,0.5,6),fmt:v=>Math.round(v).toLocaleString('es-ES'),leg:["3", "1.800", "1 M"],src:"Banco Mundial / OMPI, solicitudes de patentes de residentes, sobre todo 2024"},cereal:{t:"Cereales",k:'cereal',ramp:R_GR,norm:v=>lg(v,4,8.8),fmt:v=>v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:v>=1e8?0:1})+' Mt':v>=1e3?Math.round(v/1e3)+' kt':Math.round(v)+' t',leg:["10 kt", "2,5 Mt", "630 Mt"],src:"Banco Mundial / FAO, producción de cereales, sobre todo 2024"},inf:{t:"Inflación",k:'inf',ramp:R_UNEMP,norm:v=>v/20,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["0 %", "10 %", "20 %+"],src:"Banco Mundial, variación anual de los precios al consumo, sobre todo 2025"},res:{t:"Reservas",k:'res',ramp:R_GOLD,norm:v=>lg(v,8,12.6),fmt:fmtMoney,leg:["88 M€", "18 mil M€", "3,5 bill. €"],src:"Banco Mundial, reservas oficiales totales con oro, sobre todo 2025"},fdi:{t:"IED",k:'fdi',ramp:R_PC,norm:v=>lg(v,7,11.5),fmt:v=>(v<0?'-':'')+fmtMoney(Math.abs(v)),leg:["≤9 M€", "1,6 mil M€", "280 mil M€"],src:"Banco Mundial, entradas netas de inversión extranjera directa; negativo = salida neta, sobre todo 2025"},bal:{t:"Saldo comercial",k:'bal',ramp:R_GR,norm:v=>.5+Math.asinh(v/1e9)/Math.asinh(1e3)/2,fmt:v=>(v<0?'-':'+')+fmtMoney(Math.abs(v)),leg:["déficit 0,9 bill.", "0", "superávit 0,9 bill. €"],src:"Banco Mundial, exportaciones menos importaciones de bienes y servicios, sobre todo 2025"},mort:{t:"Mortalidad infantil",k:'mort',asc:1,ramp:R_IDX,norm:v=>1-lg(v,.3,2.05),fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' ‰',leg:["112 ‰", "15 ‰", "2 ‰"],src:"Banco Mundial, muertes antes de los 5 años por cada 1000 nacidos vivos, 2024"},doc:{t:"Médicos",k:'doc',ramp:R_LIFE,norm:v=>v/6,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:v<1?2:1})+' por 1000 hab.',leg:["0", "3", "6 por 1000 hab."],src:"Banco Mundial / OMS, médicos por cada 1000 habitantes, sobre todo 2022 o 2023"},renew:{t:"Renovables",k:'renew',ramp:R_LIFE,norm:v=>v/90,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["0 %", "45 %", "90 %"],src:"Banco Mundial, parte del consumo final de energía, 2021 o 2022. La leña cuenta, por eso algunos países pobres tienen cifras altas"},art:{t:"Artículos científicos",k:'art',ramp:R_PC,norm:v=>lg(v,.5,6),fmt:v=>Math.round(v).toLocaleString('es-ES'),leg:["3", "1.800", "1 M"],src:"Banco Mundial, artículos de ciencia e ingeniería, repartidos entre países coautores, 2023"},pm:{t:"PM2,5",k:'pm',ramp:R_UNEMP,norm:v=>lg(v,.6,1.9),fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' µg/m³',leg:["4", "18", "80 µg/m³"],src:"Banco Mundial / Global Burden of Disease, PM2,5 medio anual ponderado por población, 2023. Cuanto menos, mejor (guía de la OMS: 5); incluye polvo del desierto"},hex:{t:"Gasto en salud",k:'hex',ramp:R_URB,norm:v=>(v-2)/12,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' % del PIB',leg:["2 %", "8 %", "14 %+"],src:"Banco Mundial / OMS, gasto sanitario público y privado (% del PIB), sobre todo 2023"},edx:{t:"Gasto educativo",k:'edx',ramp:R_LIFE,norm:v=>(v-1)/7,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' % del PIB',leg:["1 %", "4,5 %", "8 %+"],src:"Banco Mundial / UNESCO, gasto público en educación (% del PIB), último año"},ter:{t:"Matrícula univ.",k:'ter',ramp:R_PC,norm:v=>v/100,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["0 %", "50 %", "100 %+"],src:"Banco Mundial / UNESCO, matriculados en educación superior entre la población en edad típica, último año. Puede superar el 100 %"},flp:{t:"Mujeres activas",k:'flp',ramp:R_LIFE,norm:v=>(v-10)/70,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["10 %", "45 %", "80 %"],src:"Banco Mundial / OIT, mujeres de 15 años o más que trabajan o buscan trabajo, sobre todo 2025"},netm:{t:"Migración neta",k:'netm',ramp:R_GR,norm:v=>.5+Math.asinh(v/1e4)/Math.asinh(130)/2,fmt:v=>(v>0?'+':'')+Math.round(v).toLocaleString('es-ES'),leg:["−1,3 M", "0", "+1,3 M"],src:"Banco Mundial / ONU, inmigrantes menos emigrantes, 2023 (los años posteriores son proyecciones y no se usan)"},ovw:{t:"Sobrepeso",k:'ovw',ramp:R_FERTX,norm:v=>(v-20)/60,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["20 %", "50 %", "80 %"],src:"Banco Mundial / OMS, adultos con IMC de 25 o más, incluida la obesidad, 2022"},fst:{t:"Bosques",k:'fst',ramp:R_GR,norm:v=>v/80,fmt:v=>v.toLocaleString('es-ES',{maximumFractionDigits:1})+' %',leg:["0 %", "40 %", "80 %+"],src:"Banco Mundial / FAO, bosque respecto a la superficie terrestre, 2024"}};
const LENS={
 terrain:{t:'Relieve'},
 gdp:{t:'PIB',k:'gdp',ramp:R_GOLD,norm:v=>lg(v,9,13.5),fmt:fmtMoney,leg:['1 mil M€','280 mil M€','28 bill. €']},
 pc:{t:'PIB per cápita',k:'pc',ramp:R_PC,norm:v=>lg(v,2.5,5.1),fmt:fmtUSD,leg:['280 €','16.000 €','110.000 €']},
 pop:{t:'Población',k:'pop',ramp:R_POP,norm:v=>lg(v,5,9.2),fmt:fmtPop,leg:['100.000','10 M','1.500 M']},
 dens:{src:"Banco Mundial; superficie de Canadá, Noruega, Suecia y otros 6: institutos nacionales de estadística",t:'Densidad',k:'dens',ramp:R_POP,norm:v=>lg(v,0,3),fmt:v=>(v<10?v.toFixed(v<.1?2:1):Math.round(v))+' hab./km²',leg:['1','30','1000+ hab./km²']},
 gr:{t:'Crecimiento del PIB',k:'gr',ramp:R_GR,norm:v=>(v+4)/14,fmt:v=>(v>0?'+':'')+v.toFixed(1)+'%',leg:['-4%','+3%','+10%']},
 urb:{t:'Urbanización',k:'urb',ramp:R_URB,norm:v=>(v-15)/85,fmt:v=>v.toFixed(1)+'%',leg:['15%','57%','100%']},
 life:{t:'Esperanza de vida',k:'life',ramp:R_LIFE,norm:v=>(v-55)/30,fmt:v=>v.toFixed(1)+' años',leg:['55','70','85 años']},
 ppp:{t:'PPA per cápita',k:'ppp',ramp:R_PC,norm:v=>lg(v,2.9,5.2),fmt:fmtPPP,leg:['800 $','13.000 $','160.000 $ int.']},
 exp:{t:'Exportaciones',k:'exp',ramp:R_GOLD,norm:v=>lg(v,8,12.6),fmt:fmtMoney,leg:['90 M€','9 mil M€','3,7 bill. €']},
 co2t:{src:"EDGAR, 2024; Serbia: Eurostat",t:'Emisiones de CO₂',k:'co2t',ramp:R_CO2,norm:v=>lg(v,0,4.1),fmt:v=>v>=1000?(v/1000).toLocaleString('es-ES',{maximumFractionDigits:1})+' Gt':v.toLocaleString('es-ES',{maximumFractionDigits:v<10?1:0})+' Mt',leg:['1 Mt','100 Mt','13 Gt']},
 co2:{src:"EDGAR, 2024; Serbia: Eurostat",t:'CO₂ per cápita',k:'co2',ramp:R_CO2,norm:v=>lg(v,-1,1.4),fmt:v=>v.toFixed(1)+' t/hab.',leg:['0,1','1,6','25 t/hab.']},
 net:{t:'Uso de internet',k:'net',ramp:R_URB,norm:v=>(v-10)/90,fmt:v=>v.toFixed(0)+'%',leg:['10%','55%','100%']},
 mil:{t:'Gasto militar',k:'mil',ramp:R_MIL,norm:v=>lg(v,7.5,12.05),fmt:fmtMoney,leg:['28 M€','2.800 M€','0,9 bill. €']},
 fert:{t:'Fecundidad',k:'fert',ramp:R_FERT,norm:v=>(v-0.7)/5,fmt:v=>v.toFixed(2)+' hijos/mujer',leg:['0,7','3,2','5,7']},
 cities:{t:'Ciudades del mundo'},
 gdpT:{t:'PIB en el tiempo',k:'gT',ramp:R_GOLD,norm:v=>lg(v,9,13.5),fmt:fmtMoney,leg:['1 mil M€','280 mil M€','28 bill. €']},
 unemp:{t:'Desempleo',k:'unemp',ramp:R_UNEMP,norm:v=>(v-1)/19,fmt:v=>v.toFixed(1)+'%',leg:['1%','10%','20%+']},
 ...LENSX,
 hap:{t:'Felicidad',k:'hap',ramp:R_IDX,norm:v=>(v-2.5)/5.3,fmt:v=>v.toFixed(2)+'  puntos',leg:['2.5','5.1','7.8  puntos'],grp:1,src:'Informe Mundial de la Felicidad 2026, Gallup 2023–2025, escala 0–10'},
 gpi:{t:'Índice de paz',k:'gpi',asc:1,ramp:R_IDX,norm:v=>1-(v-1.1)/2.3,fmt:v=>v.toFixed(3),leg:['3.4 menos pacífico','2.25','1.1 más pacífico'],src:'Instituto para la Economía y la Paz, Índice de Paz Global 2026; menor = más pacífico'},
 hom:{t:'Tasa de homicidios',k:'hom',asc:1,ramp:R_IDX,norm:v=>1-lg(v,-0.7,1.7),fmt:v=>v.toFixed(v<10?1:0)+' por 100.000 hab.',leg:['50','3.2','0.2 por 100.000 hab.'],src:'UNODC vía Banco Mundial: homicidios intencionales por 100.000 hab.; menor = más seguro'},
 hdi:{t:'Desarrollo humano',k:'hdi',ramp:R_IDX,norm:v=>(v-0.4)/0.57,fmt:v=>v.toFixed(3),leg:['0.40','0.69','0.97'],src:'PNUD, Informe sobre Desarrollo Humano 2025 (datos de 2023)'},
 cpi:{t:'Corrupción (IPC)',k:'cpi',ramp:R_IDX,norm:v=>(v-10)/80,fmt:v=>v+'  puntos',leg:['10','50','90  puntos'],src:'Transparencia Internacional, IPC 2025: 0 = muy corrupto, 100 = muy limpio'},
 efr:{t:'Libertad económica',k:'efr',ramp:R_IDX,norm:v=>(v-35)/50,fmt:v=>v.toFixed(1)+'  puntos',leg:['35','60','85  puntos'],src:'Heritage Foundation, Índice de Libertad Económica 2026, escala 0–100'},
 gini:{t:'Índice de Gini',k:'gini',asc:1,ramp:R_IDX,norm:v=>1-(v-24)/39,fmt:v=>v.toFixed(1),leg:['63 desigual','43','24 más igualitario'],src:'Banco Mundial, índice de Gini (0–100), última encuesta de cada país'},
 wva:{t:'Voz y rendición de cuentas',k:'wva',ramp:R_IDX,norm:v=>(v+2.2)/4,fmt:v=>(v>0?'+':'')+v.toFixed(2),leg:['-2.2','0','+1.8'],src:'Banco Mundial, Indicadores de Gobernanza 2025, aprox. −2,5 a +2,5'},
 wpv:{t:'Estabilidad política',k:'wpv',ramp:R_IDX,norm:v=>(v+2.8)/4.4,fmt:v=>(v>0?'+':'')+v.toFixed(2),leg:['-2.8','-0.6','+1.6'],src:'Banco Mundial, WGI 2025: estabilidad política y ausencia de violencia, aprox. −2,5 a +2,5'}
};
// ranks
for(const L of Object.values(LENS)){if(!L.k)continue;const arr=C.filter(c=>c[L.k]!=null&&c.n>0).sort((a,b)=>L.asc?a[L.k]-b[L.k]:b[L.k]-a[L.k]);L.list=arr;arr.forEach((c,i)=>{(c.rk||(c.rk={}))[L.k]=i+1})}
let lens='terrain';const ccol=new Array(NC);
// ---------- PIB en el tiempo ----------
const TLS={zh:{play:'▶ 播放',pause:'⏸ 暂停',top:'GDP 前十',note:'世界银行现价美元, 按 2025 年汇率折合人民币'},en:{play:'▶ Play',pause:'⏸ Pause',top:'Top 10 GDP',note:'World Bank, current US$'},es:{play:'▶ Reproducir',pause:'⏸ Pausa',top:'10 mayores PIB',note:'Banco Mundial, en € al tipo de 2025'}}[(document.documentElement.lang||'zh').slice(0,2)]||{play:'▶',pause:'⏸',top:'Top 10',note:''};
let TLY=D.tlY||[];let TLYQ=+(new URLSearchParams(location.hash.slice(1)).get('y')||new URLSearchParams(location.search).get('y')||0);let TLK=null,SER=null;const SERK=['pop','pc','life','fert','urb','net','gr','ppp','exp','co2t','co2','mil','unemp','rd','old','elec','manf','pat','cereal','inf','res','fdi','bal','mort','doc','renew','art','pm','hex','edx','ter','flp','netm','ovw','fst'];const TSC={},TSP={},TLG=new Set(['pop','pc','ppp','exp','co2t','co2','mil','elec','manf','pat','cereal','res','art','mort']),TLU=new Set(['pc','exp','mil','manf','res','fdi','bal']);const TLE=(document.documentElement.lang||'').slice(0,2)==='es'?1/1.1306:1;const TLB=new Set(['pop','exp','co2t','mil','manf','pat','cereal','res','art']),TLN={zh:'世行缺当年数据: ',en:'No figure for this year: ',es:'Sin dato de ese año: '}[(document.documentElement.lang||'zh').slice(0,2)]||'';const TLX={zh:'最新',en:'Latest',es:'Último'}[(document.documentElement.lang||'zh').slice(0,2)]||'Latest';let tlT=TLY.length-1,tlPlay=false,tlLast=0;
const TLW={zh:'世界银行历年数据. 缺数的年份沿用该国此前最多 3 年内的数',en:'World Bank, historical data. Gaps use the country’s own figure from up to 3 years earlier',es:'Banco Mundial, serie histórica. Los años sin dato usan la cifra del propio país de hasta 3 años antes'}[(document.documentElement.lang||'zh').slice(0,2)]||'';
function tlSer(){const L=LENS[TLK],k=L.k,d=SER.d[TLK],i=Math.floor(tlT),f=tlT-i,j=Math.min(i+1,TLY.length-1),last=tlT>=TLY.length-1-1e-6,lgI=TLG.has(TLK),mm=TLU.has(TLK)?TLE:1;
 for(const c of C){c.__o||(c.__o={});if(!(k in c.__o))c.__o[k]=c[k]==null?null:c[k];if(last){c[k]=c.__o[k];continue}const s=d[c.a3];if(!s){c[k]=null;continue}const a=s[i]==null?null:s[i],b=s[j]==null?null:s[j];const v=a==null?(f>.5?b:null):b==null?a:(lgI&&a>0&&b>0?Math.exp(Math.log(a)*(1-f)+Math.log(b)*f):a*(1-f)+b*f);c[k]=v==null?null:v*mm}
 const yr=TLY[Math.round(tlT)];$('tlY').textContent=yr;$('tlYear').textContent=yr;$('tlR').value=tlT;
 const all=C.filter(c=>c[k]!=null&&c.n>0).sort((a,b)=>L.asc?a[k]-b[k]:b[k]-a[k]);L.list=all;const top=all.slice(0,10),mx=Math.max(...top.map(c=>Math.abs(c[k])),1e-9);
 // 现在的前十大国里有谁当年没数, 直接写明, 免得误以为榜首就是真第一
 const miss=last||!TLB.has(TLK)?[]:C.filter(c=>c.__o[k]!=null&&c.n>0).sort((a,b)=>b.__o[k]-a.__o[k]).slice(0,10).filter(c=>c[k]==null).slice(0,5).map(c=>c.zh);document.body.classList.toggle('tlpast',!last);
 $('tlTop').innerHTML=`<div style="color:var(--gold2,#ffd86b);margin-bottom:4px">🏆 ${L.t} · ${yr}</div>`+top.map((c,n)=>`<div class="r"><b>${n+1}</b><span>${c.zh}</span><span>${L.fmt(c[k])}</span><i style="width:${Math.abs(c[k])/mx*100}%"></i></div>`).join('')+(miss.length?`<div class="tlm">${TLN}${miss.join(GLI?', ':', ')}</div>`:'')+`<div class="tln" style="opacity:.55;font-size:11px;margin-top:4px">${TLU.has(TLK)?TLS.note+(TLS.note?'<br>':''):''}${TLW}</div>`;
 recolor();draw();if(!tlPlay){legend();if($('rank').style.display==='block')showRank()}if(typeof syncHash==='function')syncHash()}
function tlRestore(){document.body.classList.remove('tlpast');if(!TLK)return;const L=LENS[TLK],k=L.k;for(const c of C)if(c.__o&&k in c.__o){c[k]=c.__o[k];delete c.__o[k]}L.list=C.filter(c=>c[k]!=null&&c.n>0).sort((a,b)=>L.asc?a[k]-b[k]:b[k]-a[k]);TLK=null}
function tlMode(l){tlStop();tlRestore();if(l==='gdpT'){TLY=D.tlY||[];$('tlR').max=Math.max(0,TLY.length-1);tlT=TLY.length-1;tlShow(true);return}
 if(SERK.includes(l)){const go=()=>{if(lens!==l)return;SER=TSC[l];TLK=l;TLY=SER.y;$('tlR').max=TLY.length-1;tlT=TLY.length-1;const ix=TLY.indexOf(TLYQ);TLYQ=0;if(ix>=0)tlT=ix;tlShow(true)};
  if(TSC[l]){go();return}tlShow(false);(TSP[l]||(TSP[l]=fetch(`/map/world/ts/${l}.json`).then(r=>r.json()).then(j=>{j.y=[];for(let y=j.y0;y<=j.n;y++)j.y.push(y);if(j.x)j.y.push(TLX);j.d={[l]:j.d};TSC[l]=j}))).then(go).catch(()=>{delete TSP[l]});return}
 tlShow(false)}
function tlSet(t){tlT=Math.max(0,Math.min(TLY.length-1,t));if(TLK){tlSer();return}const i=Math.floor(tlT),f=tlT-i,j=Math.min(i+1,TLY.length-1);
 for(const c of C){const s=c.gS;if(!s){c.gT=null;continue}const a=s[i],b=s[j];c.gT=a==null?b:b==null?a:Math.exp(Math.log(a)*(1-f)+Math.log(b)*f)}
 const yr=TLY[Math.round(tlT)];$('tlY').textContent=yr;$('tlYear').textContent=yr;$('tlR').value=tlT;
 const all=C.filter(c=>c.gT&&c.n>0).sort((a,b)=>b.gT-a.gT);LENS.gdpT.list=all;const top=all.slice(0,10),mx=top.length?top[0].gT:1;
 $('tlTop').innerHTML=`<div style="color:var(--gold2,#ffd86b);margin-bottom:4px">🏆 ${TLS.top} · ${yr}</div>`+top.map((c,k)=>`<div class="r"><b>${k+1}</b><span>${c.zh}</span><span>${fmtMoney(c.gT)}</span><i style="width:${c.gT/mx*100}%"></i></div>`).join('')+`<div style="opacity:.55;font-size:11px;margin-top:4px">${TLS.note}</div>`;
 if(lens==='gdpT'){recolor();draw();if(!tlPlay)legend()}}
function tlShow(on){document.body.classList.toggle('tlon',on);['tl','tlYear','tlTop'].forEach(id=>$(id).style.display=on?(id==='tl'?'flex':'block'):'none');if(on){tlSet(tlT)}else tlStop()}
function tlStop(){const was=tlPlay;tlPlay=false;$('tlPlay').textContent=TLS.play;if(was&&LENS[lens]&&LENS[lens].k){legend();if($('rank').style.display==='block')showRank()}}
function tlTick(ts){if(!tlPlay)return;if(tlLast){let t=tlT+(ts-tlLast)/700;if(t>=TLY.length-1){t=TLY.length-1;tlSet(t);tlStop();return}tlSet(t)}tlLast=ts;requestAnimationFrame(tlTick)}
// ---------- 世界城市图层 ----------
const GCS={zh:{t:'世界城市',leg:'圆圈大小 = 城市群人口',rank:'世界城市人口排行',pop:'Población',rk:'全球排名',cap:'首都',share:'约占全国人口',other:'其他名称',src:'人口: 联合国《世界城市化展望 2018》城市群口径 2025 年估计; 少数不在其中的城市用维基数据最新市区人口 (标注年份). 各国口径不同, 仅供比较',su:'城市群 · 联合国 2025 年估计',sw:y=>`市区 · 维基数据${y?' '+y+' 年':''}`,so:'城市群 · Natural Earth 估计',tw:'台湾地区',hk:'香港',mo:'澳门'},
 en:{t:'World cities',leg:'Circle size = urban-area population',rank:'World cities by population',pop:'Population',rk:'World rank',cap:'Capital',share:'about of national population',other:'Other name',src:'Population: UN World Urbanization Prospects 2018, urban agglomerations, 2025 estimate; a few cities not covered use the latest city-proper figure from Wikidata (year shown). Definitions differ by country',su:'Urban agglomeration · UN 2025 est.',sw:y=>`City proper · Wikidata${y?' '+y:''}`,so:'Urban area · Natural Earth est.',tw:'Taiwan region',hk:'Hong Kong',mo:'Macao'},
 es:{t:'Ciudades del mundo',leg:'Tamaño = población del área urbana',rank:'Ciudades más pobladas',pop:'Población',rk:'Puesto mundial',cap:'Capital',share:'aprox. de la población del país',other:'Otro nombre',src:'Población: Perspectivas de Urbanización Mundial 2018 de la ONU, aglomeraciones urbanas, estimación 2025; algunas ciudades no incluidas usan la cifra municipal más reciente de Wikidata (con año). Los criterios varían según el país',su:'Aglomeración urbana · ONU, est. 2025',sw:y=>`Municipio · Wikidata${y?' '+y:''}`,so:'Área urbana · est. Natural Earth',tw:'región de Taiwán',hk:'Hong Kong',mo:'Macao'}}[(document.documentElement.lang||'zh').slice(0,2)]||{};
const GLI={zh:0,en:1,es:2}[(document.documentElement.lang||'zh').slice(0,2)]||0;
const GC=(D.gc||[]).map((r,i)=>({n:r[GLI],alt:r[GLI?0:1],a3:r[3],lat:r[4],lon:r[5],p:r[6],cap:r[7],ps:r[8]||'o',rk:i+1}));
const GCCOL={1:'#2d3d4a',2:'#46523f',3:'#4a5440',4:'#4a4d40',5:'#3a4a3a',6:'#344636',7:'#5a5444',8:'#504e46',9:'#4d4943',10:'#6b7177',11:'#2d4a63',13:'#3e4a44'};
const gcR=(p,r)=>1.5+Math.sqrt(p/1e6)*Math.min(r||R,520)/120;
const gcCol=p=>ramp([[255,214,120],[255,160,80],[240,90,70],[200,40,90]],Math.min(1,Math.log10(p/1e6)/1.6));
let GCP=[];
function drawGC(){GCP=[];ctx.save();const big=R>700;
 for(let i=GC.length-1;i>=0;i--){const g=GC[i];const q=geoProj(g.lon,g.lat);if(q[2]<0.08)continue;const r=gcR(g.p);ctx.globalAlpha=.85;ctx.fillStyle=gcCol(g.p);ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=g.cap?'#fff':'rgba(0,0,0,.6)';ctx.lineWidth=g.cap?1.5:1;ctx.stroke();GCP.push([q[0],q[1],r,g])}
 ctx.font='600 12px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textAlign='left';const boxes=[];
 for(const [x,y,r,g] of GCP.slice().reverse()){if(!big&&g.p<6e6&&R<450)continue;const w=ctx.measureText(g.n).width;const bx=x+r+3,by=y-7;if(boxes.some(b=>bx<b[0]+b[2]&&bx+w>b[0]&&by<b[1]+14&&by+14>b[1]))continue;boxes.push([bx,by,w,14]);ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.7)';ctx.strokeText(g.n,bx,y+4);ctx.fillStyle='#fff';ctx.fillText(g.n,bx,y+4)}
 ctx.restore()}
function gcHit(x,y){const r0=cv.getBoundingClientRect();x-=r0.left;y-=r0.top;let best=null,bd=1e9;for(const [px,py,r,g] of GCP){const d=Math.hypot(px-x,py-y);if(d<Math.max(r,7)&&d<bd){bd=d;best=g}}return best}
function gcCountry(g){const m={TWN:GCS.tw,HKG:GCS.hk,MAC:GCS.mo};const c=C.find(c=>c.a3===(m[g.a3]?'CHN':g.a3));return [c,m[g.a3]]}
function gcFly(g){let dl=g.lon-view.lon;dl=((dl+540)%360)-180;fly={t0:performance.now(),l0:view.lon,dl,a0:view.lat,a1:Math.max(-70,Math.min(70,g.lat)),z0:view.z,z1:Math.max(view.z,3)};spin=false;loop()}
function openGC(g){const [c,reg]=gcCountry(g);const p=$('panel');sel=c?c.i:-1;
 let h=`<button class="x" id="pclose">×</button><h2>${g.n}</h2><div class="sub">${c?c.zh:g.a3}${reg?' · '+reg:''}${g.cap?' · ⭐ '+GCS.cap:''}</div>`;
 h+=`<div class="kv"><span>${GCS.pop}</span><span>${fmtPop(g.p)}</span></div><div class="note" style="margin:-4px 0 6px;font-size:11px;opacity:.7">${g.ps==='u'?GCS.su:g.ps[0]==='w'?GCS.sw(g.ps.slice(1)):GCS.so}</div><div class="kv"><span>${GCS.rk}</span><span>#${g.rk} / ${GC.length}</span></div>`;
 if(c&&c.pop&&!reg)h+=`<div class="kv"><span>${GCS.share}</span><span>${Math.min(100,g.p/c.pop*100).toFixed(1)}%</span></div>`;
 if(g.alt&&g.alt!==g.n)h+=`<div class="kv"><span>${GCS.other}</span><span>${g.alt}</span></div>`;
 h+=`<div class="note">${GCS.src}</div>`;p.innerHTML=h;p.style.display='block';document.body.classList.add('po');$('pclose').onclick=closePanel;resize();draw()}
function recolor(){const L=LENS[lens];for(let i=0;i<NC;i++){if(!L.k){ccol[i]=null;continue}const v=C[i][L.k];ccol[i]=v==null?'#3a3f47':ramp(L.ramp,L.norm(v))}}
function cellCol(k){const t=TER[k];if(lens==='cities')return CC[k]===OCEAN?'#16324b':GCCOL[t]||'#3a4450';if(CC[k]===OCEAN)return lens==='terrain'?TCOL[t]:'#1b3a55';if(lens==='terrain')return CITY.has(k)?'#b9a585':TCOL[t];return ccol[CC[k]]}
// ---------- view ----------
const view={lon:105,lat:28,z:1};let baseR=300;
const vel={lon:0,lat:0};let spin=true,lastInteract=0;
const PX=new Float32Array(N),PY=new Float32Array(N),PZ=new Float32Array(N);
const NT=G.TC.length/3,TX=new Float32Array(NT),TY=new Float32Array(NT),TZ=new Float32Array(NT);
let cx=0,cy=0,R=0;
function project(){const l=view.lon*Math.PI/180,p=view.lat*Math.PI/180;const cl=Math.cos(l),sl=Math.sin(l),cp=Math.cos(p),sp=Math.sin(p);R=baseR*view.z;
 const f=(src,X,Y,Z,n)=>{for(let i=0;i<n;i++){const x=src[i*3],y=src[i*3+1],z=src[i*3+2];const x1=x*cl+y*sl,y1=-x*sl+y*cl;const x2=x1*cp+z*sp;if(n===NT&&x2<-0.1){Z[i]=x2;continue}const z2=-x1*sp+z*cp;X[i]=cx+R*y1;Y[i]=cy-R*z2;Z[i]=x2}};
 f(G.P,PX,PY,PZ,N);f(G.TC,TX,TY,TZ,NT)}
function unproject(X,Y){const y1=(X-cx)/R,z2=-(Y-cy)/R,d=y1*y1+z2*z2;if(d>1)return null;const x2=Math.sqrt(1-d);
 const l=view.lon*Math.PI/180,p=view.lat*Math.PI/180;const cl=Math.cos(l),sl=Math.sin(l),cp=Math.cos(p),sp=Math.sin(p);
 const x1=x2*cp-z2*sp,z=x2*sp+z2*cp;return[x1*cl-y1*sl,x1*sl+y1*cl,z]}
// bucket index for picking
const BK=new Map();const bkey=(la,lo)=>(Math.floor((la+90)/3))*200+Math.floor((lo+180)/3);
const LAT=new Float32Array(N),LON=new Float32Array(N);
for(let k=0;k<N;k++){const z=G.P[k*3+2];LAT[k]=Math.asin(Math.max(-1,Math.min(1,z)))*180/Math.PI;LON[k]=Math.atan2(G.P[k*3+1],G.P[k*3])*180/Math.PI;const b=bkey(LAT[k],LON[k]);(BK.get(b)||BK.set(b,[]).get(b)).push(k)}
function nearestCell(v){const la=Math.asin(v[2])*180/Math.PI,lo=Math.atan2(v[1],v[0])*180/Math.PI;let best=-1,bd=-2;
 for(let dy=-1;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){let lo2=lo+dx*3;if(lo2>=180)lo2-=360;if(lo2<-180)lo2+=360;const la2=la+dy*3;if(la2<-90||la2>=90)continue;const L=BK.get(bkey(la2,lo2));if(!L)continue;
  for(const k of L){const d=G.P[k*3]*v[0]+G.P[k*3+1]*v[1]+G.P[k*3+2]*v[2];if(d>bd){bd=d;best=k}}}
 if(Math.abs(la)>80){for(let k=0;k<N;k++){const d=G.P[k*3]*v[0]+G.P[k*3+1]*v[1]+G.P[k*3+2]*v[2];if(d>bd){bd=d;best=k}}}return best}
// ---------- stars ----------
let starC=null;function makeStars(){starC=document.createElement('canvas');starC.width=W*DPR;starC.height=H*DPR;const x=starC.getContext('2d');let s=12345;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<(W*H)/2500;i++){const a=r();x.fillStyle=`rgba(255,${235+r()*20|0},${200+r()*55|0},${0.15+a*0.6})`;const z=(r()<0.05?1.6:0.8)*DPR;x.fillRect(r()*W*DPR,r()*H*DPR,z,z)}}
// ---------- decorations ----------
function rnd(k,i){let h=(k*374761393+i*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function deco(k,x,y,hs){const t=TER[k];
 if(CITY.has(k)&&lens==='terrain'){const n=CITY.get(k).p>8e6?6:4;for(let i=0;i<n;i++){const ox=(rnd(k,i)-0.5)*hs*1.0,w=hs*(0.16+rnd(k,i+1)*0.12),h=hs*(0.25+rnd(k,i+2)*0.6);const oy=hs*0.35+(rnd(k,i+3)-0.5)*hs*0.3;
  ctx.fillStyle=i%2?'#e8dcc2':'#cdbb98';ctx.fillRect(x+ox-w/2,y+oy-h,w,h);ctx.fillStyle='#8a7350';ctx.fillRect(x+ox,y+oy-h,w/2,h)}return}
 if(t===9||t===10){for(let i=0;i<2;i++){const ox=(i-0.5)*hs*0.62+(rnd(k,i)-0.5)*hs*0.2,oy=hs*0.18+(rnd(k,i+3)-0.5)*hs*0.2;const w=hs*(0.55+rnd(k,i+5)*0.25),h=hs*(0.7+rnd(k,i+7)*0.3);
   ctx.fillStyle=t===10?'#c9d3da':'#6f6455';ctx.beginPath();ctx.moveTo(x+ox-w/2,y+oy);ctx.lineTo(x+ox,y+oy-h);ctx.lineTo(x+ox+w/2,y+oy);ctx.fill();
   ctx.fillStyle=t===10?'#ffffff':'#4f463b';ctx.beginPath();ctx.moveTo(x+ox,y+oy-h);ctx.lineTo(x+ox+w/2,y+oy);ctx.lineTo(x+ox+w*0.12,y+oy);ctx.fill();
   if(t===9){ctx.fillStyle='#f4f7fa';ctx.beginPath();ctx.moveTo(x+ox-w*0.16,y+oy-h*0.68);ctx.lineTo(x+ox,y+oy-h);ctx.lineTo(x+ox+w*0.16,y+oy-h*0.68);ctx.fill()}}}
 else if(t===5||t===6){for(let i=0;i<4;i++){const ox=(rnd(k,i)-0.5)*hs*1.1,oy=(rnd(k,i+9)-0.5)*hs*0.9;const r=hs*(0.17+rnd(k,i+2)*0.08);
   ctx.fillStyle='#2f5a2a';ctx.beginPath();ctx.moveTo(x+ox,y+oy-r*2.1);ctx.lineTo(x+ox+r,y+oy+r*0.4);ctx.lineTo(x+ox-r,y+oy+r*0.4);ctx.fill();ctx.fillStyle=t===6?'#4f9a55':'#3f7a37';ctx.beginPath();ctx.moveTo(x+ox,y+oy-r*2.1);ctx.lineTo(x+ox+r*0.2,y+oy+r*0.4);ctx.lineTo(x+ox-r,y+oy+r*0.4);ctx.fill()}}
 else if(t===4){ctx.strokeStyle='rgba(60,70,35,.55)';ctx.lineWidth=Math.max(1,hs*0.06);for(let i=0;i<2;i++){const ox=(i-0.5)*hs*0.7,oy=hs*0.15*(i?-1:1);ctx.beginPath();ctx.arc(x+ox,y+oy+hs*0.2,hs*0.32,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}}
 else if(t===7){ctx.strokeStyle='rgba(160,125,70,.55)';ctx.lineWidth=Math.max(1,hs*0.05);for(let i=0;i<3;i++){const oy=(i-1)*hs*0.35;ctx.beginPath();ctx.moveTo(x-hs*0.5,y+oy);ctx.quadraticCurveTo(x-hs*0.15,y+oy-hs*0.18,x+hs*0.1,y+oy);ctx.quadraticCurveTo(x+hs*0.3,y+oy+hs*0.12,x+hs*0.5,y+oy-hs*0.04);ctx.stroke()}}
 else if(t===2){ctx.strokeStyle='rgba(95,120,40,.45)';ctx.lineWidth=Math.max(1,hs*0.045);const a=rnd(k,1)>0.5?0.5:-0.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(x-hs*0.55,y+i*hs*0.2+a*hs*0.2);ctx.lineTo(x+hs*0.55,y+i*hs*0.2-a*hs*0.2);ctx.stroke()}}
 else if(t===3||t===8){ctx.strokeStyle=t===3?'rgba(110,130,50,.6)':'rgba(120,110,80,.6)';ctx.lineWidth=Math.max(1,hs*0.04);for(let i=0;i<5;i++){const ox=(rnd(k,i)-0.5)*hs*1.1,oy=(rnd(k,i+4)-0.5)*hs*0.9;ctx.beginPath();ctx.moveTo(ox+x-hs*0.06,oy+y);ctx.lineTo(ox+x,oy+y-hs*0.14);ctx.lineTo(ox+x+hs*0.06,oy+y);ctx.stroke()}}}
// ---------- render ----------
let sel=-1,hov=-1;let raf=0;function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
const SPACING=Math.sqrt(4*Math.PI/N);
function cellVisible(k){return PZ[k]>-0.02&&PX[k]>-60&&PX[k]<W+60&&PY[k]>-60&&PY[k]<H+60}
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#05080d';ctx.fillRect(0,0,W,H);
 if(starC){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(starC,0,0);ctx.restore()}
 project();
 // atmosphere
 let g=ctx.createRadialGradient(cx,cy,R*0.98,cx,cy,R*1.12);g.addColorStop(0,'rgba(110,170,230,.45)');g.addColorStop(1,'rgba(110,170,230,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.12,0,7);ctx.fill();
 g=ctx.createRadialGradient(cx-R*0.3,cy-R*0.35,R*0.1,cx,cy,R);g.addColorStop(0,'#24557c');g.addColorStop(1,'#132f49');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();
 const cellPx=R*SPACING;
 // real-earth mode (plus.js): imagery first, data lenses drawn translucent on top
 let REAL=false;if(window.__gReal&&!(typeof GAME!=='undefined'&&GAME))try{REAL=window.__gReal()}catch(e){}
 const DATAL=lens!=='terrain'&&lens!=='cities';
 // group fills
 const groups=new Map();const vis=[];
 for(let k=0;k<N;k++){if(!cellVisible(k))continue;const t=TER[k];if(CC[k]===OCEAN&&t===0)continue;vis.push(k);if(REAL&&(!DATAL||CC[k]===OCEAN))continue;const c=cellCol(k);let a=groups.get(c);if(!a)groups.set(c,a=[]);a.push(k)}
 const FAST=window.__MOV&&cellPx<4.5,hq=cellPx*0.56;
 const poly=FAST?k=>{const z=hq*(0.35+0.65*Math.max(0,PZ[k]));ctx.rect(PX[k]-z,PY[k]-z,z*2,z*2)}:k=>{const L=G.corn[k];ctx.moveTo(TX[L[0]],TY[L[0]]);for(let i=1;i<L.length;i++)ctx.lineTo(TX[L[i]],TY[L[i]]);ctx.closePath()};
 if(REAL)ctx.globalAlpha=0.55;
 for(const [c,a] of groups){ctx.fillStyle=c;for(let s=0;s<a.length;s+=500){ctx.beginPath();for(let j=s;j<Math.min(a.length,s+500);j++)poly(a[j]);ctx.fill()}}
 ctx.globalAlpha=1;
 if(window.__gFill&&!REAL)try{window.__gFill(vis,cellPx,poly)}catch(e){}
 // hex outlines when zoomed
 if(cellPx>9&&!REAL){ctx.strokeStyle='rgba(0,0,0,.13)';ctx.lineWidth=0.6;ctx.beginPath();for(const k of vis)if(CC[k]!==OCEAN)poly(k);ctx.stroke()}
 // decorations
 if(cellPx>(window.__gDecoPx||16)&&lens==='terrain'&&!REAL){const hs=cellPx*0.55;for(const k of (window.__gDecoSort?vis.slice().sort((a,b)=>PY[a]-PY[b]):vis)){if(CC[k]===OCEAN||PZ[k]<0.25)continue;deco(k,PX[k],PY[k],hs)}}
 // borders
 const edge=(k,i)=>{const L=G.corn[k];const a=L[i],b=L[(i+1)%L.length];ctx.moveTo(TX[a],TY[a]);ctx.lineTo(TX[b],TY[b])};
 if(lens!=='hist'){ctx.beginPath();for(const k of vis){const c=CC[k];if(c===OCEAN)continue;const nb=G.nb[k];for(let i=0;i<nb.length;i++){const n=nb[i];if(CC[n]!==c&&CC[n]!==OCEAN&&n>k)edge(k,i)}}
 ctx.strokeStyle=REAL&&!DATAL?'rgba(255,236,190,.5)':lens==='terrain'?'rgba(255,236,190,.75)':'rgba(15,20,25,.85)';ctx.lineWidth=REAL&&!DATAL?Math.max(0.7,Math.min(1.4,cellPx*0.06)):Math.max(0.8,Math.min(2.2,cellPx*0.09));ctx.stroke();}
 // China ten-dash line (official)
 drawDash();
 if(lens==='cities')drawGC();
 // selection / hover outline
 const outline=(ci,col,w)=>{ctx.beginPath();for(const k of vis){if(CC[k]!==ci)continue;const nb=G.nb[k];for(let i=0;i<nb.length;i++)if(CC[nb[i]]!==ci)edge(k,i)}ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()};
 if(hov>=0&&hov!==sel)outline(hov,'rgba(255,255,255,.7)',1.6);
 if(GAME&&GAME.marks)for(const m of GAME.marks){outline(m,'rgba(10,10,10,.8)',4);outline(m,'#ff8a7a',2)}
 if(sel>=0){outline(sel,'rgba(10,10,10,.85)',5);outline(sel,'#ffe08a',2.4)}
 if(window.__gSky)try{window.__gSky(cellPx,vis)}catch(e){}
 // limb shading
 g=ctx.createRadialGradient(cx-R*0.25,cy-R*0.3,R*0.2,cx,cy,R*1.01);g.addColorStop(0,'rgba(255,255,255,.06)');g.addColorStop(0.65,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,5,15,.55)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.005,0,7);ctx.fill();
 if(lens!=='hist')drawLabels(cellPx);
 if(window.__gPost)try{window.__gPost()}catch(e){}
 if(window.__pin)try{drawPin()}catch(e){}
}
function geoProj(lo,la){const v=[Math.cos(la*Math.PI/180)*Math.cos(lo*Math.PI/180),Math.cos(la*Math.PI/180)*Math.sin(lo*Math.PI/180),Math.sin(la*Math.PI/180)];
 const l=view.lon*Math.PI/180,p=view.lat*Math.PI/180;const x1=v[0]*Math.cos(l)+v[1]*Math.sin(l),y1=-v[0]*Math.sin(l)+v[1]*Math.cos(l);const x2=x1*Math.cos(p)+v[2]*Math.sin(p),z2=-x1*Math.sin(p)+v[2]*Math.cos(p);return[cx+R*y1,cy-R*z2,x2]}
function drawDash(){ctx.save();ctx.strokeStyle=lens==='terrain'?'rgba(255,236,190,.9)':'rgba(230,230,230,.9)';ctx.lineWidth=Math.max(1.2,Math.min(2.5,R/250));ctx.lineCap='round';ctx.beginPath();
 for(const l of D.dash){let first=true;for(const [lo,la] of l){const p=geoProj(lo,la);if(p[2]<0){first=true;continue}if(first){ctx.moveTo(p[0],p[1]);first=false}else ctx.lineTo(p[0],p[1])}}ctx.stroke();ctx.restore()}
function drawLabels(cellPx){if(GAME&&!GAME.reveal)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';const boxes=[];
 const free=(x,y,w,h)=>{for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false;boxes.push([x,y,w,h]);return true};
 // cities
 if(cellPx>8&&lens!=='cities'){for(const c of D.cities){if(!c.cap&&cellPx<15)continue;if(!c.cap&&c.p<5e6&&cellPx<26)continue;const p=geoProj(c.lon,c.lat);if(p[2]<0.15||p[0]<0||p[0]>W||p[1]<50||p[1]>H)continue;
   const r=c.cap?3.2:2.4;ctx.fillStyle=c.cap?'#ffe08a':'#fff';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p[0],p[1],r,0,7);ctx.fill();ctx.stroke();
   if(cellPx>11){ctx.font=`${c.cap?600:400} ${Math.min(13,9+cellPx*0.1)|0}px "PingFang SC","Microsoft YaHei",sans-serif`;const w=ctx.measureText(c.n).width;if(free(p[0]+5,p[1]-8,w+4,16)){ctx.textAlign='left';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.strokeText(c.n,p[0]+6,p[1]);ctx.fillStyle=c.cap?'#ffe9b0':'#f2f2f2';ctx.fillText(c.n,p[0]+6,p[1]);ctx.textAlign='center'}}}}
 // countries
 const order=C.filter(c=>c.lk>=0&&c.a3!=='ATA').sort((a,b)=>(b.gdp||0)-(a.gdp||0)+(b.n-a.n)*1e9);
 for(const c of order){const k=c.lk;if(PZ[k]<0.2)continue;const x=PX[k],y=PY[k];if(x<0||x>W||y<50||y>H)continue;const size=Math.sqrt(c.n)*cellPx;if(size<38&&!(c.i===sel))continue;
  const fs=Math.max(11,Math.min(22,size*0.16))|0;ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC","SimSun",serif`;const w=ctx.measureText(c.zh).width;if(!free(x-w/2-3,y-fs/2-2,w+6,fs+4))continue;
  ctx.lineWidth=3.5;ctx.strokeStyle='rgba(10,12,16,.8)';ctx.strokeText(c.zh,x,y);ctx.fillStyle=c.i===sel?'#ffe08a':'#fff5dc';ctx.fillText(c.zh,x,y)}
 ctx.restore()}
// ---------- UI ----------
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx=W/2;cy=(H+46)/2-10;baseR=Math.min(W*0.46,(H-46-80)*0.47);if(panelOpen()){if((W<=900||W<=1000&&(H<=480||H>=W))&&H>480)cy=H*0.3;else cx=(W-350)/2}if(document.body.classList.contains('game'))cy+=(W<=900||W<=1000&&(H<=480||H>=W))?40:70;makeStars();draw()}
addEventListener('resize',resize);
const panelOpen=()=>$('panel').style.display==='block';
function setLens(l){lens=l;tlMode(l);recolor();document.querySelectorAll('#lens button').forEach(b=>{b.classList.toggle('on',b.dataset.l===l);if(b.dataset.l===l&&l!=='terrain')try{b.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}});legend();if($('rank').style.display==='block')showRank();syncHash();draw()}
$('lens').innerHTML=Object.entries(LENS).map(([k,v])=>(v.grp?'<span class="lsep">Índices</span>':'')+`<button data-l="${k}">${v.t}</button>`).join('');
$('lens').onclick=e=>{const b=e.target.closest('button');if(b)setLens(b.dataset.l)};
$('lens').addEventListener('wheel',e=>{const l=$('lens');if(l.scrollWidth>l.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){l.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
function legend(){if(lens==='cities'){$('legend').classList.remove('terr');$('legend').innerHTML=`<div class="t">${GCS.t}</div><div style="display:flex;align-items:flex-end;gap:12px;margin:6px 0">${[1e6,5e6,20e6].map(v=>`<div style="text-align:center"><div style="width:${gcR(v,120)*2}px;height:${gcR(v,120)*2}px;border-radius:50%;background:${gcCol(v)};margin:auto"></div><small>${fmtPop(v)}</small></div>`).join('')}</div><div style="opacity:.7">${GCS.leg}</div>`;return}const L=LENS[lens];$('legend').classList.toggle('terr',!L.k);if(!L.k){$('legend').innerHTML=`<div class="t">Relieve</div><div class="grid">${[2,3,4,5,6,7,8,9,10,13,11].map(t=>`<div><span class="sw" style="background:${TCOL[t]}"></span>${TNAME[t]}</div>`).join('')}</div><div style="margin-top:6px;color:var(--dim)">Las líneas doradas son fronteras; acércate para ver ciudades y relieve</div>`;return}
 const bar=`linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(t=>ramp(L.ramp,t)).join(',')})`;
 $('legend').innerHTML=`<div class="t">${L.t}</div><div class="bar" style="background:${bar}"></div><div class="row"><span>${L.leg[0]}</span><span>${L.leg[1]}</span><span>${L.leg[2]}</span></div><div style="margin-top:6px;color:var(--dim)">Gris = sin datos ·  ${L.list.length}  países y regiones${L.asc?' · ordenado de menor a mayor':''}</div>${L.src?`<div class="lsrc" style="margin-top:4px;color:var(--dim);font-size:11px;max-width:260px">Fuente: ${L.src}</div>`:''}`}
function spark(arr){const v=arr.map(x=>x==null?null:x);const ok=v.filter(x=>x!=null);if(ok.length<2)return'';const mn=Math.min(...ok)*0.95,mx=Math.max(...ok)*1.02;const w=290,h=60;
 const pts=v.map((x,i)=>x==null?null:[10+i*(w-20)/(v.length-1),h-8-(x-mn)/(mx-mn)*(h-20)]).filter(Boolean);
 return`<svg width="${w}" height="${h+14}" viewBox="0 0 ${w} ${h+14}"><polyline fill="none" stroke="#d9b25f" stroke-width="2" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#f3d58c"/>`).join('')}${[2020,2021,2022,2023,2024,2025].map((y,i)=>`<text x="${10+i*(w-20)/5}" y="${h+11}" fill="#9aa3a8" font-size="10" text-anchor="middle">${y}</text>`).join('')}</svg>`}
function kv(label,c,key,fmt){if(c[key]==null)return'';const rk=c.rk&&c.rk[key];const n=LENS[Object.keys(LENS).find(l=>LENS[l].k===key)].list.length;
 return`<div class="kv"><span>${label}</span><span>${fmt(c[key])}${rk?`<i>${rk}/${n}</i>`:''}</span></div>`}
function openPanel(ci){sel=ci;const c=C[ci];const p=$('panel');
 let h=`<button class="x" id="pclose">×</button><h2>${c.zh}</h2><div class="sub">${c.sub} · ${CONT[c.cont]||c.cont}${c.gdpY?` · Año de los datos ${c.gdpY}`:''}</div>`;
 h+=kv('PIB',c,'gdp',fmtMoney)+kv('PIB per cápita',c,'pc',fmtUSD)+kv('PPA per cápita',c,'ppp',fmtPPP)+kv('Población',c,'pop',fmtPop)+(c.area?`<div class="kv"><span>Superficie</span><span>${Math.round(c.area).toLocaleString('es-ES')} km²</span></div>`:'')+kv('Densidad',c,'dens',LENS.dens.fmt)+kv('Crecimiento del PIB',c,'gr',LENS.gr.fmt)+kv('Urbanización',c,'urb',LENS.urb.fmt)+kv('Esperanza de vida',c,'life',LENS.life.fmt)+kv('Exportaciones',c,'exp',fmtMoney)+kv('Emisiones de CO₂',c,'co2t',LENS.co2t.fmt)+kv('CO₂ per cápita',c,'co2',LENS.co2.fmt)+kv('Uso de internet',c,'net',LENS.net.fmt)+kv('Gasto militar',c,'mil',fmtMoney)+(c.milp!=null?`<div class="kv"><span>Gasto militar / PIB</span><span>${c.milp.toFixed(1)}%</span></div>`:'')+kv('Fecundidad',c,'fert',LENS.fert.fmt)+kv('Desempleo',c,'unemp',LENS.unemp.fmt)+Object.keys(LENSX).map(k=>kv(LENS[k].t,c,k,LENS[k].fmt)).join('');
 const IX=['hap','gpi','hom','hdi','cpi','efr','gini','wva','wpv'].map(k=>kv(LENS[k].t,c,k,LENS[k].fmt)).join('');if(IX)h+=`<div class="kv" style="border:none;margin-top:6px"><span style="color:var(--gold)">Índices sociales</span><span></span></div>`+IX;
 if(!c.gdp&&!c.pop)h+=`<div class="note">El Banco Mundial no tiene datos económicos de esta zona.</div>`;
 if(c.gdp&&D.world.gdp)h+=`<div class="note">Parte del PIB mundial  ${(c.gdp/D.world.gdp[1]*100).toFixed(c.gdp/D.world.gdp[1]>0.01?1:2)}%${c.pop?`, de la población mundial  ${(c.pop/D.world.pop[1]*100).toFixed(c.pop/D.world.pop[1]>0.01?1:2)}%`:''}</div>`;
 if(c.gdpS)h+=`<div class="note" style="margin-top:12px;color:var(--gold2)">Evolución del PIB (€ al tipo de 2025)</div>`+spark(c.gdpS);
 if(c.a3==='CHN'&&c.extra){const e=c.extra;const tot=c.gdp+e.HKG.gdp+e.MAC.gdp+e.TWN.gdp,tp=c.pop+e.HKG.pop+e.MAC.pop+e.TWN.pop;
  h+=`<div class="note">Los datos anteriores son de China continental (Banco Mundial). Además:<br>· PIB de Hong Kong ${fmtMoney(e.HKG.gdp)}, población ${fmtPop(e.HKG.pop)}<br>· PIB de Macao ${fmtMoney(e.MAC.gdp)}, población ${fmtPop(e.MAC.pop)}<br>· PIB de la región de Taiwán ${fmtMoney(e.TWN.gdp)}, población ${fmtPop(e.TWN.pop)} (IMF)<br>PIB conjunto aprox. ${fmtMoney(tot)}, población aprox. ${fmtPop(tp)}</div><a class="go" href="/map/en/">Abrir el mapa de ciudades de China →</a>`}
 if(c.a3==='USA')h+=`<a class="go" href="/map/us/en/">Abrir el mapa de EE. UU. →</a>`;
 if(c.a3==='ESP')h+=`<a class="go" href="/map/es/es/">Abrir el mapa de provincias de España →</a>`;
 if(c.a3==='JPN')h+=`<a class="go" href="/map/jp/en/">Abrir el mapa de prefecturas de Japón →</a>`;
 if(c.a3==='FRA')h+=`<a class="go" href="/map/fr/en/">Abrir el mapa de departamentos de Francia →</a>`;
 if(c.a3==='KOR')h+=`<a class="go" href="/map/kr/en/">Abrir el mapa de provincias de Corea →</a>`;
 if(c.a3==='DEU')h+=`<a class="go" href="/map/de/en/">Abrir el mapa de distritos de Alemania →</a>`;
 if(c.a3==='GBR')h+=`<a class="go" href="/map/uk/en/">Abrir el mapa de áreas del Reino Unido →</a>`;
 if(c.a3==='CUB')h+=`<a class="go" href="/map/cu/">Abrir el mapa de Cuba →</a>`;
 if(c.a3==='ZWE')h+=`<a class="go" href="/map/zw/">Abrir el mapa de Zimbabwe →</a>`;
 if(c.a3==='ZMB')h+=`<a class="go" href="/map/zm/">Abrir el mapa de Zambia →</a>`;
 if(c.a3==='UGA')h+=`<a class="go" href="/map/ug/">Abrir el mapa de Uganda →</a>`;
 if(c.a3==='TUN')h+=`<a class="go" href="/map/tn/">Abrir el mapa de Tunisia →</a>`;
 if(c.a3==='TGO')h+=`<a class="go" href="/map/tg/">Abrir el mapa de Togo →</a>`;
 if(c.a3==='TZA')h+=`<a class="go" href="/map/tz/">Abrir el mapa de Tanzania →</a>`;
 if(c.a3==='SDN')h+=`<a class="go" href="/map/sd/">Abrir el mapa de Sudan →</a>`;
 if(c.a3==='ZAF')h+=`<a class="go" href="/map/za/">Abrir el mapa de South Africa →</a>`;
 if(c.a3==='SOM')h+=`<a class="go" href="/map/so/">Abrir el mapa de Somalia →</a>`;
 if(c.a3==='SLE')h+=`<a class="go" href="/map/sl/">Abrir el mapa de Sierra Leone →</a>`;
 if(c.a3==='SEN')h+=`<a class="go" href="/map/sn/">Abrir el mapa de Senegal →</a>`;
 if(c.a3==='RWA')h+=`<a class="go" href="/map/rw/">Abrir el mapa de Rwanda →</a>`;
 if(c.a3==='NGA')h+=`<a class="go" href="/map/ng/">Abrir el mapa de Nigeria →</a>`;
 if(c.a3==='NER')h+=`<a class="go" href="/map/ne/">Abrir el mapa de Niger →</a>`;
 if(c.a3==='NAM')h+=`<a class="go" href="/map/na/">Abrir el mapa de Namibia →</a>`;
 if(c.a3==='MOZ')h+=`<a class="go" href="/map/mz/">Abrir el mapa de Mozambique →</a>`;
 if(c.a3==='MAR')h+=`<a class="go" href="/map/ma/">Abrir el mapa de Morocco →</a>`;
 if(c.a3==='MUS')h+=`<a class="go" href="/map/mu/">Abrir el mapa de Mauritius →</a>`;
 if(c.a3==='MRT')h+=`<a class="go" href="/map/mr/">Abrir el mapa de Mauritania →</a>`;
 if(c.a3==='MLI')h+=`<a class="go" href="/map/ml/">Abrir el mapa de Mali →</a>`;
 if(c.a3==='MWI')h+=`<a class="go" href="/map/mw/">Abrir el mapa de Malawi →</a>`;
 if(c.a3==='MDG')h+=`<a class="go" href="/map/mg/">Abrir el mapa de Madagascar →</a>`;
 if(c.a3==='LBY')h+=`<a class="go" href="/map/ly/">Abrir el mapa de Libya →</a>`;
 if(c.a3==='LBR')h+=`<a class="go" href="/map/lr/">Abrir el mapa de Liberia →</a>`;
 if(c.a3==='LSO')h+=`<a class="go" href="/map/ls/">Abrir el mapa de Lesotho →</a>`;
 if(c.a3==='KEN')h+=`<a class="go" href="/map/ke/">Abrir el mapa de Kenya →</a>`;
 if(c.a3==='GNB')h+=`<a class="go" href="/map/gw/">Abrir el mapa de Guinea-Bissau →</a>`;
 if(c.a3==='GIN')h+=`<a class="go" href="/map/gn/">Abrir el mapa de Guinea →</a>`;
 if(c.a3==='GHA')h+=`<a class="go" href="/map/gh/">Abrir el mapa de Ghana →</a>`;
 if(c.a3==='GMB')h+=`<a class="go" href="/map/gm/">Abrir el mapa de The Gambia →</a>`;
 if(c.a3==='GAB')h+=`<a class="go" href="/map/ga/">Abrir el mapa de Gabon →</a>`;
 if(c.a3==='ETH')h+=`<a class="go" href="/map/et/">Abrir el mapa de Ethiopia →</a>`;
 if(c.a3==='SWZ')h+=`<a class="go" href="/map/sz/">Abrir el mapa de Eswatini →</a>`;
 if(c.a3==='GNQ')h+=`<a class="go" href="/map/gq/">Abrir el mapa de Equatorial Guinea →</a>`;
 if(c.a3==='EGY')h+=`<a class="go" href="/map/eg/">Abrir el mapa de Egypt →</a>`;
 if(c.a3==='DJI')h+=`<a class="go" href="/map/dj/">Abrir el mapa de Djibouti →</a>`;
 if(c.a3==='CIV')h+=`<a class="go" href="/map/ci/">Abrir el mapa de Côte d’Ivoire →</a>`;
 if(c.a3==='COG')h+=`<a class="go" href="/map/cg/">Abrir el mapa de Republic of the Congo →</a>`;
 if(c.a3==='COD')h+=`<a class="go" href="/map/cd/">Abrir el mapa de DR Congo →</a>`;
 if(c.a3==='COM')h+=`<a class="go" href="/map/km/">Abrir el mapa de Comoros →</a>`;
 if(c.a3==='TCD')h+=`<a class="go" href="/map/td/">Abrir el mapa de Chad →</a>`;
 if(c.a3==='CAF')h+=`<a class="go" href="/map/cf/">Abrir el mapa de Central African Republic →</a>`;
 if(c.a3==='CMR')h+=`<a class="go" href="/map/cm/">Abrir el mapa de Cameroon →</a>`;
 if(c.a3==='CPV')h+=`<a class="go" href="/map/cv/">Abrir el mapa de Cabo Verde →</a>`;
 if(c.a3==='BDI')h+=`<a class="go" href="/map/bi/">Abrir el mapa de Burundi →</a>`;
 if(c.a3==='BFA')h+=`<a class="go" href="/map/bf/">Abrir el mapa de Burkina Faso →</a>`;
 if(c.a3==='BWA')h+=`<a class="go" href="/map/bw/">Abrir el mapa de Botswana →</a>`;
 if(c.a3==='BEN')h+=`<a class="go" href="/map/bj/">Abrir el mapa de Benin →</a>`;
 if(c.a3==='AGO')h+=`<a class="go" href="/map/ao/">Abrir el mapa de Angola →</a>`;
 if(c.a3==='DZA')h+=`<a class="go" href="/map/dz/">Abrir el mapa de Algeria →</a>`;
 if(c.a3==='BHR')h+=`<a class="go" href="/map/bh/">Abrir el mapa de Bahrain →</a>`;
 if(c.a3==='QAT')h+=`<a class="go" href="/map/qa/">Abrir el mapa de Qatar →</a>`;
 if(c.a3==='KWT')h+=`<a class="go" href="/map/kw/">Abrir el mapa de Kuwait →</a>`;
 if(c.a3==='OMN')h+=`<a class="go" href="/map/om/">Abrir el mapa de Oman →</a>`;
 if(c.a3==='LBN')h+=`<a class="go" href="/map/lb/">Abrir el mapa de Lebanon →</a>`;
 if(c.a3==='JOR')h+=`<a class="go" href="/map/jo/">Abrir el mapa de Jordan →</a>`;
 if(c.a3==='ARE')h+=`<a class="go" href="/map/ae/">Abrir el mapa de UAE →</a>`;
 if(c.a3==='SAU')h+=`<a class="go" href="/map/sa/">Abrir el mapa de Saudi Arabia →</a>`;
 if(c.a3==='IRQ')h+=`<a class="go" href="/map/iq/">Abrir el mapa de Iraq →</a>`;
 if(c.a3==='IRN')h+=`<a class="go" href="/map/ir/">Abrir el mapa de Iran →</a>`;
 if(c.a3==='BRN')h+=`<a class="go" href="/map/bn/">Abrir el mapa de Brunei →</a>`;
 if(c.a3==='TLS')h+=`<a class="go" href="/map/tl/">Abrir el mapa de Timor-Leste →</a>`;
 if(c.a3==='LAO')h+=`<a class="go" href="/map/la/">Abrir el mapa de Laos →</a>`;
 if(c.a3==='KHM')h+=`<a class="go" href="/map/kh/">Abrir el mapa de Cambodia →</a>`;
 if(c.a3==='MYS')h+=`<a class="go" href="/map/my/">Abrir el mapa de Malaysia →</a>`;
 if(c.a3==='MMR')h+=`<a class="go" href="/map/mm/">Abrir el mapa de Myanmar →</a>`;
 if(c.a3==='THA')h+=`<a class="go" href="/map/th/">Abrir el mapa de Thailand →</a>`;
 if(c.a3==='VNM')h+=`<a class="go" href="/map/vn/">Abrir el mapa de Vietnam →</a>`;
 if(c.a3==='PHL')h+=`<a class="go" href="/map/ph/">Abrir el mapa de Philippines →</a>`;
 if(c.a3==='IDN')h+=`<a class="go" href="/map/id/">Abrir el mapa de Indonesia →</a>`;
 if(c.a3==='AFG')h+=`<a class="go" href="/map/af/">Abrir el mapa de Afghanistan →</a>`;
 if(c.a3==='BTN')h+=`<a class="go" href="/map/bt/">Abrir el mapa de Bhutan →</a>`;
 if(c.a3==='NPL')h+=`<a class="go" href="/map/np/">Abrir el mapa de Nepal →</a>`;
 if(c.a3==='LKA')h+=`<a class="go" href="/map/lk/">Abrir el mapa de Sri Lanka →</a>`;
 if(c.a3==='BGD')h+=`<a class="go" href="/map/bd/">Abrir el mapa de Bangladesh →</a>`;
 if(c.a3==='PAK')h+=`<a class="go" href="/map/pk/">Abrir el mapa de Pakistan →</a>`;
 if(c.a3==='IND')h+=`<a class="go" href="/map/in/">Abrir el mapa de India →</a>`;
 if(c.a3==='ARM')h+=`<a class="go" href="/map/am/">Abrir el mapa de Armenia →</a>`;
 if(c.a3==='TJK')h+=`<a class="go" href="/map/tj/">Abrir el mapa de Tajikistan →</a>`;
 if(c.a3==='TKM')h+=`<a class="go" href="/map/tm/">Abrir el mapa de Turkmenistan →</a>`;
 if(c.a3==='AZE')h+=`<a class="go" href="/map/az/">Abrir el mapa de Azerbaijan →</a>`;
 if(c.a3==='GEO')h+=`<a class="go" href="/map/ge/">Abrir el mapa de Georgia →</a>`;
 if(c.a3==='KGZ')h+=`<a class="go" href="/map/kg/">Abrir el mapa de Kyrgyzstan →</a>`;
 if(c.a3==='UZB')h+=`<a class="go" href="/map/uz/">Abrir el mapa de Uzbekistan →</a>`;
 if(c.a3==='KAZ')h+=`<a class="go" href="/map/kz/">Abrir el mapa de Kazakhstan →</a>`;
 if(c.a3==='MNG')h+=`<a class="go" href="/map/mn/">Abrir el mapa de Mongolia →</a>`;
 if(c.a3==='WSM')h+=`<a class="go" href="/map/ws/">Abrir el mapa de Samoa →</a>`;
 if(c.a3==='VUT')h+=`<a class="go" href="/map/vu/">Abrir el mapa de Vanuatu →</a>`;
 if(c.a3==='SLB')h+=`<a class="go" href="/map/sb/">Abrir el mapa de Solomon Islands →</a>`;
 if(c.a3==='FJI')h+=`<a class="go" href="/map/fj/">Abrir el mapa de Fiji →</a>`;
 if(c.a3==='PNG')h+=`<a class="go" href="/map/pg/">Abrir el mapa de Papua New Guinea →</a>`;
 if(c.a3==='NZL')h+=`<a class="go" href="/map/nz/">Abrir el mapa de Nueva Zelanda →</a>`;
 if(c.a3==='AUS')h+=`<a class="go" href="/map/au/">Abrir el mapa de Australia →</a>`;
 if(c.a3==='SUR')h+=`<a class="go" href="/map/sr/">Abrir el mapa de Surinam →</a>`;
 if(c.a3==='GUY')h+=`<a class="go" href="/map/gy/">Abrir el mapa de Guyana →</a>`;
 if(c.a3==='URY')h+=`<a class="go" href="/map/uy/">Abrir el mapa de Uruguay →</a>`;
 if(c.a3==='PRY')h+=`<a class="go" href="/map/py/">Abrir el mapa de Paraguay →</a>`;
 if(c.a3==='BOL')h+=`<a class="go" href="/map/bo/">Abrir el mapa de Bolivia →</a>`;
 if(c.a3==='ECU')h+=`<a class="go" href="/map/ec/">Abrir el mapa de Ecuador →</a>`;
 if(c.a3==='CHL')h+=`<a class="go" href="/map/cl/">Abrir el mapa de Chile →</a>`;
 if(c.a3==='VEN')h+=`<a class="go" href="/map/ve/">Abrir el mapa de Venezuela →</a>`;
 if(c.a3==='PER')h+=`<a class="go" href="/map/pe/">Abrir el mapa de Perú →</a>`;
 if(c.a3==='COL')h+=`<a class="go" href="/map/co/">Abrir el mapa de Colombia →</a>`;
 if(c.a3==='ARG')h+=`<a class="go" href="/map/ar/">Abrir el mapa de Argentina →</a>`;
 if(c.a3==='BRA')h+=`<a class="go" href="/map/br/">Abrir el mapa de Brasil →</a>`;
 if(c.a3==='DMA')h+=`<a class="go" href="/map/dm/">Abrir el mapa de Dominica →</a>`;
 if(c.a3==='KNA')h+=`<a class="go" href="/map/kn/">Abrir el mapa de Saint Kitts and Nevis →</a>`;
 if(c.a3==='ATG')h+=`<a class="go" href="/map/ag/">Abrir el mapa de Antigua and Barbuda →</a>`;
 if(c.a3==='GRD')h+=`<a class="go" href="/map/gd/">Abrir el mapa de Grenada →</a>`;
 if(c.a3==='VCT')h+=`<a class="go" href="/map/vc/">Abrir el mapa de Saint Vincent and the Grenadines →</a>`;
 if(c.a3==='LCA')h+=`<a class="go" href="/map/lc/">Abrir el mapa de Saint Lucia →</a>`;
 if(c.a3==='BRB')h+=`<a class="go" href="/map/bb/">Abrir el mapa de Barbados →</a>`;
 if(c.a3==='TTO')h+=`<a class="go" href="/map/tt/">Abrir el mapa de Trinidad and Tobago →</a>`;
 if(c.a3==='JAM')h+=`<a class="go" href="/map/jm/">Abrir el mapa de Jamaica →</a>`;
 if(c.a3==='HTI')h+=`<a class="go" href="/map/ht/">Abrir el mapa de Haiti →</a>`;
 if(c.a3==='DOM')h+=`<a class="go" href="/map/do/">Abrir el mapa de República Dominicana →</a>`;
 if(c.a3==='BLZ')h+=`<a class="go" href="/map/bz/">Abrir el mapa de Belize →</a>`;
 if(c.a3==='PAN')h+=`<a class="go" href="/map/pa/">Abrir el mapa de Panamá →</a>`;
 if(c.a3==='CRI')h+=`<a class="go" href="/map/cr/">Abrir el mapa de Costa Rica →</a>`;
 if(c.a3==='NIC')h+=`<a class="go" href="/map/ni/">Abrir el mapa de Nicaragua →</a>`;
 if(c.a3==='SLV')h+=`<a class="go" href="/map/sv/">Abrir el mapa de El Salvador →</a>`;
 if(c.a3==='HND')h+=`<a class="go" href="/map/hn/">Abrir el mapa de Honduras →</a>`;
 if(c.a3==='GTM')h+=`<a class="go" href="/map/gt/">Abrir el mapa de Guatemala →</a>`;
 if(c.a3==='CAN')h+=`<a class="go" href="/map/ca/">Abrir el mapa de Canadá →</a>`;
 if(c.a3==='MEX')h+=`<a class="go" href="/map/mx/">Abrir el mapa de México →</a>`;
 if(c.a3==='ISL')h+=`<a class="go" href="/map/is/">Abrir el mapa de Islandia →</a>`;
 if(c.a3==='BIH')h+=`<a class="go" href="/map/ba/">Abrir el mapa de Bosnia y Herzegovina →</a>`;
 if(c.a3==='MDA')h+=`<a class="go" href="/map/md/">Abrir el mapa de Moldavia →</a>`;
 if(c.a3==='MNE')h+=`<a class="go" href="/map/me/">Abrir el mapa de Montenegro →</a>`;
 if(c.a3==='RUS')h+=`<a class="go" href="/map/ru/">Abrir el mapa de Rusia →</a>`;
 if(c.a3==='UKR')h+=`<a class="go" href="/map/ua/">Abrir el mapa de Ucrania →</a>`;
 if(c.a3==='BLR')h+=`<a class="go" href="/map/by/">Abrir el mapa de Bielorrusia →</a>`;
 if(c.a3==='NOR')h+=`<a class="go" href="/map/no/">Abrir el mapa de Noruega →</a>`;
 if(c.a3==='ALB')h+=`<a class="go" href="/map/al/">Abrir el mapa de Albania →</a>`;
 if(c.a3==='MKD')h+=`<a class="go" href="/map/mk/">Abrir el mapa de Macedonia del Norte →</a>`;
 if(c.a3==='SRB')h+=`<a class="go" href="/map/rs/">Abrir el mapa de Serbia →</a>`;
 if(c.a3==='TUR')h+=`<a class="go" href="/map/tr/">Abrir el mapa de Turquía →</a>`;
 if(c.a3==='CHE')h+=`<a class="go" href="/map/ch/">Abrir el mapa de Suiza →</a>`;
 if(c.a3==='PRT')h+=`<a class="go" href="/map/pt/">Abrir el mapa de Portugal →</a>`;
 if(c.a3==='SVN')h+=`<a class="go" href="/map/si/">Abrir el mapa de Eslovenia →</a>`;
 if(c.a3==='EST')h+=`<a class="go" href="/map/ee/">Abrir el mapa de Estonia →</a>`;
 if(c.a3==='LVA')h+=`<a class="go" href="/map/lv/">Abrir el mapa de Letonia →</a>`;
 if(c.a3==='LTU')h+=`<a class="go" href="/map/lt/">Abrir el mapa de Lituania →</a>`;
 if(c.a3==='GRC')h+=`<a class="go" href="/map/el/">Abrir el mapa de Grecia →</a>`;
 if(c.a3==='HRV')h+=`<a class="go" href="/map/hr/">Abrir el mapa de Croacia →</a>`;
 if(c.a3==='BGR')h+=`<a class="go" href="/map/bg/">Abrir el mapa de Bulgaria →</a>`;
 if(c.a3==='SVK')h+=`<a class="go" href="/map/sk/">Abrir el mapa de Eslovaquia →</a>`;
 if(c.a3==='HUN')h+=`<a class="go" href="/map/hu/">Abrir el mapa de Hungría →</a>`;
 if(c.a3==='FIN')h+=`<a class="go" href="/map/fi/">Abrir el mapa de Finlandia →</a>`;
 if(c.a3==='ROU')h+=`<a class="go" href="/map/ro/">Abrir el mapa de Rumanía →</a>`;
 if(c.a3==='CZE')h+=`<a class="go" href="/map/cz/">Abrir el mapa de Chequia →</a>`;
 if(c.a3==='DNK')h+=`<a class="go" href="/map/dk/">Abrir el mapa de Dinamarca →</a>`;
 if(c.a3==='AUT')h+=`<a class="go" href="/map/at/">Abrir el mapa de Austria →</a>`;
 if(c.a3==='IRL')h+=`<a class="go" href="/map/ie/">Abrir el mapa de Irlanda →</a>`;
 if(c.a3==='SWE')h+=`<a class="go" href="/map/se/">Abrir el mapa de Suecia →</a>`;
 if(c.a3==='BEL')h+=`<a class="go" href="/map/be/">Abrir el mapa de Bélgica →</a>`;
 if(c.a3==='POL')h+=`<a class="go" href="/map/pl/">Abrir el mapa de Polonia →</a>`;
 if(c.a3==='NLD')h+=`<a class="go" href="/map/nl/">Abrir el mapa de Países Bajos →</a>`;
 if(c.a3==='ITA')h+=`<a class="go" href="/map/it/en/">Abrir el mapa de Italia →</a>`;
 p.innerHTML=h;p.style.display='block';document.body.classList.add('po');$('pclose').onclick=closePanel;resize();syncHash();draw()}
function closePanel(){window.__pin=null;$('panel').style.display='none';document.body.classList.remove('po');sel=-1;resize();syncHash();draw()}
function showRank(){if(lens==='cities'){$('rank').innerHTML=`<div class="t"><span>🏆 ${GCS.rank}</span><button id="rclose">×</button></div>`+GC.slice(0,100).map((g,i)=>`<div class="r" data-g="${i}"><b>${i+1}</b><span>${g.n}</span><span>${fmtPop(g.p)}</span></div>`).join('');$('rank').style.display='block';$('rclose').onclick=()=>{$('rank').style.display='none'};$('rank').querySelectorAll('[data-g]').forEach(d=>d.onclick=()=>{const g=GC[+d.dataset.g];gcFly(g);openGC(g);if((W<=900||W<=1000&&(H<=480||H>=W)))$('rank').style.display='none'});return}const L=LENS[lens].k?LENS[lens]:LENS.gdp;$('rank').innerHTML=`<div class="t"><span>🏆 ${L.t} · ranking</span><button id="rclose">×</button></div>`+L.list.map((c,i)=>`<div class="r" data-i="${c.i}"><b>${i+1}</b><span>${c.zh}</span><span>${L.fmt(c[L.k])}</span></div>`).join('');$('rank').style.display='block';$('rclose').onclick=()=>{$('rank').style.display='none'}}
$('rank').onclick=e=>{const r=e.target.closest('.r[data-i]');if(r){const i=+r.dataset.i;flyTo(i);openPanel(i);if((W<=900||W<=1000&&(H<=480||H>=W)))$('rank').style.display='none'}};
$('bRank').onclick=()=>{if($('rank').style.display==='block')$('rank').style.display='none';else showRank()};
$('bSpin').onclick=()=>{spin=!spin;lastInteract=0;loop()};
$('bIn').onclick=()=>zoomTo(view.z*1.5);$('bOut').onclick=()=>zoomTo(view.z/1.5);
function zoomTo(z){view.z=Math.max(0.6,Math.min(14,z));draw()}
// fly
let fly=null;
function flyTo(ci,zm=1){const c=C[ci];if(c.lk<0)return;const k=c.lk;const tz=Math.max(1.05,Math.min(9,2.2*Math.sqrt(500/Math.max(4,c.n))*zm));
 let dl=LON[k]-view.lon;dl=((dl+540)%360)-180;fly={t0:performance.now(),l0:view.lon,dl,a0:view.lat,a1:Math.max(-70,Math.min(70,LAT[k])),z0:view.z,z1:tz};spin=false;loop()}
// interaction
let drag=null,moved=false;const ptrs=new Map();let pinch=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);lastInteract=performance.now();fly=null;
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:view.z};drag=null}else{drag={x:e.clientX,y:e.clientY,t:performance.now()};moved=false;vel.lon=vel.lat=0}
 $('hint').style.opacity=0});
cv.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()];view.z=Math.max(0.6,Math.min(14,pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d));draw();return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;const sc=180/Math.PI/R;
  const dlon=-dx*sc/Math.max(0.3,Math.cos(view.lat*Math.PI/180)),dlat=dy*sc;view.lon=((view.lon+dlon+540)%360)-180;view.lat=Math.max(-85,Math.min(85,view.lat+dlat));
  const now=performance.now(),dt=Math.max(8,now-drag.t);vel.lon=dlon/dt*16;vel.lat=dlat/dt*16;drag.x=e.clientX;drag.y=e.clientY;drag.t=now;cv.classList.add('drag');$('tip').style.display='none';draw();return}
 hover(e)});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(drag&&!moved&&e.type==='pointerup')click(e);if(drag&&moved&&performance.now()-drag.t<80)loop();else{vel.lon=vel.lat=0}drag=null;cv.classList.remove('drag');lastInteract=performance.now()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoomTo(view.z*Math.exp(-e.deltaY*0.0015));lastInteract=performance.now()},{passive:false});
cv.addEventListener('pointerleave',()=>{$('tip').style.display='none';if(hov>=0){hov=-1;draw()}});
function cellAt(e){const v=unproject(e.clientX,e.clientY);return v?nearestCell(v):-1}
function hover(e){if(e.pointerType==='touch')return;if(GAME){$('tip').style.display='none';if(GAME.mode==='find')cv.style.cursor='crosshair';return}const k=cellAt(e);const ci=k>=0&&CC[k]!==OCEAN?CC[k]:-1;if(ci!==hov){hov=ci;draw()}
 if(ci<0){$('tip').style.display='none';cv.style.cursor='grab';return}cv.style.cursor='pointer';const c=C[ci];const L=LENS[lens];
 const city=CITY.get(k);$('tip').innerHTML=`<b style="color:#f3d58c">${c.zh}</b>${L.k&&c[L.k]!=null?` · ${L.t} ${L.fmt(c[L.k])}`:''}<br><span style="color:#9aa3a8">${city?city.n+' · ':''}${TNAME[TER[k]]}${ELV[k]?` · Altitud aprox. ${(ELV[k]*25).toLocaleString()} m`:''}</span>`;
 const t=$('tip');t.style.display='block';t.style.left=Math.min(W-200,e.clientX+14)+'px';t.style.top=(e.clientY+14)+'px'}
function click(e){if(GAME){const v=unproject(e.clientX,e.clientY);if(v)gameClick(v);return}if(lens==='cities'){const h=gcHit(e.clientX,e.clientY);if(h){spin=false;openGC(h);return}}const k=cellAt(e);if(k<0||CC[k]===OCEAN){if(panelOpen())closePanel();return}spin=false;openPanel(CC[k])}
// animation loop (spin / inertia / fly)
let looping=false;function loop(){if(looping)return;looping=true;requestAnimationFrame(step)}
let spT=-1e9;const spinNow=()=>spin&&!drag&&!fly&&performance.now()-spT<900;const COARSE=matchMedia('(pointer:coarse)').matches;function step(now){let active=false;
 if(fly){const t=Math.min(1,(now-fly.t0)/1100),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;view.lon=((fly.l0+fly.dl*e+540)%360)-180;view.lat=fly.a0+(fly.a1-fly.a0)*e;const zmid=Math.min(fly.z0,fly.z1,1)*0.9;view.z=t<.5?fly.z0+(zmid-fly.z0)*(e*2):zmid+(fly.z1-zmid)*((e-.5)*2);if(Math.abs(fly.dl)<25&&Math.abs(fly.a1-fly.a0)<20)view.z=fly.z0+(fly.z1-fly.z0)*e;if(t>=1)fly=null;active=true}
 else if(!drag&&(Math.abs(vel.lon)>0.01||Math.abs(vel.lat)>0.01)){view.lon=((view.lon+vel.lon+540)%360)-180;view.lat=Math.max(-85,Math.min(85,view.lat+vel.lat));vel.lon*=0.94;vel.lat*=0.94;active=true}
 else if(spin&&!drag&&now-lastInteract>2500){let dt=now-spT;if(COARSE&&dt<30){requestAnimationFrame(step);return}if(dt>500)dt=16.7;spT=now;view.lon=((view.lon+0.0036*Math.min(100,dt)+540)%360)-180;active=true}
 else if(spin){requestAnimationFrame(step);return}
 render();if(active){requestAnimationFrame(step)}else looping=false}
// search
const S=$('search'),SG=$('sugg');
S.oninput=()=>{const q=S.value.trim().toLowerCase();if(!q){SG.style.display='none';return}const r=C.filter(c=>c.lk>=0&&(__n(c.zh).includes(__n(q))||c.en.toLowerCase().includes(q)||c.a3.toLowerCase()===q)).slice(0,12);
 SG.innerHTML=r.map(c=>`<div data-i="${c.i}">${c.zh} <span style="color:#9aa3a8">${c.en}</span></div>`).join('')||'<div style="color:#9aa3a8">No encontrado</div>';SG.style.display='block'};
SG.onclick=e=>{const d=e.target.closest('[data-i]');if(!d)return;const i=+d.dataset.i;SG.style.display='none';S.value='';S.blur();flyTo(i);openPanel(i)};
S.onkeydown=e=>{if(e.key==='Enter'){const d=SG.querySelector('[data-i]');if(d)d.click()}};
// hash
function syncHash(){const h=[];if(typeof GAME!=='undefined'&&GAME){history.replaceState(null,'','#game='+GAME.mode);return}if(lens!=='terrain')h.push('l='+lens);if(sel>=0)h.push('c='+C[sel].a3);if(typeof TLK!=='undefined'&&TLK&&tlT<TLY.length-1-1e-6)h.push('y='+TLY[Math.round(tlT)]);if(window.__pin)h.push('place='+encodeURIComponent(window.__pin.name));history.replaceState(null,'',location.pathname+(h.length?'#'+h.join('&'):''))}
function readHash(){const qs=new URLSearchParams(location.search),p=new URLSearchParams(location.hash.slice(1));applyLink(k=>p.get(k)||qs.get(k))}
function applyLink(g,now){const gm=g('game');if(gm==='quiz'||gm==='find'||gm==='daily'){setTimeout(()=>startGame(gm),400);return}
 const nm=s=>String(s||'').trim().toLowerCase().replace(/[\s'’\-·.,() ()]/g,'');
 const l=g('l')||g('lens');if(l){const n=nm(l);const k=LENS[l]?l:Object.keys(LENS).find(k=>nm(k)===n||nm(LENS[k].t)===n);if(k)lens=k}
 let ci=-1;const c=g('c')||g('country');if(c){const u=c.trim().toUpperCase();if(byA3[u])ci=C.indexOf(byA3[u]);else{const n=nm(c);const m=C.find(x=>x.lk>=0&&(nm(x.zh)===n||nm(x.en)===n))||C.find(x=>x.lk>=0&&n.length>=2&&(nm(x.zh).includes(n)||nm(x.en).includes(n)));if(m)ci=C.indexOf(m)}}
 const pl=g('place');let ct=null;if(pl){const n=nm(pl);ct=GC.find(x=>nm(x.n)===n||nm(x.alt)===n)||GC.find(x=>n.length>=2&&(nm(x.n).includes(n)||nm(x.alt).includes(n)))}
 const z=parseFloat(g('zoom')||g('z'));const card=g('card')!=='0';
 if(ct){window.__pin={lat:ct.lat,lon:ct.lon,name:ct.n};const cj=byA3[ct.a3];setTimeout(()=>{if(cj&&card)openPanel(C.indexOf(cj));flyLL(ct.lat,ct.lon,z>0?z:4.5)},now?0:300);return{place:ct.n,country:cj?cj.zh:null,a3:ct.a3,lat:ct.lat,lon:ct.lon,lens}}
 if(ci>=0){if(now)window.__pin=null;setTimeout(()=>{if(card)openPanel(ci);else if(now&&sel>=0)closePanel();flyTo(ci,z>0?z/2.2:1)},now?0:300);return{country:C[ci].zh,en:C[ci].en,a3:C[ci].a3,lens}}else if(z>0){view.z=Math.max(.6,Math.min(9,z));spin=false}return{lens,country:null}}
function flyLL(la,lo,tz){let dl=lo-view.lon;dl=((dl+540)%360)-180;fly={t0:performance.now(),l0:view.lon,dl,a0:view.lat,a1:Math.max(-70,Math.min(70,la)),z0:view.z,z1:Math.max(1.05,Math.min(9,tz))};spin=false;loop()}
function drawPin(){const P=window.__pin;const q=geoProj(P.lon,P.lat);if(q[2]<0.05)return;const x=q[0],y=q[1];ctx.save();ctx.fillStyle='#e0483e';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-18,8,Math.PI*0.8,Math.PI*0.2);ctx.lineTo(x,y);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y-18,3,0,7);ctx.fill();
 ctx.font='bold 15px serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(P.name,x+12,y-18);ctx.fillStyle='#fff3d6';ctx.fillText(P.name,x+12,y-18);ctx.restore()}

// ---------- mini games ----------
let GAME=null;const T=(n,o)=>{try{window.LA&&LA.track&&LA.track(n,o)}catch(e){}};
const CELLS=C.map(()=>[]);for(let k=0;k<N;k++)if(CC[k]!==OCEAN)CELLS[CC[k]].push(k);
const POOL=C.filter(c=>c.n>=4&&c.pop>=3e6&&c.a3!=='ATA'&&c.lk>=0);
const LB_GAME={quiz:'w_quiz',find:'w_find',daily:'w_daily'};
const DAILY_EPOCH=Date.UTC(2026,11,2);function dayNo(){const d=new Date(Date.now()+8*3600e3);return{no:Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-DAILY_EPOCH)/86400e3)+1}}
function lbUid(){try{let u=localStorage.getItem('cnciv_uid');if(!u){u=Math.random().toString(36).slice(2,12)+Date.now().toString(36);localStorage.setItem('cnciv_uid',u)}return u}catch(e){return 'anon'+Math.floor(Math.random()*1e9)}}
const lbName=()=>{try{return localStorage.getItem('cnciv_name')||''}catch(e){return''}};
async function lbToken(game){try{const r=await fetch('/api/lb/start',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game})});return (await r.json()).token||null}catch(e){return null}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function gameMenu(){$('gmenu').innerHTML=`<div class="card"><button class="x" id="gmx">×</button><h3>🎮 Juegos del globo</h3><p>10 preguntas por partida, con ranking de puntuaciones</p>
<button class="big gbadge" style="text-align:center">${__bdgLabel()}</button><a class="big" href="${__DLYU}" style="text-align:center;text-decoration:none;display:block">${__DLYT}</a><button class="big hot" data-m="daily">📅 País del día · n.º  ${dayNo().no} <small>Todos adivinan el mismo país cada día: 6 intentos y una pista más tras cada fallo</small></button>
<button class="big" data-m="quiz">🌍 Adivina el país<small>El globo gira hasta un país resaltado: elige su nombre entre cuatro</small></button>
<button class="big" data-m="find">📍 Encuentra el país<small>Te damos un país y lo tocas en el globo: cuanto más cerca, más puntos</small></button></div>`;$('gmenu').style.display='flex';
 $('gmx').onclick=()=>{$('gmenu').style.display='none'};$('gmenu').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{$('gmenu').style.display='none';startGame(b.dataset.m)})}
$('bGame').onclick=gameMenu;
async function startGame(mode){if(panelOpen())closePanel();$('rank').style.display='none';spin=false;if(mode==='daily')return startDaily();
 const qs=shuffle(POOL.slice()).slice(0,10);GAME={mode,qs,i:-1,score:0,right:0,t0:Date.now(),token:null};document.body.classList.add('game');resize();
 lbToken(LB_GAME[mode]).then(t=>{if(GAME)GAME.token=t});T(mode==='quiz'?'认国家开始':'找国家开始');syncHash();nextQ()}
function exitGame(){GAME=null;sel=-1;document.body.classList.remove('game');$('gbox').style.display='none';syncHash();resize()}
function gHead(){if(GAME.mode==='daily')return`<button class="x" id="gx">×</button><div class="hd"><span>📅 País del día · n.º  ${GAME.no} </span><span> <b>${Math.min(6,GAME.g.length+1)}</b>/6  intentos</span></div>`;return`<button class="x" id="gx">×</button><div class="hd"><span>${GAME.mode==='quiz'?'🌍 Adivina el país':'📍 Encuentra el país'}</span><span> <b>${GAME.i+1}</b>/10  preguntas</span><span>Puntos <b>${GAME.score}</b></span></div>`}
function nextQ(){const g=GAME;g.i++;g.reveal=false;g.done=false;if(g.i>=10)return endGame();const t=g.qs[g.i];
 if(g.mode==='quiz'){sel=t.i;flyTo(t.i,0.5);
  const same=shuffle(POOL.filter(c=>c!==t&&c.cont===t.cont)).slice(0,2);const rest=shuffle(POOL.filter(c=>c!==t&&!same.includes(c))).slice(0,3-same.length);
  const ops=shuffle([t,...same,...rest]);
  $('gbox').innerHTML=gHead()+`<div class="q">¿Qué país está resaltado?</div><div class="ops">${ops.map(c=>`<button data-i="${c.i}">${c.zh}</button>`).join('')}</div><div class="msg"></div>`;
  $('gbox').querySelectorAll('.ops button').forEach(b=>b.onclick=()=>answerQuiz(+b.dataset.i))}
 else{sel=-1;view.z=Math.min(view.z,1.15);draw();$('gbox').innerHTML=gHead()+`<div class="q">Toca en el globo:  <b>${t.zh}</b></div><div class="msg">Gira el globo y toca cuando lo encuentres</div>`}
 $('gbox').style.display='block';$('gx').onclick=()=>{if(confirmExit())exitGame()};draw()}
function confirmExit(){return GAME.mode==='daily'||GAME.i<1||GAME.i>=10||window.confirm('¿Salir de esta partida?')}
function answerQuiz(ci){const g=GAME;if(g.done)return;g.done=true;const t=g.qs[g.i];const ok=ci===t.i;if(ok){g.score++;g.right++}
 $('gbox').querySelectorAll('.ops button').forEach(b=>{const i=+b.dataset.i;if(i===t.i)b.classList.add('ok');else if(i===ci)b.classList.add('no')});
 const m=$('gbox').querySelector('.msg');m.className='msg '+(ok?'ok':'no');m.textContent=(ok?'✓ ✓ ¡Correcto!':'✗ Es '+t.zh+'. ')+(t.gdp?` PIB ${fmtMoney(t.gdp)}, población ${fmtPop(t.pop)}`:'');
 g.reveal=true;draw();nextBtn()}
function nextBtn(){const b=document.createElement('button');b.className='nx';b.textContent=GAME.i>=9?'Ver resultado →':'Siguiente →';b.onclick=nextQ;$('gbox').appendChild(b)}
function gameClick(v){const g=GAME;if(g.mode==='daily'){const k=nearestCell(v);if(k>=0&&CC[k]!==OCEAN)dailyGuess(CC[k]);return}if(g.mode!=='find'||g.done)return;g.done=true;const t=g.qs[g.i];const k=nearestCell(v);
 let best=-2;for(const c of CELLS[t.i]){const d=G.P[c*3]*v[0]+G.P[c*3+1]*v[1]+G.P[c*3+2]*v[2];if(d>best)best=d}
 const hit=k>=0&&CC[k]===t.i;const km=hit?0:Math.round(Math.acos(Math.min(1,best))*6371);const pts=hit?10:Math.max(0,Math.round(10-km/300));
 g.score+=pts;if(hit)g.right++;sel=t.i;g.reveal=true;g.click=v;
 const got=k>=0&&CC[k]!==OCEAN?C[CC[k]].zh:'el mar';
 $('gbox').querySelector('.hd').outerHTML=gHead().replace('<button class="x" id="gx">×</button>','');
 const m=$('gbox').querySelector('.msg');m.className='msg '+(pts>=7?'ok':'no');m.textContent=hit?`✓ ¡En el blanco! +10 puntos`:`Tocaste ${got}; ${t.zh} está a unos  ${km.toLocaleString()}  km, +${pts}  puntos`;
 flyTo(t.i,0.6);nextBtn()}
function endGame(){const g=GAME;const mode=g.mode;const max=mode==='quiz'?10:100;const pct=g.score/max;
 const title=pct>=0.9?'Maestro de la geografía 🏆':pct>=0.7?'Trotamundos ✈️':pct>=0.5?'Amante de los mapas 🗺️':'Explorador novato 🧭';window.__res={k:'sc',score:g.score,max,sub:title};
 T(mode==='quiz'?'认国家完成':'找国家完成',{得分:String(g.score)});
 $('gend').innerHTML=`<div class="card"><button class="x" id="gex">×</button><h3>${mode==='quiz'?'🌍 Adivina el país':'📍 Encuentra el país'} · Resultado</h3><div class="sc">${g.score}<span style="font-size:18px;color:var(--dim)"> / ${max}</span></div><p>${title}  aciertos ${g.right}/10</p>
 <div><input id="gname" maxlength="12" placeholder="Tu apodo" value="${lbName().replace(/"/g,'')}"><button class="btn" id="gsub">Enviar</button></div><div class="msg" id="gmsg" style="font-size:12px;color:var(--dim);margin-top:6px"></div>
 <div class="lb" id="glb">Cargando ranking…</div><div style="margin-top:12px"><button class="btn gcard">🖼 ${__CL.btn}</button><button class="btn" id="gagain">Otra partida</button><button class="btn2" id="gother">Otro juego</button><button class="btn2" id="gquit">Salir</button></div></div>`;
 $('gend').style.display='flex';const close=()=>{$('gend').style.display='none'};
 $('gex').onclick=()=>{close();exitGame()};$('gquit').onclick=()=>{close();exitGame()};$('gagain').onclick=()=>{close();startGame(mode)};$('gother').onclick=()=>{close();startGame(mode==='quiz'?'find':'quiz')};
 const game=LB_GAME[mode],token=g.token,score=g.score,detail=Math.round((Date.now()-g.t0)/1000);
 $('gsub').onclick=async()=>{const name=$('gname').value.trim();if(!name){$('gmsg').textContent='Escribe primero un apodo';return}if(!token){$('gmsg').textContent='El ranking no está disponible ahora';return}
  try{localStorage.setItem('cnciv_name',name)}catch(e){}$('gsub').disabled=true;
  try{const r=await fetch('/api/lb/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game,token,score,detail,name,uid:lbUid()})});const d=await r.json();
   if(d.ok){$('gmsg').textContent=`En el ranking: tu mejor marca  ${d.best}, puesto  ${d.rank}  (de  ${d.total} )`;loadLB(game)}else{$('gmsg').textContent=d.error||'Error al enviar';$('gsub').disabled=false}}catch(e){$('gmsg').textContent='Problema de red, inténtalo de nuevo';$('gsub').disabled=false}};
 loadLB(game);$('gbox').style.display='none'}
async function loadLB(game,period='all'){try{const d=await (await fetch(`/api/lb?game=${game}&period=${period}&uid=${lbUid()}`)).json();const el=$('glb');if(!el)return;
 el.innerHTML='<div style="color:var(--gold2)">🏆 Ranking'+(period==='today'?' · Hoy':'')+'</div>'+(d.top&&d.top.length?d.top.map((r,i)=>`<div class="${r.me?'me':''}"><b>${i+1}</b><span>${String(r.name).replace(/</g,'')}</span><span>${r.score}</span></div>`).join(''):'<div style="color:var(--dim)">Aún no hay nadie: sé el primero</div>')+(d.me&&d.me.rank>20?`<div class="me"><b>${d.me.rank}</b><span>Yo</span><span>${d.me.score}</span></div>`:'')}catch(e){const el=$('glb');if(el)el.textContent='El ranking no está disponible ahora'}}

// ---- 每日一国 ----
function seeded(n){let x=(n*2654435761)>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function dailyTarget(no){const pool=POOL.slice().sort((a,b)=>a.a3<b.a3?-1:1);const r=seeded(20261202);const ord=shuffle2(pool,r);return ord[(no-1)%ord.length]}
function shuffle2(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function capitalOf(c){const x=D.cities.find(z=>z.cap&&z.a3===c.a3);return x?x.n:null}
function domTerrain(c){const h={};for(const k of CELLS[c.i]){const t=TER[k];if(t!==11)h[t]=(h[t]||0)+1}const t=Object.keys(h).sort((a,b)=>h[b]-h[a])[0];return TNAME[t]}
function dailyClues(t){const cap=capitalOf(t);return[
 `En <b>${CONT[t.cont]||t.cont}</b>, población aprox. <b>${fmtPop(t.pop)}</b>`,
 t.gdp?`PIB <b>${fmtMoney(t.gdp)}</b>, per cápita  <b>${fmtUSD(t.pc)}</b>`:`Sin datos de PIB del Banco Mundial`,
 `Superficie aprox.  <b>${t.area?Math.round(t.area).toLocaleString('es-ES'):'?'} km²</b>${t.life?`, esperanza de vida  <b>${t.life.toFixed(1)} años</b>`:''}`,
 `Predomina: <b>${domTerrain(t)}</b>${t.urb?`, urbanización  <b>${t.urb.toFixed(0)}%</b>`:''}`,
 `Su contorno ya aparece en dorado en el globo`,
 cap?`Capital:  <b>${cap}</b>`:`Empieza por <b>${t.zh[0]}</b>`]}
function kmBetween(a,b){const p=a.lk*3,q=b.lk*3;const d=G.P[p]*G.P[q]+G.P[p+1]*G.P[q+1]+G.P[p+2]*G.P[q+2];return Math.round(Math.acos(Math.max(-1,Math.min(1,d)))*6371)}
function arrow(a,b){const la1=LAT[a.lk]*Math.PI/180,la2=LAT[b.lk]*Math.PI/180,dl=(LON[b.lk]-LON[a.lk])*Math.PI/180;const y=Math.sin(dl)*Math.cos(la2),x=Math.cos(la1)*Math.sin(la2)-Math.sin(la1)*Math.cos(la2)*Math.cos(dl);const br=(Math.atan2(y,x)*180/Math.PI+360)%360;return['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'][Math.round(br/45)%8]}
function dState(no){try{return JSON.parse(localStorage.getItem('wciv_daily_'+no)||'null')}catch(e){return null}}
function dSave(){try{localStorage.setItem('wciv_daily_'+GAME.no,JSON.stringify({g:GAME.g.map(c=>c.a3),done:GAME.done,win:GAME.win,sub:GAME.sub}))}catch(e){}}
function startDaily(){const no=dayNo().no;const t=dailyTarget(no);const st=dState(no);
 GAME={mode:'daily',no,t,g:[],marks:[],done:false,win:false,token:null,t0:Date.now(),reveal:false,clues:dailyClues(t)};
 if(st){GAME.g=st.g.map(a=>byA3[a]).filter(Boolean);GAME.done=st.done;GAME.win=st.win;GAME.sub=st.sub}
 GAME.marks=GAME.g.filter(c=>c!==t).map(c=>c.i);document.body.classList.add('game');resize();T('每日一国开始');syncHash();
 if(!GAME.done)lbToken('w_daily').then(tk=>{if(GAME)GAME.token=tk});
 sel=-1;view.z=1;if(GAME.g.length>=4||GAME.done){sel=t.i;flyTo(t.i,0.6);if(!GAME.done&&fly)fly.z1=1.5}else draw();
 if(GAME.done){GAME.reveal=true;dailyEnd()}else renderDaily()}
function renderDaily(){const g=GAME;const n=g.g.length;
 $('gbox').innerHTML=gHead()+`<div class="q">¿Qué país es hoy?</div><div class="clues">${g.clues.slice(0,n+1).map((c,i)=>`<div>${i+1}. ${c}</div>`).join('')}</div>
 <div class="gin"><input id="dIn" placeholder="Escribe un país o tócalo en el globo" autocomplete="off"><button id="dGo">Probar</button><div class="gs" id="dS"></div></div>
 <div class="gl">${g.g.map(c=>`<div><span>✗ ${c.zh}</span><span>${kmBetween(c,g.t).toLocaleString()} km ${arrow(c,g.t)}</span></div>`).join('')}</div>`;
 $('gbox').style.display='block';$('gx').onclick=()=>exitGame();
 const inp=$('dIn'),sg=$('dS');const opts=()=>{const q=inp.value.trim().toLowerCase();if(!q){sg.style.display='none';return[]}const r=C.filter(c=>c.lk>=0&&c.a3!=='ATA'&&(__n(c.zh).includes(__n(q))||c.en.toLowerCase().startsWith(q))).slice(0,8);sg.innerHTML=r.map(c=>`<div data-i="${c.i}">${c.zh}</div>`).join('');sg.style.display=r.length?'block':'none';return r};
 inp.oninput=opts;sg.onclick=e=>{const d=e.target.closest('[data-i]');if(d)dailyGuess(+d.dataset.i)};
 const go=()=>{const r=opts();const ex=C.find(c=>c.zh===inp.value.trim());if(ex)dailyGuess(ex.i);else if(r.length)dailyGuess(r[0].i)};$('dGo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()}}
function dailyGuess(ci){const g=GAME;if(g.done)return;const c=C[ci];if(g.g.includes(c))return;g.g.push(c);
 if(c===g.t){g.done=true;g.win=true}else{g.marks.push(ci);if(g.g.length>=6)g.done=true}
 if(g.g.length===4&&!g.done){sel=g.t.i;flyTo(g.t.i);if(fly)fly.z1=1.5}
 dSave();if(g.done){g.reveal=true;sel=g.t.i;flyTo(g.t.i,0.6);T('每日一国完成',{结果:g.win?String(g.g.length):'X'});dailyEnd()}else{draw();renderDaily()}}
function dailyEnd(){const g=GAME;const score=g.win?7-g.g.length:0;const squares=g.g.map(c=>c===g.t?'🟩':'🟥').join('');window.__res={k:'daily',no:g.no,win:g.win,n:g.g.length,sq:g.g.map(c=>c===g.t?'🟩':'🟥')};
 const share=`🌏 Globo Civ · País del día n.º ${g.no} ${g.win?g.g.length:'X'}/6\n${squares}\nbrucetools.com/map/world/#game=daily`;
 $('gbox').style.display='none';
 $('gend').innerHTML=`<div class="card"><button class="x" id="gex">×</button><h3>📅 País del día · n.º  ${g.no} </h3><p style="margin:2px 0">La respuesta de hoy</p><div class="sc" style="font-size:34px">${g.t.zh}</div>
 <p>${g.win?` ${g.g.length}  intentos: ¡acertado!${squares}`:`6  intentos sin acertar ${squares}`}<br>${g.t.gdp?`PIB ${fmtMoney(g.t.gdp)} · `:''}Población ${fmtPop(g.t.pop)}  Mañana, un país nuevo</p>
 ${g.sub?'<div class="msg" style="font-size:12px;color:var(--dim)">Resultado de hoy enviado</div>':`<div><input id="gname" maxlength="12" placeholder="Tu apodo" value="${lbName().replace(/"/g,'')}"><button class="btn" id="gsub">Enviar</button></div><div class="msg" id="gmsg" style="font-size:12px;color:var(--dim);margin-top:6px"></div>`}
 <div class="lb" id="glb">Cargando ranking…</div><div style="margin-top:12px"><button class="btn gcard">🖼 ${__CL.btn}</button><a class="btn" href="${__DLYU}" style="text-decoration:none">${__DLYT}</a><button class="btn" id="gcopy">Copiar resultado</button><button class="btn2" id="gpanel">Ver${g.t.zh}datos</button><button class="btn2" id="gquit">Salir</button></div></div>`;
 $('gend').style.display='flex';const close=()=>{$('gend').style.display='none'};
 $('gex').onclick=()=>{close();exitGame()};$('gquit').onclick=()=>{close();exitGame()};
 $('gpanel').onclick=()=>{const i=g.t.i;close();exitGame();flyTo(i);openPanel(i)};
 $('gcopy').onclick=async()=>{try{await navigator.clipboard.writeText(share);$('gcopy').textContent='Copiado ✓'}catch(e){window.prompt('Copia el texto',share)}};
 if(!g.sub){const token=g.token,detail=Math.round((Date.now()-g.t0)/1000);
  $('gsub').onclick=async()=>{const name=$('gname').value.trim();if(!name){$('gmsg').textContent='Escribe primero un apodo';return}if(!GAME||!GAME.token){$('gmsg').textContent='Ranking no disponible; tu resultado se guarda, recarga para reintentar';return}
   try{localStorage.setItem('cnciv_name',name)}catch(e){}$('gsub').disabled=true;
   try{const r=await fetch('/api/lb/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game:'w_daily',token:GAME.token,score,detail,name,uid:lbUid()})});const d=await r.json();
    if(d.ok||/已经提交/.test(d.error||'')){GAME.sub=true;dSave();$('gmsg').textContent=d.ok?`En el ranking: hoy puesto  ${d.rank}  (de  ${d.total} )`:'El resultado de hoy ya se envió';loadLB('w_daily','today')}else{$('gmsg').textContent=d.error||'Error al enviar';$('gsub').disabled=false}}catch(e){$('gmsg').textContent='Problema de red, inténtalo de nuevo';$('gsub').disabled=false}}}
 loadLB('w_daily','today')}
// stats
$('sG').textContent=fmtMoney(D.world.gdp[1]);$('sP').textContent=fmtPop(D.world.pop[1]);$('sN').textContent=C.filter(c=>c.lk>=0&&c.a3!=='ATA').length;
$('tlR').max=Math.max(0,TLY.length-1);$('tlPlay').textContent=TLS.play;$('tlPlay').onclick=()=>{if(tlPlay){tlStop();return}if(tlT>=TLY.length-1)tlSet(0);tlPlay=true;tlLast=0;$('tlPlay').textContent=TLS.pause;requestAnimationFrame(tlTick)};$('tlR').oninput=e=>{tlStop();tlSet(+e.target.value)};
readHash();recolor();setLens(lens);resize();loop();
// ---------- public API for AI agents / automation (window.globeAPI, WebMCP) ----------
(()=>{const mk=o=>k=>{const v=o&&o[k];return v==null||v===''?null:String(v)};
 const stat=c=>{const r={a3:c.a3,name:c.zh,name_en:c.en,continent:c.cont};for(const k of Object.keys(LENS)){const L=LENS[k];if(L.k&&c[L.k]!=null)r[k]={label:L.t,value:c[L.k],text:L.fmt?L.fmt(c[L.k]):String(c[L.k]),year:c[L.k+'Y']||null}}return r};
 const find=q=>{const n=String(q||'').trim().toLowerCase();if(!n)return null;return byA3[n.toUpperCase()]||C.find(c=>c.zh.toLowerCase()===n||c.en.toLowerCase()===n)||C.find(c=>n.length>=2&&(c.zh.toLowerCase().includes(n)||c.en.toLowerCase().includes(n)))};
 const api={version:1,
  lenses:()=>Object.keys(LENS).filter(k=>!['gdpT'].includes(k)).map(k=>({id:k,label:LENS[k].t})),
  locate:async(o={})=>{if(o.real!=null&&window.__realSet)window.__realSet(!!o.real);const r=applyLink(mk(o),true);setLens(lens);await new Promise(f=>setTimeout(f,60));syncHash();return Object.assign(r,{url:location.href})},
  inspect:q=>{const c=find(q);return c?stat(c):null},
  search:q=>{const n=String(q||'').trim().toLowerCase();if(!n)return[];return C.filter(c=>c.lk>=0&&(c.zh.toLowerCase().includes(n)||c.en.toLowerCase().includes(n)||c.a3.toLowerCase()===n)).slice(0,10).map(c=>({type:'country',a3:c.a3,name:c.zh,name_en:c.en})).concat(GC.filter(x=>x.n.toLowerCase().includes(n)||String(x.alt).toLowerCase().includes(n)).slice(0,10).map(x=>({type:'city',name:x.n,alt:x.alt,a3:x.a3,lat:x.lat,lon:x.lon,population:x.p})))},
  view:()=>({lon:view.lon,lat:view.lat,zoom:view.z,lens,selected:sel>=0?C[sel].a3:null,url:location.href})};
 window.globeAPI=api;
 try{const mc=navigator.modelContext;if(mc){const tools=[
  {name:'globe_locate',description:'Rotate the Civ Globe to a country or city, switch the data layer (lens) and open the data card. Accepts Chinese or English names / ISO3 codes.',inputSchema:{type:'object',properties:{country:{type:'string'},place:{type:'string',description:'major world city'},lens:{type:'string',description:'gdp, pc, ppp, pop, dens, gr, urb, life, exp, co2t, co2, net, mil, fert, unemp, rd (R&D % of GDP), old (aged 65+), elec (electricity per person), manf (manufacturing), pat (patents), cereal, inf (inflation), res (foreign reserves), fdi (foreign direct investment inflows), bal (trade balance), mort (under-5 mortality), doc (doctors per 1,000), renew (renewable energy share), art (scientific articles), pm (PM2.5 exposure), hex (health spending % of GDP), edx (public education spending % of GDP), ter (tertiary gross enrolment), flp (female labour participation), netm (net migration), ovw (adult overweight), fst (forest cover), hap (happiness), gpi (peace), hom (homicide), hdi, cpi (corruption), efr (economic freedom), gini, wva (voice & accountability), wpv (political stability), cities, terrain'},real:{type:'boolean',description:'NASA satellite imagery with live day/night'},zoom:{type:'number'}}},execute:async a=>({content:[{type:'text',text:JSON.stringify(api.locate(a))}]})},
  {name:'globe_inspect',description:'Return all statistics (World Bank WDI etc.) the globe shows for one country.',inputSchema:{type:'object',properties:{country:{type:'string'}},required:['country']},execute:async a=>({content:[{type:'text',text:JSON.stringify(api.inspect(a.country))}]})}];
  if(mc.provideContext)mc.provideContext({tools});else if(mc.registerTool)tools.forEach(t=>mc.registerTool(t))}}catch(e){}
})();
setTimeout(()=>{$('hint').style.opacity=0},7000);

// ===== 地球仪 Plus：文明7 美术 + 地球质感 + 打通国家地图 + 实时图层 =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const TX3={
 zh:{enter:n=>`进入 ${n} 文明地图 →`,enterS:n=>`🔍 ${n} 文明地图`,sky:'昼夜与云层',quake:'近 7 天地震',air:'实时空气质量',qn:n=>`🌋 ${n}`,mag:'震级',ago:h=>h<1?'刚刚':h<24?`${Math.round(h)} 小时前`:`${Math.round(h/24)} 天前`,src:'USGS 地震数据',asrc:'Open-Meteo / CAMS 空气质量',aqi:'AQI'},
 es:{enter:n=>`Abrir el mapa Civ de ${n} →`,enterS:n=>`🔍 Mapa Civ de ${n}`,sky:'Día/noche y nubes',quake:'Sismos (7 días)',air:'Calidad del aire',qn:n=>`🌋 ${n}`,mag:'Magnitud',ago:h=>h<1?'ahora':h<24?`hace ${Math.round(h)} h`:`hace ${Math.round(h/24)} d`,src:'Datos sísmicos USGS',asrc:'Calidad del aire Open-Meteo / CAMS',aqi:'AQI'},
 en:{enter:n=>`Open the ${n} Civ map →`,enterS:n=>`🔍 ${n} Civ map`,sky:'Day/night & clouds',quake:'Quakes (7 days)',air:'Live air quality',qn:n=>`🌋 ${n}`,mag:'Magnitude',ago:h=>h<1?'just now':h<24?`${Math.round(h)} h ago`:`${Math.round(h/24)} d ago`,src:'USGS earthquake data',asrc:'Open-Meteo / CAMS air quality',aqi:'AQI'}}[LG];
const HS=/[#&]plus=0/.test(location.hash);if(HS)return;
// ---------- ① 打通国家地图 ----------
const MAPS={"CHN": ["", ["en"]], "ARE": ["ae", ["en"]], "AFG": ["af", ["en"]], "ATG": ["ag", ["en"]], "ALB": ["al", ["en", "sq"]], "ARM": ["am", ["en"]], "AGO": ["ao", ["en"]], "ARG": ["ar", ["en", "es"]], "AUT": ["at", ["de", "en"]], "AUS": ["au", ["en"]], "AZE": ["az", ["en"]], "BIH": ["ba", ["bs", "en"]], "BRB": ["bb", ["en"]], "BGD": ["bd", ["en"]], "BEL": ["be", ["en", "fr", "nl"]], "BFA": ["bf", ["en"]], "BGR": ["bg", ["bg", "en"]], "BHR": ["bh", ["en"]], "BDI": ["bi", ["en"]], "BEN": ["bj", ["en"]], "BRN": ["bn", ["en"]], "BOL": ["bo", ["en", "es"]], "BRA": ["br", ["en", "pt"]], "BTN": ["bt", ["en"]], "BWA": ["bw", ["en"]], "BLR": ["by", ["en", "ru"]], "BLZ": ["bz", ["en"]], "CAN": ["ca", ["en", "fr"]], "COD": ["cd", ["en"]], "CAF": ["cf", ["en"]], "COG": ["cg", ["en"]], "CHE": ["ch", ["de", "en", "fr", "it"]], "CIV": ["ci", ["en"]], "CHL": ["cl", ["en", "es"]], "CMR": ["cm", ["en"]], "COL": ["co", ["en", "es"]], "CRI": ["cr", ["en", "es"]], "CUB": ["cu", ["en", "es"]], "CPV": ["cv", ["en"]], "CZE": ["cz", ["cs", "en"]], "DEU": ["de", ["de", "en"]], "DJI": ["dj", ["en"]], "DNK": ["dk", ["da", "en"]], "DMA": ["dm", ["en"]], "DOM": ["do", ["en", "es"]], "DZA": ["dz", ["en"]], "ECU": ["ec", ["en", "es"]], "EST": ["ee", ["en", "et"]], "EGY": ["eg", ["en"]], "GRC": ["el", ["el", "en"]], "ESP": ["es", ["en", "es"]], "ETH": ["et", ["en"]], "FIN": ["fi", ["en", "fi", "sv"]], "FJI": ["fj", ["en"]], "FRA": ["fr", ["en", "fr"]], "GAB": ["ga", ["en"]], "GRD": ["gd", ["en"]], "GEO": ["ge", ["en"]], "GHA": ["gh", ["en"]], "GMB": ["gm", ["en"]], "GIN": ["gn", ["en"]], "GNQ": ["gq", ["en"]], "GTM": ["gt", ["en", "es"]], "GNB": ["gw", ["en"]], "GUY": ["gy", ["en"]], "HND": ["hn", ["en", "es"]], "HRV": ["hr", ["en", "hr"]], "HTI": ["ht", ["en", "fr"]], "HUN": ["hu", ["en", "hu"]], "IDN": ["id", ["en"]], "IRL": ["ie", ["en"]], "IND": ["in", ["en"]], "IRQ": ["iq", ["en"]], "IRN": ["ir", ["en"]], "ISL": ["is", ["en", "is"]], "ITA": ["it", ["en", "it"]], "JAM": ["jm", ["en"]], "JOR": ["jo", ["en"]], "JPN": ["jp", ["en", "ja"]], "KEN": ["ke", ["en"]], "KGZ": ["kg", ["en"]], "KHM": ["kh", ["en"]], "COM": ["km", ["en"]], "KNA": ["kn", ["en"]], "KOR": ["kr", ["en", "ko"]], "KWT": ["kw", ["en"]], "KAZ": ["kz", ["en"]], "LAO": ["la", ["en"]], "LBN": ["lb", ["en"]], "LCA": ["lc", ["en"]], "LKA": ["lk", ["en"]], "LBR": ["lr", ["en"]], "LSO": ["ls", ["en"]], "LTU": ["lt", ["en", "lt"]], "LVA": ["lv", ["en", "lv"]], "LBY": ["ly", ["en"]], "MAR": ["ma", ["en"]], "MDA": ["md", ["en", "ro"]], "MNE": ["me", ["cnr", "en"]], "MDG": ["mg", ["en"]], "MKD": ["mk", ["en", "mk"]], "MLI": ["ml", ["en"]], "MMR": ["mm", ["en"]], "MNG": ["mn", ["en"]], "MRT": ["mr", ["en"]], "MUS": ["mu", ["en"]], "MWI": ["mw", ["en"]], "MEX": ["mx", ["en", "es"]], "MYS": ["my", ["en"]], "MOZ": ["mz", ["en"]], "NAM": ["na", ["en"]], "NER": ["ne", ["en"]], "NGA": ["ng", ["en"]], "NIC": ["ni", ["en", "es"]], "NLD": ["nl", ["en", "nl"]], "NOR": ["no", ["en", "nb"]], "NPL": ["np", ["en"]], "NZL": ["nz", ["en"]], "OMN": ["om", ["en"]], "PAN": ["pa", ["en", "es"]], "PER": ["pe", ["en", "es"]], "PNG": ["pg", ["en"]], "PHL": ["ph", ["en"]], "PAK": ["pk", ["en"]], "POL": ["pl", ["en", "pl"]], "PRT": ["pt", ["en", "pt"]], "PRY": ["py", ["en", "es"]], "QAT": ["qa", ["en"]], "ROU": ["ro", ["en", "ro"]], "SRB": ["rs", ["en", "sr"]], "RUS": ["ru", ["en", "ru"]], "RWA": ["rw", ["en"]], "SAU": ["sa", ["en"]], "SLB": ["sb", ["en"]], "SDN": ["sd", ["en"]], "SWE": ["se", ["en", "sv"]], "SVN": ["si", ["en", "sl"]], "SVK": ["sk", ["en", "sk"]], "SLE": ["sl", ["en"]], "SEN": ["sn", ["en"]], "SOM": ["so", ["en"]], "SUR": ["sr", ["en", "nl"]], "SLV": ["sv", ["en", "es"]], "SWZ": ["sz", ["en"]], "TCD": ["td", ["en"]], "TGO": ["tg", ["en"]], "THA": ["th", ["en"]], "TJK": ["tj", ["en"]], "TLS": ["tl", ["en"]], "TKM": ["tm", ["en"]], "TUN": ["tn", ["en"]], "TUR": ["tr", ["en", "tr"]], "TTO": ["tt", ["en"]], "TZA": ["tz", ["en"]], "UKR": ["ua", ["en", "uk"]], "UGA": ["ug", ["en"]], "GBR": ["uk", ["en"]], "USA": ["us", ["en"]], "URY": ["uy", ["en", "es"]], "UZB": ["uz", ["en"]], "VCT": ["vc", ["en"]], "VEN": ["ve", ["en", "es"]], "VNM": ["vn", ["en"]], "VUT": ["vu", ["en"]], "WSM": ["ws", ["en"]], "ZAF": ["za", ["en"]], "ZMB": ["zm", ["en"]], "ZWE": ["zw", ["en"]], "CYP": ["eu", ["en"]], "LUX": ["eu", ["en"]], "MLT": ["eu", ["en"]]};
const mapUrl=a3=>{const m=MAPS[a3];if(!m)return null;const base='/map/'+(m[0]?m[0]+'/':'');if(LG==='zh')return base;if(LG==='es'&&m[1].includes('es'))return base+'es/';return m[1].includes('en')?base+'en/':base};
const st=document.createElement('style');st.textContent=`
.enterMap{display:block;margin:10px 0 4px;padding:9px 12px;border-radius:10px;background:linear-gradient(180deg,#6b5524,#46361a);border:1px solid #e3b85a;color:#ffe7a8!important;text-decoration:none!important;font-weight:700;text-align:center;font-size:14px}
.enterMap:hover{filter:brightness(1.15)}
#enterPill{position:fixed;left:50%;transform:translateX(-50%);bottom:86px;z-index:12;display:none;padding:9px 18px;border-radius:22px;background:linear-gradient(180deg,#6b5524,#46361a);border:1.5px solid #e3b85a;color:#ffe7a8;font:700 14px/1.2 "PingFang SC","Microsoft YaHei",sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.5);white-space:nowrap}
#enterPill:hover{filter:brightness(1.15)}
#plusBar{position:fixed;right:12px;top:58px;z-index:11;display:flex;flex-direction:column;gap:6px}
#plusBar button{width:38px;height:38px;border-radius:50%;border:1.5px solid rgba(212,168,76,.7);background:rgba(16,24,34,.9);color:#f3e3b8;font-size:17px;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.4)}
#plusBar button{position:relative}#plusBar .bd{position:absolute;right:-4px;top:-4px;min-width:16px;height:16px;border-radius:8px;background:#e8503f;color:#fff;font:700 10px/16px sans-serif;font-style:normal;padding:0 3px}
#plusBar button.on{background:linear-gradient(180deg,#6b5524,#46361a);border-color:#e3b85a}
#qList{position:fixed;right:58px;top:58px;z-index:12;display:none;width:280px;max-height:60vh;overflow:auto;background:rgba(14,20,28,.96);border:1px solid rgba(212,168,76,.6);border-radius:10px;padding:8px;font-size:12.5px;color:#e9e2cf}
#qList .q{display:flex;gap:8px;padding:5px 6px;border-radius:6px;cursor:pointer}#qList .q:hover{background:rgba(217,178,95,.15)}#qList .m{font-weight:700;min-width:34px;text-align:center;border-radius:5px;color:#1a1408}
#qList .s{opacity:.55;font-size:11px;margin-top:6px}
body.game #plusBar,body.game #enterPill,body.game #qList{display:none!important}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#plusBar{top:110px;bottom:auto;right:auto!important;left:8px;flex-direction:column}body.pOpen #plusBar,body.pOpen #enterPill{display:none!important}#qList{right:8px!important;left:8px;top:104px;bottom:auto;width:auto}#enterPill{bottom:120px;font-size:13px}}`;
document.head.appendChild(st);
const _op=openPanel;openPanel=function(ci){_op(ci);try{const c=C[ci];const u=mapUrl(c.a3);const p=$('panel');if(!u||!p||p.querySelector('.enterMap'))return;const a=document.createElement('a');a.className='enterMap';a.href=u;a.textContent=TX3.enter(c.zh);const sub=p.querySelector('.sub');(sub||p.querySelector('h2')).insertAdjacentElement('afterend',a)}catch(e){}};
const pill=document.createElement('a');pill.id='enterPill';document.body.appendChild(pill);
// ---------- 穿越：继续放大进入国家地图 / 从国家地图回来 ----------

const PT=(()=>{const st=document.createElement('style');st.textContent=`
#ptRing{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;pointer-events:none;display:none;text-align:center;color:#ffe7a8;font:700 14px/1.3 "PingFang SC","Microsoft YaHei",sans-serif;text-shadow:0 2px 6px rgba(0,0,0,.9)}
#ptRing svg{display:block;margin:0 auto 8px;filter:drop-shadow(0 3px 10px rgba(0,0,0,.6))}
#ptFog{position:fixed;inset:0;z-index:70;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,255,255,.98) 0%,rgba(236,244,250,.96) 45%,rgba(200,220,235,.9) 100%);transition:opacity .55s ease}
#ptFog.on{opacity:1}#ptFog .c{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0) 70%);transition:transform 1.1s ease-out,opacity 1.1s ease-out}`;document.head.appendChild(st);
 const ring=document.createElement('div');ring.id='ptRing';ring.innerHTML='<svg width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="40" fill="rgba(10,16,24,.55)" stroke="rgba(255,231,168,.25)" stroke-width="7"/><circle id="ptArc" cx="48" cy="48" r="40" fill="none" stroke="#e9c46a" stroke-width="7" stroke-linecap="round" stroke-dasharray="251.3" stroke-dashoffset="251.3" transform="rotate(-90 48 48)"/><text id="ptIc" x="48" y="58" text-anchor="middle" font-size="30">🌍</text></svg><div id="ptTx"></div>';
 const fog=document.createElement('div');fog.id='ptFog';for(let i=0;i<14;i++){const c=document.createElement('div');c.className='c';const s=30+Math.random()*50;c.style.cssText=`width:${s}vmax;height:${s}vmax;left:${Math.random()*100-s/2}vw;top:${Math.random()*100-s/2}vh`;fog.appendChild(c)}
 const add=()=>{document.body.appendChild(ring);document.body.appendChild(fog)};if(document.body)add();else addEventListener('DOMContentLoaded',add);
 let busy=false;
 return{show(p,txt,ic){if(busy)return;if(p<=0.001){ring.style.display='none';return}ring.style.display='block';document.getElementById('ptArc').setAttribute('stroke-dashoffset',String(251.3*(1-Math.min(1,p))));document.getElementById('ptTx').textContent=txt;document.getElementById('ptIc').textContent=ic||'🌍'},
  go(url){if(busy)return;busy=true;ring.style.display='none';fog.style.transition='opacity .45s ease';fog.classList.add('on');setTimeout(()=>{location.href=url},430)},
  arrive(){fog.style.transition='none';fog.classList.add('on');[...fog.children].forEach(c=>{c.style.transform='scale(1)';c.style.opacity='1'});requestAnimationFrame(()=>requestAnimationFrame(()=>{fog.style.transition='opacity .9s ease .15s';fog.classList.remove('on');[...fog.children].forEach((c,i)=>{const a=Math.atan2(parseFloat(c.style.top)+20-50,parseFloat(c.style.left)+20-50);c.style.transform=`translate(${Math.cos(a)*60}vw,${Math.sin(a)*60}vh) scale(1.6)`;c.style.opacity='0'})}))}}})();

const TXP={zh:n=>`继续放大，进入 ${n} 文明地图`,es:n=>`Sigue acercando para entrar al mapa Civ de ${n}`,en:n=>`Keep zooming in to enter the ${n} Civ map`}[LG];
let myInt=0;['wheel','pointermove','touchmove'].forEach(ev=>cv.addEventListener(ev,()=>{myInt=performance.now()},{passive:true}));
const pf=new Set();const prefetch=u=>{if(pf.has(u))return;pf.add(u);const l=document.createElement('link');l.rel='prefetch';l.href=u;document.head.appendChild(l)};
let pAcc=0,pZ=0,pA3=null;
cv.addEventListener('wheel',e=>{if(e.deltaY<0&&view.z>=13.8&&pA3)pAcc=Math.min(1,pAcc+0.2)},{passive:true});
const portal=(cellPx)=>{let ok=false,c=null;try{if(!(typeof GAME!=='undefined'&&GAME)&&!fly){const v=unproject(cx,cy);const k=v?nearestCell(v):-1;if(k>=0&&CC[k]!==OCEAN){c=C[CC[k]];if(mapUrl(c.a3)){const f=Math.sqrt(Math.max(1,c.n))*cellPx/Math.min(W,H);ok=Math.max(f/1.1,cellPx/48)>=1}}}}catch(e){}
 const dz=pZ?Math.log(view.z/pZ):0;pZ=view.z;
 if(!ok||!c){pAcc=0;pA3=null;PT.show(0);return}
 if(pA3!==c.a3){pA3=c.a3;pAcc=0}
 const recent=performance.now()-myInt<1600;if(recent)pAcc=Math.max(0,Math.min(1,pAcc+dz/0.9));else pAcc=Math.max(0,pAcc-0.04);
 prefetch(mapUrl(c.a3));PT.show(pAcc,TXP(c.zh),'🏛');
 if(pAcc>=1){const v=unproject(cx,cy);const la=Math.asin(v[2])*180/Math.PI,lo=Math.atan2(v[1],v[0])*180/Math.PI;PT.go(mapUrl(c.a3)+`#ll=${la.toFixed(3)},${lo.toFixed(3)}`)}};
// 从国家地图穿回来：#ll=纬度,经度&cc=ISO3
{const H0=window.__H0||location.hash;const m=H0.match(/[#&]ll=(-?[\d.]+),(-?[\d.]+)/);if(m){PT.arrive();const cc=(H0.match(/[#&]cc=([A-Z]{3})/)||[])[1];setTimeout(()=>{try{spin=false;view.lon=+m[2];view.lat=Math.max(-70,Math.min(70,+m[1]));const c=cc&&byA3[cc];view.z=c?Math.max(1.05,Math.min(7,1.3*Math.sqrt(500/Math.max(4,c.n)))):2.2;history.replaceState(null,'',location.pathname);draw()}catch(e){}},60)}}
// ---------- ② 美术：地形精灵 + 城市图块 + 地面纹理 + 海岸浪花 ----------
const TS=[[124, 111], [123, 124], [124, 109], [124, 116], [123, 124], [124, 115], [124, 124], [123, 124], [124, 100], [124, 89], [124, 101], [124, 86], [124, 92], [124, 104], [124, 97], [124, 99]],CSM={"cn": [[124, 104], [124, 103], [124, 106], [124, 102], [124, 119], [124, 120], [124, 120], [124, 121], [118, 124], [120, 124], [119, 124], [118, 124], [121, 124], [116, 124], [121, 124], [116, 124]], "eu": [[188, 153], [188, 153], [188, 154], [188, 153], [188, 154], [188, 154], [188, 169], [188, 162], [188, 159], [188, 165], [188, 166], [188, 166], [188, 172], [188, 171], [188, 170], [188, 168]], "us": [[188, 149], [188, 133], [188, 147], [188, 139], [188, 154], [188, 158], [188, 159], [188, 156], [188, 172], [188, 156], [188, 165], [188, 165], [188, 180], [188, 181], [188, 175], [188, 180]], "jk": [[188, 143], [188, 148], [188, 141], [188, 140], [188, 148], [188, 149], [188, 151], [188, 150], [188, 160], [188, 160], [188, 160], [188, 159], [188, 162], [188, 162], [188, 161], [188, 161]]};
const ld=src=>{const im=new Image();im.src=src;im.onload=()=>draw();return im};const ok=im=>im.complete&&im.naturalWidth>0;
const ti=ld('/map/terrain.webp?v=1'),gi=ld('/map/ground.webp?v=1');
const CI={cn:ld('/map/cities.webp?v=1'),eu:ld('/map/cities_eu.webp?v=3'),us:ld('/map/cities_us.webp?v=3'),jk:ld('/map/cities_jk.webp?v=3')};
const sheetOf=a3=>a3==='CHN'||a3==='TWN'||a3==='HKG'||a3==='MAC'?'cn':a3==='JPN'||a3==='KOR'?'jk':['USA','CAN','AUS','NZL','MEX','BRA','ARG','CHL','COL','PER','ZAF','SGP','ARE','QAT','SAU'].includes(a3)?'us':'eu';
const spr=(im,S,C0,i,x,y,w,a)=>{const[sw,sh]=S[i];const h=w*sh/sw;if(a!=null)ctx.globalAlpha=a;ctx.drawImage(im,(i%4)*C0+(C0-sw)/2,Math.floor(i/4)*C0+C0-sh,sw,sh,x-w/2,y-h,w,h);ctx.globalAlpha=1};
const EA=a3=>['CHN','JPN','KOR','VNM','THA','LAO','MMR','KHM','IDN','PHL','MYS','NPL','BTN','TWN'].includes(a3);
window.__gDecoPx=11;window.__gDecoSort=true;
const _deco=deco;deco=function(k,x,y,hs){if(!ok(ti))return _deco(k,x,y,hs);const t=TER[k],la=LAT[k],z=PZ[k];const sc=0.55+0.45*Math.min(1,z*1.4);const cp=hs/0.55;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const city=CITY.get(k);
 if(city){const sh=sheetOf(city.a3||(C[CC[k]]&&C[CC[k]].a3));const im=CI[sh];if(ok(im)){const S=CSM[sh],C0=sh==='cn'?128:192;const row=city.p>1e7?3:city.p>3e6?2:city.p>8e5?1:0;const i=row*4+(k%4);
   ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(x,y+cp*0.22,cp*0.5*sc,cp*0.16*sc,0,0,7);ctx.fill();spr(im,S,C0,i,x,y+cp*0.42,cp*1.25*sc);ctx.restore();return}}
 let i=-1,w=cp*1.05,yo=cp*0.4;const r=rnd(k,11);
 if(t===9){i=Math.abs(la)>55?2:(r<0.5?0:1);w=cp*1.2}else if(t===10){i=Math.abs(la)>60?3:2;w=cp*1.2}
 else if(t===5){i=Math.abs(la)>46?4:(r<0.25?4:5)}else if(t===6){i=EA(C[CC[k]]&&C[CC[k]].a3)&&r<0.25?7:6}
 else if(t===4){if(r<0.6){i=8;w=cp*0.95}}else if(t===7){if(r<0.45){i=9;w=cp*0.95}}else if(t===8){if(r<0.35){i=10;w=cp*0.9}}
 else if(t===3){if(r<0.12&&la>35&&la<55){i=11;w=cp*0.7}}else if(t===2){if(r<0.45){i=EA(C[CC[k]]&&C[CC[k]].a3)&&la<32&&r<0.25?13:12;w=cp*0.9}}else if(t===13){if(r<0.6){i=14;w=cp*0.9}}
 if(i>=0){ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(x,y+yo*0.6,w*0.4*sc,w*0.12*sc,0,0,7);ctx.fill();spr(ti,TS,128,i,x+(rnd(k,21)-0.5)*cp*0.15,y+yo,w*sc)}
 ctx.restore()};
// 地面纹理（图集 3x3、288px）：按格子地形分组，用图案填充
const GOF=(k,t,la)=>t===9?6:t===10?8:(t===5||t===6)?2:t===4?2:t===7?(rnd(k,16)<0.55?5:6):t===8?4:t===3?3:t===2?0:t===13?7:-1;
const PAT={};const pat=g=>{if(PAT[g])return PAT[g];if(!ok(gi))return null;const c=document.createElement('canvas');c.width=c.height=288;const x=c.getContext('2d');x.drawImage(gi,(g%3)*288,Math.floor(g/3)*288,288,288,0,0,288,288);return PAT[g]=ctx.createPattern(c,'repeat')};
// 海岸边：陆地格与海洋格的公共边
const CE=[];for(let k=0;k<N;k++){if(CC[k]===OCEAN)continue;const nb=G.nb[k];for(let i=0;i<nb.length;i++){const n=nb[i];if(n>=0&&CC[n]===OCEAN&&TER[n]!==11)CE.push(k,i)}}
const CL=new Set();for(let j=0;j<CE.length;j+=2)CL.add(CE[j]);
window.__gFill=(vis,cellPx,poly)=>{if(lens!=='terrain'&&lens!=='cities')return;
 const edge=(k,i)=>{const L=G.corn[k];const a=L[i],b=L[(i+1)%L.length];if(TZ[a]<-0.02||TZ[b]<-0.02)return;ctx.moveTo(TX[a],TY[a]);ctx.lineTo(TX[b],TY[b])};
 const vs=new Set(vis);
 // 浅海光带
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(let j=0;j<CE.length;j+=2){if(vs.has(CE[j]))edge(CE[j],CE[j+1])}
 ctx.strokeStyle='rgba(70,165,190,.28)';ctx.lineWidth=Math.max(3,Math.min(cellPx*0.75,cellPx*0.4+8));ctx.stroke();ctx.strokeStyle='rgba(120,205,215,.32)';ctx.lineWidth=Math.max(2,Math.min(cellPx*0.36,cellPx*0.2+4));ctx.stroke();
 // 盖回沿海陆地格
 const by=new Map();for(const k of vis)if(CL.has(k)){const c=cellCol(k);let a=by.get(c);if(!a)by.set(c,a=[]);a.push(k)}
 for(const[c,a]of by){ctx.fillStyle=c;ctx.beginPath();for(const k of a)poly(k);ctx.fill()}
 // 地面纹理（放大后）
 if(lens==='terrain'&&cellPx>7&&ok(gi)&&!window.__MOV){const a0=Math.min(1,(cellPx-7)/8)*0.5;const grp=new Map();for(const k of vis){if(CC[k]===OCEAN||CITY.has(k))continue;const g=GOF(k,TER[k],LAT[k]);if(g<0)continue;let a=grp.get(g);if(!a)grp.set(g,a=[]);a.push(k)}
  const ref=geoProj(Math.round(view.lon/20)*20,Math.round(view.lat/20)*20);const s=cellPx*2.2/288;const m=new DOMMatrix([s,0,0,s,ref[0],ref[1]]);
  ctx.globalAlpha=a0;for(const[g,a]of grp){const p=pat(g);if(!p)continue;p.setTransform(m);ctx.fillStyle=p;ctx.beginPath();for(const k of a)poly(k);ctx.fill()}ctx.globalAlpha=1}
 // 浪花线
 ctx.beginPath();for(let j=0;j<CE.length;j+=2){if(vs.has(CE[j]))edge(CE[j],CE[j+1])}
 const tt=performance.now()/1000;ctx.strokeStyle='rgba(235,248,255,.55)';ctx.lineWidth=Math.max(0.8,cellPx*0.07);ctx.stroke();
 if(cellPx>10&&!window.__MOV){ctx.setLineDash([cellPx*0.35,cellPx*0.5]);ctx.lineDashOffset=-tt*cellPx*0.4;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=Math.max(1,cellPx*0.12);ctx.stroke();ctx.setLineDash([])}
 ctx.restore()};
// ---------- ③ 地球质感：昼夜线、城市灯光、云层、太阳反光、大气 ----------
let SKY=true;try{SKY=localStorage.getItem('globe_sky')!=='0'}catch(e){}
const sunVec=()=>{const d=new Date();const doy=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5;const dec=23.44*Math.sin(2*Math.PI*(284+doy)/365)*Math.PI/180;const hrs=d.getUTCHours()+d.getUTCMinutes()/60;const lon=(-15*(hrs-12))*Math.PI/180;return[Math.cos(dec)*Math.cos(lon),Math.cos(dec)*Math.sin(lon),Math.sin(dec)]};
// 3D 值噪声
const hh=(x,y,z)=>{let h=(x*374761393+y*668265263+z*1440662683)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const hr=q=>{let h=q|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),fx=x-i,fy=y-j,fz=z-k;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
 const l=(a,b,t)=>a+(b-a)*t;const X0=i*374761393,X1=(i+1)*374761393,Y0=j*668265263,Y1=(j+1)*668265263,Z0=k*1440662683,Z1=(k+1)*1440662683;return l(l(l(hr(X0+Y0+Z0),hr(X1+Y0+Z0),u),l(hr(X0+Y1+Z0),hr(X1+Y1+Z0),u),v),l(l(hr(X0+Y0+Z1),hr(X1+Y0+Z1),u),l(hr(X0+Y1+Z1),hr(X1+Y1+Z1),u),v),w)};
const fbm=(x,y,z)=>vn(x,y,z)*0.55+vn(x*2.1,y*2.1,z*2.1)*0.3+vn(x*4.3,y*4.3,z*4.3)*0.15;
const oc=document.createElement('canvas'),ox=oc.getContext('2d');let oimg=null;
const LIGHTS=(D.gc||[]).map(r=>({lon:r[5],lat:r[4],p:r[6]}));
let skyKey='';const LSC=[];const LSP=n=>{if(LSC[n])return LSC[n];const a=n/32,c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,`rgba(255,214,140,${0.85*a})`);g.addColorStop(0.35,`rgba(255,170,80,${0.35*a})`);g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(0,0,48,48);return LSC[n]=c};
window.__gSky=(cellPx,vis)=>{if(!SKY||document.body.classList.contains('been')||window.__realOn||(typeof GAME!=='undefined'&&GAME))return;const S=sunVec();
 const x0=Math.max(0,Math.floor(cx-R)),x1=Math.min(W,Math.ceil(cx+R)),y0=Math.max(0,Math.floor(cy-R)),y1=Math.min(H,Math.ceil(cy+R));if(x1<=x0||y1<=y0)return;
 const bw=x1-x0,bh=y1-y0,step=Math.max(2,Math.sqrt(bw*bh/(window.__MOV?5000:22000)));const key=[view.lon.toFixed(2),view.lat.toFixed(2),view.z.toFixed(3),W,H,Math.floor(performance.now()/1500)].join();const fresh=key!==skyKey;skyKey=key;const gw=Math.ceil(bw/step),gh=Math.ceil(bh/step);if(oc.width!==gw||oc.height!==gh){oc.width=gw;oc.height=gh;oimg=null}if(!oimg)oimg=ox.createImageData(gw,gh);const A=oimg.data;
 const l=view.lon*Math.PI/180,p=view.lat*Math.PI/180;const cl=Math.cos(l),sl=Math.sin(l),cp=Math.cos(p),sp=Math.sin(p);
 const cf=Math.max(0,1-Math.max(0,cellPx-5)/9);const t=performance.now()/1000/240;const nf=Math.max(0,Math.min(1,1-(cellPx-7)/9));
 if(fresh){for(let j=0;j<gh;j++){const Y=y0+(j+0.5)*step;const z2=-(Y-cy)/R;for(let i=0;i<gw;i++){const o=(j*gw+i)*4;const X=x0+(i+0.5)*step;const y1_=(X-cx)/R,d=y1_*y1_+z2*z2;if(d>1){A[o+3]=0;continue}
   const x2=Math.sqrt(1-d);const x1_=x2*cp-z2*sp,zz=x2*sp+z2*cp;const vx=x1_*cl-y1_*sl,vy=x1_*sl+y1_*cl;
   const dd=vx*S[0]+vy*S[1]+zz*S[2];let na=dd>0.12?0:dd<-0.18?1:(0.12-dd)/0.3;na=na*na*(3-2*na)*0.62*nf;
   let ca=0;if(cf>0){const n=fbm(vx*2.6+t,vy*2.6,zz*2.6+t*0.6);ca=Math.max(0,Math.min(1,(n-0.52)/0.2))*0.82*cf}
   // 云的亮度跟着昼夜走
   const lit=0.35+0.65*Math.max(0,Math.min(1,(dd+0.2)/0.4));const cr=Math.round(255*lit),cg=Math.round(255*lit),cb=Math.round(255*(0.9+0.1*lit)*lit);
   const a=ca+na*(1-ca);if(a<=0.003){A[o+3]=0;continue}
   A[o]=Math.round((cr*ca+4*na*(1-ca))/a);A[o+1]=Math.round((cg*ca+10*na*(1-ca))/a);A[o+2]=Math.round((cb*ca+28*na*(1-ca))/a);A[o+3]=Math.round(a*255)}}
 ox.putImageData(oimg,0,0)}ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(oc,0,0,gw,gh,x0,y0,gw*step,gh*step);ctx.restore();
 // 夜晚城市灯光
 ctx.save();ctx.globalCompositeOperation='lighter';for(const c of LIGHTS){const q=geoProj(c.lon,c.lat);if(q[2]<0.05||q[0]<-20||q[0]>W+20||q[1]<-20||q[1]>H+20)continue;const la=c.lat*Math.PI/180,lo=c.lon*Math.PI/180;const dd=Math.cos(la)*Math.cos(lo)*S[0]+Math.cos(la)*Math.sin(lo)*S[1]+Math.sin(la)*S[2];if(dd>0.05)continue;
  const a=Math.min(1,(0.05-dd)/0.2)*nf;const r=Math.max(2,Math.min(R*0.03,1.5+Math.sqrt(c.p/1e6)*Math.max(1.2,cellPx*0.35)));const n=Math.round(a*32);if(n>0)ctx.drawImage(LSP(n),q[0]-r,q[1]-r,r*2,r*2)}ctx.restore();
 // 太阳在海面的反光
 const sx=S[0],sy=S[1],sz=S[2];const x1s=sx*cl+sy*sl,y1s=-sx*sl+sy*cl;const x2s=x1s*cp+sz*sp,z2s=-x1s*sp+sz*cp;if(x2s>0){const hx=cx+R*y1s*0.92,hy=cy-R*z2s*0.92;const g=ctx.createRadialGradient(hx,hy,0,hx,hy,R*0.35);g.addColorStop(0,'rgba(255,245,215,.16)');g.addColorStop(1,'rgba(255,245,215,0)');ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.restore()}};
// 云层慢慢飘：地球静止时也每 1.5 秒重画一次
setInterval(()=>{if(SKY&&!document.hidden&&!spinNow())draw()},1500);
// ---------- ④ 实时图层：地震、空气质量 ----------
const bar=document.createElement('div');bar.id='plusBar';document.body.appendChild(bar);
const mkB=(ic,ti,on,f)=>{const b=document.createElement('button');b.textContent=ic;b.title=ti;b.classList.toggle('on',on);b.onclick=()=>f(b);bar.appendChild(b);return b};
mkB('🌗',TX3.sky,SKY,b=>{if(window.__realOn&&window.__realCycle){window.__realCycle(b);return}SKY=!SKY;b.classList.toggle('on',SKY);try{localStorage.setItem('globe_sky',SKY?'1':'0')}catch(e){}draw()});
let Q=null,qOn=false,qT=0;const qList=document.createElement('div');qList.id='qList';document.body.appendChild(qList);
const qCol=m=>m>=6?'#ff5a4a':m>=5?'#ff9a3c':m>=4?'#ffd24a':'#9fe07a';
const loadQ=()=>fetch('/api/quakes').then(r=>r.json()).then(j=>{if(!j.q)throw 0;Q=j;qT=Date.now();qBtn.innerHTML=`🌋<i class="bd">${j.q.filter(q=>q[2]>=4.5).length}</i>`;renderQ();draw()}).catch(()=>{setTimeout(loadQ,120000)});
const renderQ=()=>{if(!Q)return;const L=[...Q.q].sort((a,b)=>b[2]-a[2]).slice(0,40);qList.innerHTML=L.map((q,i)=>`<div class="q" data-i="${i}"><span class="m" style="background:${qCol(q[2])}">${q[2].toFixed(1)}</span><span>${q[5]}<br><small style="opacity:.6">${TX3.ago((Date.now()-q[3])/36e5)} · ${q[4]} km</small></span></div>`).join('')+`<div class="s">${TX3.src}</div>`;
 qList.querySelectorAll('.q').forEach(el=>el.onclick=()=>{const q=L[+el.dataset.i];let dl=q[0]-view.lon;dl=((dl+540)%360)-180;fly={t0:performance.now(),l0:view.lon,dl,a0:view.lat,a1:Math.max(-70,Math.min(70,q[1])),z0:view.z,z1:Math.max(view.z,3)};spin=false;loop()})};
const qBtn=mkB('🌋',TX3.quake,false,b=>{qOn=!qOn;b.classList.toggle('on',qOn);qList.style.display=qOn?'block':'none';if(qOn&&(!Q||Date.now()-qT>6e5))loadQ();draw()});
let AQ=null,aOn=false;const AC=(D.gc||[]).slice(0,200);
const aqCol=a=>a<=50?'#5cc96b':a<=100?'#e8d64a':a<=150?'#f29a3a':a<=200?'#e8503f':a<=300?'#9b4ec0':'#7d2233';
const loadA=()=>fetch('/api/air?p='+AC.map(r=>r[4].toFixed(2)+','+r[5].toFixed(2)).join(';')).then(r=>r.json()).then(j=>{if(!j.d)throw 0;AQ=j.d;draw()}).catch(()=>setTimeout(loadA,120000));
mkB('🌫',TX3.air,false,b=>{aOn=!aOn;b.classList.toggle('on',aOn);if(aOn&&!AQ)loadA();draw()});
const _sky=window.__gSky;window.__gSky=(cellPx,vis)=>{_sky(cellPx,vis);const now=performance.now();
 if(qOn&&Q){ctx.save();for(const q of Q.q){const p=geoProj(q[0],q[1]);if(p[2]<0.02)continue;const age=(Date.now()-q[3])/36e5;const r=Math.max(3,Math.min(26,(q[2]-2)*Math.max(2.4,Math.min(6,cellPx*0.28))));const col=qCol(q[2]);
   ctx.globalAlpha=Math.max(0.35,1-age/168);ctx.fillStyle=col;ctx.beginPath();ctx.arc(p[0],p[1],r*0.45,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();
   if(age<24){const ph=((now/1600)+q[3]%1000/1000)%1;ctx.globalAlpha=(1-ph)*0.9;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],r*0.45+ph*r*1.6,0,7);ctx.stroke()}}ctx.restore()}
 if(aOn&&AQ){ctx.save();ctx.font='700 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';AC.forEach((c,i)=>{const a=AQ[i]&&AQ[i][0];if(a==null)return;if(i>=60&&cellPx<9)return;const p=geoProj(c[5],c[4]);if(p[2]<0.1)return;const t=String(Math.round(a)),w=ctx.measureText(t).width+8;
   ctx.fillStyle=aqCol(a);ctx.beginPath();ctx.roundRect?ctx.roundRect(p[0]-w/2,p[1]-17,w,14,7):ctx.rect(p[0]-w/2,p[1]-17,w,14);ctx.fill();ctx.fillStyle=a>150?'#fff':'#1a1408';ctx.fillText(t,p[0],p[1]-10)});ctx.restore()}
 try{document.body.classList.toggle('pOpen',panelOpen());if(!(W<=900||W<=1000&&(H<=480||H>=W))){const pw=panelOpen()?($('panel').offsetWidth||362)+24:0;bar.style.right=pw?pw+'px':'12px';qList.style.right=(pw&&!(W<=900||W<=1000&&(H<=480||H>=W)))?(pw+46)+'px':''}}catch(e){}
 portal(cellPx);
 // 进入国家地图的浮动按钮
 try{let show=false;if(cellPx>=7&&!(typeof GAME!=='undefined'&&GAME)){const v=unproject(cx,cy);const k=v?nearestCell(v):-1;const ci=k>=0&&CC[k]!==OCEAN?CC[k]:sel;if(ci>=0){const c=C[ci];const u=mapUrl(c.a3);if(u){show=true;if(pill.dataset.a3!==c.a3){pill.dataset.a3=c.a3;pill.href=u;pill.textContent=TX3.enterS(c.zh)}}}}pill.style.display=show?'block':'none'}catch(e){}};
setInterval(()=>{if((qOn||aOn)&&!document.hidden)draw()},120);
}catch(e){console.warn('globe+',e)}})();
// ===== 实景地球：NASA Blue Marble（按当前月份）+ Black Marble 夜间灯光 + 实时晨昏线（WebGL） =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={zh:{b:'实景地球：卫星图 + 实时昼夜',ld:'正在加载卫星图…',no:'你的浏览器不支持 WebGL，无法显示实景地球',src:'实景：NASA Blue Marble 卫星图（同月份）+ NASA Black Marble 2016 夜间灯光 · 晨昏线按此刻实时计算'},
 en:{b:'Real Earth: satellite imagery + live day/night',ld:'Loading satellite imagery…',no:'Your browser does not support WebGL',src:'Real Earth: NASA Blue Marble (same month) + NASA Black Marble 2016 night lights · live day/night line'},
 es:{b:'Tierra real: imagen satelital + día/noche en vivo',ld:'Cargando imagen satelital…',no:'Tu navegador no admite WebGL',src:'Tierra real: NASA Blue Marble (mismo mes) + NASA Black Marble 2016 · línea día/noche en vivo'}}[LG];
let MODE=0;try{MODE=+(localStorage.getItem('globe_real_mode')||0)||0}catch(e){}
let ON=false;try{ON=localStorage.getItem('globe_real')==='1'}catch(e){}if(/[#&?]real=1/.test((window.__H0||location.hash)+(window.__Q0||'')))ON=true;
const gc=document.createElement('canvas');let gl=null,G2=false,P=null,U={},tD=null,tN=null,nOK=0,failed=false;
const sunVec=()=>{const d=new Date();const doy=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5;const dec=23.44*Math.sin(2*Math.PI*(284+doy)/365)*Math.PI/180;const g=2*Math.PI*(doy-1)/365;const eot=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));const hrs=d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600+eot/60;const lon=(-15*(hrs-12))*Math.PI/180;return[Math.cos(dec)*Math.cos(lon),Math.cos(dec)*Math.sin(lon),Math.sin(dec)]};
const VS2='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS2=`#version 300 es
precision highp float;uniform sampler2D D,N;uniform vec2 C,H;uniform float R,dpr;uniform vec3 S;uniform vec4 V;uniform float M;out vec4 o;
void main(){vec2 p=vec2(gl_FragCoord.x,H.y-gl_FragCoord.y)/dpr;float y1=(p.x-C.x)/R,z2=-(p.y-C.y)/R,d=y1*y1+z2*z2;if(d>1.){o=vec4(0.);return;}
float x2=sqrt(1.-d);float x1=x2*V.z-z2*V.w,z=x2*V.w+z2*V.z;vec3 v=vec3(x1*V.x-y1*V.y,x1*V.y+y1*V.x,z);
float lat=asin(clamp(v.z,-1.,1.)),lon=atan(v.y,v.x);vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.1415927);vec2 u2=vec2(fract(uv.x+.5)-.5,uv.y);
vec2 dx=dFdx(uv),dy=dFdy(uv),dx2=dFdx(u2),dy2=dFdy(u2);if(abs(dx2.x)+abs(dy2.x)<abs(dx.x)+abs(dy.x)){dx=dx2;dy=dy2;}
vec3 day=textureGrad(D,uv,dx,dy).rgb,nit=textureGrad(N,uv,dx,dy).rgb;float s=M>1.5?-1.:M>.5?1.:dot(v,S);float t=smoothstep(-.1,.08,s);
vec3 dc=day*(.22+.86*clamp(s*1.5+.12,0.,1.));vec3 nc=nit*1.25+day*.035;vec3 c=mix(nc,dc,t)+vec3(.16,.07,0.)*exp(-s*s/.0015)*.25*(.3+2.*dot(day,vec3(.33)));o=vec4(c,1.);}`;
const VS1='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS1=FS2.replace('#version 300 es\n','').replace('out vec4 o;','').replace(/\bo=/g,'gl_FragColor=').replace(/vec2 dx=[^\n]*\n/,'').replace('textureGrad(D,uv,dx,dy)','texture2D(D,uv)').replace('textureGrad(N,uv,dx,dy)','texture2D(N,uv)');
function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s}
function init(){gl=gc.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});G2=!!gl;if(!gl)gl=gc.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return false;
 P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,G2?VS2:VS1));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,G2?FS2:FS1));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw gl.getProgramInfoLog(P);gl.useProgram(P);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const al=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 ['D','N','C','H','R','dpr','S','V','M'].forEach(k=>U[k]=gl.getUniformLocation(P,k));gl.uniform1i(U.D,0);gl.uniform1i(U.N,1);
 const mk=(unit,src)=>{const t=gl.createTexture();const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,G2?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const ani=gl.getExtension('EXT_texture_filter_anisotropic');if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ani.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));nOK++;if(nOK===2){toast('');draw()}};im.onerror=()=>{failed=true;toast('')};im.src=src;return t};
 const m=String(new Date().getUTCMonth()+1).padStart(2,'0');tD=mk(0,`/map/earth/day${m}.webp?v=1`);tN=mk(1,'/map/earth/night.webp?v=1');return true}
const tt=document.createElement('div');tt.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:20;padding:7px 14px;border-radius:16px;background:rgba(14,20,28,.92);border:1px solid rgba(212,168,76,.6);color:#f3e3b8;font:13px sans-serif;display:none;pointer-events:none';document.body.appendChild(tt);
const toast=s=>{tt.textContent=s;tt.style.display=s?'block':'none'};
const srcEl=document.createElement('div');srcEl.style.cssText='position:fixed;left:50%;bottom:58px;transform:translateX(-50%);z-index:9;color:rgba(233,226,207,.55);font:11px sans-serif;display:none;pointer-events:none;text-align:center;max-width:92vw';srcEl.textContent=T.src;document.body.appendChild(srcEl);
let lastSun=0;
window.__gReal=()=>{window.__realOn=ON&&!failed;srcEl.style.display=window.__realOn&&!document.body.classList.contains('game')?'block':'none';if(!ON||failed)return false;
 if(!gl){try{if(!init()){failed=true;toast(T.no);setTimeout(()=>toast(''),4000);return false}toast(T.ld)}catch(e){console.warn('real',e);failed=true;return false}}
 if(nOK<2)return false;
 const w=Math.round(W*DPR),h=Math.round(H*DPR);if(gc.width!==w||gc.height!==h){gc.width=w;gc.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 const l=view.lon*Math.PI/180,p=view.lat*Math.PI/180;gl.uniform2f(U.C,cx,cy);gl.uniform2f(U.H,w,h);gl.uniform1f(U.R,R);gl.uniform1f(U.dpr,DPR);gl.uniform3fv(U.S,sunVec());gl.uniform1f(U.M,MODE);gl.uniform4f(U.V,Math.cos(l),Math.sin(l),Math.cos(p),Math.sin(p));
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tD);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tN);gl.drawArrays(gl.TRIANGLES,0,3);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(gc,0,0);ctx.restore();lastSun=Date.now();return true};
const LEG={zh:['实景地球','白天是 NASA 卫星图，夜里是城市灯光；明暗分界就是此刻的晨昏线','金线为国界'],en:['Real Earth','Daytime: NASA satellite imagery; night: city lights. The shading follows the live day/night line','Gold lines: borders'],es:['Tierra real','Día: imagen satelital de la NASA; noche: luces de las ciudades. La sombra sigue la línea día/noche actual','Líneas doradas: fronteras']}[LG];
try{const _lg=legend;legend=function(){_lg();if(ON&&!failed&&lens==='terrain'){const e=$('legend');e.classList.remove('terr');e.innerHTML=`<div class="t">🛰 ${LEG[0]}</div><div style="margin:6px 0;max-width:240px;line-height:1.5">${LEG[1]}</div><div style="color:var(--dim)">${LEG[2]}</div>`}}}catch(e){}
const MN={zh:['实时昼夜','全白天','全夜景'],en:['Live day/night','All daytime','All night lights'],es:['Día/noche en vivo','Todo de día','Todo de noche']}[LG];
window.__realCycle=bt=>{MODE=(MODE+1)%3;try{localStorage.setItem('globe_real_mode',MODE)}catch(e){}syncSky();toast('🛰 '+MN[MODE]);clearTimeout(window.__rtT);window.__rtT=setTimeout(()=>toast(''),1800);draw()};
const skyBtn=()=>[...document.querySelectorAll('#plusBar button')].find(x=>['🌗','☀️','🌙'].includes(x.textContent));
const syncSky=()=>{const b=skyBtn();if(!b)return;if(ON){b.textContent=['🌗','☀️','🌙'][MODE];b.classList.toggle('on',MODE===0);b.title=MN.join(' / ')}else{b.textContent='🌗';b.classList.toggle('on',SKY0())}};
const SKY0=()=>{try{return localStorage.getItem('globe_sky')!=='0'}catch(e){return true}};
const bar=document.getElementById('plusBar');if(bar){const b=document.createElement('button');b.textContent='🛰';b.title=T.b;b.classList.toggle('on',ON);b.onclick=()=>{ON=!ON;failed=false;b.classList.toggle('on',ON);try{localStorage.setItem('globe_real',ON?'1':'0')}catch(e){}syncSky();legend();draw()};bar.insertBefore(b,bar.firstChild)}
// 晨昏线随时间移动：每分钟重画一次
setInterval(()=>{if(ON&&!document.hidden)draw()},60000);
window.__realSet=v=>{if(ON===v)return;ON=v;failed=false;const b=[...document.querySelectorAll('#plusBar button')].find(x=>x.textContent==='🛰');if(b)b.classList.toggle('on',ON);try{localStorage.setItem('globe_real',ON?'1':'0')}catch(e){}syncSky();legend();draw()};
if(ON){syncSky();legend();draw()}
}catch(e){console.warn('globe real',e)}})();
// ===== 故事巡游：历史航线 + 数据环游（?tour=zhenghe） =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';const ZH=LG==='zh';
const UI={zh:{btn:'故事巡游',menu:'🧭 故事巡游',play:'▶ 自动播放',pause:'⏸ 暂停',today:'今天',close:'结束巡游',pop:'人口',gdp:'GDP',pc:'人均',share:'复制链接',copied:'已复制'},
 en:{btn:'Story tours',menu:'🧭 Story tours',play:'▶ Play',pause:'⏸ Pause',today:'Today',close:'End tour',pop:'Pop.',gdp:'GDP',pc:'per capita',share:'Copy link',copied:'Copied'},
 es:{btn:'Recorridos',menu:'🧭 Recorridos',play:'▶ Reproducir',pause:'⏸ Pausa',today:'Hoy',close:'Terminar',pop:'Pobl.',gdp:'PIB',pc:'per cápita',share:'Copiar enlace',copied:'Copiado'}}[LG];
// 历史巡游：[lat,lon,a3,中文地名,英文地名,年份,中文说明,英文说明]
const T={
zhenghe:{zh:'郑和第七次下西洋（1431–1433）',en:"Zheng He's 7th voyage (1431–1433)",sub:{zh:'明宣宗时期，郑和最后一次远航：从南京出发，经东南亚、印度洋到波斯湾和东非。每一站都看看这些地方今天的样子。',en:'The last of the Ming treasure voyages, from Nanjing through Southeast Asia and the Indian Ocean to the Persian Gulf and East Africa — with each stop as it is today.'},s:[
[32.06,118.79,'CHN','南京（龙江港）','Nanjing','1430','宣德五年，郑和奉命第七次出使西洋，船队从南京龙江出发，沿长江出海。','In 1430 the Xuande Emperor sent Zheng He on his seventh voyage; the fleet left Nanjing down the Yangtze.'],
[25.96,119.52,'CHN','长乐太平港（福建）','Changle, Fujian','1431','船队在福建长乐等候季风，郑和在此立《天妃灵应之记》碑，记载了七次下西洋的经过。','The fleet waited for the monsoon at Changle, where Zheng He set up a stele recording all seven voyages.',[[31.4, 121.9], [28.5, 123.0]]],
[13.77,109.22,'VNM','占城（今越南归仁一带）','Champa (Quy Nhon, Vietnam)','1432','占城是下西洋的第一站，船队在这里补给淡水和粮食。','Champa was the first port of call, for water and supplies.',[[22.0, 117.5], [17.0, 111.5]]],
[-7.25,112.75,'IDN','爪哇（苏鲁马益，今泗水）','Java (Surabaya)','1432','爪哇是当时东南亚的贸易大国，船队在此停留交易。','Java was a major trading power; the fleet stopped to trade.',[[6.0, 108.5], [-4.0, 108.0], [-6.3, 111.0]]],
[-2.99,104.76,'IDN','旧港（今巨港）','Palembang','1432','旧港曾设有明朝册封的宣慰司，是华人聚居的港口。','Palembang had a Ming-recognised Pacification Office and a large Chinese community.',[[-6.0, 109.0], [-3.0, 106.6], [-2.2, 105.2]]],
[2.19,102.25,'MYS','满剌加（马六甲）','Malacca','1432','马六甲是船队的中转基地，修有仓库，分船队从这里驶往各地。','Malacca served as the fleet’s depot; squadrons fanned out from here.',[[-1.5, 105.0], [0.8, 104.5], [1.2, 103.7]]],
[5.18,97.15,'IDN','苏门答剌（今苏门答腊北部）','Samudera (North Sumatra)','1432','苏门答剌位于马六甲海峡西口，是进入印度洋前的最后一站。','At the western mouth of the Strait of Malacca — the last stop before the Indian Ocean.'],
[6.03,80.22,'LKA','锡兰山（今斯里兰卡）','Ceylon (Sri Lanka)','1432','郑和船队多次到访锡兰，在加勒留下过用中文、泰米尔文、波斯文三种文字刻写的布施碑。','The fleets visited Ceylon repeatedly; a trilingual stele (Chinese, Tamil, Persian) was found at Galle.',[[6.0, 94.5], [5.6, 82.0]]],
[11.25,75.78,'IND','古里（今印度卡利卡特）','Calicut, India','1432','古里是印度洋贸易的枢纽，号称“西洋大国”。据记载，郑和在返航途中于古里一带去世。','Calicut was the hub of Indian Ocean trade; Zheng He is believed to have died near here on the return voyage.',[[5.8, 79.5], [7.3, 77.3], [8.6, 76.3]]],
[27.10,56.45,'IRN','忽鲁谟斯（霍尔木兹）','Hormuz','1433','忽鲁谟斯扼守波斯湾口，是这次远航主船队到达的最远处。','Hormuz, guarding the Persian Gulf, was the farthest point of the main fleet.',[[17.0, 68.0], [22.5, 60.5], [26.3, 57.0]]],
[2.05,45.32,'SOM','木骨都束（今摩加迪沙）','Mogadishu','1432','分船队远达东非，到过木骨都束、竹步、麻林等地。','A detached squadron reached East Africa — Mogadishu and further south.',[[26.3, 57.0], [22.5, 60.5], [14.0, 54.5], [11.0, 52.3], [5.0, 49.5]]],
[32.06,118.79,'CHN','回到南京','Back to Nanjing','1433','宣德八年船队返回，此后明朝再未组织下西洋。','The fleet returned in 1433; the Ming never sent another voyage.',[[4.0, 55.0], [5.5, 80.6], [5.8, 95.0], [3.0, 100.7], [1.2, 103.8], [3.5, 105.5], [10.0, 110.0], [21.5, 117.0], [28.5, 123.0], [31.4, 121.9]]]]},
magellan:{zh:'麦哲伦-埃尔卡诺环球航行（1519–1522）',en:'Magellan–Elcano circumnavigation (1519–1522)',sub:{zh:'人类第一次环绕地球一周：5 艘船、约 240 人从西班牙出发，三年后只有维多利亚号和 18 人回到起点。',en:'The first voyage around the world: five ships and about 240 men left Spain; three years later the Victoria returned with 18.'},s:[
[36.78,-6.35,'ESP','桑卢卡尔-德巴拉梅达（西班牙）','Sanlúcar de Barrameda, Spain','1519','1519 年 9 月 20 日，麦哲伦率 5 艘船从瓜达尔基维尔河口出海，寻找通往香料群岛的西行航线。','On 20 September 1519 Magellan sailed with five ships to find a westward route to the Spice Islands.'],
[28.47,-16.25,'ESP','特内里费（加那利群岛）','Tenerife, Canary Islands','1519','在加那利群岛补给后横渡大西洋。','A last resupply in the Canaries before crossing the Atlantic.'],
[-22.91,-43.17,'BRA','瓜纳巴拉湾（今里约热内卢）','Guanabara Bay (Rio de Janeiro)','1519','12 月抵达南美洲，在今里约热内卢一带停泊补给。','In December the fleet reached South America and anchored at today’s Rio de Janeiro.'],
[-34.9,-56.2,'URY','拉普拉塔河口','Río de la Plata','1520','船队一度以为这片宽阔的河口就是通往太平洋的海峡，探查后发现是河。','They hoped the vast estuary was the strait to the other ocean — it was a river.'],
[-49.31,-67.73,'ARG','圣胡利安港（阿根廷）','Puerto San Julián, Argentina','1520','在这里过冬五个月，平定了一场哗变，圣地亚哥号触礁沉没。','They wintered here five months, put down a mutiny and lost the Santiago in a storm.'],
[-53.16,-70.92,'CHL','麦哲伦海峡（智利）','Strait of Magellan, Chile','1520','用 38 天穿过这条曲折的海峡，进入一片平静的大洋，麦哲伦把它叫作“太平洋”。','After 38 days in the strait they entered a calm ocean that Magellan named the Pacific.'],
[13.44,144.79,'GUM','关岛','Guam','1521','横渡太平洋用了三个多月，船员因缺粮和坏血病死了很多，1521 年 3 月到达关岛。','Crossing the Pacific took over three months; many died of hunger and scurvy before Guam in March 1521.'],
[10.29,123.97,'PHL','宿务与麦克坦岛（菲律宾）','Cebu and Mactan, Philippines','1521','1521 年 4 月 27 日，麦哲伦在麦克坦岛与拉普拉普的战斗中阵亡。','On 27 April 1521 Magellan was killed at Mactan fighting Lapulapu.',[[12.5, 126.0], [10.0, 125.0]]],
[0.68,127.40,'IDN','蒂多雷（摩鹿加群岛）','Tidore, Moluccas','1521','剩下的船员在埃尔卡诺等人带领下到达香料群岛，装满丁香。','Under Elcano and others the survivors reached the Spice Islands and loaded cloves.',[[8.5, 123.8], [5.5, 125.6], [2.5, 127.3]]],
[-34.36,18.47,'ZAF','好望角','Cape of Good Hope','1522','维多利亚号向西横穿印度洋，绕过好望角，一路缺粮。','The Victoria crossed the Indian Ocean westward and rounded the Cape, short of food.',[[-9.5, 124.0], [-12.0, 115.0], [-30.0, 40.0], [-36.0, 22.0]]],
[14.92,-23.51,'CPV','佛得角','Cape Verde','1522','在葡萄牙控制的佛得角补给时，有船员被扣留。','At Portuguese-held Cape Verde some of the crew were detained.'],
[36.78,-6.35,'ESP','回到桑卢卡尔','Back to Sanlúcar','1522','1522 年 9 月 6 日，维多利亚号载着 18 人回到西班牙，完成第一次环球航行。','On 6 September 1522 the Victoria returned with 18 men — the first circumnavigation.',[[22.0, -21.0], [32.0, -12.0]]]]},
zhangqian:{zh:'张骞出使西域（前 139–前 126）',en:"Zhang Qian's mission to the Western Regions (139–126 BCE)",sub:{zh:'汉武帝派张骞联络大月氏夹击匈奴。这趟出使用了十三年，打通了后来丝绸之路的方向。路线的具体位置史学界有不同说法，这里取通行的大致位置。',en:'Emperor Wu of Han sent Zhang Qian to seek an alliance with the Yuezhi against the Xiongnu. The 13-year journey opened the way for the Silk Road. Locations are approximate.'},s:[
[34.27,108.94,'CHN','长安（今西安）','Chang’an (Xi’an)','前 139','张骞带一百多人从长安出发，向西寻找大月氏。','Zhang Qian left Chang’an with over a hundred men to find the Yuezhi.'],
[38.93,100.45,'CHN','河西走廊','Hexi Corridor','前 139','途经河西时被匈奴扣留，一扣就是十多年，他始终保存着汉朝的符节。','Captured by the Xiongnu in the Hexi region, he was held for over ten years but kept the Han envoy’s staff.'],
[40.53,70.94,'UZB','大宛（今费尔干纳盆地）','Dayuan (Fergana Valley)','约前 129','逃出后翻越葱岭到达大宛，大宛以出产良马（汗血马）闻名。','Escaping, he crossed the Pamirs to Dayuan, famous for its horses.'],
[42.32,69.60,'KAZ','康居（今哈萨克斯坦南部一带）','Kangju (southern Kazakhstan)','约前 129','大宛派人护送他到康居，再转往大月氏。','Dayuan sent guides to take him to Kangju and on to the Yuezhi.'],
[37.22,67.28,'UZB','大月氏（阿姆河北岸）','Greater Yuezhi (Amu Darya)','约前 128','大月氏已在阿姆河流域安居，不愿再东返与匈奴作战，联盟没有谈成。','The Yuezhi had settled by the Amu Darya and no longer wished to fight the Xiongnu.'],
[36.76,66.90,'AFG','大夏（今阿富汗巴尔赫一带）','Daxia / Bactria (Balkh)','约前 128','在大夏看到了从身毒（印度）转运来的蜀布和邛竹杖，推断有一条经西南通往印度的路。','In Bactria he saw Sichuan cloth traded via India, deducing a southwestern route.'],
[34.27,108.94,'CHN','回到长安','Back to Chang’an','前 126','归途又被匈奴扣留一年多，前 126 年回到长安，出发时的一百多人只剩两人。','Detained again on the way back, he reached Chang’an in 126 BCE with only one companion left.']]}};
// 数据巡游（运行时按地球仪数据生成）
const DT={gdp10:{zh:'环游世界 GDP 前十',en:'Around the world’s 10 largest economies',k:'gdp',n:10,asc:false},fert10:{zh:'生育率最低的十个国家和地区',en:'The 10 lowest fertility rates',k:'fert',n:10,asc:true},life10:{zh:'最长寿的十个国家和地区',en:'The 10 longest life expectancies',k:'life',n:10,asc:false}};
const tx=o=>o?(ZH?o.zh:(o.en||o.zh)):'';
function build(id){if(T[id]){const t=T[id];return{id,title:tx(t),sub:tx(t.sub),route:true,lens:null,stops:t.s.map(s=>({lat:s[0],lon:s[1],a3:s[2],name:ZH?s[3]:s[4],yr:s[5],text:ZH?s[6]:s[7],via:s[8]||[]}))}}
 const d=DT[id];if(!d)return null;const L=LENS[d.k];const arr=C.filter(c=>c.lk>=0&&c[L.k]!=null&&c.pop>=1e4).sort((a,b)=>d.asc?a[L.k]-b[L.k]:b[L.k]-a[L.k]).slice(0,d.n);
 return{id,title:tx(d),sub:'',route:false,lens:d.k,stops:arr.map((c,i)=>({ci:C.indexOf(c),a3:c.a3,name:(ZH?'第 '+(i+1)+' 名 · ':'#'+(i+1)+' · ')+c.zh,yr:c[L.k+'Y']||'',text:`${L.t}：${L.fmt(c[L.k])}`}))}}
let TOUR=null,IX=0,PLAY=false,tm=null;
const css=document.createElement('style');css.textContent=`#tourCard{position:fixed;left:50%;transform:translateX(-50%);bottom:72px;z-index:12;width:min(560px,calc(100% - 24px));background:rgba(12,18,26,.94);border:1px solid rgba(212,168,76,.55);border-radius:14px;padding:12px 14px 10px;color:#e9e2cf;font:14px/1.6 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);display:none}
#tourCard .tt{color:#d9b25f;font-size:12px;display:flex;justify-content:space-between;gap:8px}#tourCard h4{margin:4px 0 2px;font-size:17px;color:#fff3d6}#tourCard .yr{color:#d9b25f;font-weight:600;margin-left:6px;font-size:13px}#tourCard p{margin:4px 0;color:#d8d2c2}#tourCard .td{color:#9aa3a8;font-size:12.5px;border-top:1px solid rgba(255,255,255,.08);margin-top:6px;padding-top:6px}
#tourCard .tb{display:flex;gap:6px;margin-top:8px;align-items:center}#tourCard button{background:#1c2733;color:#e9e2cf;border:1px solid rgba(212,168,76,.4);border-radius:8px;padding:5px 11px;cursor:pointer;font-size:13px}#tourCard button:hover{border-color:#d9b25f}#tourCard .sp{flex:1}
#tourMenu{position:fixed;right:64px;top:58px;z-index:13;background:rgba(12,18,26,.96);border:1px solid rgba(212,168,76,.55);border-radius:12px;padding:8px;display:none;width:280px}#tourMenu b{display:block;color:#d9b25f;font-size:13px;margin:2px 6px 6px}#tourMenu a{display:block;color:#e9e2cf;text-decoration:none;padding:7px 8px;border-radius:8px;font-size:14px;cursor:pointer}#tourMenu a:hover{background:#1c2733}
body.game #tourCard,body.game #tourMenu{display:none!important}@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#tourMenu{right:8px;left:8px;top:auto;bottom:170px;width:auto}#tourCard{bottom:64px}}`;document.head.appendChild(css);
const card=document.createElement('div');card.id='tourCard';document.body.appendChild(card);
const menu=document.createElement('div');menu.id='tourMenu';document.body.appendChild(menu);
menu.innerHTML=`<b>${UI.menu}</b>`+Object.keys(T).map(k=>`<a data-t="${k}">${tx(T[k])}</a>`).join('')+'<div style="border-top:1px solid rgba(255,255,255,.08);margin:6px 0"></div>'+Object.keys(DT).map(k=>`<a data-t="${k}">📊 ${tx(DT[k])}</a>`).join('');
menu.onclick=e=>{const a=e.target.closest('[data-t]');if(!a)return;menu.style.display='none';start(a.dataset.t,0)};
const today=a3=>{const c=byA3[a3];if(!c)return'';const p=[];if(c.gdp!=null)p.push(`${UI.gdp} ${LENS.gdp.fmt(c.gdp)}`);if(c.pop!=null)p.push(`${UI.pop} ${LENS.pop.fmt(c.pop)}`);if(c.pc!=null)p.push(`${UI.pc} ${LENS.pc.fmt(c.pc)}`);return `${UI.today} · ${c.zh}：${p.join(' · ')}`};
function show(){const t=TOUR,s=t.stops[IX];window.__pin={lat:s.lat!=null?s.lat:null,lon:s.lon,name:s.name.replace(/^第 \d+ 名 · |^#\d+ · /,'')};
 if(s.ci!=null){window.__pin=null;flyTo(s.ci,1)}else flyLL(s.lat,s.lon,t.route?3.2:4);
 card.innerHTML=`<div class="tt"><span>🧭 ${t.title}</span><span>${IX+1} / ${t.stops.length}</span></div><h4>${s.name}${s.yr?`<span class="yr">${s.yr}</span>`:''}</h4>${IX===0&&t.sub?`<p style="color:#bdb6a5;font-size:13px">${t.sub}</p>`:''}<p>${s.text}</p>${t.route?`<div class="td">${today(s.a3)}</div>`:''}
 <div class="tb"><button data-a="prev">‹</button><button data-a="play">${PLAY?UI.pause:UI.play}</button><button data-a="next">›</button><span class="sp"></span><button data-a="share">${UI.share}</button><button data-a="close">✕</button></div>`;
 card.style.display='block';try{history.replaceState(null,'',location.pathname+'?tour='+t.id+'&stop='+(IX+1))}catch(e){}draw()}
function go(i){if(!TOUR)return;IX=Math.max(0,Math.min(TOUR.stops.length-1,i));show();if(PLAY){clearTimeout(tm);if(IX<TOUR.stops.length-1)tm=setTimeout(()=>go(IX+1),7500);else{PLAY=false;show()}}}
function start(id,i){const t=build(id);if(!t)return;if(sel>=0)closePanel();if(window.__realOn===undefined){}TOUR=t;if(t.lens)setLens(t.lens);PLAY=false;go(i||0)}
function stop(){TOUR=null;PLAY=false;clearTimeout(tm);card.style.display='none';window.__pin=null;try{history.replaceState(null,'',location.pathname)}catch(e){}draw()}
card.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='prev')go(IX-1);else if(a==='next')go(IX+1);else if(a==='close')stop();else if(a==='play'){PLAY=!PLAY;if(PLAY&&IX>=TOUR.stops.length-1)IX=-1;go(PLAY?IX+1:IX)}else if(a==='share'){try{navigator.clipboard.writeText(location.href);b.textContent=UI.copied}catch(e){}}};
document.addEventListener('keydown',e=>{if(!TOUR||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'){go(IX+1);e.preventDefault()}else if(e.key==='ArrowLeft'){go(IX-1);e.preventDefault()}else if(e.key==='Escape')stop()});
// 航线：沿大圆弧画已走过的路线
const gc=(a,b,n)=>{const r=Math.PI/180,v=(la,lo)=>[Math.cos(la*r)*Math.cos(lo*r),Math.cos(la*r)*Math.sin(lo*r),Math.sin(la*r)];const A=v(a[0],a[1]),B=v(b[0],b[1]);const d=Math.acos(Math.max(-1,Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2])));const out=[];for(let i=0;i<=n;i++){const t=i/n;const s1=d<1e-6?1-t:Math.sin((1-t)*d)/Math.sin(d),s2=d<1e-6?t:Math.sin(t*d)/Math.sin(d);const x=s1*A[0]+s2*B[0],y=s1*A[1]+s2*B[1],z=s1*A[2]+s2*B[2];out.push([Math.atan2(y,x)/r,Math.asin(Math.max(-1,Math.min(1,z/Math.hypot(x,y,z))))/r])}return out};
window.__gPost=()=>{if(!TOUR||!TOUR.route)return;const S=TOUR.stops;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=1;i<S.length;i++){const P=[[S[i-1].lat,S[i-1].lon]].concat(S[i].via,[[S[i].lat,S[i].lon]]);let seg=[];for(let j=1;j<P.length;j++)seg=seg.concat(gc(P[j-1],P[j],24));const done=i<=IX;ctx.strokeStyle=done?'rgba(224,72,62,.95)':'rgba(255,236,190,.35)';ctx.lineWidth=done?2.6:1.6;ctx.setLineDash(done?[]:[5,6]);ctx.beginPath();let first=true;for(const [lo,la] of seg){const q=geoProj(lo,la);if(q[2]<0){first=true;continue}if(first){ctx.moveTo(q[0],q[1]);first=false}else ctx.lineTo(q[0],q[1])}ctx.stroke()}
 ctx.setLineDash([]);S.forEach((s,i)=>{const q=geoProj(s.lon,s.lat);if(q[2]<0.05||i===IX)return;ctx.fillStyle=i<IX?'#e0483e':'rgba(255,236,190,.8)';ctx.beginPath();ctx.arc(q[0],q[1],3.5,0,7);ctx.fill()});ctx.restore()};
const bar=document.getElementById('plusBar');if(bar){const b=document.createElement('button');b.textContent='🧭';b.title=UI.btn;b.onclick=()=>{menu.style.display=menu.style.display==='block'?'none':'block'};bar.appendChild(b)}
const q=new URLSearchParams((window.__Q0||'').slice(1));const tid=q.get('tour');if(tid&&(T[tid]||DT[tid]))setTimeout(()=>start(tid,(+q.get('stop')||1)-1),900);
window.globeTours={list:()=>Object.keys(T).concat(Object.keys(DT)),start,stop,go:i=>go(i)};
}catch(e){console.warn('tours',e)}})();

// ===== 分享卡：点国家 → 生成竖版图片（国旗 + 指标 + 世界排名 + 和中国比 + 二维码） =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={
 zh:{btn:'📤 生成分享卡',kick:'BruceTools · 世界文明地球仪',rank:(r,n)=>`世界第 ${r} / ${n}`,rk:r=>`第 ${r}`,vsCN:(k,x)=>x>=1?`${k}是中国的 ${x>=10?Math.round(x):x.toFixed(1)} 倍`:`${k}约为中国的 ${Math.round(x*100)}%`,scan:n=>`扫码 · 在 3D 地球上看${n}`,src:'数据：世界银行、联合国等官方来源 · 国界按中国官方立场绘制',save:'保存图片',share:'分享',copy:'复制链接',copied:'已复制',close:'关闭',tip:'长按图片也可以保存',pc:'人均 GDP'},
 en:{btn:'📤 Share card',kick:'BruceTools · Civ Globe',rank:(r,n)=>`#${r} of ${n} worldwide`,rk:r=>`#${r}`,vsCN:(k,x)=>`${k}: ${x>=10?Math.round(x):x.toFixed(1)}× China`,scan:n=>`Scan to explore ${n} on the 3D globe`,src:'Data: World Bank, UN and other official sources',save:'Save image',share:'Share',copy:'Copy link',copied:'Copied',close:'Close',tip:'You can also long-press the image to save it',pc:'GDP per capita'},
 es:{btn:'📤 Tarjeta para compartir',kick:'BruceTools · Globo Civ',rank:(r,n)=>`Puesto ${r} de ${n}`,rk:r=>`#${r}`,vsCN:(k,x)=>`${k}: ${x>=10?Math.round(x):x.toFixed(1)}× China`,scan:n=>`Escanea para ver ${n} en el globo 3D`,src:'Datos: Banco Mundial, ONU y otras fuentes oficiales',save:'Guardar imagen',share:'Compartir',copy:'Copiar enlace',copied:'Copiado',close:'Cerrar',tip:'También puedes mantener pulsada la imagen para guardarla',pc:'PIB per cápita'}}[LG];
const FLA2={"ABW":"aw","AFG":"af","AGO":"ao","AIA":"ai","ALA":"ax","ALB":"al","AND":"ad","ARE":"ae","ARG":"ar","ARM":"am","ASM":"as","ATA":"aq","ATF":"tf","ATG":"ag","AUS":"au","AUT":"at","AZE":"az","BDI":"bi","BEL":"be","BEN":"bj","BES":"bq","BFA":"bf","BGD":"bd","BGR":"bg","BHR":"bh","BHS":"bs","BIH":"ba","BLM":"bl","BLR":"by","BLZ":"bz","BMU":"bm","BOL":"bo","BRA":"br","BRB":"bb","BRN":"bn","BTN":"bt","BVT":"bv","BWA":"bw","CAF":"cf","CAN":"ca","CCK":"cc","CHE":"ch","CHL":"cl","CHN":"cn","CIV":"ci","CMR":"cm","COD":"cd","COG":"cg","COK":"ck","COL":"co","COM":"km","CPV":"cv","CRI":"cr","CUB":"cu","CUW":"cw","CXR":"cx","CYM":"ky","CYP":"cy","CZE":"cz","DEU":"de","DJI":"dj","DMA":"dm","DNK":"dk","DOM":"do","DZA":"dz","ECU":"ec","EGY":"eg","ERI":"er","ESH":"eh","ESP":"es","EST":"ee","ETH":"et","FIN":"fi","FJI":"fj","FLK":"fk","FRA":"fr","FRO":"fo","FSM":"fm","GAB":"ga","GBR":"gb","GEO":"ge","GGY":"gg","GHA":"gh","GIB":"gi","GIN":"gn","GLP":"gp","GMB":"gm","GNB":"gw","GNQ":"gq","GRC":"gr","GRD":"gd","GRL":"gl","GTM":"gt","GUF":"gf","GUM":"gu","GUY":"gy","HMD":"hm","HND":"hn","HRV":"hr","HTI":"ht","HUN":"hu","IDN":"id","IMN":"im","IND":"in","IOT":"io","IRL":"ie","IRN":"ir","IRQ":"iq","ISL":"is","ISR":"il","ITA":"it","JAM":"jm","JEY":"je","JOR":"jo","JPN":"jp","KAZ":"kz","KEN":"ke","KGZ":"kg","KHM":"kh","KIR":"ki","KNA":"kn","KOR":"kr","KWT":"kw","LAO":"la","LBN":"lb","LBR":"lr","LBY":"ly","LCA":"lc","LIE":"li","LKA":"lk","LSO":"ls","LTU":"lt","LUX":"lu","LVA":"lv","MAF":"mf","MAR":"ma","MCO":"mc","MDA":"md","MDG":"mg","MDV":"mv","MEX":"mx","MHL":"mh","MKD":"mk","MLI":"ml","MLT":"mt","MMR":"mm","MNE":"me","MNG":"mn","MNP":"mp","MOZ":"mz","MRT":"mr","MSR":"ms","MTQ":"mq","MUS":"mu","MWI":"mw","MYS":"my","MYT":"yt","NAM":"na","NCL":"nc","NER":"ne","NFK":"nf","NGA":"ng","NIC":"ni","NIU":"nu","NLD":"nl","NOR":"no","NPL":"np","NRU":"nr","NZL":"nz","OMN":"om","PAK":"pk","PAN":"pa","PCN":"pn","PER":"pe","PHL":"ph","PLW":"pw","PNG":"pg","POL":"pl","PRI":"pr","PRK":"kp","PRT":"pt","PRY":"py","PSE":"ps","PYF":"pf","QAT":"qa","REU":"re","ROU":"ro","RUS":"ru","RWA":"rw","SAU":"sa","SDN":"sd","SEN":"sn","SGP":"sg","SGS":"gs","SHN":"sh","SJM":"sj","SLB":"sb","SLE":"sl","SLV":"sv","SMR":"sm","SOM":"so","SPM":"pm","SRB":"rs","SSD":"ss","STP":"st","SUR":"sr","SVK":"sk","SVN":"si","SWE":"se","SWZ":"sz","SXM":"sx","SYC":"sc","SYR":"sy","TCA":"tc","TCD":"td","TGO":"tg","THA":"th","TJK":"tj","TKL":"tk","TKM":"tm","TLS":"tl","TON":"to","TTO":"tt","TUN":"tn","TUR":"tr","TUV":"tv","TZA":"tz","UGA":"ug","UKR":"ua","UMI":"um","URY":"uy","USA":"us","UZB":"uz","VAT":"va","VCT":"vc","VEN":"ve","VGB":"vg","VIR":"vi","VNM":"vn","VUT":"vu","WLF":"wf","WSM":"ws","YEM":"ye","ZAF":"za","ZMB":"zm","ZWE":"zw"};window.__FLA2=FLA2;
const st=document.createElement('style');st.textContent=`
.shareBtn{display:block;width:100%;margin:8px 0 2px;padding:8px 12px;border-radius:10px;background:rgba(20,30,42,.9);border:1px solid rgba(212,168,76,.7);color:#f3e3b8;font-weight:700;font-size:14px;cursor:pointer}
.shareBtn:hover{filter:brightness(1.2)}
#shareMod{position:fixed;inset:0;z-index:60;background:rgba(3,6,10,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px}
#shareMod img{max-height:calc(100vh - 120px);max-width:92vw;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#shareMod .b{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#shareMod button,#shareMod a{padding:9px 16px;border-radius:20px;border:1.5px solid #e3b85a;background:linear-gradient(180deg,#6b5524,#46361a);color:#ffe7a8;font:700 14px sans-serif;text-decoration:none;cursor:pointer}
#shareMod .t{color:#a8a08c;font-size:12px}`;document.head.appendChild(st);
let qrP=null;const loadQR=()=>qrP||(qrP=new Promise((ok,no)=>{if(window.qrcode)return ok();const s=document.createElement('script');s.src='/map/world/qr.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)}));
const img=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const FONT='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function fit(x,t,max,size,w){let s=size;x.font=`${w||900} ${s}px ${FONT}`;while(x.measureText(t).width>max&&s>20){s-=2;x.font=`${w||900} ${s}px ${FONT}`}return s}
async function card(ci){
 const c=C[ci];const W=1080,H=1920;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d1622');g.addColorStop(1,'#05080d');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(227,184,90,.75)';x.lineWidth=4;x.strokeRect(24,24,W-48,H-48);
 x.fillStyle='#d9b25f';x.font=`700 34px ${FONT}`;x.fillText(T.kick,70,110);
 const a2=FLA2[c.a3];let y=170;
 if(a2){const f=await img('/map/flags/'+a2+'.svg');if(f){x.drawImage(f,70,y,240,180);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=2;x.strokeRect(70,y,240,180)}}
 const nameX=a2?350:70;x.fillStyle='#fff';fit(x,c.zh,W-nameX-70,110);x.fillText(c.zh,nameX,y+100);
 const en2=c.en&&c.en!==c.zh?c.en:'';if(en2){x.fillStyle='#a8a08c';fit(x,en2,W-nameX-70,34,400);x.fillText(en2,nameX,y+160)}
 y=420;
 const L=LENS[lens];const hero=L&&L.k&&c[L.k]!=null&&L.list?[L,c[L.k],c.rk&&c.rk[L.k],L.list.length]:null;
 if(hero){x.fillStyle='rgba(107,85,36,.35)';x.strokeStyle='#e3b85a';x.lineWidth=3;x.beginPath();x.roundRect(60,y,W-120,230,24);x.fill();x.stroke();
  x.fillStyle='#ffd86b';x.font=`700 40px ${FONT}`;x.fillText(L.t,100,y+64);
  x.fillStyle='#fff';fit(x,L.fmt(hero[1]),W-200,100);x.fillText(L.fmt(hero[1]),100,y+170);
  if(hero[2]){x.fillStyle='#ffd86b';x.font=`700 38px ${FONT}`;const t=T.rank(hero[2],hero[3]);x.fillText(t,W-100-x.measureText(t).width,y+64)}
  y+=270}
 const KS=['gdp','pc','pop','life','hdi','hap','net','fert','urb'].filter(k=>LENS[k]&&c[LENS[k].k]!=null&&(!L||k!==lens)).slice(0,hero?6:8);
 for(const k of KS){const l=LENS[k],v=c[l.k],r=c.rk&&c.rk[l.k];
  x.fillStyle='rgba(255,255,255,.05)';x.beginPath();x.roundRect(60,y,W-120,96,16);x.fill();
  x.fillStyle='#cfc6b0';x.font=`500 36px ${FONT}`;x.fillText(l.t,100,y+62);
  const vs=l.fmt(v);x.fillStyle='#fff';x.font=`800 42px ${FONT}`;const rw=r?190:0;x.fillText(vs,W-100-rw-x.measureText(vs).width,y+63);
  if(r){x.fillStyle='#7ee0b6';x.font=`700 34px ${FONT}`;const t=T.rk(r);x.fillText(t,W-100-x.measureText(t).width,y+62)}
  y+=110}
 const cn=C.find(o=>o.a3==='CHN');
 if(cn&&c.a3!=='CHN'&&c.pc&&cn.pc){y+=10;x.fillStyle='#ffd86b';fit(x,T.vsCN(T.pc,c.pc/cn.pc),W-140,44,800);x.fillText(T.vsCN(T.pc,c.pc/cn.pc),70,y+40);y+=70}
 const url=`https://brucetools.com${location.pathname.replace(/[^/]*$/,'')}#${lens!=='terrain'?'l='+lens+'&':''}c=${c.a3}`;
 try{await loadQR();const q=qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),S=300,m=S/(n+8),qx=70,qy=H-420;
  x.fillStyle='#fff';x.fillRect(qx,qy,S,S);x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(qx+(k+4)*m,qy+(r+4)*m,Math.ceil(m),Math.ceil(m))}catch(e){}
 x.fillStyle='#fff';const sc=T.scan(c.zh);fit(x,sc,W-480,40,800);x.fillText(sc,410,H-320);
 x.fillStyle='#d9b25f';x.font=`700 36px ${FONT}`;x.fillText('brucetools.com/map/world',410,H-250);
 x.fillStyle='#857f6e';fit(x,T.src,W-140,24,400);x.fillText(T.src,70,H-70);
 return [cv,url];
}
async function show(ci){const [cv,url]=await card(ci);const durl=cv.toDataURL('image/png');const name=(C[ci].en||C[ci].a3).replace(/[^\w-]+/g,'_')+'_brucetools.png';
 const m=document.createElement('div');m.id='shareMod';m.innerHTML=`<img alt=""><div class="b"><a download="${name}">${T.save}</a>${navigator.share?`<button data-a="share">${T.share}</button>`:''}<button data-a="copy">${T.copy}</button><button data-a="x">${T.close}</button></div><div class="t">${T.tip}</div>`;
 m.querySelector('img').src=durl;m.querySelector('a').href=durl;document.body.appendChild(m);
 m.onclick=async e=>{const a=e.target.dataset&&e.target.dataset.a;if(e.target===m||a==='x'){m.remove();return}
  if(a==='copy'){try{await navigator.clipboard.writeText(url);e.target.textContent=T.copied}catch(_){}}
  if(a==='share'){try{const b=await (await fetch(durl)).blob();const f=new File([b],name,{type:'image/png'});const d={title:C[ci].zh,url};if(navigator.canShare&&navigator.canShare({files:[f]}))d.files=[f];await navigator.share(d)}catch(_){}}}}
window.__shareCard=ci=>show(ci==null?sel:ci);
const _op2=openPanel;openPanel=function(ci){_op2(ci);try{const p=$('panel');if(!p||p.querySelector('.shareBtn'))return;const b=document.createElement('button');b.className='shareBtn';b.textContent=T.btn;b.onclick=()=>show(ci);const h=p.querySelector('.enterMap')||p.querySelector('.sub')||p.querySelector('h2');h.insertAdjacentElement('afterend',b)}catch(e){}};
}catch(e){console.warn('share',e)}})();

// ===== 中国省份模式：中国拆成 34 个省级行政区，和其他国家同一套颜色比较；点省份看「相当于哪个国家」 =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={
 zh:{btn:'省',cmp:'⚖️ 和国家或省份对比',tap:'点一下就对比',tip:'中国按省份看',on:'🗺 按省份看中国',off:'🗺 合并回中国',eq:'GDP 最接近的国家',eqP:'人口最接近的国家',wr:r=>`若是一个国家，GDP 世界第 ${r}`,cr:(r,n)=>`全国第 ${r} / ${n}`,area:'面积',dens:'人口密度',src:'省 GDP：各省统计 2025（经中国文明地图整理）；人口：各省 2025 年统计公报；面积：各省政府公布；台湾地区、香港、澳门同中国文明地图。国界与行政区划按中国官方标准。',back:'← 返回中国',sar:'香港、澳门面积太小，地球上没有单独格子，数据见下方列表',list:'省份 GDP 排行',km:'km²',dk:'人/km²',open:'进入中国文明地图 →'},
 en:{btn:'Prov',cmp:'⚖️ Compare with a country or province',tap:'tap to compare',tip:'China by province',on:'🗺 View China by province',off:'🗺 Merge back into China',eq:'Countries with the closest GDP',eqP:'Countries with the closest population',wr:r=>`As a country, its GDP would rank #${r} in the world`,cr:(r,n)=>`#${r} of ${n} in China`,area:'Area',dens:'Density',src:'Provincial GDP: provincial statistics 2025; population: 2025 provincial bulletins; area: provincial governments; Taiwan region, Hong Kong and Macao as on the China map. Borders follow China\'s official standard.',back:'← Back to China',sar:'Hong Kong and Macao are too small for their own cells; see the list below',list:'Provinces by GDP',km:'km²',dk:'/km²',open:'Open the China Civ map →'},
 es:{btn:'Prov',cmp:'⚖️ Comparar con un país o provincia',tap:'toca para comparar',tip:'China por provincias',on:'🗺 Ver China por provincias',off:'🗺 Volver a China',eq:'Países con PIB más parecido',eqP:'Países con población más parecida',wr:r=>`Si fuera un país, su PIB sería el n.º ${r} del mundo`,cr:(r,n)=>`N.º ${r} de ${n} en China`,area:'Superficie',dens:'Densidad',src:'PIB provincial: estadísticas provinciales 2025; población: boletines provinciales de 2025; superficie: gobiernos provinciales; región de Taiwán, Hong Kong y Macao como en el mapa de China. Fronteras según el estándar oficial de China.',back:'← Volver a China',sar:'Hong Kong y Macao son demasiado pequeños para tener celdas propias; ver la lista',list:'Provincias por PIB',km:'km²',dk:'/km²',open:'Abrir el mapa Civ de China →'}}[LG];
let PM=false,PD=null,PV=null,pcol=[],PLD=null;
const CNI=byA3.CHN?byA3.CHN.i:-1;if(CNI<0)return;
const name=p=>LG==='zh'?p.zh:p.en;
const load=()=>PLD||(PLD=fetch('/map/world/cnprov.json').then(r=>r.json()).then(j=>{PD=j;PV=new Int16Array(N).fill(-1);for(const [k,v] of j.cells)PV[k]=v;for(const p of j.p){p.gdp/=1.1306;p.pc=p.gdp/p.pop;if(p.area)p.dens=p.pop/p.area}return j}));
const KEYS={gdp:1,pc:1,pop:1,dens:1};
// 省份 GDP 时间轴：按各年人民币兑美元年平均汇率（国家统计局）把历年 GDP（亿元）换成美元，和各国同一把尺子比
const FXY={2004:8.2768,2005:8.1917,2006:7.9718,2007:7.6040,2008:6.9451,2009:6.8310,2010:6.7695,2011:6.4588,2012:6.3125,2013:6.1932,2014:6.1428,2015:6.2284,2016:6.6423,2017:6.7518,2018:6.6174,2019:6.8985,2020:6.8976,2021:6.4515,2022:6.7261,2023:7.0467,2024:7.1217,2025:7.19};
function provT(){if(!PD||!PD.ghY||typeof TLY==='undefined'||!TLY.length)return false;const t=tlT,i=Math.floor(t),f=t-i,y0=TLY[i],y1=TLY[Math.min(i+1,TLY.length-1)];const Y0=PD.ghY[0];
 const at=(p,y)=>{const j=y-Y0;if(!p.gh||j<0||j>=p.gh.length)return null;return p.gh[j]*1e8/(FXY[y]||7.19)/1.1306};
 const ar=(p,y)=>{const j=y-Y0;return p.gh&&j>=0&&j<p.gh.length?p.gh[j]:null};PD.p.forEach(p=>{const a=at(p,y0),b=at(p,y1);p.gT=a==null||b==null?null:Math.exp(Math.log(a)*(1-f)+Math.log(b)*f);const c=ar(p,y0),d=ar(p,y1);p.gR=c==null||d==null?null:Math.exp(Math.log(c)*(1-f)+Math.log(d)*f)});return true}
KEYS.gT=1;
function pc2(){pcol=[];const L=LENS[lens];if(lens==='gdpT'){if(!provT())return}if(!PD||!L||!L.k||!KEYS[L.k]||(TLK&&tlT<TLY.length-1-1e-6))return;PD.p.forEach((p,i)=>{const v=p[L.k];pcol[i]=v==null?null:ramp(L.ramp,L.norm(v))})}
const _rc=recolor;recolor=function(){_rc();if(PM)pc2()};
const _cc=cellCol;cellCol=function(k){if(PM&&PV&&PV[k]>=0){const c=pcol[PV[k]];if(c)return c}return _cc(k)};
const fm=(k,v)=>k==='gT'?LENS.gdpT.fmt(v):LENS[k]&&LENS[k].fmt?LENS[k].fmt(v):String(v);
let psel=-1;
const _post=window.__gPost;window.__gPost=function(){if(_post)try{_post()}catch(e){}if(!PM||!PV)return;const cellPx=R*SPACING;
 ctx.save();ctx.beginPath();for(let k=0;k<N;k++){if(PV[k]<0||PZ[k]<0)continue;const nb=G.nb[k],L=G.corn[k];for(let i=0;i<nb.length;i++){const n=nb[i];if(n>k&&PV[n]>=0&&PV[n]!==PV[k]){const a=L[i],b=L[(i+1)%L.length];ctx.moveTo(TX[a],TY[a]);ctx.lineTo(TX[b],TY[b])}}}
 ctx.strokeStyle=lens==='terrain'?'rgba(255,236,190,.6)':'rgba(20,16,8,.55)';ctx.lineWidth=Math.max(0.8,Math.min(1.8,cellPx*0.07));ctx.stroke();
 if(psel>=0){ctx.beginPath();for(let k=0;k<N;k++){if(PV[k]!==psel||PZ[k]<0)continue;const nb=G.nb[k],L=G.corn[k];for(let i=0;i<nb.length;i++)if(PV[nb[i]]!==psel){const a=L[i],b=L[(i+1)%L.length];ctx.moveTo(TX[a],TY[a]);ctx.lineTo(TX[b],TY[b])}}ctx.strokeStyle='#ffd86b';ctx.lineWidth=2.4;ctx.stroke()}
 if(cellPx>7){const Lk=LENS[lens]&&KEYS[LENS[lens].k]&&!(TLK&&tlT<TLY.length-1-1e-6)?LENS[lens].k:null;ctx.textAlign='center';ctx.textBaseline='middle';const fs=Math.max(11,Math.min(17,cellPx*0.6));const boxes=[];
  PD.p.slice().sort((a,b)=>b.n-a.n).forEach(p=>{if(p.lab==null||PZ[p.lab]<0.2)return;const x=PX[p.lab],y=PY[p.lab];if(x<0||x>W||y<40||y>H)return;const bw=fs*4.2,bh=fs*(Lk&&cellPx>10?2.2:1.2);if(boxes.some(b=>Math.abs(b[0]-x)<(b[2]+bw)/2&&Math.abs(b[1]-y)<(b[3]+bh)/2))return;boxes.push([x,y+bh*0.25,bw,bh]);
   ctx.font=`700 ${fs}px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle='#fff8e0';const t1=name(p);ctx.strokeText(t1,x,y);ctx.fillText(t1,x,y);
   if(Lk&&cellPx>10){ctx.font=`700 ${fs*0.82}px sans-serif`;if(p[Lk]==null)return;const t2=Lk==='gT'&&LG==='zh'&&p.gR!=null?(p.gR>=1e4?(p.gR/1e4).toFixed(2)+' 万亿元':Math.round(p.gR)+' 亿元'):fm(Lk,p[Lk]);ctx.fillStyle='#ffd86b';ctx.strokeText(t2,x,y+fs*1.05);ctx.fillText(t2,x,y+fs*1.05)}})}
 ctx.restore()};
function closest(v,key,n){return C.filter(c=>c.a3!=='CHN'&&c[key]!=null&&c.n>0).sort((a,b)=>Math.abs(Math.log(a[key]/v))-Math.abs(Math.log(b[key]/v))).slice(0,n)}
function openProv(pi){if(window.__cmpPP&&window.__cmpPP(pi))return;const p=PD.p[pi];psel=pi;sel=CNI;const P=$('panel');
 const byG=PD.p.slice().sort((a,b)=>b.gdp-a.gdp),r=byG.indexOf(p)+1,wr=C.filter(c=>c.a3!=='CHN'&&c.gdp>p.gdp&&c.n>0).length+1;
 const row=(l,v)=>`<div class="kv"><span>${l}</span><span>${v}</span></div>`;
 let h=`<button class="x" id="pclose">×</button><h2>${name(p)}</h2><div class="sub">${LG==='zh'?p.en:p.zh} · ${T.cr(r,PD.p.length)}</div>`;
 h+=row(LENS.gdp.t,fm('gdp',p.gdp))+row(LENS.pc.t,fm('pc',p.pc))+row(LENS.pop.t,fm('pop',p.pop))+(p.area?row(T.area,Math.round(p.area).toLocaleString()+' '+T.km):'')+(p.dens?row(T.dens,fm('dens',p.dens)):'');
 {const X={zh:['人均可支配收入','人均消费支出','城镇化率','元','全国第'],en:['Disposable income per capita','Consumption per capita','Urbanization','','#'],es:['Renta disponible per cápita','Consumo per cápita','Urbanización','','n.º ']}[LG];
  const rk3=k=>{const L=PD.p.filter(q=>q[k]!=null);return L.filter(q=>q[k]>p[k]).length+1+'/'+L.length};const yuan=v=>LG==='zh'?v.toLocaleString()+' '+X[3]:'¥'+v.toLocaleString();
  const rr=(l,v,k)=>`<div class="kv"><span>${l}</span><span>${v} <em style="opacity:.55;font-style:normal;font-size:11px">${X[4]}${rk3(k)}</em></span></div>`;
  if(p.inc)h+=rr(X[0],yuan(p.inc),'inc');if(p.con)h+=rr(X[1],yuan(p.con),'con');if(p.urb)h+=rr(X[2],p.urb.toFixed(1)+'%','urb')}
 h+=`<div class="note" style="color:var(--gold2,#ffd86b);font-weight:700">${T.wr(wr)}</div>`;
 if(p.gh&&p.gh.length>5){const G=p.gh,Y0=PD.ghY[0],Y1=PD.ghY[1],n=G.length,mx=Math.max(...G),w=300,hh=70;
  const X=i=>6+i/(n-1)*(w-12),Yv=v=>hh-6-v/mx*(hh-16);const pts=G.map((v,i)=>X(i).toFixed(1)+','+Yv(v).toFixed(1)).join(' ');
  const rk=y=>{const i=y-Y0;return PD.p.filter(q=>q.gh&&q.gh[i]>G[i]).length+1};
  const XL={zh:[`GDP 历年变化（${Y0}–${Y1}）`,`${Y0} 年以来增长 ${(G[n-1]/G[0]).toFixed(1)} 倍 · 全国排名 第 ${rk(Y0)} → 第 ${rk(Y1)}`],en:[`GDP ${Y0}–${Y1}`,`×${(G[n-1]/G[0]).toFixed(1)} since ${Y0} · rank #${rk(Y0)} → #${rk(Y1)}`],es:[`PIB ${Y0}–${Y1}`,`×${(G[n-1]/G[0]).toFixed(1)} desde ${Y0} · puesto ${rk(Y0)} → ${rk(Y1)}`]}[LG];
  h+=`<div class="note" style="margin-top:10px;color:var(--gold2,#ffd86b)">${XL[0]}</div><svg viewBox="0 0 ${w} ${hh}" style="width:100%;height:auto;display:block"><polyline points="6,${hh-6} ${pts} ${w-6},${hh-6}" fill="rgba(255,216,107,.15)" stroke="none"/><polyline points="${pts}" fill="none" stroke="#ffd86b" stroke-width="2"/><text x="6" y="${hh-8}" font-size="10" fill="#9aa3a8">${Y0}</text><text x="${w-6}" y="${hh-8}" font-size="10" fill="#9aa3a8" text-anchor="end">${Y1}</text></svg><div class="note" style="font-size:11.5px">${XL[1]}</div><button class="shareBtn" id="pTL">${{zh:'▶ 看各省 GDP 2004–2025 变化',en:'▶ Play provinces 2004–2025',es:'▶ Ver provincias 2004–2025'}[LG]}</button>`}
 h+=`<button class="shareBtn" id="pCmp">${T.cmp}</button>`;h+=`<div class="note" style="margin-top:10px;color:var(--gold2,#ffd86b)">${T.eq} · ${T.tap}</div>`+closest(p.gdp,'gdp',3).map(c=>`<div class="kv pcq" data-a="${c.a3}" style="cursor:pointer"><span>⚖️ ${c.zh}</span><span>${fm('gdp',c.gdp)}</span></div>`).join('');
 h+=`<div class="note" style="margin-top:10px;color:var(--gold2,#ffd86b)">${T.eqP}</div>`+closest(p.pop,'pop',3).map(c=>row(c.zh,fm('pop',c.pop))).join('');
 h+=`<a class="go" href="${LG==='en'?'/map/en/':'/map/'}">${T.open}</a><button class="shareBtn" id="pBack">${T.back}</button><div class="note" style="opacity:.6;font-size:11px">${T.src}${PD.src2?'；'+PD.src2[LG]:''}${PD.src3?'；'+PD.src3[LG]:''}</div>`;
 P.innerHTML=h;P.style.display='block';document.body.classList.add('po');$('pclose').onclick=()=>{psel=-1;closePanel()};$('pBack').onclick=()=>{psel=-1;openPanel(CNI)};try{const tb=$('pTL');if(tb)tb.onclick=()=>{psel=-1;closePanel();setLens('gdpT');setTimeout(()=>{const ix=TLY.indexOf(PD.ghY[0]);if(ix>=0){tlSet(ix);flyLL(33,108,2.2);setTimeout(()=>{$('tlPlay').click()},900)}},300)}}catch(_){}try{$('pCmp').onclick=()=>window.__cmp.prov(pi,null,true);P.querySelectorAll('.pcq').forEach(r=>r.onclick=()=>window.__cmp.prov(pi,r.dataset.a))}catch(e){}try{resize()}catch(e){}draw()}
function chinaList(){const byG=PD.p.slice().sort((a,b)=>b.gdp-a.gdp);return `<div class="note" style="margin-top:10px;color:var(--gold2,#ffd86b)">${T.list}</div>`+byG.map((p,i)=>`<div class="kv pvr" data-pi="${PD.p.indexOf(p)}" style="cursor:pointer"><span>${i+1}. ${name(p)}</span><span>${fm('gdp',p.gdp)}</span></div>`).join('')+`<div class="note" style="opacity:.6;font-size:11px">${T.sar}</div>`}
const _click=click;click=function(e){if(PM&&PV&&!(typeof GAME!=='undefined'&&GAME)&&lens!=='cities'){const k=cellAt(e);if(k>=0&&PV[k]>=0){spin=false;openProv(PV[k]);return}}psel=-1;_click(e)};
function setPM(on,fly){if(on&&!PD){load().then(()=>setPM(true,fly));return}PM=on;document.body.classList.toggle('cnp',on);const b=document.getElementById('pmBtn');if(b)b.classList.toggle('on',on);if(!on)psel=-1;recolor();
 if(on&&fly)try{flyLL(33,104,2.4)}catch(e){}draw();try{if(sel===CNI)openPanel(CNI)}catch(e){};try{const h=location.hash.replace(/[#&]cnp=1/,'');history.replaceState(null,'',location.pathname+(on?(h?h+'&':'#')+'cnp=1':h))}catch(e){}}
window.__cnProv={set:setPM,open:pi=>load().then(()=>{setPM(true);openProv(pi)}),data:()=>PD};
// China panel: toggle + province list
const _op3=openPanel;openPanel=function(ci){_op3(ci);if(ci!==CNI)return;try{const P=$('panel');const b=document.createElement('button');b.className='shareBtn';b.textContent=PM?T.off:T.on;b.onclick=()=>setPM(!PM,!PM);const h=P.querySelector('.shareBtn')||P.querySelector('.sub');h.insertAdjacentElement('afterend',b);
 if(PM&&PD){const d=document.createElement('div');d.innerHTML=chinaList();b.insertAdjacentElement('afterend',d);d.querySelectorAll('.pvr').forEach(r=>r.onclick=()=>openProv(+r.dataset.pi))}}catch(e){}};
// plusBar button
const bar=document.getElementById('plusBar');if(bar){const b=document.createElement('button');b.id='pmBtn';b.title=T.tip;b.textContent='🗺';b.style.fontSize='15px';b.onclick=()=>setPM(!PM,!PM);bar.appendChild(b)}
// keep syncHash from dropping cnp=1
const _sh=syncHash;syncHash=function(){_sh();if(PM&&!/cnp=1/.test(location.hash))try{history.replaceState(null,'',location.pathname+(location.hash?location.hash+'&':'#')+'cnp=1')}catch(e){}};
{const h0=window.__H0||location.hash;if(/(^|[#&])cnp=1/.test(h0))setTimeout(()=>setPM(true,!/(^|[#&])c=/.test(h0)),600)}
}catch(e){console.warn('cnprov',e)}})();

// ===== 两国对比：任意两个国家并排看，生成对比卡 =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={
 zh:{btn:'⚖️ 和另一个国家对比',pick:n=>`选第二个国家或省份：点击地球或搜索（和 ${n} 对比）`,cancel:'取消',swap:'⇄ 交换',card:'📤 生成对比卡',close:'关闭对比',area:'国土面积',quick:'换一个对比：',x:(a,k,b,r)=>r<1.05&&r>0.95?`${a}和${b}的${k}差不多`:r>=1?`${a}的${k}是${b}的 ${r>=10?Math.round(r):r.toFixed(1)} 倍`:`${a}的${k}约为${b}的 ${Math.round(r*100)}%`,kick:'BruceTools · 世界文明地球仪 · 国家对比',scan:'扫码 · 在 3D 地球上对比',src:'数据：世界银行、联合国等官方来源 · 国界按中国官方立场绘制',save:'保存图片',share:'分享',copy:'复制链接',copied:'已复制',tip:'长按图片也可以保存',better:'金色 = 这一项更好',vs:'对比',cnp:'中国 · 省级行政区',wr:(n,r)=>`${n}若是一个国家，GDP 世界第 ${r}`},
 en:{btn:'⚖️ Compare with another country',pick:n=>`Pick a second country or province: click the globe or search (vs ${n})`,cancel:'Cancel',swap:'⇄ Swap',card:'📤 Comparison card',close:'Close',area:'Area',quick:'Compare with: ',x:(a,k,b,r)=>r<1.05&&r>0.95?`${a} and ${b} have about the same ${/^GDP|^PPP/.test(k)?k:k.toLowerCase()}`:`${a}'s ${/^GDP|^PPP/.test(k)?k:k.toLowerCase()} is ${r>=10?Math.round(r):r>=1?r.toFixed(1):r.toFixed(2)}× ${b}'s`,kick:'BruceTools · Civ Globe · Country comparison',scan:'Scan to compare on the 3D globe',src:'Data: World Bank, UN and other official sources',save:'Save image',share:'Share',copy:'Copy link',copied:'Copied',tip:'You can also long-press the image to save it',better:'Gold = better on this measure',vs:'vs',cnp:'Province of China',wr:(n,r)=>`As a country, ${n}'s GDP would rank #${r} in the world`},
 es:{btn:'⚖️ Comparar con otro país',pick:n=>`Elige un segundo país o provincia: pulsa el globo o busca (vs ${n})`,cancel:'Cancelar',swap:'⇄ Intercambiar',card:'📤 Tarjeta comparativa',close:'Cerrar',area:'Superficie',quick:'Comparar con: ',x:(a,k,b,r)=>r<1.05&&r>0.95?`${k}: ${a} y ${b}, casi igual`:`${k} de ${a}: ${r>=10?Math.round(r):r>=1?r.toFixed(1):r.toFixed(2)}× ${b}`,kick:'BruceTools · Globo Civ · Comparación',scan:'Escanea para comparar en el globo 3D',src:'Datos: Banco Mundial, ONU y otras fuentes oficiales',save:'Guardar imagen',share:'Compartir',copy:'Copiar enlace',copied:'Copiado',tip:'También puedes mantener pulsada la imagen para guardarla',better:'Dorado = mejor en esta medida',vs:'vs',cnp:'Provincia de China',wr:(n,r)=>`Si ${n} fuera un país, su PIB sería el n.º ${r} del mundo`}}[LG];
const st=document.createElement('style');st.textContent=`
#cmpPick{position:fixed;left:50%;transform:translateX(-50%);top:64px;z-index:30;background:rgba(16,24,34,.95);border:1.5px solid #e3b85a;color:#ffe7a8;border-radius:22px;padding:8px 14px;font:600 14px sans-serif;display:none;gap:10px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.5);max-width:92vw}
#cmpPick button{background:none;border:1px solid rgba(227,184,90,.6);color:#f3e3b8;border-radius:14px;padding:3px 10px;cursor:pointer}
#panel.cmp{width:400px}
#panel .cH{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;margin:4px 0 8px;text-align:center}
#panel .cH img{width:58px;height:44px;object-fit:cover;border:1px solid rgba(255,255,255,.25);border-radius:3px;display:block;margin:0 auto 4px}
#panel .cH b{display:block;color:var(--gold2);font-size:15px;font-family:"Noto Serif SC","Songti SC",serif}
#panel .cH i{font-style:normal;color:var(--dim);font-size:12px}
#panel .cR{display:grid;grid-template-columns:1fr 92px 1fr;align-items:center;font-size:13px;padding:5px 0 3px;border-bottom:1px dashed rgba(255,255,255,.07)}
#panel .cR .l{text-align:center;color:var(--dim);font-size:12px}
#panel .cR .a{text-align:left}#panel .cR .b{text-align:right}
#panel .cR .w{color:#ffd86b;font-weight:700}
#panel .cR em{font-style:normal;color:var(--dim);font-size:10px;margin:0 3px}
#panel .cR .bar{grid-column:1/4;height:4px;border-radius:2px;background:#5fb4d9;margin-top:4px;overflow:hidden}
#panel .cR .bar s{display:block;height:100%;background:#e3b85a}
#panel .cX{font-size:13px;color:#ffd86b;font-weight:600;margin:3px 0}
#panel .cQ{margin-top:10px;font-size:12px;color:var(--dim)}#panel .cQ button{margin:3px 3px 0 0;padding:3px 9px;border-radius:12px;border:1px solid rgba(227,184,90,.5);background:rgba(20,30,42,.9);color:#f3e3b8;cursor:pointer;font-size:12px}
#panel .cB{display:flex;gap:6px;margin-top:8px}#panel .cB .shareBtn{margin:0}
@media (min-width:901px) and (min-height:481px) and (orientation:landscape),(min-width:1001px){body.po #tlTop{display:none!important}}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#panel.cmp{width:auto}#cmpPick{top:auto;bottom:130px;font-size:13px}}`;document.head.appendChild(st);
const ban=document.createElement('div');ban.id='cmpPick';document.body.appendChild(ban);
let PICK=null,CMP=null;
const E=x=>typeof x==='number'?C[x]:x;
const ID=x=>typeof x==='number'?C[x].a3:'P-'+x.en.replace(/[^A-Za-z]/g,'');
function provEnt(pi){const D=window.__cnProv&&window.__cnProv.data();if(!D)return null;const p=D.j?D.j.p[pi]:D.p[pi];const P=D.p||D.j.p;const q=P[pi];const others=C.filter(c=>c.a3!=='CHN'&&c.n>0);
 const pc=q.gdp/q.pop,rk={gdp:others.filter(c=>c.gdp>q.gdp).length+1,pc:others.filter(c=>c.pc>pc).length+1,pop:others.filter(c=>c.pop>q.pop).length+1};
 const cells=new Set(D.cells.filter(x=>x[1]===pi).map(x=>x[0]));return {prov:true,pi,a3:'CHN',en:q.en,zh:LG==='zh'?q.zh:q.en,gdp:q.gdp,pc,pop:q.pop,area:q.area,dens:q.area?q.pop/q.area:null,rk,cells,inc:q.inc,con:q.con,urb:q.urb}}
const inE=(x,k)=>typeof x==='number'?CC[k]===x:x.cells.has(k);
const KS=['gdp','pc','inc','con','ppp','pop','area','dens','gr','inf','life','mort','doc','ovw','urb','net','exp','bal','res','fdi','co2','pm','renew','fst','fert','unemp','flp','netm','hex','edx','ter','rd','old','elec','manf','pat','art','cereal','hdi','hap','cpi','efr','gini','gpi','hom'];
const GOOD={pm:-1,ovw:-1,edx:1,ter:1,mort:-1,doc:1,res:1,art:1,rd:1,manf:1,pat:1,inc:1,gdp:1,pc:1,ppp:1,gr:1,life:1,urb:1,net:1,exp:1,hdi:1,hap:1,cpi:1,efr:1,unemp:-1,gpi:-1,hom:-1,gini:-1};
const RATIO=['gdp','pc','pop','area'];
const XL={zh:{inc:'人均可支配收入',con:'人均消费支出'},en:{inc:'Disposable income p.c.',con:'Consumption p.c.'},es:{inc:'Renta disponible p.c.',con:'Consumo p.c.'}}[LG];
const lab=k=>k==='area'?T.area:XL[k]||LENS[k].t;
const val=(c,k)=>k==='inc'||k==='con'?(c[k]==null?null:c[k]):k==='area'?c.area:(LENS[k]?c[LENS[k].k]:null);
const fmtA=v=>LG==='zh'?(v>=1e4?(v/1e4).toFixed(v>=1e5?0:1)+' 万 km²':Math.round(v).toLocaleString()+' km²'):(v>=1e6?(v/1e6).toFixed(2)+'M km²':Math.round(v).toLocaleString()+' km²');
const fmt=(k,v)=>k==='inc'||k==='con'?(LG==='zh'?(v/1e4).toFixed(2)+' 万元':'¥'+Math.round(v).toLocaleString()):k==='area'?fmtA(v):LENS[k].fmt(v);
const rk=(c,k)=>k!=='area'&&c.rk&&LENS[k]?c.rk[LENS[k].k]:null;
const flag=c=>{if(c.prov)return '/map/flags/cn.svg';const a=window.__FLA2&&window.__FLA2[c.a3];return a?'/map/flags/'+a+'.svg':null};
function center(ci){let x=0,y=0,z=0,n=0;for(let k=0;k<N;k++)if(inE(ci,k)){const la=LAT[k]*Math.PI/180,lo=LON[k]*Math.PI/180;x+=Math.cos(la)*Math.cos(lo);y+=Math.cos(la)*Math.sin(lo);z+=Math.sin(la);n++}return n?[x/n,y/n,z/n]:null}
function flyBoth(a,b){try{const A=center(a),B=center(b);if(!A||!B)return;const x=A[0]+B[0],y=A[1]+B[1],z=A[2]+B[2],r=Math.hypot(x,y,z)||1;const sep=Math.acos(Math.max(-1,Math.min(1,(A[0]*B[0]+A[1]*B[1]+A[2]*B[2])/(Math.hypot(...A)*Math.hypot(...B)))))*180/Math.PI;
 const zz=sep>110?1.05:sep>70?1.3:sep>40?1.8:sep>20?2.6:3.6;flyLL(Math.asin(z/r)*180/Math.PI,Math.atan2(y,x)*180/Math.PI,zz)}catch(e){}}
const QUICK=['CHN','USA','JPN','DEU','IND','GBR','RUS','BRA'];
function rows(a,b){let h='';for(const k of KS){const va=val(a,k),vb=val(b,k);if(va==null&&vb==null)continue;if((a.prov||b.prov)&&(va==null||vb==null))continue;const g=GOOD[k];let wa='',wb='';
  if(g&&va!=null&&vb!=null&&va!==vb){const aw=g>0?va>vb:va<vb;if(aw)wa=' w';else wb=' w'}
  const ra=rk(a,k),rb=rk(b,k);let bar='';if(va>0&&vb>0&&!['gr','wva','wpv'].includes(k)){const p=va/(va+vb)*100;bar=`<div class="bar"><s style="width:${p.toFixed(1)}%"></s></div>`}
  h+=`<div class="cR"><span class="a${wa}">${va!=null?fmt(k,va):'—'}${ra?`<em>#${ra}</em>`:''}</span><span class="l">${lab(k)}</span><span class="b${wb}">${rb?`<em>#${rb}</em>`:''}${vb!=null?fmt(k,vb):'—'}</span>${bar}</div>`}return h}
function ratios(a,b){return RATIO.map(k=>{const va=val(a,k),vb=val(b,k);if(!(va>0&&vb>0))return'';const big=va>=vb;return `<div class="cX">${big?T.x(a.zh,lab(k),b.zh,va/vb):T.x(b.zh,lab(k),a.zh,vb/va)}</div>`}).join('')}
function showCmp(ai,bi,nofly){PICK=null;ban.style.display='none';CMP=[ai,bi];const a=E(ai),b=E(bi),P=$('panel');sel=typeof ai==='number'?ai:-1;
 const hd=c=>`<div>${flag(c)?`<img src="${flag(c)}" alt="">`:''}<b>${c.zh}</b>${c.prov?`<i style="display:block;font-size:10.5px">${T.cnp}</i>`:''}</div>`;
 let h=`<button class="x" id="pclose">×</button>`+`<div class="cH">${hd(a)}<i>${T.vs}</i>${hd(b)}</div>`;
 [a,b].filter(c=>c.prov).forEach(pp=>{h+=`<div class="cX" style="color:#fff">🏆 ${T.wr(pp.zh,pp.rk.gdp)}</div>`});h+=ratios(a,b)+`<div style="height:6px"></div>`+rows(a,b);
 h+=`<div class="note" style="font-size:11px">${T.better} · #N = ${LG==='zh'?'世界排名':LG==='es'?'puesto mundial':'world rank'}</div>`;
 h+=`<div class="cB"><button class="shareBtn" id="cSw">${T.swap}</button><button class="shareBtn" id="cCard">${T.card}</button></div>`;
 const pv=a.prov?a:b.prov?b:null;const q=(pv?C.filter(c=>c.a3!=='CHN'&&c.gdp&&c.n>0).sort((u,w)=>Math.abs(Math.log(u.gdp/pv.gdp))-Math.abs(Math.log(w.gdp/pv.gdp))).map(c=>c.a3):QUICK).filter(x=>x!==a.a3&&x!==b.a3&&byA3[x]).slice(0,6);if(a.prov&&b.prov){const D=window.__cnProv.data();const L=D.p.map((u,i)=>[i,u]).filter(([i,u])=>i!==a.pi&&i!==b.pi&&u.gdp).sort((u,w)=>Math.abs(Math.log(u[1].gdp/a.gdp))-Math.abs(Math.log(w[1].gdp/a.gdp))).slice(0,6);h+=`<div class="cQ">${T.quick}${L.map(([i,u])=>`<button data-pq="${i}">${LG==='zh'?u.zh:u.en}</button>`).join('')}</div>`}
 else h+=`<div class="cQ">${T.quick}${q.map(x=>`<button data-q="${x}">${byA3[x].zh}</button>`).join('')}</div>`;
 P.innerHTML=h;P.classList.add('cmp');document.body.classList.add('cmpOn');P.style.display='block';P.scrollTop=0;document.body.classList.add('po');
 $('pclose').onclick=()=>{endCmp();closePanel()};$('cSw').onclick=()=>showCmp(bi,ai,1);$('cCard').onclick=()=>cardShow(ai,bi);
 P.querySelectorAll('[data-pq]').forEach(x=>x.onclick=()=>showCmp(ai,provEnt(+x.dataset.pq)));P.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>pv&&pv===b?showCmp(C.indexOf(byA3[x.dataset.q]),bi):showCmp(ai,C.indexOf(byA3[x.dataset.q])));
 try{resize()}catch(e){}if(!nofly)flyBoth(ai,bi);syncHash();draw()}
function endCmp(){CMP=null;document.body.classList.remove('cmpOn');const P=$('panel');if(P)P.classList.remove('cmp')}
function startPick(ci){PICK=ci;ban.innerHTML=`<span>${T.pick(E(ci).zh)}</span><button>${T.cancel}</button>`;ban.style.display='flex';ban.querySelector('button').onclick=()=>{PICK=null;ban.style.display='none'};
 if((innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth)))try{closePanel()}catch(e){}}
window.__cmpPP=pi=>{if(PICK==null)return false;if(PICK.prov&&PICK.pi===pi)return false;const e=provEnt(pi);if(!e)return false;showCmp(PICK,e);return true};
const _op=openPanel;openPanel=function(ci){if(PICK!=null&&ci!==PICK&&C[ci]&&(C[ci].gdp||C[ci].pop)&&!(PICK.prov&&C[ci].a3==='CHN')){showCmp(PICK,ci);return}endCmp();_op(ci);
 try{const P=$('panel');if(!P||!(C[ci].gdp||C[ci].pop))return;const b=document.createElement('button');b.className='shareBtn';b.textContent=T.btn;b.onclick=()=>startPick(ci);const s=P.querySelector('.shareBtn')||P.querySelector('.sub');s.insertAdjacentElement('afterend',b)}catch(e){}};
const _cp=closePanel;closePanel=function(){endCmp();_cp()};
// outlines on the globe: A gold, B blue
const _post=window.__gPost;window.__gPost=function(){if(_post)try{_post()}catch(e){}if(!CMP)return;ctx.save();
 [[CMP[0],'#ffd86b'],[CMP[1],'#6fd0ff']].forEach(([ci,col])=>{ctx.beginPath();for(let k=0;k<N;k++){if(!inE(ci,k)||PZ[k]<0)continue;const nb=G.nb[k],L=G.corn[k];for(let i=0;i<nb.length;i++)if(!inE(ci,nb[i])){const a=L[i],b=L[(i+1)%L.length];ctx.moveTo(TX[a],TY[a]);ctx.lineTo(TX[b],TY[b])}}ctx.strokeStyle=col;ctx.lineWidth=2.6;ctx.stroke()});ctx.restore()};
const _sh=syncHash;syncHash=function(){_sh();if(CMP){const h=location.hash.replace(/(^#|&)c=[A-Z]{3}/,'').replace(/^#&/,'#');history.replaceState(null,'',location.pathname+(h&&h!=='#'?h+'&':'#')+'cmp='+ID(CMP[0])+','+ID(CMP[1]))}};
// comparison card
const img=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const FONT='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function fit(x,t,max,size,w){let s=size;x.font=`${w||900} ${s}px ${FONT}`;while(x.measureText(t).width>max&&s>18){s-=2;x.font=`${w||900} ${s}px ${FONT}`}return s}
const loadQR=()=>new Promise((ok,no)=>{if(window.qrcode)return ok();const s=document.createElement('script');s.src='/map/world/qr.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function card(ai,bi){const a=E(ai),b=E(bi),W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d1622');g.addColorStop(1,'#05080d');x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle='rgba(227,184,90,.75)';x.lineWidth=4;x.strokeRect(24,24,W-48,H-48);
 x.fillStyle='#d9b25f';fit(x,T.kick,W-140,32,700);x.fillText(T.kick,70,100);
 const [fa,fb]=await Promise.all([img(flag(a)),img(flag(b))]);let y=150;
 const side=(c,f,cx,col)=>{if(f){x.drawImage(f,cx-110,y,220,165);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=2;x.strokeRect(cx-110,y,220,165)}x.textAlign='center';x.fillStyle=col;fit(x,c.zh,400,76);x.fillText(c.zh,cx,y+255);if(c.prov){x.fillStyle='#a8a08c';x.font=`500 30px ${FONT}`;x.fillText(T.cnp,cx,y+300)}x.textAlign='left'};
 side(a,fa,W*0.27,'#ffd86b');side(b,fb,W*0.73,'#6fd0ff');x.textAlign='center';x.fillStyle='#fff';x.font=`900 64px ${FONT}`;x.fillText('VS',W/2,y+110);x.textAlign='left';y+=320;for(const pvc of [a,b].filter(c=>c.prov)){y+=20;const t='🏆 '+T.wr(pvc.zh,pvc.rk.gdp);x.fillStyle='rgba(107,85,36,.35)';x.strokeStyle='#e3b85a';x.lineWidth=3;x.beginPath();x.roundRect(60,y,W-120,110,20);x.fill();x.stroke();x.fillStyle='#fff';fit(x,t,W-180,48,900);x.fillText(t,90,y+72);y+=140}
 for(const k of RATIO.slice(0,3)){const va=val(a,k),vb=val(b,k);if(!(va>0&&vb>0))continue;const t=va>=vb?T.x(a.zh,lab(k),b.zh,va/vb):T.x(b.zh,lab(k),a.zh,vb/va);x.fillStyle='#ffd86b';fit(x,t,W-140,40,800);x.fillText(t,70,y+40);y+=62}
 y+=20;const KC=['gdp','pc','inc','pop','area','life','urb','net','fert','hdi','hap'].filter(k=>(a.prov||b.prov)?(val(a,k)!=null&&val(b,k)!=null):(val(a,k)!=null||val(b,k)!=null));
 for(const k of KC){const va=val(a,k),vb=val(b,k),gd=GOOD[k];let wa=false,wb=false;if(gd&&va!=null&&vb!=null&&va!==vb){const aw=gd>0?va>vb:va<vb;wa=aw;wb=!aw}
  x.fillStyle='rgba(255,255,255,.05)';x.beginPath();x.roundRect(60,y,W-120,104,16);x.fill();
  x.textAlign='center';x.fillStyle='#cfc6b0';fit(x,lab(k),240,32,500);x.fillText(lab(k),W/2,y+52);x.textAlign='left';
  const sa=va!=null?fmt(k,va):'—',sb=vb!=null?fmt(k,vb):'—';x.fillStyle=wa?'#ffd86b':'#fff';fit(x,sa,300,42,800);x.fillText(sa,100,y+60);
  x.fillStyle=wb?'#6fd0ff':'#fff';fit(x,sb,300,42,800);x.textAlign='right';x.fillText(sb,W-100,y+60);x.textAlign='left';
  if(va>0&&vb>0){const p=va/(va+vb);x.fillStyle='#5fb4d9';x.fillRect(100,y+82,W-200,8);x.fillStyle='#e3b85a';x.fillRect(100,y+82,(W-200)*p,8)}
  y+=116;if(y>H-480)break}
 const url=`https://brucetools.com${location.pathname.replace(/[^/]*$/,'')}#${lens!=='terrain'?'l='+lens+'&':''}cmp=${ID(ai)},${ID(bi)}`;
 try{await loadQR();const q=qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),S=280,m=S/(n+8),qx=70,qy=H-380;x.fillStyle='#fff';x.fillRect(qx,qy,S,S);x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(qx+(k+4)*m,qy+(r+4)*m,Math.ceil(m),Math.ceil(m))}catch(e){}
 x.fillStyle='#fff';fit(x,T.scan,W-480,40,800);x.fillText(T.scan,390,H-290);x.fillStyle='#d9b25f';x.font=`700 34px ${FONT}`;x.fillText('brucetools.com/map/world',390,H-225);
 x.fillStyle='#857f6e';fit(x,T.src,W-140,24,400);x.fillText(T.src,70,H-60);return [cv,url]}
async function cardShow(ai,bi){const [cv,url]=await card(ai,bi);const durl=cv.toDataURL('image/png');const name=(ID(ai)+'_vs_'+ID(bi))+'_brucetools.png';
 const m=document.createElement('div');m.id='shareMod';m.innerHTML=`<img alt=""><div class="b"><a download="${name}">${T.save}</a>${navigator.share?`<button data-a="share">${T.share}</button>`:''}<button data-a="copy">${T.copy}</button><button data-a="x">${T.close}</button></div><div class="t">${T.tip}</div>`;
 m.querySelector('img').src=durl;m.querySelector('a').href=durl;document.body.appendChild(m);
 m.onclick=async e=>{const t=e.target;if(t===m||t.dataset.a==='x'){m.remove();return}const a=t.dataset&&t.dataset.a;if(a==='copy'){try{await navigator.clipboard.writeText(url);t.textContent=T.copied}catch(_){}}
  if(a==='share'){try{const bl=await (await fetch(durl)).blob();const f=new File([bl],name,{type:'image/png'});const d={title:E(ai).zh+' vs '+E(bi).zh,url};if(navigator.canShare&&navigator.canShare({files:[f]}))d.files=[f];await navigator.share(d)}catch(_){}}}}
window.__cmp={ent:id=>{if(!id.startsWith('P-'))return byA3[id]?C.indexOf(byA3[id]):null;const D=window.__cnProv&&window.__cnProv.data();if(!D)return null;const pi=D.p.findIndex(q=>q.en.replace(/[^A-Za-z]/g,'')===id.slice(2));return pi>=0?provEnt(pi):null},showE:(a,b)=>showCmp(a,b,1),prov:async(pi,a3,pick)=>{if(window.__cnProv&&!window.__cnProv.data())await window.__cnProv.open(pi);const e=provEnt(pi);if(!e)return;if(pick)startPick(e);else showCmp(e,C.indexOf(byA3[a3]))},show:(a,b)=>showCmp(C.indexOf(byA3[a]),C.indexOf(byA3[b])),card:(a,b)=>card(C.indexOf(byA3[a]),C.indexOf(byA3[b])),pick:startPick};
{const h0=window.__H0||location.hash;const m=h0.match(/(?:^|[#&])cmp=(P-[A-Za-z]+|[A-Z]{3}),(P-[A-Za-z]+|[A-Z]{3})/);
 if(m){const one=async id=>{if(!id.startsWith('P-'))return byA3[id]?C.indexOf(byA3[id]):null;if(!window.__cnProv)return null;let D=window.__cnProv.data();if(!D){await fetch('/map/world/cnprov.json');await window.__cnProv.open(0);try{closePanel()}catch(_){}D=window.__cnProv.data()}const P=D.p||D.j.p;const pi=P.findIndex(q=>q.en.replace(/[^A-Za-z]/g,'')===id.slice(2));return pi>=0?provEnt(pi):null};
  setTimeout(async()=>{const A=await one(m[1]),B=await one(m[2]);if(A!=null&&B!=null)showCmp(A,B)},900)}}
}catch(e){console.warn('cmp',e)}})();

// ===== 📍 定位 + 「这儿以前发生过啥」：定位到你身边，列出周围的历史事件（维基数据） =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={
 zh:{btn:'定位到我身边',me:'📍 你在这里',pick:'定位不可用：点一下地球上任意位置，就当作「你在这里」',pickT:'点地球选一个位置',cancel:'取消',fail:'没拿到定位（可能是浏览器没授权）。你可以点地球上任意位置代替。',locating:'正在定位…',country:'所在国家',prov:'所在省份',open:'查看完整数据 →',near:'离你最近的大城市',km:'公里',hist:'🕰 这儿以前发生过啥',all:'全部',war:'⚔️ 战役',dis:'🌋 灾难',her:'🏛 古迹',sNear:'最近',sOld:'最早',sFam:'最有名',none:'方圆 {r} 公里内没有收录的事件，换个地方试试',loading:'正在从维基数据翻这里的历史…（约 5–30 秒）',err:'暂时连不上维基数据，稍后再试（部分网络环境可能打不开）',ago:y=>y<0?`公元前 ${-y} 年`:`${y} 年`,yrs:y=>{const n=new Date().getFullYear()-y;return n>0?`${n} 年前`:''},built:'建于',src:'历史事件：维基数据（Wikidata，CC0），经 brucetools 代查 · 战役 / 灾难 / 世界遗产 / 全国重点文物保护单位',more:'维基数据详情 →',back:'← 返回列表',r:'范围',here:'这里',tip:'定位只在你的浏览器里用，不会上传。',era:['全部年代','古代','中世纪','近代','20 世纪','21 世纪'],play:'▶ 按时间播放',stop:'⏸ 停止'},
 en:{btn:'Locate me',me:'📍 You are here',pick:'Location unavailable: tap anywhere on the globe to use it as "here"',pickT:'Tap the globe to pick a spot',cancel:'Cancel',fail:'Could not get your location (permission may be blocked). Tap anywhere on the globe instead.',locating:'Locating…',country:'Country',prov:'Province',open:'Full data →',near:'Nearest big cities',km:'km',hist:'🕰 What happened here?',all:'All',war:'⚔️ Battles',dis:'🌋 Disasters',her:'🏛 Heritage',sNear:'Nearest',sOld:'Oldest',sFam:'Famous',none:'No recorded events within {r} km — try another spot',loading:'Digging through Wikidata for local history… (about 5–30 s)',err:'Could not reach Wikidata right now — try again later (it may be blocked on some networks)',ago:y=>y<0?`${-y} BC`:`${y}`,yrs:y=>{const n=new Date().getFullYear()-y;return n>0?`${n} years ago`:''},built:'Built',src:'Events: Wikidata (CC0) · battles / disasters / World Heritage / China national heritage sites',more:'Wikidata →',back:'← Back to list',r:'Radius',here:'Here',tip:'Your location stays in your browser and is never uploaded.',era:['All eras','Ancient','Medieval','Early modern','20th c.','21st c.'],play:'▶ Play through time',stop:'⏸ Stop'},
 es:{btn:'Ubicarme',me:'📍 Estás aquí',pick:'Ubicación no disponible: toca el globo para elegir un punto',pickT:'Toca el globo para elegir',cancel:'Cancelar',fail:'No se pudo obtener tu ubicación (quizá falta el permiso). Toca el globo para elegir un punto.',locating:'Ubicando…',country:'País',prov:'Provincia',open:'Datos completos →',near:'Grandes ciudades más cercanas',km:'km',hist:'🕰 ¿Qué pasó aquí?',all:'Todo',war:'⚔️ Batallas',dis:'🌋 Desastres',her:'🏛 Patrimonio',sNear:'Cercanos',sOld:'Antiguos',sFam:'Famosos',none:'No hay eventos registrados en {r} km — prueba otro lugar',loading:'Buscando la historia del lugar en Wikidata… (unos 5–30 s)',err:'No se pudo conectar con Wikidata — inténtalo más tarde (puede estar bloqueado en algunas redes)',ago:y=>y<0?`${-y} a. C.`:`${y}`,yrs:y=>{const n=new Date().getFullYear()-y;return n>0?`hace ${n} años`:''},built:'Construido',src:'Eventos: Wikidata (CC0) · batallas / desastres / Patrimonio Mundial / patrimonio nacional de China',more:'Wikidata →',back:'← Volver a la lista',r:'Radio',here:'Aquí',tip:'Tu ubicación se queda en tu navegador; no se sube a ningún sitio.',era:['Todas','Antigüedad','Edad Media','Edad Moderna','Siglo XX','Siglo XXI'],play:'▶ Recorrer el tiempo',stop:'⏸ Parar'}}[LG];
const st=document.createElement('style');st.textContent=`
#locMsg{position:fixed;left:50%;transform:translateX(-50%);top:64px;z-index:30;background:rgba(16,24,34,.95);border:1.5px solid #e3b85a;color:#ffe7a8;border-radius:22px;padding:8px 14px;font:600 14px sans-serif;display:none;gap:10px;align-items:center;max-width:92vw;box-shadow:0 6px 20px rgba(0,0,0,.5)}
#locMsg button{background:none;border:1px solid rgba(227,184,90,.6);color:#f3e3b8;border-radius:14px;padding:3px 10px;cursor:pointer}
#panel .hF{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}#panel .hF button{padding:3px 9px;border-radius:12px;border:1px solid rgba(227,184,90,.45);background:rgba(20,30,42,.9);color:#d8cdb2;cursor:pointer;font-size:12px}
#panel .hF button.on{background:linear-gradient(180deg,#6b5524,#46361a);color:#ffe7a8;border-color:#e3b85a}
#panel .hI{display:grid;grid-template-columns:46px 1fr auto;gap:8px;align-items:start;padding:7px 2px;border-bottom:1px dashed rgba(255,255,255,.08);cursor:pointer;font-size:13px}
#panel .hI:hover{background:rgba(255,255,255,.04)}
#panel .hI .y{font-weight:800;color:#ffd86b;font-size:12px;line-height:1.3}
#panel .hI .t{color:#f1e6cc;font-weight:600;line-height:1.35}#panel .hI .d{color:var(--dim);font-size:11.5px;line-height:1.4;margin-top:2px}
#panel .hI .k{color:var(--dim);font-size:11px;white-space:nowrap}
#panel .hC{border:1px solid rgba(227,184,90,.5);border-radius:10px;padding:10px 12px;margin:8px 0;background:rgba(107,85,36,.12)}
#panel .hC h3{margin:2px 0 4px;color:var(--gold2);font-size:17px}#panel .hC .m{font-size:12px;color:var(--dim)}#panel .hC p{font-size:13px;line-height:1.55;margin:6px 0}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#locMsg{top:auto;bottom:130px;font-size:13px}}`;document.head.appendChild(st);
const msg=document.createElement('div');msg.id='locMsg';document.body.appendChild(msg);
const say=(t,btn)=>{msg.innerHTML=`<span>${t}</span>${btn?`<button>${T.cancel}</button>`:''}`;msg.style.display=t?'flex':'none';const b=msg.querySelector('button');if(b)b.onclick=()=>{PICK=false;say('')}};
let ERA=0,PLAY=null,LOADING=false,PICK=false,HERE=null,FILT='all',SORT='near',RAD=50,EV=[],SELE=null;const TILES={};
const CAT={war:'war',dis:'dis',whs:'her',cnh:'her'},COL={war:'#ff6b5e',dis:'#ffa24a',her:'#7ee0b6'};
const R2=Math.PI/180,hav=(a,b,c,d)=>{const x=Math.sin((c-a)*R2/2)**2+Math.cos(a*R2)*Math.cos(c*R2)*Math.sin((d-b)*R2/2)**2;return 12742*Math.asin(Math.sqrt(x))};
function nearestCell(la,lo){let best=-1,bd=1e9;const cl=Math.cos(la*R2);for(let k=0;k<N;k++){if(CC[k]===OCEAN||!C[CC[k]])continue;const dl=LAT[k]-la;let dn=Math.abs(LON[k]-lo);if(dn>180)dn=360-dn;const d=dl*dl+(dn*cl)**2;if(d<bd){bd=d;best=k}}return best}
let PVD=null;const pvLoad=()=>PVD||(PVD=fetch('/map/world/cnprov.json').then(r=>r.json()).then(j=>{const m=new Map(j.cells);for(const p of j.p)p.gdp/=1.1306;return {j,m}}).catch(()=>null));
const CACHE={};
function sparql(la,lo,km){const L=`OPTIONAL{?e rdfs:label ?zh FILTER(lang(?zh)='zh')} OPTIONAL{?e rdfs:label ?zh2 FILTER(lang(?zh2)='zh-hans')} OPTIONAL{?e rdfs:label ?zh3 FILTER(lang(?zh3)='zh-cn')} OPTIONAL{?e rdfs:label ?en FILTER(lang(?en)='en')} OPTIONAL{?e rdfs:label ?es FILTER(lang(?es)='es')} OPTIONAL{?e schema:description ?dz FILTER(lang(?dz)='zh')} OPTIONAL{?e schema:description ?dz2 FILTER(lang(?dz2)='zh-hans')} OPTIONAL{?e schema:description ?de FILTER(lang(?de)='en')} OPTIONAL{?e schema:description ?ds FILTER(lang(?ds)='es')}`;
 return `SELECT ?e ?c ?d ?sl ?cat ?zh ?zh2 ?zh3 ?en ?es ?dz ?dz2 ?de ?ds WHERE { SERVICE wikibase:around { ?e wdt:P625 ?c. bd:serviceParam wikibase:center "Point(${lo.toFixed(4)} ${la.toFixed(4)})"^^geo:wktLiteral. bd:serviceParam wikibase:radius "${km}". }
 { VALUES ?t {wd:Q178561 wd:Q188055 wd:Q1261499 wd:Q645883} ?e wdt:P31 ?t. BIND("war" AS ?cat) } UNION { VALUES ?t {wd:Q7944 wd:Q8068 wd:Q7692360 wd:Q8070 wd:Q167903 wd:Q7884 wd:Q179057 wd:Q3839081} ?e wdt:P31 ?t. BIND("dis" AS ?cat) } UNION { VALUES ?h {wd:Q9259 wd:Q1188574} ?e wdt:P1435 ?h. BIND("her" AS ?cat) }
 OPTIONAL{?e wdt:P585 ?d1} OPTIONAL{?e wdt:P580 ?d2} OPTIONAL{?e wdt:P571 ?d3} BIND(COALESCE(?d1,?d2,?d3) AS ?d) ?e wikibase:sitelinks ?sl. ${L} } LIMIT 500`}
const yr=s=>{if(!s)return null;const m=/^(-?)0*(\d+)-/.exec(s);return m?(m[1]?-1:1)*+m[2]:null};
const pt=s=>{const m=/Point\(([-\d.eE]+) ([-\d.eE]+)\)/.exec(s||'');return m?[+m[2],+m[1]]:null};
let ERR='';
const pick=(e)=>{const n=LG==='zh'?(e[5]||e[6]):LG==='es'?(e[7]||e[6]):(e[6]||e[5]);let ds=LG==='zh'?e[8]:LG==='es'?(e[10]||e[9]):e[9];return [n,ds||'']};
async function loadEvents(la,lo,km){const key=`${la.toFixed(2)},${lo.toFixed(2)},${km}`;if(CACHE[key])return CACHE[key];ERR='';
 const tryF=async(url,ms)=>{const ac=new AbortController();const to=setTimeout(()=>ac.abort(),ms);try{const r=await fetch(url,{signal:ac.signal});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(to)}};
 try{const j=await tryF(`/api/hist?lat=${la.toFixed(3)}&lon=${lo.toFixed(3)}&r=${km}`,60000);if(!j.e)throw new Error(j.error||'bad');
  const out=[];for(const e of j.e){const [n,ds]=pick(e);if(!n)continue;out.push({la:e[0],lo:e[1],y:e[2],c:e[3],sl:e[4],n,ds,q:e[11],d:hav(la,lo,e[0],e[1])})}return CACHE[key]=out.filter(e=>e.d<=km+8)}
 catch(e){ERR=String(e&&e.name==='AbortError'?'timeout':e);return []}}
const ERAS=[null,[-1e5,500],[500,1500],[1500,1900],[1900,2000],[2000,3000]];
function sorted(){let a=EV.filter(e=>(FILT==='all'||e.c===FILT)&&(!ERA||(e.y!=null&&e.y>=ERAS[ERA][0]&&e.y<ERAS[ERA][1])));if(SORT==='near')a.sort((x,y)=>x.d-y.d);else if(SORT==='old')a.sort((x,y)=>(x.y==null?1e9:x.y)-(y.y==null?1e9:y.y));else a.sort((x,y)=>y.sl-x.sl);return a.slice(0,60)}
const fk=d=>d<10?d.toFixed(1):Math.round(d);
function evRow(e,i){const y=e.y==null?'':T.ago(e.y);return `<div class="hI" data-i="${i}"><span class="y">${y}</span><div><div class="t">${e.n||'—'}</div>${e.ds?`<div class="d">${e.ds}</div>`:''}</div><span class="k">${fk(e.d)} ${T.km}</span></div>`}
let LIST=[];
function histHTML(){LIST=sorted();const cnt=k=>k==='all'?EV.length:EV.filter(e=>e.c===k).length;
 let h=`<div class="note" style="margin-top:12px;color:var(--gold2,#ffd86b);font-weight:700;font-size:14px">${T.hist}</div>`;
 h+=`<div class="hF">${['all','war','dis','her'].map(k=>`<button data-f="${k}" class="${FILT===k?'on':''}">${T[k]} ${cnt(k)}</button>`).join('')}</div>`;
 h+=`<div class="hF">${[['near',T.sNear],['old',T.sOld],['fam',T.sFam]].map(([k,t])=>`<button data-s="${k}" class="${SORT===k?'on':''}">${t}</button>`).join('')}<span style="flex:1"></span>${[20,50,150].map(r=>`<button data-r="${r}" class="${RAD===r?'on':''}">${r} ${T.km}</button>`).join('')}</div>`;
 h+=`<div class="hF">${T.era.map((t,i)=>`<button data-e="${i}" class="${ERA===i?'on':''}">${t}</button>`).join('')}</div>`;
 if(!LOADING&&EV.some(e=>e.y!=null))h+=`<div class="hF"><button data-p="1" class="${PLAY?'on':''}" style="font-weight:700">${PLAY?T.stop:T.play}</button></div>`;
 h+=LOADING?`<div class="note">⏳ ${T.loading}</div>`:LIST.length?LIST.map(evRow).join(''):`<div class="note">${ERR?T.err:T.none.replace('{r}',RAD)}</div>`;
 return h+`<div class="note" style="opacity:.6;font-size:11px">${T.src}</div>`}
async function render(){const P=$('panel');const H=HERE;
 const k=nearestCell(H.la,H.lo);const ci=k>=0?CC[k]:-1;const c=ci>=0&&C[ci]&&C[ci].a3?C[ci]:null;
 let h=`<button class="x" id="pclose">×</button><h2>${H.name?'📍 '+String(H.name).replace(/[<>&"]/g,''):T.me}</h2><div class="sub">${H.la.toFixed(2)}°, ${H.lo.toFixed(2)}°${H.name?'':' · '+T.tip}</div>`;
 const row=(l,v)=>`<div class="kv"><span>${l}</span><span>${v}</span></div>`;
 if(c){h+=row(T.country,`<a href="#" id="hC" style="color:inherit">${c.zh}</a>`);
  if(c.a3==='CHN'){const pv=await pvLoad();if(pv){const pi=pv.m.get(k);let p=pi!=null?pv.j.p[pi]:null;if(!p){let bd=1e9;for(const [kk,ii] of pv.j.cells){const d=(LAT[kk]-H.la)**2+(LON[kk]-H.lo)**2;if(d<bd){bd=d;p=pv.j.p[ii]}}}
   if(p){h+=row(T.prov,`<a href="#" id="hP" data-pi="${pv.j.p.indexOf(p)}" style="color:inherit">${LG==='zh'?p.zh:p.en}</a>`)+row(LENS.gdp.t,LENS.gdp.fmt(p.gdp))+row(LENS.pc.t,LENS.pc.fmt(p.gdp/p.pop))+row(LENS.pop.t,LENS.pop.fmt(p.pop))}}}
  else{if(c.gdp)h+=row(LENS.gdp.t,LENS.gdp.fmt(c.gdp));if(c.pc)h+=row(LENS.pc.t,LENS.pc.fmt(c.pc));if(c.pop)h+=row(LENS.pop.t,LENS.pop.fmt(c.pop))}}
 try{const nc=GC.map(g=>[g,hav(H.la,H.lo,g.lat,g.lon)]).sort((a,b)=>a[1]-b[1]).slice(0,3);h+=`<div class="note" style="margin-top:10px;color:var(--gold2,#ffd86b)">${T.near}</div>`+nc.map(([g,d])=>row(g.n,`${fk(d)} ${T.km}`)).join('')}catch(e){}
 h+=`<div id="hBox">${SELE?cardHTML(SELE):histHTML()}</div>`;
 P.innerHTML=h;P.style.display='block';P.classList.remove('cmp');document.body.classList.add('po');sel=-1;
 $('pclose').onclick=()=>{clear();closePanel()};const hc=$('hC');if(hc)hc.onclick=ev=>{ev.preventDefault();openPanel(ci)};const hp=$('hP');if(hp)hp.onclick=ev=>{ev.preventDefault();try{window.__cnProv.open(+hp.dataset.pi)}catch(e){}};
 wire();try{resize()}catch(e){}draw()}
function cardHTML(e){const y=e.y!=null?`${T.ago(e.y)}${T.yrs(e.y)?' · '+T.yrs(e.y):''}`:'';return `<button class="shareBtn" id="hBk">${T.back}</button><div class="hC"><div class="m">${T[e.c]||''} · ${fk(e.d)} ${T.km}</div><h3>${e.n||'—'}</h3><div class="m" style="color:#ffd86b;font-weight:700">${y}</div>${e.ds?`<p>${e.ds}</p>`:''}<a class="go" target="_blank" rel="noopener" href="https://www.wikidata.org/wiki/${e.q}">${T.more}</a></div>`}
function wire(){const B=$('hBox');if(!B)return;B.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FILT=b.dataset.f;B.innerHTML=histHTML();wire();draw()});
 B.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ERA=+b.dataset.e;B.innerHTML=histHTML();wire();draw()});
 const pb=B.querySelector('[data-p]');if(pb)pb.onclick=()=>{if(PLAY)stopPlay();else startPlay()};
 B.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{SORT=b.dataset.s;B.innerHTML=histHTML();wire()});
 B.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{RAD=+b.dataset.r;fetchEv()});
 B.querySelectorAll('.hI').forEach(r=>r.onclick=()=>{stopPlay();SELE=LIST[+r.dataset.i];B.innerHTML=cardHTML(SELE);wire();try{flyLL(SELE.la,SELE.lo,Math.max(view.z,6))}catch(e){}draw()});
 const bk=$('hBk');if(bk)bk.onclick=()=>{stopPlay();SELE=null;B.innerHTML=histHTML();wire();try{flyLL(HERE.la,HERE.lo,view.z)}catch(e){}draw()}}
async function setHere(la,lo,fly,name){HERE={la,lo,name};SELE=null;window.__pin={lat:la,lon:lo,name:name||T.here};say('');
 if(fly!==false)try{flyLL(la,lo,5.5)}catch(e){}
 EV=[];await render();fetchEv()}
async function fetchEv(){const H=HERE;LOADING=true;const B0=$('hBox');if(B0){B0.innerHTML=histHTML();wire()}const ev=await loadEvents(H.la,H.lo,RAD);if(HERE!==H)return;EV=ev;LOADING=false;const B=$('hBox');if(B&&!SELE){B.innerHTML=histHTML();wire()}draw()}
function stopPlay(){if(PLAY){clearTimeout(PLAY.t);PLAY=null}}
function startPlay(){stopPlay();const L=sorted().filter(e=>e.y!=null).sort((x,y)=>y.sl-x.sl).slice(0,15).sort((x,y)=>x.y-y.y);if(!L.length)return;PLAY={i:0,L};const step=()=>{if(!PLAY)return;if(PLAY.i>=PLAY.L.length){stopPlay();SELE=null;const B=$('hBox');if(B){B.innerHTML=histHTML();wire()}try{flyLL(HERE.la,HERE.lo,5.5)}catch(e){}draw();return}const ev=PLAY.L[PLAY.i++];SELE=ev;const B=$('hBox');if(B){B.innerHTML=`<div class="hF"><button data-p="1" class="on" style="font-weight:700">${T.stop}</button><span class="m" style="color:var(--dim);font-size:12px;align-self:center">${PLAY.i}/${PLAY.L.length}</span></div>`+cardHTML(ev);wire()}try{flyLL(ev.la,ev.lo,Math.max(view.z,6.5))}catch(e){}draw();PLAY.t=setTimeout(step,3600)};step()}
function clear(){stopPlay();HERE=null;EV=[];SELE=null;if(window.__pin&&window.__pin.name===T.here)window.__pin=null;draw()}
function locate(){say(T.locating);if(!navigator.geolocation){PICK=true;say(T.pick,1);return}
 navigator.geolocation.getCurrentPosition(p=>setHere(p.coords.latitude,p.coords.longitude),()=>{PICK=true;say(T.fail,1)},{enableHighAccuracy:false,timeout:12000,maximumAge:600000})}
// clicks while picking
function evHit(e){if(!HERE||!LIST.length)return null;const r0=cv.getBoundingClientRect();const x=e.clientX-r0.left,y=e.clientY-r0.top;let best=null,bd=1e9;
 for(const ev of LIST){const q=geoProj(ev.lo,ev.la);if(q[2]<0.05)continue;const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best=ev}}return bd<=(matchMedia('(pointer:coarse)').matches?18:11)?best:null}
function openEv(ev){SELE=ev;if(!$('hBox')){render().then(()=>{const B=$('hBox');if(B){B.innerHTML=cardHTML(ev);wire()}})}else{const B=$('hBox');B.innerHTML=cardHTML(ev);wire();try{$('panel').scrollTop=B.offsetTop-60}catch(_){}}draw()}
const _click=click;click=function(e){if(PICK){const k=cellAt(e);if(k>=0){PICK=false;setHere(LAT[k],LON[k],false);return}}const ev=evHit(e);if(ev){spin=false;openEv(ev);return}if(HERE){const r0=cv.getBoundingClientRect(),q=geoProj(HERE.lo,HERE.la);if(q[2]>0.05&&Math.hypot(q[0]-(e.clientX-r0.left),q[1]-18-(e.clientY-r0.top))<16){spin=false;SELE=null;render();return}}_click(e)};
// keep pin & dots drawn; dots for events in the current list
const _post=window.__gPost;window.__gPost=function(){if(_post)try{_post()}catch(e){}if(!HERE||!LIST.length)return;ctx.save();
 for(const e of LIST){const q=geoProj(e.lo,e.la);if(q[2]<0.05)continue;ctx.beginPath();ctx.arc(q[0],q[1],e===SELE?7:4.2,0,7);ctx.fillStyle=COL[e.c]||'#fff';ctx.globalAlpha=SELE&&e!==SELE?0.45:0.95;ctx.fill();ctx.lineWidth=e===SELE?2.5:1.2;ctx.strokeStyle='#111';ctx.stroke()}
 ctx.restore()};
const bar=document.getElementById('plusBar');if(bar){const b=document.createElement('button');b.id='locBtn';b.title=T.btn;b.textContent='📍';b.style.fontSize='16px';b.onclick=locate;bar.insertBefore(b,bar.firstChild)}
try{cv.addEventListener('mousemove',e=>{if(!HERE)return;cv.style.cursor=evHit(e)?'pointer':''})}catch(_){}
window.__here={set:setHere,locate,pick:()=>{PICK=true;say(T.pickT,1)}};
{const h0=window.__H0||location.hash;const m=h0.match(/(?:^|[#&])here=(-?[\d.]+),(-?[\d.]+)/);if(m)setTimeout(()=>setHere(+m[1],+m[2]),900)}
}catch(e){console.warn('here',e)}})();

// ===== ✈️ 我去过的国家：点国家打卡，统计覆盖人口/面积/大洲，生成足迹分享卡 =====
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={
 zh:{btn:'我去过的国家',hint:'点地球上的国家打卡（再点一次取消）',n:n=>`去过 <b>${n}</b> 个国家和地区`,pop:p=>`覆盖世界 <b>${p}</b> 的人口`,area:p=>`<b>${p}</b> 的陆地`,cont:n=>`<b>${n}</b>/6 个大洲`,card:'📤 生成足迹卡',clear:'清空',done:'完成',sure:'确定清空全部打卡？',title:n=>`我去过 ${n} 个国家和地区`,sub:'BruceTools · 世界文明地球仪 · 我的足迹',scan:'扫码 · 在 3D 地球上看我的足迹',stats:(p,a,c)=>`覆盖世界 ${p} 人口 · ${a} 陆地 · ${c}/6 大洲`,src:'人口与面积：世界银行最新年份 · 国界按中国官方立场绘制',save:'保存图片',share:'分享',copy:'复制链接',copied:'已复制',close:'关闭',tip:'长按图片也可以保存',more:n=>`等 ${n} 个`,yours:'用你的足迹打卡 →',view:'这是别人分享的足迹'},
 en:{btn:'Countries I have visited',hint:'Tap countries on the globe to check in (tap again to undo)',n:n=>`<b>${n}</b> countries & territories`,pop:p=>`<b>${p}</b> of world population`,area:p=>`<b>${p}</b> of land`,cont:n=>`<b>${n}</b>/6 continents`,card:'📤 Make my travel card',clear:'Clear',done:'Done',sure:'Clear all check-ins?',title:n=>`I have been to ${n} countries`,sub:'BruceTools · Civ Globe · My travels',scan:'Scan to see my travels on the 3D globe',stats:(p,a,c)=>`${p} of world population · ${a} of land · ${c}/6 continents`,src:'Population & area: World Bank, latest year',save:'Save image',share:'Share',copy:'Copy link',copied:'Copied',close:'Close',tip:'You can also long-press the image to save it',more:n=>`+${n} more`,yours:'Check in your own →',view:'Shared travel map'},
 es:{btn:'Países que he visitado',hint:'Toca los países del globo para marcarlos (otra vez para quitar)',n:n=>`<b>${n}</b> países y territorios`,pop:p=>`<b>${p}</b> de la población mundial`,area:p=>`<b>${p}</b> de la tierra`,cont:n=>`<b>${n}</b>/6 continentes`,card:'📤 Crear mi tarjeta de viajes',clear:'Borrar',done:'Listo',sure:'¿Borrar todos los países?',title:n=>`He estado en ${n} países`,sub:'BruceTools · Globo Civ · Mis viajes',scan:'Escanea para ver mis viajes en el globo 3D',stats:(p,a,c)=>`${p} de la población · ${a} de la tierra · ${c}/6 continentes`,src:'Población y superficie: Banco Mundial, último año',save:'Guardar imagen',share:'Compartir',copy:'Copiar enlace',copied:'Copiado',close:'Cerrar',tip:'También puedes mantener pulsada la imagen para guardarla',more:n=>`y ${n} más`,yours:'Marca los tuyos →',view:'Mapa de viajes compartido'}}[LG];
const st=document.createElement('style');st.textContent=`
#beenBar{position:fixed;left:50%;transform:translateX(-50%);bottom:118px;z-index:25;background:rgba(14,20,28,.95);border:1.5px solid #e3b85a;border-radius:16px;padding:10px 14px;color:#f3e3b8;font:14px sans-serif;display:none;max-width:94vw;box-shadow:0 8px 24px rgba(0,0,0,.5);text-align:center}
#beenBar .s{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin:2px 0 8px}#beenBar b{color:#ffd86b;font-size:17px}
#beenBar .h{font-size:12px;color:#a8a08c;margin-bottom:4px}
#beenBar .bt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#beenBar button{padding:6px 14px;border-radius:16px;border:1.5px solid #e3b85a;background:linear-gradient(180deg,#6b5524,#46361a);color:#ffe7a8;font-weight:700;cursor:pointer}
#beenBar button.g{background:none;border-color:rgba(227,184,90,.5);color:#d8cdb2;font-weight:500}
body.been #legend,body.been #rank,body.been #tlTop{display:none!important}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#beenBar{bottom:112px;font-size:12.5px;padding:8px 10px}#beenBar b{font-size:15px}}`;document.head.appendChild(st);
const bar=document.createElement('div');bar.id='beenBar';document.body.appendChild(bar);
const OK=i=>C[i]&&C[i].a3&&C[i].n>0;
let ON=false,SHARED=false,BEEN=new Set();
try{(JSON.parse(localStorage.getItem('globe_been')||'[]')).forEach(a=>{if(byA3[a])BEEN.add(C.indexOf(byA3[a]))})}catch(e){}
const save=()=>{if(SHARED)return;try{localStorage.setItem('globe_been',JSON.stringify([...BEEN].map(i=>C[i].a3)))}catch(e){}};
const TOT=(()=>{let p=0,a=0;C.forEach((c,i)=>{if(OK(i)){p+=c.pop||0;a+=c.area||0}});return {p,a}})();
const pct=x=>x>=10?Math.round(x)+'%':x>=1?x.toFixed(1)+'%':x>0?x.toFixed(2)+'%':'0%';
function stats(){let p=0,a=0;const ct=new Set();for(const i of BEEN){const c=C[i];p+=c.pop||0;a+=c.area||0;if(c.cont&&!/Antarctica|Seven/.test(c.cont))ct.add(c.cont==='North America'||c.cont==='South America'?c.cont:c.cont)}
 return {n:BEEN.size,p:pct(p/TOT.p*100),a:pct(a/TOT.a*100),c:Math.min(6,new Set([...ct].map(x=>x)).size)}}
function ui(){if(!ON){bar.style.display='none';return}const s=stats();
 bar.innerHTML=`<div class="h">${SHARED?T.view:T.hint}</div><div class="s"><span>${T.n(s.n)}</span><span>${T.pop(s.p)}</span><span>${T.area(s.a)}</span><span>${T.cont(s.c)}</span></div><div class="bt">${SHARED?`<button data-a="mine">${T.yours}</button>`:`<button data-a="card">${T.card}</button><button class="g" data-a="clear">${T.clear}</button>`}<button class="g" data-a="done">${T.done}</button></div>`;
 bar.style.display='block'}
bar.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='done')set(false);else if(a==='clear'){if(confirm(T.sure)){BEEN.clear();save();recolor();ui();draw()}}else if(a==='card')cardShow();
 else if(a==='mine'){SHARED=false;BEEN=new Set();try{(JSON.parse(localStorage.getItem('globe_been')||'[]')).forEach(x=>{if(byA3[x])BEEN.add(C.indexOf(byA3[x]))})}catch(_){}recolor();ui();draw();history.replaceState(null,'',location.pathname)}};
function set(on){ON=on;document.body.classList.toggle('been',on);const b=document.getElementById('beenBtn');if(b)b.classList.toggle('on',on);if(on)try{closePanel()}catch(e){}recolor();ui();draw()}
const _cc=cellCol;cellCol=function(k){if(ON&&CC[k]!==OCEAN){return BEEN.has(CC[k])?'#f2c14e':'#3a3f47'}return _cc(k)};
const _click=click;click=function(e){if(ON&&!SHARED){const k=cellAt(e);if(k>=0&&CC[k]!==OCEAN&&OK(CC[k])){const i=CC[k];if(BEEN.has(i))BEEN.delete(i);else BEEN.add(i);save();recolor();ui();draw();return}if(k<0||CC[k]===OCEAN)return}else if(ON&&SHARED)return;_click(e)};
// labels for visited countries are drawn by the base renderer; add a subtle outline
const _post=window.__gPost;window.__gPost=function(){if(_post)try{_post()}catch(e){}if(!ON||!BEEN.size)return;ctx.save();ctx.beginPath();for(let k=0;k<N;k++){if(!BEEN.has(CC[k])||PZ[k]<0)continue;const nb=G.nb[k],L=G.corn[k];for(let i=0;i<nb.length;i++)if(CC[nb[i]]!==CC[k]){const a=L[i],b=L[(i+1)%L.length];ctx.moveTo(TX[a],TY[a]);ctx.lineTo(TX[b],TY[b])}}ctx.strokeStyle='rgba(60,40,8,.8)';ctx.lineWidth=1.4;ctx.stroke();ctx.restore()};
// card
const FONT='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function fit(x,t,max,size,w){let s=size;x.font=`${w||900} ${s}px ${FONT}`;while(x.measureText(t).width>max&&s>18){s-=2;x.font=`${w||900} ${s}px ${FONT}`}return s}
const img=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const loadQR=()=>new Promise((ok,no)=>{if(window.qrcode)return ok();const s=document.createElement('script');s.src='/map/world/qr.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const link=()=>`https://brucetools.com${location.pathname.replace(/[^/]*$/,'')}#been=${[...BEEN].map(i=>C[i].a3).join(',')}`;
async function card(){const s=stats(),W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d1622');g.addColorStop(1,'#05080d');x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle='rgba(227,184,90,.75)';x.lineWidth=4;x.strokeRect(24,24,W-48,H-48);
 x.fillStyle='#d9b25f';fit(x,T.sub,W-140,32,700);x.fillText(T.sub,70,100);
 x.fillStyle='#fff';fit(x,T.title(s.n),W-140,84);x.fillText(T.title(s.n),70,210);
 x.fillStyle='#ffd86b';const st2=T.stats(s.p,s.a,s.c);fit(x,st2,W-140,38,800);x.fillText(st2,70,280);
 // flat world map from globe cells
 const mx=60,my=330,mw=W-120,mh=mw/2;x.fillStyle='rgba(255,255,255,.03)';x.fillRect(mx,my,mw,mh);
 const dot=Math.max(2.2,mw/360*1.35);for(let k=0;k<N;k++){if(CC[k]===OCEAN)continue;const px=mx+(LON[k]+180)/360*mw,py=my+(90-LAT[k])/180*mh;x.fillStyle=BEEN.has(CC[k])?'#f2c14e':'#2f3a46';x.fillRect(px-dot/2,py-dot/2,dot,dot)}
 // flags grid
 const L=[...BEEN].map(i=>C[i]).sort((a,b)=>(b.pop||0)-(a.pop||0));let y=my+mh+50,col=0;const fw=110,fh=82,gap=22,per=Math.floor((W-140+gap)/(fw+gap+0)),maxN=per*4;
 const FL=window.__FLA2||{};const shown=L.slice(0,L.length>maxN?maxN-1:maxN);const ims=await Promise.all(shown.map(c=>img(FL[c.a3]?'/map/flags/'+FL[c.a3]+'.svg':null)));
 shown.forEach((c,i)=>{const cx=70+(i%per)*(fw+gap),cy=y+Math.floor(i/per)*(fh+50);if(ims[i]){x.drawImage(ims[i],cx,cy,fw,fh);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1.5;x.strokeRect(cx,cy,fw,fh)}else{x.fillStyle='#2f3a46';x.fillRect(cx,cy,fw,fh)}x.fillStyle='#cfc6b0';x.textAlign='center';fit(x,c.zh,fw+16,22,500);x.fillText(c.zh,cx+fw/2,cy+fh+30);x.textAlign='left'});
 if(L.length>shown.length){const i=shown.length,cx=70+(i%per)*(fw+gap),cy=y+Math.floor(i/per)*(fh+50);x.fillStyle='#ffd86b';x.textAlign='center';fit(x,T.more(L.length-shown.length),fw+20,26,800);x.fillText(T.more(L.length-shown.length),cx+fw/2,cy+fh/2+8);x.textAlign='left'}
 const url=link();try{await loadQR();const q=qrcode(0,'L');q.addData(url);q.make();const n=q.getModuleCount(),S=280,m=S/(n+8),qx=70,qy=H-380;x.fillStyle='#fff';x.fillRect(qx,qy,S,S);x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(qx+(k+4)*m,qy+(r+4)*m,Math.ceil(m),Math.ceil(m))}catch(e){}
 x.fillStyle='#fff';fit(x,T.scan,W-480,38,800);x.fillText(T.scan,390,H-290);x.fillStyle='#d9b25f';x.font=`700 34px ${FONT}`;x.fillText('brucetools.com/map/world',390,H-225);
 x.fillStyle='#857f6e';fit(x,T.src,W-140,24,400);x.fillText(T.src,70,H-60);return [cv,url]}
async function cardShow(){if(!BEEN.size)return;const [cv,url]=await card();const durl=cv.toDataURL('image/png');const name='my_travels_brucetools.png';
 const m=document.createElement('div');m.id='shareMod';m.innerHTML=`<img alt=""><div class="b"><a download="${name}">${T.save}</a>${navigator.share?`<button data-a="share">${T.share}</button>`:''}<button data-a="copy">${T.copy}</button><button data-a="x">${T.close}</button></div><div class="t">${T.tip}</div>`;
 m.querySelector('img').src=durl;m.querySelector('a').href=durl;document.body.appendChild(m);
 m.onclick=async e=>{const t=e.target;if(t===m||t.dataset.a==='x'){m.remove();return}const a=t.dataset&&t.dataset.a;if(a==='copy'){try{await navigator.clipboard.writeText(url);t.textContent=T.copied}catch(_){}}
  if(a==='share'){try{const bl=await (await fetch(durl)).blob();const f=new File([bl],name,{type:'image/png'});const d={title:T.title(BEEN.size),url};if(navigator.canShare&&navigator.canShare({files:[f]}))d.files=[f];await navigator.share(d)}catch(_){}}}}
const pb=document.getElementById('plusBar');if(pb){const b=document.createElement('button');b.id='beenBtn';b.title=T.btn;b.textContent='✈️';b.style.fontSize='15px';b.onclick=()=>{if(SHARED&&ON){set(false);return}set(!ON)};pb.appendChild(b)}
window.__been={set,card,cardShow,add:a=>{if(byA3[a]){BEEN.add(C.indexOf(byA3[a]));save();recolor();ui();draw()}},stats};
{const h0=window.__H0||location.hash;const m=h0.match(/(?:^|[#&])been=([A-Z,]+)/);if(m){const S=new Set(m[1].split(',').filter(a=>byA3[a]).map(a=>C.indexOf(byA3[a])));if(S.size){SHARED=true;BEEN=S;setTimeout(()=>{set(true);try{flyLL(25,60,1.0)}catch(e){}},700)}}}
}catch(e){console.warn('been',e)}})();
// ---------- 功能点击统计（51.LA 事件分析：globe_click {k:功能} / globe_country {k:ISO3}） ----------
;(()=>{try{
const LAST={};const ev=(n,k)=>{k=String(k||'').replace(/\s+/g,' ').trim().slice(0,24);if(!k)return;const id=n+k,t=Date.now();if(LAST[id]&&t-LAST[id]<3000)return;LAST[id]=t;const o={k};
 try{if(window.__laReady&&window.LA&&LA.track)LA.track(n,o);else(window.__laq=window.__laq||[]).push([n,o])}catch(e){}};
window.__ev=ev;
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('button,a,[data-l],[data-lens],[data-f],[data-s],[data-r],[data-e],.chip');if(!el||el.id==='map')return;
 const d=el.dataset||{};const k=el.id||(d.lens&&'lens:'+d.lens)||(d.l&&'lens:'+d.l)||(d.f&&'filter:'+d.f)||(d.s&&'sort:'+d.s)||(d.r&&'radius:'+d.r)||(d.e!=null&&'era:'+d.e)||el.title||el.getAttribute('aria-label')||el.className.split(' ')[0]+':'+(el.textContent||'');
 ev('globe_click',k)},true);
const _opE=openPanel;openPanel=function(ci){_opE(ci);try{const c=C[ci];if(c)ev('globe_country',c.a3)}catch(e){}};
}catch(e){console.warn('ev',e)}})();
// ---------- 新手引导：第一次来的人看 4 步提示，看完或跳过后不再出现 ----------
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const K='globe_tour1';let seen=false;try{seen=localStorage.getItem(K)==='1'}catch(e){}
const H=(window.__H0||location.hash)||'';if(seen||/=/.test(H)||window.top!==window)return;
const TC=matchMedia('(pointer:coarse)').matches;const S={zh:[['🖐️ 转动地球','按住拖动就能转地球，'+(TC?'双指':'滚轮或双指')+'可以放大缩小。',null],['👆 点国家看数据','点任意一个国家，就会出现它的 GDP、人口、寿命等数据。',null],['🗂️ 切换数据图层','底部这一排可以把地球换成 GDP、人口、增速、碳排放等不同颜色。','#lens'],['🧰 更多玩法','这一列按钮：定位与附近历史、足迹打卡、真实地球、游戏和排行榜。','#plusBar']],
 en:[['🖐️ Spin the globe','Drag to rotate; '+(TC?'':'scroll or ')+'pinch to zoom.',null],['👆 Tap a country','Tap any country to see its GDP, population, life expectancy and more.',null],['🗂️ Switch layers','Use the bottom bar to color the globe by GDP, population, growth, CO₂ and more.','#lens'],['🧰 More to explore','These buttons: nearby history, travel map, real Earth, games and rankings.','#plusBar']],
 es:[['🖐️ Gira el globo','Arrastra para girar; '+(TC?'':'rueda o ')+'pellizca para hacer zoom.',null],['👆 Toca un país','Toca cualquier país para ver su PIB, población, esperanza de vida y más.',null],['🗂️ Cambia de capa','En la barra inferior colorea el globo por PIB, población, crecimiento, CO₂ y más.','#lens'],['🧰 Más para explorar','Estos botones: historia cercana, mapa de viajes, Tierra real, juegos y rankings.','#plusBar']]}[LG];
const B={zh:['下一步','开始玩','跳过'],en:['Next','Start','Skip'],es:['Siguiente','Empezar','Saltar']}[LG];
const st=document.createElement('style');st.textContent='#tour{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(330px,88vw);background:rgba(14,20,28,.96);border:1.5px solid rgba(212,168,76,.8);border-radius:14px;padding:16px 18px 14px;color:#f3e3b8;font:14px/1.6 sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}#tour h4{margin:0 0 6px;font-size:16px;color:#ffd86b}#tour .tb{display:flex;align-items:center;gap:8px;margin-top:12px}#tour .dots{flex:1;color:rgba(243,227,184,.45);letter-spacing:3px}#tour button{border:0;border-radius:16px;padding:6px 14px;font:inherit;cursor:pointer}#tour .nx{background:#d4a84c;color:#1a1408;font-weight:700}#tour .sk{background:none;color:rgba(243,227,184,.6)}.tourHi{outline:3px solid #ffd86b!important;outline-offset:3px;border-radius:12px;animation:tourP 1.2s ease-in-out infinite}@keyframes tourP{50%{outline-color:rgba(255,216,107,.25)}}';document.head.appendChild(st);
let i=0,box=null,hi=null;
const done=()=>{try{localStorage.setItem(K,'1')}catch(e){}if(hi)hi.classList.remove('tourHi');if(box)box.remove();box=null;window.__ev&&__ev('globe_click','tour:'+(i>=S.length-1?'done':'skip@'+(i+1)))};
const show=()=>{if(hi){hi.classList.remove('tourHi');hi=null}const [t,d,sel]=S[i];const el=sel&&document.querySelector(sel);
 if(!box){box=document.createElement('div');box.id='tour';document.body.appendChild(box)}
 box.innerHTML=`<h4>${t}</h4><div>${d}</div><div class="tb"><span class="dots">${S.map((_,k)=>k===i?'●':'○').join('')}</span><button class="sk">${B[2]}</button><button class="nx">${i<S.length-1?B[0]:B[1]}</button></div>`;
 if(el&&el.getClientRects().length){el.classList.add('tourHi');hi=el;const r=el.getBoundingClientRect();const bw=box.offsetWidth,bh=box.offsetHeight;
  if(sel==='#lens'){box.style.top=Math.max(70,r.top-bh-16)+'px';box.style.left='50%';box.style.transform='translateX(-50%)'}
  else{box.style.top=Math.max(70,r.top)+'px';box.style.left=(r.left<innerWidth/2?Math.min(innerWidth-bw-10,r.right+14):Math.max(10,r.left-bw-16))+'px';box.style.transform='none'}}
 else{box.style.top='50%';box.style.left='50%';box.style.transform='translate(-50%,-50%)'}
 box.querySelector('.sk').onclick=done;box.querySelector('.nx').onclick=()=>{if(i<S.length-1){i++;show()}else done()}};
const go=()=>{if(document.body.classList.contains('game')||document.getElementById('boot'))return setTimeout(go,800);show()};
setTimeout(go,1800);
}catch(e){console.warn('tour',e)}})();
// ---------- 搜索升级：国家 + 中国省份 + 世界大城市 + 任意地名（OpenStreetMap） ----------
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={zh:{nf:'没找到',geo:q=>`🔎 搜索地点「${q}」`,ing:'正在查找地点…',none:'没找到这个地点',prov:'中国 · 省级行政区',city:'城市',here:'📍 看附近历史'},
 en:{nf:'No match',geo:q=>`🔎 Search places for “${q}”`,ing:'Searching places…',none:'Place not found',prov:'China · province',city:'City',here:'📍 Nearby history'},
 es:{nf:'Sin resultados',geo:q=>`🔎 Buscar lugar «${q}»`,ing:'Buscando lugar…',none:'Lugar no encontrado',prov:'China · provincia',city:'Ciudad',here:'📍 Historia cercana'}}[LG];
let PD=null;const loadP=()=>PD?Promise.resolve(PD):fetch('/map/world/cnprov.json').then(r=>r.json()).then(d=>PD=d).catch(()=>null);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
let GEO=[],seq=0;
function render(q){const n=norm(q);
 const cs=C.filter(c=>c.lk>=0&&(c.zh.includes(q)||norm(c.en).includes(n)||c.a3.toLowerCase()===n)).slice(0,6);
 const ps=PD?PD.p.map((p,i)=>[p,i]).filter(([p])=>p.zh.includes(q)||(p.full||'').includes(q)||norm(p.en).includes(n)).slice(0,4):[];
 const gs=(typeof GC!=='undefined'?GC:[]).filter(g=>norm(g.n).includes(n)||norm(g.alt).includes(n)).slice(0,6);
 let h=cs.map(c=>`<div data-i="${c.i}">${c.zh} <span style="color:#9aa3a8">${c.en}</span></div>`).join('');
 h+=ps.map(([p,i])=>`<div data-p="${i}">🗺 ${LG==='zh'?p.zh:p.en} <span style="color:#9aa3a8">${T.prov}</span></div>`).join('');
 h+=gs.map(g=>`<div data-g="${g.rk-1}">🏙 ${esc(g.n)} <span style="color:#9aa3a8">${esc(g.alt||'')}</span></div>`).join('');
 h+=GEO.map((r,k)=>`<div data-o="${k}">📍 ${esc(r[0])} <span style="color:#9aa3a8">${esc(r[4]||'')}</span></div>`).join('');
 if(q.length>=2&&!GEO.length)h+=`<div data-q="1" style="color:#ffd86b">${T.geo(esc(q))}</div>`;
 SG.innerHTML=h||`<div style="color:#9aa3a8">${T.nf}</div>`;SG.style.display='block'}
S.oninput=()=>{const q=S.value.trim();GEO=[];if(!q){SG.style.display='none';return}render(q);if(!PD)loadP().then(()=>{if(S.value.trim()===q)render(q)})};
const geo=async q=>{const my=++seq;SG.innerHTML=`<div style="color:#9aa3a8">${T.ing}</div>`;try{const d=await (await fetch('/api/geo?l='+LG+'&q='+encodeURIComponent(q))).json();if(my!==seq)return;GEO=d.r||[];if(!GEO.length){SG.innerHTML=`<div style="color:#9aa3a8">${T.none}</div>`;return}render(q)}catch(e){SG.innerHTML=`<div style="color:#9aa3a8">${T.none}</div>`}};
const done=()=>{SG.style.display='none';S.value='';S.blur();GEO=[]};
SG.onclick=e=>{const d=e.target.closest('[data-i],[data-p],[data-g],[data-o],[data-q]');if(!d)return;const q=S.value.trim();
 if(d.dataset.q){window.__ev&&__ev('globe_click','search:geo');geo(q);return}
 if(d.dataset.i!=null){const i=+d.dataset.i;done();flyTo(i);openPanel(i);return}
 if(d.dataset.p!=null){const pi=+d.dataset.p;done();window.__ev&&__ev('globe_click','search:prov');window.__cnProv&&window.__cnProv.open(pi).then(()=>{try{const D=window.__cnProv.data();const cs=D.cells.filter(x=>x[1]===pi);if(cs.length){let a=0,b=0;cs.forEach(x=>{a+=LAT[x[0]];b+=LON[x[0]]});flyLL(a/cs.length,b/cs.length,Math.max(2.4,Math.min(6,40/Math.sqrt(cs.length))))}}catch(_){}});return}
 if(d.dataset.g!=null){const g=GC[+d.dataset.g];done();window.__ev&&__ev('globe_click','search:city');spin=false;flyLL(g.lat,g.lon,4.2);openGC(g);try{const P=$('panel');const b=document.createElement('button');b.className='shareBtn';b.textContent=T.here;b.onclick=()=>window.__here&&window.__here.set(g.lat,g.lon,true,g.n);(P.querySelector('.sub')||P.querySelector('h2')).insertAdjacentElement('afterend',b)}catch(_){}return}
 if(d.dataset.o!=null){const r=GEO[+d.dataset.o];done();window.__ev&&__ev('globe_click','search:place');spin=false;window.__here&&window.__here.set(r[1],r[2],true,r[0]);return}};
S.onkeydown=e=>{if(e.key==='Enter'){const d=SG.querySelector('[data-i],[data-p],[data-g],[data-o],[data-q]');if(d)d.click()}};
}catch(e){console.warn('search+',e)}})();

// ---------- 流畅度：转动/拖动/飞行时降低云层精度、跳过地面纹理和浪花虚线，停下 0.3 秒后补一帧高清 ----------
;(()=>{try{let last='',lastT=0,tm=0;const _r=render;
render=function(){const k=view.lon.toFixed(3)+','+view.lat.toFixed(3)+','+view.z.toFixed(4);const now=performance.now();if(k!==last){last=k;lastT=now}
 window.__MOV=now-lastT<250;_r();if(window.__MOV){clearTimeout(tm);tm=setTimeout(()=>{if(spinNow())return;window.__MOV=false;lastT=0;_r()},320)}};
}catch(e){console.warn('perf',e)}})();
// ---------- 历史疆域：Cliopatria（Seshat，CC BY 4.0）历代政权范围，拖时间轴看公元前 3400 年到 1945 年 ----------
;(()=>{try{
const LG=/\/world\/es\//.test(location.pathname)?'es':/\/world\/en\//.test(location.pathname)?'en':'zh';
const T={zh:{t:'历史疆域',play:'▶ 播放',pause:'⏸ 暂停',load:'正在载入历史疆域…',none:'无记录政权',area:'约 {a} 万平方公里（按格子估算）',span:'存续 {a} – {b}',more:'百度百科',src:'数据：Cliopatria 历代政权疆域（Seshat 全球历史数据库，CC BY 4.0），格子化显示，边界为近似。中国部分按中国官方立场调整：元朝起西藏归中央政权管辖；1946 年前外蒙古属中国；日本侵占区、日据台湾单独标注。',hint:'拖动时间轴，或点地图上的政权查看',era:[['秦汉',-200],['唐',700],['宋',1100],['元',1300],['明',1500],['清',1800],['民国',1930]]},
 en:{t:'History',play:'▶ Play',pause:'⏸ Pause',load:'Loading historical borders…',none:'No recorded polity',area:'≈ {a}k km² (cell estimate)',span:'Existed {a} – {b}',more:'Wikipedia',src:'Data: Cliopatria historical polities (Seshat Global History Databank, CC BY 4.0), shown on hex cells; borders approximate. China adjusted to the official Chinese position: Tibet under the central government from the Yuan; Outer Mongolia part of China before 1946; Japanese-occupied areas and Japanese-ruled Taiwan labelled separately.',hint:'Drag the timeline or tap a realm',era:[['Rome',100],['600',600],['1000',1000],['Mongols',1250],['1500',1500],['1800',1800],['1930',1930]]},
 es:{t:'Historia',play:'▶ Reproducir',pause:'⏸ Pausa',load:'Cargando fronteras históricas…',none:'Sin entidad registrada',area:'≈ {a} mil km² (estimación)',span:'Existió {a} – {b}',more:'Wikipedia',src:'Datos: Cliopatria, entidades políticas históricas (Seshat Global History Databank, CC BY 4.0), en celdas hexagonales; fronteras aproximadas. China ajustada a la posición oficial china: Tíbet bajo el gobierno central desde los Yuan; Mongolia Exterior parte de China antes de 1946; zonas ocupadas por Japón y Taiwán bajo dominio japonés marcadas aparte.',hint:'Arrastra la línea de tiempo o toca un reino',era:[['Roma',100],['600',600],['1000',1000],['Mongoles',1250],['1500',1500],['1800',1800],['1930',1930]]}}[LG];
const fy=y=>LG==='zh'?(y<0?'公元前'+(-y)+'年':y+'年'):LG==='es'?(y<0?(-y)+' a. C.':y+''):(y<0?(-y)+' BCE':y+'');
const fyS=y=>LG==='zh'?(y<0?'前'+(-y):''+y):LG==='es'?(y<0?(-y)+' a. C.':''+y):(y<0?(-y)+' BCE':''+y);
LENS.hist={t:'🏺 '+T.t};
const lb=$('lens');const btn=document.createElement('button');btn.dataset.l='hist';btn.textContent='🏺 '+T.t;const gb=lb.querySelector('[data-l="gdpT"]');lb.insertBefore(btn,gb?gb.nextSibling:null);
let HD=null,LD=null,SN=[],LI=null,cur=null,si=0,COL=[],LAB=null,hp=-1,play=false,pl=0;
const st=document.createElement('style');st.textContent=`#hTL{position:fixed;left:50%;transform:translateX(-50%);bottom:66px;z-index:6;display:none;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:7px 12px;width:min(640px,calc(100% - 24px));box-sizing:border-box;flex-wrap:wrap}
#hTL input{flex:1;min-width:140px;accent-color:#d9b25a}#hTL button{background:#2a210f;border:1px solid var(--gold);color:var(--gold2);border-radius:8px;padding:5px 10px;cursor:pointer;font-family:inherit;font-size:13px}
#hTL .era{display:flex;gap:4px;width:100%;justify-content:center;flex-wrap:wrap}#hTL .era button{background:transparent;border-color:var(--line);color:var(--txt);padding:2px 8px;font-size:12px}
#hYear{position:fixed;left:50%;transform:translateX(-50%);top:58px;z-index:6;display:none;font:700 30px/1.1 "Noto Serif SC","Songti SC",serif;color:#f3d58c;text-shadow:0 2px 6px #000;pointer-events:none;text-align:center}
#hYear small{display:block;font:12px sans-serif;color:#c9c1aa;margin-top:4px}
body.histon #hint{display:none!important}@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#hTL{bottom:58px}#hYear{font-size:22px;top:96px}#hYear small{display:none}body.histon #legend{display:none!important}}`;document.head.appendChild(st);
const bar=document.createElement('div');bar.id='hTL';bar.innerHTML=`<button id="hPlay">${T.play}</button><input id="hR" type="range" min="0" value="0" step="0.01"><div class="era">${T.era.map(e=>`<button data-y="${e[1]}">${e[0]}</button>`).join('')}</div>`;document.body.appendChild(bar);
const yl=document.createElement('div');yl.id='hYear';document.body.appendChild(yl);
const dec=b=>{const s=atob(b),a=new Uint16Array(s.length/2);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8;return a};
function hue(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const load=()=>LD||(LD=fetch('/map/world/hist.json').then(r=>r.json()).then(j=>{HD=j;const L=dec(j.L);LI=new Int32Array(N).fill(-1);L.forEach((c,i)=>LI[c]=i);let s=dec(j.S0);SN=[s];for(const d of j.D){const a=dec(d);s=s.slice();for(let i=0;i<a.length;i+=2)s[a[i]]=a[i+1];SN.push(s)}
 COL=j.P.map(p=>{const h=hue(p[1]);return `hsl(${h%360},${38+(h>>9)%22}%,${44+(h>>17)%16}%)`});
 const fix={'Qing Dynasty':'hsl(43,62%,50%)','Ming Dynasty':'hsl(2,52%,50%)','Yuan Dynasty':'hsl(205,45%,48%)','Republic of China':'hsl(4,55%,52%)','Han Dynasty':'hsl(14,58%,48%)','Tang Dynasty':'hsl(38,60%,50%)','Song Dynasty':'hsl(160,32%,46%)','Roman Empire':'hsl(330,40%,45%)'};j.P.forEach((p,i)=>{if(fix[p[1]])COL[i]=fix[p[1]]});return j}));
function snapAt(t){si=Math.max(0,Math.min(SN.length-1,Math.round(t)));cur=SN[si];LAB=null}
function setT(t,noHash){if(!HD)return;snapAt(t);$('hR').value=t;const y=HD.Y[si];yl.innerHTML=fy(y)+`<small>${T.hint}</small>`;draw();if(!noHash)syncHash()}
function labels(){if(LAB)return LAB;const n=HD.P.length+1,sx=new Float64Array(n),sy=new Float64Array(n),sz=new Float64Array(n),ct=new Int32Array(n);
 for(let k=0;k<N;k++){const i=LI[k];if(i<0)continue;const v=cur[i];if(!v)continue;sx[v]+=G.P[k*3];sy[v]+=G.P[k*3+1];sz[v]+=G.P[k*3+2];ct[v]++}
 const best=new Int32Array(n).fill(-1),bd=new Float64Array(n).fill(-9);
 for(let k=0;k<N;k++){const i=LI[k];if(i<0)continue;const v=cur[i];if(!v)continue;const m=Math.hypot(sx[v],sy[v],sz[v])||1;const d=(G.P[k*3]*sx[v]+G.P[k*3+1]*sy[v]+G.P[k*3+2]*sz[v])/m;if(d>bd[v]){bd[v]=d;best[v]=k}}
 const out=[];for(let v=1;v<n;v++)if(ct[v])out.push({v,k:best[v],n:ct[v]});out.sort((a,b)=>b.n-a.n);return LAB=out}
const pv=k=>{if(!cur||k<0||!LI)return 0;const i=LI[k];return i<0?0:cur[i]};
const nm=v=>{const p=HD.P[v-1];return LG==='zh'?p[0]:LG==='es'?p[2]:p[1]};
const _cc=cellCol;cellCol=function(k){if(lens!=='hist')return _cc(k);if(CC[k]===OCEAN)return '#163452';if(!cur)return '#3a3d40';const v=pv(k);return v?COL[v-1]:'#4a4640'};
const _lg=legend;legend=function(){if(lens!=='hist')return _lg();$('legend').classList.remove('terr');$('legend').innerHTML=`<div class="t">🏺 ${T.t}</div><div style="max-width:250px;font-size:11.5px;line-height:1.5;opacity:.8">${HD?T.src:T.load}</div>`};
const _gp=window.__gPost;window.__gPost=function(){if(_gp)try{_gp()}catch(e){}if(lens!=='hist'||!cur)return;const cellPx=R*SPACING;ctx.save();
 ctx.beginPath();for(let k=0;k<N;k++){if(PZ[k]<0||LI[k]<0)continue;const a=pv(k);const nb=G.nb[k],L=G.corn[k];for(let i=0;i<nb.length;i++){const n=nb[i];if(n<k&&LI[n]>=0)continue;if(LI[n]<0&&!a)continue;if(pv(n)!==a){const p=L[i],q=L[(i+1)%L.length];ctx.moveTo(TX[p],TY[p]);ctx.lineTo(TX[q],TY[q])}}}
 ctx.strokeStyle='rgba(25,15,5,.8)';ctx.lineWidth=Math.max(0.7,Math.min(2,cellPx*0.08));ctx.stroke();
 if(hp>0){ctx.beginPath();for(let k=0;k<N;k++){if(PZ[k]<0||pv(k)!==hp)continue;const nb=G.nb[k],L=G.corn[k];for(let i=0;i<nb.length;i++)if(pv(nb[i])!==hp){const p=L[i],q=L[(i+1)%L.length];ctx.moveTo(TX[p],TY[p]);ctx.lineTo(TX[q],TY[q])}}ctx.strokeStyle='#ffe08a';ctx.lineWidth=2.4;ctx.stroke()}
 ctx.textAlign='center';ctx.textBaseline='middle';const boxes=[];const cw=LG==='zh'?1:0.58;
 for(const o of labels()){if(PZ[o.k]<0.15)continue;const x=PX[o.k],y=PY[o.k];if(x<0||x>W||y<50||y>H-60)continue;const span=Math.sqrt(o.n)*cellPx;if(span<26)continue;
  const t=nm(o.v);const fs=Math.max(10,Math.min(24,span*0.16));const bw=t.length*fs*cw+6,bh=fs*1.3;if(boxes.some(b=>Math.abs(b[0]-x)<(b[2]+bw)/2&&Math.abs(b[1]-y)<(b[3]+bh)/2))continue;boxes.push([x,y,bw,bh]);
  ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC","PingFang SC",serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(20,12,4,.85)';ctx.fillStyle='#fff3d6';ctx.strokeText(t,x,y);ctx.fillText(t,x,y)}
 ctx.restore()};
function info(v,k){const p=HD.P[v-1];let c=0;for(let i=0;i<cur.length;i++)if(cur[i]===v)c++;const a=Math.round(c*510e6/N/1e4);
 const wl=LG==='zh'?`https://baike.baidu.com/item/${encodeURIComponent(p[0])}`:p[3]?`https://${LG==='es'?'es':'en'}.wikipedia.org/wiki/${encodeURIComponent(LG==='es'&&p[2]?p[2]:p[3])}`:'';
 const P=$('panel');P.innerHTML=`<div class="hd"><b style="font-size:20px;color:#f3d58c">${nm(v)}</b>${LG==='zh'?`<div style="opacity:.7;font-size:12px">${p[1]}</div>`:''}<button id="pclose" style="position:absolute;right:10px;top:8px">×</button></div>
 <div style="margin:10px 0;line-height:1.8">📅 ${fy(HD.Y[si])}<br>🗺 ${T.area.replace('{a}',a.toLocaleString())}<br>⏳ ${T.span.replace('{a}',fyS(p[4])).replace('{b}',p[5]>=2024?'—':fyS(p[5]))}</div>${wl?`<a href="${wl}" target="_blank" rel="noopener" style="color:#8fc3ff">${T.more} ↗</a>`:''}<div class="note" style="margin-top:10px">${T.src}</div>`;
 P.style.display='block';document.body.classList.add('po');$('pclose').onclick=()=>{hp=-1;closePanel()};resize();draw()}
const _ck=click;click=function(e){if(lens!=='hist'||GAME)return _ck(e);const k=cellAt(e);const v=pv(k);if(!v){hp=-1;if(panelOpen())closePanel();draw();return}spin=false;hp=v;info(v,k);try{window.__ev&&__ev('globe_click','hist:'+HD.P[v-1][1])}catch(_){}};
const _hv=hover;hover=function(e){if(lens!=='hist'||GAME)return _hv(e);if(e.pointerType==='touch')return;const k=cellAt(e);const v=pv(k);if(hov>=0){hov=-1;draw()}if(!v){$('tip').style.display='none';cv.style.cursor='grab';return}cv.style.cursor='pointer';$('tip').innerHTML=`<b style="color:#f3d58c">${nm(v)}</b><br><span style="color:#9aa3a8">${fy(HD.Y[si])}</span>`;$('tip').style.display='block';$('tip').style.left=(e.clientX+14)+'px';$('tip').style.top=(e.clientY+14)+'px'};
function stop(){play=false;$('hPlay').textContent=T.play}
function tick(ts){if(!play)return;if(pl){let t=+$('hR').value+(ts-pl)/450;if(t>=SN.length-1){setT(SN.length-1,true);stop();syncHash();return}setT(t,true)}pl=ts;requestAnimationFrame(tick)}
$('hPlay').onclick=()=>{if(play){stop();syncHash();return}if(+$('hR').value>=SN.length-1)setT(0,true);play=true;pl=0;$('hPlay').textContent=T.pause;requestAnimationFrame(tick)};
$('hR').oninput=e=>{stop();setT(+e.target.value)};
bar.querySelector('.era').onclick=e=>{const b=e.target.closest('button');if(!b||!HD)return;stop();const y=+b.dataset.y;let i=0;HD.Y.forEach((v,j)=>{if(Math.abs(v-y)<Math.abs(HD.Y[i]-y))i=j});setT(i)};
const _sk=window.__gSky;window.__gSky=(a,b)=>{if(lens==='hist'){try{PT.show(0)}catch(e){}return}if(_sk)_sk(a,b)};
let pendY=null;
const _sl=setLens;setLens=function(l){const on=l==='hist';bar.style.display=on?'flex':'none';yl.style.display=on?'block':'none';document.body.classList.toggle('histon',on);if(!on){stop();hp=-1}
 _sl(l);if(on){if(panelOpen())closePanel();load().then(()=>{$('hR').max=SN.length-1;let i=SN.length-1;if(pendY!=null){HD.Y.forEach((v,j)=>{if(Math.abs(v-pendY)<Math.abs(HD.Y[i]-pendY))i=j});pendY=null}else if(cur)i=si;else{const d=HD.Y.indexOf(1300);i=d>=0?d:i}setT(i,true);legend();syncHash()}).catch(()=>{})}};
const _sh=syncHash;syncHash=function(){_sh();if(lens==='hist'&&HD){const h=location.hash.replace(/^#/,'');history.replaceState(null,'',location.pathname+'#'+(h?h+'&':'')+'hy='+HD.Y[si])}};
document.head.insertAdjacentHTML('beforeend','<style>body.histon #tl,body.histon #tlYear,body.histon #tlTop{display:none!important}</style>');
const q=new URLSearchParams((window.__H0||'').replace(/^#/,''));if(q.get('l')==='hist'){if(q.get('hy'))pendY=+q.get('hy');setTimeout(()=>setLens('hist'),300)}
}catch(e){console.warn('hist',e)}})();
// ---------- 弹出面板统一加 × 关闭（地震列表、故事巡游菜单） ----------
;(()=>{try{
const st=document.createElement('style');st.textContent='.xcl{position:absolute;top:4px;right:6px;width:28px;height:28px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#e9e2cf;font-size:18px;line-height:28px;text-align:center;cursor:pointer;z-index:2;padding:0}.xcl:hover{background:rgba(217,178,95,.3)}#qList,#tourMenu{padding-top:34px!important}';document.head.appendChild(st);
const T=[['qList',()=>{const b=[...document.querySelectorAll('#plusBar button')].find(b=>b.textContent.startsWith('🌋'));b?b.click():(document.getElementById('qList').style.display='none')}],
 ['tourMenu',()=>{document.getElementById('tourMenu').style.display='none'}]];
const fix=()=>{for(const [id,f] of T){const el=document.getElementById(id);if(!el||el.style.display!=='block'||el.querySelector(':scope>.xcl'))continue;if(getComputedStyle(el).position==='static')el.style.position='relative';const x=document.createElement('button');x.className='xcl';x.type='button';x.textContent='×';x.setAttribute('aria-label','close');x.onclick=e=>{e.stopPropagation();f()};el.prepend(x)}};
setInterval(fix,400);
}catch(e){console.warn('xcl',e)}})();

;(()=>{try{const top=document.getElementById('top');const L=[...top.querySelectorAll('a.sw[href^="/map/"]')];if(L.length<4)return;const b=document.createElement('button');b.className='sw';b.id='ctyMenuBtn';b.textContent='🗺 ▾';b.title=L.map(a=>a.title).slice(0,3).join(' · ')+' …';const p=document.createElement('div');p.id='ctyMenu';L.forEach(a=>p.appendChild(a));top.appendChild(b);document.body.appendChild(p);b.onclick=e=>{e.stopPropagation();p.classList.toggle('on')};document.addEventListener('click',e=>{if(!p.contains(e.target))p.classList.remove('on')})}catch(e){console.warn('ctyMenu',e)}})();
const __CL={"btn": "Imagen del resultado", "right": "aciertos", "streak": "racha", "ans": "Respuesta", "scan": "Escanea y juega", "save": "Mantén pulsado para guardar, o descárgala y compártela", "dl": "⬇ Descargar", "share": "📤 Compartir", "close": "Cerrar", "played": "Jugadas", "win": "Aciertos", "cur": "Racha", "of": "rondas", "guess": "Puntos", "endless": "Aciertos", "duel": "Mejor racha"},__MAPNAME="Globo Civ";
document.addEventListener('click',e=>{if(e.target.closest('.gcard'))gameCard()});
function gameCard(){const r=window.__res;if(!r)return;const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1d2937');bg.addColorStop(1,'#0b1118');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(217,178,95,.85)';g.lineWidth=4;g.strokeRect(30,30,W-60,H-60);g.strokeStyle='rgba(217,178,95,.3)';g.lineWidth=2;g.strokeRect(44,44,W-88,H-88);
 const F='"Noto Serif SC","Songti SC","Noto Serif JP",Georgia,serif',S='"PingFang SC","Hiragino Sans","Microsoft YaHei",sans-serif';
 const h3=document.querySelector('#game h3')||document.querySelector('#gend .card h3');const gt=r.t||(h3?(h3.childNodes[0].textContent||'').split(' · ')[0].trim():'');
 g.textAlign='center';g.fillStyle='#cdbf9f';g.font=`34px ${S}`;g.fillText(__MAPNAME,W/2,140);
 g.fillStyle='#fff';g.font=`bold 52px ${F}`;g.fillText(gt+(r.k==='daily'?' #'+r.no:''),W/2,220);
 let big='',sub='';if(r.k==='daily'){big=(r.win?r.n:'X')+'/6';sub=''}else if(r.k==='guess'){big=r.score+'/25';sub=__CL.guess}else if(r.k==='endless'){big=String(r.right);sub=__CL.endless+' · '+r.round+' '+__CL.of}else if(r.k==='sc'){big=r.score+'/'+r.max;sub=r.sub||__CL.guess}else if(r.k==='blitz'){big=String(r.score);sub=r.sub}else{big=String(r.streak);sub=__CL.duel}
 g.fillStyle='#ffd86b';g.font=`bold 230px ${F}`;g.fillText(big,W/2,500);g.fillStyle='#e9e2cf';g.font=`44px ${S}`;g.fillText(sub,W/2,580);
 let y=650;if(r.k==='daily'&&r.sq){const col={'🟩':'#3fb950','🟨':'#e3b341','🟧':'#f0883e','🟥':'#da3633'};const n=r.sq.length,s=90,gap=18,x0=W/2-(n*s+(n-1)*gap)/2;
  r.sq.forEach((q,i)=>{g.fillStyle=col[q]||'#555';g.beginPath();g.roundRect?g.roundRect(x0+i*(s+gap),y,s,s,14):g.rect(x0+i*(s+gap),y,s,s);g.fill()});y+=150;
  if(r.S){const st=[[r.S.played,__CL.played],[(r.S.played?Math.round(r.S.wins/r.S.played*100):0)+'%',__CL.win],[r.S.cur,__CL.cur]];st.forEach((a,i)=>{const x=W/2+(i-1)*260;g.fillStyle='#fff';g.font=`bold 64px ${F}`;g.fillText(String(a[0]),x,y+60);g.fillStyle='#9aa3a8';g.font=`30px ${S}`;g.fillText(a[1],x,y+105)});y+=160}}
 const url=location.origin+location.pathname+(r.k==='sc'?'':'#game='+(r.k==='endless'?'guess':r.k));
 if(typeof drawQR==='function')try{const q=document.createElement('canvas');q.width=q.height=260;drawQR(q,url,260,14);g.fillStyle='#fff';g.fillRect(W/2-150,960,300,300);g.drawImage(q,W/2-130,980,260,260)}catch(e){}
 g.fillStyle='#cdbf9f';g.font=`30px ${S}`;if(typeof drawQR==='function')g.fillText(__CL.scan+' · '+location.host+location.pathname,W/2,1300);else{g.font=`bold 40px ${S}`;g.fillText('👉 '+location.host+location.pathname,W/2,1150)}
 const im=c.toDataURL('image/png');let ov=document.getElementById('gcOv');if(!ov){ov=document.createElement('div');ov.id='gcOv';ov.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px';document.body.appendChild(ov)}
 ov.innerHTML=`<div style="color:#cdbf9f;font-size:13px">${__CL.save}</div><img src="${im}" alt="" style="max-height:72vh;max-width:92vw;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.6)"><div style="display:flex;gap:8px"><a id="gcDl" href="${im}" download="result.png" style="background:#d9b25f;color:#1a1408;padding:8px 14px;border-radius:10px;text-decoration:none;font-weight:700">${__CL.dl}</a><button id="gcSh" style="display:none;background:rgba(217,178,95,.2);color:#ffe7a3;border:1px solid rgba(217,178,95,.6);border-radius:10px;padding:8px 14px">${__CL.share}</button><button id="gcX" style="background:none;color:#ccc;border:1px solid #555;border-radius:10px;padding:8px 14px">${__CL.close}</button></div>`;
 ov.style.display='flex';document.getElementById('gcX').onclick=()=>ov.style.display='none';ov.onclick=e=>{if(e.target===ov)ov.style.display='none'};
 c.toBlob(b=>{try{const f=new File([b],'result.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){const sb=document.getElementById('gcSh');sb.style.display='';sb.onclick=()=>navigator.share({files:[f],text:url}).catch(()=>{})}}catch(e){}});
 try{T('生成成绩图',{游戏:r.k})}catch(e){}}
const __BL={"title": "Insignias", "streak": "Racha diaria", "days": "días", "got": "Conseguidas", "locked": "Bloqueada", "new": "Nueva insignia", "close": "Cerrar", "note": "Las insignias se guardan en este navegador y valen para todos los mapas. Completar el reto diario en cualquier mapa cuenta como visita del día.", "b": [["first", "🌱", "Primera visita", "Completa tu primer reto diario"], ["s3", "🔥", "Tres seguidos", "Racha de 3 días"], ["s7", "🔥", "Una semana", "Racha de 7 días"], ["s30", "🏆", "Un mes entero", "Racha de 30 días"], ["ace", "🎯", "A la primera", "Acierta un reto diario al primer intento"], ["w10", "⭐", "Diez aciertos", "Acierta 10 retos diarios"], ["w50", "🌟", "Cincuenta aciertos", "Acierta 50 retos diarios"], ["all", "🌍", "Todos los mapas", "Completa el reto diario en los 170 mapas"], ["map3", "🗺", "Explorador", "Juega en 3 mapas distintos"], ["g20", "🧠", "Crack de la geografía", "20+ puntos en una partida de adivinar"], ["g25", "💯", "Pleno", "25/25 en una partida de adivinar"], ["e20", "🚀", "Imparable", "20 aciertos en modo infinito"], ["d10", "⚔", "Racha de diez", "Gana 10 duelos seguidos"], ["d25", "🛡", "Campeón", "Gana 25 duelos seguidos"], ["q9", "🌐", "Buen ojo", "9+ en el quiz del globo"], ["f80", "📍", "Puntería", "80+ en encuentra el país del globo"], ["b25", "⏱", "Manos rápidas", "25 aciertos en la contrarreloj de 60 s"]]},__MAPID="w",__DLYU="/map/daily/es/",__DLYT="🗓 Reto diario · los 170 mapas";
const __BK='civ_badges';
function __bdgLoad(){try{return JSON.parse(localStorage.getItem(__BK))||{}}catch(e){return{}}}
function __bdgSave(o){try{localStorage.setItem(__BK,JSON.stringify(o))}catch(e){}}
function __today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function __streak(o){const ds=new Set(o.days||[]);let n=0;const d=new Date();if(!ds.has(__today()))d.setDate(d.getDate()-1);
 for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!ds.has(k))break;n++;d.setDate(d.getDate()-1)}return n}
function __bdgEval(o){const e=o.e||{};const st=__streak(o);const best=Math.max(st,o.bestStreak||0);o.bestStreak=best;const dm=new Set(Object.keys(o.dm||{}));
 return {first:(o.dn||0)>=1,s3:best>=3,s7:best>=7,s30:best>=30,ace:!!e.ace,w10:(o.dw||0)>=10,w50:(o.dw||0)>=50,all:['cn','us','es','jp','fr','kr','de','uk','eu','it','nl','pl','be','se','ie','at','dk','cz','ro','fi','hu','sk','bg','hr','el','lt','lv','ee','si','pt','ch','tr','rs','mk','al','no','by','ua','ru','me','md','ba','is','mx','ca','gt','hn','sv','ni','cr','pa','bz','do','ht','jm','tt','bb','lc','vc','gd','ag','kn','dm','br','ar','co','pe','ve','cl','ec','bo','py','uy','gy','sr','au','nz','pg','fj','sb','vu','ws','mn','kz','uz','kg','ge','az','tm','tj','am','in','pk','bd','lk','np','bt','af','id','ph','vn','th','mm','my','kh','la','tl','bn','ir','iq','sa','ae','jo','lb','om','kw','qa','bh','dz','ao','bj','bw','bf','bi','cv','cm','cf','td','cd','cg','ci','dj','eg','gq','sz','et','ga','gm','gh','gn','gw','ke','ls','lr','ly','mg','mw','ml','mr','mu','ma','mz','na','ne','ng','rw','sn','sl','so','za','sd','tz','tg','tn','ug','zm','zw','km','cu','w'].every(m=>dm.has(m)),
  map3:Object.keys(o.pm||{}).length>=3,g20:(e.g||0)>=20,g25:(e.g||0)>=25,e20:(e.e||0)>=20,d10:(e.d||0)>=10,d25:(e.d||0)>=25,q9:(e.q||0)>=9,f80:(e.f||0)>=80,b25:(e.b||0)>=25}}
function __bdgLabel(){const o=__bdgLoad();const ok=__bdgEval(o);const n=Object.values(ok).filter(Boolean).length;return `🏅 ${__BL.title} ${n}/${__BL.b.length} · 🔥 ${__streak(o)} ${__BL.days}`}
function __rec(r){if(!r)return;const o=__bdgLoad();const before=__bdgEval(o);o.e=o.e||{};o.pm=o.pm||{};o.pm[__MAPID]=1;
 if(r.k==='daily'){o.dd=o.dd||{};const id=__MAPID+':'+r.no;if(!o.dd[id]){o.dd[id]=r.win?r.n:0;o.dn=(o.dn||0)+1;if(r.win){o.dw=(o.dw||0)+1;if(r.n===1)o.e.ace=1}
   o.days=Array.from(new Set((o.days||[]).concat([__today()]))).slice(-400);o.dm=o.dm||{};o.dm[__MAPID]=1}
  o.dt=o.dt||{};const td=__today();o.dt[td]=o.dt[td]||{};if(!o.dt[td][__MAPID])o.dt[td][__MAPID]={n:r.n,win:!!r.win,no:r.no,sq:(r.sq||[]).join('')};const ks=Object.keys(o.dt).sort();while(ks.length>60)delete o.dt[ks.shift()]}
 else if(r.k==='guess')o.e.g=Math.max(o.e.g||0,r.score||0);else if(r.k==='endless')o.e.e=Math.max(o.e.e||0,r.right||0);else if(r.k==='duel')o.e.d=Math.max(o.e.d||0,r.streak||0);
 else if(r.k==='blitz')o.e.b=Math.max(o.e.b||0,r.score||0);else if(r.k==='sc'){if(r.max===10)o.e.q=Math.max(o.e.q||0,r.score||0);else o.e.f=Math.max(o.e.f||0,r.score||0)}
 const after=__bdgEval(o);__bdgSave(o);const nw=__BL.b.filter(b=>after[b[0]]&&!before[b[0]]);if(nw.length)__bdgToast(nw)}
function __bdgToast(nw){const t=document.createElement('div');t.style.cssText='position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:70;background:linear-gradient(180deg,#2a2210,#171208);border:1.5px solid #d9b25f;color:#ffe7a3;border-radius:14px;padding:10px 18px;font-size:15px;box-shadow:0 8px 30px rgba(0,0,0,.6);cursor:pointer;text-align:center';
 t.innerHTML=`<div style="font-size:12px;color:#cdbf9f">${__BL.new}</div>`+nw.map(b=>`<div><b>${b[1]} ${b[2]}</b></div>`).join('');t.onclick=()=>{t.remove();__bdgPanel()};document.body.appendChild(t);setTimeout(()=>t.remove(),5000)}
function __bdgPanel(){const o=__bdgLoad();const ok=__bdgEval(o);let ov=document.getElementById('bdgOv');if(!ov){ov=document.createElement('div');ov.id='bdgOv';ov.style.cssText='position:fixed;inset:0;z-index:65;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:12px';document.body.appendChild(ov)}
 const n=Object.values(ok).filter(Boolean).length;
 ov.innerHTML=`<div style="width:min(560px,96vw);max-height:90vh;overflow:auto;background:linear-gradient(180deg,#1d2430,#121821);border:1.5px solid rgba(217,178,95,.7);border-radius:16px;padding:16px;color:#f3ead6">
 <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:19px;color:#ffd86b">🏅 ${__BL.title} · ${n}/${__BL.b.length}</b><button id="bdgX" style="background:none;border:0;color:#aaa;font-size:22px;cursor:pointer">×</button></div>
 <div style="display:flex;gap:10px;margin:10px 0"><div style="flex:1;background:rgba(255,255,255,.05);border-radius:10px;padding:8px;text-align:center"><div style="font-size:26px;color:#ffd86b;font-weight:700">🔥 ${__streak(o)}</div><div style="font-size:12px;color:#9aa3a8">${__BL.streak} (${__BL.days})</div></div><div style="flex:1;background:rgba(255,255,255,.05);border-radius:10px;padding:8px;text-align:center"><div style="font-size:26px;color:#ffd86b;font-weight:700">${o.dw||0}/${o.dn||0}</div><div style="font-size:12px;color:#9aa3a8">✓ / 📅</div></div></div>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${__BL.b.map(b=>`<div style="border:1px solid ${ok[b[0]]?'rgba(217,178,95,.7)':'rgba(255,255,255,.1)'};border-radius:10px;padding:8px;${ok[b[0]]?'background:rgba(217,178,95,.12)':'opacity:.45;filter:grayscale(1)'}"><div style="font-size:26px">${b[1]}</div><b style="font-size:14px">${b[2]}</b><div style="font-size:11.5px;color:#9aa3a8">${b[3]}</div></div>`).join('')}</div>
 <div style="font-size:11.5px;color:#8b96a0;margin-top:10px">${__BL.note}</div></div>`;
 ov.style.display='flex';document.getElementById('bdgX').onclick=()=>ov.style.display='none';ov.onclick=e=>{if(e.target===ov)ov.style.display='none'}}
document.addEventListener('click',e=>{if(e.target.closest('.gbadge')){e.stopPropagation();__bdgPanel()}},true);
(function(){let v;Object.defineProperty(window,'__res',{configurable:true,get(){return v},set(x){v=x;try{__rec(x)}catch(e){}}})})();
const __EM={"btn": "</> Insertar en una web", "title": "Insertar este mapa", "desc": "Pega este código en tu web, blog o editor de artículos (modo HTML) para mostrar el mapa interactivo.", "size": "Tamaño", "s1": "Panorámico (100% × 600)", "s2": "Cuadrado (600 × 600)", "s3": "Vertical (375 × 667)", "view": "Abrir la vista actual (lugar / capa / juego)", "copy": "Copiar código", "copied": "Copiado ✓", "preview": "Ver cómo queda ↗", "note": "Uso libre: mantén el crédito de BruceTools dentro del mapa.", "open": "Abrir el mapa completo en BruceTools ↗", "close": "Cerrar"};
(function(){const E=__EM,emb=/[?&]embed=1/.test(location.search+' '+((performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).name||''))||(function(){try{return window.top!==window.self}catch(e){return true}})();
const st=document.createElement('style');st.textContent=`#embBox{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:14px}
#embBox .eb{background:#151b23;border:1px solid rgba(217,178,95,.6);border-radius:14px;max-width:560px;width:100%;padding:16px 18px;color:#e9e2cf;font-size:13px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#embBox h3{margin:0 0 6px;font-size:17px;color:#ffe7a3;display:flex;justify-content:space-between;align-items:center}#embBox h3 button{background:none;border:0;color:#e9e2cf;font-size:22px;cursor:pointer}
#embBox p{margin:4px 0 10px;opacity:.85;line-height:1.5}#embBox .sz{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px}#embBox .sz button{flex:1;min-width:120px;padding:6px;border-radius:8px;border:1px solid rgba(217,178,95,.5);background:transparent;color:#e9e2cf;cursor:pointer;font:inherit}
#embBox .sz button.on{background:#d9b25f;color:#1a1408;font-weight:700}#embBox textarea{width:100%;box-sizing:border-box;height:92px;background:#0d1117;color:#bfe9ff;border:1px solid #333c47;border-radius:8px;padding:8px;font:12px/1.4 ui-monospace,Consolas,monospace;resize:vertical}
#embBox .ac{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}#embBox .ac button,#embBox .ac a{padding:8px 14px;border-radius:9px;border:1px solid rgba(217,178,95,.7);background:linear-gradient(180deg,#e7c46f,#b98f3a);color:#1a1408;font-weight:700;cursor:pointer;text-decoration:none;font:inherit;font-weight:700}
#embBox .ac a{background:transparent;color:#ffe7a3}#embBox label{display:flex;gap:6px;align-items:center;cursor:pointer}#embBox small{display:block;margin-top:8px;opacity:.6}
#embCredit{position:fixed;left:8px;bottom:8px;z-index:40;background:rgba(20,26,34,.92);border:1px solid rgba(217,178,95,.6);border-radius:12px;padding:4px 10px;font-size:12px;color:#ffe7a3;text-decoration:none}
body.emb #langSw,body.emb #ctySw,body.emb #globeSw,body.emb a.sw{display:none!important}body.emb #src{display:none!important}`;document.head.appendChild(st);
const base=()=>location.origin+location.pathname;let W='100%',H=600;
function code(){const v=document.getElementById('embView'),h=v&&v.checked?location.hash:'';const t=(document.title||'').split(' | ')[0].replace(/"/g,'&quot;');
 return `<iframe src="${base()}?embed=1${h}" width="${W}" height="${H}" style="border:0;border-radius:12px;max-width:100%" loading="lazy" allowfullscreen title="${t}"></iframe>`}
function upd(){const ta=document.getElementById('embCode');if(ta)ta.value=code();const p=document.getElementById('embPv');if(p)p.href=`${base()}?embed=1${document.getElementById('embView').checked?location.hash:''}`}
function open(){let b=document.getElementById('embBox');if(!b){b=document.createElement('div');b.id='embBox';
 b.innerHTML=`<div class="eb"><h3>${E.title}<button id="embX" aria-label="${E.close}">×</button></h3><p>${E.desc}</p><div>${E.size}</div><div class="sz"><button data-w="100%" data-h="600" class="on">${E.s1}</button><button data-w="600" data-h="600">${E.s2}</button><button data-w="375" data-h="667">${E.s3}</button></div>
 <label><input type="checkbox" id="embView" checked> ${E.view}</label><textarea id="embCode" readonly></textarea><div class="ac"><button id="embCopy">${E.copy}</button><a id="embPv" target="_blank" rel="noopener">${E.preview}</a></div><small>${E.note}</small></div>`;
 document.body.appendChild(b);b.addEventListener('click',e=>{if(e.target===b||e.target.id==='embX')b.style.display='none';const z=e.target.closest('.sz button');if(z){b.querySelectorAll('.sz button').forEach(x=>x.classList.toggle('on',x===z));W=z.dataset.w;H=+z.dataset.h;upd()}
  if(e.target.id==='embCopy'){const ta=document.getElementById('embCode');ta.select();const done=()=>{e.target.textContent=E.copied;setTimeout(()=>e.target.textContent=E.copy,1600)};
   if(navigator.clipboard)navigator.clipboard.writeText(ta.value).then(done,()=>{document.execCommand('copy');done()});else{document.execCommand('copy');done()}
   try{window.LA&&LA.track&&LA.track('embed_copy')}catch(_){}}});
 document.getElementById('embView').addEventListener('change',upd)}
 const sb=document.getElementById('shareBox');if(sb)sb.style.display='none';b.style.display='flex';upd()}
document.addEventListener('click',e=>{if(e.target.closest('#shEmbed,#embBtn'))open()});
const sbtn=document.getElementById('shEmbed');if(sbtn)sbtn.textContent=E.btn;
const tb=document.getElementById('embBtn');if(tb)tb.title=E.btn;
if(emb){document.body.classList.add('emb');['cnciv','usciv','esciv','jpciv','frciv'].forEach(k=>{try{localStorage.setItem(k+'_tour','1')}catch(e){}});
 const a=document.createElement('a');a.id='embCredit';a.target='_blank';a.rel='noopener';a.textContent='🗺 BruceTools · '+E.open;
 const fix=()=>{a.href=base()+location.hash};fix();window.addEventListener('hashchange',fix);a.addEventListener('mouseenter',fix);document.body.appendChild(a)}
})();

;(()=>{try{const L=document.getElementById('lens');if(!L||L.querySelector('.lgs'))return;const GR={"eco":"gdp pc ppp gr inf exp bal fdi res manf cereal","pop":"pop dens urb old fert netm unemp flp","hea":"life mort doc hex ovw edx ter","sci":"rd pat art net elec renew co2t co2 pm fst","soc":"hap gpi hom hdi cpi efr gini wva wpv mil","geo":"hist gdpT cities"},NM=["Economía","Población","Bienestar","Tecnología","Sociedad","Explorar"],IC=["💰","👥","🩺","🔬","⚖","🏺"],WD=true;
const st=document.createElement('style');st.textContent="#lens .lgs{display:flex;gap:4px;flex:none;align-items:center}\n#lens .lg{display:flex;align-items:center;gap:5px;padding:7px 10px;border-radius:18px;font-size:12.5px;white-space:nowrap;cursor:pointer;color:#cfc4a8;border:1px solid transparent;user-select:none;-webkit-tap-highlight-color:transparent}\n#lens .lg i{font-style:normal;font-size:14px}#lens .lg:hover,#lens .lg:focus-visible{border-color:rgba(217,178,95,.5);outline:0}\n#lens .lg.cur{background:rgba(217,178,95,.16);color:#ffe7a8;border-color:rgba(227,184,90,.75)}#lens .lg.has:not(.cur){color:#ffd86b}#lens .lg.has i{filter:drop-shadow(0 0 4px rgba(255,216,107,.9))}\n#lens .lgd{width:1px;align-self:stretch;margin:5px 4px;background:rgba(217,178,95,.45);flex:none}#lens .gh,#lens .lsep{display:none!important}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1500px),(min-width:1001px) and (max-width:1500px){#lens{gap:2px}#lens button{padding:3px 8px 3px 3px;gap:4px;font-size:12px}#lens button .md{width:23px;height:23px;font-size:12px}#lens .lg{padding:6px 8px;font-size:12px}#lens .lg i{display:none}}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1500px),(min-width:1001px) and (max-width:1500px){#lens button{padding-right:3px!important}#lens .lg{padding:6px 5px!important}}@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#lens{flex-wrap:wrap;justify-content:center;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important;left:8px!important;right:8px!important;max-width:none!important;transform:none!important;padding:5px!important;gap:5px!important}\n#lens .lgs{order:9;width:100%;justify-content:space-between;gap:1px}#lens .lgd{display:none}#lens .lg{flex:1 1 0;min-width:0;flex-direction:column;gap:1px;padding:4px 1px;border-radius:10px;font-size:10.5px;overflow:hidden}#lens .lg i{font-size:17px;line-height:1.2}#lens .lg span{max-width:100%;overflow:hidden;text-overflow:ellipsis}\n#lens:not(.open) button{display:none!important}#lens.open{z-index:31;box-shadow:0 -12px 40px rgba(0,0,0,.65)}#lens.open button{flex:1 1 30%;justify-content:flex-start;min-height:40px;border-color:rgba(217,178,95,.28)!important;font-size:13px}\n#lens:not(.open) .lg.cur:not(.has){background:none;border-color:transparent;color:#cfc4a8}}";document.head.appendChild(st);const mob=()=>(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth));
const key=b=>b.id&&b.id!=='wdBtn'&&b.id!=='hsrBtn'?b.id:b.dataset.l||b.id,TOG=new Set(['wd','hsr']);
const map={};for(const g in GR)GR[g].split(' ').forEach(k=>map[k]=g);
const box=document.createElement('div');box.className='lgs';const sep=document.createElement('div');sep.className='lgd';let cur='',lastOn='',busy=false;
const grp=b=>{const k=key(b);if(k==='terrain')return'*';let g=map[k]||(WD?'geo':'tool');if(!WD&&(k==='tech'||k==='cult')&&!L.__sci)g='eco';return g};
const btns=()=>[...L.children].filter(e=>e.tagName==='BUTTON');
function build(){busy=true;const B=btns();const tb=B.find(b=>key(b)==='tech');L.__sci=!!tb&&/🔬/.test(tb.textContent);B.forEach(b=>b.classList.remove('gh'));const wasOpen=L.classList.contains('open');L.classList.add('open');
 const vis=B.filter(b=>getComputedStyle(b).display!=='none');if(!wasOpen)L.classList.remove('open');const n={};vis.forEach(b=>{const g=grp(b);n[g]=(n[g]||0)+1});
 const small={};if(!WD)['pop','life','sci'].forEach(g=>{if(n[g]&&n[g]<2){small[g]=1;n.eco=(n.eco||0)+n[g];delete n[g]}});
 B.forEach(b=>{const g=grp(b);b.dataset.g=small[g]?'eco':g});const ks=Object.keys(GR).filter(g=>n[g]);if(!ks.includes(cur))cur=ks[0];
 box.innerHTML=ks.map(g=>{const i=Object.keys(GR).indexOf(g);return`<div class="lg" role="button" tabindex="0" data-g="${g}"><i>${IC[i]}</i><span>${NM[i]}</span></div>`}).join('');
 const t=B.find(b=>key(b)==='terrain');if(box.parentNode!==L||(t&&t.nextSibling!==box)){if(t){L.prepend(t);t.after(box)}else L.prepend(box);box.after(sep)}fit();show();setTimeout(()=>busy=false,0)}
// 电脑上整条宽度按最宽的一类固定，切换大类时按钮不在鼠标下挪位
function fit(){L.style.minWidth='';if(mob())return;let m=0;const c=cur;box.querySelectorAll('.lg').forEach(e=>{cur=e.dataset.g;btns().forEach(b=>b.classList.toggle('gh',b.dataset.g!=='*'&&b.dataset.g!==cur));m=Math.max(m,L.offsetWidth)});cur=c;L.style.minWidth=m+'px'}
function show(){btns().forEach(b=>b.classList.toggle('gh',b.dataset.g!=='*'&&b.dataset.g!==cur));mark()}
function mark(){const on=new Set(btns().filter(b=>b.classList.contains('on')&&b.dataset.g!=='*').map(b=>b.dataset.g));box.querySelectorAll('.lg').forEach(e=>{e.classList.toggle('cur',e.dataset.g===cur);e.classList.toggle('has',on.has(e.dataset.g));e.setAttribute('aria-expanded',e.dataset.g===cur&&(!mob()||L.classList.contains('open')))})}
const close=()=>{if(L.classList.contains('open')){L.classList.remove('open');mark()}};
function pick(e){const g=e.target.closest('.lg');if(!g)return;e.stopPropagation();e.preventDefault();const same=g.dataset.g===cur;cur=g.dataset.g;if(mob())L.classList.toggle('open',!(same&&L.classList.contains('open')));else L.scrollLeft=0;show();try{T("图层分类",{g:cur})}catch(x){}}
box.addEventListener('click',pick);box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')pick(e)});
L.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(close,0)});document.addEventListener('pointerdown',e=>{if(!L.contains(e.target))close()},true);addEventListener('resize',()=>{if(!mob())close();busy=true;fit();show();setTimeout(()=>busy=false,0)});
function follow(){const b=btns().find(b=>b.classList.contains('on')&&b.dataset.l&&!TOG.has(b.dataset.l)&&b.dataset.l!=='terrain');const k=b?b.dataset.l:'';if(k!==lastOn){lastOn=k;if(b&&b.dataset.g!==cur){cur=b.dataset.g;show();return}}mark()}
const SH={"hdi": "IDH", "wva": "Voz ciudadana", "hom": "Homicidios", "wpv": "Estabilidad", "art": "Artículos"};btns().forEach(b=>{const t=SH[b.dataset.l],n=b.lastChild;if(t&&n&&n.nodeType===3){b.title=n.data;n.data=t}});build();new MutationObserver(m=>{if(busy)return;if(m.some(x=>x.type==='childList'&&x.target===L&&[...x.addedNodes].some(n=>n.tagName==='BUTTON')))build();if(m.some(x=>x.type==='attributes'&&x.target.tagName==='BUTTON'))follow()}).observe(L,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
setTimeout(()=>{build();follow()},1300);
}catch(e){console.warn('lensgrp',e)}})();

;(()=>{try{const S={"btn":"Dispersión: ¿se relacionan dos indicadores?","leg":"Comparar con otro indicador","h":"¿Se relacionan dos indicadores?","x":"Horizontal","y":"Vertical","swap":"Intercambiar ejes","all":"Todos","mark":"Buscar un país…","img":"Guardar imagen","close":"Cerrar","go":"Ver en el globo","up":"A mayor <b>{x}</b>, suele haber mayor <b>{y}</b>","dn":"A mayor <b>{x}</b>, suele haber menor <b>{y}</b>","no":"Sin relación clara entre <b>{x}</b> y <b>{y}</b>","s3":"relación fuerte","s2":"relación bastante fuerte","s1":"relación débil","r":"correlación {r}, {n} países y regiones","hi":"Muy por encima de la tendencia: ","lo":"Muy por debajo: ","foot":"Tamaño = población · último año disponible de cada país · relación no implica causa","log":"cada paso multiplica","zero":"{k} con valor 0 no se muestran","sep":", ","col":": ","none":"Muy pocos países tienen ambos datos","low":{"gpi":"menos = más pacífico","gini":"menos = más igualdad","cpi":"más = menos corrupción"},"few":"Prueba","pre":[["¿Más ricos, más longevos?","pc","life"],["¿Más ricos, más felices?","pc","hap"],["¿Más ricos, menos hijos?","pc","fert"],["¿Más ricos, más CO₂?","pc","co2"],["I+D y patentes","rd","pat"]]},GR={"eco":["gdp","pc","ppp","gr","inf","exp","bal","fdi","res","manf","cereal"],"pop":["pop","dens","urb","old","fert","netm","unemp","flp"],"hea":["life","mort","doc","hex","ovw","edx","ter"],"sci":["rd","pat","art","net","elec","renew","co2t","co2","pm","fst"],"soc":["hap","gpi","hom","hdi","cpi","efr","gini","wva","wpv","mil"]},GN=["Economía","Población","Bienestar","Tecnología","Sociedad","Explorar"],FX=7.1875,ZH=document.documentElement.lang.slice(0,2)==='zh';
const LOG=new Set('gdp pc pop dens ppp exp co2t co2 mil elec manf pat cereal hom res art mort pm'.split(' '));const BASE='#c98500',HI='#3987e5',INK='#e9e2cf',DIM='#9aa3a8';const FT='"PingFang SC","Microsoft YaHei",system-ui,sans-serif';
// 有正有负、差距又大的用双向对数轴：零附近均匀，越往两头越压缩
const SYM={inf:2,bal:1e9,fdi:1e9,netm:1e4};const keys=[].concat(...Object.values(GR)).filter(k=>LENS[k]&&LENS[k].k&&LENS[k].fmt);let X='pc',Y='life',HL='',CO='',open_=false,hov=-1,pin=-1,P=[],ST=null,box=null;
const fillT=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]);const nt=k=>LENS[k].t;
// 时间轴拖到过去时 c[k] 是当年的数，这里一律用最近年份的现值
const val=(c,l)=>{const k=LENS[l].k;return c.__o&&k in c.__o?c.__o[k]:c[k]};
const MON=new Set('gdp pc exp mil manf res fdi bal'.split(' ')),fac=l=>ZH&&MON.has(l)?FX:1,tr=(l,v)=>LOG.has(l)?Math.log10(v):SYM[l]?Math.asinh(v/SYM[l]):v;
// 刻度只写数字，单位写在轴名里；金额、人口这类带“亿、万”的照原样
const BARE=new Set('doc fert dens rd hap cpi efr hom co2 elec life pm'.split(' ')),NUM=/[+-]?\d[\d.,]*/;const unit=l=>BARE.has(l)?LENS[l].fmt(5).replace(NUM,'').replace(/\s+/g,' ').trim():'';
const tick=(l,v)=>{let s=LENS[l].fmt(v);if(BARE.has(l))s=s.match(NUM)[0];if(l==='gpi'||l==='hdi')s=s.replace(/0+$/,'');return s.replace(/\.0{0,2}(?!\d)/,'').replace(/^\+0(?![.\d])/,'0')};
function calc(){P=[];let zero=0;for(const c of C){if(!(c.n>0))continue;const a=val(c,X),b=val(c,Y);if(a==null||b==null)continue;if(LOG.has(X)&&a<=0||LOG.has(Y)&&b<=0){zero++;continue}P.push({c,a,b,x:tr(X,a),y:tr(Y,b)})}
 const n=P.length,mx=P.reduce((s,p)=>s+p.x,0)/n,my=P.reduce((s,p)=>s+p.y,0)/n;let xx=0,yy=0,xy=0;for(const p of P){xx+=(p.x-mx)**2;yy+=(p.y-my)**2;xy+=(p.x-mx)*(p.y-my)}const r=xy/Math.sqrt(xx*yy),k=xy/xx;ST={n,r:isFinite(r)?r:0,k,b:my-k*mx,zero,up:[],dn:[]};
 for(const p of P)p.d=p.y-(ST.k*p.x+ST.b);if(Math.abs(ST.r)>=.3&&n>=20){const sd=Math.sqrt(P.reduce((s,p)=>s+p.d*p.d,0)/n);const q=P.filter(p=>p.c.pop>=1e6).sort((a,b)=>b.d-a.d);ST.up=q.filter(p=>p.d>sd).slice(0,4);ST.dn=q.filter(p=>p.d<-sd).slice(-4).reverse()}
 P.sort((a,b)=>(b.c.pop||0)-(a.c.pop||0))}
function range(l,vs){let a=Math.min(...vs),b=Math.max(...vs);const d=(b-a||1)*.05;return[a-d,b+d]}
function ticks(l,[a,b],max,e1){if(SYM[l]){const f=fac(l),o=[],gap=(b-a)/max*.8;if(a<=0&&b>=0)o.push([0,l==='inf'?'0%':'0']);for(const g of[1,-1]){let last=0;for(let i=l==='inf'?0:l==='netm'?4:9;i<15;i++)for(const m of l==='inf'?[1,2,5]:[1]){const v=g*m*10**i/f,t=tr(l,v);if(t<a||t>b||Math.abs(t-last)<gap)continue;last=t;o.push([t,tick(l,v)])}}return o.sort((x,y)=>x[0]-y[0])}const f=fac(l),o=[];if(LOG.has(l)){const lf=Math.log10(f),A=a+lf,B=b+lf;let st=B-A<1.6?[1,2,5]:B-A<3?[1,3]:[1],e=B-A>max+1&&!e1?2:1;if(st.length*(B-A)>max+1&&B-A>=2.2)st=[1];for(let i=Math.floor(A);i<=B;i++){if(e>1&&i%2)continue;for(const m of st){const t=i+Math.log10(m);if(t>=A&&t<=B)o.push([t-lf,10**t/f])}}}
 else{const raw=(b-a)/max,p=10**Math.floor(Math.log10(raw)),S1=[.5,1,2,5,10].map(m=>m*p),cnt=s=>Math.floor(b/s)-Math.ceil(a/s)+1;let s=S1.find(m=>m>=raw);if(cnt(s)<3)s=S1[S1.indexOf(s)-1];for(let t=Math.ceil(a/s)*s;t<=b+1e-9;t+=s)o.push([t,+t.toPrecision(10)])}
 const seen=new Set,z=o.map(([t,v])=>[t,tick(l,v)]).filter(z=>!(LOG.has(l)&&/^0(?![.\d])/.test(z[1]))&&!seen.has(z[1])&&seen.add(z[1]));return z.length<2&&!e1?ticks(l,[a,b],max,1):z}
const rad=(c,k)=>(4+Math.sqrt((c.pop||0)/1.5e9)*20)*k;
// 同一个画法给页面和存图用：k = 字号倍数，nl = 最多写几个国名
function plot(g,x0,y0,w,h,k,nl){const fs=12*k,B={};g.save();g.translate(x0,y0);g.font=`${fs}px ${FT}`;g.textBaseline='middle';
 const rx=range(X,P.map(p=>p.x)),ry=range(Y,P.map(p=>p.y)),ty=ticks(Y,ry,Math.max(4,Math.min(7,h/(70*k)))),tx=ticks(X,rx,Math.max(3,Math.min(7,w/(105*k))));
 const L=Math.max(...ty.map(t=>g.measureText(t[1]).width),20)+12*k,T=26*k,R=16*k,D=44*k,pw=w-L-R,ph=h-T-D,px=v=>L+(v-rx[0])/(rx[1]-rx[0])*pw,py=v=>T+ph-(v-ry[0])/(ry[1]-ry[0])*ph;
 g.lineWidth=k;g.strokeStyle='rgba(233,226,207,.09)';g.fillStyle=DIM;g.textAlign='right';for(const[t,s]of ty){const y=py(t);g.beginPath();g.moveTo(L,y);g.lineTo(L+pw,y);g.stroke();g.fillText(s,L-7*k,y)}
 g.textAlign='center';let last=-1e9;for(const[t,s]of tx){const x=px(t),m=g.measureText(s).width/2;g.beginPath();g.moveTo(x,T);g.lineTo(x,T+ph);g.stroke();const xx=Math.min(x,w-m);if(xx-m>last+8*k){g.fillText(s,xx,T+ph+13*k);last=xx+m}}
 g.strokeStyle='rgba(233,226,207,.28)';g.beginPath();g.moveTo(L,T);g.lineTo(L,T+ph);g.lineTo(L+pw,T+ph);g.stroke();
 const ax=l=>{const z=[unit(l),S.low[l]].filter(Boolean).join(S.sep);return nt(l)+(z?` (${z})`:'')};const fitF=(s,m)=>{let f=13*k;do{g.font=`600 ${f}px ${FT}`;f-=.5*k}while(g.measureText(s).width>m&&f>8*k)};g.fillStyle=INK;g.textAlign='left';fitF('↑ '+ax(Y),w);g.fillText('↑ '+ax(Y),0,9*k);g.textAlign='right';fitF(ax(X)+' →',w);g.fillText(ax(X)+' →',L+pw,h-9*k);
 g.save();g.beginPath();g.rect(L,T,pw,ph);g.clip();if(Math.abs(ST.r)>=.3){g.setLineDash([7*k,6*k]);g.lineWidth=2*k;g.strokeStyle='rgba(233,226,207,.45)';g.beginPath();g.moveTo(px(rx[0]),py(ST.k*rx[0]+ST.b));g.lineTo(px(rx[1]),py(ST.k*rx[1]+ST.b));g.stroke();g.setLineDash([])}g.restore();
 const ks=Math.min(k,k*Math.min(1,pw/(620*k)+.25));for(const p of P){p.sx=px(p.x);p.sy=py(p.y);p.sr=Math.max(4*k,rad(p.c,ks))}
 const on=p=>CO?p.c.cont===CO:true,sp=p=>p.c.a3===HL||p.c.i===hov||p.c.i===pin;const dot=p=>{const hi=sp(p)||CO&&on(p);g.beginPath();g.arc(p.sx,p.sy,p.sr,0,7);g.globalAlpha=sp(p)?1:on(p)?.8:.2;g.fillStyle=hi?HI:CO?'#8a94a0':BASE;g.fill();g.globalAlpha=1;g.lineWidth=(sp(p)?2.5:1.2)*k;g.strokeStyle=sp(p)?'#fff':'#0e141c';g.stroke()};
 const Z=[...P.filter(p=>!on(p)&&!sp(p)),...P.filter(p=>on(p)&&!sp(p)),...P.filter(sp)];Z.forEach(dot);
 // 国名：先标选中的、中国、离趋势最远的，再按人口从大到小；放不下就不写
 const out=[...ST.up,...ST.dn],seen=new Set,ord=[...P.filter(sp),...P.filter(p=>p.c.a3==='CHN'),...(CO?[]:out),...P].filter(p=>(on(p)||sp(p))&&!seen.has(p.c.i)&&seen.add(p.c.i)),rc=[];let m=0;g.lineJoin='round';
 for(const p of ord){if(m>=nl)break;const s=sp(p);if(s&&k===1)continue;g.font=`${s?700:500} ${(s?14:12)*k}px ${FT}`;const tw=g.measureText(p.c.zh).width,th=15*k,q=p.sr+4*k;const c=[[p.sx+q,p.sy],[p.sx-q-tw,p.sy],[p.sx-tw/2,p.sy-q-th/2+2*k],[p.sx-tw/2,p.sy+q+th/2-2*k]].find(([x,y])=>x>=L+2&&x+tw<=w&&y-th/2>=T-4*k&&y+th/2<=T+ph&&!rc.some(r=>x<r[2]&&x+tw>r[0]&&y-th/2<r[3]&&y+th/2>r[1])&&(s||!P.some(o=>o!==p&&o.sr>7*k&&Math.hypot(Math.max(x,Math.min(o.sx,x+tw))-o.sx,y-o.sy)<o.sr)));
  if(!c)continue;rc.push([c[0]-2,c[1]-th/2,c[0]+tw+2,c[1]+th/2]);g.textAlign='left';g.lineWidth=3.5*k;g.strokeStyle='rgba(14,20,28,.9)';g.strokeText(p.c.zh,c[0],c[1]);g.fillStyle=s?'#fff':INK;g.fillText(p.c.zh,c[0],c[1]);m++}
 g.restore();return m}
const words=()=>{const a=Math.abs(ST.r),o={x:nt(X),y:nt(Y)};if(ST.n<10)return[S.none,''];const m=fillT(a<.3?S.no:ST.r>0?S.up:S.dn,o)+(ZH?'，':', ').repeat(a>=.3)+(a<.3?'':a>=.7?S.s3:a>=.5?S.s2:S.s1);return[m,fillT(S.r,{r:ST.r.toFixed(2),n:ST.n})]};
const outl=()=>[ST.up.length?fillT(S.hi,{y:nt(Y)})+ST.up.map(p=>p.c.zh).join(S.sep):'',ST.dn.length?S.lo+ST.dn.map(p=>p.c.zh).join(S.sep):''].filter(Boolean);
const q=s=>box.querySelector(s);
function draw_(){const d=q('.cv'),cv=q('canvas'),r=Math.min(3,devicePixelRatio||1),w=d.clientWidth,h=d.clientHeight;if(!w||!h)return;cv.width=w*r;cv.height=h*r;const g=cv.getContext('2d');g.scale(r,r);if(ST.n<10)return;plot(g,0,0,w,h,1,w<600?16:46)}
function tip(p,pinned){const t=q('.tp');if(!p){t.style.display='none';return}t.innerHTML=`<b>${p.c.zh}</b><br><i>${nt(X)}</i> ${LENS[X].fmt(p.a)}<br><i>${nt(Y)}</i> ${LENS[Y].fmt(p.b)}`+(p.c.pop&&X!=='pop'&&Y!=='pop'?`<br><i>${LENS.pop.t}</i> ${fmtPop(p.c.pop)}`:'')+(pinned?`<button>${S.go}</button>`:'');t.style.display='block';const d=q('.cv'),w=d.clientWidth,h=d.clientHeight;let x=p.sx+p.sr+10;if(x+t.offsetWidth>w)x=Math.max(0,p.sx-p.sr-10-t.offsetWidth);t.style.left=x+'px';t.style.top=Math.max(0,Math.min(h-t.offsetHeight,p.sy-t.offsetHeight/2))+'px';const b=t.querySelector('button');if(b)b.onclick=()=>{const i=p.c.i;hide();flyTo(i);openPanel(i)}}
const near=e=>{const r=q('canvas').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,m=26;for(const p of P){if(CO&&p.c.cont!==CO)continue;const d=Math.hypot(p.sx-x,p.sy-y),s=d<p.sr?d*.5:d;if(s<m){m=s;b=p}}return b};
function upd(){hov=pin=-1;calc();q('.sx').value=X;q('.sy').value=Y;q('.sm').value=P.some(p=>p.c.a3===HL)?HL:'';box.querySelectorAll('.ct button').forEach(b=>{b.classList.toggle('on',b.dataset.c===CO);b.setAttribute('aria-pressed',b.dataset.c===CO)});const[a,b]=words();q('.ins').innerHTML=a+(b?` <span class="dm">(${b})</span>`:'')+`<div class="ot">${outl().join(ZH?'；':'. ')}</div>`;
 q('.ft').textContent=S.foot+(ST.zero?' · '+fillT(S.zero,{k:ST.zero}):'');q('canvas').setAttribute('aria-label',q('.ins').textContent);tip(null);draw_();const p=P.find(p=>p.c.a3===HL);if(p){pin=p.c.i;tip(p,true)}syncHash()}
function build(){box=document.createElement('div');box.id='sct';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',S.h);const op=Object.keys(GR).map((g,i)=>`<optgroup label="${GN[i]}">${GR[g].filter(k=>keys.includes(k)).map(k=>`<option value="${k}">${nt(k)}</option>`).join('')}</optgroup>`).join('');
 const cs=[...new Set(C.filter(c=>c.n>0&&c.pc!=null).map(c=>c.cont))].filter(c=>CONT[c]).sort((a,b)=>Object.keys(CONT).indexOf(a)-Object.keys(CONT).indexOf(b)),nm=C.filter(c=>c.n>0&&(c.pc!=null||c.pop)).sort((a,b)=>a.zh.localeCompare(b.zh,document.documentElement.lang));
 box.innerHTML=`<div class="bx"><h3>${S.h}</h3><button class="x" aria-label="${S.close}">×</button><div class="rw r1"><label>${S.x}<select class="sx">${op}</select></label><button class="sw" title="${S.swap}" aria-label="${S.swap}">⇄</button><label>${S.y}<select class="sy">${op}</select></label></div>
<div class="rw ch pr"><span class="dm">${S.few}</span>${S.pre.map(p=>`<button data-p="${p[1]}~${p[2]}">${p[0]}</button>`).join('')}</div><div class="ins" aria-live="polite"></div><div class="cv"><canvas role="img"></canvas><div class="tp"></div></div>
<div class="rw ch ct"><button data-c="">${S.all}</button>${cs.map(c=>`<button data-c="${c}">${CONT[c]}</button>`).join('')}</div><div class="rw r3"><select class="sm" aria-label="${S.mark}"><option value="">${S.mark}</option>${nm.map(c=>`<option value="${c.a3}">${c.zh}</option>`).join('')}</select><button class="im">🖼 ${S.img}</button><span class="sp"></span></div><div class="dm ft"></div></div>`;document.body.appendChild(box);
 const set=(x,y)=>{if(x===y){if(x===X)x=Y;else y=X}X=x;Y=y;upd();try{window.LA&&LA.track&&LA.track('双指标散点',{xy:X+'~'+Y})}catch(e){}};q('.sx').onchange=e=>{const v=e.target.value;if(v===Y)Y=X;set(v,Y)};q('.sy').onchange=e=>{const v=e.target.value;if(v===X)X=Y;set(X,v)};q('.sw').onclick=()=>set(Y,X);q('.x').onclick=hide;box.onclick=e=>{if(e.target===box)hide()};
 q('.pr').onclick=e=>{const b=e.target.closest('button');if(b)set(...b.dataset.p.split('~'))};q('.ct').onclick=e=>{const b=e.target.closest('button');if(b){CO=b.dataset.c;upd()}};q('.sm').onchange=e=>{HL=e.target.value;upd()};q('.im').onclick=save;
 const cv=q('canvas');cv.onpointermove=e=>{if(e.pointerType==='touch'||pin>=0)return;const p=near(e),i=p?p.c.i:-1;if(i!==hov){hov=i;draw_();tip(p)}};cv.onpointerleave=()=>{if(hov>=0){hov=-1;draw_()}if(pin<0)tip(null)};cv.onclick=e=>{const p=near(e);hov=-1;pin=p&&p.c.i!==pin?p.c.i:-1;HL=pin>=0?p.c.a3:'';q('.sm').value=HL;draw_();tip(pin>=0?p:null,true);syncHash()};
 new ResizeObserver(()=>{if(open_){draw_();const p=P.find(p=>p.c.i===pin);if(p)tip(p,true)}}).observe(q('.cv'))}
function show(x,y,h,c){if(!box)build();tlStop();if(keys.includes(x))X=x;if(keys.includes(y)&&y!==X)Y=y;else if(X===Y)Y=X==='pc'?'life':'pc';HL=byA3[h]?h:'';CO=C.some(z=>z.cont===c)&&CONT[c]?c:'';open_=true;box.style.display='flex';upd();q('.x').focus({preventScroll:true})}
function hide(){open_=false;box.style.display='none';syncHash()}
const part=()=>[X,Y,HL,CO].join('~').replace(/~+$/,'');const _sh=syncHash;syncHash=function(){_sh();if(open_)history.replaceState(null,'',location.pathname+(location.hash?location.hash+'&':'#')+'xy='+encodeURIComponent(part()))};
document.addEventListener('keydown',e=>{if(!open_)return;if(e.key==='Escape'){const o=document.getElementById('sctOv');if(o&&o.style.display!=='none')o.style.display='none';else hide()}if(/^Arrow|Escape/.test(e.key))e.stopPropagation()},true);
const loadQR=()=>new Promise((ok,no)=>{if(window.qrcode)return ok();const s=document.createElement('script');s.src='/map/world/qr.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function save(){const W=1080,H=1440,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1a2432');bg.addColorStop(1,'#0b1118');g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='rgba(217,178,95,.85)';g.lineWidth=4;g.strokeRect(30,30,W-60,H-60);
 const fit=(t,x,y,w,fs,wt)=>{do{g.font=`${wt} ${fs}px ${FT}`;fs-=2}while(g.measureText(t).width>w&&fs>16);g.fillText(t,x,y)};const plain=s=>s.replace(/<[^>]+>/g,'');const[a,b]=words();g.textAlign='center';g.fillStyle='#cdbf9f';fit(__MAPNAME,W/2,88,900,28,400);g.fillStyle='#ffe7a8';fit(plain(a),W/2,146,940,42,700);g.fillStyle='#b8b09b';fit(b,W/2,188,940,26,400);
 const h0=hov,p0=pin;hov=-1;plot(g,66,216,948,890,2,24);hov=h0;pin=p0;draw_();g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#d9d3c3';outl().forEach((t,i)=>fit(t,72,1150+i*38,936,26,400));const url=location.origin+location.pathname+'#xy='+part();try{await loadQR();const z=qrcode(0,'M');z.addData(url);z.make();const n=z.getModuleCount(),m=170/(n+8);g.fillStyle='#fff';g.fillRect(72,1212,170,170);g.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(z.isDark(i,j))g.fillRect(72+(j+4)*m,1212+(i+4)*m,m+.4,m+.4)}catch(e){}
 g.fillStyle='#cdbf9f';fit(location.host+location.pathname,270,1290,740,32,700);g.fillStyle='#9aa3a8';S.foot.split(' · ').reduce((o,s)=>{const l=o[o.length-1];if(l&&o.length===1&&l.length<14)o[0]=l+' · '+s;else o.push(s);return o},[]).slice(0,3).forEach((s,i)=>fit(s,270,1328+i*28,740,21,400));
 const im=c.toDataURL('image/png');let ov=document.getElementById('sctOv');if(!ov){ov=document.createElement('div');ov.id='sctOv';ov.style.cssText='position:fixed;inset:0;z-index:61;background:rgba(0,0,0,.84);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px';document.body.appendChild(ov)}
 const bs='border-radius:10px;padding:8px 14px;font:14px sans-serif;cursor:pointer;',nm=X+'-'+Y;ov.innerHTML=`<div style="color:#cdbf9f;font-size:13px;text-align:center">${__CL.save}</div><img src="${im}" alt="${plain(a)}" style="max-height:74vh;max-width:92vw;border-radius:10px"><div style="display:flex;gap:8px"><a href="${im}" download="${nm}.png" style="${bs}background:#d9b25f;color:#1a1408;text-decoration:none;font-weight:700">${__CL.dl}</a><button class="s" style="${bs}display:none;background:rgba(217,178,95,.2);color:#ffe7a3;border:1px solid rgba(217,178,95,.6)">${__CL.share}</button><button class="c" style="${bs}background:none;color:#ccc;border:1px solid #555">${__CL.close}</button></div>`;
 ov.style.display='flex';ov.querySelector('.c').onclick=()=>ov.style.display='none';ov.onclick=e=>{if(e.target===ov)ov.style.display='none'};c.toBlob(b=>{try{const f=new File([b],nm+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){const s=ov.querySelector('.s');s.style.display='';s.onclick=()=>navigator.share({files:[f],text:url}).catch(()=>{})}}catch(e){}})}
const st=document.createElement('style');st.textContent="#sct{position:fixed;inset:0;z-index:58;background:rgba(3,6,10,.72);display:none;align-items:center;justify-content:center;padding:14px}\n#sct .bx{position:relative;display:flex;flex-direction:column;gap:8px;width:min(1080px,100%);height:min(780px,100%);background:#0e141c;border:1px solid rgba(212,168,76,.6);border-radius:14px;padding:14px 16px 10px;color:#e9e2cf;font-size:13px;box-sizing:border-box;box-shadow:0 12px 40px rgba(0,0,0,.6)}\n#sct h3{margin:0;padding-right:40px;color:#ffe7a8;font-size:18px}#sct .rw{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}\n#sct select,#sct button{background:#16202c;border:1px solid rgba(217,178,95,.38);color:#e9e2cf;border-radius:8px;padding:6px 9px;font:inherit;cursor:pointer;max-width:100%}#sct select:hover,#sct button:hover,#sct select:focus-visible,#sct button:focus-visible{border-color:#e3b85a;outline:0}\n#sct label{display:flex;gap:6px;align-items:center;color:#b8b09b}#sct .x{position:absolute;right:10px;top:9px;width:32px;height:32px;padding:0;border:0;border-radius:50%;font-size:20px;background:rgba(255,255,255,.08)}\n#sct .ch button{border-radius:16px;padding:4px 11px;font-size:12.5px}#sct .ch button.on{background:#17395f;border-color:#3987e5;color:#fff}#sct .sp{flex:1}#sct .dm{color:#9aa3a8;font-size:12px}#sct .ch .dm{white-space:nowrap;flex:none}\n#sct .ins{line-height:1.6}#sct .ins b{color:#ffe7a8;font-weight:600}#sct .ot{color:#b8b09b;font-size:12.5px}#sct .bx{overflow-y:auto}#sct .bx>*{flex-shrink:0}#sct .cv{flex:1 0 250px;position:relative}#sct canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation;cursor:crosshair}\n#sct .tp{position:absolute;display:none;pointer-events:none;background:rgba(10,15,22,.96);border:1px solid rgba(212,168,76,.6);border-radius:9px;padding:7px 10px;line-height:1.55;font-size:12.5px;white-space:nowrap;z-index:2}#sct .tp b{color:#ffe7a8;font-size:14px}#sct .tp i{font-style:normal;color:#9aa3a8}#sct .tp button{display:block;margin-top:5px;padding:4px 9px;pointer-events:auto}\n#legend .sctL{display:inline-block;margin-top:7px;padding:0;border:0;background:none;color:#8fc0f5;font:inherit;cursor:pointer;text-align:left}#legend .sctL:hover{text-decoration:underline}\n@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#sct{padding:0}#sct .bx{border-radius:0;border:0;height:100%;padding:10px 10px 8px;gap:6px}#sct h3{font-size:16px}#sct label{width:calc(50% - 26px);flex-direction:column;align-items:stretch;gap:2px;font-size:11px}#sct select{font-size:13px;padding:6px 4px}#sct label select{width:100%}\n#sct .r1{flex-wrap:nowrap;align-items:flex-end}#sct .ch{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#sct .ch button{flex:none}#sct .ins{font-size:12.5px;line-height:1.45}#sct .ot{font-size:11.5px}#sct .sp{display:none}#sct .r3 select{flex:1;min-width:0}#sct .dm.ft{font-size:11px}}";document.head.appendChild(st);
const bar=document.getElementById('plusBar');if(bar){const b=document.createElement('button');b.id='sctBtn';b.title=S.btn;b.setAttribute('aria-label',S.btn);b.innerHTML='<svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" style="vertical-align:-4px"><path d="M2 2h1.6v14.4H18V18H2z"/><circle cx="7" cy="13" r="1.7"/><circle cx="10.5" cy="8.6" r="2.3"/><circle cx="15.6" cy="5" r="1.7"/></svg>';b.onclick=()=>show(X,Y,HL,CO);bar.appendChild(b)}
// 图例里的入口：拿当前图层当纵轴
const _lg=legend;legend=function(){_lg();if(!keys.includes(lens))return;const b=document.createElement('button');b.className='sctL';b.textContent=S.leg+' ›';b.onclick=()=>show(lens==='pc'?'pc':X===lens?'pc':X,lens==='pc'?'life':lens,sel>=0?C[sel].a3:'','');document.getElementById('legend').appendChild(b)};if(keys.includes(lens))legend();
window.__sct={show,hide,plot:()=>({P,ST,X,Y}),keys,tr,LOG,ticks:(l,a,b,m)=>ticks(l,[a,b],m)};
const h=new URLSearchParams((window.__H0||'').replace(/^#/,'')).get('xy');if(h){const a=h.split('~');setTimeout(()=>show(...a),500)}
}catch(e){console.warn('scatter',e)}})();


;(()=>{try{const T=["Arrastra · pellizca · toca un país", "Detalles"];const st=document.createElement('style');st.textContent="@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){\n#lens .lg{font-size:var(--lgz,10.5px)!important;flex:1 1 auto!important}\n#langSw{font-size:12.5px!important}#langSw a{padding:7px 10px!important}\n#embBtn,#ctyMenuBtn{height:34px;min-width:38px;background:rgba(20,26,34,.92);border:1px solid var(--line);color:var(--txt);border-radius:16px;padding:0 8px!important;font-size:14px!important}\n#search{height:34px}\n#panel .x{width:38px;height:38px;right:4px;top:4px}\n#hint{top:96px;white-space:nowrap}body.po #hint{display:none}\n#lens{bottom:20px!important;padding:3px 5px!important}#lens .lg{padding:2px 1px!important}#lens .lg i{line-height:1.05!important}\n#src{bottom:3px;z-index:6;color:#8b959b}#src.on{white-space:normal;left:8px;right:8px;max-width:none;bottom:8px;z-index:40;font-size:12px;line-height:1.6;color:#d8d2c0;background:rgba(12,18,26,.97);border:1px solid var(--line);border-radius:10px;padding:10px 12px}\n#tl button{min-height:36px}\n}\n@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){\n#panel.cmp .cB{position:sticky;bottom:-14px;margin:8px -16px 0;padding:8px 16px 10px;background:#101822;border-top:1px solid var(--line);z-index:2}\nbody.tlon #panel{bottom:116px;max-height:46%}body.tlon.po #tlTop{display:none!important}\n#tlTop{width:172px;font-size:11.5px}body.tlon #enterPill{display:none!important}\n}\n@media (max-width:1000px) and (max-height:480px){\n#panel{left:auto!important;right:8px!important;top:52px!important;bottom:8px!important;width:min(350px,50vw)!important;max-height:none!important;z-index:30}\n#plusBar{top:58px;flex-wrap:wrap;max-height:calc(100vh - 135px);align-content:flex-start}\n#hint{top:58px}#legend{max-height:calc(100vh - 200px);overflow:auto}\nbody.tlon #plusBar,body.tlon header~#langSw,body.tlon #langSw{display:none!important}\n}\n@media (min-width:901px) and (max-width:1150px){#embBtn{display:none!important}#search{width:100px!important}}\n#mPill{position:fixed;left:50%;transform:translateX(-50%);top:142px;z-index:6;display:none;align-items:center;gap:8px;max-width:calc(100vw - 110px);min-height:38px;padding:6px 14px;border-radius:20px;background:rgba(16,24,34,.95);border:1.5px solid var(--gold);color:var(--txt);font:600 14px/1.3 inherit;font-family:inherit;box-shadow:0 4px 16px rgba(0,0,0,.5);cursor:pointer;white-space:nowrap}\n#mPill b{color:var(--gold2)}#mPill i{font-style:normal;color:var(--dim);font-size:12px;font-weight:400}body.game #mPill,body.po #mPill{display:none!important}";document.head.appendChild(st);
const lgs=()=>{const A=[...document.querySelectorAll('#lens .lg span')];if(!(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth))||!A.length)return;for(const z of [12.5,12,11.5,11,10.5]){document.documentElement.style.setProperty('--lgz',z+'px');if(A.every(a=>a.scrollWidth<=a.clientWidth))break}};
let _lr=0;const lgq=()=>{if(!_lr)_lr=requestAnimationFrame(()=>{_lr=0;lgs()})};lgq();setTimeout(lgs,1200);setTimeout(lgs,4500);addEventListener('resize',lgs);{const L=document.getElementById('lens');if(L)new MutationObserver(lgq).observe(L,{childList:true,subtree:true})}

const touch=matchMedia('(pointer:coarse)').matches;const hi=document.getElementById('hint');if(touch&&hi)hi.textContent=T[0];
{const s=document.getElementById('src');if(s)s.addEventListener('click',()=>{if((innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth)))s.classList.toggle('on')})}
// 历年画面 + 选中国家：手机上只放一个小条，不让整块面板盖住图例、榜单和时间轴
const P=document.createElement('button');P.id='mPill';document.body.appendChild(P);let pc=-1;
const past=()=>(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth))&&SERK.includes(lens)&&(TLYQ>0||document.body.classList.contains('tlpast'));
const fill=()=>{if(pc<0||sel!==pc||panelOpen()||!document.body.classList.contains('tlon')){P.style.display='none';if(sel!==pc)pc=-1;return}
 const c=C[pc],L=LENS[lens],v=L&&L.k?c[L.k]:null;P.innerHTML='<b></b><span></span><i></i>';P.children[0].textContent=c.zh;P.children[1].textContent=v==null?'—':L.fmt(v);P.children[2].textContent=T[1]+' ›';P.style.display='flex'};
const _o=openPanel;openPanel=function(ci){if(ci>=0&&!window.__full&&past()&&!(typeof GAME!=='undefined'&&GAME)){if(panelOpen()){$('panel').style.display='none';document.body.classList.remove('po');resize()}sel=pc=ci;try{syncHash()}catch(e){}draw();fill();return}pc=-1;P.style.display='none';return _o.apply(this,arguments)};
P.onclick=()=>{const c=pc;if(c<0)return;window.__full=1;try{openPanel(c)}finally{window.__full=0}};
const _s=tlSet;tlSet=function(t){_s(t);if(pc>=0)fill()};const _w=tlShow;tlShow=function(on){_w(on);if(pc>=0)fill()};const _c=closePanel;closePanel=function(){_c.apply(this,arguments);pc=-1;P.style.display='none'};
}catch(e){console.warn('mobfix',e)}})();


;try{document.getElementById('boot').remove()}catch(e){}
