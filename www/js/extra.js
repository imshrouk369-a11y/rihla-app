/* ================= رحلة الحياة · wheel history, settings, plans, account, widget, tour, demo, boot ================= */
'use strict';
/* ---------- wheel history (Reports → «تقييم عجلة الحياة») ---------- */
function openWheelHist(){go('whist',{wh:null,cmp:false})}
const histVisible=()=>{const n=S.history.length;if(tier()!=='none'||n<=2)return S.history.map((_,i)=>i);return [0,n-1]};
function whRow(i){const h=S.history,e=h[i],a=avg(e.s),pr=i>0?avg(h[i-1].s):null,df=pr===null?null:a-pr;
 return `<div class="wh ${i===0?'first':''}" onclick="go('wview',{wh:${i},cmp:false})">${radarSVG(e.s,null,{mini:1})}<div style="flex:1;min-width:0"><div class="row" style="gap:6px">${i===0?`<span class="tag">🚩 ${t('start')}</span>`:''}${i===h.length-1&&i>0?`<span class="tag g">${t('latest')}</span>`:''}</div><b style="font-size:14.5px">${fmtY(e.d)}</b>${e.note?`<div class="muted sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.note)}</div>`:''}</div>
 <div class="center"><div class="avg">${f1(a)}</div><div class="sm muted">${t('avgShort')}</div>${df===null?`<div class="sm muted">—</div>`:`<div class="tr ${df>0?'up':df<0?'dn':''}">${df>0?'▲ +':df<0?'▼ ':'= '}${f1(Math.abs(df)).replace(/^0\.0$/,'0')}</div>`}</div></div>`}
function vWhist(){const h=S.history,vis=histVisible(),hidden=h.length-vis.length;
 return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('navReports')}</button><h2 style="margin-top:6px">🎡 ${t('wheelRatingBtn')}</h2><p class="muted">${t('whistX')}</p></div><div class="wrap">
<button class="btn big" onclick="openCheckin()">${ic('plus',18)} ${t('newRating')}</button>
${h.length?vis.map((i,k)=>(hidden&&k===1?`<div class="wh lock">${ic('lock',16)} ${t('hiddenRatings',{n:hidden})}</div>`:'')+whRow(i)).join(''):`<div class="card muted center">${t('noRatings')}</div>`}
${tier()==='none'&&h.length?`<div class="banner bl" style="margin-top:12px">${ic('lock',18)}<span style="flex:1">${t('freeHistNote')}</span><button class="btn sm bl" onclick="go('account')">${t('createAcct')}</button></div>`:''}</div>`}
function vWview(){const h=S.history,i=S.wh,e=h[i],base=h[0],cmp=S.cmp&&i>0,a=avg(e.s);
 return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><div class="row sp" style="margin-top:6px"><div><span class="muted sm">${i===0?'🚩 '+t('start'):t('ratingN',{n:i+1})}</span><h2>${fmtY(e.d)}</h2></div><div class="center"><div class="avg" style="font-size:24px;font-weight:700;color:var(--pri-d)">${f1(a)}</div><span class="sm muted">${t('avgShort')}</span></div></div></div><div class="wrap">
<div class="card">${radarSVG(e.s,cmp?base.s:null)}${cmp?`<div class="legend"><span><i style="background:var(--pri)"></i>${fmt(e.d)}</span><span><i style="background:var(--muted)"></i>${t('start')} · ${fmt(base.d)}</span></div>`:''}
${i>0?`<button class="btn ${cmp?'':'sec'}" style="margin-top:10px" onclick="S.cmp=!S.cmp;save();render()">${cmp?t('hideCompare'):t('compareStart')}</button>`:''}</div>
<div class="card">${cmp?`<div class="row sp"><h3>${t('changeSinceStart')}</h3><span class="tr ${a-avg(base.s)>=0?'up':'dn'}">${a-avg(base.s)>=0?'+':''}${f1(a-avg(base.s))}</span></div>`:''}${L().dims.map((d,k)=>{const v=e.s[k],b=base.s[k],df=v-b;return `<div class="dl"><span class="em">${DIM_IC[k]}</span><span class="nm">${d.n}</span>${cmp?`<span class="muted sm">${b} ${isRTL()?'←':'→'}</span>`:''}<span class="sc ${v<=4?'lo':''}">${v}</span>${cmp?`<span class="tr ${df>0?'up':df<0?'dn':''}" style="min-width:30px;text-align:center">${df?(df>0?'+':'')+df:'='}</span>`:''}</div>`}).join('')}</div>
${e.note?`<div class="note">📝 ${esc(e.note)}</div>`:''}
<button class="btn sec" onclick="openCheckin()">${ic('plus',18)} ${t('newRating')}</button></div>`}

/* ---------- settings ---------- */
function setLang(l){S.lang=l;applyLang();save();render()}
function setTheme(x){S.theme=x;applyTheme();save();render()}
function opt2(on,label,fn,sub){return `<div class="opt2 ${on?'on':''}" onclick="${fn}" role="radio" aria-checked="${on}"><span class="rad"></span><div style="flex:1"><b style="font-weight:600">${label}</b>${sub?`<div class="muted sm">${sub}</div>`:''}</div></div>`}
function linkRow(icon,label,fn,sub){return `<div class="gl" onclick="${fn}"><span style="font-size:22px">${icon}</span><div style="flex:1"><h3 style="font-size:14.5px">${label}</h3>${sub?`<span class="muted sm">${sub}</span>`:''}</div>${ic('chev',18)}</div>`}
function vSettings(){const th=S.theme||'auto';return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:6px">⚙️ ${t('settings')}</h2></div><div class="wrap">
<h3 style="margin-top:6px">🌐 ${t('language')}</h3>${opt2(LANG()==='ar','العربية',"setLang('ar')")}${opt2(LANG()==='en','English',"setLang('en')")}<p class="muted sm">${S.lang?'':t('langAutoNote')}</p>
<h3 style="margin-top:18px">🌓 ${t('appearance')}</h3>${opt2(th==='light',t('light'),"setTheme('light')")}${opt2(th==='dark',t('dark'),"setTheme('dark')")}${opt2(th==='auto',t('system'),"setTheme('auto')",t('systemSub'))}
<h3 style="margin-top:18px">${t('more')}</h3>
${linkRow('⭐',t('plans'),"go('plans')",t('planName_'+tier())+' · '+t('activeOf',{n:activeGoals().length,m:limTxt()}))}
${linkRow('👤',t('account'),"go('account')",S.acct.email||t('noAcct'))}
${linkRow('🔔',t('reminders'),"go('remind')")}
${linkRow('📱',t('widgetT'),"go('widget')")}
${linkRow('🧭',t('replayTour'),"S.stack=[];S.screen='main';S.tab='home';save();startTour()")}
<details class="test"><summary class="muted sm" style="cursor:pointer">🧪 ${t('testTools')}</summary><p class="muted sm" style="margin:6px 0">${t('testToolsX')}</p>
<div class="chips">${[['none',"simPlan('none')"],['email',"simPlan('email')"],['starter',"simPlan('starter')"],['hero',"simPlan('hero')"]].map(([k,f])=>`<button class="chip ${tier()===k?'on':''}" onclick="${f}">${t('planName_'+k)}</button>`).join('')}</div>
<div class="chips"><button class="chip" onclick="simTrial(2)">${t('simTrial2')}</button><button class="chip" onclick="simTrial(0)">${t('simTrialEnd')}</button></div></details>
<p class="muted sm center" style="margin-top:14px">${t('appName')} · v${APP_VERSION}</p></div>`}
function simPlan(k){const a=S.acct;if(k==='none'){a.email='';a.plan='free';a.trialEnd=null}else if(k==='email'){a.email=a.email||'test@example.com';a.plan='free';a.trialEnd=null}else if(k==='starter'){a.email=a.email||'test@example.com';a.plan='starter';a.trialStart=now();a.trialEnd=now()+TRIAL_DAYS*DAY}else{a.email=a.email||'test@example.com';a.plan='hero';a.trialEnd=null}S.trialWarn='';enforce();save();render()}
function simTrial(d){const a=S.acct;a.email=a.email||'test@example.com';a.plan='starter';a.trialStart=now()-(TRIAL_DAYS-d)*DAY;a.trialEnd=d?now()+d*DAY-60000:now()-1000;S.trialWarn='';enforce();save();render()}

/* ---------- plans ---------- */
function feat(ok,x,soon){return `<div class="feat ${ok?'':'no'}"><i>${ok?'✓':'–'}</i><span>${x}${soon?` <span class="tag n">${t('soon')}</span>`:''}</span></div>`}
function vPlans(){const tr=tier(),tl=trialLeft(),P=L().plans;
 const card=(k,cls,price,feats,btn)=>`<div class="plan ${cls} ${tr===k?'cur':''}"><div class="row sp"><h2>${t('planName_'+k)}</h2>${tr===k?`<span class="tag g">${t('yourPlan')}</span>`:''}</div><div class="pr">${price}</div>${feats}<div style="margin-top:12px">${btn}</div></div>`;
 return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:6px">⭐ ${t('plans')}</h2><p class="muted">${t('plansX')}</p></div><div class="wrap">
<div class="card goal"><div class="row sp"><div><span class="muted sm">${t('currentPlan')}</span><h3>${t('planName_'+tr)}${tl!==null?` · ${t('trialLeftN',{n:tl})}`:''}</h3></div>${ring(limit()===Infinity?0:Math.min(1,activeGoals().length/limit()),58,`${activeGoals().length}/${limTxt()}`)}</div><p class="sm muted">${t('activeGoalsCounter')}</p>
${S.goals.some(g=>g.paused==='limit')?`<p class="sm" style="color:var(--gold-ink);margin-top:6px">⏸ ${t('nPausedLimit',{n:S.goals.filter(g=>g.paused==='limit').length})}</p>`:''}</div>
${tl!==null&&tl<=2?`<div class="banner gold">⏳ ${t('trialEndsSoon',{n:tl})}</div>`:''}
${card('email','',`${t('price0')} <small>${t('free')}</small>`,feat(1,P.f1)+feat(1,P.f2)+feat(1,P.f3)+feat(1,P.f4)+`<p class="muted sm" style="margin-top:6px">${P.noAcct}</p>`,
  tr==='none'?`<button class="btn" onclick="go('account')">${t('createFreeAcct')}</button>`:tr==='email'?`<button class="btn sec" disabled>${t('yourPlan')}</button>`:'')}
${card('starter','',`${t('price3')} <small>${t('perMonth')}</small>`,`<span class="tag g">🎁 ${t('trial7')}</span>`+feat(1,P.s1)+feat(1,P.s2)+feat(1,P.s3),
  tr==='starter'?`<button class="btn" onclick="toast(t('billingSoon'))">${t('subscribeNow')}</button>`:tr==='hero'?'':`<button class="btn" onclick="startTrial()">${t('startTrial')}</button>`)}
${card('hero','hero2',`${t('price9')} <small>${t('perMonth')}</small>`,feat(1,P.h1)+feat(1,P.h2,1)+feat(1,P.h3,1)+feat(1,P.h4,1),
  tr==='hero'?`<button class="btn sec" disabled>${t('yourPlan')}</button>`:`<button class="btn gold" onclick="toast(t('billingSoon'))">${t('subscribe')} · ${t('price9')}</button>`)}
<p class="muted sm center">${t('plansNote')}</p></div>`}
function startTrial(){const a=S.acct;if(!a.email){toast(t('needAcctFirst'));go('account');return}if(a.trialUsed){toast(t('trialUsed'));return}a.plan='starter';a.trialStart=now();a.trialEnd=now()+TRIAL_DAYS*DAY;a.trialUsed=true;S.trialWarn='';enforce();save();toast(t('trialStarted'));render()}

/* ---------- account ---------- */
function vAccount(){const a=S.acct;return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:8px">👤 ${t('account')}</h2></div><div class="wrap">
<div class="card"><label class="f" style="margin-top:0">${t('name')}</label><input type="text" value="${esc(S.name)}" oninput="S.name=this.value;save()" placeholder="${esc(t('namePh'))}"></div>
<div class="card"><h3>✉️ ${t('emailAcct')}</h3>${a.email?`<p style="margin-top:6px" dir="ltr" class="${isRTL()?'':'center'}">${esc(a.email)}</p><p class="muted sm">${t('planName_'+tier())} · ${t('activeOf',{n:activeGoals().length,m:limTxt()})}</p><div class="row" style="margin-top:10px"><button class="btn sec" onclick="go('plans')">⭐ ${t('plans')}</button><button class="btn ghost" onclick="signOut()">${t('signOut')}</button></div>`
:`<p class="muted sm" style="margin:4px 0 8px">${t('emailWhy')}</p><input type="email" id="em" dir="ltr" placeholder="name@example.com" autocomplete="email"><button class="btn" style="margin-top:10px" onclick="signUp()">${t('createAcct')}</button>`}
<p class="muted sm" style="margin-top:10px">ℹ️ ${t('acctLocalNote')}</p></div>
<div class="card"><h3>🔒 ${t('privacy')}</h3><p class="muted sm" style="margin-top:4px">${t('privacyX')}</p></div>
${SAFE()}<button class="btn warn" onclick="if(confirm(t('confirmReset'))){const l=S.lang,th=S.theme;S=fresh();S.lang=l;S.theme=th;save();render()}">${t('resetData')}</button>
<button class="lnk" onclick="loadDemo()">${t('loadDemo')}</button></div>`}
function signUp(){const v=($('em').value||'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return toast(t('badEmail'));S.acct.email=v;enforce();save();toast(t('acctCreated'));render()}
function signOut(){if(!confirm(t('confirmSignOut',{n:LIMITS.none})))return;Object.assign(S.acct,{email:'',plan:'free',trialEnd:null,trialStart:null});enforce();save();render()}

/* ---------- reminders ---------- */
function vRemind(){const r=S.remind;return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:8px">🔔 ${t('reminders')}</h2><p class="muted">${t('remindX')}</p></div><div class="wrap">
<div class="card"><div class="tg"><h3>${t('remindOn')}</h3><button class="sw ${r.on?'on':''}" onclick="S.remind.on=!S.remind.on;save();render()" aria-label="${esc(t('remindOn'))}"></button></div>
<label class="f">${t('remindTime')}</label><input type="time" value="${r.time}" onchange="S.remind.time=this.value||'20:00';save()">
<label class="f">${t('remindDay')}</label><select onchange="S.remind.day=this.value;save()">${L().days.map(x=>`<option value="${x[0]}" ${r.day===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div>
<div class="note">${t('remindNote')}</div></div>`}

/* ---------- notice modal (limits / paused goals / trial ended) ---------- */
function noticeModal(){const n=S.notice;if(!n)return '';const close="S.notice=null;save();render()";let ti,x,btn;
 if(n.k==='limit'){ti=t('limitT');x=t('limitX',{p:t('planName_'+tier()),m:limTxt()})}
 else if(n.k==='trialEnded'){ti=t('trialEndedT');x=t('trialEndedX')+(n.n?' '+t('pausedNX',{n:n.n}):'')}
 else{ti=t('pausedT');x=t('pausedNX',{n:n.n||0})}
 return `<div class="modal" onclick="if(event.target===this){${close}}"><div class="mbox"><div class="center" style="font-size:44px">${n.k==='limit'?'🎯':'⏸'}</div><h2 class="center">${ti}</h2><p class="muted center" style="margin:6px 0 16px">${x}</p>
<button class="btn gold" onclick="S.notice=null;go('plans')">⭐ ${t('seePlans')}</button><button class="btn ghost" style="margin-top:6px" onclick="${close}">${t('later')}</button></div></div>`}

/* ---------- tour ---------- */
const TOUR_SEL=['#t-wheel','#t-today','#t-goals'];
function startTour(){S.screen='main';S.tab='home';S.tour=0;save();render()}
function endTour(){S.tour=null;save();render();toast(t('tourDone'))}
function tourStep(d){S.tour+=d;if(S.tour>=TOUR_SEL.length)return endTour();render()}
function drawTour(){document.querySelectorAll('.tour-l').forEach(x=>x.remove());if(S.tour===null||S.off)return;const st=L().tour[S.tour],el=document.querySelector(TOUR_SEL[S.tour]);if(!el){S.tour=null;return}
const fixed=getComputedStyle(el).position==='fixed'||el.closest('.nav');if(!fixed)el.scrollIntoView({block:'center'});
setTimeout(()=>{const r=el.getBoundingClientRect(),hole=document.createElement('div');hole.className='tour-l hole';Object.assign(hole.style,{top:r.top-6+'px',left:r.left-6+'px',width:r.width+12+'px',height:r.height+12+'px'});
const tip=document.createElement('div');tip.className='tour-l tip';const below=r.top<window.innerHeight/2;tip.style[below?'top':'bottom']=(below?r.bottom+14:window.innerHeight-r.top+14)+'px';
tip.innerHTML=`<div class="row sp"><h3>${st.t}</h3><span class="muted sm">${S.tour+1}/${TOUR_SEL.length}</span></div><p>${st.x}</p><div class="row" style="margin-top:10px">${S.tour>0?`<button class="btn sm sec" onclick="tourStep(-1)">${t('prev')}</button>`:''}<button class="btn sm" onclick="tourStep(1)">${S.tour<TOUR_SEL.length-1?t('next'):t('finish')}</button><button class="btn sm ghost" onclick="endTour()">${t('skip')}</button></div>`;
const blk=document.createElement('div');blk.className='tour-l blk';document.body.append(blk,hole,tip)},fixed?0:280)}

/* ---------- demo ---------- */
function loadDemo(){const tt=now(),k=n=>dk(tt-n*DAY),l=S.lang,th=S.theme,D=L().demo;S=fresh();S.lang=l;S.theme=th;S.name=D.name;S.seen=true;
S.acct={email:'demo@example.com',plan:'starter',trialStart:tt-5*DAY,trialEnd:tt+2*DAY-3600e3,trialUsed:true};
S.history=[{d:tt-23*DAY,s:[6,5,7,4,6,6,6,3],note:''},{d:tt-16*DAY,s:[6,5,8,4,6,6,6,3],note:D.n1},{d:tt-9*DAY,s:[5,3,8,4,7,6,7,3],note:D.n2},{d:tt-2*DAY,s:[6,4,8,5,7,6,7,4],note:D.n3}];
const mk=(id,dim,title,why,planned,startAgo)=>{const g={id,dim,title,why,metric:'',stages:live().map(()=>newStage()),created:tt-20*DAY,last:tt-DAY};planned.forEach(i=>{const st=g.stages[i],s0=mid(tt-startAgo*DAY);st.planned=true;st.plan={focus:'',actions:ST(i).acts.slice(0,i%2?1:2),start:s0,end:addD(s0,13),measure:D.measure}});return g};
const g1=mk(1,3,D.g1,D.w1,[0,1,2,3,4,5,6],6);g1.stages[0].plan.focus=D.f1;g1.stages[0].refl=D.r1;
const g2=mk(2,0,D.g2,D.w2,[0,1,2],4),g3=mk(3,2,D.g3,D.w3,[],0);
S.goals=[g1,g2,g3];S.actions=[];
const pat={0:[0,1,2,3,4,5],1:[0,2,4],2:[1,3],3:[],4:[0,1,3,5],5:[0,1,2,3,4,5],6:[2]};
[g1,g2].forEach(g=>live().forEach(i=>{const st=g.stages[i];if(!st.planned)return;st.plan.actions.forEach((a,j)=>{const days=between(st.plan.start,tt)+1,lg=[];(pat[i]||[]).forEach(dd=>{if(dd<days&&(j===0||dd%2===0))lg.push(k(dd))});S.actions.push({id:g.id*100+i*10+j,text:a,gid:g.id,stage:i,log:lg,created:st.plan.start,active:true})})}));
S.lib=D.lib.map((x,i)=>Object.assign({id:tt-i*1000,date:tt-(i+1)*DAY*2,fav:i===0,read:i===1,url:'',text:'',stage:null,tag:''},x));
S.stack=[];S.screen='main';S.tab='home';save();render();toast(t('demoLoaded'))}

/* ---------- home-screen widget bridge ---------- */
const Bridge=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WidgetBridge;
function widgetPayload(){const td=today();return {date:td,lang:LANG(),dir:L().dir,labels:{title:t('wTitle'),empty:t('wEmpty'),open:t('wOpen')},items:todayItems().map(({a,g,i})=>({id:String(a.id),text:a.text,goal:g.title,stage:ST(i).n,done:a.log.includes(td)}))}}
let wT;function pushWidget(){clearTimeout(wT);wT=setTimeout(()=>{const b=Bridge();if(b&&S)b.setTasks({json:JSON.stringify(widgetPayload())}).catch(()=>{})},300)}
async function pullWidget(){const b=Bridge();if(!b)return;try{const r=await b.getTasks();if(!r||!r.json)return;const d=JSON.parse(r.json);if(d.date!==today())return;let ch=false;
 (d.items||[]).forEach(it=>{const a=S.actions.find(x=>String(x.id)===it.id);if(!a)return;const has=a.log.includes(d.date);if(it.done&&!has){a.log.push(d.date);ch=true}if(!it.done&&has){a.log=a.log.filter(x=>x!==d.date);ch=true}});
 if(ch){save();render()}}catch(e){}}
function widgetCard(interactive){const T=todayItems(),td=today(),done=T.filter(x=>x.a.log.includes(td)).length;
return `<div class="wdg"><div class="wdh"><span class="wdl">${LOGO}</span><div style="flex:1"><b>${t('wTitle')}</b><small>${new Date().toLocaleDateString(L().locale,{weekday:'long',day:'numeric',month:'long'})}</small></div><span class="wdc">${done}/${T.length}</span></div>
${T.length?T.slice(0,6).map(({a,g,i})=>{const on=a.log.includes(td);return `<div class="wdi ${on?'on':''}" ${interactive?`onclick="toggleAct(${a.id})"`:''}><span class="wdk">${on?ic('check',13,3):''}</span><div><p>${esc(a.text)}</p><small>${esc(g.title)} · ${ST(i).n}</small></div></div>`}).join('')+(T.length>6?`<div class="wdm">${t('moreTasks',{n:T.length-6})}</div>`:''):`<div class="wde">${t('wEmptyShort')}</div>`}
<div class="wdf">${t('wOpen')}</div></div>`}
function vWidget(){return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:8px">📱 ${t('widgetT')}</h2><p class="muted">${t('widgetX')}</p></div><div class="wrap">
<div class="wall">${widgetCard(true)}</div>
<div class="card"><h3>${t('widgetHow')}</h3>${L().widgetSteps.map((x,i)=>`<div class="stp"><span>${i+1}</span><p>${x}</p></div>`).join('')}<p class="muted sm" style="margin-top:6px">${t('widgetTap')}</p></div>
<div class="note">${t('widgetNote')}</div></div>`}

/* ---------- render & boot ---------- */
function render(){applyTheme();applyLang();enforce();
 if((S.screen==='stage'||S.screen==='goal')&&!CG()){S.screen='main';S.tab='home'}
 if(S.screen==='wview'&&!(S.wh>=0&&S.wh<S.history.length&&histVisible().includes(S.wh)))S.screen='whist';
 const ae=document.activeElement,aid=ae&&ae.id,sel=aid&&ae.selectionStart!=null?ae.selectionStart:null;
 const v={wheel:vWheel,gform:vGform,main:vMain,goal:vGoal,stage:vStage,checkin:vCheckin,remind:vRemind,account:vAccount,lesson:vLesson,widget:vWidget,settings:vSettings,plans:vPlans,whist:vWhist,wview:vWview,libedit:vLibEdit,diaryedit:vDiaryEdit}[S.screen]||vMain;
 $('app').innerHTML=v()+noticeModal();
 if(aid){const e=$(aid);if(e&&e.focus&&e!==document.activeElement){e.focus();if(sel!=null)try{e.setSelectionRange(sel,sel)}catch(x){}}}
 drawTour()}
window.addEventListener('resize',()=>{if(S.tour!==null)drawTour()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pullWidget();render()}});
(function capInit(){const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(!A)return;
 A.addListener('backButton',()=>{if(S.tour===null&&!S.notice&&!S.stack.length&&S.screen==='main'&&S.tab==='home'&&S.seen)A.exitApp();else sysBack()});
 A.addListener('resume',()=>pullWidget())})();
load();applyLang();applyTheme();render();loadContent();pullWidget().then(pushWidget);
