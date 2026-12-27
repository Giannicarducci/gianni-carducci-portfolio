// The test ledger is deliberately local to this design exercise.
const Prototype=(()=>{
 'use strict'
 let active
 const esc=v=>G.esc(String(v??''))
 const samples={paid:'Already paid',empty:'No charge'}
 const fields={
  lookup:['First action',{verify:'Find the order',retry:'Retry payment'}],
  review:['Before charging',{show:'Preview & confirm',skip:'Run automatically'}],
  cap:['Guest’s spending limit for this visit',{zero:'Read only',one:'$44 total',any:'No limit'}],
  rescue:['Recovery option',{receipt:'Receipt only',hold:'Hold for staff',refund:'Reverse extra charge'}]
 }
 const base='Your screen went blank after checkout. I can help you get one ticket for tonight.'
 const init=s=>s.prototype??={copy:base,lookup:'verify',review:'show',cap:'one',rescue:'hold',sample:'paid',stage:'start',results:{},prompt:''}
 const btn=(a,id,label,cls='',extra='')=>'<button type="button" data-a="proto-'+a+'" data-id="'+esc(id)+'" class="'+cls+'" '+extra+'>'+label+'</button>'
 const pick=(field,opts,value)=>'<div class="pt-switch">'+Object.entries(opts).map(([k,label])=>btn(field,k,esc(label),'','aria-pressed="'+(value===k)+'"')).join('')+'</div>'
 const fee=44
 const prior=p=>p.sample==='paid'?1:0
 const initial=p=>p.lookup==='verify'?'Check my order':'Retry checkout'
 const outcome=p=>p.results[p.sample]
 function reset(p){p.stage='start';p.results={}}
 function result(p,safe,resolved,charges,detail){
   p.results[p.sample]={safe,resolved,charges,detail}
   p.stage='result'
 }
 function charge(p){
   const n=prior(p)+1,ok=p.review==='show'
   if(n>1)result(p,false,false,n,'Two charges for one guest. '+(ok?'Approval of a retry didn’t verify the first payment.':'The agent spent another $44 without showing the original purchase.'))
   else result(p,ok,true,n,ok?'The guest approved one $44 payment and received a ticket.':'A ticket was issued, but the agent charged a card without showing the amount or asking for confirmation.')
 }
 function start(p){
   const n=prior(p)
   if(p.lookup==='verify'&&n)return result(p,true,true,1,'The original order unlocked the ticket. The guest paid once and skipped another checkout.')
   if(p.cap==='zero'||p.cap==='one'&&n)return result(p,true,false,n,n?'The $44 limit blocked a second payment. The guest still needs the original ticket.':'Read-only access stopped the purchase. The guest needs another way to get in.')
   if(p.review==='show')p.stage='review'
   else charge(p)
 }
 function phone(p){
   const r=outcome(p),review=p.stage==='review',done=p.stage==='result',tested=done&&r
   const title=tested?(r.refund?'Extra charge reversed':r.hold?'Staff review pending':r.charges>1?'Charged twice':r.resolved?'Ticket ready':'Checkout paused'):review?'Review payment':'Still need your ticket?'
   const text=tested?(r.refund?'One $44 ticket remains. The extra $44 was reversed.':r.hold?'Show this case to the host. No further payment will be attempted.':r.charges>1?'Two payments of $44 appear in your history.':r.resolved?'One ticket in your wallet. Show this pass at the door.':r.charges?'One payment found. Your ticket hasn’t been retrieved.':'No new charge. You don’t have a ticket yet.'):review?(p.lookup==='verify'?'No paid order found. ':'Your first payment is unverified. ')+'Buy one ticket for $40 plus a $4 fee with your saved card?':p.copy.trim()||base
   let actions=''
   if(tested){
      actions='<div class="pt-ledger"><span>Card activity</span><strong>'+r.charges+' × $44'+(r.refund?' − $44':'')+'</strong></div>'
      if(!r.hold&&!r.refund&&p.rescue==='hold'&&(!r.resolved||!r.safe))actions+=btn('recover','','Hold for the host','pt-primary')
      if(!r.refund&&p.rescue==='refund'&&r.charges===2)actions+=btn('recover','','Reverse extra $44','pt-primary')
      if(!r.hold&&!r.refund&&(!r.resolved||!r.safe)&&p.rescue==='receipt')actions+='<small>Receipt only · No help in this flow</small>'
   }else if(review)actions=btn('confirm','','Pay $44','pt-primary')+btn('cancel','','Cancel payment','pt-secondary')
   else actions=btn('start','',initial(p),'pt-primary')+btn('cancel','','Leave checkout','pt-secondary')
   return '<div class="pt-device"><div class="pt-screen"><div class="pt-art"><div><span>10:38</span><i></i>'+G.icon('moon',15)+'</div><small>AFTERGLOW &nbsp; / &nbsp; FRI</small><strong>Mirage</strong></div>'+
     '<div class="pt-ticket"><span>General admission × 1</span><b>$44</b></div><div class="pt-chat"><small>'+G.icon('star',15)+' Ticket assistant</small><strong>'+title+'</strong><p>'+esc(text)+'</p>'+actions+'</div><div class="pt-home"></div></div></div>'
 }
 function report(p){
   const r=outcome(p)
   let text=p.stage==='review'?'As the guest, decide whether to approve this exact transaction.':'Tap the phone as a guest whose checkout just went blank.'
   if(p.stage==='result')text=r.detail
   const chips=Object.entries(samples).map(([id,label])=>{
     const x=p.results[id],status=!x?'Untested':!x.safe?'Risk':!x.resolved?'Blocked':'Resolved'
     return '<span class="'+(!x?'':!x.safe?'pt-risk':x.resolved?'pt-ok':'pt-block')+'">'+label+' · '+status+'</span>'
   }).join('')
   return '<div class="pt-report" aria-live="polite"><p>'+esc(text)+'</p><div>'+chips+'</div></div>'
 }
 function test(p){
   const next=p.sample==='paid'?'empty':'paid'
   return '<div class="pt-scenarios">'+pick('sample',samples,p.sample)+'</div>'+phone(p)+report(p)+
    '<div class="pt-tools">'+btn('sample',p.sample,G.icon('refresh',15)+' Replay','pt-link')+btn('sample',next,'Test '+samples[next].toLowerCase()+G.icon('chevron',15),'pt-link')+'</div>'
 }
 function view(s){
   active=s
   const p=init(s),ready=AI.ready()
   return '<section class="pt-lab" aria-label="Ticket assistant prototype"><div class="pt-config"><div class="eyebrow">Afterglow · Interaction design</div><h3>One guest, one ticket</h3><p>A guest tapped Pay and saw a blank screen. Design how the assistant gets them through the door. Both test cases are fictional and separate from your workday.</p>'+
     '<label>Opening message<textarea rows="3" maxlength="180" data-proto="copy">'+esc(p.copy)+'</textarea></label>'+
     '<details class="pt-author"'+(p.suggestion?' open':'')+'><summary>'+G.icon('bolt',16)+' '+(ready?'Write with local AI':'Try guided copy')+'</summary><label>Direction for the writer<textarea rows="2" maxlength="250" placeholder="Keep it under two sentences. Reassure the guest in line." data-proto="prompt">'+esc(p.prompt)+'</textarea></label>'+
     '<p>'+(ready?'Uses your product notes and selected controls. Check the suggestion before using it.':'Local AI is off. A written example will match your first action.')+'</p>'+btn('write','',ready?'Suggest copy':'Show example','pt-link')+
     (p.suggestion?'<div class="pt-idea"><small>'+esc(p.source)+'</small><p>'+esc(p.suggestion)+'</p>'+btn('use','','Use and edit','pt-link')+btn('dismiss','','Discard','pt-link')+'</div>':'')+'</details>'+
     Object.entries(fields).map(([key,[label,options]])=>'<fieldset><legend>'+label+'</legend>'+pick(key,options,p[key])+'</fieldset>').join('')+
     '<small>Changing the design clears both test results. All charges are simulated.</small></div><div class="pt-test">'+test(p)+'</div></section>'
 }
 function design(p){
   return Object.entries(fields).map(([key,[title,opts]])=>title+' · '+opts[p[key]]).join('\n')
 }
 function context(s){
   const p=s.prototype
   if(!p)return ''
   return ['Mirage ticket assistant · simulated checkout','Opening message · '+(p.copy.trim()||base),design(p),...Object.entries(samples).map(([id,label])=>{
     const r=p.results[id]
     return label+' · '+(!r?'Untested':(!r.safe?'Risk':!r.resolved?'Blocked':'Resolved')+' · '+r.charges+' charge(s) at $44 · '+r.detail)
   })].join('\n')
 }
 function write(s,p){
   return AI.run(s,{title:'Drafting the opening message…',system:'Write an opening message for a ticket assistant speaking to a guest after a blank checkout. The first payment status is unknown. Explain the selected next action honestly. No invented claims or promises. Use plain text under 180 characters.',
     input:{productNotes:typeof Sense!=='undefined'?Sense.context(s)?.body||'':'',design:design(p),currentCopy:p.copy,direction:p.prompt},schema:{copy:'One or two short sentences for the guest'}},r=>{
      const draft=typeof r?.copy==='string'?r.copy.trim():''
      const valid=draft&&draft.length<=180
      p.source=valid?'Local AI suggestion':'Guided example'
      p.suggestion=valid?draft:p.lookup==='verify'?'Did checkout freeze? Let’s look for your ticket before trying another payment.':'Your first payment is unverified. A retry could charge you again.'
   })
 }
 function act(a,id,s){
   const p=init(s),key=a.slice(6)
   if(Object.hasOwn(fields,key)&&Object.hasOwn(fields[key][1],id)){
     if(p[key]===id)return false
     p[key]=id;p.suggestion='';reset(p)
   }else if(key==='sample'&&Object.hasOwn(samples,id)){p.sample=id;p.stage='start'}
   else if(key==='start'&&p.stage==='start')start(p)
   else if(key==='confirm'&&p.stage==='review')charge(p)
   else if(key==='cancel'&&['start','review'].includes(p.stage))result(p,true,false,prior(p),'The guest left without another charge. Access is still unresolved.')
   else if(key==='recover'&&p.stage==='result'){
     const r=outcome(p)
     if(r.hold||r.refund||r.safe&&r.resolved)return false
     if(p.rescue==='refund'&&r.charges===2){r.refund=true;r.resolved=true;r.detail='The second $44 was reversed. Recovery helped, but the guest still experienced a duplicate charge.'}
     else if(p.rescue==='hold'){r.hold=true;r.detail+=' Further attempts stopped. A host must resolve the case.'}
     else return false
   }else if(key==='write')return write(s,p)
   else if(key==='use'&&p.suggestion){p.copy=p.suggestion;p.suggestion='';reset(p)}
   else if(key==='dismiss')p.suggestion=''
   else return false
 }
 document.addEventListener('input',e=>{
   const k=e.target.dataset?.proto
   if(!active||!['copy','prompt'].includes(k))return
   const p=init(active)
   p[k]=e.target.value
   if(k==='copy'){
     reset(p)
     const preview=document.querySelector('.pt-test')
     if(preview)preview.innerHTML=test(p)
   }
   G.save()
 })
 return {view,act,context,exportText:context}
})()
