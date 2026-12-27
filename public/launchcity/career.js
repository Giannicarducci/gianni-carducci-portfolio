// Persistent Level 1 career. Only a canonical finished run can post a result.
// The rival, sponsor and company are fictional. Skills are evaluated separately.
const Career=(()=>{
 'use strict'
 const roles=['Associate PM','Product Manager','Senior PM','Group PM','Product Director']
 const salaries=[96000,118000,142000,168000,198000]
 const e=x=>G.esc(String(x??'')), ic=(x,n=17)=>G.icon(x,n)
 const b=(a,id,label,cls='btn',attrs='')=>'<button type="button" data-a="career-'+a+'" data-id="'+e(id)+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
 const dollars=n=>'$'+n.toLocaleString('en-US')
 const sign=n=>(n>0?'+':'')+n
 const limit=n=>Math.max(0,Math.min(100,n))
 const ranks=['Rebuilding trust','Building trust','In the running','Board favorite']
 const repBand=n=>ranks[n<35?0:n<55?1:n<75?2:3]
 const first=k=>({camila:'Camila',daniel:'Daniel',val:'Val',marcus:'Marcus',sofia:'Sofia',vanessa:'Vanessa'})[k]
 // Alex’s standing remains in the original save field. A pitch by Joel
 // updates Joel alone, including ties, interview losses and withdrawals.
 const contender=(p,k)=>k==='joel'?
   {key:'joel',slot:'joel',name:'Joel',full:'Joel Clervant',team:'Strategy',score:p.joel??52}:
   {key:'alex',slot:'rival',name:'Alex',full:'Alex Cruz',team:'Growth',score:p.rival}
 const currentRival=s=>contender(s.career,s.careerResult?.rivalKey||s.story?.team?.rivalKey)
 const slots={
   regular:['Existing rota','Original plan','This earlier save keeps its original coverage.',0,''],
   cover:['Support desk','Camila','Review two more urgent cases. Engineering rehearses without a spare.',30,'camila'],
   bench:['Rollback drill','Daniel','Cut rollback prep by ten minutes. Daniel can finish an extra five-minute review only if prep leaves time before 8 PM.',30,'daniel'],
   delegate:['Let Alex lead','Alex Cruz','Assign Alex one review and the board presentation, even if off duty. If you leave the claim unanswered and no sponsor speaks up, you lose 3 reputation and Alex gains 10.',0,''],
   skip:['Leave it unstaffed','No cover','Lose one review slot and add three minutes to the door wait.',0,'']
 }
 const pacts={
   val:['Run a door trial','Get the guest list pilot approved and keep the wait at 12 minutes or less.'],
   camila:['Protect buyers','Fund buyer recovery, give a safe Friday order and close every duplicate charge review.'],
   daniel:['Clear the blockers','Put triage in the first two slots to clear both bugs. Give Daniel rollback authority.']
 }
 function officeLedger(p){
   const o=p.office??={}
   // Earlier rotations and field-only saves may have only a partial ledger.
   for(const k of ['bag','marks','earned'])if(!Array.isArray(o[k]))o[k]=[]
   for(const k of ['bond','streak','sequence'])if(!Number.isFinite(o[k]))o[k]=0
   o.last??={}
   return o
 }
 function init(s){
   if(s.quick||s.retry)return
   s.career??={v:1,weeks:0,rank:0,rep:50,rival:52,funding:62,reserve:6200,pip:false,history:[],contracts:0}
   // A field assignment has its own staffing and case work. The career
   // record, rival, budget and interview progress are shared between desks.
   if(s.story||s.career.office)officeLedger(s.career)
   if(s.story)return
   if(s.phase==='done'&&!s.crisis&&!s.careerResult&&s.weekHandoff&&!s.earlierReview){
     s.earlierReview={title:s.weekHandoff.title,verdict:s.weekHandoff.verdict,review:s.weekReview?.text||''}
     delete s.weekReview
   }
   if(['defense','friday'].includes(s.phase)&&!s.crisis)s.crisis={pick:'regular',seen:true,ally:'',at:s.min}
   if(s.phase==='play')s.crisis??={pick:'',seen:false,ally:'',at:0}
 }
 function inherit(old,s){
   const last=old.careerResult
   if(!old.career||old.quick||old.retry)return
   if(last?.ended){
     const prev=old.career
     s.career={v:1,weeks:0,rank:0,rep:50,rival:52,funding:62,reserve:6200,pip:false,history:[],contracts:(prev.contracts||0)+1,alumni:[...(prev.alumni||[]),{title:last.endTitle||last.title,pay:last.newPay||last.salary,weeks:prev.weeks,exit:last.exit||'',reason:last.story||''}].slice(-5)}
   }else{
     s.career=JSON.parse(JSON.stringify(old.career))
     if(s.career.office)officeLedger(s.career)
     if(last?.panel&&!last.panel.done&&last.panel.step>0&&s.career.office){
       s.career.office.streak=Math.max(0,quota(s.career.rank)-1)
       const rival=contender(s.career,last.rivalKey)
       s.career[rival.slot]=limit(rival.score+4)
       const entry=s.career.history.at(-1)
       if(entry)entry.title='Withdrew from the interview'
     }
   }
 }
 function returnLine(s,k){
   const prev=s.career?.history?.at(-1)
   if(!prev||s.quick||s.retry)return ''
   if(prev.mission){
     if(k==='sofia')return s.career.pip?'We’re on a performance plan after '+prev.mission+'. Keep your commitments, make a safe decision and demonstrate at least five skills.':'We finished '+prev.mission+'. Show me what you verify yourself this week.'
     if(k==='marcus')return 'Last week moved our reserve by '+move(prev.net)+'. I need you to separate a forecast from an actual change.'
     return ''
   }
   if(prev.ally===k)return prev.met?'You kept our deal last time. Count me in if you want to work together again.':'I backed you and had to explain the miss. Show me the plan before I stick my neck out again.'
   if(k==='val')return prev.vip==='commit'?'My staff still remember the date Sales promised. I need written approval this time.':'We averaged '+prev.wait+' minutes at the door last time. Let’s see if we can beat it.'
   if(k==='camila'&&prev.open>0)return 'We left '+prev.open+' charge '+(prev.open===1?'review':'reviews')+' open last time. I’m still catching up. I need a named owner.'
   if(k==='daniel'&&prev.pick==='bench')return 'Thanks for the spare engineer on the last shift. I kept the rollback checklist.'
   if(k==='vanessa'&&prev.pick==='delegate')return 'Alex was on every slide after the last shift. Save a copy of what you decided this time.'
   if(k==='sofia'&&prev.decision==='stay')return 'I know what you turned down to stay. Let’s put your name on the work you own this time.'
   if(k==='sofia')return s.career.pip?'I’m reviewing your improvement plan today. Resolve the risks and show independent work in at least five skills.':'I read your last review. This is a new case. Check the records again before you commit.'
   if(k==='marcus'&&s.career.funding<40)return 'Our funding review is close. I can’t protect headcount on guesses.'
   return ''
 }
 function badge(s){
   if(!isCareer(s)||s.phase!=='play')return ''
   const rank=s.career.rank
   return (s.story?'':notice(s))+b('profile','',ic('award')+roles[rank]+' · '+dollars(salaries[rank])+' / yr','in-link','title="Open your career record"')
 }
 function clock(s){
   const x=s.crisis
   if(!x||s.phase!=='play'||x.pick||s.quick||s.retry||s.story)return
   if(s.min>=590&&!x.announced){
     x.announced=true
     G.record('One relief shift','Daniel lost his backup. Support also needs coverage. Allocate one person in HQ or Sprint.')
     G.toast('Staffing conflict · reserve a lead by 10:50 in HQ or Sprint')
   }
 }
 function alert(s){
   const x=s.crisis
   if(s.story||s.phase!=='play'||!x?.announced||x.seen||x.pick||s.quick||s.retry)return false
   x.seen=true;G.save();G.modal('standby');return true
 }
 const isCareer=s=>s.career&&!s.quick&&!s.retry
 const unstaffed=s=>isCareer(s)&&!s.story&&s.phase==='play'&&!s.crisis?.pick
 // A fictional Afterglow account. Drafts never leave this week. Only the
 // signed Friday review can post a result to the career and its cash ledger.
 const socialPlans={
   clip:['Creator clip',95,'A local creator films the venue reveal on an empty floor. Big reach, heavy inbox.'],
   guide:['Product walkthrough',45,'Show a verified fix using a demo account. Fewer impressions, stronger intent.'],
   clinic:['Community Q&A',30,'Answer common questions in a pinned thread. Protect support time and win back regulars.']
 }
 const audience=p=>p.audience||{followers:1200,retained:0,momentum:0,debt:0,last:''}
 const socialOpen=s=>isCareer(s)&&!s.campaign&&s.phase==='play'&&!s.careerResult&&!!(s.story||s.crisis)
 const trend=s=>Math.abs((s.assignment?.seed||s.company?.seed||7)+s.career.weeks*17)%97
 const signal=s=>trend(s)<38?'A local DJ offered to repost a reveal tonight. The creator window is open.':trend(s)<71?'Hosts keep searching for a demo. A how-to could travel through venue group chats.':'A rival has the headline slot. Returning fans are asking questions in the comments.'
 function social(s,from='inline'){
   if(!socialOpen(s))return ''
   const d=s.socialDraft,a=audience(s.career),plan=Object.hasOwn(socialPlans,d?.kind)?socialPlans[d.kind]:null
   const choice=(id,title,on=false)=>b('social',from+'-'+id,title,on?'btn':'btn alt','aria-pressed="'+on+'"')
   return '<details class="cr-inset"'+(plan?' open':'')+'><summary><strong>Grow our social following · '+units(a.followers)+'</strong> · '+(plan?plan[0]+' queued':'Optional')+'</summary>'+
     '<p>Afterglow · #AfterglowAfterDark · Simulation only</p><p>'+signal(s)+'</p>'+
     (a.last?'<p>Last campaign · '+e(a.last)+'</p>':'')+
     (a.debt?'<p>Support has '+a.debt+' earlier requests waiting.</p>':'')+
     '<p>Queue one post for Friday. We publish only after a verified, safe outcome. Each return booking earns $4. Miss more than five replies and your reputation falls.</p>'+
     '<p>Support can take '+(s.people?.capacity?17:12)+' requests before overtime. A creator repost can bring 40 or more. A pinned Q&A covers ten extra.</p>'+
     Object.entries(socialPlans).map(([k,[name,cost,text]])=>'<p>'+choice(k,name+' · '+money(cost),d?.kind===k)+' '+e(text)+'</p>').join('')+
     (plan?'<p>'+choice('cover',d.cover?'✓ Extra desk · $90':'Add overflow desk · $90',d.cover)+' Answer up to 24 extra requests. Click again to release the desk.</p>'+
       '<p>Reserved if published · '+money(plan[1]+(d.cover?90:0))+'. A closing reserve of $2,000 or less ends your job.</p>'+choice('cancel','Cancel draft'):'')+
     '<p class="muted">Skip for no cost. A post does not earn leadership credit.</p></details>'
 }
 function planPost(s,id){
   if(!socialOpen(s))return false
   const m=/^(inline|profile|standby)-(clip|guide|clinic|cover|cancel)$/.exec(id)
   if(!m)return false
   const [,source,k]=m
   if(k==='cancel')delete s.socialDraft
   else if(k==='cover'){if(!s.socialDraft)return false;s.socialDraft.cover=!s.socialDraft.cover}
   else s.socialDraft={kind:k,cover:!!s.socialDraft?.cover}
   if(source!=='inline')G.modal(source)
   else G.toast(k==='cancel'?'Post cancelled. No spend.':'Campaign plan saved. Friday’s safety check still applies.')
 }
 function settlePost(s,d){
   const draft=s.socialDraft
   if(!draft||!Object.hasOwn(socialPlans,draft.kind))return
   const [name,cost]=socialPlans[draft.kind],a=audience(s.career)
   if(d.critical||!d.goal||d.missedDeal||d.missed||d.z?.open||d.z?.bugs){
     return {name,held:true,net:0,rep:0,receipt:name+' held · $0 spent. The team kept the post offline until the operating goal, safety checks and open commitments are clear.'}
   }
   const roll=trend(s),clip=draft.kind==='clip',guide=draft.kind==='guide'
   const viral=clip&&roll<38&&a.momentum>=-1,match=guide&&roll>=38&&roll<71
   const reach=Math.round((viral?24000:clip?roll<71?2600:380:guide?match?4200:1100:720)*(1+0.08*a.momentum)*Math.max(0.65,Math.min(1.5,a.followers/1200)))
   const gain=Math.round(reach*(clip?0.014:guide?0.023:0.032))
   const requests=Math.ceil(reach*(clip?0.0016:guide?0.003:0.008))
   const capacity=12+(draft.cover?24:0)+(s.people?.capacity?5:0)+(clip||guide?0:10)
   const overflow=Math.max(0,a.debt+requests-capacity)
   const retained=Math.max(0,Math.round(reach*(clip?0.0015:guide?0.009:0.019))-overflow)
   const spend=cost+(draft.cover?90:0)
   const net=4*retained-spend,rep=overflow>5?-1:retained>=13?1:0
   const lesson=overflow>5?'Support had to chase missed replies. Staff the inbox or narrow your audience.':viral?'A creator repost went viral. Check the cost per returning fan before renewing.':match?'Venue group chats shared the fix. Track repeat use before buying more reach.':clip?'The clip faded quickly. Test it with regulars before paying for the next one.':'Returning fans followed the thread. Compare repeat customers with production cost.'
   const receipt=name+(viral?' went viral':'')+' · '+units(reach)+' views · +'+units(gain)+' followers ('+units(a.followers+gain)+' total) · '+retained+' returning customers · '+overflow+' unanswered requests'+(overflow>10?' (ten escalated to next week)':'')+'. '+move(net)+' net · '+sign(rep)+' reputation. '+lesson
   s.career.audience={followers:a.followers+gain,returningFans:(a.returningFans||0)+retained,retained:0,momentum:Math.min(3,Math.max(-3,a.momentum+(overflow>5||retained<5?-1:viral||match?2:1))),debt:Math.min(10,overflow),last:lesson}
   const f=d.finance
   f.rows.push({name:'Social · '+name,amount:net,reason:retained+' returning customers × $4 less '+money(spend)+' in production and coverage.'})
   f.net=Math.round((f.net+net)*100)/100
   f.closing=Math.round((f.opening+f.net)*100)/100
   return {name,viral,reach,gain,retained,requests,overflow,net,rep,receipt}
 }
 function standby(s){
   if(s.story||!isCareer(s)||s.phase!=='play')return ''
   const name=slots[s.crisis?.pick]?.[0]
   return b('desk','',ic(name?'check':'clock')+'<span>'+e(name||'One relief shift')+'<small>'+(name?(s.crisis.ally?first(s.crisis.ally)+' is backing you':'Choose an ally'):s.min>650?'Late coverage only':'Choose by 10:50 AM')+'</small></span>'+ic('chevron'),'cr-standby'+(name?' is-set':''))
 }
 function desk(s){
   const x=s.crisis,p=s.career
   const passing=(s.alerts||[]).filter(a=>['waiting','acknowledged','unsafe'].includes(a.state)&&a.due<s.min+35)
   const closed=s.min>650
   if(x.pick)return '<div class="cr-inset"><div class="eyebrow">Friday reserve · locked</div><h3>'+slots[x.pick][0]+'</h3><p>'+slots[x.pick][2]+'</p></div>'+budget(s)+allies(s)+social(s,'standby')+b('profile','','View career','btn alt')
   return '<div class="cr-memo">'+G.face('alex',44)+'<div><strong>Alex Cruz · PM, Growth</strong><p>“Daniel’s backup called in sick. Camila’s short too. I can take the relief shift if you let me present the results.”</p></div></div>'+
     '<p>One relief lead, two requests. '+(closed?'The 10:50 rehearsal cutoff has passed. Alex is still on site.':'Start a 30-minute rehearsal by 10:50 AM or delegate. Your choice locks when you assign the shift.')+'</p>'+
     (passing.length&&!closed?'<div class="cr-warn">'+ic('alert')+' A rehearsal runs past a reply deadline for '+passing.map(a=>first(a.k)).join(' and ')+'.</div>':'')+
     '<div class="cr-choices">'+Object.entries(slots).filter(([id])=>id!=='regular').map(([id,[title,who,sub,cost,k]])=>b('pick',id,
       (k?G.face(k,40):id==='delegate'?'<span class="cr-mug">AC</span>':ic('minus',33))+
       '<span><strong>'+title+'</strong><small>'+sub+'</small></span><em>'+(closed&&cost?'Closed':cost?cost+' min':'Free')+'</em>','cr-choice',closed&&cost?'disabled':'')).join('')+'</div>'+
     budget(s)+social(s,'standby')+'<p class="muted">You and Alex are competing to lead the next project. Your standing is '+p.rep+' to Alex’s '+p.rival+'.</p>'+b('later','','Return to work','btn ghost')
 }
 function allies(s){
   const x=s.crisis,prev=s.career.history.at(-1)
   if(x.ally)return '<div class="cr-memo">'+G.face(x.ally,47)+'<div><b>'+first(x.ally)+' agreed to back you</b><p>'+pacts[x.ally][1]+'</p><small>'+endorsement(s.career,x.ally)+'</small></div></div>'
   return '<div><h3>Who will vouch for you?</h3><p class="muted">A sponsor can correct a claim by Alex. On a qualifying review, the first endorsement from each person adds 1 reputation. A broken commitment costs 3 reputation and $150. Repair trust before asking again.</p></div><div class="cr-choices">'+
    Object.entries(pacts).map(([k,[deal,terms]])=>{
     const unlocked=canBack(s,k)
     return b('ally',k,G.face(k,39)+'<span><strong>'+first(k)+' · '+deal+'</strong><small>'+terms+'</small><small>'+endorsement(s.career,k)+'</small>'+(!unlocked?'<small class="cr-msg">'+(prev?.ally===k&&!prev.met?'Repair trust and get their evidence first.':'Talk to them, earn trust or visit their site first.')+'</small>':'')+'</span>'+ic(unlocked?'chevron':'lock'),'cr-choice',!unlocked?'disabled':'')
    }).join('')+'</div><p class="muted">You can return here from HQ or Sprint until you present.</p>'+b('later','','Back to work','btn alt')
 }
 function endorsement(p,k){
   return p.endorsements?.includes(k)?'Previously endorsed · can still defend your contribution.':'First endorsement · +1 if you deliver and qualify.'
 }
 function canBack(s,k){
   const prev=s.career.history.at(-1),score=s.relations?.[k]?.score||0
   const evidence=!!s.ev[{val:'venue',camila:'customer',daniel:'tech'}[k]]
   if(prev?.ally===k&&!prev.met)return evidence&&score>0
   return score>=0&&(evidence||s.met[k]||score>0||(prev?.ally===k&&prev.met))
 }
 function select(s,a,id){
   if(!isCareer(s))return false
   const x=s.crisis,r=s.careerResult
   if(a==='panel'&&r?.panel&&!r.panel.done&&!r.ended){G.modal('panel');return false}
   if(a==='interview'&&r?.panel&&!r.panel.done&&!r.ended)return panelAnswer(s,id)
   if(a==='social')return planPost(s,id)
   if(a==='profile'){G.modal('profile');return false}
   if(a==='later'&&s.phase==='done')return false
   if(a==='offer'&&r?.offer&&!r.ended&&!r.decision&&['stay','leave'].includes(id)){G.modal('offer',id);return false}
   if(a==='sign'&&r?.offer&&!r.ended&&!r.decision&&['stay','leave'].includes(id)){
     r.decision=id
     if(id==='leave'){r.ended=true;r.exit='voluntary';r.fired=false;r.endTitle='A move to Nightline';r.newPay=r.offer}
     else {
       // A retention decision can earn recognition once in a career.
       r.loyalty=stayGain(s.career)
       s.career.retained=true
       s.career.rep+=r.loyalty;r.rep=s.career.rep
       if(r.loyalty)r.reasons.push({points:r.loyalty,why:'You declined your first outside offer.'})
       r.stayPosted=true
     }
     Object.assign(s.career.history.at(-1),{decision:id,exit:r.exit||'',title:r.endTitle||r.title,rep:r.rep,...(r.newPay?{subtitle:'Nightline · '+dollars(r.newPay)}:{})})
     G.record(id==='stay'?'Stayed with Afterglow':'Accepted Nightline’s offer',id==='stay'?stayLine(r):'Annual salary '+dollars(r.offer))
     G.cue('win');return
   }
   if(s.story||!x||s.phase!=='play')return false
   if(a==='desk'){x.seen=true;G.save();G.modal('standby');return false}
   if(a==='later'){x.seen=true;return}
   if(a==='pick'&&id!=='regular'&&!x.pick&&Object.hasOwn(slots,id)){
     const [title,who,detail,cost,k]=slots[id]
     if(cost&&s.min>650)return false
     const start=s.min
     if(cost&&k&&typeof Agents!=='undefined')Agents.reserve(s,[k],cost)
     if(cost&&!G.spend(cost,'Rehearsal · '+title,detail,true))return false
     if(!cost)G.record('Standby · '+title,detail)
     Object.assign(x,{seen:true,pick:id,at:start})
     if(typeof Agents!=='undefined')Agents.assigned?.(s)
     if(k)G.relate(k,1,'You gave my team the only relief lead.')
     else if(id==='skip')G.relate('val',-1,'You left the shift uncovered.')
     G.cue(id==='skip'?'alert':'message')
     G.modal('standby');return
   }
   if(a==='ally'&&!x.ally&&x.pick&&Object.hasOwn(pacts,id)&&canBack(s,id)){
     x.ally=id;G.record('Commitment to '+first(id),pacts[id][1])
     Chat.notify(s,id,'I’ll back you in the review. Here’s what we agreed. '+pacts[id][1],s.min)
     G.cue('win');G.toast(first(id)+' will speak for you · commitment saved')
     return
   }
   return false
 }
 // Each level rewards the scope of work expected in that role. High scores
 // require promotion-level work across several reviews. The meter is never reset.
 const bars=[62,71,80,89,100]
 const pace=[6,3,3,3,1]
 const reviewGain=p=>Math.max(1,Math.min(pace[p.rank],bars[p.rank]-p.rep))
 const stayGain=p=>p.retained||p.history.some(h=>h.decision==='stay')||p.rep>=100?0:1
 const stayLine=r=>r.loyalty?'Your reputation rose by '+r.loyalty+' point'+(r.loyalty===1?'':'s')+'.':'Your reputation stayed the same.'
 function progress(s){
   const p=s.career,field=!!s.story,{name,score}=currentRival(s)
   const rank=p.rank,remain=Math.max(0,bars[rank]-p.rep),credits=p.office?.streak||0
   const headline=rank===4?'Director record':roles[rank+1]+' shortlist'
   const values=rank===4?'Reputation '+p.rep+' / 100':credits+' / '+quota(rank)+' qualifying reviews · '+bars[rank]+' reputation required.'
   const prompt=rank===4?'Keep running strong shifts to build the team’s record.':(remain?remain+' more reputation needed. ':'Reputation requirement met. ')+(p.rep<=score?name+' is '+(p.rep===score?'tied. Answer his challenge to break the tie.':(score-p.rep)+' ahead. Defend your work in the review.'):'You lead '+name+' by '+(p.rep-score)+'.')
   return '<section class="cr-inset cr-growth"><h3>'+headline+'</h3><p>'+values+'</p>'+
     (rank===4?'':'<div class="cr-credits" aria-hidden="true">'+Array.from({length:quota(rank)},(_,i)=>'<i class="'+(i<credits?'earned':'')+'"></i>').join('')+'</div>')+
     '<p>'+prompt+'</p><details><summary>What moves reputation?</summary><p>Next qualifying review · +'+(p.rep===100?0:reviewGain(p))+' before endorsements, pitch credit or penalties. At this role, the base award is up to '+pace[rank]+' per qualifying review. It tapers near '+bars[rank]+' and continues at one point above the bar, up to 100.</p>'+
     (field?'<p>Lead the decision and meet the assignment goal with all six skills. A missed goal costs 2 points. A critical incident costs 6. An unchallenged pitch earns the presenter up to 3 points. Reclaim the opening with evidence or agree to share credit to break a tie.</p></details></section>':
     '<p>Visits, leadership and evidence qualify the work together. A safe review without leadership earns no promotion credit. A missed shift objective costs 2 reputation. A release or review that needs intervention costs 6. Broken commitments, unanswered alerts and skipped coverage can cost extra.</p>'+
     '<p>Alex gains 2 for a regular update or 3 for an unchallenged claim, up to the same role target. If he covers your shift, he can earn 10. A sponsor who shares the credit cuts that to 4. A tie goes to you only if you answered him.</p></details></section>')
 }
 function quota(rank){return [2,3,3,4][rank]||4}
 function criteria(s){
   const p=s.career,o=p.office
   if(!o||s.careerResult?.ended)return ''
   if(p.rank===4)return progress(s)
   if(s.story)return progress(s)+'<div class="cr-inset"><h3>Promotion requirements</h3><p>Meet the goal, demonstrate all six skills and lead the response. Check the assignment for the evidence you need. You must finish a performance plan before earning more credits. A missed review costs one credit. A critical incident resets your credits.</p><p>The board compares you with the colleague who pitches for the opening. Defend two decisions at the interview.</p></div>'
   const handoff=s.company?.dispatch
     ?'<p>Starting in week two, check the original source and send the Mirage escalation to the right owner.</p>':''
   return progress(s)+'<div class="cr-inset"><h3>Promotion requirements</h3><p>Meet all six skills and your shift goal. Buy and refund the sandbox ticket, check Finance, confirm the device issue and talk to a buyer and a host. Win a field visit and lead a decision. Office interventions and distinct stand-up topics count. Changing the cast never lowers the requirement. A missed week costs one credit. A serious failure resets progress.</p>'+handoff+
   (p.rank>0?'<p>Also required · '+(p.rank===1?'Lead two decisions or win both field visits.':p.rank===2?'Use Independent mode and lead two decisions.':'Use Independent mode, lead two decisions and win both field visits.')+'</p>':'')+
   '<p>Beat Alex to the shortlist, then defend the work in two rounds. A tied score goes to the PM who answered his challenge.</p></div>'
 }
 const prompts={
   discovery:['Show saves fell by half. The audience grew in a new neighborhood. What should Product compare first?',[
     'Compare who saw a listing and who saved it inside each neighborhood, using the same time window.',
     'Use the total saves per visitor to choose a new listing layout, then compare neighborhoods after launch.',
     'Focus on returning users alone. A stable rate for them will tell us whether the catalog is healthy.'],'Compare audience mix, exposure and response separately before changing the product.'],
   renewal:['Two organizers merged. One of the original accounts did not renew. What will you report?',[
     'Show the account loss and the revenue retained by the combined organizer. Explain both denominators.',
     'Count both accounts as renewed because both brands still run events.',
     'Apply last year’s average account revenue to the missing account and report the result as lost revenue.'],'Reconcile legal accounts with the renewed business before claiming churn.'],
   access:['Average entry time improved. Guests who need a step-free route still miss the opening. What should guide expansion?',[
     'Check the full journey by route with affected guests. Track missed openings and agree on a stop condition.',
     'Expand to the venues that meet the overall average. Recheck route times after the next volume increase.',
     'Time only the gate scan for guests who arrive early. Keep the previous target for the whole venue.'],'An average at one checkpoint can hide harm to an entire group.'],
   lineup:['The stage manager moved a set. Fans still see two start times. Which update is defensible?',[
     'Verify the approved revision with the stage manager, trace each publication and check the message fans received.',
     'Treat the latest timestamp in any channel as the approved schedule and replace earlier versions.',
     'Use the time shown in the most popular channel until all the publications agree.'],'Decide who owns the schedule, then check that each channel delivered the approved revision.'],
   shuttle:['A shuttle departed with empty seats and some guests still missed the ferry. What should the operator check?',[
     'Match riders to reservations, boarding times and actual departure before changing capacity.',
     'Add the number of guests who missed the ferry to next week’s seat allocation.',
     'Use average occupancy as the service measure and move seats to the busiest hour.'],'Unused seats can coexist with a missed departure or a broken reservation process.'],
   stewardship:['A colleague found the cause. You are presenting the decision. What do you take responsibility for?',[
     'Credit the finding, explain the tradeoff you chose, name the recovery owner and set the next review.',
     'Let the colleague announce the fix and decide rollout timing once the room agrees.',
     'Present the team’s preferred option and defer the risk decision until the next weekly review.'],'Giving credit does not transfer accountability for your decision.'],
   challenge:['Two leads disagree on whether the new result is real. There is time for one check. How do you spend it?',[
     'Find a case where the two explanations predict different outcomes and check the original record.',
     'Ask the most experienced lead for three examples of the explanation they support.',
     'Collect the latest totals from each team and split the difference in the forecast.'],'A useful investigation separates two possible explanations.'],
   interruption:['A time-sensitive partner wants a firm public promise before your investigation is complete. What will you commit to?',[
     'A specific next update, a temporary safeguard and the person who can approve a lasting change.',
     'A provisional public date based on the first estimate, with a caveat about final approval.',
     'A private note to Engineering and a public response when every cause has been ruled out.'],'You can promise an update and a temporary safeguard without promising an unapproved delivery.'],
   sampling:['A small trial improved the headline metric. The group exposed to the highest risk was absent. What happens next?',[
     'Keep the trial limited and invite the missing group into a monitored test with agreed stopping rules.',
     'Expand in stages now and use the normal support queue to detect problems for that group.',
     'Exclude that group from the launch metric until the trial has enough volume to include it.'],'Check the people who bear the risk before broadening the rollout.'],
   quality:['Marcus sees checkout recover. Support still sees repeat charges. Which result belongs in the board update?',[
    'Report the paid rate alongside duplicate charges and unresolved reviews. Give the next check a named owner.',
    'Use the paid rate alone for the board. Reopen the launch question when the monthly refund total lands.',
    'Subtract every support ticket from paid orders. Use the resulting number as the final count of buyers.'],'Separate a recovered purchase from a safe purchase. Report both measures and name the next check.'],
   estimate:['The bank confirms 300 fewer sales. Every ticket carries a $4 fee and $1.50 processing cost. What changed before refunds?',[
    'The platform lost $1,200 in fees and avoided $450 of processing. Contribution fell $750.',
    'The platform lost $750 in fees and saved $450 in processing. Contribution fell $300.',
    'The platform lost $1,200 in fees. Processing rose $450, so contribution fell $1,650.'],'On each lost sale the platform forgoes $4 of fees and avoids $1.50 of processing. The contribution gap is $750.'],
   cohort:['Engineering fixed checkout on older phones. Total conversion rose as newer phones became more common. What earns a wider rollout?',[
    'Compare like devices before and after the change. Verify settled orders and monitor repeat debits.',
    'Treat the total lift as the improvement. Compare the newest phones with the original mixed audience.',
    'Rely on successful checkout among people who received a receipt. It gives the cleanest set of confirmed buyers.'],'The audience mix changed. Compare the same device groups and include buyers whose checkouts failed.'],
   unlogged:['A restored counter now shows 300 more events. Settled sales stayed flat. How do you check the fix?',[
    'Match event IDs to previously settled orders and check for missing or duplicate matches.',
    'Confirm that the recovered event total equals the old gap and book 300 new sales.',
    'Check the average ticket price on new events. An unchanged average confirms recovery.'],'A total can match with both duplicates and gaps. Verify the underlying order IDs.'],
   receipt:['A guest paid and has a valid ticket. The receipt email never arrived. Which action addresses the incident?',[
    'Verify the order privately, resend access and trace the missing receipt. Keep the original payment.',
    'Issue another transaction and reverse the first once the new receipt arrives. It protects the guest’s place.',
    'Close the case when the payment record matches. Use that record as evidence every guest received a receipt.'],'Payment and receipt delivery are separate outcomes. Restore access without creating another payment.'],
   reporting:['Sales asks whether a gap in mobile events proves last week’s campaign failed. What would you send?',[
    'Keep the settled total in the report. Flag attribution as incomplete until Analytics matches the missing events.',
    'Split the missing orders evenly across every channel and publish the final campaign return.',
    'Use recorded events as sales until tracking catches up. The smaller number is the more conservative result.'],'A verified total need not establish channel performance. State which decisions still depend on attribution.'],
   cutoff:['The bank closes its file at 8 PM. Two tickets remain at 7:55. One rep needs five minutes per ticket. What can you promise?',[
    'One completion by 8 PM. Name who owns the second, give a finish estimate and warn the bank now.',
    'Both completions by 8 PM because opening the second ticket before the cutoff counts as review.',
    'Move both tickets to tomorrow. A single open item makes completing the first one pointless.'],'A started task cannot count as a completed review. Make the remaining owner and deadline visible.'],
   rehearsal:['A 30-minute release window includes a five-minute safety check. Rollback prep now takes 27 minutes. What do you recommend?',[
    'Cut at least two minutes of preparation or move the window. Keep the safety check and name who signs off.',
    'Begin immediately and mark the test complete at the window boundary. Review the remaining two minutes later.',
    'Give the check to the same engineer during prep. The two activities can share the last five minutes.'],'The same engineer needs 32 minutes. Preserve the test and change scope, capacity or timing.'],
   queue:['The line is moving faster, but guests needing help still wait twice as long. What should the venue test?',[
    'Give a trained host the private help lane. Measure waits and missed entries in both lanes.',
    'Move exception handling out of the queue count. Keep the current plan while the main line meets its target.',
    'Set a strict time limit on private checks and send unresolved guests to buy another ticket.'],'A better average can hide a worse experience for a smaller group. Include exceptions in the test.'],
   credit:['Joel is presenting a fix that started with Cesarino’s dependency map. How would you handle the handoff?',[
    'Credit the source, let Cesarino explain the dependency and name who approves the next change.',
    'Have Joel present all findings under Product to avoid confusion. Resolve credit after the next launch.',
    'Make Cesarino sign off the technical change since he found the risk. Give Joel the client announcement.'],'Credit the work where it happened. Discovering a risk does not automatically transfer approval authority.'],
   capacity:['An overnight engineer is out. Support needs help with charge reviews during rollback. Which plan is defensible?',[
    'Reserve rollback first. Count remaining review slots before assigning them, then escalate uncovered cases.',
    'Assign the same person to both teams. Count the review slots now and correct staffing if rollback starts.',
    'Remove charge reviews from the shift report until Engineering is staffed again. Keep the existing rollout scope.'],'Count each person’s available minutes once. Identify any work that needs another owner.'],
   payment:['Marcus wants an estimate for Monday. What belongs in the slide?',[
    'Before refunds, 300 fewer settled orders cost $1,200 in fees. I’ll separate that from ticket volume.',
    'The company lost $13,200 in fees. I multiplied missing orders by the price buyers pay.',
    'It’s a logging problem. Leave the forecast as it is until Engineering ships.'],'Only the platform fee belongs in revenue. Check the ledger before changing the forecast.'],
   tracking:['The event counter fell by 300. What will you tell Finance?',[
    'Settled orders held at 1,500. Keep the forecast flat and reconcile the events.',
    'Reduce fees by $1,200. Adjust the forecast back up if the events arrive.',
    'Book a revenue gain when the missing events are restored.'],'Recounting an existing order cannot create revenue.'],
   door:['A guest has paid, but the printed name differs from their ID. What will you do?',[
    'Use a private order-code check with a host and test it with guests. Keep billing names off the sheet.',
    'Print both names for every host to speed up the line. Revisit consent after Friday.',
    'Send the guest through checkout again. Offer to review any second charge on Monday.'],'Keep identity checks private and never push a paid guest through checkout again.'],
   proof:['Alex asks for an all-venue launch based on the faster pilot. What should the board approve?',[
    'Keep the pilot local. Check the paid list, exceptions and wait distribution before expanding.',
    'Expand everywhere while Support compiles the exception report. The average is enough.',
    'Make the launch date public now and let the sponsor decide when to stop.'],'A single queue does not prove readiness across venues.'],
   owner:['Sales asks a host to announce the two-week promise. Who owns the decision?',[
    'Sofia approves external dates. I’ll give Val a time for an update and keep the trial separate.',
    'Vanessa owns the account, so she owns the launch date. Ask Daniel for extra capacity.',
    'Use the test date as the launch date and correct the wording after the event.'],'Client communication and release authority are different responsibilities.'],
   injury:['A second debit appears after a promising conversion lift. What is your first move?',[
    'Pause the affected rollout. Support contacts affected buyers while Daniel traces the debit.',
    'Continue in one more venue to confirm the rate. Follow up with affected guests tomorrow.',
    'Pause reporting and ask the buyer to place a new order. Reconcile the records later.'],'Stop further harm, identify affected buyers and give an owner the recovery task.']
 }
 // Keep the actual questions and button order in the save. Opening a
 // different page or reloading during an interview cannot reroll it.
 function buildPanel(s,mission){
   const p=s.career,shift=mission||s.company,seen=p.recentPrompts||[]
   const seed=Math.abs(Math.trunc(shift.seed||0))
   const domains=['discovery','renewal','access','lineup','shuttle']
   const fieldKey=domains.find(k=>String(mission?.id||'').toLowerCase().includes(k))
   const first=mission?domains:s.variant?['tracking','unlogged','receipt','reporting']:['payment','quality','estimate','cohort']
   const second=mission?['challenge','sampling','interruption','stewardship']:['door','proof','injury','owner','credit','cutoff','rehearsal','queue','capacity']
   const lead=({rush:'queue',refunds:'cutoff',relay:'rehearsal',ledger:'credit',access:'door',outage:'capacity'})[shift.caseId]
   const draw=(pool,salt)=>{
     const fresh=pool.filter(k=>!seen.includes(k))
     const choices=fresh.length?fresh:pool
     return choices[(Math.floor(seed/salt)+p.weeks+p.rank)%choices.length]
   }
   const keys=[fieldKey&&!seen.includes(fieldKey)?fieldKey:draw(first,17),!mission&&lead&&!seen.includes(lead)?lead:draw(second,31)]
   const offsets=[(seed+p.weeks)%3,(Math.floor(seed/37)+p.rank)%3]
   return {step:0,seed:offsets[0],offsets,keys,feedback:[],answers:[],done:false}
 }
 const offsetAt=q=>q.offsets?.[q.step]??(q.seed+q.step*2)%3
 function panel(s){
   const q=s.careerResult.panel,k=q.keys[q.step],a=prompts[k],offset=offsetAt(q)
   return '<div class="oc-panel"><div class="oc-meta">'+G.face(q.step?'sofia':'marcus',50)+'<div><small>Round '+(q.step+1)+' of 2 · '+e(roles[s.career.rank+1])+'</small><h3>'+e(a[0])+'</h3></div></div>'+
   [0,1,2].map(i=>b('interview',q.step+'-'+i,e(a[1][(i+offset)%3]),'cr-choice')).join('')+'<small>Each answer is final. Both rounds count. You can close this meeting and return before starting another week.</small></div>'
 }
 function panelAnswer(s,id){
   const r=s.careerResult,q=r.panel,p=s.career
   if(!new RegExp('^'+q.step+'-[012]$').test(id))return false
   const option=(Number(id.at(-1))+offsetAt(q))%3,k=q.keys[q.step]
   q.answers.push({key:k,option})
   p.recentPrompts=[...(p.recentPrompts||[]),k].slice(-6)
   if(option!==0)q.feedback.push(prompts[k][2])
   q.step++
   if(q.step===1){G.save();G.modal('panel');return false}
   q.done=true
   const success=!q.feedback.length
   if(success){
     p.rank++;p.office.streak=0;r.salary=salaries[p.rank]
     r.title='Promoted to '+roles[p.rank]
     r.story='Sofia announced your promotion. The panel backed both answers. Your next role has a higher bar.'
     Company.award(p,'chair')
     r.offer=(r.met||(r.mission&&r.office?.goal)||p.rep>=75)&&recruitable(p,r.n)?r.salary+14000:0
     if(r.offer)p.lastRecruit=r.n
   }else{
     p.office.streak=Math.max(0,quota(p.rank)-1)
     const rival=currentRival(s)
     r.title=rival.name+' wins the board seat'
     r.story=q.feedback.join(' ')+' Rebuild one qualifying review to try again.'
     r.rivalAfter=p[rival.slot]=limit(rival.score+4)
     if(Number.isFinite(r.rivalBefore))r.rivalChange=r.rivalAfter-r.rivalBefore
     r.rivalry+=' '+rival.name+' gained '+(r.rivalAfter-rival.score)+' from the panel vote.'
   }
   r.office.note=success?'Both panel answers passed. You start the new role next week.':'The panel passed on this application. One credit spent.'
   const h=p.history.at(-1)
   h.title=r.title;h.subtitle=roles[p.rank]+' · 6/6 skills · '+dollars(r.salary);r.subtitle=h.subtitle
   G.record('Interview · '+r.title,r.story);G.cue(success?'win':'alert')
 }
 function profile(s){
   const p=s.career,x=s.crisis,r=s.careerResult
   if(!p)return '<p>Start a new Level 1 run to build a career.</p>'
   const hero='<div class="cr-id">'+G.face('player',64)+'<div><div class="eyebrow">'+(r?.decision==='leave'?'Nightline':'Afterglow')+' · '+(r?.ended?'Final record':'Review '+(p.weeks+(r?0:1)))+'</div><h3>'+e(r?.endTitle||(r?.fired?'Employment ended':roles[p.rank]))+'</h3><span>'+dollars(r?.newPay||salaries[p.rank])+(r?.fired?' / year · former salary':' / year · simulated')+'</span></div></div>'
   const track=(n,label,color)=>'<div class="cr-track"><div><span>'+label+'</span><strong>'+n+'/100</strong></div><div><i style="background:'+color+';width:'+n+'%"></i></div></div>'
   const end=r?.ended,rival=currentRival(s)
   return hero+notice(s)+'<div class="cr-bars">'+track(p.rep,'Your reputation · '+repBand(p.rep),'var(--mint)')+track(rival.score,rival.full+(rival.key==='joel'?' · Strategy':' · rival PM'),'var(--gold)')+track(p.funding,'Company funding',p.funding<35?'var(--coral)':'#a4b6fb')+'</div>'+
    (end?(r.fired?'':'<p>'+e(r.decision==='leave'?'You chose Nightline’s offer. You left Afterglow on your own terms.':r.story)+'</p>'):'<p>One critical incident starts a performance plan. Miss the recovery requirements at your next review and Sofia fires you. Closing a week with $2,000 or less in reserve also ends your employment. Losing a promotion never gets you fired.</p>')+
    social(s,'profile')+budget(s)+criteria(s)+(p.office?'<details><summary>Achievements · '+p.office.earned.length+' earned</summary>'+Company.badges(p.office)+'</details>':'')+
    (x&&!s.story&&s.phase==='play'?standby(s)+(x.ally?'<p>'+first(x.ally)+' is backing you. '+pacts[x.ally][1]+'</p>':''):'')+
    (p.history.length?'<div class="cr-log"><h3>Career record</h3>'+p.history.slice().reverse().map(h=>'<div><span>#'+h.n+'</span><span>'+e(h.title)+'<small>'+e(h.subtitle)+'</small>'+(Number.isFinite(h.reserve)&&Number.isFinite(h.net)?'<small>Reserve '+money(h.reserve)+' · '+move(h.net)+' this week</small>':'')+'</span><b>'+h.rep+'</b></div>').join('')+'</div>':'')+
    (p.alumni?.length?'<details><summary>Past careers</summary>'+p.alumni.map(h=>'<p>'+e(h.title)+' · '+dollars(h.pay)+' · '+h.weeks+' reviews</p>').join('')+'</details>':'')
 }
 const recruitable=(p,n)=>!p.lastRecruit||n-p.lastRecruit>=4
 function offer(s,id){
   const r=s.careerResult
   return id==='leave'?'<p>Accept Nightline’s '+dollars(r.offer)+' salary? This closes your Afterglow career. You keep the review and can start another Level 1 career.</p>'+b('sign','leave','Accept and end this career')+b('profile','','Review my record','btn alt'):
     '<p>Decline the offer and keep building your career at Afterglow? '+(stayGain(s.career)?'Your first decision to stay earns 1 reputation.':'Staying keeps your current reputation.')+' This closes the offer.</p>'+b('sign','stay','Stay with Afterglow')+b('later','','Go back','btn alt')
 }
 // A venue-level operating reserve, separate from payroll and the quarterly
 // corporate forecast. Store the cash balance, even beyond the 0–100 gauge.
 const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
 const move=n=>(n>0?'+':'')+money(n)
 const units=n=>n.toLocaleString('en-US')
 const balance=p=>Number.isFinite(p.reserve)?p.reserve:Math.round((p.funding??62)*10000)/100
 const cashStop=2000
 const rates={fee:4,processing:1.5,operations:3700,match:1,base:1200,target:1500,wait:10,case:12,open:60,day:100,contact:5,promise:150}
 function economics(s,z,met=false,ok=z.ok){
   const a=rates,opening=balance(s.career),paid=z.paid,fees=paid*a.fee
   const eligible=Math.max(0,Math.min(paid,a.target)-a.base)
   const unreconciled=Math.max(0,paid-(z.logged??paid))
   const exposed=ok?0:Math.max(0,a.target-paid)+unreconciled
   const date=s.plan?.handoff,ally=s.crisis?.ally
   const rows=[]
   function line(name,reason,amount){
     rows.push({name,reason,amount:Math.round(amount*100)/100||0})
   }
   line('Platform fees',units(paid)+' paid orders × '+money(a.fee)+' before refunds',fees)
   line('Payment processing',units(paid)+' orders × $1.50',-paid*a.processing)
   line('Venue operations','Fixed weekly service costs',-a.operations)
   // A hire is charged only when approved. A returning team member has
   // no onboarding cost on later shifts. Repeated forecasts remain pure.
   if(Number.isFinite(s.people?.cost)&&s.people.cost>0)line('Onboarding','One-time staffing cost',-s.people.cost)
   line('Investor match',units(eligible)+' orders above 1,200 × $1, capped at $300',eligible*a.match)
   line('Customer retention',z.wait+' min in line × $10 in return offers',-z.wait*a.wait)
   line('Routine follow-up',(z.backlog||0)+' pending cases × $12',-(z.backlog||0)*a.case)
   line('Charge protection',z.open+' open reviews × $60 reserved for buyers',-z.open*a.open)
   if(z.waste)line('Rework',z.waste+' avoidable team-days × $100',-z.waste*a.day)
   if(exposed)line('Emergency outreach',units(exposed)+' failed or unconfirmed orders × $5 after an unsafe dispatch',-exposed*a.contact)
   if(ally)line('Sponsor commitment',first(ally)+(met?' confirmed delivery':' needs a recovery session'),met?0:-a.promise)
   if(date==='commit'||date==='vague')line('Mirage commitment',date==='commit'?'Unapproved date needs a client recovery session':'Unresolved date needs follow-up',date==='commit'?-a.promise:-a.promise/2)
   const net=Math.round(rows.reduce((n,x)=>n+x.amount,0)*100)/100
   const closing=Math.round((opening+net)*100)/100
   return {opening,closing,net,rows,paid,fees,feeDelta:fees-a.target*a.fee,match:eligible*a.match,exposed}
 }
 function budget(s){
   if(!isCareer(s)||s.phase!=='play')return ''
   const p=s.career,opening=balance(p),past=p.history?.at(-1)
   if(s.story)return '<details class="cr-budget"><summary>Funding rules · '+money(opening)+' available</summary><p>Meeting the goal earns $480. Missing it costs $320, or $1,080 if intervention is required. Each missing check costs $180. A permanent hire costs $240 once. Every $100 carried forward is one funding point. If the closing reserve reaches $2,000 or less, the board fires you.</p></details>'
   return '<details class="cr-budget"><summary>Funding rules · '+money(opening)+' available</summary>'+
    '<p><b>Simulated weekly venue budget.</b> '+(Number.isFinite(past?.net)?'Last week moved '+move(past.net)+'. ':'')+'Every $100 is one funding point. Your full balance carries over. At $2,000 or less, the board fires you.</p>'+
    '<dl><dt>Paid orders</dt><dd>Earn $4 before refunds and spend $1.50 on processing per order. Weekly venue operations cost $3,700.</dd>'+
    (Number.isFinite(s.people?.cost)&&s.people.cost>0?'<dt>Onboarding</dt><dd>'+money(s.people.cost)+' for this week’s new hire. No repeat charge next week.</dd>':'')+
    '<dt>Investors</dt><dd>The weekly benchmark is 1,500 orders, or $6,000 in fees. Investors match $1 per paid order above 1,200 up to $300. App clicks never earn a match.</dd>'+
    '<dt>Retention</dt><dd>Each minute of door wait funds four $2.50 return offers. Each routine case left over costs $12. Set aside $60 for each open charge review.</dd>'+
    '<dt>Response</dt><dd>Budget $100 for each avoidable team-day. An unsafe dispatch costs $5 per failed or unconfirmed order for emergency outreach.</dd>'+
    '<dt>Promises</dt><dd>Budget $150 for a broken sponsor agreement and $150 for an unapproved VIP date, or $75 if the date stays unresolved.</dd></dl>'+
    '<p>Example · 1,480 paid orders bring $5,920 in fees and $280 in matching funds. After processing and operations, $280 remains before follow-up and retention costs.</p></details>'
 }
 function account(r){
   const t=r.finance
   if(!t)return ''
   const amount=(label,value,cls='')=>'<div class="cr-money '+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>'
   const row=q=>amount('<b>'+e(q.name)+'</b><small>'+e(q.reason)+'</small>',move(q.amount),q.amount>0?'gain':q.amount<0?'cost':'')
   const meter=t.closing>10000?'The meter stops at 100. Funds above $10,000 stay in reserve.':t.closing<0?'The meter stops at zero. The remaining deficit is shown above.':'Each $100 is one funding point.'
   return '<div class="cr-balance"><div class="eyebrow">'+(r.mission?'Operating':'Venue')+' budget · simulation</div>'+
    amount('Weekly cash flow',move(t.net),t.net>=0?'gain':'cost')+
    '<p>'+money(t.opening)+' opening balance. '+money(t.closing)+(r.ended?' at close.':' carries into next week.')+'</p>'+
    '<details><summary>See the dollar breakdown</summary>'+
    (r.mission?'':'<p>'+units(t.paid)+' paid orders · '+(t.feeDelta?move(t.feeDelta)+' against the $6,000 fee benchmark.':'The $6,000 fee benchmark was met.')+'</p>')+
    amount('Opening reserve',money(t.opening))+t.rows.map(row).join('')+
    amount('Closing reserve',money(t.closing),'total')+
    '<p>'+meter+' The board fires the PM if the closing balance is $2,000 or less.</p></details></div>'
 }

 // All canonical weeks share one employment decision and one promotion ledger.
 // Practice/replay, a second render or a second click never posts a second result.
 function notice(s){
   if(!isCareer(s))return ''
   const p=s.career,r=s.careerResult
   const box=(title,copy,tone='')=>'<aside class="cr-notice '+tone+'" role="status"><strong>'+e(title)+'</strong><p>'+e(copy)+'</p></aside>'
   if(r?.ended){
     if(r.decision==='leave')return box('Career complete · Your decision','You accepted the Nightline offer and resigned from Afterglow.','cr-left')
     return r.fired?box('Game over · You’re fired',r.story,'cr-fired'):''
   }
   let msg=''
   if(p.pip)msg=box('Final warning · Performance plan',(p.warning?'Last review · '+p.warning+' ':'')+'To keep your job, make a safe decision, '+(s.story?'meet the assignment goal':'keep your commitments')+' and demonstrate at least five skills by '+(r?'your next review.':'Friday.'))
   if(balance(p)<4000)msg+=box('Reserve at risk',money(balance(p))+' available. Close above $2,000 to keep your job.')
   return msg
 }
 function settle(s,o,z){
   if(!isCareer(s)||s.story||s.careerResult||s.phase!=='done'||!s.crisis?.pick)return
   const p=s.career,x=s.crisis,api=Plan.sceneAPI,f=api.followup(s),a=x.ally
   const missed=(s.alerts||[]).filter(t=>['missed','unsafe'].includes(t.state)).length
   const met=!!a&&({camila:api.works(s.plan,'care')&&z.open===0&&f.ok,val:f.host&&z.wait<=12,daniel:api.works(s.plan,'triage')&&s.plan.order.slice(0,2).some(id=>id==='triage'||s.plan.custom?.[id]?.effect==='triage')&&z.bugs===0&&s.plan.owner==='daniel'})[a]
   const missedDeal=!!a&&!met
   const critical=!f.ok||o.tone==='risk'||o.ready<4
   const strong=o.ready===6&&o.tone==='strong'&&!missedDeal&&!missed&&z.open===0
   const healed=!critical&&o.ready>=5&&!missed&&!missedDeal&&z.open===0
   const shift=!!s.company,goal=shift&&Company.outcome(s,z)
   const lacking=shift?Company.missing(s):['start a full shift']
   const led=shift?Company.led(s):0
   const alex=s.company?.events.find(v=>v.k==='alex'),answered=!!alex?.answer
   const assigned=x.pick==='delegate',claim=assigned||alex?.id==='claim',corrected=!!(claim&&!answered&&met)
   const shared=!!(corrected||answered&&s.company?.alliance&&strong)
   const credit=answered?(s.company.alliance?(strong?'Alex shares the credit at the all-hands. He’ll remember the deal.':'The pitch fell short. Alex took the heat with you.'):alex.result):
     corrected?first(a)+' corrects the credits slide. Alex shares the rescue with your team.':
     assigned?'Alex lists the rescue under Growth and leaves your name off the slide.':
     !alex?'Alex had no Office decision. The board still compared your record with Growth’s.':
     x.pick==='regular'?'This shift used your earlier staffing plan.':
     x.pick==='skip'?'Alex takes the understaffed shift to Marcus.':
     alex.id==='claim'?'Growth put the rescue under Alex’s name. The board heard his version.':
     alex.id==='test'?'Alex questions your release checks in front of Sofia.':'Alex asks for your role. Sofia compares the results of both teams.'
   const why=[!f.ok?'Your Friday order left the release unsafe.':'',z.open?z.open+' duplicate charge review'+(z.open===1?'':'s')+' remained open.':'',
     missedDeal?'You missed your commitment to '+first(a)+'.':'',missed?'An urgent reply was still unresolved.':'',
     o.ready<5?'You demonstrated '+o.ready+' of six skills.':''].filter(Boolean)
   return post(s,o,{
     critical,strong,healed,shift,goal,lacking,led,answered,assigned,shared,corrected,claim,present:!!alex,
     reason:why.join(' ')||o.verdict||'Sofia intervened in the release.',
     title:shift?Company.scenario(s)[0]:'the operating plan',rivalry:(assigned?'You assigned Alex the relief shift and the presentation. ':'')+credit,
     finance:economics(s,z,met,f.ok),missed,met,missedDeal,a,z,x,
     history:{variant:s.variant,vip:s.plan.handoff,wait:z.wait,open:z.open,ally:a,deal:a?pacts[a][0]:'',met,pick:x.pick}
   })
 }
 function mission(s,o){
   if(!isCareer(s)||!s.story||s.phase!=='done')return
   if(s.careerResult)return s.careerResult
   const p=s.career
   officeLedger(p)
   const title=String(o.title),critical=!!o.critical,goal=!!o.goal
   const led=Math.max(0,Math.floor(o.led||0)),lacking=[...new Set(o.missing||[])]
   if(!led&&!lacking.length)lacking.push('lead a decision')
   const rival=contender(p,o.rivalKey||s.story.team?.rivalKey)
   const present=s.roster?.[rival.key]!=='quiet',claim=present&&!!o.rival,answered=claim&&!!o.answered
   const opening=balance(p),net=Math.round(o.net*100)/100
   if(!Number.isFinite(net)||!Number.isInteger(o.ready)||o.ready<0||o.ready>6)throw Error('An assignment needs a valid skill count and budget.')
   const finance={opening,net,closing:Math.round((opening+net)*100)/100,rows:[{name:title,amount:net,reason:String(o.budgetReason||'Net change from this assignment.')}]}
   const reason=String(o.reason||'').trim()||(o.ready<5?'You demonstrated '+o.ready+' of six skills.':critical?'The assignment required intervention.':'The agreed recovery work was incomplete.')
   const rivalry=answered?rival.name+' shared credit. You opened the meeting and Sofia assessed your evidence.':
     claim?rival.name+' took the floor unchallenged. '+rival.team+' received the visibility.':
     present?rival.name+' filed his own update. Your responsibility for this assignment stays with you.':
     rival.name+' was off duty. His standing stayed unchanged.'
   return post(s,o,{
     title,critical,strong:!critical&&o.ready===6,healed:!critical&&o.ready>=5&&!!o.healed,shift:true,goal,lacking,led,claim,present,answered,
     assigned:false,corrected:false,shared:false,reason,rivalry,finance,history:{mission:title,met:false,ally:'',pick:'mission',rivalKey:rival.key}
   })
 }
 function post(s,o,d){
   const {critical,strong,healed,shift,goal,lacking,led,answered,assigned,shared,corrected,present,claim,reason,rivalry,finance,
     missed=0,met=false,missedDeal=false,a,z={},x={}}=d
   const p=s.career,office=p.office,n=p.weeks+1,field=!!d.history.mission
   const before=p.rep,oldRank=p.rank,oldFunds=p.funding,wasPip=!!p.pip
   const postResult=settlePost(s,d)
   if(postResult){d.history.social=postResult;delete s.socialDraft}
   const lostReserve=finance.closing<=cashStop
   const qualify=!!(shift&&strong&&goal&&led>=1&&!lacking.length&&!wasPip&&!lostReserve)
   const reasons=[]
   const add=(points,why)=>{if(points)reasons.push({points,why})}
   if(postResult?.rep)add(postResult.rep,postResult.name+' · '+s.career.audience?.last)
   if(critical)add(-6,'The release or review needed intervention.')
   else if(qualify)add(reviewGain(p),'Qualifying review as '+roles[p.rank]+'.')
   else if(wasPip&&healed&&!lostReserve)add(1,'Sofia restored your release responsibilities.')
   else if(strong&&goal&&led>0&&!lostReserve&&p.rep<[50,62,71,80,89][p.rank])add(1,'Safe leadership helped rebuild confidence in your current role.')
   if(shift&&!goal)add(-2,'You missed the operating goal for '+d.title+'.')
   if(missedDeal)add(-3,first(a)+' had to explain a broken agreement.')
   if(qualify&&met&&!p.endorsements?.includes(a)){
     p.endorsements??=[]
     p.endorsements.push(a)
     add(1,first(a)+' endorsed a qualifying review for the first time.')
   }
   add(-Math.min(3,missed),'Unresolved time-sensitive requests.')
   if(z.open)add(-Math.min(3,z.open),z.open+' duplicate charge review'+(z.open===1?' remains':'s remain')+' open.')
   if(z.waste)add(-Math.min(2,z.waste),z.waste+' team-days went to avoidable work.')
   if(x.pick==='skip')add(-2,'You left the door short-staffed.')
   if(shift){
     if(!field&&strong&&s.company.events.some(e=>e.id==='lead'&&e.answer))add(1,'You led a strong pitch with verified bank evidence.')
     if(assigned&&!answered&&!corrected)add(-3,'You gave the rescue to Growth without defending your contribution.')
     office.streak=critical?0:qualify?Math.min(quota(p.rank),office.streak+1):Math.max(0,office.streak-1)
   }
   const raw=before+reasons.reduce((sum,item)=>sum+item.points,0)
   p.rep=limit(raw)
   add(p.rep-raw,raw>100?'Reputation ceiling of 100.':'Reputation floor of zero.')
   const rival=contender(p,d.history.rivalKey),rivalBefore=rival.score
   const visibility=claim&&!corrected?3:2
   const rivalMove=answered?(strong?(shared?1:-2):1):assigned?(corrected?4:10):!present?0:
     Math.min(visibility,Math.max(0,bars[p.rank]-rivalBefore))
   const rivalAfter=p[rival.slot]=limit(rivalBefore+rivalMove)
   const rivalChange=rivalAfter-rivalBefore
   p.reserve=finance.closing
   p.funding=limit(p.reserve/100)
   const interview=qualify&&p.rank<4&&office.streak>=quota(p.rank)&&p.rep>=bars[p.rank]&&(p.rep>rivalAfter||p.rep===rivalAfter&&answered)
   let title,story,exit=''
   if(lostReserve){
     exit='reserve';title='Fired · Reserve limit breached'
     story='Sofia ended your employment after the reserve fell from '+money(finance.opening)+' to '+money(finance.closing)+'. The board requires a closing balance above $2,000. Review the largest costs in the budget below.'
   }else if(wasPip&&!healed){
     exit='performance';title='Fired · Recovery plan missed'
     story='Sofia ended your employment after your final warning. '+(p.warning?'Previous review · '+p.warning+' ':'')+'This week · '+reason
   }else if(critical){
     title='On a performance plan';p.pip=true;p.warning=reason
     story='Sofia will review your recovery at the end of the next assignment. Missing that review’s requirements will get you fired.'
   }else if(wasPip&&healed){
     title='Back in the room';p.pip=false;delete p.warning
     story='Sofia restores your responsibilities. You kept the recovery plan on track and closed the urgent issues.'
   }else if(interview){
     title='Shortlisted for '+roles[p.rank+1]
     story='You earned a seat at the promotion panel. Take the interview below before starting another week.'
   }else if(qualify&&p.rank<4&&office.streak<quota(p.rank)){
     title='Building a promotion case'
     story='Your field work stood up to review. Keep proving you can run the shift under different conditions.'
   }else if(qualify&&p.rank===4){
     title='A seat at the table';story='The executive team gives you the lead at the next funding presentation.'
   }else if(qualify&&p.rank<4&&p.rep<bars[p.rank]){
     title='Building board confidence'
     story='You have enough review credits. Earn '+(bars[p.rank]-p.rep)+' more reputation to reach the '+roles[p.rank+1]+' shortlist.'
   }else if(p.rep<=rivalAfter&&present){
     title=rival.name+' gets the spotlight';story=rival.team+' edged your proposal in the board review. Sofia asks for a clearer account of what changed for customers.'
   }else{
     title='Another shot at the lead';story='You keep the account. Sofia wants a stronger case for promotion at your next review.'
   }
   p.weeks=n
   const ended=!!exit
   const nextPay=salaries[p.rank], outside=!ended&&!interview&&qualify&&p.rank>0&&n%4===0&&p.rep>=80&&recruitable(p,n)?nextPay+14000:0
   if(outside)p.lastRecruit=n
   const summary=roles[p.rank]+' · '+o.ready+'/6 skills · '+dollars(nextPay)
   const h={n,title,subtitle:summary,project:o.id,...d.history,rep:p.rep,net:finance.net,reserve:finance.closing,exit}
   p.history=[...p.history,h].slice(-12)
   const r=s.careerResult={...h,finance,[rival.key]:{assigned,answered,corrected,shared},rivalKey:rival.key,rivalry,rivalChange,rivalBefore,rivalAfter,oldRank,salary:nextPay,prevPay:salaries[oldRank],before,oldFunds,story,strong,reasons,offer:outside,ended,fired:ended,decision:''}
   if(shift){
     const note=ended?'No promotion credit. ':qualify?'This week qualified. ':wasPip?'Recovery review · promotion credits resume next week. ':!strong?'Meet all six skills and resolve the risks and commitments. ':''
     r.office={goal,qualify,led,missing:lacking,note:(p.rank===4?'Director track. ':office.streak+' / '+quota(p.rank)+' promotion credits. ')+note+'You led '+led+' decision'+(led===1?'':'s')+'. '+(lacking.length?'Next time, '+lacking.join(', ')+'.':'')}
     if(interview)r.panel=buildPanel(s,field?o:null)
     if(!field)Company.remember(s,r,z,wasPip&&healed&&!ended)
     else{
       office.lastGoal=null
       if(wasPip&&healed&&!ended)Company.award(p,'recovery')
     }
   }
   G.record('Career review '+n,title+' · '+summary)
   return r
 }
 function card(s){
   const r=s.careerResult,p=s.career
   if(!r||!isCareer(s))return ''
   const rival=currentRival(s)
   const signed=r.decision==='stay'?'You turned down Nightline. '+stayLine(r):r.decision==='leave'?'You accepted the offer. Your Afterglow career is complete.':''
   const change=(after,before)=>after+' <small>('+sign(Number((after-before).toFixed(3)))+')</small>'
   return (typeof Campaign==='undefined'?'':Campaign.invitation(s))+'<section class="cr-result">'+notice(s)+'<div class="cr-result-head"><div><div class="eyebrow">Friday · 9:15 PM &nbsp; / &nbsp; Review '+p.weeks+'</div><h2>'+e(r.endTitle||r.title)+'</h2></div>'+b('profile','',ic('award')+' Career record','btn ghost')+'</div>'+
    (r.fired?'':'<p>'+e(signed||r.story)+'</p>')+'<div class="cr-stats"><div>'+(r.fired?'Former salary':'Annual pay')+'<strong>'+dollars(r.newPay||r.salary)+'</strong></div><div>Reputation<strong>'+change(p.rep,r.before)+'</strong></div><div>Funding<strong>'+change(p.funding,r.oldFunds)+'</strong></div></div>'+
    (r.social?'<section class="cr-inset"><div class="eyebrow">Afterglow social · Friday receipt</div><p>'+e(r.social.receipt)+'</p></section>':'')+account(r)+'<div class="cr-memo">'+G.face(rival.key,44)+'<div><strong>'+rival.full+' · '+rival.score+'/100'+(Number.isFinite(r.rivalBefore)?' ('+sign(rival.score-r.rivalBefore)+')':'')+'</strong><p>'+e(r.rivalry)+'</p></div></div>'+
    (r.ally?'<div class="cr-memo">'+G.face(r.ally,42)+'<div><strong>'+first(r.ally)+' · '+(r.met?'Backed you':'Withdrew support')+'</strong><p>'+pacts[r.ally][1]+'</p></div></div>':'')+
    '<details><summary>How your reputation changed</summary><p class="cr-opening">Opening standing · '+r.before+'</p>'+(r.reasons.length?'':'<p>Your standing held steady.</p>')+r.reasons.map(u=>'<p><b>'+sign(u.points)+'</b> &nbsp; '+e(u.why)+'</p>').join('')+(r.loyalty&&!r.stayPosted?'<p><b>+'+r.loyalty+'</b> &nbsp; You turned down the offer.</p>':'')+'<p class="cr-closing">Closing standing · '+p.rep+'</p><p class="muted">Reputation and funding stay between 0 and 100. Career events never change your skill scores.</p></details>'+
    (r.mission&&r.office?'<section class="cr-inset"><div class="eyebrow">'+e(r.mission)+'</div><h3>'+(r.office.goal?'Assignment goal met':'Assignment goal missed')+'</h3><p>'+e(r.office.note)+'</p></section>':s.company?Company.recap(s,r):'')+
    (r.panel?.done?'<details class="cr-panel-feedback"><summary>What the panel heard</summary>'+r.panel.answers.map(item=>{
      const q=prompts[item.key]
      return q?'<p><b>'+e(q[0])+'</b></p><p>You chose “'+e(q[1][item.option])+'”</p><p class="muted">'+(item.option?'Reconsider · ':'Supported · ')+e(q[2])+'</p>':''
    }).join('')+'</details>':'')+
    (r.panel&&!r.panel.done?b('panel','',r.panel.step?'Resume promotion interview':'Take promotion interview'):'')+
    (r.offer&&!signed?'<div class="cr-offer"><div class="eyebrow">Private · Nightline Talent</div><h3>“We can offer '+dollars(r.offer)+'.”</h3><p>Lead ticketing at a rival. Accepting closes this career. Starting a new week lets the offer expire.</p><div class="row wrap">'+b('offer','leave','Review offer')+b('offer','stay','Stay at Afterglow','btn alt')+'</div></div>':'')+'</section>'
 }
 function impact(s,o){
   if(!o||!Array.isArray(o.rows))return ''
   const x=s.crisis
   return '<section class="cr-impact"><div class="eyebrow">Mirage · closing report</div><h2>What your sprint bought</h2><p>'+e(o.summary)+'</p>'+
    '<div class="cr-stats"><div>Door wait<strong>'+o.wait+' min</strong></div><div>Open charges<strong>'+o.open+'</strong></div><div>Urgent bugs<strong>'+o.bugs+'</strong></div></div>'+
    '<details><summary>Trace the trade-offs</summary>'+(x?.pick?'<p><b>'+slots[x.pick][0]+'</b> '+slots[x.pick][2]+'</p>':'')+
    Object.values(s.city?.visits||{}).map(v=>'<p><b>'+e(v.title||'Site visit')+'</b> '+e(v.done?v.detail:'Left unfinished.')+'</p>').join('')+
    o.rows.map(r=>'<p><b>'+e(r.title)+'</b> '+e(r.detail)+'</p>').join('')+'</details></section>'
 }
 function lines(s,z){
   const r=s.careerResult
   return [...(z?['','CLOSING REPORT',z.summary,...z.rows.map(q=>q.title+' · '+q.detail)]:[]),...(r&&isCareer(s)?['','CAREER · SIMULATION',r.endTitle||r.title,r.decision==='leave'?'You accepted Nightline’s offer.':r.story,r.rivalry,...(r.social?[r.social.receipt]:[]),'Reputation '+s.career.rep+' / 100 · Company funding '+s.career.funding+' / 100',...(r.finance?[r.mission?'OPERATING BUDGET · SIMULATION':'VENUE BUDGET · SIMULATION','Opening reserve '+money(r.finance.opening),...r.finance.rows.map(q=>q.name+' · '+move(q.amount)+' · '+q.reason),'Weekly change '+move(r.finance.net)+' · Closing reserve '+money(r.finance.closing)]:[]),...r.reasons.map(q=>sign(q.points)+' · '+q.why),...(r.loyalty&&!r.stayPosted?['+'+r.loyalty+' · Stayed with Afterglow']:[]),...(r.decision?['Offer · '+r.decision]:[])]:[])]
 }
 return {social,budget,economics,panel,init,inherit,mission,notice,returnLine,badge,clock,alert,standby,unstaffed,desk,profile,offer,select,settle,card,impact,lines}
})()
