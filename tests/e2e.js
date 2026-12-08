// Автотесты Fac Modo (запуск: node tests/e2e.js). Нужен Playwright; для проверки доступности — axe-core (по желанию).
// Сами поднимают локальный сервер из папки репозитория. Проверяют:
//  1) E2E: приложение открывается, все вкладки работают, нет ошибок; квест даёт XP; автокопия и восстановление (restore test).
//  2) Мобильный браузер: экран iPhone с касаниями — нет ошибок и горизонтальной прокрутки.
//  3) Контракты: сообщения игр по сети (как игры разговаривают с приложением и между телефонами).
//  4) Доступность (axe-core): нет новых серьёзных нарушений.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fails++};
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const HARNESS=`<!doctype html><body><script>const g=new URLSearchParams(location.search).get('g');window.LOG=[];
const A=document.createElement('iframe'),B=document.createElement('iframe');A.src=B.src='games/'+g+'.html';document.body.append(A,B);
addEventListener('message',e=>{const m=e.data;if(!m||!m.fm)return;const from=e.source===A.contentWindow?'A':'B';LOG.push({from,m:JSON.parse(JSON.stringify(m))});
 if(m.fm==='net-send'){const to=from==='A'?B:A;setTimeout(()=>to.contentWindow.postMessage({fm:'net-msg',d:m.d},'*'),5)}});
window.go=()=>{A.contentWindow.postMessage({fm:'net-ready',host:true},'*');B.contentWindow.postMessage({fm:'net-ready',host:false},'*')};</script></body>`;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/__harness.html'){r.writeHead(200,{'Content-Type':'text/html'});return r.end(HARNESS)}
 if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const URL='http://localhost:'+srv.address().port+'/';const b=await chromium.launch();{const nc=b.newContext.bind(b);b.newContext=async o=>{const c=await nc(o);await c.addInitScript(()=>{window.FM_LANG0='ru'});return c}}
 async function open(opts){const ctx=await b.newContext(opts||{}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
  await p.goto(URL+'index.html');await p.waitForTimeout(2500);return {ctx,p,errs}}
 async function tabs(p){const t=await p.$$eval('[data-n]',x=>[...new Set(x.map(e=>e.dataset.n))]);for(const n of t){await p.evaluate(n=>{const x=document.querySelector('[data-n="'+n+'"]');x&&x.click()},n);await p.waitForTimeout(120)}return t.length}
 // 1. E2E
 {const {ctx,p,errs}=await open();const n=await tabs(p);ok(n>=4,'E2E: открываются вкладки ('+n+')');
  const xp=await p.evaluate(()=>{const a=calc().xp;const d=st.done[today]=st.done[today]||{};d.e2e={x:25,c:'read'};save();const b=calc().xp;delete d.e2e;save();return b-a});ok(xp===25,'E2E: отметка задания даёт XP');
  const r=await p.evaluate(async()=>{if(!window.abSnap)return 'нет abSnap';st.name='E2E';save();await abSnap('manual');const m=JSON.parse(localStorage.getItem('fm_bkx')).sort((a,b)=>b.id-a.id)[0];st.name='Другое';save();window.confirm=()=>true;
   const x=document.createElement('button');x.dataset.abk='restore';x.dataset.v=m.id;document.body.appendChild(x);x.click();await new Promise(r=>setTimeout(r,800));return m.ok&&st.name==='E2E'});
  ok(r===true,'Restore test: копия проверена и восстанавливается');
  ok(await p.evaluate(()=>{try{applyData('{"broken":1}');return false}catch(e){return true}}),'E2E: повреждённый файл копии не принимается');
  const cal=await p.evaluate(()=>{const R=(s,c,v)=>CALTEST.run(s,c,v),near=(a,b)=>Math.abs(a-b)<=Math.max(Math.abs(b)*.002,.01);
   const om=R('ecl','om',{u:230,r:10}),rr=R('ecl','rr',{r1:100,r2:100}),ti=R('ecl','ti',{r:100,t:20,u:440}),tr=R('ecl','tr',{s:1000,a:6600,b:440,p:'3'}),
    fc=R('mcl','fc',{p:10000,s:180,h:24}),vs=R('mcl','vs',{a:380,ta:50,b:35,tb:100,tx:50}),vk=R('mcl','vk',{mu:90,r:900}),pm=R('mcl','pm',{q:100,h:30,r:1000,e:70});
   return{n:CALTEST.count().join(','),ohm:near(om[1][2],23)&&near(om[3][2],5290),par:near(rr[0][2],200)&&near(rr[1][2],50),iso:near(ti[0][2],25),tr:near(tr[0][2],87.48)&&near(tr[2][2],15),
    fuel:near(fc[2][2],1800)&&near(fc[3][2],43.2),visc:near(vs[0][2],380),vk:near(vk[0][2],100),pump:near(pm[2][2],11.679),
    bad:!!R('ecl','om',{u:5,r:0}).err&&!!R('ecl','om',{}).hint,ui:!!document.getElementById('ecl').querySelector('[data-cal]')&&!!document.getElementById('mcl').querySelector('[data-cal]')}});
  ok(cal.n==='16,9'&&cal.ohm&&cal.par&&cal.iso&&cal.tr&&cal.fuel&&cal.visc&&cal.vk&&cal.pump&&cal.bad&&cal.ui,'Расчёты электромеханика и механика: формулы сходятся с ручным счётом ('+JSON.stringify(cal)+')');
  /* Остойчивость (stb-js). Ручной счёт:
     загрузка 2000 т·7,0 м + 3000 т·5,0 м + 500 т·2,0 м: Δ=5500 т, Σm·KG=14000+15000+1000=30000, KG=30000/5500=5,4545 м; KM=6,5 → GM=1,0455 м;
     цистерна 10×8 м, ρ=1,025: FSM=1,025·10·8³/12=437,333 т·м; + готовый FSM 112,667 → Σ=550 т·м, GG′=550/5500=0,100 м, GM испр.=0,9455 м, KG испр.=5,5545 м;
     крен w=50 т, d=10 м: tanθ=500/(5500·0,9455)=0,09615 → θ=5,49°; GM≤0 → предупреждение, не число;
     качка T=15 с, B=20, d=8, L=120: C=0,373+0,023·2,5−0,043·1,2=0,3789; GM=(2·0,3789·20/15)²=1,0209 м;
     KN 0/1,0/2,05/3,1/4,0/4,6/4,9 при KG=5: GZ=KN−5·sinθ → 0; 0,1318; 0,3399; 0,6; 0,7861; 0,7698; 0,5699;
     A0–30 (Симпсон 3/8)=3·h/8·(0+3·0,1318+3·0,3399+0,6)=0,13188; A0–40 (Симпсон 1/3)=h/3·(0+4·0,1318+2·0,3399+4·0,6+0,7861)=0,25557; A30–40=0,12369 (h=10°=0,17453 рад);
     θf=35°: A0–35=0,13188+(5°=0,08727 рад)·(0,6+0,6930)/2=0,18830, A30–35=0,05642; максимум (парабола 30–40–50): 44,2°, GZ 0,8039 м — все 6 критериев ✅.
     Плохой случай KN 0/0,1/0,2/0,3/0,35/0,38/0,38 при KG=0,5 и GM=0,1: GZ 0; 0,013; 0,029; 0,05; 0,029; −0,003; −0,053 — не проходят площади, GZ≥0,20 и GM, угол максимума ≈30° проходит. */
  const stb=await p.evaluate(()=>{const T=STBTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-4);
   const l=T.load([{m:2000,k:7},{m:3000,k:5},{m:500,k:2},{m:'',k:3}]),fs=T.fsm(10,8,1.025),tk=T.tanks([{l:10,b:8,r:1.025},{f:112.6667}]),h=T.heel(50,10,5500,0.945454545),h0=T.heel(50,10,5500,0),
    r=T.roll(15,20,8,120),g=T.gz([0,1.0,2.05,3.1,4.0,4.6,4.9],5),g2=T.gz([0,1.0,2.05,3.1,4.0,4.6,4.9],5,35),c=T.crit(g,0.9455),c2=T.crit(T.gz([0,0.1,0.2,0.3,0.35,0.38,0.38],0.5),0.1);
   const sv=JSON.stringify(st.stb||null),sd=JSON.stringify(st.dsv||null),sc=JSON.stringify(st.cgo||null);
   const btn=document.querySelector('#cgo [data-cgt=stb]');if(btn)btn.click();const ui=!!document.querySelector('#cgo #cgxw [data-sbm]')&&/учебный|study|навчальний/i.test((document.querySelector('#cgo .sbnote')||{}).textContent||'')&&!document.querySelector('#shn [data-snt=stb]');
   st.stb.ld=[{n:'L',m:'2000',k:'7'},{n:'C',m:'3000',k:'5'},{n:'F',m:'500',k:'2'}];st.stb.v.km='6.5';st.stb.fs=[{n:'T',l:'10',b:'8',r:'1.025',f:''},{n:'U',f:'112.6667'}];const ch=T.chain();
   const back=document.querySelector('#cgo [data-cgt=dsv]');if(back)back.click();const bk=!document.querySelector('#cgo [data-sbm]')&&!!document.querySelector('#cgo #cgxw [data-dvm]')&&st.cgo.t==='dsv'&&st.stb.on===0;
   st.stb=JSON.parse(sv);if(!st.stb)delete st.stb;st.dsv=JSON.parse(sd);if(!st.dsv)delete st.dsv;st.cgo=JSON.parse(sc);if(!st.cgo)delete st.cgo;save();cgoR();
   return{ld:near(l.D,5500)&&near(l.KG,5.454545)&&l.c===3,fs:near(fs,437.3333),tk:near(tk.S,550),gg:near(ch.gg,0.1)&&near(ch.GM,1.045455)&&near(ch.GMf,0.945455)&&near(ch.KGf,5.554545),
    heel:near(h.deg,5.4923,1e-3)&&h0.err==='GM',roll:near(r.C,0.3789)&&near(r.GM,1.020908),gz:near(g.y[1],0.131759)&&near(g.y[4],0.786062)&&near(g.a30,0.131880)&&near(g.a40,0.255568)&&near(g.a3040,0.123689),
    tf:g2.lim===35&&near(g2.a40,0.188299)&&near(g2.a3040,0.056419),max:near(g.ma,44.195,1e-2)&&near(g.mv,0.803868),crit:c.every(x=>x.ok===true),bad:c2.filter(x=>x.ok===false).map(x=>x.k).join(','),
    free:fmPro.has('stb')&&fmPro.pkg('stb')==='tools'&&fmPro.has('shn'),ui,back:bk,th:STBTEST.th>=10&&STBTEST.qz>=8}});
  ok(stb.ld&&stb.fs&&stb.tk&&stb.gg&&stb.heel&&stb.roll&&stb.gz&&stb.tf&&stb.max&&stb.crit&&stb.bad==='a30,a40,a3040,g30,gm'&&stb.free&&stb.ui&&stb.back&&stb.th,'Остойчивость: формулы сходятся с ручным счётом, критерии IS Code, теория, вкладка в «⚓ Груз и остойчивость» ('+JSON.stringify(stb)+')');
  /* Драфт-сюрвей (dsv-js). Ручной счёт учебного примера (DSVTEST.ex): LBP=180; dF=2,50 в корму от FP, dM=0,60 в корму от миделя, dA=5,20 в нос от AP → LBM=180−2,5−5,2=172,3 м.
     Начальный: F=(4,13+4,15)/2=4,14; M=5,50; A=6,90; t=6,90−4,14=2,76 (на корму).
       Fp=4,14−2,76·2,5/172,3=4,14−0,040046=4,099954; Mp=5,50−2,76·0,6/172,3=5,490389; Ap=6,90+2,76·5,2/172,3=6,983297; t испр.=2,883343;
       Mp−(Fp+Ap)/2=−0,0512 (перегиб); MMM=(4,099954+6,983297+6·5,490389)/8=44,025585/8=5,503198.
       Таблица 5,50/5,60: Δ=24350+0,03198·469=24364,998; TPC=46,8032; LCF=3,10−0,03198·0,05=3,09840 в корму.
       1-я=2,883343·3,09840·46,8032·100/180=+232,293; 2-я=50·2,883343²·(432,0−418,5)/180=+31,176; Δ испр.=24628,468;
       Δρ=24628,468·1,018/1,025=24460,273; вычеты 15000+280+820+95+32+12=16239 → чистое 8221,273; константа 8221,273−7850=371,273.
     Конечный: F=10,50; M=10,68; A=10,80; t=0,30; Fp=10,495647; Mp=10,678955; Ap=10,809054; t испр.=0,313407; прогиб +0,0266; MMM=10,672304.
       Таблица 10,60/10,70: Δ=47960+0,72304·512=48330,197; TPC=51,2723; LCF=1,308456 в корму. 1-я=+11,681; 2-я=50·0,313407²·21,6/180=+0,589;
       Δ испр.=48342,467; Δρ=·1,0195/1,025=48083,069; вычеты 1570 → чистое 46513,069. Груз = 46513,069−8221,273 = 38291,796 т (погружено).
     Знаки: LCF в нос при дифференте на корму → 1-я с минусом; марки в нос от FP → LBM больше LBP−dA; выгрузка → «ds». */
  const dsv=await p.evaluate(()=>{const T=DSVTEST,E=T.ex,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3);
   const a=T.survey(E.i,E.c),b=T.survey(E.f,E.c),c=T.cargo(a.net,b.net),d=T.cargo(b.net,a.net);
   const g2=T.ship({L:'100',dF:'2',dFd:'f',dA:'3'}),lf=T.survey(Object.assign({},E.i,{lcd:'f'}),E.c),bad=T.survey(Object.assign({},E.i,{fs:'4.20',ro:'1.040'}),E.c),miss=T.survey({fp:'4'},E.c);
   const sv=JSON.stringify(st.dsv||null),sb=JSON.stringify(st.stb||null),sc=JSON.stringify(st.cgo||null);
   const btn=document.querySelector('#cgo [data-cgt=dsv]');if(btn)btn.click();
   const ui=!!document.querySelector('#cgo #cgxw [data-dvm]')&&/UN\/ECE/.test((document.querySelector('#cgo .dvnote')||{}).textContent||'')&&!document.querySelector('#shn [data-snt=dsv]');
   st.dsv.c=JSON.parse(JSON.stringify(E.c));st.dsv.i=JSON.parse(JSON.stringify(E.i));st.dsv.i.dd=E.i.dd.map((w,i)=>({k:i,n:'',w:String(w)}));st.dsv.f=JSON.parse(JSON.stringify(E.f));st.dsv.f.dd=E.f.dd.map((w,i)=>({k:i,n:'',w:String(w)}));
   const run=T.run('i'),sm=T.sum(),ex=T.exTable();
   const back=document.querySelector('#cgo [data-cgt=stb]');if(back)back.click();const bk=!document.querySelector('#cgo [data-dvm]')&&!!document.querySelector('#cgo #cgxw [data-sbm]')&&st.dsv.on===0;
   st.dsv=JSON.parse(sv);if(!st.dsv)delete st.dsv;st.stb=JSON.parse(sb);if(!st.stb)delete st.stb;st.cgo=JSON.parse(sc);if(!st.cgo)delete st.cgo;save();cgoR();
   return{perp:near(a.m.cF,-0.040046,1e-6)&&near(a.m.cM,-0.009611,1e-6)&&near(a.m.cA,0.083297,1e-6)&&near(a.m.t,2.883343,1e-6)&&near(a.m.LBM,172.3,1e-9),
    mmm:near(a.m.MMM,5.503198,1e-6)&&near(a.m.dfl,-0.051236,1e-6)&&near(b.m.MMM,10.672304,1e-6)&&b.m.dfl>0,
    hyd:near(a.h.D,24364.998)&&near(a.h.T,46.80320,1e-5)&&near(a.h.C,3.098401,1e-6)&&a.h.Di&&near(b.h.D,48330.197),
    trim:near(a.c1,232.2934)&&near(a.c2,31.17625)&&near(b.c1,11.68095)&&near(b.c2,0.589343,1e-5),dens:near(a.Dr,24460.273)&&near(b.Dr,48083.069),
    net:near(a.S,16239,1e-9)&&near(a.net,8221.273)&&near(b.net,46513.069)&&near(a.cst,371.273),cargo:near(c.w,38291.796)&&c.k==='ld'&&d.k==='ds',
    sign:near(g2.LBM,99,1e-9)&&lf.c1<0&&near(lf.c1,-232.2934),warn:bad.w.map(x=>x[0]).join(','),miss:miss.miss.join(','),
    free:fmPro.has('dsv')&&fmPro.pkg('dsv')==='tools'&&fmPro.has('shn'),ui,back:bk,run:/8221\.3/.test(run)&&/24460\.3/.test(run),sum:/38291\.8/.test(sm),ex:/38[ ,.]?291[,.]8/.test(ex),th:T.th>=12&&T.qz>=8}});
  ok(dsv.perp&&dsv.mmm&&dsv.hyd&&dsv.trim&&dsv.dens&&dsv.net&&dsv.cargo&&dsv.sign&&dsv.warn==='list,ro'&&dsv.miss==='M,A'&&dsv.free&&dsv.ui&&dsv.back&&dsv.run&&dsv.sum&&dsv.ex&&dsv.th,'Драфт-сюрвей: поправки, MMM, дифферент, плотность, вычеты и груз сходятся с ручным счётом, теория, вкладка в «⚓ Груз и остойчивость» ('+JSON.stringify(dsv)+')');
  /* 💧 Танки и балласт (tkb-js, вкладка в «⚓ Груз и остойчивость»). Ручной счёт учебного примера (TKBTEST.ex): LBP = 180, Tн 6,20, Tк 7,40 → t = +1,20 м (на корму), крен 0, ρ забортной 1,025.
     WBT P (зондирование 185, труба x = +4,5 м в корму): поправка = −1,20·4,5/180·100 = −3,0 см → 182,0; таблица 175 → 247,5 и 200 → 285,0: V = 247,5 + 7·37,5/25 = 258,0 м³; 258,0·1,025 = 264,45 т; 258/420 = 61,4 %.
     WBT S (пустота 140, высота трубы 320, таблица по зондированию): зондирование 180, поправка −3,0 → 177,0 (пустота 143,0); V = 247,5 + 2·1,5 = 250,5 м³; ·1,025 = 256,7625 т.
     FWT (ДП, x = −2,0): поправка = +1,20·2/180·100 = +1,3333 → 251,3333; таблица 200 → 80, 300 → 120: V = 80 + 51,333·0,4 = 100,5333 м³; ρ 1,000 → 100,5333 т.
     APT (готовая поправка −5 см): 320 → 315; таблица 0 → 0, 400 → 200: V = 157,5 м³; ·1,025 = 161,4375 т. Балласт = 264,45 + 256,7625 + 161,4375 = 682,65 т; пресная = 100,5333 т.
     Борта: ЛБ 264,45, ПБ 256,7625 → разница 7,6875 т = 1,475 % от 521,2125 — норма (≤ 2 %). Крен 1° на ПБ, труба y = −6 (к ЛБ): −tg 1°·(−6)·100 = +10,4727 см. Замер 182 см (258 м³): при ρ 1,018 — 262,644 т, пресная — 258 т.
     Ошибки: замер 310 → 307, V = 429,45 > 420 (полный танк) → 🔴; таблица «10 0 / 100 50», замер 5 → 0 м³ при ненулевом замере → 🔴; пустота 400 > высоты трубы 320 → 🔴;
     пустота ПБ 200 → зондирование 117, V = 120 + 17·127,5/75 = 148,9 → разница бортов 26,8 % > 2 % → 🟡; ρ 1,040 → 🟡.
     Перенос в начальный сюрвей примера DSVTEST: балласт 15000 → 682.65, пресная 280 → 100.53; вычеты 682,65 + 100,53 + 820 + 95 + 32 + 12 = 1742,18 → чистое = 24460,273 − 1742,18 = 22718,093 т. */
  const tkb=await p.evaluate(async()=>{const T=TKBTEST,E=T.ex,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3),w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),r={},
    sv={t:JSON.stringify(st.tkb||null),d:JSON.stringify(st.dsv||null),c:JSON.stringify(st.cgo||null)},cl=o=>JSON.parse(JSON.stringify(o));
   const a=T.tot(cl(E)),x=a.T;
   r.num=near(x[0].sc,182)&&near(x[0].V,258)&&near(x[0].m,264.45)&&near(x[0].pc,61.4286,1e-3)&&near(x[1].sc,177)&&near(x[1].zc,143)&&near(x[1].V,250.5)&&near(x[1].m,256.7625)
    &&near(x[2].sc,251.3333,1e-3)&&near(x[2].m,100.5333,1e-3)&&x[2].ro===1&&near(x[3].sc,315)&&near(x[3].m,161.4375)&&near(a.b,682.65)&&near(a.f,100.5333,1e-3)&&near(a.dp,1.4749,1e-3);
   r.side=x[0].sd==='p'&&x[1].sd==='s'&&x[2].sd==='c'&&T.side({nm:'ЛБ №3'})==='p'&&T.side({nm:'DB 2S'})==='s'&&T.side({nm:'FPT'})==='c'&&T.side({nm:'X',sd:'s'})==='s';
   r.trim=near(T.trim({tf:'6.20',ta:'7.40'}),1.2)&&near(T.trim({tr:'-0.5',tf:'6',ta:'7'}),-0.5);
   const hl=T.tank({lb:'180',hl:'1',ro:'1.025'},{z:'185',y:'-6',tb:E.r[0].tb});r.heel=near(hl.ch,10.4727,1e-3)&&near(hl.sc,195.4727,1e-3);
   const lv=s=>T.calc(s).lv,e1=cl(E);e1.r[0].z='310';const e2=cl(E);e2.r[0].tb='10 0\n100 50';e2.r[0].z='5';e2.r[0].x='';const e3=cl(E);e3.r[1].z='400';const e4=cl(E);e4.r[1].z='200';const e5=cl(E);e5.v.ro='1.040';
   r.lv=lv(cl(E))==='G'&&lv(e1)==='R'&&lv(e2)==='R'&&lv(e3)==='R'&&lv(e4)==='Y'&&T.tot(e4).dp>2&&lv(e5)==='Y'&&near(T.tot(e1).b,256.7625+161.4375);
   r.ro=near(T.tank({ro:'1.018'},{z:'182',tb:E.r[0].tb}).m,262.644)&&near(T.tank({},{z:'182',tb:E.r[0].tb}).m,264.45)&&near(T.tank({ro:'1.018'},{z:'182',ty:'f',tb:E.r[0].tb}).m,258);
   r.tab=Object.keys(CGX).join(',').startsWith('stb,dsv,tkb,dlc,imd,lsh,bwe')&&fmPro.has('tkb')&&fmPro.pkg('tkb')==='tools';
   q('#cgo [data-cgt=tkb]').click();await w(100);st.tkb.p='c';cgoR();await w(50);q('#cgo [data-mtex]').click();await w(150);
   r.ui=!!q('#cgo #tkbo .tkbs')&&!!q('#cgo #tkbo figure svg')&&/682\.65/.test(q('#tkbo').textContent)&&/документацией судна и правилами компании/.test((q('#cgo .mtnote')||{}).textContent||'')&&st.tkb.on===1&&!!q('#cgo [data-cgt=tkb].cur');
   /* перенос в вычеты: в начальном сюрвее уже есть числа → спрашивает; «нет» — ничего не меняется */
   const D=DSVTEST.ex;st.dsv={c:cl(D.c),i:cl(D.i),f:cl(D.f)};st.dsv.i.dd=D.i.dd.map((v,i)=>({k:i,n:'',w:String(v)}));st.dsv.f.dd=D.f.dd.map((v,i)=>({k:i,n:'',w:String(v)}));
   let asked=0;const oc=window.confirm;window.confirm=()=>{asked++;return false};q('#cgo [data-mtb="dsv:i"]').click();await w(50);const keep=st.dsv.i.dd[0].w==='15000'&&asked===1;
   window.confirm=()=>{asked++;return true};q('#cgo [data-mtb="dsv:i"]').click();await w(50);window.confirm=oc;const s1=DSVTEST.survey(st.dsv.i,st.dsv.c);
   r.dsv=keep&&asked===2&&st.dsv.i.dd[0].w==='682.65'&&st.dsv.i.dd[1].w==='100.53'&&st.dsv.i.dd[2].w==='820'&&near(s1.S,1742.18,1e-6)&&near(s1.net,22718.093,2e-3)&&!!q('#cgo .tkbok [data-mtb="go:dsv"]');
   /* «прочее» — своей строкой; пустой конечный сюрвей — без вопроса */
   st.tkb.r.push({nm:'Sludge',ty:'o',ro:'0.95',z:'100',tb:'0 0\n200 20'});st.dsv.f.dd.forEach(x=>x.w='');asked=0;window.confirm=()=>{asked++;return true};
   const tf=T.toDsv('f');window.confirm=oc;const orow=st.dsv.f.dd.find(x=>x.k==null);r.oth=!!tf&&asked===0&&!!orow&&orow.w==='9.50'&&st.dsv.f.dd[0].w==='682.65';st.tkb.r.pop();
   T.toDsv('i',null,1);cgoR();await w(50);q('#cgo [data-mtb="go:dsv"]').click();await w(100);
   r.go=st.cgo.t==='dsv'&&st.dsv.m==='i'&&!!q('#cgo [data-cgt=dsv].cur')&&!!q('#cgo #cgxw [data-dvm]');
   /* теория: 6 тем, 5 вопросов, живая схема «замер по трубе при дифференте» */
   q('#cgo [data-cgt=tkb]').click();await w(50);q('#cgo [data-mtp=t]').click();await w(50);const dt=q('#cgo details.mtth[data-mti="2"]');dt.open=true;await w(150);
   const th=T.th();r.th=th.t===6&&th.q===5&&th.w&&!!dt.querySelector('figure.mtf svg polygon')&&!!q('#cgo details.mtth[data-mti="0"] figure');
   st.tkb=JSON.parse(sv.t);if(!st.tkb)delete st.tkb;st.dsv=JSON.parse(sv.d);if(!st.dsv)delete st.dsv;st.cgo=JSON.parse(sv.c);if(!st.cgo)delete st.cgo;save();cgoR();
   return r});
  ok(Object.values(tkb).every(v=>v===true),'Танки и балласт: интерполяция, поправки на дифферент и крен, плотность, итоги по бортам, 🔴/🟡, перенос в вычеты драфт-сюрвея (DSVTEST считает с ними), теория и живая схема ('+JSON.stringify(tkb)+')');
  /* Груз: осадка, IMDG, крепление, балласт (cgx2-js, четыре вкладки в «⚓ Груз и остойчивость»). Ручной счёт учебных примеров (CGX2TEST.ex):
     dlc: LBP 190, Tн 8,20, Tк 8,90, TPC 50, MTC 620, LCF +2,0. Грузы 600 т (LCG −70), 900 (+5), 400 (+55), −150 (−88): Σw = 1750 т → погружение 1750/50 = 35,0 см.
      Моменты от F: 600·(−72) = −43 200; 900·3 = 2700; 400·53 = 21 200; −150·(−90) = +13 500 → Σ = −5800 т·м → Δt = −5800/620 = −9,35484 см (на нос).
      ΔTк = −9,35484·(95 − 2)/190 = −4,57895 см; ΔTн = +9,35484·(95 + 2)/190 = +4,77589 см. Tн = 8,20 + 0,35 + 0,0477589 = 8,597759; Tк = 8,90 + 0,35 − 0,0457895 = 9,204211; t = +0,606452 м.
      Проверка: ΔTк − ΔTн = −9,35484 = Δt. 1750/40 000 = 4,4 % < 5 % — 🟢; макс. осадка 9,10 < 9,204 → 🔴; Δ = 30 000 → 5,8 % → 🟡; LCF 100 > LBP/2 → 🔴 (ошибка).
     imd (таблица IMDG 7.2.4): 3 + 5.1 = 2; 4.3 + 8 = 1; 5.1 + 4.2 = 2; 6.2 + 2.1 = 4; 6.1 + 1.4 = X; 1.1 + 1.3 = *; таблица симметрична. Пара примера 3 + 5.1 → 🟡; 6.2 + 2.1 → 🔴; 4.3 + 8 → 🟢.
     lsh: 20 т → нужно 20·9,81 = 196,2 кН с борта. ЛБ: цепь 160·0,5 = 80, цепь 80, веб-лента MSL 50 → 210 кН (+7,0 % → 🟡); ПБ: 80 + 80 + талреп 160·0,5 = 80 → 240 кН (+22,3 % → 🟢).
      CS = MSL/1,5 = 53,33 кН у цепи. Без одной цепи ЛБ: 130 < 196,2 → 🔴. Трос одноразовый BS 100 → 80, многоразовый → 30, канат → 33,3. Угол 70° → 🟡.
     bwe: WBT P 1200 м³, 600 м³/ч, последовательно, 100 %: (1200 + 1200)/600 = 4 ч → 08:00–12:00; WBT S так же → 12:00–16:00; FPT 800, 400 м³/ч, прокачка: 3·800/400 = 6 ч → 16:00–22:00;
      APT 450, 80 %, 300 м³/ч, прокачка: (90 + 1350)/300 = 4,8 ч = 288 мин → 22:00–02:48 (+1). Всего 240 + 240 + 360 + 288 = 1128 мин = 18 ч 48 мин; откачано 1200 + 1200 + 2400 + 1350 = 6150 м³.
      240 миль и 3800 м — 🟢; 120 миль — 🟡; 30 миль — 🔴; 30 миль с BWTS — 🟡. */
  const cx2=await p.evaluate(async()=>{const T=CGX2TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3),w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),cl=o=>JSON.parse(JSON.stringify(o)),r={},K=['dlc','imd','lsh','bwe'],
    sv={};K.concat(['cgo','dsv']).forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   const d=T.dlc(cl(T.ex.dlc));r.dlc=near(d.Sw,1750)&&near(d.sk,35)&&near(d.dt,-9.35484)&&near(d.dA,-4.57895)&&near(d.dF,4.77589)&&near(d.Tf,8.597759,1e-5)&&near(d.Ta,9.204211,1e-5)&&near(d.t,0.606452,1e-5)&&near(d.dA-d.dF,d.dt,1e-9);
   const dl=s=>{st.dlc=s;return CGX.dlc.run().lv},e1=cl(T.ex.dlc);e1.v.tmx='9.10';const e2=cl(T.ex.dlc);e2.v.dsp='30000';const e3=cl(T.ex.dlc);e3.v.lcf='100';const e4=cl(T.ex.dlc);e4.v.tf='8.95';
   r.dlv=[dl(cl(T.ex.dlc)),dl(e1),dl(e2),dl(e3),dl(e4)].join('')==='GRYRY';
   const I=T.imd;r.imd=I.sym()&&I.sg.length===17&&I.seg('3','51')==='2'&&I.seg('51','3')==='2'&&I.seg('43','8')==='1'&&I.seg('51','42')==='2'&&I.seg('62','21')==='4'&&I.seg('61','1d')==='X'&&I.seg('1a','1c')==='*'&&I.seg('9','3')==='X';
   const im=(a,b)=>{st.imd={v:{a,b},r:[]};return CGX.imd.run().lv};r.ilv=im('3','51')==='Y'&&im('62','21')==='R'&&im('43','8')==='G'&&im('9','8')==='Y';
   const l=T.lsh(cl(T.ex.lsh));r.lsh=near(l.need,196.2)&&near(l.P.s,210)&&near(l.S.s,240)&&l.P.lv==='Y'&&l.S.lv==='G'&&near(l.min.msl,50)&&near(l.T[0].cs,53.3333,1e-3);
   const l2=cl(T.ex.lsh);l2.r.splice(0,1);const l3=cl(T.ex.lsh);l3.r[3].a='70';const kk=k=>T.lsh({v:{m:'1'},r:[{k,sd:'p',bs:'100'}]}).P.s;
   r.llv=T.lsh(l2).P.lv==='R'&&T.lsh(l3).lv.indexOf('Y')>=0&&near(kk('w1'),80)&&near(kk('wr'),30)&&near(kk('fr'),33.333)&&near(kk('sb'),70)&&near(kk('wb'),50);
   const b=T.bwe(cl(T.ex.bwe));r.bwe=near(b.tm,1128)&&near(b.Vx,6150)&&b.loc==='G'&&b.T.map(x=>x.a+'-'+x.b).join(',')==='480-720,720-960,960-1320,1320-1608'&&/02:48 \(\+1/.test(T.bweTxt(cl(T.ex.bwe)));
   const bw=(ds,bt)=>{const s=cl(T.ex.bwe);s.v.ds=ds;s.v.bt=bt;st.bwe=s;return CGX.bwe.run().lv};r.blv=bw('240','0')==='G'&&bw('120','0')==='Y'&&bw('30','0')==='R'&&bw('30','1')==='Y';
   r.reg=Object.keys(CGX).join(',').startsWith('stb,dsv,tkb,dlc,imd,lsh,bwe')&&K.every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools'&&DUTTL[k]&&DUTTL[k][2]==='cgo')&&K.every(k=>DUTDTL.co.some(g=>g[1].includes(k)))
    &&(()=>{const o={dlc:[],imd:'x',lsh:{},bwe:1};fmHeal(o);return!o.dlc&&!o.imd&&!!o.lsh&&!o.bwe})()&&/IMDG/.test(window.uxKW?uxKW('cgo'):'')&&/балласт/i.test(window.gdDesc?gdDesc('cgo'):'');
   /* интерфейс: пример → числа, схема, своя пометка; теория — 6 тем, 5 вопросов, урок по шагам */
   uxP.cgo.b.click();await w(300);const ui={};
   for(const k of K){q('#cgo [data-cgt='+k+']').click();await w(80);st[k].p='c';cgoR();await w(50);q('#cgo [data-mtex]').click();await w(150);
    const o=q('#cgo #'+k+'o');ui[k]=!!o&&!!o.querySelector('figure.mtf svg')&&st[k].on===1&&!!q('#cgo [data-cgt='+k+'].cur')&&/Loading manual, Cargo Securing Manual, IMDG Code/.test((q('#cgo .mtnote')||{}).textContent||'');
    ui[k+'t']=({dlc:/8\.60[\s\S]*9\.20/,imd:/2[\s\S]*(Отдельно от|Separated from|Окремо від)/,lsh:/196\.2[\s\S]*210\.0[\s\S]*240\.0/,bwe:/18 (ч|h|год) 48/})[k].test(o.textContent);
    q('#cgo [data-mtp=t]').click();await w(50);const th=T.th(k),ds=[...document.querySelectorAll('#cgo details.mtth[data-mti]')];ds.forEach(x=>x.open=true);await w(300);
    const sp=q('#cgo .cxst'),nx=sp&&sp.querySelector('[data-cxs=n]');if(nx)nx.click();await w(50);
    ui[k+'h']=th.t===6&&th.q===5&&th.w&&document.querySelectorAll('#cgo .mtlvf figure.mtf').length>=2&&!!sp&&/(Шаг|Step|Крок) 2 \//.test(sp.querySelector('.cxsc').textContent)&&sp.querySelectorAll('.cxsb button').length===3}
   r.ui=Object.values(ui).every(Boolean)||JSON.stringify(ui);
   /* таблица всех пар, «Скопировать», LBP из драфт-сюрвея */
   q('#cgo [data-cgt=imd]').click();await w(50);st.imd=cl(T.ex.imd);st.imd.p='c';cgoR();await w(80);r.mx=document.querySelectorAll('#cgo .cxmx td').length===16&&!!q('#cgo .cxmx td.cxY');
   q('#cgo [data-cgt=bwe]').click();await w(50);st.bwe=cl(T.ex.bwe);st.bwe.p='c';cgoR();await w(80);r.cp=!!q('#cgo [data-mtb="cp:1"]')&&/WBT P/.test(q('#cgo .cxbx pre').textContent);
   st.dsv={c:{L:'180'}};q('#cgo [data-cgt=dlc]').click();await w(50);st.dlc={p:'c',v:{tf:'7',ta:'7.5',tpc:'30',mtc:'300'},r:[{w:'100',g:'10'}]};cgoR();await w(80);const lbb=q('#cgo [data-mtb="lb:1"]');if(lbb)lbb.click();await w(80);
   r.lb=!!lbb&&st.dlc.v.lb==='180'&&/7\.0[0-9]/.test(q('#cgo #dlco').textContent);
   if(window.fmClose)fmClose();await w(80);K.concat(['cgo','dsv']).forEach(k=>{const v=JSON.parse(sv[k]);if(v)st[k]=v;else delete st[k]});save();cgoR();
   return r});
  ok(Object.values(cx2).every(v=>v===true),'Груз: осадка, IMDG, крепление, балласт — числа сходятся с ручным счётом, таблица 7.2.4 симметрична, 🟢🟡🔴, вкладки в «⚓ Груз и остойчивость», теория с уроком по шагам ('+JSON.stringify(cx2)+')');
  /* Груз и безопасность: новые инструменты (cgx3-js: hvn, lrt, icg, mor — вкладки в «⚓ Груз и остойчивость»; lfs — в «🛟 Инструментах безопасности»). Ручной счёт учебных примеров (CGX3TEST.ex):
     hvn (Magnus, a = 17,62, b = 243,12): 25 °C, 70 % → Td = 19,15 °C. Трюм 24 °C / 75 % → Td трюма 19,29. Гигроскопичный груз 24 °C:
      00:00 18/80 → Td 14,50 < 19,29 — вентилировать 🟢; 04:00 16/90 → 14,36 🟢; 08:00 20/95 → 19,17 (разница 0,12 < 0,5) — вентилировать 🟡; 12:00 26/85 → 23,28 > 19,29 — закрыть, до потения груза 24 − 23,28 = 0,72 < 1 🟡;
      16:00 28/85 → 25,24 ≥ 24 — закрыть 🔴 (потение груза); 20:00 21/70 → 15,32 🟢. Итог 🔴.
     lrt: 30 000 т, погрузчики 1500 т/ч (стоит 2 ч) и 1200 т/ч (1 ч): 1500(T − 2) + 1200(T − 1) = 30 000 → T = 34 200/2700 = 12,667 ч = 12 ч 40 мин, 08:00 → 20:40; Qэф = 30 000/12,667 = 2368 т/ч.
      Балласт 12 000 м³ × 1,025 = 12 300 т, 1500 м³/ч → 8 ч. Не позже T − 1 − 8 = 3,667 ч (11:40); не раньше 12 300/2368 − 8 < 0 → 0. Осадка 6,50 + 30 000/45/100 − 12 300/45/100 = 10,433 ≤ 10,80 → 🟢;
      макс. 10,40 → 🔴; насос 1000 м³/ч → 12 ч > 12,667 − 1 → 🔴 (окна нет); 1100 м³/ч → 10,91 ч, окно 0,76 ч < 1 → 🟡.
     icg (по толщине): палуба 450 м² × 10 см × 9 = 90 кг/м² → 40,5 т; борт 300 м² × 5 см × 9 = 45 кг/м², оба → 27,0 т; m = 67,5 т, Z = (40,5·6,5 + 27·7,5)/67,5 = 6,90 м.
      ΔKG = 67,5·(6,90 − 4,80)/1567,5 = 0,09043; GM′ = 0,30 − 0,09043 = 0,20957, падение 30,1 % → 🟡. До GM 0,15: 0,15·1500/(2,1 − 0,15) = 115,4 т. Нормы (30 и 7,5 кг/м²): 13,5 + 4,5 = 18 т → ΔKG 0,0231 🟢. Лёд вдвое (20/10 см): 135 т → GM 0,127 < 0,15 🔴.
     mor: ветер 0,5·1,225·1,0·3000·20² = 735 кН; течение 0,5·1025·0,6·1800·0,2572²·2,476 (H/T 1,357) = 79,3 кН; F = 814,3 кН. Σ(n·sinα·cosβ) = 4·0,9698 + 6·0,4924 + 4·0,1386 = 7,388 → T = 110,2 кН;
      синт. WLL 250 → 44 % 🟢, сталь 330 → 33 % 🟢. Ветер 35 уз (18,0 м/с) → синт. > 100 % 🔴.
     lfs (грузовое, SOLAS III/31): 24 чел.; шлюпки 30 + 30 → 125 % 🟢; плоты ЛБ 25 + носовой 6 = 31 → 129 % 🟢; потеря борта: 30 + 25 + 6 = 61. 28 чел.: 31/28 = 111 %, но шлюпки 30/28 = 107 % < 110 → 🟡; 31 чел.: шлюпки 97 % → 🔴. */
  const cx3=await p.evaluate(async()=>{const T=CGX3TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3),w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),cl=o=>JSON.parse(JSON.stringify(o)),r={},K=['hvn','lrt','icg','mor'],
    sv={};K.concat(['lfs','cgo','sft']).forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   r.dew=near(T.dew(25,70),19.15,0.01);
   const h=T.hvn(cl(T.ex.hvn));r.hvn=near(h.TdH,19.29,0.01)&&h.R.map(x=>x.d).join('')==='VVVCCV'&&h.R.map(x=>x.lv).join('')==='GGYYRG'&&near(h.R[3].Td,23.28,0.01)&&near(h.R[4].Td,25.24,0.01);
   const l=T.lrt(cl(T.ex.lrt));r.lrt=near(l.T,12.6667)&&near(l.Qe,2368.42,0.01)&&near(l.Bt,12300)&&near(l.Tb,8)&&near(l.L1,3.6667)&&near(l.tb,3.6667)&&near(l.Tend,10.4333)&&near(l.pk,10.4333);
   const lv=(k,f)=>{const s=cl(T.ex[k]);f(s);st[k]=s;return T.run(k).lv};
   r.llv=[lv('lrt',s=>0),lv('lrt',s=>s.v.tmx='10.40'),lv('lrt',s=>s.v.bq='1000'),lv('lrt',s=>s.v.bq='1100')].join('')==='GRRY';
   const c=T.icg(cl(T.ex.icg));r.icg=near(c.m,67.5)&&near(c.Z,6.9)&&near(c.dKG,0.090431,1e-5)&&near(c.GM2,0.209569,1e-5)&&near(c.drop,0.3014,1e-3)&&near(c.mmax,115.385,0.01)&&near(c.sink,10.3846,1e-3);
   r.ilv=[lv('icg',s=>0),lv('icg',s=>s.v.m='n'),lv('icg',s=>{s.v.hh='20';s.v.hv='10'})].join('')==='YGR';
   const m=T.mor(cl(T.ex.mor));r.mor=near(m.Fw,735)&&near(m.Fc,79.35,0.05)&&near(m.k,2.47619,1e-4)&&near(m.S,7.388,0.01)&&near(m.T,110.22,0.05)&&m.R.map(x=>x.lv).join('')==='GGGG';
   r.mlv=lv('mor',s=>0)==='G'&&lv('mor',s=>s.v.vw='35')==='R';
   const f=T.lfs(cl(T.ex.lfs));r.lfs=f.C.map(x=>Math.round(x.r*100)).join()==='125,125,129,129,254,254'&&f.lp===61&&f.all===116;
   r.flv=[lv('lfs',s=>0),lv('lfs',s=>s.v.pob='28'),lv('lfs',s=>s.v.pob='31')].join('')==='GYR';
   r.reg=Object.keys(CGX).join(',').indexOf('hvn,lrt,icg,mor')>=0&&!!SFX.lfs&&SFX.lfs.grp==='lsa'&&K.concat(['lfs']).every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools'&&DUTTL[k])
    &&K.every(k=>DUTTL[k][2]==='cgo'&&DUTDTL.co.some(g=>g[1].includes(k)))&&DUTTL.lfs[2]==='sft'&&DUTDTL.o3[0][1].includes('lfs')
    &&(()=>{const o={hvn:[],lrt:'x',icg:{},mor:1,lfs:2};fmHeal(o);return!o.hvn&&!o.lrt&&!!o.icg&&!o.mor&&!o.lfs})()&&/обледенение/.test(window.uxKW?uxKW('cgo'):'')&&/шлюпк/.test(window.uxKW?uxKW('sft'):'');
   /* интерфейс: пример → схема, теория 6 тем / 5 вопросов, урок по шагам и ещё живая схема */
   uxP.cgo.b.click();await w(300);const ui={};
   const chk=async(sel,k,re)=>{q(sel+' [data-mtex]').click();await w(150);const o=q(sel+' #'+(sel==='#sft'?'sfo':k+'o'));ui[k]=!!o&&!!o.querySelector('figure.mtf svg')&&re.test(o.textContent)&&!/NaN|undefined/.test(q(sel).textContent);
    q(sel+' [data-mtp=t]').click();await w(50);const th=T.th(k),ds=[...document.querySelectorAll(sel+' details.mtth[data-mti]')];ds.forEach(x=>x.open=true);await w(300);
    const sp=q(sel+' figure.mtst'),nx=sp&&sp.querySelector('[data-mts=n]');if(nx)nx.click();await w(50);
    ui[k+'h']=th.t===6&&th.q===5&&th.w&&ds.length===6&&document.querySelectorAll(sel+' .mtlvf figure.mtf').length>=2&&!!sp&&/(Шаг|Step|Крок) 2 \//.test(sp.textContent);q(sel+' [data-mtp=c]').click();await w(50)};
   for(const k of K){q('#cgo [data-cgt='+k+']').click();await w(80);st[k]={p:'c'};cgoR();await w(50);
    await chk('#cgo',k,({hvn:/25\.2[\s\S]*19\.3/,lrt:/12 (ч|h|год) 40[\s\S]*11:40/,icg:/0\.210[\s\S]*30\.1/,mor:/814\.3[\s\S]*110\.2/})[k]);
    ui[k+'n']=st[k].on===1&&/Loading manual, Cargo Securing Manual, OCIMF MEG4/.test((q('#cgo .mtnote')||{}).textContent||'')}
   if(window.fmClose)fmClose();await w(150);uxP.sft.b.click();await w(300);sftGo('lfs');await w(50);st.lfs={p:'c'};sftR();await w(50);await chk('#sft','lfs',/125[\s\S]*129[\s\S]*61/);
   r.ui=Object.values(ui).every(Boolean)||JSON.stringify(ui);r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   if(window.fmClose)fmClose();await w(80);K.concat(['lfs','cgo','sft']).forEach(k=>{const v=JSON.parse(sv[k]);if(v)st[k]=v;else delete st[k]});save();cgoR();sftR();
   return r});
  ok(Object.values(cx3).every(v=>v===true),'Груз и безопасность: новые инструменты — вентиляция трюмов, темп погрузки и балласт, обледенение, швартовы, места в шлюпках; числа сходятся с ручным счётом, 🟢🟡🔴, теория с уроком по шагам ('+JSON.stringify(cx3)+')');
  /* Безопасность: закрытые помещения, PSC, расписание (sf3-js, вкладки в «🛟 Инструментах безопасности»). Ручной счёт (SF3TEST.ex.ecs, сейчас 10:20):
     ecs: верх 10:05 O₂ 20,9 LEL 0 H₂S 0 CO 0; середина 10:08 20,9/0/0/2; низ 10:10 20,8/0/0/3 — все в норме (O₂ 20,8–21,5, LEL ≤ 1 %, H₂S ≤ 1, CO ≤ 10), последний замер 10:10 → 10 мин ≤ 30 → 🟢 «можно входить».
      низ O₂ 19,0 < 19,5 → 🔴 «нельзя»; низ H₂S 3 (1…5) → 🟡 «только в аппарате»; сейчас 10:50 → 40 мин > 30 → 🟡 «перемерь»; без верхней точки → 🟡 «перемерь» (не все уровни); LEL 2 % > 1 → 🔴.
     pss: 30–40 пунктов; пусто — 🔴 (важные не отмечены); все важные — 🟡; все — 🟢.
     mus: вопросов ≥ 20, в каждом 4 разных варианта и ровно один верный; раунд 10 вопросов, все верно → счёт 10, лучший 10. */
  const sf3=await p.evaluate(async()=>{const T=SF3TEST,w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),cl=o=>JSON.parse(JSON.stringify(o)),r={},K=['ecs','pss','mus'],sv={};
    K.concat(['sft']).forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   const e=s=>{const o=T.ecs(s);return o.lv+':'+o.dec},ex=()=>cl(T.ex.ecs);
   const a=T.ecs(ex());r.ecs=a.lv==='G'&&a.dec==='ok'&&a.age===10&&a.R.length===3;
   r.ecsv=[e((s=>{s.r[2].o2='19.0';return s})(ex())),e((s=>{s.r[2].h2s='3';return s})(ex())),e((s=>{s.v.tn='10:50';return s})(ex())),e((s=>{s.r.shift();return s})(ex())),e((s=>{s.r[1].lel='2';return s})(ex()))].join()==='R:no,Y:ba,Y:re,Y:re,R:no';
   r.txt=/Enclosed Space Entry Permit/i.test(T.txt(ex()))&&/10:10/.test(T.txt(ex()));
   const it=T.items();r.items=it.length>=30&&it.length<=40&&new Set(it.map(x=>x.id)).size===it.length;
   const pv=f=>{const v={};it.forEach(x=>{if(f(x))v[x.id]='2026-12-08'});return T.pss({v}).lv};r.pss=[pv(x=>0),pv(x=>x.imp),pv(x=>1)].join('')==='RYG';
   const QS=T.qs();r.qs=QS.length>=20&&QS.every(x=>x.o.length===4&&x.o.filter(k=>k===x.k).length===1&&x.o.indexOf(x.k)===x.c&&new Set(x.tx).size===4);
   r.draw=T.draw()===0;
   r.reg=K.every(k=>!!SFX[k]&&fmPro.pkg(k)==='tools'&&DUTTL[k]&&DUTTL[k][2]==='sft')&&SFX.ecs.grp==='wrk'&&SFX.pss.grp==='wrk'&&SFX.mus.grp==='drl'
    &&DUTDTL.o3.some(g=>['ecs','pss','mus'].every(k=>g[1].includes(k)))&&(()=>{const o={ecs:[],pss:'x',mus:1};fmHeal(o);return!o.ecs&&!o.pss&&!o.mus})()&&/muster/i.test(window.uxKW?uxKW('sft'):'');
   /* интерфейс */
   uxP.sft.b.click();await w(300);const ui={};r.gr=[...document.querySelectorAll('#sft .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join();
   for(const k of K){sftGo(k);await w(60);st[k]={p:'c'};if(k==='ecs')T.now('10:20');sftR();await w(60);const xb=q('#sft [data-mtex]');if(xb){xb.click();await w(150)}
    const o=q('#sfo');ui[k]=!!o&&!!o.querySelector('figure.mtf svg')&&!/NaN|undefined/.test(q('#sft').textContent)&&(k!=='ecs'||(st.ecs.r.length===3&&!!o.querySelector('[data-mtb="cp:1"]')));
    q('#sft [data-mtp=t]').click();await w(50);const th=T.th(k),ds=[...document.querySelectorAll('#sft details.mtth[data-mti]')];ds.forEach(x=>x.open=true);await w(300);
    const sp=q('#sft figure.mtst'),nx=sp&&sp.querySelector('[data-mts=n]');if(nx)nx.click();await w(50);
    ui[k+'h']=th.t===6&&th.q===5&&!!th.w&&ds.length===6&&document.querySelectorAll('#sft .mtlvf figure').length>=3&&!!sp&&/(Шаг|Step|Крок) 2 \//.test(sp.textContent);
    q('#sft [data-mtp=c]').click();await w(50)}
   T.now(null);
   /* PSC: отметка кнопкой */
   sftGo('pss');st.pss={p:'c',v:{}};sftR();await w(60);const cb=q('#sfo [data-mtb^="ck:"]');const id=cb&&cb.dataset.mtb.slice(3);if(cb)cb.click();await w(60);r.ck=!!id&&!!st.pss.v[id];
   /* тренажёр: раунд из 10, все ответы верные */
   sftGo('mus');st.mus={p:'c',v:{m:'t'}};sftR();await w(60);let ok=0;
   for(let i=0;i<10;i++){const z=st.mus.z;if(!z)break;const Q=QS[z.o[z.k]],b=q('#sfo [data-mtb="qa:'+Q.c+'"]');if(!b)break;b.click();await w(30);const nb=q('#sfo [data-mtb="qn:1"]');if(!nb)break;nb.click();await w(30);ok++}
   r.mus=ok===10&&st.mus.z.s===10&&!!st.mus.b&&st.mus.b.s===10&&/10 \/ 10/.test(q('#sfo').textContent);
   r.ui=Object.values(ui).every(Boolean)||JSON.stringify(ui);r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   if(window.fmClose)fmClose();await w(80);K.concat(['sft']).forEach(k=>{const v=JSON.parse(sv[k]);if(v)st[k]=v;else delete st[k]});save();sftR();
   return r});
  const gr3=sf3.gr;delete sf3.gr;
  ok(Object.values(sf3).every(v=>v===true)&&/^lsa,drl,rad,sar,/.test(gr3)&&gr3.split(',').includes('wrk'),'Безопасность: закрытые помещения, PSC, расписание — ручной счёт газов, 🟢🟡🔴, допуск, чек-лист PSC, тренажёр (ровно один верный ответ), теория с уроком по шагам ('+JSON.stringify(sf3)+' '+gr3+')');
  /* Поправка компаса (cpc-js). Ручной счёт:
     створ: ИП 312,0 − КП 309,5 → ΔК = +2,5° E; d = +1,0° E → δ = ΔК − d = +1,5° E (КК 0,5° → строка таблицы КК 0°).
     амплитуда: φ = 40° N, δ⊙ = +15°: sin A = 0,258819/0,766044 = 0,337864 → A = 19,7468°; восход ИП = 90 − 19,7468 = 70,2532° (≈ 70,3°); заход ИП = 270 + 19,7468 = 289,7468°;
       δ⊙ = −15° (S): восход ИП = 90 + 19,7468 = 109,7468°; φ = 70° N, δ⊙ = +23,4°: sin 23,4/cos 70 = 0,3971/0,3420 > 1 → полярный день. КП 68,0 → ΔК = 70,2532 − 68 = +2,3° E.
     гирокомпас: ИК = ГКК 120,0 + ΔГК (−1,0) = 119,0; ΔК = 119,0 − КК 117,5 = +1,5° E; d = +3,0° E → δ = −1,5° W.
     ΔГК: ИП 245,0 − ГКП 245,8 = −0,8° W; через 0°: ИП 1,0 − ГКП 359,5 = +1,5° E.
     склонение с карты: 3°30′E 2015 (8′E) на 2026: 3,5 + 11·8′/60 = 4,9667° E; 2°10′W 2016 (6′E) на 2026: −2,1667 + 1 = −1,1667° (1°10′ W).
     девиация δ на N…NW = −0,2; 1,7; 2,2; 2,1; 1,8; 0,3; −1,8; −2,1:
       A = 4,0/8 = 0,5; B = (0,70711·(1,7+2,1−0,3+2,1) + 2,2+1,8)/4 = (3,95980+4)/4 = 1,98995; C = (−0,2−1,8 + 0,70711·(1,7−2,1−0,3−2,1))/4 = (−2−1,97990)/4 = −0,994975;
       D = (1,7−2,1+0,3+2,1)/4 = 0,5; E = (−0,2−2,2+1,8+1,8)/4 = 0,3;
       δ(15°) = 0,5 + 1,98995·0,258819 − 0,994975·0,965926 + 0,5·0,5 + 0,3·0,866025 = 0,563773; δ(30°) = 0,5 + 0,994975 − 0,861673 + 0,433013 + 0,15 = 1,216315;
       таблица «Компаса» через 45° по формуле: −0,2; 1,7; 2,2; 2,1; 1,8; 0,3; −1,8; −2,1.
     Полярная: склонение ≈ 89,37°, на φ = 40° азимут не дальше asin(cos 89,37°/cos 40°) ≈ 0,8° от N и совпадает с «Азимутом Полярной сейчас» (SNTEST.alt). */
  const cpc=await p.evaluate(()=>{const T=CPCTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3);
   const a=T.amp(40,15,true),a2=T.amp(40,15,false),a3=T.amp(40,-15,true),a4=T.amp(70,23.4,true),g=T.gyr(120,-1,117.5),c=T.coef([-0.2,1.7,2.2,2.1,1.8,0.3,-1.8,-2.1]);
   const ms=Date.UTC(2026,10,20,18,0,0),pz=T.body('pol',ms,40,30),pi=T.polI(),old=SNTEST.alt(SNTEST.bod('s'+pi,ms),40,30),su=T.body('sun',Date.UTC(2026,10,20,8,0,0),40,30),so=SNTEST.alt(SNTEST.bod('sl',Date.UTC(2026,10,20,8,0,0)),40,30);
   const sv=JSON.stringify(st.cpc||null),sh=st.shn&&st.shn.t,sdev=JSON.stringify((st.shn&&st.shn.dev)||[]),svv=JSON.stringify((st.shn&&st.shn.v)||{});
   shnGo('comp');const keys=[...document.querySelectorAll('#shn [data-snt]')].map(x=>x.dataset.snt),pos=keys.indexOf('cpc')===keys.indexOf('cmp')+1&&st.shn.g==='comp';
   const btn=document.querySelector('#shn [data-snt=cpc]');if(btn)btn.click();
   st.cpc.p='c';st.cpc.m='rng';Object.assign(st.cpc.v,{ip:'312.0',kp:'309.5',kk:'0.5'});Object.assign(st.shn.v,{sn_vd_d:'1',sn_vd_m:'0',sn_vd_h:'E',sn_vy:'',sn_va:''});shnR();
   const ui=!!document.querySelector('#shn #snxw [data-cpm]')&&/Учебный расчёт|study calculation|Навчальний розрахунок/.test((document.querySelector('#shn .cpnote')||{}).textContent||''),r1=T.run('rng');
   const wb=document.querySelector('#shn #cpo [data-cpw]');if(wb)wb.click();const w0=st.shn.dev[0];
   st.cpc.m='amp';Object.assign(st.cpc.v,{ev:'r',la_d:'40',la_m:'0',la_h:'N',dm:'m',dc_d:'15',dc_m:'0',dc_h:'N',kpa:'68.0',kk:''});const r2=T.run('amp');
   st.cpc.m='str';Object.assign(st.cpc.v,{bd:'pol',dt:'2026-11-20',tm:'18:00:00',tz:'0',lo_d:'30',lo_m:'0',lo_h:'E',kps:'359.0'});const r3=T.run('str');
   st.cpc.m='gyr';Object.assign(st.cpc.v,{gkk:'120',dgk:'-1',kk:'117.5'});st.shn.v.sn_vd_d='3';const r4=T.run('gyr');
   st.cpc.m='dgk';Object.assign(st.cpc.v,{src:'ip',ipg:'245.0',gkp:'245.8'});const r5=T.run('dgk');
   st.cpc.m='dev';st.cpc.dw=['-0.2','1.7','2.2','2.1','1.8','0.3','-1.8','-2.1'];shnR();const r6=T.run('dev'),db=document.querySelector('#shn #cpo [data-cpdw]');if(db)db.click();
   const dv=st.shn.dev.slice(0,8).join(','),da=SNA.devAt(22.5);
   st.cpc.p='t';shnR();const th=document.querySelectorAll('#shn .cpth').length,fig=document.querySelectorAll('#shn .cpth svg').length;
   const back=document.querySelector('#shn [data-snt=cmp]');if(back)back.click();const bk=!document.querySelector('#shn #snxw')&&!!document.querySelector('#shn #sno');
   st.cpc=JSON.parse(sv);if(!st.cpc)delete st.cpc;st.shn.dev=JSON.parse(sdev);st.shn.v=JSON.parse(svv);if(sh)st.shn.t=sh;save();shnR();
   return{rng:near(T.rng(312,309.5),2.5)&&/\+2\.5° E/.test(r1)&&/\+1\.5° E/.test(r1)&&w0==='1.5',
    amp:near(a.A,19.7468)&&near(a.ip,70.2532)&&near(a2.ip,289.7468)&&near(a3.ip,109.7468)&&a4.err==='day'&&/70\.3°/.test(r2)&&/\+2\.3° E/.test(r2),
    gyr:near(g.ik,119)&&near(g.dk,1.5)&&/119\.0°/.test(r4)&&/\+1\.5° E/.test(r4)&&/−1\.5° W/.test(r4),dgk:near(T.dgk(245,245.8),-0.8)&&near(T.dgk(1,359.5),1.5)&&/−0\.8° W/.test(r5),
    vari:near(T.vari({sn_vd_d:'3',sn_vd_m:'30',sn_vd_h:'E',sn_vy:'2015',sn_va:'8',sn_vh:'E'},2026),4.96667)&&near(T.vari({sn_vd_d:'2',sn_vd_m:'10',sn_vd_h:'W',sn_vy:'2016',sn_va:'6',sn_vh:'E'},2026),-1.16667),
    coef:near(c.A,0.5)&&near(c.B,1.98995)&&near(c.C,-0.994975)&&near(c.D,0.5)&&near(c.E,0.3)&&near(T.devK(c,15),0.563773)&&near(T.devK(c,30),1.216315)&&/\+2\.0°/.test(r6)&&/−1\.0°/.test(r6),
    tab:dv==='-0.2,1.7,2.2,2.1,1.8,0.3,-1.8,-2.1'&&near(da,0.75),pol:!!pz&&near(pz.z,old.z,1e-9)&&Math.abs(((pz.z+180)%360)-180)<1&&pz.h>39&&pz.h<41&&/Истинный азимут|True azimuth|Істинний азимут/.test(r3),
    sun:!!su&&near(su.z,so.z,1e-9),pos,ui,th:th>=10&&T.th>=10&&T.qz>=8&&fig>=4,back:bk,free:fmPro.has('cpc')&&fmPro.pkg('cpc')==='tools'&&fmPro.has('shn')}});
  ok(Object.values(cpc).every(x=>x===true),'Поправка компаса: створ, амплитуда, Полярная, гирокомпас, ΔГК, склонение, коэффициенты девиации сходятся с ручным счётом, таблица «Компаса» общая, вкладка после «🧭 Компас» ('+JSON.stringify(cpc)+')');
  /* Живые схемы теории (dga-js): в «Остойчивости», «Драфт-сюрвее» и «Поправке компаса» есть живые схемы, кнопки и ползунки срабатывают. Ручной счёт:
     крен 15°, GM 1,20 → GZ = 1,20·sin 15° = 0,3106 м; «груз высоко» GM = −0,36 → GZ < 0 (красная подсказка); переборка: FSM 1125 → 281 т·м;
     поправки к перпендикулярам, t = 2: F = 8 − 2·86/180 = 7,0444, A = 8 + 2·78/180 = 8,8667, t марок = 1,8222 → Fp = 7,0444 − 1,8222·4/164 = 7,00, Ap = 8,8667 + 1,8222·12/164 = 9,00;
     прогиб +0,12: Mp = 8,22, MMM = (7,80 + 8,40 + 6·8,22)/8 = 8,19; погрузка 2000 т при TPC 33,3 т/см → +0,60 м (4,00 → 4,60);
     три севера: d = +12, δ = −5 → КК = 55 − 12 + 5 = 48°, ΔК = +7° E; створ: КП 042,0°, ΔК = 045,0 − 042,0 = +3,0° E; амплитуда δ⊙ 15° N, φ 40°: A = 19,7468°, ИП = 070,3°;
     δ(090°) = 0,5 + 2,0·1 − 1,0·0 + 0,5·0 + 0,3·(−1) = +2,2° E. */
  const dga=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),D=DGATEST,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3),o={};
   const sv={stb:JSON.stringify(st.stb||null),dsv:JSON.stringify(st.dsv||null),cpc:JSON.stringify(st.cpc||null),cgo:JSON.stringify(st.cgo||null),sh:st.shn&&st.shn.t,g:st.shn&&st.shn.g};
   const fg=k=>document.querySelector('figure.dga[data-dga="'+k+'"]'),cap=k=>((fg(k)||document).querySelector('.dgat')||{}).textContent||'',st0=k=>D.state(fg(k))||{},
    clk=(k,a)=>fg(k).querySelector('[data-dgb="'+a+'"]').click(),rg=(k,a,v)=>{const i=fg(k).querySelector('[data-dgr="'+a+'"]');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},
    opn=q=>document.querySelectorAll(q).forEach(d=>d.open=true);
   o.math=near(D.heel(1.2,15),0.31058)&&near(D.mmm(7.8,8.4,8.22),8.19)&&near(D.perp(2).Fp,7)&&near(D.perp(2).Ap,9)&&near(D.amp(15,40).ip,70.2532)&&near(D.dev(90),2.2);
   document.querySelector('#cgo [data-cgt=stb]').click();st.stb.p='t';cgoR();opn('#cgo details.sbth');await W(200);
   o.stb=['heel','fs','gz'].every(k=>fg(k)&&D.state(fg(k)))&&document.querySelectorAll('#cgo .dg:not(.dga) svg[data-dgi]').length>=5;
   let s=st0('heel');s.auto=false;s.a=s.th=15;D.draw(fg('heel'));const h1=cap('heel'),hb=!fg('heel').querySelector('.dgat.bad');clk('heel','b');
   o.heel=/0[,.]31/.test(h1)&&hb&&st0('heel').bad===true&&!!fg('heel').querySelector('.dgat.bad')&&/−0[,.]36/.test(cap('heel'));
   rg('heel','h',-10);o.heelR=st0('heel').th===-10&&st0('heel').auto===false;
   const f1=cap('fs');clk('fs','w');o.fs=/1125/.test(f1)&&st0('fs').w===true&&/281/.test(cap('fs'));
   rg('gz','t',45);o.gz=st0('gz').p===1&&/0[,.]46/.test(cap('gz'));
   document.querySelector('#cgo [data-cgt=dsv]').click();st.dsv.p='t';cgoR();opn('#cgo details.dvth');await W(200);
   o.dsv=['load','perp','hog'].every(k=>fg(k)&&D.state(fg(k)));
   clk('load','ld');o.load=st0('load').n===1&&near(st0('load').tg,4.6);clk('load','un');o.load=o.load&&st0('load').n===0;
   rg('perp','t',2);o.perp=/7[,.]00 /.test(cap('perp')+' ')&&/9[,.]00 /.test(cap('perp')+' ');
   rg('hog','p',0.12);o.hog=/8[,.]19/.test(cap('hog'))&&/8[,.]22/.test(cap('hog'));
   shnGo('comp');document.querySelector('#shn [data-snt=cpc]').click();st.cpc.p='t';shnR();opn('#shn details.cpth');await W(200);
   o.cpc=['north','rng','amp','dev'].every(k=>fg(k)&&D.state(fg(k)))&&!!fg('north').closest('.cpth')&&document.querySelectorAll('#shn .cpth svg.cpfig[data-dgi]').length>=1;
   rg('north','d',12);rg('north','e',-5);o.north=/48°/.test(cap('north'))&&/7° E/.test(cap('north'));clk('north','go');o.north=o.north&&(st0('north').st===1||D.rm());
   rg('rng','x',125);o.rng=/\+3[,.]0° E/.test(cap('rng'))&&!!fg('rng').querySelector('.dgat.okk');rg('rng','x',40);o.rng=o.rng&&!fg('rng').querySelector('.dgat.okk');
   o.amp=/070[,.]3°/.test(cap('amp'))&&/19[,.]7° N/.test(cap('amp'));rg('amp','dc',-15);o.amp=o.amp&&/109[,.]7°/.test(cap('amp'));
   rg('dev','k',90);o.dev=/\+2[,.]2° E/.test(cap('dev'));
   st.stb=JSON.parse(sv.stb);if(!st.stb)delete st.stb;st.dsv=JSON.parse(sv.dsv);if(!st.dsv)delete st.dsv;st.cpc=JSON.parse(sv.cpc);if(!st.cpc)delete st.cpc;st.cgo=JSON.parse(sv.cgo);if(!st.cgo)delete st.cgo;
   if(sv.sh)st.shn.t=sv.sh;if(sv.g)st.shn.g=sv.g;save();cgoR();shnR();return o});
  ok(Object.values(dga).every(x=>x===true),'Живые схемы теории: остойчивость, драфт-сюрвей, поправка компаса — схемы есть, кнопки и ползунки работают, числа сходятся с ручным счётом ('+JSON.stringify(dga)+')');
  /* Библиотека: схемы Механики и Навигации (lbx-js). У каждой из 20 статей тем me и na своя схема (не общая заставка ART), в en нет русских слов,
     шаги «По шагам» переключаются сразу, живые схемы меняются со временем. Ручной счёт: рулевая машина 35° → 30° другого борта = 65° за 28 с (СОЛАС II-1/29), с 0 до 35° — 15,1 с;
     САРП: относительная скорость 20 уз, CPA 0,4 мили, до CPA 5,4 мили → TCPA = 5,4/20·60 = 16,2 мин, через 10 мин — 6,2 ≈ 6 мин; огни: с 45° справа видны топовый и зелёный, с 180° — только кормовой. */
  const lbx=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),T=LBXTEST,o={},cyr=/[А-Яа-яЁёІіЇїЄєҐґ]/,lg=st.lang,sv=[lb,lbo,lbq];
   const ks=[];['me','na'].forEach(t=>{for(let i=0;i<10;i++)ks.push(t+i)});
   o.all=ks.every(k=>IMGX[k]&&T.keys().includes(k));const mi=LB.findIndex(x=>x[0]=='me'),ni=LB.findIndex(x=>x[0]=='na');
   o.notArt=ks.every(k=>{const h=libimg(k.slice(0,2),+k.slice(2));return h.indexOf('data-lbx="'+k+'"')>0&&h!==ART[k.slice(0,2)]});
   o.order=LB[mi][4].length>=10&&LB[ni][4].length>=10;
   const txt=k=>{const d=document.createElement('div');d.innerHTML=libimg(k.slice(0,2),+k.slice(2)).replace(/<p class="note"[\s\S]*$/,'');return d.textContent};
   st.lang='en';o.en=ks.filter(k=>cyr.test(txt(k))||[...Array(T.steps(k)||1).keys()].some(s=>cyr.test(T.frame(k,1e9,s).replace(/<[^>]+>/g,''))));o.en=o.en.length?o.en.join():true;
   st.lang='uk';o.uk=ks.every(k=>txt(k).length>20);st.lang=lg;
   o.live=['me0','me1','me2','me4','me6','me8','me9','na1','na2','na4','na6','na8','na9'].every(k=>T.frame(k,0)!==T.frame(k,2700));
   o.math=Math.abs(T.me9(2+15.1).a-35)<1e-9&&Math.abs(T.me9(2+15.1+3+28).a+30)<1e-9&&/TCPA 6 /.test(T.frame('na1',6000).replace(/<[^>]+>/g,' '))&&T.na4(45).m&&T.na4(45).g&&!T.na4(45).r&&T.na4(180).s&&!T.na4(180).m;
   const lz=window.LZ_OFF;window.LZ_OFF=1;lb=mi;lbo=7;lbq='';lbr();await W(50);const el=document.querySelector('#lib .lbx[data-lbx="me7"]');
   o.open=!!el&&!!el.querySelector('svg .lbxD')&&T.live()>0;
   const cap=()=>el.querySelector('.lbxt').textContent,c0=cap();el.querySelector('[data-lbxa="n"]').click();const c1=cap();
   o.step=c0!==c1&&/2 \/ 5/.test(c1)&&lbo===7&&!el.querySelector('[data-lbxa="p"]').disabled;el.querySelector('[data-lbxa="r"]').click();o.step=o.step&&/1 \/ 5/.test(cap());
   lb=ni;lbo=0;lbr();await W(50);o.na=!!document.querySelector('#lib .lbx[data-lbx="na0"]')&&!document.querySelector('#lib .lbx[data-lbx="me7"]');
   lb=sv[0];lbo=sv[1];lbq=sv[2];lbr();window.LZ_OFF=lz;return o});
  ok(Object.values(lbx).every(x=>x===true),'Библиотека: схемы Механики и Навигации — у каждой из 20 статей своя схема, en без русских слов, шаги и живые схемы работают ('+JSON.stringify(lbx)+')');
  /* Новые инструменты штурмана (nvt-js). Ручной счёт:
     Запас под килем: 12,0 + 1,2 = 13,2; 13,2 − 10,5 = 2,70 без хода; squat = 0,80·10²/100 = 0,80 → UKC 1,90 ≥ 1,05 (10 % от 10,5) ✅;
       V max = √((2,70 − 1,05)·100/0,80) = √206,25 = 14,361 уз; канал: squat 0,80·100/50 = 1,60, UKC 1,10, V max = √103,125 = 10,155; на 8 уз squat 0,80·64/100 = 0,512;
       11,0 + 0,5 − 10,5 = 1,00 < 1,05 → даже без хода не хватает (V max нет).
     Переход Батуми → Стамбул, 41°39′N 041°38′E → 41°01′N 028°59′E (шар, 1′ = 1 миля): РШ = −38,0′, РД = −759,0′;
       локсодромия: МЧ = 7915,7045·lg tg(45° + φ/2): МЧ1 (41,65°) = 2753,531, МЧ2 (41,016667°) = 2702,923, РМЧ = −50,608; tg K = 759,0/50,608 = 14,998 → K = 266,185° (S 86,185° W);
         S = 38,0 / cos 86,185° = 38,0/0,066535 = 571,18 мили (то же: q = 38/50,608 = 0,75087, √(38² + (0,75087·759)²) = √(1444 + 324798) = 571,18);
       ортодромия: cos D = sin 41,65·sin 41,016667 + cos 41,65·cos 41,016667·cos 12,65 = 0,664579·0,656279 + 0,747218·0,754519·0,975726 = 0,436148 + 0,550105 = 0,986253
         → D = 9,51115° = 570,67 мили; K0 = atan2(sin(−12,65°)·cos φ2, cos φ1·sin φ2 − sin φ1·cos φ2·cos Δλ) = 270,39°; локсодромия длиннее на 0,51 мили.
       12 уз, выход 2026-11-21 08:00 (UTC+3): локсодромия 571,18/12 = 47,598 ч = 2856 мин = 1 сут 23 ч 36 мин → ETA 2026-11-23 07:36; ортодромия 2853 мин → 07:33;
         топливо 25 т/сут: 25·2856/1440 = 49,58 т (локсодромия), 25·2853/1440 = 49,53 т. По экватору 0° → 10° E: 600 миль, курс 90°; через 180°: 179° E → 179° W = 120 миль.
     Под мостом: от HAT: 35,0 + (4,2 − 1,5) = 37,7; air draft 44,0 − 9,0 = 35,0; запас 2,7 ≥ 2,0 ✅; прилив до 35,0 + 4,2 − 35,0 − 2,0 = 2,2 м;
       от нуля глубин: 35,0 − 1,5 = 33,5 → запас −1,5 ⚠️, прилив до 35 − 35 − 2 = −2 → не пройдём.
     Якорь: H = 15 + 0; ×4 = 60 м → ⌈60/27,5⌉ = 3 смычки = 82,5 м; R = √(82,5² − 15²) + 180 = √6581,25 + 180 = 81,125 + 180 = 261,12 м;
       25√15 = 96,825 м → 4 смычки = 110 м, R = √(12100 − 225) + 180 = 108,972 + 180 = 288,97; шторм, клюз 5: H = 20, ×7 = 140 м → 6 смычек; 13,75 × 4 = 55 = ровно 2 смычки.
     Истинный ветер: курс 090°, 12 уз, видимый 30° пр. б. (с 120°) 20 уз: E = 20·sin120 − 12·sin90 = 17,3205 − 12 = 5,3205; N = 20·cos120 − 0 = −10;
       с atan2(5,3205; −10) = 151,98° (SSE), √(5,3205² + 10²) = 11,327 уз = 5,827 м/с → 4 балла (5,5–7,9); КУ истинного 62° пр. б.;
       обратно: (5,3205 + 12; −10) → с 120°, 20 уз, КУ 30° пр. б.; 30° л. б. (с 060°): (17,3205 − 12; 10) → с 028,0°; встречный 20 уз при 12 уз → истинный 8 уз с носа. */
  const nvt=await p.evaluate(()=>{const T=NVTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3),A={la:41+39/60,lo:41+38/60},B={la:41+1/60,lo:28+59/60};
   const u=T.ukc({D:12,h:1.2,T:10.5,V:10,cb:0.8,ch:0,rq:NaN}),uc=T.ukc({D:12,h:1.2,T:10.5,V:10,cb:0.8,ch:1,rq:NaN}),u8=T.ukc({D:12,h:1.2,T:10.5,V:8,cb:0.8,ch:0,rq:NaN}),ub=T.ukc({D:11,h:0.5,T:10.5,V:5,cb:0.8,ch:0,rq:NaN});
   const r=T.rl(A,B),g=T.gc(A,B),M={la:41+20/60,lo:35},rt=T.route([A,M,B],true),eq=T.rl({la:0,lo:0},{la:0,lo:10}),eg=T.gc({la:0,lo:0},{la:0,lo:10}),dl=T.rl({la:0,lo:179},{la:0,lo:-179});
   const a=T.air({Hc:35,ref:'hat',hat:4.2,h:1.5,ad:35,rq:2}),ac=T.air({Hc:35,ref:'cd',hat:NaN,h:1.5,ad:35,rq:2});
   const n1=T.anc({d:15,hc:NaN,Ls:180,w:'n',r:'k'}),n2=T.anc({d:15,hc:0,Ls:180,w:'n',r:'25'}),n3=T.anc({d:15,hc:5,Ls:180,w:'s',r:'k'}),n4=T.anc({d:13.75,hc:0,Ls:0,w:'n',r:'k'});
   const w=T.twd(90,12,120,20),wi=T.twi(90,12,w.d,w.s),wp=T.twd(90,12,60,20),wh=T.twd(0,12,0,20);
   const sv={},sh=JSON.stringify(st.shn||{});['ukc','psg','air','anc','twd'].forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   const q=s=>document.querySelector(s),keys=()=>[...document.querySelectorAll('#shn .sngr+.sntb [data-snt]')].map(x=>x.dataset.snt).join(',');
   shnGo('ukc');const gc1=st.shn.g==='coast'&&keys()==='lmk,tide,ukc,air,anc';shnGo('twd');const gs=st.shn.g==='sail'&&keys()==='dr,cur,cpa,psg,twd';
   const R={},TH={},err=[];
   for(const k of ['ukc','psg','air','anc','twd']){shnGo(k);const b=q('#shn [data-snt='+k+']');if(b)b.click();st[k].p='c';shnR();const ex=q('#shn #snxw [data-nxex]');if(ex)ex.click();R[k]=(q('#shn #nxo')||{}).textContent||'';
    const tb=q('#shn [data-nxpg=t]');if(tb)tb.click();TH[k]=document.querySelectorAll('#shn .nxth').length+'/'+document.querySelectorAll('#shn .nxth svg').length+'/'+T.th(k).q;
    if(!/Учебный расчёт|study calculation|Навчальний розрахунок/.test((q('#shn .nxnote')||{}).textContent||''))err.push(k);const cb=q('#shn [data-nxpg=c]');if(cb)cb.click()}
   const pr=R.psg;st.psg.m='g';shnGo('psg');{const b=q('#shn [data-snt=psg]');if(b)b.click()}const pg=(q('#shn #nxo')||{}).textContent||'';
   const qb=q('#shn [data-nxpg=t]');if(qb)qb.click();const qz=q('#shn [data-nxq="0:0"]');if(qz)qz.click();const qa=st.psg.qa&&st.psg.qa[0]===0&&!!q('#shn #nxq0 .nxqe');
   ['ukc','psg','air','anc','twd'].forEach(k=>{st[k]=JSON.parse(sv[k]);if(!st[k])delete st[k]});st.shn=JSON.parse(sh);save();shnR();
   return{ukc:near(u.wd,13.2)&&near(u.s0,2.7)&&near(u.sq,0.8)&&near(u.u,1.9)&&near(u.rq,1.05)&&u.ok&&near(u.vm,14.3614)&&near(uc.sq,1.6)&&near(uc.u,1.1)&&uc.ok&&near(uc.vm,10.1550)&&near(u8.sq,0.512)&&!ub.ok&&isNaN(ub.vm)&&near(ub.s0,1.0),
    rl:near(r.d,571.176,0.01)&&near(r.c,266.185,0.01)&&near(r.mp,-50.608,0.01),gc:near(g.d,570.669,0.01)&&near(g.c,270.388,0.01)&&r.d>g.d,
    route:near(rt.d,T.gc(A,M).d+T.gc(M,B).d,1e-9)&&rt.l.length===2&&rt.d>g.d&&near(rt.o,T.rl(A,M).d+T.rl(M,B).d,1e-9),eq:near(eq.d,600)&&near(eq.c,90)&&near(eg.d,600)&&near(dl.d,120)&&near(dl.c,90),
    time:T.mins(r.d,12)===2856&&T.mins(g.d,12)===2853&&T.dur(2856).replace(/\D+/g,' ').trim()==='1 23 36',
    air:near(a.cl,37.7)&&near(a.mg,2.7)&&a.ok&&near(a.hm,2.2)&&near(ac.cl,33.5)&&near(ac.mg,-1.5)&&!ac.ok&&near(ac.hm,-2),
    anc:near(n1.H,15)&&near(n1.L,60)&&n1.n===3&&near(n1.Lp,82.5)&&near(n1.R,261.1249,1e-3)&&near(n2.L,96.8246)&&n2.n===4&&near(n2.R,288.9725,1e-3)&&near(n3.H,20)&&n3.n===6&&n4.n===2,
    twd:near(w.d,151.9846,1e-3)&&near(w.s,11.3274,1e-3)&&T.bft(w.s*1852/3600)===4&&T.rumb(w.d)==='SSE'&&near(w.q,61.9846,1e-3)&&near(wi.d,120)&&near(wi.s,20)&&near(wi.q,30)&&near(wp.d,28.0154,1e-3)&&near(wh.d,0)&&near(wh.s,8),
    bft:T.bft(0.2)===0&&T.bft(5.4)===3&&T.bft(5.5)===4&&T.bft(32.7)===12,gc1,gs,
    ui:/1\.90/.test(R.ukc)&&/14\.4/.test(R.ukc)&&/37\.70/.test(R.air)&&/2\.20/.test(R.air)&&/261\.1/.test(R.anc)&&/152\.0°/.test(R.twd)&&/SSE/.test(R.twd)&&/11\.3/.test(R.twd)&&/571\.2/.test(pr)&&/2026-11-23 07:36/.test(pr)&&/49\.6/.test(pr)&&/570\.7/.test(pg)&&/07:33/.test(pg),
    th:JSON.stringify(TH),note:err.join(','),qa,free:['ukc','psg','air','anc','twd'].every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools')}});
  ok(nvt.ukc&&nvt.rl&&nvt.gc&&nvt.route&&nvt.eq&&nvt.time&&nvt.air&&nvt.anc&&nvt.twd&&nvt.bft&&nvt.gc1&&nvt.gs&&nvt.ui&&nvt.note===''&&nvt.qa&&nvt.free
   &&Object.values(JSON.parse(nvt.th)).every(x=>{const a=x.split('/').map(Number);return a[0]>=4&&a[1]>=1&&a[2]>=4}),'Новые инструменты штурмана: запас под килем, переход (обе формулы, ETA, топливо), мост, якорь, истинный ветер сходятся с ручным счётом, группы, теория ('+JSON.stringify(nvt)+')');
  /* 🔧 Инструменты механика (#mtl, mtl-js). Ручной счёт:
     VCF по ASTM D1250 табл. 54B: α15 = 186.9696/ρ² + 0.4862/ρ; VCF = exp(−α·ΔT·(1 + 0.8·α·ΔT)), 4 знака. Сверка с напечатанной таблицей 54B (Measurement Canada, дизель ρ15 = 840.0):
      30 °C → α = 0.00084378, αΔT = 0.0126567·1.010125 = 0.0127849 → 0.9873 (в таблице 0.9873); 40 °C → 0.9788 (в таблице 0.9788). ρ15 991.0, 50 °C: α = 0.00068100, αΔT = 0.0238349·1.019068 = 0.0242893 → 0.9760.
     Пример tnk: LBP 180, t = +1.2 м, крен +0.5°, ρ15 991.0.
      Танк 1: замер 152.0, x = +5.4, y = −2.0 → −1.2·5.4/180·100 = −3.60; −tg0.5°·(−2.0)·100 = +1.745 → 150.145 см; таблица 150→246.0, 160→262.5: V = 246.0 + 0.145·1.65 = 246.240 м³;
       V15 = 246.240·0.9760 = 240.330; m = 240.330·(991.0 − 1.1)/1000 = 237.90 т.
      Танк 2: пустота 410 при высоте 600 → 190.0; x = −3.0 → +2.00; y = +2.5 → −2.182 → 189.818 см; V = 300 + 9.818·1.8 = 317.673; VCF(991, 48) = 0.9774; V15 = 310.494; m = 307.36 т.
      Итого 545.26 т; принято 545.26 − 120 = 425.26; BDN 428 → −2.74 т (−0.64 %) 🟡; BDN 430 → −1.10 % 🔴; BDN 426 → −0.17 % 🟢.
     Пример cyl (6 цил., 2-тактный, D 500, S 2000, 127 об/мин): средние Pcomp 750/6 = 125.0, Pmax 899/6 = 149.83, Pi 113.2/6 = 18.867, выхлоп 2080/6 = 346.67.
      Цил. 5: Pcomp −6.0 бар 🔴, Pmax −8.83 🔴, Pi −6.7 % 🟡; цил. 6: Pmax +4.17 🟡, выхлоп +38.3 °C 🟡; остальные 🟢. Мощность: 10⁵·π·0.5²/4·2.0·127/60/1000 = 83.121 кВт/бар; всего 113.2·83.121 = 9409.3 кВт. */
  const mtl=await p.evaluate(async()=>{const T=MTLTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),sv=JSON.stringify({m:st.mtl||null,t:st.tnk||null,c:st.cyl||null}),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms));
   const vc=T.vcf(840,30)===0.9873&&T.vcf(840,40)===0.9788&&T.vcf(991,50)===0.976&&T.vcf(991,48)===0.9774&&T.vcf(991,15)===1;
   const P=T.tab('140 230,0; 150, 246.0\n bad\n160=262.5'),ip=P.length===3&&near(T.ip(P,148.4).v,243.44)&&T.ip(P,170).o;
   st.tnk=JSON.parse(JSON.stringify(T.ex.tnk));const r1=T.run('tnk'),a=T.last('tnk');
   const tnk=near(a.T[0].sc,150.145,0.002)&&near(a.T[0].V,246.240,0.002)&&near(a.T[0].m,237.90)&&near(a.T[1].sc,189.818,0.002)&&near(a.T[1].m,307.36)&&near(a.tot,545.26)&&near(a.rec,425.26)&&near(a.p,-0.640,0.002)&&r1.lv==='Y'&&!!r1.fig&&/<svg/.test(r1.fig);
   st.tnk.v.bdn='430';const r2=T.run('tnk');st.tnk.v.bdn='426';const r3=T.run('tnk');st.tnk.v.bdn='';const r4=T.run('tnk');
   const col=r2.lv==='R'&&r3.lv==='G'&&r4.lv==='G'&&near(T.last('tnk').tot,545.26);
   st.cyl=JSON.parse(JSON.stringify(T.ex.cyl));const c1=T.run('cyl'),b=T.last('cyl');
   const cyl=near(b.M.pc,125)&&near(b.M.pm,149.833,0.001)&&near(b.M.pi,18.867,0.001)&&near(b.M.te,346.667,0.001)&&near(b.kw,83.121,0.001)&&near(b.tot,9409.3,0.1)&&b.cg.join('')==='GGGGRY'&&c1.lv==='R'&&/9409/.test(c1.h)&&/<svg/.test(c1.fig);
   const pv=T.pv('n'),pl=T.pv('l'),pc=T.pv('c'),diag=pv.pmax>pv.pc+15&&pl.pmax<pv.pmax&&pc.pc<pv.pc-10&&pc.pmax<pv.pmax;
   /* раздел: помещение, группы, переход, «Заполнить примером», цветной итог, схема, теория с живыми схемами, кнопка старых расчётов */
   const el=q('#mtl'),room=el.dataset.t==='r-eng';st.mtl={};mtlR();const gr=[...document.querySelectorAll('#mtl .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join(',');
   delete st.tnk;delete st.cyl;mtlGo('cyl');const go=st.mtl.t==='cyl'&&st.mtl.g==='eng'&&!!q('#mtl [data-mtt=cyl].cur');q('#mtl [data-mtex]').click();await w(50);
   const ui1=!!q('#mtl .mto.mtoR')&&q('#mtl #mto figure.mtf svg').querySelectorAll('rect').length>=6&&/Цил|Cyl/.test(q('#mtl .mthn').textContent)&&st.cyl.r.length===6;
   q('#mtl [data-mtb="fp:te"]').click();const fpb=st.cyl.v.fp==='te'&&!!q('#mtl [data-mtb="fp:te"].cur');
   q('#mtl [data-mtg=fuel]').click();const fu=st.mtl.t==='tnk'&&st.mtl.gt.eng==='cyl';q('#mtl [data-mtex]').click();await w(50);
   const ui2=!!q('#mtl .mto.mtoY')&&!!q('#mtl #mto figure.mtf svg polygon')&&/545\.26/.test(q('#mtl #mto').textContent)&&document.querySelectorAll('#mtl .mtrow').length===2&&document.querySelectorAll('#mtl .mth').length>=20;
   q('#mtl [data-mtadd]').click();const add=st.tnk.r.length===3;q('#mtl [data-mtdel="2"]').click();const del=st.tnk.r.length===2;
   q('#mtl [data-mtp=t]').click();const th1=document.querySelectorAll('#mtl details.mtth').length;const d2=q('#mtl details[data-mti="2"]');d2.open=true;await w(80);const thf=!!d2.querySelector('figure svg polygon');
   const qb=q('#mtl [data-mtq="0:0"]');qb.click();const qa=st.tnk.qa[0]===0&&/1 \//.test(q('#mtl #mtqn').textContent);
   mtlGo('cyl');q('#mtl [data-mtp=t]').click();const d0=q('#mtl details[data-mti="0"]');d0.open=true;await w(80);const pvb=!!d0.querySelector('figure svg polyline')&&d0.querySelectorAll('[data-mtpv]').length===3;
   d0.querySelector('[data-mtpv=c]').click();const pvc=/105/.test(d0.querySelector('.mtpv').textContent);
   const all=!!q('#mtl [data-mtmcl]'),note=/Учебный расчёт|study calculation|Навчальний/.test(q('#mtl .mtnote').textContent),hs=document.documentElement.scrollWidth<=innerWidth+1;
   const TH=[MTX.tnk.th(),MTX.cyl.th()],th=TH.every(x=>x.t>=5&&x.q>=4&&x.w)&&th1===8;
   const kw=window.uxKW?uxKW('mtl'):'',srch=/бункеровк/.test(kw)&&/цилиндр/.test(kw);
   const o=JSON.parse(sv);['mtl','tnk','cyl'].forEach((k,i)=>{const v=[o.m,o.t,o.c][i];if(v)st[k]=v;else delete st[k]});save();mtlR();
   return{vc,ip,tnk,col,cyl,diag,room,gr,go,ui1,fpb,fu,ui2,add,del,thf,qa,pvb,pvc,all,note,hs,th,srch,free:['tnk','cyl','mtl'].every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools')}});
  ok(Object.entries(mtl).every(([k,v])=>k==='gr'?/^fuel,eng(,sys)?,oil(,|$)/.test(v):v===true),'Инструменты механика: VCF 54B и замер танков, баланс цилиндров сходятся с ручным счётом, цвета, группы, пример, теория и живые схемы ('+JSON.stringify(mtl)+')');
  /* 🎖️ Моя должность (#dut, dut-js): плитка на палубе, «Мои инструменты» по чину, должность по мастеру (na → o3, me → e4, el → eto), погоны, чек-листы и XP
     (+5 за пункт, повторное нажатие не удваивает, не больше 50 в день), срок отметки (неделя Пн–Вс: 23.11.2026 — понедельник, живёт до вс 29.11), свои пункты, ярлыки в разделы и вкладки */
  const dut=await p.evaluate(async()=>{const q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),T=DUTTEST,fmc=document.getElementById('fmc'),
    sv=JSON.stringify({d:st.dut||null,u:st.ux||null,t:st.done[today]||null,s:st.shn||null,c:st.cgo||null,m:st.mtl||null}),r={};
   r.sec=!!q('#dut h3')&&q('#dut').dataset.t==='today'&&!!(window.uxP&&uxP.dut)&&!!DUT.o3&&!!DUT.o2&&!!DUT.co&&fmPro.has('dut');
   delete st.dut;st.ux=Object.assign({},st.ux||{});st.ux.r='na';dutR();r.na=T.rank()==='o3'&&!!q('#dut [data-dur=o3].cur');
   st.ux.r='me';dutR();r.me=T.rank()==='e4'&&!q('#dut .dsoon')&&!q('#dut [data-dur] small');st.ux.r='el';dutR();r.el=T.rank()==='eto';
   q('#dut [data-dur=co]').click();r.pick=st.dut.r==='co'&&q('#dut .duh svg').querySelectorAll('.dus').length===3&&q('#dut [data-dur=e2] svg').querySelectorAll('.duv').length===2;
   st.dut={r:'o3',t:'ck'};delete st.done[today];dutR();
   const ids=[...document.querySelectorAll('#dut [data-dck]')].map(b=>b.dataset.dck),cl=id=>q('#dut [data-dck="'+id+'"]').click();
   r.sch=ids.some(i=>/^o3\.w\.s0_/.test(i))&&(window.SRFSCH||[]).length>=4&&ids.length>=20;
   const x0=calc().xp;cl(ids[0]);const x1=calc().xp;cl(ids[0]);cl(ids[0]);const x2=calc().xp;
   r.xp=x1-x0===5&&x2-x0===5&&q('#dut [data-dck="'+ids[0]+'"]').classList.contains('on');
   ids.slice(1,15).forEach(cl);r.cap=st.done[today].dut.x===50&&calc().xp-x0===50&&st.done[today].dut.c==='work';
   r.ring=!!q('#dut details[data-pk=d] svg.drg')&&!!q('#dut details[data-pk=w] svg.drg');
   r.life=T.alive('w','2026-11-23','2026-11-29')&&!T.alive('w','2026-11-23','2026-11-30')&&!T.alive('w','2026-11-22','2026-11-23')&&T.alive('d','2026-11-23','2026-11-23')&&!T.alive('d','2026-11-22','2026-11-23')
    &&T.alive('m','2026-11-01','2026-11-30')&&!T.alive('m','2026-10-31','2026-11-01')&&T.alive('q','2026-10-01','2026-12-31')&&!T.alive('q','2026-09-30','2026-10-01')&&T.until('w','2026-11-25')==='2026-11-29'&&T.until('m','2026-02-10')==='2026-02-28';
   const wid=ids.find(i=>/^o3\.w\./.test(i)),mn=T.mon(today);st.dut.c[wid]=mn;dutR();const wOn=q('#dut [data-dck="'+wid+'"]').classList.contains('on');
   const d=new Date(+mn.slice(0,4),+mn.slice(5,7)-1,+mn.slice(8,10)-1),prev=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');st.dut.c[wid]=prev;dutR();
   r.week=wOn&&!q('#dut [data-dck="'+wid+'"]').classList.contains('on')&&!st.dut.c[wid];
   q('#dutin').value='Проверить <b>EPIRB</b>';q('#dutip').value='w';q('#dut [data-dadd]').click();const my=(st.dut.my.o3||[])[0];
   r.my=!!my&&my.p==='w'&&!!q('#dut [data-dck="o3.w.u'+my.i+'"]')&&!q('#dut .dci span b');q('#dut [data-ddl]').click();r.del=st.dut.my.o3.length===0;
   const tl=async(rk,k)=>{if(window.fmClose)fmClose();await w(80);st.dut.r=rk;dutR();uxP.dut.b.click();await w(150);q('#dut .dtb [data-dtk="'+k+'"]').click();await w(600)};
   await tl('co','dsv');r.go1=st.cgo.t==='dsv'&&fmc.contains(q('#cgo'))&&!!q('#cgo [data-cgt=dsv].cur');
   await tl('o2','psg');r.go2=st.shn.t==='psg'&&fmc.contains(q('#shn'));
   await tl('o3','ls');r.go3=fmc.contains(q('#srf'))&&/LSA/.test((q('#srf h4')||{}).textContent||'');
   await tl('e4','tnk');r.go4=st.mtl.t==='tnk'&&fmc.contains(q('#mtl'));await tl('co','tkb');r.go6=st.cgo.t==='tkb'&&fmc.contains(q('#cgo'))&&!!q('#cgo [data-cgt=tkb].cur')&&!!q('#cgo #tkbo');r.dtl=DUTDTL.co.some(g=>g[1].includes('tkb'))&&!DUTDTL.co.some(g=>g[1].includes('tnk'))&&DUTDTL.e4.some(g=>g[1].includes('tnk'))&&DUTDTL.o2.every(g=>!g[1].includes('tkb'));await tl('eto','ecl');r.go5=fmc.contains(q('#ecl'));if(window.fmClose)fmClose();await w(80);
   /* у каждого чина — свои инструменты, остальные — в «Другие инструменты»; плитки разделов-инструментов спрятаны из помещений (data-uxj), плитка «Моя должность» — на палубе */
   const all=Object.keys(DUTTL).filter(k=>document.getElementById(DUTTL[k][2])&&(DUTTL[k][2]!=='otr'||!!(window.OTX&&OTX[DUTTL[k][3]]))&&(DUTTL[k][2]!=='etr'||!!(window.ETRX&&ETRX[DUTTL[k][3]])));r.mine=['o3','o2','co','e4','e3','e2','ce','eto'].every(k=>T.mine(k).length>=8);
   st.dut.r='e2';dutR();r.other=document.querySelectorAll('#dut .dtb [data-dtk]').length===all.length&&!!q('#dut details.dto')&&!q('#dut .dsoon');
   r.hide=T.hide.every(k=>!uxP[k]||uxP[k].b.hasAttribute('data-uxj'))&&!uxP.dut.b.hasAttribute('data-uxj')&&uxP.dut.b.classList.contains('dutw')&&q('#mtl').dataset.t==='r-eng'&&q('#shn').dataset.t==='r-brg';
   r.kw=/старпом/.test(window.uxKW?uxKW('dut'):'')&&!!(window.gdDesc&&gdDesc('dut'));
   const o=JSON.parse(sv);[['dut',o.d],['ux',o.u],['shn',o.s],['cgo',o.c],['mtl',o.m]].forEach(([k,v])=>{if(v)st[k]=v;else delete st[k]});if(o.t)st.done[today]=o.t;else delete st.done[today];save();dutR();shnR();cgoR();mtlR();
   return r});
  ok(Object.values(dut).every(v=>v===true),'Моя должность: плитка на палубе, инструменты по чину (и машина), плитки инструментов убраны из помещений, должность по мастеру, погоны, XP +5 без удвоения и не больше 50, неделя Пн–Вс, свои пункты, ярлыки в «Груз и остойчивость», «Инструменты штурмана», «Справочник» ('+JSON.stringify(dut)+')');
  /* Мелкие исправления перед Google Play (23.11.2026): «↺ Начать заново» в «Проверь себя» MTK (#mtl, #etl) не ниже 40 px;
     «изучено N / M» на карточке помещения = число видимых плиток помещения (без спрятанных data-uxj); показы путеводителя открывают #mtl (⛽ замер танков), #etl (🔄 генераторы в параллель) и #dut и подсвечивают цель */
  const pol=await p.evaluate(async()=>{const q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),fmc=document.getElementById('fmc'),r={},sv=JSON.stringify({m:st.mtl||null,e:st.etl||null,g:st.gv||null});
   r.btn={};for(const k of ['mtl','etl']){if(window.fmClose)fmClose();await w(80);uxP[k].b.click();await w(150);const t=q('#'+k+' [data-mtp=t]');if(t)t.click();await w(50);
    q('#'+k).querySelectorAll('details').forEach(x=>x.open=true);const b=q('#'+k+' [data-mtqr]');r.btn[k]=b?Math.round(b.getBoundingClientRect().height):0}
   if(window.fmClose)fmClose();await w(80);setTab('today');save();await w(50);
   r.rooms={};document.querySelectorAll('#shp [data-shr]').forEach(b=>{const id=b.dataset.shr,m=((b.querySelector('.shq')||{}).textContent||'').match(/(\d+) \/ (\d+)/),
    n=[...document.querySelectorAll('main>button.fmt[data-t="r-'+id+'"]')].filter(x=>!x.hidden&&!x.hasAttribute('data-uxh')&&!x.hasAttribute('data-uxj')&&!x.classList.contains('uxrow')).length;r.rooms[id]=(m?m[2]:'-')+'/'+n});
   mtlGo('cyl');etlGo('gnd');r.demo=[];for(const ch of [0,2]){gvOpen(ch);await w(200);const n=document.querySelectorAll('#gv [data-gv=demo]').length;
    for(let j=0;j<n;j++){gvOpen(ch);await w(200);const b=q('#gv [data-gv=demo][data-j="'+j+'"]');if(!b)continue;b.click();await w(900);
     const o=q('#gvo');r.demo.push(['mtl','etl','dut'].filter(k=>fmc.contains(q('#'+k))).join('')+':'+(o?o.dataset.gvf:'-')+':'+(st.mtl&&st.mtl.t||'')+':'+(st.etl&&st.etl.t||''));
     document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await w(50)}}
   if(window.fmClose)fmClose();setTab('today');const o=JSON.parse(sv);[['mtl',o.m],['etl',o.e],['gv',o.g]].forEach(([k,v])=>{if(v)st[k]=v;else delete st[k]});save();
   return r});
  ok(pol.btn.mtl>=40&&pol.btn.etl>=40&&Object.keys(pol.rooms).length>=2&&Object.values(pol.rooms).every(x=>x.split('/')[0]===x.split('/')[1])
   &&pol.demo.some(x=>/^mtl:0:tnk:/.test(x))&&pol.demo.some(x=>/^etl:0:.*:gpar$/.test(x))&&pol.demo.some(x=>/^dut:0:/.test(x)),
   'Мелкие исправления: «Начать заново» ≥ 40 px, счётчик помещения = видимые плитки, путеводитель показывает «Инструменты механика», «электромеханика» и «Мою должность» ('+JSON.stringify(pol)+')');
  /* 🎖️ Моя должность, этап 2 — машина (e4 e3 e2 ce eto): обязанности (6–10) с заметкой «распределение типовое», чек-листы во всех 6 периодах, журналы, «Шаг вверх» (6–8 вопросов),
     заглушки «скоро» нет ни у одной должности; отметка +5 XP, повторное нажатие не удваивает; {sch,j} берёт из справочника только выбранные проверки; погон ЭТО — зелёный просвет, «Шаг вверх» 2-го механика рисует погон стармеха (4 нашивки) */
  const due=await p.evaluate(()=>{const q=s=>document.querySelector(s),qa=s=>document.querySelectorAll(s),T=DUTTEST,sv=JSON.stringify({d:st.dut||null,t:st.done[today]||null}),r={},E=['e4','e3','e2','ce','eto'],P=['d','w','m','q','dep','arr'];
   r.data=E.every(k=>{const D=DUT[k];return!!D&&D.du.length>=6&&D.du.length<=10&&D.lg.length>=4&&!!D.up&&D.up.qa.length>=6&&D.up.qa.length<=8&&!!D.n&&P.every(x=>T.items(k,x).length>=2)});
   r.ui=E.every(k=>{st.dut={r:k,t:'du'};dutR();const a=qa('#dut ol.dul li').length>=6&&!q('#dut .dsoon')&&!q('#dut [data-dur] small')&&/:/.test((q('#dut .duh small')||{}).textContent||'');
    st.dut.t='ck';dutR();const b=qa('#dut details.dck').length===6;st.dut.t='lg';dutR();const c=qa('#dut .dlg').length>=4;st.dut.t='up';dutR();const d=qa('#dut .dqa').length>=6&&!!q('#dut .dnx');return a&&b&&c&&d});
   r.sch=T.items('e4','w').filter(x=>/\.s0_/.test(x.id)).map(x=>x.id).join()==='e4.w.s0_1'&&T.items('eto','w').filter(x=>/\.s0_/.test(x.id)).length===2&&T.items('o3','w').filter(x=>/\.s0_/.test(x.id)).length===(SRFSCH[0][1]||[]).length;
   st.dut={r:'e3',t:'ck'};delete st.done[today];dutR();const id=T.items('e3','d')[0].id,cl=()=>q('#dut [data-dck="'+id+'"]').click(),x0=calc().xp;cl();const x1=calc().xp;cl();cl();const x2=calc().xp;
   r.xp=x1-x0===5&&x2-x0===5&&q('#dut [data-dck="'+id+'"]').classList.contains('on')&&st.done[today].dut.c==='work';
   st.dut={r:'e2',t:'up'};dutR();r.up=(q('#dut .dnx svg')||{querySelectorAll:()=>[]}).querySelectorAll('.dus').length===4;
   r.eto=!!q('#dut [data-dur=eto] svg .duv.dug')&&!q('#dut [data-dur=e2] svg .duv.dug')&&q('#dut [data-dur=e4] svg').querySelectorAll('.dus').length===1&&q('#dut [data-dur=ce] svg').querySelectorAll('.dus').length===4;
   const o=JSON.parse(sv);if(o.d)st.dut=o.d;else delete st.dut;if(o.t)st.done[today]=o.t;else delete st.done[today];save();dutR();return r});
  ok(Object.values(due).every(v=>v===true),'Моя должность, машина: у 4-го, 3-го, 2-го механика, стармеха и ЭТО есть обязанности, чек-листы во всех периодах, журналы, «Шаг вверх»; «скоро» нет; +5 XP без удвоения; проверки справочника выборочно; погоны ('+JSON.stringify(due)+')');
  /* Ярлыки «Моей должности» (баг 23.11.2026): «Анализ масла» открывал «Котловую воду» — ключ инструмента oil совпадал с группой oil;
     ярлык открывает окно с полоской «← Моя должность», она возвращает в раздел и пропадает при закрытии. */
  const dug=await p.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),sv=JSON.stringify({d:st.dut||null,m:st.mtl||null}),r={};
   mtlGo('cyl');mtlGo('oil');r.oil=st.mtl.t==='oil'&&st.mtl.g==='oil';
   if(window.fmClose)fmClose();await w(150);st.dut={r:'e2'};uxP.dut.b.click();await w(400);dutR();await w(100);
   const b=document.querySelector('#dut [data-dtk=oil]');r.btn=!!b;if(b){b.click();await w(700)}
   r.open=(document.querySelector('#fmc > section')||{}).id==='mtl'&&st.mtl.t==='oil';const bar=document.querySelector('#fmc .dutbk');r.bar=!!bar;
   if(bar){bar.querySelector('button').click();await w(500)}r.back=(document.querySelector('#fmc > section')||{}).id==='dut'&&!document.querySelector('.dutbk');
   if(window.fmClose)fmClose();await w(100);r.gone=!document.querySelector('.dutbk');const o=JSON.parse(sv);if(o.d)st.dut=o.d;else delete st.dut;if(o.m)st.mtl=o.m;save();return r});
  ok(Object.values(dug).every(v=>v===true),'Моя должность: ярлык «Анализ масла» ведёт в анализ масла, полоска «← Моя должность» возвращает назад ('+JSON.stringify(dug)+')');
  /* 🎖️ Моя должность: уроки и ❓как (dul-js). У каждой из 8 должностей свои уроки (RL) на вкладке «Обязанности»; схемы всех 9 уроков рисуются без NaN на каждом шаге (кадры 0, 0.5, 1);
     «Вперёд ▶» сразу меняет подпись на «Шаг 2 из 7», «↺ Сначала» возвращает к шагу 1; «❓» стоит только у пунктов своей должности; ❓ у «Принять вахту» (o3.d.0) открывает урок bw,
     ❓ у «Поправка гирокомпаса» (o2.d.0) — «Поправку компаса» в #shn с полоской «← Моя должность»; у палубы в ярлыках «📋 Порядок действий» (por), а не машинные тренажёры (trs);
     в игре «Порядок действий» — 4 палубных сценария (g:"deck") с полем r (должности). */
  const dul=await p.evaluate(async()=>{const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],w=t=>new Promise(r=>setTimeout(r,t)),T=DULTEST,sv=JSON.stringify({d:st.dut||null,s:st.shn||null}),r={};
   r.draw=T.all().length===0&&T.keys().length===9;r.rl=Object.values(T.rl).every(a=>a.length>=1&&a.length<=2);
   if(window.fmClose)fmClose();await w(80);uxP.dut.b.click();await w(300);
   r.own=['o3','o2','co','e4','e3','e2','ce','eto'].every(k=>{st.dut={r:k,t:'du'};dutR();const ls=qa('#dut details.dull').map(d=>d.dataset.dull);
    st.dut.t='ck';dutR();const qs=qa('#dut [data-dulq]').map(b=>b.dataset.dulq);return ls.join()===T.rl[k].join()&&qs.length>=5&&qs.every(id=>id.indexOf(k+'.')===0&&!!T.how(id))});
   st.dut={r:'o3',t:'du'};dutR();const f=q('#dut figure.dulf[data-dul=bw]');
   r.step=!!f&&/(Шаг|Step|Крок) 1 (из|of|з) 7/.test(f.querySelector('.dulc').textContent)&&f.querySelector('[data-dulb="bw|-1"]').disabled&&!!f.querySelector('svg circle');
   f.querySelector('[data-dulb="bw|1"]').click();r.next=/(Шаг|Step|Крок) 2 /.test(q('#dut figure.dulf[data-dul=bw] .dulc').textContent)&&T.st('bw')===1;
   q('#dut [data-dulb="bw|0"]').click();r.re=T.st('bw')===0&&/(Шаг|Step|Крок) 1 /.test(q('#dut figure.dulf[data-dul=bw] .dulc').textContent);
   st.dut.t='ck';dutR();q('#dut [data-dulq="o3.d.0"]').click();await w(50);r.les=st.dut.t==='du'&&!!q('#dut details.dull[data-dull=bw][open]');
   st.dut={r:'o2',t:'ck'};dutR();q('#dut [data-dulq="o2.d.0"]').click();await w(700);r.tool=!!st.shn&&st.shn.t==='cpc'&&document.getElementById('fmc').contains(q('#shn'))&&!!q('#fmc .dutbk');
   r.deck=['o3','o2','co'].every(k=>DUTTEST.mine(k).includes('por')&&!DUTTEST.mine(k).includes('trs'))&&DUTTEST.mine('e2').includes('trs')&&DUTTEST.mine('o2').includes('sfr')&&DUTTEST.mine('o2').includes('sfm');
   const g=new TextDecoder().decode(Uint8Array.from(atob(q('#to-src').textContent.trim()),c=>c.charCodeAt(0)));
   r.game=['pilot','anchor','moor','storm'].every(id=>new RegExp('\\{id:"'+id+'",[^\\n]*g:"deck",r:\\["(o3|o2|co)"').test(g))&&/\["all"\],\["deck"\],\["eng"\]/.test(g);
   if(window.fmClose)fmClose();await w(100);const o=JSON.parse(sv);if(o.d)st.dut=o.d;else delete st.dut;if(o.s)st.shn=o.s;save();dutR();if(window.shnR)shnR();return r});
  ok(Object.values(dul).every(v=>v===true),'Моя должность: уроки и ❓как — у каждой должности свои уроки и кнопки «❓», шаги «◀ / ▶ / ↺», ❓ ведёт в урок и в инструмент, у палубы «Порядок действий» с 4 палубными сценариями ('+JSON.stringify(dul)+')');
  /* 🔧 Инструменты механика, этап 2 (mtk2-js). Ручной счёт:
     slp: Vп = 5.2·95·60/1852 = 29640/1852 = 16.0043 уз; скольжение по GPS (16.0043 − 13.0)/16.0043 = 18.77 %, по лагу (16.0043 − 12.4)/16.0043 = 22.52 %; течение +0.6 уз;
      P = 9480·(95/105)³ = 9480·0.740633 = 7021.2 кВт; 7480 → (7480 − 7021.2)/7021.2 = +6.53 % 🟡; 7800 → +11.09 % 🔴; лаг 3.0 и 7100 кВт → скольжение 81.3 % 🟡, мощность +1.12 % 🟢.
     hex: Qг = 300/3.6·4.19·9 = 3142.5 кВт; Qх = 330/3.6·3.99·8.5 = 3108.9; баланс 1.07 %, Q = 3125.7; противоток ΔT1 = 45 − 38.5 = 6.5, ΔT2 = 36 − 30 = 6.0, LMTD = 0.5/ln(6.5/6) = 6.2467;
      U = 3125.69·1000/(120·6.2467) = 4169.8 Вт/м²·К; U0 5200 → падение 19.81 % 🟡; U0 4500 → 7.34 % 🟢; U0 7000 → 40.43 % 🔴; прямоток с теми же температурами: ΔT2 = 36 − 38.5 < 0 → ошибка.
     pmp: a = 7/300² = 7.7778e-5, k = (23 − 6)/300² = 1.8889e-4; Q = √(26/2.6667e-4) = √97500 = 312.25 м³/ч; H = 6 + 1.8889e-4·97500 = 24.417 м;
      P = 1025·9.80665·(312.25/3600)·24.417/0.72 = 29.57 кВт; 80 % оборотов (1416 об/мин): Q = √((0.64·32 − 6)/2.6667e-4) = √54300 = 233.0, H = 16.26;
      Pпара = 10^(8.07131 − 1730.63/(233.426 + t))·0.133322 кПа: 20 °C — 2.330, 32 °C — 4.743, 60 °C — 19.87, 80 °C — 47.27;
      NPSHa = (101.3 − 4.7426)·1000/(1025·9.80665) + 1.0 − 4.5 = 6.106 м; NPSHr 5.3 → запас 0.806 м 🟡; 5.8 → 0.306 🔴; 4.5 → 1.606 🟢; Hст 40 при 80 % (H0 = 0.64·32 = 20.5 м) — подачи нет 🔴. */
  const mt2=await p.evaluate(async()=>{const T=MTK2TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),sv=JSON.stringify({m:st.mtl||null,a:st.slp||null,b:st.hex||null,c:st.pmp||null}),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),ex=k=>JSON.parse(JSON.stringify(T.ex[k]));
   st.slp=ex('slp');const s1=MTX.slp.run(),a=T.last('slp');
   const slp=near(a.vp,16.0043,0.0001)&&near(a.sg,18.772,0.002)&&near(a.sl,22.521,0.002)&&near(a.cur,0.6)&&near(a.pc,7021.2,0.05)&&near(a.dev,6.535,0.002)&&s1.lv==='Y'&&(s1.fig.match(/<svg/g)||[]).length===2;
   st.slp.v.pf='7800';const s2=MTX.slp.run();st.slp.v.pf='7100';st.slp.v.vl='3';const s3=MTX.slp.run(),a3=T.last('slp');
   const slpc=s2.lv==='R'&&s3.lv==='Y'&&near(a3.sl,81.255,0.002)&&near(a3.dev,1.122,0.002);
   st.hex=ex('hex');const h1=MTX.hex.run(),b=T.last('hex');
   const hex=near(b.Qh,3142.5)&&near(b.Qc,3108.875,0.001)&&near(b.bal,1.070,0.002)&&near(b.lm,6.2467,0.0005)&&near(b.U,4169.8,0.1)&&near(b.dr,19.811,0.002)&&b.pin===6&&h1.lv==='Y'&&/<svg/.test(h1.fig);
   st.hex.v.u0='4500';const h2=MTX.hex.run();st.hex.v.u0='7000';const h3=MTX.hex.run(),b3=T.last('hex');st.hex.v.fl='pf';const h4=MTX.hex.run();
   const pr=T.prof(45,36,30,38.5,'cf',0),pr1=T.prof(45,36,30,38.5,'cf',1);
   const hexc=h2.lv==='G'&&h3.lv==='R'&&near(b3.dr,40.43,0.01)&&h4.lv===''&&/mtw/.test(h4.h)&&near(pr[0],45)&&near(pr[1],38.5)&&near(pr1[0],36)&&near(pr1[1],30);
   st.pmp=ex('pmp');const p1=MTX.pmp.run(),c=T.last('pmp');
   const pmp=near(c.a,7.7778e-5,1e-9)&&near(c.k,1.8889e-4,1e-8)&&near(c.Q,312.25)&&near(c.H,24.417,0.001)&&near(c.P,29.57,0.01)&&near(c.pv,4.7426,0.0005)&&near(c.na,6.106,0.001)&&near(c.mg,0.806,0.001)&&p1.lv==='Y'&&(p1.fig.match(/<svg/g)||[]).length===2&&/data-pqs/.test(p1.fig);
   const pv=near(T.pvap(20),2.330,0.002)&&near(T.pvap(60),19.87,0.01)&&near(T.pvap(80),47.27,0.01);
   st.pmp.v.nr='5.8';const p2=MTX.pmp.run();st.pmp.v.nr='4.5';const p3=MTX.pmp.run();st.pmp.v.n1='1416';MTX.pmp.run();const c4=T.last('pmp');st.pmp.v.hst='40';st.pmp.v.kk='0.000189';const p5=MTX.pmp.run();
   const pmpc=p2.lv==='R'&&p3.lv==='G'&&near(c4.Q,233.0,0.05)&&near(c4.H,16.26,0.01)&&p5.lv==='R';
   /* раздел: группа «Системы», пример, цветной итог, две живые схемы, ползунок оборотов, теория с живыми схемами */
   delete st.slp;delete st.hex;delete st.pmp;uxP.mtl.b.click();await w(300);st.mtl={};mtlR();const gr=[...document.querySelectorAll('#mtl .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join(',');
   mtlGo('slp');const go1=st.mtl.g==='eng'&&!!q('#mtl [data-mtt=slp].cur');q('#mtl [data-mtex]').click();await w(60);
   const ui1=!!q('#mtl .mto.mtoY')&&document.querySelectorAll('#mtl #mto figure.mtf').length===2&&document.querySelectorAll('#mtl .mth').length>=7;
   const fp=q('#mtl #mto [data-sp]');fp.scrollIntoView();await w(80);const A1=fp.innerHTML;await w(350);const anim=fp.innerHTML!==A1;
   mtlGo('hex');const go2=st.mtl.g==='sys'&&st.mtl.t==='hex';q('#mtl [data-mtex]').click();await w(60);const ui2=!!q('#mtl .mto.mtoY')&&/4170/.test(q('#mtl #mto').textContent)&&!!q('#mtl #mto [data-hx]');
   const hx=q('#mtl #mto [data-hx]');hx.scrollIntoView();await w(80);const H1=hx.innerHTML;await w(300);const anim2=hx.innerHTML!==H1;
   mtlGo('pmp');q('#mtl [data-mtex]').click();await w(60);const ui3=!!q('#mtl .mto.mtoY')&&document.querySelectorAll('#mtl #mto figure.mtf').length===2;
   const sl=q('#mtl [data-pqs]'),pq=q('#mtl #mto [data-pq]');sl.scrollIntoView({block:'center'});await w(1100);const Q0=pq.innerHTML;sl.value='80';sl.dispatchEvent(new Event('input',{bubbles:true}));await w(700);const slid=/233\.0/.test(q('#mtl [data-pi]').textContent)&&st.pmp.v.n1==='1770'&&pq.innerHTML!==Q0&&/>233 \/ 16\.3</.test(pq.innerHTML);
   q('#mtl [data-mtp=t]').click();const d4=q('#mtl details[data-mti="4"]');d4.open=true;await w(80);const thf=!!d4.querySelector('figure svg [data-ps]')&&d4.querySelectorAll('[data-mpt]').length===3;
   d4.querySelector('[data-mpt="60"]').click();await w(50);const cav=/кавитация|cavitation|кавітація/.test(d4.querySelector('figure').textContent);
   mtlGo('slp');q('#mtl [data-mtp=t]').click();const d0=q('#mtl details[data-mti="0"]');d0.open=true;await w(80);const th0=!!d0.querySelector('[data-sp]')&&d0.querySelectorAll('[data-mss]').length===3;
   mtlGo('hex');q('#mtl [data-mtp=t]').click();const d3=q('#mtl details[data-mti="3"]');d3.open=true;await w(80);const th3=!!d3.querySelector('[data-hx]');d3.querySelector('[data-mhf=pf]').click();await w(50);const pf=/45\.0/.test(d3.querySelector('[data-hx]').textContent);
   const TH=['slp','hex','pmp'].map(k=>MTX[k].th()),th=TH.every(x=>x.t>=5&&x.q>=4&&x.w);
   const kw=window.uxKW?uxKW('mtl'):'',srch=/кавитац/.test(kw)&&/теплообменник/.test(kw)&&/скольжение винта/.test(kw);
   const hs=document.documentElement.scrollWidth<=innerWidth+1;if(window.fmClose)fmClose();
   const o=JSON.parse(sv);[['mtl','m'],['slp','a'],['hex','b'],['pmp','c']].forEach(([k,x])=>{if(o[x])st[k]=o[x];else delete st[k]});save();mtlR();
   return{slp,slpc,hex,hexc,pmp,pv,pmpc,gr,go1,ui1,anim,go2,ui2,anim2,ui3,slid,thf,cav,th0,th3,pf,th,srch,hs,free:['slp','hex','pmp'].every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools')}});
  ok(Object.entries(mt2).every(([k,v])=>k==='gr'?/^fuel,eng,sys(,oil)?(,|$)/.test(v):v===true),'Инструменты механика: скольжение винта, теплообменник, насос и кавитация сходятся с ручным счётом, цвета, пример, живые схемы, ползунок, теория ('+JSON.stringify(mt2)+')');
  /* 🔧 Инструменты механика, этап 3 (mt3-js). Ручной счёт примеров:
     mix: 300 т при 989.0 → 303.337 м³, 100 т при 940.0 → 106.383 м³; ρ = 400/409.720·1000 = 976.28 кг/м³.
      VBI(500) = 14.534·ln(ln 500.8) + 10.975 = 14.534·ln 6.2162 + 10.975 = 37.531; VBI(80) = 14.534·ln(ln 80.8) + 10.975 = 32.482;
      VBIсм = 0.75·37.531 + 0.25·32.482 = 36.269 → ν = exp(exp((36.269 − 10.975)/14.534)) − 0.8 = 297.8 сСт < 380; HFO + VLSFO — разные виды → 🟡; оба HFO → 🟢; предел 250 → 🟡.
     sep: ρ15 985.0, 98 °C: α = 186.9696/985² + 0.4862/985 = 0.00068629; αΔT = 0.056962·1.04557 = 0.059558 → VCF 0.9422; ρ = 928.07; вода 1000 − 0.0178·94^1.7 = 959.75; Δ = 31.69;
      диск — строка «до 985» → № 7, Ø 86 мм; 🟢. ρ 995 пурификатор → 🔴; ALCAP — без 🔴, но 🟡: при 98 °C 995·0.9429 = 938.2, разница с водой 21.5 < 25; 80 °C → 🟡.
     sfc: 52.5 т/сут = 2187.5 кг/ч; 2187.5·1000/12000 = 182.29; ×41800/42700 = 0.97892; ÷(1 + 0.0002·10 + 0.0006·7 = 1.0062) → 177.35 г/кВт·ч;
      к паспорту 166: +6.84 % 🟡; 160: +10.84 % 🔴; 175: +1.34 % 🟢. Нагрузка 12000/15000 = 80 %.
     sta: 2 × 8 = 16 м³; 5 → 30 бар, 2 × 280 м³/ч: 16·25/(1.013·560) = 0.70512 ч = 42.31 мин; от 0: 16·30/567.28 = 50.77 мин;
      пуск 24 м³ своб.: Δp = 24·1.013/16 = 1.5195 бар; (30 − 10)/1.5195 = 13.16 → 13 ≥ 12 🟢; 30 м³: Δp 1.8994 → 10 < 12 🔴; нереверсивный, 30 м³: 10 ≥ 6 🟢.
     oil: вязкость (121 − 110)/110 = +10.0 % 🟢; TBN 2.9/6.0 = 48.3 % 🟡; вода 0.25 % 🟡; нерастворимые 0.6 % 🟢; вспышка 230 − 215 = 15 °C 🟢 → 🟡; вода 0.6 → 🔴;
      цилиндровое: BN 12 → 🟡, Fe 450 → 🔴.
     bw: pH 10.8, P 180, M 240 → OH = 2·180 − 240 = 120; фосфаты 35, сульфит 30 — 🟢; хлориды 260 > 200 → 🟡; продувка 5/(200 − 5) = 2.564 % от пара, ×2 т/ч = 51.3 кг/ч;
      4·ln(260/120) = 4·0.77319 = 3.093 м³; хлориды 350 → 🔴; среднее давление, хлориды 120 и проводимость 900 → 🟡 (pH 10.8 > 10.5, P 180 > 150). */
  const mt3=await p.evaluate(async()=>{const T=MT3TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),K=['mix','sep','sfc','sta','oil','bw'],sv=JSON.stringify(Object.fromEntries(['mtl'].concat(K).map(k=>[k,st[k]||null]))),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),E=k=>{st[k]=JSON.parse(JSON.stringify(T.ex[k]))},L=k=>T.last(k);
   const r={};
   E('mix');let a=T.run('mix'),m=L('mix');r.mix=near(m.ro,976.28)&&near(m.C[0].vb,37.531,0.002)&&near(m.C[1].vb,32.482,0.002)&&near(m.B,36.269,0.002)&&near(m.nu,297.8,0.1)&&a.lv==='Y'&&/297\.8/.test(a.h)&&/<svg/.test(a.fig);
   st.mix.r[1].kd='hfo';const a2=T.run('mix');st.mix.v.vl='250';const a3=T.run('mix');r.mixc=a2.lv==='G'&&a3.lv==='Y'&&near(T.vinv(T.vbi(380)),380,1e-6);
   E('sep');a=T.run('sep');m=L('sep');r.sep=m.vc===0.9422&&near(m.rt,928.07)&&near(m.rw,959.75)&&near(m.dr,31.69)&&m.di===6&&a.lv==='G'&&/86/.test(a.h)&&/<svg/.test(a.fig);
   st.sep.v.ro='995';const s2=T.run('sep');st.sep.v.md='a';const s3=T.run('sep');st.sep.v.md='p';st.sep.v.ro='985';st.sep.v.t='80';const s4=T.run('sep');r.sepc=s2.lv==='R'&&s3.lv==='Y'&&/ALCAP/.test(s3.h)&&s4.lv==='Y';
   E('sfc');a=T.run('sfc');m=L('sfc');r.sfc=near(m.gk,2187.5)&&near(m.sf,182.29)&&near(m.k1,0.97892,1e-5)&&near(m.kc,1.0062,1e-6)&&near(m.si,177.35)&&near(m.d,6.84)&&near(m.ld,80)&&a.lv==='Y'&&/177\.3/.test(a.h);
   st.sfc.v.sp='160';const f2=T.run('sfc');st.sfc.v.sp='175';const f3=T.run('sfc');st.sfc.v.sp='';const f4=T.run('sfc');r.sfcc=f2.lv==='R'&&f3.lv==='G'&&f4.lv==='';
   E('sta');a=T.run('sta');m=L('sta');r.sta=m.Vt===16&&near(m.t,42.31)&&near(m.t0,50.77)&&near(m.dp,1.5195,1e-4)&&m.n===13&&m.rq===12&&a.lv==='G'&&/42\.3/.test(a.h);
   st.sta.v.s='30';const t2=T.run('sta'),n2=L('sta').n;st.sta.v.er='n';const t3=T.run('sta');r.stac=n2===10&&t2.lv==='R'&&t3.lv==='G';
   E('oil');a=T.run('oil');m=L('oil');const I=Object.fromEntries(m.I.map(x=>[x.k,x]));r.oil=near(I.vi.x,10)&&I.vi.c==='G'&&near(I.bn.x,48.33)&&I.bn.c==='Y'&&I.w.c==='Y'&&I.in.c==='G'&&I.fl.x===15&&I.fl.c==='G'&&a.lv==='Y'&&/<svg/.test(a.fig);
   st.oil.v.w='0.6';const o2=T.run('oil');st.oil.v={ty:'cyl',bs:'12',fe:'450'};const o3=T.run('oil'),J=Object.fromEntries(L('oil').I.map(x=>[x.k,x.c]));r.oilc=o2.lv==='R'&&J.bn==='Y'&&J.fe==='R'&&o3.lv==='R';
   E('bw');a=T.run('bw');m=L('bw');const B=Object.fromEntries(m.I.map(x=>[x.k,x]));r.bw=near(m.bf,0.025641,1e-6)&&near(m.bq,0.051282,1e-6)&&near(m.vp,3.093,0.001)&&B.oh.x===120&&B.cl.c==='Y'&&B.ph.c==='G'&&B.po.c==='G'&&B.ox.c==='G'&&a.lv==='Y'&&/3\.09/.test(a.h);
   st.bw.v.cl='350';const b2=T.run('bw');st.bw.v.cl='120';st.bw.v.co='900';st.bw.v.pr='m';const b3=T.run('bw');r.bwc=b2.lv==='R'&&b3.lv==='Y';
   /* интерфейс: группы, пример, цветной итог, живые схемы под ответом и в теории */
   st.mtl={};K.forEach(k=>delete st[k]);if(window.uxP&&uxP.mtl&&q('#mtl').parentNode===q('#mn'))uxP.mtl.b.click();await w(300);mtlR();r.gr=[...document.querySelectorAll('#mtl .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join(',');const ui=[];
   for(const k of K){mtlGo(k);const c=q('#mtl [data-mtp=c]');if(c)c.click();q('#mtl [data-mtex]').click();await w(30);const f=q('#mtl #mto figure.mtf svg');if(f)f.scrollIntoView({block:'center'});await w(120);const h1=f?f.innerHTML:'';await w(450);
    const lv=T.run(k).lv,cls=q('#mtl .mto.mto'+lv);q('#mtl [data-mtp=t]').click();const ds=[...document.querySelectorAll('#mtl details.mtth')].filter(d=>d.querySelector('.mtlvf'));
    let thf=false;for(const d of ds){d.open=true;await w(80);const g=d.querySelector('.mtlvf svg');if(g){g.scrollIntoView({block:'center'});await w(120);const x1=g.innerHTML;await w(400);thf=thf||g.innerHTML!==x1}}
    ui.push(k+':'+(!!f&&f.innerHTML!==h1&&!!cls&&ds.length>=1&&thf&&document.querySelectorAll('#mtl details.mtth').length>=5?1:0));q('#mtl [data-mtp=c]').click()}
   r.ui=ui.join(',');r.hint=K.every(k=>{mtlGo(k);return document.querySelectorAll('#mtl .mth').length>=3});
   const TH=K.map(k=>MTX[k].th());r.th=TH.every(x=>x.t>=4&&x.t<=7&&x.q>=4&&x.q<=5&&x.w);
   r.qa=(()=>{mtlGo('bw');q('#mtl [data-mtp=t]').click();q('#mtl [data-mtq="2:0"]').click();const ok1=st.bw.qa[2]===0;q('#mtl [data-mtp=c]').click();return ok1})();
   r.hs=document.documentElement.scrollWidth<=innerWidth+1;r.free=K.every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools');
   const kw=window.uxKW?uxKW('mtl'):'';r.srch=/сепаратор/.test(kw)&&/котлов/.test(kw)&&/SFOC/.test(kw);
   if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sv);Object.keys(o).forEach(k=>{if(o[k])st[k]=o[k];else delete st[k]});save();mtlR();return r});
  ok(Object.entries(mt3).every(([k,v])=>k==='ui'?/^(mix|sep|sfc|sta|oil|bw):1(,(mix|sep|sfc|sta|oil|bw):1){5}$/.test(v):k==='gr'?/(^|,)oil(,|$)/.test(v)&&/sys/.test(v):v===true),'Инструменты механика, этап 3: смешивание, сепаратор, SFOC, пусковой воздух, анализ масла, котловая вода — ручной счёт, цвета, пример, теория, живые схемы, группа «Масло и вода» ('+JSON.stringify(mt3)+')');
  /* 🛡️ Механик: безопасность и MARPOL (mts-js, группа saf в #mtl). Ручной счёт:
     obw, пример: 12 м³ / 2,5 м³/ч = 4,8 ч (4 ч 48 мин, 08:00 → 12:48); нефть 12·6/1000 = 0,072 л; 🟢; запись D 13 12.0 m3, D 14 stop 12:48, D 15.1.
      22 ppm → 🔴; Арктика → 🔴; в порту → 🔴; не в пути → 🔴; шлам → 🔴; ОВС не работает → 🔴; без автоостановки вне особого района → 🟡, в особом районе (≥ 400 GT) → 🔴;
      5 миль до берега → 🟡; нет ppm → 🟡; автозапуск → E 16 / E 18 12:48; нельзя → D 15.2 (на берег).
     scf: 46 48 47 92 49 47 → средняя 329/6 = 54,833; цилиндр 4: +37,167, 92 ≥ 80 → 🔴 пожар; OMD 1,2/2,5 = 48 % 🟢; подшипник 58 (обычно 55, аларм 65) 🟢.
      цилиндр 4 = 60, искр нет: средняя 297/6 = 49,5, +10,5 > 10 → 🟡; цилиндр 4 = 50: всё 🟢; OMD 2,6 → 104 % 🔴; подшипник 66 → 🔴, 61 (55 + 6) → 🟡.
     bnk: свободно 300·0,9 − 45 = 225, 270 − 60 = 210, 54 − 38 = 16 → 451; план 200 + 200 + 15 = 415 = заказ → 🟢; медленно 30 + 30 + 6 = 66, быстро 349;
      время 349/200 + 66/60 = 1,745 + 1,1 = 2,845 ч (2 ч 51 мин); после «stop» 60·30/3600 + 0,6 = 1,1 м³ → «stop» при 243,9 / 258,9 / 51,9 м³; 415·0,975 = 404,6 т.
      заказ 460 > 451 → 🔴; план 20 в танк с 16 свободными → 🔴; заказ 420 → 🟡 (не распределено 5); пустой план → весь свободный 225. */
  const mts=await p.evaluate(async()=>{const T=MTSTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),f1=x=>x.toFixed(1),K=['obw','scf','bnk'],sv=JSON.stringify(Object.fromEntries(['mtl'].concat(K).map(k=>[k,st[k]||null]))),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),E=k=>{st[k]=JSON.parse(JSON.stringify(T.ex[k]))},L=k=>T.last(k),lv=(k,fn)=>{E(k);fn(st[k]);return T.run(k).lv};
   const r={};
   E('obw');let a=T.run('obw'),m=L('obw');r.obw=a.lv==='G'&&near(m.h,4.8)&&near(m.oil,0.072,1e-6)&&/D 13 +12\.0 m3/.test(m.txt)&&/stop 12:48/.test(m.txt)&&/D 15\.1/.test(m.txt)&&/<svg/.test(a.fig)&&/4 ч 48/.test(a.h);
   r.obwc=lv('obw',s=>s.v.pp='22')==='R'&&lv('obw',s=>s.v.ar='p')==='R'&&lv('obw',s=>s.v.ar='h')==='R'&&lv('obw',s=>s.v.un='0')==='R'&&lv('obw',s=>s.v.sr='o')==='R'&&lv('obw',s=>s.v.ow='0')==='R'
    &&lv('obw',s=>s.v.ow='a')==='Y'&&lv('obw',s=>{s.v.ow='a';s.v.ar='s'})==='R'&&lv('obw',s=>s.v.ds='5')==='Y'&&lv('obw',s=>s.v.pp='')==='Y';
   E('obw');st.obw.v.md='a';T.run('obw');r.orbE=/E 16/.test(L('obw').txt)&&/E 18 +12:48/.test(L('obw').txt);E('obw');st.obw.v.pp='22';T.run('obw');r.orbR=/D 15\.2/.test(L('obw').txt);
   E('scf');a=T.run('scf');m=L('scf');r.scf=a.lv==='R'&&near(m.M,54.833,0.001)&&near(m.C[3].d,37.167,0.001)&&m.C[3].c==='R'&&m.C.filter(c=>c.c!=='G').length===1&&near(m.mr,0.48,1e-6)&&m.mc==='G'&&m.bc==='G'&&m.D.map(d=>d.k).join()==='fire'&&/<svg/.test(a.fig);
   r.scfc=lv('scf',s=>{s.r[3].t='60';s.v.smk='0'})==='Y'&&near(L('scf').C[3].d,10.5)&&L('scf').D[0].k==='warm'&&lv('scf',s=>{s.r[3].t='50';s.v.smk='0'})==='G'&&lv('scf',s=>{s.r[3].t='50';s.v.smk='0';s.v.om='2.6'})==='R'&&L('scf').D.some(d=>d.k==='mist')
    &&lv('scf',s=>{s.r[3].t='50';s.v.smk='0';s.v.bt='66'})==='R'&&lv('scf',s=>{s.r[3].t='50';s.v.smk='0';s.v.bt='61'})==='Y';
   E('bnk');a=T.run('bnk');m=L('bnk');r.bnk=a.lv==='G'&&near(m.SF,451)&&near(m.SP,415)&&near(m.tt,2.845,1e-6)&&near(m.af,1.1,1e-9)&&m.T.map(t=>f1(t.ca)).join()==='243.9,258.9,51.9'&&/404\.6/.test(a.h)&&/2 ч 51/.test(a.h)&&/<svg/.test(a.fig);
   r.bnkc=lv('bnk',s=>s.v.or='460')==='R'&&lv('bnk',s=>s.r[2].pl='20')==='R'&&lv('bnk',s=>s.v.or='420')==='Y'&&(()=>{E('bnk');st.bnk.r[0].pl='';T.run('bnk');return near(L('bnk').T[0].pn,225)})();
   /* интерфейс: группа «Безопасность и MARPOL», пример, цветной итог, живые схемы под ответом и в теории (уроки по шагам), подсказки, копирование записи ORB */
   st.mtl={};K.forEach(k=>delete st[k]);if(window.uxP&&uxP.mtl&&q('#mtl').parentNode===q('#mn'))uxP.mtl.b.click();await w(300);mtlR();r.gr=[...document.querySelectorAll('#mtl .mtgr [data-mtg]')].map(x=>x.dataset.mtg).includes('saf');
   const ui=[];for(const k of K){mtlGo(k);const c=q('#mtl [data-mtp=c]');if(c)c.click();q('#mtl [data-mtex]').click();await w(30);const f=q('#mtl #mto figure.mtf svg');if(f)f.scrollIntoView({block:'center'});await w(120);const h1=f?f.innerHTML:'';await w(450);
    const lvv=T.run(k).lv,cls=q('#mtl .mto.mto'+lvv),grp=st.mtl.g==='saf';q('#mtl [data-mtp=t]').click();const ds=[...document.querySelectorAll('#mtl details.mtth')].filter(d=>d.querySelector('.mtlvf'));
    let thf=0,stp=0;for(const d of ds){d.open=true;await w(80);const g=d.querySelector('.mtlvf svg');if(g){g.scrollIntoView({block:'center'});await w(120);const x1=g.innerHTML,nb=d.querySelector('[data-mts=n]');if(nb){stp++;nb.click();await w(60)}await w(400);if(g.innerHTML!==x1)thf++}}
    ui.push(k+':'+(!!f&&f.innerHTML!==h1&&!!cls&&grp&&ds.length>=3&&thf>=3&&stp>=1&&document.querySelectorAll('#mtl details.mtth').length===7&&!/NaN|undefined/.test(q('#mtl').innerHTML)?1:0));q('#mtl [data-mtp=c]').click()}
   r.ui=ui.join(',');r.hint=K.every(k=>{mtlGo(k);return document.querySelectorAll('#mtl .mth').length>=6});
   r.th=K.map(k=>MTX[k].th()).every(x=>x.t===6&&x.q===5&&x.w);
   mtlGo('obw');await w(30);const cb=q('#mtl [data-mtb="cp:obw"]');if(cb)cb.click();await w(400);r.cp=!!cb&&/✓|вручную/.test((q('#mscpm')||{}).textContent||'');
   r.hs=document.documentElement.scrollWidth<=innerWidth+1;r.paid=K.every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools');
   const kw=window.uxKW?uxKW('mtl'):'';r.srch=/льяла/.test(kw)&&/OMD/.test(kw)&&/бункеровка/.test(kw);
   r.dut=['e4','e3','e2'].every(x=>DUTDTL[x].some(g=>['obw','bnk','scf'].every(z=>g[1].includes(z))))&&['obw','bnk'].every(z=>DUTDTL.ce.some(g=>g[1].includes(z)))&&['obw','scf','bnk'].every(z=>DUTTL[z]&&DUTTL[z][2]==='mtl'&&DUTTL[z][3]===z);
   r.how=DULTEST.how('e4.arr.1')==='t:bnk'&&DULTEST.how('e2.w.2')==='t:obw'&&DULTEST.how('e2.q.1')==='t:scf'&&DULTEST.how('ce.w.0')==='t:obw';
   if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sv);Object.keys(o).forEach(k=>{if(o[k])st[k]=o[k];else delete st[k]});save();mtlR();return r});
  ok(Object.entries(mts).every(([k,v])=>k==='ui'?v==='obw:1,scf:1,bnk:1':v===true),'Механик: льялы MARPOL, пожар в подпоршневом, бункеровка — ручной счёт, цвета, запись ORB и копирование, пример, теория (уроки по шагам, живые схемы), группа «Безопасность и MARPOL», «Моя должность» ('+JSON.stringify(mts)+')');
  /* ⚡ Инструменты электромеханика (#etl, etl-js на общей обвязке MTK.section). Ручной счёт:
     gpar, пример (кВт и кВАр): Qном = Pном / 0.8 × 0.6 → 600 / 600 / 750 кВАр.
      G1 560/800 = 70.0 %, 380/600 = 63.33 %; G2 440/800 = 55.0 %, 350/600 = 58.33 %; G3 730/1000 = 73.0 %, 510/750 = 68.0 %.
      Средняя P 66.0 % → ΔP +4.0, −11.0 (🟡), +7.0; средняя Q 63.222 % → +0.111, −4.889, +4.778 (все 🟢).
      Итого P 1730, Q 1240, S = √(1730² + 1240²) = √4 530 500 = 2128.50 кВА, cos φ = 0.8128; загрузка 1730/2600 = 66.54 % 🟢 → итог 🟡.
      По току: G1 √3·440·1080·0.81/1000 = 666.69 кВт, Q = 823.07·sin(arccos 0.81) = 482.67 кВАр.
      Обратная мощность: G2 P = −60 → −7.5 % 🔴. Перегруз станции: 780 + 770 + 950 = 2500/2600 = 96.15 % 🔴.
     Синхронизация: 60.10 − 60.00 = +0.10 Гц 🟢, T = 10.0 с; ΔU = 5/440 = +1.136 % 🟢; угол 6° 🟢; упреждение 360·0.1·150/1000 = 5.4°.
      59.95 Гц → Δf −0.05 🟡 (медленнее); 60.80 → +0.8 🔴; 470 В → +6.82 % 🟡; угол 20° 🔴.
     gnd: 440 В → Uф = 254.034 В; 0.05 МОм 🔴, I = 254.034/50 000 = 5.081 мА; C 1 мкФ, 60 Гц: Iс = 3·254.034·2π·60·10⁻⁶ = 0.2873 А.
      0.5 МОм 🟡, 2 МОм 🟢. Лампы: L1 тускло, L2/L3 ярко → фаза L1, 🟡. Порядок мастера: обычные 1, 2, 3, 7, 8, потом важные 4, 5, 6.
      Модель ламп (RL 4 кОм, замыкание L2 через 2 кОм): Vn = 0.4·V2 → L2 0.6/√3 = 0.3464, L1/L3 √1.56/√3 = 0.7211; глухо — 0 и 1; норма 1/√3 = 0.5774. */
  const etl=await p.evaluate(async()=>{const T=ETLTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),sv=JSON.stringify({e:st.etl||null,g:st.gpar||null,n:st.gnd||null,ux:st.ux||null}),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),cp=x=>JSON.parse(JSON.stringify(x));
   st.gpar=cp(T.ex.gpar);const r1=T.run('gpar'),a=T.last('gpar'),G=a.G;
   const load=G.length===3&&near(G[0].a,70)&&near(G[1].a,55)&&near(G[2].a,73)&&near(G[0].b,63.333,0.001)&&near(G[2].b,68)&&near(a.ma,66)&&near(G[1].da,-11)&&near(a.mb,63.222,0.001)&&near(G[1].db,-4.889,0.001)
    &&near(a.P,1730)&&near(a.Q,1240)&&near(a.S,2128.50)&&near(a.cos,0.8128,0.0001)&&near(a.ld,66.54)&&G.map(g=>g.ca+g.cb).join(',')==='GG,YG,GG'&&r1.lv==='Y'&&/<svg/.test(r1.fig)&&/2128/.test(r1.h);
   st.gpar.v.in='i';T.run('gpar');const b=T.last('gpar').G[0],cur=near(b.P,666.69)&&near(b.Q,482.67);st.gpar.v.in='p';
   st.gpar.r[1].p='-60';const r2=T.run('gpar'),rev=r2.lv==='R'&&T.last('gpar').G[1].ca==='R'&&near(T.last('gpar').G[1].a,-7.5);
   st.gpar=cp(T.ex.gpar);st.gpar.r[0].p='780';st.gpar.r[1].p='770';st.gpar.r[2].p='950';const r3=T.run('gpar'),ovl=r3.lv==='R'&&near(T.last('gpar').ld,96.15)&&T.last('gpar').cl==='R';
   st.gpar=cp(T.ex.gpar);st.gpar.v.m='s';const s1=T.run('gpar'),y=T.last('gsy');
   const sync=near(y.df,0.1,1e-9)&&near(y.T,10)&&near(y.du,1.136,0.001)&&y.cf==='G'&&y.cu==='G'&&y.ca==='G'&&near(y.adv,5.4)&&s1.lv==='G'&&/<svg/.test(s1.fig);
   st.gpar.v.fg='59.95';const s2=T.run('gpar'),sl=T.last('gsy').cf==='Y'&&s2.lv==='Y';st.gpar.v.fg='60.80';const s3=T.run('gpar'),fa=T.last('gsy').cf==='R'&&s3.lv==='R';
   st.gpar.v.fg='60.10';st.gpar.v.ug='470';T.run('gpar');const uy=T.last('gsy').cu==='Y';st.gpar.v.ug='445';st.gpar.v.an='20';const s4=T.run('gpar'),ar=T.last('gsy').ca==='R'&&s4.lv==='R';
   st.gnd=cp(T.ex.gnd);const g1=T.run('gnd'),c=T.last('gnd');
   const gnd=near(c.Uf,254.034,0.001)&&near(c.I,5.081,0.001)&&c.cr==='R'&&c.cl==='Y'&&c.lp.join()==='0'&&c.ord.join()==='0,1,2,6,7,3,4,5'&&c.cur===0&&g1.lv==='R'&&/<svg/.test(g1.fig);
   st.gnd.v.ce='1';T.run('gnd');const cap=near(T.last('gnd').Ic,0.2873,0.0001);st.gnd.v.ce='';
   st.gnd.v.rm='0.5';st.gnd.v.la='b';const g2=T.run('gnd');st.gnd.v.rm='2';const g3=T.run('gnd');const thr=g2.lv==='Y'&&g3.lv==='G';
   const L2=T.lamp(2),L0=T.lamp(0),LN=T.lamp(NaN),lamp=near(L2[1],0.3464,0.0001)&&near(L2[0],0.7211,0.0001)&&near(L2[2],0.7211,0.0001)&&near(L0[1],0,1e-6)&&near(L0[0],1,1e-6)&&near(LN[0],0.5774,0.0001);
   /* раздел: помещение «Машинное», виден всем должностям, группы, мастер поиска кнопками, пример, цвета, схемы, теория с живыми схемами, кнопка старых расчётов */
   const room=q('#etl').dataset.t==='r-eng';const vis=['na','me','el','rt','ot'].every(r=>{st.ux=Object.assign({},st.ux||{},{r,all:0});return uxShow('etl')});st.ux=JSON.parse(sv).ux||{};if(window.uxApply)uxApply();
   delete st.gpar;delete st.gnd;st.etl={};if(window.uxP&&uxP.etl&&q('#etl').parentNode===q('#mn'))uxP.etl.b.click();await w(300);etlR();const gr=[...document.querySelectorAll('#etl .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join(',');
   etlGo('gnd');const go=st.etl.t==='gnd'&&st.etl.g==='net'&&!!q('#etl [data-mtt=gnd].cur');q('#etl [data-mtex]').click();await w(50);
   const ui1=!!q('#etl .mto.mtoR')&&q('#etl #eto').querySelectorAll('figure.mtf').length===2&&document.querySelectorAll('#etl .mtrow').length===8&&document.querySelectorAll('#etl .mth').length>=7;
   q('#etl [data-mtb="fn:0"]').click();q('#etl [data-mtb="fn:1"]').click();q('#etl [data-mtb="fy:2"]').click();await w(30);
   const wiz=T.last('gnd').found===2&&st.gnd.r[0].x==='n'&&st.gnd.r[2].x==='y'&&/🎯/.test(q('#etl #eto').textContent)&&!q('#etl [data-mtb^="fy:"]');
   q('#etl [data-mtb="fb:0"]').click();const back=!st.gnd.r[2].x&&T.last('gnd').cur===2;q('#etl [data-mtb="fr:0"]').click();const rst=st.gnd.r.every(r=>!r.x)&&T.last('gnd').cur===0;
   const bf=q('#etl #eto figure.mtf:last-of-type [data-gb]');bf.scrollIntoView();await w(80);const h0=bf.innerHTML;await w(400);const anim=bf.innerHTML!==h0;
   q('#etl [data-mtg=pwr]').click();const pw=st.etl.t==='gpar'&&st.etl.gt.net==='gnd';q('#etl [data-mtex]').click();await w(50);
   const ui2=!!q('#etl .mto.mtoY')&&/1730/.test(q('#etl #eto').textContent)&&q('#etl #eto figure svg').querySelectorAll('rect').length>=6&&document.querySelectorAll('#etl .mtrow').length===3;
   q('#etl [data-mtadd]').click();const add=st.gpar.r.length===4&&!q('#etl [data-mtadd]');q('#etl [data-mtdel="3"]').click();const del=st.gpar.r.length===3;
   const ms=q('#etl [data-mtv=m]');ms.value='s';ms.dispatchEvent(new Event('change',{bubbles:true}));await w(50);
   const sg=q('#etl #eto [data-gs]');if(sg)sg.scrollIntoView();await w(80);const sh0=sg&&sg.innerHTML;await w(400);const syui=!!q('#etl .mto.mtoG')&&/5\.4°/.test(q('#etl #eto').textContent)&&!!sg&&sg.innerHTML!==sh0;
   q('#etl [data-mtp=t]').click();const th1=document.querySelectorAll('#etl details.mtth').length;const d3=q('#etl details[data-mti="3"]');d3.open=true;d3.scrollIntoView();await w(120);
   const v0=(d3.querySelector('[data-gv]')||{}).innerHTML;await w(300);const thv=!!d3.querySelector('figure svg line')&&d3.querySelector('[data-gv]').innerHTML!==v0&&d3.querySelectorAll('[data-gvd]').length===3;
   q('#etl [data-mtq="0:0"]').click();const qa=st.gpar.qa[0]===0&&/1 \//.test(q('#etl #etqn').textContent);
   etlGo('gnd');q('#etl [data-mtp=t]').click();const d4=q('#etl details[data-mti="3"]');d4.open=true;await w(80);d4.querySelector('figure').scrollIntoView();await w(80);d4.querySelector('[data-gfd="3"]').click();await w(2500);const thb=/5\.0/.test(d4.querySelector('figure').textContent);
   const all=!!q('#etl [data-mtmcl]'),note=/Учебный расчёт|study calculation|Навчальний/.test(q('#etl .mtnote').textContent),hs=document.documentElement.scrollWidth<=innerWidth+1;
   const TH=[ETX.gpar.th(),ETX.gnd.th()],th=TH.every(x=>x.t>=5&&x.q>=4&&x.w)&&th1===8;
   const kw=window.uxKW?uxKW('etl'):'',srch=/синхрон/.test(kw)&&/замыкан/.test(kw);
   const mtl=Object.keys(MTX).length>=11&&!Object.keys(MTX).some(k=>ETX[k])&&!!q('#mtl .mtgr')&&!q('#mtl [data-mtt=gpar]');
   if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sv);[['etl','e'],['gpar','g'],['gnd','n']].forEach(([k,i])=>{if(o[i])st[k]=o[i];else delete st[k]});save();etlR();
   return{load,cur,rev,ovl,sync,sl,fa,uy,ar,gnd,cap,thr,lamp,room,vis,gr,go,ui1,wiz,back,rst,anim,pw,ui2,add,del,syui,thv,qa,thb,all,note,hs,th,srch,mtl,
    free:['etl','gpar','gnd','mst','ebat','sel'].every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools')}});
  ok(Object.entries(etl).every(([k,v])=>k==='gr'?v==='pwr,net,mot,bat':v===true),'Инструменты электромеханика: генераторы в параллель (нагрузка, синхронизация) и поиск замыкания на корпус сходятся с ручным счётом, цвета, мастер, пример, теория, живые схемы, виден всем ('+JSON.stringify(etl)+')');
  /* ⚡ Инструменты электромеханика, этап 2 (et2-js). Ручной счёт:
     mst, пример: Iн = 90 000 / (1.732 × 440 × 0.87 × 0.94) = 144.405 А; прямой Iп = 7 × 144.405 = 1010.83 А; Sпуск = 1.732 × 440 × 1010.83 / 1000 = 770.36 кВА;
      Sген/x″d = 625 / 0.15 = 4166.67; ΔU = 770.36 / 4937.03 = 15.604 % 🟡; момент 2.2 × (1 − 0.15604)² = 1.567, нагрузка 0.3 → 5.22 🟢; два генератора: 770.36 / 9103.03 = 8.462 %.
      Звезда: Iп 336.94, ΔU 256.79 / 4423.45 = 5.805 %, момент 0.7333 × 0.94195² = 0.6507; тяжёлая нагрузка 1.2 → 0.542 🔴. Плавный 3 Iн: ΔU 7.342 %, момент 2.2 × (3/7)² × 0.92658² = 0.3469.
      Частотник 1.5 Iн: ΔU 3.811 %. Генератор 400 кВА: 770.36 / (2666.67 + 770.36) = 22.41 % 🔴.
     ebat, пример: 10 + 5 + 3 + 2 + 6 = 26 А; 180 + 90 + 54 + 36 + 3 = 363 Ач; kt(10 °C) = 0.9; C = 363 × 1.25 / (0.8 × 0.9) = 630.21 Ач; запас (660 − 630.21) / 630.21 = 4.727 % 🟡;
      полезная 660 × 0.72 / 1.25 = 380.16 Ач, остаток 17.16; всё сразу 380.16 / 26 = 14.62 ч; заряд 363 / (60 × 0.85) = 7.118 ч.
      600 Ач: −4.79 % 🔴, полезная 345.6; первые 0.5 ч 26 А = 13 Ач, дальше 20 А → 0.5 + 332.6 / 20 = 17.13 ч. Пассажирское: 723 Ач → 1255.2 Ач 🔴. kt(0 °C) = 0.8.
     sel, пример 3 кА: розетки 16 А Ii 160 А → 0.02 с; щит Isd 6 × 80 = 480 А → 0.1 с (Ii 4000 А > 3000); ГРЩ Isd 5 × 360 = 1800 А → 0.3 с.
      Пары: ГРЩ–щит 0.2 с 🟢 (наименьший запас 0.2), щит–розетки 0.08 с 🟡 → итог 🟡. 5 кА: Ii щита 4000 ≤ 5000 → 0.02 = 0.02 🔴.
      tsd щита 0.2: 0.18 и 0.1 → 🟢. Оценка: 1 250 000 / (1.732 × 440) = 1640.20 А, / 0.15 = 10 934.7 А > Icu 6 кА 🔴. Перегрузка без Isd/Ii при 6 × Ir: 36 × 5 / 36 = 5 с. */
  const et2=await p.evaluate(async()=>{const T=ET2TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),K=['etl','mst','ebat','sel'],sv=JSON.stringify(Object.fromEntries(K.map(k=>[k,st[k]||null]))),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),cp=x=>JSON.parse(JSON.stringify(x)),r={};
   st.mst=cp(T.ex.mst);const m1=T.run('mst'),a=T.last('mst'),C=a.cmp;
   r.mst=near(a.In,144.405,0.001)&&near(a.Ip,1010.83)&&near(a.Sp,770.36)&&near(a.Sx,4166.67)&&near(a.du,15.604,0.001)&&a.cu==='Y'&&near(a.Me,1.567,0.001)&&a.cm==='G'&&near(a.du1,8.462,0.001)&&m1.lv==='Y'
    &&near(C[1].Ip,336.94)&&near(C[1].du,5.805,0.001)&&near(C[1].Me,0.6507,0.0001)&&near(C[2].du,7.342,0.001)&&near(C[2].Me,0.3469,0.0001)&&near(C[3].du,3.811,0.001)&&(m1.fig.match(/<figure/g)||[]).length===2;
   st.mst.v.sm='y';st.mst.v.ld='h';const m2=T.run('mst');r.mstY=T.last('mst').cm==='R'&&near(T.last('mst').mr,0.542,0.001)&&m2.lv==='R';
   st.mst=cp(T.ex.mst);st.mst.v.ng='2';r.mst2=T.run('mst').lv==='G';st.mst.v.ng='1';st.mst.v.sg='400';const m3=T.run('mst');r.mstR=near(T.last('mst').du,22.41,0.01)&&m3.lv==='R';
   r.cur=T.I('d',7,7,0.7)>6&&T.I('d',7,7,0.7)<=7&&near(T.I('d',7,7,10),0.9,1e-9)&&T.I('d',7,7,0)===0&&near(Math.min(...T.U('d',7,7,0.02641)),0.844,0.005);
   st.ebat=cp(T.ex.ebat);const e1=T.run('ebat'),b=T.last('ebat');
   r.eb=near(b.I,26)&&near(b.Ah,363)&&near(b.kt,0.9,1e-9)&&near(b.Cr,630.21)&&near(b.mg,4.727,0.001)&&b.cc==='Y'&&near(b.Us,380.16)&&b.T.all&&near(b.T.rest,17.16)&&near(b.T1,14.62)&&near(b.tch,7.118,0.001)&&e1.lv==='Y'&&/<svg/.test(e1.fig);
   st.ebat.v.ca='600';const e2=T.run('ebat'),b2=T.last('ebat');r.ebR=e2.lv==='R'&&near(b2.mg,-4.79,0.01)&&!b2.T.all&&near(b2.T.T,17.13);
   st.ebat=cp(T.ex.ebat);st.ebat.v.sh='p';T.run('ebat');r.ebP=near(T.last('ebat').Ah,723)&&near(T.last('ebat').Cr,1255.21)&&T.last('ebat').cc==='R';r.kt=near(T.kt(0),0.8,1e-9)&&T.kt(25)===1;
   st.sel=cp(T.ex.sel);const s1=T.run('sel'),c=T.last('sel'),P=c.P;
   r.sel=c.B.map(x=>x.t).join()==='0.3,0.1,0.02'&&c.B.map(x=>x.z).join()==='S,S,I'&&P[0].c==='G'&&near(P[0].min,0.2,1e-6)&&P[1].c==='Y'&&near(P[1].min,0.08,1e-6)&&s1.lv==='Y'&&(s1.fig.match(/<figure/g)||[]).length===2;
   st.sel.v.ik='5';const s2=T.run('sel');r.selR=T.last('sel').P[1].c==='R'&&s2.lv==='R';
   st.sel=cp(T.ex.sel);st.sel.r[1].td='0.2';r.selG=T.run('sel').lv==='G';
   st.sel=cp(T.ex.sel);st.sel.v.km='g';const s3=T.run('sel');r.selIk=near(T.last('sel').Ik,10934.66,0.1)&&T.last('sel').B[2].cc==='R'&&s3.lv==='R';
   r.inv=near(T.T(T.B({in:'16',ir:'1',tr:'5'},0),96).t,5,1e-9);
   /* раздел: группы, пример, цвета, схемы, теория, анимация */
   K.slice(1).forEach(k=>delete st[k]);st.etl={};if(window.uxP&&uxP.etl&&q('#etl').parentNode===q('#mn'))uxP.etl.b.click();await w(300);etlR();
   r.gr=[...document.querySelectorAll('#etl .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join(',');
   const ui=[];for(const k of ['mst','ebat','sel']){etlGo(k);const go=st.etl.t===k&&!!q('#etl [data-mtt='+k+'].cur');const nh=document.querySelectorAll('#etl .mth').length;q('#etl [data-mtex]').click();await w(60);
    const o=q('#etl #eto'),fg=o.querySelectorAll('figure.mtf'),g=fg[0].querySelector('svg > g');fg[0].scrollIntoView();await w(80);const h0=g.innerHTML;await w(500);
    ui.push(k+':'+(go&&nh>=5&&!!o.querySelector('.mto.mtoY')&&fg.length===(k==='ebat'?1:2)&&g.innerHTML!==h0?1:0))}
   r.ui=ui.join(',');r.rows=st.ebat.r.length===5&&st.sel.r.length===3;
   etlGo('sel');const ks=q('#etl [data-mtv=km]');ks.value='g';ks.dispatchEvent(new Event('change',{bubbles:true}));await w(50);r.re=!!q('#etl [data-mtv=sg]')&&!q('#etl [data-mtv=ik]')&&/10\.9/.test(q('#etl #eto').textContent);
   etlGo('mst');q('#etl [data-mtp=t]').click();r.th=document.querySelectorAll('#etl details.mtth').length===8;const d=q('#etl details[data-mti="2"]');d.open=true;d.scrollIntoView();await w(150);
   const dg=d.querySelector('[data-mc]');const v0=dg&&dg.innerHTML;await w(500);r.thv=!!dg&&dg.innerHTML!==v0;
   q('#etl [data-mtq="0:0"]').click();r.qa=st.mst.qa[0]===0;
   const THS=['mst','ebat','sel'].map(k=>ETX[k].th());r.ths=THS.every(x=>x.t>=5&&x.t<=7&&x.q>=4&&x.q<=5&&x.w);
   etlGo('sel');q('#etl [data-mtp=t]').click();const d0=q('#etl details[data-mti="0"]');d0.open=true;await w(80);d0.querySelector('[data-slo="n"]').click();await w(50);r.slo=!!d0.querySelector('[data-slw]')&&d0.querySelector('[data-slo="n"]').classList.contains('cur');
   r.hs=document.documentElement.scrollWidth<=innerWidth+1;r.note=/Учебный расчёт|study calculation|Навчальний/.test(q('#etl .mtnote').textContent);
   const kw=window.uxKW?uxKW('etl'):'';r.srch=/просадк/.test(kw)&&/селективн/.test(kw)&&/аккумулятор/.test(kw);
   if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sv);K.forEach(k=>{if(o[k])st[k]=o[k];else delete st[k]});save();etlR();return r});
  ok(Object.entries(et2).every(([k,v])=>k==='gr'?v==='pwr,net,mot,bat':k==='ui'?v==='mst:1,ebat:1,sel:1':v===true),'Инструменты электромеханика, этап 2: пуск двигателя и просадка, аварийные аккумуляторы, селективность автоматов — ручной счёт, цвета, пример, теория, живые схемы, группы ('+JSON.stringify(et2)+')');
  /* ▶ Машинное: уроки по шагам (mls-js на общем K.step из mtl-js): у каждого из 16 инструментов #mtl и #etl последняя тема теории — урок «▶ По шагам»;
     «Вперёд ▶» сразу меняет подпись на «Шаг 2 / N», «◀ Назад» возвращает и на первом шаге неактивна, «↺ Сначала» — к шагу 1, «▶ По шагам» включает автопоказ (⏸), во всех кадрах нет NaN.
     «📋 Порядок действий»: 5 сценариев машины с полем r (должности DRK), с FM_RANK="eto" первыми идут «⭐ Для твоей должности» — параллель ДГ, мегомметр, LOTO; fmGame передаёт FM_RANK. */
  const mls=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),r={},sv=JSON.stringify({m:st.mtl||null,e:st.etl||null}),
    M=['tnk','cyl','slp','hex','pmp','mix','sep','sfc','sta','oil','bw'],E=['gpar','gnd','mst','ebat','sel'],bad=[];
   r.k=typeof MTK.K.step==='function'&&ETK.K.step===MTK.K.step&&MLSTEST.keys().length===16;
   r.nan=M.concat(E).filter(k=>MLSTEST.bad(k).length).join(',');
   for(const [id,go,ks,X] of [['mtl',mtlGo,M,MTX],['etl',etlGo,E,ETX]]){const el=document.getElementById(id);for(const k of ks){go(k);el.querySelector('[data-mtp=t]').click();await w(10);
    const ds=[...el.querySelectorAll('details.mtth[data-mti]')],d=ds[ds.length-1];d.open=true;await w(30);const f=d.querySelector('.mtst'),m=d.querySelector('.mtlvf');
    if(!f||!m._st||!/^▶/.test(d.querySelector('summary span').textContent)||X[k].th().t!==ds.length){bad.push(k+':0');continue}
    const c=()=>f.querySelector('.mtsc').textContent,bs=f.querySelectorAll('.mtsb button'),c0=c(),N=m._st.n;bs[1].click();const c1=c();
    const s1=c1!==c0&&new RegExp('^(Шаг|Step|Крок) 2 / '+N+'\\.').test(c1)&&f.getAttribute('data-mtsi')==='1';bs[0].click();const bk=c()===c0&&bs[0].disabled;
    bs[1].click();bs[1].click();bs[2].click();const rs=c()===c0&&m._st.i()===0;bs[3].click();const au=m._st.auto()&&/⏸/.test(bs[3].textContent);bs[3].click();
    const pa=!m._st.auto();m._st.go(N-1);const last=bs[1].disabled&&f.querySelector('svg g').innerHTML.length>40;
    if(!(N>=5&&s1&&bk&&rs&&au&&pa&&last&&bs.length===4))bad.push(k+':'+[N>=5,s1,bk,rs,au,pa,last].map(Number).join(''))}}
   r.bad=bad.join(',');const o=JSON.parse(sv);if(o.m)st.mtl=o.m;else delete st.mtl;if(o.e)st.etl=o.e;else delete st.etl;mtlR();etlR();
   const g=new TextDecoder().decode(Uint8Array.from(atob(document.getElementById('to-src').textContent.trim()),c=>c.charCodeAt(0)));
   r.sc=['dgpar','megger','loto','purif','mestart'].every(x=>new RegExp('id:"'+x+'",ic:"[^"]+",g:"eng",r:\\[').test(g));r.inj=String(window.fmGame).includes('FM_RANK');
   const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:0;top:0;width:360px;height:600px;opacity:0';fr.srcdoc=g.replace('<head>','<head><script>window.FM_RANK="eto";window.FM_LANG="en"<\/script>');document.body.appendChild(fr);
   await new Promise(z=>{fr.onload=z;setTimeout(z,3000)});await w(100);const fd=fr.contentDocument,h4=fd.querySelector('#menu h4'),ids=[...fd.querySelectorAll('#menu .sc')].slice(0,3).map(b=>b.dataset.id).join();
   r.rank=!!h4&&/⭐/.test(h4.textContent)&&/rank/.test(h4.textContent)&&ids==='dgpar,megger,loto'&&fd.querySelectorAll('#menu [data-id=megger]').length===1;
   fr.srcdoc=g;await new Promise(z=>{fr.onload=z;setTimeout(z,3000)});await w(100);r.norank=!/⭐/.test(fr.contentDocument.querySelector('#menu h4').textContent)&&fr.contentDocument.querySelectorAll('#menu .sc').length===16;fr.remove();
   return r});
  ok(mls.k&&mls.nan===''&&mls.bad===''&&mls.sc&&mls.inj&&mls.rank&&mls.norank,'Машинное: уроки по шагам — у 16 инструментов #mtl и #etl урок K.step, кнопки листают, подпись меняется сразу; 5 сценариев машины в «Порядке действий» с должностями ('+JSON.stringify(mls)+')');
  /* 🛟 Инструменты безопасности (#sft, sft-js на обвязке MTK.section). Ручной счёт (дата отсчёта 30.11.2026):
     sfe: огнетушитель 10.12.2025 + 12 мес. = 10.12.2026 → 10 дн. 🟡; плот 15.03.2026 + 12 = 15.03.2027 → 31 + 31 + 28 + 15 = 105 🟢; одноразовый HRU 20.11.2024 + 24 = 20.11.2026 → −10 🔴;
      EPIRB до 30.06.2028 → 578 🟢; ракеты 15.01.2024 + 36 = 15.01.2027 → 46 🟢; баллон 20.12.2021 + 60 = 20.12.2026 → 20 🟡; аптечка до 25.11.2026 → −5 🔴. Итог 🔴: 2 / 2 / 3.
     sfd: оставление 08.11 + 1 мес. = 08.12 → 8 🟢; пожар 25.10 + 1 = 25.11 → −5 🔴; закрытые 05.10 + 2 = 05.12 → 5 🟡; рулевое 12.09 + 3 = 12.12 → 12 🟢; MOB 20.08 + 6 = 20.02.2027 → 82 🟢.
      Экипаж: у четверых пожар 25.10 + 1 мес. < 30.11 🔴, Santos на пожаре не был 🔴, Lim прибыл 29.11 (1 день) — 🟡 по обоим; не были на пожаре за месяц 6 / 6 = 100 % > 25 % 🔴, на оставлении 1 / 6 = 16.7 %.
     sfr: MAYDAY ×3, THIS IS SEA STAR ×3, позывной фонетикой, позиция «41 DEGREES 38.5 MINUTES NORTH, 041 DEGREES 38.0 MINUTES EAST», 22 PERSONS, OVER; без координат 🔴, без MMSI 🟡.
     sfm: 12 уз = 370.4 м/мин, в повороте 70 % = 259.28; R = 300; дуги 2π·300 = 1884.96 м → 7.270 мин; прошли 370.4 м за 1 мин;
      Вильямсон 7.270 + (600 + 370.4) / 370.4 = 9.890 мин 🟢; Шарнов не годится (370 < 600), разворот Андерсона не годится (370 > 300).
      Квадрат S 0.5, 8 галсов: 0.5 + 0.5 + 1 + 1 + 1.5 + 1.5 + 2 + 2 = 10 миль, 12 уз → 50 мин, курсы 0 90 180 270…; сектора r 1: 9 галсов = 9 миль → 45 мин, курсы 0 120 240 240 0 120 120 240 0, конец — в datum. */
  const sft=await p.evaluate(async()=>{const T=SFTTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),K=['sft','sfe','sfd','sfr','sfm'],sv=JSON.stringify(Object.fromEntries(K.map(k=>[k,st[k]||null]))),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),r={};
   st.sfe=T.ex('sfe');const e1=T.run('sfe'),e=T.last('sfe');r.sfe=e.it.map(x=>x.i+':'+x.dl+x.c).join(' ')==='2:-10R 6:-5R 0:10Y 5:20Y 4:46G 1:105G 3:578G'&&e1.lv==='R'&&e.nR===2&&e.nY===2&&e.nG===3&&/<svg/.test(e1.fig);
   st.sfe.r[2].dt='2025-11-20';st.sfe.r[6].dt='2027-01-01';r.sfeY=T.run('sfe').lv==='Y';st.sfe.r=[{k:'ext',dt:'2026-11-30',md:'e'}];r.sfe0=T.run('sfe').lv==='Y'&&T.last('sfe').it[0].dl===0;
   r.date=T.addM(T.pd('2026-01-31'),1)===T.pd('2026-02-28')&&T.pd('31.12.2026')===T.pd('2026-12-31')&&isNaN(T.pd('2026-02-30'))&&T.fd(T.pd('2026-03-05'))==='05.03.2026';
   st.sfd=T.ex('sfd');const d1=T.run('sfd'),d=T.last('sfd');r.sfd=d.K.map(g=>g.g+':'+g.dl+g.c).join(' ')==='ab:8G fr:-5R es:5Y st:12G mob:82G'&&d1.lv==='R'
    &&d.C.map(c=>c.cab+c.cfr).join()==='GR,GR,GR,GR,GR,YY'&&near(d.p25.fr,100)&&near(d.p25.ab,16.667,0.001)&&/<svg/.test(d1.fig);
   r.crew=T.crew('Petrov A.\nLim J.; 29.11.2026\n\nPetrov A.').length===2&&T.crew('Lim J.; 29.11.2026')[0].nm==='Lim J.';
   st.sfr=T.ex('sfr');const m1=T.run('sfr'),m=T.last('sfr');r.sfr=m1.lv==='G'&&/^MAYDAY, MAYDAY, MAYDAY\.\nTHIS IS SEA STAR, SEA STAR, SEA STAR, CALL SIGN UBCD7 \(UNIFORM BRAVO CHARLIE DELTA SEVEN\), MMSI 273123456\./.test(m.txt)
    &&m.txt.includes('MY POSITION 41 DEGREES 38.5 MINUTES NORTH, 041 DEGREES 38.0 MINUTES EAST.')&&m.txt.includes('I AM ON FIRE.')&&m.txt.includes('22 PERSONS ON BOARD.')&&/OVER\.$/.test(m.txt);
   st.sfr.v.la_d='';r.sfrR=T.run('sfr').lv==='R';st.sfr=T.ex('sfr');st.sfr.v.mm='';r.sfrY=T.run('sfr').lv==='Y';st.sfr.v.mm='27312';r.sfr9=T.run('sfr').lv==='Y';
   st.sfr=T.ex('sfr');st.sfr.v.kd='s';const s3=T.run('sfr');r.sec=s3.lv==='Y'&&/^SECURITE, SECURITE, SECURITE\.\nALL STATIONS/.test(T.last('sfr').txt)&&/OUT\.$/.test(T.last('sfr').txt);
   st.sfm=T.ex('sfm');const o1=T.run('sfm'),o=T.last('sfm');r.sfm=o.rec==='W'&&near(o.T,9.890,0.001)&&near(o.A.t,7.270,0.001)&&!o.S.ok&&!o.A.ok&&o1.lv==='G'&&/<svg/.test(o1.fig);
   st.sfm.v.sn='i';st.sfm.v.tf='0';T.run('sfm');r.and=T.last('sfm').rec==='A'&&near(T.last('sfm').T,7.270,0.001);st.sfm.v.sn='d';st.sfm.v.tf='5';T.run('sfm');r.sch=T.last('sfm').rec==='S'&&near(T.last('sfm').T,7.270+(5*370.4-600)/370.4,0.001);
   st.sfm=T.ex('sfm');st.sfm.v.v='4';st.sfm.v.dt='900';r.slow=T.run('sfm').lv==='R';
   st.sfm=T.ex('sfm');st.sfm.v.m='s';const q1=T.run('sfm'),Q=T.last('sfm');r.sq=near(Q.D,10)&&near(Q.T,50)&&Q.lg.map(g=>g.c+'/'+g.l).join(' ')==='0/0.5 90/0.5 180/1 270/1 0/1.5 90/1.5 180/2 270/2'&&q1.lv==='G';
   st.sfm.v.pt='vs';st.sfm.v.s='1';T.run('sfm');const V=T.last('sfm');r.vs=near(V.D,9)&&near(V.T,45)&&V.lg.map(g=>g.c).join()==='0,120,240,240,0,120,120,240,0'&&near(V.lg[8].x1,0,1e-9)&&near(V.lg[8].y1,0,1e-9)&&near(V.lg[2].x1,0,1e-9);
   st.sfm.v.pt='sq';st.sfm.v.s='1.5';r.sqY=T.run('sfm').lv==='Y';
   /* раздел: группы, пример, цвета, схемы, теория, пошаговые схемы */
   K.slice(1).forEach(k=>delete st[k]);st.sft={};if(window.uxP&&uxP.sft)uxP.sft.b.click();await w(300);sftR();
   r.gr=[...document.querySelectorAll('#sft .mtgr [data-mtg]')].map(x=>x.dataset.mtg).join(',');
   const ui=[];for(const k of ['sfe','sfd','sfr','sfm']){sftGo(k);const go=st.sft.t===k&&!!q('#sft [data-mtt='+k+'].cur');const nh=document.querySelectorAll('#sft .mth').length;q('#sft [data-mtex]').click();await w(60);
    const o=q('#sft #sfo'),fg=o.querySelector('figure.mtf'),g=fg&&fg.querySelector('svg > g');fg&&fg.scrollIntoView();await w(80);const h0=g&&g.innerHTML;await w(500);
    ui.push(k+':'+(go&&nh>=4&&!!o.querySelector('.mto.mto'+(k==='sfe'||k==='sfd'?'R':'G'))&&!!g&&g.innerHTML!==h0?1:0))}
   r.ui=ui.join(',');r.rows=st.sfe.r.length===7&&st.sfd.r.length===5;
   const st_=[];for(const k of ['sfe','sfd','sfr','sfm']){sftGo(k);q('#sft [data-mtp=t]').click();await w(150);const ds=[...document.querySelectorAll('#sft details.mtth[data-mti]')];ds.forEach(x=>x.open=true);await w(400);
    const fs=document.querySelectorAll('#sft .mtlvf figure').length,ss=[...document.querySelectorAll('#sft .mtlvf')].filter(m=>m._sf);let ok1=false;
    if(ss[0]){const m=ss[0],b=m.querySelector('[data-sfp=next]');b.scrollIntoView();b.click();await w(150);const i1=m._sf.i();m.querySelector('[data-sfp=prev]').click();await w(150);const i0=m._sf.i();
     m.querySelector('[data-sfp=play]').click();const c0=m.querySelector('.sfcap').textContent;const bt=[...m.querySelectorAll('[data-sfp]')].every(x=>x.offsetHeight>=40);ok1=i1===1&&i0===0&&/1 \/ \d/.test(c0)&&bt}
    st_.push(k+':'+(ds.length>=5&&ds.length<=6&&fs>=2&&ss.length>=1&&ok1?1:0));q('#sft [data-mtp=c]').click();await w(80)}
   r.th=st_.join(',');const THS=['sfe','sfd','sfr','sfm'].map(k=>SFX[k].th());r.ths=THS.every(x=>x.t>=5&&x.t<=6&&x.q===5&&x.w);
   sftGo('sfm');q('#sft [data-mtp=t]').click();await w(20);q('#sft [data-mtq="0:0"]').click();r.qa=st.sfm.qa[0]===0;q('#sft [data-mtp=c]').click();await w(20);
   sftGo('sfm');const ms=q('#sft [data-mtv=m]');ms.value='s';ms.dispatchEvent(new Event('change',{bubbles:true}));await w(50);r.re=!!q('#sft [data-mtv=pt]')&&!q('#sft [data-mtv=dt]')&&/50/.test(q('#sft #sfo').textContent);
   r.hs=document.documentElement.scrollWidth<=innerWidth+1;r.note=/Учебный инструмент|A study tool|Навчальний інструмент/.test(q('#sft .mtnote').textContent);
   const kw=window.uxKW?uxKW('sft'):'';r.srch=/гидростат/.test(kw)&&/MAYDAY/.test(kw)&&/Вильямсон/.test(kw);
   r.dut=!!(window.DUTTL&&DUTTL.sfe&&DUTTL.sfm)&&DUTDTL.o3[0][1].join().startsWith('sfe,sfd,sfr,sfm');
   if(window.fmClose)try{fmClose()}catch(e){}const ob=JSON.parse(sv);K.forEach(k=>{if(ob[k])st[k]=ob[k];else delete st[k]});save();sftR();return r});
  ok(Object.entries(sft).every(([k,v])=>k==='gr'?v.startsWith('lsa,drl,rad,sar'):k==='ui'?v==='sfe:1,sfd:1,sfr:1,sfm:1':k==='th'?v==='sfe:1,sfd:1,sfr:1,sfm:1':v===true),'Инструменты безопасности: снабжение и сроки, журнал учений, сигнал бедствия, человек за бортом и поиск — ручной счёт, цвета, пример, теория, пошаговые и живые схемы, группы ('+JSON.stringify(sft)+')');
  /* 🚣 Безопасность: оставление судна (sf4-js: lbl «Спуск шлюпки и плота», srv «Выживание в воде и в плоту» в #sft, группа abn). Ручной счёт:
     lbl, шлюпка на шлюпбалках: H 18 м → vmin = 0,4 + 0,02·18 = 0,76 м/с; спуск 18/0,76 = 23,68 с; посадка 3 мин = 180 с; + 60 с гаки → 263,7 с (4:24) 🟢.
      крен 17° → 🟡 (> 15°), 22° → 🔴 (> 20°); дифферент 11° → 🔴; посадка 9 мин → 540 + 23,7 + 60 = 623,7 > 600 → 🟡; скорость 0,5 < 0,76 → 🟡.
      свободнопадающая: H 18, табличка 20 → падение √(2·18/9,81) = 1,916 с 🟢; табличка 16 → 🔴. Плот с выбросом: H 12 → фалинь ≥ max(22; 15) = 22; 20 м → 🔴, 25 м → 🟢; итого 30 + 60 + 180 = 270 с.
      плот на кране: H 15 → vmin 0,7, спуск 21,43 с; 60 + 120 + 21,43 = 201,43 с.
     srv: 8 °C, жилет: без защиты между 5 °C (1,5 ч) и 10 °C (3 ч) по логарифму: 1,5·2^0,6 = 2,2736 ч; ×1,5 = 3,41 ч → 🟡 (2–6 ч); гидрокостюм ×4 = 9,09 ч 🟢; 0 °C без защиты 0,75 ч → 🔴.
      плот на 25, 20 человек, 2 раненых, 37,5 л: первые сутки 2·0,5 = 1 л; дальше 20·0,5 = 10 л/сут → 1 + 36,5/10 = 4,65 сут 🟢 (≥ 4); пища 250 000/(20·2000) = 6,25 сут.
      27 человек в плоту на 25 → 🔴; воды 20 л: 1 + 19/10 = 2,9 сут → 🟡; пусто (вода и пища по местам) — 1,5·25 = 37,5 л, 10 000·25 = 250 000 кДж. */
  const sf4=await p.evaluate(async()=>{const q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),T=window.SF4TEST,r={};if(!T)return{none:true};
   const sv={};['lbl','srv','sft'].forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   const L=v=>{st.lbl={p:'c',v};const x=T.run('lbl');return[x&&x.lv,T.last('lbl')]},S=v=>{st.srv={p:'c',v};const x=T.run('srv');return[x&&x.lv,T.last('srv')]},n=(a,b,e)=>Math.abs(a-b)<(e||0.01);
   let a=L({m:'dv',h:'18',hl:'5',tr:'2',tb:'3'});r.dv=a[0]==='G'&&n(a[1].vmin,0.76)&&n(a[1].tl,23.684)&&n(a[1].tot,263.68);
   r.dvl=[L({m:'dv',h:'18',hl:'17',tb:'3'})[0],L({m:'dv',h:'18',hl:'-22',tb:'3'})[0],L({m:'dv',h:'18',tr:'11',tb:'3'})[0],L({m:'dv',h:'18',tb:'9'})[0],L({m:'dv',h:'18',tb:'3',vs:'0.5'})[0]].join('')==='YRRYY';
   a=L({m:'ff',h:'18',hc:'20',tb:'2'});r.ff=a[0]==='G'&&n(a[1].fall,1.916)&&L({m:'ff',h:'18',hc:'16'})[0]==='R';
   a=L({m:'to',h:'12',pl:'20',tb:'3'});r.to=a[0]==='R'&&a[1].need===22&&n(a[1].tot,270)&&L({m:'to',h:'12',pl:'25',tb:'3'})[0]==='G';
   a=L({m:'dr',h:'15',tb:'2'});r.dr=n(a[1].vmin,0.7)&&n(a[1].tot,201.43);r.miss=T.run('lbl')&&L({m:'dv',h:''})[1].miss===1;
   a=S(JSON.parse(JSON.stringify(T.ex.srv.v)));r.srv=a[0]==='Y'&&n(a[1].h,3.41)&&n(a[1].wd,4.65)&&n(a[1].fdays,6.25);
   r.srvl=[S({tw:'8',cl:'s'})[0],S({tw:'0',cl:'n'})[0],S({pb:'27',cap:'25'})[0],S({pb:'20',cap:'25',ij:'2',wl:'20'})[0]].join('')==='GRRY'&&n(S({pb:'20',cap:'25'})[1].W0,37.5)&&S({pb:'20',cap:'25'})[1].F0===250000&&n(T.surv(8,'n'),2.2736,0.001);
   r.tr=T.tr.length>=10&&T.tr.every(x=>x[1].length===3&&x[2]>=0&&x[2]<3);r.bad=T.bad().join(',');const N=T.steps();r.steps=N.dv>=8&&N.ff>=8&&N.to>=8&&N.dr>=8&&N.raft>=8;
   r.th=['lbl','srv'].map(k=>{const t=T.th(k);return t.t===6&&t.q===5&&t.w}).every(Boolean);
   r.reg=SFX.lbl.grp==='abn'&&SFX.srv.grp==='abn'&&SFX.lfs.grp==='lsa'&&['lbl','srv'].every(k=>fmPro.pkg(k)==='tools'&&DUTTL[k]&&DUTTL[k][2]==='sft')&&DUTDTL.o3.some(g=>g[1].join()==='lbl,srv')&&DULTEST.how('o3.w.s0_0')==='t:lbl'
    &&(()=>{const o={lbl:[],srv:'x'};fmHeal(o);return!o.lbl&&!o.srv})()&&/свободнопадающ/.test(window.uxKW?uxKW('sft'):'');
   if(window.fmClose)fmClose();await w(150);uxP.sft.b.click();await w(300);st.lbl={p:'c',v:JSON.parse(JSON.stringify(T.ex.lbl.v))};sftGo('lbl');await w(200);
   r.gr=[...document.querySelectorAll('#sft .mtgr [data-mtg]')].map(x=>x.dataset.mtg).includes('abn');
   r.ui=/4:24/.test(q('#sfo').textContent)&&!!q('#sfo figure.mtf svg *')&&!!q('#sft .sf4L figure.mtst');
   q('#sft .sf4L [data-mts="n"]').click();await w(50);r.step=/^Шаг 2 \/ 10/.test(q('#sft .sf4L .mtsc').textContent);q('#sft .sf4L [data-mts="r"]').click();await w(50);r.step=r.step&&/^Шаг 1 \/ 10/.test(q('#sft .sf4L .mtsc').textContent);
   q('#sft [data-sf4t="r"]').click();await w(30);q('#sft [data-sf4t="o:1"]').click();await w(30);r.trui=/✅/.test(q('#sft .sf4tr').textContent)&&T.trS().sc===1;
   st.lbl.v.m='to';sftR();await w(150);r.to2=!!q('#sft .sf4L figure.mtst')&&!!q('#sft [data-mtv="pl"]');
   st.lbl.p='t';sftR();await w(80);[...document.querySelectorAll('#sft details.mtth[data-mti]')].forEach(d=>d.open=true);await w(300);r.thl=document.querySelectorAll('#sft .mtlvf figure').length>=6&&document.querySelectorAll('#sft .mtlvf figure.mtst').length>=1;
   st.srv={p:'t',v:{}};sftGo('srv');await w(150);[...document.querySelectorAll('#sft details.mtth[data-mti]')].forEach(d=>d.open=true);await w(300);r.ths=document.querySelectorAll('#sft .mtlvf figure').length>=5&&document.querySelectorAll('#sft .mtlvf figure.mtst').length>=1;
   st.srv.p='c';sftR();await w(80);q('#sft [data-mtex]').click();await w(150);r.srvui=/3\.4 ч/.test(q('#sfo').textContent)&&/6\.3 сут/.test(q('#sfo').textContent)&&!!q('#sfo figure.mtf svg *');
   if(window.fmClose)fmClose();await w(80);['lbl','srv','sft'].forEach(k=>{const v=JSON.parse(sv[k]);if(v)st[k]=v;else delete st[k]});save();sftR();return r});
  ok(Object.entries(sf4).every(([k,v])=>k==='bad'?v==='':v===true),'Безопасность: оставление судна — спуск шлюпки и плота (время, крен, высота сброса, фалинь, уроки по шагам, «Найди ошибку»), выживание в воде и запасы в плоту ('+JSON.stringify(sf4)+')');
  /* 🔥 Безопасность: пожар (sf2-js в #sft, группа fire, SF2TEST). Ручной счёт:
     sca (пример): худший баллон 280 бар, 6,8 л, остаток 10: воздух 6,8 × 270 = 1836 л; 60 л/мин → 30,6 мин; до свистка 6,8 × (280 − 55)/60 = 25,5 мин, после 6,8 × 45/60 = 5,1;
      вход 3 × 60 = 180 л, запас на выход 3 × 60 × 1,5 = 270 л → работа 1836 − 180 − 270 = 1386 л = 23,1 мин 🟢; давление возврата 10 + 270/6,8 = 49,71 бар (< 55, свисток раньше).
      Тяжёлая работа 90 л/мин: работа (1836 − 270 − 405)/90 = 12,9 мин, возврат 10 + 405/6,8 = 69,56 > 55 → 🟡; путь 15 + 15 мин: 1836 − 900 − 1350 < 0 → 🔴; второй баллон 250 < 270 (90 %) → 🟡.
     co2 (пример): ① 0,40 × (3200 − 700)/0,56 = 1785,71 кг; ② 0,35 × 3200/0,56 = 2000 кг → нужно 2000 (35 %), баллонов ≥ 45; есть 48 × 45 = 2160 кг = 108 % 🟢;
      85 % = 1700 кг за 120 с = 14,17 кг/с; газ 2160 × 0,56 = 1209,6 м³ = 37,8 %, концентрация 1 − e^(−0,378) = 31,5 %, O₂ 20,9 × e^(−0,378) = 14,32 %.
      46 баллонов = 2070 кг = 103,5 % 🟡; 44 = 1980 кг 🔴; верх кожуха 200: ① 0,40 × 3000/0,56 = 2142,86 > 2000 → правило 40 %, 2160/2142,86 = 100,8 % 🟡.
     fxt: 28 ситуаций, в каждой ровно один годный огнетушитель из 4 разных (OKM); партия 10, верный ответ +1, лучший счёт сохраняется. */
  const sf2=await p.evaluate(async()=>{const T=SF2TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),K=['sft','sca','fxt','co2'],sv=JSON.stringify(Object.fromEntries(K.map(k=>[k,st[k]||null]))),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),cl=o=>JSON.parse(JSON.stringify(o)),r={};
   const lv=(k,f)=>{const s=cl(T.ex[k]);f(s);st[k]=s;return T.run(k).lv};
   st.sca=cl(T.ex.sca);const a1=T.run('sca'),a=T.last('sca');r.sca=a1.lv==='G'&&near(a.air,1836)&&near(a.T,30.6)&&near(a.tW,25.5)&&near(a.tA,5.1)&&near(a.Ai,180)&&near(a.Ax,270)&&near(a.tw,23.1)&&near(a.pt,49.706,0.001)&&a.Pm===280&&/<svg/.test(a1.fig)&&/23\.1/.test(a1.h);
   r.scaLv=[lv('sca',s=>s.v.ld='h'),lv('sca',s=>{s.v.ti='15';s.v.to='15'}),lv('sca',s=>s.v.p2='250'),lv('sca',s=>s.v.p1='50')].join('')==='YRYR'&&near(T.sca({v:Object.assign(cl(T.ex.sca.v),{ld:'h'})}).pt,69.559,0.001)&&near(T.sca({v:Object.assign(cl(T.ex.sca.v),{p2:''})}).T,32.867,0.001);
   st.co2=cl(T.ex.co2);const c1=T.run('co2'),c=T.last('co2');r.co2=c1.lv==='G'&&near(c.ma,1785.714)&&near(c.need,2000)&&c.rule===35&&c.nreq===45&&c.have===2160&&near(c.r,1.08)&&near(c.m85,1700)&&near(c.rate,14.167,0.001)&&near(c.conc,0.31479,1e-4)&&near(c.o2,14.316,0.01)&&/<svg/.test(c1.fig);
   r.co2Lv=[lv('co2',s=>s.v.nb='46'),lv('co2',s=>s.v.nb='44'),lv('co2',s=>s.v.vc='200')].join('')==='YRY'&&T.co2({v:Object.assign(cl(T.ex.co2.v),{vc:'200'})}).rule===40&&!!T.co2({v:{vg:'100',vc:'100'}}).err&&!!T.co2({v:{}}).miss;
   /* тренажёр: данные — ровно один верный; партия из 10 */
   r.data=T.SQ.length>=25&&T.chk().length===0&&T.SQ.every(x=>T.ans(x)&&x[4].includes(T.ans(x)));
   r.eff=T.eff('w','F')==='flare'&&T.eff('w','E')==='shock'&&T.eff('c','A')==='back'&&T.eff('k','F')==='ok'&&T.eff('','A')==='wait';
   st.fxt={p:'c',v:{m:'q'}};T.run('fxt');const g=st.fxt.g;r.game=g.o.length===10&&new Set(g.o).size===10&&g.i===0;
   for(let i=0;i<10;i++){const x=T.SQ[g.o[g.i]],ans=i<7?T.ans(x):x[4].split('').find(o=>o!==T.ans(x));T.btn('a',ans,st.fxt);if(i===0)r.twice=T.btn('a',ans,st.fxt)===0&&g.s===1;T.btn('nx',1,st.fxt)}
   const fe=T.run('fxt');r.end=g.i===10&&g.s===7&&st.fxt.b.s===7&&st.fxt.b.n===10&&fe.lv==='Y'&&/7 \/ 10/.test(fe.h);T.btn('nw',1,st.fxt);r.nw=st.fxt.g.i===0&&st.fxt.g.s===0&&st.fxt.b.s===7;
   /* регистрация */
   r.reg=['sca','fxt','co2'].every(k=>SFX[k]&&SFX[k].grp==='fire'&&fmPro.has(k)&&fmPro.pkg(k)==='tools'&&DUTTL[k]&&DUTTL[k][2]==='sft'&&DUTTL[k][3]===k)&&DUTDTL.o3[1][1].join()==='sca,fxt,co2'
    &&(()=>{const o={sca:[],fxt:'x',co2:1};fmHeal(o);return!o.sca&&!o.fxt&&!o.co2})()&&/дыхательный/.test(window.uxKW?uxKW('sft'):'')&&DULTEST.how('o3.w.s0_4')==='t:sca'&&DULTEST.how('o3.m.s1_3')==='t:fxt'&&DULTEST.how('o3.w.s0_3')==='t:co2';
   /* интерфейс: группа «Пожар», пример → цвет и живая схема, кнопки ответа, теория 6 тем / 5 вопросов, ≥ 3 живых схем, урок по шагам */
   K.slice(1).forEach(k=>delete st[k]);st.sft={};if(window.uxP&&uxP.sft)uxP.sft.b.click();await w(300);sftGo('fire');r.grp=st.sft.g==='fire'&&[...document.querySelectorAll('#sft [data-mtt]')].map(b=>b.dataset.mtt).join()==='sca,fxt,co2';
   const ui={};for(const k of ['sca','fxt','co2']){sftGo(k);const nh=document.querySelectorAll('#sft .mth').length;q('#sft [data-mtex]').click();await w(60);
    const o=q('#sft #sfo'),fg=o&&o.querySelector('figure.mtf'),gg=fg&&fg.querySelector('svg > g');fg&&fg.scrollIntoView();await w(80);const h0=gg&&gg.innerHTML;await w(500);
    ui[k]=nh>=(k==='fxt'?1:5)&&!!o.querySelector('.mto.mto'+(k==='fxt'?'G':'G'))&&!!gg&&gg.innerHTML!==h0&&!/NaN|undefined/.test(q('#sft').textContent)}
   sftGo('fxt');const ms=q('#sft [data-mtv=m]');ms.value='q';ms.dispatchEvent(new Event('change',{bubbles:true}));await w(80);const ob=[...document.querySelectorAll('#sft .s2o button')];
   ui.btn=ob.length===4&&ob.every(b=>b.offsetHeight>=40);if(ob[0]){ob[0].click();await w(80);ui.ans=document.querySelectorAll('#sft .s2o button.ok').length===1&&!!q('#sft [data-mtb="nx:1"]')&&!!q('#sft .mto.mtoG,#sft .mto.mtoR')&&st.fxt.g.n===1}
   r.ui=Object.values(ui).every(Boolean)||JSON.stringify(ui);
   const th={};for(const k of ['sca','fxt','co2']){sftGo(k);q('#sft [data-mtp=t]').click();await w(100);const t=T.th(k),ds=[...document.querySelectorAll('#sft details.mtth[data-mti]')];ds.forEach(x=>x.open=true);await w(400);
    const fs=document.querySelectorAll('#sft .mtlvf figure.mtf').length,sp=q('#sft figure.mtst'),nx=sp&&sp.querySelector('[data-mts=n]');if(nx){nx.scrollIntoView();nx.click()}await w(80);
    const bt=sp&&[...sp.querySelectorAll('[data-mts]')].every(b=>b.offsetHeight>=40);th[k]=t.t===6&&t.q===5&&t.w&&ds.length===6&&fs>=4&&!!sp&&/(Шаг|Step|Крок) 2 \//.test(sp.textContent)&&bt&&!/NaN|undefined/.test(q('#sft').textContent);
    q('#sft [data-mtp=c]').click();await w(50)}
   r.th=Object.values(th).every(Boolean)||JSON.stringify(th);r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   if(window.fmClose)try{fmClose()}catch(e){}const sb=JSON.parse(sv);K.forEach(k=>{if(sb[k])st[k]=sb[k];else delete st[k]});save();sftR();return r});
  ok(Object.values(sf2).every(v=>v===true),'Безопасность: пожар — дыхательный аппарат, чем тушить (28 ситуаций, один верный), CO₂ в машинном; числа сходятся с ручным счётом, 🟢🟡🔴, живые схемы, теория с уроком по шагам ('+JSON.stringify(sf2)+')');
  /* 🗺️ Прокладка и погода (#pln, pln-js на общей обвязке MTK.section). Ручной счёт:
     wov: 12 уз, Δ 60°, R 0.5 мили, 30 с, XTL 1.5 кбт: ROT = 0.955·12/0.5 = 22.92 °/мин; R·tg30° = 0.5·0.57735 = 0.28868; V·t = 12·30/3600 = 0.1 → WO за 0.38868 мили;
      дуга 0.5·π/3 = 0.5236; Δ/ROT = 2.618 мин; запас τ = 0.15/(12·0.86603)·3600 = 51.96 с → 🟡. ROT 15 °/мин на 10 уз → R = 0.955·10/15 = 0.63667 🟢; Δ 120° → 🟡; 5 кбт, XTL 0.5 кбт → τ 17.3 с 🔴.
     lrg: h 15 м, H 25 м, 22M: 2.08·√15 = 8.0558; 2.08·√25 = 10.4; D = 18.4558 < 22 → откроется из-за горизонта 🟢; высота глаза для 22 миль (22/2.08 − 5)² = 31.10 м.
      Видимость 5 миль (Аллар: d²·T^−d = 22²·T10^−22, T = 0.05^(1/V)) → ≈ 12.81 мили 🟢; 2 мили → ≈ 6.11 🟡; h 1 м, H 0, без дальности → 2.08 мили 🔴.
     pix: К 045°, П 090°, D 3: x = 3·sin45° = 2.1213 справа, вперёд 2.1213; сейчас П 095°, D 2.5: 2.5·sin50° = 1.9151 → e = +0.2062 (правее, подвернуть влево), XTL 3 кбт → > 0.15 🟡; шкала 6 миль.
      К 000°, траверз 1.5 справа, сейчас П 030° D 3.6: 3.6·sin30° = 1.8 → e = −0.3 > 0.2 (без XTL) 🔴.
     ntm (сегодня 30.11.2026, пример от сегодняшней даты): исправлено 🟢; T со сроком 5 дн. назад 🟡; не исправлено 10 дн. 🔴; P не исправлено 3 дн. 🟡; ENC загружено 🟢 →
      не исправлено 2, больше недели 1, T&P просрочено 1; карты 2830 2/0 🟡, 2831 2/1 🔴, 1234 2/2 🔴, GB50283A 1/0 🟢. ISO-неделя 30.11.2026 — 49, 01.01.2027 — 53/2026.
     tcy: N, ветер 090° по часовой, 4 гПа за 3 ч, r34 120: центр 090 + 112…135 = 202°–225°, опасный полукруг 🔴, курс 090 − 45…090 − 10 = 045°–080°; 1-2-3: 220/320/420.
      S, ветер 090° против часовой: опасный, центр 315°–338°, курс 100°–135°; N back, 2 гПа → судоходный 🟡, курс 090 − 135 = 315°; N не меняется + 6 гПа → на пути 🔴, курс 090 − 160 = 290°; не меняется, 0 гПа → 🟢. */
  const pln=await p.evaluate(async()=>{const T=PLNTEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),K=['pln','wov','lrg','pix','ntm','tcy'],sv=JSON.stringify(Object.fromEntries(K.concat('ux').map(k=>[k,st[k]||null]))),
    q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),cp=x=>JSON.parse(JSON.stringify(x)),r={},run=(k,v,rr)=>{st[k]={v:cp(v),qa:{}};if(rr)st[k].r=cp(rr);return PLX[k].run()};let x,a;
   T.now('2026-11-30');
   x=run('wov',T.ex.wov.v);a=T.last('wov');r.wov=near(a.ROT,22.92)&&near(a.a,0.28868,0.0001)&&near(a.dd,0.1,1e-9)&&near(a.d,0.38868,0.0001)&&near(a.arc,0.5236,0.0001)&&near(a.tt,2.618,0.001)&&near(a.tau,51.96)&&x.lv==='Y'&&/<figure/.test(x.fig);
   x=run('wov',{v:'10',dc:'60',rm:'o',rot:'15',dl:'0'});r.wov2=near(T.last('wov').R,0.63667,0.0001)&&x.lv==='G';
   x=run('wov',{v:'12',dc:'120',r:'0.5',dl:'0'});r.wov3=x.lv==='Y';x=run('wov',{v:'12',dc:'60',r:'5',ru:'kb',dl:'30',xl:'0.5'});r.wov4=x.lv==='R'&&near(T.last('wov').R,0.5,1e-9)&&near(T.last('wov').tau,17.32);
   x=run('lrg',T.ex.lrg.v);a=T.last('lrg');r.lrg=near(a.De,8.0558,0.0001)&&near(a.Dl,10.4,1e-9)&&near(a.Dg,18.4558,0.0001)&&a.geo&&near(a.need,31.10)&&x.lv==='G';
   x=run('lrg',{he:'15',hl:'25',nr:'22',mv:'5'});r.lrg2=near(T.last('lrg').vis,12.81)&&!T.last('lrg').geo&&x.lv==='G'&&near(T.lum(22,10),22,1e-6);
   x=run('lrg',{he:'15',hl:'25',nr:'22',mv:'2'});r.lrg3=near(T.last('lrg').vis,6.11)&&x.lv==='Y';x=run('lrg',{he:'1',hl:'0'});r.lrg4=near(T.last('lrg').vis,2.08,1e-9)&&x.lv==='R';
   x=run('pix',T.ex.pix.v);a=T.last('pix');r.pix=near(a.x,2.1213,0.0001)&&near(a.a,2.1213,0.0001)&&near(a.xn,1.9151,0.0001)&&near(a.e,0.2062,0.0001)&&a.sc===6&&x.lv==='Y';
   x=run('pix',{c:'0',m:'a',x:'1.5',sd:'s',rb:'30',rd:'3.6'});r.pix2=near(T.last('pix').e,-0.3,0.0001)&&x.lv==='R';
   x=run('ntm',{},T.ex.ntm.r);a=T.last('ntm');r.ntm=a.n===5&&a.nd===2&&a.od===1&&a.xp===1&&a.rows.join('')==='GYRYG'&&a.charts.map(c=>c.k+':'+c.n+'/'+c.nd+c.c).join(',')==='2830:2/0Y,2831:2/1R,1234:2/2R,GB50283A:1/0G'&&x.lv==='R';
   x=run('ntm',{},[{no:'1',ch:'A1',rc:'25.11.2026',dn:'0'}]);r.ntm2=x.lv==='Y'&&isNaN(T.pdt('2026-02-30'))&&T.isow(T.pdt('2026-11-30'))==='49/2026'&&T.isow(T.pdt('2027-01-01'))==='53/2026';
   x=run('tcy',T.ex.tcy.v);a=T.last('tcy');r.tcy=a.B1===202&&a.B2===225&&a.sem==='d'&&a.c1===45&&a.c2===80&&x.lv==='R'&&/420/.test(x.h);
   x=run('tcy',{hs:'s',wd:'90',wc:'b'});a=T.last('tcy');r.tcy2=a.sem==='d'&&a.B1===338&&a.B2===315&&a.c1===135&&a.c2===100&&x.lv==='R';
   x=run('tcy',{hs:'n',wd:'90',wc:'b',dp:'2'});r.tcy3=T.last('tcy').sem==='n'&&T.last('tcy').crs===315&&x.lv==='Y';
   x=run('tcy',{hs:'n',wd:'90',wc:'s',dp:'6'});r.tcy4=T.last('tcy').sem==='p'&&T.last('tcy').crs===290&&x.lv==='R';
   x=run('tcy',{hs:'n',wd:'90',wc:'s',dp:'0'});r.tcy5=T.last('tcy').sem==='u'&&x.lv==='G';r.veer=T.wfrom(240,110,160,200,'n')<T.wfrom(240,110,160,20,'n');
   r.room=q('#pln').dataset.t==='r-brg';r.vis=['na','me','el','rt','ot'].every(rl=>{st.ux=Object.assign({},st.ux||{},{r:rl,all:0});return uxShow('pln')});st.ux=JSON.parse(sv).ux||{};if(window.uxApply)uxApply();
   K.forEach(k=>delete st[k]);st.pln={};if(window.uxP&&uxP.pln&&q('#pln').parentNode===q('#mn'))uxP.pln.b.click();await w(300);plnR();r.gr=[...document.querySelectorAll('#pln .mtgr [data-mtg]')].map(b=>b.dataset.mtg).join(',');
   plnGo('pix');r.go=st.pln.t==='pix'&&st.pln.g==='rte'&&!!q('#pln [data-mtt=pix].cur');q('#pln [data-mtex]').click();await w(50);
   r.ui1=!!q('#pln .mto.mtoY')&&q('#pln #plo').querySelectorAll('figure.mtf').length===1&&document.querySelectorAll('#pln .mth').length>=7;
   const pf=q('#pln #plo [data-px]');pf.scrollIntoView();await w(80);const p0=pf.innerHTML;await w(450);r.anim=pf.innerHTML!==p0;
   await w(500);r.note=/ECDIS/.test(q('#pln .mtnote').textContent);
   q('#pln [data-mtp=t]').click();r.th1=document.querySelectorAll('#pln details.mtth').length===7;const d2=q('#pln details[data-mti="2"]');d2.open=true;d2.scrollIntoView();await w(150);
   const st0=d2.querySelector('.plst').textContent,nb=d2.querySelector('[data-pss="n"]'),bb=d2.querySelector('[data-pss="b"]'),g0=d2.querySelector('[data-pls]').innerHTML;await w(400);const ga=d2.querySelector('[data-pls]').innerHTML!==g0;
   nb.click();const st1=d2.querySelector('.plst').textContent;bb.click();const st2=d2.querySelector('.plst').textContent;nb.click();nb.click();d2.querySelector('[data-pss="r"]').click();const st3=d2.querySelector('.plst').textContent;
   r.lesson=/1 \/ 5/.test(st0)&&/2 \/ 5/.test(st1)&&/1 \/ 5/.test(st2)&&/1 \/ 5/.test(st3)&&bb.disabled&&ga&&[...d2.querySelectorAll('[data-pss]')].every(b=>b.getBoundingClientRect().height>=40);
   const d3=q('#pln details[data-mti="3"]');d3.open=true;await w(100);r.live2=d3.querySelectorAll('figure.mtf').length===1&&d3.querySelectorAll('[data-pcu]').length===3;
   q('#pln [data-mtq="0:0"]').click();r.qa=st.pix.qa[0]===0&&/1 \//.test(q('#pln #plqn').textContent);
   plnGo('ntm');q('#pln [data-mtp=c]').click();q('#pln [data-mtex]').click();await w(50);r.ntmui=document.querySelectorAll('#pln .mtrow').length===5&&!!q('#pln .mto.mtoR');
   q('#pln [data-mtadd]').click();const ad=st.ntm.r.length===6;q('#pln [data-mtdel="5"]').click();r.rows=ad&&st.ntm.r.length===5;
   r.th=['wov','lrg','pix','ntm','tcy'].every(k=>{const t=PLX[k].th();return t.t>=5&&t.q===5&&t.w});r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   const kw=window.uxKW?uxKW('pln'):'';r.srch=/циклон/.test(kw)&&/корректур/.test(kw)&&/wheel/i.test(kw);
   const D=window.DUTDTL||{},fl=g=>(g||[]).reduce((a,x)=>a.concat(x[1]),[]);r.dut=!!window.DUTTL&&['wov','lrg','pix','ntm','tcy'].every(k=>DUTTL[k]&&DUTTL[k][2]==='pln'&&fl(D.o2).indexOf(k)>=0)&&fl(D.o3).indexOf('lrg')>=0&&fl(D.o3).indexOf('wov')>=0;
   r.free=K.every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools');r.etl=!Object.keys(PLX).some(k=>window.ETX&&ETX[k]||window.MTX&&MTX[k]);
   T.now(null);if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sv);K.forEach(k=>{if(o[k])st[k]=o[k];else delete st[k]});save();plnR();return r});
  ok(Object.entries(pln).every(([k,v])=>k==='gr'?v==='rte,chr,wx,wch':v===true),'Прокладка и погода: точка поворота, дальность огня, параллельный индекс, корректура карт, тропический циклон — ручной счёт, цвета, пример, теория, уроки по шагам, живые схемы ('+JSON.stringify(pln)+')');
  /* 🗺️ Палуба: новые штурманские инструменты (pl2-js в #pln, PL2TEST). Ручной счёт:
     avd: свой 000° 12 уз; цель 045° 8 → 045° 7 миль за 6 мин: Vотн = 1 миля / 0.1 ч = 10 уз к центру = (−7.071, −7.071); Vц = Vотн + (0, 12) = (−7.071, 4.929) → 304.9°, 8.62 уз;
      CPA 0, TCPA 7/10·60 = 42 мин. Манёвр через 6 мин: Pм = 6 миль на 045° = (4.2426, 4.2426). Вправо 30°: V′ = (6, 10.392), Vотн′ = (−13.071, −5.463), |Vотн′| = 14.167;
      t = (4.2426·13.071 + 4.2426·5.463)/14.167² = 0.3918 ч = 23.5 мин → TCPA′ 29.5 мин; CPA′ = 4.2426·(13.071 − 5.463)/14.167 = 2.278 ≥ 2. 25° → 1.944 < 2, 26° → 2.012: наименьший 26°, по пр. 8 — 30° 🟢.
      Ход: 6 уз (вдвое): Vотн′ = (−7.071, −1.071), t = (30 + 4.544)/51.147 = 0.6754 ч → TCPA′ 46.5 мин, CPA′ = 4.2426·6/7.152 = 3.559. Влево — цель впереди траверза 🟡; манёвр через 40 мин (Pм 0.33 мили) 🔴; П2 050° — CPA 4.09 🟢 без манёвра.
     tzn: 65° E → 65/15 = 4.33 → пояс +4; часы UTC+3, 20:00 → UTC 17:00, порт UTC+4 21:00; перевод +1 ч на 3 вахты = +20 мин 🟡. 70° W, часы −2, 01:00 → UTC 03:00, пояс −5: −3 ч на 2 вахты = −90 мин 🔴. 30° E и UTC+2 🟢. Через 180° на восток — дата −1 🟡.
     rdr: антенна 25 м: 2.23·5 = 11.15; цель 5 м: 2.23·2.236 = 4.986 → 16.14 мили; ориентир IMO > 500 GT — 8 → ожидаемо 8; мачта 1.2 м в 8 м: 2·atan(0.075) = 8.58° прямо по носу 🔴.
      16 м, гроулер 1 м: 8.92 + 2.23 = 11.15, ориентир 2 → 🔴. 16 м, > 5000 GT 10 м: ориентир 11; мачта 1 м в 10 м за кормой: 2·atan(0.05) = 5.72° 🟡.
     ecd: T 9.5, 10 уз, Cb 0.8, открытая вода: squat 0.8·100/100 = 0.80; UKC 10 % = 0.95 → safety depth 11.25 → изобата 15; shallow 9.5, deep 19 🟢; в ECDIS стоит 10 < 11.25 🔴; канал (0.8·100/50 = 1.6) и прилив 1.5: 9.5 + 1.6 + 0.95 − 1.5 = 10.55 🟡.
     wsl (Kwon): 13 уз, L 180, Cb 0.80, Δ 40000, BN 7, встречная: Fn = 6.687/√1765.8 = 0.1591; Cu = 2.6 − 13.1·0.1591 − 15.1·0.0253 = 0.1329; ∇ = 39024, ∇^(2/3) = 1151;
      CForm = 3.5 + 7^6.5/(2.7·1151) = 3.5 + 100.2 = 103.70; ΔV = 13.78 % → 11.21 уз; 600 миль: 2769.2 → 3211.9 мин, задержка 442.6 мин, +9.22 т (30 т/сут) 🟡. BN 5 попутная 170°: 2Cβ = 0.4 − 0.03·9 = 0.13 → 0.12 % 🟢; BN 8: 32.25 % 🔴.
     mml: миля, 5:00 / 5:30 / 5:06 → 12.000, 10.909, 11.765 уз; лаг 0.983/1.082/1.003 → 11.796, 11.804, 11.800; Vист = (12 + 2·10.909 + 11.765)/4 = 11.396, Vлаг = 11.801; поправка −3.43 % 🟡; течение (12 − 21.818 + 11.765)/4 = 0.487 уз.
     eta: 12 уз; участок 2: путь 045°, течение 180° 2 уз: поперёк 2·sin135° = 1.414, вдоль 2·cos135° = −1.414; α = asin(−1.414/12) = −6.77° → CTS 038.2°, SOG 12·cos6.77° − 1.414 = 10.502;
      участок 3: путь 000°, течение 270° 3.5 уз: α = asin(3.5/12) = 16.96° > 15 🟡, SOG 11.478; всего 40/13.5 + 30/10.502 + 25/11.478 + 20/10.5 = 594.1 мин → ETA 17:54 от 08:00; течение 12 уз поперёк при 10 уз — не пройти 🔴. */
  const pl2=await p.evaluate(async()=>{const T=PL2TEST,near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),K=['pln'].concat(T.keys),sv=JSON.stringify(Object.fromEntries(K.map(k=>[k,st[k]||null]))),
    q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),cp=x=>JSON.parse(JSON.stringify(x)),r={},run=(k,v,rr)=>{st[k]={v:cp(v),qa:{}};if(rr)st[k].r=cp(rr);return PLX[k].run()},E=T.ex;let x,a;
   x=run('avd',E.avd.v);a=T.last('avd');r.avd=near(a.tc,304.88)&&near(a.ts,8.62)&&near(a.cpa,0,1e-6)&&near(a.tcpa,42)&&a.min===26&&a.rec===30&&near(a.cpa2,2.278,0.001)&&near(a.tcpa2,29.51)&&a.nc===30&&x.lv==='G'&&/<figure/.test(x.fig);
   x=run('avd',Object.assign({},E.avd.v,{m:'s'}));a=T.last('avd');r.avd2=a.nv===6&&near(a.cpa2,3.559,0.001)&&near(a.tcpa2,46.52)&&x.lv==='G';
   r.avd3=run('avd',Object.assign({},E.avd.v,{sd:'p'})).lv==='Y'&&T.last('avd').nc===330;r.avd4=run('avd',Object.assign({},E.avd.v,{tm:'40'})).lv==='R'&&T.last('avd').late;
   x=run('avd',Object.assign({},E.avd.v,{b2:'50'}));r.avd5=x.lv==='G'&&!T.last('avd').need&&near(T.last('avd').cpa,4.087);
   x=run('tzn',E.tzn.v);a=T.last('tzn');r.tzn=a.Z===4&&a.dZ===1&&a.per===20&&a.utc===1020&&a.port===1260&&x.lv==='Y'&&/17:00/.test(x.h)&&/21:00/.test(x.h);
   x=run('tzn',{lo:'70',ew:'w',sh:'-2',tt:'01:00',w:'2'});a=T.last('tzn');r.tzn2=a.Z===-5&&a.per===-90&&a.utc===180&&x.lv==='R';
   r.tzn3=run('tzn',{lo:'30',ew:'e',sh:'2',tt:'12:00'}).lv==='G'&&run('tzn',{lo:'179',ew:'e',sh:'12',dl:'e'}).lv==='Y'&&T.last('tzn').dd===-1&&T.zone(180)===12&&T.zone(-172)===-11;
   x=run('rdr',E.rdr.v);a=T.last('rdr');r.rdr=near(a.Da,11.15,1e-9)&&near(a.Dt,4.986,0.001)&&near(a.Dr,16.136,0.001)&&a.ex===8&&near(a.sec,8.578,0.001)&&x.lv==='R';
   x=run('rdr',{ha:'16',ty:'ic'});r.rdr2=near(T.last('rdr').Dr,11.15,1e-9)&&T.last('rdr').ex===2&&x.lv==='R';x=run('rdr',{ha:'16',ty:'s1',ow:'1',od:'10',ob:'180'});r.rdr3=near(T.last('rdr').sec,5.725,0.001)&&T.last('rdr').ex===11&&x.lv==='Y';
   x=run('ecd',E.ecd.v);a=T.last('ecd');r.ecd=near(a.sq,0.8,1e-9)&&near(a.uk,0.95,1e-9)&&near(a.sd,11.25,1e-9)&&a.sc===15&&a.sh===9.5&&a.dp===19&&x.lv==='G';
   r.ecd2=run('ecd',Object.assign({},E.ecd.v,{sc:'10'})).lv==='R';x=run('ecd',Object.assign({},E.ecd.v,{ch:'c',ut:'1',tt:'1.5'}));r.ecd3=near(T.last('ecd').sq,1.6,1e-9)&&near(T.last('ecd').sd,10.55,1e-9)&&x.lv==='Y';
   x=run('wsl',E.wsl.v);a=T.last('wsl');r.wsl=near(a.Fn,0.1591,0.0001)&&near(a.cu,0.1329,0.0001)&&near(a.cf,103.70)&&near(a.dv,13.78)&&near(a.v2,11.21)&&near(a.dl,442.6,0.1)&&near(a.fuel,9.22)&&x.lv==='Y';
   x=run('wsl',Object.assign({},E.wsl.v,{bn:'5',hd:'170'}));r.wsl2=near(T.last('wsl').cbt,0.065,1e-9)&&x.lv==='G';x=run('wsl',Object.assign({},E.wsl.v,{bn:'8'}));r.wsl3=near(T.last('wsl').dv,32.25)&&x.lv==='R';
   x=run('mml',E.mml.v,E.mml.r);a=T.last('mml');r.mml=a.n===3&&near(a.vt,11.396,0.001)&&near(a.vl,11.801,0.001)&&near(a.corr,-3.43)&&near(a.cur,0.487,0.001)&&x.lv==='Y';
   r.mml2=run('mml',{dm:'1'},[{mn:'5',sc:'0',ld:'1'},{mn:'5',sc:'0',ld:'1'}]).lv==='G'&&T.last('mml').corr===0;
   x=run('eta',E.eta.v,E.eta.r);a=T.last('eta');r.eta=near(a.legs[1].cts,38.23)&&near(a.legs[1].sog,10.502,0.001)&&near(a.legs[2].al,16.96)&&a.legs[2].lv==='Y'&&near(a.tot,594.14)&&/17:54/.test(x.h)&&x.lv==='Y';
   r.eta2=run('eta',{t0:'08:00',vd:'10'},[{d:'10',tr:'0',cd:'90',cs:'12'}]).lv==='R';
   T.keys.forEach(k=>delete st[k]);st.pln={t:'avd'};if(window.uxP&&uxP.pln&&q('#pln').parentNode===q('#mn'))uxP.pln.b.click();await w(300);plnR();
   r.gr=[...document.querySelectorAll('#pln .mtgr [data-mtg]')].map(b=>b.dataset.mtg).join(',');r.tb=[...document.querySelectorAll('#pln [data-mtt]')].map(b=>b.dataset.mtt).join(',');
   q('#pln [data-mtex]').click();await w(60);r.ui=!!q('#pln .mto.mtoG')&&q('#pln #plo').querySelectorAll('figure.mtf').length===1&&document.querySelectorAll('#pln .mth').length>=12;
   const af=q('#pln #plo [data-av]');af.scrollIntoView();await w(80);const a0=af.innerHTML;await w(450);r.anim=af.innerHTML!==a0;
   q('#pln [data-mtp=t]').click();r.th1=document.querySelectorAll('#pln details.mtth').length===7;const d2=q('#pln details[data-mti="2"]');d2.open=true;d2.scrollIntoView();await w(150);
   const sc=()=>d2.querySelector('.mtsc').textContent,s0=sc();d2.querySelector('[data-mts=n]').click();const s1=sc();d2.querySelector('[data-mts=p]').click();const s2=sc();
   r.lesson=/1 \/ 6/.test(s0)&&/2 \/ 6/.test(s1)&&/1 \/ 6/.test(s2)&&[...d2.querySelectorAll('[data-mts]')].every(b=>b.getBoundingClientRect().height>=40);
   const d3=q('#pln details[data-mti="3"]');d3.open=true;d3.scrollIntoView();await w(150);const g3=d3.querySelector('[data-a2]'),h3=g3.innerHTML;await w(400);r.live2=g3.innerHTML!==h3;
   q('#pln [data-mtq="0:0"]').click();r.qa=st.avd.qa[0]===0;
   r.th=T.keys.every(k=>{const t=PLX[k].th();return t.t===6&&t.q===5&&t.w});r.grp=T.keys.map(k=>PLX[k].grp).join(',')==='wch,wch,wch,chr,wx,rte,rte';
   plnGo('mml');q('#pln [data-mtp=c]').click();q('#pln [data-mtex]').click();await w(50);r.rows=document.querySelectorAll('#pln .mtrow').length===3&&!!q('#pln .mto.mtoY');r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   const kw=window.uxKW?uxKW('pln'):'';r.srch=/расхождени/.test(kw)&&/мерн/.test(kw)&&/safety contour/.test(kw);
   const D=window.DUTDTL||{},fl=g=>(g||[]).reduce((a,x)=>a.concat(x[1]),[]);r.dut=!!window.DUTTL&&T.keys.every(k=>DUTTL[k]&&DUTTL[k][2]==='pln'&&DUTTL[k][3]===k)&&['avd','tzn','rdr'].every(k=>fl(D.o3).indexOf(k)>=0)&&['ecd','wsl','mml','eta'].every(k=>fl(D.o2).indexOf(k)>=0);
   r.how=!!window.DULTEST&&DULTEST.how('o2.d.1')==='t:tzn'&&DULTEST.how('o2.dep.3')==='t:eta';
   r.free=T.keys.every(k=>fmPro.has(k)&&fmPro.pkg(k)==='tools');r.shape=['avd','tzn','rdr','ecd','wsl','mml','eta'].every(k=>{st[k]=[];fmHeal(st);const ok=!(k in st);return ok});
   if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sv);K.forEach(k=>{if(o[k])st[k]=o[k];else delete st[k]});save();plnR();return r});
  ok(Object.entries(pl2).every(([k,v])=>k==='gr'?v==='rte,chr,wx,wch':k==='tb'?v==='avd,tzn,rdr':v===true),'Палуба: новые штурманские инструменты — манёвр расхождения, время и пояса, дальность радара, глубина ЭКНИС, потеря скорости, поправка лага, ETA с течением: ручной счёт, цвета, пример, теория, урок по шагам, живые схемы, «Моя должность» ('+JSON.stringify(pl2)+')');
  /* 🎓 Тренажёры вахтенного помощника (#otr, otr-js): данные (у каждого вопроса ровно один верный ответ, каждая ошибка журнала есть в записи), реестр OTX,
     «читать» → «ответь» (верный ответ даёт +1), «Найди ошибку» (нажатие на неверную часть), лучший счёт st.otr.b, «Моя должность» (o3: группа «🎓 Тренажёры вахты» второй), плитка спрятана. */
  const otr=await p.evaluate(async()=>{const T=OTRTEST,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),sv=JSON.stringify(st.otr||null),r={};
   r.data=T.check().length===0&&T.D.length>=10&&T.D.length<=14&&T.QS().length>=12&&T.ERR.length>=15&&T.SMP.length>=8&&T.MK.length===8;
   r.keys=T.keys().slice(0,2).join()==='vhf,lgb'&&['vhf','lgb'].every(k=>OTX[k]&&OTX[k].n.length===3&&OTX[k].s.length===3&&typeof OTX[k].r==='function'&&OTX[k].k===k);
   r.reg=['otr','vhf','lgb','rpp'].every(k=>fmPro.pkg(k)==='tools')&&!!uxP.otr&&uxP.otr.b.hasAttribute('data-uxj')&&q('#otr').dataset.t==='r-brg'&&DUTTEST.hide.includes('otr');
   const D=window.DUTDTL||{};r.dut=DUTDTL.o3[0][1].join().startsWith('sfe,sfd,sfr,sfm')&&D.o3.some(g=>g[1].join()==='vhf,rpp,lgb')&&DUTTL.vhf[2]==='otr'&&DUTTL.lgb[3]==='lgb'&&DUTTEST.mine('o3').includes('vhf')&&(!!window.OTX.rpp===DUTTEST.mine('o3').includes('rpp'));
   st.otr={t:'vhf',b:{}};uxP.otr.b.click();await w(300);r.inbox=q('#otr').parentNode===q('#fmc');r.btn=[...document.querySelectorAll('#otr [data-otk]')].map(b=>b.dataset.otk).slice(0,2).join()==='vhf,lgb';
   q('#otr [data-ovd="2"]').click();await w(30);const n0=document.querySelectorAll('#otr .otrl').length;q('#otr [data-ov=n]').click();await w(30);const n1=document.querySelectorAll('#otr .otrl').length;
   r.read=n0===1&&n1===2&&/Ocean Pearl/.test(q('#otr').textContent)&&!!q('#otr .otrl .tr');
   q('#otr [data-ov=a]').click();await w(30);const V=T.v();r.ask=document.querySelectorAll('#otr [data-ova]').length===3;q('#otr [data-ova="'+V.ok+'"]').click();await w(30);r.ok=V.sc===1&&V.n===1&&!!q('#otr .otrw.ok');
   q('#otr [data-ov=q]').click();await w(30);const bad=[0,1,2].find(i=>i!==T.v().ok);q('#otr [data-ova="'+bad+'"]').click();await w(30);r.no=T.v().sc===1&&T.v().n===2&&!!q('#otr .otrw.no')&&!!q('#otr .otrq .ok');
   q('#otr [data-ov=z]').click();await w(30);r.reset=T.v().n===0&&T.v().qi===0;
   otrGo('lgb');await w(30);r.go=st.otr.t==='lgb'&&!!q('#otr [data-otk=lgb].cur');q('#otr [data-og=s]').click();await w(30);r.smp=document.querySelectorAll('#otr .otrcd').length===T.SMP.length;
   q('#otr [data-og=f]').click();await w(30);const G=T.g();for(let i=0;i<G.o.length;i++){const x=T.ERR[G.o[G.i]];q('#otr [data-olp="'+(i===0?(x.b+1)%x.p.length:x.b)+'"]').click();await w(5);q('#otr [data-og=n]').click();await w(5)}
   const N=G.o.length;r.fe=G.sc===N-1&&!!st.otr.b.lgb&&st.otr.b.lgb.s===N-1&&st.otr.b.lgb.n===N&&!!q('#otr .otrst');otrR();await w(30);r.best=/🏆/.test(q('#otr [data-otk=lgb]').textContent||'');
   r.big=[...document.querySelectorAll('#otr button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40);r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   const kw=window.uxKW?uxKW('otr'):'';r.srch=/SMCP/.test(kw)&&/журнал/.test(kw);
   r.shape=(()=>{const o=st.otr;st.otr=[];fmHeal(st);const ok=!('otr' in st);st.otr=o;return ok})();
   if(window.fmClose)try{fmClose()}catch(e){}if(sv==='null')delete st.otr;else st.otr=JSON.parse(sv);save();return r});
  ok(Object.values(otr).every(v=>v===true),'Тренажёры вахтенного помощника: УКВ (SMCP) и судовой журнал — данные, «читать»/«ответь», «Найди ошибку», лучший счёт, «Моя должность» ('+JSON.stringify(otr)+')');
  /* 🎯 Тренажёр радиолокационной прокладки (rpp-js, OTX.rpp, RPPTEST). Ручной счёт:
     A: свой 000° 12 уз; цель 045° 8.0 → 045° 7.0 за 6 мин: Vотн = 1 миля / 0.1 ч = 10 уз к центру = (−7.071, −7.071); Vц = (−7.071, 4.929) → 304.9°, 8.62 уз; CPA 0, TCPA 7/10·60 = 42 мин;
      цель справа (П 045°), курсы не встречные (ΔК 55°) — пр. 15, уступаю я. Вправо 30° сразу: V′ = (6, 10.392), Vотн′ = (−13.071, −5.463), |Vотн′| = 14.167, P2 = (4.950, 4.950):
      CPA′ = 4.950·(13.071 − 5.463)/14.167 = 2.658 ≥ 2; ход вдвое: Vотн′ = (−7.071, −1.071), |…| = 7.152, CPA′ = 4.950·6/7.152 = 4.153. В тумане — пр. 19, действуют оба.
     B: свой 090° 15 уз; цель 090° 10.0 → 090° 7.0: Vотн = 30 уз на W, Vц = (−15, 0) → 270°, 15 уз; CPA 0, TCPA 7/30·60 = 14 мин; встречные — пр. 14, оба.
     C: свой 000° 14 уз; цель 000° 6.0 → 000° 5.2: Vотн = (0, −8), Vц = (0, 6) → 000°, 6 уз; TCPA 5.2/8·60 = 39 мин; с цели я за кормой (180°) — я обгоняю, пр. 13, уступаю я.
     E: свой 000° 10 уз; цель 090° 3.0 → 180° 3.0: Vотн = (−30, −30), из P2 = (0, −3) цель уже уходит (t < 0) → CPA = 3, риска нет, «никто»; Vц = (−30, −20) → 236.3°, 36.06 уз.
     Допуски: CPA ±0.2 мили или ±15 %, TCPA ±2 мин, курс ±5°, скорость ±1 уз. */
  const rpp=await p.evaluate(async()=>{const T=RPPTEST,w=t=>new Promise(r=>setTimeout(r,t)),near=(a,b,e)=>Math.abs(a-b)<=(e||0.01),r={},so=JSON.stringify(st.otr||null),pv=st.lang;
   const A=T.solve(T.ex);r.A=near(A.cpa,0,1e-6)&&near(A.tcpa,42)&&near(A.crs,304.88)&&near(A.spd,8.62)&&A.rule===15&&A.who==='own'&&near(T.man(T.ex,'r30'),2.658,0.001)&&near(T.man(T.ex,'sl'),4.153,0.001);
   const AF=T.solve(Object.assign({},T.ex,{fog:1}));r.fog=AF.rule===19&&AF.who==='both';
   const B=T.solve({c:90,v:15,b1:90,d1:10,b2:90,d2:7,dt:6,t1:0});r.B=near(B.crs,270)&&near(B.spd,15)&&near(B.tcpa,14)&&B.rule===14&&B.who==='both';
   const C=T.solve({c:0,v:14,b1:0,d1:6,b2:0,d2:5.2,dt:6,t1:0});r.C=near(C.crs,0)&&near(C.spd,6)&&near(C.tcpa,39)&&C.rule===13&&C.who==='own';
   const E=T.solve({c:0,v:10,b1:90,d1:3,b2:180,d2:3,dt:6,t1:0});r.E=near(E.cpa,3)&&!E.risk&&E.who==='none'&&near(E.crs,236.31)&&near(E.spd,36.06);
   const ck=a=>T.check(T.ex,a).ok;r.tol=ck({cpa:'0,2',tcpa:44})&&!ck({cpa:0.25,tcpa:42})&&!ck({cpa:0,tcpa:44.5})&&ck({crs:309.8,spd:9.6})&&!ck({crs:310,spd:8.6})&&!ck({crs:305,spd:9.7})&&ck({rule:15,who:'own'})&&!ck({rule:14,who:'own'})&&ck({man:'r30'})&&!ck({man:'x'})&&!ck({});
   r.det=JSON.stringify(T.gen(4242,2))===JSON.stringify(T.gen(4242,2))&&JSON.stringify(T.gen(1,3))!==JSON.stringify(T.gen(2,3));
   let n=0,lo=0,bad=0,fb=0,l1=true,l3=true,pl=true,op=true;
   for(let i=0;i<200;i++){const lv=1+i%3,t=T.gen(i*7919+13,lv),S=T.solve(t);n++;
    if(![S.cpa,S.tcpa,S.crs,S.spd,t.b1,t.d1,t.b2,t.d2].every(Number.isFinite)||T.bad(t,S)||S.rs<3||S.spd<3||S.tcpa<4||S.tcpa>60||t.d2<2||t.d1>11.5)bad++;
    if(t.c===0&&t.b1===45&&t.d1===8)fb++;if(S.cpa<2)lo++;if(lv===1&&(t.fog||[14,15].indexOf(S.rule)<0))l1=false;
    if(lv===3){const M=T.MV.map(m=>T.man(t,m));if(!S.risk||['own','both'].indexOf(S.who)<0||!M.some(x=>x>=2)||!M.some(x=>x<2))l3=false}
    if(window.PL2TEST){const P1=[t.d1*Math.sin(t.b1*Math.PI/180),t.d1*Math.cos(t.b1*Math.PI/180)],P2=[t.d2*Math.sin(t.b2*Math.PI/180),t.d2*Math.cos(t.b2*Math.PI/180)],e=PL2TEST.cpa(P2,[(P2[0]-P1[0])*10,(P2[1]-P1[1])*10]);if(!near(e.cpa,S.cpa,1e-9)||!near(e.t*60,S.tcpa,1e-9))pl=false}
    if(lv===1)['cpa','cv'].forEach(k=>{const o=T.opts(t,k);if(o.o.length!==4||o.i<0||o.o.filter(x=>T.check(t,x).ok).length!==1||!T.check(t,o.o[o.i]).ok)op=false})}
   r.gen=bad===0&&fb===0&&lo>=n/2&&l1&&l3;r.pl2=pl&&!!window.PL2TEST;r.opts=op;r.lo=lo;
   r.otx=!!window.OTX&&OTX.rpp&&OTX.rpp.k==='rpp'&&OTX.rpp.n.length===3&&OTX.rpp.s.length===3&&typeof OTX.rpp.r==='function';
   delete st.otr;T.gs.s=0;T.gs.n=0;const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:390px;height:844px;overflow:auto;z-index:99999;background:var(--bg)';document.body.appendChild(d);OTX.rpp.r(d);
   const q=s=>d.querySelector(s);r.ui=!!q('.rpp svg')&&d.querySelectorAll('[data-rpl]').length===3&&!!q('[data-rpm]')&&/Учебная задача/.test(d.textContent)&&!!q('[translate="no"]');
   q('[data-rpl="1"]').click();let c=T.cur();const bt=d.querySelectorAll('[data-rpa]');r.l1=c.lv===1&&c.n===3&&bt.length===4;
   bt[c.op.i].click();c=T.cur();d.querySelectorAll('[data-rpa]')[(c.op.i+1)%4].click();c=T.cur();
   q('[data-rpr="'+c.S.rule+'"]').click();q('[data-rpw="'+c.S.who+'"]').click();q('[data-rpc]').click();
   r.l1b=d.querySelectorAll('.rpr').length===3&&d.querySelectorAll('.rpr.rpok').length===2&&T.gs.s===2&&T.gs.n===3&&!!st.otr&&st.otr.b.rpp.s===2&&st.otr.b.rpp.n===3&&!!q('.mtst');
   q('[data-rpl="3"]').click();c=T.cur();const S=c.S;r.l3=c.lv===3&&c.n===4&&!!q('#rp_cpa')&&st.otr.rpv.l===3;
   q('#rp_cpa').value=S.cpa.toFixed(2).replace('.',',');q('#rp_tcpa').value=String(Math.round(S.tcpa));q('[data-rpc]').click();
   q('#rp_crs').value=String(Math.round(S.crs));q('#rp_spd').value=S.spd.toFixed(1);q('[data-rpc]').click();
   q('[data-rpr="'+S.rule+'"]').click();q('[data-rpw="'+S.who+'"]').click();q('[data-rpc]').click();
   const mv=T.MV.find(m=>T.man(c.T,m)>=2);q('[data-rpv="'+mv+'"]').click();
   r.l3b=d.querySelectorAll('.rpr.rpok').length===4&&T.gs.s===6&&T.gs.n===7&&st.otr.b.rpp.s===6&&st.otr.b.rpp.n===7&&d.querySelectorAll('.rpx table tr').length===5;
   const fg=q('.mtst');fg.scrollIntoView();const cap=()=>q('.mtsc').textContent,c0=cap();q('[data-mts=n]').click();const c1=cap();q('[data-mts=n]').click();q('[data-mts=n]').click();const c3=cap();await w(700);const g0=q('.mtst g').innerHTML;await w(500);
   r.lesson=/1 \/ 7/.test(c0)&&/2 \/ 7/.test(c1)&&/4 \/ 7/.test(c3)&&/W/.test(c3)&&!/NaN/.test(g0);
   d.scrollTop=0;await w(200);const sw=q('[data-rpsw]'),a0=sw.getAttribute('transform');await w(400);r.sweep=a0!==sw.getAttribute('transform');
   r.big=[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40);r.hs=d.scrollWidth<=d.clientWidth+1;
   q('[data-rpm]').click();r.hu=st.otr.rpv.m==='h'&&/Курс вверх/.test(d.textContent);q('[data-rpm]').click();
   st.lang='en';q('[data-rpn]').click();r.en=!/[А-яЁё]/.test(d.textContent);st.lang='uk';q('[data-rpn]').click();r.uk=!/[ыэъЫЭЪ]/.test(d.textContent)&&/Нова задача/.test(d.textContent);st.lang=pv;
   r.nan=!/NaN|undefined/.test(d.innerHTML);
   const fp=window.fmPro;let wl='';window.fmPro={on:()=>true,has:()=>false,wall:k=>{wl=k}};const d2=document.createElement('div');document.body.appendChild(d2);OTX.rpp.r(d2);
   const lk=d2.querySelector('[data-rppl]');if(lk)lk.click();r.lock=!!lk&&wl==='rpp'&&!d2.querySelector('svg');window.fmPro=fp;d2.remove();d.remove();
   st.otr=JSON.parse(so);if(!st.otr)delete st.otr;save();return r});
  ok(Object.entries(rpp).every(([k,v])=>k==='lo'||v===true),'Тренажёр радиолокационной прокладки — CPA/TCPA, курс и скорость цели, правило МППСС, манёвр, разбор W-O-A по шагам, 200 задач без вырожденных, лучший счёт, 🔒 ('+JSON.stringify(rpp)+')');
  /* 🎓 Тренажёры механика «🔧 Найди причину» и «📒 Машинный журнал и ORB» (etr2-js, ETRX.etb / ETRX.orb, ETR2TEST). Раздела #etr в этой ветке может не быть — тренажёры рисуются в свой div.
     check(): у каждого вопроса ровно один верный ответ и варианты разные; в каждой записи «Найди ошибку» ошибка реально есть (код C ≠ D, дата не ДД-МЕС-ГГГГ, 12.5 m3 > ёмкости 10.0, стоп 0945 раньше старта 1030, нет Psn при 15.1…);
     деревья: каждая ветка доходит до причины, циклов и «висячих» узлов нет, подсвечиваемые детали есть на схеме. Сессия: 10 случаев × 2 ответа = 20; ORB — 10 заданий. */
  const etr2=await p.evaluate(async()=>{const T=window.ETR2TEST,w=t=>new Promise(r=>setTimeout(r,t)),r={};if(!T)return{no:false};const so=JSON.stringify(st.etr||null),pv=st.lang,B=k=>(st.etr&&st.etr.b&&st.etr.b[k])||{};
   r.keys=JSON.stringify(T.keys())==='["etb","orb"]'&&['etb','orb'].every(k=>ETRX[k]&&ETRX[k].k===k&&ETRX[k].n.length===3&&ETRX[k].s.length===3&&typeof ETRX[k].r==='function');
   const bad=T.check();r.check=bad.length===0||bad.join(',');const tr=T.trees();r.trees=tr.length>=6&&tr.every(x=>x.bad.length===0&&x.leaves>=4);
   r.n=T.FB.length>=31&&T.CQ.length+T.EE.length>=25&&T.SE.length>=8&&T.SO.length>=4&&T.RU.length>=8&&Object.keys(T.CODES).join('')==='ABCDEFGHI';
   r.cq=T.CQ.every(x=>{const o=[x.a].concat(T.CC[x.a].split(''));return o.length===4&&new Set(o).size===4&&o.filter(c=>c===x.a).length===1});
   const mk=()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:390px;height:844px;overflow:auto;z-index:99999;background:var(--bg)';document.body.appendChild(d);return d};
   delete st.etr;let d=mk();ETRX.etb.r(d);let q=s=>d.querySelector(s);
   r.ui=!!q('.etr2[translate="no"] svg')&&d.querySelectorAll('[data-e2a]').length===4&&d.querySelectorAll('[data-e2m]').length===3;
   const g=q('figure[data-e2f] g'),g0=g.innerHTML;await w(450);r.anim=g0!==g.innerHTML&&!/NaN|undefined/.test(g.innerHTML);
   let okAll=true;for(let i=0;i<10;i++){const E=T.eb();q('[data-e2a="'+E.p1.indexOf(0)+'"]').click();if(!q('.e2w.ok'))okAll=false;q('[data-e2c="'+T.eb().p2.indexOf(0)+'"]').click();if(d.querySelectorAll('.e2w.ok').length!==2)okAll=false;q('[data-e2n]').click()}
   r.etb=okAll&&T.eb().sc===20&&T.eb().n===20&&!!q('.e2st')&&(!!window.etrBest||(B('etb').s===20&&B('etb').n===20));
   q('[data-e2z]').click();const E0=T.eb();q('[data-e2a="'+((E0.p1.indexOf(0)+1)%4)+'"]').click();r.wrong=!!q('.e2w.no')&&!!q('.e2q button.ok')&&T.eb().sc===0&&T.eb().n===1;
   q('[data-e2m="t"]').click();r.tlist=d.querySelectorAll('[data-e2t]').length===T.TREES.length;
   let tok=true;for(let t=0;t<T.TREES.length;t++){q('[data-e2m="t"]').click();q('[data-e2tl]')&&q('[data-e2tl]').click();q('[data-e2t="'+t+'"]').click();let n=0;
    while(q('[data-e2y]')&&n<20){q('[data-e2y="'+(n%2?'y':'n')+'"]').click();n++}const lf=q('.e2w.ok');if(!lf||!/🎯/.test(lf.textContent))tok=false;
    if(n){q('[data-e2tb]').click();if(!q('[data-e2y]'))tok=false}}
   await w(50);const hl=d.querySelector('figure[data-e2f] g');r.tree=tok&&!!hl&&/var\(--mty\)/.test(hl.innerHTML);
   q('[data-e2m="h"]').click();await w(50);const st0=q('.mtst');if(st0){st0.scrollIntoView();const c0=q('.mtsc').textContent;q('[data-mts=n]').click();const c1=q('.mtsc').textContent;await w(700);r.lesson=/1 \/ 7/.test(c0)&&/2 \/ 7/.test(c1)&&!/NaN/.test(q('.mtst g').innerHTML)}else r.lesson=!window.MTK;
   d.scrollTop=0;r.big=[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40);r.hs=d.scrollWidth<=d.clientWidth+1;d.remove();
   d=mk();q=s=>d.querySelector(s);ETRX.orb.r(d);r.osmp=/Engine Log Book/.test(d.textContent)&&d.querySelectorAll('.e2e').length===T.SE.length&&d.querySelectorAll('table.e2t').length===T.SO.length;
   q('[data-e2om="r"]').click();r.orul=d.querySelectorAll('ol.e2r li').length===T.RU.length&&/MEPC\.1\/Circ\.736\/Rev\.2/.test(d.textContent);
   q('[data-e2om="c"]').click();let cok=true;for(let i=0;i<10;i++){const c=T.ob().c,Q=T.CQ[c.o[c.i]];q('[data-e2k="'+c.op.indexOf(Q.a)+'"]').click();if(!q('.e2w.ok'))cok=false;q('[data-e2on]').click()}
   r.ocode=cok&&T.ob().c.sc===10&&!!q('.e2st');
   q('[data-e2om="f"]').click();let fok=true;for(let i=0;i<10;i++){const f=T.ob().f,x=T.EE[f.o[f.i]];q('[data-e2p="'+x.b+'"]').click();if(!q('.e2w.ok'))fok=false;q('[data-e2on]').click()}
   r.oerr=fok&&T.ob().f.sc===10&&(!!window.etrBest||(B('orb').s===10&&B('orb').n===10));
   q('[data-e2oz="f"]').click();const f0=T.ob().f,x0=T.EE[f0.o[0]];q('[data-e2p="'+((x0.b+1)%x0.p.length)+'"]').click();r.owrong=!!q('.e2w.no')&&T.ob().f.sc===0;
   q('[data-e2om="h"]').click();await w(50);const og2=q('figure[data-e2f] g'),o0=og2.innerHTML;await w(450);r.oanim=o0!==og2.innerHTML&&d.querySelectorAll('.e2t tr').length===9&&(!window.MTK||/1 \/ 7/.test((q('.mtsc')||{}).textContent||''));
   r.obig=[...d.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40);r.ohs=d.scrollWidth<=d.clientWidth+1;d.remove();
   const lang=(lg,re)=>{st.lang=lg;let good=true;[['etb','data-e2m',['q','t','h']],['orb','data-e2om',['s','r','c','f','h']]].forEach(([k,a,ms])=>{const z=mk();ETRX[k].r(z);ms.forEach(m=>{z.querySelector('['+a+'="'+m+'"]').click();if(m==='t'){const t=z.querySelector('[data-e2t]');if(t)t.click()}if(re.test(z.textContent))good=false});z.remove()});return good};
   r.en=lang('en',/[А-яЁёІіЇїЄєҐґ]/);r.uk=lang('uk',/[ыэъЫЭЪёЁ]/);st.lang=pv;
   const fp=window.fmPro;let wl='';window.fmPro={on:()=>true,has:()=>false,wall:k=>{wl=k}};const d2=mk();ETRX.orb.r(d2);const lk=d2.querySelector('[data-e2l]');if(lk)lk.click();r.lock=!!lk&&wl==='orb'&&!d2.querySelector('svg');
   const d3=mk();ETRX.etb.r(d3);const lk3=d3.querySelector('[data-e2l]');if(lk3)lk3.click();r.lock2=!!lk3&&wl==='etb';window.fmPro=fp;d2.remove();d3.remove();
   st.etr=JSON.parse(so);if(!st.etr)delete st.etr;save();return r});
  ok(Object.values(etr2).every(v=>v===true),'Тренажёры механика: найди причину, журнал и ORB — данные (один верный ответ, ошибка в каждой записи, все ветки деревьев к причине), сессии и лучший счёт, анимация, урок по шагам, en/uk, 🔒 ('+JSON.stringify(etr2)+')');
  /* 🎓 Тренажёры механика: цвета труб, знаки схем, английский (etr3-js, ETRX.epc / ETRX.een, ETR3TEST). Раздела #etr может не быть — r(div) на временном div.
     check(): у каждого вопроса (цвет ↔ среда, знак ↔ значение, номер на схеме, диалог, словарь, телеграф — по 120 на каждом языке + все знаки и все реплики) ровно один верный, варианты разные, рисунки и уроки без NaN.
     Раунд: 10 верных ответов → счёт и лучший 10 / 10 (etrBest или st.etr.b.epc); неверный ответ — ❌, верный подсвечен, пояснение; урок «▶ По шагам» листается (шаг 1 → 3 из 7);
     поток в трубе и стрелка телеграфа движутся (K.live); en — без кириллицы, uk — без ы/э/ъ; без доступа — 🔒 и fmPro.wall(ключ). */
  const e3=await p.evaluate(async()=>{const T=ETR3TEST,w=t=>new Promise(r=>setTimeout(r,t)),r={},so=JSON.stringify(st.etr||null),pv=st.lang;
   r.keys=JSON.stringify(T.keys())==='["epc","een"]'&&['epc','een'].every(k=>ETRX[k]&&ETRX[k].k===k&&ETRX[k].n.length===3&&ETRX[k].s.length===3&&typeof ETRX[k].r==='function');
   const bad=T.check();r.check=bad.length===0||bad.slice(0,3).join('; ');r.data=T.PC.length>=10&&T.SY.length>=25&&T.D.length>=12&&T.VOC.length>=60;
   let got=null;const eb=window.etrBest;if(eb)window.etrBest=(k,s,n)=>{got={k,s,n}};
   delete st.etr;const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:390px;height:844px;overflow:auto;z-index:99999;background:var(--bg)';document.body.appendChild(d);
   const x=document.createElement('div');d.appendChild(x);ETRX.epc.r(x);const q=s=>x.querySelector(s);
   r.ui=x.querySelectorAll('[data-e3m]').length===4&&!!q('.e3[translate="no"]')&&!!q('.e3q');
   q('[data-e3m="col"]').click();for(let i=0;i<10;i++){const c=T.cur('epc');x.querySelectorAll('[data-e3a]')[c.i].click();if(i<9)q('[data-e3n]').click()}
   const c10=T.cur('epc'),b=got||(st.etr&&st.etr.b&&st.etr.b.epc);r.round=c10.s===10&&c10.n===10&&!!b&&b.s===10&&b.n===10&&(!got||got.k==='epc');q('[data-e3n]').click();r.done=!!q('.e3st')&&T.cur('epc').done;
   q('[data-e3m="sym"]').click();let c=T.cur('epc');x.querySelectorAll('[data-e3a]')[(c.i+1)%4].click();c=T.cur('epc');r.wrong=!!q('.e3o button.no')&&!!q('.e3o button.ok')&&!!q('.e3w.no')&&c.s===0&&c.n===1;
   q('[data-e3m="sch"]').click();const cap=()=>q('.mtsc').textContent,c0=cap();q('[data-mts=n]').click();q('[data-mts=n]').click();r.lesson=/1 \/ 7/.test(c0)&&/3 \/ 7/.test(cap())&&T.cur('epc').t==='sch'&&!/NaN/.test(q('.mtst g').innerHTML);
   q('[data-e3m="col"]').click();for(let i=0;i<60&&T.cur('epc').t!=='col0';i++)q('[data-e3r]').click();d.scrollTop=0;await w(150);
   const fl=q('[data-e3fl]'),f0=fl&&fl.innerHTML;await w(450);r.flow=!!fl&&f0!==fl.innerHTML&&!/NaN/.test(fl.innerHTML);
   q('[data-e3m="th"]').click();r.th=x.querySelectorAll('details').length>=5&&!!q('.mtst')&&!!q('[data-e3lv="pipes"]');
   const y=document.createElement('div');d.appendChild(y);x.remove();ETRX.een.r(y);const Y=s=>y.querySelector(s);
   Y('[data-e3m="dlg"]').click();Y('[data-e3s="r"]').click();Y('[data-e3dl="0"]').click();const n1=y.querySelectorAll('.e3ln').length;Y('[data-e3ln]').click();const n2=y.querySelectorAll('.e3ln').length;Y('[data-e3la]').click();
   r.read=n1===1&&n2===2&&y.querySelectorAll('.e3ln').length===T.D[0].l.length&&!!Y('.e3ln.me .tr');
   Y('[data-e3s="a"]').click();c=T.cur('een');const ob=y.querySelectorAll('[data-e3a]');r.reply=c.t==='dlg'&&ob.length===3;ob[c.i].click();r.reply=r.reply&&!!Y('.e3w.ok')&&T.cur('een').s===1;
   Y('[data-e3m="voc"]').click();Y('[data-e3s="r"]').click();r.voc=y.querySelectorAll('.e3vc svg').length===T.VOC.length;Y('[data-e3s="a"]').click();r.voc=r.voc&&/^voc/.test(T.cur('een').t);
   Y('[data-e3m="tel"]').click();d.scrollTop=0;await w(100);const tg=Y('[data-e3tg]'),t0=tg.innerHTML;await w(300);r.tel=T.cur('een').t==='tel'&&t0!==tg.innerHTML&&y.querySelectorAll('[data-e3a]').length===4;
   Y('[data-e3m="th"]').click();r.th2=!!Y('[data-e3lv="tel"]')&&!!Y('.mtst');
   r.big=[...d.querySelectorAll('button')].filter(e=>e.offsetParent).every(e=>e.getBoundingClientRect().height>=40);r.hs=d.scrollWidth<=d.clientWidth+1;
   const lang=(l,re)=>{st.lang=l;let ok=true;const z=document.createElement('div');d.appendChild(z);
    for(const [k,ms] of [['epc',['col','sym','sch','th']],['een',['dlg','voc','tel','th']]]){z.innerHTML='';const v=document.createElement('div');z.appendChild(v);ETRX[k].r(v);
     for(const m of ms){v.querySelector('[data-e3m="'+m+'"]').click();if(m==='dlg'||m==='voc')for(const s of ['r','a']){v.querySelector('[data-e3s="'+s+'"]').click();if(m==='dlg'&&s==='r'){const l1=v.querySelector('[data-e3dl="-1"]');if(l1)l1.click();v.querySelector('[data-e3dl="1"]').click()}if(re.test(v.textContent))ok=false}
      else if(re.test(v.textContent))ok=false}}z.remove();return ok};
   r.en=lang('en',/[А-яЁёІіЇїЄє]/);r.uk=lang('uk',/[ыэъЫЭЪ]/);st.lang=pv;r.nan=!/NaN|undefined/.test(d.innerHTML);
   const fp=window.fmPro;let wl='';window.fmPro={on:()=>true,has:()=>false,wall:k=>{wl=k}};const d2=document.createElement('div');document.body.appendChild(d2);ETRX.een.r(d2);
   const lk=d2.querySelector('[data-e3l]');if(lk)lk.click();r.lock=!!lk&&wl==='een'&&!d2.querySelector('svg');window.fmPro=fp;d2.remove();
   d.remove();if(eb)window.etrBest=eb;st.etr=JSON.parse(so);if(!st.etr)delete st.etr;save();return r});
  ok(Object.values(e3).every(v=>v===true),'Тренажёры механика: цвета труб, знаки, английский — вопросы с одним верным ответом, раунд и лучший счёт, ❌ с пояснением, урок по шагам, живые схемы, en/uk, 🔒 ('+JSON.stringify(e3)+')');
  /* 🎓 Тренажёры машинной вахты (#etr, etr-js, реестр ETRX, ETRTEST): данные (у каждой неисправности и каждого аларма ровно один верный ответ — первый, варианты разные; места нажатия внутри картинки и не пересекаются; рисунки без NaN),
     «🔦 Обход» (нажатие мимо считается, нажатие на неисправность → «что делать?» → верно +1), «🚨 Алармы» (причина и действие), лучший счёт st.etr.b, теория (урок K.step, живая схема), звук, «Моя должность» (e4, e3, e2 — через .some), плитка спрятана. */
  const etr=await p.evaluate(async()=>{const T=ETRTEST,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),sv=JSON.stringify(st.etr||null),r={},ck=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:1,clientY:1}));
   r.data=T.check().length===0&&T.SC.length>=12&&T.AL.length>=25&&T.SC.every(s=>s.f.length>=1&&s.f.length<=3);
   r.keys=T.keys().slice(0,2).join()==='erd,eal'&&['erd','eal'].every(k=>ETRX[k].n.length===3&&ETRX[k].s.length===3&&typeof ETRX[k].r==='function'&&ETRX[k].k===k);
   r.reg=['etr','erd','eal','etb','orb','epc','een'].every(k=>fmPro.pkg(k)==='tools')&&!!uxP.etr&&uxP.etr.b.hasAttribute('data-uxj')&&q('#etr').dataset.t==='r-eng'&&DUTTEST.hide.includes('etr');
   const D=DUTDTL;r.dut=D.e4.some(g=>g[1].join()==='erd,eal,etb,orb,epc,een')&&['e3','e2'].every(k=>D[k].some(g=>g[1].join()==='eal,etb,een'))&&DUTTL.erd[2]==='etr'&&DUTTL.eal[3]==='eal'&&DUTTEST.mine('e4').includes('erd')&&DUTTEST.mine('e3').includes('eal')&&(!!ETRX.orb===DUTTEST.mine('e4').includes('orb'))&&/Обход/.test(DUTTL.erd[1][0]);
   st.etr={t:'erd',b:{}};uxP.etr.b.click();await w(300);r.inbox=q('#etr').parentNode===q('#fmc');r.btn=[...document.querySelectorAll('#etr [data-etk]')].map(b=>b.dataset.etk).slice(0,2).join()==='erd,eal';
   T.mode('erd','g');q('#etr [data-erx=re]').click();await w(30);r.round=T.e().o.length===5;
   ck(q('#etr .erdv svg'));await w(30);r.miss=T.e().mi===1&&T.e().sc===0;
   let first=1;for(let i=0;i<5;i++){const f=T.SC[T.e().o[i]].f;for(let j=0;j<f.length;j++){const h=q('#etr [data-erh="'+j+'"]');if(!h){r['h'+i]=false;break}ck(h);await w(10);const ok=T.e().ok,cnt=document.querySelectorAll('#etr [data-era]').length;if(cnt<3)r['o'+i]=false;q('#etr [data-era="'+(first?ok:(ok+1)%cnt)+'"]').click();first=0;await w(10)}
    if(i===0)r.why=!!q('#etr .etrw.ok')||!!q('#etr .etrw.no');q('#etr [data-erx=next]').click();await w(20)}
   const E=T.e();r.fin=E.fin===1&&E.sc===1&&E.n===E.tot&&!!q('#etr .etrst');r.best=!!st.etr.b.erd&&st.etr.b.erd.s===1&&st.etr.b.erd.n===E.tot;etrR();await w(30);r.besttx=/🏆/.test(q('#etr [data-etk=erd]').textContent);
   T.mode('erd','t');await w(200);r.th=document.querySelectorAll('#etr details.etrt').length>=4&&!!q('#etr .mtst')&&document.querySelectorAll('#etr figure.mtf').length>=2;
   q('#etr .mtst [data-mts=n]').click();await w(30);r.step=q('#etr .mtst').getAttribute('data-mtsi')==='1';T.mode('erd','n');await w(30);r.norms=document.querySelectorAll('#etr .etrcd').length===T.SC.length;T.mode('erd','g');
   etrGo('eal');await w(50);r.go=st.etr.t==='eal'&&!!q('#etr [data-etk=eal].cur');
   q('#etr [data-eas]').click();await w(20);r.snd=st.etr.snd===0&&/🔇/.test(q('#etr [data-eas]').textContent);
   q('#etr [data-eax=re]').click();await w(30);const G=T.a();r.panel=/ALARM MONITOR/.test(q('#etr .ealv').innerHTML);
   q('#etr [data-eaa="'+G.ok+'"]').click();await w(20);r.c1=T.a().st===1&&T.a().sc===1;const m=document.querySelectorAll('#etr [data-eaa]').length;q('#etr [data-eaa="'+((T.a().ok+1)%m)+'"]').click();await w(20);r.c2=T.a().st===2&&T.a().sc===1&&T.a().n===2&&!!q('#etr .etrw.no');
   for(let i=1;i<10;i++){q('#etr [data-eax=next]').click();await w(10);q('#etr [data-eaa="'+T.a().ok+'"]').click();await w(5);q('#etr [data-eaa="'+T.a().ok+'"]').click();await w(5)}
   q('#etr [data-eax=next]').click();await w(20);r.afin=T.a().fin===1&&T.a().sc===19&&!!st.etr.b.eal&&st.etr.b.eal.s===19&&st.etr.b.eal.n===20;
   T.mode('eal','t');await w(200);r.ath=!!q('#etr .mtst')&&document.querySelectorAll('#etr details.etrt').length>=4;T.mode('eal','g');q('#etr [data-eas]').click();await w(10);
   r.big=[...document.querySelectorAll('#etr button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40);r.hs=document.documentElement.scrollWidth<=innerWidth+1;
   const kw=window.uxKW?uxKW('etr'):'';r.srch=/аларм/.test(kw)&&/обход/i.test(kw);
   r.shape=(()=>{const o=st.etr;st.etr=[];fmHeal(st);const ok=!('etr' in st);st.etr=o;return ok})();
   if(window.fmClose)try{fmClose()}catch(e){}if(sv==='null')delete st.etr;else st.etr=JSON.parse(sv);save();return r});
  ok(Object.values(etr).every(v=>v===true),'Тренажёры машинной вахты: «🔦 Обход машинного» и «🚨 Алармы» — данные, нажатия по картинке, ответы, лучший счёт, теория, «Моя должность» ('+JSON.stringify(etr)+')');
  /* Теория, примеры и цветной итог 8 старых инструментов #shn (sno-js). Примеры посчитаны shn-js и сверены вручную:
     компас КК 120.0 + δ −1.5 + d +3.5 = ИК 122.0; крюйс-пеленг 30°→60°, 12 уз, 15 мин: S = 3.00, D = 3.00, траверз 3·sin60 = 2.60;
     прилив МВ 06:10 0.6, ПВ 12:25 4.2, в 09:00 h = 0.6 + 3.6·(1 − cos(180·170/375))/2 = 2.14, запас 8.0 + 2.14 − 9.0 = 1.14 м;
     CPA пример 1.44 мили < безопасной 2 → красный (как текст shn-js); засечка 2 = 40.2° 7.0 → CPA 0.20 → красный;
     безопасная 1.2: 1.2 ≤ CPA 1.44 < 1.8 → жёлтый; засечка 2 = 40° 9.0 (дистанция растёт, TCPA < 0) → зелёный; пометка с 1′ — у компаса, у прилива — общая. */
  const sno=await p.evaluate(async()=>{const q=s=>document.querySelector(s),w=()=>new Promise(r=>setTimeout(r,0)),sh=JSON.stringify(st.shn||{}),sn=JSON.stringify(st.sno||null),R={},bad=[];window.confirm=()=>true;
   const MD={cmp:['conv','brg','sun','tab'],sxt:['ho','noon','ie'],str:['pick','fix','pol'],lmk:['bb','bd','kp','va','vis'],dr:['np','cd'],cur:[''],cpa:[''],tide:['']};
   for(const t in MD){shnGo(t);const b=q('#shn [data-snt='+t+']');if(b)b.click();await w();st.sno=st.sno||{};st.sno.p=st.sno.p||{};st.sno.p[t]='c';shnR();await w();
    for(const m of MD[t]){if(m){q('#shn [data-snm='+m+']').click();await w()}const ex=q('#shn [data-snoex]');if(!ex){bad.push(t+'/'+m+':ex');continue}ex.click();await w();
     const x=q('#shn #sno .sno');R[t+'/'+m]=x?(x.querySelector('.snolv')?x.className.match(/sno([GYR])/)[1]:'-')+'|'+x.textContent:'';if(!x||!x.querySelector('.snolv'))bad.push(t+'/'+m)}
    const tb=q('#shn [data-snop=t]');tb.click();await w();const th=SNOTEST.th(t),nT=document.querySelectorAll('#shn #snoth .nxth').length;
    if(!(th.t>=4&&th.q>=4&&th.w&&nT===th.t+1&&q('#shn .nxwhy')&&/Учебный расчёт/.test((q('#shn #snoth .nxnote')||{}).textContent||'')&&q('#shn #sno').closest('.snoH')))bad.push(t+':theory');
    const qa=q('#shn [data-snoq="0:0"]');qa.click();await w();if(!(st.sno.qa[t]&&st.sno.qa[t][0]===0&&q('#shn #snoq0 .nxqe')))bad.push(t+':qa');
    q('#shn [data-snop=c]').click();await w()}
   shnGo('cpa');q('#shn [data-snt=cpa]').click();await w();const s2=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
   s2('sn_p2','40.2');s2('sn_d2','7.0');await w();const red=(q('#shn #sno .sno')||{}).className||'';
   s2('sn_p2','41.5');s2('sn_cl','1.2');await w();const yl2=(q('#shn #sno .sno')||{}).className||'';s2('sn_p2','40');s2('sn_d2','9.0');await w();const grn=(q('#shn #sno .sno')||{}).className||'';
   const ntx=async k=>{shnGo(k);q('#shn [data-snt='+k+']').click();await w();return (q('#shn #snont')||{}).textContent||''},nc=await ntx('cmp'),nd=await ntx('tide');
   st.shn=JSON.parse(sh);const o=JSON.parse(sn);if(o)st.sno=o;else delete st.sno;save();shnR();await w();
   return{bad:bad.join(','),cmp:/122\.0°/.test(R['cmp/conv'])&&R['cmp/conv'][0]==='G',kp:/2\.60/.test(R['lmk/kp']),tide:/1\.14/.test(R['tide/'])&&R['tide/'][0]==='G',
    cpaY:R['cpa/'][0]==='R'&&/1\.44/.test(R['cpa/']),cpaR:/snoR/.test(red),cpa15:/snoY/.test(yl2)&&/snoG/.test(grn),note:/1′/.test(nc)&&/Учебный расчёт/.test(nd)&&!/1′/.test(nd),fix:/41°05\.0′/.test(R['str/fix']),free:['cmp','sxt','str','lmk','dr','cur','cpa','tide'].every(k=>!window.fmPro||fmPro.has(k))}});
  ok(sno.bad===''&&sno.cmp&&sno.kp&&sno.tide&&sno.cpaY&&sno.cpaR&&sno.cpa15&&sno.fix&&sno.note&&sno.free,'Старые инструменты штурмана: теория, «Проверь себя», примеры во всех режимах, цветной итог (CPA 0.2 — красный) ('+JSON.stringify(sno)+')');
  /* Схемы инструментов штурмана (snf-js): у 8 старых инструментов и у «Перехода» и «Якоря» после ввода чисел (или «Заполнить примером») под результатом
     появляется живая схема — svg с содержимым; без данных схемы нет; опасное CPA (0,6 мили < 1) рисуется красным. */
  const snf=await p.evaluate(()=>{const q=s=>document.querySelector(s),sh=JSON.stringify(st.shn||{}),sv={};['psg','anc'].forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   const C=[['cmp','conv',{sn_ct:'ik',sn_cv:'100',sn_vd_d:'5',sn_vd_h:'E',sn_cd:'-2'}],['sxt','ho',{sn_hb:'sl',sn_hs_d:'30',sn_hs_m:'0',sn_e:'15'}],
    ['str','pol',{sn_ph_d:'40',sn_ph_m:'10',sn_t_dt:'2026-11-20',sn_t_tm:'18:00:00',sn_lo_d:'30',sn_lo_h:'E',sn_e:'15'}],['lmk','kp',{sn_q1:'30',sn_q2:'60',sn_kv:'12',sn_kt:'20'}],
    ['dr','np',{sn_la_d:'41',sn_la_h:'N',sn_lo_d:'41',sn_lo_h:'E',sn_dk:'250',sn_ds:'120'}],['cur','',{sn_cu:'90',sn_cs:'12',sn_ck:'200',sn_cc:'2.5'}],
    ['cpa','',{sn_ok:'0',sn_ov:'12',sn_p1:'45',sn_d1:'8',sn_p2:'44',sn_d2:'6.5',sn_dt2:'6',sn_cl:'2'}],['tide','',{sn_lt:'06:00',sn_lh:'0.5',sn_ht:'12:10',sn_hh:'4.2',sn_qt:'08:00',sn_qd:'8',sn_qr:'10'}]],R={};
   const fig=()=>{const s=q('#shn #sno svg, #shn #nxo figure.snf svg');return s?s.querySelectorAll('path,circle,text').length:0};
   st.shn.v={};st.shn.t='cpa';shnR();const empty=fig();
   let red=false;C.forEach(([k,m,v])=>{st.shn.t=k;st.shn.m[k]=m;st.shn.v=Object.assign({},v);shnGo(k);R[k]=fig();if(k==='cpa')red=!!q('#shn #sno figure.snf [style*="--snr"]')&&!!q('#shn #sno [data-snfp]')});
   ['psg','anc'].forEach(k=>{shnGo(k);const b=q('#shn [data-snt='+k+']');if(b)b.click();st[k].p='c';shnR();const ex=q('#shn #snxw [data-nxex]');if(ex)ex.click();R[k]=fig()});
   const one=document.querySelectorAll('#shn #nxo figure.snf').length===1&&!q('#shn #nxo .nxfig');
   ['psg','anc'].forEach(k=>{st[k]=JSON.parse(sv[k]);if(!st[k])delete st[k]});st.shn=JSON.parse(sh);save();shnR();
   return{R,empty,red,one,keys:SNFTEST.keys().length}});
  ok(Object.keys(snf.R).length===10&&Object.values(snf.R).every(n=>n>=8)&&snf.empty===0&&snf.red&&snf.one&&snf.keys>=16,'Схемы инструментов штурмана: у 10 инструментов есть svg, без данных схемы нет, опасное CPA — красным ('+JSON.stringify(snf)+')');
  /* Уроки секстана и звёзд (snl-js): в теории «📐 Секстана» 6 схем (2 новые темы — details.snlt, номера тем sno-js не меняются), у «⭐ Звёзд» — 3.
     Кнопки «Вперёд / Назад / Сначала» меняют подпись шага сразу (без ожидания кадра). Числа схем совпадают с примерами shn-js «Заполнить примером»:
     поправка индекса −2.5′ (на дуге) и по Солнцу −2.0′, 16.0′; полдень Ho 28°37.3′, z 61°22.7′; Альтаир p 7.6 от, место 41°05.0′; Полярная −3.1′, 41°05.0′. */
  const e0=errs.length,snl=await p.evaluate(async()=>{const q=s=>document.querySelector(s),w=n=>new Promise(r=>setTimeout(r,n||0)),sh=JSON.stringify(st.shn||{}),sn=JSON.stringify(st.sno||null),R={bad:[]};window.confirm=()=>true;
   const run=async(t,m)=>{shnGo(t);const tb=q('#shn [data-snt='+t+']');if(tb)tb.click();await w();st.sno=st.sno||{};st.sno.p=st.sno.p||{};st.sno.p[t]='c';shnR();await w();if(m){q('#shn [data-snm='+m+']').click();await w()}q('#shn [data-snoex]').click();await w();return(q('#shn #sno')||{}).textContent||''};
   const W={sxt:['sxtDev','sxtIe','sxtSun','sxtHow','sxtCor','sxtNoon'],str:['strTw','strLop','strPol']};
   for(const t in W){shnGo(t);const b=q('#shn [data-snt='+t+']');if(b)b.click();await w();st.sno=st.sno||{};st.sno.p=st.sno.p||{};st.sno.p[t]='t';shnR();await w();
    const F=SNLTEST.figs().map(x=>x.k),nT=document.querySelectorAll('#shn #snoth .nxth').length,nN=document.querySelectorAll('#shn #snoth details.snlt').length;
    if(F.join()!==W[t].join()||nT!==SNOTEST.th(t).t+1||nN!==(t==='sxt'?2:0))R.bad.push(t+':figs '+F.join()+' '+nT+' '+nN);
    for(const f of document.querySelectorAll('#shn figure.snl')){const A=f._snl,n=A.D.n;if(!f.querySelector('svg g').childNodes.length){R.bad.push(A.k+':svg');continue}if(!n)continue;
     const cap=()=>f.querySelector('.snlc').textContent,nb=f.querySelector('[data-snlb=n]'),pb=f.querySelector('[data-snlb=p]'),c0=cap();
     if(!pb.disabled||!/1 \/ /.test(c0))R.bad.push(A.k+':start');nb.click();const c1=cap();if(c1===c0||!/2 \/ /.test(c1)||pb.disabled)R.bad.push(A.k+':next');
     pb.click();if(cap()!==c0)R.bad.push(A.k+':back');for(let i=1;i<n;i++)nb.click();if(!nb.disabled||!new RegExp(n+' / '+n).test(cap()))R.bad.push(A.k+':end');
     R[A.k]=cap();f.querySelector('[data-snlb=r]').click();if(cap()!==c0)R.bad.push(A.k+':restart');
     for(let i=0;i<n;i++)if(!SNLTEST.draw(A.k,i,1,null))R.bad.push(A.k+':draw'+i)}}
   const ie=await run('sxt','ie'),no=await run('sxt','noon'),fx=await run('str','fix'),po=await run('str','pol');
   R.ex=/−2\.5′/.test(ie)&&/−2\.0′/.test(ie)&&/16\.0′/.test(ie)&&/28°37\.3′/.test(no)&&/61°22\.7′/.test(no)&&/41°00\.0′/.test(no)&&/7\.6 от/.test(fx)&&/41°05\.0′/.test(fx)&&/−3\.1′/.test(po)&&/41°05\.0′/.test(po);
   R.num=/35°29\.1′/.test(SNLTEST.draw('sxtCor',6))&&/41°00′ N/.test(SNLTEST.draw('sxtNoon',4))&&/−2\.5′/.test(SNLTEST.draw('sxtIe',3))&&/−2\.0′/.test(SNLTEST.draw('sxtSun',2))&&/поправка −3\.1′/.test(SNLTEST.draw('strPol',0))
    &&/41°05\.0′N/.test(R.strLop||'')&&/41°00′ N/.test(R.sxtNoon||'');
   st.shn=JSON.parse(sh);const o=JSON.parse(sn);if(o)st.sno=o;else delete st.sno;save();shnR();await w();return{bad:R.bad.join(','),ex:R.ex,num:R.num}});
  ok(snl.bad===''&&snl.ex&&snl.num&&errs.length===e0,'Уроки секстана и звёзд: 9 обучающих схем, кнопки шагов меняют подпись сразу, числа совпадают с примерами, нет ошибок ('+JSON.stringify(snl)+(errs.length>e0?' '+errs.slice(e0,e0+3).join(' | '):'')+')');
  /* Штурман: исправления и уроки (snl2-js, правки stb-js, cpc-js, nvt-js, sno-js, snf-js). Ручной счёт:
     CPA (пример sno-js): P1 = 8·(sin 40°, cos 40°) = (5.142, 6.128), P2 = 7·(sin 41.5°, cos 41.5°) = (4.638, 5.243); vr = (P2 − P1)/0.1 ч = (−5.04, −8.86) уз;
       цель vr + (0, 12) = (−5.04, 3.14) → 302.0°, 5.9 уз; TCPA = −(P2·vr)/|vr|² = 69.8/103.8 = 0.672 ч = 40 мин; CPA = |P2 + vr·0.672| = |(1.25, −0.71)| = 1.44 мили (< 2 — опасно).
     Течение: ПУ 090°, 12 уз, течение на 180° 2 уз: β = asin(−2/12) = −9.6°, ИК 080.4°, над грунтом 12·cos 9.6° = 11.8 уз.
     Счисление: 60 миль курсом 045° от 41°00′N 29°00′E: Δφ = 42.4′, w = 42.4 мили, Δλ = 42.43/cos 41.35° = 56.5′ → 41°42.4′N 29°56.5′E.
     Ветер: курс 090°, 12 уз, видимый 30° пр. борта 20 уз → откуда 120°; истинный (17.32 − 12, −10) = (5.32, −10) → 152.0°, 11.3 уз, 4 балла.
     Прилив: МВ 06:10 0.6, ПВ 12:25 4.2; 09:00 → 0.6 + 3.6·(1 − cos(π·170/375))/2 = 2.14 м; нужно 9.0 + 0.5 − 8.0 = 1.5 м → окно с 06:10 + 375/3 = 08:15.
     Squat: Cb 0.8, 10 уз → 0.8·100/100 = 0.80 м, UKC = 13.2 − 10.5 − 0.8 = 1.90 м, V max = √(1.65·100/0.8) = 14.4 уз.
     Якорь: H = 15, ×4 = 60 м; смычка 27.5 → 3 смычки = 82.5 м; смычка 25 → 3 = 75 м.
     Остойчивость, пример: Δ 5500, GM 1.045, GG′ 0.100, крен 5.5°, GM по качке 1.021 (как в тесте «Остойчивость»). Драфт-сюрвей — как в тесте «Драфт-сюрвей»: груз 38291.8 т. */
  const e1=errs.length,sl2=await p.evaluate(async()=>{const q=s=>document.querySelector(s),w=n=>new Promise(r=>setTimeout(r,n||0)),near=(a,b,e)=>Math.abs(a-b)<=(e||1e-3),R={bad:[]};window.confirm=()=>true;
   const sh=JSON.stringify(st.shn||{}),sv={};['sno','stb','dsv','cpc','anc','ukc','twd','cgo'].forEach(k=>sv[k]=JSON.stringify(st[k]||null));
   const lang=st.lang,cyr=/[А-Яа-яЁёЇїІіЄєҐґ]/;
   // числа
   const T=SL2TEST,c=T.cpa(T.cpaEx()),cu=T.cur({ck:180,cc:2}),d=T.dr(),tw=T.twd({c:90,vs:12,qa:30,va:20}),uk=T.ukc({V:10,cb:.8});
   R.num=near(T.cpaEx().tc,302.0,.1)&&near(T.cpaEx().ts,5.94,.02)&&near(c.t*60,40.3,.2)&&near(c.cpa,1.44,.01)&&c.risk&&near(cu.ik,80.4,.05)&&near(cu.sog,11.83,.01)&&near(d.a2*60%60,42.43,.02)&&near(d.dl,56.5,.05)
    &&near(tw.d,152.0,.05)&&near(tw.s,11.33,.01)&&tw.bf===4&&near(T.tide(170),2.137,.002)&&near(T.win().a,125,.01)&&near(uk.sq,.8)&&near(uk.u,1.9)&&near(uk.vm,14.36,.01);
   const X=T.dsv();R.dsv=!!X&&near(X.cg.w,38291.796,.01)&&/38291\.8/.test(T.steps('dsvL')[9])&&/5\.503/.test(T.steps('dsvL')[3]);
   const a1=NVTEST.anc({d:15,hc:0,Ls:180,w:'n',r:'k'}),a2=NVTEST.anc({d:15,hc:0,Ls:180,sl:25,w:'n',r:'k'});R.anc=a1.n===3&&near(a1.Lp,82.5)&&a2.n===3&&near(a2.Lp,75);
   // уроки в теории: подписи шагов меняются сразу
   const step=f=>{const A=f._sl2,n=A.D.n;if(!f.querySelector('svg g').childNodes.length)return A.k+':svg';if(!n)return'';const cap=()=>f.querySelector('.sl2c').textContent,nb=f.querySelector('[data-sl2b=n]'),pb=f.querySelector('[data-sl2b=p]'),c0=cap();
    if(!pb.disabled||!/1 \/ /.test(c0))return A.k+':start';nb.click();if(cap()===c0||!/2 \/ /.test(cap()))return A.k+':next';pb.click();if(cap()!==c0)return A.k+':back';for(let i=1;i<n;i++)nb.click();
    if(!nb.disabled||!new RegExp(n+' / '+n).test(cap()))return A.k+':end';f.querySelector('[data-sl2b=r]').click();return cap()===c0?'':A.k+':restart'};
   const W={dr:'drL',cur:'curL',cpa:'cpaL',tide:'tideW',ukc:'ukcSq',twd:'twdL'};R.figs=[];
   for(const t in W){shnGo(t);const b=q('#shn [data-snt='+t+']');if(b)b.click();await w();if(st.sno&&['dr','cur','cpa','tide'].includes(t)){st.sno.p=st.sno.p||{};st.sno.p[t]='t'}else{st.sno=st.sno||{p:{}};st.sno.p=st.sno.p||{};st.sno.p[t]='t'}if(st[t]&&!['dr','cur','cpa','tide'].includes(t))st[t].p='t';shnR();await w();
    const f=q('#shn figure.sl2[data-sl2k='+W[t]+']');if(!f){R.bad.push(t+':nofig');continue}R.figs.push(W[t]);const e=step(f);if(e)R.bad.push(e);
    const rg=f.querySelector('input[type=range]');if(rg){const g0=f.querySelector('svg g').innerHTML;rg.value=String(+rg.min+(+rg.max-+rg.min)*.73);rg.dispatchEvent(new Event('input',{bubbles:true}));if(f.querySelector('svg g').innerHTML===g0)R.bad.push(t+':range')}}
   // кнопка «Заполнить примером» у stb и cpc
   let b=q('#cgo [data-cgt=stb]');if(b)b.click();await w();st.stb.p='c';cgoR();await w();q('#cgo [data-sbex]').click();await w();R.stb=near(STBTEST.chain().GMf,.945455)&&/5\.5°/.test(STBTEST.run('hl'))&&/1\.021/.test(STBTEST.run('rp'));
   shnGo('cpc');q('#shn [data-snt=cpc]').click();await w();st.cpc.p='c';st.cpc.m='rng';shnR();await w();q('#shn [data-cpex]').click();await w();const r1=(q('#shn #cpo')||{}).textContent||'';
   st.cpc.m='gyr';shnR();await w();q('#shn [data-cpex]').click();await w();const r2=(q('#shn #cpo')||{}).textContent||'';R.cpc=/\+2\.5° E/.test(r1)&&/\+1\.5° E/.test(r1)&&/119\.0°/.test(r2)&&/−1\.5° W/.test(r2);
   // драфт-сюрвей: урок в теории и схема под результатом
   b=q('#cgo [data-cgt=dsv]');if(b)b.click();await w();st.dsv.p='t';cgoR();await w();const fl=q('#cgo figure.sl2[data-sl2k=dsvL]');if(!fl)R.bad.push('dsv:lesson');else{const e=step(fl);if(e)R.bad.push(e)}
   st.dsv.p='c';cgoR();await w();q('#cgo [data-dvex]').click();await w();await w();R.dsvR=!!q('#cgo #dvo figure.sl2[data-sl2k=dsvR] svg g text');
   // нет русских букв в схемах на английском
   st.lang='en';for(const t of ['cmp','cpa','twd','ukc']){shnGo(t);const bb=q('#shn [data-snt='+t+']');if(bb)bb.click();await w();if(t==='cmp'||t==='cpa')st.sno.p[t]='t';else st[t].p='t';shnR();await w();document.querySelectorAll('#shn details').forEach(x=>x.open=true);await w()}
   b=q('#cgo [data-cgt=stb]');if(b)b.click();await w();st.stb.p='t';cgoR();await w();document.querySelectorAll('#cgo details').forEach(x=>x.open=true);await w();
   R.cyr=[...document.querySelectorAll('#shn svg text,#cgo svg text')].map(x=>x.textContent).filter(x=>cyr.test(x)).slice(0,3).join('|');
   R.q=STBTEST&&(()=>{const D=STBT(window.fmL);return D.Q.every(x=>x[1].every(o=>!cyr.test(o)))})();st.lang=lang;
   st.shn=JSON.parse(sh);for(const k in sv){const o=JSON.parse(sv[k]);if(o)st[k]=o;else delete st[k]}save();shnR();try{cgoR()}catch(e){}await w();return{bad:R.bad.join(','),num:R.num,dsv:R.dsv,anc:R.anc,figs:R.figs.length,stb:R.stb,cpc:R.cpc,dsvR:R.dsvR,cyr:R.cyr,q:R.q}});
  ok(sl2.bad===''&&sl2.num&&sl2.dsv&&sl2.anc&&sl2.figs===6&&sl2.stb&&sl2.cpc&&sl2.dsvR&&sl2.cyr===''&&sl2.q&&errs.length===e1,'Штурман: исправления и уроки — уроки и живые схемы (CPA, течение, счисление, ветер, прилив, squat, драфт-сюрвей), примеры у остойчивости и поправки компаса, длина смычки, без русских букв в схемах на английском ('+JSON.stringify(sl2)+(errs.length>e1?' '+errs.slice(e1,e1+3).join(' | '):'')+')');
  /* Группы #shn: 4 группы сверху, инструменты выбранной группы под ними; группа и инструмент запоминаются; старое st.shn.t открывается в своей группе;
     вкладка SNX с полем grp встаёт в свою группу; «⚓ Груз и остойчивость» (#cgo) — отдельный раздел на Мостике с остойчивостью и драфт-сюрвеем. */
  const grp=await p.evaluate(()=>{const sv=JSON.stringify(st.shn||{}),q=s=>document.querySelector(s),keys=()=>[...document.querySelectorAll('#shn .sngr+.sntb [data-snt]')].map(x=>x.dataset.snt).join(',');
   const gb=[...document.querySelectorAll('#shn .sngr [data-sng]')].map(x=>x.dataset.sng).join(','),G={};
   ['comp','astro','sail','coast'].forEach(g=>{q('#shn [data-sng='+g+']').click();G[g]=keys()+'|'+(q('#shn [data-sng='+g+']').classList.contains('cur')&&st.shn.g===g)});
   q('#shn [data-sng=sail]').click();q('#shn [data-snt=cpa]').click();q('#shn [data-sng=comp]').click();q('#shn [data-sng=sail]').click();const mem=st.shn.t==='cpa'&&!!q('#shn [data-snt=cpa].cur');
   const old={};['lmk','tide','sxt','str','dr','cur','cpa','cmp','cpc','ukc','psg'].forEach(t=>{st.shn.t=t;shnR();old[t]=st.shn.g+(q('#shn [data-snt='+t+'].cur')?'':'!')});
   st.shn.t='stb';shnR();const moved=st.shn.t==='cmp'&&st.shn.g==='comp';
   q('#shn [data-sng=coast]').click();shnGo('cpc');const go=!!q('#shn [data-snt=cpc]')&&st.shn.g==='comp';
   SNX.zz={grp:'coast',n:'ZZ',r(x){x.textContent='zz'}};shnR();q('#shn [data-sng=coast]').click();const add=/,zz$/.test(keys());delete SNX.zz;
   const fl=!!q('#shn .snwarn')&&!!q('#shn .sngr');st.shn=JSON.parse(sv);save();shnR();
   const c=q('#cgo'),cg=[...document.querySelectorAll('#cgo [data-cgt]')].map(x=>x.dataset.cgt).join(',');
   const kw=window.uxKW?uxKW('cgo'):'',kws=window.uxKW?uxKW('shn'):'';
   return{gb:gb==='comp,astro,sail,coast',G:JSON.stringify(G),mem,old:JSON.stringify(old),moved,go,add,fl,cg,
    room:!!c&&c.dataset.t==='r-brg',tile:!!(window.uxP&&uxP.cgo)&&/Груз|Cargo|Вантаж/.test(uxP.cgo.b.textContent),free:fmPro.has('cgo')&&fmPro.tier('cgo')==='free',
    kw:/осадк/.test(kw)&&/остойчив/.test(kw)&&!/остойчив/.test(kws)&&/поправка компаса/.test(kws)}});
  ok(grp.gb&&grp.G==='{"comp":"cmp,cpc|true","astro":"sxt,str|true","sail":"dr,cur,cpa,psg,twd|true","coast":"lmk,tide,ukc,air,anc|true"}'&&grp.mem&&grp.old==='{"lmk":"coast","tide":"coast","sxt":"astro","str":"astro","dr":"sail","cur":"sail","cpa":"sail","cmp":"comp","cpc":"comp","ukc":"coast","psg":"sail"}'
   &&grp.moved&&grp.go&&grp.add&&grp.fl&&grp.cg.startsWith('stb,dsv,tkb,dlc,imd,lsh,bwe')&&grp.room&&grp.tile&&grp.free&&grp.kw,'Инструменты штурмана: 4 группы, инструменты по группам, память группы, старые вкладки в своих группах; «⚓ Груз и остойчивость» на Мостике ('+JSON.stringify(grp)+')');
  /* поиск «Все разделы»: остойчивость, драфт, осадка → «Груз и остойчивость»; поправка компаса → «Инструменты штурмана» */
  const srch=await p.evaluate(async()=>{const r={},sv=JSON.stringify(st.ux||{});st.ux=st.ux||{};st.ux.all=1;if(window.uxApply)uxApply();uxOpen();const Q=document.getElementById('uxq');
   for(const w of ['остойчивость','драфт','осадка','поправка компаса','stability','остійність','запас под килем','squat','проседание','ETA','переход','мост','air draft','якорь','смычки','истинный ветер']){Q.value=w;Q.dispatchEvent(new Event('input'));await new Promise(z=>setTimeout(z,30));r[w]=[...document.querySelectorAll('#uxl [data-k]')].map(x=>x.dataset.k).filter((x,i,a)=>a.indexOf(x)===i).join(',')}
   Q.value='';Q.dispatchEvent(new Event('input'));document.getElementById('uxc').classList.remove('on');document.documentElement.classList.remove('uxo');st.ux=JSON.parse(sv);save();if(window.uxApply)uxApply();return r});
  ok(['запас под килем','squat','проседание','ETA','переход','мост','air draft','якорь','смычки','истинный ветер'].every(w=>/shn/.test(srch[w]))&&/cgo/.test(srch['остойчивость'])&&/cgo/.test(srch['драфт'])&&/cgo/.test(srch['осадка'])&&/cgo/.test(srch['stability'])&&/cgo/.test(srch['остійність'])&&/shn/.test(srch['поправка компаса'])&&!/shn/.test(srch['остойчивость']),'Поиск: остойчивость, драфт, осадка → «Груз и остойчивость», поправка компаса → «Инструменты штурмана» ('+JSON.stringify(srch)+')');
  const trn=await p.evaluate(()=>{const dec=id=>{try{return new TextDecoder().decode(Uint8Array.from(atob(document.getElementById(id).textContent.trim()),c=>c.charCodeAt(0)))}catch(e){return ''}};
   const o=dec('to-src'),a=dec('tr-src'),b=dec('tm-src'),c=dec('ts-src'),d=dec('te-src');return{o:/id:"bunker"/.test(o)&&/id:"mob"/.test(o)&&o.includes('FM_LANG'),i:[a,b,c,d].every(x=>x.includes('fm-i18n')&&x.includes('FM_LANG')),d:/SIMS\.shipgrid/.test(d)&&/SIMS\.bode/.test(d),c:/SIMS\.shipboiler/.test(c)&&/SIMS\.shipthruster/.test(c)&&/SIMS\.mainengine/.test(c)&&/SIMS\.navpower/.test(c),btn:document.querySelectorAll('#trs [data-trs]').length,e:/SIMS\.blackout/.test(a)&&/SIMS\.dgstart/.test(a)&&/SIMS\.generator/.test(a),m:/SIMS\.mainstart/.test(b)&&/SIMS\.coolsys/.test(b)}});
  ok(trn.btn===5&&trn.o&&trn.i&&trn.d&&trn.e&&trn.m&&trn.c,'Тренажёры: раздел с пятью наборами, игры встроены ('+JSON.stringify(trn)+')');
  const pro=await p.evaluate(()=>{const T=PROTEST.decide,t=localStorage.getItem('fm_pro'),o=JSON.parse(t||'null');
   return{free:fmPro.has('shn')&&fmPro.has('qz')&&fmPro.tier('cgo')==='free'&&!fmPro.on(),st:!!o&&o.t0>0&&o.own===0,tr:fmPro.trial().on&&fmPro.trial().left===PROTEST.trial,
    // таблица решений: переключатель выключен — всё открыто; включён — платное закрыто, пока нет покупки или пробного периода
    t:T(0,1,0,0)&&T(1,0,0,0)&&T(1,1,1,0)&&T(1,1,0,1)&&!T(1,1,0,0)}});
  ok(pro.free&&pro.st&&pro.tr&&pro.t,'Покупка (заготовка): всё бесплатно, пробный период 3 дня, таблица решений верна');
  {const h=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');ok(h.includes('|ota|store|hc|pro|play|rvw)/')&&h.includes('|alert|broken|pro|play|rvw)/.test(k)'),'Покупка и оценка: fm_pro и fm_rvw не переносятся и не попадают в копии')}
  {/* сборка для Google Play: покупка включена, мок плагина оплаты (настоящий Billing проверяется только в Play) */
   const c2=await b.newContext();await c2.addInitScript(()=>{localStorage.setItem('fm_play','1');window.__ord=0;const cb=[],own={v:0};
    const prod={owned:false,offers:[{pricingPhases:[{price:'9,99 $'}],order(){window.__ord++;own.v=1;prod.owned=true;cb.forEach(f=>f());return Promise.resolve()}}],getOffer(){return this.offers[0]}};
    window.CdvPurchase={Platform:{GOOGLE_PLAY:'android-playstore'},ProductType:{NON_CONSUMABLE:'non consumable'},store:{register(){},when(){const w={approved(){return w},productUpdated(f){cb.push(f);return w},receiptUpdated(){return w}};return w},error(){},initialize(){return Promise.resolve()},get(){return prod},owned(){return !!own.v},restorePurchases(){return Promise.resolve()}}}});
   const q=await c2.newPage(),qe=[];q.on('pageerror',e=>qe.push(e.message));await q.goto(URL+'index.html');await q.waitForTimeout(2500);
   const a=await q.evaluate(()=>({on:fmPro.on(),left:fmPro.trial().left,ecl:fmPro.has('ecl'),price:fmPro.price(),ota:fmOtaPlay()&&!fmOtaPre({build:99999999999,sig:'x'}),pro:!document.getElementById('pro').hidden}));
   await q.evaluate(()=>{localStorage.setItem('fm_pro',JSON.stringify({v:2,t0:1,b0:0,own:0,d:['2000-01-01','2000-01-02','2000-01-03']}))});
   const c=await q.evaluate(()=>{const g=id=>document.getElementById(id);g('ecl').previousElementSibling.click();return{tr:fmPro.trial().on,ecl:fmPro.has('ecl'),qz:fmPro.has('qz'),sh4:fmPro.has('sh4'),wall:!!g('fpw')&&g('fpw').classList.contains('on'),inbox:g('ecl').parentNode===g('mn'),btn:(document.querySelector('#fpw [data-fp=buy]')||{}).textContent||''}});
   const dv=await q.evaluate(()=>{const x=document.createElement('div'),sv=JSON.stringify(st.dsv||null);cgoR();CGX.dsv.r(x);const r={has:fmPro.has('dsv'),stb:fmPro.has('stb'),shn:!fmPro.has('shn')&&fmPro.has('cgo'),g:CGX.dsv.g(),n:/🔒/.test(CGX.dsv.n())&&/🔒/.test(CGX.stb.n())&&/🔒/.test(document.querySelector('#cgo [data-cgt=dsv]').textContent),lock:!!x.querySelector('[data-dvw]')&&!x.querySelector('[data-dvv]'),wall:document.getElementById('fpw').classList.contains('on')};st.dsv=JSON.parse(sv);if(!st.dsv)delete st.dsv;return r});
   const tk=await q.evaluate(()=>{const x=document.createElement('div'),sv=JSON.stringify(st.tkb||null),W=document.getElementById('fpw');W.classList.remove('on');const g=CGX.tkb.g(),wall=W.classList.contains('on');W.classList.remove('on');CGX.tkb.r(x);
    const r={has:fmPro.has('tkb'),g,wall,n:/🔒/.test(CGX.tkb.n())&&/🔒/.test((document.querySelector('#cgo [data-cgt=tkb]')||{}).textContent||''),lock:!!x.querySelector('[data-mtwl]')&&!x.querySelector('[data-mtv]')};st.tkb=JSON.parse(sv);if(!st.tkb)delete st.tkb;return r});
   ok(!tk.has&&tk.g===false&&tk.wall&&tk.n&&tk.lock,'Play-сборка: «Танки и балласт» закрыты (🔒, окно покупки) ('+JSON.stringify(tk)+')');
   const cxp=await q.evaluate(()=>{const W=document.getElementById('fpw'),K=['dlc','imd','lsh','bwe'],r={},sv={};K.forEach(k=>sv[k]=JSON.stringify(st[k]||null));
    K.forEach(k=>{W.classList.remove('on');const x=document.createElement('div'),g=CGX[k].g(),wall=W.classList.contains('on');W.classList.remove('on');CGX[k].r(x);
     r[k]=!fmPro.has(k)&&fmPro.pkg(k)==='tools'&&g===false&&wall&&/🔒/.test(CGX[k].n())&&!!x.querySelector('[data-mtwl]')&&!x.querySelector('[data-mtv]')});
    cgoR();r.tab=K.every(k=>/🔒/.test((document.querySelector('#cgo [data-cgt='+k+']')||{}).textContent||''));
    K.forEach(k=>{const v=JSON.parse(sv[k]);if(v)st[k]=v;else delete st[k]});cgoR();return r});
   ok(Object.values(cxp).every(v=>v===true),'Play-сборка: «Осадка после погрузки», «Опасные грузы», «Крепление груза», «Замена балласта» закрыты (🔒, окно покупки) ('+JSON.stringify(cxp)+')');
   const cx3p=await q.evaluate(()=>{const W=document.getElementById('fpw'),K=['hvn','lrt','icg','mor'],r={},sv={};K.forEach(k=>sv[k]=JSON.stringify(st[k]||null));
    K.forEach(k=>{W.classList.remove('on');const x=document.createElement('div'),g=CGX[k].g(),wall=W.classList.contains('on');W.classList.remove('on');CGX[k].r(x);
     r[k]=!fmPro.has(k)&&fmPro.pkg(k)==='tools'&&g===false&&wall&&/🔒/.test(CGX[k].n())&&!!x.querySelector('[data-mtwl]')&&!x.querySelector('[data-mtv]')});
    W.classList.remove('on');const y=document.createElement('div'),g=SFX.lfs.g(),wall=W.classList.contains('on');W.classList.remove('on');SFX.lfs.r(y);
    r.lfs=!fmPro.has('lfs')&&fmPro.pkg('lfs')==='tools'&&g===false&&wall&&!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]');
    cgoR();r.tab=K.every(k=>/🔒/.test((document.querySelector('#cgo [data-cgt='+k+']')||{}).textContent||''));
    K.forEach(k=>{const v=JSON.parse(sv[k]);if(v)st[k]=v;else delete st[k]});cgoR();return r});
   ok(Object.values(cx3p).every(v=>v===true),'Play-сборка: «Вентиляция трюмов», «Темп погрузки», «Обледенение», «Нагрузка на швартовы», «Места в шлюпках» закрыты (🔒, окно покупки) ('+JSON.stringify(cx3p)+')');
   const cp=await q.evaluate(()=>{const x=document.createElement('div'),sv=JSON.stringify(st.cpc||null),W=document.getElementById('fpw');W.classList.remove('on');const g=SNX.cpc.g(),wall=W.classList.contains('on');W.classList.remove('on');
    SNX.cpc.r(x);shnGo('comp');const cm=document.querySelector('#shn [data-snt=cmp]');if(cm)cm.click();
    const r={has:fmPro.has('cpc'),shn:!fmPro.has('shn')&&fmPro.pkg('shn')==='tools',g,wall,n:/🔒/.test(SNX.cpc.n()),lock:!!x.querySelector('[data-cpwl]')&&!x.querySelector('[data-cpv]'),cmp:!!document.querySelector('#shn #sno')&&!document.querySelector('#shn #snxw')};st.cpc=JSON.parse(sv);if(!st.cpc)delete st.cpc;return r});
   ok(!cp.has&&cp.shn&&cp.g===false&&cp.wall&&cp.n&&cp.lock&&cp.cmp,'Play-сборка: «Поправка компаса» закрыта (🔒, окно покупки), раздел «Инструменты штурмана» платный (пакет tools) ('+JSON.stringify(cp)+')');
   const nv=await q.evaluate(()=>{const K=['ukc','psg','air','anc','twd'],W=document.getElementById('fpw'),sv=JSON.stringify(st.shn||{}),r={};
    r.has=K.filter(k=>fmPro.has(k)).join(',');r.n=K.every(k=>/🔒/.test(SNX[k].n()));W.classList.remove('on');r.g=K.map(k=>SNX[k].g()).join(',');r.wall=W.classList.contains('on');W.classList.remove('on');
    const x=document.createElement('div');SNX.ukc.r(x);r.lock=!!x.querySelector('[data-nxwl]')&&!x.querySelector('[data-nxv]');
    shnGo('coast');const t=document.querySelector('#shn [data-snt=tide]');if(t)t.click();const u=document.querySelector('#shn [data-snt=ukc]');if(u)u.click();r.tide=st.shn.t==='tide'&&!!document.querySelector('#shn #sno');
    shnGo('sail');const d=document.querySelector('#shn [data-snt=dr]');if(d)d.click();r.dr=st.shn.t==='dr'&&!!document.querySelector('#shn #sno');W.classList.remove('on');st.shn=JSON.parse(sv);shnR();return r});
   ok(nv.has===''&&nv.n&&nv.g==='false,false,false,false,false'&&nv.wall&&nv.lock&&nv.tide&&nv.dr,'Play-сборка: новые инструменты штурмана закрыты (🔒, окно покупки), «🌗 Прилив» и «✏️ Счисление» без своего замка (весь раздел — в пакете tools) ('+JSON.stringify(nv)+')');
   const mt=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),r={};W.classList.remove('on');
    r.pkg=['mtl','tnk','cyl','slp','hex','pmp'].every(k=>fmPro.pkg(k)==='tools');r.has=['mtl','tnk','cyl'].filter(k=>fmPro.has(k)).join(',');
    uxP.mtl.b.click();r.wall=W.classList.contains('on');r.inbox=g('mtl').parentNode===g('mn');W.classList.remove('on');
    r.g=MTX.tnk.g()===false&&MTX.cyl.g()===false&&W.classList.contains('on');W.classList.remove('on');r.g2=['slp','hex','pmp'].every(k=>!fmPro.has(k)&&MTX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    const x=document.createElement('div');MTX.cyl.r(x);r.lock=!!x.querySelector('[data-mtwl]')&&!x.querySelector('[data-mtr]');r.lock2=['slp','hex','pmp'].every(k=>{const y=document.createElement('div');MTX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')});
    mtlR();r.n=/🔒/.test((document.querySelector('#mtl [data-mtt]')||{}).textContent||'');return r});
   ok(mt.pkg&&mt.has===''&&mt.wall&&mt.inbox&&mt.g&&mt.g2&&mt.lock&&mt.lock2&&mt.n,'Play-сборка: «🔧 Инструменты механика» закрыты целиком (пакет tools, окно покупки), инструменты — 🔒 ('+JSON.stringify(mt)+')');
   const m3=await q.evaluate(()=>{const W=document.getElementById('fpw'),K=['mix','sep','sfc','sta','oil','bw'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');r.g=K.map(k=>MTX[k].g()).join(',')==='false,false,false,false,false,false'&&W.classList.contains('on');W.classList.remove('on');
    const x=document.createElement('div');MTX.oil.r(x);r.lock=!!x.querySelector('[data-mtwl]')&&!x.querySelector('[data-mtv]');return r});
   ok(m3.pkg&&m3.has===''&&m3.g&&m3.lock,'Play-сборка: шесть инструментов механика этапа 3 закрыты (🔒, окно покупки) ('+JSON.stringify(m3)+')');
   const msp=await q.evaluate(()=>{const W=document.getElementById('fpw'),K=['obw','scf','bnk'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');r.g=K.map(k=>MTX[k].g()).join(',')==='false,false,false'&&W.classList.contains('on');W.classList.remove('on');
    const x=document.createElement('div');MTX.bnk.r(x);r.lock=!!x.querySelector('[data-mtwl]')&&!x.querySelector('[data-mtv]');return r});
   ok(msp.pkg&&msp.has===''&&msp.g&&msp.lock,'Play-сборка: «Можно ли откачать льялы», «Пожар в подпоршневом», «Бункеровка» закрыты (🔒, окно покупки) ('+JSON.stringify(msp)+')');
   const et=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),K=['etl','gpar','gnd','mst','ebat','sel'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');
    uxP.etl.b.click();r.wall=W.classList.contains('on');r.inbox=g('etl').parentNode===g('mn');W.classList.remove('on');
    r.g=ETX.gpar.g()===false&&ETX.gnd.g()===false&&W.classList.contains('on');W.classList.remove('on');
    r.g2=['mst','ebat','sel'].every(k=>!fmPro.has(k)&&ETX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    r.lock=['gpar','gnd','mst','ebat','sel'].every(k=>{const y=document.createElement('div');ETX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')});
    etlR();r.n=[...document.querySelectorAll('#etl [data-mtt]')].every(b=>/🔒/.test(b.textContent))&&!!document.querySelector('#etl [data-mtt]');return r});
   ok(et.pkg&&et.has===''&&et.wall&&et.inbox&&et.g&&et.g2&&et.lock&&et.n,'Play-сборка: «⚡ Инструменты электромеханика» закрыты целиком (пакет tools, окно покупки), инструменты — 🔒 ('+JSON.stringify(et)+')');
   const sf=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),K=['sft','sfe','sfd','sfr','sfm'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');
    uxP.sft.b.click();r.wall=W.classList.contains('on');r.inbox=g('sft').parentNode===g('mn');W.classList.remove('on');
    r.g=['sfe','sfd','sfr','sfm'].every(k=>SFX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    r.lock=['sfe','sfd','sfr','sfm'].every(k=>{const y=document.createElement('div');SFX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')});
    r.lock3=['ecs','pss','mus'].every(k=>fmPro.pkg(k)==='tools'&&!fmPro.has(k)&&SFX[k].g()===false&&(()=>{const y=document.createElement('div');SFX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')})());W.classList.remove('on');
    sftR();r.n=[...document.querySelectorAll('#sft [data-mtt]')].every(b=>/🔒/.test(b.textContent))&&!!document.querySelector('#sft [data-mtt]');return r});
   ok(sf.pkg&&sf.has===''&&sf.wall&&sf.inbox&&sf.g&&sf.lock&&sf.lock3&&sf.n,'Play-сборка: «🛟 Инструменты безопасности» закрыты целиком (пакет tools, окно покупки), инструменты — 🔒, и закрытые помещения, PSC, расписание тоже ('+JSON.stringify(sf)+')');
   const sf4p=await q.evaluate(()=>{const W=document.getElementById('fpw'),K=['lbl','srv'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools'&&!fmPro.has(k));r.g=K.every(k=>SFX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    r.lock=K.every(k=>{const y=document.createElement('div');SFX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')&&!y.querySelector('.sf4tr')});return r});
   ok(sf4p.pkg&&sf4p.g&&sf4p.lock,'Play-сборка: «🚤 Спуск шлюпки и плота» и «🌊 Выживание в воде и в плоту» — 🔒 и окно покупки ('+JSON.stringify(sf4p)+')');
   const sf3=await q.evaluate(()=>{const W=document.getElementById('fpw'),K=['sca','fxt','co2'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');
    r.g=K.every(k=>SFX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    r.lock=K.every(k=>{const y=document.createElement('div');SFX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')});
    sftR();r.n=K.every(k=>{const b=document.querySelector('#sft [data-mtt='+k+']');return!b||/🔒/.test(b.textContent)});return r});
   ok(sf3.pkg&&sf3.has===''&&sf3.g&&sf3.lock&&sf3.n,'Play-сборка: «🔥 Пожар» (дыхательный аппарат, чем тушить, CO₂ в машинном) закрыт — 🔒 и окно покупки ('+JSON.stringify(sf3)+')');
   const pl=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),K=['pln','wov','lrg','pix','ntm','tcy'],T=['wov','lrg','pix','ntm','tcy'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');
    uxP.pln.b.click();r.wall=W.classList.contains('on');r.inbox=g('pln').parentNode===g('mn');W.classList.remove('on');
    r.g=T.every(k=>PLX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    r.lock=T.every(k=>{const y=document.createElement('div');PLX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')});
    plnR();r.n=[...document.querySelectorAll('#pln [data-mtt]')].every(b=>/🔒/.test(b.textContent))&&!!document.querySelector('#pln [data-mtt]');return r});
   ok(pl.pkg&&pl.has===''&&pl.wall&&pl.inbox&&pl.g&&pl.lock&&pl.n,'Play-сборка: «🗺️ Прокладка и погода» закрыта целиком (пакет tools, окно покупки), инструменты — 🔒 ('+JSON.stringify(pl)+')');
   const pq2=await q.evaluate(()=>{const W=document.getElementById('fpw'),T=['avd','tzn','rdr','ecd','wsl','mml','eta'],r={};W.classList.remove('on');
    r.pkg=T.every(k=>fmPro.pkg(k)==='tools');r.has=T.filter(k=>fmPro.has(k)).join(',');
    r.g=T.every(k=>PLX[k].g()===false)&&W.classList.contains('on');W.classList.remove('on');
    r.lock=T.every(k=>{const y=document.createElement('div');PLX[k].r(y);return!!y.querySelector('[data-mtwl]')&&!y.querySelector('[data-mtv]')});
    plnGo('wch');plnR();r.n=T.every(k=>{const b=document.querySelector('#pln [data-mtt="'+k+'"]');return!b||/🔒/.test(b.textContent)})&&!!document.querySelector('#pln [data-mtt=avd]');return r});
   ok(pq2.pkg&&pq2.has===''&&pq2.g&&pq2.lock&&pq2.n,'Play-сборка: семь новых штурманских инструментов в «🗺️ Прокладке и погоде» — 🔒 и окно покупки ('+JSON.stringify(pq2)+')');
   const ot=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),K=['otr','vhf','lgb','rpp'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');
    uxP.otr.b.click();r.wall=W.classList.contains('on');r.inbox=g('otr').parentNode===g('mn');W.classList.remove('on');
    otrR();r.n=['vhf','lgb'].every(k=>{const b=document.querySelector('#otr [data-otk="'+k+'"]');return!!b&&/🔒/.test(b.textContent)});
    r.card=!!document.querySelector('#otr [data-otrl]')&&!document.querySelector('#otr [data-ov]');
    document.querySelector('#otr [data-otk=lgb]').click();r.wall2=W.classList.contains('on')&&st.otr.t==='lgb'&&!document.querySelector('#otr [data-og]');W.classList.remove('on');
    otrGo('vhf');r.go=W.classList.contains('on');W.classList.remove('on');
    const y=document.createElement('div');OTX.vhf.r(y);r.r=!!y.querySelector('[data-otrl]')&&!y.querySelector('[data-ov]');return r});
   ok(ot.pkg&&ot.has===''&&ot.wall&&ot.inbox&&ot.n&&ot.card&&ot.wall2&&ot.go&&ot.r,'Play-сборка: «🎓 Тренажёры вахтенного помощника» — 🔒 и окно покупки ('+JSON.stringify(ot)+')');
   const etw=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),K=['etr','erd','eal','etb','orb','epc','een'],r={};W.classList.remove('on');
    r.pkg=K.every(k=>fmPro.pkg(k)==='tools');r.has=K.filter(k=>fmPro.has(k)).join(',');
    uxP.etr.b.click();r.wall=W.classList.contains('on');r.inbox=g('etr').parentNode===g('mn');W.classList.remove('on');
    etrR();r.n=['erd','eal'].every(k=>{const b=document.querySelector('#etr [data-etk="'+k+'"]');return!!b&&/🔒/.test(b.textContent)});
    r.card=!!document.querySelector('#etr [data-etrl]')&&!document.querySelector('#etr [data-erh]');
    document.querySelector('#etr [data-etk=eal]').click();r.wall2=W.classList.contains('on')&&st.etr.t==='eal'&&!document.querySelector('#etr [data-eaa]');W.classList.remove('on');
    etrGo('erd');r.go=W.classList.contains('on');W.classList.remove('on');
    const y=document.createElement('div');ETRX.erd.r(y);const z=document.createElement('div');ETRX.eal.r(z);r.r=!!y.querySelector('[data-etrl]')&&!y.querySelector('[data-erh]')&&!!z.querySelector('[data-etrl]')&&!z.querySelector('[data-eaa]');return r});
   ok(etw.pkg&&etw.has===''&&etw.wall&&etw.inbox&&etw.n&&etw.card&&etw.wall2&&etw.go&&etw.r,'Play-сборка: «🎓 Тренажёры машинной вахты» — 🔒 и окно покупки ('+JSON.stringify(etw)+')');
   const du=await q.evaluate(()=>{const W=document.getElementById('fpw'),g=id=>document.getElementById(id),r={};W.classList.remove('on');
    r.pkg=fmPro.pkg('dut')==='tools'&&!fmPro.has('dut');uxP.dut.b.click();r.wall=W.classList.contains('on');r.inbox=g('dut').parentNode===g('mn');W.classList.remove('on');
    const sv=JSON.stringify(st.dut||null);st.dut={r:'co'};dutR();const b=[...document.querySelectorAll('#dut .dtb [data-dtk]')];
    r.lock=/🔒/.test(b[0].textContent)&&!/🔒/.test(b.find(x=>x.dataset.dtk==='rh').textContent);b[0].click();r.wall2=W.classList.contains('on');W.classList.remove('on');
    st.dut=JSON.parse(sv);if(!st.dut)delete st.dut;dutR();return r});
   ok(Object.values(du).every(v=>v===true),'Play-сборка: «🎖️ Моя должность» закрыта (пакет tools, окно покупки), платные ярлыки внутри — 🔒 и окно покупки ('+JSON.stringify(du)+')');
   const sp=await q.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),W=document.getElementById('fpw'),r={};W.classList.remove('on');if(window.fmClose)fmClose();await w(80);
    uxP.srf.b.click();await w(200);const sa=document.querySelector('#srf [data-srf=""]');if(sa)sa.click();document.querySelector('#srf [data-srf="tr"]').click();
    r.has=fmPro.has('srt')===false&&fmPro.pkg('srt')==='tools';r.lock=!!document.querySelector('#srtw [data-srtl]')&&!document.querySelector('#srtw [data-srtm]');
    ['snd','dsh','int'].forEach(m=>{W.classList.remove('on');srtGo(m);r[m]=W.classList.contains('on')&&!document.querySelector('#srtw [data-sr2a]')});W.classList.remove('on');if(window.fmClose)fmClose();await w(80);return r});
   ok(Object.values(sp).every(v=>v===true),'Play-сборка: тренажёры МППСС «📯 Звуковые сигналы», «⚫ Знаки днём», «🗺️ Знаки на карте» — 🔒 и окно покупки ('+JSON.stringify(sp)+')');
   const d=await q.evaluate(()=>{document.querySelector('#fpw [data-fp=buy]').click();return{ord:window.__ord,own:fmPro.owned(),ecl:fmPro.has('ecl')}});
   ok(a.on&&a.left===3&&a.ecl&&a.price==='9,99 $'&&a.ota&&a.pro,'Play-сборка: покупка включена, 3 дня пробы, цена из магазина, самообновление выключено ('+JSON.stringify(a)+')');
   ok(!c.tr&&!c.ecl&&c.qz&&c.sh4&&c.wall&&c.inbox&&/9,99/.test(c.btn),'Play-сборка: после пробы платный раздел закрыт окном покупки, бесплатное открыто ('+JSON.stringify(c)+')');
   ok(!dv.has&&!dv.stb&&dv.shn&&dv.g===false&&dv.n&&dv.lock&&dv.wall,'Play-сборка: «Остойчивость» и «Драфт-сюрвей» закрыты (🔒, окно покупки), раздел «Груз и остойчивость» открыт, «Инструменты штурмана» — платный ('+JSON.stringify(dv)+')');
   ok(d.ord===1&&d.own&&d.ecl,'Play-сборка: кнопка «Купить» вызывает оплату, после покупки всё открыто ('+JSON.stringify(d)+')');
   {/* код доступа для друзей и тестировщиков: пара ключей одноразовая, только для теста */
    const cr=require('crypto'),kp=cr.generateKeyPairSync('ec',{namedCurve:'P-256'}),u=b=>Buffer.from(b).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const mk=o=>{const d=Buffer.from(JSON.stringify(o));return 'FM1.'+u(d)+'.'+u(cr.sign('sha256',d,{key:kp.privateKey,dsaEncoding:'ieee-p1363'}))};
    const pub=kp.publicKey.export({type:'spki',format:'der'}).toString('base64');
    const good=mk({n:'Друг'}),old=mk({n:'Давно',e:'2000-01-01'}),other=cr.generateKeyPairSync('ec',{namedCurve:'P-256'}),od=Buffer.from('{"n":"x"}'),forged='FM1.'+u(od)+'.'+u(cr.sign('sha256',od,{key:other.privateKey,dsaEncoding:'ieee-p1363'}));
    const r=await q.evaluate(async([pub,good,old,forged])=>{localStorage.setItem('fm_pro',JSON.stringify({v:2,t0:1,b0:0,own:0,d:['2000-01-01','2000-01-02','2000-01-03']}));PROTEST.pub(pub);
     const a=await fmPro.redeem('мусор'),b=await fmPro.redeem(forged),c=await fmPro.redeem(old),before=fmPro.has('ecl'),g=await fmPro.redeem(good);
     return{a,b,c,before,g,own:fmPro.owned(),free:fmPro.free(),ecl:fmPro.has('ecl')}},[pub,good,old,forged]);
    ok(!r.a&&!r.b&&!r.c&&!r.before&&r.g&&r.own&&r.free&&r.ecl,'Код доступа: мусор, чужая подпись и просроченный код не работают, настоящий открывает всё ('+JSON.stringify(r)+')')}
   ok(qe.length===0,'Play-сборка: нет ошибок в консоли'+(qe.length?' — '+qe.slice(0,3).join(' | '):''));await c2.close()}
  {/* сборка для App Store (FM_STORE=1 → fm_store): та же покупка через платформу Apple, мок плагина (настоящую покупку Apple без аккаунта разработчика проверить нельзя).
     Проба на iOS — по правилу Apple 3.1.1: товар fm_trial3 за 0 $; до него платное закрыто, после — 3 дня использования, потом закрыто и кнопки пробы нет */
   const c4=await b.newContext();await c4.addInitScript(()=>{localStorage.setItem('fm_store','1');window.__ord={};window.__pl=[];window.__rs=0;const cb=[],own={};
    const mk=(id,pr)=>{const p={owned:false,offers:[{pricingPhases:[{price:pr}],order(){window.__ord[id]=(window.__ord[id]||0)+1;own[id]=1;p.owned=true;cb.forEach(f=>f());return Promise.resolve()}}],getOffer(){return this.offers[0]}};return p};
    const PR={fm_full:mk('fm_full','9,99 $'),fm_trial3:mk('fm_trial3','0,00 $')};
    window.CdvPurchase={Platform:{GOOGLE_PLAY:'android-playstore',APPLE_APPSTORE:'ios-appstore'},ProductType:{NON_CONSUMABLE:'non consumable'},store:{register(r){r.forEach(x=>window.__pl.push(x.platform+':'+x.id+':'+x.type))},when(){const w={approved(){return w},productUpdated(f){cb.push(f);return w},receiptUpdated(){return w}};return w},error(){},initialize(p){window.__pl.push('init:'+p.join());return Promise.resolve()},get(id,pl){return pl==='ios-appstore'?PR[id]||null:null},owned(id){return !!own[id]},restorePurchases(){window.__rs++;return Promise.resolve()}}}});
   const q=await c4.newPage(),qe=[];q.on('pageerror',e=>qe.push(e.message));await q.goto(URL+'index.html');await q.waitForTimeout(2500);
   const a=await q.evaluate(async()=>{const pr=document.getElementById('pro'),r={on:fmPro.on(),ios:PROTEST.ios(),tr:fmPro.trial().on,left:fmPro.trial().left,ecl:fmPro.has('ecl'),price:fmPro.price(),pl:window.__pl.join('|'),ota:fmOtaStore()&&!fmOtaPre({build:99999999999})&&!fmOtaPlay(),pro:!pr.hidden,code:!!document.querySelector('#pro .fpc'),
     tb:!!pr.querySelector('[data-fp=trial]'),cond:/3 дня использования бесплатно/.test(pr.textContent)&&/9,99 \$/.test(pr.textContent)&&/не подписка/.test(pr.textContent)};
    fmPro.restore();await new Promise(z=>setTimeout(z,50));r.rsn=/Apple ID/.test(fmPro.note());r.tr2=fmPro.trial().on;return r});
   const t=await q.evaluate(async()=>{const g=id=>document.getElementById(id);g('ecl').previousElementSibling.click();const W=g('fpw'),r={wall:!!W&&W.classList.contains('on'),tb:!!W.querySelector('[data-fp=trial]'),cond:/3 дня использования бесплатно/.test(W.textContent)};
    W.querySelector('[data-fp=trial]').click();await new Promise(z=>setTimeout(z,50));r.ord=window.__ord.fm_trial3;r.t3=fmPro.t3();r.tr=fmPro.trial().on;r.left=fmPro.trial().left;r.ecl=fmPro.has('ecl');r.dut=fmPro.has('dut');r.own=fmPro.owned();r.tb2=!!W.querySelector('[data-fp=trial]');W.classList.remove('on');return r});
   await q.evaluate(()=>{localStorage.setItem('fm_pro',JSON.stringify({v:2,t0:1,b0:0,own:0,t3:1,d:['2000-01-01','2000-01-02','2000-01-03','2000-01-04']}))});
   const c=await q.evaluate(async()=>{const g=id=>document.getElementById(id);g('ecl').previousElementSibling.click();const W=g('fpw'),r={tr:fmPro.trial().on,ecl:fmPro.has('ecl'),qz:fmPro.has('qz'),wall:!!W&&W.classList.contains('on'),btn:(W.querySelector('[data-fp=buy]')||{}).textContent||'',rst:!!W.querySelector('[data-fp=restore]'),code:!!W.querySelector('.fpc'),tb:!!W.querySelector('[data-fp=trial]')};
    r.red=await fmPro.redeem('FM1.abc.def');r.redn=/App Store/.test(fmPro.note());W.querySelector('[data-fp=restore]').click();await new Promise(z=>setTimeout(z,50));r.rs=window.__rs;r.again=fmPro.trial().on||fmPro.has('ecl');return r});
   const d=await q.evaluate(()=>{document.querySelector('#fpw [data-fp=buy]').click();return{ord:window.__ord.fm_full,own:fmPro.owned(),ecl:fmPro.has('ecl'),dut:fmPro.has('dut'),txt:/App Store/.test(fmPro.note())&&!/Google/.test(fmPro.note())}});
   ok(a.on&&a.ios&&!a.tr&&a.left===0&&!a.ecl&&a.price==='9,99 $'&&a.pl==='ios-appstore:fm_full:non consumable|ios-appstore:fm_trial3:non consumable|init:ios-appstore'&&a.ota&&a.pro&&!a.code&&a.tb&&a.cond&&a.rsn&&!a.tr2,'App Store: товары fm_full и fm_trial3 через Apple, до пробы платное закрыто, условие пробы и цена видны, самообновления нет, поля кода нет ('+JSON.stringify(a)+')');
   ok(t.wall&&t.tb&&t.cond&&t.ord===1&&t.t3&&t.tr&&t.left===3&&t.ecl&&t.dut&&!t.own&&!t.tb2,'App Store: «🎁 Попробовать 3 дня бесплатно» покупает fm_trial3 и открывает платное на 3 дня использования ('+JSON.stringify(t)+')');
   ok(!c.tr&&!c.ecl&&c.qz&&c.wall&&/9,99/.test(c.btn)&&c.rst&&!c.code&&!c.tb&&c.red===false&&c.redn&&c.rs===2&&!c.again,'App Store: после 3 дней пробы платное закрыто, кнопки пробы нет, «Восстановить» пробу заново не начинает, коды FM1 не принимаются ('+JSON.stringify(c)+')');
   ok(d.ord===1&&d.own&&d.ecl&&d.dut&&d.txt,'App Store: «Купить» открывает окно App Store, после покупки всё открыто ('+JSON.stringify(d)+')');
   ok(qe.length===0,'App Store: нет ошибок в консоли'+(qe.length?' — '+qe.slice(0,3).join(' | '):''));await c4.close()}
  {/* App Store: магазинный режим (fm_store=1, без плагина): самообновления нет (2.5.2), «Поделиться» спрятано, пока нет ссылки на App Store, входа «Для разработчиков» нет,
     нигде не видно установки в обход магазина (.ipa); на всех сборках — «🔎 Где смотреть» вместо «Где скачать» и предупреждение в «Дыхании» */
   const c5=await b.newContext();await c5.addInitScript(()=>{localStorage.setItem('fm_store','1')});
   const q=await c5.newPage(),qe=[];let dlg=0;q.on('pageerror',e=>qe.push(e.message));q.on('dialog',d=>{dlg++;d.dismiss().catch(()=>{})});await q.goto(URL+'index.html');await q.waitForTimeout(2500);
   const r=await q.evaluate(async()=>{const w=t=>new Promise(z=>setTimeout(z,t)),g=id=>document.getElementById(id),o={};
    o.pre=fmOtaPre({build:99999999999,store_ok:true,sig:'x',sha256:'0'});o.ver=await fmOtaVerify({build:99999999999,store_ok:true,sig:'x',sha256:'0'},new ArrayBuffer(4)).then(()=>'ok',e=>String(e));
    o.log=JSON.parse(localStorage.getItem('fm_log')||'[]').some(x=>x.ev&&/store-skip/.test(x.ev));
    o.tr=fmPro.trial().on;o.ecl=fmPro.has('ecl');o.dut=fmPro.has('dut');
    o.url=RVWTEST.url();o.sh=fmShareApp();o.rvw=!!document.querySelector('[data-rvw=share]');
    const qb=g('qab');if(qb){qb.click();await w(80)}o.qa=!!document.querySelector('#qam [data-rvw]');if(qb&&g('qam')&&g('qam').classList.contains('on'))qb.click();
    const txt=[];const op=async k=>{if(window.fmClose)fmClose();await w(80);const s=g(k);if(s&&s.previousElementSibling)s.previousElementSibling.click();await w(250);txt.push(s?s.textContent:'');return s};
    const sh=await op('shr');o.shr=!!sh&&!sh.querySelector('[data-x=share]')&&/App Store/.test(sh.textContent)&&!/fac-modo\.html/.test(sh.textContent);
    await op('snd');await op('prv');o.dv=!g('elgdv');const h3=document.querySelector('#prv h3');if(h3)for(let i=0;i<7;i++)h3.click();await w(50);
    const br=await op('brt');o.brt=!!br&&/не медицинский совет/.test(br.textContent);
    const fl=await op('flm');o.flm=!!fl&&!/Где скачать/.test(fl.textContent);if(window.fmClose)fmClose();
    const all=txt.join(' ')+' '+document.body.innerText;o.ipa=/\.ipa\b|FacModo\.apk|Releases/.test(all);o.snd=txt[1].length>50;return o});
   ok(r.pre===false&&r.ver==='store'&&r.log,'App Store: самообновление выключено — подписанная store_ok-версия не скачивается и не принимается, в журнале store-skip ('+JSON.stringify({pre:r.pre,ver:r.ver,log:r.log})+')');
   ok(!r.tr&&!r.ecl&&!r.dut,'App Store: до покупки пробы платное закрыто ('+JSON.stringify({tr:r.tr,ecl:r.ecl,dut:r.dut})+')');
   ok(r.url===''&&r.sh==='off'&&!r.rvw&&!r.qa&&r.shr,'App Store: «Поделиться» спрятано (кнопка, «＋», «Поделиться и начать путь»), пока нет ссылки на App Store ('+JSON.stringify({url:r.url,sh:r.sh,rvw:r.rvw,qa:r.qa,shr:r.shr})+')');
   ok(r.dv&&dlg===0,'App Store: входа «🛠 Для разработчиков» нет (ни кнопки, ни 7 нажатий) ('+JSON.stringify({dv:r.dv,dlg})+')');
   ok(!r.ipa&&r.snd,'App Store: на экране нет FacModo.ipa и других установок в обход магазина ('+JSON.stringify({ipa:r.ipa,snd:r.snd})+')');
   ok(r.brt&&r.flm,'Дыхание: предупреждение «не медицинский совет»; фильмы: «Где смотреть» вместо «Где скачать» ('+JSON.stringify({brt:r.brt,flm:r.flm})+')');
   ok(qe.length===0,'App Store, магазинный режим: нет ошибок в консоли'+(qe.length?' — '+qe.slice(0,3).join(' | '):''));await c5.close()}
  {/* обычная сборка без флагов магазина: всё бесплатно, поле кода не нужно */
   const free=await p.evaluate(()=>({on:fmPro.on(),ios:PROTEST.ios(),store:fmOtaStore()}));ok(!free.on&&!free.ios&&!free.store,'Сайт, ПК, apk и ipa для своих: покупка выключена ('+JSON.stringify(free)+')')}
  {/* Оценка в Google Play и «Поделиться приложением» (rvw-js): мок плагина In-App Review, настоящее окно Google проверяется только на телефоне со сборкой из Play */
   const PLAY='https://play.google.com/store/apps/details?id=io.github.azazello2508.facmodo',SITE='https://azazello2508.github.io/Fac-modo/';
   const nw=await p.evaluate(async()=>{let sh=null,cb=null;Object.defineProperty(navigator,'share',{value:a=>{sh=a;return Promise.resolve()},configurable:true});const m=fmShareApp();
    Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{cb=t;return Promise.resolve()}},configurable:true});const m2=fmShareApp();await new Promise(r=>setTimeout(r,50));
    delete navigator.share;delete navigator.clipboard;let rv=0;RVWTEST.plug({requestReview(){rv++;return Promise.resolve()}});localStorage.setItem('fm_rvw',JSON.stringify({n:30,a:[]}));const w=RVWTEST.why(),a=RVWTEST.ask('t');RVWTEST.plug(null);localStorage.removeItem('fm_rvw');
    return{m,m2,sh,cb,w,a,rv,on:RVWTEST.on(),rate:!!document.querySelector('#rvwb [data-rvw=rate]'),share:!!document.querySelector('#rvwb [data-rvw=share]')}});
   ok(nw.m==='web'&&nw.sh&&nw.sh.url===SITE&&/помощник для моряков.*навигация.*без интернета/.test(nw.sh.text)&&!/бесплатн/i.test(nw.sh.text)&&nw.m2==='copy'&&nw.cb===nw.sh.text+'\n'+SITE,'Поделиться приложением: navigator.share с текстом и ссылкой на сайт, без него — копия в буфер ('+JSON.stringify({m:nw.m,m2:nw.m2,url:nw.sh&&nw.sh.url})+')');
   ok(!nw.on&&nw.w==='off'&&!nw.a&&nw.rv===0&&!nw.rate&&nw.share,'Оценка: не в Play-сборке не просит, кнопки «Оценить» нет, «Поделиться» есть ('+JSON.stringify({w:nw.w,rate:nw.rate,share:nw.share})+')');
   const c3=await b.newContext();await c3.addInitScript(()=>{if(sessionStorage.getItem('rv0'))return;sessionStorage.setItem('rv0','1');localStorage.setItem('fm_play','1');
    localStorage.setItem('fm_pro',JSON.stringify({v:2,t0:1,b0:0,own:0,d:['2000-01-01','2000-01-02','2000-01-03','2000-01-04']}));localStorage.setItem('fm_rvw',JSON.stringify({n:5,l:'2000-01-05',a:[]}))});
   const q=await c3.newPage(),qe=[];q.on('pageerror',e=>qe.push(e.message));await q.goto(URL+'index.html');await q.waitForTimeout(2500);
   const r1=await q.evaluate(()=>{window.__rv=0;RVWTEST.plug({requestReview(){window.__rv++;return Promise.resolve()}});const n6=RVWTEST.st().n,w6=RVWTEST.why(),a6=RVWTEST.ask('t');RVWTEST.bump('2099-01-01');
    return{n6,w6,a6,n7:RVWTEST.st().n,rate:!!document.querySelector('#rvwb [data-rvw=rate]'),url:RVWTEST.url()}});
   const left=await q.evaluate(async()=>{for(let i=0;i<60;i++){const c=document.querySelector('#list input[type=checkbox]:not(:checked)');if(!c)break;c.click();await new Promise(r=>setTimeout(r,30))}return document.querySelectorAll('#list input[type=checkbox]:not(:checked)').length});
   await q.waitForTimeout(5000);
   const r2=await q.evaluate(()=>{const c1=window.__rv,o=RVWTEST.st(),t=o.a[0]||Date.now(),D=864e5,log=localStorage.getItem('fm_log')||'';
    const g=RVWTEST.why(),g59=RVWTEST.why(t+59*D),a2=RVWTEST.ask('t',t+61*D),a3=RVWTEST.ask('t',t+125*D),mx=RVWTEST.why(t+400*D),a4=RVWTEST.ask('t',t+400*D);
    localStorage.setItem('fm_rvw',JSON.stringify({n:9,a:[]}));const W=document.createElement('div');W.id='fpw';W.className='on';document.body.appendChild(W);const wall=RVWTEST.why();W.remove();
    return{calls:c1,k:o.a.length,log:/review-ask/.test(log)&&/quests/.test(log),g,g59,a2,a3,mx,a4,calls2:window.__rv,wall,free:RVWTEST.why()}});
   await q.evaluate(()=>{Object.defineProperty(navigator,'share',{value:a=>{window.__sh=a;return Promise.resolve()},configurable:true});document.querySelector('#rvwb [data-rvw=share]').click()});const sh=await q.evaluate(()=>window.__sh);
   ok(r1.n6===6&&r1.w6==='days'&&!r1.a6&&r1.n7===7,'Оценка: на 6-й день использования не просит ('+JSON.stringify(r1)+')');
   ok(left===0&&r2.calls===1&&r2.k===1&&r2.log,'Оценка: на 7-й день после «все квесты закрыты» вызывает окно Google и пишет review-ask в журнал ('+JSON.stringify({left,calls:r2.calls,log:r2.log})+')');
   ok(r2.g==='gap'&&r2.g59==='gap'&&r2.a2&&r2.a3&&r2.mx==='max'&&!r2.a4&&r2.calls2===3,'Оценка: не раньше чем через 60 дней и не больше 3 раз ('+JSON.stringify(r2)+')');
   ok(r2.wall==='wall'&&r2.free==='','Оценка: не во время окна покупки');
   ok(r1.rate&&r1.url===PLAY&&sh&&sh.url===PLAY,'Play-сборка: кнопка «⭐ Оценить в Google Play» есть, «Поделиться» даёт ссылку на Google Play');
   ok(qe.length===0,'Оценка (Play-сборка): нет ошибок'+(qe.length?' — '+qe.slice(0,3).join(' | '):''));await c3.close()}
  /* МППСС: тренажёры (srt-js, тема «🎯 Тренажёры» в «📘 Справочнике моряка»). Ручная проверка:
     «Кто уступает?» — 20 ситуаций; без манёвра суда приходят в точку встречи одновременно (CPA 0, пеленг не меняется), с манёвром из правильного ответа расходятся не ближе 25 px (корпус 24 px);
     правила: встречные механические → оба вправо (14); судно справа → уступаю (15); слева → курс и скорость (17); парусник догоняет механическое → уступает парусник (13 выше 18); в тумане «сохраняю курс» не бывает верным (19).
     Огни (21–30): с кормы у механического только белый кормовой; у буксировщика с кормы жёлтый над кормовым; с носа зелёный слева, красный справа; 50 м и длиннее — два топовых; на мели — два красных.
     Варианты к картинке всегда различимы (разные наборы огней). Счёт: 3 верно + 1 неверно → 3/4; огни 4 шага верно → 4/4; буи 2 верно + 1 неверно → 2/3; весь раунд верно → лучший 20/20 в st.srt.b.ry. */
  const srt=await p.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),T=SRTTEST,sv=JSON.stringify(st.srt||null),sd=JSON.stringify(st.dut||null),r={};
   r.n=T.RY.length===20;r.cpa=T.cpa().every(x=>x[0]<1&&x[1]>=25);
   r.rules=T.RY[0].a==='bs'&&T.RY.some(s=>s.o==='s'&&s.x==='p'&&s.h===0&&s.a==='gw')&&T.RY.filter(s=>s.fog).every(s=>s.a!=='so'&&s.op.indexOf('so')<0)&&T.RY.filter(s=>s.o==='p'&&s.x==='p'&&s.h===90).every(s=>s.a==='so')&&T.RY.filter(s=>s.o==='p'&&s.x==='p'&&s.h===270).every(s=>s.a==='gw');
   let dist=true;for(let i=0;i<30;i++){T.ltRound().forEach(x=>{const o=T.ltOpts(x.k,x.a),s=o.map(k=>T.sig(k,x.a));if(new Set(s).size!==s.length||o.length<4)dist=false});T.lrRound().forEach(x=>{const s=x.o.map(z=>T.sig(z[0],z[1]));if(new Set(s).size!==s.length||x.o.length<4)dist=false})}r.dist=dist&&T.ltRound().length>=15;
   const Lg=(k,a)=>T.lights(k,a),hb=Lg('p1','b'),gL=hb.find(z=>z[2]==='g'),rL=hb.find(z=>z[2]==='r');
   r.facts=Lg('p2','t').length===1&&Lg('p2','t')[0][2]==='w'&&Lg('tw','t').some(z=>z[2]==='y')&&gL[0]<rL[0]&&Lg('p2','s').filter(z=>z[2]==='w').length===2&&Lg('ag','s').filter(z=>z[2]==='r').length===2&&Lg('nu','b').every(z=>z[2]!=='w');
   if(window.fmClose)fmClose();await w(80);uxP.srf.b.click();await w(200);const sa=document.querySelector('#srf [data-srf=""]');if(sa)sa.click();document.querySelector('#srf [data-srf="tr"]').click();r.menu=document.querySelectorAll('#srtw [data-srtm]').length===7;
   const play=(m,good,bad)=>{srtGo(m);for(let i=0;i<good+bad;i++){const bs=document.querySelectorAll('#srtw [data-srta]'),k=T.right();if(k<0)return 'нет ответа';bs[i<good?k:(k+1)%bs.length].click();if(!document.querySelector('#srtw .srtE'))return 'нет пояснения';document.querySelector('#srtw [data-srtn]').click()}const g=T.g();return g.sc+'/'+g.n};
   r.ry=play('ry',3,1)==='3/4';r.lt=play('lt',4,0)==='4/4';r.by=play('by',2,1)==='2/3';r.lr=play('lr',1,1)==='1/2';
   srtGo('ry');for(let i=0;i<T.RY.length;i++){document.querySelectorAll('#srtw [data-srta]')[T.right()].click();document.querySelector('#srtw [data-srtn]').click()}
   r.best=!!(st.srt&&st.srt.b&&st.srt.b.ry&&st.srt.b.ry.s===20&&st.srt.b.ry.n===20)&&/20 \/ 20/.test(document.getElementById('srtw').textContent);
   if(window.fmClose)fmClose();await w(80);st.dut=st.dut||{};st.dut.r='o3';dutR();uxP.dut.b.click();await w(150);const b=document.querySelector('#dut .dtb [data-dtk="byq"]');if(b){b.click();await w(700)}r.dut=!!b&&!!T.g()&&T.g().m==='by'&&!!document.querySelector('#fmc .dutbk');
   if(window.fmClose)fmClose();st.srt=JSON.parse(sv);if(!st.srt)delete st.srt;st.dut=JSON.parse(sd);if(!st.dut)delete st.dut;save();return r});
  ok(Object.values(srt).every(v=>v===true),'МППСС: тренажёры — «Кто уступает?» (20 ситуаций, суда расходятся по правилу), «Какие огни?» и наоборот, «Какой это буй?»; ответы проверяются, счёт растёт, лучший сохраняется, ярлык из «Моей должности» ('+JSON.stringify(srt)+')');
  /* МППСС: звуки, знаки днём, знаки карты (srt2-js, через точку расширения window.SRTX в srt-js). Ручная проверка:
     пр. 34(a): 1 короткий — вправо, 2 — влево, 3 — движители назад; 34(c): 2 дл + 1 кор — обгон по правому борту обгоняемого, 2 дл + 2 кор — по левому, согласие дл-кор-дл-кор; 34(d) — 5 коротких;
     пр. 35: на ходу с ходом — 1 дл раз в 2 мин, без хода — 2 дл, NUC/RAM/CBD/парусное/рыболовное/буксирующее — дл + 2 кор, буксируемое — дл + 3 кор, якорь — колокол (≥ 100 м + гонг), мель — 3 удара + звон + 3 удара, лоцман — 4 кор.
     Время «lss»: 2 + 0,45 + 0,5 + 0,45 + 0,5 = 3,9 с. Знаки днём: якорь — шар, мель — 3 шара, NUC — 2 шара, RAM — шар-ромб-шар, CBD — цилиндр, лов — два конуса вершинами вместе, парусник под мотором — конус вниз, буксир > 200 м — ромб, разминирование — 3 шара (топ + концы рея).
     У каждого вопроса ровно один верный ответ, 4 различимых варианта (по звуку изгиб и туман — оба один продолжительный, вместе не попадаются). Счёт: 2 верно + 1 неверно → 2/3; весь раунд «Знаков днём» верно → лучший 10/10 в st.srt.b.dsh. */
  const s2=await p.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),T=SRT2TEST,sv=JSON.stringify(st.srt||null),sd=JSON.stringify(st.dut||null),r={};
   const c=T.check();r.data=['snd','dsh','int'].every(m=>c[m].keys&&c[m].names&&c[m].pics&&c[m].opts&&!c[m].bad.length)&&c.int.n>=25&&c.int.n<=35&&c.snd.n>=15&&c.dsh.n>=10;
   const f=k=>T.SN.find(x=>x.k===k),d=k=>T.DS.find(x=>x.k===k).c.map(x=>x.s.join('')).join('|');
   r.facts=f('r1').s==='s'&&f('r2').s==='ss'&&f('r3').s==='sss'&&f('dn').s==='sssss'&&f('os').s==='lls'&&f('op').s==='llss'&&f('ag').s==='lsls'&&f('bd').s==='l'&&f('fw').s==='l'&&f('fw').v===2&&f('fs').s==='ll'&&f('fr').s==='lss'&&f('tw').s==='lsss'&&f('an').s==='b'&&f('al').s==='bg'&&f('gr').s==='kkkbkkk'&&f('pl').s==='ssss'
    &&d('an')==='b'&&d('ag')==='bbb'&&d('nu')==='bb'&&d('ra')==='bdb'&&d('cb')==='c'&&d('fi')==='wu'&&d('fg')==='wu|u'&&d('sm')==='w'&&d('tw')==='d'&&d('mc')==='b|b|b'&&d('dr')==='bdb|bb|dd';
   const q3=T.seq('lss');r.seq=q3.ev.length===3&&Math.abs(q3.T-3.9)<1e-6&&T.seq('kkkbkkk').ev.length===7;
   if(window.fmClose)fmClose();await w(80);uxP.srf.b.click();await w(200);const sa=document.querySelector('#srf [data-srf=""]');if(sa)sa.click();document.querySelector('#srf [data-srf="tr"]').click();srtGo('');
   r.menu=document.querySelectorAll('#srtw [data-srtm]').length===7&&['snd','dsh','int'].every(m=>!!document.querySelector('#srtw [data-srtm="'+m+'"]'));
   const play=(m,good,bad)=>{srtGo(m);for(let i=0;i<good+bad;i++){const bs=document.querySelectorAll('#srtw [data-sr2a]'),k=T.right();if(k<0||bs.length!==4)return 'нет вариантов';bs[i<good?k:(k+1)%4].click();if(!document.querySelector('#srtw .srtE'))return 'нет пояснения';document.querySelector('#srtw [data-sr2n]').click()}const g=T.g();return g.sc+'/'+g.n};
   r.snd=play('snd',2,1)==='2/3';r.dsh=play('dsh',2,1)==='2/3';r.int=play('int',3,0)==='3/3';
   srtGo('int');T.g().qs[0].r=1;srtR();r.rev=document.querySelectorAll('#srtw .s2P [data-sr2a] svg').length===4;
   srtGo('dsh');for(let i=0;i<T.g().qs.length;i++){document.querySelectorAll('#srtw [data-sr2a]')[T.right()].click();document.querySelector('#srtw [data-sr2n]').click()}
   r.best=!!(st.srt.b.dsh&&st.srt.b.dsh.s===10&&st.srt.b.dsh.n===10)&&/10 \/ 10/.test(document.getElementById('srtw').textContent);
   document.querySelector('#srtw [data-srtb]').click();r.back=document.querySelectorAll('#srtw [data-srtm]').length===7&&/10 \/ 10/.test(document.querySelector('#srtw [data-srtm="dsh"]').textContent);
   window.SRT2_MUTE=1;srtGo('snd');T.g().qs[0].r=0;srtR();r.mute=!!document.querySelector('#srtw #s2Fig svg .s2t')&&!document.querySelector('#srtw [data-sr2p]');window.SRT2_MUTE=0;
   srtGo('snd');T.g().qs[0].r=0;srtR();r.spk=!!document.querySelector('#srtw .s2S')&&!!document.querySelector('#srtw [data-sr2p]');document.querySelector('#srtw [data-sr2v]').click();r.show=!!document.querySelector('#srtw #s2Fig svg .s2t');
   if(window.fmClose)fmClose();await w(80);st.dut=st.dut||{};st.dut.r='o3';dutR();uxP.dut.b.click();await w(150);const b=document.querySelector('#dut .dtb [data-dtk="sgq"]');if(b){b.click();await w(700)}
   r.dut=!!b&&!!T.g()&&T.g().m==='snd'&&!!document.querySelector('#srtw [data-sr2a]')&&!!document.querySelector('#fmc .dutbk')&&['o3','o2','co'].every(k=>DUTDTL[k].some(x=>['sgq','dsq','inq'].every(z=>x[1].includes(z))))&&DUTTL.dsq[3]==='tr:dsh'&&DUTTL.inq[3]==='tr:int';
   if(window.fmClose)fmClose();st.srt=JSON.parse(sv);if(!st.srt)delete st.srt;st.dut=JSON.parse(sd);if(!st.dut)delete st.dut;save();return r});
  ok(Object.values(s2).every(v=>v===true),'МППСС: звуки, знаки днём, знаки карты — данные (один верный ответ, 4 различимых варианта, рисунки без NaN), правила 34–35 и 24–30, счёт, лучший результат, без звука — рисунок, ярлыки «Моей должности» ('+JSON.stringify(s2)+')');
  ok(errs.length===0,'E2E: нет ошибок в консоли'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 // 2. Мобильный браузер
 {const {ctx,p,errs}=await open({...devices['iPhone 13'],defaultBrowserType:undefined});await tabs(p);
  const sc=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);ok(sc<=1,'Мобильный: нет горизонтальной прокрутки ('+sc+' px)');
  ok(errs.length===0,'Мобильный: нет ошибок'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 // Игры: перевод на английский и украинский — слой fm-i18n (tools/games_i18n.py, словари tools/games_i18n/*.json), у кроссворда свои наборы слов в игре.
 // Каждая игра открывается в iframe 390×844 с window.FM_LANG (как делает fmGame): текст страницы, заголовок и всё, что нарисовано на холсте (fillText/strokeText), без русского.
 {const {ctx,p,errs}=await open({viewport:{width:390,height:844}});
  const r=await p.evaluate(async G=>{const dec=id=>new TextDecoder().decode(Uint8Array.from(atob(document.getElementById(id).textContent.trim()),c=>c.charCodeAt(0)));
   const run=(g,L)=>new Promise(z=>{const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:0;top:0;width:390px;height:844px;opacity:0';
    const pre='<script>window.FM_LANG='+JSON.stringify(L)+';window.__E=[];window.__C=[];addEventListener("error",function(e){__E.push(String(e.message))})<\/script>';
    const cap='<script>(function(){var P=CanvasRenderingContext2D.prototype;["fillText","strokeText"].forEach(function(f){var o=P[f];P[f]=function(s){__C.push(String(s));return o.apply(this,arguments)}})})()<\/script>';
    const h=g.replace('<head>','<head>'+pre+cap);/* запись холста — до слоя перевода: слой переводит и передаёт ей готовый текст */
    fr.onload=()=>setTimeout(()=>{const w=fr.contentWindow;let t='';try{t=w.document.body.innerText+' '+w.__C.join(' ')+' '+w.document.title}catch(e){t='ERR '+e.message}const e=w.__E||[];fr.remove();z({t,e})},900);fr.srcdoc=h;document.body.appendChild(fr)});
   const out={};for(const id of G){const g=dec(id),a=await run(g,'en'),u=await run(g,'uk'),ru=await run(g,'ru');
    out[id]={L:g.includes('fm-i18n')||id==='kw-src',en:(a.t.match(/[А-Яа-яЁёІіЇїЄєҐґ][^\n]{0,30}/)||[''])[0],uk:(u.t.match(/[ЫыЭэЪъЁё][^\n]{0,30}/)||[''])[0],ru:/[А-Яа-я]/.test(ru.t),e:[...a.e,...u.e,...ru.e].slice(0,2).join(' | ')}}
   return out},['tk-src','sm-src','dr-src','db-src','cs-src','cr-src','nd-src','mb-src','su-src','p15-src','kw-src','g2-src']);
  const inj=await p.evaluate(()=>/sm\|dr\|db\|cs\|cr\|nd\|mb\|su\|p15\|kw\|g2/.test(String(window.fmGame)));
  const bad=Object.entries(r).filter(([k,v])=>!v.L||v.en||v.uk||!v.ru||v.e).map(([k,v])=>k+':'+JSON.stringify(v));
  ok(inj&&!bad.length&&!errs.length,'Игры: перевод на английский и украинский — в меню 12 игр нет русского текста (en — без кириллицы, uk — без ы/э/ъ/ё), на ru всё по-русски, fmGame передаёт язык'+(bad.length?' — '+bad.join(' ; '):'')+(errs.length?' / '+errs[0]:''));await ctx.close()}
 // 3. Контракты игр по сети
 // Язык по умолчанию: новая установка — английский, старые данные без st.lang — русский (ручная проверка: index.html, строка после чтения quest-v2)
 {const ctx=await b.newContext();await ctx.addInitScript(()=>{delete window.FM_LANG0});const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'index.html');await p.waitForTimeout(2500);
  const a=await p.evaluate(()=>[st.lang,document.documentElement.lang||'',/[А-Яа-яЁё]{4,}/.test((document.querySelector('.uxs')||{}).placeholder||'')]);
  await p.evaluate(()=>{localStorage.setItem('quest-v2',JSON.stringify({name:'Old',_v:2}))});await p.reload();await p.waitForTimeout(2500);
  const c=await p.evaluate(()=>st.lang||'ru');
  ok(a[0]==='en'&&!a[2]&&c==='ru'&&!errs.length,'Язык по умолчанию: новая установка — английский, старые данные — русский ('+a.join(',')+' / '+c+(errs.length?' / '+errs[0]:'')+')');await ctx.close()}
 {const ctx=await b.newContext(),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  const run=async(g,act)=>{await p.goto(URL+'__harness.html?g='+g);await p.waitForTimeout(800);await p.evaluate(()=>go());await p.waitForTimeout(400);const [A,B]=p.frames().slice(1);if(act)await act(A,B);await p.waitForTimeout(500);return p.evaluate(()=>LOG.filter(x=>x.m.fm==='net-send').map(x=>x.m.d))};
  let L=await run('chess',async A=>A.evaluate(()=>{const m=legal(S)[0];doMove(m)}));ok(L.some(d=>d.t==='mv'&&Number.isInteger(d.f)&&Number.isInteger(d.to)),'Контракт шахмат: ход {t:"mv", f, to}');
  L=await run('checkers',async A=>A.evaluate(()=>{const m=allMoves(b,turn)[0];doMove(m,turn)}));ok(L.some(d=>d.t==='mv'&&Number.isInteger(d.from)&&Array.isArray(d.path)),'Контракт шашек: ход {t:"mv", from, path, taken}');
  L=await run('morboy');ok(L.filter(d=>d.t==='fleet2'&&/^[0-9a-f]{64}$/.test(d.h)).length===2&&!L.some(d=>d.t==='fleet'),'Контракт морского боя: только отпечаток флота fleet2, сам флот не отправляется');
  L=await run('nardy',async(A,B)=>{const w=await A.evaluate(()=>cur===NET.me)?A:B;await w.evaluate(()=>playerRoll())});const t=L.map(d=>d.t).join(',');ok(/rc.*rb.*rr/.test(t),'Контракт нард: честный бросок rc → rb → rr ('+t+')');
  await p.goto(URL+'games/chess.html');const open1=await p.evaluate(()=>new Promise(r=>{const f=document.createElement('iframe');f.src='chess.html';addEventListener('message',e=>{if(e.data&&e.data.fm==='net-open')r(e.data)});f.onload=()=>f.contentWindow.netOpen();document.body.appendChild(f)}));
  ok(open1.g==='chess','Контракт игра → приложение: net-open с названием игры');ok(errs.length===0,'Контракты: нет ошибок'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 // 3b. Песочница игр (флаг gamebox): игра рисуется, сохранение живёт после выхода, quest-v2 недоступен
 {const {ctx,p,errs}=await open();await p.evaluate(()=>{localStorage.setItem('fm_flags','{"gamebox":true}');localStorage.setItem('fm_chess','{"m":"ai","l":1}')});
  const og=async()=>{await p.evaluate(()=>fmGame('cs-src','Шахматы'));await p.waitForTimeout(1200);return (await p.$('#tkw iframe')).contentFrame()};
  let F=await og();ok(await p.$eval('#tkw iframe',f=>f.getAttribute('sandbox'))==='allow-scripts','Песочница игр: iframe с sandbox="allow-scripts"');
  ok(await F.evaluate(()=>!!document.querySelector('canvas,table,button')&&LVL===1),'Песочница игр: шахматы отрисовались и прочитали своё сохранение');
  const sec=await F.evaluate(()=>{let a='',b='';try{parent.localStorage.length;a='open'}catch(e){a='blocked'}try{top.document.title;b='open'}catch(e){b='blocked'}return [a,b,localStorage.getItem('quest-v2')]});
  ok(sec[0]==='blocked'&&sec[1]==='blocked'&&sec[2]===null,'Песочница игр: нет доступа к данным приложения и quest-v2 ('+sec.join(',')+')');
  await F.evaluate(()=>localStorage.setItem('fm_chess','{"m":"ai","l":2}'));await p.waitForTimeout(200);await F.evaluate(()=>parent.postMessage({fmgs:1,k:'quest-v2',v:'x'},'*'));await p.waitForTimeout(200);
  await p.evaluate(()=>document.getElementById('tkx').click());F=await og();
  ok(await F.evaluate(()=>LVL===2)&&await p.evaluate(()=>localStorage.getItem('quest-v2')!=='x'),'Песочница игр: сохранение живёт после выхода, чужой ключ не записан');
  ok(errs.length===0,'Песочница игр: нет ошибок'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 // 3b2. Графика (gfx-js): нет :has() на html/body (только осознанное исключение у ссылок 📶), классы окон на <html>, кнопки схем не серые системные, морской фон на паузе под окном раздела, GFX.fps30 не чаще 30 кадров/с
 {const {ctx,p,errs}=await open({viewport:{width:390,height:844}});await p.evaluate(()=>{st.theme='sea';save()});await p.reload();await p.waitForTimeout(1500);
  const g=await p.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),H=document.documentElement,q=s=>document.querySelector(s),r={};
   const hs=[];const walk=L=>{for(const x of L){if(x.selectorText){x.selectorText.split(',').forEach(s=>{if(/:has\(/.test(s))hs.push(s.trim())})}else if(x.cssRules)walk(x.cssRules)}};
   for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}
   const okh=s=>/^a\[href\^="http"\]:has\(\s*>\s*b\s*\)/.test(s);r.has=hs.length>0&&hs.every(okh);r.hl=hs.filter(s=>!okh(s)).slice(0,3).join(' | ');
   const cv=q('#seacv');r.sea=!!cv;const px=()=>cv?cv.toDataURL('image/jpeg',.5):'';
   uxP.mtl.b.click();await w(250);r.cls=H.classList.contains('fmM')&&H.classList.contains('fmOv')&&getComputedStyle(q('#qab')).display==='none';
   const a1=px();await w(500);const a2=px();r.pause=!cv||a1===a2;
   mtlGo('cyl');await w(100);const th=[...document.querySelectorAll('#mtl button')].find(b=>/📖/.test(b.textContent)&&b.offsetParent);th&&th.click();await w(150);
   document.querySelectorAll('#mtl details').forEach(d=>{d.open=true;d.dispatchEvent(new Event('toggle'))});await w(250);
   const bs=[...document.querySelectorAll('#mtl .mtsb button,#mtl .mtqq button')].filter(b=>b.offsetParent);
   r.nb=bs.length;r.btn=bs.length>4&&bs.every(b=>{const c=getComputedStyle(b);return c.backgroundColor!=='rgb(239, 239, 239)'&&c.borderTopLeftRadius==='10px'});
   const dis=bs.find(b=>b.disabled);r.dis=!dis||getComputedStyle(dis).opacity==='0.45';
   const inp=q('#fmc input');if(inp){inp.focus();await w(30);r.in=H.classList.contains('fmIn');inp.blur();await w(30);r.in=r.in&&!H.classList.contains('fmIn')}else r.in=true;
   fmClose();await w(300);r.cls=r.cls&&!H.classList.contains('fmM')&&!H.classList.contains('fmOv');
   const b1=px();await w(700);r.run=!cv||px()!==b1;
   fmGame('cs-src','Шахматы');await w(600);r.game=H.classList.contains('fmFull')&&getComputedStyle(q('#lgb')).display==='none'&&getComputedStyle(q('#nvb')).display==='none';q('#tkx').click();await w(200);r.game=r.game&&!H.classList.contains('fmFull');
   let n=0;const t0=performance.now();await new Promise(res=>{const f=GFX.fps30(t=>{n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else res()});requestAnimationFrame(f)});
   r.fps=n;r.g=typeof GFX.ease==='function'&&GFX.ease(0)===0&&GFX.ease(1)===1&&Math.abs(GFX.ease(.5)-.5)<1e-9&&GFX.tw(2,4,.5)===3&&GFX.easeOut(1)===1&&!!q('#gfxGlow')&&!!q('#gfxSh')&&!!q('#gfxArr');
   return r});
  ok(g.has&&g.cls&&g.pause&&g.run&&g.btn&&g.dis&&g.in&&g.game&&g.g&&g.fps>=8&&g.fps<=34,'Графика: нет :has() на html/body, классы окон на <html>, кнопки схем в цветах темы, морской фон на паузе под окном, GFX.fps30 ('+JSON.stringify(g)+')');
  ok(errs.length===0,'Графика: нет ошибок'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 // 3c. Самообновление не перезапускает приложение, пока человек печатает (fmOtaBusy/fmOtaGo)
 {const {ctx,p,errs}=await open();
  await p.evaluate(()=>{const t=document.createElement('textarea');t.id='e2eota';document.body.prepend(t)});
  ok(await p.evaluate(()=>fmOtaBusy()===false),'Обновление: без набора текста переход разрешён');
  await p.focus('#e2eota');await p.keyboard.type('Пишу запись');
  ok(await p.evaluate(()=>fmOtaBusy()&&fmOtaGo(location.href.split('?')[0]+'?ota=1')===false),'Обновление: пока поле в фокусе, перезапуск отложен');
  await p.evaluate(()=>document.activeElement.blur());
  ok(await p.evaluate(()=>fmOtaBusy()===true&&document.getElementById('e2eota').value==='Пишу запись'),'Обновление: несохранённый текст в поле тоже откладывает перезапуск');
  ok(!p.url().includes('ota=1'),'Обновление: страница не перезагрузилась, текст на месте');
  await p.evaluate(()=>document.getElementById('e2eota').remove());
  await Promise.all([p.waitForURL(/ota=1/,{timeout:15000}),p.evaluate(()=>fmOtaGo(location.href.split('?')[0]+'?ota=1'))]);
  ok(p.url().includes('ota=1'),'Обновление: без набора текста новая версия включается');
  ok(errs.length===0,'Обновление: нет ошибок'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 // 3d. Новичок (nwb-js): мастер «Как это работает» (6 частей схемы, подпись меняется сразу), «Что сделать сейчас» в «Сегодня» (остальное свёрнуто), направление «Курса на берег» по должности,
 //     пример резюме (100 из 100, на языке резюме), воронка откликов (A s0, B s2, C s3, D s4 → отправил 4, ответили 3, собеседование 2, оффер 1, отказ 1), правка записи журнала ремонтов, категории в редакторе, уведомление в окне вверху
 {const {ctx,p,errs}=await open();await p.waitForTimeout(400);
  const r=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),o={},W=q('#uxw');window.confirm=()=>true;
   o.open=W.classList.contains('on');q('#uxw [data-k=na]').click();q('#uxw [data-uxw=next]').click();o.s2=/2\D+3/.test(q('#uxw .uxwt small').textContent)&&!!q('#uxw [data-uxw=how]');
   q('#uxw [data-uxw=how]').click();o.how=!!q('#nwbfg svg')&&NWBTEST.steps()===6&&/3\D+3/.test(q('#uxw .uxwt small').textContent);
   const c0=q('#nwbcp').textContent;q('#uxw [data-nwbs="1"]').click();o.step=NWBTEST.cur()===1&&q('#nwbcp').textContent!==c0&&/XP/.test(q('#nwbcp').textContent);
   q('#uxw [data-nwbs="-1"]').click();o.back=NWBTEST.cur()===0&&q('#nwbcp').textContent===c0;
   for(let i=0;i<9;i++)q('#uxw [data-nwbs="1"]').click();o.end=NWBTEST.cur()===5&&q('#uxw [data-nwbs="1"]').disabled&&W.classList.contains('on');
   q('#uxw [data-nwbs="0"]').click();o.rst=NWBTEST.cur()===0;
   q('#uxw [data-uxw=done]').click();o.done=!W.classList.contains('on')&&st.ux.ob===1&&st.ux.r==='na'&&st.prof==='na';
   uxWizard();o.again=!q('#uxw [data-uxw=how]')&&/1\D+2$/.test(q('#uxw .uxwt small').textContent);q('#uxw [data-uxw=next]').click();q('#uxw [data-uxw=done]').click();
   await w(50);const t=q('#tdy');o.now=t.classList.contains('nwbcl')&&!!q('#rtx .nwbn .nwbgo')&&getComputedStyle(q('#rtx .nwbn')).display!=='none';
   o.hid=[...t.children].filter(e=>e.tagName!=='H3'&&e.id!=='rtx').every(e=>getComputedStyle(e).display==='none')&&[...q('#rtx').children].filter(e=>!e.classList.contains('nwbn')).every(e=>getComputedStyle(e).display==='none');
   q('#rtx [data-nwb=tdy]').click();await w(30);o.exp=!t.classList.contains('nwbcl')&&!!q('#rtx .nwbn');q('#rtx [data-nwb=tdy]').click();await w(30);o.col=t.classList.contains('nwbcl');
   st.ret=Object.assign(st.ret||{},{sh:1});rtCard();o.off=!t.classList.contains('nwbcl')&&!q('#rtx .nwbn');delete st.ret.sh;rtCard();
   o.sh=shs().p===5;fmSetProf('me');o.sh2=shs().p===4;shs().u=1;shs().p=2;fmSetProf('na',1);o.sh3=shs().p===2;delete shs().u;shs().p=0;fmSetProf('na');o.sh4=shs().p===5;
   uxP.rz.b.click();await w(150);q('#rz [data-nwb=rzex]').click();await w(100);let v=st.cv;
   o.rz=v.exp[0].pos==='Второй помощник капитана'&&v.sk.length>=5&&v.cert.length>=3&&!/\[|\{/.test(v.sum+v.exp[0].b)&&/100/.test(q('#rzbq').textContent)&&!!q('#rz .nwbrz');
   q('#rz [data-rb="lang:en"]').click();await w(50);q('#rz [data-nwb=rzex]').click();await w(100);v=st.cv;
   o.rzen=v.exp[0].pos==='Second Officer'&&!/[А-Яа-яЁёІіЇїЄєҐґ]/.test(JSON.stringify([v.name,v.title,v.city,v.sum,v.exp,v.sk,v.edu,v.x,v.lng]))&&/100/.test(q('#rzbq').textContent);
   fmClose();st.ap=[];save();uxP.ap.b.click();if(window.apr)apr();await w(80);o.ap0=!!q('#ap .nwbap .poel')&&q('#ap .nwbap').dataset.k==='12,5,2,1,3';
   st.ap=[{c:'A',s:0,d:today},{c:'B',s:2,d:today},{c:'C',s:3,d:today},{c:'D',s:4,d:today}];save();apr();await w(80);
   o.ap=NWBTEST.apF().k==='4,3,2,1,1'&&q('#ap .nwbap').dataset.k==='4,3,2,1,1'&&!q('#ap .nwbap .poel')&&[...q('#ap .nwbap').querySelectorAll('.nwbr b')].map(b=>b.textContent).join()==='4,3,2,1,1';
   fmClose();st.rl=[{id:'r1',d:'2026-11-01',eq:'Pump 2',h:'3',pr:'Leak',cs:'Seal',fx:'Replaced'}];save();uxP.rlg.b.click();render();await w(50);
   q('#rlg [data-rl=ed]').click();o.rle=q('#rle').value==='Pump 2'&&q('#rlh').value==='3'&&q('#rlx').value==='Replaced'&&!!q('#rlg [data-rl=cn]');
   q('#rlg [data-rl=cn]').click();o.rlc=!q('#rlg [data-rl=cn]')&&q('#rle').value==='';
   q('#rlg [data-rl=ed]').click();q('#rle').value='Pump 3';q('#rlh').value='4,5';q('#rlg [data-rl=add]').click();
   o.rl=st.rl.length===1&&st.rl[0].id==='r1'&&st.rl[0].eq==='Pump 3'&&st.rl[0].h==='4.5'&&st.rl[0].fx==='Replaced'&&!q('#rlg [data-rl=cn]');
   fmClose();uxP.ed.b.click();await w(50);const k=q('#ed .nwbk');o.ed=!!k&&k.querySelectorAll('li').length===Object.keys(CAT).length&&/\+60 XP/.test(k.textContent)&&k.querySelector('summary').offsetHeight>=40;
   toast('t');await w(450);const tb=q('#toast').getBoundingClientRect();o.toast=tb.top<100&&tb.left<40;fmClose();
   return o});
  ok(Object.values(r).every(v=>v===true),'Новичок: мастер, Сегодня, берег, резюме, ремонты ('+JSON.stringify(r)+')');
  ok(errs.length===0,'Новичок: нет ошибок'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));await ctx.close()}
 /* 🧮 «Как посчитано» (how-js: fmHow, FMSYM). Ручной счёт примеров:
    закон Ома U = 230 В, R = 10 Ом: I = 230 / 10 = 23 А, P = 230² / 10 = 5290 Вт.
    смешивание (пример mix): V1 = 300 / 989.0 · 1000 = 303.3 м³, V2 = 100 / 940.0 · 1000 = 106.4 м³; ρ = 400 / 409.7 · 1000 = 976.3 кг/м³; ν = 297.8 сСт.
    Все инструменты с примером (MTX/ETX/PLX/SFX/CGX): «Заполнить примером» → ответ есть; если есть how — без NaN/undefined. Экран 320 px — ничего не вылезает. */
 {const {ctx,p,errs}=await open({viewport:{width:320,height:640},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const hw=await p.evaluate(async()=>{const r={},q=s=>document.querySelector(s),w=ms=>new Promise(z=>setTimeout(z,ms)),bad=h=>HOWTEST.bad(h);
   const t=HOWTEST.run();r.unit=t.steps===2&&t.sub===1&&t.sym.join(',')==='X,GM,KM,KG,ρ15,VCF'&&!t.bad&&!t.xss&&t.open&&HOWTEST.find('ΔU + UKC + Pmax').join(',')==='ΔU,UKC,Pmax'&&HOWTEST.find('Ucc, KGs, ρ1').length===0;
   r.dict=Object.keys(FMSYM).length>=60&&Object.values(FMSYM).every(x=>Array.isArray(x)&&x.length>=3&&x.slice(0,3).every(s=>typeof s==='string'&&s));
   /* все инструменты на обвязке MTK с примером */
   const sv={},all=[],withHow=[],badHow=[],errT=[];
   for(const R of ['MTX','ETX','PLX','SFX','CGX']){const X=window[R]||{};for(const k of Object.keys(X)){const x=X[k];if(!x||!x.D||!x.D.ex||typeof x.run!=='function')continue;
    if(!(k in sv))sv[k]=st[k]===undefined?null:JSON.stringify(st[k]);const ex=JSON.parse(JSON.stringify(x.D.ex));st[k]={p:'c',v:ex.v||{},r:ex.r||[],qa:{}};all.push(k);
    let a=null;try{a=x.run()}catch(e){errT.push(k+': '+String(e&&e.message||e).slice(0,60))}
    if(!a)errT.push(k+': нет ответа');else if(a.how){withHow.push(k);const h=fmHow(a.how,a.sym);if(!h||bad(h))badHow.push(k)}}}
   Object.keys(sv).forEach(k=>{if(sv[k]==null)delete st[k];else st[k]=JSON.parse(sv[k])});
   r.tools=all.length>=40;r.err=errT.join('; ');r.badHow=badHow.join(',');r.withHow=withHow.join(',');r.n=all.length;
   /* закон Ома в #ecl: подсказки под полями, блок есть, раскрывается, остаётся открытым после ввода */
   const so=localStorage.getItem('fm_ecl');if(window.uxP&&uxP.ecl)uxP.ecl.b.click();await w(300);const cb=q('#ecl [data-cal="ecl:om"]');if(cb)cb.click();await w(50);
   const set=(id,v)=>{const e=q('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};set('ec_om_u','230');set('ec_om_i','');set('ec_om_p','');set('ec_om_r','10');await w(50);
   let d=q('#eco_ecl details.fmhow');r.omHint=document.querySelectorAll('#ecl .mth').length>=4;r.om=!!d&&!d.open;
   if(d){d.querySelector('summary').click();await w(50);const tx=d.textContent;r.omOpen=d.open&&d.querySelectorAll('.fmhs>li').length===2&&/I = U \/ R/.test(tx)&&/= 23 А/.test(tx)&&/5290 Вт/.test(tx)&&!bad(d.innerHTML)&&/Обозначения/.test(tx);
    r.omW=d.getBoundingClientRect().right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth+1;set('ec_om_r','20');await w(50);const d2=q('#eco_ecl details.fmhow');r.omKeep=!!d2&&d2.open&&/11,5 А/.test(d2.textContent)}
   if(window.fmClose)try{fmClose()}catch(e){}if(so==null)localStorage.removeItem('fm_ecl');else localStorage.setItem('fm_ecl',so);
   /* смешивание топлив в #mtl */
   const sm=JSON.stringify({mtl:st.mtl||null,mix:st.mix||null});if(window.uxP&&uxP.mtl)uxP.mtl.b.click();await w(300);mtlGo('mix');const c=q('#mtl [data-mtp=c]');if(c)c.click();q('#mtl [data-mtex]').click();await w(60);
   d=q('#mtl #mto details.fmhow');r.mix=!!d&&!d.open;r.mixHint=document.querySelectorAll('#mtl small.mth.mthr').length>=3;
   if(d){d.querySelector('summary').click();await w(50);const tx=d.textContent;r.mixOpen=d.open&&d.querySelectorAll('.fmhs>li').length>=8&&/303[.,]3/.test(tx)&&/976[.,]3/.test(tx)&&/297[.,]8/.test(tx)&&/VBI/.test(tx)&&!bad(d.innerHTML);
    r.mixW=[...d.querySelectorAll('.fmhf,.fmhp,.fmhl')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)&&document.documentElement.scrollWidth<=innerWidth+1&&d.querySelector('summary').getBoundingClientRect().height>=40}
   if(window.fmClose)try{fmClose()}catch(e){}const o=JSON.parse(sm);['mtl','mix'].forEach(k=>{if(o[k])st[k]=o[k];else delete st[k]});save();
   return r});
  ok(Object.entries(hw).every(([k,v])=>k==='err'||k==='badHow'||k==='withHow'||k==='n'?(k==='err'||k==='badHow'?v==='':true):v===true)&&/mix/.test(hw.withHow)&&errs.length===0,'Как посчитано: fmHow и словарь обозначений, все инструменты с примером дают ответ, how без NaN/undefined, закон Ома и смешивание топлив раскрываются, 320 px ('+JSON.stringify(hw)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 /* 🧮 «Как посчитано»: электрика, механика и калькуляторы (ecl-js, fm4-js). Ручной счёт:
    sl: 60 Гц, 4 полюса: 120·60/4 = 1800 об/мин; при 1764 об/мин скольжение (1800−1764)/1800 = 2 %.
    rpm (clc): 60 Гц, 2 пары: 60·60/2 = 1800 об/мин. pf: P 80, Q 60: S = 100, cos φ = 0,8.
    Ручной пересчёт в node отдельно от приложения (rr 60 и 5,4545; rw 1,4 Ом; ti 50 МОм; mt 43,657 Н·м и КПД 82,3 %; tr 8,748/131,216 А; cc 69,152 квар; ab 3,456 ч; vy 3,472 сут; mv 975,39 кг/м³; vs 76,2 сСт и 134,4 °C; pm 11,68 кВт; ht 931,1 кВт; cy 392,7 л и 7068,6 кВт; co 153,6 кг) — числа в массиве ниже.
    ktr: 2020-01-01…2020-01-31, 3000 в месяц: дней 31 (включительно), в день 3000·12/365 = 98,63, за контракт 98,63·31 = 3057,53 ≈ 3 058. */
 {const {ctx,p,errs}=await open({viewport:{width:320,height:640},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const hx=await p.evaluate(async()=>{const r={},q=s=>document.querySelector(s),w=ms=>new Promise(z=>setTimeout(z,ms)),bad=h=>HOWTEST.bad(h);
   const V={ecl:{om:{u:230,r:10},rr:{r1:10,r2:20,r3:30},rc:{},rw:{l:100,a:2.5,t:20,i:10},vd:{u:24,a:1000,b:2000},ci:{c1:10,c2:20},ti:{r:100,t:30,u:440},pi:{a:500,b:800,c:2400},mt:{p:8,n:1750,u:440,i:15,c:0.85},sl:{f:60,n:1764},st:{i:50,k:6},tr:{s:100,a:6600,b:440},ts:{p:80,q:60},cc:{p:100,a:0.7,b:0.95,u:440,f:60},gp:{p:300,g1:200,g2:400},ab:{c:100,u:24,w:500,d:80,e:90,h:4}},
    mcl:{fc:{p:5000,s:180,h:24},vy:{a:1000,v:12,c:25,r:15,f:200},mv:{v:100,d:991,t:40},vs:{a:380,ta:50,b:35,tb:100,tx:80,vx:13},vk:{mu:300,r:900},pm:{q:100,h:30,r:1000,e:70},ht:{q:100,t:8,c:4.19,r:1000},cy:{d:500,s:2000,n:100,z:6,p:18,c:10},co:{p:8000,f:0.8,h:24,r:920}}};
   const K=CALTEST.keys();let n=0;const noHow=[],badH=[],noHint=[],noRes=[];
   for(const sec of ['ecl','mcl']){for(const k of K[sec]){n++;const v=V[sec][k];if(!v){noRes.push(k+':нет значений');continue}
    const a=CALTEST.full(sec,k,v);if(!a||!a.rows||!a.rows.length){noRes.push(k);continue}
    if(!Array.isArray(a.how)||!a.how.length||a.how.some(s=>!Array.isArray(s)||s.filter(x=>x!==''&&x!=null).length<3))noHow.push(k);
    else{const h=fmHow(a.how,a.sym);if(!h||bad(h))badH.push(k)}
    CALTEST.fields(sec,k).forEach(f=>{if(!f[1])noHint.push(k+'.'+f[0])})}}
   /* независимый ручной пересчёт (node без кода приложения) совпадает с ответом приложения */
   const near=(a,b)=>Math.abs(a-b)<=Math.max(2e-3,Math.abs(b)*2e-3);const badM=[];[['ecl','om',1,23],['ecl','om',3,5290],['ecl','rr',0,60],['ecl','rr',1,5.4545],['ecl','rc',0,1000],['ecl','rw',0,1.4],['ecl','rw',1,14],['ecl','rw',2,140],['ecl','vd',0,16],['ecl','ci',0,30],['ecl','ci',1,6.6667],['ecl','ti',0,50],['ecl','ti',1,1.44],['ecl','pi',0,1.6],['ecl','pi',1,3],['ecl','mt',0,43.657],['ecl','mt',2,82.332],['ecl','sl',0,1800],['ecl','sl',1,2],['ecl','st',0,300],['ecl','st',1,100],['ecl','tr',0,8.748],['ecl','tr',1,131.216],['ecl','tr',2,15],['ecl','ts',2,100],['ecl','ts',3,0.8],['ecl','cc',0,69.152],['ecl','cc',1,947.476],['ecl','cc',2,315.825],['ecl','cc',3,187.451],['ecl','cc',4,138.122],['ecl','gp',0,100],['ecl','gp',1,200],['ecl','gp',2,50],['ecl','ab',0,3.456],['ecl','ab',1,115.741],['mcl','fc',2,900],['mcl','fc',3,21.6],['mcl','vy',0,3.472],['mcl','vy',1,86.806],['mcl','vy',2,99.826],['mcl','vy',3,8],['mcl','vy',4,2304],['mcl','mv',0,975.392],['mcl','mv',1,97.539],['mcl','vs',0,76.231],['mcl','vs',1,134.448],['mcl','vk',0,333.333],['mcl','pm',1,8.175],['mcl','pm',2,11.679],['mcl','ht',0,931.111],['mcl','cy',0,392.699],['mcl','cy',1,2356.194],['mcl','cy',2,6.667],['mcl','cy',3,40.27],['mcl','cy',4,7068.583],['mcl','co',0,153.6],['mcl','co',1,166.957]].forEach(([s,k,i,e])=>{const a=CALTEST.full(s,k,V[s][k]);if(!a.rows||!near(a.rows[i][2],e))badM.push(k+'['+i+']')});r.manBad=badM.join(',');
   r.n=n===25;r.noRes=noRes.join(',');r.noHow=noHow.join(',');r.badH=badH.join(',');r.noHint=noHint.join(',');
   /* обороты: «число полюсов», 4 полюса = 2 пары, 120·60/4 = 1800 */
   const s=CALTEST.full('ecl','sl',{n:1764});r.sl=s.rows[0][2]===1800&&Math.abs(s.rows[1][2]-2)<1e-9&&/1800/.test(JSON.stringify(s.how))&&/2 пар/.test(JSON.stringify(s.how));
   /* калькуляторы ЭМ */
   const sc=localStorage.getItem('fm_clc'),set=(id,v)=>{const e=q('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};
   const tab=async t=>{const b=q('#clc [data-cl="'+t+'"]');if(b)b.click();await w(60)};
   const chk=async(t,vals,re,steps)=>{await tab(t);for(const [id,v] of Object.entries(vals))set(id,v);await w(60);const d=q('#clo details.fmhow');if(!d)return false;
    const hint=document.querySelectorAll('#clc .mth').length>=2;d.querySelector('summary').click();await w(40);const tx=d.textContent;
    return hint&&d.open&&d.querySelectorAll('.fmhs>li').length>=steps&&re.test(tx)&&!bad(d.innerHTML)&&d.getBoundingClientRect().right<=innerWidth+1};
   r.clMot=await chk('mot',{cl_mp:'10',cl_mu:'440',cl_mc:'0.85',cl_me:'90'},/17[,.][12]/,3);
   r.clPf=await chk('pf',{cl_pp:'80',cl_pq:'60'},/100/,2);
   r.clCab=await chk('cab',{cl_ki:'100',cl_kl:'30',cl_ku:'440',cl_kd:'5',cl_kf:'0.85'},/0,7/,3);
   r.clRpm=await chk('rpm',{cl_rf:'60',cl_rp:'2',cl_rn:'1764'},/1800/,2);
   r.clRpmTxt=/4 полюса = 2 пары/.test(q('#clc').textContent);
   r.clKeep=await(async()=>{const d=q('#clo details.fmhow');if(!d||!d.open)return false;set('cl_rn','1700');await w(60);const d2=q('#clo details.fmhow');return !!d2&&d2.open&&/1800/.test(d2.textContent)})();
   if(sc==null)localStorage.removeItem('fm_clc');else localStorage.setItem('fm_clc',sc);
   /* «До дома» */
   const so=JSON.stringify({kt:st.kt||null,fam:st.fam||null});st.kt={a:'2020-01-01',b:'2020-01-31',s:'3000',c:'$',p:'20'};st.fam=st.fam||{};st.fam.d='2020-01-31';save();render();await w(100);
   const dk=q('#ktr details.fmhow');r.kt=!!dk&&!dk.open&&document.querySelectorAll('#ktr .mth').length>=4;
   if(dk){dk.querySelector('summary').click();await w(40);const tx=dk.textContent;r.ktOpen=dk.open&&/31/.test(tx)&&/98,63/.test(tx)&&/3 058/.test(tx)&&!bad(dk.innerHTML)&&dk.getBoundingClientRect().right<=innerWidth+1}
   const o=JSON.parse(so);if(o.kt)st.kt=o.kt;else delete st.kt;if(o.fam)st.fam=o.fam;else delete st.fam;save();
   return r});
  ok(Object.entries(hx).every(([k,v])=>k==='manBad'||k==='noRes'||k==='noHow'||k==='badH'||k==='noHint'?v==='':v===true)&&errs.length===0,'Как посчитано: электрика и калькуляторы (ECL/MCL — how без NaN и подсказка у каждого поля, обороты 4 полюса = 2 пары, «Калькуляторы ЭМ», «До дома») ('+JSON.stringify(hx)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}

 /* 🧮 «Как посчитано», часть B: механик и электромеханик. Для каждого инструмента после «Заполнить примером» (D.ex) run() даёт how ≥ 2 шагов без NaN/undefined,
    и ключевое число (посчитанное вручную в node отдельно от кода приложения) встречается в шагах. Ручной счёт примеров:
    tnk: поправка −3,6 и +1,7 см → 150,1 см; V = 246,24 м³; α15 = 6,810e-4, VCF 0,9760; V15 = 240,33 м³; m = 237,90 т. cyl: средняя Pmax = 149,8 бар; kP = 83,12 кВт/бар. slp: Vп = 16,00 уз; P = 7021 кВт.
    hex: Qг = 3142,5, Qх = 3108,9 кВт; LMTD = 6,25 °C; U = 4170 Вт/м²·К. pmp: Q = 312,2 м³/ч, H = 24,42 м, P = 29,58 кВт. sep: ρt = 928,1, ρв = 959,8, Δρ = 31,7 кг/м³.
    sfc: SFOC = 182,3 → 177,3 г/кВт·ч. sta: t0 = 50,8 мин, Δp = 1,52 бар, 13 пусков. oil: вязкость +10,0 %. bw: OH = 2·180 − 240 = 120; продувка 2,56 %, 3,09 м³.
    gpar: P = 1730 кВт, Q = 1240 кВАр, S = 2128 кВА, cos φ = 0,813; синхронизация Δf = +0,10 Гц, T = 10,0 с. gnd: Uф = 254 В, I = 5,08 мА. mst: Iн = 144,4 А, Iп = 1011 А, ΔU = 15,6 %, Mэ = 1,57 Mн.
    ebat: C = 630 Ач, запас 4,7 %, Cп = 380 Ач, заряд 7,1 ч. sel: Iкз = 3 кА, запас пары 0,30 − 0,10 = 0,20 с. */
 {const {ctx,p,errs}=await open({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const hb=await p.evaluate(async()=>{const r={bad:[],few:[],miss:[],none:[]};
      const spec=[['tnk','MTX','237.90'],['cyl','MTX','149.8'],['slp','MTX','16.00'],['hex','MTX','6.25'],['pmp','MTX','312.2'],['sep','MTX','31.7'],['sfc','MTX','177.3'],['sta','MTX','50.8'],['oil','MTX','+10.0'],['bw','MTX','120'],
    ['gpar','ETX','1730'],['gnd','ETX','5.08'],['mst','ETX','15.6'],['ebat','ETX','630'],['sel','ETX','0.20']];
   const sv={};
   const one=(R,k,want,mode)=>{const x=(window[R]||{})[k];if(!x||!x.D||!x.D.ex){r.none.push(k);return}
    if(!(k in sv))sv[k]=st[k]===undefined?null:JSON.stringify(st[k]);const ex=JSON.parse(JSON.stringify(x.D.ex));if(mode){ex.v=Object.assign({},ex.v,{m:mode})}st[k]={p:'c',v:ex.v||{},r:ex.r||[],qa:{}};
    let a=null;try{a=x.run()}catch(e){r.bad.push(k+': '+e.message)}
    if(!a||!a.how){r.none.push(k+(mode||''));return}
    if(a.how.length<2)r.few.push(k);const h=fmHow(a.how,a.sym);if(!h||HOWTEST.bad(h))r.bad.push(k);
    const tx=a.how.map(s=>s.map(z=>Array.isArray(z)?z[0]:z).join(' ')).join(' ').replace(/\s+/g,' ');
    if(tx.indexOf(want)<0)r.miss.push(k+'('+want+')')};
   for(const [k,R,w] of spec)one(R,k,w);
   one('ETX','gpar','10.0','s');
   Object.keys(sv).forEach(k=>{if(sv[k]==null)delete st[k];else st[k]=JSON.parse(sv[k])});
   /* bw: щёлочность M видна в таблице ответа */
   const bw=MTX.bw;if(bw){st.bw={p:'c',v:JSON.parse(JSON.stringify(bw.D.ex.v)),r:[],qa:{}};const a=bw.run();r.bwM=!!a&&/M/.test(a.h)&&a.h.indexOf('240')>=0;delete st.bw}
   return r});
  ok(!hb.bad.length&&!hb.few.length&&!hb.miss.length&&!hb.none.length&&hb.bwM&&errs.length===0,'Как посчитано, часть B: механик и электромеханик ('+JSON.stringify(hb)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 /* 🧮 «Как посчитано: палуба и груз» (часть C). Ручной счёт примеров:
    wov (12 уз, Δ 60°, R 0,5, задержка 30 с, XTL 1,5 кбт): ROT = 0,955·12/0,5 = 22,9; a = 0,5·tg30° = 0,289; d = 0,289 + 0,1 = 0,39 мили; τ = 0,15/(12·sin60°)·3600 = 52 с.
    lrg (h 15, H 25, Dn 22): 2,08·(√15 + √25) = 18,46 мили. dlc (пример): момент строки 600·(−70 − 2) = −43200 т·м, Σw = 1750 т, M = −5800 т·м, Δt = −5800/620 = −9,4 см.
    hvn: точка росы в трюме (24 °C, 75 %) = 19,3 °C. mor: F ветра = 0,5·1,225·1·3000·20²/1000 = 735 кН. Все 18 примеров независимо пересчитаны в node без кода приложения (wov, lrg, pix, avd, tzn, eta, ecd, wsl, mml, rdr, dlc, lsh, bwe, hvn, lrt, icg, mor, tkb) — числа в how совпали.
    tkb: V = 258,00 м³. ecd: SD = 9,5 + 0,8 + 0,95 = 11,25 м. tzn: пояс +4. lrt: T = (30000 + 4200)/2700 = 12 ч 40 мин. */
 {const {ctx,p,errs}=await open();
  const hc=await p.evaluate(()=>{const r={},bad=h=>HOWTEST.bad(h),KS=['wov','lrg','pix','avd','tzn','eta','ecd','wsl','mml','rdr','dlc','lsh','bwe','hvn','lrt','icg','mor','tkb'],T={},E=[],NB=[],sv={};
   for(const k of KS){let x=null;for(const R of ['PLX','CGX']){if(window[R]&&window[R][k])x=window[R][k]}
    if(!x||!x.D||!x.D.ex||typeof x.run!=='function'){E.push(k+': нет инструмента');continue}
    sv[k]=st[k]===undefined?null:JSON.stringify(st[k]);const ex=JSON.parse(JSON.stringify(x.D.ex));st[k]={p:'c',v:ex.v||{},r:ex.r||[],qa:{}};
    let a=null;try{a=x.run()}catch(e){E.push(k+': '+String(e&&e.message||e).slice(0,50));continue}
    if(!a){E.push(k+': нет ответа');continue}
    if(!Array.isArray(a.how)||a.how.length<2){NB.push(k+': шагов '+(a.how&&a.how.length));continue}
    const h=fmHow(a.how,a.sym);if(!h||bad(h)||!/fmhow/.test(h))NB.push(k+': NaN/undefined');
    T[k]=h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');T[k+'#h']=String(a.h||'')}
   Object.keys(sv).forEach(k=>{if(sv[k]==null)delete st[k];else st[k]=JSON.parse(sv[k])});
   r.err=E.join('; ');r.nb=NB.join('; ');
   r.wov=/22[.,]9/.test(T.wov)&&/0[.,]39 мили/.test(T.wov)&&/52 с/.test(T.wov);
   r.lrg=/18[.,]46/.test(T.lrg);
   r.dlc=/−43200/.test(T.dlc)&&/−5800/.test(T.dlc)&&/-?9[.,]4/.test(T.dlc)&&/ΔTк/.test(T.dlc)&&/момент относительно F w·\(LCG − LCF\)/.test(T['dlc#h'])&&!/момент\s*<[^>]*>\s*[−+]?\d/.test(T['dlc#h']);
   r.hvn=/19[.,]3/.test(T.hvn)&&/ln\(75 \/ 100\)/.test(T.hvn);
   r.mor=/735[.,]0/.test(T.mor)&&/WLL/.test(T.mor)&&/MBL/.test(T.mor)&&/Cw/.test(T.mor)&&/Cc/.test(T.mor);
   r.tkb=/258[.,]00/.test(T.tkb)&&/c = −t · x \/ LBP/.test(T.tkb);
   r.ecd=/11[.,]25/.test(T.ecd);r.tzn=/UTC\+4/.test(T.tzn);r.lrt=/12 ч 40 мин/.test(T.lrt);
   r.wsl=/Fn =/.test(T.wsl)&&/Cβ/.test(T.wsl)&&/C ?Form/.test(T.wsl);
   r.eta=/CTS/.test(T.eta)&&/SOG/.test(T.eta)&&/x = C · sin/.test(T.eta);
   r.lsh=/MSL/.test(T.lsh)&&/1,5/.test(T.lsh);
   return r});
  ok(hc.err===''&&hc.nb===''&&Object.entries(hc).every(([k,v])=>k==='err'||k==='nb'||v===true)&&errs.length===0,'Как посчитано: палуба и груз — у 18 инструментов есть how (≥ 2 шага, без NaN/undefined), числа сходятся, подпись момента в «Осадке после погрузки» ('+JSON.stringify(hc)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 /* 🧮 «Как посчитано: штурман и безопасность» (hws-js). После «Заполнить примером» под ответом — ровно один блок fmHow (data-hws), без NaN/undefined,
    после перерисовки не дублируется и остаётся открытым. Числа сверены с независимым ручным пересчётом (node, без кода приложения):
    CPA (свой 0°/12 уз; 40°/8,0 → 41,5°/7,0 за 6 мин): TCPA 40,3 мин, CPA 1,44 мили, цель 302,0° / 5,9 уз.
    Течение (ПУ 90°, 12 уз, течение в 180° 2 уз, дрейф 3° левого): β = arcsin(−2/12) = −9,6°, ПУα 80,4°, ИК 77,4°, SOG 11,8 уз.
    Счисление (41°00′N 29°00′E, ИК 45°, 12 уз × 5 ч = 60 миль): Δφ 42,4′, Δλ 56,5′ → 41°42,4′ N 29°56,5′ E.
    Курс и расстояние (41°00′N 29°00′E → 44°30′N 33°30′E): Δψ 286,1′, K 43,3°, q = 210/286,1 = 0,7340, S = √(210² + (0,734·270)²) = 288,8; ортодромия 288,7, K0 41,8°.
    Прилив (06:10 0,6 м → 12:25 4,2 м, на 09:00): T 375 мин, h = 0,6 + 3,6·(1 − cos(π·170/375))/2 = 2,14 м, UKC 8,0 + 2,14 − 9,0 = 1,14 м.
    Крюйс-пеленг 30°/60°, 12 уз, 15 мин: S 3,00, D2 3,00, траверз 2,60 мили. Вертикальный угол 0°30′ на 60 м: 6875 м = 3,71 мили. Горизонт e 15 м: 8,1, ориентир 60 м — 24,2 мили.
    Переход Батуми → Стамбул: Δφ −38,0′, Δλ −759,0′, Δψ −50,6′, K 266,2°, q 0,7509, S 571,2 мили (47,60 ч при 12 уз); ортодромия 570,7, K0 270,4°.
    Ветер (курс 90°, 12 уз, видимый 30° правого 20 уз): W = (17,32; −10,00) − (12; 0) = (5,32; −10,00) → с 152,0°, 11,3 уз = 5,8 м/с; обратно 152°/11,3 → с 120,0°, 20,0 уз.
    Компас: КК 120°, d +3,5°, δ −1,5° → МК 118,5°, ИК 122,0°, ΔК +2,0°; ИП 45° КП 42° → ΔК +3,0°, δ −0,5°. Гирокомпас: 120° − 1° = 119°, ΔК = 119 − 117,5 = +1,5°.
    Секстан Hs 35°20,0′, i +1,0′, e 15 м: dip −6,8′, h 35°14,2′, R −1,4′ (SD и параллакс — по дате).
    Остойчивость: KG = 30000 / 5500 = 5,455, GM 1,045, ΣFSM = 1,025·10·8³/12 + 112,67 = 550,0, GG′ 0,100, GM′ 0,945, tg θ = 500/(5500·0,945) = 0,0962 (5,5°), C 0,3789, GM по качке 1,021, GZ30 = 3,1 − 5,555·0,5 = 0,323.
    Драфт-сюрвей начальный: Fp 4,100, Ap 6,983, MMM 5,503, Δ 24365,0, LCF 3,098, 1-я 232,3, 2-я 31,2, Δρ = 24628,5·1,018/1,025 = 24460,3, чистое 8221,3;
    конечный: MMM 10,672, Δ 48330,2, 1-я 11,7, 2-я 0,6, Δρ 48083,1, чистое 46513,1.
    Человек за бортом (12 уз, Dт 600 м, 70 %, 1 мин): Vм 370,4, Vп 259,3 м/мин, Вильямсон 2π·300/259,3 + 970,4/370,4 = 9,9 мин; квадрат S 0,5, 8 галсов: 10,00 мили, 50 мин.
    Выживание (8 °C, жилет, 20 чел., 2 раненых, 37,5 л, 250 000 кДж): t0 = e^(ln 1,5 + 0,6·ln 2) = 2,27 ч, ×1,5 = 3,4 ч; вода 1 + 36,5/10 = 4,7 сут; пища 6,3 сут. */
 {const {ctx,p,errs}=await open();
  const hd=await p.evaluate(async()=>{const r={},q=s=>document.querySelector(s),w=ms=>new Promise(z=>setTimeout(z,ms||40)),bad=h=>HOWTEST.bad(h);
   const K=['shn','sno','psg','twd','cpc','ukc','cgo','stb','dsv','sfm','srv'],sv={};K.forEach(k=>sv[k]=st[k]===undefined?null:JSON.stringify(st[k]));
   const one=sel=>{const a=document.querySelectorAll(sel+' details.fmhow[data-hws]');return a.length===1&&!bad(a[0].innerHTML)?a[0].textContent:'×'+a.length};
   if(window.uxP&&uxP.shn)uxP.shn.b.click();await w(200);
   const C=[['cpa','',[/40 мин/,/1,44 мили/,/5,9 уз/]],['cur','',[/−9,6°/,/80,4°/,/77,4°/,/11,8 уз/]],['dr','np',[/42,4′/,/56,5′/,/41°42,4′ N/]],['dr','cd',[/286,1′/,/43,3°/,/0,7340/,/288,8 мили/,/288,7/,/41,8°/]],
    ['tide','',[/375 мин/,/2,14 м/,/1,14 м/]],['lmk','kp',[/12,0·15 \/ 60/,/3,00 мили/,/2,60 мили/]],['lmk','va',[/6875 м/,/3,71 мили/]],['lmk','vis',[/8,1 мили/,/24,2 мили/]],
    ['cmp','conv',[/118,5°/,/120,0°/,/\+2,0°/]],['cmp','brg',[/\+3,0°/,/−0,5°/]],['sxt','ho',[/−6,8′/,/35°14,2′/,/−1,4′/]]];
   for(const [k,m,re] of C){st.shn.t=k;st.shn.m=st.shn.m||{};st.shn.m[k]=m;(st.sno=st.sno||{}).p=st.sno.p||{};st.sno.p[k]='c';shnGo(k);await w();const e=q('#shn [data-snoex]');if(e)e.click();await w();
    const t=one('#shn');r[k+(m?'/'+m:'')]=re.every(x=>x.test(t))||t.slice(0,160)}
   /* перерисовка: блок один и остаётся открытым */
   st.shn.t='cpa';st.shn.m.cpa='';shnGo('cpa');await w();q('#shn [data-snoex]').click();await w();let d=q('#shn details.fmhow[data-hws]');d.querySelector('summary').click();await w();shnR();await w();shnR();await w();
   r.keep=document.querySelectorAll('#shn details.fmhow[data-hws]').length===1&&q('#shn details.fmhow[data-hws]').open&&!q('#shn #sno .sno details.fmhow');
   for(const k of ['psg','twd']){shnGo(k);const b=q('#shn [data-snt='+k+']');if(b)b.click();(st[k]=st[k]||{}).p='c';shnR();await w();q('#shn #snxw [data-nxex]').click();await w();
    let t=one('#shn #nxo');r[k]=(k=='psg'?[/−38,0′/,/−759,0′/,/−50,6′/,/266,2°/,/0,7509/,/571,2 мили/,/47,60 ч/]:[/\(5,32; −10,00\)/,/152,0°, 11,3 уз = 5,8 м\/с/,/= 4/]).every(x=>x.test(t))||t.slice(0,160);
    if(k=='psg'){st.psg.m='g';shnR();await w();t=one('#shn #nxo');r.psgG=[/570,7 мили/,/270,4°/].every(x=>x.test(t))||t.slice(0,160)}
    if(k=='twd'){st.twd.m='i';st.twd.v.dt='152';st.twd.v.vt='11.3';shnR();await w();t=one('#shn #nxo');r.twdI=/120,0°, 20,0 уз/.test(t)||t.slice(0,160)}}
   shnGo('ukc');let b=q('#shn [data-snt=ukc]');if(b)b.click();(st.ukc=st.ukc||{}).p='c';shnR();await w();r.ukcH=document.querySelectorAll('#shn small.mth').length>=4;
   shnGo('cpc');b=q('#shn [data-snt=cpc]');if(b)b.click();(st.cpc=st.cpc||{}).p='c';st.cpc.m='gyr';shnR();await w();q('#shn [data-cpex]').click();await w();
   r.cpcH=document.querySelectorAll('#shn small.mth').length>=2;let t=one('#shn #cpo');r.cpc=/119,0°/.test(t)&&/\+1,5°/.test(t)||t.slice(0,160);
   if(window.fmClose)try{fmClose()}catch(e){}await w(100);
   if(window.uxP&&uxP.cgo)uxP.cgo.b.click();await w(200);(st.cgo=st.cgo||{}).t='stb';(st.stb=st.stb||{}).p='c';st.stb.m='ld';cgoR();await w();q('#cgo [data-sbex]').click();await w();
   r.stbH=document.querySelectorAll('#cgo small.mth').length>=1;
   const SB={ld:[/2000,0 \+ 3000,0 \+ 500,0/,/30000,0 \/ 5500,0/,/5,455 м/,/1,045 м/],fs:[/550,0 \/ 5500,0/,/0,945 м/,/5,555 м/],hl:[/0,0962/,/5,5°/],rp:[/0,3789/,/1,021 м/],gz:[/0,323 м/]};
   for(const m in SB){st.stb.m=m;cgoR();await w();t=one('#cgo #sbo');r['stb/'+m]=SB[m].every(x=>x.test(t))||t.slice(0,160)}
   st.cgo.t='dsv';(st.dsv=st.dsv||{}).p='c';cgoR();await w();q('#cgo [data-dvex]').click();await w();r.dsvH=document.querySelectorAll('#cgo small.mth').length>=4;
   const DV={i:[/Fp 4,100, Ap 6,983/,/5,503 м/,/3,098/,/232,3 т/,/31,2 т/,/\(24365,0 \+ 232,3 \+ 31,2\)/,/24460,3 т/,/8221,3 т/],f:[/10,672 м/,/11,7 т/,/0,6 т/,/48083,1 т/,/46513,1 т/]};
   for(const m in DV){st.dsv.m=m;cgoR();await w();t=one('#cgo #dvo');r['dsv/'+m]=DV[m].every(x=>x.test(t))||t.slice(0,160)}
   if(window.fmClose)try{fmClose()}catch(e){}await w(100);
   /* безопасность: how из calc (MTK.tool) */
   const hs=(k,m)=>{const x=SFX[k],ex=JSON.parse(JSON.stringify(x.D.ex));st[k]={p:'c',v:ex.v||{},r:ex.r||[],qa:{}};if(m)st[k].v.m=m;const a=x.run();if(!a||!a.how||a.how.length<2)return'нет how';const h=fmHow(a.how,a.sym);if(bad(h))return'NaN';
    const e=document.createElement('div');e.innerHTML=h;return e.textContent};
   t=hs('sfm');r.sfm=[/370[.,]4 м\/мин/,/259[.,]3 м\/мин/,/9[.,]9 мин/].every(x=>x.test(t))||t.slice(0,160);
   t=hs('sfm','s');r.sfmS=[/10[.,]00 мили/,/50 мин/].every(x=>x.test(t))||t.slice(0,160);
   t=hs('srv');r.srv=[/2[.,]27 ч/,/3[.,]4 ч/,/4[.,]7 сут/,/6[.,]3 сут/].every(x=>x.test(t))||t.slice(0,160);
   K.forEach(k=>{if(sv[k]==null)delete st[k];else st[k]=JSON.parse(sv[k])});save();
   return r});
  ok(Object.values(hd).every(v=>v===true)&&errs.length===0,'Как посчитано: штурман и безопасность — один блок без NaN у 8 старых инструментов, перехода и ветра, не дублируется и остаётся открытым, числа как в ручном счёте, подсказки у остойчивости, сюрвея, поправки компаса и UKC, how у «Человека за бортом» и «Выживания» ('+JSON.stringify(hd)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 /* 🧮 «Как посчитано у всех». 1) Каждый инструмент реестров MTX, ETX, PLX, SFX, CGX с примером (D.ex): run() даёт how ≥ 1 шага без NaN/undefined/Infinity,
    и после открытия инструмента блок .fmhow реально стоит под ответом. Новый инструмент без how этот тест не пройдёт. Не расчёты (исключены): sfr — текст сигнала
    бедствия по шаблону, fxt — викторина «чем тушить»; без D.ex (pss — чек-лист PSC, mus — расписание по тревогам, stb/dsv — свои вкладки, проверены в части C).
    SNX (вкладки «Инструментов штурмана») — часть D, ECL/MCL — тест «электрика и калькуляторы» (там каждый расчёт и счётчик 25).
    2) Разделы вне реестров (hwe-js). Ручной счёт (node, отдельно от приложения):
    «Расчёты»: 1 морская миля = 1 · 1852 / 1 = 1852 м; 240 миль / 12 уз = 20 ч, топливо 20 · 20 / 24 = 16,67 т; P = √3 · 440 · 100 · 0,8 / 1000 = 60,968 кВт, S = 76,210 кВА; I = 220 / 10 = 22 А; 100 °C = 212 °F.
    «Часы отдыха» (работа 08–12 и 20–24 оба дня): отдых 24 − 8 = 16 ч, периоды 8 + 8, подряд 4 ч, всё 🟢.
    «Деньги»: баланс 3000 − 1200 = 1800; накоплено 5000 + 1800 = 6800 = 34 % от 20 000; темп 1800 / 3 = 600 в мес.; ⌈13 200 / 600⌉ = 22 мес.
    «Зал» (75 кг, 178 см, 30 лет, м., k 1,55): BMR = 750 + 1112,5 − 150 + 5 = 1717,5; 1717,5 · 1,55 = 2662,1 → 2660 ккал; белки 135, жиры round(67,5) = 68; углеводы (2660 − 540 − 612) / 4 = 377 г; вода 0,033 · 75 = 2,475 → 2,5 л = 10 стаканов.
    Уровень: 275 XP = 100 + 150 + 25 → уровень 3, 25 / 200. Штраф за квест 5 XP: ⌈2,5⌉ = 3. Серия 8 дн. с наградами 3 и 7: 30 + 70 = 100 XP, до 14 дн. ещё 6. «Где я побывал»: 3 · 20 + 2 · 5 = 70 XP. */
 {const {ctx,p,errs}=await open({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const ha=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const r={tools:0,noHow:[],bad:[],noDom:[],err:[],sec:{}};
   const EXCL=['sfr','fxt'];
   const REG=[['MTX','mtl','mtxw',k=>mtlGo(k)],['ETX','etl','etxw',k=>etlGo(k)],['PLX','pln','plxw',k=>plnGo(k)],['SFX','sft','sfxw',k=>sftGo(k)],['CGX','cgo','cgxw',k=>{st.cgo=st.cgo||{};st.cgo.t=k;cgoR()}]];
   for(const [R,sec,w,go] of REG){const X=window[R]||{};if(!Object.keys(X).length){r.err.push(R+': пусто');continue}
    if(uxP[sec])uxP[sec].b.click();await W(200);
    for(const k of Object.keys(X)){const x=X[k];if(!x||!x.D||!x.D.ex||EXCL.indexOf(k)>=0)continue;r.tools++;
     const ex=JSON.parse(JSON.stringify(x.D.ex));st[k]={p:'c',v:ex.v||{},r:ex.r||[],qa:{}};
     let a=null;try{a=x.run()}catch(e){r.err.push(k+': '+e.message);continue}
     if(!a||!Array.isArray(a.how)||!a.how.length){r.noHow.push(k);continue}
     const h=fmHow(a.how,a.sym,a.howT);if(!h||HOWTEST.bad(h)||/NaN|undefined|Infinity/.test(JSON.stringify(a.how)))r.bad.push(k);
     try{go(k)}catch(e){r.err.push(k+' go: '+e.message)}await W(30);
     const box=document.getElementById(w),d=box&&box.querySelector('.fmhow');if(!d||HOWTEST.bad(d.outerHTML))r.noDom.push(k)}
    if(window.fmClose)fmClose();await W(150)}
   const S=r.sec,tx=e=>e?e.textContent.replace(/\s+/g,' '):'',set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
   /* «🧮 Расчёты» */
   uxP.cvm.b.click();await W(250);const c=document.getElementById('cvm');
   S.cvU=/1 · 1852 \/ 1/.test(tx(c.querySelector('.fmhow')))&&/1852 м/.test(tx(c.querySelector('.fmhow')));
   c.querySelector('[data-cvt="v"]').click();await W(80);set('cvd','240');set('cvs','12');set('cvq','20');await W(120);
   S.cvV=/240 \/ 12/.test(tx(c.querySelector('.fmhow')))&&/16[.,]66667 т/.test(tx(c.querySelector('.fmhow')))&&/20 ч 0 мин/.test(tx(c.querySelector('.fmhow')));
   c.querySelector('[data-cvt="e"]').click();await W(80);set('cvi','100');set('cvou','220');set('cvor','10');await W(120);const ce=tx(c.querySelector('.fmhow'));
   S.cvE=/60[.,]96819 кВт/.test(ce)&&/76[.,]21024 кВА/.test(ce)&&/220 \/ 10/.test(ce)&&/22 A/.test(ce)&&!/широта/.test(ce);
   c.querySelector('[data-cvt="u"]').click();await W(80);const cs=document.getElementById('cvc');cs.value='Температура';cs.dispatchEvent(new Event('change',{bubbles:true}));await W(80);set('cvx','100');await W(120);
   S.cvT=/212 °F/.test(tx(c.querySelector('.fmhow')));if(window.fmClose)fmClose();await W(150);
   /* «🕐 Часы отдыха»: «Как решено» и раскрытый блок остаётся раскрытым после перерисовки */
   st.rh=st.rh||{};st.rh[rhA(today,-1)]='000000001111000000001111';st.rh[today]='000000001111000000001111';save();uxP.rh.b.click();await W(200);rhD=today;rhr();await W(50);
   let rd=document.querySelector('#rh details.fmhow');const rt=tx(rd);S.rh=!!rd&&/Как решено/.test(rt)&&/24 − 8/.test(rt)&&/8 \+ 8 ч/.test(rt)&&/4 ч 🟢/.test(rt)&&!HOWTEST.bad(rd.outerHTML);
   rd.open=true;rd.dispatchEvent(new Event('toggle'));await W(30);rhr();await W(30);rd=document.querySelectorAll('#rh details.fmhow');S.rhKeep=rd.length===1&&rd[0].open;if(window.fmClose)fmClose();await W(150);
   /* «💰 Деньги» */
   st.fn={c:'USD',e:[{id:'a',d:today,t:'in',c:'x',a:3000},{id:'b',d:today,t:'out',c:'y',a:1200}],g:{n:'Дом',a:20000,s:5000}};save();uxP.fnm.b.click();await W(200);fnr();await W(50);
   const ft=tx(document.querySelector('#fnm .fmhow'));S.fn=/3 000 USD − 1 200 USD/.test(ft)&&/34 %/.test(ft)&&/1 800 USD \/ 3/.test(ft)&&/22 мес/.test(ft);if(window.fmClose)fmClose();await W(150);
   /* «⚖️ Штрафы», «🔥 Серия», «🗺️ Где я побывал» — блок есть, числа по формулам */
   for(const k of ['pnl','stk','vis']){uxP[k].b.click();await W(200);const d=document.querySelector('#'+k+' .fmhow');S[k]=!!d&&!HOWTEST.bad(d.outerHTML);if(window.fmClose)fmClose();await W(150)}
   const lv=HWETEST.lv(275);S.lv=lv.l===3&&lv.r===25&&lv.n===200;
   const pn=HWETEST.pn({miss:[{x:5}],x:3},false);S.pn=/⌈5 · 0.5⌉ = 3/.test(JSON.stringify(pn));
   const sk=HWETEST.sk(8,{3:30,7:70},[[3,30],[7,70],[14,150],[30,300],[60,600],[100,1000]]);S.sk=sk[1][3]==='100 XP'&&sk[2][3].indexOf('6 ')===0;
   S.vs=HWETEST.vs(3,2)[0][3]==='70 XP';
   /* «Зал» → «Питание» */
   uxP.gym.b.click();await W(200);const nb=document.querySelector('#gym [data-gy="nu"]');if(nb)nb.click();await W(200);const gt=tx(document.querySelector('#gym .fmhow'));
   S.gy=/1717,5 ккал/.test(gt)&&/2660 ккал/.test(gt)&&/135 \/ 68 г/.test(gt)&&/= 377 г/.test(gt)&&/2,5 л = 10/.test(gt);if(window.fmClose)fmClose();
   return r});
  const okS=Object.values(ha.sec).every(v=>v===true);
  ok(ha.tools>=45&&!ha.noHow.length&&!ha.bad.length&&!ha.noDom.length&&!ha.err.length&&okS&&errs.length===0,'Как посчитано у всех: '+ha.tools+' инструментов реестров и разделы вне реестров ('+JSON.stringify(ha)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 /* 🧮 «Поправка компаса»: «Как посчитано» у амплитуды, Полярной и девиационных работ (hws-js X.cpc). Пример — «📋 Заполнить примером», склонение d = +1° (пример сам пишет его в «🧭 Компас», если там пусто).
    Ручной счёт (node, без кода приложения):
    Амплитуда (φ 40° N, δ⊙ 15° N, восход, КП 68°): sin A = sin 15° / cos 40° = 0,3379 → A = E 19,75° N, ИП = 90° − 19,75° = 70,3°, ΔК = 70,25 − 68,0 = +2,25 ≈ +2,3°, δ = 2,25 − 1,0 = +1,25 ≈ +1,3°.
    Полярная 20.11.2026 18:00 UTC, 40° N 30° E, КП 359°: звёздное время Гринвича 329,76°, α 46,80° (прецессия J2000 → дата), Dec 89,375°, t<sub>гр</sub> = 329,76 − 46,80 = 282,96°, t = 282,96 + 30 = 312,96°;
    h = arcsin(sin 40°·sin 89,375° + cos 40°·cos 89,375°·cos 312,96°) = 40,4°, A = atan2(−cos Dec·sin t; sin Dec·cos φ − cos Dec·sin φ·cos t) = 0,6°, ΔК = 0,60 − 359,0 = +1,60°, δ = 1,60 − 1,0 = +0,6°.
    Девиационные работы, δ на КК 0…315° через 45°: −0,2 1,7 2,2 2,1 1,8 0,3 −1,8 −2,1 → A = 4,0 / 8 = +0,50°, B = 7,96 / 4 = +1,99°, C = −3,98 / 4 = −0,99°, D = 2,0 / 4 = +0,50°, E = 1,2 / 4 = +0,30°;
    δ(30°) = 0,50 + 1,99·0,5 − 0,99·0,866 + 0,50·0,866 + 0,30·0,5 = +1,2°. */
 {const {ctx,p,errs}=await open();
  const hc=await p.evaluate(async()=>{const r={},q=s=>document.querySelector(s),w=ms=>new Promise(z=>setTimeout(z,ms||40)),sv=st.cpc===undefined?null:JSON.stringify(st.cpc),sh=JSON.stringify(st.shn||{});
   if(window.uxP&&uxP.shn)uxP.shn.b.click();await w(200);shnGo('cpc');const b=q('#shn [data-snt=cpc]');if(b)b.click();(st.cpc=st.cpc||{}).p='c';
   const C={amp:[/0,3379/,/A = E 19,75° N/,/ИП = 90° − A/,/= 70,3°/,/70,3° − 68,0°/,/\+2,3°/,/δ = ΔК − d/,/\+2,3° − 1,0°/,/= \+1,3°/],
    str:[/t = tгр \+ λ/,/= 313,0°/,/Dec = 89,37°/,/= 40,4°/,/atan2/,/= 0,6°/,/0,6° − 359,0°/,/\+1,6° − 1,0°/,/= \+0,6°/],
    dev:[/A = Σδ \/ 8/,/\+0,50°/,/\+1,99°/,/−0,99°/,/\+0,30°/,/sin 2K/,/КК 30°/,/= \+1,2°/]};
   for(const m in C){st.cpc.m=m;shnR();await w();const e=q('#shn [data-cpex]');if(e)e.click();await w();const a=document.querySelectorAll('#shn #cpo details.fmhow[data-hws]');
    const t=a.length===1&&!HOWTEST.bad(a[0].innerHTML)?a[0].textContent:'×'+a.length;r[m]=C[m].every(x=>x.test(t))||t.slice(0,200)}
   /* обозначения: в амплитуде φ — широта, а не «коэффициент мощности» */
   st.cpc.m='amp';shnR();await w();const ta=(q('#shn #cpo details.fmhow')||{}).textContent||'';r.sym=/φ — широта/.test(ta)&&!/мощност/.test(ta);
   if(sv==null)delete st.cpc;else st.cpc=JSON.parse(sv);st.shn=JSON.parse(sh);save();if(window.fmClose)try{fmClose()}catch(e){}
   return r});
  ok(Object.values(hc).every(v=>v===true)&&errs.length===0,'Как посчитано: «Поправка компаса» — амплитуда, Полярная и девиационные работы с подстановкой ('+JSON.stringify(hc)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 /* 🧮 «Как посчитано» на en и uk без русских букв. Все инструменты с примером: реестры MTX ETX PLX SFX CGX (и режимы F.sel("m")), «⚡/⚙️ Расчёты» (CALTEST.full),
    старые инструменты штурмана, переход, ветер, запас под килем, под мостом, якорь (их how — в hws-js: ukcHow, airHow, HW.anc; пример: UKC 1,90 м, запас под мостом 2,70 м, радиус 261,1 м), поправка компаса (все режимы), остойчивость и драфт-сюрвей. Русские индексы (Iн, Vлаг, ИП…) заменяются через sym._tr и FMSYMTR (how-js),
    в en не должно остаться кириллицы, в uk — букв ы, э, ъ, ё; дробные числа — en с точкой, uk с запятой (кроме номеров правил вроде 19.3.6). */
 for(const LG of ['en','uk']){const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(l=>{window.FM_LANG0=l},LG);const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'index.html');await p.waitForTimeout(2500);
  const hl=await p.evaluate(async()=>{const out=[];let tag='?';const W=ms=>new Promise(r=>setTimeout(r,ms||40)),q=s=>document.querySelector(s);
   const f0=window.fmHow,rec=function(){const h=f0.apply(this,arguments);if(h){const d=document.createElement('div');d.innerHTML=h;out.push([tag,d.textContent.replace(/\s+/g,' ')])}return h};Object.assign(rec,f0);window.fmHow=rec;
   for(const R of ['MTX','ETX','PLX','SFX','CGX']){const X=window[R]||{};for(const k of Object.keys(X)){const x=X[k];if(!x||!x.D||!x.D.ex||typeof x.run!=='function')continue;
    const ex=JSON.parse(JSON.stringify(x.D.ex)),modes=[undefined],mm=(String(x.D.form||'')+String(x.D.calc||'')).match(/F\.sel\("m",[\s\S]{0,400}?\]\]/);
    if(mm)(mm[0].match(/\["([a-z0-9]+)",/g)||[]).forEach(s=>{const v=s.slice(2,-2);if(v!==(ex.v||{}).m)modes.push(v)});
    for(const m of modes){st[k]={p:'c',v:Object.assign({},ex.v||{},m?{m}:{}),r:ex.r||[],qa:{}};tag=R+'.'+k+(m?'/'+m:'');try{const a=x.run();if(a&&a.how)fmHow(a.how,a.sym,a.howT)}catch(e){out.push([tag,'ERR '+e.message])}}}}
   const V={ecl:{om:{u:230,r:10},rr:{r1:10,r2:20,r3:30},rw:{l:100,a:2.5,t:20,i:10},vd:{u:24,a:1000,b:2000},ci:{c1:10,c2:20},ti:{r:100,t:30,u:440},pi:{a:500,b:800,c:2400},mt:{p:8,n:1750,u:440,i:15,c:0.85},sl:{f:60,n:1764},st:{i:50,k:6},tr:{s:100,a:6600,b:440},ts:{p:80,q:60},cc:{p:100,a:0.7,b:0.95,u:440,f:60},gp:{p:300,g1:200,g2:400},ab:{c:100,u:24,w:500,d:80,e:90,h:4}},
    mcl:{fc:{p:5000,s:180,h:24},vy:{a:1000,v:12,c:25,r:15,f:200},mv:{v:100,d:991,t:40},vs:{a:380,ta:50,b:35,tb:100,tx:80,vx:13},vk:{mu:300,r:900},pm:{q:100,h:30,r:1000,e:70},ht:{q:100,t:8,c:4.19,r:1000},cy:{d:500,s:2000,n:100,z:6,p:18,c:10},co:{p:8000,f:0.8,h:24,r:920}}};
   const K=CALTEST.keys();for(const sec of ['ecl','mcl'])for(const k of K[sec]){tag=sec+'.'+k;try{const a=CALTEST.full(sec,k,V[sec][k]||{});if(a&&a.how)fmHow(a.how,a.sym)}catch(e){out.push([tag,'ERR '+e.message])}}
   try{if(window.uxP&&uxP.shn)uxP.shn.b.click();await W(200);
    for(const [k,m] of [['cpa',''],['cur',''],['dr','np'],['dr','cd'],['tide',''],['lmk','kp'],['lmk','bb'],['lmk','bd'],['lmk','va'],['lmk','vis'],['cmp','conv'],['cmp','brg'],['cmp','sun'],['sxt','ho'],['sxt','noon'],['str','fix'],['str','pol']]){
     tag='shn.'+k+'/'+m;st.shn.t=k;st.shn.m=st.shn.m||{};st.shn.m[k]=m;(st.sno=st.sno||{}).p=st.sno.p||{};st.sno.p[k]='c';shnGo(k);await W();const e=q('#shn [data-snoex]');if(e)e.click();await W()}
    for(const k of ['psg','twd','ukc','air','anc']){tag='shn.'+k;shnGo(k);const bb=q('#shn [data-snt='+k+']');if(bb)bb.click();(st[k]=st[k]||{}).p='c';shnR();await W();const e=q('#shn #snxw [data-nxex]');if(e)e.click();await W();
     if(k=='psg'){st.psg.m='g';shnR();await W()}if(k=='twd'){st.twd.m='i';shnR();await W()}}
    shnGo('cpc');const cb=q('#shn [data-snt=cpc]');if(cb)cb.click();(st.cpc=st.cpc||{}).p='c';
    for(const m of ['rng','amp','str','gyr','dgk','dev']){tag='cpc/'+m;st.cpc.m=m;shnR();await W();const e=q('#shn [data-cpex]');if(e)e.click();await W()}
    if(window.fmClose)fmClose();await W(100);
    if(window.uxP&&uxP.cgo)uxP.cgo.b.click();await W(200);(st.cgo=st.cgo||{}).t='stb';(st.stb=st.stb||{}).p='c';st.stb.m='ld';cgoR();await W();q('#cgo [data-sbex]').click();await W();
    for(const m of ['ld','fs','hl','rp','gz']){tag='stb/'+m;st.stb.m=m;cgoR();await W()}
    st.cgo.t='dsv';(st.dsv=st.dsv||{}).p='c';cgoR();await W();q('#cgo [data-dvex]').click();await W();for(const m of ['i','f']){tag='dsv/'+m;st.dsv.m=m;cgoR();await W()}
    if(window.fmClose)fmClose()}catch(e){out.push([tag,'ERR '+e.message])}
   return out});
  const RX=LG=='en'?/[А-Яа-яЁёІіЇїЄєҐґ]+/g:/[A-Za-zА-Яа-яЁёІіЇїЄєҐґ]*[ыэъёЫЭЪЁ][A-Za-zА-Яа-яЁёІіЇїЄєҐґ]*/g,
   DX=LG=='en'?/(^|[^\d.,\/])\d+,\d+(?![.,]?\d)/g:/(^|[^\d.,\/])\d+\.\d+(?![.,]?\d)/g,bad={},dec={},er=hl.filter(x=>/^ERR /.test(x[1])).map(x=>x[0]+': '+x[1]);
  const NV={'shn.ukc':LG=='en'?/1\.90 m ≥ 1\.05 m/:/1,90 м ≥ 1,05 м/,'shn.air':LG=='en'?/2\.70 m ≥ 2\.00 m/:/2,70 м ≥ 2,00 м/,'shn.anc':LG=='en'?/261\.1 m \(0\.14 nm\)/:/261,1 м \(0,14 милі\)/};
  for(const t in NV)if(!hl.some(x=>x[0]===t&&NV[t].test(x[1])))bad['нет блока '+t]=[t];
  for(const [t,x] of hl){const m=x.match(RX);if(m)m.forEach(w=>{(bad[w]=bad[w]||[]).push(t)});const d=x.match(DX);if(d)dec[t]=d.slice(0,4).join(' ')}
  ok(hl.length>=120&&!Object.keys(bad).length&&!Object.keys(dec).length&&!er.length&&errs.length===0,'Как посчитано на '+LG+': '+hl.length+' блоков'+(LG=='en'?' без кириллицы':' без ы/э/ъ/ё')+', дроби '+(LG=='en'?'с точкой':'с запятой')+' ('+JSON.stringify({bad,dec,er}).slice(0,600)+(errs.length?' ошибки: '+errs.slice(0,3).join(' | '):'')+')');
  await ctx.close()}
 // 4. Доступность
 let axe=null;try{axe=require.resolve('axe-core/axe.min.js')}catch(e){}
 if(!axe)console.log('ℹ axe-core не установлен — проверка доступности пропущена (npm i axe-core)');
 else{const {ctx,p}=await open();await p.addScriptTag({path:axe});
  // meta-viewport: увеличение экрана отключено намеренно (см. CLAUDE.md «Без увеличения экрана»)
  const v=await p.evaluate(async()=>(await axe.run(document,{rules:{'meta-viewport':{enabled:false}}})).violations.filter(v=>v.impact==='critical').map(v=>v.id+' ×'+v.nodes.length));
  ok(v.length===0,'Доступность: нет критических нарушений'+(v.length?' — '+v.join(', '):''));await ctx.close()}
 await b.close();srv.close();console.log(fails?`\n${fails} проверок не прошли`:'\nВсе проверки прошли');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
