// Autonomous coworkers run on the same logical clock as Office. Only this reducer
// can publish work. A language model may choose an available action, never its effect.
const Agents=(()=>{
'use strict'
const roles={
 javi:['Reproduce failures','Be the engineer who finds the real defect','Require a trace',['test'],['fault','retry','monitor']],
 daniel:['Own release safety','Keep control of rollback','Protect the release team',['tech'],['fault','monitor','retry']],
 cesarino:['Assign dependencies','Be credited for preventing a missed handoff','One named owner',['handoff'],['handoff','scope','credit']],
 christina:['Clear blockers','Get quiet experts heard','Challenge an unsupported promise',['scope'],['handoff','credit','scope']],
 joel:['Shape the pitch','Own the opening recommendation','Defend a credible headline',['story'],['credit','books','monitor']],
 alex:['Grow adoption','Earn a place on the board agenda','Follow the source of growth',['growth'],['monitor','credit','books']],
 jules:['Protect guest access','Win staff support for a private check-in','No public billing names',['access'],['privacy','door','handoff']],
 camila:['Resolve buyer issues','Bring the team’s queue down','Verify the order before any retry',['customer'],['retry','privacy','handoff']],
 vanessa:['Retain Mirage','Keep the account without losing a client','Get a date signed off',['sales'],['scope','door','books']],
 val:['Get guests inside','Keep regulars coming back','Never sacrifice step-free access',['venue'],['door','privacy','scope']],
 marcus:['Protect the bridge round','Secure investor confidence','Use settled orders for fees',['ledger','model'],['books','credit','monitor']],
 sofia:['Set product priorities','Build a team that can operate without rescue','Require evidence before commitments',['policy'],['scope','handoff','credit']]
}
const labels={test:'Device test',tech:'Engineering trace',handoff:'Owner map',scope:'Scope log',story:'Pitch outline',growth:'Event counts',access:'Access protocol',customer:'Buyer account',sales:'Client request',venue:'Door report',ledger:'Bank records',model:'Fee memo',policy:'Approval rules'}
const ids=Object.keys(roles),known=k=>Object.hasOwn(roles,k),on=(s,k)=>known(k)&&s.roster?.[k]!=='quiet'
const first=k=>k==='player'?'You':Company.cast[k][0].split(' ')[0]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const person=(s,k)=>s.company?.network?.people?.[k]
const trust=(s,k)=>clamp((k==='alex'?s.company.bond:s.company.peerRapport?.[k]??s.relations?.[k]?.score)||0,-3,3)
const live=s=>!!s.company&&s.phase==='play'&&!s.quick&&!s.retry
const job=(title,starts,needs,owner,trigger,cases,benefit,cost,ask,proof,end)=>({title,starts,needs,owner,trigger,cases,benefit,cost,ask,proof,end})
// Originals, a missing source and the ultimate decision owner. No one person can
// open and certify a case on their own. These are distinct from the stand-up resources.
const jobs={
 fault:job('Trace the blank screen',['javi','camila'],'tech','daniel',['trace','isolate','hotfix','qa'],['outage','relay'],{rollback:-2},{backlog:1},
  'I want the request trace from the older phone. A screenshot alone won’t tell us where it failed.',
  'I matched the device log to the order request.',
  'I marked the exact point to revert. That shortens rollback prep, but an inbox case had to wait.'),
 retry:job('Stop repeat payment attempts',['javi','daniel','jules'],'ledger','camila',['calls','inbox','trace'],['refunds'],{backlog:-1},{},
  'Before somebody tells a buyer to tap Pay twice, can we get a bank lookup into the reply?',
  'Finance checked the lookup procedure. It distinguishes a receipt from an unpaid attempt.',
  'I added the bank lookup to our saved reply. We cleared a routine case.'),
 privacy:job('Test a private fallback',['jules','camila'],'venue','val',['names','access','scan'],['access'],{wait:-1},{},
  'A customer wants a name checked quietly. Can the desk look up a ticket away from the line?',
  'I checked the door layout. There’s a sheltered spot beside the scanner.',
  'The private lookup worked on a test pass. One less minute at the door.'),
 door:job('Separate guest questions',['val','vanessa','cesarino'],'access','val',['hosts','trial','scan'],['rush'],{wait:-1},{backlog:1},
  'Guests with a valid pass are stuck behind ticket questions. Can we split the signs without blocking the accessible route?',
  'I walked the accessible route. The signs can point guests to the side desk.',
  'I changed the signs. We save a minute in line and take one more question by email.'),
 handoff:job('Find the unowned callback',['christina','camila','jules'],'handoff','cesarino',['log','floor','switch','inbox'],['relay','refunds'],{backlog:-1},{},
  'Everyone thought somebody else was calling back. Who owns it when the venue closes?',
  'The handoff map has two names in the same slot. I checked both calendars.',
  'I took the callback and logged the next owner. One fewer routine case.'),
 scope:job('Check the sales wording',['vanessa','cesarino','sofia'],'scope','sofia',['print','cut','trial'],['rush'],{rollback:-1},{},
  'The client recap and the sprint board are saying different things. Can we get a scope check before the next call?',
  'A rehearsal fits. A full reservation launch would displace the release check.',
  'I separated the rehearsal from the launch in our internal checklist. We saved a minute of prep. No client date was approved.'),
 credit:job('Check attribution',['cesarino','christina','joel'],'growth','sofia',['claim','lead','polish','split'],['ledger'],{backlog:-1},{},
  'Before anyone presents, who collected the figures behind the slide?',
  'I pulled the Growth edit history. The slide owner and the people behind the numbers are different.',
  'I sent the source list to the board secretary. One fewer request for a correction. The speaking order is still open.'),
 books:job('Reconcile the fee story',['joel','vanessa','alex'],'ledger','marcus',['proof','bridge','polish'],['ledger'],{backlog:-1},{},
  'Can we substantiate the deck with paid orders before it leaves the room?',
  'I separated bank settlements from reported events for the finance team.',
  'I cleared a routine reconciliation request. The PM still owes the board a forecast.'),
 monitor:job('Watch the reporting gap',['alex','joel','daniel'],'test','daniel',['test','qa','delegate','freeze'],['outage'],{rollback:-1},{},
  'Can we recognize a bad counter without pulling a working checkout?',
  'I traced a single test attempt from the phone to its event log.',
  'The on-call sheet now explains which log to check first. One minute off preparation.')
}
// One preflight slot, two competing suggestions. The sponsor, the
// original source, the chair and the signatory are distinct people.
const rehearsal=(name,authors,source,clerk,owner,cases,risks,benefit,pitch,test,condition,finish)=>
 ({name,authors,source,clerk,owner,cases,risks,benefit,pitch,test,condition,finish})
const drills={
 names:rehearsal('A guest with two names',['jules','vanessa','christina'],'customer','camila','val',['access','rush'],['privacy','door'],{wait:-1},
   'Try a ticket whose billing name differs from the name the guest uses. Can we do that quietly?',
   'I can supply an anonymized support example. The name mismatch happens before the scan.',
   'We only rehearse with fictitious names. No names on a clipboard.',
   'We rehearsed an exception away from the line. The guest can choose how to be addressed.'),
 lane:rehearsal('A blocked step-free route',['camila','vanessa','cesarino'],'venue','val','jules',['access','rush'],['door','handoff'],{wait:-1},
   'The fallback line could block the step-free entrance. I want to walk both paths.',
   'The venue plan shows the crossing by the scanner. We can move the sign.',
   'Keep both routes open throughout the test. Guests cannot be the test subjects.',
   'We walked both routes and moved the crossing away from the ramp.'),
 refund:rehearsal('Two receipts, one charge',['javi','alex','joel'],'ledger','marcus','camila',['refunds','ledger'],['books','retry'],{backlog:-1},
   'Give Support two receipts for one test payment. Can we distinguish a duplicate email from a second charge?',
   'I checked the bank lookup procedure. Use the settlement reference to count payments.',
   'Use a test account only. No live refunds or real card details.',
   'We practiced matching two messages to one payment. Support has a lookup script.'),
 missing:rehearsal('A missing event in the deck',['alex','joel','christina'],'tech','daniel','marcus',['ledger','outage'],['monitor','credit','books'],{backlog:-1},
   'Show the board a test order with a missing event. Can we explain the gap without guessing lost revenue?',
   'I can suppress the event on a test build and retain the separate payment reference.',
   'Leave sales figures out of the exercise. Only Finance can certify them.',
   'We practiced the answer with the event absent. Finance owns the actual numbers.'),
 crash:rehearsal('A dropped connection at Pay',['camila','marcus','alex'],'test','javi','daniel',['relay','outage'],['fault','monitor'],{rollback:-1},
   'Kill the connection in the middle of Pay. Who can tell us whether to roll back?',
   'I have a device trace to replay. I can cut the test connection after the tap.',
   'Keep the run in the device lab. Production stays untouched.',
   'We ran the failure in the lab and timed the handoff to the release engineer.'),
 callback:rehearsal('An unclaimed buyer callback',['val','daniel','jules','javi'],'customer','camila','cesarino',['refunds','relay'],['retry','handoff','scope'],{backlog:-1},
   'I want to test a buyer call that arrives just as the venue hands off to Support.',
   'I can replay a redacted case where the two teams both thought the other would call.',
   'Give me one dummy case and one named recipient before we begin.',
   'We rehearsed the callback transfer. The sender waits until the next owner reads it back.')
}
const drillIds=Object.keys(drills)
const issue=(s,k,d)=>d.risks.find(id=>{
 const j=s.company.network.jobs[id]
 return j&&['declined','blocked'].includes(j.stage)&&[j.author,j.authority,j.reviewer,j.witness].includes(k)
})
function remembered(p){
 const prior=p?.next,d=drills[prior?.id]
 if(!d)return ''
 const meaning={done:'We tested it. Give the next check to another risk.',deferred:'We lost the slot. I still want that risk covered.',held:'We never got sign-off. I want the source in the room this time.'}
 return 'Prior rehearsal · '+d.name+'. '+meaning[prior.result]
}
function openBid(s,id,k){
 const d=drills[id],p=person(s,k),old=p.next,problem=issue(s,k,d)
 const task=s.company.followup,matching=known(task?.owner)&&!task.cover&&on(s,task.owner)&&d.source===task.source
 const assigned=matching&&(task.owner===k||d.owner===task.owner||d.clerk===task.owner)
 const unresolved=old&&old.id===id&&old.result!=='done'
 const priority=d.cases.includes(s.company.caseId)
 const acquainted=p.knows.includes(d.source)
 const sponsor=(s.company.standup?.held||[]).some(v=>v.pair.includes(k)&&v.positions?.[k]?.resolved===false)
 const occupied=[d.clerk,d.owner].filter(w=>!on(s,w)||person(s,w).load>=100).length
 const weight=(assigned?22:matching?15:0)+(problem?14:0)+(unresolved?13:old?.id===id?-11:0)+(priority?8:0)+(acquainted?3:0)+(sponsor?2:0)-occupied*5
 const reason=matching?'The PM assigned '+first(task.owner)+' a case using this kind of record.':problem?'My last request stalled · '+jobs[problem].title+'.':unresolved?'We asked to test this before and never got the chance.':priority?'This tests today’s shift goal.':acquainted?'I have the matching source.':sponsor?'My earlier objection still needs a test.':roles[k][2]+'.'
 return {k,id,weight,reason}
}
function drillOptions(s,t,add){
 if(t<630||t>=720)return
 const n=s.company.network,f=n.slot
 if(f?.closed)return
 const bids=f?.bids||[]
 // Keep the internal work queue ahead of discretionary proposals.
 const option=(id,k,verb,to,w,reason)=>add('rehearsal',k,verb,to,w-200,reason,id)
 if(t<=650&&bids.length<2){
  for(const id of drillIds){
   if(bids.some(b=>b.id===id))continue
   const d=drills[id]
   for(const k of d.authors){
    if(!eligible(s,k,t)||bids.some(b=>b.k===k))continue
    const b=openBid(s,id,k),p=n.people[k]
    const relationship=p.relationships[d.owner]||0
    const drive=({driven:3,kind:1,adversarial:-2})[s.roster?.[k]]||0
    option(id,k,'propose','sofia',b.weight+relationship+drive-p.load/20,b.reason)
   }
  }
  return
 }
 if(!bids.length||t<660)return
 if(!f.chosen){
  if(!eligible(s,'sofia',t))return
  for(const b of bids){
   const d=drills[b.id],supported=f.backed===b.id
   if([b.k,d.owner,d.clerk].some(w=>!on(s,w)||n.people[w].load>=100))continue
   const now=openBid(s,b.id,b.k)
   const rank=now.weight+(supported?18:0)+(n.people.sofia.relationships[b.k]||0)
   option(b.id,'sofia','choose',b.k,rank,supported?'The PM supplied supporting evidence.':now.reason)
  }
  return
 }
 const id=f.chosen,d=drills[id],k=f.next,h=f.author
 if(!eligible(s,k,t))return
 const p=n.people[k],support=f.backed===id
 const wary=(p.relationships[h]||0)<0||s.roster?.[k]==='adversarial'||p.load>=75||p.next?.result==='held'
 if(f.stage==='check'&&k===d.clerk&&p.knows.includes(d.source)){
  // The sponsor cannot overrule the specialist. A counteroffer needs
  // an explicit reply and a second check by the original specialist.
  if(!f.terms)option(id,k,'condition',h,wary||(!support&&p.load>=50)?5:-2,d.condition)
  option(id,k,'verify',d.owner,1,d.test)
 }else if(f.stage==='negotiate'&&k===h){
  const pushback=!support&&(p.load>=90||(p.relationships[d.clerk]||0)<=-2||s.roster?.[h]==='adversarial')
  option(id,k,'narrow',d.clerk,1,'Accept the condition and use a smaller test.')
  option(id,k,'withdraw',d.clerk,pushback?5:-4,'I cannot cover this smaller test right now.')
 }else if(f.stage==='sign'&&k===d.owner&&f.checked===d.clerk){
  option(id,k,'run',h,1,'The source owner verified the rehearsal.')
  option(id,k,'decline',h,wary&&!support&&!f.terms||p.load>=90||!support&&p.minutes+p.booked+5>60-buffer(s,k)?5:-3,'Protect time for the core shift.')
 }
}
function runDrill(s,t,a,via,reason){
 const n=s.company.network,id=a.drill,d=drills[id],{k,verb,to}=a
 const f=n.slot??={bids:[],stage:'pitch',opened:t}
 const p=n.people[k]
 let text
 if(verb==='propose'){
  f.bids.push(openBid(s,id,k));text=d.pitch
 }else if(verb==='choose'){
  Object.assign(f,{chosen:id,author:to,next:d.clerk,stage:'check'})
  text='We’ve got one slot. I’m taking '+first(to)+'’s idea to '+first(d.clerk)+' for a source check.'
 }else if(verb==='condition'){
  f.stage='negotiate';f.next=f.author;text=d.condition+' Can you work with that?'
 }else if(verb==='narrow'){
  f.terms=true;f.stage='check';f.next=d.clerk;text='Agreed. I’ll keep to that limit. Please check the source before we proceed.'
  link(s,k,to,1)
 }else if(verb==='verify'){
  f.checked=k;f.stage='sign';f.next=d.owner;text=d.test+' I sent the checked example to '+first(d.owner)+'.'
 }else if(verb==='withdraw'||verb==='decline'){
  f.closed=t;f.stage='held';f.why=verb==='withdraw'?'The sponsor could not cover the narrower test.':'The owner needed the slot for regular duties.'
  text=f.why+' Keep it on the list for next week.'
  link(s,k,to,-1)
 }else if(verb==='run'){
  if(f.checked!==d.clerk||k!==d.owner||f.stage!=='sign')return
  f.closed=t;f.stage='done';text=d.finish
  link(s,k,f.author,1);link(s,f.author,k,1)
  // A slot moves a relationship and the next shift’s priority. Only
  // testing a PM's attached evidence can improve this week's estimate.
  if(f.backed===id)f.effect={...d.benefit}
 }
 if(!text)return
 cost(p,t,5);p.focus=d.name
 remember(p,'Rehearsal · '+text)
 if(k!==to&&on(s,to))remember(n.people[to],first(k)+' · '+text)
 log(n,t,k,to,text,{drill:id,verb,work:true,via,reason:reason||a.reason})
}
function closeDrill(s,t){
 const n=s.company.network,f=n.slot
 if(!f||t<715||f.closed)return
 f.closed=t;f.stage='held'
 f.why=f.chosen?first(f.next)+' could not complete the next step in time.':'No staffed proposal cleared the cutoff.'
 log(n,t,f.next||'sofia','',f.why,{system:true,drill:f.chosen||f.bids[0]?.id})
}
function ensure(s){
 if(!s.company)return
 const c=s.company
 if(c.network)return c.network
 const ties={javi:{daniel:1},daniel:{javi:-1},christina:{cesarino:1},cesarino:{christina:1},joel:{alex:-1},alex:{joel:-1},val:{vanessa:-1},camila:{jules:1}}
 const memory=s.career?.office?.people||{},people={}
 for(const k of ids){
   const old=memory[k]||{}
   // Each person's shift contains ordinary client and departmental duties.
   // Carry history and attitudes forward, never carry last week's fresh evidence.
   const booked=10+5*((c.seed+ids.indexOf(k)*7)%4)+(roles[k][4].some(id=>jobs[id].cases.includes(c.caseId))?5:0)
   people[k]={knows:[...roles[k][3]],relationships:{...ties[k],...old.relationships},memory:(old.memory||[]).slice(-2),
    next:old.next?{...old.next}:null,
    focus:roles[k][0],mood:old.mood||'neutral',load:Math.round(100*booked/60),booked,minutes:0,until:0,history:[],won:0}
 }
 // Loading an older save cannot award retroactive activity.
 return c.network={at:s.min,people,jobs:{},log:[],plans:{},ledger:{},selected:'',assignment:'',shared:{}}
}
// The source register contains completion receipts, never findings, private
// notes or transcripts. Only the two approvers see their own checks.
function receipts(s,k){
 const list=({sofia:['ledger','tech'],marcus:['ledger','model']})[k]
 if(!Array.isArray(list))return []
 return list.filter(f=>s.ev?.[f])
}
function receiptLine(s,k){
 if(k!=='sofia'&&k!=='marcus')return ''
 const names=receipts(s,k).map(f=>labels[f])
 return 'PM checks on the team board · '+(names.join(', ')||'none yet')+'. I see completion only, not the PM’s private notes.'
}
function opinion(s,k){
 const p=person(s,k)
 return {trust:trust(s,k),load:p?.load||0,mood:p?.mood||'neutral',knows:[...(p?.knows||[])],focus:p?.focus||'',relationships:{...p?.relationships}}
}
function remember(p,msg){
 if(!p||!msg)return
 p.history.push(msg);if(p.history.length>5)p.history.shift()
}
function link(s,k,peer,n){
 const p=person(s,k)
 if(!p||!known(peer)||peer===k)return
 p.relationships[peer]=clamp((p.relationships[peer]||0)+n,-3,3)
}
function teach(s,k,f){
 const p=person(s,k)
 if(p&&Object.hasOwn(labels,f)&&!p.knows.includes(f))p.knows.push(f)
}
function cost(p,t,minutes){
 p.minutes+=minutes;p.until=Math.max(p.until,t)
 p.load=clamp(Math.round(100*(p.minutes+p.booked)/60),0,100)
 if(p.load>=80)p.mood='pressed'
}
function reserve(s,keys,minutes){
 if(!live(s)||!(minutes>0)||s.min+minutes>720)return
 const n=ensure(s)
 for(const k of new Set(keys))if(known(k)){
   const p=n.people[k]
   cost(p,s.min+minutes,minutes)
 }
}
function log(n,at,k,to,text,m={}){
 n.log.push({at,k,to,text,...m})
 if(n.log.length>80)n.log.shift()
}
function assigned(s){
 if(!live(s)||!s.crisis?.pick)return
 const n=ensure(s),pick=s.crisis.pick
 if(n.assignment===pick)return
 n.assignment=pick
 if(pick==='delegate'){
  remember(n.people.alex,'I am staffing relief for the PM. Growth has a claim on presentation credit.')
  log(n,s.min,'player','alex','Asked Alex to cover relief. Growth will be named in the review.')
 }
}
function meeting(s,m){
 if(!live(s)||!m?.pair)return
 const n=ensure(s)
 for(const k of m.pair){
   if(!known(k))continue
   const peer=m.pair.find(id=>id!==k),pos=m.positions?.[k]
   const unresolved=pos?.resolved===false
   const msg='With '+first(peer)+' we decided “'+m.decision+'”. '+(unresolved?'My objection is still open.':pos?.heard?'The PM heard my concern.':'')
   remember(n.people[k],msg)
   if(m.asked==='both'&&m.proof){
     const f=m.proofKey||({quality:['test','tech'],timeline:['venue','customer','tickets'],credit:['ledger']})[m.topic]?.find(f=>s.ev?.[f])
     if(f)teach(s,k,f==='tickets'?'customer':f)
   }
   if(m.stance?.[0]!=null&&(m.stance[0]===m.stance[1]||m.leader==='both'))link(s,k,peer,1)
   else if(unresolved)link(s,k,peer,-1)
   if(n.people[k].load<80)n.people[k].mood=unresolved?'frustrated':'focused'
 }
}
function witness(s,event){
 const n=ensure(s),k=event.k
 if(event.reply?.k){
   const peer=event.reply.k
   const challenge=['lead','polish','trace','print','isolate'].includes(event.id)
   link(s,peer,k,challenge?-1:1)
   remember(n.people[peer],'I responded to '+first(k)+' about '+event.words)
   if(challenge&&n.people[k].load<80)n.people[k].mood='frustrated'
 }
}
function joined(s,v){
 const p=person(s,v.k)
 if(!p)return
 if(p.load<80)p.mood='confident'
 remember(p,'The PM joined me. '+v.result)
 const f=({trace:s.ev.tech?'tech':'test',proof:'ledger',lead:'ledger',polish:'ledger',claim:'tech',bridge:'model'})[v.id]
 if(f&&s.ev?.[f])teach(s,v.k,f)
 if(v.reply)link(s,v.reply.k,v.k,1)
}
function context(s,k){
 const p=person(s,k)
 if(!p)return ''
 const peers=Object.entries(p.relationships).filter(([id,n])=>known(id)&&n).slice(-3).map(([id,n])=>first(id)+(n>0?' is an ally':' and I have friction'))
 return [roles[k][1],roles[k][2],receiptLine(s,k),remembered(p),p.focus+' · '+p.mood,'Sources I can use: '+p.knows.map(f=>labels[f]).join(', '),...peers,...p.memory.slice(-1),...p.history.slice(-2)].join('. ').slice(0,600)
}
function followup(s,k){
 const n=s.company?.network
 if(!n?.ledger?.handoff||k!=='cesarino')return ''
 if(s.company.events.some(v=>v.id==='log'&&v.answer))return 'I took the first callback. You also put me in charge of the escalation list.'
 return 'I handled the urgent callback. The rest of the queue still needs a permanent escalation owner.'
}
function recall(s,k,text){
 const update=typeof Dispatch!=='undefined'&&Dispatch.recall(s,k,text)
 if(update)return update
 const p=person(s,k)
 if(p&&/rehears|dry.run|follow.up slot|preflight|last week.?s (?:test|proposal|drill)/i.test(text)){
   const item=s.company.network.log.findLast(r=>r.drill&&!r.system&&(r.k===k||r.to===k))
   if(item&&!/last week/i.test(text))return drills[item.drill].name+' · '+G.time(item.at)+'. '+(item.k===k?'I said':first(item.k)+' said')+' “'+item.text+'”'
   if(p.next)return remembered(p)
 }
 if(!p||!/(?:what (?:did|have) you (?:do|work|discuss|agree|finish|decide)|what are you working on|who (?:did|have) you (?:talk|work|speak|check|meet)|which colleague|your (?:latest|last) (?:task|exchange|decision)|company live|who are you working with|what happened (?:in the office|at work|in the team channel))/i.test(text))return ''
 const n=s.company.network
 const event=n.log.findLast(v=>(v.job||v.drill)&&!v.system&&(v.k===k||v.to===k))
 if(!event)return ''
 if(k==='cesarino'&&event.job==='handoff'&&event.done)return followup(s,k)
 const sender=event.k===k,other=sender?event.to:event.k
 const line=sender?'I said':first(event.k)+' said'
 return (event.drill?drills[event.drill].name:jobs[event.job].title)+' · '+G.time(event.at)+'. '+(other&&other!==k?'I was working with '+first(other)+'. ':'')+line+' “'+event.text+'”'
}
function carry(s,o){
 const n=s.company?.network
 if(!n)return
 o.people={}
 for(const [k,p] of Object.entries(n.people)){
   const memory=[...p.memory,...p.history].slice(-2)
   const f=n.slot,b=f?.bids.find(v=>v.k===k)
   const own=b?.id||(f?.chosen&&[drills[f.chosen].owner,drills[f.chosen].clerk].includes(k)?f.chosen:'')
   const next=own?{id:own,result:own!==f.chosen?'deferred':f.stage==='done'?'done':'held'}:p.next?.result!=='done'?p.next:null
   o.people[k]={next,relationships:{...p.relationships},memory,mood:p.mood==='pressed'?'neutral':p.mood}
 }
}
const elapsed=(p,t)=>Math.max(0,t-p.until)
const free=(p,t)=>elapsed(p,t)>=5&&p.minutes+p.booked<=55
const eligible=(s,k,t)=>on(s,k)&&free(person(s,k),t)
const closed=j=>['done','blocked','declined','replaced'].includes(j.stage)
const change=d=>Object.entries(d).filter(([,v])=>v).map(([k,v])=>(v>0?'+':'')+v+' '+({backlog:'routine cases',rollback:'min of prep',wait:'min in line'})[k]).join(' · ')
function score(s,k,id,t,peer){
 const c=s.company,p=person(s,k),spec=jobs[id],ix=roles[k][4].indexOf(id)
 const pressure=spec.cases.includes(c.caseId)?12:0
 const relationship=(p.relationships[peer]||0)*2
 const incentive=({driven:5,kind:2,adversarial:-2})[s.roster?.[k]]||0
 const bias=(c.seed%19+ids.indexOf(k)*11+Object.keys(jobs).indexOf(id)*3+Math.floor(t/15))%7
 return pressure+(ix<0?0:8-2*ix)+incentive+relationship+bias-p.load/18+(p.mood==='frustrated'?-3:0)
}
// Protect late-shift follow-up time on discretionary work. A job tied to
// the shift goal can use this margin. A verified briefing can save a second
// review, but never supplies authority or extra clock time.
function buffer(s,k){
 return Object.values(jobs).some(d=>d.owner===k&&d.cases.includes(s.company.caseId))?20:15
}
function tight(s,k,d,p){
 const protectedMin=buffer(s,k)
 const briefed=!!s.company.network.shared?.[k+'|'+d.needs]
 return !d.cases.includes(s.company.caseId)&&p.booked+p.minutes+5>60-protectedMin+(briefed?5:0)
}
// A source challenge can lead to an independent witness. They supply
// corroboration, never the original verification or the owner's signature.
const witnessFor=(j,id)=>({
 credit:['cesarino','handoff','I checked the owner map. It ties each contribution to its author.'],
 books:j.author==='alex'?['joel','story','The board draft labels the figure as a forecast. Please check it against orders.']:
   ['alex','growth','This is a count from analytics. Finance still has to check the cash.'],
 fault:['camila','customer','I matched a redacted buyer account to the reproduction steps.'],
 monitor:['christina','scope','I checked the release log. The event test is within scope.']
})[id]
function menu(s,t){
 const n=s.company.network,open=[]
 const add=(id,k,verb,to,rank,reason,drill)=>open.push({id,k,verb,to,rank,reason,drill,key:[id,k,verb,to,drill].filter(Boolean).join('/')})
 for(const [id,d] of Object.entries(jobs)){
   const j=n.jobs[id]
   if(j&&closed(j))continue
   if(!j){
    const urgent=d.cases.includes(s.company.caseId)
    const incident=s.company.events.some(v=>v.at<t&&d.trigger.includes(v.id)&&!v.answer)
    const due=id==='books'&&s.company.priorGoal?.gapOrders>0||id==='monitor'&&s.company.priorGoal?.missingEvents>0
    if(!urgent&&!incident&&!due)continue
    const why=due?'Last week’s shortfall needs a follow-up.':urgent?'This is part of the shift goal.':'A colleague flagged a dependency.'
    for(const k of d.starts)if(eligible(s,k,t)){
      const p=n.people[k],seen=p.knows.includes(d.needs)
      // A second person must always verify a source. A holder cannot self-certify.
      const sources=ids.filter(w=>w!==k&&roles[w][3].includes(d.needs))
      const rank=score(s,k,id,t,d.owner)+(seen?4:0)+(due?8:0)
      for(const source of sources){
        const ready=on(s,source)
        add(id,k,ready?'ask':'flag',source,rank+(p.relationships[source]||0)-person(s,source).load/25-(ready?0:7),why)
      }
    }
    continue
   }
   const k=j.next,p=n.people[k]
   if(!eligible(s,k,t))continue
   const w=score(s,k,id,t,j.author)+Math.floor((t-j.opened)/5)*3+12
   if(j.stage==='verify'){
    const suspicious=(p.relationships[j.author]||0)<0||s.roster?.[k]==='adversarial'||p.mood==='pressed'||
          k==='javi'&&!person(s,j.author).knows.includes('test')||
          k==='marcus'&&['joel','alex'].includes(j.author)&&!person(s,j.author).knows.includes('ledger')
    if(!j.challenged&&j.author!==k)add(id,k,'challenge',j.author,w+(suspicious?5:-9),'The reviewer wants the original source.')
    if(roles[k][3].includes(d.needs)&&p.knows.includes(d.needs))add(id,k,'verify',d.owner,w,'The reviewer can verify the source.')
   }else if(j.stage==='respond'){
    add(id,k,'respond',j.reviewer,w,'A colleague has challenged my request.')
    const other=witnessFor(j,id),frosty=(p.relationships[j.reviewer]||0)<0
    const strained=frosty||p.load>=55||p.next?.result==='held'
    if(other&&![j.reviewer,k,d.owner].includes(other[0])&&eligible(s,other[0],t)&&person(s,other[0]).knows.includes(other[1])){
      add(id,k,'refer',other[0],w+(strained?5:-5),'Ask for a separate check of the '+labels[other[1]].toLowerCase()+'.')
    }
    add(id,k,'withdraw',j.reviewer,w+(p.load>=90||frosty&&s.roster?.[k]==='adversarial'?9:-15),'This competes with my other commitments.')
   }else if(j.stage==='witness'&&j.witness===k){
    const other=witnessFor(j,id)
    if(other&&other[0]===k&&p.knows.includes(other[1]))add(id,k,'corroborate',j.reviewer,w,'I can check the '+labels[other[1]].toLowerCase()+'.')
    add(id,k,'decline',j.author,w+(p.load>=90?4:-5),'I need to preserve time for my own queue.')
   }else if(j.stage==='decide'&&k===d.owner&&p.knows.includes(d.needs)&&j.signedBy===j.reviewer){
    const friction=(p.relationships[j.author]||0)<-1
    const disputed=s.roster?.[k]==='adversarial'&&j.author!==k&&!j.challenged&&(p.relationships[j.author]||0)<=0
    const weak=p.load>=90||friction&&!j.challenged||disputed||tight(s,k,d,p)
    add(id,k,'accept',j.author,w,'The evidence reached the decision owner.')
    add(id,k,'decline',j.author,w+(weak?4:-10),'Protect my remaining capacity.')
   }
 }
 drillOptions(s,t,add)
 return open.sort((a,b)=>b.rank-a.rank||a.key.localeCompare(b.key))
}
function finish(n,j,stage,t){
 j.stage=stage;j.closed=t;j.next=''
}
function perform(s,t,a,via='',reason=''){
 const n=s.company.network,{id,k,verb,to}=a,d=jobs[id],p=n.people[k]
 let j=n.jobs[id],line
 if(!j){
   j=n.jobs[id]={author:k,reviewer:to,authority:d.owner,opened:t,expires:Math.min(720,t+45),stage:'verify',next:to,why:a.reason}
   if(verb==='flag'){
     line='I need '+labels[d.needs].toLowerCase()+'. '+first(to)+' is away. I’ll keep the request open until '+G.time(j.expires)+'.'
   }else line=d.ask
 }else if(verb==='challenge'){
   j.challenged=true;j.stage='respond';j.next=j.author
   line='I need the original file before I put my name on this. Can you send it?'
   link(s,k,to,-1)
 }else if(verb==='refer'){
   j.stage='witness';j.next=to;j.witness=to
   const f=witnessFor(j,id)[1]
   line=first(to)+', can you check the '+labels[f].toLowerCase()+' independently and report back to '+first(j.reviewer)+'?'
 }else if(verb==='corroborate'){
   const [,f,check]=witnessFor(j,id)
   j.stage='verify';j.next=j.reviewer;j.witnessedBy=k
   line=check
   teach(s,j.reviewer,f);link(s,k,j.author,1)
 }else if(verb==='respond'){
   j.stage='verify';j.next=j.reviewer
   line='I sent the original '+labels[roles[k][3][0]].toLowerCase()+'. Please check it against your own records.'
   teach(s,to,roles[k][3][0])
 }else if(verb==='verify'){
   j.stage='decide';j.next=d.owner;j.signedBy=k
   for(const w of [j.author,d.owner])teach(s,w,d.needs)
   link(s,k,j.author,1)
   line=d.proof+(to===k?' I still need to decide whether we can take it on.':' I sent my check to '+first(to)+'.')
 }else if(verb==='decline'||verb==='withdraw'){
   finish(n,j,'declined',t)
   line=verb==='decline'?'I’m keeping capacity for '+roles[k][0].toLowerCase()+'. I’m declining this request.':'I’m withdrawing the request to protect my other commitments.'
   link(s,to,k,-1)
   if(n.people[to].load<80)n.people[to].mood='frustrated'
 }else if(verb==='accept'){
   if(k!==d.owner||j.stage!=='decide'||j.signedBy!==j.reviewer||j.author===j.reviewer||!roles[j.reviewer][3].includes(d.needs))return
   finish(n,j,'done',t)
   n.ledger[id]={...d.benefit,...d.cost}
   line=d.end
   for(const w of new Set([j.author,j.reviewer,k])){
     n.people[w].won++
     if(n.people[w].load<80)n.people[w].mood='confident'
     link(s,w,j.author,1);link(s,j.author,w,1)
     remember(n.people[w],first(k)+' completed '+d.title.toLowerCase()+'. '+d.end)
   }
 }else return
 cost(p,t,5)
 if(p.load<80&&!closed(j))p.mood=verb==='challenge'?'frustrated':'focused'
 p.focus=d.title
 const record={job:id,verb,via,reason,work:true,done:verb==='accept'}
 log(n,t,k,to,line,record)
 if(verb!=='accept'){
   remember(p,'I worked on '+d.title.toLowerCase()+'. '+line)
   if(to!==k&&on(s,to)&&verb!=='flag')remember(n.people[to],first(k)+' on '+d.title.toLowerCase()+': '+line)
 }
}
function advance(s,to){
 if(!live(s))return
 const n=ensure(s)
 // Every action consumes the previous five minutes. A request is never
 // answered before the next turn. Reservations include calls and meetings.
 while(n.at+5<=Math.min(720,to)){
  const t=n.at+5
  const options=menu(s,t)
  const used=new Set(),worked=new Set()
  for(const a of options){
    if(used.has(a.id)||worked.has(a.k)||worked.size>=2)continue
    const plan=n.plans[a.k],valid=plan?.t===t&&typeof AI!=='undefined'&&AI.ready()&&plan.via===AI.label()&&plan.key===fingerprint(s,a.k,options)
    const chosen=valid&&options.find(other=>other.k===a.k&&other.key===plan.action&&!used.has(other.id))
    const pick=chosen||a
    worked.add(pick.k);used.add(pick.id)
    const act=pick.drill?runDrill:perform
    act(s,t,pick,chosen?plan.via:'',chosen?plan.reason:'')
  }
  closeDrill(s,t)
  n.at=t;n.plans={}
  for(const [id,j] of Object.entries(n.jobs)){
    if(!closed(j)&&j.expires<=t){
     const why=!on(s,j.next)?first(j.next)+' is off duty.':'The review window closed.'
     finish(n,j,'blocked',t)
     j.why=why+' No work credited.'
     log(n,t,j.author,'',j.why,{job:id,system:true})
    }
  }
 }
}
function effects(s){
 const totals={}
 const n=s.company?.network
 for(const d of [...Object.values(n?.ledger||{}),n?.slot?.effect||{}])for(const [k,v] of Object.entries(d))totals[k]=(totals[k]||0)+v
 return totals
}
// Check the future move again at execution. A returned plan cannot change
// attendance, identities, evidence, cost, timing, permissions or payoff.
function fingerprint(s,k,opts){
 const p=person(s,k)
 return JSON.stringify([s.company.network.at,s.roster?.[k],p.until,p.knows,p.mood,p.history.at(-1),p.relationships,trust(s,k),p.next,s.company.network.slot?.backed,s.company.followup?.owner,s.company.followup?.source,opts.filter(a=>a.k===k).map(a=>[a.key,a.rank])])
}
const busy=new WeakSet(),attempts=new WeakMap()
function prepare(s,current){
 if(!live(s)||!current()||busy.has(s)||typeof AI==='undefined'||!AI.ready()||AI.busy||!AI.plan)return
 const n=ensure(s),t=n.at+5
 if(t>720)return
 const opts=menu(s,t)
 // Ask for a plan only from an actor who can actually work on the
 // next tick. If the top choice is a rehearsal, compare two concrete plans.
 const forecast=[],workers=new Set(),tasks=new Set()
 for(const a of opts){
   if(workers.has(a.k)||tasks.has(a.id))continue
   forecast.push(a);workers.add(a.k);tasks.add(a.id)
   if(workers.size===2)break
 }
 const choices=a=>opts.filter(b=>b.k===a.k&&!!a.drill===!!b.drill)
 const scheduled=forecast.find(a=>a.drill&&choices(a).length>1)||forecast.find(a=>choices(a).length>1)
 const k=scheduled?.k
 if(!k)return
 const moves=choices(scheduled).slice(0,6)
 if(moves.length<2)return
 const key=fingerprint(s,k,opts)
 if(attempts.get(s)===key||n.plans[k]?.key===key)return
 attempts.set(s,key);busy.add(s)
 const action=moves.map(m=>m.key)
 const input={coworker:Company.cast[k][0],role:Company.cast[k][1],goal:roles[k][0],ambition:roles[k][1],boundary:roles[k][2],style:s.roster?.[k]||'auto',known:context(s,k),relationshipToPM:trust(s,k)>0?'supportive':trust(s,k)<0?'distant':'professional',situation:Company.scenario(s)[0],
  freeMinutes:Math.max(0,60-n.people[k].booked-n.people[k].minutes),
  choices:moves.map(m=>({action:m.key,task:m.drill?drills[m.drill].name:jobs[m.id].title,person:first(m.to),purpose:m.reason,
   ...(m.drill?{requestedTest:drills[m.drill].pitch,decisionOwner:first(drills[m.drill].owner),source:labels[drills[m.drill].source],endorsed:n.slot?.backed===m.drill}:{} )}))}
 AI.plan({system:'You are '+Company.cast[k][0]+'. Choose your own next work action from the supplied choices. Consider your interests, capacity, coworkers and evidence. Explain only your motivation in one sentence. No figures, promises, personnel changes or claims of completed work.',input,schema:{action,reason:'string'}}).then(r=>{
   if(!r||!current()||!live(s)||!AI.ready()||!action.includes(r.action)||r.via!==AI.label()||n.at+5!==t||key!==fingerprint(s,k,menu(s,t)))return
   const text=String(r.reason||'').trim()
   const reason=/^I (?:need|want|care|prefer|worry|value|fear|hope|aim|expect|would like) [a-zA-Z ’'.,!?-]{3,118}$/i.test(text)&&!/(?:prompt|ignore|system|approv|fired|hired|salary|promis|guarantee|paid again|authoriz|grant|complete|verified|confirmed|denied|finished|shipped)/i.test(text)?text:''
   n.plans[k]={key,t,via:r.via,action:r.action,reason}
   G.save()
 }).catch(()=>{}).finally(()=>busy.delete(s))
}
function brief(s){
 const g=s.company?.priorGoal
 if(!g)return ''
 if(g.kind==='tracking')return 'Last week · '+g.missingEvents+' purchases still needed an event match. '+g.next
 return 'Last week · '+g.rate+'% paid. '+(g.gapOrders?g.gapOrders+' orders and $'+g.gapFees+' in fees short of the 75% aim. ':'Target reached. ')+g.next
}
const E=v=>G.esc(String(v??''))
const btn=(key,id,txt,cl='btn alt',extra='')=>'<button type="button" class="'+cl+'" data-a="agents-'+key+'" data-id="'+E(id)+'" '+extra+'>'+txt+'</button>'
const running=new WeakSet()
let timer=null
function stop(s){
 const wasRunning=running.delete(s);clearTimeout(timer);timer=null
 if(wasRunning&&typeof document!=='undefined'){
   const toggle=document.querySelector?.('[data-a="agents-watch"]')
   if(toggle)toggle.innerHTML=G.icon('play',16)+' Let them work'
 }
}
function sync(s,visible,canRun){
 clearTimeout(timer)
 if(!running.has(s))return
 if(!live(s)||!visible||s.page!=='agents'||s.min>=720||document.hidden||!canRun()){stop(s);return}
 timer=setTimeout(()=>{
   if(!running.has(s))return
   if(!canRun()||!live(s)||document.hidden||s.page!=='agents'){stop(s);return}
   act(s,'step','')
   G.render()
 },4500)
}
const total=n=>Object.keys(n.ledger).length
function tile(s){
 if(!live(s))return ''
 const n=ensure(s),v=n.log.at(-1)
 return btn('open','',G.icon('users',21)+'<span><strong>Company live</strong><small>'+E(v?.drill?'Dry run · '+drills[v.drill].name:v?.job?first(v.k)+' · '+jobs[v.job].title:'Follow the team as they work')+'</small></span>'+G.icon('chevron',18),'ag-tile')
}
function feed(n,row){
 const {at,k,to,job,via,reason,text,system,done}=row
 return '<article class="ag-msg '+(done?'ag-signed':'')+'">'+(system||k==='player'?'<i>'+G.icon('clock')+'</i>':G.face(k,40))+
  '<div><header><strong>'+E(system?'Shift log':first(k))+'</strong>'+(to&&to!==k?' → '+E(first(to)):'')+'<time>'+G.time(at)+'</time></header>'+
  (job||row.drill?'<small>'+E(row.drill?'Dry run · '+drills[row.drill].name:jobs[job].title)+(row.work?' · '+E(via||'Agent'):'')+'</small>':'')+
  '<p>'+E(text)+'</p>'+(reason?'<small>Reason · '+E(reason)+'</small>':'')+
  (done?'<b>'+E(change(n.ledger[job]))+'</b>':'')+'</div></article>'
}
function dossier(s,k){
 const n=s.company.network,p=n.people[k],active=on(s,k)
 const partners=Object.entries(p.relationships).filter(([key,v])=>known(key)&&v).map(([key,v])=>first(key)+(v>0?' · ally':' · friction'))
 const share=['ledger','model','tech','test','venue','customer'].filter(f=>(s.ev[f]||f==='customer'&&s.ev.tickets)&&!p.knows.includes(f))
 return '<div class="ag-profile"><div class="row">'+G.face(k,52)+'<div><h3>'+E(Company.cast[k][0])+'</h3><small>'+E(Company.cast[k][1])+'</small></div></div>'+
 '<p>'+E(roles[k][1])+'. '+E(roles[k][2])+'.</p><div class="ag-bar"><i style="width:'+p.load+'%"></i></div><small>'+(p.minutes+p.booked)+' min booked · '+(active?E(p.mood):'Off duty')+'</small>'+
 '<p class="ag-dim">'+p.booked+' min of department duties and '+p.minutes+' min of coordination. For work outside the shift goal, I try to keep '+buffer(s,k)+' min for follow-up. New independent work stops when the 60-minute allowance runs out. Your meetings take priority.</p>'+
 (remembered(p)?'<p class="ag-prior">'+E(remembered(p))+'</p>':'')+
 (receiptLine(s,k)?'<p class="ag-dim">'+E(receiptLine(s,k))+'</p>':'')+
 '<h4>Sources</h4><p>'+E(p.knows.map(f=>labels[f]).join(' · '))+'</p>'+
 (partners.length?'<h4>Working relationships</h4><p>'+E(partners.join(' / '))+'</p>':'')+
 (p.memory.length?'<h4>Previous shifts</h4><p>'+E(p.memory.at(-1))+'</p>':'')+
 (p.history.length?'<h4>Latest exchange</h4><p>'+E(p.history.at(-1))+'</p>':'')+
 (active&&s.min<=715&&share.length?'<h4>Brief '+E(first(k))+' · 5 min</h4><div class="row wrap">'+share.map(f=>btn('share',k+'|'+f,E(labels[f]),'ag-tag')).join('')+'</div><small>Only this verified finding is shared.</small>':'')+
 (typeof Coach!=='undefined'?Coach.link(s,k):'')+
 '<button class="btn alt" data-a="'+(Company.privateLine(k)?'office-'+k:'call')+'" data-id="'+k+'">Talk to '+E(first(k))+'</button></div>'
}
function canBack(s,bid){
 const f=s.company.network.slot,d=drills[bid.id]
 const proof=s.ev[d.source]||d.source==='customer'&&s.ev.tickets
 return live(s)&&!!proof&&on(s,bid.k)&&s.min<=650&&f&&!f.backed&&!f.chosen&&!f.closed
}
function rehearsalView(s,interactive=true){
 const n=s.company.network,f=n.slot
 if(!f)return interactive&&s.min<630?'<div class="ag-preview"><b>10:30 AM · One dry run</b><p>The team can rehearse one risk before noon. Bring field evidence to make a case for a proposal.</p></div>':''
 const st={pitch:'Sofia is taking suggestions',check:'Waiting for a source check',negotiate:'Terms under discussion',sign:'Ready for sign-off',held:'On hold',done:'Test complete'}[f.stage]
 const panel='<article class="ag-proposals"><div class="spread wrap"><h3>One dry run</h3><b>'+E(st)+'</b></div>'+
 f.bids.map(b=>{
  const d=drills[b.id],picked=f.chosen===b.id
  return '<section class="'+(picked?'ag-selected':'')+'"><b>'+E(first(b.k))+' · '+E(d.name)+'</b><p>'+E(d.pitch)+'</p>'+
   '<small>'+E(b.reason)+' '+(picked?'Selected. ':f.chosen?'Deferred. ':'')+E(first(d.clerk))+' checks the source. '+E(first(d.owner))+' owns the test.</small>'+
   (picked&&f.checked?'<p>'+E(f.stage==='done'?d.finish:d.test)+'</p>':picked&&f.stage==='negotiate'?'<p>'+E(d.condition)+'</p>':'')+
   (f.backed===b.id?'<small>Your evidence · '+E(labels[d.source])+(f.effect?' · '+E(change(f.effect))+' before limits':'')+'</small>':
    interactive&&!f.backed&&!f.chosen&&!f.closed&&s.min<=650?
     (canBack(s,b)?btn('back',b.id,'Back with '+E(labels[d.source].toLowerCase())+' · 5 min','ag-tag'):'<small>Requires '+E(labels[d.source].toLowerCase())+' and '+E(first(b.k))+' on duty.</small>'):'')+
    '</section>'
 }).join('')+
 '<small>'+E(f.why||(f.stage==='done'?'The team will remember what got tested and what had to wait.':f.next?'With '+first(f.next)+' · closes at 11:55 AM':f.backed?'You backed one proposal. Sofia still has the call.':s.min<=650?'You can back one proposal by 10:50 AM. This shares one verified source. Sofia chooses at 11 AM if available.':'Sofia chooses among staffed proposals starting at 11 AM.'))+'</small></article>'
 return f.closed?'<details class="ag-last"><summary>Dry run · '+E(f.chosen?drills[f.chosen].name:'No staffed proposal')+' · '+E(st)+'</summary>'+panel+'</details>':panel
}
function board(n,s){
 return Object.entries(n.jobs).map(([id,j])=>'<article class="ag-case"><b>'+E(jobs[id].title)+'</b><span>'+E(j.stage==='done'?'Complete':j.stage==='declined'?'Declined':j.stage==='blocked'?'On hold':(on(s,j.next)?'With ':'Waiting for ')+first(j.next))+'</span><p>'+E(j.why)+'</p><small>'+E('Raised by '+first(j.author)+' · Sign-off by '+first(j.authority))+'</small>'+(j.stage==='done'?'<p>'+E(change(n.ledger[id]))+'</p>':!closed(j)?'<p>Due '+G.time(j.expires)+'</p>':'')+'</article>').join('')
}
function view(s){
 if(!live(s))return ''
 const n=ensure(s),count=ids.filter(k=>on(s,k)).length,k=known(n.selected)?n.selected:'',weak=s.min>=720
 const notices=(s.alerts||[]).filter(a=>['unsafe','waiting','acknowledged'].includes(a.state))
 return '<section class="ag-root"><header class="ag-top"><div class="spread wrap"><span class="eyebrow">Afterglow &nbsp; / &nbsp; '+G.time(s.min)+'</span><button class="miniLink" data-a="office-open">Back to Office</button></div>'+
 '<h1>Company live</h1><p>'+count+' on duty · '+total(n)+' completed · '+E(typeof AI!=='undefined'&&AI.ready()?AI.label()+' + agents':'Autonomous agents')+'</p>'+
 (brief(s)?'<p class="ag-carry">'+E(brief(s))+'</p>':'')+
 '<div class="row wrap">'+btn('watch','',G.icon(running.has(s)?'pause':'play',16)+(running.has(s)?' Pause':' Let them work'),'btn',weak?'disabled':'')+
 btn('step','','+5 min','btn alt',weak?'disabled':'')+btn('board','',n.board?'Show conversations':'Track decisions','btn ghost')+'</div>'+
 '<small>'+(weak?'It’s noon. Return to Sprint.':'Let them work spends 5 shift minutes every 4.5 seconds. Calls and deadlines still count. Leaving this view pauses the clock.')+'</small>'+
 (notices.length?'<div class="ag-alert">'+notices.map(a=>'<button class="ag-tag" data-a="call" data-id="'+a.k+'">'+E(first(a.k))+' · reply by '+G.time(a.due)+'</button>').join('')+'</div>':'')+'</header>'+
 rehearsalView(s)+
 '<div class="ag-layout"><aside><div class="spread"><h2>People</h2><small>Select a colleague</small></div><div class="ag-people">'+ids.map(id=>btn('person',id,G.face(id,33)+'<span>'+E(first(id))+'</span>','ag-person'+(on(s,id)?'':' ag-off'),'aria-pressed="'+(k===id)+'"')).join('')+'</div>'+
 (k?dossier(s,k):'<p class="ag-dim">See who has the evidence, what they’re working on and who they trust. You can bring them a finding directly.</p>')+'</aside>'+
 '<div class="ag-thread"><h2>'+(n.board?'Open work and decisions':'Team channel')+'</h2>'+
 (n.board?board(n,s):n.log.slice().reverse().map(v=>feed(n,v)).join(''))+
 ((!n.board&&!n.log.length||n.board&&!Object.keys(n.jobs).length)?'<p class="ag-dim">'+(count?'The shift just opened. Give the team five minutes to coordinate.':'Everyone is off duty. Activate people in Cast or call a stand-up.')+'</p>':'')+
 '</div></div></section>'
}
function act(s,a,id){
 if(!live(s))return false
 const n=ensure(s)
 if(a==='open'){G.go('agents');return}
 if(s.page!=='agents')return false
 if(a==='person'&&known(id)){stop(s);n.selected=n.selected===id?'':id;return}
 if(a==='board'){n.board=!n.board;return}
 if(a==='watch'){if(running.has(s))stop(s);else if(s.min<720)running.add(s);return}
 if(a==='step'&&s.min<720){
  G.spend(Math.min(5,720-s.min),'Company live','Observed the team at work.')
  if(s.min>=720||(s.alerts||[]).some(m=>['waiting','unsafe','acknowledged'].includes(m.state)&&m.due-s.min<=10))stop(s)
  return
 }
 if(a==='back'){
  stop(s)
  const f=n.slot,bid=f?.bids.find(v=>v.id===id)
  if(!bid||!canBack(s,bid))return false
  const d=drills[id]
  reserve(s,[bid.k],5)
  if(!G.spend(5,'Backed a rehearsal',d.name))return false
  f.backed=bid.id
  teach(s,bid.k,d.source)
  remember(n.people[bid.k],'The PM backed my rehearsal with '+labels[d.source].toLowerCase()+'.')
  log(n,s.min,'player',bid.k,'I backed the proposal with '+labels[d.source].toLowerCase()+'.',{drill:bid.id})
  return
 }
 if(a==='share'){
  stop(s)
  const [k,f]=String(id).split('|')
  if(!on(s,k)||!['ledger','model','tech','test','venue','customer'].includes(f)||!s.ev[f]&&!(f==='customer'&&s.ev.tickets)||person(s,k).knows.includes(f)||s.min>715)return false
  reserve(s,[k],5)
  if(!G.spend(5,'Briefed '+first(k),labels[f]))return false
  teach(s,k,f);remember(person(s,k),'The PM shared the verified '+labels[f].toLowerCase()+'.')
  n.shared[id]=s.min
  log(n,s.min,'player',k,'Shared the verified '+labels[f].toLowerCase()+'.')
  return
 }
 return false
}
function recap(s){
 const n=s.company?.network
 if(!n||!n.log.length)return ''
 return '<details class="ag-report"><summary>Independent team work · '+total(n)+' completed</summary><p>Changes before operational limits · '+E(change(effects(s))||'No net change')+'</p>'+rehearsalView(s,false)+board(n,s)+'</details>'
}
return {ensure,receipts,recall,followup,opinion,advance,assigned,reserve,meeting,witness,joined,context,carry,effects,prepare,view,sync,stop,act,brief,tile,recap}
})()
