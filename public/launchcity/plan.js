/* Week-one planning, the handoff at noon, and a replayable work sample. */
(() => {
  'use strict';
  const sections = ['Diagnosis', 'Priorities', 'Measures', 'Review'];
  const projects = {
    pay: ['Repair mobile checkout', 5, 'Correct the mobile form and retest older devices.'],
    count: ['Repair event tracking', 3, 'Reconcile order IDs and recover missing events.'],
    learn: ['Interview buyers', 1, 'Watch a failed attempt and verify what happened.'],
    pilot: ['Pilot a guest list', 2, 'Prepare a manual list with Mirage’s door team.'],
    care: ['Recover affected orders', 2, 'Find affected buyers and verify receipt of tickets.'],
    triage: ['Triage the backlog', 2, 'Review and fix two urgent backlog bugs. In slot three, only one can be closed.']
  };
  const diagnosis = {
    pay: 'Mobile checkout is losing paid orders.',
    count: 'The app is missing purchases that went through.',
    open: 'The numbers disagree. We need to verify what changed.',
    pilot: 'The biggest risk is losing Mirage over its entry lines.'
  };
  const measures = {
    pay: ['Paid orders per mobile checkout start', 'Longer-term aim · 75% or better in a comparable week. Track progress after this release.'],
    count: ['Successful orders missing a purchase event', 'Bring unmatched orders to zero in daily reconciliation.'],
    pilot: ['Guest wait time at Mirage', 'Cut median wait by 20% versus a similar Friday.'],
    care: ['Customers still missing their tickets', 'Resolve at least 95% of confirmed cases within one day.'],
    triage: ['Urgent issues with a verified fix', 'Close both urgent issues after retesting.'],
    volume: ['Number of checkout attempts', 'Get 30% more starts by next week.']
  };
  const stops = {
    pay: 'Pause rollout if duplicate charges appear.',
    count: 'Flag the report if the ledger and event counts diverge.',
    pilot: 'Return to the old list if valid guests are turned away.',
    care: 'Escalate unresolved ticket cases after one hour.',
    none: 'Continue unless Marcus asks us to stop.'
  };
  const roles = {sofia:'Sofia · Product', daniel:'Daniel · Engineering', marcus:'Marcus · CEO', me:'Me · Product manager'};
  const slots = {daily:'Daily, starting Tuesday', fri:'Friday afternoon', next:'The Monday after launch', quarter:'End of quarter'};
  const ownerNames={me:'Me · PM',daniel:'Daniel · Engineering',camila:'Camila · Support',vanessa:'Vanessa · Sales',sofia:'Sofia · Product',val:'Val · Venue',marcus:'Marcus · CEO'};
  const effects={pay:'Repair checkout',count:'Fix tracking',rollback:'Restore the last working form',audit:'Reconcile payments by hand',pilot:'Test the door workflow',care:'Help affected buyers',learn:'Test a hypothesis',triage:'Triage bugs',other:'Explore a new approach'};
  const teams={pay:'daniel',count:'daniel',pilot:'vanessa',learn:'me',care:'camila',triage:'daniel'};
  const floor={pay:5,count:3,rollback:2,audit:1,pilot:2,learn:1,care:2,triage:2,other:1};
  const targetLabels={pay:'Paid orders',count:'Event accuracy',pilot:'Venue experience',care:'Buyer recovery',open:'Discovery',other:'Other'};
  const stepFields = ['fee','contribution','rationale','statement','target','limit'];
  const selectFields = ['metric','stop','date','owner'];
  const ic = (n,z=18) => G.icon(n,z);
  const esc = v => G.esc(String(v ?? ''));
  const getJob = (p,k) => p.custom?.[k] || {title:projects[k][0],days:projects[k][1],owner:teams[k],details:projects[k][2],tradeoff:'',effect:k};
  const load = p => p.order.reduce((t,k)=>t+getJob(p,k).days,0);
  const has = (s,...list) => list.some(k=>!!s.ev[k]);
  const at = (s,k) => s.plan.order.includes(k);
  const jobs = p => p.order.map(k=>getJob(p,k));
  const feasible = j => !j.unclear && j.days>=floor[j.effect] && (!['pay','count','rollback'].includes(j.effect)||j.owner==='daniel');
  const works = (p,e) => jobs(p).some(j=>j.effect===e&&feasible(j));
  const deferred = p => Object.keys(projects).filter(k=>!jobs(p).some(j=>j.effect===k)).map(k=>projects[k][0]);
  const lead = p => p.focus==='mine'?p.statement.trim():diagnosis[p.focus]||'Undecided';
  const outcomeLabel = p => p.metric==='mine'?p.target.trim():measures[p.metric]?.join('. ')||'Open';
  const stopLabel = p => p.stop==='mine'?p.limit.trim():stops[p.stop]||'Open';
  const clip = (t,n=160) => String(t||'').trim().slice(0,n);
  const mode = () => typeof AI!=='undefined'?AI.label():'Guided mode';
  const modeTag = () => `<span class="pl-engine">${ic('bolt',15)} ${esc(mode())}</span>`;
  const customText = (p,key,label,hint,max=480,rows=3,attrs='') => `<label class="pl-field">${esc(label)}<textarea data-pl="${key}" rows="${rows}" maxlength="${max}" placeholder="${esc(hint)}" ${attrs}>${esc(p[key])}</textarea></label>`;
  const problem = j => j.unclear?'The approach does not explain the selected work. Edit the scope or change its interpretation. The team can only investigate it for now.':j.days<floor[j.effect]?`Daniel estimates ${floor[j.effect]} days for this scope. The team can only prepare a prototype.`:!feasible(j)?'Daniel must own a technical change. The team will document it but cannot release it.':'';
  const observed = j => problem(j)||({pay:'Older devices received the form patch.',count:'Daniel deployed the event patch.',rollback:'Daniel restored the previous checkout.',audit:'Finance reconciled orders independently. Event collection is unchanged.',pilot:'The door team prepared a guest list test.',care:'Support contacted buyers about their receipt and ticket.',learn:'The team watched buyers repeat checkout on an older phone.',triage:'Daniel triaged both urgent cases. Timing determined how many fixes reached the release.',other:'The team tested the idea on a small scale. Its effect on payments is still unknown.'})[j.effect];
  const interview = (s,k) => {
    const b=G.bond?.(k);
    return b?{trust:b.label,memory:b.history?.slice(-2).map(i=>clip(i.detail,120))}:undefined;
  };
  const rel = (k,n,t) => G.relate?.(k,n,t);
  const run = (s,opt,callback) => {
    if(typeof AI!=='undefined')return AI.run(s,opt,callback);
    callback(null);
  };
  const action = (a,id,label,cls='btn ghost',attrs='') =>
    `<button type="button" class="${cls}" data-a="plan-${a}" data-id="${esc(id)}" ${attrs}>${label}</button>`;
  let current, resetScroll=false;
  const top = () => {
    if(resetScroll) return;
    resetScroll=true;
    requestAnimationFrame(()=>{
      resetScroll=false;
      const el=document.querySelector('.oc-scene, .fx-end, .pl-root');
      if(!el)return;
      for(let node=el.parentElement;node&&node!==document.body;node=node.parentElement) {
        if(node.scrollHeight>node.clientHeight) node.scrollTop=0;
      }
      el.querySelector('h1')?.focus({preventScroll:true});
    });
  };
  const init = s => {
    if(!s.plan?.order) s.plan={step:0,focus:'',sources:[],order:[],metric:'',stop:'',date:'',owner:'',fee:'',contribution:'',rationale:'',handoff:'',reply:''};
    const p=s.plan;
    p.custom??={};p.words??={};p.responses??={};p.typing??={};
    p.statement??='';p.target??='';p.limit??='';
    return p;
  };
  const distinct = value => new Set(value.toLowerCase().match(/[\p{L}\p{N}]+/gu)).size;
  const status = s => {
    const p=init(s);
    return [!!p.focus&&(p.focus!=='mine'||distinct(p.statement)>=3), p.order.length===3&&load(p)<=10&&!p.draft, selectFields.every(k=>!!p[k])&&(p.metric!=='mine'||distinct(p.target)>=3)&&(p.stop!=='mine'||distinct(p.limit)>=3), false];
  };
  const issue = s => {
    const ready=status(s);
    if(!ready[0])return [0,'Describe the problem in at least three words.'];
    if(s.plan.draft)return [1,'Add your unfinished proposal to the plan or cancel the edit.'];
    if(!ready[1])return [1,'Pick three priorities that fit into ten team-days.'];
    if(s.plan.metric==='mine'&&distinct(s.plan.target)<3)return [2,'Name the outcome and a specific target in at least three words.'];
    if(s.plan.stop==='mine'&&distinct(s.plan.limit)<3)return [2,'Describe a trigger and action in at least three words.'];
    if(!ready[2])return [2,'Set a measure, a limit, a review time and a release owner.'];
    return null;
  };
  function draftHeader(s){
    const done=status(s);
    return `<div class="pl-head"><div><div class="eyebrow">Afterglow &nbsp;/&nbsp; Noon meeting</div><h1 tabindex="-1">${s.company?.week>1?'Week '+Number(s.company.week)+' brief':'Week-one brief'}</h1></div>
      <div class="row wrap"><div class="pl-tag">${ic('clock',16)} ${s.min>=720?'Meeting ready':'Due at noon'}</div>
      ${s.phase==='play'?`<button type="button" class="pl-inline" data-a="nav" data-id="sense">Product sense lab</button><button type="button" class="pl-inline" data-a="work-ai" data-id="challenge">${ic('bolt',16)} Challenge with AI</button>`:''}</div></div>
      <nav class="pl-steps" aria-label="Brief sections">${sections.map((t,i)=>action('step',i,`<span>${done[i]?ic('check',15):i+1}</span>${t}`,'pl-tab',i===s.plan.step?'aria-current="step"':'')).join('')}</nav>`;
  }
  function choice(a,id,heading,detail,checked) {
    return action(a,id,`<span class="pl-radio">${checked?ic('check',14):''}</span><span><strong>${heading}</strong>${detail?`<small>${detail}</small>`:''}</span>`,'pl-choice',`aria-pressed="${checked}"`);
  }
  function sources(s){
    const p=s.plan;
    const entries=Object.entries(s.ev).reverse();
    return `<div class="pl-board"><div class="spread"><h3>Attach evidence</h3><span class="pl-mono" aria-live="polite">${p.sources.length} / 3</span></div>
      ${entries.length ? `<p class="pl-sub">Choose the strongest sources for your claim.</p><div class="pl-sources">${entries.map(([k,e])=>{
        const on=p.sources.includes(k);
        return `<div class="pl-source ${on?'pl-on':''}">
          ${action('source',k,`<span class="pl-mark">${ic(on?'check':'plus',14)}</span><span><small>${esc(e.source)}</small><strong>${esc(e.title)}</strong></span>`,'pl-sourcebtn',`aria-pressed="${on}"`)}
          <details><summary>Read finding</summary><p>${esc(e.body)}</p></details></div>`;
      }).join('')}</div>` : `<p class="pl-sub">No evidence collected yet. You can return to the brief at any time. Every finding you unlock appears here.</p>`}
      <div class="row wrap">${action('tools','desk',ic('chart')+' Workspace','pl-inline')}${action('tools','chat',ic('chat')+' Messages','pl-inline')}</div></div>`;
  }
  function focus(s){
    const p=s.plan;
    return `<div class="pl-cols"><section><h2>What’s your read?</h2>
    <p class="pl-sub">State what you think is happening, who it affects and where you’re uncertain.</p>
    ${customText(p,'statement','Your working diagnosis','I think… The strongest signal is… I still need to check…',460,4)}
    ${p.statement.trim()&&p.focus!=='mine'?action('focus','mine','Use my diagnosis','pl-inline'):''}
    <p id="pl-diagnosis-note" class="pl-fine">${p.focus==='mine'?'Your wording is in the brief.':'Name the user and the signal behind your claim.'}</p>
    ${s.independent?"":`<details class="pl-fold" ${p.focus&&p.focus!=='mine'?'open':''}><summary>Or choose a diagnosis</summary><div class="pl-options">${Object.entries(diagnosis).map(([k,v])=>choice('focus',k,v,'',p.focus===k)).join('')}</div></details>`}
    </section>${sources(s)}</div>`;
  }
  const boardIssues = s => (s.issues||s.desk?.issues||[]).filter(i=>i&&i.title);
  const newJob = (src={}) => ({title:clip(src.title,90),details:clip(src.criteria||src.details,460),tradeoff:clip(src.tradeoff,260),owner:Object.hasOwn(ownerNames,src.owner)?src.owner:'',days:String(src.days||''),effect:src.effect||'',issue:src.issue||src.id||''});
  function jobForm(s){
    const p=s.plan,j=p.draft,open=10-load(p)+(j.edit?p.custom[j.edit].days:0);
    return `<div class="pl-builder">
      <div class="spread wrap"><h3>${j.edit?'Edit proposal':j.issue?'From '+esc(j.issue):'Make your own proposal'}</h3>${modeTag()}</div>
      <label class="pl-field">Project title<input data-job="title" maxlength="90" value="${esc(j.title)}" placeholder="What will your team do?"></label>
      <label class="pl-field">What changes, and how will you test it?<textarea data-job="details" rows="3" maxlength="460" placeholder="Scope the first change and name the evidence you’ll use.">${esc(j.details)}</textarea></label>
      <div class="pl-cash pl-assign">${select(j,'owner','Project lead',ownerNames,'data-job')}<label class="pl-field">Team-days<input type="number" min="1" max="10" step="1" inputmode="numeric" data-job="days" placeholder="1–${open}" value="${esc(j.days)}"></label></div>
      <label class="pl-field">Trade-off<textarea data-job="tradeoff" rows="2" maxlength="260" placeholder="What slips or gets riskier if you do this?">${esc(j.tradeoff)}</textarea></label>
      ${select(j,'effect','Which work will the team do?',effects,'data-job','Interpret my proposal')}
      <p id="pl-scope-note" role="status" class="pl-fine">${esc(scopeNote(j))}</p>
      <p class="pl-fine">Leave on automatic for a first read. You can edit the interpretation before presenting. ${open} days available.</p>
      <div class="row wrap">${action('savejob','',ic('check')+(j.edit?'Update priority':'Add to plan'),'btn')}${action('canceljob','','Cancel')}</div>
    </div>`;
  }
  function priorities(s){
    const p=s.plan,days=load(p),issues=boardIssues(s);
    return `<div class="pl-cols"><section><h2>Set three priorities</h2><p class="pl-sub">Split ten team-days across your own projects, existing work or both.</p>
      ${p.draft?jobForm(s):`<div class="pl-links">${action('newjob','',ic('plus')+' Propose my own work','btn')}
       ${issues.length?`<details class="pl-import"><summary>Import from issue board · ${issues.length}</summary>${issues.map((v,i)=>action('import',i,`<span><strong>${esc(v.id)} · ${esc(v.title)}</strong><small>${esc(v.stage)} · ${esc(v.days)} days</small></span>`,'pl-answer')).join('')}</details>`:''}</div>`}
      <h3 class="pl-bank">Team suggestions</h3>
      <div class="pl-options">${Object.entries(projects).map(([k,[title,d,desc]])=>{
        const on=at(s,k);
        return action('item',k,`<span class="pl-mark">${on?p.order.indexOf(k)+1:ic('plus',15)}</span><span><strong>${title}</strong><small>${desc}</small></span><b>${d}d</b>`,'pl-choice pl-work',`aria-pressed="${on}" ${p.draft?'disabled':''}`);
      }).join('')}</div>
      <p class="pl-sub pl-fine">The full VIP feature needs 15 days. A pilot tests the workflow without shipping the feature.</p></section>
      <section class="pl-board" id="pl-queue"><div class="spread"><h3>Your sequence</h3><span class="pl-mono">${days} / 10 days</span></div>
      <div class="pl-cap" role="meter" aria-label="Team-days allocated" aria-valuenow="${days}" aria-valuemin="0" aria-valuemax="10">${Array.from({length:10},(_,i)=>`<span class="${i<days?'pl-filled':''}"></span>`).join('')}</div>
      <div class="pl-options">${[0,1,2].map(i=>{
        const k=p.order[i];
        if(!k)return `<div class="pl-order pl-empty"><span>${i+1}</span>Open priority</div>`;
        const j=getJob(p,k),title=esc(j.title),disabled=p.draft?' disabled':'';
        return `<div class="pl-order"><div class="pl-item"><span>${i+1}</span><strong>${title} · ${j.days}d</strong>${i?action('promote',k,'Move up','pl-inline',`aria-label="Move ${title} up"${disabled}`):''}${action('item',k,ic('close',16),'pl-x',`aria-label="Remove ${title}"${disabled}`)}</div>
        ${p.custom[k]?`<div class="pl-note"><span>${esc(j.method)} · ${esc(effects[j.effect])}</span>
          <p>${esc(j.feedback)}</p>${problem(j)?`<p class="pl-warning">${esc(problem(j))}</p>`:''}
          ${action('editjob',k,ic('plan',15)+' Edit proposal','pl-inline',disabled)}
          </div>`:''}</div>`;
      }).join('')}</div>
      <p class="pl-sub">${p.order.length?`Start with <strong>${esc(getJob(p,p.order[0]).title)}</strong>. ${10-days} team-day${days===9?'':'s'} remain.`:'Select work in order. You can move any item up or remove it.'}</p>
      ${p.order.length===3?`<h3>Deferred this week</h3><p class="pl-sub">${[...deferred(p),'Full VIP'].join(' · ')}</p>`:''}
      </section></div>`;
  }
  function select(p,k,title,options,field='data-pl',empty='Choose…'){
    return `<label class="pl-field">${esc(title)}<span class="pl-select"><select ${field}="${k}"><option value="">${empty}</option>${Object.entries(options).map(([id,v])=>`<option value="${id}" ${p[k]===id?'selected':''}>${esc(v)}</option>`).join('')}</select>${ic('chevron',15)}</span></label>`;
  }
  const dollars = (p,k,label) => `<label class="pl-field">${label}<span class="pl-money"><span>$</span><input data-pl="${k}" value="${esc(p[k])}" inputmode="decimal" maxlength="8" autocomplete="off" placeholder="0.00"></span></label>`;
  function measuresView(s){
    const p=s.plan;
    return `<div class="pl-cols"><section><h2>What would success look like?</h2><p class="pl-sub">Define what you will measure, your target and the time window.</p>
    ${customText(p,'target','Your own outcome','Increase… from… to… within…',300,2)}
    ${p.target.trim()&&p.metric!=='mine'?action('metric','mine','Use my measure','pl-inline'):''}
    <p id="pl-target-note" class="pl-fine">${p.metric==='mine'?esc(targetNote(p.target)):'Include a number and a time window.'}</p>
    ${s.independent?"":`<details class="pl-fold" ${p.metric&&p.metric!=='mine'?'open':''}><summary>Or choose a measure</summary>
    <div class="pl-options">${Object.entries(measures).map(([k,[title,desc]])=>choice('metric',k,title,desc,p.metric===k)).join('')}</div></details>`}</section>
    <section class="pl-board"><h3>Release agreement</h3>
      ${select(p,'stop','When should the team intervene?',{mine:'Write my own trigger',...stops})}
      ${p.stop==='mine'?customText(p,'limit','Trigger and response','If… then…',280,2):''}
      ${select(p,'date','When will you review results?',slots)}
      ${select(p,'owner','Who owns technical rollback?',roles)}
      <div class="pl-econ"><h3>Follow the money</h3><p class="pl-sub">One buyer pays $44 for a ticket they keep. What portion counts toward Marcus’s revenue target? How much is left after variable costs?</p>
      <div class="pl-cash">${dollars(p,'fee','Revenue')}${dollars(p,'contribution','Contribution')}</div>
      <div class="pl-links">${action('tools','docs',ic('book',16)+' Company docs','pl-inline')}${action('tools','test',ic('ticket',16)+' Test a ticket','pl-inline')}</div>
      <p class="pl-fine">Leave an amount blank if unverified. Sofia will flag the gap.</p></div></section></div>`;
  }
  function preview(s,editing=false){
    const p=s.plan;
    const info=(label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;
    return `<div class="pl-cols"><section><div class="eyebrow">Working diagnosis</div><h2 class="pl-claim">${esc(lead(p))}</h2>
      <div class="pl-facts">${info('Evidence',p.sources.map(k=>esc(s.ev[k].title)).join(' · ')||'No sources attached')}${info('Proposed order',jobs(p).map((j,i)=>`<span class="pl-priority">${i+1}. ${esc(j.title)} · ${j.days}d<small>${esc(ownerNames[j.owner])} · ${esc(effects[j.effect])}</small>${j.tradeoff?`<small>${esc(j.details)}</small><small>Trade-off · ${esc(j.tradeoff)}</small>`:''}${problem(j)?`<small class="pl-warning">${esc(problem(j))}</small>`:''}</span>`).join('')||'Open')}${info('Held back',['Full VIP',...deferred(p)].join(' · '))}</div></section>
      <section class="pl-board"><h3>Release & review</h3><div class="pl-facts">${info('Outcome',esc(outcomeLabel(p)))}${info('Intervention',esc(stopLabel(p)))}${info('Review',slots[p.date]||'Open')}${info('Technical rollback',roles[p.owner]||'Open')}${info('Per $44 order',`Revenue ${money(p.fee)} · Contribution ${money(p.contribution)}`)}</div></section></div>
      ${editing?`${customText(p,'rationale','Your reasoning for Sofia (optional)','What did you defer, why, and what could change your mind?',700,3)}<p class="pl-fine">Your reasoning goes into the review and downloaded brief. The score reflects evidence and actions.</p>`:p.rationale?`<p class="pl-quote">${esc(p.rationale)}</p>`:''}`;
  }
  const money=v=>v?'$'+esc(v):'unverified';
  function footer(s){
    const p=s.plan, q=issue(s);
    const labels=['Plan priorities','Set measures','Review brief'];
    let out='';
    if(p.step===3){
      out=q?`<div class="pl-notice">${ic('info')} ${q[1]}</div>`:`<div class="pl-notice">${ic('lock')} <span>Presenting locks this brief and ends morning research${s.min<720?` at ${G.time(s.min)}. You’ll jump to noon`:''}. Sofia will ask two follow-up questions.</span></div>`;
    }
    return `${out}<div class="pl-footer">${p.step?action('step',p.step-1,'Back'):action('tools','hub','Back to HQ')}
      ${p.step===3?(q?action('step',q[0],'Edit '+sections[q[0]].toLowerCase(),'btn'):action('submit','',ic('send')+' Present to Sofia','btn')):action('next','',labels[p.step],'btn')}</div>`;
  }
  // The same Monday snapshot can hide different underlying incidents. Don't infer a cause from a dashboard alone.
  const handoffs = s => {
    const pilot=works(s.plan,'pilot');
    return {
      clarify:[pilot?'I’ll ask Sofia to approve a Friday list test. Vanessa, confirm with Val that the full feature has no date.':'No VIP date is approved. Vanessa, tell Val what’s on hold and confirm a discovery call with her today.',pilot?'Vanessa and Daniel both confirm a manual test, conditional on approval. Val will send a sample guest list.':'Vanessa corrects the estimate and books a call. Val wants a concrete update after it.'],
      commit:['Keep the two-week estimate in place. Let’s ask Daniel to move some work after the customer review.','Vanessa forwards the date. Daniel has no approved delivery slot. Val is now planning around a feature you can’t guarantee.'],
      vague:['Say we’re still exploring it. We can finalize scope during next week’s planning.','Sales leaves the original estimate in the account file. Daniel has no release date. They walk away with different expectations.']
    };
  };
  const pitches = {
    loss:'Report a $1,200 drop in weekly platform fees before refunds. Verify recovery against settled orders.',
    gap:'Report a measurement gap. Current payments show no fee decline. Reconcile missing events separately.',
    ask:'Hold the forecast. Match payment and ticket IDs first, then give Marcus a revised figure today.',
    gross:'Report $13,200 of lost revenue and ask Marcus to make it up through higher prices.'
  };
  const checked = s => has(s,'ledger','tech');
  const expectedPitch = s => has(s,'ledger')?(s.variant?'gap':'loss'):'ask';
  const pitchReply = s => {
    const q=s.plan.reply, ledger=has(s,'ledger');
    if(q==='unknown'&&s.plan.oncall?.forecast?.source==='events')return 'An app event counts a screen. I need a paid order check before I can use this fee forecast.';
    if(q==='unknown')return 'I still need a fee figure or a clear reason to hold the forecast. Give me a check we can run today.';
    if(q==='gross')return 'That uses the entire $44 as company revenue. The venue keeps $40. We can’t send that forecast.';
    if(q==='ask')return ledger?'We already reconciled the payments. Give Marcus the verified number, then explain what is still uncertain.':'Good. Put a time on that check. We can hold a forecast while still helping affected customers.';
    if(!ledger) return 'You may have a working explanation, but you didn’t check the ledger. What will Marcus rely on when he repeats your number?';
    if(q!==expectedPitch(s))return 'That conflicts with the payment records. Check unique settled orders before updating a revenue forecast.';
    return s.variant?'Exactly. We still have a customer problem even when the money arrived. Let’s verify the tickets got through.':'That ties the fee loss to settled orders. Keep the weekly number separate from our quarterly target.';
  };
  function projection(s){
    const p=init(s);
    return {diagnosis:lead(p),sources:p.sources.map(k=>s.ev[k].title),order:jobs(p).map(j=>({title:j.title,days:j.days,owner:ownerNames[j.owner],tradeoff:j.tradeoff,effect:effects[j.effect],details:j.details})),
      metric:outcomeLabel(p),stop:stopLabel(p),date:slots[p.date],owner:roles[p.owner],rationale:p.rationale,
      defense:{handoff:said(s,'handoff'),reply:said(s,'reply'),friday:said(s,'friday')}};
  }
  // Player-selected content only. Never include inferred categories, teammate feedback,
  // uncited evidence, source bodies, hidden case details or the grading rubric.
  function assistant(s){
    const p=s.plan;
    if(!p?.order)return null;
    const lines=[];
    function add(label,value){
      const text=String(value??'').trim();
      if(text)lines.push(label+' · '+text);
    }
    function project(label,j){
      if(!j)return;
      const parts=[j.title,j.days&&j.days+'d',ownerNames[j.owner],j.details,j.tradeoff&&'Trade-off — '+j.tradeoff];
      add(label,parts.filter(Boolean).join(' · '));
    }
    add('Diagnosis',p.focus&&p.focus!=='mine'?diagnosis[p.focus]:p.statement);
    add('Cited sources',(p.sources||[]).map(k=>s.ev?.[k]?.title).filter(Boolean).join(' / '));
    p.order.forEach((k,i)=>project('Priority '+(i+1),getJob(p,k)));
    project('Unfinished proposal',p.draft);
    add('Outcome',p.metric&&p.metric!=='mine'?measures[p.metric]?.join('. '):p.target);
    add('Intervention',p.stop&&p.stop!=='mine'?stops[p.stop]:p.limit);
    add('Review',slots[p.date]);
    add('Rollback owner',roles[p.owner]);
    add('Revenue per order in dollars',p.fee);
    add('Contribution per order in dollars',p.contribution);
    add('Reasoning',p.rationale);
    for(const [key,label] of [['handoff','Sales response'],['reply','Revenue update'],['friday','Friday decision']]){
      if(p[key])add(label,said(s,key));
      else add('Draft '+label.toLowerCase(),p.typing?.[key]);
    }
    return lines.length?{title:s.company?.week>1?'Week '+s.company.week+' brief':'Week-one brief',body:lines.join('\n')}:null;
  }
  function paste(s,target,text){
    if(s.phase!=='play'||!['diagnosis','rationale'].includes(target)||typeof text!=='string')return false;
    const value=text.trim(),diagnosing=target==='diagnosis';
    const field=diagnosing?'statement':'rationale';
    if(!value||value.length>(diagnosing?460:700)||s.plan?.[field]?.trim())return false;
    if(diagnosing&&s.plan?.focus&&s.plan.focus!=='mine')return false;
    const p=init(s);
    p[field]=value;
    if(diagnosing)p.focus='mine';
    p.step=diagnosing?0:3;
    p.panel='evidence';
    if(!diagnosing)p.showReason=true;
    s.page='plan';
    return true;
  }
  function guess(t){
    const x=t.toLowerCase();
    if(/guest|vip|door|queue|mirage|line at|guestlist|entry|wait time/.test(x))return 'pilot';
    if(/roll ?back|revert|restore .*form|previous version|old(er)? (form|version)|disable .*form/.test(x))return 'rollback';
    if(/manual|hand[- ]check|one.off|cross.check|spreadsheet/.test(x)&&/audit|ledger|reconcil|order|event|payment|settled/.test(x))return 'audit';
    if(/interview|ask (a |the )?(buyer|customer)|observation|usability|user (test|research)|survey|listen|watch .*buy/.test(x))return 'learn';
    if(/track|miss.{0,15}event|analytics|event|instrument|report|discrepancy|logging|miscount|dashboard|telemetry|reconcil|under.?count|not captured/.test(x))return 'count';
    if(/support|refund|email|receipt|delivery|outreach|help.?desk|missing ticket|ticket (access|receipt)|confirmation/.test(x))return 'care';
    if(/checkout|conversion|paid orders?|payment|form|older (device|phone)|double.charg|pay button|transaction|duplicate|purchase|ios|android|cart|abandon|charge/.test(x))return 'pay';
    if(/bug|backlog|severit|triage|ticket/.test(x))return 'triage';
    return 'other';
  }
  const theme = str => ({learn:'open',triage:'other',audit:'count',rollback:'pay'})[guess(str)]||guess(str);
  const tips={
    pay:'Test on the affected devices before widening the rollout. Who can stop a bad release?',
    count:'Verify the new event against a settled order. A better chart alone won’t help a buyer.',
    rollback:'Check that the previous version still accepts valid orders. Reverting buys time for a safer repair.',
    audit:'Compare unique order IDs. Keep the manual check separate from an actual tracking repair.',
    pilot:'Val can test a small group. How will you handle a ticket missing from the list?',
    learn:'Recruit someone who failed and someone who succeeded. Compare what they saw.',
    triage:'Put severity and user impact beside each bug before setting the order.',
    care:'Check that buyers actually received tickets before closing their requests.',
    other:'Make the first test reversible. Tell me what result would justify more time next week.'
  };
  function echoes(value,prompt){
    const tokens=t=>t.toLowerCase().match(/[a-z0-9]+/g)||[];
    const words=tokens(value),source=tokens(prompt).join(' ');
    return words.some((_,i)=>i+6<=words.length&&source.includes(words.slice(i,i+6).join(' ')));
  }
  // Scope is a positive action in the approach. A heading, tool or acceptance
  // check on a different subsystem cannot substitute for work on that system.
  const clauses=x=>normalize(x).split(/[.!?;,\n]|\b(?:but|yet|however|then|and|instead of|rather than|before|after)\b/).map(v=>v.trim()).filter(Boolean);
  const denied=x=>/\b(?:do not|don't|doesn't|does not|won't|will not|never|cannot|can't|must not|mustn't|shouldn't|should not|without|avoid|skip|ignore|refuse to|not to|no need to|not going to|not|defer|postpone|delay|cancel)\b/.test(x);
  function readTask(j){
    const raw=normalize(j.details),parts=clauses(raw.replace(/\b(?:rather than|instead of)\b[^.;!?]*/g,''));
    const sabotage=/\b(?:break|sabotage|ruin|destroy|worsen|reduce paid orders|decrease paid orders|disable (?:all |the )?(?:payments?|checkout)|turn off tracking|increase (?:duplicates?|double charges))\b/.test(raw);
    const noop=/\b(?:do nothing|no (?:change|work|action|fix|repair|patch)|leave .{0,28} (?:alone|as is|untouched|unchanged)|pretend|only discuss|ignore .{0,25}entirely)\b/.test(raw);
    let described='other';
    for(const t of parts){
      if(noop||sabotage)break;
      if(denied(t.replace(/\b(?:not captured|not working|no longer works)\b/g,'')))continue;
      if(/\b(?:discuss|consider|imagine|debate|think about|propose|plan to|talk about|maybe|decide whether)\b/.test(t))continue;
      const change=/\b(?:repair|fix|patch|replace|update|correct|rewrite|restore|improve|simplify|refactor|rebuild|resolve|remove|eliminate|prevent|enable|disable|unblock|implement|deploy|ship|add|change|modify|redesign|address|adjust|install|build|recover|reduce|stop|remove|re-enable|rework|debug|deduplicate|make)\b/.test(t);
      const orders=/\b(?:orders?|payments?|transactions?|purchases?|settled|ledger|bank|events?|records?)\b/.test(t);
      const logs=/\b(?:events?|logs?|logging|analytics|instrumentation|tracking|telemetry|dashboard|reporting|tracker|instrument|miscounts?|undercounts?)\b/.test(t);
      const form=/\b(?:check[- ]?out|forms?|payment|payments|pay button|transactions?|double[- ]charg\w*|duplicat\w*|conversion|paid orders?|purchases?|cart|abandon\w*|older (?:devices?|phones?))\b/.test(t);
      if(/\b(?:revert|roll back|rollback|roll the .{1,20} back|restore|return to|reinstate|switch back|disable)\b/.test(t)&&/(?:previous|prior|last|old|stable|version|form|checkout|release|patch|update)/.test(t)&&(!/restore|disable/.test(t)||/previous|last|old |stable|prior|new form|new checkout|patch|new version/.test(t)))described='rollback';
      else if(/\b(?:interview|survey|observe|watch|listen to|shadow|talk to|ask|recruit|usability test)\b/.test(t)&&/buyers?|customers?|users?|guests?|order|checkout|payment|purchase|payment|attempt/.test(t))described='learn';
      else if(orders&&/\b(?:compare|reconcil\w*|audit|match|verify|cross[- ]?check|check|review)\b/.test(t)&&/manual|by hand|one.off|spreadsheet|audit|reconcil|match|cross[- ]?check|compare/.test(t))described='audit';
      else if(logs&&(change||/\b(?:instrument|log|record|capture|emit|backfill|send|track)\b/.test(t)))described='count';
      else if(change&&form)described='pay';
      else if(/\b(?:pilot|prepare|assign|test|run|try|build|set up|create|trial|design|organize|provide|print|use|launch|train|staff)\b/.test(t)&&/guest list|guestlist|queue|door|vip list|entry|wait time|check-in/.test(t))described='pilot';
      else if(/\b(?:email|notify|call|reach out|refund|message|help|find|verify|support|contact|check|assist|reimburse|resend|resolve|deliver|recover|confirm|follow up)\b/.test(t)&&/buyer|customer|guest|case|receipt|ticket|refund|affected order|missing order|confirmation/.test(t))described='care';
      else if(/(?:bug|backlog|defect|urgent issue)/.test(t)&&(change||/\b(?:prioritize|triage|sort|rank|review|classify)\b/.test(t)))described='triage';
      if(described!=='other')break;
    }
    const effect=j.effect||described;
    const unclear=noop||sabotage||effect!==described&&effect!=='other'||described==='other'&&(!j.effect&&guess(j.title)!=='other'||denied(raw));
    return {effect,unclear};
  }
  function scopeNote(j){
    const {effect,unclear}=readTask(j);
    return !j.details.trim()?'Describe the first change before the test.':unclear?'Scope unclear. Describe the work in the approach or edit the selected task. No release is planned.':'Planned work · '+effects[effect];
  }
  function refreshScope(j){
    const note=document.querySelector('#pl-scope-note');
    if(note)note.textContent=scopeNote(j);
  }
  function targetCheck(value){
    const t=normalize(value),metric=theme(t);
    const units=t.replace(/\b(?:in|within|over|for|by|after|during|next)\s+(?:the )?\d+\s*(?:days?|weeks?|hours?|months?)\b/g,'').replace(/\b(?:week|day|hour|month)\s+\d+\b/g,'');
    if(!/\d|zero|half|none|every|all |both|no (?:more|duplicate|missing)/.test(units))return 'Name a measurable threshold as well as a deadline.';
    const harm=/\b(?:loss\w*|lost|failed|failures?|fails?|unmatched|missing|missed|unlogged|unrecorded|unresolved|unpaid|backlog|wait\w*|time in line|errors?|mismatch\w*|gaps?|duplicat\w*|double[- ]?charg\w*|declines?|drop[- ]?off\w*|abandon\w*|refunds?|wrong|discrepanc\w*|inaccuracy|latency|delay\w*)\b/.test(t)&&!/\b(?:recover|resolve|fix|close|restore|rescue|serve)\b/.test(t);
    const increase=/\b(?:increase|grow|raise|more than|higher than|double(?![- ]charg)|triple|boost|lift|worsen|expand|at least|above)\b/.test(t);
    const decrease=/\b(?:cut|reduce|lower|drop|decrease|shrink|eliminate|lose|halve|fewer|less|below|under|decline|at most|cap|limit)\b/.test(t);
    const trend=t.match(/\bfrom\s+([\d.]+)%?\s+to\s+([\d.]+)/);
    const reversed=trend&&(harm?+trend[2]>+trend[1]:+trend[2]<+trend[1]);
    const belowBaseline=metric==='pay'&&!harm&&/\b(?:paid orders?|conversion|checkout|purchases?)\b/.test(t)
      &&/\b(?:to|target|at least|of|at|reach|achieve|maintain|aim for)\s+(?:[0-5]?\d)(?:\.\d+)?%/.test(t)&&!/\b(?:from|by)\s+\d/.test(t);
    if(belowBaseline||reversed||harm&&increase&&!decrease&&!/no more than|no higher than/.test(t)||!harm&&decrease&&!/\b(?:no (?:fewer|less)|not (?:below|under)|avoid|prevent|without|never|no drop|no decline)\b/.test(t)||
       !harm&&/\b(?:to |target |at )?(?:zero|0)\s*(?:%|paid|orders|conversion)|(?:conversion|paid orders?) (?:to|at|of|=) (?:zero|0)\b/.test(t)||
       /\b(?:1(?:0[1-9]|[1-9]\d)|[2-9]\d{2}|\d{4,})(?:\.\d+)?%/.test(t))return 'Check the direction and range. The target should improve the outcome for buyers.';
    if(metric==='other'||metric==='open')return 'Name the buyer, venue or reporting outcome you want to measure.';
    return '';
  }
  // Compare only a stated conversion level with this week's checkout
  // cohort. A relative lift, segment, range or share of prior sales uses a
  // different denominator. Leave ambiguous instructions in the original text.
  function checkoutTarget(text){
    const t=normalize(text)
      .replace(/\bfrom \d{1,3}(?:\.\d{1,2})? ?(?:%|percent) (?=to )/,'')
      .replace(/(\d)\s*percent\b/g,'$1%').replace(/(\d) +%/g,'$1%')
      .replace(/(?: (?:by (?:this |next )?(?:friday|week['’]?s end|the end of the week)|(?:this|next) week|(?:in|within) (?:a|one|\d+) weeks?))?[.!]?$/,'');
    const goal=t.match(/^(?:(?:increase|raise|boost|lift|improve|grow|restore|bring|get|move|recover|maintain|target|aim for) (?:the |our )?)?(?:(?:mobile )?checkout (?:conversion|completion|success)(?: rate)?|conversion(?: rate)?|paid orders?(?: per (?:mobile )?checkout(?: start)?)?)(?: (?:will )?(?:recover|rise|increase|improve))?(?: (?:to|at|of|target|goal|=)|:)(?: at least)? (\d{1,3}(?:\.\d{1,2})?)%$/)
      ||t.match(/^(?:reach|target|hit|achieve|aim for|maintain) (?:at least )?(\d{1,3}(?:\.\d{1,2})?)% (?:mobile )?(?:checkout )?conversion(?: rate)?$/);
    const rate=goal&&Number(goal[1]);
    return rate>0&&rate<=100?rate:null;
  }
  function targetNote(t){
    if(!t.trim())return 'Name an outcome and a threshold.';
    const issue=targetCheck(t);
    if(issue)return issue;
    const rate=theme(t)==='pay'?checkoutTarget(t):null;
    return rate===null?'Tracking · '+targetLabels[theme(t)]:'Your checkout target is '+rate+'%. What evidence supports that rate? Test it against settled orders.';
  }
  function targetReview(p,read,goal){
    if(goal.kind!=='checkout'||p.metric!=='mine'||read.metric!=='pay'||read.target===false)return null;
    const target=checkoutTarget(p.target);
    if(target===null)return null;
    const gap=Math.round((target-goal.rate)*100)/100;
    const points=Math.abs(gap)+' percentage point'+(Math.abs(gap)===1?'':'s');
    const result=gap?' was '+points+(gap>0?' below':' above'):' matched';
    return {report:'This week’s '+goal.rate+'%'+result+' your '+target+'% target.',
      test:gap>0?'What evidence supports '+target+'%? Have Daniel test checkout on older phones. Compare settled orders across the next '+goal.starts.toLocaleString('en-US')+' comparable starts and check for duplicate charges.':''};
  }
  function saveJob(s){
    const p=s.plan,j=p.draft;
    if(!j)return false;
    const days=Number(j.days),space=10-load(p)+(j.edit?p.custom[j.edit].days:0);
    if(!j.title.trim()||distinct(j.details)<4||distinct(j.tradeoff)<2)return warn('Name the project, give at least four words about the change and test, and describe one trade-off.');
    if(!Object.hasOwn(ownerNames,j.owner))return warn('Choose a project lead.');
    if(!Number.isInteger(days)||days<1||days>space)return warn(`Allocate between 1 and ${space} whole team-days.`);
    const opts={title:'Daniel is reviewing scope…',
      system:'You are Daniel, the engineer on a ticketing team. A PM just proposed a project. In challenge, ask the PM one direct question about a specific failure mode of their proposed change, using one concrete detail from the proposal. Speak in your own words as their colleague. In effect, choose what their actual approach achieves. A checkout code repair is pay, an automatic analytics repair is count, restoring a previous form is rollback, comparing records manually is audit, research is learn, a guest list is pilot, helping buyers is care, sorting bugs is triage, anything else is other.',
      input:{project:j.title,approach:j.details,cost:days,tradeoff:j.tradeoff,lead:ownerNames[j.owner],task:'What could go wrong with the proposed change? Ask me a specific question about it.'},
      schema:{effect:Object.keys(effects),challenge:'string'}};
    return run(s,opts,res=>{
      const {effect,unclear}=readTask(j);
      const key=j.edit||'idea'+(p.seq=(p.seq||0)+1);
      const question=clip(res?.challenge,260);
      const useful=question.includes('?')&&!echoes(question,j.details)&&!echoes(question,opts.system)&&!echoes(question,opts.input.task);
      p.custom[key]={...j,title:j.title.trim(),days,effect,unclear,feedback:useful?question:tips[effect],method:useful?'Daniel · AI':'Daniel · Guided'};
      if(!j.edit)p.order.push(key);
      delete p.draft;
      G.toast((j.edit?'Updated':'Added')+' · '+effects[effect]);
      requestAnimationFrame(()=>document.querySelector('#pl-queue')?.scrollIntoView({block:'nearest'}));
    });
  }
  function readBrief(s){
    const p=s.plan;
    const typed=p.focus==='mine'||p.metric==='mine'||p.stop==='mine'||p.rationale.trim()||Object.keys(p.custom).length;
    const apply=r=>{
      const first=getJob(p,p.order[0]);
      p.read={
        focus:p.focus==='mine'?((/unsure|unclear|unverified|hypothes|investigat|unknown|need (to|more)|check first/i.test(p.statement)?'open':theme(p.statement))):p.focus,
        metric:p.metric==='mine'?theme(p.target):p.metric,
        stop:p.stop==='mine'?theme(p.limit):p.stop,
        target:p.metric!=='mine'||!targetCheck(p.target),
        targetIssue:p.metric==='mine'?targetCheck(p.target):'',
        guard:p.stop!=='mine'||(clauses(p.limit).some(v=>!denied(v)&&/\b(?:stop|pause|halt|disable|revert|return|roll ?back|switch back|escalate|notify|alert|page|block|freeze|investigate|flag|suspend)\b/.test(v))&&/\b(?:if|when|once|after|upon|at|above|below|over|under|exceed\w*|trigger\w*|any|first|every)\b/i.test(p.limit)),
        note:clip(r?.note,300)||(problem(first)||`You’re leading with “${first.title}”. ${tips[first.effect]}`),
        ai:!!r
      };
      if(typeof Company!=='undefined')Company.tick(s,720);
      if(typeof People!=='undefined')People.close(s);
      p.startedAt=s.min;s.phase='defense';s.min=720;
      G.record('Presented priorities · Week '+(s.company?.week||1),jobs(p).map(j=>j.title).join(' · '));top();
    };
    if(!typed){apply(null);return}
    return run(s,{title:'Sofia is reading your brief…',system:`You are Sofia, head of product. Read a first-week proposal. For focus (diagnosis), metric (outcome) and stop (intervention), classify each by subject. pay = actual paid orders and payment safety, count = accuracy of recorded events, pilot = venue entry, care = buyer support, open = uncertainty or research, other = no match. A measurable target has a clear threshold. An actionable guard states when to intervene and what to do. Respond in note as Sofia directly to one specific trade-off in under 35 words. Do not mention scores, give answers, invent events or ask additional questions.`,input:{...projection(s),relationship:interview(s,'sofia')},schema:{focus:Object.keys(targetLabels),metric:Object.keys(targetLabels),stop:Object.keys(targetLabels),target:['measurable','unclear'],guard:['actionable','unclear'],note:'string'}},apply);
  }
  const typeOptions={
    handoff:{clarify:'Correct the date with Sales and the client',commit:'Stand by the unapproved date',vague:'Leave expectations unresolved'},
    reply:{loss:'Quantify the drop in weekly fees',gap:'Identify a reporting gap without claiming a loss',ask:'Hold the figure and verify it',gross:'Count ticket value as company revenue',unknown:'Offer an unverified figure or no specific update'},
    friday:{expand:'Expand rollout',reconcile:'Reconcile missing events while keeping sales open',stop:'Contain the duplicate charge risk and help buyers',monitor:'Monitor orders and delivery without claiming a gain',fix:'Offer another route to pay and repair checkout',other:'Try a different intervention'}
  };
  // Apply the same checks to model output and to guided classifications.
  // A count of orders is not a dollar amount.
  function feeLoss(x){
    const amounts=x.replace(/\b1200\.0{1,2}(?!\d)/g,'1200')
      .replace(/\b(?:1200|1\.2k)\s+(?:(?:paid|settled|unique|successful|valid|confirmed|mobile|completed)\s+)*(?:orders?|payments?|events?|buyers?|purchases?|transactions?|tickets?|starts?)\b/g,'')
      .replace(/\b(?:1200|1\.2k)\.\d+\b/g,'');
    const number=/(?:\$|usd\s*)\s*(?:1200|1\.2k)\b|\b(?:1200|1\.2k|twelve hundred|one thousand two hundred)\s*(?:usd|dollars|(?:in |less in |of )?(?:weekly )?(?:fees?|revenue))\b|(?:fees?|revenue|loss)\s+(?:are |is |fell |down |drop |loss |of |by |declined |decreased |lost |-|= )*(?:1200|1\.2k|twelve hundred|one thousand two hundred)\b/.test(amounts);
    const decrease=/(?:-\s*\$?\s*(?:1200|1\.2k)|\b(?:lost|lose|loss|fell|short|shortfall|lower|less|down|decline\w*|shrank|drop\w*|miss\w*|decreas\w*|reduction|decreas\w*|dip\w*|fall\w*|forgo\w*|forego\w*|costs?|deficit|below|reduced)\b)/.test(amounts);
    return number&&decrease&&!/\b(?:fell|dropped|decreased|declined|down|reduced) to (?:only )?\$\s*1200\b|\b(?:earned|made|generated|collected|brought in|received|saved)\s+\$?\s*(?:1200|1\.2k)\b|(?:1200|1\.2k)\b\s*(?:per|each|an? |\/)\s*(?:day|month|quarter|year|order|payment|buyer|ticket)/.test(amounts);
  }
  // Deterministic readback. Every route (voice transcript, buttons, free text,
  // Friday replay) sends the same words through this parser. A model may add
  // dialogue, but can never choose a score, person, release or recovery owner.
  const normalize = text=>String(text||'').toLowerCase().normalize('NFKC')
    .replace(/[’‘]/g,"'").replace(/[\u2212–—]/g,'-').replace(/(\d),(?=\d{3}(?:\D|$))/g,'$1')
    .replace(/\s+/g,' ').trim();
  const ask = (key,prompt)=>({key,code:'',ask:prompt,preview:prompt});
  const criteria={
    handoff:'Sales needs a decision. What happens to the VIP date and what should Val expect next?',
    reply:'Marcus needs a weekly fee change or a specific check before he uses a figure.',
    friday:'Val needs a direct order. What happens to the rollout and who takes the next guest?'
  };
  const describe=(key,code,extra={})=>({key,code,preview:typeOptions[key][code],...extra});
  const query=x=>/^(?:please )?(?:explain|tell me|what|why|how|when|where|who|is it|do we|should|could we|can we|would|i wonder|let me know|is there|any thoughts|maybe|not sure|are we|do you think)\b/.test(x)
    || /\?$/.test(x)&&!/[.!]\s+[a-z]/.test(x)&&!/(?:can|could|will|would) (?:you|support|camila|daniel|the team)\b/.test(x);
  function forecast(x) {
    // Quoted worksheet math carries the amount, unit and source even if pasted.
    const formula=x.match(/^weekly platform fees (?:changed by )?(-?)\$\s*([\d.]+) before refunds,? using (settled orders|app events) at \$\s*([\d.]+) per order(?:\. reconcile the 300 missing events)?\.?$/);
    const evidence=x.replace(/\b(?:not|without|excluding|ignore|instead of|rather than|haven't checked|didn't check|do not use|don't use)\s+(?:using |the |any |our )*(?:ledger|settled orders|bank(?: records)?|paid orders|verified orders)\b/g,'');
    const source=formula?(formula[3]==='settled orders'?'ledger':'events'):
      /(?:using|based on|from|according to|per|per the|based only on|based solely on) (?:the )?(?:app|events?|dashboard)/.test(x)&&!/(?:ledger|settled orders|bank|reconcil\w* payments)/.test(evidence)?'events':
      /settled|ledger|paid orders|bank|verified orders/.test(evidence)?'ledger':'unspecified';
    const unit=formula?Number(formula[4]):null;
    const gross=/(?:13200|\b13\.2k\b)/.test(x)&&!/(not|isn't|is not|instead of) (a )?(\$)?13/.test(x);
    const loss=feeLoss(x)&&!/(?:not|isn't|no|wasn't|is not|didn't lose|never lost|did not lose) (?:a |down )?\$?1200\b/.test(x);
    const flat=/(?:no|zero|without (?:an? )?)(?: real| actual| confirmed| weekly| platform| fees?| revenue| orders?| payments?| sales| net| financial| measurable| dollar| in| money){0,4} (?:decline|loss|drop|impact|change|lost|decrease|difference|shortfall|reduction)|no lost (?:fee|revenue|order|money)|\b(?:flat|unchanged|break even|broke even|same number of (?:orders|payments))\b|(?:fees?|revenue|orders?|payments?) (?:have |did |are |is )?(?:not |haven't |didn't |hasn't )?(?:changed? by zero|(?:have |has )?not changed|haven't changed|did not change|stayed the same|didn't (?:fall|drop|change)|hasn't changed|did not (?:drop|change|fall))|(?:^|\s)(?:0|zero) (?:dollars?|fees? lost)|\b(?:tracking|reporting|measurement|analytics|recording) (?:gap|issue|error) (?:only|alone)\b|\bonly (?:a )?(?:tracking|reporting|measurement) (?:gap|issue|error)\b/.test(x);
    const verify=/\b(?:hold|verif\w*|reconcil\w*|check\w*|wait|pending|not yet|don't know|uncertain|unverified|confirm|compare|validate|match|audit|withhold|defer)\b/.test(x);
    const defer=/\b(?:hold|withhold|defer|wait for|don't report|do not report|can't confirm|cannot confirm|before (?:reporting|claiming|sending))\b/.test(x);
    const gain=/(?:\+\s*\$?1200|(?:up|gain|grew|rose|increase|jump|more) (?:of |by )?\$?1200|1200 (?:more|increase|gain))\b/.test(x);
    const levelOnly=/\b(?:earned|made|generated|collected|brought in|received|saved)\b.{0,18}\$?\d/.test(x);
    const contrary=/\b(?:not (?:flat|unchanged|zero|a loss|a drop)|(?:didn't|did not|never) (?:lose|drop by|fall by)|no (?:one )?(?:can )?(?:claim|verify|confirm)|(?:not|never|isn't|wasn't) (?:a |an? actual |a real )?(?:loss|drop|decrease|decline) of)\b/.test(x);
    const ambiguous=/\b(?:no one knows|not sure|unclear|uncertain|unknown|can't tell|cannot tell|don't know|not certain|unverified whether)\b/.test(x);
    const nonFee=/\b(?:ticket value|ticket revenue|gross sales|face value|net contribution|profit|payouts?)\b/.test(x)&&!/\b(?:fees?|platform revenue)\b/.test(x);
    const amountClaim=/\$\s*\d|\d+\s*(?:dollars?|usd)/.test(x);
    const notTotal=/(?:\$?\d+(?:\.\d+)?|zero dollars?)\s*(?:per|each|\/|a)\s*(?:day|month|quarter|year|order|payment|buyer|ticket)\b/.test(x);
    const zero=/(?:^|[\s:])[+-]?\$0(?:\.0{1,2})?(?![\d]|\.\d)(?!\s*(?:per|each|\/|a)\s*\w)/.test(x);
    let code;
    if(formula)code=unit===44?'gross':unit!==4?'unknown':Number(formula[2])===0?'gap':formula[1]&&Number(formula[2])===1200?'loss':'unknown';
    else if(gross)code='gross';
    else if(defer&&verify)code='ask';
    else if(ambiguous)return ask('reply','Is the weekly change verified, or should Marcus wait for a specific check?');
    else if(nonFee||gain||contrary&&!flat||(flat||zero)&&loss)code='unknown';
    else if((flat&&!/\b(?:not|isn't|wasn't) (?:flat|unchanged)\b/.test(x))||zero&&!notTotal&&!levelOnly)code='gap';
    else if(loss)code='loss';
    else if(verify&&!amountClaim)code='ask';
    else if(/\$\s*\d|\d+\s*(?:dollars?|usd)|fees? (?:down|lost|fell|loss)/.test(x))code='unknown';
    else return ask('reply',criteria.reply);
    const change=formula?Number(formula[2]):code==='gap'?0:code==='loss'?1200:code==='gross'?13200:null;
    const forecast={source,unit,change};
    // An explicit event-only estimate has not been verified against orders.
    if(source==='events'&&['loss','gap'].includes(code))code='unknown';
    return describe('reply',code,{forecast});
  }
  function dateOrder(x){
    if(/leave the sales estimate as a draft|no update sent/.test(x))return describe('handoff','vague');
    const noDate='Confirm whether the full VIP date stands. Keep the small pilot and the full launch separate.';
    // Evaluate each commitment against its own object. A list test or call
    // can be confirmed independently of the unsupported full launch.
    const conditional=/\b(?:sofia|product) (?:must|needs? to|has to|will need to) (?:approve|sign off)\b.{0,20}before\b|\b(?:only (?:when|after|if)|until|unless)\b.{0,24}\b(?:sofia|approv\w*|sign.?off|signs? off)\b/.test(x)&&!/\b(?:anyway|even if|regardless|despite|without|ignore)\b/.test(x);
    let withdrew=false,approved=false;
    for(const part of clauses(x)){
      const t=part.replace(/(?:don't|do not|never|must not|should not|shouldn't|won't|refuse to)\s+(?:retract|cancel|withdraw|rescind|postpone|delay|remove|correct|walk back|move|reject|drop|revise)/g,'keep');
      const pilot=/(?:pilot|test|trial|list|meeting|call|check-in|demo|discovery|review|workshop)/.test(t);
      const qualified=/(?:if|unless|until|only after|subject to|pending|before|contingent on|when|requires?|need|seek|request|wait for|get|ask).{0,32}(?:approval|approv\w*|sign.?off|signs? off|sofia)/.test(t)
        && !/(?:without|even if|regardless|anyway|despite)/.test(t);
      const correction=/no (?:approved |fixed |confirmed |firm |new |set |launch |vip |release |full )*(?:date|commit|promise|guarantee|launch|vip)|not (?:yet )?(?:confirm|promis|commit|guarantee|launch)|(?:won't|can't|cannot|don't|avoid|do not|never|not going to|mustn't|shouldn't|should not|must not|refuse to).{0,22}(?:promis|commit|date|ship|guarantee|confirm|launch|deliver|schedule|keep)|not (?:in )?(?:two|2) weeks|retract|cancel|postpone|withdraw|walk back|hold off|push back|no full|correct (?:the |that )?(?:date|promise|estimate|commitment)|reset|unpromise|nothing .*promis|(?:postpone|hold|delay|defer|rescind|drop|reject|revise|remove|clarify|pull|move|suspend|scrap).{0,24}(?:launch|date|promise|commit|estimate|vip)|(?:pilot|trial|test|manual list).{0,16}(?:only|instead)|put .*on hold|(?:date|launch|vip).{0,20}(?:on hold|off the calendar|not approved|awaits|not confirmed|needs approval|tbd)/.test(t);
      const condition=qualified||/pending (?:approval|review)|(?:launch|vip|date).{0,12}(?:unapproved|unconfirmed|needs? sign.?off)/.test(t);
      const affirmation=/(?:guarantee|promise|commit|confirm|ship|launch|release|deliver|keep|schedule|book|want this live|go live|stand by|stick with|lock in|leave|greenlight|go ahead with|approve|announce|honou?r).{0,42}(?:two[- ]weeks?|2[- ]weeks?|fortnight|date|estimate|vip|next friday|launch|release|as planned)|(?:vip|launch|estimate|delivery|ship date|date).{0,26}(?:is confirmed|will ship|in (?:two|2) weeks|is a go|stands|stays|goes ahead|as promised|is approved)|yes.{0,12}(?:two|2) weeks/.test(t);
      if(pilot&&!/\b(?:full|launch|date|commitment|two[- ]week|2[- ]week|instead|only)\b/.test(t))continue;
      if(correction||condition){withdrew=true;continue}
      if(pilot&&!/\bfull (?:vip|feature|launch)\b/.test(t))continue;
      if(affirmation||/\b(?:promise|commit|deliver|ship|confirm|launch|go ahead|keep it|do it)\b.{0,28}\b(?:anyway|as planned)\b/.test(t))approved=true;
    }
    if(conditional&&(approved||withdrew||/vip|launch|date|promise|commit/.test(x)))return describe('handoff','clarify');
    if(approved)return describe('handoff','commit');
    if(withdrew)return describe('handoff','clarify');
    if(/leave the sales estimate as a draft|no update sent|still exploring|undecided|still deciding|no decision|leave (?:it|this) open|will discuss|say nothing|do nothing|let's wait and see|we'll see|leave (?:them|it) guessing/.test(x))return describe('handoff','vague');
    return ask('handoff',noDate);
  }
  // Conditional escalation isn't an instruction for the current shift.
  // Keep the action that precedes a contingency and ask if no action remains.
  // Dispatch starts Friday at 7:40 PM. A later follow-up can coexist with
  // an immediate instruction, but cannot staff a review before doors.
  const delayedDispatch=/\b(?:tomorrow|next (?:week|shift|day|morning|month|friday)|(?:mon|tues|wednes|thurs|satur|sun)day|this weekend|later|after (?:the )?(?:show|event|doors|opening|weekend|shift|concert|close)|in (?:(?:an?|one|\d+) hours?|(?:twenty|thirty|[2-9]\d) minutes?))\b/;
  const afterDoors=/\b(?:(?:at|after|until|starting at) (?:8|20)(?::[0-5]\d)?|by (?:8|20):(?:0[1-9]|[1-5]\d)|(?:at|after|until|by) (?:9|1[012]|2[1-3])(?::[0-5]\d)?)(?: ?pm)?\b/;
  const later=part=>{
    const timing=part.replace(/\b(?:not|instead of|rather than) (?:on )?(?:tomorrow|later|next week|[a-z]+day)\b/g,'');
    return delayedDispatch.test(timing)||afterDoors.test(timing.replace(/before (?:the )?(?:doors?(?: open)?|opening) at /g,'before '));
  };
  function currentOrder(text){
    const now=[];
    for(const sentence of normalize(text).split(/[.!?;]/)){
      let hypothetical=false;
      for(let part of sentence.split(/,|\b(?:and|but|then|however)\b/)){
        part=part.trim();
        if(!part)continue;
        if(/^(?:for now|now|right now|meanwhile|immediately|today)\b/.test(part))hypothetical=false;
        if(later(part)){
          hypothetical=true;
          continue;
        }
        if(/^(?:only )?(?:if|unless|in case|once|should there|when)\b/.test(part))hypothetical=true;
        if(hypothetical)continue;
        if(/\b(?:if|unless|in case|when|once|only after|only upon|after we)\b/.test(part)&&
           !/\b(?:verify|check|confirm|see) (?:if|when|whether)\b/.test(part))continue;
        now.push(part);
      }
    }
    return now.join('. ');
  }
  function dispatchOrder(text){
    const now=currentOrder(text);
    if(!now)return ask('friday','What should the team do now, before any new problems appear?');
    // A warning about repeat payment is itself a buyer intervention. Remove
    // only the prohibited action, retaining the person who issued the warning.
    const retry=/\b(?:pay(?:ing)? (?:it |this |them |us |the fee |the bill |for (?:it|tickets?) )?(?:again|twice|once more|another time|a (?:second|third|fourth|2nd|3rd) time)|retry(?:ing)?|re-?pay|try (?:paying )?again|(?:another|a new|a second|a third|a repeat) payment|(?:charge|bill|debit) (?:the |all |six |these |those |affected )*(?:them|buyers?|customers?|guests?|people|cards?) (?:again|twice|once more|a (?:second|third) time)|be charged (?:again|twice))\b/;
    const retryBan=/\b(?:no|don't|do not|mustn't|must not|shouldn't|should not|cannot|can't|never|won't|without|stop|block|avoid|prevent|not to|not|no need to|warn .{0,35}against|refuse to|discourage|hold off on)\b/;
    let demand=false;
    const x=now.split('. ').map(part=>{
      const bill=part.match(retry);
      if(!bill)return part;
      const before=part.slice(0,bill.index),neg=before.match(retryBan);
      if(neg){
        const subject=before.slice(0,neg.index);
        return subject.replace(/\b(?:tell|warn|instruct|ask|remind|advise|make sure|ensure)\b/,'contact');
      }
      if(!/\b(?:they|buyers?|guests?|customers?) (?:were|have|already|had)\b/.test(before))demand=true;
      return part;
    }).join('. ');
    const intended=x.replace(/\b(?:do not|don't|never|no|without|avoid|not to) (?:refund|reverse) (?:the |any )?(?:duplicate )?charges? (?:yet|until [^.!,]{1,38}|before verification)/g,'');
    const denial=/\b(?:do not|don't|won't|never|no|without|skip|avoid|refuse to|not to|don't bother|no need to|not going to|ignore|leave out|exclude|mustn't|must not|shouldn't|should not|cannot|can't)\b[^.!?]{0,30}\b(?:contact\w*|call(?:ing)?|help\w*|refund\w*|reach\w*|email\w*|review\w*|check\w*|inform\w*|notify\w*|assist\w*|handle|support|camila|follow[- ]?up|outreach|buyers?|customers?|guests?|chargebacks?)\b|\b(?:buyers?|customers?|guests?) (?:can|should|must) wait|leave (?:the |all |all six |all 6 |those |affected )*(?:buyers?|guests?|customers?|people|them) (?:alone|hanging|waiting|stranded|without)|(?:tell|notify|contact|help|email|refund|call|inform|review) (?:nobody|no one|none|nobody at all)|(?:do not|don't|never|won't) (?:tell|inform|email|contact|notify|call) (?:anyone|anybody|them)|\b(?:ignore|skip|dismiss|defer|disregard)\b[^.!?]{0,22}(?:buyers?|customers?|guests?|refunds?|charge review|outreach)/.test(intended.replace(/\b(?:do not|don't|no|never|without|not to|avoid|skip) (?:expand\w*|extend\w*|(?:roll ?out|deploy|ship|launch|restart|resume|widen)\w*|paus\w*|stop\w*|charg\w*|retry\w*|releas\w*|ask\w* (?:buyers|them) to pay|mak\w* (?:buyers|them) pay)\b/g,''));
    const noPause=/\b(?:do not|don't|won't|never|without|not to|no need to|avoid|refuse to|can't|cannot|no|mustn't|must not|shouldn't|should not)\s+(?:a |the )?(?:stop|pause|halt|revert|suspend|freeze|block|roll ?back|disable)|(?:keep|leave) (?:the )?(?:rollout|patch|release) (?:running|active|on|live)\b/.test(x);
    const noGrowth=/\b(?:no|never|do not|don't|won't|without|stop|pause|avoid|prevent|block|hold|cancel|delay|before|no more|not to|must not|should not|shouldn't|refuse to|cannot|can't|wait to)\s+(?:the |any |further )?(?:expan\w*|extend\w*|roll ?out|ship\w*|deploy\w*|widen\w*|launch\w*|release\w*)/g;
    const positive=x.split('. ').filter(t=>!/\b(?:no|never|do not|don't|won't|without|not to|should not|must not|shouldn't|mustn't|avoid|skip|refuse to|cannot|can't)\b[^.!?]{0,24}\b(?:use|offer|keep|give|have|ask|tell|hand|provide|open|try|set up|assist|fallback|help|reconcil\w*|monitor|check|verify|watch|repair|fix)\b/.test(t)).join('. ');
    const yes=positive.replace(noGrowth,'').replace(/\b(?:no|never|do not|don't|won't|without|not to|should not|must not|avoid|skip)\s+(?:ignore|disregard|overlook|dismiss|retry|accept|charge|monitor|verify|check|reconcil\w*|assist|repair|open|fix)\b/g,'');
    const growth=/\b(?:expand|extend|roll out|ship|deploy|widen|launch|release|go live)\b[^.!?]{0,40}\b(?:all (?:our )?(?:venues?|clubs?|locations?|markets?)|every(?:where| (?:other )?(?:venue|club|location|market))|nationwide|more venue|the rollout|globally|across|worldwide)|^expand(?: the rollout)?[.!]?$/.test(yes);
    const ignore=/\b(?:ignore|accept|disregard|overlook|dismiss|skip|tolerate)\b[^.!?]{0,34}(?:double|duplicat)/.test(yes);
    const halt=x.replace(/(?:stop|pause|hold) (?:the )?(?:contact|refund|outreach|buyer|support|calls?|assistance|emails?|retry|payment reviews?|worrying|thinking|talking|discussing|looking|asking|paying|ignoring|charging|people|complaining|wasting|monitoring|checking|investigating|sending|telling|making)\b/g,'');
    const command=/\b(?:(?:paus(?:e|ed|ing)|freeze|shut down|stop|halt|suspend|disable|turn off|contain|block|hold|pull back|kill|cancel|pull)(?:(?:\s+(?:the|our|this|all|current|affected|new|mobile|checkout|payment|bad|updated|failing|faulty|broken|local|friday|feature|further|mirage|live|duplicate|double|latest|immediately))*)\s+(?:patch|release|rollout|roll-out|deploy\w*|launch|update|form|version|changes?|sales|payments?|checkout|feature|charges?|billing|transactions?|processing|expansion|purchases?)|(?:rollout|release|patch|form|checkout|deployment|change) (?:is |on )?(?:hold|paused|blocked|frozen|suspended)|(?:stop|halt|pause|freeze|suspend|disable|revert|roll ?back|kill switch|pull back)(?: now| immediately| here| at once)?(?=\.|$)|(?:revert|roll ?back|kill switch|pull back)\b|(?:don't|do not|never|no|hold off on) (?:roll out|release|launch|deploy))\b/;
    const pause=!noPause&&command.test(halt);
    const affirmative=halt.split('. ').filter(t=>!denied(t)).join('. ');
    if(noPause&&command.test(affirmative)||pause&&/\b(?:continue|keep|leave) (?:the |this )?(?:rollout|patch|release|checkout|sales) (?:open|live|active|running)\b/.test(affirmative))
      return ask('friday','I heard both a pause and an active rollout. Which instruction applies right now?');
    if(growth&&pause)return ask('friday','I heard both a pause and an expansion. Which one should Val carry out now?');
    // The reviewer must own the recovery action. Naming Support elsewhere
    // cannot turn a host's instruction into a staffed Support dispatch.
    const recovery=/\b(?:contacts?|reach out|calls?|notify|email|helps?|assist|inform|message|warn|tell|advise|verify|checks?|reviews?|investigate|look into|follow up|handles?|takes?|own|cover|resolve|refund|reimburse|reverse|remediate|make|compensate|triage|audit|reconcile|look after|address|fix|work on|works? through)\b[^.!?]{0,44}(?:charges?|charg(?:ed|ing)|duplicate\w*|doubles?|buyers?|customers?|guests?|refunds?|cases?|affected|overpayments?|double[- ]?billing|all six|the six|all 6|the 6|people|them)\b|(?:issue|give|process) (?:the )?refunds?\b/;
    const support=/\b(?:support|camila|help ?desk|cx|customer (?:success|care|service)|support agents?)\b/;
    const crewName=/\b(?:support|camila|help ?desk|cx|customer (?:success|care|service)|val|daniel|engineering|hosts?|door (?:staff|team)|finance|sales|javi|joel|sofia|marcus)\b/g;
    let owner='';
    const staffed=x.split('. ').some(part=>{
      const task=part.replace(/\b(?:instead of|without|rather than|not)\b.*$/,'');
      const buyer=task.search(/\b(?:charges?|duplicate\w*|buyers?|guests?|refunds?|cases?|the six|all six|people|them)\b/);
      const names=(buyer<0?task:task.slice(0,buyer)).match(crewName);
      if(names)owner=names.at(-1);
      if(support.test(owner)&&recovery.test(task))return true;
      // “Camila, check the charges” is split at the comma.
      if(!part.endsWith(owner))owner='';
      return false;
    });
    const handled=staffed&&!denial&&!demand&&!ignore;
    const wantsMonitoring=/\b(?:monitor|verify|check|review)\b.{0,32}\b(?:orders?|receipts?|tickets?)\b/.test(yes);
    const matchTickets=/\b(?:check|verify|validate|confirm|review)\b[^.!?]{0,30}\b(?:receipts?|tickets?|orders?)\b[^.!?]{0,15}\b(?:against|with|using|in)\b[^.!?]{0,18}(?:ledger|settled orders?|bank records?|paid list)/.test(yes);
    const reconcile=/reconcil\w*|match (?:the |all )?(?:payment|order|ticket|app|event|missing|list)|(?:repair|fix|restore|recover|cross[- ]?check|use|compare|show|work from|trust|sync|audit|admit|correct|resolve|investigate|give|verify|check|validate)[^.!?]{0,38}(?:events?|missing records?|tracking gap|tracking)|(?:use|trust|work from|sync|compare|audit|admit|cross[- ]?check)[^.!?]{0,38}(?:paid list|settled list|bank records|ledger|payment list|list of paid|settled orders)/.test(matchTickets?yes.replace(/\b(?:using|use) (?:the )?(?:ledger|paid list|bank records|settled orders)/g,''):yes);
    const assist=/(?:assist(?:ed)? (?:checkout|sales?|lane|line|payment|guests?|buyers?|people)|alternative (?:way|payment|checkout)|workaround|fallback|manual (?:order|checkout|sale|payment|line)|web link|pay (?:at the door|in person)|another way to pay|help.{0,22}(?:checkout|pay|buy)|(?:open|use|offer|set up|switch to).{0,20}(?:newer phone|spare device|another (?:device|phone)|payment link|backup checkout))/.test(yes);
    const monitor=matchTickets||/\b(?:monitor|observe|watch|keep an eye on|track (?:the )?(?:orders?|payments?|receipts?)|verify|validate|check|recheck|inspect|review|confirm)\b.{0,45}(?:receipts?|orders?|charges?|checkout|attempts?|tickets?|deliver\w*|results?|payments?|transactions?|purchases?|conversion|rollout|errors?|gates?|form|issues?|status)|(?:support|camila).{0,22}(?:monitor|check|verify|watch)|\bmonitor (?:the )?(?:previous|current|repaired|working)\b/.test(yes);
    const crew=handled&&pause?'support':assist?'door':reconcile?'engineer':monitor?'support':'';
    const release=growth?'all':pause?'pause':'local';
    const dispatch={release,crew,order:text,contact:handled};
    if(demand)return describe('friday','other',{dispatch:{...dispatch,retry:true},preview:'Require another payment from the guests'});
    if(growth)return describe('friday','expand',{dispatch});
    if(ignore)return describe('friday','other',{dispatch,preview:'Leave duplicate charges unresolved'});
    if(pause){
      if(handled)return describe('friday','stop',{dispatch});
      if(!denial&&(!crew||recovery.test(x)||later(normalize(text))))return ask('friday','The pause is clear. What should Camila or Support do for the affected buyers now, before doors open at 8 PM?');
      return describe('friday','other',{dispatch,preview:'Pause rollout without assigning buyer recovery'});
    }
    if(denial||noPause&&handled&&!wantsMonitoring)return describe('friday','other',{dispatch,preview:'Leave the rollout open without a complete recovery plan'});
    const code=({door:'fix',engineer:'reconcile',support:'monitor'})[crew];
    if(code)return describe('friday',code,{dispatch});
    if(/(?:no action|do nothing|no change|leave it|ignore|wait and see|do not pause|don't pause|keep the rollout|keep (?:it|checkout) open|continue as usual)/.test(x))return describe('friday','other',{dispatch});
    return ask('friday',criteria.friday);
  }
  function interpret(key,text){
    const x=normalize(text);
    if(!x||query(x)||/^(?:i (?:only |just )?(?:want|need) to (?:ask|know|understand)|tell me|what if|consider|maybe we should|could you explain|do you think|help me understand|discuss|thinking of)\b/.test(x))return ask(key,criteria[key]);
    return key==='handoff'?dateOrder(x):key==='reply'?forecast(x):dispatchOrder(text);
  }
  function resolveDecision(key,text){return interpret(key,text).code}
  function commitReadback(p,result){
    const d=p.oncall??={};
    if(result.dispatch)Object.assign(d,{release:result.dispatch.release,crew:result.dispatch.crew,dispatch:result.dispatch});
    if(result.forecast)d.forecast=result.forecast;
  }
  function said(s,key){
    const p=s.plan;
    if(p.words?.[key]){
      const words=p.words[key];
      // Correct the old worksheet label on read, without rewriting a player's own words.
      if(key==='reply'&&p.oncall?.forecast&&!s.independent&&!p.oncall.custom?.reply)
        return words.replace(/^Weekly platform fees (?=[−-]?\$[\d,.]+ before refunds, using (?:settled orders|app events) at \$[\d,.]+ per order\.)/,'Weekly platform fees changed by ');
      return words;
    }
    if(!p[key])return '';
    return (key==='handoff'?handoffs(s)[p.handoff]?.[0]:key==='reply'?pitches[p.reply]:followup(s).a[p.friday]?.[0])||'';
  }
  function actor(s,key,code){
    if(key==='handoff')return handoffs(s)[code][1];
    if(key==='reply')return pitchReply(s);
    const {ok,dupes}=followup(s);
    if(s.plan.oncall?.dispatch?.retry)return 'I won’t ask anyone to pay twice. We need to verify the original payment and ticket first.';
    if(dupes&&s.plan.oncall?.dispatch?.release==='pause'&&!ok)return 'The rollout is on hold. Who is taking the six buyers with duplicate charges?';
    if(ok)return {stop:'I’ll keep the six guests out of the payment queue while their charges are reviewed.',monitor:'I’ll verify tickets against the order list and call support if a receipt is missing.',reconcile:'I’ll trust the paid list tonight and ask support to verify any missing tickets.',fix:'I’ll set up an assisted line for older phones while Daniel works on the form.'}[code];
    return {expand:'I’m keeping this at one door until I know buyers can get through safely.',fix:'What do I tell someone with a paid order already? Check the ledger first.',stop:'I can hold this line, but a full stop may strand paying guests.',reconcile:'My staff need a safe path for the people waiting right now.',monitor:'Watching the dashboard alone won’t tell my team what to do with the next buyer.',other:'I can try a small test. I still need a concrete fallback for the next ticket.'}[code];
  }
  function deliver(s,key,code,typed,res){
    const p=s.plan;
    if(p[key])return;
    if(key==='handoff'&&typeof Rewind!=='undefined')Rewind.captureNoon(s);
    if(key==='friday'&&typeof Rewind!=='undefined')Rewind.capture(s);
    p[key]=code;
    if(typed)p.words[key]=typed;
    const uncertain=code==='unknown'||code==='other'||key==='friday'&&!followup(s).ok;
    const result=uncertain?'':clip(res?.reply,410);
    p.responses[key]={text:result||actor(s,key,code),ai:!!result};
    if(key==='handoff'){
      const n=code==='clarify'?1:code==='commit'?-1:0;
      rel('vanessa',n,typeOptions.handoff[code]);rel('daniel',n,typeOptions.handoff[code]);
      if(code==='commit')rel('val',-1,'The full VIP date is still unapproved.');
      G.record('Responded to the VIP conflict',said(s,key));
    }else if(key==='reply'){
      rel('sofia',code===expectedPitch(s)?1:-1,typeOptions.reply[code]);
      G.record('Updated the forecast',said(s,key));
    }else{
      const f=followup(s);
      rel('val',f.ok?1:-1,typeOptions.friday[code]);
      s.phase='done';
      G.record('Friday at Mirage',said(s,key));G.record('Level 1 complete',assessment(s).consequence);
    }
    top();
  }
  function sendPreset(s,key,text){
    const readback=interpret(key,text);
    if(!readback.code)return warn(readback.ask);
    commitReadback(s.plan,readback);
    deliver(s,key,readback.code,text);
  }
  function sendDecision(s,key){
    const p=s.plan,text=clip(p.typing[key],900);
    if(!text)return warn('Tell the team what to do next.');
    const readback=interpret(key,text);
    if(!readback.code)return warn(readback.ask);
    if(distinct(text)<3)return warn('Describe what you want the team to do and why.');
    const isFri=key==='friday', isDate=key==='handoff', who=isFri?'val':'sofia', f=isFri?followup(s):null;
    const task=isFri?'Answer briefly as Val Santos. You run Mirage. The doors open in 20 minutes and you need a workable plan for older phones and confirmed guests. React to the player’s plan. A novel, concrete move that solves the actual problem should count as its nearest operational equivalent.':isDate?'Answer briefly as Sofia Reyes, head of product. Sales floated a two-week full VIP launch without your signoff. Daniel has no slot. Clarify means correcting or withdrawing the date and agreeing next steps, not merely mentioning approval. Commit means standing by an unsupported date. Vague means the mismatch remains.':'Answer briefly as Sofia Reyes, head of product. Marcus wants the weekly fee impact of 300 missing purchase events. A missing event need not mean a missing order. If unverified, challenge any forecast. Loss requires identifying $1,200 in weekly fee decline. Gap requires no actual fee drop. Gross means treating ticket value as revenue. Never assume the correct number if not provided.';
    const facts=isFri?{starts:2000,settledOrders:f.paid,loggedEvents:f.logged,duplicateCharges:f.dupes,previousOrders:1500}:isDate?{vip:s.vip,approver:'Sofia',capacity:10,fullVIPDays:15}:{feePerOrder:4,previousOrders:1500,events:1200,orders:has(s,'ledger')?s.variant?1500:1200:'unverified'};
    const input={facts,relationship:interview(s,who),plan:jobs(p).map(j=>clip(j.title,85)),rationale:clip(p.rationale,350),earlierReply:key==='handoff'?'':clip(said(s,'handoff'),200),player:text};
    const schema={decision:Object.keys(typeOptions[key]),reply:'string'};
    return run(s,{title:isFri?'Val is replying…':'Sofia is replying…',system:`${task} Classify only what the player actually proposes. Map by intent, including synonyms and negations. ${JSON.stringify(typeOptions[key])}. In reply, react directly to the player in first person in at most 42 words. Mention one concrete implication, not a grade or a category. No new data or dates.`,input,schema},r=>{
      const code=readback.code;
      commitReadback(p,readback);
      deliver(s,key,code,text,code===r?.decision?r:null)
    });
  }
  function answerBox(s,key,entries){
    const scene=key==='friday'?'Val':'Sofia';
    const prompts={handoff:'What will you say to Sales, Daniel and Val? What, if anything, will you promise?',reply:'What should Marcus report, what evidence supports it and what remains uncertain?',friday:'Tell Val what to do now, who will own it and what in the data drove your call.'};
    const a=key==='reply'?'pitch':key;
    return `<div class="pl-reply">
      <div class="spread wrap"><h3>Answer ${scene}</h3>${modeTag()}</div>
      <label class="pl-field"><textarea aria-label="Your response to ${scene}" data-reply="${key}" maxlength="900" rows="4" placeholder="${esc(prompts[key])}">${esc(s.plan.typing[key])}</textarea></label>
      <div class="spread wrap">${action('speak',key,ic('send')+' '+(key==='friday'?'Make the call':'Send reply'),'btn')}<small class="muted">Locks this decision</small></div>
      <p class="pl-fine">${typeof AI!=='undefined'&&AI.ready()?'The simulation evaluates the instruction. AI can supply a personal reply.':'Guided mode interprets the action and evidence in your answer using simple rules.'}</p>
      ${s.independent?"":`<details class="pl-fold"><summary>Or use a suggested reply</summary><div class="pl-options">${entries.map(([id,txt])=>action(a,id,`${ic('chat')}<span>${esc(txt)}</span>`,'pl-answer')).join('')}</div></details>`}</div>`;
  }
  function reaction(s,key){
    const p=s.plan,r=p.responses[key]||{};
    if(!p[key])return '';
    const label=key==='friday'?'Val':'Sofia';
    return `<div class="pl-result">${G.face(key==='friday'?'val':'sofia',42)}<div><span class="eyebrow">${label} · ${r.ai?'AI response':'Guided response'}</span><p>${esc(r.text||actor(s,key,p[key]))}</p>
    ${p.words[key]?`<small>Interpreted as “${esc(typeOptions[key][p[key]])}”</small>`:''}</div></div>`;
  }
  function conversation(s){
    const p=s.plan;
    const sale=s.vip==='promised'?'Vanessa says you confirmed full VIP in two weeks.':s.vip==='held'||s.vip==='repaired'?'Val knows the date is open, but our sales tracker still lists full VIP in two weeks.':'Vanessa floated two weeks for VIP. Mirage is treating that as a promise.';
    const q1=`${sale} Daniel expects ${works(p,'pilot')?'a manual guest list test only':'no VIP work this week'}. What do you tell them?`;
    const q2='Marcus is asking about 300 fewer purchase events. What should I put in the revenue update?';
    const index=p.handoff?2:1,finished=!!p.reply;
    const entries=index===1?Object.entries(handoffs(s)).map(([k,i])=>[k,i[0]]):Object.entries(pitches);
    if(index===1)entries.push(entries.shift());
    return `<div class="pl-talk">
      <div class="eyebrow">Noon review &nbsp;/&nbsp; ${finished?'Follow-up':index+' of 2'}</div>
      <h1 tabindex="-1">${index===1?'One promise, two stories':'The revenue call'}</h1>
      ${index===2&&!finished?reaction(s,'handoff'):''}
      <div class="pl-speaker">${G.face('sofia',58)}<div><h3>Sofia Reyes</h3><div class="muted">Head of Product</div></div></div>
      ${index===1&&p.read?.note?`<div class="pl-context"><small>${p.read.ai?'AI review':'Guided review'}</small><p>${esc(p.read.note)}</p></div>`:''}
      <p class="pl-line">${index===1?q1:q2}</p>
      ${finished?`<div class="pl-said"><span class="eyebrow">Your response</span><p>${esc(said(s,'reply'))}</p></div>
       ${reaction(s,'reply')}${p.responses.reply?.ai?'<p class="pl-sub">'+esc(pitchReply(s))+'</p>':'<p class="pl-sub"></p>'}${action('finish','',ic('award')+' See how the week went','btn')}`:
        answerBox(s,index===1?'handoff':'reply',entries)}
      <details class="pl-fold"><summary>Check your submitted brief</summary>${preview(s)}<div class="pl-facts">${p.sources.map(k=>`<div><span>${esc(s.ev[k].title)}</span>${esc(s.ev[k].body)}</div>`).join('')}</div></details>
      </div>`;
  }
  // Use Friday minutes from midnight. Each slot belongs to one reviewer.
  // Support has a finite block of reserved time ending at doors. The duty
  // lead takes any overflow after doors. Future checks are estimates only.
  const nightTime=t=>(Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+' PM';
  function reviewSchedule({support,rollback,reserved,dupes,ok,decided}){
    const dispatch=19*60+40,cutoff=20*60,minutes=5,ready=dispatch+rollback;
    const block=(owner,start)=>({owner,start,end:start+minutes});
    const perPerson=(cutoff-dispatch)/minutes;
    const slots=Array.from({length:support},(_,i)=>{
      const lane=Math.floor(i/perPerson);
      return block(lane?'Support rep '+(lane+1):'Camila',cutoff-(i%perPerson+1)*minutes);
    });
    // HQ and the drill reserve at most one handoff each, never two
    // simultaneous engineers. Prep runs first, even beyond the cutoff.
    const engineer=Array.from({length:reserved},(_,i)=>block('Daniel',ready+i*minutes));
    const byEight=engineer.filter(b=>b.end<=cutoff);
    const available=[...slots,...byEight].sort((a,b)=>a.end-b.end);
    const overflow=Array.from({length:dupes},(_,i)=>block('Camila',cutoff+i*minutes));
    const ordered=[...available,...overflow,...engineer.filter(b=>b.end>cutoff)].sort((a,b)=>a.end-b.end);
    const assigned=ok?ordered.slice(0,dupes).map((b,i)=>({...b,buyer:i+1,complete:b.end<=cutoff})):[];
    const closed=assigned.filter(b=>b.complete).length;
    const pending=assigned.filter(b=>!b.complete);
    const eta=pending.at(-1)?.end??null;
    const readyTime=nightTime(ready);
    const handoff=reserved?' Daniel can finish '+byEight.length+' of '+reserved+' reserved checks by 8 PM.':'';
    const timeNote=(dupes?'Daniel starts rollback prep at 7:40 PM. Ready at '+readyTime+'.':'A 7:40 PM start would put rollback readiness at '+readyTime+'.')+handoff;
    const estimate=!dupes?'':!decided?'Six duplicate charges await dispatch.':!ok?
      'Six reviews are unassigned. No estimate until Camila has a safe order.':
      eta?'Estimated finish · '+nightTime(eta)+'. '+[...new Set(pending.map(b=>b.owner))].join(' and ')+' on follow-up.':
      'Last review completed at '+nightTime(assigned.at(-1).end)+'.';
    return {dispatch,cutoff,minutes,support,ready,readyTime,reserved,engineer,available,assigned,closed,eta,estimate,timeNote,
      freed:byEight.length,capacity:available.length};
  }
  // The product result and the player's process grade are separate. A
  // reconciled event never earns a second sale or another platform fee.
  function productGoal(tracking,paid,logged,dupes,open,ok){
    const starts=2000,targetRate=75,targetOrders=starts*targetRate/100,unitFee=4;
    const gapOrders=Math.max(0,targetOrders-paid),gapFees=gapOrders*unitFee,missingEvents=paid-logged;
    const fees=paid*unitFee,rate=paid*100/starts,baselineFees=targetOrders*unitFee;
    const money=v=>'$'+v.toLocaleString('en-US');
    const report=tracking?
      missingEvents+' unmatched events against a goal of zero. Paid orders held at 1,500 and weekly fees stayed at $6,000.':
      rate+'% of 2,000 starts converted. The longer-term aim is 75%. '+gapOrders+' orders and '+money(gapFees)+' in fees short of '+money(baselineFees)+'.';
    const next=tracking?(missingEvents?
      'Daniel should match the missing events to settled orders. Camila should verify receipts before the next daily check.':
      'Daniel should match tomorrow’s app events to Finance’s paid orders and flag any mismatch.'):
      dupes&&open?(ok?'Camila should finish the open charge reviews. ':'Pause the affected rollout and put Camila on the six charge reviews. ')+
        'Daniel should test repeat submissions before restarting.':
      dupes?'Daniel should rule out repeat charges before restarting. Compare the next 2,000 starts with this week’s paid orders.':
      paid===1200?'Daniel should reproduce the older-phone failure and test a repair. Val should keep assisted checkout available.':
      'Daniel should investigate the remaining failed attempts on older phones before replacing the working form.';
    return {kind:tracking?'tracking':'checkout',starts,paid,logged,rate,targetRate,targetOrders,gapOrders,gapFees,fees,unitFee,
      baselineFees,missingEvents,targetMissing:0,met:tracking?!missingEvents:!gapOrders,report,next};
  }
  // A priority starts sooner when placed higher. The staffing assumptions
  // here are mirrored on the sprint board before any choices are locked.
  function impact(s){
    const p=s.plan,work=jobs(p);
    const rank={},issues=[];
    let waste=0;
    work.forEach((j,i)=>{
      if(!feasible(j))return;
      if(rank[j.effect]!==undefined){
        waste+=j.days;issues.push('A repeated task used '+j.days+' day'+(j.days===1?'':'s')+' without adding coverage.');return;
      }
      rank[j.effect]=i;
      if((s.variant&&['pay','rollback'].includes(j.effect))||(!s.variant&&j.effect==='count')){
        waste+=j.days;
        issues.push(s.variant?'The payment form already worked. Changing it consumed '+j.days+' team-days.':'Events already matched paid orders. The tracking patch consumed '+j.days+' team-days.');
      }
    });
    const has=k=>rank[k]!==undefined,idx=k=>rank[k]??3;
    if(!s.variant&&has('rollback')&&has('pay')){
      const days=work[rank.rollback].days;waste+=days;
      issues.push('The patch replaced your rollback in the same release. That overlap cost '+days+' days.');
    }
    const pay=has('pay'),restore=has('rollback')&&!pay,tracking=has('count');
    const delivery=idx(s.variant?'count':restore?'rollback':'pay');
    const lead=has('learn')&&idx('learn')<delivery;
    const lessons=has('learn')?3-idx('learn'):0;
    const triage=has('triage');
    const queue=has('pilot')&&p.handoff==='clarify';
    const visits=s.city?.visits||{},visited=k=>!!visits[k]?.good,pick=s.crisis?.pick;
    const cap=(x,max)=>Math.max(0,Math.min(x,max));
    // Paid and event numbers are snapshots before the dispatch. An early
    // interview salvages some attempts in a delayed technical release.
    const paid=s.variant?1500:pay||restore?(restore?1460:1480)-delivery*25+(lead?15:0):1200;
    const logged=s.variant&&!tracking?1200:paid;
    const dupes=!s.variant&&pay?6:0;
    const env=typeof Company!=='undefined'?Company.effects(s):{};
    const extra=k=>Number(env?.[k])||0;
    const bugs=cap((triage?(idx('triage')===2?1:0):2)+extra('bugs'),3);
    const prep=cap(32+delivery*4+5*bugs-(triage?7:0)-(p.owner==='daniel'?6:0)+extra('rollback'),90);
    const rollback=cap(prep-(pick==='bench'?10:0)-(visited('hq')?5:0),90);
    const expected=s.variant?(tracking?'monitor':'reconcile'):restore?'monitor':pay?'stop':'fix';
    const ok=p.friday===expected,decided=!!p.friday;
    const support=cap(1+(has('care')?7-idx('care'):0)+(pick==='cover'?2:pick==='delegate'?1:pick==='skip'?-1:0)+(visited('support')?1:0)+extra('recovery'),14);
    const reserved=dupes&&p.owner==='daniel'?Math.min(14-support,Number(pick==='bench')+Number(visited('hq')),Math.floor((prep-rollback)/5)):0;
    const schedule=reviewSchedule({support,rollback,reserved,dupes,ok,decided});
    const {capacity:recovery,freed,closed:closures}=schedule,open=dupes-closures;
    const goal=productGoal(!!s.variant,paid,logged,dupes,open,ok),feeDelta=goal.fees-goal.baselineFees;
    // Support's earlier triage reduces the routine queue before dispatch.
    // Daniel's Friday handoff cannot also clear routine inbox work.
    const backlog=cap(14-support*2-(lead?2:0)-(has('audit')?3:0)-(decided&&ok&&!dupes?2:0)+(s.variant&&tracking?delivery*2:0)+extra('backlog'),24);
    const wait=cap((queue?6+3*idx('pilot'):24)-(visited('club')?4:0)+(pick==='skip'?3:0)+(decided&&!ok?8:0)+Math.ceil(backlog/4)-(has('audit')?2:0)+extra('wait'),60);
    const coverage=has('care')||recovery>=3;
    const releaseNote=delivery>0&&delivery<3?(s.variant?'Late tracking added '+(delivery*2)+' support cases before opening.':
      'Shipping in slot '+(delivery+1)+' cost '+(25*delivery)+' early orders.'+(lead?' Interviews recovered 15 of them.':'')):'';
    const impactHeadline=waste?'Rework consumed '+waste+' team-days.':
      open&&decided?open+' of 6 charge reviews still open.':
      wait>=25?'A '+wait+'-minute wait at Mirage.':
      (queue?'A dedicated list':'The main line')+' gets guests in after '+wait+' minutes.';
    const summary=impactHeadline+' '+backlog+' routine case'+(backlog===1?'':'s')+' pending. '+bugs+' urgent bug'+(bugs===1?'':'s')+' still open.';
    const rows=[
      {title:'Platform fees',detail:paid.toLocaleString('en-US')+' paid orders × $4 = $'+goal.fees.toLocaleString('en-US')+' in fees. '+goal.report+' '+releaseNote},
      {title:'Mirage door',detail:(queue?'A separate pilot line ran in slot '+(rank.pilot+1)+'. ':has('pilot')?'The unconfirmed pilot stayed closed. ':'Staff used one line. ')+wait+' min wait.'+(visited('club')?' Val’s rehearsal saved four minutes.':'')},
      {title:'Buyer support',detail:support+' Support slot'+(support===1?'':'s')+' by 8 PM. '+(dupes&&decided?closures+' of 6 reviewed across both teams. '+open+' pending. '+schedule.estimate+' ':'')+backlog+' routine cases pending.'+(visited('support')?' Rehearsal added one slot.':'')},
      {title:'Engineering',detail:bugs+' urgent bug'+(bugs===1?'':'s')+' still open. '+rollback+' min to prepare rollback. '+schedule.timeNote+(visited('hq')?' HQ protected five minutes.':'')+(pick==='bench'?' The drill saved up to ten minutes.':'')},
      {title:'Discovery',detail:lessons?lessons+' buyer interview'+(lessons===1?'':'s')+' completed.'+(lead?' An early finding reduced the support queue.':' Findings cover the next release.'):'The team shipped without a new interview.'}
    ];
    if(env?.summary)rows.push({title:'Company decisions',detail:String(env.summary)});
    if(issues.length)rows.unshift({title:'Avoidable work',detail:issues.join(' ')});
    return {summary,rows,paid,logged,dupes,feeDelta,wait,backlog,closures,open,recovery,rollback,freed,goal,schedule,insights:lessons,bugs,waste,issues,coverage,queue,expected,ok,delivery,releaseNote};
  }
  function followup(s) {
    const p=s.plan;
    const effects=impact(s),{paid,logged,dupes,expected,ok,queue:host}=effects;
    const recovered=!s.variant&&expected==='monitor';
    const opening = host?'We’re trying that separate list tonight. Before I open the doors, tell me where we stand with these payments.':'My staff go on shift in twenty minutes. What should I tell them about tickets on older phones?';
    const a={
      expand:['Expand to every venue. The dashboard is our source of truth.'],
      reconcile:['Keep checkout open. Repair the missing events and verify delivery with support.'],
      stop:['Pause the affected rollout. Ask Daniel to investigate double charges and support to contact the buyers.'],
      monitor:[recovered?'Keep the previous checkout live and monitor failed attempts. Verify receipts before rolling out another form.':'Keep the repaired reporting live. Recheck receipts and tell Marcus there was no lift in orders.'],
      fix:['Offer assisted checkout now. Get Daniel to prioritize the failing payment form on older phones.']
    };

    const why={
      stop:'Conversion rose from 60% to '+(paid/20)+'%. Six buyers were charged twice. Pause the release and assign a person to check the charges and contact buyers.',
      fix:'Only 1,200 of 2,000 starts converted. The ledger and dashboard agree. A reporting patch cannot recover blocked buyers.',
      monitor:recovered?'Rolling back recovered '+(paid-1200)+' orders without a duplicate charge. The rate is '+(paid/20)+'% against a 75% baseline. Check failed attempts before deploying a replacement.':'Both records now show 1,500 orders. Correcting tracking restored visibility. Order volume stayed flat, so there is no revenue lift to claim.',
      reconcile:'The ledger shows 1,500 valid orders and the app recorded 1,200. Keep the working payment path open while the 300 missing events are reconciled.'
    }[expected];
    return {a,expected,opening,why,paid,logged,dupes,ok,host,impact:effects};
  }
  function friday(s){
    const {a,opening,paid,logged,dupes,host}=followup(s);
    return `<div class="pl-friday"><div class="pl-scene"><div><div class="eyebrow">Friday · 7:40 PM · Mirage</div><h1 tabindex="-1">Before doors open</h1><p><strong>Val Santos</strong> &nbsp; “${opening}”</p></div></div>
     <div class="pl-week"><section><h2>Mobile orders</h2><p class="pl-sub">The latest 2,000 starts, after your decisions. Before the incident, 1,500 of 2,000 became paid orders.</p>
     <div class="pl-facts">${[['Settled orders',paid],['Purchase events',logged],['Duplicate charges',dupes]].map(([k,v])=>`<div><span>${k}</span><strong>${v.toLocaleString('en-US')}</strong></div>`).join('')}</div>
     <div class="pl-shipped"><h3>What happened this week</h3>${jobs(s.plan).map(j=>`<p><strong>${esc(j.title)}</strong> ${esc(j.effect==='pilot'&&!host&&feasible(j)?'The team prepared a test, but unclear commitments kept it off the door tonight.':observed(j))}</p>`).join('')}</div></section>
     <section><h2>What do you do now?</h2>${answerBox(s,'friday',Object.entries(a).map(([k,r])=>[k,r[0]]))}</section></div></div>`;
  }
  // Keep the score and feedback on the same branch. A daily review can be
  // well timed and still miss the incident if the trigger watches another risk.
  function outcomeSkill(p,read,main,mainFirst,outcome,metric,guard){
    const trade=outcome.impact, personal=targetReview(p,read,trade.goal);
    const schedule={daily:'daily starting Tuesday',fri:'on Friday afternoon',next:'the Monday after launch',quarter:'at the end of the quarter'};
    const measure=p.metric==='mine'?'your target':measures[p.metric]?.[0].toLowerCase();
    const grade=(n,review,todo)=>{
      const plan=measure?`You planned to check ${measure} ${schedule[p.date]}. `:'';
      const because=`${plan}${review} ${trade.goal.report}${personal?' '+personal.report:''}`;
      return {label:'Own outcomes',n,because,todo,review};
    };
    const watch=main==='count'?
      'Match settled orders to purchase events by order ID. If any paid order is unmatched, flag the report and ask Daniel to investigate.':
      'If a duplicate charge appears, pause the rollout and have Daniel investigate while Camila contacts the buyer.';
    if(!p.metric)return grade(0,'You did not choose a measure.',`Track ${measures[main][0].toLowerCase()} daily.`);
    if(!outcome.ok)return grade(1,'Friday’s instructions left the door team without a safe next step.',outcome.why);
    if(read.target===false)return grade(1,'The target needs a measurable improvement.',read.targetIssue||'Give the team a specific threshold to verify.');
    if(!metric)return grade(1,read.metric===main?'Your measure fits the incident, but the sprint has no workable response.':'This measure does not track the work you selected.',
      `Pair a task to ${projects[main][0].toLowerCase()} with a check on ${measures[main][0].toLowerCase()}.`);
    if(!guard){
      if(read.guard===false)return grade(1,'Your rule needs both a trigger and an action.',watch);
      const duplicates=p.stop==='pay'||p.stop==='mine'&&/duplicat|double[ -]?charg/i.test(p.limit);
      if(main==='count'&&duplicates)return grade(1,'A duplicate-charge rule misses unmatched purchases. A buyer can pay once and still have no purchase event in the app.',watch);
      if(main==='pay'&&read.stop==='count')return grade(1,'Matching event counts can hide a duplicate charge on a single order.',watch);
      return grade(1,'Your rule leaves the team without a trigger for this incident.',watch);
    }
    if(p.date==='quarter')return grade(1,'A quarter-end review comes too late to change this week’s release.','Start checking on Tuesday while the team can still act.');
    if(p.date==='fri'&&read.metric==='pilot')return grade(1,'Friday afternoon is before the door pilot begins.','Review wait times after the Friday-night pilot.');
    if(trade.open)return grade(2,'Some buyers still need a charge review.',trade.goal.next);
    if(read.metric!==main)return grade(2,'Your measure covers a second priority. Track the incident directly as well.',`Add a daily check on ${measures[main][0].toLowerCase()}.`);
    if(read.stop!==main)return grade(2,'Your rule covers a second risk. Agree on a trigger for the main incident too.',watch);
    if(p.date!=='daily')return grade(2,'A single review gives you fewer chances to respond during the week.','Check daily from Tuesday and agree on a response to the first warning.');
    if(!mainFirst)return grade(2,'Another project got the first slot this week.',`Lead with the work to ${projects[main][0].toLowerCase()} so the team can act on the first check.`);
    return grade(3,'Your measure, intervention and Friday response all address the incident.',personal?.test||'Compare similar time windows and check for unintended harm.');
  }
  function assessment(s){
    const p=s.plan, main=s.variant?'count':'pay', chosen=k=>works(p,k), cites=(...ks)=>ks.some(k=>p.sources.includes(k)), interview=Object.values(s.met||{}).some(Boolean);
    const read=p.read||p;
    const first=jobs(p)[0], mainFirst=first.effect===main||(!s.variant&&first.effect==='rollback');
    const fix=chosen(main)||(!s.variant&&chosen('rollback')), right=read.focus===main, repair=p.handoff==='clarify';
    const manual=s.variant&&chosen('audit')&&chosen('care')&&has(s,'ledger');
    const blocked=jobs(p).find(j=>problem(j));

    const revenue=p.reply===expectedPitch(s);
    const correctCash=(n,v)=>/^\d+(?:[.,]\d+)?$/.test(n.trim().replace(/^\$ */,'').trim()) && Number(n.replace(/^\$ */,'').trim().replace(',','.'))===v;
    const fee=correctCash(p.fee,4), margin=correctCash(p.contribution,2.5);
    const people=['venue','customer','tickets'].filter(k=>has(s,k));
    const customer=people.length>0, venue=has(s,'venue','tickets'), userAction=chosen('learn')||chosen('care')||(venue&&chosen('pilot'))||(fix&&has(s,'customer','tickets'));
    const grounded=checked(s)&&cites('ledger','tech');
    const alternate=read.focus==='pilot'&&chosen('pilot')&&venue&&cites('venue','tickets','sales');
    const cautious=read.focus==='open'&&!checked(s)&&chosen('learn')&&p.sources.length>0;
    const addressed=((fix||manual)&&(right||alternate||read.focus==='open'))||(cautious&&['learn','care','triage','audit'].includes(first.effect));
    const guard=read.guard!==false&&(read.stop===main||read.stop==='care'||(read.stop==='pilot'&&chosen('pilot'))||read.stop==='pay'&&chosen('rollback'));
    const metric=read.target!==false&&(read.metric===main&&(fix||manual)||read.metric==='pilot'&&chosen('pilot')&&venue||read.metric==='care'&&chosen('care'));
    const outcome=followup(s),trade=outcome.impact;
    const avoidable=trade.waste>0;
    const short=outcome.ok&&trade.open>=4;
    const thin=trade.wait>=25&&trade.backlog>=8;
    const unstaffed=short||thin;
    const safeReply=p.handoff!=='commit';
    const level=(a,b,c)=>!a?0:!b?1:c?3:2;
    const scores=[];
    const row=(label,n,because,todo)=>scores.push({label,n,because,todo});
    row('Understand users',level(customer||chosen('learn')||has(s,'test','sales'),customer&&userAction,(trade.insights>0||trade.coverage||trade.queue)&&people.length>=2&&cites('venue','customer','tickets')&&has(s,'test')),
      customer?`You checked ${people.map(k=>({customer:'Camila’s account',venue:'Val’s needs',tickets:'support cases'})[k]).join(' and ')}. ${userAction?'Your plan includes a response.':'The link to your proposed work is missing.'}`:'Your plan lacks a buyer or host account of what happened.',
      !customer?'Ask Camila for a specific incident and Val about how her door staff handles the line.':!userAction?'Tie one task to an observed problem, then verify the fix with the person affected.':!has(s,'test')?'Try the purchase and refund yourself before generalizing from interviews.':'Return to a buyer after the change to check what improved.');
    const facts=s.variant?'Payments stayed at 1,500. The 300-event shortfall is a tracking gap.':'Settled orders fell from 1,500 to 1,200. The difference is $1,200 in weekly fees before refunds.';
    row('Use evidence',level(p.sources.length||fee||has(s,'ledger','tech','funnel'),fee&&margin&&revenue&&(grounded||cautious||alternate),grounded&&has(s,'test','model')&&has(s,'ledger')&&has(s,'tech')&&cites('ledger')&&revenue),
      `${fee&&margin?'You separated fee revenue from contribution.':'Each $44 purchase yields $4 in fees and $2.50 after variable costs.'} ${facts}`,
      !fee||!margin?'Trace the $40 payout and $1.50 variable cost in Finance’s memo.':!revenue?pitchReply(s):!grounded?'Attach a direct check of the transaction record or technical cause.':'Keep checking app events against independent payment records.');
    row('Set direction',level(p.order.length, !avoidable&&addressed&&(grounded||cautious||alternate),mainFirst&&right&&has(s,'goal')&&has(s,'ledger')&&cites('ledger','tech')),
      `You put “${first.title}” first. ${fix?'Your plan covers the underlying failure.':manual?'You’re protecting buyers with a manual reconciliation while the tracking gap stays open.':cautious?'You bought time to verify the problem.':'The source of the incident stays unresolved.'}`,
      avoidable?trade.issues[0]+' Use the freed time to protect an unmet need.':!checked(s)?'Verify the gap with Daniel or Finance before writing a release plan.':!fix?`Make room to ${projects[main][0].toLowerCase()}. What will you defer?`:!right&&!alternate?'Adjust your lead claim to fit the evidence you collected.':'Link the trade-off to Marcus’s fee target and say when you will revisit deferred work.');
    row('Lead delivery',level(p.order.length,p.owner==='daniel'&&safeReply&&!blocked&&!unstaffed,has(s,'bugs','tech')&&has(s,'authority','roles')&&guard&&repair),
      `You allocated ${load(p)} of 10 days. ${trade.summary} ${p.owner==='daniel'?'Daniel owns technical rollback.':'You assigned rollback outside engineering.'} ${!safeReply?'A 15-day commitment exceeds this week’s capacity.':''}`,
      blocked?problem(blocked):unstaffed?short?'Prepare more charge reviews with Support before Friday.':'Serve one queue directly or line up more standby help. The door and inbox both backed up.':p.owner!=='daniel'?'Confirm the release owner in the team charter. Daniel controls technical rollback.':!safeReply?'Never confirm an external timeline without checking capacity and getting approval.':'Agree on one failure test with engineering before release.');
    const unsafe=s.alerts?.some(a=>a.state==='unsafe'),missed=s.alerts?.some(a=>a.state==='missed');
    const warning=unsafe?'An unsafe answer to an urgent request remains uncorrected. This limits alignment to 1. ':missed?'A teammate missed a decision deadline waiting for your reply. This limits alignment to 2. ':'';
    row('Align people',level(s.vip!=='open'||interview||repair||unsafe||missed,!unsafe&&repair&&(interview||has(s,'authority','roles','sales')),!missed&&['repaired','held'].includes(s.vip)&&has(s,'venue')&&has(s,'roles','authority')),
      `${warning}${s.vip==='promised'?'You initially promised an unapproved date. ':s.vip==='repaired'?'You corrected a commitment before the meeting. ':''}${handoffs(s)[p.handoff][1]}`,
      unsafe?'Correct the unsafe instruction with the person affected and confirm the revised action.':missed?'Acknowledge urgent requests before the deadline. Give a safe interim action and a follow-up time.':!repair?'Say who approves dates and get both sides to confirm the same scope.':!interview?'Check your plan with a teammate before presenting.':'Put the next check-in in writing so the new expectation survives the meeting.');
    scores.push(outcomeSkill(p,read,main,mainFirst,outcome,metric,guard));
    const consequence=outcome.why+' '+trade.summary+' '+(chosen('care')?'Support has time reserved for customer follow-up. ':'')+(chosen('pilot')&&repair?'Val gets a separate line pilot. Check wait times after the show.':!repair?'Mirage asks why the promised reservation system is missing.':'Val knows that full VIP has no approved date.');return {scores,consequence};
  }
  function summary(s){
    const {scores,consequence}=assessment(s);
    const ready=scores.filter(r=>r.n>=2).length;
    const rating=['Missing','Needs practice','Meets the standard','Strong evidence'];
    return `<div class="pl-head"><div><div class="eyebrow">Level 01 &nbsp;/&nbsp; Friday debrief</div><h1 tabindex="-1">${ready===6?'Brief accepted':ready>=4?'Revise the brief':'Back to discovery'}</h1></div><div class="pl-tag">${ic('award')} ${ready} / 6 skills met</div></div>
      <div class="pl-result">${G.face('sofia',56)}<div><h3>Sofia’s week in review</h3><p>${esc(consequence)}</p></div></div>
      ${reaction(s,'friday')}
      <div class="pl-footer pl-results-actions">${action('export','',ic('download')+' Save work sample','btn ghost')}${action('replay','',ic('refresh')+' Replay level','btn')}</div>
      <h2>Decision review</h2><p class="pl-sub">Each skill needs at least 2 out of 3. ${s.independent?'Independent mode kept automatic hints off. You could ask for advice.':'Coached practice includes prompts. Try the other case with automatic hints off.'} Open any skill to see the evidence.</p>
      <div class="pl-scores">${scores.map(({label,n,because,todo})=>`
        <details class="pl-score ${n<2?'pl-low':''}"><summary><span class="pl-badge">${n}/3</span><span><strong>${label}</strong><small>${rating[n]}</small></span>${ic('plus',16)}</summary>
          <p>${esc(because)}</p><p><strong>Try next</strong> &nbsp;${esc(todo)}</p></details>`).join('')}</div>
      <details class="pl-fold"><summary>Your original brief & responses</summary>${preview(s)}
        <div class="pl-facts"><div><span>Message to sales</span>${esc(said(s,'handoff'))}</div><div><span>Revenue update</span>${esc(said(s,'reply'))}</div><div><span>Friday decision</span>${esc(said(s,'friday'))}</div></div></details>
      ${s.plan.read?'<p class="pl-fine">Read as · '+['focus','metric','stop'].map((k,i)=>['Diagnosis','Measure','Guard'][i]+' — '+esc(targetLabels[s.plan.read[k]]||s.plan.read[k])).join(' · ')+'</p>':''}
      <p class="pl-fine">Save a text copy of your simulated work before replaying. The next run changes the underlying case.</p>`;
  }
  function download(s){
    const p=s.plan,{scores,consequence}=assessment(s);
    const decision=k=>[said(s,k),p.words[k]?'Interpreted as '+typeOptions[k][p[k]]:'',p.responses[k]?.text||''].filter(Boolean).join('\n');
    const history=s.assistant?.history;
    const uses=mode=>(mode==='AI'?s.assistant.usedAI:s.assistant.usedGuided)??history.filter(h=>h?.mode===mode).length;
    const file=['LAUNCH CITY  /  SIMULATED WORK SAMPLE',...(typeof Debrief==='undefined'?[]:Debrief.exportLines(s)),'Afterglow • Week '+(s.company?.week||1)+' PM brief • '+s.player,'This is a fictional practice exercise. '+(s.independent?'Independent run.':'Coached run.'),
      ...(Array.isArray(history)?[`Work assistant • AI uses ${uses('AI')} • Guided tools ${uses('Guided')}`]:[]),'',lead(p),'', 'SOURCES',
      ...p.sources.map(k=>s.ev[k].source+' • '+s.ev[k].title+'\n'+s.ev[k].body),...(!p.sources.length?['None attached']:[]),'',
      ...(s.sheetSummary?['WORKBOOK',s.sheetSummary,'']:[]),
      'PRIORITIES  /  '+load(p)+' of 10 days',...jobs(p).map((j,i)=>[`${i+1}. ${j.title} • ${j.days}d • ${ownerNames[j.owner]}`,j.details,j.tradeoff?'Trade-off • '+j.tradeoff:'',j.issue?'Issue • '+j.issue:'','Scope • '+effects[j.effect],observed(j)].filter(Boolean).join('\n')),
      'Deferred work • '+['Full VIP',...deferred(p)].join(', '),'',p.rationale,'',
      'RELEASE AGREEMENT',outcomeLabel(p),stopLabel(p),slots[p.date],roles[p.owner]+' owns technical rollback.',
      'Per kept order • revenue '+(p.fee||'unverified')+', contribution '+(p.contribution||'unverified'),'',
      'NOON DEFENSE',decision('handoff'),decision('reply'),'','FRIDAY DECISION',decision('friday'),'','WEEK-END CONSEQUENCES',consequence,'',
      ...(s.sense&&typeof Sense!=='undefined'?['PRODUCT SENSE LAB',Sense.exportText(s),s.prototype?Prototype.exportText(s):'','']:[]),
      'TIME-SENSITIVE REQUESTS',...(s.alerts||[]).map(t=>[t.k[0].toUpperCase()+t.k.slice(1)+' • '+t.state,t.text,t.message||'No substantive reply'].join('\n')),'',
      'TEAM FEEDBACK',...Object.entries(s.culture?.people||{}).map(([id,x])=>[id[0].toUpperCase()+id.slice(1)+' • '+x.mood+' • Trust '+x.trust+' • Rapport '+x.score+'/100',x.why,x.rows?.at(-1)?.reason].filter(Boolean).join('\n')),
      'Rapport is a fictional relationship signal. It does not rate personality or determine the six skills.','','COACHING NOTES',
      ...scores.map(r=>r.label+'  ('+r.n+'/3)\n'+r.because+'\n'+r.todo+'\n'),'Ratings use simulated actions and decisions. They do not certify job readiness.'].join('\n');
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([file],{type:'text/plain;charset=utf-8'}));
    link.href=url;link.download='Launch-City-Week-'+(Number(s.company?.week)||1)+'.txt';document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  // Keep one action/assessment engine for the board, calls and legacy saves.
  const sceneAPI={
    impact,nightTime,interpret,commitReadback,readTask,targetCheck,targetNote,getJob,jobs,works,projects,measures,diagnosis,stops,roles,slots,ownerNames,esc,
    action,jobForm,preview,act,readBrief,top,sources,assistant,feasible,problem,
    focus,measuresView,priorities,init,customText,issue,effects,followup,deliver,
    sendDecision,said,actor,reaction,handOffs:handoffs,pitches,observed,assessment,summary
  };
  function sceneLine(s){
    init(s);
    if(s.phase==='play')return typeof Sprint==='undefined'?null:Sprint.line(s,sceneAPI);
    if(typeof OnCall==='undefined')return null;
    if(s.phase==='done'&&typeof Debrief!=='undefined')return Debrief.line(s,sceneAPI);
    if(s.phase==='done')return ['val',s.plan.responses.friday?.text||OnCall.outcome(s,sceneAPI).text];
    return OnCall.line(s,sceneAPI);
  }
  function view(s){
    const p=init(s);
    current=s;
    if(s.phase==='play'&&typeof Sprint!=='undefined')
      return '<div class="pl-root sp-board">'+Sprint.view(s,sceneAPI)+'</div>';
    if(typeof OnCall!=='undefined'){
      if(s.phase==='defense'||s.phase==='friday')return OnCall.view(s,sceneAPI);
      if(s.phase==='done'&&typeof Flow!=='undefined')return Flow.finish(s,sceneAPI);
    }
    let content='';
    if(s.phase==='done')content=summary(s);
    else if(s.phase==='friday')content=friday(s);
    else if(s.phase==='defense')content=conversation(s);
    else content=draftHeader(s)+[focus,priorities,measuresView,state=>preview(state,true)][p.step](s)+footer(s);
    return '<div class="pl-root">'+content+'</div>';
  }
  const warn=msg=>{G.toast(msg);return false};
  function act(a,id,s){
    if(s.independent&&(['plan-handoff','plan-pitch','plan-friday'].includes(a)||(['plan-focus','plan-metric'].includes(a)&&id!=='mine')))return false;
    const p=init(s);
    if(a.startsWith('sprint-'))return s.phase==='play'&&typeof Sprint!=='undefined'?Sprint.act(a,id,s,sceneAPI):false;
    if(a.startsWith('live-'))return (s.phase==='defense'||s.phase==='friday')&&typeof OnCall!=='undefined'?OnCall.act(a,id,s,sceneAPI):false;
    if(s.phase==='done'){
      if(a==='plan-export'){download(s);return false}
      if(a==='plan-replay')G.go('restart');
      return;
    }
    if(s.phase==='friday'){
      if(a==='plan-speak'&&id==='friday')return sendDecision(s,id);
      if(a==='plan-friday'&&Object.hasOwn(followup(s).a,id))sendPreset(s,'friday',followup(s).a[id][0]);
      return;
    }
    if(s.phase==='defense'){
      if(a==='plan-speak'&&((!p.handoff&&id==='handoff')||(p.handoff&&!p.reply&&id==='reply')))return sendDecision(s,id);
      if(a==='plan-handoff'&&Object.hasOwn(handoffs(s),id)&&!p.handoff)sendPreset(s,'handoff',handoffs(s)[id][0]);
      else if(a==='plan-pitch'&&p.handoff&&Object.hasOwn(pitches,id)&&!p.reply)sendPreset(s,'reply',pitches[id]);
      else if(a==='plan-finish'&&p.handoff&&p.reply)s.phase='friday';
      top();return;
    }
    if(['plan-newjob','plan-editjob','plan-import'].includes(a)){
      if(p.draft)return false;
      if(a!=='plan-editjob'&&p.order.length===3)return warn('Remove a priority before adding another.');
      if(a!=='plan-editjob'&&load(p)>=10)return warn('Free up at least one team-day.');
      if(a==='plan-editjob'&&p.custom[id])p.draft={...newJob(p.custom[id]),edit:id};
      else if(a==='plan-import'&&boardIssues(s)[id])p.draft=newJob(boardIssues(s)[id]);
      else p.draft=newJob();
      requestAnimationFrame(()=>document.querySelector('.pl-builder input')?.focus());
      return;
    }
    if(a==='plan-canceljob'){delete p.draft;return}
    if(a==='plan-savejob')return saveJob(s);
    if(['plan-focus','plan-item','plan-source','plan-metric','plan-promote'].includes(a)){
      const src=document.querySelector('.pl-sources'), before=src?.scrollTop||0;
      const opened=src?[...src.querySelectorAll('details')].map(e=>e.open):[];
      const previous=document.activeElement;
      const onControl=previous?.dataset?.a===a && previous.dataset.id===id;
      requestAnimationFrame(()=>{
        const list=document.querySelector('.pl-sources');
        if(list){
          list.querySelectorAll('details').forEach((e,i)=>e.open=!!opened[i]);
          list.scrollTop=before;
        }
        if(onControl) Array.from(document.querySelectorAll('.pl-root button')).find(btn=>btn.dataset.a===a && btn.dataset.id===id)?.focus({preventScroll:true});
      });
    }
    switch (a) {
      case 'plan-tools':
        if(id==='chat')s.contact='';
        if(id==='chat'||id==='hub')G.go(id);else{s.tool=id==='desk'?'':id;G.go('desk')}
        top();break;
      case 'plan-step':
        if(s.page!=='plan')G.go('plan');
        if(sections[Number(id)])p.step=Number(id);
        top();break;
      case 'plan-next': {
        const q=issue(s);
        if(q&&p.step===q[0])return warn(q[1]);
        p.step=Math.min(3,p.step+1);top();break;
      }
      case 'plan-focus':if(diagnosis[id]||id==='mine')p.focus=id;break;
      case 'plan-source':{
        const index=p.sources.indexOf(id);
        if(index>=0)p.sources.splice(index,1);
        else if(p.sources.length>=3)return warn('Remove one source before attaching another.');
        else if(s.ev[id])p.sources.push(id);
        break;
      }
      case 'plan-item':{
        if(p.draft||(!projects[id]&&!p.custom[id]))return false;
        const index=p.order.indexOf(id);
        if(index>=0){p.order.splice(index,1);delete p.custom[id];}
        else if(p.order.length>=3)return warn('Your list has three priorities. Remove one to swap.');
        else if(load(p)+projects[id][1]>10)return warn('That exceeds ten team-days. Reduce scope first.');
        else p.order.push(id);
        break;
      }
      case 'plan-promote': {
        const i=p.order.indexOf(id);
        if(i>0)[p.order[i],p.order[i-1]]=[p.order[i-1],p.order[i]];
        break;
      }
      case 'plan-metric':if(measures[id]||id==='mine')p.metric=id;break;
      case 'plan-submit':{
        const q=issue(s);
        if(q){p.step=q[0];top();G.toast(q[1]);break}
        if(p.step!==3)return false;
        return readBrief(s);
      }
    }
  }
  document.addEventListener('input',e=>{
    if(!current)return;
    const {pl:k,job,reply}=e.target.dataset||{},p=current.plan,v=e.target.value;
    if(reply&&Object.hasOwn(typeOptions,reply)&&['defense','friday'].includes(current.phase)){
      p.typing[reply]=v;
      const hint=document.querySelector('[data-readback="'+reply+'"]');
      if(hint){const result=interpret(reply,v);hint.textContent=(result.code?'Heard · ':'')+result.preview;hint.classList.toggle('oc-understood',!!result.code)}
      G.save();return
    }
    if(current.phase!=='play')return;
    if(job&&p.draft&&Object.hasOwn(p.draft,job)){p.draft[job]=v;refreshScope(p.draft);G.save();return}
    if(stepFields.includes(k)) {
      p[k]=v;
      if(k==='statement'||k==='target'){
        const field=k==='statement'?'focus':'metric';
        p[field]=v.trim()?'mine':'';
        const note=document.querySelector(k==='statement'?'#pl-diagnosis-note':'#pl-target-note');
        if(note)note.textContent=k==='target'?targetNote(v):v.trim()?'Your wording is in the brief.':'Describe your call in your own words.';
        document.querySelectorAll(`.pl-root [data-a="plan-${field}"][aria-pressed=true]`).forEach(el=>{
          el.setAttribute('aria-pressed','false');
          el.querySelector('.pl-radio').textContent='';
        });
      }
      G.save();
    }
  });
  document.addEventListener('change',e=>{
    const {pl:k,job}=e.target.dataset||{};
    if(!current||current.phase!=='play')return;
    const p=current.plan;
    if(job&&p.draft&&Object.hasOwn(p.draft,job)){p.draft[job]=e.target.value;refreshScope(p.draft);G.save();return}
    if(selectFields.includes(k)) {
      const prev=p[k];
      p[k]=e.target.value;
      G.save();
      if(k==='stop'&&(p.stop==='mine'||prev==='mine')){
        G.render();
        document.querySelector(p.stop==='mine'?'[data-pl="limit"]':'[data-pl="stop"]')?.focus();
      }
    }
  });
  window.Plan={sceneAPI,replayTools:{followup,actor,said,fridayLabels:typeOptions.friday,resolveDecision,interpret,commitReadback},view,act,line:sceneLine,report:assessment,assessment,context:projection,assistant,paste};
})();


