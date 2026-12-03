/* ================= رحلة الحياة · معرفتي (external content) + مكتبتي ================= */
'use strict';
let CONTENT={version:'',items:[]},CSRC='none';
const validContent=d=>d&&typeof d==='object'&&Array.isArray(d.items)&&d.items.every(x=>x&&x.ref&&x.lang&&x.title&&x.type);
/* reads content at startup: bundled copy + last cached copy (newest wins), then tries the online file */
async function loadContent(){let bundled=null,cached=null;
 try{const r=await fetch('content.json',{cache:'no-cache'});if(r.ok){const d=await r.json();if(validContent(d))bundled=d}}catch(e){}
 try{const c=localStorage.getItem('lj_content');if(c){const d=JSON.parse(c);if(validContent(d))cached=d}}catch(e){}
 const pick=cached&&(!bundled||String(cached.version)>String(bundled.version))?cached:bundled;
 if(pick){CONTENT=pick;CSRC=pick===cached?'cache':'bundled';render()}
 if(CONTENT_URL&&navigator.onLine!==false){try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),6000);
  const r=await fetch(CONTENT_URL+(CONTENT_URL.includes('?')?'&':'?')+'v='+Date.now(),{signal:ctl.signal,cache:'no-store'});clearTimeout(tm);
  if(r.ok){const d=await r.json();if(validContent(d)&&String(d.version)>=String(CONTENT.version||'')){CONTENT=d;CSRC='remote';try{localStorage.setItem('lj_content',JSON.stringify(d))}catch(e){}render()}}}catch(e){}}}
function items(){const l=LANG(),all=CONTENT.items||[];const mine=all.filter(x=>x.lang===l);return mine.length?mine:all.filter(x=>x.lang==='ar')}
const itemBy=ref=>items().find(x=>x.ref===ref);
const TYPE_IC={stage:'🧭',tool:'🛠️',article:'📄',fact:'🔬',tip:'💡'};
const isNew=x=>{const d=Date.parse(x.date);return d&&now()-d<=7*DAY&&now()-d>=-DAY};
function metaLine(x){const p=[`${t('type_'+x.type)}`];if(x.mins)p.push(t('minsN',{n:x.mins}));if(x.stage!=null)p.push(STG_IC[x.stage]+' '+ST(x.stage).n);if(x.dim!=null)p.push(DIM_IC[x.dim]+' '+dimS(x.dim));if(x.date)p.push(fmtY(Date.parse(x.date)));return `<div class="meta">${p.map(s=>`<span>${esc(s)}</span>`).join('<span>·</span>')}</div>`}
function favBtn(on,fn){return `<button class="kb2 ${on?'on':''}" onclick="event.stopPropagation();${fn}" aria-label="${esc(t('favorite'))}" aria-pressed="${on}">${on?'★':'☆'}</button>`}
function readBtn(on,fn){return `<button class="kb2 rd ${on?'on':''}" onclick="event.stopPropagation();${fn}" aria-label="${esc(t('markRead'))}" aria-pressed="${on}">${ic('check',16,2.4)}</button>`}
function togK(list,ref){const a=S[list];S[list]=a.includes(ref)?a.filter(x=>x!==ref):[...a,ref];save();render()}
function kRow(x){const rd=S.kread.includes(x.ref);return `<div class="ki ${rd?'read':''}"><span class="kic">${x.icon||TYPE_IC[x.type]}</span><div class="kb" onclick="openItem('${x.ref}')"><h3>${esc(x.title)}</h3>${metaLine(x)}</div>${favBtn(S.kfav.includes(x.ref),`togK('kfav','${x.ref}')`)}${readBtn(rd,`togK('kread','${x.ref}')`)}</div>`}
function recommend(){const its=items().filter(x=>(x.type==='article'||x.type==='tool')&&!S.kread.includes(x.ref));if(!its.length)return null;const cs=curStage(),wd=weakDim();let best=null;
 its.forEach(x=>{let sc=0;if(cs!==null&&x.stage===cs)sc+=3;if(wd!==null&&x.dim===wd)sc+=3;if(x.type==='article')sc+=1;const a=(now()-Date.parse(x.date))/DAY;if(a>=0)sc+=Math.max(0,1-a/60);if(!best||sc>best.sc)best={it:x,sc}});
 const b=best.it,why=[];if(cs!==null&&b.stage===cs)why.push(t('recWhyStage',{s:ST(cs).n}));if(wd!==null&&b.dim===wd)why.push(t('recWhyDim',{d:dimN(wd)}));return {it:b,why}}

/* ---------- learn tab ---------- */
function tLearn(){const q=(S.kq||'').trim();
return `<div class="wrap"><h1 style="margin-top:4px">${t('navLearn')}</h1><p class="muted">${t('learnX')}</p>
<div class="srch">${ic('search',18)}<input type="search" id="kq" value="${esc(S.kq)}" placeholder="${esc(t('searchPh'))}" oninput="S.kq=this.value;render()"></div>
<div class="seg" id="t-lib">${[['explore','🧭 '+t('explore')],['diary','📔 '+t('diary')],['lib','🔖 '+t('myLibrary')]].map(([k,n])=>`<span class="${S.ktab===k?'on':''}" onclick="S.ktab='${k}';save();render()">${n}</span>`).join('')}</div>
${q?searchResults(q):S.ktab==='lib'?libView():S.ktab==='diary'?diaryView():exploreView()}</div>`}
function searchResults(q){const n=s=>String(s||'').toLowerCase(),Q=n(q),c=items().filter(x=>n(x.title+' '+x.summary+' '+(x.sections||[]).map(s=>(s.p||'')+(s.list||[]).join(' ')).join(' ')).includes(Q)),l=S.lib.filter(x=>n(x.title+' '+x.text+' '+x.url+' '+x.tag).includes(Q)),dy=diaryAll().filter(x=>n(x.text+' '+(x.q||'')+' '+(x.label||'')).includes(Q));
 return `<p class="muted sm" style="margin-top:8px">${t('nResults',{n:c.length+l.length+dy.length})}</p>${dy.length?`<div class="card">${dy.map(diaryRow).join('')}</div>`:''}${l.length?`<div class="card">${l.map(libRow).join('')}</div>`:''}${c.length?`<div class="card">${c.map(kRow).join('')}</div>`:''}${!c.length&&!l.length&&!dy.length?`<div class="card muted center">${t('noResults')}</div>`:''}`}
function exploreView(){const its=items();if(!its.length)return `<div class="card muted center">${t('contentLoading')}</div>`;
 const wd=weakDim()??new Date().getDate()%8,tip=its.find(x=>x.type==='tip'&&x.dim===wd),rec=recommend(),nw=its.filter(isNew).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)),
 stg=live().map(i=>its.find(x=>x.type==='stage'&&x.stage===i)).filter(Boolean),tools=its.filter(x=>x.type==='tool'),facts=its.filter(x=>x.type==='fact'),arts=its.filter(x=>x.type==='article');
 return `${tip?`<div class="card goal"><div class="hd">💡<h3>${t('tipOfDay',{d:dimN(wd)})}</h3></div><p style="font-size:14.5px">${esc(tip.summary)}</p></div>`:''}
${rec?`<div class="card rec" id="t-rec"><span class="tag b">✨ ${t('forYou')}</span><div class="ki" style="border:0;padding-bottom:0"><span class="kic">${rec.it.icon||TYPE_IC[rec.it.type]}</span><div class="kb" onclick="openItem('${rec.it.ref}')"><h3>${esc(rec.it.title)}</h3>${metaLine(rec.it)}</div></div>${rec.why.length?`<p class="muted sm" style="margin-top:6px">${t('becauseC')} ${esc(rec.why.join(t('andW')))}</p>`:''}<button class="btn sm bl" style="margin-top:8px" onclick="openItem('${rec.it.ref}')">${t('readNow')}</button></div>`:''}
${nw.length?`<h3 style="margin-top:16px">🆕 ${t('newThisWeek')}</h3><div class="hs">${nw.map(x=>`<div class="nw" onclick="openItem('${x.ref}')"><span class="tag g">${t('type_'+x.type)}</span><b>${esc(x.title)}</b><small>${x.mins?t('minsN',{n:x.mins})+' · ':''}${fmt(Date.parse(x.date))}</small></div>`).join('')}</div>`:''}
<h3 style="margin-top:16px">${t('howItWorks')}</h3>
<div class="flow"><div><span>🎡</span><b>${t('wheelTitle')}</b><small>${t('whereNow')}</small></div><i>${isRTL()?'←':'→'}</i><div><span>🎯</span><b>${t('goalsW')}</b><small>${t('whatWant')}</small></div><i>${isRTL()?'←':'→'}</i><div><span>🧭</span><b>${t('stagesT')}</b><small>${t('planPlusDaily')}</small></div></div>
<div class="row sp" style="margin-top:18px"><h3>${t('sevenStages')}</h3><span class="muted sm">${t('tapDetails')}</span></div>
<div class="lgrid">${stg.map(x=>`<button class="lc" onclick="openItem('${x.ref}')"><span>${STG_IC[x.stage]}</span><b>${esc(ST(x.stage).n)}</b><small>${esc(ST(x.stage).sub)}</small></button>`).join('')}</div>
${tools.length?`<h3 style="margin-top:18px">🛠️ ${t('tools')}</h3><div class="card">${tools.map(kRow).join('')}</div>`:''}
${facts.length?`<h3 style="margin-top:18px">🔬 ${t('facts')}</h3><div class="hs">${facts.map(f=>`<div class="fact" onclick="openItem('${f.ref}')"><span>${f.icon||'🔬'}</span><b>${esc(f.title)}</b><p>${esc(f.summary)}</p></div>`).join('')}</div>`:''}
${arts.length?`<h3 style="margin-top:18px">📄 ${t('articles')}</h3><div class="card">${arts.map(kRow).join('')}</div>`:''}
<p class="muted sm center" style="margin-top:8px">${t('contentVer',{v:esc(CONTENT.version||'—')})}</p>`}
function openItem(ref){go('lesson',{lesson:ref})}
function applyBtns(i){const gs=activeGoals();return gs.length?`<h3 style="margin-top:14px">${t('applyToGoal')}</h3>${gs.map(g=>`<div class="gl" onclick="openStage(${g.id},${i},${g.stages[i].planned?2:1})"><span style="font-size:22px">${DIM_IC[g.dim]}</span><div style="flex:1"><h3 style="font-size:14px">${esc(g.title)}</h3><span class="muted sm">${g.stages[i].planned?t('plannedOpen'):t('notPlannedYet')}</span></div>${ic('chev',18)}</div>`).join('')}`:`<button class="btn" style="margin-top:14px" onclick="newGoal()">${ic('plus',18)} ${t('addGoalToApply')}</button>`}
function vLesson(){const x=itemBy(S.lesson);if(!x)return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('navLearn')}</button><div class="card muted center" style="margin-top:20px">${CONTENT.items.length?t('itemMissing'):t('contentLoading')}</div></div>`;
 const rd=S.kread.includes(x.ref),fv=S.kfav.includes(x.ref),ic2=x.type==='stage'?STG_IC[x.stage]:(x.icon||TYPE_IC[x.type]);
 const sec=s=>{const cls=s.style==='example'?'card goal':s.style==='note'?'note':s.style==='tool'?'card tool':'card';return `<div class="${cls}">${s.h?`<h3>${esc(s.h)}</h3>`:''}${s.p?`<p class="lp">${esc(s.p)}</p>`:''}${s.list?s.list.map(y=>`<div class="li">• ${esc(y)}</div>`).join(''):''}${s.steps?s.steps.map((y,j)=>`<div class="stp"><span>${j+1}</span><p>${esc(y)}</p></div>`).join(''):''}</div>`};
 const ap=x.type==='stage'?x.stage:x.applyStage;
 return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('navLearn')}</button>
<div class="row" style="margin-top:8px;align-items:flex-start"><span class="bigic">${ic2}</span><div style="flex:1"><span class="tag g">${t('type_'+x.type)}</span><h1 style="margin-top:4px">${esc(x.title)}</h1>${metaLine(x)}</div></div></div><div class="wrap">
${x.summary?`<p class="lp" style="margin-top:4px">${esc(x.summary)}</p>`:''}${(x.sections||[]).map(sec).join('')}
${x.stage===3&&x.type==='stage'?SAFE():''}
${x.url?`<a class="btn sec" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('link',18)} ${t('openLink')}</a>`:''}
${x.type==='tool'&&ap==null?`<div class="note">📍 ${t('toolAnyStage')}</div>`:''}${x.type==='tool'&&ap!=null?`<div class="note">📍 ${t('toolInStage',{s:ST(ap).n})}</div>`:''}
${ap!=null?applyBtns(ap):''}
<div class="row" style="margin-top:16px"><button class="btn ${fv?'gold':'sec'}" onclick="togK('kfav','${x.ref}')">${fv?'★':'☆'} ${fv?t('inFavorites'):t('addFavorite')}</button><button class="btn ${rd?'':'sec'}" onclick="togK('kread','${x.ref}')">${ic('check',18)} ${rd?t('readDone'):t('markRead')}</button></div></div>`}

/* ---------- my library ---------- */
const LIB_TAGS=()=>[...new Set([...L().libTags,...S.lib.map(x=>x.tag).filter(Boolean)])];
function libRow(x){return `<div class="ki ${x.read?'read':''}"><span class="kic">${x.kind==='link'?'🔗':'📝'}</span><div class="kb" onclick="openLib(${x.id})"><h3>${esc(x.title||x.url||t('untitled'))}</h3><div class="meta">${x.tag?`<span>#${esc(x.tag)}</span><span>·</span>`:''}${x.stage!=null?`<span>${STG_IC[x.stage]} ${esc(ST(x.stage).n)}</span><span>·</span>`:''}<span>${fmt(x.date)}</span></div></div>${favBtn(x.fav,`libTog(${x.id},'fav')`)}${readBtn(x.read,`libTog(${x.id},'read')`)}</div>`}
function libView(){const f=S.kf,fl=x=>f==='fav'?x.fav:f==='unread'?!x.read:f==='link'?x.kind==='link':f==='note'?x.kind==='note':true;
 const list=S.lib.filter(fl).sort((a,b)=>b.date-a.date),favC=f==='all'||f==='fav'?items().filter(x=>S.kfav.includes(x.ref)):[];
 return `<div class="row sp" style="margin-top:10px"><p class="muted sm">${t('libX')}</p><button class="btn sm" onclick="go('libedit',{ledit:null})">${ic('plus',16)} ${t('add')}</button></div>
<div class="chips">${[['all',t('all')],['fav','★ '+t('favorites')],['unread',t('unread')],['link','🔗 '+t('links')],['note','📝 '+t('notes')]].map(([k,n])=>`<button class="chip ${f===k?'on':''}" onclick="S.kf='${k}';save();render()">${n}</button>`).join('')}</div>
${list.length?`<div class="card">${list.map(libRow).join('')}</div>`:`<div class="card muted center">${S.lib.length?t('noneInFilter'):t('libEmpty')}</div>`}
${favC.length?`<h3 style="margin-top:14px">★ ${t('favFromLearn')}</h3><div class="card">${favC.map(kRow).join('')}</div>`:''}`}
function libTog(id,k){const x=S.lib.find(y=>y.id===id);x[k]=!x[k];save();render()}
function openLib(id){const x=S.lib.find(y=>y.id===id);if(x.kind==='link'&&x.url){if(!x.read){x.read=true;save()}window.open(x.url,'_blank');render();return}go('libedit',{ledit:id})}
function vLibEdit(){let x=S.ledit?S.lib.find(y=>y.id===S.ledit):S._ld;if(!x){x=S._ld={id:null,kind:'link',title:'',url:'',text:'',stage:null,tag:'',fav:false,read:false}}
 const P=S.ledit?`S.lib.find(y=>y.id===${S.ledit})`:'S._ld',B=k=>`oninput="${P}.${k}=this.value;save()"`;
 return `<div class="top"><button class="back" onclick="S._ld=null;sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:6px">${S.ledit?t('editItem'):t('addToLib')}</h2></div><div class="wrap">
<div class="seg">${[['link','🔗 '+t('link')],['note','📝 '+t('note')]].map(([k,n])=>`<span class="${x.kind===k?'on':''}" onclick="${P}.kind='${k}';save();render()">${n}</span>`).join('')}</div>
<label class="f">${t('title')}</label><input type="text" value="${esc(x.title)}" ${B('title')} placeholder="${esc(x.kind==='link'?t('libTitlePhL'):t('libTitlePhN'))}">
${x.kind==='link'?`<label class="f">${t('link')}</label><input type="url" dir="ltr" value="${esc(x.url)}" ${B('url')} placeholder="https://…">`:''}
<label class="f">${x.kind==='link'?t('whySave'):t('note')}</label><textarea ${B('text')} placeholder="${esc(x.kind==='link'?t('libWhyPh'):t('libNotePh'))}">${esc(x.text)}</textarea>
<label class="f">${t('stageW')}</label><div class="chips"><button class="chip ${x.stage==null?'on':''}" onclick="${P}.stage=null;save();render()">${t('none')}</button>${live().map(i=>`<button class="chip ${x.stage===i?'on':''}" onclick="${P}.stage=${i};save();render()">${STG_IC[i]} ${ST(i).n}</button>`).join('')}</div>
<label class="f">${t('tag')}</label><input type="text" value="${esc(x.tag)}" ${B('tag')} placeholder="${esc(t('tagPh'))}"><div class="chips">${LIB_TAGS().map((g,k)=>`<button class="chip ${x.tag===g?'on':''}" onclick="${P}.tag=LIB_TAGS()[${k}];save();render()">#${esc(g)}</button>`).join('')}</div>
<button class="btn" style="margin-top:18px" onclick="saveLib()">${t('save')}</button>
${S.ledit?`${x.kind==='link'&&x.url?`<a class="btn sec" style="margin-top:10px" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('link',18)} ${t('openLink')}</a>`:''}<button class="btn warn" style="margin-top:10px" onclick="delLib(${x.id})">${t('delete')}</button>`:''}</div>`}
function saveLib(){const x=S.ledit?S.lib.find(y=>y.id===S.ledit):S._ld;if(!x)return;x.title=(x.title||'').trim();x.url=(x.url||'').trim();x.tag=(x.tag||'').trim().replace(/^#/,'');
 if(x.kind==='link'){if(!x.url)return toast(t('needLink'));if(!/^https?:\/\//i.test(x.url))x.url='https://'+x.url}else if(!x.title&&!(x.text||'').trim())return toast(t('needNote'));
 if(!S.ledit){x.id=now();x.date=now();S.lib.push(x);S._ld=null;toast(t('addedToLib'))}else toast(t('saved'));S.ktab='lib';S.kq='';S.stack.pop();S.screen='main';S.tab='learn';save();render()}
function delLib(id){if(!confirm(t('confirmDelItem')))return;S.lib=S.lib.filter(y=>y.id!==id);S.stack.pop();S.screen='main';S.tab='learn';save();render()}

/* ---------- يومياتي (diary): own entries + stage reflections + rating notes in one place ---------- */
const MOODS=['😞','😕','😐','🙂','😄'];
const dayPrompt=()=>L().prompts[Math.floor(mid(now())/DAY)%L().prompts.length];
/* everything written in the app, newest first; auto items are read-only here and edited where they were written */
function diaryAll(){const out=S.diary.map(e=>({...e,kind:'own'}));
 S.goals.forEach(g=>g.stages.forEach((s,i)=>{if((s.refl||'').trim())out.push({id:'r'+g.id+'-'+i,kind:'refl',d:g.last,text:s.refl,label:`${STG_IC[i]} ${ST(i).n} · ${g.title}`,gid:g.id,stage:i})}));
 S.history.forEach((h,i)=>{if((h.note||'').trim())out.push({id:'h'+i,kind:'rating',d:h.d,text:h.note,label:'🎡 '+t('wheelTitle'),wh:i})});
 return out.sort((a,b)=>b.d-a.d)}
function diaryRow(e){const g=e.gid!=null?G(e.gid):null,tag=e.kind==='own'?(g?`${DIM_IC[g.dim]} ${esc(g.title)}`:''):esc(e.label),
 open=e.kind==='own'?`go('diaryedit',{dedit:${e.id}})`:e.kind==='refl'?`openStage(${e.gid},${e.stage},2)`:`go('wview',{wh:${e.wh},cmp:false})`;
 return `<div class="jr" style="cursor:pointer" onclick="${open}"><small>${e.mood!=null?MOODS[e.mood]+' ':''}${fmt(e.d,{weekday:'short',day:'numeric',month:'short'})}${tag?' · '+tag:''}${e.kind!=='own'?` · <span class="tag n">${t(e.kind==='refl'?'dReflTag':'dRatingTag')}</span>`:''}</small>${e.q?`<div class="muted sm">❓ ${esc(e.q)}</div>`:''}<div style="white-space:pre-wrap">${esc(e.text)}</div></div>`}
function diaryView(){const D=S.dDraft,f=S.df,all=diaryAll(),list=all.filter(e=>f==='all'||e.kind===f||(f==='goal'&&e.gid!=null)),pr=dayPrompt(),gs=activeGoals();
 const wk=[...Array(7)].map((_,i)=>{const d0=dk(now()-(6-i)*DAY),m=S.diary.filter(e=>dk(e.d)===d0&&e.mood!=null).map(e=>e.mood);return m.length?MOODS[Math.round(avg(m))]:'·'});
 const streak=(()=>{let n=0;for(let i=0;i<365;i++){const d0=dk(now()-i*DAY);if(all.some(e=>dk(e.d)===d0))n++;else if(i>0)break}return n})();
 return `<div class="card" id="t-diary" style="margin-top:12px"><div class="row sp"><h3>✍️ ${t('dToday')}</h3><span class="muted sm">${fmt(now(),{weekday:'long',day:'numeric',month:'long'})}</span></div>
<div class="note" style="margin:8px 0;cursor:pointer" onclick="S.dDraft.q=!S.dDraft.q;save();render()">${D.q?'✓ ':'💡 '}${esc(pr)} <span class="muted sm">· ${D.q?t('dPromptOn'):t('dPromptUse')}</span></div>
<textarea id="dtx" placeholder="${esc(D.q?pr:t('dPh'))}" oninput="S.dDraft.text=this.value;save()" style="min-height:96px">${esc(D.text)}</textarea>
<div class="row sp wrapf" style="margin-top:8px;gap:6px"><div class="row" style="gap:4px" role="radiogroup" aria-label="${esc(t('dMood'))}">${MOODS.map((m,i)=>`<button class="kb2 ${D.mood===i?'on':''}" style="font-size:18px" aria-label="${esc(L().moodNames[i])}" aria-pressed="${D.mood===i}" onclick="S.dDraft.mood=S.dDraft.mood===${i}?null:${i};save();render()">${m}</button>`).join('')}</div></div>
${gs.length?`<div class="chips">${gs.map(g=>`<button class="chip ${D.gid===g.id?'on':''}" onclick="S.dDraft.gid=S.dDraft.gid===${g.id}?null:${g.id};save();render()">${DIM_IC[g.dim]} ${esc(g.title)}</button>`).join('')}</div>`:''}
<button class="btn" style="margin-top:12px" onclick="addDiary()">${ic('check',18)} ${t('dSave')}</button></div>
<div class="row sp" style="margin-top:6px"><div class="row" style="gap:4px" title="${esc(t('dWeekMood'))}"><span class="muted sm">${t('dWeekMood')}:</span>${wk.map(m=>`<span style="font-size:15px">${m}</span>`).join('')}</div>${streak?`<span class="tag g">🔥 ${t('dStreak',{n:streak})}</span>`:''}</div>
<div class="chips" style="margin-top:10px">${[['all',t('all')],['own','✍️ '+t('dMine')],['refl','🧭 '+t('dRefl')],['rating','🎡 '+t('dRatings')],['goal','🎯 '+t('dByGoal')]].map(([k,n])=>`<button class="chip ${f===k?'on':''}" onclick="S.df='${k}';save();render()">${n}</button>`).join('')}</div>
${list.length?`<div class="card">${list.map(diaryRow).join('')}</div>`:`<div class="card muted center">${all.length?t('noneInFilter'):t('dEmpty')}</div>`}
${S.diary.length?`<button class="btn sec" onclick="shareDiary()">📤 ${t('dExport')}</button>`:''}`}
function addDiary(){const D=S.dDraft,x=(D.text||'').trim();if(!x)return toast(t('dNeedText'));const e={id:now(),d:now(),text:x,mood:D.mood,gid:D.gid};if(D.q)e.q=dayPrompt();S.diary.push(e);
 if(D.gid!=null){const g=G(D.gid);if(g)g.last=now()}S.dDraft={text:'',mood:null,gid:null,q:false};save();toast(t('dSaved'));render()}
function vDiaryEdit(){const e=S.diary.find(x=>x.id===S.dedit);if(!e){S.screen='main';return vMain()}const P=`S.diary.find(x=>x.id===${e.id})`,dv=new Date(e.d),iso=`${dv.getFullYear()}-${String(dv.getMonth()+1).padStart(2,'0')}-${String(dv.getDate()).padStart(2,'0')}`;
 return `<div class="top"><button class="back" onclick="sysBack()">${ic('back',18)} ${t('back')}</button><h2 style="margin-top:6px">📔 ${t('dEdit')}</h2></div><div class="wrap">
<label class="f">${t('dDate')}</label><input type="date" value="${iso}" max="${dk(now()).split('-').map((v,i)=>i?v.padStart(2,'0'):v).join('-')}" onchange="if(this.value){const [y,m,d]=this.value.split('-').map(Number),o=new Date(${P}.d);${P}.d=new Date(y,m-1,d,o.getHours(),o.getMinutes()).getTime();save()}" style="width:100%;border:1px solid var(--line);border-radius:14px;padding:12px;font:inherit;background:var(--input);color:var(--ink)">
${e.q?`<div class="note">❓ ${esc(e.q)}</div>`:''}
<label class="f">${t('dText')}</label><textarea style="min-height:160px" oninput="${P}.text=this.value;save()">${esc(e.text)}</textarea>
<label class="f">${t('dMood')}</label><div class="row" style="gap:6px">${MOODS.map((m,i)=>`<button class="kb2 ${e.mood===i?'on':''}" style="font-size:18px" aria-label="${esc(L().moodNames[i])}" onclick="${P}.mood=${P}.mood===${i}?null:${i};save();render()">${m}</button>`).join('')}</div>
<label class="f">${t('goal')}</label><div class="chips"><button class="chip ${e.gid==null?'on':''}" onclick="${P}.gid=null;save();render()">${t('none')}</button>${S.goals.map(g=>`<button class="chip ${e.gid===g.id?'on':''}" onclick="${P}.gid=${g.id};save();render()">${DIM_IC[g.dim]} ${esc(g.title)}</button>`).join('')}</div>
<button class="btn" style="margin-top:18px" onclick="S.stack.pop();S.screen='main';S.tab='learn';S.ktab='diary';save();render();toast(t('saved'))">${t('save')}</button>
<button class="btn warn" style="margin-top:10px" onclick="if(confirm(t('confirmDelItem'))){S.diary=S.diary.filter(x=>x.id!==${e.id});S.stack.pop();S.screen='main';S.tab='learn';save();render()}">${t('delete')}</button></div>`}
function shareDiary(){const txt=S.diary.slice().sort((a,b)=>a.d-b.d).map(e=>{const g=e.gid!=null?G(e.gid):null;return `${fmtY(e.d)}${e.mood!=null?' '+MOODS[e.mood]:''}${g?' · '+g.title:''}\n${e.q?'❓ '+e.q+'\n':''}${e.text}`}).join('\n\n— — —\n\n'),title=t('appName')+' · '+t('diary');
 if(navigator.share){navigator.share({title,text:txt}).catch(()=>{})}else if(navigator.clipboard){navigator.clipboard.writeText(txt).then(()=>toast(t('dCopied'))).catch(()=>toast(t('dCopyFail')))}else toast(t('dCopyFail'))}
