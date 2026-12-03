/* ================= رحلة الحياة · Core: state, language, theme, plans, data helpers ================= */
'use strict';
const APP_VERSION='8.1.0';
/* رابط ملف المحتوى الخارجي (معرفتي). ضع هنا رابطًا مباشرًا لملف content.json على الإنترنت
   (مثل raw.githubusercontent.com/<user>/<repo>/main/www/content.json) ليتحدث المحتوى دون إعادة بناء التطبيق.
   إن تُرك فارغًا أو تعذّر الوصول إليه، يُستخدم آخر نسخة محفوظة ثم النسخة المرفقة داخل التطبيق. */
const CONTENT_URL='';

const DIM_IC=['🏃','🧘','💼','💰','👨‍👩‍👧','🕊️','📚','🎨'];
const STG_IC=['🧠','🤲','💎','💛','🏃','🔁','🏡'];
const STG_FLAG=[{},{},{vals:1},{woop:1},{},{ifthen:1},{}];
const DUR_DAYS=[7,14,21,30];
const LIMITS={none:1,email:3,starter:16,hero:Infinity};
const TRIAL_DAYS=7;
const DAY=864e5,now=()=>Date.now(),dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},ago=t=>Math.floor((now()-t)/DAY);
const mid=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
const addD=(t,n)=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n).getTime()};
const between=(a,b)=>Math.round((mid(b)-mid(a))/DAY);

/* ---------- language ---------- */
function phoneLang(){const ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'ar']);return String(ls[0]||'ar').toLowerCase().startsWith('ar')?'ar':'en'}
const LANG=()=>(S&&S.lang)||phoneLang();
const L=()=>I18N[LANG()]||I18N.ar;
function t(k,v){let s=L().ui[k];if(s==null)s=I18N.ar.ui[k];if(s==null){console.warn('i18n missing',k);s=k}if(v)s=s.replace(/\{(\w+)\}/g,(_,x)=>v[x]!=null?v[x]:'');return s}
const isRTL=()=>L().dir==='rtl';
const dimN=i=>L().dims[i].n, dimS=i=>L().dims[i].s;
const ST=i=>Object.assign({icon:STG_IC[i]},STG_FLAG[i],L().stages[i]);
const fmt=(t0,o)=>new Date(t0).toLocaleDateString(L().locale,o||{day:'numeric',month:'long'});
const fmtY=t0=>fmt(t0,{day:'numeric',month:'long',year:'numeric'});
function applyLang(){const h=document.documentElement;h.lang=LANG();h.dir=L().dir;document.title=t('appName')}

/* ---------- theme ---------- */
const mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function isDark(){const th=(S&&S.theme)||'auto';return th==='dark'||(th==='auto'&&!!(mq&&mq.matches))}
function applyTheme(){const d=isDark();document.documentElement.dataset.theme=d?'dark':'light';const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#0E1913':'#2E6B45'}
if(mq&&mq.addEventListener)mq.addEventListener('change',()=>{if(S&&(S.theme||'auto')==='auto'){applyTheme();render()}});

/* ---------- state ---------- */
let S;
function fresh(){return {v:8,screen:'main',tab:'home',name:'',lang:null,theme:'auto',history:[],goals:[],actions:[],remind:{on:true,time:'20:00',day:'6'},
tmp:[5,5,5,5,5,5,5,5],draft:null,gid:null,si:0,step:0,newAct:'',note:'',open:null,seen:false,tour:null,stack:[],cal:null,lesson:null,off:false,
acct:{email:'',plan:'free',trialStart:null,trialEnd:null},trialWarn:'',notice:null,
lib:[],kfav:[],kread:[],ktab:'explore',kq:'',kf:'all',ledit:null,wh:null,cmp:false,diary:[],dDraft:{text:'',mood:null,gid:null,q:false},df:'all',dedit:null,wheelBig:false,insAll:{},created:now()}}
function newStage(){return {planned:false,ans:[],vals:[],ex:'',x:{},plan:{focus:'',actions:[],start:null,end:null,measure:''},refl:''}}
function migrate(d){if(!d||typeof d!=='object'||!Array.isArray(d.goals)||!Array.isArray(d.history))return null;
 const old=d.v||6,f=fresh();d=Object.assign(f,d);d.v=8;
 d.acct=Object.assign(fresh().acct,d.acct||{});d.dDraft=Object.assign(fresh().dDraft,d.dDraft||{});['lib','kfav','kread','actions','stack','diary'].forEach(k=>{if(!Array.isArray(d[k]))d[k]=[]});
 const AV=I18N.ar.values,EV=I18N.en.values;
 d.goals.forEach(g=>g.stages.forEach(s=>{s.x=s.x||{};s.ans=s.ans||[];s.vals=(s.vals||[]).map(v=>typeof v==='number'?v:AV.indexOf(v)>=0?AV.indexOf(v):EV.indexOf(v)).filter(v=>v>=0)}));
 // early testers with several goals get the free trial so nothing gets paused on first launch
 if(old<8&&d.goals.length>1&&!d.acct.trialEnd){d.acct.plan='starter';d.acct.trialStart=now();d.acct.trialEnd=now()+TRIAL_DAYS*DAY}
 return d}
function load(){let d=null;try{d=localStorage.getItem('lifejourney_v8')||localStorage.getItem('lifejourney_v6');d=d?JSON.parse(d):null}catch(e){d=null}
 S=migrate(d)||fresh();S.tour=null;S.off=false;if(S.screen==='lesson'&&!S.lesson)S.screen='main'}
function save(){try{localStorage.setItem('lifejourney_v8',JSON.stringify(S))}catch(e){}pushWidget()}
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.textContent=m;document.body.appendChild(e);setTimeout(()=>{e.style.opacity=0;setTimeout(()=>e.remove(),300)},2400)}
const snap=()=>({screen:S.screen,tab:S.tab,gid:S.gid,si:S.si,step:S.step,lesson:S.lesson,wh:S.wh,dedit:S.dedit});
function go(sc,extra){const before=snap();if(extra)Object.assign(S,extra);S.screen=sc;const after=snap();if(JSON.stringify(before)!==JSON.stringify(after)){S.stack.push(before);if(S.stack.length>30)S.stack.shift()}save();render();scrollTo(0,0)}
function tab(x){go('main',{tab:x})}
function sysBack(){if(S.tour!==null){endTour();return}if(S.notice){S.notice=null;save();render();return}if(!S.seen&&S.screen==='main'){S.seen=true;save();render();return}
 const p=S.stack.pop();if(p){Object.assign(S,p);save();render();scrollTo(0,0);return}
 if(S.screen!=='main'||S.tab!=='home'){S.screen='main';S.tab='home';save();render();return}sysExit()}
function sysExit(){const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.exitApp)A.exitApp()}

/* ---------- icons ---------- */
const IC={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8"/>',book:'<path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/>',chart:'<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',chevL:'<path d="M15 6l-6 6 6 6"/>',chevR:'<path d="M9 6l6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12l5 5 9-10"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M7 5l12 7-12 7z"/>'};
// back/forward arrows follow reading direction
function ic(n,s=22,w=2){if(n==='back')n=isRTL()?'chevR':'chevL';if(n==='chev')n=isRTL()?'chevL':'chevR';return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`}
const LOGO='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#FFFDF7" stroke="#E2D6B8"/><path d="M30.5 52C16 52 9.5 41 11 27.5c11.5 1 19.5 9.5 19.5 24.5z" fill="#2E6B45"/><path d="M33.5 52C48 52 54.5 41 53 27.5 41.5 28.5 33.5 37 33.5 52z" fill="#6FA35F"/><circle cx="32" cy="15" r="5" fill="#2E6B45"/><path d="M20 19.5c5 5.5 8.5 8 12 8s7-2.5 12-8" stroke="#2E6B45" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M32 27.5V47" stroke="#2E6B45" stroke-width="4" stroke-linecap="round"/></svg>';
const HERO='<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D9A8"/><stop offset=".6" stop-color="#FBEBCB"/><stop offset="1" stop-color="#FDF4E3"/></linearGradient></defs><rect width="400" height="150" fill="url(#sky)"/><circle cx="110" cy="92" r="26" fill="#FFF3D6"/><circle cx="110" cy="92" r="17" fill="#FFE4A3"/><path d="M0 105 L60 72 L110 96 L170 64 L240 100 L400 80 V150 H0Z" fill="#C9D8B4" opacity=".8"/><path d="M0 120 L50 98 L120 116 L190 92 L260 118 L400 102 V150 H0Z" fill="#8FB07F"/><path d="M0 138 L80 118 L150 132 L230 116 L400 130 V150 H0Z" fill="#4E7F48"/><g transform="translate(64 96)" fill="#3B3328"><circle cx="3" cy="-4" r="3.4"/><path d="M0 0h6l1 14h-8z"/><path d="M0 2 L-7 -9 M6 2 L13 -9" stroke="#3B3328" stroke-width="2.2" stroke-linecap="round"/></g></svg>';

/* ---------- plans & limits (UI only; billing comes with the server phase) ---------- */
function tier(){const a=S.acct;if(a.plan==='hero')return 'hero';if(a.plan==='starter'&&a.trialEnd&&now()<a.trialEnd)return 'starter';return a.email?'email':'none'}
const limit=()=>LIMITS[tier()];
const limTxt=()=>limit()===Infinity?'∞':String(limit());
const activeGoals=()=>S.goals.filter(g=>!g.paused);
const trialLeft=()=>{const a=S.acct;return a.plan==='starter'&&a.trialEnd?Math.max(0,Math.ceil((a.trialEnd-now())/DAY)):null};
/* keep active goals within the limit; extra goals become paused (read-only), never deleted */
function enforce(){const a=S.acct;let changed=false;
 if(a.plan==='starter'&&a.trialEnd&&now()>=a.trialEnd){a.plan='free';a.trialEnd=null;a.trialStart=null;S.notice={k:'trialEnded'};changed=true}
 const lim=limit(),act=activeGoals().sort((x,y)=>y.last-x.last);
 if(act.length>lim){const extra=act.slice(lim);extra.forEach(g=>{g.paused='limit';g.pausedAt=now()});if(!S.notice)S.notice={k:'paused',n:extra.length};else S.notice.n=extra.length;changed=true}
 else{let free=lim-act.length;S.goals.filter(g=>g.paused==='limit').sort((x,y)=>y.last-x.last).forEach(g=>{if(free>0){delete g.paused;delete g.pausedAt;free--;changed=true}})}
 const tl=trialLeft();if(tl!==null&&tl<=2&&tl>0&&S.trialWarn!==dk(now())){S.trialWarn=dk(now());setTimeout(()=>toast(t('trialEndsToast',{n:tl})),600);changed=true}
 if(changed)save()}
function canAddGoal(){return activeGoals().length<limit()}

/* ---------- data helpers ---------- */
const W=()=>S.history.length?S.history[S.history.length-1].s:S.tmp;
const PREV=()=>S.history.length>1?S.history[S.history.length-2].s:null;
const G=id=>S.goals.find(g=>g.id===id);
const CG=()=>G(S.gid);
const live=()=>[0,1,2,3,4,5,6];
const plannedN=g=>g.stages.filter(s=>s.planned).length;
const nextUnplanned=g=>g.stages.findIndex(s=>!s.planned);
const today=()=>dk(now());
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const f1=n=>(Math.round(n*10)/10).toFixed(1);
const stActs=(g,i)=>S.actions.filter(a=>a.gid===g.id&&a.stage===i&&a.active);
function win(st){const s=st.plan.start,e=st.plan.end,du=between(s,e)+1,el=between(s,now())+1;return {du,days:Math.max(0,Math.min(du,el)),ended:el>du,future:el<1,s,e}}
function exec(g,i){const st=g.stages[i];if(!st.planned||!st.plan.start)return null;const A=stActs(g,i),w=win(st),ds=[...Array(w.days)].map((_,k)=>dk(addD(w.s,k)));let done=0;A.forEach(a=>done+=a.log.filter(x=>ds.includes(x)).length);const exp=A.length*w.days;return {...w,done,exp,pct:exp?Math.round(done/exp*100):0}}
function goalExec(g){let d=0,e=0;live().forEach(i=>{const x=exec(g,i);if(x){d+=x.done;e+=x.exp}});return e?Math.round(d/e*100):null}
function activeDays(){const ds=new Set();S.actions.forEach(a=>a.log.forEach(x=>ds.add(x)));let n=0;for(let i=0;i<7;i++)if(ds.has(dk(now()-i*DAY)))n++;return n}
function todayItems(){const out=[];activeGoals().forEach(g=>live().forEach(i=>{const st=g.stages[i];if(st.planned&&st.plan.start){const w=win(st);if(!w.ended&&!w.future)stActs(g,i).forEach(a=>out.push({a,g,i}))}}));return out}
/* the stage the user is working on now (for recommendations) */
function curStage(){const gs=activeGoals().slice().sort((a,b)=>b.last-a.last);for(const g of gs){for(let i=6;i>=0;i--){const st=g.stages[i];if(st.planned&&st.plan.start){const w=win(st);if(!w.ended&&!w.future)return i}}const n=nextUnplanned(g);if(n>=0)return n}return null}
const weakDim=()=>S.history.length?W().indexOf(Math.min(...W())):null;

/* ---------- sliders (wheel rating) ---------- */
function sliders(hints){return L().dims.map((d,i)=>`<div class="sl"><span class="em">${DIM_IC[i]}</span><div style="flex:1;min-width:0"><div class="nm">${d.n}</div>${hints?`<div class="hint">${esc(d.hint)}</div>`:''}<input type="range" min="1" max="10" value="${S.tmp[i]}" aria-label="${esc(d.n)}" oninput="S.tmp[${i}]=+this.value;$('wv${i}').textContent=this.value;save()"></div><span class="v" id="wv${i}">${S.tmp[i]}</span></div>`).join('')}
function ring(p,sz=80,label){const r=38,c=2*Math.PI*r;return `<svg width="${sz}" height="${sz}" viewBox="0 0 92 92" style="flex-shrink:0"><circle cx="46" cy="46" r="${r}" class="rtrack" stroke-width="9"/><circle cx="46" cy="46" r="${r}" class="rarc" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" transform="rotate(-90 46 46)"/><text x="46" y="52" text-anchor="middle" font-size="19" class="rtxt">${label??Math.round(p*100)+'%'}</text></svg>`}
/* radar: full (labels) or mini (no labels) */
function radarSVG(cur,base,opt={}){const mini=opt.mini,cx=150,cy=150,R=mini?130:96,pt=(i,v)=>{const a=-Math.PI/2+i*Math.PI/4;return [+(cx+R*v/10*Math.cos(a)).toFixed(1),+(cy+R*v/10*Math.sin(a)).toFixed(1)]},poly=a=>a.map((v,i)=>pt(i,v).join(',')).join(' ');
 let g='';(mini?[5,10]:[2,4,6,8,10]).forEach(l=>g+=`<polygon points="${poly(Array(8).fill(l))}" class="rg"/>`);
 for(let i=0;i<8;i++){const [x,y]=pt(i,10);g+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="rg"/>`;
  if(!mini){const [lx,ly]=pt(i,11.7),anc=lx>cx+5?'start':lx<cx-5?'end':'middle';g+=`<text x="${lx}" y="${ly}" text-anchor="${anc}" dominant-baseline="middle" class="rl ${cur&&cur[i]<=4?'lo':''}" direction="ltr">${DIM_IC[i]} ${esc(dimS(i))}</text>`}}
 if(base)g+=`<polygon points="${poly(base)}" class="rbase"/>`;
 if(cur)g+=`<polygon points="${poly(cur)}" class="rnow" ${mini?'stroke-width="7"':''}/>`;
 return mini?`<svg viewBox="10 10 280 280" aria-hidden="true">${g}</svg>`:`<svg viewBox="-58 18 416 266" style="width:100%;display:block;margin:2px auto;direction:ltr" role="img" aria-label="${esc(t('wheelTitle'))}">${g}</svg>`}
function radar(){const base=S.history.length>1?S.history[0].s:null;return radarSVG(S.history.length?W():null,base)+(base?`<div class="legend"><span><i style="background:var(--pri)"></i>${t('now')}</span><span><i style="background:var(--muted)"></i>${t('start')}</span></div>`:'')}
const SAFE=()=>`<div class="safe">🤝 ${t('safe')}</div>`;
