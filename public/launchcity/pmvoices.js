// Peer coaching is a read-only view of the player's notes, draft and debrief.
// It never reads the hidden case, grades a choice or spends a turn.
const PMVoices=(()=>{
  'use strict'
  const card=(advice,ask,tradeoff,principle)=>({advice,ask,tradeoff,principle})
  const voices={
    camila:{
      investigate:({buyer,e})=>card(
        buyer?'Take the buyer’s story in your notes. Mark the last thing they actually saw. Now tell me which part we guessed.':'Sit in on a buyer call with me or read a case in Customer support. Start with “What happened after you tapped Pay?”',
        e.ledger?'Which part of the buyer’s story could a payment record never tell you?':'What would you check before telling that buyer it’s safe to try again?',
        'One call can uncover real harm. A noisy inbox can also be the same person writing three times.',
        'Separate what a customer experienced from how often it happens.'),
      decide:({has})=>card(
        has('care')?'I see recovery on your board. Walk me through the first case so we know who gets that time.':'I’d make a case for recovery time. Ask Daniel who will still need help even if his change works perfectly.',
        'If I can return one call before doors open, who gets it and why?',
        'Every urgent call pulls someone off routine requests. Waiting can turn a routine case into an urgent one.',
        'Prioritize by the harm of waiting.'),
      deliver:({friday})=>card(
        friday?'Try your instructions on me. I’ll be the buyer at the rope, phone in hand, asking what happens to my money.':'Give Val and me the same instructions for a disputed order. Leave room for us to say we still need to check.',
        'What can I tell the buyer now, and when will they hear from us again?',
        'A quick reassurance calms the line. A second charge would take a lot longer to put right.',
        'Make the next contact as clear as the next action.'),
      review:({ops})=>card(
        ops.open>0?'We finished with '+ops.open+' charge '+(ops.open===1?'review':'reviews')+' pending. I want a name and a callback time for each buyer.':'Pick one case we’d call closed. Check that the buyer could actually use the ticket or understood the refund.',
        'What would count as resolved from the buyer’s side?',
        'Closing a ticket frees my queue. Following up can catch the people who simply gave up.',
        'Check recovery with the person who was affected.')
    },
    val:{
      investigate:({e})=>card(
        e.venue?'You’ve heard my side. Take it to Camila and ask what guests say when I’m out of earshot.':'Walk the entrance with me. Start a stopwatch when someone joins the line. Stop it where you think my job ends.',
        'Where would you stand to see people who leave before getting in?',
        'I can tell you what slows my hosts down. People who walk away rarely come back to explain why.',
        'Observe the whole journey, including people who leave.'),
      decide:({has})=>card(
        has('pilot')?'That guest list on your board still needs a human being. Tell Vanessa which post I’m supposed to move them from.':'Vanessa wants something she can sell. I want to hear what a host will do differently when the line gets long.',
        'What could we try for one night, and what would make me call it off?',
        'A separate line can move my regulars faster and leave everyone else with one less host.',
        'Test a small change and watch both queues.'),
      deliver:({friday})=>card(
        friday?'Music’s up. I can hear about twelve words. Give me the first instruction, then tell me who takes the odd case.':'Read the handoff to Vanessa as if she’s training my newest host. Ask her to repeat what she heard.',
        'If a guest and the list disagree, who makes the call and what happens to the line?',
        'Fast entry matters. One wrong refusal means a paying guest misses the show.',
        'Rehearse the exception with the person on duty.'),
      review:({ops})=>card(
        Number.isFinite(ops.wait)?'Friday’s wait was '+ops.wait+' minutes. Come back with Jules and ask who waited longer than that.':'Bring me a comparable Friday. Ask Jules which guests a stopwatch at the main door might miss.',
        'What would you compare before you ask me to staff this again?',
        'A shorter wait can come from a better process or a quieter night. Only one is worth paying for again.',
        'Compare similar nights before scaling a pilot.')
    },
    jules:{
      investigate:({e})=>card(
        e.venue?'You’ve got the owner’s perspective. I used to work a door. The person holding the list sees a different set of problems.':'Ask Val to walk you through check-in for a guest whose name differs from the booking. Then ask who helped design that check.',
        'Whose experience is missing, and how would you invite them to share it privately?',
        'The owner is easy to reach. Guests who felt exposed may never visit again.',
        'Include people who can’t safely complain in public.'),
      decide:({has})=>card(
        has('pilot')?'Before anyone prints that list, role-play a name mismatch with Val. I’ll play the guest with a whole queue listening.':'Take your top priority and try it with a guest who can’t use a phone at the door. Ask Val what staff could offer.',
        'What’s the least information a host needs to verify a booking discreetly?',
        'More details can speed up a search. They also give more strangers a look at someone’s private information.',
        'Collect and display only what the task requires.'),
      deliver:()=>card(
        'Put the fallback in the main briefing. I’d like a paid rehearsal with the crew before somebody volunteers them for extra work.',
        'How can a guest ask for help without announcing why in front of everyone?',
        'A separate help desk can protect privacy. A visibly different queue can also single someone out.',
        'Make the alternative easy to find and optional to use.'),
      review:({week})=>card(
        week.pilot?'Ask Val who had trouble with the separate list. Let staff describe patterns without giving us anyone’s name.':'Ask the crew for one moment when a guest had to explain something personal just to get in.',
        'Which outcome would tell you the change helped guests who needed extra support?',
        'Breaking results down can reveal exclusion. Very small groups can make people identifiable.',
        'Check for unequal outcomes while protecting privacy.')
    },
    alex:{
      investigate:({e})=>card(
        e.funnel?'I’d split that report by device. Compare the same group across both weeks before we fight over who gets the growth slide.':'Give me a fair comparison in Analytics. Pick a group of buyers and a time window before you look for a headline.',
        'If the mix of phones changed, how could the overall rate fool both of us?',
        'A broad number is stable. A smaller group can show a real problem much sooner, with more noise.',
        'Compare like groups over the same period.'),
      decide:({p})=>card(
        p.metric?'I’ll play rival PM. Give me a way to make your chosen measure look great while buyers have a worse week.':'I’d push for growth. Give me a measure Camila can use to challenge my win if it costs buyers too much.',
        'Which second number would make you reject an apparent win?',
        'One target focuses the team. A safety check limits how far we can push it.',
        'Pair the result you want with a limit on harm.'),
      deliver:({friday})=>card(
        friday?'I’d like to go bigger. Tell me what Val needs to see in the first few guests before you’ll even consider it.':'Want to share the pitch? Give me the forecast, keep the decision, and agree with me now on what would prove us wrong.',
        'What early signal would earn a wider release, and who can challenge it?',
        'A wider test teaches us faster and exposes more buyers if we guessed wrong.',
        'Set the conditions for expanding before launch.'),
      review:({goal})=>card(
        goal.kind==='tracking'?'Put paid orders beside recorded purchases. I want credit for growth, but Marcus will ask which line actually grew.':'I’ll make the best case for Growth. You bring a second explanation for the result and a way to test it.',
        'What would you expect to see next week if our change made no difference?',
        'Claiming a win early gets attention. Finding out why it worked makes it repeatable.',
        'Compare the result with what might have happened anyway.')
    },
    vanessa:{
      investigate:({e})=>card(
        e.sales?'You know what Mirage means to us. Now ask Val what a great Friday looks like without mentioning the feature.':'Ask me what was said on the sales call. Then ask Val what problem she was hoping we’d solve.',
        'Which words would you repeat back to Val to check you understood her?',
        'I can get a proposal in front of Val today. A second conversation may change what we offer.',
        'Distinguish the customer’s need from the feature they requested.'),
      decide:({vip})=>card(
        vip==='promised'?'You backed a date. Walk me through the next client call with Sofia in the room. What can we still stand behind?':'I need something concrete for Mirage. Take Daniel’s estimate to Sofia and come back with the smallest commitment we can keep.',
        'What exactly would Val be able to tell her staff after your call?',
        'Specifics keep the account warm. A date people build schedules around is expensive to change.',
        'Give a clear next step while approval is pending.'),
      deliver:({p})=>card(
        p.handoff?'Compare the message we sent with what’s on the calendar. If Val forwarded both, would her hosts hear the same plan?':'Try writing the sentence I can forward to Val unchanged. Read it again from the point of view of a host booking a shift.',
        'Which words could a client reasonably read as a launch promise?',
        'A warm, confident email helps me sell. Ambiguity leaves the client carrying our scheduling risk.',
        'Make scope, approval and the next update explicit.'),
      review:({week})=>card(
        week.pilot?'Before I pitch that test to another venue, ask Val which part depended on her particular crew.':'Let’s call Val before we send a victory email. Ask what she expected, what arrived and what still needs a date.',
        'What would earn the next commitment from Mirage?',
        'A tailored rescue protects one account. Promising it everywhere can take a crew we don’t have.',
        'Check that a commitment was met before repeating it.')
    },
    daniel:{
      investigate:({e})=>card(
        e.tech?'You have my device result. Ask Javi to challenge it with a second phone or use the payment records to check the scale.':'Give me a device, the last tap and what the buyer expected. Ask Javi which record would tell us where the failure started.',
        'How would you tell a failed purchase from a missing confirmation?',
        'I can reproduce one case quickly. Finding out how many buyers it affects takes another source.',
        'Use a test to find the mechanism and data to estimate scale.'),
      decide:({has,first})=>card(
        has('pay')&&has('count')?'You’ve listed two repairs. Walk me through the evidence for each before I take people off testing.':first==='triage'?'You’ve put triage first. Tell me what gets safer and who waits longer while we do it.':'Show me your first task. Now ask what I need to test before I can safely put it in front of buyers.',
        'If testing takes another day, which part of the plan moves?',
        'A shorter test gets relief to buyers sooner. A bad release can put the same team on emergency duty.',
        'Count testing and recovery time when sizing work.'),
      deliver:({friday})=>card(
        friday?'Read me the symptom at the door. Tell me how wide you think it goes and what evidence would change that call.':'Walk me through your stop rule. I need a signal I can actually observe while the change is live.',
        'What should keep working while we investigate the affected part?',
        'Stopping everything can prevent harm fast. It can also block buyers who were doing fine.',
        'Match the response to the scope of the failure.'),
      review:({ops})=>card(
        ops.bugs>0?'We still have urgent work open. Ask Javi which failure a rollback would leave untouched.':'Take the release timeline to Javi. Mark when we first could have spotted trouble and when we could act.',
        'Which step could we rehearse to shorten the next recovery?',
        'Extra rehearsal costs build time this week. It can buy precious minutes when the next change fails.',
        'Measure time to detect and recover as well as time to ship.')
    },
    marcus:{
      investigate:({e})=>card(
        e.ledger&&e.model?'You have the orders and the fee memo. Pick one sale and follow every dollar through a refund.':e.ledger?'Bring the payment record to Finance’s fee memo. Which part of the ticket price belongs to us?':'Before you price the problem, open Analytics and reconcile payments. Tell me what each record actually counts.',
        e.goal?'How would you connect a weekly mobile result to our quarterly goal without overstating it?':'Which figure would you trust enough to take to the board, and why?',
        'A fast estimate helps me plan. A misleading one can send the whole team after the wrong problem.',
        'Verify the source, unit and time period of a financial claim.'),
      decide:({e})=>card(
        e.model?'Use the fee memo to price a week of waiting. Show me what that assumes about refunds.':'Give me two ways to spend the same team time. Ask Vanessa what we risk at Mirage and Daniel what each option costs.',
        'Which assumption would reverse your ranking if it turned out wrong?',
        'Protecting existing fees is easier to estimate. A new bet may have more upside and less proof.',
        'Compare alternatives under the same assumptions.'),
      deliver:({e})=>card(
        e.ledger?'Start with the period covered by your payment records. Then give me the change in fees and what still needs checking.':'If the evidence is thin, give me a range or a time to verify it. I need to know what I can safely repeat.',
        'Which part of your update is measured, and which part is a forecast?',
        'A single figure is memorable. A range may be more honest when one assumption drives the forecast.',
        'Label estimates and specify when they will be verified.'),
      review:({goal})=>card(
        goal.kind==='checkout'&&Number.isFinite(goal.gapFees)?'The review shows a $'+goal.gapFees.toLocaleString('en-US')+' fee gap. I want to know what it would cost to close the next part of it.':'Walk me from the result in the review to the fees we earned. Tell me what would still matter even if fees stayed flat.',
        'What would make the next week of work worth funding?',
        'Restoring trustworthy records can be worth funding even when it earns no immediate fees.',
        'Price the next improvement against its cost and risk.')
    },
    javi:{
      investigate:({e})=>card(
        e.test?'Good, you’ve used the sandbox. Repeat the same taps on the other phone. Change one thing. Yes, one.':'Open Try Afterglow. Follow a single order from Pay to the wallet. Write down the first thing you didn’t expect.',
        'Which observation would prove your favorite explanation wrong?',
        'A clean reproduction takes patience. Changing three things at once makes for an exciting, useless afternoon.',
        'Change one variable at a time.'),
      decide:({has})=>card(
        has('pay')||has('count')?'Take the repair on your board. Write a test I can run on yesterday’s build and again after the change.':'Before you hand me a ticket marked “improve checkout,” ask Camila for one case we can replay.',
        'What should happen after one tap, and what should happen after a second?',
        'An exact test makes the work smaller. Pick too narrow a case and I can pass it while buyers still get stuck.',
        'Define success with an example and an edge case.'),
      deliver:()=>card(
        'Before anyone refreshes anything, capture the order reference and the sequence of taps. Daniel needs a trace he can replay.',
        'If the connection drops halfway through, what records would let us reconstruct the order?',
        'More logging helps me debug. Copying a buyer’s payment details into chat creates a second problem.',
        'Preserve a reproducible record without exposing private data.'),
      review:({week})=>card(
        week.duplicateCharges?'I’d replay two quick taps with the first response delayed. Make me prove how many payments that creates.':'Give me the strangest case from Friday. I’ll put coffee on the fact that our standard test never tried it.',
        'What test should fail on the old build before you trust the next one?',
        'Every new test adds upkeep. A test for a costly repeat failure earns its place.',
        'Turn an incident into a repeatable regression test.')
    },
    cesarino:{
      investigate:({e})=>card(
        e.roles||e.authority?'You’ve got the approval rules. Find the point where the person doing the work has to wait for someone else.':'Draw the path from Vanessa’s request to a host on duty. Ask Sofia where approval happens and Val who receives it.',
        'Which handoff could stop the whole plan even if every task is on time?',
        'Mapping every dependency takes all morning. I start with the ones that can stop the release.',
        'Identify dependencies before committing to a date.'),
      decide:({full})=>card(
        full?'Three priorities on the board. Now run them in order with Daniel and Val. Mark the first time two people need the same person.':'Beside each task, write who starts it and what they need in hand. I’ll check the dependencies if you own the order.',
        'Which task has to finish before another can even start?',
        'Parallel work looks faster until two teams need the same person at once.',
        'Check the sequence and the people, as well as the total effort.'),
      deliver:({friday})=>card(
        friday?'Draw a line at 8 PM. Put each person’s tasks on a timeline. Count only the checks that actually fit before that line.':'Ask the receiving team to repeat the handoff. I write down the owner, deadline and who takes over if nobody answers.',
        friday?'Who takes the next case if the first person is still busy at 8?':'What would the next team need to acknowledge before you call this handed over?',
        'A backup costs capacity. Without one, a late handoff can leave two teams waiting on each other.',
        'A handoff ends when someone accepts responsibility.'),
      review:({ops})=>card(
        ops.open>0?'Put the unfinished charge checks beside the original schedule. Mark where the first estimate slipped.':'Take Friday’s timeline and circle one wait between teams. Ask the person on the receiving end when they were actually ready.',
        'Which delay could we remove by changing the order of the work?',
        'Extra staff can absorb a delay. A better sequence might prevent the same delay every week.',
        'Trace delays to their first dependency.')
    },
    christina:{
      investigate:({met})=>card(
        met?'Back to that standup. Whose concern almost got lost while the rest of us were busy being brilliant?':'Put two people with different stakes in a standup. Let each describe the problem before anybody pitches a fix.',
        'Who has a reason to disagree with you, and what will you ask them?',
        'A fast vote feels efficient. You may spend Friday rediscovering the objection nobody had time to finish.',
        'Invite dissent while the plan can still change.'),
      decide:({full})=>card(
        full?'Lovely, three priorities. Now Vanessa walks in with one “tiny favor.” Practice the part where you take something off the board.':'Give every “quick addition” a real estimate. Then let Daniel tell the room which test would lose that time.',
        'How would you say no while still taking the request seriously?',
        'Keeping room for surprises means less planned work. Filling every day makes every surprise a crisis.',
        'Name the work a new request would displace.'),
      deliver:()=>card(
        'Call a two-minute huddle. First person to say “we’re aligned” gets to explain who’s doing what. Start with the blocker.',
        'What decision can you make right now that lets someone get back to work?',
        'A huddle can clear a blocker. Pulling the whole crew into it can create three more.',
        'Bring together only the people needed to unblock the work.'),
      review:({ops})=>card(
        ops.kept===false?'There’s a promise we didn’t keep. Give the person who counted on it the first word in the retro.':'Retrospective rule. One thing to keep, one thing to change, one person willing to try it. My mug can hold the rest of the suggestions.',
        'What will the team do differently next Monday, and how will we notice?',
        'An honest review takes time. A list of twelve improvements usually changes absolutely nothing.',
        'End the retrospective with one owned experiment.')
    },
    joel:{
      investigate:({e})=>card(
        e.funnel?'Give me two headlines that fit that same chart. Now find the record that would force me to retire one of them.':'I can make quite a pitch out of a single complaint. Ask Camila what she’d need to hear before she’d call it a pattern.',
        'What is the strongest competing explanation for the problem?',
        'A vivid story buys attention. It also makes the first explanation surprisingly hard to shake.',
        'Test a competing explanation before settling on a story.'),
      decide:({e})=>card(
        e.venue?'I’d put the Mirage opportunity up front. Convince me another use of those days creates more value, or sharpen my pitch.':'Pitch me the best plan you decided against. If you can’t make it sound tempting, you may have skipped the real choice.',
        'Which customer wins under your plan, and who has to wait?',
        'A high-profile partner can open doors. A broad repair can help quieter customers across every venue.',
        'Explain who benefits and what you give up.'),
      deliver:()=>card(
        'You get the opening slide if you can land this in one breath. Give Marcus a recommendation, one fact and the decision you need.',
        'What detail belongs in the opening because leaving it out would change the decision?',
        'A short pitch gets remembered. A missing caveat can turn the headline into a promise.',
        'Lead with the decision and the evidence that changes it.'),
      review:({goal})=>card(
        goal.met===false?'I could make the progress sound glorious. You tell me how to put the remaining gap on the same slide.':'Give the person who found the evidence their name on the slide. Yes, even if that leaves me with the closing line.',
        'What would you tell the board you got wrong, and what changes because of it?',
        'A polished story wins the room today. A transparent correction earns another hearing tomorrow.',
        'Explain what changed your mind and credit the source.')
    },
    sofia:{
      investigate:({e,buyer})=>card(
        e.ledger&&buyer?'You have a payment record and a buyer’s account. Tell me what each one establishes and where you still have to guess.':buyer?'You’ve heard a buyer’s experience. Which independent record would tell you how far the problem reaches?':'Start with one person struggling to do something. Ask Camila what happened and Daniel how he’d check the explanation.',
        'Finish this sentence in your own words. Who is struggling to do what, and how do you know?',
        'Another source may change your mind. Every conversation also uses time you could spend acting on what you know.',
        'Frame the problem before proposing a solution.'),
      decide:({p,full})=>card(
        full?'Read me your priorities in order. Then defend the first thing you left out as if its owner were sitting here.':'Start with the outcome you want on Friday. Work backward to the smallest set of tasks that could move it.',
        p.metric?'If your chosen number improves, how will we know buyers are better off?':'What would you measure on Friday to decide whether this was worth doing?',
        'Protecting buyers now can delay learning. Taking time to learn can prevent a week of work on the wrong problem.',
        'Connect each priority to an outcome you can check.'),
      deliver:({friday})=>card(
        friday?'Say the call out loud to Val. Give her one action she can take now, then tell me how we’ll know if it worked.':'Speak as the PM. Say what you recommend, where you need approval and when you’ll bring the next update.',
        'What new information would make you change course, and who needs to hear it first?',
        'Acting early limits some risks. A reversible first step leaves room to respond as evidence changes.',
        'Make a decision and set a point to reconsider it.'),
      review:({goal})=>card(
        goal.met===false?'You can make a thoughtful call and still miss the target. Put the gap next to the decision you made with Monday’s evidence.':goal.met?'You hit the product target. Now show me who benefited and what risk we still carry.':'Separate the quality of your decision from the result you got. Walk me through what you knew at the time.',
        'What would you do again with the same evidence, and what would you change next week?',
        'Judging only by results rewards lucky guesses. Judging only the process lets us ignore harm.',
        'Review both the reasoning and the outcome.')
    }
  }
  function get(s,k,stage){
    const voice=Object.hasOwn(voices,k)?voices[k]:voices.sofia
    const choose=Object.hasOwn(voice,stage)?voice[stage]:voice.investigate
    const e=s?.ev||{},p=s?.plan||{}
    const order=(p.order||[]).map(id=>p.custom?.[id]?.effect||id)
    // Saved results are available only after the player has dispatched Friday's team.
    const week=s?.phase==='done'?s.weekHandoff||{}:{}
    return choose({
      e,p,buyer:!!(e.customer||e.tickets),vip:s?.vip,
      has:id=>order.includes(id),first:order[0],full:order.length>=3,
      met:s?.company?.standup?.held?.some(m=>m.pair?.includes(k)),
      friday:s?.phase==='friday',week,ops:week.operations||{},goal:week.goal||{}
    })
  }
  return {get}
})()
