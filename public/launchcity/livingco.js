// Afterglow, persistent operating simulation. Product approvals stay with the
// player. Colleagues choose their own work from public constraints. The private
// People office never supplies conversation, selection criteria or model input.
const LivingCo=(()=>{
 'use strict'
 const identity={
  camila:['Get the next customer a usable answer.','trust','I called back everyone who gave up halfway through.','What will a caller do after hearing our first answer?'],
  val:['Protect the people working at the venue.','quality','I walked the route with the shift lead.','Who is on site when the desk needs an exception?'],
  jules:['Keep access open to people outside the usual test group.','trust','I brought in paid testers who use the alternate entrance.','Who disappears from the average if this works only for regulars?'],
  alex:['Keep organizers coming back and earn the next growth mandate.','growth','I compared return visits with first-time traffic.','How many came back without another incentive?'],
  vanessa:['Keep the account without giving away another team’s time.','growth','I put a narrow proposal in front of two promoters.','What have we actually promised the client in writing?'],
  daniel:['Keep a tested route back to a working release.','quality','I restored a clean copy in staging.','What would force us to roll back and who can do it?'],
  marcus:['Protect the operating reserve and fund work with a return.','cash','I checked the margin after staffing and refunds.','Which expense keeps running after the launch headlines fade?'],
  javi:['Reproduce the fault and make the fix withstand a repeat.','quality','I made the old build fail twice on the same input.','Can you show me one trace where that explanation fails?'],
  cesarino:['Make dependencies and ownership visible before the cutoff.','quality','I traced the handoff to a step with no owner.','Who must finish first, and who actually knows that?'],
  christina:['Make the real cost of a new promise visible to the team.','morale','I traded the status meeting for a working session.','Which bit of “everything is urgent” did we agree to drop?'],
  joel:['Own the executive narrative and win the board’s attention.','growth','I took the demo to a skeptical buyer.','If I pitched the opposite plan, what proof would stop me?'],
  sofia:['Hold the line on measurable outcomes and develop the PM.','trust','I tested the plan with a customer who left last year.','Which assumption would change your decision if it proved false?']
 }
 const keys=Object.keys(identity)
 const known=k=>Object.hasOwn(identity,k)
 const name=k=>known(k)?Company.cast[k][0].split(' ')[0]:'Operations'
 const bounded=(v,a=0,b=100)=>Math.max(a,Math.min(b,v))
 const num=v=>Number.isFinite(v)?Math.round(v):0
 const axes=['growth','quality','morale','trust','cash']
 const tone=s=>k=>s.roster?.[k]||'auto'
 const gameID=s=>String(s.campaign.id??[s.campaign.week,s.campaign.seed].join('/'))
 const off=(s,k)=>s.roster?.[k]==='quiet'
 const available=(s,k)=>known(k)&&!off(s,k)&&s.world?.staff?.[k]?.status!=='At rival'
 const point=(s,tag)=>{
  let h=Number(s.campaign.seed)>>>0
  for(const c of [s.campaign.week,tag].join('/'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0
  h=Math.imul(h^(h>>>16),0x7feb352d)>>>0
  return (h^(h>>>15))>>>0
 }
 function choose(s,pool,key,utility,noise=10){
  let best=null,top=-Infinity
  for(const k of pool){
   const value=utility(k)+(point(s,key+'/'+k)%1000)*noise/1000
   if(value>top){top=value;best=k}
  }
  return best
 }
 const library=[
  ['Guest pass recovery','camila','trust','Support can reissue a lost guest pass on the first call.'],
  ['Offline door scanner','javi','quality','A broken connection no longer stalls the whole queue.'],
  ['Touring promoter trial','vanessa','growth','A second city can book a test run with the same organizer.'],
  ['Quiet entrance trial','jules','trust','Guests can request a quieter arrival without announcing it at the door.'],
  ['Paid backup rota','christina','morale','The last shift has a paid backup instead of another double shift.'],
  ['Deposit reconciliation','cesarino','cash','Finance can clear unmatched venue deposits.'],
  ['Staged restore drills','daniel','quality','The desk can restore a verified list before the doors open.'],
  ['Festival return pass','alex','growth','Repeat fans can see eligible dates without a second signup.'],
  ['Operator apprenticeship','sofia','morale','Two operators can now run the late shift independently.'],
  ['Touring cost review','joel','cash','The trial quote includes travel and the second shift.']
 ]
 function init(s){
  if(s.world?.engine===1)return s.world
  const c=s.career||{},staff={},office=c.office||{}
  for(const k of keys){
   const prior=c.teamMemory?.staff?.[k]||{},peer=office.people?.[k]||{}
   const links={}
   for(const j of keys)if(k!==j){
    links[j]=bounded(num(prior.links?.[j]??peer.relationships?.[j])*8,-50,50)
   }
   const bond=num(prior.trust)*10+num(k==='alex'?office.bond:office.peerRapport?.[k])*5+num(s.relations?.[k]?.score)*3
   staff[k]={role:Company.cast[k][1],goal:identity[k][0],bond:bounded(bond,-50,50),links,status:off(s,k)?'Off duty':'On duty',
    load:20,memory:String(prior.memory||office.last?.[k]||'').slice(0,220),personal:[],last:'',worked:0}
  }
  const rep=Number.isFinite(c.rep)?c.rep:50
  return s.world={
   engine:1,revision:0,cash:20000+(Number.isFinite(c.reserve)?c.reserve:6200),trust:bounded(num(40+rep*.3)),quality:56,
   morale:bounded(50+num((rep-40)/3)),growth:49,staff,
   competitor:{name:'Nightline',share:31,bank:2800,release:0,last:'Nightline is scouting partner venues in Sol Bay.',lastMove:''},
   projects:[],completed:[],feed:[],interventions:[],cycle:0,week:0,step:0,
   rival:{joel:num(c.joel??52),alex:num(c.rival??52)},outside:[],marketLog:[],nextProject:0,
   ledger:[],products:[],turns:0
  }
 }
 function record(w,k,text,to='',via=''){
  const entry={week:w.week,step:w.step,k,text}
  if(to)entry.to=to
  if(via)entry.via=via
  w.feed.push(entry)
  if(w.feed.length>88)w.feed.shift()
  if(known(k))w.staff[k].last=text
 }
 function memory(w,k,delta,text){
  if(!known(k))return
  const p=w.staff[k]
  p.bond=bounded(p.bond+delta,-100,100)
  if(text){
   p.memory=text
   p.personal.push({week:w.week,step:w.step,text,delta})
   if(p.personal.length>5)p.personal.shift()
  }
 }
 function relate(w,a,b,delta){
  if(!known(a)||!known(b)||a===b)return
  for(const [k,j] of [[a,b],[b,a]])w.staff[k].links[j]=bounded(w.staff[k].links[j]+delta,-100,100)
 }
 function change(w,fx,label){
  const net={}
  for(const key of axes){
   const val=num(fx?.[key])
   if(!val)continue
   const old=w[key]
   w[key]=key==='cash'?old+val:bounded(old+val)
   if(old!==w[key])net[key]=w[key]-old
  }
  if(Object.keys(net).length){
   w.ledger.push({week:w.week,step:w.step,label,net})
   if(w.ledger.length>100)w.ledger.shift()
  }
 }
 function invalidate(w){
  w.revision++
  delete w.plan
 }
 function apply(s,effects={},label){
  const w=init(s)
  change(w,effects,label||'Portfolio adjustment')
  const item=w.title||'our plan'
  if(available(s,effects.ally))memory(w,effects.ally,9,'You made room for my work on '+item+'.')
  if(available(s,effects.oppose)&&effects.oppose!==effects.ally)memory(w,effects.oppose,-8,'You went against my recommendation on '+item+'. I still want a follow-up.')
  invalidate(w)
 }
 function assign(s,slot){
  const w=s.world
  const project=library.map((spec,i)=>({...{spec,i},age:w.completed.filter(x=>x.name===spec[0]).at(-1)?.week??0}))
    .filter(x=>!w.projects.some(p=>p.name===x.spec[0])).sort((a,b)=>a.age-b.age||(point(s,slot+':'+a.i)%99)-(point(s,slot+':'+b.i)%99))[0]
  const [name,owner,axis,benefit]=project.spec
  w.projects[slot]={name,owner,axis,benefit,progress:0,due:w.week+2,serial:w.nextProject++,blocked:false}
 }
 function priority(s,p){
  const w=s.world
  return 10*(w.week-p.due)+(p.blocked?16:0)+(p.axis==='cash'?w.cash<12000?22:4:(65-w[p.axis])*.55)
 }
 const onDuty=s=>keys.filter(k=>available(s,k))
 function contact(s,first){
  const list=onDuty(s)
  return first.find(k=>list.includes(k))||list[0]||''
 }
 function backfill(s){
  const w=s.world
  for(const p of w.projects){
   if(p.progress===100||available(s,p.owner))continue
   const k=choose(s,onDuty(s),'backup/'+p.serial,key=>(identity[key][1]===p.axis?14:0)-w.staff[key].load*.35-(w.projects.some(v=>v.owner===key)?15:0))
   if(k){
    record(w,k,'I picked up '+p.name+' from '+name(p.owner)+'. The deadline still stands.')
    p.owner=k
    w.staff[k].load=bounded(w.staff[k].load+12)
   }
  }
 }
 function start(s){
  const w=init(s),c=s.campaign
  if(w.id===gameID(s)||c.week<w.week)return w
  w.id=gameID(s);w.week=c.week;w.step=0;w.cycle++
  w.title=typeof Campaign!=='undefined'&&Campaign.case?.(s)?.title||'the assignment'
  w.opening={cash:w.cash,share:w.competitor.share}
  w.claim=null;w.offer=null;w.watch=false;w.covered=false
  invalidate(w)
  for(const k of keys){
   const p=w.staff[k]
   p.worked=0;p.last=''
   if(k==='marcus'&&c.level===8)p.role='Outgoing CEO'
   if(p.status==='At rival')continue
   p.status=off(s,k)?'Off duty':'On duty'
   p.load=bounded(Math.floor(p.load*.29)+12+point(s,'work/'+k)%23)
   if(p.bond!==0&&p.personal.length&&p.personal.at(-1).week<w.week-2)p.bond-=Math.sign(p.bond)
   p.goal=p.load>=45?'Free capacity before accepting another deadline.':identity[k][0]
  }
  for(let i=0;i<3;i++)if(!w.projects[i]||w.projects[i].progress>=100)assign(s,i)
  backfill(s)
  const follow=w.products.at(-1)
  if(follow&&follow.week<w.week){
   const lead=available(s,follow.owner)?follow.owner:contact(s,['sofia','cesarino'])
   if(lead){
    const won=follow.outcome==='accepted'
    const owner=w.staff[lead]
    const status=follow.owner==='player'?'You took the follow-up. When can we see the next check?':won?'I’ve scheduled a second check on the result.':'I’m reserving time to repair the handoff.'
    owner.load=bounded(owner.load+(won?4:12))
    record(w,lead,follow.name+' from week '+follow.week+' is still on my list. '+status)
   }
  }
  const most=[...w.projects].sort((a,b)=>priority(s,b)-priority(s,a))[0]
  const who=contact(s,[most.owner,'cesarino','christina','sofia'])
  if(who)record(w,who,most.name+' is at '+most.progress+'%. We owe the next handoff by week '+most.due+'. I’ll work on it while you own '+w.title+'.')
  // Interest and service costs prevent a flawless first launch from paying
  // for the entire company forever. Recoveries can repair public standing.
  if(w.cycle>1)change(w,{cash:-190,morale:w.morale>60?-2:1,growth:w.growth>70?-3:0,trust:w.trust>70?-1:0,quality:w.quality>70?-1:0},'Operating costs and upkeep')
  const prospects=['joel','alex'].filter(k=>available(s,k))
  const claimant=choose(s,prospects,'speaker',k=>w.rival[k]/6-w.staff[k].bond/4+(tone(s)(k)==='driven'?5:0),16)
  if(claimant){
   const p=w.staff[claimant],shares=p.bond>=26||tone(s)(claimant)==='kind'&&p.bond>=0
   p.goal=shares?'Co-present the customer result with you.':'Win the lead slide and earn board backing.'
   if(shares){
    record(w,claimant,'I remember how you handled the last review. I’ve put both names on the board memo. You lead the decision.')
    change(w,{morale:1},'Shared ownership')
   }else{
    w.claim={k:claimant,week:w.week}
    record(w,claimant,claimant==='joel'?'I took the opening slide. Everybody loves a clean story, and I already have one. Bring two sources if you want the floor.':'Growth booked the opening. If you have two independent sources before the second decision, I’ll listen.')
   }
  }
  w.competitor.bank=bounded(w.competitor.bank+(w.cycle>1?550:0),0,4000)
  return w
 }
 // Competition acts off the same operating constraints each quarter. Fragile
 // support invites poaching or a service campaign. Rapid growth invites a price war.
 const moves={
  hire:'Recruit a specialist',cut:'Cut subscription fees',ship:'Launch a self-service tool',pitch:'Bid for weekend venues',pause:'Conserve cash'
 }
 const talent=['javi','cesarino','christina','joel','vanessa','alex','jules','camila','daniel']
 function recruitable(s){
  const w=s.world
  return talent.filter(k=>available(s,k)&&w.staff[k].status==='On duty'&&w.week>(w.staff[k].immuneUntil||0)&&w.outside.length<3)
 }
 function market(s){
  const w=s.world,m=w.competitor
  const possible=['cut','ship','pitch','pause']
  const names=recruitable(s)
  if(names.length&&w.cycle>1)possible.push('hire')
  const risk=names.reduce((n,k)=>Math.max(n,w.staff[k].load-w.staff[k].bond),0)
  const score={
   hire:17+(risk-50)*.4+(55-w.morale)*.7,cut:w.growth*.3,ship:15+(65-w.quality)*.5,pitch:15+(65-w.trust)*.5,pause:m.bank<600?30:0
  }
  const prices={cut:530,ship:680,hire:580,pitch:420,pause:0}
  const id=choose(s,possible.filter(k=>m.bank>=prices[k]),'market',k=>score[k]-(k===m.lastMove?18:0),22)
  m.lastMove=id;m.bank-=prices[id]
  let amount=0
  if(id==='hire'){
   const k=choose(s,names,'target',k=>w.staff[k].load-w.staff[k].bond+(w.projects.some(p=>p.owner===k)?12:0),28)
   w.offer={k,week:w.week};w.staff[k].status='Considering offer'
   w.staff[k].goal='Compare the outside offer with a paid path to lead here.'
   m.last='Nightline made '+name(k)+' an offer. Their answer is due after the third decision.'
   record(w,k,'Nightline wants me on their next launch. I need time to think about whether I have room to grow here.')
  }else if(id==='pause'){
   m.bank+=720;amount=-1;m.last='Nightline paused its expansion for a quarter. Two venues are taking calls again.'
   change(w,{growth:1},'Open territory')
  }else{
   const [axis,line]={
    cut:['growth','Nightline undercut our weekend rate.'],
    ship:['quality','Nightline shipped a seller dashboard.'],
    pitch:['trust','Nightline bid for our festival partners.']
   }[id]
   const defense=w[axis]+(w.watch?14:0)
   amount=defense>=78?-1:defense>=60?1:3
   if(id==='ship')m.release++
   const transfer=bounded(m.share+amount,4,90)-m.share
   amount=transfer
   m.last=line+' '+(!amount?'Market share held steady.':amount<0?'Our customers stayed and referred a new partner.':'We lost '+amount+' market point'+(amount===1?'':'s')+' in the response.')
   change(w,{cash:-amount*75,growth:-amount},'Competitive response')
  }
  m.share=bounded(m.share+amount,4,90)
  w.marketLog.push({week:w.week,id,share:m.share,text:m.last})
  if(w.marketLog.length>24)w.marketLog.shift()
  if(id!=='hire'){
   const k=contact(s,['alex','vanessa','marcus'])
   if(k)record(w,k,m.last)
  }
 }
 function resolveOffer(s){
  const w=s.world,o=w.offer
  if(!o)return
  const k=o.k,p=w.staff[k]
  // Their preferences, existing working relationships and workload matter.
  // A retention package improves the odds. Nobody can buy a guaranteed yes.
  const stay=p.bond*.7+(w.morale-50)*.65-(p.load-50)*.6+(o.backed?18:0)+point(s,'offer/'+k)%65>=43
  if(stay){
   p.status=off(s,k)?'Off duty':'On duty';p.immuneUntil=w.week+2;p.goal=identity[k][0]
   memory(w,k,4,'I chose to stay on the team during '+w.title+'.')
   if(!off(s,k))record(w,k,'I’m staying. I want to see the next release through, and I still need a sustainable shift.')
   change(w,{morale:2},'Specialist retained')
  }else{
   if(!off(s,k))record(w,k,'I accepted the offer. My handoff notes are with the team. Thanks for the work we did together.')
   p.status='At rival';p.goal='Build Nightline’s competing offer.';p.left=w.week
   w.outside.push(k)
   backfill(s)
   change(w,{cash:-220,morale:-3,quality:-1},'Vacancy coverage')
   w.competitor.share=bounded(w.competitor.share+2,4,90)
  }
  w.competitor.last=name(k)+(stay?' declined Nightline’s offer.':' joined Nightline. Temporary cover cost $220.')
  w.offer=null
 }
 // The product owner cannot be the only person checking a release. A reviewer
 // chooses how to spend a scarce block, influenced by rapport and load.
 function meeting(s){
  const w=s.world,team=onDuty(s).filter(k=>w.staff[k].load<92)
  if(!team.length)return null
  const tag=w.step+'/'
  const i=choose(s,w.projects.flatMap((p,i)=>p.progress<100?[i]:[]),tag+'project',i=>priority(s,w.projects[i])+(w.projects[i].blocked?3:0),21)
  if(i===null)return null
  const project=w.projects[i],owner=project.owner
  const others=team.filter(k=>k!==owner)
  const choices=others.length?others:team
  const k=choose(s,choices,tag+'reviewer',k=>{
   const a=w.staff[k]
   return (identity[k][1]===project.axis?12:0)+num(a.links[owner])*.32+a.bond*.13-a.load*.24-a.worked*14
  },26)
  const a=w.staff[k],mode=tone(s)(k)
  const opts=[
   {id:'scope',name:'Limit the test to one site and check the dependency.',weight:5+(mode==='adversarial'?10:0)+(w.quality<50?13:0)+(project.blocked?8:0)},
   {id:'rest',name:'Protect a recovery block instead of accepting the whole assignment.',weight:(a.load>=60?19:0)+(w.morale<45?10:0)+(a.bond<-14?8:0)}
  ]
  if(k!==owner&&team.includes(owner)){
   opts.push({id:'pair',name:'Pair with the owner and check a full handoff.',weight:6+a.links[owner]*.24+(mode==='kind'?9:0)+(mode==='driven'?4:0)})
   if(!project.blocked)opts.push({id:'block',name:'Challenge the plan and request a named test.',weight:1+(mode==='adversarial'?10:0)-a.links[owner]*.17-a.bond*.13})
  }
  const pick=choose(s,opts.map(v=>v.id),tag+'move',id=>opts.find(v=>v.id===id).weight,16)
  return {i,k,owner,opts,pick}
 }
 function progress(s,p,value,k){
  const w=s.world
  p.progress=Math.min(100,p.progress+value)
  if(p.progress===100){
   const award=p.axis==='cash'?{cash:540}:{[p.axis]:4,cash:140}
   change(w,award,p.name)
   w.completed.push({week:w.week,name:p.name,owner:p.owner,reviewer:k,benefit:p.benefit})
   if(w.completed.length>30)w.completed.shift()
   const speaker=available(s,k)?k:contact(s,['sofia','marcus'])
   if(speaker)record(w,speaker,p.name+' is through review. '+p.benefit)
   if(available(s,p.owner))memory(w,p.owner,2,'We finished '+p.name+' together in week '+w.week+'.')
  }
 }
 function work(s,a,id,via){
  const {i,k,owner}=a,w=s.world,p=w.projects[i],actor=w.staff[k],other=w.staff[owner]
  const together=id==='pair'||id==='block',to=together?owner:''
  actor.worked++;actor.load=bounded(actor.load+(id==='rest'?-18:16))
  if(id==='rest'){
   actor.goal='Make room for existing commitments before accepting more.'
   record(w,k,'I moved my session on '+p.name+'. I can take the next shift after a break.',to,via)
   change(w,{morale:1},'Recovery block')
  }else if(id==='block'){
   p.blocked=true;p.by=k
   record(w,k,(k==='christina'?'A deadline is lovely. A test that somebody ran would be even better. ':k==='javi'?'I’m stopping this until someone can reproduce it. ':'I need an independent check. ')+p.name+' needs a test owner.',to,via)
   record(w,owner,'I’ll hold '+p.name+' and look for a second reviewer. That pushes out the next handoff.',k)
   relate(w,k,owner,-5)
  }else{
   const reopened=p.blocked
   p.blocked=false;delete p.by
   if(id==='pair'){
    other.worked++;other.load=bounded(other.load+12)
    relate(w,k,owner,5)
    record(w,k,identity[k][2]+' I can cover the second check on '+p.name+'.',to,via)
    const agreement=other.links[k]>=15?'We’ve done this before. You can count on me. ':owner==='cesarino'&&k==='christina'?'We can disagree off the clock. I’ll take the handoff. ':'I’ll take the next handoff. '
    record(w,owner,agreement+'I reserved a joint test for '+p.name+'.',k)
   }else{
    record(w,k,(reopened?'I cleared the objection on ':'I narrowed the trial for ')+p.name+' to one site. We can review the rest next time.',to,via)
   }
   actor.goal='Finish '+p.name+' without missing the next handoff.'
   const delta=id==='pair'?36:22
   // A lone owner can prepare their own work, never approve it.
   progress(s,p,k===owner?Math.max(0,Math.min(90-p.progress,delta)):delta,k)
  }
 }
 function options(s){
  const w=s.world,c=s.campaign
  if(!w||!c||w.id!==gameID(s)||w.step>=4||w.interventions.some(a=>a.week===w.week&&a.step===w.step))return []
  const n=w.step,pool=onDuty(s),out=[]
  const add=(id,k,label,description,cost=0)=>{
   if(k&&(!cost||w.cash>=cost))out.push({id:n+'-'+id,k,label,description})
  }
  if(w.claim){
   const k=w.claim.k
   if(available(s,k)){
    if(new Set(c.read).size>=2)add('lead',k,'Defend your opening','Show two independent records. You lead the review and own the result. '+name(k)+' loses visibility.')
    add('share',k,'Split the opening with '+name(k),'Acknowledge their contribution. Both teams get credit and your colleague gains standing.')
   }
  }
  if(w.offer&&!w.offer.backed&&available(s,w.offer.k))add('stay',w.offer.k,'Give '+name(w.offer.k)+' a reason to stay','Reserve $450 for paid development time and lighten the next shift. The decision is still theirs.',450)
  const absent=w.outside.find(k=>w.week>w.staff[k].left&&!off(s,k))
  if(absent){
   const partner=contact(s,['sofia','marcus','christina','cesarino'])
   const willing=w.staff[absent].bond>=0&&w.morale>=40
   if(willing)add('recruit-'+absent,partner,'Bring '+name(absent)+' back from Nightline','They are open to a return. The $900 transition covers onboarding and handoff.',900)
  }
  if(n<2&&!w.watch)add('watch',contact(s,['alex','vanessa','camila']),'Call at-risk customers','Spend $120 on early outreach. It helps you resist a rival launch, discount or partner bid.',120)
  const risk=choose(s,pool,'overload',k=>w.staff[k].load-w.staff[k].bond*.25,5)
  if(risk&&w.staff[risk].load>=30)add('relief',risk,'Cover a shift for '+name(risk),'Use $150 to reduce workload and rebuild morale. Fewer people will be close to burnout.',150)
  const peer=choose(s,pool,'mediation',k=>-w.staff[k].bond,12)
  if(peer&&w.staff[peer].bond<0)add('repair',peer,'Clear the air with '+name(peer),'Acknowledge the last disagreement. Spend a sales slot on a private working session to strengthen trust.')
  for(const p of w.projects){
   const k=contact(s,['cesarino','christina','daniel','jules',...pool].filter(j=>j!==p.owner&&available(s,j)&&w.staff[j].load<85))
   if(!k||p.progress>=100||k===p.owner||w.staff[k].load>=85)continue
   add('project-'+p.serial,k,(p.blocked?'Unblock ':'Prioritize ')+p.name,'Assign '+name(k)+' to review a 25-point milestone for $180. Due week '+p.due+'. '+p.benefit,180)
  }
  return out
 }
 function act(s,id){
  const o=options(s).find(x=>x.id===id)
  if(!o)return false
  const w=s.world,{k}=o,p=w.staff[k],[,action,detail]=id.split('-')
  let line='',effects={},to=''
  if(action==='lead'){
   w.claim=null;w.rival[k]=bounded(w.rival[k]-2)
   memory(w,k,-3,'You took the lead on '+w.title+' with two records.')
   effects={trust:2}
   line=k==='joel'?'Fine, the numbers do look good next to your name. I’ll take the questions.':'Your sources back it up. I’ll introduce you as the lead.'
  }else if(action==='share'){
   w.claim=null;w.rival[k]=bounded(w.rival[k]+2)
   memory(w,k,11,'You shared the opening on '+w.title+'.')
   effects={morale:2}
   line='I changed the credit line. I’ll cover what my team delivered, then hand it over to you.'
  }else if(action==='stay'){
   w.offer.backed=true;p.load=bounded(p.load-25);effects={cash:-450}
   memory(w,k,9,'You offered paid development time when Nightline called.')
   line='A lighter shift helps. I’ll weigh both offers and get back to you after the third decision.'
  }else if(action==='recruit'){
   const returning=w.staff[detail]
   w.outside=w.outside.filter(v=>v!==detail)
   returning.status='On duty';returning.immuneUntil=w.week+2;returning.load=20;returning.goal=identity[detail][0]
   memory(w,detail,12,'You brought me back to the team after my time at Nightline.')
   relate(w,k,detail,8)
   effects={cash:-900,quality:3,morale:2};line=name(detail)+' accepted the return package. I’ll coordinate the handoff.'
  }else if(action==='watch'){
   w.watch=true;effects={cash:-120}
   memory(w,k,3,'We called customers together before the next Nightline move.')
   line='I’m calling our highest-risk accounts. I’ll check the terms before anyone makes an offer.'
  }else if(action==='relief'){
   p.load=bounded(p.load-30);effects={cash:-150,morale:3}
   memory(w,k,8,'You gave me real cover during '+w.title+'.')
   p.goal=identity[k][0];line='I handed the shift over. Now I have time to finish my own work.'
  }else if(action==='repair'){
   memory(w,k,18,'We worked through our disagreement in week '+w.week+'.')
   effects={growth:-1,trust:1};line='I appreciate you coming back to this. Bring me in earlier next time.'
  }else if(action==='project'){
   const project=w.projects.find(v=>v.serial===+detail)
   project.blocked=false;delete project.by
   p.load=bounded(p.load+15);p.worked++
   if(available(s,project.owner)){to=project.owner;relate(w,k,to,5)}
   memory(w,k,5,'You put me in charge of an independent check on '+project.name+'.')
   effects={cash:-180};line='I checked the next milestone on '+project.name+'.'
   record(w,k,line,to);line=''
   progress(s,project,25,k)
  }
  if(line)record(w,k,line,to)
  change(w,effects,o.label)
  w.interventions.push({week:w.week,step:w.step,id,k,label:o.label})
  if(w.interventions.length>64)w.interventions.shift()
  invalidate(w)
  return true
 }
 function closeWeek(s){
  const w=s.world
  for(const p of w.projects){
   if(p.progress<100&&p.due<=w.week){
    const k=contact(s,[p.owner,'cesarino','christina','sofia'])
    p.due=w.week+1
    change(w,{cash:-180,trust:-1},'Late delivery · '+p.name)
    if(k)record(w,k,p.name+' missed its deadline. I booked $180 of cover and set week '+p.due+' as the new checkpoint.')
   }
  }
  const pressure=onDuty(s).filter(k=>w.staff[k].load>=85)
  if(pressure.length){
   change(w,{morale:-Math.min(4,pressure.length*2)},'Overtime')
   for(const k of pressure){
    memory(w,k,-5,'I had to work a second shift on '+w.title+'.')
    record(w,k,'I covered the second shift. Please don’t put me down for another one next week.')
   }
  }
  if(w.trust>=65&&w.quality>=65&&w.growth>=60&&w.competitor.share>4){
   w.competitor.share--
   change(w,{cash:100},'Organizer renewal')
   const k=contact(s,['vanessa','alex','marcus'])
   if(k)record(w,k,'The retention numbers held. We recovered a point of market share and $100 in renewals.')
  }
 }
 function key(s,a){
  const w=s.world
  return JSON.stringify([w.id,w.step,w.revision,a.k,a.i,a.opts.map(o=>o.id),keys.map(tone(s)),s.campaign.read])
 }
 function advance(s,step,effects={},actor){
  const w=start(s)
  if(w.id!==gameID(s)||!Number.isInteger(step)||step<0||step>=4||w.step!==step)return false
  const a=meeting(s)
  const plan=w.plan&&a&&w.plan.signature===key(s,a)&&a.opts.some(q=>q.id===w.plan.action)&&
    typeof AI!=='undefined'&&AI.ready()&&w.plan.via===AI.label()?w.plan:null
  apply(s,effects,'Decision '+(step+1)+' · '+w.title)
  const seats=onDuty(s).filter(k=>k!==actor)
  if(available(s,actor)){
   const p=w.staff[actor]
   p.load=bounded(p.load+8)
   if(known(effects.ally)&&effects.ally!==actor&&seats.includes(effects.ally))relate(w,actor,effects.ally,3)
   if(known(effects.oppose)&&effects.oppose!==actor&&seats.includes(effects.oppose))relate(w,actor,effects.oppose,-3)
  }
  if(a)work(s,a,plan?.action||a.pick,plan?.via)
  // Only a public resource approval crosses over from the staffing system.
  // Apply one independent review when the additional worker is in place.
  if(!w.covered&&s.campaign.coverage){
   const p=[...w.projects].filter(v=>v.progress<100&&!v.blocked).sort((a,b)=>priority(s,b)-priority(s,a))[0]
   if(p){
    const k=contact(s,['cesarino','christina','camila','sofia'])
    if(k){
     record(w,k,'The relief specialist checked the next milestone on '+p.name+'. We gained 15 points of capacity.')
     w.covered=true
     progress(s,p,15,'specialist')
    }
   }
  }
  if(step===1){
   if(w.claim){
    const k=w.claim.k
    if(available(s,k)){
     w.rival[k]=bounded(w.rival[k]+5);change(w,{trust:-1},'Unclear ownership')
     record(w,k,'My team got the opening. You’re still responsible for the final call.')
     memory(w,k,-4,'I presented '+w.title+' without your contribution on the first slide.')
    }
    w.claim=null
   }
   market(s)
  }
  if(step===2)resolveOffer(s)
  if(step===3)closeWeek(s)
  w.step++;w.turns++
  return true
 }
 const feed=s=>s.world?.feed||[]
 function ask(s,k){
  if(!known(k)||!s.world)return ''
  const w=s.world,p=w.staff[k]
  if(p.status==='At rival')return name(k)+' moved to Nightline in week '+p.left+'. Their earlier handoffs are still on file.'
  if(off(s,k))return 'I’m off duty this week. My team can still share our original records.'
  const source=typeof Campaign!=='undefined'?Campaign.case?.(s)?.sources?.findIndex(v=>v.k===k):-1
  const hint=source>=0&&!s.campaign.read.includes(source)?' Check '+Campaign.case(s).sources[source].label+' before deciding.':''
  const project=w.projects.find(v=>v.owner===k&&v.progress<100)
  const issue=w.offer?.k===k?'Nightline made an offer. My answer is due after the third decision.':
    w.claim?.k===k?'I have the opening. We can share it or you can bring two independent records before our second decision.':
    p.load>=85?'I’m over capacity. I need another pair of hands for the next shift.':
    project?project.name+' is '+project.progress+'% complete. We owe it in week '+project.due+'.':p.last||p.goal
  const rapport=p.bond>25?'We’ve delivered together, so I’ll be direct.':p.bond<-20?'I’m going to ask for evidence before I sign off.':''
  return [rapport,issue===p.goal?'':issue,identity[k][3]+hint].filter(Boolean).join(' ')
 }
 function summary(s){
  const w=s.world
  if(!w)return ''
  const n=w.completed.filter(p=>p.week===w.week).length
  const count=w.interventions.filter(v=>v.week===w.week).length
  return n+' parallel project'+(n===1?'':'s')+' completed this week. You led '+count+' team decision'+(count===1?'':'s')+'. '+w.competitor.last
 }
 // Keep only the public decision record, without player drafts or case files.
 function carry(s){
  const w=s.world,x=s.campaign,r=x?.review
  if(!w||!r||w.id!==gameID(s)||w.step!==4||w.products.at(-1)?.id===w.id)return
  const owner=known(x.owner)?x.owner:'player',outcome=r.qualify?'accepted':'revisit'
  const release={id:w.id,level:x.level,week:w.week,name:w.title,owner,outcome,
   decisions:(r.decisions||[]).map(v=>String(v.label||'').slice(0,175))}
  w.products.push(release)
  if(w.products.length>36)w.products.shift()
  if(available(s,owner))memory(w,owner,r.qualify?5:-3,
   'You gave me the follow-up on '+w.title+' in week '+w.week+'.')
  if(x.level===8&&r.champion&&['Founder','CEO'].includes(r.route)){
   w.destination=r.route;w.staff.marcus.role='Board member'
  }
  invalidate(w)
 }
 const running=new WeakSet(),attempted=new WeakMap()
 async function prepare(s,current=()=>true){
  if(!s.world||!s.campaign||s.world.id!==gameID(s)||s.world.step>=4||typeof AI==='undefined'||!AI.ready()||!AI.plan||AI.busy||AI.planning||!current()||running.has(s))return
  const w=s.world,a=meeting(s)
  if(!a||a.opts.length<2)return
  const signature=key(s,a)
  if(w.plan?.signature===signature||attempted.get(s)===signature)return
  running.add(s);attempted.set(s,signature)
  const ranked=a.opts.slice().sort((x,y)=>Number(y.id===a.pick)-Number(x.id===a.pick))
  const actions=ranked.map(o=>o.id)
  try{
   const p=w.staff[a.k],job=w.projects[a.i]
   const input={employee:name(a.k),role:p.role,goal:p.goal,style:tone(s)(a.k),load:p.load,
    deadlineWeek:job.due,currentWeek:w.week,project:job.name,percent:job.progress,objection:!!job.blocked,
    options:ranked.map(o=>[o.id,o.name])}
   const result=await AI.plan({input,system:'You are a colleague at Afterglow. Pick one feasible next work action based on your role and the outstanding commitments. Do not commit the PM to a product decision.',schema:{action:actions}})
   if(!result||!actions.includes(result.action)||!current()||s.world!==w||!s.campaign||gameID(s)!==w.id||!AI.ready()||result.via!==AI.label())return
   const next=meeting(s)
   if(!next||signature!==key(s,next))return
   w.plan={signature,via:result.via,action:result.action};G.save()
  }catch{
   // An offline turn remains available if the model is interrupted.
  }finally{running.delete(s)}
 }
 return {init,start,available,advance,apply,feed,ask,options,act,prepare,summary,carry}
})()
