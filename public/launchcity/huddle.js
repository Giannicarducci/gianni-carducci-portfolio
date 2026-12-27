const Room=(()=>{
 const people={
  daniel:['Stop failed checkouts without making the release less safe. You own technical rollback.','Who checks retries and who can stop the rollout? We have ten engineering days.'],
  sofia:['Keep the team focused and the client promise credible. Only you approve external dates.','Which priority moves out? I need a named owner before I can sign off.'],
  vanessa:['Keep Mirage as a customer without promising another unapproved date.','I need a concrete next update for Val. Can we agree on a small trial?'],
  camila:['Protect the buyer waiting for a ticket. Resist any steps that risk another charge.','What does the support team tell someone with no ticket on screen?'],
  marcus:['Grow quarterly fee revenue and demand an honest forecast. You own pricing.','What changes in fees if this works? I need more than a count of taps.'],
  val:['Get guests inside quickly. You can staff a single line for a pilot. You own the venue.','What would my door host do differently on Friday?']
 }
 const name=k=>Chat.people[k].name.split(' ')[0]
 const b=(a,id,t,cls='btn')=>'<button class="'+cls+'" data-a="'+a+'" data-id="'+id+'">'+t+'</button>'
 function post(s,code,topic,a,b,first,second,mode,pm=''){
   const obj={code,topic,a,b,first,second,mode,pm,time:s.min}
   ;(s.room??=[]).unshift(obj)
   for(const [k,peer,line,other] of [[a,b,first,second],[b,a,second,first]]){
    if(pm){ if(!s.chat)Chat.notify(s,k,'Joining the meeting with '+name(peer)+'.',s.min-10); s.chat.threads[k].push({time:s.min-10,mine:true,channel:'meeting',peer,group:true,text:pm}) }
    Chat.notify(s,k,'In the meeting with '+name(peer)+' · “'+line+'” '+name(peer)+' said “'+other+'”',s.min)
    Object.assign(s.chat.threads[k].at(-1),{channel:'meeting',mode})
   }
   G.record('Team meeting · '+name(a)+' and '+name(b),topic+' — '+first+' '+second)
   s.newTeam=true
 }
 function sync(s){
  if(s.phase!=='play')return
  const seen=k=>s.room?.some(t=>t.code===k)
  if(s.vip!=='open'&&!seen(s.vip)){
    const yes=s.vip==='promised',fixed=s.vip==='repaired'
    post(s,s.vip,'Mirage release date','vanessa','sofia',yes?'The PM confirmed two weeks. Val is briefing the door team.':fixed?'We corrected our date. Val has already had to change plans.':'I told Val there is no firm release date. Can I still put a pilot on the table?',
     yes?'I haven’t approved a date. Please bring the PM and Daniel into this before anybody repeats it.':fixed?'Let’s ask Val what would rebuild confidence. I need a realistic scope by noon.':'You can ask about a test. We need Daniel’s estimate and an owner before we commit.','Scenario')
  }
  if((s.ev.customer||s.ev.tickets)&&s.ev.tech&&!seen('test')){
    post(s,'test','A buyer hits a blank screen','camila','daniel','I’m hearing about a blank screen. Is it safe to tell them to pay again?',s.variant?'No. On my test device a valid ticket was already in the wallet. Check the order before suggesting a retry.':'Check for an order first. My older phone failed before bank approval, but a blank screen alone doesn’t prove that.','Scenario')
  }
  if(s.ev.ledger&&s.ev.goal&&!seen('finance')){
    post(s,'finance','Board numbers','marcus','sofia','Can we use this mobile sample for a quarterly estimate?', 'Let’s separate this week’s evidence from the assumptions we would need to make about the rest of the quarter. I’ll ask our PM to explain that distinction.','Scenario')
  }
 }
 function log(s){
  const replay=(k,text)=>typeof G==='undefined'||!G.icon?'':'<button type="button" class="fc-listen" data-a="listen" data-id="'+esc(k)+'" data-words="'+esc(text)+'" aria-label="Hear '+esc(name(k))+'’s reply" title="Replay dialogue">'+G.icon('sound',16)+'</button>'
  return (s.room||[]).map(t=>'<article class="huddle"><div class="eyebrow">'+time(t.time)+' · '+esc(t.mode)+'</div><h3>'+esc(t.topic)+'</h3>'+(t.pm?'<p class="muted">You · '+esc(t.pm)+'</p>':'')+
    [[t.a,t.first],[t.b,t.second]].map(([k,v])=>'<div class="row">'+face(k,37)+'<div style="flex:1;min-width:0"><b>'+name(k)+'</b><p>'+esc(v)+'</p></div>'+replay(k,v)+'</div>').join('')+'</article>').join('')
 }
 function view(s){
   const d=s.roomDraft??={a:'daniel',b:'camila',text:''}
   s.newTeam=false
   const picker=(field,l)=>'<label class="stack">'+l+'<select data-room="'+field+'">'+Object.keys(people).map(k=>'<option value="'+k+'" '+(k===d[field]?'selected':'')+'>'+name(k)+' · '+esc(Chat.people[k].role)+'</option>').join('')+'</select></label>'
   return '<div class="huddleView stack"><p class="muted">Colleagues share relevant findings and commitments here. A meeting adds your question and both replies to their conversation history.</p>'+
    (s.phase==='play'&&s.min<=710?'<div class="huddleForm stack"><div class="meetPick">'+picker('a','First speaker')+picker('b','Responds')+'</div><label class="stack">What do you want them to work out?<textarea data-room="text" maxlength="540" rows="3" placeholder="Can we keep selling tickets safely while we test a fix?">'+esc(d.text)+'</textarea></label>'+(typeof Mic==='undefined'?'':Mic.panel('room'))+'<div class="row wrap">'+b('holdMeeting','','Hold meeting · 10 min')+b('ai','',AI.label(),'btn ghost')+'</div><small class="muted">This opens a discussion. Confirm delivery dates separately with Sales.</small></div>':'')+(log(s)||'<p class="muted">No shared decisions yet.</p>')+'</div>'
 }
 function hold(s){
   const {a,b,text}=s.roomDraft
   if(!people[a]||!people[b]||a===b||!text.trim()){G.toast('Pick two different people and add your question.');G.modal('room');return false}
   const speaker=k=>({name:name(k),role:Chat.people[k].role,incentive:people[k][0],attitude:typeof Culture==='undefined'?G.bond(k).label:Culture.context(s,k).split(' Priority:')[0]})
   const prior=(s.room||[]).filter(o=>[a,b].includes(o.a)&&[a,b].includes(o.b)).slice(0,2)
   return AI.run(s,{group:true,title:name(a)+' and '+name(b)+' are talking…',
    system:'Write a conversation between the two speakers. The only topic is the PM’s new proposal. In first, the first speaker names a concrete object or process from the proposed solution and describes how THAT solution could fail. In second, the other person addresses the first speaker by name and explains who will test the proposal and how the risk could be contained. Do not change the subject. Use first person, under 35 words each. No speaker labels. No new facts, approvals, dates or claims of completed actions. Discuss a hypothetical proposal, do not carry it out.',
    input:{context:'Afterglow is a ticketing startup. The PM has one week and ten team-days. Mirage wants faster entry on Friday.',firstSpeaker:speaker(a),secondSpeaker:speaker(b),vipStatus:s.vip,knownEvidence:Object.values(s.ev).filter(v=>![a,b].includes('val')||['Val Santos','Camila Torres'].includes(v.source)).slice(-5).map(v=>v.body),prior,proposal:text,task:'Debate a specific detail of THIS proposal, repeating one distinctive noun from it.'},schema:{first:name(a)+' speaking about the proposed solution',second:name(b)+' answering '+name(a)}},r=>{
    if(typeof Agents!=='undefined')Agents.reserve(s,[a,b],10)
    if(!G.spend(10,'Convened '+name(a)+' and '+name(b),text))return
    post(s,'custom',name(a)+' + '+name(b),a,b,r?.first||people[a][1],r?.second||name(a)+', I hear you. '+people[b][1],r?'AI':'Guided',text)
    s.roomDraft.text='';s.met[a]=s.met[b]=true;G.modal('room')
    requestAnimationFrame(()=>document.querySelector('#dialog .huddle')?.scrollIntoView({block:'start'}))
   })
 }
 return {sync,view,hold,people}
})()
