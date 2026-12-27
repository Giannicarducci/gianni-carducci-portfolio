const Director=(()=>{
 const team=['daniel','sofia','vanessa','camila','marcus','val']
 const labels=['Fractured','Guarded','Skeptical','Open','Receptive','Confident','Trusted']
 function bond(s,k){
  const record=(s.relations??={})[k]??={score:0,history:[]}
  record.score=Math.round(Math.max(-3,Math.min(3,Number(record.score)||0)))
  if(!Array.isArray(record.history))record.history=[]
  record.label=labels[record.score+3]
  return record
 }
 function relate(s,k,delta,detail){
  if(!team.includes(k))return
  const b=bond(s,k)
  b.score=Math.max(-3,Math.min(3,b.score+delta))
  b.history.push({time:s.min,detail,delta});bond(s,k)
 }
 const btn=(a,id,txt,cl='btn')=>'<button class="'+cl+'" data-a="'+a+'" data-id="'+esc(id)+'">'+txt+'</button>'
 const name=k=>Chat.people[k].name.split(' ')[0]
 function relationships(s){
  return '<div class="stack"><p class="muted">People remember how you work with them. Their expectations shape later conversations. Open a name to see why.</p>'+team.map(k=>{
   const b=bond(s,k),p=Chat.people[k],follow=s.chat?.promises?.[k]
   return '<details class="person"><summary>'+face(k,42)+'<span><strong>'+p.name+'</strong><small>'+p.role+'</small></span><b class="'+(b.score<0?'skeptical':b.score>0?'confident':'')+'">'+b.label+'</b></summary><div class="stack">'+
   '<p>'+esc(Room.people[k][0])+'</p>'+(follow?'<p>Your last commitment · “'+esc(follow.text)+'”</p>':'')+
   (b.history.length?b.history.slice(-5).reverse().map(t=>'<p class="muted">'+(t.prev?'Past case':time(t.time))+' · '+esc(t.detail)+'</p>').join(''):'<p class="muted">No change in trust yet.</p>')+
   (s.phase==='play'?btn('contact',k,'Talk to '+name(k),'btn alt'):'')+'</div></details>'
  }).join('')+'</div>'
 }
 function carry(s){
   let obj={}
   for(const k of team){
    const b=bond(s,k)
    const score=Math.sign(b.score)
    if(score)obj[k]={score,label:labels[score+3],history:[{prev:true,delta:0,detail:name(k)+' remembers your working relationship as '+b.label.toLowerCase()+'. This is a new case with new facts.'}]}
   }
   return obj
 }
 function interrupt(s,before,action){
   function ping(k,text,due){
    const item={k,text,due,time:s.min,seen:false,state:'waiting'}
    ;(s.alerts??=[]).push(item)
    Chat.notify(s,k,text,s.min)
   }
   const early=s.career&&action==='Brief ready'
   if(!s.alerts?.length&&(early||s.min>=575||/stand-up|customer call|walkthrough/i.test(action))){
    if(s.vip==='promised')ping('val','My operations lead is about to print a VIP date on the staff guide. Is that release approved? I need an answer before 10:30.',630)
    else if(/customer call/i.test(action))ping('daniel','I need to know which failure you want me to reproduce before 10:30. Which customer path should I try first?',630)
    else ping('camila','A buyer wants to try paying again after seeing a blank screen. I need a reply before 10:30. What should I tell them to check first?',630)
   }
   const boardAt=s.career?600:650
   if((early||before<boardAt&&s.min>=boardAt)&&!s.alerts?.some(a=>a.k==='marcus'))ping('marcus',s.ev.ledger?'We have finance records. Can I use the dashboard number to update our fee forecast? Send me your reasoning by '+(s.career?'10:55.':'11:35.'):'I see fewer mobile purchases. Can I cut the fee forecast based on this? I need your read by '+(s.career?'10:55.':'11:35.'),s.career?655:695)
 }
 // Interpret only the player's words. Model output and meeting transcripts
 // cannot authorize an action. Scope a negative to its own verb, so “don't
 // check, just retry” is the opposite of “don't retry, check the charge”.
 const clean=message=>String(message||'').toLowerCase().replace(/[’']/g,'')
   .replace(/\b(?:dont|doesnt|shouldnt|wouldnt|mustnt|cant|cannot|couldnt|wont|isnt|arent|wasnt|werent|hadnt|havent|hasnt|didnt)\b/g,'not')
   .replace(/\b(?:nobody|no one|neither of them) (?:should|can|must|may)\b/g,'should not')
   .replace(/\b(?:under no circumstances|by no means)\b/g,'never')
   .replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/\s+/g,' ').trim()
 const negative=/\b(?:not|never|no|without|avoid|prevent|stop|block|pause|hold(?: off)?|wait|delay|defer|suspend|skip|ignore|before|no need|refuse|refrain from|instead of|rather than|too early)\b(?: (?:to|for|on|from|off|any|a|the|just|ever|need|please|them|let|letting|anyone|someone|customer|buyer|ask|asking|tell|telling|have|allow|allowing|should|have|be|immediately|bother|simply|blindly|already|our|that|another|even|them|yet|more|first|further|anyone|go|and|or|they|she|he|we|go ahead|proceed|with|temporarily|actually|possible|buyers|by|you|us|new|your|second|either|at all|think|try|trying|attempting|make|request|recommend|advising|advise|asking|let|customers|him|her|suggest|suggesting|having)){0,7} $/
 function actions(t,pattern){
   return Array.from(t.matchAll(pattern),m=>{
     const before=t.slice(0,m.index).split(/[.,!?;]|\b(?:but|instead(?! of)|however|then|because|yet|though)\b/).at(-1)
     const no=negative.test(before)&&!/\b(?:hold off|pause|wait|stop) and $/.test(before)||/\b(?:stop|suspend|avoid|prevent|hold|block|freeze) (?:\w+ ){0,4}(?:from |on )$/.test(before)
     return {at:m.index,no,verb:m[0],before,after:t.slice(m.index+m[0].length)}
   })
 }
 const active=a=>a.some(x=>!x.no)
 const blocked=a=>a.some(x=>x.no)
 const label={
   verify:'Hold retry · Check order',retry:'Unverified retry · Blocked',
   withhold:'Keep date off guide',print:'Unapproved date · Blocked',
   keep:'Forecast on hold',report:'Use verified orders',guess:'Unsupported forecast · Blocked',
   test:'Reproduce the reported issue',ack:'Update promised · Decision pending'
 }
 function interpret(s,item,message){
   const t=clean(message)
   const result=(state,action='')=>({state,action,label:label[action]||''})
   const unknown=result('waiting'),unclear=result('clarify'),acknowledged=result('acknowledged','ack')
   const safe=a=>result('answered',a),risk=a=>result('unsafe',a)
   if(!t)return unknown
   const ack=/\b(?:ill|i will|follow up|we will|well|update|checking|give me|will review|let me check|get back|circle back|report back)\b/.test(t)&&/\b(?:by|within|minutes?|mins?|noon|hours?|in \d+)\b|\d:\d{2}/.test(t)
   const pending=ack&&/\b(?:ill|i will|we will|well|let me|im|currently) (?:check|verify|reconcile|confirm|review|investigat|look|ask|compar|updat)/.test(t)
   const checks=actions(t,/\b(?:check(?!out)|make sure|see (?:whether|if)|establish|match|confirm(?!ation)|verif|reconcil|look up|search|inspect|validat|investigat|audit|review|compare|trace|escalat|find|ask|consult|examine|open|pull up|locate)\w*/g)
   const proof=checks.filter(x=>!x.no)
   const bypass=blocked(checks)||/\b(?:without|skip|ignore|bypass|disregard|forget|no need (?:for|to(?: wait for)?)|not (?:bother )?(?:with|using|consulting|waiting for|use|consult|wait for)) (?:the |a |any |our )?(?:ledger|bank|finance|checks?|approval|authorization|reconciliation|verification|sofia|payment records?|settled orders?|sign.off)\b/.test(t)
   const condition=/\b(?:only (?:after|when|if|once)|provided|provided that|after|once|until|unless|when|if)\b/
   const ambiguous=/\b(?:maybe|perhaps|probably|possibly|might|not sure|unclear|it depends|i guess|i suppose|could be|either|or maybe|unsure|up to you|use your (?:judgment|judgement))\b/.test(t)
   const bare=/^(?:ok(?:ay)?|yes|no|sure|go ahead|go for it|do it|do that|go with it|sounds good|fine|not yet|wait|hold on|proceed|carry on|do whatever)[.! ]*$/.test(t)
   if(item.k==='camila'){
     const receipt=/\b(?:charg\w*|payments?|orders?|tickets?|wallet|receipts?|settle\w*|duplicate|transactions?|bank|authori[sz]\w*|card|debit|billed|billing|sales? record|purchase|pending|purchase history)\b/.test(t)
     const tries=actions(t,/\b(?:re-?tr(?:y|ies|ying)|pay(?:ing)? (?:again|twice|a second time|once more)|try(?:ing)? (?:again|once more)|recharge|reattempt|buy(?:ing)? (?:another|again)|another (?:payment|purchase|attempt|charge|ticket)|resubmit\w*|second (?:payment|purchase|charge|attempt)|(?:tap|hit|press|click)(?:ping|ting|ing)? (?:the )?pay(?: button)?(?: again)?|payment twice|charg(?:e|ing) (?:them |the buyer |the card )?(?:again|a second time|twice)|run (?:the|their) card again)\b/g)
     const withheld=blocked(tries)||!tries.length&&(/\b(?:tell|ask) (?:them|the buyer|the customer) to (?:hold off|wait)\b/.test(t)||/^(?:please )?(?:hold off|wait)(?: for now)?[. !]*$/.test(t))||/\b(?:hold|pause|wait|suspend|stop|freeze) (?:off |on )?(?:all |any |further |the )?(?:payments?|retries|charges?|purchases?|attempts?)\b/.test(t)
     const paidCheck=/\b(?:no (?:paid |matching |valid |settled |existing |pending |successful |previous |original |prior )*(?:order|charge|payment|transaction|authorization|debit)|payment (?:failed|was declined|declined)|declined (?:card|payment)|not (?:been )?charged|not go through|not (?:been )?paid|nothing (?:was )?(?:charged|settled))\b/.test(t)
     const safeCondition=paidCheck&&condition.test(t)&&!/\b(?:unless|except when) (?:we |they |there )?(?:have |is )?no (?:charge|payment|order)/.test(t)
     const danger=/\b(?:anyway|regardless|even if|without (?:checking|verifying)|no ticket|no receipt|no email|blank screen|no confirmation|empty wallet|missing (?:email|receipt|confirmation)|did not get (?:an? )?(?:ticket|receipt))\b/.test(t)
     if(tries.length&&(ambiguous||/\?$/.test(t)&&!withheld&&!proof.length))return unclear
     const proposed=tries.filter(x=>!x.no)
     const unsafeAttempt=proposed.some(x=>{
       if(bypass||/\b(?:anyway|regardless|even if)\b/.test(t))return true
       if(safeCondition)return false
       if(danger)return true
       const earlier=proof.some(p=>p.at<x.at)&&!/\b(?:before|prior to)\s+(?:we |they |you )?(?:verif|check|confirm|match)/.test(x.after)
       const conditional=/^\s*(?:and |but )?(?:only )?(?:after|once|when|if)\b/.test(x.after)&&proof.some(p=>p.at>x.at)
       return !receipt||!(earlier||conditional)||/^\s*(?:now|immediately)\b/.test(x.after)
     })
     if(unsafeAttempt&&withheld)return unclear
     if(unsafeAttempt)return risk('retry')
     if(pending&&!withheld&&!safeCondition)return acknowledged
     if(withheld||proposed.length&&safeCondition||receipt&&proof.length&&!bypass)return safe('verify')
     if(tries.length||bare||bypass&&receipt||/\b(?:payment first|pay now|try it|give it another shot|let them pay)\b/.test(t))return unclear
   }else if(item.k==='val'){
     const print=actions(t,/\b(?:print\w*|publish\w*|announc\w*|advertis\w*|put (?:it|a date|the date) (?:on|in))\b/g)
     const conditional=/\b(?:only (?:after|if|when|once)|after|once|until|wait for|pending|subject to|unless)\b.{0,34}\b(?:sofia|sign.off|approval|authorization)\b/.test(t)
     const denied=/\b(?:not (?:been |yet )?(?:approved|confirmed|signed off|authorized|final)|no (?:firm |approved |confirmed )?(?:date|approval|sign.off)|unapproved|unconfirmed|tentative|remove the date|leave (?:it|the date) (?:out|off)|hold (?:the|off)|postpone|withdraw|keep (?:it|the date) off|not (?:promise|commit|confirm)|not yet)\b/.test(t)
     const claimed=/\b(?:release|it|date|launch|vip) (?:is |has been |was )?(?:approved|confirmed|final)|\bsofia (?:has )?(?:approved|signed off)/.test(t)
     if(ambiguous&&print.length)return unclear
     if(blocked(print)&&active(print))return unclear
     if(blocked(print)||conditional&&!bypass)return safe('withhold')
     if(active(print)&&denied&&!(bypass||/\b(?:anyway|regardless|despite)\b/.test(t)))return unclear
     if(active(print)||claimed||/^(?:yes|go ahead|approved|confirmed)\b/.test(t)&&!denied)return risk('print')
     if(pending)return acknowledged
     if(denied||/^no[.!, ]*$/.test(t)||/\b(?:no|not|wait|stop|hold|avoid|open|retract)\b.{0,32}\b(?:date|release|confirmation|reservations?|promise|two weeks|deadline|vip)\b/.test(t))return safe('withhold')
     if(bare||bypass||/\b(?:print|proceed|commit)\b/.test(t))return unclear
   }else if(item.k==='daniel'){
     const targets=/\b(?:phones?|older|mobile|devices?|browser|ios|android|checkout|wallet|email|receipt|payment|pay|iphone|safari|screen|form|retry|order|ticket|card|purchase|confirmation|bank)\b/.test(t)
     const test=actions(t,/\b(?:test|try|prioritiz|start|check(?!out)|replicat|reproduc|walk|trac|compar|follow|review|focus|simulate|replay|inspect|run|debug)\w*/g)
     if(pending||ack&&!targets)return acknowledged
     if(targets&&active(test)&&!ambiguous)return safe('test')
     if(targets&&blocked(test)||bare||active(test)&&!targets)return unclear
   }else if(item.k==='marcus'){
     const money=/\b(?:fees?|revenue|forecasts?|income|projection|estimate|guidance|outlook|target|numbers?)\b|\$/.test(t)
     const ledger=/\b(?:ledger|finance|bank|settle\w*|paid orders|payment record|reconcil\w*|transaction\w*|actual (?:sales|orders)|payments?)\b/.test(t)
     const events=/\b(?:events?|dashboard|analytics|app (?:data|numbers|counts?|purchases)|screen|funnel|tracking)\b/.test(t)
     const changes=actions(t,/\b(?:cut|lower|reduc|decreas|slash|adjust|chang|revis|touch|rais|increas|updat|drop|forecast a loss|report a loss|write down)\w*/g)
       .filter(x=>!/^\s+(?:me|you|us|them|the team)\b/.test(x.after)&&!/\b(?:send|give) (?:you |me )?(?:an? |the )?$/.test(x.before))
     const use=actions(t,/\b(?:use|using|rely on|relying on|trust|quote|go with|take|go by|base (?:it|this|that|the forecast) on|based on|report|reporting|believe|accept)\b/g)
       .filter(x=>/^(?: (?:just|only|these|those|the|our|this|that|app|mobile|purchase|current|raw|from|your|as|number|numbers|new|on|event)){0,5} (?:dashboard|analytics|screen|events?|app|tracking|funnel)\b/.test(x.after))
     const freeze=/\b(?:(?:keep|leave|hold|maintain|freeze|pause|defer|delay|stick (?:to|with)) (?:our |the |your |current |existing |original |fee |revenue |quarterly |official |company |companys )*(?:forecast\w*|projections?|outlook|estimate|guidance|numbers?|it|that|this|off)|(?:forecast|projection|it) (?:stays?|remains?|is) (?:flat|unchanged|the same|as is|on hold)|no (?:changes?|cut|adjustment)|hold (?:on|off)|wait for (?:finance|the ledger))\b/.test(t)
     const noCut=blocked(changes)||freeze||blocked(use)
     const actionAt=use.concat(changes).filter(x=>!x.no).sort((a,b)=>a.at-b.at)[0]?.at??-1
     const evidenceCheck=proof.some(p=>p.at<actionAt&&/\b(?:ledger|finance|settle\w*|orders?|payments?|transactions?|bank)\b/.test(t.slice(p.at,actionAt)))
     const settledFirst=ledger&&!/\b(?:regardless|anyway|despite|immediately|now and|later)\b/.test(t)&&(/\b(?:after|once|only when|only if|until|pending|before) .{0,48}\b(?:check|verif|confirm|match|reconcil|settle|paid|ledger|payments?|finance|bank)/.test(t)&&!/\b(?:cut|change|reduce|use|lower|adjust|update)\b.{0,50}\bbefore\b/.test(t)||evidenceCheck)
     const citesLedger=s.ev.ledger&&ledger&&(s.variant?/\b(?:flat|unchanged|stable|no loss|no drop|1500)\b/.test(t):/\b(?:1200|300 fewer|shortfall|300 less)\b/.test(t))
     if(ambiguous&&(changes.length||use.length))return unclear
     if((active(use)||active(changes))&&bypass)return risk('guess')
     if((active(use)||active(changes))&&noCut&&!settledFirst&&!citesLedger)return unclear
     if(active(use)&&!settledFirst&&!citesLedger)return risk('guess')
     if(active(changes)&&(!settledFirst||citesLedger)&&(!s.ev.ledger||s.variant||!ledger))return risk('guess')
     if(noCut&&(money||events||ledger||freeze||blocked(changes)))return safe('keep')
     if(pending)return acknowledged
     if(citesLedger&&money&&!bypass)return safe('report')
     if(settledFirst&&!bypass)return safe('keep')
     if(!bypass&&proof.length&&(ledger||money||events))return safe('keep')
     if(!bypass&&events&&ledger&&/\b(?:no[, .]|not (?:the same as |equal to )?(?:settled|payments?|orders?|revenue|sales)|not enough|different)\b/.test(t))return safe('keep')
     if(!bypass&&ledger&&/\b(?:hold|wait|not enough|insufficient|pending|need|first|uncertain|only use|use (?:the )?(?:actual )?(?:ledger|bank|finance|settled|paid))\b/.test(t))return safe('keep')
     if(bare||changes.length||use.length||bypass&&(money||ledger||events))return unclear
   }
   return ack?acknowledged:unknown
 }
 function triage(s,item,message){
   const verdict=interpret(s,item,message).state
   return verdict==='clarify'?'waiting':verdict
 }
 function handleAlerts(s){
   for(const item of s.alerts||[]){
    if(item.state==='answered'||item.state==='repaired')continue
    const actions=(s.chat?.threads?.[item.k]||[]).filter(m=>m.mine&&!m.group&&!m.social&&!m.inquiry&&m.time>=item.time)
    for(const m of actions.slice(item.observed||0)){
      item.observed=(item.observed||0)+1
      const answer=triage(s,item,m.text)
      if(answer==='waiting'||(item.state==='unsafe'&&answer==='unsafe'))continue
      const onTime=m.time+5<=item.due
      if(answer==='acknowledged'){
        if(item.state==='waiting'&&onTime){item.state=answer;item.seen=true;G.record('Acknowledged · '+name(item.k),'A resolution is still due by '+time(item.due)+'.')}
        continue
      }
      item.message=m.text;item.seen=true
      if(answer==='unsafe'){
        item.state=answer
        G.relate(item.k,-1,'Risky direction on the '+time(item.time)+' request. Clarify before the team acts.')
        const warning=({camila:'I’m holding that retry. Could this charge them twice? Tell me what to verify first.',val:'I’m worried we’re printing a date without sign-off. Can you confirm who approved this?',marcus:'Are we sure about the fee loss? I need a check against actual transactions.'})[item.k]
        if(!m.assignment)Chat.notify(s,item.k,warning);G.record('Needs correction · '+name(item.k),warning)
        G.toast(name(item.k)+' raised a concern. Check Messages.')
      }else{
        const wasUnsafe=item.state==='unsafe'
        item.state=wasUnsafe||item.state==='missed'||!onTime?'repaired':'answered'
        G.relate(item.k,item.state==='repaired'&&!wasUnsafe?0:1,item.state==='repaired'?'You closed the loop after a risky or delayed reply.':'You addressed a time-sensitive request.')
        G.record('Responded to '+name(item.k),m.text)
      }
    }
    if(['waiting','acknowledged'].includes(item.state)&&(s.min>=item.due||s.phase!=='play')){
      item.state='missed';item.seen=true
      const text=({camila:'I sent our standard receipt check and held the customer’s retry. I needed an answer sooner.',daniel:'I moved testing to the next available slot. I had no specific path from Product.',val:'I had to remove the date from the staff guide. My team was waiting for clarity.',marcus:'I left mobile out of the update. I needed an explicit answer about the forecast.'})[item.k]
      G.relate(item.k,-1,'The request from '+time(item.time)+' went unanswered by the deadline.')
      Chat.notify(s,item.k,text,s.min);G.record('Missed follow-up · '+name(item.k),text)
    }
   }
 }
 function nextAlert(s){
   const item=s.alerts?.find(i=>i.state==='waiting'&&!i.seen)
   if(item&&s.phase==='play'){item.seen=true;G.save();G.modal('interruption',item.k)}
 }
 function alertView(s,k){
  const p=s.alerts.find(i=>i.k===k)
  return '<div class="row">'+face(k,55)+'<div><h3>'+Chat.people[k].name+'</h3><span class="muted">'+Chat.people[k].role+' · '+time(p.time)+'</span></div></div><p class="quote">“'+esc(p.text)+'”</p><div class="eyebrow">Waiting until '+time(p.due)+'</div><div class="row wrap">'+btn('contact',k,'Write a reply')+btn('dismiss','','Return to work','btn alt')+'</div><p class="muted">Opening the thread is free. This request stays in Messages.</p>'
 }
 function pending(s){
  const a=s.alerts?.filter(x=>['waiting','acknowledged','unsafe'].includes(x.state))||[]
  return a.map(x=>btn('contact',x.k,icon('clock',17)+name(x.k)+' needs a reply by '+time(x.due),'pendingReply')).join('')
 }
 const caseIds=[2,4,8,12,9,10]
 function mentor(s){
   const done=s.phase==='done', ev=s.ev
   if(done){
    const r=Plan.report(s),rows=r.scores.map((v,i)=>({...v,practice:caseIds[i]})).sort((a,b)=>a.n-b.n)
    const weak=rows[0],strong=rows.at(-1)
    return {tip:'Your strongest area here was “'+strong.label+'”. '+strong.because+' Next, work on “'+weak.label+'”. '+weak.todo,caseId:weak.practice}
   }
   if(s.phase==='friday')return {tip:'Read your stop rule one more time. Who is already working at the door? Count the minutes before assigning that person again. Who will help the buyer while you investigate?',caseId:9}
   if(s.phase==='defense')return {tip:s.plan?.handoff?'Separate paid orders from signals in the app. Which source supports your forecast? Tell Marcus what would make you revise it.':'Imagine Vanessa forwards your exact words to Val. Which sentence could someone mistake for an approved date? Give them a next update they can count on.',caseId:9}
   if(s.phase!=='play')return {tip:'Keep your explanation short. Separate what you observed from what you believe, then name the risk you are willing to accept. I’ll review your decision after Friday.',caseId:9}
   const requests=s.alerts?.filter(a=>['waiting','acknowledged','unsafe'].includes(a.state))||[]
   if(requests.length)return {tip:name(requests[0].k)+' has a question waiting. A useful holding reply explains what you can confirm now, what you still need and when you’ll respond.',caseId:9}
   if(s.vip==='promised')return {tip:'Someone is counting on a date you gave them. Find out who can actually approve it. Then decide whether to correct the expectation or protect the scope.',caseId:9}
   if(!Object.keys(ev).length)return {tip:'Before taking a position, get three perspectives. Try the product, talk to a customer-facing teammate and ask who owns the outcome. Which conversation might change your first impression?',caseId:1}
   if(!ev.customer&&!ev.venue&&!ev.tickets)return {tip:'Look for one actual incident. Ask for a specific buyer, what they tried, and what happened next. A request for a feature may hide a different problem.',caseId:2}
   if(!ev.ledger)return {tip:'What does your main chart actually count? Think of a second, independent record that would still exist if the app stopped reporting events. Find it in Analytics.',caseId:4}
   if(!ev.tech)return {tip:'Now look for a mechanism. Ask Daniel to reproduce the issue on a specific device. What result would make you change your hypothesis?',caseId:5}
   if(!ev.test)return {tip:'You’ve heard the team’s account. Try buying a ticket yourself on both device types. Trace the money if you refund it. Which measure should change?',caseId:7}
   if(!s.issues?.length)return {tip:'Get concrete. Write one issue on the engineering board. State the problem, who owns it and what a tester should see when the work is done.',caseId:11}
   return {tip:'Compare the customer benefit, effort and business impact of your top three priorities. Which assumption, if wrong, would change their order?',caseId:8}
 }
 function coaching(s){
  const replay=text=>typeof G==='undefined'||!G.icon?'':'<button type="button" class="fc-listen" data-a="listen" data-id="mentor" data-words="'+esc(text)+'" aria-label="Hear Rae’s advice" title="Replay dialogue">'+G.icon('sound',16)+'</button>'
  const {tip}=mentor(s)
  const hist=(s.coaching||[]).slice(-3).map(t=>'<article class="coachTurn"><strong>'+esc(t.ask)+'</strong><p>'+esc(t.answer)+'</p><div class="spread"><small>'+esc(t.mode)+'</small>'+replay(t.answer)+'</div></article>').join('')
  return '<div class="row">'+face('mentor',54)+'<div><h3>Rae Morgan</h3><span class="muted">PM mentor · Private session</span></div>'+replay(tip)+'</div><p>'+esc(tip)+'</p>'+
    (s.sheetSummary?'<details class="aiDetails"><summary>Your workbook</summary><p>'+esc(s.sheetSummary)+'</p></details>':'')+
    hist+'<div class="stack"><label for="mentorAsk">Ask about your approach · no time cost</label><textarea id="mentorAsk" maxlength="640" rows="3" placeholder="What does a good product brief look like?">'+esc(s.askDraft||'')+'</textarea>'+(typeof Mic==='undefined'?'':Mic.panel('mentor'))+'<div class="row wrap">'+btn('mentor-send','','Ask Rae')+btn('ai','',AI.label(),'btn ghost')+'</div></div>'
 }
 // Worked examples use fictional situations. They teach a method without
 // claiming anything about this run or supplying a scored decision.
 const lessons=[
  [/\b(?:product|pm|project|sprint|decision|one.page|noon) brief\b|\bbrief(?:ing)?\b|\bprd\b|requirements document/,
   'A product brief makes a decision easy to discuss. Name the user, evidence, proposed change, trade-off and success measure.',
   'Sample brief for a library. “Readers abandon renewals at login. Four of six observed readers got stuck there. Test a sign-in link before redesigning search. Track completed renewals and watch for account lockouts.”',
   'What would you leave out to make room for your idea?'],
  [/\b(?:roll[ -]?backs?|roll(?:ing)? (?:it |a release )?back|revert(?:ing)? a release)\b/,
   'A rollback restores a previous working version after a release causes trouble. Pausing stops expansion. Neither automatically repairs harm already done.',
   'Suppose a new library app blocks renewals. Engineering could restore the last version while staff contact readers who missed a deadline.',
   'Who can reverse the change, and what would show that people have recovered?'],
  [/\b(?:stop rule|stop condition|guard ?rails?|safety threshold|kill switch)\b/,
   'A guardrail is a limit on harm. A stop rule says what signal crosses that limit, who responds and what happens next.',
   'In a reminder trial, one message sent to the wrong recipient could trigger a pause by the trial lead and a privacy check.',
   'How quickly could your team detect the signal?'],
  [/\b(?:purchase events?|app events?|tracking events?|analytics events?|paid orders?|settled (?:orders?|payments?)|payment records?|ledger|reconcil\w*|missing events?|tracking gap)\b/,
   'A purchase event is a signal recorded by the app. A paid order is a purchase confirmed by payment records. A ledger records financial transactions. Match the same period and order IDs to see whether the records agree.',
   'Imagine a shop with eight payments and seven events. A dropped signal could explain the gap. Eight events with seven payments might reflect a repeated signal.',
   'Which independent record could distinguish the explanations?'],
  [/\b(?:backlog|triage|priorit\w*|scope|trade.?offs?|what (?:should|do) i cut)\b/,
   'A backlog holds possible work. Triage means sorting it by harm, urgency and who can respond. Prioritizing means choosing what gets time and what waits.',
   'If a library can fix failed renewals or add saved searches, compare how many readers are affected, what delay costs them and the effort of each change.',
   'Which assumption would reverse your choice?'],
  [/\b(?:capacity|team.days?|sprints?|staffing|on.call|dependencies|dependency|double.book\w*)\b/,
   'A sprint is a fixed period for a small set of goals. Capacity is the work people can actually complete in it. One team-day is one person’s work for one day.',
   'Two people have four team-days over two days. A task that depends on a review still has to wait until the reviewer finishes.',
   'Put each owner and duration on a timeline. Where might someone be booked twice?'],
  [/\b(?:handoffs?|hand.offs?|stakeholders?|trust|disagree\w*|conflict|push.?back|approval|promise\w*)\b/,
   'A stakeholder is someone affected by a decision or able to influence it. In a handoff, make sure the receiving person knows what they own, what still needs approval and when to respond.',
   'A useful line is “We’ve estimated the work. I’ll confirm the scope with the approver and update you Thursday.”',
   'What could the recipient mistake for a commitment?'],
  [/\b(?:revenue|fees?|gross|margin|contribution|profits?|economics|refunds?|unit cost)\b/,
   'Revenue is what the business earns. Contribution is revenue minus variable costs. Profit also accounts for other expenses.',
   'Imagine a shop charging a $5 service fee with $2 in processing costs. That leaves $3 before fixed costs. If the fee is fully returned but the cost stays, the shop is out $2.',
   'Which part of a sale belongs to someone else?'],
  [/\b(?:metrics?|targets?|measur\w*|track\w*|conversion|kpis?|denominator|numerator|percentage points?|baseline|success criteria)\b/,
   'A metric is a measurement. A target is the result you want. A conversion rate divides completions by eligible starts for the same group and time period.',
   'In a sample of 20 renewals started this week, 15 finished. That’s 75%. Moving from 70% to 75% is a gain of five percentage points.',
   'How could the rate improve while the experience got worse?'],
  [/\b(?:discover\w*|interviews?|customer research|user research|talk to (?:a )?(?:customer|user|buyer)|hypothes\w*|evidence)\b/,
   'Discovery is how you learn which problem is worth solving. A hypothesis is a possible explanation that evidence could contradict.',
   'Try “Walk me through the last time this happened.” Write down the observed behavior separately from your explanation for it.',
   'Which detail could you check with a second source?'],
  [/\b(?:user stor\w*|acceptance criteria|bug report|issue ticket|write (?:an? )?(?:issue|ticket)|test case)\b/,
   'A useful ticket describes who struggled, the observed behavior, the expected behavior and a test that would demonstrate a fix.',
   'For example, “A reader who renews a book still sees the old due date. After one successful renewal, reopening the book should show the new date.”',
   'What edge case should the tester also try?'],
  [/\b(?:experiments?|pilot|prototype|mvp|minimum viable product|a\/b test)\b/,
   'A pilot tries a change with a limited group before expanding it. A prototype lets people try an idea before the full product exists.',
   'A library could try one staffed pickup table for an afternoon, compare waits with a similar day and check whether other desks slow down.',
   'What result would convince you to stop or expand the test?'],
  [/\b(?:product manager|product management|pms?)\b|\b(?:better|good|great) at (?:this|my job)\b/,
   'A product manager helps a team decide whose problem to solve, why it matters and how to tell whether the change helped. A project manager coordinates the work, dependencies and deadlines.',
   'A library asks for a new search bar. A PM first watches readers try to find a book and asks what made them give up.',
   'Try one habit today. Ask a coworker what would change their mind, then name what would change yours.']
 ]
 function guidance(s,ask){
   const q=ask.toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim()
   const find=text=>lessons.find(([re])=>re.test(text))
   const follow=/^(?:and |ok[, ]+)?(?:(?:can|could|would) you )?(?:give me (?:an |another )?example|(?:an |another )?example|show me|tell me more|what does that mean|explain that|how (?:do|can) i apply (?:this|that)|say that again)(?: please)?[?!.]*$/.test(q)
   let lesson=find(q)
   if(follow)for(const item of (s.coaching||[]).slice(-4).reverse()){
     lesson=find(item.ask.toLowerCase())
     if(lesson)break
   }
   if(/who (?:can|should|do|would)|which (?:coworker|colleague|teammate)/.test(q)){
     if(/rollback|revert|release|deploy|technical/.test(q))return 'Ask Daniel about release authority and Javi about repeating the failure. What evidence would each need before recommending a change?'
     if(/date|vip|commit|approv|mirage/.test(q))return 'Ask Vanessa what the client heard, Daniel how to estimate the work and Sofia what needs approval. What could the client safely act on today?'
     if(/revenue|fees?|profit|financ/.test(q))return 'Marcus can explain the business goal. Use the Finance memo to check the unit economics. What could change the forecast?'
     return 'Ask Camila about the buyer, Daniel about a repeatable test, and Cesarino about dependencies. If the question is who can approve a date, ask Sofia. Use Ask a coworker to hear their perspective.'
   }
   if(lesson)return (follow?lesson.slice(2):lesson.slice(1)).join(' ')
   if(/\b(?:my plan|my sprint|overlook\w*|forgetting|missing from)\b/.test(q)){
     const p=s.plan
     if(!p?.order?.length)return 'I don’t see a priority on your board yet. Write down one user problem and the evidence for it. Which task would test your biggest assumption?'
     if(!p.metric)return 'I see priorities but no success measure yet. What change would tell a buyer the work helped? Pick a comparable starting point and a review date.'
     if(!p.stop||!p.owner)return 'Your plan needs a test for when to intervene and someone to act on it. What risk should stop the work even if your main number improves?'
     return 'You have a measure, an intervention and an owner. Try cutting the time available in half. What would you protect first, and who would need an update?'
   }
   if(/stuck|lost|confused|where (?:do|should) i (?:begin|start)|what (?:should|do) i do/.test(q))return 'Write down the last fact you verified. Now name two reasons it could be true. '+mentor(s).tip
   if(follow)return 'Try this practice line. “We observed __. One explanation is __. I would check __ before deciding because __.” What would make you change your mind?'
   return 'I’m missing the part you want to work on. Try asking for an example of a product brief, a rollback, a metric or a trade-off. For a second opinion on this shift, compare two coworkers above.'
 }
 function ask(s){
   const ask=s.askDraft?.trim()
   if(!ask){G.toast('Enter a question first.');G.modal('coach');return false}
   const done=s.phase==='done'
   const fallback=guidance(s,ask)
   let data={question:ask,teachingReference:fallback,stage:s.phase,playerCommitment:s.vip,clock:time(s.min),activity:s.log.slice(0,5).map(l=>l.title),evidence:Object.values(s.ev).map(e=>e.title),coachTip:mentor(s).tip,
    latestUserWork:(s.issues||[]).slice(-3),workbook:s.sheetSummary,earlier:(s.coaching||[]).slice(-2),brief:s.plan?.order?Plan.context(s):undefined,results:done?Plan.report(s).scores.map(r=>[r.label,r.n,r.todo]):undefined,playerQuestion:ask}
   return AI.run(s,{title:'Rae is reviewing your work…',system:'You are Rae, an experienced product mentor coaching a new PM at Afterglow, a ticketing platform. Answer the question directly. For a definition, explain the term in plain language and give a clearly fictional example. Otherwise use one observation from the player’s actual decisions and a question that tests their reasoning. The teaching reference is optional context. Do not present examples as shift evidence, invent case facts or tell the player which option to choose. Under 80 words.',input:data,schema:{answer:'string'}},r=>{
    ;(s.coaching??=[]).push({ask,answer:r?.answer||fallback,mode:r?'Local AI mentor':'Guided coaching prompt'})
    s.askDraft='';G.modal('coach')
    requestAnimationFrame(()=>document.querySelector('#dialog .coachTurn:last-of-type')?.scrollIntoView({block:'center'}))
   })
 }
 function report(s){
   const prev=s.lastReport
   const now=Plan.report(s)
   const rows=now.scores.map(({label,n},i)=>'<div><span>'+esc(label)+'</span><strong>'+(prev?prev.scores[i]+' → ':'')+n+'/3</strong></div>').join('')
   const reminder=s.independent?'Independent run · no automatic hints. Advice is always available.':'Coached run · prompts and private coaching available.'
   const paired=prev?.variant===1-s.variant&&s.independent&&prev.independent
   const consistent=paired?now.scores.filter(({n},i)=>n>=2&&prev.scores[i]>=2).length:0
   const intro=paired?'<div class="transfer"><b>'+consistent+' of 6 skills met in both independent runs</b><p>'+(consistent===6?'You adapted across both versions of this incident. Pick a different role in Career map and see which skills carry over.':'Look for the skills that dropped below 2 in either run. Which changed assumption would have altered your approach?')+'</p></div>':''
   return intro+'<details class="aiDetails report"><summary>'+(prev?'Compare with your last run':'Practice conditions')+'</summary><p>'+reminder+'</p>'+(prev?'<p class="muted">Previous run · '+(prev.independent?'Independent':'Coached')+'. Different cases test different constraints. Use these changes to guide practice.</p>'+rows:'<p class="muted">Replay for a comparison across cases.</p>')+'</details>'
 }
 function after(s){
  const logs=(s.alerts||[]).map(x=>name(x.k)+' · '+x.state).join('  /  ')
  return Culture.summary(s)+report(s)+'<section class="afterCoach"><div class="row">'+face('mentor',50)+'<div><small class="eyebrow">Your development plan</small><h2>Debrief with Rae</h2></div></div>'+(logs?'<p class="muted">Follow-ups · '+esc(logs)+'</p>':'')+'<div class="row wrap">'+btn('coach','','Review my decisions')+btn('team','','Team trust','btn alt')+'</div></section>'
 }
 return {interpret,triage,bond,relate,relationships,carry,interrupt,handleAlerts,nextAlert,alertView,pending,coaching,ask,after}
})()
