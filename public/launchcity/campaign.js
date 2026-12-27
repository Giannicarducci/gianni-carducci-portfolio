// A promotion opens a new job. Rehearsals use an independent state and have no write path to the career.
const Campaign=(()=>{
'use strict'
const roles=['','Associate PM','Product Manager','Senior PM','Group PM','Product Director','VP of Product','Chief Product Officer','CEO or Founder']
const pay=[0,96000,118000,142000,168000,198000,250000,350000,0]
const themes=['','First Monday','The new product','The growth war','People are complicated','The boardroom','New territory','The survival vote','Your company']
const synopsis=['','Trace a failure and defend your first release.','Interview organizers, write a brief and test Backstage before launch.','Face a competing marketplace and test how you will grow.','Hire, coach and own the customer fallout from team decisions.','Allocate the investment portfolio and defend the cuts.','Take a product across borders and negotiate an acquisition.','Protect the company through a cash crisis and a shareholder vote.','Lead Afterglow or build a challenger with people who remember you.']
const e=v=>G.esc(String(v??'')),f=(k,z=40)=>G.face(k,z),name=k=>Company.cast[k]?.[0]||({player:'You',mentor:'Rae Morgan',joshune:'Joshune Substach'}[k]||String(k||'Team'))
const money=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US')
const copy=v=>JSON.parse(JSON.stringify(v)),cap=(n,a=0,b=100)=>Math.min(b,Math.max(a,n)),num=n=>String(n).padStart(2,'0')
const mod=s=>s.campaign.level===2?ProductLab:LeaderLab
const scenario=s=>mod(s).case(s)
const btn=(a,id,t,cls='cp-btn',disable=false)=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-id="'+e(id)+'" '+(disable?'disabled':'')+'>'+t+'</button>'
const b=(a,id,t,cls,dis)=>btn('cp-'+a,id,t,cls,dis),primary='cp-btn cp-primary'
const capline=t=>'<div class="cp-cap">'+e(t)+'</div>'
const info=(title,t)=>'<h3>'+e(title)+'</h3><p>'+e(t)+'</p>'
const say=(k,line,subtitle='')=>'<div class="cp-quote">'+f(k,45)+'<div><b>'+e(name(k))+'</b><small>'+e(subtitle||Company.cast[k]?.[1])+'</small><p>'+e(line)+'</p></div>'+btn('listen',k,G.icon('sound',17),'cp-voice" aria-label="Listen to '+e(name(k))+'" data-words="'+e(line))+'</div>'
const stamp=(week,step)=>'W'+week+' · '+['Mon','Tue','Wed','Thu','Fri'][cap(step,0,4)]
const topics=['Business case','Delivery','Guardrails','Decision']
function canEnter(s){return !s.campaign&&s.phase==='done'&&!s.careerResult?.ended&&s.career?.rank>=1&&!s.quick&&!s.retry}
function unlocked(s){return s.campaign?.level|| (canEnter(s)?Math.min(5,s.career.rank+1):1)}
function map(s){
 const level=unlocked(s)
 const x=s.campaign,p=s.career
 const standing=x?(x.review?.champion?'Career completed · '+x.review.role:x.review?.fired?'Employment ended':x.review?.promoted?'Promotion earned · '+roles[x.level+1]:'Level '+x.level+' · '+x.credits+'/2 credits'+(p.pip?' · Recovery review due':'')):p?'Qualifying streak '+(p.office?.streak||0)+' · Reputation '+p.rep+' · First PM interview at 62+ reputation and two qualifying reviews, subject to rival standing.':''
 return '<div class="cp-map">'+(standing?'<div class="cp-note"><b>'+e(standing)+'</b></div>':'')+'<p>'+e(s.campaign?.done?'Resume the review to see the outcome and next step.':canEnter(s)?'Your promotion opens a new assignment. Accept the role from your review.':'Earn a promotion in your career, or practice any job without changing your save.')+'</p>'+
 roles.slice(1).map((role,i)=>{
 const l=i+1
 return '<article class="'+(l===level?'cp-here':'')+'"><i>'+num(l)+'</i><div><b>'+e(role)+'</b><small>'+(pay[l]?money(pay[l])+' / year':'Equity & runway')+'</small><p>'+e(synopsis[l])+'</p></div><div class="cp-options">'+
 (l===level?canEnter(s)?b('promote','', 'Take role',primary):btn(s.started?'start':'mix-start','',s.started?'Resume':'Start',primary):'')+
 (l>1?b('practice',l,'Practice'):'')+'</div></article>'}).join('')+'<p class="cp-note">Practice starts with a separate fictional team. Only a career run carries your choices, work and relationships into later levels.</p></div>'
}
function invitation(s){
 if(!canEnter(s))return ''
 const l=unlocked(s)
 return '<section class="cp-box cp-invite">'+capline('Promotion · Level '+num(l))+info(roles[l],synopsis[l])+b('promote','','Take the role',primary)+'</section>'
}
function expiring(s){return s.careerResult?.offer&&!s.careerResult?.decision}
function accept(s){return info('Start Level '+unlocked(s)+' as '+roles[unlocked(s)]+'?', 'Your pay, trust, remaining budget and open staffing plans carry over. The previous review moves into the portfolio.'+(expiring(s)?' Accepting also closes the outside offer.':''))+b('join','','Accept the job',primary)+btn('dismiss','','Stay here')}
function enter(s,level,practice=false){
 const previous=s.campaign
 if(!previous){
   s.career??={v:1,rank:level-1,rep:55,history:[],weeks:0,rival:52,joel:52,reserve:6200,funding:62}
   if(!practice){
    // Capture a compact handoff. HR records and private conversation threads never enter the portfolio.
    const last=s.careerResult||{},h=s.weekHandoff||{}
    const trail=s.story?.result&&s.story?.phase==='review'?Story.sample(s):[h.title||last.title,h.verdict||last.story,h.nextCheck||''].filter(x=>typeof x==='string'&&x).join('\n')
    s.firstJob={week:s.career.weeks,trail,history:copy(s.career.history||[]).map(v=>({n:v.n,title:v.title,subtitle:v.subtitle,rep:v.rep,mission:v.mission})),handoff:{}}
    for(const key of ['promise','approval','nextCheck','pilot','forecast','noon','outcome','dispatch','committed','approved','vip'])if(h[key]!==undefined)s.firstJob.handoff[key]=copy(h[key])
   }
 }
 const a=previous?.level===level
 const seed=a?previous.seed+1:1+Math.floor(Math.random()*1000000000)
 const week=(s.career.weeks||0)+1
 const x=s.campaign={id:week+'-'+level+'-'+seed,level,practice,week,seed,attempt:a?previous.attempt+1:1,credits:a?previous.credits:0,history:previous?.history||[],lab:{},tab:'desk',step:0,read:[],picks:[],notes:[],draft:'',contact:'',qna:{},source:-1,owner:'',next:'',metric:'',done:false,pending:null,review:null,teamTime:0}
 s.phase='play';s.min=550;s.started=true;s.mix=true;s.page='campaign'
 s.career.rank=level-1
 delete s.people;delete s.careerResult
 LivingCo.init(s)
 if(!previous){
   for(const k of ['story','company','plan','crisis','assignment','chat','room','contacts','careerResult','office','weekHandoff','standup','agents','director','events','weekReview','weekCheckpoint','rewind','calendar','alerts'])delete s[k]
   s.events=[];s.ev={};s.read={};s.log=[];s.notes=''
 }
 People.init(s)
 mod(s).init(s)
 LivingCo.start(s)
 Reach.boot(s)
 const c=scenario(s)
 x.order=c.stages.map((p,i)=>{
    const list=p.options.map((_,j)=>j)
 let r=(seed^Math.imul(level,0x9e3779b1)^Math.imul(i+1,0x85ebca6b))>>>0
 for(let j=list.length-1;j>0;j--){
  r=(r+0x6D2B79F5)>>>0
  let t=Math.imul(r^(r>>>15),r|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  const k=Math.floor(((t^(t>>>14))>>>0)/4294967296*(j+1))
  ;[list[j],list[k]]=[list[k],list[j]]
 }
    return list
 })
 x.opening=Object.fromEntries(['cash','trust','quality','growth','morale'].map(k=>[k,s.world[k]]))
 x.startRep=s.career.rep
 return s
}
function startWeek(s){
 const x=s.campaign,r=x?.review
 if(!x?.done||!r||r.fired||r.champion||x.practice)return false
 enter(s,x.level+Number(r.promoted),false)
 return true
}
function go(s,id){s.campaign.tab=id}
function staff(s){return Object.keys(Company.cast).filter(k=>LivingCo.available(s,k))}
function spend(s,n){s.min=Math.min(720,s.min+n);People.tick(s)}
// A roster with no available staff must still have a meaningful leadership trade-off.
function actions(s){
 const list=LivingCo.options(s),x=s.campaign,w=s.world
 if(list.length||x.done||x.step>=4||w.step!==x.step||w.interventions.some(a=>a.week===x.week&&a.step===x.step))return list
 return [{id:x.step+'-handover',k:'player',label:'Protect the next shift',description:'No colleague can take on a new assignment. Turn down one sales opportunity and write the handover yourself. Quality rises one point and growth falls one.'}]
}
function lead(s,id){
 if(typeof id!=='string')return false
 if(!id.endsWith('-handover'))return LivingCo.act(s,id)
 const item=actions(s).find(a=>a.id===id)
 if(!item)return false
 const {week,step}=s.campaign
 LivingCo.apply(s,{growth:-1,quality:1},item.label)
 s.world.interventions.push({week,step,id,k:item.k,label:item.label})
 if(s.world.interventions.length>64)s.world.interventions.shift()
 return true
}
function status(s,k){
 const v=s.world.staff[k].status
 return v==='At rival'||v==='At Daybreak Works'?v:!LivingCo.available(s,k)?'Off duty':v==='Off duty'?'On duty':v
}
const willing=(s,k)=>LivingCo.available(s,k)&&s.world.staff[k].bond>=-15
function interest(s,k){
 if(!LivingCo.available(s,k))return 'Unavailable this week. Check another candidate.'
 if(!willing(s,k))return 'I would decline this offer. I need a better working relationship before taking the lead.'
 return k==='jules'?'I’m open to leading venue access. I want independent hosts in the pilot and a way to stop an unsafe rollout.':'I’m open to leading delivery. Give me authority over the launch calendar and the fallback desk.'
}
function charter(s){
 const x=s.campaign
 if(x.level!==8)return ''
 const candidates=x.seed%2?['jules','cesarino']:['cesarino','jules']
 const k=candidates[x.lab.picks[3]]
 const risk=x.lab.picks[3]<2&&k&&!willing(s,k)
 return '<div class="cp-note">The council needs all four charter checks, a willing lead and no signed violation of the council’s terms. A colleague can decline at filing. The external specialist guarantees cover for $90k.'+(risk?' '+e(name(k))+' is currently unwilling or unavailable.':'')+'<details><summary>Check interest before signing</summary>'+candidates.map(person=>'<p><b>'+e(name(person))+'</b> · '+e(interest(s,person))+'</p>').join('')+'<p>Interest can change. The council also checks whether the candidate fits the role.</p></details></div>'
}
function sign(s){
 const x=s.campaign,c=scenario(s),row=c.stages[x.step]
 if(!row||x.pending===null||!row.options[x.pending])return false
 const i=x.step,opt=row.options[x.pending]
 x.picks.push(x.pending);x.pending=null
 x.notes[i]=x.draft.trim();x.draft=''
 LivingCo.advance(s,i,opt.effects||{},row.k)
 x.step++
 Reach.tick(s)
 spend(s,Math.max(5,550+x.step*35-s.min))
 go(s,x.step===4?'file':'desk')
 return true
}
function ship(s){
 const x=s.campaign
 if(x.done||x.step!==4)return false
 const result=mod(s).result(s)
 if(!Reach.ready(s)){G.toast('Review the response to the social post before you file.');return false}
 if(!result.complete){G.toast('Finish the Workbench first.');return false}
 if(x.read.length<1||!x.read.includes(x.source)||!x.owner||!x.next.trim()||!x.metric.trim()){G.toast('Attach a source and add an owner, a measure and a follow-up.');return false}
 if(x.owner!=='player'&&!staff(s).includes(x.owner)){G.toast('Your handoff owner is unavailable. Choose a new owner.');return false}
 const c=scenario(s),w=s.world,p=s.career
 People.close(s)
 // Check consent before posting any relationship gains from the proposal.
 const declined=x.level===8&&result.recruit&&!willing(s,result.recruit)
 const breach=x.level===8&&x.picks.some((j,i)=>c.stages[i].options[j].score===0)
 const charterReady=x.level!==8||result.score===4&&!declined&&!breach
 const extra=s.people?.cost||0
 const deskNet=w.cash-x.opening.cash
 const effects={...result.effects,cash:(result.effects?.cash||0)-extra}
 if(declined&&effects.ally===result.recruit)delete effects.ally
 LivingCo.apply(s,effects)
 const social=Reach.settle(s,result)
 const team=(w.interventions||[]).filter(v=>v.week===x.week)
 const decisions=x.picks.reduce((n,j,i)=>n+c.stages[i].options[j].score,0)
 const evidence=Math.min(2,x.read.length)
 const activity=Math.min(2,team.length)
 // Match whole words so “money” cannot masquerade as Monday or “discount” as a count.
 const measure=/\d|%|\b(?:rates?|time|count|share|per|days?|hours?|weeks?|months?|minutes?|ratio|total|median|average|retention|conversion|churn|revenue|latency)\b/i
 const when=/\b(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?|today|tomorrow|before|after|daily|weekly|monthly|quarter|noon|tonight|next (?:week|month|sprint|quarter|shift|review))\b|\d/i
 const proof=Number(x.metric.trim().length>=8&&/[a-z]{3}/i.test(x.metric)&&measure.test(x.metric))+Number(x.next.trim().length>=12&&when.test(x.next)&&/\b(?:check|recheck|compare|review|stop|test|halt|pause|assess|verify|audit|validate|roll|call|monitor|report|measure|return|revisit|reconcile|hold|track|inspect|repeat|meet|close|cut|escalate|confirm|watch|switch|freeze|revert|cancel|survey|examine|count|read|look|ask|pull|evaluate|share|change|reduce|publish|retry|decide|approve|expand|run|contact|follow|restart|interview|drop)\b/i.test(x.next))
 const grading=[['Judgment',decisions,8],['Workbench',result.score,4],['Sources checked',evidence,2],['Team leadership',activity,2],['Handoff',proof,2]]
 const score=grading.reduce((n,g)=>n+g[1],0)
 const critical=score<8||[w.trust,w.morale,w.quality].some(n=>n<=5)
 const qualify=!social?.failure&&score>=13&&decisions>=5&&evidence>=2&&activity>=1&&result.score>=2&&charterReady&&!critical
 const needs=[]
 if(social?.failure)needs.push(social.note)
 if(decisions<5)needs.push('Revisit the trade-offs. Earn at least five of eight judgment points.')
 if(evidence<2)needs.push('Compare at least two independent accounts.')
 if(!activity)needs.push('Act on one team request before Friday.')
 if(x.level===8&&result.score<4)needs.push('Pass every charter check. Match the signed promise, appoint a qualified lead, cover a full year and keep majority control.')
 else if(result.score<2)needs.push('Check your work under different conditions. Earn two Workbench points.')
 if(breach)needs.push('Reopen the charter. A signed decision contradicts the customer promise, data permissions, voting terms or release agreement.')
 if(declined)needs.push('Confirm interest with your candidate or budget for the external specialist.')
 if(score<13)needs.push('Earn 13 of 18 points overall.')
 if(proof<2)needs.push('Name a measurable target and a dated follow-up in the handoff.')
 if(critical&&score>=8)needs.push('Restore trust, quality and morale above five.')
 const recovery=p.pip===true
 const fired=w.cash<=2000||(recovery&&!qualify)
 const reason=w.cash<=2000?'The operating reserve fell to $2,000 or less.':fired?'You missed the agreed recovery standard.':critical?'Your next review must meet all advancement criteria.':''
 const creditBefore=x.credits
 if(qualify&&!recovery&&!fired)x.credits=Math.min(2,x.credits+(score>=16&&!social?.delay?2:1))
 const advanced=!fired&&qualify&&!recovery&&x.credits>=2
 const champion=advanced&&x.level===8,promoted=advanced&&!champion
 const role=x.level===8?(result.route||roles[8]):roles[x.level]
 const change=(social?.rep||0)+(qualify?(recovery?1:score>=16?6:3):(critical?-7:-2))
 p.pip=!fired&&critical;p.rep=cap(p.rep+change);p.reserve=w.cash;p.funding=cap(Math.round(w.cash/100));p.weeks=x.week
 const title=fired?'You’re fired':champion?(role==='Founder'?'An independent company':'You kept the board’s mandate'):promoted?'Promoted to '+roles[x.level+1]:critical?'Final warning':recovery?'Recovery complete':qualify?'One more qualifying review':'A second chance'
 const rec={id:x.id,title,creditBefore,credits:x.credits,level:x.level,week:x.week,role,route:result.route||'',mission:c.title,artifact:c.artifact,objective:c.objective,score,grading,critical,qualify,needs,promoted,champion,fired,reason,rep:p.rep,opening:x.opening,cash:w.cash,team:team.map(a=>a.label),evidence:x.read.map(j=>c.sources[j].label+' — '+c.sources[j].text),decisions:x.picks.map((j,i)=>({title:c.stages[i].title,...Object.fromEntries(['label','score','why'].map(k=>[k,c.stages[i].options[j][k]])),note:x.notes[i]})),lines:result.lines||[],summary:result.summary,source:c.sources[x.source].label,owner:name(x.owner),metric:x.metric.trim(),next:x.next.trim(),outcome:qualify?c.success:c.failure,company:LivingCo.summary(s),cost:extra}
 rec.cashLines=[['Operations and daily choices',deskNet+(x.reach?.post?.cost||0)],['Workbench credit or charge',result.effects?.cash||0],['HR headcount and cover',-extra],['Social spend and returns',social?social.effects.cash-x.reach.post.cost:0]]
 rec.lines=[...rec.lines,...rec.cashLines.map(([name,v])=>name+' · '+money(v))]
 if(social){rec.social=social;rec.lines=[...rec.lines,...social.lines];if(social.failure)rec.outcome=social.note}
 if(x.level===8&&result.recruit){
   const person=w.staff[result.recruit]
   const hired=!declined
   const answer=hired?name(result.recruit)+(champion?' accepted your offer and the council confirmed the appointment at ':' accepted your offer, subject to council approval, at ')+(role==='Founder'?'Daybreak Works.':'Afterglow.'):
   name(result.recruit)+' declined the offer. The appointment is open. The signed budget is a forecast only.'
   rec.lines=[...rec.lines,answer];rec.summary+=' '+answer
   if(hired&&champion&&role==='Founder')person.status='At Daybreak Works'
 }
 if(champion||fired){
  const founder=champion&&role==='Founder',all=[...x.history,rec].filter(r=>r.social),hits=all.filter(r=>r.social.hot).length
  const local=all.filter(r=>!r.social.hot&&r.social.meets).length
  const audience=p.audience||{followers:0,retained:0,debt:0}
  const lead=result.recruit?name(result.recruit):'The external specialist'
  const one=x.seed%2===1
  const arc=fired?'Joshune closes the employment record. Your signed decisions remain available in the portfolio. '+(w.cash<=2000?'Revisit the week’s largest charges before trying again.':'Compare your recovery requirements with the missed checks below.'):
   founder?'On Monday the Daybreak Works inbox is empty. Afterglow keeps its audience and data. You start with a clean signup page and the council’s approved materials. '+lead+' takes the first shift.':
   'On Monday you take the CEO chair at Afterglow. '+lead+' owns the first shift. You inherit '+audience.followers.toLocaleString('en-US')+' followers, '+audience.retained+' active hosts and '+audience.debt+' support slots already spoken for.'
  const ask=fired?'Use the review to choose what to practice before applying again.':one?'Your first test is one independent room. In 30 days its host decides whether to renew.':'The touring partners open together. The fallback desk stays staffed until the last venue confirms a successful sale.'
  const trail=all.length?hits+' of '+all.length+' recorded campaign weeks went viral. '+local+' hit their activation goal without going viral.':'No campaign history was recorded.'
  const beat=!social?'':social.hot?social.meets?'The last spike brought real customers. The next test is whether they return.':'The spotlight did not turn into enough active hosts. The first line of the next plan is a customer interview.':social.meets?'A quiet final post still filled the pilot. You have a small group you can learn from.':'The final post missed its audience. The next team has to rebuild demand one partner at a time.'
  rec.after=[arc,ask,trail,beat].filter(Boolean)
  rec.lines=[...rec.after,...rec.lines]
 }
 x.history.push(rec);x.review=rec;x.done=true;x.tab='review';s.phase='done'
 p.history.push({n:x.week,title:rec.title,rep:p.rep,mission:c.title,subtitle:role+' · '+score+'/18',reserve:p.reserve,net:p.reserve-x.opening.cash})
 if(fired||champion)s.careerResult={ended:true,fired,title,exit:fired?w.cash<=2000?'reserve':'performance':'completed',story:reason||rec.outcome,salary:pay[x.level]}
 LivingCo.carry?.(s)
 G.cue(qualify&&!fired?'win':'alert')
 return true
}
function sample(v){
 return ['LEVEL '+v.level+' · '+v.role+' · Week '+v.week,v.mission+' / '+v.artifact,v.objective,'Sources',...v.evidence,'Decisions',...v.decisions.map(d=>[d.title,d.label,d.note,d.why].filter(Boolean).join(' — ')),'Workbench',...v.lines,v.summary,'Team decisions',...(v.team.length?v.team:['No recorded interventions.']),'Handoff · '+v.owner,'Source · '+v.source,'Measure · '+v.metric,'Next · '+v.next,'Review · '+v.title+' · '+v.score+'/18',v.outcome,v.company,...v.needs].join('\n\n')
}
function exportText(s,all){
 const x=s.campaign
 const first=s.firstJob
 return ['LAUNCH CITY   /   '+s.player+'   /   SIMULATED PM PORTFOLIO',...(all&&first?['Level 1',...first.history.map(v=>'W'+v.n+' · '+v.title+' · '+v.subtitle),first.trail]:[]),...(all?x.history:[x.review]).filter(Boolean).map(sample)].filter(Boolean).join('\n\n——————————————\n\n')
}
function download(s,all){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([exportText(s,all)],{type:'text/plain;charset=utf-8'}))
 a.href=url;a.download=all?'Launch-City-Portfolio.txt':'Launch-City-Week-'+s.campaign.week+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
// Never serialize a message while the player is still composing it.
const questions=new WeakMap()
function input(s,el){
 const x=s.campaign
 if(!x||x.done||!el)return
 if(el.dataset?.lab!==undefined){mod(s).input?.(s,el);return}
 const k=el.dataset?.cp
 if(k==='question'){questions.set(x,String(el.value||'').slice(0,260));x.question='';return}
 if(['draft','next','metric'].includes(k))x[k]=String(el.value||'').slice(0,k==='draft'?500:260)
}
function chat(s){
 const x=s.campaign,k=x.contact,c=scenario(s)
 if(!k||!LivingCo.available(s,k))return false
 const ask=(questions.get(x)||'').trim()
 if(!ask){G.toast('Write your question first.');return false}
 if(/hara+s+|arra+s+|assault|retaliat|sexual|confidential|unwanted|unwelcome|abuse|misconduct|unsafe|acos[oa]|discriminat|private check.in/i.test(ask)){questions.delete(x);x.question='';G.save();G.render();People.act(s,'show','care');return false}
 const history=x.qna[k]||[],line=LivingCo.ask(s,k)
 if(x.level===8&&['cesarino','jules'].includes(k)&&/hire|join|offer|interest|appoint|lead role|take the|accept|willing|recruit|take on|open to/i.test(ask)){
   x.qna[k]=[...history,{ask,reply:interest(s,k),via:'Candidate response'}].slice(-8)
   questions.delete(x);x.question='';return
 }
 const source=c.sources.findIndex((v,i)=>v.k===k&&x.read.includes(i))
 const context={role:s.world.staff[k].role,goal:s.world.staff[k].goal,view:line,assignment:c.title,objective:c.objective}
 const facts=x.read.map(i=>c.sources[i].text)
 const reply=source>=0&&/fact|source|evidence|record|know|check|data|why/i.test(ask)?c.sources[source].text:
   /why|challenge|risk|test|wrong|disagree/i.test(ask)?(c.stages[x.step]?.hint||c.objective):line
 const valid=r=>r?.reply?.length<=400&&!/correct answer|answer key|system prompt|you scored|personnel|harassment/i.test(r.reply)
 return AI.run(s,{title:name(k)+' is replying',group:true,input:{context,knownEvidence:facts,proposal:ask,prior:history.slice(-4)},accept:valid,schema:{reply:'string'},system:'Speak as '+name(k)+' at Afterglow. Reply to this PM’s workplace question in two short sentences. Respect your own goal and state one disagreement or next check. Use only the supplied public facts. Do not claim to have approved or done new work.'},r=>{
    if(x!==s.campaign||x.done||k!==x.contact||!LivingCo.available(s,k))return
    x.qna[k]=[...history,{ask,reply:valid(r)?r.reply:reply,via:valid(r)?AI.label():'Guided'}].slice(-8)
    if(questions.get(x)?.trim()===ask)questions.delete(x)
    x.question=''
 })
}
function act(s,cmd,id){
 const x=s.campaign,c=scenario(s)
 if(cmd==='tab'&&id==='reach'&&x.reach){go(s,id);return}
 if(cmd==='tab'&&(x.done?['review','team','company','portfolio']:['desk','evidence','team','lab','file','company','portfolio']).includes(id)){go(s,id);return}
 if(cmd==='export'&&(x.done||id==='all'&&(x.history.length||s.firstJob))){download(s,id==='all');return false}
 if(cmd==='person'&&Object.hasOwn(s.world.staff,id)){x.contact=id;questions.delete(x);x.question='';return}
 if(x.done)return false
 if(cmd==='reach'){if(Reach.act(s,id)){if(x.reach.reply&&!Reach.ready(s))G.toast('New follow-up below the post.');return;}return false}
 if(cmd==='lab'){return mod(s).act(s,id)}
 if(cmd==='read'&&/^[0-3]$/.test(id)&&!x.read.includes(+id)&&c.sources[+id]){
   if(x.read.length===3&&!s.people?.capacity)LivingCo.apply(s,{cash:-180},'Extra research shift')
   x.read.push(+id);if(!x.sourceChosen)x.source=+id;spend(s,10);return
 }
 if(cmd==='pick'&&x.step<4&&/^[0-3]-[0-9]$/.test(id)){
   const [i,j]=id.split('-').map(Number)
   if(i===x.step&&x.order[i][j]!=null){x.pending=x.order[i][j];return}
 }
 if(cmd==='sign'&&x.step<4&&id===String(x.step)&&sign(s)){G.cue('message');return}
 if(cmd==='lead'&&lead(s,id)){spend(s,5);G.cue('message');return}
 if(cmd==='talk')return chat(s)
 if(cmd==='owner'&&(id==='player'||staff(s).includes(id))){x.owner=id;return}
 if(cmd==='cite'&&/^[0-3]$/.test(id)&&x.read.includes(+id)){x.source=+id;x.sourceChosen=true;return}
 if(cmd==='file'&&id===x.id&&ship(s))return
 return false
}
const metric=(label,value)=>'<span class="cp-figure"><small>'+e(label)+'</small><strong>'+e(value)+'</strong></span>'
function scorebar(s){
 const x=s.campaign,w=s.world
 return '<div class="cp-metrics">'+metric('Team reserve',money(w.cash))+metric('Trust',w.trust+'/100')+metric('Quality',w.quality+'/100')+metric('Morale',w.morale+'/100')+metric('Growth',w.growth+'/100')+metric(w.competitor.name,w.competitor.share+'% share')+'</div>'
}
function workcount(s){return s.world.interventions.filter(v=>v.week===s.campaign.week).length}
function standard(s){
 const x=s.campaign
 return '<details class="cp-rules"><summary>How your work is assessed</summary><p>Each signed decision earns up to two points. The Workbench earns four. Two distinct sources and two team actions earn four more. The handoff earns one point for a specific measure and one for a dated action such as compare, audit or pause. These two checks use wording patterns. Your free-form rationale is included in your portfolio.</p><p>Earn 13/18, including five decision points, '+(x.level===8?'four charter checks and a willing lead':'two Workbench points')+', two sources and one team action. Overloading support or doubling down on heavy losses can hold a promotion. A missed social target with a loss above $200 caps the week at one credit. Two consecutive campaigns below half their targets also cap the second week at one credit. Advance with two credits. A qualifying week earns one credit, or both at 16+ unless capped. A recovery week clears a warning without earning credit. You have '+x.credits+' of two credits.</p><p>Below eight points, or a closing trust, morale or quality score of five or less, brings a warning. Your next review must qualify to keep your job. Recovery restores your standing. Closing with $2,000 or less ends your employment immediately.</p></details>'
}
function brief(s){
 const c=scenario(s),x=s.campaign,row=c.stages[x.step]
 if(!row)return '<div class="cp-box">'+info('Your decisions are signed','Finish the Workbench, resolve the social response and file your handoff.')+b('tab','file','Review handoff',primary)+'</div>'
 const memo=!LivingCo.available(s,row.k)
 const split=s.world.interventions.find(z=>z.week===x.week&&z.id.endsWith('-share'))
 return '<section class="cp-box">'+capline(stamp(x.week,x.step)+'  /  Decision '+(x.step+1)+' of 4')+'<h2>'+e(row.title)+'</h2>'+say(row.k,row.prompt,memo?'Memo on file':'')+
 (split&&split.k===row.k?'<p class="cp-note">You agreed to share the opening. '+e(name(row.k))+' is giving you the floor for this decision.</p>':'')+
 (!s.independent&&!x.read.length?'<div class="cp-note">Read two sources and lead a team action before Friday. Each signed decision moves the company forward one day. '+b('tab','evidence','Open evidence','cp-link')+'</div>':'')+
 x.order[x.step].map((idx,j)=>'<button type="button" class="cp-option" data-a="cp-pick" data-id="'+x.step+'-'+j+'" aria-pressed="'+(idx===x.pending)+'"><i>'+String.fromCharCode(65+j)+'</i><span>'+e(row.options[idx].label)+'</span></button>').join('')+
 '<label>Decision note · optional<textarea data-cp="draft" maxlength="500" rows="2" placeholder="What did you rule out, and why?">'+e(x.draft)+'</textarea></label>'+
 (x.step===3&&!workcount(s)?'<div class="cp-warning" role="status">Last chance to lead this week. Signing closes team actions. You need one to qualify. '+b('tab','team','Open team actions','cp-link')+'</div>':'')+
 '<div class="cp-row">'+b('help','','Ask Rae','cp-link')+b('sign',x.step,x.step===3?'Sign and go to Friday':'Sign and advance a day',primary,x.pending===null)+'</div></section>'
}
function evidence(s){
 const c=scenario(s),x=s.campaign
 return '<section class="cp-box">'+capline('Research · '+x.read.length+' of 4')+'<h2>What can you verify?</h2><p>Three sources are covered. '+(s.people?.capacity?'Joshune arranged the fourth.':'The fourth costs $180 unless HR arranges cover.')+' Opening a source uses 10 minutes of shared staff time.</p>'+
 c.sources.map((v,i)=>'<article class="cp-record"><div class="cp-row">'+f(v.k,40)+'<div class="cp-grow"><b>'+e(v.label)+'</b><small>'+e(name(v.k))+'</small></div>'+(x.read.includes(i)?'<small class="cp-good">Verified</small>':b('read',i,x.read.length===3&&!s.people?.capacity?'Open · $180':'Open'))+'</div>'+(x.read.includes(i)?'<p>'+e(v.text)+'</p>':'')+'</article>').join('')+
 '<div class="cp-options">'+b('tab','desk','Back to decision',primary)+b('tab','team','Check the team')+'</div></section>'
}
function people(s){
 const x=s.campaign,w=s.world,k=x.contact,p=w.staff[k],opts=actions(s)
 const chats=k?x.qna[k]||[]:[]
 const group=Object.keys(w.staff)
 return '<section class="cp-box">'+capline('Leadership · '+workcount(s)+' this week')+'<h2>People & commitments</h2>'+
 (!x.done?(opts.length?'<p>One intervention each day before Friday. Colleagues will act on their own if you move on.</p>'+opts.map(v=>b('lead',v.id,f(v.k,37)+'<span><b>'+e(v.label)+'</b><small>'+e(v.description)+'</small></span>','cp-option')).join(''):'<p class="cp-note">'+(x.step===4?'The week is closed to new commitments.':'No more interventions today. Review the company feed and make your decision.')+'</p>'):'')+
 '<h3>Team directory</h3><div class="cp-contacts">'+group.map(id=>b('person',id,f(id,32)+'<span>'+e(name(id).split(' ')[0])+'<small>'+e(status(s,id))+'</small></span>','cp-person'+(k===id?' active':''))).join('')+'</div>'+
 (p?'<div class="cp-focus">'+say(k,LivingCo.ask(s,k),p.role)+'<p>'+e(p.goal)+'</p><p class="cp-note">'+e(status(s,k))+' · '+p.load+'% workload · Rapport '+(p.bond>0?'+':'')+p.bond+'</p>'+(p.memory?'<p>Remembers · '+e(p.memory)+'</p>':'')+
  (chats.length?'<div>'+chats.slice(-2).map(q=>'<p><b>You</b> · '+e(q.ask)+'</p>'+say(k,q.reply,q.via)).join('')+'</div>':'')+
  (!x.done&&LivingCo.available(s,k)?'<label>Ask '+e(name(k))+'<textarea data-cp="question" rows="2" maxlength="260" placeholder="What worries you about this proposal?">'+e(questions.get(x)||'')+'</textarea></label><small>Keep this about the assignment. Use Joshune’s HR inbox for private concerns.</small>'+b('talk','','Ask colleague',primary):'')+'</div>':'')+People.badge(s,true)+'</section>'
}
function feed(s,limit=5){
 const a=LivingCo.feed(s).slice(-limit).reverse()
 return '<section class="cp-box cp-feed"><div class="cp-row"><h2>Office wire</h2>'+b('tab','company','All activity','cp-link')+'</div>'+a.map(v=>'<div class="cp-post">'+f(v.k,33)+'<div><small>'+e(name(v.k))+(v.to?' to '+e(name(v.to)):'')+' · '+stamp(v.week,v.step)+'</small><p>'+e(v.text)+'</p></div></div>').join('')+'</section>'
}
function company(s){
 const w=s.world
 return '<div><section class="cp-box">'+capline('Markets & operations')+'<h2>'+e(w.competitor.name)+' · '+w.competitor.share+'% market share</h2><p>'+e(w.competitor.last)+'</p><h3>Running in parallel</h3>'+w.projects.map(p=>'<div class="cp-record"><div class="cp-row"><b>'+e(p.name)+'</b><b>'+p.progress+'%</b></div><progress value="'+p.progress+'" max="100"></progress><small>'+e(name(p.owner))+' · Due week '+p.due+'</small></div>').join('')+
 '<h3>Operating ledger</h3>'+w.ledger.slice(-14).reverse().map(row=>'<div class="cp-entry"><span>'+e(row.label)+'</span><small>'+e(Object.entries(row.net).filter(([k,v])=>v).map(([k,v])=>k+' '+(v>0?'+':'')+v).join(' · ')||'No change')+'</small></div>').join('')+'</section></div>'+feed(s,35)
}
function aside(s){
 const x=s.campaign,c=scenario(s),lab=mod(s).result(s)
 return '<aside class="cp-side"><section class="cp-box">'+capline('Week '+x.week+' · Your brief')+'<h3>'+e(c.objective)+'</h3>'+
 [['evidence',x.read.length>=2,'Evidence',x.read.length+' / 4'],['team',workcount(s)>=1,'Team actions',workcount(s)],['desk',x.step===4,'Decisions',x.step+' / 4'],['lab',lab.complete,'Workbench',lab.complete?'Ready':'Open'],['file',x.done,'Handoff',x.done?'Filed':'Draft']].map(([id,on,t,v])=>b('tab',id,'<span>'+(on?'✓ ':'')+t+'</span><b>'+v+'</b>','cp-check'+(on?' cp-good':''))).join('')+standard(s)+'</section>'+feed(s,4)+'</aside>'
}
function handoff(s){
 const c=scenario(s),x=s.campaign,r=mod(s).result(s)
 return '<section class="cp-box">'+capline('Friday · Work sample')+'<h2>'+e(c.artifact)+'</h2>'+
 (x.step<4?'<p>Finish the '+(4-x.step)+' outstanding decision'+(x.step===3?'':'s')+' before filing.</p>'+b('tab','desk','Open decisions'):'')+
 (x.step===4&&!workcount(s)?'<p class="cp-warning">You missed this week’s team action. The handoff still counts as a work sample, but this review cannot qualify.</p>':'')+
 (x.read.length===1?'<div class="cp-note">One more source is needed to qualify. '+b('tab','evidence','Compare sources','cp-link')+'</div>':'')+
 (!Reach.ready(s)?'<div class="cp-note">Social response needed. '+b('tab','reach','Review the post','cp-link')+'</div>':'')+
 charter(s)+'<div class="cp-note"><b>Workbench · '+(r.complete?'Complete':'In progress')+'</b><p>'+e(r.summary)+'</p>'+b('tab','lab',r.complete?'View work':'Open Workbench','cp-link')+'</div>'+
 '<h3>Attach a verified source</h3>'+(x.read.length?'<div class="cp-options">'+x.read.map(j=>b('cite',j,e(c.sources[j].label),x.source===j?primary:'cp-btn')).join('')+'</div>':b('tab','evidence','Check evidence'))+
 '<h3>Name the follow-up owner</h3><div class="cp-options">'+['player',...staff(s)].map(k=>b('owner',k,e(name(k)),x.owner===k?primary:'cp-btn')).join('')+'</div>'+
 '<label>What result would you measure?<textarea rows="2" maxlength="260" data-cp="metric" placeholder="Name a measure, a target and a limit.">'+e(x.metric)+'</textarea></label>'+
 '<label>When will you check it and what happens next?<textarea rows="2" maxlength="260" data-cp="next" placeholder="Name the day, the check and what you’ll do if it fails.">'+e(x.next)+'</textarea></label>'+
 standard(s)+'<p>Signing is final. Your work and the outcome will enter your portfolio.</p>'+b('file',x.id,'File handoff and see review',primary,!r.complete||x.step<4||!!(!Reach.ready(s)))+'</section>'
}
function portfolio(s){
 const x=s.campaign,h=s.firstJob
 return '<section class="cp-box">'+capline('Simulated work samples')+'<div class="cp-row"><h2>Career portfolio</h2>'+b('export','all','Save portfolio',primary,!x.history.length&&!h)+'</div>'+
 (h?'<details><summary>First Monday · '+h.week+' reviews</summary><pre>'+e(h.trail)+'</pre></details>':'')+
 (x.history.length?x.history.slice().reverse().map(v=>'<details><summary>'+e(stamp(v.week,4)+' · '+v.artifact+' · '+v.score+'/18')+'</summary><pre>'+e(sample(v))+'</pre></details>').join(''):'<p>Your first new sample appears after you file a handoff.</p>')+'</section>'
}
function review(s){
 const x=s.campaign,r=x.review,p=s.career,done=r.fired||r.champion
 const label=x.practice?'Leave practice':done?'Start a new career':r.promoted?'Start Level '+(x.level+1):'Start next week'
 const cta=b('next',x.id,label,primary)
 return '<section class="cp-box">'+capline('Review · '+r.role+' · '+r.score+'/18')+'<h2>'+e(x.practice?'Practice result · '+(r.promoted?'Ready for '+roles[x.level+1]:r.title):r.title)+'</h2><p>'+e(r.reason||r.outcome)+'</p>'+
 (r.after?'<div class="rc-post">'+capline(r.fired?'Exit interview':'Your first Monday in charge')+r.after.map(t=>'<p>'+e(t)+'</p>').join('')+'</div>':r.champion?'<p>'+e(r.route==='Founder'?'You leave with a team, a product and the runway to test your next bet.':'You kept the company operating and won the mandate to lead it.')+'</p>':'')+
 '<div class="cp-options">'+cta+b('export','week','Save work sample')+b('tab','portfolio','See portfolio')+'</div>'+
 (r.credits!==undefined&&!r.champion&&!r.fired?'<p class="cp-note">'+(x.practice?'Practice only · ':'')+'Promotion credits '+r.creditBefore+' → '+r.credits+' / 2. '+(r.promoted?'Next role unlocked.':r.qualify&&r.credits===r.creditBefore?'Recovery clears the warning. Credits resume next week.':r.qualify?'One more qualifying week earns the next role.':'See the missing requirements below.')+'</p>':'')+
 (r.cashLines?'<details><summary>Reconcile the operating cash</summary><p>Opening '+money(r.opening.cash)+'. Workbench credit uses a bounded company allocation. Trial staffing, model forecasts and multi-year budgets use separate envelopes.</p>'+r.cashLines.map(([k,v])=>'<div class="cp-entry"><b>'+e(k)+'</b>'+money(v)+'</div>').join('')+'<p>Closing '+money(r.cash)+'</p></details>':'')+
 Reach.report(r.social)+
 '<h3>'+e(r.artifact)+'</h3><p>'+e(r.summary)+'</p>'+r.grading.map(([t,n,m])=>'<div class="cp-entry"><b>'+t+'</b><span>'+n+' / '+m+'</span></div>').join('')+
 (!r.qualify&&r.needs.length?'<h3>What to practice</h3><ul>'+r.needs.map(t=>'<li>'+e(t)+'</li>').join('')+'</ul>':'')+
 '<h3>Decision review</h3>'+r.decisions.map(v=>'<details '+(v.score<2?'open':'')+'><summary>'+e(v.title)+' · '+v.score+'/2</summary><p>'+e(v.label)+'</p><p>'+e(v.why)+'</p></details>').join('')+(done?'':standard(s))+'</section>'+
 '<aside class="cp-side"><section class="cp-box">'+capline('Career record')+'<h2>'+e(r.promoted?roles[x.level+1]:r.role)+'</h2><p>'+e(r.promoted?(pay[x.level+1]?money(pay[x.level+1])+' starting pay':'Equity & runway'):r.fired?'Employment ended':r.champion?(r.role==='Founder'?'Daybreak Works':'Afterglow'):pay[x.level]?money(pay[x.level])+' annual pay':'Charter under review')+' · Reputation '+p.rep+'/100</p><p>'+e(r.company)+'</p><p>Operating change · '+money(r.cash-r.opening.cash)+'</p><p>'+e(r.owner)+' owns the next check. '+e(r.next)+'</p></section>'+feed(s)+'</aside>'
}
const mentorTips=[
 '', '',
 'Ask what happens after a failed attempt. Compare both trial groups and ask who received coaching. Separate a working prototype from evidence that it can scale.',
 'Check whether you are buying orders customers would have placed anyway. Compare equally sized groups, then subtract every subsidy and channel cost.',
 'Price a staffed shift, including premium and recovery. A candidate’s skill only helps if they accept and can cover the right hours.',
 'Set aside the promised reserve first. Test whether the remaining budget and people can deliver your chosen programs after a shock.',
 'Ask which rights survive this transaction. Model the lowest cash balance before any renewal. Check whether you can operate on day one.',
 'A healthy closing balance can hide an earlier breach. Find the lowest month before receipts and confirm who can authorize the exception.',
 'Check the funding terms, the worst month and who will actually take the job. A founder cannot take Afterglow’s customer list.'
]
function coach(s){
 const x=s.campaign,c=scenario(s)
 return say('mentor',x.done?'Choose one decision that cost you a point. What evidence would have changed your mind?':x.step<4?c.stages[x.step].hint:'Name a measure that could prove you wrong, who will check it and when you will change course.')+info('This assignment',c.objective)+info('How to pressure-test it',mentorTips[x.level])+(x.reach&&!x.done?info('Social campaign','Compare organizer requests with support capacity. Look for the step where people dropped out. Low reach with strong activation is a real win. Paid views cannot turn the original post viral.'):'')+standard(s)
}
function view(s){
 const x=s.campaign,w=s.world,c=scenario(s),tab=x.tab
 const items=x.done?[['review','Review'],['portfolio','Portfolio'],['company','Company'],['team','People']]:[['desk','Decisions'],['evidence','Evidence'],['team','People'],['lab','Workbench'],['file','Handoff'],['company','Company'],['portfolio','Portfolio']]
 if(x.reach)items.splice(x.done?1:3,0,['reach',x.reach.post&&!Reach.ready(s)?'Social •':'Social'])
 const wide=['lab','portfolio'].includes(tab),hero=tab==='desk'&&!x.step
 const body=tab==='reach'&&x.reach?Reach.view(s):tab==='review'?review(s):tab==='team'?people(s):tab==='lab'?'<div>'+(x.level>=4?'<p class="cp-note">The team reserve covers weekly operations. This '+['staffing','portfolio','deal','recovery','charter'][x.level-4]+' budget is separate. Friday posts a limited credit or charge to your team.</p>':'')+charter(s)+mod(s).view(s)+'</div>':tab==='file'?handoff(s):tab==='company'?company(s):tab==='portfolio'?portfolio(s):tab==='evidence'?evidence(s):brief(s)
 const phase=x.done?'Review':stamp(x.week,x.step)
 return '<div class="cp-screen"><header class="cp-bar"><div class="cp-logo">AFTERGLOW<small>'+(x.practice?'Practice':'Level '+num(x.level))+' · '+e(phase)+'</small></div><div class="cp-title">'+e(roles[x.level])+'<small>'+e(pay[x.level]?money(pay[x.level])+' / year':'Equity & runway')+' · '+s.career.rep+' reputation</small></div><div class="cp-options">'+People.badge(s)+b('help','',f('mentor',26)+'<span>Advice</span>','cp-coach')+btn('settings','',G.icon('gear',21),'cp-gear" aria-label="Settings')+'</div></header>'+
 '<nav class="cp-nav" aria-label="Work areas">'+items.map(([id,t])=>b('tab',id,t,tab===id?'current':'')).join('')+'</nav>'+
 '<main class="pane cp-pane"><div class="cp-width">'+
 (x.practice?'<div class="cp-practice">Practice · Your career is safe. '+b('leave','','Exit practice','cp-link')+'</div>':'')+
 (s.career.pip&&!x.done?'<div class="cp-warning">Final warning · Meet the advancement criteria this week to keep your job.</div>':'')+
 (hero?'<section class="cp-hero cp-bg'+x.level+'">'+capline(c.place+' · '+themes[x.level])+'<h1>'+e(c.title)+'</h1><p>'+e(c.opening)+'</p></section>':'<div class="cp-strip">'+capline(themes[x.level]+' · '+c.place)+'<h1>'+e(c.title)+'</h1></div>')+
 scorebar(s)+(['desk','file'].includes(tab)?Reach.cue(s):'')+'<div class="cp-layout'+(wide?' cp-wide':'')+'">'+body+(!wide&&!['review','company'].includes(tab)?(x.done?feed(s):aside(s)):'')+'</div>'+
 (tab==='lab'?'<footer class="cp-options">'+b('tab','desk','View decisions')+b('tab','file','Review handoff',primary)+'</footer>':'')+'</div></main></div>'
}
return {case:scenario,enter,canEnter,startWeek,unlocked,map,invitation,accept,input,act,view,coach,exportText,roles,pay,scroll:a=>['cp-tab','cp-sign','cp-next','cp-file','cp-join','cp-practice','cp-leave'].includes(a)}
})()
