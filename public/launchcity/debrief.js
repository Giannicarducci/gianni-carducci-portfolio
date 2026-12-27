// Week-one review. Display state, voice playback and practice do not change the
// submitted decisions. The audit trail is derived from the simulation only.
const Debrief=(()=>{
 'use strict'
 const e=v=>G.esc(v),i=(v,n=18)=>G.icon(v,n),face=(k,n)=>G.face(k,n)
 const btn=(a,id,label,cls='btn',attrs='')=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-id="'+e(id)+'" '+attrs+'>'+label+'</button>'
 const tab=(key,label,style='btn',opts='')=>btn('ending-tab',key,label,style,opts)
 const first=k=>Chat.people[k].name.split(' ')[0]
 const listen=(k,line)=>btn('listen',k,i('sound',17),'db-listen','data-words="'+e(line)+'" aria-label="Listen to '+first(k)+'" title="Listen to '+first(k)+'"')
 const signed=d=>d>0?'+'+d:String(d)
 const personTone=r=>['Uneasy','Worried','Pushing back','On edge','Skeptical'].includes(r.mood)?'risk':['Waiting','Concerned','Cautious','Stretched'].includes(r.mood)?'mixed':r.delta>0?'strong':'neutral'
 const holder=new WeakMap()
 let page='scene',who='',loading=false
 const reset=(initial='scene')=>{page=initial;who='';loading=false}
 function info(s){
   if(!holder.has(s)){
     const o=Outcomes.evaluate(s)
     holder.set(s,o)
     if(typeof Career!=='undefined'&&typeof Outcomes.impact==='function')Career.settle(s,o,Outcomes.impact(s))
     const api=Plan.sceneAPI, p=s.plan, f=api.followup(s)
     // Store only decisions the next week can actually use, and keep the
     // original promise even if the noon handoff corrected it.
     s.weekHandoff={version:2,id:o.id,title:o.title,project:o.project,verdict:o.verdict,career:o.career,next:o.next,
       vip:s.vip,early:s.chat?.promises?.vanessa?.text||s.chat?.promises?.val?.text||'',
       approval:'Sofia',message:api.said(s,'handoff'),handoff:p.handoff,pilot:!!f.host,
       friday:api.said(s,'friday'),owner:p.owner,duplicateCharges:f.dupes,missingEvents:f.paid-f.logged,goal:f.impact?.goal,
       operations:{wait:f.impact?.wait,open:f.impact?.open,bugs:f.impact?.bugs,standby:s.crisis?.pick,ally:s.crisis?.ally,kept:s.careerResult?.met,
         engineerReady:f.impact?.schedule?.ready,reviewETA:f.impact?.schedule?.eta},
       forecast:api.said(s,'reply'),followUp:p.date,team:o.people.map(({key,mood,trust,rapport})=>({key,mood,trust,rapport}))}
   }
   return holder.get(s)
 }
 const review=s=>s.weekReview?.text?s.weekReview:ReviewAI.fallback(info(s))
 const val=(s,api)=>s.plan.responses.friday?.text||OnCall.outcome(s,api).text
 const picked=(o)=>o.people.find(r=>r.key===who)||o.people[0]
 function line(s,api){
   if(page==='scene')return ['val',val(s,api)]
   if(page==='review'&&!loading)return ['sofia',review(s).text]
   if(page==='team'){const r=picked(info(s));return [r.key,r.comment]}
   return null
 }
 const voiceTag=s=>page+'|'+who+'|'+(loading?'wait':s.weekReview?.generated?'ai':'guided')
 const viewTitle=()=>document.querySelector('.db-screen h1')?.focus?.({preventScroll:true})
 function show(s,key,force=false){
   Flow.hush()
   page=key
   if(key==='review'&&!s.weekReview?.generated&&AI.ready()&&(force||!s.weekReview?.attempted)){
     loading=true
     const o=info(s)
     const finish=result=>{
       loading=false
       s.weekReview={...result,attempted:true}
       G.render(true)
       requestAnimationFrame(viewTitle)
     }
     // The AI dialog can be cancelled. The fallback and all scores survive.
     ReviewAI.generate(o).then(finish,()=>finish(ReviewAI.fallback(o,'The local model could not finish the review.')))
   }else if(key==='review'&&!s.weekReview){
     s.weekReview=ReviewAI.fallback(info(s))
   }
   requestAnimationFrame(viewTitle)
 }
 function act(a,id,s){
   if(loading)return false
   if(a==='ending-ai'){
     if(!AI.ready()){G.modal('ai');return false}
     show(s,'review',true);return
   }
   if(a==='ending-tab'&&['scene','review','why','team','skills'].includes(id)){
     show(s,id);return
   }
   if(a==='ending-person'&&info(s).people.some(x=>x.key===id)){
     who=id;show(s,'team');return
   }
   return false
 }

 function quickInfo(){
   return '<div class="rq-banner"><span>Afterglow &nbsp; / &nbsp; Level 01</span></div>'+
   '<p>We’ve prepared the morning brief. You handle a VIP promise, the CEO’s forecast and Friday’s release. Sofia reviews the result.</p>'+
   '<div class="rq-cases">'+[['Checkout patch','The payment form froze on older phones.'],['Tracking repair','Payments and app events disagree.']].map(([name,desc],idx)=>
     btn('quick-start',idx,i(idx?'chart':'ticket',24)+'<span><strong>'+name+'</strong><small>'+desc+'</small></span>'+i('chevron'),'rq-case')).join('')+'</div>'+
   '<small class="muted">About 2 minutes. Practice uses a separate, temporary run. Your saved career stays untouched.</small>'
 }
 function practice(s){
   const v=s.variant,focus=v?'count':'pay'
   Object.assign(s,{quick:true,started:true,phase:'defense',page:'plan',intro:3,min:720,met:{camila:true,daniel:true,val:true,sofia:true}})
   const p=Plan.sceneAPI.init(s)
   Object.assign(p,{order:[focus,'pilot','care'],sources:['ledger','tech','venue'],focus,metric:focus,stop:focus,date:'daily',owner:'daniel',fee:'4',contribution:'2.50',rationale:'Practice brief prepared for the noon review. Keep the full VIP feature out of this sprint.'})
   const clues=[
     ['ledger','Settled orders',v?'All 1,500 purchases settled. Only 1,200 events reached the app.':'Paid orders dropped from 1,500 to 1,200. App events also fell to 1,200.'],
     ['tech','Engineering test',v?'Older phones dropped confirmation events after payment.':'The older form froze before the bank was contacted.'],
     ['venue','Host interview','A host can try one manual guest list if approval comes through.'],
     ['customer','Buyer interview',v?'A valid ticket appeared without a receipt.':'A buyer got a blank screen and no ticket.'],
     ['authority','Approval','Sofia approves customer commitments. Daniel owns rollback.'],
     ['model','Business model','Afterglow keeps a $4 fee and spends $1.50 per order.'],
     ['goal','Target','Marcus wants 30% fee growth this quarter.'],
     ['test','Checkout replay',v?'The wallet held a valid ticket.':'No ticket appeared on the older phone.']
   ]
   for(const [key,title,body] of clues)s.ev[key]={title,body,time:700,source:'Prepared brief'}
   return s
 }

 function header(s,util,voice,sunset){
   const current=s.retry?'Practice replay':s.quick?'Quick play':'Level 01'
   return '<header class="db-header"><div class="db-home">'+btn('menu','',i('back',19)+'<span>'+(s.retry?'End replay':s.quick?'Exit practice':'Main menu')+'</span>','db-back')+
     '<div>'+sunset+'<span>'+current+' &nbsp; / &nbsp; Week '+(s.company?.week||1)+'</span></div></div><div class="db-tools">'+voice+util+'</div></header>'
 }
 function navigation(s){
   const buttons=[['scene','pin','Mirage'],['review','award','Review'],['why','list','Why?'],['team','users','Team'],['skills','chart','Skills']]
   return '<nav class="db-tabs" aria-label="End of week">'+buttons.map(([k,ic,t])=>tab(k,i(ic,17)+t,'db-tab',page===k?'aria-current="page"':'')).join('')+'</nav>'
 }
 function exitActions(s){
   return '<div class="db-actions">'+btn('rewind-open','',i('refresh')+' Replay Friday','btn alt')+
    (s.retry?btn('menu','',i('back',16)+' Original week','btn ghost'):s.quick?btn('quick-info','',i('play',16)+' New practice','btn ghost'):btn('plan-replay','',i('play',16)+(s.careerResult?.ended?' New career':' New week'),'btn ghost'))+
    btn('plan-export','',i('download')+' Work sample','btn ghost')+'</div>'
 }
 function scene(s,api,o){
   const f=api.followup(s),d=OnCall.outcome(s,api),words=val(s,api)
   const stat=(n,t)=>'<span><b>'+n.toLocaleString('en-US')+'</b>'+t+'</span>'
   return '<div class="db-close"><div class="db-event"><div class="eyebrow">'+i('pin',16)+' Mirage &nbsp; / &nbsp; Friday 8 PM</div>'+
      '<h1 tabindex="-1">'+e(d.title)+'</h1><p>'+e(d.text)+'</p>'+
      '<div class="db-stats">'+stat(f.paid,'Paid orders')+stat(f.logged,'App events')+stat(f.dupes,'Double charges')+'</div></div>'+
      '<aside class="db-caption"><div class="db-speaker">'+face('val',46)+'<div><b>Val Santos</b><small>Venue owner'+(s.plan.responses.friday?.ai?' · AI reply':'')+'</small></div>'+listen('val',words)+'</div><p>“'+e(words)+'”</p>'+
      tab('review',face('sofia',32)+'<span>Sofia’s review</span>'+i('chevron',20),'btn db-primary')+
      '<small class="db-caption-hint">'+(s.weekReview?.generated?'AI review saved':AI.ready()?'Local AI connected':'Guided review · AI optional')+'</small></aside></div>'
 }
 const label=(k,v)=>'<div><small>'+k+'</small><strong>'+e(v)+'</strong></div>'
 function product(s,includeShift=false){
   const claim=Plan.sceneAPI.impact(s),g=claim.goal,t=claim.schedule
   const money=n=>'$'+n.toLocaleString('en-US')
   const time=Plan.sceneAPI.nightTime
   const tracking=g.kind==='tracking'
   const values=tracking?
     label('Unmatched events',g.missingEvents+' · goal 0')+label('Paid orders','1,500 · unchanged')+label('Weekly fees','$6,000 · no loss'):
     label('Checkout conversion',g.rate+'% · aim '+g.targetRate+'%')+label('Weekly fees',money(g.fees)+' of '+money(g.baselineFees))+label('Remaining gap',g.gapOrders+' orders · '+money(g.gapFees))
   const note=tracking?'Reconcile every settled order to one app event. Repairing tracking restores visibility. Sales stayed flat.':
     g.paid.toLocaleString('en-US')+' paid orders from 2,000 starts. The longer-term aim is 1,500 in a comparable week at $4 in fees per order.'
   const assignment=includeShift&&claim.dupes?
     '<div class="db-shift"><strong>'+claim.closures+' of 6 charge reviews finished by 8 PM · '+claim.open+' pending</strong>'+
       '<p>'+e(t.timeNote+' '+t.estimate)+'</p>'+
       (t.assigned.length?'<details><summary>Who reviewed each charge?</summary>'+
         '<p>Each check takes five minutes. Camila’s team reserves blocks before doors open. Camila handles overflow after 8 PM. Daniel can help only after rollback prep.</p>'+
         '<ol>'+t.assigned.map(b=>'<li><b>'+e(b.owner)+'</b><span>'+time(b.start)+' – '+time(b.end)+'</span><em>'+(b.complete?'Done':'Estimated')+'</em></li>').join('')+'</ol></details>':'')+
     '</div>':''
   return '<section class="db-goal">'+
     '<h2>Business result &nbsp; <small>'+(tracking?'Event tracking':'Mobile checkout')+'</small></h2>'+
     '<div class="db-strip">'+values+'</div>'+
     '<p>'+e(note)+'</p><p><b>Next action</b> · '+e(g.next)+'</p>'+assignment+'</section>'
 }
 function manager(s,o){
   const r=review(s)
   const source=r.generated?'AI review · '+r.provider:'Guided review'
   const ai=r.generated?'':AI.ready()?btn('ending-ai','',i('bolt',15)+' Generate AI review','db-cta'):btn('ai','',i('bolt',15)+' Enable AI review','db-cta')
   return '<article class="db-paper"><section class="db-lead"><div class="eyebrow">Performance review'+(s.retry?' · Noon replay':s.quick?' · Practice':'')+'</div><h1 tabindex="-1">'+e(o.title)+'</h1>'+
     '<div class="db-strip">'+label('Project',o.project)+label('Sofia’s verdict',o.verdict)+label(s.quick?'Sample skills':'Skills met',o.ready+' / 6')+'</div></section>'+
     product(s,true)+
     (typeof Dispatch!=='undefined'?Dispatch.review(s):'')+
     (s.retry?comparison(s.retry,o):'')+
     (s.earlierReview?'<details class="db-compare"><summary>Saved review from the earlier edition</summary><strong>'+e(s.earlierReview.title)+' · '+e(s.earlierReview.verdict)+'</strong><p>'+e(s.earlierReview.review)+'</p><p>The current report uses the updated scoring rules. This completed case does not affect career pay.</p></details>':'')+
     '<div class="db-columns"><div class="db-manager"><div class="db-speaker">'+face('sofia',56)+'<div><b>Sofia Reyes</b><small>'+(loading?'Reviewing your decisions…':e(source))+'</small></div>'+(!loading?listen('sofia',r.text):'')+'</div>'+
     '<p class="db-quote" aria-live="polite">'+(loading?'Preparing your review…':'“'+e(r.text)+'”')+'</p>'+
     (!loading?'<div class="db-inner-actions">'+ai+(r.attempted&&!r.generated?'<span class="db-note">'+e(r.reason)+'</span>':'')+'</div>':'')+'</div>'+
     '<aside class="db-path"><div><div class="eyebrow">'+(s.careerResult?.ended?'Final outcome':'Your next assignment')+'</div><p>'+e(s.careerResult?.ended?s.careerResult.endTitle||s.careerResult.title:o.career)+'</p></div><div><div class="eyebrow">Try this next</div><p>'+e(o.next)+'</p></div></aside></div>'+
     (typeof Lesson!=='undefined'?Lesson.view(s):'')+
     (typeof Coach!=='undefined'?'<div class="db-inner-actions">'+btn('coach','',i('users',16)+' Ask for advice','db-cta')+'</div>':'')+
     (typeof Company!=='undefined'?Company.curtain(s):'')+
     (typeof Career!=='undefined'&&typeof Outcomes.impact==='function'?Career.impact(s,Outcomes.impact(s))+Career.card(s):'')+
     '<footer class="db-footer"><div>'+tab('why','Why this ending? '+i('chevron',17),'btn')+tab('team','<span class="db-cluster">'+o.people.slice(0,3).map(r=>face(r.key,28)).join('')+'</span>Team reactions','db-link')+'</div>'+exitActions(s)+'</footer></article>'
 }

 function comparison(original,trial){
   const changed=trial.people.filter(now=>{
     const then=original.people.find(p=>p.key===now.key)
     return then&&(then.mood!==now.mood||then.trust!==now.trust||then.rapport!==now.rapport)
   }).map(r=>first(r.key))
   return '<div class="db-compare"><small>Original week</small><strong>'+e(original.title)+' · '+e(original.verdict)+'</strong><p>'+
    (changed.length?'Reactions changed for '+e(changed.join(', '))+'.':'The team reacted the same way.')+' Your first result is intact.</p></div>'
 }
 function why(s,o){
   return '<article class="db-paper"><div class="db-cap"><div><div class="eyebrow">Decision timeline</div><h1 tabindex="-1">Why this ending?</h1></div><div class="row wrap">'+(s.preNoon&&!s.retry?btn('ending-noon','',i('clock',17)+' Replay from noon','btn ghost'):'')+btn('rewind-open','',i('refresh',17)+' Replay Friday','btn alt')+'</div></div>'+
    '<div class="db-trail">'+o.why.map(({label,action,result,tone},idx)=>'<div class="db-item db-'+tone+'"><span class="db-node">'+String(idx+1).padStart(2,'0')+'</span><div><small>'+e(label)+'</small><p>'+e(action)+'</p></div><div>'+i('chevron')+'<p>'+e(result)+'</p></div></div>').join('')+'</div>'+
    '<div class="db-footer"><div>'+tab('review','Sofia’s review','btn alt')+tab('team','Hear from the team '+i('chevron',16),'db-link')+'</div><small>Practice replays keep the same conditions and leave your original decision intact.</small></div></article>'
 }
 function team(s,o){
   const r=picked(o)
   return '<article class="db-paper"><div class="db-cap"><div><div class="eyebrow">People &nbsp; / &nbsp; Friday night</div><h1 tabindex="-1">Around the team</h1></div>'+btn('team',r.key,i('eye')+' Trust history','btn ghost')+'</div>'+
    '<div class="db-colleagues"><div class="db-staff" role="group" aria-label="Hear a teammate">'+o.people.map(x=>
       btn('ending-person',x.key,face(x.key,40)+'<span>'+first(x.key)+'<small>'+e(x.mood)+'</small></span><b>'+signed(x.delta)+'</b>','db-staffer db-'+personTone(x),'aria-pressed="'+(r.key===x.key)+'"')).join('')+'</div>'+
    '<div class="db-person db-'+personTone(r)+'" aria-live="polite"><div class="db-speaker">'+face(r.key,62)+'<div><b>'+e(Chat.people[r.key].name)+'</b><small>'+e(Chat.people[r.key].role)+'</small></div>'+listen(r.key,r.comment)+'</div>'+
    '<p class="db-quote">“'+e(r.comment)+'”</p><p class="db-reason">'+e(r.reason)+'</p>'+
    '<div class="db-strip">'+label('Mood',r.mood)+label('Trust',r.trust)+label('Rapport',r.rapport+'/100')+'</div></div></div>'+
    '<footer class="db-footer"><small>Numbers show this week’s rapport change. Someone can disagree with you and still trust you. Rapport does not grade your PM skills.</small>'+tab('skills','View skills '+i('chevron',16),'btn')+'</footer></article>'
 }
 function skills(s,api,o){
   const summary=api.assessment(s)
   const names=['Missing','Needs practice','Independent','Strong evidence']
   return '<article class="db-paper"><div class="db-cap"><div><div class="eyebrow">Level 01 &nbsp; / &nbsp; '+(s.quick?'Sample week':s.independent?'Independent':'Coached')+'</div><h1 tabindex="-1">'+o.ready+' / 6 skills met</h1></div>'+btn('plan-export','',i('download')+' Save work sample','btn alt')+'</div>'+
    '<p class="db-note">'+(s.quick?'The morning work was supplied. These are sample ratings for the combined week. Complete a full career run for your own evaluation.':'Each skill needs 2 of 3. Open a skill to inspect the evidence.')+' The “Own outcomes” grade measures how you monitor and respond. A strong grade can coexist with a shortfall.</p>'+
    product(s)+
    '<div class="pl-root db-skills"><div class="pl-scores">'+summary.scores.map(({label,n,because,todo})=>
      '<details class="pl-score '+(n<2?'pl-low':'')+'"><summary><span class="pl-badge">'+n+'/3</span><span><strong>'+e(label)+'</strong><small>'+names[n]+'</small></span>'+i('plus',16)+'</summary><p>'+e(because)+'</p><p><b>Try next</b> &nbsp;'+e(todo)+'</p></details>').join('')+'</div>'+
    '<details class="pl-fold"><summary>'+(s.quick?'Prepared brief':'Your original brief')+' and responses</summary>'+api.preview(s)+['handoff','reply','friday'].map((k,i)=>'<p><b>'+['Sales','Forecast','Friday'][i]+'</b> &nbsp;'+e(api.said(s,k))+'</p>').join('')+'</details></div>'+
    (s.quick||s.retry?'':'<details class="fx-report"><summary>'+i('book')+' Coaching and practice notes</summary>'+Director.after(s)+Work.debrief(s)+Sense.debrief(s)+'</details>')+
    (s.lastReport?.ending?'<p class="db-reason">Previous ending · '+e(s.lastReport.ending.title)+' · '+e(s.lastReport.ending.verdict)+'</p>':'')+
    '<footer class="db-footer">'+tab('review','Back to review','btn ghost')+btn('rewind-open','',i('refresh')+' Replay Friday','btn')+'</footer></article>'
 }
 function view(s,api){
   const o=info(s)
   const content=page==='scene'?scene(s,api,o):page==='review'?manager(s,o):page==='team'?team(s,o):page==='why'?why(s,o):skills(s,api,o)
   return (s.careerResult?.fired?Career.notice(s):'')+'<section class="db-screen db-'+o.tone+' db-page-'+page+'">'+navigation(s)+content+'</section>'
 }
 function exportLines(s){
   const o=info(s),r=review(s)
   return [s.retry?'PRACTICE · Replay from noon. The original week is unchanged.':s.quick?'QUICK PLAY · The morning brief and evidence were provided. Scores are illustrative.':'CAREER · Week '+(s.company?.week||1),
     o.title,'Project · '+o.project,'Evaluation · '+o.verdict,'Sofia Reyes · '+(r.generated?'AI review · '+r.provider:'Guided review'),r.text,s.careerResult?.ended?'Final outcome · '+(s.careerResult.endTitle||s.careerResult.title):'Next assignment · '+o.career,'Next step · '+o.next,
     ...(typeof Career!=='undefined'&&typeof Outcomes.impact==='function'?Career.lines(s,Outcomes.impact(s)):[]),...(typeof Dispatch!=='undefined'&&Dispatch.lines?Dispatch.lines(s):[]),'','DECISION TRAIL',...o.why.map(t=>t.label+' • '+t.action+'\n'+t.result),'','TEAM REACTIONS',
     ...o.people.map(x=>first(x.key)+' • '+x.mood+' • Rapport change '+signed(x.delta)+' • Trust '+x.trust+'\n'+x.reason+'\n“'+x.comment+'”'),'']
 }
 return {reset,header,view,act,voiceTag,line,exportLines,quickInfo,practice}
})()
