// Only a user gesture can start a session. Audio goes to the selected browser
// recognizer. The game stores text in the existing draft / transcript only.
const Mic=(()=>{
 'use strict'
 const lang='en-US', local={langs:[lang],processLocally:true}
 const recognizer=()=>window.SpeechRecognition||window.webkitSpeechRecognition
 const icon=(n,size=18)=>G.icon(n,size),esc=v=>G.esc(String(v||''))
 const btn=(a,body,cls='',attrs='')=>'<button type="button" class="vm-btn '+cls+'" data-a="mic-'+a+'" '+attrs+'>'+body+'</button>'
 let read,session=null,preference='',pack='unknown'
 const bind=fn=>{read=fn}
 const state=()=>read?.()||{}
 const box=type=>document.querySelector('[data-mic="'+type+'"]')
 const field=type=>type==='decision'?document.querySelector('textarea[data-reply]'):type==='room'?document.querySelector('textarea[data-room="text"]'):document.getElementById(type==='mentor'?'mentorAsk':'cc-ask')
 const isCall=x=>x.type==='call'&&!x.base.trim()
 function current(x){
  if(!x||x!==session||document.hidden)return false
  const {s,screen,dialog}=state()
  if(s!==x.game||screen!=='game')return false
  if(x.type==='mentor')return dialog==='coach'
  if(x.type==='decision')return !dialog&&['friday','defense'].includes(s.phase)&&s.page==='plan'&&!!field('decision')
  if(x.type==='room')return dialog==='room'&&s.phase==='play'&&s.min<=710
  return !dialog&&s.phase==='play'&&s.min<=715&&s.page===x.type&&s.contact===x.k&&s.chat?.confirm?.contact!==x.k
 }
 function panel(type){
  const x=session?.type===type?session:null
  return '<div data-mic="'+type+'" class="vm-panel vm-'+type+(x?' vm-active':'')+'">'+markup(x,type)+'</div>'
 }
 function markup(x,type){
  const call=type==='call'
  if(!x){
   const draft=call&&state().s?.chat?.drafts?.[state().s.contact]?.trim()
   const label=call&&!draft?'Start voice':'Dictate'
   const settings=preference?btn('options',icon('gear',16),'vm-settings','aria-label="Speech recognition settings" title="Speech recognition settings"'):''
   return '<div class="vm-row">'+btn('start',icon('mic',20)+label,call?'vm-primary':'vm-mini')+
    (call?'<small>'+(draft?'Adds to your draft':'Hands-free · 5 min per turn')+'</small>':'')+settings+'</div>'
  }
  const cancel=btn('stop',x.stage==='choose'||x.stage==='install'?'Cancel':'Stop mic','vm-stop')
  if(x.stage==='error')return '<div class="vm-note" role="alert">'+esc(x.note)+'</div><div class="vm-row">'+
    (x.retry?btn('options',icon('mic')+'Mic options','vm-primary'):'')+btn('stop','Back to typing')+'</div>'
  if(x.stage==='choose'){
   const onboard=pack==='available'?btn('local',icon('mic')+'On this device','vm-primary'):
     pack==='downloadable'?btn('install',icon('download')+'Get English for offline use','vm-mini'):
     pack==='downloading'?btn('options','Check download'):''
   return '<div class="vm-note">'+(isCall(x)?'<b>Talk hands-free</b> · Pause to send. Each turn uses 5 game minutes.':'<b>Dictate a draft</b> · Review before sending.')+
     '<small>Browser mode may send audio to its speech provider. The game saves text only on this device.</small>'+
     (x.note?'<small role="status">'+esc(x.note)+'</small>':pack==='downloading'?'<small>Installing English…</small>':'')+'</div>'+
     '<div class="vm-row">'+onboard+btn('browser',icon('mic')+'Use browser mic',pack==='available'?'':'vm-primary')+cancel+'</div>'
  }
  const listening=['listen','ending','grace'].includes(x.stage)
  const word=esc(x.name)
  const label=({install:'Installing English…',start:'Starting mic…',listen:'Listening',ending:'Finishing…',grace:'Sending…',
   wait:word+' is thinking…',reply:word+' is speaking',breath:'Your turn next…'})[x.stage]
  const live=x.stage==='listen'||x.stage==='reply'||x.stage==='wait'
  const controls=x.stage==='reply'?btn('interrupt','My turn','vm-primary'):
   x.stage==='wait'?btn('guided','Use Guided'):
   listening?btn('finish',isCall(x)?'Send now':'Done','vm-primary','data-vm-finish '+(x.words?'':'disabled'))+
    (isCall(x)?btn('edit','Edit','','data-vm-finish '+(x.words?'':'disabled')):''):''
  const hint=x.stage==='listen'?(isCall(x)?'Pause to send · 5 min':'Pause to fill your draft'):x.stage==='start'?'Allow microphone access if asked.':x.stage==='install'?'You can stay in the game while it downloads.':''
  return '<div class="vm-row"><span class="vm-state'+(live?' vm-pulse':'')+'" role="status">'+icon(x.stage==='reply'?'sound':'mic',21)+label+'</span>'+
    '<small>'+(x.engine==='local'?'On device':'Browser mic')+'</small></div>'+
    '<div class="vm-words" dir="auto">'+esc(x.words||x.note||hint)+'</div><div class="vm-row">'+controls+cancel+'</div>'
 }
 function paint(x){
  const host=box(x.type)
  if(!host)return
  host.classList.toggle('vm-active',session===x)
  host.innerHTML=markup(session===x?x:null,x.type)
 }
 function words(x,value){
  x.words=value
  const host=box(x.type)
  const text=host?.querySelector('.vm-words')
  if(text){text.textContent=value;text.scrollTop=text.scrollHeight}
  host?.querySelectorAll('[data-vm-finish]').forEach(b=>b.disabled=!value)
 }
 function stage(x,name){
  x.stage=name
  paint(x)
 }
 function clear(x){
  for(const id of Object.values(x.timers))clearTimeout(id)
  x.timers={}
 }
 function later(x,name,fn,ms){
  clearTimeout(x.timers[name])
  x.timers[name]=setTimeout(()=>{if(current(x))fn();else if(x===session)leave()},ms)
 }
 function detach(x){
  clear(x)
  const r=x.rec
  x.rec=null
  if(r){
   r.onresult=r.onstart=r.onerror=r.onend=r.onnomatch=r.onspeechstart=r.onspeechend=null
   try{r.abort()}catch{}
  }
 }
 function silence(x){
  detach(x)
  if(x.stage==='reply')Flow.hush()
  if(typeof radio!=='undefined')radio.duck?.(false)
 }
 function leave(){
  const x=session
  if(!x)return
  session=null
  silence(x)
  paint(x)
  // Return to the normal AI progress dialog if a player leaves mid-generation.
  const wait=document.getElementById('waiting')
  if(x.stage==='wait'&&AI.busy&&wait&&!wait.open)wait.showModal()
 }
 function sync(){if(session&&!current(session))leave()}
 function fail(x,note,retry=true){
  if(x!==session)return
  silence(x)
  if(x.engine===preference)preference=''
  x.note=note;x.retry=retry;x.words=''
  stage(x,'error')
 }
 function error(x,code){
  const messages={
   'not-allowed':'Microphone blocked. Allow the mic for this page in Chrome and for Chrome in Mac System Settings → Privacy & Security → Microphone.',
   'service-not-allowed':'Speech recognition is blocked. Check browser permissions or use the other mic option.',
   'audio-capture':'No working mic found. Check your input device and microphone permissions.',
   network:'Speech recognition lost its connection. Check the network or try on-device speech.',
   'language-not-supported':'English speech recognition is unavailable. Try the other mic option.',
   'no-speech':'I didn’t catch that. No message sent.',
   aborted:'Listening stopped. No message sent.',
   timeout:'Mic timed out. No message sent.'
  }
  fail(x,messages[code]||'Couldn’t start speech recognition. Try the Mac launcher in Chrome.')
 }
 function open(type,force=false){
  leave()
  const {s}=state(),k=s.contact
  const x={type,k,game:s,base:field(type)?.value||'',name:Chat.people[k]?.name.split(' ')[0]||'Your teammate',
   stage:'choose',timers:{},rec:null,words:'',engine:'',note:''}
  session=x
  if(!current(x)){leave();return}
  Flow.hush()
  if(window.isSecureContext===false)return fail(x,'The mic needs a secure page. Open the Mac launcher in Chrome.',false)
  const R=recognizer()
  if(!R)return fail(x,'No speech recognition here. Try the Mac launcher in Chrome or use Mac Dictation in the text box.',false)
  if(!force&&preference)return activate(x,preference)
  stage(x,'choose')
  // Capability checks do not start recording or install a language pack.
  if(typeof R.available==='function'){
   try{
    Promise.resolve(R.available(local)).then(v=>{
     if(!current(x)||x.stage!=='choose')return
     pack=(v==='downloadable'&&typeof R.install!=='function')?'unavailable':v
     paint(x)
    }).catch(()=>{})
   }catch{}
  }
 }
 async function install(x){
  x.engine='local'
  stage(x,'install')
  try{
   const ok=await recognizer().install({langs:[lang]})
   if(!current(x)||x.stage!=='install')return
   if(!ok)throw Error()
   pack='available'
   x.note='English is ready. Choose On this device to start.'
   stage(x,'choose')
  }catch{
   if(current(x))fail(x,'English could not be installed. Check the network or try browser mode.')
  }
 }
 function activate(x,engine){
  x.engine=engine
  if(typeof radio!=='undefined')radio.duck?.(true)
  listen(x)
 }
 function listen(x){
  if(!current(x)||AI.busy||x.rec)return
  clear(x)
  x.words='';x.partial=false;x.note='';x.now=false
  const el=field(x.type)
  if(!el||el.value!==x.base){leave();return}
  stage(x,'start')
  let r
  try{
   const R=recognizer()
   r=new R()
   if(x.engine==='local'){
    if(!('processLocally' in r))return error(x,'language-not-supported')
    r.processLocally=true
    if(r.processLocally!==true)return error(x,'language-not-supported')
   }
   r.lang=lang;r.interimResults=true;r.continuous=true;r.maxAlternatives=1
  }catch{return error(x,'service-not-allowed')}
  x.rec=r
  const valid=()=>current(x)&&x.rec===r
  const pause=()=>later(x,'pause',()=>finish(x),x.partial?2350:1400)
  r.onstart=()=>{
   if(!valid()||x.stage!=='start')return
   clearTimeout(x.timers.start)
   preference=x.engine
   stage(x,'listen')
   later(x,'idle',()=>error(x,'no-speech'),18000)
   later(x,'max',()=>x.words?finish(x):error(x,'timeout'),65000)
  }
  r.onspeechstart=()=>{
   if(!valid())return
   clearTimeout(x.timers.pause)
  }
  r.onspeechend=()=>{
   if(!valid()||x.stage!=='listen')return
   if(x.words)pause()
  }
  r.onresult=e=>{
   if(!valid())return
   // Each result list is the whole utterance including prior final segments.
   const pieces=Array.from(e.results)
   const text=pieces.map(p=>String(p[0]?.transcript||'').trim()).filter(Boolean).join(' ').replace(/\s+/g,' ').trim()
   if(!text)return
   clearTimeout(x.timers.idle)
   x.partial=pieces.some(p=>!p.isFinal)
   words(x,text)
   if(x.stage==='listen')pause()
  }
  r.onnomatch=()=>{if(valid())error(x,'no-speech')}
  r.onerror=e=>{if(valid())error(x,e.error)}
  r.onend=()=>{
   if(!valid())return
   x.rec=null
   clear(x)
   if(!x.words)return error(x,'no-speech')
   if(x.partial&&!x.now)return draft(x,'Partial speech saved as a draft. Check it before sending.')
   if(!isCall(x))return draft(x)
   if(x.now)return submit(x)
   stage(x,'grace')
   later(x,'send',()=>submit(x),450)
  }
  later(x,'start',()=>error(x,'timeout'),35000)
  try{r.start()}catch(e){error(x,e.name==='NotAllowedError'?'not-allowed':'aborted')}
 }
 function finish(x,now=false){
  if(!current(x)||!x.words)return
  x.now=now||x.now
  if(x.stage==='grace')return submit(x)
  if(x.stage!=='listen'||!x.rec)return
  clear(x)
  stage(x,'ending')
  later(x,'final',()=>draft(x,'Check the draft. Speech recognition stopped early.'),3200)
  try{x.rec.stop()}catch{draft(x)}
 }
 function draft(x,notice=''){
  if(!current(x))return
  const el=field(x.type)
  const val=(x.base.trimEnd()+(x.base.trim()?' ':'')+x.words).trim()
  if(!el||el.value!==x.base){leave();return}
  if(val.length>el.maxLength&&el.maxLength>0)return fail(x,'That reply is too long. Try a shorter phrase. Your earlier draft is unchanged.')
  leave()
  el.value=val
  el.dispatchEvent(new Event('input',{bubbles:true}))
  el.focus()
  if(notice)G.toast(notice)
 }
 function submit(x){
  if(!current(x)||!x.words||AI.busy)return
  if(!isCall(x))return draft(x)
  const {s}=state()
  const el=field('call')
  const text=x.words
  if(text.length>900)return fail(x,'Over 900 characters. Try a shorter reply. Nothing was sent.')
  if(!el||el.value!==x.base||s.chat.drafts[x.k]?.trim()){leave();return}
  detach(x)
  stage(x,'wait')
  const d=Chat.init(s)
  d.drafts[x.k]=text
  // Same dispatch path as typing, including the confirmation before any VIP promise.
  const result=Chat.act('chat-send',x.k,s)
  if(result!==false)G.render()
  if(session===x&&x.stage==='wait'&&!AI.busy)leave()
 }
 function answer(k,text){
  const x=session
  if(!x||x.stage!=='wait'||k!==x.k||!current(x))return false
  x.words='';x.base=''
  stage(x,'reply')
  Flow.say(k,text,false,ok=>{
   if(x!==session||x.stage!=='reply')return
   if(!current(x)){leave();return}
   if(!ok)x.note=state().voice?'No spoken audio. Read the reply above.':'Character voices are off.'
   stage(x,'breath')
   later(x,'resume',()=>listen(x),ok?370:1700)
  })
  return true
 }
 function act(a,button){
  const type=button.closest('[data-mic]')?.dataset.mic
  if(!type)return
  if(a==='mic-start'||a==='mic-options')return open(type,a==='mic-options')
  const x=session
  if(!current(x)||type!==x.type)return
  if(a==='mic-stop')return leave()
  if(a==='mic-install'&&x.stage==='choose')return install(x)
  if(a==='mic-browser'&&x.stage==='choose')return activate(x,'browser')
  if(a==='mic-local'&&x.stage==='choose'&&pack==='available')return activate(x,'local')
  if(a==='mic-finish')return finish(x,true)
  if(a==='mic-edit'&&x.words)return draft(x)
  if(a==='mic-guided'&&x.stage==='wait')return document.getElementById('waiting').querySelector('button').click()
  if(a==='mic-interrupt'&&x.stage==='reply'){
   stage(x,'breath')
   Flow.hush()
   later(x,'resume',()=>listen(x),250)
  }
 }
 const waiting=()=>session?.stage==='wait'
 const active=()=>!!session
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 window.addEventListener('pagehide',leave)
 document.addEventListener('input',e=>{
  if(session&&e.target===field(session.type))leave()
  if(!session&&e.target.id==='cc-ask'&&state().s?.page==='call'){
   const node=box('call')
   if(node){
    const next=markup(null,'call')
    if(node.innerHTML!==next)node.innerHTML=next
   }
  }
 })
 return {bind,panel,act,leave,sync,answer,waiting,active}
})()

