// The assignment, private evidence and shuffled option orders survive reloads.
// Only the player chooses a diagnosis, authorizes the plan and handles Friday.
const Story=(()=>{
'use strict'
const e=x=>G.esc(String(x??'')),face=(k,z)=>G.face(k,z),name=k=>Company.cast[k]?.[0]||'You'
const family=s=>Assignments.find(f=>f.id===s.story.id),truth=s=>family(s).paths[s.story.cause]
const speaker=(k,line)=>'<button type="button" class="st-say" aria-label="Listen to '+e(name(k))+'" data-a="listen" data-id="'+k+'" data-words="'+e(line)+'">'+G.icon('sound',16)+'</button>'
const b=(cmd,id,txt,css='btn alt',disabled=false)=>'<button type="button" class="'+css+'" data-a="story-'+cmd+'" data-id="'+e(id)+'" '+(disabled?'disabled':'')+'>'+txt+'</button>'
const btn=(a,txt,css='btn ghost')=>'<button type="button" data-a="'+a+'" class="'+css+'">'+txt+'</button>'
const label=t=>'<div class="st-cap">'+e(t)+'</div>'
const fmt=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:0}).format(n)
const fields=['cause','move','metric']
function shuffle(items){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x
 }
 return a
}
function draw(s){
 if(s.assignment)return
 const r=s.rotation??={bag:[],roots:{},last:'',pressures:{},scopes:[]}
 if(!r.bag.length){
  r.bag=shuffle([...Assignments.map(v=>v.id),'checkout'])
  if(r.bag[0]===(r.last||'checkout'))r.bag.push(r.bag.shift())
 }
 const id=r.last=r.bag.shift()
 const a=s.assignment={id,week:(s.career?.weeks||0)+1,seed:1+Math.floor(Math.random()*2147483646)}
 if(id==='checkout')return
 if(!r.roots[id]?.length)r.roots[id]=shuffle([0,1,2])
 if(!r.pressures[id]?.length)r.pressures[id]=shuffle([0,1])
 if(!r.scopes.length)r.scopes=shuffle([0,1,2])
 a.cause=r.roots[id].shift();a.curve=r.pressures[id].shift();a.scope=r.scopes.shift()
 a.order=Object.fromEntries([...fields,'scope','friday'].map(key=>[key,shuffle([0,1,2])]))
 restore(s)
}
function restore(s){
 if(!s.assignment||s.assignment.id==='checkout')return
 s.story={...JSON.parse(JSON.stringify(s.assignment)),phase:'investigate',tab:'records',read:[],note:'',extra:0,pick:{},contact:''}
}
function init(s){s.page='story';Initiative.init(s)}
function spend(s,n){
 if(n<0||s.min+n>720||s.story.phase!=='investigate')return false
 for(let i=0;i<n;i+=5){s.min+=5;People.tick(s);Initiative.advance(s,s.min)}
 return true
}
// Same decision principles, different operational constraints and fallbacks.
const rollouts={
 discovery:[
  'One venue can split its audience and switch the listing back in five minutes. The others cannot tell us who saw which version yet.',
  'A fan can save a show through any of our guides. They all read the same listing. Everyone tested the update and can roll it back together.',
  'Tonight’s listings are the only copy. A bad edit would erase saved shows. We have a test copy coming in the morning.'],
 renewal:[
  'One organizer agreed to trial the new renewal process alongside the signed agreements. Nobody else has agreed to change yet.',
  'All six rooms use the same agreement register. They tested the new process and a joint rollback. Mixing old and new entries could bill the same room twice.',
  'Finance cannot restore the signed agreements if we overwrite them. The current process still works. A verified backup is due tomorrow.'],
 access:[
  'One site has a paid rehearsal group, a trained host and an accessible fallback. The other sites still need their walkthroughs.',
  'Guests move between sites with one pass. If procedures differ, someone could be turned away. Every site has rehearsed the change and the accessible fallback.',
  'Tonight’s staff have yet to practice an accessible fallback. The current staffed route remains open. We can run a closed rehearsal tomorrow.'],
 lineup:[
  'One promoter can test the new schedule workflow in isolation and restore the last approved lineup. The others haven’t rehearsed it.',
  'All stages publish into one artist schedule. A partial change can double-book an artist. Everyone passed the same rehearsal and rollback test.',
  'We cannot recover the signed lineup if a live edit fails. Production can keep using its approved sheet until a safe test tomorrow.'],
 shuttle:[
  'One operator can test our new process with a standby van and restore the old manifest. Our other operators have no backup tonight.',
  'Operators share a single seat pool. Running two versions would let them assign the same seat twice. Everyone has rehearsed a joint update and rollback.',
  'A failed update could wipe the only copy of tonight’s passenger list. Keep the staffed desk and standby rides available. We have a test roster tomorrow.']
}
const whyScope=['Use one reversible pilot before involving unprepared partners.','Keep the shared process consistent. Everyone has tested a way back.','Protect the existing service until a test proves the fallback works.']
const releases=['Run a monitored pilot with one partner.','Switch all partners together with a joint check.','Keep the existing process and test offline first.']
function choices(s,key){
 const f=family(s),x=s.story
 if(key==='scope')return releases
 if(key==='friday')return f.curve[x.curve].choices
 return f.paths.map(p=>key==='move'?name(p.owner)+' · '+p.move:p[key])
}
function selected(s,k){return choices(s,k)[s.story.pick[k]]}
function selectBox(s,k,title){
 const x=s.story,v=choices(s,k)
 return '<section class="st-picks"><h3>'+e(title)+'</h3>'+x.order[k].map((i,j)=>{
  const on=i===x.pick[k]
  return '<button class="st-pick" data-a="story-pick" data-id="'+k+'-'+j+'" aria-pressed="'+on+'"><span>'+(on?'✓':String.fromCharCode(j+65))+'</span>'+e(v[i])+'</button>'
 }).join('')+'</section>'
}
function gap(s){
 const n=Initiative.effects(s).led,rank=s.career.rank,x=s.story
 const list=[]
 if(n<(rank>=2?2:1))list.push(rank>=2?'lead two team decisions':'lead one team decision')
 if(rank>=2&&!s.independent)list.push('use Independent mode next week')
 if(rank>=3&&x.read.length<4)list.push('check all four records')
 return list
}
function goalText(s){
 const g=gap(s)
 return '<div class="st-hint"><b>For promotion credit</b> · Show all six skills, choose a safe rollout and meet the operating goal. '+e(g.length?'Still needed — '+g.join(', ')+'.':'Leadership requirements met.')+'</div>'
}
function settle(s){
 const x=s.story,f=family(s),p=truth(s),c=f.curve[x.curve],a=x.pick,team=Initiative.effects(s)
 const safe=a.scope===x.scope,friday=a.friday===0,fix=a.move===x.cause
 const grades=[
  [x.read.includes(0),'Understand the people affected','Start with '+f.sources[0].label.toLowerCase()+'. '+p.records[0]],
  [x.read.length>=2,'Check a second source','Compare two independent records before settling on a cause.'],
  [a.cause===x.cause,'Find the cause',p.explain],
  [fix,'Choose the intervention',name(p.owner)+' · '+p.move],
  [a.metric===x.cause,'Measure the result',p.metric],
  [friday,'Handle Friday’s pressure',c.why]
 ]
 const ready=grades.filter(v=>v[0]).length,critical=!safe||!friday||!fix||ready<4
 const goal=safe&&friday&&fix&&a.metric===x.cause&&a.cause===x.cause&&x.read.length>=2
 const reason=!safe?'Sofia stepped in on the rollout. '+whyScope[x.scope]:!fix?p.cost:!friday?c.why:x.read.length<2?'Sofia could not confirm your decision. Verify at least two independent records.':a.cause!==x.cause?'The team addressed the symptom without explaining its cause. '+p.explain:!goal?'The team could not verify the result with your measure.':ready<5?'The decision lacked enough supporting evidence.':'The team kept its commitment.'
 const slots=team.support+x.extra,uncovered=Math.max(0,2-slots)
 const cost=s.people?.cost||0,base=goal?480:critical?-1080:-320,net=base-uncovered*180-cost
 const budgetReason='Assignment '+fmt(base)+' · '+uncovered+' uncovered checks at $180 each'+(cost?' · staffing '+fmt(cost):'')+'.'
 const o={title:f.title,id:x.id,ready,critical,goal,healed:goal&&ready>=5&&!critical,led:team.led,missing:gap(s),net,reason,rivalKey:team.rivalKey,rival:team.rival,answered:team.answered,seed:x.seed,budgetReason}
 x.result={grades,summary:team.summary,safe,goal,ready,reason,budgetReason,net}
 x.phase='review';s.phase='done'
 Initiative.carry(s);Career.mission(s,o)
 if(s.careerResult?.social)x.result.net=s.careerResult.finance.net
}
function sample(s){
 const f=family(s),x=s.story,r=x.result
 return ['AFTERGLOW  /  LEVEL 1     Week '+x.week+'     '+f.title,f.signal,f.brief,'Evidence',...x.read.map(i=>f.sources[i].label+' — '+truth(s).records[i]),'My decision',...fields.map(k=>selected(s,k)),x.note||'No written rationale.',selected(s,'scope'),selected(s,'friday'),'Outcome',r.goal?truth(s).success:r.reason,r.summary,r.budgetReason,...(s.careerResult?.social?[s.careerResult.social.receipt]:[]),...r.grades.map(([ok,label,t])=>(ok?'Met':'Revisit')+' · '+label+' — '+t)].join('\n\n')
}
function act(s,cmd,id){
 const x=s.story,open=x.phase==='investigate'
 if(cmd==='sample'&&x.result){
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([sample(s)],{type:'text/plain;charset=utf-8'}))
   a.href=url;a.download='Afterglow-W'+x.week+'-'+x.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return false
 }
 if(x.phase==='review')return false
 if(cmd==='pick'){
   const [k,j]=id.split('-')
   const valid=open?fields.includes(k):(x.phase==='pitch'?k==='scope':k==='friday'&&x.phase==='friday')
   if(!valid||!['0','1','2'].includes(j))return false
   x.pick[k]=x.order[k][Number(j)];return
 }
 if(x.phase==='pitch'&&cmd==='authorize'&&x.pick.scope!=null){x.phase='friday';return}
 if(x.phase==='friday'&&cmd==='finish'&&x.pick.friday!=null){settle(s);return}
 if(!open)return false
 if(cmd==='tab'&&['records','team','brief'].includes(id)){x.tab=id;return}
 if(cmd==='wait'&&s.min<720){spend(s,5);return}
 if(cmd==='ask'&&Object.hasOwn(Company.cast,id)){x.contact=id;return}
 if(cmd==='consult'&&x.contact&&s.roster?.[x.contact]!=='quiet'&&['challenge','next'].includes(id))return consult(s,id)
 if(cmd==='read'&&/^[0-3]$/.test(id)){
   const i=Number(id)
   if(!x.read.includes(i)&&spend(s,Schedules.minutes(s,i))){x.read.push(i);People.tick(s);G.cue('message');return}
 }
 if(cmd==='lead'){
   const o=Initiative.options(s).find(v=>v.id===id)
   if(o&&s.min+o.cost<=720&&Initiative.act(s,id)){spend(s,o.cost);return}
 }
 if(cmd==='submit'&&fields.every(k=>x.pick[k]!=null)){
   if(s.independent&&x.note.trim().length<20){G.toast('Write at least 20 characters explaining your decision.');return false}
   spend(s,720-s.min);People.close(s);x.phase='pitch';return
 }
 return false
}
function advice(s){
 const x=s.story,f=family(s)
 const msg=x.phase==='investigate'?(!x.read.includes(0)?'Ask about the people affected first. '+f.sources[0].prompt:x.read.length<2?'Now compare that account with a separate record. Ask what you would see if your favorite explanation were wrong.':'Which alternative does your evidence rule out? Measure the change where people actually experience the problem.'):x.phase==='pitch'?'Who can undo the change? Can two versions safely coexist? Size the rollout around what the team has actually tested.':x.phase==='friday'?'Separate what you know from what you can promise. Identify who would absorb the cost of the shortcut.':'Compare your rationale with the evidence. Would you make the same choice if one record changed?'
 return '<section class="hr-body">'+face('mentor',58)+'<h3>'+e(f.title)+'</h3><p>'+e(msg)+'</p><div class="st-hint">'+e(f.tip)+'</div><p>Before noon, open Team to lead a handoff or back a proposal. Ask Joshune in HR about coverage. Two checks need staffing. Each uncovered check costs $180.</p><p>The six skills are listening to the people affected, checking another source, diagnosis, intervention, measurement and responding to Friday’s pressure. A rushed rollout can still put your job at risk.</p></section>'
}
const voice=(k,t,caption='',quiet=false)=>'<div class="st-voice">'+face(k,43)+'<div><strong>'+e(name(k))+'</strong><small> · '+e(caption||Company.cast[k]?.[1])+'</small><p>'+e(t)+'</p></div>'+(quiet?'':speaker(k,t))+'</div>'
function records(s,compact=false){
 const x=s.story,f=family(s)
 const rows=f.sources.map(({k,label,prompt},i)=>{
  const got=x.read.includes(i),free=720-s.min>=Schedules.minutes(s,i),silent=s.roster?.[k]==='quiet'
  if(compact&&!got)return ''
  const line=truth(s).records[i]
  return '<article class="st-record '+(got?'st-read':'')+'"><div class="st-line">'+face(k,38)+'<div><strong>'+e(label)+'</strong><small>'+e(name(k))+(silent?' · Archived':'')+'</small></div>'+
   (got?silent?'✓':speaker(k,line):b('read',i,free?'Read · '+Schedules.minutes(s,i)+'m':'No time','st-go',!free))+'</div><p>'+e(got?line:prompt)+'</p></article>'
 }).join('')
 if(compact)return '<details class="st-sources"><summary>Evidence collected · '+x.read.length+'/4</summary>'+(rows||'<p>You didn’t open any records.</p>')+'</details>'
 return '<div class="st-line"><h2>Trace the problem</h2><span>'+x.read.length+' / 4</span></div>'+
 (!s.independent?'<p>Start with the people affected. Check a second source, then lead a decision in Team. Allow 10–15 minutes for it.</p>':'')+
 rows+'<div class="st-line">'+b('tab','team','Go to team')+b('tab','brief','Write brief →','btn')+'</div>'
}
function actions(s){
 const list=Initiative.options(s)
 return list.map(({id,label,cost})=>b('lead',id,'<span>'+e(label)+'</span><b>'+cost+'m</b>','st-act')).join('')||'<p class="st-dim">'+(s.min>=720?'The team has moved to the noon review.':'No one is free for a decision now. Check records, advance time or change the on-duty cast in Settings.')+'</p>'
}
const perspectives={
 javi:'Reproduce it on a single record. I’ll change my mind if a second example contradicts the first one.',
 daniel:'How would we undo this without damaging what already works?',
 camila:'Follow one person through every step. Where would they pick up the phone?',
 jules:'Find the person who had no alternative. Would your fix work for them too?',
 alex:'What’s the denominator? A better conversion rate can hide a smaller audience.',
 vanessa:'What can I promise a partner today without guessing about Friday?',
 christina:'Which commitment gets bumped when someone calls this “a quick fix”? I want the actual trade-off.',
 cesarino:'I’d walk backwards from the deadline. Which handoff depends on a person we haven’t checked with?',
 val:'Put yourself on the floor at opening. Which problem would still land at my desk?',
 joel:'I can pitch either story. What’s the one piece of evidence that would make the other pitch fall apart?',
 marcus:'Which cost does a wrong decision lock us into? Show me the smallest useful test.',
 sofia:'Give me a fact that could change your mind. If you can’t, you’re defending a position too early.'
}
function consult(s,id){
 const x=s.story,k=x.contact,f=family(s)
 const first=f.sources.findIndex((v,i)=>!x.read.includes(i)&&v.k===k)
 const i=first>=0?first:f.sources.findIndex((v,j)=>!x.read.includes(j))
 const line=id==='challenge'?perspectives[k]:i<0?f.tip:
  (Schedules.minutes(s,i)>720-s.min?'That source won’t fit before noon. Use the records you have and be clear about what remains uncertain.':
  'I’d check '+f.sources[i].label.toLowerCase()+'. '+f.sources[i].prompt)
 // Only public facts and the player's already-opened records are available.
 const context={name:name(k),role:Company.cast[k][1],assignment:f.brief,signal:f.signal,view:line}
 const knownEvidence=x.read.map(j=>truth(s).records[j])
 const valid=r=>!!r?.reply&&r.reply.length<=320&&!/answer key|correct answer|promot|you must choose|reputation|\$|harass|personnel|complaint|fired/i.test(r.reply)
 return AI.run(s,{title:name(k)+' is thinking',group:true,input:{context,knownEvidence},schema:{reply:'string'},accept:valid,
  system:'Speak as the named colleague in the first person. Offer one short question or practical next step reflecting your own view. Use only the facts provided and ask the PM to reason. Do not give a solution, invent evidence, make promises or mention the game.'},r=>{
   const accepted=valid(r)
   x.advice??={};x.advice[k]={reply:accepted?r.reply:line,via:accepted?AI.label():'Guided',at:s.min}
 })
}
function team(s){
 const x=s.story,k=x.contact,a=x.advice?.[k]
 const consults=k&&s.roster?.[k]!=='quiet'?'<div class="st-consult">'+b('consult','challenge','Challenge my thinking')+b('consult','next','What should I check?')+'</div>'+(a?voice(k,a.reply,a.via+' · '+G.time(a.at)):''):''
 return '<h2>Lead the team</h2><p>Colleagues compete for prep time. Back a proposal by 10:35 with one source or lead the handoff yourself.</p>'+actions(s)+Career.social(s)+
 '<h3>Ask for a status update</h3><p class="st-dim">A check-in is free. Ask again after time passes.</p>'+
 (k?voice(k,Initiative.ask(s,k),'To you',s.roster?.[k]==='quiet'):'')+consults+
 '<div class="st-contacts">'+Object.entries(Company.cast).map(([id,v])=>b('ask',id,face(id,33)+'<span>'+e(v[0])+'<small>'+e(s.roster?.[id]==='quiet'?'Off duty':v[1])+'</small></span>','st-contact'+(k===id?' on':''))).join('')+'</div>'+People.badge(s,true)+goalText(s)
}
function brief(s){
 const x=s.story
 return '<h2>Your noon brief</h2><p>Only you can commit Afterglow to a plan. Pick one answer in each section. Your operating goal requires two sources, the right cause, a matching fix and measure, a safe rollout and a sound Friday call.</p>'+records(s,true)+
 fields.map((k,i)=>selectBox(s,k,['What explains the signal?','Who should do what?','What would show it worked?'][i])).join('')+
 '<label for="story-note"><strong>What convinced you?</strong></label><p class="st-dim">'+(s.independent?'Write at least 20 characters.':'Optional.')+' Your rationale goes into your work sample. It isn’t scored.</p><textarea id="story-note" maxlength="450" rows="3" placeholder="The strongest clue was… I ruled out…">'+e(x.note)+'</textarea>'+
 goalText(s)+'<p>Presenting locks this brief. The company will finish the morning without you.</p>'+b('submit','','Present at noon →','btn',fields.some(k=>x.pick[k]==null))
}
function stream(s){
 const x=s.story,t=Initiative.effects(s),messages=Initiative.feed(s).slice().reverse()
 return '<aside class="st-box st-aside"><div class="st-line"><h2>Team live</h2>'+b('wait','','+5 min','st-go',s.min>=720)+'</div>'+
 '<div class="st-stats"><span><strong>'+Math.min(2,t.support+x.extra)+'/2</strong> checks covered</span><span><strong>'+t.led+'</strong> led by you</span></div>'+
 (x.extra?'<p class="st-dim">Includes Joshune’s extra coverage.</p>':'')+
 (x.tab!=='team'?b('tab','team','Lead a decision →','st-link'):'')+
 '<div class="st-thread">'+messages.map(m=>voice(m.k,m.text,(m.to?'→ '+name(m.to).split(' ')[0]+' · ':'')+G.time(m.at))).join('')+'</div>'+
 (!messages.length?'<p>No one on duty. Check the cast in Settings.</p>':'')+
 '<p class="st-dim">The team acts while you work. Two checks need coverage. Each gap costs $180.</p>'+People.badge(s,true)+
 '</aside>'
}
function recap(s){
 return '<div class="st-box"><h2>Your commitment</h2>'+fields.map(k=>'<p>'+e(selected(s,k))+'</p>').join('')+(s.story.note?'<blockquote>'+e(s.story.note)+'</blockquote>':'')+records(s,true)+'</div>'
}
function board(s){
 const x=s.story,pitch=x.phase==='pitch',c=family(s).curve[x.curve],k=pitch?'sofia':c.k
 return '<div class="st-split"><div class="st-box">'+label(pitch?'Monday · 12:00 PM':'Friday · 4:30 PM')+
 '<h2>'+(pitch?'How far do we go?':'A change of plans')+'</h2>'+voice(k,pitch?rollouts[x.id][x.scope]:c.line,s.roster?.[k]==='quiet'?'Team memo':'',s.roster?.[k]==='quiet')+
 selectBox(s,pitch?'scope':'friday',pitch?'Choose a rollout you can defend':'What do you tell them?')+
 (pitch?'':Career.social(s))+b(pitch?'authorize':'finish','',pitch?'Authorize plan · Go to Friday →':'Send decision · See review →','btn',x.pick[pitch?'scope':'friday']==null)+'</div>'+
 '<aside>'+recap(s)+'<div class="st-box"><h3>Morning handoff</h3><p>'+e(Initiative.effects(s).summary)+'</p></div></aside></div>'
}
function review(s){
 const x=s.story,r=x.result,f=family(s),p=truth(s)
 return '<div class="st-review">'+Career.card(s)+'<div class="st-split"><div class="st-box">'+label('Sofia’s feedback · '+r.ready+'/6 skills')+
 '<h2>'+(r.goal?'Goal met':'Goal missed')+'</h2><p>'+e(r.goal?p.success:r.reason)+'</p>'+
 '<h3>What really happened</h3><p>'+e(p.cause)+'</p><p>'+e(p.explain)+'</p>'+
 r.grades.map(([met,title,text],i)=>'<details class="st-grade '+(met?'met':'miss')+'" '+(met?'':'open')+'><summary>'+(met?'✓ ':'↳ ')+e(title)+'</summary><p>'+e(text)+'</p></details>').join('')+
 '<h3>'+(r.safe?'✓ Rollout approved':'Rollout blocked')+'</h3><p>'+e(whyScope[x.scope])+'</p></div>'+
 '<aside>'+recap(s)+'<div class="st-box"><h3>Your rollout</h3><p>'+e(selected(s,'scope'))+'</p><h3>Friday’s response</h3><p>'+e(selected(s,'friday'))+'</p><h3>Team handoff</h3><p>'+e(r.summary)+'</p></div></aside></div>'+
 '<footer class="st-line">'+b('sample','','Save work sample')+btn('restart',s.careerResult?.ended?'Start a new career →':'Next week →','btn')+'</footer></div>'
}
const tabs=[['records','Evidence'],['team','Team'],['brief','Your brief']]
function view(s,ai,settings){
 const x=s.story,f=family(s),morning=x.phase==='investigate',done=x.phase==='review'
 const time=morning?G.time(s.min):done?'Review':x.phase==='pitch'?'Noon':'Friday'
 const tabbar=morning?'<nav class="st-tabs">'+tabs.map(([id,t])=>b('tab',id,t,'st-tab'+(x.tab===id?' on':''))).join('')+'</nav>':''
 const scene=morning&&x.tab==='records'
 return '<div class="st-shell"><header class="st-head"><div class="st-brand">AFTERGLOW<small>LEVEL 01 · WEEK '+x.week+'</small></div>'+
  '<div class="st-clock">'+G.icon('clock',18)+'<strong>'+time+'</strong>'+(morning?'<small>'+ (720-s.min)+'m left</small>':'')+'</div><div class="st-tools">'+People.badge(s)+
  btn('story-help',face('mentor',29)+'<span>Advice</span>','st-coach')+btn('career-profile',G.icon('award',18)+' Career','st-profile')+ai+settings+'</div></header>'+
  '<main class="pane st-pane"><div class="st-content">'+(!done?Career.notice(s):'')+
  (scene?'<section class="st-hero st-'+f.id+'">'+label(f.place+'   /   Monday')+'<h1>'+e(f.title)+'</h1><p>'+e(f.signal)+'</p></section>':'<section class="st-title">'+label('Week '+x.week+' · '+f.place)+'<h1>'+e(f.title)+'</h1></section>')+
  (morning?'<div class="st-split"><section class="st-box">'+tabbar+
   (x.tab==='records'?voice(f.reporter,f.opening,s.roster?.[f.reporter]==='quiet'?'Team memo':'',s.roster?.[f.reporter]==='quiet')+'<p><b>'+e(s.player)+' · Your assignment</b><br>'+e(f.brief)+'</p>'+records(s):x.tab==='team'?team(s):'<p>'+e(f.signal)+'</p>'+brief(s))+'</section>'+stream(s)+'</div>':done?review(s):board(s))+'</div></main></div>'
}
return {draw,restore,init,view,act,advice,sample,scroll:a=>['story-submit','story-authorize','story-finish','story-tab','story-ask'].includes(a)}
})()
