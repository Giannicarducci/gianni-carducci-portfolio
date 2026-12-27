// Optional pair conversations. Save both the exchange and the player's final
// call. Only signed decisions change coverage, including on Friday replays.
const Standup=(()=>{
  'use strict'
  const agendas={
    quality:{
      title:'Launch quality',question:'Where should the spare tester spend Friday?',
      brief:'A rollback drill or an extra pair of eyes on disputed charges?',
      options:[
        ['Rehearse the rollback','the rollback drill','A routine case stays open while we prepare.'],
        ['Check disputed charges','a charge review','The fallback takes longer without a second tester.'],
        ['Trace the checkout attempt','the joint test','']
      ],
      needs:['tech','test'],hint:'A device report or a checkout test',question3:'Walk through the device evidence together.',
      answer3:'Let’s hand Support the failure trace and give Engineering the same order to reproduce.'
    },
    timeline:{
      title:'Opening night',question:'Who gets the runner for the first wave?',
      brief:'Move the line faster or clear more inbox requests before doors open?',
      options:[
        ['Send the runner to Mirage','check-in support','Support will be down a pair of hands at the busiest time.'],
        ['Clear buyer requests','early ticket lookup','Manual checks will take longer at the door.'],
        ['Set up a handoff','a timed handoff','']
      ],
      needs:['venue','customer','tickets'],hint:'A host or buyer account',question3:'Map a real guest’s path from inbox to door.',
      answer3:'Give the runner the exception list first. After sorting it, they can catch the first wave at the door.'
    },
    credit:{
      title:'Who gets credit?',question:'Whose work should lead the internal recap?',
      brief:'One recorder can document the fixes or trace a buyer’s recovery.',
      options:[
        ['Lead with the engineering log','the engineering log','Some of the work in Support will have to wait for the next update.'],
        ['Trace a buyer recovery','the recovery story','The recorder will leave check-in to verify what happened.'],
        ['Link the decision log to a payment','the shared record','']
      ],
      needs:['ledger'],hint:'The payment records',question3:'Use the bank records to trace who checked what.',
      answer3:'The bank shows a payment. We still need to verify who did the work.'
    }
  }
  // Each role starts with a preference per topic. The next six entries
  // are pitches, two per topic, followed by a challenge and a closing line.
  const lines={
    javi:['000',
      'Give me a failing build and a spare tester. I’ll reproduce the fault before Daniel decides whether to roll back.',
      'A stack trace can’t tell me what the bank booked. Put the tester on the actual charge.',
      'A slow scan looks like a broken app. Send the runner to the hardware.',
      'Sort the bad ticket IDs before my team gets a hundred identical reports.',
      'Put the test log up. If the rollback works, give the people who proved it a byline.',
      'Show me the original payment. That’s the only recovery story I’ll defend.',
      'I’ll change my mind when someone shows me a repeatable failure. Bring the evidence.',
      'Fine. I’m keeping a reproducible test in the handoff.'],
    cesarino:['010',
      'The missing step in my runbook is a timed rollback. Let me borrow the tester.',
      'We have a name beside every release task. Who actually owns the disputed charge?',
      'The guest list is a dependency. The runner belongs at the door for the first wave.',
      'Clear the requests now. Every unresolved case becomes another handoff at Mirage.',
      'The record needs the person who scheduled the fix as well as the person who shipped it.',
      'A recovery has more than one owner. Let me reconstruct that chain before anyone presents it.',
      'Someone always says “we’ll handle it.” I want a name beside the task and a time beside the name.',
      'I’ll put the owners on the schedule and send the handoff.'],
    christina:['101',
      'A rollback run is a rehearsal. Saying “we’re agile” three times won’t bring a release back.',
      'The tester can check a real payment. The buyer didn’t volunteer to be our regression suite.',
      'Give Val the runner now. We can admire the burndown chart after the crowd gets in.',
      'Clear the inbox. A queue doesn’t disappear because you renamed it “backlog.”',
      'Show who caught the failure. That tiny footnote just saved somebody a very long night.',
      'Give the person who picked up the phone a name on the slide. Revolutionary, I know.',
      'What are we dropping? If the answer is “nothing,” I’ve got some exciting news about time.',
      'I’ll move the card. Please resist the urge to add three more.'],
    joel:['011',
      'The board likes a clean exit plan. Give Engineering the tester and I’ll make the case.',
      'A verified charge is a story people remember. I can frame that for leadership.',
      'Put the runner where the line is visible. You can leave the explanation to me.',
      'Clear the cases before the doors open. I’d rather present prevention than an apology.',
      'Show the engineering timeline. I can make even a rollback sound like a strategic choice.',
      'Lead with the buyer. You can send me your notes and I’ll take the story upstairs.',
      'I’m happy to let you lead, provided you can defend the part where we lose coverage.',
      'I’ll bring the counterargument. You have the floor this time.'],
    daniel:['010',
      'I own the rollback. Give me someone to run the old version on the affected phone.',
      'I can work on the fallback alone if the tester can establish what the buyer paid.',
      'A runner can spot device trouble in the line before we get a vague bug report.',
      'Start with the ticket IDs. Sorting reports early saves us from chasing duplicates.',
      'Show the test steps and who ran them. The next shift has to repeat the work.',
      'Lead with whoever verified the payment. A working build means little to a stranded buyer.',
      'Who calls a halt if the same order shows two debits? The fallback needs a named operator.',
      'I’ll keep the release under engineering control.'],
    camila:['111',
      'I’ll cover the calls if a drill means we can stop the next bad release fast.',
      'I want a second person matching payments before we tell a guest what to do.',
      'Give the runner to Val. A paid guest at the door needs a human answer.',
      'Give me the runner early. We can get people their tickets before they leave home.',
      'I’d love a test log that tells my reps which fix to trust. Credit the testers.',
      'Show the person who stayed with a buyer through the bank check. That’s real work.',
      'Who stays on the line with the buyer while the rest of us check our records?',
      'I’ll tell the reps which cases to flag.'],
    jules:['101',
      'Make time to test the fallback with assistive technology. A fast rollback can still lock someone out.',
      'Use a private charge check. Nobody should have to show a bank balance to a queue.',
      'Put the runner by the step-free entrance. Keep that route staffed when the line swells.',
      'Help guests fix a name mismatch before they get to a crowded door.',
      'Credit the tester who checks the accessible path. That work is easy to erase.',
      'Ask the people who handled the case what we can share. Credit the staff and keep the guest anonymous.',
      'Who takes the longer route when we make this faster for everybody else?',
      'I’ll check the plan with someone who actually has to use it.'],
    alex:['001',
      'Scaling a release means being able to reverse it. Put the tester with Daniel.',
      'I’d have the tester protect buyers. A confused customer isn’t coming back next Friday.',
      'Put our runner where people decide whether the line is worth it.',
      'Help Support early. A ticket in the wallet is one less reason to abandon the night.',
      'Lead with how fast the team can recover. Growth can explain why a safe rollout matters.',
      'Use a buyer recovery. Growth wants a place on that slide if we help trace it.',
      'What would convince a skeptical board this can work at a second venue?',
      'I’ll keep the owners visible when I talk to Growth.'],
    val:['100',
      'Practice the rollback before the first guest arrives. My hosts can’t fix a release.',
      'I need a person checking payments while my team keeps the line moving.',
      'Send the runner to Mirage. The crowd won’t wait while a host hunts down a name.',
      'Clear the missing tickets first. I’d love a quiet radio when the doors open.',
      'Show the drill that keeps my scanners working. I want to know who gets the call.',
      'Put a host in the story. We face the guest when the app can’t find a ticket.',
      'What do I tell a guest with a valid order when the scanner says no?',
      'I’ll walk the hosts through the decision before we open.'],
    sofia:['010',
      'Test the way back before we widen anything. Daniel needs a second set of eyes.',
      'Protect the buyer first. Give the tester one payment to verify from start to finish.',
      'A guest at the door has the least time to wait. Give the runner to Val.',
      'Fix what we can before the rush. Give the inbox a head start.',
      'Lead with the people who tested the fallback so I know whom to ask about the risk.',
      'Lead with the buyer and name the person who verified the outcome.',
      'What assumption in this plan would make you reverse your decision?',
      'I’ll hold you to that trade-off in the review.'],
    vanessa:['101',
      'I’d rather tell Val we rehearsed a fallback than guess how soon we can recover.',
      'Let the tester check the charges. I need a credible answer when Mirage calls.',
      'Give Val a runner. That’s something useful we can offer without promising a launch.',
      'Inbox first. A missing ticket can turn into a client escalation before the guest reaches Mirage.',
      'Credit the team behind the fallback. I can explain the work without promising a date.',
      'Let the account team help reconstruct a buyer recovery. People remember how we respond.',
      'What can I tell the venue today without creating another commitment?',
      'I’ll update the client recap and leave release dates to Sofia.'],
    marcus:['011',
      'I’ll accept a larger inbox if Engineering can show a working exit plan.',
      'I need confidence in the payment record. Have the tester look at a disputed order.',
      'Give the host another pair of hands. A visible queue is a risk to the account.',
      'Take work out of the inbox first. Repeated requests eat the margin on every order.',
      'Show the people protecting payment continuity. That’s a defensible operating cost.',
      'Trace the money on one buyer’s ticket and name the person who verified it.',
      'Which cost are we accepting here, and how will we know it was worth it?',
      'I’ll ask for the result in the next operating review.']
  }
  const index={quality:0,timeline:1,credit:2}
  const order=['javi','daniel','cesarino','christina','joel','alex','jules','camila','val','vanessa','marcus','sofia']
  const esc=v=>G.esc(String(v??''))
  const actor=k=>Company.cast[k]
  const first=k=>actor(k)[0].split(' ')[0]
  const who=pair=>pair.map(first).join(' & ')
  const current=s=>s.phase==='play'&&!!s.company&&!s.quick&&!s.retry
  const ready=()=>typeof AI!=='undefined'&&AI.ready?.()
  function state(s){
    const x=s.company.standup??={pair:[],topic:'quality',live:null,held:[]}
    // Keep the order and paid time of any outstanding pre-upgrade buttons.
    const m=x.live
    if(m&&!m.positions){
      m.routes=m.stance.slice()
      positionRoom(s,m)
    }
    return x
  }
  const sign=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0'
  const units={wait:'min at the door',rollback:'min to roll back',backlog:'routine cases',recovery:'urgent review slots'}
  const summary=d=>Object.entries(d).filter(([,n])=>n).map(([k,n])=>sign(n)+' '+(Math.abs(n)===1?units[k].replace('cases','case').replace('slots','slot'):units[k])).join(' · ')||'No net change'
  const peers=['jules','javi','cesarino','christina','joel']
  const trust=(s,k)=>(k==='alex'?s.company.bond:peers.includes(k)?s.company.peerRapport?.[k]:s.relations?.[k]?.score)||0
  function change(s,k,n,why){
    const before=trust(s,k),after=Math.max(-3,Math.min(3,before+n))
    if(before===after)return 0
    if(k==='alex')s.company.bond=after
    else if(peers.includes(k))(s.company.peerRapport??={})[k]=after
    else G.relate(k,after-before,why)
    return trust(s,k)-before
  }
  const button=(a,id,label,cl='',attr='')=>'<button type="button" data-a="standup-'+a+'" data-id="'+esc(id)+'" class="'+cl+'" '+attr+'>'+label+'</button>'
  const icon=(id,n=16)=>G.icon(id,n)
  const casts=pair=>pair.slice().sort().join('-')
  const evidence=(s,topic)=>agendas[topic].needs.find(k=>s.ev?.[k])
  const hasPair=(pair,a,b)=>pair.includes(a)&&pair.includes(b)
  function tension(pair){
    if(hasPair(pair,'cesarino','christina'))return 'They used to date. Keep the discussion on the handoff and give each of them room to disagree.'
    if(hasPair(pair,'javi','daniel'))return 'Daniel owns release safety. Javi wants his technical call to stand up to the evidence.'
    if(hasPair(pair,'joel','alex'))return 'Both want to be the face of the turnaround. Settle who gets to speak.'
    if(hasPair(pair,'val','vanessa'))return 'Client and account lead. A rehearsal can sound like a promise.'
    if(pair.includes('joel'))return 'Joel is after the spotlight. Keep ownership of the final call.'
    if(pair.includes('javi'))return 'Javi wants proof. A title alone won’t win him over.'
    if(pair.includes('cesarino'))return 'Cesarino wants the people coordinating the work to get credit.'
    return 'Each person can support a plan, challenge it or abstain. You decide where the resource goes.'
  }
  function reply(k,peer,point){
    if(k==='christina'&&peer==='cesarino')return 'Cesarino, we broke up. Apparently our calendars are still seeing each other.'
    if(k==='cesarino'&&peer==='christina')return 'Christina, I know how this goes. We used to finish each other’s sentences. Let me finish mine.'
    if(k==='javi'&&peer==='daniel')return 'Daniel, you’re my lead. I still want to see the test that proves your case.'
    if(k==='daniel'&&peer==='javi')return 'Javi, I trust your code. I still own the release if it breaks.'
    if(k==='joel'&&peer==='alex')return 'Alex, there’s only one microphone, and I’ve already cut my opening to a minute.'
    if(k==='alex'&&peer==='joel')return 'Joel, save the victory lap until we know who did the work.'
    if(k==='val'&&peer==='vanessa')return 'Vanessa, I need a plan I can staff.'
    if(k==='vanessa'&&peer==='val')return 'Val, let’s separate a trial from a promise.'
    return first(peer)+', '+({
      javi:'what proves '+point+' is worth it?',christina:'who’s doing the work while we admire '+point+'?',
      cesarino:'who picks up the work that '+point+' displaces?',joel:'what will the board ask us first?',
      sofia:'I see the case for '+point+'. Consider what we give up.',marcus:'what do I give up to fund '+point+'?',
      val:'how does that help the next guest?',camila:'my concern is who’s left waiting.',
      daniel:'I want to test the risk.',alex:'where’s the risk to Growth?',
      jules:'let’s check who carries the cost.',vanessa:'I can see why you want '+point+'.'
    })[k]
  }
  // No conversation history or private notes travel with a vote. The
  // standup keeps only the position and the work this person can offer.
  const facts={
    quality:[['tech','test'],['customer','tickets','ledger']],
    timeline:[['venue'],['customer','tickets']],
    credit:[['tech','test'],['ledger','customer']]
  }
  const constraints={
    quality:[
      ['drill','I need Engineering on the drill.'],['trace','I need steps someone can reproduce.'],
      ['support','I need a payment check with Support.'],['owner','I need a handoff contact on the team.']
    ],
    timeline:[
      ['door','I need someone covering arrivals.'],['inbox','I want the exceptions sorted before doors open.'],
      ['owner','I need a contact on the shift team.'],['access','Keep a private route for exceptions.']
    ],
    credit:[
      ['build','Name who can verify the release log.'],['buyer','Name who can verify the buyer account.'],
      ['source','I need the source before I can vouch for the recap.'],['owner','Give the recorder a contact on the team.']
    ]
  }
  const concerns={
    javi:[1,1,0],daniel:[0,1,0],cesarino:[3,2,3],christina:[3,2,3],
    joel:[3,2,2],alex:[3,0,2],camila:[2,1,1],val:[2,0,0],
    jules:[2,3,1],vanessa:[2,0,1],marcus:[0,1,2],sofia:[3,2,3]
  }
  function position(s,m,k,peer){
    const t=m.topic,op=typeof Agents!=='undefined'&&Agents.opinion?.(s,k,t)||{}
    const knows=f=>facts[t][f].some(key=>op.knows?.includes(key))
    const relation=op.relationships?.[peer]||0,rapport=op.trust??trust(s,k)
    const style=s.roster?.[k],loaded=op.load>=90,guarded=relation<=-2||op.mood==='frustrated'||style==='adversarial'
    const [needs,objection]=constraints[t][concerns[k][index[t]]]
    const base=Number(lines[k][0][index[t]])
    let preferred=base,reason=''
    // A staff member can see a problem without being able to take work.
    // Distrust is a reason to ask for evidence, never a reversed vote.
    if(loaded){preferred=null;reason='I’m at capacity. I can flag a risk, but I can’t own this.'}
    else if(!m.proof&&(rapport<=-2||guarded&&rapport<0)){
      preferred=null;reason='I need to see the source before I take a side.'
    }else if(k==='joel'&&t==='credit'&&!m.proof){
      preferred=null;reason='I didn’t see the payment record. I’ll sit out the byline vote.'
    }else if(k==='javi'&&t==='quality'&&!m.proof&&!knows(0)){
      preferred=null;reason='I need a device report before I can recommend a test.'
    }else if(knows(1-base)&&!knows(base)&&style!=='driven'&&
             !['javi','daniel','camila','val','jules'].includes(k)){
      preferred=1-base
      reason=preferred===1?'The payment risk changed my mind. ':t==='timeline'?'The host account changed my mind. ':'The device evidence changed my mind. '
    }
    const concern=preferred==null?objection:agendas[t].options[preferred][2]
    return {preferred,reason,needs,objection,concern,available:!loaded,guarded,heard:false,resolved:false,backed:false}
  }
  function positionRoom(s,m){
    m.positions={}
    for(const [i,k] of m.pair.entries())m.positions[k]=position(s,m,k,m.pair[1-i])
    m.stance=m.pair.map(k=>m.positions[k].preferred)
  }
  function openRoom(s,x){
    const pair=x.pair.slice(),[a,b]=pair,t=x.topic,j=index[t],topic=agendas[t]
    const proofKey=evidence(s,t)||null
    const m={pair,topic:t,title:topic.title,at:s.min,brief:topic.question,proofKey,proof:!!proofKey,mode:'guided',routes:[0,1]}
    positionRoom(s,m)
    const [left,right]=m.stance
    const point=left==null?'this assignment':topic.options[left][1]
    const last=x.held.find(h=>casts(h.pair)===casts(pair))
    const pitch=k=>{
      const p=m.positions[k]
      if(p.preferred==null)return p.reason+' '+p.objection
      return p.reason+lines[k][1+j*2+p.preferred]+(p.guarded?' '+p.objection:'')
    }
    const align=left==null||right==null?'':left===right?'I agree on '+point+'. ':'I’d go the other way. '
    m.quotes=[
      {k:a,text:(last?'We settled '+last.subject+' earlier. ':'')+pitch(a)},
      {k:b,text:reply(b,a,point)+' '+align+pitch(b)}
    ]
    return m
  }
  function followups(m){
    return m.pair.map(k=>[k,first(k)+(m.positions[k].preferred==null?', what would you need to see?':', what could go wrong?')])
      .concat([['both',agendas[m.topic].question3]])
  }
  function respond(m,id){
    const topic=agendas[m.topic],both=id==='both',ix=both?0:m.pair.indexOf(id),[a,b]=[m.pair[ix],m.pair[1-ix]]
    const question=followups(m).find(q=>q[0]===id)[1]
    const pa=m.positions[a],pb=m.positions[b]
    const answer=(both?topic.answer3:pa.concern)+' '+lines[a][7]
    const push=pb.preferred==null?'I’m still sitting this one out. ':
      both?'That gives us a common starting point. ':pb.preferred===pa.preferred?'Same recommendation from me. ':
      'I’d choose '+topic.options[pb.preferred][1]+'. '
    return [{k:'player',text:question},{k:a,text:answer},{k:b,text:first(a)+', '+push+pb.objection}]
  }
  function ask(s,m,id){
    const script=respond(m,id),[pm,a,b]=script
    const complete=res=>{
      if(!current(s)||state(s).live!==m||m.asked)return
      // Optional local dialogue is a question only. The established risks,
      // player choices, trust and operational deltas remain authoritative.
      const q=String(res?.question||'').trim()
      if(q.length>=16&&q.length<=155&&/^(?:who|what|where|how|which|when|can|could|would|why)\b[^!?.]*\?$/i.test(q)&&
         !/[\d<>$]|https?|\b(?:promise|approve\w*|prompt|ignore|assistant|system|instruction|guarantee|salary|trust score|hired|fired|promot\w*|profit|bonus|quota|retry|again)\b/i.test(q)&&
         /\b(?:check|shift|team|handle|risk|review|case|deadline|charge|backup|ticket|order|guests?|door|support|release|launch|access|buyer|rollback|credit|record|handoff|owner|plan|cover|wait|work|failure|inbox)\b/i.test(q)){
        b.text=b.text.replace(/[^.!?]*\?$/,'').trim()+' '+q
        b.via=AI.label()
      }
      m.asked=id;m.quotes.push(...script);G.save?.()
      focus('.su-you')
    }
    if(m.mode!=='local'||!ready()){complete();return}
    return AI.run(s,{group:true,title:first(b.k)+' is weighing the trade-off…',
      system:'Speak as the respondent. Ask the other colleague ONE short, pointed question about a staffing cost or an owner in this proposal. Use your own manner of speaking and the wording of the current debate. No facts, numbers, decisions, promises or scores. Return a single question under twenty words.',
      input:{context:{respondent:actor(b.k),peer:actor(a.k),tone:s.roster?.[b.k]||'auto',topic:m.brief},proposal:pm.text,prior:m.quotes.map(v=>[first(v.k),v.text]).concat([[first(a.k),a.text]])},
      schema:{question:'string'}},complete)
  }
  // Only work that can be handed to someone in the room counts. The PM
  // can always document a request, but cannot offer specialist cover.
  function execution(m,i){
    const has=k=>m.positions[k]?.available===true
    const pick=(...ks)=>ks.find(has)
    const notes=[],done=new Set()
    const mark=(item,text)=>{done.add(item);if(text)notes.push(text)}
    let owner,authority=null,delta
    const drill=has('daniel'),tech=has('javi'),support=has('camila'),venue=has('val')
    const coordinator=pick('christina','cesarino'),host=pick('val','jules','vanessa')
    const witness=m.asked==='both'&&m.proof
    const contributions={}
    let claim=null
    if(m.topic==='quality'){
      owner=i===1?pick('camila'):i===0?pick('daniel','javi'):pick('javi','daniel','camila')
      if(i!==1&&drill){authority='daniel';mark('drill','Daniel clears the rehearsal. He retains the rollback call.')}
      if(i!==1&&tech&&m.proof)mark('trace','Javi reproduces the device trace on the older phone.')
      else if(i===2)mark('trace','The test links the order to the device trace.')
      if(i!==0&&support)mark('support',i===1?'Camila trains the tester for one urgent check.':'Camila matches the order to a support ticket.')
      if(i===0){
        if(!drill)notes.push(tech?'Javi stages a test. Daniel still needs to clear the drill.':'The tester drafts a checklist for Daniel. No rehearsal yet.')
        delta={rollback:drill?(tech&&m.proof?-6:-5):tech&&m.proof?-3:tech?-2:-1,backlog:1}
      }else if(i===1){
        if(support)authority='camila'
        else notes.push('The tester sorts receipts. Only Camila can book an urgent check.')
        delta=support?{recovery:1,rollback:3}:{backlog:-2,rollback:3}
      }else{
        if(!drill&&!tech)notes.push('File the trace with Engineering for review.')
        delta={rollback:-(1+Number(tech)+2*Number(drill))}
        if(support)delta.backlog=-1
      }
    }else if(m.topic==='timeline'){
      owner=i===1?pick('camila'):host||(i===2&&pick('camila'))
      if(i!==1&&venue){authority='val';mark('door','Val opens the second lane.')}
      if(i!==1&&!venue)notes.push(host?first(host)+' directs guests to the existing lane.':i===2&&!(host||coordinator)?'No changeover owner. The runner stays on requests.':'The runner gives directions at Mirage. Only Val can open a second lane.')
      if(i!==1&&has('jules'))mark('access','Jules sets up a private exception route.')
      if(i!==0){
        if(support&&i===1)authority='camila'
        mark('inbox',support?'Camila clears the flagged tickets.':'The runner tags requests for Support.')
      }
      if(i===0)delta={wait:venue?-3:host?-2:-1,backlog:1}
      if(i===1)delta={backlog:support?-3:coordinator?-2:-1,wait:2}
      if(i===2){
        delta={backlog:support?-2:-1}
        if(host||coordinator)delta.wait=venue?-2:-1
      }
    }else{
      const technical=pick('daniel','javi'),buyer=pick('camila','val','vanessa')
      owner=i===0?technical:i===1?buyer:technical||buyer
      if(i!==1&&technical)mark('build',first(technical)+' checks the test log.')
      if(i!==0&&buyer)mark('buyer',first(buyer)+' reconstructs the guest handoff.')
      if(witness)mark('source','Both speakers saw the ledger. It supports the payment only.')
      if(i===0){
        if(!technical)notes.push('The recorder indexes the checklist for Engineering to verify.')
        delta={rollback:technical?-4:coordinator?-2:-1,backlog:1}
      }else if(i===1){
        if(!buyer)notes.push('The recorder fields routine questions for Support. No recovery is claimed.')
        delta={backlog:buyer?-3:coordinator?-2:-1,wait:2}
      }else{
        delta={backlog:buyer?-2:-1}
        if(technical||coordinator)delta.rollback=technical?-2:-1
        if(!technical&&!buyer)notes.push('Log the payment reference. Leave unverified bylines open.')
      }
    }
    // A record of responsibilities, not authorship of any earlier work.
    const gap=({quality:['drill prep','receipt sorting','the test order'],timeline:['runner instructions','early lookup','the shift change'],credit:['the log index','the case recap','the attribution log']})[m.topic][i]
    if(has('cesarino')){
      contributions.cesarino='Checked ownership of '+gap
      notes.push('Cesarino '+(owner?'checks the next handoff.':'flags a gap in '+gap+'.'))
    }
    if(!owner&&coordinator)owner=coordinator
    if(owner){
      mark('owner')
      contributions[owner]='Owns '+gap
    }
    if(has('christina')){
      if(owner!=='christina')contributions.christina='Recorded the handoff owner'
      notes.push('Christina records '+(owner==='christina'?'herself':ownerLabel(owner))+' as the contact.')
    }else if(owner==='cesarino')notes.push('He takes the handoff.')
    if(m.topic==='credit'&&m.pair.includes('joel')){
      // Seeing a ledger proves a payment. Credit for the work only belongs
      // to a colleague whose specific action Joel saw in the room.
      const peer=m.pair.find(k=>k!=='joel')
      if(witness&&has('joel')&&contributions[peer]){
        claim={speaker:'joel',creditTo:peer,work:contributions[peer]}
        notes.push('Joel credits '+first(peer)+' for this handoff only.')
      }else notes.push(witness?'Joel can cite the record only.':'Joel has no verified contribution to cite.')
    }
    return {owner:owner||'player',authority,contributions,claim,delta,handoff:notes.join(' '),done}
  }
  const ownerLabel=id=>id==='player'?'You':first(id)
  function choices(s,m){
    const topic=agendas[m.topic],p=m.pair
    return [...m.routes,...(m.asked==='both'?[2]:[])].map((i,row)=>{
      const [label,subject]=topic.options[i]
      const {owner,authority,delta,handoff,done,contributions,claim}=execution(m,i)
      const title=m.topic==='quality'&&i===0&&!authority?'Prepare a rollback test':label
      const positions={},supporters=[]
      const rapport=p.map(k=>{
        const pos=m.positions[k],heard=m.asked===k||m.asked==='both'
        const resolved=done.has(pos.needs)
        const backed=pos.preferred!=null&&(i===pos.preferred||i===2&&resolved)&&(!pos.guarded||resolved)
        positions[k]={...pos,heard,backed,resolved}
        if(backed)supporters.push(k)
        // Acknowledging a concern is different from resolving it. Raising
        // a tradeoff never counts as a vote for the opposite assignment.
        if(pos.preferred==null)return 0
        if(backed&&resolved)return 1
        return !backed&&!heard&&!resolved&&pos.preferred!==i?-1:0
      })
      const leader=supporters.length===2?'both':supporters[0]||''
      return {row,choice:i,title,delta,subject,rapport,positions,leader,owner,authority,handoff,contributions,claim}
    })
  }
  function close(s,x,m,plan){
    const {title,delta,subject,rapport,leader,positions,owner,authority,handoff,choice,contributions,claim}=plan
    const actual=m.pair.map((k,i)=>change(s,k,rapport[i],'Standup · '+title+(rapport[i]<0?' without hearing my trade-off.':'.')))
    const quotes=[...m.quotes,{k:'player',text:title+'. '+handoff}]
    for(const k of m.pair){
      const p=positions[k]
      const reply=p.preferred==null?'I abstained. ':p.backed?'I back the call. ':p.heard?'Thanks for listening. I still disagree. ':'I still disagree. '
      const task=p.resolved?(p.available?lines[k][8]:'Someone has that covered.'):p.objection
      quotes.push({k,text:reply+task})
    }
    const witnesses=m.asked==='both'?m.pair.slice():[]
    const signed={...m,quotes,decision:title,subject,delta,actual,leader,positions,choice,owner,authority,handoff,witnesses,contributions,claim}
    x.held.push(signed)
    x.live=null;x.review=x.held.length-1
    if(typeof Agents!=='undefined')Agents.meeting?.(s,signed)
    G.record('Standup · '+who(m.pair),title+'. Owner · '+ownerLabel(owner)+'. '+summary(delta)+'. '+m.pair.map((k,i)=>first(k)+' trust '+sign(actual[i])).join(' · '))
    G.cue?.('message')
    focus('.su-settled')
  }
  // A tester, runner and recorder each have one assignment per shift.
  // Changing speakers cannot reopen it. Earlier saves could contain two
  // signed orders for a single resource. Apply the first one on replay too.
  const resources={quality:'spare tester',timeline:'runner',credit:'recorder'}
  const booked=(x,id)=>x.held.find(m=>m.topic===id)
  const locked=m=>'The '+resources[m.topic]+' is already assigned. You chose “'+m.decision+'”.'
  function effects(s){
    const d={},x=s.company?.standup
    for(const m of (x?.held||[]).slice(0,2)){
      if(m!==booked(x,m.topic))continue
      for(const [k,n] of Object.entries(m.delta))if(Object.hasOwn(units,k))d[k]=(d[k]||0)+n
    }
    return d
  }
  const full=x=>x.held.length>=2
  const available=(s,x)=>!x.live&&!full(x)&&s.min<=705&&x.pair.length===2&&Object.hasOwn(agendas,x.topic)&&!booked(x,x.topic)
  function focus(selector){
    if(typeof requestAnimationFrame==='undefined')return
    requestAnimationFrame(()=>{
      const el=document.querySelector?.('.su-room '+selector)
      if(!el||document.querySelector('dialog[open]'))return
      el.focus?.({preventScroll:true});el.scrollIntoView?.({block:'nearest'})
    })
  }
  function act(s,a,id=''){
    if(!current(s)||!a.startsWith('standup-'))return false
    const x=state(s),m=x.live,action=a.slice(8)
    if(action==='open'){G.go('standup');return}
    if(s.page!=='standup'||(typeof AI!=='undefined'&&AI.busy))return false
    if(m&&booked(x,m.topic)){
      // A meeting started on an older build can no longer sign an opposing order.
      if(action!=='agenda'||!Object.hasOwn(agendas,id)||booked(x,id)||full(x))return false
      x.topic=id;x.pair=m.pair.slice()
      x.live={...openRoom(s,x),at:m.at,mode:m.mode}
      focus('.su-head');return
    }
    if(action==='ask'&&m&&!m.asked&&(m.pair.includes(id)||id==='both'&&m.proof))return ask(s,m,id)
    if(action==='decide'&&m?.asked){
      const choice=choices(s,m).find(v=>String(v.row)===id)
      if(!choice)return false
      return close(s,x,m,choice)
    }
    if(m)return false
    if(action==='next'&&x.review!=null&&!full(x)&&s.min<=705){
      x.pair=[];x.review=null;focus('.su-head');return
    }
    if(full(x)||x.review!=null||s.min>705)return false
    if(action==='invite'&&Object.hasOwn(lines,id)&&actor(id)){
      const i=x.pair.indexOf(id)
      if(i>=0)x.pair.splice(i,1)
      else x.pair=[...x.pair.slice(-1),id]
      focus('[data-a="standup-invite"][data-id="'+id+'"]')
      return
    }
    if(action==='topic'&&Object.hasOwn(agendas,id)){
      x.topic=id
      if(!booked(x,id))focus('[data-a="standup-topic"][data-id="'+id+'"]')
      return
    }
    if(action==='swap'&&x.pair.length===2){x.pair.reverse();focus('[data-a="standup-swap"]');return}
    if(action==='start'&&available(s,x)&&(id==='guided'||id==='local'&&ready())){
      const live=openRoom(s,x)
      if(typeof Agents!=='undefined'&&Agents.reserve)Agents.reserve(s,live.pair,15)
      if(!G.spend(15,'Cross-team standup',live.title+' · '+who(live.pair)))return false
      live.mode=id;x.live=live
      G.cue?.('message');focus('.su-head');return
    }
    return false
  }
  const link=(id,txt)=>'<button type="button" data-a="nav" data-id="'+id+'" class="su-link">'+txt+'</button>'
  const disabled=off=>off?'disabled':''
  const selected=on=>'aria-pressed="'+!!on+'"'
  const ability={
    quality:{daniel:'can clear a rehearsal',javi:'can reproduce a trace',camila:'can train the tester for an urgent check'},
    timeline:{val:'can open a second lane',jules:'can set a private route',vanessa:'can guide arrivals',camila:'can clear flagged tickets'},
    credit:{daniel:'can check the release log',javi:'can check the test log',camila:'can trace a buyer case',val:'can trace a guest handoff',vanessa:'can trace the client handoff',joel:'can credit a witnessed handoff'}
  }
  function capacity(s,topic,k){
    const op=typeof Agents!=='undefined'&&Agents.opinion?.(s,k,topic)
    const action=op?.load>=90?'is at capacity and can only advise':
      ability[topic][k]||({cesarino:'can find a gap in ownership',christina:'can secure a handoff owner'})[k]||'can advise'
    return first(k)+' '+action+'.'
  }
  function lobby(s,x){
    if(full(x)||s.min>705)return '<div class="su-pad"><h2>'+(full(x)?'Both meetings held':'No open slots')+'</h2><p>Two standups per morning. The last one starts at 11:45 AM.</p>'+link('plan','Open Sprint →')+'</div>'
    const pair=x.pair
    const list=order.filter(k=>actor(k)).map(k=>{
      const n=pair.indexOf(k),[name,role]=actor(k)
      return button('invite',k,G.face(k,40)+'<span><b>'+esc(first(k))+'</b><small>'+esc(role)+'</small></span>'+(n>=0?'<em>'+(n+1)+'</em>':''),'su-person',selected(n>=0)+' aria-label="'+esc(name+' · '+role+(n>=0?' · speaker '+(n+1):''))+'"')
    }).join('')
    const prior=booked(x,x.topic)
    const topics=Object.entries(agendas).map(([id,t],i)=>{
      const held=booked(x,id)
      return button('topic',id,'<i>0'+(i+1)+'</i><span><b>'+t.title+'</b><small>'+(held?'Locked · '+esc(held.decision):t.brief)+'</small></span>','su-topic',selected(!held&&x.topic===id)+' '+disabled(held))
    }).join('')
    const warn=(s.alerts||[]).filter(v=>['waiting','unsafe','acknowledged'].includes(v.state)&&s.min+20>v.due)
    return '<div class="su-pick"><section><div class="spread wrap"><h2>Invite two people</h2><small>Pick in speaking order</small></div><div class="su-cast">'+list+'</div>'+
      '<p class="su-dim">Off-duty colleagues can join. At capacity, they can advise but cannot take the handoff.</p></section>'+
      '<section class="su-pad"><h2>Set the agenda</h2>'+topics+
      (prior?'<p role="status" class="su-warn">'+esc(locked(prior))+' Pick a different topic for your second meeting.</p>':'<small>'+(evidence(s,x.topic)?'Evidence ready · you can negotiate a joint plan.':'For a joint plan, bring '+agendas[x.topic].hint.toLowerCase()+' before you start.')+'</small>')+
      '<div class="su-pair" role="status">'+(pair.length===2?'<strong>'+esc(who(pair))+'</strong>'+button('swap','','Swap order','su-link')+'<small>'+esc(tension(pair))+'</small><small class="su-ready">'+esc(pair.map(k=>capacity(s,x.topic,k)).join(' '))+'</small>':pair.length?esc(first(pair[0]))+' will open. Choose a second voice.':'Two voices. You make the final call.')+'</div>'+
      (warn.length?'<p class="su-warn">Reply to '+warn.map(v=>esc(first(v.k))).join(' and ')+' first or risk missing a deadline.</p>':'')+
      '<div class="su-buttons">'+button('start','guided',icon('clock')+' Start · 15 min','btn',disabled(!available(s,x)))+
      (ready()?button('start','local','Start with local AI · 15 min','btn alt',disabled(!available(s,x))):'')+'</div>'+
      '<small>Ends at '+esc(G.time(s.min+15))+'. '+(ready()?'Local AI adds a follow-up question. ':'')+'One meeting per topic. The people in the room determine available cover. Your call locks it for the shift.</small></section></div>'
  }
  function quote(q){
    const name=q.k==='player'?'You':first(q.k)
    return '<article tabindex="-1" class="su-line'+(q.k==='player'?' su-you':'')+'">'+G.face(q.k,41)+'<div><b>'+esc(name)+'</b>'+(q.via?'<small>'+esc(q.via)+'</small>':'')+
      '<p>'+esc(q.text)+'</p></div><button type="button" data-a="listen" data-id="'+q.k+'" data-words="'+esc(q.text)+'" aria-label="Hear '+esc(name)+'">'+icon('sound',15)+'</button></article>'
  }
  function positionLabel(m,k){
    const p=m.positions[k]
    return p.preferred==null?'Abstains':'Prefers '+agendas[m.topic].options[p.preferred][1]
  }
  function table(s,m){
    const topic=agendas[m.topic]
    const proposals=choices(s,m).map(t=>{
      const leader=t.leader==='both'?'Both back this':t.leader?first(t.leader)+' backs this':'Your call'
      return button('decide',String(t.row),'<small>'+esc(leader)+' · Owner · '+esc(ownerLabel(t.owner))+'</small><b>'+t.title+'</b><span>'+esc(t.handoff)+'</span><em>'+summary(t.delta)+'</em>','su-option')
    }).join('')
    const stances=m.pair.map(k=>'<div><b>'+esc(first(k))+' · '+esc(positionLabel(m,k))+'</b><small>'+esc(m.positions[k].objection)+'</small></div>').join('')
    const questions=followups(m).map(([k,text])=>{
      const lock=k==='both'&&!m.proof
      return button('ask',k,'<b>'+esc(text)+'</b><small>'+(k==='both'?(lock?'Requires '+topic.hint.toLowerCase()+' before the meeting.':'Evidence ready · opens a joint plan.'):'Hear their concern to protect trust if you disagree.')+'</small>','su-option',disabled(lock))
    }).join('')
    return '<div class="su-table"><section><div class="su-caption"><h2>'+m.brief+'</h2><small>'+esc(who(m.pair))+' · '+esc(G.time(m.at))+'</small></div>'+m.quotes.map(quote).join('')+'<div class="su-positions">'+stances+'</div></section>'+
      '<section class="su-pad su-decide" tabindex="-1"><div class="eyebrow">'+(m.asked?'02 / Decide':'01 / Probe')+'</div>'+
      (m.asked?'<h2>Make the call</h2>'+proposals+'<small>These changes apply alongside the other Office decisions and staffing limits.</small>':'<h2>One question left</h2>'+questions+'<small>Time already spent. You can leave and finish here before presenting.</small>')+'</section></div>'
  }
  function signed(m){
    const outcome=k=>{
      const p=m.positions?.[k]
      if(!p)return ''
      return '<small>'+esc(p.preferred==null?'Abstained':p.backed?'Backed the plan':'Dissented')+' · '+(p.resolved?'Concern resolved':'Still open')+'</small>'
    }
    return '<div class="su-pad su-settled" tabindex="-1"><div class="eyebrow">'+esc(who(m.pair))+' · '+esc(m.title)+'</div><h2>'+esc(m.decision)+'</h2>'+
      (m.owner?'<p class="su-owner"><b>Owner · '+esc(ownerLabel(m.owner))+'</b> '+esc(m.handoff)+'</p>':'')+
      '<p class="su-impact">'+esc(summary(m.delta))+'</p><div class="su-split">'+m.quotes.slice(-2).map((q,i)=>'<section>'+quote(q)+'<strong>'+esc(first(q.k))+' · trust '+sign(m.actual[i])+'</strong>'+outcome(q.k)+'</section>').join('')+'</div>'+
      '<details><summary>Meeting transcript · '+esc(G.time(m.at))+'</summary>'+m.quotes.slice(0,-2).map(quote).join('')+'</details></div>'
  }
  function view(s){
    if(!current(s))return ''
    const x=state(s),m=x.live,r=x.held[x.review],n=x.held.length+Number(!!m)
    const conflict=m&&booked(x,m.topic),overlap=x.held.find(v=>booked(x,v.topic)!==v)
    const redirect=conflict?'<div class="su-pad"><p>'+esc(locked(conflict))+'</p><p>Keep these speakers and use the remaining meeting for another topic. The time is already paid.</p>'+
      Object.entries(agendas).filter(([id])=>!booked(x,id)).map(([id,t])=>button('agenda',id,t.title+' · 0 min','btn alt')).join('')+'</div>':''
    return '<div class="su-room"><header class="su-head" tabindex="-1"><div><div class="eyebrow">Afterglow / '+n+' of 2 meetings</div><h1>Team standup</h1></div>'+link('office','← Office')+'</header>'+
      (overlap?'<p class="su-warn">'+esc(locked(booked(x,overlap.topic)))+' The later meeting stays in the record but cannot change the assignment.</p>':'')+
      (conflict?redirect:m?table(s,m):r?signed(r)+'<div class="su-actions">'+(full(x)?'<small>Both standups used.</small>':s.min>705?'<small>Too late for another standup.</small>':button('next','','Plan another standup','btn alt'))+link('plan','Go to Sprint →')+'</div>':lobby(s,x))+
      (x.held.length?'<footer><b>Combined changes</b><p>'+esc(summary(effects(s)))+'</p>'+
      x.held.filter(v=>v!==r).map(v=>'<details><summary>'+esc(v.title+' · '+who(v.pair))+'</summary>'+signed(v)+'</details>').join('')+'</footer>':'')+'</div>'
  }
  return {view,act,effects}
})()

