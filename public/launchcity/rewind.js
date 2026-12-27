// Practice one dispatch on an isolated copy. No simulation writes, model calls,
// generated reviews or saves from this dialog can reach the canonical run.
const Rewind=(()=>{
  'use strict'
  const people=['sofia','val','camila','daniel','marcus','vanessa']
  const clone=obj=>JSON.parse(JSON.stringify(obj))
  const tools=()=>window.Plan.replayTools
  const esc=t=>G.esc(String(t??''))
  const icon=(id,n=18)=>G.icon(id,n)
  const unit=n=>Number(n).toLocaleString('en-US')
  const button=(act,content,style='btn',extra='')=>
    '<button type="button" data-rw="'+act+'" class="'+style+'" '+extra+'>'+content+'</button>'
  const sources={pause:'Pause',local:'Mirage only',all:'All venues'}
  const crews={support:['camila','Support','Verify orders'],engineer:['daniel','Engineering','Match events'],door:['val','Door staff','Assist checkout']}

  // Friday only changes the Val bond, dispatch/response and two log entries.
  // Save the irreducible pre-turn values (trust is clamped, so -1 is not
  // reversible). Everything else is already immutable when the week ends.
  // A second checkpoint lets a player revisit the cause of a disagreement.
  // Keep only values that are changed by the conversation and dispatch.
  function captureNoon(s){
    if(s.phase==='defense'&&!s.plan.handoff)
      s.preNoon={bonds:clone(s.relations||{}),log:s.log?.length||0}
  }
  function noon(s){
    if(s.phase!=='done'||!s.preNoon||s.retry)return null
    const b=isolated(s)
    Object.assign(b,{version:2,started:true,intro:3,page:'plan',phase:'defense',quick:!!s.quick,
      retry:evaluate(s).career,relations:clone(s.preNoon.bonds),read:{},tool:'',contact:'',events:[],notes:''})
    b.log=b.log.slice(Math.max(0,b.log.length-s.preNoon.log))
    for(const key of ['handoff','reply','friday'])b.plan[key]=''
    Object.assign(b.plan,{words:{},responses:{},typing:{}})
    delete b.plan.oncall
    return b
  }
  function capture(s){
    if(s.phase!=='friday'||s.plan?.friday)return
    const b=s.relations?.val
    s.rewind={version:1,val:b?.score??0,history:b?.history?.length??0,log:s.log?.length??0}
  }
  function isolated(s){
    // Avoid copying imported case files or carrying over generated prose.
    const b=clone({phase:s.phase,plan:s.plan,variant:s.variant,min:s.min,vip:s.vip,independent:s.independent,
      alerts:s.alerts,room:s.room,met:s.met,ev:s.ev,relations:s.relations,culture:{seed:s.culture?.seed},
      player:s.player,meetings:s.meetings,city:s.city,company:s.company,career:s.career,crisis:s.crisis,issues:s.issues,log:s.log||[],chat:s.chat})
    for(const k of people)Director.bond(b,k)
    return b
  }
  function beforeFriday(s){
    const b=isolated(s),p=b.plan,prior=s.rewind,v=b.relations.val
    if(prior?.version===1){
      v.score=prior.val
      v.history=v.history.slice(0,prior.history)
      b.log=b.log.slice(Math.max(0,b.log.length-prior.log))
    }else{
      // Saves from the voice release predate snapshots. Replay the bounded
      // history, retaining the small inherited trust sign on a previous case.
      if(v.history.at(-1)?.detail===tools().fridayLabels[p.friday]){
        v.history.pop()
        const seed=v.history.find(h=>h.prev)
        v.score=v.history.reduce((n,h)=>Math.max(-3,Math.min(3,n+h.delta)),seed?(/fractured|guarded|skeptical/i.test(seed.detail)?-1:1):0)
      }
      if(b.log[0]?.title==='Level 1 complete')b.log.shift()
      if(b.log[0]?.title==='Friday at Mirage')b.log.shift()
    }
    b.phase='friday'
    p.friday=''
    for(const key of ['words','responses','typing']){p[key]??={};delete p[key].friday}
    if(p.oncall)delete p.oncall.dispatch
    Director.bond(b,'val')
    return b
  }
  function instruction(move){
    const text=String(move.text||'').trim().slice(0,900)
    if(move.typed){
      if(new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu)).size<3)return null
      const read=tools().interpret('friday',text)
      return read.code?{...read,words:text}:null
    }
    if(!Object.hasOwn(sources,move.release)||!Object.hasOwn(crews,move.crew))return null
    const words=OnCall.order(move)
    return {...tools().interpret('friday',words),words}
  }
  function resolve(s,move){
    if(s.phase!=='done'||!s.plan.friday)return null
    const order=instruction(move)
    if(!order)return null
    const b=beforeFriday(s),p=b.plan,api=tools()
    const {code,words}=order
    api.commitReadback(p,order)
    p.friday=code
    p.words.friday=words
    p.responses.friday={text:api.actor(b,'friday',code),ai:false}
    const f=api.followup(b)
    Director.relate(b,'val',f.ok?1:-1,api.fridayLabels[code])
    b.phase='done'
    b.log.unshift({time:b.min,title:'Friday at Mirage',detail:words})
    b.log.unshift({time:b.min,title:'Level 1 complete',detail:window.Plan.report(b).consequence})
    Culture.sync(b)
    return b
  }
  function evaluate(s){
    const b=isolated(s),api=tools()
    Culture.sync(b)
    return {career:Outcomes.evaluate(b),scene:OnCall.outcome(b,api),order:api.said(b,'friday'),f:api.followup(b),
      val:b.culture.people.val,quote:b.plan.responses?.friday?.text||api.actor(b,'friday',b.plan.friday)}
  }
  const header=(title,tag)=>'<header class="rw-top"><div class="eyebrow">'+icon('refresh',16)+' '+esc(tag)+'</div>'+
    '<h2 id="rw-title" tabindex="-1">'+esc(title)+'</h2>'+
    button('back',icon('close',19),'round rw-close','aria-label="Close practice and return to review"')+'</header>'
  const bottom=(first,last)=>'<footer>'+first+last+'</footer>'
  function preview(move){
    const item=instruction(move)
    return item?(move.typed?item.preview:item.words):move.typed?(tools().interpret('friday',move.text).ask||'Describe your decision in at least three words.'):'Pick a team to see your dispatch.'
  }
  function form(state,move){
    const {f,order}=state
    const stat=(n,k)=>'<div><b>'+unit(n)+'</b><small>'+k+'</small></div>'
    const options=(type,list,template)=>'<div class="rw-options" role="group" aria-label="'+(type==='release'?'Rollout':'Crew')+'">'+
      Object.entries(list).map(([id,value])=>button(type,template(value,id),'rw-choice','data-id="'+id+'" aria-pressed="'+(id===move[type])+'"')).join('')+'</div>'
    const text='<label for="rw-order">Your instruction</label><textarea id="rw-order" maxlength="900" rows="3" placeholder="Tell Val what to do at the door and who should help.">'+esc(move.text)+'</textarea>'
    const board='<div class="rw-label">Rollout</div>'+options('release',sources,v=>v)+'<div class="rw-label">Assign a crew</div>'+
      options('crew',crews,([who,name,role],id)=>G.face(who,31)+'<span>'+name+'<small>'+(id==='support'&&move.release==='pause'?'Check charges':role)+'</small></span>')
    return header('What would you tell Val?','Mirage  /  Friday 7:40 PM  /  Practice')+
      '<div class="rw-body"><div class="rw-stats">'+stat(f.paid,'Paid orders')+stat(f.logged,'App events')+stat(f.dupes,'Double charges')+'</div>'+
      '<details><summary>Your original call</summary><p>'+esc(order)+'</p></details>'+
      '<div class="rw-input">'+(move.typed?text:board)+'</div>'+
      '<div class="rw-preview">'+G.face('val',37)+'<div><small>'+(move.typed?'Guided interpretation':'Your instruction to Val')+'</small>'+
      '<span id="rw-preview" aria-live="polite">'+esc(preview(move))+'</span></div></div>'+
      bottom(button('type',move.typed?'Use controls':'In your words','btn ghost'),button('send',icon('send',16)+' Try this call','btn',instruction(move)?'':'disabled'))+
      '<p class="rw-note">'+icon('lock',14)+' Same facts. Your saved week stays unchanged.</p></div>'
  }
  function card(state,original){
    const {career:r,scene:o,val}=state
    return '<section class="rw-card'+(original?' rw-original':'')+'"><span class="eyebrow">'+(original?'Your week':'Practice')+'</span>'+
      '<h3>'+esc(o.title)+'</h3><p>'+esc(o.text)+'</p>'+
      '<dl><div><dt>Val’s trust</dt><dd>'+esc(val.trust)+'</dd></div><div><dt>Rapport</dt><dd>'+val.score+'/100</dd></div>'+
      '<div><dt>Review</dt><dd>'+esc(r.verdict)+'</dd></div></dl>'+
      '<details><summary>Dispatch &amp; next step</summary><p>'+esc(state.order)+'</p><p>'+esc(r.career)+'</p></details></section>'
  }
  function difference(actual,trial){
    const same=trial.f.ok===actual.f.ok
    const headline=same?(trial.scene.title===actual.scene.title?'Same result at the door':'A different call, same risk'):
      trial.f.ok?'A safer way through':'More risk at the door'
    return header(headline,'Mirage  /  Alternate ending')+
      '<div class="rw-body"><div class="rw-columns">'+card(actual,true)+card(trial,false)+'</div>'+
      '<div class="rw-preview">'+G.face('val',40)+'<div><small>Val Santos · Practice</small><p>'+esc(trial.quote)+'</p></div>'+
      button('listen',icon('sound'),'round','aria-label="Listen to Val"')+'</div>'+
      '<p class="rw-reason"><strong>Why</strong> '+esc(trial.f.why)+'</p>'+
      bottom(button('again',icon('refresh',16)+' Try another','btn alt'),button('back','Back to review'))+'</div>'
  }
  function open(s){
    if(s.phase!=='done'||!s.plan?.friday||document.querySelector('dialog.rw-scene[open]'))return false
    const actual=evaluate(s),dialog=document.createElement('dialog')
    const move={release:s.plan.oncall?.dispatch?.release||'local',crew:'',typed:false,text:''}
    let trial=null
    dialog.className='rw-scene'
    dialog.setAttribute('aria-labelledby','rw-title')
    function draw(target){
      dialog.innerHTML=trial?difference(actual,trial):form(actual,move)
      if(!dialog.open)return
      const focus=dialog.querySelector(target||'#rw-title')
      if(!target)dialog.scrollTop=0
      focus?.focus({preventScroll:!!target&&target!=='#rw-order'})
    }
    draw()
    dialog.addEventListener('input',event=>{
      if(event.target.id!=='rw-order'||trial)return
      move.text=event.target.value
      dialog.querySelector('#rw-preview').textContent=preview(move)
      dialog.querySelector('[data-rw="send"]').disabled=!instruction(move)
    })
    dialog.addEventListener('click',event=>{
      const btn=event.target.closest('button[data-rw]')
      if(!btn||btn.disabled)return
      const {rw,id}=btn.dataset
      if(rw==='back'){dialog.close();return}
      if(rw==='listen'&&trial){G.say('val',trial.quote,true);return}
      Flow.hush()
      if(rw==='again'){
        trial=null
        draw()
      }else if(trial)return
      else if(rw==='type'){
        move.typed=!move.typed
        draw(move.typed?'#rw-order':'[data-rw="type"]')
      }else if((rw==='crew'&&Object.hasOwn(crews,id))||(rw==='release'&&Object.hasOwn(sources,id))){
        move[rw]=id
        draw('[data-rw="'+rw+'"][data-id="'+id+'"]')
      }else if(rw==='send'){
        const result=resolve(s,move)
        if(!result)return
        trial=evaluate(result)
        draw()
        G.cue?.(trial.scene.tone)
        G.say('val',trial.quote)
        return
      }
      G.cue?.('tap')
    })
    // Avoid global shortcuts opening Settings under the native modal.
    dialog.addEventListener('keydown',event=>event.stopPropagation())
    dialog.addEventListener('close',()=>{Flow.hush();dialog.remove()},{once:true})
    Flow.hush()
    document.body.append(dialog)
    dialog.showModal()
    dialog.querySelector('#rw-title')?.focus()
    return true
  }
  return {captureNoon,noon,capture,open,resolve,evaluate}
})()
