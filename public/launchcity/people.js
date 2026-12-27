// Joshune owns a separate inbox and an independent decision clock.
// No private form text, reports, or case files enter the shared activity feed.
const People=(()=>{
'use strict'
const E=v=>G.esc(String(v??''))
const name=k=>k==='luz'?'Luz Medina':k==='eli'?'Eli Park':Company.cast[k]?.[0]||'Team lead'
const employee=k=>k!=='val'&&Object.hasOwn(Company.cast,k)
const level=s=>!s.quick&&!s.retry&&s.career&&s.started
const active=s=>level(s)&&s.phase==='play'&&(!s.story||s.story.phase==='investigate')
const local=(s,t)=>Math.max(0,Math.min(170,t-550))
const stamp=(w,minute)=>'Week '+w+' · '+(minute>170?'Friday':G.time(550+minute))
const data=s=>s.people
const last=h=>h.mail.at(-1)
const note=(h,line,t=h.t,category='work')=>{
 if(last(h)?.text===line)return
 h.mail.push({text:line,at:stamp(h.week,t),kind:category})
 h.mail=h.mail.slice(-26);h.unread=Math.min(9,h.unread+1)
}
const leads=['luz','eli']
const officeRoles=()=>Object.keys(Company.cast).filter(employee)
function init(s){
 if(!level(s)||s.people)return
 // A performance review may change a plan before noon. Keep the last
 // completed week's record intact until the current review is final.
 const p=s.career,prev=JSON.parse(JSON.stringify(p.peopleMemory||{})),w=p.weeks+1
 const seed=s.campaign?.seed??s.story?.seed??s.company?.seed??w*313
 const h=s.people={week:w,seed,t:0,unread:0,mail:[],rounds:[],files:[],review:{},capacity:0,unit:prev.unit||'',hire:prev.hire||'',departed:prev.departed||[],plans:prev.plans||{},training:prev.training||0,agenda:'',opened:false}
 if(h.hire){
   h.capacity=1
   note(h,'Your headcount was approved. '+h.hire+' is on the rota. I’ve reserved a second pair of hands for this assignment.')
 }
 if(prev.check)note(h,'I promised you a private follow-up. The alternate reporting line is still available. Open the private check-in if you need me.',0,'sensitive')
 if(prev.follow)note(h,'I followed up on the performance plan. '+prev.follow+' I’ll look for independent results this week.')
 if(p.pip)note(h,s.campaign?'Your recovery review is due Friday. The advancement criteria are in the brief. I’ll follow up this week.':'I’m attending your recovery review. Sofia needs at least five skills, a safe decision and every commitment kept. I’ll check in before the decision.')
 if(p.reserve<=2800)note(h,'The reserve is approaching the $2,000 limit. I’m pausing permanent recruitment and checking shared coverage.')
 if(!h.mail.length)h.mail.push({text:'I’m Joshune. Tell me what’s happening before it becomes a crisis. I review staffing, work conflicts and conduct separately from your project score.',at:stamp(w,0),kind:'work'})
 sync(s)
}
function sync(s){
 const h=data(s)
 if(s.campaign)s.campaign.coverage=h.capacity
 if(s.story)s.story.extra=h.capacity
 if(s.company)s.company.hrSupport=h.capacity
}
function evidence(s){
 if(s.campaign)return s.campaign.read.length
 if(s.story)return s.story.read.length
 return ['test','tech','ledger','venue','customer','tickets','model'].filter(k=>s.ev[k]).length
}
function situation(s){
 const h=data(s),staff=officeRoles().filter(k=>s.campaign?LivingCo.available(s,k):s.roster?.[k]!=='quiet').length
 const small=staff<=6
 const incident=s.campaign?[4,7].includes(s.campaign.level):s.story?['access','shuttle'].includes(s.story.id):['refunds','outage','access'].includes(s.company?.caseId)
 const urgent=small||incident||!!s.career.pip
 return {small,staff,incident,urgent,low:s.career.reserve<=2800,enough:evidence(s)>=2,member:h.hire}
}
function docket(s,t){
 const h=data(s),c=situation(s)
 const choices=[]
 const offer=(key,priority,text)=>{if(!h.rounds.includes(key))choices.push({key,priority,text})}
 if(s.career.pip)offer('recovery',10,'I’ve checked your plan with Sofia. I’ll ask Sofia to review the evidence behind your decision. You still own the call.')
 if(c.small)offer('gap',9,'I can see only '+c.staff+' employees on the project rota. I’m canvassing Operations for backup. Tell me which function needs it.')
 if(c.low)offer('cost',8,'I checked the reserve with Marcus. I’m negotiating a temporary loan of staff before we add payroll.')
 if(c.incident)offer('venue',7,'I checked the service rota. We have a coverage risk. I’ve asked Operations to identify someone who can step in today.')
 if(t>=90&&!c.enough)offer('scope',6,'The day is slipping away. I’ve asked Sofia to protect time for a source check. Check two independent records before making a promise.')
 if(!c.member)offer('pool',4,'I have a choice between an experienced relief lead and a trainee. Give me a business reason for extra coverage and I’ll make the call.')
 offer('coach',4,'I’m reviewing the field team’s handoffs. If you’re seeing friction, bring me a specific missed commitment. I can talk to the person privately.')
 offer('voice',3,'I’ve asked Christina to invite an objection before the next decision. If a quieter colleague has a concern, let them finish before you answer.')
 return choices.sort((a,b)=>b.priority-a.priority||((h.seed+a.key.length)%7)-((h.seed+b.key.length)%7))
}
function staffDecision(s,h,req,time){
 const c=situation(s)
 if(h.hire){note(h,'I checked payroll. '+h.hire+' already covers the approved position. I won’t double-book that person.',time);return}
 const good=c.enough||c.urgent||h.training>0
 if(!good){
   req.waiting=true;req.due=Math.max(0,Math.min(170,time+25))
   note(h,'I need a clearer workload picture. Check two separate sources and I’ll reconsider automatically. I’m keeping the request open through noon.',time)
   return
 }
 if(req.size==='hire'&&!c.low&&c.enough&&s.career.weeks>=1&&s.career.reserve>=4500){
   h.hire=req.unit==='Engineering'?'Mina Patel · test engineer':req.unit==='Field operations'?'Dani Cruz · site coordinator':'Iris Lee · customer specialist'
   h.unit=req.unit;h.capacity=1;h.cost=240
   note(h,'I checked the workload with the lead and Finance released the position. '+h.hire+' joins the team next week. I arranged interim coverage today. The $240 onboarding cost posts at review.',time)
 }else{
   h.capacity=1;h.unit=req.unit
   note(h,(req.size==='hire'?'I’m declining permanent headcount. '+(c.low?'Funding is too tight. ':s.career.weeks===0?'I need a second week of demand. ':'The workload or budget doesn’t support a permanent position. '):'')+'I borrowed a '+req.unit.toLowerCase()+' specialist through Friday. '+benefit(s),time)
 }
 req.done=true;req.waiting=false;sync(s)
}
function benefit(s){return s.campaign?'The coordinator can help with project work and a fourth source at no extra cost.':s.story?'You have an extra preparation slot.':'One extra urgent review is staffed, subject to the team cap.'}
function resolve(s,h,f,t){
 if(f.kind==='conduct'){
  if(f.step===0){
   note(h,f.external?'The independent review desk has taken the case. Your direct manager and HR cannot decide it. A private contact option is in place.':'I’ve assigned an independent reviewer, offered separate check-ins and asked the reviewer to preserve the relevant records. No joint meeting is required.',t,'sensitive')
   f.step++;f.due=t+30
  }else{
   note(h,'The reviewer checked the interim arrangements. You can ask for a different contact or flag retaliation here. The investigation stays separate from performance decisions. I’ll follow up next week.',t,'sensitive')
   f.done=true;h.check=true
  }
 }else if(f.kind==='conflict'){
   note(h,'I spoke to each lead separately. Christina will record the handoff owner and a response deadline. Tell me privately if the issue continues.',t,'conflict')
   f.done=true
 }else if(f.kind==='performance'){
   const k=f.k,who=name(k)
   if(!f.step){
     note(h,'I heard '+who+'’s account. I’m comparing the work record with the expectations the manager actually set. The request alone can’t establish grounds for dismissal.',t,'review')
     f.step=1;f.due=t+20
   }else{
     const documented=leads.includes(k)&&h.plans[k]&&h.plans[k].week<h.week
     const repeat=documented&&h.plans[k].missed
     if(!leads.includes(k)){
       note(h,who+' is outside your reporting line. I’ve sent the work concern to the responsible manager for an independent review. I found no verified basis here for ending their employment.',t,'review')
     }else if(f.action==='remove'&&repeat){
       h.departed.push(k);delete h.plans[k]
       note(h,'The supervisor confirmed a second missed handoff after written coaching and a chance to respond. I approved ending '+who+'’s assignment and employment. Operations will cover the vacancy. The roster is updated.',t,'review')
     }else if(documented&&!repeat){
       delete h.plans[k]
       note(h,who+' met the written standard on the retest. I have closed the performance plan and declined removal.',t,'review')
     }else{
       h.plans[k]={week:h.week,missed:(h.seed+(k==='eli'?1:0))%2===0}
       note(h,'I’m keeping '+who+' in the role. We agreed to a written handoff by shift close, a training partner and a review next week. I’ll check the record before deciding anything further.',t,'review')
     }
     f.done=true
   }
 }
}
function tick(s,to=s.min){
 if(!level(s))return
 init(s)
 const h=data(s)
 if(h.settled)return
 const end=local(s,to)
 for(let m=h.t+5;m<=end;m+=5){
   h.t=m
   for(const f of h.files)if(!f.done&&f.due<=m)resolve(s,h,f,m)
   const req=h.request
   if(req&&!req.done&&((!req.waiting&&req.due<=m)||(req.waiting&&situation(s).enough)))staffDecision(s,h,req,m)
   if([20,85,140].includes(m)){
     const opts=docket(s,m)
     const pick=opts.find(v=>v.key===h.agenda&&v.priority===opts[0]?.priority)||opts[0]
     if(pick){h.rounds.push(pick.key);note(h,pick.text,m)}
     h.agenda=''
   }
   if(m===95&&situation(s).small&&!h.capacity&&!h.request){
     h.capacity=1;h.unit='Shared coverage';sync(s)
     note(h,'Operations agreed to cover the gap. I put a relief specialist on your shift. '+benefit(s),m)
   }
   // A stalled, contested rehearsal can strand a room even with a full roster.
   // Check real team progress before reaching out to another department.
   if(m===115&&s.story?.team?.hold&&!h.capacity&&!h.request&&!s.story.team.cover&&
      s.story.team.bids.some(b=>['checked','accepted','reserved'].includes(b.stage))&&
      !s.story.team.bids.some(b=>b.stage==='finished')){
     h.capacity=1;h.unit='Relief coordinator';sync(s)
     note(h,'I saw two teams competing for the same room. Operations can host the second rehearsal. I moved a coordinator over for today. The product decision is still yours.',m)
   }
   if(m===115&&s.career.pip)note(h,s.campaign?'A successful Friday review will clear the warning. Include an owner, measure and date in the handoff.':'I’m checking in before noon. Show Sofia how you checked the risk and who will own the follow-up. You have '+(170-m)+' minutes.',m)
 }
 // Re-evaluate once a new record is actually available, including at noon.
 if(h.request?.waiting&&situation(s).enough)staffDecision(s,h,h.request,h.t)
}
function close(s){
 if(!level(s)||data(s)?.settled)return
 tick(s,720)
 const h=data(s)
 if(h.request&&!h.request.done){h.request.done=true;h.request.waiting=false;note(h,'I closed the staffing request at noon. The workload evidence never reached me, so no position was added.',180)}
 for(const f of h.files)for(let n=0;n<3&&!f.done;n++)resolve(s,h,f,185)
 // Resolve requests made this week first. An unreviewed retest expires
 // here and cannot become grounds for dismissal on a later assignment.
 for(const [k,plan] of Object.entries(h.plans)){
   if(plan.week>=h.week)continue
   delete h.plans[k]
   note(h,name(k)+(plan.missed?' missed the retest. No follow-up review was requested.':' met the handoff standard on the retest.')+' I closed the plan and kept them in the role. Any future review needs fresh evidence.',185,'review')
 }
 const follow=Object.entries(h.plans).map(([k,v])=>name(k)+(v.missed?' missed another handoff after coaching.':' completed the retest on time.')).join(' ')
 // Staffing locks at noon, while onboarding posts only at Friday's review.
 // Keep the incoming record through saves made in that interval.
 if(s.phase!=='done')h.beforeClose=s.career.peopleMemory||null
 s.career.peopleMemory={plans:h.plans,departed:h.departed,hire:h.hire,unit:h.unit,training:h.capacity,check:!!h.check,follow}
 h.settled=true
}
function restart(old,s){
 if(!s.career||old.phase==='done'||!old.people||!Object.hasOwn(old.people,'beforeClose'))return
 if(old.people.beforeClose)s.career.peopleMemory=JSON.parse(JSON.stringify(old.people.beforeClose))
 else delete s.career.peopleMemory
}
const planning=new WeakMap()
function prepare(s,current){
 if(!s.mix||!active(s)||typeof AI==='undefined'||!AI.ready()||AI.busy)return
 const h=data(s)
 if(planning.has(h))return planning.get(h)
 if(!h||h.t>=140||AI.planning||h.consulted===h.rounds.length)return
 const opts=docket(s,h.t),pool=opts.filter(x=>x.priority===opts[0]?.priority).map(x=>x.key)
 if(pool.length<2)return
 const n=h.rounds.length;h.consulted=n
 const pending=AI.plan({system:'You are Joshune Substach, head of HR at Afterglow. Pick your next initiative for a PM in a live-events company. Attend to likely staffing and leadership needs. Only return the action.',input:{staffOnDuty:situation(s).staff,recordsChecked:evidence(s),choices:opts.filter(x=>pool.includes(x.key)).map(x=>[x.key,x.text])},schema:{action:pool}}).then(a=>{
   if(a&&current()&&active(s)&&h===data(s)&&n===h.rounds.length&&pool.includes(a.action)&&a.via===AI.label()){h.agenda=a.action;G.save()}
 }).catch(()=>{}).finally(()=>planning.delete(h))
 planning.set(h,pending);return pending
}
const b=(cmd,id,text,css='btn alt')=>'<button type="button" class="'+css+'" data-a="hr-'+cmd+'" data-id="'+E(id)+'">'+text+'</button>'
function badge(s,full=false){
 if(!level(s))return ''
 const n=s.people?.unread||0
 return b('open','',G.face('joshune',full?38:26)+'<span>'+(full?'Joshune Substach · HR':'HR')+'</span>'+(n?'<i>'+n+'</i>':''),full?'hr-line':'hr-short')
}
const units=['Engineering','Field operations','Customer support']
const confidential='This is a fictional simulation. Use the options below. Please keep real names and sensitive details out of the game. Case selections stay in this browser save and out of the team feed, AI prompts and work samples.'
const screens=new WeakMap()
const hasOpen=(h,kind)=>h.files.some(f=>!f.done&&f.kind===kind)
function history(h){
 return '<details class="hr-hist"><summary>Private history · '+h.mail.length+'</summary>'+h.mail.slice().reverse().map(v=>'<p><small>'+E(v.at)+'</small>'+E(v.text)+'</p>').join('')+'</details>'
}
function privateView(s){
 const h=data(s),c=situation(s),x=screens.get(s)||{},req=h.request,u=last(h),back=b('open','','Back to Joshune','btn ghost')
 const item=(t,n)=>'<h3>'+t+'</h3><p class="muted">'+n+'</p>'
 const wrap=t=>'<section class="hr-body"><div class="hr-hero">'+G.face('joshune',72)+'<div><small>Afterglow · People & culture</small><h3>Joshune Substach</h3><span>Head of HR · Private</span></div></div>'+t+history(h)+'</section>'
 const intro='<div class="hr-quote"><small>'+E(x.reply?'Joshune · Now':u.at)+'</small>'+E(x.reply||u.text)+'</div>'
 if(!active(s))return wrap(intro+'<p>'+(s.careerResult?.ended?'This employment record is closed.':'New staffing and performance reviews resume next Monday.')+'</p>'+b('show','care','Confidential support')+(x.tab==='care'?'<p>Contact the independent review desk for a private safety check. You can ask to avoid contact with the person involved. Keep personal details out of this simulation.</p>':''))
 if(x.tab==='care'||x.tab==='conduct')return wrap(item('You decide how to proceed','I can connect you with someone independent, set up separate working arrangements or take a formal report. You don’t have to confront anyone. Your career score is separate.')+
   '<p class="hr-safe">'+confidential+'</p>'+ (x.tab==='conduct'?'<p>Sexual harassment, unwelcome conduct or retaliation. Select a contact route. Only the reviewer needs the details.</p>':'')+
   b('file','conduct','Report sexual harassment or misconduct')+b('file','external','Use an independent reviewer · bypass HR')+b('file','urgent','Request immediate separation and support')+b('file','retaliation','Report retaliation')+
   b('show','support','Get support without filing')+back)
 if(x.tab==='support')return wrap(item('No report filed','I can arrange a private check-in, offer a neutral support contact or talk through what you want to happen. A formal reviewer may need to speak to others. We’ll explain who needs access before collecting details.')+b('file','check','Request a private check-in')+b('show','care','See reporting options')+back)
 if(x.tab==='staff')return wrap(item('Make the case for capacity','I check workload, source records and reserve. Hiring needs two sources, one completed review and $4,500 in reserve. An approved hire costs $240 once. A loan lasts one week.')+
  '<p>Checked sources · '+evidence(s)+' · Reserve $'+Number(s.career.reserve).toLocaleString('en-US')+'</p>'+
  (h.capacity?'<p>Active · '+E(h.hire||h.unit)+' · '+benefit(s)+'</p>':'')+
  (h.hire?'<p>I filled the approved position. We have no second vacancy.</p>':req?'<p>'+E(req.unit)+' · '+(req.done?'Decision issued':req.waiting?'Waiting on your records':'Review by '+G.time(550+req.due))+'</p>':units.map((n,i)=>'<div><b>'+n+'</b><div class="row wrap">'+b('request','loan-'+i,'Borrow help')+b('request','hire-'+i,'Request hire')+'</div></div>').join(''))+back)
 if(x.tab==='performance')return wrap(item('Who needs a review?','You can request coaching or recommend termination. I check the supervisor’s record and the employee’s response. A missed goal alone does not justify termination.')+
  '<p>Field coordinators · Direct reports</p>'+leads.map(k=>h.departed.includes(k)?'<p>'+name(k)+' · Employment ended</p>':b('person',k,name(k)+' · '+(h.plans[k]?(h.plans[k].week===h.week?'Coaching in progress':h.plans[k].missed?'Second missed handoff':'Retest passed'):'Missing handoff record'))).join('')+
  '<details><summary>Another employee · manager review</summary><div class="hr-options">'+officeRoles().map(k=>b('person',k,E(name(k)))).join('')+'</div></details>'+back)
 if(x.tab==='person')return wrap(item(E(name(x.k)),leads.includes(x.k)?'The field supervisor logged a missing shift handoff. I’ll check the prior plan, evidence and the employee’s response.':'This colleague reports to a different manager. I can refer a specific performance concern for review. I can’t dismiss a colleague on your word alone.')+
 (h.review[x.k]?'<p>Review already registered. I’ll update you here.</p>':b('performance','coach','Request coaching')+b('performance','remove','Recommend termination'))+b('show','performance','Choose someone else')+back)
 if(x.tab==='conflict')return wrap(item('Conflict between colleagues','For a disagreement about handoffs, I can check in with the leads separately. If someone is being harassed, use the independent reporting route instead.')+b('file','conflict','Ask for separate check-ins')+b('show','care','Safety or harassment')+back)
 return wrap(intro+'<div class="hr-status">'+(h.capacity?'Coverage confirmed · '+E(h.hire||h.unit):c.staff+' project employees on duty')+' · '+(h.files.filter(f=>!f.done).length+Number(!!req&&!req.done))+' pending</div>'+
 '<div class="hr-options">'+b('show','staff','Request more employees')+b('show','performance','Performance or dismissal')+b('show','conflict','Resolve a conflict')+b('show','conduct','Report sexual harassment or get help')+'</div>'+
 '<label>Ask Joshune about this shift<textarea id="hr-text" rows="2" maxlength="300" placeholder="Ask about workload, a difficult situation or your job…"></textarea></label><small>Fictional scenarios only. Your draft is discarded after this reply.</small><div class="row wrap">'+b('send','','Ask privately','btn')+b('listen','','Hear her update','btn ghost')+'</div>'+
 '<small>Reviews move with the game clock. Talking to HR is free.</small>')
}
function act(s,cmd,id){
 if(!level(s))return false
 tick(s)
 const h=data(s),x=screens.get(s)||{}
 let next={}
 if(cmd==='listen'){G.say('joshune',x.reply||last(h).text,true);return false}
 if(cmd==='show'&&['care','conduct','staff','performance','conflict','support'].includes(id))next.tab=id
 else if(cmd==='open')h.opened=true
 else if(!active(s))return false
 else if(cmd==='person'&&(employee(id)||leads.includes(id))&&!h.departed.includes(id)){next={tab:'person',k:id}}
 else if(cmd==='request'&&!h.request&&!h.hire&&/^(loan|hire)-[012]$/.test(id)){
   const [size,i]=id.split('-')
   h.request={size,unit:units[i],due:Math.min(170,h.t+15)}
   note(h,'I’ll review '+units[i]+' coverage by '+G.time(550+h.request.due)+'. I’m checking scope, staffing and reserve. You can keep working.')
   if(h.t>=170)staffDecision(s,h,h.request,h.t)
 }else if(cmd==='performance'&&x.tab==='person'&&!h.review[x.k]&&['coach','remove'].includes(id)){
   h.review[x.k]=id
   h.files.push({kind:'performance',k:x.k,action:id,step:0,due:h.t+15})
   note(h,'I’ve opened a review for '+name(x.k)+'. I’ll hear their account privately and check for earlier support. No action has been taken yet.',h.t,'review')
 }else if(cmd==='file'&&['conflict','external','conduct','urgent','check','retaliation'].includes(id)){
   if(id==='conflict'){
     if(!hasOpen(h,'conflict'))h.files.push({kind:'conflict',due:h.t+15})
     note(h,'I’ll arrange separate conversations and check who owns the next handoff.',h.t,'conflict')
   }else if(id==='check'){
     h.check=true;note(h,'Private check-in arranged. No formal complaint filed. I’ll follow up next week.',h.t,'sensitive')
   }else{
     const prior=h.files.find(f=>f.kind==='conduct'&&!f.done)
     const file=prior||{kind:'conduct',step:0,due:h.t+5}
     if(!prior)h.files.push(file)
     if(id==='external'||id==='retaliation')file.external=true
     if(id==='urgent')file.separate=true
     file.due=Math.min(file.due,h.t+5)
     h.check=true
     note(h,(id==='urgent'?'I’ve arranged separate workspaces and a support contact now. ':id==='retaliation'?'I’ve sent the retaliation concern directly to the independent desk. ':file.external?'The independent desk is the sole point of contact. ':'I’ve opened a private conduct case. ')+'You won’t have to meet the other person. I’ll check back privately. This carries no time, budget or performance penalty.',h.t,'sensitive')
   }
 }else if(cmd==='send'){
   const box=document.getElementById('hr-text'),q=String(box?.value||'').trim().toLowerCase()
   if(box)box.value=''
   if(/harass|haras|arras|acoso|unwanted|assault|sexual|unsafe|touch|retaliat|grope|abuse|threat/.test(q))next.tab='conduct'
   else if(/my job|am i (?:being |getting )?fired|performance plan|will i|pip\b|my review|promotion/.test(q))next.reply=s.career.pip?s.campaign?'You need a qualifying week to clear your warning. Open your assignment criteria.':'You are on a performance plan. Demonstrate five skills, meet your commitments and keep the next decision safe. Open Career record to read your goals.':'You are not on a performance plan. Check Career record for the requirements for promotion and the reserve cutoff.'
   else if(/discharg|terminat|dismiss|fire\b|let go|despedir|performance/.test(q)){
     const k=[...leads,...officeRoles()].find(k=>q.split(/[^a-z]+/).includes(k))
     next=k&&!h.departed.includes(k)?{tab:'person',k}:{tab:'performance'}
   }else if(/employees|people|hire|staff|overload|capacity|helping hand|headcount|hiring|workload|engineer|devs|contratar/.test(q))next.tab='staff'
   else if(/argument|conflict|difficult|team|problem|talk|bully/.test(q))next.tab='conflict'
   else if(/status|update|pending|decision/.test(q))next.reply=last(h).text
   else next.reply='What would help most right now? I can check resources, review someone’s performance, address conflict or arrange a confidential support conversation. I haven’t filed anything.'
 }else return false
 screens.set(s,next);h.unread=0
 G.save();G.modal('people')
 return
}
return {init,tick,close,restart,prepare,badge,act,view:privateView,benefit,active}
})()
