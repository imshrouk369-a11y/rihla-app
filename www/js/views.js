/* ================= رحلة الحياة · Main screens ================= */
'use strict';
/* ---------- insights (blind spots + recommendations) ---------- */
function insights(){const w=W(),p=PREV(),out=[];if(!S.history.length)return out;
const B=(icon,title,text,cta,fn)=>out.push({k:'blind',icon,title,text,cta,fn}),R=(icon,title,text,cta,fn)=>out.push({k:'rec',icon,title,text,cta,fn});
const hasGoal=d=>S.goals.some(x=>x.dim===d);
w.forEach((v,d)=>{if(v<=4&&!hasGoal(d))B('🔦',t('insLowT',{d:dimN(d)}),t('insLowX',{v}),t('addGoal'),`newGoal(${d})`)});
if(p)w.forEach((v,d)=>{if(p[d]-v>=2)B('📉',t('insDropT',{d:dimN(d)}),t('insDropX',{a:p[d],b:v}),t('seeWheelHist'),"openWheelHist()")});
const mx=Math.max(...w),mn=Math.min(...w);if(mx-mn>=5){const a=w.indexOf(mx),b=w.indexOf(mn);B('⚖️',t('insBalT'),t('insBalX',{a:dimN(a),x:mx,b:dimN(b),y:mn}),hasGoal(b)?null:t('insBalCta'),hasGoal(b)?null:`newGoal(${b})`)}
activeGoals().forEach(g=>{const ex=live().map(i=>[i,exec(g,i)]).filter(([,x])=>x&&x.days>=3);
 const gap=ex.filter(([,x])=>x.pct<40).sort((a,b)=>a[1].pct-b[1].pct);if(gap.length){const [i]=gap[0];B('↔️',t('insGapT',{g:g.title}),t('insGapX',{list:gap.map(([j,y])=>ST(j).n+' '+y.pct+'%').join(t('comma'))}),t('reviewPlan'),`openStage(${g.id},${i},2)`)}
 const hi=ex.filter(([,x])=>x.pct>=70),lo=ex.filter(([,x])=>x.pct<30);if(hi.length&&lo.length)B('🧩',t('insMixT'),t('insMixX',{g:g.title,a:ST(hi[0][0]).n,b:ST(lo[0][0]).n}),t('openGoal'),`openGoal(${g.id})`);
 [2,3].forEach(i=>{const s=g.stages[i],xs=exec(g,i);if(s.planned&&xs&&!xs.future&&!s.plan.focus.trim()&&!s.ans.some(x=>x&&x.trim())&&!s.vals.length&&!Object.values(s.x||{}).some(x=>x&&x.trim()))B('🫥',t('insShallowT',{s:ST(i).n}),t('insShallowX',{g:g.title}),t('completeActs'),`openStage(${g.id},${i},1)`)});
 const n=plannedN(g);if(n<7&&ago(g.last)>=3)R('✍️',t('insPlanT',{g:g.title}),t('insPlanX',{n}),t('continuePlan'),`openStage(${g.id},${nextUnplanned(g)},2)`);
 live().forEach(i=>{const x=exec(g,i);if(x&&x.ended)R('🔄',t('insEndT',{s:ST(i).n}),t('insEndX',{g:g.title,p:x.pct}),t('openGoal'),`openGoal(${g.id})`)})});
if(ago(S.history[S.history.length-1].d)>=7)R('🗓️',t('insWheelT'),t('insWheelX',{n:ago(S.history[S.history.length-1].d)}),t('newRating'),"openCheckin()");
const dow=new Date().getDay();if(todayItems().length&&activeDays()<=2&&(dow===6||new Date().getDate()===1))R('🌅',t('insFreshT'),dow===6?t('insFreshWeek'):t('insFreshMonth'),null,null);
const ge=activeGoals().map(goalExec).filter(x=>x!==null);if(ge.length>=4&&avg(ge)<50)R('🎯',t('insManyT'),t('insManyX',{n:ge.length}),null,null);
if(w[0]<=4&&S.goals.some(g=>g.dim!==0))R('🔋',t('insEnergyT'),t('insEnergyX',{v:w[0]}),null,null);
const k=recommend();if(k)R('📖',t('insReadT'),k.it.title,t('read'),`openItem('${k.it.ref}')`);
return out}
function insCard(x){return `<div class="ins ${x.k==='blind'?'blind':''}"><div class="row"><span style="font-size:20px">${x.icon}</span><h3>${esc(x.title)}</h3></div><p>${esc(x.text)}</p>${x.cta?`<button class="btn sm ${x.k==='blind'?'bl':'sec'}" onclick="${x.fn}">${esc(x.cta)}</button>`:''}</div>`}

/* ---------- first wheel rating ---------- */
function vWheel(){return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:6px">${t('wheelFirstT')}</h2><p class="muted">${t('wheelFirstX')}</p></div><div class="wrap">
<div class="card">${sliders(true)}</div><button class="btn" onclick="saveWheel()">${S.history.length?t('saveRating'):t('saveAndGoal')}</button></div>`}
function saveWheel(){const first=!S.history.length;S.history.push({d:now(),s:[...S.tmp],note:''});toast(t('wheelSaved'));if(first){const w=W();newGoal(w.indexOf(Math.min(...w)))}else tab('home')}

/* ---------- goal form ---------- */
function newGoal(d){if(!canAddGoal()){S.notice={k:'limit'};save();render();return}go('gform',{draft:{id:null,dim:d??weakDim()??0,title:'',why:'',metric:''}})}
function editGoal(id){const g=G(id);if(g.paused)return toast(t('pausedRO'));go('gform',{draft:{id,dim:g.dim,title:g.title,why:g.why,metric:g.metric}})}
function vGform(){const g=S.draft,B=k=>`oninput="S.draft.${k}=this.value;save()"`,ed=!!g.id,dm=L().dims[g.dim];
return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:6px">${ed?t('editGoal'):t('newGoal')}</h2><p class="muted">${ed?'':t('goalsCount',{n:activeGoals().length,m:limTxt()})}</p></div><div class="wrap">
<label class="f">${t('dimLabel')}</label><div class="chips">${L().dims.map((d,i)=>`<button class="chip ${g.dim===i?'on':''}" onclick="S.draft.dim=${i};save();render()">${DIM_IC[i]} ${d.n}${S.history.length?` <span class="sm" style="opacity:.7">${W()[i]}</span>`:''}</button>`).join('')}</div>
<label class="f">${t('goal')}</label><input type="text" value="${esc(g.title)}" ${B('title')} placeholder="${esc(dm.tph)}"><div class="chips">${dm.ex.map((e,k)=>`<button class="chip" onclick="S.draft.title=L().dims[${g.dim}].ex[${k}];save();render()">${esc(e)}</button>`).join('')}</div>
<label class="f">${t('whyGoal')}</label><textarea ${B('why')} placeholder="${esc(dm.why)}">${esc(g.why)}</textarea>
<label class="f">${t('metricOpt')}</label><input type="text" value="${esc(g.metric)}" ${B('metric')} placeholder="${esc(dm.metric)}">
<button class="btn" style="margin-top:20px" onclick="saveGoal()">${ed?t('saveChanges'):t('saveAndPlan')}</button>
${ed?`<button class="btn warn" style="margin-top:10px" onclick="delGoal(${g.id})">${t('delGoal')}</button>`:''}</div>`}
function saveGoal(){const d=S.draft;if(!d.title.trim())return toast(t('needGoal'));
if(d.id){Object.assign(G(d.id),{dim:d.dim,title:d.title,why:d.why,metric:d.metric});toast(t('saved'));S.stack.pop();openGoal(d.id);return}
if(!canAddGoal()){S.notice={k:'limit'};save();render();return}
const g={id:now(),dim:d.dim,title:d.title,why:d.why,metric:d.metric,stages:live().map(()=>newStage()),created:now(),last:now()};S.goals.push(g);toast(t('goalAdded'));S.stack.pop();openGoal(g.id)}
function delGoal(id){if(!confirm(t('confirmDelGoal')))return;S.goals=S.goals.filter(g=>g.id!==id);S.actions=S.actions.filter(a=>a.gid!==id);S.stack=[];S.screen='main';S.tab='journey';enforce();save();render()}
function togglePause(id){const g=G(id);if(g.paused){if(!canAddGoal()){S.notice={k:'limit'};save();render();return}delete g.paused;delete g.pausedAt;g.last=now();toast(t('resumed'))}else{g.paused='manual';g.pausedAt=now();toast(t('pausedToast'))}save();render()}

/* ---------- main shell ---------- */
function topbar(){const n=(S.name||'').trim();return `<div class="tb"><div class="brand">${LOGO}<div><b>${t('appName')}</b><span>${t('appSub')}</span></div></div><button class="ib" id="t-gear" onclick="go('settings')" aria-label="${esc(t('settings'))}">${ic('gear',20)}</button></div>`}
function vMain(){const n=insights().filter(x=>x.k==='blind').length,body={home:tHome,journey:tJourney,learn:tLearn,reports:tReports}[S.tab]();
return topbar()+body+`<nav class="nav">${[['home','home','navHome'],['journey','route','navJourney'],['learn','book','navLearn'],['reports','chart','navReports']].map(x=>`<button id="n-${x[0]}" class="${S.tab===x[0]?'on':''}" onclick="tab('${x[0]}')">${ic(x[1],24,S.tab===x[0]?2.3:1.8)}${t(x[2])}${x[0]==='reports'&&n?`<span class="badge">${n}</span>`:''}</button>`).join('')}</nav>${!S.seen&&S.tab==='home'?welcomeModal():''}`}
function welcomeModal(){return `<div class="modal"><div class="mbox"><div class="wlogo">${LOGO}</div><h2 class="center" style="color:var(--pri-d)">${t('welcomeT')}</h2><p class="muted center" style="margin:6px 0 12px">${t('welcomeX')}</p>
<div class="seg" style="margin:0 0 14px">${['ar','en'].map(l=>`<span class="${LANG()===l?'on':''}" onclick="setLang('${l}')">${I18N[l].name}</span>`).join('')}</div>
<button class="btn big" onclick="S.seen=true;startTour()">🧭 ${t('tourBtn')}</button><button class="btn ghost" style="margin-top:6px" onclick="S.seen=true;save();render()">${t('enterDirect')}</button></div></div>`}
function goalCard(g){const n=plannedN(g),e=goalExec(g);return `<div class="gl ${g.paused?'paused':''}" onclick="openGoal(${g.id})"><span style="font-size:24px">${DIM_IC[g.dim]}</span><div style="flex:1;min-width:0"><h3>${esc(g.title)}</h3><div class="row wrapf" style="gap:6px;margin-top:3px">${g.paused?`<span class="tag n">⏸ ${t('paused')}</span>`:''}<span class="tag b">✍️ ${t('planning')} ${n}/7</span><span class="tag g">✅ ${t('execution')} ${e===null?'—':e+'%'}</span></div></div>${ic('chev',20)}</div>`}
function counter(){const n=activeGoals().length,full=n>=limit();return `<button class="cnt ${full?'full':''}" onclick="go('plans')" aria-label="${esc(t('plans'))}">${t('activeOf',{n,m:limTxt()})}</button>`}
function trialBanner(){const tl=trialLeft();if(tl===null)return '';if(tl<=2)return `<div class="banner gold" onclick="go('plans')" style="cursor:pointer">⏳ <span style="flex:1">${t('trialEndsSoon',{n:tl})}</span>${ic('chev',16)}</div>`;return ''}

/* ---------- home ---------- */
function tHome(){const h=new Date().getHours(),T=todayItems(),td=today(),done=T.filter(x=>x.a.log.includes(td)).length,bl=insights()[0],rated=S.history.length;
const sorted=T.slice().sort((x,y)=>x.a.log.includes(td)-y.a.log.includes(td)),cut=S.todayAll?sorted:sorted.slice(0,6),byG={};cut.forEach(x=>(byG[x.g.id]=byG[x.g.id]||[]).push(x));const nm=esc(S.name);
return `<div class="wrap">${trialBanner()}<div class="hero">${HERO}<div class="tx"><h2>${S.name?`${h<12?t('goodMorning'):t('goodEvening')} ${nm}`:t('hello')} 🌿</h2><p>${t('tagline')}</p></div></div>
<div class="card" id="t-wheel"><div class="row sp"><div class="hd" style="margin:0">${ic('compass',20)}<h3>${t('myWheel')}</h3></div>${rated?`<div class="row" style="gap:6px"><button class="btn sm ghost" style="padding-inline:8px" onclick="S.wheelBig=!S.wheelBig;save();render()">${S.wheelBig?t('hideWheel'):t('showWheel')}</button><button class="btn sm sec" onclick="openCheckin()">${t('newRating')}</button></div>`:''}</div>${!rated||S.wheelBig?radar():''}
${rated?`<div class="chips" style="justify-content:center">${DIM_IC.map((e,i)=>`<button class="chip ${W()[i]<=4?'lo':''}" onclick="dimGoals(${i})" aria-label="${esc(dimN(i))} ${W()[i]}">${e} ${W()[i]}</button>`).join('')}</div>`:`<p class="muted center sm">${t('firstStep')}</p><button class="btn big" style="margin-top:10px" onclick="openCheckin()">${t('rateMyWheel')} ${ic('chev',20)}</button>`}</div>
<div class="card" id="t-today"><div class="row sp"><div class="hd" style="margin:0">${ic('check',20)}<h3>${t('todayFollow')}</h3></div>${T.length?ring(done/T.length,54,`${done}/${T.length}`):''}</div>
${T.length?Object.values(byG).map(arr=>{const g=arr[0].g;return `<div style="margin-top:10px"><div class="row sp" onclick="openGoal(${g.id})" style="cursor:pointer"><span class="nm" style="font-weight:600">${DIM_IC[g.dim]} ${esc(g.title)}</span>${ic('chev',16)}</div>${arr.map(({a,i})=>{const on=a.log.includes(td);return `<div class="act ${on?'done':''}" onclick="toggleAct(${a.id})"><span class="ck">${on?ic('check',16,3):''}</span><div class="t" style="flex:1;font-size:14px">${esc(a.text)}</div><span class="tag n">${STG_IC[i]} ${ST(i).n}</span></div>`}).join('')}</div>`}).join('')+(T.length>6?`<button class="lnk" style="margin:8px auto 0" onclick="S.todayAll=!S.todayAll;save();render()">${S.todayAll?t('showLess'):t('showMore',{n:T.length-6})}</button>`:''):`<p class="muted" style="margin-top:6px">${S.goals.length?t('todayEmptyHas'):t('todayEmpty')}</p>`}</div>
${T.length?`<button class="lnk" style="margin:-4px auto 6px" onclick="go('widget')">📱 ${t('addWidget')}</button>`:''}
${bl?insCard(bl):''}
<div id="t-goals"><div class="row sp" style="margin-top:16px"><div class="row" style="gap:8px"><h2 style="font-size:18px">🎯 ${t('myGoals')}</h2>${counter()}</div><button class="btn sm" onclick="newGoal()">${ic('plus',16)} ${t('goalShort')}</button></div>${S.goals.length?S.goals.map(goalCard).join(''):`<div class="card muted center">${t('noGoals')}</div>`}</div></div>`}
function dimGoals(d){S.open='d'+d;tab('journey')}

/* ---------- journey ---------- */
function tJourney(){const w=W(),p=PREV(),rated=S.history.length;
return `<div class="wrap"><div class="row sp" style="margin-top:4px"><h1>${t('navJourney')}</h1><button class="btn sm" onclick="newGoal()">${ic('plus',16)} ${t('newGoal')}</button></div><div class="row sp"><p class="muted">${t('journeyX')}</p>${counter()}</div>
${L().dims.map((d,i)=>{const gs=S.goals.filter(g=>g.dim===i),df=p?w[i]-p[i]:0,o=S.open==='d'+i||gs.length>0;return `<div class="card" style="padding:12px 14px"><div class="dim" style="border:0;padding:2px 0" onclick="S.open=${S.open==='d'+i?'null':`'d${i}'`};save();render()"><span class="em">${DIM_IC[i]}</span><div style="flex:1"><div class="nm" style="font-weight:600">${d.n} ${df?`<span class="tr ${df>0?'up':'dn'}">${df>0?'▲':'▼'}${Math.abs(df)}</span>`:''}</div><span class="muted sm">${gs.length?t('nGoals',{n:gs.length}):t('noGoalsYet')}</span></div>${rated?`<span class="sc ${w[i]<=4?'lo':''}">${w[i]}</span>`:''}</div>
${o?gs.map(goalCard).join('')+`<button class="btn sm sec" style="margin-top:6px" onclick="newGoal(${i})">${ic('plus',15)} ${t('addGoalHere')}</button>`:''}</div>`}).join('')}</div>`}

/* ---------- goal page ---------- */
function openGoal(id){go('goal',{gid:id})}
function vGoal(){const g=CG(),n=plannedN(g),e=goalExec(g),td=today(),ro=!!g.paused;
const rows=live().map(i=>{const s=ST(i),st=g.stages[i],x=exec(g,i),A=stActs(g,i);
 if(!st.planned)return `<div class="stc"><div class="sth"><span class="si">${s.icon}</span><div style="flex:1"><h3>${s.n}</h3><span class="muted sm">${s.sub}</span></div>${ro?'':`<button class="btn sm" onclick="openStage(${g.id},${i},2)">✍️ ${t('plan')}</button>`}</div></div>`;
 const wk=a=>[...Array(7)].map((_,k)=>{const t0=addD(now(),k-6),d=dk(t0),inW=mid(t0)>=mid(x.s)&&mid(t0)<=mid(x.e);return `<i class="${a.log.includes(d)?'on':''} ${inW?'':'off'}"></i>`}).join('');
 const lab=x.future?t('startsOn',{d:fmt(x.s)}):x.ended?t('ended'):t('dayOf',{a:x.days,b:x.du});
 return `<div class="stc"><div class="sth"><span class="si">${s.icon}</span><div style="flex:1;min-width:0"><h3>${s.n}</h3><span class="muted sm">${fmt(x.s)} – ${fmt(x.e)} · ${lab}</span></div><span class="pct ${x.future?'':x.pct>=70?'hi':x.pct<40?'lo':''}">${x.future?'—':x.pct+'%'}</span><button class="ib" style="width:34px;height:34px" onclick="openStage(${g.id},${i},2)" aria-label="${esc(t('editPlanOf',{s:s.n}))}">${ic('edit',15)}</button></div>
 <div class="cmp"><div class="ch"><span>${t('thePlan')}</span><span>${t('todayW')}</span><span>${t('last7')}</span></div>
 ${A.map(a=>{const on=a.log.includes(td);return `<div class="cr"><span class="ptx">${esc(a.text)}</span>${x.ended||x.future||ro?'<span></span>':`<button class="ck sm ${on?'on':''}" onclick="toggleAct(${a.id})" aria-label="${esc(t('doneToday'))}">${on?ic('check',14,3):''}</button>`}<span class="wk7">${wk(a)}</span></div>`}).join('')}</div>
 <div class="row" style="gap:8px;margin-top:8px"><div class="bar" style="flex:1;height:7px"><i style="width:${x.pct}%"></i></div><span class="muted sm">${t('xOfY',{a:x.done,b:x.exp})}</span></div>
 ${x.ended&&!ro?`<button class="btn sm sec" style="margin-top:8px" onclick="renewStage(${g.id},${i})">🔄 ${t('renew')}</button>`:''}</div>`}).join('');
return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button></div><div class="wrap">
${ro?`<div class="banner gold">⏸ <span style="flex:1">${g.paused==='limit'?t('pausedLimitX'):t('pausedManualX')}</span></div>`:''}
<div class="card goal"><div class="row sp" style="align-items:flex-start"><div style="flex:1"><span class="muted sm">${DIM_IC[g.dim]} ${dimN(g.dim)}${S.history.length?` · ${t('ratingOf',{v:W()[g.dim]})}`:''}</span><h2>${esc(g.title)}</h2>${g.why?`<p class="sm ink2">${t('whyC')} ${esc(g.why)}</p>`:''}</div>${ro?'':`<button class="btn sm sec" style="background:var(--card)" onclick="editGoal(${g.id})">${ic('edit',15)} ${t('edit')}</button>`}</div>
<div class="row" style="margin-top:12px;gap:8px"><div class="mini"><b>${n}/7</b><span>${t('stagesPlanned')}</span></div><div class="mini"><b>${e===null?'—':e+'%'}</b><span>${t('execRate')}</span></div></div>
<div class="row" style="margin-top:10px">${g.paused==='limit'?`<button class="btn sm gold" onclick="go('plans')">⭐ ${t('upgrade')}</button>`:`<button class="btn sm ghost" style="padding-inline:0" onclick="togglePause(${g.id})">${ic(g.paused?'play':'pause',15)} ${g.paused?t('resume'):t('pause')}</button>`}</div></div>
<div class="row sp" style="margin-top:16px"><div class="hd" style="margin:0">${ic('compass',22)}<h2 style="font-size:18px">${t('stagesT')}</h2></div><span class="muted sm">${t('planVsExec')}</span></div>
${n<7&&!ro?`<div class="card" style="border-color:var(--gold-bd)"><h3>${n?t('finishPlanT'):t('howPlanT')}</h3><p class="muted sm" style="margin:2px 0 10px">${t('quickPlanX',{n:7-n})}</p><button class="btn big" onclick="quickPlan(${g.id})">⚡ ${t('quickPlan')}</button><button class="btn sec" style="margin-top:8px" onclick="openStage(${g.id},${nextUnplanned(g)},2)">✍️ ${t('continuePlanS',{s:ST(nextUnplanned(g)).n})}</button></div>`:''}
${rows}</div>`}
/* one tap: every unplanned stage gets its first suggested step, one week each, back to back */
function quickPlan(gid){const g=G(gid);if(!g||g.paused)return;const last=g.stages.filter(s=>s.planned&&s.plan.end).map(s=>s.plan.end);let st=last.length?Math.max(mid(now()),addD(Math.max(...last),1)):mid(now());
 live().forEach(i=>{const d=g.stages[i];if(d.planned)return;const s=ST(i);d.plan.actions=d.plan.actions.length?d.plan.actions:[s.acts[0]];d.plan.start=st;d.plan.end=addD(st,6);d.plan.measure=d.plan.measure||L().quickMeasure;d.planned=true;d.quick=true;syncActions(g,i);st=addD(st,7)});
 g.last=now();save();toast(t('quickPlanDone'));render()}
function renewStage(gid,i){const p=G(gid).stages[i].plan,du=between(p.start,p.end);p.start=mid(now());p.end=addD(p.start,du);save();toast(t('renewed'));render()}

/* ---------- reports ---------- */
function tReports(){const ins=insights(),bl=ins.filter(x=>x.k==='blind'),rc=ins.filter(x=>x.k==='rec'),ge=activeGoals().map(goalExec).filter(x=>x!==null),av=ge.length?Math.round(avg(ge)):null,h=S.history;
return `<div class="wrap"><h1 style="margin-top:4px">${t('navReports')}</h1><p class="muted">${t('reportsX')}</p>
<div class="stats" style="margin-top:12px"><div><b>${activeDays()}/7</b><span>${t('activeDays')}</span></div><div><b>${activeGoals().length}</b><span>${t('goalsW')}</span></div><div><b>${av===null?'—':av+'%'}</b><span>${t('avgExec')}</span></div></div>
<div class="card" id="t-whist" style="cursor:pointer" onclick="openWheelHist()"><div class="row"><span class="bigic" style="width:52px;height:52px;font-size:24px">🎡</span><div style="flex:1"><h3>${t('wheelRatingBtn')}</h3><span class="muted sm">${h.length?t('nRatings',{n:h.length})+' · '+t('lastOn',{d:fmt(h[h.length-1].d)}):t('noRatings')}</span></div>${ic('chev',20)}</div></div>
${activeGoals().length?`<h3 style="margin-top:18px">📊 ${t('planVsExecT')}</h3>${activeGoals().map(g=>`<div class="card" style="padding:12px 14px;cursor:pointer" onclick="openGoal(${g.id})"><div class="row sp"><h3 style="font-size:14.5px">${DIM_IC[g.dim]} ${esc(g.title)}</h3>${ic('chev',16)}</div>${live().map(i=>{const x=exec(g,i);return `<div class="row" style="gap:8px;margin-top:6px"><span class="sm" style="width:70px">${STG_IC[i]} ${ST(i).n}</span><div class="bar" style="flex:1;height:8px">${x?`<i style="width:${x.pct}%"></i>`:''}</div><span class="sm muted" style="width:62px;text-align:end">${x?(x.future?t('notStarted'):x.pct+'%'):t('notPlanned')}</span></div>`}).join('')}</div>`).join('')}`:''}
<div class="secT"><span class="tag b">${t('blindSpots')}</span><span class="muted sm">${bl.length}</span></div>
${bl.length?more(bl,'b'):`<div class="card muted">${S.history.length?t('noBlind'):t('blindAfter')}</div>`}
${rc.length?`<div class="secT"><span class="tag">${t('recs')}</span><span class="muted sm">${rc.length}</span></div>${more(rc,'r')}`:''}</div>`}
function more(a,k){const all=(S.insAll||{})[k];return a.slice(0,all?a.length:3).map(insCard).join('')+(a.length>3?`<button class="lnk" style="margin:4px auto 10px" onclick="S.insAll=Object.assign({},S.insAll,{${k}:${!all}});save();render()">${all?t('showLess'):t('showMore',{n:a.length-3})}</button>`:'')}

/* ---------- stage planning ---------- */
function openStage(gid,i,st){const g=G(gid);if(g&&g.paused&&st!==0)st=2;go('stage',{gid,si:i,step:st||0,newAct:'',cal:null,showCal:false})}
function actOpts(s,d){const x=d.x||{},o=[];if(s.ifthen&&(x.if||'').trim()&&(x.then||'').trim())o.push(t('ifThenJoin',{a:x.if.trim(),b:x.then.trim()}));if(s.woop&&(x.p||'').trim())o.push(x.p.trim());return o.concat(s.acts)}
function tool(s,d,P,ro){const x=d.x,dis=ro?'disabled':'',F=(k,l,ph,ta)=>`<label class="f">${l}</label>${ta?`<textarea ${dis} style="min-height:60px" placeholder="${esc(ph)}" oninput="${P}.x.${k}=this.value;save()">${esc(x[k])}</textarea>`:`<input ${dis} type="text" placeholder="${esc(ph)}" value="${esc(x[k])}" oninput="${P}.x.${k}=this.value;save()">`}`,w=L().woop,it=L().ifthen;
if(s.woop)return `<div class="card tool"><h3>🌟 ${w.t}</h3><p class="muted sm">${w.x}</p>${F('w',w.w,w.wph)}${F('o',w.o,w.oph,1)}${F('b',w.b,w.bph)}${F('p',w.p,w.pph)}</div>`;
if(s.ifthen)return `<div class="card tool"><h3>🔗 ${it.t}</h3><p class="muted sm">${it.x}</p>${F('if',it.if,it.ifph)}${F('then',it.then,it.thenph)}</div>`;return ''}
function calendar(pl){const c=S.cal||(S.cal={y:new Date(pl.start).getFullYear(),m:new Date(pl.start).getMonth(),pick:'start'});const wk0=L().weekStart,first=new Date(c.y,c.m,1),off=(first.getDay()-wk0+7)%7,n=new Date(c.y,c.m+1,0).getDate(),t0=mid(now());
let cells='';for(let k=0;k<off;k++)cells+='<span></span>';for(let d=1;d<=n;d++){const tt=new Date(c.y,c.m,d).getTime(),sel=tt===pl.start||tt===pl.end,inR=tt>pl.start&&tt<pl.end;cells+=`<button class="cd ${sel?'sel':''} ${inR?'rng':''} ${tt===t0?'td':''} ${tt<t0?'past':''}" onclick="pickDay(${tt})">${d}</button>`}
return `<div class="cal"><div class="row sp"><button class="ib" style="width:34px;height:34px" onclick="calNav(-1)" aria-label="${esc(t('prevMonth'))}">${ic('back',16)}</button><b>${first.toLocaleDateString(L().locale,{month:'long',year:'numeric'})}</b><button class="ib" style="width:34px;height:34px" onclick="calNav(1)" aria-label="${esc(t('nextMonth'))}">${ic('chev',16)}</button></div>
<div class="cg ch2">${L().wdShort.map(x=>`<span>${x}</span>`).join('')}</div><div class="cg">${cells}</div>
<div class="row" style="gap:6px;margin-top:8px"><button class="chip ${c.pick==='start'?'on':''}" onclick="S.cal.pick='start';render()">${t('pickStart')}</button><button class="chip ${c.pick==='end'?'on':''}" onclick="S.cal.pick='end';render()">${t('pickEnd')}</button></div></div>`}
function calNav(d){const c=S.cal;c.m+=d;if(c.m<0){c.m=11;c.y--}if(c.m>11){c.m=0;c.y++}render()}
function pickDay(tt){const pl=CG().stages[S.si].plan,c=S.cal;if(c.pick==='start'){const du=between(pl.start,pl.end);pl.start=tt;if(pl.end<tt)pl.end=addD(tt,Math.max(du,0));c.pick='end'}else{if(tt<pl.start){pl.end=pl.start;pl.start=tt}else pl.end=tt;c.pick='start'}save();render()}
function preset(n){const pl=CG().stages[S.si].plan;pl.start=mid(now());pl.end=addD(pl.start,n-1);S.cal=null;save();render()}
function vStage(){const g=CG(),i=S.si,s=ST(i),d=g.stages[i],p=S.step,gi=S.goals.indexOf(g),P=`S.goals[${gi}].stages[${i}]`,ro=!!g.paused,dis=ro?'disabled':'';let b='';
if(p===0)b=`<div class="card"><p>${s.learn}</p><div class="note" style="margin-bottom:0">💡 ${s.idea}</div></div><div class="card goal" style="font-size:14px">🎯 ${t('goalC')} <b>${esc(g.title)}</b></div>${s.woop?SAFE():''}<button class="lnk" style="margin:0 auto" onclick="openItem('stage-${i}')">${t('moreInLearn')}</button>`;
if(p===1)b=(s.vals?`<label class="f">${t('top3Values')}</label><div class="chips">${L().values.map((v,k)=>`<button ${dis} class="chip ${d.vals.includes(k)?'on':''}" onclick="togVal(${k})">${v}</button>`).join('')}</div>`:'')+s.qs.map((q,k)=>`<label class="f">${k+1}. ${q}</label><textarea ${dis} placeholder="${esc(s.qph[k])}" oninput="${P}.ans[${k}]=this.value;save()">${esc(d.ans[k])}</textarea>`).join('')+`<div class="card tool" style="margin-top:16px"><h3>🛠️ ${t('exercise')}</h3><p class="muted sm" style="margin:4px 0 8px">${s.ex}</p><textarea ${dis} placeholder="${esc(s.exph)}" oninput="${P}.ex=this.value;save()">${esc(d.ex)}</textarea></div>`+tool(s,d,P,ro)+`<p class="muted sm">💾 ${t('autoSave')}</p>`;
if(p===2){const pl=d.plan;if(!pl.start){pl.start=mid(now());pl.end=addD(pl.start,6)}if(!ro&&!d.planned&&!d.pre){d.pre=1;if(!pl.actions.length)pl.actions=[s.acts[0]]}const du=between(pl.start,pl.end)+1;
if(ro)b=`<div class="ro">⏸ ${t('pausedRO')}</div>${pl.focus?`<div class="card"><h3>🎯 ${t('focusQ')}</h3><p class="lp">${esc(pl.focus)}</p></div>`:''}<div class="card"><h3>✅ ${t('dailySteps')}</h3>${pl.actions.map(a=>`<div class="li">• ${esc(a)}</div>`).join('')||'<p class="muted">—</p>'}<div class="range"><div><small>${t('startW')}</small><b>${fmt(pl.start)}</b></div><span>←</span><div><small>${t('endW')}</small><b>${fmt(pl.end)}</b></div><div class="du">${t('nDays',{n:du})}</div></div></div>`;
else b=`<label class="f">🎯 ${t('focusQ')}</label><textarea oninput="${P}.plan.focus=this.value;save()" placeholder="${esc(s.ph)}">${esc(pl.focus)}</textarea>
<label class="f">✅ ${t('dailySteps13')}</label><div class="chips">${actOpts(s,d).map((a,k)=>`<button class="chip ${pl.actions.includes(a)?'on':''}" onclick="togAct(actOpts(ST(${i}),${P})[${k}])">${esc(a)}</button>`).join('')}${pl.actions.filter(a=>!actOpts(s,d).includes(a)).map(a=>`<button class="chip on" onclick="remAct(${pl.actions.indexOf(a)})">${esc(a)} ✕</button>`).join('')}</div>
<div class="row" style="margin-top:10px"><input type="text" placeholder="${esc(s.stepph)}" value="${esc(S.newAct)}" oninput="S.newAct=this.value"><button class="btn sm sec" onclick="addOwn()">${t('add')}</button></div>
<label class="f">📅 ${t('stageDur')}</label><div class="chips">${DUR_DAYS.map((v,k)=>`<button class="chip ${du===v&&mid(pl.start)===mid(now())?'on':''}" onclick="preset(${v})">${L().dur[k]}</button>`).join('')}</div>
<div class="range"><div><small>${t('startW')}</small><b>${fmt(pl.start)}</b></div><span>${isRTL()?'←':'→'}</span><div><small>${t('endW')}</small><b>${fmt(pl.end)}</b></div><div class="du">${t('nDays',{n:du})}</div></div>
${S.showCal?calendar(pl):`<button class="lnk" style="margin:8px 0 0" onclick="S.showCal=true;render()">📅 ${t('customDates')}</button>`}
<label class="f">📏 ${t('successSign')}</label><input type="text" value="${esc(pl.measure)}" oninput="${P}.plan.measure=this.value;save()" placeholder="${esc(t('measurePh'))}">
<label class="f">📝 ${t('reflOpt')}</label><textarea oninput="${P}.refl=this.value;save()" placeholder="${esc(s.reflph)}">${esc(d.refl)}</textarea>
<div class="note">${t('afterSave')}</div>
<button class="btn" onclick="savePlan()">${t('savePlan')} ${ic('check',18)}</button>`}
const tabs=[t('tabExplain'),t('tabActs'),t('tabPlan')],ti=['book','compass','check'];
return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button>
<div class="row" style="margin-top:10px"><span class="bigic">${s.icon}</span><div style="flex:1"><span class="muted sm">${esc(g.title)} · ${t('stageOf',{n:i+1})}</span><h1>${s.n}</h1></div></div>
<div class="seg">${tabs.map((n,k)=>`<span class="${k===p?'on':''}" onclick="S.step=${k};save();render()">${ic(ti[k],15)} ${n}</span>`).join('')}</div></div>
<div class="wrap">${b}${p<2?`<button class="btn" style="margin-top:16px" onclick="S.step++;save();render();scrollTo(0,0)">${t('nextC')} ${tabs[p+1]} ${ic('chev',18)}</button>`:''}</div>`}
function togVal(v){const d=CG().stages[S.si];d.vals=d.vals.includes(v)?d.vals.filter(x=>x!==v):d.vals.length<3?[...d.vals,v]:(toast(t('only3Values')),d.vals);save();render()}
function togAct(a){const pl=CG().stages[S.si].plan;if(pl.actions.includes(a))pl.actions=pl.actions.filter(x=>x!==a);else if(pl.actions.length<3)pl.actions.push(a);else toast(t('max3Steps'));save();render()}
function remAct(k){CG().stages[S.si].plan.actions.splice(k,1);save();render()}
function addOwn(){const x=(S.newAct||'').trim(),pl=CG().stages[S.si].plan;if(!x)return;if(pl.actions.length>=3)return toast(t('max3Steps'));pl.actions.push(x);S.newAct='';save();render()}
function savePlan(){const g=CG(),i=S.si,d=g.stages[i];if(!d.plan.actions.length)return toast(t('needOneStep'));
const first=!d.planned;d.planned=true;g.last=now();syncActions(g,i);const nx=nextUnplanned(g);
if(first&&nx>=0){toast(t('savedN',{n:plannedN(g)}));S.stack.pop();openStage(g.id,nx,2)}else{toast(first?t('planComplete'):t('planSaved'));S.stack.pop();openGoal(g.id)}}
function syncActions(g,i){const pl=g.stages[i].plan.actions,old=S.actions.filter(a=>a.active&&a.gid===g.id&&a.stage===i);
old.forEach(a=>{if(!pl.includes(a.text))a.active=false});pl.forEach((x,k)=>{if(!old.some(a=>a.text===x))S.actions.push({id:now()*10+k,text:x,gid:g.id,stage:i,log:[],created:now(),active:true})})}
function toggleAct(id){const a=S.actions.find(x=>x.id===id),td=today(),g=G(a.gid);if(g&&g.paused)return toast(t('pausedRO'));if(a.log.includes(td))a.log=a.log.filter(x=>x!==td);else{a.log.push(td);toast(t('newPoint'));if(g)g.last=now()}save();render()}

/* ---------- wheel check-in (new rating; never deletes old ones) ---------- */
function openCheckin(){S.tmp=[...W()];S.note='';go(S.history.length?'checkin':'wheel')}
function vCheckin(){return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:8px">${t('newRatingT')}</h2><p class="muted">${t('checkinX')}</p></div><div class="wrap">
<div class="card">${sliders(true)}</div><label class="f">${t('weekNote')}</label><textarea placeholder="${esc(t('weekNotePh'))}" oninput="S.note=this.value;save()">${esc(S.note)}</textarea>
<button class="btn" style="margin-top:14px" onclick="saveCheckin()">${t('saveSeeHist')}</button></div>`}
function saveCheckin(){S.history.push({d:now(),s:[...S.tmp],note:S.note||''});toast(t('ratingSaved'));S.stack=[];S.screen='main';S.tab='reports';go('whist',{wh:null})}
