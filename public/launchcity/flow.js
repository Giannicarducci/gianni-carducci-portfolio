// Action scenes share the same clock, messages, transaction records and learnings.
const Flow=(()=>{
'use strict'
const e=x=>G.esc(x)
const i=(name,size=19)=>G.icon(name,size)
const face=(key,size)=>G.face(key,size)
const names=['camila','daniel','vanessa','val','marcus','sofia']
const first=k=>Chat.people[k].name.split(' ')[0]
const b=(a,id,label,cl='btn',attr='')=>'<button type="button" class="'+cl+'" data-a="'+a+'" data-id="'+e(id)+'" '+attr+'>'+label+'</button>'
const phone='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.9"><path d="M8 3H4Q2.5 3 3 6C4 13.5 10.5 20 18 21Q21 21.5 21 20V16L16 14L13.8 16Q10 14 8 10.2L10 8Z"/></svg>'
const callBtn=(k,caption,cl='btn')=>b('call',k,phone+(caption||'Call '+first(k)),cl)
const readOut=(k,line)=>b('listen',k,i('sound',16),'fc-listen','data-words="'+e(line)+'" title="Hear this line again" aria-label="Replay dialogue"')
const wave=()=>'<span class="fc-wave" aria-hidden="true">'+Array.from({length:19},(_,n)=>'<i style="--d:-'+((n*7)%11)/10+'s;--size:'+(5+(n*11)%17)+'px"></i>').join('')+'</span>'
const due=(s,k)=>s.alerts?.find(x=>(!k||x.k===k)&&['waiting','acknowledged','unsafe'].includes(x.state))
const sites={daniel:'Engineering',camila:'Support',marcus:'CEO',vanessa:'Sales',val:'Mirage',sofia:'Product'}
const line=(s,k)=>{
 const a=due(s,k),thread=s.chat?.threads[k],last=thread?.at(-1)
 if(last?.clarify&&last.time>=(a?.time??0))return last.text
 if(a&&a.state==='waiting'&&(!last?.mode||last?.time<=a.time))return a.text
 if(last&&!last.mine&&(last.time>=550||last.mode))return last.text
 return ({daniel:'I’ve got an older phone here. What do you want me to try?',camila:'A buyer saw a blank screen after paying. I’ve got them on hold.',vanessa:'Mirage wants a VIP line in two weeks. Can I give them a date?',val:'I’ve got a line around the block every Friday. Can we talk?',marcus:'We need 30% more revenue this quarter. Where should we start?',sofia:'You have ten team days. Bring me three priorities by noon.'})[k]
}
// Character audio stays on the device. The mic waits for a single completion event.
let audio=null, speaking=null, options={},currentLine='',lastEvent='',lastKey=''
const canSpeak=()=>!!window.speechSynthesis&&!!window.SpeechSynthesisUtterance
function finishVoice(turn,ok,stop=false){
 if(turn!==speaking)return
 speaking=null
 clearTimeout(turn.timer)
 // Invalidate the turn before cancel(), which may synchronously fire onerror.
 if(stop)try{window.speechSynthesis.cancel()}catch{}
 document.body.classList.remove?.('fc-talking')
 turn.done?.(ok)
}
function hush(){if(speaking)finishVoice(speaking,false,true)}
function leaveHR(){if(speaking?.privateHR)hush()}
function cue(kind){
 if(options.effects===false||!window.AudioContext)return
 try{
  audio??=new window.AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const tones={win:[493.88,659.25,987.77],alert:[523,392],message:[587,880],tap:[760]}[kind]||[760]
  tones.forEach((hz,n)=>{
   const t=audio.currentTime+n*.095,o=audio.createOscillator(),g=audio.createGain()
   o.type='sine';o.frequency.value=hz
   const end=t+(kind==='tap'?.062:.33)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='tap'?.025:.055,t+.009);g.gain.exponentialRampToValueAtTime(.0001,end)
   o.connect(g);g.connect(audio.destination);o.start(t);o.stop(end+.02)
  })
 }catch{}
}
function voices(){return canSpeak()?window.speechSynthesis.getVoices().filter(v=>v.localService&&/^en(?:[-_]|$)/i.test(v.lang)&&!/novelty|whisper|bells|bubbles|organ|hysterical|bad news|good news|zarvox|trinoids|wobble|superstar|jester|rocko|eddy|granny|grandpa/i.test(v.name)):[]}
function say(key,text,explicit=false,done){
 if(!text){done?.(false);return}
 hush()
 if(speaking){done?.(false);return}
 // A voice toggle elsewhere must never replay a private HR response.
 const privateHR=key==='joshune'
 if(!privateHR){currentLine=String(text);lastKey=key}
 if(!explicit&&options.voice===false){done?.(false);return}
 const turn=speaking={done,privateHR}
 const timeout=()=>finishVoice(turn,false,true)
 const play=(retry)=>{
  if(turn!==speaking)return
  try{
   const pool=voices()
   if(!pool.length){
    if(!retry&&canSpeak()){turn.timer=setTimeout(()=>play(true),480);return}
    if(explicit)G.toast('No local English voice found. Dialogue stays on screen.')
    finishVoice(turn,false);return
   }
   const prefer={joshune:/samantha|ava|allison|karen|zoe/i,javi:/diego|juan|jorge|tom/i,cesarino:/luca|daniel|reed|fred/i,christina:/ava|kate|samantha/i,joel:/aaron|lee|albert|ralph/i,jules:/jamie|sam|alex|moira/i,alex:/daniel|tom|fred/i,camila:/samantha|allison|ava/i,vanessa:/zoe|susan|zoey|victoria/i,val:/karen|moira|tessa/i,daniel:/alex|daniel|tom|reed/i,marcus:/aaron|fred|lee|arthur/i,sofia:/serena|kate|samantha/i,mentor:/karen|ava/i}
   const u=new window.SpeechSynthesisUtterance(String(text).replace(/VIP/g,'V I P').replace(/\bPM\b/g,'P M').replace(/·/g,', '))
   u.voice=pool.find(v=>prefer[key]?.test(v.name))||pool[Math.max(0,names.indexOf(key))%pool.length]
   u.lang=u.voice.lang;u.rate=key==='vanessa'?1.1:1.02;u.pitch=key==='marcus'?.89:key==='camila'?1.06:1
   u.onstart=()=>{
    if(turn!==speaking)return
    clearTimeout(turn.timer)
    turn.timer=setTimeout(timeout,10000+u.text.length*140)
    document.body.classList.add('fc-talking')
   }
   u.onend=()=>finishVoice(turn,true)
   u.onerror=()=>finishVoice(turn,false)
   // Keep the utterance alive while speaking. Some engines drop start or end.
   turn.utterance=u
   turn.timer=setTimeout(timeout,6000)
   window.speechSynthesis.speak(u)
  }catch{
   if(explicit)G.toast('Speech is unavailable in this browser.')
   finishVoice(turn,false,true)
  }
 }
 play(false)
}
function sync(s,screen,prefs){
 options=prefs
 if(screen!=='game'){if(lastEvent)hush();lastEvent='';return}
 const k=s.contact
 let tag=s.phase+'|'+s.page,quote=null
 if(s.page==='incident')quote=Incident.line(s)
 if(s.page==='trace'&&!(s.ev.funnel||s.ev.ledger))quote=['marcus','My dashboard just dipped. Did we lose actual sales?']
 if(s.page==='hub'&&!lastEvent)quote=['sofia','I need your three priorities by noon.']
 if(s.page==='call'&&names.includes(k)){
  tag+='|'+k+'|'+s.chat.threads[k].length+'|'+s.chat.threads[k].at(-1)?.mode
  quote=[k,line(s,k)]
 }
 if(s.page==='plan'&&Plan.line&&!(typeof Floor!=='undefined'&&Floor.on(s))){
   quote=Plan.line(s)
   if(s.phase==='done'&&typeof Debrief!=='undefined')tag+='|'+Debrief.voiceTag(s)
   const p=s.plan
   tag+='|'+(p?.handoff||'')+'|'+(p?.reply||'')
 }
 if(tag===lastEvent)return
 lastEvent=tag
 if(s.page==='call'&&quote?.[1]&&typeof Mic!=='undefined'&&Mic.answer(k,quote[1]))return
 if(quote?.[1]&&!document.hidden)say(quote[0],quote[1])
 else hush()
}
function audioSettings(prefs){options=prefs;try{voices()}catch{}}
function voiceButton(prefs){
 return b('voice','',i(prefs.voice===false?'mute':'sound',19),'fc-voice','aria-label="Character voices" title="Character voices" aria-pressed="'+(prefs.voice!==false)+'"')
}
function voiceToggle(){
 if(options.voice===false)hush()
 else say(lastKey||'sofia',currentLine||'All set. See you at noon.',true)
}
function task(s){
 const x=due(s)
 if(s.min>715)return ['It’s noon','Put your team to work.','go','plan','Open sprint board','plan']
 if(x)return [first(x.k)+' needs you',x.state==='unsafe'?'They’re acting on your last message. Call back to change course.':'Give '+first(x.k)+' a decision by '+G.time(x.due)+'.','call',x.k,'Call '+first(x.k),'mic']
 if(s.crisis?.announced&&!s.crisis.pick&&s.min<=650)return ['One relief shift','Two teams need the same backup. Decide who gets it.','career-desk','','Assign relief','clock']
 if(s.vip==='promised')return ['A date got out','Mirage is counting on VIP in two weeks.','call','vanessa','Call Vanessa','mic']
 if(s.plan?.order?.length||s.min>=675)return ['Pick your three','The team has ten days of work to spend.','go','plan','Open sprint board','plan']
 if(!s.incident?.checked&&!s.ev.test&&!s.ev.ledger&&s.min<=710)return ['One blank screen','Find out if the buyer got a ticket.','go','incident','Try checkout','ticket']
 if(!s.ev.ledger&&s.min<=705)return ['Follow the money','Mobile orders look down. Did money change hands?','go','trace','Compare records','chart']
 if(!s.ev.tech)return ['Get a second read','Daniel has the same phone on his desk.','call','daniel','Call Daniel','mic']
 if(!s.ev.customer&&!s.ev.tickets)return ['Get their story','Find out what a buyer did next.','call','camila','Call Camila','mic']
 if(s.vip==='open'&&!s.ev.sales)return ['Two weeks?','Sales needs a date for Mirage.','call','vanessa','Call Vanessa','mic']
 return ['Set the week','Sofia wants three priorities by noon.','go','plan','Open sprint board','plan']
}
function hub(s){
 const [title,sub,a,id,action,ic]=task(s)
 const list=names.map(k=>{
  const v=s.culture?.people[k],urgent=due(s,k)
  return b('call',k,'<span class="fh-image">'+face(k,49)+(urgent?'<em>!</em>':!s.read[k]?'<em></em>':'')+'</span><span><b>'+first(k)+'</b><small>'+(urgent?'By '+G.time(urgent.due):v?.pressure?e(v.mood):sites[k])+'</small></span>'+(v?.score!==50?'<span class="fh-temper '+(v?.score<50?'low':'')+'">'+v?.score+'</span>':''),'fh-member','aria-label="Call '+e(Chat.people[k].name)+'"')
 }).join('')
 const routes=[['go','incident','ticket','Checkout'],['go','trace','chart','Payments'],['go','sense','bolt','Product sense lab'],['room','','users','Team room'],['team','','heart','Team trust']]
 return '<main class="fh-wrap"><div class="fh-main"><div class="eyebrow">'+i('pin',16)+' Afterglow HQ &nbsp; / &nbsp; Monday</div><h1>'+e(title)+'</h1><p>'+e(sub)+'</p><div class="row wrap">'+b(a,id,(a==='call'?phone:i(ic,19))+action)+(a==='go'&&id==='plan'?'':b('go','plan','Sprint board','btn ghost'))+'</div>'+(typeof Career!=='undefined'?'<div class="cr-hub">'+Career.standby(s)+'</div>':'')+'</div>'+
 '<section class="fh-people"><div class="spread"><h3>On call</h3>'+b('nav','chat',i('chat',18)+' Messages','miniLink')+'</div><div class="fh-grid">'+list+'</div>'+(typeof Company!=='undefined'?Company.contacts(s):'')+(s.culture?.people&&names.some(k=>s.culture.people[k]?.rows.length||s.culture.people[k]?.pressure)?'<div class="rq-change">'+Culture.summary(s)+'</div>':'')+'</section>'+
 '<nav aria-label="Quick actions" class="fh-routes">'+(typeof Company!=='undefined'?Company.teaser(s)+Agents.tile(s)+Company.standupButton(s)+(s.company&&!s.quick&&!s.retry?b('tour','lobby',i('map',18)+' Visit Afterglow','btn ghost'):''):'')+(typeof City!=='undefined'?City.teaser(s):'')+(s.career?b('career-profile','',i('award',18)+' Career · '+s.career.rep,'fh-link'):'')+routes.map(([a,id,ic,t])=>b(a,id,i(ic,19)+t,'fh-link')).join('')+'</nav></main>'
}
function incoming(s,k){
 const x=due(s,k);if(!x)return ''
 return '<div class="fc-ring">'+face(k,86)+'<h2>'+e(Chat.people[k].name)+'</h2><div class="eyebrow">'+sites[k]+' · by '+G.time(x.due)+'</div><p>'+e(x.text)+'</p><div class="row wrap">'+callBtn(k,'Pick up')+b('contact',k,i('chat')+'Text','btn alt')+b('dismiss','','Later','btn ghost')+'</div></div>'
}
function call(s){
 const k=s.contact,p=Chat.people[k],d=Chat.init(s)
 s.read[k]=true
 const text=line(s,k),tail=d.threads[k].at(-1),mine=d.threads[k].filter(m=>m.mine).at(-1),stats=s.culture?.people[k]
 const resolved=s.alerts?.find(x=>x.k===k&&['answered','repaired'].includes(x.state)&&x.message===mine?.text)
 const caption=tail?.clarify?'Clarify · 0 min':tail?.mode==='AI'?'AI · '+e(tail.provider?.split(' · ')[0]||'Local'):tail?.mode==='Guided'?'Guided · scripted':'Incoming'
 const pending=d.confirm?.contact===k?d.confirm:null
 const free=s.min+5<=720
 const chips=s.independent||pending||!free?'':Chat.openers(s,k).filter(x=>!x.vip).slice(0,3).map(x=>b('chat-reply',x.id,e(x.label),'fc-chip','title="'+e(x.ask)+'"')).join('')
 const redo=Chat.canRetry(s,k)?b('chat-retry',k,AI.ready()?'Retry with AI':'Enable AI for this reply','fc-link'):''
 const type=pending?'<div class="fc-agree"><h3>'+e(Chat.commitment(pending.intent))+'?</h3><p>'+e(pending.text)+'</p><div class="row wrap">'+b('chat-cancel','','Edit','btn ghost')+b('chat-discuss','','Discuss only · 5 min','btn alt')+b('chat-commit','','Confirm · 5 min')+'</div></div>':
 !free?b('go','plan','Open sprint board'):
 '<div class="fc-compose">'+Mic.panel('call')+'<div class="fc-chips">'+chips+(tail?.clarify?b('chat-edit-last',k,'Rephrase','fc-chip'):'')+'</div><div class="fc-entry"><textarea aria-label="Reply to '+first(k)+'" id="cc-ask" data-contact="'+k+'" maxlength="900" rows="2" placeholder="Type what you want to say…">'+e(d.drafts[k]||'')+'</textarea>'+b('chat-send',k,i('send',20)+'<span>Send</span><small>5 min</small>','btn cc-send fc-send')+'</div></div>'
 const request=due(s,k)
 return '<section class="fc-floor fc-'+k+'"><aside class="fc-picture">'+face(k,410)+'<div class="fc-info"><div class="eyebrow">'+e(p.role)+'</div><h1>'+e(p.name)+'</h1>'+Culture.chip(s,k)+'</div></aside>'+
 '<div class="fc-body"><div class="spread wrap"><div class="fc-line">'+wave()+'<span>'+(request?'Due '+G.time(request.due):stats?.mood||'Connected')+'</span></div>'+b('go','hub',phone+' End call','fc-end')+'</div>'+
 '<div class="fc-speech">'+(mine&&!pending&&tail?.mode?'<div class="fc-previous">You · '+e(mine.text)+'</div>':'')+'<div class="fc-caption">'+(typeof Coach!=='undefined'?Coach.link(s,k):'')+'<span>'+caption+'</span>'+readOut(k,text)+'</div><p aria-live="polite">'+e(text)+'</p>'+
 (tail?.fallback?'<small class="muted">'+e(tail.fallback)+'</small>':'')+
 (tail?.actionLabel?'<span class="fc-gain">'+e(tail.actionLabel)+'</span>':'')+
 (resolved?'<span class="fc-gain">'+i('check',15)+' Request handled</span>':'')+
 (tail?.saved?'<span class="fc-gain">'+i('check',15)+' '+e(s.ev[tail.saved]?.title)+'</span>':'')+'</div>'+
 type+'<div class="fc-foot">'+b('ai','',i('bolt',15)+(AI.ready()?'AI on · '+e(AI.label().split(' · ')[0]):'AI off · Enable'),'fc-link')+
 (redo||b('work-ai','reply','Draft with AI','fc-link'))+b('contact',k,'Messages','fc-link')+'</div></div></section>'
}

const count=v=>v.toLocaleString('en-US')
function trace(s){
 const {funnel,ledger,model}=s.ev
 const seg=Number(s.deviceGroup)||0
 const [name,total,old,latest]=Desk.groups[seg]
 const actual=s.variant?old:latest
 const short=old-latest
 const title=s.independent?'Compare records':!ledger&&!funnel?'Follow the money':!ledger?'The app shows a drop':!funnel?'Money in the bank':!short?'No change here':s.variant?'Missing events':'Lost sales'
 const subtitle=s.independent?'Mobile checkout · two consecutive weeks, before refunds.':funnel&&ledger?(short?(s.variant?'The same number of buyers paid. The app missed '+short+' sales.':short+' fewer buyers paid. The app and bank agree.'):'Both sources match last week.'):funnel?'The app records confirmation screens. Check the money.':ledger?'Compare settled orders with what the app saw.':'Open a source. Compare two weeks of mobile orders.'
 const stat=(k,label,cost,now,ic)=>{
  const ready=!!s.ev[k]
  const segment=(v,prev)=>'<div class="ft-track" aria-hidden="true">'+Array.from({length:total/100},(_,n)=>'<span class="'+(n<v/100?(prev?'ft-grey':k==='funnel'?'ft-event':'ft-paid'):n<old/100?'ft-gap':'')+'" style="--tick:'+n+'"></span>').join('')+'</div>'
  return '<section class="ft-source '+(ready?'':'idle')+'"><div class="spread"><h3>'+i(ic,20)+label+'</h3>'+(ready?'<span class="eyebrow">'+(now===old?'Unchanged':'−'+count(old-now))+'</span>':'')+'</div>'+
    (ready?'<div class="ft-stats"><span>Last week</span>'+segment(old,true)+'<b>'+count(old)+'</b><span>This week</span>'+segment(now,false)+'<b>'+count(now)+'</b></div>':
     b('trace-open',k,i('plus')+(k==='funnel'?'Pull app events':'Match bank orders')+' · '+cost+' min','btn '+(ledger||funnel?'':'alt'),s.min+cost>720?'disabled':''))+'</section>'
 }
 const cost=(amount)=>'$'+count(amount)
 const ticket='<section class="ft-stub '+(model?'ft-open':'')+'"><div class="ft-perf"><div class="eyebrow">Mirage &nbsp; / &nbsp; One ticket</div><strong>$44.00</strong><div class="ft-code"></div></div>'+
 (model?'<div class="ft-paper"><span>Venue payout <b>−$40.00</b></span><span>Our fee <b>$4.00</b></span><span>Variable cost <b>−$1.50</b></span><span>Contribution <b>$2.50</b></span></div>':b('trace-open','model',i('ticket')+' Split the ticket · 5 min','btn',s.min>715?'disabled':''))+
 (model&&ledger?'<div class="ft-base"><span>Weekly fees · '+name+'</span><strong>'+cost(actual*4)+'</strong><small>'+(actual===old?'Unchanged':cost((old-actual)*4)+' less')+' before refunds</small></div>':'')+'</section>'
 return '<section class="ft-wrap"><main><div class="spread wrap"><span class="eyebrow">Data room &nbsp; / &nbsp; '+count(total)+' starts per week</span>'+b('tool','analytics','Full analytics '+i('chevron',16),'fc-link')+'</div><h1>'+title+'</h1><p aria-live="polite">'+subtitle+'</p><small class="muted">Bank checks appear on Sofia’s and Marcus’s boards. Marcus also sees when you read the fee memo. Only completion is shared.</small><div class="ft-seg">'+Desk.groups.map(([t],n)=>b('trace-seg',n,t,'','aria-pressed="'+(n===seg)+'"')).join('')+'</div><div class="ft-stack">'+stat('funnel','App events',10,latest,'chart')+stat('ledger','Paid orders',15,actual,'ticket')+'</div></main><aside>'+ticket+Director.pending(s)+(s.crisis?.announced&&!s.crisis.pick?Career.standby(s):'')+'<div class="row wrap">'+(s.min<716?callBtn(s.ev.tech?'camila':'daniel'):'')+b('go','plan','Sprint board','btn ghost')+'</div></aside></section>'
}
function act(s,a,id){
 if(a==='call'&&names.includes(id)&&s.phase==='play'){
  s.contact=id;s.page='call';Chat.init(s);cue('message');return
 }
 if(a==='trace-seg'&&Desk.groups[id])s.deviceGroup=Number(id)
 if(a==='trace-open'&&['model','funnel','ledger'].includes(id)&&!s.ev[id]&&s.phase==='play'){
  if(!Desk.review(s,id))return false
  cue('win')
  if(id==='model')say('marcus','Forty goes to Mirage. We get four in fees, before costs.')
  else if(!s.independent&&s.ev.ledger&&s.ev.funnel)say('daniel',s.variant?'The bank has the missing orders. We have a reporting problem.':'The bank agrees. Those are real lost orders.')
 }
}
function finish(s,api){
 if(typeof Debrief!=='undefined')return Debrief.view(s,api)
 const report=api.assessment(s),f=api.followup(s),out=OnCall.outcome(s,api)
 const what=report.scores.slice().sort((a,b)=>a.n-b.n)[0]
 const ready=report.scores.filter(x=>x.n>=2).length
 const feedback=s.plan.responses.friday?.text||out.text
 return '<section class="fx-end '+(out.tone==='win'?'fx-safe':'')+'"><div class="fx-final"><span class="eyebrow">'+i('pin',16)+' Mirage &nbsp; / &nbsp; Friday night</span><h1>'+e(out.title)+'</h1><p>'+e(out.text)+'</p><div class="fx-numbers">'+[[f.paid,'Paid orders'],[f.logged,'App events'],[f.dupes,'Double charges']].map(([n,l])=>'<div><b>'+count(n)+'</b>'+l+'</div>').join('')+'</div></div>'+
 '<aside><div class="row">'+face('val',54)+'<div><b>Val Santos</b><br><span class="muted">Mirage</span></div>'+readOut('val',feedback)+'</div><p>'+e(feedback)+'</p>'+
 '<div class="fx-next"><div class="eyebrow">'+('Rae · next shift')+'</div>'+(ready===6?(s.independent?'Try a different approach next week.':'Try Independent next week.'):e(what.todo))+'</div>'+
 '<div class="row wrap">'+b('plan-replay','',i('refresh')+' Play again')+b('plan-export','',i('download')+' Work sample','btn ghost')+'</div></aside></section>'+
 '<details class="fx-report"><summary>'+i('award')+' Review your decisions <span>Team feedback</span></summary><div class="pl-root"><h2>'+ready+' / 6 skills met</h2>'+api.summary(s)+'</div>'+Director.after(s)+Work.debrief(s)+Sense.debrief(s)+'</details>'
}
return {line,hub,call,act,trace,say,hush,leaveHR,sync,cue,voiceButton,voiceToggle,audioSettings,finish,incoming,phone}
})()

