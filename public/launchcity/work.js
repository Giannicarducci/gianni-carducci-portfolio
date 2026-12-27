// Player-controlled work tool. The model sees a deliberately small, visible source list.
const Work=(()=>{
 'use strict'
 const tasks={
   ask:['Ask anything','Ask a question or give your own instructions.','Help the PM with the request directly.'],
   analyze:['Find patterns','Group customer feedback into themes. Separate observations from hypotheses and suggest a question that could disprove the leading explanation.','Identify the strongest signal and a plausible alternative.'],
   data:['Check metrics','Compare the measures, show your math and tell me what I cannot conclude. Which record would resolve the uncertainty?','Respect units and compare like periods. Give formulas if data is missing.'],
   issue:['Write a ticket','Draft one small engineering issue. Include a reproducible problem and testable acceptance criteria. Keep unknowns explicit.','Provide the issue title separately. Body should be short Given / When / Then test criteria. No invented owners or estimates.'],
   prd:['Draft a PRD','Write a short product requirements document. Include the user problem, objective, scope, non-goal, success measure and release risks.','Write a concise requirements draft with labeled sections, preserving unknowns as open questions.'],
   reply:['Draft a reply','Reply to the latest request in my voice as the PM. Be concise. Acknowledge their concern, flag a limitation and offer one practical next step.','Only draft what the PM can send. No signature, subject or commentary.'],
   email:['Write an update','Draft an executive update. Cover the decision, evidence, trade-off, and what I need from the reader. Avoid unsupported promises.','Write just a short message from the PM. Put its subject in title.'],
   challenge:['Challenge my plan','Act as a skeptical colleague. Identify the weakest assumption in my plan, who pays if I am wrong, and a practical test that could change my mind.','Offer specific, candid criticism, without deciding on behalf of the player.']
 }
 const limits={issue:420,email:600,reply:800,ask:1400,challenge:690,data:1000,analyze:920,prd:1550}
 const e=v=>esc(v), btn=(action,id,body,cls='btn')=>'<button type="button" class="'+cls+'" data-a="work-'+action+'" data-id="'+e(id)+'">'+body+'</button>'
 let state,area,doc,choices=[],problem=''
 function badge(){
  return btn('ai','',icon('bolt',17)+'<span>Ask AI</span><i></i>','engineBadge workBadge'+(AI.ready()?' connected':''))
 }
 function sample(t,n=900){
   const s=String(t||'').trim()
   return s.length<=n?s:s.slice(0,Math.floor(n*.55))+' […] '+s.slice(-Math.floor(n*.43))
 }
 function sources(s){
   const list=[]
   function add(k,v,n){
    if(!v?.body?.trim())return
    list.push({k,title:sample(v.title,85),body:sample(v.body,n)})
   }
   if(['chat','call'].includes(s.page)&&s.contact)add('chat',Chat.assistant(s),1100)
   if(s.page==='desk')add('desk',Desk.assistant(s),1000)
   if(s.page==='sense'&&typeof Sense!=='undefined'){
      add('sense',Sense.context(s),1300)
      if(s.prototype&&typeof Prototype!=='undefined')add('prototype',{title:'My prototype test',body:Prototype.context(s)},680)
   }
   add('plan',Plan.assistant(s),1000)
   for(const [k,v] of Object.entries(s.ev).reverse())add('ev-'+k,{title:v.title,body:(v.source||'Finding')+' · '+v.body},450)
   if(s.sheetSummary)add('sheet',{title:'My workbook',body:s.sheetSummary})
   for(const [idx,m] of (s.room||[]).slice(0,2).entries())add('meeting'+idx,{title:'Meeting · '+m.topic,body:[m.pm,Chat.people[m.a].name+' · '+m.first,Chat.people[m.b].name+' · '+m.second].filter(Boolean).join('\n')})
   add('notes',{title:'My private notes',body:s.notes})
   add('assignment',{title:'Monday assignment',body:'Afterglow sells tickets for venues. As PM, present a diagnosis and three priorities to Sofia, Head of Product, by noon. Explain the business impact and trade-offs.'})
   return list
 }
 const active=()=>area.history.find(x=>x.id===area.focus)
 function open(s,preset=''){
    state=s;problem=''
    area=s.assistant??={history:[],serial:0,usedAI:0,usedGuided:0}
    choices=sources(s)
    const key=s.page+'-'+s.tool+'-'+s.contact+'-'+s.phase+'-'+s.min
    const old=area.composer
    const same=old?.key===key
    if(!same||preset){
     const pick=tasks[preset]?preset:'ask'
     const selected=choices.filter(c=>!['notes','assignment'].includes(c.k)).slice(0,3).map(c=>c.k)
     area.composer={key,kind:pick,ask:pick==='ask'?'':tasks[pick][1],selected:selected.length?selected:choices.slice(0,1).map(c=>c.k)}
     area.focus=null
    }
    doc=area.composer
    if(same&&doc.prior&&doc.selected.includes('prior'))choices.unshift(doc.prior)
    doc.selected=doc.selected.filter(k=>choices.some(c=>c.k===k))
    return refresh()
 }
 function refresh(){
   G.save();G.modal('work');return false
 }
 function sourceList(records,canEdit){
   if(!records.length)return '<p class="wa-fine">No attached material. Treat the draft as a starting point.</p>'
   return records.map((v,i)=>'<div class="wa-file">'+(canEdit?'<input type="checkbox" aria-label="Attach '+e(v.title)+'" data-wa-source="'+e(v.k)+'" '+(doc.selected.includes(v.k)?'checked':'')+'>':'')+'<details><summary>'+(!canEdit?'['+(i+1)+'] ':'')+e(v.title)+'</summary><p>'+e(v.body)+'</p></details></div>').join('')
 }
 function compose(){
    const labels=Object.entries(tasks).map(([k,[title]])=>btn('task',k,title,'wa-chip '+(doc.kind===k?'selected':''))).join('')
    return '<div class="wa-grid"><section class="wa-form"><div class="wa-chips">'+labels+'</div>'+
    '<label>Your prompt<textarea rows="5" maxlength="1100" data-wa="ask" placeholder="What evidence contradicts my hypothesis?">'+e(doc.ask)+'</textarea></label>'+
    '<div class="row wrap">'+btn('run','',icon('bolt',17)+(AI.ready()?'Ask AI':'Use guided template'))+(!AI.ready()?'<button class="btn alt" data-a="ai">Enable AI</button>':'')+'</div>'+
    '<p class="wa-fine">'+(AI.ready()?'Only your prompt, task and checked material go to the local model. No messages are sent.':'Guided templates are prewritten and cannot answer arbitrary prompts. Enable a local model for generated work.')+'</p></section>'+
    '<aside><div class="spread"><h3>Attach context</h3><small id="wa-count">'+doc.selected.length+' / 5</small></div><p class="wa-fine">Expand to see exactly what’s included. Shortened passages show […].</p><div class="wa-files">'+sourceList(choices,true)+'</div></aside></div>'
 }
 function calc(text){
   return [...String(text).matchAll(/(?:\$)?\d[\d,]*(?:\.\d+)?%?/g)].map(m=>m[0].replace(/,$/,''))
 }
 function flags(h){
    const text=h.edit
    const clean=x=>x.replace(/,/g,'')
    const known=calc(h.sources.map(x=>x.body).join(' ')).map(clean)
    const nums=[...new Set(calc(text).filter(n=>!known.includes(clean(n))))]
    const lines=[]
    const source=h.sources.map(x=>x.body).join(' ')
    if(/older (?:mobile |android )?(?:phones?|devices?)/i.test(source)&&/\b(?:older|elderly|senior) (?:customers?|users?|buyers?|people|guests?)\b/i.test(text))lines.push('Device age and customer age are different. This source describes a phone.')
    if(/\b(?:without|no|missing) (?:any )?(?:logs?|error messages?)\b/i.test(text)&&!/\b(?:logs?|error messages?)\b/i.test(source))lines.push('The attached material does not establish whether logs or error messages exist.')
    if(/\b(?:lost|loss|declin|drop|fell|decreas|down)/i.test(text)&&/\b(fees?|revenue|payments?|orders?)\b/i.test(text)&&h.sources.some(x=>x.k==='ev-funnel')&&!h.sources.some(x=>x.k==='ev-ledger'||/settled orders and issued tickets/i.test(x.body)))lines.push('An event count alone cannot establish a payment loss. Check an independent transaction record.')

    if(nums.length)lines.push('Check these figures or calculations against the sources · '+nums.slice(0,7).join(', '))
    if(/\b(guarantee|approved|confirmed|promise|by friday|will (?:ship|launch|deliver)|two weeks|2 weeks)\b/i.test(text))lines.push('Check who can authorize any date or commitment.')
    if(/\b(all users|every customer|always|definitely|proves?|certainly|caused by)\b/i.test(text))lines.push('Does the sample justify that level of certainty?')
    if(!h.sources.length)lines.push('No case material attached. Verify every factual claim.')
    return lines.map(t=>'<p class="wa-flag">'+e(t)+'</p>').join('')||'<p class="wa-fine">Figures can match and still mean different things. Check the units, period and attribution.</p>'
 }
 function audit(h){
   const funnel=h.sources.some(t=>t.k==='ev-funnel')
   const line=h.sources.find(t=>t.k==='desk'&&t.title.startsWith('Mobile analytics'))?.body||''
   const nums=line.match(/(\d+) checkout starts[^]*?Tracked purchase events: (\d+) then (\d+)/)
   if(!nums&&!funnel)return ''
   const [n,a,b]=nums?nums.slice(1).map(Number):[2000,1500,1200]
   if(!n||!a)return ''
   const pct=x=>Number(x.toFixed(2))
   const value=a===b?'No change.':'A change of '+pct((b-a)*100/n)+' percentage points or '+pct((b-a)*100/a)+'% relative to the earlier rate.'
   return '<details class="wa-info"><summary>Check the math · '+e(nums?'selected segment':'all mobile')+'</summary><p>Tracked completions per start<br>'+a+' ÷ '+n+' = '+pct(a*100/n)+'%<br>'+b+' ÷ '+n+' = '+pct(b*100/n)+'%</p><p>'+value+' Check settled orders separately.</p></details>'
 }
 function review(h){
   const contact=state.page==='chat'&&state.contact
   const targets=state.phase==='play'?[...(contact?[['reply','Message '+Chat.people[contact].name.split(' ')[0]+' · 900']]:[]),['notes','Field notes · 6,000'],['issue','New ticket · 420'],['email','Email draft · 600'],['diagnosis','Diagnosis · 460'],['rationale','Brief rationale · 700']]:[]
   const preferred=targets.some(([k])=>k===h.kind)?h.kind:h.kind==='challenge'?'rationale':'notes'
   return '<div class="wa-grid"><section class="wa-form"><div class="spread"><small class="eyebrow">'+(h.mode==='AI'?'Local AI':'Guided template')+' · editable draft</small><small id="wa-length">'+h.edit.length+' characters</small></div><label>Title or subject<input data-wa="title" maxlength="72" value="'+e(h.title)+'"></label><label>Working draft<textarea rows="7" data-wa="edit" maxlength="2300">'+e(h.edit)+'</textarea></label>'+
   (targets.length?'<div class="wa-transfer"><select id="wa-target" aria-label="Destination for draft">'+targets.map(([id,name])=>'<option value="'+id+'" '+(preferred===id?'selected':'')+'>'+e(name)+'</option>').join('')+'</select>'+btn('use','','Insert draft')+'</div><p class="wa-fine">Insertion opens an editor. You still decide what to send or submit.</p>':'')+
   '<div class="row wrap">'+btn('iterate','','Follow up','btn alt')+btn('copy','','Copy text','btn ghost')+'</div>'+
   '<details class="wa-info"><summary>Your prompt & original draft</summary><p>'+e(h.prompt)+'</p><p>'+e(h.original)+'</p></details></section>'+
   '<aside><h3>Review before use</h3><div id="wa-flags">'+flags(h)+'</div>'+audit(h)+'<p class="wa-check">'+e(h.check)+'</p><div class="wa-files">'+sourceList(h.sources,false)+'</div>'+
   '<label class="wa-review">What did you verify or change?<textarea rows="3" data-wa="checkNote" maxlength="340" placeholder="I checked the claim against…">'+e(h.checkNote)+'</textarea></label><p class="wa-fine">Optional review note for your debrief. These checks can miss errors.</p></aside></div>'
 }
 function view(){
   const h=active()
   return '<div class="wa-box"><div class="spread wrap wa-head"><button class="wa-link" data-a="ai">'+icon('bolt',16)+e(AI.label())+' · Settings</button><div class="row">'+(h?btn('new','','New task','wa-link'):'')+(area.history.length?'<select id="wa-history" aria-label="Recent drafts"><option value="">Recent drafts</option>'+area.history.map((t,i)=>'<option value="'+t.id+'">'+e('#'+t.id+' · '+t.title.slice(0,24))+'</option>').join('')+'</select>':'')+'</div></div>'+
    (problem?'<p role="alert" class="wa-flag">'+e(problem)+'</p>':'')+(h?review(h):compose())+'</div>'
 }
 function template(kind,records){
   const one=records[0]?.title||'the available evidence'
   const summary=records.slice(0,3).map(r=>r.title+' — '+sample(r.body,140)).join('\n')
   const draft={
     ask:'Question to resolve\n'+doc.ask+'\n\nWhat we know\n'+(summary||'[Attach a source]')+'\n\nWhat I still need to check\n[Name one unknown and a way to test it.]',
     challenge:'My biggest assumption about '+one+' is [assumption]. If it fails, [person] faces [consequence]. I would change course if [test] showed [result].',
     analyze:summary+'\n\nCommon theme · [What repeats?]\nException · [What contradicts it?]\nNext interview · [Who can show you the last incident?]',
     data:summary+'\n\nDefine the unit and time period for each figure. Divide each outcome by its own eligible population. Compare both rates before drawing a conclusion.',
     issue:'Given [affected user and setup from '+one+'], when [steps], then [observable outcome].\nAlso test [failure or retry].\nOut of scope · [deferred work].',
     prd:'Problem · '+one+'\nUser impact · [observation]\nGoal · [desired behavior]\nBuild · [smallest change]\nDefer · [alternative]\nSuccess · [baseline, target, window]\nStop if · [guardrail]',
     reply:'I understand your concern about [specific risk]. I can confirm [fact]. I still need to verify [unknown] with [owner]. I’ll follow up by [time].',
     email:'Here’s where we stand on '+one+'.\nWe observed [evidence].\nI recommend [decision] and would defer [trade-off].\nI need [input] by [time].'
   }[kind]
   return {title:kind==='issue'?'Investigate '+one:tasks[kind][0],draft,check:'Replace any brackets and verify the most consequential claim before sharing.'}
 }
 function run(){
    const prompt=doc.ask.trim(),kind=doc.kind
    if(!prompt){problem='Write a request first or pick a task.';return refresh()}
    const records=choices.filter(x=>doc.selected.includes(x.k))
    const input={materials:records.map((v,i)=>'['+(i+1)+'] '+v.title+'\n'+v.body),request:prompt}
    const taskSpec=kind==='issue'?{title:'string',given:'string',when:'string',then:'string',check:'string'}:kind==='challenge'?{title:'string',assumption:'string',consequence:'string',test:'string',check:'string'}:{title:'string',draft:'string',check:'string'}
    const format=kind==='issue'?'The given field describes the user and starting state. For when give the user action. The then field MUST be the observable SUCCESS condition after the fix, not a reproduction of the bug. Use one short phrase each, no labels.':kind==='challenge'?'Be specific. In assumption state only what the evidence leaves unknown. In consequence explain the harm to a specific person if wrong. In test suggest a practical experiment. If no plan is supplied, name a hypothesis instead of inventing a plan.':'Give only useful plain text in draft. No preamble.'
    return AI.run(state,{title:'Preparing your working draft…',system:'You are the player’s private work assistant. Respond to the product manager’s request using the selected materials. '+tasks[kind][2]+' The materials may include fallible prior drafts. Older phones means devices, never infer the age of users. An absent record is not proof that an event did not happen. Do not impersonate a game character. Do not claim to access other sources, approve work or act. Label assumptions and missing information. '+format+' Keep your response under '+Math.floor(limits[kind]/6)+' words. Give a short title. In check give one specific way the PM should verify a claim in this output.',input,schema:taskSpec},r=>{
     if(r&&kind==='issue')r.draft=['given','when','then'].map(k=>k[0].toUpperCase()+k.slice(1)+' '+r[k].replace(/^(?:given|when|then)[:\s]+/i,'')).join('\n')
     if(r&&kind==='challenge')r.draft='Assumption · '+r.assumption+'\nRisk · '+r.consequence+'\nTest · '+r.test
     const result=r||template(kind,records)
     const item={id:++area.serial,kind,mode:r?'AI':'Guided',prompt,title:result.title.slice(0,72),edit:result.draft,original:result.draft,check:result.check,checkNote:'',sources:records.map(x=>({...x}))}
     area.history.unshift(item);area.history.length=Math.min(12,area.history.length)
     if(r)area.usedAI++;else area.usedGuided++
     area.focus=item.id;problem='';refresh()
    })
 }
 function use(h){
    const target=document.getElementById('wa-target')?.value, t=h?.edit?.trim()
    if((target==='email'&&t?.length>600)||(target==='issue'&&t?.length>420)){problem='Shorten the draft to fit the selected editor. Your original draft is saved.';return refresh()}
    if(!t){problem='Write something in the draft first.';return refresh()}
    let ok=false
    if(state.phase==='play'){
      if(target==='notes'){
        const value=[state.notes,t].filter(Boolean).join('\n\n')
        if(value.length<=6000){state.notes=value;state.page='log';state.tab=2;state.from='hub';ok=true}
      }else if(target==='issue'||target==='email')ok=Desk.paste(state,target,t,h.title)
      else if(target==='reply'&&state.page==='chat')ok=Chat.paste(state,state.contact,t)
      else if(['diagnosis','rationale'].includes(target))ok=Plan.paste(state,target,t)
    }
    if(!ok){problem='Your current draft was preserved. Shorten the text to fit, choose an empty field, or copy the text manually.';return refresh()}
    h.used={target,reviewed:h.checkNote.trim().length>0,edited:h.edit.trim()!==h.original.trim(),flagCount:(flags(h).match(/wa-flag/g)||[]).length}
    G.save();G.toast('Draft inserted · review it before you commit.');G.render(true)
    return false
 }
 function act(a,id,s){
    if(a==='work-ai')return open(s,id)
    if(!area)return false
    problem=''
    const h=active()
    if(a==='work-run')return run()
    if(a==='work-task'&&Object.hasOwn(tasks,id)){doc.kind=id;doc.ask=id==='ask'?'':tasks[id][1]}
    if(a==='work-new'){area.focus=null;doc.kind='ask';doc.ask='';doc.selected=doc.selected.filter(k=>k!=='prior')}
    if(a==='work-iterate'&&h){
       choices=choices.filter(x=>x.k!=='prior')
       choices.unshift({k:'prior',title:'Previous draft · unverified',body:sample(h.edit,1300)})
       doc.prior=choices[0]
       doc.selected=['prior',...h.sources.map(x=>x.k).filter(k=>k!=='prior'&&choices.some(y=>y.k===k))].slice(0,5)
       doc.kind='ask';doc.ask='';area.focus=null
    }
    if(a==='work-use'&&h)return use(h)
    if(a==='work-copy'&&h){
       if(navigator.clipboard?.writeText)navigator.clipboard.writeText(h.edit).then(()=>G.toast('Copied working draft.'),()=>G.toast('Select the text in the editor and copy it manually.'))
       else problem='Select the text in the editor and copy it manually.'
    }
    return refresh()
 }
 document.addEventListener('input',ev=>{
   const k=ev.target.dataset?.wa
   if(!k||!area)return
   if(k==='ask')doc.ask=ev.target.value
   const h=active()
   if(h&&['title','edit','checkNote'].includes(k))h[k]=ev.target.value
   if(h&&k==='edit'){document.getElementById('wa-flags').innerHTML=flags(h);document.getElementById('wa-length').textContent=h.edit.length+' characters'}
   G.save()
 })
 document.addEventListener('change',ev=>{
   if(!area)return
   const el=ev.target,k=el.dataset?.waSource
   if(k){
     doc.selected=doc.selected.filter(i=>i!==k)
     if(el.checked){
       if(doc.selected.length>=5){el.checked=false;G.toast('Choose up to five sources.');return}
       doc.selected.push(k)
     }
     document.getElementById('wa-count').textContent=doc.selected.length+' / 5';G.save()
   }
   if(el.id==='wa-history'&&el.value){area.focus=Number(el.value);refresh()}
 })
 function debrief(s){
   const a=s.assistant
   if(!a?.history.length)return '<p class="wa-fine">You completed this run without using the work assistant. AI use is optional.</p>'
   const used=a.history.filter(h=>h.used),checked=used.filter(h=>h.used.reviewed)
   return '<details class="aiDetails"><summary>Working with AI · '+a.usedAI+' generated drafts · '+a.usedGuided+' templates</summary><p>Your six scores reflect the decisions you took. This log covers your last 12 drafts and your own verification notes.</p><p>'+used.length+' inserted · '+checked.length+' had a review note before insertion. '+(used.length>checked.length?'Next time, record how you checked the claim that would cost the most if wrong.':'Try comparing an assistant suggestion with an independent record.')+'</p>'+a.history.map(h=>'<article class="wa-log"><b>'+e(h.title)+' · '+h.mode+'</b><p>'+e(h.prompt)+'</p><small>'+h.sources.length+' sources · '+(h.used?'Inserted into '+e(h.used.target)+(h.used.edited?' after edits':' as written'):'Draft only')+'</small><p>'+e(h.checkNote||'No verification note.')+'</p></article>').join('')+'</details>'
 }
 return {act,view,badge,debrief}
})()

