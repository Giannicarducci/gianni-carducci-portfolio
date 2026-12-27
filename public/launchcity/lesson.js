// One optional decision exercise. Compare a fresh plan with the same shift,
// without calling settle, writing a score, or changing the player's brief.
const Lesson=(()=>{
  'use strict'
  const e=v=>G.esc(String(v))
  const number=n=>n.toLocaleString('en-US')
  const dollars=n=>'$'+number(n)
  const labels={
    paid:'Paid orders',fees:'Weekly fees',wait:'Door wait',backlog:'Routine cases open',
    recovery:'Review slots by 8 PM',open:'Charge reviews pending',dupes:'Duplicate charges',
    bugs:'Urgent bugs open',rollback:'Rollback prep',insights:'Buyer interviews',
    waste:'Team-days of rework',logged:'App events'
  }
  const value=(z,k)=>k==='fees'?dollars(z.goal.fees):number(z[k])+(['wait','rollback'].includes(k)?' min':'')
  const days=n=>n+' team-day'+(n===1?'':'s')
  const names={
    pay:'checkout repair',count:'tracking repair',rollback:'checkout rollback',learn:'buyer interviews',
    pilot:'the door pilot',care:'buyer recovery',triage:'bug fixes',audit:'payment reconciliation',other:'exploratory work'
  }
  const brief=j=>names[j.effect]||'custom work'
  const compare=(a,b,keys)=>keys.map(k=>[labels[k],value(a,k),value(b,k)])
  const dispatch={
    stop:['Pause the rollout and have Camila check the six charges.','A stop lets the team use the review slots it already has. It takes five minutes to check one charge.','Before doors open, have Camila count the checks that can finish by 8 PM. Give every overflow case an owner and a callback time.'],
    fix:['Offer assisted checkout while Daniel investigates older phones.','Giving hosts a way to help the next guest shortens the line. Earlier failed purchases still count.','Have Val log each assisted attempt and its result. Have Daniel reproduce the first failure before widening the release.'],
    reconcile:['Keep payments open and reconcile missing events.','A paid guest can still have a valid ticket when the app misses an event. The hosts can look up the order.','Have Camila verify the receipt before anyone suggests paying again. Ask Daniel for the remaining unmatched IDs at the daily check.'],
    monitor:['Keep the working path live and monitor delivery.','Checking delivery gives hosts a safe next step. A Friday instruction cannot change the number of orders already paid.','Sample paid order IDs with Camila after doors open. If a receipt has no usable ticket, assign that guest a callback before expanding.']
  }
  function drill(s,api){
    const p=s.plan,z=api.impact(s),tracking=z.goal.kind==='tracking'
    const simulate=patch=>api.impact({...s,plan:{...p,...patch}})
    const trial=(title,move,why,next,rows)=>({title,move,why,next,rows})
    if(!z.ok&&dispatch[z.expected]){
      const b=simulate({friday:z.expected}),[move,why,next]=dispatch[z.expected]
      return trial(z.dupes?'How much can a pause fix by 8 PM?':'What can Friday’s call still change?',
        'Keep the sprint fixed. Change only the 7:40 PM instruction. '+move,why,next,
        compare(z,b,z.dupes?['recovery','open','wait']:['wait','backlog','paid']))
    }
    if(!z.queue&&api.works(p,'pilot')&&p.handoff!=='clarify'){
      const b=simulate({handoff:'clarify'})
      return trial('Can a finished pilot sit unused?',
        'Keep the list you built. Ask Sofia to approve a one-door test and have Vanessa correct the full launch date with Val.',
        'The team prepared the list, but the handoff kept it closed. Clear scope lets the venue use the same work.',
        'Before scheduling the next test, ask Val to repeat the agreed scope and name the person handling late changes. Stop the test if valid guests get turned away.',
        compare(z,b,['wait','paid']))
    }
    // A forecast is made at noon. This exercise holds the app count
    // constant and changes only what Finance finds, before sprint work.
    const forecast=()=>{
      const normal=z.goal.targetOrders,reported=normal-300
      const ledger=tracking?normal:reported,other=tracking?reported:normal
      const loss=n=>dollars((normal-n)*z.goal.unitFee)
      const chosen={loss:'You reported a fee loss.',gap:'You reported a tracking gap.',ask:'You held the forecast.',gross:'You counted the ticket price as revenue.'}[p.reply]||'The forecast remained uncertain.'
      return trial('What would change your forecast at noon?',
        chosen+' Suppose Finance found '+number(other)+' settled orders with the same '+number(reported)+' app events.',
        'Against '+number(normal)+' usual orders, each missing settlement costs '+dollars(z.goal.unitFee)+' in fees before refunds. A missing event alone costs no fee.',
        'Before quoting a loss to Marcus, match unique order IDs to the bank. If the records are unavailable, agree on a time to update him.',
        [['Settled at noon',number(ledger),number(other)],['App events',number(reported),number(reported)],['Fee shortfall',loss(ledger),loss(other)]])
    }
    if(s.quick||p.reply!==(!s.ev?.ledger?'ask':tracking?'gap':'loss'))return forecast()
    const jobs=api.jobs(p),total=jobs.reduce((t,j)=>t+j.days,0)
    // Replacing a task must keep the three slots and ten-day limit.
    function replace(id){
      if(p.order.includes(id)||p.custom?.[id])return
      const add=api.projects[id][1]
      const score=j=>!api.feasible(j)||j.effect===(tracking?'pay':'count')?0:['care','pilot'].includes(j.effect)?2:1
      const out=[2,1,0].filter(i=>total-jobs[i].days+add<=10&&i!==z.delivery)
        .sort((a,b)=>score(jobs[a])-score(jobs[b]))[0]
      if(out===undefined)return
      const order=p.order.slice()
      order[out]=id
      const b=simulate({order})
      return {b,move:'Replace '+brief(jobs[out])+' in slot '+(out+1)+' with '+names[id]+'. The sprint uses '+days(total-jobs[out].days+add)+' of 10.'}
    }
    if(z.delivery===3){
      const swap=replace(tracking?'count':'pay')
      if(!swap)return forecast()
      const {move,b}=swap
      return trial('What would a different sprint have shipped?',move+' Compare results just before Friday’s call.',
        tracking?'Repairing measurement fills in events for purchases the bank already settled.':'The repair gets more buyers through checkout. It also exposes a repeat-charge risk.',
        tracking?'Ask Daniel to reconcile the next day’s events by order ID. Report a sales increase only if the bank shows more paid orders.':'Ask Daniel to test two taps on the same order. Stop the rollout on the first duplicate and send the charge to Camila.',
        compare(z,b,tracking?['logged','paid','fees']:['paid','fees','dupes']))
    }
    if(p.owner!=='daniel'){
      const b=simulate({owner:'daniel'})
      if(b.rollback!==z.rollback)return trial('Can naming an owner buy back time?',
        'Assign the technical rollback to Daniel. Keep staffing and scope unchanged.',
        z.dupes?'Daniel can prepare the rollback directly. An engineer can review a charge only if the full check fits after that work.':'Daniel can start the rollback without an extra handoff. That saves preparation time even if the team never has to revert.',
        z.dupes?'Before the release, time one rollback with Daniel. Ask Camila how many checks Support must cover if the drill runs five minutes late.':'Ask Daniel to time a rollback rehearsal. Agree who can call a halt and how long guests would need a fallback.',
        compare(z,b,z.dupes?['rollback','recovery','open']:['rollback','wait']))
    }
    if(z.open&&!api.works(p,'care')){
      const swap=replace('care')
      if(swap&&swap.b.open<z.open)return trial('Which task would you trade for review time?',swap.move,
        'Buyer recovery reserves time for charge checks. Moving work out of the sprint also removes its coverage.',
        'Ask Camila for five-minute review slots by 8 PM. Before dropping another task, ask its owner which customer problem would remain open.',
        compare(z,swap.b,['open','wait','bugs']))
    }
    // A pure reorder keeps both the work and its cost identical. Prefer
    // competing customer outcomes over an arbitrary best-score ranking.
    const d=z.delivery
    const rivals=[0,1,2].filter(i=>i!==d&&api.feasible(jobs[i])&&jobs[i].effect!==jobs[d].effect)
    const rank=i=>[z.open?'care':'pilot','care','triage','learn'].indexOf(jobs[i].effect)
    rivals.sort((a,b)=>(rank(a)<0?9:rank(a))-(rank(b)<0?9:rank(b)))
    for(const i of rivals){
      const order=p.order.slice()
      order[d]=p.order[i];order[i]=p.order[d]
      const b=simulate({order})
      if(b.waste!==z.waste||b.expected!==z.expected)continue
      const keys=['open','paid','wait','backlog','bugs','insights','rollback'].filter(k=>z[k]!==b[k])
      if(!keys.length)continue
      const move='Swap '+brief(jobs[d])+' in slot '+(d+1)+' with '+brief(jobs[i])+' in slot '+(i+1)+'. Both plans use '+days(total)+'.'
      const door=keys.includes('wait')&&jobs[i].effect==='pilot'
      const why=tracking?'Earlier tracking repair gives Support fewer orders to reconcile before opening. The bank total stays fixed.':
        'Earlier checkout work saves attempts that would otherwise fail. The fee difference is '+dollars(Math.abs(z.goal.fees-b.goal.fees))+'.'
      const tradeoff=door&&(b.paid-z.paid)*(b.wait-z.wait)>0
      const next=keys.includes('open')?'Ask Camila to count checks that fit before 8 PM. Protect those slots before moving other work ahead of buyer recovery.':
        tradeoff?'To offset that fee gap, a faster line would need '+number(Math.abs(z.paid-b.paid))+' extra paid orders at '+dollars(z.goal.unitFee)+' each. Ask Val to count abandoned purchases separately from guests who already paid.':
        door?'Have Val time the first wave and count walkaways on two comparable Fridays. Agree how much waiting justifies moving the pilot ahead.':
        tracking?'Set a daily reconciliation deadline with Daniel. If unmatched orders remain, ask Support how many guests still need a ticket.':
        'Ask Daniel to count settled orders per 2,000 starts after release. Check for duplicate charges before expanding.'
      return trial(door?'What does a shorter door line cost?':'Which task earns the earlier slot?',move,why,next,compare(z,b,keys.slice(0,3)))
    }
    return forecast()
  }
  function view(s){
    if(s?.phase!=='done'||s.plan?.order?.length!==3||typeof Plan==='undefined')return ''
    const lesson=drill(s,Plan.sceneAPI)
    const rows=lesson.rows.map(([label,a,b])=>'<tr><th scope="row">'+e(label)+'</th><td>'+e(a)+'</td><td>'+e(b)+'</td></tr>').join('')
    return '<details class="pm-lesson"><summary><small>PM practice</small><strong>'+e(lesson.title)+'</strong></summary>'+
      '<div><section><p>'+e(lesson.move)+'</p><p>'+e(lesson.why)+'</p></section>'+
      '<table aria-label="Simulated comparison"><thead><tr><th scope="col">Simulation</th><th scope="col">This run</th><th scope="col">What if</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="pm-next"><b>Try next week</b> '+e(lesson.next)+'</p></div></details>'
  }
  return {view}
})()
