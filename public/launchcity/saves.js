// The guest career stays on this device. A linked career uses its own tab-scoped
// slot and a versioned cloud checkpoint. Never merge two players or practice runs.
const Saves=(()=>{
'use strict'
let ui,api,account,watch,remote,linked=false,waiting=false,issue='',task='',timer,base=0,last='',pending='',conflict=false,guest,confirm='',riskVersion,writing=false,cacheWarning=false
const hosted=()=>['https://launch-city.web.app','https://launch-city.firebaseapp.com'].includes(globalThis.location?.origin)
const btn=(id,label,primary=false)=>'<button class="btn'+(primary?'':' alt')+'" data-a="save-'+id+'">'+label+'</button>'
const say=t=>'<p class="muted">'+G.esc(String(t))+'</p>'
const code=v=>JSON.stringify(v)
const copy=v=>JSON.parse(code(v))
function clean(s){
 const v=copy(s),h=v.people
 delete v.studio
 if(v.campaign) v.campaign.question=''
 if(v.company) v.company.drafts={}
 if(h){
  h.mail=(h.mail||[]).filter(m=>['work','staff'].includes(m.kind))
  if(!h.mail.length)h.mail=[{text:'Staffing and coaching records are available. Private check-ins stay on the original device.',at:'Week '+h.week,kind:'work'}]
  h.unread=0
  h.files=(h.files||[]).filter(f=>f.kind==='performance')
  delete h.check
  if(h.beforeClose)delete h.beforeClose.check
 }
 if(v.career?.peopleMemory)delete v.career.peopleMemory.check
 return code(v)
}
function decode(raw){
 if(typeof raw!=='string'||raw.length>800000)throw Error('invalid')
 const s=JSON.parse(raw,(k,v)=>{
  if(k==='__proto__'||k==='prototype'||k==='constructor')throw Error('invalid')
  return v
 })
 if(!s||s.version!==2||!s.ev||!s.read||!Array.isArray(s.log)||s.quick||s.retry||s.campaign?.practice||!['play','done','defense','friday'].includes(s.phase))throw Error('invalid')
 if(s.campaign&&(!Number.isInteger(s.campaign.level)||s.campaign.level<2||s.campaign.level>8||!s.world||!s.career||!s.campaign.lab))throw Error('invalid')
 return s
}
const summary=s=>'Level '+(s.campaign?.level||1)+' · '+(s.started?'Week '+(s.campaign?.week||(s.career?.weeks||0)+(s.phase==='done'?0:1)):'Ready to start')
const slot=()=>ui.key+'.tab.'+account.uid
function cached(){try{return JSON.parse(sessionStorage.getItem(slot()))}catch{return null}}
function cache(){
 try{sessionStorage.setItem(slot(),code({base,last,game:ui.read()}));cacheWarning=false}catch{cacheWarning=true}
}
function reset(){
 clearTimeout(timer);if(watch)watch();watch=null;account=null;remote=undefined;linked=waiting=writing=cacheWarning=conflict=false
 base=0;last=pending=issue=task=confirm=''
}
function listen(user){
 reset();account=user;waiting=true
 const uid=user.uid
 watch=api.watch(uid,v=>{
  if(uid!==account?.uid)return
  remote=v;waiting=false
  if(linked&&!writing&&base!==(v?.revision||0))stale()
  ui.refresh()
 },()=>{waiting=false;issue='Cloud access failed. Check the connection and account permissions.';ui.refresh()})
}
const stale=()=>{clearTimeout(timer);confirm='';conflict=true;issue='Another device saved a different version. Automatic saving has paused. Choose which career to keep.';G.toast('Save paused. Open Account & saves to compare versions.')}
async function connect(factory){
 if(task||api)return
 task='Connecting to Launch City…';issue=''
 try{
  api=await factory()
  if(api.user())listen(api.user())
 }catch{issue='Google sign-in is unavailable. Your device career is still playable.'}
 finally{task='';ui.refresh()}
}
const start=()=>connect(async()=> (await import('./account.mjs')).connect())
function bind(hooks,provider){
 ui=hooks
 if(provider)return connect(provider)
 if(!hosted())return
 start()
 addEventListener('online',()=>{if(linked&&!conflict)flush()})
 addEventListener('beforeunload',e=>{if(linked&&(writing||pending!==last)){e.preventDefault();e.returnValue=''}})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&linked&&!conflict)flush()})
}
function changed(s){
 if(!linked){localStorage.setItem(ui.key,code(s));return}
 cache();pending=clean(s)
 if(conflict||writing||pending===last)return
 clearTimeout(timer);timer=setTimeout(flush,1600)
}
async function flush(){
 clearTimeout(timer)
 if(!linked||writing||conflict||pending===last)return
 if(pending.length>800000){issue='This career is too large to sync. Keep this tab open and download your work samples.';ui.refresh();return}
 writing=true;issue='';ui.refresh()
 const data=pending,uid=account.uid
 try{
  const v=await api.write(uid,base,data)
  base=v.revision;last=data
  if((remote?.revision||0)>base)stale()
  else remote=v
  if(ui.active())cache()
 }catch(e){
  if(e.message==='conflict')stale()
  else issue='The cloud did not confirm your save. Keep this tab open and retry.'
 }finally{
  writing=false;ui.refresh()
  if(issue&&!conflict)G.toast(issue)
  else if(last!==pending)timer=setTimeout(flush,500)
 }
}
function play(v,rev,payload){
 if(!ui.active())return
 if(!linked)guest=ui.read()
 linked=true;conflict=false;issue=confirm='';base=rev;last=payload;pending=clean(v)
 ui.load(v);cache();if(pending!==last)flush()
}
function view(s){
 if(!api&&globalThis.location?.pathname?.startsWith('/launchcity'))return '<h3>Demo save</h3>'+say('Your career stays in this browser on this device. Use the same browser to continue. Career map practice leaves your save untouched.')
 if(!hosted()&&!api)return '<h3>Saved on this device</h3>'+say('Keep the same browser profile and file location. Google sign-in and private cloud careers are available only on the official hosted game. Practice never changes a career.')
 let html='<h3>'+(linked?'Google career':'Device career')+'</h3>'+say(summary(s))+(issue?say(issue):'')
 if(task)return html+say(task)
 if(!api)return html+btn('connect','Try again')
 if(!account)return html+say('Your game saves in this browser. Signing in lets you start or resume a separate Google career. Nothing is uploaded until you choose.')+btn('login','Sign in with Google',true)
 html+=say('Signed in as '+(account.email||account.displayName||'Google player'))
 if(cacheWarning)html+=say('Tab recovery is unavailable in this browser.')
 if(writing)return html+say('Sending your checkpoint. Wait for confirmation before closing this tab.')
 if(confirm){
  const danger=confirm==='logout'?'Sign out and discard any unsynced changes in this tab?':confirm==='restore'?'Replace this tab’s unsynced progress with the Google career?':'Replace the current Google career with this version? The cloud copy will be overwritten.'
  return html+say(danger)+btn('yes','Confirm',true)+btn('cancel','Cancel')
 }
 if(waiting)html+=say('Checking for a private save…')
 else if(remote===undefined)html+=btn('read','Retry connection')
 else{
  let valid=true
  if(remote){
   try{html+=say('Cloud · '+summary(decode(remote.payload))+' · Save '+remote.revision+' · '+new Date(remote.updatedAt).toLocaleString())}catch{valid=false;html+=say('The cloud file cannot be opened by this version. It has been preserved.')}
  }else html+=say('No cloud career yet.')
  if(valid){
   if(linked){
    if(conflict)html+=(remote?btn('restore','Load the cloud career'):'')+btn('replace','Keep my tab and replace cloud')
    else if(pending===last)html+=say('All game changes synced.')
    else html+=btn('now','Save to cloud now',true)
   }else{
    const c=cached()
    if(c?.game)html+=btn('resume','Reopen this tab’s career',true)
    if(remote)html+=btn('restore','Play cloud career',true)
    if(!remote||s.started)html+=btn('copy',remote?'Replace cloud with device career':s.started?'Copy device career to Google':'Start Google career',!remote)
   }
  }
 }
 return html+say('While playing a Google career, progress, notes, work samples and team decisions sync automatically. Confidential HR reports and private check-ins stay in this browser. Use fictional details only. Signing out returns to your separate device career.')+btn('logout','Sign out')
}
async function run(s,a){
 if(task||writing||!ui.active())return
 if(a==='connect'){start();return}
 if(a==='login'&&!account){
  task='Continue in the Google window…';issue=''
  try{listen(await api.login())}catch(e){issue=e.code==='auth/popup-closed-by-user'?'Sign-in cancelled.':'Sign-in did not finish. Allow pop-ups and try again.'}
  finally{task='';ui.refresh()}
  return
 }
 if(!account)return
 if(a==='read'&&!linked){listen(account);return}
 if(a==='cancel'){confirm='';return}
 if(a==='yes'&&confirm){
  a=confirm;confirm=''
  if(riskVersion!==(remote?.revision||0)&&a!=='logout'){issue='The cloud changed again. Check the latest version before choosing.';return}
 }else if((a==='copy'&&remote)||a==='replace'||(a==='restore'&&linked)||(a==='logout'&&((linked&&pending!==last)||(!linked&&cached()?.game)))){
  confirm=a;riskVersion=remote?.revision||0;return
 }
 if(a==='logout'){
  task='Signing out…';clearTimeout(timer)
  try{
   await api.logout()
   try{sessionStorage.removeItem(slot())}catch{}
   const back=linked?guest:null;reset();guest=null
   if(back)ui.load(back)
  }catch{issue='Sign-out failed. Retry before leaving a shared device.'}
  finally{task='';ui.refresh()}
  return
 }
 if(remote===undefined||waiting)return
 if(a==='now')return flush()
 try{
  if(a==='restore'&&remote){const loaded=decode(remote.payload);if(linked&&s.studio)loaded.studio=s.studio;play(loaded,remote.revision,remote.payload)}
  if(a==='copy'&&!linked){decode(clean(s));play(copy(s),remote?.revision||0,'')}
  if(a==='replace'&&linked)play(s,remote?.revision||0,'')
  if(a==='resume'&&!linked){
   const c=cached()
   if(!c?.game)return
   const v=decode(clean(c.game))
   if(c.base!==(remote?.revision||0)&&c.last!==clean(v)&&remote?.payload!==clean(v)){
    guest=ui.read();linked=true;stale();base=c.base;last=c.last;pending=clean(v);ui.load(c.game);ui.show()
   }else if(remote&&c.base!==remote.revision)play(decode(remote.payload),remote.revision,remote.payload)
   else play(c.game,c.base,c.last)
  }
 }catch{issue='This checkpoint could not be opened. Your current career is unchanged.'}
}
function act(s,a){
 const result=run(s,a)
 ui.show()
 result.then(()=>ui.refresh(),()=>{task='';issue='Account operation failed. Try again.';ui.refresh()})
 return false
}
return {bind,view,act,changed,clean,decode,flush,hosted,linked:()=>linked,label:()=>!linked?'Account & saves':conflict?'Save conflict':issue?'Save needs attention':'Google career'}
})()
