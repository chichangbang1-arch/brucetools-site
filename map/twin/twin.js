// 你的城市 ≈ 哪个国家：按 GDP、人口、人均 GDP、面积各找一个最接近的国家
(function(){
const L=document.documentElement.lang.slice(0,2);
const D=window.CMPDATA;
const FX={zh:7.1957,en:1,es:1/1.0820}[L];
const T={
zh:{t:'你的城市 ≈ 哪个国家',s:'选一座城市或一个省，看看它的经济、人口和面积分别相当于哪个国家',ph:'搜城市或省，如 深圳、Madrid、洛杉矶、东京都',gdp:'GDP',pop:'人口',pc:'人均 GDP',area:'面积',eq:'≈',rand:'🎲 随便来一个',card:'🖼 下载分享图',copy:'复制链接',copied:'已复制 ✓',cmp:'详细对比 ›',try:'试试这些',note:'国家数据为世界银行 2024 年或最近年份；城市数据年份见跨国对比页。金额按 2024 年平均汇率折合人民币。“最接近”按数值的比例差计算。',x:'倍',same:'几乎一样',ft:'brucetools.com/map/twin · 真实数据',is:'相当于'},
en:{t:'Your city ≈ which country?',s:'Pick a city or region and see which countries match its economy, population and size',ph:'Search a city or region, e.g. Shenzhen, Madrid, Los Angeles, Tokyo',gdp:'GDP',pop:'Population',pc:'GDP per capita',area:'Area',eq:'≈',rand:'🎲 Surprise me',card:'🖼 Download share image',copy:'Copy link',copied:'Copied ✓',cmp:'Full comparison ›',try:'Try these',note:'Countries: World Bank 2024 or latest year; city data years are listed on the comparison page. Amounts in US dollars. "Closest" means the smallest ratio difference.',x:'×',same:'almost the same',ft:'brucetools.com/map/twin · real data',is:'is like'},
es:{t:'Tu ciudad ≈ ¿qué país?',s:'Elige una ciudad o región y descubre a qué países se parece en economía, población y tamaño',ph:'Busca una ciudad o región, p. ej. Málaga, Shenzhen, Los Ángeles, Tokio',gdp:'PIB',pop:'Población',pc:'PIB per cápita',area:'Superficie',eq:'≈',rand:'🎲 Sorpréndeme',card:'🖼 Descargar imagen',copy:'Copiar enlace',copied:'Copiado ✓',cmp:'Comparación completa ›',try:'Prueba con',note:'Países: Banco Mundial 2024 o último dato; los años de cada ciudad figuran en el comparador. Importes en euros al tipo medio de 2024. "Más parecido" = menor diferencia relativa.',x:'×',same:'casi igual',ft:'brucetools.com/map/twin · datos reales',is:'es como'}}[L];
const FLAG={cn:'🇨🇳',us:'🇺🇸',es:'🇪🇸',jp:'🇯🇵',fr:'🇫🇷',kr:'🇰🇷',de:'🇩🇪',uk:'🇬🇧',eu:'🇪🇺',it:'🇮🇹'};
const CC={zh:{cn:'中国',us:'美国',es:'西班牙',jp:'日本',fr:'法国',kr:'韩国',de:'德国',uk:'英国',eu:'欧盟',it:'意大利'},en:{cn:'China',us:'US',es:'Spain',jp:'Japan',fr:'France',kr:'Korea',de:'Germany',uk:'UK',eu:'EU',it:'Italy'},es:{cn:'China',us:'EE. UU.',es:'España',jp:'Japón',fr:'Francia',kr:'Corea',de:'Alemania',uk:'Reino Unido',eu:'UE',it:'Italia'}}[L];
const nm=r=>r[L]||r.en;
const W=D.filter(r=>r.cc==='w'&&r.pop>=50000);
const U=D.filter(r=>r.cc!=='w');
const key=r=>r.cc+'.'+(r.a3||r.zh);
const byKey=new Map(D.map(r=>[key(r),r]));
const V={gdp:r=>r.gdp,pop:r=>r.pop,pc:r=>r.gdp/r.pop,area:r=>r.area};
function money(v){v*=FX;const a=Math.abs(v);
 if(L==='zh')return a>=1e12?(v/1e12).toFixed(2)+' 万亿元':a>=1e8?(v/1e8).toFixed(a>=1e10?0:1)+' 亿元':(v/1e4).toFixed(0)+' 万元';
 if(L==='en')return a>=1e12?'$'+(v/1e12).toFixed(2)+'tn':a>=1e9?'$'+(v/1e9).toFixed(1)+'bn':'$'+(v/1e6).toFixed(0)+'M';
 const f=(x,d)=>x.toLocaleString('es-ES',{maximumFractionDigits:d});return a>=1e12?f(v/1e12,2)+' bill. €':a>=1e9?f(v/1e9,1)+' mil M€':f(v/1e6,0)+' M€'}
function small(v){v*=FX;if(L==='zh')return v>=1e4?(v/1e4).toFixed(1)+' 万元':Math.round(v)+' 元';if(L==='en')return '$'+Math.round(v).toLocaleString('en-US');return Math.round(v).toLocaleString('es-ES')+' €'}
function people(v){if(L==='zh')return v>=1e8?(v/1e8).toFixed(2)+' 亿':(v/1e4).toFixed(v>=1e6?0:1)+' 万';if(L==='en')return v>=1e9?(v/1e9).toFixed(2)+'bn':v>=1e6?(v/1e6).toFixed(1)+'M':Math.round(v/1e3)+'k';return v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:1})+' M':Math.round(v).toLocaleString('es-ES')}
const km=v=>Math.round(v).toLocaleString({zh:'zh-CN',en:'en-US',es:'es-ES'}[L])+' km²';
const FMT={gdp:money,pop:people,pc:small,area:km};
function nearest(r,k){const v=V[k](r);if(!v)return null;let best=null,bd=1e9;for(const c of W){const w=V[k](c);if(!w||c===r)continue;const d=Math.abs(Math.log(w/v));if(d<bd){bd=d;best=c}}return best}
function ratio(a,b){const q=a/b;if(Math.abs(Math.log(q))<0.03)return T.same;return (q>=1?q:1/q).toFixed(q>=10||q<=0.1?0:2)+T.x}
let cur=null;
const $=id=>document.getElementById(id);
function render(){const r=cur;if(!r){$('res').innerHTML='';return}
 const ks=['gdp','pop','pc','area'];const M=ks.map(k=>[k,nearest(r,k)]);
 $('res').innerHTML=`<div class="hero"><div class="hn">${nm(r)}</div><div class="hs">${FLAG[r.cc]} ${(L==='zh'?r.pzh:(L==='es'&&r.pes)||r.pen)||''} · ${CC[r.cc]}</div></div>`+
 M.map(([k,c])=>c?`<div class="eqr"><div class="k">${T[k]}</div><div class="a">${FMT[k](V[k](r))}</div><div class="e">${T.eq}</div><div class="c"><b>${nm(c)}</b><small>${FMT[k](V[k](c))}${' · '+(ratio(V[k](c),V[k](r))===T.same?T.same:(V[k](c)>V[k](r)?'+':'−')+ratio(V[k](c),V[k](r)))}</small></div><a class="cm" href="${{zh:'/map/compare/',en:'/map/compare/en/',es:'/map/compare/es/'}[L]}#${encodeURIComponent(key(r))},${encodeURIComponent(key(c))}">${T.cmp}</a></div>`:'').join('');
 cur.M=M;history.replaceState(null,'',location.pathname+'#'+encodeURIComponent(key(r)));document.title=nm(r)+' ≈ '+(M[0][1]?nm(M[0][1]):'')+' · '+T.t+' | BruceTools';
 const u=encodeURIComponent(location.href),t=encodeURIComponent(shareText());
 const S={zh:[['微博',`https://service.weibo.com/share/share.php?url=${u}&title=${t}`]],en:[['X',`https://twitter.com/intent/tweet?text=${t}&url=${u}`],['WhatsApp',`https://wa.me/?text=${t}%20${u}`],['Reddit',`https://www.reddit.com/submit?url=${u}&title=${t}`]],es:[['WhatsApp',`https://wa.me/?text=${t}%20${u}`],['X',`https://twitter.com/intent/tweet?text=${t}&url=${u}`],['Telegram',`https://t.me/share/url?url=${u}&text=${t}`]]}[L];
 $('shr').innerHTML=S.map(([n,h])=>`<a href="${h}" target="_blank" rel="noopener">${n}</a>`).join('');$('tools').style.display='flex'}
function shareText(){const M=cur.M;return `${nm(cur)} ${T.is}: `+M.filter(x=>x[1]).map(([k,c])=>`${T[k]} ≈ ${nm(c)}`).join(L==='zh'?'，':', ')}
function card(){const M=cur.M,c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,1350);bg.addColorStop(0,'#1b2633');bg.addColorStop(1,'#0c1219');g.fillStyle=bg;g.fillRect(0,0,1080,1350);
 g.strokeStyle='rgba(217,178,95,.8)';g.lineWidth=4;g.strokeRect(30,30,1020,1290);
 const F='"Noto Serif SC","Songti SC",Georgia,serif',S='"PingFang SC","Microsoft YaHei",sans-serif';
 g.textAlign='center';g.fillStyle='#cdbf9f';g.font=`36px ${S}`;g.fillText(T.t,540,130);
 g.fillStyle='#ffd86b';g.font=`bold ${nm(cur).length>12?84:110}px ${F}`;g.fillText(nm(cur),540,280);
 g.fillStyle='#9aa3a8';g.font=`32px ${S}`;g.fillText(((L==='zh'?cur.pzh:(L==='es'&&cur.pes)||cur.pen)||'')+' · '+CC[cur.cc],540,340);
 const col=['#f0c24a','#6cc3f0','#9fd67a','#f0a6c8'];
 M.forEach(([k,o],i)=>{if(!o)return;const y=460+i*190;g.fillStyle='rgba(255,255,255,.05)';g.fillRect(90,y-70,900,160);g.fillStyle=col[i];g.fillRect(90,y-70,10,160);
  g.textAlign='left';g.fillStyle='#cdbf9f';g.font=`30px ${S}`;g.fillText(T[k]+'  '+FMT[k](V[k](cur)),130,y-20);
  g.fillStyle='#fff';g.font=`bold 60px ${F}`;g.fillText('≈ '+nm(o),130,y+55);g.textAlign='center'});
 g.fillStyle='#8b96a0';g.font=`28px ${S}`;g.fillText(T.ft,540,1270);
 const a=document.createElement('a');a.download='twin-'+(cur.en||'city').replace(/[^\w]+/g,'-')+'.png';a.href=c.toDataURL('image/png');a.click()}
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/['’]/g,'')}
const IDX=U.map(r=>[r,norm([r.zh,r.en,r.es,r.pzh||'',r.pen||''].join(' '))]);
const inp=$('q'),sg=$('sg');inp.placeholder=T.ph;
inp.oninput=()=>{const q=norm(inp.value.trim());if(!q){sg.style.display='none';return}const a=[],b=[];for(const [r,s] of IDX){if(norm(nm(r)).startsWith(q)||norm(r.zh).startsWith(q)||norm(r.en).startsWith(q))a.push(r);else if(s.includes(q))b.push(r)}
 const res=a.sort((x,y)=>y.gdp-x.gdp).concat(b.sort((x,y)=>y.gdp-x.gdp)).slice(0,10);sg._r=res;sg.innerHTML=res.map((x,i)=>`<div data-i="${i}"><b>${nm(x)}</b><span>${FLAG[x.cc]} ${CC[x.cc]}</span></div>`).join('');sg.style.display=res.length?'block':'none'};
inp.onkeydown=e=>{if(e.key==='Enter'&&sg._r&&sg._r[0]){cur=sg._r[0];inp.value='';sg.style.display='none';render()}};
sg.onclick=e=>{const d=e.target.closest('[data-i]');if(!d)return;cur=sg._r[+d.dataset.i];inp.value='';sg.style.display='none';render()};
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))sg.style.display='none'});
$('rand').textContent=T.rand;$('rand').onclick=()=>{const big=U.filter(r=>r.gdp>3e10);cur=big[Math.floor(Math.random()*big.length)];render()};
$('cardb').textContent=T.card;$('cardb').onclick=card;
$('copy').textContent=T.copy;$('copy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(location.href).then(()=>{$('copy').textContent=T.copied;setTimeout(()=>$('copy').textContent=T.copy,1500)})};
$('lead').textContent=T.s;$('note').textContent=T.note;$('pt').textContent=T.try;
const PRE=['cn.深圳','cn.上海','jp.东京都','us.洛杉矶','us.纽约','es.马拉加','es.马德里','cn.成都','us.旧金山','jp.北海道'];
$('pre').innerHTML=PRE.map(k=>byKey.get(k)).filter(Boolean).map(r=>`<button data-k="${key(r)}">${nm(r)}</button>`).join('');
$('pre').onclick=e=>{const b=e.target.closest('button');if(!b)return;cur=byKey.get(b.dataset.k);render()};
const h=decodeURIComponent(location.hash.slice(1));cur=byKey.get(h)||byKey.get(PRE[0]);render();
})();
