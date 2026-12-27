const Sense=(()=>{
'use strict'
const tabs=['Frame','Choose','Prototype']
const fields={
 question:['What answer changes your design?','Ask one question about the guest, payment or AI permissions.'],
 ifA:['If A, I would…','One answer → one move'],
 ifB:['If B, I would…','Different answer → different move'],
 business:['Why Afterglow?','Connect this moment to a business outcome.'],
 now:['Why act this week?','What could happen if we wait?'],
 user:['Who comes first?','One guest in a specific situation'],
 motivation:['What do they want?','In their words…'],
 hesitation:['What makes them hesitate?','What could go wrong for them?'],
 quick:['Quick win','A small change to help tonight'],
 ambitious:['Bigger bet','A fundamentally different approach'],
 cut:['What stays out, and why?','Which risk or missing proof matters more than effort?'],
 metric:['How will you know it helped?','Outcome, target and time window'],
 limit:['When would you intervene?','Name a harmful result and the action it triggers.'],
 reflection:['What would you change before release?','Use a result from the test. What could still break?'],
 pitch:['Your pitch to the team','Who needs this? Why this version? What did you learn?']
}
const axes={impact:'Impact',reach:'Reach',help:'Ability to help'}
const levels=['Unknown','Low','Medium','High']
const pain=()=>({name:'',impact:0,reach:0,help:0})
const init=s=>s.sense??={tab:0,pains:[pain(),pain()],pick:'',source:''}
const esc=x=>G.esc(String(x??''))
const btn=(a,id,body,cls='btn ghost',attrs='')=>`<button type="button" class="${cls}" data-a="${a}" data-id="${id}" ${attrs}>${body}</button>`
const tab=(i,label,cls='btn',attrs='')=>btn('sense-tab',i,label,cls,attrs)
const limit=k=>k==='pitch'?750:k==='reflection'?360:k==='user'?120:230
const field=(d,k,rows=2)=>{
 const [title,hint]=fields[k],attrs=`data-se="${k}" placeholder="${hint}" maxlength="${limit(k)}"`
 return `<label class="se-field">${title}${rows?`<textarea ${attrs} rows="${rows}">${esc(d[k])}</textarea>`:`<input ${attrs} value="${esc(d[k])}">`}</label>`
}
const short=(v,n=78)=>v?.length>n?v.slice(0,n-1)+'…':v
const norm=t=>(t||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const words=t=>new Set(norm(t).split(' ').filter(Boolean)).size
const results=s=>['paid','empty'].map(k=>s.prototype?.results?.[k]).filter(Boolean)
const selected=(d,s)=>d.source&&Object.hasOwn(s.ev||{},d.source)?s.ev[d.source]:null
const assumption='Treat your guest’s story as a hypothesis. Attach a finding from your investigation here.'
function frame(s,d){
 return `<div class="se-grid"><section class="se-block">
  <h2>Find the fork in the road</h2>${field(d,'question')}
  <div class="se-pair">${field(d,'ifA',3)}${field(d,'ifB',3)}</div>
  <h3>Make the business case</h3>${field(d,'business')}${field(d,'now')}</section>
  <section class="se-block se-guest">
  <div class="row">${G.face('buyer',44)}<div><small class="se-cap">Guest perspective</small><h2>One person at the door</h2></div></div>
  ${field(d,'user',0)}${field(d,'motivation')}${field(d,'hesitation')}
  <label class="se-field">Anchor this in a finding
  <select data-se="source"><option value="">Working assumption</option>${Object.entries(s.ev||{}).map(([k,v])=>`<option value="${esc(k)}" ${d.source===k?'selected':''}>${esc(v.title)}</option>`).join('')}</select></label>
  <p id="se-source" class="se-quote">${esc(selected(d,s)?.body||assumption)}</p>
  </section></div>`
}
function rankRow(p,i){
 const name=`Pain ${i+1}`
 return `<div class="se-rank">
  <div class="se-pain"><b>${i+1}</b><input data-se="name" data-n="${i}" aria-label="${name}" maxlength="110" value="${esc(p.name)}" placeholder="${['First point of friction','A different cause','One more pain'][i]}"></div>
  ${Object.entries(axes).map(([k,title])=>`<label>${title}<select data-se="${k}" data-n="${i}" aria-label="${name} · ${title}">${levels.map((v,n)=>`<option value="${n}" ${p[k]===n?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}
  ${i?btn('sense-up',i,'Move up','se-link',`aria-label="Move ${name.toLowerCase()} up"`):'<span class="se-cap">Lead</span>'}</div>`
}
function choose(s,d){
 return `<section class="se-block"><div class="spread wrap"><h2>Rank the guest’s problems</h2>${d.pains.length<3?btn('sense-add','','+ Third pain','se-link'):''}</div>
  <p class="se-hint">Put your priority first. Compare severity, how many guests are affected and what Afterglow can change. These are your estimates.</p>
  ${d.pains.map(rankRow).join('')}</section>
  <section class="se-block"><h2>Pick a first release</h2><div class="se-pair">${['quick','ambitious'].map(k=>`<div class="se-idea">${field(d,k,3)}${btn('sense-pick',k,d.pick===k?G.icon('check',17)+' First release':'Start with this','se-option',`aria-pressed="${d.pick===k}"`)}</div>`).join('')}</div>
  ${field(d,'cut')}<div class="se-pair">${field(d,'metric')}${field(d,'limit')}</div></section>`
}
function signals(s,d){
 const ps=d.pains.filter(p=>p.name.trim()), tested=results(s)
 const rated=ps.length>1&&ps.every(p=>Object.keys(axes).every(k=>p[k]))
 const lower=rated&&ps.slice(1).some(p=>Object.keys(axes).every(k=>p[k]>=ps[0][k])&&Object.keys(axes).some(k=>p[k]>ps[0][k]))
 const reason=norm(d.cut).replace(/\b(it is|too|hard|difficult|complex|time consuming|expensive|costly|takes|long|effort|slow)\b/g,'')
 const split=d.question&&norm(d.ifA)&&norm(d.ifB)&&norm(d.ifA)!==norm(d.ifB)
 const issue=tested.find(t=>!t.safe||!t.resolved)
 return [
 ['Business judgment',!d.business?'Explain what a failed entry costs Afterglow.':!d.now?'Make the cost of waiting concrete.':!d.metric||!d.limit?'Pair a guest outcome with a safety limit.':!/\d|zero|every|none|half/i.test(d.metric)?'Name a threshold so two observers can agree.':`Check “${short(d.metric)}” against the safety limit. Could you hit your target while making entry worse?`],
 ['User empathy',!d.user?'Pick a guest and name what makes tonight different for them.':!d.motivation||!d.hesitation||norm(d.motivation)===norm(d.hesitation)?`What does “${short(d.user)}” want, and why might they refuse help?`:!selected(d,s)?'Your portrait is a hypothesis. Find a customer account that could challenge it.':`You attached “${short(selected(d,s).title)}”. Which part of the guest’s hesitation is still an assumption?`],
 ['Product judgment',ps.length<2||new Set(ps.map(p=>norm(p.name))).size!==ps.length?'Find two different ways the journey can break.':!rated?'Which impact, reach or feasibility estimates are still unknown?':lower?'A lower priority matches or exceeds the lead on every dimension. Explain your exception or reorder.':!d.quick||!d.ambitious||norm(d.quick)===norm(d.ambitious)?'Try two approaches that could fail for different reasons.':!d.pick?'Pick an approach to test first.':words(reason)<3?'Go beyond effort. What must you learn before the deferred idea is worth doing?':`Would “${short(d[d.pick])}” solve the top pain if the other idea never shipped?`],
 ['Prototyping',issue?`Retest the weak path. ${short(issue.detail,120)||'Check payment safety and access.'}`:!tested.length?'Run the prototype with and without an existing order.':tested.length===1?'One path tested. Try the opposite payment state.':!d.reflection?'Both simulated paths worked. Name a failure the test did not cover.':'Both paths worked here. Compare your change with the safety limit before release.'],
 ['Communication',!split?'Ask a question whose two possible answers lead to different choices.':!d.pitch?'Your two branches are on paper. Explain which one you would try first and why.':words(d.pitch)<9?'Give your listener a decision, a reason and one open question.':d.pitch.split(/\s+/).length>120?'Cut the introduction. Open with a decision before explaining the test.':'Ask a teammate to repeat your decision and what would change it. Where did their version differ?']
 ]
}
const notes=s=>signals(s,s.sense).map(([title,why])=>`<div><strong>${title}</strong><p>${esc(why)}</p></div>`).join('')
const timerLabel=d=>d.until?Math.max(0,Math.ceil((d.until-Date.now())/1000))+'s':'60s'
function prototype(s,d){
 return `${d.pick&&d[d.pick]?`<p class="se-quote">Your first release · ${esc(d[d.pick])}</p>`:''}
 ${Prototype.view(s)}
 <section class="se-block">
 <div class="spread wrap"><h2>Pitch the decision</h2><div class="row"><span id="se-time">${timerLabel(d)}</span>${btn('sense-time','',d.until?'Restart minute':'Start minute','se-link')}</div></div>
 <p class="se-hint">Optional rehearsal. Speak out loud and jot down your pitch. The timer won’t lock your notes or advance Monday’s clock.</p>
 ${field(d,'reflection')}${field(d,'pitch',3)}
 <div>${btn('sense-review','','Review my work','btn alt')}</div>
 ${d.review?`<div class="se-notes" id="se-notes" tabindex="-1">${notes(s)}</div>`:''}
 </section>`
}

let current,interval
function tick(d){
 clearInterval(interval)
 if(!d.until||Date.now()>=d.until||d.tab!==2)return
 interval=setInterval(()=>{
   const el=document.getElementById('se-time')
   if(el)el.textContent=timerLabel(d)
   if(!el||Date.now()>=d.until)clearInterval(interval)
 },500)
}
function view(s){
 if(s.phase!=='play')return ''
 current=s
 const d=init(s)
 tick(d)
 return `<div class="se-root">
 <div class="spread wrap">${btn('nav','hub','← HQ','se-link')}<span class="se-cap">Product sense · Practice</span>${btn('work-ai','challenge',G.icon('bolt',16)+' Challenge with AI','se-link')}</div>
 <header class="se-hero"><h1>After the tap</h1>
 <p>A guest at Mirage sees a blank screen after paying. The AI assistant can check a ticket or try charging again. What should Afterglow do?</p></header>
 <nav class="se-tabs" aria-label="Design studio">${tabs.map((t,i)=>tab(i,`<small>0${i+1}</small> ${t}`,'se-tab',i===d.tab?'aria-current="step"':'')).join('')}</nav>
 ${[frame,choose,prototype][d.tab](s,d)}
 <div class="spread wrap"><span class="se-hint">Optional · Autosaved · No game time</span>${d.tab<2?tab(d.tab+1,tabs[d.tab+1]+' →'):btn('nav','plan','Back to brief','btn')}</div></div>`
}
function act(a,id,s){
 if(s.phase!=='play')return false
 const d=init(s),i=Number(id)
 if(a==='sense-tab'&&tabs[i]){
  d.tab=i
  requestAnimationFrame(()=>{
   const root=document.querySelector('.se-root')
   if(root){root.closest('.pane').scrollTop=0;root.querySelector('[aria-current]')?.focus({preventScroll:true})}
  })
 }else if(a==='sense-up'&&i>0&&d.pains[i]){
  const [p]=d.pains.splice(i,1);d.pains.splice(i-1,0,p)
 }else if(a==='sense-add'&&d.pains.length<3)d.pains.push(pain())
 else if(a==='sense-pick'&&['quick','ambitious'].includes(id))d.pick=id
 else if(a==='sense-time'){
  d.until=Date.now()+60000
  requestAnimationFrame(()=>document.querySelector('[data-se="pitch"]')?.focus())
 }else if(a==='sense-review'){
  d.review=true
  requestAnimationFrame(()=>document.getElementById('se-notes')?.focus())
 }else return false
}
function change(e){
 const {se:k,n}=e.target.dataset||{}
 if(!k||current?.phase!=='play')return
 const d=current.sense,x=e.target.value
 if(k==='source'){
  d.source=Object.hasOwn(current.ev||{},x)?x:''
  const el=document.getElementById('se-source')
  if(el)el.textContent=selected(d,current)?.body||assumption
 }else if(Object.hasOwn(fields,k))d[k]=x.slice(0,limit(k))
 else if(d.pains[n]&&k==='name')d.pains[n].name=x.slice(0,110)
 else if(d.pains[n]&&Object.hasOwn(axes,k)&&levels[Number(x)])d.pains[n][k]=Number(x)
 else return
 const box=document.getElementById('se-notes')
 if(box)box.innerHTML=notes(current)
 G.save()
}
document.addEventListener('input',change)
document.addEventListener('change',change)
function context(s){
 const d=s.sense
 if(!d)return null
 const body=[]
 const add=(label,value)=>{if(value?.trim())body.push(label+' · '+value.trim())}
 for(const [k,[label]] of Object.entries(fields))add(label,d[k])
 add('Cited finding',selected(d,s)?.title)
 d.pains.forEach((p,i)=>{
  if(p.name.trim())add('Pain '+(i+1),[p.name,...Object.entries(axes).filter(([k])=>p[k]).map(([k,title])=>title+' '+levels[p[k]])].join(' / '))
 })
 if(d.pick)add('Selected idea',fields[d.pick][0])
 return body.length?{title:'Product sense · After the tap',body:body.join('\n')}:null
}
function debrief(s){
 if(!s.sense||(!context(s)&&!results(s).length))return ''
 return `<details class="se-block"><summary>Product sense · Five practice notes</summary><div class="se-notes">${notes(s)}</div><p class="se-hint">This rehearsal is separate from your six skills.</p></details>`
}
function exportText(s){
 const data=context(s)
 if(!s.sense||(!data&&!results(s).length))return ''
 return ['PRODUCT SENSE  /  OPTIONAL REHEARSAL',data?.body,'PRACTICE NOTES',...signals(s,s.sense).map(line=>line.join(' · '))].filter(Boolean).join('\n')
}
return {view,act,context,debrief,exportText}

})()
