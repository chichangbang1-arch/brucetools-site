const D=window.MAPDATA;
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){let a=Array.isArray(r)?r:[r||0];a=a.length===1?[a[0],a[0],a[0],a[0]]:a.length===2?[a[0],a[1],a[0],a[1]]:a.length===3?[a[0],a[1],a[2],a[1]]:a;const m=Math.min(Math.abs(w),Math.abs(h))/2;a=a.map(v=>Math.min(v,m));this.moveTo(x+a[0],y);this.arcTo(x+w,y,x+w,y+h,a[1]);this.arcTo(x+w,y+h,x,y+h,a[2]);this.arcTo(x,y+h,x,y,a[3]);this.arcTo(x,y,x+w,y,a[0]);this.closePath()};
(function(){
if(D.enc){const U=a=>{const r=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];r.push([x,y])}return r};D.prefLines=D.prefLines.map(rs=>rs.map(U));D.nationLines=D.nationLines.map(U);D.jdLines.forEach(o=>o.p=U(o.p));D.provLines.forEach(o=>o.rings=o.rings.map(U));D.rail.forEach(o=>o.pts=U(o.pts));D.rivers.forEach(o=>o.pts=U(o.pts));D.enc=0}
const M=D.meta,R=M.hexR,HW=Math.sqrt(3)*R,VH=1.5*R,COLS=M.cols,ROWS=M.rows,N=COLS*ROWS;
function b64(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
const TER=b64(D.terrain,Uint8Array),ELV=b64(D.elev,Uint16Array),PREF=b64(D.pref,Int16Array),PROV=b64(D.prov,Int8Array);
const TC=M.terrainCodes;
const TNAME={0:'Ocean',1:'Coastal sea',2:'Farmland',3:'Grassland',4:'Hills',5:'Forest',6:'Rainforest',7:'Desert',8:'Plateau',9:'Mountains',10:'Snow & ice',11:'Lakes',12:'Abroad',13:'Wetland'};
const TCOL={0:'#1d3f5e',1:'#2c6a8a',2:'#9cbf5c',3:'#b9c779',4:'#8fa45a',5:'#4f8a43',6:'#2f7a46',7:'#dcc58e',8:'#b8b18c',9:'#8d8170',10:'#e6edf1',11:'#3f8fbf',12:'#2a2f37',13:'#6f9a78'};
const cities=D.cities.filter(c=>c.kind!=='county');
const prefCity=new Array(D.prefs.length).fill(null);cities.forEach(c=>prefCity[c.prefIdx]=c);
cities.forEach(c=>{c.tech=(c.sy||0)+(c.gx||0);c.cult=(c.a5||0)+(c.wh||0)+(c.mc||0);c.pc=(c.gdp&&c.pop)?c.gdp*1e8/(c.pop*1e4):null;const p=D.prefs[c.prefIdx];c.area=p.areaKm2;c.dens=(c.pop&&c.area)?c.pop*1e4/c.area:null;c.meanElev=p.meanElev});
const HASD=(()=>{const f=(...k)=>cities.some(c=>k.some(q=>c[q]!=null&&c[q]!==0));return{food:f('food'),prod:f('prod'),gold:f('serv'),tech:f('sy','gx','pat','techG'),cult:f('a5','wh','mc','cultG')}})();cities.forEach(c=>{if(!HASD.tech)c.tech=null;if(!HASD.cult)c.cult=null});
function rankBy(k){const a=cities.filter(c=>c[k]!=null).sort((x,y)=>y[k]-x[k]);a.forEach((c,i)=>c['rk_'+k]=i+1);return a}
const byG=rankBy('gdp'),byP=rankBy('pop'),byPC=rankBy('pc'),byT=rankBy('tech'),byC=rankBy('cult'),byI=rankBy('inc');
// five-axis percentile scores
cities.forEach(c=>{c.ax_food=c.food;c.ax_prod=c.prod;c.ax_gold=c.serv!=null?c.serv:(c.gdp!=null?c.gdp*0.5:null);c.ax_tech=c.tech*10+(c.sy||0)*5+(c.pat?Math.log10(c.pat)*4:0)+(c.gdp||0)/1e5;c.ax_cult=c.cult*10+(c.wd?c.wd.length:0)*3+(c.wh||0)*5});
const AX=[['food','Food','#9cd16b'],['prod','Production','#e8945a'],['gold','Gold','#f2c94c'],['tech','Tech','#6cc3f0'],['cult','Culture','#c99cf0']];const AXOK=AX.filter(a=>HASD[a[0]]),AXR=AXOK.length>=3;
AX.forEach(([k])=>{const a=cities.filter(c=>c['ax_'+k]!=null).map(c=>c['ax_'+k]).sort((x,y)=>x-y);const n=a.length;cities.forEach(c=>{const v=c['ax_'+k];if(v==null||!HASD[k]){c['pc_'+k]=null;return}let lo=0,hi=n;{let l=0,r=n;while(l<r){const m=(l+r)>>1;if(a[m]<v)l=m+1;else r=m}lo=l}{let l=0,r=n;while(l<r){const m=(l+r)>>1;if(a[m]<=v)l=m+1;else r=m}hi=l}c['pc_'+k]=Math.round(100*(lo+(hi-lo)/2)/n)})});
const apOf=c=>(D.airports||[]).filter(a=>a.c===cities.indexOf(c)).sort((a,b)=>a.k-b.k);
function ghSVG(c){const v=c.isProv?[0,1,2,3,4,5].map(i=>c.cities.reduce((a,x)=>a+(x.gh?x.gh[i]:0),0)).concat([c.cities.reduce((a,x)=>a+(x.gh?x.gdp:0),0)]):c.gh.concat([c.gdp]);const S=260,H0=110,mx=Math.max(...v);let g='';
 v.forEach((x,i)=>{const bw=26,gap=(S-7*bw)/8,X=gap+i*(bw+gap),h=Math.max(2,x/mx*(H0-30)),Y=H0-14-h;const cur=(2019+i)===yr;g+=`<g class="ghb${cur?' cur':''}"><rect class="hit" x="${X-gap/2}" y="0" width="${bw+gap}" height="${H0}" fill="transparent"/><rect class="bar" x="${X}" y="${Y}" width="${bw}" height="${h}" rx="3" fill="${cur?'#ffd86b':'rgba(242,201,76,.45)'}"/><text x="${X+bw/2}" y="${H0-2}" text-anchor="middle" font-size="10" fill="#9aa3a8">${String(2019+i).slice(2)}</text>`;const big=i===0||i===6||cur;const lab=MONEY(x*1e8);const yo=i>0&&v[i-1]?((x/v[i-1]-1)*100).toFixed(1):null;g+=`<title>${2019+i} : ${lab}${yo!==null?` (YoY ${yo>0?'+':''}${yo}%)`:''}</title><text x="${X+bw/2}" y="${Y-4}" text-anchor="middle" font-size="${big?9.5:8}" fill="${big?'#e9dcc0':'#bfb59e'}">${lab}</text></g>`});
 return `<svg viewBox="0 0 ${S} ${H0}" width="100%" style="max-width:320px;display:block;margin:4px auto 0">${g}</svg>`}
function radarSVG(c,c2){const S=240,cx=S/2,cy=118,R=78;const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/5;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]};
 let g='';[25,50,75,100].forEach(p=>{g+=`<polygon points="${AX.map((_,i)=>pt(i,R*p/100).join(',')).join(' ')}" fill="${p===100?'rgba(255,255,255,.03)':'none'}" stroke="rgba(255,255,255,${p===50?.28:.12})" ${p===50?'stroke-dasharray="3 3"':''}/>`});
 AX.forEach((_,i)=>{const[x,y]=pt(i,R);g+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,.12)"/>`});
 if(c2){const v2=AX.map(([k])=>c2['pc_'+k]??0);g+=`<polygon points="${v2.map((v,i)=>pt(i,R*Math.max(4,v)/100).join(',')).join(' ')}" fill="rgba(90,190,240,.22)" stroke="#5ec8f5" stroke-width="2" stroke-linejoin="round"/>`}
 const vals=AX.map(([k])=>c['pc_'+k]??0);
 g+=`<polygon points="${vals.map((v,i)=>pt(i,R*Math.max(4,v)/100).join(',')).join(' ')}" fill="rgba(242,201,76,.28)" stroke="#f2c94c" stroke-width="2" stroke-linejoin="round"/>`;
 vals.forEach((v,i)=>{const[x,y]=pt(i,R*Math.max(4,v)/100);g+=`<circle cx="${x}" cy="${y}" r="3.2" fill="${AX[i][2]}" stroke="#1a1208" stroke-width="1"/>`});
 AX.forEach(([k,n,col],i)=>{const[x,y]=pt(i,R+22);const v=c['pc_'+k];g+=`<text x="${x}" y="${y-3}" text-anchor="middle" fill="${col}" font-size="12.5" font-weight="700">${n}</text>`+(c2?`<text x="${x}" y="${y+12}" text-anchor="middle" font-size="11.5"><tspan fill="#f2c94c">${v??'—'}</tspan><tspan fill="#8a8a8a"> : </tspan><tspan fill="#5ec8f5">${c2['pc_'+k]??'—'}</tspan></text>`:`<text x="${x}" y="${y+12}" text-anchor="middle" fill="#e9dcc0" font-size="11.5">${v==null?'—':v}</text>`)});
 return `<svg viewBox="0 0 ${S} 236" width="100%" style="max-width:300px;display:block;margin:0 auto">${g}</svg>`}
function cityType(c){if(!AXR)return['',''];const v=AXOK.map(([k,n])=>[n,c['pc_'+k]??0]);const avg=v.reduce((a,b)=>a+b[1],0)/v.length;const top=[...v].sort((a,b)=>b[1]-a[1]);
 if(avg>=85&&v.length===5)return['All-rounder','top in all five areas in China'];const T={Food:'Breadbasket',Production:'Industrial',Gold:'Trade',Tech:'Innovation',Culture:'Tourism'};
 if(top[0][1]-top[1][1]<6&&top[1][1]>=70)return[T[top[0][0]]+'–'+T[top[1][0]]+'',`${top[0][0]}, ${top[1][0]} strong`];return[T[top[0][0]],`${top[0][0]} strongest, ${top[top.length-1][0]} weaker`]}
// ---------- province aggregates ----------
let level='city';
const pshort=n=>n.replace(/(壮族|回族|维吾尔)?自治区$|Provinces$|City$|SAR$/,'');
const PV=D.provNames.map((n,i)=>({idx:i,name:n,short:pshort(n),isProv:true,cities:[]}));const pvByName={};PV.forEach(p=>pvByName[p.name]=p);
cities.forEach(c=>{const p=pvByName[c.prov];if(p)p.cities.push(c)});
PV.forEach(p=>{const cs=p.cities;const sum=k=>{let t=0,n=0;cs.forEach(c=>{if(c[k]!=null){t+=c[k];n++}});return n?t:null};
 p.gdp=sum('gdp');p.pop=sum('pop');p.food=sum('food');p.prod=sum('prod');p.serv=sum('serv');p.area=sum('area');
 ['sy','gx','a5','wh','mc'].forEach(k=>p[k]=cs.reduce((a,c)=>a+(c[k]||0),0));p.tech=p.sy+p.gx;p.cult=p.a5+p.wh+p.mc;p.wdN=cs.reduce((a,c)=>a+(c.wd?c.wd.length:0),0);
 p.pc=(p.gdp&&p.pop)?p.gdp*1e8/(p.pop*1e4):null;p.dens=(p.pop&&p.area)?p.pop*1e4/p.area:null;
 const wavg=k=>{let t=0,w=0;cs.forEach(c=>{if(c[k]!=null&&c.pop){t+=c[k]*c.pop;w+=c.pop}});return w?t/w:null};p.inc=wavg('inc');p.urb=wavg('urb');{const X=(D.provX||{})[p.name]||[];p.fis=X[0]!=null?X[0]:sum('fis');p.edu=X[1]!=null?X[1]:wavg('edu');p.bed=X[2]!=null?X[2]:wavg('bed')}
 p.cap=cs.find(c=>c.capital)||cs.slice().sort((a,b)=>(b.gdp||0)-(a.gdp||0))[0];
 const tf=(p.food||0)+(p.prod||0)+(p.serv||0);p.sc=tf>0?[p.food/tf*100,p.prod/tf*100,p.serv/tf*100]:null;
 p.ax_food=p.food;p.ax_prod=p.prod;p.ax_gold=p.serv!=null?p.serv:(p.gdp?p.gdp*0.5:null);p.ax_tech=p.tech*10+p.sy*5+(p.gdp||0)/1e5;const PT=(D.provTech||{})[p.short];if(PT){p.pat=PT[0];p.patG=PT[1];p.rd=PT[2];p.rdi=PT[3];p.techCnt=p.tech;p.tech=p.pat||0;p.ax_tech=Math.log10(p.pat||1)*10+Math.log10(p.rd||1)*10}p.ax_cult=p.cult*10+p.wdN*3+p.wh*5});
// official provincial totals (2025): GDP 亿元 from provincial statistics (via zh.wikipedia list), 常住人口 万人 from provincial 2025 bulletins
const PROV_OFF={'Guangdong':[20291.72,12859],'Jiangsu':[19805.43,8518],'Shandong':[14357.91,10043],'Zhejiang':[13154.09,6701],'Sichuan':[9414.31,8318],'Henan':[9270.65,9744],'Hubei':[8718.04,5811],'Fujian':[8375.58,4190],'Shanghai':[7889.91,2485.41],'Hunan':[7695.12,6492],'Anhui':[7372.38,6082],'Beijing':[7244.94,2180],'Hebei':[6859.85,7354],'Shaanxi':[5085.37,3936],'Jiangxi':[5011.48,4474],'Chongqing':[4696.76,3187.26],'Liaoning':[4616.75,4131],'Yunnan':[4558.72,4644],'Guangxi':[4135.99,4989],'Inner Mongolia':[3716.22,2374],'Shanxi':[3547.23,3424.01],'Guizhou':[3278.21,3857],'Xinjiang':[2986.02,2639],'Tianjin':[2579.45,null],'Heilongjiang':[2348.26,3001],'Jilin':[2083.32,null],'Gansu':[1905.74,2443],'Hainan':[1128.19,1055],'Ningxia':[792.56,732],'Qinghai':[573.47,592],'Xizang':[421.83,null]};
{const PA=D.provArea||{};PV.forEach(p=>{p.area=PA[p.name]||PA[p.name+'SAR']||null});const L=PV.filter(p=>p.area).sort((a,b)=>b.area-a.area);L.forEach((p,i)=>p.rk_area=i+1)}
PV.forEach(p=>{const o=PROV_OFF[p.short];if(!o)return;p.gdpCity=p.gdp;p.gdp=o[0];if(o[1])p.pop=o[1];p.pc=p.gdp*1e8/(p.pop*1e4);p.dens=p.area?p.pop*1e4/p.area:null;p.off=true;p.ax_gold=p.serv!=null?p.serv*(p.gdp/(p.gdpCity||p.gdp)):p.gdp*0.5;p.ax_food=p.food!=null?p.food*(p.gdp/(p.gdpCity||p.gdp)):null;p.ax_prod=p.prod!=null?p.prod*(p.gdp/(p.gdpCity||p.gdp)):null});
const PVm=PV.filter(p=>p.cities.length>1||['Beijing','Tianjin','Shanghai','Chongqing'].includes(p.name));
['food','prod','gold','tech','cult'].forEach(k=>{const a=PVm.filter(p=>p['ax_'+k]!=null).map(p=>p['ax_'+k]).sort((x,y)=>x-y);const n=a.length;PV.forEach(p=>{const v=p['ax_'+k];if(v==null||!HASD[k]){p['pc_'+k]=null;return}let lo=a.filter(x=>x<v).length,hi=a.filter(x=>x<=v).length;p['pc_'+k]=Math.round(100*(lo+(hi-lo)/2)/n)})});
const pvRank=k=>{const a=PVm.filter(p=>p[k]!=null).sort((x,y)=>y[k]-x[k]);a.forEach((p,i)=>p['rk_'+k]=i+1);return a};
const pvG=pvRank('gdp'),pvP=pvRank('pop'),pvPC=pvRank('pc'),pvT=pvRank('tech'),pvC=pvRank('cult');
const provRank={};byG.forEach(c=>{provRank[c.prov]=(provRank[c.prov]||0)+1;c.provRk=provRank[c.prov]});
// terrain composition per pref
const comp=D.prefs.map(()=>new Uint32Array(14));for(let k=0;k<N;k++){const p=PREF[k];if(p>=0)comp[p][TER[k]]++}
// hex index of each city
function hexAt(x,y){let j=Math.round((y-M.miny)/VH);let best=-1,bd=1e9;for(let jj=j-1;jj<=j+1;jj++){if(jj<0||jj>=ROWS)continue;const off=(jj&1)?HW/2:0;let i=Math.round((x-M.minx-off)/HW);if(i<0){if(i<-1)continue;i=0}else if(i>=COLS){if(i>COLS)continue;i=COLS-1}for(let ii=i;ii<=i;ii++){const cx=M.minx+ii*HW+off,cy=M.miny+jj*VH;const d=(cx-x)*(cx-x)+(cy-y)*(cy-y);if(d<bd){bd=d;best=jj*COLS+ii}}}return best}
function hc(k){const j=(k/COLS)|0,i=k-j*COLS;return[M.minx+i*HW+((j&1)?HW/2:0),M.miny+j*VH]}
function nbrs(k){const j=(k/COLS)|0,i=k-j*COLS,o=j&1;const d=o?[[1,0],[-1,0],[0,-1],[1,-1],[0,1],[1,1]]:[[1,0],[-1,0],[-1,-1],[0,-1],[-1,1],[0,1]];const r=[];for(const[a,b]of d){const ii=i+a,jj=j+b;if(ii>=0&&ii<COLS&&jj>=0&&jj<ROWS)r.push(jj*COLS+ii)}return r}
// urban hexes
const URB=new Uint8Array(N),UT=new Uint8Array(N);const _pq=cities.map(c=>c.pop||0).sort((a,b)=>a-b),_q=f=>_pq[Math.min(_pq.length-1,Math.floor(_pq.length*f))]||1e12;const _T=[_q(.5),_q(.75),_q(.9),_q(.97)];const tierOf=c=>{const p=c.pop||0;const ab=p>=1500?4:p>=600?3:p>=300?2:p>=100?1:0;const rl=p>=_T[3]?4:p>=_T[2]?3:p>=_T[1]?2:p>=_T[0]?1:0;return Math.max(ab,rl)};
cities.forEach(c=>{const k=hexAt(c.x,c.y);c.hex=k;if(k<0)return;let rad=c.pop>=1500?2:c.pop>=600?1:0;if(c.kind==='sar'&&c.short!=='Taiwan')rad=c.short==='Hong Kong'?1:0;if(c.short==='Taiwan')rad=0;
 const t=tierOf(c);let ring=[k];URB[k]=2;UT[k]=Math.max(UT[k],t);for(let r=0;r<rad;r++){const nx=[];ring.forEach(h=>nbrs(h).forEach(n=>{if(!URB[n]&&TER[n]!==0&&TER[n]!==1&&TER[n]!==12){URB[n]=1;UT[n]=Math.max(0,t-1-r);nx.push(n)}}));ring=nx}});
// 地形晕渲: 西北光源, 按相邻格海拔差算明暗 (-5..5), 文明式立体感
const SH=new Int8Array(N);{const sl=new Float32Array(N),land=k=>{const t=TER[k];return t!==0&&t!==1&&t!==11&&t!==12};const E=k=>ELV[k]*10;const a=[];for(let k=0;k<N;k++){if(!land(k))continue;const j=(k/COLS)|0,i=k-j*COLS,o=j&1;const at=(ii,jj)=>{if(ii<0||ii>=COLS||jj<0||jj>=ROWS)return k;const q=jj*COLS+ii;return land(q)?q:k};const w=at(i-1,j),e=at(i+1,j),nw=at(o?i:i-1,j-1),se=at(o?i+1:i,j+1);sl[k]=((E(w)+E(nw))-(E(e)+E(se)))/2/(HW*1000);if(sl[k])a.push(Math.abs(sl[k]))}a.sort((x,y)=>x-y);const p9=Math.max(a.length?a[Math.floor(a.length*0.9)]:0,0.012);for(let k=0;k<N;k++)SH[k]=Math.max(-5,Math.min(5,Math.round(sl[k]/p9*4)))}
function shadeHexes(c,ks,pos,s,dim){const g={};for(const k of ks){const v=SH[k];if(v)(g[v]||(g[v]=[])).push(k)}for(const v in g){c.fillStyle=v>0?`rgba(255,250,230,${(v*0.055*dim).toFixed(3)})`:`rgba(20,12,0,${(-v*0.07*dim).toFixed(3)})`;c.beginPath();let n=0;for(const k of g[v]){const[x,y]=pos(k);hexPath(c,x,y,s,1.02);if(++n%400===0){c.fill();c.beginPath()}}c.fill()}}
// 格子倒角: 左上亮边, 右下暗边
function bevelHexes(c,ks,pos,s){const lw=Math.max(1,R*s*0.07);c.lineWidth=lw;c.lineJoin='round';const r=1-lw/(R*s)*0.6;[[ [3,4,5,0],'rgba(255,255,240,.16)'],[[0,1,2,3],'rgba(0,0,0,.2)']].forEach(([vs,col])=>{c.strokeStyle=col;c.beginPath();let n=0;for(const k of ks){const[x,y]=pos(k);c.moveTo(x+HX[vs[0]]*s*r,y+HY[vs[0]]*s*r);for(let a=1;a<4;a++)c.lineTo(x+HX[vs[a]]*s*r,y+HY[vs[a]]*s*r);if(++n%400===0){c.stroke();c.beginPath()}}c.stroke()})}
// ---------- stats ----------

const __L='en-US',__C='$';
const NUM=v=>{v=+v;if(!isFinite(v))return'—';const a=Math.abs(v);return a>=1e9?(v/1e9).toLocaleString(__L,{maximumFractionDigits:2})+'bn':a>=1e6?(v/1e6).toLocaleString(__L,{maximumFractionDigits:2})+'M':a>=1e4?(v/1e3).toLocaleString(__L,{maximumFractionDigits:0})+'k':Math.round(v).toLocaleString(__L)};
const MONEY=v=>{v=+v;const a=Math.abs(v);return a>=1e12?__C+(v/1e12).toLocaleString(__L,{maximumFractionDigits:2})+'tn':a>=1e9?__C+(v/1e9).toLocaleString(__L,{maximumFractionDigits:1})+'bn':__C+(v/1e6).toLocaleString(__L,{maximumFractionDigits:0})+'M'};
const fmtW=v=>NUM(v*1e4);
const fmtG=v=>MONEY(v*1e8);
const cityN=cities.filter(c=>c.kind!=='sar').length;
document.getElementById('sCity').textContent=cityN;
document.getElementById('sPop').textContent=fmtW(cities.reduce((s,c)=>s+(c.kind==='sar'?0:(c.pop||0)),0));
document.getElementById('sGdp').textContent=fmtG(cities.reduce((s,c)=>s+(c.kind==='sar'?0:(c.gdp||0)),0));
let landHex=0;for(let k=0;k<N;k++)if(PREF[k]>=0)landHex++;document.getElementById('sHex').textContent=landHex.toLocaleString();
// ---------- color ramps ----------
function lerp(a,b,t){return a+(b-a)*t}
function ramp(stops,t){if(t!==t)t=.5;t=Math.max(0,Math.min(1,t));const n=stops.length-1,i=Math.min(n-1,Math.floor(t*n)),f=t*n-i;const a=stops[i],b=stops[i+1];return`rgb(${lerp(a[0],b[0],f)|0},${lerp(a[1],b[1],f)|0},${lerp(a[2],b[2],f)|0})`}
const R_GOLD=[[58,40,20],[120,80,25],[190,135,40],[240,195,80],[255,240,170]];
const R_POP=[[30,40,70],[60,60,130],[140,70,150],[220,90,110],[255,170,90],[255,235,170]];
const R_PC=[[40,30,60],[80,50,110],[50,110,140],[70,170,120],[200,220,90],[255,250,180]];
const R_EL=[[60,120,70],[140,170,90],[210,200,120],[190,150,100],[150,110,90],[200,190,190],[250,250,255]];
const __PTM={"广东":[10958.4,12159.5,13494.4,15776.1,18698.7,22177.4,26320.3,31674.6,36931.3,39900.6,46821.3,54447.4,58720.8,64643.4,70555.5,76183.9,85071.1,94910.1,103496.9,109922.8,113708.9,127577.4,132547.1,137905.4,141488.9,145846.8],"江苏":[8635.1,9585.6,10731.6,12598.3,15598.5,18781.6,21991.7,26360.1,31440.0,35023.8,42175.2,50100.0,55259.0,61204.0,66803.0,72108.8,79748.0,88666.7,95804.5,101219.3,104566.6,119853.2,124564.2,130924.3,136696.9,142351.5],"山东":[8348.5,9101.7,10040.7,11676.4,14351.7,17258.6,20305.8,23583.3,27925.5,30194.8,34429.4,40001.1,44245.7,49019.5,52914.7,56280.4,60963.6,65305.7,68977.0,72026.5,74355.9,84838.0,89519.4,94206.4,98406.9,103197.5],"浙江":[6218.9,6941.5,8007.1,9634.5,11511.8,13609.2,15918.3,18962.9,21668.7,23175.2,27902.2,32781.1,35434.0,38893.4,41703.8,44866.3,49816.3,55002.1,60171.1,64314.4,67164.5,76765.3,80770.0,85619.6,90007.0,94545.0],"四川":[3975.6,4370.8,4804.9,5362.0,6423.9,7616.3,8936.1,10829.6,12882.4,14424.9,17466.7,21518.3,24599.6,27383.3,29812.9,31613.9,34884.2,39439.8,43683.1,47102.4,49445.1,55131.3,57609.4,61353.4,64537.9,67665.3],"河南":[5097.3,5584.0,6094.4,6948.9,8672.0,10457.4,12185.1,14765.3,17684.4,19078.7,22568.2,26542.9,29420.2,32267.8,35318.2,37721.8,41608.8,46192.9,50247.4,52984.6,54160.6,57806.9,58807.4,60627.7,63557.1,66632.8],"湖北":[3577.4,3941.0,4126.3,4662.0,5502.7,6460.8,7546.0,9342.4,11458.2,13246.0,16489.1,20445.9,23369.8,26260.5,29247.9,31835.6,35491.2,38875.1,43502.9,44996.3,43017.6,50093.3,53445.4,56794.3,59644.3,62660.9],"福建":[3804.6,4127.2,4541.4,5073.5,5867.9,6786.9,7850.2,9570.5,11196.5,12655.0,15236.6,18264.2,20614.4,23018.7,25472.8,27675.0,30874.5,34694.2,38830.3,41929.4,43682.0,49602.6,52099.6,54801.7,57476.6,60199.4],"上海":[4880.0,5338.8,5865.7,6817.4,8171.8,9593.3,11029.7,13108.8,14846.1,15966.8,18319.6,20738.8,22073.4,24158.0,26417.5,28509.2,32371.1,35625.3,38475.3,40517.2,41603.9,47059.4,48594.5,51404.5,53759.5,56708.7],"湖南":[3591.0,3875.5,4030.5,4516.5,5466.2,6493.5,7571.6,9299.0,11386.7,12873.8,15814.9,19470.8,22015.0,24561.3,27075.1,29054.3,31839.7,34344.8,37042.9,39516.1,41693.7,45751.9,47957.9,50667.5,53084.7,55308.7],"安徽":[3162.3,3421.0,3691.1,4121.8,4988.6,5863.1,6691.6,8050.0,9670.3,10982.2,13474.6,16767.8,18960.3,21292.2,23205.0,24619.6,27448.5,30541.6,34096.0,36873.1,38628.8,43102.8,45525.1,48227.5,50646.7,52989.0],"Beijing":[3328.0,3869.1,4423.7,5108.0,6048.8,7148.8,8432.4,10358.5,11841.1,13111.5,15420.2,17899.5,19850.4,22160.6,24065.1,26173.7,29427.6,32375.5,35321.3,37422.5,38503.6,44350.7,45222.4,47353.7,49670.2,52073.0],"河北":[4663.7,5078.8,5539.0,6380.7,7831.3,9255.3,10532.6,12417.4,14517.8,15526.7,18254.1,22071.4,24065.1,25907.2,26954.8,27467.1,29726.5,31714.5,33769.7,35493.0,36821.5,41205.4,43198.3,45660.0,47448.1,49305.2],"陕西":[1823.3,2027.9,2314.8,2646.3,3186.6,3843.1,4642.1,5643.4,7181.9,8035.0,9973.0,12339.9,14270.1,16017.3,17503.7,17851.7,19237.6,21739.8,24287.5,25878.2,26297.0,30476.6,33035.6,33976.5,35437.1,36551.1],"江西":[2027.8,2191.6,2456.1,2822.9,3469.3,4182.0,4944.7,5920.1,7079.7,7735.9,9503.4,11829.7,13158.6,14721.1,16138.6,17266.0,19199.9,20874.2,23060.0,24755.5,25825.4,29838.2,31568.1,32677.1,34227.9,36020.0],"重庆":[1841.4,2028.1,2285.8,2610.7,3093.1,3574.6,4029.3,4824.2,5979.5,6742.2,8186.5,10412.8,11949.5,13481.2,15145.8,16806.5,19101.8,21060.4,22231.3,23588.5,25158.1,28092.5,28771.8,30614.3,32046.7,33757.9],"辽宁":[4703.7,4940.9,5037.2,5595.4,6242.9,6999.5,7886.3,9220.9,11000.9,11930.8,14105.8,17395.5,19913.9,22335.9,24061.6,24677.3,19610.4,21131.7,23402.5,25025.1,25839.0,28471.0,29739.7,31389.8,32540.8,33182.9],"云南":[2052.3,2184.8,2358.2,2612.6,3146.3,3711.8,4289.9,5149.9,6161.7,6699.9,7869.9,9817.3,11532.6,13412.7,14720.0,15852.9,17443.5,19574.2,21658.0,23565.3,25214.5,27895.3,29301.1,30595.8,31423.4,32765.8],"广西":[2096.7,2255.0,2452.3,2699.6,3238.3,3848.3,4530.4,5493.2,6544.9,7147.8,8712.0,10747.7,12039.7,13443.5,14687.3,15860.9,17416.1,17739.6,19633.2,21173.4,22250.7,25311.5,26419.7,27501.7,28694.1,29727.5],"内蒙古":[1551.3,1659.8,1828.8,2171.4,2655.7,3254.4,3995.8,5034.0,6457.2,7178.7,8342.1,10582.6,12067.5,13254.8,14357.0,14855.0,15572.1,14257.0,15790.3,16946.4,17623.4,21584.8,23795.7,25020.5,26337.0,26710.3],"山西":[1861.9,2017.2,2287.6,2787.0,3453.4,4129.2,4764.3,5886.5,7151.7,7197.4,9004.5,11005.1,11870.2,12419.9,12522.6,12536.0,12823.3,15268.4,16547.6,17546.2,18202.7,23087.8,25653.2,26050.8,25353.5,25495.7],"贵州":[1040.4,1138.8,1246.8,1430.2,1682.9,1973.8,2307.6,2852.2,3530.5,3887.8,4583.7,5724.5,6934.7,8249.9,9529.1,10886.9,12305.7,14262.6,15720.8,17085.4,18308.3,19921.3,20579.5,21513.7,22645.7,23562.2],"新疆":[1374.1,1496.3,1610.3,1892.0,2217.4,2596.1,3036.4,3513.5,4172.5,4266.8,5425.4,6647.9,7608.5,8628.2,9551.4,9680.9,10098.0,11478.3,12970.2,13943.8,14262.2,16791.5,18550.5,19603.3,20492.4,21462.0],"天津":[1608.4,1782.3,1961.5,2310.8,2732.7,3156.3,3560.5,4137.4,5224.9,5774.7,6991.6,8564.6,9759.9,10924.6,11888.7,12493.7,13502.5,13994.4,14181.6,14261.0,14230.8,16093.2,16588.5,17211.8,17931.3,18539.8],"黑龙江":[2881.9,3093.6,3307.2,3700.6,4344.0,4946.8,5465.1,6128.8,7033.8,7123.6,8434.7,10262.8,11198.0,11854.1,12366.7,12436.5,12720.0,13182.5,13599.5,13875.0,14000.1,15292.8,16359.2,16470.7,16478.1,16878.1],"吉林":[1769.2,1931.7,2088.6,2295.0,2633.0,3031.4,3502.3,4235.7,5039.1,5584.3,6505.9,7950.7,9001.6,9858.3,10453.3,10674.0,11240.6,11393.6,11518.4,11879.6,12499.5,13431.1,13121.4,13942.7,14305.0,14973.9],"甘肃":[1061.4,1150.2,1237.6,1381.3,1640.0,1932.6,2260.5,2666.0,3104.2,3299.3,3987.7,4885.1,5528.2,6228.2,6763.2,6754.3,7201.7,7502.4,8338.8,8965.1,9323.1,10608.0,11553.6,12345.7,13020.5,13697.5],"海南":[532.0,559.6,611.7,686.2,786.0,906.9,1054.2,1263.9,1513.1,1663.4,2073.7,2546.3,2896.3,3238.7,3585.5,3810.9,4191.9,4637.8,5046.4,5386.7,5640.8,6508.9,6912.8,7590.2,7972.7,8108.9],"宁夏":[297.7,332.5,364.7,424.3,503.9,595.9,701.9,883.5,1150.3,1285.4,1595.3,1992.6,2227.9,2462.4,2639.4,2803.4,3062.7,3341.5,3609.4,3844.0,4036.2,4666.5,5168.1,5368.8,5520.2,5696.5],"青海":[266.6,298.8,332.4,373.3,437.4,512.4,600.4,724.6,908.7,946.8,1160.8,1459.0,1680.5,1913.7,2110.6,2250.6,2433.9,2523.5,2799.0,2991.4,3080.6,3446.3,3677.4,3849.2,3965.5,4121.8],"西藏":[118.9,140.9,164.4,188.5,216.8,251.7,295.1,347.6,403.2,452.1,521.4,623.9,723.6,843.8,954.8,1066.7,1199.4,1368.6,1546.2,1741.8,1956.5,2145.1,2235.4,2532.9,2789.1,3031.9],"Beijing":[463.03,538.31,615.47,710.68,841.57,994.62,1173.2,1441.18,1647.46,1824.21,2145.42,2490.37,2761.79,3083.21,3348.19,3641.56,4094.27,4504.42,4914.27,5206.61,5357.02,6170.53,6291.81,6588.34,6910.64,7244.94],"Tianjin":[223.78,247.97,272.9,321.5,380.2,439.14,495.37,575.64,726.94,803.44,972.74,1191.6,1357.9,1519.94,1654.08,1738.25,1878.61,1947.05,1973.09,1984.14,1979.94,2239.05,2307.97,2394.69,2494.79,2579.45],"Hebei":[648.86,706.62,770.64,887.75,1089.57,1287.69,1465.41,1727.64,2019.87,2160.24,2539.7,3070.8,3348.19,3604.48,3750.23,3821.51,4135.86,4412.45,4698.39,4938.16,5122.99,5732.93,6010.2,6352.7,6601.47,6859.85],"Shanxi":[259.05,280.65,318.27,387.76,480.47,574.5,662.86,818.99,995.02,1001.38,1252.8,1531.14,1651.51,1727.99,1742.27,1744.14,1784.11,2124.3,2302.27,2441.21,2532.55,3212.22,3569.14,3624.46,3527.44,3547.23],"Inner Mongolia":[215.83,230.93,254.44,302.11,369.49,452.79,555.94,700.38,898.39,998.78,1160.64,1472.36,1678.96,1844.15,1997.5,2066.78,2166.55,1983.58,2196.91,2357.76,2451.95,3003.1,3310.71,3481.11,3664.28,3716.22],"Liaoning":[654.43,687.43,700.83,778.49,868.58,973.84,1097.22,1282.91,1530.56,1659.94,1962.55,2420.24,2770.63,3107.6,3347.7,3433.36,2728.4,2940.06,3256.0,3481.75,3594.99,3961.18,4137.7,4367.28,4527.42,4616.75],"Jilin":[246.15,268.76,290.59,319.3,366.33,421.76,487.28,589.31,701.09,776.95,905.17,1106.18,1252.4,1371.59,1454.37,1485.08,1563.91,1585.2,1602.56,1652.81,1739.06,1868.67,1825.59,1939.85,1990.26,2083.33],"Heilongjiang":[400.96,430.41,460.13,514.87,604.38,688.25,760.36,852.7,978.62,991.11,1173.52,1427.87,1557.98,1649.27,1720.58,1730.3,1769.74,1834.09,1892.1,1930.43,1947.84,2127.69,2276.06,2291.58,2292.61,2348.26],"Shanghai":[678.96,742.79,816.1,948.51,1136.95,1334.72,1534.57,1823.83,2065.54,2221.47,2548.81,2885.4,3071.08,3361.11,3675.48,3966.5,4503.81,4956.56,5353.09,5637.18,5788.37,6547.39,6760.97,7151.93,7479.58,7889.91],"Jiangsu":[1201.41,1333.65,1493.09,1752.81,2170.23,2613.09,3059.71,3667.49,4374.26,4872.88,5867.85,6970.43,7688.21,8515.34,9294.33,10032.53,11095.37,12336.24,13329.32,14082.69,14548.4,16675.23,17330.67,18215.55,19018.7,19805.43],"Zhejiang":[865.24,965.77,1114.03,1340.45,1601.64,1893.45,2214.72,2638.32,3014.78,3224.38,3882.05,4560.85,4929.95,5411.26,5802.27,6242.27,6930.96,7652.47,8371.63,8948.09,9344.63,10680.39,11237.57,11912.29,12522.71,13154.09],"Anhui":[439.97,475.97,513.54,573.47,694.07,815.74,931.01,1120.0,1345.43,1527.96,1874.73,2332.91,2637.95,2962.39,3228.52,3425.34,3818.92,4249.27,4743.79,5130.17,5374.44,5996.91,6333.93,6709.91,7046.5,7372.38],"Fujian":[529.34,574.22,631.85,705.88,816.4,944.26,1092.2,1331.55,1557.77,1760.7,2119.87,2541.11,2868.09,3202.6,3544.04,3850.43,4295.58,4827.02,5402.48,5833.66,6077.5,6901.23,7248.64,7624.58,7996.74,8375.57],"Jiangxi":[282.13,304.92,341.72,392.75,482.69,581.84,687.96,823.67,985.0,1076.3,1322.21,1645.87,1830.76,2048.15,2245.37,2402.23,2671.29,2904.24,3208.35,3444.24,3593.1,4151.4,4392.08,4546.38,4762.14,5011.48],"Shandong":[1161.53,1266.32,1396.97,1624.54,1996.76,2401.2,2825.15,3281.15,3885.29,4201.02,4790.18,5565.37,6155.92,6820.1,7362.05,7830.32,8481.89,9086.01,9596.8,10021.08,10345.17,11803.55,12454.87,13106.98,13691.39,14357.91],"Henan":[709.19,776.9,847.92,966.8,1206.54,1454.94,1695.32,2054.3,2460.44,2654.43,3139.92,3692.93,4093.25,4489.43,4913.84,5248.25,5789.05,6426.84,6990.94,7371.77,7535.39,8042.7,8181.9,8435.16,8842.73,9270.65],"Hubei":[497.73,548.31,574.09,648.63,765.59,898.89,1049.88,1299.81,1594.18,1842.92,2294.14,2844.65,3251.45,3653.63,4069.27,4429.3,4937.91,5408.71,6052.58,6260.35,5985.06,6969.5,7435.88,7901.82,8298.34,8718.04],"Hunan":[499.62,539.2,560.77,628.38,760.51,903.44,1053.44,1293.77,1584.24,1791.14,2200.33,2708.98,3062.96,3417.22,3766.97,4042.34,4429.87,4778.41,5153.79,5497.89,5800.86,6365.48,6672.4,7049.39,7385.7,7695.12],"Guangdong":[1524.65,1691.76,1877.48,2194.94,2601.56,3085.55,3661.95,4406.9,5138.27,5551.39,6514.27,7575.29,8169.85,8993.86,9816.42,10599.5,11835.98,13204.88,14399.57,15293.61,15820.37,17749.9,18441.34,19186.84,19685.41,20291.73],"Guangxi":[291.71,313.74,341.19,375.6,450.55,535.42,630.32,764.27,910.59,994.48,1212.1,1495.33,1675.09,1870.4,2043.45,2206.73,2423.11,2468.12,2731.58,2945.86,3095.75,3521.6,3675.78,3826.32,3992.22,4136.0],"Hainan":[74.02,77.86,85.11,95.47,109.36,126.18,146.67,175.85,210.52,231.43,288.51,354.27,402.96,450.6,498.85,530.21,583.22,645.26,702.11,749.45,784.81,905.59,961.78,1056.03,1109.25,1128.19],"Chongqing":[256.19,282.17,318.02,363.23,430.34,497.34,560.6,671.19,831.93,938.05,1138.99,1448.74,1662.54,1875.65,2107.24,2338.3,2657.64,2930.14,3093.05,3281.88,3500.26,3908.52,4003.03,4259.38,4458.67,4696.75],"Sichuan":[553.13,608.11,668.51,746.02,893.76,1059.66,1243.28,1506.73,1792.33,2006.94,2430.15,2993.85,3422.55,3809.85,4147.88,4398.46,4853.45,5487.28,6077.65,6553.38,6879.32,7670.44,8015.22,8536.13,8979.19,9414.3],"Guizhou":[144.75,158.44,173.47,198.98,234.14,274.62,321.06,396.83,491.2,540.91,637.73,796.45,964.83,1147.81,1325.79,1514.7,1712.1,1984.36,2187.24,2377.1,2547.24,2771.66,2863.23,2993.21,3150.71,3278.22],"Yunnan":[285.54,303.97,328.1,363.49,437.75,516.42,596.86,716.51,857.28,932.16,1094.94,1365.89,1604.54,1866.11,2048.0,2205.62,2426.92,2723.37,3013.29,3278.65,3508.1,3881.09,4076.67,4256.81,4371.95,4558.72],"Xizang":[16.54,19.6,22.87,26.23,30.16,35.02,41.06,48.36,56.1,62.9,72.54,86.8,100.67,117.4,132.84,148.41,166.87,190.41,215.12,242.34,272.21,298.45,311.01,352.4,388.05,421.83],"Shaanxi":[253.68,282.14,322.06,368.18,443.35,534.69,645.86,785.17,999.22,1117.91,1387.55,1716.86,1985.41,2228.49,2435.3,2483.71,2676.54,3024.67,3379.13,3600.45,3658.71,4240.22,4596.26,4727.17,4930.38,5085.37],"Gansu":[147.67,160.03,172.19,192.18,228.17,268.88,314.5,370.92,431.89,459.03,554.81,679.67,769.14,866.53,940.97,939.73,1001.98,1043.81,1160.18,1247.32,1297.13,1475.9,1607.46,1717.66,1811.55,1905.74],"Qinghai":[37.09,41.57,46.25,51.94,60.86,71.29,83.53,100.81,126.43,131.73,161.5,202.99,233.81,266.25,293.65,313.13,338.63,351.1,389.43,416.19,428.61,479.49,511.64,535.54,551.72,573.47],"Ningxia":[41.42,46.26,50.74,59.03,70.11,82.91,97.66,122.92,160.04,178.84,221.95,277.23,309.97,342.59,367.22,390.04,426.11,464.9,502.18,534.82,561.56,649.25,719.04,746.96,768.03,792.56],"Xinjiang":[191.18,208.18,224.04,263.23,308.51,361.2,422.46,488.83,580.52,593.64,754.84,924.93,1058.57,1200.45,1328.89,1346.91,1404.94,1596.98,1804.55,1940.01,1984.31,2336.21,2580.94,2727.42,2851.12,2986.02]};let yr=2025;const gAt=c=>(c.isProv&&__PTM[c.short]?__PTM[c.short][yr-2000]:c.isProv?(yr<2025?c.cities.reduce((a,x)=>a+((x.gh?x.gh[yr-2019]:0)||0),0):c.gdp):((yr<2025&&c.gh)?c.gh[yr-2019]:c.gdp));
const cagr=c=>{if(c.isProv){const a=c.cities.reduce((s,x)=>s+(x.gh?x.gh[0]:0),0),b=c.cities.reduce((s,x)=>s+(x.gh?x.gdp:0),0);return a>0?(Math.pow(b/a,1/6)-1)*100:null}return(c.gh&&c.gh[0]>0&&c.gdp)?(Math.pow(c.gdp/c.gh[0],1/6)-1)*100:null};
const R_HP=[[45,40,70],[90,60,130],[150,70,140],[210,90,110],[245,150,90],[255,225,140]];
const R_TMP=[[60,90,200],[90,160,220],[170,215,210],[245,225,140],[240,150,80],[200,60,50]];
const R_RAIN=[[200,170,110],[215,205,150],[160,205,170],[80,170,190],[40,110,190],[30,50,150]];
const R_GR=[[150,40,40],[200,110,60],[220,190,110],[150,200,110],[60,170,110],[30,120,160]];

const CV=D.cv||null;
const PERSON='<svg viewBox="0 0 10 22" width="11" height="24"><circle cx="5" cy="3.2" r="2.9"/><path d="M1 9Q1 6.7 3.2 6.7H6.8Q9 6.7 9 9V14.3H7.4V21.6H2.6V14.3H1Z"/></svg>';
function picto(title,sub,labels,colors,vals,nat){const tot=vals.reduce((a,b)=>a+b,0)||1;const raw=vals.map(v=>v/tot*20);const n=raw.map(Math.floor);let r=20-n.reduce((a,b)=>a+b,0);raw.map((v,i)=>[v-n[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,r).forEach(x=>n[x[1]]++);
 const figs=n.flatMap((k,i)=>Array(k).fill(i)).map(i=>`<i title="${labels[i]} ${(vals[i]/tot*100).toFixed(1)}%" style="color:${colors[i]}">${PERSON}</i>`).join('');
 const nb=nat?`<div class="pn"><span>${CV?CV.nat:'All China'}</span><div>${nat.map((v,i)=>`<i style="width:${v}%;background:${colors[i]}"></i>`).join('')}</div></div>`:'';
 const lg=vals.map((v,i)=>{const sh=v/tot*100;let m='';if(nat&&nat[i]>0.5){const q=sh/nat[i];if(q>=1.5)m='<em>▲</em>';else if(q<=0.67)m='<em class="dn">▼</em>'}return `<span><b style="color:${colors[i]}">■</b> ${labels[i]} ${sh.toFixed(sh<10?1:0)}%${m}</span>`}).join('');
 return `<div class="pic"><div class="pt">${title}<small>${sub}</small></div><div class="pf">${figs}</div>${nb}<div class="pl">${lg}</div></div>`}
const AGEL=['0–14 yrs','15–59 yrs','60–64 yrs','65 + yrs'],AGEC=['#9fd6f2','#e9c46a','#d98b4a','#b48ad8'],AGEL3=['0–14 yrs','15–64 yrs','65 + yrs'],AGEC3=['#9fd6f2','#e9c46a','#b48ad8'];
const EMPL=['Farming & fishing','Industry','Construction','Trade, transport & hospitality','Information & communication','Finance & insurance','Real estate','Professional & business services','Public admin, education & health','Arts & other services','贸易运输餐饮与信息','金融地产与商务服务','公共服务与其他'];
const EMPD=[['🌾','Granary'],['⚙️','Industrial Zone'],['🏗','Builders Yard'],['🛍','Market'],['💻','Tech Park'],['🏦','Finance Street'],['🏘','New Town'],['💼','Commercial District'],['🏛','Government Plaza'],['🎭','Theater'],['🛍','Market'],['💼','Commercial District'],['🏛','Government Plaza']];
const EDUL=['University','High school','Middle school','Primary','Other'],EDUC=['#8fd3ff','#7fbf9a','#e9c46a','#d98b4a','#6c7378'];
const INDBL=['Farming','Mining','Manufacturing','Utilities','Construction','Retail & wholesale','Logistics','Hospitality','IT','Finance','Real estate','Business services','R&D & tech','Environment','Personal services','Education','Health','Arts & sports','Government'];
function peopleSec(c){let h='';
 if(c.age)h+=c.age.length===3?picto(CV?CV.age:'Age',CV?CV.ageSub:(D.ageSub||''),CV?CV.agel:AGEL3,AGEC3,c.age,D.nat?D.nat.age:null):picto('Age','2020 census',AGEL,AGEC,c.age,D.nat?D.nat.age:null);
 if(c.edu4)h+=picto('Education'+(c.eduP?' (province data)':''),'education per 100k people',EDUL,EDUC,c.edu4,D.nat?D.nat.edu:null);
 if(c.ph){const ys=(c.phY||[2000,2010,2020]).concat(c.pop&&!c.phY?[2025]:[]),vs=c.ph.concat(c.pop&&!c.phY?[c.pop]:[]),mx=Math.max(...vs);
  h+=`<div class="pic"><div class="pt">${CV?CV.pop:'Population'}<small>${c.phY?ys[0]+' → '+ys[ys.length-1]:'2000 → 2025'}</small></div>${vs.map((v,i)=>`<div class="tb"><span style="width:40px">${ys[i]}</span><div class="b"><div style="width:${v/mx*100}%"></div></div><span class="p" style="width:64px">${fmtW(v)}</span></div>`).join('')}${c.sr?`<div class="kv"><span>Sex ratio (women = 100)</span><span>${c.sr}</span></div>`:''}</div>`}
 return h?`<div class="sec tp"><h4>${CV?CV.people:'People'}</h4>${h}<div class="note">${CV?CV.peopleNote:D.peopleNote||'Data: 2000, 2010 and 2020 censuses and 2025 statistical bulletins, compiled via chinacivmap. ▲▼ = at least 1.5× / at most 0.67× the China share'}</div></div>`:''}
function indSec(c){if(c.emp){const N=D.nat&&D.nat.emp;const rows=c.emp.map((v,i)=>[v,i]).filter(r=>r[0]!=null).sort((a,b)=>b[0]-a[0]);const mx=rows[0][0]||1;return `<div class="sec tw"><h4>${CV?CV.emp:'Jobs by industry'}</h4>${rows.map(([v,i])=>`<div class="tb"><span style="width:96px">${(CV?CV.empl:EMPL)[i]}</span><div class="b"><div style="width:${v/mx*100}%"></div></div><span class="p" style="width:84px">${v.toFixed(1)}%${N&&N[i]>0?` <small style="opacity:.65">×${(v/N[i]).toFixed(1)}</small>`:''}</span></div>`).join('')}<div class="note">${CV?CV.empNote:(D.empNote||'')}</div></div>`}const j=c.job;if(!j||!j.i)return'';const N=D.nat?D.nat.ind:null;const rows=j.i.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,10);const mx=rows[0][0]||1;
 return `<div class="sec tw"><h4>Jobs by industry${c.jobP?' (province data)':''}</h4>${rows.map(([v,i])=>`<div class="tb"><span style="width:62px">${INDBL[i]}</span><div class="b"><div style="width:${v/mx*100}%"></div></div><span class="p" style="width:84px">${v.toFixed(1)}%${N&&N[i]>0?` <small style="opacity:.65">×${(v/N[i]).toFixed(1)}</small>`:''}</span></div>`).join('')}<div class="note">Employed residents by industry (top 10); ×N compares the share with China as a whole. Data: 2020 census long form (10% sample), compiled via chinacivmap</div></div>`}
function simSec(c){if(!c.pop)return'';const hasI=cities.some(x=>x.inc);const pool=cities.filter(x=>x.pop&&x.gdp&&x.kind!=='sar').sort((a,b)=>Math.abs(a.pop-c.pop)-Math.abs(b.pop-c.pop));const top=pool.slice(0,6);if(!top.includes(c))top.unshift(c);
 const f=v=>v==null?'—':v;return `<div class="sec tc"><h4>${CV?CV.simT:(D.simTitle||'Cities of similar size')}</h4><table class="sim"><tr><th>${CV?CV.sim[0]:'Cities'}</th><th>${CV?CV.sim[1]:'Population'}</th><th>${CV?CV.sim[2]:'GDP per capita'}</th>${hasI?'<th>Income</th>':''}<th>${CV?CV.sim[3]:'Growth'}</th></tr>${top.map(x=>{const g=cagr(x);return `<tr ${x===c?'class="me"':`data-k="${cities.indexOf(x)}"`}><td>${x.short}</td><td>${fmtW(x.pop)}</td><td>${x.pc?NUM(x.pc):'—'}</td>${hasI?`<td>${x.inc?NUM(x.inc):'—'}</td>`:''}<td>${g!=null?(g>=0?'+':'')+g.toFixed(1)+'%':'—'}</td></tr>`}).join('')}</table><div class="note">${CV?CV.simN:D.simNote||'Closest by resident population; income = urban disposable income per person; growth = average nominal GDP growth 2019→2025. Tap a row to open that city'}</div></div>`}

const DIST_D=[['💻','Software Park','Software & IT services'],['🌐','Internet Hub','Internet services'],['🔬','Research Institute','R&D'],['🔌','Electronics Works','Electronics manufacturing'],['🚗','Motor City','Car manufacturing'],['🚆','Heavy Works','Rail, ship & aerospace equipment'],['🧵','Textile Mill','Textiles'],['👗','Garment Works','Apparel'],['⛏','Coal Mine','Coal mining'],['🛢','Oil Field','Oil & gas extraction'],['⚗️','Chemical Park','Chemicals'],['💊','Pharma Valley','Pharmaceuticals'],['🔥','Steel Works','Steel'],['⚡','Electrical Works','Electrical machinery'],['🏦','Bank Street','Banking'],['📈','Exchange','Securities & funds'],['🚂','Rail Hub','Rail transport'],['⚓','Harbor','Water transport'],['✈️','Airport Hub','Air transport'],['🎭','Arts Quarter','Arts & culture']];
const DIST_B=[['🌾','Granary'],['⛏','Mine'],['⚙️','Industrial Zone'],['💡','Power Station'],['🏗','Builders Yard'],['🛍','Market'],['📦','Logistics Hub'],['🏨','Resort'],['💻','Tech Park'],['🏦','Finance Street'],['🏘','New Town'],['💼','Commercial District'],['🔬','Science Quarter'],['🌳','Gardens'],['🧺','Neighborhood'],['🎓','Academy'],['🩺','Hospital'],['🎭','Theater'],['🏛','Government Plaza']];
let NATSC=null;function natSc(){if(NATSC)return NATSC;let a=[0,0,0];cities.forEach(c=>{if(c.food&&c.prod&&c.serv){a[0]+=c.food;a[1]+=c.prod;a[2]+=c.serv}});const t=a[0]+a[1]+a[2];return NATSC=a.map(v=>v/t*100)}
function districts(c){if(c._dist)return c._dist;const out=[];const seen=new Set();const push=o=>{if(seen.has(o.e)||out.length>=4)return;seen.add(o.e);out.push(o)};
 if(CV){if(c.emp&&D.nat&&D.nat.emp)c.emp.map((v,i)=>[v!=null&&D.nat.emp[i]?v/D.nat.emp[i]:0,i,v]).filter(a=>a[0]>=1.2&&a[2]>=2).sort((a,b)=>b[0]-a[0]).forEach(([q,i,v])=>push({e:EMPD[i][0],n:CV?CV.empd[i]:EMPD[i][1],x:q,d:CV?CV.dd.replace('{s}',CV.empl[i]).replace('{v}',v.toFixed(1)).replace('{n}',D.nat.emp[i].toFixed(1)):`${EMPL[i]} jobs: ${v.toFixed(1)}%, China ${D.nat.emp[i].toFixed(1)}%`}));
  if(c.tpc&&D.nat.tpc&&c.tpc/D.nat.tpc>=1.5)push({e:'🏨',n:CV?CV.tour:'Resort',x:c.tpc/D.nat.tpc,d:CV?CV.tourD.replace('{v}',c.tpc.toFixed(1)).replace('{n}',D.nat.tpc.toFixed(1)):`Tourist nights per resident: ${c.tpc.toFixed(1)} , national ${D.nat.tpc.toFixed(1)} `});
  return c._dist=out}
 if(c.job&&!c.jobP){(c.job.t||[]).forEach(([k,v,n])=>push({e:DIST_D[k][0],n:DIST_D[k][1],x:v/n,d:`${DIST_D[k][2]} jobs: ${v}%, China ${n}%`}));
  if(c.job.i&&D.nat)c.job.i.map((v,i)=>[v/D.nat.ind[i],i,v]).filter(a=>a[0]>=1.3&&a[2]>=2).sort((a,b)=>b[0]-a[0]).forEach(([q,i,v])=>push({e:DIST_B[i][0],n:DIST_B[i][1],x:q,d:`${INDBL[i]} jobs: ${v.toFixed(1)}%, China ${D.nat.ind[i].toFixed(1)}%`}))}
 else if(c.sc){const N=natSc();[[0,'🌾','Granary','Primary sector',1.4],[1,'⚙️','Industrial Zone','Secondary sector',1.12],[2,'💼','Commercial District','Tertiary sector',1.08]].forEach(([i,e,n,l,th])=>{const q=c.sc[i]/N[i];if(q>=th)push({e,n,x:q,d:`${l} share of GDP ${c.sc[i]}%, China ${N[i].toFixed(1)}%`})})}
 {if(!window.__natPat){let P=0,Q=0;cities.forEach(x=>{if(x.pat&&x.pop){P+=x.pat;Q+=x.pop}});window.__natPat=Q?P/Q:0}const np=window.__natPat;if(c.pat&&c.pop&&np){const q=c.pat/c.pop/np;if(q>=2)push({e:'💡',n:'Innovation District',x:q,d:`Invention patents per 10k people ${(c.pat/c.pop).toFixed(1)} , China ${np.toFixed(1)} `})}}
 if((c.gx||0)>=1)push({e:'🧪',n:'High-tech Zone',x:null,d:`${c.gx}  national high-tech zones`});
 if((c.sy||0)>=2)push({e:'🎓',n:'University Town',x:null,d:`${c.sy}  Double First-Class universities`});
 if((c.wh||0)>=1||(c.a5||0)>=3)push({e:'🏯',n:'Heritage Site',x:null,d:`${c.a5||0}  5A tourist sites · ${c.wh||0}  World Heritage sites`});
 return c._dist=out}
const DDIR=[[-0.5,1],[0.5,1],[-1.5,1],[1.5,1],[0,2],[-1,2]];
function drawDistricts(c){const ds=districts(c);if(!ds.length||c.hex<0)return;const s=view.s;const[x0,y0]=hc(c.hex);const hs=R*s;
 const kk=Math.max(1,Math.ceil(125/(HW*s)));ctx.save();ds.forEach((d,i)=>{const[dx,dy]=DDIR[i];const x=x0+dx*HW*kk,y=y0+dy*VH*kk;const X=sx(x),Y=sy(y);
  ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(255,226,140,.85)';ctx.lineWidth=1.6;ctx.beginPath();hexPath(ctx,X,Y,s,1);ctx.stroke();ctx.setLineDash([]);
  const b=Math.max(24,Math.min(60,hs*0.9));ctx.fillStyle='rgba(18,40,46,.92)';rr(X-b/2,Y-b/2-4,b,b,b*0.22);ctx.fill();ctx.strokeStyle='#e9c46a';ctx.lineWidth=1.6;rr(X-b/2,Y-b/2-4,b,b,b*0.22);ctx.stroke();
  ctx.font=`${Math.round(b*0.6)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.e,X,Y-3);
  const t=d.n+(d.x?` ×${d.x.toFixed(1)}`:'');const fs=Math.max(11,Math.min(14,hs*0.24));ctx.font=`700 ${fs}px sans-serif`;const tw=ctx.measureText(t).width+12;const ty=Y+b/2;
  ctx.fillStyle='rgba(30,22,8,.92)';rr(X-tw/2,ty-1,tw,fs+6,(fs+6)/2);ctx.fill();ctx.strokeStyle='rgba(233,196,106,.7)';ctx.lineWidth=1;rr(X-tw/2,ty-1,tw,fs+6,(fs+6)/2);ctx.stroke();ctx.fillStyle='#ffe7a3';ctx.fillText(t,X,ty+fs/2+2)});ctx.restore()}
function distSec(c){const ds=districts(c);if(!ds.length)return'';return `<div class="sec"><h4>${CV?CV.dist:'City districts'}</h4>${ds.map(d=>`<div class="wd"><i>${d.e}</i><div><b>${d.n}${d.x?` <span style="color:#9fe07a;font-weight:400">×${d.x.toFixed(1)}</span>`:''}</b><small>${d.d}</small></div></div>`).join('')}<div class="note">${CV?CV.distNote:`Zoom in to see the districts standing on the hexes around the city; positions are schematic, not where the jobs are. ×N = the share compared with China as a whole${c.emp?'':(c.jobP||!c.job?'; no census industry data for this city, so districts come from its economic structure':'')}`}</div></div>`}
let CTAB='ov';
function cityTabs(c){const kids=[...panel.children];const first=kids.findIndex(e=>e.classList.contains('sec')&&e.querySelector('h4'));if(first<0)return;
 const add=document.createElement('div');add.innerHTML=distSec(c).replace('<div class="sec">','<div class="sec td">')+peopleSec(c)+indSec(c)+simSec(c);
 const G={ov:[],pp:[],ec:[],ct:[],cp:[]};
 kids.slice(first).forEach(e=>{if(e.querySelector('#ctyBox'))G.ct.push(e);else if(e.classList.contains('tj'))G.pp.push(e);else if(e.classList.contains('te'))G.ec.push(e);else G.ov.push(e)});
 [...add.children].forEach(e=>{if(e.classList.contains('tp'))G.pp.unshift(e);else if(e.classList.contains('tw'))G.ec.push(e);else if(e.classList.contains('tc'))G.cp.push(e);else if(e.classList.contains('td'))G.ov.unshift(e)});
 const L=CV?CV.tabs:{ov:'Overview',pp:'People',ec:'Economy',ct:'Districts',cp:'Compare'};const keys=Object.keys(G).filter(k=>G[k].length);if(!keys.includes(CTAB))CTAB='ov';
 const bar=document.createElement('div');bar.className='ctabs';bar.innerHTML=keys.map(k=>`<button data-t="${k}" class="${k===CTAB?'on':''}">${L[k]}</button>`).join('');
 const ref=kids[first];panel.insertBefore(bar,ref);
 keys.forEach(k=>{const w=document.createElement('div');w.dataset.tab=k;w.style.display=k===CTAB?'':'none';G[k].forEach(e=>w.appendChild(e));panel.insertBefore(w,ref&&ref.parentNode===panel?ref:null)});
 bar.querySelectorAll('button').forEach(b=>b.onclick=()=>{CTAB=b.dataset.t;bar.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));panel.querySelectorAll('[data-tab]').forEach(w=>w.style.display=w.dataset.tab===CTAB?'':'none');if(!REC)T('城市标签',{标签:L[CTAB]})});
 panel.querySelectorAll('table.sim tr[data-k]').forEach(r=>r.onclick=()=>{const x=cities[+r.dataset.k];openCity(x);fly(x)})}
const JOBL=['🔬 Scientists','⚙️ Workers','💰 Merchants','📜 Officials','🧑‍💼 Other professionals','🎭 Culture','🩺 Doctors','🌾 Farmers'],JOBC=['#8fd3ff','#d98b4a','#f0c24a','#b48ad8','#7fbf9a','#f0a6c8','#ff7b7b','#a8c76a'];
const INDL=['Software & IT services','Internet services','R&D','Electronics manufacturing','Car manufacturing','Rail, ship & aerospace equipment','Textiles','Apparel','Coal mining','Oil & gas extraction','Chemicals','Pharmaceuticals','Steel','Electrical machinery','Banking','Securities & funds','Rail transport','Water transport','Air transport','Arts & culture'];
function jobSec(c){const j=c.job,pv=!!c.jobP;if(!j)return'';
 const bar=j.c.map((v,i)=>v>0?`<i title="${JOBL[i]} ${(v*100).toFixed(1)}%" style="display:inline-block;height:12px;width:${v*100}%;background:${JOBC[i]}"></i>`:'').join('');
 const leg=j.c.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,5).map(([v,i])=>`<span style="white-space:nowrap"><b style="color:${JOBC[i]}">■</b> ${JOBL[i]} ${(v*100).toFixed(1)}%</span>`).join('');
 const sp=(j.t||[]).map(([k,v,n])=>`<div class="kv"><span>${INDL[k]}</span><span>${v}% (China ${n}% · ${(v/n).toFixed(1)} ×)</span></div>`).join('');
 return `<div class="sec tj"><h4>Citizens${pv?' (province data)':''}</h4>${picto('Occupations','employed residents',JOBL,JOBC,j.c.map(v=>v*100),D.nat?D.nat.cit.map(v=>v*100):null)}${j.s?`<div class="kv"><span>Scientists, engineers & IT staff</span><span>1 in every ${Math.round(j.s)} workers</span></div>`:''}${sp?`<div style="font-size:12px;opacity:.7;margin-top:6px">Signature industries (share of jobs well above China average)</div>${sp}`:''}<div style="font-size:11px;opacity:.55;margin-top:4px">Data: 7th National Census long form (10% sample, 2020)${pv?'; not published for this city, showing its province':''}, compiled via chinacivmap</div></div>`}
const LENS={
 terrain:{t:'Terrain',col:k=>TCOL[TER[k]]},
 gdp:{t:'GDP (gold output)',val:c=>gAt(c),log:true,ramp:R_GOLD,unit:v=>fmtG(v)},
 hp:{t:'Housing price',val:c=>c.isProv?null:(c.hp!=null?c.hp:(c.hpBand?863:null)),log:true,ramp:R_HP,unit:v=>'$'+NUM(v)+'/m²'},
 tmp:{t:'Mean annual temperature (°C)',val:c=>c.isProv?null:(c.clim?c.clim[0]:null),log:false,ramp:R_TMP,unit:v=>v.toFixed(1)+'℃',neg:true},
 pre:{t:'Annual rainfall (mm)',val:c=>c.isProv?null:(c.clim?c.clim[1]:null),log:true,ramp:R_RAIN,unit:v=>Math.round(v)+'mm'},
 gr:{t:'GDP average nominal growth 2019→2025',val:c=>cagr(c),log:false,ramp:R_GR,unit:v=>v.toFixed(1)+'%'},
 density:{t:'Population density (per km²)',val:c=>c.dens,log:true,ramp:R_POP,unit:v=>Math.round(v).toLocaleString()},
 pc:{t:'GDP per capita (USD)',val:c=>c.pc,log:false,ramp:R_PC,unit:v=>'$'+NUM(v)},
 food:{t:'Food (primary sector)',val:c=>c.food,log:true,ramp:[[40,45,20],[90,110,30],[150,175,50],[205,220,90],[245,250,180]],unit:v=>fmtG(v)},
 prod:{t:'Production (industry + construction)',val:c=>c.prod,log:true,ramp:[[45,30,25],[110,55,30],[180,90,40],[230,140,60],[255,215,150]],unit:v=>fmtG(v)},
 tech:{t:'Tech',val:c=>c.tech||null,log:true,ramp:[[30,40,70],[40,90,150],[60,160,210],[150,230,255],[235,250,255]],unit:v=>level==='prov'?NUM(v):Math.round(v)+' '},
 cult:{t:'Culture',val:c=>c.cult||null,log:true,ramp:[[50,25,45],[110,40,90],[180,70,120],[235,130,120],[255,220,170]],unit:v=>Math.round(v)+' '},
 inc:{t:'Income',val:c=>c.inc,log:false,ramp:R_PC,unit:v=>'$'+NUM(v)},
 urb:{t:'Urbanization (%)',val:c=>c.urb,log:false,ramp:R_POP,unit:v=>Math.round(v)+'%'},
 fis:{t:'Fiscal (general public budget revenue 2025)',val:c=>c.fis,log:true,ramp:R_GOLD,unit:v=>fmtG(v)},
 edu:{t:'University-educated (per 100k people, 2020 census)',val:c=>c.edu,log:false,ramp:[[30,40,70],[40,90,150],[60,160,210],[150,230,255],[235,250,255]],unit:v=>Math.round(v).toLocaleString()},
 bed:{t:'Healthcare (hospital beds per 1,000 people)',val:c=>c.bed,log:false,ramp:[[40,30,40],[110,40,60],[190,70,80],[240,140,120],[255,220,200]],unit:v=>v.toFixed(1)+' beds'},
 elev:{t:'Elevation (m)',col:k=>{if(TER[k]<=1)return TCOL[TER[k]];if(TER[k]===12)return TCOL[12];return ramp(R_EL,Math.pow(ELV[k]*10/6000,0.8))}},
};
for(const key of['gdp','density','pc','food','prod','tech','cult','inc','urb','fis','edu','bed','gr','hp','tmp','pre']){const L=LENS[key];const vs=cities.map(L.val).filter(v=>v!=null&&(key==='gr'||key==='tmp'||v>0)).sort((a,b)=>a-b);L.min=vs[Math.floor(vs.length*0.02)];L.max=vs[Math.min(vs.length-1,Math.floor(vs.length*0.98))];if(key==='tech'||key==='cult'){L.min=1;L.max=vs[vs.length-1]}
 L.norm=v=>L.log?(Math.log(v)-Math.log(L.min))/(Math.log(L.max)-Math.log(L.min)):(v-L.min)/(L.max-L.min);
 {const pv=PVm.map(L.val).filter(v=>v!=null&&v>0).sort((a,b)=>a-b);L.pmin=pv[0];L.pmax=pv[pv.length-1];if(key==='tech'||key==='cult')L.pmin=Math.max(1,L.pmin)}
 L.pnorm=v=>L.log?(Math.log(v)-Math.log(L.pmin))/(Math.log(L.pmax)-Math.log(L.pmin)):(v-L.pmin)/(L.pmax-L.pmin);
 L.col=k=>{const t=TER[k];if(t<=1||t===12)return TCOL[t];if(level==='prov'){const q=PROV[k];const P=q>=0?PV[q]:null;const v=P?L.val(P):null;if(v==null||v<=0)return'#3a3f47';return ramp(L.ramp,Math.max(0,Math.min(1,L.pnorm(v))))}const p=PREF[k];const c=p>=0?prefCity[p]:null;const v=c?L.val(c):null;if(v==null)return'#3a3f47';return ramp(L.ramp,L.norm(v))}}
let lens='terrain',showHSR=false,showWD=false;
// ---------- view ----------
const cv=document.getElementById('map'),ctx=cv.getContext('2d');let W=0,H=0,DPR=1;
let view={s:0.2,cx:0,cy:0};
let OX=0,OY=0,REC=false;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);if(REC){H=innerHeight;W=Math.round(Math.min(innerWidth,H*9/16));OX=Math.round((innerWidth-W)/2);OY=0;DPR=Math.max(DPR,Math.min(3,1080/W))}else{W=innerWidth;H=innerHeight;OX=0;OY=0}cv.style.left=OX+'px';cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*DPR;cv.height=H*DPR;if(typeof recLayout==='function')recLayout();draw()}
function fit(){const b=[-2700,-5300,2200,-1100];// approx China bbox in proj km (x: west/east, y)
 let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;D.nationLines.forEach(r=>r.forEach(p=>{if(p[0]<minx)minx=p[0];if(p[0]>maxx)maxx=p[0];if(p[1]<miny)miny=p[1];if(p[1]>maxy)maxy=p[1]}));
 view.cx=(minx+maxx)/2;view.cy=(miny+maxy)/2;view.s=Math.min((W-40)/(maxx-minx),(H-140)/(maxy-miny));view.min=view.s*0.7;
 if((W<=900||W<=1000&&(H<=480||H>=W))){const cs=D.cities.filter(c=>c.lat>17.5);const xs=cs.map(c=>c.x),ys=cs.map(c=>c.y);const x0=Math.min(...xs)-230,x1=Math.max(...xs)+170,y0=Math.min(...ys)-150,y1=Math.max(...ys)+120;view.s=Math.min((W-16)/(x1-x0),(H-(H<=480?150:200))/(y1-y0));view.cx=(x0+x1)/2;view.cy=(y0+y1)/2+(H<=480?15:90)/view.s;view.min=view.s*0.6}}
const sx=x=>(x-view.cx)*view.s+W/2,sy=y=>(y-view.cy)*view.s+H/2;
const wx=X=>(X-W/2)/view.s+view.cx,wy=Y=>(Y-H/2)/view.s+view.cy;
// ---------- hex path ----------
const HX=[],HY=[];for(let a=0;a<6;a++){const t=Math.PI/180*(60*a-30);HX.push(Math.cos(t)*R);HY.push(Math.sin(t)*R)}
function hexPath(c,x,y,s,shrink){const r=shrink||1;c.moveTo(x+HX[0]*s*r,y+HY[0]*s*r);for(let a=1;a<6;a++)c.lineTo(x+HX[a]*s*r,y+HY[a]*s*r);c.closePath()}
function rnd(k,n){let x=Math.sin(k*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)}
// ---------- cached base layer ----------
const BS=0.5;const cache={};
function buildCache(L){const w=Math.ceil(COLS*HW*BS+HW*BS),h=Math.ceil(ROWS*VH*BS+R*BS*2);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const groups={};for(let k=0;k<N;k++){const col=URB[k]&&L==='terrain'?'#b9a585':LENS[L].col(k);(groups[col]||(groups[col]=[])).push(k)}
 for(const col in groups){g.fillStyle=col;g.beginPath();let n=0;for(const k of groups[col]){const[x,y]=hc(k);hexPath(g,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,1.04);if(++n%400===0){g.fill();g.beginPath()}}g.fill()}
 if(L==='terrain'||L==='elev'){const ks=[];for(let k=0;k<N;k++)if(SH[k])ks.push(k);shadeHexes(g,ks,k=>{const[x,y]=hc(k);return[(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS]},BS,1.15)}
 // subtle grid inside china
 g.strokeStyle='rgba(0,0,0,0.10)';g.lineWidth=0.5;g.beginPath();{let n=0;for(let k=0;k<N;k++){if(PREF[k]<0)continue;const[x,y]=hc(k);hexPath(g,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,1);if(++n%400===0){g.stroke();g.beginPath()}}}g.stroke();
 return c}
function getCache(L){const key=L+(L==='terrain'||L==='elev'?'':'|'+level)+(L==='gdp'?'|'+yr:'');return cache[key]||(cache[key]=buildCache(L))}
// ---------- decorations ----------
function deco(k,x,y,s){const t=TER[k];const hs=R*s;if(URB[k]){drawCity(k,x,y,hs);return}
 ctx.save();
 if(t===9||t===10){const n=2;for(let i=0;i<n;i++){const ox=(i-0.5)*hs*0.62+(rnd(k,i)-0.5)*hs*0.2,oy=hs*0.18+(rnd(k,i+3)-0.5)*hs*0.2;const w=hs*(0.55+rnd(k,i+5)*0.25),h=hs*(0.7+rnd(k,i+7)*0.3);
   ctx.fillStyle=t===10?'#c9d3da':'#6f6455';ctx.beginPath();ctx.moveTo(x+ox-w/2,y+oy);ctx.lineTo(x+ox,y+oy-h);ctx.lineTo(x+ox+w/2,y+oy);ctx.fill();
   ctx.fillStyle=t===10?'#ffffff':'#4f463b';ctx.beginPath();ctx.moveTo(x+ox,y+oy-h);ctx.lineTo(x+ox+w/2,y+oy);ctx.lineTo(x+ox+w*0.12,y+oy);ctx.fill();
   ctx.fillStyle='#f4f7fa';ctx.beginPath();ctx.moveTo(x+ox-w*0.16,y+oy-h*0.68);ctx.lineTo(x+ox,y+oy-h);ctx.lineTo(x+ox+w*0.16,y+oy-h*0.68);ctx.lineTo(x+ox+w*0.04,y+oy-h*0.6);ctx.lineTo(x+ox-w*0.05,y+oy-h*0.66);ctx.fill()}}
 else if(t===5||t===6){for(let i=0;i<4;i++){const ox=(rnd(k,i)-0.5)*hs*1.1,oy=(rnd(k,i+9)-0.5)*hs*0.9;const r=hs*(0.17+rnd(k,i+2)*0.08);
   ctx.fillStyle='#2f5a2a';ctx.beginPath();ctx.moveTo(x+ox,y+oy-r*2.1);ctx.lineTo(x+ox+r,y+oy+r*0.4);ctx.lineTo(x+ox-r,y+oy+r*0.4);ctx.fill();ctx.fillStyle=t===6?'#4f9a55':'#3f7a37';ctx.beginPath();ctx.moveTo(x+ox,y+oy-r*2.1);ctx.lineTo(x+ox+r*0.2,y+oy+r*0.4);ctx.lineTo(x+ox-r,y+oy+r*0.4);ctx.fill()}}
 else if(t===4){ctx.strokeStyle='rgba(60,70,35,.55)';ctx.lineWidth=Math.max(1,hs*0.06);for(let i=0;i<2;i++){const ox=(i-0.5)*hs*0.7,oy=hs*0.15*(i?-1:1);ctx.beginPath();ctx.arc(x+ox,y+oy+hs*0.2,hs*0.32,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}}
 else if(t===7){ctx.strokeStyle='rgba(160,125,70,.55)';ctx.lineWidth=Math.max(1,hs*0.05);for(let i=0;i<3;i++){const oy=(i-1)*hs*0.35;ctx.beginPath();ctx.moveTo(x-hs*0.5,y+oy);ctx.quadraticCurveTo(x-hs*0.15,y+oy-hs*0.18,x+hs*0.1,y+oy);ctx.quadraticCurveTo(x+hs*0.3,y+oy+hs*0.12,x+hs*0.5,y+oy-hs*0.04);ctx.stroke()}}
 else if(t===2){ctx.strokeStyle='rgba(95,120,40,.45)';ctx.lineWidth=Math.max(1,hs*0.045);const a=rnd(k,1)>0.5?0.5:-0.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(x-hs*0.55,y+i*hs*0.2+a*hs*0.2);ctx.lineTo(x+hs*0.55,y+i*hs*0.2-a*hs*0.2);ctx.stroke()}}
 else if(t===3||t===8){ctx.strokeStyle=t===3?'rgba(110,130,50,.6)':'rgba(120,110,80,.6)';ctx.lineWidth=Math.max(1,hs*0.04);for(let i=0;i<5;i++){const ox=(rnd(k,i)-0.5)*hs*1.1,oy=(rnd(k,i+4)-0.5)*hs*0.9;ctx.beginPath();ctx.moveTo(ox+x-hs*0.06,oy+y);ctx.lineTo(ox+x,oy+y-hs*0.14);ctx.lineTo(ox+x+hs*0.06,oy+y);ctx.stroke()}}
 else if(t===1||t===0||t===11){ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=Math.max(1,hs*0.04);ctx.beginPath();const oy=(rnd(k,2)-0.5)*hs*0.6;ctx.moveTo(x-hs*0.35,y+oy);ctx.quadraticCurveTo(x-hs*0.17,y+oy-hs*0.1,x,y+oy);ctx.quadraticCurveTo(x+hs*0.17,y+oy+hs*0.1,x+hs*0.35,y+oy);ctx.stroke()}
 ctx.restore()}
function box(x,y,w,h,f,sd,tp){const d=w*0.42;ctx.fillStyle=sd;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2+d,y-d*0.55);ctx.lineTo(x+w/2+d,y-h-d*0.55);ctx.lineTo(x+w/2,y-h);ctx.fill();ctx.fillStyle=f;ctx.fillRect(x-w/2,y-h,w,h);ctx.fillStyle=tp;ctx.beginPath();ctx.moveTo(x-w/2,y-h);ctx.lineTo(x-w/2+d,y-h-d*0.55);ctx.lineTo(x+w/2+d,y-h-d*0.55);ctx.lineTo(x+w/2,y-h);ctx.fill()}
const BPAL=[['#e9dcc0','#a88e64','#f6ecd6'],['#d6c3a0','#96794f','#eadbbd'],['#c9d3dc','#7f8e9c','#e4ebf1'],['#e2c9a6','#a07850','#f1dfc4']];
function drawCity(k,x,y,hs){ctx.save();const t=UT[k],ctr=URB[k]===2;const n=[4,5,6,7,9][t]+(ctr?3:0),hm=[0.32,0.45,0.62,0.85,1.1][t]*(ctr?1.25:0.85);
 ctx.fillStyle='rgba(60,45,25,.28)';ctx.beginPath();hexPath(ctx,x,y,hs/R,0.82);ctx.fill();
 const bs=[];for(let i=0;i<n;i++){const ox=(rnd(k,i)-0.5)*hs*1.05,oy=hs*0.42+(rnd(k,i+3)-0.5)*hs*0.62,w=hs*(0.15+rnd(k,i+1)*0.11)*(t>=3?0.9:1),h=hs*(0.16+rnd(k,i+2)*hm)*(1-Math.abs(ox)/hs*0.5);bs.push([oy,ox,w,h,i])}
 bs.sort((a,b)=>a[0]-b[0]).forEach(([oy,ox,w,h,i])=>{const P=BPAL[(k+i)%4];box(x+ox,y+oy-hs*0.25,w,h,P[0],P[1],P[2]);if(h>hs*0.35){ctx.fillStyle='rgba(255,226,140,.75)';const fl=Math.min(6,Math.floor(h/(hs*0.12)));for(let r=1;r<fl;r++)ctx.fillRect(x+ox-w*0.32,y+oy-hs*0.25-h+r*h/fl,w*0.64,Math.max(1,hs*0.022))}});
 if(ctr&&t>=3){const tx=x+hs*0.05,ty=y+hs*0.12,th=hs*(t===4?1.75:1.35),tw=hs*0.13;box(tx,ty,tw,th,'#dfe8ef','#8797a5','#f4f8fb');ctx.strokeStyle='#dfe8ef';ctx.lineWidth=Math.max(1,hs*0.03);ctx.beginPath();ctx.moveTo(tx+tw*0.2,ty-th-tw*0.2);ctx.lineTo(tx+tw*0.2,ty-th-hs*0.3);ctx.stroke()}
 ctx.restore()}
// ---------- draw ----------
let raf=0;function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(!window.__baseWait)render()})}
function poly(rings,close){for(const r of rings){ctx.moveTo(sx(r[0][0]),sy(r[0][1]));for(let i=1;i<r.length;i++)ctx.lineTo(sx(r[i][0]),sy(r[i][1]));if(close)ctx.closePath()}}
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#1d3f5e';ctx.fillRect(0,0,W,H);
 const s=view.s;const L=(lens==='hsr')?'terrain':lens;
 if(s<((L==='terrain'&&window.__liveS)||1.3)){const c=getCache(L);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,sx(M.minx-HW/2),sy(M.miny-R),c.width/BS*s,c.height/BS*s)}
 else{const x0=wx(-HW*s),x1=wx(W+HW*s),y0=wy(-R*s*2),y1=wy(H+R*s*2);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH));const i0=Math.max(0,Math.floor((x0-M.minx)/HW)-1),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW));
  const groups={};for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;const col=URB[k]&&L==='terrain'?'#b9a585':LENS[L].col(k);(groups[col]||(groups[col]=[])).push(k)}
  for(const col in groups){ctx.fillStyle=col;ctx.beginPath();let n=0;for(const k of groups[col]){const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1.01);if(++n%400===0){ctx.fill();ctx.beginPath()}}ctx.fill()}
  {const vis=[];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i,t=TER[k];if(t!==0&&t!==1&&t!==11&&t!==12)vis.push(k)}const pos=k=>{const[x,y]=hc(k);return[sx(x),sy(y)]};if((L==='terrain'&&!window.__W)||L==='elev')shadeHexes(ctx,vis,pos,s,1);if(R*s>7&&!(L==='terrain'&&window.__W))bevelHexes(ctx,vis,pos,s)}
  ctx.strokeStyle=(L==='terrain'&&window.__W)?'rgba(0,0,0,0.05)':'rgba(0,0,0,0.16)';ctx.lineWidth=1;ctx.beginPath();{let n=0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(PREF[k]<0)continue;const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1);if(++n%400===0){ctx.stroke();ctx.beginPath()}}}ctx.stroke();
  if(L==='terrain'&&R*s<=9&&window.__gp)window.__gp(s);if(L==='terrain'&&R*s>9){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(TER[k]===12)continue;const[x,y]=hc(k);deco(k,sx(x),sy(y),s)}}
  else if(R*s>9){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(URB[k]){const[x,y]=hc(k);drawCity(k,sx(x),sy(y),R*s)}}}
 }
 if(window.__civ)window.__civ(L);if(window.__cfill)window.__cfill(L);drawRivers(L);
 // prefecture borders
 if(s>0.9){ctx.strokeStyle='rgba(255,245,220,.22)';ctx.lineWidth=0.8;ctx.setLineDash([3,3]);ctx.beginPath();D.prefLines.forEach(r=>poly(r,!window.__natOpen));ctx.stroke();ctx.setLineDash([])}
 if(s>1.25){if(!CTY)loadCounties();else drawCounties(s)}
 if(showAP||lens==='ap')drawAirports(s);
 // province borders
 if(!(window.__provB&&window.__provB(s))){ctx.strokeStyle='rgba(20,15,8,.55)';ctx.lineWidth=Math.min(5,Math.max(2,s*3.2));ctx.beginPath();D.provLines.forEach(p=>poly(p.rings,true));ctx.stroke();
 ctx.strokeStyle='rgba(245,230,190,.75)';ctx.lineWidth=Math.min(2,Math.max(1,s*1.4));ctx.beginPath();D.provLines.forEach(p=>poly(p.rings,true));ctx.stroke();}
 // national border
 ctx.strokeStyle='rgba(120,20,20,.55)';ctx.lineWidth=Math.min(12,Math.max(5,s*10));ctx.beginPath();poly(D.nationLines,!window.__natOpen);ctx.stroke();
 ctx.strokeStyle='#e0b85a';ctx.lineWidth=Math.min(4,Math.max(2,s*3));ctx.beginPath();poly(D.nationLines,!window.__natOpen);ctx.stroke();
 {const T=D.jdLines.filter(o=>o.t===1).map(o=>o.p),O=D.jdLines.filter(o=>o.t!==1).map(o=>o.p);ctx.lineCap='round';ctx.strokeStyle='rgba(120,20,20,.7)';ctx.lineWidth=Math.min(7,Math.max(3.2,s*6));ctx.beginPath();poly(T,false);ctx.stroke();ctx.strokeStyle='#e0b85a';ctx.lineWidth=Math.min(4,Math.max(1.8,s*3));ctx.beginPath();poly(T,false);ctx.stroke();
  ctx.setLineDash([Math.max(4,s*8),Math.max(3,s*5)]);ctx.strokeStyle='#e0b85a';ctx.lineWidth=Math.min(2.5,Math.max(1.2,s*2));ctx.beginPath();poly(O,false);ctx.stroke();ctx.setLineDash([])}
 // HSR
 if(showHSR||lens==='hsr')drawRail();
 // labels: provinces at low zoom
 if(s<0.9&&!(level==='prov'&&s<0.75)){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.max(11,Math.min(18,s*40))}px "Noto Serif SC","Songti SC",serif`;D.provLines.forEach(p=>{const c=provCenter[p.name];if(!c)return;const X=sx(c[0]),Y=sy(c[1]);ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.strokeText(p.name.replace(/(省|市|自治区|维吾尔|壮族|回族|特别行政区)/g,''),X,Y+22);ctx.fillStyle='rgba(255,244,214,.85)';ctx.fillText(p.name.replace(/(省|市|自治区|维吾尔|壮族|回族|特别行政区)/g,''),X,Y+22)})}
 if(sel&&!window.__W){const c=sel;const[x,y]=hc(c.hex);ctx.strokeStyle=sel2?'#f2c94c':'#fff3c4';ctx.lineWidth=3;ctx.beginPath();hexPath(ctx,sx(x),sy(y),s,1.3);ctx.stroke()}
 if(selP){const pl=D.provLines.find(p=>p.name===selP.name);if(pl){ctx.save();ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=7;ctx.beginPath();poly(pl.rings,true);ctx.stroke();ctx.strokeStyle='#ffe28a';ctx.lineWidth=3;ctx.beginPath();poly(pl.rings,true);ctx.stroke();ctx.restore()}}
 if(sel2){const[x,y]=hc(sel2.hex);ctx.strokeStyle='#5ec8f5';ctx.lineWidth=3;ctx.beginPath();hexPath(ctx,sx(x),sy(y),s,1.3);ctx.stroke()}
 if(window.__fog)window.__fog();if(GAME&&GAME.hide){flagRects=[];drawGameDots()}else if(level==='prov'&&view.s<0.75&&!sel)drawProvFlags();else drawFlags();if(window.__postFlags)window.__postFlags();if(sel&&!sel2&&!GAME&&s>=1.5)drawDistricts(sel);
}
// ---------- rivers ----------
const RLAB=(()=>{const best={};D.rivers.forEach(r=>{if(!r.n)return;let len=0;for(let i=1;i<r.pts.length;i++)len+=Math.hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);if(!best[r.n]||len>best[r.n].len)best[r.n]={len,r}});
 return Object.values(best).map(({len,r})=>{let acc=0,i=1;for(;i<r.pts.length;i++){acc+=Math.hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);if(acc>=len/2)break}i=Math.min(i,r.pts.length-1);const p0=r.pts[i-1],p1=r.pts[i];let ang=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;return{n:r.n,rk:r.r,x:(p0[0]+p1[0])/2,y:(p0[1]+p1[1])/2,ang,len}})})();
function flagHit(X,Y){return (typeof flagRects!=="undefined"?flagRects:[]).some(r=>X>r[0]-30&&X<r[2]+30&&Y>r[1]-14&&Y<r[3]+14)}
function drawRail(){const s=view.s;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const R1=D.rail.filter(r=>r.k===1),R2=s>0.3?D.rail.filter(r=>r.k===2):[];
 const pass=(arr,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();arr.forEach(r=>poly([r.pts],false));ctx.stroke()};
 const w1=Math.min(7.5,Math.max(3.2,2.8+s*3)),w2=w1*0.6;
 pass(R2,w2+2.4,'rgba(50,10,10,.55)');pass(R1,w1+2.8,'rgba(50,10,10,.6)');
 pass(R2,w2,'#e9b949');pass(R1,w1,'#ffd35a');
 ctx.setLineDash([Math.max(3,w1*1.6),Math.max(3,w1*1.6)]);pass(R1,Math.max(1,w1*0.38),'rgba(120,40,20,.9)');ctx.setLineDash([]);
 if(s>0.12){ctx.textAlign='center';ctx.textBaseline='middle';const fs=Math.round(Math.max(11,Math.min(15,10+s*2)));ctx.font=`700 ${fs}px "Noto Sans SC","PingFang SC",sans-serif`;const placed=[];const sp=s<0.3?380:s<0.6?300:s<1.2?340:420;const accN={};
  (s>0.55?D.rail:R1).forEach(r=>{let acc=accN[r.n]??sp*0.5;for(let k=1;k<r.pts.length;k++){const x0=sx(r.pts[k-1][0]),y0=sy(r.pts[k-1][1]),x1=sx(r.pts[k][0]),y1=sy(r.pts[k][1]);const d=Math.hypot(x1-x0,y1-y0);acc+=d;if(acc<sp||d<6)continue;acc=0;const X=(x0+x1)/2,Y=(y0+y1)/2;if(X<20||X>W-20||Y<60||Y>H-60)continue;if(placed.some(p=>Math.hypot(p[0]-X,p[1]-Y)<(p[2]===r.n?sp*0.8:90))||flagHit(X,Y))continue;placed.push([X,Y,r.n]);let ang=Math.atan2(y1-y0,x1-x0);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;ctx.save();ctx.translate(X,Y);ctx.rotate(ang);const t='🚄 '+r.n;ctx.lineWidth=3.5;ctx.strokeStyle='rgba(40,8,8,.85)';ctx.strokeText(t,0,-w1-8);ctx.fillStyle='#ffe28a';ctx.fillText(t,0,-w1-8);ctx.restore()}accN[r.n]=acc})}
 ctx.restore()}
function drawRivers(L){const s=view.s;const maxR=s<0.35?6:s<0.9?8:9;const dim=L!=='terrain'&&L!=='elev';ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const groups=[];for(let r=1;r<=maxR;r++)groups.push(D.rivers.filter(x=>x.r===r));
 const wOf=r=>Math.min(10,(10.5-r)/9*(2.0+s*2.8));
 (window.__W&&!dim?[['rgba(60,70,40,.35)',1.2,1.7],['#2f6f9e',0,1],['rgba(120,190,215,.55)',0,0.3]]:[['rgba(18,45,72,'+(dim?.35:.55)+')',1.0,1.9],[dim?'rgba(80,150,210,.6)':'#4b97d3',0,1],[dim?'rgba(170,215,245,.35)':'rgba(170,215,245,.75)',0,0.35]]).forEach(([col,add,mul])=>{ctx.strokeStyle=col;groups.forEach((g,i)=>{if(!g.length)return;const w=wOf(i+1)*mul+add;if(w<0.4)return;ctx.lineWidth=w;ctx.beginPath();g.forEach(r=>{ctx.moveTo(sx(r.pts[0][0]),sy(r.pts[0][1]));for(let k=1;k<r.pts.length;k++)ctx.lineTo(sx(r.pts[k][0]),sy(r.pts[k][1]))});ctx.stroke()})});
 if(s>0.17){ctx.textAlign='center';ctx.textBaseline='middle';const placed=[];const lim=s<0.35?3:s<0.7?4:s<1.2?6:9;const sp=s<0.7?200:300;const fs=Math.round(Math.max(12,Math.min(17,11+s*2)));ctx.font=`italic 600 ${fs}px "Noto Serif SC","Songti SC",serif`;
  const accN={};D.rivers.forEach(r=>{if(!r.n||r.r>lim)return;let acc=accN[r.n]??sp*0.6;for(let k=1;k<r.pts.length;k++){const x0=sx(r.pts[k-1][0]),y0=sy(r.pts[k-1][1]),x1=sx(r.pts[k][0]),y1=sy(r.pts[k][1]);const d=Math.hypot(x1-x0,y1-y0);acc+=d;if(acc<sp)continue;acc=0;const X=(x0+x1)/2,Y=(y0+y1)/2;if(X<20||X>W-20||Y<60||Y>H-60)continue;if(placed.some(p=>Math.hypot(p[0]-X,p[1]-Y)<(p[2]===r.n?sp*0.8:60)))continue;placed.push([X,Y,r.n]);let ang=Math.atan2(y1-y0,x1-x0);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;ctx.save();ctx.translate(X,Y);ctx.rotate(ang);const off=-wOf(r.r)-7;ctx.lineWidth=3;ctx.strokeStyle='rgba(10,30,50,.75)';ctx.strokeText(r.n,0,off);ctx.fillStyle='#c6e6ff';ctx.fillText(r.n,0,off);ctx.restore()}accN[r.n]=acc})}
 ctx.restore()}
const provCenter={};{const acc={};for(let k=0;k<N;k++){const p=PROV[k];if(p<0)continue;const[x,y]=hc(k);const a=acc[p]||(acc[p]=[0,0,0]);a[0]+=x;a[1]+=y;a[2]++}for(const p in acc){provCenter[D.provNames[p]]=[acc[p][0]/acc[p][2],acc[p][1]/acc[p][2]]}}
// ---------- flags ----------
const fscore=c=>(c.national?1e9:0)+(c.gdp||0)*(c.capital?2.2:1)*(c.kind==='sar'?0.0:1)+(c.kind==='sar'?30000:0);const flagOrder=cities.slice().sort((a,b)=>fscore(b)-fscore(a));const wdOrder=flagOrder.filter(c=>c.wd&&c.wd.length).concat(flagOrder.filter(c=>!(c.wd&&c.wd.length)));
let flagRects=[];const _mc=new Map();const _mw=(f,t)=>{const k=f+t;let w=_mc.get(k);if(w===undefined){if(_mc.size>6000)_mc.clear();ctx.font=f;_mc.set(k,w=ctx.measureText(t).width)}return w};
function drawFlags(){const s=view.s;flagRects=[];const occ=[];const lim=(s<0.32?40:s<0.6?90:s<1.1?180:400)*(showWD?1.6:1);let n=0;
 const fs=Math.round(Math.max(11,Math.min(15,9+s*3)));ctx.textBaseline='middle';
 const _ord=(showWD?wdOrder:flagOrder);const _pri=[sel,sel2].filter(Boolean);for(const c of _pri.concat(_ord.filter(x=>!_pri.includes(x)))){if(n>=lim)break;const X=sx(c.x),Y=sy(c.y)+(R*s>30&&!(typeof GAME!=='undefined'&&GAME&&GAME.hide)?Math.min(R*s*0.85,R*s-20):0);if(X<-120||X>W+120||Y<-40||Y>H+40)continue;
  const name=c.short;const nw=_mw(`700 ${fs}px "Noto Serif SC","Songti SC",serif`,name);
  const badge=c.pop?(NUM(c.pop*1e4)):'—';const bw=_mw(`600 ${fs-3}px sans-serif`,badge)+12;
  const h=fs+9,hasW=c.wd&&c.wd.length>0,mw=hasW?h-1:0,w=bw+nw+16+(c.capital?12:0)+mw;const x0=(W<=900||W<=1000&&(H<=480||H>=W))&&X>=0&&X<=W?Math.max(4,Math.min(W-w-4,X-w/2)):X-w/2,y0=Y-h-6;const tagOn=hasW&&(showWD||c===sel||s>4.5);let tagT='',tagW=0;if(tagOn){tagT=c.wd.slice(0,s>1.6?2:1).map(t=>t[0]+' '+t[1]).join('  ');ctx.font=`600 ${fs-2}px sans-serif`;tagW=ctx.measureText(tagT).width+14}const extra=(tagOn?17:0)+((c===sel||s>5)&&c.gdp?16:0);
  const rect=[Math.min(x0,X-tagW/2)-2,y0-2,Math.max(x0+w,X+tagW/2)+2,y0+h+2+extra];if(occ.some(o=>!(rect[2]<o[0]||rect[0]>o[2]||rect[3]<o[1]||rect[1]>o[3])))continue;occ.push(rect);n++;
  // pin
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.arc(X,Y,3.5,0,7);ctx.fill();ctx.fillStyle=c.capital?'#ffe08a':'#e9dcc0';ctx.beginPath();ctx.arc(X,Y,2.4,0,7);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X,Y-2);ctx.lineTo(X,y0+h);ctx.stroke();
  // body
  const g=ctx.createLinearGradient(0,y0,0,y0+h);const cap=c.national?['#7a1d1d','#4a0f0f']:(window.__banC&&window.__banC(c))||(c.capital?['#3f3216','#261d0b']:c.kind==='sar'?['#20323f','#142430']:['#1f2c38','#131c25']);g.addColorStop(0,cap[0]);g.addColorStop(1,cap[1]);
  ctx.fillStyle=g;rr(x0,y0,w,h,h/2);ctx.fill();ctx.strokeStyle=c.capital||c.national?'#e9c46a':'rgba(217,178,95,.7)';ctx.lineWidth=1.2;rr(x0,y0,w,h,h/2);ctx.stroke();
  // badge
  ctx.fillStyle=c.national?'#e9c46a':((window.__banB&&window.__banB(c))||'#3d6a86');rr(x0+3,y0+3,bw,h-6,(h-6)/2);ctx.fill();ctx.fillStyle=c.national?'#3a0d0d':'#e8f4fb';ctx.font=`600 ${fs-3}px sans-serif`;ctx.textAlign='center';ctx.fillText(badge,x0+3+bw/2,y0+h/2+0.5);
  ctx.fillStyle='#f6ecd3';ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;ctx.textAlign='left';ctx.fillText(name,x0+bw+10,y0+h/2+0.5);
  if(c.capital){ctx.fillStyle='#ffd866';ctx.font=`${fs-2}px sans-serif`;ctx.fillText('★',x0+bw+12+nw,y0+h/2)}
  if(hasW){const cx=x0+w-mw/2-2,cy=y0+h/2,rad=mw/2+1;ctx.fillStyle='#2a1a06';ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.fill();ctx.strokeStyle='#f2c94c';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.stroke();ctx.font=`${Math.round(mw*0.72)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.fillText(c.wd[0][0],cx,cy+1)}
  if(tagOn){const ty=y0+h+2;ctx.fillStyle='rgba(58,36,6,.92)';rr(X-tagW/2,ty,tagW,15,7.5);ctx.fill();ctx.strokeStyle='rgba(242,201,76,.8)';ctx.lineWidth=1;rr(X-tagW/2,ty,tagW,15,7.5);ctx.stroke();ctx.fillStyle='#ffe7a3';ctx.font=`600 ${fs-2}px sans-serif`;ctx.textAlign='center';ctx.fillText(tagT,X,ty+8)}
  if((c===sel||s>5)&&c.gdp){const gy=tagOn?17:0;const t='GDP '+fmtG(gAt(c));ctx.font=`600 ${fs-3}px sans-serif`;const tw=ctx.measureText(t).width+12;ctx.fillStyle='rgba(40,28,8,.9)';rr(X-tw/2,y0+h+2+gy,tw,14,7);ctx.fill();ctx.fillStyle='#ffd86b';ctx.textAlign='center';ctx.fillText(t,X,y0+h+9.5+gy)}
  flagRects.push([x0,y0,x0+w,y0+h,c]);
 }}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
// ---------- panel ----------
let sel=null,sel2=null,cmpA=null,selP=null;const panel=document.getElementById('panel');
const fmtA=a=>NUM(a);
function areaLine(o,rank){if(!o.area)return'';const den=o.pop?Math.round(o.pop*10000/o.area):null;return `<div class="sub ar">📐 Area approx. <b>${fmtA(o.area)}</b> km²${rank||''}${den?` · Density <b>${den.toLocaleString()}</b> /km²`:''}</div>`}
function openCity(c){if(!REC&&!GAME)T('Open city',{城市:c.short});if(cmpA&&c!==cmpA){const a=cmpA;cmpA=null;cmpToast(false);openCompare(a,c);return}sel=c;sel2=null;const p=D.prefs[c.prefIdx];const cm=comp[c.prefIdx];const tot=cm.reduce((a,b)=>a+b,0)||1;
 const terr=[...cm].map((v,i)=>[i,v]).filter(a=>a[1]>0&&a[0]>1&&a[0]!==12).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const kind=c.national?'Capital':c.kind==='muni'?'Municipality':c.kind==='sar'?(c.short==='Taiwan'?'Provinces':'SAR'):c.capital?'Provincial capital':'Prefecture-level division';
 const y=(c.gdpYear&&c.gdpYear!=='2025'?` (${c.gdpYear})`:'')+(['Hong Kong','Macao','Taiwan'].includes(c.short)?'':'');
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="kind">${kind}</div><h2 class="serif">${c.short}</h2><div class="sub">${c.name} · ${c.prov}</div>${areaLine(c)}${c.sl&&/brucetools\.com$/.test(location.hostname)?`<div class="sub ar"><a class="plink" href="/map/city/${c.sl}/" target="_blank" rel="noopener">📄 ${c.short} · page in Chinese ›</a>　<a class="plink fbl" data-t="${c.short}">✏️ Wrong data?</a></div>`:''}<button class="cmpb" id="cmpBtn">⚖ Compare with another city</button><a class="cmpb" style="text-decoration:none;margin-left:6px" href="/map/compare/en/#cn.${encodeURIComponent(c.zs||c.short)}">🌍 Compare worldwide</a></div>
 <div class="yields"><div class="y"><div class="v" style="color:#ffd86b">${c.gdp?fmtG(c.gdp):'—'}</div><div class="l">💴 GDP${y}</div></div><div class="y"><div class="v" style="color:#9fd6f2">${c.pop?fmtW(c.pop):'—'}</div><div class="l">👥 Population${c.popYear&&c.popYear!=="2025"?`<br><small style="opacity:.7">${c.popYear.includes("census")?"2020 census":c.popYear+" "}</small>`:""}</div></div><div class="y"><div class="v" style="color:#b9e08a">${c.pc?NUM(c.pc):'—'}</div><div class="l">💰 GDP per capita</div></div></div>
 <div class="yields" style="padding-top:0"><div class="y"><div class="v" style="color:#8fd3ff">${c.tech||0}</div><div class="l">🔬 Tech</div></div><div class="y"><div class="v" style="color:#f0a6c8">${c.cult||0}</div><div class="l">🏛 Culture</div></div><div class="y"><div class="v" style="color:#e8d9a8">${c.inc?NUM(c.inc):'—'}</div><div class="l">💼 Urban income</div></div></div>
 <div class="yields" style="padding-top:0"><div class="y"><div class="v" style="color:#c9e07a">${c.food?fmtG(c.food):'—'}</div><div class="l">🌾 Food · primary</div></div><div class="y"><div class="v" style="color:#f0a868">${c.prod?fmtG(c.prod):'—'}</div><div class="l">⚙️ Production · secondary</div></div><div class="y"><div class="v" style="color:#9fc7ff">${c.serv?fmtG(c.serv):'—'}</div><div class="l">🏪 Services · tertiary</div></div></div>
 ${c.sc?`<div class="sec" style="padding-top:0"><div style="display:flex;height:10px;border-radius:5px;overflow:hidden"><div style="width:${c.sc[0]}%;background:#9cbf5c"></div><div style="width:${c.sc[1]}%;background:#e08a48"></div><div style="width:${c.sc[2]}%;background:#6f9fe0"></div></div><div style="display:flex;justify-content:space-between;font-size:11px;color:#9aa3a8;margin-top:4px"><span>Economic structure ${c.sc.join(' : ')}</span><span>${c.scYear} bulletin</span></div></div>`:''}
 ${c.gh?`<div class="sec te"><h4>GDP over time<span style="float:right;font-weight:400;font-size:12px;color:#9fe07a">avg. ${cagr(c)>=0?'+':''}${cagr(c).toFixed(1)}%</span></h4>${ghSVG(c)}</div>`:''}${(c.hp||c.hpBand||c.clim||apOf(c).length)?`<div class="sec"><h4>Living & climate</h4>${c.hp?`<div class="kv"><span>🏠 Housing price</span><span>$${c.hp.toLocaleString()}/m²</span></div>`:c.hpBand?`<div class="kv"><span>🏠 Housing price</span><span>approx. $700–1,040/m² (mid band)</span></div>`:''}${c.clim?`<div class="kv"><span>🌡 Mean temp.</span><span>${c.clim[0]}℃ (Jan ${c.clim[2]}℃ · Jul ${c.clim[3]}℃)</span></div><div class="kv"><span>🌧 Annual rainfall</span><span>${Math.round(c.clim[1])} mm</span></div>`:''}${apOf(c).length?`<div class="kv"><span>✈ Airports</span><span>${apOf(c).map(a=>a.i||a.n).join(' · ')}</span></div>`:''}</div>`:''}<div class="sec"><h4>Districts <span class="cnt" style="float:right;font-weight:400;font-size:12px;opacity:.7"></span></h4><div id="ctyBox"></div></div>${AXR?`<div class="sec"><h4>City profile <span style="float:right;font-weight:400;font-size:12px;opacity:.85">${(()=>{const t=cityType(c);return `<b style="color:#ffd86b">${t[0]}</b> · ${t[1]}`})()}</span></h4>${radarSVG(c)}<div style="font-size:11px;opacity:.6;text-align:center;margin-top:-2px">Values are China-wide percentiles among ${cities.length} -prefecture percentiles (50 = median, dashed ring)</div></div>`:''}
 ${(c.wd&&c.wd.length)||(c.wg&&c.wg.length)?`<div class="sec"><h4>Landmarks</h4>${(c.wd||[]).map(t=>`<div class="wd"><i>${t[0]}</i><div><b>${t[1]}</b><small>${t[2]}</small></div></div>`).join('')}${c.wg&&c.wg.length?`<div class="wgs">${c.wg.map(t=>`<span>${t[0]} ${t[1]}</span>`).join('')}</div>`:''}</div>`:''}
 ${CV?'':`<div class="sec"><h4>Tech & culture</h4>
 <div class="kv"><span>“Double First-Class” universities</span><span>${c.sy||0} </span></div>
 <div class="kv"><span>National high-tech zones</span><span>${c.gx||0} </span></div>${c.pat?`
 <div class="kv"><span>Valid invention patents (2025)</span><span>${c.pat.toLocaleString()} </span></div><div class="kv"><span>2025  invention patents granted</span><span>${c.patG.toLocaleString()} </span></div>${c.pop?`<div class="kv"><span>Invention patents per 10k people</span><span>${(c.pat/c.pop).toFixed(1)} </span></div>`:''}`:''}${c.rd?`<div class="kv"><span>R&D spending (2025)</span><span>${fmtG(c.rd)} · intensity ${c.rdi}%</span></div>`:''}
 <div class="kv"><span>5A tourist sites</span><span>${c.a5||0} </span></div>
 <div class="kv"><span>World Heritage</span><span>${c.wh||0} </span></div>
 <div class="kv"><span>National historic & cultural city</span><span>${c.mc?(c.mc>1?c.mc+'  (incl. counties)':'Yes'):'—'}</span></div>
 <div class="kv"><span>Urbanization</span><span>${c.urb?c.urb.toFixed(1)+'%':'—'}</span></div>${c.fis?`<div class="kv"><span>General public budget revenue (2025)</span><span>${fmtG(c.fis)}</span></div>`:''}${c.edu?`<div class="kv"><span>University-educated (per 100k, 2020)</span><span>${c.edu.toLocaleString()}</span></div>`:''}${c.bed?`<div class="kv"><span>Hospital beds per 1,000 people</span><span>${c.bed.toFixed(1)} beds</span></div>`:''}</div>`}
${jobSec(c)} <div class="sec"><h4>Rank in China</h4>
 <div class="kv"><span>GDP</span><span>${c.rk_gdp?'No. '+c.rk_gdp+' ':'—'}${c.provRk?' · in province No. '+c.provRk:''}</span></div>
 <div class="kv"><span>Population</span><span>${c.rk_pop?'No. '+c.rk_pop+' ':'—'}</span></div>
 <div class="kv"><span>GDP per capita</span><span>${c.rk_pc?'No. '+c.rk_pc+' ':'—'}</span></div>
 <div class="kv"><span>Tech</span><span>${c.rk_tech?'No. '+c.rk_tech+' ':'—'}</span></div>
 <div class="kv"><span>Culture</span><span>${c.rk_cult?'No. '+c.rk_cult+' ':'—'}</span></div></div>
 <div class="sec"><h4>Territory & geography</h4>
 <div class="kv"><span>Area (from hexes)</span><span>${p.areaKm2?Math.round(p.areaKm2).toLocaleString()+' km²':'—'}</span></div>
 <div class="kv"><span>Density</span><span>${c.dens?Math.round(c.dens).toLocaleString()+' /km²':'—'}</span></div>
 <div class="kv"><span>Mean elevation</span><span>${p.meanElev?p.meanElev.toLocaleString()+' m':'—'}</span></div>
 ${terr.map(([t,v])=>`<div class="tb"><i style="background:${TCOL[t]}"></i><span style="width:62px">${TNAME[t]}</span><div class="b"><div style="width:${(v/tot*100).toFixed(0)}%"></div></div><span class="p">${(v/tot*100).toFixed(0)}%</span></div>`).join('')}</div>
 ${c.rail&&c.rail.length?`<div class="sec"><h4>High-speed rail</h4>${c.rail.map(n=>`<div class="kv"><span>🚄 ${n}</span><span></span></div>`).join('')}</div>`:''}
 ${c.gdp==null?'<div class="sec" style="color:#9aa3a8;font-size:12px">No economic data yet for this area.</div>':''}`;
 panel.style.display='block';cityTabs(c);panelExtras();document.getElementById('cmpBtn').onclick=()=>{cmpA=c;cmpToast(true)};fillCty(c);document.body.classList.add('po');draw()}
window.__close=()=>{panel.style.display='none';document.body.classList.remove('po');sel=null;sel2=null;selP=null;draw()};
function drawProvFlags(){const s=view.s;flagRects=[];const fs=Math.round(Math.max(12,Math.min(15,10+s*6)));ctx.textBaseline='middle';const occ=[];
 PV.slice().sort((a,b)=>(b.gdp||0)-(a.gdp||0)).forEach(p=>{const c=provCenter[p.name];if(!c||!p.gdp)return;let X=sx(c[0]),Y=sy(c[1]);
  if(['Beijing','Tianjin','Shanghai','Hong Kong','Macao'].includes(p.name)){X=sx(p.cap.x);Y=sy(p.cap.y)}
  ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;const nw=ctx.measureText(p.short).width;const g=window.__flagV&&__flagV(p)||fmtG(gAt(p));ctx.font=`600 ${fs-3}px sans-serif`;const gw=ctx.measureText(g).width+12;const h=fs+10,w=nw+gw+18;const x0=(W<=900||W<=1000&&(H<=480||H>=W))&&X>=0&&X<=W?Math.max(4,Math.min(W-w-4,X-w/2)):X-w/2,y0=Y-h/2;
  const rect=[x0-2,y0-2,x0+w+2,y0+h+2];if(occ.some(o=>!(rect[2]<o[0]||rect[0]>o[2]||rect[3]<o[1]||rect[1]>o[3])))return;occ.push(rect);
  const gr=ctx.createLinearGradient(0,y0,0,y0+h);gr.addColorStop(0,'#4a2a10');gr.addColorStop(1,'#2a1606');ctx.fillStyle=gr;rr(x0,y0,w,h,6);ctx.fill();ctx.strokeStyle=selP===p?'#fff3c4':'#e9c46a';ctx.lineWidth=selP===p?2.2:1.3;rr(x0,y0,w,h,6);ctx.stroke();
  ctx.fillStyle='#f6ecd3';ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;ctx.textAlign='left';ctx.fillText(p.short,x0+8,y0+h/2+0.5);
  ctx.fillStyle='#e9c46a';rr(x0+nw+13,y0+4,gw,h-8,(h-8)/2);ctx.fill();ctx.fillStyle='#2a1606';ctx.font=`700 ${fs-3}px sans-serif`;ctx.textAlign='center';ctx.fillText(g,x0+nw+13+gw/2,y0+h/2+0.5);
  flagRects.push([x0,y0,x0+w,y0+h,p])})}
function openProv(P,doFly){if(!REC)T('Open province',{省份:P.short||P.name});selP=P;sel=null;sel2=null;cmpA=null;cmpToast(false);
 const cs=P.cities.filter(c=>c.gdp).sort((a,b)=>b.gdp-a.gdp);const mx=cs.length?cs[0].gdp:1;const nP=PVm.length;
 const rk=k=>P['rk_'+k]?`No. ${P['rk_'+k]} / ${nP}`:'—';
 const kind=P.cities.length<=1&&!['Beijing','Tianjin','Shanghai','Chongqing'].includes(P.name)?'Region':(['Beijing','Tianjin','Shanghai','Chongqing'].includes(P.name)?'Municipality':'Province-level division');
 const t=cityType(P);
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="kind">${kind}</div><h2 class="serif">${P.short}</h2><div class="sub">${P.name} · Capital ${P.cap?P.cap.short:'—'} · ${P.cities.length}  prefecture-level divisions</div>${areaLine(P,P.rk_area?` (China No. ${P.rk_area})`:'')}${/brucetools\.com$/.test(location.hostname)?`<div class="sub ar"><a class="plink fbl" data-t="${P.short||P.name}">✏️ Wrong data? Tell us</a></div>`:''}</div>
 <div class="yields"><div class="y"><div class="v" style="color:#ffd86b">${P.gdp?fmtG(P.gdp):'—'}</div><div class="l">💴 GDP<br><small style="opacity:.7">${P.off?"2025 province":"sum of cities"}</small></div></div><div class="y"><div class="v" style="color:#9fd6f2">${P.pop?fmtW(P.pop):'—'}</div><div class="l">👥 Population</div></div><div class="y"><div class="v" style="color:#b9e08a">${P.pc?NUM(P.pc):'—'}</div><div class="l">💰 GDP per capita</div></div>
 <div class="y"><div class="v" style="color:#6cc3f0">${P.pat?NUM(P.pat):P.tech}</div><div class="l">🔬 ${P.pat?'Invention patents':'Tech'}</div></div><div class="y"><div class="v" style="color:#c99cf0">${P.cult}</div><div class="l">🏛 Culture</div></div><div class="y"><div class="v">${P.dens?Math.round(P.dens):'—'}</div><div class="l">/km²</div></div></div>
 ${P.sc?`<div class="sec" style="padding-top:0"><div style="display:flex;height:10px;border-radius:5px;overflow:hidden"><div style="width:${P.sc[0]}%;background:#9cbf5c"></div><div style="width:${P.sc[1]}%;background:#e8945a"></div><div style="width:${P.sc[2]}%;background:#6f9fd8"></div></div><div style="font-size:11px;color:var(--dim);margin-top:4px">Economic structure ${P.sc.map(v=>v.toFixed(1)).join(' : ')} (sum)</div></div>`:''}
 ${P.cities.some(x=>x.gh)?`<div class="sec"><h4>GDP over time (sum)<span style="float:right;font-weight:400;font-size:12px;color:#9fe07a">avg. +${cagr(P).toFixed(1)}%</span></h4>${ghSVG(P)}</div>`:''}
 ${AXR?`<div class="sec"><h4>Province profile <span style="float:right;font-weight:400;font-size:12px;opacity:.85"><b style="color:#ffd86b">${t[0]}</b> · ${t[1]}</span></h4>${radarSVG(P)}<div style="font-size:11px;opacity:.6;text-align:center;margin-top:-2px">Values are China-wide percentiles among ${nP}  province-level percentiles</div></div>`:''}
 ${P.pat||P.rd?`<div class="sec"><h4>R&D (2025)</h4>${P.pat?`<div class="kv"><span>Valid invention patents</span><span>${P.pat.toLocaleString()} </span></div><div class="kv"><span>Invention patents granted this year</span><span>${P.patG.toLocaleString()} </span></div>${P.pop?`<div class="kv"><span>Invention patents per 10k people</span><span>${(P.pat/P.pop).toFixed(1)} </span></div>`:''}`:''}${P.rd?`<div class="kv"><span>R&D spending</span><span>${fmtG(P.rd)}</span></div><div class="kv"><span>R&D intensity</span><span>${P.rdi}% (China 2.80%)</span></div>`:''}<div style="font-size:11px;opacity:.6;margin-top:4px">Sources: CNIPA 2025 IP statistics; NBS 2025 national R&D spending bulletin</div></div>`:''}
${jobSec({job:(D.provJob||[])[P.idx]})} <div class="sec"><h4>Rank in China</h4><div class="kv"><span>GDP</span><span>${rk('gdp')}</span></div><div class="kv"><span>Population</span><span>${rk('pop')}</span></div><div class="kv"><span>GDP per capita</span><span>${rk('pc')}</span></div><div class="kv"><span>Tech</span><span>${rk('tech')}</span></div><div class="kv"><span>Culture</span><span>${rk('cult')}</span></div></div>
 ${cs.length>1?`<div class="sec"><h4>GDP of cities in this province</h4><ol class="plist">${cs.map((c,i)=>`<li data-c="${cities.indexOf(c)}"><span class="n">${i+1}</span><span class="c">${c.short}${c.capital?' ★':''}</span><span class="b"><i style="width:${c.gdp/mx*100}%"></i></span><span class="v">${fmtG(c.gdp)}</span></li>`).join('')}</ol><div style="font-size:11px;opacity:.6;margin-top:4px">Tap a city name for details</div></div>`:''}
 ${P.wdN?`<div class="sec"><h4>Landmarks in this province (${P.wdN})</h4><div class="wgs">${P.cities.filter(c=>c.wd&&c.wd.length).flatMap(c=>c.wd.slice(0,1).map(w=>`<span>${w[0]} ${w[1]}</span>`)).slice(0,24).join('')}</div></div>`:''}`;
 panel.style.display='block';panelExtras();const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();panel.scrollTop=0;document.body.classList.add('po');
 panel.querySelectorAll('.plist li').forEach(li=>li.onclick=()=>fly(cities[+li.dataset.c]));
 if(doFly){const c=provCenter[P.name];if(c){const pts=P.cities.map(c=>[c.x,c.y]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const dx=Math.max(...xs)-Math.min(...xs)+500,dy=Math.max(...ys)-Math.min(...ys)+500;const L0=!(W<=900||W<=1000&&(H<=480||H>=W))?290:10,R0=!(W<=900||W<=1000&&(H<=480||H>=W))?W-390:H<=480?W*0.5:W-10,T0=70,B0=!(W<=900||W<=1000&&(H<=480||H>=W))||H<=480?H-90:H*0.42;const z=Math.max(0.12,Math.min(1.5,(R0-L0)/dx,(B0-T0)/dy));fly({__box:1,x:c[0]-((L0+R0)/2-W/2)/z,y:c[1]-((T0+B0)/2-H/2)/z},z)}}
 draw()}
function cmpToast(on){let t=document.getElementById('cmpToast');if(!t){t=document.createElement('div');t.id='cmpToast';document.body.appendChild(t)}
 if(!on){t.style.display='none';return}t.innerHTML=`⚖ Selected <b>${cmpA.short}</b>, tap another city on the map or search to compare <button id="cmpX">Cancel</button>`;t.style.display='flex';document.getElementById('cmpX').onclick=()=>{cmpA=null;cmpToast(false)}}
function openCompare(A,B){if(!REC)T('Compare',{城市对:A.short+' vs '+B.short});sel=A;sel2=B;
 const pcv=c=>c.pc,row=(lab,fa,fb,fmt,lowBetter)=>{const a=fa,b=fb;const has=a!=null&&b!=null;const mx=has?Math.max(Math.abs(a),Math.abs(b))||1:1;const wa=a!=null?Math.max(2,Math.abs(a)/mx*100):0,wb=b!=null?Math.max(2,Math.abs(b)/mx*100):0;const win=has&&a!==b?((a>b)!==!!lowBetter?'a':'b'):'';
  return `<div class="cr"><div class="cv ${win==='a'?'w':''}">${a==null?'—':fmt(a)}</div><div class="cl">${lab}</div><div class="cv ${win==='b'?'w':''}">${b==null?'—':fmt(b)}</div></div><div class="cbar"><div class="ca"><i style="width:${wa}%"></i></div><div class="cb"><i style="width:${wb}%"></i></div></div>`};
 const f1=v=>v.toFixed(1),fi=v=>Math.round(v).toLocaleString(),rk=v=>'No.'+v+'';
 const ty=c=>cityType(c)[0];const wl=c=>(c.wd||[]).map(t=>`<div>${t[0]} ${t[1]}</div>`).join('')||'<div style="opacity:.5">—</div>';
 const comm=(A.rail||[]).filter(n=>(B.rail||[]).includes(n));
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="kind">Compare</div>
  <div class="vs"><div><h2 class="serif" style="color:#f2c94c">${A.short}</h2><div class="sub">${A.prov}${ty(A)?' · '+ty(A):''}</div></div><div class="vsx">VS</div><div style="text-align:right"><h2 class="serif" style="color:#5ec8f5">${B.short}</h2><div class="sub">${B.prov}${ty(B)?' · '+ty(B):''}</div></div></div></div>
  ${AXR?`<div class="sec"><h4>Profile comparison</h4>${radarSVG(A,B)}</div>`:''}
  <div class="sec"><h4>Economy & population</h4>
  ${row('GDP',A.gdp,B.gdp,fmtG)}${row('Population',A.pop,B.pop,fmtW)}${row('GDP per capita (USD)',pcv(A),pcv(B),fi)}${row('Urban resident income (USD)',A.inc,B.inc,fi)}${row('Urbanization %',A.urb,B.urb,f1)}
  ${row('Primary sector',A.food,B.food,fi)}${row('Secondary sector',A.prod,B.prod,fi)}${row('Tertiary sector',A.serv,B.serv,fi)}
  ${row('GDP Rank in China',A.rk_gdp,B.rk_gdp,rk,true)}</div>
  ${cities.some(c=>c.sy||c.gx||c.a5||c.wh)?`<div class="sec"><h4>Tech & culture</h4>${row('“Double First-Class” universities',A.sy||0,B.sy||0,fi)}${row('National high-tech zones',A.gx||0,B.gx||0,fi)}${row('5A  sites',A.a5||0,B.a5||0,fi)}${row('World Heritage',A.wh||0,B.wh||0,fi)}</div>`:''}
  <div class="sec"><h4>Land</h4>${row('Area km²',A.area,B.area,fi)}${row('Density /km²',A.dens,B.dens,fi)}${row('Mean elevation m',A.meanElev,B.meanElev,fi)}${row('HSR lines',(A.rail||[]).length,(B.rail||[]).length,fi)}
  ${comm.length?`<div style="font-size:12px;opacity:.8;margin-top:6px">🚄 Both on: ${comm.join(', ')}</div>`:''}</div>
  <div class="sec"><h4>Landmarks</h4><div class="cw"><div>${wl(A)}</div><div>${wl(B)}</div></div></div>`;
 panel.style.display='block';panelExtras();const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();panel.scrollTop=0;document.body.classList.add('po');
 const L0=REC?20:!(W<=900||W<=1000&&(H<=480||H>=W))?290:10,R0=REC?W-20:!(W<=900||W<=1000&&(H<=480||H>=W))?W-390:H<=480?W*0.5:W-10,T0=REC?H*0.2:70,B0=REC?H*0.6:!(W<=900||W<=1000&&(H<=480||H>=W))||H<=480?H-90:H*0.42;const dx=Math.abs(A.x-B.x)+320,dy=Math.abs(A.y-B.y)+260;const z=Math.max(0.12,Math.min(3,(R0-L0)/dx,(B0-T0)/dy));const cxs=(L0+R0)/2,cys=(T0+B0)/2;fly({__box:1,x:(A.x+B.x)/2-(cxs-W/2)/z,y:(A.y+B.y)/2-(cys-H/2)/z},z);}
// ---------- legend ----------
const lg=document.getElementById('legend');
function legend(){if(lens==='terrain'||lens==='hsr'){lg.innerHTML=`<div class="t serif">${lens==='hsr'?'China high-speed rail (real lines)':'Terrain'}</div><div class="sw">${[2,3,4,5,6,7,8,9,10,11].map(t=>`<span><i style="background:${TCOL[t]}"></i>${TNAME[t]}</span>`).join('')}</div>`;return}
 if(lens==='elev'){lg.innerHTML=`<div class="t serif">Elevation (m)</div><div class="bar" style="background:linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(t=>ramp(R_EL,t)).join(',')})"></div><div class="row"><span>0</span><span>3000</span><span>6000+</span></div>`;return}
 const L=LENS[lens];lg.innerHTML=`<div class="t serif">${L.t}</div><div class="bar" style="background:linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(t=>ramp(L.ramp,t)).join(',')})"></div><div class="row"><span>${L.unit(level==='prov'?L.pmin:L.min)}</span><span>${L.unit(level==='prov'?L.pmax:L.max)}</span></div><div style="color:#9aa3a8;margin-top:4px">Colored by ${level==='prov'?'Province-level division':'Prefecture-level division'}${L.log?' (log scale)':''}</div>${lens==='hp'?'<div style="color:#9aa3a8;margin-top:3px;font-size:11px">Data: Anjuke 2025 average prices. Mid-ranked cities (about $700–1,040/m²) have no listed value and are colored at the band midpoint</div>':lens==='fis'||lens==='edu'||lens==='bed'?'<div style="color:#9aa3a8;margin-top:3px;font-size:11px">Data: 2025 local statistical bulletins (fiscal), 7th National Census (education), health statistics (beds; some cities 2022–2024), compiled via chinacivmap</div>':lens==='tmp'||lens==='pre'?'<div style="color:#9aa3a8;margin-top:3px;font-size:11px">Data: NASA POWER 2001–2020 climate averages (city-centre grid cell)</div>':''}`}
// ---------- board ----------
const blist=document.getElementById('blist');let bk='gdp';
function board(){document.getElementById('btitle').textContent=(level==='prov'?'Province ranking':'City ranking')+(yr<2025&&bk==='gdp'?` · ${yr}`:'');
 if(level==='prov'){const arr=(bk==='gdp'&&yr<2025)?PVm.slice().sort((a,b)=>gAt(b)-gAt(a)):{gdp:pvG,pop:pvP,pc:pvPC,tech:pvT,cult:pvC}[bk];const fv=c=>bk==='gdp'?fmtG(gAt(c)):bk==='pop'?fmtW(c.pop):bk==='pc'?NUM(c.pc):bk==='tech'?(c.pat?NUM(c.pat):c.tech+' '):c.cult+' ';blist.innerHTML=arr.map((p,i)=>`<li data-p="${p.idx}"><span class="n">${i+1}</span><span class="c">${p.short}</span><span class="v">${fv(p)}</span></li>`).join('');return}
const arr=(bk==='gdp'&&yr<2025)?cities.filter(c=>c.gh).sort((a,b)=>gAt(b)-gAt(a)):{gdp:byG,pop:byP,pc:byPC,tech:byT,cult:byC}[bk];const fv=c=>bk==='gdp'?fmtG(gAt(c)):bk==='pop'?fmtW(c.pop):bk==='pc'?NUM(c.pc):bk==='tech'?c.tech+' ':c.cult+' ';blist.innerHTML=arr.filter(c=>c.kind!=='sar').slice(0,30).map((c,i)=>`<li data-i="${cities.indexOf(c)}"><span class="n">${i+1}</span><span class="c">${c.short}</span><span class="v">${fv(c)}</span></li>`).join('')}
document.querySelectorAll('#board .tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#board .tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');bk=b.dataset.k;board()});
blist.onclick=e=>{const li=e.target.closest('li');if(!li)return;if(li.dataset.p!=null)openProv(PV[+li.dataset.p],true);else fly(cities[+li.dataset.i])};
function setLevel(l){if(l!=='prov'&&yr<2019&&document.body.classList.contains('tl'))yr=2019;if(l==='prov')T('Province view');level=l;document.querySelectorAll('#board .lvs button').forEach(b=>b.classList.toggle('on',b.dataset.lv===l));document.getElementById('lvBtn').classList.toggle('on',l==='prov');board();legend();draw()}
document.querySelectorAll('#board .lvs button').forEach(b=>b.onclick=()=>setLevel(b.dataset.lv));document.getElementById('lvBtn').onclick=()=>setLevel(level==='prov'?'city':'prov');
document.getElementById('bhd').onclick=()=>{const b=document.getElementById('board');b.classList.toggle('min');document.getElementById('btog').textContent=b.classList.contains('min')?'＋':'－'};
// ---------- lens buttons ----------
document.querySelectorAll('#lens button[data-l]').forEach(b=>b.onclick=()=>{const l=b.dataset.l;T('Switch layer',{图层:b.textContent.trim().slice(0,20)});if(l==='wd'){showWD=!showWD;b.classList.toggle('on',showWD);draw();return}if(l==='hsr'){showHSR=!showHSR;b.classList.toggle('on',showHSR);if(showHSR&&lens!=='terrain'){} legendHS();draw();return}
 document.querySelectorAll('#lens button[data-l]:not(#hsrBtn):not(#wdBtn)').forEach(x=>x.classList.remove('on'));b.classList.add('on');lens=l;legend();draw()});
function legendHS(){if(showHSR&&lens==='terrain'){lg.innerHTML=`<div class="t serif">China high-speed rail (real lines)</div><div style="display:flex;align-items:center;gap:8px"><span style="width:36px;height:5px;background:#ffd35a;display:inline-block;border:1px solid #5a1a0a"></span>Main routes (≥350 km)</div><div style="display:flex;align-items:center;gap:8px;margin-top:4px"><span style="width:36px;height:3px;background:#e9b949;display:inline-block"></span>Other HSR / intercity</div><div style="font-size:11px;opacity:.7;margin-top:4px">Data: Natural Earth</div>`}else legend()}
// ---------- fly ----------
let anim=null;function fly(c,zoom){const s1=zoom||Math.max(view.s,c&&c.short&&!c.__box&&!GAME&&!REC?50/R:2.2),x1=c.x+(!c.__box&&!REC&&W<=1000&&H<=480?W*0.22/s1:0),y1=c.y+((!c.__box&&(W<=900||W<=1000&&(H<=480||H>=W))&&H>480)?(REC?H*0.06:H*0.22)/s1:0),s0=view.s,x0=view.cx,y0=view.cy,t0=performance.now();cancelAnimationFrame(anim);
 const step=t=>{let u=window.__baseWait?1:Math.max(0,Math.min(1,(t-t0)/900));u=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;view.s=s0*Math.pow(s1/s0,u);view.cx=x0+(x1-x0)*u;view.cy=y0+(y1-y0)*u;render();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step);if(!c.__box)openCity(c)}
// ---------- search ----------
const se=document.getElementById('search'),sg=document.getElementById('sugg');
se.oninput=()=>{const q=se.value.trim();if(!q){sg.style.display='none';return}const r=cities.filter(c=>c.al.some(a=>a.includes(q.toLowerCase()))||c.short.includes(q)||c.prov.includes(q)).slice(0,10);sg.innerHTML=r.map(c=>`<div data-i="${cities.indexOf(c)}">${c.short} <span style="color:#7d878c">· ${c.prov}</span></div>`).join('');sg.style.display=r.length?'block':'none'};
sg.onclick=e=>{const d=e.target.closest('div[data-i]');if(d){fly(cities[+d.dataset.i]);sg.style.display='none';se.value='';se.blur()}};
se.onkeydown=e=>{if(e.key==='Enter'){const d=sg.querySelector('div[data-i]');if(d)d.click()}};
// ---------- interaction ----------
let drag=null,moved=false;const pts=new Map();
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[(e.clientX-OX),(e.clientY-OY)]);if(pts.size===1){drag={x:(e.clientX-OX),y:(e.clientY-OY),cx:view.cx,cy:view.cy};moved=false;cv.classList.add('drag')}else if(pts.size===2){const[a,b]=[...pts.values()];drag={pinch:Math.hypot(a[0]-b[0],a[1]-b[1]),s:view.s,mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2,cx:view.cx,cy:view.cy}}});
cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[(e.clientX-OX),(e.clientY-OY)]);
 if(drag&&pts.size===1&&!drag.pinch){const dx=(e.clientX-OX)-drag.x,dy=(e.clientY-OY)-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;view.cx=drag.cx-dx/view.s;view.cy=drag.cy-dy/view.s;draw();tip.style.display='none';return}
 if(drag&&drag.pinch&&pts.size===2){const[a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);const ns=clampS(drag.s*d/drag.pinch);const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;const wxm=(drag.mx-W/2)/drag.s+drag.cx,wym=(drag.my-H/2)/drag.s+drag.cy;view.s=ns;view.cx=wxm-(mx-W/2)/ns;view.cy=wym-(my-H/2)/ns;moved=true;draw();return}
 hover(e)});
function end(e){pts.delete(e.pointerId);if(pts.size===0){cv.classList.remove('drag');if(drag&&!moved&&!drag.pinch)click(e);drag=null}else if(pts.size===1){const[a]=[...pts.values()];drag={x:a[0],y:a[1],cx:view.cx,cy:view.cy}}}
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function clampS(s){return Math.max(view.min||0.1,Math.min(14,s))}
cv.addEventListener('wheel',e=>{e.preventDefault();const f=Math.exp(-e.deltaY*(e.ctrlKey?0.012:0.0025));const ns=clampS(view.s*f);const wxm=wx((e.clientX-OX)),wym=wy((e.clientY-OY));view.s=ns;view.cx=wxm-((e.clientX-OX)-W/2)/ns;view.cy=wym-((e.clientY-OY)-H/2)/ns;draw()},{passive:false});
function pick(X,Y){for(let i=flagRects.length-1;i>=0;i--){const r=flagRects[i];if(X>=r[0]&&X<=r[2]&&Y>=r[1]&&Y<=r[3])return r[4]}const k=hexAt(wx(X),wy(Y));if(k<0)return null;if(level==='prov'){const q=PROV[k];return q>=0?PV[q]:null}const p=PREF[k];return p>=0?prefCity[p]:null}
function click(e){if(GAME&&GAME.pick&&GAME.hide){const k=hexAt(wx(e.clientX-OX),wy(e.clientY-OY));const p=k>=0?PREF[k]:-1;GAME.pick(p>=0?prefCity[p]:null);return}const c=pick((e.clientX-OX),(e.clientY-OY));if(c&&c.isProv)openProv(c);else if(c)openCity(c);else window.__close()}
const tip=document.getElementById('tip');
function hover(e){if(GAME&&GAME.hide){tip.style.display='none';const k=hexAt(wx(e.clientX-OX),wy(e.clientY-OY));const p=k>=0&&PREF[k]>=0?prefCity[PREF[k]]:null;if(GAME.hov!==p){GAME.hov=p;draw()}cv.style.cursor=p?'pointer':'default';return}const X=(e.clientX-OX),Y=(e.clientY-OY);const k=hexAt(wx(X),wy(Y));if(k<0||TER[k]===12||TER[k]<=1&&PREF[k]<0){tip.style.display='none';return}const p=PREF[k];const c=p>=0?prefCity[p]:null;const pn=p>=0?D.prefs[p]:null;
 tip.innerHTML=`<b style="color:#f3d58c">${c?c.short:(pn?pn.short:'')}</b> <span style="color:#9aa3a8">${pn?pn.prov:''}</span><br>${TNAME[TER[k]]} · Elevation approx. ${(ELV[k]*10).toLocaleString()} m`;tip.style.display='block';tip.style.left=(X+14)+'px';tip.style.top=(Y+14)+'px'}
cv.addEventListener('pointerleave',()=>tip.style.display='none');
function zoomBy(f,X,Y){X=X??W/2;Y=Y??H/2;const ns=clampS(view.s*f);const wxm=wx(X),wym=wy(Y);const s0=view.s,c0=[view.cx,view.cy];const tx=wxm-(X-W/2)/ns,ty=wym-(Y-H/2)/ns;const t0=performance.now();cancelAnimationFrame(anim);const st=t=>{let u=Math.min(1,(t-t0)/250);view.s=s0*Math.pow(ns/s0,u);view.cx=c0[0]+(tx-c0[0])*u;view.cy=c0[1]+(ty-c0[1])*u;render();if(u<1)anim=requestAnimationFrame(st)};anim=requestAnimationFrame(st)}
document.getElementById('zin').onclick=()=>zoomBy(2);document.getElementById('zout').onclick=()=>zoomBy(0.5);document.getElementById('zfit').onclick=()=>{fit();draw()};
cv.addEventListener('dblclick',e=>zoomBy(2.2,(e.clientX-OX),(e.clientY-OY)));
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='+'||e.key==='=')zoomBy(1.6);else if(e.key==='-'||e.key==='_')zoomBy(1/1.6)});
addEventListener('resize',resize);
// ---------- shareable link state ----------
function panelExtras(){const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();const hd=panel.querySelector('.hd');if(hd&&!hd.querySelector('.shareb')){const b=document.createElement('button');b.className='shareb';b.textContent='🔗 Copy link';b.onclick=()=>{syncHash(true);const u=location.href;const done=()=>{b.textContent='✓ Copied';setTimeout(()=>b.textContent='🔗 Copy link',1600)};T('Copy share link');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,()=>{prompt('Copy this link:',u)});else prompt('Copy this link:',u)};hd.appendChild(b)}}
let lastHash='';
function stateHash(){if(typeof GAME!=='undefined'&&GAME&&GAME.kind)return '#game='+GAME.kind;const p=[];if(sel&&sel2)p.push('vs='+encodeURIComponent(sel.short+','+sel2.short));else if(sel)p.push('c='+encodeURIComponent(sel.short));else if(selP)p.push('p='+encodeURIComponent(selP.short));
 if(lens&&lens!=='terrain')p.push('l='+lens);if(level==='prov')p.push('lv=prov');if(showHSR)p.push('hsr=1');if(showWD)p.push('wd=1');return p.length?'#'+p.join('&'):''}
function syncHash(force){if(REC)return;const h=stateHash();if(h===lastHash&&!force)return;lastHash=h;try{history.replaceState(null,'',location.pathname+location.search+h)}catch(e){}
 const t=(typeof GAME!=='undefined'&&GAME&&GAME.kind)?({guess:'Guess the city',endless:'Guess the city · endless',daily:'City of the day',duel:'City duel',menu:'Games'})[GAME.kind]:sel&&sel2?`${sel.short} vs ${sel2.short}`:sel?sel.short:selP?selP.short:'';document.title=(t?t+' · ':'')+'China Civ Map · China in real data'}
const _draw0=draw;draw=function(){_draw0();syncHash()};
const findCity=n=>cities.find(c=>c.short===n)||cities.find(c=>c.al.includes(String(n).toLowerCase()))||cities.find(c=>c.short.includes(n));
function applyHash(){const h=decodeURIComponent(location.hash.slice(1));if(!h)return;const q={};h.split('&').forEach(kv=>{const i=kv.indexOf('=');if(i>0)q[kv.slice(0,i)]=kv.slice(i+1)});
 if(q.lv==='prov'&&level!=='prov')setLevel('prov');
 if(q.l&&LENS[q.l]){const b=document.querySelector(`#lens button[data-l="${q.l}"]`);if(b&&lens!==q.l)b.click()}
 if(q.hsr==='1'&&!showHSR)document.getElementById('hsrBtn').click();if(q.wd==='1'&&!showWD)document.getElementById('wdBtn').click();
 if(q.vs){const [a,b]=q.vs.split(',').map(findCity);if(a&&b){openCompare(a,b);return}}
 if(q.c){const c=findCity(q.c);if(c){fly(c);return}}
 if(q.p){const P=PV.find(p=>p.short===q.p||p.name===q.p);if(P){openProv(P,true);return}}}

// ---------- mobile ----------
const isMob=()=>(W<=900||W<=1000&&(H<=480||H>=W));
document.getElementById('rankBtn').onclick=()=>{const b=document.getElementById('board');b.classList.toggle('show');b.classList.remove('min');document.body.classList.toggle('bo',b.classList.contains('show'))};
blist.addEventListener('click',()=>{if(isMob()){document.getElementById('board').classList.remove('show');document.body.classList.remove('bo')}});
document.getElementById('bhd').addEventListener('click',()=>{if(isMob()){document.getElementById('board').classList.remove('show');document.body.classList.remove('bo')}});
lg.addEventListener('click',e=>{if(isMob()&&e.target.closest('.t'))lg.classList.toggle('mini')});
if((innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth)))lg.classList.add('mini');
const _pe0=panelExtras;panelExtras=function(){_pe0();if(!panel.querySelector('.grab')){const g=document.createElement('div');g.className='grab';g.onclick=()=>{if(panel.classList.contains('peek')){panel.classList.remove('peek')}else if(panel.classList.contains('full')){panel.classList.remove('full');panel.classList.add('peek')}else panel.classList.add('full')};panel.prepend(g)}
 panel.classList.remove('full','peek');if(isMob())document.getElementById('board').classList.remove('show')};
{let y0=null,h0=0;panel.addEventListener('touchstart',e=>{if(!isMob())return;const t=e.target;if(!(t.closest('.grab')||t.closest('.hd')))return;y0=e.touches[0].clientY},{passive:true});
 panel.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(dy<-40){if(panel.classList.contains('peek'))panel.classList.remove('peek');else panel.classList.add('full')}else if(dy>40){if(panel.classList.contains('full'))panel.classList.remove('full');else if(!panel.classList.contains('peek'))panel.classList.add('peek');else window.__close()}},{passive:true})}



// ---------- county layer (天地图 county boundaries, lazy-loaded) ----------
let CTY=null,ctyLoading=false;
function loadCounties(){if(CTY||ctyLoading)return;ctyLoading=true;fetch(window.COUNTY_URL||'county.json').then(r=>r.json()).then(a=>{const U=a=>{const r=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];r.push([x,y])}return r};a.forEach(o=>{o.r=o.r.map(U)});CTY=a;draw();if(sel&&!sel2&&panel.style.display==='block')fillCty(sel)}).catch(()=>{ctyLoading=false;CTY=[];if(sel&&!sel2)fillCty(sel)})}
function drawCounties(s){const x0=wx(-50),x1=wx(W+50),y0=wy(-50),y1=wy(H+50);const vis=CTY.filter(o=>o.l[0]>x0-150&&o.l[0]<x1+150&&o.l[1]>y0-150&&o.l[1]<y1+150);
 ctx.save();ctx.strokeStyle='rgba(255,250,235,.2)';ctx.lineWidth=0.8;ctx.setLineDash([3,4]);ctx.beginPath();vis.forEach(o=>poly(o.r,true));ctx.stroke();ctx.setLineDash([]);
 if(s>1.9&&!(GAME&&GAME.hide)){const fr=typeof flagRects!=='undefined'?flagRects:[];const placed=[];const fs=Math.round(Math.max(10,Math.min(13,8+s*1.2)));ctx.textAlign='center';ctx.textBaseline='middle';
  vis.forEach(o=>{const X=sx(o.l[0]),Y=sy(o.l[1]);if(X<0||X>W||Y<50||Y>H-60)return;const hasG=o.g&&s>4.5;const w=Math.max(o.n.length*fs,hasG?60:0)+8,h=hasG?fs*2+6:fs+4;const r=[X-w/2,Y-h/2,X+w/2,Y+h/2];
   if(fr.some(f=>!(r[2]<f[0]||r[0]>f[2]||r[3]<f[1]||r[1]>f[3]))||placed.some(f=>!(r[2]<f[0]||r[0]>f[2]||r[3]<f[1]||r[1]>f[3])))return;placed.push(r);
   ctx.font=`500 ${fs}px "Noto Sans SC",sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(10,14,20,.75)';ctx.strokeText(o.n,X,hasG?Y-fs/2:Y);ctx.fillStyle='#eae2cc';ctx.fillText(o.n,X,hasG?Y-fs/2:Y);
   if(hasG){const t=(o.e?'≈':'')+(MONEY(o.g*1e8));ctx.font=`700 ${fs-1}px sans-serif`;ctx.strokeText(t,X,Y+fs/2+2);ctx.fillStyle='#ffd86b';ctx.fillText(t,X,Y+fs/2+2)}})}
 ctx.restore()}
function fillCty(c){const box=document.getElementById('ctyBox');if(!box)return;if(!CTY){box.innerHTML='<div style="font-size:12px;opacity:.6">Loading districts…</div>';loadCounties();return}
 const ci=cities.indexOf(c);const cs=CTY.filter(o=>o.c===ci);if(!cs.length){box.parentElement.style.display='none';const tb=panel.querySelector('.ctabs [data-t="ct"]');if(tb){tb.style.display='none';if(CTAB==='ct')panel.querySelector('.ctabs [data-t="ov"]').click()}return}
 const wg=cs.filter(o=>o.g).sort((a,b)=>b.g-a.g),ng=cs.filter(o=>!o.g);const mx=wg.length?wg[0].g:1;
 box.innerHTML=(wg.length?`<ol class="plist">${wg.map((o,i)=>`<li data-k="${CTY.indexOf(o)}"><span class="n">${i+1}</span><span class="c" style="width:78px">${o.n}</span><span class="b"><i style="width:${o.g/mx*100}%"></i></span><span class="v">${o.e?'≈':''}${MONEY(o.g*1e8)}${o.p?`<small style="display:block;font-size:10px;opacity:.6;font-weight:400">${fmtW(o.p)}</small>`:''}</span></li>`).join('')}</ol><div style="font-size:11px;opacity:.6;margin-top:4px">District GDP:  ${Math.max(...wg.map(o=>o.y))}  data (local statistical bulletins compiled by Juhui Data, via chinacivmap; ≈ = estimated from prior-year shares) · tap a name to locate it</div>`:'')+
 (ng.length?`<div class="wgs" style="margin-top:6px">${ng.map(o=>`<span data-k="${CTY.indexOf(o)}" style="cursor:pointer">${o.n}</span>`).join('')}</div>${wg.length?'':'<div style="font-size:11px;opacity:.6;margin-top:4px">No district GDP data for this city yet; boundaries only · tap a name to locate it</div>'}`:'');
 box.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const o=CTY[+e.dataset.k];fly({__box:1,x:o.l[0]+(W<=1000&&H<=480?W*0.22/3:0),y:o.l[1]+((W<=900||W<=1000&&(H<=480||H>=W))&&H>480?H*0.22/3:0)},3)});
 box.parentElement.querySelector('h4 .cnt').textContent=`${cs.length} `}

// ---------- airports ----------
let showAP=false;document.getElementById('apBtn').onclick=()=>{showAP=!showAP;if(showAP)T('Airports layer');document.getElementById('apBtn').classList.toggle('on',showAP);draw()};
function drawAirports(s){if(!D.airports)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';D.airports.forEach(a=>{if(a.k===2&&s<0.8)return;const X=sx(a.x),Y=sy(a.y);if(X<-20||X>W+20||Y<-20||Y>H+20)return;const r=a.k===1?Math.max(7,Math.min(12,6+s*3)):Math.max(5,Math.min(9,4+s*2.5));
 ctx.fillStyle=a.k===1?'rgba(20,60,110,.92)':'rgba(30,60,90,.85)';ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill();ctx.strokeStyle=a.k===1?'#9fd6f2':'rgba(159,214,242,.7)';ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle='#fff';ctx.font=`${Math.round(r*1.15)}px sans-serif`;ctx.fillText('✈',X,Y+0.5);
 if(s>1.1&&a.i){ctx.font=`700 ${Math.round(Math.max(10,r*1.1))}px sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(8,14,22,.85)';ctx.strokeText(a.i,X,Y+r+8);ctx.fillStyle='#bfe6fa';ctx.fillText(a.i,X,Y+r+8)}});ctx.restore()}
// ---------- timeline ----------
const tlR=document.getElementById('tlR'),tlY=document.getElementById('tlY'),yrBig=document.getElementById('yrBig');let tlTimer=null;
function setYear(y){tlR.min=window.__tlMin&&__tlMin()||(level==='prov'?2000:2019);yr=Math.min(2025,Math.max(+tlR.min,+y));tlR.value=yr;tlY.textContent=yr;yrBig.textContent=yr;board();legend();draw();if(sel&&!sel2&&panel.style.display==='block'){}}
function tlOn(on){if(on)T('Timeline');document.body.classList.toggle('tl',on);document.getElementById('tlBtn').classList.toggle('on',on);if(on){if(lens!=='gdp'){const b=document.querySelector('#lens button[data-l="gdp"]');b&&b.click()}if(bk!=='gdp'){const t=document.querySelector('#board .tabs button[data-k="gdp"]');t&&t.click()}setYear(yr)}else{tlStop();setYear(2025)}}
function tlStop(){clearInterval(tlTimer);tlTimer=null;document.getElementById('tlPlay').textContent='▶'}
function tlPlay(cb,ms){if(tlTimer){tlStop();return}if(yr>=2025)setYear(level==='prov'?2000:2019);document.getElementById('tlPlay').textContent='❚❚';tlTimer=setInterval(()=>{if(yr>=2025){tlStop();cb&&cb();return}setYear(yr+1)},ms||1100)}
document.getElementById('tlBtn').onclick=()=>tlOn(!document.body.classList.contains('tl'));
document.getElementById('tlX').onclick=()=>tlOn(false);
document.getElementById('tlPlay').onclick=()=>tlPlay();
tlR.oninput=()=>{tlStop();setYear(tlR.value)};

function T(n,p){try{if(/localhost|127\.0\.0\.1|file:/.test(location.href))return;if(window.__laReady&&window.LA&&LA.track)LA.track(n,p||{});else(window.__laq=window.__laq||[]).push([n,p||{}])}catch(e){}}

// ---------- share ----------
const qrcode=(function(){
var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

return qrcode})();
const shareBox=document.getElementById('shareBox');
const shUrl=()=>location.origin+location.pathname+(typeof stateHash==='function'?stateHash():'');
function shDesc(){if(GAME&&GAME.kind){const k=GAME.kind;if(k==='daily'){const st=GAME.st||{};return ['City of the day · No. '+cnDay().no+' ',st.done?(st.win?`I got today’s prefecture in ${st.g.length} tries! Everyone in China guesses the same city each day — how many tries will you need?`:'Today’s city stumped me — can you get it?'):'Everyone guesses the same Chinese city each day, 6 tries — how fast can you get it?']}if(k==='endless')return ['Guess the city · endless',GAME.right!=null&&GAME.final!=null?`In endless mode I got ${GAME.right} cities right — can you beat me?`:'Guess Chinese cities from specialties, nicknames, GDP… keep going until 3 misses'];if(k==='guess')return ['Guess the city',GAME.final!=null?`I scored ${GAME.final}/25 points — can you beat me? Find the city on the map from the clues`:'Read the clues (GDP, population, landmarks) and tap the city on the map of China. 5 rounds, max 25'];if(k==='duel')return ['City duel',`${GAME.best?'My best streak in the city duel is '+GAME.best+' — can you beat it?':''}Two cities: which has more GDP, people, pricier housing, warmer weather…? How long can your streak go?`];return ['China Civ Map games','Guess the city / City duel: test your knowledge of Chinese cities with real data']}const L=LENS[lens]?LENS[lens].t.replace(/ (.*?)/,''):'';
 if(sel&&sel2)return [`${sel.short} vs ${sel2.short}`,`${sel.short} and ${sel2.short} — who is stronger? GDP ${fmtG(sel.gdp)} vs ${fmtG(sel2.gdp)}, population ${fmtW(sel.pop)} vs ${fmtW(sel2.pop)}`];
 if(sel)return [sel.short,`${sel.short} (${sel.prov}): GDP ${fmtG(sel.gdp)}, population ${fmtW(sel.pop)}, GDP rank in China No. ${byG.indexOf(sel)+1} `];
 if(selP)return [selP.short||selP.name,`${selP.name}: GDP ${fmtG(selP.gdp)}, population ${fmtW(selP.pop)}, includes ${selP.cities.length}  cities`];
 return [lens&&lens!=='terrain'?'All China'+L+'map':'337 cities of China',`A Civilization-style data map of China: GDP, population, industry, tech and culture of 337 cities${lens&&lens!=='terrain'?', layer: '+L:''}`]}
function shText(){const d=shDesc();if(GAME&&GAME.kind)return `[China Civ Map ·  ${d[0]}】${d[1]} 👉 ${shUrl()}`;return `[China Civ Map]${d[1]}. Hex terrain, real HSR network, landmarks and a guess-the-city game 👉 ${shUrl()}`}
function drawQR(canvas,text,size,pad){const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount();const g=canvas.getContext('2d');const cs=(size-2*pad)/n;g.fillStyle='#fff';g.fillRect(0,0,size,size);g.fillStyle='#111';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))g.fillRect(Math.floor(pad+c*cs),Math.floor(pad+r*cs),Math.ceil(cs),Math.ceil(cs))}
function copyTxt(t,btn,label){const done=()=>{btn.textContent='✓ Copied';setTimeout(()=>btn.textContent=label,1600)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>prompt('Copy:',t));else prompt('Copy:',t)}
const isWX=/MicroMessenger/i.test(navigator.userAgent);
function openShare(){T('Open share');const u=shUrl(),d=shDesc();document.getElementById('shDesc').innerHTML=`Now sharing: <b style="color:#ffd86b">${d[0]}</b><br>${d[1]}`;
 const qc=document.getElementById('shQR');const k=2;qc.width=132*k;qc.height=132*k;drawQR(qc,u,132*k,6*k);
 const nb=document.getElementById('shNative');nb.style.display=(navigator.share&&!isWX)?'':'none';
 document.getElementById('shHint').textContent='Scan the QR code with your phone to open this map';
 const t=encodeURIComponent(shText().replace(/ 👉 .*$/,'')),eu=encodeURIComponent(u);
 const tu=encodeURIComponent(shText().replace(/ 👉 /,' ')),hu=encodeURIComponent(u.replace(/^https?:\/\//,''));document.getElementById('sh_wa').href=`https://wa.me/?text=${tu}`;document.getElementById('sh_fb').href=`https://www.facebook.com/sharer/sharer.php?u=${eu}`;document.getElementById('sh_rd').href=`https://www.reddit.com/submit?url=${eu}&title=${t}`;document.getElementById('sh_li').href=`https://www.linkedin.com/sharing/share-offsite/?url=${eu}`;document.getElementById('sh_tg').href=`https://t.me/share/url?url=${eu}&text=${t}`;window.__shMain=`https://twitter.com/intent/tweet?text=${t}&url=${eu}`;
 document.getElementById('shPv').innerHTML='';shareBox.classList.add('on')}
document.getElementById('shareBtn').onclick=openShare;
const isMobUA=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
document.getElementById('shWx').onclick=()=>{T('Share to platform',{平台:'X'});window.open(window.__shMain,'_blank','noopener')};
document.getElementById('wxGuide').onclick=()=>document.getElementById('wxGuide').classList.remove('on');

document.getElementById('shX').onclick=()=>shareBox.classList.remove('on');
shareBox.onclick=e=>{if(e.target===shareBox)shareBox.classList.remove('on')};
document.getElementById('shLink').onclick=e=>{T('Copy share link');copyTxt(shUrl(),e.currentTarget,'🔗 Copy link')};
document.getElementById('shText').onclick=e=>{T('Copy share text');copyTxt(shText(),e.currentTarget,'📝 Copy share text')};
document.getElementById('shNative').onclick=()=>{T('System share');const d=shDesc();navigator.share({title:'China Civ Map ·  '+d[0],text:shText().replace(/ 👉 .*$/,''),url:shUrl()}).catch(()=>{})};
['sh_wa','sh_fb','sh_rd','sh_li','sh_tg'].forEach(id=>document.getElementById(id).addEventListener('click',()=>T('Share to platform',{平台:document.getElementById(id).textContent})));
function poster(){T('Make a poster');const PW=1080,PH=1440,TOP=190,BOT=290,MH=PH-TOP-BOT;const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,PH);bg.addColorStop(0,'#1b2230');bg.addColorStop(1,'#0e131b');g.fillStyle=bg;g.fillRect(0,0,PW,PH);
 // map crop (cover)
 const k0=cv.width/W,ar=PW/MH;let cx,cy,cw,ch;
 if((!sel&&!selP)||(GAME&&GAME.kind)){const pts=cities.filter(c=>c.lat>17.5);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(c=>{const X=sx(c.x),Y=sy(c.y);x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)});x0-=40;x1+=60;y0-=40;y1+=60;cx=(x0+x1)/2*k0;cy=(y0+y1)/2*k0;cw=Math.max(x1-x0,(y1-y0)*ar)*k0;ch=cw/ar}
 else{const pOpen=!(W<=900||W<=1000&&(H<=480||H>=W))&&panel.style.display==='block';const fx0=!(W<=900||W<=1000&&(H<=480||H>=W))?250:0,fx1=pOpen?W-360:W;cw=(fx1-fx0)*k0;ch=cw/ar;if(ch>cv.height){ch=cv.height;cw=ch*ar}cx=(fx0+fx1)/2*k0;cy=cv.height/2}
 g.drawImage(cv,cx-cw/2,cy-ch/2,cw,ch,0,TOP,PW,MH);
 const fade=(y0,y1,a,b)=>{const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,y0,PW,y1-y0)};
 fade(TOP,TOP+60,'rgba(27,34,48,1)','rgba(27,34,48,0)');fade(PH-BOT-70,PH-BOT,'rgba(14,19,27,0)','rgba(14,19,27,1)');
 g.strokeStyle='#d9b25f';g.lineWidth=6;g.strokeRect(18,18,PW-36,PH-36);
 const d=shDesc();g.textAlign='center';g.fillStyle='#f2c94c';g.font='700 78px "Noto Serif SC","Songti SC",serif';g.fillText('China Civ Map',PW/2,112);
 g.fillStyle='#f3ead6';g.font='500 40px "Noto Sans SC",sans-serif';g.fillText(d[0],PW/2,170);
 // bottom
 const qs=210,qx=PW-60-qs,qy=PH-BOT+30;const qc=document.createElement('canvas');qc.width=qc.height=qs;drawQR(qc,shUrl(),qs,10);g.drawImage(qc,qx,qy);
 g.textAlign='left';g.fillStyle='#ffd86b';g.font='700 40px "Noto Sans SC",sans-serif';g.fillText(GAME&&GAME.kind?'Scan to play':'Scan to open this map',64,qy+58);
 g.fillStyle='#e9dfc8';g.font='30px "Noto Sans SC",sans-serif';const lines=['337  cities · real data · satellite terrain · HSR','Guess the city / duel games'];lines.forEach((l,i)=>g.fillText(l,64,qy+112+i*44));
 g.fillStyle='#8fa6bd';g.font='26px sans-serif';g.fillText('brucetools.com/map',64,qy+200);
 g.fillStyle='rgba(200,200,200,.55)';g.font='18px sans-serif';g.textAlign='center';g.fillText('Map approval No. GS(2024)0650 (boundaries) · statistical visualization',PW/2,PH-30);
 {const url=c.toDataURL('image/jpeg',0.9);const pv=document.getElementById('shPv');pv.innerHTML=`<div class="pvh">${isWX||(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth))?'Long-press to save or send':'Poster ready (1080×1440)'}</div><img alt="Share poster" src="${url}"><br><a href="${url}" download="china-civ-map-${d[0].replace(/\s/g,'')}.jpg">⬇ Download poster</a>`;pv.scrollIntoView({behavior:'smooth',block:'nearest'})}}
document.getElementById('shPoster').onclick=()=>{draw();requestAnimationFrame(()=>requestAnimationFrame(poster))};

// ---------- sound effects (WebAudio, no files) ----------
let SFX_ON=true;try{SFX_ON=localStorage.getItem('cnciv_sfx')!=='0'}catch(e){}
let _ac=null;const ac=()=>{if(!_ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;_ac=new A()}if(_ac.state==='suspended')_ac.resume();return _ac};
function tone(f,t0,d,type,vol,f2){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';const t=a.currentTime+t0;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.18,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+0.05)}
function sfx(k){if(!SFX_ON)return;try{
 if(k==='ok'){[523,659,784,1047].forEach((f,i)=>tone(f,i*0.075,0.22,'triangle',0.2))}
 else if(k==='no'){tone(220,0,0.16,'square',0.07,160);tone(150,0.13,0.22,'square',0.07,110)}
 else if(k==='lose'){[392,330,262,196].forEach((f,i)=>tone(f,i*0.13,0.26,'triangle',0.16))}
 else if(k==='win'){[523,659,784].forEach((f,i)=>tone(f,i*0.1,0.18,'triangle',0.18));[1047,1319,1568].forEach(f=>tone(f,0.34,0.6,'triangle',0.1))}
 else if(k==='tick'){tone(880,0,0.05,'sine',0.06)}
 else if(k==='heart'){tone(330,0,0.12,'sawtooth',0.06,180)}
}catch(e){}}
function sfxBtn(){return `<button class="x snd" id="gg_snd" title="Sound on/off">${SFX_ON?'🔊':'🔇'}</button>`}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='gg_snd'){SFX_ON=!SFX_ON;try{localStorage.setItem('cnciv_sfx',SFX_ON?'1':'0')}catch(_){}e.target.textContent=SFX_ON?'🔊':'🔇';if(SFX_ON)sfx('tick')}});

// ---------- leaderboard (Cloudflare D1 via /api/lb) ----------
const LB_OK=/brucetools\.com$/.test(location.hostname);
const LBN={daily:'City of the day',guess:'Guess the city · standard',endless:'Guess the city · endless',duel:'City duel'};
const LBU={guess:'pts',endless:'',duel:'streak'};
function lbUid(){try{let u=localStorage.getItem('cnciv_uid');if(!u){u=(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)).slice(0,16);localStorage.setItem('cnciv_uid',u)}return u}catch(e){return 'anon'+Math.floor(Math.random()*1e9)}}
function lbName(){try{return localStorage.getItem('cnciv_name')||''}catch(e){return''}}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
async function lbToken(game){if(!LB_OK)return null;try{const r=await fetch('/api/lb/start',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game})});return (await r.json()).token||null}catch(e){return null}}
function lbFmt(game,x){return game==='daily'?`${7-x.score}/6 tries`+(x.detail?` · ${x.detail>=60?Math.floor(x.detail/60)+'pts':''}${x.detail%60}s`:''):game==='duel'?`streak ${x.score}`:game==='endless'?`${x.score} `:`${x.score} pts`}
function lbList(game,d){if(!d.top||!d.top.length)return '<div class="lbe">Nobody on the board yet — be the first!</div>';return '<ol class="lbl">'+d.top.map((x,i)=>`<li class="${x.me?'me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nm">${esc(x.name)}${x.me?' <small> (me)</small>':''}</span><span class="sc">${lbFmt(game,x)}</span></li>`).join('')+'</ol>'}
// 结束页里的上榜表单
function lbForm(game){if(!LB_OK)return '';return `<div class="lbx" id="gg_lb"><div class="lbt">🏆 Submit to the national leaderboard</div><div class="gin"><input id="gg_lbn" maxlength="12" placeholder="Your nickname (max 12)" value="${esc(lbName())}"><button id="gg_lbs">Submit</button></div><div class="lbm" id="gg_lbm"></div></div>`}
function lbBind(game,score,detail,token){const b=document.getElementById('gg_lbs');if(!b)return;const m=document.getElementById('gg_lbm');
 if(!token){m.textContent='Could not reach the leaderboard server this round. Try next game.';b.disabled=true;return}
 if(score<=0){m.textContent='Score is 0, cannot be submitted. Try again!';b.disabled=true;return}
 b.onclick=async()=>{const name=document.getElementById('gg_lbn').value.trim();try{localStorage.setItem('cnciv_name',name)}catch(e){}b.disabled=true;b.textContent='Submitting…';
  try{const r=await fetch('/api/lb/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game,token,score,detail,name,uid:lbUid()})});const d=await r.json();
   if(!d.ok){m.innerHTML=`<span class="nf">${esc(d.error||'Submit failed')}</span>`;b.textContent='Submit';return}
   T('Submit score',{游戏:LBN[game]});sfx('ok');b.textContent='✓ On the board';
   const L=await (await fetch(`/api/lb?game=${game}&uid=${lbUid()}`)).json();
   m.innerHTML=`Your best <b>${lbFmt(game,{score:d.best})}</b>, China No. <b>${d.rank}</b>  (of ${d.total}  players)`+lbList(game,L)}
  catch(e){m.innerHTML='<span class="nf">Network error, try later</span>';b.disabled=false;b.textContent='Submit'}}}
// 排行榜页面
async function lbView(game,period){game=game||'daily';period=period||'all';T('View leaderboard',{游戏:LBN[game]});GAME={hide:false,kind:'menu'};document.body.classList.add('game');
 const tabs=Object.keys(LBN).map(k=>`<button class="tb${k===game?' on':''}" data-g="${k}">${LBN[k]}</button>`).join('');
 if(game==='daily')period='today';const per=(game==='daily'?[['today','Today · No. '+cnDay().no+' ']]:[['all','All time'],['week','This week'],['day','24 hours']]).map(([k,t])=>`<button class="tb sm${k===period?' on':''}" data-p="${k}">${t}</button>`).join('');
 gEl.innerHTML=`<h3>🏆 National leaderboard<span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3><div class="tbs">${tabs}</div><div class="tbs">${per}</div><div id="gg_lbv" class="lbv">${LB_OK?'Loading…':'The leaderboard only works on brucetools.com/map'}</div><div class="btns"><button id="gg_lbp">▶ Play this game</button><button id="gg_gm">Back</button></div>`;
 document.getElementById('gg_gx').onclick=gameExit;document.getElementById('gg_gm').onclick=gameMenu;document.getElementById('gg_lbp').onclick=()=>game==='daily'?dailyStart():game==='duel'?duelStart():guessStart(game==='endless'?'endless':'');
 gEl.querySelectorAll('.tb[data-g]').forEach(b=>b.onclick=()=>lbView(b.dataset.g,period));gEl.querySelectorAll('.tb[data-p]').forEach(b=>b.onclick=()=>lbView(game,b.dataset.p));
 if(!LB_OK)return;try{const d=await (await fetch(`/api/lb?game=${game}&period=${period}&uid=${lbUid()}`)).json();const v=document.getElementById('gg_lbv');if(!v)return;
  v.innerHTML=`<div class="lbs"> ${d.total} players on the board${d.me?` · My best: <b>${lbFmt(game,d.me)}</b>, No. <b>${d.me.rank}</b> `:''}</div>`+lbList(game,d)}catch(e){const v=document.getElementById('gg_lbv');if(v)v.textContent='Failed to load, check your connection'}}

// ---------- first-visit tour ----------
function tourMaybe(force){let seen=false;try{seen=localStorage.getItem('cnciv_tour')==='1'}catch(e){}if((seen&&!force)||REC)return;
 const bj=cities.find(c=>c.short==='Beijing')||cities[0];
 const steps=[
  {t:'👆 Tap a city to see its data',d:'Tap any city flag: a panel shows its GDP, population, area, specialties and history, and you can compare it with another city.',tg:()=>{const X=sx(bj.x)+OX,Y=sy(bj.y)+OY;return {x:X-46,y:Y-34,w:92,h:68,r:34}}},
  {t:'🎨 Switch layers at the bottom',d:'GDP, density, GDP per capita, housing prices, temperature, tech, culture… one tap recolors all of China.',tg:()=>document.getElementById('lens')},
  {t:'🎮 Play games, climb the leaderboard',d:'City of the day, guess the city and city duel — how well do you know Chinese cities? Scores go on a national leaderboard.',tg:()=>document.getElementById('gameBtn')}];
 let k=0;const ov=document.createElement('div');ov.id='tour';document.body.appendChild(ov);
 const end=()=>{ov.remove();try{localStorage.setItem('cnciv_tour','1')}catch(e){}removeEventListener('resize',show)};
 function show(){const st=steps[k];let r=st.tg();if(r instanceof Element){const b=r.getBoundingClientRect();r={x:b.left-6,y:b.top-6,w:b.width+12,h:b.height+12,r:14}}
  const vw=innerWidth,vh=innerHeight,bw=Math.min(320,vw-24);let bx=Math.min(Math.max(12,r.x+r.w/2-bw/2),vw-bw-12),by=r.y+r.h+14;const below=by+170<vh;if(!below)by=Math.max(12,r.y-14-170);
  ov.innerHTML=`<div class="ring" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${r.r}px"></div><div class="bub" style="left:${bx}px;top:${by}px;width:${bw}px"><div class="tt">${st.t}</div><div class="dd">${st.d}</div><div class="bb"><span>${k+1} / ${steps.length}</span><button class="sk">Skip</button><button class="nx">${k<steps.length-1?'Next ›':'Start exploring 🚀'}</button></div></div>`;
  ov.querySelector('.sk').onclick=()=>{T('新手引导跳过',{步骤:String(k+1)});end()};ov.querySelector('.nx').onclick=()=>{if(k<steps.length-1){k++;show()}else{T('新手引导完成');end()}}}
 addEventListener('resize',show);T('新手引导开始');show()}

// ---------- data feedback ----------
const fbBox=document.getElementById('fbBox');
function openFb(t){T('打开纠错',{对象:t});fbBox.dataset.t=t;document.getElementById('fbT').textContent=t;document.getElementById('fbC').value='';document.getElementById('fbM').textContent='';document.getElementById('fbM').className='shint';const b=document.getElementById('fbS');b.disabled=false;b.textContent='Send feedback';fbBox.classList.add('on')}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.fbl');if(a){e.preventDefault();openFb(a.dataset.t)}});
document.getElementById('fbX').onclick=()=>fbBox.classList.remove('on');fbBox.onclick=e=>{if(e.target===fbBox)fbBox.classList.remove('on')};
document.getElementById('fbS').onclick=async()=>{const m=document.getElementById('fbM'),b=document.getElementById('fbS');const content=document.getElementById('fbC').value.trim();if(content.length<2){m.className='shint no';m.textContent='Please describe what is wrong';return}
 b.disabled=true;b.textContent='Submitting…';try{const r=await fetch('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({target:fbBox.dataset.t,field:document.getElementById('fbF').value,content,contact:document.getElementById('fbK').value.trim(),page:location.hash})});const d=await r.json();
  if(d.ok){T('提交纠错',{对象:fbBox.dataset.t});m.className='shint';m.textContent='✓ Received, thank you! We will update the map after checking.';b.textContent='✓ Sent';setTimeout(()=>fbBox.classList.remove('on'),1800)}else{m.className='shint no';m.textContent=d.error||'Submit failed';b.disabled=false;b.textContent='Send feedback'}}
 catch(e){m.className='shint no';m.textContent='Network error, try later';b.disabled=false;b.textContent='Send feedback'}};
// ---------- mini games ----------
function drawGameDots(){const r=Math.max(3,Math.min(6,view.s*9));ctx.save();
 for(const c of cities){if(c.lat<=17.5&&c.short!=='Sansha')continue;const X=sx(c.x),Y=sy(c.y);if(X<-10||Y<-10||X>W+10||Y>H+10)continue;const h=GAME.hov===c;ctx.beginPath();ctx.arc(X,Y,h?r+3:r,0,7);ctx.fillStyle=h?'#ffd86b':'rgba(255,248,225,.92)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(40,25,5,.85)';ctx.stroke()}
 for(const c of (GAME.wrong||[])){const X=sx(c.x),Y=sy(c.y);ctx.font='700 13px "Noto Sans SC",sans-serif';ctx.textAlign='center';const t='✕ '+c.short;const w=ctx.measureText(t).width+12;ctx.fillStyle='rgba(170,40,30,.92)';ctx.beginPath();ctx.roundRect(X-w/2,Y-30,w,20,10);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(t,X,Y-15.5);ctx.beginPath();ctx.arc(X,Y,r+1,0,7);ctx.fillStyle='#e0503c';ctx.fill()}
 ctx.restore()}

let GAME=null;const _gS=()=>setTimeout(()=>{try{syncHash(true)}catch(e){}},0);const gEl=document.getElementById('game');
const gPool=()=>cities.filter(c=>c.gdp&&c.pop&&c.kind!=='sar'&&c.short!=='Taiwan').sort((a,b)=>b.gdp-a.gdp).slice(0,160);
const grnd=a=>a[Math.floor(Math.random()*a.length)];
function gameExit(){_gS();GAME=null;document.body.classList.remove('game');gEl.innerHTML='';window.__close&&window.__close();draw()}
function gameMenu(){_gS();T('小游戏菜单');GAME={hide:false,kind:'menu'};document.body.classList.add('game');window.__close&&window.__close();
 gEl.innerHTML=`<h3>🎮 China Civ Map · Games<span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3><button class="gbadge" style="width:100%;margin:6px 0 4px;padding:8px;border-radius:10px;border:1px solid rgba(217,178,95,.6);background:rgba(217,178,95,.12);color:#ffe7a3;cursor:pointer">${__bdgLabel()}</button><a href="${__DLYU}" style="display:block;text-align:center;margin:0 0 8px;padding:7px;border-radius:10px;border:1px solid rgba(94,200,245,.5);background:rgba(94,200,245,.1);color:#bfe9ff;text-decoration:none">${__DLYT}</a>${window.__warLabel?`<button class="gwar">${__warLabel()}</button>`:""}<div class="btns" style="flex-direction:column"><button id="gg_g0" class="hot">📅 City of the day · No. ${cnDay().no} <br><small>Everyone guesses the same city each day, 6 tries, share your result grid</small></button><button id="gg_g1">🗺 Guess the city · standard<br><small>Guess from clues · 5 rounds, max 25 — good for playing with friends</small></button><button id="gg_g3">♾ Guess the city · endless<br><small>Keep guessing until 3 misses — how many can you get?</small></button><button id="gg_g2">⚔ City duel<br><small>Which city has more GDP / people / pricier housing? Streak challenge</small></button><button class="gblitz">⏱ ${__BZ.name}<br><small>${__BZ.desc}</small></button><button id="gg_g4">🏆 National leaderboard<br><small>Who is the China geography master?</small></button></div>`;
 document.getElementById('gg_gx').onclick=gameExit;document.getElementById('gg_g0').onclick=dailyStart;document.getElementById('gg_g1').onclick=()=>guessStart();document.getElementById('gg_g3').onclick=()=>guessStart('endless');document.getElementById('gg_g4').onclick=()=>lbView();document.getElementById('gg_g2').onclick=duelStart}
document.getElementById('gameBtn').onclick=gameMenu;window.__game={get g(){return GAME},cities,menu:gameMenu,clues:c=>guessClues(c)};
const dirOf=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;const ang=Math.atan2(-dy,dx)*180/Math.PI;const d=['east','northeast','north','northwest','west','southwest','south','southeast'];return d[Math.round(((ang+360)%360)/45)%8]};
function guessStart(mode){_gS();const EN=mode==='endless';T(EN?'猜城市无尽开始':'猜城市开始');document.body.classList.add('game');window.__close&&window.__close();const pool=gPool().slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}const picks=EN?pool:pool.slice(0,5);let best=0;try{best=+localStorage.getItem('cnciv_endless')||0}catch(e){}GAME={hide:true,kind:EN?'endless':'guess',endless:EN,lives:3,right:0,best,round:0,score:0,picks};{const G0=GAME;lbToken(EN?'endless':'guess').then(t=>G0.token=t)}const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);guessRound()}
function guessClues(c){const t=cityType(c);const cl=[`🏷 City type: <b>${t[0]}</b> (${t[1]})`,`💴 GDP <b>${fmtG(c.gdp)}</b> · 👥 Population <b>${fmtW(c.pop)}</b>`];
 const tv=c.tv||['',''];const wd=c.wd&&c.wd.length?`🏛 Known for: <b>${c.wd[0][1]}</b>${c.wd[1]?` · ${c.wd[1][1]}`:''}`:'';const cm=c.clim?`🌡 Mean temp. <b>${c.clim[0]}℃</b>, rainfall ${Math.round(c.clim[1])} mm`:'';
 const cand=[];const add=x=>{if(x&&!cand.includes(x))cand.push(x)};
 if(tv[1])add(`🍜 Specialties: <b>${tv[1]}</b>`);add(wd);if(tv[0])add(`🏯 Nickname / old name: <b>${tv[0]}</b>`);
 if(c.area)add(`📐 Area approx. <b>${fmtA(c.area)}</b> km², density ${Math.round(c.pop*10000/c.area).toLocaleString()} /km²`);
 if(!AXR){if(cm)cl[0]=cm;else cl.shift()}else if(c.clim)add(cm);
 {const rl=(c.rail||[]).filter(r=>![...c.short].some(ch=>r.includes(ch)));if(rl.length)add(`🚄 High-speed rail: <b>${rl.slice(0,3).join(', ')}</b>`)}
 if(c.food!=null&&c.prod!=null&&c.serv!=null){const t3=c.food+c.prod+c.serv;if(t3>0)add(`🏭 Economic structure <b>${(c.food/t3*100).toFixed(1)} : ${(c.prod/t3*100).toFixed(1)} : ${(c.serv/t3*100).toFixed(1)}</b> (agriculture : industry : services)`)}
 if(c.hp)add(`🏠 Housing price approx. <b>$${c.hp.toLocaleString()}</b>/㎡`);
 if(cand.length<2)add(`🗺 Area rank in province: No. ${1+cities.filter(x=>x.prov===c.prov&&x.area>(c.area||0)).length} `);cl.push(cand[0],cand[1]);
 cl.push(`📍 Province: <b>${c.prov}</b>`);return cl}

// ---------- daily city (每日一城) ----------
const DAILY_EPOCH=Date.UTC(2026,11,2);// 第 1 期: 2026-12-02 (北京时间)
function cnDay(){const t=Date.now()+8*3600e3;const d=new Date(t);const ds=d.toISOString().slice(0,10);const no=Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-DAILY_EPOCH)/86400e3)+1;const next=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)-8*3600e3;return {ds,no,next}}
function dailyCity(no){const pool=gPool().slice().sort((a,b)=>a.short.localeCompare(b.short,'zh'));let x=20261202;const rnd=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool[(no-1)%pool.length]}
const ARW={'east':'➡️','northeast':'↗️','north':'⬆️','northwest':'↖️','west':'⬅️','southwest':'↙️','south':'⬇️','southeast':'↘️'};
function dColor(p,c){if(p===c)return '🟩';const km=Math.hypot(p.x-c.x,p.y-c.y);return km<300||p.prov===c.prov?'🟨':km<800?'🟧':'🟥'}
function dLoad(k,def){try{return JSON.parse(localStorage.getItem(k))||def}catch(e){return def}}
function dSave(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function dailyStart(){_gS();T('每日一城开始');document.body.classList.add('game');window.__close&&window.__close();const D0=cnDay(),c=dailyCity(D0.no);const key='cnciv_daily_'+D0.ds;const st=dLoad(key,{g:[],done:false,win:false,t0:Date.now()});
 GAME={hide:!st.done,kind:'daily',daily:true,D:D0,c,st,key,wrong:[]};const g=GAME;g.wrong=st.g.map(n=>cities.find(x=>x.short===n)).filter(x=>x&&x!==c);
 if(!st.done){lbToken('daily').then(t=>g.token=t);const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s)}else{sel=c;fly(c,0.7)}
 const MAX=6;
 const row=p=>{const km=Math.round(Math.hypot(p.x-c.x,p.y-c.y));return `<div class="drow">${dColor(p,c)} <b>${p.short}</b> <small>${p.prov}</small><span>${p===c?'🎯 Correct':`${ARW[dirOf(p,c)]} ${km} km`}</span></div>`};
 const grid=()=>st.g.map(n=>{const p=cities.find(x=>x.short===n);return p?dColor(p,c):''}).join('');
 const shareTxt=()=>`China Civ Map · City of the day No.${D0.no} ${st.win?st.g.length:'X'}/${MAX}\n${grid()}\n${location.origin}${location.pathname}#game=daily`;
 const stats=()=>dLoad('cnciv_daily_stats',{played:0,wins:0,cur:0,max:0,last:0,dist:[0,0,0,0,0,0]});
 const finish=win=>{st.done=true;st.win=win;st.t1=Date.now();dSave(key,st);const S=stats();if(S.last!==D0.no){S.played++;if(win){S.wins++;S.dist[st.g.length-1]++;S.cur=S.last===D0.no-1?S.cur+1:1;S.max=Math.max(S.max,S.cur)}else S.cur=0;S.last=D0.no;dSave('cnciv_daily_stats',S)}
  T('每日一城完成',{结果:win?st.g.length+'/6':'X/6'});sfx(win?'win':'lose');g.hide=false;sel=c;fly(c,0.7);_gS();render()};
 const cd=()=>{const ms=D0.next-Date.now();if(ms<=0)return 'Updated, refresh the page';const h=Math.floor(ms/3600e3),m=Math.floor(ms%3600e3/60e3),s2=Math.floor(ms%60e3/1e3);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s2).padStart(2,'0')}`};
 const render=(msg,cls)=>{const shown=Math.min(5,2+st.g.length-(st.win?1:0));const cl=guessClues(c).slice(0,st.done?5:shown);const rows=st.g.map(n=>cities.find(x=>x.short===n)).filter(Boolean).map(row).join('');
  let body;
  if(!st.done){body=`${cl.map(x=>`<div class="clue">${x}</div>`).join('')}${rows?`<div class="drows">${rows}</div>`:''}<div class="msg ${cls||''}">${msg||`👉 Everyone in China guesses the same city today.  ${MAX} tries; each miss reveals one more clue`}</div><div class="gin"><input id="gg_in" placeholder="Type a city, e.g. Suzhou" autocomplete="off" enterkeyhint="go"><button id="gg_go">Guess ✓</button></div><div class="gsug" id="gg_sug"></div><div class="dleg">🟩 correct　🟨 within 300 km or same province　🟧 within 800 km　🟥 farther</div>`}
  else{const S=stats();window.__res={k:'daily',no:D0.no,win:st.win,n:st.g.length,ans:c.short,S,sq:st.g.map(n=>{const p=cities.find(x=>x.short===n);return p?dColor(p,c):'🟥'})};const mx=Math.max(1,...S.dist);body=`<div class="q" style="font-size:16px">${st.win?`🎉 No. <b>${st.g.length}</b> tries — got it!`:'😢 Not solved today'}The answer is <b style="color:#ffd86b;font-size:20px">${c.short}</b> (${c.prov})</div><div class="dgrid">${grid()}</div>${rows?`<div class="drows">${rows}</div>`:''}
   <div class="dstat"><div><b>${S.played}</b>Played</div><div><b>${S.played?Math.round(S.wins/S.played*100):0}%</b>Win rate</div><div><b>${S.cur}</b>streak</div><div><b>${S.max}</b>Best streak</div></div>
   <div class="ddist">${S.dist.map((n,i)=>`<div><span>${i+1}</span><i style="width:${Math.max(6,n/mx*100)}%" class="${st.win&&st.g.length===i+1?'on':''}">${n}</i></div>`).join('')}</div>
   ${lbForm('daily')}<div class="dnext">Next city in <b id="gg_cd">${cd()}</b></div>
   <div class="btns"><button id="gg_dcp">📋 Copy result grid</button><button class="gcard">🖼 ${__CL.btn}</button><a href="${__DLYU}" style="flex-basis:100%;order:9;text-align:center;padding:9px 10px;border-radius:10px;border:1px solid rgba(94,200,245,.6);background:rgba(94,200,245,.1);color:#bfe9ff;text-decoration:none">${__DLYT}</a><button id="gg_gsh">📤 Share / poster</button><button id="gg_dlb">🏆 Today</button><button id="gg_gm">Back</button></div>`}
  gEl.innerHTML=`<h3>📅 City of the day <small>No. ${D0.no}  · ${st.done?(st.win?'Done':'Finished'):` ${MAX-st.g.length} tries`}</small><span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3>${body}`;
  document.getElementById('gg_gx').onclick=gameExit;
  if(!st.done){const inp=document.getElementById('gg_in'),sug=document.getElementById('gg_sug');const norm=v=>v.trim().replace(/(市|地区|自治州|盟)$/,'');const match=v=>{v=norm(v);if(!v)return[];const ex=cities.filter(x=>x.short===v||x.name===v||norm(x.name)===v);const st2=cities.filter(x=>!ex.includes(x)&&(x.short.startsWith(v)||x.al.some(a=>a.startsWith(v.toLowerCase()))));const inc=cities.filter(x=>!ex.includes(x)&&!st2.includes(x)&&(x.short.includes(v)||x.al.some(a=>a.includes(v.toLowerCase()))));return ex.concat(st2,inc).slice(0,6)};
   const go=x=>{if(!x){const m=match(inp.value);x=m[0];if(!x){sug.innerHTML='<span class="nf">City not found, try another spelling</span>';return}}g.pick(x)};inp.oninput=()=>{const m=match(inp.value);sug.innerHTML=m.map((x,i)=>`<button data-i="${i}">${x.short}<small>${x.prov}</small></button>`).join('');sug.querySelectorAll('button').forEach(b=>b.onclick=()=>go(m[+b.dataset.i]))};inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};document.getElementById('gg_go').onclick=()=>go();if(!isMobUA)setTimeout(()=>inp.focus(),50)}
  else{document.getElementById('gg_gm').onclick=gameMenu;document.getElementById('gg_gsh').onclick=openShare;document.getElementById('gg_dlb').onclick=()=>lbView('daily','today');
   document.getElementById('gg_dcp').onclick=e=>{T('复制每日成绩');copyTxt(shareTxt(),e.currentTarget,'📋 Copy result grid')};
   lbBind('daily',st.win?MAX+1-st.g.length:0,Math.round(((st.t1||Date.now())-st.t0)/1000),g.token);
   clearInterval(window.__dcd);window.__dcd=setInterval(()=>{const e=document.getElementById('gg_cd');if(!e){clearInterval(window.__dcd);return}e.textContent=cd()},1000)}};
 g.pick=p=>{if(st.done||!p)return;if(st.g.includes(p.short)){render(`Already guessed ${p.short} , try another`,'no');return}st.g.push(p.short);dSave(key,st);
  if(p===c){finish(true);return}g.wrong.push(p);draw();if(st.g.length>=MAX){finish(false);return}sfx('no');const km=Math.round(Math.hypot(p.x-c.x,p.y-c.y));render(`${dColor(p,c)} Not ${p.short}. The answer is to its <b>${dirOf(p,c)}</b>, about <b>${km}</b> km`,'no')};
 render()}
function guessRound(){const g=GAME;const c=g.picks[g.round];g.tries=0;g.shown=1;g.done=false;g.hide=true;g.wrong=[];sel=null;
 const render=(msg,cls)=>{const cl=guessClues(c).slice(0,g.shown);gEl.innerHTML=`<h3>🗺 Guess the city${g.endless?' ♾':''} <small>${g.endless?`No. ${g.round+1} qs · correct ${g.right} · ${'❤️'.repeat(g.lives)}${'🖤'.repeat(3-g.lives)}`:`No. ${g.round+1}/5 round`} · Score ${g.score}</small><span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3>${cl.map(x=>`<div class="clue">${x}</div>`).join('')}<div class="msg ${cls||''}">${msg||'👉 Type a city or tap the map: each dot is a city, tapping anywhere in its area counts (3 tries)'}</div>${g.done?'':`<div class="gin"><input id="gg_in" placeholder="Type a city, e.g. Suzhou" autocomplete="off" enterkeyhint="go"><button id="gg_go">Guess ✓</button></div><div class="gsug" id="gg_sug"></div>`}<div class="btns">${g.done?`<button id="gg_gn">${g.endless?(g.lives>0&&g.round<g.picks.length-1?'Next ▶':'See result 🏆'):(g.round<4?'Next round ▶':'Total score 🏆')}</button>`:`<button id="gg_gh">💡 Another clue (−1 pt)</button><button id="gg_gs">🏳 Give up</button>`}</div>`;
  document.getElementById('gg_gx').onclick=gameExit;if(g.done)document.getElementById('gg_gn').onclick=()=>{g.round++;const more=g.endless?(g.lives>0&&g.round<g.picks.length):g.round<5;more?guessRound():guessEnd()};else{const inp=document.getElementById('gg_in'),sug=document.getElementById('gg_sug');const norm=v=>v.trim().replace(/(市|地区|自治州|盟)$/,'');const match=v=>{v=norm(v);if(!v)return[];const ex=cities.filter(x=>x.short===v||x.name===v||norm(x.name)===v);const st=cities.filter(x=>!ex.includes(x)&&(x.short.startsWith(v)||x.al.some(a=>a.startsWith(v.toLowerCase()))));const inc=cities.filter(x=>!ex.includes(x)&&!st.includes(x)&&(x.short.includes(v)||x.al.some(a=>a.includes(v.toLowerCase()))));return ex.concat(st,inc).slice(0,6)};const go=x=>{if(!x){const m=match(inp.value);x=m[0];if(!x){sug.innerHTML='<span class="nf">City not found, try another spelling</span>';return}}T('猜城市输入');g.pick(x)};inp.oninput=()=>{const m=match(inp.value);sug.innerHTML=m.map((x,i)=>`<button data-i="${i}">${x.short}<small>${x.prov}</small></button>`).join('');sug.querySelectorAll('button').forEach(b=>b.onclick=()=>go(m[+b.dataset.i]))};inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};document.getElementById('gg_go').onclick=()=>go();if(!isMobUA)setTimeout(()=>inp.focus(),50);document.getElementById('gg_gh').onclick=()=>{if(g.shown<5){g.shown++;sfx('tick');render()}};document.getElementById('gg_gs').onclick=()=>reveal(false)}};
 const reveal=(ok,pts)=>{g.done=true;if(ok)g.right++;else if(g.endless)g.lives--;sfx(ok?'ok':(g.endless&&g.lives<=0?'lose':g.endless?'heart':'lose'));g.hide=false;sel=c;fly(c,0.7);render(ok?`🎉 Correct! It is <b>${c.short}</b> (${c.prov}), +${pts} pts`:`The answer is <b>${c.short}</b> (${c.prov})${g.endless?(g.lives>0?`, lives left: ${g.lives} `:', no lives left'):''}`,ok?'ok':'no')};
 g.pick=p=>{if(g.done){return}if(!p)return;if(p===c){const pts=Math.max(1,5-g.tries-(g.shown-1));g.score+=pts;reveal(true,pts);return}g.tries++;g.wrong.push(p);draw();if(g.tries<3)sfx('no');const km=Math.round(Math.hypot(p.x-c.x,p.y-c.y));if(g.tries>=3){reveal(false);return}if(g.shown<5)g.shown++;render(`❌ Not ${p.short}. The answer is to its <b>${dirOf(p,c)}</b>, about <b>${km}</b> km (tries left: ${3-g.tries} )`,'no')};
 render()}
function guessEnd(){_gS();const g=GAME;setTimeout(()=>sfx('win'),150);const EN=g.endless;let nb=false;if(EN&&g.right>g.best){nb=true;try{localStorage.setItem('cnciv_endless',g.right)}catch(e){}}T(EN?'猜城市无尽完成':'猜城市完成',EN?{猜对:String(g.right)}:{得分:String(g.score)});GAME={hide:false,kind:EN?'endless':'guess',final:g.score,right:g.right,best:Math.max(g.best,g.right)};const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);sel=null;const share=EN?`In endless mode on the China Civ Map I got ${g.right} cities right — can you beat me? ${location.origin}${location.pathname}#game=endless`:`On the China Civ Map "guess the city" I scored ${g.score}/25 points — can you beat me? ${location.origin}${location.pathname}#game=guess`;
 window.__res={k:EN?'endless':'guess',score:g.score,right:g.right,round:g.round};gEl.innerHTML=`<h3>🏆 Guess the city${EN?' · Endless mode':' · Total'}<span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3>${EN?`<div class="q">Cities correct</div><div class="q" style="font-size:44px;color:#ffd86b;font-family:'Noto Serif SC',serif">${g.right}<span style="font-size:18px;color:#cdbf9f">  · of ${g.round} qs · score ${g.score}</span></div><div class="q">${nb?'🎉 New record!':'Best: '+Math.max(g.best,g.right)+' '}　${g.right>=30?'🌟 China geography master!':g.right>=12?'👍 Impressive':'💪 Play again'}</div>`:`<div class="q" style="font-size:40px;color:#ffd86b;font-family:'Noto Serif SC',serif">${g.score}<span style="font-size:18px;color:#cdbf9f"> / 25</span></div><div class="q">${g.score>=20?'🌟 China geography master!':g.score>=12?'👍 Very good':'💪 Try again'}</div>`}${lbForm(EN?'endless':'guess')}<div class="btns"><button id="gg_gr">🔁 Play again</button><button class="gcard">🖼 ${__CL.btn}</button><button id="gg_gc">🔗 Copy score to challenge friends</button><button id="gg_gsh">📤 Share / poster</button><button id="gg_gm">Back</button></div>`;
 document.getElementById('gg_gx').onclick=gameExit;lbBind(EN?'endless':'guess',EN?g.right:g.score,EN?g.score:g.right,g.token);document.getElementById('gg_gr').onclick=()=>guessStart(EN?'endless':'');document.getElementById('gg_gm').onclick=gameMenu;document.getElementById('gg_gsh').onclick=openShare;document.getElementById('gg_gc').onclick=e=>{T('复制游戏战绩');navigator.clipboard?navigator.clipboard.writeText(share).then(()=>e.target.textContent='✓ Copied'):prompt('复制分享文字',share)}}
const DUELM=[['GDP',c=>c.gdp,fmtG],['Population',c=>c.pop,fmtW],['GDP per capita',c=>c.pc,v=>NUM(v)],['Housing price',c=>c.hp,v=>v.toLocaleString()+' /m²'],['Mean temp.',c=>c.clim?c.clim[0]:null,v=>v+'℃'],['Annual rainfall',c=>c.clim?c.clim[1]:null,v=>Math.round(v)+' mm'],['GDP Avg. growth',c=>cagr(c),v=>v.toFixed(1)+'%']];
function duelStart(){_gS();T('城市对决开始');document.body.classList.add('game');window.__close&&window.__close();let best=0;try{best=+localStorage.getItem('cnciv_duel')||0}catch(e){}GAME={hide:false,kind:'duel',streak:0,best};{const G0=GAME;lbToken('duel').then(t=>G0.token=t)}duelRound()}
function duelRound(){const g=GAME;const pool=gPool();let a,b,m,va,vb,n=0;do{m=grnd(DUELM);a=grnd(pool);b=grnd(pool);va=m[1](a);vb=m[1](b);n++}while((a===b||va==null||vb==null||va===vb||Math.abs(va-vb)/Math.max(Math.abs(va),Math.abs(vb),1e-9)<0.04)&&n<200);
 g.a=a;g.b=b;g.m=m;g.done=false;sel=a;sel2=b;const L0=!(W<=900||W<=1000&&(H<=480||H>=W))?60:10,R0=!(W<=900||W<=1000&&(H<=480||H>=W))?W-60:W-10,T0=!(W<=900||W<=1000&&(H<=480||H>=W))?380:80,B0=!(W<=900||W<=1000&&(H<=480||H>=W))?H-90:H*0.5;const dx=Math.abs(a.x-b.x)+400,dy=Math.abs(a.y-b.y)+300;const z=Math.max(0.12,Math.min(1.4,(R0-L0)/dx,(B0-T0)/dy));fly({__box:1,x:(a.x+b.x)/2-((L0+R0)/2-W/2)/z,y:(a.y+b.y)/2-((T0+B0)/2-H/2)/z},z);
 const card=(c,id)=>`<button id="${id}"><b>${c.short}</b><span>${c.prov}</span><i></i></button>`;
 gEl.innerHTML=`<h3>⚔ City duel <small>streak ${g.streak} · Best ${g.best}</small><span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3><div class="q">Which city has higher <b>${m[0]}</b> ?</div><div class="duel">${card(a,'gg_da')}<div class="vs">VS</div>${card(b,'gg_db')}</div><div class="msg" id="gg_dm"></div><div class="btns" id="gg_dbt"></div>`;
 document.getElementById('gg_gx').onclick=gameExit;const choose=w=>{if(g.done)return;g.done=true;const ok=(w==='a')===(va>vb);if(g.blitz){g.total++;if(ok)g.right++;sfx(ok?'ok':'no');document.getElementById(va>vb?'gg_da':'gg_db').classList.add('win');document.getElementById(va>vb?'gg_db':'gg_da').classList.add('lose');document.querySelector('#gg_da i').textContent=m[2](va);document.querySelector('#gg_db i').textContent=m[2](vb);__blitzHud();setTimeout(()=>{if(GAME===g&&!g.over)duelRound()},ok?350:900);return}document.querySelector('#gg_da i').textContent=m[2](va);document.querySelector('#gg_db i').textContent=m[2](vb);document.getElementById(va>vb?'gg_da':'gg_db').classList.add('win');document.getElementById(va>vb?'gg_db':'gg_da').classList.add('lose');
  const dm=document.getElementById('gg_dm');if(ok){sfx('ok');g.streak++;if(g.streak>g.best){g.best=g.streak;try{localStorage.setItem('cnciv_duel',g.best)}catch(e){}}dm.className='msg ok';dm.innerHTML=`✅ Correct! Streak <b>${g.streak}</b>`;document.getElementById('gg_dbt').innerHTML='<button id="gg_dn">Next ▶</button>';document.getElementById('gg_dn').onclick=duelRound}
  else{sfx('lose');T('城市对决结束',{连胜:String(g.streak)});g.last=g.streak;dm.className='msg no';dm.innerHTML=`❌ Wrong — this streak: <b>${g.streak}</b>`;const share=`My China Civ Map city duel streak: ${g.streak} — can you beat it? ${location.origin}${location.pathname}#game=duel`;const tok=g.token,stk=g.streak;window.__res={k:'duel',streak:stk};g.token=null;lbToken('duel').then(t=>g.token=t);document.getElementById('gg_dbt').insertAdjacentHTML('beforebegin',lbForm('duel'));lbBind('duel',stk,0,tok);document.getElementById('gg_dbt').innerHTML='<button id="gg_dr">🔁 Restart</button><button id="gg_dc">🔗 Copy result</button><button class="gcard">🖼 '+__CL.btn+'</button><button id="gg_dsh">📤 Share</button><button id="gg_dmn">Back</button>';g.streak=0;document.getElementById('gg_dr').onclick=duelRound;document.getElementById('gg_dmn').onclick=gameMenu;document.getElementById('gg_dsh').onclick=openShare;document.getElementById('gg_dc').onclick=e=>{T('复制游戏战绩');navigator.clipboard?navigator.clipboard.writeText(share).then(()=>e.target.textContent='✓ Copied'):prompt('复制分享文字',share)}}};
 document.getElementById('gg_da').onclick=()=>choose('a');document.getElementById('gg_db').onclick=()=>choose('b');if(g.blitz)__blitzHud()}
// ---------- video material mode ----------
const recOv=document.getElementById('recOv'),recCard=document.getElementById('recCard');
function recLayout(){if(!REC)return;recOv.style.left=OX+'px';recOv.style.width=W+'px';recOv.style.height=H+'px';recOv.style.setProperty('--rw',W+'px')}
function recText(){document.getElementById('recTitle').textContent=document.getElementById('rcT').value;document.getElementById('recSub').textContent=document.getElementById('rcS').value}
['rcT','rcS'].forEach(id=>document.getElementById(id).addEventListener('input',recText));
function setRec(on){if(on)T('Video mode');REC=on;document.body.classList.toggle('rec',on);if(!on){recStop();recCard.classList.remove('on')}window.__close&&window.__close();resize();fit();draw();recText()}
document.getElementById('recBtn').onclick=()=>setRec(true);document.getElementById('rcExit').onclick=()=>setRec(false);
const ty=c=>cityType(c)[0];
function cardCity(c){const w=(c.wd&&c.wd[0])?`<div class="w">${c.wd[0][0]} ${c.wd[0][1]}${ty(c)?' · '+ty(c):''}</div>`:`<div class="w">${ty(c)}</div>`;
 return `<div class="nm serif">${c.short}</div><div class="pv">${c.prov}${c.rk_gdp?` · GDP China No. ${c.rk_gdp} `:''}</div><div class="g"><div><b>${c.gdp?fmtG(c.gdp):'—'}</b><span>GDP</span></div><div><b>${c.pop?fmtW(c.pop):'—'}</b><span>Population</span></div><div><b>${c.pc?NUM(c.pc):'—'}</b><span>GDP per capita</span></div></div>${w}`}
function cardVs(a,b){const r=(l,x,y,f)=>`<div class="row"><span class="a">${x==null?'—':f(x)}</span><span>${l}</span><span class="b">${y==null?'—':f(y)}</span></div>`;const pc=v=>NUM(v);
 return `<div class="vs"><div class="nm serif">${a.short}</div><div class="vx">VS</div><div class="nm serif">${b.short}</div></div>${r('GDP',a.gdp,b.gdp,fmtG)}${r('Population',a.pop,b.pop,fmtW)}${r('GDP per capita',a.pc,b.pc,pc)}${r('Industry (secondary)',a.prod,b.prod,fmtG)}${AXR?r('City type',ty(a),ty(b),v=>v):''}`}
let recTimer=null,recIdx=0,recSteps=[];
function recStop(){clearTimeout(recTimer);recTimer=null;document.body.classList.remove('playing')}
function fitTarget(){const v={...view};fit();const t={x:view.cx,y:view.cy,s:view.s};Object.assign(view,v);return t}
function recPlay(){if(recTimer){recStop();return}const d=Math.max(2,+document.getElementById('rcD').value||4)*1000;const showCard=document.getElementById('rcC').checked;
 recSteps=document.getElementById('rcR').value.split(/[,, , \n]+/).map(x=>x.trim()).filter(Boolean);recIdx=-1;document.body.classList.add('playing');recCard.classList.remove('on');
 const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);
 const next=()=>{recIdx++;recCard.classList.remove('on');if(recIdx>=recSteps.length){window.__close();const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);recTimer=setTimeout(()=>{recCard.innerHTML=`<div class="nm serif" style="text-align:center;font-size:calc(var(--rw) * .06)">China Civ Map</div><div class="pv" style="text-align:center">337  cities · real data · brucetools.com/map</div>`;if(showCard)recCard.classList.add('on');recTimer=setTimeout(recStop,d)},1000);return}
  const it=recSteps[recIdx];const m=it.split(/vs|VS|对比|:|: /).map(x=>x.trim()).filter(Boolean);
  if(m.length===2){const a=findCity(m[0]),b=findCity(m[1]);if(a&&b){openCompare(a,b);setTimeout(()=>{recCard.innerHTML=cardVs(a,b);if(showCard)recCard.classList.add('on')},1100)}}
  else{const c=findCity(it);if(c){fly(c,2.0);setTimeout(()=>{recCard.innerHTML=cardCity(c);if(showCard)recCard.classList.add('on')},1000)}else{const P=PV.find(p=>p.short===it||p.name===it);if(P){openProv(P,true)}}}
  recTimer=setTimeout(next,d+1000)};

 if(document.getElementById('rcTL').checked){const b=document.querySelector('#lens button[data-l="gdp"]');if(lens!=='gdp'&&b)b.click();document.body.classList.add('tl');setYear(2019);recCard.innerHTML=`<div class="nm serif" style="text-align:center;font-size:calc(var(--rw) * .06)">GDP by city</div><div class="pv" style="text-align:center">2019 → 2025 · Brighter = higher GDP</div>`;if(document.getElementById('rcC').checked)recCard.classList.add('on');let yy=2019;const iv=setInterval(()=>{yy++;setYear(yy);if(yy>=2025){clearInterval(iv);recTimer=setTimeout(()=>{document.body.classList.remove('tl');recCard.classList.remove('on');next()},1600)}},1300);recTimer=1;return}
 recTimer=setTimeout(next,1600)}
document.getElementById('rcPlay').onclick=recPlay;
function recShot(){T('视频模式导出PNG');const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d');g.drawImage(cv,0,0);const k=c.width/W;g.textAlign='center';
 const t=document.getElementById('rcT').value,st=document.getElementById('rcS').value;g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=14*k;
 g.font=`700 ${W*.085*k}px "Noto Serif SC","Songti SC",serif`;g.fillStyle='#f2c94c';g.fillText(t,c.width/2,H*.055*k+W*.085*k);
 g.font=`${W*.04*k}px "Noto Sans SC",sans-serif`;g.fillStyle='#f3ead6';g.fillText(st,c.width/2,H*.055*k+W*.17*k);
 g.font=`${W*.022*k}px sans-serif`;g.fillStyle='rgba(240,230,210,.8)';g.shadowBlur=4*k;g.fillText('brucetools.com/map · Map approval No. GS(2024)0650 (boundaries)',c.width/2,c.height-H*.015*k);
 c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(t||'China Civ Map')+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)},'image/png')}
document.getElementById('rcShot').onclick=recShot;
document.getElementById('rcLink').onclick=()=>{const q=new URLSearchParams({rec:1,t:document.getElementById('rcT').value,s:document.getElementById('rcS').value,r:document.getElementById('rcR').value,d:document.getElementById('rcD').value});const u=location.origin+location.pathname+'#'+q.toString();navigator.clipboard?navigator.clipboard.writeText(u).then(()=>{const b=document.getElementById('rcLink');b.textContent='✓ Copied';setTimeout(()=>b.textContent='🔗 Copy link',1500)}):prompt('Link',u)};
addEventListener('keydown',e=>{if(!REC||e.target.closest('#recCtl input,#recCtl textarea'))return;if(e.key===' '){e.preventDefault();recPlay()}else if(e.key==='s'||e.key==='S')recShot();else if(e.key==='Escape')setRec(false)});
function recFromHash(){const h=location.hash.slice(1);if(!/(^|&)rec=1/.test(h))return false;const q=new URLSearchParams(h);if(q.get('t')!=null)document.getElementById('rcT').value=q.get('t');if(q.get('s')!=null)document.getElementById('rcS').value=q.get('s');if(q.get('r'))document.getElementById('rcR').value=q.get('r');if(q.get('d'))document.getElementById('rcD').value=q.get('d');setRec(true);if(q.get('play')==='1')setTimeout(recPlay,800);return true}
addEventListener('hashchange',()=>{if(location.hash!==lastHash){lastHash=location.hash;applyHash()}});
resize();fit();legend();board();draw();setTimeout(()=>{{const h=location.hash;const src=/game=/.test(h)?'Game link':/rec=1/.test(h)?'Video link':/(^#|&)(c|p|vs)=/.test(h)?'City link':h.length>1?'Other link':'Direct';T('Open map',{来源:src,设备:(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth))?'Mobile':'computer'})}if(recFromHash())return;if(/game=guess/.test(location.hash)){guessStart();return}if(/game=daily/.test(location.hash)){dailyStart();return}if(/game=endless/.test(location.hash)){guessStart('endless');return}if(/game=duel/.test(location.hash)){duelStart();return}if(/game=(menu|1)/.test(location.hash)){gameMenu();return}if(location.hash.length<2||/tour=1/.test(location.hash))setTimeout(()=>tourMaybe(/tour=1/.test(location.hash)),1300);applyHash()},50);
requestAnimationFrame(()=>requestAnimationFrame(function go(){if(window.__baseWait){setTimeout(go,40);return}const l=document.getElementById('loader');if(l){l.classList.add('out');setTimeout(()=>l.remove(),700)}}));
// deep link: #city=深圳
const m=location.hash.match(/city=([^&]+)/);if(m){const c=cities.find(x=>x.short===decodeURIComponent(m[1]));if(c)setTimeout(()=>fly(c),300)}
const __CL={"btn": "Result card", "right": "correct", "streak": "streak", "ans": "Answer", "scan": "Scan to play", "save": "Long-press to save, or download and share", "dl": "⬇ Download", "share": "📤 Share", "close": "Close", "played": "Played", "win": "Win rate", "cur": "Streak", "of": "rounds", "guess": "Score", "endless": "Correct", "duel": "Best streak"},__MAPNAME="China Civ Map";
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
const __BL={"title": "Badges", "streak": "Daily streak", "days": "days", "got": "Earned", "locked": "Locked", "new": "New badge unlocked", "close": "Close", "note": "Badges are saved in this browser and shared by all maps. Finishing the daily puzzle on any map counts as a check-in for the day.", "b": [["first", "🌱", "First check-in", "Finish your first daily puzzle"], ["s3", "🔥", "Three in a row", "3-day daily streak"], ["s7", "🔥", "One full week", "7-day daily streak"], ["s30", "🏆", "Month of dedication", "30-day daily streak"], ["ace", "🎯", "First try", "Solve a daily puzzle on the first guess"], ["w10", "⭐", "Ten solved", "Solve 10 daily puzzles"], ["w50", "🌟", "Fifty solved", "Solve 50 daily puzzles"], ["all", "🌍", "All the maps", "Finish the daily puzzle on all 170 maps"], ["map3", "🗺", "Explorer", "Play games on 3 different maps"], ["g20", "🧠", "Geography whiz", "Score 20+ in a guessing round"], ["g25", "💯", "Perfect score", "Score 25/25 in a guessing round"], ["e20", "🚀", "Unstoppable", "Get 20 right in endless mode"], ["d10", "⚔", "Ten-streak", "Win 10 duels in a row"], ["d25", "🛡", "Champion", "Win 25 duels in a row"], ["q9", "🌐", "Flag spotter", "Score 9+ in the globe quiz"], ["f80", "📍", "Sharpshooter", "Score 80+ in globe find-the-country"], ["b25", "⏱", "Speed demon", "25 correct in the 60-second blitz"]]},__MAPID="cn",__DLYU="/map/daily/en/",__DLYT="🗓 Daily challenge · all 170 maps";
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
const __BZ={"name": "60-second blitz", "desc": "Which is bigger? Answer as many as you can in 60 seconds — mistakes don’t end the game", "res": "correct answers in 60 seconds", "again": "Play again", "back": "Back", "unit": "correct"};
function __blitzHud(){const g=GAME;if(!g||!g.blitz)return;const left=Math.max(0,60-Math.floor((Date.now()-g.t0)/1000));const h=document.querySelector('#game h3');if(h&&h.childNodes[0]&&h.childNodes[0].nodeType===3)h.childNodes[0].textContent='⏱ '+__BZ.name+' ';const sm=document.querySelector('#game h3 small');if(sm)sm.textContent=`⏱ ${left}s · ✓ ${g.right} / ${g.total}`}
function __blitzStart(){duelStart();const g=GAME;g.blitz=true;g.right=0;g.total=0;g.t0=Date.now();g.btoken=null;Promise.resolve(lbToken('blitz')).then(t=>g.btoken=t);try{T('60秒挑战开始')}catch(e){}__blitzHud();
 g.tm=setInterval(()=>{if(GAME!==g){clearInterval(g.tm);return}__blitzHud();if(Date.now()-g.t0>=60000){clearInterval(g.tm);__blitzEnd(g)}},250)}
function __blitzEnd(g){g.over=true;g.done=true;let best=0;const bk='blitz_best_'+__MAPID;try{best=+localStorage.getItem(bk)||0;if(g.right>best)localStorage.setItem(bk,g.right)}catch(e){}
 window.__res={k:'blitz',score:g.right,total:g.total,sub:__BZ.name};try{T('60秒挑战完成',{得分:String(g.right)})}catch(e){}
 gEl.innerHTML=`<h3>⏱ ${__BZ.name}<span>${sfxBtn()}<button class="x" id="gg_gx">×</button></span></h3><div class="q" style="font-size:48px;color:#ffd86b;font-family:'Noto Serif SC',serif">${g.right}<span style="font-size:18px;color:#cdbf9f"> / ${g.total}</span></div><div class="q">${__BZ.res}${g.right>best&&best?' · 🎉':''} · 🏆 ${Math.max(best,g.right)}</div>${lbForm('blitz')}<div class="btns"><button id="bz_again">🔁 ${__BZ.again}</button><button class="gcard">🖼 ${__CL.btn}</button><button id="bz_m">${__BZ.back}</button></div>`;
 document.getElementById('gg_gx').onclick=gameExit;lbBind('blitz',g.right,g.total,g.btoken);document.getElementById('bz_again').onclick=__blitzStart;document.getElementById('bz_m').onclick=gameMenu;try{sfx('win')}catch(e){}}
try{LBN.blitz=__BZ.name;LBU.blitz=__BZ.unit}catch(e){}
document.addEventListener('click',e=>{if(e.target.closest('.gblitz'))__blitzStart()});
if(/game=blitz/.test(location.hash))setTimeout(__blitzStart,900);
const __EM={"btn": "</> Embed on a site", "title": "Embed this map", "desc": "Paste the code below into your website, blog or article editor (HTML mode) to show this interactive map.", "size": "Size", "s1": "Wide (100% × 600)", "s2": "Square (600 × 600)", "s3": "Portrait (375 × 667)", "view": "Open the current view (place / layer / game)", "copy": "Copy code", "copied": "Copied ✓", "preview": "Preview the embed ↗", "note": "Free to use — please keep the BruceTools credit inside the map.", "open": "Open the full map on BruceTools ↗", "close": "Close"};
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
const __VT={"tpl": "Template", "none": "Custom", "gdp": "GDP top 10 (#10 → #1)", "pc": "GDP per capita top 10", "pop": "Population top 10", "gr": "Fastest GDP growth top 10", "duel": "Heavyweight duels (1 vs 2, 3 vs 4…)", "prov": "Regional tour (pick a region)", "tg": "{c}: top 10 {u} by GDP", "tpc": "{c}: top 10 by GDP per capita", "tpop": "{c}: 10 most populous {u}", "tgr": "{c}: 10 fastest-growing {u}", "tduel": "{c}: battle of the giants", "tprov": "{p}: GDP tour", "sub": "Real data, {y}", "sub10": "Real data, {y} · #10 → #1", "subgr": "Avg. nominal growth {a}→{y}", "vid": "🎥 Record video", "vrec": "⏺ Recording… (tap to stop)", "vno": "This browser can’t record the tab. Use Chrome or Edge on a computer, or screen-record the 9:16 area.", "vhint": "Your browser will ask what to share — choose “This tab”. The vertical video downloads automatically when it ends.", "vdone": "Video downloaded"},__VC="China",__VU="cities";
(function(){if(!document.getElementById('recCtl'))return;const V=__VT;const $=id=>document.getElementById(id);
const fm=(t,o)=>t.replace(/\{(\w)\}/g,(_,k)=>o[k]!=null?o[k]:'');
const yr=Math.max(...cities.map(c=>+c.gdpYear||0).filter(Boolean))||'';const y0=(cities.find(c=>c.gh&&c.gh.length)||{gh:[]}).gh.length?yr-(cities.find(c=>c.gh&&c.gh.length).gh.length):'';
const ok=cities.filter(c=>c.gdp&&c.pop);const nm=c=>c.short;
const top=(f,n)=>ok.filter(c=>f(c)!=null&&isFinite(f(c))).sort((a,b)=>f(b)-f(a)).slice(0,n);
const pcv=c=>c.gdp/c.pop,grv=c=>{try{return cagr(c)}catch(e){return null}};
function lensTo(l){const b=document.querySelector(`#lens button[data-l="${l}"]`);if(b&&!b.classList.contains('on'))b.click()}
const P={};ok.forEach(c=>{(P[c.prov]=P[c.prov]||[]).push(c)});const PL=Object.keys(P).filter(k=>P[k].length>1).sort((a,b)=>P[b].reduce((s,c)=>s+c.gdp,0)-P[a].reduce((s,c)=>s+c.gdp,0));
const sel=$('rcTpl'),ps=$('rcTplP');$('rcTplT').textContent=V.tpl;
[['none',V.none],['gdp',V.gdp],['pc',V.pc],['pop',V.pop],['gr',V.gr],['duel',V.duel]].concat(PL.length?[['prov',V.prov]]:[]).forEach(([k,t])=>{const o=document.createElement('option');o.value=k;o.textContent=t;sel.appendChild(o)});
PL.forEach(p=>{const o=document.createElement('option');o.value=p;o.textContent=p;ps.appendChild(o)});
function apply(){const k=sel.value;ps.style.display=k==='prov'?'':'none';if(k==='none')return;const c=__VC,u=__VU;let r=[],t='',s=fm(V.sub,{y:yr});
 if(k==='gdp'){r=top(c=>c.gdp,10).reverse().map(nm);t=fm(V.tg,{c,u});s=fm(V.sub10,{y:yr});lensTo('gdp')}
 else if(k==='pc'){r=top(pcv,10).reverse().map(nm);t=fm(V.tpc,{c,u});s=fm(V.sub10,{y:yr});lensTo('pc')}
 else if(k==='pop'){r=top(c=>c.pop,10).reverse().map(nm);t=fm(V.tpop,{c,u});s=fm(V.sub10,{y:yr});lensTo('density')}
 else if(k==='gr'){r=top(grv,10).reverse().map(nm);t=fm(V.tgr,{c,u});s=fm(V.subgr,{a:y0,y:yr});lensTo('gr')}
 else if(k==='duel'){const a=top(c=>c.gdp,8);for(let i=0;i+1<a.length;i+=2)r.push(nm(a[i])+' vs '+nm(a[i+1]));t=fm(V.tduel,{c,u});lensTo('gdp')}
 else if(k==='prov'){const p=ps.value||PL[0];r=[p].concat(P[p].sort((a,b)=>b.gdp-a.gdp).slice(0,8).map(nm));t=fm(V.tprov,{p});lensTo('gdp')}
 $('rcT').value=t;$('rcS').value=s;$('rcR').value=r.join(', ');$('rcD').value=k==='duel'?5:3;$('rcTL').checked=false;recText();try{T('视频模板',{模板:k})}catch(e){}}
sel.addEventListener('change',apply);ps.addEventListener('change',apply);
// ---- 录制视频：共享当前标签页，裁出 9:16 区域，导出 mp4/webm ----
const vb=$('rcVid');vb.textContent=V.vid;const can=!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&window.MediaRecorder);
let recA=null;
async function vrec(){if(recA){recA.stop();return}if(!can){alert(V.vno);return}
 let st;try{st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30},audio:false,preferCurrentTab:true,selfBrowserSurface:'include'})}catch(e){return}
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=st;await v.play().catch(()=>{});
 const ov=document.getElementById('recOv'),R0=ov.getBoundingClientRect();const OW=1080,OH=Math.round(OW*R0.height/R0.width/2)*2;
 const out=document.createElement('canvas');out.width=OW;out.height=OH;const g=out.getContext('2d');
 const types=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'];const mt=types.find(t=>MediaRecorder.isTypeSupported(t))||'';
 const mr=new MediaRecorder(out.captureStream(30),mt?{mimeType:mt,videoBitsPerSecond:8e6}:{});const ch=[];mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
 let live=true;const loop=()=>{if(!live)return;const R=ov.getBoundingClientRect(),kx=v.videoWidth/innerWidth,ky=v.videoHeight/innerHeight;
  if(v.videoWidth)g.drawImage(v,R.left*kx,R.top*ky,R.width*kx,R.height*ky,0,0,OW,OH);requestAnimationFrame(loop)};loop();
 mr.onstop=()=>{live=false;st.getTracks().forEach(t=>t.stop());clearInterval(w);recA=null;vb.textContent=V.vid;document.body.classList.remove('vrec');if(document.body.classList.contains('playing'))recPlay();
  const b=new Blob(ch,{type:mt||'video/webm'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=($('rcT').value||__MAPNAME)+(/mp4/.test(mt)?'.mp4':'.webm');document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);try{T('视频模式导出视频',{格式:/mp4/.test(mt)?'mp4':'webm'})}catch(e){}};
 recA=mr;mr.start(500);vb.textContent=V.vrec;document.body.classList.add('vrec');
 setTimeout(()=>{if(!document.body.classList.contains('playing'))recPlay()},700);let seen=false;
 const w=setInterval(()=>{const p=document.body.classList.contains('playing');if(p)seen=true;if(seen&&!p&&recA){setTimeout(()=>recA&&recA.stop(),600)}},300);
 st.getVideoTracks()[0].addEventListener('ended',()=>recA&&recA.stop())}
vb.addEventListener('click',vrec);vb.title=V.vhint;
const tip=document.querySelector('#recCtl .tip');if(tip&&can){const d=document.createElement('div');d.className='tip';d.textContent='🎥 '+V.vhint;tip.after(d)}
const st=document.createElement('style');st.textContent='#rcTplL select{width:100%;margin-top:3px;padding:4px;background:#0d1117;color:#e9e2cf;border:1px solid #333c47;border-radius:6px;font:inherit}#rcVid{background:linear-gradient(180deg,#e45b5b,#a52d2d)!important;color:#fff!important}body.vrec #recCtl{opacity:.25}';document.head.appendChild(st);
})();
const __FP={"btn": "👣 Footprint", "title": "My Civ Footprint", "hint": "Tap places on the map to mark them visited; tap again to undo", "explored": "Explored", "pop": "Population", "gdp": "GDP", "wonders": "Wonders", "poster": "🖼 Make poster", "exit": "Exit", "clear": "Clear", "ranks": ["Scout", "Traveler", "Explorer", "Conqueror", "Ruler of the Realm"]},__FPID="cn";
(function(){const E=__FP,MID=__FPID,KEY='civ_fp';let all={};try{all=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const key=c=>c.zs||c.short;let V=new Set(all[MID]||[]);let on=false,fc=null,armed=0;
const save=()=>{all[MID]=[...V];try{localStorage.setItem(KEY,JSON.stringify(all))}catch(e){}};
const st=document.createElement('style');st.textContent=`#fpBtn{position:fixed;right:14px;top:calc(50% - 166px);z-index:7;white-space:nowrap;background:rgba(20,26,34,.92);border:1.5px solid rgba(159,224,122,.75);color:#c9f0a8;border-radius:16px;padding:6px 10px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#fpBtn.on{background:#9fe07a;color:#14200c}body.rec #fpBtn,body.po #fpBtn,body.emb #fpBtn,body.rec #fpBar,body.po #fpBar{display:none!important}
#fpBar{position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:8;display:none;background:rgba(16,22,30,.95);border:1.5px solid rgba(159,224,122,.7);border-radius:14px;padding:8px 12px;color:#e9e2cf;font-size:13px;box-shadow:0 6px 20px rgba(0,0,0,.5);max-width:94vw;text-align:center}
#fpBar .r{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}#fpBar b{color:#ffe28a;font-size:15px}#fpBar .t{color:#9fe07a;font-weight:700}
#fpBar button{padding:5px 10px;border-radius:9px;border:1px solid rgba(217,178,95,.7);background:transparent;color:#ffe7a3;cursor:pointer;font-family:inherit;font-size:12.5px}#fpBar button.go{background:linear-gradient(180deg,#e7c46f,#b98f3a);color:#1a1408;font-weight:700}
#fpBar small{display:block;opacity:.65;margin-top:4px;font-size:11.5px}
#fpOv{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.82);display:none;flex-direction:column;align-items:center;justify-content:center;padding:12px;gap:10px}#fpOv img{max-width:92vw;max-height:74vh;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#fpOv .ac{display:flex;gap:8px}#fpOv .ac a,#fpOv .ac button{padding:9px 16px;border-radius:10px;border:1px solid rgba(217,178,95,.7);background:linear-gradient(180deg,#e7c46f,#b98f3a);color:#1a1408;font-weight:700;text-decoration:none;cursor:pointer;font-family:inherit;font-size:14px}#fpOv small{color:#cdbf9f}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#fpBtn{top:168px;right:10px;padding:5px 9px;font-size:12px}#fpBar{top:96px;font-size:12px;padding:6px 8px}#fpBar .r{gap:6px}#fpBar .t{display:none}#fpBar small{font-size:10.5px}}`;document.head.appendChild(st);
function stats(){let n=0,p=0,g=0,w=0,P=0,G=0;cities.forEach(c=>{P+=c.pop||0;G+=c.gdp||0;if(V.has(key(c))){n++;p+=c.pop||0;g+=c.gdp||0;w+=(c.wd||[]).length}});
 const f=n/cities.length;return{n,tot:cities.length,pp:P?p/P*100:0,gp:G?g/G*100:0,w,rank:n?E.ranks[n===cities.length?4:f>=.6?3:f>=.3?2:f>=.1?1:0]:''}}
const pc=v=>(v>0&&v<1?'<1':Math.round(v))+'%';
function fog(){if(fc)return fc;const w=Math.ceil(COLS*HW*BS+HW*BS),h=Math.ceil(ROWS*VH*BS+R*BS*2);fc=document.createElement('canvas');fc.width=w;fc.height=h;const g=fc.getContext('2d');
 const vp=new Uint8Array(D.prefs.length);cities.forEach(c=>{if(V.has(key(c)))vp[c.prefIdx]=1});g.fillStyle='rgba(8,12,20,.74)';g.beginPath();let n=0;
 for(let k=0;k<N;k++){const p=PREF[k];if(p<0||vp[p])continue;const[x,y]=hc(k);hexPath(g,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,1.04);if(++n%400===0){g.fill();g.beginPath()}}g.fill();
 const vis=k=>{const p=PREF[k];return p>=0&&vp[p]},ED=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]];g.fillStyle='rgba(255,224,130,.10)';g.strokeStyle='#ffd86b';g.lineWidth=Math.max(1.5,R*BS*0.16);g.lineCap='round';g.beginPath();const lit=[];
 for(let k=0;k<N;k++){if(!vis(k))continue;lit.push(k);const j=(k/COLS)|0,i=k-j*COLS,o=j&1,[x,y]=hc(k),X=(x-M.minx+HW/2)*BS,Y=(y-M.miny+R)*BS;const nb=[[i+1,j],[o?i+1:i,j+1],[o?i:i-1,j+1],[i-1,j],[o?i:i-1,j-1],[o?i+1:i,j-1]];
  nb.forEach(([ii,jj],e)=>{if(ii>=0&&ii<COLS&&jj>=0&&jj<ROWS&&vis(jj*COLS+ii))return;const[a,b]=ED[e];g.moveTo(X+HX[a]*BS,Y+HY[a]*BS);g.lineTo(X+HX[b]*BS,Y+HY[b]*BS)})}g.stroke();
 g.beginPath();lit.forEach((k,n)=>{const[x,y]=hc(k);hexPath(g,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,1)});g.fill();return fc}
window.__fog=()=>{if(!on)return;const c=fog(),s=view.s;ctx.imageSmoothingEnabled=true;ctx.drawImage(c,sx(M.minx-HW/2),sy(M.miny-R),c.width/BS*s,c.height/BS*s)};
let bar=null;function upd(){if(!bar)return;const S=stats();bar.querySelector('.r').innerHTML=`<span class="t">${E.btn}</span><span>${E.explored} <b>${S.n}</b>/${S.tot}</span><span>👥 ${E.pop} <b>${pc(S.pp)}</b></span><span>💴 ${E.gdp} <b>${pc(S.gp)}</b></span><span>🏛 ${E.wonders} <b>${S.w}</b></span><button class="go" data-a="p">${E.poster}</button><button data-a="c">${E.clear}</button><button data-a="x">${E.exit}</button>`}
function toggle(c){const k=key(c);if(V.has(k))V.delete(k);else V.add(k);save();fc=null;upd();draw();try{T('足迹标记',{地图:MID,数量:V.size})}catch(e){}}
function setOn(v){on=v;btn.classList.toggle('on',on);if(on&&!bar){bar=document.createElement('div');bar.id='fpBar';bar.innerHTML=`<div class="r"></div><small>${E.hint}</small>`;document.body.appendChild(bar);
  bar.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(a==='x')setOn(false);else if(a==='p')poster();else if(a==='c'){if(armed&&Date.now()-armed<3000){V=new Set();save();fc=null;armed=0;upd();draw()}else{armed=Date.now();e.target.textContent=E.clear+' ?'}}})}
 if(bar)bar.style.display=on?'block':'none';if(on){try{if(typeof window.__close==='function'&&document.getElementById('panel').innerHTML)window.__close()}catch(e){}upd();try{T('足迹模式',{地图:MID})}catch(e){}}draw()}
const btn=document.createElement('button');btn.id='fpBtn';btn.textContent=E.btn;btn.onclick=()=>setOn(!on);document.body.appendChild(btn);
const _oc=openCity;openCity=function(c){if(on&&!GAME&&!REC&&c&&c.prefIdx!=null){toggle(c);return}return _oc.apply(this,arguments)};
function poster(){const S=stats(),W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1d2937');bg.addColorStop(1,'#0b1118');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(217,178,95,.85)';g.lineWidth=4;g.strokeRect(30,30,W-60,H-60);g.strokeStyle='rgba(217,178,95,.3)';g.lineWidth=2;g.strokeRect(44,44,W-88,H-88);
 const F='"Noto Serif SC","Songti SC","Noto Serif JP",Georgia,serif',Sf='"PingFang SC","Hiragino Sans","Microsoft YaHei",sans-serif';
 g.textAlign='center';g.fillStyle='#cdbf9f';g.font=`32px ${Sf}`;g.fillText(__MAPNAME,W/2,120);let fs=64;g.font=`bold ${fs}px ${F}`;while(g.measureText(E.title).width>W-160&&fs>36){fs-=4;g.font=`bold ${fs}px ${F}`}g.fillStyle='#fff';g.fillText(E.title,W/2,200);
 if(S.rank){g.fillStyle='#9fe07a';g.font=`bold 40px ${F}`;g.fillText('— '+S.rank+' —',W/2,262)}
 const base=getCache('terrain'),fg=fog(),bx=70,by=300,bw=W-140,bh=600;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<N;k++){if(PREF[k]<0)continue;const[x,y]=hc(k),X=(x-M.minx+HW/2)*BS,Y=(y-M.miny+R)*BS;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}const pd=R*BS*3;x0-=pd;x1+=pd;y0-=pd;y1+=pd;
 const sc=Math.min(bw/(x1-x0),bh/(y1-y0)),dw=base.width*sc,dh=base.height*sc,dx=bx+(bw-(x1-x0)*sc)/2-x0*sc,dy=by+(bh-(y1-y0)*sc)/2-y0*sc;
 g.fillStyle='#16324b';g.fillRect(bx,by,bw,bh);g.save();g.beginPath();g.rect(bx,by,bw,bh);g.clip();g.drawImage(base,dx,dy,dw,dh);g.drawImage(fg,dx,dy,dw,dh);
 g.fillStyle='#ffe28a';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=2;cities.forEach(q=>{if(!V.has(key(q)))return;const X=dx+(q.x-M.minx+HW/2)*BS*sc,Y=dy+(q.y-M.miny+R)*BS*sc;g.beginPath();g.arc(X,Y,6,0,7);g.fill();g.stroke()});g.restore();
 g.strokeStyle='rgba(217,178,95,.6)';g.lineWidth=2;g.strokeRect(bx,by,bw,bh);
 const cols=[[S.n+'/'+S.tot,E.explored],[pc(S.pp),E.pop],[pc(S.gp),E.gdp],[String(S.w),E.wonders]];cols.forEach((a,i)=>{const x=W/2+(i-1.5)*240;g.fillStyle=i?'#fff':'#ffd86b';g.font=`bold 58px ${F}`;g.fillText(a[0],x,1000);g.fillStyle='#9aa3a8';let f2=28;g.font=`${f2}px ${Sf}`;while(g.measureText(a[1]).width>225&&f2>16){f2-=2;g.font=`${f2}px ${Sf}`}g.fillText(a[1],x,1045)});
 const url=location.origin+location.pathname+'#fp=1';let hasQ=false;if(typeof drawQR==='function')try{const q=document.createElement('canvas');q.width=q.height=180;drawQR(q,url,180,10);g.fillStyle='#fff';g.fillRect(W/2-110,1085,220,220);g.drawImage(q,W/2-90,1105,180,180);hasQ=true}catch(e){}
 g.fillStyle='#cdbf9f';if(hasQ){g.textAlign='left';g.font=`26px ${Sf}`;g.fillText(__CL.scan,W/2+130,1185);g.fillText(location.host+location.pathname,W/2+130,1225)}else{g.font=`bold 38px ${Sf}`;g.fillText('👉 '+location.host+location.pathname,W/2,1200)}
 const im=c.toDataURL('image/png');let ov=document.getElementById('fpOv');if(!ov){ov=document.createElement('div');ov.id='fpOv';ov.innerHTML=`<img alt=""><small>${__CL.save}</small><div class="ac"><a id="fpDl" download="my-civ-footprint.png">${__CL.dl}</a><button id="fpSh" style="display:none">${__CL.share}</button><button id="fpX">${__CL.close}</button></div>`;document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.id==='fpX')ov.style.display='none'})}
 ov.querySelector('img').src=im;document.getElementById('fpDl').href=im;ov.style.display='flex';
 c.toBlob(b=>{try{const f=new File([b],'my-civ-footprint.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){const sb=document.getElementById('fpSh');sb.style.display='';sb.onclick=()=>navigator.share({files:[f],text:url}).catch(()=>{})}}catch(e){}});
 try{T('足迹海报',{地图:MID,数量:S.n})}catch(e){}}
if(/[#&]fp=1/.test(location.hash))setTimeout(()=>setOn(true),600);
})();
const __WAR={"btn": "⚔ Honor War", "title": "Home Turf Honor War", "rules": "Pick a home turf: every mini-game you play then adds power to it. A new season starts each month.", "pick": "⚔ Make this my home turf", "serving": "⚔ My home turf", "mine": "Your home turf is {c}; you have added {p} power this season", "nopick": "No home turf yet: open a place on the map and tap “⚔ Make this my home turf”", "empty": "Nobody is on the board this season yet. Be the first!", "gain": "+{p} power → {c} · rank {r}", "pts": "power", "last": "Last season’s champion", "play": "🎮 Play a round", "season": "Season"},__WARID="cn";
(function(){const E=__WAR,MID=__WARID,GPX=typeof GP!=='undefined'?GP:'',OK=LB_OK||/[?&]wartest=1/.test(location.search);if(!OK)return;
let all={};try{all=JSON.parse(localStorage.getItem('civ_war')||'{}')||{}}catch(e){}let home=all[MID]||null,B=null,top3=[];
const kOf=c=>c.zs||c.short,byKey=k=>cities.find(c=>kOf(c)===k),nm=k=>{const c=byKey(k);return c?c.short:k},es=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
if(home&&!byKey(home))home=null;
const st=document.createElement('style');st.textContent=`#warOv{position:fixed;inset:0;z-index:61;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:12px}
#warOv .wb{background:#151b23;border:1px solid rgba(217,178,95,.6);border-radius:14px;max-width:460px;width:100%;max-height:88vh;overflow:auto;padding:16px 18px;color:#e9e2cf;font-size:13px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#warOv h3{margin:0 0 4px;font-size:18px;color:#ffe7a3;display:flex;justify-content:space-between;align-items:center}#warOv h3 small{font-size:12px;color:#9aa3a8;font-weight:400}#warOv h3 button{background:none;border:0;color:#e9e2cf;font-size:22px;cursor:pointer}
#warOv p{margin:4px 0 8px;opacity:.8;line-height:1.5}#warOv .me{background:rgba(159,224,122,.12);border:1px solid rgba(159,224,122,.5);border-radius:10px;padding:8px 10px;margin:8px 0;color:#d6f3bf}
#warOv ol{list-style:none;margin:8px 0;padding:0}#warOv li{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;cursor:pointer}#warOv li:nth-child(odd){background:rgba(255,255,255,.04)}#warOv li:hover{background:rgba(217,178,95,.15)}#warOv li.h{outline:1.5px solid #9fe07a}
#warOv li .rk{width:28px;text-align:center}#warOv li .nm{flex:1;font-weight:700;color:#fff}#warOv li .pt{color:#ffd86b;font-weight:700}#warOv li .n{color:#9aa3a8;font-size:12px;width:46px;text-align:right}
#warOv .ac{display:flex;gap:8px;margin-top:10px}#warOv .ac button{flex:1;padding:9px;border-radius:10px;border:1px solid rgba(217,178,95,.7);background:linear-gradient(180deg,#e7c46f,#b98f3a);color:#1a1408;font-weight:700;cursor:pointer;font-family:inherit}
#warOv .pv{font-size:12px;color:#cdbf9f;margin-top:6px}
#warToast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:70;background:rgba(20,32,12,.96);border:1.5px solid #9fe07a;color:#d6f3bf;border-radius:14px;padding:9px 16px;font-size:14px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.5);cursor:pointer;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
.gwar{width:100%;margin:0 0 8px;padding:8px;border-radius:10px;border:1px solid rgba(159,224,122,.6);background:rgba(159,224,122,.12);color:#d6f3bf;cursor:pointer;font-family:inherit;font-size:13px}`;document.head.appendChild(st);
const save=()=>{all[MID]=home;try{localStorage.setItem('civ_war',JSON.stringify(all))}catch(e){}};
async function load(){try{B=await (await fetch(`/api/war?map=${MID}&uid=${lbUid()}`)).json();top3=(B.top||[]).slice(0,3).map(x=>byKey(x.city));draw()}catch(e){}return B}
function toast(t){let d=document.getElementById('warToast');if(!d){d=document.createElement('div');d.id='warToast';d.onclick=()=>{d.style.display='none';open()};document.body.appendChild(d)}d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',5000)}
window.__warLabel=()=>E.btn+(home?' · '+es(nm(home)):'');
async function open(){let ov=document.getElementById('warOv');if(!ov){ov=document.createElement('div');ov.id='warOv';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.wx')){ov.style.display='none';return}
   if(e.target.closest('.wp')){ov.style.display='none';try{gameMenu()}catch(x){}return}const li=e.target.closest('li[data-k]');if(li){const c=byKey(li.dataset.k);if(c){ov.style.display='none';try{fly(c,Math.max(view.s,0.7))}catch(x){}openCity(c)}}})}
 const html=()=>{const top=(B&&B.top)||[],mine=home&&B&&B.me?((B.me.find(x=>x.city===home)||{}).pts||0):0;
  return `<div class="wb"><h3><span>⚔ ${E.title} <small>${E.season} ${B?es(B.season):''}</small></span><button class="wx">×</button></h3><p>${E.rules}</p><div class="me">${home?E.mine.replace('{c}','<b>'+es(nm(home))+'</b>').replace('{p}','<b>'+mine+'</b>'):E.nopick}</div>
  ${top.length?'<ol>'+top.slice(0,20).map((x,i)=>`<li data-k="${es(x.city)}" class="${x.city===home?'h':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nm">${es(nm(x.city))}</span><span class="pt">${x.pts} ${E.pts}</span><span class="n">👥 ${x.n}</span></li>`).join('')+'</ol>':`<p style="text-align:center;padding:14px 0">${E.empty}</p>`}
  ${B&&B.prev&&B.prev.length?`<div class="pv">🏆 ${E.last}: <b>${es(nm(B.prev[0].city))}</b> · ${B.prev[0].pts} ${E.pts}</div>`:''}<div class="ac"><button class="wp">${E.play}</button><button class="wx">${__CL.close}</button></div></div>`};
 ov.innerHTML=html();ov.style.display='flex';await load();ov.innerHTML=html();try{T('打开荣誉战',{地图:MID})}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('.gwar'))open()});
function addBtn(c){if(GAME||!c||c.prefIdx==null)return;const hd=panel.querySelector('.hd');if(!hd||hd.querySelector('.warb'))return;const cs=hd.querySelectorAll('.cmpb');if(!cs.length)return;const k=kOf(c),b=document.createElement('button');b.className='cmpb warb';
 const paint=()=>{const on=home===k;b.textContent=on?E.serving:E.pick;b.style.cssText=on?'background:#9fe07a;color:#14200c;border-color:#9fe07a;font-weight:700':'border-color:rgba(159,224,122,.6);color:#d6f3bf;background:rgba(159,224,122,.12)'};paint();
 b.onclick=()=>{if(home!==k){home=k;save();paint();draw();try{T('选主场',{地图:MID})}catch(e){}}open()};cs[cs.length-1].after(b)}
const _oc=openCity;openCity=function(c){const r=_oc.apply(this,arguments);try{addBtn(c)}catch(e){}return r};
async function send(game,score,token){if(!home||!token)return;try{const r=await fetch('/api/war/add',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({game:GPX+game,token,score,city:home,uid:lbUid()})});const d=await r.json();
  if(d&&d.ok&&d.pts>0){toast(E.gain.replace('{p}',d.pts).replace('{c}',nm(home)).replace('{r}',d.rank));load()}}catch(e){}}
const _lb=lbBind;lbBind=function(game,score,detail,token){try{send(game,score,token)}catch(e){}return _lb.apply(this,arguments)};
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(GAME||REC)return;const s=view.s,rr=Math.max(15,R*s*1.7);const ring=(c,col,ic)=>{if(!c||c.hex==null||c.hex<0)return;const[x,y]=hc(c.hex),X=sx(x),Y=sy(y);ctx.save();ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=16;ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y,rr,0,7);ctx.stroke();ctx.shadowBlur=0;if(ic){ctx.font='18px serif';ctx.textAlign='center';ctx.fillText(ic,X,Y+rr+18)}ctx.restore()};
 const hc0=home?byKey(home):null;if(hc0&&!top3.includes(hc0))ring(hc0,'#9fe07a','⚔');top3.forEach((c,i)=>ring(c,['#ffd700','#dfe5ea','#d08a4a'][i],['🥇','🥈','🥉'][i]))};
setTimeout(load,1800);if(/[#&]war=1/.test(location.hash))setTimeout(open,900);
})();
const __PN={"btn": "📜 {y} patch notes", "title": "Version {y} patch notes", "sub": "GDP changes from {a} to {y}, written as game patch notes", "buff": "🔺 Buffs", "nerf": "🔻 Nerfs", "rank": "⚔ Rank changes", "in10": "🏆 New in the top 10", "out10": "Out of the top 10", "sum": "⚖ Balance overview", "sumT": "Total GDP {g}; {u} up, {d} down", "none": "None this version", "copy": "📋 Copy notes", "copied": "Copied ✓", "note": "Nominal change at current prices, not adjusted for inflation. Tap a name for details. 2025 figures are preliminary and some 2024 figures predate revisions, so treat the changes as indicative", "excl": "{n} more places show abnormal swings that look like statistical revisions and are left out"};
(function(){const E=__PN;const cs=cities.filter(c=>c.gh&&c.gh.length&&c.gh[c.gh.length-1]>0&&c.gdp>0);if(cs.length<4)return;
const yc={};cs.forEach(c=>{const y=parseInt(c.gdpYear)||0;yc[y]=(yc[y]||0)+1});const Y=+Object.keys(yc).sort((a,b)=>yc[b]-yc[a])[0];if(!Y)return;const A=Y-1,f=t=>t.replace(/\{y\}/g,Y).replace(/\{a\}/g,A);
const es=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),pc=g=>(g>=0?'+':'')+g.toFixed(1)+'%';
function calc(){let R=cs.map(c=>({c,p:c.gh[c.gh.length-1],v:c.gdp})).map(r=>(r.g=(r.v/r.p-1)*100,r));

 const gs=R.map(r=>r.g).sort((a,b)=>a-b),q=f=>gs[Math.min(gs.length-1,Math.floor(gs.length*f))],med=q(.5),lim=Math.max(8,4*(q(.75)-q(.25)));const all=R.length;R=R.filter(r=>Math.abs(r.g-med)<=lim);const ex=all-R.length;
 [...R].sort((a,b)=>b.p-a.p).forEach((r,i)=>r.rp=i+1);[...R].sort((a,b)=>b.v-a.v).forEach((r,i)=>r.rv=i+1);R.forEach(r=>r.d=r.rp-r.rv);
 const n=R.length,k=Math.min(8,Math.max(2,Math.ceil(n/3))),byG=[...R].sort((a,b)=>b.g-a.g);
 const P=R.reduce((a,r)=>a+r.p,0),V=R.reduce((a,r)=>a+r.v,0);
 return{buff:byG.filter(r=>r.g>0).slice(0,k),nerf:byG.filter(r=>r.g<0).reverse().slice(0,Math.min(6,k)),up:R.filter(r=>r.d>0).sort((a,b)=>b.d-a.d||a.rv-b.rv).slice(0,6),dn:R.filter(r=>r.d<0).sort((a,b)=>a.d-b.d||a.rv-b.rv).slice(0,4),
  in10:n>=25?R.filter(r=>r.rv<=10&&r.rp>10).sort((a,b)=>a.rv-b.rv):[],out10:n>=25?R.filter(r=>r.rp<=10&&r.rv>10).sort((a,b)=>a.rv-b.rv):[],tg:(V/P-1)*100,u:R.filter(r=>r.g>0).length,d:R.filter(r=>r.g<0).length,ex}}
const st=document.createElement('style');st.textContent=`#pnBtn{position:fixed;right:14px;top:calc(50% - 204px);z-index:7;white-space:nowrap;background:rgba(20,26,34,.92);border:1.5px solid rgba(240,168,104,.75);color:#ffd2a8;border-radius:16px;padding:6px 10px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;box-shadow:0 4px 14px rgba(0,0,0,.4)}
body.rec #pnBtn,body.po #pnBtn,body.emb #pnBtn,body.game #pnBtn,body.game #fpBtn{display:none!important}
#pnOv{position:fixed;inset:0;z-index:61;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:12px}
#pnOv .pb{background:#151b23;border:1px solid rgba(240,168,104,.6);border-radius:14px;max-width:520px;width:100%;max-height:88vh;overflow:auto;padding:16px 18px;color:#e9e2cf;font-size:13.5px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#pnOv h3{margin:0 0 2px;font-size:19px;color:#ffe7a3;display:flex;justify-content:space-between;align-items:center}#pnOv h3 button{background:none;border:0;color:#e9e2cf;font-size:22px;cursor:pointer}
#pnOv .sb{opacity:.75;margin:0 0 8px;line-height:1.5}#pnOv h4{margin:12px 0 4px;font-size:14px;color:#ffd2a8;border-bottom:1px solid rgba(240,168,104,.3);padding-bottom:3px}
#pnOv .ln{display:flex;justify-content:space-between;gap:8px;padding:3px 6px;border-radius:6px;cursor:pointer}#pnOv .ln:hover{background:rgba(217,178,95,.15)}#pnOv .ln b{color:#fff;font-weight:700}#pnOv .ln .up{color:#9fe07a;font-weight:700}#pnOv .ln .dn{color:#ff9d8a;font-weight:700}
#pnOv .no{opacity:.55;padding:3px 6px}#pnOv .nt{font-size:11.5px;opacity:.6;margin-top:10px;line-height:1.5}
#pnOv .ac{display:flex;gap:8px;margin-top:10px}#pnOv .ac button{flex:1;padding:9px;border-radius:10px;border:1px solid rgba(217,178,95,.7);background:linear-gradient(180deg,#e7c46f,#b98f3a);color:#1a1408;font-weight:700;cursor:pointer;font-family:inherit}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#pnBtn{top:202px;right:10px;padding:5px 9px;font-size:12px}}`;document.head.appendChild(st);
const ln=(r,t,cl)=>`<div class="ln" data-i="${cities.indexOf(r.c)}"><b>${es(r.c.short)}</b><span class="${cl}">${t}</span></div>`,sec=(h,a)=>`<h4>${h}</h4>${a.length?a.join(''):`<div class="no">${E.none}</div>`}`;
function text(D){const L=[f(E.title)+' · '+__MAPNAME,''];const add=(h,a)=>{if(a.length){L.push(h);a.forEach(x=>L.push('  '+x));L.push('')}};
 add(E.buff,D.buff.map(r=>r.c.short+' '+pc(r.g)));add(E.nerf,D.nerf.map(r=>r.c.short+' '+pc(r.g)));add(E.rank,D.up.map(r=>`${r.c.short} ↑${r.d} → #${r.rv}`).concat(D.dn.map(r=>`${r.c.short} ↓${-r.d} → #${r.rv}`)));
 add(E.in10,D.in10.map(r=>`${r.c.short} #${r.rp} → #${r.rv}`));L.push(E.sum+': '+E.sumT.replace('{g}',pc(D.tg)).replace('{u}',D.u).replace('{d}',D.d));L.push(location.origin+location.pathname+'#patch=1');return L.join('\n')}
function open(){const D=calc();let ov=document.getElementById('pnOv');if(!ov){ov=document.createElement('div');ov.id='pnOv';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.px')){ov.style.display='none';return}
   const cp=e.target.closest('.pc');if(cp){const t=text(calc()),done=()=>{cp.textContent=E.copied;setTimeout(()=>cp.textContent=E.copy,1600)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,()=>{});try{T('复制更新公告')}catch(x){}return}
   const l=e.target.closest('.ln');if(l){const c=cities[+l.dataset.i];if(c){ov.style.display='none';try{fly(c,Math.max(view.s,0.7))}catch(x){}openCity(c)}}})}
 ov.innerHTML=`<div class="pb"><h3><span>📜 ${f(E.title)}</span><button class="px">×</button></h3><div class="sb">${f(E.sub)}</div>
 ${sec(E.buff,D.buff.map(r=>ln(r,pc(r.g),'up')))}${sec(E.nerf,D.nerf.map(r=>ln(r,pc(r.g),'dn')))}
 ${sec(E.rank,D.up.map(r=>ln(r,`↑${r.d} → #${r.rv}`,'up')).concat(D.dn.map(r=>ln(r,`↓${-r.d} → #${r.rv}`,'dn'))))}
 ${D.in10.length||D.out10.length?sec(E.in10,D.in10.map(r=>ln(r,`#${r.rp} → #${r.rv}`,'up')))+(D.out10.length?sec(E.out10,D.out10.map(r=>ln(r,`#${r.rp} → #${r.rv}`,'dn'))):''):''}
 <h4>${E.sum}</h4><div class="no" style="opacity:.9">${E.sumT.replace('{g}','<b>'+pc(D.tg)+'</b>').replace('{u}','<b>'+D.u+'</b>').replace('{d}','<b>'+D.d+'</b>')}</div>
 <div class="nt">${D.ex?E.excl.replace("{n}",D.ex)+"<br>":""}${E.note}</div><div class="ac"><button class="pc">${E.copy}</button><button class="px">${__CL.close}</button></div></div>`;ov.style.display='flex';try{T('打开更新公告')}catch(e){}}
const btn=document.createElement('button');btn.id='pnBtn';btn.textContent=f(E.btn);btn.onclick=open;document.body.appendChild(btn);
if(/[#&]patch=1/.test(location.hash))setTimeout(open,900);
})();

;(()=>{try{
if(typeof TER==='undefined'||typeof HX==='undefined'||typeof nbrs!=='function'||/[#&]water=0/.test(location.hash))return;
const WAT=t=>t===0||t===1||t===11;
const _NO=[[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]],_NE=[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]];
function nbAcross(k,a){const j=(k/COLS)|0,i=k-j*COLS,d=(j&1?_NO:_NE)[a],ii=i+d[0],jj=j+d[1];return ii>=0&&ii<COLS&&jj>=0&&jj<ROWS?jj*COLS+ii:-1}
// 陆地边界环（只取和水相邻的边；出界的边不算海岸，用于填充时补齐）
const seg=new Map(),key=(x,y)=>Math.round(x*4)*67108864+Math.round(y*4);
const IW=k=>WAT(TER[k])&&!(typeof URB!=='undefined'&&URB[k]);
for(let k=0;k<N;k++){if(IW(k))continue;const[x,y]=hc(k);for(let a=0;a<6;a++){const n=nbAcross(k,a);if(n>=0&&!IW(n))continue;const b=(a+1)%6;const p0=[x+HX[a],y+HY[a]],p1=[x+HX[b],y+HY[b],n<0?1:0];const k0=key(p0[0],p0[1]);(seg.get(k0)||seg.set(k0,[]).get(k0)).push([p0,p1])}}
const RINGS=[];for(const[k0,arr]of seg){while(arr.length){const[s0,s1]=arr.pop();const r=[s0,s1];let cur=s1,g=0;while(g++<400000){const kk=key(cur[0],cur[1]);const nx=seg.get(kk);if(!nx||!nx.length)break;const[,q1]=nx.pop();r.push(q1);cur=q1;if(kk===k0)break}RINGS.push(r)}}
// Chaikin 平滑（闭合环，3 次）；出界边保持原样
const chaikin=(r,it)=>{let p=r.slice(0,-1);for(let i=0;i<it;i++){const q=[];const n=p.length;for(let j=0;j<n;j++){const a=p[j],b=p[(j+1)%n];q.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25]);q.push([a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75])}p=q}return p};
const SM=RINGS.map(r=>chaikin(r,3));
const LAND=new Path2D();SM.forEach(p=>{if(p.length<3)return;LAND.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)LAND.lineTo(p[i][0],p[i][1]);LAND.closePath()});
const BIG=1e6,WATER=new Path2D();WATER.rect(M.minx-BIG,M.miny-BIG,3*BIG,3*BIG);WATER.addPath(LAND);
// 可见范围内的海岸折线（描边用；按视口缓存，平移/缩放时重建）
const BB=SM.map(p=>{let a=1e18,b=1e18,c=-1e18,d=-1e18;p.forEach(q=>{if(q[0]<a)a=q[0];if(q[1]<b)b=q[1];if(q[0]>c)c=q[0];if(q[1]>d)d=q[1]});return[a,b,c,d]});
let vk='',VP=null;
function coast(x0,y0,x1,y1){const k=[x0,y0,x1,y1].map(v=>Math.round(v/(R*4))).join(',');if(k===vk&&VP)return VP;vk=k;const P=new Path2D();const m=R*6;x0-=m;y0-=m;x1+=m;y1+=m;
 SM.forEach((p,i)=>{const b=BB[i];if(b[2]<x0||b[0]>x1||b[3]<y0||b[1]>y1)return;let pen=false;for(let j=0;j<=p.length;j++){const q=p[j%p.length];const inn=q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1;if(inn){pen?P.lineTo(q[0],q[1]):P.moveTo(q[0],q[1]);pen=true}else pen=false}});return VP=P}
// 深海层次：低频明暗（洋流/云影感）+ 少量高光，无缝贴图，世界坐标锚定
let DN=null;try{const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),im=g.createImageData(S,S);
 const H=(i,j,o)=>{let h=((i&255)*374761393+(j&255)*668265263+o*1442695041)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h&0xffff)/65536};
 const HT=[];const vn=(x,y,f,o)=>{let t=HT[o*100+f];if(!t){t=HT[o*100+f]=new Float64Array(f*f);for(let q=0;q<f;q++)for(let p=0;p<f;p++)t[q*f+p]=H(p,q,o)}const X=x*f/S,Y=y*f/S,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,su=u*u*(3-2*u),sv=v*v*(3-2*v);const i1=(i+1)%f,j0=j*f,j1=(j+1)%f*f;const a=t[j0+i],b=t[j0+i1],c2=t[j1+i],d=t[j1+i1];return a+(b-a)*su+(c2-a)*sv+(a-b-c2+d)*su*sv};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=vn(x,y,4,1)*0.55+vn(x,y,8,2)*0.3+vn(x,y,16,3)*0.15;const v=Math.max(0,Math.min(255,128+(n-0.5)*150));const o=(y*S+x)*4;im.data[o]=v*0.9;im.data[o+1]=v;im.data[o+2]=Math.min(255,v*1.08);im.data[o+3]=255}
 g.putImageData(im,0,0);DN=ctx.createPattern(cv,'repeat')}catch(e){}
// 泡沫笔触：断续的白色颜料团（噪声阈值 + 顺向拉丝），当描边颜色用，浪线就不再是等宽实线
const foamTex=(seed,th,gain)=>{const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),im=g.createImageData(S,S);
 const H=(i,j,o)=>{let h=((i&255)*374761393+(j&255)*668265263+o*1442695041)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h&0xffff)/65536};
 const HT=[];const vn=(x,y,f,o)=>{let t=HT[o*100+f];if(!t){t=HT[o*100+f]=new Float64Array(f*f);for(let q=0;q<f;q++)for(let p=0;p<f;p++)t[q*f+p]=H(p,q,o)}const X=x*f/S,Y=y*f/S,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,su=u*u*(3-2*u),sv=v*v*(3-2*v);const i1=(i+1)%f,j0=j*f,j1=(j+1)%f*f;const a=t[j0+i],b=t[j0+i1],c2=t[j1+i],d=t[j1+i1];return a+(b-a)*su+(c2-a)*sv+(a-b-c2+d)*su*sv};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=vn(x,y,10,seed)*0.45+vn(x,y,28,seed+1)*0.35+vn(x,y,80,seed+2)*0.2;const v=Math.max(0,Math.min(1,(n-th)*gain));const o=(y*S+x)*4;im.data[o]=250;im.data[o+1]=253;im.data[o+2]=250;im.data[o+3]=255*v}
 g.putImageData(im,0,0);return cv};
const FT1=foamTex(11,0.40,3.2),FT2=foamTex(23,0.47,4.5);
const foam=(c,t,dx,dy)=>{const p=c.createPattern(t===2?FT2:FT1,'repeat');p.setTransform(new DOMMatrix().translate(dx||0,dy||0).scale(R*0.0125));return p};
const WC={deep:'#1d5f8c',mid:'rgba(40,128,170,',sh:'rgba(78,190,196,',lt:'rgba(150,226,214,'};
// c: 画布上下文；s: 世界→屏幕缩放；ox,oy: 世界原点的屏幕位置；pat: 水纹贴图（可空）；vis: 世界坐标可见范围
function draw(c,s,ox,oy,pat,vis,landTiles){const px=1/s;const CP=coast(vis[0],vis[1],vis[2],vis[3]);const T0=c.getTransform();
 const FR=()=>c.fillRect(vis[0]-R*4,vis[1]-R*4,vis[2]-vis[0]+R*8,vis[3]-vis[1]+R*8);
 // 陆地：沙滩底 + 地面贴图（裁剪在平滑陆地内，海岸不再是六角台阶）
 c.save();c.transform(s,0,0,s,ox,oy);const TW=c.getTransform();c.clip(LAND,'evenodd');c.lineJoin='round';c.strokeStyle='#c9b585';c.lineWidth=R*0.8;c.stroke(CP);
 if(landTiles){c.setTransform(T0);landTiles(c);c.setTransform(TW)}
 c.lineJoin='round';c.lineCap='round';c.strokeStyle='rgba(224,206,152,.92)';c.lineWidth=R*0.13;c.stroke(CP);c.strokeStyle='rgba(110,88,50,.3)';c.lineWidth=Math.max(R*0.02,0.8*px);c.stroke(CP);c.restore();
 // 水：深蓝底 + 水纹 + 沿岸渐变浅水 + 浪沫
 c.save();c.transform(s,0,0,s,ox,oy);c.clip(WATER,'evenodd');c.lineJoin='round';c.lineCap='round';c.fillStyle=WC.deep;FR();
 if(pat){c.globalAlpha=0.38;c.fillStyle=pat;FR();c.globalAlpha=1}
 if(DN){DN.setTransform(new DOMMatrix().scale(R*0.16));c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=0.9;c.fillStyle=DN;FR();c.restore()}
 {const NL=Math.max(14,Math.min(32,Math.round(R*s*0.3))),KA=16/NL;for(let i=0;i<NL;i++){const u=i/(NL-1),w=4.6-4.35*Math.pow(u,0.8);const r=Math.round(36+(150-36)*u*u),g=Math.round(118+(228-118)*u),b=Math.round(168+(214-168)*u);c.strokeStyle='rgba('+r+','+g+','+b+','+((0.075+0.05*u)*KA).toFixed(4)+')';c.lineWidth=R*w;c.stroke(CP)}}
 if(R*s<7){c.strokeStyle='rgba(240,250,248,.42)';c.lineWidth=1.6*px;c.stroke(CP)}else{const f1=foam(c,1),f2=foam(c,2);c.strokeStyle='rgba(214,240,234,.20)';c.lineWidth=R*0.34;c.stroke(CP);c.globalAlpha=0.55;c.strokeStyle=f1;c.lineWidth=R*0.26;c.stroke(CP);c.globalAlpha=0.9;c.strokeStyle=f2;c.lineWidth=R*0.13;c.stroke(CP);c.globalAlpha=1}c.restore()}
// 通用：任意格子集合 → 平滑区域 Path2D（城区底图等用）
function region(pred,it){const sg=new Map(),F=new Uint8Array(N);for(let k=0;k<N;k++)F[k]=pred(k)?1:0;for(let k=0;k<N;k++){if(!F[k])continue;const[x,y]=hc(k);for(let a=0;a<6;a++){const n=NBA[k*6+a];if(n>=0&&F[n])continue;const b=(a+1)%6;const p0=[x+HX[a],y+HY[a]],p1=[x+HX[b],y+HY[b]];const k0=key(p0[0],p0[1]);(sg.get(k0)||sg.set(k0,[]).get(k0)).push([p0,p1])}}
 const P=new Path2D();for(const[k0,arr]of sg){while(arr.length){const[s0,s1]=arr.pop();const r=[s0,s1];let cur=s1,g=0;while(g++<400000){const kk=key(cur[0],cur[1]);const nx=sg.get(kk);if(!nx||!nx.length)break;const[,q1]=nx.pop();r.push(q1);cur=q1;if(kk===k0)break}const p=chaikin(r,it||3);if(p.length<3)continue;P.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)P.lineTo(p[i][0],p[i][1]);P.closePath()}}return P}
const NBA=new Int32Array(N*6);for(let k=0;k<N;k++)for(let a=0;a<6;a++)NBA[k*6+a]=nbAcross(k,a);
// 河流平滑：折线做 2 次 Chaikin，去掉生硬的折角
if(typeof D!=='undefined'&&D.rivers&&!/[#&]rsm=0/.test(location.hash)){const ch=p=>{if(p.length<3)return p;const q=[p[0]];for(let j=0;j<p.length-1;j++){const A=p[j],B=p[j+1];q.push([A[0]*0.75+B[0]*0.25,A[1]*0.75+B[1]*0.25],[A[0]*0.25+B[0]*0.75,A[1]*0.25+B[1]*0.75])}q.push(p[p.length-1]);return q};D.rivers.forEach(r=>{if(r.pts&&r.pts.length>2&&Array.isArray(r.pts[0]))r.pts=ch(ch(r.pts))})}
// 河流只画在陆地上（河口不再伸到海面上）
if(typeof drawRivers==='function'&&!/[#&]rclip=0/.test(location.hash)){const _dr=drawRivers;drawRivers=function(){const s=view.s;ctx.save();const T0=ctx.getTransform();ctx.transform(s,0,0,s,sx(0),sy(0));ctx.clip(LAND,'evenodd');ctx.setTransform(T0);try{return _dr.apply(this,arguments)}finally{ctx.restore()}}}
window.__W={foam,LAND,WATER,coast,draw,SM,region,dbg:{TER,hexAt,hc,nbrs,URB,cities,PREF,COLS}};
}catch(e){console.warn('water',e)}})();

;(()=>{try{
let on=true;try{const h=location.hash.match(/art=([01])/);if(h)localStorage.setItem('civ_art',h[1]);on=localStorage.getItem('civ_art')!=='0'}catch(e){}
if(!on)return;
const TS=[[124, 111], [123, 124], [124, 109], [124, 116], [123, 124], [124, 115], [124, 124], [123, 124], [124, 100], [124, 89], [124, 101], [124, 86], [124, 92], [124, 104], [124, 97], [124, 99]],CS=[[124, 104], [124, 103], [124, 106], [124, 102], [124, 119], [124, 120], [124, 120], [124, 121], [118, 124], [120, 124], [119, 124], [118, 124], [121, 124], [116, 124], [121, 124], [116, 124]],CELL=128,MID="cn",CON=33,ASIA=MID==='cn'||MID==='jp'||MID==='kr';const GH=()=>typeof GAME!=='undefined'&&GAME&&GAME.hide;
const ti=new Image(),ci=new Image();
const gi=new Image(),wi=new Image();
const ok=im=>im.complete&&im.naturalWidth>0;
// 贴图到齐后，底图只画一遍；有预制底图（basepre.py）就先用图，校验码对不上（城区变化、数据更新）自动退回现场计算
const PRE={"sig": 3439603299, "src": "/map/base_cn.webp?v=33653dd9ac"};let pim=null;if(PRE&&!/[#&](water|relief|ridge|tvar|blend|ovp|gpat|art|prebase)=/.test(location.hash)){pim=new Image()}
const baseSig=()=>{let h=7;for(let k=0;k<N;k++){h=Math.imul(h,31)+TER[k]|0;h=Math.imul(h,31)+URB[k]|0;h=Math.imul(h,31)+PREF[k]|0;h=Math.imul(h,31)+ELV[k]|0}return h>>>0};window.__baseSig=baseSig;window.__baseCv=()=>getCache('terrain');
window.__baseWait=true;const baseGo=()=>{if(!window.__baseWait)return;window.__baseWait=false;for(const k in cache)if(k==='terrain')delete cache[k];draw()};requestAnimationFrame(()=>setTimeout(baseGo,15000));setTimeout(()=>{if(document.hidden)setTimeout(baseGo,15000)},0);
const loadIm=(im,src)=>new Promise(r=>{im.onload=()=>{draw();r()};im.onerror=()=>r();im.src=src});
const loadArt=()=>Promise.all([loadIm(ti,'/map/terrain.webp?v=1'),loadIm(ci,'/map/cities.webp?v='+(MID==='cn'?1:3)),loadIm(gi,'/map/ground.webp?v=1'),loadIm(wi,'/map/water.webp?v=1'),loadIm(fti,'/map/fields_t.webp?v=1')]).then(()=>{delete GPAT[0];if(cache.terrain&&!cache.terrain.__pre)delete cache.terrain;if(window.__baseWait)baseGo();else draw()});
const _gc0=getCache;let _blank=null;getCache=function(L){if(L==='terrain'&&window.__baseWait){if(!_blank){_blank=document.createElement('canvas');_blank.width=_blank.height=2}return _blank}return _gc0(L)};
// 纬度 ↔ 世界 y 线性拟合，用来分南北（针叶/阔叶、梯田、蒙古包）
let a=0,b=0;{let n=0,sx=0,sy=0,sxx=0,sxy=0;cities.forEach(c=>{if(c.lat==null)return;n++;sx+=c.lat;sy+=c.y;sxx+=c.lat*c.lat;sxy+=c.lat*c.y});b=(n*sxy-sx*sy)/(n*sxx-sx*sx);a=(sy-b*sx)/n}
const latOf=k=>(hc(k)[1]-a)/b;
const spr=(im,S,i,x,y,w)=>{const C=im===ci&&MID!=='cn'?192:CELL;const[sw,sh]=S[i];const h=w*sh/sw;ctx.drawImage(im,(i%4)*C+(C-sw)/2,Math.floor(i/4)*C+C-sh,sw,sh,x-w/2,y-h,w,h)};
const _deco=deco;
const VH2=(i,j,s)=>{let h=(i*374761393+j*668265263+s*982451653)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h&0xffff)/65536};
const CN=(k,s)=>{const[x,y]=hc(k);const gx=x/(HW*3.5),gy=y/(VH*3.5);const i=Math.floor(gx),j=Math.floor(gy),fx=gx-i,fy=gy-j;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=VH2(i,j,s),b=VH2(i+1,j,s),c=VH2(i,j+1,s),d=VH2(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const GOF=(k,t,lat)=>t===9?[6,0.55]:t===10?[8,0.8]:(t===5||t===6)?[2,0.5]:t===4?[(MID==='cn'&&lat>38)?3:2,0.72]:t===7?[CN(k,16)<0.55?5:6,0.85]:t===8?[4,0.8]:t===3?[((MID==='cn'&&lat>38)||CN(k,17)<0.35)?3:2,0.8]:t===2?[(ASIA&&lat<(MID==='cn'?30:40)&&CN(k,12)<0.6)?1:0,0.88]:t===13?[7,0.85]:[-1,0];
const GDRAW=(g2,k,x,y,s,gg,ga,scl,IMG,NC)=>{IMG=IMG||gi;NC=NC||3;const GS=288,win=GS*0.72,hs=R*s,bw=hs*1.75,bh=hs*2.02,sc=Math.max(bw/win,bh/win)*1.02;const gx=(gg%NC)*GS+rnd(k,14)*(GS-win),gy=Math.floor(gg/NC)*GS+rnd(k,15)*(GS-win);
 g2.save();g2.beginPath();hexPath(g2,x,y,s,scl);g2.clip();g2.globalAlpha=ga;g2.imageSmoothingEnabled=true;if(rnd(k,13)<0.5){g2.translate(x,y);g2.scale(-1,1);g2.translate(-x,-y)}g2.drawImage(IMG,gx,gy,win,win,x-win*sc/2,y-win*sc/2,win*sc,win*sc);g2.restore()};
const WOF=t=>t===11?[0,0.85]:t===1?[1,0.7]:t===0?[2,0.65]:[-1,0];
const _bc=buildCache;buildCache=function(L){const c=_bc(L);if(L==='terrain'&&ok(gi)){const g2=c.getContext('2d');for(let k=0;k<N;k++){const t=TER[k];if(ok(wi)&&(t===0||t===1||t===11)){const[wg,wa]=WOF(t);const[x,y]=hc(k);GDRAW(g2,k,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,wg,wa*0.8,1.04,wi,2);continue}if(window.__W)continue;if(URB[k]||PREF[k]<0)continue;const[gg,ga]=GOF(k,t,latOf(k));if(gg<0)continue;const[x,y]=hc(k);GDRAW(g2,k,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,gg,ga*0.8,1.04)}
  if(window.__W){g2.save();g2.globalAlpha=0.6;groundRegions(BS,g2,(-M.minx+HW/2)*BS,(-M.miny+R)*BS,true);g2.restore()}
  if(window.__W)reliefDraw(g2,BS,(-M.minx+HW/2)*BS,(-M.miny+R)*BS);
  if(window.__W){const sX=(-M.minx+HW/2)*BS,sY=(-M.miny+R)*BS;window.__W.draw(g2,BS,sX,sY,wpatW(),[M.minx-HW,M.miny-R,M.minx+COLS*HW,M.miny+ROWS*VH+R],null)}
  // 全国视角：山峰/树林/丘陵画进底图，画得比格子大、按行从后往前叠，缩小时连成山脊和林海（文明6 战略视图的手绘感）
  if(ok(ti)&&!/[#&]ovp=0/.test(location.hash)){g2.save();g2.imageSmoothingEnabled=true;g2.imageSmoothingQuality='high';const hs=R*BS;
   for(let k=0;k<N;k++){const t=TER[k];if(URB[k]||PREF[k]<0)continue;if(t!==9&&t!==10&&t!==5&&t!==6&&t!==4)continue;const r=rnd(k,11),lat=latOf(k);let i=-1,w=0;
    if(t===9){i=r<0.5?0:1;w=hs*2.05}else if(t===10){i=(r<0.35||lat>40)?2:3;w=hs*2.05}else if(t===5){i=lat>CON?(r<0.7?4:5):(r<0.75?5:4);w=hs*1.75}else if(t===6){i=r<0.7?6:7;w=hs*1.75}else if(t===4){if(r<0.5){i=8;w=hs*1.45}}
    if(i<0)continue;g2.globalAlpha=(t===5||t===6)&&window.__W?0.8:1;const[x,y]=hc(k);const X=(x-M.minx+HW/2)*BS+(rnd(k,21)-0.5)*hs*0.3,Y=(y-M.miny+R)*BS+hs*0.62;const[sw,sh]=TS[i];const h=w*sh/sw;g2.drawImage(ti,(i%4)*CELL+(CELL-sw)/2,Math.floor(i/4)*CELL+CELL-sh,sw,sh,X-w/2,Y-h,w,h)}
   g2.restore()}}return c};
window.__liveS=0.8;
// 地形融合：羽化的地面纹理块（比格子大 12%、边缘渐隐），每帧在第一次 deco 时一次画完所有可见陆地格，消除马赛克接缝
const FT={};const FTS=64,FTW=Math.ceil(FTS*2.5);
const PN=(x,y)=>{const cx=Math.floor(x/(HW*2.6)+Math.sin(y*0.013)*0.6),cy=Math.floor(y/(VH*2.6)+Math.sin(x*0.011)*0.6);const h=((cx*73856093)^(cy*19349663))>>>0;const r=h%100;return r<40?0:r<62?1:r<84?2:3};
const TF=['','saturate(1.3) hue-rotate(-10deg) brightness(1.06)','saturate(1.2) hue-rotate(14deg) brightness(.93)','saturate(.75) sepia(.3) brightness(1.03)'];
const ftile=(gg,v,tn)=>{tn=tn||0;const key=(gg*8+v)*4+tn;if(FT[key])return FT[key];const c=document.createElement('canvas');c.width=c.height=FTW;const g=c.getContext('2d');const GS=288,win=GS*0.72;
 const gx=(gg%3)*GS+((v*0.37)%1)*(GS-win),gy=Math.floor(gg/3)*GS+((v*0.61)%1)*(GS-win);g.save();if(v&1){g.translate(FTW,0);g.scale(-1,1)}if(tn&&'filter' in g)g.filter=TF[tn];g.drawImage(gi,gx,gy,win,win,0,0,FTW,FTW);g.filter='none';g.restore();
 const m=document.createElement('canvas');m.width=m.height=FTW;const mg=m.getContext('2d');mg.filter='blur('+(FTS*0.09)+'px)';mg.fillStyle='#fff';mg.beginPath();hexPath(mg,FTW/2,FTW/2,FTS/R,1.08);mg.fill();
 g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return FT[key]=c};
let __gd=false;
const WP={};const wpat=(t)=>{const[wg]=WOF(t);if(WP[wg])return WP[wg];const GS=288,c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(wi,(wg%2)*GS+16,Math.floor(wg/2)*GS+16,GS-32,GS-32,0,0,256,256);return WP[wg]=ctx.createPattern(c,'repeat')};
// 把任意贴图做成真正无缝：右/下边 m 像素渐变叠回左/上边
const seamless=(src,m)=>{let a=src;for(const v of [0,1]){const w=a.width-(v?0:m),h=a.height-(v?m:0),o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.drawImage(a,0,0);
 const t=document.createElement('canvas');t.width=v?w:m;t.height=v?m:h;const q=t.getContext('2d');q.drawImage(a,v?0:-w,v?-h:0);q.globalCompositeOperation='destination-in';const gr=q.createLinearGradient(0,0,v?0:m,v?m:0);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,t.width,t.height);g.drawImage(t,0,0);a=o}return a};
let _wpw=null;const wpatW=()=>{if(_wpw)return _wpw;if(!ok(wi))return null;const GS=288,c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(wi,16,GS+16,GS-32,GS-32,0,0,256,256);_wpw=ctx.createPattern(seamless(c,64),'repeat');_wpw.setTransform(new DOMMatrix().scale(0.55));return _wpw};
const shadow=(x,y,w,a)=>{const g=ctx.createRadialGradient(x+w*0.16,y-w*0.04,0,x+w*0.16,y-w*0.04,w*0.5);g.addColorStop(0,'rgba(10,16,8,'+a+')');g.addColorStop(1,'rgba(10,16,8,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x+w*0.16,y-w*0.04,w*0.5,w*0.2,0,0,7);ctx.fill()};
const groundPass=(s)=>{const hs=R*s,x0=wx(-HW*s),x1=wx(W+HW*s),y0=wy(-R*s*2),y1=wy(H+R*s*2);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH)),i0=Math.max(0,Math.floor((x0-M.minx)/HW)-1),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW));
 ctx.save();ctx.imageSmoothingEnabled=true;const sz=FTW*hs/FTS;
 const LT=c=>{if(window.__W&&!/[#&]gpat=0/.test(location.hash)){groundRegions(s);return}for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i,t=TER[k];const wt=t===0||t===1||t===11;if(t===12||(wt&&!URB[k])||(URB[k]&&!wt))continue;let[gg,ga]=GOF(k,t,latOf(k));if(URB[k]&&gg<0){gg=2;ga=0.9}if(gg<0)continue;const[x,y]=hc(k);ctx.globalAlpha=Math.max(0.94,Math.min(1,ga*1.08));ctx.drawImage(ftile(gg,Math.floor(rnd(k,14)*8),gg<=3?PN(x,y):0),sx(x)-sz/2,sy(y)-sz/2,sz,sz)}ctx.globalAlpha=1};
 if(window.__W&&ok(wi)){window.__W.draw(ctx,s,sx(0),sy(0),wpatW(),[wx(0),wy(0),wx(W),wy(H)],LT);reliefDraw(ctx,s,sx(0),sy(0));urbanUnder(s)}else{
 if(ok(wi)){const PW={};for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i,t=TER[k];if(t!==0&&t!==1&&t!==11)continue;const[x,y]=hc(k);(PW[t]||(PW[t]=new Path2D()));hexPath(PW[t],sx(x),sy(y),s,1.02)}
  for(const t in PW){const p=wpat(+t);if(!p)continue;p.setTransform(new DOMMatrix().translate(sx(0),sy(0)).scale(s*0.55));ctx.globalAlpha=WOF(+t)[1];ctx.fillStyle=p;ctx.fill(PW[t])}ctx.globalAlpha=1}
 LT(ctx)}
 ctx.globalAlpha=1;ctx.strokeStyle='rgba(20,30,20,.07)';ctx.lineWidth=1;ctx.beginPath();let n=0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(PREF[k]<0)continue;const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1);if(++n%400===0){ctx.stroke();ctx.beginPath()}}ctx.stroke();ctx.restore()};

// 城区底图：所有城区格合成一块平滑区域，铺街道街区纹理，城区贴图之间不再露出农田（连成一片城市）
let _uP=null,_uSig=-1,_uPat=null;
const urbPat=()=>{if(_uPat)return _uPat;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#7d7a72';g.fillRect(0,0,256,256);
 let sd=7;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){const w=26+((x+y)%3===0?0:-2);g.fillStyle=['#b7ae9c','#c2b8a4','#a9a294','#bdb6a6','#9fa38f'][Math.floor(rr()*5)];g.fillRect(x+3,y+3,w,w);
  for(let q=0;q<3;q++){if(rr()<0.5){g.fillStyle=['#8f8678','#a39886','#d8d0c0','#7f8a94'][Math.floor(rr()*4)];g.fillRect(x+5+rr()*14,y+5+rr()*14,4+rr()*8,4+rr()*8)}}
  if(rr()<0.35){g.fillStyle='#6f8a4f';for(let q=0;q<5;q++){g.beginPath();g.arc(x+5+rr()*22,y+5+rr()*22,1.6+rr()*2,0,7);g.fill()}}}
 g.strokeStyle='rgba(60,58,54,.55)';g.lineWidth=2;for(let i=0;i<=256;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}
 _uPat=ctx.createPattern(c,'repeat');return _uPat};
function urbanUnder(s){if(!window.__W||/[#&]urb=0/.test(location.hash))return;let sig=0;for(let k=0;k<N;k++)if(URB[k])sig=(sig*31+k)%1000000007;if(sig!==_uSig||!_uP){_uSig=sig;_uP=window.__W.region(k=>!!URB[k],3)}
 const p=urbPat();ctx.save();ctx.transform(s,0,0,s,sx(0),sy(0));p.setTransform(new DOMMatrix().rotate(-30).scale(R*0.0075));
 ctx.lineJoin='round';ctx.strokeStyle='rgba(40,34,26,.28)';ctx.lineWidth=R*0.12;ctx.stroke(_uP);ctx.globalAlpha=0.95;ctx.fillStyle=p;ctx.fill(_uP,'evenodd');ctx.globalAlpha=1;
 ctx.save();ctx.clip(_uP,'evenodd');ctx.strokeStyle='rgba(30,26,20,.22)';ctx.lineWidth=R*0.18;ctx.stroke(_uP);ctx.restore();ctx.restore()}

// 地面连续铺贴：同一种地面（农田/稻田/草原…）合成平滑区域，用世界坐标对齐的镜像无缝贴图填充 → 没有一格一格的接缝
const GPAT={};const fti=new Image();
const gpat=gg=>{if(GPAT[gg]!==undefined)return GPAT[gg];if(gg===0&&ok(fti)){const p=ctx.createPattern(fti,'repeat');p.__w=fti.naturalWidth/2.6;return GPAT[0]=p}if(!ok(gi))return null;const GS=288,win=Math.round(GS*0.72),gx=(gg%3)*GS+(GS-win)/2,gy=Math.floor(gg/3)*GS+(GS-win)/2;
 const c=document.createElement('canvas');c.width=c.height=win*2;const g=c.getContext('2d');for(let q=0;q<4;q++){g.save();g.translate(q&1?win*2:0,q&2?win*2:0);g.scale(q&1?-1:1,q&2?-1:1);g.drawImage(gi,gx,gy,win,win,0,0,win,win);g.restore()}
 const p=ctx.createPattern(c,'repeat');p.__w=win*2;return GPAT[gg]=p};
let GG=null,GREG={},TREG=null,VREG={};
// 打散重复：同一种地面再按低频噪声分成 4 片，每片的朝向、大小、起点都不同（分区边界就当田块边界）
const VAR=[[0,1,0,0],[37,1.22,3.1,1.7],[-52,0.86,5.3,4.9],[101,1.42,1.9,6.7]];
const vh=(i,j,o)=>{let h=(i*374761393+j*668265263+o*1442695041)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h&0xffff)/65536};
const vno=(x,y,o)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,su=u*u*(3-2*u),sv=v*v*(3-2*v),a=vh(i,j,o),b=vh(i+1,j,o),c=vh(i,j+1,o),d=vh(i+1,j+1,o);return a+(b-a)*su+(c-a)*sv+(a-b-c+d)*su*sv};
const vOf=k=>{const[x,y]=hc(k);return(vno(x/(R*7),y/(R*7),5)>0.5?1:0)+(vno(x/(R*5.5),y/(R*5.5),9)>0.5?2:0)};
const vmat=(v,sc)=>new DOMMatrix().translate(VAR[v][2]*R,VAR[v][3]*R).rotate(VAR[v][0]).scale(sc*VAR[v][1]);
function groundRegions(s,C,OX,OY,ALL){const c2=C||ctx;OX=OX==null?sx(0):OX;OY=OY==null?sy(0):OY;if(!GG){GG=new Int8Array(N).fill(-1);for(let k=0;k<N;k++){const t=TER[k];if(t===0||t===1||t===11||t===12||PREF[k]<0)continue;const[gg]=GOF(k,t,latOf(k));GG[k]=gg}}
 const seen=new Set();if(ALL){for(let k=0;k<N;k+=1)if(GG[k]>=0)seen.add(GG[k])}else{const x0=wx(0),x1=wx(W),y0=wy(0),y1=wy(H);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)-1),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH)+1),i0=Math.max(0,Math.floor((x0-M.minx)/HW)-1),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW)+1);
 for(let j=j0;j<=j1;j+=2)for(let i=i0;i<=i1;i+=2){const g=GG[j*COLS+i];if(g>=0)seen.add(g)}for(let j=j0;j<=j1;j+=3)for(let i=i0+1;i<=i1;i+=3){const g=GG[j*COLS+i];if(g>=0)seen.add(g)}}
 c2.save();c2.transform(s,0,0,s,OX,OY);c2.lineJoin='round';
 [...seen].sort((a,b)=>a-b).forEach(g=>{if(!GREG[g])GREG[g]=window.__W.region(k=>GG[k]===g,3);const p=gpat(g);if(!p)return;const sc=R*2.4/p.__w;p.setTransform(new DOMMatrix().scale(sc));c2.fillStyle=p;c2.fill(GREG[g],'evenodd');
  c2.globalAlpha=0.55;c2.strokeStyle=p;c2.lineWidth=R*0.45;c2.stroke(GREG[g]);c2.globalAlpha=1;if(!NOVAR)for(let v=1;v<4;v++){const id=g*4+v;if(!VREG[id])VREG[id]=window.__W.region(k=>GG[k]===g&&vOf(k)===v,3);p.setTransform(vmat(v,sc));c2.fillStyle=p;c2.fill(VREG[id],'evenodd')}});
 // 色块：金黄/偏绿/休耕的大片区域（只在农田草地上）
 if(!TREG){TREG=[1,2,3].map(c=>window.__W.region(k=>GG[k]>=0&&GG[k]<=3&&(()=>{const[x,y]=hc(k);return PN(x,y)===c})(),4))}
 [['rgba(236,196,92,.16)'],['rgba(86,140,62,.16)'],['rgba(150,118,84,.18)']].forEach(([col],i)=>{c2.fillStyle=col;c2.fill(TREG[i],'evenodd')});
 c2.restore()}

// 平滑地形晕渲：按格高程生成低分辨率高程栅格 → 模糊 → 西北光照晕渲，用 overlay 叠在地面上（取代按格的明暗块）
let RLF=null;const NORIDGE=/[#&]ridge=0/.test(location.hash),NORELIEF=/[#&]relief=0/.test(location.hash);
function relief(){if(RLF!==null)return RLF;RLF=false;try{if(typeof ELV==='undefined')return false;const ext=[M.minx-HW,M.miny-R,M.minx+COLS*HW,M.miny+ROWS*VH+R];const KM=Math.max((ext[2]-ext[0])/1400,(ext[3]-ext[1])/1400,R/3);const RW=Math.ceil((ext[2]-ext[0])/KM),RH=Math.ceil((ext[3]-ext[1])/KM);
 const E=new Float32Array(RW*RH),L=new Uint8Array(RW*RH);for(let y=0;y<RH;y++){const wyy=ext[1]+(y+0.5)*KM,J=Math.round((wyy-M.miny)/VH);for(let x=0;x<RW;x++){const wxx=ext[0]+(x+0.5)*KM;let k=-1,bd=1e9;for(let jj=J-1;jj<=J+1;jj++){if(jj<0||jj>=ROWS)continue;const of=(jj&1)?HW/2:0,i0=Math.round((wxx-M.minx-of)/HW),ii=i0<0?(i0<-1?-1:0):i0>=COLS?(i0>COLS?-1:COLS-1):i0;if(ii<0)continue;const u=M.minx+ii*HW+of-wxx,v=M.miny+jj*VH-wyy,d=u*u+v*v;if(d<bd){bd=d;k=jj*COLS+ii}}if(k<0)continue;const tt=TER[k];if(tt===0||tt===1||tt===11)continue;E[y*RW+x]=ELV[k]*10;L[y*RW+x]=1}}
 const blur=(A,r)=>{const B=new Float32Array(A.length);for(let y=0;y<RH;y++){let s=0;for(let x=-r;x<RW+r;x++){const xa=Math.min(RW-1,Math.max(0,x+r)),xb=Math.min(RW-1,Math.max(0,x-r-1));s+=A[y*RW+xa]-(x-r-1>=0?A[y*RW+xb]:A[y*RW]);if(x>=0&&x<RW)B[y*RW+x]=s/(2*r+1)}}
  for(let x=0;x<RW;x++){let s=0;for(let y=-r;y<RH+r;y++){const ya=Math.min(RH-1,Math.max(0,y+r)),yb=Math.min(RH-1,Math.max(0,y-r-1));s+=B[ya*RW+x]-(y-r-1>=0?B[yb*RW+x]:B[x]);if(y>=0&&y<RH)A[y*RW+x]=s/(2*r+1)}}};
 const r=Math.max(1,Math.round(R/KM*0.6));blur(E,r);blur(E,r);
 const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d'),im=g.createImageData(RW,RH);const zf=6/(KM*1000);
 for(let y=1;y<RH-1;y++)for(let x=1;x<RW-1;x++){const q=y*RW+x;if(!L[q])continue;const dx=(E[q+1]-E[q-1])*zf,dy=(E[q+RW]-E[q-RW])*zf;const nx=-dx,ny=-dy,nz=1,ln=Math.hypot(nx,ny,nz);const sh=(nx*-0.5+ny*-0.5+nz*0.7071)/ln;
  const v=Math.max(0,Math.min(255,128+(sh-0.7071)*420));const o=q*4;im.data[o]=im.data[o+1]=im.data[o+2]=v;im.data[o+3]=Math.min(255,Math.abs(v-128)*2.2)}
 g.putImageData(im,0,0);RLF={c,ext,KM}}catch(e){console.warn('relief',e)}return RLF}
window.__relief=()=>relief();
function reliefDraw(c2,s,ox,oy){if(NORELIEF)return;const R2=relief();if(!R2)return;c2.save();c2.globalCompositeOperation='overlay';c2.globalAlpha=0.85;c2.imageSmoothingEnabled=true;c2.drawImage(R2.c,ox+R2.ext[0]*s,oy+R2.ext[1]*s,R2.c.width*R2.KM*s,R2.c.height*R2.KM*s);c2.restore()}
const NOVAR=/[#&]tvar=0/.test(location.hash);// 涌浪：几十笔半透明干笔触叠成的一道波峰（上亮下暗、两头散开），代替等宽的「～」线
const SWELL=[1,2,3,4].map(n=>{const c=document.createElement('canvas');c.width=160;c.height=45;const q=c.getContext('2d');let sd=n*7717;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};q.lineCap='round';const A=5+rr()*4,ph=rr()*6;
 const Y=x=>22-Math.sin((x/160)*Math.PI*1.6+ph*0.2)*A-Math.sin(x/160*Math.PI*3.4+ph)*1.8;
 for(let i=0;i<64;i++){const x=12+rr()*136,e=Math.sin(Math.PI*(x-6)/148),up=rr()<0.62,d=up?-rr()*2.6:2+rr()*4.5,l=9+rr()*20;q.strokeStyle=up?`rgba(214,240,244,${(0.13*e).toFixed(3)})`:`rgba(8,44,78,${(0.10*e).toFixed(3)})`;q.lineWidth=0.8+rr()*2.4*e;q.beginPath();q.moveTo(x-l/2,Y(x-l/2)+d);q.quadraticCurveTo(x,Y(x)+d-0.8,x+l/2,Y(x+l/2)+d);q.stroke()}return c});
const BLEND=!/[#&]blend=0/.test(location.hash);if(BLEND)window.__gp=s=>{if(ok(gi))groundPass(s)};
deco=function(k,x,y,s){const t=TER[k],hs=R*s;if(BLEND&&ok(gi)&&!__gd){__gd=true;groundPass(s);queueMicrotask(()=>{__gd=false})}if((t===0||t===1||t===11)&&BLEND&&ok(wi)){if(!window.__W||URB[k])return _deco(k,x,y,s);const q=rnd(k,21);if(q<0.62){const im=SWELL[Math.floor(q*1e3)&3],w=hs*(0.8+rnd(k,22)*0.55);ctx.globalAlpha=0.5+rnd(k,23)*0.4;ctx.drawImage(im,x-w/2+(rnd(k,24)-0.5)*hs*0.5,y-w*0.14+(rnd(k,2)-0.5)*hs*0.7,w,w*0.28);ctx.globalAlpha=1}return}if((t===0||t===1||t===11)&&ok(wi)){const[wg,wa]=WOF(t);GDRAW(ctx,k,x,y,s,wg,wa,0.985,wi,2);return _deco(k,x,y,s)}if(URB[k]||!ok(ti))return _deco(k,x,y,s);
 const r=rnd(k,11),lat=latOf(k);let i=-1,w=0,base=y+hs*0.55;const[g,ga]=GOF(k,t,lat);
 if(t===9){i=r<0.5?0:1;w=hs*1.75}
 else if(t===10){i=(r<0.35||lat>40)?2:3;w=hs*1.75}
 else if(t===5){i=lat>CON?(r<0.7?4:5):(r<0.75?5:4);w=hs*1.6}
 else if(t===6){i=r<0.7?6:7;w=hs*1.6}
 else if(t===4){if(r<0.55){i=8;w=hs*1.35}}
 else if(t===8){if(MID==='cn'&&r<0.12){i=10;w=hs*1.15}}
 else if(t===3){if(MID==='cn'&&r<0.1&&lat>38){i=11;w=hs*1.1}}
 if(g>=0&&ok(gi)&&!BLEND)GDRAW(ctx,k,x,y,s,g,ga,0.985);
 if(i<0){if(g<0)return _deco(k,x,y,s);return}
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(BLEND&&(t===5||t===6)){const n=rnd(k,31)<0.5?2:3;const P=[];for(let q=0;q<n;q++){const ang=rnd(k,40+q)*6.283,rr=hs*(0.18+rnd(k,50+q)*0.3);P.push([x+Math.cos(ang)*rr,base-hs*0.32+Math.sin(ang)*rr*0.7,w*(0.56+rnd(k,60+q)*0.14),rnd(k,70+q)])}
  P.forEach(([px,py,ww])=>shadow(px,py,ww*0.8,0.22));P.sort((a,b)=>a[1]-b[1]).forEach(([px,py,ww,rr])=>{const ii=t===6?(rr<0.7?6:7):(latOf(k)>CON?(rr<0.7?4:5):(rr<0.75?5:4));spr(ti,TS,ii,px,py,ww)})}
 else if(BLEND&&(t===9||t===10)&&!NORIDGE){// 连绵山脊：在本格中心和朝向相邻山格的方向各放山峰，相邻格的山峰首尾相接；越高越大，高海拔用雪峰
  const em=ELV[k]*10,P=[];const[cx,cy]=hc(k);const big=Math.max(0.75,Math.min(1.25,0.75+em/6000));
  const snow=q=>t===10||em+q*300>(latOf(k)>40?2600:4200);
  P.push([x+(rnd(k,32)-0.5)*hs*0.2,base-hs*0.05,hs*1.45*big,snow(1)?(rnd(k,35)<0.5?2:3):(r<0.5?0:1)]);
  nbrs(k).forEach((n,qi)=>{if(TER[n]!==9&&TER[n]!==10)return;const[nx,ny]=hc(n);if(ny<cy-1||(Math.abs(ny-cy)<1&&nx<cx))return;const dx=(nx-cx)*s*0.5,dy=(ny-cy)*s*0.5;const e2=(ELV[n]*10+em)/2;
   P.push([x+dx+(rnd(k,80+qi)-0.5)*hs*0.15,base-hs*0.05+dy,hs*1.15*Math.max(0.7,Math.min(1.2,0.7+e2/6000)),(t===10||e2>(latOf(k)>40?2600:4200))?(rnd(k,90+qi)<0.5?2:3):(rnd(k,95+qi)<0.5?0:1)])});
  P.sort((a,b)=>a[1]-b[1]).forEach(([px,py,ww,ii])=>{shadow(px,py,ww*0.95,0.3);spr(ti,TS,ii,px,py,ww)})}
 else if(BLEND&&(t===9||t===10||t===4)){shadow(x+(rnd(k,32)-0.5)*hs*0.3,base,w*(t===4?0.85:1.05),t===4?0.2:0.32);spr(ti,TS,i,x+(rnd(k,32)-0.5)*hs*0.3,base+(rnd(k,33)-0.5)*hs*0.12,w*(0.85+rnd(k,34)*0.2))}
 else spr(ti,TS,i,x,base,w);ctx.restore()};
const _dc=drawCity;
drawCity=function(k,x,y,hs){if(!ok(ci)||GH())return _dc(k,x,y,hs);
 const t=UT[k],ctr=URB[k]===2;const row=ctr?[1,1,2,3,3][t]:[0,0,1,2,2][t];const i=row*4+((k*7)%4);
 ctx.save();if(!window.__W){ctx.fillStyle='rgba(60,45,25,.28)';ctx.beginPath();hexPath(ctx,x,y,hs/R,0.82);ctx.fill()}
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';spr(ci,CS,i,x,y+hs*0.62,hs*(ctr?1.85:1.6));ctx.restore()};
const _bt=buildCache;buildCache=function(L){if(L==='terrain'&&pim&&ok(pim)&&baseSig()===PRE.sig){const c=document.createElement('canvas');c.width=pim.naturalWidth;c.height=pim.naturalHeight;c.getContext('2d').drawImage(pim,0,0);c.__pre=1;return c}return _bt(L)};
if(pim)loadIm(pim,PRE.src).then(()=>{if(ok(pim)&&baseSig()===PRE.sig)baseGo();loadArt()});else loadArt();
}catch(e){console.warn('tiles',e)}})();

;(()=>{try{
if(typeof TER==='undefined'||typeof HX==='undefined'||typeof nbrs!=='function')return;
if(/[#&]civ=0/.test(location.hash))return;
const imL=new Image(),imS=new Image();imL.src='/map/parch_land.webp?v=1';imS.src='/map/parch_sea.webp?v=1';
const ok=i=>i.complete&&i.naturalWidth>0;[imL,imS].forEach(i=>i.onload=()=>draw());
const WAT=t=>t===0||t===1||t===11, FOR=t=>t===12, OWN=t=>!WAT(t)&&!FOR(t);
// 到本国陆地的格距（BFS）
const DIST=new Int16Array(N).fill(999);{const q=[];for(let k=0;k<N;k++)if(OWN(TER[k])){DIST[k]=0;q.push(k)}for(let h=0;h<q.length;h++){const k=q[h],d=DIST[k];if(d>=12)continue;for(const n of nbrs(k))if(DIST[n]>d+1){DIST[n]=d+1;q.push(n)}}}
const EXP=new Uint8Array(N);for(let k=0;k<N;k++){const t=TER[k];EXP[k]=OWN(t)||(WAT(t)&&DIST[k]<=4)?1:0}window.__EXP=EXP;
// 每条边的邻居（-1 = 出界）
const cen=k=>hc(k);
const _NO=[[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]],_NE=[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]];
function nbAcross(k,a){const j=(k/COLS)|0,i=k-j*COLS,d=(j&1?_NO:_NE)[a],ii=i+d[0],jj=j+d[1];return ii>=0&&ii<COLS&&jj>=0&&jj<ROWS?jj*COLS+ii:-1}
const NB=new Int32Array(N*6);for(let k=0;k<N;k++)for(let a=0;a<6;a++)NB[k*6+a]=nbAcross(k,a);
// 区域边界串成闭合环（世界坐标）
function rings(pred){const seg=new Map();const key=(x,y)=>Math.round(x*4)*67108864+Math.round(y*4);
 const F=new Uint8Array(N);for(let k=0;k<N;k++)F[k]=pred(k)?1:0;for(let k=0;k<N;k++){if(!F[k])continue;const[x,y]=cen(k);for(let a=0;a<6;a++){const n=NB[k*6+a];if(n>=0&&F[n])continue;const b=(a+1)%6;const p0=[x+HX[a],y+HY[a]],p1=[x+HX[b],y+HY[b]];const k0=key(p0[0],p0[1]);(seg.get(k0)||seg.set(k0,[]).get(k0)).push([p0,p1])}}
 const out=[];for(const [k0,arr] of seg){while(arr.length){const[s0,s1]=arr.pop();const r=[s0,s1];let cur=s1,guard=0;while(guard++<200000){const kk=key(cur[0],cur[1]);const nx=seg.get(kk);if(!nx||!nx.length)break;const[q0,q1]=nx.pop();r.push(q1);cur=q1;if(kk===k0)break}out.push(r)}}return out}
function edges(f){const P=new Path2D();for(let k=0;k<N;k++){const[x,y]=cen(k);for(let a=0;a<3;a++){}for(let a=0;a<6;a++){const n=NB[k*6+a];if(n<0||n<k)continue;if(!f(k,n))continue;const b=(a+1)%6;P.moveTo(x+HX[a],y+HY[a]);P.lineTo(x+HX[b],y+HY[b])}}return P}
const toPath=(rs,P)=>{P=P||new Path2D();for(const r of rs){P.moveTo(r[0][0],r[0][1]);for(let i=1;i<r.length;i++)P.lineTo(r[i][0],r[i][1]);P.closePath()}return P};
const BIG=1e6;
const chC=(r,it)=>{let p=r.slice(0,-1);for(let i=0;i<it;i++){const q=[],n=p.length;for(let j=0;j<n;j++){const A=p[j],B=p[(j+1)%n];q.push([A[0]*0.75+B[0]*0.25,A[1]*0.75+B[1]*0.25],[A[0]*0.25+B[0]*0.75,A[1]*0.25+B[1]*0.75])}p=q}p.push(p[0]);return p};
const chO=(p,it)=>{for(let i=0;i<it;i++){if(p.length<3)return p;const q=[p[0]];for(let j=0;j<p.length-1;j++){const A=p[j],B=p[j+1];q.push([A[0]*0.75+B[0]*0.25,A[1]*0.75+B[1]*0.25],[A[0]*0.25+B[0]*0.75,A[1]*0.25+B[1]*0.75])}q.push(p[p.length-1]);p=q}return p};
const SMW=!!window.__W;const smr=rs=>SMW?rs.map(r=>r.length>3?chC(r,3):r):rs;
// 圆形（欧氏距离）的已探索近海，不再是六角形一块块
if(SMW){const SRC=new Int32Array(N).fill(-1),Q=[];for(let k=0;k<N;k++)if(OWN(TER[k])){SRC[k]=k;Q.push(k)}for(let h=0;h<Q.length;h++){const k=Q[h];if(DIST[k]>=10)continue;for(const n of nbrs(k))if(SRC[n]<0){SRC[n]=SRC[k];Q.push(n)}}
 const lim=(7.5*HW)**2;for(let k=0;k<N;k++){if(!WAT(TER[k])||SRC[k]<0){continue}const[x,y]=hc(k),[a,b]=hc(SRC[k]);EXP[k]=((x-a)**2+(y-b)**2)<=lim?1:0}}
// 国界/市界的真实海岸线和平滑海岸对不上 → 只保留陆上段
if(SMW&&typeof D!=='undefined'&&!D.enc&&typeof hexAt==='function'){const cst=p=>{const k=hexAt(p[0],p[1]);if(k<0)return true;if(WAT(TER[k]))return true;for(const n of nbrs(k))if(WAT(TER[n]))return true;return false};
 const cut=rs=>{const out=[];rs.forEach(r=>{let run=[];const n=r.length;for(let i=0;i<=n;i++){const p=r[i%n];if(!cst(p))run.push(p);else{if(run.length>1)out.push(run);run=[]}}if(run.length>1)out.push(run)});return out};
 try{if(D.nationLines)D.nationLines=cut(D.nationLines);if(D.prefLines)D.prefLines=D.prefLines.map(rs=>cut(rs));window.__natOpen=true}catch(e){}}
const lap=(r,it)=>{let p=chC(r,1).slice(0,-1);const n=p.length;if(n<8)return chC(r,3);for(let i=0;i<it;i++){p=p.map((q,j)=>{const a=p[(j-1+n)%n],b=p[(j+1)%n];return[(a[0]+2*q[0]+b[0])/4,(a[1]+2*q[1]+b[1])/4]})}p.push(p[0]);return p};
// 纸边毛糙：沿法线用两种频率的噪声推拉边线，像水彩晕开的纸边（只动海上段，陆上国界不动）
const hv=(i,o)=>{let h=(i*374761393+o*668265263)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h&0xffff)/65536};
const vn2=(x,y,o)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,su=u*u*(3-2*u),sv=v*v*(3-2*v),a=hv(i+j*7919,o),b=hv(i+1+j*7919,o),c=hv(i+(j+1)*7919,o),d=hv(i+1+(j+1)*7919,o);return a+(b-a)*su+(c-a)*sv+(a-b-c+d)*su*sv};
const onSea=p=>{if(typeof hexAt!=='function')return false;const k=hexAt(p[0],p[1]);if(k<0||!WAT(TER[k]))return false;for(const n of nbrs(k))if(OWN(TER[n]))return false;return true};
const rough=r=>{const n=r.length-1;if(n<12)return r;const o=r.slice(0,-1).map((p,i)=>{if(!onSea(p))return p;const a=r[(i-1+n)%n],b=r[(i+1)%n];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;const d=((vn2(p[0]/(R*3.2),p[1]/(R*3.2),1)-0.5)*1.7+(vn2(p[0]/(R*0.9),p[1]/(R*0.9),2)-0.5)*0.75)*R;return[p[0]+nx/l*d,p[1]+ny/l*d]});o.push(o[0]);return o};
const RE=SMW?rings(k=>EXP[k]).map(r=>r.length>3?rough(lap(r,10)):r):rings(k=>EXP[k]);
const P_SEAEDGE=new Path2D();if(SMW)RE.forEach(r=>{let pen=false;for(const p of r){if(onSea(p)){pen?P_SEAEDGE.lineTo(p[0],p[1]):P_SEAEDGE.moveTo(p[0],p[1]);pen=true}else pen=false}});
const P_UNEXP=toPath(RE,(()=>{const p=new Path2D();p.rect(M.minx-BIG,M.miny-BIG,3*BIG,3*BIG);return p})());   // evenodd：大矩形 − 已探索
const P_EXPEDGE=toPath(RE);
const P_LANDR=toPath(smr(rings(k=>FOR(TER[k]))));const P_LANDP=toPath(smr(rings(k=>FOR(TER[k]))));
// 网格之外：把贴边的境外陆地向外延伸，避免网格矩形的直线截断
{const ext=(x,y,w,h)=>{P_LANDP.rect(x,y,w,h)};const X0=M.minx-HW/2,X1=M.minx+(COLS-0.5)*HW+HW/2,Y0=M.miny-R,Y1=M.miny+(ROWS-1)*VH+R;
 const solid=(f)=>{const a=[];for(let q=0;q<f.n;q++){let ok=1;for(let d=0;d<3;d++)if(!FOR(TER[f.k(q,d)]))ok=0;a.push(ok)}
  return a.map((v,q)=>{if(!v)return 0;let d=0;while(d<60&&a[q-d-1]&&a[q+d+1])d++;return d+1})};  // 到最近的非实陆行的距离 → 外延长度，形成自然收尖
 const L=solid({n:ROWS,k:(j,d)=>j*COLS+d}),Rr=solid({n:ROWS,k:(j,d)=>j*COLS+COLS-1-d}),T=solid({n:COLS,k:(i,d)=>d*COLS+i}),B=solid({n:COLS,k:(i,d)=>(ROWS-1-d)*COLS+i});
 const len=d=>d>=60?BIG:HW*1.1*d*d;
 for(let j=0;j<ROWS;j++){const y=M.miny+j*VH;if(L[j]){const l=len(L[j]);ext(X0-l,y-VH/2-0.5,l+HW*0.5,VH+1)}if(Rr[j]){const l=len(Rr[j]);ext(X1-HW*0.5,y-VH/2-0.5,l+HW*0.5,VH+1)}}
 for(let i=0;i<COLS;i++){const x=M.minx+i*HW;if(T[i]){const l=len(T[i]);ext(x-HW/2-0.5,Y0-l,HW+1,l+R)}if(B[i]){const l=len(B[i]);ext(x-HW/2-0.5,Y1-R,HW+1,l+R)}}
 const c=(a,b,x,y)=>{if(a>=8&&b>=8)ext(x,y,BIG,BIG)};c(L[0],T[0],X0-BIG,Y0-BIG);c(Rr[0],T[COLS-1],X1,Y0-BIG);c(L[ROWS-1],B[0],X0-BIG,Y1);c(Rr[ROWS-1],B[COLS-1],X1,Y1)}
const P_EXPW=toPath(rings(k=>WAT(TER[k])&&EXP[k]&&TER[k]!==11));
const P_COAST=SMW?P_LANDR:edges((a,b)=>(FOR(TER[a])&&WAT(TER[b])&&!EXP[b])||(FOR(TER[b])&&WAT(TER[a])&&!EXP[a]));
const P_SHAL=toPath(rings(k=>WAT(TER[k])&&EXP[k]&&DIST[k]<=1&&TER[k]!==11));
const P_FOAM=edges((a,b)=>(OWN(TER[a])&&WAT(TER[b])&&TER[b]!==11)||(OWN(TER[b])&&WAT(TER[a])&&TER[a]!==11));
const P_LAKE=edges((a,b)=>(OWN(TER[a])&&TER[b]===11)||(OWN(TER[b])&&TER[a]===11));
let patL=null,patS=null;
function pats(){if(!patL&&ok(imL)){patL=ctx.createPattern(imL,'repeat');patL.setTransform(new DOMMatrix().scale(0.4))}if(!patS&&ok(imS)){patS=ctx.createPattern(imS,'repeat');patS.setTransform(new DOMMatrix().scale(0.4))}}
const rnd2=(k,i)=>{let h=(k*2654435761+i*40503)>>>0;h^=h>>>13;h=Math.imul(h,1274126177)>>>0;return(h&0xffff)/65536};
window.__civ=function(L){pats();const s=view.s;ctx.save();ctx.transform(s,0,0,s,sx(0),sy(0));const px=1/s;
 // 已探索的海：近岸浅水青绿 + 浪花
 const NW=!window.__W;if(NW){ctx.fillStyle='rgba(44,128,188,.62)';ctx.fill(P_EXPW);ctx.fillStyle='rgba(92,212,214,.48)';ctx.fill(P_SHAL)}
 if(NW&&s>0.45){ctx.lineCap='round';ctx.strokeStyle='rgba(235,250,255,.55)';ctx.lineWidth=Math.max(px*1.6,0.9);ctx.stroke(P_FOAM);
  if(s>1){ctx.strokeStyle='rgba(235,250,255,.22)';ctx.lineWidth=px*5;ctx.stroke(P_FOAM)}
  ctx.strokeStyle='rgba(225,245,250,.45)';ctx.lineWidth=Math.max(px*1.2,0.7);ctx.stroke(P_LAKE)}
 // 羊皮纸：海纸铺满未探索区
 ctx.save();ctx.clip(P_UNEXP,'evenodd');
 ctx.fillStyle=patS||'#c6c8b6';ctx.fill(P_UNEXP,'evenodd');
 // 海岸同心波纹（在海纸上画，随后陆纸盖住陆地一侧）
 if(s>0.35){ctx.lineJoin='round';ctx.lineCap='round';const sp=Math.max(2.6,5.5*px),lw=Math.max(0.5,1.1*px);
  for(let i=3;i>=1;i--){ctx.strokeStyle=`rgba(70,98,104,${0.16+0.12*(3-i)})`;ctx.lineWidth=sp*2*i+lw;ctx.stroke(P_COAST);ctx.strokeStyle=patS||'#c6c8b6';ctx.lineWidth=sp*2*i-lw;ctx.stroke(P_COAST)}}
 ctx.fillStyle=patL||'#d8c59a';ctx.fill(P_LANDP);
 // 陆地沿岸内阴影 + 墨线海岸
 ctx.save();ctx.clip(P_LANDP);ctx.strokeStyle='rgba(120,88,48,.22)';ctx.lineWidth=Math.max(3,9*px);ctx.stroke(P_COAST);ctx.restore();
 ctx.strokeStyle='rgba(78,52,28,.85)';ctx.lineWidth=Math.max(0.6,1.5*px);ctx.stroke(P_COAST);
 // 纸面上的淡六角格与墨笔海浪
 if(s>1.1){const x0=wx(0),x1=wx(W),y0=wy(0),y1=wy(H);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)-1),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH)+1),i0=Math.max(0,Math.floor((x0-M.minx)/HW)-1),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW)+1);
  ctx.beginPath();const wv=new Path2D();if((j1-j0)*(i1-i0)<30000)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(EXP[k])continue;const[x,y]=cen(k);hexPath(ctx,x,y,1,1);
   if(WAT(TER[k])&&DIST[k]>=4&&rnd2(k,1)<0.09){const ox=x+(rnd2(k,2)-0.5)*R*0.6,oy=y+(rnd2(k,3)-0.5)*R*0.6,w=R*0.32;for(let q=0;q<2;q++){const bx=ox+(q-0.5)*w*1.05;const th=w*(0.07+rnd2(k,5+q)*0.07);wv.moveTo(bx-w/2,oy);wv.quadraticCurveTo(bx-w/4,oy-w*0.45,bx,oy);wv.quadraticCurveTo(bx+w/4,oy-w*0.45,bx+w/2,oy);wv.quadraticCurveTo(bx+w/4,oy-w*0.45+th*2.4,bx,oy+th*0.7);wv.quadraticCurveTo(bx-w/4,oy-w*0.45+th*2.4,bx-w/2,oy)}}}
  if(!SMW){ctx.strokeStyle='rgba(92,66,36,.12)';ctx.lineWidth=px;ctx.stroke()}ctx.fillStyle=SMW?'rgba(66,92,100,.55)':'rgba(66,92,100,.5)';ctx.fill(wv)}
 // 已探索边缘的焦边
 ctx.lineJoin='round';if(SMW){[[4.2,.035],[2.8,.04],[1.6,.045]].forEach(([w,a])=>{ctx.strokeStyle=`rgba(70,44,18,${a})`;ctx.lineWidth=R*w;ctx.stroke(P_EXPEDGE)})}else[[16,.07],[9,.10],[4,.16],[1.6,.30]].forEach(([w,a])=>{ctx.strokeStyle=`rgba(70,44,18,${a})`;ctx.lineWidth=w*px;ctx.stroke(P_EXPEDGE)});
 ctx.restore();
 // 迷雾软边：纸面向已探索一侧渐隐（文明7 的云雾边，而不是一刀切）
 if(SMW&&patS){ctx.save();ctx.clip(P_EXPEDGE);ctx.lineJoin='round';ctx.strokeStyle=patS;ctx.lineCap='round';{let cum=0;const NL=Math.max(12,Math.min(26,Math.round(R*s*0.4)));for(let i=1;i<=NL;i++){const u=i/NL,tg=0.97*u*u*(3-2*u),a=1-(1-tg)/(1-cum);cum=tg;ctx.globalAlpha=a;ctx.lineWidth=R*(7.2*(1-(i-1)/NL)+0.15);ctx.stroke(P_SEAEDGE)}}[[1.3,.12],[0.8,.15],[0.4,.2]].forEach(([w,a])=>{ctx.globalAlpha=a;ctx.lineWidth=R*w;ctx.stroke(P_EXPEDGE)});ctx.globalAlpha=1;ctx.restore()}
 ctx.restore()};
// ---------- 文明疆界：每个省（地区）一种颜色，沿边界实线 + 向内发光带 ----------
if(typeof PROV!=='undefined'&&typeof PV!=='undefined'){
 const NP=PV.length,seg=Array.from({length:NP},()=>new Map()),key=(x,y)=>Math.round(x*4)+','+Math.round(y*4),adj=Array.from({length:NP},()=>new Set());
 for(let k=0;k<N;k++){const q=PROV[k];if(q==null||q<0)continue;const[x,y]=cen(k);for(let a=0;a<6;a++){const n=NB[k*6+a];const qn=n>=0?PROV[n]:-1;if(qn===q)continue;if(qn>=0)adj[q].add(qn);const b=(a+1)%6;const p0=[x+HX[a],y+HY[a]],p1=[x+HX[b],y+HY[b]];const wf=(n<0||WAT(TER[n]))?1:0;const m=seg[q],k0=key(p0[0],p0[1]);(m.get(k0)||m.set(k0,[]).get(k0)).push([p0,p1,wf])}}
 const PS=[];const PP=seg.map((m,qi)=>{const out=[],SP=new Path2D();for(const [k0,arr] of m){while(arr.length){const[s0,s1,f0]=arr.pop();const r=[s0,s1],fl=[f0];let cur=s1,g=0;while(g++<100000){const kk=key(cur[0],cur[1]);const nx=m.get(kk);if(!nx||!nx.length)break;const[,q1,f1]=nx.pop();r.push(q1);fl.push(f1);cur=q1;if(kk===k0)break}
   out.push(SMW&&r.length>3?chC(r,3):r);
   if(SMW){// 只描陆上边界（海岸线就是天然边界，不在海里画锯齿线）
    const n=fl.length;let st=fl.findIndex(f=>f===1);if(st<0){const p=chC(r,3);SP.moveTo(p[0][0],p[0][1]);p.forEach(q=>SP.lineTo(q[0],q[1]));SP.closePath()}else{let run=null;for(let t=1;t<=n;t++){const i=(st+t)%n;if(fl[i]===0){if(!run)run=[r[i]];run.push(r[i+1]||r[0])}else if(run){const p=chO(run,3);SP.moveTo(p[0][0],p[0][1]);p.forEach(q=>SP.lineTo(q[0],q[1]));run=null}}if(run){const p=chO(run,3);SP.moveTo(p[0][0],p[0][1]);p.forEach(q=>SP.lineTo(q[0],q[1]))}}}}}
  PS[qi]=SMW?SP:null;return out.length?toPath(out):null});
 const PAL=['#d6453d','#2f6fd6','#e3b23c','#2fa36b','#8e4fc9','#e07a2e','#1fa2a8','#c9478f','#7fb83a','#4fa3e0','#a8743f','#e46f8f','#5c6bc0','#b5b52a'];
 const COL=new Array(NP).fill(-1);[...Array(NP).keys()].sort((a,b)=>adj[b].size-adj[a].size).forEach(i=>{const used=new Set([...adj[i]].map(j=>COL[j]));let c=(i*5)%PAL.length,t=0;while(used.has(c)&&t++<PAL.length)c=(c+1)%PAL.length;COL[i]=c});
 const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
 window.__provB=function(s){ctx.save();ctx.transform(s,0,0,s,sx(0),sy(0));ctx.lineJoin='round';const px=1/s;const band=Math.max(3,Math.min(18,R*0.55*s))*px,lw=Math.max(1.6,Math.min(3.2,s*2.2))*px;const terr=lens==='terrain'||lens==='hsr';
  for(let i=0;i<NP;i++){const P=PP[i];if(!P)continue;const c=PAL[COL[i]];ctx.save();ctx.clip(P);
   const SB=PS[i]||P;ctx.lineCap='round';
   ctx.strokeStyle=rgba(c,terr?0.20:0.14);ctx.lineWidth=band*2;ctx.stroke(SB);ctx.strokeStyle=rgba(c,terr?0.30:0.2);ctx.lineWidth=band*0.9;ctx.stroke(SB);
   ctx.strokeStyle='rgba(15,10,5,.45)';ctx.lineWidth=lw*2+1.6*px;ctx.stroke(SB);ctx.strokeStyle=c;ctx.lineWidth=lw*2;ctx.stroke(SB);ctx.restore()}
  ctx.restore();return true};
 // 城市旗帜用所在省的疆界色（文明6：旗帜 = 本文明颜色）
 const mix=(h,t)=>{const v=[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-t)));return`rgb(${v.join(',')})`};
 const ci=c=>{const q=c&&c.hex!=null?PROV[c.hex]:-1;return q>=0&&COL[q]>=0?PAL[COL[q]]:null};
 window.__banC=c=>{if(c.kind==='sar')return null;const h=ci(c);return h?[mix(h,c.capital?0.28:0.42),mix(h,c.capital?0.55:0.66)]:null};
 window.__banB=c=>{const h=ci(c);return h?mix(h,0.72):null};
}
// ---------- 城池（默认关闭，2026-12-05 用户觉得城墙多余；#wall=1 可打开）：城市中心格画立体城墙 + 六角塔楼 + 城门（省会/首都金顶） ----------
{const CS=cities.filter(c=>c.hex!=null&&c.hex>=0&&!c.isProv);
 const wall=(c,X,Y,s,back)=>{const sc=0.9,K=R*s,wt=K*0.13,h=K*0.13,P=[],Q=[];for(let a=0;a<6;a++){P.push([X+HX[a]*s*sc,Y+HY[a]*s*sc]);Q.push([X+HX[a]*s*(sc-0.15),Y+HY[a]*s*(sc-0.15)])}
  const up=p=>[p[0],p[1]-h];const gold=c.national||c.capital;
  ctx.save();ctx.lineJoin='round';ctx.lineWidth=Math.max(1,K*0.018);ctx.strokeStyle='#3b3022';
  const band=a=>{const b=(a+1)%6,p=up(P[a]),q=up(P[b]),r=up(Q[b]),t=up(Q[a]);ctx.fillStyle='#cdb991';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.lineTo(t[0],t[1]);ctx.closePath();ctx.fill();ctx.stroke();
   if(K>22){ctx.fillStyle='#b9a47c';const n=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/(wt*0.9)));for(let i=1;i<n;i+=2){const t0=i/n,t1=(i+0.55)/n;const x0=p[0]+(q[0]-p[0])*t0,y0=p[1]+(q[1]-p[1])*t0,x1=p[0]+(q[0]-p[0])*t1,y1=p[1]+(q[1]-p[1])*t1;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x1,y1-wt*0.45);ctx.lineTo(x0,y0-wt*0.45);ctx.closePath();ctx.fill();ctx.stroke()}}};
  const tr=wt*0.95,th=h*1.7;const tower=a=>{const[x,y]=P[a];ctx.fillStyle='#8a775a';ctx.beginPath();ctx.moveTo(x-tr,y);ctx.lineTo(x-tr,y-th);ctx.lineTo(x+tr,y-th);ctx.lineTo(x+tr,y);ctx.ellipse(x,y,tr,tr*0.45,0,0,Math.PI);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#d6c39b';ctx.beginPath();ctx.ellipse(x,y-th,tr,tr*0.45,0,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle=gold?'#e2b53e':'#9c3b2e';ctx.beginPath();ctx.moveTo(x-tr*1.12,y-th);ctx.lineTo(x,y-th-tr*1.9);ctx.lineTo(x+tr*1.12,y-th);ctx.ellipse(x,y-th,tr*1.12,tr*0.5,0,0,Math.PI);ctx.closePath();ctx.fill();ctx.stroke()};
  if(back){band(4);band(5);tower(5);ctx.restore();return}
  for(const a of [0,1,2,3]){const b=(a+1)%6;const p=P[a],q=P[b];ctx.fillStyle=a===1||a===2?'#7d6b52':'#8f7c60';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(q[0],q[1]-h);ctx.lineTo(p[0],p[1]-h);ctx.closePath();ctx.fill();ctx.stroke()}
  {const p=P[1],q=P[2],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],gw=K*0.16;ctx.fillStyle='#2a1f14';ctx.beginPath();ctx.moveTo(m[0]-gw/2,m[1]+gw*0.12);ctx.lineTo(m[0]-gw/2,m[1]-h*0.45);ctx.arc(m[0],m[1]-h*0.45,gw/2,Math.PI,0);ctx.lineTo(m[0]+gw/2,m[1]-gw*0.12);ctx.closePath();ctx.fill()}
  band(0);band(3);band(1);band(2);[4,0,3,1,2].forEach(tower);ctx.restore()};
 const AT=new Map();CS.forEach(c=>{if(!AT.has(c.hex))AT.set(c.hex,c)});
 const wallOn=()=>/[#&]wall=1/.test(location.hash)&&!(typeof GAME!=='undefined'&&GAME&&GAME.hide);
 if(typeof drawCity==='function'){const _dc=drawCity;drawCity=function(k,x,y,hs){const c=AT.get(k);const on=c&&hs>=15&&wallOn();if(on)wall(c,x,y,hs/R,true);const r=_dc.apply(this,arguments);if(on)wall(c,x,y,hs/R,false);return r}}
}
draw();
}catch(e){console.warn('civlook',e)}})();

;(()=>{try{
if(typeof TER==='undefined'||typeof PREF==='undefined'||typeof prefCity==='undefined'||typeof ELV==='undefined')return;
if(/[#&]season=0/.test(location.hash))return;
const OWN=t=>!(t===0||t===1||t===11||t===12);
const hm=location.hash.match(/[#&]doy=(\d+)/);let DOY=hm?+hm[1]:Math.floor((Date.now()-Date.UTC(new Date().getUTCFullYear(),0,0))/864e5);
// 每格的气候参数：所在地级单位城市的 1/7 月均温，海拔修正
const KS=[],JAN=[],JUL=[],CLS=[];
for(let k=0;k<N;k++){const t=TER[k];if(!OWN(t)||URB[k]||t===7||t===9||t===10||t===6)continue;const p=PREF[k];const c=p>=0?prefCity[p]:null;if(!c||!c.clim)continue;
 const ce=c.hex!=null&&c.hex>=0?ELV[c.hex]:ELV[k];const dz=(ELV[k]-ce)*10*0.0065;KS.push(k);JAN.push(c.clim[2]-dz);JUL.push(c.clim[3]-dz);CLS.push(t)}
if(!KS.length)return;
// 世界栅格：每像素 → 格
let bx=[1e9,1e9,-1e9,-1e9];KS.forEach(k=>{const[x,y]=hc(k);if(x<bx[0])bx[0]=x;if(y<bx[1])bx[1]=y;if(x>bx[2])bx[2]=x;if(y>bx[3])bx[3]=y});
const X0=bx[0]-R*2,Y0=bx[1]-R*2,X1=bx[2]+R*2,Y1=bx[3]+R*2;const KM=Math.max((X1-X0)/1100,(Y1-Y0)/1100,R/5);const RW=Math.ceil((X1-X0)/KM),RH=Math.ceil((Y1-Y0)/KM);
const IDX=new Int32Array(RW*RH).fill(-1);{const pos=new Int32Array(N).fill(-1);KS.forEach((k,i)=>{pos[k]=i});for(let y=0;y<RH;y++){const Y=Y0+(y+0.5)*KM,j=Math.round((Y-M.miny)/VH),A=[];for(let jj=j-1;jj<=j+1;jj++)if(jj>=0&&jj<ROWS){const e=M.miny+jj*VH-Y;A.push([(jj&1)?HW/2:0,e*e,jj*COLS])}const na=A.length,mx=M.minx,o=y*RW;const o0=na>0?A[0][0]:0,e0=na>0?A[0][1]:0,b0=na>0?A[0][2]:0,o1=na>1?A[1][0]:0,e1=na>1?A[1][1]:0,b1=na>1?A[1][2]:0,o2=na>2?A[2][0]:0,e2=na>2?A[2][1]:0,b2=na>2?A[2][2]:0;for(let x=0;x<RW;x++){const X=X0+(x+0.5)*KM;let bd=1e9,k=-1;for(let q=0;q<na;q++){const of=q===0?o0:q===1?o1:o2;let i=Math.round((X-mx-of)/HW);if(i<0){if(i<-1)continue;i=0}else if(i>=COLS){if(i>COLS)continue;i=COLS-1}const u=mx+i*HW+of-X,d=u*u+(q===0?e0:q===1?e1:e2);if(d<bd){bd=d;k=(q===0?b0:q===1?b1:b2)+i}}if(k>=0)IDX[o+x]=pos[k]}}}
const CA=document.createElement('canvas'),CB=document.createElement('canvas');CA.width=CB.width=RW;CA.height=CB.height=RH;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const C={tan:hex('#b8995a'),brown:hex('#a27b4c'),bare:hex('#8b7a67'),red:hex('#d4552a'),gold:hex('#e2b13e'),yel:hex('#d9b24c'),spr:hex('#8ef04a'),reed:hex('#b39a68')};
function build(){const n=KS.length;const ST=new Float32Array(n*4);   // [冬眠, 秋, 春, 落叶比例]
 for(let i=0;i<n;i++){const mid=(JAN[i]+JUL[i])/2,amp=(JUL[i]-JAN[i])/2,ph=2*Math.PI*(DOY-20)/365;const T=mid-amp*Math.cos(ph),rising=Math.sin(ph)>0;
  const ever=JAN[i]>=12;const dec=ever?0:1-sm(1,10,JAN[i]);
  const dorm=ever?0:sm(7,0,T);const aut=ever||rising?0:(1-dorm)*Math.max(0,1-Math.abs(T-10.5)/7.5);const spr=ever||!rising?0:(1-dorm)*Math.max(0,1-Math.abs(T-12)/6.5);
  ST[i*4]=dorm;ST[i*4+1]=aut;ST[i*4+2]=spr;ST[i*4+3]=dec}
 const a=CA.getContext('2d').createImageData(RW,RH),b=CB.getContext('2d').createImageData(RW,RH);
 for(let q=0;q<RW*RH;q++){const i=IDX[q];if(i<0)continue;const t=CLS[i],dorm=ST[i*4],aut=ST[i*4+1],spr=ST[i*4+2],dec=ST[i*4+3];let col=null,al=0,de=0;
  if(t===2){if(dorm>0.05){col=C.brown;al=dorm*0.5;de=dorm*0.45}if(aut>al){col=C.gold;al=aut*0.55}}
  else if(t===5){const d=dorm*dec;if(d>0.05){col=C.bare;al=d*0.5;de=d*0.55}if(aut*dec>al){col=C.red;al=aut*dec*0.6}}
  else if(t===13){if(dorm>0.05){col=C.reed;al=dorm*0.5;de=dorm*0.4}if(aut>al){col=C.yel;al=aut*0.4}}
  else{if(dorm>0.05){col=C.tan;al=dorm*(t===8?0.6:0.52);de=dorm*0.5}if(aut>al){col=C.yel;al=aut*0.45}}
  if(spr>al*0.8&&spr>0.05){col=C.spr;al=spr*0.5;de=0}
  const o=q*4;if(col&&al>0.02){b.data[o]=col[0];b.data[o+1]=col[1];b.data[o+2]=col[2];b.data[o+3]=255*Math.min(0.7,al)}if(de>0.02){a.data[o]=a.data[o+1]=a.data[o+2]=128;a.data[o+3]=255*Math.min(0.6,de)}}
 CA.getContext('2d').putImageData(a,0,0);CB.getContext('2d').putImageData(b,0,0);
 // 柔化：按约 0.7 格的半径模糊，季节色在格与格之间渐变，不再显出六角马赛克
 if(window.__W){const bl=Math.max(1,R/KM*1.4);[CA,CB].forEach(C=>{const T=document.createElement('canvas');T.width=RW;T.height=RH;const g=T.getContext('2d');g.filter='blur('+bl+'px)';g.drawImage(C,0,0);const c=C.getContext('2d');c.clearRect(0,0,RW,RH);c.drawImage(T,0,0)})}}
build();
const c0=window.__civ;window.__civ=function(L){if(L==='terrain'){const s=view.s,X=sx(X0),Y=sy(Y0),w=RW*KM*s,h=RH*KM*s;ctx.save();ctx.imageSmoothingEnabled=s<2||!!window.__W;
  ctx.globalCompositeOperation='saturation';ctx.drawImage(CA,X,Y,w,h);ctx.globalCompositeOperation='color';ctx.drawImage(CB,X,Y,w,h);ctx.restore()}
 if(c0)return c0.apply(this,arguments)};
window.__seasonSet=d=>{DOY=((Math.round(d)-1)%365+365)%365+1;build();draw()};window.__seasonDoy=()=>DOY;
// 时钟弹窗里加「播放四季」
const addBtn=()=>{const b=document.querySelector('#dnPop .b');if(!b||document.getElementById('ssP'))return;const x=document.createElement('button');x.id='ssP';x.textContent='🍂 ▶';let tm=null;
 x.onclick=()=>{if(tm){clearInterval(tm);tm=null;x.textContent='🍂 ▶';return}let d=1;x.textContent='🍂 ⏸';tm=setInterval(()=>{d+=4;if(d>365){clearInterval(tm);tm=null;x.textContent='🍂 ▶';window.__seasonSet(Math.floor((Date.now()-Date.UTC(new Date().getUTCFullYear(),0,0))/864e5));return}window.__seasonSet(d);
  const e=document.getElementById('dnT');if(e){const dt=new Date(Date.UTC(2026,0,d));e.textContent=(dt.getUTCMonth()+1)+'/'+dt.getUTCDate()}},130)};b.appendChild(x)};
setTimeout(addBtn,800);setTimeout(addBtn,3000);
draw();
}catch(e){console.warn('seasons',e)}})();

;(()=>{try{
if(typeof cities==='undefined'||typeof TER==='undefined'||/[#&]wx=0/.test(location.hash))return;
const S={"src": "Live weather: Open-Meteo.com"};let on=true,WX=null;
const OWN=t=>!(t===0||t===1||t===11||t===12);
const CL=cities.filter(c=>c.lon!=null&&c.lat!=null&&c.x!=null&&!c.isProv);if(CL.length<2)return;
const CX=Float64Array.from(CL,c=>c.x),CY=Float64Array.from(CL,c=>c.y);const _so=Array.from(CX.keys()).sort((a,b)=>CX[a]-CX[b]),SX=Float64Array.from(_so,i=>CX[i]),SY=Float64Array.from(_so,i=>CY[i]);let _lb=0;const ll=(x,y)=>{let bi=_lb,bd=(CX[bi]-x)**2+(CY[bi]-y)**2;const n=SX.length;let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(SX[m]<x)lo=m+1;else hi=m}for(let i=lo;i<n;i++){const u=SX[i]-x;if(u*u>bd)break;const v=SY[i]-y,d=u*u+v*v;if(d<bd||(d===bd&&_so[i]<bi)){bd=d;bi=_so[i]}}for(let i=lo-1;i>=0;i--){const u=SX[i]-x;if(u*u>bd)break;const v=SY[i]-y,d=u*u+v*v;if(d<bd||(d===bd&&_so[i]<bi)){bd=d;bi=_so[i]}}_lb=bi;const b=CL[bi];const lat=b.lat-(y-b.y)/110.57;return[b.lon+(x-b.x)/(111.32*Math.cos(lat*Math.PI/180)),lat]};
// 采样点：先按人口取城市，再用本国陆地格补空白；间距按国土面积定，最多 ~180 点
let nOwn=0,bx=[1e9,1e9,-1e9,-1e9];for(let k=0;k<N;k++)if(OWN(TER[k])){nOwn++;const[x,y]=hc(k);if(x<bx[0])bx[0]=x;if(y<bx[1])bx[1]=y;if(x>bx[2])bx[2]=x;if(y>bx[3])bx[3]=y}
const D=Math.max(22,Math.sqrt(nOwn*2.598*R*R/170));const P=[];const far=(x,y)=>P.every(p=>(p[0]-x)**2+(p[1]-y)**2>D*D);
CL.slice().sort((a,b)=>(b.pop||0)-(a.pop||0)).forEach(c=>{if(P.length<200&&far(c.x,c.y))P.push([c.x,c.y])});
for(let k=0;k<N&&P.length<210;k+=7)if(OWN(TER[k])){const[x,y]=hc(k);if(far(x,y))P.push([x,y])}
const PLL=P.map(p=>{const q=ll(p[0],p[1]);return[Math.round(q[1]*2)/2,Math.round(q[0]*2)/2]});
// 噪声贴图（分形值噪声，可平铺）
const NS=256,NZ=new Float32Array(NS*NS);{const oct=[[4,0.55],[8,0.28],[16,0.12],[32,0.05]];for(const[f,a]of oct){const g=new Float32Array((f+1)*(f+1));for(let i=0;i<g.length;i++)g[i]=Math.random();for(let i=0;i<f;i++)g[i*(f+1)+f]=g[i*(f+1)];for(let j=0;j<=f;j++)g[f*(f+1)+j]=g[j];
 for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const u=x/NS*f,v=y/NS*f,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,su=fu*fu*(3-2*fu),sv=fv*fv*(3-2*fv);const a00=g[j*(f+1)+i],a10=g[j*(f+1)+i+1],a01=g[(j+1)*(f+1)+i],a11=g[(j+1)*(f+1)+i+1];NZ[y*NS+x]+=a*((a00*(1-su)+a10*su)*(1-sv)+(a01*(1-su)+a11*su)*sv)}}}
// 世界栅格
const M0=Math.max(300,2.4*D+120),X0=bx[0]-M0,Y0=bx[1]-M0,X1=bx[2]+M0,Y1=bx[3]+M0;const KM=Math.max((X1-X0)/900,(Y1-Y0)/900,1.2);const RW=Math.ceil((X1-X0)/KM),RH=Math.ceil((Y1-Y0)/KM);
const mkC=()=>{const c=document.createElement('canvas');c.width=RW;c.height=RH;return c};const CC=mkC(),SH=mkC(),RN=mkC(),SN=mkC();
const pat=(f)=>{const c=document.createElement('canvas');c.width=c.height=24;f(c.getContext('2d'));return c};
const rainP=pat(g=>{g.strokeStyle='rgba(150,190,235,.95)';g.lineWidth=1.2;for(const[x,y]of[[3,2],[15,9],[8,16],[20,20]]){g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+7);g.stroke()}});
const snowP=pat(g=>{g.fillStyle='#fff';for(const[x,y,r]of[[4,4,1.4],[15,8,1.1],[9,17,1.5],[20,19,1.1]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}});
function build(){const d=WX.d;const n=P.length;const V=k=>d.map(r=>r[k]);const cl=V(2),pr=V(3),sf=V(4),sd=V(5),cd=V(1);
 // 粗网格 IDW
 const GW=110,GH=Math.max(30,Math.round(GW*RH/RW));const G=[new Float32Array(GW*GH),new Float32Array(GW*GH),new Float32Array(GW*GH),new Float32Array(GW*GH),new Float32Array(GW*GH)];
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=X0+(i+0.5)/GW*(X1-X0),y=Y0+(j+0.5)/GH*(Y1-Y0);let w=0,a=[0,0,0,0,0],mn=1e18;
  for(let q=0;q<n;q++){if(d[q][2]==null)continue;const dd=(P[q][0]-x)**2+(P[q][1]-y)**2+1;if(dd<mn)mn=dd;const ww=1/(dd*dd);w+=ww;a[0]+=ww*cl[q];a[1]+=ww*pr[q];a[2]+=ww*((sf[q]>0||(cd[q]>=71&&cd[q]<=77)||cd[q]===85||cd[q]===86)?1:0);a[3]+=ww*sd[q];a[4]+=ww*(cd[q]>=95?1:0)}
  const fade=Math.max(0,Math.min(1,1.6-Math.sqrt(mn)/(D*1.4)));const o=j*GW+i;for(let t=0;t<5;t++)G[t][o]=w?a[t]/w*(t===3?1:fade):0}
 const smp=(t,x,y)=>{const u=Math.max(0,Math.min(GW-1.001,x*GW/RW-0.5)),v=Math.max(0,Math.min(GH-1.001,y*GH/RH-0.5)),i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,g=G[t];return(g[j*GW+i]*(1-fu)+g[j*GW+i+1]*fu)*(1-fv)+(g[(j+1)*GW+i]*(1-fu)+g[(j+1)*GW+i+1]*fu)*fv};
 const ci=CC.getContext('2d').createImageData(RW,RH),ri=RN.getContext('2d').createImageData(RW,RH),si=SN.getContext('2d').createImageData(RW,RH);const sc=NS/(900/KM);const[G0,G1,G2,G3]=G;
 for(let y=0;y<RH;y++){const _v=Math.max(0,Math.min(GH-1.001,y*GH/RH-0.5)),_j=Math.floor(_v),fv=_v-_j,fv1=1-fv,jv=_j*GW;for(let x=0;x<RW;x++){const o=(y*RW+x)*4;const u=Math.max(0,Math.min(GW-1.001,x*GW/RW-0.5)),i=Math.floor(u),fu=u-i,fu1=1-fu,q=jv+i,I=g=>(g[q]*fu1+g[q+1]*fu)*fv1+(g[q+GW]*fu1+g[q+GW+1]*fu)*fv;const c=I(G0)/100,p=I(G1),sn=I(G2),dep=I(G3);
  const nz=NZ[((Math.floor(y*sc)%NS+NS)%NS)*NS+((Math.floor(x*sc)%NS+NS)%NS)]+NZ[((Math.floor(y*sc*2.3)%NS+NS)%NS)*NS+((Math.floor(x*sc*2.3)%NS+NS)%NS)]*0.25;const eg=Math.min(1,Math.min(x,y,RW-x,RH-y)/(RW*0.06));
  const th=1.12-c*0.9;const al=Math.max(0,Math.min(1,(nz-th)/0.3))*Math.min(1,c*1.6)*eg;const gr=p>0.3?Math.max(0.55,1-p*0.08):1;
  ci.data[o]=238*gr;ci.data[o+1]=242*gr;ci.data[o+2]=248*gr;ci.data[o+3]=255*al*0.6;
  if(p>0.05){const ra=Math.min(1,p/1.5)*Math.min(1,al*1.6+0.2);if(sn>0.5){si.data[o+3]=255*ra}else ri.data[o+3]=255*ra}
  // 地面积雪（只在本国陆地）
  if(dep>0.005||sn>0.6){const k=hexAt(X0+x*KM,Y0+y*KM);if(k>=0&&OWN(TER[k]))GS[y*RW+x]=Math.round(255*Math.min(0.62,dep>0.005?0.25+dep*3:0.18))}}}
 CC.getContext('2d').putImageData(ci,0,0);{const t=mkC(),g=t.getContext('2d');g.filter='blur(1.6px)';g.drawImage(CC,0,0);const c2=CC.getContext('2d');c2.clearRect(0,0,RW,RH);c2.drawImage(t,0,0)}RN.getContext('2d').putImageData(ri,0,0);SN.getContext('2d').putImageData(si,0,0);
 for(const[c,p]of[[RN,rainP],[SN,snowP]]){const g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle=g.createPattern(p,'repeat');g.fillRect(0,0,RW,RH);g.globalCompositeOperation='source-over'}
 const sg=SH.getContext('2d');sg.clearRect(0,0,RW,RH);sg.drawImage(CC,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle='rgba(20,30,45,.55)';sg.fillRect(0,0,RW,RH);sg.globalCompositeOperation='source-over';
 const gi=GR.getContext('2d').createImageData(RW,RH);for(let q=0;q<GS.length;q++)if(GS[q]){gi.data[q*4]=245;gi.data[q*4+1]=248;gi.data[q*4+2]=252;gi.data[q*4+3]=GS[q]}GR.getContext('2d').putImageData(gi,0,0);
 TH=G[4];TGW=GW;TGH=GH}
const GR=mkC();const GS=new Uint8Array(RW*RH);let TH=null,TGW=0,TGH=0;
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!on||!WX||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;const s=view.s;const X=sx(X0),Y=sy(Y0),w=RW*KM*s,h=RH*KM*s;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=0.9;ctx.drawImage(GR,X,Y,w,h);
 const za=s<0.9?1:Math.max(0.22,0.9/s);const off=Math.max(4,Math.min(26,40*s));
 ctx.globalAlpha=za*0.6;ctx.drawImage(SH,X+off*0.6,Y+off,w,h);ctx.globalAlpha=za;ctx.drawImage(CC,X,Y,w,h);
 if(s>0.5){ctx.globalAlpha=Math.min(1,za*1.4);ctx.imageSmoothingEnabled=false;ctx.drawImage(RN,X,Y,w,h);ctx.drawImage(SN,X,Y,w,h)}
 ctx.restore()};
// 城市面板：实时气温
const near=c=>{let b=-1,bd=1e18;P.forEach((p,i)=>{const d=(p[0]-c.x)**2+(p[1]-c.y)**2;if(d<bd){bd=d;b=i}});return b};
const IC=c=>c==null?'':c>=95?'⛈':c>=85?'🌨':c>=80?'🌦':c>=71&&c<=77?'❄️':c>=61?'🌧':c>=51?'🌦':c>=45?'🌫':c>=3?'☁️':c>=1?'⛅':'☀️';
const chip=()=>{if(!WX||typeof sel==='undefined'||!sel||sel.isProv)return;const hd=document.querySelector('#panel .hd');if(!hd||hd.querySelector('.wxc'))return;const i=near(sel);const r=WX.d[i];if(!r||r[0]==null)return;
 const d=document.createElement('span');d.className='wxc';d.style.cssText='display:inline-block;margin:4px 0 0 6px;padding:2px 8px;border-radius:10px;background:rgba(120,180,240,.16);border:1px solid rgba(120,180,240,.45);color:#d8ecff;font:600 12px sans-serif';
 d.textContent=IC(r[1])+' '+Math.round(r[0])+'°C';d.title=S.src;hd.appendChild(d)};
new MutationObserver(chip).observe(document.getElementById('panel'),{childList:true});
// 开关（挂在时钟条右边）
const b=document.createElement('div');b.id='wxBtn';b.textContent='🌦';b.title=S.src;b.style.cssText='position:fixed;bottom:64px;z-index:6;left:calc(50% + 150px);width:30px;height:30px;border-radius:15px;border:1px solid rgba(212,168,76,.7);background:rgba(16,20,30,.86);font:16px/30px sans-serif;text-align:center;cursor:pointer;opacity:.95';
document.body.appendChild(b);b.onclick=()=>{on=!on;b.style.opacity=on?.95:.45;draw()};
const pos=()=>{const c=document.getElementById('dnChip');if(c){const r=c.getBoundingClientRect();b.style.left=(r.right+6)+'px';b.style.bottom=(innerHeight-r.bottom)+'px'}};setInterval(pos,1500);setTimeout(pos,300);
const load=()=>fetch('/api/weather?p='+PLL.map(p=>p.join(',')).join(';')).then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{if(!j.d||j.d.length!==P.length)return;WX=j;GS.fill(0);build();draw();chip()}).catch(e=>console.warn('weather',e));
load();setInterval(load,30*60000);
}catch(e){console.warn('weather',e)}})();

;(()=>{try{
if(typeof cities==='undefined'||typeof TER==='undefined')return;
const S={"aq": "Air quality", "aqsrc": "Live air quality: Open-Meteo / Copernicus CAMS model", "lv": ["Good", "Moderate", "Unhealthy for sensitive", "Unhealthy", "Very unhealthy", "Hazardous"], "eq": "Earthquakes, last 7 days", "eqsrc": "Earthquakes: USGS (M2.5+)", "none": "No M2.5+ earthquakes in this map area in the last 7 days", "ago": ["min ago", "h ago", "d ago"], "depth": "depth", "km": "km"};const AQON=!/[#&]aq=0/.test(location.hash),EQON=!/[#&]eq=0/.test(location.hash);
const CL=cities.filter(c=>c.lon!=null&&c.lat!=null&&c.x!=null&&!c.isProv&&c.kind!=='sar');if(CL.length<3)return;
const GH=()=>typeof GAME!=='undefined'&&GAME&&GAME.hide;
const btn=(id,txt,title)=>{const b=document.createElement('div');b.id=id;b.textContent=txt;b.title=title;b.style.cssText='position:fixed;bottom:64px;z-index:6;left:50%;height:30px;min-width:30px;padding:0 7px;box-sizing:border-box;border-radius:15px;border:1px solid rgba(212,168,76,.7);background:rgba(16,20,30,.86);color:#f3e3bb;font:600 12px/28px sans-serif;text-align:center;cursor:pointer;opacity:.95;white-space:nowrap';document.body.appendChild(b);return b};
const place=(b,after)=>{const pos=()=>{let c=null;for(const id of after.split('|')){const e=document.getElementById(id);if(e&&e.offsetParent!==null&&e.getBoundingClientRect().width>0){c=e;break}}if(c){const r=c.getBoundingClientRect();b.style.left=(r.right+6)+'px';b.style.bottom=(innerHeight-r.bottom)+'px'}};setInterval(pos,1500);setTimeout(pos,400)};
// ---------- 空气质量 ----------
if(AQON){let on=true,AQ=null;
 const P=CL.slice().sort((a,b)=>(b.pop||0)-(a.pop||0)).slice(0,200);
 const q=P.map(c=>(Math.round(c.lat*4)/4)+','+(Math.round(c.lon*4)/4)).join(';');
 const lvl=a=>a==null?-1:a<=50?0:a<=100?1:a<=150?2:a<=200?3:a<=300?4:5;
 const COL=['#4caf50','#d4c13a','#f08a24','#e0392b','#8e3fa8','#7a1f2b'];
 const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!on||!AQ||GH())return;const s=view.s;ctx.save();
  // 雾霾晕：AQI>50 的城市，半径随人口和污染程度增加
  ctx.globalCompositeOperation='source-over';P.forEach((c,i)=>{const a=AQ.d[i]&&AQ.d[i][0];if(a==null||a<=50)return;const X=sx(c.x),Y=sy(c.y);const r=Math.max(18,Math.min(260,(26+Math.sqrt(c.pop||50)*2.2)*s*(0.8+Math.min(2,(a-50)/100))));if(X<-r||X>W+r||Y<-r||Y>H+r)return;
   const L=lvl(a),al=Math.min(0.42,0.1+(a-50)/400);const col=L>=3?'120,90,110':L===2?'170,140,100':'190,180,150';const g=ctx.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba('+col+','+al+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill()});
  ctx.restore()};
const PI=new Map(P.map((c,i)=>[c,i]));const badges=()=>{if(!on||!AQ||GH()||typeof flagRects==='undefined')return;const s=view.s;if(s<0.75)return;ctx.save();ctx.font='700 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 for(const r of flagRects){const c=r[4];const i=PI.get(c);if(i==null)continue;const a=AQ.d[i]&&AQ.d[i][0];if(a==null)continue;const t=String(Math.round(a)),w=ctx.measureText(t).width+8,X=r[2]+w/2+1,Y=(r[1]+r[3])/2;
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.roundRect(X-w/2,Y-7,w,14,7);ctx.fill();ctx.fillStyle=COL[lvl(a)];ctx.beginPath();ctx.roundRect(X-w/2+1,Y-6,w-2,12,6);ctx.fill();ctx.fillStyle=lvl(a)===1?'#2a2a10':'#fff';ctx.fillText(t,X,Y+0.5)}
 ctx.restore()};
 setTimeout(()=>{const p0=window.__postFlags;window.__postFlags=function(){const r=p0?p0.apply(this,arguments):undefined;try{badges()}catch(e){}return r};draw()},0);
 const near=c=>{let b=-1,bd=1e18;P.forEach((p,i)=>{const d=(p.x-c.x)**2+(p.y-c.y)**2;if(d<bd){bd=d;b=i}});return b};
 const chip=()=>{if(!AQ||typeof sel==='undefined'||!sel||sel.isProv)return;const hd=document.querySelector('#panel .hd');if(!hd||hd.querySelector('.aqc'))return;const r=AQ.d[near(sel)];if(!r||r[0]==null)return;const L=lvl(r[0]);
  const d=document.createElement('span');d.className='aqc';d.style.cssText='display:inline-block;margin:4px 0 0 6px;padding:2px 8px;border-radius:10px;background:'+COL[L]+'33;border:1px solid '+COL[L]+';color:#f2f2f2;font:600 12px sans-serif';
  d.textContent='🌫 AQI '+Math.round(r[0])+' '+S.lv[L]+(r[1]!=null?' · PM2.5 '+Math.round(r[1]):'');d.title=S.aqsrc;hd.appendChild(d)};
 new MutationObserver(chip).observe(document.getElementById('panel'),{childList:true});
 const b=btn('aqBtn','🌫',S.aq+' — '+S.aqsrc);b.onclick=()=>{on=!on;b.style.opacity=on?.95:.45;draw();if(typeof T==='function')T((on?'':'✕ ')+S.aq)};place(b,'wxBtn|dnChip|liveBtn');
 const load=()=>fetch('/api/air?p='+q).then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{if(!j.d||j.d.length!==P.length)return;AQ=j;draw();chip()}).catch(e=>{console.warn('air',e);setTimeout(load,120000)});
 load();setInterval(load,30*60000);window.__aq=()=>AQ}
// ---------- 地震 ----------
if(EQON){let on=true,EQ=[];
 // 经纬度 → 地图坐标：最近 6 个城市加权局部仿射
 const fwd=(lon,lat)=>{const cosm=Math.cos(lat*Math.PI/180);const nn=CL.map(c=>[((c.lon-lon)*cosm)**2+(c.lat-lat)**2,c]).sort((a,b)=>a[0]-b[0]).slice(0,6);if(Math.sqrt(nn[0][0])>2.5)return null;
  let Sxx=0,Sxy=0,Syy=0,Sx=0,Sy=0,Sw=0,Bx=[0,0,0],By=[0,0,0];for(const[d,c]of nn){const w=1/(Math.sqrt(d)+0.05),u=c.lon-lon,v=c.lat-lat;Sxx+=w*u*u;Sxy+=w*u*v;Syy+=w*v*v;Sx+=w*u;Sy+=w*v;Sw+=w;Bx[0]+=w*u*c.x;Bx[1]+=w*v*c.x;Bx[2]+=w*c.x;By[0]+=w*u*c.y;By[1]+=w*v*c.y;By[2]+=w*c.y}
  const A=[[Sxx,Sxy,Sx],[Sxy,Syy,Sy],[Sx,Sy,Sw]];const sol=b=>{const m=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<3;i++){let p=i;for(let k=i+1;k<3;k++)if(Math.abs(m[k][i])>Math.abs(m[p][i]))p=k;[m[i],m[p]]=[m[p],m[i]];if(Math.abs(m[i][i])<1e-12)return null;for(let k=0;k<3;k++){if(k===i)continue;const f=m[k][i]/m[i][i];for(let j=i;j<4;j++)m[k][j]-=f*m[i][j]}}return m[2][3]/m[2][2]};
  const x=sol(Bx),y=sol(By);return x==null||y==null?null:[x,y]};
 const lc=document.createElement('canvas');lc.style.cssText='position:fixed;pointer-events:none;z-index:2';cv.parentNode.insertBefore(lc,cv.nextSibling);const g=lc.getContext('2d');
 let last=0;function frame(now){requestAnimationFrame(frame);if(now-last<50)return;last=now;const r=cv.getBoundingClientRect();if(lc.width!==cv.width||lc.height!==cv.height){lc.width=cv.width;lc.height=cv.height}lc.style.left=r.left+'px';lc.style.top=r.top+'px';lc.style.width=r.width+'px';lc.style.height=r.height+'px';
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,lc.width,lc.height);if(!on||!EQ.length||document.hidden||GH())return;g.setTransform(lc.width/W,0,0,lc.height/H,0,0);const s=view.s,t=now/1000,nowMs=Date.now();
  for(const e of EQ){const X=sx(e.x),Y=sy(e.y);if(X<-100||X>W+100||Y<-100||Y>H+100)continue;const age=(nowMs-e.t)/3.6e6;const fresh=Math.max(0.25,1-age/168);const base=Math.max(8,(e.m-2)*7*Math.max(0.9,Math.min(2.2,s*1.5)));
   const col=e.m>=6?'255,60,40':e.m>=5?'255,120,40':e.m>=4?'255,190,60':'255,230,120';
   for(let k=0;k<3;k++){const ph=((t*(0.5+e.m*0.05)+k/3+e.ph)%1);const rr=base*(0.6+ph*2.6);g.strokeStyle='rgba('+col+','+((1-ph)*0.8*fresh).toFixed(3)+')';g.lineWidth=Math.max(1,(e.m-1.5)*0.6);g.beginPath();g.ellipse(X,Y,rr,rr*0.72,0,0,7);g.stroke()}
   g.fillStyle='rgba('+col+','+(0.9*fresh).toFixed(3)+')';g.beginPath();g.arc(X,Y,Math.max(2,base*0.28),0,7);g.fill();g.strokeStyle='rgba(40,10,0,.7)';g.lineWidth=1;g.stroke();
   if(s>0.5&&e.m>=4){g.font='700 11px sans-serif';g.textAlign='left';g.textBaseline='middle';const tx='M'+e.m.toFixed(1);g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(tx,X+base*0.5+3,Y);g.fillStyle='#fff';g.fillText(tx,X+base*0.5+3,Y)}}}
 requestAnimationFrame(frame);
 const b=btn('eqBtn','🌋',S.eq+' — '+S.eqsrc);place(b,'aqBtn');
 const ago=ms=>{const m=(Date.now()-ms)/60000;return m<60?Math.round(m)+' '+S.ago[0]:m<1440?Math.round(m/60)+' '+S.ago[1]:Math.round(m/1440)+' '+S.ago[2]};
 let box=null;b.onclick=()=>{if(box){box.remove();box=null;return}box=document.createElement('div');box.style.cssText='position:fixed;bottom:100px;left:50%;transform:translateX(-50%);z-index:30;width:min(420px,92vw);max-height:46vh;overflow:auto;background:rgba(14,22,32,.96);border:1px solid #c9a04a;border-radius:10px;color:#eee;font:13px/1.5 sans-serif;padding:10px 12px;box-shadow:0 8px 30px rgba(0,0,0,.5)';
  const L=EQ.slice().sort((a,b)=>b.t-a.t);box.innerHTML='<div style="display:flex;justify-content:space-between;font-weight:700;color:#f3d98b;margin-bottom:6px"><span>🌋 '+S.eq+' · '+L.length+'</span><span style="cursor:pointer" id="eqX">✕</span></div>'+(L.length?L.map((e,i)=>'<div data-i="'+i+'" style="cursor:pointer;padding:4px 0;border-top:1px solid rgba(255,255,255,.08)"><b style="color:'+(e.m>=5?'#ff8a5a':e.m>=4?'#ffc861':'#ffe9a0')+'">M'+e.m.toFixed(1)+'</b> '+(e.p||'').replace(/</g,'&lt;')+'<br><span style="opacity:.65;font-size:12px">'+ago(e.t)+' · '+S.depth+' '+e.d+' '+S.km+'</span></div>').join(''):'<div style="opacity:.75">'+S.none+'</div>')+'<div style="opacity:.5;font-size:11px;margin-top:6px">'+S.eqsrc+'</div>';
  document.body.appendChild(box);box.querySelector('#eqX').onclick=()=>{box.remove();box=null};box.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{const e=L[+el.dataset.i];view.cx=e.x;view.cy=e.y;view.s=Math.max(view.s,1.2);draw()})};
 const load=()=>fetch('/api/quakes').then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{const out=[];for(const q of j.q||[]){const p=fwd(q[0],q[1]);if(!p)continue;if(typeof hexAt==='function'&&hexAt(p[0],p[1])<0)continue;out.push({x:p[0],y:p[1],m:q[2]||0,t:q[3],d:q[4],p:q[5],ph:Math.random()})}EQ=out;b.textContent='🌋 '+EQ.length;b.style.opacity=EQ.length?.95:.6}).catch(e=>console.warn('quakes',e));
 load();setInterval(load,10*60000);window.__eq=()=>EQ}
}catch(e){console.warn('livedata',e)}})();

;(()=>{try{if(typeof LENS==='undefined'||!LENS.hp||!LENS.inc)return;const S={"t": "Home affordability (m² of resale housing one year of urban per-capita income buys)", "b": "🏡 Affordability", "u": " m²"};
const L={t:S.t,log:false,ramp:[[150,40,40],[215,110,60],[235,190,90],[150,200,110],[60,170,120]],val:c=>c.isProv?null:(c.hp&&c.inc?c.inc/c.hp:null),unit:v=>v.toFixed(1)+S.u};
const vs=cities.map(L.val).filter(v=>v!=null&&v>0).sort((a,b)=>a-b);if(vs.length<10)return;L.min=vs[Math.floor(vs.length*0.03)];L.max=vs[Math.floor(vs.length*0.97)];
L.norm=v=>(v-L.min)/(L.max-L.min);L.pmin=L.min;L.pmax=L.max;L.pnorm=L.norm;
L.col=k=>{const t=TER[k];if(t<=1||t===12)return TCOL[t];if(level==='prov')return'#3a3f47';const p=PREF[k];const c=p>=0?prefCity[p]:null;const v=c?L.val(c):null;if(v==null)return'#3a3f47';return ramp(L.ramp,Math.max(0,Math.min(1,L.norm(v))))};
LENS.afford=L;
const hb=document.querySelector('#lens button[data-l="hp"]');if(!hb)return;const b=document.createElement('button');b.dataset.l='afford';b.textContent=S.b;hb.after(b);
b.onclick=()=>{document.querySelectorAll('#lens button[data-l]:not(#hsrBtn):not(#wdBtn)').forEach(x=>x.classList.remove('on'));b.classList.add('on');lens='afford';try{for(const k in cache)if(k.indexOf('afford')===0)delete cache[k]}catch(e){}legend();draw()};
}catch(e){console.warn('afford',e)}})();

;(()=>{try{if(typeof PV==='undefined'||typeof LENS==='undefined')return;const S={"lens":{"p_wage_np":["💵 Wages","Average wage (urban non-private units, pre-tax, $/yr, 2025)"],"p_rd":["🧪 R&D","R&D spending, % of GDP (2025)"],"p_old":["👴 Aged 65+","Population aged 65+ (%, 2025)"],"p_elec":["⚡ Electricity","Electricity use per person (kWh/yr, incl. industry, 2025)"],"p_pop":["👥 Population","Resident population (2025)"],"p_cereal":["🌾 Cereals","Cereal output (2025)"]},"lab":["Average wage, non-private units","  take-home (estimate)","Average wage, private units","  take-home (estimate)","GDP growth","R&D, % of GDP","Aged 65+","Electricity per person","Cereal output"],"net":["Non-private take-home (est.)","Private take-home (est.)"],"h":"Province data","yr":"2025","of":"","rk":"#{n}/{m}","no":"n/a","col":"Coloured by province: all cities in a province share one colour. Provincial, not city, data","nodata":"Grey: Taiwan, Hong Kong and Macao are not included (different definitions)","src":"Source: National Bureau of Statistics, Ministry of Science and Technology, Ministry of Finance, 2011–2025. Wages are annual and pre-tax, in US dollars at $1 = ¥7.19 (2025 average); take-home is an estimate (after social insurance, 5% housing fund and income tax), not available for Shanxi, Shaanxi and Qinghai. The 2020 aged share is from the census, and R&D from 2019 uses post-census GDP, so they are not fully comparable with the year before."},DT={"p_wage_np":[[75482,84742,93006,102268,111390,119928,131700,145766,166803,178178,194651,208977,218312,224608,232740],[55658,61514,67773,72773,80090,86305,94534,100731,108002,114682,123528,129522,138007,142437,149507],[35309,38658,41501,45114,50921,55334,63036,68717,72956,77323,82526,90745,94818,97046,102088],[39230,44236,46407,48969,51803,53705,60061,65917,69551,74739,82413,90495,95025,97781,101538],[41118,46557,50723,53748,57135,61067,66679,73835,80563,85310,90426,100990,108856,113172,117113],[38154,41858,45505,48190,52332,56015,61153,67324,72891,79472,86062,92573,97330,99069,103673],[33610,38407,42846,46516,51558,56098,61451,68533,73813,77995,83028,87222,94937,98418,102963],[31302,36406,40794,44036,48881,52435,56067,60780,68416,74554,80369,88235,95750,99007,104712],[75591,78673,90908,100251,109174,119935,129795,140400,149377,171884,191844,212476,229337,239557,250196],[45487,50639,57177,60867,66196,71574,78267,84688,96527,103621,115133,121724,125102,129220,134969],[45162,50197,56571,61572,66668,73326,80750,88883,99654,108645,122309,128825,133045,137239,141902],[39352,44601,47806,50894,55139,59102,65150,74378,79037,85854,93861,98649,103688,105416,109374],[38588,44525,48538,53426,57628,61973,67420,74316,81814,88149,98071,103803,108520,112377,116510],[33239,38512,42473,46218,50932,56136,61429,68573,73725,78182,83766,87972,92794,95750,99446],[37618,41904,46998,51825,57270,62539,68081,73593,81446,87749,94768,102247,107131,108131,112857],[33634,37338,38301,42179,45403,49505,55495,63174,67268,70239,74872,77627,84156,86199,91023],[36128,39846,43899,49838,54367,59831,65912,73777,79303,85052,96994,101388,109227,108795,114094],[34586,38971,42726,47117,52357,58241,63690,70221,74316,79122,85438,91413,97015,97170,102468],[45060,50278,53318,59481,65788,72326,79183,88636,98889,108045,118133,124916,131418,135395,143284],[33032,36386,41391,45424,52982,57878,63821,70606,76479,82751,88170,92066,96184,96547,100818],[36244,39485,44971,49882,57600,61663,67727,75885,82227,86609,97471,104802,114572,117433,120853],[39430,44498,50006,55588,60543,65545,70889,78928,86559,93816,101670,107008,113653,117546,121162],[37330,42339,47965,52555,58915,63926,69419,77686,83367,88559,96741,101800,110160,110177,115697],[36102,41156,47364,52772,59701,66279,71795,78316,83298,89228,94487,95410,102010,103867,108193],[34004,37629,42447,46101,52564,60450,69106,75701,86585,93133,98730,103128,106769,110206,113558],[49464,51705,57773,61235,97849,103232,108817,116015,118118,121005,140355,154929,165004,161694,165649],[38143,43073,47446,50535,54994,59637,65181,71983,78361,83520,90996,98843,106969,111921,116605],[32092,37679,42833,46960,52942,57575,63374,70695,73607,79730,84500,90870,99124,101173,107376],[41370,46483,51393,57084,61090,66589,75701,85379,90929,101401,109346,115949,121457,122787,127551],[42703,47436,50476,54858,60380,65570,70298,78384,83947,97438,105266,114631,117681,120355,125972],[38238,44576,49064,53471,60117,63739,67932,75457,79421,86343,94281,101764,112305,116329,120806],null,null,null],"p_wage_np_net":[[185483],[121960],[85674],null,[97534],[86710],[86393],[87591],[198052],[111044],[116436],[91448],[97126],[83118],[94522],[76584],[95410],[85807],[117874],[84435],[100429],[100604],[96612],[90594],[95073],[134496],null,[89803],null,[104322],[100393],null,null,null],"p_wage_p":[[34235,42882,48027,52902,58689,65881,70738,76908,85262,90603,100011,104542,105931,106905,110514],[29547,35309,41975,47838,53352,57216,59740,62316,64542,59862,65272,67258,72966,73657,75180],[21729,25158,28135,31459,34084,36507,38136,39512,42919,44942,48185,48494,51281,52374,53949],[19007,23452,27580,29203,30195,30501,31745,34535,37501,42905,45748,47275,50452,51010,52113],[25983,29761,33245,34778,35512,36114,36626,40018,43491,47566,51270,52318,57410,59217,60256],[22896,26369,30233,32123,33812,34615,35654,38269,41821,46011,50169,52183,53333,55179,57008],[19458,21970,24244,26140,27774,30184,33209,35026,37627,42119,47886,47921,51214,51584,52212],[19615,21753,24750,26960,28586,30533,32422,34801,36674,38685,42071,45241,47281,48621,49466],[25880,28898,32828,37377,41762,47177,52038,57056,64226,80134,96011,104560,111347,113914,116375],[27500,32069,36308,39975,43689,47156,49345,54161,58322,63830,68868,71835,75088,78114,79868],[27572,32117,35302,38689,41272,45005,48289,52564,56383,60521,69228,71934,74325,77230,80384],[23810,27601,30872,35268,37148,39110,41199,44964,48461,52582,56154,57095,59498,60610,62079],[25559,31104,36657,40813,43385,46326,48830,52930,57141,58631,62433,65392,67651,69055,70581],[21030,23506,27819,30149,33329,36868,40310,43733,46341,48864,52667,53650,55201,56492,57223],[24772,29206,34317,38911,43608,48156,51992,55350,55479,55542,56521,57231,61046,61196,61984],[18749,21255,23936,27414,30546,33312,36730,40209,43194,46733,48117,47918,48841,50625,52941],[20788,23037,25898,28534,31051,34167,37142,40126,43536,48295,56429,57043,60583,61542,62297],[21483,24396,27637,30568,33033,34582,36978,40175,42012,51157,54469,55780,60277,60537,60679],[26621,31920,36943,41295,44838,48236,53347,58258,62521,67302,73231,77657,80685,80976,83930],[20471,25086,28508,31638,33519,36089,38227,39948,42949,45238,48494,49951,51527,52456,53615],[21278,24446,30002,32707,37093,40675,45640,49541,53442,51388,62284,65519,66059,65299,66074],[26251,31035,35666,40139,44213,47345,50450,52558,54845,55678,59307,60380,63941,65098,66197],[22175,25912,29830,32671,35127,37763,40087,43352,46974,53338,57399,59121,62105,63161,63838],[23006,25962,29370,32785,36044,39058,41796,43582,45526,47381,51557,52922,54156,57205,58092],[19882,20950,26738,32055,35015,38183,40656,43588,46830,45897,48940,50338,53944,55317,55363],[null,null,null,null,null,null,null,null,null,60360,66311,62927,70084,73960,81618],[18844,22753,26454,30483,33220,35676,37472,40783,43477,47724,52331,54557,58022,58791,59774],[16731,20922,24334,27273,31091,35685,37704,39834,41715,43771,47212,48108,51380,52499,53088],[20646,23056,26226,30337,32248,34908,36588,38451,39727,46309,50068,50510,56424,57042,59012],[22515,25734,32097,33229,36322,37926,38982,40586,43892,49928,55327,57537,61567,62509,63173],[24771,29486,33409,36199,37598,38776,39958,41777,45859,52590,56123,58128,62220,63862,66446],null,null,null],"p_wage_p_net":[[92347],[63161],[45695],null,[50501],[48106],[44171],[41234],[97023],[67144],[67687],[52457],[59641],[48239],[52500],[44841],[52682],[51215],[70837],[45305],[55833],[55876],[54007],[49108],[46880],[68375],null,[44750],null,[53381],[56147],null,null,null],"p_gr":[[7.8,7.8,7.6,7.3,6.8,7.0,7.0,6.9,6.4,1.4,9.2,1.0,5.5,5.1,5.4],[13.4,11.3,10.1,7.5,6.8,5.8,3.2,3.2,4.8,1.5,6.8,1.2,4.5,4.9,4.8],[10.3,8.7,8.2,6.6,6.8,6.7,6.6,6.5,6.9,4.0,6.7,3.8,5.7,5.4,5.6],[10.1,9.3,9.1,5.0,3.1,4.0,6.7,6.4,6.3,3.7,9.4,4.4,5.1,2.2,4.0],[13.7,10.6,8.7,7.9,7.6,6.8,4.0,5.2,5.4,0.3,6.9,4.5,7.4,5.8,4.7],[10.1,8.9,8.7,5.6,2.8,0.6,4.2,5.6,5.6,0.8,6.0,2.2,5.5,5.1,3.7],[10.5,8.9,8.7,6.4,6.1,6.5,5.2,4.5,3.1,2.4,6.6,-1.9,6.5,4.2,5.0],[11.0,8.6,7.5,5.3,5.4,4.3,5.8,4.3,4.1,1.0,6.2,2.8,2.8,3.2,4.2],[8.1,7.5,7.9,7.2,7.0,7.1,7.2,6.9,6.3,2.0,8.7,0.2,5.3,4.9,5.4],[10.9,10.2,9.7,8.6,8.5,7.6,7.0,6.5,6.0,3.8,9.1,2.7,5.9,5.7,5.3],[8.7,8.1,8.3,7.7,8.0,7.7,7.8,7.3,7.0,3.8,8.9,3.4,6.2,5.5,5.5],[13.2,11.1,10.2,9.2,8.6,8.6,8.4,7.8,7.4,3.7,8.2,3.3,5.8,5.8,5.5],[12.3,11.5,10.9,9.9,8.8,8.2,7.9,8.1,7.5,3.2,8.3,4.2,4.5,5.4,5.0],[12.3,10.9,10.1,9.7,9.0,8.8,8.6,8.5,7.9,3.8,8.9,4.3,4.2,5.1,5.2],[10.7,9.7,9.4,8.5,7.8,7.5,7.5,6.5,5.4,3.6,8.5,4.0,6.1,5.6,5.5],[12.0,10.1,9.0,8.9,8.3,8.4,7.6,7.6,6.8,1.1,5.9,2.4,4.2,5.1,5.6],[14.0,11.1,10.2,9.7,8.5,8.2,7.8,7.6,7.3,-5.4,12.9,4.0,6.1,5.6,5.5],[12.7,11.3,10.1,9.5,8.5,7.9,7.9,7.6,7.6,3.8,7.6,4.2,4.7,4.7,4.8],[10.3,8.2,8.5,8.0,7.9,7.8,7.5,6.7,6.3,2.4,8.3,2.1,4.9,3.5,3.9],[11.4,10.1,10.0,8.5,8.0,7.0,7.1,6.8,6.0,3.7,7.9,2.8,4.1,4.2,5.1],[12.2,9.4,9.7,8.8,7.6,7.7,6.9,6.0,5.9,3.6,11.4,0.4,9.2,3.8,4.0],[16.3,13.5,12.3,10.9,10.9,10.5,9.1,5.9,6.3,3.9,8.4,2.5,6.2,5.6,5.3],[14.8,11.6,10.0,8.6,7.9,7.6,7.9,7.8,7.4,3.8,8.3,2.9,6.1,5.6,5.5],[15.3,12.9,12.4,10.8,10.6,10.4,10.1,8.9,8.4,4.6,8.3,1.2,5.1,5.3,4.9],[13.6,11.9,12.1,8.1,8.6,8.5,9.3,8.7,8.3,4.1,7.4,4.3,4.5,3.2,4.1],[12.6,11.8,12.0,10.9,10.8,10.3,10.2,8.8,8.3,8.1,7.0,1.4,9.7,6.5,7.0],[13.1,12.2,10.5,9.6,7.7,7.5,7.7,8.2,6.1,2.1,6.7,4.5,4.3,5.2,5.1],[13.2,11.5,11.1,8.8,8.0,7.6,3.3,5.9,6.4,4.0,7.1,4.6,6.6,5.8,5.8],[12.4,11.1,10.8,9.2,8.1,7.9,7.1,7.0,6.3,1.7,5.9,2.5,5.4,2.8,4.1],[12.0,10.5,9.8,8.1,7.8,7.2,7.1,6.6,6.7,4.1,6.9,4.3,6.7,5.5,5.3],[12.2,10.9,11.0,10.0,8.7,7.7,7.5,5.9,6.3,3.6,7.4,3.6,7.0,6.1,5.5],null,null,null],"p_rd":[[5.76,5.95,6.08,5.95,6.01,5.96,5.64,6.17,6.31,6.44,6.53,6.83,6.22,6.58,7.1],[2.63,2.8,2.98,2.96,3.08,3.0,2.47,2.62,3.28,3.44,3.66,3.49,3.48,3.44,3.47],[0.82,0.92,1.0,1.06,1.18,1.2,1.33,1.39,1.61,1.75,1.85,2.0,2.0,2.04,2.09],[1.01,1.09,1.23,1.19,1.04,1.03,0.95,1.05,1.12,1.2,1.12,1.07,1.14,1.22,1.24],[0.59,0.64,0.7,0.69,0.76,0.79,0.82,0.75,0.86,0.93,0.93,0.9,0.91,0.95,1.04],[1.64,1.57,1.65,1.52,1.27,1.69,1.84,1.82,2.04,2.19,2.18,2.14,2.15,2.24,2.3],[0.84,0.92,0.92,0.95,1.01,0.94,0.86,0.76,1.27,1.3,1.39,1.43,1.51,1.61,1.74],[1.02,1.07,1.15,1.07,1.05,0.99,0.92,0.83,1.08,1.26,1.31,1.37,1.39,1.51,1.63],[3.11,3.37,3.6,3.66,3.73,3.82,3.93,4.16,4.0,4.17,4.21,4.44,3.99,4.35,4.55],[2.17,2.38,2.51,2.54,2.57,2.66,2.63,2.7,2.79,2.93,2.95,3.12,3.22,3.36,3.48],[1.85,2.08,2.18,2.26,2.36,2.43,2.45,2.57,2.68,2.88,2.94,3.11,3.08,3.22,3.36],[1.4,1.64,1.85,1.89,1.96,1.97,2.09,2.16,2.03,2.28,2.34,2.56,2.62,2.76,2.86],[1.26,1.38,1.44,1.48,1.51,1.59,1.69,1.8,1.78,1.92,1.98,2.04,2.14,2.18,2.26],[0.83,0.88,0.94,0.97,1.04,1.13,1.28,1.41,1.55,1.68,1.7,1.74,1.85,1.95,1.99],[1.86,2.04,2.15,2.19,2.27,2.34,2.41,2.15,2.1,2.3,2.34,2.49,2.53,2.64,2.74],[0.98,1.05,1.11,1.14,1.18,1.23,1.31,1.4,1.46,1.64,1.73,1.86,2.0,2.01,2.03],[1.65,1.73,1.81,1.87,1.9,1.86,1.97,2.09,2.09,2.31,2.32,2.33,2.48,2.56,2.61],[1.19,1.3,1.33,1.36,1.43,1.5,1.68,1.81,1.98,2.15,2.23,2.41,2.53,2.62,2.7],[1.96,2.17,2.32,2.37,2.47,2.56,2.61,2.78,2.88,3.14,3.22,3.42,3.48,3.6,3.78],[0.69,0.75,0.75,0.71,0.63,0.65,0.77,0.71,0.79,0.78,0.81,0.83,0.83,0.87,0.92],[0.41,0.48,0.47,0.48,0.46,0.54,0.52,0.56,0.56,0.66,0.73,1.0,1.18,1.38,1.67],[1.28,1.4,1.39,1.42,1.57,1.72,1.88,2.01,1.99,2.11,2.16,2.36,2.44,2.48,2.54],[1.4,1.47,1.52,1.57,1.67,1.72,1.72,1.81,1.87,2.17,2.26,2.14,2.21,2.32,2.3],[0.64,0.61,0.59,0.6,0.59,0.63,0.71,0.82,0.86,0.91,0.92,0.99,0.98,1.02,1.12],[0.63,0.67,0.68,0.67,0.8,0.89,0.96,1.05,0.95,1.0,1.04,1.08,1.13,1.17,1.14],[0.19,0.25,0.29,0.26,0.3,0.19,0.22,0.25,0.26,0.23,0.29,0.33,0.28,0.29,0.27],[1.99,1.99,2.14,2.07,2.18,2.19,2.1,2.18,2.27,2.42,2.35,2.35,2.49,2.61,2.62],[0.97,1.07,1.07,1.12,1.22,1.22,1.19,1.18,1.26,1.22,1.26,1.29,1.27,1.27,1.3],[0.75,0.69,0.65,0.62,0.48,0.54,0.68,0.6,0.69,0.71,0.8,0.8,0.79,0.85,0.9],[0.73,0.78,0.81,0.87,0.88,0.95,1.13,1.23,1.45,1.52,1.56,1.57,1.59,1.73,1.78],[0.5,0.53,0.54,0.53,0.56,0.59,0.52,0.53,0.47,0.45,0.49,0.51,0.59,0.67,0.78],null,null,null],"p_old":[[8.82,8.6,8.58,8.55,10.65,11.74,12.5,11.25,11.45,13.3,14.23,15.12,15.86,16.48,17.02],[9.77,10.46,11.46,11.68,10.29,11.36,11.29,10.92,12.08,14.75,15.92,17.01,17.91,18.57,19.22],[8.17,9.09,9.17,9.32,10.17,10.91,11.8,12.69,13.15,13.92,14.92,15.64,16.24,16.46,16.79],[7.77,7.97,7.97,8.52,9.19,8.7,8.99,10.32,11.0,12.9,13.68,14.48,15.2,15.79,16.18],[6.89,7.87,8.55,9.33,9.56,9.44,10.84,9.85,10.2,13.05,13.84,14.69,15.45,16.04,16.67],[10.77,9.94,10.22,12.16,12.87,13.22,14.08,14.98,15.92,17.42,18.8,20.02,21.06,21.9,22.8],[8.7,7.74,9.66,10.17,10.91,10.85,12.2,12.37,13.29,15.61,16.71,17.75,18.65,19.41,20.32],[7.99,8.84,8.94,9.39,10.84,11.94,12.14,12.21,13.78,15.61,16.78,17.82,18.81,19.41,20.33],[7.87,9.01,10.64,9.68,12.82,12.96,14.26,14.95,16.26,16.28,17.45,18.67,19.56,20.25,20.82],[10.82,11.5,12.25,12.06,12.69,13.5,13.93,14.3,15.08,16.2,17.04,17.87,18.46,18.78,18.99],[8.57,8.75,9.2,9.62,11.27,11.64,12.48,12.99,14.03,13.27,14.17,14.91,15.41,15.72,16.04],[10.48,10.32,10.53,10.42,11.18,11.47,13.0,13.2,13.97,15.01,15.44,15.79,15.87,15.69,15.64],[7.67,8.59,8.16,7.59,9.01,9.95,9.52,9.49,10.0,11.1,11.54,12.19,12.63,12.95,13.21],[7.62,8.09,9.0,9.24,9.06,9.6,9.76,9.73,10.15,11.89,12.41,13.03,13.49,13.89,14.24],[10.75,10.51,10.98,11.47,11.66,11.65,12.94,15.16,15.84,15.13,15.92,16.72,17.43,17.73,18.07],[8.8,8.82,8.93,8.76,9.85,10.08,10.84,11.06,11.6,13.49,13.99,14.55,14.89,15.04,15.13],[10.11,10.76,9.91,10.25,11.23,11.57,12.23,12.49,13.07,14.59,15.42,16.29,16.95,17.29,17.37],[10.48,11.11,10.57,10.87,11.22,11.89,12.17,12.49,13.14,14.81,15.47,16.12,16.46,16.68,16.82],[6.56,6.98,7.24,8.27,7.37,7.69,7.75,8.26,8.58,8.58,9.12,9.6,9.96,10.19,10.28],[9.54,9.33,9.29,9.54,9.76,9.69,9.75,10.03,10.17,12.2,12.59,13.13,13.81,13.97,14.05],[6.88,7.27,8.15,7.66,8.44,8.25,8.19,8.21,9.32,10.43,10.81,11.29,11.69,11.85,12.02],[12.42,12.9,13.25,14.12,13.29,13.97,14.28,14.47,15.35,17.08,17.76,18.3,18.91,18.87,18.79],[12.03,11.81,12.76,13.99,12.94,13.7,13.93,14.99,15.74,16.93,17.58,18.12,18.46,18.44,18.4],[9.1,9.16,9.28,9.22,9.48,9.62,9.95,11.34,11.58,11.56,11.76,12.12,12.82,12.9,12.9],[7.69,7.76,8.01,8.72,8.41,8.38,8.4,9.57,9.88,10.75,11.27,11.67,11.95,12.07,12.22],[4.82,5.41,5.17,5.5,5.71,4.98,5.79,5.68,6.02,5.67,5.81,5.9,6.09,6.3,6.44],[8.49,9.28,9.83,10.61,10.35,10.74,11.1,11.16,12.05,13.32,14.0,14.68,15.23,15.68,16.16],[8.91,9.24,8.89,8.93,9.36,9.95,10.33,11.32,11.52,12.58,13.04,13.43,13.65,13.63,13.73],[5.93,7.01,7.15,7.1,7.1,7.22,7.9,7.58,8.54,8.68,9.89,10.22,10.46,10.58,10.65],[5.47,6.63,7.08,6.78,7.36,7.78,8.46,8.99,9.51,9.62,10.05,10.43,10.5,10.64,10.77],[6.61,6.8,6.37,6.87,7.13,7.23,7.28,7.16,8.07,7.76,8.08,8.39,8.69,8.86,9.09],null,null,null],"p_elec":[[4123,4263,4345,4362,4371,4656,4862,5209,5324,5207,5633,5859,6215,6360,6635],[5266,5314,5556,5596,5583,5607,5647,6123,6347,6313,7116,7244,7708,7957,8416],[4138,4247,4469,4536,4330,4435,4656,4942,5185,5277,5759,5843,6423,6752,7252],[4626,4967,5174,5161,4930,5111,5668,6162,6463,6704,7484,7818,8306,8737,9355],[7544,8175,8871,9856,10402,10685,11879,13814,15104,16189,16477,17875,20108,21746,23032],[4253,4341,4596,4674,4565,4703,4944,5353,5606,5680,6073,6055,6356,6702,6997],[2303,2349,2437,2515,2481,2578,2761,2996,3165,3322,3532,3608,3960,4082,4387],[2106,2206,2287,2363,2435,2565,2706,2896,3025,3156,3459,3660,3844,3968,4182],[5751,5693,5821,5571,5708,6035,6190,6341,6330,6343,7032,7035,7453,7989,8414],[5388,5675,6077,6086,6164,6539,6913,7266,7407,7523,8363,8696,9193,9954,10438],[5658,5705,6022,6007,5986,6425,6850,7286,7442,7522,8478,8842,9379,10198,10869],[2047,2278,2554,2645,2731,2981,3179,3519,3782,3981,4444,4891,5248,5878,6123],[4055,4143,4403,4740,4671,4921,5229,5665,5830,5985,6797,6925,7383,7957,8462],[1869,1939,2116,2274,2426,2633,2873,3167,3402,3602,4124,4385,4481,4836,5131],[3776,3917,4198,4320,5202,5434,5429,6051,6162,6847,7261,7435,7854,8236,8618],[2819,2893,3035,3038,2977,3069,3230,3471,3404,3419,3679,3956,4155,4408,4634],[2526,2613,2815,2853,2855,3005,3171,3505,3739,3674,4271,4537,4633,5044,5346],[1967,2045,2158,2166,2189,2259,2386,2631,2809,2904,3249,3381,3457,3623,3768],[4151,4239,4330,4601,4585,4757,4956,5164,5392,5516,6217,6211,6704,7172,7481],[2401,2468,2626,2753,2785,2813,2960,3457,3842,4058,4451,4397,4860,5179,5489],[2107,2337,2536,2714,2896,3021,3162,3345,3590,3617,3986,4055,4657,4963,5186],[2460,2445,2717,2865,2864,2993,3187,3548,3654,3708,4177,4370,4538,5070,5230],[2174,2267,2407,2480,2439,2555,2666,2961,3162,3427,3912,4117,4433,4806,4936],[2694,2941,3120,3212,3180,3326,3663,3888,4017,4116,4521,4523,4616,4924,5310],[2611,2845,3149,3291,3088,3020,3283,3574,3849,4292,4545,5094,5364,5986,6307],[781,891,972,1059,1238,1469,1689,1964,2171,2256,2760,3260,3704,4215,4727],[2620,2825,3036,3213,3184,3516,3844,4069,4857,4408,5606,5997,6196,6578,6826],[3613,3899,4219,4323,4348,4224,4619,5120,5128,5493,5991,6026,6637,7095,7362],[9915,10574,11844,12610,11414,11001,11764,12589,12175,12544,14457,15509,17124,17751,18028],[11312,11351,12245,12630,12898,12863,13976,15051,15191,14437,16017,17206,19039,19068,19967],[3805,5143,6786,8244,9173,9626,10362,10746,11292,12037,13362,13474,14739,16214,16859],null,null,null],"p_cereal":[[1193100,1115800,944600,626100,610900,516800,399300,329700,277400,293500,364500,437700,456200,564000,584400],[1612200,1619300,1764700,1769900,1830800,1986000,2099400,2073600,2211700,2263300,2484300,2540300,2527100,2670300,2757900],[32374100,33308100,34742500,34688900,35058100,36456300,36745100,35248600,35669000,36177100,36647000,36970200,36259900,37235400,37521000],[11760400,12569600,13044300,13275300,12583700,13105500,12800600,12932200,12667700,13312500,13341400,13803700,13934100,13856300,14044500],[22212800,24017900,27482800,28330600,30121600,29601200,29308400,31978300,32618200,32816000,35290900,35291100,35720000,36709000,37686300],[20282100,21154400,22995800,18156600,21347000,22599800,22612800,21316400,23757100,22834900,24853200,24319600,25104600,24432200,25167700],[30760100,33323300,36599100,37035600,38792700,40541500,40439700,35338100,37694500,36985500,39516400,39825800,40869700,41644200,42507300],[54911400,59704400,64985900,67976800,70379000,67547900,66097100,67476100,66529800,65769000,71043900,67734900,68370900,70755700,72706200],[1336900,1335700,1266500,1247000,1238500,1109900,992500,1031800,953500,910700,936900,953300,1016500,981200,1048100],[32383100,33154200,33405400,34391800,35131000,34666500,35362100,35725300,36120400,36316500,36496200,36725700,36955600,37086200,37145200],[6135900,5743300,5345500,5340200,5148300,4989200,5134300,5357400,5285700,5360500,5474000,5468900,5674600,5770000,5871800],[31823800,34112200,34266000,37143700,39622900,38524300,39077400,38893300,39349600,39018800,39736100,39799800,40266700,40591400,40678200],[4783300,4602000,4498000,4368900,4190300,3992600,4063000,4126700,4037600,4081700,4102000,4110900,4124200,4161000,4233800],[20389400,20749600,21201900,21588600,21731100,21601000,21459400,21121700,20721700,20762600,21001200,20627700,21019600,20987300,21329600],[44882000,46308800,46977300,48385300,50024300,52028900,52592200,51907600,52036300,52760700,53368100,53745800,54826500,55376200,55384500],[55247100,57209500,58598300,59895600,63317500,63604100,63828900,64834100,65288500,66317600,63453300,65826000,64097600,65129600,65430500],[22754700,23667000,24680300,25344200,27926200,26777300,27160300,27040400,25795800,25813600,26118800,25914900,26186100,26249000,26283900],[28437600,29229400,28550500,29475700,29718800,29377500,29551500,28915400,28467800,28769300,29320500,28800400,29198800,29301400,29533800],[11399500,11622600,10770700,11116100,10976400,10964500,11019800,10875400,11316200,11585100,11657100,11726000,11629400,11897400,11940300],[12988900,13530300,13738200,13763600,13572100,13479300,12979800,12959300,12591100,12908200,13066800,13121600,13123600,13191600,13184800],[1469700,1559000,1498200,1427600,1371600,1307500,1232400,1307000,1265100,1262500,1271100,1279100,1281200,1238000,1232800],[7576500,7535300,7535200,7446400,7458100,7584600,7564000,7535900,7505700,7537300,7613800,7563900,7657900,7681500,7755500],[26755600,26893900,27543100,27347100,27796200,28221400,28318100,28309000,28253500,28368500,28794400,28147500,29041600,29519400,29753200],[6527100,8695100,7853400,8651900,8925100,9746900,9506000,7392300,7189300,7045200,7565800,7755500,7912600,8291900,8493000],[13575800,14213100,14683000,15168800,15196300,15400200,15680900,15817200,15794000,15875000,16055800,16135400,16286000,16534800,16500200],[910200,921600,934400,952200,979600,1013100,1020100,1015300,1019400,1007400,1038800,1056600,1073700,1114600,1134300],[10834300,11318300,10955400,10727300,11055500,11551800,10743200,11030900,11081000,11500400,11325700,11563700,11665200,12045300,12014400],[7716700,8485300,8736500,9160600,9382400,9086000,8893100,9185200,9230300,9421800,9710800,10048500,10143100,10277700,10295500],[629500,660100,659100,685500,683800,678500,649300,639500,692000,720600,753900,762000,827400,818400,825400],[3121400,3307400,3274700,3327600,3339000,3343400,3331200,3533900,3314500,3373000,3312800,3393400,3450500,3535800,3490900],[13832200,14923800,16972500,17200000,18675200,15261900,14543500,14788200,14962900,15574100,17041400,17793600,20729500,22640400,23672100],null,null,null],"p_pop":[[2024,2078,2125,2171,2188,2195,2194,2192,2190,2189,2189,2184,2186,2183,2180],[1341,1378,1410,1429,1439,1443,1410,1383,1385,1387,1373,1363,1364,1364,1363],[7232,7262,7288,7323,7345,7375,7409,7426,7447,7464,7448,7420,7393,7378,7354],[3562,3548,3535,3528,3519,3514,3510,3502,3497,3490,3480,3481,3466,3446,3424],[2470,2464,2455,2449,2440,2436,2433,2422,2415,2403,2400,2401,2396,2388,2374],[4379,4375,4365,4358,4338,4327,4312,4291,4277,4255,4229,4197,4182,4155,4131],[2725,2698,2668,2642,2613,2567,2526,2484,2448,2399,2375,2348,2339,2317,2297],[3782,3724,3666,3608,3529,3463,3399,3327,3255,3171,3125,3099,3062,3029,3001],[2356,2399,2448,2467,2458,2467,2466,2475,2481,2488,2489,2475,2487,2480,2485],[8023,8120,8192,8281,8315,8381,8423,8446,8469,8477,8505,8515,8526,8526,8518],[5570,5685,5784,5890,5985,6072,6170,6273,6375,6468,6540,6577,6627,6670,6701],[5972,5978,5988,5997,6011,6033,6057,6076,6092,6105,6113,6127,6121,6123,6082],[3784,3841,3885,3945,3984,4016,4065,4104,4137,4161,4187,4188,4183,4193,4190],[4474,4475,4476,4480,4485,4496,4511,4513,4516,4519,4517,4528,4515,4502,4474],[9665,9708,9746,9808,9866,9973,10033,10077,10106,10165,10170,10163,10123,10080,10043],[9461,9532,9573,9645,9701,9778,9829,9864,9901,9941,9883,9872,9815,9785,9744],[5760,5781,5798,5816,5850,5885,5904,5917,5927,5745,5830,5844,5838,5834,5811],[6581,6590,6600,6611,6615,6625,6633,6635,6640,6645,6622,6604,6568,6539,6492],[10756,11041,11270,11489,11678,11908,12141,12348,12489,12624,12684,12657,12706,12780,12859],[4655,4694,4731,4770,4811,4857,4907,4947,4982,5019,5037,5047,5027,5013,4989],[890,910,920,936,945,957,972,982,995,1012,1020,1027,1043,1048,1055],[2944,2975,3011,3043,3070,3110,3144,3163,3188,3209,3212,3213,3191,3190,3187],[8064,8085,8109,8139,8196,8251,8289,8321,8351,8371,8372,8374,8368,8364,8318],[3530,3587,3632,3677,3708,3758,3803,3822,3848,3858,3852,3856,3865,3860,3857],[4620,4631,4641,4653,4663,4677,4693,4703,4714,4722,4690,4693,4673,4655,4644],[309,315,317,325,330,340,349,354,361,366,366,364,365,370,374],[3765,3787,3804,3827,3846,3874,3904,3931,3944,3955,3954,3956,3952,3953,3936],[2552,2550,2537,2531,2523,2520,2522,2515,2509,2501,2490,2492,2465,2458,2443],[568,571,571,576,577,582,586,587,590,593,594,595,594,593,592],[648,659,666,678,684,695,705,710,717,721,725,728,729,729,732],[2225,2253,2285,2325,2385,2428,2480,2520,2559,2590,2589,2587,2598,2623,2639],null,null,null]},ZH=false,Y0=2011;
const K=Object.keys(DT).filter(k=>k!=='p_pop'),last=(k,i)=>{const s=DT[k][i];return s?s[s.length-1]:null};const P31=PV.map(p=>p.idx).filter(i=>DT.p_gr[i]);
const F=ZH?{w:v=>(v/1e4).toFixed(2)+' 万元',e:v=>Math.round(v).toLocaleString()+' 度',c:v=>v>=1e4?(v/1e4).toFixed(v>=1e6?0:1)+' 万吨':Math.round(v)+' 吨'}:{w:v=>'$'+Math.round(v/7.1875).toLocaleString('en-US'),e:v=>Math.round(v).toLocaleString('en-US')+' kWh',c:v=>v>=1e6?(v/1e6).toFixed(1)+' Mt':Math.round(v/1e3)+' kt'};
const fmt=(k,v)=>k==='p_pop'?fmtW(v):k.indexOf('wage')>0?F.w(v):k==='p_elec'?F.e(v):k==='p_cereal'?F.c(v):k==='p_gr'?(v>0?'+':'')+v.toFixed(1)+'%':v.toFixed(k==='p_rd'?2:1)+'%';
const RK={};K.forEach(k=>{const a=P31.map(i=>[i,last(k,i)]).filter(x=>x[1]!=null).sort((x,y)=>y[1]-x[1]);RK[k]={m:a.length,r:{}};a.forEach(x=>RK[k].r[x[0]]=1+a.filter(y=>y[1]>x[1]).length)});
const RM={p_wage_np:[[40,30,60],[80,50,110],[50,110,140],[70,170,120],[200,220,90],[255,250,180]],p_rd:[[30,40,70],[40,90,150],[60,160,210],[150,230,255],[235,250,255]],p_old:[[45,130,150],[85,175,125],[190,200,120],[230,170,90],[205,95,70],[140,40,70]],p_pop:[[30,40,70],[60,60,130],[140,70,150],[220,90,110],[255,170,90],[255,235,170]],p_cereal:[[40,45,20],[90,110,30],[150,175,50],[205,220,90],[245,250,180]],p_elec:[[70,55,40],[120,95,60],[150,140,110],[110,160,170],[90,170,230],[200,235,255]]};
const hb=document.querySelector('#lens button[data-l="gr"]');let after=hb;
for(const k in S.lens){const vs=P31.map(i=>last(k,i)).sort((a,b)=>a-b),id='pv_'+k.slice(2);const L={t:S.lens[k][1],prov:1,log:k!=='p_old',ramp:RM[k],val:c=>c&&c.isProv?last(k,c.idx):null,unit:v=>fmt(k,v)};
 L.min=L.pmin=vs[0];L.max=L.pmax=vs[vs.length-1];const g=L.log?Math.log:x=>x;L.norm=L.pnorm=v=>(g(v)-g(L.min))/(g(L.max)-g(L.min));
 L.col=q=>{const t=TER[q];if(t<=1||t===12)return TCOL[t];const p=PROV[q],v=p>=0?last(k,p):null;return v==null?'#3a3f47':ramp(L.ramp,L.norm(v))};LENS[id]=L;
 if(after){const b=document.createElement('button');b.dataset.l=id;b.textContent=S.lens[k][0];after.after(b);after=b;b.onclick=()=>{try{T('切换图层',{图层:S.lens[k][0]})}catch(e){}document.querySelectorAll('#lens button[data-l]:not(#hsrBtn):not(#wdBtn)').forEach(x=>x.classList.remove('on'));b.classList.add('on');lens=id;legend();draw()}}}
const _lg=legend;legend=function(){const r=_lg.apply(this,arguments);const L=LENS[lens];if(L&&L.prov&&lg.children[3])lg.children[3].innerHTML=S.col+'<br>'+S.nodata;return r};
const spark=s=>{const n=s.length,v=s.map((x,i)=>[i,x]).filter(a=>a[1]!=null);if(v.length<3)return'';const a=Math.min(...v.map(x=>x[1])),b=Math.max(...v.map(x=>x[1])),X=i=>2+i/(n-1)*64,Y=q=>17-(q-a)/((b-a)||1)*14;return`<svg width="70" height="20" viewBox="0 0 70 20" style="vertical-align:middle;margin-left:6px" aria-hidden="true"><title>${v[0][0]+Y0}–${v[v.length-1][0]+Y0}</title><polyline fill="none" stroke="#d9b25f" stroke-width="1.4" points="${v.map(x=>X(x[0]).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}"/><circle cx="${X(v[v.length-1][0])}" cy="${Y(v[v.length-1][1]).toFixed(1)}" r="2" fill="#ffd86b"/></svg>`};
function sec(P){const i=P.idx;if(!DT.p_gr[i])return null;const d=document.createElement('div');d.className='sec pvi';
 d.innerHTML=`<h4>${S.h} · ${P.short}<span style="float:right;font-weight:400;font-size:12px;opacity:.7">${S.yr}</span></h4>`+K.map((k,j)=>{const v=last(k,i);return`<div class="kv" style="align-items:center"><span style="white-space:pre-wrap">${S.lab[j]}</span><span style="white-space:nowrap">${v==null?S.no:fmt(k,v)+` <small style="opacity:.6">${S.rk.replace('{n}',RK[k].r[i]).replace('{m}',RK[k].m)}</small>`+(k.endsWith('_net')?'<i style="display:inline-block;width:76px"></i>':spark(DT[k][i]))}</span></div>`}).join('')+`<div style="font-size:11px;opacity:.6;margin-top:6px;line-height:1.5">${S.src}</div>`;return d}
const pn=document.getElementById('panel');
window.__PVD={DT,last,fmt,Y0,src:S.src,lab:k=>k==='p_wage_np_net'?S.net[0]:k==='p_wage_p_net'?S.net[1]:S.lab[K.indexOf(k)].trim()};   // 给两省对比（provcmp.py）用
const put=(P,city)=>{if(!P||pn.querySelector('.pvi'))return;const d=sec(P);if(!d)return;if(city){const t=pn.querySelector('.te')||pn.querySelector('[data-tab="ov"] .sec:last-child');t?t.after(d):pn.appendChild(d)}else{const y=[...pn.querySelectorAll('.yields')].pop();y?y.after(d):pn.appendChild(d)}};
const _op=openProv;openProv=function(P){const r=_op.apply(this,arguments);try{if(selP===P)put(P,false)}catch(e){console.warn('provind',e)}return r};
const _oc=openCity;openCity=function(c){const r=_oc.apply(this,arguments);try{if(sel===c&&!sel2&&!(typeof GAME!=='undefined'&&GAME)){const p=PROV[c.hex];const q=p>=0?PV[p]:pvByName[c.prov];if(q)put(q,true)}}catch(e){console.warn('provind',e)}return r};
}catch(e){console.warn('provind',e)}})();

;(()=>{try{if(typeof PV==='undefined'||typeof provCenter==='undefined')return;const S={"b": "🧭 Migration", "t": "Inter-provincial migration 2015→2020 (2020 census)", "inn": "In", "out": "Out", "net": "Net", "fr": "Mainly from", "to": "Mainly to", "wan": "0k", "src": "Data: 2020 census long form (residence vs. 5 years earlier, 10% sample ×10)", "hint": "Tap a province to see where people came from and went", "top": "Largest net gain", "bot": "Largest net loss"},MD={"prov":["Beijing","Tianjin","Hebei","Shanxi","Inner Mongolia","Liaoning","Jilin","Heilongjiang","Shanghai","Jiangsu","Zhejiang","Anhui","Fujian","Jiangxi","Shandong","Henan","Hubei","Hunan","Guangdong","Guangxi","Hainan","Chongqing","Sichuan","Guizhou","Yunnan","Xizang","Shaanxi","Gansu","Qinghai","Ningxia","Xinjiang"],"M_dest_orig":[[0,6809,60188,17719,8200,13080,8214,16134,2241,6327,3181,8262,2494,3514,21008,28004,7460,4671,4164,1635,650,2682,7991,1867,2055,274,6301,5666,541,1005,2306],[7417,0,21018,5354,3278,3792,3129,7121,383,1907,1000,3003,723,1008,8357,8077,1776,967,733,1030,271,729,2412,1389,925,179,1326,2912,382,384,1292],[23741,5064,0,6023,5240,5921,4466,11763,499,2822,1670,3947,1198,1524,7418,10851,3646,1668,1345,756,423,1567,4275,1299,1317,89,2785,1951,463,427,949],[2959,1065,7134,0,2454,1256,777,1209,496,2024,936,1669,959,674,3231,7463,1899,798,753,347,323,1267,4151,836,721,64,3960,1132,350,315,424],[2970,937,6552,6866,0,4847,3239,4956,292,1294,693,1239,534,490,4101,3539,1148,586,551,229,110,521,2172,434,415,25,5179,4825,388,1991,399],[4003,1317,5158,1897,7685,0,13076,21716,783,2042,1264,2528,982,667,4908,4647,1131,920,1396,986,268,675,2277,1652,828,125,946,1241,283,243,1319],[2147,1013,3285,1400,3221,6807,0,8464,540,1646,1466,1287,675,652,3527,2623,887,798,1190,644,460,511,1228,803,501,153,832,659,215,233,817],[1718,991,2475,1289,2369,3820,3929,0,402,1108,739,1093,453,623,3537,2275,882,573,937,716,269,377,1342,1315,591,182,482,760,117,129,569],[7415,2003,5168,6761,1960,6442,4232,7381,0,51515,20287,55181,7234,15219,16398,41313,14618,9386,10478,3621,1163,5940,14080,6519,7064,251,7869,6976,437,882,2974],[5062,1687,8566,11729,2478,5081,4712,8834,24079,0,17520,98552,6359,12839,23865,65453,16325,9715,8109,4253,811,6778,21849,15297,13284,709,13293,11431,1208,1124,3570],[7723,2040,7696,6457,2515,6186,5539,10303,20522,36047,0,94481,13802,59815,15376,84863,33241,30908,21928,8150,1140,17350,40745,78843,36871,289,12577,8559,905,1126,3339],[9029,2564,4583,2312,913,2638,1581,1693,33343,43509,38356,0,4834,4225,6539,13252,5687,3127,9167,1376,744,1728,4216,2856,3096,294,2989,1771,431,382,1548],[2877,919,2841,2586,849,2107,1721,2628,4376,5646,8937,8195,0,25175,4204,17681,10458,10256,18257,4957,1186,9805,21056,23043,12901,194,4027,3121,387,544,1521],[1917,538,2077,1459,922,1024,748,971,4269,5140,18156,4492,10023,0,2735,5609,5723,6443,27604,2477,1266,1733,3827,3811,2594,262,1595,1816,458,449,837],[7010,2578,13714,5688,4604,7785,9970,25877,2484,11019,3577,7832,2303,2136,0,19564,4552,2563,2743,1585,554,2310,9198,3525,3782,203,3935,3434,1059,793,2472],[4972,1283,4950,3573,1033,1551,1020,1595,2256,4769,4473,5148,1903,1908,5579,0,4472,2117,5139,1027,583,1636,3589,1709,1250,195,3012,1648,544,506,1778],[5920,1640,4456,3351,1459,1643,1146,1661,5425,8477,15640,6923,6028,6658,5384,16972,0,10491,35226,4396,1564,5715,7317,5726,3752,567,3422,3035,833,676,2866],[2584,563,2298,1463,791,1138,864,1040,2175,3511,7818,2803,3486,6418,2352,4835,8720,0,48646,4753,1552,2442,3966,5019,3389,485,1873,1372,445,398,1365],[8754,2113,6140,5284,2349,6622,5440,9935,6537,10595,14222,15285,20187,70550,8907,66226,79842,163177,0,156922,8218,25140,65674,49157,37873,279,16367,7618,1215,883,3336],[853,380,2071,1282,873,1384,1321,2426,648,1754,2306,1824,2747,2766,2106,3388,3374,7646,31144,0,1227,1785,4073,4025,3132,48,1425,881,232,143,443],[927,256,1301,794,623,1013,1335,3417,303,762,767,1308,1101,1576,1063,2820,2218,2583,4564,1967,0,1185,2821,1528,1132,21,687,538,114,99,609],[2079,494,2168,1381,661,1056,657,949,2914,3762,7785,1651,5788,1828,2188,3643,5130,3050,16676,1517,781,0,41562,9989,5683,584,2260,1643,539,467,2911],[6837,1498,5150,3854,1553,2930,1721,2526,6829,9547,16141,3238,9708,3438,5222,7717,6385,5047,39354,2764,1768,24853,0,7688,11223,3255,6930,5645,2301,954,8773],[998,335,1405,664,278,693,460,651,1335,2979,12793,1424,5298,2425,1580,2563,3356,6703,11833,2430,450,6252,10356,0,5630,140,1276,506,138,135,264],[1175,509,1992,1293,559,1200,765,1494,1128,2853,6155,1730,3820,3114,2053,3827,3905,5496,7174,2218,552,5940,14334,8437,0,317,1769,896,262,197,596],[166,80,428,265,46,163,102,119,76,236,151,213,112,238,382,1189,494,495,242,48,8,887,6795,227,645,0,737,1517,747,43,96],[2358,716,3901,7182,2528,1269,862,1431,1028,3170,2123,3115,1456,1415,4107,9360,3267,1595,3014,778,353,1611,6249,990,952,670,0,10695,1605,2251,2979],[1094,545,1517,987,870,562,404,513,547,1522,968,867,673,585,1498,3142,1437,794,842,296,161,892,3190,535,582,333,4220,0,1465,1462,2600],[271,126,670,329,226,179,167,166,150,542,288,412,204,219,762,1978,742,436,290,80,32,362,1588,131,231,254,1311,4061,0,175,334],[636,202,1296,718,1344,345,268,414,231,877,450,555,234,233,993,1905,591,354,357,136,51,439,984,536,294,32,2872,6571,269,0,908],[1136,497,3289,2559,1343,1494,951,1573,677,3204,1601,2617,1014,742,4663,16792,2533,2101,1438,303,177,3540,13475,797,1689,89,6123,32557,1184,1612,0]],"note":"第七次全国人口普查长表（10%抽样）：现住地×五年前常住地（2015-11 → 2020-11）","src":"中国人口普查年鉴-2020 表7-7（国家统计局）"};const P=MD.prov,M=MD.M_dest_orig;
const ix=P.map(p=>PV.findIndex(v=>v.short===p||v.name.indexOf(p)===0));if(ix.some(i=>i<0)){console.warn('mig: province match',P.filter((p,i)=>ix[i]<0));return}
const cen=i=>{const pv=PV[ix[i]];const cap=cities.find(c=>c.prov===pv.name&&(c.capital||c.national)&&!c.isProv);if(cap)return[cap.x,cap.y];return provCenter[pv.name]};
const IN=P.map((_,i)=>M[i].reduce((a,b)=>a+b,0)*10),OUT=P.map((_,j)=>M.reduce((a,r)=>a+r[j],0)*10),NET=P.map((_,i)=>IN[i]-OUT[i]);
const F=[];for(let d=0;d<31;d++)for(let o=0;o<31;o++)if(o!==d&&M[d][o])F.push([o,d,M[d][o]*10]);F.sort((a,b)=>b[2]-a[2]);const TOP=F.slice(0,40);const FMAX=TOP[0][2];
const fw=v=>S.wan==='万'?(v/1e4).toFixed(v>=1e6?0:1)+S.wan:Math.round(v/1e3)+'k';
let on=/[#&]mig=1/.test(location.hash),selP=-1;
// 省份底色：净流入（青）/ 净流出（橙红）
const NMAX=Math.max(...NET.map(Math.abs));const ncol=v=>{const t=Math.min(1,Math.abs(v)/NMAX)**0.6;return v>=0?`rgba(40,180,200,${0.12+0.45*t})`:`rgba(230,110,60,${0.12+0.45*t})`};
let PP=null;const ppaths=()=>{if(PP)return PP;PP=ix.map(pi=>{const p=new Path2D();for(let k=0;k<N;k++)if(PROV[k]===pi){const[x,y]=hc(k);hexPath(p,x,y,1,1.02)}return p});return PP};
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!on||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;const s=view.s;ctx.save();ctx.transform(s,0,0,s,sx(0),sy(0));ppaths().forEach((p,i)=>{ctx.fillStyle=selP===i?'rgba(255,230,140,.35)':ncol(NET[i]);ctx.fill(p)});ctx.restore()};
// 动画叠加层
const lc=document.createElement('canvas');lc.style.cssText='position:fixed;pointer-events:none;z-index:2';cv.parentNode.insertBefore(lc,cv.nextSibling);const g=lc.getContext('2d');
const curve=(a,b)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return[mx-dy*0.18,my+dx*0.18]};
let last=0;function frame(now){requestAnimationFrame(frame);if(now-last<40)return;last=now;const r=cv.getBoundingClientRect();if(lc.width!==cv.width||lc.height!==cv.height){lc.width=cv.width;lc.height=cv.height}lc.style.left=r.left+'px';lc.style.top=r.top+'px';lc.style.width=r.width+'px';lc.style.height=r.height+'px';
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,lc.width,lc.height);if(!on||document.hidden||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;g.setTransform(lc.width/W,0,0,lc.height/H,0,0);const t=now/1000;
 const list=selP>=0?F.filter(f=>f[0]===selP||f[1]===selP).slice(0,16):TOP;const mx=list.length?list[0][2]:1;
 g.lineCap='round';for(const[o,d,v]of list){const a=cen(o),b=cen(d);if(!a||!b)continue;const A=[sx(a[0]),sy(a[1])],B=[sx(b[0]),sy(b[1])],C=curve(A,B);const w=Math.max(1.2,Math.sqrt(v/mx)*9);
  const gr=g.createLinearGradient(A[0],A[1],B[0],B[1]);gr.addColorStop(0,'rgba(255,150,80,.55)');gr.addColorStop(1,'rgba(90,220,240,.75)');g.strokeStyle=gr;g.lineWidth=w;g.beginPath();g.moveTo(A[0],A[1]);g.quadraticCurveTo(C[0],C[1],B[0],B[1]);g.stroke();
  // 箭头
  const q=0.97,ex=(1-q)*(1-q)*A[0]+2*(1-q)*q*C[0]+q*q*B[0],ey=(1-q)*(1-q)*A[1]+2*(1-q)*q*C[1]+q*q*B[1],an=Math.atan2(B[1]-ey,B[0]-ex),ah=Math.max(6,w*1.6);g.fillStyle='rgba(120,235,250,.9)';g.beginPath();g.moveTo(B[0],B[1]);g.lineTo(B[0]-ah*Math.cos(an-0.45),B[1]-ah*Math.sin(an-0.45));g.lineTo(B[0]-ah*Math.cos(an+0.45),B[1]-ah*Math.sin(an+0.45));g.closePath();g.fill();
  // 流动光点
  const n=Math.max(1,Math.round(Math.sqrt(v/mx)*5));for(let k=0;k<n;k++){const u=((t*0.25+k/n+(o*7+d*3)%10/10)%1);const x=(1-u)*(1-u)*A[0]+2*(1-u)*u*C[0]+u*u*B[0],y=(1-u)*(1-u)*A[1]+2*(1-u)*u*C[1]+u*u*B[1];g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x,y,Math.max(1.5,w*0.38),0,7);g.fill()}}
}
requestAnimationFrame(frame);
// 卡片
const card=document.createElement('div');card.style.cssText='position:fixed;right:12px;top:120px;z-index:30;width:min(300px,86vw);background:rgba(14,22,32,.95);border:1px solid #c9a04a;border-radius:10px;color:#eee;font:13px/1.55 sans-serif;padding:10px 12px;display:none;box-shadow:0 8px 30px rgba(0,0,0,.5)';document.body.appendChild(card);
const row=(l,v,c)=>`<div style="display:flex;justify-content:space-between"><span>${l}</span><b style="color:${c||'#f3d98b'}">${v}</b></div>`;
const render=()=>{if(!on){card.style.display='none';return}card.style.display='block';let h=`<div style="display:flex;justify-content:space-between;font-weight:700;color:#f3d98b;margin-bottom:6px"><span>${S.t}</span><span style="cursor:pointer" id="migX">✕</span></div>`;
 if(selP<0){const ord=P.map((_,i)=>i).sort((a,b)=>NET[b]-NET[a]);h+=`<div style="opacity:.8;margin-bottom:4px">${S.hint}</div><div style="color:#7fe0ee;margin-top:4px">${S.top}</div>`+ord.slice(0,5).map(i=>row(PV[ix[i]].short,'+'+fw(NET[i]),'#7fe0ee')).join('')+`<div style="color:#ff9c6e;margin-top:6px">${S.bot}</div>`+ord.slice(-5).reverse().map(i=>row(PV[ix[i]].short,'−'+fw(-NET[i]),'#ff9c6e')).join('')}
 else{const i=selP;h+=`<div style="font-size:16px;font-weight:700;margin-bottom:4px">${PV[ix[i]].short}</div>`+row(S.inn,fw(IN[i]))+row(S.out,fw(OUT[i]))+row(S.net,(NET[i]>=0?'+':'−')+fw(Math.abs(NET[i])),NET[i]>=0?'#7fe0ee':'#ff9c6e');
  const fr=P.map((_,o)=>[o,M[i][o]*10]).filter(x=>x[0]!==i).sort((a,b)=>b[1]-a[1]).slice(0,5),to=P.map((_,d)=>[d,M[d][i]*10]).filter(x=>x[0]!==i).sort((a,b)=>b[1]-a[1]).slice(0,5);
  h+=`<div style="color:#7fe0ee;margin-top:6px">${S.fr}</div>`+fr.map(([o,v])=>row(PV[ix[o]].short,fw(v),'#cfe')).join('')+`<div style="color:#ff9c6e;margin-top:6px">${S.to}</div>`+to.map(([d,v])=>row(PV[ix[d]].short,fw(v),'#fdc')).join('')}
 h+=`<div style="opacity:.5;font-size:11px;margin-top:6px">${S.src}</div>`;card.innerHTML=h;card.querySelector('#migX').onclick=()=>{on=false;b.classList.remove('on');render();draw()}};
// 点击选省（层打开时）
cv.addEventListener('click',e=>{if(!on)return;const r=cv.getBoundingClientRect();const k=hexAt(wx(e.clientX-r.left),wy(e.clientY-r.top));if(k<0)return;const q=PROV[k];const i=ix.indexOf(q);if(i<0)return;selP=selP===i?-1:i;render();draw()},true);
const lb=document.getElementById('lens');const b=document.createElement('button');b.textContent=S.b;b.id='migBtn';b.onclick=()=>{on=!on;selP=-1;b.classList.toggle('on',on);render();draw()};
const anchor=lb&&lb.querySelector('button[data-l="afford"]')||lb&&lb.querySelector('button[data-l="hp"]');if(anchor)anchor.after(b);else if(lb)lb.appendChild(b);
if(on){b.classList.add('on');setTimeout(()=>{render();draw()},500)}
}catch(e){console.warn('migflow',e)}})();

;(()=>{try{
if(typeof cities==='undefined'||typeof TER==='undefined')return;
if(/[#&]dn=0/.test(location.hash))return;
const S={"tzn": "", "tz": "Asia/Shanghai", "loc": "en-GB", "live": "Live day & night", "now": "Now", "off": "Off", "play": "▶ Play 24 h"};let on=true,off=0,playing=null;  // off = 预览偏移（小时）
// 世界坐标(km) → 经纬度：用最近城市局部换算
const CL=cities.filter(c=>c.lon!=null&&c.lat!=null&&c.x!=null);if(CL.length<2)return;
const CX=Float64Array.from(CL,c=>c.x),CY=Float64Array.from(CL,c=>c.y);const _so=Array.from(CX.keys()).sort((a,b)=>CX[a]-CX[b]),SX=Float64Array.from(_so,i=>CX[i]),SY=Float64Array.from(_so,i=>CY[i]);let _lb=0;const ll=(x,y)=>{let bi=_lb,bd=(CX[bi]-x)**2+(CY[bi]-y)**2;const n=SX.length;let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(SX[m]<x)lo=m+1;else hi=m}for(let i=lo;i<n;i++){const u=SX[i]-x;if(u*u>bd)break;const v=SY[i]-y,d=u*u+v*v;if(d<bd||(d===bd&&_so[i]<bi)){bd=d;bi=_so[i]}}for(let i=lo-1;i>=0;i--){const u=SX[i]-x;if(u*u>bd)break;const v=SY[i]-y,d=u*u+v*v;if(d<bd||(d===bd&&_so[i]<bi)){bd=d;bi=_so[i]}}_lb=bi;const b=CL[bi];const lat=b.lat-(y-b.y)/110.57;return[b.lon+(x-b.x)/(111.32*Math.cos(lat*Math.PI/180)),lat]};
const OWN=t=>!(t===0||t===1||t===11||t===12);
let _st=NaN,_sm=0,_se=0,_ss=0,_sc=0;const sunEl=(lon,lat,t)=>{if(t!==_st){const d=new Date(t);const n=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5;
 const g=2*Math.PI/365*(n-1+(d.getUTCHours()-12)/24);const eot=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
 const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
 _sm=d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60;_se=eot;_ss=Math.sin(dec);_sc=Math.cos(dec);_st=t}const ha=((_sm+_se+4*lon)/4-180)*Math.PI/180;const la=lat*Math.PI/180;
 return Math.asin(Math.sin(la)*_ss+Math.cos(la)*_sc*Math.cos(ha))*180/Math.PI};
// 掩膜网格（世界坐标），每次时间变化重算
const X0=M.minx-6000,Y0=M.miny-6000,X1=M.minx+COLS*HW+6000,Y1=M.miny+ROWS*VH+6000;const GW=220,GH=Math.max(40,Math.round(GW*(Y1-Y0)/(X1-X0)));
const LLG=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)LLG.push(ll(X0+(i+0.5)/GW*(X1-X0),Y0+(j+0.5)/GH*(Y1-Y0)));
const mk=document.createElement('canvas');mk.width=GW;mk.height=GH;const mx=mk.getContext('2d');const id=mx.createImageData(GW,GH);
let NIGHT=0;const nightAt=el=>Math.max(0,Math.min(1,(3-el)/15));
function mask(){const t=Date.now()+off*36e5;let s=0;for(let q=0;q<LLG.length;q++){const[lo,la]=LLG[q];const el=sunEl(lo,la,t);const n=nightAt(el);const tw=Math.max(0,1-Math.abs(el+1.5)/5.5);
  const r=Math.round(10*n+255*tw*(1-n)),g=Math.round(18*n+140*tw*(1-n)),b=Math.round(48*n+60*tw*(1-n));const a=Math.round(255*Math.min(0.66,0.62*n+0.13*tw));
  id.data[q*4]=r;id.data[q*4+1]=g;id.data[q*4+2]=b;id.data[q*4+3]=a;s+=n}mx.putImageData(id,0,0);NIGHT=s/LLG.length}
// 灯光：本国城区格（按城区等级），夜深程度按所在位置
const LT=[];for(let k=0;k<N;k++)if(URB[k]&&OWN(TER[k])){const[x,y]=hc(k);LT.push([x,y,UT[k]+(URB[k]===2?2:0),ll(x,y)])}
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,236,170,1)');r.addColorStop(0.18,'rgba(255,200,95,.85)');r.addColorStop(0.5,'rgba(255,150,40,.28)');r.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c})();
let LN=new Float32Array(LT.length);function lights(){const t=Date.now()+off*36e5;LT.forEach((l,i)=>{LN[i]=nightAt(sunEl(l[3][0],l[3][1],t))})}
function recalc(){mask();lights();chip();draw()}
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!on||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;const s=view.s;
 // 放大看细节时昼夜遮罩逐渐淡出（格子 14px 起淡、30px 全清）；手动拖了时间或 #night=1 时保留
 const zf=off!==0?1:Math.max(0,Math.min(1,1-(R*s-14)/16));if(zf<=0.01)return;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=zf;ctx.drawImage(mk,sx(X0),sy(Y0),(X1-X0)*s,(Y1-Y0)*s);
 ctx.globalCompositeOperation='lighter';const base=Math.max(5,Math.min(60,R*s*0.9));
 for(let i=0;i<LT.length;i++){const n=LN[i];if(n<0.15)continue;const[x,y,tier]=LT[i];const X=sx(x),Y=sy(y);const r=base*(0.55+tier*0.28);if(X<-r||X>W+r||Y<-r||Y>H+r)continue;ctx.globalAlpha=zf*Math.min(1,(n-0.1)*1.15)*(0.45+tier*0.1);ctx.drawImage(glow,X-r,Y-r,2*r,2*r)}
 ctx.restore()};
// 时钟条
const st=document.createElement('style');st.textContent=`#dnChip{position:fixed;left:50%;transform:translateX(-50%);bottom:64px;z-index:6;padding:5px 14px;border-radius:16px;border:1px solid rgba(212,168,76,.7);background:rgba(16,20,30,.86);color:#f3e3bb;font:600 12.5px/1.3 sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 3px 12px rgba(0,0,0,.45)}
#dnPop{position:fixed;left:50%;transform:translateX(-50%);bottom:100px;z-index:7;display:none;width:min(420px,92vw);padding:12px 14px;border-radius:12px;border:1.5px solid rgba(212,168,76,.6);background:rgba(16,20,30,.95);color:#e8eef5;font:13px sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.55)}
#dnPop.on{display:block}#dnPop input{width:100%;accent-color:#d4a84c}#dnPop .b{display:flex;gap:8px;margin-top:8px}#dnPop button{flex:1;padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#f3e3bb;cursor:pointer}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#dnChip{bottom:58px;font-size:11.5px}}`;document.head.appendChild(st);
const chipE=document.createElement('div');chipE.id='dnChip';document.body.appendChild(chipE);
const pop=document.createElement('div');pop.id='dnPop';pop.innerHTML=`<div style="display:flex;justify-content:space-between;margin-bottom:6px"><b>🌗 ${S.live}</b><span id="dnT"></span></div><input id="dnR" type="range" min="-12" max="12" step="0.25" value="0"><div class="b"><button id="dnP">${S.play}</button><button id="dnN">⟲ ${S.now}</button><button id="dnO">${S.off}</button></div>`;document.body.appendChild(pop);
const fmt=t=>{try{return new Intl.DateTimeFormat(S.loc,{timeZone:S.tz,hour:'2-digit',minute:'2-digit',weekday:'short',timeZoneName:S.tzn?undefined:'short'}).format(new Date(t))+(S.tzn?' '+S.tzn:'')}catch(e){return new Date(t).toUTCString().slice(17,22)+' UTC'}};
function chip(){const t=Date.now()+off*36e5;const ic=NIGHT>0.6?'🌙':NIGHT>0.25?'🌗':'☀️';chipE.textContent=on?`${ic} ${fmt(t)}${off?' · '+(off>0?'+':'')+off+'h':''}`:`🌗 ${S.live}`;const e=document.getElementById('dnT');if(e)e.textContent=fmt(t)}
chipE.onclick=()=>{if(!on){on=true;recalc()}pop.classList.toggle('on')};
const rg=pop.querySelector('#dnR');rg.oninput=()=>{off=+rg.value;recalc()};
pop.querySelector('#dnN').onclick=()=>{off=0;rg.value=0;stop();recalc()};
pop.querySelector('#dnO').onclick=()=>{on=false;stop();pop.classList.remove('on');chip();draw()};
const stop=()=>{if(playing){clearInterval(playing);playing=null}};
pop.querySelector('#dnP').onclick=()=>{if(playing){stop();return}off=-12;playing=setInterval(()=>{off+=0.25;if(off>12){off=12;stop()}rg.value=off;recalc()},70)};
if(/[#&]night=1/.test(location.hash)){const h=+new Intl.DateTimeFormat('en-GB',{timeZone:S.tz,hour:'numeric',hour12:false}).format(new Date());off=((22-h)%24+24)%24;if(off>12)off-=24}
setInterval(()=>{if(on&&!playing)recalc()},60000);recalc();
}catch(e){console.warn('daynight',e)}})();

;(()=>{try{
if(typeof cv==='undefined'||typeof D==='undefined'||/[#&]live=0/.test(location.hash))return;
const S={"train": true, "lbl": "Simulated traffic", "note": "Lines, airports and ports are real; vehicles are simulated at design speed ×60", "rec": true};let on=true;const TRAIN=S.train;const SPD=60;   // 倍速
const lc=document.createElement('canvas');lc.id='liveC';lc.style.cssText='position:fixed;pointer-events:none;z-index:2';cv.parentNode.insertBefore(lc,cv.nextSibling);const g=lc.getContext('2d');
// ---- 线路车辆 ----
const poly=pts=>{const c=[0];for(let i=1;i<pts.length;i++)c.push(c[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return c};
const at=(pts,cum,d)=>{let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=d)lo=m;else hi=m}const L=cum[hi]-cum[lo]||1,t=(d-cum[lo])/L;const a=pts[lo],b=pts[hi];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])]};
const V=[];(D.rail||[]).forEach((r,ri)=>{if(!r.pts||r.pts.length<2)return;const cum=poly(r.pts),L=cum[cum.length-1];if(L<15)return;const hs=r.k===1;
 const sp=(TRAIN?(hs?300:160):(hs?110:90))/3600*SPD;const gap=TRAIN?(hs?140:260):45;const n=Math.max(1,Math.round(L/gap));
 for(let i=0;i<n;i++)for(const dir of[1,-1])V.push({pts:r.pts,cum,L,sp,ph:(i+(dir>0?0:0.5)+((ri*7919)%97)/97)/n*L,dir,hs})});
// ---- 航线 ----
const AP=(D.airports||[]).filter(a=>a.k===1);const FL=[];
if(AP.length>=2){const cap=cities.find(c=>c.national);let hub=null;if(cap){let bd=1e18;AP.forEach(a=>{const d=(a.x-cap.x)**2+(a.y-cap.y)**2;if(d<bd){bd=d;hub=a}})}
 const seen=new Set();const add=(a,b)=>{const k=a.i<b.i?a.i+b.i:b.i+a.i;if(seen.has(k)||a===b)return;seen.add(k);const L=Math.hypot(a.x-b.x,a.y-b.y);if(L<120)return;FL.push({a,b,L})};
 AP.forEach(a=>{AP.filter(b=>b!==a).sort((p,q)=>((p.x-a.x)**2+(p.y-a.y)**2)-((q.x-a.x)**2+(q.y-a.y)**2)).slice(0,3).forEach(b=>add(a,b));if(hub)add(a,hub)})}
const FSP=800/3600*SPD;
// ---- 船 ----
let SH=[];const WAT=t=>t===0||t===1;
function ships(){const I=window.__INF;if(!I||SH.length)return;const ports=I.filter(o=>o.t==='port');if(!ports.length)return;
 ports.slice(0,80).forEach((p,pi)=>{let k=hexAt(p.x,p.y);if(k<0)return;if(!WAT(TER[k])){const w=nbrs(k).find(n=>WAT(TER[n]));if(w==null)return;k=w}
  // BFS 出海：找离岸 ≥10 格的水域格
  const prev=new Map([[k,-1]]),q=[k];let goal=-1;for(let h=0;h<q.length&&h<6000;h++){const u=q[h];let d=0,x=u;while(prev.get(x)>=0&&d<40){x=prev.get(x);d++}if(d>=12&&TER[u]===0){goal=u;if(((u*31+pi)%3)===0)break}for(const n of nbrs(u))if(!prev.has(n)&&WAT(TER[n])){prev.set(n,u);q.push(n)}}
  if(goal<0)return;const path=[];for(let x=goal;x>=0;x=prev.get(x))path.unshift(hc(x));path.unshift([p.x,p.y]);
  // 平滑一下
  const sm=path.map((v,i)=>i===0||i===path.length-1?v:[(path[i-1][0]+2*v[0]+path[i+1][0])/4,(path[i-1][1]+2*v[1]+path[i+1][1])/4]);const cum=poly(sm);
  for(let j=0;j<2;j++)SH.push({pts:sm,cum,L:cum[cum.length-1],sp:30/3600*SPD,ph:(pi*0.37+j*0.5)%1*cum[cum.length-1]*2})})}
window.addEventListener('inf-ready',ships);setTimeout(ships,4000);
const _ic=document.createElement('canvas').getContext('2d');const _iw=new Map();const inW=(x,y)=>{if(!window.__W)return true;const k=Math.round(x*7)+','+Math.round(y*7);let v=_iw.get(k);if(v==null){v=_ic.isPointInPath(window.__W.WATER,x,y,'evenodd');_iw.set(k,v)}return v};
let _lmn=null,_lmnSz=-1;const lmNear=()=>{const A=window.__lmAll;if(!A)return null;if(_lmnSz!==A.size){_lmn=new Set();A.forEach(k=>{_lmn.add(k);nbrs(k).forEach(n=>_lmn.add(n))});_lmnSz=A.size}return _lmn};
// 手绘鱼：离屏画布里用几十笔半透明短笔触叠出鱼身（背深腹浅、边缘自然毛糙），运行时只贴图
const fishSpr=(seed,tail,silver)=>{const c=document.createElement('canvas');c.width=128;c.height=64;const q=c.getContext('2d');let sd=seed*7919+13;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const wd=u=>u<0?0:Math.pow(Math.sin(Math.PI*Math.min(1,Math.pow(u,0.72))),0.85)*13;q.lineCap='round';
 for(let i=0;i<150;i++){const u=rr(),v=rr()*2-1,h=wd(u),x=108-u*78,y=32+v*h*0.92+Math.sin(u*3)*tail*2;const L=silver?70+rr()*18-v*-10:22+(v+1)*17+rr()*9;q.strokeStyle=silver?`hsla(${185+rr()*20},22%,${Math.min(96,L+14)}%,.34)`:`hsla(${186+rr()*16},${34+rr()*16}%,${L}%,.30)`;q.lineWidth=1.6+rr()*3.2;q.beginPath();q.moveTo(x+4+rr()*5,y);q.quadraticCurveTo(x,y+(rr()-0.5)*3,x-5-rr()*7,y+(rr()-0.5)*2);q.stroke()}
 for(let i=0;i<34;i++){const e=rr()<0.5?-1:1,k=rr();q.strokeStyle=silver?'rgba(205,224,226,.30)':`hsla(190,38%,${24+rr()*16}%,.28)`;q.lineWidth=1.4+rr()*2;q.beginPath();q.moveTo(33,32+tail*2);q.quadraticCurveTo(24,32+tail*4+e*3*k,12+rr()*5,32+tail*6+e*(4+11*k));q.stroke()}
 for(let i=0;i<9;i++){q.strokeStyle=silver?'rgba(215,230,230,.25)':'rgba(30,72,84,.24)';q.lineWidth=1.5;q.beginPath();q.moveTo(74-i*2,22);q.lineTo(64-i*2,14+rr()*4);q.stroke()}
 q.fillStyle='rgba(12,26,32,.55)';q.beginPath();q.arc(99,29.5,1.7,0,7);q.fill();return c};
// 波光：三四笔干笔触叠成的小高光，两头淡、微弯
const GLINT=[1,2,3,4].map(sd0=>{const c=document.createElement('canvas');c.width=96;c.height=28;const q=c.getContext('2d');let sd=sd0*9973;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};q.lineCap='round';
 for(let i=0;i<26;i++){const x=48+(rr()-0.5)*44,y=14+(rr()-0.5)*7+Math.abs(x-48)*0.07,l=8+rr()*22,k=1-Math.abs(x-48)/40;q.strokeStyle=`rgba(${225+rr()*30|0},250,248,${(0.10+0.22*Math.max(0,k)).toFixed(3)})`;q.lineWidth=0.8+rr()*2;q.beginPath();q.moveTo(x-l/2,y+rr()*1.5);q.quadraticCurveTo(x,y-1.6-rr()*1.5,x+l/2,y+rr()*1.5);q.stroke()}return c});
const FISH=[-1,1].map(tl=>[1,2,3].map(k=>fishSpr(k,tl,false))),FISHS=fishSpr(5,0,true);
// ---- 绘制 ----
const T0=performance.now();let last=0;
function frame(now){requestAnimationFrame(frame);if(now-last<33)return;last=now;
 const r=cv.getBoundingClientRect();if(lc.width!==cv.width||lc.height!==cv.height){lc.width=cv.width;lc.height=cv.height}lc.style.left=r.left+'px';lc.style.top=r.top+'px';lc.style.width=r.width+'px';lc.style.height=r.height+'px';
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,lc.width,lc.height);
 if(!on||document.hidden||(typeof GAME!=='undefined'&&GAME)||(typeof REC!=='undefined'&&REC&&!S.rec))return;
 g.setTransform(lc.width/W,0,0,lc.height/H,0,0);const s=view.s,t=(now-T0)/1000;const inV=(X,Y,m)=>X>-m&&X<W+m&&Y>-m&&Y<H+m;
 // 平滑海岸的浪花：两道浪沿整条海岸线向岸推进（描边宽度变化 + 擦除内圈 = 与海岸平行的浪线），断续虚线更像碎浪
 if(window.__W&&s>0.7&&!/[#&]surf=0/.test(location.hash)){const Wt=window.__W,CP=Wt.coast(wx(0),wy(0),wx(W),wy(H));g.save();g.transform(s,0,0,s,sx(0),sy(0));g.clip(Wt.WATER,'evenodd');{const ex=new Path2D();let any=false;if(sel&&!sel2&&s>=1.5&&window.__dR){window.__dR.forEach(r=>{ex.rect(wx(r[0]),wy(r[1]),r[2]/s,r[3]/s);any=true})}const A=window.__lmAll;if(A&&s>1.2)A.forEach(k=>{const[x,y]=hc(k);ex.moveTo(x+R*1.6,y);ex.arc(x,y,R*1.6,0,7);any=true});if(any){const P=new Path2D();P.rect(wx(-50),wy(-50),(W+100)/s,(H+100)/s);P.addPath(ex);g.clip(P,'evenodd')}}g.lineCap='round';g.lineJoin='round';const px=1/s;
  // 两道浪：泡沫笔触贴图描边，贴图随浪缓缓漂移 → 每一段浪的粗细、断续都不同，像颜料刷出来的
  const F1=Wt.foam(g,1,t*R*0.05,-t*R*0.03),F2=Wt.foam(g,2,-t*R*0.04,t*R*0.05);
  for(let w=0;w<2;w++){const ph=(t*0.22+w*0.5)%1;const off=(0.05+(1-ph)*0.34)*R;const a=(ph<0.25?ph/0.25:ph>0.75?(1-ph)/0.25:1);const lw=R*(0.07+0.10*ph);
   g.globalCompositeOperation='source-over';g.globalAlpha=0.34*a;g.strokeStyle=F1;g.lineWidth=2*off+lw*2.1;g.stroke(CP);g.globalAlpha=0.8*a;g.strokeStyle=F2;g.lineWidth=2*off+lw;g.stroke(CP);
   g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.strokeStyle='#000';g.lineWidth=Math.max(0,2*off-lw*0.7);g.stroke(CP)}
  g.globalCompositeOperation='source-over';g.globalAlpha=0.45+0.2*Math.sin(t*1.3);g.strokeStyle=F1;g.lineWidth=R*0.12;g.stroke(CP);g.globalAlpha=1;g.restore()}
 // 水面波光：已探索水域随机闪烁的细碎反光
 if(s>0.55&&window.__EXP&&!/[#&]glint=0/.test(location.hash)){const E=window.__EXP;const x0=wx(0),x1=wx(W),y0=wy(0),y1=wy(H);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH)),i0=Math.max(0,Math.floor((x0-M.minx)/HW)),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW));
  if((j1-j0)*(i1-i0)<9000){const hs=R*s;g.lineCap='round';for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i,tt=TER[k];if((tt!==0&&tt!==1&&tt!==11)||!E[k])continue;const[x,y]=hc(k);
   for(let q=0;q<3;q++){const h=((k*2654435761+q*97)>>>0)%10007/10007;const ph=Math.sin(t*(0.7+h*0.9)+h*40);if(ph<0.86)continue;const a=(ph-0.86)/0.14;const X=sx(x)+(((h*7.3)%1)-0.5)*hs*1.3,Y=sy(y)+(((h*13.7)%1)-0.5)*hs*1.1,L=hs*(0.12+h*0.12);
    g.globalAlpha=0.6*a;g.drawImage(GLINT[(k+q)&3],X-L*1.1,Y-L*0.32,L*2.2,L*0.64)}g.globalAlpha=1}}}
 // 海岸浪花 + 鱼群（文明7 式）：已探索水域格中与陆地相邻的边，一道道浪向岸推进、在岸边碎成白沫；近岸格有鱼群游动、偶尔跃出水面
 if(s>0.9&&window.__EXP&&!/[#&]surf=0/.test(location.hash)){const E=window.__EXP;const x0=wx(-40),x1=wx(W+40),y0=wy(-40),y1=wy(H+40);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH)),i0=Math.max(0,Math.floor((x0-M.minx)/HW)),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW));
  if((j1-j0)*(i1-i0)<5000){const hs=R*s;const LMN=lmNear();const WT=q=>q===0||q===1||q===11;g.lineCap='round';
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i,tt=TER[k];if(!WT(tt)||!E[k])continue;if(LMN&&LMN.has(k))continue;const[x,y]=hc(k);const CX=sx(x),CY=sy(y);const lake=tt===11;
    if(!window.__W)for(const n of nbrs(k)){if(n<0||WT(TER[n])||TER[n]===12)continue;const[nx,ny]=hc(n);let dx=(nx-x),dy=(ny-y);const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;const px=-dy,py=dx;
     const MX=CX+dx*hs*0.86,MY=CY+dy*hs*0.86,half=hs*0.5;const h0=((k*73856093^n*19349663)>>>0)%1000/1000;
     {const fa=0.32+0.18*Math.sin(t*1.7+h0*20);g.strokeStyle='rgba(240,252,255,'+fa.toFixed(3)+')';g.lineWidth=Math.max(1.5,Math.min(4,hs*0.05));g.setLineDash([Math.max(3,hs*0.12),Math.max(2,hs*0.05)]);g.lineDashOffset=-t*hs*0.05;g.beginPath();g.moveTo(MX-dx*hs*0.05+px*half*0.95,MY-dy*hs*0.05+py*half*0.95);g.lineTo(MX-dx*hs*0.05-px*half*0.95,MY-dy*hs*0.05-py*half*0.95);g.stroke();g.setLineDash([])}for(let w=0;w<2;w++){const ph=((t*(lake?0.22:0.32)+h0+w*0.5)%1);const off=(1-ph)*hs*(lake?0.22:0.42);const a=(ph<0.15?ph/0.15:ph>0.85?(1-ph)/0.15:1)*(lake?0.35:0.6);
      const ax=MX-dx*off,ay=MY-dy*off,bow=hs*0.07*(1-ph);g.strokeStyle='rgba(255,255,255,'+Math.min(0.95,a*1.35).toFixed(3)+')';g.lineWidth=Math.max(1.3,Math.min(3.2,hs*(0.018+0.022*ph)));g.beginPath();for(let q=0;q<=14;q++){const u=q/14*2-1;if(((u+1)*3.3+h0*5+w)%1>0.78){g.stroke();g.beginPath();continue}const bx=ax+px*half*0.95*u+dx*bow*(1-u*u)+dx*Math.sin(u*9+t*2+h0*30)*hs*0.012,by=ay+py*half*0.95*u+dy*bow*(1-u*u)+dy*Math.sin(u*9+t*2+h0*30)*hs*0.012;q?g.lineTo(bx,by):g.moveTo(bx,by)}g.stroke();
      if(ph>0.78&&!lake){const sp=(ph-0.78)/0.22;g.fillStyle='rgba(255,255,255,'+(0.55*(1-sp)).toFixed(3)+')';for(let d=0;d<5;d++){const u=((h0*9.7+d*0.211)%1)-0.5;const r2=Math.max(0.8,hs*0.03*(1-sp*0.5));g.beginPath();g.arc(MX+px*half*u*1.8-dx*hs*0.04+dx*sp*hs*0.03,MY+py*half*u*1.8-dy*hs*0.04+dy*sp*hs*0.03-sp*hs*0.06*((d%2)+0.4),r2,0,7);g.fill()}}}}
    // 鱼群（绘画感）：8–12 条小鱼成群沿一条流动的曲线游，鱼身深青带浅色腹、转身时闪一下银光；群体偶尔有一条跃出水面
    if(s>1.0&&(tt===1||tt===11)&&inW(x,y)){const hh=((k*2654435761)>>>0)%997/997;if(hh<0.33){const nF=6+Math.floor(hh*100)%4,fl=Math.max(4.5,hs*0.115),rr=hs*0.36;const sp=0.18+hh*0.2;
     const cx0=CX+(((hh*31)%1)-0.5)*hs*0.35,cy0=CY+(((hh*57)%1)-0.5)*hs*0.3;const lead=t*sp+hh*20;
     g.save();g.globalAlpha=0.9;for(let f=0;f<nF;f++){const lag=f*0.2+((f*0.37)%1)*0.12;const ang=lead-lag;const jx=Math.sin(f*12.9898)*hs*0.09,jy=Math.cos(f*78.233)*hs*0.085;
      const X=cx0+Math.cos(ang)*rr+Math.sin(ang*2.1)*rr*0.25+jx,Y=cy0+Math.sin(ang)*rr*0.5+jy;const vx=-Math.sin(ang)*rr-Math.cos(ang*2.1)*rr*0.5,vy=Math.cos(ang)*rr*0.5;const hd=Math.atan2(vy,vx);const wig=Math.sin(t*9+f*1.7)*0.3;
      const flash=Math.max(0,Math.sin(t*1.3+f*2.4+hh*9)-0.93)/0.07;
      const sp0=FISH[(f+Math.floor(t*6+f*1.7))&1][f%3];g.save();g.translate(X,Y);g.rotate(hd);const q2=fl*1.75*(0.85+((f*0.61)%1)*0.35);g.globalAlpha=0.62+0.2*((f*0.43)%1);g.drawImage(sp0,-q2/2,-q2/4,q2,q2/2);
      if(flash>0){g.globalAlpha=0.55*flash;g.drawImage(FISHS,-q2/2,-q2/4,q2,q2/2)}g.restore()}
     g.restore();
     // 跃出水面：约 11 秒一次，银色鱼身划弧 + 水花 + 两圈涟漪
     const jp=((t/11+hh*7)%1),jx=cx0+Math.cos(lead)*rr,jy=cy0+Math.sin(lead)*rr*0.5,L2=fl*1.6;
     if(jp<0.07){const u=jp/0.07,X=jx+(u-0.5)*L2*2,Y=jy-Math.sin(u*Math.PI)*L2*1.1;g.save();g.translate(X,Y);g.rotate((u-0.5)*2.4);g.drawImage(FISHS,-L2*0.85,-L2*0.42,L2*1.7,L2*0.85);g.restore();
      if(u<0.25||u>0.75){const sx2=u<0.5?jx-L2:jx+L2;g.fillStyle='rgba(255,255,255,.75)';for(let d=0;d<5;d++){const a=-Math.PI/2+(d-2)*0.45;g.beginPath();g.arc(sx2+Math.cos(a)*L2*0.3,jy+Math.sin(a)*L2*0.35,Math.max(0.8,fl*0.08),0,7);g.fill()}}}
     if(jp>=0.07&&jp<0.2){const u=(jp-0.07)/0.13,X=jx+L2;for(let r2=0;r2<2;r2++){const uu=Math.max(0,u-r2*0.3);if(uu<=0)continue;g.strokeStyle='rgba(255,255,255,'+(0.6*(1-uu)).toFixed(3)+')';g.lineWidth=1;g.beginPath();g.ellipse(X,jy,fl*(0.3+uu*1.6),fl*(0.1+uu*0.55),0,0,7);g.stroke()}}}}}}}
 // 线路车辆（线路显示时）
 const railOn=(typeof showHSR!=='undefined'&&showHSR)||(typeof lens!=='undefined'&&lens==='hsr');
 if(railOn&&s>0.18){const len=Math.max(5,Math.min(26,(TRAIN?14:6)*s+3)),wd=Math.max(2.2,Math.min(7,len*0.28));
  for(const v of V){let d=(v.ph+t*v.sp)%(2*v.L);if(v.dir<0)d=2*v.L-d;const back=d>v.L;const dd=back?2*v.L-d:d;const[x,y,a]=at(v.pts,v.cum,Math.min(v.L,Math.max(0,dd)));const X=sx(x),Y=sy(y);if(!inV(X,Y,30))continue;
   g.save();g.translate(X,Y);g.rotate(a+(back?Math.PI:0));
   if(TRAIN){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.roundRect(-len/2+1,-wd/2+1.5,len,wd,wd/2);g.fill();g.fillStyle=v.hs?'#f4f7fb':'#2f8f5a';g.beginPath();g.roundRect(-len/2,-wd/2,len,wd,[wd/2,wd*0.9,wd*0.9,wd/2]);g.fill();g.fillStyle=v.hs?'#2b6fd6':'#e8d36a';g.fillRect(-len/2+wd*0.4,-wd*0.12,len-wd*0.8,wd*0.24);g.fillStyle='#1b2a3a';g.fillRect(len/2-wd*0.75,-wd*0.32,wd*0.32,wd*0.64)}
   else{const r2=Math.max(1.4,Math.min(3.2,s*1.6));g.fillStyle=back?'rgba(255,90,70,.95)':'rgba(255,246,210,.95)';g.beginPath();g.arc(0,0,r2,0,7);g.fill()}
   g.restore()}}
 // 飞机
 if(s>0.12){const pl=Math.max(6,Math.min(13,4+s*4));g.globalAlpha=0.8;for(let i=0;i<FL.length;i++){const f=FL[i];for(const dir of[0,1]){const T=f.L/FSP*2+40;let u=((t+i*17.3+dir*T/2)%T)/(f.L/FSP);if(u>1)continue;const a=dir?f.b:f.a,b=dir?f.a:f.b;
   const nx=-(b.y-a.y)/f.L,ny=(b.x-a.x)/f.L,bow=f.L*0.08;const P=u=>[a.x+(b.x-a.x)*u+nx*bow*4*u*(1-u),a.y+(b.y-a.y)*u+ny*bow*4*u*(1-u)];
   const[x,y]=P(u);const X=sx(x),Y=sy(y);if(!inV(X,Y,40))continue;const[x2,y2]=P(Math.min(1,u+0.002));const ang=Math.atan2(sy(y2)-Y,sx(x2)-X);
   g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1.1;g.beginPath();for(let k=0;k<=12;k++){const q=P(Math.max(0,u-0.06*k/12));k?g.lineTo(sx(q[0]),sy(q[1])):g.moveTo(sx(q[0]),sy(q[1]))}g.stroke();
   g.save();g.translate(X,Y);g.rotate(ang);g.fillStyle='rgba(0,0,0,.3)';g.translate(3,5);plane(pl);g.translate(-3,-5);g.fillStyle='#fdfdfd';plane(pl);g.restore()}}g.globalAlpha=1}
 // 船
 if(s>0.3){const sl=Math.max(6,Math.min(18,5+s*5));for(const v of SH){const d=(v.ph+t*v.sp)%(2*v.L);const back=d>v.L;const[x,y,a]=at(v.pts,v.cum,back?2*v.L-d:d);const X=sx(x),Y=sy(y);if(!inV(X,Y,30))continue;
   g.save();g.translate(X,Y);g.rotate(a+(back?Math.PI:0));g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(-sl*0.5,0);g.lineTo(-sl*1.6,-sl*0.35);g.moveTo(-sl*0.5,0);g.lineTo(-sl*1.6,sl*0.35);g.stroke();
   g.fillStyle='#7a3b2a';g.beginPath();g.moveTo(sl/2,0);g.lineTo(sl*0.2,-sl*0.26);g.lineTo(-sl/2,-sl*0.26);g.lineTo(-sl/2,sl*0.26);g.lineTo(sl*0.2,sl*0.26);g.closePath();g.fill();
   g.fillStyle='#e9e2d0';g.fillRect(-sl*0.35,-sl*0.15,sl*0.4,sl*0.3);g.restore()}}}
function plane(z){g.beginPath();g.moveTo(z*0.55,0);g.lineTo(z*0.1,-z*0.08);g.lineTo(-z*0.05,-z*0.5);g.lineTo(-z*0.16,-z*0.5);g.lineTo(-z*0.08,-z*0.09);g.lineTo(-z*0.38,-z*0.08);g.lineTo(-z*0.48,-z*0.24);g.lineTo(-z*0.54,-z*0.24);g.lineTo(-z*0.48,0);g.lineTo(-z*0.54,z*0.24);g.lineTo(-z*0.48,z*0.24);g.lineTo(-z*0.38,z*0.08);g.lineTo(-z*0.08,z*0.09);g.lineTo(-z*0.16,z*0.5);g.lineTo(-z*0.05,z*0.5);g.lineTo(z*0.1,z*0.08);g.closePath();g.fill()}
window.__liveDbg=()=>({V:V.length,FL:FL.length,SH:SH.length,AP:AP.length});requestAnimationFrame(frame);
// 开关（挂在时钟条左边）
const b=document.createElement('div');b.id='liveBtn';b.textContent=(TRAIN?'🚄':'🚗')+' ×'+SPD;b.title=S.lbl+' ×'+SPD+' — '+S.note;b.style.cssText='position:fixed;bottom:64px;z-index:6;left:calc(50% - 190px);height:30px;padding:0 9px;border-radius:15px;border:1px solid rgba(212,168,76,.7);background:rgba(16,20,30,.86);color:#f3e3bb;font:600 12px/30px sans-serif;text-align:center;cursor:pointer;white-space:nowrap';
document.body.appendChild(b);b.onclick=()=>{const railOn=(typeof showHSR!=='undefined'&&showHSR)||(typeof lens!=='undefined'&&lens==='hsr');const hb=document.getElementById('hsrBtn');if(!railOn&&hb){on=true;hb.click()}else on=!on;b.style.opacity=on?1:.45;if(typeof T==='function')T((on?'':'✕ ')+S.lbl+' ×'+SPD)};
const pos=()=>{const c=document.getElementById('dnChip');if(c){const r=c.getBoundingClientRect();b.style.left=(r.left-b.offsetWidth-6)+'px';b.style.bottom=(innerHeight-r.bottom)+'px'}};setInterval(pos,1500);setTimeout(pos,300);
}catch(e){console.warn('live',e)}})();

;(()=>{try{
const LMS=[["landmarks", 0, 116.41, 39.9, 0.45], ["landmarks", 1, 121.47, 31.23, 0.45], ["landmarks", 2, 113.26, 23.13, 0.45], ["landmarks", 3, 114.06, 22.54, 0.45], ["landmarks", 4, 106.55, 29.56, 0.45], ["landmarks", 5, 104.07, 30.57, 0.45], ["landmarks", 6, 114.31, 30.59, 0.45], ["landmarks", 7, 108.94, 34.34, 0.45], ["landmarks", 8, 120.16, 30.27, 0.45], ["landmarks", 9, 118.8, 32.06, 0.45], ["landmarks", 10, 117.2, 39.08, 0.45], ["landmarks", 11, 120.59, 31.3, 0.45], ["landmarks", 12, 114.17, 22.32, 0.45], ["landmarks", 13, 121.51, 25.04, 0.45], ["landmarks", 14, 113.63, 34.75, 0.45], ["landmarks", 15, 112.94, 28.23, 0.45], ["lm_eu", 0, 2.35, 48.86, 0.8], ["lm_eu", 1, -0.12, 51.5, 0.8], ["lm_eu", 2, 13.4, 52.52, 0.8], ["lm_eu", 3, 12.49, 41.89, 0.8], ["lm_eu", 4, -3.7, 40.42, 0.8], ["lm_eu", 5, 2.17, 41.39, 0.8], ["lm_eu", 6, 4.9, 52.37, 0.8], ["lm_eu", 7, 16.37, 48.21, 0.8], ["lm_eu", 8, 14.42, 50.09, 0.8], ["lm_eu", 9, 21.01, 52.23, 0.8], ["lm_eu", 10, 23.73, 37.98, 0.8], ["lm_eu", 11, -9.14, 38.72, 0.8], ["lm_eu", 12, 19.04, 47.5, 0.8], ["lm_eu", 13, 11.58, 48.14, 0.8], ["lm_eu", 14, 9.19, 45.46, 0.8], ["lm_eu", 15, 18.07, 59.33, 0.8], ["lm_am", 0, -74.0, 40.71, 0.8], ["lm_am", 1, -77.04, 38.9, 0.8], ["lm_am", 2, -122.42, 37.77, 0.8], ["lm_am", 3, -122.33, 47.61, 0.8], ["lm_am", 4, -87.63, 41.88, 0.8], ["lm_am", 5, -118.24, 34.05, 0.8], ["lm_am", 6, -75.16, 39.95, 0.8], ["lm_am", 7, -90.2, 38.63, 0.8], ["lm_am", 8, 139.69, 35.69, 1.0], ["lm_am", 9, 135.5, 34.69, 1.0], ["lm_am", 10, 135.76, 35.01, 1.0], ["lm_am", 11, 132.46, 34.4, 1.0], ["lm_am", 12, 136.91, 35.18, 1.0], ["lm_am", 13, 126.98, 37.57, 1.0], ["lm_am", 14, 129.08, 35.18, 1.0], ["lm_am", 15, 128.73, 36.57, 1.0], ["lm_cn2", 0, 121.549792, 29.868388, 0.3], ["lm_cn2", 1, 120.355173, 36.082982, 0.3], ["lm_cn2", 3, 113.122717, 23.028762, 0.3], ["lm_cn2", 5, 117.283042, 31.86119, 0.3], ["lm_cn2", 7, 117.000923, 36.675807, 0.3], ["lm_cn2", 8, 118.589421, 24.908853, 0.3], ["lm_cn2", 11, 123.429096, 41.796767, 0.3], ["lm_cn2", 12, 126.642464, 45.756967, 0.3], ["lm_cn2", 13, 102.712251, 25.040609, 0.3], ["lm_cn2", 14, 115.892151, 28.676493, 0.3], ["lm_cn2", 15, 114.502461, 38.045474, 0.3], ["lm_cn3", 2, 112.549248, 37.857014, 0.3], ["lm_cn3", 4, 87.617733, 43.792818, 0.3], ["lm_cn3", 5, 111.670801, 40.818311, 0.3], ["lm_cn3", 7, 101.778916, 36.623178, 0.3], ["lm_cn3", 8, 106.713478, 26.578343, 0.3], ["lm_cn3", 9, 112.434468, 34.663041, 0.3], ["lm_cn3", 10, 114.341447, 34.797049, 0.3], ["lm_cn3", 11, 119.421003, 32.393159, 0.3], ["lm_cn3", 15, 116.587245, 35.415393, 0.3], ["lm_cn4", 0, 120.301663, 31.574729, 0.3], ["lm_cn4", 1, 113.746262, 23.046237, 0.3], ["lm_cn4", 2, 121.618622, 38.91459, 0.3], ["lm_cn4", 3, 91.132212, 29.660361, 0.3], ["lm_cn4", 4, 110.299121, 25.274215, 0.3], ["lm_cn4", 5, 103.823557, 36.058039, 0.3], ["lm_cn4", 6, 106.278179, 38.46637, 0.3], ["lm_cn4", 7, 103.761263, 29.582024, 0.3], ["lm_cn4", 8, 110.479921, 29.127401, 0.3], ["lm_cn4", 9, 98.510795, 39.744023, 0.3], ["lm_cn4", 10, 119.306239, 26.075302, 0.3], ["lm_cn4", 11, 118.11022, 24.490474, 0.3], ["lm_cn4", 14, 118.317325, 29.709239, 0.3], ["lm_cn4", 15, 119.586579, 39.942531, 0.3]],SZ={"lm_eu": [[188, 180], [188, 174], [188, 147], [188, 142], [188, 150], [187, 180], [188, 157], [184, 175], [183, 180], [187, 180], [188, 154], [188, 187], [188, 177], [188, 176], [188, 176], [188, 182]], "lm_am": [[133, 181], [188, 150], [188, 173], [114, 183], [128, 183], [188, 136], [183, 180], [188, 170], [134, 176], [188, 178], [188, 158], [188, 178], [188, 176], [188, 163], [188, 158], [188, 170]], "landmarks": [[188, 151], [133, 182], [129, 183], [119, 183], [171, 175], [188, 157], [188, 173], [188, 176], [188, 181], [188, 175], [188, 176], [188, 181], [187, 178], [188, 178], [188, 181], [188, 137]], "lm_cn2": [[188, 170], [188, 175], [188, 173], [188, 161], [188, 163], [188, 170], [188, 174], [188, 184], [188, 176], [188, 175], [188, 179], [188, 174], [188, 176], [188, 170], [188, 184], [188, 175]], "lm_cn3": [[188, 140], [188, 165], [188, 149], [188, 131], [188, 165], [188, 134], [188, 135], [188, 164], [188, 145], [188, 163], [188, 175], [188, 161], [188, 176], [183, 175], [188, 172], [188, 154]], "lm_cn4": [[188, 174], [188, 151], [188, 177], [188, 145], [188, 182], [188, 146], [188, 152], [188, 184], [188, 181], [188, 188], [188, 163], [188, 166], [188, 176], [188, 177], [188, 182], [188, 168]]},CELL=192;
const h=location.hash.match(/art=([01])/);if(h){try{localStorage.setItem('civ_art',h[1])}catch(e){}}
let on=true;try{on=localStorage.getItem('civ_art')!=='0'}catch(e){}
if(!on)return;
const byHex={},list=[],IM={};
LMS.forEach(([sh,i,lon,lat,rad])=>{let best=null,bd=rad;cities.forEach(c=>{if(c.hex==null||c.hex<0||c.lon==null)return;const d=Math.hypot((c.lon-lon)*Math.cos(lat*Math.PI/180),c.lat-lat);if(d<bd){bd=d;best=c}});if(best&&byHex[best.hex]==null){byHex[best.hex]=1;list.push([best,sh,i]);if(!IM[sh]){const im=new Image();im.src='/map/'+sh+'.webp?v=3';im.onload=()=>draw();IM[sh]=im}}});
window.__lmAll=new Set([...(window.__lmAll||[]),...list.map(l=>l[0].hex)]);if(!list.length)return;
const ready=sh=>IM[sh]&&IM[sh].complete&&IM[sh].naturalWidth>0;
const GH=()=>typeof GAME!=='undefined'&&GAME&&GAME.hide;
const _dc=drawCity;drawCity=function(k,x,y,hs){if(URB[k]===2&&byHex[k]&&!GH()){const e=list.find(l=>l[0].hex===k);}_dc(k,x,y,hs)};
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!GH()){const s=view.s,hs=R*s;if(hs<=9){return}const SH=Math.max(40,Math.min(hs*3.7,Math.max(115,hs*2.3)));
 list.slice().sort((a,b)=>a[0].y-b[0].y).forEach(([c,sh,i])=>{if(!ready(sh)||(window.__lmSkip&&window.__lmSkip.has(c.hex)))return;const[w,hh]=SZ[sh][i];const[x,y]=hc(c.hex),X=sx(x),Y=sy(y);if(X<-200||X>W+200||Y<-100||Y>H+300)return;const sc=Math.min(SH/186,hs*Math.max(2.6,SH/hs*0.75)/w),dw=w*sc,dh=hh*sc,by=Y+hs*0.42;
  ctx.save();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(IM[sh],(i%4)*CELL+(CELL-w)/2,Math.floor(i/4)*CELL+CELL-hh,w,hh,X-dw/2,by-dh,dw,dh);ctx.restore()})}};
}catch(e){console.warn('landmark',e)}})();

;(()=>{try{
if(/[#&]v2=0/.test(location.hash)||typeof drawCity!=='function')return;
const S=192,MS=[[188, 187], [188, 186], [188, 187], [188, 187], [188, 186], [188, 186], [188, 186], [188, 185], [188, 187], [188, 187], [188, 186], [188, 182], [182, 188], [188, 157], [188, 149], [159, 188]];const im=new Image();im.src='/map/v2city.webp?v=2';im.onload=()=>{try{for(const k in cache)delete cache[k]}catch(e){}draw()};const ok=()=>im.complete&&im.naturalWidth>0;
const spr=(i,x,y,w)=>{const[sw,sh]=MS[i];const h=w*sh/sw;ctx.drawImage(im,(i%4)*S+(S-sw)/2,Math.floor(i/4)*S+S-sh,sw,sh,x-w/2,y-h,w,h)};
const city=c=>cities.find(q=>q.short===c);const SH=city('上海')||city('Shanghai'),BJ=city('北京')||city('Beijing');
const LM=new Map();const near=(c,off)=>{if(!c||c.hex==null||c.hex<0)return;LM.set(c.hex,off[0]);if(off[1]==null)return;const [cx,cy]=hc(c.hex);const cand=nbrs(c.hex).filter(n=>URB[n]).sort((a,b)=>(hc(b)[1]-cy)+(hc(b)[0]-cx)*0.3-(hc(a)[1]-cy)-(hc(a)[0]-cx)*0.3);if(cand.length)LM.set(cand[0],off[1])};
near(SH,[12,15]);near(BJ,[14,13]);window.__lmHex=new Set(LM.keys());window.__lmAll=new Set([...(window.__lmAll||[]),...LM.keys()]);const SEC=new Set([...LM.keys()].filter(k=>k!==(SH&&SH.hex)&&k!==(BJ&&BJ.hex)));window.__lmSkip=new Set([SH&&SH.hex,BJ&&BJ.hex]);
const _dc=drawCity;drawCity=function(k,x,y,hs){if(!ok()||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return _dc.apply(this,arguments);
 const t=UT[k],ctr=URB[k]===2;let i;{const row=LM.has(k)?1:t>=3?(ctr||t>=4?0:1):t>=1?1:2;i=row*4+((k*7)%4)}
 const w=hs*(i>=12?2.7:1.95);ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';spr(i,x,y+w*0.27,w);ctx.restore()};
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!ok()||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;const s=view.s,hs=R*s;if(hs<=9)return;const tz=Math.max(0,Math.min(1,(hs-20)/40)),SZ=Math.max(46,hs*(4.0-2.15*tz));
 [...LM.entries()].filter(([k])=>hs>=20||!SEC.has(k)).map(([k,i])=>[k,i,hc(k)]).sort((a,b)=>a[2][1]-b[2][1]).forEach(([k,i,[x,y]])=>{const X=sx(x),Y=sy(y);if(X<-260||X>W+260||Y<-120||Y>H+320)return;const w=SZ*(i===12||i===15?0.95:1.0);
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';spr(i,X,Y+w*0.22,w);ctx.restore()})};
}catch(e){console.warn('artv2',e)}})();

;(()=>{try{
if(typeof drawDistricts!=='function')return;
let on=true;try{on=localStorage.getItem('civ_art')!=='0'}catch(e){}
if(!on)return;
const MAPE={"💻": [1, 0], "🌐": [1, 1], "🔬": [1, 2], "🔌": [1, 3], "🚗": [1, 4], "🚆": [1, 5], "🧵": [1, 6], "👗": [1, 7], "⛏": [1, 8], "🛢": [1, 9], "⚗": [1, 10], "💊": [1, 11], "🔥": [1, 12], "⚡": [1, 13], "🏦": [1, 14], "📈": [1, 15], "🚂": [2, 0], "⚓": [2, 1], "✈": [2, 2], "🎭": [2, 3], "🌾": [2, 4], "⚙": [2, 5], "💡": [2, 6], "🏗": [2, 7], "🛍": [2, 8], "📦": [2, 9], "🏨": [2, 10], "💼": [2, 11], "🎓": [2, 12], "🏛": [2, 13], "🧪": [2, 14], "🏯": [2, 15], "🧺": [3, 0], "🌳": [3, 1], "🩺": [3, 2], "🏘": [3, 3]},SZ={"1": [[188, 178], [188, 168], [188, 162], [188, 169], [188, 168], [188, 168], [188, 174], [188, 172], [188, 174], [188, 162], [188, 174], [188, 173], [188, 174], [188, 171], [188, 169], [188, 177]], "2": [[188, 168], [188, 169], [188, 168], [188, 168], [188, 170], [188, 169], [188, 178], [188, 168], [188, 170], [188, 168], [188, 174], [188, 178], [188, 174], [188, 168], [188, 165], [188, 172]], "3": [[188, 143], [188, 144], [188, 161], [188, 173]]},CELL=192,IM={};
[1,2,3].forEach(n=>{const im=new Image();im.src='/map/dist'+n+'.webp?v=3';im.onload=()=>draw();IM[n]=im});
const ok=n=>IM[n].complete&&IM[n].naturalWidth>0;
const key=e=>(e||'').replace(/️/g,'');
const _dd=drawDistricts;
drawDistricts=function(c){window.__dR=[];const DR=[];const ds=districts(c);if(!ds.length||c.hex<0)return;const s=view.s;const[x0,y0]=hc(c.hex);const hs=R*s;
 const kk=Math.max(1,Math.ceil(125/(HW*s)));ctx.save();ds.forEach((d,i)=>{const[dx,dy]=DDIR[i];let x=x0+dx*HW*kk,y=y0+dy*VH*kk;try{if(window.__lmHex&&window.__lmHex.has(hexAt(x,y))){x=x0+dx*HW*(kk+1);y=y0+dy*VH*(kk+1)}}catch(e){}const X=sx(x),Y=sy(y);
  ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(255,226,140,.85)';ctx.lineWidth=1.6;ctx.beginPath();hexPath(ctx,X,Y,s,1);ctx.stroke();ctx.setLineDash([]);
  const m=MAPE[key(d.e)];const b=Math.max(24,Math.min(60,hs*0.9));let ty=Y+b/2;
  if(m&&ok(m[0])){const[sw,sh]=SZ[m[0]][m[1]];const w=Math.max(40,Math.min(130,hs*1.75)),h=w*sh/sw,by=Y+w*0.36;
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(X,by-h*0.05,w*0.44,w*0.12,0,0,Math.PI*2);ctx.fill();
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const NC=m[0]===3?2:4;ctx.drawImage(IM[m[0]],(m[1]%NC)*CELL+(CELL-sw)/2,Math.floor(m[1]/NC)*CELL+CELL-sh,sw,sh,X-w/2,by-h,w,h);window.__dR.push([X-w/2,by-h,w,h]);ty=by+2}
  else{ctx.fillStyle='rgba(18,40,46,.92)';rr(X-b/2,Y-b/2-4,b,b,b*0.22);ctx.fill();ctx.strokeStyle='#e9c46a';ctx.lineWidth=1.6;rr(X-b/2,Y-b/2-4,b,b,b*0.22);ctx.stroke();
   ctx.font=`${Math.round(b*0.6)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.e,X,Y-3)}
  const t=d.n+(d.x?` ×${d.x.toFixed(1)}`:'');const fs=Math.max(11,Math.min(14,hs*0.24));ctx.font=`700 ${fs}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const tw=ctx.measureText(t).width+12;
  ctx.fillStyle='rgba(30,22,8,.92)';rr(X-tw/2,ty-1,tw,fs+6,(fs+6)/2);ctx.fill();ctx.strokeStyle='rgba(233,196,106,.7)';ctx.lineWidth=1;rr(X-tw/2,ty-1,tw,fs+6,(fs+6)/2);ctx.stroke();ctx.fillStyle='#ffe7a3';ctx.fillText(t,X,ty+fs/2+2);DR.push([X-Math.max(tw,hs*1.75)/2,Y-hs*1.2,X+Math.max(tw,hs*1.75)/2,ty+fs+6])});ctx.restore();
 // 区块画在旗帜之后会压住邻市旗帜 → 有重叠就把旗帜重画到最上层（#dflag=0 关）
 if(!/dflag=0/.test(location.hash)&&typeof flagRects!=='undefined'&&typeof drawFlags==='function'&&flagRects.some(r=>r[4]!==c&&DR.some(q=>!(q[2]<r[0]||q[0]>r[2]||q[3]<r[1]||q[1]>r[3]+34)))){try{ctx.save();drawFlags();ctx.restore()}catch(e){}}};
}catch(e){console.warn('distart',e)}})();

;(()=>{try{
const S={"rep": "County report", "gdp": "GDP", "pop": "Population", "pc": "GDP per capita", "area": "Area", "dens": "Density", "km": "km²", "per": "/km²", "rkN": "#{n} of all counties by GDP", "rkP": "#{n} in {p}", "rkC": "#{n} of {m} in {c}", "share": "{v}% of {c} GDP", "b100": "Top-100 county #{n}", "bQ": "¥100bn county", "bQd": "¥100bn district", "est": "≈ estimated from last year share", "loc": "Locate", "board": "County ranks", "tabs": ["Top counties", "Top districts", "Per capita", "Population"], "btitle": "County leaderboards", "bnote": "Counties = counties, county-level cities, banners; districts = urban districts. GDP from local statistical bulletins (≈ = estimate).", "yi": "", "wy": "", "wan": "", "yuan": "", "nod": "No GDP data", "close": "Close", "lens": "County colours", "gdpd": "GDP density"},EN=true,KIND="1011110110111100000011111110110000101110111111110000000000000000001100000000011110111111010010000001111111011100000000000000000000000000000000000000000000000000000000000000000000000000000000000100000100100100100100100011111111111100011111100000000000000001010000111100000011111010011011000000000000000101111111111111111001000111000001101000000000000101111101100000000010111011000000110010000000100010001000000000011000000010000000200020111100000000000000021000000000100000000000000000001000001000000110001001010000100100110010000001111111111111200000101100000000100100010111111102000101000000000000011100000000111100000000011100010011000000001111111111001111111100110001011111111111011010001001100001010100000000000000000000000000000002000000000000000000011001110101111111111000000000000000000000000001001000000000001010001111000000000000000111011011111110000000000000100011110000000000011101010010200001001000010111110100100101000100010100001111111111111110000001111000011110111001000000101101000000000000000100010000000000000001011000000011110000000000000000000010001101101111111000000010010000000000000000110110001010000000200000001001000010010000100010100110000000010111000010001000011000101111111011111111111011111100011010101011110111110000000011101011000000111111100000000000000000000000000000000000101110011111101001110101010011000000010010010101111111100101011111010111000010000000010101010100110000111111010101010000000110110000000000000000102000010101011010101001000000011000011120000000000000000000000000000000000011011011111111111110000111100110001101011111111110110110000000000000000000000000000200010010000000101011011010000000000000100000111000001000000101001001001000000000000000101111111111101111110000000010000110010001000000000000111101011011110110011111111010110000101101111111000001011111100000101000001010110000000111111100101110111111111001110101011110000000000001100011011000010011000000000000000000011100000011000001110111111000001101010010101000001000011111111001001010100000001111011111011110101000010000000000010110000000100000000000000110000011101000001010000000000100111111111111011100111000000000000001000000000000001101110100002000111111100001111001011111100000000000000000101011000000000000000000000000100000111000010000100000110001000100001010100010101001110010001010101111111110000000010110110001101001000101010001100000000000000000000000001110011111001100000000000000000000000000011011000101111111000000011001000011011000000000001111111111111110111110101000110101011100000000000100000000001111000011010000000000000000000000100000000110100100010100100110000000000000101111110000000011001101000000110111000010000000000000020000001111001000000011111111111111010000000000000000000000100000000000000000000000000000000020000000000000000000100112101111101111111111111111111011111010110000000000000000000000000000100000020000001111110010101100000000000000000000",RATE=7.1875;
const fG=v=>EN?(v*1e8/RATE/1e9>=1?'$'+(v*1e8/RATE/1e9).toFixed(1)+'B':'$'+Math.round(v*1e8/RATE/1e6)+'M'):(v>=10000?(v/10000).toFixed(2)+S.wy:Math.round(v).toLocaleString()+S.yi);
const fP=v=>EN?(v>=100?(v/100).toFixed(2)+'M':Math.round(v*10)+'K'):(v>=1?v.toFixed(1)+S.wan:Math.round(v*10000).toLocaleString());
const isD=o=>/区$/.test(o.n)||/District$/i.test(o.n);
const st=document.createElement('style');st.textContent=`
#ctyCard{position:fixed;left:14px;bottom:64px;width:330px;max-width:calc(100vw - 28px);z-index:8;background:linear-gradient(180deg,#1b2430,#121820);border:1px solid #b8913f;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.55);color:#e9e2cf;font-size:13px;display:none;overflow:hidden}
#ctyCard .hd{display:flex;align-items:center;gap:10px;padding:12px 14px 10px;border-bottom:1px solid rgba(232,196,106,.25)}
#ctyCard .md{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:20px;background:radial-gradient(circle at 35% 30%,#5b4a2a,#241c10);border:2px solid #e3b85a;box-shadow:inset 0 0 0 2px rgba(0,0,0,.4)}
#ctyCard .k{font-size:10.5px;letter-spacing:.28em;color:#c9a86a;text-transform:uppercase}
#ctyCard .t{font-family:"Noto Serif SC","Songti SC",Georgia,serif;font-size:22px;line-height:1.15;color:#f6e7c1}
#ctyCard .sub{font-size:11.5px;opacity:.7}
#ctyCard .x{margin-left:auto;align-self:flex-start;width:28px;height:28px;border-radius:50%;border:1px solid rgba(232,196,106,.5);background:transparent;color:#e9e2cf;cursor:pointer}
#ctyCard .bd{padding:10px 14px 12px}
#ctyCard .big{font-family:Georgia,"Noto Serif SC",serif;font-size:30px;color:#ffd86b;line-height:1}
#ctyCard .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-top:10px}
#ctyCard .grid b{display:block;font-size:15px;color:#f3e3bb}#ctyCard .grid span{font-size:11px;opacity:.65}
#ctyCard .rk{margin-top:10px;display:flex;flex-direction:column;gap:5px}
#ctyCard .rk div{display:flex;align-items:center;gap:8px}#ctyCard .rk i{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.08);position:relative;overflow:hidden}#ctyCard .rk i em{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#b8862f,#f3cf6a);border-radius:3px}
#ctyCard .bg{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#ctyCard .bg span{font-size:11px;padding:3px 8px;border-radius:10px;border:1px solid #c9a24f;color:#ffe3a0;background:rgba(201,162,79,.12)}
#ctyCard .ac{display:flex;gap:8px;margin-top:12px}#ctyCard .ac button{flex:1;padding:7px;border-radius:9px;border:1px solid rgba(232,196,106,.55);background:rgba(232,196,106,.1);color:#f3e3bb;cursor:pointer;font-size:12.5px}
#ctyBoard{position:fixed;inset:0;z-index:30;background:rgba(5,8,12,.6);display:none;align-items:center;justify-content:center}
#ctyBoard .w{width:min(560px,94vw);max-height:86vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#1b2430,#121820);border:1px solid #b8913f;border-radius:16px;color:#e9e2cf;overflow:hidden}
#ctyBoard .h{padding:14px 16px;border-bottom:1px solid rgba(232,196,106,.25);display:flex;align-items:center}#ctyBoard .h div{font-family:"Noto Serif SC",Georgia,serif;font-size:22px;color:#f6e7c1;letter-spacing:.06em}
#ctyBoard .h button{margin-left:auto;width:30px;height:30px;border-radius:50%;border:1px solid rgba(232,196,106,.5);background:transparent;color:#e9e2cf;cursor:pointer}
#ctyBoard .tb{display:flex;gap:0;margin:10px 16px 6px;border:1px solid rgba(232,196,106,.5);border-radius:9px;overflow:hidden}#ctyBoard .tb button{flex:1;padding:7px 4px;background:transparent;border:0;color:#e9e2cf;cursor:pointer;font-size:12.5px;letter-spacing:.08em}#ctyBoard .tb button.on{background:linear-gradient(180deg,#6b5524,#4a3a18);color:#ffe7a8}
#ctyBoard .ls{overflow:auto;padding:4px 16px 10px}#ctyBoard .r{display:grid;grid-template-columns:34px 1fr auto;gap:2px 10px;align-items:center;padding:7px 8px;margin:5px 0;border:1px solid rgba(232,196,106,.22);border-radius:10px;cursor:pointer;background:rgba(255,255,255,.02)}
#ctyBoard .r:hover{border-color:#e3b85a}#ctyBoard .r .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:#e9d29a;color:#2a1f0c}#ctyBoard .r .nm{font-family:"Noto Serif SC",Georgia,serif;font-size:15px}#ctyBoard .r .nm small{font-family:sans-serif;font-size:11px;opacity:.6;margin-left:6px}
#ctyBoard .r .v{font-weight:700;color:#ffd86b}#ctyBoard .r i{grid-column:2/4;height:4px;border-radius:2px;background:rgba(255,255,255,.07);position:relative;overflow:hidden}#ctyBoard .r i em{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#b8862f,#f3cf6a)}
#ctyBoard .nt{font-size:11px;opacity:.6;padding:0 16px 12px}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#ctyCard{left:8px;right:8px;width:auto;bottom:58px}}`;document.head.appendChild(st);
const card=document.createElement('div');card.id='ctyCard';document.body.appendChild(card);
const bd=document.createElement('div');bd.id='ctyBoard';bd.innerHTML=`<div class="w"><div class="h"><div>${S.btitle}</div><button>✕</button></div><div class="tb">${S.tabs.map((t,i)=>`<button data-i="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div><div class="ls"></div><div class="nt">${S.bnote}</div></div>`;document.body.appendChild(bd);
bd.querySelector('.h button').onclick=()=>bd.style.display='none';bd.onclick=e=>{if(e.target===bd)bd.style.display='none'};
let SELC=null,RK=null;
const areaOf=o=>{let a=0;o.r.forEach(r=>{let s=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];s+=p[0]*q[1]-q[0]*p[1]}a+=Math.abs(s)/2});return a};
const prep=()=>{if(RK||!CTY)return;CTY.forEach(o=>{o._a=areaOf(o);const c=cities[o.c];o._pv=c?c.prov:'';o._cs=c?c.short:'';const ix=CTY.indexOf(o);o._d=KIND[ix]==='1';o._pf=KIND[ix]==='2';o._pc=o.g&&o.p?o.g*1e4/o.p:null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;o.r.forEach(r=>r.forEach(([x,y])=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}));o._bb=[x0,y0,x1,y1]});
 const wg=CTY.filter(o=>o.g).sort((a,b)=>b.g-a.g);wg.forEach((o,i)=>o._rn=i+1);
 const cn=wg.filter(o=>!o._d&&!o._pf);cn.forEach((o,i)=>o._rc=i+1);const ds=wg.filter(o=>o._d);ds.forEach((o,i)=>o._rd=i+1);
 const byP={},byC={};wg.forEach(o=>{(byP[o._pv]=byP[o._pv]||[]).push(o);(byC[o.c]=byC[o.c]||[]).push(o)});Object.values(byP).forEach(a=>a.forEach((o,i)=>o._rp=i+1));Object.values(byC).forEach(a=>a.forEach((o,i)=>{o._rcc=i+1;o._ncc=a.length}));
 RK={wg,cn,ds,pc:wg.filter(o=>o._pc&&o.p>=20&&!o._pf).sort((a,b)=>b._pc-a._pc),pop:CTY.filter(o=>o.p).sort((a,b)=>b.p-a.p),n:wg.length}};
const inPoly=(x,y,r)=>{let ins=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[xi,yi]=r[i],[xj,yj]=r[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins}return ins};
const findAt=(x,y)=>{if(!CTY)return null;prep();for(const o of CTY){const b=o._bb;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(o.r.some(r=>inPoly(x,y,r)))return o}return null};
const show=o=>{prep();SELC=o;const c=cities[o.c];const big=o.g?fG(o.g):S.nod;const bdg=[];if(o._rc&&o._rc<=100)bdg.push('🏆 '+S.b100.replace('{n}',o._rc));if(o.g>=1000)bdg.push('💰 '+(o._d?S.bQd:S.bQ));
 const rows=[];if(o._rn)rows.push([S.rkN.replace('{n}',o._rn),1-(o._rn-1)/RK.n]);if(o._rp)rows.push([S.rkP.replace('{p}',o._pv).replace('{n}',o._rp),1-(o._rp-1)/Math.max(1,RK.wg.filter(x=>x._pv===o._pv).length)]);if(o._rcc)rows.push([S.rkC.replace('{c}',o._cs).replace('{n}',o._rcc).replace('{m}',o._ncc),1-(o._rcc-1)/Math.max(1,o._ncc)]);
 const sh=o.g&&c&&c.gdp?S.share.replace('{c}',o._cs).replace('{v}',(o.g/(EN?c.gdp*RATE:c.gdp)*100).toFixed(1)):'';
 card.innerHTML=`<div class="hd"><div class="md">${o._d?'🏙':'🌾'}</div><div><div class="k">${S.rep}</div><div class="t">${o.n}</div><div class="sub">${o._cs} · ${o._pv}</div></div><button class="x" title="${S.close}">✕</button></div>
 <div class="bd"><div class="big">${o.e&&o.g?'≈':''}${big}</div>${sh?`<div class="sub" style="margin-top:4px">${sh}</div>`:''}
 <div class="grid"><div><span>${S.pop}</span><b>${o.p?fP(o.p):'—'}</b></div><div><span>${S.pc}</span><b>${o._pc?(EN?'$'+Math.round(o._pc/RATE).toLocaleString():Math.round(o._pc).toLocaleString()+S.yuan):'—'}</b></div>
 <div><span>${S.area}</span><b>${Math.round(o._a).toLocaleString()} ${S.km}</b></div><div><span>${S.dens}</span><b>${o.p?Math.round(o.p*1e4/o._a).toLocaleString()+' '+S.per:'—'}</b></div></div>
 ${rows.length?`<div class="rk">${rows.map(([t,f])=>`<div><span style="min-width:150px">${t}</span><i><em style="width:${Math.max(4,f*100)}%"></em></i></div>`).join('')}</div>`:''}
 ${bdg.length?`<div class="bg">${bdg.map(b=>`<span>${b}</span>`).join('')}</div>`:''}
 ${o.e?`<div class="sub" style="margin-top:8px">${S.est}</div>`:''}
 <div class="ac"><button data-a="loc">📍 ${S.loc}</button><button data-a="bd">🏆 ${S.board}</button></div></div>`;
 card.style.display='block';card.querySelector('.x').onclick=()=>{card.style.display='none';SELC=null;draw()};
 card.querySelector('[data-a=loc]').onclick=()=>fly({__box:1,x:o.l[0]+(W<=1000&&H<=480?W*0.22/3:0),y:o.l[1]+((W<=900||W<=1000&&(H<=480||H>=W))&&H>480?H*0.22/3:0)},3.2);card.querySelector('[data-a=bd]').onclick=()=>openBoard(o._d?1:0);draw()};
const openBoard=t=>{if(!CTY){loadCounties();setTimeout(()=>openBoard(t),600);return}prep();bd.style.display='flex';const tb=[...bd.querySelectorAll('.tb button')];const render=i=>{tb.forEach((b,j)=>b.classList.toggle('on',j===i));
  const L=[RK.cn,RK.ds,RK.pc,RK.pop][i].slice(0,100);const val=o=>i===2?o._pc:i===3?o.p:o.g;const mx=val(L[0])||1;
  bd.querySelector('.ls').innerHTML=L.map((o,k)=>`<div class="r" data-k="${CTY.indexOf(o)}"><span class="n">${k+1}</span><span class="nm">${o.n}<small>${o._cs} · ${o._pv}</small></span><span class="v">${i===2?(EN?'$'+Math.round(o._pc/RATE).toLocaleString():(o._pc/1e4).toFixed(1)+S.wan+S.yuan):i===3?fP(o.p):(o.e?'≈':'')+fG(o.g)}</span><i><em style="width:${val(o)/mx*100}%"></em></i></div>`).join('');
  bd.querySelectorAll('.r').forEach(e=>e.onclick=()=>{const o=CTY[+e.dataset.k];bd.style.display='none';fly({__box:1,x:o.l[0]+(W<=1000&&H<=480?W*0.22/3:0),y:o.l[1]+((W<=900||W<=1000&&(H<=480||H>=W))&&H>480?H*0.22/3:0)},3.2);setTimeout(()=>show(o),300)})};
 tb.forEach((b,i)=>b.onclick=()=>render(i));render(t||0)};
window.__ctyBoard=openBoard;
// 点击：放大到区县层时，点到区县就出报告卡（城市面板照常打开）
const _cl=click;click=function(e){_cl(e);if(GAME||view.s<=1.25)return;if(!CTY){loadCounties();return}const o=findAt(wx(e.clientX-OX),wy(e.clientY-OY));if(o)show(o);else{card.style.display='none';SELC=null}};
// 搜索：没有匹配城市时按区县名查
const sb=document.getElementById('search');if(sb)sb.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const q=sb.value.trim();if(!q)return;const hitC=cities.some(c=>c.short===q||c.name===q||(c.short||'').startsWith(q));if(hitC)return;
  const go=()=>{const o=CTY.find(o=>o.n===q)||CTY.find(o=>o.n.replace(/(自治县|县|市|区|旗)$/,'')===q)||CTY.find(o=>o.n.startsWith(q));if(o){prep();fly({__box:1,x:o.l[0]+(W<=1000&&H<=480?W*0.22/3:0),y:o.l[1]+((W<=900||W<=1000&&(H<=480||H>=W))&&H>480?H*0.22/3:0)},3.2);setTimeout(()=>show(o),350)}};
  e.stopImmediatePropagation();e.preventDefault();if(CTY)go();else{loadCounties();const t=setInterval(()=>{if(CTY){clearInterval(t);go()}},200)}},true);
// 选中区县描金边
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(SELC&&view.s>1.25){ctx.save();ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=6;ctx.beginPath();SELC.r.forEach(r=>{ctx.moveTo(sx(r[0][0]),sy(r[0][1]));for(let i=1;i<r.length;i++)ctx.lineTo(sx(r[i][0]),sy(r[i][1]));ctx.closePath()});ctx.stroke();ctx.strokeStyle='#ffd86b';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()}};
// 放大后数据图层按区县着色（GDP 图层 = GDP 密度，人均 GDP 图层 = 区县人均，人口密度图层 = 区县人口密度）
const RAMP=['#3b2f4a','#5a3d5c','#8a4a58','#b9634a','#dc8a3c','#f0b93f','#fae27a'];
window.__cfill=L=>{if(!CTY||view.s<=1.25||!['gdp','pc','density'].includes(L))return;prep();const val=o=>L==='gdp'?(o.g?o.g/o._a:null):L==='pc'?o._pc:(o.p?o.p*1e4/o._a:null);
 if(!window.__cq||window.__cqL!==L){const vs=CTY.map(val).filter(v=>v>0).sort((a,b)=>a-b);window.__cq=[.15,.3,.45,.6,.75,.9].map(f=>vs[Math.floor(vs.length*f)]);window.__cqL=L}
 const q=window.__cq;const x0=wx(-50),x1=wx(W+50),y0=wy(-50),y1=wy(H+50);ctx.save();ctx.globalAlpha=0.5;
 CTY.forEach(o=>{const b=o._bb;if(b[2]<x0||b[0]>x1||b[3]<y0||b[1]>y1)return;const v=val(o);if(!(v>0))return;let k=0;while(k<q.length&&v>q[k])k++;ctx.fillStyle=RAMP[k];ctx.beginPath();o.r.forEach(r=>{ctx.moveTo(sx(r[0][0]),sy(r[0][1]));for(let i=1;i<r.length;i++)ctx.lineTo(sx(r[i][0]),sy(r[i][1]));ctx.closePath()});ctx.fill()});ctx.restore()};
// 排行榜面板加一个县域榜入口
const addBtn=()=>{const host=document.querySelector('#board .lvs');if(!host||document.getElementById('ctyBtn'))return;const b=document.createElement('button');b.id='ctyBtn';b.textContent='🏞 '+S.board;b.style.cssText='margin:6px 10px 2px;width:calc(100% - 20px);padding:6px;border-radius:8px;border:1px solid rgba(232,196,106,.55);background:rgba(232,196,106,.1);color:#f3e3bb;cursor:pointer;font-size:12.5px';b.onclick=()=>openBoard(0);host.parentElement.insertBefore(b,host.nextSibling)};addBtn();setTimeout(addBtn,800);
if(/#cty=1/.test(location.hash))setTimeout(()=>openBoard(0),900);
}catch(e){console.warn('cnty',e)}})();

;(()=>{try{
const st=document.createElement('style');st.textContent="\n:root{--gold:#d4a84c;--gold2:#f6dc9a;--panel:linear-gradient(180deg,rgba(27,36,48,.97),rgba(15,21,29,.97));--line:rgba(212,168,76,.42);--txt:#ece4cf;--dim:#a39f94}\n.serif,#top .logo,#panel h2,#board .hd,#btitle{font-family:\"Noto Serif SC\",\"Songti SC\",\"Source Han Serif SC\",Georgia,\"Times New Roman\",serif}\n#top{height:52px;background:linear-gradient(180deg,#1a2432,#101822);border-bottom:1px solid rgba(212,168,76,.55);box-shadow:0 2px 14px rgba(0,0,0,.45)}\n#top .logo{display:flex;align-items:center;gap:9px;font-size:19px;letter-spacing:.12em;color:#f6e3b0}\n#top .logo::before{content:\"\u2726\";width:30px;height:30px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:15px;color:#fff3c6;background:radial-gradient(circle at 35% 30%,#4a5b8c,#1d2647);border:2px solid #e3b85a;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 0 10px rgba(227,184,90,.35)}\n#top .stat{padding:4px 10px 4px 5px;border-radius:16px;border:1px solid rgba(212,168,76,.18);background:rgba(255,255,255,.025)}\n#top .stat b{font-family:Georgia,\"Noto Serif SC\",serif;font-size:15px;color:#f6dc9a;font-weight:700}\n#top .stat .ico{width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;font-size:11px;color:#1a1408;box-shadow:inset 0 0 0 2px rgba(0,0,0,.25),0 0 0 1px rgba(255,255,255,.15)}\n#search{border-radius:18px!important;border:1px solid rgba(212,168,76,.45)!important;background:rgba(8,12,18,.6)!important}\n#shareBtn,#gameBtn{border-radius:18px!important;border:1px solid rgba(212,168,76,.7)!important;letter-spacing:.04em}\n/* \u5e95\u90e8\u56fe\u5c42\u680f\uff1a\u52cb\u7ae0 + \u6587\u5b57 */\n#lens{gap:4px;padding:6px 8px;border-radius:16px;border:1px solid rgba(212,168,76,.5);background:linear-gradient(180deg,rgba(27,36,48,.96),rgba(14,20,28,.96));box-shadow:0 8px 24px rgba(0,0,0,.5)}\n#lens button{display:flex;align-items:center;gap:7px;padding:4px 11px 4px 4px;border-radius:22px;font-size:12.5px;letter-spacing:.03em}\n#lens button .md{width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:14px;background:radial-gradient(circle at 35% 30%,#4c4130,#1d1810);border:1.5px solid rgba(212,168,76,.55);box-shadow:inset 0 0 0 2px rgba(0,0,0,.35)}\n#lens button.on{background:linear-gradient(180deg,rgba(120,92,34,.55),rgba(70,52,18,.55));border-color:#e3b85a;color:#ffe7a8;box-shadow:0 0 12px rgba(227,184,90,.25)}\n#lens button.on .md{border-color:#ffd86b;background:radial-gradient(circle at 35% 30%,#8a6a2a,#3a2a0e);box-shadow:0 0 8px rgba(255,216,107,.55)}\n/* \u5de6\u4fa7\u6392\u884c\u699c */\n#board{border-radius:14px;border:1px solid rgba(212,168,76,.5);background:linear-gradient(180deg,rgba(27,36,48,.96),rgba(14,20,28,.96));box-shadow:0 8px 24px rgba(0,0,0,.45)}\n#board .hd{font-size:16px;letter-spacing:.14em;color:#f6e3b0;border-bottom:1px solid rgba(212,168,76,.25)}\n#board .lvs,#board .tabs{margin-top:8px}\n#board .lvs button,#board .tabs button,.ctabs button{border-color:rgba(212,168,76,.45)!important;letter-spacing:.06em}\n#board .tabs{flex-wrap:wrap}#board .tabs button{flex:1 1 auto!important;white-space:nowrap;padding:4px 6px!important;letter-spacing:0!important}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1680px),(min-width:1001px) and (max-width:1680px){#top .stat.hm,#top .stat:nth-child(2){display:none!important}}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1140px),(min-width:1001px) and (max-width:1140px){#top .stat{display:none!important}}\n@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#top .logo{min-width:0;flex:1 1 auto;font-size:15px!important;letter-spacing:.02em!important}#top .logo .lt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}#shareBtn .lbl,#gameBtn .lbl,#ctySw .lbl,#globeSw .lbl,#fpBtn .lbl,#pnBtn .lbl{display:none}#ctySw,#globeSw,#fpBtn,#pnBtn{min-width:34px;justify-content:center;padding-left:8px!important;padding-right:8px!important}#shareBtn,#gameBtn{flex:none;padding-left:9px!important;padding-right:9px!important}}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1440px),(min-width:1001px) and (max-width:1440px){#top{gap:8px!important}#top .logo{font-size:17px!important;letter-spacing:.05em!important}#top .stat{font-size:12px!important;padding:3px 8px 3px 4px!important}#top .stat b{font-size:14px!important}#search{min-width:120px!important;flex:0 1 200px!important;width:auto!important}#langSw a{padding-left:7px!important;padding-right:7px!important}}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1440px),(min-width:1001px) and (max-width:1440px){#top .stat:nth-child(2),#top .stat:nth-child(3){display:none!important}}\n#board .lvs button.on,#board .tabs button.on,.ctabs button.on{background:linear-gradient(180deg,#6b5524,#46361a)!important;color:#ffe7a8!important;border-color:#e3b85a!important}\n#board li{margin:3px 0;border:1px solid transparent}\n#board li:hover{border-color:rgba(212,168,76,.35);background:rgba(212,168,76,.07)}\n#board li .n{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;color:#2a1f0c;background:#e9d29a;flex:none}\n#board li:nth-child(n+4) .n{background:rgba(233,210,154,.16);color:#e9d29a}\n#board li .v{font-family:Georgia,\"Noto Serif SC\",serif;color:#ffd86b;font-weight:700}\n/* \u53f3\u4fa7\u6d6e\u52a8\u6309\u94ae\u7edf\u4e00\u6210\u91d1\u8fb9\u80f6\u56ca */\n#rankBtn,#ctySw,#globeSw,#fpBtn,#pnBtn{border-radius:20px!important;border:1.5px solid rgba(212,168,76,.75)!important;background:linear-gradient(180deg,rgba(30,40,54,.96),rgba(16,22,30,.96))!important;color:#f3e3bb!important;box-shadow:0 4px 14px rgba(0,0,0,.45)!important;letter-spacing:.04em}\n#zoom button{border-radius:50%!important;border:2px solid #d4a84c!important;background:radial-gradient(circle at 35% 30%,#2c3a4e,#121a24)!important;color:#f6dc9a!important;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.45)}\n/* \u57ce\u5e02\u9762\u677f\uff1a\u62a5\u544a\u5f0f\u6807\u9898 */\n#panel{border-left:1px solid rgba(212,168,76,.55)!important;background:linear-gradient(180deg,rgba(27,36,48,.98),rgba(14,20,28,.98))!important}\n#panel .hd{padding:16px 18px 12px;border-bottom:1px solid rgba(212,168,76,.3)}\n#panel .kind{font-size:11px;letter-spacing:.32em;color:#c9a86a;text-transform:uppercase}\n#panel h2{font-size:30px;letter-spacing:.04em;color:#f6e3b0;margin:6px 0 4px}\n#panel .x{width:32px;height:32px;border-radius:50%!important;border:1.5px solid rgba(212,168,76,.6)!important;font-size:16px!important;top:14px!important;right:14px!important}\n#panel .yields{gap:8px}\n#panel .y{border:1px solid rgba(212,168,76,.25);background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.01));border-radius:10px}\n#panel .y .v{font-family:Georgia,\"Noto Serif SC\",serif;font-size:16px;white-space:nowrap;letter-spacing:-.01em}\n#panel .sec h4{display:flex;align-items:center;gap:10px;font-family:\"Noto Serif SC\",Georgia,serif;font-size:13px;letter-spacing:.26em;color:#d9b66a;text-transform:uppercase}\n#panel .sec h4::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,rgba(212,168,76,.5),transparent)}\n#panel .tb .b{height:5px;border-radius:3px}\n#panel .tb .b div{background:linear-gradient(90deg,#b8862f,#f3cf6a)}\n#panel .cmpb{border-radius:16px}\n#legend{border-radius:14px!important;border:1px solid rgba(212,168,76,.45)!important;background:linear-gradient(180deg,rgba(27,36,48,.94),rgba(14,20,28,.94))!important}\n";document.head.appendChild(st);
// 图层按钮：把开头的 emoji 包成勋章
const wrap=()=>{document.querySelectorAll('#lens button').forEach(b=>{if(b.querySelector('.md'))return;const t=b.textContent.trim();const m=t.match(/^(\p{Extended_Pictographic}️?|\S)\s*(.*)$/u);if(!m)return;b.innerHTML=`<span class="md">${m[1]}</span><span>${m[2]}</span>`})};
wrap();setTimeout(wrap,1200);const L=document.getElementById('lens');if(L)new MutationObserver(()=>{if([...L.querySelectorAll('button')].some(b=>!b.querySelector('.md')))wrap()}).observe(L,{childList:true,subtree:true,characterData:true});
// 手机顶栏：分享/小游戏按钮只留图标，标题过长时省略号（避免挤出屏幕）
const tb=()=>{for(const id of ['shareBtn','gameBtn']){const b=document.getElementById(id);if(!b||b.querySelector('.lbl'))continue;const t=b.textContent.trim();const m=t.match(/^(\p{Extended_Pictographic}️?)\s*(.+)$/u);if(m){b.innerHTML=`${m[1]}<span class="lbl"> ${m[2]}</span>`;if(!b.title)b.title=m[2]}}
 const lg=document.querySelector('#top .logo');if(lg&&!lg.querySelector('.lt')){const tn=[...lg.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(tn){const sp=document.createElement('span');sp.className='lt';sp.textContent=tn.textContent.trim();lg.replaceChild(sp,tn)}}};
tb();setTimeout(tb,1500);
// 手机右侧浮动按钮（中国版/地球仪/足迹/更新公告）只留图标
const fb=()=>{for(const id of ['ctySw','globeSw','fpBtn','pnBtn']){const b=document.getElementById(id);if(!b||b.querySelector('.lbl')||b.children.length)continue;const t=b.textContent.trim();const m=t.match(/^(\p{Extended_Pictographic}️?)\s*(.+)$/u);if(m){b.innerHTML=`${m[1]}<span class="lbl"> ${m[2]}</span>`;if(!b.title)b.title=m[2]}}};fb();setTimeout(fb,1500);setTimeout(fb,4000);
// 手机初始视野：按全部城市范围居中，避开顶栏和底部图层栏（中国版保留原逻辑）
if(!true&&typeof fit==='function'&&typeof D!=='undefined'&&D.cities){const _fit=fit;fit=function(){_fit();if(!(W<=900||W<=1000&&(H<=480||H>=W)))return;let cs=D.cities.filter(c=>c.x!=null);if(cs.length<2)return;{/* 取最大连通城市群（去掉海外/离岛插图）*/const n=cs.length,nn=cs.map((a,i)=>{let m=1e18;cs.forEach((b,j)=>{if(i!==j){const d=(a.x-b.x)**2+(a.y-b.y)**2;if(d<m)m=d}});return Math.sqrt(m)});const sr=[...nn].sort((p,q)=>p-q);const th=sr[n>>1]*4;const cid=new Array(n).fill(-1);let keep=[],c0=0;for(let i=0;i<n;i++){if(cid[i]>=0)continue;const st=[i],g=[];cid[i]=c0;while(st.length){const u=st.pop();g.push(u);for(let v=0;v<n;v++)if(cid[v]<0&&Math.hypot(cs[u].x-cs[v].x,cs[u].y-cs[v].y)<=th){cid[v]=c0;st.push(v)}}if(g.length>=Math.min(4,n*0.3))keep=keep.concat(g);c0++}if(keep.length>=n*0.6)cs=keep.map(i=>cs[i])}const xs=cs.map(c=>c.x),ys=cs.map(c=>c.y);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const px=(x1-x0)*0.1+R*3,py=(y1-y0)*0.06+R*3,top=H<=480?66:150,bot=H<=480?96:130;
 view.s=Math.min((W-56)/(x1-x0+2*px),(H-top-bot)/(y1-y0+2*py));view.cx=(x0+x1)/2+20/view.s;view.cy=(y0+y1)/2-(top-bot)/2/view.s;view.min=view.s*0.6};if((W<=900||W<=1000&&(H<=480||H>=W)))try{fit();draw()}catch(e){}}
}catch(e){console.warn('uistyle',e)}})();

;(()=>{try{const S={"go": "⏳ Back to 2000 (provinces)", "note": "Province GDP 2000–2025: NBS; 2000/2010/2020–2025 are 5th-census revised figures, other years interpolated from Statistical Yearbook growth rates"};const tl=document.getElementById('tl');if(!tl)return;
const b=document.createElement('button');b.id='tmGo';b.textContent=S.go;b.style.cssText='width:auto!important;border-radius:16px!important;padding:0 10px;font-size:12px!important;white-space:nowrap';
b.onclick=()=>{setLevel('prov');setYear(2000)};tl.insertBefore(b,document.getElementById('tlX'));
const n=document.createElement('div');n.id='tmNote';n.textContent=S.note;n.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:118px;z-index:6;font-size:11px;color:#c9bfa6;background:rgba(10,14,20,.75);padding:3px 10px;border-radius:10px;display:none;max-width:92vw;text-align:center';document.body.appendChild(n);
const upd=()=>{const on=document.body.classList.contains('tl');b.style.display=on&&level!=='prov'?'':'none';n.style.display=on&&level==='prov'?'block':'none'};
new MutationObserver(upd).observe(document.body,{attributes:true,attributeFilter:['class']});document.querySelectorAll('#board .lvs button,#lvBtn').forEach(x=>x.addEventListener('click',()=>setTimeout(upd,0)));upd();
if(/#tm=1/.test(location.hash))setTimeout(()=>{document.getElementById('tlBtn').click();setLevel('prov');setYear(2000)},900);
}catch(e){console.warn('tm',e)}})();

;(()=>{try{
if(typeof __PTM==='undefined'||typeof URB==='undefined'||typeof setYear!=='function'||typeof cache==='undefined')return;
const URB0=URB.slice(),UT0=UT.slice();const OWN=new Int32Array(N).fill(-1),DST=new Int8Array(N).fill(-1);
const CS=cities.filter(c=>c.hex!=null&&c.hex>=0&&!c.isProv);const RAD=new Map();
{const q=[];CS.forEach((c,i)=>{if(OWN[c.hex]<0){OWN[c.hex]=i;DST[c.hex]=0;q.push(c.hex)}});
 for(let h=0;h<q.length;h++){const k=q[h];for(const n of nbrs(k))if(URB0[n]&&OWN[n]<0){OWN[n]=OWN[k];DST[n]=DST[k]+1;q.push(n)}}
 for(let k=0;k<N;k++)if(OWN[k]>=0){const i=OWN[k];RAD.set(i,Math.max(RAD.get(i)||0,DST[k]))}}
const pv=c=>{const q=PROV[c.hex];return q>=0&&PV[q]?PV[q].short:null};
let shown=2025;
function grow(Y){if(Y===shown)return;shown=Y;const G=CS.map(c=>{const p=pv(c),a=p&&__PTM[p];if(Y>=2025||!a)return 1;const v=a[Y-2000],z=a[25];return v>0&&z>0?Math.min(1,Math.pow(v/z,0.35)):1});
 for(let k=0;k<N;k++){if(!URB0[k])continue;const i=OWN[k];if(i<0){URB[k]=URB0[k];UT[k]=UT0[k];continue}const g=G[i];const R=Math.round((RAD.get(i)||0)*Math.pow(g,0.6));
  if(DST[k]>R){URB[k]=0;UT[k]=0}else{URB[k]=URB0[k];UT[k]=Math.max(0,Math.round(UT0[k]-(1-g)*3.5))}}
 for(const key in cache)if(key.startsWith('terrain'))delete cache[key];note(Y<2025)}
const _sy=setYear;setYear=function(y){const r=_sy.apply(this,arguments);try{grow(+yr)}catch(e){}return r};
let ne=null;function note(on){if(!ne){const tl=document.getElementById('tl');if(!tl)return;ne=document.createElement('div');ne.id='growNote';ne.style.cssText='font-size:10.5px;opacity:.65;margin-top:3px;text-align:center';ne.textContent='🏙 Urban growth is illustrative, estimated from provincial GDP growth';tl.appendChild(ne)}ne.style.display=on?'':'none'}
}catch(e){console.warn('citygrow',e)}})();

;(()=>{try{if(typeof view==='undefined'||/[#&]grade=0/.test(location.hash))return;
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(typeof GAME!=='undefined'&&GAME&&GAME.hide)return;if(typeof lens!=='undefined'&&lens!=='terrain')return;
 ctx.save();ctx.globalCompositeOperation='soft-light';const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,214,150,.55)');g.addColorStop(0.5,'rgba(128,128,128,0)');g.addColorStop(1,'rgba(40,70,120,.5)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='multiply';const v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.45,W/2,H/2,Math.hypot(W,H)*0.62);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(1,'rgba(150,140,130,1)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);ctx.restore()};
}catch(e){console.warn('grade',e)}})();

;(()=>{try{
if(typeof PREF==='undefined'||typeof nbrs!=='function')return;
const cacheE={};
const edges=p=>{if(cacheE[p])return cacheE[p];const ks=[];for(let k=0;k<N;k++)if(PREF[k]===p)ks.push(k);const set=new Set(ks);const E=[];
 ks.forEach(k=>{const[x,y]=hc(k);nbrs(k).forEach(n=>{if(set.has(n))return;const[nx,ny]=hc(n);const a=Math.atan2(ny-y,nx-x);E.push([x+R*Math.cos(a-Math.PI/6),y+R*Math.sin(a-Math.PI/6),x+R*Math.cos(a+Math.PI/6),y+R*Math.sin(a+Math.PI/6)])});
  // 地图边缘（没有邻格的方向）也要描
  if(nbrs(k).length<6){for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;const nx=x+HW*Math.cos(a),ny=y+HW*Math.sin(a);if(typeof hexAt==='function'&&hexAt(nx,ny)>=0)continue;E.push([x+R*Math.cos(a-Math.PI/6),y+R*Math.sin(a-Math.PI/6),x+R*Math.cos(a+Math.PI/6),y+R*Math.sin(a+Math.PI/6)])}}});
 return cacheE[p]={ks,E}};
const pOf=c=>{if(!c||c.isProv)return -1;if(c.prefIdx!=null)return c.prefIdx;if(c.hex!=null&&c.hex>=0)return PREF[c.hex];return -1};
const SP={};const paint=(c,col,fill,dim)=>{const p=pOf(c);if(p<0)return;if(window.__W&&!/[#&]hlsm=0/.test(location.hash)){const P=SP[p]||(SP[p]=window.__W.region(k=>PREF[k]===p,3));const s=view.s;ctx.save();
  ctx.transform(s,0,0,s,sx(0),sy(0));ctx.lineJoin='round';ctx.lineCap='round';const px=1/s;
  if(dim){const DP=new Path2D();DP.rect(wx(-20),wy(-20),(W+40)/s,(H+40)/s);DP.addPath(P);ctx.fillStyle='rgba(6,10,16,.38)';ctx.fill(DP,'evenodd')}
  ctx.fillStyle=fill;ctx.fill(P,'evenodd');
  ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=Math.max(4,Math.min(8,s*5))*px;ctx.stroke(P);
  ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=14;ctx.lineWidth=Math.max(2,Math.min(4,s*2.6))*px;ctx.stroke(P);
  ctx.shadowBlur=0;ctx.globalAlpha=0.35;ctx.lineWidth=Math.max(8,Math.min(22,s*12))*px;ctx.save();ctx.clip(P,'evenodd');ctx.stroke(P);ctx.restore();ctx.restore();return}
 const{ks,E}=edges(p);const s=view.s;
 ctx.save();if(dim){ctx.fillStyle='rgba(6,10,16,.42)';ctx.beginPath();ctx.rect(-10,-10,W+20,H+20);ks.forEach(k=>{const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1)});ctx.fill('evenodd')}
 ctx.fillStyle=fill;ctx.beginPath();let n=0;ks.forEach(k=>{const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1.02);if(++n%400===0){ctx.fill();ctx.beginPath()}});ctx.fill();
 ctx.lineCap='round';ctx.beginPath();E.forEach(e=>{ctx.moveTo(sx(e[0]),sy(e[1]));ctx.lineTo(sx(e[2]),sy(e[3]))});
 ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=Math.max(5,Math.min(11,s*7));ctx.stroke();
 ctx.strokeStyle=col;ctx.lineWidth=Math.max(2.5,Math.min(5,s*3.5));ctx.shadowColor=col;ctx.shadowBlur=12;ctx.stroke();ctx.restore()};
window.__hlPaint=paint;
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(typeof GAME!=='undefined'&&GAME&&GAME.hide)return;
 if(typeof sel!=='undefined'&&sel)paint(sel,'#ffd86b','rgba(255,216,107,.10)',!sel2);
 if(typeof sel2!=='undefined'&&sel2)paint(sel2,'#5ec8f5','rgba(94,200,245,.12)',false)};
}catch(e){console.warn('hlsel',e)}})();

;(()=>{try{
if(typeof flagRects==='undefined')return;
const TT={"💻": "SOFTWARE CITY", "🌐": "INTERNET HUB", "🔬": "RESEARCH CITY", "🔌": "ELECTRONICS CITY", "🚗": "MOTOR CITY", "🚆": "MACHINE CITY", "🧵": "TEXTILE CITY", "👗": "FASHION CITY", "⛏": "COAL CITY", "🛢": "OIL CITY", "⚗": "CHEMICAL CITY", "💊": "PHARMA CITY", "🔥": "STEEL CITY", "⚡": "ELECTRIC CITY", "🏦": "FINANCE HUB", "📈": "FINANCE HUB", "🚂": "RAIL HUB", "⚓": "PORT CITY", "✈": "AIR HUB", "🎭": "CULTURE CITY", "🌾": "BREADBASKET", "⚙": "INDUSTRIAL CITY", "💡": "INNOVATION CITY", "🏗": "BUILDER CITY", "🛍": "TRADE CITY", "📦": "LOGISTICS HUB", "🏨": "TOURIST CITY", "💼": "BUSINESS CITY", "🎓": "KNOWLEDGE CITY", "🧪": "HIGH-TECH CITY", "🏯": "HERITAGE CITY", "cap": "CAPITAL", "y": ["Food", "Production", "Gold", "Science", "Culture"], "gr": "growth", "mm": "Minimap", "byE": 1};const key=e=>(e||'').replace(/️/g,'');
// ---------- ① 称号 ----------
const titleOf=c=>{if(c._ttl!==undefined)return c._ttl;let t=null;if(c.national)t=TT.cap;else if(typeof districts==='function'){let ds=[];try{ds=districts(c)||[]}catch(e){}if(TT.byE){const d=ds.find(d=>TT[key(d.e)]&&(d.x==null||d.x>=1.4));if(d)t=TT[key(d.e)]}else{const d=ds.find(d=>d.n&&d.x!=null&&d.x>=1.4);if(d)t=String(d.n).replace(/<[^>]*>/g,'')}}return c._ttl=t};
window.__cityTitle=titleOf;
const ICON={'💻':'💻','🎓':'🎓'};
const st=document.createElement('style');st.textContent=`.cttl{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:3px 12px;border-radius:14px;border:1.5px solid #7fb2ff;background:linear-gradient(180deg,#24406e,#172a4a);color:#e3efff;font:700 12px/1.4 "Noto Serif SC",Georgia,serif;letter-spacing:.18em}
#miniMap{position:fixed;left:12px;bottom:64px;width:210px;height:150px;z-index:5;border:1.5px solid rgba(212,168,76,.7);border-radius:10px;background:#0d1622;box-shadow:0 6px 18px rgba(0,0,0,.5);overflow:hidden;cursor:pointer}
#miniMap canvas{display:block;width:100%;height:100%}
body.mmL #legend{bottom:224px!important}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#miniMap{display:none}}`;document.head.appendChild(st);
const addBadge=()=>{if(typeof sel==='undefined'||!sel||sel.isProv)return;const t=titleOf(sel);const hd=document.querySelector('#panel .hd');if(!hd||!t||hd.querySelector('.cttl'))return;const b=document.createElement('div');b.className='cttl';b.textContent='◆ '+t;const sub=hd.querySelector('.sub');(sub||hd.querySelector('h2')).insertAdjacentElement('afterend',b)};
new MutationObserver(addBadge).observe(document.getElementById('panel'),{childList:true,subtree:false});
// ---------- ② 旗帜上的称号条 + 产出数字 ----------
const Y=[['food','🌾','#9fd36b'],['prod','⚙','#f0a259'],['gdp','💰','#ffd86b'],['tech','🔬','#7cc5e8'],['cult','🏛','#c79bf0']];
const short=v=>v>=10000?(v/10000).toFixed(1)+'万亿':v>=1?Math.round(v)+'':v.toFixed(1);
const fmt=(k,v)=>{if(v==null||!(v>0))return'–';try{return k==='tech'||k==='cult'?Math.round(v)+'':LENS[k].unit(v).replace(/\s*(亿元|元)$/,'')}catch(e){return short(v)}};const hasY=k=>k==='gdp'||!!LENS[k];
window.__postFlags=()=>{const s=view.s;if(s<0.75||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;ctx.save();ctx.textBaseline='middle';ctx.textAlign='center';const PL=[];const hit=(a)=>PL.some(q=>!(a[2]<q[0]||a[0]>q[2]||a[3]<q[1]||a[1]>q[3]));
 for(const r of flagRects){PL.push([r[0],r[1],r[2],r[3]+(s>0.9&&r[4]!==sel&&r[4]!==sel2?34:0)])}
 for(const r of flagRects){const c=r[4];if(!c||c.isProv)continue;const cx=(r[0]+r[2])/2;let top=r[1];
  const t=titleOf(c);
  if(t&&(c===sel||c===sel2||(s>1.6&&(c.capital||c.national)))){ctx.font='700 10px "Noto Serif SC",Georgia,serif';const tw=ctx.measureText(t).width+16,th=15,ty=top-th-1;
   ctx.fillStyle='rgba(20,36,66,.95)';rr(cx-tw/2,ty,tw,th,7);ctx.fill();ctx.strokeStyle='#7fb2ff';ctx.lineWidth=1;rr(cx-tw/2,ty,tw,th,7);ctx.stroke();ctx.fillStyle='#e3efff';ctx.fillText(t,cx,ty+th/2+.5);top=ty}
  if((c===sel||c===sel2)&&s>0.9){ctx.font='700 10.5px sans-serif';const cells=Y.filter(([k])=>hasY(k)).map(([k,ic,col])=>{const v=k==='gdp'?(typeof gAt==='function'?gAt(c):c.gdp):LENS[k]?LENS[k].val(c):c[k];return [ic+' '+fmt(k,v),col]});
   const g=c.gh&&c.gh.length?(c.gdp/c.gh[c.gh.length-1]-1)*100:null;if(g!=null&&isFinite(g))cells.push([(g>=0?'▲':'▼')+Math.abs(g).toFixed(1)+'%',g>=0?'#9fe07a':'#ff8a7a']);
   const ws=cells.map(([t])=>ctx.measureText(t).width+8);const tot=ws.reduce((a,b)=>a+b,0)+8,h=16;let yy=top-h-2;let x=cx-tot/2;let bx=[x,yy,x+tot,yy+h];if(hit(bx)){yy=r[3]+(s>0.9?36:4);bx=[x,yy,x+tot,yy+h];if(hit(bx))continue}PL.push(bx);
   ctx.fillStyle='rgba(10,14,20,.88)';rr(x,yy,tot,h,5);ctx.fill();ctx.strokeStyle='rgba(212,168,76,.55)';ctx.lineWidth=1;rr(x,yy,tot,h,5);ctx.stroke();x+=4;
   cells.forEach(([t,col],i)=>{ctx.fillStyle=col;ctx.fillText(t,x+ws[i]/2,yy+h/2+.5);x+=ws[i]})}}
 ctx.restore()};
// ---------- ③ 小地图 ----------
const mm=document.createElement('div');mm.id='miniMap';mm.title=TT.mm;const mc=document.createElement('canvas');mm.appendChild(mc);document.body.appendChild(mm);document.body.classList.add('mmL');
const MW=420,MH=300;mc.width=MW;mc.height=MH;const mx=mc.getContext('2d');
const wW=COLS*HW+HW,wH=ROWS*VH+R*2;const k=Math.min(MW/wW,MH/wH),ox=(MW-wW*k)/2,oy=(MH-wH*k)/2;
const drawMM=()=>{if(!mm.offsetWidth||window.__baseWait)return;let c;try{c=getCache('terrain')}catch(e){return}mx.fillStyle='#16324f';mx.fillRect(0,0,MW,MH);mx.drawImage(c,ox,oy,wW*k,wH*k);
 const x0=wx(0),y0=wy(0),x1=wx(W),y1=wy(H);const X=ox+(x0-M.minx+HW/2)*k,Yy=oy+(y0-M.miny+R)*k,Wd=(x1-x0)*k,Hd=(y1-y0)*k;
 if(Wd<MW*0.97||Hd<MH*0.97){mx.fillStyle='rgba(255,216,107,.12)';mx.fillRect(X,Yy,Wd,Hd);mx.strokeStyle='#ffd86b';mx.lineWidth=3;mx.strokeRect(X,Yy,Wd,Hd)}};
let mmT=0;const f0=window.__fog;window.__fog=()=>{if(f0)f0();cancelAnimationFrame(mmT);mmT=requestAnimationFrame(drawMM)};
mm.addEventListener('click',e=>{const b=mc.getBoundingClientRect();const px=(e.clientX-b.left)/b.width*MW,py=(e.clientY-b.top)/b.height*MH;view.cx=(px-ox)/k+M.minx-HW/2;view.cy=(py-oy)/k+M.miny-R;draw()});
setTimeout(drawMM,1500);
}catch(e){console.warn('cityui',e)}})();

;(()=>{try{
const S={"btn": "🏛 Advisors", "ttl": "Council of Advisors", "sub": "Your ministers report with real data · click a row to fly there", "tabs": ["Economy", "Prosperity", "Science & Culture", "People", "Energy", "Transport"], "gdp": "Total GDP", "pop": "Population", "sec": "Economic structure", "p": ["Agriculture", "Industry", "Services"], "topC": "Top cities", "topR": "Top regions", "gr": "Fastest growing", "m2": "A year of income buys", "m2u": "m²", "young": "Youngest (share aged 0–14)", "old": "Oldest (share aged 65+)", "air": "Most airports", "hub": "Most trunk routes", "plants": "power plants", "ports": "ports", "mix": "Power mix (capacity)", "capR": "Regions with most capacity", "big": "Largest plants", "src": "Same data as the map; power plants: WRI Global Power Plant Database 2021 (above size thresholds); ports: NGA World Port Index", "na": "No data for this on this map", "n": "", "lines": "", "ap": "", "types": {"coal": "Coal", "gas": "Gas", "oil": "Oil", "hydro": "Hydro", "wind": "Wind", "solar": "Solar", "nuke": "Nuclear", "geo": "Geothermal", "bio": "Biomass", "port": "Port"}, "lay": "⚡ Power & ports", "chip": "⚡ {n} power plants · {mw} · ⚓ {p} ports", "chip0": "⚓ {p} ports", "cov": "database coverage is incomplete (especially wind and solar); data circa 2019–2020"};let IF=null,on=false;
const IC={coal:['🏭','#5b5b5b'],gas:['🔥','#c0612b'],oil:['🛢','#7a4b2a'],bio:['🌿','#6c9a3c'],hydro:['💧','#2f7fc1'],wind:['🌬','#4fb3a6'],solar:['☀','#d9a520'],nuke:['⚛','#8a5cc7'],geo:['♨','#b0505a'],port:['⚓','#2a5d8a']};
fetch('/map/infra.json').then(r=>r.json()).then(j=>{const a=Array.isArray(j)?j:j.p;window.__INFTOT=j.tot||null;if(j.src){window.__INFSRC=j.src;S.src=S.src.replace(/WRI[^;；]*?2021/,j.src)}IF=a.map(o=>({t:o[0],n:o[1],z:o[2],x:o[3],y:o[4],mw:o[5],k:hexAt(o[3],o[4])}));IF.forEach(o=>o.p=o.k>=0?PREF[o.k]:-1);IF=IF.filter(o=>o.k>=0||o.t==='port');window.__INF=IF;draw();chip();window.dispatchEvent(new Event('inf-ready'))}).catch(()=>{});
const lens=document.getElementById('lens');if(lens){const b=document.createElement('button');b.id='infBtn';b.textContent=S.lay;b.onclick=()=>{on=!on;if(!on)window.__infT=null;b.classList.toggle('on',on);draw()};window.__infOn=v=>{on=v;b.classList.toggle('on',v)};const ap=document.getElementById('apBtn');lens.insertBefore(b,ap?ap.nextSibling:null)}
const mwS=v=>v>=1000?(v/1000).toFixed(v>=10000?0:1)+' GW':Math.round(v)+' MW';
const nm=o=>false?(o.z||((S.types[o.t]||'')+(o.t==='port'?'':'站'))):o.n;
const pOf=c=>c&&!c.isProv?(c.prefIdx!=null?c.prefIdx:(c.hex>=0?PREF[c.hex]:-1)):-1;
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!IF||(typeof GAME!=='undefined'&&GAME&&GAME.hide))return;const s=view.s;const sp=pOf(typeof sel!=='undefined'?sel:null);
 if(!on&&(sp<0||s<1.1))return;if(s<0.55)return;
 const x0=wx(-40),x1=wx(W+40),y0=wy(-40),y1=wy(H+40);ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';const placed=[];
 const L=IF.filter(o=>o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1&&(on||o.p===sp)&&(!window.__infT||o.t===window.__infT)).sort((a,b)=>(b.p===sp)-(a.p===sp)||b.mw-a.mw);
 let nl=0;for(const o of L){const X=sx(o.x),Y=sy(o.y);const r=Math.max(5.5,Math.min(11,(o.t==='port'?8:4+Math.sqrt(o.mw)/10)*Math.min(1.3,s*0.6)));
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(X+1,Y+1.5,r+1.5,0,7);ctx.fill();
  ctx.fillStyle=IC[o.t][1];ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill();ctx.strokeStyle='#f3e3bb';ctx.lineWidth=1.6;ctx.stroke();
  ctx.font=`${Math.round(r*1.1)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;ctx.fillStyle='#fff';ctx.fillText(IC[o.t][0],X,Y+.5);
  const lab=(o.p===sp&&s>1.8&&(o.mw>=1000||o.t==='port')&&(nl++)<3)||(on&&s>2.2&&(o.mw>=2000||o.t==='port'||o.t==='nuke'))||(on&&s>3.2);
  if(lab){const t=nm(o)+(o.mw?' · '+mwS(o.mw):'');ctx.font='600 11px sans-serif';const w=ctx.measureText(t).width+12,h=17,lx=X-w/2,ly=Y+r+3;const R4=[lx,ly,lx+w,ly+h];
   if(!placed.some(q=>!(R4[2]<q[0]||R4[0]>q[2]||R4[3]<q[1]||R4[1]>q[3]))){placed.push(R4);ctx.fillStyle='rgba(12,18,26,.9)';rr(lx,ly,w,h,4);ctx.fill();ctx.strokeStyle=IC[o.t][1];ctx.lineWidth=1.2;rr(lx,ly,w,h,4);ctx.stroke();ctx.fillStyle='#f3e3bb';ctx.fillText(t,X,ly+h/2+.5)}}}
 ctx.restore()};
// 城市面板：本市电厂/港口汇总
const chip=()=>{if(!IF||typeof sel==='undefined'||!sel||sel.isProv)return;const hd=document.querySelector('#panel .hd');if(!hd||hd.querySelector('.infc'))return;const p=pOf(sel);const L=IF.filter(o=>o.p===p);const pl=L.filter(o=>o.t!=='port'),po=L.filter(o=>o.t==='port').length;if(!L.length)return;
 const mw=pl.reduce((a,o)=>a+o.mw,0);const d=document.createElement('div');d.className='infc';d.title=S.src;d.style.cssText='margin-top:6px;font-size:12px;color:#cfe3f5;opacity:.9';
 d.textContent=pl.length?S.chip.replace('{n}',pl.length).replace('{mw}',mwS(mw)).replace('{p}',po):S.chip0.replace('{p}',po);hd.appendChild(d)};
new MutationObserver(chip).observe(document.getElementById('panel'),{childList:true});
}catch(e){console.warn('infra',e)}})();

;(()=>{try{
if(typeof PV==='undefined'||typeof cities==='undefined'||typeof LENS==='undefined')return;
const S={"btn": "🏛 Advisors", "ttl": "Council of Advisors", "sub": "Your ministers report with real data · click a row to fly there", "tabs": ["Economy", "Prosperity", "Science & Culture", "People", "Energy", "Transport"], "gdp": "Total GDP", "pop": "Population", "sec": "Economic structure", "p": ["Agriculture", "Industry", "Services"], "topC": "Top cities", "topR": "Top regions", "gr": "Fastest growing", "m2": "A year of income buys", "m2u": "m²", "young": "Youngest (share aged 0–14)", "old": "Oldest (share aged 65+)", "air": "Most airports", "hub": "Most trunk routes", "plants": "power plants", "ports": "ports", "mix": "Power mix (capacity)", "capR": "Regions with most capacity", "big": "Largest plants", "src": "Same data as the map; power plants: WRI Global Power Plant Database 2021 (above size thresholds); ports: NGA World Port Index", "na": "No data for this on this map", "n": "", "lines": "", "ap": "", "types": {"coal": "Coal", "gas": "Gas", "oil": "Oil", "hydro": "Hydro", "wind": "Wind", "solar": "Solar", "nuke": "Nuclear", "geo": "Geothermal", "bio": "Biomass", "port": "Port"}, "lay": "⚡ Power & ports", "chip": "⚡ {n} power plants · {mw} · ⚓ {p} ports", "chip0": "⚓ {p} ports", "cov": "database coverage is incomplete (especially wind and solar); data circa 2019–2020"};const MD=window.MAPDATA||{};
const st=document.createElement('style');st.textContent=`
#advBtn{margin-left:8px;padding:6px 14px;border-radius:20px;white-space:nowrap;border:1.5px solid rgba(212,168,76,.8);background:linear-gradient(180deg,#2a2213,#17120a);color:#f3e3bb;font:700 13px/1.2 "Noto Serif SC",Georgia,serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#advBtn.on{background:linear-gradient(180deg,#5a4318,#2c210c)}
#advP{position:fixed;left:12px;top:62px;width:350px;max-height:calc(100% - 180px);overflow:auto;z-index:7;display:none;background:var(--panel,#111a26);border:1.5px solid rgba(212,168,76,.55);border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.55);color:#e8eef5;font-size:13px}
#advP.on{display:block}
#advP .ah{padding:12px 14px 8px;border-bottom:1px solid rgba(212,168,76,.3)}
#advP .ah b{font:700 16px "Noto Serif SC",Georgia,serif;color:#f3e3bb}#advP .ah small{display:block;opacity:.7;margin-top:3px;font-size:11px}
#advP .at{display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.08)}
#advP .at button{flex:1 1 30%;padding:6px 4px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#cfd9e4;font-size:12px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#advP .at button.on{border-color:#d4a84c;background:rgba(212,168,76,.18);color:#ffe7a8;font-weight:700}
#advP .ab{padding:8px 12px 12px}
#advP .kp{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0 10px}
#advP .kp div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:7px 9px}
#advP .kp i{display:block;font-style:normal;font-size:11px;opacity:.7}#advP .kp b{font-size:15px;color:#ffe7a8}
#advP h4{margin:12px 0 5px;font:700 12px sans-serif;color:#9fc3e6;letter-spacing:.3px}
#advP .rw{display:grid;grid-template-columns:18px 1fr auto;align-items:center;gap:6px;padding:3px 4px;border-radius:6px;cursor:pointer}
#advP .rw:hover{background:rgba(212,168,76,.16)}
#advP .rw em{font-style:normal;opacity:.55;font-size:11px;text-align:right}
#advP .rw .nm{position:relative;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#advP .rw .br{position:absolute;left:0;bottom:0;height:3px;border-radius:2px;opacity:.85}
#advP .rw span:last-child{font-variant-numeric:tabular-nums;color:#f3e3bb;font-size:12px}
#advP .mx{display:flex;height:14px;border-radius:7px;overflow:hidden;margin:4px 0 4px}
#advP .lg{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11px;opacity:.85}#advP .lg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:3px;vertical-align:-1px}
#advP .src{margin-top:10px;font-size:10.5px;opacity:.55;line-height:1.4}
@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#advBtn{position:fixed;left:10px;top:104px;z-index:7;margin:0;padding:6px 12px;font-size:12px}#advP{left:6px;right:6px;width:auto;top:auto;bottom:112px;max-height:55%}}`;document.head.appendChild(st);
const btn=document.createElement('button');btn.id='advBtn';btn.textContent=S.btn;{const sb=document.getElementById('shareBtn');if(sb&&sb.parentNode)sb.parentNode.insertBefore(btn,sb);else{btn.style.cssText='position:fixed;left:12px;top:60px;z-index:7';document.body.appendChild(btn)}}
const P=document.createElement('div');P.id='advP';document.body.appendChild(P);
let tab=0,HL=null;
const L=k=>LENS[k]&&LENS[k].val?LENS[k]:null;
const lab=k=>(LENS[k].t||'').split(/[（(]/)[0].trim();
const V=(k,c)=>{try{const v=L(k).val(c);return v!=null&&isFinite(v)?v:null}catch(e){return null}};
const U=(k,v)=>{try{return L(k).unit(v)}catch(e){return Math.round(v).toLocaleString()}};
const fW=v=>{try{return fmtW(v)}catch(e){return Math.round(v).toLocaleString()}};
const CS=()=>cities.filter(c=>!c.isProv&&c.kind!=='sar');
const RS=()=>PV.filter(p=>p.cities&&p.cities.some(c=>c.kind!=='sar'));
const esc=t=>String(t).replace(/[<>&]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]));
let ROWS=[];
const list=(title,items,col)=>{if(!items.length)return'';const mx=Math.max(...items.map(o=>Math.abs(o.v)))||1;
 return `<h4>${esc(title)}</h4>`+items.map((o,i)=>{ROWS.push(o.o);return `<div class="rw" data-i="${ROWS.length-1}"><em>${i+1}</em><span class="nm">${esc(o.n)}<span class="br" style="width:${Math.max(4,Math.abs(o.v)/mx*100)}%;background:${col}"></span></span><span>${esc(o.t)}</span></div>`}).join('')};
const rank=(arr,k,n,col,title,asc)=>{if(!L(k))return'';const a=arr.map(c=>({o:c,v:V(k,c),n:c.short||c.name})).filter(o=>o.v!=null&&(asc||o.v>0)).sort((x,y)=>asc?x.v-y.v:y.v-x.v).slice(0,n);a.forEach(o=>o.t=U(k,o.v));return list(title||lab(k),a,col)};
const kp=a=>`<div class="kp">${a.filter(x=>x&&x[1]).map(x=>`<div><i>${esc(x[0])}</i><b>${esc(x[1])}</b></div>`).join('')}</div>`;
const sum=(arr,f)=>arr.reduce((t,c)=>t+(f(c)||0),0);
const COL=['#ffd86b','#f39bb0','#7cc5e8','#9fd36b','#f0a259','#b39cf0'];
const IC={coal:'#5b5b5b',gas:'#c0612b',oil:'#7a4b2a',hydro:'#2f7fc1',wind:'#4fb3a6',solar:'#d9a520',nuke:'#8a5cc7',geo:'#b0505a',bio:'#6c9a3c',port:'#2a5d8a'};
const mwS=v=>v>=1000?(v/1000).toFixed(v>=10000?0:1)+' GW':Math.round(v)+' MW';
const prov=c=>{if(!c)return null;return PV.find(p=>p.cities&&p.cities.includes(c))};
const cityOfPref=p=>cities.find(c=>!c.isProv&&c.prefIdx===p);
function body(){ROWS=[];const C=CS(),R=RS();let h='';const col=COL[tab];
 if(tab===0){const g=sum(C,c=>c.gdp),pp=sum(C,c=>c.pop);const f=sum(C,c=>c.food),pr=sum(C,c=>c.prod),sv=sum(C,c=>c.serv),t=f+pr+sv;
  h+=kp([[S.gdp,g?U('gdp',g):''],[S.pop,pp?fW(pp):''],[L('pc')?lab('pc'):'',L('pc')&&g&&pp?U('pc',g*1e8/(pp*1e4)):'']]);
  if(t>0){const sh=[f,pr,sv].map(x=>x/t*100),cc=['#9fd36b','#f0a259','#7cc5e8'];h+=`<h4>${esc(S.sec)}</h4><div class="mx">${sh.map((x,i)=>`<span style="width:${x}%;background:${cc[i]}"></span>`).join('')}</div><div class="lg">${sh.map((x,i)=>`<span><i style="background:${cc[i]}"></i>${esc(S.p[i])} ${x.toFixed(1)}%</span>`).join('')}</div>`}
  h+=rank(C,'gdp',10,col,S.topC)+rank(R,'gdp',8,col,S.topR)+rank(C,'gr',6,'#9fd36b',S.gr)}
 else if(tab===1){h+=rank(C,'inc',8,col)+rank(C,'pc',8,col)+rank(C,'hp',8,col);
  if(L('inc')&&L('hp')){const a=C.map(c=>({o:c,i:V('inc',c),p:V('hp',c),n:c.short})).filter(o=>o.i>0&&o.p>0).map(o=>(o.v=o.i/o.p,o.t=o.v.toFixed(1)+' '+S.m2u,o)).sort((x,y)=>x.v-y.v).slice(0,8);h+=list(S.m2+' (↓)',a,'#f39bb0')}}
 else if(tab===2){h+=rank(C,'tech',8,col)+rank(C,'cult',8,'#c79bf0')+rank(C,'edu',8,'#9fd36b')}
 else if(tab===3){const pp=sum(C,c=>c.pop);const ag=C.filter(c=>c.age&&c.age.length>=3&&c.pop);let y='',o='';
  if(ag.length){const w=sum(ag,c=>c.pop);y=(sum(ag,c=>c.age[0]*c.pop)/w).toFixed(1)+'%';o=(sum(ag,c=>c.age[c.age.length-1]*c.pop)/w).toFixed(1)+'%'}
  h+=kp([[S.pop,pp?fW(pp):''],(()=>{if(!L('urb'))return null;const u=C.filter(c=>V('urb',c)!=null&&V('urb',c)>0&&c.pop);const w=sum(u,c=>c.pop);return w?[lab('urb'),U('urb',sum(u,c=>V('urb',c)*c.pop)/w)]:null})(),[S.young,y],[S.old,o]]);
  const pl=C.filter(c=>c.pop>0).sort((a,b)=>b.pop-a.pop).slice(0,10).map(c=>({o:c,v:c.pop,n:c.short,t:fW(c.pop)}));h+=list(S.topC,pl,col)+rank(C,'density',6,'#f0a259');
  if(ag.length){const by=i=>ag.map(c=>({o:c,v:c.age[i<0?c.age.length-1:i],n:c.short})).sort((a,b)=>b.v-a.v).slice(0,6).map(o=>(o.t=o.v.toFixed(1)+'%',o));h+=list(S.young,by(0),'#9fd36b')+list(S.old,by(-1),'#b39cf0')}}
 else if(tab===4){const I=window.__INF;if(!I||!I.length){h+=`<p style="opacity:.7">${esc(S.na)}</p>`}else{const pl=I.filter(o=>o.t!=='port');const T0=window.__INFTOT;let ty;if(T0)ty=Object.entries(T0).map(([t,v])=>({t,mw:v[0],n:v[1]}));else{const by={};pl.forEach(o=>{(by[o.t]=by[o.t]||{t:o.t,mw:0,n:0});by[o.t].mw+=o.mw;by[o.t].n++});ty=Object.values(by)}ty=ty.filter(o=>o.mw>0).sort((a,b)=>b.mw-a.mw);const tot=sum(ty,o=>o.mw),npl=sum(ty,o=>o.n);
  h+=kp([[S.mix,mwS(tot)],[S.plants,npl+S.n],[S.ports,I.length-pl.length?(I.length-pl.length)+S.ap:'']]);
  h+=`<div class="mx">${ty.map(o=>`<span style="width:${o.mw/tot*100}%;background:${IC[o.t]}"></span>`).join('')}</div>`;
  h+=list(S.mix,ty.map(o=>({o:{__inf:o.t},v:o.mw,n:(S.types[o.t]||o.t)+' · '+o.n+S.n,t:mwS(o.mw)})),'#d9a520');
  const pr={};pl.forEach(o=>{const c=cityOfPref(o.p);const p=prov(c);if(p){pr[p.idx]=pr[p.idx]||{o:p,v:0,n:p.short||p.name};pr[p.idx].v+=o.mw}});h+=list(S.capR,Object.values(pr).sort((a,b)=>b.v-a.v).slice(0,8).map(o=>(o.t=mwS(o.v),o)),col);
  h+=list(S.big,pl.slice().sort((a,b)=>b.mw-a.mw).slice(0,8).map(o=>({o:{__pt:o},v:o.mw,n:(o.z||o.n)+' · '+(S.types[o.t]||o.t),t:mwS(o.mw)})),'#c0612b')}}
 else if(tab===5){const A=(MD.airports||[]);const cnt={};A.forEach(a=>{if(a.c!=null&&cities[a.c])cnt[a.c]=(cnt[a.c]||0)+1});
  const I=window.__INF||[];const po=I.filter(o=>o.t==='port');
  h+=kp([['✈',A.length?A.length+S.ap:''],['⚓',po.length?po.length+S.ap:''],['🛤',C.filter(c=>c.rail&&c.rail.length).length?String(new Set([].concat(...C.map(c=>c.rail||[]))).size)+S.lines:'']]);
  h+=list('✈ '+S.air,Object.entries(cnt).map(([i,n])=>({o:cities[i],v:n,n:cities[i].short,t:n+S.ap})).sort((a,b)=>b.v-a.v).slice(0,8),col);
  h+=list('🛤 '+S.hub,C.filter(c=>c.rail&&c.rail.length).map(c=>({o:c,v:c.rail.length,n:c.short,t:c.rail.length+S.lines})).sort((a,b)=>b.v-a.v).slice(0,8),'#f0a259');
  if(po.length){const pc={};po.forEach(o=>{const c=cityOfPref(o.p);if(c){pc[c.short]=pc[c.short]||{o:c,v:0,n:c.short};pc[c.short].v++}});h+=list('⚓ '+S.ports,Object.values(pc).sort((a,b)=>b.v-a.v).slice(0,8).map(o=>(o.t=o.v+S.ap,o)),'#2a5d8a')}}
 return h+`<div class="src">${esc(window.__INFSRC?S.src.replace(/WRI[^;；]*?2021/,window.__INFSRC):S.src)}${tab===4&&S.cov?' · '+esc(S.cov):''}</div>`}
function render(){P.innerHTML=`<div class="ah"><b>🏛 ${esc(S.ttl)}</b><small>${esc(S.sub)}</small></div><div class="at">${S.tabs.map((t,i)=>`<button data-t="${i}" class="${i===tab?'on':''}">${['💰','🏠','🔬','👥','⚡','🚆'][i]} ${esc(t)}</button>`).join('')}</div><div class="ab">${body()}</div>`;
 P.querySelectorAll('.at button').forEach(b=>b.onclick=()=>{tab=+b.dataset.t;render();P.scrollTop=0});
 P.querySelectorAll('.rw').forEach(r=>{const o=ROWS[+r.dataset.i];r.onmouseenter=()=>{HL=o;draw()};r.onmouseleave=()=>{HL=null;draw()};r.onclick=()=>go(o)})}
function go(o){if(!o)return;
 if(o.__inf){window.__infT=window.__infT===o.__inf?null:o.__inf;if(window.__infOn)window.__infOn(true);draw();return}
 if(o.__pt){fly({x:o.__pt.x,y:o.__pt.y,__box:1},3);return}
 if(o.isProv){if(typeof openProv==='function'){if(level!=='prov'&&typeof setLevel==='function')setLevel('prov');openProv(o,true)}return}
 if(typeof level!=='undefined'&&level==='prov'&&typeof setLevel==='function')setLevel('city');openCity(o);fly(o)}
const bd=()=>document.getElementById('board');btn.onclick=()=>{const on=!P.classList.contains('on');P.classList.toggle('on',on);btn.classList.toggle('on',on);const b=bd();if(b)b.style.visibility=on?'hidden':'';if(on)render();else{HL=null;draw()}};
window.addEventListener('inf-ready',()=>{if(P.classList.contains('on')&&(tab===4||tab===5))render()});
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!HL||!window.__hlPaint)return;
 if(HL.isProv)(HL.cities||[]).forEach(c=>window.__hlPaint(c,'#7CFFB2','rgba(124,255,178,.14)',false));
 else if(HL.__pt){const X=sx(HL.__pt.x),Y=sy(HL.__pt.y);ctx.save();ctx.strokeStyle='#7CFFB2';ctx.lineWidth=3;ctx.shadowColor='#7CFFB2';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(X,Y,18,0,7);ctx.stroke();ctx.restore()}
 else if(!HL.__inf)window.__hlPaint(HL,'#7CFFB2','rgba(124,255,178,.16)',false)};
if(/[#&]adv=1/.test(location.hash))setTimeout(()=>btn.click(),600);
}catch(e){console.warn('advisor',e)}})();

;(()=>{try{if(/[#&]ui=0/.test(location.hash))return;const st=document.createElement('style');st.id='civui';st.textContent="#panel:not(.civ0),#board:not(.civ0),#advP:not(.civ0),#ctyBoard:not(.civ0),#ctyCard:not(.civ0),#dnPop:not(.civ0),#legend:not(.civ0){background:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%280%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") top 3px left 3px/22px no-repeat,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%2890%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") top 3px right 3px/22px no-repeat,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%28180%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") bottom 3px right 3px/22px no-repeat,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%28270%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") bottom 3px left 3px/22px no-repeat,linear-gradient(180deg,#143550 0%,#0d243a 38%,#08182a 100%)!important;border:1px solid #4a3512!important;border-radius:6px!important;box-shadow:inset 0 0 0 2px #0a1624,inset 0 0 0 3px rgba(226,186,98,.9),inset 0 0 0 5px rgba(10,22,36,.9),inset 0 0 0 6px rgba(226,186,98,.28),inset 0 0 40px rgba(90,170,230,.07),0 12px 34px rgba(0,0,0,.6)!important}#panel{border-radius:6px 0 0 6px!important}#panel h4,#board h4,#advP h4,#ctyBoard h4,#panel .sec>h4,#advP .ah b,#board .hd,#ctyBoard .hd{color:#f0d38c!important;font-family:\"Noto Serif SC\",\"Songti SC\",Georgia,serif!important;letter-spacing:.5px}#panel h4,#board h4,#advP h4,#ctyBoard h4{padding-bottom:4px;background:linear-gradient(90deg,rgba(226,186,98,0),rgba(226,186,98,.55) 50%,rgba(226,186,98,0)) bottom/100% 1px no-repeat}#panel h4::before,#advP h4::before,#ctyBoard h4::before{content:\"\u25c6 \";color:#e6bd62;font-size:.8em}#top{background:linear-gradient(180deg,#163a58,#0b2033)!important;border-bottom:2px solid #c99a45!important;box-shadow:0 1px 0 #3d2c0e,0 4px 18px rgba(0,0,0,.55)!important}#lens{background:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%280%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") top 3px left 3px/22px no-repeat,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%2890%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") top 3px right 3px/22px no-repeat,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%28180%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") bottom 3px right 3px/22px no-repeat,url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2726%27%20height%3D%2726%27%3E%3Cg%20transform%3D%27rotate%28270%2013%2013%29%27%3E%3Cpath%20d%3D%27M2%2024V8Q2%202%208%202H24%27%20fill%3D%27none%27%20stroke%3D%27%23e6bd62%27%20stroke-width%3D%272.2%27/%3E%3Cpath%20d%3D%27M6%2020V10Q6%206%2010%206H20%27%20fill%3D%27none%27%20stroke%3D%27%238a6522%27%20stroke-width%3D%271%27/%3E%3Cpath%20d%3D%27M2%202l6%200-6%206z%27%20fill%3D%27%23f2d083%27/%3E%3Ccircle%20cx%3D%2711%27%20cy%3D%2711%27%20r%3D%271.6%27%20fill%3D%27%23e6bd62%27/%3E%3C/g%3E%3C/svg%3E\") bottom 3px left 3px/22px no-repeat,linear-gradient(180deg,#143550 0%,#0d243a 38%,#08182a 100%)!important;border:1px solid #4a3512!important;border-radius:10px!important;box-shadow:inset 0 0 0 2px #0a1624,inset 0 0 0 3px rgba(226,186,98,.9),inset 0 0 0 5px rgba(10,22,36,.9),inset 0 0 0 6px rgba(226,186,98,.28),inset 0 0 40px rgba(90,170,230,.07),0 12px 34px rgba(0,0,0,.6)!important}#lens button.on,#lens button:hover{background:radial-gradient(circle at 50% 30%,rgba(255,224,150,.28),rgba(226,186,98,.08))!important;box-shadow:inset 0 0 0 1px rgba(230,189,98,.85)!important}#panel button,#board button,#advP .at button,#ctyBoard button{border-color:rgba(226,186,98,.55)!important}#panel .kv,#panel .stat,#advP .kp div{background:rgba(120,190,240,.05)!important;border-color:rgba(226,186,98,.28)!important}#dnChip,#liveBtn,#wxBtn{background:linear-gradient(180deg,#143550,#08182a)!important;border:1.5px solid #c99a45!important;box-shadow:0 0 0 1px #3d2c0e,0 4px 14px rgba(0,0,0,.5)!important}#advBtn{background:linear-gradient(180deg,#5a4318,#2c210c)!important;border-color:#e6bd62!important}";document.head.appendChild(st)}catch(e){console.warn('civui',e)}})();

;(()=>{try{
const st=document.createElement('style');st.textContent='.xcl{position:absolute;top:6px;right:8px;width:28px;height:28px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#f3e3bb;font-size:18px;line-height:28px;text-align:center;cursor:pointer;z-index:3;padding:0}.xcl:hover{background:rgba(212,168,76,.3)}#advP .ah{padding-right:44px!important}#dnPop{padding-top:38px!important}';document.head.appendChild(st);
const T=[['advP',()=>{const b=document.getElementById('advBtn');b?b.click():document.getElementById('advP').classList.remove('on')}],
 ['dnPop',()=>{document.getElementById('dnPop').classList.remove('on')}]];
const vis=el=>el&&el.offsetParent!==null||el&&getComputedStyle(el).display!=='none';
const fix=()=>{for(const [id,f] of T){const el=document.getElementById(id);if(!el||getComputedStyle(el).display==='none'||el.querySelector(':scope>.xcl'))continue;const x=document.createElement('button');x.className='xcl';x.type='button';x.textContent='×';x.setAttribute('aria-label','close');x.onclick=e=>{e.stopPropagation();f()};el.prepend(x)}};
setInterval(fix,400);
}catch(e){console.warn('xcl',e)}})();

;(()=>{try{ // 没有数据的排行榜页签和图层按钮不显示
const no=Object.keys(HASD).filter(k=>!HASD[k]);if(!no.length)return;const st=document.createElement('style');
st.textContent=no.map(k=>`[data-k="${k}"],[data-l="${k}"]`).join(',')+'{display:none!important}';document.head.appendChild(st);
if(typeof lens!=='undefined'&&no.includes(lens)){lens='terrain';draw()}
}catch(e){console.warn('axfix',e)}})();

;(()=>{try{
if(/[#&]gl=0/.test(location.hash)||typeof view==='undefined'||typeof cities==='undefined')return;
const S=["Keep zooming out to return to the globe", "Back to the globe"],GLOBE="/map/world/en/",A3="CHN";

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

// 经纬度 ↔ 地图坐标：用最近 8 个城市做加权局部仿射（与地理体检同一套方法）
const CS=cities.filter(c=>c.lat!=null&&c.lon!=null&&c.x!=null);if(CS.length<3)return;
const solve=(A,b)=>{/* 3x3 最小二乘的正规方程 */const M=[[0,0,0],[0,0,0],[0,0,0]],v=[0,0,0];for(let i=0;i<A.length;i++){const r=A[i];for(let a=0;a<3;a++){v[a]+=r[a]*b[i];for(let c=0;c<3;c++)M[a][c]+=r[a]*r[c]}}
 const d=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const D=d(M);if(Math.abs(D)<1e-12)return null;
 return[0,1,2].map(j=>{const m=M.map((r,i)=>r.map((x,c)=>c===j?v[i]:x));return d(m)/D})};
const fit=(px,py,key)=>{/* key: 'll'→ 输入经纬度求 x,y；'xy'→ 输入 x,y 求经纬度 */const ds=CS.map(c=>{const dx=key==='ll'?(c.lon-px)*Math.cos(py*Math.PI/180):c.x-px,dy=key==='ll'?c.lat-py:c.y-py;return[dx*dx+dy*dy,c]}).sort((a,b)=>a[0]-b[0]).slice(0,8);
 const A=[],b1=[],b2=[];for(const[d,c]of ds){const w=1/(Math.sqrt(d)+1e-3);if(key==='ll'){A.push([c.lon*w,c.lat*w,w]);b1.push(c.x*w);b2.push(c.y*w)}else{A.push([c.x*w,c.y*w,w]);b1.push(c.lon*w);b2.push(c.lat*w)}}
 const s1=solve(A,b1),s2=solve(A,b2);if(!s1||!s2)return null;return[s1[0]*px+s1[1]*py+s1[2],s2[0]*px+s2[1]*py+s2[2]]};
// ① 从地球仪穿进来
const m=location.hash.match(/[#&]ll=(-?[\d.]+),(-?[\d.]+)/);
if(m){PT.arrive();setTimeout(()=>{try{const p=fit(+m[2],+m[1],'ll');if(p){view.cx=p[0];view.cy=p[1];view.s=Math.max(view.min||0.1,Math.min(1.6,W/420));draw()}}catch(e){}
 history.replaceState(null,'',location.href.replace(/([#&])ll=[^&]*&?/,'$1').replace(/[#&]$/,''))},30)}
// ② 全国视角继续缩小 → 回到地球仪
let acc=0,last=0,tch=null;const atMin=()=>view.s<=(view.min||0)*1.04+1e-9;
const prog=d=>{const now=performance.now();if(now-last>1400)acc=0;last=now;acc=Math.max(0,Math.min(1,acc+d));PT.show(acc,S[0],'🌍');if(acc>=1)leave();clearTimeout(prog.t);prog.t=setTimeout(()=>{acc=0;PT.show(0)},1400)};
const leave=()=>{let ll=null;try{ll=fit(view.cx,view.cy,'xy')}catch(e){}PT.go(GLOBE+(ll?`#ll=${ll[1].toFixed(2)},${ll[0].toFixed(2)}`+(A3?`&cc=${A3}`:''):(A3?'#c='+A3:'')))};
cv.addEventListener('wheel',e=>{if(typeof GAME!=='undefined'&&GAME)return;if(e.deltaY>0&&atMin())prog(Math.min(0.25,e.deltaY/900));else if(e.deltaY<0&&acc>0){acc=0;PT.show(0)}},{passive:true});
cv.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;tch=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}},{passive:true});
cv.addEventListener('touchmove',e=>{if(e.touches.length!==2||tch==null)return;const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(atMin()&&d<tch)prog((tch-d)/260);tch=d},{passive:true});
cv.addEventListener('touchend',()=>{tch=null},{passive:true});
// 缩放按钮 “－” 在全国视角再点也算
const zo=document.getElementById('zout');if(zo)zo.addEventListener('click',()=>{if(atMin())setTimeout(()=>prog(0.34),0)});
}catch(e){console.warn('globelink',e)}})();

;(()=>{try{const L=document.getElementById('lens');if(!L||L.querySelector('.lgs'))return;const GR={"eco":"gdp pc gr fis prod food pv_cereal","pop":"pv_pop density urb pv_old migBtn edu","life":"inc pv_wage_np hp afford bed","sci":"tech pv_rd cult","nat":"elev tmp pre","tra":"apBtn hsr infBtn pv_elec","tool":"lvBtn tlBtn wd recBtn"},NM=["Economy","People","Living","Science","Nature","Transport","Tools"],IC=["💰","👥","🏠","🔬","🌿","🚄","🧰"],WD=false;
const st=document.createElement('style');st.textContent="#lens .lgs{display:flex;gap:4px;flex:none;align-items:center}\n#lens .lg{display:flex;align-items:center;gap:5px;padding:7px 10px;border-radius:18px;font-size:12.5px;white-space:nowrap;cursor:pointer;color:#cfc4a8;border:1px solid transparent;user-select:none;-webkit-tap-highlight-color:transparent}\n#lens .lg i{font-style:normal;font-size:14px}#lens .lg:hover,#lens .lg:focus-visible{border-color:rgba(217,178,95,.5);outline:0}\n#lens .lg.cur{background:rgba(217,178,95,.16);color:#ffe7a8;border-color:rgba(227,184,90,.75)}#lens .lg.has:not(.cur){color:#ffd86b}#lens .lg.has i{filter:drop-shadow(0 0 4px rgba(255,216,107,.9))}\n#lens .lgd{width:1px;align-self:stretch;margin:5px 4px;background:rgba(217,178,95,.45);flex:none}#lens .gh,#lens .lsep{display:none!important}\n@media (min-width:901px) and (min-height:481px) and (orientation:landscape) and (max-width:1500px),(min-width:1001px) and (max-width:1500px){#lens{gap:2px}#lens button{padding:3px 8px 3px 3px;gap:4px;font-size:12px}#lens button .md{width:23px;height:23px;font-size:12px}#lens .lg{padding:6px 8px;font-size:12px}#lens .lg i{display:none}}\n@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){#lens{flex-wrap:wrap;justify-content:center;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important;left:8px!important;right:8px!important;max-width:none!important;transform:none!important;padding:5px!important;gap:5px!important}\n#lens .lgs{order:9;width:100%;justify-content:space-between;gap:1px}#lens .lgd{display:none}#lens .lg{flex:1 1 0;min-width:0;flex-direction:column;gap:1px;padding:4px 1px;border-radius:10px;font-size:10.5px;overflow:hidden}#lens .lg i{font-size:17px;line-height:1.2}#lens .lg span{max-width:100%;overflow:hidden;text-overflow:ellipsis}\n#lens:not(.open) button{display:none!important}#lens.open{z-index:31;box-shadow:0 -12px 40px rgba(0,0,0,.65)}#lens.open button{flex:1 1 30%;justify-content:flex-start;min-height:40px;border-color:rgba(217,178,95,.28)!important;font-size:13px}\n#lens:not(.open) .lg.cur:not(.has){background:none;border-color:transparent;color:#cfc4a8}}";document.head.appendChild(st);const mob=()=>REC?(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth)):(W<=900||W<=1000&&(H<=480||H>=W));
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
build();new MutationObserver(m=>{if(busy)return;if(m.some(x=>x.type==='childList'&&x.target===L&&[...x.addedNodes].some(n=>n.tagName==='BUTTON')))build();if(m.some(x=>x.type==='attributes'&&x.target.tagName==='BUTTON'))follow()}).observe(L,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
setTimeout(()=>{build();follow()},1300);
}catch(e){console.warn('lensgrp',e)}})();

;(()=>{try{const CN=true,tabs=document.querySelector('#board .tabs');if(!tabs||typeof LENS==='undefined'||typeof board!=='function')return;
const dt=document.createElement('button');dt.dataset.k='lens';dt.style.display='none';tabs.prepend(dt);let last=null,cur=null,asc=false,nm='';
const spec=l=>{if(l==='elev')return{val:c=>c.isProv?null:c.meanElev,unit:v=>Math.round(v).toLocaleString()+' m'};if(l==='hp')return{val:c=>c.isProv?null:c.hp,unit:LENS.hp.unit};const L=LENS[l];return L&&L.val?L:null};
const rows=(L,neg,prov)=>(prov?PVm:cities.filter(c=>c.kind!=='sar')).map(c=>[c,L.val(c)]).filter(x=>x[1]!=null&&isFinite(x[1])&&(neg||x[1]>0)).sort((a,b)=>b[1]-a[1]);
const label=()=>{dt.textContent=nm+(bk==='lens'?(asc?' ↑':' ↓'):'')};
const _b=board;board=function(){const k0=bk,own=!CN&&(k0==='tech'||k0==='cult')&&spec(k0),k1=own?k0:cur;   // 中国以外：科技/文化（服务/旅游）原来没按大小排，改用图层数据排
 if(!own&&(bk!=='lens'||!cur)){label();return _b.apply(this,arguments)}
 const L=spec(k1),neg=['gr','tmp','elev'].includes(k1);let prov=!!L.prov||level==='prov',a=rows(L,neg,prov);if(!a.length){prov=!prov;a=rows(L,neg,prov)}
 const lv=level,y=yr;bk='gdp';yr=2025;level=prov?'prov':'city';try{_b()}finally{bk=k0;yr=y;level=lv}
 const n=a.length;let s=a.map((x,i)=>[x[0],x[1],i+1]);if(asc&&!own)s.reverse();if(!prov)s=s.slice(0,30);
 blist.innerHTML=s.map(([c,v,i])=>`<li ${prov?`data-p="${c.idx}"`:`data-i="${cities.indexOf(c)}"`}><span class="n">${i}</span><span class="c">${c.short}</span><span class="v">${L.unit(v)}</span></li>`).join('');blist.scrollTop=0;label()};
const pick=()=>{tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===dt));bk='lens';board()};
dt.onclick=()=>{if(bk==='lens')asc=!asc;pick()};
function sync(){if(lens===last)return;last=lens;asc=false;const t=tabs.querySelector(`button[data-k="${lens}"]`);
 if(t&&t!==dt&&t.offsetParent!==null||(t&&t!==dt&&getComputedStyle(t).display!=='none')){dt.style.display='none';cur=null;if(bk!==lens)t.click();return}
 const L=spec(lens);if(L&&(rows(L,true,true).length||rows(L,true,false).length)){cur=lens;const b=document.querySelector(`#lens button[data-l="${lens}"]`);const m=b&&b.querySelector('.md+span');nm=(m?m.textContent:b?b.textContent.replace(/^[^\p{L}]+/u,''):lens).trim();dt.style.display='';pick();return}
 dt.style.display='none';cur=null;if(bk==='lens'){const g=tabs.querySelector('button[data-k="gdp"]');g&&g.click()}}
// 电脑上排行榜列表收到图例上方，不被图例盖住
const room=()=>{const g=document.getElementById('legend');if((innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth))||!g){blist.style.maxHeight='';return}const t=g.getBoundingClientRect(),q=blist.getBoundingClientRect();if(t.height&&q.height)blist.style.maxHeight=Math.max(150,Math.min(innerHeight*.5,t.top-q.top-14))+'px'};
const later=()=>requestAnimationFrame(room);addEventListener('resize',later);document.getElementById('bhd').addEventListener('click',later);
// 气温、降水、房价等只有城市级数据：省级下选它们就切回城市级；正看着它们时切到省级，就改看 GDP（原来会报错或显示 NaN）
const noProv=()=>{const L=LENS[lens];return level==='prov'&&L&&L.val&&!L.prov&&(L.pmin==null||!rows(L,true,true).length)};
const _l=legend;legend=function(){if(noProv()){if(lens!==last){setLevel('city');return}const g=document.querySelector('#lens button[data-l="gdp"]');if(g){g.click();return}}const r=_l.apply(this,arguments);try{sync();later()}catch(e){console.warn('rankfollow',e)}return r};later();setTimeout(room,1800);
if(lens!=='terrain')sync();else last=lens;
}catch(e){console.warn('rankfollow',e)}})();

;(()=>{try{if(typeof PVm==='undefined'||PVm.length<2||typeof LENS==='undefined'||typeof openProv!=='function')return;const S=["Compare with…", "Comparison image"],ZH=false;
const st=document.createElement('style');st.textContent="#panel .pcs{margin-top:8px;max-width:100%;background:rgba(242,201,76,.12);border:1px solid rgba(242,201,76,.5);color:#ffe7a3;border-radius:14px;padding:5px 10px;font:inherit;font-size:12px;cursor:pointer}\n#panel .pcs option,#panel .pcn option{background:#1a2230;color:#eee;font:14px sans-serif}\n#panel .pch{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center;margin:4px 34px 0 0}\n#panel .pcn{width:100%;min-width:0;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:5px 4px;font:700 19px \"Noto Serif SC\",\"Songti SC\",Georgia,serif;cursor:pointer;text-overflow:ellipsis}\n#panel .pcn.a{color:#f2c94c}#panel .pcn.b{color:#5ec8f5}#panel .pcim{margin-top:8px}\n#panel .pcr .cv{white-space:nowrap}#panel .pcr small{opacity:.55;font-weight:400;font-size:10.5px}\n#panel .pct{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}#panel .pct div{font-size:11.5px;color:#cfc4a8}#panel .pct svg{display:block;width:100%;margin-top:3px}";document.head.appendChild(st);
let B2=null;const on=()=>!!(B2&&selP&&!sel&&!(typeof GAME!=='undefined'&&GAME));
const ok=v=>v!=null&&isFinite(v),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const src=openCompare.toString(),lab=k=>{const m=src.match(new RegExp("row\\('((?:\\\\.|[^'\\\\])*)',A\\."+k+"\\b"));return m?m[1].replace(/\\(.)/g,'$1'):null};
const clean=t=>String(t).replace(/\s*[（(][^）)]*[）)]\s*$/,'');
const X=window.__PVD;
// 所有可比的行：{k,g,t,f,v(P),r(P)名次}
let ROWS=null;function rows(){if(ROWS)return ROWS;if(window.__pt&&__pt.cur())return __pt.raw(rows);const R=[];const L=document.getElementById('lens');
 const add=(k,g,t,v,f)=>{const q={};PVm.forEach(P=>{let x=null;try{x=v(P)}catch(e){}q[P.idx]=ok(x)?x:null});const a=Object.values(q).filter(ok);if(a.length<2||a.every(x=>x===0))return;R.push({k,g,t,f,v:P=>q[P.idx],r:P=>ok(q[P.idx])?1+a.filter(y=>y>q[P.idx]).length:null})};
 const pb=document.querySelector('#board .tabs button[data-k="pop"]');
 [...L.querySelectorAll('button[data-l]')].forEach(b=>{const k=b.dataset.l,l=LENS[k];if(!l||typeof l.val!=='function'||!l.unit||k==='pv_pop'||k==='pv_cereal')return;const m=b.querySelector('.md+span');const t=(m?m.textContent:b.textContent.replace(/^[^\p{L}]+/u,'')).trim();
  const t2=k==='gr'&&X?(ZH?'年均名义增速 2019–25':'Avg nominal growth 2019–25'):t;add(k,b.dataset.g||'eco',t2,P=>l.val(P),l.unit);if(k==='gdp'){add('pop','eco',lab('pop')||(pb?pb.textContent.trim():''),P=>P.pop,fmtW);if(X&&X.DT.p_gr)add('p_gr','eco',X.lab('p_gr'),P=>X.last('p_gr',P.idx),v=>X.fmt('p_gr',v))}
  if(X&&k==='pv_wage_np')['p_wage_np_net','p_wage_p','p_wage_p_net'].forEach(q=>add(q,b.dataset.g||'life',X.lab(q),P=>X.last(q,P.idx),v=>X.fmt(q,v)))});
 if(X)add('p_cereal','eco',X.lab('p_cereal'),P=>X.last('p_cereal',P.idx),v=>X.fmt('p_cereal',v));
 const al=lab('area');if(al)add('area','nat',clean(al.replace(/\s*km²/,''))+' km²',P=>P.area,v=>Math.round(v).toLocaleString());
 return ROWS=R}
const names=()=>PVm.slice().sort((a,b)=>a.short.localeCompare(b.short,ZH?'zh-CN':document.documentElement.lang||'en'));
const opts=(cur,not)=>names().filter(p=>p!==not).map(p=>`<option value="${p.idx}"${p===cur?' selected':''}>${esc(p.short)}</option>`).join('');
const spark2=(a,b)=>{const v=a.concat(b).filter(ok),lo=Math.min(...v),hi=Math.max(...v),n=a.length,x=i=>4+i/(n-1)*132,y=q=>42-(q-lo)/((hi-lo)||1)*36;const ln=(s,c)=>{const p=s.map((q,i)=>[i,q]).filter(z=>ok(z[1]));if(!p.length)return'';const e=p[p.length-1];return`<polyline fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" points="${p.map(z=>x(z[0]).toFixed(1)+','+y(z[1]).toFixed(1)).join(' ')}"/><circle cx="${x(e[0])}" cy="${y(e[1]).toFixed(1)}" r="2.6" fill="${c}"/>`};
 return`<svg viewBox="0 0 140 58" aria-hidden="true"><line x1="4" x2="136" y1="46" y2="46" stroke="#fff" stroke-opacity=".15"/>${ln(a,'#f2c94c')}${ln(b,'#5ec8f5')}<text x="4" y="56" font-size="9" fill="#8f9aa3">${X.Y0}</text><text x="136" y="56" text-anchor="end" font-size="9" fill="#8f9aa3">${X.Y0+n-1}</text></svg>`};
function open2(A,B,noFly){if(!A||!B||A===B)return;try{if(!REC)T('两省对比',{省份对:A.short+' vs '+B.short})}catch(e){}
 cmpA=null;cmpToast(false);sel=null;sel2=null;selP=A;B2=B;const R=rows().filter(r=>ok(r.v(A))||ok(r.v(B)));
 const cell=(r,P,w)=>{const v=r.v(P);return`<div class="cv ${w?'w':''}">${ok(v)?r.f(v)+` <small>#${r.r(P)}</small>`:'—'}</div>`};
 const row=r=>{const a=r.v(A),b=r.v(B),has=ok(a)&&ok(b),mx=Math.max(Math.abs(a||0),Math.abs(b||0))||1,w=v=>ok(v)?Math.max(2,Math.abs(v)/mx*100):0;return`<div class="cr pcr">${cell(r,A,has&&a>b)}<div class="cl">${esc(clean(r.t).trim())}</div>${cell(r,B,has&&b>a)}</div><div class="cbar"><div class="ca"><i style="width:${w(a)}%"></i></div><div class="cb"><i style="width:${w(b)}%"></i></div></div>`};
 const gs=[...document.querySelectorAll('#lens .lg')].map(e=>[e.dataset.g,e.querySelector('span').textContent]);const seen=new Set(gs.map(g=>g[0]));const secs=(gs.length?gs:[['eco','']]).map(([g,n],i)=>{const q=R.filter(r=>r.g===g||(!i&&!seen.has(r.g)));return q.length?`<div class="sec"><h4>${esc(n)}</h4>${q.map(row).join('')}</div>`:''}).join('');
 let rad='';if((typeof AXR==='undefined'||AXR)&&['food','prod','gold','tech','cult'].some(k=>A['pc_'+k])){const m=src.match(/<h4>([^<$]*)<\/h4>\$\{radarSVG/);rad=`<div class="sec"><h4>${m?m[1]:''}</h4>${radarSVG(A,B)}</div>`}
 const tr=X?['p_wage_np','p_rd','p_old','p_elec'].filter(k=>X.DT[k][A.idx]&&X.DT[k][B.idx]):[];
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="pch"><select class="pcn a" aria-label="A">${opts(A,B)}</select><div class="vsx">VS</div><select class="pcn b" aria-label="B">${opts(B,A)}</select></div><button class="cmpb pcim">🖼 ${S[1]}</button></div>${secs}${rad}`+(tr.length?`<div class="sec"><h4>${X.Y0}–${X.Y0+X.DT[tr[0]][A.idx].length-1}</h4><div class="pct">${tr.map(k=>`<div>${esc(X.lab(k))}${spark2(X.DT[k][A.idx],X.DT[k][B.idx])}</div>`).join('')}</div></div>`:'')+(X?`<div class="sec" style="font-size:11px;opacity:.6;line-height:1.5">${X.src}</div>`:'');
 const [sa,sb]=panel.querySelectorAll('.pcn');sa.onchange=()=>open2(PV[+sa.value],B);sb.onchange=()=>open2(A,PV[+sb.value]);panel.querySelector('.pcim').onclick=()=>card(A,B);
 panel.style.display='block';panelExtras();const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();panel.scrollTop=0;document.body.classList.add('po');
 if(!noFly){const p=A.cities.concat(B.cities).filter(c=>ok(c.x)),xs=p.map(c=>c.x),ys=p.map(c=>c.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const l=!(W<=900||W<=1000&&(H<=480||H>=W))?290:10,r=!(W<=900||W<=1000&&(H<=480||H>=W))?W-390:H<=480?W*0.5:W-10,t=70,b=!(W<=900||W<=1000&&(H<=480||H>=W))||H<=480?H-90:H*0.42,z=Math.max(0.12,Math.min(1.5,(r-l)/(x1-x0+500),(b-t)/(y1-y0+500)));fly({__box:1,x:(x0+x1)/2-((l+r)/2-W/2)/z,y:(y0+y1)/2-((t+b)/2-H/2)/z},z)}
 draw()}
window.__provCmp=open2;window.__provRows=rows;
// 省份面板上的下拉
const _op=openProv;openProv=function(P){B2=null;const r=_op.apply(this,arguments);try{const hd=panel.querySelector('.hd');if(selP===P&&hd&&PVm.includes(P)&&!hd.querySelector('.pcs')){const s=document.createElement('select');s.className='pcs';s.setAttribute('aria-label',S[0]);s.innerHTML=`<option value="">⚖ ${S[0]}</option>`+opts(null,P);s.onchange=()=>{if(s.value!=='')open2(P,PV[+s.value])};const q=hd.querySelector('.shareb');q?q.before(s):hd.appendChild(s);if(q)q.style.marginLeft='6px'}}catch(e){console.warn('provcmp',e)}return r};
const _oc=openCity;openCity=function(){if(B2){B2=null;selP=null}return _oc.apply(this,arguments)};
const _cl=window.__close;window.__close=function(){B2=null;return _cl.apply(this,arguments)};
// 网址、标题、分享文案
const _sh=stateHash;stateHash=function(){const h=_sh.apply(this,arguments);if(!on())return h;const p=h.slice(1).split('&').filter(x=>x&&!/^p=/.test(x));p.unshift('pvs='+encodeURIComponent(selP.short+'~'+B2.short));return'#'+p.join('&')};
const _sy=syncHash;syncHash=function(){const r=_sy.apply(this,arguments);if(on()&&!REC&&!document.title.includes(' vs '))document.title=document.title.replace(selP.short,()=>selP.short+' vs '+B2.short);return r};
const _ah=applyHash;applyHash=function(){let m=null;try{m=decodeURIComponent(location.hash.slice(1)).match(/(?:^|&)pvs=([^&~]+)~([^&]+)/)}catch(e){}const r=_ah.apply(this,arguments);if(m){const f=n=>PVm.find(p=>p.short===n||p.name===n);const a=f(m[1]),b=f(m[2]);if(a&&b)open2(a,b)}return r};
const _sd=typeof shDesc==='function'?shDesc:null;if(_sd)shDesc=function(){if(!on())return _sd.apply(this,arguments);const A=selP,B=B2,R=rows(),t=A.short+' vs '+B.short;return[t,t+(ZH?'：':': ')+['gdp','pop','pc'].map(k=>R.find(r=>r.k===k)).filter(r=>r&&ok(r.v(A))&&ok(r.v(B))).map(r=>clean(r.t)+' '+r.f(r.v(A))+' vs '+r.f(r.v(B))).join(ZH?'，':', ')]};
// 地图上两省描边（金、蓝）
const SP={},shape=i=>SP[i]||(SP[i]=window.__W.region(k=>PROV[k]===i,3));
const f0=window.__fog;window.__fog=()=>{if(f0)f0();if(!on()||!window.__W)return;const s=view.s,px=1/s;ctx.save();ctx.transform(s,0,0,s,sx(0),sy(0));ctx.lineJoin=ctx.lineCap='round';const a=shape(selP.idx),b=shape(B2.idx);
 const D=new Path2D();D.rect(wx(-20),wy(-20),(W+40)/s,(H+40)/s);D.addPath(a);D.addPath(b);ctx.fillStyle='rgba(6,10,16,.42)';ctx.fill(D,'evenodd');
 [[a,'#ffd86b','rgba(255,216,107,.12)'],[b,'#5ec8f5','rgba(94,200,245,.14)']].forEach(([P,c,f])=>{ctx.fillStyle=f;ctx.fill(P,'evenodd');ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=5*px;ctx.stroke(P);ctx.strokeStyle=c;ctx.lineWidth=2.6*px;ctx.stroke(P)});ctx.restore()};
// 对比图 1080×1440
function card(A,B){const CW=1080,CH=1440,c=document.createElement('canvas');c.width=CW;c.height=CH;const g=c.getContext('2d');const F='"Noto Serif SC","Songti SC","Noto Serif JP",Georgia,serif',Q='"PingFang SC","Hiragino Sans","Microsoft YaHei",sans-serif';
 const bg=g.createLinearGradient(0,0,0,CH);bg.addColorStop(0,'#1d2937');bg.addColorStop(1,'#0b1118');g.fillStyle=bg;g.fillRect(0,0,CW,CH);g.strokeStyle='rgba(217,178,95,.85)';g.lineWidth=4;g.strokeRect(30,30,CW-60,CH-60);
 const fit=(t,x,y,w,fs,wt,ff)=>{do{g.font=`${wt} ${fs}px ${ff}`;fs-=2}while(g.measureText(t).width>w&&fs>14);g.fillText(t,x,y)};
 g.textAlign='center';g.fillStyle='#cdbf9f';fit(__MAPNAME,CW/2,92,900,30,'400',Q);
 // 两省轮廓：同一比例尺
 if(window.__W){const box=P=>{let a=1e9,b=1e9,d=-1e9,e=-1e9;for(let k=0;k<N;k++)if(PROV[k]===P.idx){const[x,y]=hc(k);a=Math.min(a,x);d=Math.max(d,x);b=Math.min(b,y);e=Math.max(e,y)}return[a-R,b-R,d+R,e+R]};const ba=box(A),bb=box(B),z=Math.min(...[ba,bb].map(b=>Math.min(370/(b[2]-b[0]),220/(b[3]-b[1]))));
  [[A,ba,275,'#f2c94c'],[B,bb,805,'#5ec8f5']].forEach(([P,b,x,col])=>{g.save();g.translate(x-(b[0]+b[2])/2*z,235-(b[1]+b[3])/2*z);g.scale(z,z);const p=shape(P.idx);g.globalAlpha=.28;g.fillStyle=col;g.fill(p,'evenodd');g.globalAlpha=1;g.strokeStyle=col;g.lineWidth=3/z;g.lineJoin='round';g.stroke(p);g.restore()})}
 g.fillStyle='#f2c94c';fit(A.short,275,425,400,66,'700',F);g.fillStyle='#5ec8f5';fit(B.short,805,425,400,66,'700',F);g.fillStyle='#8a94a0';g.font=`700 38px ${F}`;g.fillText('VS',CW/2,420);
 const pri='gdp pop pc p_gr pv_wage_np inc pv_rd tech prod food cult pv_old density pv_elec urb area'.split(' ');const RR=rows().filter(r=>ok(r.v(A))&&ok(r.v(B))).sort((a,b)=>(pri.indexOf(a.k)+99)%99-(pri.indexOf(b.k)+99)%99).filter(r=>pri.includes(r.k)).slice(0,9);
 const y0=500,dy=Math.min(82,700/RR.length);RR.forEach((r,i)=>{const y=y0+i*dy,a=r.v(A),b=r.v(B),mx=Math.max(Math.abs(a),Math.abs(b))||1;g.textAlign='center';g.fillStyle='#b8b09b';fit(clean(r.t).trim(),CW/2,y,300,27,'400',Q);
  g.textAlign='left';g.fillStyle=a>b?'#ffd86b':'#d9d3c3';fit(r.f(a),80,y,280,36,a>b?'700':'500',Q);g.textAlign='right';g.fillStyle=b>a?'#7fd4fa':'#d9d3c3';fit(r.f(b),CW-80,y,280,36,b>a?'700':'500',Q);
  const w=445,h=9,yy=y+16;g.fillStyle='rgba(255,255,255,.08)';g.fillRect(80,yy,w,h);g.fillRect(CW-80-w,yy,w,h);const wa=Math.max(4,Math.abs(a)/mx*w),wb=Math.max(4,Math.abs(b)/mx*w);g.fillStyle='#f2c94c';g.fillRect(80+w-wa,yy,wa,h);g.fillStyle='#5ec8f5';g.fillRect(CW-80-w,yy,wb,h)});
 const url=location.origin+location.pathname+'#pvs='+encodeURIComponent(A.short+'~'+B.short);try{const q=document.createElement('canvas');q.width=q.height=190;drawQR(q,url,190,10);g.drawImage(q,80,1212)}catch(e){}
 g.textAlign='left';g.fillStyle='#cdbf9f';fit(location.host+location.pathname,300,1300,690,34,'700',Q);if(X){g.fillStyle='#8a94a0';fit(X.src.split(/。|\. /)[0],300,1350,690,24,'400',Q)}
 const im=c.toDataURL('image/png');let ov=document.getElementById('pcOv');if(!ov){ov=document.createElement('div');ov.id='pcOv';ov.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px';document.body.appendChild(ov)}
 const bs='border-radius:10px;padding:8px 14px;font:inherit;cursor:pointer;';ov.innerHTML=`<div style="color:#cdbf9f;font-size:13px;text-align:center">${__CL.save}</div><img src="${im}" alt="${esc(A.short+' vs '+B.short)}" style="max-height:74vh;max-width:92vw;border-radius:10px"><div style="display:flex;gap:8px"><a href="${im}" download="${esc(A.short+'-vs-'+B.short)}.png" style="${bs}background:#d9b25f;color:#1a1408;text-decoration:none;font-weight:700">${__CL.dl}</a><button class="s" style="${bs}display:none;background:rgba(217,178,95,.2);color:#ffe7a3;border:1px solid rgba(217,178,95,.6)">${__CL.share}</button><button class="c" style="${bs}background:none;color:#ccc;border:1px solid #555">${__CL.close}</button></div>`;
 ov.style.display='flex';ov.querySelector('.c').onclick=()=>ov.style.display='none';ov.onclick=e=>{if(e.target===ov)ov.style.display='none'};
 c.toBlob(b=>{try{const f=new File([b],'compare.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){const s=ov.querySelector('.s');s.style.display='';s.onclick=()=>navigator.share({files:[f],text:url}).catch(()=>{})}}catch(e){}});try{T('生成对比图',{省份对:A.short+' vs '+B.short})}catch(e){}}
}catch(e){console.warn('provcmp',e)}})();

;(()=>{try{if(typeof tlOn!=='function'||typeof LENS==='undefined'||!window.__PVD)return;const S={"go":"⏳ See the change, {a}–2025","yr":"{y}","lev":"Coloured by province; the colour scale is the same for every year<br>Grey: Taiwan, Hong Kong and Macao are not included (different definitions)","t":{"pv_pop":"Resident population","pc":"GDP per capita (USD)","inc":"Disposable income per person (all residents, USD)","urb":"Urbanization","gr":"GDP growth (real, on previous year)","pv_wage_np":"Average wage (urban non-private units, pre-tax)","pv_rd":"R&D, % of GDP","pv_old":"Aged 65+","pv_elec":"Electricity per person (incl. industry)","pv_cereal":"Cereal output"},"n":{"pv_pop":"NBS, China Statistical Yearbook","pc":"NBS, as first published each year, per average resident, not adjusted for prices; all years at $1 = ¥7.19","inc":"NBS, urban and rural residents together, not adjusted for prices, all years at $1 = ¥7.19; the usual layer shows urban residents only","urb":"NBS, China Statistical Yearbook","gr":"NBS, constant prices; 2025 is preliminary","pv_wage_np":"NBS, not adjusted for prices; all years at $1 = ¥7.19","pv_rd":"National R&D bulletins; 2023 is the revised figure","pv_old":"NBS sample surveys, so single years can jump","pv_elec":"NBS, total electricity use divided by average residents","pv_cereal":"NBS, excludes pulses and tubers"},"pop0":"⚠ Population before 2010 was not revised after the census; not directly comparable with 2010 onwards","old":"⚠ 2020 is a census figure, not fully comparable with the sample surveys around it","rd":"⚠ From 2019 the ratio uses post-census GDP; not directly comparable with 2018","cen":"⚠ Definitions were revised after the economic census around {y}; not directly comparable with the year before"},DT={"pv_pop":["p_pop",2005,{"0":[1538,1601,1676,1771,1860,1962,2024,2078,2125,2171,2188,2195,2194,2192,2190,2189,2189,2184,2186,2183,2180],"1":[1043,1075,1115,1176,1228,1299,1341,1378,1410,1429,1439,1443,1410,1383,1385,1387,1373,1363,1364,1364,1363],"2":[6851,6898,6943,6989,7034,7194,7232,7262,7288,7323,7345,7375,7409,7426,7447,7464,7448,7420,7393,7378,7354],"3":[3355,3375,3393,3411,3427,3574,3562,3548,3535,3528,3519,3514,3510,3502,3497,3490,3480,3481,3466,3446,3424],"4":[2403,2415,2429,2444,2458,2472,2470,2464,2455,2449,2440,2436,2433,2422,2415,2403,2400,2401,2396,2388,2374],"5":[4221,4271,4298,4315,4341,4375,4379,4375,4365,4358,4338,4327,4312,4291,4277,4255,4229,4197,4182,4155,4131],"6":[2716,2723,2730,2734,2740,2747,2725,2698,2668,2642,2613,2567,2526,2484,2448,2399,2375,2348,2339,2317,2297],"7":[3820,3823,3824,3825,3826,3833,3782,3724,3666,3608,3529,3463,3399,3327,3255,3171,3125,3099,3062,3029,3001],"8":[1890,1964,2064,2141,2210,2303,2356,2399,2448,2467,2458,2467,2466,2475,2481,2488,2489,2475,2487,2480,2485],"9":[7588,7656,7723,7762,7810,7869,8023,8120,8192,8281,8315,8381,8423,8446,8469,8477,8505,8515,8526,8526,8518],"10":[4991,5072,5155,5212,5276,5447,5570,5685,5784,5890,5985,6072,6170,6273,6375,6468,6540,6577,6627,6670,6701],"11":[6120,6110,6118,6135,6131,5957,5972,5978,5988,5997,6011,6033,6057,6076,6092,6105,6113,6127,6121,6123,6082],"12":[3557,3585,3612,3639,3666,3693,3784,3841,3885,3945,3984,4016,4065,4104,4137,4161,4187,4188,4183,4193,4190],"13":[4311,4339,4368,4400,4432,4462,4474,4475,4476,4480,4485,4496,4511,4513,4516,4519,4517,4528,4515,4502,4474],"14":[9248,9309,9367,9417,9470,9588,9665,9708,9746,9808,9866,9973,10033,10077,10106,10165,10170,10163,10123,10080,10043],"15":[9380,9392,9360,9429,9487,9405,9461,9532,9573,9645,9701,9778,9829,9864,9901,9941,9883,9872,9815,9785,9744],"16":[5710,5693,5699,5711,5720,5728,5760,5781,5798,5816,5850,5885,5904,5917,5927,5745,5830,5844,5838,5834,5811],"17":[6326,6342,6355,6380,6406,6570,6581,6590,6600,6611,6615,6625,6633,6635,6640,6645,6622,6604,6568,6539,6492],"18":[9194,9442,9660,9893,10130,10441,10756,11041,11270,11489,11678,11908,12141,12348,12489,12624,12684,12657,12706,12780,12859],"19":[4660,4719,4768,4816,4856,4610,4655,4694,4731,4770,4811,4857,4907,4947,4982,5019,5037,5047,5027,5013,4989],"20":[828,836,845,854,864,869,890,910,920,936,945,957,972,982,995,1012,1020,1027,1043,1048,1055],"21":[2798,2808,2816,2839,2859,2885,2944,2975,3011,3043,3070,3110,3144,3163,3188,3209,3212,3213,3191,3190,3187],"22":[8212,8169,8127,8138,8185,8045,8064,8085,8109,8139,8196,8251,8289,8321,8351,8371,8372,8374,8368,8364,8318],"23":[3730,3690,3632,3596,3537,3479,3530,3587,3632,3677,3708,3758,3803,3822,3848,3858,3852,3856,3865,3860,3857],"24":[4450,4483,4514,4543,4571,4602,4620,4631,4641,4653,4663,4677,4693,4703,4714,4722,4690,4693,4673,4655,4644],"25":[280,285,289,292,296,300,309,315,317,325,330,340,349,354,361,366,366,364,365,370,374],"26":[3690,3699,3708,3718,3727,3735,3765,3787,3804,3827,3846,3874,3904,3931,3944,3955,3954,3956,3952,3953,3936],"27":[2545,2547,2548,2551,2555,2560,2552,2550,2537,2531,2523,2520,2522,2515,2509,2501,2490,2492,2465,2458,2443],"28":[543,548,552,554,557,563,568,571,571,576,577,582,586,587,590,593,594,595,594,593,592],"29":[596,604,610,618,625,633,648,659,666,678,684,695,705,710,717,721,725,728,729,729,732],"30":[2010,2050,2095,2131,2159,2185,2225,2253,2285,2325,2385,2428,2480,2520,2559,2590,2589,2587,2598,2623,2639]}],"pc":["p_pc",2006,{"0":[51722,60096,64491,66940,73854,81545,87174,94222,99306,105596,117130,127660,138258,161439,164889,183963,190308,200278,228167,238703],"1":[42141,47970,58656,62578,73007,85661,94843,103601,110792,115329,124118,130033,134691,101910,101614,113732,119235,122752,132143,135972],"2":[16681,19662,22986,24582,28668,33988,36670,39097,40273,40641,43574,46018,48548,47206,48564,54173,56995,59332,64352,66936],"3":[14498,17803,21503,21522,26284,31495,34073,35762,36136,36232,37112,44215,47970,48655,50528,64821,73675,73984,73769,74223],"4":[20524,26520,34871,39740,47351,58114,64372,68780,72472,72945,74356,66117,71222,71170,72062,85422,96474,102677,110011,112181],"5":[21914,26057,31739,35149,42353,50781,56766,62273,65635,65936,51349,54194,58852,58145,58872,65026,68775,72107,78236,80094],"6":[15720,19383,23522,26594,31593,38629,44032,48626,51989,53523,57053,58687,60178,47554,50800,55448,55347,57739,61689,64906],"7":[16255,18580,21740,22447,27076,33045,36482,39120,41351,42269,44011,46350,48652,41363,42635,47266,51096,51563,54102,55980],"8":[54864,62036,66920,69163,76073,82403,84886,90027,95901,102024,114431,124196,132280,153976,155768,173658,179907,190321,217140,228434],"9":[28525,33836,40015,44255,52842,61805,66974,73263,79024,84498,92703,102202,109782,117803,121231,137044,144390,150487,160694,167040],"10":[31240,36675,41406,43841,51706,58671,61600,65841,68825,72230,78380,84575,90327,98595,100620,113032,118496,125043,135565,141418],"11":[9996,12039,14448,16408,20449,25653,28807,32140,34791,36652,40531,44695,49463,61003,63426,70321,73603,76830,82694,86832],"12":[21237,25701,29852,33502,40052,46971,51677,56610,61445,65531,72026,79649,87658,102888,105818,116939,126830,129865,137920,143623],"13":[11146,13323,15901,17335,21253,26193,28939,32198,35093,37309,41196,44424,48725,54840,56871,65559,70922,71216,75862,80258],"14":[23603,27604,32936,35894,41106,47122,51632,56780,60782,64046,68577,72612,76051,70423,72151,81727,86003,90771,97575,102567],"15":[13172,16012,19180,20597,24447,28550,31169,33699,36360,38253,41554,45446,48805,54904,55435,59410,62106,60073,64888,68240],"16":[13360,16386,19858,22677,27896,34179,38559,42822,47149,50660,55672,60188,66604,77387,74440,86415,92059,95538,102832,107619],"17":[12139,14869,18147,20428,24719,29913,33641,37334,40932,43705,47661,51143,54908,59890,62900,69440,73598,75938,81225,84888],"18":[28534,33271,37638,39437,44736,50205,52363,56004,59589,62859,68562,74602,79446,86702,88210,98285,101905,106985,111146,113769],"19":[10121,12277,14652,16045,20219,25301,27886,30663,32992,35076,37893,37942,41308,42778,44309,49206,52164,54005,57071,59443],"20":[12559,14922,17693,19257,23826,28683,31728,34727,37723,39370,42620,46268,49458,53707,55131,63732,66617,72958,75903,77117],"21":[13939,16629,20490,22920,27596,34350,38552,42711,47118,51422,57413,62119,64573,74337,78170,86884,90674,94147,100903,105874],"22":[10610,12963,15495,17339,21177,26106,29566,32595,35126,36796,40049,44716,48980,55921,58126,64326,67777,71835,77333,81124],"23":[6305,7878,9855,10971,13119,16270,19256,22404,25356,28443,31548,35818,38837,43727,46267,50808,52321,54173,58685,61066],"24":[8929,10609,12570,13539,15751,19287,22288,25523,27576,29238,31667,34955,38061,49323,51975,57686,61716,64107,67612,70472],"25":[10292,11897,13592,15012,17029,19896,22469,25812,28686,31340,34370,38053,42038,47491,52345,56836,58427,65643,75235,81503],"26":[12840,15546,19700,21947,27133,33366,38278,42696,46363,46975,50258,56310,62382,65506,66292,75360,82864,85448,89915,92663],"27":[8942,10608,12421,13269,16112,19642,22149,24890,26980,26871,28556,29591,32742,34707,35995,41047,44968,47867,52825,55897],"28":[11888,14497,18420,19465,24115,29539,33249,37164,40163,41926,44392,44946,48853,50398,50819,56388,60725,63904,66568,69566],"29":[12098,15142,19608,21775,26862,32821,35827,38907,40954,42757,45955,49194,52370,52537,54528,62549,69781,72958,75484,77981],"30":[15001,17000,19797,19940,25034,29978,33521,37214,40232,39596,40098,44344,48796,53542,53593,61725,68552,73774,78660,81574]}],"inc":["p_inc",2014,{"0":[44489,48458,52530,57230,62361,67756,69434,75002,77415,81752,85415,89090],"1":[28832,31291,34074,37022,39506,42404,43854,47449,48976,51271,53581,55918],"2":[16647,18118,19725,21484,23446,25665,27136,29383,30867,32903,34665,36439],"3":[16538,17854,19049,20420,21990,23828,25214,27426,29178,30924,32441,33923],"4":[20559,22310,24127,26212,28376,30555,31497,34108,35921,38130,40077,41921],"5":[22820,24576,26040,27835,29701,31820,32738,35112,36089,37992,39844,41703],"6":[17520,18684,19967,21368,22798,24563,25751,27770,27975,29797,31318,32881],"7":[17404,18593,19838,21206,22726,24254,24902,27159,28346,29694,31269,32851],"8":[45966,49867,54305,58988,64183,69442,72232,78027,79610,84834,88366,91987],"9":[27173,29539,32070,35024,38096,41400,43390,47498,49862,52674,55415,57971],"10":[32658,35537,38529,42046,45840,49899,52397,57541,60302,63830,67013,70240],"11":[16796,18363,19998,21863,23984,26415,28103,30904,32745,34893,36782,38755],"12":[23331,25404,27608,30048,32644,35616,37202,40659,43118,45426,47857,50302],"13":[16734,18437,20110,22031,24080,26262,28017,30610,32419,34242,36007,37846],"14":[20864,22703,24685,26930,29205,31597,32886,35705,37560,39890,42077,44180],"15":[15695,17125,18443,20170,21964,23903,24810,26811,28222,29933,31552,33215],"16":[18283,20026,21787,23757,25814,28319,27881,30829,32914,35146,36947,38881],"17":[17622,19318,21115,23103,25241,27680,29380,31993,34036,35895,37679,39545],"18":[25685,27859,30296,33003,35810,39014,41029,44993,47065,49327,51474,53669],"19":[15557,16873,18305,19905,21485,23328,24562,26727,27981,29514,31125,32721],"20":[17476,18979,20653,22553,24579,26679,27904,30457,30957,33192,34829,36306],"21":[18352,20110,22034,24153,26386,28920,30824,33803,35666,37595,39713,41580],"22":[15749,17221,18808,20580,22461,24703,26522,29080,30679,32514,34325,36120],"23":[12371,13697,15121,16704,18430,20397,21795,23996,25508,27098,28561,30001],"24":[13772,15223,16720,18348,20084,22082,23295,25666,26937,28421,29932,31311],"25":[10730,12254,13639,15457,17286,19501,21744,24950,26675,28983,31358,33600],"26":[15837,17395,18874,20635,22528,24666,26226,28568,30116,32128,33905,35790],"27":[12185,13467,14670,16011,17488,19139,20335,22066,23273,25011,26612,28224],"28":[14374,15813,17302,19001,20757,22618,24037,25919,27000,28587,30117,31661],"29":[15907,17329,18832,20562,22400,24412,25735,27904,29599,31604,33355,35184],"30":[15097,16859,18355,19975,21500,23103,23845,26075,27063,28947,30899,32881]}],"urb":["p_urb",2011,{"0":[86.2,86.29,86.39,86.5,86.71,86.76,86.93,87.09,87.35,87.55,87.5,87.57,87.83,88.22,88.3],"1":[80.43,81.55,82.29,82.55,82.88,83.27,83.57,83.95,84.31,84.7,84.88,85.11,85.49,86.01,86.21],"2":[45.59,46.6,48.02,49.36,51.67,53.87,55.74,57.33,58.77,60.07,61.14,61.65,62.77,63.42,64.54],"3":[49.79,51.32,52.88,54.3,55.87,57.27,58.59,59.85,61.29,62.53,63.42,63.96,64.97,66.32,67.35],"4":[57.04,58.42,59.82,60.97,62.09,63.4,64.6,65.51,66.46,67.48,68.21,68.6,69.58,70.73,71.48],"5":[64.05,65.65,66.45,67.05,68.05,68.87,69.49,70.26,71.21,72.14,72.81,73.0,73.51,74.18,74.63],"6":[53.4,54.54,55.74,56.81,57.64,58.75,59.71,60.85,61.63,62.64,63.36,63.72,64.73,65.78,66.83],"7":[56.49,56.88,58.04,59.22,60.47,61.09,61.9,63.46,64.62,65.61,65.69,66.21,67.11,68.05,68.98],"8":[89.3,89.3,89.6,89.3,88.53,89.0,89.1,89.13,89.22,89.3,89.3,89.33,89.46,89.85,89.94],"9":[62.01,63.01,64.39,65.7,67.49,68.93,70.18,71.19,72.47,73.44,73.94,74.42,75.04,75.53,76.2],"10":[62.29,62.91,63.94,64.96,66.32,67.72,68.91,70.02,71.58,72.17,72.66,73.38,74.23,75.46,76.36],"11":[44.8,46.3,47.87,49.31,50.97,52.62,54.29,55.65,57.02,58.33,59.39,60.15,61.51,62.57,63.6],"12":[58.11,59.32,60.8,61.99,63.22,64.39,65.78,66.98,67.87,68.75,69.7,70.11,71.04,71.8,72.58],"13":[45.75,47.39,49.04,50.55,52.3,53.99,55.7,57.34,59.07,60.44,61.46,62.07,63.13,63.77,64.8],"14":[50.86,52.03,53.46,54.77,56.97,59.13,60.79,61.46,61.86,63.05,63.94,64.54,65.53,66.48,67.54],"15":[40.47,41.99,43.6,45.05,47.02,48.78,50.56,52.24,54.01,55.43,56.45,57.07,58.08,59.22,59.95],"16":[51.78,53.23,54.51,55.73,57.18,58.57,59.88,61.0,61.83,62.89,64.09,64.67,65.47,66.35,67.39],"17":[44.97,46.22,47.63,48.98,50.79,52.7,54.62,56.09,57.45,58.76,59.71,60.31,61.16,62.07,63.0],"18":[66.57,67.15,68.09,68.62,69.51,70.15,70.74,71.81,72.65,74.15,74.63,74.79,75.42,75.91,76.58],"19":[41.9,43.48,45.11,46.54,47.99,49.24,50.59,51.82,52.98,54.2,55.08,55.65,56.78,57.39,58.09],"20":[50.34,51.02,52.28,53.3,54.91,56.7,58.04,59.13,59.37,60.27,60.97,61.49,62.46,63.08,64.08],"21":[54.98,56.64,58.29,59.74,61.47,63.33,65.0,66.61,68.24,69.46,70.32,70.96,71.67,72.14,73.02],"22":[41.85,43.35,44.96,46.51,48.27,50.0,51.78,53.5,55.36,56.73,57.82,58.35,59.49,60.1,61.38],"23":[35.03,36.3,37.89,40.24,42.96,45.56,47.76,49.54,51.48,53.15,54.33,54.81,55.94,56.65,57.66],"24":[36.57,38.47,39.99,41.21,42.93,44.64,46.29,47.44,48.67,50.05,51.05,51.72,52.92,54.11,55.02],"25":[22.81,22.87,23.93,26.23,28.87,31.57,33.38,33.8,34.51,35.73,36.61,37.39,38.88,39.68,40.11],"26":[47.35,49.71,51.57,53.01,54.74,56.39,58.07,59.65,61.28,62.66,63.63,64.02,65.16,66.14,67.17],"27":[37.25,38.78,40.5,42.28,44.24,46.07,48.12,49.69,50.7,52.23,53.33,54.19,55.49,56.83,58.08],"28":[46.53,47.85,49.29,50.84,51.67,53.55,55.45,57.27,58.78,60.08,61.02,61.43,62.8,63.86,64.7],"29":[50.2,51.15,52.84,54.82,56.98,58.74,60.95,62.15,63.63,64.96,66.04,66.34,67.31,68.22,69.13],"30":[43.73,44.22,44.94,46.79,48.78,50.42,51.9,54.01,55.51,56.53,57.26,57.89,59.24,60.36,61.61]}],"gr":["p_gr",2011,{"0":[7.8,7.8,7.6,7.3,6.8,7.0,7.0,6.9,6.4,1.4,9.2,1.0,5.5,5.1,5.4],"1":[13.4,11.3,10.1,7.5,6.8,5.8,3.2,3.2,4.8,1.5,6.8,1.2,4.5,4.9,4.8],"2":[10.3,8.7,8.2,6.6,6.8,6.7,6.6,6.5,6.9,4.0,6.7,3.8,5.7,5.4,5.6],"3":[10.1,9.3,9.1,5.0,3.1,4.0,6.7,6.4,6.3,3.7,9.4,4.4,5.1,2.2,4.0],"4":[13.7,10.6,8.7,7.9,7.6,6.8,4.0,5.2,5.4,0.3,6.9,4.5,7.4,5.8,4.7],"5":[10.1,8.9,8.7,5.6,2.8,0.6,4.2,5.6,5.6,0.8,6.0,2.2,5.5,5.1,3.7],"6":[10.5,8.9,8.7,6.4,6.1,6.5,5.2,4.5,3.1,2.4,6.6,-1.9,6.5,4.2,5.0],"7":[11.0,8.6,7.5,5.3,5.4,4.3,5.8,4.3,4.1,1.0,6.2,2.8,2.8,3.2,4.2],"8":[8.1,7.5,7.9,7.2,7.0,7.1,7.2,6.9,6.3,2.0,8.7,0.2,5.3,4.9,5.4],"9":[10.9,10.2,9.7,8.6,8.5,7.6,7.0,6.5,6.0,3.8,9.1,2.7,5.9,5.7,5.3],"10":[8.7,8.1,8.3,7.7,8.0,7.7,7.8,7.3,7.0,3.8,8.9,3.4,6.2,5.5,5.5],"11":[13.2,11.1,10.2,9.2,8.6,8.6,8.4,7.8,7.4,3.7,8.2,3.3,5.8,5.8,5.5],"12":[12.3,11.5,10.9,9.9,8.8,8.2,7.9,8.1,7.5,3.2,8.3,4.2,4.5,5.4,5.0],"13":[12.3,10.9,10.1,9.7,9.0,8.8,8.6,8.5,7.9,3.8,8.9,4.3,4.2,5.1,5.2],"14":[10.7,9.7,9.4,8.5,7.8,7.5,7.5,6.5,5.4,3.6,8.5,4.0,6.1,5.6,5.5],"15":[12.0,10.1,9.0,8.9,8.3,8.4,7.6,7.6,6.8,1.1,5.9,2.4,4.2,5.1,5.6],"16":[14.0,11.1,10.2,9.7,8.5,8.2,7.8,7.6,7.3,-5.4,12.9,4.0,6.1,5.6,5.5],"17":[12.7,11.3,10.1,9.5,8.5,7.9,7.9,7.6,7.6,3.8,7.6,4.2,4.7,4.7,4.8],"18":[10.3,8.2,8.5,8.0,7.9,7.8,7.5,6.7,6.3,2.4,8.3,2.1,4.9,3.5,3.9],"19":[11.4,10.1,10.0,8.5,8.0,7.0,7.1,6.8,6.0,3.7,7.9,2.8,4.1,4.2,5.1],"20":[12.2,9.4,9.7,8.8,7.6,7.7,6.9,6.0,5.9,3.6,11.4,0.4,9.2,3.8,4.0],"21":[16.3,13.5,12.3,10.9,10.9,10.5,9.1,5.9,6.3,3.9,8.4,2.5,6.2,5.6,5.3],"22":[14.8,11.6,10.0,8.6,7.9,7.6,7.9,7.8,7.4,3.8,8.3,2.9,6.1,5.6,5.5],"23":[15.3,12.9,12.4,10.8,10.6,10.4,10.1,8.9,8.4,4.6,8.3,1.2,5.1,5.3,4.9],"24":[13.6,11.9,12.1,8.1,8.6,8.5,9.3,8.7,8.3,4.1,7.4,4.3,4.5,3.2,4.1],"25":[12.6,11.8,12.0,10.9,10.8,10.3,10.2,8.8,8.3,8.1,7.0,1.4,9.7,6.5,7.0],"26":[13.1,12.2,10.5,9.6,7.7,7.5,7.7,8.2,6.1,2.1,6.7,4.5,4.3,5.2,5.1],"27":[13.2,11.5,11.1,8.8,8.0,7.6,3.3,5.9,6.4,4.0,7.1,4.6,6.6,5.8,5.8],"28":[12.4,11.1,10.8,9.2,8.1,7.9,7.1,7.0,6.3,1.7,5.9,2.5,5.4,2.8,4.1],"29":[12.0,10.5,9.8,8.1,7.8,7.2,7.1,6.6,6.7,4.1,6.9,4.3,6.7,5.5,5.3],"30":[12.2,10.9,11.0,10.0,8.7,7.7,7.5,5.9,6.3,3.6,7.4,3.6,7.0,6.1,5.5]}],"pv_wage_np":["p_wage_np",2011,{"0":[75482,84742,93006,102268,111390,119928,131700,145766,166803,178178,194651,208977,218312,224608,232740],"1":[55658,61514,67773,72773,80090,86305,94534,100731,108002,114682,123528,129522,138007,142437,149507],"2":[35309,38658,41501,45114,50921,55334,63036,68717,72956,77323,82526,90745,94818,97046,102088],"3":[39230,44236,46407,48969,51803,53705,60061,65917,69551,74739,82413,90495,95025,97781,101538],"4":[41118,46557,50723,53748,57135,61067,66679,73835,80563,85310,90426,100990,108856,113172,117113],"5":[38154,41858,45505,48190,52332,56015,61153,67324,72891,79472,86062,92573,97330,99069,103673],"6":[33610,38407,42846,46516,51558,56098,61451,68533,73813,77995,83028,87222,94937,98418,102963],"7":[31302,36406,40794,44036,48881,52435,56067,60780,68416,74554,80369,88235,95750,99007,104712],"8":[75591,78673,90908,100251,109174,119935,129795,140400,149377,171884,191844,212476,229337,239557,250196],"9":[45487,50639,57177,60867,66196,71574,78267,84688,96527,103621,115133,121724,125102,129220,134969],"10":[45162,50197,56571,61572,66668,73326,80750,88883,99654,108645,122309,128825,133045,137239,141902],"11":[39352,44601,47806,50894,55139,59102,65150,74378,79037,85854,93861,98649,103688,105416,109374],"12":[38588,44525,48538,53426,57628,61973,67420,74316,81814,88149,98071,103803,108520,112377,116510],"13":[33239,38512,42473,46218,50932,56136,61429,68573,73725,78182,83766,87972,92794,95750,99446],"14":[37618,41904,46998,51825,57270,62539,68081,73593,81446,87749,94768,102247,107131,108131,112857],"15":[33634,37338,38301,42179,45403,49505,55495,63174,67268,70239,74872,77627,84156,86199,91023],"16":[36128,39846,43899,49838,54367,59831,65912,73777,79303,85052,96994,101388,109227,108795,114094],"17":[34586,38971,42726,47117,52357,58241,63690,70221,74316,79122,85438,91413,97015,97170,102468],"18":[45060,50278,53318,59481,65788,72326,79183,88636,98889,108045,118133,124916,131418,135395,143284],"19":[33032,36386,41391,45424,52982,57878,63821,70606,76479,82751,88170,92066,96184,96547,100818],"20":[36244,39485,44971,49882,57600,61663,67727,75885,82227,86609,97471,104802,114572,117433,120853],"21":[39430,44498,50006,55588,60543,65545,70889,78928,86559,93816,101670,107008,113653,117546,121162],"22":[37330,42339,47965,52555,58915,63926,69419,77686,83367,88559,96741,101800,110160,110177,115697],"23":[36102,41156,47364,52772,59701,66279,71795,78316,83298,89228,94487,95410,102010,103867,108193],"24":[34004,37629,42447,46101,52564,60450,69106,75701,86585,93133,98730,103128,106769,110206,113558],"25":[49464,51705,57773,61235,97849,103232,108817,116015,118118,121005,140355,154929,165004,161694,165649],"26":[38143,43073,47446,50535,54994,59637,65181,71983,78361,83520,90996,98843,106969,111921,116605],"27":[32092,37679,42833,46960,52942,57575,63374,70695,73607,79730,84500,90870,99124,101173,107376],"28":[41370,46483,51393,57084,61090,66589,75701,85379,90929,101401,109346,115949,121457,122787,127551],"29":[42703,47436,50476,54858,60380,65570,70298,78384,83947,97438,105266,114631,117681,120355,125972],"30":[38238,44576,49064,53471,60117,63739,67932,75457,79421,86343,94281,101764,112305,116329,120806]}],"pv_rd":["p_rd",2011,{"0":[5.76,5.95,6.08,5.95,6.01,5.96,5.64,6.17,6.31,6.44,6.53,6.83,6.22,6.58,7.1],"1":[2.63,2.8,2.98,2.96,3.08,3.0,2.47,2.62,3.28,3.44,3.66,3.49,3.48,3.44,3.47],"2":[0.82,0.92,1.0,1.06,1.18,1.2,1.33,1.39,1.61,1.75,1.85,2.0,2.0,2.04,2.09],"3":[1.01,1.09,1.23,1.19,1.04,1.03,0.95,1.05,1.12,1.2,1.12,1.07,1.14,1.22,1.24],"4":[0.59,0.64,0.7,0.69,0.76,0.79,0.82,0.75,0.86,0.93,0.93,0.9,0.91,0.95,1.04],"5":[1.64,1.57,1.65,1.52,1.27,1.69,1.84,1.82,2.04,2.19,2.18,2.14,2.15,2.24,2.3],"6":[0.84,0.92,0.92,0.95,1.01,0.94,0.86,0.76,1.27,1.3,1.39,1.43,1.51,1.61,1.74],"7":[1.02,1.07,1.15,1.07,1.05,0.99,0.92,0.83,1.08,1.26,1.31,1.37,1.39,1.51,1.63],"8":[3.11,3.37,3.6,3.66,3.73,3.82,3.93,4.16,4.0,4.17,4.21,4.44,3.99,4.35,4.55],"9":[2.17,2.38,2.51,2.54,2.57,2.66,2.63,2.7,2.79,2.93,2.95,3.12,3.22,3.36,3.48],"10":[1.85,2.08,2.18,2.26,2.36,2.43,2.45,2.57,2.68,2.88,2.94,3.11,3.08,3.22,3.36],"11":[1.4,1.64,1.85,1.89,1.96,1.97,2.09,2.16,2.03,2.28,2.34,2.56,2.62,2.76,2.86],"12":[1.26,1.38,1.44,1.48,1.51,1.59,1.69,1.8,1.78,1.92,1.98,2.04,2.14,2.18,2.26],"13":[0.83,0.88,0.94,0.97,1.04,1.13,1.28,1.41,1.55,1.68,1.7,1.74,1.85,1.95,1.99],"14":[1.86,2.04,2.15,2.19,2.27,2.34,2.41,2.15,2.1,2.3,2.34,2.49,2.53,2.64,2.74],"15":[0.98,1.05,1.11,1.14,1.18,1.23,1.31,1.4,1.46,1.64,1.73,1.86,2.0,2.01,2.03],"16":[1.65,1.73,1.81,1.87,1.9,1.86,1.97,2.09,2.09,2.31,2.32,2.33,2.48,2.56,2.61],"17":[1.19,1.3,1.33,1.36,1.43,1.5,1.68,1.81,1.98,2.15,2.23,2.41,2.53,2.62,2.7],"18":[1.96,2.17,2.32,2.37,2.47,2.56,2.61,2.78,2.88,3.14,3.22,3.42,3.48,3.6,3.78],"19":[0.69,0.75,0.75,0.71,0.63,0.65,0.77,0.71,0.79,0.78,0.81,0.83,0.83,0.87,0.92],"20":[0.41,0.48,0.47,0.48,0.46,0.54,0.52,0.56,0.56,0.66,0.73,1.0,1.18,1.38,1.67],"21":[1.28,1.4,1.39,1.42,1.57,1.72,1.88,2.01,1.99,2.11,2.16,2.36,2.44,2.48,2.54],"22":[1.4,1.47,1.52,1.57,1.67,1.72,1.72,1.81,1.87,2.17,2.26,2.14,2.21,2.32,2.3],"23":[0.64,0.61,0.59,0.6,0.59,0.63,0.71,0.82,0.86,0.91,0.92,0.99,0.98,1.02,1.12],"24":[0.63,0.67,0.68,0.67,0.8,0.89,0.96,1.05,0.95,1.0,1.04,1.08,1.13,1.17,1.14],"25":[0.19,0.25,0.29,0.26,0.3,0.19,0.22,0.25,0.26,0.23,0.29,0.33,0.28,0.29,0.27],"26":[1.99,1.99,2.14,2.07,2.18,2.19,2.1,2.18,2.27,2.42,2.35,2.35,2.49,2.61,2.62],"27":[0.97,1.07,1.07,1.12,1.22,1.22,1.19,1.18,1.26,1.22,1.26,1.29,1.27,1.27,1.3],"28":[0.75,0.69,0.65,0.62,0.48,0.54,0.68,0.6,0.69,0.71,0.8,0.8,0.79,0.85,0.9],"29":[0.73,0.78,0.81,0.87,0.88,0.95,1.13,1.23,1.45,1.52,1.56,1.57,1.59,1.73,1.78],"30":[0.5,0.53,0.54,0.53,0.56,0.59,0.52,0.53,0.47,0.45,0.49,0.51,0.59,0.67,0.78]}],"pv_old":["p_old",2011,{"0":[8.82,8.6,8.58,8.55,10.65,11.74,12.5,11.25,11.45,13.3,14.23,15.12,15.86,16.48,17.02],"1":[9.77,10.46,11.46,11.68,10.29,11.36,11.29,10.92,12.08,14.75,15.92,17.01,17.91,18.57,19.22],"2":[8.17,9.09,9.17,9.32,10.17,10.91,11.8,12.69,13.15,13.92,14.92,15.64,16.24,16.46,16.79],"3":[7.77,7.97,7.97,8.52,9.19,8.7,8.99,10.32,11.0,12.9,13.68,14.48,15.2,15.79,16.18],"4":[6.89,7.87,8.55,9.33,9.56,9.44,10.84,9.85,10.2,13.05,13.84,14.69,15.45,16.04,16.67],"5":[10.77,9.94,10.22,12.16,12.87,13.22,14.08,14.98,15.92,17.42,18.8,20.02,21.06,21.9,22.8],"6":[8.7,7.74,9.66,10.17,10.91,10.85,12.2,12.37,13.29,15.61,16.71,17.75,18.65,19.41,20.32],"7":[7.99,8.84,8.94,9.39,10.84,11.94,12.14,12.21,13.78,15.61,16.78,17.82,18.81,19.41,20.33],"8":[7.87,9.01,10.64,9.68,12.82,12.96,14.26,14.95,16.26,16.28,17.45,18.67,19.56,20.25,20.82],"9":[10.82,11.5,12.25,12.06,12.69,13.5,13.93,14.3,15.08,16.2,17.04,17.87,18.46,18.78,18.99],"10":[8.57,8.75,9.2,9.62,11.27,11.64,12.48,12.99,14.03,13.27,14.17,14.91,15.41,15.72,16.04],"11":[10.48,10.32,10.53,10.42,11.18,11.47,13.0,13.2,13.97,15.01,15.44,15.79,15.87,15.69,15.64],"12":[7.67,8.59,8.16,7.59,9.01,9.95,9.52,9.49,10.0,11.1,11.54,12.19,12.63,12.95,13.21],"13":[7.62,8.09,9.0,9.24,9.06,9.6,9.76,9.73,10.15,11.89,12.41,13.03,13.49,13.89,14.24],"14":[10.75,10.51,10.98,11.47,11.66,11.65,12.94,15.16,15.84,15.13,15.92,16.72,17.43,17.73,18.07],"15":[8.8,8.82,8.93,8.76,9.85,10.08,10.84,11.06,11.6,13.49,13.99,14.55,14.89,15.04,15.13],"16":[10.11,10.76,9.91,10.25,11.23,11.57,12.23,12.49,13.07,14.59,15.42,16.29,16.95,17.29,17.37],"17":[10.48,11.11,10.57,10.87,11.22,11.89,12.17,12.49,13.14,14.81,15.47,16.12,16.46,16.68,16.82],"18":[6.56,6.98,7.24,8.27,7.37,7.69,7.75,8.26,8.58,8.58,9.12,9.6,9.96,10.19,10.28],"19":[9.54,9.33,9.29,9.54,9.76,9.69,9.75,10.03,10.17,12.2,12.59,13.13,13.81,13.97,14.05],"20":[6.88,7.27,8.15,7.66,8.44,8.25,8.19,8.21,9.32,10.43,10.81,11.29,11.69,11.85,12.02],"21":[12.42,12.9,13.25,14.12,13.29,13.97,14.28,14.47,15.35,17.08,17.76,18.3,18.91,18.87,18.79],"22":[12.03,11.81,12.76,13.99,12.94,13.7,13.93,14.99,15.74,16.93,17.58,18.12,18.46,18.44,18.4],"23":[9.1,9.16,9.28,9.22,9.48,9.62,9.95,11.34,11.58,11.56,11.76,12.12,12.82,12.9,12.9],"24":[7.69,7.76,8.01,8.72,8.41,8.38,8.4,9.57,9.88,10.75,11.27,11.67,11.95,12.07,12.22],"25":[4.82,5.41,5.17,5.5,5.71,4.98,5.79,5.68,6.02,5.67,5.81,5.9,6.09,6.3,6.44],"26":[8.49,9.28,9.83,10.61,10.35,10.74,11.1,11.16,12.05,13.32,14.0,14.68,15.23,15.68,16.16],"27":[8.91,9.24,8.89,8.93,9.36,9.95,10.33,11.32,11.52,12.58,13.04,13.43,13.65,13.63,13.73],"28":[5.93,7.01,7.15,7.1,7.1,7.22,7.9,7.58,8.54,8.68,9.89,10.22,10.46,10.58,10.65],"29":[5.47,6.63,7.08,6.78,7.36,7.78,8.46,8.99,9.51,9.62,10.05,10.43,10.5,10.64,10.77],"30":[6.61,6.8,6.37,6.87,7.13,7.23,7.28,7.16,8.07,7.76,8.08,8.39,8.69,8.86,9.09]}],"pv_elec":["p_elec",2011,{"0":[4123,4263,4345,4362,4371,4656,4862,5209,5324,5207,5633,5859,6215,6360,6635],"1":[5266,5314,5556,5596,5583,5607,5647,6123,6347,6313,7116,7244,7708,7957,8416],"2":[4138,4247,4469,4536,4330,4435,4656,4942,5185,5277,5759,5843,6423,6752,7252],"3":[4626,4967,5174,5161,4930,5111,5668,6162,6463,6704,7484,7818,8306,8737,9355],"4":[7544,8175,8871,9856,10402,10685,11879,13814,15104,16189,16477,17875,20108,21746,23032],"5":[4253,4341,4596,4674,4565,4703,4944,5353,5606,5680,6073,6055,6356,6702,6997],"6":[2303,2349,2437,2515,2481,2578,2761,2996,3165,3322,3532,3608,3960,4082,4387],"7":[2106,2206,2287,2363,2435,2565,2706,2896,3025,3156,3459,3660,3844,3968,4182],"8":[5751,5693,5821,5571,5708,6035,6190,6341,6330,6343,7032,7035,7453,7989,8414],"9":[5388,5675,6077,6086,6164,6539,6913,7266,7407,7523,8363,8696,9193,9954,10438],"10":[5658,5705,6022,6007,5986,6425,6850,7286,7442,7522,8478,8842,9379,10198,10869],"11":[2047,2278,2554,2645,2731,2981,3179,3519,3782,3981,4444,4891,5248,5878,6123],"12":[4055,4143,4403,4740,4671,4921,5229,5665,5830,5985,6797,6925,7383,7957,8462],"13":[1869,1939,2116,2274,2426,2633,2873,3167,3402,3602,4124,4385,4481,4836,5131],"14":[3776,3917,4198,4320,5202,5434,5429,6051,6162,6847,7261,7435,7854,8236,8618],"15":[2819,2893,3035,3038,2977,3069,3230,3471,3404,3419,3679,3956,4155,4408,4634],"16":[2526,2613,2815,2853,2855,3005,3171,3505,3739,3674,4271,4537,4633,5044,5346],"17":[1967,2045,2158,2166,2189,2259,2386,2631,2809,2904,3249,3381,3457,3623,3768],"18":[4151,4239,4330,4601,4585,4757,4956,5164,5392,5516,6217,6211,6704,7172,7481],"19":[2401,2468,2626,2753,2785,2813,2960,3457,3842,4058,4451,4397,4860,5179,5489],"20":[2107,2337,2536,2714,2896,3021,3162,3345,3590,3617,3986,4055,4657,4963,5186],"21":[2460,2445,2717,2865,2864,2993,3187,3548,3654,3708,4177,4370,4538,5070,5230],"22":[2174,2267,2407,2480,2439,2555,2666,2961,3162,3427,3912,4117,4433,4806,4936],"23":[2694,2941,3120,3212,3180,3326,3663,3888,4017,4116,4521,4523,4616,4924,5310],"24":[2611,2845,3149,3291,3088,3020,3283,3574,3849,4292,4545,5094,5364,5986,6307],"25":[781,891,972,1059,1238,1469,1689,1964,2171,2256,2760,3260,3704,4215,4727],"26":[2620,2825,3036,3213,3184,3516,3844,4069,4857,4408,5606,5997,6196,6578,6826],"27":[3613,3899,4219,4323,4348,4224,4619,5120,5128,5493,5991,6026,6637,7095,7362],"28":[9915,10574,11844,12610,11414,11001,11764,12589,12175,12544,14457,15509,17124,17751,18028],"29":[11312,11351,12245,12630,12898,12863,13976,15051,15191,14437,16017,17206,19039,19068,19967],"30":[3805,5143,6786,8244,9173,9626,10362,10746,11292,12037,13362,13474,14739,16214,16859]}],"pv_cereal":["p_cereal",2011,{"0":[1193100,1115800,944600,626100,610900,516800,399300,329700,277400,293500,364500,437700,456200,564000,584400],"1":[1612200,1619300,1764700,1769900,1830800,1986000,2099400,2073600,2211700,2263300,2484300,2540300,2527100,2670300,2757900],"2":[32374100,33308100,34742500,34688900,35058100,36456300,36745100,35248600,35669000,36177100,36647000,36970200,36259900,37235400,37521000],"3":[11760400,12569600,13044300,13275300,12583700,13105500,12800600,12932200,12667700,13312500,13341400,13803700,13934100,13856300,14044500],"4":[22212800,24017900,27482800,28330600,30121600,29601200,29308400,31978300,32618200,32816000,35290900,35291100,35720000,36709000,37686300],"5":[20282100,21154400,22995800,18156600,21347000,22599800,22612800,21316400,23757100,22834900,24853200,24319600,25104600,24432200,25167700],"6":[30760100,33323300,36599100,37035600,38792700,40541500,40439700,35338100,37694500,36985500,39516400,39825800,40869700,41644200,42507300],"7":[54911400,59704400,64985900,67976800,70379000,67547900,66097100,67476100,66529800,65769000,71043900,67734900,68370900,70755700,72706200],"8":[1336900,1335700,1266500,1247000,1238500,1109900,992500,1031800,953500,910700,936900,953300,1016500,981200,1048100],"9":[32383100,33154200,33405400,34391800,35131000,34666500,35362100,35725300,36120400,36316500,36496200,36725700,36955600,37086200,37145200],"10":[6135900,5743300,5345500,5340200,5148300,4989200,5134300,5357400,5285700,5360500,5474000,5468900,5674600,5770000,5871800],"11":[31823800,34112200,34266000,37143700,39622900,38524300,39077400,38893300,39349600,39018800,39736100,39799800,40266700,40591400,40678200],"12":[4783300,4602000,4498000,4368900,4190300,3992600,4063000,4126700,4037600,4081700,4102000,4110900,4124200,4161000,4233800],"13":[20389400,20749600,21201900,21588600,21731100,21601000,21459400,21121700,20721700,20762600,21001200,20627700,21019600,20987300,21329600],"14":[44882000,46308800,46977300,48385300,50024300,52028900,52592200,51907600,52036300,52760700,53368100,53745800,54826500,55376200,55384500],"15":[55247100,57209500,58598300,59895600,63317500,63604100,63828900,64834100,65288500,66317600,63453300,65826000,64097600,65129600,65430500],"16":[22754700,23667000,24680300,25344200,27926200,26777300,27160300,27040400,25795800,25813600,26118800,25914900,26186100,26249000,26283900],"17":[28437600,29229400,28550500,29475700,29718800,29377500,29551500,28915400,28467800,28769300,29320500,28800400,29198800,29301400,29533800],"18":[11399500,11622600,10770700,11116100,10976400,10964500,11019800,10875400,11316200,11585100,11657100,11726000,11629400,11897400,11940300],"19":[12988900,13530300,13738200,13763600,13572100,13479300,12979800,12959300,12591100,12908200,13066800,13121600,13123600,13191600,13184800],"20":[1469700,1559000,1498200,1427600,1371600,1307500,1232400,1307000,1265100,1262500,1271100,1279100,1281200,1238000,1232800],"21":[7576500,7535300,7535200,7446400,7458100,7584600,7564000,7535900,7505700,7537300,7613800,7563900,7657900,7681500,7755500],"22":[26755600,26893900,27543100,27347100,27796200,28221400,28318100,28309000,28253500,28368500,28794400,28147500,29041600,29519400,29753200],"23":[6527100,8695100,7853400,8651900,8925100,9746900,9506000,7392300,7189300,7045200,7565800,7755500,7912600,8291900,8493000],"24":[13575800,14213100,14683000,15168800,15196300,15400200,15680900,15817200,15794000,15875000,16055800,16135400,16286000,16534800,16500200],"25":[910200,921600,934400,952200,979600,1013100,1020100,1015300,1019400,1007400,1038800,1056600,1073700,1114600,1134300],"26":[10834300,11318300,10955400,10727300,11055500,11551800,10743200,11030900,11081000,11500400,11325700,11563700,11665200,12045300,12014400],"27":[7716700,8485300,8736500,9160600,9382400,9086000,8893100,9185200,9230300,9421800,9710800,10048500,10143100,10277700,10295500],"28":[629500,660100,659100,685500,683800,678500,649300,639500,692000,720600,753900,762000,827400,818400,825400],"29":[3121400,3307400,3274700,3327600,3339000,3343400,3331200,3533900,3314500,3373000,3312800,3393400,3450500,3535800,3490900],"30":[13832200,14923800,16972500,17200000,18675200,15261900,14543500,14788200,14962900,15574100,17041400,17793600,20729500,22640400,23672100]}]},ZH=false,FX=7.1875,Y1=2025;const X=window.__PVD;
const SR={};for(const l in DT){if(!LENS[l])continue;const[k,y0,d]=DT[l];SR[l]={k,y0,d}}
const usd=v=>'$'+Math.round(v).toLocaleString('en-US'),wan=v=>(v/1e4).toFixed(2)+'万';
const U={pv_pop:v=>X.fmt('p_pop',v),pc:v=>ZH?wan(v):usd(v),inc:v=>ZH?wan(v):usd(v),urb:v=>v.toFixed(1)+'%'},un=l=>U[l]||(v=>X.fmt(SR[l].k,v));
const at=(l,i,y)=>{const s=SR[l].d[i],v=s?s[y-SR[l].y0]:null;return v==null?null:!ZH&&(l==='pc'||l==='inc')?v/FX:v};
const $=i=>document.getElementById(i),isTl=()=>document.body.classList.contains('tl'),rec=()=>typeof REC!=='undefined'&&REC,act=()=>isTl()&&level==='prov'&&!!SR[lens]&&!rec();
// 颜色标准：全部年份合在一起取 2%–98%，各年同一把尺子
for(const l in SR){const a=[];for(const i in SR[l].d)for(let y=SR[l].y0;y<=Y1;y++){const v=at(l,i,y);if(v!=null)a.push(v)}a.sort((x,y)=>x-y);SR[l].lo=a[Math.floor(a.length*.02)];SR[l].hi=a[Math.floor(a.length*.98)];SR[l].log=['pv_pop','pc','inc','pv_wage_np','pv_elec','pv_cereal'].includes(l)}
let cur=null,sv=null;const KS=['t','val','col','pmin','pmax','pnorm','unit','log'];
function swap(){const w=act()?lens:null;if(w===cur)return false;if(cur){Object.assign(LENS[cur],sv);cur=null}if(w){const L=LENS[w],R=SR[w],g=R.log?Math.log:x=>x;sv={};KS.forEach(k=>sv[k]=L[k]);cur=w;
 const nm=v=>Math.max(0,Math.min(1,(g(v)-g(R.lo))/(g(R.hi)-g(R.lo))));Object.assign(L,{t:S.t[w],pmin:R.lo,pmax:R.hi,log:R.log,pnorm:nm,unit:un(w),val:c=>c&&c.isProv?at(w,c.idx,yr):null,col:q=>{const t=TER[q];if(t<=1||t===12)return TCOL[t];const p=PROV[q],v=p>=0?at(w,p,yr):null;return v==null?'#3a3f47':ramp(L.ramp,nm(v))}})}return true}
window.__tlMin=()=>act()?SR[lens].y0:0;window.__flagV=p=>{if(!act())return null;const v=at(lens,p.idx,yr);return v==null?'—':un(lens)(v)};
const warn=(l,y)=>l==='pv_pop'&&y<=2010?S.pop0:l==='pv_old'&&(y===2020||y===2021)?S.old:l==='pv_rd'&&y===2019?S.rd:l==='pc'&&y<=2010?S.pop0:l==='pc'&&[2014,2019,2024].includes(y)?S.cen.replace('{y}',y):'';
const nt=$('tmNote'),nt0=nt?nt.textContent:'';function note(){if(!nt)return;if(cur){const w=warn(cur,yr);nt.innerHTML=(w?`<span style="color:#ffb38a">${w}</span><br>`:'')+S.n[cur]}else if(nt.textContent!==nt0)nt.textContent=nt0}
// 排行榜：跟图层走的页签本来就读 LENS；人均 GDP 有自己的页签，这里按当年重排。标题带年份
const _b=board;board=function(){swap();const r=_b.apply(this,arguments);if(!cur||!(bk==='lens'||bk===cur))return r;const u=un(cur);if(bk===cur)blist.innerHTML=PVm.map(p=>[p,at(cur,p.idx,yr)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]).map(([p,v],i)=>`<li data-p="${p.idx}"><span class="n">${i+1}</span><span class="c">${p.short}</span><span class="v">${u(v)}</span></li>`).join('');
 const h=$('btitle');h.textContent=h.textContent.replace(/ · \d{4}$/,'')+' · '+yr;return r};
const lg=$('legend');const _lg=legend;legend=function(){const ch=swap();if(ch&&isTl()){const m=cur?SR[cur].y0:level==='prov'?2000:2019;tlR.min=m;if(yr<m){yr=m;tlY.textContent=yrBig.textContent=yr}tlR.value=yr}const r=_lg.apply(this,arguments);if(ch)board();note();
 if(cur&&lg.children[3])lg.children[3].innerHTML=S.lev;else if(!isTl()&&(SR[lens]||lens==='gdp')&&!(typeof GAME!=='undefined'&&GAME)){const b=document.createElement('button');b.className='ptL';b.textContent=S.go.replace('{a}',lens==='gdp'?2000:SR[lens].y0);b.onclick=e=>{e.stopPropagation();open2()};lg.appendChild(b)}return r};
const open2=y=>{if(level!=='prov')setLevel('prov');tlOn(true);setYear(y||(cur?SR[cur].y0:2000))};
// 开时间轴：正看着有历年数据的图层就留在这个图层，否则照旧切到 GDP
const _on=tlOn;tlOn=function(on){if(!on||!SR[lens]||rec())return _on.apply(this,arguments);T('时间轴',{图层:lens});if(level!=='prov')setLevel('prov');document.body.classList.add('tl');$('tlBtn').classList.add('on');legend();setYear(yr)};
// 时间轴开着时换图层：有历年数据的接着看，没有的就收起时间轴；切回城市级也只有 GDP 有历年
function follow(){if(!isTl()||rec())return;if(SR[lens]){if(level!=='prov')setLevel('prov');setYear(yr)}else if(lens!=='gdp'&&lens!==was)_on(false)}
let was=lens;$('lens').addEventListener('click',e=>{const b=e.target.closest('button[data-l]');if(!b||['wd','hsr'].includes(b.dataset.l))return;setTimeout(()=>{if(lens!==was){tlStop();follow()}was=lens},0)});
const _sl=setLevel;setLevel=function(l){const r=_sl.apply(this,arguments);if(l!=='prov'&&isTl()&&SR[lens]&&!rec())_on(false);return r};
// 链接：y=年份
const _sh=stateHash;stateHash=function(){const h=_sh.apply(this,arguments);return isTl()&&level==='prov'&&yr<Y1&&!rec()&&!/^#game=/.test(h)?(h?h+'&':'#')+'y='+yr:h};
const _ah=applyHash;applyHash=function(){let y=0;try{y=+(decodeURIComponent(location.hash).match(/[#&]y=(\d{4})\b/)||[])[1]||0}catch(e){}const r=_ah.apply(this,arguments);if(y>=2000&&y<=Y1&&(SR[lens]||lens==='gdp'))open2(y);return r};
const st=document.createElement('style');st.textContent='#legend .ptL{display:block;margin-top:6px;padding:0;border:0;background:none;color:#8fc0f5;font:inherit;font-size:12px;cursor:pointer;text-align:left}#legend .ptL:hover{text-decoration:underline}#legend.mini .ptL{display:none}body.tl #dnChip,body.tl #liveBtn,body.tl #wxBtn,body.tl #aqBtn,body.tl #eqBtn,body.tl #dnPop{display:none!important}';document.head.appendChild(st);
window.__pt={SR,raw:f=>{const w=cur;if(w)Object.assign(LENS[w],sv);cur=null;try{return f()}finally{swap()}},at,un,open:open2,cur:()=>cur,yr:()=>yr,lens:()=>lens,level:()=>level};legend();
}catch(e){console.warn('provtime',e)}})();

;(()=>{try{const st=document.createElement('style');st.textContent="@media (max-width:900px),(max-width:1000px) and (max-height:480px),(max-width:1000px) and (orientation:portrait){\n#lens .lg{font-size:var(--lgz,10.5px)!important;flex:1 1 auto!important}\n#langSw{font-size:12.5px!important}#langSw a{padding:7px 10px!important}\n#gs{font-size:11px!important;line-height:14px;right:10px;top:55px!important;opacity:.92!important}\n#rankBtn,#advBtn,#ctySw,#globeSw,#fpBtn,#pnBtn{height:36px;box-sizing:border-box;align-items:center;font-size:13px!important}\n#rankBtn{top:calc(58px + var(--gs,14px))!important}#advBtn{top:calc(100px + var(--gs,14px))!important;display:flex}\n#ctySw,#globeSw,#fpBtn,#pnBtn{top:calc(58px + var(--gs,14px))!important;width:38px;min-width:38px!important;padding:0!important;margin:0!important;font-size:15px!important;display:flex;justify-content:center}\n#ctySw{right:142px!important}#globeSw{right:98px!important}#fpBtn{right:54px!important}#pnBtn{right:10px!important}\n#fpBar{top:calc(142px + var(--gs,14px))!important;width:calc(100vw - 20px);max-width:none!important;box-sizing:border-box}\n#shareBtn,#gameBtn{height:34px;min-width:38px}#search{height:34px;box-sizing:border-box;min-width:76px!important}\nbody:not(.rec) #yrBig{top:calc(94px + var(--gs,14px))!important}\n#gs a{white-space:nowrap}\n#tlPlay,#tlX{min-width:34px;min-height:34px}\n#tl{flex-wrap:wrap}#growNote{flex:0 0 100%;margin-top:0!important;order:9}\n#tmNote{bottom:calc(68px + var(--tlh,60px))!important}body.tl #langSw{bottom:calc(74px + var(--tlh,60px) + var(--tnh,0px))!important}\n}\n@media (max-width:1000px) and (max-height:480px){\nhtml body #panel#panel{left:auto!important;right:8px!important;top:56px!important;bottom:8px!important;width:min(380px,50vw)!important;height:auto!important;max-height:none!important;z-index:30}\nhtml body #board#board{left:8px!important;right:auto!important;top:56px!important;bottom:8px!important;width:min(360px,50vw)!important;max-height:none!important;border-radius:12px;overflow:auto;z-index:30}\nhtml body #board#board ol{max-height:none!important}\nhtml body #advP#advP{left:8px;right:auto;width:min(400px,56vw);top:56px;bottom:8px;max-height:none;z-index:30}\n#advBtn{top:calc(58px + var(--gs,14px))!important;left:calc(18px + var(--rkw,92px))!important}\nhtml body #legend#legend{bottom:78px!important;max-height:calc(100vh - 196px);overflow:auto}#langSw{bottom:78px!important}\nbody.tl #legend#legend{bottom:calc(74px + var(--tlh,60px))!important;max-height:calc(100vh - 250px)}\n}";document.head.appendChild(st);
const lgs=()=>{const A=[...document.querySelectorAll('#lens .lg span')];if(!(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth))||!A.length)return;for(const z of [12.5,12,11.5,11,10.5]){document.documentElement.style.setProperty('--lgz',z+'px');if(A.every(a=>a.scrollWidth<=a.clientWidth))break}};
let _lr=0;const lgq=()=>{if(!_lr)_lr=requestAnimationFrame(()=>{_lr=0;lgs()})};lgq();setTimeout(lgs,1200);setTimeout(lgs,4500);addEventListener('resize',lgs);{const L=document.getElementById('lens');if(L)new MutationObserver(lgq).observe(L,{childList:true,subtree:true})}

const gs=document.getElementById('gs');const f=()=>{if(gs&&(innerWidth<=900||innerWidth<=1000&&(innerHeight<=480||innerHeight>=innerWidth)))document.documentElement.style.setProperty('--gs',Math.min(42,gs.offsetHeight||0)+'px')};f();setTimeout(f,1500);addEventListener('resize',f);const rk=document.getElementById('rankBtn'),k=()=>{if(rk&&rk.offsetWidth)document.documentElement.style.setProperty('--rkw',rk.offsetWidth+'px')};k();setTimeout(k,1500);addEventListener('resize',k);
{let o=innerWidth>innerHeight;addEventListener('resize',()=>{const n=innerWidth>innerHeight;if(n===o)return;o=n;if(innerWidth<=1000&&Math.abs(view.s*0.6/view.min-1)<.05)setTimeout(()=>{fit();draw()},60)})}   // 转屏后重新居中（没放大过才动）
const tl=document.getElementById('tl'),tn=document.getElementById('tmNote');const h=()=>{const d=document.documentElement.style;d.setProperty('--tlh',(tl?tl.offsetHeight:0)+'px');d.setProperty('--tnh',(tn&&tn.offsetHeight?tn.offsetHeight+4:0)+'px')};if(tl&&window.ResizeObserver){const O=new ResizeObserver(h);O.observe(tl);if(tn)O.observe(tn)}
}catch(e){console.warn('mobfix',e)}})();

})();
