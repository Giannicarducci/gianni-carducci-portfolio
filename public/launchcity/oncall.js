// The team acts on the release calendar, the forecast and the door controls.
// The submitted decisions use the same assessment as a free-form instruction.
const OnCall=(()=>{
  'use strict'
  let current
  const esc=v=>G.esc(String(v??''))
  const ic=(k,w=18)=>G.icon(k,w)
  const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})
  const btn=(a,id,txt,cls='oc-btn',attr='')=>'<button type="button" data-a="live-'+a+'" data-id="'+esc(id)+'" class="'+cls+'" '+attr+'>'+txt+'</button>'
  const selected=b=>'aria-pressed="'+!!b+'"'
  const stage=s=>s.phase==='friday'?'friday':s.phase==='done'?'done':s.plan.reply?'week':s.plan.handoff?'reply':'handoff'
  const pilot=(s,api)=>api.jobs(s.plan).some(j=>j.effect==='pilot'&&api.feasible(j))
  const live=s=>s.plan.oncall??={date:'calendar',source:'events',release:'local',crew:'',rate:String(s.plan.fee??'').trim().replace(/^\$ */,'').replace(',','.'),custom:{}}
  const roster={support:['camila','Support','Verify orders'],engineer:['daniel','Engineering','Match events'],door:['val','Door staff','Assist checkout']}
  const room={handoff:'The VIP date',reply:'The board update',week:'In motion',friday:'Before doors open'}
  const name={sofia:'Sofia Reyes',val:'Val Santos',marcus:'Marcus'}
  const custom=s=>s.independent||live(s).custom[stage(s)]
  function outcome(s,api){
    const f=api.followup(s)
    const d=s.plan.oncall?.dispatch, gap=f.paid!==f.logged
    const unsettled=f.dupes?'Six buyers have duplicate charges. Nobody has paused the affected rollout.':gap?'The app still omits 300 paid orders. A host needs to match the lists.':f.paid===1200?'Another phone freezes. The guest has no other way to pay.':'Guests have valid tickets but the new process slows the line.'
    const pair=(f.ok?{
      stop:['Release paused','The host takes six buyers out of line for a charge review. They won’t be asked to pay again.'],
      monitor:['Gates are moving','The door team checks tickets against paid orders. Only missing receipts go to Support.'],
      fix:['The assisted lane opens','Guests with older phones can pay with staff while Daniel works on the frozen form.'],
      reconcile:['Paid guests get in','Hosts use the paid list while Engineering matches the 300 missing events.']
    }:{
      expand:['Val holds the rollout','The venue sticks to one door. Your expansion request is on hold until staff can verify payments.'],
      stop:['The line backs up',gap?'Pausing checkout leaves 300 paid orders missing from the app. Staff still need a verified list.':'Staff hold sales, but nobody has set up another way to pay.'],
      monitor:['The queue stalls',unsettled],
      fix:['A buyer hesitates',f.dupes||gap?unsettled:'Your extra payment lane pulls a host away from ticket checks. Checkout was already working.'],
      reconcile:['A guest is still waiting',unsettled],
      other:d?.retry?['Val blocks a repeat payment','The guests have already tried to pay. Staff need to verify the original order before taking another payment.']:d?.release==='pause'&&f.dupes?['The patch is on hold','Nobody is looking after the six people who were charged twice.']:null
    })[s.plan.friday]||['The host calls back','Val needs a safe fallback for the next person in line.']
    const trade=f.impact
    const report=f.dupes?' '+trade.closures+' of 6 charges reviewed by 8 PM. '+trade.open+' pending. '+trade.schedule.estimate:
      ' Door wait · '+trade.wait+' min. '+trade.backlog+' routine cases pending.'
    return {title:pair[0],text:pair[1]+report,tone:f.ok?'win':'alert'}
  }
  function line(s,api){
    const p=s.plan,k=stage(s)
    if(k==='handoff')return ['sofia',s.vip==='promised'?'You promised full VIP in two weeks. Daniel has no slot for it.':s.vip==='repaired'||s.vip==='held'?'You held the date, but Sales still has two weeks on the calendar.':'Sales put VIP on the calendar. Daniel says he has no slot.']
    if(k==='reply')return ['marcus','The app shows 300 fewer purchases. I need our weekly fee impact for the board.']
    if(k==='week')return ['sofia',p.responses.reply?.text||api.actor(s,'reply',p.reply)]
    if(k==='friday'){
      const f=api.followup(s)
      return ['val',f.dupes?'A guest just showed me two charges for one ticket. I need your call.':
        f.paid!==f.logged?'The bank and app counts disagree. Which list should my team trust at eight?':
        f.paid===1200?'Another phone froze at checkout. I’ve got guests waiting out here.':
        f.host?'The pilot list is ready. What stays live, and who checks the next order?':
        'We open in twenty minutes. Tell my team how to handle the next guest.']
    }
    return ['val',p.responses.friday?.text||outcome(s,api).text]
  }
  const label=k=>({handoff:'Update Sales',reply:'Send to Marcus',friday:'Dispatch team'})[k]
  function speaking(s,k){
    const typed=s.plan.typing[k]||''
    const hint={handoff:'Tell Sales and Val what to expect.',reply:'Give Marcus a weekly figure or a verification plan.',friday:'Tell Val what to do and who should act.'}[k]
    const ai=typeof AI!=='undefined'&&AI.ready?.()
    const read=window.Plan.sceneAPI.interpret(k,typed)
    return '<div class="oc-write"><label><span>In your words</span><small>'+esc(ai?AI.label():'Guided interpretation')+'</small></label>'+
      '<textarea aria-label="'+esc(hint)+'" data-reply="'+k+'" rows="2" maxlength="900" placeholder="'+esc(hint)+'">'+esc(typed)+'</textarea>'+
      '<div class="oc-readback'+(read.code?' oc-understood':'')+'" data-readback="'+k+'" aria-live="polite">'+(read.code?'Heard · ':'')+esc(read.preview)+'</div>'+
      '<small class="oc-edit-note">Edit this interpretation by changing your words. Only sending a clear instruction counts.</small>'+
      (typeof Mic!=='undefined'?Mic.panel('decision'):'')+
      '<div class="oc-actions">'+(!s.independent?btn('type',k,'Use controls','oc-text'):'')+
      '<button type="button" class="btn" data-a="plan-speak" data-id="'+k+'">'+ic('send')+label(k)+'</button></div></div>'
  }
  function actions(s,k,primary,alternate='',disabled=false){
    if(custom(s))return speaking(s,k)
    return '<div class="oc-actions">'+btn('type',k,ic('chat',16)+' Say it yourself','oc-text')+
      '<div>'+alternate+btn('send',k,ic('send',16)+' '+primary,'btn',disabled?'disabled':'')+'</div></div>'
  }
  // One draggable calendar tile. Both zones are also tap and keyboard controls.
  function calendar(s,api){
    const d=live(s),onHold=d.date==='hold',hasPilot=pilot(s,api)
    function zone(id,title){
      const active=d.date===id
      return '<div class="oc-zone" data-oc-drop="'+id+'"><span>'+title+'</span>'+
        btn('date',active?(onHold?'calendar':'hold'):id,active?'<span class="oc-grip" aria-hidden="true"></span><b>Full VIP</b>'+ic('calendar',20):ic('plus',20)+' Move here',
          'oc-tile'+(active?' oc-booked':''),active?'draggable="true" data-oc-drag="vip" aria-label="Move full VIP to '+(onHold?'the calendar':'pending approval')+'"':'aria-label="Move full VIP to '+title+'"')+'</div>'
    }
    return '<div class="oc-kicker">'+ic('calendar',18)+' Mirage · Sales calendar</div>'+
      '<div class="oc-head"><h2>Move the release</h2><span>Tap or drag</span></div>'+
      '<div class="oc-zones">'+zone('calendar','In two weeks')+zone('hold','Pending approval')+'</div>'+
      '<div class="oc-dispatch" aria-live="polite"><div class="oc-people">'+['vanessa','daniel','val'].map(k=>G.face(k,31)).join('')+'</div><div><small>Sales · Engineering · Val</small><strong>'+
        (onHold?(hasPilot?'No launch date. Request Friday’s list test.':'No launch date. Set up a call with Val.'):'Confirm full VIP in two weeks.')+'</strong></div></div>'+
      actions(s,'handoff','Notify team',btn('hold','handoff','Leave unsent','oc-text'))
  }
  function amount(s){
    const d=live(s),v=String(d.rate).trim().replace(',','.')
    const unit=/^\d{1,4}(?:\.\d{1,2})?$/.test(v)?Number(v):null
    const payments=d.source==='ledger'&&!!s.ev.ledger
    const gap=payments&&s.variant?0:300
    const change=unit===null?null:Math.round(gap*unit*100)/100
    const display=change===null?'—':(change?'−':'')+'$'+num(change)
    return {unit,gap,change,display,payments}
  }
  function board(s,api){
    const d=live(s),p=s.plan,{payments,gap,display}=amount(s)
    const known=!!s.ev.ledger,counts=payments||s.ev.funnel||known
    const row=(title,fill,value)=>'<div class="oc-bar"><span>'+title+'</span><i><b style="--level:'+fill+'%"></b></i><strong>'+value+'</strong></div>'
    const tabs=btn('source','events','App events','oc-btn',selected(!payments))+
      btn('source','ledger',(known?'':ic('lock',15))+' Paid orders','oc-btn',selected(payments)+(known?'':' disabled title="No payment records collected"'))
    const receipt=p.responses.handoff
    const status=receipt?.ai?receipt.text:({commit:'Val is planning around the date. Daniel has no slot.',vague:'Sales kept the old estimate.',clarify:pilot(s,api)?'Val will send a guest list for approval.':'Sales withdrew the date and booked a call.'})[p.handoff]
    return '<div class="oc-note">'+G.face(receipt?.ai?'sofia':'vanessa',34)+'<span>'+(receipt?.ai?'<b>Sofia · AI</b> ':'')+esc(status)+'</span></div>'+
      '<div class="oc-head"><h2>Weekly fee change</h2></div>'+
      '<div class="oc-strip" role="group" aria-label="Forecast source">'+tabs+'</div>'+
      '<div class="oc-plot">'+(counts?row('Previous',100,'1,500')+row('Latest',(1500-gap)/15,num(1500-gap)):'<span>App events fell by 300</span>')+'</div>'+
      '<div class="oc-math"><div><small>'+ (payments?'Orders':'Events')+'</small><b>'+(gap?'−300':'0')+'</b></div><i>×</i><label><small>Fee per order</small>'+
      '<span>$<input type="text" inputmode="decimal" maxlength="7" aria-label="Fee per order in dollars" data-oc-rate="true" placeholder="0.00" value="'+esc(d.rate)+'"></span></label><i>=</i>'+
      '<div><small>Change</small><b class="oc-sum" aria-live="polite">'+display+'</b></div></div>'+
      (known?'':'<small class="oc-hint">Payment records unavailable. This estimate uses app events.</small>')+
      actions(s,'reply','Send to Marcus',btn('hold','reply','Hold for Finance','oc-text'))
  }
  function week(s,api){
    const p=s.plan,quote=live(s).forecast,effects=api.impact(s)
    const status=p.reply==='unknown'?'Unverified forecast':p.reply==='ask'?'Forecast on hold':quote?.change!=null?'Fee change · '+(quote.change?'−':'')+'$'+num(quote.change)+'/wk':'Update sent'
    return '<div class="oc-kicker">'+ic('bolt')+' Tuesday – Friday</div><div class="oc-head oc-shipped"><h2>This week’s work</h2><span>'+status+'</span></div>'+
      '<div class="oc-week">'+api.jobs(p).map((j,i)=>{
        const valid=api.feasible(j)&&!(j.effect==='pilot'&&p.handoff!=='clarify')
        return '<div style="--idx:'+i+'"><span>'+ic(valid?'check':'alert')+'</span><div><strong>'+esc(j.title)+'</strong><small>'+esc(j.effect==='pilot'&&!valid&&api.feasible(j)?'Mirage never got a clear commitment. The trial is off.':api.observed(j))+'</small></div></div>'
      }).join('')+'</div><div class="oc-capacity">'+
        '<b>'+effects.recovery+'</b> review slots &nbsp; · &nbsp; <b>'+effects.insights+'</b> interviews &nbsp; · &nbsp; <b>'+effects.bugs+'</b> urgent bugs open'+
        (effects.waste?'<p>'+esc(effects.issues.join(' '))+'</p>':'')+'</div><button type="button" class="btn oc-go" data-a="plan-finish"  data-id="">'+ic('pin')+' Go to Mirage</button>'
  }

  function method(d){
    return window.Plan.sceneAPI.interpret('friday',order(d)).code
  }
  function order(d){
    const scope={pause:'Pause the affected rollout.',local:'Keep the current checkout open at Mirage.',all:'Expand the checkout to every venue.'}[d.release]
    const assignment={support:d.release==='pause'?'Have Daniel investigate and Camila check charges and contact buyers.':'Ask Camila to verify receipts and monitor orders.',engineer:'Have Daniel reconcile missing events against payments and confirm tickets.',door:'Open an assisted line and get Daniel to repair the form.'}[d.crew]
    return scope+' '+assignment
  }
  function lane(d){
    const y={support:12,engineer:39,door:66}[d.crew]||39
    const path='M 8 39 H 119 C 148 39 151 '+y+' 177 '+y+' H 306'
    // A route preview, never a fabricated live count of waiting guests.
    const routes=[12,39,66].map(y=>'<path d="M 119 39 C 148 39 151 '+y+' 177 '+y+' H 306"/>').join('')
    return '<svg class="oc-lane" aria-hidden="true" viewBox="0 0 330 78" fill="none"><g stroke="currentColor" stroke-opacity=".32" stroke-width="1.5">'+routes+'</g>'+
      '<path d="'+path+'" stroke="currentColor" stroke-width="2" stroke-opacity=".6"/>'+
      '<path class="oc-flow" d="'+path+'" stroke="currentColor" stroke-width="4" stroke-dasharray="2 15" stroke-linecap="round"/>'+
      [12,39,66].map(k=>'<rect x="300" y="'+(k-7)+'" rx="4" width="24" height="14" stroke="currentColor" fill="'+(d.crew&&k===y?'currentColor':'#122337')+'"/>').join('')+
      '<rect x="97" y="17" width="6" height="15" rx="3" fill="white"/><rect x="97" y="46" width="6" height="15" rx="3" fill="white"/></svg>'
  }
  function gate(s,api){
    const d=live(s),f=api.followup(s)
    const stat=(v,t)=>'<div><b>'+num(v)+'</b><small>'+t+'</small></div>'
    const relief={support:d.release==='pause'?'Charge review':'Receipts',engineer:'Reconciliation',door:'Assisted lane'}
    const lead=d.crew?relief[d.crew]:'No crew assigned'
    const rate=f.paid/20
    const stop=s.plan.read?.stop||s.plan.stop
    const hit=stop==='pay'&&f.dupes?'Duplicate charge':stop==='count'&&f.logged!==f.paid?'Record mismatch':''
    const named={me:'You',daniel:'Daniel',sofia:'Sofia',marcus:'Marcus'}[s.plan.owner]
    const signal=hit&&named?'<div class="oc-hit">'+ic('alert',17)+' '+hit+' alert · '+named+' on rollback duty</div>':''
    const gauge='<svg aria-hidden="true" class="oc-gauge" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="'+rate+' 100" transform="rotate(-90 20 20)"/><path d="M 0 20 h 8"/></svg>'
    return '<div class="oc-kicker">'+ic('chart')+' 2,000 starts · 1,500 paid in baseline week</div>'+
      '<div class="oc-numbers">'+stat(f.paid,'Paid orders')+stat(f.logged,'Events')+stat(f.dupes,'Double charges')+'</div>'+
      '<div class="oc-capacity" aria-live="polite">'+
      '<b>'+f.impact.wait+' min</b> estimated door wait &nbsp; · &nbsp; <b>'+f.impact.recovery+'</b> review slots by 8 PM &nbsp; · &nbsp; <b>'+f.impact.rollback+' min</b> rollback prep'+
      (f.dupes?'<p>Camila’s team · '+f.impact.schedule.support+' slots. Daniel · ready at '+esc(f.impact.schedule.readyTime)+', '+f.impact.freed+' extra by 8 PM. Each check takes 5 minutes.</p>':'')+'</div>'+
      signal+'<div class="oc-head"><h2>Rollout</h2><span class="oc-conversion">'+gauge+num(rate)+'% paid</span></div>'+
      '<div class="oc-strip" role="group" aria-label="Release reach">'+[['pause','Pause'],['local','Mirage only'],['all','All venues']].map(([id,t])=>btn('release',id,t,'oc-btn',selected(d.release===id))).join('')+'</div>'+
      '<div class="oc-route '+(d.crew?'oc-routing':'')+'">'+lane(d)+'<div><small>Route guests to</small><strong aria-live="polite">'+lead+'</strong></div></div>'+
      '<div class="oc-staff" role="group" aria-label="Assign a crew">'+Object.entries(roster).map(([id,[who,team,job]])=>btn('crew',id,G.face(who,32)+'<span><b>'+team+'</b><small>'+(d.release==='pause'&&id==='support'?'Check charges':job)+'</small></span>','oc-assignee',selected(d.crew===id))).join('')+'</div>'+
      (d.crew&&!custom(s)?'<p class="oc-order" aria-live="polite">'+esc(order(d))+'</p>':'')+
      actions(s,'friday','Dispatch team','',!d.crew)
  }
  function sketch(s,api){
    const p=s.plan
    if(stage(s)==='week')return ''
    const title=stage(s)==='friday'?'Shift notes':'Your plan'
    const cards=(p.sources||[]).filter(k=>s.ev[k]).map(k=>'<p><b>'+esc(s.ev[k].title)+'</b> '+esc(s.ev[k].body)+'</p>').join('')
    return '<details class="oc-notes"><summary>'+ic('note',15)+' '+title+'</summary><div>'+
      (stage(s)==='friday'?api.jobs(p).map(j=>'<p><b>'+esc(j.title)+'</b> '+esc(j.effect==='pilot'&&p.handoff!=='clarify'?'The pilot never reached the door.':api.observed(j))+'</p>').join(''):api.preview(s)+cards)+
      '</div></details>'
  }
  function view(s,api){
    current=s
    const k=stage(s)
    if(!['defense','friday'].includes(s.phase))return ''
    const [who,phrase]=line(s,api),night=k==='friday'
    const channel=night?'Mirage · Door ops':k==='week'?(s.plan.responses.reply?.ai?'Afterglow · AI reply':'Afterglow · Sprint'):k==='reply'?'Executive call':'Noon · Sales call'
    const action=({handoff:calendar,reply:board,friday:gate,week})[k]
    const mic='<button type="button" data-a="listen" data-id="'+who+'" data-words="'+esc(phrase)+'" class="oc-listen" title="Replay dialogue" aria-label="Replay '+name[who]+'’s line">'+ic('sound',16)+'<i class="oc-wave" aria-hidden="true">'+[6,13,9,17,10,6].map((h,i)=>'<i style="--h:'+h+'px;--w:-'+(i*0.11)+'s"></i>').join('')+'</i></button>'
    return '<article class="oc-scene oc-'+k+(night?' oc-night':'')+'"><section class="oc-room"><header><span class="oc-location"><i></i>'+channel+'</span>'+
      (night?'<span class="oc-access">'+(api.followup(s).host?'Guest list pilot':'Main line')+'</span>':'')+'</header>'+
      '<h1 tabindex="-1">'+room[k]+'</h1>'+
      '<div class="oc-speaker">'+G.face(who,64)+'<div><strong>'+name[who]+' '+mic+'</strong><p>'+esc(phrase)+'</p></div></div></section>'+
      '<section class="oc-console" aria-label="'+(k==='handoff'?'Answer Sofia by updating Sales':room[k])+'">'+action(s,api)+sketch(s,api)+'</section></article>'
  }
  function notice(text){G.toast(text);return false}
  function focusAfter(a,id){
    if(typeof requestAnimationFrame==='undefined')return
    requestAnimationFrame(()=>{
      const root=document.querySelector('.oc-scene')
      if(!root)return
      let el
      if(a==='send'||a==='hold'){
        const pane=root.closest('.pane')
        if(pane)pane.scrollTop=0
        el=root.querySelector('h1')
      }else if(a==='type')el=root.querySelector('textarea')||root.querySelector('[data-a="live-type"]')
      else if(a==='date')el=root.querySelector('[data-oc-drag]')
      else el=[...root.querySelectorAll('button[data-a]')].find(n=>n.dataset.a==='live-'+a&&n.dataset.id===id)
      el?.focus({preventScroll:a!=='type'})
    })
  }
  function act(a,id,s,api){
    if(!['defense','friday'].includes(s.phase))return false
    const k=stage(s),d=live(s),p=s.plan
    if(k==='week')return false
    const cmd=a.replace(/^live-/,'')
    if(cmd==='type'&&id===k&&!s.independent)d.custom[k]=!d.custom[k]
    else if(cmd==='date'&&k==='handoff'&&['calendar','hold'].includes(id))d.date=id
    else if(cmd==='source'&&k==='reply'&&(id==='events'||id==='ledger'&&s.ev.ledger))d.source=id
    else if(cmd==='release'&&k==='friday'&&['pause','local','all'].includes(id))d.release=id
    else if(cmd==='crew'&&k==='friday'&&Object.hasOwn(roster,id))d.crew=id
    else if((cmd==='send'||cmd==='hold')&&id===k&&!custom(s)){
      let words=''
      if(k==='handoff'){
        const code=cmd==='hold'?'vague':d.date==='hold'?'clarify':'commit'
        words=code==='vague'?'Leave the Sales estimate as a draft. No update sent to Val.':api.handOffs(s)[code][0]
      }else if(k==='reply'){
        if(cmd==='hold'){words=api.pitches.ask}
        else{
          const {unit,gap,display,payments}=amount(s)
          if(unit===null)return notice('Enter a fee per order, or hold the update for Finance.')
          words='Weekly platform fees changed by '+display+' before refunds, using '+(payments?'settled orders':'app events')+' at $'+num(unit)+' per order.'+(payments&&gap===0?' Reconcile the 300 missing events.':'')

        }
      }else{
        if(cmd==='hold'||!Object.hasOwn(roster,d.crew))return false
        words=order(d)
      }
      const read=api.interpret(k,words)
      if(!read.code)return notice(read.ask)
      api.commitReadback(p,read)
      api.deliver(s,k,read.code,words)
      G.cue?.(k==='friday'?outcome(s,api).tone:'message')
      focusAfter(cmd,id)
      return
    }else return false
    G.cue?.('tap')
    focusAfter(cmd,id)
  }
  document.addEventListener('input',e=>{
    if(!e.target.dataset?.ocRate||current?.phase!=='defense'||stage(current)!=='reply')return
    const d=live(current)
    d.rate=e.target.value
    const el=document.querySelector('.oc-sum')
    if(el)el.textContent=amount(current).display
    G.save()
  })
  let dragging=false
  document.addEventListener('dragstart',e=>{
    if(!e.target.closest?.('[data-oc-drag]'))return
    dragging=true
    e.dataTransfer.setData('text/plain','Full VIP')
    e.dataTransfer.effectAllowed='move'
  })
  document.addEventListener('dragover',e=>{
    if(dragging&&e.target.closest?.('[data-oc-drop]'))e.preventDefault()
  })
  document.addEventListener('drop',e=>{
    if(!dragging)return
    dragging=false
    const zone=e.target.closest?.('[data-oc-drop]')
    if(!zone)return
    e.preventDefault()
    zone.querySelector('button:not([draggable])')?.click()
  })
  document.addEventListener('dragend',()=>{dragging=false})
  return {view,act,line,outcome,method,order}
})()

