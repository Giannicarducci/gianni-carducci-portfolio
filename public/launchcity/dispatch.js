// A second real customer problem intersects the sprint. The same complaint
// has two defensible explanations. The player's data, not turn order, separates them.
const Dispatch=(()=>{
'use strict'
const E=x=>G.esc(String(x??''))
const task=(label,owner,action,proof,next,why)=>({label,owner,action,proof,next,why})
const cases=[
 {title:'One ticket, two debits',reporter:'camila',source:'ledger',
  call:'“I bought one seat. Why are there two $44 lines on my card?” It’s a separate order from last weekend. The buyer is still waiting.',
  file:'Processor settlement file',record:'Order {n} · One seat issued. Card activity shows two entries for the same amount, three minutes apart.',
  voices:['I want to make the buyer whole before their next bill.','I don’t want a refund issued against money we never collected.'],
  ask:'Which lines actually moved money? Compare the settlement IDs before promising a refund.',
  stakes:'The buyer waits for the next settlement review.',
  paths:[
   task('Temporary hold','camila','Track the hold and give the buyer a release check-in.','Line 1 · Captured $44. Line 2 · Authorization only, $0 captured. Both reference order {n}.','Camila confirms one charge, tracks the hold and schedules a callback.','A pending authorization can reduce available credit without creating a second payment. Refunding the settled line would reverse the valid sale.'),
   task('Duplicate capture','marcus','Send Finance both capture IDs to reverse the extra payment.','Line 1 · Captured $44. Line 2 · Captured $44. Two different settlement IDs, one order {n}.','Marcus routes the extra capture to Finance and confirms the reference with Camila.','The second capture is a separate financial event. Waiting for a hold to expire would leave a real charge unresolved.')
  ],impact:'backlog'},
 {title:'The red scanner',reporter:'val',source:'venue',
  call:'“I paid. It’s right there on my phone.” The gate is flashing red and the host is about to make an exception.',
  file:'Transfer log and reader sync',record:'Pass {n} · Paid order. No prior admission. The scanner returns “unknown code”.',
  voices:['We’re losing a minute every time a guest has to start over.','We can help this person privately without opening the gate to a second ticket.'],
  ask:'What makes a pass valid right now? Compare the active code to the last update at the gate.',
  stakes:'A host must handle the exception at the main gate.',
  paths:[
   task('Reader out of date','val','Refresh the reader and validate the same pass at a staffed gate.','Active pass {n} issued at 7:19. Gate reader last synced at 7:10. No transfer is recorded.','Val refreshes the scanner and verifies the active code at the staffed gate.','The active code agrees with the buyer. Reissuing it creates needless confusion when only the scanner is stale.'),
   task('Transfer replaced the code','jules','Verify the current holder privately and retrieve the active pass.','Pass {n} was cancelled at transfer. A replacement was accepted at 7:15. Reader synced at 7:20.','Jules takes the guest aside and checks who holds the replacement before admission.','A valid original purchase does not make the old code valid after transfer. Refreshing the reader cannot restore it.')
  ],impact:'wait'},
 {title:'The vanishing seat',reporter:'vanessa',source:'tech',
  call:'“There were still seats on the event page. They disappeared the minute I tried to reserve one.” Sales wants Engineering to reopen the section.',
  file:'Hold service and inventory log',record:'Section B · 18 seats. Zero available at the final step. No new paid orders during the last five minutes.',
  voices:['I have a client watching empty inventory. We should act fast.','I’m happy to touch the release once we know which system owns the seats.'],
  ask:'What evidence distinguishes a legitimate reservation from inventory that should have returned to sale?',
  stakes:'The affected seats stay unavailable during the next sales window.',
  paths:[
   task('Expired reservations','javi','Replay the failed expiry job on the expired holds only.','Batch {n} · 18 holds expired at 9:00. Expiry worker returned an error. No active group block.','Javi verifies 18 expirations, reruns the job, then checks for overselling.','Only expired holds can safely return to sale. Waiting for the partner to release a block cannot restart a failed job.'),
   task('Valid group allocation','cesarino','Confirm the group cutoff and synchronize the public allocation.','Batch {n} · 18 seats in a signed group block until 11:30. Zero expired holds. Expiry worker healthy.','Cesarino aligns Sales and the venue on the cutoff and corrects the advertised availability.','The seats are under contract. Releasing them as expired would put the same seats in two groups.')
  ],impact:'backlog'},
 {title:'A second sales spike',reporter:'alex',source:'ledger',
  call:'Growth is claiming 40 new add-on sales after one campaign. Finance wants to put the lift into a separate partner report.',
  file:'Add-on order reconciliation',record:'Campaign {n} · 40 success events after launch. The original export also showed 40. Add-ons are excluded from mobile admission totals.',
  voices:['If we wait until next month we’ll lose the spot in the partner deck.','I can reconcile a charge. I can’t tell you an ad caused it from a chart.'],
  ask:'Match unique orders across both files. Then decide how strong a claim the data actually supports.',
  stakes:'The partner report stays on hold for reconciliation.',
  paths:[
   task('Export replay','daniel','Deduplicate the replay and repair the export before reporting lift.','Second file · 40 events, all with settlement IDs already in the first file. Zero new captures.','Daniel removes replayed rows, verifies the new event count and logs the export defect.','Two exports can count the same sale twice. Revenue has to be reconciled by unique settled order.'),
   task('Additional paid orders','marcus','Report new settlements and keep campaign attribution open.','Second file · 40 distinct new settlement IDs. None in the first file. All captured. Campaign holdout unavailable.','Marcus confirms the extra sales without claiming that the campaign caused them.','Unique paid orders establish sales. A missing comparison group leaves the cause uncertain.')
  ],impact:'backlog'},
 {title:'The missing invitation',reporter:'camila',source:'customer',
  call:'A buyer can see their pass. Their guest says the invitation never arrived. Both are waiting for us to resend it.',
  file:'Consent and delivery history',record:'Guest invitation {n} · Buyer’s pass active. Invite created at 8:50. No guest acceptance recorded.',
  voices:['We can spare two people a trip to the box office if we act now.','I want to know whether the guest actually wants that message before we press Send.'],
  ask:'Does the delivery history show a technical failure or a preference we must respect?',
  stakes:'The guest needs a private assisted check-in.',
  paths:[
   task('Delivery interruption','javi','Retry the original queued invitation once, preserving its identifier.','Recipient opted in yesterday. The invitation queue stopped at 8:48. The send attempt never left Afterglow.','Javi restarts the queued send using the original invitation ID and verifies one delivery.','The guest consented. A retry of the original work avoids creating two competing invitations.'),
   task('Guest opted out','jules','Respect the opt-out and offer a private, guest-initiated pickup.','Delivery service healthy. Guest declined email invitations before 8:50. The suppression rule blocked the send.','Jules arranges a private alternative that the guest can initiate.','A deliberate delivery restriction is working properly. Forcing a resend would override the guest’s choice.')
  ],impact:'wait'},
 {title:'The spinning upgrade',reporter:'joel',source:'test',
  call:'“I tapped Upgrade and nothing changed.” The board wants a fix before the next venue sees it. This happened after admission, outside the checkout funnel.',
  file:'Upgrade trace and version test',record:'Upgrade {n} · Current Android build. Busy indicator never cleared. Same account and connection on both attempts.',
  voices:['I can present a quick fix today. Just give me one I can defend.','If we guess wrong we could offer an upgrade twice or disable it for everyone.'],
  ask:'Did the change actually reach the server? Separate the state of the screen from the state of the entitlement.',
  stakes:'Support keeps the upgrade behind a manual check.',
  paths:[
   task('Request never sent','daniel','Contain the new request path and verify the previous build.','Trace · No request left the client. Entitlement unchanged. The previous client completed the same controlled test.','Daniel contains the affected upgrade path and runs a release comparison before resuming.','A screen refresh cannot recover a request that never reached the server.'),
   task('Screen is stale','javi','Refresh the saved entitlement without submitting the upgrade again.','Trace · Server acknowledged once. Entitlement upgraded. Client still displays its cached standard pass.','Javi refreshes the display and verifies that only one upgrade exists.','The server has already committed the upgrade. Submitting again risks a duplicate.')
  ],impact:'rollback'}
]
const sourceName={test:'Phone test',customer:'Buyer account',tech:'Engineering trace',ledger:'Bank check',venue:'Venue account'}
const other=['marcus','jules','daniel','marcus','jules','daniel']
const first=k=>Company.cast[k][0].split(' ')[0]
const covered=(s,k)=>s.roster?.[k]==='quiet'
const ownerName=(s,k)=>first(k)+(covered(s,k)?'’s on-call desk':'')
const incident=s=>s.company?.dispatch
const active=s=>!!incident(s)&&s.phase==='play'&&!s.quick&&!s.retry
const entry=s=>cases[incident(s).family]
const fill=(s,text)=>text.replaceAll('{n}',incident(s).ref)
const due=s=>s.company?.week>1
const sourceSeen=(s,c)=>!!(s.ev?.[c.source]||c.source==='customer'&&s.ev?.tickets)
const linked=s=>sourceSeen(s,entry(s))
function init(s){
 if(!s.company||s.company.dispatch||s.phase!=='play'||s.quick||s.retry)return
 const o=s.career.office
 const used=o.dispatchHistory||[],last=used.at(-1)
 const count=o.dispatchCount??used.length
 const offset=count%cases.length
 const batch=offset?used.slice(-offset):[]
 const candidates=cases.map((_,i)=>i).filter(i=>i!==last?.family&&!batch.some(d=>d.family===i))
 // Shuffle without replacement across complaint types. Revisit the other
 // explanation before repeating an exact diagnosis. A restart keeps the file.
 const seed=s.company.seed
 const family=candidates[(Math.floor(seed/31)+s.company.week*7)%candidates.length]??((last?.family??0)+1)%cases.length
 const recent=used.findLast(d=>d.family===family)
 const cycle=Math.floor(count/(2*cases.length))
 const alternate=count%(2*cases.length)>=cases.length
 const cause=alternate&&recent?1-recent.cause:(Math.floor(seed/127)+cycle+family*cycle)%2
 s.company.dispatch={family,cause,ref:'M-'+(1200+(seed%8600)),reverse:Math.floor(seed/17)%2,read:false,pick:null,final:false}
}
function settle(s){
 const d=incident(s)
 if(!d||s.retry||s.quick||d.recorded)return
 d.recorded=true
 const o=s.career.office
 o.dispatchCount=(o.dispatchCount??o.dispatchHistory?.length??0)+1
 o.dispatchHistory=[...(o.dispatchHistory||[]),{family:d.family,cause:d.cause,solved:won(s)}].slice(-12)
}
function won(s){
 const d=incident(s)
 return !!d?.final&&d.read&&d.pick===d.cause
}
const need=s=>!!incident(s)&&due(s)&&!won(s)
function effects(s){
 const d=incident(s)
 if(!d?.final)return {}
 const key=entry(s).impact
 return {[key]:(won(s)?-1:1)*(key==='rollback'?2:1)}
}
function impactText(s){
 const k=entry(s).impact
 return k==='backlog'?'one routine case':k==='wait'?'one minute in line':'two minutes of rollback prep'
}
// Answers come from this employee's copy of the incident. A private
// request for an update cannot uncover an unopened record or sign it.
function recall(s,k,text){
 const d=incident(s)
 if(!active(s)||!d)return ''
 const c=entry(s),q=String(text||'').trim().toLowerCase()
 if(!q.includes(d.ref.toLowerCase())&&!q.includes(c.title.toLowerCase())&&!/\b(?:mirage|practice|side|secondary) (?:case|file|escalation|handoff)|\b(?:escalation|handoff) (?:update|status)\b/.test(q))return ''
 const reporter=k===c.reporter,item=d.final?c.paths[d.pick]:null
 const mine=item?.owner===k&&!covered(s,k)
 if(!reporter&&!mine){
   if(!d.final&&other[d.family]===k)return c.voices[1]+' '+c.ask
   return 'I don’t have that file. Ask '+first(c.reporter)+' for the update in Office.'
 }
 if(!item)return 'My report is '+d.ref+'. '+fill(s,c.record)+' '+(d.read?'You have the second record. '+c.ask:'Check the '+c.file.toLowerCase()+' before assigning it.')
 const owner=ownerName(s,item.owner)
 const decision=mine?'I took '+d.ref+' at '+G.time(d.at)+'. ':owner+' has '+d.ref+'. '
 return decision+item.action+' '+(won(s)?'The record supports that step. We’ll check the result on Friday.':'The second record conflicts with that request. I flagged it for correction. '+c.ask)
}
function context(s,k){
 const d=incident(s)
 if(!d)return ''
 const c=entry(s)
 if(!d.final)return k===c.reporter?'I raised a separate escalation about '+c.title+'. No decision yet.':''
 const p=c.paths[d.pick]
 return (k===p.owner&&!covered(s,k))||k===c.reporter?'For Mirage file '+d.ref+' the PM asked '+ownerName(s,p.owner)+' to '+p.action.charAt(0).toLowerCase()+p.action.slice(1)+' Keep the result separate from mobile checkout.':''
}
const button=(op,id,body,cl='btn alt',attr='')=>'<button type="button" class="'+cl+'" data-a="dispatch-'+op+'" data-id="'+E(id)+'" '+attr+'>'+body+'</button>'
function tile(s,id=''){
 if(!active(s))return ''
 const d=incident(s),c=entry(s)
 return button('open',id,G.face(d.final?c.paths[d.pick].owner:c.reporter,36)+'<span><small>'+E(d.final?'Handed off · '+ownerName(s,c.paths[d.pick].owner):due(s)?'Promotion evidence · before noon':'Practice case · before noon')+'</small><strong>'+E(c.title)+'</strong></span>'+G.icon('chevron',16),'dc-tile')
}
function card(s){
 const d=incident(s),c=entry(s)
 const item=d.pick===null?null:c.paths[d.pick],price=linked(s)?0:5
 const status=d.final?'Handed off at '+G.time(d.at):due(s)?'Required for promotion credit':'First week · optional'
 const back=button('return','',d.fromNoon?'Return to the brief':'Back to work','btn ghost')
 const proof=d.read?'<div class="dc-record dc-read"><small>'+E(c.file)+'</small><p>'+E(fill(s,c.paths[d.cause].proof))+'</p></div>':button('check',d.ref,G.icon('note',17)+' '+E(c.file)+' · '+price+' min','btn alt',s.min+price>720?'disabled':'')+
 '<p class="dc-info">'+(price?(s.min+price>720?'Time is up. ':'')+E(sourceName[c.source])+' in your field notes would make this check free.':'Your '+E(sourceName[c.source].toLowerCase())+' already covers the lookup.')+'</p>'
 const advice='<details class="dc-advice"><summary>Ask the team for advice · free</summary>'+
 [c.reporter,other[d.family]].map((k,i)=>'<div>'+G.face(k,32)+'<p><b>'+E(first(k))+'</b> · '+E(c.voices[i])+'</p></div>').join('')+
 '<div>'+G.face('mentor',32)+'<p><b>Rae</b> · '+E(c.ask)+'</p></div></details>'
 const options=(d.reverse?[1,0]:[0,1]).map((i,j)=>{
    const p=c.paths[i]
    return button('pick',d.ref+'|'+j,G.face(p.owner,35)+'<span><b>'+E(ownerName(s,p.owner))+'</b><small>'+E(p.action)+'</small></span>','dc-choice','aria-pressed="'+(d.pick===i)+'"')
 }).join('')
 return '<section class="dc-root"><div class="dc-head">'+G.face(c.reporter,46)+'<div><small>'+E(status)+'</small><h3>'+E(c.title)+'</h3></div></div>'+
 '<p><b>'+E(first(c.reporter))+'</b> · '+E(c.call)+'</p><div class="dc-record"><small>Mirage · '+E(d.ref)+'</small><p>'+E(fill(s,c.record))+'</p></div>'+
 (d.final?'<div class="dc-record dc-read"><small>Owner · '+E(ownerName(s,item.owner))+'</small><p>'+E(item.action)+'</p></div><p>Friday’s review will show what happened.</p>'+back:
 proof+advice+'<p class="dc-info">'+(d.read?'Choose a handoff backed by both records.':'Review the second record before you sign.')+' The right response saves '+impactText(s)+'. A mismatch costs the same. If you leave this for on-call, the team keeps its existing workload. '+E(c.stakes)+'</p>'+
 options+'<div class="row wrap">'+button('sign',d.ref,item?'Assign to '+E(ownerName(s,item.owner)):'Choose an owner','btn',!d.read||!item?'disabled':'')+back+'</div>')+'</section>'
}
function lines(s){
 const d=incident(s)
 if(!d||s.phase!=='done'||s.quick||s.retry)return []
 const c=entry(s),p=c.paths[d.cause],selected=d.final?c.paths[d.pick]:null
 return ['','MIRAGE ESCALATION · '+d.ref+' · '+c.title,fill(s,c.record),
   (d.read?'Checked · ':'Available in review · ')+fill(s,p.proof),
   selected?'Assigned to '+ownerName(s,selected.owner)+' · '+selected.action:'Left for the on-call team',
   (won(s)?'Resolved':selected?'Returned for correction':'Held for on-call')+' · '+p.label+'. '+p.why,
   'Follow-up · '+p.action]
}
function review(s){
 const d=incident(s)
 if(!d||s.phase!=='done')return ''
 const c=entry(s),p=c.paths[d.cause],selected=d.final?c.paths[d.pick]:null
 const result=!d.final?'Held for on-call':won(s)?'Resolved':'Returned for correction'
 return '<details class="dc-review"><summary>Mirage · '+E(c.title)+' · '+result+'</summary><p>'+E(fill(s,c.record))+'</p><p>'+E(fill(s,p.proof))+'</p>'+
 '<p><b>'+E(p.label)+'</b> · '+E(p.why)+'</p><p>'+E(selected?'You asked '+ownerName(s,selected.owner)+' to '+selected.action[0].toLowerCase()+selected.action.slice(1):c.stakes)+'</p>'+
 '<p>'+E(won(s)?(covered(s,p.owner)?'The on-call desk completed the assignment.':p.next)+' The handoff saved '+impactText(s)+' before team limits.':(d.final?'Rework added '+impactText(s)+' before team limits. ':'')+'Next time · '+p.action)+'</p></details>'
}
function act(s,op,id,fromNoon=false){
 if(!active(s))return false
 const d=incident(s)
 if(op==='return'){
   if(d.fromNoon)G.modal('before-noon',d.fromNoon)
   return false
 }
 if(op==='open')d.fromNoon=fromNoon||''
 else if(d.final)return false
 else if(op==='check'){
   if(d.read||id!==d.ref)return false
   const price=linked(s)?0:5
   if(price&&!G.spend(price,'Mirage · '+entry(s).file,'Checked the record for '+d.ref+'.'))return false
   d.read=true
 }else if(op==='pick'){
   if(![d.ref+'|0',d.ref+'|1'].includes(id))return false
   d.pick=Number(id.slice(-1))^d.reverse
 }else if(op==='sign'){
   if(!d.read||d.pick===null||id!==d.ref)return false
   const c=entry(s),p=c.paths[d.pick]
   d.at=s.min;d.final=true
   s.company.followup={owner:p.owner,source:c.source,cover:covered(s,p.owner)}
   G.record('Mirage · '+d.ref,'Assigned to '+ownerName(s,p.owner)+'. '+p.action)
 }else return false
 G.save()
 G.modal('dispatch')
 return
}
return {init,settle,effects,lines,recall,context,tile,card,act,review,need,won,active}
})()
