/* Monday. Build the plan on the board, then take it to the team. */
const Sprint=(()=>{
  'use strict'
  const icon=(n,size=17)=>G.icon(n,size)
  const esc=t=>G.esc(String(t??''))
  const btn=(a,id,t,c='',attrs='')=>'<button type="button" class="'+c+'" data-a="sprint-'+a+'" data-id="'+esc(id)+'" '+attrs+'>'+t+'</button>'
  const label=(name)=>'aria-label="'+esc(name)+'" title="'+esc(name)+'"'
  const art={pay:'phone',count:'chart',learn:'users',pilot:'ticket',care:'support',triage:'list',rollback:'refresh',audit:'docs',other:'bolt'}
  const list=s=>(s.issues||s.desk?.issues||[]).filter(j=>j?.title)
  const load=(p,a)=>a.jobs(p).reduce((n,j)=>n+j.days,0)
  const panels=['work','evidence','release']
  const valid=t=>new Set((t||'').toLowerCase().match(/[\p{L}\p{N}]+/gu)).size>=3
  const status=(p,a)=>({
    work:p.order.length===3&&!p.draft&&load(p,a)<=10,
    evidence:!!p.focus&&(p.focus!=='mine'||valid(p.statement)),
    release:!!(p.metric&&p.stop&&p.date&&p.owner)&&(p.metric!=='mine'||valid(p.target))&&(p.stop!=='mine'||valid(p.limit))
  })
  const cue=name=>G.cue?.(name)
  let current=null,drag=null
  const line=()=>['sofia','We have ten team days. Which three things can we take on?']
  function panel(p){return p.draft?'work':panels.includes(p.panel)?p.panel:'work'}
  const ordinal=i=>'0'+(i+1)
  const rank=i=>'sp-r'+i
  function capacity(p,a){
    let used=load(p,a),cells=''
    a.jobs(p).forEach((j,i)=>{cells+=('<b class="'+rank(i)+'"></b>').repeat(j.days)})
    return '<div class="sp-cap"><div class="sp-captext"><span>Team-days</span><strong aria-live="polite">'+used+' / 10</strong></div><div class="sp-bars" role="meter" aria-valuenow="'+used+'" aria-valuemin="0" aria-valuemax="10" aria-label="Team-days committed">'+cells+'<b></b>'.repeat(Math.max(0,10-used))+'</div></div>'
  }
  function shelf(s,a){
    const p=s.plan, issues=list(s), free=10-load(p,a), full=p.order.length>=3
    if(p.draft)return a.jobForm(s)
    const blocks=Object.entries(a.projects).map(([k,[title,days,detail]])=>{
      const i=p.order.indexOf(k),on=i!==-1,over=days>free
      const desc=on?'Remove '+title:full?'Remove a priority to make room for '+title:over?'Free up '+(days-free)+' more team-days for '+title:'Add '+title
      return btn('item',k,
        '<i>'+icon(art[k],18)+'</i><span>'+esc(title)+'</span><small>'+days+'d</small><b>'+(on?ordinal(i):icon('plus',16))+'</b>',
        'sp-task '+(on?'sp-active '+rank(i):full||over?'sp-wait':''),
        'data-sp-drag="'+k+'" draggable="'+(on||(!full&&!over))+'" aria-pressed="'+on+'" aria-label="'+esc(desc+' · '+days+(days===1?' day':' days'))+'" title="'+esc(detail)+'"')
    }).join('')
    return '<div class="sp-shelf" data-sp-drop="out">'+blocks+'</div>'+
      '<div class="sp-work-tools">'+btn('custom','',icon('plus')+' New task','sp-text')+
      (issues.length?btn('issues','',icon('list')+' My tickets · '+issues.length,'sp-text','aria-expanded="'+!!p.showIssues+'"'):'')+
      '<small>Full VIP needs 15d</small></div>'+
      (issues.length&&p.showIssues?'<div class="sp-import">'+issues.map((q,i)=>btn('import',i,'<span>'+esc(q.title)+'</span><b>'+esc(q.days)+'d</b>','sp-pull')).join('')+'</div>':'')
  }
  // Forecast only what the team knows. The unresolved incident is never
  // inferred from the hidden case until the player has made a commitment.
  function slotPromise(j,i,warn){
    if(warn)return 'Discovery only until the team resolves the scope.'
    return ({
      learn:(3-i)+' buyer interview'+(i===2?'':'s')+(i<2?' · Early findings can guide a later fix':' · Findings carry into review'),
      care:'Reserve '+(7-i)+' extra urgent review slots',
      pilot:'Guest list · '+(6+3*i)+' min base wait with approval',
      triage:'Close '+(i===2?'one':'both')+' of two urgent bugs',
      pay:i?'Later release · More buyers face the old form':'Early release · Most time to restore sales',
      count:i?'Later repair · More cases reach Support':'Early repair · More time to reconcile',
      audit:'Independent order list · 3 fewer support cases',
      rollback:'Bring back the previous form · Keep watching failed orders',
      other:'One test · No change to the payment path'
    })[j.effect]||''
  }
  // Forecast the stated operating target without granting virtual evidence.
  // Dispatch, approval and the rest of the office's shift can change it.
  function pressure(s,a,forecast,verified){
    if(!s.company||!s.career||s.quick||s.retry||typeof Company==='undefined'||!Company.scenario)return ''
    const [title,,,goal]=Company.scenario(s)
    const names={rush:'door',access:'door',outage:'defects',relay:'rollback',ledger:'finance',refunds:'queue'}
    const kind=names[s.company.caseId],p=s.plan
    const pilot=a.jobs(p).some(j=>j.effect==='pilot'&&a.feasible(j))
    const ready=p.order.length===3
    let note=''
    if(ready&&kind==='finance')note=[s.ev.ledger?'Bank matched':'Bank unchecked',s.ev.model?'fee memo open':'fee memo missing',p.date==='daily'?'daily check set':'no daily check'].join(' · ')
    else if(ready&&!verified)note='Check bank orders or reproduce the issue with Daniel for an estimate.'
    else if(ready){
      if(kind==='door'){
        const wait=pilot?a.impact({...s,plan:{...p,handoff:'clarify'}}).wait:forecast.wait
        note='Current estimate · '+wait+' min '+(pilot?'if approved, '+forecast.wait+' min without the pilot':'on the main line')
      }
      if(kind==='rollback'||kind==='defects')note='Current estimate · '+forecast.bugs+' urgent bug'+(forecast.bugs===1?'':'s')+' open · '+forecast.rollback+' min to prepare rollback'
      if(kind==='queue')note='Before dispatch · '+forecast.backlog+' routine cases · '+forecast.recovery+' urgent slots'
    }
    return '<div class="sp-conditions"><strong>'+esc(title)+'</strong> '+esc(goal)+(note?'<small>'+esc(note)+'</small>':'')+'</div>'
  }
  function briefing(s,a){
    const p=s.plan
    const slots=a.jobs(p).filter(a.feasible).map(j=>j.effect)
    const repeated=slots.some((k,i)=>slots.indexOf(k)!==i)||slots.includes('pay')&&slots.includes('rollback')
    // Don't reveal the hidden cause just by rearranging the sprint. Until
    // somebody checks the incident, only the Support allocation is certain.
    const forecast=a.impact(s),timing=forecast.schedule,verified=!!(s.ev.tech||s.ev.ledger)
    const reserve=verified?forecast.recovery:timing.support
    const reasons=[]
    if(repeated)reasons.push('Two tasks cover the same work. Only one can take effect.')
    if(slots.includes('pay')&&slots.includes('count'))reasons.push('Double-check that both repairs address a failure. An unnecessary patch takes time from the team.')
    if(p.order.length===3&&!slots.includes('pilot')&&reserve<3)reasons.push('A single line and limited support leave both queues exposed.')
    return '<div class="sp-forecast">'+pressure(s,a,forecast,verified)+'<div><b>'+reserve+'</b> '+(verified?'urgent review':'Support')+' slot'+(reserve===1?'':'s')+' · '+(slots.includes('pilot')?'Pilot needs approval':'Main line only')+'</div>'+
      (reasons.length?'<p>'+esc(reasons.join(' '))+'</p>':'')+
      '<details><summary>How timing affects the shift</summary><p>Earlier work reaches more people. Each delay to the checkout fix risks 25 orders. Slower tracking repairs add two support cases per slot. Interviews before a fix can recover 15 orders.</p>'+
      '<p>Mirage starts with a 24-minute line. An approved pilot shortens it. Each four pending cases add about a minute. At 25 minutes with eight cases waiting, both queues are overloaded.</p>'+
      '<p>Camila’s team has '+timing.support+' review slot'+(timing.support===1?'':'s')+'. Each check takes 5 minutes. '+
      (verified?'Daniel needs '+forecast.rollback+' minutes for rollback prep starting at 7:40 PM. He would be free at '+esc(timing.readyTime)+'.':'Check the bank ledger or get Daniel’s technical report to see when he can help.')+'</p>'+
      '<p>The drill and HQ can each reserve one check for Daniel after prep. Assign him rollback. Only checks finished by 8 PM count. Four or more open duplicate charges leave a staffing gap.</p></details></div>'
  }
  function slot(s,a,i){
    const p=s.plan,k=p.order[i]
    const attrs='data-sp-drop="'+i+'"'
    const title=['First priority','Up next','Last slot'][i]
    if(!k)return '<div '+attrs+' class="sp-slot sp-empty '+rank(i)+'"><b>'+ordinal(i)+'</b><span>'+title+'</span>'+btn('panel','work',icon('plus',19),'sp-mini',label('Choose a task for '+title.toLowerCase()))+'</div>'
    const j=a.getJob(p,k),custom=p.custom[k],warn=a.problem(j),edit=custom?btn('edit',k,icon('gear',16),'sp-mini',label('Edit '+j.title)):''
    const up=i?btn('raise',k,icon('chevron',17),'sp-mini sp-up',label('Move '+j.title+' up')):''
    const down=i<p.order.length-1?btn('lower',k,icon('chevron',17),'sp-mini sp-down',label('Move '+j.title+' down')):''
    const remove=btn('item',k,icon('close',16),'sp-mini',label('Remove '+j.title))
    const who=a.ownerNames[j.owner]||j.owner
    return '<div class="sp-slot '+rank(i)+'" '+attrs+' data-sp-drag="'+esc(k)+'" draggable="'+!p.draft+'">'+
      '<b>'+ordinal(i)+'</b><div class="sp-work"><strong title="'+esc(j.details)+'">'+esc(j.title)+'</strong><div>'+
      G.face(j.owner==='me'?'player':j.owner,20)+'<span>'+esc(who.split(' · ')[0])+'</span><span>'+j.days+'d</span>'+(warn?'<em>Scope at risk</em>':'')+'</div><small>'+esc(slotPromise(j,i,warn))+'</small></div>'+
      (!p.draft?'<div class="sp-ops">'+edit+up+down+remove+'</div>':'')+
      (custom?'<details class="sp-tip" '+(warn?'open':'')+'><summary>'+esc(a.effects[j.effect])+' · '+esc(j.method)+'</summary>'+(warn?'<p>'+esc(warn)+'</p>':'')+'<p>'+esc(j.feedback)+'</p></details>':'')+'</div>'
  }
  function options(obj,selected){
    return Object.entries(obj).map(([k,t])=>'<option value="'+esc(k)+'"'+(k===selected?' selected':'')+'>'+esc(t)+'</option>').join('')
  }
  function select(p,key,name,choices,blank='Set…'){
    return '<label class="sp-field"><span>'+name+'</span><select data-pl="'+key+'"><option value="">'+blank+'</option>'+options(choices,p[key])+'</select></label>'
  }
  const field=(p,key,t,hint,max)=>'<label class="sp-field"><span>'+esc(t)+'</span><textarea data-pl="'+key+'" rows="2" maxlength="'+max+'" placeholder="'+esc(hint)+'">'+esc(p[key])+'</textarea></label>'
  function evidence(s,a){
    const p=s.plan
    const own=!!s.independent||p.focus==='mine'
    const entries=Object.entries(s.ev||{}).reverse()
    const rows=entries.map(([k,v])=>{
      const active=p.sources.includes(k)
      return '<div class="sp-note '+(active?'sp-pinned':'')+'">'+btn('pin',k,'<i>'+icon(active?'check':'pin',16)+'</i><span>'+esc(v.title)+'</span>','sp-pin','aria-pressed="'+active+'"')+
        '<details><summary aria-label="Read '+esc(v.title)+'">'+icon('eye',17)+'</summary><p><b>'+esc(v.source)+'</b> · '+esc(v.body)+'</p></details></div>'
    }).join('')
    const selectFocus='<label class="sp-field"><span>Working theory</span><select data-sp-focus="true"><option value="">Choose a theory or write your own…</option>'+options({mine:'Write my own',...a.diagnosis},p.focus)+'</select></label>'
    return '<div class="sp-scope">'+(!s.independent?selectFocus:'')+
      (own?field(p,'statement',s.independent?'Working theory':'My theory','Who is affected? What might explain it?',460):'')+
      '<div class="sp-label"><b>Pin your evidence</b><span>'+p.sources.length+' / 3</span></div>'+
      (rows?'<div class="sp-notes pl-sources">'+rows+'</div>':'<div class="sp-nodata">No findings yet. Check a record or call a teammate.</div>')+
      '<div class="sp-work-tools">'+a.action('tools','desk',icon('bag')+' Workspace','sp-text')+a.action('tools','chat',icon('chat')+' Messages','sp-text')+'</div>'+
      '<details class="sp-why" '+(p.showReason||p.rationale?'open':'')+'><summary>Note to Sofia'+(p.rationale?' · saved':' · optional')+'</summary>'+field(p,'rationale','What can wait?','The trade-off I’m making…',700)+'</details></div>'
  }
  function money(p,k,t){
    return '<label class="sp-price">'+esc(t)+'<span>$<input data-pl="'+k+'" inputmode="decimal" maxlength="8" value="'+esc(p[k])+'" placeholder="—" autocomplete="off"></span></label>'
  }
  function split(p){
    const fee=Number(p.fee.replace(',','.')),net=Number(p.contribution.replace(',','.'))
    if(!p.fee.trim()||!p.contribution.trim())return ''
    if(!Number.isFinite(fee)||!Number.isFinite(net)||net>fee||fee>44||fee<0||net<0)return '<span class="sp-doubt">Double-check this split</span>'
    return '<span>Venue $'+(44-fee).toFixed(2)+'</span><span>Costs $'+(fee-net).toFixed(2)+'</span>'
  }
  function rota(p,a){
    const owners=Object.entries(a.roles).map(([k,t])=>btn('assign',k,G.face(k==='me'?'player':k,26)+'<span>'+esc(t.split(' · ')[0])+'</span>','sp-person',label(t)+' aria-pressed="'+(p.owner===k)+'"')).join('')
    const dates={daily:'Tue · daily',fri:'Fri PM',next:'Next Mon',quarter:'Quarter end'}
    const schedule=Object.entries(dates).map(([k,t])=>btn('schedule',k,t,'sp-shift',label(a.slots[k])+' aria-pressed="'+(p.date===k)+'"')).join('')
    return '<div class="sp-rota"><strong>Rollback duty</strong><div role="group" aria-label="Rollback owner">'+owners+'</div><strong>First check</strong><div role="group" aria-label="First check">'+schedule+'</div></div>'
  }
  function release(s,a){
    const p=s.plan
    const metrics=Object.fromEntries(Object.entries(a.measures).map(([k,m])=>[k,m[0]]))
    const selectGoal=!s.independent?select(p,'metric','Track',{mine:'Write my own',...metrics},'Choose a metric…'):''
    const target=s.independent||p.metric==='mine'?field(p,'target','Outcome & target','Move… from… to… within…',300)+'<small id="pl-target-note" class="pl-fine" role="status">'+esc(a.targetNote(p.target))+'</small>':
      p.metric?'<p class="sp-goal">'+esc(a.measures[p.metric][1])+'</p>':''
    return '<div class="sp-scope">'+selectGoal+target+select(p,'stop','Release safeguard',{mine:'Write my own',...a.stops},'Choose a trigger and response…')+
      (p.stop==='mine'?field(p,'limit','My safeguard','If… then…',280):'')+
      rota(p,a)+
      '<div class="sp-receipt"><div class="sp-label"><b>'+icon('ticket')+' $44 order</b>'+
      (s.ev.model?btn('link','',icon('docs',15)+' Use Finance memo','sp-text'):a.action('tools','docs',icon('mail',15)+' Find memo','sp-text'))+
      '</div><div class="sp-pair">'+money(p,'fee','Fee revenue')+money(p,'contribution','Contribution')+'</div><div class="sp-split" aria-live="polite">'+split(p)+'</div></div></div>'
  }
  function prompt(s,a){
    const p=s.plan,ready=status(p,a),missing=panels.find(k=>!ready[k])
    if(p.draft)return '<small>Finish editing your task first.</small>'
    if(missing){
      const other=missing!==panel(p)
      const text={work:'Pick '+(3-p.order.length)+' more '+(p.order.length===2?'task':'tasks'),evidence:'Set a working theory',release:'Set release controls'}[missing]
      const helper={work:'Add or drag a task into the sprint.',evidence:'Name the problem in three words or more.',release:'Set a metric, safeguard, owner and review.'}[missing]
      return other?btn('panel',missing,text,'btn sp-next'):'<span class="sp-guide">'+icon('info',17)+' '+helper+'</span>'
    }
    return '<div class="sp-finish"><small>Ends the morning</small>'+btn('submit','',icon('phone')+' Call Sofia','btn sp-next')+'</div>'
  }
  function refresh(s,a){
    const next=document.querySelector('.sp-prompt')
    if(next)next.innerHTML=prompt(s,a)
    const boxes=document.querySelectorAll('.sp-nav button')
    const flags=status(s.plan,a)
    boxes.forEach(b=>{b.dataset.ready=String(flags[b.dataset.id])})
    const splitEl=document.querySelector('.sp-split')
    if(splitEl)splitEl.innerHTML=split(s.plan)
    const preview=document.querySelector('.sp-review[open] .sp-preview')
    if(preview)preview.innerHTML=a.preview(s)
  }
  function view(s,a){
    const p=a.init(s),here=panel(p),ready=status(p,a)
    current={s,a}
    const tabs=[['work','Backlog'],['evidence','Evidence'],['release','Release']].map(([k,t])=>
       btn('panel',k,t+'<i>'+icon('check',13)+'</i>','sp-tab','aria-pressed="'+(here===k)+'" data-ready="'+ready[k]+'" '+(p.draft?'disabled':''))).join('')
    return '<div class="sp-wrap"><header class="sp-head"><div><span class="eyebrow">Afterglow / Week '+String(s.company?.week||1).padStart(2,'0')+'</span><h1 tabindex="-1">Sprint board</h1></div>'+capacity(p,a)+
      '<button type="button" data-a="work-ai" data-id="challenge" class="sp-ask" aria-label="Challenge this sprint with AI">'+icon('bolt',18)+'<span>Challenge with AI</span></button></header>'+
      '<div class="sp-grid"><section class="sp-stock"><div class="sp-nav" role="group" aria-label="Board controls">'+tabs+'</div>'+
      ({work:shelf,evidence,release}[here])(s,a)+'</section>'+
      '<section id="pl-queue" class="sp-lane"><div class="sp-label"><h2>This week</h2><span aria-live="polite">'+p.order.length+' / 3 priorities</span></div>'+
      '<div class="sp-slots">'+[0,1,2].map(i=>slot(s,a,i)).join('')+'</div>'+
      briefing(s,a)+(typeof Dispatch!=='undefined'?Dispatch.tile(s):'')+(typeof Career!=='undefined'?Career.standby(s):'')+
      '<div class="sp-prompt" aria-live="polite">'+prompt(s,a)+'</div>'+
      '<details class="sp-review"><summary>'+icon('eye',15)+' Full brief</summary><div class="sp-preview">'+a.preview(s)+'</div></details>'+
      '</section></div></div>'
  }

  function toggleJob(s,a,k,to){
    const p=s.plan,idx=p.order.indexOf(k)
    if(p.draft||idx<0&&!Object.hasOwn(a.projects,k))return false
    if(to==='out'&&idx<0)return false
    const move=Number.isInteger(to)
    if(idx<0||!move){
      const result=a.act('plan-item',k,s)
      if(result===false){cue('alert');return false}
    }
    if(move){
      const now=p.order.indexOf(k)
      if(now<0)return false
      p.order.splice(now,1)
      p.order.splice(Math.max(0,Math.min(to,p.order.length)),0,k)
    }
    if(p.order.includes(k))requestAnimationFrame(()=>{
      const landing=document.querySelectorAll('.sp-slot')[p.order.indexOf(k)]
      landing?.classList.add('sp-land')
    })
    cue(p.order.length===3?'win':'tap')
  }
  function act(action,id,s,a){
    if(s.phase!=='play')return false
    const p=a.init(s)
    if(p.draft)return false
    const button=document.activeElement
    if(button?.dataset?.a===action&&button.dataset.id===id&&['sprint-item','sprint-raise','sprint-lower','sprint-pin'].includes(action)){
      const task=button.classList.contains('sp-task')
      requestAnimationFrame(()=>{
        const el=[...document.querySelectorAll('.sp-board button')].find(b=>b.dataset.a===action&&b.dataset.id===id&&b.classList.contains('sp-task')===task)
        el?.focus({preventScroll:true})
      })
    }
    switch(action){
      case 'sprint-panel':
        if(!panels.includes(id))return false
        p.panel=id;cue('tap');a.top()
        if(id==='work'&&button?.classList?.contains('sp-mini')){
          requestAnimationFrame(()=>document.querySelector('.sp-task:not(.sp-active,.sp-wait),.sp-task.sp-wait')?.focus())
        }
        return
      case 'sprint-item':return toggleJob(s,a,id)
      case 'sprint-raise':
      case 'sprint-lower':{
        const i=p.order.indexOf(id)
        if(i<0)return false
        return toggleJob(s,a,id,i+(action==='sprint-raise'?-1:1))
      }
      case 'sprint-custom':case 'sprint-edit':case 'sprint-import':{
        if(action==='sprint-edit'&&!p.custom[id]||action==='sprint-import'&&!list(s)[id])return false
        p.panel='work'
        if(action==='sprint-import')p.showIssues=false
        return a.act('plan-'+({'sprint-custom':'newjob','sprint-edit':'editjob','sprint-import':'import'}[action]),id,s)
      }
      case 'sprint-issues':p.showIssues=!p.showIssues;return
      case 'sprint-pin':
        if(!s.ev[id])return false
        cue('tap');return a.act('plan-source',id,s)
      case 'sprint-assign':
        if(!Object.hasOwn(a.roles,id))return false
        p.owner=id;cue('tap');return
      case 'sprint-schedule':
        if(!Object.hasOwn(a.slots,id))return false
        p.date=id;cue('tap');return
      case 'sprint-link':
        if(!s.ev.model)return false
        p.fee='4.00';p.contribution='2.50';cue('tap');G.toast('Linked Finance · $4 fee less $1.50 processing');return
      case 'sprint-submit':{
        const issue=a.issue(s)
        if(issue){
          p.panel=['evidence','work','release'][issue[0]]||'work'
          a.top();G.toast(issue[1]);return
        }
        p.step=3
        return a.act('plan-submit','',s)
      }
      default:return false
    }
  }
  // Both the keyboard controls and native drag gestures operate on the same queue.
  const playable=()=>current&&current.s.phase==='play'&&current.s.page==='plan'
  document.addEventListener('toggle',e=>{
    if(!playable()||!e.target.open||!e.target.classList?.contains('sp-review'))return
    const body=e.target.querySelector('.sp-preview')
    if(body)body.innerHTML=current.a.preview(current.s)
  },true)
  // A noncommittal preview lets the player see the cost before allocating a day.
  function peek(e){
    if(!playable()||drag)return
    const task=e.target.closest?.('.sp-task')
    if(!task)return
    const {s,a}=current,p=s.plan,k=task.dataset.id
    if(!Object.hasOwn(a.projects,k))return
    const bars=document.querySelectorAll('.sp-bars b')
    bars.forEach(b=>b.classList.remove('sp-peek','sp-release'))
    if(e.type==='pointerout'||e.type==='focusout')return
    const ix=p.order.indexOf(k)
    if(ix>-1){
      bars.forEach(b=>{if(b.classList.contains(rank(ix)))b.classList.add('sp-release')})
    }else if(p.order.length<3){
      const start=load(p,a),days=a.projects[k][1]
      bars.forEach((b,i)=>{if(i>=start&&i<start+days)b.classList.add('sp-peek')})
    }
  }
  for(const type of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(type,peek)
  const clearDrop=()=>document.querySelectorAll('.sp-over').forEach(e=>e.classList.remove('sp-over'))
  document.addEventListener('dragstart',e=>{
    const item=e.target.closest?.('[data-sp-drag]')
    if(!item||!playable()||current.s.plan.draft||item.draggable===false||!e.dataTransfer)return
    drag={s:current.s,k:item.dataset.spDrag}
    e.dataTransfer.setData('text/plain',drag.k)
    e.dataTransfer.effectAllowed='move'
  })
  document.addEventListener('dragover',e=>{
    if(!drag||!playable()||current.s!==drag.s)return
    const dest=e.target.closest?.('[data-sp-drop]')
    if(!dest)return
    e.preventDefault()
    if(!dest.classList.contains('sp-over')){clearDrop();dest.classList.add('sp-over')}
    if(e.dataTransfer)e.dataTransfer.dropEffect='move'
  })
  document.addEventListener('drop',e=>{
    const dest=e.target.closest?.('[data-sp-drop]')
    if(!dest||!drag||!playable()||current.s!==drag.s)return
    e.preventDefault()
    const key=dest.dataset.spDrop,{k}=drag
    drag=null;clearDrop()
    if(!/^(?:out|[012])$/.test(key))return
    const {s,a}=current
    if(toggleJob(s,a,k,key==='out'?key:Number(key))!==false)G.render()
  })
  document.addEventListener('dragend',()=>{if(drag){drag=null;clearDrop()}})
  document.addEventListener('change',e=>{
    if(!playable())return
    const {s,a}=current,el=e.target,k=el.dataset?.pl,p=s.plan
    if(el.dataset?.spFocus){
      if(s.independent||el.value&&el.value!=='mine'&&!Object.hasOwn(a.diagnosis,el.value))return
      p.focus=el.value;G.render()
      if(el.value==='mine')document.querySelector('[data-pl="statement"]')?.focus()
    }else if(['metric','stop','owner','date'].includes(k)){
      // Let Plan persist its fields first. Do not interrupt text entry for a financial field.
      requestAnimationFrame(()=>{
        if(!playable()||s!==current.s)return
        if(k==='metric'&&!s.independent){
          G.render()
          document.querySelector(p.metric==='mine'?'[data-pl="target"]':'[data-pl="metric"]')?.focus({preventScroll:true})
        }else refresh(s,a)
      })
    }
  })
  document.addEventListener('input',e=>{
    if(!playable()||!e.target.dataset?.pl)return
    const {s,a}=current
    requestAnimationFrame(()=>{if(playable()&&s===current.s)refresh(s,a)})
  })
  return {view,act,line}
})()

