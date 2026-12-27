// Rebuild from observed decisions rather than handing out points on every render.
// Trust belongs to Director. Rapport reflects treatment. Mood also reflects the work.
const Culture=(()=>{
 'use strict'
 const roles={
  sofia:{
   goal:'A focused team and credible promises to clients.',
   hot:/priorit|defer|approve|approval|scope|owner|authority|trade.?off|decid|brief|expect|release|sign off/,
   plus:'You can disagree with me and still leave the team with a clear decision.',
   minus:'When the team hears different answers, I have to untangle the promises myself.',
   next:'Write down one thing you’ll defer and who can approve the client date.'},
  daniel:{
   goal:'A scope the team can deliver and control over rollback.',
   hot:/mobile|engineer|risk|release|old(er)? phone|test|checkout|scope|capacity|reproduc|bug|rollback|revert|fail|retry|stop|days|estimate/,
   plus:'You make room for a technical objection before the date goes public.',
   minus:'It’s hard to plan when I’m expected to absorb a commitment I didn’t make.',
   next:'Ask which failure should stop the rollout and what needs to come out of scope.'},
  vanessa:{
   goal:'A credible update she can take back to Mirage.',
   hot:/client|mirage|vip|account|customer|commit|reserv|date|pilot|friday|scope|sale|guest|update|vanessa|val\b/,
   plus:'A clear limit and a real next step give me something I can tell the client.',
   minus:'If I can’t explain the plan, the client hears a different story on every call.',
   next:'Give her a sentence for Val that separates the Friday test from a release date.'},
  camila:{
   goal:'A safe next step for the buyer waiting on a ticket.',
   hot:/buyer|customer|support|case|ticket|order|retry|charg|refund|pay|wallet|receipt|email|complaint|experience/,
   plus:'You’re taking what buyers say seriously. I can bring you the difficult cases.',
   minus:'I need to give the person waiting a safe answer while the team investigates.',
   next:'Give support a way to check the order and a named contact for exceptions.'},
  marcus:{
   goal:'A growth plan backed by a forecast he can defend.',
   hot:/fee|sales|premium|revenue|goal|payment|board|quarter|money|profit|forecast|ledger|orders?|target|economics|finance/,
   plus:'I appreciate knowing which numbers I can repeat and which ones need a check.',
   minus:'I don’t want to find out during the board meeting that a number was a guess.',
   next:'State one verified number, one uncertainty and when Finance will check it.'},
  val:{
   goal:'A shorter queue with a reliable fallback for the host.',
   hot:/guest|door|host|line|mirage|friday|vip|entry|pilot|list|queue|wait|arrival|delay|night|reserv|staff/,
   plus:'You’ve left my host room to tell you where a plan could fall apart.',
   minus:'If I brief staff twice, they start wondering which version to believe.',
   next:'Ask the host to walk through a late name change and agree on a backup.'}
 }
 const keys=Object.keys(roles)
 const person=k=>Chat.people[k]
 const first=k=>person(k).name.split(' ')[0]
 const esc=x=>G.esc(String(x??''))
 const clip=(v,n=94)=>{const x=String(v||'').trim().replace(/\s+/g,' ');return x.length>n?x.slice(0,n-1)+'…':x}
 const limit=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||0))
 const sign=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0'
 const kind=n=>n>0?'cu-pos':n<0?'cu-neg':''
 const stamp=t=>t===-1?'Past case':t>730?'Friday':t>=720?'Noon':G.time(t)
 const comfort=n=>n<32?'Uncomfortable':n<45?'Hesitant':n<56?'Getting to know you':n<69?'At ease':n<82?'Enjoys working with you':'Strong working rapport'
 const gloss=x=>String(x||'').toLowerCase().replace(/[’']/g,'').replace(/\s+/g,' ').trim()
 const disrespect=q=>/\b(shut up|idiot|stupid|incompetent|useless|your fault|blame you|you (screwed up|lied|failed us)|or youre fired|not my problem|dont care what you|do as i say|just do your job)\b/.test(q)&&!/\b(not your fault|dont blame you|not going to blame you|isnt your fault)\b/.test(q)
 const fix=q=>/\b(sorry|apologi\w*|my mistake|i was wrong|i own|my fault|i should have|i take responsibility)\b/.test(q)&&/\b(ill|i will|let me|next|by|correct|instead|lets|fix|change|follow up)\b/.test(q)
 const follow=q=>/\b(by (noon|friday|lunch|\d+)|before (noon|lunch|friday|\d+)|next update|in \d+ (min|hour))/.test(q)
 const riskMsg={
   camila:'A buyer was waiting for guidance.',val:'Her staff guide had to go out.',daniel:'He lost a chance to test the right path.',marcus:'He needed a defensible forecast.'
 }
 function evaluate(s,k,seed){
   const a=roles[k],b=typeof Director!=='undefined'&&Director.bond?Director.bond(s,k):s.relations?.[k]||G.bond(k),rows=[],seen=new Set(),all=s.chat?.threads?.[k]||[]
   const add=(id,at,delta,reason,tag='',advice='')=>{
     if(seen.has(id))return
     seen.add(id)
     rows.push({id,at,delta,reason,tag,advice})
   }
   if(seed)add('carry',-1,seed,'A small first impression carried over from the previous case.')
   const spoken=all.filter(m=>m.mine&&!m.clarify),alert=(s.alerts||[]).find(x=>x.k===k)
   // A social turn can affect comfort. It is never evidence of listening to a
   // work concern, accepting a deadline, or making a sound business decision.
   const socialTimes=new Set(spoken.filter(m=>m.social).map(m=>m.time+5))
   const warnings=(b.history||[]).filter(h=>!h.prev&&h.delta<0&&/Risky direction/.test(h.detail))
   const warned=warnings[0]
   const unsafe=alert?.state==='unsafe'
   const rooms=(s.room||[]).filter(r=>[r.a,r.b].includes(k))
   const words=[...spoken,...rooms.filter(r=>r.pm&&!spoken.some(m=>m.group&&m.text===r.pm)).map(r=>({time:r.time,text:r.pm,peer:r.a===k?r.b:r.a}))].sort((x,y)=>x.time-y.time)
   let listen=false,tension=''
   for(const m of words){
     const q=gloss(m.text), when=m.time
     if(m.social==='hostile'||(!m.social&&disrespect(q))){
       tension='blame'
       add('blame',when,-16,'Personal criticism made it harder to speak up. “'+clip(m.text,66)+'”','respect','Acknowledge the remark, own your part and ask about the facts.')
       continue
     }
     if(m.social==='boundary'){
       tension='personal-boundary'
       add(tension,when,-12,'Your message crossed a personal boundary.','respect','Acknowledge that you crossed a line, apologize and give your colleague room.')
       continue
     }
     if(tension&&(m.social==='repair'||(!m.social&&fix(q)))){
       add('repair',when,8,m.social?'You acknowledged the harm and apologized.':'You acknowledged the remark and offered a next step.','respect')
       tension=''
     }
     if(m.social||m.discussion||m.recalled||m.statusCheck)continue
     // The same instruction has one effect whether it was typed, dictated
     // or clarified. Don't score individual words in a classified order.
     if(m.assignment&&m.assignment.state!=='acknowledged')continue
     if(seen.has('phrase-'+q))continue
     seen.add('phrase-'+q)
     if(unsafe&&!m.group&&m.time>=alert.time&&(!alert.message||m.text===alert.message))continue
     if(warnings.some(h=>h.time===when+5))continue
     const relevant=a.hot.test(q),specific=q.length>=24&&relevant
     if(!specific)continue
     if(m.peer&&roles[m.peer]?.hot.test(q))
       add('bridge',when,5,'You brought '+first(m.peer)+' into a discussion that named both concerns.','listen')
     if(/how|what|which|show|explain|walk|why|tell me|describe|could you|can you|would you|\?/.test(q)){
       if(listen&&/\b(earlier|mentioned|you said|if i understand|what about|still|instead|based on|does that mean|so if|what else|in that case|would that|how (could|would) we)\b/.test(q))
         add('follow',when,4,'You followed up on the issue instead of moving straight to the next request.','listen')
       add('ask',when,5,'You asked about a concern in my role. “'+clip(m.text,72)+'”','listen')
       listen=true
     }
     if(/\b(cant|cannot|wont|no|defer|push back|disagree|dont think|hold off|not yet|decline|pause|wait)\b/.test(q)&&/\b(because|since|until|instead|unless|before|risk|alternative|pilot|otherwise|next)\b/.test(q))
       add('boundary',when,5,'You explained a limit and gave a reason or an alternative.','clarity')
     if(follow(q)&&/\b(ill|i will|we will|follow up|report|update|check|confirm|tell|send)\b/.test(q))
       add('time',when,3,'You gave me a time to expect an update.','clarity')
   }
   // Only a single small adjustment per reaction type. Repeating a phrase,
   // opening a message and revisiting a panel never accumulate points.
   for(const h of b.history||[]){
     if(h.prev||socialTimes.has(h.time))continue
     if(h.delta>0&&/appreciated/.test(h.detail)&&!seen.has('blame')&&!(unsafe&&h.time>=alert.time)&&!warnings.some(w=>w.time===h.time))
       add('reaction+',h.time,2,'Your message landed well. '+clip(h.detail,90),'respect')
     if(h.delta<0&&/pushed back/.test(h.detail)&&!seen.has('blame'))
       add('reaction-',h.time,-3,'The reply raised a concern. '+clip(h.detail,90),'respect','Ask what would address the concern before asking for agreement.')
   }
   // Director classifies replies, including risky or late advice. Acknowledging
   // a message never closes it, and group discussions cannot answer a direct ask.
   let waiting=false
   if(alert){
     const {time,due,state,message}=alert
     const answers=spoken.filter(m=>!m.group&&!m.social&&!m.inquiry&&m.time>=time)
     const response=answers.find(m=>m.text===message)||answers.at(-1)
     const received=response?response.time+5:Math.min(s.min,due)
     if(state==='answered'){
       if(!disrespect(gloss(message)))add('answered',received,7,'You addressed my request by '+G.time(due)+'. “'+clip(message||response?.text,66)+'”','follow')
     }else if(state==='unsafe'||state==='repaired'&&warned){
       add('risk',warned?.time||received,-12,'Your advice made me stop and question whether it was safe to act. '+(riskMsg[k]||''),'follow','Correct the instruction directly. '+a.next)
       if(state==='repaired')add('corrected',received,7,'Your correction gave me a safer next step.','follow')
     }else if(state==='missed'||state==='repaired'||s.min>=due||s.phase!=='play'){
       add('miss',Math.min(s.min,due),-10,'The deadline passed without a resolution. '+(riskMsg[k]||''),'follow','Acknowledge the delay. '+a.next)
       if(state==='repaired')add('late',received,5,'Your late reply helped me recover, even though we missed the deadline.','follow')
     }else waiting=true
   }
   const vip=s.vip,room=(code)=>(s.room||[]).find(x=>x.code===code)
   const promised=room('promised'),held=room('held'),repaired=room('repaired')
   const dateAt=v=>(s.room||[]).find(x=>x.code===v)?.time??s.log?.find(e=>/two.week|VIP date/i.test(e.title))?.time??550
   if(promised||vip==='promised'||vip==='repaired'){
     if(['sofia','daniel','val'].includes(k))add('date',promised?.time??dateAt('promised'),k==='val'?-5:-10,
       k==='val'?'A firm date put my staffing plan at risk before approval.':k==='daniel'?'An external date went out before the team agreed to scope.':'A delivery promise bypassed the approval we needed.','clarity','Correct the date with Sales and the venue. Agree on the next check-in.')
   }
   if(held||vip==='held'){
     if(['sofia','daniel','vanessa','val'].includes(k))add('held',held?.time??dateAt('held'),4,'You told the account team the date was still open.','clarity')
   }
   if(repaired||vip==='repaired'){
     if(['sofia','daniel','vanessa','val'].includes(k))add('repaired',repaired?.time??dateAt('repaired'),k==='val'?2:5,'You corrected the commitment instead of letting the team plan around it.','clarity')
   }
   const p=s.plan||{},submitted=['defense','friday','done'].includes(s.phase),jobs=(p.order||[]).map(id=>p.custom?.[id]||{effect:id})
   const has=e=>jobs.some(j=>!j.unclear&&j.effect===e&&(!['pay','count','rollback'].includes(e)||!j.owner||j.owner==='daniel')&&(j.days==null||j.days>=({care:2,pilot:2,rollback:2,count:3,pay:5}[e]||1)))
   const issues=jobs.some(j=>['pay','count','rollback'].includes(j.effect)&&j.owner&&j.owner!=='daniel')
   const cite={marcus:['goal','ledger'],sofia:['roles','authority'],daniel:['tech','bugs'],camila:['customer','tickets'],vanessa:['sales'],val:['venue']}
   if(submitted){
     if(cite[k].some(key=>(p.sources||[]).includes(key)&&s.ev?.[key]))add('cited',720,5,'Your submitted brief brought my area’s evidence into the decision.','listen')
     if(k==='daniel'){
       if(p.owner==='daniel'&&!issues)add('release',720,4,'You left technical rollback with Engineering.','clarity')
       else if(p.owner||issues)add('release',720,-7,'A technical call went to someone outside Engineering.','clarity','Invite Daniel to name the release owner and failure test.')
     }
     if(k==='camila'&&has('care'))add('recovery',720,5,'You gave Support time to reach affected buyers.','follow')
     if(k==='sofia'&&jobs.some(j=>j.tradeoff?.trim()))add('scope',720,4,'You wrote down what a custom proposal displaces.','clarity')
     if(p.handoff&&['vanessa','val','sofia','daniel'].includes(k)){
       if(p.handoff==='clarify')add('handoff',721,6,'You separated the next client step from the full launch.','clarity')
       else if(p.handoff==='commit')add('handoff',721,-10,'You left the unapproved date in place at the review.','clarity','Replace that date with one next step and an owner.')
       else add('handoff',721,-5,'Sales and Engineering left the review with different expectations.','clarity')
     }
     if(p.reply&&['marcus','sofia'].includes(k)){
       const sound=p.reply===(s.ev?.ledger?(s.variant?'gap':'loss'):'ask')
       if(sound)add('report',722,6,s.ev?.ledger?'You tied the update to the verified payment record.':'You held the forecast while the records were unverified.','clarity')
       else add('report',722,-6,'Your update left me without a defensible fee forecast.','clarity')
     }
     if(s.phase==='done'&&['val','camila','daniel'].includes(k)){
       const needed=s.variant?(has('count')?'monitor':'reconcile'):has('pay')?'stop':has('rollback')?'monitor':'fix'
       const response={
         stop:['You paused the release so we could help people with duplicate charges.','I needed help for the people charged twice.'],
         reconcile:['You kept the door open for paid guests while the team checked missing records.','I needed a way to admit paid guests while we corrected the records.'],
         monitor:['You made room to verify delivery before asking us to expand.','I needed a way to verify tickets before changing the rollout.'],
         fix:['You offered buyers another way to pay while Engineering investigated.','I needed a way to help people stranded at checkout.']
       }[needed]
       if(p.friday===needed)add('protect',740,5,response[0],'follow')
       else if(p.friday)add('open',740,p.friday==='expand'?-7:-3,'The door team left Friday’s conversation with a concern. '+response[1],'follow','Ask the host to walk through what happens to the next person in line.')

     }
   }
   rows.sort((x,y)=>x.at-y.at)
   let score=50
   for(const x of rows){const before=score;score=limit(score+x.delta,0,100);x.delta=score-before}
   const lastRow=rows.at(-1)
   const unresolved=unsafe||!!tension||seen.has('miss')&&!seen.has('late')||seen.has('date')&&!seen.has('repaired')&&p.handoff!=='clarify'&&vip==='promised'
   const pilot=has('pilot')&&p.handoff==='clarify'
   let mood='Available',why='No request is overdue.',pressure=0
   if(unsafe){mood='Pushing back';why='Your last instruction needs a correction.';pressure=2}
   else if(waiting){mood='Waiting';why=(alert.state==='acknowledged'?'Update promised. Reply by ':'Needs a specific reply by ')+G.time(alert.due)+'.';pressure=2}
   else if(unresolved||score<45){mood='Uneasy';why=unresolved?'A conversation still needs repair.':'A recent interaction made collaboration harder.';pressure=2}
   else if((submitted&&p.handoff&&p.handoff!=='clarify'||!submitted&&vip==='promised')&&['vanessa','val','daniel','sofia'].includes(k)){
     mood='On edge';why='The promised scope and the delivery plan conflict.';pressure=2
   }else if(submitted&&['vanessa','val'].includes(k)&&p.handoff==='clarify'){
     mood=pilot?'Encouraged':'Concerned';why=pilot?'There is room for a door trial.':'The launch is on hold. The queue still needs a plan.';pressure=pilot?-1:1
   }else if(submitted&&k==='camila'&&!has('care')){
     mood='Stretched';why='There is no dedicated time for buyer follow-up.';pressure=1
   }else if(submitted&&k==='marcus'&&p.reply==='ask'){
     mood='Waiting';why='The board still needs an estimate.';pressure=1
   }else if(score>=56){mood='Engaged';why='Recent exchanges made it easier to collaborate.';pressure=-1}
   else if(rooms.length){mood='In discussion';why='The team compared concerns in a shared conversation.'}
   const tip=unsafe?'Correct the instruction directly. '+a.next:waiting?'Respond by '+G.time(alert.due)+'. '+a.next:tension?rows.find(x=>x.id===tension).advice:seen.has('miss')&&!seen.has('late')?rows.find(x=>x.id==='miss').advice:unresolved?rows.find(x=>x.id==='date')?.advice:lastRow?.advice||a.next
   const comment=unsafe?'I’m uncomfortable acting on that instruction. Can we check the risk together?':tension==='personal-boundary'?'That made me uncomfortable. Please respect my privacy and give me some space.':tension?'I’m willing to disagree. I need us to leave personal criticism out of it.':seen.has('miss')&&!seen.has('late')?'Even a short update would have given me something to work with.':seen.has('repair')?'I appreciated the apology. I’ll be watching how we handle the next disagreement.':pressure>0?a.minus:score>=56?a.plus:rows.length?'We’ve started a conversation. I’d like to see what we do with it.':'We haven’t worked together enough for me to have a strong view yet.'
   return {score,trust:b.label||G.bond(k).label||'Open',rows,waiting,pressure,mood,why,tip,comment}
 }
 function sync(s){
   const seed={},people={}
   for(const k of keys){
     const start=Math.round(limit(s.culture?.seed?.[k],-6,6))
     if(start)seed[k]=start
     people[k]=evaluate(s,k,start)
   }
   return s.culture={seed,people}
 }
 function carry(s){
   const {people}=sync(s),seed={}
   for(const k of keys){
     const n=Math.round(limit((people[k].score-50)*.3,-6,6))
     if(n)seed[k]=n
   }
   return {seed}
 }
 const get=(s,k)=>s.culture?.people?.[k]?.trust?s.culture.people[k]:sync(s).people[k]
 function context(s,k){
   if(!keys.includes(k))return ''
   const x=get(s,k)
   return 'Rapport '+x.score+'/100 ('+comfort(x.score).toLowerCase()+'). Trust '+x.trust.toLowerCase()+'. Mood '+x.mood.toLowerCase()+'. '+x.why+' Priority: '+roles[k].goal+' Keep these impressions private.'
 }
 function chip(s,k){
   if(!keys.includes(k))return ''
   const x=get(s,k)
   if(!x)return ''
   const hint=esc(first(k)+' · Rapport '+x.score+' of 100 · '+x.mood+' · Trust '+x.trust+'. View team feedback.')
   return '<button type="button" class="cu-chip '+kind(x.score-50)+'" data-a="team" data-id="'+k+'" title="'+hint+'" aria-label="'+hint+'">'+G.icon('users',15)+' <b>'+x.score+'</b><span> Rapport</span></button>'
 }
 function summary(s){
   const people=s.culture?.people||sync(s).people
   function priority(k){
     const x=people[k],last=x.rows.at(-1)
     return (x.waiting?9000:x.pressure===2?6000:x.pressure===1?1500:0)+(last?.at||0)+Math.abs(last?.delta||0)
   }
   const k=keys.slice().sort((a,b)=>priority(b)-priority(a))[0],x=people[k],last=x.rows.at(-1)
   const head=last||x.pressure?first(k)+' · '+x.mood+' · '+x.score+'/100':'Team rapport'
   const line=x.pressure>0?x.why:last?sign(last.delta)+' · '+clip(last.reason,93):'See what each person needs from you.'
   return '<button type="button" class="cu-summary" data-a="team" data-id="'+k+'">'+(last||x.pressure?G.face(k,32):G.icon('users',23))+'<span><strong>'+esc(head)+'</strong><small>'+esc(line)+'</small></span>'+G.icon('chevron',16)+'</button>'
 }
 function view(s,selected=''){
   const all=s.culture?.people||sync(s).people
   const tags=[['listen','Listening'],['clarity','Clarity'],['follow','Follow-through'],['respect','Respect']]
   const areas=tags.map(([tag,title])=>{
     const r=keys.flatMap(k=>all[k].rows.filter(x=>x.tag===tag))
     const needs=keys.some(k=>{const events=all[k].rows.filter(x=>x.tag===tag);return events.length&&events.at(-1).delta<0})
     return '<span class="'+(needs?'cu-neg':r.length?'cu-pos':'')+'"><strong>'+title+'</strong>'+(needs?'Review':r.length?'Observed':'No signal')+'</span>'
   }).join('')
   return '<section class="cu-view"><p>How comfortable is each person working with you?</p><div class="cu-traits">'+areas+'</div><details class="cu-key"><summary>How to read this feedback</summary><p>Rapport starts at 50 out of 100. It reflects how you work together. Trust measures confidence in your judgment. Mood also responds to deadlines and business pressures.</p><p>Here, culture fit means respectful work habits. A clear, reasoned no can improve rapport while someone stays disappointed. Repeating a message earns no extra credit.</p><p>All values and comments are simulated. Interpretations of free text can miss nuance. These are coaching cues, separate from your PM assessment.</p></details>'+
     keys.map(k=>{
       const x=all[k],b=G.bond(k),p=person(k),last=x.rows.at(-1),commitment=s.chat?.promises?.[k]
       return '<details class="cu-row"'+(selected===k?' open':'')+'><summary>'+G.face(k,41)+'<span class="cu-identity"><strong>'+esc(p.name)+'</strong><small>'+esc(p.role)+'</small><small>'+esc(x.mood)+' · Trust '+esc(b.label)+'</small></span><span class="cu-meter '+kind(x.score-50)+'"><b>'+x.score+'<small>/100</small></b><span class="cu-track"><i style="width:'+x.score+'%"></i></span><small>Rapport'+(last?' '+sign(last.delta):'')+'</small></span>'+G.icon('chevron',16)+'</summary>'+
       '<div class="cu-info"><div class="cu-comment"><b>'+comfort(x.score)+'</b><p>“'+esc(x.comment)+'”</p></div>'+
       '<div><b>What matters to '+esc(first(k))+'</b><p>'+esc(roles[k].goal)+' '+esc(x.why)+'</p></div>'+
       (commitment?'<div><b>Your last commitment</b><p>“'+esc(clip(commitment.text,175))+'”</p></div>':'')+
       (x.rows.length?'<div><b>Rapport changes</b>'+x.rows.slice().reverse().map(r=>'<div class="cu-reason"><span class="'+kind(r.delta)+'">'+sign(r.delta)+'</span><p><small>'+esc(stamp(r.at))+'</small> '+esc(r.reason)+'</p></div>').join('')+'</div>':'')+
       (b.history?.length?'<details class="cu-bond"><summary>Trust history · '+esc(b.label)+'</summary>'+b.history.slice(-5).reverse().map(r=>'<p><small>'+esc(r.prev?'Past case':stamp(r.time))+'</small> '+esc(r.detail)+'</p>').join('')+'</details>':'')+
       (!s.independent||s.phase==='done'?'<div class="cu-advice"><b>'+ (s.phase==='play'?'Try next':'Next time')+'</b><p>'+esc(x.tip)+'</p></div>':'')+
       (s.phase==='play'?'<div><button class="btn alt" data-a="contact" data-id="'+k+'">'+G.icon('chat',17)+' Talk to '+esc(first(k))+'</button></div>':'')+'</div></details>'
     }).join('')+'</section>'
 }
 return {sync,view,chip,summary,carry,context}
})()
