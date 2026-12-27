// An advisory layer. Never run the company, reveal the case key, sign a
// commitment, gather evidence, edit the player's work or advance its clock here.
const Coach=(()=>{
'use strict'
const E=x=>G.esc(String(x??''))
const known=k=>Object.hasOwn(Company.cast,k)
const name=k=>Company.cast[k][0].split(' ')[0]
const stage=s=>s.phase==='done'?'review':s.phase==='friday'||s.phase==='defense'?'deliver':s.page==='plan'||s.plan?.order?.length>0||s.min>=715?'decide':'investigate'
const stageTitle={investigate:'Investigate the signal',decide:'Commit to a plan',deliver:'Run the release',review:'Learn from Friday'}
const lenses={
 camila:'Buyer safety',val:'Door operations',jules:'Fair access',alex:'Growth',vanessa:'Client promises',daniel:'Release risk',
 marcus:'Unit economics',javi:'Reproduction',cesarino:'Dependencies',christina:'Team capacity',joel:'Executive pitch',sofia:'Decision rights'
}
const other={camila:'val',val:'jules',jules:'val',alex:'marcus',marcus:'alex',daniel:'vanessa',vanessa:'daniel',javi:'camila',christina:'joel',cesarino:'christina',joel:'cesarino',sofia:'vanessa'}
const btn=(id,html,cls='pm-ask')=>'<button type="button" class="'+cls+'" data-a="advice" data-id="'+E(id)+'">'+html+'</button>'
const homeBtn=()=>'<button type="button" data-a="coach" class="pm-ask">Ask Rae privately</button>'
const link=(s,k)=>known(k)?btn(k,'Ask for advice','pm-link'):''
function home(s){
 const desk=stage(s)
 const pair=desk==='review'?'marcus|alex':s.phase==='defense'?'vanessa|marcus':desk==='deliver'?'val|jules':s.vip==='promised'||desk==='decide'?'vanessa|daniel':s.ev?.ledger&&s.ev?.funnel?'alex|marcus':'camila|javi'
 const [a,b]=pair.split('|')
 return '<div class="pm-start"><small>'+(s.independent?'Independent run · ':'')+'0 min · no score change</small>'+
 '<div class="row wrap">'+btn('team',G.icon('users',17)+' Ask a coworker')+btn(pair,'Compare '+name(a)+' &amp; '+name(b),'pm-ask pm-alt')+'</div>'+
 '<p>Advice is private. You still need to check the facts and own the decision.</p></div>'
}
function list(s,base){
 return '<p class="pm-intro">'+(base?'Whose perspective would you compare with '+name(base)+'’s?':'Whose judgment would help right now?')+' Advice costs no time. Calls and fieldwork still take time.</p>'+
 '<div class="pm-grid">'+Object.keys(lenses).filter(k=>k!==base).map(k=>btn((base?base+'|':'')+k,G.face(k,34)+'<span>'+name(k)+'<small>'+lenses[k]+(s.roster?.[k]==='quiet'?' · notes':'')+'</small></span>','pm-person')).join('')+'</div>'+homeBtn()
}
function card(s,k,st){
 const v=PMVoices.get(s,k,st)
 const offline=s.roster?.[k]==='quiet'
 return '<article class="pm-view"><header>'+G.face(k,43)+'<div><h3>'+E(Company.cast[k][0])+'</h3><small>'+E(Company.cast[k][1])+(offline?' · Playbook notes':' · Advice')+'</small></div>'+
 '<button type="button" class="fc-listen" data-a="listen" data-id="'+k+'" data-words="'+E(v.advice)+'" aria-label="Hear '+name(k)+'’s perspective">'+G.icon('sound',15)+'</button></header>'+
 '<p>'+E(v.advice)+'</p><details><summary>What could go wrong?</summary><p>'+E(v.tradeoff)+'</p></details>'+
 '<details><summary>What should I ask next?</summary><p>'+E(v.ask)+'</p><small>PM practice</small><p>'+E(v.principle)+'</p></details></article>'
}
// An unordered pair gets the same dilemma in either order. These are
// hypothetical questions, never evidence about what happened on this shift.
const dilemmas={
 camila:{
  val:'A guest has a bank alert but no visible ticket. How can a host keep the line moving without leaving that guest to sort it out alone?',
  jules:'How can Support verify a disputed booking without making someone say a private name in public?',
  alex:'If more people finish checkout but more buyers call for help, when would you call that growth a success?',
  vanessa:'What can Sales promise a worried client before Support has checked every disputed order?',
  daniel:'While Engineering tests a change, what can Support safely tell the next buyer who calls?',
  marcus:'Which cost of a bad checkout might never appear in a fee report? How could Support estimate it?',
  javi:'A buyer describes a blank screen. What could you give Javi to reproduce it without asking the buyer to risk a second payment?',
  cesarino:'When a host passes a case to Support, how do you keep two teams from assuming the other one called the buyer?',
  christina:'When should an urgent call interrupt the team’s planned work, and who covers the queue while it does?',
  joel:'How could the board hear one buyer’s story without mistaking it for the experience of every buyer?',
  sofia:'Which customer complaint warrants a change in priority, and who needs to hear your reasoning?'
 },
 val:{
  jules:'If a faster line depends on reading names aloud, how could a host verify the booking discreetly?',
  alex:'If more buyers arrive together, which door measure would tell Growth that the venue can’t keep up?',
  vanessa:'What could Sales put in writing that a host could deliver even if no new software arrived?',
  daniel:'What could the door crew keep doing if Engineering had to reverse a change mid-shift?',
  marcus:'How would you tell whether a shorter wait is worth the cost of another host?',
  javi:'If a ticket passes one scanner and fails another, what should the host capture before the guest leaves?',
  cesarino:'Who covers the rope while the host checks a disputed booking, and what would make that handoff reliable?',
  christina:'What can a busy host realistically rehearse before doors open, and which meeting would you shorten to make room?',
  joel:'What would you have to see at a second venue before pitching a door experiment as a company strategy?',
  sofia:'Which decision belongs to the venue, and where does a change to the product need approval?'
 },
 jules:{
  alex:'How could a signup rate improve because some guests can no longer reach the first step?',
  vanessa:'Which access needs should be checked with guests before Sales describes a venue experience as inclusive?',
  daniel:'Which access problem should be serious enough to interrupt a release, even if it affects few guests?',
  marcus:'How would you make the case for an accessible fallback when the fee report misses people who never got in?',
  javi:'How could a developer reproduce a name mismatch without copying a real guest’s identity into a test?',
  cesarino:'Who owns a private check-in option when the usual host goes on break?',
  christina:'How could a host flag an accessibility problem without being asked to speak for every affected guest?',
  joel:'How would you tell a compelling story about exclusion while keeping individual guests unidentifiable?',
  sofia:'Whose input should change an entry policy, and who can authorize the change?'
 },
 alex:{
  vanessa:'How would you test whether an important client’s request would attract buyers at other venues?',
  daniel:'Which early growth signal would justify expanding a test, and which release risk would overrule it?',
  marcus:'If checkout starts rise, what else must change before Growth can claim an increase in fees?',
  javi:'How could you tell whether an apparent lift came from changed buyer behavior or a change to what the app records?',
  cesarino:'If Growth borrows an analyst for an experiment, which scheduled decision might have to wait?',
  christina:'What would you take off the team’s plate to run a growth experiment this week?',
  joel:'Two teams want credit for the same gain. What comparison could separate their contributions?',
  sofia:'When does a promising growth test deserve a place ahead of work the team already agreed to do?'
 },
 vanessa:{
  daniel:'What can Sales tell a client today if Engineering can estimate the work but can’t guarantee a release?',
  marcus:'How would you compare the fees an account might bring with the cost of keeping a custom promise?',
  javi:'What should a demo prove before Sales can describe the feature as ready for real orders?',
  cesarino:'Which handoff could make a client date slip even if the team finishes the build on time?',
  christina:'If a new sales request comes in mid-sprint, who should hear what it displaces?',
  joel:'Which words in a confident pitch might a client reasonably read as a guarantee?',
  sofia:'How can Sales give a useful next update while an external date is still awaiting approval?'
 },
 daniel:{
  marcus:'What is the cost of waiting to release compared with the cost of reversing a bad change?',
  javi:'If a fix works on one phone, which second test would give Engineering enough confidence to release it?',
  cesarino:'If the engineer preparing a rollback is also needed on a case, how do you find the earliest safe handoff?',
  christina:'Which interruption would justify pulling an engineer away from release testing?',
  joel:'What would you take out of a board pitch if the safest release had to be smaller?',
  sofia:'Where does the PM’s choice of priority end and the technical decision to release begin?'
 },
 marcus:{
  javi:'Which record from a single test order would help Finance verify what a dashboard event actually represents?',
  cesarino:'If the board needs a forecast before reconciliation finishes, who delivers the update and when is it revised?',
  christina:'How would you defend time for unplanned work when the cost of keeping people available is visible today?',
  joel:'Which assumption needs to sit beside a revenue headline because leaving it out changes the story?',
  sofia:'What would justify funding one more week of this work, and who can approve the commitment?'
 },
 javi:{
  cesarino:'Which part of a bug report can be handed over while the developer still needs the test device?',
  christina:'How long would you protect a debugging session before asking for a new hypothesis?',
  joel:'How would you explain a reproducible failure to the board without implying it happens on every device?',
  sofia:'When is one reproducible case enough to change priorities, and when do you need a larger sample?'
 },
 cesarino:{
  christina:'How would you resolve a double booking without turning the whole standup into a scheduling meeting?',
  joel:'Which dependency belongs on the opening slide because it could change the proposed date?',
  sofia:'If the person assigned to a task can’t approve the next step, who should receive the escalation and when?'
 },
 christina:{
  joel:'How do you keep a pitch short while still crediting the person who raised the hardest objection?',
  sofia:'If the team disagrees at the end of a meeting, who makes the call and how will dissent be recorded?'
 },
 joel:{sofia:'How would you make a forceful recommendation while leaving the decision with the person who can approve it?'}
}
const rehearsals={
 investigate:['Test the assumptions','We heard __. Another explanation is __. We could tell them apart by checking __.','What independent observation could change your mind?'],
 decide:['Defend a priority','I’d prioritize __ because __. That means delaying __. I’ll reconsider if __.','Whose work would you delay, and why is that acceptable?'],
 defense:['Make the handoff','We can confirm __. We’re still checking __. By __, __ will update you.','Which part could someone mistake for an approved commitment?'],
 deliver:['Give a safe instruction','For now, __ will __. If __ happens, we’ll change course and let __ know.','What would make you change course while guests are waiting?'],
 review:['Challenge the result','We expected __ and saw __. Another possible cause is __. Next week we’ll test __.','What other explanation for the result would you test next week?']
}
// This is a writing aid, not a correctness check. The answer stays in the
// open dialog and is never added to the game, AI prompts or local storage.
function reflect(text,a,b,step){
 const q=text.trim().toLowerCase()
 if(!q)return 'Try one sentence about what you’d do, then one about the cost or risk.'
 if(!/\b(because|based on|since|saw|found|reported|observed|evidence|checked|according to|record[s]?|data|show[s]?|confirmed|measured|suggests?)\b|\d/.test(q))
   return 'What observation supports your choice? Try naming a record or something a person saw. Label a guess as a guess.'
 if(!/\b(risk\w*|unless|if|but|instead|while|despite|although|even if|however|delay\w*|defer\w*|costs?|lose|losing|trade.off|might|could|sacrifice\w*|alternative)\b/.test(q))
   return 'Give the other view a fair hearing. What could your choice cost someone who cares about '+lenses[b].toLowerCase()+'?'
 if(!/\b(i|we|owner|host|team|support|engineering|sales|finance|pm|lead|staff|crew|analyst|developer|manager|camila|val|jules|alex|vanessa|daniel|marcus|javi|cesarino|christina|joel|sofia)\b/.test(q))
   return 'Who owns the next check? Name one person or team and what they will do.'
 return 'Now challenge your answer from '+name(a)+'’s perspective. '+rehearsals[step][2]+' Check your facts against the original evidence.'
}
if(typeof document!=='undefined')document.addEventListener?.('click',e=>{
 const button=e.target.closest?.('button[data-pm-check]')
 if(!button?.dataset?.pmCheck)return
 const [a,b,step]=button.dataset.pmCheck.split('|')
 if(!known(a)||!known(b)||!Object.hasOwn(rehearsals,step))return
 const box=button.closest('.pm-practice')
 box.querySelector('output').textContent=reflect(box.querySelector('textarea').value,a,b,step)
})
function bridge(s,a,b,st){
 const step=s.phase==='defense'?'defense':st
 const [heading,practice,challenge]=rehearsals[step]
 const question=dilemmas[a]?.[b]||dilemmas[b]?.[a]
 const prompt=k=>'<p><strong>'+E(name(k))+'</strong> · '+E(PMVoices.get(s,k,st).principle)+'</p>'
 return '<section class="pm-bridge"><header>'+G.face('mentor',33)+'<h3>Rae · Weigh both views</h3></header><p>'+E(question)+'</p>'+
 '<details><summary>How would you reason through this?</summary>'+prompt(a)+prompt(b)+'<p>'+E(challenge)+'</p></details>'+
 '<details class="pm-practice"><summary>Practice saying it</summary><p><strong>'+E(heading)+'</strong></p><p>'+E(practice)+'</p>'+
 '<label>Try your answer<textarea rows="3" maxlength="540" autocomplete="off" placeholder="What would you say?"></textarea></label>'+
 '<small>Wording prompts only. This draft disappears when you leave this view.</small>'+
 '<button type="button" class="pm-link" data-pm-check="'+E(a+'|'+b+'|'+step)+'">Check my reasoning</button><output aria-live="polite"></output></details></section>'
}
function view(s,id){
 const [a,b]=String(id).split('|'),st=stage(s)
 if(!known(a))return list(s)
 if(b==='team')return list(s,a)
 const paired=known(b)&&a!==b
 return '<small class="pm-label">'+stageTitle[st]+' · 0 min · no score change</small>'+
 card(s,a,st)+(paired?card(s,b,st)+bridge(s,a,b,st):'')+
 '<div class="row wrap">'+(paired?'':btn(a+'|'+other[a],'Compare with '+name(other[a])))+btn(a+'|team','Another opinion','pm-ask pm-alt')+btn('team','All coworkers','pm-ask pm-alt')+homeBtn()+'</div>'+
 (Company.privateLine(a)&&s.company&&s.phase==='play'&&!s.quick&&!s.retry?'<button class="pm-link" type="button" data-a="office-'+a+'">Back to '+name(a)+'’s private line</button>':'')
}
// Match only unambiguous requests for coaching. Mixed messages, evidence
// requests and commitments stay on the ordinary conversation path.
// Keep these whole-message matches narrow. "Any advice for a new PM?"
// is a lesson. "Any advice on the disputed payment?" is a case discussion.
const learner=/(?:an? |the )?(?:(?:brand new|new|beginner|first time|aspiring|junior|great|good|better|successful|effective|strong) )?(?:pm|product manager)/
const learning=[
 /^how (?:can|do|should|could|would) i (?:learn (?:how )?to )?(?:be|become|grow into) ROLE$/,
 /^how (?:can|do|should|could) i (?:get better|grow|improve|succeed|do well)(?: as ROLE| (?:at|in) product management)$/,
 /^what (?:makes|does it take to be) ROLE$/,
 /^what (?:advice|tips|pointers) (?:would|could|can) you give (?:to )?ROLE$/,
 /^(?:how (?:can|could|would)|(?:can|could|would)) you help me (?:be|become|grow into) ROLE$/,
 /^what (?:should|does) ROLE (?:know|learn|do)(?: first| on day one)?$/,
 /^(?:(?:can|could|would) you )?(?:teach me|show me|help me learn|i want to learn) (?:how (?:i can|to) (?:be|become) ROLE|(?:the basics of )?product management)$/,
 /^(?:(?:do you have|can i (?:have|get)) (?:any |some )?|(?:can |could |would )?you give me (?:some |your )?|give me (?:some |your )?|any |some |i (?:need|want) (?:some |your )?)?(?:pm |product management )?(?:advice|guidance|tips|pointers)(?: (?:for|as) (?:me as )?ROLE| (?:for|on) (?:being|becoming|how to (?:be|become)) ROLE| (?:for me|for a beginner|for beginners|on product management))?$/,
 /^(?:i'm|i am) (?:ROLE|new (?:here|to product management))[.,! ]+any (?:advice|tips|pointers)$/
].map(pattern=>new RegExp(pattern.source.replaceAll('ROLE','(?:'+learner.source+')')))
function requested(text){
 const q=String(text).toLowerCase().replace(/[’‘]/g,"'").replace(/[-\s]+/g,' ').trim()
   .replace(/[?!.]+$/,'').replace(/^(?:hey|hi|hello)\b[,! ]+/,'')
   .replace(/^(?:camila|val|jules|alex|vanessa|daniel|marcus|javi|cesarino|christina|joel|sofia)\s*[,!]\s*/,'')
   .replace(/^please[, ]+/,'').replace(/,? please$/,'').trim()
 if(learning.some(re=>re.test(q)))return true
 return /^(?:(?:can|could|would) you (?:please )?(?:give me (?:some |your )?(?:advice|guidance|pointers|tips)|help me(?: think (?:this|it) through)?)|(?:i (?:need|want)|any)(?: some| your| pm)? (?:advice|guidance|help|tips)|what (?:would you do(?: in my (?:shoes|place))?|should i (?:ask|do|check|look at)(?: next)?|do you (?:recommend|suggest))|help me(?: think this through)?|how (?:would you|should i) (?:approach|handle|prioritize) (?:this|it)|(?:give me|do you have) (?:some |any |your )?(?:advice|guidance|tips)|advice)$/.test(q)
}
return {view,link,home,requested,stage}
})()
