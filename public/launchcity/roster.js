// Afterglow directory. The save holds one behavior per actor. Selection and
// undo history are per-session UI state, separate from an actor's memory.
const Roster=(()=>{
 'use strict'
 const actors={
  marcus:{
   name:'Marcus Cole',role:'CEO',title:'Chief executive',seat:'Executive',
   brief:'Marcus owns fees and the funding story. He wants a growth forecast that holds up in front of investors.',
   lines:['Which part of that number can I take to the board?','Let’s build the financing case together.','I need settled orders and fees before the call.','How many of those purchases have you verified?']
  },
  sofia:{
   name:'Sofia Reyes',role:'Product',title:'Head of Product',seat:'Your manager',
   brief:'Sofia reviews your work and approves dates shared with clients. She expects you to defend what gets cut.',
   lines:['What moves out if we say yes to Mirage?','Take the lead. I’ll back you up on the client call.','Pick a result you’ll own by Friday.','Who approved that date? I’m holding it until we agree on scope.']
  },
  daniel:{
   name:'Daniel Park',role:'Engineering',title:'Engineering lead',seat:'Release owner',
   brief:'Daniel can ship or roll back a change. He weighs the release deadline against what a failed checkout costs buyers.',
   lines:['Show me the device that failed.','We can rehearse the rollback together.','Give me a clean hour to clear this blocker.','What if the first fix fails? Show me the fallback.']
  },
  vanessa:{
   name:'Vanessa Cruz',role:'Sales',title:'Sales director',seat:'Account owner',
   brief:'Vanessa needs to keep Mirage. Her pitch gets ahead of Engineering when a client pushes for a date.',
   lines:['What can I put in front of Val today?','I’ll pitch the smaller trial if you help me explain it.','I need a competitive offer on Val’s desk today.','If we lose this account, how will you replace the revenue?']
  },
  camila:{
   name:'Camila Torres',role:'Support',title:'Customer success',seat:'Buyer advocate',
   brief:'Camila can trace a payment and assign urgent reviews. Someone still has to answer the rest of the inbox.',
   lines:['A buyer just asked me if it’s safe to pay again.','I’ll take the calls. Can you help me write the reply?','I want the inbox cleared before doors open.','Which complaints did you count twice?']
  },
  val:{
   name:'Val Santos',role:'Mirage',title:'Owner of Mirage',seat:'External client',
   brief:'Val runs a packed nightclub. She can offer a host or veto a door plan that puts paid guests at risk.',
   lines:['What happens when the guest list changes at the door?','I’ll borrow a host. Walk them through your plan.','Get this line under ten minutes.','I won’t let a screenshot get two people through the door.']
  },
  alex:{
   name:'Alex Cruz',role:'Growth PM',title:'Product manager, Growth',seat:'Peer and rival',
   brief:'Alex wants the next promotion too. Sharing credit can turn a boardroom rival into a useful ally.',
   lines:['Who gets the first slide at noon?','Want to present together? I can spare an analyst.','I’ll lead the rescue and present our numbers.','Show me a release that can survive a bad first hour.']
  },
  jules:{
   name:'Jules Rivera',role:'Access',title:'Inclusion & access lead',seat:'They / them',
   brief:'Jules is openly queer and used to work the door. They challenge policies that expose legal names, exclude guests or give staff no say.',
   lines:['Who can see the name on that list?','Let’s test the accessible route with the people using it.','Give the door crew a paid rehearsal and the power to stop the line.','Who decided a host should read someone’s billing name out loud?']
  },
  javi:{
   name:'Javi Doraz',role:'Developer',title:'Software Developer',seat:'Engineering',
   brief:'Javi reports to Daniel Park. He can spot a race condition in six lines of code and spend an hour defending his first theory. Bring a failing test if you want him to budge.',
   lines:['Give me the order ID. I’ll tell you which line lied.','Pull up a chair. Let’s make it fail together.','Give me one device and ten minutes without a meeting.','I wrote that guard. Show me a trace where it failed.']
  },
  cesarino:{
   name:'Cesarino Montereal',role:'Project Manager',title:'Project Manager',seat:'Delivery',
   brief:'Cesarino sees dependencies before anyone else. People tend to ignore his warnings until a deadline slips. He and Christina used to date and still run delivery meetings together.',
   lines:['The host list goes to print before the last refund clears. Anyone else see a problem?','I’ll call the printer. You get Val to agree on a cutoff.','Give every handoff an owner and a time. I’ll hold us to both.','That was in Monday’s risk log. Whose name do I put next to it this time?']
  },
  christina:{
   name:'Christina Gracia',role:'Scrum Master',title:'Scrum Master',seat:'Delivery',
   brief:'Christina has a sharp wit and no filter. She calls out stalled work, even when the person holding it up is Cesarino, her ex. She expects an answer before the stand-up ends.',
   lines:['If “almost done” were a release, we’d be on version forty.','Tell me who’s stuck. I can clear two calendars before lunch.','One blocker each. Save the memoir for the retrospective.','Who volunteered Engineering for this miracle, and did Engineering get an invite?']
  },
  joel:{
   name:'Joel Clervant',role:'Strategy',title:'Product Strategy Lead',seat:'Product',
   brief:'Joel works with Sofia on product strategy. He can charm a room, has a ready answer for everything and loves turning your idea into his best slide.',
   lines:['Beautiful insight. I took the liberty of putting it in my opening.','Take the first slide. I’ll cover the question about margin.','Let me present the forecast. I know how Marcus likes his numbers.','Lovely chart. Which of those orders would we have won anyway?']
  }
 }
 // Peers have a named connection on the card, separate from reporting lines.
 const ties={
  daniel:['javi','Developer'],javi:['daniel','Reports to'],
  sofia:['joel','Strategy partner'],joel:['sofia','Strategy partner'],
  cesarino:['christina','Ex-partner'],christina:['cesarino','Ex-partner'],
  player:['sofia','Reports to'],alex:['player','Rival'],
  vanessa:['val','Client'],val:['vanessa','Account lead']
 }
 const fixed={
  joshune:{name:'Joshune Substach',role:'HR',title:'Head of Human Resources',seat:'People office',brief:'Joshune reviews staffing, protects a private reporting route and follows up on performance plans. She can question a manager, refuse a dismissal or arrange cover on her own.'},
  player:{name:'You',role:'PM',title:'Product manager',seat:'Your character',brief:'You set priorities. Choose what fits, agree on a way to measure it and defend your plan at noon.'},
  mentor:{name:'Rae Morgan',role:'Mentor',title:'PM mentor',seat:'Private adviser',brief:'Rae gives private feedback and has no vote in the boardroom. Ask Rae or compare team advice in either mode. Only you decide.'}
 }
 const modes={
  auto:['Auto','Adapts to the week and your choices.','refresh'],
  kind:['Kind','Offers help and shares credit.','heart'],
  driven:['Driven','Pushes for results in their own team.','target'],
  adversarial:['Adversarial','Challenges weak evidence and shortcuts.','flag'],
  quiet:['Off duty','Skips new Office decisions. Still available when needed.','moon']
 }
 // Active count follows a stable order so the first four remain the starter team.
 const order=['sofia','daniel','val','camila','vanessa','marcus','jules','alex','javi','cesarino','christina','joel']
 const presets={
  learn:['Small team',k=>order.indexOf(k)<4?'kind':'quiet'],
  default:['Default',()=>'auto'],
  rivalry:['High pressure',k=>k==='camila'?'kind':['daniel','vanessa','marcus','cesarino','joel'].includes(k)?'driven':'adversarial']
 }
 // This order mirrors the visible rows, including the two non-editable roles.
 const directory=['marcus','daniel','sofia','vanessa','javi','player','alex','cesarino','christina','joel','jules','camila','val','joshune','mentor']
 const ui=new WeakMap()
 function editor(s){
  if(!ui.has(s))ui.set(s,{selected:'sofia',undo:[],prior:{},inspect:false})
  return ui.get(s)
 }
 function settings(s){
  if(!s.roster||typeof s.roster!=='object'||Array.isArray(s.roster))s.roster={}
  for(const k of order)if(typeof s.roster[k]!=='string'||!Object.hasOwn(modes,s.roster[k]))s.roster[k]='auto'
  for(const k of Object.keys(s.roster))if(!Object.hasOwn(actors,k))delete s.roster[k]
  return s.roster
 }
 const E=str=>G.esc(str)
 const I=(n,size=17)=>G.icon(n,size)
 const btn=(a,id,label,css='',extra='')=>`<button type="button" data-a="${a}" data-id="${id}" class="${css}" ${extra}>${label}</button>`
 const info=(s,k)=>k==='player'?{...fixed.player,name:s.player||'You',title:s.campaign?Campaign.roles[s.campaign.level]:['Associate PM','Product manager','Senior PM','Group PM','Product director'][s.career?.rank||0]||'Product manager'}:actors[k]||fixed[k]
 const first=(s,k)=>k==='player'?'You':info(s,k).name.split(' ')[0]
 function card(s,k){
  const {name,role,title}=info(s,k),mode=s.roster[k],isFixed=!!fixed[k],selected=editor(s).selected===k
  const badge=isFixed?k==='player'?'Player':k==='joshune'?'HR lead':'No vote':modes[mode][0]
  const label=E(name+' · '+title+' · '+badge)
  return btn('roster-person',k,`${G.face(k,46)}<span class="ro-identity"><b>${E(first(s,k))}</b><small>${E(role)}</small>
   <span class="ro-tag"><i></i>${badge}</span></span>`,
   'ro-person ro-'+(mode||'fixed')+(isFixed?' ro-static':''),'aria-controls="ro-profile" aria-pressed="'+selected+'" aria-label="'+label+'" title="'+label+'"')
 }
 function chart(s){
  const cluster=ids=>ids.map(k=>card(s,k)).join('')
  return `<section class="ro-chart" aria-label="Afterglow organization chart">
   <div class="ro-section"><span>Afterglow</span><small>Leadership</small></div>
   <div class="ro-tree" role="group" aria-label="CEO and leadership">
    <div class="ro-ceo">${card(s,'marcus')}</div>
    <div class="ro-leads">${cluster(['daniel','sofia','vanessa'])}</div>
    <div class="ro-reports">
     <div class="ro-engineering" role="group" aria-label="Javi reports to Daniel">${card(s,'javi')}</div>
     <div class="ro-product" role="group" aria-label="Product managers under Sofia">${cluster(['player','alex'])}</div>
    </div>
   </div>
   <div class="ro-section"><span>Delivery &amp; strategy</span><small>Afterglow</small></div>
   <div class="ro-partners" role="group" aria-label="Project management, Scrum and strategy">${cluster(['cesarino','christina','joel'])}</div>
   <div class="ro-section"><span>Working partners</span><small>Team &amp; client</small></div>
   <div class="ro-partners">${cluster(['jules','camila','val'])}</div>
   <div class="ro-advisor">${card(s,'joshune')}<p>Joshune runs HR independently. Contact her in any full career week.</p></div>
   <div class="ro-advisor">${card(s,'mentor')}<p>Your private mentor has no vote. You, Rae and Joshune stay on the map at every team size.</p></div>
  </section>`
 }
 function profile(s){
  const k=editor(s).selected,person=info(s,k),mode=s.roster[k],index=Object.keys(modes).indexOf(mode)
  const quote=person.lines?.[index],pos=directory.indexOf(k),tie=ties[k]
  const link=tie?btn('roster-link',tie[0],I('users',15)+E(tie[1])+' · '+E(first(s,tie[0]))+I('chevron',15),'ro-link'):''
  const step=offset=>{
   const to=directory[(pos+offset+directory.length)%directory.length]
   const label=E((offset===1?'Next · ':'Previous · ')+info(s,to).name)
   return btn('roster-step',offset===1?'next':'prev',I('chevron',19),'ro-skip','aria-label="'+label+'" title="'+label+'"')
  }
  const alreadyActed=mode&&s.company?.roster?.slice(0,s.company.cursor||0).includes(k)
  const turn=alreadyActed?'<small class="ro-turn">'+I('clock',15)+' This turn has passed. Changes apply to future decisions.</small>':''
  const choices=Object.entries(modes).map(([id,[label,effect,icon]])=>btn('roster-mode',id,
   I(icon,20)+'<span><b>'+label+'</b><small>'+effect+'</small></span><i>'+(mode===id?I('check',16):'')+'</i>',
   'ro-style ro-'+id,'aria-pressed="'+(id===mode)+'"')).join('')
  const message=quote?'“'+E(quote)+'”':mode==='quiet'?'Off duty. You can still ask for help and collect evidence.':'This role stays in the game.'
  return `<aside class="ro-profile ro-${mode||'fixed'}" id="ro-profile" tabindex="-1" aria-label="Character settings">
   <nav class="ro-browse" aria-label="Browse characters">
    ${btn('roster-map','',I('map',16)+' Map','ro-return')}
    <span class="ro-browse-title">Role card</span>
    <span class="ro-browse-active" aria-live="polite">${order.filter(n=>s.roster[n]!=='quiet').length} active</span>
    <div>${step(-1)}<span aria-live="polite" aria-label="Card ${pos+1} of ${directory.length}">${pos+1} / ${directory.length}</span>${step(1)}</div>
   </nav>
   <div class="ro-bio">
    <div class="ro-name">${G.face(k,78)}<div><small>${E(person.seat)}</small><h2>${E(person.name)}</h2><b>${E(person.title)}</b></div></div>
    <p>${E(person.brief)}</p>${link}${k==='joshune'&&s.started?btn('hr-open','','Contact Joshune','btn alt'):''}
    <p class="ro-quote" aria-live="polite">${message}</p>${turn}
   </div>
   ${mode?'<div class="ro-choices" role="group" aria-label="Behavior for '+E(person.name)+'"><div class="ro-section"><span>Behavior</span><small>'+modes[mode][0]+'</small></div>'+choices+'</div>':'<div class="ro-locked">'+I('lock',19)+' Fixed role · Outside the active count</div>'}
   ${mode?'<details class="ro-direction"><summary>Local AI direction · '+(s.castNotes?.[k]?'customized':'optional')+'</summary><label class="oc-style">How should '+E(first(s,k))+' sound?<textarea rows="2" maxlength="160" data-portray="'+k+'" placeholder="Dry humor. Challenge assumptions. Give credit sparingly.">'+E(s.castNotes?.[k]||'')+'</textarea><small>Saved as you type. A connected model uses this for personality. It cannot change scores or grant approvals.</small></label></details>':''}
   <div class="ro-foot">
    ${btn('roster-map','',I('map')+' Map','ro-return')}
    ${btn('roster-undo','',I('back',16)+' Undo','ro-return ro-undo-card',editor(s).undo.length?'':'disabled')}
    ${btn('cast-exit','','Done '+I('check'),'btn')}
   </div>
  </aside>`
 }
 function next(r,dir){
  return dir==='more'?order.find(k=>r[k]==='quiet'):[...order].reverse().find(k=>r[k]!=='quiet')
 }
 function view(s){
  const r=settings(s),active=order.filter(k=>r[k]!=='quiet').length
  const change=dir=>{
   const k=next(r,dir),more=dir==='more'
   const desc=k?(more?'Activate ':'Take off duty ')+info(s,k).name:more?'Everyone active':'Everyone off duty'
   return btn('roster-count',dir,I(more?'plus':'minus',19),'ro-step','aria-label="'+E(desc)+'" title="'+E(desc)+'"'+(k?'':' disabled'))
  }
  const groups=Object.entries(presets).map(([id,[name,setup]])=>{
   const on=order.every(k=>r[k]===setup(k))
   return btn('roster-preset',id,name,'ro-preset','aria-pressed="'+on+'"')
  }).join('')
  return `<main class="pane ro-page${editor(s).inspect?' ro-inspect':''}">
   <div class="ro-wrap">
    <header class="ro-heading">
     ${btn('cast-exit','',I('back',20)+' Back','ro-back')}
     <div class="ro-title"><span>Afterglow &nbsp; / &nbsp; Sol Bay</span><h1>Company map</h1></div>
     <div class="ro-count">${change('less')}<div aria-live="polite"><strong>${active}<span> / ${order.length}</span></strong><small>Active</small></div>${change('more')}</div>
    </header>
    <div class="ro-tools">
     <div class="ro-presets" role="group" aria-label="Cast presets">${groups}</div>
     ${btn('roster-undo','',I('back',16)+' Undo','ro-undo',editor(s).undo.length?'':'disabled')}
    </div>
    <p class="ro-help" aria-live="polite">${editor(s).notice?'<b>'+E(editor(s).notice)+'</b> ':'Select a person to change their behavior. '}Off duty skips future Office decisions. Earlier actions still count.</p>
    <div class="ro-layout">${chart(s)}${profile(s)}</div>
   </div>
  </main>`
 }

 function refocus(a,id,selected,inspect){
  // Rendering replaces the button. Keep keyboard focus on the new control.
  requestAnimationFrame(()=>{
   const narrow=typeof matchMedia==='function'&&matchMedia('(max-width: 890px)').matches
   const profile=inspect&&narrow&&['roster-person','roster-link','roster-undo'].includes(a)
   if(a==='roster-link')a='roster-person'
   const back=a==='roster-map'
   if(back||a==='roster-person'){a='roster-person';id=selected}
   const selector=profile?'#ro-profile':'[data-a="'+a+'"][data-id="'+id+'"]'
   let el=document.querySelector(selector)
   if(!el)return
   if(el.disabled&&a==='roster-count')el=document.querySelector('[data-a="roster-count"]:not([disabled])')||el
   if(el.disabled)el=document.querySelector('[data-a="roster-person"][aria-pressed="true"]')||el
   el.focus?.({preventScroll:true})
   el.scrollIntoView?.({block:profile?'start':back?'center':'nearest',inline:'nearest'})
  })
 }
 function act(s,a,id){
  const r=settings(s),ed=editor(s),target=ed.selected
  if(directory.includes(id)&&(a==='roster-person'||(a==='roster-link'&&ties[target]?.[0]===id))){
   ed.selected=id
   ed.inspect=true
  }else if(a==='roster-step'&&['prev','next'].includes(id)){
   ed.selected=directory[(directory.indexOf(target)+(id==='next'?1:-1)+directory.length)%directory.length]
   ed.inspect=true
  }else if(a==='roster-map')ed.inspect=false
  else if(a==='roster-undo'&&ed.undo.length){
   const snapshot=ed.undo.pop()
   Object.assign(r,snapshot.r)
   ed.selected=snapshot.selected
   ed.prior=snapshot.prior
  }else{
   const update={...r}
   let selected=target
   if(a==='roster-mode'&&Object.hasOwn(actors,target)&&Object.hasOwn(modes,id))update[target]=id
   else if(a==='roster-count'&&['less','more'].includes(id)){
    selected=next(r,id)
    if(!selected)return false
    update[selected]=id==='less'?'quiet':ed.prior[selected]||'auto'
   }else if(a==='roster-preset'&&Object.hasOwn(presets,id)){
    const choose=presets[id][1]
    order.forEach(k=>update[k]=choose(k))
    if(!actors[target])selected='sofia'
   }else return false
   if(order.every(k=>r[k]===update[k]))return false
   ed.undo.push({r:{...r},selected:target,prior:{...ed.prior}})
   if(ed.undo.length>40)ed.undo.shift()
   for(const k of order)if(r[k]!=='quiet'&&update[k]==='quiet')ed.prior[k]=r[k]
   Object.assign(r,update)
   ed.selected=selected
  }
  ed.notice=a==='roster-count'?info(s,ed.selected).name+' · '+modes[r[ed.selected]][0]+'.':
   a==='roster-preset'?presets[id][0]+' applied.':a==='roster-undo'?'Previous settings restored.':''
  G.cue?.('tap')
  refocus(a,id,ed.selected,ed.inspect)
  return true
 }
 return {settings,view,act}
})()

