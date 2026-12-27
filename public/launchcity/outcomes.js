// Final-week simulation. The assessment, the door and each colleague have
// distinct evidence. The model may paraphrase a review, never choose a result.
const Outcomes = (() => {
  'use strict'
  const impact=s=>window.Plan.sceneAPI.impact(s)
  const names = {val:'Val',daniel:'Daniel',camila:'Camila',vanessa:'Vanessa',marcus:'Marcus',sofia:'Sofia'}
  const keys = Object.keys(names)
  const clip = (s,n=170) => {
    const v = String(s || '').trim().replace(/\s+/g,' ')
    return v.length>n ? v.slice(0,n-1)+'…' : v
  }
  const concern = {
    camila:['A buyer was waiting for a safe next step.','Tell Camila to check for a settled order. Retry only after confirming no payment went through.'],
    marcus:['Marcus needed a forecast grounded in payment records.','Send Marcus a verified figure or a time for the ledger check.'],
    val:['Val needed approval before printing the staff guide.','Tell Val to remove the date until Sofia signs off.'],
    daniel:['Daniel needed a specific checkout path to test.','Give Daniel the older phone, the payment step and the failure to reproduce.']
  }
  const missed = {
    camila:'Camila had to send the standard receipt check and hold the retry.',
    marcus:'Marcus left mobile out of the update.',
    val:'Val removed the date from the staff guide.',
    daniel:'Daniel moved testing to the next available slot.'
  }

  // Rebuild from the case so a practice replay is independent of cached UI
  // state. Copy the relation records before filling Director’s labels.
  function snapshot(s) {
    const copy={...s,relations:Object.fromEntries(keys.map(k=>[k,{score:0,history:[],...s.relations?.[k]}]))}
    for (const key of keys) Director.bond(copy,key)
    return Culture.sync(copy)
  }
  function team(s,culture,expected) {
    return keys.map(key=>{
      const x=culture.people[key], current=x.rows.filter(r=>r.id!=='carry')
      const delta=x.score-50-(culture.seed[key]||0)
      let mood=x.mood,reason=x.why,comment=x.comment,rank=0
      const alert=s.alerts?.find(a=>a.k===key)
      const has=id=>current.some(r=>r.id===id)
      const reaction=(m,r,c,n)=>{mood=m;reason=r;comment=c;rank=n}
      if(alert?.state==='unsafe')
        reaction('Pushing back',concern[key][0],x.comment,110)
      else if(x.mood==='Uneasy'&&(has('blame')||has('personal-boundary'))&&!has('repair'))
        reaction('Uneasy','A personal remark made it harder to speak up.',x.comment,105)
      else if(has('open')){
        const objections={
          stop:'Someone needs to check the duplicate charges with those six buyers.',
          reconcile:'We need a paid list the host can trust while those events are missing.',
          fix:'The guest still needs another way to pay.',
          monitor:'Let’s check receipts against orders before we change the rollout.'
        }
        const context={val:'I’ve got people at the door. ',camila:'Support is taking calls. ',daniel:'I need a clear release decision. '}
        reaction('Worried',current.find(r=>r.id==='open').reason,context[key]+objections[expected],90)
      }
      else if(alert?.state==='missed')
        reaction('Uneasy',missed[key],x.comment,93)
      else if(['daniel','sofia','val','vanessa'].includes(key)&&s.plan.handoff!=='clarify')
        reaction('On edge',s.plan.handoff==='commit'?'You kept a VIP date without approval.':'Sales has a date. Engineering has no release slot.',x.comment,82)
      else if(has('repair'))
        reaction('Cautious', 'You apologized after crossing a line.',x.comment,79)
      else if(has('corrected')||has('late'))
        reaction('Relieved',has('corrected')?'You corrected a risky instruction.':'Your reply arrived after the deadline.','I’m glad you came back to me. Next time, let’s settle it sooner.',72)
      else if(key==='marcus'&&has('report')&&current.find(r=>r.id==='report').delta<0)
        reaction('Skeptical','Your update left the fee forecast unverified.','Show me the settled orders before I take a number to the board.',81)
      else if(key==='daniel'&&current.some(r=>r.id==='release'&&r.delta<0))
        reaction('Concerned','Technical ownership went outside Engineering.','If the release fails, I need authority to roll it back.',79)
      else if(has('protect')&&x.pressure<=0) {
        const reason=current.find(r=>r.id==='protect').reason
        const voice={val:'I know what to tell the next guest now.',camila:'I can give buyers a clear answer now.',daniel:'That gives me a way to check the impact before we go wider.'}
        reaction('Reassured',reason,voice[key],60)
      }
      else if(x.pressure>0) rank=65
      else if(current.length){
        const last=current.at(-1)
        reason=last.id==='ask'?'You asked about a concern in my role.':last.reason
        rank=last.delta<0?60:40
      }
      return {key,mood,reason,comment,trust:x.trust,rapport:x.score,delta,rank:rank+Math.min(Math.abs(delta),8)}
    }).sort((a,b)=>b.rank-a.rank).map(({rank,...person})=>person)
  }

  // No date is invented. The status refers to the actual payment or reporting
  // rollout this week. The VIP promise is evaluated separately at noon.
  function delivery(s,f) {
    const choice=s.plan.friday
    const partial=choice==='other'&&s.plan.oncall?.dispatch?.release==='pause'
    const manual=s.variant&&window.Plan.sceneAPI.works(s.plan,'audit')
    const take=(project,result,review,next)=>({project,result,review,next})
    if(f.expected==='stop')return take(
      f.ok?'Release paused':partial?'Recovery incomplete':choice==='expand'?'Rollout blocked':'Charges unresolved',
      'The patch lifted paid orders to '+f.paid.toLocaleString('en-US')+'. Six buyers were charged twice.',
      f.ok?'You stopped the rollout when six duplicate charges surfaced.':partial?
        'You paused the rollout but left six buyers without a charge review.':
        'Six buyers were charged twice. Your order left them without a safe recovery plan.',
      f.ok?'Verify all six cases with Camila before Daniel restarts the rollout.':
        partial?'Assign Camila the six cases and confirm each resolution before resuming.':
        'Pause the affected rollout. Have Camila contact all six buyers and Daniel investigate.')
    if(f.expected==='reconcile')return take(
      f.ok?(manual?'Manual checks live':'Tracking repair pending'):choice==='expand'?'Rollout blocked':'List unresolved',
      manual?'Finance checked orders by hand. The app still missed 300 paid orders.':'The app missed 300 of 1,500 paid orders. The tracking gap stayed open.',
      f.ok?'You kept paid guests moving while the team matched the missing events.':
        'Your dispatch left the host without a reliable plan for the missing 300 orders.',
      f.ok?'Match all 300 missing events and check who still needs a receipt.':
        'Keep checkout open. Give hosts the paid list and assign Daniel to match the missing events.')
    if(f.expected==='fix')return take(
      f.ok?'Repair delayed':choice==='expand'?'Rollout blocked':'Checkout still blocked',
      'Only 1,200 of 2,000 starts became paid orders. The older form still failed.',
      f.ok?'You gave guests another way to pay while the repair waited.':
        'Checkout was still failing. Guests needed another way to pay.',
      f.ok?'Give Daniel a deadline for the form fix and track who still needs help.':
        'Open an assisted lane and put Daniel on the older checkout form.')
    if(s.variant)return take(
      f.ok?'Tracking fixed on time':choice==='expand'?'Rollout blocked':'Handoff stalled',
      'The app and ledger now agree on 1,500 paid orders. Sales stayed flat.',
      f.ok?'You restored tracking and kept the door team checking receipts.':
        'Tracking was fixed. Your dispatch added friction to a working checkout.',
      f.ok?'Check tomorrow’s event match rate and verify that buyers received their tickets.':
        'Keep the repaired reporting live. Route missing receipts to Support and monitor orders.')
    return take(
      f.ok?'Rollback live on time':choice==='expand'?'Rollout blocked':'Handoff stalled',
      'The rollback recovered '+(f.paid-1200)+' orders with no duplicate charges. That still leaves '+(1500-f.paid)+' below baseline.',
      f.ok?'You kept the working form live after the rollback recovered '+(f.paid-1200)+' orders.':
        'The rollback restored orders. Your dispatch made a working checkout harder to use.',
      f.ok?'Investigate the remaining '+(1500-f.paid)+'-order gap before testing a replacement.':
        'Keep the previous form active and ask Support to verify receipts before any wider rollout.')
  }

  // Match the decision rules in Plan. Distinguish a correct answer guessed
  // from app events from a defensible forecast sourced to actual payments.
  function revenue(s){
    const p=s.plan,ledger=!!s.ev.ledger
    const sound=p.reply===(ledger?(s.variant?'gap':'loss'):'ask')
    const eventSource=p.oncall?.forecast?.source==='events'&&sound&&p.reply==='loss'
    const result=!ledger&&p.reply==='ask'?'You held the forecast until Finance can match payments.':
      p.reply==='gross'?'Ticket value includes $40 for the venue. Afterglow keeps a $4 fee.':
      p.reply==='unknown'&&p.oncall?.forecast?.source==='events'?'App screens alone cannot establish a fee change. Verify unique payments with Finance.':
      p.reply==='unknown'?'Marcus still needs a fee figure or a verification plan.':
      !ledger?'The fee claim had no independent payment check.':
      eventSource?'The $1,200 drop matched the ledger. Cite settled orders next time so Marcus can verify it.':
      p.reply==='ask'?'Finance had already verified the payments. The board is still waiting.':
      !sound?'That forecast conflicts with the settled orders.':
      s.variant?'The missing events cost no weekly fees. The payment count stayed flat.':
      'The ledger showed 300 fewer orders at $4 each, a $1,200 weekly fee drop.'
    return {sound,result}
  }

  function evaluate(s){
    if(s.phase!=='done'||!s.plan?.friday) throw new Error('Finish Friday before requesting the week-one review.')
    const api=window.Plan.sceneAPI,p=s.plan
    const f=api.followup(s),door=OnCall.outcome(s,api),work=api.jobs(p),money=revenue(s)
    const {scores}=api.assessment(s),ready=scores.filter(x=>x.n>=2).length
    const culture=snapshot(s),people=team(s,culture,f.expected)
    const unsafe=s.alerts?.find(a=>a.state==='unsafe')
    const late=s.alerts?.find(a=>a.state==='missed')
    const conduct=keys.find(k=>{
      const x=culture.people[k]
      return x.mood==='Uneasy'&&x.rows.some(r=>r.id==='blame'||r.id==='personal-boundary')&&
        !x.rows.some(r=>r.id==='repair')
    })
    const d=delivery(s,f),project=d.project,trade=impact(s)
    const stopped=f.expected==='stop',delayed=stopped||f.expected==='fix'||f.expected==='reconcile'
    const blocked=work.find(j=>!api.feasible(j))
    const handoff=p.handoff==='clarify'
    const repaired=handoff&&(s.vip==='promised'||s.vip==='repaired')
    const scope=api.handOffs(s)[p.handoff][1]
    const why=[]
    const row=(label,action,result,tone)=>why.push({label,action:clip(action),result,tone})
    const warnings=(s.alerts||[]).filter(a=>['unsafe','missed','repaired'].includes(a.state))
    for (const a of warnings) {
      const fixed=a.state==='repaired',miss=a.state==='missed'
      const action=miss?'No decision reached '+names[a.k]+' by the deadline.':a.message||'You sent a direct reply.'
      row('Morning · '+names[a.k],action,miss?missed[a.k]:fixed?'You followed up after a delay or a risky first answer.':concern[a.k][0],fixed?'strong':miss?'mixed':'risk')
    }
    if(conduct)row('Team · '+names[conduct],'A personal remark crossed a line.','The conversation ended without a repair.','risk')
    row('Sprint · '+work.reduce((n,j)=>n+j.days,0)+' of 10 days',work.map(j=>j.title).join(' · '),
      d.result+(blocked?' '+api.problem(blocked):''),blocked||f.expected==='fix'?'mixed':stopped?'risk':'strong')
    row('Capacity · Friday',trade.waste?trade.issues.join(' '):'The team reserved '+trade.recovery+' urgent review slot'+(trade.recovery===1?'':'s')+' and ran '+trade.insights+' buyer interview'+(trade.insights===1?'':'s')+'.',
      trade.summary,trade.waste||trade.open>=4?'mixed':'strong')
    row('Noon · VIP date',api.said(s,'handoff'),(repaired?'You corrected a prior commitment. ':'')+scope,handoff?'strong':p.handoff==='commit'?'risk':'mixed')
    row('Noon · Fee forecast',api.said(s,'reply')||'No specific fee update.',money.result,money.sound?'strong':'mixed')
    row('Friday · '+(s.variant?'Event matching':'Checkout results'),trade.goal.report,trade.goal.next,trade.goal.met?'strong':'mixed')
    row('Friday · Dispatch',api.said(s,'friday')||'A different intervention.',door.text,f.ok?'strong':'risk')

    // A safety failure always wins over a high average. A delayed project,
    // disagreement or low rapport alone never triggers a poor review.
    function ending(id,title,verdict,tone,reason,career,next=d.next){
      const review=[d.review,reason].filter(Boolean).join(' ')
      return {id,title,verdict,tone,project,review,observation:d.review,career,next,people,why,ready}
    }
    if(!f.ok){
      if(p.oncall?.dispatch?.retry)return ending('charge-recovery',stopped?'Six cases still open':'Repeat payment blocked','Release at risk','risk',
        'Val stopped the request for a second payment. An absent ticket does not prove a failed charge.',
        'Sofia joins the recovery. Payment retries are on hold.',
        'Check the original payment record with Support. Contact affected buyers before asking them to try again.')
      if(stopped)return ending('charge-recovery','Six cases still open','Release at risk','risk',
        'I need a named owner for every affected buyer.','Sofia joins the recovery. Expansion waits for verified resolutions.')
      if(p.friday==='expand')return ending('blocked','Val holds the rollout','Needs intervention','risk',
        'Val kept the rollout to one door.','Sofia takes the next rollout decision. You own the recovery plan.')
      return ending('door-repair','A guest is still waiting','Needs intervention','risk',
        'Walk me through what the next person in line should do.','Val needs a revised shift plan before your next release.')
    }
    if(unsafe)return ending('warning','An open warning','Correction required','risk',
      'Your earlier instruction to '+names[unsafe.k]+' still needs a correction. '+concern[unsafe.k][0],
      'Sofia reviews your next urgent instruction with you.',concern[unsafe.k][1])
    if(conduct)return ending('conduct',delayed?'Delayed, trust strained':'On time, trust strained','Repair needed','risk',
      'Your remark made it harder for '+names[conduct]+' to speak up. I need you to address that.',
      'Sofia joins the next conversation with '+names[conduct]+'.',
      'Own the remark privately, give '+names[conduct]+' room to respond and agree on the next step.')
    if(!handoff)return ending(p.handoff==='commit'?'overpromise':'split',
      delayed?'A delay and a rift':'On time, out of sync',
      p.handoff==='commit'?'Promise at risk':'Mixed review',p.handoff==='commit'?'risk':'mixed',
      p.handoff==='commit'?'You also confirmed VIP without approval. Daniel has no delivery slot.':
        'Sales still has a date that Engineering hasn’t agreed to.',
      'Sofia joins your next client call. You own the correction.',
      'Remove the unapproved date. Ask Vanessa and Daniel to repeat the same scope back to Val.')
    if(late)return ending('deadline','The missed callback','Follow-up needed','mixed',
      'You missed the deadline for '+names[late.k]+'. '+missed[late.k],
      'You own the catch-up. Sofia checks the next deadline with you.',
      concern[late.k][1])
    if(!money.sound)return ending('forecast','A forecast to revisit','Mixed review','mixed',
      money.result,'Sofia checks the revised forecast before it goes to Marcus.',
      'Show Marcus settled orders, the $4 platform fee and what still needs verification.')
    if(blocked||p.owner!=='daniel')return ending('scope','A gap in the plan','Needs coaching','mixed',
      blocked?api.problem(blocked):'You put technical rollback outside Engineering.',
      'Daniel reviews the release plan with you before another change.',
      blocked?'Revise that scope and confirm the effort with the owner.':'Let Daniel own rollback and agree on the trigger for it.')
    if(trade.waste)return ending('rework','The cost of a second fix','Priorities need work','mixed',
      trade.issues[0],'Sofia asks you to revise the next sprint with Daniel.',
      'Name the evidence for each repair and replace any repeated work with the most urgent unmet need.')
    if(trade.open>=4||trade.wait>=25&&trade.backlog>=8)
      return ending('overload',trade.open>=4?'The recovery queue':'Two queues, one team','Staffing gap','mixed',
        trade.summary,'You take the next support shift. Camila joins your capacity review.',
        'Reserve help before opening. Pick recovery work, a door test or standby coverage based on the bottleneck.')
    const weak=scores.slice().sort((a,b)=>a.n-b.n)[0]
    const feedback={
      'Understand users':'I’m missing the link between a real customer’s experience and the work we picked.',
      'Use evidence':'I need to see how you moved from payment records to what we earn on each order.',
      'Set direction':'I’m still looking for the link between your evidence and the work that got a slot.',
      'Lead delivery':'I need a plan with the right release owner and realistic effort.',
      'Align people':'I need to see how you checked expectations with the people doing the work.',
      'Own outcomes':weak.review
    }
    if(ready<6)return ending('developing',delayed?'Time bought, work left':'A promising start',
      ready>=4?'Progressing':'Needs coaching','mixed',feedback[weak.label],
      'You keep the follow-up. Bring one fresh decision to your next review.',weak.todo)
    const aligned=repaired?'You also corrected the VIP promise before it became the plan.':
      f.host?'Sales and Engineering agreed on a limited list test.':'You kept the unapproved VIP date off the calendar.'
    if(stopped&&trade.open)return ending('followup','A pause with unfinished calls','Recovery under way','mixed',
      trade.open+' charge review'+(trade.open===1?' is':'s are')+' pending. Keep a person on each until closure.',
      'You lead the remaining calls with Camila. Daniel waits for a clean check.',
      'Verify the remaining cases and reserve more capacity next time.')
    if(!trade.queue&&trade.bugs===0)return ending('stability','A quiet pager, a longer line','Sound judgment','strong',
      'Both urgent bugs have owners and a fix. Guests waited '+trade.wait+' minutes.',
      'You lead the next door test with Val.','Measure wait times against a separate line at the next event.')
    if(!trade.queue&&trade.insights)return ending('insight','The interviews pay off','Sound judgment','strong',
      'The team collected '+trade.insights+' buyer interview'+(trade.insights===1?'':'s')+'. Val is still running one line.',
      'You own the first prototype with a returning guest.','Test a shorter path with one buyer and one host.')
    if(!trade.queue&&trade.bugs===1)return ending('triage','One more debug shift','Sound judgment','strong',
      'Support had capacity, but the second urgent bug still needs a fix.',
      'Daniel asks you to run the next incident review.','Give the second bug a deadline and update Val on the wait at the door.')
    if(trade.queue&&trade.insights)return ending('discovery','A list worth testing','Strong judgment','strong',
      'You paired the list trial with buyer interviews. Staff clocked a '+trade.wait+'-minute wait.',
      'You own the next Friday door experiment.','Compare Friday’s list against a similar shift with the old workflow.')
    if(trade.queue&&trade.bugs<2)return ending('prepared','Prepared for the rush','Strong judgment','strong',
      'The list kept the wait to '+trade.wait+' minutes. '+(trade.bugs?'One urgent bug is still open. ':'Both urgent bugs are closed. ')+(trade.backlog?'Support has '+trade.backlog+' routine case'+(trade.backlog===1?'':'s')+' left.':'The routine queue is clear.'),
      trade.backlog?'You and Camila set the follow-up schedule.':trade.bugs?'You and Daniel own the remaining defect.':'You and Val review the door trial.',
      trade.backlog?'Verify each outstanding ticket and get a closure time from Support.':trade.bugs?'Agree on a fix owner and a retest deadline before widening the release.':'Compare the door wait with a similar Friday and check for guests turned away.')
    if(stopped)return ending('contained','A delay you can defend','Strong judgment','strong',aligned,
      'You lead the buyer follow-up and the next release review.')
    if(f.expected==='reconcile')return ending('manual','The list saves the night','Strong judgment','strong',aligned,
      'You lead the next reconciliation with Finance.')
    if(f.expected==='fix')return ending('fallback','A fallback that works','Sound judgment','strong',aligned,
      'You lead the next checkout test with Daniel.')
    return ending('delivered',repaired?'A promise repaired':'On time, in sync','Strong review','strong',aligned,
      'Sofia gives you the lead at the next release review.')
  }
  return {evaluate,impact}
})()
