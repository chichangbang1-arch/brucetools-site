const D=window.MAPDATA;
(function(){
if(D.enc){const U=a=>{const r=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];r.push([x,y])}return r};D.prefLines=D.prefLines.map(rs=>rs.map(U));D.nationLines=D.nationLines.map(U);D.jdLines.forEach(o=>o.p=U(o.p));D.provLines.forEach(o=>o.rings=o.rings.map(U));D.rail.forEach(o=>o.pts=U(o.pts));D.rivers.forEach(o=>o.pts=U(o.pts));D.enc=0}
const M=D.meta,R=M.hexR,HW=Math.sqrt(3)*R,VH=1.5*R,COLS=M.cols,ROWS=M.rows,N=COLS*ROWS;
function b64(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
const TER=b64(D.terrain,Uint8Array),ELV=b64(D.elev,Uint16Array),PREF=b64(D.pref,Int16Array),PROV=b64(D.prov,Int8Array);
const TC=M.terrainCodes;
const TNAME={0:'海洋',1:'近海',2:'平原农田',3:'草原',4:'丘陵',5:'森林',6:'热带雨林',7:'荒漠戈壁',8:'高原草甸',9:'山地',10:'雪山冰川',11:'湖泊',12:'境外',13:'湿地'};
const TCOL={0:'#1d3f5e',1:'#2c6a8a',2:'#9cbf5c',3:'#b9c779',4:'#8fa45a',5:'#4f8a43',6:'#2f7a46',7:'#dcc58e',8:'#b8b18c',9:'#8d8170',10:'#e6edf1',11:'#3f8fbf',12:'#2a2f37',13:'#6f9a78'};
const cities=D.cities.filter(c=>c.kind!=='county');
const prefCity=new Array(D.prefs.length).fill(null);cities.forEach(c=>prefCity[c.prefIdx]=c);
cities.forEach(c=>{c.tech=(c.sy||0)+(c.gx||0);c.cult=(c.a5||0)+(c.wh||0)+(c.mc||0);c.pc=(c.gdp&&c.pop)?c.gdp*1e8/(c.pop*1e4):null;const p=D.prefs[c.prefIdx];c.area=p.areaKm2;c.dens=(c.pop&&c.area)?c.pop*1e4/c.area:null;c.meanElev=p.meanElev});
function rankBy(k){const a=cities.filter(c=>c[k]!=null).sort((x,y)=>y[k]-x[k]);a.forEach((c,i)=>c['rk_'+k]=i+1);return a}
const byG=rankBy('gdp'),byP=rankBy('pop'),byPC=rankBy('pc'),byT=rankBy('tech'),byC=rankBy('cult'),byI=rankBy('inc');
// five-axis percentile scores
cities.forEach(c=>{c.ax_food=c.food;c.ax_prod=c.prod;c.ax_gold=c.serv!=null?c.serv:(c.gdp!=null?c.gdp*0.5:null);c.ax_tech=c.tech*10+(c.sy||0)*5+(c.pat?Math.log10(c.pat)*4:0)+(c.gdp||0)/1e5;c.ax_cult=c.cult*10+(c.wd?c.wd.length:0)*3+(c.wh||0)*5});
const AX=[['food','食物','#9cd16b'],['prod','生产','#e8945a'],['gold','金币','#f2c94c'],['tech','科技','#6cc3f0'],['cult','文化','#c99cf0']];
AX.forEach(([k])=>{const a=cities.filter(c=>c['ax_'+k]!=null).map(c=>c['ax_'+k]).sort((x,y)=>x-y);const n=a.length;cities.forEach(c=>{const v=c['ax_'+k];if(v==null){c['pc_'+k]=null;return}let lo=0,hi=n;{let l=0,r=n;while(l<r){const m=(l+r)>>1;if(a[m]<v)l=m+1;else r=m}lo=l}{let l=0,r=n;while(l<r){const m=(l+r)>>1;if(a[m]<=v)l=m+1;else r=m}hi=l}c['pc_'+k]=Math.round(100*(lo+(hi-lo)/2)/n)})});
const apOf=c=>(D.airports||[]).filter(a=>a.c===cities.indexOf(c)).sort((a,b)=>a.k-b.k);
function ghSVG(c){const v=c.isProv?[0,1,2,3,4,5].map(i=>c.cities.reduce((a,x)=>a+(x.gh?x.gh[i]:0),0)).concat([c.cities.reduce((a,x)=>a+(x.gh?x.gdp:0),0)]):c.gh.concat([c.gdp]);const S=260,H0=110,mx=Math.max(...v);let g='';
 v.forEach((x,i)=>{const bw=26,gap=(S-7*bw)/8,X=gap+i*(bw+gap),h=Math.max(2,x/mx*(H0-30)),Y=H0-14-h;const cur=(2019+i)===yr;g+=`<rect x="${X}" y="${Y}" width="${bw}" height="${h}" rx="3" fill="${cur?'#ffd86b':'rgba(242,201,76,.45)'}"/><text x="${X+bw/2}" y="${H0-2}" text-anchor="middle" font-size="10" fill="#9aa3a8">${String(2019+i).slice(2)}</text>`;if(i===0||i===6||cur)g+=`<text x="${X+bw/2}" y="${Y-4}" text-anchor="middle" font-size="9.5" fill="#e9dcc0">${x>=10000?(x/10000).toFixed(2)+'万':Math.round(x)}</text>`});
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
function cityType(c){const v=AX.map(([k,n])=>[n,c['pc_'+k]??0]);const avg=v.reduce((a,b)=>a+b[1],0)/5;const top=[...v].sort((a,b)=>b[1]-a[1]);
 if(avg>=85)return['全能型','五项都在全国前列'];const T={食物:'粮仓型',生产:'工业型',金币:'商贸型',科技:'科创型',文化:'文旅型'};
 if(top[0][1]-top[1][1]<6&&top[1][1]>=70)return[T[top[0][0]].slice(0,2)+T[top[1][0]].slice(0,2)+'型',`${top[0][0]}、${top[1][0]}突出`];return[T[top[0][0]],`${top[0][0]}最强，${top[4][0]}偏弱`]}
// ---------- province aggregates ----------
let level='city';
const pshort=n=>n.replace(/(壮族|回族|维吾尔)?自治区$|省$|市$|特别行政区$/,'');
const PV=D.provNames.map((n,i)=>({idx:i,name:n,short:pshort(n),isProv:true,cities:[]}));const pvByName={};PV.forEach(p=>pvByName[p.name]=p);
cities.forEach(c=>{const p=pvByName[c.prov];if(p)p.cities.push(c)});
PV.forEach(p=>{const cs=p.cities;const sum=k=>{let t=0,n=0;cs.forEach(c=>{if(c[k]!=null){t+=c[k];n++}});return n?t:null};
 p.gdp=sum('gdp');p.pop=sum('pop');p.food=sum('food');p.prod=sum('prod');p.serv=sum('serv');p.area=sum('area');
 ['sy','gx','a5','wh','mc'].forEach(k=>p[k]=cs.reduce((a,c)=>a+(c[k]||0),0));p.tech=p.sy+p.gx;p.cult=p.a5+p.wh+p.mc;p.wdN=cs.reduce((a,c)=>a+(c.wd?c.wd.length:0),0);
 p.pc=(p.gdp&&p.pop)?p.gdp*1e8/(p.pop*1e4):null;p.dens=(p.pop&&p.area)?p.pop*1e4/p.area:null;
 const wavg=k=>{let t=0,w=0;cs.forEach(c=>{if(c[k]!=null&&c.pop){t+=c[k]*c.pop;w+=c.pop}});return w?t/w:null};p.inc=wavg('inc');p.urb=wavg('urb');
 p.cap=cs.find(c=>c.capital)||cs.slice().sort((a,b)=>(b.gdp||0)-(a.gdp||0))[0];
 const tf=(p.food||0)+(p.prod||0)+(p.serv||0);p.sc=tf>0?[p.food/tf*100,p.prod/tf*100,p.serv/tf*100]:null;
 p.ax_food=p.food;p.ax_prod=p.prod;p.ax_gold=p.serv!=null?p.serv:(p.gdp?p.gdp*0.5:null);p.ax_tech=p.tech*10+p.sy*5+(p.gdp||0)/1e5;const PT=(D.provTech||{})[p.short];if(PT){p.pat=PT[0];p.patG=PT[1];p.rd=PT[2];p.rdi=PT[3];p.techCnt=p.tech;p.tech=p.pat||0;p.ax_tech=Math.log10(p.pat||1)*10+Math.log10(p.rd||1)*10}p.ax_cult=p.cult*10+p.wdN*3+p.wh*5});
// official provincial totals (2025): GDP 亿元 from provincial statistics (via zh.wikipedia list), 常住人口 万人 from provincial 2025 bulletins
const PROV_OFF={广东:[145846.76,12859],江苏:[142351.5,8518],山东:[103197.5,10043],浙江:[94545,6701],四川:[67665.34,8318],河南:[66632.79,9744],湖北:[62660.9,5811],福建:[60199.45,4190],上海:[56708.71,2485.41],湖南:[55308.65,6492],安徽:[52989,6082],北京:[52073,2180],河北:[49305.2,7354],陕西:[36551.1,3936],江西:[36020,4474],重庆:[33757.93,3187.26],辽宁:[33182.9,4131],云南:[32765.78,4644],广西:[29727.45,4989],内蒙古:[26710.3,2374],山西:[25495.68,3424.01],贵州:[23562.17,3857],新疆:[21462,2639],天津:[18539.82,null],黑龙江:[16878.1,3001],吉林:[14973.88,null],甘肃:[13697.5,2443],海南:[8108.85,1055],宁夏:[5696.49,732],青海:[4121.84,592],西藏:[3031.89,null]};
PV.forEach(p=>{const o=PROV_OFF[p.short];if(!o)return;p.gdpCity=p.gdp;p.gdp=o[0];if(o[1])p.pop=o[1];p.pc=p.gdp*1e8/(p.pop*1e4);p.dens=p.area?p.pop*1e4/p.area:null;p.off=true;p.ax_gold=p.serv!=null?p.serv*(p.gdp/(p.gdpCity||p.gdp)):p.gdp*0.5;p.ax_food=p.food!=null?p.food*(p.gdp/(p.gdpCity||p.gdp)):null;p.ax_prod=p.prod!=null?p.prod*(p.gdp/(p.gdpCity||p.gdp)):null});
const PVm=PV.filter(p=>p.cities.length>1||['北京市','天津市','上海市','重庆市'].includes(p.name));
['food','prod','gold','tech','cult'].forEach(k=>{const a=PVm.filter(p=>p['ax_'+k]!=null).map(p=>p['ax_'+k]).sort((x,y)=>x-y);const n=a.length;PV.forEach(p=>{const v=p['ax_'+k];if(v==null){p['pc_'+k]=null;return}let lo=a.filter(x=>x<v).length,hi=a.filter(x=>x<=v).length;p['pc_'+k]=Math.round(100*(lo+(hi-lo)/2)/n)})});
const pvRank=k=>{const a=PVm.filter(p=>p[k]!=null).sort((x,y)=>y[k]-x[k]);a.forEach((p,i)=>p['rk_'+k]=i+1);return a};
const pvG=pvRank('gdp'),pvP=pvRank('pop'),pvPC=pvRank('pc'),pvT=pvRank('tech'),pvC=pvRank('cult');
const provRank={};byG.forEach(c=>{provRank[c.prov]=(provRank[c.prov]||0)+1;c.provRk=provRank[c.prov]});
// terrain composition per pref
const comp=D.prefs.map(()=>new Uint32Array(14));for(let k=0;k<N;k++){const p=PREF[k];if(p>=0)comp[p][TER[k]]++}
// hex index of each city
function hexAt(x,y){let j=Math.round((y-M.miny)/VH);let best=-1,bd=1e9;for(let jj=j-1;jj<=j+1;jj++){if(jj<0||jj>=ROWS)continue;const off=(jj&1)?HW/2:0;const i=Math.round((x-M.minx-off)/HW);for(let ii=i-1;ii<=i+1;ii++){if(ii<0||ii>=COLS)continue;const cx=M.minx+ii*HW+off,cy=M.miny+jj*VH;const d=(cx-x)**2+(cy-y)**2;if(d<bd){bd=d;best=jj*COLS+ii}}}return best}
function hc(k){const j=(k/COLS)|0,i=k-j*COLS;return[M.minx+i*HW+((j&1)?HW/2:0),M.miny+j*VH]}
function nbrs(k){const j=(k/COLS)|0,i=k-j*COLS,o=j&1;const d=o?[[1,0],[-1,0],[0,-1],[1,-1],[0,1],[1,1]]:[[1,0],[-1,0],[-1,-1],[0,-1],[-1,1],[0,1]];const r=[];for(const[a,b]of d){const ii=i+a,jj=j+b;if(ii>=0&&ii<COLS&&jj>=0&&jj<ROWS)r.push(jj*COLS+ii)}return r}
// urban hexes
const URB=new Uint8Array(N);
cities.forEach(c=>{const k=hexAt(c.x,c.y);c.hex=k;if(k<0)return;let rad=c.pop>=1500?2:c.pop>=600?1:0;if(c.kind==='sar'&&c.short!=='台湾')rad=c.short==='香港'?1:0;if(c.short==='台湾')rad=0;
 let ring=[k];URB[k]=2;for(let r=0;r<rad;r++){const nx=[];ring.forEach(h=>nbrs(h).forEach(n=>{if(!URB[n]&&TER[n]!==0&&TER[n]!==1&&TER[n]!==12){URB[n]=1;nx.push(n)}}));ring=nx}});
// ---------- stats ----------
const fmtW=v=>v>=10000?(v/10000).toFixed(2)+'亿':Math.round(v).toLocaleString()+'万';
const fmtG=v=>v>=10000?(v/10000).toFixed(2)+'万亿':Math.round(v).toLocaleString()+'亿';
const cityN=cities.filter(c=>c.kind!=='sar').length;
document.getElementById('sCity').textContent=cityN;
document.getElementById('sPop').textContent=fmtW(cities.reduce((s,c)=>s+(c.kind==='sar'?0:(c.pop||0)),0));
document.getElementById('sGdp').textContent=fmtG(cities.reduce((s,c)=>s+(c.kind==='sar'?0:(c.gdp||0)),0));
let landHex=0;for(let k=0;k<N;k++)if(PREF[k]>=0)landHex++;document.getElementById('sHex').textContent=landHex.toLocaleString();
// ---------- color ramps ----------
function lerp(a,b,t){return a+(b-a)*t}
function ramp(stops,t){t=Math.max(0,Math.min(1,t));const n=stops.length-1,i=Math.min(n-1,Math.floor(t*n)),f=t*n-i;const a=stops[i],b=stops[i+1];return`rgb(${lerp(a[0],b[0],f)|0},${lerp(a[1],b[1],f)|0},${lerp(a[2],b[2],f)|0})`}
const R_GOLD=[[58,40,20],[120,80,25],[190,135,40],[240,195,80],[255,240,170]];
const R_POP=[[30,40,70],[60,60,130],[140,70,150],[220,90,110],[255,170,90],[255,235,170]];
const R_PC=[[40,30,60],[80,50,110],[50,110,140],[70,170,120],[200,220,90],[255,250,180]];
const R_EL=[[60,120,70],[140,170,90],[210,200,120],[190,150,100],[150,110,90],[200,190,190],[250,250,255]];
let yr=2025;const gAt=c=>(c.isProv?(yr<2025?c.cities.reduce((a,x)=>a+((x.gh?x.gh[yr-2019]:0)||0),0):c.gdp):((yr<2025&&c.gh)?c.gh[yr-2019]:c.gdp));
const cagr=c=>{if(c.isProv){const a=c.cities.reduce((s,x)=>s+(x.gh?x.gh[0]:0),0),b=c.cities.reduce((s,x)=>s+(x.gh?x.gdp:0),0);return a>0?(Math.pow(b/a,1/6)-1)*100:null}return(c.gh&&c.gh[0]>0&&c.gdp)?(Math.pow(c.gdp/c.gh[0],1/6)-1)*100:null};
const R_HP=[[45,40,70],[90,60,130],[150,70,140],[210,90,110],[245,150,90],[255,225,140]];
const R_TMP=[[60,90,200],[90,160,220],[170,215,210],[245,225,140],[240,150,80],[200,60,50]];
const R_RAIN=[[200,170,110],[215,205,150],[160,205,170],[80,170,190],[40,110,190],[30,50,150]];
const R_GR=[[150,40,40],[200,110,60],[220,190,110],[150,200,110],[60,170,110],[30,120,160]];
const LENS={
 terrain:{t:'地形',col:k=>TCOL[TER[k]]},
 gdp:{t:'GDP（金币产出）',val:c=>gAt(c),log:true,ramp:R_GOLD,unit:v=>fmtG(v)},
 hp:{t:'房价（二手住宅均价，元/㎡）',val:c=>c.isProv?null:(c.hp!=null?c.hp:(c.hpBand?6200:null)),log:true,ramp:R_HP,unit:v=>(v/10000).toFixed(1)+'万'},
 tmp:{t:'年均气温（℃）',val:c=>c.isProv?null:(c.clim?c.clim[0]:null),log:false,ramp:R_TMP,unit:v=>v.toFixed(1)+'℃',neg:true},
 pre:{t:'年降水量（毫米）',val:c=>c.isProv?null:(c.clim?c.clim[1]:null),log:true,ramp:R_RAIN,unit:v=>Math.round(v)+'mm'},
 gr:{t:'GDP 年均名义增速 2019→2025',val:c=>cagr(c),log:false,ramp:R_GR,unit:v=>v.toFixed(1)+'%'},
 density:{t:'人口密度（人/平方公里）',val:c=>c.dens,log:true,ramp:R_POP,unit:v=>Math.round(v).toLocaleString()},
 pc:{t:'人均GDP（元）',val:c=>c.pc,log:false,ramp:R_PC,unit:v=>(v/10000).toFixed(1)+'万'},
 food:{t:'食物（第一产业增加值，农林牧渔）',val:c=>c.food,log:true,ramp:[[40,45,20],[90,110,30],[150,175,50],[205,220,90],[245,250,180]],unit:v=>fmtG(v)},
 prod:{t:'生产（第二产业增加值，工业+建筑）',val:c=>c.prod,log:true,ramp:[[45,30,25],[110,55,30],[180,90,40],[230,140,60],[255,215,150]],unit:v=>fmtG(v)},
 tech:{t:'科技（双一流高校 + 国家级高新区 数量）',val:c=>c.tech||null,log:true,ramp:[[30,40,70],[40,90,150],[60,160,210],[150,230,255],[235,250,255]],unit:v=>level==='prov'?(v/10000).toFixed(1)+'万件专利':Math.round(v)+' 个'},
 cult:{t:'文化（5A景区 + 世界遗产 + 历史文化名城 数量）',val:c=>c.cult||null,log:true,ramp:[[50,25,45],[110,40,90],[180,70,120],[235,130,120],[255,220,170]],unit:v=>Math.round(v)+' 个'},
 inc:{t:'城镇居民人均可支配收入（元/年）',val:c=>c.inc,log:false,ramp:R_PC,unit:v=>(v/10000).toFixed(1)+'万'},
 urb:{t:'城镇化率（%）',val:c=>c.urb,log:false,ramp:R_POP,unit:v=>Math.round(v)+'%'},
 elev:{t:'海拔（米）',col:k=>{if(TER[k]<=1)return TCOL[TER[k]];if(TER[k]===12)return TCOL[12];return ramp(R_EL,Math.pow(ELV[k]*10/6000,0.8))}},
};
for(const key of['gdp','density','pc','food','prod','tech','cult','inc','urb','gr','hp','tmp','pre']){const L=LENS[key];const vs=cities.map(L.val).filter(v=>v!=null&&(key==='gr'||key==='tmp'||v>0)).sort((a,b)=>a-b);L.min=vs[Math.floor(vs.length*0.02)];L.max=vs[Math.min(vs.length-1,Math.floor(vs.length*0.98))];if(key==='tech'||key==='cult'){L.min=1;L.max=vs[vs.length-1]}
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
 if(W<=760){const cs=D.cities.filter(c=>c.lat>17.5);const xs=cs.map(c=>c.x),ys=cs.map(c=>c.y);const x0=Math.min(...xs)-230,x1=Math.max(...xs)+170,y0=Math.min(...ys)-150,y1=Math.max(...ys)+120;view.s=Math.min((W-16)/(x1-x0),(H-200)/(y1-y0));view.cx=(x0+x1)/2;view.cy=(y0+y1)/2+90/view.s;view.min=view.s*0.6}}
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
 for(const col in groups){g.fillStyle=col;g.beginPath();for(const k of groups[col]){const[x,y]=hc(k);hexPath(g,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,1.04)}g.fill()}
 // subtle grid inside china
 g.strokeStyle='rgba(0,0,0,0.10)';g.lineWidth=0.5;g.beginPath();for(let k=0;k<N;k++){if(PREF[k]<0)continue;const[x,y]=hc(k);hexPath(g,(x-M.minx+HW/2)*BS,(y-M.miny+R)*BS,BS,1)}g.stroke();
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
function drawCity(k,x,y,hs){ctx.save();const n=URB[k]===2?7:4;for(let i=0;i<n;i++){const ox=(rnd(k,i)-0.5)*hs*1.0,w=hs*(0.16+rnd(k,i+1)*0.12),h=hs*(0.25+rnd(k,i+2)*(URB[k]===2?0.75:0.4));const oy=hs*0.35+(rnd(k,i+3)-0.5)*hs*0.3;
  ctx.fillStyle=i%2?'#e8dcc2':'#cdbb98';ctx.fillRect(x+ox-w/2,y+oy-h,w,h);ctx.fillStyle='#8a7350';ctx.fillRect(x+ox,y+oy-h,w/2,h);ctx.fillStyle='rgba(255,230,150,.7)';for(let r=1;r<4;r++)if(h>hs*0.3)ctx.fillRect(x+ox-w*0.3,y+oy-h+r*h/4,w*0.2,Math.max(1,hs*0.03))}
 ctx.restore()}
// ---------- draw ----------
let raf=0;function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
function poly(rings,close){for(const r of rings){ctx.moveTo(sx(r[0][0]),sy(r[0][1]));for(let i=1;i<r.length;i++)ctx.lineTo(sx(r[i][0]),sy(r[i][1]));if(close)ctx.closePath()}}
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#1d3f5e';ctx.fillRect(0,0,W,H);
 const s=view.s;const L=(lens==='hsr')?'terrain':lens;
 if(s<1.3){const c=getCache(L);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,sx(M.minx-HW/2),sy(M.miny-R),c.width/BS*s,c.height/BS*s)}
 else{const x0=wx(-HW*s),x1=wx(W+HW*s),y0=wy(-R*s*2),y1=wy(H+R*s*2);const j0=Math.max(0,Math.floor((y0-M.miny)/VH)),j1=Math.min(ROWS-1,Math.ceil((y1-M.miny)/VH));const i0=Math.max(0,Math.floor((x0-M.minx)/HW)-1),i1=Math.min(COLS-1,Math.ceil((x1-M.minx)/HW));
  const groups={};for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;const col=URB[k]&&L==='terrain'?'#b9a585':LENS[L].col(k);(groups[col]||(groups[col]=[])).push(k)}
  for(const col in groups){ctx.fillStyle=col;ctx.beginPath();for(const k of groups[col]){const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1.01)}ctx.fill()}
  ctx.strokeStyle='rgba(0,0,0,0.16)';ctx.lineWidth=1;ctx.beginPath();for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(PREF[k]<0)continue;const[x,y]=hc(k);hexPath(ctx,sx(x),sy(y),s,1)}ctx.stroke();
  if(L==='terrain'&&R*s>9){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(TER[k]===12)continue;const[x,y]=hc(k);deco(k,sx(x),sy(y),s)}}
  else if(R*s>9){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*COLS+i;if(URB[k]){const[x,y]=hc(k);drawCity(k,sx(x),sy(y),R*s)}}}
 }
 drawRivers(L);
 // prefecture borders
 if(s>0.9){ctx.strokeStyle='rgba(255,245,220,.22)';ctx.lineWidth=0.8;ctx.setLineDash([3,3]);ctx.beginPath();D.prefLines.forEach(r=>poly(r,true));ctx.stroke();ctx.setLineDash([])}
 if(s>1.25){if(!CTY)loadCounties();else drawCounties(s)}
 if(showAP||lens==='ap')drawAirports(s);
 // province borders
 ctx.strokeStyle='rgba(20,15,8,.55)';ctx.lineWidth=Math.min(5,Math.max(2,s*3.2));ctx.beginPath();D.provLines.forEach(p=>poly(p.rings,true));ctx.stroke();
 ctx.strokeStyle='rgba(245,230,190,.75)';ctx.lineWidth=Math.min(2,Math.max(1,s*1.4));ctx.beginPath();D.provLines.forEach(p=>poly(p.rings,true));ctx.stroke();
 // national border
 ctx.strokeStyle='rgba(120,20,20,.55)';ctx.lineWidth=Math.min(12,Math.max(5,s*10));ctx.beginPath();poly(D.nationLines,true);ctx.stroke();
 ctx.strokeStyle='#e0b85a';ctx.lineWidth=Math.min(4,Math.max(2,s*3));ctx.beginPath();poly(D.nationLines,true);ctx.stroke();
 {const T=D.jdLines.filter(o=>o.t===1).map(o=>o.p),O=D.jdLines.filter(o=>o.t!==1).map(o=>o.p);ctx.lineCap='round';ctx.strokeStyle='rgba(120,20,20,.7)';ctx.lineWidth=Math.min(7,Math.max(3.2,s*6));ctx.beginPath();poly(T,false);ctx.stroke();ctx.strokeStyle='#e0b85a';ctx.lineWidth=Math.min(4,Math.max(1.8,s*3));ctx.beginPath();poly(T,false);ctx.stroke();
  ctx.setLineDash([Math.max(4,s*8),Math.max(3,s*5)]);ctx.strokeStyle='#e0b85a';ctx.lineWidth=Math.min(2.5,Math.max(1.2,s*2));ctx.beginPath();poly(O,false);ctx.stroke();ctx.setLineDash([])}
 // HSR
 if(showHSR||lens==='hsr')drawRail();
 // labels: provinces at low zoom
 if(s<0.9&&!(level==='prov'&&s<0.75)){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.max(11,Math.min(18,s*40))}px "Noto Serif SC","Songti SC",serif`;D.provLines.forEach(p=>{const c=provCenter[p.name];if(!c)return;const X=sx(c[0]),Y=sy(c[1]);ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.strokeText(p.name.replace(/(省|市|自治区|维吾尔|壮族|回族|特别行政区)/g,''),X,Y+22);ctx.fillStyle='rgba(255,244,214,.85)';ctx.fillText(p.name.replace(/(省|市|自治区|维吾尔|壮族|回族|特别行政区)/g,''),X,Y+22)})}
 if(sel){const c=sel;const[x,y]=hc(c.hex);ctx.strokeStyle=sel2?'#f2c94c':'#fff3c4';ctx.lineWidth=3;ctx.beginPath();hexPath(ctx,sx(x),sy(y),s,1.3);ctx.stroke()}
 if(selP){const pl=D.provLines.find(p=>p.name===selP.name);if(pl){ctx.save();ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=7;ctx.beginPath();poly(pl.rings,true);ctx.stroke();ctx.strokeStyle='#ffe28a';ctx.lineWidth=3;ctx.beginPath();poly(pl.rings,true);ctx.stroke();ctx.restore()}}
 if(sel2){const[x,y]=hc(sel2.hex);ctx.strokeStyle='#5ec8f5';ctx.lineWidth=3;ctx.beginPath();hexPath(ctx,sx(x),sy(y),s,1.3);ctx.stroke()}
 if(GAME&&GAME.hide){flagRects=[]}else if(level==='prov'&&view.s<0.75&&!sel)drawProvFlags();else drawFlags();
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
 [['rgba(18,45,72,'+(dim?.35:.55)+')',1.0,1.9],[dim?'rgba(80,150,210,.6)':'#4b97d3',0,1],[dim?'rgba(170,215,245,.35)':'rgba(170,215,245,.75)',0,0.35]].forEach(([col,add,mul])=>{ctx.strokeStyle=col;groups.forEach((g,i)=>{if(!g.length)return;const w=wOf(i+1)*mul+add;if(w<0.4)return;ctx.lineWidth=w;ctx.beginPath();g.forEach(r=>{ctx.moveTo(sx(r.pts[0][0]),sy(r.pts[0][1]));for(let k=1;k<r.pts.length;k++)ctx.lineTo(sx(r.pts[k][0]),sy(r.pts[k][1]))});ctx.stroke()})});
 if(s>0.17){ctx.textAlign='center';ctx.textBaseline='middle';const placed=[];const lim=s<0.35?3:s<0.7?4:s<1.2?6:9;const sp=s<0.7?200:300;const fs=Math.round(Math.max(12,Math.min(17,11+s*2)));ctx.font=`italic 600 ${fs}px "Noto Serif SC","Songti SC",serif`;
  const accN={};D.rivers.forEach(r=>{if(!r.n||r.r>lim)return;let acc=accN[r.n]??sp*0.6;for(let k=1;k<r.pts.length;k++){const x0=sx(r.pts[k-1][0]),y0=sy(r.pts[k-1][1]),x1=sx(r.pts[k][0]),y1=sy(r.pts[k][1]);const d=Math.hypot(x1-x0,y1-y0);acc+=d;if(acc<sp)continue;acc=0;const X=(x0+x1)/2,Y=(y0+y1)/2;if(X<20||X>W-20||Y<60||Y>H-60)continue;if(placed.some(p=>Math.hypot(p[0]-X,p[1]-Y)<(p[2]===r.n?sp*0.8:60)))continue;placed.push([X,Y,r.n]);let ang=Math.atan2(y1-y0,x1-x0);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;ctx.save();ctx.translate(X,Y);ctx.rotate(ang);const off=-wOf(r.r)-7;ctx.lineWidth=3;ctx.strokeStyle='rgba(10,30,50,.75)';ctx.strokeText(r.n,0,off);ctx.fillStyle='#c6e6ff';ctx.fillText(r.n,0,off);ctx.restore()}accN[r.n]=acc})}
 ctx.restore()}
const provCenter={};{const acc={};for(let k=0;k<N;k++){const p=PROV[k];if(p<0)continue;const[x,y]=hc(k);const a=acc[p]||(acc[p]=[0,0,0]);a[0]+=x;a[1]+=y;a[2]++}for(const p in acc){provCenter[D.provNames[p]]=[acc[p][0]/acc[p][2],acc[p][1]/acc[p][2]]}}
// ---------- flags ----------
const fscore=c=>(c.national?1e9:0)+(c.gdp||0)*(c.capital?2.2:1)*(c.kind==='sar'?0.0:1)+(c.kind==='sar'?30000:0);const flagOrder=cities.slice().sort((a,b)=>fscore(b)-fscore(a));const wdOrder=flagOrder.filter(c=>c.wd&&c.wd.length).concat(flagOrder.filter(c=>!(c.wd&&c.wd.length)));
let flagRects=[];
function drawFlags(){const s=view.s;flagRects=[];const occ=[];const lim=(s<0.32?40:s<0.6?90:s<1.1?180:400)*(showWD?1.6:1);let n=0;
 const fs=Math.round(Math.max(11,Math.min(15,9+s*3)));ctx.textBaseline='middle';
 const _ord=(showWD?wdOrder:flagOrder);const _pri=[sel,sel2].filter(Boolean);for(const c of _pri.concat(_ord.filter(x=>!_pri.includes(x)))){if(n>=lim)break;const X=sx(c.x),Y=sy(c.y);if(X<-120||X>W+120||Y<-40||Y>H+40)continue;
  const name=c.short;ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;const nw=ctx.measureText(name).width;
  const badge=c.pop?(c.pop>=1000?(c.pop/1000).toFixed(1)+'千万':Math.round(c.pop)+'万'):'—';ctx.font=`600 ${fs-3}px sans-serif`;const bw=ctx.measureText(badge).width+12;
  const h=fs+9,hasW=c.wd&&c.wd.length>0,mw=hasW?h-1:0,w=bw+nw+16+(c.capital?12:0)+mw;const x0=X-w/2,y0=Y-h-6;const tagOn=hasW&&(showWD||s>0.9);let tagT='',tagW=0;if(tagOn){tagT=c.wd.slice(0,s>1.6?2:1).map(t=>t[0]+' '+t[1]).join('  ');ctx.font=`600 ${fs-2}px sans-serif`;tagW=ctx.measureText(tagT).width+14}const extra=(tagOn?17:0)+(s>1.6&&c.gdp?16:0);
  const rect=[Math.min(x0,X-tagW/2)-2,y0-2,Math.max(x0+w,X+tagW/2)+2,y0+h+2+extra];if(occ.some(o=>!(rect[2]<o[0]||rect[0]>o[2]||rect[3]<o[1]||rect[1]>o[3])))continue;occ.push(rect);n++;
  // pin
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.arc(X,Y,3.5,0,7);ctx.fill();ctx.fillStyle=c.capital?'#ffe08a':'#e9dcc0';ctx.beginPath();ctx.arc(X,Y,2.4,0,7);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X,Y-2);ctx.lineTo(X,y0+h);ctx.stroke();
  // body
  const g=ctx.createLinearGradient(0,y0,0,y0+h);const cap=c.national?['#7a1d1d','#4a0f0f']:c.capital?['#3f3216','#261d0b']:c.kind==='sar'?['#20323f','#142430']:['#1f2c38','#131c25'];g.addColorStop(0,cap[0]);g.addColorStop(1,cap[1]);
  ctx.fillStyle=g;rr(x0,y0,w,h,h/2);ctx.fill();ctx.strokeStyle=c.capital||c.national?'#e9c46a':'rgba(217,178,95,.7)';ctx.lineWidth=1.2;rr(x0,y0,w,h,h/2);ctx.stroke();
  // badge
  ctx.fillStyle=c.national?'#e9c46a':'#3d6a86';rr(x0+3,y0+3,bw,h-6,(h-6)/2);ctx.fill();ctx.fillStyle=c.national?'#3a0d0d':'#e8f4fb';ctx.font=`600 ${fs-3}px sans-serif`;ctx.textAlign='center';ctx.fillText(badge,x0+3+bw/2,y0+h/2+0.5);
  ctx.fillStyle='#f6ecd3';ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;ctx.textAlign='left';ctx.fillText(name,x0+bw+10,y0+h/2+0.5);
  if(c.capital){ctx.fillStyle='#ffd866';ctx.font=`${fs-2}px sans-serif`;ctx.fillText('★',x0+bw+12+nw,y0+h/2)}
  if(hasW){const cx=x0+w-mw/2-2,cy=y0+h/2,rad=mw/2+1;ctx.fillStyle='#2a1a06';ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.fill();ctx.strokeStyle='#f2c94c';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.stroke();ctx.font=`${Math.round(mw*0.72)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;ctx.textAlign='center';ctx.fillText(c.wd[0][0],cx,cy+1)}
  if(tagOn){const ty=y0+h+2;ctx.fillStyle='rgba(58,36,6,.92)';rr(X-tagW/2,ty,tagW,15,7.5);ctx.fill();ctx.strokeStyle='rgba(242,201,76,.8)';ctx.lineWidth=1;rr(X-tagW/2,ty,tagW,15,7.5);ctx.stroke();ctx.fillStyle='#ffe7a3';ctx.font=`600 ${fs-2}px sans-serif`;ctx.textAlign='center';ctx.fillText(tagT,X,ty+8)}
  if(s>1.6&&c.gdp){const gy=tagOn?17:0;const t='GDP '+fmtG(gAt(c));ctx.font=`600 ${fs-3}px sans-serif`;const tw=ctx.measureText(t).width+12;ctx.fillStyle='rgba(40,28,8,.9)';rr(X-tw/2,y0+h+2+gy,tw,14,7);ctx.fill();ctx.fillStyle='#ffd86b';ctx.textAlign='center';ctx.fillText(t,X,y0+h+9.5+gy)}
  flagRects.push([x0,y0,x0+w,y0+h,c]);
 }}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
// ---------- panel ----------
let sel=null,sel2=null,cmpA=null,selP=null;const panel=document.getElementById('panel');
function openCity(c){if(!REC&&!GAME)T('打开城市',{城市:c.short});if(cmpA&&c!==cmpA){const a=cmpA;cmpA=null;cmpToast(false);openCompare(a,c);return}sel=c;sel2=null;const p=D.prefs[c.prefIdx];const cm=comp[c.prefIdx];const tot=cm.reduce((a,b)=>a+b,0)||1;
 const terr=[...cm].map((v,i)=>[i,v]).filter(a=>a[1]>0&&a[0]>1&&a[0]!==12).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const kind=c.national?'首都 · 直辖市':c.kind==='muni'?'直辖市':c.kind==='sar'?(c.short==='台湾'?'省':'特别行政区'):c.capital?'省会城市':'地级行政区';
 const y=(c.gdpYear&&c.gdpYear!=='2025'?`（${c.gdpYear}年）`:'')+(['香港','澳门','台湾'].includes(c.short)?'<br><small style="opacity:.7">按年均汇率折人民币</small>':'');
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="kind">${kind}</div><h2 class="serif">${c.short}</h2><div class="sub">${c.name} · ${c.prov}</div><button class="cmpb" id="cmpBtn">⚖ 和其他城市对比</button></div>
 <div class="yields"><div class="y"><div class="v" style="color:#ffd86b">${c.gdp?fmtG(c.gdp):'—'}</div><div class="l">🪙 GDP${y}</div></div><div class="y"><div class="v" style="color:#9fd6f2">${c.pop?fmtW(c.pop):'—'}</div><div class="l">👥 常住人口${c.popYear&&c.popYear!=="2025"?`<br><small style="opacity:.7">${c.popYear.includes("普查")?"2020 普查":c.popYear+" 年"}</small>`:""}</div></div><div class="y"><div class="v" style="color:#b9e08a">${c.pc?(c.pc/10000).toFixed(1)+'万':'—'}</div><div class="l">💰 人均GDP</div></div></div>
 <div class="yields" style="padding-top:0"><div class="y"><div class="v" style="color:#8fd3ff">${c.tech||0}</div><div class="l">🔬 科技</div></div><div class="y"><div class="v" style="color:#f0a6c8">${c.cult||0}</div><div class="l">🏛 文化</div></div><div class="y"><div class="v" style="color:#e8d9a8">${c.inc?(c.inc/10000).toFixed(1)+'万':'—'}</div><div class="l">💼 城镇收入</div></div></div>
 <div class="yields" style="padding-top:0"><div class="y"><div class="v" style="color:#c9e07a">${c.food?fmtG(c.food):'—'}</div><div class="l">🌾 食物·一产</div></div><div class="y"><div class="v" style="color:#f0a868">${c.prod?fmtG(c.prod):'—'}</div><div class="l">⚙️ 生产·二产</div></div><div class="y"><div class="v" style="color:#9fc7ff">${c.serv?fmtG(c.serv):'—'}</div><div class="l">🏪 服务·三产</div></div></div>
 ${c.sc?`<div class="sec" style="padding-top:0"><div style="display:flex;height:10px;border-radius:5px;overflow:hidden"><div style="width:${c.sc[0]}%;background:#9cbf5c"></div><div style="width:${c.sc[1]}%;background:#e08a48"></div><div style="width:${c.sc[2]}%;background:#6f9fe0"></div></div><div style="display:flex;justify-content:space-between;font-size:11px;color:#9aa3a8;margin-top:4px"><span>三产结构 ${c.sc.join(' : ')}</span><span>${c.scYear}年公报</span></div></div>`:''}
 ${c.gh?`<div class="sec"><h4>GDP 历年变化（亿元）<span style="float:right;font-weight:400;font-size:12px;color:#9fe07a">年均 ${cagr(c)>=0?'+':''}${cagr(c).toFixed(1)}%</span></h4>${ghSVG(c)}</div>`:''}${(c.hp||c.hpBand||c.clim||apOf(c).length)?`<div class="sec"><h4>生活与气候</h4>${c.hp?`<div class="kv"><span>🏠 二手房均价（2025）</span><span>${c.hp.toLocaleString()} 元/㎡</span></div>`:c.hpBand?`<div class="kv"><span>🏠 二手房均价（2025）</span><span>约 5,000–7,500 元/㎡</span></div>`:''}${c.clim?`<div class="kv"><span>🌡 年均气温</span><span>${c.clim[0]}℃（1月 ${c.clim[2]}℃ · 7月 ${c.clim[3]}℃）</span></div><div class="kv"><span>🌧 年降水量</span><span>${Math.round(c.clim[1])} 毫米</span></div>`:''}${apOf(c).length?`<div class="kv"><span>✈ 民用机场</span><span>${apOf(c).map(a=>a.i||a.n).join(' · ')}</span></div>`:''}</div>`:''}<div class="sec"><h4>下辖区县 <span class="cnt" style="float:right;font-weight:400;font-size:12px;opacity:.7"></span></h4><div id="ctyBox"></div></div><div class="sec"><h4>城市五维 <span style="float:right;font-weight:400;font-size:12px;opacity:.85">${(()=>{const t=cityType(c);return `<b style="color:#ffd86b">${t[0]}</b> · ${t[1]}`})()}</span></h4>${radarSVG(c)}<div style="font-size:11px;opacity:.6;text-align:center;margin-top:-2px">数值为全国 ${cities.length} 城百分位（50 = 中位数，虚线圈）</div></div>
 ${(c.wd&&c.wd.length)||(c.wg&&c.wg.length)?`<div class="sec"><h4>城市奇观</h4>${(c.wd||[]).map(t=>`<div class="wd"><i>${t[0]}</i><div><b>${t[1]}</b><small>${t[2]}</small></div></div>`).join('')}${c.wg&&c.wg.length?`<div class="wgs">${c.wg.map(t=>`<span>${t[0]} ${t[1]}</span>`).join('')}</div>`:''}</div>`:''}
 <div class="sec"><h4>科技与文化</h4>
 <div class="kv"><span>“双一流”建设高校</span><span>${c.sy||0} 所</span></div>
 <div class="kv"><span>国家级高新区</span><span>${c.gx||0} 个</span></div>${c.pat?`
 <div class="kv"><span>发明专利有效量（2025）</span><span>${c.pat.toLocaleString()} 件</span></div><div class="kv"><span>2025 年发明专利授权</span><span>${c.patG.toLocaleString()} 件</span></div>${c.pop?`<div class="kv"><span>每万人发明专利</span><span>${(c.pat/c.pop).toFixed(1)} 件</span></div>`:''}`:''}${c.rd?`<div class="kv"><span>R&D 经费（2025）</span><span>${fmtG(c.rd)} · 强度 ${c.rdi}%</span></div>`:''}
 <div class="kv"><span>5A级旅游景区</span><span>${c.a5||0} 个</span></div>
 <div class="kv"><span>世界遗产</span><span>${c.wh||0} 处</span></div>
 <div class="kv"><span>国家历史文化名城</span><span>${c.mc?(c.mc>1?c.mc+' 座（含下辖县市）':'是'):'—'}</span></div>
 <div class="kv"><span>城镇化率</span><span>${c.urb?c.urb.toFixed(1)+'%':'—'}</span></div></div>
 <div class="sec"><h4>全国排名</h4>
 <div class="kv"><span>GDP</span><span>${c.rk_gdp?'第 '+c.rk_gdp+' 名':'—'}${c.provRk?' · 省内第 '+c.provRk:''}</span></div>
 <div class="kv"><span>常住人口</span><span>${c.rk_pop?'第 '+c.rk_pop+' 名':'—'}</span></div>
 <div class="kv"><span>人均GDP</span><span>${c.rk_pc?'第 '+c.rk_pc+' 名':'—'}</span></div>
 <div class="kv"><span>科技</span><span>${c.rk_tech?'第 '+c.rk_tech+' 名':'—'}</span></div>
 <div class="kv"><span>文化</span><span>${c.rk_cult?'第 '+c.rk_cult+' 名':'—'}</span></div></div>
 <div class="sec"><h4>领土与地理</h4>
 <div class="kv"><span>面积（按地块估算）</span><span>${p.areaKm2?Math.round(p.areaKm2).toLocaleString()+' km²':'—'}</span></div>
 <div class="kv"><span>人口密度</span><span>${c.dens?Math.round(c.dens).toLocaleString()+' 人/km²':'—'}</span></div>
 <div class="kv"><span>平均海拔</span><span>${p.meanElev?p.meanElev.toLocaleString()+' 米':'—'}</span></div>
 ${terr.map(([t,v])=>`<div class="tb"><i style="background:${TCOL[t]}"></i><span style="width:62px">${TNAME[t]}</span><div class="b"><div style="width:${(v/tot*100).toFixed(0)}%"></div></div><span class="p">${(v/tot*100).toFixed(0)}%</span></div>`).join('')}</div>
 ${c.rail&&c.rail.length?`<div class="sec"><h4>途经高铁</h4>${c.rail.map(n=>`<div class="kv"><span>🚄 ${n}</span><span></span></div>`).join('')}</div>`:''}
 ${c.gdp==null?'<div class="sec" style="color:#9aa3a8;font-size:12px">该地区经济数据暂未收录，下一版补充。</div>':''}`;
 panel.style.display='block';panelExtras();document.getElementById('cmpBtn').onclick=()=>{cmpA=c;cmpToast(true)};fillCty(c);document.body.classList.add('po');draw()}
window.__close=()=>{panel.style.display='none';document.body.classList.remove('po');sel=null;sel2=null;selP=null;draw()};
function drawProvFlags(){const s=view.s;flagRects=[];const fs=Math.round(Math.max(12,Math.min(15,10+s*6)));ctx.textBaseline='middle';const occ=[];
 PV.slice().sort((a,b)=>(b.gdp||0)-(a.gdp||0)).forEach(p=>{const c=provCenter[p.name];if(!c||!p.gdp)return;let X=sx(c[0]),Y=sy(c[1]);
  if(['北京市','天津市','上海市','香港','澳门'].includes(p.name)){X=sx(p.cap.x);Y=sy(p.cap.y)}
  ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;const nw=ctx.measureText(p.short).width;const g=fmtG(gAt(p));ctx.font=`600 ${fs-3}px sans-serif`;const gw=ctx.measureText(g).width+12;const h=fs+10,w=nw+gw+18;const x0=X-w/2,y0=Y-h/2;
  const rect=[x0-2,y0-2,x0+w+2,y0+h+2];if(occ.some(o=>!(rect[2]<o[0]||rect[0]>o[2]||rect[3]<o[1]||rect[1]>o[3])))return;occ.push(rect);
  const gr=ctx.createLinearGradient(0,y0,0,y0+h);gr.addColorStop(0,'#4a2a10');gr.addColorStop(1,'#2a1606');ctx.fillStyle=gr;rr(x0,y0,w,h,6);ctx.fill();ctx.strokeStyle=selP===p?'#fff3c4':'#e9c46a';ctx.lineWidth=selP===p?2.2:1.3;rr(x0,y0,w,h,6);ctx.stroke();
  ctx.fillStyle='#f6ecd3';ctx.font=`700 ${fs}px "Noto Serif SC","Songti SC",serif`;ctx.textAlign='left';ctx.fillText(p.short,x0+8,y0+h/2+0.5);
  ctx.fillStyle='#e9c46a';rr(x0+nw+13,y0+4,gw,h-8,(h-8)/2);ctx.fill();ctx.fillStyle='#2a1606';ctx.font=`700 ${fs-3}px sans-serif`;ctx.textAlign='center';ctx.fillText(g,x0+nw+13+gw/2,y0+h/2+0.5);
  flagRects.push([x0,y0,x0+w,y0+h,p])})}
function openProv(P,doFly){if(!REC)T('打开省份',{省份:P.short||P.name});selP=P;sel=null;sel2=null;cmpA=null;cmpToast(false);
 const cs=P.cities.filter(c=>c.gdp).sort((a,b)=>b.gdp-a.gdp);const mx=cs.length?cs[0].gdp:1;const nP=PVm.length;
 const rk=k=>P['rk_'+k]?`第 ${P['rk_'+k]} / ${nP}`:'—';
 const kind=P.cities.length<=1&&!['北京市','天津市','上海市','重庆市'].includes(P.name)?'特别行政区 / 省':(['北京市','天津市','上海市','重庆市'].includes(P.name)?'直辖市':'省级行政区');
 const t=cityType(P);
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="kind">${kind}</div><h2 class="serif">${P.short}</h2><div class="sub">${P.name} · 省会/首府 ${P.cap?P.cap.short:'—'} · ${P.cities.length} 个地级行政区</div></div>
 <div class="yields"><div class="y"><div class="v" style="color:#ffd86b">${P.gdp?fmtG(P.gdp):'—'}</div><div class="l">🪙 GDP<br><small style="opacity:.7">${P.off?"2025 全省":"地市合计"}</small></div></div><div class="y"><div class="v" style="color:#9fd6f2">${P.pop?fmtW(P.pop):'—'}</div><div class="l">👥 常住人口</div></div><div class="y"><div class="v" style="color:#b9e08a">${P.pc?(P.pc/10000).toFixed(1)+'万':'—'}</div><div class="l">💰 人均GDP</div></div>
 <div class="y"><div class="v" style="color:#6cc3f0">${P.pat?(P.pat/10000).toFixed(1)+'万':P.tech}</div><div class="l">🔬 ${P.pat?'发明专利':'科技'}</div></div><div class="y"><div class="v" style="color:#c99cf0">${P.cult}</div><div class="l">🏛 文化</div></div><div class="y"><div class="v">${P.dens?Math.round(P.dens):'—'}</div><div class="l">人/km²</div></div></div>
 ${P.sc?`<div class="sec" style="padding-top:0"><div style="display:flex;height:10px;border-radius:5px;overflow:hidden"><div style="width:${P.sc[0]}%;background:#9cbf5c"></div><div style="width:${P.sc[1]}%;background:#e8945a"></div><div style="width:${P.sc[2]}%;background:#6f9fd8"></div></div><div style="font-size:11px;color:var(--dim);margin-top:4px">三产结构 ${P.sc.map(v=>v.toFixed(1)).join(' : ')}（地市合计）</div></div>`:''}
 ${P.cities.some(x=>x.gh)?`<div class="sec"><h4>GDP 历年变化（地市合计）<span style="float:right;font-weight:400;font-size:12px;color:#9fe07a">年均 +${cagr(P).toFixed(1)}%</span></h4>${ghSVG(P)}</div>`:''}
 <div class="sec"><h4>省份五维 <span style="float:right;font-weight:400;font-size:12px;opacity:.85"><b style="color:#ffd86b">${t[0]}</b> · ${t[1]}</span></h4>${radarSVG(P)}<div style="font-size:11px;opacity:.6;text-align:center;margin-top:-2px">数值为全国 ${nP} 个省级行政区百分位</div></div>
 ${P.pat||P.rd?`<div class="sec"><h4>科技投入（2025）</h4>${P.pat?`<div class="kv"><span>发明专利有效量</span><span>${P.pat.toLocaleString()} 件</span></div><div class="kv"><span>年度发明专利授权</span><span>${P.patG.toLocaleString()} 件</span></div>${P.pop?`<div class="kv"><span>每万人发明专利</span><span>${(P.pat/P.pop).toFixed(1)} 件</span></div>`:''}`:''}${P.rd?`<div class="kv"><span>R&D 经费</span><span>${fmtG(P.rd)}</span></div><div class="kv"><span>R&D 投入强度</span><span>${P.rdi}%（全国 2.80%）</span></div>`:''}<div style="font-size:11px;opacity:.6;margin-top:4px">来源：国家知识产权局 2025 知识产权统计年报；国家统计局 2025 年全国科技经费投入统计公报</div></div>`:''}
 <div class="sec"><h4>全国排名</h4><div class="kv"><span>GDP</span><span>${rk('gdp')}</span></div><div class="kv"><span>常住人口</span><span>${rk('pop')}</span></div><div class="kv"><span>人均GDP</span><span>${rk('pc')}</span></div><div class="kv"><span>科技</span><span>${rk('tech')}</span></div><div class="kv"><span>文化</span><span>${rk('cult')}</span></div></div>
 ${cs.length>1?`<div class="sec"><h4>省内城市 GDP 排名</h4><ol class="plist">${cs.map((c,i)=>`<li data-c="${cities.indexOf(c)}"><span class="n">${i+1}</span><span class="c">${c.short}${c.capital?' ★':''}</span><span class="b"><i style="width:${c.gdp/mx*100}%"></i></span><span class="v">${fmtG(c.gdp)}</span></li>`).join('')}</ol><div style="font-size:11px;opacity:.6;margin-top:4px">点城市名打开城市详情</div></div>`:''}
 ${P.wdN?`<div class="sec"><h4>省内奇观（${P.wdN}）</h4><div class="wgs">${P.cities.filter(c=>c.wd&&c.wd.length).flatMap(c=>c.wd.slice(0,1).map(w=>`<span>${w[0]} ${w[1]}</span>`)).slice(0,24).join('')}</div></div>`:''}`;
 panel.style.display='block';panelExtras();const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();panel.scrollTop=0;document.body.classList.add('po');
 panel.querySelectorAll('.plist li').forEach(li=>li.onclick=()=>fly(cities[+li.dataset.c]));
 if(doFly){const c=provCenter[P.name];if(c){const pts=P.cities.map(c=>[c.x,c.y]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const dx=Math.max(...xs)-Math.min(...xs)+500,dy=Math.max(...ys)-Math.min(...ys)+500;const L0=W>760?290:10,R0=W>760?W-390:W-10,T0=70,B0=W>760?H-90:H*0.42;const z=Math.max(0.12,Math.min(1.5,(R0-L0)/dx,(B0-T0)/dy));fly({__box:1,x:c[0]-((L0+R0)/2-W/2)/z,y:c[1]-((T0+B0)/2-H/2)/z},z)}}
 draw()}
function cmpToast(on){let t=document.getElementById('cmpToast');if(!t){t=document.createElement('div');t.id='cmpToast';document.body.appendChild(t)}
 if(!on){t.style.display='none';return}t.innerHTML=`⚖ 已选 <b>${cmpA.short}</b>，点地图上另一个城市或搜索城市名进行对比 <button id="cmpX">取消</button>`;t.style.display='flex';document.getElementById('cmpX').onclick=()=>{cmpA=null;cmpToast(false)}}
function openCompare(A,B){if(!REC)T('两城对比',{城市对:A.short+' vs '+B.short});sel=A;sel2=B;
 const pcv=c=>c.pc,row=(lab,fa,fb,fmt,lowBetter)=>{const a=fa,b=fb;const has=a!=null&&b!=null;const mx=has?Math.max(Math.abs(a),Math.abs(b))||1:1;const wa=a!=null?Math.max(2,Math.abs(a)/mx*100):0,wb=b!=null?Math.max(2,Math.abs(b)/mx*100):0;const win=has&&a!==b?((a>b)!==!!lowBetter?'a':'b'):'';
  return `<div class="cr"><div class="cv ${win==='a'?'w':''}">${a==null?'—':fmt(a)}</div><div class="cl">${lab}</div><div class="cv ${win==='b'?'w':''}">${b==null?'—':fmt(b)}</div></div><div class="cbar"><div class="ca"><i style="width:${wa}%"></i></div><div class="cb"><i style="width:${wb}%"></i></div></div>`};
 const f1=v=>v.toFixed(1),fi=v=>Math.round(v).toLocaleString(),rk=v=>'第'+v+'名';
 const ty=c=>cityType(c)[0];const wl=c=>(c.wd||[]).map(t=>`<div>${t[0]} ${t[1]}</div>`).join('')||'<div style="opacity:.5">—</div>';
 const comm=(A.rail||[]).filter(n=>(B.rail||[]).includes(n));
 panel.innerHTML=`<div class="hd"><button class="x" id="pclose">×</button><div class="kind">两城对比</div>
  <div class="vs"><div><h2 class="serif" style="color:#f2c94c">${A.short}</h2><div class="sub">${A.prov} · ${ty(A)}</div></div><div class="vsx">VS</div><div style="text-align:right"><h2 class="serif" style="color:#5ec8f5">${B.short}</h2><div class="sub">${B.prov} · ${ty(B)}</div></div></div></div>
  <div class="sec"><h4>五维对比</h4>${radarSVG(A,B)}</div>
  <div class="sec"><h4>经济与人口</h4>
  ${row('GDP',A.gdp,B.gdp,fmtG)}${row('常住人口',A.pop,B.pop,fmtW)}${row('人均GDP（元）',pcv(A),pcv(B),fi)}${row('城镇居民收入（元）',A.inc,B.inc,fi)}${row('城镇化率 %',A.urb,B.urb,f1)}
  ${row('一产（亿元）',A.food,B.food,fi)}${row('二产（亿元）',A.prod,B.prod,fi)}${row('三产（亿元）',A.serv,B.serv,fi)}
  ${row('GDP 全国排名',A.rk_gdp,B.rk_gdp,rk,true)}</div>
  <div class="sec"><h4>科技与文化</h4>${row('“双一流”高校',A.sy||0,B.sy||0,fi)}${row('国家级高新区',A.gx||0,B.gx||0,fi)}${row('5A 景区',A.a5||0,B.a5||0,fi)}${row('世界遗产',A.wh||0,B.wh||0,fi)}</div>
  <div class="sec"><h4>国土</h4>${row('面积 km²',A.area,B.area,fi)}${row('人口密度 /km²',A.dens,B.dens,fi)}${row('平均海拔 m',A.meanElev,B.meanElev,fi)}${row('途经高铁线',(A.rail||[]).length,(B.rail||[]).length,fi)}
  ${comm.length?`<div style="font-size:12px;opacity:.8;margin-top:6px">🚄 两城共同经过：${comm.join('、')}</div>`:''}</div>
  <div class="sec"><h4>城市奇观</h4><div class="cw"><div>${wl(A)}</div><div>${wl(B)}</div></div></div>`;
 panel.style.display='block';panelExtras();const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();panel.scrollTop=0;document.body.classList.add('po');
 const L0=REC?20:W>760?290:10,R0=REC?W-20:W>760?W-390:W-10,T0=REC?H*0.2:70,B0=REC?H*0.6:W>760?H-90:H*0.42;const dx=Math.abs(A.x-B.x)+320,dy=Math.abs(A.y-B.y)+260;const z=Math.max(0.12,Math.min(3,(R0-L0)/dx,(B0-T0)/dy));const cxs=(L0+R0)/2,cys=(T0+B0)/2;fly({__box:1,x:(A.x+B.x)/2-(cxs-W/2)/z,y:(A.y+B.y)/2-(cys-H/2)/z},z);}
// ---------- legend ----------
const lg=document.getElementById('legend');
function legend(){if(lens==='terrain'||lens==='hsr'){lg.innerHTML=`<div class="t serif">${lens==='hsr'?'中国高铁网（真实线路）':'地形'}</div><div class="sw">${[2,3,4,5,6,7,8,9,10,11].map(t=>`<span><i style="background:${TCOL[t]}"></i>${TNAME[t]}</span>`).join('')}</div>`;return}
 if(lens==='elev'){lg.innerHTML=`<div class="t serif">海拔（米）</div><div class="bar" style="background:linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(t=>ramp(R_EL,t)).join(',')})"></div><div class="row"><span>0</span><span>3000</span><span>6000+</span></div>`;return}
 const L=LENS[lens];lg.innerHTML=`<div class="t serif">${L.t}</div><div class="bar" style="background:linear-gradient(90deg,${[0,.2,.4,.6,.8,1].map(t=>ramp(L.ramp,t)).join(',')})"></div><div class="row"><span>${L.unit(level==='prov'?L.pmin:L.min)}</span><span>${L.unit(level==='prov'?L.pmax:L.max)}</span></div><div style="color:#9aa3a8;margin-top:4px">按${level==='prov'?'省级行政区':'地级行政区'}着色${L.log?'（对数刻度）':''}</div>${lens==='hp'?'<div style="color:#9aa3a8;margin-top:3px;font-size:11px">数据：安居客 2025 年均价。中段城市（约 5,065–7,451 元/㎡）榜单未列具体值，统一按区间中值着色</div>':lens==='tmp'||lens==='pre'?'<div style="color:#9aa3a8;margin-top:3px;font-size:11px">数据：NASA POWER 2001–2020 气候平均（市中心格点）</div>':''}`}
// ---------- board ----------
const blist=document.getElementById('blist');let bk='gdp';
function board(){document.getElementById('btitle').textContent=(level==='prov'?'省份排行榜':'城市排行榜')+(yr<2025&&bk==='gdp'?` · ${yr}`:'');
 if(level==='prov'){const arr=(bk==='gdp'&&yr<2025)?PVm.slice().sort((a,b)=>gAt(b)-gAt(a)):{gdp:pvG,pop:pvP,pc:pvPC,tech:pvT,cult:pvC}[bk];const fv=c=>bk==='gdp'?fmtG(gAt(c)):bk==='pop'?fmtW(c.pop):bk==='pc'?(c.pc/10000).toFixed(1)+'万':bk==='tech'?(c.pat?(c.pat/10000).toFixed(1)+'万件':c.tech+' 个'):c.cult+' 个';blist.innerHTML=arr.map((p,i)=>`<li data-p="${p.idx}"><span class="n">${i+1}</span><span class="c">${p.short}</span><span class="v">${fv(p)}</span></li>`).join('');return}
const arr=(bk==='gdp'&&yr<2025)?cities.filter(c=>c.gh).sort((a,b)=>gAt(b)-gAt(a)):{gdp:byG,pop:byP,pc:byPC,tech:byT,cult:byC}[bk];const fv=c=>bk==='gdp'?fmtG(gAt(c)):bk==='pop'?fmtW(c.pop):bk==='pc'?(c.pc/10000).toFixed(1)+'万':bk==='tech'?c.tech+' 个':c.cult+' 个';blist.innerHTML=arr.filter(c=>c.kind!=='sar').slice(0,30).map((c,i)=>`<li data-i="${cities.indexOf(c)}"><span class="n">${i+1}</span><span class="c">${c.short}</span><span class="v">${fv(c)}</span></li>`).join('')}
document.querySelectorAll('#board .tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#board .tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');bk=b.dataset.k;board()});
blist.onclick=e=>{const li=e.target.closest('li');if(!li)return;if(li.dataset.p!=null)openProv(PV[+li.dataset.p],true);else fly(cities[+li.dataset.i])};
function setLevel(l){if(l==='prov')T('省级视图');level=l;document.querySelectorAll('#board .lvs button').forEach(b=>b.classList.toggle('on',b.dataset.lv===l));document.getElementById('lvBtn').classList.toggle('on',l==='prov');board();legend();draw()}
document.querySelectorAll('#board .lvs button').forEach(b=>b.onclick=()=>setLevel(b.dataset.lv));document.getElementById('lvBtn').onclick=()=>setLevel(level==='prov'?'city':'prov');
document.getElementById('bhd').onclick=()=>{const b=document.getElementById('board');b.classList.toggle('min');document.getElementById('btog').textContent=b.classList.contains('min')?'＋':'－'};
// ---------- lens buttons ----------
document.querySelectorAll('#lens button[data-l]').forEach(b=>b.onclick=()=>{const l=b.dataset.l;T('切换图层',{图层:b.textContent.trim().slice(0,20)});if(l==='wd'){showWD=!showWD;b.classList.toggle('on',showWD);draw();return}if(l==='hsr'){showHSR=!showHSR;b.classList.toggle('on',showHSR);if(showHSR&&lens!=='terrain'){} legendHS();draw();return}
 document.querySelectorAll('#lens button[data-l]:not(#hsrBtn):not(#wdBtn)').forEach(x=>x.classList.remove('on'));b.classList.add('on');lens=l;legend();draw()});
function legendHS(){if(showHSR&&lens==='terrain'){lg.innerHTML=`<div class="t serif">中国高铁网（真实线路）</div><div style="display:flex;align-items:center;gap:8px"><span style="width:36px;height:5px;background:#ffd35a;display:inline-block;border:1px solid #5a1a0a"></span>干线（≥350 km）</div><div style="display:flex;align-items:center;gap:8px;margin-top:4px"><span style="width:36px;height:3px;background:#e9b949;display:inline-block"></span>其他高铁/城际</div><div style="font-size:11px;opacity:.7;margin-top:4px">数据：OpenStreetMap highspeed 线路</div>`}else legend()}
// ---------- fly ----------
let anim=null;function fly(c,zoom){const s1=zoom||Math.max(view.s,2.2),x1=c.x,y1=c.y+((!c.__box&&W<=760)?(REC?H*0.06:H*0.22)/s1:0),s0=view.s,x0=view.cx,y0=view.cy,t0=performance.now();cancelAnimationFrame(anim);
 const step=t=>{let u=Math.min(1,(t-t0)/900);u=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;view.s=s0*Math.pow(s1/s0,u);view.cx=x0+(x1-x0)*u;view.cy=y0+(y1-y0)*u;render();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step);if(!c.__box)openCity(c)}
// ---------- search ----------
const se=document.getElementById('search'),sg=document.getElementById('sugg');
se.oninput=()=>{const q=se.value.trim();if(!q){sg.style.display='none';return}const r=cities.filter(c=>c.name.includes(q)||c.short.includes(q)||c.prov.includes(q)).slice(0,10);sg.innerHTML=r.map(c=>`<div data-i="${cities.indexOf(c)}">${c.short} <span style="color:#7d878c">· ${c.prov}</span></div>`).join('');sg.style.display=r.length?'block':'none'};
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
function hover(e){if(GAME&&GAME.hide){tip.style.display='none';return}const X=(e.clientX-OX),Y=(e.clientY-OY);const k=hexAt(wx(X),wy(Y));if(k<0||TER[k]===12||TER[k]<=1&&PREF[k]<0){tip.style.display='none';return}const p=PREF[k];const c=p>=0?prefCity[p]:null;const pn=p>=0?D.prefs[p]:null;
 tip.innerHTML=`<b style="color:#f3d58c">${c?c.short:(pn?pn.short:'')}</b> <span style="color:#9aa3a8">${pn?pn.prov:''}</span><br>${TNAME[TER[k]]} · 海拔约 ${(ELV[k]*10).toLocaleString()} 米`;tip.style.display='block';tip.style.left=(X+14)+'px';tip.style.top=(Y+14)+'px'}
cv.addEventListener('pointerleave',()=>tip.style.display='none');
function zoomBy(f,X,Y){X=X??W/2;Y=Y??H/2;const ns=clampS(view.s*f);const wxm=wx(X),wym=wy(Y);const s0=view.s,c0=[view.cx,view.cy];const tx=wxm-(X-W/2)/ns,ty=wym-(Y-H/2)/ns;const t0=performance.now();cancelAnimationFrame(anim);const st=t=>{let u=Math.min(1,(t-t0)/250);view.s=s0*Math.pow(ns/s0,u);view.cx=c0[0]+(tx-c0[0])*u;view.cy=c0[1]+(ty-c0[1])*u;render();if(u<1)anim=requestAnimationFrame(st)};anim=requestAnimationFrame(st)}
document.getElementById('zin').onclick=()=>zoomBy(2);document.getElementById('zout').onclick=()=>zoomBy(0.5);document.getElementById('zfit').onclick=()=>{fit();draw()};
cv.addEventListener('dblclick',e=>zoomBy(2.2,(e.clientX-OX),(e.clientY-OY)));
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='+'||e.key==='=')zoomBy(1.6);else if(e.key==='-'||e.key==='_')zoomBy(1/1.6)});
addEventListener('resize',resize);
// ---------- shareable link state ----------
function panelExtras(){const pc=document.getElementById('pclose');if(pc)pc.onclick=()=>window.__close();const hd=panel.querySelector('.hd');if(hd&&!hd.querySelector('.shareb')){const b=document.createElement('button');b.className='shareb';b.textContent='🔗 复制链接';b.onclick=()=>{syncHash(true);const u=location.href;const done=()=>{b.textContent='✓ 已复制';setTimeout(()=>b.textContent='🔗 复制链接',1600)};T('复制分享链接');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,()=>{prompt('复制这个链接：',u)});else prompt('复制这个链接：',u)};hd.appendChild(b)}}
let lastHash='';
function stateHash(){const p=[];if(sel&&sel2)p.push('vs='+encodeURIComponent(sel.short+','+sel2.short));else if(sel)p.push('c='+encodeURIComponent(sel.short));else if(selP)p.push('p='+encodeURIComponent(selP.short));
 if(lens&&lens!=='terrain')p.push('l='+lens);if(level==='prov')p.push('lv=prov');if(showHSR)p.push('hsr=1');if(showWD)p.push('wd=1');return p.length?'#'+p.join('&'):''}
function syncHash(force){if(REC)return;const h=stateHash();if(h===lastHash&&!force)return;lastHash=h;try{history.replaceState(null,'',location.pathname+location.search+h)}catch(e){}
 const t=sel&&sel2?`${sel.short} vs ${sel2.short}`:sel?sel.short:selP?selP.short:'';document.title=(t?t+' · ':'')+'中国文明地图 · 用真实数据玩转中国'}
const _draw0=draw;draw=function(){_draw0();syncHash()};
const findCity=n=>cities.find(c=>c.short===n)||cities.find(c=>c.name===n)||cities.find(c=>c.short.includes(n));
function applyHash(){const h=decodeURIComponent(location.hash.slice(1));if(!h)return;const q={};h.split('&').forEach(kv=>{const i=kv.indexOf('=');if(i>0)q[kv.slice(0,i)]=kv.slice(i+1)});
 if(q.lv==='prov'&&level!=='prov')setLevel('prov');
 if(q.l&&LENS[q.l]){const b=document.querySelector(`#lens button[data-l="${q.l}"]`);if(b&&lens!==q.l)b.click()}
 if(q.hsr==='1'&&!showHSR)document.getElementById('hsrBtn').click();if(q.wd==='1'&&!showWD)document.getElementById('wdBtn').click();
 if(q.vs){const [a,b]=q.vs.split(',').map(findCity);if(a&&b){openCompare(a,b);return}}
 if(q.c){const c=findCity(q.c);if(c){fly(c);return}}
 if(q.p){const P=PV.find(p=>p.short===q.p||p.name===q.p);if(P){openProv(P,true);return}}}

// ---------- mobile ----------
const isMob=()=>W<=760;
document.getElementById('rankBtn').onclick=()=>{const b=document.getElementById('board');b.classList.toggle('show');b.classList.remove('min');document.body.classList.toggle('bo',b.classList.contains('show'))};
blist.addEventListener('click',()=>{if(isMob()){document.getElementById('board').classList.remove('show');document.body.classList.remove('bo')}});
document.getElementById('bhd').addEventListener('click',()=>{if(isMob()){document.getElementById('board').classList.remove('show');document.body.classList.remove('bo')}});
lg.addEventListener('click',e=>{if(isMob()&&e.target.closest('.t'))lg.classList.toggle('mini')});
if(innerWidth<=760)lg.classList.add('mini');
const _pe0=panelExtras;panelExtras=function(){_pe0();if(!panel.querySelector('.grab')){const g=document.createElement('div');g.className='grab';g.onclick=()=>{if(panel.classList.contains('peek')){panel.classList.remove('peek')}else if(panel.classList.contains('full')){panel.classList.remove('full');panel.classList.add('peek')}else panel.classList.add('full')};panel.prepend(g)}
 panel.classList.remove('full','peek');if(isMob())document.getElementById('board').classList.remove('show')};
{let y0=null,h0=0;panel.addEventListener('touchstart',e=>{if(!isMob())return;const t=e.target;if(!(t.closest('.grab')||t.closest('.hd')))return;y0=e.touches[0].clientY},{passive:true});
 panel.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(dy<-40){if(panel.classList.contains('peek'))panel.classList.remove('peek');else panel.classList.add('full')}else if(dy>40){if(panel.classList.contains('full'))panel.classList.remove('full');else if(!panel.classList.contains('peek'))panel.classList.add('peek');else window.__close()}},{passive:true})}



// ---------- county layer (天地图 county boundaries, lazy-loaded) ----------
let CTY=null,ctyLoading=false;
function loadCounties(){if(CTY||ctyLoading)return;ctyLoading=true;fetch(window.COUNTY_URL||'county.json').then(r=>r.json()).then(a=>{const U=a=>{const r=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];r.push([x,y])}return r};a.forEach(o=>{o.r=o.r.map(U)});CTY=a;draw();if(sel&&!sel2&&panel.style.display==='block')fillCty(sel)}).catch(()=>{ctyLoading=false;CTY=[];if(sel&&!sel2)fillCty(sel)})}
function drawCounties(s){const x0=wx(-50),x1=wx(W+50),y0=wy(-50),y1=wy(H+50);const vis=CTY.filter(o=>o.l[0]>x0-150&&o.l[0]<x1+150&&o.l[1]>y0-150&&o.l[1]<y1+150);
 ctx.save();ctx.strokeStyle='rgba(255,250,235,.42)';ctx.lineWidth=0.9;ctx.setLineDash([3,3]);ctx.beginPath();vis.forEach(o=>poly(o.r,true));ctx.stroke();ctx.setLineDash([]);
 if(s>1.9&&!(GAME&&GAME.hide)){const fr=typeof flagRects!=='undefined'?flagRects:[];const placed=[];const fs=Math.round(Math.max(10,Math.min(13,8+s*1.2)));ctx.textAlign='center';ctx.textBaseline='middle';
  vis.forEach(o=>{const X=sx(o.l[0]),Y=sy(o.l[1]);if(X<0||X>W||Y<50||Y>H-60)return;const hasG=o.g&&s>2.4;const w=Math.max(o.n.length*fs,hasG?60:0)+8,h=hasG?fs*2+6:fs+4;const r=[X-w/2,Y-h/2,X+w/2,Y+h/2];
   if(fr.some(f=>!(r[2]<f[0]||r[0]>f[2]||r[3]<f[1]||r[1]>f[3]))||placed.some(f=>!(r[2]<f[0]||r[0]>f[2]||r[3]<f[1]||r[1]>f[3])))return;placed.push(r);
   ctx.font=`500 ${fs}px "Noto Sans SC",sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(10,14,20,.75)';ctx.strokeText(o.n,X,hasG?Y-fs/2:Y);ctx.fillStyle='#eae2cc';ctx.fillText(o.n,X,hasG?Y-fs/2:Y);
   if(hasG){const t=o.g>=10000?(o.g/10000).toFixed(2)+'万亿':Math.round(o.g)+'亿';ctx.font=`700 ${fs-1}px sans-serif`;ctx.strokeText(t,X,Y+fs/2+2);ctx.fillStyle='#ffd86b';ctx.fillText(t,X,Y+fs/2+2)}})}
 ctx.restore()}
function fillCty(c){const box=document.getElementById('ctyBox');if(!box)return;if(!CTY){box.innerHTML='<div style="font-size:12px;opacity:.6">区县数据加载中…</div>';loadCounties();return}
 const ci=cities.indexOf(c);const cs=CTY.filter(o=>o.c===ci);if(!cs.length){box.parentElement.style.display='none';return}
 const wg=cs.filter(o=>o.g).sort((a,b)=>b.g-a.g),ng=cs.filter(o=>!o.g);const mx=wg.length?wg[0].g:1;
 box.innerHTML=(wg.length?`<ol class="plist">${wg.map((o,i)=>`<li data-k="${CTY.indexOf(o)}"><span class="n">${i+1}</span><span class="c" style="width:78px">${o.n}</span><span class="b"><i style="width:${o.g/mx*100}%"></i></span><span class="v">${o.g>=10000?(o.g/10000).toFixed(2)+'万亿':Math.round(o.g)+'亿'}</span></li>`).join('')}</ol><div style="font-size:11px;opacity:.6;margin-top:4px">区县 GDP 为 ${Math.max(...wg.map(o=>o.y))} 年数据（买购网整理自统计公报）· 点名称在地图上定位</div>`:'')+
 (ng.length?`<div class="wgs" style="margin-top:6px">${ng.map(o=>`<span data-k="${CTY.indexOf(o)}" style="cursor:pointer">${o.n}</span>`).join('')}</div>${wg.length?'':'<div style="font-size:11px;opacity:.6;margin-top:4px">该市区县 GDP 暂无数据，仅显示行政区划 · 点名称定位</div>'}`:'');
 box.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const o=CTY[+e.dataset.k];fly({__box:1,x:o.l[0],y:o.l[1]+(W<=760?H*0.22/3:0)},3)});
 box.parentElement.querySelector('h4 .cnt').textContent=`${cs.length} 个`}

// ---------- airports ----------
let showAP=false;document.getElementById('apBtn').onclick=()=>{showAP=!showAP;if(showAP)T('机场图层');document.getElementById('apBtn').classList.toggle('on',showAP);draw()};
function drawAirports(s){if(!D.airports)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';D.airports.forEach(a=>{if(a.k===2&&s<0.8)return;const X=sx(a.x),Y=sy(a.y);if(X<-20||X>W+20||Y<-20||Y>H+20)return;const r=a.k===1?Math.max(7,Math.min(12,6+s*3)):Math.max(5,Math.min(9,4+s*2.5));
 ctx.fillStyle=a.k===1?'rgba(20,60,110,.92)':'rgba(30,60,90,.85)';ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill();ctx.strokeStyle=a.k===1?'#9fd6f2':'rgba(159,214,242,.7)';ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle='#fff';ctx.font=`${Math.round(r*1.15)}px sans-serif`;ctx.fillText('✈',X,Y+0.5);
 if(s>1.1&&a.i){ctx.font=`700 ${Math.round(Math.max(10,r*1.1))}px sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(8,14,22,.85)';ctx.strokeText(a.i,X,Y+r+8);ctx.fillStyle='#bfe6fa';ctx.fillText(a.i,X,Y+r+8)}});ctx.restore()}
// ---------- timeline ----------
const tlR=document.getElementById('tlR'),tlY=document.getElementById('tlY'),yrBig=document.getElementById('yrBig');let tlTimer=null;
function setYear(y){yr=+y;tlR.value=yr;tlY.textContent=yr;yrBig.textContent=yr;board();legend();draw();if(sel&&!sel2&&panel.style.display==='block'){}}
function tlOn(on){if(on)T('时间轴');document.body.classList.toggle('tl',on);document.getElementById('tlBtn').classList.toggle('on',on);if(on){if(lens!=='gdp'){const b=document.querySelector('#lens button[data-l="gdp"]');b&&b.click()}if(bk!=='gdp'){const t=document.querySelector('#board .tabs button[data-k="gdp"]');t&&t.click()}setYear(yr)}else{tlStop();setYear(2025)}}
function tlStop(){clearInterval(tlTimer);tlTimer=null;document.getElementById('tlPlay').textContent='▶'}
function tlPlay(cb,ms){if(tlTimer){tlStop();return}if(yr>=2025)setYear(2019);document.getElementById('tlPlay').textContent='❚❚';tlTimer=setInterval(()=>{if(yr>=2025){tlStop();cb&&cb();return}setYear(yr+1)},ms||1100)}
document.getElementById('tlBtn').onclick=()=>tlOn(!document.body.classList.contains('tl'));
document.getElementById('tlX').onclick=()=>tlOn(false);
document.getElementById('tlPlay').onclick=()=>tlPlay();
tlR.oninput=()=>{tlStop();setYear(tlR.value)};

function T(n,p){try{if(/localhost|127\.0\.0\.1|file:/.test(location.href))return;if(window.__laReady&&window.LA&&LA.track)LA.track(n,p||{});else(window.__laq=window.__laq||[]).push([n,p||{}])}catch(e){}}
// ---------- mini games ----------
let GAME=null;const gEl=document.getElementById('game');
const gPool=()=>cities.filter(c=>c.gdp&&c.pop&&c.kind!=='sar'&&c.short!=='台湾').sort((a,b)=>b.gdp-a.gdp).slice(0,160);
const grnd=a=>a[Math.floor(Math.random()*a.length)];
function gameExit(){GAME=null;document.body.classList.remove('game');gEl.innerHTML='';window.__close&&window.__close();draw()}
function gameMenu(){T('小游戏菜单');GAME={hide:false};document.body.classList.add('game');window.__close&&window.__close();
 gEl.innerHTML=`<h3>🎮 中国文明地图 · 小游戏<button class="x" id="gg_gx">×</button></h3><div class="btns" style="flex-direction:column"><button id="gg_g1">🗺 猜城市<br><small>看线索，在地图上点出是哪座城市 · 5 轮</small></button><button id="gg_g2">⚔ 城市对决<br><small>两座城谁的 GDP / 人口 / 房价更高？连胜挑战</small></button></div>`;
 document.getElementById('gg_gx').onclick=gameExit;document.getElementById('gg_g1').onclick=guessStart;document.getElementById('gg_g2').onclick=duelStart}
document.getElementById('gameBtn').onclick=gameMenu;window.__game={get g(){return GAME},cities,menu:gameMenu};
const dirOf=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;const ang=Math.atan2(-dy,dx)*180/Math.PI;const d=['东','东北','北','西北','西','西南','南','东南'];return d[Math.round(((ang+360)%360)/45)%8]};
function guessStart(){T('猜城市开始');document.body.classList.add('game');window.__close&&window.__close();const pool=gPool();const picks=[];while(picks.length<5){const c=grnd(pool);if(!picks.includes(c))picks.push(c)}GAME={hide:true,round:0,score:0,picks};const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);guessRound()}
function guessClues(c){const t=cityType(c);const cl=[`🏷 城市类型：<b>${t[0]}</b>（${t[1]}）`,`🪙 GDP <b>${fmtG(c.gdp)}</b> · 👥 常住人口 <b>${fmtW(c.pop)}</b>`];
 cl.push(c.wd&&c.wd.length?`🏛 城市名片：<b>${c.wd[0][1]}</b>${c.wd[1]?` · ${c.wd[1][1]}`:''}`:c.clim?`🌡 年均气温 <b>${c.clim[0]}℃</b>，年降水 ${Math.round(c.clim[1])} 毫米`:`🚄 途经高铁：${(c.rail||[]).slice(0,2).join('、')||'无'}`);
 cl.push(`📍 所在省份：<b>${c.prov}</b>`);return cl}
function guessRound(){const g=GAME;const c=g.picks[g.round];g.tries=0;g.shown=1;g.done=false;g.hide=true;sel=null;
 const render=(msg,cls)=>{const cl=guessClues(c).slice(0,g.shown);gEl.innerHTML=`<h3>🗺 猜城市 <small>第 ${g.round+1}/5 轮 · 得分 ${g.score}</small><button class="x" id="gg_gx">×</button></h3>${cl.map(x=>`<div class="clue">${x}</div>`).join('')}<div class="msg ${cls||''}">${msg||'👉 在地图上点出你猜的城市（3 次机会，越早猜中分越高）'}</div><div class="btns">${g.done?`<button id="gg_gn">${g.round<4?'下一轮 ▶':'看总分 🏆'}</button>`:`<button id="gg_gh">💡 再给条线索（-1 分）</button><button id="gg_gs">🏳 放弃</button>`}</div>`;
  document.getElementById('gg_gx').onclick=gameExit;if(g.done)document.getElementById('gg_gn').onclick=()=>{g.round++;g.round<5?guessRound():guessEnd()};else{document.getElementById('gg_gh').onclick=()=>{if(g.shown<4){g.shown++;render()}};document.getElementById('gg_gs').onclick=()=>reveal(false)}};
 const reveal=(ok,pts)=>{g.done=true;g.hide=false;sel=c;fly(c,0.7);render(ok?`🎉 猜对了！就是 <b>${c.short}</b>（${c.prov}），+${pts} 分`:`答案是 <b>${c.short}</b>（${c.prov}）`,ok?'ok':'no')};
 g.pick=p=>{if(g.done){return}if(!p)return;if(p===c){const pts=Math.max(1,5-g.tries-(g.shown-1));g.score+=pts;reveal(true,pts);return}g.tries++;const km=Math.round(Math.hypot(p.x-c.x,p.y-c.y));if(g.tries>=3){reveal(false);return}if(g.shown<4)g.shown++;render(`❌ 不是 ${p.short}。答案在它的<b>${dirOf(p,c)}</b>方向，约 <b>${km}</b> 公里（还剩 ${3-g.tries} 次）`,'no')};
 render()}
function guessEnd(){const g=GAME;T('猜城市完成',{得分:String(g.score)});GAME={hide:false};const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);sel=null;const share=`我在「中国文明地图」猜城市拿了 ${g.score}/25 分，你能超过我吗？ ${location.origin}${location.pathname}#game=guess`;
 gEl.innerHTML=`<h3>🏆 猜城市 · 总分<button class="x" id="gg_gx">×</button></h3><div class="q" style="font-size:40px;color:#ffd86b;font-family:'Noto Serif SC',serif">${g.score}<span style="font-size:18px;color:#cdbf9f"> / 25</span></div><div class="q">${g.score>=20?'🌟 中国地理大师！':g.score>=12?'👍 相当不错':'💪 再来一局试试'}</div><div class="btns"><button id="gg_gr">🔁 再玩一次</button><button id="gg_gc">🔗 复制战绩去挑战好友</button><button id="gg_gm">返回</button></div>`;
 document.getElementById('gg_gx').onclick=gameExit;document.getElementById('gg_gr').onclick=guessStart;document.getElementById('gg_gm').onclick=gameMenu;document.getElementById('gg_gc').onclick=e=>{T('复制游戏战绩');navigator.clipboard?navigator.clipboard.writeText(share).then(()=>e.target.textContent='✓ 已复制'):prompt('复制分享文字',share)}}
const DUELM=[['GDP',c=>c.gdp,fmtG],['常住人口',c=>c.pop,fmtW],['人均 GDP',c=>c.pc,v=>(v/10000).toFixed(1)+'万'],['二手房均价',c=>c.hp,v=>v.toLocaleString()+' 元/㎡'],['年均气温',c=>c.clim?c.clim[0]:null,v=>v+'℃'],['年降水量',c=>c.clim?c.clim[1]:null,v=>Math.round(v)+' 毫米'],['GDP 年均增速',c=>cagr(c),v=>v.toFixed(1)+'%']];
function duelStart(){T('城市对决开始');document.body.classList.add('game');window.__close&&window.__close();let best=0;try{best=+localStorage.getItem('cnciv_duel')||0}catch(e){}GAME={hide:false,streak:0,best};duelRound()}
function duelRound(){const g=GAME;const pool=gPool();let a,b,m,va,vb,n=0;do{m=grnd(DUELM);a=grnd(pool);b=grnd(pool);va=m[1](a);vb=m[1](b);n++}while((a===b||va==null||vb==null||va===vb||Math.abs(va-vb)/Math.max(Math.abs(va),Math.abs(vb),1e-9)<0.04)&&n<200);
 g.a=a;g.b=b;g.m=m;g.done=false;sel=a;sel2=b;const L0=W>760?60:10,R0=W>760?W-60:W-10,T0=W>760?380:80,B0=W>760?H-90:H*0.5;const dx=Math.abs(a.x-b.x)+400,dy=Math.abs(a.y-b.y)+300;const z=Math.max(0.12,Math.min(1.4,(R0-L0)/dx,(B0-T0)/dy));fly({__box:1,x:(a.x+b.x)/2-((L0+R0)/2-W/2)/z,y:(a.y+b.y)/2-((T0+B0)/2-H/2)/z},z);
 const card=(c,id)=>`<button id="${id}"><b>${c.short}</b><span>${c.prov}</span><i></i></button>`;
 gEl.innerHTML=`<h3>⚔ 城市对决 <small>连胜 ${g.streak} · 最高 ${g.best}</small><button class="x" id="gg_gx">×</button></h3><div class="q">哪座城市的 <b>${m[0]}</b> 更高？</div><div class="duel">${card(a,'gg_da')}<div class="vs">VS</div>${card(b,'gg_db')}</div><div class="msg" id="gg_dm"></div><div class="btns" id="gg_dbt"></div>`;
 document.getElementById('gg_gx').onclick=gameExit;const choose=w=>{if(g.done)return;g.done=true;const ok=(w==='a')===(va>vb);document.querySelector('#gg_da i').textContent=m[2](va);document.querySelector('#gg_db i').textContent=m[2](vb);document.getElementById(va>vb?'gg_da':'gg_db').classList.add('win');document.getElementById(va>vb?'gg_db':'gg_da').classList.add('lose');
  const dm=document.getElementById('gg_dm');if(ok){g.streak++;if(g.streak>g.best){g.best=g.streak;try{localStorage.setItem('cnciv_duel',g.best)}catch(e){}}dm.className='msg ok';dm.innerHTML=`✅ 答对！连胜 <b>${g.streak}</b>`;document.getElementById('gg_dbt').innerHTML='<button id="gg_dn">下一题 ▶</button>';document.getElementById('gg_dn').onclick=duelRound}
  else{T('城市对决结束',{连胜:String(g.streak)});dm.className='msg no';dm.innerHTML=`❌ 答错了，本局连胜 <b>${g.streak}</b>`;const share=`我在「中国文明地图」城市对决连胜 ${g.streak} 场，你能超过吗？ ${location.origin}${location.pathname}#game=duel`;document.getElementById('gg_dbt').innerHTML='<button id="gg_dr">🔁 重新开始</button><button id="gg_dc">🔗 复制战绩</button><button id="gg_dmn">返回</button>';g.streak=0;document.getElementById('gg_dr').onclick=duelRound;document.getElementById('gg_dmn').onclick=gameMenu;document.getElementById('gg_dc').onclick=e=>{T('复制游戏战绩');navigator.clipboard?navigator.clipboard.writeText(share).then(()=>e.target.textContent='✓ 已复制'):prompt('复制分享文字',share)}}};
 document.getElementById('gg_da').onclick=()=>choose('a');document.getElementById('gg_db').onclick=()=>choose('b')}
// ---------- video material mode ----------
const recOv=document.getElementById('recOv'),recCard=document.getElementById('recCard');
function recLayout(){if(!REC)return;recOv.style.left=OX+'px';recOv.style.width=W+'px';recOv.style.height=H+'px';recOv.style.setProperty('--rw',W+'px')}
function recText(){document.getElementById('recTitle').textContent=document.getElementById('rcT').value;document.getElementById('recSub').textContent=document.getElementById('rcS').value}
['rcT','rcS'].forEach(id=>document.getElementById(id).addEventListener('input',recText));
function setRec(on){if(on)T('视频模式');REC=on;document.body.classList.toggle('rec',on);if(!on){recStop();recCard.classList.remove('on')}window.__close&&window.__close();resize();fit();draw();recText()}
document.getElementById('recBtn').onclick=()=>setRec(true);document.getElementById('rcExit').onclick=()=>setRec(false);
const ty=c=>cityType(c)[0];
function cardCity(c){const w=(c.wd&&c.wd[0])?`<div class="w">${c.wd[0][0]} ${c.wd[0][1]} · ${ty(c)}</div>`:`<div class="w">${ty(c)}</div>`;
 return `<div class="nm serif">${c.short}</div><div class="pv">${c.prov}${c.rk_gdp?` · GDP 全国第 ${c.rk_gdp} 名`:''}</div><div class="g"><div><b>${c.gdp?fmtG(c.gdp):'—'}</b><span>GDP</span></div><div><b>${c.pop?fmtW(c.pop):'—'}</b><span>常住人口</span></div><div><b>${c.pc?(c.pc/10000).toFixed(1)+'万':'—'}</b><span>人均GDP</span></div></div>${w}`}
function cardVs(a,b){const r=(l,x,y,f)=>`<div class="row"><span class="a">${x==null?'—':f(x)}</span><span>${l}</span><span class="b">${y==null?'—':f(y)}</span></div>`;const pc=v=>(v/10000).toFixed(1)+'万';
 return `<div class="vs"><div class="nm serif">${a.short}</div><div class="vx">VS</div><div class="nm serif">${b.short}</div></div>${r('GDP',a.gdp,b.gdp,fmtG)}${r('常住人口',a.pop,b.pop,fmtW)}${r('人均GDP',a.pc,b.pc,pc)}${r('工业（二产）',a.prod,b.prod,fmtG)}${r('城市类型',ty(a),ty(b),v=>v)}`}
let recTimer=null,recIdx=0,recSteps=[];
function recStop(){clearTimeout(recTimer);recTimer=null;document.body.classList.remove('playing')}
function fitTarget(){const v={...view};fit();const t={x:view.cx,y:view.cy,s:view.s};Object.assign(view,v);return t}
function recPlay(){if(recTimer){recStop();return}const d=Math.max(2,+document.getElementById('rcD').value||4)*1000;const showCard=document.getElementById('rcC').checked;
 recSteps=document.getElementById('rcR').value.split(/[,，、\n]+/).map(x=>x.trim()).filter(Boolean);recIdx=-1;document.body.classList.add('playing');recCard.classList.remove('on');
 const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);
 const next=()=>{recIdx++;recCard.classList.remove('on');if(recIdx>=recSteps.length){window.__close();const t=fitTarget();fly({__box:1,x:t.x,y:t.y},t.s);recTimer=setTimeout(()=>{recCard.innerHTML=`<div class="nm serif" style="text-align:center;font-size:calc(var(--rw) * .06)">中国文明地图</div><div class="pv" style="text-align:center">337 座城市 · 真实数据 · brucetools.com/map</div>`;if(showCard)recCard.classList.add('on');recTimer=setTimeout(recStop,d)},1000);return}
  const it=recSteps[recIdx];const m=it.split(/vs|VS|对比|:|：/).map(x=>x.trim()).filter(Boolean);
  if(m.length===2){const a=findCity(m[0]),b=findCity(m[1]);if(a&&b){openCompare(a,b);setTimeout(()=>{recCard.innerHTML=cardVs(a,b);if(showCard)recCard.classList.add('on')},1100)}}
  else{const c=findCity(it);if(c){fly(c,2.0);setTimeout(()=>{recCard.innerHTML=cardCity(c);if(showCard)recCard.classList.add('on')},1000)}else{const P=PV.find(p=>p.short===it||p.name===it);if(P){openProv(P,true)}}}
  recTimer=setTimeout(next,d+1000)};

 if(document.getElementById('rcTL').checked){const b=document.querySelector('#lens button[data-l="gdp"]');if(lens!=='gdp'&&b)b.click();document.body.classList.add('tl');setYear(2019);recCard.innerHTML=`<div class="nm serif" style="text-align:center;font-size:calc(var(--rw) * .06)">各城市 GDP 变化</div><div class="pv" style="text-align:center">2019 → 2025 · 颜色越亮 GDP 越高</div>`;if(document.getElementById('rcC').checked)recCard.classList.add('on');let yy=2019;const iv=setInterval(()=>{yy++;setYear(yy);if(yy>=2025){clearInterval(iv);recTimer=setTimeout(()=>{document.body.classList.remove('tl');recCard.classList.remove('on');next()},1600)}},1300);recTimer=1;return}
 recTimer=setTimeout(next,1600)}
document.getElementById('rcPlay').onclick=recPlay;
function recShot(){T('视频模式导出PNG');const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d');g.drawImage(cv,0,0);const k=c.width/W;g.textAlign='center';
 const t=document.getElementById('rcT').value,st=document.getElementById('rcS').value;g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=14*k;
 g.font=`700 ${W*.085*k}px "Noto Serif SC","Songti SC",serif`;g.fillStyle='#f2c94c';g.fillText(t,c.width/2,H*.055*k+W*.085*k);
 g.font=`${W*.04*k}px "Noto Sans SC",sans-serif`;g.fillStyle='#f3ead6';g.fillText(st,c.width/2,H*.055*k+W*.17*k);
 g.font=`${W*.022*k}px sans-serif`;g.fillStyle='rgba(240,230,210,.8)';g.shadowBlur=4*k;g.fillText('brucetools.com/map · 审图号 GS(2024)0650号（行政边界）',c.width/2,c.height-H*.015*k);
 c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(t||'中国文明地图')+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)},'image/png')}
document.getElementById('rcShot').onclick=recShot;
document.getElementById('rcLink').onclick=()=>{const q=new URLSearchParams({rec:1,t:document.getElementById('rcT').value,s:document.getElementById('rcS').value,r:document.getElementById('rcR').value,d:document.getElementById('rcD').value});const u=location.origin+location.pathname+'#'+q.toString();navigator.clipboard?navigator.clipboard.writeText(u).then(()=>{const b=document.getElementById('rcLink');b.textContent='✓ 已复制';setTimeout(()=>b.textContent='🔗 复制链接',1500)}):prompt('链接',u)};
addEventListener('keydown',e=>{if(!REC||e.target.closest('#recCtl input,#recCtl textarea'))return;if(e.key===' '){e.preventDefault();recPlay()}else if(e.key==='s'||e.key==='S')recShot();else if(e.key==='Escape')setRec(false)});
function recFromHash(){const h=location.hash.slice(1);if(!/(^|&)rec=1/.test(h))return false;const q=new URLSearchParams(h);if(q.get('t')!=null)document.getElementById('rcT').value=q.get('t');if(q.get('s')!=null)document.getElementById('rcS').value=q.get('s');if(q.get('r'))document.getElementById('rcR').value=q.get('r');if(q.get('d'))document.getElementById('rcD').value=q.get('d');setRec(true);if(q.get('play')==='1')setTimeout(recPlay,800);return true}
addEventListener('hashchange',()=>{if(location.hash!==lastHash){lastHash=location.hash;applyHash()}});
resize();fit();legend();board();draw();setTimeout(()=>{{const h=location.hash;const src=/game=/.test(h)?'游戏链接':/rec=1/.test(h)?'视频模式链接':/(^#|&)(c|p|vs)=/.test(h)?'城市分享链接':h.length>1?'其他链接':'直接打开';T('进入地图',{来源:src,设备:innerWidth<760?'手机':'电脑'})}if(recFromHash())return;if(/game=guess/.test(location.hash)){guessStart();return}if(/game=duel/.test(location.hash)){duelStart();return}applyHash()},50);
requestAnimationFrame(()=>requestAnimationFrame(()=>{const l=document.getElementById('loader');if(l){l.classList.add('out');setTimeout(()=>l.remove(),700)}}));
// deep link: #city=深圳
const m=location.hash.match(/city=([^&]+)/);if(m){const c=cities.find(x=>x.short===decodeURIComponent(m[1]));if(c)setTimeout(()=>fly(c),300)}
})();
