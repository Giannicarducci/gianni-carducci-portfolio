// Non-checkout shifts. Coworkers can make a proposal and independently
// check it. Only the PM can choose the actual product response.
const Initiative=(()=>{
'use strict'
const people={
  javi:'Reproduce the problem before changing a build.',
  daniel:'Keep a safe way back and protect the engineering schedule.',
  cesarino:'Get an owner for every dependency and make the handoff visible.',
  christina:'Keep promises small and ask who has to do the extra work.',
  jules:'Look for people missing from the average and protect their privacy.',
  camila:'Give callers a practical option today and cut repeat complaints.',
  vanessa:'Keep the client without promising someone else’s time.',
  val:'Protect the people who have to run the venue tonight.',
  joel:'Sell a convincing story and get to open the presentation.',
  alex:'Own the growth result and earn a place on the board agenda.',
  marcus:'Check unit costs and defend the spend.',
  sofia:'Expect the PM to own the decision and explain the tradeoff.'
}
const openingLine={
 javi:'Five minutes with a real example beats another hour of guessing.',
 daniel:'Give me a chance to find the risk while we can still change course.',
 cesarino:'I put this in the handoff notes. Let me try saying it out loud.',
 christina:'I can trade a status meeting for an actual answer.',
 jules:'Whose experience gets lost in the average?',
 camila:'I’d like our next caller to hear something useful.',
 vanessa:'The client wants an answer. I can buy us a little time.',
 val:'I have to face these people again on Friday.',
 joel:'I know exactly how to open the meeting. Give me a minute with this.',
 alex:'Growth could use a clean comparison for the review.',
 marcus:'Before I put money behind this, show me the work.',
 sofia:'I want to be able to explain what we learned when the PM asks.'
}
const pushback={
 javi:'I’m going to keep asking until we can reproduce it.',
 christina:'Beautiful. Who stole an extra hour from the calendar?',
 cesarino:'Someone needs to take that last step before the handoff.',
 daniel:'I need time left to check the fallback.',
 joel:'I can sell one clear example to the board.',
 alex:'I’m already covering the growth review.',
 jules:'Tell me who is doing the extra work.',
 marcus:'What’s the smallest test I can justify funding?',
 camila:'I need someone on the phones.',
 vanessa:'I can keep the client on hold for a few minutes.',
 sofia:'Leave our PM time to make a decision.',
 val:'The floor team still has to open the venue.'
}
const names=Object.keys(people)
const known=k=>Object.hasOwn(people,k)
const on=(s,k)=>known(k)&&s.roster?.[k]!=='quiet'
const name=k=>Company.cast[k][0].split(' ')[0]
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
// All three forms of prep are useful regardless of which cause is eventually
// diagnosed. The team only sees the brief and the checks shared with them.
const drills={
 discovery:[
  ['a search walkthrough','follow one person from a neighborhood search to a show page','a saved show'],
  ['a catalog check','compare a sample of venue listings with the search index','one neighborhood'],
  ['a listener callback','let a regular explain how they choose a local show','one favorite artist']],
 renewal:[
  ['an organizer walkthrough','follow the steps a new organizer takes at renewal','one renewal notice'],
  ['a contract check','match renewal notices against the signed terms','one anonymized contract'],
  ['an account callback','ask a departing organizer what changed for them','one declined renewal']],
 access:[
  ['a route rehearsal','walk the step-free route with the host on duty','the first turn from the entrance'],
  ['an access map check','compare the guest map with the venue floor plan','the accessible entrance'],
  ['a private host briefing','practice giving directions without asking for a diagnosis','a guest requesting step-free entry']],
 lineup:[
  ['a schedule walkthrough','follow a fan trying to find a set after a time change','one stage'],
  ['a change log check','compare the published set times with the stage manager’s copy','one artist'],
  ['a staff briefing','get two hosts to explain a change to the lineup','a single rescheduled set']],
 shuttle:[
  ['a departure rehearsal','walk from the exit to the ferry pickup with a host','the last connection'],
  ['a timetable check','match the posted departure board against the operator’s run sheet','the last sailing'],
  ['a passenger callback','test the directions with a visitor who has never been here','the trip to the pier']]
}
const focus={
 javi:[1,0],daniel:[1,0],cesarino:[2,1],christina:[0,2],
 jules:[0,2],camila:[2,0],val:[0,2],vanessa:[2,1],
 joel:[0,1],alex:[1,2],marcus:[1,2],sofia:[0,1]
}
// A member of a different team may need the same rehearsal room. A source
// backed request can displace that internal session. It does not approve a test.
const competing={
 cesarino:'the vendor handoff',christina:'the sprint retrospective',
 vanessa:'the partner demo',marcus:'the reserve review',
 val:'an extra host briefing',camila:'a practice call for new agents'
}
const peers={
 javi:'daniel',daniel:'javi',jules:'camila',camila:'jules',val:'vanessa',vanessa:'val',
 alex:'joel',joel:'alex',cesarino:'christina',christina:'cesarino',sofia:'marcus',marcus:'sofia'
}
const get=s=>Assignments.find(a=>a.id===s.story.id)
const drill=(s,i)=>drills[s.story.id][i]
const pool=s=>names.filter(k=>on(s,k))
const investigating=s=>!!s.story&&s.story.phase==='investigate'
const style=(s,k)=>s.roster?.[k]||'auto'
// Stable tie-breaking for an uninterrupted run and its saved copy.
function roll(s,...parts){
 let n=Number(s.story.seed)|0
 for(const x of parts.join('/'))n=Math.imul(n^x.charCodeAt(0),16777619)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))>>>0)%1000
}
function post(n,t,k,to,text,verb,b,via=''){
 const m={at:t,k,to,text,verb}
 if(b)m.bid=b.id
 if(via)m.via=via
 n.feed.push(m)
 n.staff[k].last=text
 n.staff[k].recipient=to
}
function bond(n,a,b,d){
 if(!a||!b||a===b)return
 const links=n.staff[a].links
 links[b]=clamp((links[b]||0)+d,-2,2)
}
const ready=(s,k,t=s.min,cost=5)=>on(s,k)&&s.story.team.staff[k].left>=cost&&s.story.team.staff[k].until<=t
const execAllowed=(s,k,b)=>k!==b.author&&k!==b.reviewer&&focus[k].includes(b.id)
const belief=(n,k,peer)=>n.staff[k].links[peer]||0
function choose(s,part,eligible,weight=()=>0,t=s.min,cost=5){
 const order=k=>weight(k)+roll(s,part,k)/100
 return pool(s).filter(k=>ready(s,k,t,cost)&&eligible(k)).sort((a,b)=>order(b)-order(a))[0]
}
function speaker(s,n,t){
 const used=n.bids.map(b=>b.author)
 return choose(s,'lead'+used.length,k=>!used.includes(k)&&focus[k].some(i=>!n.bids.some(b=>b.id===i)),k=>{
   const p=n.staff[k]
   return (k===get(s).reporter?4:0)+(get(s).sources.some(v=>v.k===k)?3:0)+
     (style(s,k)==='driven'?4:0)+p.trust+(p.returning?3:0)
 },t)
}
function init(s){
 if(!s.story||!Object.hasOwn(drills,s.story.id)||s.story.team)return s.story?.team
 const m=s.career?.teamMemory
 const n=s.story.team={at:550,revision:0,staff:{},bids:[],feed:[],calls:[],claim:false,answered:false,back:null,cover:'',hold:''}
 for(const k of names){
   const last=m?.staff?.[k]
   const budget=pool(s).length<3?50:25+5*(roll(s,'time',k)%4)
   n.staff[k]={left:budget,budget,until:550,trust:clamp(last?.trust??s.relations?.[k]?.score??0,-2,2),
    links:{...last?.links},returning:last?.returning??false,memory:last?.memory||'',last:''}
 }
 const first=turn(s,550)
 if(first)run(s,550,first)
 return n
}
function propose(s,n,t){
 const k=speaker(s,n,t)
 if(!k)return
 const possible=focus[k].filter(i=>!n.bids.some(b=>b.id===i))
 if(!possible.length)return
 const priority=i=>roll(s,'interest',k,i)+(i===focus[k][0]?180:0)
 const choices=possible.map(i=>({key:'pitch'+i,i,label:drill(s,i)[1]})).sort((a,b)=>priority(b.i)-priority(a.i))
 return {k,verb:'propose',choices}
}
// One actor per tick. Reviewers may push for a smaller scope. A different
// specialist must run the independent check before its proposal can compete.
function turn(s,t){
 const n=s.story.team
 if(t===550||t===565)return propose(s,n,t)
 if(t===570){
   const k=choose(s,'conflict',k=>Object.hasOwn(competing,k)&&!n.bids.some(b=>b.author===k),k=>
     (style(s,k)==='driven'?4:0)+(get(s).sources.some(v=>v.k===k)?2:0),t)
   if(!k)return
   const pressure=340+(style(s,k)==='driven'?250:style(s,k)==='adversarial'?200:style(s,k)==='kind'?-240:0)-n.staff[k].trust*65
   const choices=[{key:'hold',label:'Reserve the room for '+competing[k]},{key:'yield',label:'Move '+competing[k]+' online and release the room'}]
   if(n.back!==null)choices.shift()
   else if(roll(s,'hold',k)>=pressure)choices.reverse()
   return {k,verb:'room',choices}
 }
 if(t>=590&&t<=605&&!n.claim){
   const k=choose(s,'lead slide',k=>k==='alex'||k==='joel',k=>
    (['driven','adversarial'].includes(style(s,k))?15:0)-n.staff[k].trust,t)
   if(k){
     const choices=[{key:'claim',label:'Ask for the lead slide'},{key:'share',label:'Offer the PM shared credit'}]
     const push=style(s,k)
     if(push==='kind'||(!['driven','adversarial'].includes(push)
       &&roll(s,k)<300+120*n.staff[k].trust))choices.reverse()
     return {k,verb:'brief',choices}
   }
 }
 if(t>=575&&t<=635){
   for(const b of n.bids){
     if(b.stage==='proposed'){
       const k=choose(s,'review'+b.id,k=>k!==b.author&&!n.bids.some(v=>v.author===k),k=>
        (peers[b.author]===k?4:0)+(focus[k].includes(b.id)?2:0)+(style(s,k)==='adversarial'?4:0)+n.staff[k].left/8,t)
       if(!k)continue
       const push=style(s,k)
       const test=push==='adversarial'||(push!=='kind'&&roll(s,'challenge',k,b.id)<
        540-100*belief(n,k,b.author)-80*n.staff[k].trust-(n.back===b.id?200:0))
       const choices=[{key:'narrow',label:'Ask for a limited rehearsal'},{key:'accept',label:'Accept the proposed scope'}]
       if(!test)choices.reverse()
       return {k,b,verb:'review',choices}
     }
     if(b.stage==='challenged'&&t>=b.stamp+15&&ready(s,b.author,t)){
       const k=b.author
       const choices=[{key:'revise',label:'Try the smaller version'}]
       if(n.back!==b.id){
         choices.push({key:'withdraw',label:'Release the slot to the other team'})
         if(roll(s,'concede',b.id,k)<180+(k==='javi'?250:0)-80*n.staff[k].trust)choices.reverse()
       }
       return {k,b,verb:'answer',choices}
     }
     if(b.stage==='accepted'&&t>=b.stamp+10){
       const k=choose(s,'check'+b.id,k=>execAllowed(s,k,b),k=>
         (get(s).sources.some(v=>v.k===k)?4:0)+belief(n,k,b.author)+n.staff[k].left/5,t)
       if(k)return {k,b,verb:'check'}
     }
   }
 }
 if(t>=645&&t<=700){
   const available=(n.hold?0:1)+(s.story.extra?1:0)
   const reserved=n.bids.filter(b=>b.stage==='reserved'||b.stage==='finished').length
   const bids=n.bids.filter(b=>b.stage==='checked'&&ready(s,b.author,t))
   if(bids.length&&reserved<available){
     const k=['cesarino','christina','sofia','daniel'].find(k=>ready(s,k,t)&&!bids.some(b=>b.author===k))
     if(k){
       const score=b=>roll(s,'slot',b.id)/100+(n.back===b.id?15:0)+
         belief(n,k,b.author)+n.staff[b.author].trust+(b.limited?1:0)
       const choices=bids.sort((a,b)=>score(b)-score(a)).map(b=>({key:'reserve'+b.id,i:b.id,label:drill(s,b.id)[0]}))
       return {k,verb:'book',choices}
     }
   }
   const slot=n.bids.find(b=>b.stage==='reserved'&&t>=b.stamp+15&&ready(s,b.author,t))
   if(slot)return {k:slot.author,b:slot,verb:'finish'}
 }
 if(t>=705){
   const b=n.bids.find(b=>b.stage==='reserved'&&t>=b.stamp+15&&ready(s,b.author,t))
   if(b)return {k:b.author,b,verb:'finish'}
 }
}
function run(s,t,a,selected){
 const n=s.story.team,k=a.k,p=n.staff[k],r=selected||a.choices?.[0]
 let b=a.b,to='',text,verb=a.verb
 p.left-=5
 if(verb==='propose'){
   b={id:r.i,author:k,stage:'proposed'}
   n.bids.push(b)
   const opening=p.returning?'My last proposal had to wait. ':openingLine[k]+' '
   text=opening+'I want the prep slot to '+drill(s,b.id)[1]+'.'
 }else if(verb==='room'){
   if(r.key==='hold'){
     n.hold=k
     text='I need the prep room for '+competing[k]+'. If you back a proposal with a source by 10:35, I can move my meeting online.'
   }else{
     text=(n.back!==null?'I saw the PM’s request. ':'')+'I moved '+competing[k]+' online. The room is free for one rehearsal.'
   }
 }else if(verb==='brief'){
   n.claim=true
   n.rivalKey=k
   n.answered=r.key==='share'
   text=k==='joel'?(n.answered?'I’ll let you open. If someone asks about strategy, send them my way.':
    'Love where this is going. I put my name on the first slide. Bring me two sources and I’ll introduce you instead.'):
    n.answered?'I’ve put us both on the update. You open with the decision and I’ll take questions on growth.':
     'I asked to open the update for Growth. Want to lead it? Bring me two sources and we’ll put your name first.'
 }else if(verb==='review'){
   to=b.author
   b.reviewer=k
   b.limited=r.key==='narrow'
   b.stage=b.limited?'challenged':'accepted'
   bond(n,k,to,b.limited?-1:1)
   const intro=k==='christina'&&to==='cesarino'?'Cesarino, I know that optimistic calendar of yours. ':
     k==='cesarino'&&to==='christina'?'Christina, can we agree on the handoff before the jokes start? ':pushback[k]+' '
   text=b.limited?intro+'Can you cut the test to '+drill(s,b.id)[2]+'? We still need someone else to check it.':
     'I can make room for '+drill(s,b.id)[0]+'. I want a second set of eyes on the test before we book it.'
 }else if(verb==='answer'){
   to=b.reviewer
   b.stage=r.key==='revise'?'accepted':'withdrawn'
   bond(n,k,to,b.stage==='accepted'?1:-1)
   text=b.stage==='withdrawn'?'That sample misses the risk I care about. I’m giving up the slot.':
    (n.back===b.id?'The PM brought a source. ':'')+'I can work with '+drill(s,b.id)[2]+'. I’ve narrowed the test.'
 }else if(verb==='check'){
   b.checker=k
   b.stage='checked'
   to=b.author
   bond(n,k,to,1)
   text='I checked the steps for '+drill(s,b.id)[0]+'. We can run it if the slot opens up.'
 }else if(verb==='book'){
   b=n.bids.find(v=>v.id===r.i)
   to=b.author
   b.stage='reserved'
   b.bookedBy=k
   text=name(b.author)+', I booked '+drill(s,b.id)[0]+(n.bids.some(v=>v!==b&&v.bookedBy)?' with the extra staff.':'.')+' You own the rehearsal. Our PM owns the decision.'
 }else if(verb==='finish'){
   b.stage='finished'
   to=b.checker
   text='Finished '+drill(s,b.id)[0]+'. We have the steps ready to use. The PM still needs to verify the cause.'
 }
 if(b)b.stamp=t
 post(n,t,k,to,text,verb,b,selected?.via)
}
// Optional local inference is advisory. Only a possible choice from this exact
// employee at the next decision point can be applied. Private DM text, HR context,
// undiscovered sources and the case answer never enter the model prompt.
const pending=new WeakSet(),attempted=new WeakMap()
function fingerprint(s,a,t){
 const n=s.story.team
 return JSON.stringify([s.story.id,t,n.revision,!!s.story.extra,s.story.read,
   names.map(k=>[style(s,k),n.staff[k].left,n.staff[k].until]),n.bids,n.claim,n.answered,n.back,n.hold,
   a.k,a.verb,a.choices?.map(c=>c.key)])
}
function forecast(s){
 const n=s.story.team
 for(let t=n.at+5;t<=720;t+=5){
   const a=turn(s,t)
   if(a)return {t,a}
 }
}
async function prepare(s,current=()=>true){
 if(!investigating(s)||!current()||pending.has(s)||typeof AI==='undefined'||!AI.ready()||AI.busy||!AI.plan)return
 const n=init(s)
 if(!n)return
 const next=forecast(s)
 if(!next||!(next.a.choices?.length>1))return
 const {a,t}=next, k=a.k, p=n.staff[k]
 const key=fingerprint(s,a,t)
 if(n.plan?.key===key||attempted.get(s)===key)return
 const input={employee:name(k),role:Company.cast[k][1],goal:people[k],style:style(s,k),
  prior:p.memory,situation:get(s).title,availableMinutes:p.left,
  board:n.feed.slice(-5).map(v=>name(v.k)+' · '+v.text),
  agenda:s.castNotes?.[k]?.slice(0,220)||'',
  preferredByPM:n.back===null?'':drill(s,n.back)[0],
  choices:a.choices.map(v=>({action:v.key,work:v.label}))}
 const action=a.choices.map(c=>c.key)
 pending.add(s);attempted.set(s,key)
 try{
  const r=await AI.plan({input,system:'You are '+name(k)+' at Afterglow. Decide which available action you would take for this shift, using your responsibilities and the public conversation. You may differ with the PM. The PM owns the product decision.',schema:{action}})
  if(!r||!action.includes(r.action)||!current()||!investigating(s)||!AI.ready()||AI.label()!==r.via||n!==s.story.team)return
  const check=forecast(s)
  if(!check||fingerprint(s,check.a,check.t)!==key)return
  n.plan={t,key,action:r.action,via:r.via}
  G.save()
 }catch{
  // Keep the local choice when a model is unavailable or a player interrupts.
 }finally{pending.delete(s)}
}
function advance(s,to=s.min){
 if(!investigating(s)||!Number.isFinite(to))return
 const n=init(s)
 if(!n)return
 for(let t=n.at+5;t<=Math.min(720,to);t+=5){
   const a=turn(s,t)
   if(a){
     let selected
     if(n.plan?.t===t&&n.plan?.key===fingerprint(s,a,t)&&typeof AI!=='undefined'&&AI.ready()&&AI.label()===n.plan.via){
       const choice=a.choices?.find(c=>c.key===n.plan.action)
       if(choice)selected={...choice,via:n.plan.via}
     }
     run(s,t,a,selected)
   }
   if(n.plan?.t<=t)delete n.plan
   if(t===720)for(const b of n.bids){
     if(!['finished','withdrawn'].includes(b.stage)){
       b.stage='held'
       if(ready(s,b.author,t)&&a?.k!==b.author){
         n.staff[b.author].left-=5
         post(n,t,b.author,'','I’ve parked '+drill(s,b.id)[0]+'. '+(n.hold&&!s.story.extra?'The room went to '+competing[n.hold]+'.':'We ran out of time or coverage.')+' I’ll flag it for a future shift.','held',b)
       }
     }
   }
   n.at=t
 }
}
const feed=s=>s.story?.team?.feed||[]
const count=s=>new Set(s.story.read.filter(i=>Number.isInteger(i)&&get(s).sources[i])).size
function options(s){
 if(!investigating(s)||s.min>=720)return []
 const n=init(s)
 if(!n)return []
 const found=[],total=count(s)
 const add=(id,k,label,cost)=>{
   if(ready(s,k,s.min,cost)&&s.min+cost<=720)found.push({id,k,label,cost})
 }
 if(n.back===null&&s.min<=635&&total){
   for(const b of n.bids)if(['proposed','challenged','accepted','checked'].includes(b.stage)){
     add('back'+b.id,b.author,'Back '+drill(s,b.id)[0]+(n.hold?' to free the room':' with a source'),10)
   }
 }
 if(n.claim&&!n.answered&&total>=2)add('credit',n.rivalKey||'alex','Show two sources and reclaim the opening',5)
 if(!n.cover){
   const k=choose(s,'handoff',()=>true,k=>['christina','cesarino','camila'].includes(k)?20:0,s.min,15)
   if(k)add('cover-'+k,k,'Name '+name(k)+' as backup and rehearse the handoff',15)
 }
 if(n.cover&&total>=2&&!n.follow){
   const k=choose(s,'follow',()=>true,k=>(k===n.cover?-12:0)+(get(s).sources.some(v=>v.k===k)?15:0),s.min,10)
   if(k)add('follow-'+k,k,'Run a failure drill with '+name(k)+' using two sources',10)
 }
 return found
}
function act(s,id){
 const o=options(s).find(v=>v.id===id)
 if(!o)return false
 const n=s.story.team,k=o.k,p=n.staff[k]
 let line
 if(id.startsWith('back')){
   const b=n.bids.find(v=>v.author===k)
   n.back=b.id
   const src=get(s).sources[s.story.read.at(-1)]
   line='You backed '+drill(s,b.id)[0]+' with '+(src?.label.toLowerCase()||'a source')+'. '+(n.hold?'That frees the room. ':'')+
    (b.stage==='checked'?'We can make a case for the slot.':'We still need an independent check.')
   if(n.hold)bond(n,k,n.hold,1)
   n.hold=''
 }else if(id==='credit'){
   n.answered=true
   line=k==='joel'?'Those examples will land well. I’ll introduce you. The opening slide is yours.':'You brought the sources. You lead the update. I’ll handle the questions on growth.'
 }else if(id.startsWith('cover-')){
   n.cover=k
   line='I’ve rehearsed the handoff with you. I’ll cover the next step if the first plan stalls.'
 }else{
   n.follow=k
   line='We tried the fallback against both sources. If the first plan fails, I know when to call you.'
   bond(n,k,n.cover,1)
 }
 p.left-=o.cost
 p.until=s.min+o.cost
 p.trust=clamp(p.trust+1,-2,2)
 n.calls.push({id,k,at:s.min,cost:o.cost})
 post(n,s.min,k,'',line,'pm')
 n.revision++;delete n.plan
 return true
}
function effects(s){
 const n=s.story?.team
 if(!n)return {support:0,rivalKey:'',rival:false,answered:false,led:0,summary:'No joint work recorded.'}
 const finished=n.bids.filter(b=>b.stage==='finished')
 const support=clamp(finished.length+Number(!!n.cover)+Number(!!n.follow),0,2)
 const summary=[
  ...finished.map(b=>name(b.author)+' finished '+drill(s,b.id)[0]+'.'),
  !finished.length&&(n.at<720?'No proposal has finished yet.':'No independent rehearsal finished.'),
  n.hold&&name(n.hold)+' reserved the room for '+competing[n.hold]+'.',
  n.cover&&name(n.cover)+' rehearsed the handoff with you.',
  n.follow&&name(n.follow)+' tested a fallback with you.',
  n.claim&&name(n.rivalKey||'alex')+(n.answered?' shares the credit.':' claimed the opening.')
 ].filter(Boolean).join(' ')
 return {support,rivalKey:n.rivalKey||'',rival:n.claim,answered:n.answered,led:n.calls.length,summary}
}
function ask(s,k){
 if(!known(k))return ''
 if(!on(s,k))return 'I’m off duty. My team can still give you the original records.'
 const n=init(s),p=n.staff[k],b=n.bids.find(v=>v.author===k)
 if(n.hold===k)return 'I reserved the room for '+competing[k]+'. '+(s.min<=635?'Back a proposal with a source and I can move online.':'We’re past the deadline to move it online.')
 if(k===(n.rivalKey||'alex')&&n.claim&&!n.answered)return k==='joel'?
  'You want that opening slide? Bring me two sources that make your case and it’s yours.':'I’m opening the update for Growth. Bring two different sources and I’ll give you the floor.'
 if(b?.stage==='challenged'&&n.back!==b.id)return name(b.reviewer)+' wants a smaller test. A source from you would help me decide.'
 if(b?.stage==='reserved')return 'I’ve got the prep slot for '+drill(s,b.id)[0]+'. You’ll still need to make the call.'
 if(p.last){
   if(p.recipient)return 'I told '+name(p.recipient)+' “'+p.last+'”'
   if(n.cover===k&&s.min<=710&&count(s)>=2&&!n.follow)return 'I’m on backup. Let’s try the handoff against two sources while there’s time.'
   return p.last
 }
 const source=get(s).sources.find(x=>x.k===k)
 if(source)return 'I’d start with '+source.label.toLowerCase()+'. '+source.prompt
 if(p.memory)return p.memory+' '+openingLine[k]
 return openingLine[k]+' My vote is for '+drill(s,focus[k][0])[0]+'.'
}
function carry(s){
 const n=s.story?.team
 if(!n||!s.career||n.carried)return
 n.carried=true
 const staff={}
 for(const k of names){
   const p=n.staff[k],b=n.bids.find(v=>v.author===k)
   const parked=b&&b.stage!=='finished'
   const memory=b?'On '+get(s).title+' I '+(parked?'had to park ':'finished ')+drill(s,b.id)[0]+'.':
    n.calls.some(v=>v.k===k)?'You made time to work with me on our last assignment.':p.memory
   staff[k]={trust:p.trust,links:{...p.links},memory,returning:!!parked}
 }
 s.career.teamMemory={id:s.story.id,staff}
}
return {init,advance,feed,prepare,options,act,effects,ask,carry}
})()
