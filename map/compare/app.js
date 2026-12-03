// 跨国对比：中/美/西/日的城市、省和世界各国放在一起比（统一折算币种）
(function(){
const L=document.documentElement.lang.slice(0,2)==='zh'?'zh':document.documentElement.lang.slice(0,2);
const D=window.CMPDATA;
const FX={zh:7.1957,en:1,es:1/1.0820};       // 美联储 G.5A 2024 年平均汇率
const T={
zh:{t:'跨国对比',s:'把中国、美国、西班牙、日本、法国、韩国、德国、英国及欧盟各国的城市地区和世界各国放在一起比',add:'＋ 添加对比对象',ph:'搜城市、省、国家，如 深圳、Madrid、日本',gdp:'GDP',pop:'人口',pc:'人均 GDP',area:'面积',dens:'人口密度',sc:'产业结构（农:工:服）',temp:'年均气温',jan:'1 月',jul:'7 月',rain:'年降水量',map:'在地图上看 ›',rm:'移除',copy:'复制对比链接',copied:'已复制 ✓',presets:'试试这些',cc:{cn:'中国',us:'美国',es:'西班牙',jp:'日本',fr:'法国',kr:'韩国',w:'国家/地区'},note:'金额统一按 2024 年平均汇率折合人民币（1 美元 ≈ 7.20 元，美联储 G.5A）。各地数据年份不同：中国城市 2025 年，美国都市区、西班牙和法国各省、韩国市道 2024 年，日本都道府县 2022 年度，国家为世界银行 2024 年或最近年份。美国为都市区口径。',empty:'在上面搜索，最多选 4 个',y:'年份',none:'—',km2:'km²',dn:'人/km²',mm:'mm',share:'分享'},
en:{t:'Cross-country comparison',s:'Put cities and regions of China, the US, Spain, Japan, France, Korea, Germany, the UK and the rest of the EU side by side with any country in the world',add:'＋ Add',ph:'Search a city, region or country, e.g. Shenzhen, Madrid, Japan',gdp:'GDP',pop:'Population',pc:'GDP per capita',area:'Area',dens:'Density',sc:'Economic structure (agri : ind : serv)',temp:'Mean temperature',jan:'Jan',jul:'Jul',rain:'Annual rainfall',map:'Open on the map ›',rm:'Remove',copy:'Copy comparison link',copied:'Copied ✓',presets:'Try these',cc:{cn:'China',us:'US',es:'Spain',jp:'Japan',fr:'France',kr:'Korea',w:'Country / region'},note:'Amounts in US dollars. Data years differ: Chinese cities 2025, US metro areas, Spanish provinces, French departments and Korean provinces 2024, Japanese prefectures FY2022 (converted at the 2022 average rate), countries World Bank 2024 or latest. US figures are for metro areas.',empty:'Search above, up to 4 places',y:'Year',none:'—',km2:'km²',dn:'/km²',mm:'mm',share:'Share'},
es:{t:'Comparador entre países',s:'Compara ciudades y regiones de China, EE. UU., España, Japón, Francia, Corea, Alemania, Reino Unido y el resto de la UE con cualquier país del mundo',add:'＋ Añadir',ph:'Busca una ciudad, región o país, p. ej. Shenzhen, Madrid, Japón',gdp:'PIB',pop:'Población',pc:'PIB per cápita',area:'Superficie',dens:'Densidad',sc:'Estructura (agri : ind : serv)',temp:'Temperatura media',jan:'ene.',jul:'jul.',rain:'Lluvia anual',map:'Ver en el mapa ›',rm:'Quitar',copy:'Copiar enlace',copied:'Copiado ✓',presets:'Prueba con',cc:{cn:'China',us:'EE. UU.',es:'España',jp:'Japón',fr:'Francia',kr:'Corea',w:'País / región'},note:'Importes en euros al tipo medio de 2024 (1 € ≈ 1,082 $, Reserva Federal G.5A). Los años varían: ciudades chinas 2025, áreas metropolitanas de EE. UU. y provincias españolas, departamentos franceses y provincias coreanas 2024, prefecturas japonesas año fiscal 2022, países Banco Mundial 2024 o último dato. EE. UU. = áreas metropolitanas.',empty:'Busca arriba, hasta 4 lugares',y:'Año',none:'—',km2:'km²',dn:'hab./km²',mm:'mm',share:'Compartir'}}[L];
const LOC={zh:'zh-CN',en:'en-US',es:'es-ES'}[L];
const FLAG={cn:'🇨🇳',us:'🇺🇸',es:'🇪🇸',jp:'🇯🇵',fr:'🇫🇷',kr:'🇰🇷',de:'🇩🇪',uk:'🇬🇧',eu:'🇪🇺',it:'🇮🇹'};
const COL=['#f0c24a','#6cc3f0','#f0a6c8','#9fd67a'];
const key=r=>r.cc+'.'+(r.a3||r.zh);
const byKey=new Map(D.map(r=>[key(r),r]));
const nm=r=>r[L]||r.en;
const sub=r=>r.cc==='w'?T.cc.w:(FLAG[r.cc]+' '+(L==='zh'?r.pzh:(L==='es'&&r.pes)||r.pen||'')+' · '+T.cc[r.cc]);
const link=r=>({zh:r.lz,en:r.le,es:r.ls})[L];
const fx=v=>v*FX[L];
function money(v){v=fx(v);const a=Math.abs(v);
 if(L==='zh')return a>=1e12?(v/1e12).toFixed(2)+' 万亿元':a>=1e8?(v/1e8).toFixed(a>=1e10?0:1)+' 亿元':(v/1e4).toFixed(0)+' 万元';
 if(L==='en')return a>=1e12?'$'+(v/1e12).toFixed(2)+'tn':a>=1e9?'$'+(v/1e9).toFixed(1)+'bn':'$'+(v/1e6).toFixed(0)+'M';
 const f=(x,d)=>x.toLocaleString('es-ES',{maximumFractionDigits:d});return a>=1e12?f(v/1e12,2)+' bill. €':a>=1e9?f(v/1e9,1)+' mil M€':f(v/1e6,0)+' M€'}
function small(v){v=fx(v);if(L==='zh')return v>=1e4?(v/1e4).toFixed(1)+' 万元':Math.round(v)+' 元';if(L==='en')return '$'+Math.round(v).toLocaleString('en-US');return Math.round(v).toLocaleString('es-ES')+' €'}
function people(v){if(L==='zh')return v>=1e8?(v/1e8).toFixed(2)+' 亿':(v/1e4).toFixed(v>=1e6?0:1)+' 万';if(L==='en')return v>=1e9?(v/1e9).toFixed(2)+'bn':(v/1e6).toFixed(v>=1e7?1:2)+'M';return v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:2})+' M':Math.round(v).toLocaleString('es-ES')}
const num=(v,d=0)=>Number(v).toLocaleString(LOC,{maximumFractionDigits:d});
let sel=[];
const $=id=>document.getElementById(id);
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/['’]/g,'')}
const IDX=D.map(r=>[r,norm([r.zh,r.en,r.es,r.a3||'',r.pzh||'',r.pen||''].join(' '))]);
function search(q){q=norm(q.trim());if(!q)return[];const a=[],b=[];for(const [r,s] of IDX){const n=norm(nm(r));if(n.startsWith(q)||norm(r.zh).startsWith(q)||norm(r.en).startsWith(q))a.push(r);else if(s.includes(q))b.push(r)}
 return a.concat(b).sort((x,y)=>(a.includes(y)-a.includes(x))||(y.gdp-x.gdp)).slice(0,10)}
function rowBar(label,vals,fmt,extra){const mx=Math.max(...vals.map(v=>v||0))||1;
 return `<div class="row"><div class="lab">${label}</div>${sel.map((r,i)=>{const v=vals[i];return `<div class="cell"><div class="bar"><i style="width:${v?Math.max(2,v/mx*100):0}%;background:${COL[i]}"></i></div><b>${v!=null?fmt(v,r):T.none}</b>${extra?extra(r):''}</div>`}).join('')}</div>`}
function render(){
 const box=$('cmp');box.style.setProperty('--n',Math.max(sel.length,1));
 if(!sel.length){box.innerHTML=`<div class="empty">${T.empty}</div>`;sync();return}
 let h=`<div class="row head"><div class="lab"></div>${sel.map((r,i)=>`<div class="cell"><div class="nm" style="border-color:${COL[i]}">${nm(r)}<button class="rm" data-i="${i}" title="${T.rm}">×</button></div><div class="sb">${sub(r)}</div><a class="go" href="${link(r)}">${T.map}</a></div>`).join('')}</div>`;
 h+=rowBar(T.gdp,sel.map(r=>r.gdp),(v,r)=>money(v)+` <small>${r.y}</small>`);
 h+=rowBar(T.pop,sel.map(r=>r.pop),v=>people(v));
 h+=rowBar(T.pc,sel.map(r=>r.gdp/r.pop),v=>small(v));
 h+=rowBar(T.area,sel.map(r=>r.area),v=>num(v)+' '+T.km2);
 h+=rowBar(T.dens,sel.map(r=>r.area?r.pop/r.area:null),v=>num(v,v<10?1:0)+' '+T.dn);
 if(sel.some(r=>r.sc))h+=`<div class="row"><div class="lab">${T.sc}</div>${sel.map(r=>`<div class="cell">${r.sc?`<div class="stk"><i style="width:${r.sc[0]}%;background:#9fd67a"></i><i style="width:${r.sc[1]}%;background:#e08a5a"></i><i style="width:${r.sc[2]}%;background:#6ca3e0"></i></div><b>${r.sc.map(x=>num(x,1)).join(' : ')}</b>`:`<b>${T.none}</b>`}</div>`).join('')}</div>`;
 if(sel.some(r=>r.cl)){h+=rowBar(T.temp,sel.map(r=>r.cl?r.cl[0]+30:null),(v,r)=>`${num(r.cl[0],1)}℃ <small>(${T.jan} ${num(r.cl[2],1)} · ${T.jul} ${num(r.cl[3],1)})</small>`);
  h+=rowBar(T.rain,sel.map(r=>r.cl?r.cl[1]:null),v=>num(v)+' '+T.mm)}
 box.innerHTML=h;box.querySelectorAll('.rm').forEach(b=>b.onclick=()=>{sel.splice(+b.dataset.i,1);render()});sync()}
function sync(){const h=sel.length?'#'+sel.map(r=>encodeURIComponent(key(r))).join(','):'';history.replaceState(null,'',location.pathname+h);
 const u=location.href,t=encodeURIComponent(sel.map(nm).join(' vs ')+' · '+T.t),eu=encodeURIComponent(u);
 const S={zh:[['微博',`https://service.weibo.com/share/share.php?url=${eu}&title=${t}`]],en:[['X',`https://twitter.com/intent/tweet?text=${t}&url=${eu}`],['WhatsApp',`https://wa.me/?text=${t}%20${eu}`],['Reddit',`https://www.reddit.com/submit?url=${eu}&title=${t}`]],es:[['WhatsApp',`https://wa.me/?text=${t}%20${eu}`],['X',`https://twitter.com/intent/tweet?text=${t}&url=${eu}`],['Telegram',`https://t.me/share/url?url=${eu}&text=${t}`]]}[L];
 $('shr').innerHTML=sel.length>1?S.map(([n,href])=>`<a href="${href}" target="_blank" rel="noopener">${n}</a>`).join(''):'';
 $('copy').style.display=sel.length>1?'':'none';document.title=(sel.length?sel.map(nm).join(' vs ')+' · ':'')+T.t+' | BruceTools'}
function addR(r){if(!r||sel.includes(r))return;if(sel.length>=4)sel.shift();sel.push(r);render()}
const inp=$('q'),sg=$('sg');
inp.placeholder=T.ph;
inp.oninput=()=>{const r=search(inp.value);sg.innerHTML=r.map((x,i)=>`<div data-i="${i}"><b>${nm(x)}</b><span>${sub(x)}</span></div>`).join('');sg.style.display=r.length?'block':'none';sg._r=r};
inp.onkeydown=e=>{if(e.key==='Enter'&&sg._r&&sg._r[0]){addR(sg._r[0]);inp.value='';sg.style.display='none'}};
sg.onclick=e=>{const d=e.target.closest('[data-i]');if(!d)return;addR(sg._r[+d.dataset.i]);inp.value='';sg.style.display='none';inp.focus()};
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))sg.style.display='none'});
$('copy').textContent=T.copy;$('copy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(location.href).then(()=>{$('copy').textContent=T.copied;setTimeout(()=>$('copy').textContent=T.copy,1500)})};
$('note').textContent=T.note;$('lead').textContent=T.s;$('pt').textContent=T.presets;
const PRE=[['cn.深圳','es.马德里','jp.大阪府','us.旧金山'],['cn.上海','jp.东京都','us.纽约','w.KOR'],['cn.成都','es.巴塞罗那','w.PRT'],['cn.广州','w.ESP','w.MEX','us.休斯敦']];
$('pre').innerHTML=PRE.map((p,i)=>{const rs=p.map(k=>byKey.get(k)).filter(Boolean);return `<button data-i="${i}">${rs.map(nm).join(' · ')}</button>`}).join('');
$('pre').onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=PRE[+b.dataset.i].map(k=>byKey.get(k)).filter(Boolean);render();window.scrollTo({top:$('cmp').offsetTop-60,behavior:'smooth'})};
const hs=decodeURIComponent(location.hash.slice(1));
sel=hs?hs.split(',').map(k=>byKey.get(decodeURIComponent(k))).filter(Boolean).slice(0,4):PRE[0].map(k=>byKey.get(k)).filter(Boolean);
if(sel.length===1&&sel[0].cc!=='w'){const g=sel[0].gdp;const near=D.filter(r=>r.cc==='w').sort((a,b)=>Math.abs(Math.log(a.gdp/g))-Math.abs(Math.log(b.gdp/g)))[0];if(near)sel.push(near)}
render();
})();
