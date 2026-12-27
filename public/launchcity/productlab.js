// Level 2. Source interviews and reproducible prototype fixtures are separate
// from the approval decisions. Only the PM can publish a pilot.
const ProductLab=(()=>{
'use strict'
const src=(k,label,text)=>({k,label,text})
const pick=(label,score,why,effects)=>({label,score,why,effects})
const stage=(k,title,prompt,hint,...options)=>({k,title,prompt,hint,options})
const library=[
 {
 title:'The spare key',place:'Soundcheck · Pelican Hall',sponsor:'val',
 opening:'We have 40 freelance hosts and a shared manager login. If I change the password, the doors stop. Can Backstage let me put the right people on each show?',
 objective:'Let organizers delegate check-in themselves. A host must never have management rights or access to a previous assignment.',
 artifact:'Crew access PRD and rollout decision',
 sources:[
  src('camila','Support diary','Of 28 weekend calls, 19 were about changing the crew after the box office closed. Six asked how to train a new host. Three asked for receipts.'),
  src('alex','Competitor trial','StageList has a roster import and a month-long pass. Our buyer ruled it out because a worker kept access after a transfer.'),
  src('javi','Permissions trace','The scanner checks the venue at login only. Moving a host to another room changes the roster but leaves the old session live.'),
  src('cesarino','Shared venue agreement','Each room has its own organizer and guest list. On reassignment, old-room access ends immediately, including sessions on another device.')
 ],
 stages:[
  stage('vanessa','Choose a first customer','The festival buyer would pay for an import tool. Val needs weekend coverage. Whose job should define the first release?','Compare the number of affected customers with the cost of an error.',
   pick('Box office trainers running orientation',1,'Training helps new hosts but doesn’t put a night replacement on duty.',{morale:3}),
   pick('Duty managers handling last-minute cover',2,'The call log puts most pain after hours, when a manager can still act.',{growth:4,ally:'camila'}),
   pick('Festival buyers importing rosters',0,'An efficient import can still grant the wrong person access for a month.',{cash:200,quality:-4})),
  stage('joel','Own the decision','I drafted the pitch under Strategy. You can handle Q&A. What do we commit to in front of Pelican Hall?','Show who owns the risk and what you still have to prove.',
   pick('Demo the transfer with Javi. Credit Joel’s research.',2,'You retain the access decision and give the engineering team a falsifiable test.',{ally:'javi',trust:4}),
   pick('Let Joel commit to a date. Quietly add a roster review.',0,'The customer hears a promise before your team tests existing sessions.',{ally:'joel',trust:-5}),
   pick('Present the count and postpone the decision.',1,'You protect the schedule but the client still needs an experiment owner.',{morale:2,oppose:'joel'})),
  stage('javi','Test the stubborn assumption','I already blocked a new login after a transfer. That’s enough. What do you want me to reproduce?','Identify which device was already signed in.',
   pick('Check a fresh login on the venue’s older handsets.',0,'Signing in again skips the failing path.',{quality:-5}),
   pick('Compare the roster before and after a transfer.',1,'The entry changes, but the scanner may still honor an old session.',{quality:1}),
   pick('Transfer the host, then try the old scanner session.',2,'An open session at the old door is the counterexample Javi needed.',{quality:6,ally:'javi'})),
  stage('sofia','Set the release boundary','What would get your pilot stopped on Saturday, even if sales are strong?','Name the unacceptable outcome and the person empowered to intervene.',
   pick('Duty lead stops on the first wrong-room scan.',2,'The manager can stop the exposure immediately and switch to a supervised desk.',{trust:5,cash:-180}),
   pick('Review the first ten host invitations on Monday.',1,'A review improves the next build but leaves the current shift exposed.',{cash:90}),
   pick('Keep going if most hosts can log in.',0,'The metric counts logins that should have been denied.',{trust:-6}))
 ],
 success:'Pelican Hall can change the crew without passing a manager password down the line.',
 failure:'The shared login is back in the drawer. Pelican Hall wants proof of the transfer controls before another show.',
 people:[
  ['Rina · Duty manager','Someone called out at 9:15. I needed the substitute to scan at one door, without my refund tools.','I phone the one manager who’s still awake. A reusable host setting would let me do this in seconds.','If he moves to the club upstairs, his first scanner should stop working right away.'],
  ['Omar · Freelance host','I changed rooms twice on Saturday. Nobody collected the spare phone.','My supervisor says to sign out. On busy nights somebody else picks up that scanner.','I want to know which room I’m working in before a guest sees their name on the wrong screen.']
 ],
 jobs:['Teach new hires to run a shift','Cover a door with a substitute host','Import a seasonal roster'],
 goals:['Hosts who opened an invitation','Total employee profiles','Rooms with a safe first check-in'],job:1,goal:2,
 backlog:[
  ['Check-in role',3,'Host access for this show only. No refunds or exports.',2],
  ['Roster import',3,'Load the season’s names from a file.',1],
  ['Recheck on transfer',4,'Invalidate the old room on every signed-in scanner.',1],
  ['Reuse host settings',2,'Save setup time when a substitute arrives.',4],
  ['Training carousel',2,'Walk new hires through the door policy.',1]
 ],
 base:9,target:16,guards:[0,2],unit:'rooms',incident:'access exceptions',
 tests:[
  ['First shift','Omar · New host','One show. Omar should scan tickets without a refund button.','Invite to Pelican Hall','Host enabled for tonight. Refunds hidden.','Omar inherited the manager role. Refunds visible.'],
  ['Transfer','Omar · Moved upstairs','An old scanner at Pelican Hall still has a session. It must refuse the scan.','Scan at the old door','Access ended. Ask the upstairs manager.','Guest admitted downstairs after the transfer.']
 ],
 feedback:'The same duty manager set up every room. Two new managers have volunteered to try the workflow without her help.',
 follow:['Repeat the same script with the same manager.','Compare setup time and errors with two new managers.','Average scanner speeds across all rooms.'],best:1
 },
 {
 title:'A price worth keeping',place:'Promoter desk · Seabird Theatre',sponsor:'vanessa',
 opening:'Our promoters want help setting prices for slow nights. One client is threatening to leave if a discount changes again after the flyer goes out.',
 objective:'Help organizers use price suggestions while keeping advertised promotions intact. An organizer must approve every price change.',
 artifact:'Pricing assistant PRD and experiment readout',
 sources:[
  src('alex','Market trial','Rival app Beacon adjusts prices hourly. In our trial, 13 of 18 organizers disabled it after they couldn’t explain a change.'),
  src('camila','Buyer receipts','A $40 show offered $10 off. The base moved to $42 during the sale. Buyers paid $32 despite a poster promising $30.'),
  src('daniel','Pricing service','We can suggest a new base or send it straight to checkout. The service applies dollar discounts after every base update.'),
  src('val','Approval terms','The promoter must sign off on the proposed amount. While a promotion runs, freeze its base and preserve the advertised ticket price.')
 ],
 stages:[
  stage('marcus','Choose the beachhead','Where would willingness to pay for a pricing assistant be easiest to test?','Find the recurring decision and the reason people avoid handing it over.',
   pick('Arena operators negotiating their next annual contract',0,'A sellout gives you almost no test of slow-night pricing.',{cash:-200}),
   pick('Fans comparing checkout prices',1,'Fans can flag harm but cannot choose to adopt the assistant.',{trust:2}),
   pick('Hosts repricing slow nights by hand',2,'These are repeat users who can explain when they would accept a suggestion.',{growth:5,ally:'vanessa'})),
  stage('christina','Negotiate the sprint','Nine days. Somebody just added a prediction dashboard. Shall I find a tenth day between Thursday and Friday?','Choose what a promoter needs to make one informed decision.',
   pick('Test a signed change and receipt. Defer reporting.',2,'This tests the entire decision without asking Engineering for imaginary capacity.',{morale:5,ally:'christina'}),
   pick('Swap the assistant for an editable price table.',1,'Manual control protects the promoter, but tells us little about the value of advice.',{quality:1}),
   pick('Automate hourly and add explanations later.',0,'The market trial showed why promoters would switch it off.',{cash:250,trust:-5})),
  stage('cesarino','Find the dependency','I mentioned the active sale in our planning notes. What amount should I send to QA if the $40 base becomes $42?','Read the poster and contract before doing the arithmetic.',
   pick('Test $32. The $10 discount is unchanged.',0,'The ad guarantees the final $30. Updating the base breaks the offer.',{trust:-6,oppose:'cesarino'}),
   pick('Hold the suggestion. Preserve the $30 receipt.',2,'The frozen base protects buyers and keeps the new suggestion available for review.',{quality:5,ally:'cesarino'}),
   pick('Disable all price suggestions for the entire venue.',1,'The sale stays safe but other shows lose the product.',{growth:-2,trust:1})),
  stage('alex','Evaluate the experiment','Accepted suggestions rose sharply. Can we declare victory?','What would stop the product from winning by pressuring organizers or overcharging fans?',
   pick('Report gross ticket value per show, including fees.',1,'Show mix and fees can hide a wrong price at checkout.',{cash:120}),
   pick('Use suggestion acceptance as the only launch target.',0,'A default selection can make this look great while customers pay the wrong amount.',{quality:-4}),
   pick('Compare paid orders with a holdout and check price accuracy.',2,'Paid behavior measures value and a receipt check bounds harm.',{growth:3,quality:4,ally:'alex'}))
 ],
 success:'The promoter can explain every change. Camila can reconcile the poster, approval and receipt.',
 failure:'The box office pauses new suggestions while the promoters reconcile the advertised amounts.',
 people:[
  ['Lola · Independent promoter','I lower prices for slow Thursdays. I need to see what the person at checkout will actually pay.','My spreadsheet includes the old price and why it changed. I need that explanation before I sign.','I promised a $30 sale. A clever suggestion must wait until that offer ends.'],
  ['Bo · Box office','A buyer pointed at a $30 poster. My terminal wanted $32.','I call the promoter for a manager adjustment and keep a copy of the flyer.','One mismatch can mean calling every buyer in that section.']
 ],
 jobs:['Automate every ticket change','Track total box office receipts','Review prices without breaking an offer'],
 goals:['Promoters selling at the approved amount','Suggestions generated','Revenue before refunds'],job:2,goal:0,
 backlog:[
  ['Demand graph',3,'Show hourly forecasts for every row.',1],
  ['Approval preview',3,'Wait for sign-off on the final amount before publishing.',2],
  ['Bulk changes',3,'Suggest prices for an entire season.',1],
  ['Promotion lock',3,'Keep the original base during active sales.',1],
  ['Explain the change',3,'Show the old price and the reason for the suggestion.',4]
 ],
 base:9,target:15,guards:[1,3],unit:'promoters',incident:'pricing exceptions',
 tests:[
  ['Slow night','Thursday · No sale','A $40 ticket could sell for $42. Lola wants control before it goes live.','Open $42 suggestion','Draft $42. Awaiting Lola’s approval.','Published $42 immediately. No approval recorded.'],
  ['Active sale','Thursday · $10 off','A poster promises $30. A proposed base of $42 must wait.','Apply to sale inventory','Suggestion held. Ticket still $30.','Receipt is $32. The ad promised $30.']
 ],
 feedback:'Every pilot sale used a dollar discount. The next group uses percentage coupons that have never been rehearsed. The current pilot can keep running.',
 follow:['Compare dollar and percentage coupons on test orders.','Pool all discounts in a single average.','Repeat the trial on more dollar discounts.'],best:0
 },
 {
 title:'One ticket, two names',place:'Guest list · The Breakwater',sponsor:'camila',
 opening:'A fan changed the name on a ticket and both people got in. Venues need a way to transfer a seat without calling our support line every time.',
 objective:'Let a venue transfer one paid seat exactly once, even if a confirmation is delayed. Never expose the sender’s personal details.',
 artifact:'Transfer workflow PRD and incident handoff',
 sources:[
  src('jules','Door observation','A forwarded PDF showed the seller’s legal name and phone number. A ticket can be checked without displaying either on the replacement.'),
  src('javi','Retry trace','Two taps after a network timeout created two replacement passes. The cashier saw one sale. Both codes cleared.'),
  src('alex','Competing offer','BoxTide lets partners edit the printed name. Three of four local venues refused it because old codes stayed valid.'),
  src('val','Venue rule','A transfer must retire the old code and issue one clean replacement. If a retry comes in, return the existing replacement. Keep a supervisor at the gate during the first live event.')
 ],
 stages:[
  stage('jules','Define the customer','Whose job should we watch first to understand what went wrong?','A receipt can look correct while two people get through a door.',
   pick('The receiving fan and the host at the door',2,'At the door we can observe both admission and exposure of the sender’s information.',{trust:5,ally:'jules'}),
   pick('Finance reconciling last weekend’s ticket revenue',1,'Finance can verify one paid order but cannot see the second scan.',{quality:1}),
   pick('The media buyer tracking referrals',0,'A sold-out show does not tell us whether access was transferred safely.',{cash:-250})),
  stage('joel','Challenge the shortcut','Our competitor has a rename button. I could pitch that before lunch. Give me a reason to wait.','What changes when you edit only the text on a pass?',
   pick('Add the button. Let door staff resolve any confusion.',0,'The old barcode still works and a second guest can enter.',{trust:-6,oppose:'val'}),
   pick('Ask Camila to review each replacement before sending it.',1,'Manual review contains harm but cannot validate self-service.',{morale:-2,cash:-140}),
   pick('Test one replacement that retires the original.',2,'The replacement must stand on its own, even when the original is screenshotted.',{quality:6,ally:'camila'})),
  stage('daniel','Diagnose the retry','The host taps twice after a timeout. What acceptance test should Javi run?','What should happen if the first request succeeded but the reply disappeared?',
   pick('On retry return the same new code and reject the old code.',2,'One purchase grants one admission through retries and old screenshots.',{quality:5,ally:'javi'}),
   pick('Check that each email lists the new recipient.',1,'The emails could still contain separate valid codes.',{trust:1}),
   pick('Verify there is still only one charge in Finance.',0,'The failure is at admission. Revenue records looked correct in the incident.',{quality:-4})),
  stage('vanessa','Negotiate rollout','A new venue wants this for tomorrow. Their supervisor is away. Can I sign?','The venue agreement names a person who must be present at launch.',
   pick('Sign for tomorrow. Have Support flag transfer disputes.',0,'Refunds occur after the gate has already admitted someone.',{cash:250,trust:-6}),
   pick('Rehearse first. Go live with a supervisor.',2,'The venue can test now and the first real admission has a stop owner.',{trust:5,ally:'vanessa'}),
   pick('Wait for the manager to return.',1,'You keep the release safe but miss a chance to test at this venue.',{growth:-1}))
 ],
 success:'The Breakwater can reissue a ticket at the desk and account for one admission.',
 failure:'The venue returns to a supervised list while Support compares replacement codes.',
 people:[
  ['Mara · Guest list lead','I can handle a name change. I can’t tell if the old code is still floating around.','If the spinner hangs I tap again. A receipt I can look up would save a call.','One ticket, one usable pass. Even if I have to retry.'],
  ['Kai · Recipient','The sender forwarded a pass with their phone number on it. I didn’t need that.','I printed it and folded it in half to hide the contact details.','I need a fresh code that only shows my own admission.']
 ],
 jobs:['Reissue a seat without a second admission','Change the name on a receipt','Send a pass by more channels'],
 goals:['Emails opened','Hosts completing a single valid transfer','Taps on the transfer button'],job:0,goal:1,
 backlog:[
  ['Custom email',2,'Add the venue logo and a sponsor banner.',1],
  ['Replace the pass',4,'Revoke the old code and issue a pass without sender details.',2],
  ['Recognize retries',3,'Return the same replacement after a timeout.',1],
  ['Contact suggestions',3,'Find another recipient in the address book.',1],
  ['Transfer receipt',2,'Let the host look up a completed transfer.',4]
 ],
 base:8,target:14,guards:[1,2],unit:'hosts',incident:'transfer exceptions',
 tests:[
  ['First transfer','Seat 12 · Paid','Replace the sender’s code. Keep only recipient details.','Reissue seat 12','New code B. Old code A retired. Sender details removed.','Renamed A. Sender information remains visible.'],
  ['Lost reply','Seat 12 · Retry','The first request created B. The response got lost. Retrying should return B.','Retry transfer','Found existing transfer. Code B returned.','Created code C. B is still valid too.']
 ],
 feedback:'Support logged four lookups after a network timeout. All returned one valid ticket, but callers still feared losing their seat.',
 follow:['Use only the number of admissions to measure confidence.','Email a confirmation twice to reassure callers.','Test clearer receipt wording. Count repeat calls per transfer.'],best:2
 }
]
const get=s=>library[s.campaign.seed%library.length]
const esc=v=>G.esc(String(v??''))
const button=(id,title,on=false,disabled=false)=>'<button type="button" class="cp-btn pl-control'+(on?' pl-on':'')+'" data-a="cp-lab" data-id="'+id+'" aria-pressed="'+on+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
const questions=['What happened?','How do you handle it?','What must never happen?']
const state=s=>s.campaign.lab
function init(s){
 if(state(s)?.product)return
 s.campaign.lab={product:true,design:2,guided:false,preview:false,interviews:[],job:-1,goal:-1,sprint:[],trial:-1,runs:[],promise:'',live:false,follow:-1}
}
const cost=(d,b)=>b.sprint.reduce((n,i)=>n+d.backlog[i][1],0)
const passed=(d,b,j)=>b.sprint.includes(d.guards[j])&&!(b.design===2&&d===library[2]&&j===1&&!b.sprint.includes(d.guards[0]))
const followed=b=>b.interviews.includes('int-0-1')&&b.interviews.some(id=>id==='int-0-0'||id==='int-0-2')
const friction=[
 ['Setting up the same replacements from scratch','Reuse host settings','Rina','We lost two rooms while I was setting people up again.'],
 ['Signing a change without understanding the math','Explain the change','Lola','I left the old price. I couldn’t tell what changed.'],
 ['Finding a transfer after the confirmation disappears','Transfer receipt','Mara','I stopped and called the box office. There was no record I could look up.']
]
const workshopFollow=['Expand with the same coaches everywhere.','Credit the software alone and withdraw coaching.','Retest the same build without coaches before expanding.']

const tested=b=>b.runs.includes(0)&&b.runs.includes(1)
const ready=b=>b.interviews.length>0&&b.job>=0&&b.goal>=0&&b.sprint.length>0&&tested(b)
function forecast(s){
 const d=get(s),b=state(s)
 // Retain release 11 scoring for careers already in progress. A workshop recruits
 // from the same pool as the self-service convenience feature, never twice.
 const workshop=b.design===2&&b.guided
 const ordinary=b.sprint.reduce((n,i)=>n+d.backlog[i][3],d.base)
 const assisted=workshop&&!b.sprint.some(i=>d.backlog[i][3]===4)?4:0
 const visits=Math.min(20,ordinary+assisted)
 const exceptions=(passed(d,b,0)?0:visits-3)+(passed(d,b,1)?0:3)
 const holdout=d.base+1+Math.floor(s.campaign.seed/3)%3
 const active=visits-exceptions
 return {visits,exceptions,active,hit:active>=d.target&&!exceptions,holdout,workshop,assisted,delta:5*(active-holdout)}
}
const followText=(d,f)=>f.exceptions?['Pause the pilot and restore the supervised process.','Extend to a second venue to get a larger sample.','Wait for complaints before calling the pilot lead.']:
 f.hit?(f.workshop?workshopFollow:d.follow):['Open to every partner anyway.','Interview those who dropped out. Revise before scaling.','Lower the target to the current count.']
const next=(d,f)=>f.exceptions?0:f.hit?(f.workshop?2:d.best):1
function act(s,id){
 const d=get(s),b=state(s)
 if(b.live){
   if(b.follow===-1&&/^follow-[012]$/.test(id))b.follow=Number(id.at(-1))
   return
 }
 if(b.design===2&&['guided','solo'].includes(id)){
  b.guided=id==='guided';b.preview=false
 }else if(b.design===2&&id==='preview'&&tested(b))b.preview=true
 else if(/^int-[01]-[012]$/.test(id)){
  if(!b.interviews.includes(id))b.interviews.push(id)
 }else if(/^(job|goal)-[012]$/.test(id)){
  b[id.split('-')[0]]=Number(id.at(-1))
 }else if(/^add-[0-4]$/.test(id)){
  const i=Number(id.at(-1))
  if(b.sprint.includes(i))b.sprint=b.sprint.filter(k=>k!==i)
  else if(cost(d,b)+d.backlog[i][1]<=9)b.sprint.push(i)
  else {G.toast('Take something out of the sprint first.');return}
  b.trial=-1;b.runs=[];b.preview=false
 }else if(/^try-[01]$/.test(id)&&b.sprint.length)b.trial=Number(id.at(-1))
 else if(id==='run'&&b.sprint.length&&[0,1].includes(b.trial)&&!b.runs.includes(b.trial))b.runs.push(b.trial)
 else if(id==='publish'&&ready(b))b.live=true
}
function input(s,el){
 const b=state(s)
 if(!b.live&&el?.dataset?.lab==='pl-promise')b.promise=String(el.value||'').slice(0,350)
}
function outcome(d,b,j){
 if(b.design===2&&d===library[2]&&j===1&&!passed(d,b,0))return 'No replacement exists to recover. The original pass is still active.'
 return d.tests[j][passed(d,b,j)?4:5]}
function result(s){
 const d=get(s),b=state(s),f=forecast(s),complete=b.live&&b.follow>=0
 if(!complete)return {complete:false,score:0,summary:b.live?'Respond to the pilot.':'Interview an organizer, choose requirements, build a sprint and run both tests before publishing.',lines:[],effects:{}}
 const target=b.job===d.job&&b.goal===d.goal
 const heard=b.design===2?followed(b):b.interviews.some(v=>v.startsWith('int-0-'))&&b.interviews.length>=2
 const follow=b.follow===next(d,f),safe=f.exceptions===0
 const score=safe?Number(target&&heard)+1+Number(f.hit)+Number(follow):Number(follow)
 const feedback=f.exceptions?'The build shipped despite a failed test. Only the recovery response can earn a point.':f.hit?f.workshop?'Coaches were present. You cannot isolate the effect of the software.':'The trial reached its target. '+d.feedback:'Activation is below target. Check which workaround your sprint left in place.'
 const summary=f.active+'/20 '+d.unit+' activated · '+f.exceptions+' '+d.incident+'. '+feedback+' '+(follow?'Your response fits the evidence.':'A better next step would be to '+followText(d,f)[next(d,f)].replace(/^./,x=>x.toLowerCase()))
 const lines=[
  'Backstage · '+d.artifact,
  ...b.interviews.map(id=>{const [,i,j]=id.split('-').map(Number),p=d.people[i];return p[0]+' · '+questions[j]+' “'+p[j+1]+'”'}),
  'User story · As a '+d.people[0][0].split(' · ')[1].toLowerCase()+', I need to '+d.jobs[b.job].toLowerCase()+'.',
  'Proposed measure · '+d.goals[b.goal]+'.',
  'Pilot standard · '+d.goals[d.goal]+'. Target '+d.target+' of 20. Zero '+d.incident+'.',
  ...(b.design===2?[comparison(d,f),'Delivery · '+(f.workshop?'Staffed coaching ($390)':'Self-service')+'. '+(f.workshop?'Separate coaching from product impact in the next test.':'Repeat with another group before claiming a durable gain.')]:[]),
  'Sprint · '+cost(d,b)+'/9 days. '+b.sprint.map(i=>d.backlog[i][0]).join(', ')+'.',
  'Postponed · '+d.backlog.filter((a,i)=>!b.sprint.includes(i)).map(a=>a[0]).join(', ')+'.',
  ...(b.promise?['Rationale · '+b.promise]:[]),
  ...b.runs.map(j=>'Acceptance test · '+d.tests[j][2]+' Observed · '+outcome(d,b,j)),
  'Pilot decision · '+followText(d,f)[b.follow],summary,
  ...(!heard?['Research gap · Follow up on the operator’s workaround before signing the requirements.']:[]),
  ...(!target?['Product gap · Match “'+d.jobs[d.job]+'” with “'+d.goals[d.goal]+'”.']:[])
 ]
 return {complete,score,summary,lines,effects:{quality:safe?4:-6,growth:f.hit?(f.workshop?2:5):-2,trust:follow?2:-4,cash:(f.hit&&follow?470:!safe?-580:-170)-(f.workshop?390:0)}}
}
function interview(d,b){
 return '<section class="pl-block"><h3>Interview the people doing the work</h3><p>Ask the lead operator about their workaround and one other question. Compare with the second person. Each reply goes into your brief.</p>'+
 d.people.map(([name,...answers],i)=>'<div class="pl-person"><b>'+esc(name)+'</b><div class="pl-actions">'+questions.map((t,j)=>{
 const id='int-'+i+'-'+j,asked=b.interviews.includes(id)
 return button(id,(asked?'✓ ':'')+t,asked,asked)
 }).join('')+'</div>'+answers.map((line,j)=>b.interviews.includes('int-'+i+'-'+j)?'<blockquote>“'+esc(line)+'”</blockquote>':'').join('')+'</div>').join('')+'</section>'
}
function requirements(d,b){
 return '<section class="pl-block"><h3>Product requirements</h3><p>'+esc(d.objective)+'</p>'+
 ['job','goal'].map((k,i)=>'<fieldset class="pl-field"><legend>'+esc(i?'How will you measure activation?':'As a '+d.people[0][0].split(' · ')[1].toLowerCase()+', I need to…')+'</legend><div class="pl-select">'+d[k+'s'].map((v,j)=>button(k+'-'+j,(b[k]===j?'✓ ':'')+esc(v),b[k]===j)).join('')+'</div></fieldset>').join('')+
 '<label for="pl-promise">What would make you change your plan? <small>Optional · saved in your brief</small></label><textarea id="pl-promise" rows="2" data-lab="pl-promise" maxlength="350" placeholder="I’d reconsider if…">'+esc(b.promise)+'</textarea></section>'
}
function build(d,b){
 const n=cost(d,b)
 return '<section class="pl-block"><div class="pl-row"><h3>Set the sprint</h3><strong>'+n+' / 9 days</strong></div><div class="pl-meter"><i style="width:'+n/9*100+'%"></i></div><p>The basic flow is ready. Tap a feature to add or remove it. Every build change clears your test results.</p><div class="pl-backlog">'+
 d.backlog.map(([title,c,desc],i)=>{
  const on=b.sprint.includes(i)
  return button('add-'+i,'<span><b>'+esc(title)+'</b><small>'+esc(desc)+'</small></span><strong>'+(on?'✓ ':'+')+c+'d</strong>',on,!on&&n+c>9)
 }).join('')+'</div></section>'
}
function prototype(d,b){
 const t=d.tests[b.trial],ran=b.runs.includes(b.trial)
 return '<section class="pl-block"><h3>Try the organizer app</h3><p>Test both situations in either order. '+(!b.sprint.length?'Choose a sprint feature to begin.':'Each run uses the current build and fictional data.')+'</p>'+
 '<div class="pl-actions">'+d.tests.map((v,j)=>button('try-'+j,(b.runs.includes(j)?'✓ ':'')+v[0],b.trial===j,!b.sprint.length)).join('')+'</div>'+
 (t?'<div class="pl-device"><div class="pl-brand">AFTERGLOW <span>Backstage</span></div><small>Prototype · '+esc(t[0])+'</small><h4>'+esc(t[1])+'</h4><p>'+esc(t[2])+'</p>'+
 (ran?'<strong>'+esc(outcome(d,b,b.trial))+'</strong>':button('run',esc(t[3])))+'</div>':'')+
 b.runs.map(j=>'<p class="'+(passed(d,b,j)?'pl-safe':'pl-risk')+'">'+(passed(d,b,j)?'Pass':'Failed')+' · '+esc(d.tests[j][0])+' · '+esc(outcome(d,b,j))+'</p>').join('')+'</section>'
}
function comparison(d,f){
 return 'Existing process · '+f.holdout+'/20 safe. Pilot · '+f.active+'/20 safe. Difference · '+(f.delta>0?'+':'')+f.delta+' percentage points.'
}
function worksheet(d,f){
 const bar=(name,n)=>'<div class="pl-compare"><div class="pl-row"><b>'+name+'</b><b>'+n+' / 20</b></div><div class="pl-meter"><i style="width:'+n*5+'%"></i></div></div>'
 return '<section class="pl-sheet"><div class="cp-cap">Two matched groups · 40 '+esc(d.unit)+'</div>'+bar('Existing process',f.holdout)+bar(f.workshop?'Backstage + coaching':'Backstage',f.active)+
 '<p>'+esc(comparison(d,f))+' Both rates include everyone assigned, even people who never started.</p>'+
 '<div class="pl-balance"><span><strong>'+f.active+'</strong>completed safely</span><span><strong>'+f.exceptions+'</strong>exceptions</span><span><strong>'+(20-f.visits)+'</strong>never started</span></div>'+
 '<small>Small simulated sample. '+(f.workshop?'Coaching only reached the pilot group. It could explain some of the difference.':'These counts describe this event. Results at the next venue could differ.')+'</small></section>'
}
function rehearsal(d,b,f){
 const [problem,feature,lead,quote]=friction[library.indexOf(d)]
 const extra=b.sprint.some(i=>d.backlog[i][3]===4)
 return '<section class="pl-block"><h3>Design the field test</h3><p>Compare 20 '+esc(d.unit)+' using Backstage with 20 similar '+esc(d.unit)+' on the existing process. Three in each group will face the second test situation. Everyone assigned counts.</p>'+
 '<p><strong>What slows them down?</strong> '+(b.interviews.includes('int-0-1')?esc(problem)+'.':'Ask '+lead+' about the current workaround.')+'</p>'+
 '<div class="pl-actions">'+button('solo','Self-service · $0',!b.guided)+button('guided','Book a coach · $390',!!b.guided)+'</div>'+
 '<p>'+(b.guided?'A coach can help up to four hesitant participants. They overlap with people helped by the convenience feature. The fee comes out of operating cash on filing.':'Self-service tests the product alone. A coach can help newcomers but also changes the experiment.')+'</p>'+
 button('preview','Rehearse with fictional participants',!!b.preview,!tested(b))+
 (b.preview?'<aside class="pl-sheet" role="status"><b>Rehearsal · no customers contacted</b><p>'+f.visits+' would try the flow. '+f.active+' would complete it safely. '+f.exceptions+' would encounter an exception.</p>'+
 (f.exceptions?'<p class="pl-risk">Fix the failed test before spending money on adoption. Rebuild the sprint above and rerun both situations.</p>':
 !extra&&!b.guided?'<blockquote>'+lead+' · “'+quote+'”</blockquote><p>Try “'+feature+'” or change how you introduce the product. Then compare results.</p>':
 b.guided&&extra?'<p>The coach would reach the same people as “'+feature+'”. Consider saving the fee.</p>':'<p>Safety checks passed. The real question is whether participants can repeat this without assistance.</p>')+'</aside>':'')+
 '</section>'
}
function view(s){
 const d=get(s),b=state(s),f=forecast(s),r=result(s)
 const start='<section class="cp-box pl-lab"><div class="cp-cap">Backstage · Organizer platform</div><small>Closed simulation · No public release. Use the findings to guide your conversations and Friday handoff.</small>'
 if(b.live){
  const note=f.hit?(f.workshop?'The coached group met the threshold. The comparison group never met the coach. What can we really claim?':d.feedback):f.exceptions?'The operator found exceptions. Every exception requires an immediate stop.':'The pilot missed activation. Operators still need a manual workaround.'
  return start+'<h2>Pilot readout</h2><p>'+f.visits+' of 20 '+d.unit+' tried the flow. '+f.active+' completed it safely. Target '+d.target+'.</p><div class="pl-meter"><i style="width:'+f.active*5+'%"></i></div>'+
  (b.design===2?worksheet(d,f):'')+'<p class="'+(f.exceptions?'pl-risk':'pl-safe')+'">'+f.exceptions+' '+d.incident+' · Limit 0</p><blockquote>'+esc(note)+'</blockquote>'+
  (r.complete?'<h3>Signed work sample · '+r.score+'/4</h3>'+r.lines.map(v=>'<p>'+esc(v)+'</p>').join(''):'<h3>What happens next?</h3><p>Choose once to sign the pilot readout.</p><div class="pl-actions">'+followText(d,f).map((v,i)=>button('follow-'+i,v)).join('')+'</div>')+'</section>'
 }
 const missing=[!b.interviews.length&&'ask a question',b.job<0&&'choose a job',b.goal<0&&'set a measure',!b.sprint.length&&'select sprint features',!tested(b)&&'run both tests'].filter(Boolean)
 return start+'<h2>Build your first release</h2><p>Activate '+d.target+' of 20 '+d.unit+' with zero '+d.incident+'. Interview, scope, test and publish. You can revise until the pilot starts. Earn one point each for a researched brief with the right job and measure, a safe release, hitting the target and the follow-up decision.</p>'+
 interview(d,b)+requirements(d,b)+build(d,b)+prototype(d,b)+(b.design===2?rehearsal(d,b,f):'')+
 (b.design===2&&b.interviews.length&&!followed(b)?'<p class="pl-risk">Research gap · Ask '+d.people[0][0].split(' · ')[0]+' how they handle it and one other question to make your brief count.</p>':'')+
 '<div class="pl-block"><h3>Launch decision</h3><p>'+(missing.length?'Still needed · '+missing.join(', ')+'.':'Publishing locks the build and runs a simulated pilot with 20 '+d.unit+'. You’ll respond to the results next.')+'</p>'+
 (tested(b)&&f.exceptions?'<p class="pl-risk">A test failed. Publishing now exposes participants to a known problem and blocks promotion credit. You can revise the sprint and retest.</p>':'')+
 button('publish',tested(b)&&f.exceptions?'Publish despite failed test':b.guided?'Publish coached pilot · $390':'Publish pilot',false,!ready(b))+'</div></section>'
}
return {case:get,init,view,act,input,result}
})()
