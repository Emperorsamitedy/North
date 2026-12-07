/* NORTH — a private, local-first personal operating system.
   All application data is stored in this browser's localStorage. */
(() => {
  'use strict';
  const STORE_KEY = 'north_personal_os_v1';
  const RESCUE_KEY = 'north_personal_os_rescue';
  const SCHEMA_VERSION = 2;
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
  /* Dates are handled in the user's own local time. Using toISOString() here would
     resolve to the UTC day, which lands on the wrong date outside UTC itself. */
  const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const todayISO = () => isoOf(new Date());
  const shiftISO = (n, from=new Date()) => { const d=new Date(from); d.setDate(d.getDate()+n); return isoOf(d); };
  const uid = (prefix='id') => `${prefix}_${Math.random().toString(36).slice(2,8)}${Date.now().toString(36).slice(-4)}`;
  const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateObj = (value) => value ? new Date(`${value}T12:00:00`) : new Date();
  const dateShort = (value) => value ? dateObj(value).toLocaleDateString(undefined,{day:'numeric',month:'short'}) : 'No date';
  const dateLong = (value) => dateObj(value).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const dayName = (d) => d.toLocaleDateString(undefined,{weekday:'short'});
  const monthName = (d) => d.toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const fmtMinutes = (n) => { const h=Math.floor(n/60),m=n%60; return h ? `${h}h ${m}m` : `${m}m`; };
  const plural = (n, one, many=`${one}s`) => `${n} ${n===1?one:many}`;

  function seedData(){
    const today=todayISO();
    const addDays=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return isoOf(d)};
    const p1={id:'project-research',name:'Fractional Calculus Research',category:'Research',status:'In progress',description:'Explore numerical simulations of time-fractional diffusion and document the results clearly.',priority:'High',links:[],milestones:[{id:uid('m'),title:'Organize research questions',done:true},{id:uid('m'),title:'Build numerical simulations',done:false},{id:uid('m'),title:'Prepare figures and discussion',done:false}],notes:[{id:uid('n'),title:'Research direction',body:'Keep the numerical experiments reproducible. Record assumptions alongside every plot.',date:today}],created:today};
    const p2={id:'project-hunteros',name:'HunterOS Toolkit',category:'Coding',status:'In progress',description:'A modular collection of small tools and experiments, built with a clean local-first workflow.',priority:'High',links:[],milestones:[{id:uid('m'),title:'Finalize project structure',done:true},{id:uid('m'),title:'Complete URL normalizer',done:false}],notes:[],created:today};
    const p3={id:'project-writing',name:'Knowledge & Writing',category:'Personal',status:'Planning',description:'A place to develop ideas, maintain a reading habit, and turn useful notes into finished writing.',priority:'Medium',links:[],milestones:[{id:uid('m'),title:'Set a consistent reading routine',done:false}],notes:[],created:today};
    const subjects=[{id:'sub-math',name:'Mathematics',code:'AA HL',color:'#ffebc1',teacher:'',grade:'',target:'Strong conceptual understanding',topics:[]},{id:'sub-physics',name:'Physics',code:'HL',color:'#ffc99e',teacher:'',grade:'',target:'Consistent problem-solving',topics:[]},{id:'sub-cs',name:'Computer Science',code:'HL',color:'#f58a91',teacher:'',grade:'',target:'Build and explain systems',topics:[]},{id:'sub-english',name:'English',code:'Language & Literature',color:'#bfd9d8',teacher:'',grade:'',target:'Clear analytical writing',topics:[]}];
    const tasks=[
      {id:uid('t'),title:'Review fractional diffusion notes',description:'Consolidate assumptions and key equations.',status:'progress',category:'Research',project:p1.id,due:addDays(0),time:'09:00',priority:'High',progress:6,subject:'',created:today},
      {id:uid('t'),title:'Build URL normalizer tests',description:'Cover edge cases and malformed inputs.',status:'todo',category:'Coding',project:p2.id,due:addDays(1),time:'11:00',priority:'High',progress:2,subject:'',created:today},
      {id:uid('t'),title:'Mathematics problem set',description:'Work through the next topic without rushing.',status:'todo',category:'Academic',project:'',due:addDays(0),time:'14:00',priority:'Medium',progress:0,subject:'sub-math',created:today},
      {id:uid('t'),title:'Read for 30 minutes',description:'Read actively and write down one useful idea.',status:'done',category:'Personal',project:p3.id,due:addDays(0),time:'08:00',priority:'Low',progress:10,subject:'',created:today},
      {id:uid('t'),title:'Revise mechanics questions',description:'Practice a focused set of questions.',status:'progress',category:'Academic',project:'',due:addDays(2),time:'10:30',priority:'Medium',progress:4,subject:'sub-physics',created:today},
      {id:uid('t'),title:'Draft project README',description:'Explain the purpose, setup, and examples.',status:'todo',category:'Coding',project:p2.id,due:addDays(4),time:'15:00',priority:'Low',progress:1,subject:'sub-cs',created:today},
      {id:uid('t'),title:'Weekly reflection',description:'Review what worked and what did not.',status:'todo',category:'Personal',project:'',due:addDays(6),time:'17:00',priority:'Low',progress:0,subject:'',created:today}
    ];
    const habits=[
      {id:'habit-reading',name:'Read for 30 minutes',time:'Morning',emoji:'📖',frequency:'Daily'},
      {id:'habit-water',name:'Drink water after waking',time:'Morning',emoji:'💧',frequency:'Daily'},
      {id:'habit-movement',name:'Move or exercise',time:'Anytime',emoji:'☀️',frequency:'Daily'},
      {id:'habit-study',name:'Focused study block',time:'Afternoon',emoji:'✍️',frequency:'Daily'},
      {id:'habit-code',name:'Practice programming',time:'Anytime',emoji:'⌘',frequency:'Daily'},
      {id:'habit-journal',name:'Write a short reflection',time:'Before bed',emoji:'▤',frequency:'Daily'},
    ];
    const goals=[
      {id:'goal-reading',title:'Read 12 books',category:'Learning',priority:'Medium',due:addDays(180),description:'Build a consistent reading habit and keep useful notes.',steps:[{id:uid('s'),title:'Choose the first three books',done:true},{id:uid('s'),title:'Finish books 1–3',done:false},{id:uid('s'),title:'Write a short note for each book',done:false}],created:today},
      {id:'goal-build',title:'Ship three complete projects',category:'Career',priority:'High',due:addDays(150),description:'Finish, document, and publish three substantial projects.',steps:[{id:uid('s'),title:'Complete project one',done:false},{id:uid('s'),title:'Complete project two',done:false},{id:uid('s'),title:'Complete project three',done:false}],created:today},
      {id:'goal-academic',title:'Strengthen mathematics foundations',category:'Learning',priority:'High',due:addDays(120),description:'Improve understanding through deliberate practice and review.',steps:[{id:uid('s'),title:'Identify weak topics',done:true},{id:uid('s'),title:'Complete weekly practice sets',done:false}],created:today},
      {id:'goal-wellbeing',title:'Build a sustainable routine',category:'Personal',priority:'Medium',due:addDays(90),description:'Create a routine that supports focus, sleep, and physical wellbeing.',steps:[{id:uid('s'),title:'Set a realistic sleep window',done:false},{id:uid('s'),title:'Track consistency for one month',done:false}],created:today}
    ];
    const journal=[{id:uid('j'),title:'A clean start',body:'Today I am setting up a system that helps me focus on what matters. The point is not to fill every hour, but to make steady progress on work that means something.',date:today,tags:['reflection','beginning'],updated:Date.now()}];
    const assignments=[{id:uid('a'),title:'Mathematics practice set',subject:'sub-math',due:addDays(2),status:'In progress',type:'Assignment'},{id:uid('a'),title:'Mechanics revision',subject:'sub-physics',due:addDays(4),status:'Not started',type:'Revision'},{id:uid('a'),title:'Programming concepts review',subject:'sub-cs',due:addDays(7),status:'Not started',type:'Study task'}];
    const exams=[{id:uid('e'),title:'Mathematics assessment',subject:'sub-math',date:addDays(16)},{id:uid('e'),title:'Physics assessment',subject:'sub-physics',date:addDays(25)}];
    return {version:SCHEMA_VERSION,pristine:true,page:'home',projects:[p1,p2,p3],tasks,subjects,assignments,exams,habits,habitChecks:{},goals,journal,selectedProject:p1.id,selectedGoal:goals[0].id,selectedJournal:journal[0].id,sessions:[],knowledge:[{id:uid('k'),title:'Research principles',type:'Note',body:'Write down assumptions, keep experiments reproducible, and distinguish results from interpretation.',tags:['research'],date:today}],inbox:[],bigThree:tasks.slice(0,3).map(t=>t.id),attentionChecks:[],reviewNotes:{},settings:{name:'Neo',theme:'dark'}};
  }

  /* Bring any saved or imported workspace up to the current shape.
     Records are never discarded for being old: missing fields are filled in,
     and anything of the wrong type falls back to an empty value of the right one. */
  const asArray = (value) => Array.isArray(value) ? value : [];
  const asObject = (value) => (value && typeof value==='object' && !Array.isArray(value)) ? value : {};
  const asText = (value) => typeof value==='string' ? value : (value==null ? '' : String(value));
  function migrate(raw){
    const incoming=asObject(raw), defaults=seedData();
    const ensureId=(item,prefix)=>({...item, id:asText(item.id)||uid(prefix)});
    const records=(value,prefix)=>asArray(value).filter(x=>x&&typeof x==='object').map(x=>ensureId(x,prefix));
    const steps=(value)=>records(value,'s').map(s=>({...s,title:asText(s.title),done:!!s.done}));

    const habitChecks={};
    for(const [day,ids] of Object.entries(asObject(incoming.habitChecks))){
      if(/^\d{4}-\d{2}-\d{2}$/.test(day)) habitChecks[day]=asArray(ids).map(asText);
    }
    const reviewNotes={};
    for(const [key,note] of Object.entries(asObject(incoming.reviewNotes))) reviewNotes[key]=asText(note);

    const projects=records(incoming.projects,'p').map(p=>({
      ...p, name:asText(p.name)||'Untitled project', category:asText(p.category)||'Personal',
      status:asText(p.status)||'Planning', priority:asText(p.priority)||'Medium', description:asText(p.description),
      links:records(p.links,'l').map(l=>({...l,label:asText(l.label),url:asText(l.url)})),
      milestones:steps(p.milestones), notes:records(p.notes,'n').map(n=>({...n,title:asText(n.title),body:asText(n.body)})),
      created:asText(p.created)||todayISO()
    }));
    const tasks=records(incoming.tasks,'t').map(t=>({
      ...t, title:asText(t.title)||'Untitled task', description:asText(t.description),
      status:['todo','progress','done'].includes(t.status)?t.status:'todo',
      progress:Number.isFinite(Number(t.progress))?Math.max(0,Math.min(10,Number(t.progress))):0,
      category:asText(t.category)||'Personal', project:asText(t.project), subject:asText(t.subject),
      due:asText(t.due), time:asText(t.time), priority:asText(t.priority)||'Medium', created:asText(t.created)||todayISO()
    }));
    const taskIds=new Set(tasks.map(t=>t.id));

    const migrated={
      version:SCHEMA_VERSION,
      ...(incoming.pristine?{pristine:true}:{}),
      page:asText(incoming.page)||'home',
      projects, tasks,
      subjects:records(incoming.subjects,'sub').map((s,i)=>({...s,name:asText(s.name)||'Untitled subject',code:asText(s.code),grade:asText(s.grade),target:asText(s.target),color:asText(s.color)||['#ffebc1','#ffc99e','#f58a91','#bfd9d8'][i%4],topics:records(s.topics,'topic').map(t=>({...t,title:asText(t.title),level:asText(t.level)||'Learning'}))})),
      assignments:records(incoming.assignments,'a').map(a=>({...a,title:asText(a.title)||'Untitled item',subject:asText(a.subject),due:asText(a.due),status:asText(a.status)||'Not started',type:asText(a.type)||'Assignment'})),
      exams:records(incoming.exams,'e').map(e=>({...e,title:asText(e.title)||'Untitled exam',subject:asText(e.subject),date:asText(e.date)})),
      habits:records(incoming.habits,'h').map(h=>({...h,name:asText(h.name)||'Untitled habit',time:asText(h.time)||'Anytime',emoji:asText(h.emoji)||'✦',frequency:asText(h.frequency)||'Daily'})),
      habitChecks,
      goals:records(incoming.goals,'g').map(g=>({...g,title:asText(g.title)||'Untitled goal',category:asText(g.category)||'Personal',priority:asText(g.priority)||'Medium',due:asText(g.due),description:asText(g.description),steps:steps(g.steps),created:asText(g.created)||todayISO()})),
      journal:records(incoming.journal,'j').map(j=>({...j,title:asText(j.title),body:asText(j.body),date:asText(j.date)||todayISO(),tags:asArray(j.tags).map(asText),updated:Number(j.updated)||Date.now()})),
      sessions:records(incoming.sessions,'s').map(s=>({...s,date:asText(s.date)||todayISO(),minutes:Math.max(0,Number(s.minutes)||0),taskId:asText(s.taskId),label:asText(s.label)||'Focus session',mode:asText(s.mode)||'focus'})),
      knowledge:records(incoming.knowledge,'k').map(k=>({...k,title:asText(k.title)||'Untitled note',type:asText(k.type)||'Note',body:asText(k.body),tags:asArray(k.tags).map(asText),date:asText(k.date)||todayISO()})),
      inbox:records(incoming.inbox,'i').map(i=>({...i,title:asText(i.title)||'Untitled item',body:asText(i.body),type:asText(i.type)||'Note',date:asText(i.date)||todayISO()})),
      attentionChecks:asArray(incoming.attentionChecks).filter(c=>c&&typeof c==='object').map(c=>({date:asText(c.date)||todayISO(),score:Math.max(0,Math.min(100,Number(c.score)||0)),note:asText(c.note)})),
      reviewNotes,
      // A task may only hold one of the three priority slots.
      bigThree:[...new Set(asArray(incoming.bigThree).map(asText))].filter(id=>taskIds.has(id)).slice(0,3),
      settings:{...defaults.settings, ...asObject(incoming.settings), name:asText(asObject(incoming.settings).name)||defaults.settings.name}
    };
    migrated.selectedProject=projects.some(p=>p.id===incoming.selectedProject)?incoming.selectedProject:(projects[0]?.id||'');
    migrated.selectedGoal=migrated.goals.some(g=>g.id===incoming.selectedGoal)?incoming.selectedGoal:(migrated.goals[0]?.id||'');
    migrated.selectedJournal=migrated.journal.some(j=>j.id===incoming.selectedJournal)?incoming.selectedJournal:(migrated.journal[0]?.id||'');
    return migrated;
  }
  /* A backup must carry at least one real collection, otherwise it is not a NORTH file. */
  const looksLikeWorkspace = (raw) => !!raw && typeof raw==='object' &&
    ['tasks','projects','goals','journal','habits','knowledge'].some(key=>Array.isArray(raw[key]));

  let state, startupNotice='';
  try {
    const stored=localStorage.getItem(STORE_KEY);
    if(!stored){ state=seedData(); }
    else {
      const parsed=JSON.parse(stored);
      if(looksLikeWorkspace(parsed)){
        state=migrate(parsed);
        if(Number(parsed.version)!==SCHEMA_VERSION) startupNotice='Workspace updated to the latest format.';
      } else { state=seedData(); }
    }
  } catch(e){
    /* Keep the unreadable text so nothing the user typed is lost for good. */
    try { localStorage.setItem(RESCUE_KEY, localStorage.getItem(STORE_KEY)||''); } catch(_){}
    state=seedData();
    startupNotice='Saved data could not be read. A starter workspace was loaded; the old data is kept under "north_personal_os_rescue".';
  }
  const persist=()=>{ try{localStorage.setItem(STORE_KEY,JSON.stringify(state));}catch(e){toast('Storage is full. Export a backup, then remove older entries.');} };
  // The newer Home is the default landing page; keep the original Overview available.
  if(state.page==='overview') state.page='home';
  let timer={mode:'focus',duration:25*60,remaining:25*60,running:false,endAt:null,taskId:'',interval:null,startedAt:null};
  let journalSaveTimer=null;
  let goalFilter='All', goalTab='Active', plannerMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1), habitTab='Routine', taskFilter='All', boardSearch='';
  let selectedKnowledge=null, reviewWeekOffset=0, inboxFilter='All';
  /* Search terms live here rather than on `window` so they stay inside the module. */
  let taskSearch='', inboxSearch='', librarySearch='', workspaceSearch='', navOpen=false;

  function toast(message){
    const root=$('#toast-root'); if(!root)return;
    root.innerHTML=`<div class="toast">${esc(message)}</div>`;
    clearTimeout(toast._t);toast._t=setTimeout(()=>root.innerHTML='',2600);
  }
  function save(){
    /* The starter workspace stops being disposable as soon as it is edited. */
    if(state.pristine){ delete state.pristine; }
    persist(); scheduleSync();
  }
  function projectById(id){return state.projects.find(p=>p.id===id)}
  function subjectById(id){return state.subjects.find(s=>s.id===id)}
  function taskById(id){return state.tasks.find(t=>t.id===id)}
  function goalById(id){return state.goals.find(g=>g.id===id)}
  function todayTasks(){return state.tasks.filter(t=>t.due===todayISO())}
  function completedTasks(){return state.tasks.filter(t=>t.status==='done')}
  function focusToday(){return state.sessions.filter(s=>s.date===todayISO()).reduce((n,s)=>n+s.minutes,0)}
  function goalProgress(goal){return goal.steps.length?Math.round(goal.steps.filter(s=>s.done).length/goal.steps.length*100):0}
  function taskProgress(task){return task.status==='done'?100:Math.max(0,Math.min(100,Math.round((task.progress||0)/10*100)))}
  const reduceMotion = () => window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollToTop = () => window.scrollTo({top:0,behavior:reduceMotion()?'auto':'smooth'});
  function setPage(page){state.page=page;navOpen=false;save();render();scrollToTop();}

  function shellPageMeta(){
    const name=esc(state.settings.name||'Neo');
    const hour=new Date().getHours();
    const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
    const map={
      home:{title:`${greeting}, ${name}`,sub:'Keep going. You are building something that matters.',eyebrow:'YOUR PERSONAL COMMAND CENTER'},
      tasks:{title:'Tasks',sub:'Turn intentions into action.',eyebrow:'PLAN · PRIORITIZE · COMPLETE'},
      inbox:{title:'Capture Inbox',sub:'Catch ideas, reminders, and loose ends before they disappear.',eyebrow:'IDEAS · NOTES · REMINDERS'},
      projects:{title:'Projects',sub:'Build. Create. Improve.',eyebrow:'YOUR WORK IN MOTION'},
      workspace:{title:'Project workspace',sub:'Keep the details, decisions, and next steps together.',eyebrow:'PROJECT DETAIL'},
      planner:{title:'Academics',sub:'Study with intention. Keep every deadline in view.',eyebrow:'ACADEMIC COMMAND CENTER'},
      focus:{title:'Focus Studio',sub:'Protect your attention and make room for deep work.',eyebrow:'FOCUS · RECOVER · REPEAT'},
      habits:{title:'Habits',sub:'Small steps, repeated with care.',eyebrow:'YOUR DAILY RHYTHM'},
      journal:{title:'Journal',sub:'Notice what is happening. Learn from it.',eyebrow:'PRIVATE NOTES & REFLECTIONS'},
      goals:{title:'Goals',sub:'Make long-term progress visible, one milestone at a time.',eyebrow:'DIRECTION & PROGRESS'},
      library:{title:'Knowledge Library',sub:'Keep useful ideas somewhere you can find them again.',eyebrow:'YOUR PERSONAL KNOWLEDGE BASE'},
      analytics:{title:'Personal Analytics',sub:'Patterns from the work you actually record.',eyebrow:'MEASURE WHAT MATTERS'},
      review:{title:'Weekly Review',sub:'Reflect, learn, and adjust the next week.',eyebrow:'A MOMENT TO TAKE STOCK'},
      overview:{title:'Overview',sub:'A closer look at today and the work ahead.',eyebrow:'DAILY PLAN'}
    };
    return map[state.page]||map.home;
  }
  const MARK_SVG=`<svg class="north-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path fill="none" stroke="url(#north-mark-grad)" stroke-width="4.5" stroke-linecap="round" d="M84.47 31.05A35.36 35.36 0 1 1 16.33 30.45M20.33 21.46A35.36 35.36 0 0 1 80.3 21.46M49.65 91.11A36.01 36.01 0 0 1 86.15 32.7M14.48 32.7A36.01 36.01 0 0 1 50.98 91.11M49.6 8.79A53.92 53.92 0 0 1 68.13 34.3M68.43 68.51A53.92 53.92 0 0 1 48.84 95.47M32.5 34.3A53.92 53.92 0 0 1 51.03 8.79M51.79 95.47A53.92 53.92 0 0 1 32.2 68.51"/></svg>`;
  const MARK_DEFS=`<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs><linearGradient id="north-mark-grad" x1="16" y1="6" x2="84" y2="96" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f9a85c"/><stop offset=".3" stop-color="#f4762f"/><stop offset=".58" stop-color="#d03a56"/><stop offset=".82" stop-color="#8e3a6d"/><stop offset="1" stop-color="#6b3a6b"/></linearGradient></defs></svg>`;
  const NAV_ITEMS=[['home','⌂','Home'],['tasks','☑','Tasks'],['inbox','＋','Inbox'],['projects','◈','Projects'],['planner','▦','Academics'],['focus','◷','Focus'],['habits','✓','Habits'],['journal','▤','Journal'],['goals','◎','Goals'],['library','▱','Library'],['analytics','▥','Analytics'],['review','↗','Weekly review'],['overview','◫','Overview']];
  function navCount(page){
    if(page==='tasks')return state.tasks.filter(t=>t.status!=='done').length;
    if(page==='inbox')return state.inbox.length;
    if(page==='projects')return state.projects.length;
    return null;
  }
  function renderShell(content){
    const meta=shellPageMeta(),active=state.page==='workspace'?'projects':state.page;
    const today=new Date();
    const links=NAV_ITEMS.map(([page,icon,label])=>{
      const count=navCount(page);
      return `<button class="north-bar-link ${active===page?'active':''}" title="${label}" data-page="${page}" ${active===page?'aria-current="page"':''}><span class="north-bar-icon" aria-hidden="true">${icon}</span><span class="north-bar-label">${label}</span>${count!==null?`<small>${count}</small>`:''}</button>`;
    }).join('');
    return `${MARK_DEFS}<div class="north-app-shell">
      <a class="north-skip-link" href="#north-main">Skip to main content</a>
      <div class="north-bar-dock">
        <header class="north-floating-bar">
          <div class="north-bar-top">
            <button class="north-brand" data-page="home" title="NORTH home"><span class="north-brand-mark">${MARK_SVG}</span><span class="north-brand-text"><strong>NORTH.</strong><small>PERSONAL SYSTEM</small></span></button>
            <div class="north-search-wrap"><span aria-hidden="true">⌕</span><input id="global-search" type="search" placeholder="Search tasks, projects, notes…" aria-label="Search your workspace" autocomplete="off"><kbd>CTRL K</kbd><div id="global-search-results" class="north-search-results hidden" role="listbox" aria-label="Search results"></div></div>
            <div class="north-header-actions">
              <button class="north-header-button" data-action="quick-capture" title="Quick capture (Ctrl + Shift + K)" aria-label="Quick capture">＋</button>
              <button class="north-header-button" data-action="open-reminders" title="Reminders" aria-label="Reminders">♧${remindersDue()?`<i class="north-dot"></i>`:''}</button>
              <button class="north-header-button north-sync-badge" id="sync-badge" data-action="sync-now" title="Sync">◌</button>
              <button class="north-header-button" data-action="export" title="Export backup" aria-label="Export backup">⇩</button>
              <button class="north-header-button north-settings-button" data-action="settings" title="Settings and data" aria-label="Settings and data">⚙</button>
              <button class="north-profile" data-action="settings" title="Settings and data" aria-label="Settings and data">${esc((state.settings.name||'N').slice(0,1).toUpperCase())}</button>
              <button class="north-bar-toggle" data-action="toggle-nav" aria-expanded="false" aria-controls="north-bar-nav" aria-label="Show navigation">☰</button>
            </div>
          </div>
          <nav class="north-bar-nav" id="north-bar-nav" aria-label="Workspace">${links}</nav>
        </header>
      </div>
      <div class="north-content-shell">
        <section class="north-page-banner"><div class="north-banner-copy"><span class="north-banner-eyebrow">${meta.eyebrow}</span><h1>${meta.title}</h1><p>${meta.sub}</p></div><div class="north-banner-date"><span>${today.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span><strong>${today.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit',hour12:false})}</strong><small>YOUR PERSONAL SPACE</small></div></section>
        <main class="north-main-content" id="north-main" tabindex="-1">${content}</main>
      </div>
    </div>`;
  }

  /* One render failure must not leave a blank page the user cannot escape from,
     so the shell falls back to a screen that can still export and repair the data. */
  function renderRecovery(error){
    return `${MARK_DEFS}<div class="north-recovery"><div class="north-recovery-card">
      <span class="north-brand-mark">${MARK_SVG}</span>
      <h1>NORTH could not draw this screen</h1>
      <p>Your saved records are still on this device. Download a copy before changing anything — the file can be imported again once the problem is fixed.</p>
      <pre>${esc(String(error&&error.message||error))}</pre>
      <div class="north-recovery-actions">
        <button class="btn btn-primary" data-action="export-raw">⇩ Download raw data</button>
        <button class="btn" data-action="recover-home">Return to Home</button>
        <button class="btn north-recovery-danger" data-action="reset-app">Reset to starter workspace</button>
      </div>
    </div></div>`;
  }

  const PAGES={home:renderHome,tasks:renderTasks,inbox:renderInbox,overview:renderOverview,projects:renderProjects,planner:renderPlanner,workspace:renderWorkspace,habits:renderHabits,journal:renderJournal,goals:renderGoals,focus:renderFocus,library:renderLibrary,review:renderReview,analytics:renderAnalytics};
  function render(){
    const app=$('#app');
    try {
      app.innerHTML=renderShell((PAGES[state.page]||renderHome)());
      paintSyncBadge();
    } catch(error){
      console.error('NORTH render failed',error);
      try { app.innerHTML=renderRecovery(error); }
      catch(_){ app.textContent='NORTH could not start. Open Settings in a previous version, or clear this site’s data to begin again.'; }
    }
  }

  function renderHome(){
    const today=todayISO(), date=new Date();
    const dayTasks=state.tasks.filter(t=>t.due===today), doneToday=dayTasks.filter(t=>t.status==='done').length;
    const allDone=completedTasks().length, totalTasks=state.tasks.length;
    const dailyPct=dayTasks.length?Math.round(doneToday/dayTasks.length*100):0;
    const sessionsToday=state.sessions.filter(s=>s.date===today), focusMins=sessionsToday.reduce((a,s)=>a+s.minutes,0);
    const checks=state.habitChecks[today]||[], habitTotal=state.habits.length, habitPct=habitTotal?Math.round(checks.length/habitTotal*100):0;
    const activeProjects=state.projects.filter(p=>p.status==='In progress'||p.status==='Planning').slice(0,3);
    const upcoming=state.tasks.filter(t=>t.status!=='done').sort((a,b)=>`${a.due||'9999'}${a.time||'23:59'}`.localeCompare(`${b.due||'9999'}${b.time||'23:59'}`)).slice(0,4);
    const weekStartDate=dateObj(weekStart(today));
    const week=Array.from({length:7},(_,i)=>{const d=new Date(weekStartDate);d.setDate(d.getDate()+i);const iso=isoOf(d);return {label:d.toLocaleDateString(undefined,{weekday:'short'}),mins:state.sessions.filter(s=>s.date===iso).reduce((a,s)=>a+s.minutes,0),iso};});
    const weekFocus=week.reduce((a,d)=>a+d.mins,0),maxWeek=Math.max(30,...week.map(d=>d.mins));
    let streak=0;for(let i=0;i<60;i++){const d=new Date();d.setDate(d.getDate()-i);const key=isoOf(d);if((state.habitChecks[key]||[]).length)streak++;else if(i===0)continue;else break;}
    const priorities=state.bigThree.map(taskById).filter(Boolean).slice(0,3);
    const activeGoals=state.goals.filter(g=>goalProgress(g)<100).slice(0,4);
    const month=plannerMonth.getMonth(),year=plannerMonth.getFullYear(),first=new Date(year,month,1),offset=first.getDay(),daysInMonth=new Date(year,month+1,0).getDate();
    const calendarCells=Array.from({length:42},(_,i)=>{const day=i-offset+1;const valid=day>0&&day<=daysInMonth;const iso=valid?`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`:'';const hasEvent=valid&&(state.tasks.some(t=>t.due===iso&&t.status!=='done')||state.assignments.some(a=>a.due===iso)||state.exams.some(e=>e.date===iso));return `<span class="north-mini-day ${valid?'':'out'} ${iso===today?'today':''} ${hasEvent?'has-event':''}">${valid?day:''}</span>`;}).join('');
    const priorityHTML=[0,1,2].map((n)=>{const t=priorities[n];return t?`<label class="north-priority-row ${t.status==='done'?'is-done':''}"><input type="checkbox" data-action="toggle-task" data-id="${t.id}" ${t.status==='done'?'checked':''}><span class="north-priority-index">0${n+1}</span><span class="north-priority-title">${esc(t.title)}<small>${esc(t.category||'Personal')} · ${t.due?dateShort(t.due):'No deadline'}</small></span><span class="north-status-text">${t.status==='done'?'Done':t.status==='progress'?'In progress':'To do'}</span></label>`:`<div class="north-priority-row north-priority-empty"><span class="north-priority-index">0${n+1}</span><button data-action="manage-big-three">Add a priority <b>＋</b></button></div>`;}).join('');
    const upcomingHTML=upcoming.map((t,i)=>`<div class="north-schedule-row"><span class="north-schedule-time">${t.due===today?'Today':dateShort(t.due)}<small>${t.time?esc(t.time):'Anytime'}</small></span><i class="north-schedule-dot dot-${i%3}"></i><span class="north-schedule-copy">${esc(t.title)}<small>${esc(t.category||'Personal')} · ${esc(t.priority||'Normal')}</small></span><button data-action="edit-task" data-id="${t.id}" aria-label="Edit task">↗</button></div>`).join('')||'<div class="north-empty-copy">Nothing waiting in your task list. Leave some room to think.</div>';
    const projectsHTML=activeProjects.map(p=>{const ms=p.milestones||[],pct=ms.length?Math.round(ms.filter(m=>m.done).length/ms.length*100):0;return `<button class="north-project-line" data-action="open-home-project" data-id="${p.id}"><span class="north-project-initial">${esc((p.name||'N').slice(0,1).toUpperCase())}</span><span class="north-project-info"><strong>${esc(p.name)}</strong><small>${esc(p.category||'Personal')} · ${esc(p.status||'Planning')}</small><span class="north-inline-progress"><i style="width:${pct}%"></i></span></span><b>${pct}%</b></button>`;}).join('')||'<div class="north-empty-copy">No active projects yet.</div>';
    const goalsHTML=activeGoals.map((g,i)=>{const pct=goalProgress(g);return `<button class="north-goal-chip" data-action="select-goal" data-id="${g.id}"><span class="north-goal-ring" style="--p:${pct}%"><b>${pct}%</b></span><span>${esc(g.title)}<small>${esc(g.category||'Personal')}</small></span></button>`;}).join('')||'<div class="north-empty-copy">Add a goal to give your effort a direction.</div>';
    const habitsHTML=state.habits.slice(0,5).map(h=>`<label class="north-habit-row ${checks.includes(h.id)?'is-done':''}"><input type="checkbox" data-action="toggle-habit" data-id="${h.id}" ${checks.includes(h.id)?'checked':''}><span>${esc(h.emoji||'✦')}</span><b>${esc(h.name)}</b><small>${checks.includes(h.id)?'Done':'Open'}</small></label>`).join('')||'<div class="north-empty-copy">Add a small habit to start building a routine.</div>';
    const activity=[
      ...state.sessions.map(s=>({stamp:s.date||today,title:s.label||'Focus session',meta:`${fmtMinutes(s.minutes)} · Focus`,icon:'◷'})),
      ...state.journal.map(j=>({stamp:j.date||today,title:j.title||'Journal entry',meta:'Journal entry',icon:'▤'})),
      ...state.projects.map(p=>({stamp:p.created||today,title:p.name,meta:'Project',icon:'◈'})),
      ...state.knowledge.map(k=>({stamp:k.date||today,title:k.title,meta:'Knowledge saved',icon:'▱'}))
    ].sort((a,b)=>(b.stamp||'').localeCompare(a.stamp||'')).slice(0,4);
    const activityHTML=activity.map(a=>`<div class="north-activity-row"><span>${a.icon}</span><div><b>${esc(a.title)}</b><small>${esc(a.meta)}</small></div><time>${dateShort(a.stamp)}</time></div>`).join('')||'<div class="north-empty-copy">Your activity will appear here as you work.</div>';
    const completedTodayHTML=dayTasks.filter(t=>t.status==='done').map(t=>`<div class="north-completed-row"><span>✓</span><b>${esc(t.title)}</b><small>${esc(t.category||'Personal')}</small></div>`).join('')||'<div class="north-empty-copy">Your completed tasks for today will collect here.</div>';
    const recentKnowledge=state.knowledge.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,3);
    const knowledgeHTML=recentKnowledge.map(k=>`<button class="north-knowledge-row" data-action="edit-knowledge" data-id="${k.id}"><span>▱</span><b>${esc(k.title)}</b><small>${esc(k.type||'Note')}</small></button>`).join('')||'<div class="north-empty-copy">Save a useful idea, explanation, or resource to your library.</div>';
    const display=timer.mode==='stopwatch'?fmtTimer(timer.running?Math.floor((Date.now()-timer.startedAt)/1000):timer.elapsed||0):fmtTimer(timer.remaining);
    const timerPct=timer.mode==='stopwatch'?100:(timer.duration?Math.max(0,Math.min(100,Math.round(timer.remaining/timer.duration*100))):100);
    const streakLabel=streak===1?'day':'days';
    return `<div class="north-home-page app-frame">
      <div class="north-home-layout">
        <div class="north-home-main">
          <section class="north-scoreboard">
            <article class="north-score-card"><span class="north-score-icon sage">✓</span><div><strong>${dailyPct}%</strong><small>Daily progress</small><em>${doneToday}/${plural(dayTasks.length,'task')} today</em></div><span class="north-score-track"><i style="width:${dailyPct}%"></i></span></article>
            <article class="north-score-card"><span class="north-score-icon violet">◷</span><div><strong>${fmtMinutes(focusMins)}</strong><small>Focus time</small><em>${plural(sessionsToday.length,'session')} recorded</em></div><span class="north-score-track"><i style="width:${Math.min(100,focusMins/240*100)}%"></i></span></article>
            <article class="north-score-card"><span class="north-score-icon blue">✓</span><div><strong>${allDone}</strong><small>Tasks completed</small><em>${plural(totalTasks,'task')} in your system</em></div><span class="north-score-track"><i style="width:${totalTasks?allDone/totalTasks*100:0}%"></i></span></article>
            <article class="north-score-card"><span class="north-score-icon gold">♜</span><div><strong>${streak} ${streakLabel}</strong><small>Routine streak</small><em>${habitPct}% of today's habits</em></div><span class="north-score-track"><i style="width:${habitPct}%"></i></span></article>
          </section>
          <section class="north-home-primary">
            <article class="north-panel north-focus-widget"><div class="north-panel-heading"><div><span class="north-overline">FOCUS STUDIO</span><h2>Make room for deep work.</h2></div><span class="north-live-state"><i></i>${timer.running?'Session running':'Ready to focus'}</span></div><div class="north-focus-widget-body"><div class="north-timer-ring" style="--timer-pct:${timerPct}%"><div><strong id="timer-display">${display}</strong><small>${timer.mode==='stopwatch'?'Stopwatch':timer.mode==='short'?'Short break':timer.mode==='long'?'Long break':'Focus session'}</small></div></div><div class="north-focus-controls">${timer.running?`<button class="north-primary-button" data-action="timer-pause">Ⅱ Pause</button>`:`<button class="north-primary-button" data-action="timer-start">▶ Start focus</button>`}<button class="north-icon-control" data-action="timer-reset" title="Reset">↺</button><button class="north-icon-control" data-action="ambient" title="Ambient sound">♫</button></div><div class="north-focus-presets"><button data-action="timer-duration" data-minutes="25">25 min</button><button data-action="timer-duration" data-minutes="50">50 min</button><button data-action="timer-duration" data-minutes="90">90 min</button><button data-page="focus">Full studio ↗</button></div></div><div class="north-panel-foot"><span>${fmtMinutes(focusMins)} focused today</span><button data-page="focus">Open Focus Studio →</button></div></article>
            <article class="north-panel north-priorities-widget"><div class="north-panel-heading"><div><span class="north-overline">THE IMPORTANT FEW</span><h2>Today's priorities</h2></div><button class="north-text-action" data-action="manage-big-three">Edit list ↗</button></div><div class="north-priority-list">${priorityHTML}</div><div class="north-panel-foot"><span>${priorities.filter(t=>t.status==='done').length} of ${priorities.length} complete</span><button data-page="tasks">All tasks →</button></div></article>
            <article class="north-panel north-schedule-widget"><div class="north-panel-heading"><div><span class="north-overline">NEXT UP</span><h2>Upcoming schedule</h2></div><button class="north-text-action" data-page="planner">Planner ↗</button></div><div class="north-schedule-list">${upcomingHTML}</div><div class="north-panel-foot"><span>${plural(upcoming.length,'open task')}</span><button data-page="tasks">View tasks →</button></div></article>
          </section>
          <section class="north-home-bottom">
            <article class="north-panel north-projects-widget"><div class="north-panel-heading"><div><span class="north-overline">THINGS IN MOTION</span><h2>Projects overview</h2></div><button class="north-text-action" data-page="projects">All projects ↗</button></div><div class="north-project-list">${projectsHTML}</div><div class="north-panel-foot"><span>${plural(state.projects.length,'project')} in total</span><button data-page="projects">Open board →</button></div></article>
            <article class="north-panel north-goals-widget"><div class="north-panel-heading"><div><span class="north-overline">LONGER HORIZON</span><h2>Goals progress</h2></div><button class="north-text-action" data-page="goals">All goals ↗</button></div><div class="north-goal-list">${goalsHTML}</div><div class="north-panel-foot"><span>${plural(state.goals.length,'goal')} tracked</span><button data-page="goals">Review goals →</button></div></article>
            <article class="north-panel north-week-widget"><div class="north-panel-heading"><div><span class="north-overline">LAST SEVEN DAYS</span><h2>Weekly focus</h2></div><strong>${fmtMinutes(weekFocus)}</strong></div><div class="north-week-chart">${week.map(d=>`<div class="north-week-column"><span class="north-week-bar" style="height:${d.mins?Math.max(5,d.mins/maxWeek*100):2}%" title="${fmtMinutes(d.mins)}"></span><small>${d.label}</small></div>`).join('')}</div><div class="north-week-foot"><span><b>${allDone}</b> total tasks done</span><span><b>${habitPct}%</b> today's habits</span></div></article>
          </section>
          <section class="north-home-extra">
            <article class="north-panel north-completed-widget"><div class="north-panel-heading"><div><span class="north-overline">SMALL WINS COUNT</span><h2>Completed today</h2></div><strong>${doneToday}/${dayTasks.length}</strong></div><div class="north-completed-list">${completedTodayHTML}</div><div class="north-panel-foot"><span>Progress worth noticing</span><button data-page="tasks">Review tasks →</button></div></article>
            <article class="north-panel north-knowledge-widget"><div class="north-panel-heading"><div><span class="north-overline">KEEP WHAT YOU LEARN</span><h2>Recently saved</h2></div><button class="north-text-action" data-page="library">Library ↗</button></div><div class="north-knowledge-list">${knowledgeHTML}</div><div class="north-panel-foot"><span>${plural(state.knowledge.length,'saved item')}</span><button data-action="add-knowledge">Save a note →</button></div></article>
          </section>
        </div>
        <aside class="north-home-side">
          <article class="north-panel north-calendar-widget"><div class="north-panel-heading"><div><span class="north-overline">YOUR MONTH</span><h2>${monthName(plannerMonth)}</h2></div><div class="north-month-controls"><button data-action="planner-prev">‹</button><button data-action="planner-next">›</button></div></div><div class="north-weekdays">${['S','M','T','W','T','F','S'].map(d=>`<span>${d}</span>`).join('')}</div><div class="north-mini-calendar">${calendarCells}</div><div class="north-panel-foot"><span>Green dot = scheduled work</span><button data-page="planner">Open calendar →</button></div></article>
          <article class="north-panel north-actions-widget"><div class="north-panel-heading"><div><span class="north-overline">GET SOMETHING DONE</span><h2>Quick actions</h2></div></div><div class="north-quick-grid"><button data-action="add-task"><span>☑</span>Add task</button><button data-action="add-project"><span>◈</span>New project</button><button data-action="new-journal"><span>▤</span>New note</button><button data-action="timer-duration" data-minutes="25"><span>◷</span>Set timer</button><button data-action="quick-capture"><span>＋</span>Quick capture</button><button data-action="add-assignment"><span>▦</span>Academic item</button></div></article>
          <article class="north-panel north-habits-widget"><div class="north-panel-heading"><div><span class="north-overline">DAILY RHYTHM</span><h2>Habit tracker</h2></div><button class="north-text-action" data-page="habits">View all ↗</button></div><div class="north-habit-summary"><span>${habitPct}%</span><div><b>${checks.length} of ${habitTotal} habits done</b><small>Small things, often.</small></div></div><div class="north-habits-list">${habitsHTML}</div><div class="north-panel-foot"><span>${streak} day routine streak</span><button data-page="habits">Open habits →</button></div></article>
          <article class="north-panel north-activity-widget"><div class="north-panel-heading"><div><span class="north-overline">RECENT RECORDS</span><h2>Recent activity</h2></div></div><div class="north-activity-list">${activityHTML}</div><div class="north-panel-foot"><span>From your saved records</span><button data-page="analytics">View analytics →</button></div></article>
        </aside>
      </div>
    </div>`;
  }

  function filteredTasks(){
    const q=taskSearch.toLowerCase();
    let list=state.tasks.filter(t=>taskFilter==='All'||t.status===taskFilter);
    if(q)list=list.filter(t=>(t.title+' '+(t.description||'')+' '+(t.category||'')+' '+(projectById(t.project)?.name||'')).toLowerCase().includes(q));
    return [...list].sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||(a.time||'23:59').localeCompare(b.time||'23:59'));
  }
  function renderTasks(){
    const today=todayISO(),todayCount=state.tasks.filter(t=>t.due===today).length,done=state.tasks.filter(t=>t.status==='done').length,progress=state.tasks.filter(t=>t.status==='progress').length;
    return `<div class="north-tasks-page app-frame">
      <section class="north-task-stats"><article><small>ALL TASKS</small><strong>${state.tasks.length}</strong><span>Every item in your system</span></article><article><small>DUE TODAY</small><strong>${todayCount}</strong><span>Scheduled for today</span></article><article><small>IN PROGRESS</small><strong>${progress}</strong><span>Currently being worked on</span></article><article><small>COMPLETED</small><strong>${done}</strong><span>Marked as finished</span></article></section>
      <div class="north-task-toolbar"><div class="north-task-filters">${[['All','All tasks'],['todo','To do'],['progress','In progress'],['done','Done']].map(([v,l])=>`<button class="${taskFilter===v?'active':''}" data-action="task-filter" data-filter="${v}">${l}</button>`).join('')}</div><div class="north-task-actions"><input class="field" id="task-search" value="${esc(taskSearch)}" placeholder="Filter tasks…"><button class="btn" data-action="sort-tasks">Sort by date ↕</button><button class="btn btn-primary" data-action="add-task">＋ New task</button></div></div>
      <section class="north-task-list"><div class="north-task-list-head"><span>TASK</span><span>PROJECT / CATEGORY</span><span>DUE DATE</span><span>PRIORITY</span><span>STATUS</span><span></span></div><div id="task-list-body">${taskListBody()}</div></section>
    </div>`;
  }
  function taskListBody(){
    return `${filteredTasks().map(t=>`<div class="north-task-row"><label class="north-task-check"><input type="checkbox" data-action="toggle-task" data-id="${t.id}" ${t.status==='done'?'checked':''}><span></span></label><button class="north-task-title" data-action="edit-task" data-id="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.description||'No description added')}</small></button><span class="north-task-project">${esc(projectById(t.project)?.name||t.category||'Personal')}</span><span class="north-task-due">${dateShort(t.due)}${t.time?`<small>${esc(t.time)}</small>`:''}</span><span><i class="north-priority-pill ${String(t.priority||'medium').toLowerCase()}">${esc(t.priority||'Normal')}</i></span><span class="north-task-status ${t.status}">${t.status==='todo'?'To do':t.status==='progress'?'In progress':'Done'}</span><button class="north-task-edit" data-action="edit-task" data-id="${t.id}">•••</button></div>`).join('')||'<div class="north-empty-state">No tasks match this view. Add a task or change the filter.</div>'}`;
  }

  function renderOverview(){
    const today=todayISO(), tasks=todayTasks(), done=tasks.filter(t=>t.status==='done').length, big=state.bigThree.map(taskById).filter(Boolean);
    const minutes=focusToday();
    const sessions=state.sessions.filter(s=>s.date===today).slice(-8);
    const bars=Array.from({length:8},(_,i)=>{const s=sessions[i];return s?Math.max(18,Math.min(92,s.minutes*1.2)):12+((i*17)%22)});
    const date=new Date();
    const timelineTasks=tasks.filter(t=>t.status!=='done'&&t.time).sort((a,b)=>a.time.localeCompare(b.time));
    const timeline=timelineTasks.slice(0,3).map((t,i)=>{const [hh,mm]=(t.time||'12:00').split(':').map(Number);const left=Math.max(0,Math.min(90,((hh-8)*60+mm)/720*90));return `<div class="timeline-event ${i===1?'second':i===2?'third':''}" style="left:${left}%;max-width:30%"><span class="event-dot"></span><span>${esc(t.title)}</span></div>`}).join('');
    return `<div class="overview-page app-frame"><main class="page-wrap">
      <section class="overview-hero"><div><div class="eyebrow">Your daily plan · ${dateLong(today)}</div><h1>Stay on track today.</h1></div><div class="keep-going"><div class="keep-icon">✓</div><div><strong style="color:#f3f3f3;font-weight:500">Keep it going.</strong><div style="margin-top:4px">${done} of ${plural(tasks.length,'task')} due today completed.</div></div></div><div class="row"><button class="btn btn-soft" data-action="quick-capture">＋ Quick capture</button><button class="btn btn-primary" data-action="add-task">New task</button></div></section>
      <div class="daily-goals-line"><div class="date-cube"><strong>${date.getDate()}</strong><span class="micro">${date.toLocaleDateString(undefined,{month:'short'})}</span></div><div><span style="font-size:13px;color:#a7a9ae">Your Daily Big Three</span> <strong style="font-size:13px;margin-left:6px">${big.filter(t=>t.status==='done').length}/${big.length} completed</strong></div><div class="spacer"></div><button class="icon-btn" data-action="manage-big-three">←</button><button class="icon-btn" data-action="manage-big-three">→</button></div>
      <section class="metric-grid"><div class="metric-card card-dark glow-gold"><h3>Deep Work Time</h3><span class="pill" style="position:absolute;right:16px;top:16px">Today</span><div class="big">${fmtMinutes(minutes)}</div></div><div class="metric-card card-dark glow-orange"><h3>Attention Check-in</h3><span class="pill" style="position:absolute;right:16px;top:16px">Self-rated</span><div class="big">${state.attentionChecks.length?`${Math.round(state.attentionChecks.slice(-5).reduce((a,b)=>a+b.score,0)/Math.min(5,state.attentionChecks.length))}%`:'—'}</div><button class="btn" style="position:absolute;right:16px;bottom:17px" data-action="attention-check">Log check-in</button></div><div class="metric-card card-dark focus-stability"><div class="topline"><h3>Focus Stability</h3><span class="pill">${plural(sessions.length,'session')} today</span></div><div class="bar-chart">${bars.map(h=>`<span style="height:${h}%"></span>`).join('')}</div><div class="micro" style="margin-top:5px">Session lengths · recorded locally</div></div></section>
      <div class="big-three">${[0,1,2].map((i)=>{const t=big[i];return `<div class="priority-item">${t?`<input type="checkbox" data-action="toggle-task" data-id="${t.id}" ${t.status==='done'?'checked':''}><span>${esc(t.title)}</span><span class="spacer"></span><span class="micro">${esc(t.category)}</span>`:`<button class="btn" data-action="manage-big-three">＋ Add priority</button>`}</div>`}).join('')}</div>
      <section class="timeline-card"><div class="topline"><div class="row"><span class="section-title">Daily Timeline</span><span class="micro">${plural(tasks.length,'task')} for today</span></div><button class="btn" data-action="add-task">Add an event</button></div><div class="timeline-grid">${Array.from({length:13},(_,i)=>`<div class="timeline-hour">${(i+8)%12||12} ${i+8<12?'AM':'PM'}</div>`).join('')}${timeline}</div></section>
      <section style="margin-top:20px"><div class="topline"><div class="section-title">Coming up</div><button class="btn" data-page="planner">Open planner ↗</button></div><div class="row" style="flex-wrap:wrap;margin-top:10px">${state.tasks.filter(t=>t.status!=='done').sort((a,b)=>(a.due||'').localeCompare(b.due||'')).slice(0,4).map(t=>`<div class="card-dark-soft" style="padding:12px 15px;flex:1;min-width:180px"><div class="micro">${dateShort(t.due)} · ${esc(t.priority)} priority</div><div style="font-size:12px;font-weight:600;margin:6px 0">${esc(t.title)}</div><div class="progress"><span style="width:${taskProgress(t)}%"></span></div></div>`).join('')||'<div class="empty-state" style="width:100%">No upcoming tasks. Add something worth working on.</div>'}</div></section>
    </main></div>`;
  }

  function boardTasks(){
    let tasks=state.tasks.filter(t=>(!state.selectedProject||t.project===state.selectedProject)&&(taskFilter==='All'||t.status===taskFilter));
    if(boardSearch)tasks=tasks.filter(t=>(t.title+' '+t.description).toLowerCase().includes(boardSearch.toLowerCase()));
    return tasks;
  }
  function boardColumns(){
    const tasks=boardTasks(),cols=[['todo','To do'],['progress','In progress'],['done','Done']];
    return cols.map(([key,label])=>{const list=tasks.filter(t=>t.status===key);return `<div class="board-column" data-drop-status="${key}"><div class="column-head"><strong>${label} (${list.length})</strong><button class="task-actions" data-action="add-task" data-status="${key}" data-project="${state.selectedProject||''}">＋ Add new task</button></div>${list.map(t=>taskCard(t)).join('')}<div class="drop-zone">Drop a task here</div></div>`}).join('');
  }
  function renderProjects(){
    const tasks=boardTasks();
    return `<div class="projects-page app-frame"><main class="board-main"><div class="board-header"><div><div class="eyebrow">NORTH / Workspace</div><h1>${state.selectedProject?esc(projectById(state.selectedProject)?.name||'Projects'):'All projects'}</h1></div><div class="row"><select class="field" id="board-project-select" style="width:190px;padding:9px 12px"><option value="">All projects</option>${state.projects.map(p=>`<option value="${p.id}" ${state.selectedProject===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select><input class="field" style="width:170px;padding:9px 12px" id="board-search" placeholder="Search tasks…" value="${esc(boardSearch)}"><button class="btn" data-action="add-project">＋ Project</button><button class="btn btn-primary" data-action="add-task" data-project="${state.selectedProject||''}">New task</button></div></div><div class="topline" style="margin-bottom:13px"><div class="row"><span class="micro">Board view</span><span class="pill" id="board-count">${plural(tasks.length,'task')}</span></div><div class="row"><button class="btn" data-action="sort-tasks">Sort by date ↕</button><button class="btn" data-page="workspace">Project details ↗</button></div></div><section class="board-columns" id="board-columns">${boardColumns()}</section></main></div>`;
  }
  function taskCard(t){const p=projectById(t.project);return `<article class="task-card" draggable="true" data-drag-task="${t.id}" data-action="edit-task" data-id="${t.id}"><div class="task-name">${esc(t.title)}<button class="task-actions" data-action="edit-task" data-id="${t.id}">•••</button></div><div class="task-subtitle">${esc(p?.name||t.category||'Personal task')}</div><div class="task-progress"><span>☷ Progress</span><strong>${Math.round(taskProgress(t)/10)}/10</strong></div><div class="progress"><span style="width:${taskProgress(t)}%;background:${t.status==='done'?'#83cb34':t.priority==='High'?'#ef9d54':'#de777e'}"></span></div><div class="task-foot"><span class="task-date">${dateShort(t.due)}</span><span class="micro">${esc(t.priority)} priority</span></div></article>`}

  function renderPlanner(){
    const year=plannerMonth.getFullYear(),month=plannerMonth.getMonth(),first=new Date(year,month,1),start=new Date(year,month,1-first.getDay()),days=42;
    const cells=Array.from({length:days},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const iso=isoOf(d);const events=[...state.assignments.filter(a=>a.due===iso).map(a=>({title:a.title,type:'assignment'})),...state.exams.filter(e=>e.date===iso).map(e=>({title:e.title,type:'exam'})),...state.tasks.filter(t=>t.due===iso&&t.status!=='done').map(t=>({title:t.title,type:'task'}))];return `<div class="calendar-cell ${iso===todayISO()?'today':''}" data-date="${iso}"><div class="day">${d.getDate()}</div>${events.slice(0,2).map(e=>`<span class="cal-event" title="${esc(e.title)}">${esc(e.title)}</span>`).join('')}</div>`}).join('');
    const subs=state.subjects;
    return `<div class="planner-page app-frame"><header class="planner-top"><div class="row"><strong class="brand">▤ Student Planner</strong><span class="micro">PERSONAL ACADEMIC SPACE</span></div><div class="row"><button class="btn" data-page="home">Home</button><button class="btn" data-page="projects">Projects</button><button class="btn" data-page="focus">Focus</button><button class="btn" data-action="quick-capture">＋ Capture</button></div></header><main class="planner-grid"><aside class="planner-left"><div class="planner-section"><div class="planner-label">UPCOMING EXAMS</div><div class="exam-grid">${state.exams.slice(0,4).map(e=>`<div class="exam-card"><span>▤ ${esc(subjectById(e.subject)?.name||'Exam')}</span><strong>${esc(e.title)}</strong><small>${plural(Math.ceil((dateObj(e.date)-dateObj(todayISO()))/86400000),'day')} left</small><div class="micro">${dateShort(e.date)}</div></div>`).join('')||'<div class="micro">No exams scheduled.</div>'}</div><button class="planner-create" data-action="add-exam">＋ Add exam</button></div><div class="planner-section"><div class="planner-label">SUBJECTS</div>${subs.map(s=>`<div class="exam-card" style="margin-bottom:7px;border-left:4px solid ${s.color}"><strong>${esc(s.name)}</strong><small>${esc(s.code||'Course')}</small></div>`).join('')}<button class="planner-create" data-action="add-subject">＋ New subject</button></div><div class="planner-section"><div class="planner-label">STUDY TARGET</div><div class="exam-card"><strong>${fmtMinutes(state.sessions.filter(s=>s.date>=weekStart(todayISO())).reduce((a,s)=>a+s.minutes,0))}</strong><small>Focused this week</small></div></div></aside><section class="planner-center"><div class="calendar-header"><div><div class="eyebrow" style="color:#a59a8c">CALENDAR</div><h2>${monthName(plannerMonth)}</h2></div><div class="row"><button class="btn" data-action="planner-prev">←</button><button class="btn" data-action="planner-today">Today</button><button class="btn" data-action="planner-next">→</button></div></div><div class="calendar-grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div class="calendar-cell" style="min-height:auto;font-weight:700;background:#faf9f6">${d}</div>`).join('')}${cells}</div><div class="assignment-table"><div class="topline" style="padding:13px"><strong>Assignment Database</strong><button class="btn btn-primary" data-action="add-assignment">＋ New assignment</button></div><div class="assignment-table-head"><span>Assignment</span><span>Subject</span><span>Due date</span><span>Status</span></div>${state.assignments.map(a=>`<div class="assignment-row"><span><button class="text-link" data-action="edit-assignment" data-id="${a.id}">${esc(a.title)}</button></span><span>${esc(subjectById(a.subject)?.name||'—')}</span><span>${dateShort(a.due)}</span><span>${esc(a.status)}</span></div>`).join('')||'<div class="empty-state">No assignments yet.</div>'}</div></section><aside class="planner-right"><div class="planner-label">COURSES</div>${subs.map(s=>`<div class="course-card"><div class="course-swatch" style="background:${s.color}"></div><div class="course-name">▤ ${esc(s.name)}</div></div>`).join('')}<div class="planner-section" style="margin-top:24px"><div class="planner-label">GRADE TRACKER</div>${subs.map(s=>`<div class="exam-card" style="margin-bottom:6px"><div class="topline"><strong>${esc(s.name)}</strong><button class="text-link" data-action="edit-subject" data-id="${s.id}">Edit</button></div><small>${s.grade?`Current grade: ${esc(s.grade)}`:'No grade recorded'}</small></div>`).join('')}<div class="planner-label" style="margin-top:15px">TOPIC MASTERY</div>${subs.map(s=>`<div class="exam-card" style="margin-bottom:6px"><div class="topline"><strong>${esc(s.name)}</strong><button class="text-link" data-action="add-topic" data-id="${s.id}">＋ Topic</button></div><small>${(s.topics||[]).length} topics tracked</small>${(s.topics||[]).slice(0,2).map(t=>`<div class="topline" style="margin-top:6px"><small>${esc(t.title)}</small><small>${esc(t.level)}</small></div>`).join('')}</div>`).join('')}</div></aside></main></div>`;
  }
  function weekStart(iso){const d=dateObj(iso);d.setDate(d.getDate()-d.getDay());return isoOf(d)}

  function workspaceProjects(){
    const q=workspaceSearch.trim().toLowerCase();
    if(!q)return state.projects;
    return state.projects.filter(p=>(p.name+' '+p.category+' '+p.status+' '+p.description).toLowerCase().includes(q));
  }
  function workspaceProjectList(current){
    const list=workspaceProjects();
    if(!list.length)return '<span class="micro">No projects match that search.</span>';
    return list.map(pr=>`<button class="workspace-project ${current&&current.id===pr.id?'active':''}" data-action="select-project" data-id="${pr.id}">✦ ${esc(pr.name)}<small>${esc(pr.category)} · ${esc(pr.status)}</small></button>`).join('');
  }
  function renderWorkspace(){
    const p=projectById(state.selectedProject)||state.projects[0];if(!p)return `<div class="workspace-page"><div class="workspace-content"><h1>No projects yet</h1><button class="btn btn-primary" data-action="add-project">Create your first project</button></div></div>`;
    const tasks=state.tasks.filter(t=>t.project===p.id);const done=p.milestones.filter(m=>m.done).length;const pct=p.milestones.length?Math.round(done/p.milestones.length*100):0;
    return `<div class="workspace-page app-frame"><div class="workspace-layout"><aside class="workspace-side"><input class="workspace-search field" id="workspace-search" value="${esc(workspaceSearch)}" placeholder="Search projects…" aria-label="Search projects"><h4>YOUR PROJECTS (${workspaceProjects().length})</h4><div id="workspace-project-list">${workspaceProjectList(p)}</div><h4>IDEAS (${state.inbox.length})</h4>${state.inbox.slice(0,5).map(i=>`<button class="workspace-project" data-action="edit-inbox" data-id="${i.id}">✧ ${esc(i.title)}<small>${esc(i.type)}</small></button>`).join('')||'<span class="micro">Your captured ideas appear here.</span>'}<div style="margin-top:auto;padding-top:20px"><button class="workspace-project" data-action="quick-capture">＋ Capture an idea</button><button class="workspace-project" data-page="library">Open knowledge library ↗</button></div></aside><main class="workspace-content"><div class="workspace-hero"><div><div class="row"><span class="tag">${esc(p.category)}</span><span class="tag">${esc(p.status)}</span><span class="tag">${esc(p.priority)} priority</span></div><h1 style="margin-top:14px">${esc(p.name)}</h1><p>${esc(p.description||'Add a description to give this project a clear direction.')}</p><div class="workspace-links"><select class="field north-workspace-select" id="workspace-project-select">${state.projects.map(pr=>`<option value="${pr.id}" ${p.id===pr.id?'selected':''}>${esc(pr.name)}</option>`).join('')}</select>${(p.links||[]).map(l=>`<a class="link-chip" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)}</a>`).join('')}<button class="link-chip" data-action="add-project-link">＋ Add link</button><button class="link-chip" data-action="edit-project">Edit project</button><button class="link-chip" style="color:#ef9999" data-action="delete-project" data-id="${p.id}">Delete project</button></div></div><div class="workspace-art"><span>${esc(p.name.toUpperCase())}</span></div></div><div class="row" style="margin-top:17px"><span class="micro">MILESTONES · ${done}/${p.milestones.length} complete</span><div class="progress" style="flex:1"><span style="width:${pct}%;background:#74c94b"></span></div><strong class="micro">${pct}%</strong><button class="btn" data-action="add-milestone">＋ Milestone</button></div><div class="workspace-columns"><section class="workspace-column"><div class="topline"><h3>Task List</h3><button class="btn" data-action="add-task" data-project="${p.id}">＋ Task</button></div>${tasks.map(t=>`<label class="workspace-task"><input type="checkbox" data-action="toggle-task" data-id="${t.id}" ${t.status==='done'?'checked':''}><span style="${t.status==='done'?'text-decoration:line-through;color:#777':''}">${esc(t.title)}</span><span class="spacer"></span><button class="task-actions" type="button" data-action="edit-task" data-id="${t.id}">✎</button></label>`).join('')||'<div class="micro">No tasks attached to this project yet.</div>'}</section><section class="workspace-column"><div class="topline"><h3>Milestones</h3><span class="micro">Progress</span></div>${p.milestones.map(m=>`<label class="workspace-task"><input type="checkbox" data-action="toggle-milestone" data-project="${p.id}" data-id="${m.id}" ${m.done?'checked':''}><span style="${m.done?'text-decoration:line-through;color:#777':''}">${esc(m.title)}</span></label>`).join('')||'<div class="micro">Add milestones to track project outcomes.</div>'}<div style="margin-top:18px"><h3>Project links</h3><button class="btn" data-action="add-project-link">＋ Add resource</button></div></section><section class="workspace-column"><div class="topline"><h3>Project Notes</h3><button class="btn" data-action="add-project-note">＋ Note</button></div>${p.notes.map(n=>`<div class="workspace-note"><strong>${esc(n.title)}</strong>${esc(n.body)}<div class="micro" style="margin-top:7px">${dateShort(n.date)}</div></div>`).join('')||'<div class="micro">Capture decisions, next steps, and useful context here.</div>'}</section></div></main></div></div>`;
  }

  function renderHabits(){
    const today=todayISO(), checks=state.habitChecks[today]||[],complete=state.habits.filter(h=>checks.includes(h.id)).length;
    const dates=Array.from({length:35},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(34-i));return isoOf(d)});
    const doneDays=dates.filter(d=>(state.habitChecks[d]||[]).length>0).length;
    const monthDays=Array.from({length:new Date().getDate()},(_,i)=>i+1);
    return `<div class="habits-page app-frame"><div class="north-module-toolbar north-habit-toolbar"><div><span class="north-overline">ROUTINE TRACKING</span><div class="habit-tabs"><button class="${habitTab==='Routine'?'active':''}" data-action="habit-tab" data-tab="Routine">My routine</button><button class="${habitTab==='Achieved'?'active':''}" data-action="habit-tab" data-tab="Achieved">Achieved</button><button class="${habitTab==='Statistics'?'active':''}" data-action="habit-tab" data-tab="Statistics">Statistics</button></div></div><button class="btn btn-primary" data-action="add-habit">＋ New habit</button></div><main class="habit-layout"><section><div class="topline" style="margin-bottom:14px"><strong class="section-title">${habitTab==='Achieved'?'Completed today':habitTab==='Statistics'?'Habit routine':'My daily routine'}</strong><span class="micro">${complete}/${state.habits.length} completed</span></div>${state.habits.filter(h=>habitTab==='Achieved'?checks.includes(h.id):true).map((h,i)=>`<div class="routine-row"><span class="time">${esc(h.time||'Anytime')}</span><label class="routine-name ${checks.includes(h.id)?'done':''}"><input class="habit-check" type="checkbox" data-action="toggle-habit" data-id="${h.id}" ${checks.includes(h.id)?'checked':''}><span>${esc(h.name)}</span></label><span class="habit-emoji">${esc(h.emoji||'✦')}</span></div>`).join('')||'<div class="empty-state">No habits yet. Add a small behavior you want to practice consistently.</div>'}</section><section><div class="habit-stat-row"><div class="habit-stat"><span>✓ ROUTINE</span><strong>${complete}</strong><span>done today</span></div><div class="habit-stat"><span>● GREEN LIGHT</span><strong>${state.habits.length?Math.round(complete/state.habits.length*100):0}%</strong><span>today</span></div><div class="habit-stat"><span>▤ JOURNAL</span><strong>${state.journal.filter(j=>j.date===today).length}</strong><span>entries today</span></div></div><div class="topline" style="margin:22px 0 8px"><strong class="section-title">Monthly light calendar</strong><span class="micro">${new Date().toLocaleDateString(undefined,{month:'long',year:'numeric'})}</span></div><div class="habit-calendar">${monthDays.map(n=>{const d=new Date();d.setDate(n);const iso=isoOf(d);const c=(state.habitChecks[iso]||[]).length;return `<div class="habit-day ${c?'done':''} ${iso===today?'today':''}" title="${c} habits completed">${n}</div>`}).join('')}</div><div class="topline" style="margin:15px 0 8px"><span class="micro">Monthly consistency</span><strong>${Math.round(doneDays/35*100)}%</strong></div><div class="habit-rate"><span style="width:${doneDays/35*100}%"></span></div><p class="micro" style="margin-top:9px">${doneDays} active days in the last 35 days. Consistency is a pattern, not a perfect streak.</p><div class="card-dark-soft" style="padding:15px;margin-top:21px;background:#f4f6f2;border-color:#e6eae2;color:#41483f"><strong style="font-size:12px">A note on routines</strong><p style="font-size:11px;color:#828a7e;line-height:1.6;margin-bottom:0">Keep habits small enough to repeat. Missing a day is information, not a verdict.</p></div></section></main></div>`;
  }

  function renderJournal(){
    const entries=[...state.journal].sort((a,b)=>(b.updated||0)-(a.updated||0));
    let entry=state.journal.find(j=>j.id===state.selectedJournal)||entries[0];
    if(!entry){entry={id:'',title:'',body:'',date:todayISO(),tags:[]}}
    return `<div class="north-journal-screen"><div class="north-module-toolbar north-journal-toolbar"><div><span class="north-overline">PRIVATE REFLECTIONS</span><strong>Write, review, and keep what matters.</strong></div><div class="north-journal-actions"><button class="btn btn-primary" data-action="new-journal">＋ New entry</button><button class="btn" data-action="journal-template" data-template="morning">Morning template</button><button class="btn" data-action="journal-template" data-template="evening">Evening template</button><button class="btn" data-page="library">Knowledge library ↗</button></div></div><div class="journal-page app-frame"><aside class="journal-sidebar"><div class="topline"><h2>All Entries⌄</h2><button class="icon-btn" style="color:#584d3e;border-color:#c6b99f" data-action="new-journal">＋</button></div><input id="journal-filter" class="field" style="background:#e2d8c7;border-color:#d6c9b4;color:#40382e;margin:4px 0 12px" placeholder="Search entries…"><div id="journal-list">${entries.map(j=>`<div class="journal-entry-link ${j.id===entry.id?'active':''}" data-action="select-journal" data-id="${j.id}"><small>${dateShort(j.date)}</small><strong>${esc(j.title||'Untitled entry')}</strong></div>`).join('')||'<div class="micro">Your entries will appear here.</div>'}</div><div class="micro" style="margin-top:20px">PRIVATE JOURNAL · SAVED ON THIS DEVICE</div></aside><main class="journal-editor"><div class="journal-date">${dateLong(entry.date||todayISO())}</div><input id="journal-title" class="journal-title-input" placeholder="Give this entry a title…" value="${esc(entry.title)}" data-journal-id="${entry.id}"><textarea id="journal-body" class="journal-body" placeholder="Start writing. No templates required…" data-journal-id="${entry.id}">${esc(entry.body)}</textarea><div class="journal-tags"><span class="micro">TAGS</span>${(entry.tags||[]).map(t=>`<span class="journal-tag">${esc(t)}</span>`).join('')}<button class="btn" style="color:#7e6d54;border-color:#ddd1bd" data-action="journal-tags">＋ Tag</button><span class="spacer"></span><span class="micro" id="journal-save-status">Saved locally</span><button class="btn" style="color:#986c61;border-color:#e8d8d4" data-action="delete-journal" data-id="${entry.id}">Delete</button></div></main></div></div>`;
  }

  function renderGoals(){
    const active=goalTab==='Active';let goals=state.goals.filter(g=>goalTab==='Achieved'?goalProgress(g)===100:goalProgress(g)<100);if(goalFilter!=='All')goals=goals.filter(g=>g.category===goalFilter);
    const selected=goalById(state.selectedGoal)||goals[0]||state.goals[0];
    return `<div class="goals-page app-frame"><aside class="goals-sidebar"><div class="goals-brand"><div class="goals-emblem">N</div><div><strong>NORTH</strong><small>Your goals, your way</small></div><button class="task-actions" style="margin-left:auto" data-action="settings">⚙</button></div><div class="eyebrow">NAVIGATE</div><button class="goal-side-link" data-page="home">▦ Home</button><button class="goal-side-link active" data-page="goals">◎ Goals</button><button class="goal-side-link" data-page="planner">▧ Deadlines</button><button class="goal-side-link" data-page="journal">▤ Journal</button><button class="goal-side-link" data-page="library">▱ Knowledge</button><button class="goal-side-link" data-page="analytics">▥ Analytics</button><div class="rule"></div><div class="eyebrow">MY GOALS</div>${state.goals.slice(0,6).map(g=>`<button class="goal-side-link" data-action="select-goal" data-id="${g.id}">● ${esc(g.title.slice(0,20))} <span class="spacer"></span>${goalProgress(g)}%</button>`).join('')}<div class="spacer"></div><span class="micro">Local personal workspace</span></aside><main class="goal-main"><header class="goal-header"><h1>Goals</h1><div class="goal-tabs"><button class="${goalTab==='Active'?'active':''}" data-action="goal-tab" data-tab="Active">Active</button><button class="${goalTab==='Achieved'?'active':''}" data-action="goal-tab" data-tab="Achieved">Achieved</button></div><div class="goal-tools"><input class="goal-search" id="goal-search" placeholder="Search goals…"><button class="btn" data-action="sort-goals">Deadline ↕</button><button class="btn btn-primary" data-action="add-goal">＋ New Goal</button></div></header><div class="goal-filter">${['All','Career','Fitness','Learning','Personal','Academic'].map(c=>`<button class="${goalFilter===c?'active':''}" data-action="goal-filter" data-filter="${c}">${c}</button>`).join('')}</div><div class="goal-layout"><section class="goal-cards" id="goal-card-list">${goals.map(g=>{const pct=goalProgress(g);return `<article class="goal-card ${selected?.id===g.id?'selected':''}" data-action="select-goal" data-id="${g.id}"><div class="goal-card-top"><span class="goal-category">${esc(g.category)}</span><div class="goal-ring" style="--p:${pct}%"><span>${pct}</span></div></div><h3>${esc(g.title)}</h3><div class="progress"><span style="width:${pct}%;background:${g.category==='Career'?'#8d70ff':g.category==='Learning'?'#68c6d6':g.category==='Personal'?'#dfc45a':'#6dc29b'}"></span></div><div class="goal-card-foot"><span>${esc(g.priority)} priority</span><span>${g.due?`Due ${dateShort(g.due)}`:'No deadline'}</span></div></article>`}).join('')||'<div class="empty-state">No goals in this view. Create a goal to give your effort a direction.</div>'}</section>${selected?`<aside class="goal-detail"><div class="topline"><span class="goal-category">${esc(selected.category)}</span><button class="task-actions" data-action="edit-goal" data-id="${selected.id}">✎</button></div><h2>${esc(selected.title)}</h2><div class="micro">${esc(selected.priority)} priority · ${selected.due?`Due ${dateShort(selected.due)}`:'No deadline'}</div><p class="micro" style="line-height:1.7;margin:12px 0">${esc(selected.description||'No description yet.')}</p><div class="detail-ring">${goalProgress(selected)}%</div><div class="progress"><span style="width:${goalProgress(selected)}%;background:#e3c957"></span></div><div class="topline" style="margin:21px 0 8px"><strong style="font-size:13px">Milestones</strong><button class="task-actions" data-action="add-goal-step" data-id="${selected.id}">＋</button></div>${selected.steps.map(s=>`<label class="milestone"><input type="checkbox" data-action="toggle-goal-step" data-goal="${selected.id}" data-id="${s.id}" ${s.done?'checked':''}><span style="${s.done?'text-decoration:line-through;color:#777d93':''}">${esc(s.title)}</span></label>`).join('')||'<div class="micro">Add milestones to track your progress.</div>'}<div class="row" style="margin-top:17px"><button class="btn" data-action="add-goal-step" data-id="${selected.id}">＋ Add milestone</button><button class="btn" data-action="delete-goal" data-id="${selected.id}">Delete</button></div></aside>`:'<aside class="goal-detail"><div class="empty-state">Select a goal to see its milestones.</div></aside>'}</div></main></div>`;
  }

  function renderFocus(){
    const selected=taskById(timer.taskId);const display=timer.mode==='stopwatch'?fmtTimer(timer.running?Math.floor((Date.now()-timer.startedAt)/1000):timer.elapsed||0):fmtTimer(timer.remaining);
    const todays=state.sessions.filter(s=>s.date===todayISO()).slice().reverse();
    return `<div class="focus-page app-frame"><div class="focus-shell"><div class="topline"><div class="row"><div class="brand-mark">N</div><strong style="font-size:14px">NORTH / Focus Studio</strong></div><div class="row"><button class="btn" data-page="home">← Home</button><button class="btn" data-action="attention-check">Attention check-in</button></div></div><div class="focus-heading"><div><div class="eyebrow">PROTECT YOUR ATTENTION</div><h1>Make space for deep work.</h1><p class="micro">Choose one task. Give it your attention. Let the rest wait.</p></div><button class="btn" data-action="attention-check">Log attention check-in</button></div><section class="timer-panel"><div class="timer-mode">${[['focus','Focus'],['short','Short break'],['long','Long break'],['stopwatch','Stopwatch']].map(([m,l])=>`<button class="${timer.mode===m?'active':''}" data-action="timer-mode" data-mode="${m}">${l}</button>`).join('')}</div><div id="timer-display" class="timer-display">${display}</div><div class="micro" style="margin-bottom:18px">${selected?`Working on: ${esc(selected.title)}`:'No task selected · choose a task below'}</div><div class="timer-controls">${timer.running?`<button class="btn btn-primary" data-action="timer-pause">Ⅱ Pause</button>`:`<button class="btn btn-primary" data-action="timer-start">▶ ${timer.mode==='stopwatch'?'Start':'Start focus'}</button>`}<button class="btn" data-action="timer-reset">↺ Reset</button><button class="btn" data-action="timer-finish">Finish session</button></div><div class="row" style="justify-content:center;margin-top:20px"><select class="field" style="max-width:340px" id="focus-task-select"><option value="">Choose a task to attach this session</option>${state.tasks.filter(t=>t.status!=='done').map(t=>`<option value="${t.id}" ${timer.taskId===t.id?'selected':''}>${esc(t.title)}</option>`).join('')}</select></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn" data-action="timer-duration" data-minutes="25">25 min</button><button class="btn" data-action="timer-duration" data-minutes="50">50 min</button><button class="btn" data-action="timer-duration" data-minutes="90">90 min</button><button class="btn" data-action="timer-custom">Custom</button></div></section><div class="focus-bottom"><section class="focus-box"><h3>Today's focus</h3><div class="stat-value">${fmtMinutes(focusToday())}</div><div class="micro">Across ${state.sessions.filter(s=>s.date===todayISO()).length} recorded sessions</div><div class="rule"></div><div class="row"><button class="btn" data-action="ambient">${ambientPlaying?'Ⅱ Ambient on':'♫ Ambient sound'}</button><button class="btn" data-action="distraction">＋ Log distraction</button></div></section><section class="focus-box"><div class="topline"><h3>Recent sessions</h3><span class="micro">Today</span></div>${todays.slice(0,5).map(s=>`<div class="session-row"><span>${esc(s.label||'Focus session')}</span><strong>${fmtMinutes(s.minutes)}</strong></div>`).join('')||'<div class="micro">Your completed sessions will appear here.</div>'}</section></div></div></div>`;
  }
  function fmtTimer(n){n=Math.max(0,n||0);const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return h?`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
  let ambientPlaying=false,audioContext=null,noiseSource=null,noiseGain=null;

  function filteredInbox(){
    const q=inboxSearch.toLowerCase();
    let items=state.inbox.filter(item=>inboxFilter==='All'||item.type===inboxFilter);
    if(q)items=items.filter(item=>(item.title+' '+(item.body||'')+' '+(item.type||'')).toLowerCase().includes(q));
    return items;
  }
  function renderInbox(){
    const all=state.inbox;
    const types=['All','Idea','Note','Reminder','Distraction'];
    return `<div class="north-inbox-page app-frame">
      <div class="north-inbox-toolbar"><div class="north-inbox-filters">${types.map(type=>`<button class="${inboxFilter===type?'active':''}" data-action="inbox-filter" data-filter="${type}">${type}${type==='All'?` <small>${all.length}</small>`:''}</button>`).join('')}</div><div class="north-inbox-tools"><input class="field" id="inbox-search" value="${esc(inboxSearch)}" placeholder="Search captured items…"><button class="btn btn-primary" data-action="quick-capture">＋ Capture item</button></div></div>
      <div class="north-inbox-grid" id="inbox-grid">${inboxGrid()}</div>
    </div>`;
  }
  function inboxGrid(){
    const items=filteredInbox(), q=inboxSearch;
    return `${items.map(item=>`<article class="north-inbox-card"><div class="north-inbox-card-top"><span class="north-inbox-type">${esc(item.type||'Item')}</span><time>${dateShort(item.date)}</time></div><h3>${esc(item.title)}</h3><p>${esc(item.body||'No extra context saved.')}</p><div class="north-inbox-card-foot"><button class="btn" data-action="edit-inbox" data-id="${item.id}">Edit item</button><button class="north-inbox-delete" data-action="delete-inbox" data-id="${item.id}" title="Delete item">Delete</button></div></article>`).join('')||`<div class="north-inbox-empty"><span>＋</span><strong>${q||inboxFilter!=='All'?'No matching items':'Your inbox is clear.'}</strong><p>Use Quick Capture to save an idea, note, reminder, or distraction without interrupting what you are doing.</p><button class="btn btn-primary" data-action="quick-capture">＋ Capture something</button></div>`}`;
  }

  function filteredKnowledge(){
    const q=librarySearch.toLowerCase();
    return state.knowledge.filter(k=>(k.title+' '+k.body+' '+(k.tags||[]).join(' ')).toLowerCase().includes(q));
  }
  function renderLibrary(){
    const items=filteredKnowledge();
    return `<div class="library-page app-frame"><div class="topline"><div><div class="eyebrow">YOUR PERSONAL KNOWLEDGE BASE</div><h1 style="font-size:29px;font-weight:400;margin:8px 0">Knowledge Library</h1><p class="micro">Keep useful ideas somewhere you can find them again.</p></div><div class="row"><button class="btn" data-page="journal">Open journal</button><button class="btn btn-primary" data-action="add-knowledge">＋ New note</button></div></div><div class="row" style="margin:22px 0"><input class="field" style="max-width:420px" id="library-search" value="${esc(librarySearch)}" placeholder="Search notes, concepts, and resources…"><span class="micro" id="library-count">${plural(items.length,'item')}</span></div><div class="library-grid" id="library-grid">${libraryGrid()}</div></div>`;
  }
  function libraryGrid(){
    return `${filteredKnowledge().map(k=>`<article class="knowledge-card"><div class="topline"><span class="tag">${esc(k.type||'Note')}</span><span class="micro">${dateShort(k.date)}</span></div><h3>${esc(k.title)}</h3><p>${esc(k.body.slice(0,145))}${k.body.length>145?'…':''}</p><div class="row">${(k.tags||[]).slice(0,3).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}<span class="spacer"></span><button class="task-actions" data-action="edit-knowledge" data-id="${k.id}">Open ↗</button></div></article>`).join('')||'<div class="empty-state">Your library is empty. Save an idea, useful explanation, article, or research note.</div>'}`;
  }

  function renderReview(){
    const now=new Date();const start=new Date(now);start.setDate(now.getDate()-6+reviewWeekOffset*7);start.setHours(0,0,0,0);const startIso=isoOf(start),endIso=isoOf(new Date(start.getTime()+6*86400000));
    const sessions=state.sessions.filter(s=>s.date>=startIso&&s.date<=endIso),tasks=state.tasks.filter(t=>(t.due||t.created)>=startIso&&(t.due||t.created)<=endIso),mins=sessions.reduce((a,s)=>a+s.minutes,0),done=tasks.filter(t=>t.status==='done').length;
    const key=`${startIso}`;const note=state.reviewNotes[key]||'';
    return `<div class="review-page app-frame"><div class="topline"><div><div class="eyebrow">REFLECT · LEARN · ADJUST</div><h1 style="font-size:30px;font-weight:400;margin:8px 0">Weekly Review</h1><div class="micro">${dateShort(startIso)} — ${dateShort(endIso)}</div></div><div class="row"><button class="btn" data-action="review-prev">← Previous</button><button class="btn" data-action="review-now">This week</button><button class="btn" data-action="review-next">Next →</button><button class="btn" data-page="overview">Overview</button></div></div><div class="analytics-grid" style="margin:26px 0"><div class="analytics-card"><span class="stat-label">FOCUS TIME</span><strong>${fmtMinutes(mins)}</strong><span class="micro">${plural(sessions.length,'session')} recorded</span></div><div class="analytics-card"><span class="stat-label">TASKS COMPLETED</span><strong>${done}/${tasks.length}</strong><span class="micro">Tasks due or created this week</span></div><div class="analytics-card"><span class="stat-label">HABIT CHECK-INS</span><strong>${Object.entries(state.habitChecks).filter(([d])=>d>=startIso&&d<=endIso).reduce((a,[,v])=>a+v.length,0)}</strong><span class="micro">Recorded completions</span></div><div class="analytics-card"><span class="stat-label">ACTIVE PROJECTS</span><strong>${state.projects.filter(p=>p.status==='In progress').length}</strong><span class="micro">Currently moving</span></div></div><div class="review-grid"><section class="review-card"><h3>What moved forward?</h3><p>Completed tasks, finished milestones, and focused sessions.</p>${tasks.filter(t=>t.status==='done').slice(0,7).map(t=>`<div class="session-row"><span>${esc(t.title)}</span><span>✓</span></div>`).join('')||'<div class="micro">No completed tasks recorded in this range.</div>'}</section><section class="review-card"><h3>What needs attention?</h3><p>Open tasks and goals that could use a clearer next step.</p>${tasks.filter(t=>t.status!=='done').slice(0,7).map(t=>`<div class="session-row"><span>${esc(t.title)}</span><span>${dateShort(t.due)}</span></div>`).join('')||'<div class="micro">No open tasks from this week.</div>'}</section><section class="review-card" style="grid-column:1/-1"><h3>Your reflection</h3><p>What worked? What did you avoid? What did you learn? What will you change next week?</p><textarea class="field" id="review-note" style="min-height:155px;resize:vertical" placeholder="Write an honest review…">${esc(note)}</textarea><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn btn-primary" data-action="save-review" data-key="${key}">Save reflection</button></div></section></div></div>`;
  }
  function renderAnalytics(){
    const mins=state.sessions.reduce((a,s)=>a+s.minutes,0),done=completedTasks().length,habitDays=Object.keys(state.habitChecks).length,goalAvg=state.goals.length?Math.round(state.goals.reduce((a,g)=>a+goalProgress(g),0)/state.goals.length):0;
    const weekDays=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const iso=isoOf(d);const n=state.sessions.filter(s=>s.date===iso).reduce((a,s)=>a+s.minutes,0);return {name:dayName(d),n}});const max=Math.max(1,...weekDays.map(x=>x.n));
    return `<div class="analytics-page app-frame"><div class="topline"><div><div class="eyebrow">REAL RECORDS · NO VANITY METRICS</div><h1 style="font-size:30px;font-weight:400;margin:8px 0">Personal Analytics</h1><p class="micro">Patterns from activity you've actually logged.</p></div><div class="row"><button class="btn" data-action="export">Export backup</button><button class="btn" data-page="review">Weekly review ↗</button></div></div><div class="analytics-grid" style="margin:26px 0"><div class="analytics-card"><span class="stat-label">TOTAL FOCUS</span><strong>${fmtMinutes(mins)}</strong><span class="micro">All recorded sessions</span></div><div class="analytics-card"><span class="stat-label">TASKS COMPLETED</span><strong>${done}</strong><span class="micro">Across all categories</span></div><div class="analytics-card"><span class="stat-label">HABIT DAYS</span><strong>${habitDays}</strong><span class="micro">Days with at least one check-in</span></div><div class="analytics-card"><span class="stat-label">GOAL PROGRESS</span><strong>${goalAvg}%</strong><span class="micro">Average milestone completion</span></div></div><div class="review-grid"><section class="review-card"><h3>Focus time · last 7 days</h3><div style="display:flex;align-items:end;gap:12px;height:180px;padding:12px 6px 0">${weekDays.map(d=>`<div style="flex:1;text-align:center;height:100%;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:8px"><div style="width:100%;height:${Math.max(3,d.n/max*100)}%;background:linear-gradient(180deg,#a8c99a,#536c59);border-radius:7px 7px 2px 2px" title="${fmtMinutes(d.n)}"></div><span class="micro">${d.name}</span></div>`).join('')}</div></section><section class="review-card"><h3>Project activity</h3>${state.projects.map(p=>{const ts=state.tasks.filter(t=>t.project===p.id);const completed=ts.filter(t=>t.status==='done').length;return `<div style="margin:15px 0"><div class="topline"><span style="font-size:11px">${esc(p.name)}</span><span class="micro">${completed}/${plural(ts.length,'task')}</span></div><div class="progress" style="margin-top:7px"><span style="width:${ts.length?completed/ts.length*100:0}%"></span></div></div>`}).join('')||'<div class="micro">No projects yet.</div>'}</section></div></div>`;
  }

  // Modal/form helpers
  /* Every modal goes through here so focus handling and labelling stay consistent. */
  let modalReturnFocus=null;
  function openModal(title, bodyHtml, actions=[], opts={}){
    const root=$('#modal-root');
    modalReturnFocus=document.activeElement;
    const titleId='modal-title-'+Math.random().toString(36).slice(2,8);
    const buttons=actions.map(([action,label,cls])=>`<button class="${cls||'btn'}" type="${opts.form&&action==='submit'?'submit':'button'}" ${action==='submit'?'':`data-action="${action}"`}>${esc(label)}</button>`).join('');
    const inner=`<header class="modal-head"><h2 id="${titleId}">${esc(title)}</h2><button class="icon-btn" type="button" data-action="close-modal" aria-label="Close dialog">×</button></header>${opts.form?`<form id="dynamic-form"><div class="modal-body">${bodyHtml}<div class="modal-actions">${buttons}</div></div></form>`:`<div class="modal-body">${bodyHtml}<div class="modal-actions">${buttons}</div></div>`}`;
    root.innerHTML=`<div class="modal-backdrop" data-action="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="${titleId}">${inner}</section></div>`;
    const focusables=()=>$$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', root).filter(el=>!el.disabled&&el.offsetParent!==null);
    root.onkeydown=(e)=>{
      if(e.key!=='Tab')return;
      const items=focusables();if(!items.length)return;
      const first=items[0],last=items[items.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    };
    setTimeout(()=>{
      const target=$('.modal-body input:not([type=checkbox]), .modal-body textarea, .modal-body select', root)||focusables()[0];
      target?.focus();
    },30);
    return root;
  }
  function closeModal(){
    const root=$('#modal-root');
    if(!root.innerHTML)return;
    root.innerHTML='';root.onkeydown=null;
    /* Send focus back where it came from, so keyboard users do not land at the top of the page. */
    if(modalReturnFocus&&document.contains(modalReturnFocus))modalReturnFocus.focus();
    modalReturnFocus=null;
  }
  function openForm(title,fields,onSave,opts={}){
    const fieldHtml=fields.map(f=>{
      const label=`<label class="field-label" for="f-${f.name}">${esc(f.label)}${f.required?' *':''}</label>`;let input='';
      if(f.type==='textarea')input=`<textarea class="field" id="f-${f.name}" name="${f.name}" rows="${f.rows||4}" placeholder="${esc(f.placeholder||'')}" ${f.required?'required':''}>${esc(f.value||'')}</textarea>`;
      else if(f.type==='select')input=`<select class="field" id="f-${f.name}" name="${f.name}" ${f.required?'required':''}>${(f.options||[]).map(o=>{const v=typeof o==='string'?o:o.value,l=typeof o==='string'?o:o.label;return `<option value="${esc(v)}" ${String(f.value??'')===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
      else if(f.type==='checkbox')input=`<label class="row" style="font-size:12px"><input id="f-${f.name}" type="checkbox" name="${f.name}" ${f.value?'checked':''}> ${esc(f.checkboxLabel||f.label)}</label>`;
      else input=`<input class="field" id="f-${f.name}" name="${f.name}" type="${f.type||'text'}" value="${esc(f.value||'')}" placeholder="${esc(f.placeholder||'')}" ${f.required?'required':''} ${f.min!==undefined?`min="${f.min}"`:''} ${f.max!==undefined?`max="${f.max}"`:''}>`;
      return `<div class="field-wrap">${f.type==='checkbox'?'':label}${input}</div>`;
    }).join('');
    const root=openModal(title, fieldHtml, [['close-modal','Cancel','btn'],['submit',opts.saveLabel||'Save','btn btn-primary']], {form:true});
    $('#dynamic-form').addEventListener('submit',e=>{
      e.preventDefault();
      const fd=new FormData(e.currentTarget),data={};
      fields.forEach(f=>{const el=$(`#f-${f.name}`);data[f.name]=f.type==='checkbox'?!!el.checked:fd.get(f.name)||''});
      onSave(data);
      closeModal();
    });
    return root;
  }
  const projectOptions=()=>[{value:'',label:'No project'},...state.projects.map(p=>({value:p.id,label:p.name}))];
  const subjectOptions=()=>[{value:'',label:'No subject'},...state.subjects.map(s=>({value:s.id,label:s.name}))];

  function addTask(defaults={}){
    openForm('Create task',[
      {name:'title',label:'Task title',required:true,placeholder:'What needs to get done?'},
      {name:'description',label:'Description',type:'textarea',placeholder:'Optional context…'},
      {name:'status',label:'Status',type:'select',value:defaults.status||'todo',options:[{value:'todo',label:'To do'},{value:'progress',label:'In progress'},{value:'done',label:'Done'}]},
      {name:'category',label:'Category',type:'select',value:'Personal',options:['Academic','Coding','Research','Creative','Personal','Life admin']},
      {name:'project',label:'Project',type:'select',value:defaults.project||'',options:projectOptions()},
      {name:'subject',label:'Subject',type:'select',options:subjectOptions()},
      {name:'due',label:'Due date',type:'date',value:todayISO()},
      {name:'time',label:'Time',type:'time'},
      {name:'priority',label:'Priority',type:'select',value:'Medium',options:['Low','Medium','High']}
    ],d=>{state.tasks.unshift({id:uid('t'),...d,progress:d.status==='done'?10:0,created:todayISO()});save();render();toast('Task created.');});
  }
  function editTask(id){const t=taskById(id);if(!t)return;openForm('Edit task',[
    {name:'title',label:'Task title',required:true,value:t.title},{name:'description',label:'Description',type:'textarea',value:t.description},
    {name:'status',label:'Status',type:'select',value:t.status,options:[{value:'todo',label:'To do'},{value:'progress',label:'In progress'},{value:'done',label:'Done'}]},
    {name:'category',label:'Category',type:'select',value:t.category,options:['Academic','Coding','Research','Creative','Personal','Life admin']},
    {name:'project',label:'Project',type:'select',value:t.project,options:projectOptions()},{name:'subject',label:'Subject',type:'select',value:t.subject,options:subjectOptions()},
    {name:'due',label:'Due date',type:'date',value:t.due},{name:'time',label:'Time',type:'time',value:t.time},{name:'priority',label:'Priority',type:'select',value:t.priority,options:['Low','Medium','High']},{name:'progress',label:'Progress (0–10)',type:'number',value:t.progress||0,min:0,max:10}
  ],d=>{Object.assign(t,d);t.progress=Number(t.progress)||0;if(t.status==='done')t.progress=10;save();render();toast('Task updated.');});
    setTimeout(()=>{const actions=$('.modal-actions');if(actions)actions.insertAdjacentHTML('afterbegin',`<button class="btn" type="button" style="margin-right:auto;color:#ef9999;border-color:#8b5555" data-action="delete-task" data-id="${t.id}">Delete task</button>`);},0);
  }
  function addProject(){openForm('New project',[{name:'name',label:'Project name',required:true},{name:'category',label:'Category',type:'select',options:['Coding','Research','Academic','Creative','Business','Personal']},{name:'status',label:'Status',type:'select',value:'Planning',options:['Planning','In progress','On hold','Completed']},{name:'priority',label:'Priority',type:'select',value:'Medium',options:['Low','Medium','High']},{name:'description',label:'Description',type:'textarea'}],d=>{const p={id:uid('p'),...d,links:[],milestones:[],notes:[],created:todayISO()};state.projects.unshift(p);state.selectedProject=p.id;save();state.page='workspace';render();toast('Project created.');});}
  function editProject(){const p=projectById(state.selectedProject);if(!p)return;openForm('Edit project',[{name:'name',label:'Project name',required:true,value:p.name},{name:'category',label:'Category',type:'select',value:p.category,options:['Coding','Research','Academic','Creative','Business','Personal']},{name:'status',label:'Status',type:'select',value:p.status,options:['Planning','In progress','On hold','Completed']},{name:'priority',label:'Priority',type:'select',value:p.priority,options:['Low','Medium','High']},{name:'description',label:'Description',type:'textarea',value:p.description}],d=>{Object.assign(p,d);save();render();toast('Project updated.');});}
  function addGoal(){openForm('Create a goal',[{name:'title',label:'Goal',required:true},{name:'category',label:'Category',type:'select',value:'Personal',options:['Career','Fitness','Learning','Personal','Academic']},{name:'priority',label:'Priority',type:'select',value:'Medium',options:['Low','Medium','High']},{name:'due',label:'Target date',type:'date'},{name:'description',label:'What does success look like?',type:'textarea'}],d=>{const g={id:uid('g'),...d,steps:[],created:todayISO()};state.goals.unshift(g);state.selectedGoal=g.id;goalTab='Active';save();render();toast('Goal created.');});}
  function editGoal(id){const g=goalById(id);if(!g)return;openForm('Edit goal',[{name:'title',label:'Goal',required:true,value:g.title},{name:'category',label:'Category',type:'select',value:g.category,options:['Career','Fitness','Learning','Personal','Academic']},{name:'priority',label:'Priority',type:'select',value:g.priority,options:['Low','Medium','High']},{name:'due',label:'Target date',type:'date',value:g.due},{name:'description',label:'Description',type:'textarea',value:g.description}],d=>{Object.assign(g,d);save();render();toast('Goal updated.');});}

  function addHabit(){openForm('Add a habit',[{name:'name',label:'Habit',required:true,placeholder:'e.g. Read for 20 minutes'},{name:'time',label:'When',type:'select',value:'Anytime',options:['Morning','Afternoon','Evening','Before bed','Anytime']},{name:'emoji',label:'Small icon / emoji',value:'✦'},{name:'frequency',label:'Frequency',type:'select',value:'Daily',options:['Daily','Weekdays','3 times a week','Weekly']}],d=>{state.habits.push({id:uid('h'),...d});save();render();toast('Habit added.');});}
  function addJournal(){const entry={id:uid('j'),title:'',body:'',date:todayISO(),tags:[],updated:Date.now()};state.journal.unshift(entry);state.selectedJournal=entry.id;save();setPage('journal');setTimeout(()=>$('#journal-title')?.focus(),100);}
  function addAssignment(){openForm('New academic item',[{name:'title',label:'Assignment or study task',required:true},{name:'subject',label:'Subject',type:'select',options:subjectOptions()},{name:'due',label:'Due date',type:'date',value:todayISO()},{name:'status',label:'Status',type:'select',value:'Not started',options:['Not started','In progress','Done']},{name:'type',label:'Type',type:'select',value:'Assignment',options:['Assignment','Revision','Study task','Project']}],d=>{state.assignments.push({id:uid('a'),...d});save();render();toast('Academic item added.');});}
  function editAssignment(id){const a=state.assignments.find(x=>x.id===id);if(!a)return;openForm('Edit academic item',[{name:'title',label:'Title',required:true,value:a.title},{name:'subject',label:'Subject',type:'select',value:a.subject,options:subjectOptions()},{name:'due',label:'Due date',type:'date',value:a.due},{name:'status',label:'Status',type:'select',value:a.status,options:['Not started','In progress','Done']},{name:'type',label:'Type',type:'select',value:a.type,options:['Assignment','Revision','Study task','Project']}],d=>{Object.assign(a,d);save();render();});}
  function addExam(){openForm('Add exam',[{name:'title',label:'Exam',required:true},{name:'subject',label:'Subject',type:'select',options:subjectOptions()},{name:'date',label:'Exam date',type:'date',value:todayISO()}],d=>{state.exams.push({id:uid('e'),...d});save();render();toast('Exam scheduled.');});}
  function addSubject(){openForm('Add subject',[{name:'name',label:'Subject name',required:true},{name:'code',label:'Course / level'},{name:'grade',label:'Current grade (optional)'},{name:'target',label:'Learning target',type:'textarea'}],d=>{state.subjects.push({id:uid('sub'),...d,topics:[],color:['#ffebc1','#ffc99e','#f58a91','#bfd9d8'][state.subjects.length%4]});save();render();toast('Subject added.');});}
  function editSubject(id){const s=subjectById(id);if(!s)return;openForm('Update subject',[{name:'name',label:'Subject name',required:true,value:s.name},{name:'code',label:'Course / level',value:s.code},{name:'grade',label:'Current grade',value:s.grade},{name:'target',label:'Learning target',type:'textarea',value:s.target}],d=>{Object.assign(s,d);save();render();toast('Subject updated.');});}
  function addTopic(id){const s=subjectById(id);if(!s)return;openForm('Add topic to '+s.name,[{name:'title',label:'Topic',required:true},{name:'level',label:'Current mastery',type:'select',value:'Learning',options:['New','Learning','Confident','Mastered']}],d=>{s.topics=s.topics||[];s.topics.push({id:uid('topic'),...d});save();render();toast('Topic added.');});}
  function addMilestone(){const p=projectById(state.selectedProject);if(!p)return;openForm('Add project milestone',[{name:'title',label:'Milestone',required:true}],d=>{p.milestones.push({id:uid('m'),title:d.title,done:false});save();render();});}
  function addGoalStep(id){const g=goalById(id);if(!g)return;openForm('Add goal milestone',[{name:'title',label:'Milestone',required:true}],d=>{g.steps.push({id:uid('s'),title:d.title,done:false});save();render();});}
  function addProjectNote(){const p=projectById(state.selectedProject);if(!p)return;openForm('Add project note',[{name:'title',label:'Note title',required:true},{name:'body',label:'Note',type:'textarea',required:true}],d=>{p.notes.unshift({id:uid('n'),...d,date:todayISO()});save();render();});}
  function addProjectLink(){const p=projectById(state.selectedProject);if(!p)return;openForm('Add project link',[{name:'label',label:'Link label',required:true},{name:'url',label:'URL',required:true,placeholder:'https://…'}],d=>{let url=d.url;if(!/^https?:\/\//i.test(url))url='https://'+url;p.links.push({...d,url});save();render();});}
  function addKnowledge(){openForm('Save to knowledge library',[{name:'title',label:'Title',required:true},{name:'type',label:'Type',type:'select',value:'Note',options:['Note','Research','Article','Book note','Concept','Resource','Idea']},{name:'body',label:'Content',type:'textarea',required:true},{name:'tags',label:'Tags',placeholder:'research, math, ideas'}],d=>{state.knowledge.unshift({id:uid('k'),...d,tags:d.tags.split(',').map(x=>x.trim()).filter(Boolean),date:todayISO()});save();render();toast('Saved to your library.');});}
  function editKnowledge(id){const k=state.knowledge.find(x=>x.id===id);if(!k)return;openForm('Edit knowledge item',[{name:'title',label:'Title',required:true,value:k.title},{name:'type',label:'Type',type:'select',value:k.type,options:['Note','Research','Article','Book note','Concept','Resource','Idea']},{name:'body',label:'Content',type:'textarea',required:true,value:k.body},{name:'tags',label:'Tags',value:(k.tags||[]).join(', ')}],d=>{Object.assign(k,d,{tags:d.tags.split(',').map(x=>x.trim()).filter(Boolean)});save();render();});}

  function quickCapture(){openForm('Quick capture',[{name:'type',label:'Capture type',type:'select',value:'Task',options:['Task','Idea','Note','Reminder']},{name:'title',label:'What do you want to capture?',required:true},{name:'body',label:'Extra context',type:'textarea'}],d=>{if(d.type==='Task'){state.tasks.unshift({id:uid('t'),title:d.title,description:d.body,status:'todo',category:'Personal',project:'',subject:'',due:todayISO(),time:'',priority:'Medium',progress:0,created:todayISO()})}else state.inbox.unshift({id:uid('i'),...d,date:todayISO()});save();render();toast(`${d.type} captured.`);});}
  function manageBigThree(){const choices=state.tasks.filter(t=>t.status!=='done').map(t=>({value:t.id,label:t.title}));openForm('Choose your Daily Big Three',[{name:'one',label:'Priority one',type:'select',value:state.bigThree[0]||'',options:[{value:'',label:'None'},...choices]},{name:'two',label:'Priority two',type:'select',value:state.bigThree[1]||'',options:[{value:'',label:'None'},...choices]},{name:'three',label:'Priority three',type:'select',value:state.bigThree[2]||'',options:[{value:'',label:'None'},...choices]}],d=>{state.bigThree=[...new Set([d.one,d.two,d.three].filter(Boolean))];save();render();toast('Daily priorities updated.');});}
  function attentionCheck(){openForm('Attention check-in',[{name:'score',label:'How focused do you feel right now? (0–100)',type:'number',value:70,min:0,max:100,required:true},{name:'note',label:'What is affecting your attention?',type:'textarea'}],d=>{state.attentionChecks.push({date:todayISO(),score:Math.max(0,Math.min(100,Number(d.score)||0)),note:d.note});save();render();toast('Check-in recorded.');});}

  function startTimer(){if(timer.running)return;timer.running=true;timer.startedAt=Date.now();if(timer.mode!=='stopwatch')timer.endAt=Date.now()+timer.remaining*1000;timer.interval=setInterval(timerTick,250);render();}
  function pauseTimer(){if(!timer.running)return;if(timer.mode==='stopwatch'){timer.elapsed=Math.floor((Date.now()-timer.startedAt)/1000)}else timer.remaining=Math.max(0,Math.ceil((timer.endAt-Date.now())/1000));timer.running=false;clearInterval(timer.interval);timer.interval=null;renderTimerOnly();}
  function resetTimer(){pauseTimer();timer.remaining=timer.duration;timer.elapsed=0;timer.startedAt=null;render();}
  function finishTimer(){if(timer.running){if(timer.mode==='stopwatch')timer.elapsed=Math.floor((Date.now()-timer.startedAt)/1000);else timer.remaining=Math.max(0,Math.ceil((timer.endAt-Date.now())/1000));pauseTimer();}const seconds=timer.mode==='stopwatch'?(timer.elapsed||0):Math.max(0,timer.duration-timer.remaining);const mins=Math.round(seconds/60);if(mins>0){const t=taskById(timer.taskId);state.sessions.push({id:uid('s'),date:todayISO(),minutes:mins,taskId:timer.taskId,label:t?.title||'Focus session',mode:timer.mode});save();toast(`Session saved · ${fmtMinutes(mins)}`);}else toast('No completed time to record.');timer.remaining=timer.duration;timer.elapsed=0;timer.running=false;render();}
  function timerTick(){if(!timer.running)return;if(timer.mode==='stopwatch'){renderTimerOnly();return;}timer.remaining=Math.max(0,Math.ceil((timer.endAt-Date.now())/1000));renderTimerOnly();if(timer.remaining<=0){pauseTimer();finishTimer();toast('Timer complete. Take a proper break.');}}
  function renderTimerOnly(){const el=$('#timer-display');if(el)el.textContent=timer.mode==='stopwatch'?fmtTimer(timer.running?Math.floor((Date.now()-timer.startedAt)/1000):timer.elapsed||0):fmtTimer(timer.remaining);const ring=$('.north-timer-ring');if(ring&&timer.mode!=='stopwatch'&&timer.duration)ring.style.setProperty('--timer-pct',`${Math.max(0,Math.min(100,Math.round(timer.remaining/timer.duration*100)))}%`);const btn=$('[data-action="timer-pause"]');if(btn&&!timer.running)btn.remove();}
  function changeTimerMode(mode){pauseTimer();timer.mode=mode;timer.duration=mode==='short'?5*60:mode==='long'?15*60:mode==='stopwatch'?0:25*60;timer.remaining=timer.duration;timer.elapsed=0;render();}
  async function toggleAmbient(){try{if(ambientPlaying){noiseGain?.gain.setTargetAtTime(0,audioContext.currentTime,.1);noiseSource?.stop();ambientPlaying=false;toast('Ambient sound stopped.');}else{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){toast('Ambient audio is not supported in this browser.');return;}audioContext=audioContext||new Ctx();const buffer=audioContext.createBuffer(1,audioContext.sampleRate*2,audioContext.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;noiseSource=audioContext.createBufferSource();noiseSource.buffer=buffer;noiseSource.loop=true;noiseGain=audioContext.createGain();noiseGain.gain.value=.025;noiseSource.connect(noiseGain).connect(audioContext.destination);noiseSource.start();ambientPlaying=true;toast('Soft ambient noise is playing.');}render();}catch(e){toast('Could not start ambient audio.');}}

  function downloadJSON(payload, filename){
    const blob=new Blob([payload],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportData(){
    downloadJSON(JSON.stringify(state,null,2),`north-backup-${todayISO()}.json`);
    toast('Backup exported.');
  }
  /* Used from the recovery screen: hands back exactly what is in storage,
     without going through the renderer that just failed. */
  function exportRaw(){
    let payload='';
    try { payload=localStorage.getItem(STORE_KEY)||localStorage.getItem(RESCUE_KEY)||''; } catch(e){}
    if(!payload){ try{ payload=JSON.stringify(state,null,2); }catch(e){ payload='{}'; } }
    downloadJSON(payload,`north-raw-${todayISO()}.json`);
  }
  function importData(file){
    const reader=new FileReader();
    reader.onerror=()=>toast('That file could not be read.');
    reader.onload=()=>{
      let incoming;
      try { incoming=JSON.parse(reader.result); }
      catch(e){ toast('That file is not valid JSON, so it is not a NORTH backup.'); return; }
      if(!looksLikeWorkspace(incoming)){ toast('That file is not a NORTH backup.'); return; }
      if(!confirm('Importing replaces everything currently in this browser. Export a backup first if you need the current data. Continue?')) return;
      try {
        state=migrate(incoming);
        if(state.page==='overview') state.page='home';
        save();render();
        toast(`Backup imported · ${plural(state.tasks.length,'task')}, ${plural(state.projects.length,'project')}.`);
      } catch(e){
        console.error('NORTH import failed',e);
        toast('That backup could not be imported.');
      }
    };
    reader.readAsText(file);
  }
  /* Overdue items plus anything landing in the next seven days. */
  function reminders(){
    const today=todayISO(), horizon=shiftISO(7);
    const rows=[];
    state.tasks.filter(t=>t.status!=='done'&&t.due&&t.due<=horizon)
      .forEach(t=>rows.push({date:t.due,title:t.title,meta:`Task · ${t.category||'Personal'}`,action:'search-open-task',id:t.id}));
    state.assignments.filter(a=>a.status!=='Done'&&a.due&&a.due<=horizon)
      .forEach(a=>rows.push({date:a.due,title:a.title,meta:`${a.type||'Academic item'} · ${subjectById(a.subject)?.name||'No subject'}`,action:'search-open-assignment',id:a.id}));
    state.exams.filter(e=>e.date&&e.date<=horizon)
      .forEach(e=>rows.push({date:e.date,title:e.title,meta:`Exam · ${subjectById(e.subject)?.name||'No subject'}`,action:'search-open-assignment',id:e.id}));
    state.goals.filter(g=>g.due&&g.due<=horizon&&goalProgress(g)<100)
      .forEach(g=>rows.push({date:g.due,title:g.title,meta:`Goal · ${g.category||'Personal'}`,action:'search-open-goal',id:g.id}));
    return rows.sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map(r=>({...r,overdue:r.date<today,today:r.date===today}));
  }
  const remindersDue = () => reminders().filter(r=>r.overdue||r.today).length;
  function openReminders(){
    const rows=reminders(), today=todayISO();
    const body=rows.length
      ? rows.map(r=>`<button class="north-reminder-row ${r.overdue?'is-overdue':r.today?'is-today':''}" data-action="${r.action}" data-id="${r.id}"><span class="north-reminder-when">${r.overdue?'Overdue':r.date===today?'Today':dateShort(r.date)}</span><span class="north-reminder-copy"><b>${esc(r.title)}</b><small>${esc(r.meta)} · ${dateShort(r.date)}</small></span><span aria-hidden="true">↗</span></button>`).join('')
      : '<div class="north-empty-copy">Nothing is due in the next seven days.</div>';
    openModal('Reminders', `<p class="micro" style="margin:0 0 14px">Overdue items and anything due in the next seven days, drawn from your tasks, academic items, exams, and goals.</p><div class="north-reminder-list">${body}</div>`, [['close-modal','Close','btn']]);
  }
  function settings(){
    const rescue=(()=>{ try{ return !!localStorage.getItem(RESCUE_KEY); }catch(e){ return false; } })();
    openModal('Settings & data', `
      <p class="micro" style="line-height:1.7;margin:5px 0 15px">Records are kept in this browser and, once you are signed in, in your own sync store so every device agrees. Export a backup regularly all the same — especially before clearing browser data.</p>
      <div class="field-wrap"><label class="field-label" for="setting-name">Display name</label><input class="field" id="setting-name" value="${esc(state.settings.name||'Neo')}"></div>
      <div class="row" style="flex-wrap:wrap;margin:15px 0"><button class="btn btn-primary" type="button" data-action="export">⇩ Export backup</button><button class="btn" type="button" data-action="import-backup">⇧ Import backup</button></div>
      <div class="rule"></div>
      <dl class="north-settings-facts"><dt>Workspace</dt><dd>${plural(state.tasks.length,'task')} · ${plural(state.projects.length,'project')} · ${plural(state.journal.length,'journal entry','journal entries')}</dd><dt>Format</dt><dd>Schema v${SCHEMA_VERSION}</dd></dl>
      ${rescue?`<p class="micro" style="color:#e6c88a;margin:10px 0 0">Unreadable data from an earlier session is still stored under the key <code>north_personal_os_rescue</code>.</p>`:''}
      <dl class="north-settings-facts"><dt>Sync</dt><dd id="sync-detail">${esc(syncSummary())}</dd></dl>
      ${syncEnabled()?'<button class="btn" type="button" data-action="sync-now" style="margin-top:12px">↻ Sync now</button>':''}
      <div class="north-settings-danger">
        ${isLocalHost()?'':'<button class="btn" type="button" data-action="sign-out">Sign out on this device</button>'}
        <button class="btn north-recovery-danger" type="button" data-action="reset-app">Reset application data</button>
      </div>`,
      [['close-modal','Close','btn'],['save-settings','Save settings','btn btn-primary']]);
  }

  // Event delegation
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-page],[data-action]');if(!target)return;
    if(target.dataset.page){setPage(target.dataset.page);return;}
    const action=target.dataset.action,id=target.dataset.id;
    switch(action){
      case 'close-modal':closeModal();break;
      case 'modal-backdrop':if(e.target===target)closeModal();break;
      case 'quick-capture':quickCapture();break;
      case 'search-open-task':state.page='tasks';save();render();editTask(id);break;
      case 'search-open-project':state.selectedProject=id;state.page='workspace';save();render();break;
      case 'search-open-assignment':state.page='planner';save();render();editAssignment(id);break;
      case 'search-open-goal':state.selectedGoal=id;state.page='goals';save();render();break;
      case 'search-open-journal':state.selectedJournal=id;state.page='journal';save();render();break;
      case 'search-open-knowledge':state.page='library';save();render();editKnowledge(id);break;
      case 'add-task':addTask({status:target.dataset.status,project:target.dataset.project});break;
      case 'edit-task':e.stopPropagation();editTask(id);break;
      case 'delete-task':if(confirm('Delete this task?')){state.tasks=state.tasks.filter(t=>t.id!==id);state.bigThree=state.bigThree.filter(x=>x!==id);save();closeModal();render();toast('Task deleted.');}break;
      case 'delete-project':if(confirm('Delete this project? Its tasks will become unassigned, but will not be deleted.')){state.tasks.forEach(t=>{if(t.project===id)t.project='';});state.projects=state.projects.filter(p=>p.id!==id);state.selectedProject=state.projects[0]?.id||'';save();render();toast('Project deleted.');}break;
      case 'add-project':addProject();break;
      case 'edit-project':editProject();break;
      case 'select-project':state.selectedProject=id||'';save();render();break;
      case 'open-home-project':state.selectedProject=id||'';state.page='workspace';save();render();scrollToTop();break;
      case 'task-filter':taskFilter=target.dataset.filter;render();break;
      case 'sort-tasks':state.tasks.sort((a,b)=>(a.due||'').localeCompare(b.due||''));save();render();toast('Tasks sorted by due date.');break;
      case 'select-goal':state.selectedGoal=id;save();render();break;
      case 'goal-tab':goalTab=target.dataset.tab;render();break;
      case 'goal-filter':goalFilter=target.dataset.filter;render();break;
      case 'add-goal':addGoal();break;
      case 'edit-goal':editGoal(id);break;
      case 'delete-goal':if(confirm('Delete this goal and its milestones?')){state.goals=state.goals.filter(g=>g.id!==id);if(state.selectedGoal===id)state.selectedGoal=state.goals[0]?.id||'';save();render();toast('Goal deleted.');}break;
      case 'add-goal-step':addGoalStep(id);break;
      case 'add-milestone':addMilestone();break;
      case 'add-project-note':addProjectNote();break;
      case 'add-project-link':addProjectLink();break;
      case 'add-habit':addHabit();break;
      case 'habit-tab':habitTab=target.dataset.tab;render();break;
      case 'new-journal':addJournal();break;
      case 'select-journal':state.selectedJournal=id;save();render();break;
      case 'delete-journal':if(confirm('Delete this journal entry?')){state.journal=state.journal.filter(j=>j.id!==id);state.selectedJournal=state.journal[0]?.id||'';save();render();toast('Entry deleted.');}break;
      case 'journal-tags':{const j=state.journal.find(x=>x.id===state.selectedJournal);if(j){openForm('Add a tag',[{name:'tag',label:'Tag',required:true}],d=>{j.tags=j.tags||[];j.tags.push(d.tag);j.updated=Date.now();save();render();});}break;}
      case 'journal-search':$('#journal-filter')?.focus();break;
      case 'journal-template':{const j=state.journal.find(x=>x.id===state.selectedJournal);if(j){const template=target.dataset.template==='morning'?'Morning intentions\n\nWhat matters most today?\nWhat could distract me?\nWhat would make today successful?':'Evening reflection\n\nWhat did I accomplish?\nWhat did I avoid?\nWhat did I learn?\nWhat should I do differently tomorrow?';j.body=(j.body?j.body+'\n\n':'')+template;j.updated=Date.now();save();render();toast('Reflection template added.');}break;}
      case 'planner-prev':plannerMonth.setMonth(plannerMonth.getMonth()-1);render();break;
      case 'planner-next':plannerMonth.setMonth(plannerMonth.getMonth()+1);render();break;
      case 'planner-today':plannerMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);render();break;
      case 'add-assignment':addAssignment();break;
      case 'edit-assignment':editAssignment(id);break;
      case 'add-exam':addExam();break;
      case 'add-subject':addSubject();break;
      case 'edit-subject':editSubject(id);break;
      case 'add-topic':addTopic(id);break;
      case 'toggle-task':{const t=taskById(id);if(t){t.status=t.status==='done'?'todo':'done';t.progress=t.status==='done'?10:Math.min(t.progress||0,9);save();render();}break;}
      case 'toggle-milestone':{const p=projectById(target.dataset.project);const m=p?.milestones.find(x=>x.id===id);if(m){m.done=!m.done;save();render();}break;}
      case 'toggle-goal-step':{const g=goalById(target.dataset.goal);const s=g?.steps.find(x=>x.id===id);if(s){s.done=!s.done;save();render();}break;}
      case 'toggle-habit':{const key=todayISO();state.habitChecks[key]=state.habitChecks[key]||[];state.habitChecks[key]=state.habitChecks[key].includes(id)?state.habitChecks[key].filter(x=>x!==id):[...state.habitChecks[key],id];save();render();break;}
      case 'timer-mode':changeTimerMode(target.dataset.mode);break;
      case 'timer-start':startTimer();break;
      case 'timer-pause':pauseTimer();render();break;
      case 'timer-reset':resetTimer();break;
      case 'timer-finish':finishTimer();break;
      case 'timer-duration':pauseTimer();timer.mode='focus';timer.duration=Number(target.dataset.minutes)*60;timer.remaining=timer.duration;render();break;
      case 'timer-custom':openForm('Custom focus duration',[{name:'minutes',label:'Minutes',type:'number',value:35,min:1,max:240,required:true}],d=>{pauseTimer();timer.mode='focus';timer.duration=Math.max(60,Math.min(14400,Number(d.minutes)*60));timer.remaining=timer.duration;render();});break;
      case 'ambient':toggleAmbient();break;
      case 'distraction':openForm('Log a distraction',[{name:'title',label:'What interrupted you?',required:true},{name:'note',label:'What will help you return to focus?',type:'textarea'}],d=>{state.inbox.unshift({id:uid('i'),type:'Distraction',title:d.title,body:d.note,date:todayISO()});save();toast('Distraction logged.');});break;
      case 'attention-check':attentionCheck();break;
      case 'add-knowledge':addKnowledge();break;
      case 'edit-knowledge':editKnowledge(id);break;
      case 'save-review':{const key=target.dataset.key;state.reviewNotes[key]=$('#review-note')?.value||'';save();toast('Reflection saved.');break;}
      case 'review-prev':reviewWeekOffset--;render();break;
      case 'review-next':reviewWeekOffset++;render();break;
      case 'review-now':reviewWeekOffset=0;render();break;
      case 'manage-big-three':manageBigThree();break;
      case 'export':exportData();break;
      case 'settings':settings();break;
      case 'save-settings':{const input=$('#setting-name');if(input){state.settings.name=input.value.trim()||'Neo';save();closeModal();render();toast('Settings saved.');}break;}
      case 'import-backup':{const input=document.createElement('input');input.type='file';input.accept='application/json,.json';input.addEventListener('change',()=>{if(input.files?.[0]){closeModal();importData(input.files[0]);}});input.click();break;}
      case 'reset-app':if(confirm('This replaces all NORTH data in this browser with a fresh starter workspace, and cannot be undone. Export a backup first if you need your current data.')){state=seedData();save();closeModal();render();toast('Starter workspace restored.');}break;
      case 'open-reminders':openReminders();break;
      case 'sync-now':{
        if(!syncEnabled()){ toast(isLocalHost()?'Sync needs a signed-in deployment. Open your NORTH web address instead.':'Sign in to sync.'); break; }
        clearTimeout(sync.timer);
        runSync().then(()=>{ const d=$('#sync-detail'); if(d) d.textContent=syncSummary(); });
        break;
      }
      case 'auth-mode':auth.mode=target.dataset.mode;auth.error='';auth.notice='';paintAuth();break;
      case 'auth-back':auth.stage='email';auth.error='';auth.notice='';paintAuth();break;
      case 'auth-resend':{
        auth.busy=true;auth.error='';auth.notice='';paintAuth();
        requestCode(auth.email).then(r=>{
          auth.busy=false;
          if(r.ok) auth.notice='A new code is on its way.'; else auth.error=r.message;
          paintAuth();
        });
        break;
      }
      case 'sign-out':signOut();break;
      case 'toggle-nav':{navOpen=!navOpen;const bar=$('.north-floating-bar');bar?.classList.toggle('nav-open',navOpen);target.setAttribute('aria-expanded',String(navOpen));break;}
      case 'export-raw':exportRaw();break;
      case 'recover-home':state.page='home';save();render();break;
      case 'add-inbox':quickCapture();break;
      case 'edit-inbox':{const item=state.inbox.find(x=>x.id===id);if(item)openForm('Captured item',[{name:'title',label:'Title',required:true,value:item.title},{name:'body',label:'Details',type:'textarea',value:item.body}],d=>{Object.assign(item,d);save();render();});break;}
      case 'inbox-filter':inboxFilter=target.dataset.filter||'All';render();break;
      case 'delete-inbox':if(confirm('Delete this captured item?')){state.inbox=state.inbox.filter(x=>x.id!==id);save();render();toast('Inbox item deleted.');}break;
      case 'sort-goals':state.goals.sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));save();render();break;
    }
  });
  document.addEventListener('change',e=>{
    const t=e.target;
    if(t.id==='focus-task-select'){timer.taskId=t.value;toast('Focus task selected.');}
    if(t.id==='board-project-select'){state.selectedProject=t.value||'';save();render();}
    if(t.id==='workspace-project-select'){state.selectedProject=t.value||'';save();render();}
    if(t.id==='import-file'&&t.files?.[0])importData(t.files[0]);
  });
  document.addEventListener('input',e=>{
    const t=e.target;
    if(t.id==='global-search'){
      const q=t.value.trim().toLowerCase(),box=$('#global-search-results');
      if(!box)return;
      if(!q){box.classList.add('hidden');box.innerHTML='';return;}
      const results=[];
      state.tasks.filter(x=>(x.title+' '+(x.description||'')).toLowerCase().includes(q)).slice(0,4).forEach(x=>results.push({icon:'☑',title:x.title,meta:'Task · '+(x.category||'Personal'),action:'search-open-task',id:x.id}));
      state.projects.filter(x=>(x.name+' '+(x.description||'')).toLowerCase().includes(q)).slice(0,3).forEach(x=>results.push({icon:'◈',title:x.name,meta:'Project',action:'search-open-project',id:x.id}));
      state.assignments.filter(x=>(x.title+' '+(subjectById(x.subject)?.name||'')).toLowerCase().includes(q)).slice(0,3).forEach(x=>results.push({icon:'▦',title:x.title,meta:'Academic item',action:'search-open-assignment',id:x.id}));
      state.goals.filter(x=>(x.title+' '+(x.description||'')).toLowerCase().includes(q)).slice(0,3).forEach(x=>results.push({icon:'◎',title:x.title,meta:'Goal',action:'search-open-goal',id:x.id}));
      state.journal.filter(x=>(x.title+' '+x.body).toLowerCase().includes(q)).slice(0,3).forEach(x=>results.push({icon:'▤',title:x.title||'Untitled journal entry',meta:'Journal',action:'search-open-journal',id:x.id}));
      state.knowledge.filter(x=>(x.title+' '+x.body+' '+(x.tags||[]).join(' ')).toLowerCase().includes(q)).slice(0,3).forEach(x=>results.push({icon:'▱',title:x.title,meta:'Knowledge library',action:'search-open-knowledge',id:x.id}));
      box.innerHTML=results.length?results.slice(0,10).map(r=>`<button data-action="${r.action}" data-id="${r.id}"><span>${r.icon}</span><span>${esc(r.title)}<small>${esc(r.meta)}</small></span></button>`).join(''):'<div class="north-search-empty">No matches found.</div>';
      box.classList.remove('hidden');return;
    }
    /* These repaint only the list they control, so the caret and focus stay put
       instead of being rebuilt and restored on every keystroke. */
    if(t.id==='task-search'){taskSearch=t.value;const body=$('#task-list-body');if(body)body.innerHTML=taskListBody();return;}
    if(t.id==='inbox-search'){inboxSearch=t.value;const grid=$('#inbox-grid');if(grid)grid.innerHTML=inboxGrid();return;}
    if(t.id==='board-search'){
      boardSearch=t.value;
      const cols=$('#board-columns');if(cols)cols.innerHTML=boardColumns();
      const count=$('#board-count');if(count)count.textContent=plural(boardTasks().length,'task');
      return;
    }
    if(t.id==='library-search'){
      librarySearch=t.value;
      const grid=$('#library-grid');if(grid)grid.innerHTML=libraryGrid();
      const count=$('#library-count');if(count)count.textContent=plural(filteredKnowledge().length,'item');
      return;
    }
    if(t.id==='workspace-search'){
      workspaceSearch=t.value;
      const list=$('#workspace-project-list');
      if(list)list.innerHTML=workspaceProjectList(projectById(state.selectedProject)||state.projects[0]);
      return;
    }
    if(t.id==='goal-search'){const q=t.value.toLowerCase();$$('.goal-card').forEach(el=>el.classList.toggle('hidden',!el.textContent.toLowerCase().includes(q)));return;}
    if(t.id==='journal-filter'){const q=t.value.toLowerCase();$$('.journal-entry-link').forEach(el=>el.classList.toggle('hidden',!el.textContent.toLowerCase().includes(q)));return;}
    if(t.id==='journal-title'||t.id==='journal-body'){
      const id=t.dataset.journalId,j=state.journal.find(x=>x.id===id);if(!j)return;
      if(t.id==='journal-title')j.title=t.value;else j.body=t.value;j.updated=Date.now();
      const status=$('#journal-save-status');if(status)status.textContent='Saving…';
      clearTimeout(journalSaveTimer);journalSaveTimer=setTimeout(()=>{save();const s=$('#journal-save-status');if(s)s.textContent='Saved locally';},400);
    }
    if(t.id==='review-note'){/* Saved using the explicit button */}
  });
  document.addEventListener('dragstart',e=>{const card=e.target.closest('[data-drag-task]');if(card){e.dataTransfer.setData('text/plain',card.dataset.dragTask);card.classList.add('dragging');}});
  document.addEventListener('dragend',e=>e.target.closest('[data-drag-task]')?.classList.remove('dragging'));
  document.addEventListener('dragover',e=>{if(e.target.closest('[data-drop-status]'))e.preventDefault()});
  document.addEventListener('drop',e=>{const col=e.target.closest('[data-drop-status]');if(!col)return;e.preventDefault();const id=e.dataTransfer.getData('text/plain'),t=taskById(id);if(t){t.status=col.dataset.dropStatus;if(t.status==='done')t.progress=10;save();render();toast('Task moved.');}});

  // Close transient search results after clicking elsewhere.
  document.addEventListener('click',e=>{const box=$('#global-search-results');if(box&&!e.target.closest('.north-search-wrap'))box.classList.add('hidden');});

  /* Ctrl/Cmd + K focuses search, matching the hint shown in the search box itself.
     Quick capture moves to Ctrl/Cmd + Shift + K. Escape closes whatever is open. */
  document.addEventListener('keydown',e=>{
    if(typeof e.key!=='string')return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&key==='k'){
      e.preventDefault();
      if(e.shiftKey){quickCapture();return;}
      const search=$('#global-search');
      if(search){search.focus();search.select();} else quickCapture();
      return;
    }
    if(e.key==='Escape'){
      const box=$('#global-search-results');
      if(box&&!box.classList.contains('hidden')){box.classList.add('hidden');return;}
      closeModal();
    }
  });


  /* ---------------------------------------------------------------------
     Access gate.

     A deployed copy of NORTH asks for an emailed code before it opens. This is
     a lock on the interface, not encryption: records live in this browser's
     localStorage, so the gate decides who may use this deployment and does not
     protect data already on the device. A local address skips it entirely, so
     running NORTH offline from your own machine still works.
     --------------------------------------------------------------------- */
  const SESSION_KEY = 'north_session_token';
  const LOCAL_HOSTS = ['localhost','127.0.0.1','::1','[::1]',''];
  const isLocalHost = () => LOCAL_HOSTS.includes(location.hostname)
    || /\.(localhost|test)$/i.test(location.hostname)
    || location.protocol === 'file:';
  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  let auth = { mode:'login', email:'', stage:'email', busy:false, error:'', notice:'' };

  const readToken = () => { try { return localStorage.getItem(SESSION_KEY) || ''; } catch(e){ return ''; } };
  const writeToken = (t) => { try { t ? localStorage.setItem(SESSION_KEY,t) : localStorage.removeItem(SESSION_KEY); } catch(e){} };

  async function authApi(action, payload){
    const res = await fetch('/api/auth?action=' + action, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload||{})
    });
    let data = {}, parsed = true;
    try { data = await res.json(); } catch(e){ parsed = false; }
    /* A plain static host answers /api/auth with 404 HTML rather than JSON,
       which means the sign-in function was never deployed. */
    if(!parsed && !res.ok) data = { message:'This deployment has no sign-in service. The /api/auth function is missing — see DEPLOY.md.' };
    return { status:res.status, ok: res.ok && data.ok !== false, data };
  }

  function renderAuth(){
    const signup = auth.mode === 'signup';
    const codeStage = auth.stage === 'code';
    const off = auth.busy ? 'disabled' : '';
    const problem = auth.error ? `<p class="north-auth-error" role="alert">${esc(auth.error)}</p>` : '';
    const note = auth.notice ? `<p class="north-auth-notice">${esc(auth.notice)}</p>` : '';
    const body = codeStage ? `
        <h1>Check your email</h1>
        <p class="north-auth-sub">A six-digit code is on its way to <b>${esc(auth.email)}</b>. It is good for about ten minutes.</p>
        <form id="auth-form" novalidate>
          <label class="field-label" for="auth-code">Sign-in code</label>
          <input class="field north-auth-code" id="auth-code" inputmode="numeric" autocomplete="one-time-code"
                 maxlength="6" placeholder="000000" aria-label="Six digit sign-in code" ${off}>
          ${problem}${note}
          <button class="btn btn-primary north-auth-submit" type="submit" ${off}>${auth.busy ? 'Checking…' : 'Open NORTH'}</button>
        </form>
        <div class="north-auth-foot">
          <button class="north-auth-link" type="button" data-action="auth-resend" ${off}>Send another code</button>
          <button class="north-auth-link" type="button" data-action="auth-back">Use a different address</button>
        </div>`
      : `
        <h1>${signup ? 'Set up NORTH' : 'Welcome back'}</h1>
        <p class="north-auth-sub">${signup
          ? 'NORTH is a private workspace for one person. Enter the address this workspace is registered to and we will send a code — there is no password to remember.'
          : 'Enter your email and we will send a one-time code.'}</p>
        <form id="auth-form" novalidate>
          <label class="field-label" for="auth-email">Email address</label>
          <input class="field" id="auth-email" type="email" autocomplete="email"
                 placeholder="you@example.com" value="${esc(auth.email)}" ${off}>
          ${problem}${note}
          <button class="btn btn-primary north-auth-submit" type="submit" ${off}>${auth.busy ? 'Sending…' : 'Email me a code'}</button>
        </form>
        <div class="north-auth-foot">
          <span>${signup ? 'Already set up?' : 'First time here?'}</span>
          <button class="north-auth-link" type="button" data-action="auth-mode" data-mode="${signup ? 'login' : 'signup'}">${signup ? 'Log in' : 'Set it up'}</button>
        </div>`;
    return `${MARK_DEFS}<div class="north-auth">
      <section class="north-auth-card">
        <div class="north-auth-brand"><span class="north-brand-mark">${MARK_SVG}</span>
          <span class="north-brand-text"><strong>NORTH.</strong><small>PERSONAL SYSTEM</small></span></div>
        ${body}
        <p class="north-auth-fine">Sign in with the same address on each device and they all show one workspace. Your records are also kept in this browser, so NORTH keeps working when you are offline.</p>
      </section>
    </div>`;
  }

  function paintAuth(){
    $('#app').innerHTML = renderAuth();
    $('#auth-form')?.addEventListener('submit', onAuthSubmit);
    setTimeout(() => $(auth.stage === 'code' ? '#auth-code' : '#auth-email')?.focus(), 30);
  }

  async function requestCode(email){
    try {
      const r = await authApi('request', { email });
      return r.ok ? { ok:true } : { ok:false, message: r.data.message || 'The code could not be sent.' };
    } catch(err){
      return { ok:false, message:'Could not reach the sign-in service. Check your connection and try again.' };
    }
  }

  async function onAuthSubmit(e){
    e.preventDefault();
    if(auth.busy) return;
    auth.error = ''; auth.notice = '';
    if(auth.stage === 'email'){
      const email = ($('#auth-email')?.value || '').trim();
      if(!EMAIL_RE.test(email)){ auth.error = 'That does not look like an email address.'; paintAuth(); return; }
      auth.email = email; auth.busy = true; paintAuth();
      const r = await requestCode(email);
      auth.busy = false;
      if(r.ok) auth.stage = 'code'; else auth.error = r.message;
      paintAuth();
      return;
    }
    const code = ($('#auth-code')?.value || '').replace(/\D/g,'');
    if(code.length !== 6){ auth.error = 'Enter the six digits from the email.'; paintAuth(); return; }
    auth.busy = true; paintAuth();
    let r;
    try { r = await authApi('verify', { email:auth.email, code }); }
    catch(err){ auth.busy = false; auth.error = 'Could not reach the sign-in service.'; paintAuth(); return; }
    auth.busy = false;
    if(r.ok && r.data.token){
      writeToken(r.data.token);
      clearBase();            // a fresh sign-in has no agreed copy yet
      startWorkspace();
      runSync();
      return;
    }
    auth.error = r.data.message || 'That code is not right.';
    paintAuth();
  }

  async function hasValidSession(){
    const token = readToken();
    if(!token) return false;
    try {
      const r = await authApi('session', { token });
      if(!r.ok) writeToken('');
      return r.ok;
    } catch(e){
      /* Offline with a token already stored: open the workspace rather than
         locking someone out of records that are on this device anyway. */
      return true;
    }
  }

  /* Jump-list shortcuts from the installed app arrive as ?go=<destination>. */
  function applyLaunchIntent(){
    let go='';
    try { go=new URLSearchParams(location.search).get('go')||''; } catch(e){}
    if(!go) return;
    try { history.replaceState(null,'',location.pathname); } catch(e){}
    if(go==='capture'){ setTimeout(quickCapture, 120); return; }
    if(PAGES[go]) state.page=go;
  }
  function startWorkspace(){
    applyLaunchIntent();
    if(startupNotice) setTimeout(() => toast(startupNotice), 400);
    try { if(!localStorage.getItem(STORE_KEY) || startupNotice) persist(); } catch(e){}
    render();
  }

  function signOut(){
    if(!confirm('Sign out of NORTH on this device? Synced records stay in your account, and this browser keeps its own copy.')) return;
    writeToken('');
    clearBase();
    auth = { mode:'login', email:'', stage:'email', busy:false, error:'', notice:'' };
    paintAuth();
  }


  /* ---------------------------------------------------------------------
     Workspace sync.

     One account, one workspace, every signed-in device. The whole workspace
     travels as a single document; the store keeps a version number and refuses
     a write built on a stale one, so two devices cannot overwrite each other.

     When a write is refused the client does a three-way merge between the copy
     it last agreed with the server, its own copy, and the stored one. That is
     what makes an edit made offline on a phone survive an edit made meanwhile
     on a laptop, instead of whichever device synced last simply winning.

     Page and selection state stay on the device — only records travel.
     --------------------------------------------------------------------- */
  const SYNC_BASE_KEY = 'north_sync_base';
  const SYNCED_KEYS = ['projects','tasks','subjects','assignments','exams','habits',
                       'habitChecks','goals','journal','sessions','knowledge','inbox',
                       'bigThree','attentionChecks','reviewNotes','settings'];
  const ID_COLLECTIONS = ['projects','tasks','subjects','assignments','exams','habits',
                          'goals','journal','sessions','knowledge','inbox'];
  /* Logs, never pruned by a merge: losing one is worse than keeping a stale one. */
  const APPEND_ONLY = new Set(['sessions','attentionChecks']);

  /* Key order must not count as a change, or a merge that only reshuffles an
     object's keys reads as an edit and the two devices push at each other. */
  function stable(v){
    if(v===undefined) return 'undefined';
    if(v===null||typeof v!=='object') return JSON.stringify(v);
    if(Array.isArray(v)) return '['+v.map(stable).join(',')+']';
    return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
  }
  const eq = (a,b) => stable(a) === stable(b);
  /* Same records, possibly listed in a different order. */
  function sameContent(a,b){
    const flat=(doc)=>{
      const o={};
      for(const k of SYNCED_KEYS){
        const v=doc?doc[k]:undefined;
        o[k]=(ID_COLLECTIONS.includes(k)&&Array.isArray(v))
          ? [...v].sort((x,y)=>String(x&&x.id).localeCompare(String(y&&y.id)))
          : v;
      }
      return o;
    };
    return stable(flat(a))===stable(flat(b));
  }
  const docOf = (src) => { const d={}; for(const k of SYNCED_KEYS) d[k]=src[k]; return d; };

  function adoptDoc(doc){
    state = migrate({ ...doc,
      page: state.page,
      selectedProject: state.selectedProject,
      selectedGoal: state.selectedGoal,
      selectedJournal: state.selectedJournal });
    persist();
  }

  function mergeCollection(base, local, server, appendOnly){
    const index = (arr) => { const m=new Map(); (arr||[]).forEach(x=>{ if(x&&x.id) m.set(x.id,x); }); return m; };
    const B=index(base), L=index(local), S=index(server);
    const out=[], seen=new Set();
    for(const id of [...(local||[]).map(x=>x&&x.id), ...(server||[]).map(x=>x&&x.id)]){
      if(!id || seen.has(id)) continue;
      seen.add(id);
      const b=B.get(id), l=L.get(id), s=S.get(id);
      let pick=null;
      if(l && s){
        /* Changed on one side only: take that side. Changed on both: keep the
           copy on the device doing the merge, and say so in the interface. */
        pick = eq(l,s) ? l : (eq(b,l) ? s : l);
      } else if(l){
        pick = (b && eq(b,l) && !appendOnly) ? null : l;   // deleted on the server
      } else if(s){
        pick = (b && eq(b,s) && !appendOnly) ? null : s;   // deleted here
      }
      if(pick) out.push(pick);
    }
    return out;
  }

  /* day -> [habit ids]. A tick removed on either side stays removed. */
  function mergeChecks(base, local, server){
    const out={};
    const days=new Set([...Object.keys(local||{}), ...Object.keys(server||{})]);
    for(const day of days){
      const b=new Set((base&&base[day])||[]), l=new Set((local&&local[day])||[]), s=new Set((server&&server[day])||[]);
      const keep=[...new Set([...l,...s])].filter(id => !(b.has(id) && (!l.has(id) || !s.has(id))));
      if(keep.length) out[day]=keep;
    }
    return out;
  }

  function mergeMap(base, local, server){
    const out={};
    const keys=new Set([...Object.keys(base||{}), ...Object.keys(local||{}), ...Object.keys(server||{})]);
    for(const k of keys){
      const b=base?base[k]:undefined, l=local?local[k]:undefined, s=server?server[k]:undefined;
      const win = eq(l,s) ? l : (eq(b,l) ? s : l);
      if(win !== undefined) out[k]=win;
    }
    return out;
  }

  function mergeDoc(base, local, server){
    base = base || {}; local = local || {}; server = server || {};
    const out={};
    for(const k of SYNCED_KEYS){
      if(ID_COLLECTIONS.includes(k)) out[k]=mergeCollection(base[k], local[k], server[k], APPEND_ONLY.has(k));
      else if(k==='habitChecks') out[k]=mergeChecks(base[k], local[k], server[k]);
      else if(k==='reviewNotes'||k==='settings') out[k]=mergeMap(base[k], local[k], server[k]);
      else out[k] = eq(base[k],local[k]) ? server[k] : local[k];   // bigThree
      if(out[k]===undefined) out[k]=local[k]!==undefined?local[k]:server[k];
    }
    return out;
  }

  const readBase = () => { try { return JSON.parse(localStorage.getItem(SYNC_BASE_KEY)) || {version:0,doc:null}; }
                           catch(e){ return {version:0,doc:null}; } };
  const writeBase = (b) => { try { localStorage.setItem(SYNC_BASE_KEY, JSON.stringify(b)); } catch(e){} };
  const clearBase = () => { try { localStorage.removeItem(SYNC_BASE_KEY); } catch(e){} };

  let sync = { status:'off', message:'', at:0, timer:null, running:false, again:false };
  const syncEnabled = () => !isLocalHost() && !!readToken();

  function setSyncStatus(status, message=''){
    sync.status=status; sync.message=message;
    if(status==='synced') sync.at=Date.now();
    paintSyncBadge();
  }

  const SYNC_LABEL = {
    off:'Sync is off on a local address', idle:'Waiting to sync', syncing:'Syncing…',
    synced:'Everything is synced', offline:'Offline — changes are saved on this device',
    error:'Sync problem'
  };
  const SYNC_GLYPH = { off:'◌', idle:'◌', syncing:'◍', synced:'◉', offline:'◌', error:'⚠' };

  function paintSyncBadge(){
    const el=$('#sync-badge');
    if(!el) return;
    el.dataset.state=sync.status;
    el.textContent=SYNC_GLYPH[sync.status]||'◌';
    el.title=(sync.message||SYNC_LABEL[sync.status]||'')+' · click to sync now';
    el.setAttribute('aria-label', sync.message||SYNC_LABEL[sync.status]||'Sync');
  }

  async function syncApi(method, body){
    const res = await fetch('/api/sync', {
      method,
      headers: { 'Content-Type':'application/json', Authorization:'Bearer '+readToken() },
      body: method==='GET' ? undefined : JSON.stringify(body||{})
    });
    let data={};
    try { data=await res.json(); } catch(e){}
    return { status:res.status, data };
  }

  async function runSync(){
    if(!syncEnabled()) { setSyncStatus('off'); return; }
    if(sync.running){ sync.again=true; return; }
    sync.running=true;
    setSyncStatus('syncing');
    try {
      for(let attempt=0; attempt<4; attempt++){
        const g=await syncApi('GET');
        if(g.status===401){ writeToken(''); clearBase(); setSyncStatus('error','Sign in again.'); paintAuth(); return; }
        if(g.status!==200){ setSyncStatus('error', g.data.message||'Sync is unavailable.'); return; }

        const server=g.data, base=readBase(), localDoc=docOf(state);
        /* A device still showing the untouched starter workspace takes the account
           as-is. Merging would fold a second set of sample records into real data. */
        const takeServerWholesale = server.version>0 && state.pristine && !base.doc;
        const merged = takeServerWholesale ? server.doc
                     : server.version===0 ? localDoc
                     : mergeDoc(base.doc, localDoc, server.doc);
        const changedHere = !eq(merged, localDoc);
        if(changedHere){ adoptDoc(merged); render(); }

        if(server.version>0 && sameContent(merged, server.doc)){
          /* Nothing to send. Take the stored copy verbatim so both devices
             settle on one ordering instead of pushing reshuffles at each other. */
          if(!eq(docOf(state), server.doc)){ adoptDoc(server.doc); render(); }
          writeBase({version:server.version, doc:server.doc});
          setSyncStatus('synced');
          if(changedHere) toast('Updated from your other device.');
          return;
        }
        const put=await syncApi('POST', { baseVersion:server.version, doc:merged });
        if(put.status===200){
          writeBase({version:put.data.version, doc:merged});
          setSyncStatus('synced');
          if(changedHere) toast('Merged changes from your other device.');
          return;
        }
        if(put.status===202) continue;      // another device wrote first; merge again
        setSyncStatus('error', put.data.message||'Sync failed.');
        return;
      }
      setSyncStatus('error','Could not settle sync. Try again.');
    } catch(err){
      setSyncStatus('offline');
    } finally {
      sync.running=false;
      if(sync.again){ sync.again=false; setTimeout(runSync, 400); }
    }
  }

  function syncSummary(){
    if(isLocalHost()) return 'Off — this is a local address. Open your NORTH web address on each device to sync.';
    if(!readToken()) return 'Signed out.';
    if(sync.status==='synced'){
      const mins=Math.round((Date.now()-sync.at)/60000);
      return mins<1 ? 'Up to date, just now.' : `Up to date, ${plural(mins,'minute')} ago.`;
    }
    if(sync.status==='syncing') return 'Syncing…';
    if(sync.status==='offline') return 'Offline. Changes are saved here and will sync when you reconnect.';
    if(sync.status==='error') return sync.message||'Sync problem.';
    return 'Waiting to sync.';
  }
  function scheduleSync(delay=1600){
    if(!syncEnabled()) return;
    if(sync.status==='synced' && eq(docOf(state), readBase().doc)) return;   // nothing new
    if(sync.status!=='syncing') setSyncStatus('idle');
    clearTimeout(sync.timer);
    sync.timer=setTimeout(runSync, delay);
  }

  async function boot(){
    if(isLocalHost() || await hasValidSession()){
      startWorkspace();
      if(syncEnabled()){
        runSync();
        /* Pick up anything the other device wrote while this tab was in the background. */
        document.addEventListener('visibilitychange', () => { if(!document.hidden) scheduleSync(300); });
        window.addEventListener('online', () => scheduleSync(300));
      } else setSyncStatus('off');
      return;
    }
    auth.mode = readToken() ? 'login' : 'signup';
    paintAuth();
  }

  boot();
})();
