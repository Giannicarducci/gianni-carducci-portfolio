(()=>{
'use strict'
const root=document.getElementById('app'),dialog=document.getElementById('dialog');
const KEY='launchcity.local.l1.ai2',OPTIONS=KEY+'.options'
let tourReturn='menu',castReturn='menu',s,parked=null,originalWeek=null,options={reduce:false},screen='menu',dialogKey='',timer,failed=false,sessionToast=[],onTurn=false;
function fresh(variant=0){return {version:2,variant,player:(Saves.hosted()||globalThis.location?.pathname?.startsWith('/launchcity'))?'Sam':'Gianni',min:550,phase:'play',page:'hub',vip:'open',tool:'',contact:'',met:{},read:{sofia:true,val:true},ev:{},log:[],notes:'',meetings:{},events:[],spot:'club',started:false,intro:0}}
function read(){
 try{let obj=JSON.parse(localStorage.getItem(KEY));options=JSON.parse(localStorage.getItem(OPTIONS))||options;if(obj?.version===2&&obj.ev&&obj.log&&obj.read)return obj}catch{failed=true}
 return fresh(Math.random()<0.5?0:1)
}
s=read()
Flow.audioSettings(options)
Mic.bind(()=>({s,screen,dialog:dialog.open?dialogKey:'',voice:options.voice!==false}))
function save(){try{if(!parked&&!originalWeek&&(s.started||s.studio||s.roster)){Saves.changed(s)}localStorage.setItem(OPTIONS,JSON.stringify(options))}catch{if(!failed)toast('Saving is unavailable. Keep this tab open.');failed=true}}
function toast(msg){
 if(onTurn){sessionToast.push(msg);return}
 if(dialog.open){
  const alert=dialog.querySelector('.dialogNote')||document.createElement('p')
  alert.className='dialogNote';alert.setAttribute('role','status');alert.textContent=msg
  dialog.querySelector('.modalBody')?.prepend(alert);dialog.scrollTop=0
  clearTimeout(timer);timer=setTimeout(()=>alert.remove(),4000);return
 }
 const el=document.getElementById('toast');clearTimeout(timer);el.textContent=msg;el.classList.add('up');timer=setTimeout(()=>el.classList.remove('up'),3400)
}
function record(title,detail){s.log.unshift({time:s.min,title,detail})}
function gain(key,title,body,source){
 if(s.ev[key])return;s.ev[key]={title,body,source,time:s.min};toast('Evidence saved · '+title)
}
function spend(mins,title,detail,staffing=false){
 if(s.phase!=='play'||mins<0||!Number.isFinite(mins)||s.min+mins>720){toast('Too close to noon. You can still edit the sprint board.');return false}
 const before=s.min;s.min+=mins;record(title,detail);Company.tick(s);People.tick(s);Director.interrupt(s,before,title);if(!staffing)Career.clock(s)
 function news(k,t,text){Chat.notify(s,k,text,t);s.events.unshift({k,t,text});toast('New message from '+Chat.people[k].name.split(' ')[0])}
 if(before<615&&s.min>=615)news('vanessa',615,s.vip==='promised'?'I put two weeks in the client recap. Val’s asking whether that includes mobile check-in. Are we sure?':s.vip==='open'?'Val has our two-week estimate in her notes. Can I put it in the client recap?':'I’ve held the date. Val wants to know what we can test before Friday.')
 if(before<675&&s.min>=675)news('sofia',675,s.ev.ledger?'Finance saw your request. Bring the number you can stand behind and what it means for our fees.':'Marcus is taking an update to the board. Tell me at noon which numbers you trust and why.')
 if(before<705&&s.min>=705)toast('15 minutes or less until your noon review.')
 if(s.min===720)toast('It’s noon. Take your sprint board to Sofia.')
 return true
}
function go(name){
 if(['restart','settings','help','ai','coach','team'].includes(name))return modal(name)
 if(s.phase!=='play'){s.page='plan';return}
 if(name==='log'&&s.page!=='log')s.from=s.page;
 s.page=name
}
function bt(a,id,body,cls='btn',attrs=''){return '<button class="'+cls+'" data-a="'+a+'" data-id="'+esc(id)+'" '+attrs+'>'+body+'</button>'}
const dot=(a,i,t)=>bt(a,'',icon(i,21),'round','aria-label="'+t+'" title="'+t+'"')
const link=(to,body,cls)=>bt('go',to,body,cls)
const aiBadge=()=>bt('ai','',icon('bolt',18)+'<span>'+(AI.ready()?AI.label():'Enable AI')+'</span>','engineBadge'+(AI.ready()?' connected':''),'aria-label="AI settings · '+AI.label()+'"')
const util=()=>'<div class="row">'+aiBadge()+dot('sound',radio.on?'sound':'mute',radio.on?'Mute radio':'Turn radio on')+dot('settings','gear','Settings')+'</div>'
const loc=()=>'<div class="loc">'+sunset+'<span>SOL BAY<small>FLORIDA</small></span></div>'
const radioUI=()=>`<div class="row"><button class="radioBtn" data-a="sound" aria-label="${radio.on?'Pause':'Play'} Sol Bay FM"><span class="round">${icon(radio.on?'pause':'play',16)}</span><span><small>SOL BAY FM</small><b>${radio.title}</b></span><span class="wave ${radio.on?'live':''}">${[7,14,22,12,19,9,15,6].map((v,i)=>'<i style="--h:'+v+'px;--d:-'+i*.17+'s"></i>').join('')}</span></button>${radio.on?bt('skipTrack','',icon('chevron',17),'trackNext','aria-label="Next track"'):''}</div>`
function menu(){return `<main class="cover"><div class="atop">${loc()}${util()}</div>
<div class="menuMain">${mark}<div class="tagline">Product Manager Simulator</div>
<div class="menuActions">${bt(s.started?'start':'mix-start','','<span>'+icon('play',24)+(s.started?s.phase==='done'?'View results':'Continue':'Start career')+'</span>','heroBtn')}</div>
<div class="subMenu">${bt('cp-map','',icon('map',16)+' Career map','menuMinor cp-map-key')}${bt('saves','',icon('users',16)+' '+Saves.label(),'menuMinor')}${!s.started?bt('start','',icon('phone',15)+' Checkout only','menuMinor'):''}${bt('quick-info','',icon('bolt',16)+' Quick play <small>2 min</small>','menuMinor rq-start')}${bt('tour','outside',icon('map',16)+' Visit Afterglow','menuMinor')+bt('cast','',icon('users',16)+' Cast','menuMinor')+bt('help','',icon('info',16)+' How to play','menuMinor')}${s.started?'<span>Level 01 · '+(s.independent?'Independent':'Coached')+'</span>':bt('independent','',icon(s.independent?'star':'users',16)+(s.independent?' Independent':' Coached'),'menuMinor','title="Switch automatic hints on or off. Advice is always available." aria-pressed="'+!s.independent+'"')}</div>
</div><div class="bottom">${radioUI()}<div class="chapter"><b>${s.campaign?"Career":"Level 01"}</b> ${s.campaign?'Level '+s.campaign.level+' · '+Campaign.roles[s.campaign.level]:s.story?'Week '+s.story.week:s.company?.week>1?'Week '+Number(s.company.week):'Your first Monday'}</div></div></main>`}
const keys=['marcus','daniel','vanessa','camila','sofia','val']
function unread(){return keys.filter(k=>!s.read[k])}
const nav=[['hub','home','HQ'],['office','users','Office'],['chat','chat','Messages'],['desk','bag','Workspace'],['map','map','City'],['calendar','calendar','Calendar'],['log','note','Notes'],['plan','plan','Sprint']]
function dock(){return '<nav class="dock" aria-label="Game navigation">'+nav.map(([k,i,l])=>bt('nav',k,'<span>'+icon(i,22)+(k==='office'&&Company.news(s)?'<b>'+Company.news(s)+'</b>':k==='chat'&&unread().length?'<b>'+unread().length+'</b>':'')+'</span>'+l,'dockApp '+(s.page===k?'active':''),s.page===k?'aria-current="page"':'')).join('')+'</nav>'}
function hud(){
 if(s.phase==='done')return Debrief.header(s,util(),Flow.voiceButton(options),sunset)
 const left=720-s.min;return `<header class="hud">
${bt('objective','',sunset+'<span class="hudTitle"><small>'+(originalWeek?'PRACTICE':parked?'QUICK PLAY':'LEVEL 01')+'</small><strong>'+(s.company?.week>1?'Monday · Week '+Number(s.company.week):'Your first Monday')+'</strong></span>','row mission','aria-label="Mission objectives"')}
<div class="clock">${icon('clock',19)}<b>${s.phase==='done'?'8:00 PM':s.phase==='friday'?(Floor.on(s)?'Live feed':'7:40 PM'):time(s.min)}</b><span class="until">${s.phase==='play'?left?left+' min to review':'Sprint due':s.phase==='done'?'Week in review':s.phase==='friday'?'Friday':'Noon review'}</span></div>
<div class="row hudRight">${parked||originalWeek?bt('menu','',icon('close',17)+(originalWeek?' End replay':' Exit practice'),'btn ghost rq-exit'):Work.badge()}${People.badge(s)}${Flow.voiceButton(options)}${bt('coach','',face('mentor',30)+'<span>Advice</span>','coachBtn','aria-label="Ask for advice from coworkers or Rae" title="Ask for advice"')}${s.phase==='play'?bt('go','log',icon('note',18)+Object.keys(s.ev).length,'noteCount','aria-label="View evidence"'):''}${dot('settings','gear','Settings')}</div>
</header>`
}
const vipStatus=()=>({open:'Vanessa is waiting for a reply about a two-week estimate.',promised:'You backed a two-week VIP date. The team has not approved it.',held:'Sales is holding off on a date for the VIP feature.',repaired:'You withdrew the two-week commitment. Val expects an update.'})[s.vip]
const meetings={
 standup:['Engineering stand-up',15,'daniel','Compare a device test with the open bug list.',s=>s.variant?'I can find a valid ticket in the wallet, but on the older phone the confirmation event never reached our report. We have 10 team-days. Reconnecting tracking takes three.':'The new form on the older phone freezes before we contact the bank. No ticket. We have 10 team-days. Repairs and regression tests take five.','tech','Device test with Daniel'],
 listening:['Listen to a customer call',15,'camila','Listen to a buyer describe the confirmation screen.',s=>s.variant?'I never saw a success screen, but my ticket was in the wallet. I almost paid twice before I found it.':'I pressed Pay on my old phone three times. Nothing happened. There was no ticket in my wallet and the bank showed no charge.','customer','Buyer call'],
 partner:['Mirage walkthrough',20,'val','Talk through Friday’s entrance setup with Val.',s=>'We lose time matching names to the main queue. Can I test a separate guest list with one door host on Friday? I need a way to get people in faster, even if it’s manual.','venue','Mirage walkthrough']
}
function calendar(){
 return `<div class="solo stack"><div class="eyebrow">Monday · Sol Bay</div><h1>Calendar</h1><div class="panel meetingFixed"><div class="eyebrow">12:00 PM · Boardroom</div><h2>Week-one brief with Sofia</h2><p class="muted">Your assessment and three priorities. Presenting ends the morning.</p>${link('plan','Prepare brief','btn alt')}</div>
 <div class="panel stack"><h2>Team room</h2><p>Bring two colleagues together around your own question or catch up on their discussions.</p><div>${Company.standupButton(s)} ${bt('room','','Open team room','btn alt')}</div></div><h2>Available meetings</h2><p class="muted">The team can meet now. Reserving a block starts the meeting.</p>
 ${Object.entries(meetings).map(([k,[name,cost,who,about]])=>`<div class="panel meetingCard"><div class="row">${face(who,48)}<div><h3>${name}</h3><p class="muted">${about}</p></div></div>${s.meetings[k]?bt('contact',who,'View recap','btn alt'):bt('meetAsk',k,icon('clock',16)+' '+cost+' min','btn ghost',s.min+cost>720?'disabled':'')}</div>`).join('')}
 <h2>Commitments</h2><div class="panel stack"><p>${vipStatus()}</p><div>${bt('contact','vanessa','Message Vanessa','btn alt')}</div></div></div>`
}
function log(){
 const ev=Object.values(s.ev).reverse()
 return `<div class="solo stack"><div class="spread wrap"><h1>Field notes</h1>${bt('return','',icon('back')+' Return','btn ghost')}</div>
 <p class="muted">The team board shows Sofia when you check the bank and engineering trace. Marcus sees bank and fee memo checks. Your notes stay private.</p>
 <div class="row wrap">${['Evidence','Timeline','My notes'].map((v,i)=>bt('tab',i,v+(i===0?' · '+ev.length:''),(s.tab||0)===i?'btn':'btn ghost')).join('')}</div>
 ${s.tab===2?`<label class="stack">Private notebook<textarea rows="9" id="fieldnotes" maxlength="6000" placeholder="What do you need to verify before noon?">${esc(s.notes)}</textarea></label><span class="muted">For your reference only. These notes do not affect your score.</span>`:s.tab===1?s.log.map(o=>`<article class="panel stack"><span class="eyebrow">${time(o.time)}</span><h3>${esc(o.title)}</h3><p class="muted">${esc(o.detail||'')}</p></article>`).join('')||'<p>No actions yet.</p>':ev.map(o=>`<article class="panel stack"><span class="eyebrow">${esc(o.source)} · ${time(o.time)}</span><h3>${esc(o.title)}</h3><p class="muted">${esc(o.body)}</p></article>`).join('')||'<p>Ask questions or investigate in the workspace. Findings will appear here for your brief.</p>'}
 <div>${link('plan','Open sprint board')}</div></div>`
}
function game(){
 if(s.campaign)return Campaign.view(s)
 if(s.story)return Story.view(s,aiBadge(),dot('settings','gear','Settings'))
 let body=s.page==='agents'?Agents.view(s):s.page==='standup'?Standup.view(s):s.page==='office'?Company.view(s):s.page==='incident'?Incident.view(s):s.page==='trace'?Flow.trace(s):s.page==='call'?Flow.call(s):s.page==='hub'?Flow.hub(s):s.page==='map'?City.view(s):s.page==='chat'?(!s.contact?Company.contacts(s):'')+Chat.view(s):s.page==='desk'?Desk.view(s):s.page==='calendar'?calendar():s.page==='log'?log():s.page==='sense'?Sense.view(s):Floor.on(s)?Floor.view(s,options):Plan.view(s)
 const focus=s.page!=='hub'&&s.page!=='map';
 return `<div class="game sc-${s.page} ph-${s.phase} ${focus?'inApp':''} ${s.phase!=='play'?'finish':''}">${hud()}${focus?'<main class="pane">'+body+'</main>':body}${s.phase==='play'?dock():''}</div>`
}
function modal(k,id=''){
 if(s.page==='agents')Agents.stop(s)
 Mic.leave()
 dialogKey=k;let t='',b=''
 const item=(title,body)=>'<div><h3>'+title+'</h3><p class="muted" style="margin-top:5px">'+body+'</p></div>'
 dialog.className=k==='work'?'workDialog':k==='team'?'teamDialog':''
 if(k==='cp-map'){t='Career map';b=Campaign.map(s)}
 else if(k==='cp-promote'){t='Your new role';b=Campaign.accept(s)}
 else if(k==='cp-help'){t='Rae Morgan · PM coach';b=Campaign.coach(s)}
 else if(k==='cp-reset'){t='Start over?';b=item('Keep your work sample','Starting a new career replaces the active save. Download the portfolio first to keep a copy.')+bt('cp-export','all','Save portfolio','btn alt')+bt('cp-reset','','Start fresh')+bt('dismiss','','Keep this career','btn ghost')}
 else if(k==='saves'){t='Account & saves';b=Saves.view(s)}
 else if(k==='settings'&&s.campaign){
  t='Campaign settings'
  b=bt('ai','',AI.label()+' · Local AI','btn alt')+bt('cp-help','','Ask Rae','btn alt')+(s.campaign.practice?bt('cp-leave','','Leave practice'):bt('saves','',Saves.label(),'btn alt')+bt('cast','','Cast & behavior','btn alt')+bt('cp-map','','Career map','btn alt')+bt('menu','','Main menu','btn ghost'))
 }
 else if(k==='people'){t='People office';b=People.view(s)}
 else if(k==='story-help'){t='Rae Morgan · PM coach';b=Story.advice(s)}
 else if(k==='dispatch'){t='Mirage escalation';b=Dispatch.card(s)}
 else if(k==='advice'){t='Ask for advice';b=Coach.view(s,id)}
 else if(Company.privateLine(k)){t='Private line';b=Coach.link(s,k)+Company.box(s,k)}
 else if(k==='panel'){t='Promotion interview';b=Career.panel(s)}
 else if(k==='before-noon'){
  t='Before you present'
  const open=s.alerts.filter(q=>['waiting','acknowledged','unsafe'].includes(q.state))
  b='<p>Presenting takes you straight to noon. The team will act on your last instructions.</p>'+Company.edge(s)+Dispatch.tile(s,'noon-'+id)+open.map(x=>bt('call',x.k,face(x.k,38)+'<span><strong>Call '+Chat.people[x.k].name.split(' ')[0]+'</strong><small>'+esc(x.text)+'</small></span>'+icon('phone'),'cr-choice')).join('')+
    (Object.values(s.city?.visits||{}).some(v=>!v.done)?bt('nav','map','Resume unfinished field visit','btn alt'):'')+
    bt('present-now',id,'Present now','btn ghost')+bt('dismiss','','Back to sprint','btn alt')
 }
 else if(k==='standby'){t=s.crisis.pick?'Your sponsor':'One relief shift';b=Career.desk(s)}
 else if(k==='profile'){t='Career record';b=Career.profile(s)}
 else if(k==='offer'){t='Your decision';b=Career.offer(s,id)}
 else if(k==='quick-info'){t='Play the final shift';b=Debrief.quickInfo()}
 else if(k==='work'){t='PM work assistant';b=Work.view()}
 else if(k==='ai'){t='Local AI';b=AI.settings()
  if(!s.story&&s.phase==='done'&&screen==='game'&&!s.weekReview?.generated)b=(AI.ready()?bt('ending-ai','',icon('bolt',17)+' Generate Sofia’s review'):'<p class="muted">Connect below, then select Generate Sofia’s review. Your decisions stay locked.</p>')+b
  const pending=s.chat?.pendingAI
  if(screen==='game'&&['chat','call'].includes(s.page)&&pending&&pending===s.contact&&Chat.canRetry(s,pending))b=(AI.ready()?bt('chat-retry',pending,'Get AI reply · 0 min'):'<p class="muted">Connect a model here to replace the last scripted reply without spending another turn.</p>')+b
 }
 else if(k==='team'){t='Team trust';b=Company.standupButton(s)+bt('room','',icon('chat')+' Team room')+Culture.view(s,id)}
 else if(k==='room'){t='Team room';b=Company.standupButton(s)+Room.view(s)}
 else if(k==='interruption'){t='Incoming call';b=Flow.incoming(s,id);Flow.cue('message');Flow.say(id,s.alerts.find(a=>a.k===id)?.text)}
 else if(k==='coach'){t='Ask for advice';b=Coach.home(s)+Director.coaching(s)}
 else if(k==='settings'&&s.story&&screen==='game'){
   t='Settings'
   b=bt('saves','',Saves.label(),'btn alt')+bt('ai','',AI.label()+' · Local AI','btn alt')+bt('career-profile','','Career record','btn alt')+bt('cast','','Cast & behavior','btn alt')+bt('story-help','','PM advice','btn alt')+bt('menu','','Main menu','btn alt')+bt('restart','',s.phase==='done'?(s.careerResult?.ended?'New career':'Next week'):'Restart this week','btn ghost')+'<p class="muted">Your progress saves in this browser. Restarting an unfinished week keeps the assignment.</p>'
 }
 else if(k==='settings'){
  t='Settings'
  b=(parked||originalWeek?'':bt('saves','',Saves.label(),'btn alt'))+bt('ai','',icon('bolt')+' Local AI · '+AI.label(),'btn alt')+(screen==='game'&&!parked&&!originalWeek?(s.career?bt('career-profile','',icon('award')+' Career record','btn alt'):'')+bt('cast','',icon('users')+' Cast & behavior','btn ghost')+bt('team','',icon('users')+' Team trust','btn ghost'):'')+'<div class="spread"><b>Character voices</b>'+bt('voice','',options.voice===false?'Off':'On','btn alt')+'</div><div class="spread"><b>Sound effects</b>'+bt('effects','',options.effects===false?'Off':'On','btn alt')+'</div><div class="spread"><b>Sol Bay FM</b>'+bt('sound','',radio.on?'On':'Off','btn alt')+'</div><div class="spread"><b>Reduced motion</b>'+bt('reduce','',options.reduce?'On':'Off','btn alt')+'</div>'+
  (document.fullscreenEnabled?bt('full','',icon('full')+(document.fullscreenElement?'Exit full screen':'Full screen'),'btn ghost'):'')+bt('help','',icon('book')+' How to play','btn ghost')+
  (parked||originalWeek?bt('menu','',icon('back')+(originalWeek?' Back to original review':' Exit practice'),'btn alt'):s.started?(screen!=='menu'?bt('menu','',icon('home')+' Main menu','btn alt'):'')+bt('restart','',icon('refresh')+' Restart level','btn ghost'):'')+
  '<p class="muted">'+(parked||originalWeek?'Practice is temporary. Your career is safe.':Saves.linked()?'Playing your Google career. Check Account & saves before closing.':failed?'This browser has blocked local saving. Keep the game open.':'Progress saves in this browser. Clearing site data will remove your save.')+'</p>'
 }else if(k==='help'){
 t='How to play'
 b=item('You lead the assignment','Start career rotates product problems and the full checkout simulation. The first week opens outside checkout. Use HR to contact Joshune Substach. You can be fired for failing a recovery plan or closing with $2,000 or less in reserve. A voluntary move is a separate ending.')+item('A field assignment','Use Evidence to compare the accounts. Reading a record spends the listed time. Staff can advance proposals and book rehearsals while you work. Open Team to lead a decision before noon. Write Your brief, choose a safe rollout and handle Friday’s change.')+item('Ask for advice','Tap Rae’s portrait for a free coaching prompt. In Team, choose someone on duty and ask them to challenge your thinking. HR is always available in a career week. Keep real personal details out of this fictional game.')+item('Checkout weeks','The phone test, city visits, HQ calls and Sprint board below belong to the full checkout simulation. You can also choose Checkout only from a fresh title screen.')+item('Resolve the Mirage escalation','Open Office or Sprint. Compare the two records and choose an owner. This separate problem changes every shift. The first week is practice. From week two a supported handoff is required for promotion credit.')+item('Take the phone','Try the checkout. Check the wallet and bank before telling anyone to pay again.')+item('Work the floor','From HQ, call a teammate and choose Start voice. Pause to send. Use My turn to interrupt or Stop mic to switch to typing. Each understood direct reply costs five game minutes. Guided clarification is free. Enable AI for generated dialogue.')+item('Open the office','Twelve people can act while you work. Their decisions stand at the listed time. Join the ones worth your time. Cast lets you set colleagues on or off duty. Meet the new team in Office. Start a stand-up with any two colleagues, or talk to them in private. Each promotion requires strong weekly evidence, field results and a panel interview.')+item('Pick two visits','Open City to work the entrance, interview a buyer or take a board meeting. Each visit costs 25 minutes. Start at Mirage by 10:30, Pier 8 by 11:15 or HQ by 11:35.')+item('Win the lead','You and Alex share one relief shift. Reserve it in HQ or Sprint by 10:50. Make a commitment to a colleague if you want a sponsor. Check Career record in Settings for promotion criteria.')+item('Run the week','Trace the money, then open Sprint. Give the team three jobs. Settle the schedule and the forecast at noon. Run the door on Friday.')+item('Friday review','See how your instructions played out at Mirage. Open Sofia’s review and select Why? for the decisions behind it. Try Friday again without changing your career.')+item('Need help?','Ask AI drafts work for you to review. Your mentor offers hints in coached play. Voice, sound and motion controls are in Settings.')+bt('dismiss','','Got it')
 }else if(k==='restart'&&Campaign.canEnter(s)&&s.mix){
 t='Promotion available';b=Campaign.accept(s)
 }else if(k==='restart'){
 const forfeit=s.careerResult?.panel?.step===1&&!s.careerResult.panel.done
 t=s.careerResult?.ended?'Start a new career?':s.phase==='done'?'Take another Level 1 case?':'Restart Level 1?';b=(forfeit?'<p class="cr-warn">Leaving midway through the interview costs one promotion credit. Your rival gains four points. Choose Keep this one to finish your interview first.</p>':'')+'<p>'+(s.careerResult?.ended?'Your final role stays in Past careers. You’ll start as an Associate PM with fresh relationships.':s.phase==='done'?'The next case keeps your career record. The full review, any unfinished interview and open offer will be replaced. Save your work sample first.':'You’ll lose this week’s work. Your career record stays intact.')+'</p><label class="row"><input id="solo-run" type="checkbox" '+(s.independent?'checked':'')+'> Independent · no automatic hints. Ask for advice anytime.</label>'+(s.careerResult?.ended?'':'<label class="row"><input id="carry" type="checkbox" checked> Keep a little of the team’s trust in the next case</label>')+'<div class="row wrap">'+bt('confirmRestart','',s.mix&&s.phase!=='done'?'Restart this week':'Start new case')+(!s.mix?bt('mix-next','','Switch to rotating career','btn alt'):'')+bt('dismiss','','Keep this one','btn alt')+'</div>'
 b=Campaign.invitation(s)+b
 }else if(k==='objective'){
 t='Your assignment'
 b=item('Noon · Sofia Reyes','Explain the situation and propose three priorities for this week. Be ready to explain your trade-offs.')+item('What you’re being evaluated on','Understanding users, checking evidence, setting direction, leading delivery, aligning people and measuring the result. Missing a hint won’t lock you out.')+(s.career&&!s.quick&&!s.retry?bt('career-profile','',icon('award')+' My career','btn alt')+Career.standby(s):'')+(s.company&&s.phase==='play'?item(Company.scenario(s)[0],Company.scenario(s)[3])+Director.pending(s):'')+item('Current commitments',vipStatus())+item('Time left',s.phase==='play'?(720-s.min)+' minutes for research. At noon you can still prepare your brief.':'The morning is over. Your submitted brief is locked.')+bt('dismiss','','Got it')
 }else if(k==='meetAsk'||k==='recap'){
 const [name,cost,who,about,answer]=meetings[id];t=name;b='<div class="row">'+face(who,54)+'<div><h3>'+Chat.people[who].name+'</h3><p class="muted">'+Chat.people[who].role+'</p></div></div>'
 b+=k==='meetAsk'?item(time(s.min)+' – '+time(s.min+cost),about)+bt('meet',id,'Start meeting · '+cost+' min'):'<p>“'+answer(s)+'”</p><span class="muted">Saved to your field notes.</span>'+bt('contact',who,'Ask a follow-up')+bt('dismiss','','Back to calendar','btn ghost')
 }
 dialog.innerHTML='<section class="modalBody"><div class="spread"><h2>'+t+'</h2>'+dot('dismiss','close','Close')+'</div>'+b+'</section>'
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;if(k==='team'&&id)requestAnimationFrame(()=>dialog.querySelector('.cu-row[open]')?.scrollIntoView({block:'start'}))
}
function render(reset=false){
 const scroll=root.querySelector('.pane')?.scrollTop||0,chatScroll=root.querySelector('.cc-scroll')?.scrollTop||0
 document.body.classList.toggle('still',!!options.reduce)
 if(screen==='game'){
  if(!s.story&&!s.campaign){Room.sync(s);Director.handleAlerts(s);Culture.sync(s);Company.tick(s)}
  if((!parked||s.campaign)&&!originalWeek){if(s.phase==='play')People.tick(s);else if(s.people&&!s.people.settled)People.close(s)
   if(s.phase==='done'&&s.people)delete s.people.beforeClose
  }
 }
 root.innerHTML=screen==='menu'?menu():screen==='tour'?Tour.view(s):screen==='cast'?Roster.view(s):game()
 Mic.sync()
 if(!s.story&&!s.campaign)Flow.sync(s,screen,options)
 Floor.sync(s,screen,options)
 if(!reset){let el=root.querySelector('.pane');if(el)el.scrollTop=scroll;el=root.querySelector('.cc-scroll');if(el)el.scrollTop=chatScroll}
 save()
 if(s.campaign){
   if(screen==='game'&&!s.campaign.done&&!dialog.open){
     const shift=s,run=s.campaign,live=()=>s===shift&&run===s.campaign&&!run.done&&screen==='game'
     const pending=People.prepare(shift,live),think=()=>{if(live())LivingCo.prepare(shift,live)}
     if(pending)pending.then(think);else think()
   }
   return
 }
 let hrPlan
 if(screen==='game'&&!parked&&!originalWeek){
   const current=s,live=()=>screen==='game'&&s===current&&!parked&&!originalWeek
   hrPlan=People.prepare(s,live)
   if(s.story){
     const plan=()=>{if(live()&&current.story.phase==='investigate')Initiative.prepare(current,live)}
     if(hrPlan)hrPlan.then(plan);else plan()
     return
   }
 }
 if(screen==='game'&&!dialog.open&&!AI.busy)nextNotice()
 const shift=s
 Agents.sync(shift,screen==='game',()=>shift===s&&screen==='game'&&!parked&&!originalWeek&&!AI.busy&&!dialog.open&&!Mic.active())
 if(screen==='game'&&!AI.busy){
   const active=s
   const valid=()=>s===active&&screen==='game'&&!parked&&!originalWeek
   const plan=()=>{if(valid())Company.prepare(active,valid)}
   if(hrPlan)hrPlan.then(plan);else plan()
 }
}
// Keep a new result readable. The data room shows deadlines inline.
// A phone conversation or a dialog never opens another modal on dismissal.
let lastPrompt=null
function nextNotice(){
 if(s.campaign||s.story||dialog.open||AI.busy||screen!=='game'||s.phase!=='play'||Mic.active())return
 if(['trace','chat','call','log'].includes(s.page))return
 if(lastPrompt?.state===s&&lastPrompt.minute===s.min)return
 Director.nextAlert(s)
 if(!dialog.open)Career.alert(s)
 if(dialog.open)lastPrompt={state:s,minute:s.min}
}
window.G={say:Flow.say,cue:Flow.cue,go,save,render,gain,spend,record,toast,icon,face,esc,time,modal,bond:k=>Director.bond(s,k),relate:(...args)=>Director.relate(s,...args)}
function launch(){
 Debrief.reset();s.started=true;screen='game'
 if(s.campaign){Reach.migrate(s);return}
 if(s.mix&&!s.assignment)Story.draw(s)
 Career.init(s)
 if(s.story){Story.init(s);People.init(s);return}
 Company.init(s);Career.clock(s);People.init(s)
 if(s.phase!=='play')s.page='plan'
 else if(s.intro<3){s.intro=3;s.page='incident';Flow.cue('message')}
 if(failed)toast('Local saving unavailable. Keep this tab open.')
}
function action(a,id){
 if(a==='studio'||a.startsWith('studio-'))return false // Ignore controls from a stale tab.
 if(a==='voice'||a==='effects'){
   options[a]=options[a]===false
   if(a==='voice')Flow.voiceToggle()
   if(a==='effects'&&options.effects)Flow.cue('tap')
   if(dialog.open)modal('settings')
   return
 }
 if(a==='independent'&&screen==='menu'&&!s.started){s.independent=!s.independent;return}

 if(a==='sound'||a==='skipTrack'||a==='reduce'||a==='full'){
 if(a==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Full screen is unavailable.'));dialog.close();return false}
 if(a==='reduce')options.reduce=!options.reduce
 else if((a==='sound'?radio.toggle():radio.skip())===false)toast('Audio unavailable here.')
 if(dialog.open)modal('settings')
 return
 }
 if(a==='hr-listen'){
   if(dialog.open&&dialogKey==='people'&&(!parked||s.campaign)&&!originalWeek)People.act(s,'listen',id)
   return false
 }
 if(dialog.open){if(dialogKey==='people')Flow.leaveHR();lastPrompt={state:s,minute:s.min};dialog.close()}
 if(a==='saves'||a.startsWith('save-')){
   if(parked||originalWeek)return false
   if(a==='saves'){modal('saves');return false}
   return Saves.act(s,a.slice(5),id)
 }
 if(a==='cp-map'&&!parked&&!originalWeek){modal('cp-map');return false}
 if(a==='cp-promote'&&Campaign.canEnter(s)&&!parked&&!originalWeek){modal('cp-promote');return false}
 if(a==='cp-join'&&Campaign.canEnter(s)&&!parked&&!originalWeek){
   Flow.hush();Debrief.reset();Campaign.enter(s,Campaign.unlocked(s));screen='game';return
 }
 if(a==='cp-practice'&&!parked&&!originalWeek&&/^[2-8]$/.test(id)){
   Flow.hush();parked=s;s=fresh();s.roster=parked.roster;s.independent=parked.independent;s.player=parked.player;Campaign.enter(s,Number(id),true);screen='game';return
 }
 if(s.campaign&&screen==='game'&&a.startsWith('cp-')){
   const x=s.campaign
   if(a==='cp-help'){modal('cp-help');return false}
   if(x.practice&&(a==='cp-leave'||a==='cp-next'&&x.done)){Flow.hush();s=parked;parked=null;screen='menu';return}
   if(a==='cp-next'&&x.done&&x.id===id){
     if(x.review.fired||x.review.champion){modal('cp-reset');return false}
     Campaign.startWeek(s);return
   }
   if(a==='cp-reset'&&x.done&&(x.review.fired||x.review.champion)&&!x.practice){
     const old=s;s=fresh();Career.inherit(old,s);s.roster=old.roster;s.studio=old.studio;s.castNotes=old.castNotes;s.independent=old.independent;s.mix=true;launch();return
   }
   return Campaign.act(s,a.slice(3),id)
 }
 if(s.campaign&&['restart','confirmRestart','mix-next'].includes(a))return false
 if(a==='mix-start'&&screen==='menu'&&!s.started){s.mix=true;launch();return}
 if(a.startsWith('hr-')&&(screen==='game'||screen==='cast')&&!originalWeek&&(!parked||s.campaign))return People.act(s,a.slice(3),id)
 if(a==='story-help'&&s.story){modal('story-help');return false}
 if(a.startsWith('story-')&&screen==='game'&&s.story)return Story.act(s,a.slice(6),id)
 if(a==='advice'&&screen==='game'){modal('advice',id);return false}
 if(a==='ending-noon'&&s.phase==='done'&&!originalWeek){
   const trial=Rewind.noon(s)
   if(!trial)return false
   originalWeek=s;s=trial;Debrief.reset();Flow.hush();return
 }
 if(originalWeek&&a==='menu'){
   s=originalWeek;originalWeek=null;Debrief.reset('why');Flow.hush();return
 }
 if(originalWeek&&['quick-info','restart','confirmRestart','plan-replay','quick-start'].includes(a))return false
 if(a==='quick-info'){modal(a);return false}
 if(a==='quick-start'&&(screen==='menu'||parked)){
  if(!parked)parked=s;Debrief.reset();s=Debrief.practice(fresh(id==='1'?1:0));screen='game';return
 }
 if(parked&&a==='menu'){s=parked;parked=null;screen='menu';Flow.hush();return}
 if(parked&&['confirmRestart','restart','plan-replay'].includes(a)){modal('quick-info');return false}
 if(a==='rewind-open'&&s.phase==='done'){Flow.hush();Rewind.open(s);return false}
 if(a.startsWith('ending-')&&s.phase==='done')return Debrief.act(a,id,s)
 if(a==='dismiss'){if(dialogKey==='interruption')Flow.hush();return false}
 if(a==='tour'&&!originalWeek&&!parked&&['menu','game'].includes(screen)){
   tourReturn=screen;Flow.hush();Tour.open(id);screen='tour';return
 }
 if(screen==='tour'&&a.startsWith('tour-')){
   if(a==='tour-exit'){screen=tourReturn;return}
   if(a==='tour-cast'){castReturn='tour';screen='cast';return}
   if((a==='tour-office'||a==='tour-standup')&&s.started&&s.company&&s.phase==='play'&&!s.quick&&!s.retry){
     screen='game';go(a.slice(5));return
   }
   if(Tour.select(a,id,s))return
   return false
 }
 if(a==='cast'&&!originalWeek&&!parked){castReturn=screen;screen='cast';Flow.hush();return}
 if(a==='cast-exit'&&screen==='cast'){screen=castReturn;return}
 if(a.startsWith('roster-')&&screen==='cast'){Roster.act(s,a,id);return}
 if(a.startsWith('standup-')&&s.company&&s.phase==='play'&&!s.quick&&!s.retry){
   if(a==='standup-open'&&s.page!=='standup'){go('standup');return}
   return Standup.act(s,a,id)
 }
 if(a.startsWith('dispatch-')&&screen==='game'&&!parked&&!originalWeek){
   const fromNoon=dialogKey==='before-noon'&&a==='dispatch-open'&&id.startsWith('noon-')?id.slice(5):''
   return Dispatch.act(s,a.slice(9),id,['sprint-submit','plan-submit'].includes(fromNoon)?fromNoon:'')
 }
 if(a.startsWith('agents-')&&screen==='game'&&!parked&&!originalWeek)return Agents.act(s,a.slice(7),id)
 if(a.startsWith('office-'))return Company.select(s,a.slice(7),id)
 if(a.startsWith('career-'))return Career.select(s,a.slice(7),id)
 if(a.startsWith('city-')&&s.phase==='play')return City.act(a,id,s)
 if(a.startsWith('floor-'))return Floor.act(s,a)
 if(Floor.on(s)&&(a.startsWith('live-')||a==='plan-speak'||a==='plan-friday'))return false
 if((a==='sprint-submit'||a==='plan-submit')&&Career.unstaffed(s)&&s.plan?.order?.length===3){
   s.crisis.seen=true;save();modal('standby');return false
 }
 if((a==='sprint-submit'||a==='plan-submit')&&s.phase==='play'&&s.crisis?.pick&&s.plan?.order?.length===3){
   Director.interrupt(s,s.min,'Brief ready')
   const pending=(s.alerts||[]).filter(q=>['waiting','acknowledged','unsafe'].includes(q.state))
   if(pending.length||s.company||Object.values(s.city?.visits||{}).some(v=>!v.done)){
     pending.forEach(q=>q.seen=true)
     save();modal('before-noon',a);return
   }
 }
 if(a==='present-now'&&dialogKey==='before-noon'&&s.phase==='play'&&s.crisis?.pick&&['sprint-submit','plan-submit'].includes(id))return Plan.act(id,'',s)
 if(a.startsWith('incident-')&&s.phase==='play')return Incident.act(a,id,s)
 if(a.startsWith('trace-')||a==='call')return Flow.act(s,a,id)
 if(a.startsWith('sprint-')||a.startsWith('live-'))return Plan.act(a,id,s)
 if(a.startsWith('sense-'))return Sense.act(a,id,s)
 if(a.startsWith('proto-'))return Prototype.act(a,id,s)
 if(a.startsWith('work-'))return Work.act(a,id,s)
 if(a==='ai-connect')return AI.connect(id)
 if(a==='room'){modal('room');return}
 if(a==='holdMeeting')return Room.hold(s)
 if(a==='mentor-send')return Director.ask(s)
 if(['settings','help','restart','objective','meetAsk','team','ai','coach'].includes(a)){modal(a,id);return false}
 if(a==='menu'){screen='menu';return}
 if(a==='start'){launch();return}
 if(s.mix&&Campaign.canEnter(s)&&!parked&&!originalWeek&&['confirmRestart','mix-next'].includes(a)){modal('cp-promote');return false}
 if((a==='mix-next'||a==='confirmRestart')&&!originalWeek&&!parked){const old=s
 const repeat=old.career?.weeks>=2&&old.phase!=='done'
 const diversify=old.career?.weeks>=2&&old.career?.history?.at(-2)?.variant!==old.variant
 const nextCase=repeat?old.variant:diversify?Math.floor(Math.random()*2):1-old.variant
 s=fresh(nextCase);Career.inherit(old,s);People.restart(old,s)
 s.mix=!!old.mix||a==='mix-next'
 if(s.mix){
    if(!old.careerResult?.ended&&old.rotation)s.rotation=JSON.parse(JSON.stringify(old.rotation))
    if(old.mix&&old.phase!=='done'&&old.assignment){
      s.assignment=JSON.parse(JSON.stringify(old.assignment));s.variant=old.variant
      Story.restore(s)
    }
 }
 s.roster=old.roster;s.castNotes=old.castNotes;s.studio=old.studio;s.lastReport=old.phase==='done'&&!old.story?{variant:old.variant,independent:old.independent,ending:old.weekHandoff,scores:Plan.report(old).scores.map(r=>r.n)}:old.lastReport
 s.independent=document.getElementById('solo-run')?.checked??!!old.independent;
 if(!old.careerResult?.ended&&document.getElementById('carry')?.checked){if(!old.story){s.relations=Director.carry(old);s.culture=Culture.carry(old)}}
 else if(s.career&&document.getElementById('carry'))delete s.career.teamMemory
 launch();return}
 if(a.startsWith('chat-'))return Chat.act(a,id,s)
 if(a.startsWith('plan-'))return Plan.act(a,id,s)
 if(a.startsWith('desk-'))return Desk.act(a,id,s)
 if(a==='go'||a==='nav'){
 if(a==='nav'){if(id==='chat')s.contact='';if(id==='desk')s.tool='';if(id==='log')s.tab=0}
 if(id==='log')s.tab=0
 go(id)
 }else if(a==='tool'){s.tool=id;go('desk')}
 else if(a==='contact'){s.contact=id;go('chat')}
 else if(a==='return'){go(s.from||'hub')}
 else if(a==='tab')s.tab=Number(id)
 else if(a==='spot')s.spot=id
 else if(a==='meet'){
 const [title,cost,k,,answer,key,clue]=meetings[id]
 if(s.meetings[id])return false
 Agents.reserve(s,[k],cost)
 if(!spend(cost,title,answer(s)))return false
 s.meetings[id]=s.min;s.met[k]=true;Chat.notify(s,k,answer(s),s.min);s.read[k]=true
 gain(key,clue,answer(s),Chat.people[k].name);modal('recap',id);Flow.say(k,answer(s))
 }
}
document.addEventListener('input',e=>{
 if(screen==='cast'&&e.target?.dataset?.portray&&Object.hasOwn(s.roster||{},e.target.dataset.portray)){
   const k=e.target.dataset.portray
   s.castNotes??={};s.castNotes[k]=e.target.value.slice(0,160);save()
 }
 if(s.campaign&&(e.target?.dataset?.cp||e.target?.dataset?.lab!==undefined)){Campaign.input(s,e.target);save()}
 if(e.target?.id==='story-note'&&s.story?.phase==='investigate'){s.story.note=e.target.value.slice(0,450);save()}
 if(e.target?.id==='oc-question'&&Company.privateLine(dialogKey)&&s.company){s.company.drafts[dialogKey]=e.target.value.slice(0,360);save()}
})
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
 let {a,id=''}=b.dataset
 if(!a.startsWith('agents-'))Agents.stop(s)
 if(a.startsWith('mic-')){Mic.act(a,b);return}
 if(AI.busy){
  if(Mic.waiting()&&a==='go'&&id==='hub'){Mic.leave();go('hub');render(true)}
  return
 }
 Mic.leave()
 if(a==='listen'){Flow.say(id,b.dataset.words,true);return}
 if(a==='nav'||a==='contact'||a==='tool'||a==='go')Flow.cue('tap')
 let old=s.page+'-'+s.tool+'-'+s.contact+'-'+s.phase+'-'+screen
 onTurn=true;sessionToast=[]
 try{
 let result=action(a,id)
 if(result!==false)render(Campaign.scroll(a)||a.startsWith('story-')&&Story.scroll(a)||old!==s.page+'-'+s.tool+'-'+s.contact+'-'+s.phase+'-'+screen||a==='nav'||a==='tab'||a==='ending-tab'||a==='ending-ai'||a==='quick-start'||a==='floor-open'||a==='career-sign'||a.startsWith('city-'))
 }finally{onTurn=false;if(sessionToast.length)toast(sessionToast.join(' • '))}
})
dialog.addEventListener('close',()=>{if(!dialog.open||dialogKey!=='people')Flow.leaveHR();Mic.sync();Floor.sync(s,screen,options)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)Agents.stop(s);else if(s.page==='agents')render();Floor.sync(s,screen,options)})
dialog.addEventListener('click',e=>{if(e.target===dialog){Mic.leave();dialog.close()}})
dialog.addEventListener('cancel',e=>{if(Mic.active()){e.preventDefault();Mic.leave()}})
document.addEventListener('input',e=>{if(e.target.dataset?.room&&s.roomDraft){s.roomDraft[e.target.dataset.room]=e.target.value;save()}if(e.target.id==='mentorAsk'){s.askDraft=e.target.value;save()}if(e.target.id==='fieldnotes'){s.notes=e.target.value;save()}})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&Mic.active()){e.preventDefault();Mic.leave();return}
 if(dialog.open||AI.busy||e.target.closest('input,textarea,select,button,a,summary')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape'){e.preventDefault();modal('settings');return}
 if(e.key==='Enter'&&screen==='menu'){e.preventDefault();if(!s.started)s.mix=true;launch();render(true)}
 else if(!s.story&&!s.campaign&&screen==='game'&&s.phase==='play'&&/^[1-8]$/.test(e.key)){action('nav',nav[Number(e.key)-1][0]);render(true)}
})
Saves.bind({key:KEY,read:()=>s,active:()=>!parked&&!originalWeek,show:()=>modal('saves'),refresh:()=>{if(dialog.open&&dialogKey==='saves')modal('saves')},load:v=>{if(parked||originalWeek)return;Flow.hush();s=v;screen='menu';dialog.close();render(true)}})
render()
})()
