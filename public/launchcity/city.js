// Sol Bay field visits. The clock advances on booking only. Every subsequent
// decision is serializable so a call can interrupt without losing the puzzle.
const City=(()=>{
 'use strict'
 const COST=25, LIMIT=2
 const sites={
  club:{name:'Mirage',zone:'Beach district',who:'val',link:'val',tool:'test',label:'Try a ticket',icon:'music',until:630,
    mission:'Beat the rush',brief:'Work the rope with Val. Get four guests inside before the crowd arrives.',perk:'Cut Friday’s line by 4 minutes.',evidence:'venue'},
  support:{name:'Pier 8',zone:'Customer support',who:'camila',link:'camila',tool:'support',label:'Open cases',icon:'support',until:675,
    mission:'The second ticket',brief:'Four orders, one blank screen. Interview Mateo and find his payment record.',perk:'Free up one more urgent review for Friday.',evidence:'customer'},
  hq:{name:'Afterglow HQ',zone:'Downtown',who:'marcus',link:'daniel',tool:'analytics',label:'View analytics',icon:'office',until:695,
    mission:'Get the floor',brief:'Build the board’s forecast, call a witness and decide whether the pilot goes ahead.',perk:'Save 5 minutes on rollback prep. Daniel can use that time for a charge review if he finishes by 8 PM.',evidence:'goal'}
 }
 const keys=Object.keys(sites)
 const esc=v=>G.esc(v)
 const ic=(name,n=18)=>G.icon(name,n)
 const btn=(a,id,body,cls='btn',attr='')=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-id="'+esc(id)+'" '+attr+'>'+body+'</button>'
 const choose=(a,id,title,copy='',ico='chevron')=>btn('city-'+a,id,ic(ico,20)+'<span><b>'+title+'</b>'+(copy?'<small>'+copy+'</small>':'')+'</span>','cy-option')
 const listen=(k,quote)=>btn('listen',k,ic('sound',17),'cy-listen','data-words="'+esc(quote)+'" aria-label="Hear this line"')
 const actor=(k,name,quote)=>'<div class="cy-voice">'+G.face(k,50)+'<div><div class="eyebrow">'+esc(name)+'</div><p>“'+esc(quote)+'”</p></div>'+listen(k,quote)+'</div>'
 const state=s=>s.city??={visits:{},active:''}
 const visits=s=>s.city?.visits||{}
 const unfinished=s=>keys.find(k=>visits(s)[k]&&!visits(s)[k].done)
 const slots=s=>LIMIT-keys.filter(k=>visits(s)[k]).length
 const closed=(s,k)=>s.min>sites[k].until
 const mark=(s,k)=>visits(s)[k]?.done?'Recap':visits(s)[k]?'Resume':closed(s,k)?'Closed':slots(s)?'By '+G.time(sites[k].until):'Full'
 const meter=(n,total)=>'<span class="cy-meter" aria-hidden="true">'+Array.from({length:total},(_,j)=>'<i class="'+(j<n?'set':'')+'"></i>').join('')+'</span>'
 function teaser(s){
  const left=keys.filter(k=>!closed(s,k)&&!visits(s)[k]).length,n=Math.min(slots(s),left)
  const caption=unfinished(s)?'Resume visit':n?'City visits · '+n+' left':'Sol Bay map'
  return btn('nav','map',ic('pin')+caption,'fh-link cy-teaser')
 }
 function map(s){
  const k=keys.includes(s.spot)?s.spot:'club',site=sites[k],v=visits(s)[k],current=unfinished(s)
  const until='Start by '+G.time(site.until)
  const stopped=slots(s)===0?'Both visits booked':closed(s,k)?'Visit closed':current?'Finish '+sites[current].name+' first':''
  const go=v?btn('city-visit',k,v.done?'See visit recap':'Resume · Free'):stopped?
     (current?btn('city-visit',current,'Resume '+sites[current].name):'<span class="cy-closed">'+ic('lock')+stopped+'</span>'):
     btn('city-visit',k,ic('play',16)+' Start visit · '+COST+' min')
  const alerts=s.alerts?.filter(a=>!['answered','repaired','missed'].includes(a.state)&&a.due>=s.min&&a.due<s.min+COST+5)||[]
  const warning=!v&&!stopped&&alerts.length?'<div class="cy-warning">'+ic('alert')+' Reply first to avoid missing '+alerts.map(a=>esc(Chat.people[a.k].name.split(' ')[0])+'’s '+G.time(a.due)+' deadline').join(' and ')+'.</div>':''
  const cutoff=!v&&!stopped&&s.crisis&&!s.crisis.pick&&s.min<=650&&s.min+COST>650?
   '<div class="cy-warning">'+ic('clock')+' This visit runs past the 10:50 staffing cutoff. '+btn('career-desk','','Staff now','cy-link')+'</div>':''
  const due=s.company?.events?.filter(e=>!e.answer&&!e.expired&&e.until>=s.min&&e.until<s.min+COST)||[]
  const office=!v&&!stopped&&due.length?'<div class="cy-warning">'+ic('clock')+' Visit overlaps '+due.map(e=>esc(Chat.people[e.k]?.name.split(' ')[0]||e.k)+'’s '+G.time(e.until)).join(' and ')+' decision window. '+btn('office-open','','Open Office','cy-link')+'</div>':''
  const initials=Chat.people[site.link].name.split(' ')[0]
  return `<main class="mapStage cy-map cy-${k}">
   <section class="mapArt" aria-label="Sol Bay visit locations">
    <div class="mapName"><h1>Sol Bay</h1><div class="eyebrow">Monday &nbsp; / &nbsp; ${G.time(s.min)}</div></div>
    <div class="cy-slots">${meter(LIMIT-slots(s),LIMIT)} ${LIMIT-slots(s)} / 2 visits booked</div>
    ${keys.map(key=>btn('city-pick',key,'<span>'+ic(visits(s)[key]?.done?'check':sites[key].icon,21)+'</span><div><b>'+sites[key].name+'</b><small>'+mark(s,key)+'</small></div>','mapPin '+key+(k===key?' selected':''),'aria-pressed="'+(key===k)+'"')).join('')}
   </section>
   <section class="cy-listing" aria-live="polite">
    <div class="cy-copy"><div class="eyebrow">${site.name} &nbsp; / &nbsp; ${site.zone}</div><h2>${esc(v?.done?v.title:site.mission)}</h2>
    <p>${esc(v?.done?v.detail:site.brief)}</p>
    ${v?.done&&!v.good?'':'<div class="cy-perk">'+ic('bolt',15)+(v?.good?'Earned':'Potential benefit')+' · '+site.perk+'</div>'}
    ${warning}${cutoff}${office}</div>
    <div class="cy-cta">${go}<small>${v?'Already booked · No time cost':stopped||until+' · Ends at '+G.time(s.min+COST)}</small></div>
   </section>
   <div class="cy-quick"><small>Outside a visit</small>${btn('contact',site.link,G.face(site.link,28)+' Talk to '+initials,'cy-link')}${btn('tool',site.tool,ic('bag',17)+site.label,'cy-link')}</div>
  </main>`
 }
 function begin(s,k){
  if(!keys.includes(k))return false
  const c=state(s)
  if(!c.visits[k]){
   if(unfinished(s)||slots(s)<1||closed(s,k))return false
   const site=sites[k]
   const prior=keys.find(x=>c.visits[x]?.good)||''
   // Reserve the host on first entry. Resuming a visit reuses that booking.
   if(typeof Agents!=='undefined')Agents.reserve(s,[site.who],COST)
   if(!G.spend(COST,'Visit · '+site.name,site.mission+' · One of two field visits.'))return false
   c.visits[k]=createVisit(s,s.min-COST,prior,k)
  }
  s.spot=c.active=k
  G.cue?.('tap')
 }
 function finish(s,k,v,good,title,detail,clue,delta=good?1:-1){
  if(v.done)return false
  const site=sites[k]
  Object.assign(v,{done:true,good,title,detail})
  const before=G.bond(site.who).score
  s.met[site.who]=true
  if(delta)G.relate(site.who,delta,site.name+' · '+detail)
  v.trust=G.bond(site.who).score-before
  G.record(site.name+' · '+title,detail+(good?' '+site.perk:''))
  if(good&&clue){
   // If this source is already on the board, keep its original attribution.
   if(!s.ev[site.evidence])G.gain(site.evidence,clue[0],clue[1],site.name+' · '+Chat.people[site.who].name)
   else G.record(clue[0],clue[1])
  }
  G.cue?.(good?'win':'alert')
 }
 function recap(s,k,v){
  const site=sites[k]
  const next=keys.find(x=>x!==k&&!visits(s)[x]&&!closed(s,x)&&slots(s)>0)
  return `<div class="cy-result">
   <span class="cy-stamp ${v.good?'cy-win':''}">${ic(v.good?'check':'flag',23)}</span>
   <div class="eyebrow">Visit complete &nbsp; / &nbsp; ${site.name}</div>
   <h2>${esc(v.title)}</h2><p>${esc(v.detail)}</p>
   ${v.good?'<p class="cy-perk">'+ic('bolt')+site.perk+'</p>':''}
   <div class="cy-reaction">${G.face(site.who,32)}<span>${esc(Chat.people[site.who].name.split(' ')[0])} · Trust ${v.trust>0?'+'+v.trust:v.trust||'unchanged'}</span>${v.good?'<span>'+ic('note',15)+' Evidence in Notes</span>':''}</div>
   <details><summary>Review your decisions</summary>${v.history.map(x=>'<p>'+esc(x)+'</p>').join('')}</details>
   <div class="row wrap">${next?btn('city-pick',next,ic('map')+' Pick one more visit'):btn('go','plan','Sprint board')}${btn('go','log','Field notes','btn ghost')}${btn('go','hub','Back to HQ','btn ghost')}</div>
  </div>`
 }


 // Keep all three deals independent of the unseen payment diagnosis. Pin
 // the seed on arrival so a reload, phone call or case update can't reshuffle.
 function deal(v,salt){
  let n=(v.seed^salt)>>>0
  const roll=max=>{
   n=(n+0x6d2b79f5)>>>0
   let t=Math.imul(n^(n>>>15),1|n)
   t^=t+Math.imul(t^(t>>>7),61|t)
   return Math.floor(((t^(t>>>14))>>>0)/4294967296*max)
  }
  const mix=items=>{
   const pool=[...items],out=[]
   while(pool.length)out.push(pool.splice(roll(pool.length),1)[0])
   return out
  }
  return {roll,mix,shuffle:obj=>Object.fromEntries(mix(Object.entries(obj)))}
 }
 function createVisit(s,start,prior,k){
  return {start,done:false,good:false,prior,seed:s.company?.seed||37173,history:[],
   ...(k==='club'?{scan:0,host:0,verified:0}:k==='support'?{questions:[]}:{})}
 }
 function currentVisit(s,k){
  const v=visits(s)[k]
  // Carry over a booking from the original four-guest prototype.
  if(v&&!v.done&&!v.seed){
   const upgraded=createVisit(s,v.start,v.prior||'',k)
   upgraded.legacy=true
   return s.city.visits[k]=upgraded
  }
  return v
 }

 // MIRAGE. Val's desk keeps working while you process the next guest.
 const guests=[
  ['Ari','Receipt','No signal. Can you find my order from this screenshot?'],
  ['June','Transfer','My friend just sent it. Her name’s still on the ticket.'],
  ['Rafa','Late add','The promoter put me on after Val printed the list.'],
  ['Kim','ID check','I booked under my stage name. My ID has my legal name.'],
  ['Isa','Upgrade','I switched to VIP. My wallet still shows general admission.'],
  ['Sid','No phone','Dead battery. I have a confirmation number on a napkin.']
 ]
 function route(v,g,mode){
  const scan=v.scan+(mode==='side'?5:g.gate)
  const host=mode==='side'?Math.max(v.host,scan)+g.desk:v.host
  return {scan,host,verified:v.verified+1}
 }
 const elapsed=v=>Math.max(v.host,v.scan)
 function rehearsal(v){
  const {roll,mix}=deal(v,22150)
  const list=mix(guests).slice(0,4).map(([name,tag,copy])=>({
   name,tag,copy,gate:20+5*roll(9),desk:15+5*roll(9)
  }))
  // Evaluate all sixteen valid schedules before applying any ally perks.
  // The normal deadline is always achievable without another visit.
  let paths=[{scan:0,host:0,verified:0,steps:[]}]
  for(const g of list)paths=paths.flatMap(p=>['side','lookup'].map(a=>({...route(p,g,a),steps:[...p.steps,a]})))
  const best=paths.sort((a,b)=>elapsed(a)-elapsed(b))[0]
  const limit=elapsed(best)+5
  for(const g of list){
   if(v.prior==='support')g.desk-=5
   if(v.prior==='hq')g.gate-=5
  }
  const night=roll(3)===0
  return {list,limit,best,night}
 }
 function track(name,n,limit){
  return `<div class="cy-track"><small>${name}</small><span><b style="width:${Math.min(100,100*n/limit)}%"></b></span><strong class="${n>limit?'cy-late':''}">${n}s</strong></div>`
 }
 const exceptions=[
  ['Two screenshots, one order. The second guest says they bought a pair.','Check the number of unused admissions on the paid order.','Count how many confirmation emails reached the buyer.','The order covers two admissions. Both guests make the show.'],
  ['A guest has a paid ticket under a different name. They say the buyer transferred it.','Match their ID to the latest accepted transfer.','Match the original buyer’s name to the receipt.','The transfer went through. You voided the old code and admitted the new owner.'],
  ['The scanner flashed red after a connection drop. Did this pass already get used?','Look up the admission event recorded by the door reader.','Find the most recent paid transaction in the ledger.','The ticket had already been scanned at the side entrance. You caught a copied pass.']
 ]
 function encore(v){
  const {roll,mix}=deal(v,542)
  const [ask,proof,noise,result]=exceptions[roll(exceptions.length)]
  return {ask,result,choices:mix([proof,noise]),proof}
 }
 function rope(s,v){
  const {list,limit}=rehearsal(v)
  if(v.extra){
   const e=encore(v)
   return `<div class="eyebrow">Rare encounter &nbsp; / &nbsp; Last shuttle</div><h2>One wristband left</h2>
    ${actor('val','Val · Mirage',e.ask+' I can pull one record.')}
    <p class="cy-note">Choose the check that settles it. A wrong call costs the visit and your four-minute Friday advantage. You can leave now and keep it.</p>
    <div class="cy-stack">${e.choices.map((text,n)=>choose('last',String(n),text,'','search')).join('')}</div>
    ${btn('city-last','pass','Leave it to Val · Keep the win','btn ghost')}`
  }
  const i=v.history.length,g=list[i],desk=route(v,g,'side'),gate=route(v,g,'lookup')
  return `<div class="cy-progress"><div class="eyebrow">Door rehearsal &nbsp; / &nbsp; ${i+1} of 4</div><strong>${v.verified} verified</strong></div>
  <h2>Beat the ${limit}s rush</h2>
  <p class="cy-note">Clear both lanes by ${limit}s. You work the gate in order. Sending a guest to Val takes 5s at your gate, then her desk runs in parallel.</p>
  <div class="cy-queue">${list.map((x,j)=>'<div class="'+(j===i?'now':j<i?'past':'')+'">'+(j<i?ic('check',17):'<b>'+x.name+'</b>')+'<small>'+x.tag+'</small><span>Gate '+x.gate+'s</span><span>Val '+x.desk+'s</span></div>').join('')}</div>
  <div class="cy-lanes">${track('Gate',v.scan,limit)}${track('Val’s desk',v.host,limit)}</div>
  <p class="cy-quote"><b>${g.name}</b> “${g.copy}”</p>
  <div class="cy-grid">
   ${choose('rope',i+'-lookup','Check at gate','Gate free at '+gate.scan+'s','ticket')}
   ${choose('rope',i+'-side','Send to Val','Gate free at '+desk.scan+'s · Val at '+desk.host+'s','users')}
  </div>
  <small class="cy-saved">Take your time. The rehearsal advances on your decisions.</small>`
 }
 function handleDoor(s,v,a,id){
  const i=v.history.length,{list,limit,best,night}=rehearsal(v)
  let detail='',good=false
  if(v.extra){
   if(a!=='city-last'||!['0','1','pass'].includes(id))return false
   const e=encore(v),pick=e.choices[+id]
   good=id==='pass'||pick===e.proof
   if(id==='pass')detail='Val took the last guest. Your second lane will open Friday.'
   else if(good){
    s.city.secret=v.secret='The fifth wristband'
    detail=e.result
   }else detail='The shuttle arrived while Val was still checking. You needed one more record. '+e.proof
   v.history.push(pick||'Handed off to Val.')
  }else{
   if(a!=='city-rope'||!list[i]||![i+'-lookup',i+'-side'].includes(id))return false
   const mode=id.split('-')[1]
   Object.assign(v,route(v,list[i],mode))
   v.history.push(list[i].name+' · '+(mode==='side'?'Val finished at '+v.host:'Gate finished at '+v.scan)+'s')
   if(i<3){G.cue?.('tap');return}
   good=elapsed(v)<=limit
   if(good&&night){v.extra=true;G.cue?.('message');return}
   detail=good?'Val will run the second lane while the host keeps scanning.':
    'Try this split next time. '+best.steps.map((m,n)=>list[n].name+' → '+(m==='side'?'Val':'gate')).join(', ')+'.'
  }
  const time=elapsed(v)
  return finish(s,'club',v,good,good?v.secret||'The line moves':'The rush caught up','Four checked in '+time+'s against a '+limit+'s target. '+detail,
   ['A second lane at Mirage','Val and the host checked four guests in '+time+' seconds. She’ll trial a backup list for guests who need help.'])
 }

 // PIER 8. Four attempts, two useful identifiers and two shared fields.
 // The buyer's testimony is independent of whether the money settled.
 const prompts={
  when:['Time','What time does your last screenshot show?','I took it at '],
  bank:['Card','Which card did you use?','The number ends in '],
  zone:['Section','Which section did you pick?','I chose '],
  phone:['Device','Which phone was the second order on?','I used my old ']
 }
 function caseFile(s,v){
  const {roll,mix,shuffle}=deal(v,8410)
  const fields=Object.keys(prompts),required=mix(fields).slice(0,2)
  const values={
   when:['7:'+(10+roll(15)),'7:'+(30+roll(15))],
   bank:[String(1000+roll(4000)),String(5000+roll(5000))],
   zone:mix(['Floor','Deck','Booth','East']),phone:['Pixel','iPhone']
  }
  const rows=mix([0,1,2,3]).map(n=>Object.fromEntries(fields.map(key=>[key,values[key][required.includes(key)?(n>>required.indexOf(key))&1:0]])))
  const matched=roll(4)
  const questions=shuffle(Object.fromEntries(fields.map(key=>[key,[prompts[key][1],prompts[key][2]+rows[matched][key]+'.']])))
  const locked=roll(3)===0
  const result=s.variant?'Settled · One active ticket':'Failed · No charge or pending authorization'
  const order=shuffle({resend:'Resend the active ticket and block a retry.',retry:'Help Mateo pay once on a newer phone.',hold:'Freeze the retry and send the identity check to Camila.'})
  return {fields,required,rows,questions,matched,locked,result,order}
 }
 const rowLabel=r=>Object.values(r).join(' · ')
 const confirmed=(f,v)=>f.required.every(q=>v.questions.includes(q))
 const count=v=>v.prior?3:2
 function receipts(f,open){
  return `<div class="cy-slips"><div class="cy-slip">${f.fields.map(k=>'<small>'+prompts[k][0]+'</small>').join('')}</div>
   ${f.rows.map((r,i)=>{
    const cells=Object.values(r).map(x=>'<span>'+x+'</span>').join('')
    return open?btn('city-record',String(i),cells,'cy-slip'):('<div class="cy-slip">'+cells+'</div>')
   }).join('')}</div>`
 }
 const escalate=()=>btn('city-escalate','','Escalate safely · Give up the review slot','btn ghost')
 function pier(s,v){
  const f=caseFile(s,v),max=count(v),left=v.skip?0:max-v.questions.length,ready=confirmed(f,v)
  const transcript=v.questions.map(q=>'<span>'+f.questions[q][1]+'</span>').join(' ')
  let body
  if(left){
   body=`<p class="cy-note">${left} question${left===1?'':'s'} left. Find two details that separate his purchase from the others. A shared detail won’t help.</p>
    ${receipts(f,false)}
    <div class="cy-grid">${Object.entries(f.questions).filter(([key])=>!v.questions.includes(key)).map(([k,x])=>choose('ask',k,x[0],'','chat')).join('')}</div>`
   if(v.questions.length===2)body+=btn('city-ready','','Compare records now','btn ghost')
  }else if(!v.record){
   body=ready?'<p class="cy-note">Tap the matching attempt. You get one lookup.</p>'+receipts(f,true):
    '<p class="cy-warning">At least two attempts still match. You can’t safely advise Mateo.</p>'+receipts(f,false)+escalate()
  }else if(+v.record!==f.matched){
   body='<div class="cy-receipt"><small>'+rowLabel(f.rows[+v.record])+'</small><b>Details conflict · Payment status hidden</b></div>'+escalate()
  }else{
   body=`<div class="cy-receipt"><small>${rowLabel(f.rows[+v.record])}</small><b>${f.result}</b>
    <span class="${f.locked?'cy-warning':'cy-perk'}">${f.locked?'New caller ID · Identity check required before any action':'Caller verified'}</span></div>
    <div class="cy-stack">${Object.entries(f.order).map(([key,t])=>choose('answer',key,t)).join('')}</div>`
  }
  return `<div class="cy-progress"><span class="eyebrow">${left?'Interview':!v.record?'Compare attempts':'Give the next step'}</span>${meter(v.questions.length,max)}</div>
   <h2>Find the second ticket</h2>
   ${actor('buyer','Mateo · Weekend callback','My sister got in. My screen went blank. Can I buy another ticket?')}
   ${transcript?'<div class="cy-quotes">'+transcript+'</div>':''}${body}`
 }
 function handlePier(s,v,a,id){
  const f=caseFile(s,v),left=v.skip?0:count(v)-v.questions.length
  if(a==='city-ready'&&v.questions.length===2&&left){
   v.skip=true
   return
  }
  if(a==='city-ask'&&left>0&&Object.hasOwn(f.questions,id)&&!v.questions.includes(id)){
   v.questions.push(id)
   v.history.push(f.questions[id].join(' · '))
   G.cue?.('message')
   return
  }
  if(left)return false
  const knows=confirmed(f,v)
  if(a==='city-record'&&knows&&!v.record&&['0','1','2','3'].includes(id)){
   v.record=id
   v.history.push('Opened '+rowLabel(f.rows[+id]))
   return
  }
  if(!knows||(v.record&&+v.record!==f.matched)){
   if(a!=='city-escalate')return false
   v.history.push('Escalated before giving payment advice.')
   return finish(s,'support',v,false,'Escalated safely','Camila used the spare review to verify the right account. The two details that distinguished each attempt were '+f.required.map(k=>prompts[k][0].toLowerCase()).join(' and ')+'.',null,0)
  }
  if(a!=='city-answer'||!v.record||!Object.hasOwn(f.order,id))return false
  const good=id===(f.locked?'hold':s.variant?'resend':'retry')
  v.history.push(f.result+' · '+f.order[id])
  const fact=s.variant?'Mateo had an active ticket despite the blank screen.':'Mateo’s payment failed before authorization. His sister’s ticket was a different order.'
  const why=f.locked?good?'You stopped the retry and flagged the new caller ID. Camila verified Mateo before taking action.':'A new caller must pass an identity check before you resend a ticket or take a payment.':
   good?fact+' Camila saved your handoff for the next urgent case.':
   id==='hold'?'The caller was already verified. Camila used your spare review to check again.':
   s.variant?'A second purchase could charge Mateo twice. Camila stopped the retry.':
   'There was no ticket to resend. Camila confirmed no charge and arranged an assisted payment.'
  return finish(s,'support',v,good,good?f.locked?'Account protected':'Mateo is through':'Camila steps in',why,
    ['The second ticket',fact+' A blank screen on an older phone left him unsure whether to pay again.'],good?1:id==='hold'?0:-1)
 }

 // HQ. Financial modeling and a separate evidence challenge. The useful
 // witness may endorse or contradict Sales; calling on them alone won't win.
 const money=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2})
 const fmt=n=>n.toLocaleString('en-US')
 function hearing(v){
  const {roll,mix,shuffle}=deal(v,5071)
  const spend=500*(6+roll(16)),orders=500*(1+roll(8))
  const questions=[
   ['What’s our gap?','How many additional kept orders would close the quarterly fee gap?','gap','fee','additional'],
   ['Price the whole quarter','How many kept orders in total would hit this quarter’s fee target?','all','fee','total'],
   ['Cover a pilot','Suppose a pilot costs '+money(spend)+'. How many new orders cover the pilot after processing costs?','pilot','margin','break-even'],
   ['Count the shortfall','Assume we repeat last quarter and sell '+fmt(orders)+' more tickets. How many further kept orders close the fee gap?','net','fee','further']
  ]
  const [title,ask,amount,rate,unit]=questions[roll(questions.length)]
  const amounts=shuffle({gap:36000,all:156000,...(amount==='pilot'?{pilot:spend}:amount==='net'?{net:36000-orders*4}:{last:120000})})
  const rates=shuffle({price:44,margin:2.5,fee:4})
  const floor=v.prior==='support'?'camila':'val'
  const reversal=roll(2)?4:7,signed=roll(2)?220:160,capacity=floor==='camila'?roll(2)?4:3:roll(2)?4:2
  const questions2={
   daniel:['Did our last staged reversal finish within five minutes?', 'Engineering', 'reversals', 'Last rehearsal took '+reversal+' minutes.'],
   vanessa:['Do we have a signed commitment for 200 paid orders?', 'Sales', 'contracts', 'We have 300 expressions of interest. Signed orders total '+signed+'.'],
   [floor]:floor==='camila'?['Can Support review ten orders before doors open?', 'Support', 'callback capacity', 'We have three people for the early shift. Each can check '+capacity+' orders.']:
    ['Can the venue clear 60 guests in ten minutes?', 'Venue', 'door capacity', 'Two staffed lanes. Each can handle '+capacity+' guests a minute.']
  }
  const target=mix(Object.keys(questions2))[0]
  const w=shuffle(questions2)
  const [check,,,quote]=w[target]
  const met=target==='daniel'?reversal<=5:target==='vanessa'?signed>=200:target==='camila'?capacity*3>=10:capacity*20>=60
  const motion=shuffle({
   pass:'Mark the condition met. Keep the drill and allow a limited pilot.',
   stop:'Mark the condition missed. Keep the drill and postpone the pilot.',
   trade:'Give Sales the room for a demo. Drop Daniel’s drill.'
  })
  return {title,ask,amount,rate,unit,amounts,rates,check,quote,w,target,motion,met}
 }
 const total=(q,a,r)=>Math.ceil(q.amounts[a]/q.rates[r])
 function slider(a,opts,selected){
  return '<div class="cy-strip">'+Object.entries(opts).map(([id,n])=>btn('city-'+a,id,money(n),'cy-number','aria-pressed="'+(selected===id)+'"')).join('')+'</div>'
 }
 function board(s,v){
  const ready=v.amount&&v.rate,q=hearing(v)
  const result=ready?fmt(total(q,v.amount,v.rate)):'—'
  if(!v.shown)return `<div class="eyebrow">Board meeting &nbsp; / &nbsp; 1 of 2</div>
   <h2>${q.title}</h2>
   ${actor('marcus','Marcus Cole · CEO',q.ask)}
   <div class="cy-note">Platform fees last quarter $120,000 · Target $156,000. A $44 ticket pays $40 to the venue. Processing costs us $1.50.</div>
   <div class="cy-projector">
    <small>Dollars to cover</small>${slider('amount',q.amounts,v.amount)}
    <small>Divide by dollars per kept ticket</small>${slider('rate',q.rates,v.rate)}
    <div class="cy-total"><b>${result}</b> ${q.unit} orders</div>
   </div>
   ${btn('city-show','','Lock in this figure '+ic('chevron'),'btn',ready?'':'disabled')}`
  const seats=Object.keys(q.w).filter(k=>k!==v.witness)
  const call=!v.witness||v.prior&&!v.second
  const name=k=>esc(Chat.people[k].name.split(' ')[0])
  return `<div class="cy-progress"><span class="eyebrow">Vote &nbsp; / &nbsp; 2 of 2</span><strong>${result} ${q.unit} orders</strong></div>
   <h2>One condition</h2>
   ${actor('marcus','Marcus Cole · CEO',q.check+' I need the owner on record. Decide if we pilot and who gets the room.')}
   ${[v.witness,v.second].filter(Boolean).map(k=>actor(k,Chat.people[k].name,q.w[k][3])).join('')}
   ${call?'<p class="cy-note">'+(v.witness?'You can call one more person.':'Who can confirm the number? You have '+(v.prior?'two speakers.':'one speaker.'))+'</p><div class="cy-records">'+seats.map(k=>btn(v.witness?'city-second':'city-witness',k,G.face(k,38)+'<b>'+name(k)+'</b><small>'+q.w[k][2]+'</small>','cy-seat')).join('')+'</div>':''}
   ${v.witness?'<div class="cy-stack">'+Object.entries(q.motion).map(([id,msg])=>choose('motion',id,msg)).join('')+'</div>':'<p class="cy-note">Sales wants a demo. Daniel needs the same room to practice rolling back the release.</p>'}`
 }
 function handleBoard(s,v,a,id){
  const q=hearing(v)
  if(!v.shown){
   if(a==='city-amount'&&Object.hasOwn(q.amounts,id)){v.amount=id;return}
   if(a==='city-rate'&&Object.hasOwn(q.rates,id)){v.rate=id;return}
   if(a!=='city-show'||!v.amount||!v.rate)return false
   v.shown=true
   v.history.push('Projected '+fmt(total(q,v.amount,v.rate))+' '+q.unit+' orders from '+money(q.amounts[v.amount])+' divided by '+money(q.rates[v.rate])+'.')
   G.cue?.('message')
   return
  }
  if((a==='city-witness'&&!v.witness||a==='city-second'&&v.prior&&v.witness&&id!==v.witness&&!v.second)&&Object.hasOwn(q.w,id)){
   v[v.witness?'second':'witness']=id
   v.history.push(Chat.people[id].name+' · '+q.w[id][3])
   return
  }
  if(!v.witness||a!=='city-motion'||!Object.hasOwn(q.motion,id))return false
  v.history.push(q.motion[id])
  const speakers=[v.witness,v.second].filter(Boolean)
  const accurate=v.amount===q.amount&&v.rate===q.rate,heard=speakers.includes(q.target)
  const good=accurate&&heard&&id===(q.met?'pass':'stop')
  const slide=money(q.amounts[q.amount])+' ÷ '+money(q.rates[q.rate])+' = '+fmt(total(q,q.amount,q.rate))+' '+q.unit+' orders.'
  const issue=id==='trade'?'Sales took the room. Daniel lost his rollback rehearsal.':
   !heard?'You needed '+Chat.people[q.target].name+' to confirm the figure.':
   (q.met?'The condition was met. ':'The condition wasn’t met. ')+q.quote
  const explanation=(!accurate?'Marcus sent the slide back. '+slide+' ':'')+(good?'Marcus accepted your figure. '+issue:issue)
  if(accurate&&id==='trade')G.relate('vanessa',1,'Sales got the customer rehearsal at the expense of a rollback check.')
  if(accurate)G.relate('daniel',good?1:-1,good?'You protected the technical rehearsal.':'The board dropped the rollback check.')
  return finish(s,'hq',v,good,good?'Five minutes protected':!accurate?'A slide to redo':id==='trade'?'Sales gets the room':'Vote blocked',explanation,
   ['The quarterly target','Marcus wants 30% growth in quarterly platform fees from $120,000 to $156,000. At $4 per kept ticket, that takes 9,000 extra orders.'],good?1:accurate&&id==='trade'?0:-1)
 }

 function advantage(k,v){
  if(!v.prior||v.done)return ''
  const text=k==='club'?v.prior==='hq'?'Daniel’s checklist saves 5s per gate lookup.':'Camila’s shortcuts save Val 5s per guest.':
    k==='support'?'Your first visit earned a third question.':'Your first visit earned a second speaker.'
  return '<div class="cy-bonus">'+ic('star',16)+' '+sites[v.prior].name+' · '+text+'</div>'
 }
 function view(s){
  const k=s.city?.active,v=currentVisit(s,k)
  if(!keys.includes(k)||!v)return map(s)
  const site=sites[k],name=Chat.people[site.who].name
  const content=v.done?recap(s,k,v):k==='club'?rope(s,v):k==='support'?pier(s,v):board(s,v)
  return `<main class="cy-scene cy-${k}">
   <section class="cy-art">
    ${btn('city-map','',ic('back')+' Sol Bay','cy-return')}
    <div class="cy-location">
     <div class="eyebrow">${site.zone} / ${G.time(v.start)}</div>
     <h1>${site.name}</h1>
     <div class="row">${G.face(site.who,36)}<strong>${esc(name)}</strong></div>
    </div>
   </section>
   <section class="cy-game">
    ${v.legacy&&!v.done?'<div class="cy-bonus">Updated challenge · Original booking kept.</div>':''}${advantage(k,v)}<div class="cy-live" aria-live="polite">${content}</div>
    ${v.done?'':'<div class="cy-saved">'+ic('check',15)+' Visit time paid · Return through City to resume</div>'}
   </section>
  </main>`
 }
 function act(a,id,s){
  if(s.phase!=='play'||s.page!=='map')return false
  const c=state(s)
  if(a==='city-map'){c.active='';return}
  if(a==='city-pick'&&keys.includes(id)){s.spot=id;c.active='';G.cue?.('tap');return}
  if(a==='city-visit'&&!c.active)return begin(s,id)
  const k=c.active,v=currentVisit(s,k)
  if(!v||v.done)return false
  if(k==='club')return handleDoor(s,v,a,id)
  if(k==='support')return handlePier(s,v,a,id)
  if(k==='hq')return handleBoard(s,v,a,id)
  return false
 }
 return {view,act,teaser}
})()


