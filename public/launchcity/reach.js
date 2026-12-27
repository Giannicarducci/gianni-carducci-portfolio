// A fictional acquisition funnel. No external social service, personal content or web requests.
const Reach=(()=>{
'use strict'
const cap=(x,l,h)=>Math.max(l,Math.min(h,x)),n=x=>x.toLocaleString('en-US'),e=t=>G.esc(String(t))
const dollar=x=>(x<0?'−':'')+'$'+n(Math.abs(x))
const stories={
 8:['An audience is not for sale','The council wants proof that the new service can stand on its own. Joel says the Afterglow audience belongs in the pitch. Javi asks what you are actually allowed to take.','See a public demo of the new service. Ask your venue for a fresh invitation.','One last night with the crew that built Afterglow. What should come next?','The company still owns this channel, even if you leave.','charter signups'],
 7:['The rumor that emptied the rooms','An account called The Bay Wire says Afterglow may close. Christina has heard it from the crew. Joel wants to promise six more months of shows before the board votes.','Here is how to check your event status and contact your organizer. Next verified update at noon.','The lights are still on in Sol Bay. Watch the doors open tonight.','Support is listening to the people the status post missed.','confirmed venues'],
 6:['Whose audience is it?','A partner offers to introduce Backstage to local promoters. Vanessa wants a global launch trailer. Jules asks whose permission travels with the footage.','See an operator onboard a venue in their own language. Book a regional walkthrough.','An island stage, a waterfront crowd and a story everyone wants to share.','The local promoter wants a decision before the evening shows.','regional hosts'],
 5:['A sponsor at the door','Joel promised the waterfront sponsor a spot in Backstage. Marcus will fund a quarter of work only if you can defend what the attention is worth.','Compare how two venues use Backstage to keep the doors moving.','Sol Bay’s waterfront series just dropped. Meet the people bringing it to life.','Finance asks which conversions can support the renewal case.','funded activations'],
 4:['The faces behind the fix','Christina once dated Cesarino. She thinks he deserves credit for the rescue. He wants the work judged by the shift record. Joel already has a polished team reel.','Rehearse a safe handoff with the crew who wrote the playbook.','The shift Sol Bay almost lost. See the crew take back the night.','A crew member asks whether the people in the clip agreed to a repost.','team signups'],
 3:['One million views or one more visit?','Joel promised a breakout at the investor meeting. Alex wants returning hosts. The same budget cannot buy both.','Watch the next booking from the host’s side. Reserve a Backstage demo.','Who would you take back to Sol Bay? Share last night’s encore.','Sales wants the views in the investor update. Camila wants a real conversion count.','repeat visits'],
 2:['A clip from soundcheck','Mara wants to show Backstage at work. Joel wants the crowd shot. One fills a demo room, the other might fill the whole city.','Watch an organizer finish the job in Backstage. Try it in a private rehearsal.','Sol Bay before the doors open. Who keeps this night running?','A venue asks whether the feature works outside your test.','pilot seats']
}
const formats=['Demo reel','Crowd clip','Host interview']
const channel=['Venue newsletter','Short video feed','Creator partnership']
const signals=[
 ['Venue owners bookmarked walkthroughs last week. Buyers are comparing tools before the weekend.',0,0],
 ['A local DJ offered a soundcheck remix. Last week’s clips got shares but few venue bookings.',1,1],
 ['Host collectives want proof from someone they know. A trusted promoter will co-host a Q&A.',2,2],
 ['Operators are scrolling after the show. Captioned tutorials are getting forwarded in staff chats.',0,1],
 ['A creator is curating behind-the-scenes stories. Their last spike sent a lot of fans to the support queue.',1,2],
 ['Hosts asked for a candid interview in the trade digest. Their committee votes tomorrow.',2,0]
]
function roll(seed,key){
 let v=(seed^Math.imul(key,0x9e3779b1))>>>0
 v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b)
 return ((v^(v>>>16))>>>0)%1000
}
function boot(s){
 const x=s.campaign
 if(!stories[x.level]||x.done||x.reach)return
 const a=s.career.audience??={followers:1200,retained:0,momentum:0,debt:0,last:''}
 x.reach={echo:s.career.pressMemory?{...s.career.pressMemory}:null,prior:{...a},signal:roll(x.seed,7)%signals.length,creative:-1,channel:-1,objective:-1,post:null,reply:'',final:null}
}
const story=x=>stories[x.level]
const aim=['Collect qualified requests','Invite everyone to try','Invite a small test group']
const word=(x,d)=>[story(x)[2],story(x)[3],'“I run the doors. Here’s what I need before I’d trust this at a live show.” A host’s account.'][d.creative]
function send(s,auto=false){
 const x=s.campaign,d=x.reach
 if(!d||x.done||d.post)return false
 if(auto)Object.assign(d,{creative:2,channel:0,objective:2})
 if([d.creative,d.channel,d.objective].some(k=>k<0))return false
 const cost=[0,100,420][d.channel]
 const sig=signals[d.signal],match=+(d.creative===sig[1])+ +(d.channel===sig[2])
 const a=d.prior,week=x.week
 const boost=roll(x.seed,11)
 const hot=boost<cap(22+match*98+[0,125,170][d.channel]+(d.creative===1?120:0)+a.momentum*19,5,705)
 const fraction=[.26,.86,1.75][d.channel]*(.56+match*.32+roll(x.seed,19)/1600)
 const organic=Math.max(70,Math.round((a.followers+100)*fraction))
 const impressions=hot?Math.round(Math.max(organic*5,5000,a.followers*4)*(1+boost/250)):Math.min(organic,Math.max(4100,a.followers*4-1))
 const clicks=Math.max(1,Math.round(impressions*[.071,.038,.046][d.channel]*[1,.78,1.16][d.creative]))
 const qualified=Math.round(clicks*[.47,.087,.17][d.channel]*[1,.44,1.08][d.creative]*(1+.14*match))
 const leads=Math.round(qualified*[.75,.93,.50][d.objective])
 const slots=Math.max(7,17+Math.floor((s.world.morale-45)/6)+Number(!!s.people?.capacity)*6-a.debt+Math.floor(roll(x.seed,9)/180))
 const goal=Math.min(27,10+x.level+Math.floor(a.retained/40))
 const requests=d.objective===1?leads+Math.round((clicks-qualified)*.14):d.objective===0?Math.ceil(leads*.53):Math.min(leads,10)
 const follows=Math.round(clicks*[.15,.32,.22][d.creative])
 const trend=hot?[4,10,22,73,100,64,37]:boost>710?[100,74,55,30,17,9,5]:[23,47,80,72,100,93,90]
 d.post={auto,week,cost,hot,impressions,clicks,qualified,leads,slots,goal,requests,follows,trend,match,copy:word(x,d),by:LivingCo.available(s,'alex')?'Alex':'Growth desk'}
 LivingCo.apply(s,{cash:-cost},'Social · '+channel[d.channel])
 return true
}
function migrate(s){
 const x=s?.campaign
 if(!x||x.done||x.reach||!s.world||!s.career)return
 boot(s)
 if(x.step>=2)tick(s)
}
function tick(s){
 const x=s.campaign
 if(x.reach&&x.step>=2&&!x.reach.post)send(s,true)
}
const answers=[
 ['limit','Cap the pilot','Queue requests above capacity. Keep new requests on a waitlist. Open-access promises cost $12 per delayed booking, up to $480.'],
 ['rescue','Offer staffed demos','Spend $240 to add 24 slots. Coach the new group, then queue any excess. Open-access delays incur service credits.'],
 ['target','Rework the pitch','Spend $120 on an organizer follow-up. Recover qualified visitors who left.'],
 ['boost','Ride the wave','Spend $360 to double traffic at today’s conversion rate. Intake stays open. Missed bookings incur charges.']
]
// Each office has its own follow-up. It is generated from the signed post, never from a fresh roll.
function incident(s){
 const x=s.campaign,d=x.reach,p=d.post
 if(!p||!d.reply||x.level<3)return null
 const flip=roll(x.seed,14)%2, crowd=p.requests>p.slots
 let q
 if(x.level===3){
  const exposed=p.hot?246:84,ret=p.hot?259:92,paid=flip?33:17
  const net=(ret-exposed)*12-paid*5
  q=['The second graph','Joel says last month’s comparable post brought in '+ret+' returns. Alex held out an equal-size group and observed '+exposed+' returns. The campaign paid '+paid+' rewards of $5. Each incremental return contributes $12 before rewards. This separate 30-day audience test closed today. Ignore other spend. What can the board book?',
  [net,ret*12-paid*5,(ret-exposed)*12].map(v=>'Report '+dollar(v)+' incremental contribution'),
  'Subtract the holdout, then the incentive on every redeemed reward. '+(ret-exposed)+' × $12 − '+paid+' × $5 = '+dollar(net)+'. The pilot is directional. It does not price the whole market.']
 }
 if(x.level===4){
  q=p.hot?['The clip escapes the venue','A fan has reposted a rehearsal. You have internal training consent, but the crew never agreed to a campaign. Joel can get a second placement in 20 minutes. What happens next?',
  ['Pause the repost and offer an opt-in reshoot.','Crop the badges before buying the placement.','Ask the shift lead to approve for both crews.'],
  'A team lead cannot give permission on behalf of a coworker. Pause distribution, contact the original poster and give each person an unpressured choice.']:
  flip?['Credit on a quiet night','Views stalled. Joel proposes an edit crediting only the shift supervisor. The signed records show Cesarino wrote the procedure and Christina taught it. Both consented to named credit. Who gets the byline?',
  ['Name the author and trainer with their actual contributions.','Name the shift lead and link to an anonymous team account.','Use just the author to avoid a conflict of interest.'],
  'The shift log is evidence. Their past relationship is irrelevant. Name both contributions and let an independent reviewer decide promotions.']:
  ['One last take','The clip missed its target. There are two hours of approved relief. A reshoot takes three and tonight’s crew has reached its limit. Christina wants a straight answer.',
  ['Film a two-hour demo and defer the interview.','Pay the crew overtime for the third hour.','Cut the relief shift to get the full interview.'],
  'A missed reach target does not create staffing capacity. Fit the demo within the relief window or schedule a rested team.']
 }
 if(x.level===5){
  q=p.hot?['An offer with a clock','The clip took off. A sponsor offers $300,000 if you give them the slot reserved for recovery testing. Losing that slot voids a signed service commitment. A second sponsor offers $110,000 with no conditions. Both expire in an hour.',
  ['Take the unrestricted $110,000 and protect the test.','Take $300,000 and restore the test next quarter.','Forecast $410,000 and use the extra to recruit testers.'],
  'A large offer tied to a broken commitment is not free budget. The smaller bid fits the signed obligations. Treat it as prospective until the funds clear.']:
  flip?['The rescue bid','The post stayed local. A media partner offers 900 paid leads for $72,000. The last matched campaign converted 6% of leads. Each conversion returned $800 after costs. No repeat sales are documented. What belongs in the board memo?',
  ['Decline. Expected shortfall is $28,800.','Approve. Expected contribution is $43,200.','Approve. Expected surplus is $648,000.'],
  'Expect 54 conversions at $800 each. Subtract all $72,000 of spend. Undocumented repeat purchases cannot rescue the forecast.']:
  ['The invisible channel','The post stayed local, but a venue newsletter can deliver 600 qualified leads for $18,000. Previous cohorts converted 8%. One conversion contributes $500. The sponsor can fund it outside the reserve. Which incremental forecast is defensible?',
  ['Test the newsletter with a $6,000 expected surplus.','Reject the channel for a $12,000 expected loss.','Book all $24,000 as incremental operating surplus.'],
  '48 conversions would contribute $24,000 before distribution. Leave the reserve untouched, subtract $18,000 and validate the remaining $6,000 against a holdout.']
 }
 if(x.level===6){
  const lisbon=x.seed%2===1
  q=p.hot?(lisbon?['The Lisbon remix','The repost has escaped Portugal. The producer licensed the soundtrack for Portugal only. Captions and a silent cut are cleared globally. The foreign feed is still playing the track. What do you authorize now?',
  ['Replace the foreign track with the captioned silent cut.','Keep it live until the producer quotes a global fee.','Add Portuguese subtitles to the global soundtrack.'],
  'Distribution rights came from the producer’s agreement. Subtitles do not change them. Keep the cleared local version and replace the rest.']:
  ['An island takeover','The clip is trending. The operator licensed the soundtrack worldwide, but the visual release covers venue staff only. A backstage shot shows two guests. A cleared soundcheck edit is ready.',
  ['Replace the guest footage and retain the licensed music.','Keep the video but buy a second music license.','Restrict the original to viewers on the island.'],
  'The visual release limits who can appear. A different soundtrack or a local audience cannot fix missing consent.']):
  lisbon?['The empty demo room','Lisbon hosts clicked but never attended. The scheduler interpreted 18:00 local as 18:00 Sol Bay. Hosts confirmed their preferred time. Spend the last slot on one test.',
  ['Offer the same session at 18:00 Lisbon with a local calendar link.','Run the same slot again with a translated headline.','Move it to a different day and double the creator spend.'],
  'Test the scheduling defect in isolation. Compare attendance among the same invited hosts before buying more reach.']:
  ['One booking for every twelve clicks','Isla Verde promoters read the page. The booking form rejects their local venue IDs, but a partner booking link accepts them. Customer lists cannot be exchanged.',
  ['Route signups through the partner and measure confirmed seats.','Have Sales copy the interested hosts into our central list.','Double ad impressions with the current booking form.'],
  'The lost conversion is downstream. Restore the booking route within the agreement and track completed bookings.']
 }
 if(x.level===7){
  q=p.hot?(x.seed%2?['On the record','A screenshot of the faulty recommendation is spreading. Camila has isolated the issue to three rooms. A full shutdown rumor is gaining traction. The investigation is still open.',
  ['Name the affected scope, contact those rooms and set an update time.','Wait until every share has been accounted for before replying.','Say every order is safe because the gates are online.'],
  'State what was verified and what is still unknown. Reassure directly affected guests and give everyone else a time to check back.']:
  ['The wrong reassurance','The post has gone wide. A partner sends a second credible report. The incident boundary is no longer known. Joel has drafted an all-clear for investors.',
  ['Pause the all-clear and send all partners the incident window and next update.','Limit the warning to yesterday’s list of three sites.','Guarantee replacement tickets to every viewer now.'],
  'When scope is uncertain, widen the notice without inventing a remedy. Correct the message as the investigation narrows.']):
  flip?['Only the staff shared it','The status post went nowhere. A bank offers to release a $90k marketing rebate in month five if you pay $60k in month two. The separate communications fund has $120k and must retain $80k. What goes to the board?',
  ['Decline unless the upfront payment drops to $40k or less.','Approve because the month-five balance will be $150k.','Approve if month-five receipts are guaranteed.'],
  'The fund would hit $60k months before the rebate. Timing can defeat a positive return. Negotiate the payment schedule before approval.']:
  ['A quiet feed is not an all-clear','Only a fraction of affected operators saw the update. Camila can reach their duty leads directly today. Paid impressions would arrive tomorrow. What counts as containment?',
  ['Call duty leads now and track acknowledgments by venue.','Count a second impression for every venue in the area.','Close the issue because public complaints have fallen.'],
  'Reach is a poor proxy for receipt during an incident. Track the people who need to act and escalate any missing acknowledgment.']
 }
 if(x.level===8){
  q=p.hot?['The export button','The campaign took off on Afterglow’s channel. A sponsor wants to move every follower to a new venture’s mailing list before the council meets. Only a public announcement was authorized.',
  ['Post a public invitation and collect separate signups.','Move only people who clicked on the campaign.','Share the list once, then delete the copy.'],
  'Attention is not permission. Neither clicks nor an internal copy authorize a transfer. Start a new list with willing subscribers.']:
  flip?['The investor slide','The post fell short. Twelve venues independently requested a walkthrough. Five agreed to a paid pilot, two of those five have paid. The council asks for the booked customer count and the cash count.',
  ['Report five contracted and two paid.','Report twelve booked and five paid.','Report seven contracted and two paid.'],
  'Cash is a subset of the five commitments. A request is still a lead. Keep the three unpaid agreements visible in the collection plan.']:
  ['The room that renewed','No breakout. A small operator renews after the trial, but the press deck calls every click a retained customer. You have a signed extension for one venue and seven open conversations.',
  ['Show one renewal and the seven open conversations separately.','Report eight renewals assuming the other venues follow.','Remove the small operator because the post missed target.'],
  'A renewal is evidence. Keep the sample size visible and separate the pipeline from completed renewals.']
 }
 if(!q)return null
 const key=roll(x.seed,28)%3
 return {title:q[0],text:q[1],answers:[0,1,2].map(i=>q[2][(i-key+3)%3]),key,why:q[3]}
}
function dilemma(s){
 const d=s.campaign.reach,q=incident(s)
 if(!q)return ''
 return '<div class="rc-post"><small>Incoming · '+e(q.title)+'</small><p>'+e(q.text)+'</p>'+(d.decision!=null?'<b>'+e(q.answers[d.decision])+'</b><p>'+e(q.why)+'</p>'+(s.campaign.level===8&&d.post.hot&&d.decision!==q.key?'<p>The council has blocked this charter. No contacts were shared.</p>':''):'<div class="rc-picks">'+q.answers.map((v,j)=>button('call-'+j,v,'')).join('')+'</div><p class="rc-small">Choose a response for internal review. A mistake costs $160 in rework and two trust points.'+(s.campaign.level===8&&d.post.hot?' An unauthorized transfer blocks the final charter.':'')+'</p>')+'</div>'
}
const ready=s=>!s.campaign.reach||!!s.campaign.reach.reply&&(!incident(s)||s.campaign.reach.decision!=null)
function outcome(s,result,chosen){
 const x=s.campaign,d=x.reach,p=d.post,r=chosen||d.reply||'limit',a=d.prior
 const fee=answers.findIndex(v=>v[0]===r)
 const extra=[0,240,120,360][fee],promo=r==='boost',assisted=r==='rescue',retarget=r==='target'
 const prospects=promo?p.leads*2:retarget?p.leads+Math.min(17,p.qualified-p.leads,Math.ceil((p.qualified-p.leads)*.75)):p.leads
 const slots=p.slots+(assisted?24:0)
 const demand=promo?p.requests+p.leads+Math.round(p.clicks*.1):retarget?p.requests+Math.max(0,prospects-p.leads):p.requests
 const served=Math.min(slots,demand)
 const queued=r==='limit'||assisted?Math.max(0,demand-served):0,over=Math.max(0,demand-served-queued)
 const broken=d.objective===1&&queued>0
 const queueCost=broken?Math.min(480,queued*12):0
 const fit=result.score>=3?.82:result.score===2?.55:.22
 const activated=Math.min(prospects,Math.round(Math.min(slots,served,prospects)*cap(fit+(assisted?.13:0)-Math.min(.3,over*.01),.06,1)))
 const lost=Math.min(a.retained,Math.floor(over*.22)+(result.score<2?Math.ceil(a.retained*.08):0))
 const net=activated-lost,meets=activated>=p.goal,backlash=over>slots*.55
 const burn=Math.min(950,over*17+queueCost)
 // Unsolicited mentions fill research appointments. They cannot generate booked sales on their own.
 const revenue=p.auto&&r==='limit'?0:activated*28
 const correction=over>0?Math.min(p.follows,Math.ceil(over*.6)):0
 const followers=p.follows*(promo?2:1)-correction
 const growth=cap(Math.floor(net/5)+(p.hot?1:0)-(meets?0:2),-5,7)
 const trust=backlash?-6:broken?-3:over?-2:activated>=6?2:0
 const morale=backlash?-7:over||broken?-3:assisted?2:1
 const cash=revenue-extra-burn,rep=backlash?-3:broken?-1:meets&&!over?2:promo&&!meets?-2:0
 const effects={cash,growth,trust,morale,quality:backlash?-3:0}
 const failure=backlash || promo&&!meets&&p.cost+extra>revenue+300
 const note=broken?'Open access was promised. The waitlist cost '+dollar(queueCost)+' in service credits and added work for the next team.':backlash?'Support was overwhelmed. The board wants another week with controlled intake.':failure?'The board wants proof of conversion before another paid push.':p.hot?(meets?'The wave converted and the team met its target.':'The clip travelled, but too few organizers activated.'):(meets?'The post stayed local. Enough of the right hosts activated.':'The post stayed local and activation fell short. Review the audience before buying traffic.')
 const headline=(p.hot?'Viral':'Did not go viral')+' · '+n(p.impressions)+' initial views'+(promo?' + '+n(p.impressions)+' paid views':'')+' · '+activated+'/'+p.goal+' activations · '+dollar(cash-p.cost)+' net'
 const resultLines=['Social · '+story(x)[0],formats[d.creative]+' · '+channel[d.channel]+' · '+aim[d.objective]+(p.auto?' · company default':''),p.copy,headline,answers[fee][1]+' · '+n(prospects)+' requests from qualified hosts · '+queued+' queued · '+over+' over capacity · '+lost+' previous hosts lost','New followers +'+n(followers)+' · New host contribution '+dollar(revenue)+' · Media and response '+dollar(p.cost+extra)+' · Support costs '+dollar(burn),note]
 return {hot:p.hot,activated,meets,followers,over,queued,lost,net,rep,growth,effects,extra,revenue,burn,headline,note,lines:resultLines,failure,backlash,slots,prospects,served}
}
function settle(s,result){
 const x=s.campaign,d=x.reach
 if(!d)return null
 if(d.final)return d.final
 if(!d.post)send(s,true)
 const final=d.final=outcome(s,result),a=d.prior,p=d.post
 const q=incident(s)
 if(q&&d.decision!=null){
   const good=d.decision===q.key
   final.followup={title:q.title,choice:q.answers[d.decision],good,why:q.why}
   final.lines.push(q.title+' · '+q.answers[d.decision]+' · '+q.why)
   final.effects.trust+=good?1:-2
   if(!good){
     final.effects.cash-=160;final.rep--;final.lines.push('Internal review stopped the proposal before release. Correction · −$160')
     if(x.level===8&&p.hot){final.failure=true;final.note='The council stopped the proposed audience transfer before any data left Afterglow. Rebuild the mandate next week.'}
   }
   final.headline=final.headline.replace(/ · [^·]+ net$/, ' · '+dollar(final.effects.cash-p.cost)+' net')
   final.lines[3]=final.headline
 }
 LivingCo.apply(s,final.effects,'Social · '+(p.hot?'Breakout':'Local audience'))
 if(final.followup){
   const good=final.followup.good
   const voice=['','','','alex','cesarino','marcus','jules','christina','sofia'][x.level]
   if(LivingCo.available(s,voice)){
    const person=s.world.staff[voice]
    person.bond=cap(person.bond+(good?3:-4),-100,100)
    person.memory=good?'You listened when we challenged the plan on '+final.followup.title+'.':'We had to correct the public plan on '+final.followup.title+'. I want a second check this time.'
   }
   final.followup.person=voice
   s.career.pressMemory={title:final.followup.title,earned:good,week:x.week,who:voice}
 }
 const belowHalf=final.activated*2<p.goal
 const expensive=!final.meets&&final.effects.cash-p.cost < -200
 final.delay=!final.failure&&(expensive||!!a.belowHalf&&belowHalf)
 if(final.delay){
   final.note+=expensive?' The campaign missed its target and lost over $200.':' Two campaigns in a row fell below half their activation targets.'
   final.note+=' A qualifying week earns one credit at most.'
 }
 final.lines[6]=final.note
 const next={belowHalf,returningFans:a.returningFans||0,followers:a.followers+final.followers,retained:Math.max(0,a.retained+final.net),momentum:cap(a.momentum+(final.meets?1:-1)+(p.hot?1:0)-(final.backlash?2:0),-3,3),debt:cap(Math.floor(a.debt*.45)+Math.ceil(final.over/6)+Math.min(4,Math.ceil(final.queued/15)),0,10),last:final.headline}
 s.career.audience=next
 return final
}
function act(s,id){
 const x=s.campaign,d=x.reach
 if(x.done||!d||x.tab!=='reach'||typeof id!=='string')return false
 const action=id.split('-')
 if(id==='post'&&x.step<2)return send(s)
 if(!d.post&&x.step<2&&/^(creative|channel|objective)-[0-2]$/.test(id)){d[action[0]]=+action[1];return true}
 if(d.reply&&incident(s)&&d.decision==null&&/^call-[0-2]$/.test(id)){d.decision=+action[1];return true}
 if(d.post&&!d.reply&&answers.some(a=>a[0]===id)){d.reply=id;return true}
 return false
}
const chart=p=>'<div class="rc-chart" role="img" aria-label="Relative views in seven time slots, as a percent of peak. '+p.trend.join(', ')+'">'+p.trend.map(h=>'<i style="height:'+h+'%"></i>').join('')+'</div>'
const tile=(t,v)=>'<div><small>'+t+'</small><strong>'+v+'</strong></div>'
const kpis=vals=>'<div class="rc-kpis">'+vals.map(v=>tile(...v)).join('')+'</div>'
const button=(id,t,desc,on=false)=>'<button type="button" class="rc-choice'+(on?' is-on':'')+'" data-a="cp-reach" data-id="'+id+'" aria-pressed="'+on+'"><b>'+e(t)+'</b><small>'+e(desc)+'</small></button>'
const list=(d,k,labels,descs)=>'<div class="rc-picks">'+labels.map((t,j)=>button(k+'-'+j,t,descs[j],d[k]===j)).join('')+'</div>'
const nav=(id,label)=>'<button class="cp-btn" data-a="cp-tab" data-id="'+id+'">'+label+'</button>'
function cue(s){
 const x=s.campaign,d=x.reach
 if(!d||x.done)return ''
 const p=d.post
 const text=p?(p.hot?'Viral · ':'No breakout · ')+n(p.impressions)+' views. '+p.requests+' support requests for '+p.slots+' slots. '+(ready(s)?'Response signed.':d.reply?'A follow-up needs your decision.':'Choose how to respond by Friday.'):'Social launch · '+story(x)[0]+'. Pick a post before signing Tuesday or Growth will run a small pilot.'
 return '<div class="rc-brief">'+e(text)+nav('reach',p?'See results':'Plan post')+'</div>'
}
function report(f){
 if(!f)return ''
 return '<section class="rc-board"><small class="rc-tag">Social outcome</small><h3>'+e(f.headline)+'</h3><p>'+e(f.note)+'</p>'+kpis([['New followers','+'+n(f.followers)],['Queued',n(f.queued)],['Over capacity',n(f.over)],['Lost accounts',f.lost]])+(f.followup?'<p><b>'+e(f.followup.title)+' · '+(f.followup.good?'Supported':'Intercepted before release · −$160')+'</b><br>'+e(f.followup.choice)+'<br>'+e(f.followup.why)+'</p>':'')+'<p class="rc-small">'+e(f.lines[4])+'<br>'+e(f.lines[5])+'</p><p>Reputation '+(f.rep>0?'+':'')+f.rep+' · Trust '+f.effects.trust+' · Morale '+f.effects.morale+' · Growth '+f.growth+' · Quality '+f.effects.quality+'</p></section>'
}
function view(s){
 const x=s.campaign,d=x.reach,a=d.prior,t=story(x),p=d.post
 if(d.final)return report(d.final)
 const header='<section class="rc-board"><div class="rc-top"><span class="rc-tag">Afterglow / Social</span><span class="rc-pill">Week '+x.week+'</span></div><h2>'+e(t[0])+'</h2><p>'+e(t[1])+'</p>'+kpis([['Followers',n(a.followers)],['Active hosts',n(a.retained)],['Support backlog',a.debt]])+(a.returningFans?'<p class="rc-small">'+n(a.returningFans)+' repeat fan bookings from your first job. Only new host activations count toward this goal.</p>':'')+(a.belowHalf?'<p class="rc-small"><b>Growth review</b> · Last week fell below half the activation goal. Reach at least '+Math.ceil((p?.goal||Math.min(27,10+x.level+Math.floor(a.retained/40)))/2)+' activations to avoid a one-credit cap this week.</p>':'')+(d.echo?'<div class="rc-small">Week '+d.echo.week+' · '+e(d.echo.title)+(d.echo.earned?' earned the team’s trust.':' required a correction. The team wants a second check.')+'</div>':'')+(a.last?'<p class="rc-small">Previously · '+e(a.last)+'</p>':'')
 if(!p)return header+'<div class="rc-post"><b>Audience research</b><p>'+e(signals[d.signal][0])+'</p></div><h3>Pick a story</h3>'+list(d,'creative',formats,[t[2],t[3],'A host describes the problem in their own words.'])+'<h3>Choose distribution</h3>'+list(d,'channel',channel,['$0 · Narrow audience, high intent','$100 · Broad reach, low intent','$420 · Shared audience, unpredictable volume'])+'<h3>What can people do?</h3>'+list(d,'objective',aim,['Screen requests before a demo.','Fast signup. Fans can fill the queue. Waiting customers expect a service credit.','Cap first bookings at ten. You will need a follow-up to reach the weekly goal.'])+(d.channel>=0?'<div class="rc-post"><b>Rae · Before you spend</b><p>'+(['Distribution is free. Compare the number of bookings with your goal.','You need four activations to cover the $100 distribution cost.','You need 15 activations to cover the $420 partnership.'])[d.channel]+' Each activation contributes $28 before support and follow-up costs. Missing the goal with a loss over $200 caps a qualifying week at one credit.</p></div>':'')+'<p class="rc-small">Simulated posts only. A breakout needs at least 5,000 initial views and four times your audience. Later paid views do not count. The weekly goal is '+(Math.min(27,10+x.level+Math.floor(a.retained/40)))+' activated hosts. Nothing is posted to a real account.</p><div class="cp-options"><button class="cp-btn cp-primary" data-a="cp-reach" data-id="post" '+(Math.min(d.creative,d.channel,d.objective)<0?'disabled':'')+'>Run campaign</button>'+nav('desk','Back to decisions')+'</div></section>'
 return header+'<div class="rc-post"><div class="rc-by">'+G.face('alex',36)+'<div><strong>'+e(p.by)+'</strong><small>'+e(channel[d.channel])+(p.auto?' · default pilot':' · '+dollar(p.cost))+'</small></div></div><p>'+e(p.copy)+'</p>'+chart(p)+'<small>Relative views over seven reporting periods</small></div><h3>'+(p.hot?'It went viral':'It didn’t go viral')+'</h3>'+kpis([['Views',n(p.impressions)],['Clicks',n(p.clicks)],['Qualified',n(p.qualified)],['Interested hosts',n(p.leads)]])+'<p>'+e(t[4])+' You have '+p.requests+' support contacts, '+p.slots+' support slots and a target of '+p.goal+' activated hosts.</p><p>Rae · Compare the click-to-host drop with the available support. Product readiness affects how many stay. A converted host contributes $28. A missed booking costs $17, up to $950.'+(p.auto?' The default test group receives free research seats unless you change the campaign.':'')+'</p>'+
 (d.reply?'<div class="rc-post">Signed · '+e(answers.find(v=>v[0]===d.reply)[1])+'. Friday’s results will include product readiness and support costs.</div>':'<h3>Choose one response</h3><div class="rc-picks">'+answers.map(v=>button(...v)).join('')+'</div><p class="rc-small">Overloading the team or doubling down on an expensive miss can hold your promotion. You can qualify with a small audience. Miss the target and lose more than $200 and you can earn only one credit this week.</p>')+dilemma(s)+'<div class="cp-options">'+nav('desk','Decisions')+nav('lab','Workbench')+nav('file','Handoff')+'</div></section>'
}
return {boot,migrate,tick,ready,incident,act,view,cue,report,settle,outcome,stories}
})()
