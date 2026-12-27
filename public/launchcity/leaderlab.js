// Every board packet is fixed when the week opens. Its four witnesses describe
// the operating constraints. A separate, executable model tests the PM's plan.
const LeaderLab=(()=>{
'use strict'
const chars=['trust','quality','growth','morale']
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b)
const source=(k,label,text)=>({k,label,text})
// A defended choice, a partial response and a damaging one. Some decisions
// reverse between packets, so the PM has to read this week's records.
const turn=(k,title,prompt,hint,key,good,partial,bad,flip=false)=>{
 const ordered=flip?[bad,partial,good]:[good,partial,bad]
 return {k,title,prompt,hint,options:ordered.map(([label,why,who],i)=>{
  const sign=1-i,effects={[key]:[4,0,-6][i],cash:[180,-90,-460][i]}
  if(sign)effects[sign===1?'ally':'oppose']=who||k
  return {label,why,score:2-i,effects}
 })}
}
function growth(b){
 return {
 title:b?'The second ticket':'The price of a full house',place:'Sol Bay · Growth floor',sponsor:'alex',
 artifact:'Experiment readout and rollout criteria',
 opening:b?'Nightline promised a free second night. Joel wants to match it before the weekend. Rina sold out Friday, then saw the same fans queue at a rival venue on Saturday. What happened between those two visits?':'Nightline cut its fees. Lola filled Seabird Theatre but her payout shrank. Joel calls it a volume win and wants the pricing assistant to match every offer tonight. Marcus will freeze the experiment if we cannot reconcile the receipts.',
 objective:b?'Win repeat visits without buying a second order from people who already return.':'Decide whether AI pricing actually improves the value of a sold seat. Protect offers already in market.',
 sources:[
  source('camila','Fan diaries',b?'“It said sold out on the original show page. I didn’t know Rina moved upstairs.” Seventeen of 20 callers couldn’t find their host’s next set. Three mentioned price. Callers may be unusually frustrated.':'Lola advertised $30 and honored a $3 partner code. The assistant took off another $2. The buyer paid $25. Her agreement permits exactly one discount.'),
  source('javi','Assignment log',b?'Returning fans change rooms and devices. We can identify each fan consistently by signed-in account. Two fan accounts never share a ticket.':'Every fan in a room sees one public board price. A promoter runs several rooms and can change prices across all of them from one console.'),
  source('daniel','Shadow run',b?'Following Rina on a receipt can move her next set up in the recommendation assistant. It cannot change a ticket price. We rehearsed opt-in, the control group and the switch that restores the old order.':'Five of 100 test orders stacked the assistant discount on a live promotion. The assistant cannot see codes created by a promoter.'),
  source('marcus','Investment memo',b?'Track 30-day return check-ins by invitation, including no-shows. Require $190 incremental net after media and rewards, 5 percentage points of lift and 160 fans per arm. One purchase may earn at most one reward.':'Count net proceeds after offers and service costs across every seat, even partner holds. Require $140 incremental net after media, 5 percentage points of lift, 160 seats per arm and zero stacked offers.')
 ],
 stages:[
  turn('alex','Choose a lever',b?'I have funding for one test. What should I put in the invite?':'Joel wants to match every public discount. Where do we spend the first engineering day?',
   'Separate what the customer reports from what the rival advertises.','growth',
   b?['Test host follows on the receipt.','The interviews point to a discovery gap after the first show.','camila']:['Check promotion conflicts before changing a price.','A fee cut would mask the loss on stacked orders.','javi'],
   [b?'Survey fans who skipped the second show.':'Interview promoters about their payout goals.','More detail could help, but you passed up a reversible way to test the current signal.'],
   b?['Test a free companion pass for regulars.','The giveaway subsidized regular attendees and left host discovery unchanged.','marcus']:['Cut our fee for low-margin performances.','A lower fee pays the promoter out of our pocket. The order still receives both discounts.','marcus']),
  turn('javi','Design the split','Pick a randomization unit. Please don’t make me build three versions of the same dashboard.',
   'Who could see both experiences or move a price for both groups?','quality',
   ['Assign each fan once across rooms.','A stable account keeps the same fan in the same experience.','daniel'],
   ['Alternate weeks at the same sites.','The crowd changes with the lineup. Time and treatment would move together.'],
   ['Randomize whole promoter accounts.','Shared prices and multi-room edits stay inside one test group.','val'],!b),
  turn('vanessa','Set release authority',b?'Our recommendation assistant can move followed hosts higher in the feed. The ads are booked. What can Sales promise?':'The pricing assistant can adjust live offers. The ads are booked. What can Sales promise?',
   'Which controls were proven in a rehearsal?','trust',
   ['Ask organizers to approve each suggestion.','A preview gives an organizer a chance to catch a hidden promotion.','val'],
   ['Keep the feature in a staff-only rehearsal.','No one is harmed, but the team cannot estimate real audience response.'],
   ['Automate suggestions in the opt-in group.','Only ordering changes. The cohort, controls and a stop switch are in place.','daniel'],b),
  turn('marcus','Defend the result','Which number should I take to the board as our primary test outcome?',
   'Count the eligible population, including people who did nothing.','growth',
   b?['Net return-visit contribution per invited fan.','A checked-in second visit carries value only after the subsidy is deducted.']:['Net proceeds per available seat.','Capacity, unsold seats and servicing costs remain in the calculation.'],
   ['Paid orders per eligible visitor.','Useful for demand, but a busy room can lose money.'],
   ['Net proceeds per completed order.','The order denominator hides people who never bought and seats we never filled.'])
 ],
 success:'The board can distinguish incremental returns from the orders we were already going to get. Alex can defend a repeat test.',
 failure:'The headline result cannot explain whether the new audience paid for the campaign.'
 }
}
function people(b){
 return {
 title:b?'The rescue shift':'The missing handoff',place:'Mirage · Operations annex',sponsor:'christina',
 artifact:'Staffing plan and performance calibration',
 opening:b?'Two crews each refunded the same twelve orders. One host has volunteered for a third late shift because she thinks this was her fault. The client wants one name before doors open.':'Javi put Cesarino’s missed deadlines on the team screen. Cesarino quietly sent me seven conflicting sign-off requests. He’s covering tonight too. My retro is in twenty minutes. Can we talk to him first?',
 objective:b?'Restore client service, cover the evening shift and agree on fair credit for the recovery.':'Find the bottleneck, coach fairly and staff a recovery that can survive another absence.',
 sources:[
  source('cesarino','Shift record',b?'“I approved my queue, then the night lead approved theirs. Neither of us could see the other.” Two teams have independent refund consoles. The client needs one decision today. We have a tested queue with one named incident lead and a shared order lock.':'“The approvals keep landing at the same time. I can do one review properly or seven badly.” The release grew from one site to seven. One coordinator handles all seven sign-offs. No trained backup could take a second one.'),
  source('christina','Working agreement',b?'Both crews completed a shared-queue drill yesterday. The evening duty lead has the right permissions. The written agreement requires the incident lead to approve exceptions.':'The seven sites share two independent regional queues. Each queue already enforces one owner per order. Centralizing them would break each site’s staffed response deadline.'),
  source('sofia','Hiring panel',b?'The outage lead needs to train four agents. Marisol identifies duplicates and teaches the correction in a live drill. Theo spots more errors but cannot explain the correction.':'The overnight analyst works solo. Theo reconciles every exception in the sample. Marisol misses two. Both pass the required handoff exercise.'),
  source('camila','Calibration notes',b?'The person who designed the recovery trained both teams. The person who approved the live reversal documented a missed step and corrected it. Both contributions were observed.':'Each supervisor graded only their own site. No one observed candidates under the same conditions. One lead worked twice the load.')
 ],
 stages:[
  turn('daniel','Contain the incident','Someone volunteered to skip a break. I said no. We can still make one change before the next wave. Which one?',
   'Check which team controls the same scarce resource.','quality',
   b?['Route refunds through the locked queue.','One order can be claimed only once. The second agent sees the existing resolution.']:['Cross-train a second sign-off coordinator.','Additional coverage addresses the seven-site bottleneck without taking away local ownership.','cesarino'],
   ['Pair the leads for a joint audit after close.','Late review finds errors after the customer experiences them.'],
   b?['Ask each team to reconcile its own console.','Neither can see the other claim.','camila']:['Reserve a longer block with the same coordinator.','A bigger queue still has a single point of failure.','cesarino']),
  turn('christina','Name the decision owner','Cesarino and I used to date. Now the room thinks this disagreement is personal. Can you get us back to the operating agreement? Who gets the final call?',
   'Our history is irrelevant. Use the permissions and scope in the agreement.','morale',
   ['Keep local owners and a defined escalation.','Site owners retain their response windows and a backup can step in.','cesarino'],
   ['Require a joint sign-off from both leads.','A joint signature avoids unilateral action but doubles the wait on routine work.'],
   ['Delegate exceptions to one incident lead.','The rehearsed queue has an authorized exception owner.','camila'],b),
  turn('sofia','Make a hiring recommendation','Both finalists qualify. The role has one non-negotiable skill. Who should get the paid trial offer?',
   'Compare work samples against the specific job.','quality',
   ['Offer Theo the trial for independent accuracy.','The solo shift requires a complete reconciliation and Theo demonstrated it.'],
   ['Ask a second panel to interview both finalists.','Another conversation adds little evidence about the shift.'],
   ['Offer Marisol the trial for teaching under pressure.','Four trainees need a lead who can show the recovery, then verify it.'],b),
  turn('joel','Calibrate promotions','I can announce the promotions at tomorrow’s all-hands. Or you can give people the reasoning privately first. How should we weigh the evidence?',
   'What evidence could a candidate inspect if they challenged this decision?','morale',
   ['Explain the delay privately. Run one common task.','Different loads and different assessors make the current ranking unreliable.','sofia'],
   ['Share provisional ranks privately for comment.','An early ranking anchors the panel before it checks the work.'],
   ['Credit each observed role. Explain scores privately.','The observed work supports separate credit for design, training and incident response.','camila'],b)
 ],
 success:'The evening crew has an owner, backup and fair record of who made the recovery possible.',
 failure:'The handoff still depends on heroics. Staff question whether the next promotion will reward the actual work.'
 }
}
function portfolio(b){
 return {
 title:b?'The succession clause':'A division on borrowed time',place:'Afterglow · Investment committee',sponsor:'marcus',
 artifact:'Quarterly portfolio and sunset plan',
 opening:b?'Our biggest promoter is taking three partners onto one ticket feed. Vanessa has one quarter to save the contract. Joel promised a regional launch using the same engineers. Which promise can we afford?':'Jules found a youth club still checking in its audience offline. Joel says shutting down the old scanner would free two engineers for an unsigned partner deal. The stadium penalty clock is already ticking.',
 objective:'Fund one growth bet, maintain the promised service and decide what to close.',
 sources:[
  source('vanessa','Renewal rider',b?'The largest contract renews only if a verified ticket can be transferred into the new partner feed. No uptime increase is requested.':'All stadium agreements pay a penalty if entry verification goes down for more than five minutes. The proposed partner feed has no signed buyer.'),
  source('jules','Legacy use',b?'All 22 organizers have signed for the replacement. No scans in eight weeks. The export and restore tests passed.':'One youth venue uses the old scanner offline at every show. The replacement cannot yet work without a network. No other venue still uses it.'),
  source('daniel','Release calendar',b?'Three partners must switch on the same timestamp to prevent duplicate ticket claims. Their joint rollback drill passed yesterday.':'Partners store independent lists. Two of the four hosts passed a rollback rehearsal. The others have no trained cover until next month.'),
  source('alex','Forecast',b?'Finance estimates $5.1m in contribution over the three-year renewal. Retained transfers carry value. Trial activations earn nothing. The four-person engineering team cannot promise a second launch window.':'A second entry lane avoids an estimated $4.2m of penalties over three years. Median entry time is fine. The losses come from brief outages that close both gates at once.')
 ],
 stages:[
  turn('joel','Name the protected outcome','Which outcome takes priority if I have to loan engineers from another roadmap?',
   'Look for a signed obligation before a promising pipeline.','trust',
   ['Protect continuous entry verification.','The enforceable five-minute deadline puts the existing contracts at risk.','val'],
   ['Run a short discovery sprint with both leads.','A short comparison helps prioritization but defers the signed obligation.'],
   ['Prioritize verified partner transfers.','A renewal turns on whether an active ticket can move without a duplicate.','vanessa'],b),
  turn('jules','Set the retirement date','Legacy support ties up two people every Friday. What happens next month?',
   'Who still relies on a capability the replacement lacks?','quality',
   ['Close the service after a final export check.','All customers migrated and the team has restored a test export.'],
   ['Keep the network on a one-quarter retainer.','Continuity is covered, but almost all of that capacity sits unused.'],
   ['Cover one offline site. Retest on May 15.','The remaining venue keeps its offline entrance until the May 15 rehearsal passes.'],!b),
  turn('daniel','Decide the rollout','I have one evening maintenance window. How do we use it?',
   'Check whether two different versions can operate safely at once.','quality',
   ['Pilot with the hosts who can roll back.','Independent lists allow a smaller, reversible trial.'],
   ['Rehearse internally and delay the release.','A dry run cuts risk but consumes a window the trained hosts could use.'],
   ['Switch all participating hosts in one window.','A coordinated cutover keeps ticket ownership consistent. The rehearsal proves a way back.'],b),
  turn('marcus','Set the board checkpoint','If this division asks for a second quarter, what will justify it?',
   'The metric should move for the reason you approved the spend.','growth',
   b?['Retained contribution from verified transfers.','A profitable renewal is the outcome at risk.']:['Penalty dollars and outages over five minutes per show.','This tracks both the operating failure and its financial impact.'],
   ['Successful scans per active venue.','Traffic can change independently of reliability or renewal value.'],
   ['Engineering cost per feature released.','A completed project can leave the contract at risk.'])
 ],
 success:'The committee can see the trade-off it bought and when to revisit the investment.',
 failure:'A polished roadmap still leaves a contract or a customer uncovered.'
 }
}
function expansion(b){
 return {
 title:b?'Two signatures in Lisbon':'The rights to the island',place:b?'Lisbon · Partner offices':'Isla Verde · Promoter exchange',sponsor:'vanessa',
 artifact:'Market entry and acquisition memo',
 opening:b?'Ana runs the ferry-terminal shows and the downtown rooms in Lisbon. She wants a signed plan by Friday, five days before soundcheck. Joel wants to buy her network before Nightline lands. Ana asks whether she could even open the doors afterward.':'The last ferry carries the crews for six island venues. Founder Luis wants a deposit today. Javi says the old ticket desk goes dark in 30 days. Would we still have a working business on day 31?',
 objective:'Choose a deal structure and show how we protect both the downside and the local operator.',
 sources:[
  source('cesarino','Rights schedule',b?'Ana’s venue network can license our service this week under a fictional partner agreement. Its concession terminates upon a change of control. The replacement permit in her contract takes twelve months.':'Venue agreements transfer only with a purchase of the distributor itself. All six venues signed consents effective at closing. A reseller license would exclude all six venues.'),
  source('marcus','Verified earnings',b?'We pay Ana for distribution access. Twelve months of contracted host fees total $450k at full service. Unserved bookings earn credits. The headline four-year estimate assumes three unsigned renewals.':'Luis claims $1,200k in annual receipts. The bank ledger includes a one-time $160k festival grant. The balance is recurring admission revenue. He accepts a premium tied to renewal.'),
  source('jules','Host council',b?'Ana has paid Portuguese-language shifts at the ferry terminal on day 2 and downtown on day 4. The single central session misses everyone covering the crossing. Pilot on day 5.':'The ferry brings all six crews together on day 18, their only paid training day. They requested a joint gate rehearsal. High season starts on day 21.'),
  source('daniel','System boundary',b?'Partner credentials are valid only inside the partner system. We rehearsed a limited transfer using anonymous claim codes. Full account sharing has no approval. Retest codes on day 1.':'Both companies approved a joint account migration. The distributor stops operating its sign-in service this month. Copy on day 12. Restore from a rehearsed read-only export if needed.')
 ],
 stages:[
  turn('vanessa','Choose your mandate','What am I authorized to negotiate this afternoon?',
   'Which legal entity can keep operating after the deal?','growth',
   ['Acquire the operator subject to the consents.','The six agreements stay with the operator. A license would leave those venues behind.'],
   ['Reserve exclusivity through next quarter.','The seasonal launch window closes before the exclusivity review.'],
   ['License the service to the local operator.','The operator keeps its concession and can begin the pilot.'],b),
  turn('marcus','Price the risk','The local operator wants future growth included in today’s price. What do we underwrite?',
   'Which revenue has already been earned or contracted?','growth',
   b?['Value the guarantee and pay more on renewal.','Years two through four depend on a renewal decision.']:['Exclude the subsidy and defer the renewal premium.','The earn-out gives the seller upside without treating the grant as permanent.'],
   ['Apply a fixed discount to the headline figure.','A smaller number still mixes dependable fees and speculative value.'],
   ['Pay a guaranteed premium for exclusivity.','The buyer takes the entire renewal risk.']),
  turn('christina','Plan the integration','How do we bring local crews into the operating model?',
   'Match the training format to actual staffed hours.','morale',
   ['Run a joint rehearsal on the common paid day.','The crews have a shared window and want to practice the same handoff.','jules'],
   ['Send translated playbooks with a knowledge check.','The material helps, but the actual handoff still has no rehearsal.'],
   ['Pay local leads to hold separate shift drills.','Local scheduling covers the workers who would miss the central session.','jules'],b),
  turn('javi','Draw the boundary','Which integration can I promise to maintain after the first month?',
   'Consider both permissions and the date a dependency disappears.','quality',
   ['Migrate the approved accounts with rollback.','The existing identity service will close. A rehearsed restoration gives us a fallback.'],
   ['Use a supervised list until renewal.','It keeps the doors open at the cost of repeated manual reconciliation.'],
   ['Pass claim codes across the partner boundary.','Only anonymous codes have been approved or tested.'],b)
 ],
 success:'The local operator can trade under the agreement, and the downside has a price.',
 failure:'The deal assumes rights, earnings or operating capacity that the company cannot count on.'
 }
}
function recovery(b){
 return {
 title:b?'The short bridge':'Six months of oxygen',place:'Sol Bay · Emergency board',sponsor:'marcus',
 artifact:'Board recovery plan and runway model',
 opening:b?'Marcus brought the bank letter to soundcheck. Payroll clears first. A signed $800k settlement arrives at the end of month six. Joel wants to spend the repayment reserve on another launch. What if the wire arrives a week late?':'Our biggest promoter walked away. Joel has two warm leads, neither signed. The settlement team saw an expansion freeze on a leaked slide. What do we commit to if the seats stay empty for six months?',
 objective:'Keep six months of runway, protect the core service and establish a decision the board can revisit.',
 sources:[
  source('vanessa','Collections register',b?'An undisputed settlement is contractually due at the end of month six. It covers the bridge repayment and interest. The bank has approved $600k now against $660k due at month six. For a $15k signing fee the lender will wait up to 30 days for the wire.':'Two possible replacement promoters asked for quotes. Neither signed. Contracted receipts are required to borrow. A month-three $40k service deposit is returned in month five.'),
  source('camila','Customer impact',b?'The queue is clear and the core gates are healthy. A faulty recommendation affected only guests in three test rooms. All three operators can message them directly today.':'All partner dashboards showed the same stale settlement total this morning. We know the affected period but cannot identify who viewed it. Ticket sales are healthy.'),
  source('christina','People review',b?'“I can cover gates for six months, provided we agree a return date.” The training squad is underused. Everyone in that squad holds a current gate certificate and has already opted into a temporary rotation.':'Contractors on an uncommitted expansion renew just before month one. Pause now and keep their re-entry option. The only trained settlement operators are already at minimum coverage. Central support cannot replace them.'),
  source('sofia','Decision rights',b?'Under the bridge, any change to the repayment reserve requires lender consent before the board can vote. Operating releases remain delegated.':'The board delegates ordinary releases to the CPO but retains all spending above the approved envelope. No external approval is required.')
 ],
 stages:[
  turn('marcus','Choose the recovery path','The next payroll is already scheduled. What should the board act on first?',
   'Separate a timing problem from a permanent loss of income.','growth',
   ['Close the gap with a lower operating base.','There is no signed revenue to borrow against. Resetting spend addresses the underlying gap.'],
   ['Freeze purchases until the month-two forecast.','This buys review time but leaves the rest of the cash gap untouched.'],
   ['Bridge against the contracted settlement.','A signed receipt and an approved facility cover the timing mismatch.'],b),
  turn('camila','Talk to the affected people','The status page is green. Support just had another call. Who needs an explanation and the next update time today?',
   'How accurately can you identify everyone affected?','trust',
   ['Notify all partners with the affected window.','A broad notice reaches viewers the dashboard log cannot identify.'],
   ['Send preliminary guidance to account managers.','It prepares the team but leaves customers waiting for an answer.'],
   [b?'Contact the three reporting rooms directly.':'Contact only operators who complained.','The affected group is known and the operators can reach everyone today.'],b),
  turn('christina','Protect the core','People heard about this through a leaked slide. After a private check-in, which change can I actually promise?',
   'Which work is optional? Who is trained to move today?','morale',
   ['Pause the expansion contracts at renewal.','The expansion has no commitment. Retaining trained operators protects settlement coverage.','cesarino'],
   ['Freeze all hiring until the next vote.','Future hiring slows, but current coverage and burn remain unresolved.'],
   [b?'Rotate the trained volunteers onto the gates.':'Rotate central support into settlement shifts.','The rotation is staffed, voluntary and protects service.','jules'],b),
  turn('joel','Clarify the vote',b?'I’d like to move repayment reserves into a launch outside the spending envelope. If we accept the proposed recovery path, who must authorize the change?':'A new promoter wants a launch beyond the approved spending envelope. Who can authorize it?',
   'Look up the specific restriction on the funds.','trust',
   ['Take the exception directly to the board.','The board owns new spending and no outside consent is required.','marcus'],
   ['Ask Finance to prepare an exception analysis.','Finance can price the risk but cannot authorize the transfer.'],
   ['Obtain lender consent before a board vote.','The repayment reserve cannot move until the lender consents.','marcus'],b)
 ],
 success:'The board has a funded recovery and staff know what triggers another vote.',
 failure:'The recovery plan leaves a gap in cash, authority or customer communication.'
 }
}
function legacy(b){
 return {
 title:b?'The rooms we almost lost':'A company of your own',place:'Sol Bay · Founders’ council',sponsor:'sofia',
 artifact:'Company charter and first-year capital plan',
 opening:b?'Eight neighborhood hosts put their contracts on Sofia’s desk. “If you own my box office, I’m out,” says the smallest room. Lead the new pass at Afterglow or start Daybreak Works. What will your signature protect?':'The tour goes on sale in 30 days. One rural stop just failed rehearsal. Sofia offers you the CEO chair. The artists invite you to leave and build Daybreak Works instead. Either way, one operator has to answer the phone on sale day.',
 objective:b?'Keep small venues independent while proving a viable membership business.':'Back a new touring service without promising what the company cannot deliver.',
 sources:[
  source('val','First customers',b?'Eight community venues signed conditional monthly commitments. Each must keep its own box office. None agreed to exclusive ticketing. The feature they share is a joint membership pass.':'Two touring partners will prepay for a single staffed box office across all stops. Their deposits remain restricted for refunds until the tour ends. Their contract requires one accountable operator. They declined separate memberships.'),
  source('javi','Asset register',b?'The customer roster belongs to each venue. We can issue membership tokens without copying those lists. No venue approved a central database.':'Artists granted this operating entity a new, portable license to publish tour stops. The existing Afterglow catalog and its subscriber list are excluded.'),
  source('marcus','Investor minute',b?'The investors have committed funds on condition that host representatives hold a veto on venue exclusivity. Ordinary budgets stay with management.':'An elected artist panel advises on ticket access. The charter leaves all pricing decisions to the operator. An artist veto would void the prepaid terms.'),
  source('cesarino','Season calendar',b?'Eight independent venues will test one room at a time. The first renewal decision falls in 30 days. Jules designed the accessible membership check with a host who uses a screen reader. Each host can opt out without affecting the others.':'The tour begins at all sites on the same sale date. One rehearsal failed at the smallest stop. Cesarino led the reserve desk rehearsal. Every stop passed with his cross-site rota.')
 ],
 stages:[
  turn('val','Pick a customer promise','What should I tell the first people paying for this service?',
   'Look for a customer commitment you can actually deliver.','growth',
   ['One accountable box office for the whole tour.','Two touring partners will prepay for a consistent operator.'],
   ['Take refundable reservations before staffing.','Reservations measure intent but nobody is accountable for delivering the agreed service.'],
   ['A shared pass with independent box offices.','Each venue retains its own operation and gains the membership product it signed for.'],b),
  turn('javi','Start with clean rights','We need something we can put in front of a customer next week. What may we use?',
   'Read the new license as narrowly as the customer expects.','trust',
   b?['Issue tokens with the member lists held locally.','The token verifies membership while venues retain their data.']:['Build listings from the newly licensed stops.','The operating license covers these stops for the approved operator only.'],
   ['Run a closed demo with fabricated records.','A safe rehearsal leaves the real customer promise untested.'],
   ['Invite previous subscribers under the old consent.','The operating agreement does not grant those records.','jules']),
  turn('joel','Set the balance of power','If the first investor and the first customer disagree, who can stop a commercial decision?',
   'Name the specific decision reserved in the signed terms.','morale',
   ['Consult the artist panel and keep pricing delegated.','The operator can honor the prepaid agreement while hearing artists.'],
   ['Ask the full board to mediate disputes.','Extra oversight consumes time and still leaves the exceptional right unclear.'],
   ['Give hosts a veto over exclusivity only.','The veto protects the promise that unlocked the investment.','val'],b),
  turn('sofia','Make your first public commitment','Give the council a release plan with a way to learn before our next funding decision.',
   'Check whether a partial launch breaks the promise.','quality',
   ['Launch together. Audit reserve desk failures daily.','The reserve desk passed all rehearsals. Daily exception counts test that result after the common sale date.','cesarino'],
   ['Hold for a second rehearsal at every site.','An extra rehearsal costs the opening window. Customers have no service to evaluate.'],
   ['Pilot one room and review its first renewal.','Independent operation gives you a reversible trial before expanding.','camila'],b)
 ],
 success:'Customers can inspect the promise, the board knows its limits and the business has a testable first year.',
 failure:'The charter and the operating model pull in different directions. The council wants a new proposal.'
 }
}
const packets=[growth,people,portfolio,expansion,recovery,legacy]
const c=s=>s.campaign
const alt=s=>c(s).seed%2===1
const packet=s=>packets[c(s).level-3](alt(s))
// A scenario changes the merits of an option. The debrief must explain the
// current constraints even when the same decision would win a different week.
const exceptions={
 'Design the split':['Different visitors would see conflicting public prices.','Clustering by promoter allows a traveler to enter both experiences.'],
 'Set release authority':['An automatic test could overwrite existing offers.','Manual approval of ranking changes would stall a controlled opt-in pilot.'],
 'Name the decision owner':['Central routing would break the site response target.','Independent approval bypasses the agreed exception owner.'],
 'Make a hiring recommendation':['The sample missed two cases on a shift with no backup.','A trainee cannot repeat a correction the lead cannot explain.'],
 'Calibrate promotions':['The panel has evidence from different jobs and workloads.','Repeated testing delays credit for observed work on the same incident.'],
 'Name the protected outcome':['The feed has no signed buyer this quarter.','Improving uptime will not satisfy the transfer requirement.'],
 'Set the retirement date':['Closing now strands the venue that works offline.','An additional offline exception has no remaining user.'],
 'Decide the rollout':['Two hosts cannot restore the previous version.','Two ticket lists could accept the same claim.'],
 'Choose your mandate':['The license excludes the six contracts you need.','Buying the company would end the concession.'],
 'Plan the integration':['The island crews share exactly one paid window.','The common session misses workers on the other shift.'],
 'Draw the boundary':['The token exchange depends on a service scheduled for closure.','Transferring those accounts exceeds the approval.'],
 'Choose the recovery path':['The bank cannot release funds on unsigned quotes.','A permanent reduction gives up operating capacity to solve a temporary gap.'],
 'Talk to the affected people':['Other partners have no way to know their totals may be stale.','A company-wide alert creates uncertainty for hosts outside a known pilot.'],
 'Protect the core':['No qualified backup exists for the settlement team.','The available trained volunteers could close the staffing gap today.'],
 'Clarify the vote':['There is no lender with approval rights.','A board vote cannot release the restricted reserve alone.'],
 'Pick a customer promise':['The tour requires one responsible operator.','A central box office would break the venues’ independence condition.'],
 'Set the balance of power':['The artist panel has an advisory role. The charter gives no veto to hosts.','Consultation alone does not grant a host veto.'],
 'Make your first public commitment':['A staggered sale would break the touring agreement.','An eight-room release spends the chance to learn from one renewal.']
}
function briefing(s){
 const file=packet(s)
 for(const t of file.stages){
  const pair=exceptions[t.title]
  if(pair)t.options.find(o=>o.score===0).why=pair[Number(alt(s))]
 }
 return file
}
const fmt=n=>n.toLocaleString('en-US')
const money=n=>(n<0?'−':'')+'$'+fmt(Math.abs(n))
const usd=n=>money(Math.round(n))+'k'
const pc=n=>Math.round(n*10)/10+'%'
const million=n=>'$'+(Math.round(10*n)/10)+'m'
const check=(test,text)=>[!!test,text]
const descriptor=(title,help,choices)=>({title,help,choices})
const book=s=>c(s).lab
const val=(p,i,d=0)=>p[i]??d
const branches=['test','staff','capital','deal','runway','charter']
function init(s){
 const q=c(s)
 if(q.lab?.edition===1&&q.lab.ref===q.id)return
 const roster=s.world?.staff||{}
 const absent=Object.keys(roster).filter(k=>roster[k].status==='At rival')
 const profile={
   share:clamp(Math.round(s.world?.competitor?.share??35),0,100),
   rival:String(s.world?.competitor?.name||'Nightline'),
   morale:clamp(Math.round(s.world?.morale??55),0,100),
   absent,
   hire:!!(s.people?.hire||s.career?.peopleMemory?.hire)
 }
 if(q.level===3)profile.marketWave=1+Math.floor(q.seed/2)%3
 if(q.level===4){
  // Frozen Monday planning assumptions. Personal HR files never enter the model.
  const key=alt(s)?'camila':'cesarino',peer=roster[key]
  const unavailable=peer&&['At rival','Off duty'].includes(peer.status)
  const tired=(peer?.load||0)>=60||profile.morale<45
  profile.rotation={name:alt(s)?'Camila':'Cesarino',risk:unavailable?'away':tired?'rest':q.seed%3===1?'class':'clear'}
 }
 if(q.level===5)profile.capitalCase=1+Math.floor(q.seed/2)%3
 if(q.level===6)profile.diligence=1+Math.floor(q.seed/2)%3
 if(q.level===7)profile.runwayCase=1+Math.floor(q.seed/2)%3
 if(q.level===8){
  profile.councilCase=1+Math.floor(q.seed/2)%3
  profile.notScheduled=Object.keys(roster).filter(k=>roster[k].status==='Off duty')
 }
 q.lab={edition:1,ref:q.id,picks:[],profile,locked:false,route:'',baseline:null}
}
function price11(b,p,w,n){
 const pool=1000-Math.floor(w.share/10)*20
 const ad=val(p,1),offer=val(p,0),fraction=[.15,.5,.85][val(p,2)]
 const exposure=Math.round(pool*fraction),control=pool-exposure
 const uplift=(b?[.125,.09,.018]:[.064,.045,.083])[offer]
 const spend=[0,55,180][ad],mix=[0,.025,.038][ad]
 const baseRate=b ? .22 : .48
 const reach=Math.round(exposure*(baseRate+uplift+mix)),prior=Math.round(exposure*baseRate)
 const returns=Math.round(control*baseRate)
 const conflicts=b?0:offer===2?Math.ceil(reach*.05):0
 const cost=b?[5,0,0][offer]:[0,1,2][offer]
 const contribution=reach*(12-cost)-conflicts*22-spend-prior*12
 const lift=Math.round(1000*(reach/exposure-returns/control))/10,target=b?190:140
 return {
  title:'Split-test console',
  intro:'A panel of '+fmt(pool)+' eligible '+(b?'fans':'seat opportunities')+' remains. '+w.rival+' has '+w.share+'% of the market. Each ten points costs us 20 from a pool of 1,000. The 30-day simulation rounds to whole visits.',
  controls:[
   descriptor('Treatment',b?'A return visit contributes $12 before the reward.':'A sold seat contributes $12 before incentives. A stacked offer requires $22 in recovery.',
    b?['$5 return voucher','Follow the host','Reorder the home feed']:['Preview with a code check','$1 promoter rebate','Automatic $2 match']),
   descriptor('Extra spend','Compare the value of the next impression with the cost of obtaining it.',['No extra media','Host email · $55','Retargeting · $180']),
   descriptor('Treatment size','Research requires 160 fans in each arm. Everyone else stays in control.',['15%','50%','85%'])
  ],
  figures:[['Test visits',reach+'/'+exposure],['Control visits',returns+'/'+control],['Lift in points',lift.toFixed(1)],['Incremental net',money(contribution)]],
  bars:[['Control visit rate',returns,control],['Test visit rate',reach,exposure]],
  detail:fmt(reach)+' test visits at '+money(12-cost)+' each, less '+money(spend)+' media and '+money(conflicts*22)+' recovery. Without the test we expect '+fmt(prior)+' visits worth '+money(prior*12)+'. This is a projection. Validate it in the live holdout.',
  checks:[check(Math.min(control,exposure)>=160,'Both arms have at least 160 fans'),check(!conflicts,'No overlapping discounts'),check(contribution>=target,'At least '+money(target)+' incremental net'),check(reach/exposure-returns/control>=.05,'At least five points more visits')],
  outcome:contribution>0?'The treatment adds '+money(contribution)+' in projected contribution.':'The treatment leaves '+money(-contribution)+' in projected shortfall.',
  sign:'Record test forecast',benefit:clamp(contribution,-600,600),ally:'alex'
 }
}
// A signed forecast uses the market share on Monday. The weekly scenario
// changes channel saturation and the economics of rewarding existing fans.
function price(b,p,w,n){
 if(!w.marketWave)return price11(b,p,w,n)
 const pool=1000-Math.floor(w.share/10)*20
 const media=val(p,1),offer=val(p,0),split=[.15,.5,.85][val(p,2)]
 const exposure=Math.round(pool*split),control=pool-exposure
 const fans=b?'fans':'seats',event=b?'returns':'sales'
 const base=b ? .22 : .48
 const core=(b?[.125,.09,.018]:[.064,.045,.083])[offer]
 const email=[.025,.004,.02][w.marketWave-1],paid=[.038,.045,.008][w.marketWave-1]
 const spend=[0,55,180,90][media],boost=[0,email,paid,0][media]
 const reached=Math.round(exposure*(base+core+boost))
 const held=Math.round(control*base),prior=Math.round(exposure*base)
 const unitCost=(b?[5,0,0]:[0,1,2])[offer]
 const collisions=b?(offer===0&&media===2?Math.ceil(reached*.04):0):(offer===2?Math.ceil(reached*.05):0)
 const recovery=collisions*(b?5:22)
 const contribution=reached*(12-unitCost)-recovery-spend-prior*12
 const lift=100*(reached/exposure-held/control),target=b?190:140
 const extra=media===3
 // The second event is independent. Do not double count its participants or revenue.
 const repeat=extra?Math.round(exposure*(base+core*(w.marketWave===2 ? .72 : .90))):0
 const replicateLift=100*(repeat/exposure-held/control)
 const enough=Math.min(control,exposure)>=160
 const netEach=(contribution<0?'−':'')+'$'+Math.abs(contribution/exposure).toFixed(2)
 const splitNote=b?'Randomize signed-in accounts.':'Assign whole promoters. The splits approximate available seats across their rooms. Seats under one promoter are correlated.'
 const channel='The host list adds '+(100*email).toFixed(1)+' points and paid adds '+(100*paid).toFixed(1)+' points to the conversion rate in this week’s forecast. '+(w.marketWave===2?'Most subscribers already saw the offer.':w.marketWave===3?'Paid reach overlaps the host audience.':'Both lists have room to grow.')
 const repeatNote=extra?' A second matched event projects '+repeat+'/'+exposure+' vs '+held+'/'+control+' ('+replicateLift.toFixed(2)+' percentage points vs. control). It has a separate audience. Only the $90 research fee enters the first event’s net.':''
 const claim='Projected incremental net '+money(contribution)+' ('+netEach+' per '+(b?'invited fan':'available treatment seat')+').'
 const protective=b?'Never combine a voucher with paid retargeting. Four percent of those returners already have a paid reward.':'A conflict costs $22 in remediation. The automatic match stacks on 5% of sales.'
 return {
  title:'Split-test console',
  intro:'Monday snapshot · '+w.rival+' held '+w.share+'% when the panel closed. We retained '+fmt(pool)+' '+fans+' of 1,000 after losing 20 per full ten points of rival share. Live share moves independently. '+splitNote+' Use a 30-day window.',
  controls:[
   descriptor('Treatment','Each '+(b?'return check-in':'sale')+' contributes $12 before incentives. '+protective,
    b?['$5 return voucher','Follow the host','Reorder the home feed']:['Preview with a code check','$1 promoter rebate','Automatic $2 match']),
   descriptor('Extra spend',channel+' A second event checks repeatability without extra media. The treatment must gain five percentage points there too.',
    ['No extra media','Host email · $55','Retargeting · $180','Repeat at a second event · $90']),
   descriptor('Treatment size','Keep 160 '+fans+' per arm. An uneven split exposes fewer people to one option but weakens the comparison.',['15%','50%','85%'])
  ],
  figures:[['Test '+event,reached+'/'+exposure],['Control '+event,held+'/'+control],['Lift in points',lift.toFixed(2)],['Incremental net',money(contribution)]],
  bars:[['Control rate',held,control],['Test rate',reached,exposure]],
  detail:fmt(reached)+' '+event+' at '+money(12-unitCost)+' each, less '+money(spend)+' spend and '+money(recovery)+' for '+collisions+' overlaps. Without the change we expect '+prior+' '+event+' worth '+money(prior*12)+'. '+claim+repeatNote+' This is a forecast. Random variation can move actual attendance. '+(!enough?'The smaller arm misses the minimum.':'Compare the total against the amount per eligible person or seat.'),
  checks:[check(enough,'Both arms have at least 160 '+fans),check(!collisions,b?'No double rewards':'No overlapping discounts'),check(contribution>=target,'At least '+money(target)+' incremental net'),check(lift>=5&&(!extra||replicateLift>=5),'At least five points of lift'+(extra?' at both events':''))],
  outcome:claim+repeatNote+(!enough?' The small arm makes the result inconclusive.':'')+(collisions?' Resolve duplicate offers before rollout.':''),
  sign:'Record test forecast',benefit:clamp(contribution,-600,600),ally:'alex'
 }
}
function staffing(b,p,w,n){
 if(!w.rotation)return staffing11(b,p,w,n)
 const candidate=val(p,0),pair=val(p,1),pay=val(p,2),evidence=val(p,3)
 const {name,risk}=w.rotation
 const req=(b?34:40)+(n%3)*2,base=32+(w.hire?4:0),blocked=risk!=='clear'
 const applicant=['','Theo','Marisol'][candidate],relief=pay===2
 const decline=candidate!==0&&pay===0,assigned=candidate!==0&&!decline
 const hiredHours=assigned?16:0,setup=[0,2,4][pair]
 const reserve=blocked&&!relief?4:0
 const capacity=base-reserve+hiredHours-setup
 const qualified=assigned&&candidate===(b?2:1)
 const shared=pair===(b?1:2)
 const corrective=(qualified?0:4)+(shared?0:4)
 const uncovered=Math.max(0,req+corrective-capacity)
 const wage=(assigned?[0,640,660][candidate]:0)+[0,100,130][pay]
 const fair=evidence===1
 const morale=clamp(w.morale+(relief?6:pay===1?2:-5)+(fair?4:-5)-(uncovered?7:0)-(decline?4:0),0,100)
 const note=risk==='away'?name+' is unavailable. Four hours are unstaffed.':risk==='rest'?name+' declined another late block. Protect four hours for rest.':risk==='class'?name+' has four hours of certification training. Keep the booking.':name+' confirmed the scheduled blocks. No overtime is available.'
 const reply=decline?applicant+' declined a shift without the premium. Joshune removed the shift and its cost.':assigned?applicant+' accepted two paid eight-hour blocks.':'No trial shift booked.'
 const coverage=relief?(blocked?' Relief restored the four unavailable hours.':' Relief keeps a backup on call.'):blocked?' Four hours stay out of the rota.':''
 const evidenceNote=fair?'Joshune will observe the same task and debrief both finalists privately.':'Joshune will hold the permanent decision until both finalists receive comparable observations.'
 const details=reply+coverage+' '+setup+'h setup. Skill gap · '+(qualified?0:4)+'h. Routing gap · '+(shared?0:4)+'h. Spare capacity · '+Math.max(0,capacity-req-corrective)+'h. '+evidenceNote
 return {
  title:'Friday roster',
  intro:'Monday staffing snapshot · '+note+' Start with '+base+' hours'+(w.hire?' including four from Joshune’s hire':'')+' before absences. Cover '+req+' hours within $800. A missing skill or wrong escalation adds four hours of work each. The seats are provisional. Review the panel and calibration notes before paying for extra evidence.',
  controls:[
   descriptor('Trial shift','The paid trial spans two evenings. Use the panel’s work samples.',['Keep current crew','Theo · $640','Marisol · $660']),
   descriptor('Response structure','Setup uses trained hours. Check the client agreement.',['Current routing','Incident lead · 2h','Local backups · 4h']),
   descriptor('Compensation','Joshune requires a $100 rotation premium. A $30 relief add-on buys priority access to the trained float pool.',['Base rate only','Premium · $100','Premium + relief · $130']),
   descriptor('Performance evidence','Which record should HR use for the permanent decision?',['Supervisor recommendations','Same observed task and rubric','Closures per hour worked'])
  ],
  figures:[['Available hours',capacity],['Uncovered work',uncovered+'h'],['Staff cost',money(wage)],['Projected morale',morale+'/100']],
  bars:[['Service hours covered',clamp(capacity-corrective,0,req),req],['Staff budget',wage,800]],
  detail:details+' The $800 trial allocation is separate from HR hiring. Full qualified coverage protects $800 of service revenue. The operating result includes labor, gaps and the review adjustment. The assignment needs '+(b?'a lead who can teach the correction.':'an analyst who can work alone.'),
  checks:[check(qualified,'A qualified finalist accepted'),check(shared&&!uncovered,'Right handoff and zero uncovered work'),check(pay>0&&wage<=800,'Premium covered within $800'),check(fair,'Comparable evidence and private feedback')],
  outcome:reply+coverage+' '+uncovered+'h uncovered. '+money(800-wage)+' left in the staffing budget. '+evidenceNote,
  sign:'Send trial roster',benefit:clamp((qualified&&shared&&!uncovered?800:0)-wage-60*uncovered,-500,300),ally:'christina',rotationMorale:clamp(morale-w.morale,-8,8)
 }
}
function staffing11(b,p,w,n){
 const candidate=val(p,0),pairing=val(p,1),pay=val(p,2),review=val(p,3)
 const req=(b?34:40)+(n%3)*2,base=32+(w.hire?4:0)
 const hire=[0,16,16][candidate],capacity=base+hire-[0,2,4][pairing]
 const teach=candidate===(b?2:1)
 const shared=b?pairing===1:pairing===2
 const overdue=Math.max(0,req-capacity)+(shared?0:4)+(teach?0:4)
 const wage=[0,640,660][candidate]+[0,100,230][pay]
 const morale=clamp(w.morale+[0,4,7][pay]+(review===1?4:-6)-(overdue?6:0),0,100)
 return {
  title:'Friday roster',
  intro:'You have '+base+' trained hours'+(w.hire?' including four from Joshune’s earlier hire':'')+' and an $800 staffing envelope. Cover '+req+' hours. In this simulation, each missed capability adds four hours of corrective work.',
  controls:[
   descriptor('Trial shift','A 16-hour assignment fills two evening blocks. The panel packet describes the candidates.',['Keep current crew','Theo · $640','Marisol · $660']),
   descriptor('Response structure','One queue needs a lead. Independent sites need a trained backup.',['Keep current structure','Incident lead · 2h setup','Cross-training · 4h setup']),
   descriptor('Compensation','HR requires a premium of at least $100 for this field rotation.',['Base rate','Shift premium · $100','Retention premium · $230']),
   descriptor('Performance evidence','Choose how to document readiness for a permanent role.',['Manager nominations','Observed trial and common rubric','Rank by tickets closed'])
  ],
  figures:[['Available hours',capacity],['Uncovered work',overdue+'h'],['Staff cost',money(wage)],['Projected morale',morale+'/100']],
  bars:[['Productive hours',Math.max(0,req-overdue),req],['Staff budget',wage,800]],
  detail:'The staffing panel needs '+(b?'a lead who can teach four agents and one shared incident queue.':'an accurate solo analyst and local backups.')+' Interviews inform the trial. Only Joshune’s personnel process can change permanent employment.',
  checks:[check(teach,'Candidate demonstrated the required skill'),check(shared&&!overdue,'Right handoff and zero uncovered work'),check(wage<=800&&pay>0,'Premium funded within $800'),check(review===1,'Candidates assessed on the same observed task')],
  outcome:'The rotation leaves '+overdue+' hours of corrective work and '+money(800-wage)+' unspent.',
  sign:'Send trial roster',benefit:clamp(800-wage-60*overdue,-500,300),ally:'christina'
 }
}
function capital(b,p,w,n){
 if(!w.capitalCase)return capital11(b,p,w,n)
 const cap=12,core=[2,4,6][val(p,0)],partner=[0,3,5][val(p,1)],old=[0,1,3][val(p,2)]
 const test=val(p,3),bet=[0,2,4,2][test]
 const used=core+partner+old+bet,left=cap-used
 const floor=core>=(b?4:6),covered=floor&&(!b||partner===5)
 const rightSize=b?old===0:old===1,continuity=b||old>0
 const staged=test===3
 const shock=w.capitalCase
 const news=['A venue canceled a block. Expect fewer paid conversions.','A supplier quoted another $1m if the team needs an emergency repair.','A touring partner offered a second region, contingent on trained local hosts.'][shock-1]
 const upside=[0,3.3,shock===3?6.8:4.5,2.8][test]
 const downside=[0,1.4,1.8,1.1][test]
 const weak=shock===1
 const growth=weak?downside:upside
 // Both pilot designs authorize $2m. The staged option can release the second
 // tranche back to Finance if the first rehearsal misses its checkpoint.
 const refund=staged&&weak?1:0
 const repair=shock===2?1:0
 const contract=covered?(b?5.1:4.2):0
 const value=Math.round((contract+growth+refund-used-repair)*10)/10
 const signed=x=>x<0?'−'+million(-x):million(x)
 const options=['No customer test this quarter.','A season pilot reaches more venues but commits the full $2m.','Regional spend is fixed even if demand drops.','A smaller pilot tests one venue. Cancel the second $1m if demand falls.']
 const detail=options[test]+' Estimated three-year contribution · '+million(contract)+' protected plus '+million(growth)+' growth, less '+million(used)+' committed'+(repair?' and $1m repair':'')+(refund?', with $1m returned at the checkpoint':'')+'. Excludes mandatory service revenue and future option value. A negative partial return is possible even when obligations are met.'
 const teams=[core===6?2:1,partner===5?2:partner===3?1:0,old===3?2:old,bet===4&&shock!==3?2:Number(bet>0)]
 const load=teams.reduce((a,b)=>a+b,0)
 const solvent=left>=1&&load<=4
 const comment=load>4?'I can’t approve '+load+' engineering slots. We have four. Defer one program.':left<1?'I can’t release this budget. Move '+million(1-left)+' out of commitments before signing.':!covered?'I need funding for the signed obligation first.':!continuity?'We owe the youth venue a working entrance.':!rightSize?'The legacy retainer pays for rooms nobody uses.':!bet?'We have no test for next season.':weak&&!staged?'Show me how you’ll limit the downside if another venue leaves.':staged?'I’ll hold the second tranche until the first venue proves demand.':'Name an owner and a date to check the forecast.'
 const balance='Incident cash after the scenario · '+signed(left+refund-repair)+'.'
 return {
 title:'Allocate $12 million',
 intro:'Simulated division budget · separate from your team’s operating cash. Keep $1m free before emergencies. Four engineers can each own one slot. Marcus just updated the forecast. '+news,
 controls:[
 descriptor('Gate reliability',b?'Service floor $4m.':'A second lane costs $6m. Check the stadium clause.',['Maintenance · $2m','Standard · $4m','Dual lane · $6m']),
 descriptor('Partner transfer',b?'The $3m build needs another $2m for the rollback drill.':'A build costs $3m before testing. Confirm whether anyone signed.',['Defer','Build only · $3m','Build and test · $5m']),
 descriptor('Legacy support','A site exception supports one room until the replacement passes its offline rehearsal.',['Close after export','Site exception · $1m','Network · $3m']),
 descriptor('New product','Fund at least $2m. A staged trial gives up reach to cap losses. A season test projects $3.3m in normal demand versus $2.8m staged.',['Pause','Season pilot · $2m','Regional release · $4m','Two-stage pilot · $1m + $1m'])
 ],
 figures:[['Committed',million(used)],['Reserve',signed(left)],['Agreement',covered?'Covered':'Exposed'],['Partial return',signed(value)]],
 bars:[['Reliability',core,cap],['Partner transfer',partner,cap],['Legacy support',old,cap],['New product',bet,cap]],
 detail:'Budget shares above. Engineering slots · '+load+'/4 ('+teams.join(' + ')+' in chart order). Marcus · “'+comment+'” '+balance+' '+detail+' Exceeding cash or staffing caps the score at one. The committee reviews rejected submissions.',
 checks:[check(solvent,'Keep $1m spare and use at most four engineers'),check(solvent&&covered,'Fund the agreement and service floor'),check(rightSize,'Pay only for legacy service in use'),check(solvent&&bet>=2,'Finance can release a funded growth test')],
 outcome:'Marcus · “'+comment+'” '+balance,
 sign:'Submit investment plan',benefit:solvent?clamp(55*value+(rightSize?80:-80),-550,300):-500,ally:'marcus',blocked:!solvent
 }
}
function capital11(b,p,w,n){
 const cap=12,core=[2,4,6][val(p,0)],partner=[0,3,5][val(p,1)],old=[0,1,3][val(p,2)],bet=[0,2,4][val(p,3)]
 const used=core+partner+old+bet,left=cap-used
 const coreOK=core>=(b?4:6),renew=b?partner>=5:coreOK,offline=b||old>=1,legacyOK=b?old===0:old===1
 const value=(renew?5:0)+(coreOK?2:0)+(offline?1:0)+bet*1.6+(partner>0&&!b ? .4 : 0)
 const reserve=1
 return {
  title:'Allocate $12 million',
  intro:'Move next quarter’s investment among four programs. Finance reserves $1m for incidents. The summer product needs $2m to run a credible trial.',
  controls:[
   descriptor('Gate reliability',b?'Service floor $4m.':'The stadium agreement needs $6m for two independent lanes.',['Maintenance · $2m','Standard · $4m','Dual lane · $6m']),
   descriptor('Partner transfer',b?'The signed transfer requires both the integration and a rollback test at $5m.':'No signed buyer yet. A build can start at $3m.',['Postpone','Build only · $3m','Full test · $5m']),
   descriptor('Legacy support','Look for remaining users before closing. A site exception covers one room.',['Close after export','Site exception · $1m','Full network · $3m']),
   descriptor('New product','The first $2m buys a seasonal pilot. A regional rollout needs $4m.',['Pause','Season pilot · $2m','Regional release · $4m'])
  ],
  figures:[['Committed',million(used)],['Reserve',left<0?'−'+million(-left):million(left)],['Renewal',renew?'Covered':'At risk'],['Modeled value',million(value)]],
  bars:[['Reliability',core,cap],['Partner transfer',partner,cap],['Legacy support',old,cap],['New product',bet,cap]],
  detail:'The planning model assigns $5m to renewal, $2m to the service floor and $1m to customer continuity. It adds $1.60 per growth dollar'+(b?'.':' and $0.4m for a speculative feed.')+' A larger model value cannot excuse an unfunded plan.',
  checks:[check(left>=reserve,'Preserve a $1m reserve'),check(renew&&coreOK,'Cover the agreement and the service floor'),check(offline&&legacyOK,'Fund only the legacy coverage in use'),check(bet>=2,'Fund a measurable growth trial')],
  outcome:used>cap?'The plan overspends by '+million(-left)+'.':'The plan keeps '+million(left)+' in reserve with '+(renew?'renewal funded.':'renewal exposed.'),
  sign:'File investment envelope',benefit:clamp(55*(value-cap)+Math.min(1,left)*80,-600,450),ally:'marcus'
 }
}
function deal(b,p,w,n){
 if(!w.diligence)return deal11(b,p,w,n)
 const license=val(p,0)===0,form=val(p,1),integration=val(p,2),local=val(p,3)
 const rights=license===b,staffed=b?local===1:local===2,connected=b?integration===1:integration===2
 const entry=license?200:600,cap=b?260:550
 const service=b?40:100,operator=b?'Ana':'Luis'
 const audit=form===3
 const setup=[0,80,180][integration]+[0,60,40][local]+(audit?10:0)
 const upfront=Math.round([1,.5,.55,.5][form]*entry)
 const now=upfront+setup,deferred=entry-upfront-(form===2?10:0)
 const shock=w.diligence,loss=shock===1?(b?35:85):0
 const annual=b?450:1040,operating=service+(shock===3?(b?15:35):0)
 const receipts=rights?Math.round((annual-loss)*(connected?1:.55)*(staffed?1:.8)):0
 const payout=audit&&loss?Math.round(deferred*.75):deferred
 const noRenewal=receipts-now-operating,net=noRenewal-payout
 const safe=connected&&staffed,finance=now<=cap
 const approved=rights&&safe&&finance
 const deadline=b?'Day 1 · claim-code check. Paid drills on days 2 and 4. Day 5 · pilot.':'Day 12 · migrate with a restore point. Day 18 · joint drill. Day 21 · launch. Day 30 · old service closes.'
 const news=shock===1?(b?'Ferry repairs trigger $35k in service credits.':'Storm closures cut admission receipts by $85k.'):shock===2?'The venue calendar holds. No price adjustments.':b?'Weekend interpretation adds $15k to service costs.':'The extra ferry charter adds $35k to service costs.'
 const reason=!rights?(b?'The concession ends on a sale.':'A license leaves all six contracts behind.'):now>cap?'Your signing budget is short by '+usd(now-cap)+'.':!connected?(b?'We never approved account sharing. Use the tested claim codes.':'The old sign-in closes on day 30. Schedule the approved migration.'):!staffed?(b?'The ferry crew misses the central drill.':'Local shifts miss the only paid day together.'):audit?'I accept the independent review and the conditional price.':'I can sign on these terms. Confirm the renewal date.'
 const reaction=operator+' · “'+reason+'”'
 const stress=now+operating+deferred
 const settlement=usd(receipts)+' receipts − '+usd(operating)+' service − '+usd(upfront)+' upfront − '+usd(setup)+' setup = '+usd(noRenewal)+' without renewal. Renewing at month 12 releases '+usd(payout)+' more, leaving '+usd(net)+'. Break-even at full payout · '+usd(stress)+' receipts. With 25% fewer receipts and the full renewal bill, net falls to '+usd(Math.round(receipts*.75)-stress)+'.'
 return {
 title:'Negotiate the term sheet',
 intro:'Fictional market simulation · USD thousands. '+deadline+' Finance caps signing cash including setup at '+usd(cap)+'. '+news+(b?' Service fees start at $450k.':' The $1,040k base excludes the one-off $160k grant.'),
 controls:[
 descriptor('Entry vehicle','The fee buys access to the market. Lost commercial rights mean zero receipts.',['License · $200k','Acquire · $600k']),
 descriptor('Cash at signing','At least half today. A 55% advance cuts the deferred bill by $10k. Payment requires a signed extension and cleared first invoice at month 12. A $10k audit at signing cuts the deferred amount by 25% if closures reduce receipts.',['100% today','50% today','55% · save $10k','50% + audit · $10k fee']),
 descriptor('Account integration','An unsupported route collects only 55% via manual fallback. The local operator still requires approved integration.',['Manual lists','Claim codes · $80k','Account migration · $180k']),
 descriptor('Paid training','A missed crew loses another 20% of receipts and blocks launch.',['Self-study','Local shifts · $60k','Common drill · $40k'])
 ],
 figures:[['Signing cash',usd(now)],['Deferred ceiling',usd(deferred)],['Year-one receipts',usd(receipts)],['Net if renewed',usd(net)]],
 bars:[['Signing budget',now,cap],['Receipts retained',receipts,annual]],
 detail:reaction+' '+(approved?'Operating forecast. ':'Rejected proposal. The calculation is hypothetical. ')+settlement+' Rights, budget, integration and training are mandatory. A rejection caps the score at one.',
 checks:[check(rights,'Retain commercial rights'),check(rights&&finance&&safe,'Fund an executable agreement'),check(approved,'Obtain approval for the staffed launch'),check(approved&&net>0,'Positive net at renewal')],
 outcome:reaction+' '+(approved?settlement:'The term sheet is blocked. No deal closes.'),
 sign:'Submit negotiating limits',benefit:approved?clamp(Math.round(net),-500,450):-320,ally:'vanessa'
 }
}
function deal11(b,p,w,n){
 const route=val(p,0),form=val(p,1),integration=val(p,2),local=val(p,3)
 const license=route===0,valid=license===b,staffed=b?local===1:local===2,connected=b?integration===1:integration===2
 const entry=license?200:600,setup=[0,80,180][integration]+[0,60,40][local]
 const upfront=[1,.5,.25][form]*entry
 const cap=b?260:550
 const annual=valid?(license?450:1040):0
 const revenue=annual*(connected?1:.55)*(staffed?1:.8)
 const contingency=entry-upfront
 const net=revenue-entry-setup
 return {
  title:'Negotiate the term sheet',
  intro:'The seller requires at least half of headline value at signing. Keep upfront cost and setup within '+usd(cap)+'. Deferred consideration is payable on first renewal. All amounts below are simulated.',
  controls:[
   descriptor('Entry vehicle','Check the rights schedule. A lost concession or missing agreement leaves no collectible revenue.',['License · $200k','Acquire · $600k']),
   descriptor('Cash at signing','The rest is conditional on renewal.',['100% today','50% today','25% today']),
   descriptor('Account integration','A workaround captures 55% of revenue if the planned design cannot operate.',['Manual lists','Claim codes · $80k','Account migration · $180k']),
   descriptor('Paid training','A missed crew costs another 20% of collectible revenue.',['Self-study','Local shifts · $60k','Common drill · $40k'])
  ],
  figures:[['Cash and setup',usd(upfront+setup)],['Deferred',usd(contingency)],['First-year receipts',usd(revenue)],['Net at renewal',usd(net)]],
  bars:[['Signing budget',upfront+setup,cap],['Revenue retained',revenue,license?450:1040]],
  detail:'At full delivery the license generates $450k and the acquisition $1,040k in first-year receipts. The stress calculation pays the full headline amount, including deferred consideration.',
  checks:[check(valid,'Preserve commercial rights'),check(form!==2&&upfront+setup<=cap,'Seller minimum and cash ceiling both met'),check(connected&&staffed,'Serve the market with valid access and a staffed drill'),check(net>0,'Positive net after the full price')],
  outcome:'The proposed deal has '+usd(net)+' net after renewal and '+usd(upfront+setup)+' due now.',
  sign:'Submit negotiating limits',benefit:clamp(Math.round(net),-650,460),ally:'vanessa'
 }
}
function runway(b,p,w,n){
 if(!w.runwayCase)return runway11(b,p,w,n)
 const bridge=val(p,0),scope=val(p,1),staff=val(p,2),authority=val(p,3)
 const draw=bridge&&b?600:0,repayment=draw?660:0,receipt=b?800:0
 const opening=b?700:1070,late=b&&w.runwayCase===2
 const premium=draw?15:0
 const burn=225-[0,65,100,72][scope]-[0,b?25:0,55][staff]
 const restart=scope===3?26:0
 const cash0=opening+draw-premium-restart
 // M3 deposit returned in M5. No hypothetical sales appear in the ledger.
 const month=Array.from({length:6},(_,i)=>cash0-(i+1)*burn-(!b&&i>=2&&i<4?40:0))
 const before=month[5],close=before+(late?0:receipt-repayment)
 const end=before+receipt-repayment
 const low=Math.min(cash0,...month,close,end)
 const core=scope!==2&&staff!==2&&(b?staff===1:staff===0)
 const permitted=authority===Number(!!draw),backed=!bridge||!!draw
 const feasible=low>=100&&permitted&&backed&&core
 const breach=[cash0,...month].findIndex(v=>v<100)
 const shock=b?(late?'The bank flags a seven-day settlement delay. A protected bridge moves repayment to the day of receipt.':'The settlement is on time. Operations clear before the wire.'): 'A $40k service deposit leaves in month three and returns in month five. Unsigned prospects contribute $0.'
 const stress=draw?'Without the extension, a late wire would leave '+usd(before-repayment)+' after repayment and before the receipt.':'One more month without receipts leaves '+usd(before-burn)+'.'
 const note=!backed?'The bank declines the draw. Neither prospect signed.':!permitted?(draw?'The board cannot move a repayment reserve before lender consent.':'No lender is involved. Only the board can approve extra spending.'):!core?'Christina withheld sign-off. Protect certified coverage and every gate.':low<100?'Marcus withheld sign-off. Cash falls through the operating floor.':'Sofia accepts. Revisit the plan if next month’s closing balance is forecast below $100k.'
 const delay=scope===1?' A one-month delay in pausing expansion leaves '+usd(before-65)+' before settlement.':''
 const timeline='At signing · '+usd(opening)+' opening + '+usd(draw)+' draw − '+usd(premium)+' extension − '+usd(restart)+' exit fee. '+shock+' After M6 operations · '+usd(before)+'. '+(late?'Day 7 after month six':'Month-six close')+' · +'+usd(receipt)+' receipts − '+usd(repayment)+' debt. Final balance · '+usd(end)+'.'+delay
 return {
 title:'Six-month cash test',
 intro:'Fictional division ledger, separate from team cash. Keep at least $100k after every payment. The $225k monthly burn includes payroll. '+shock,
 controls:[
 descriptor('Financing','A documented settlement permits a $600k advance. Its $15k protection fee buys 30 days of flexibility on the $660k repayment.',['No borrowing','Protected bridge']),
 descriptor('Expense action','Savings start at the renewal before month one. Exiting costs $26k immediately and loses the right to restart.',['Keep expansion','Pause · save $65k/mo','Close a gate · save $100k/mo','Exit expansion · save $72k/mo']),
 descriptor('Staffing','Cover every core shift. Only trained volunteers can remove overtime.',['Keep current roster',b?'Rotate volunteers for six months · save $25k/mo':'Rotate uncertified staff · $0 saved','Cut support · save $55k/mo']),
 descriptor('Reserve approval','Joel seeks spending above the envelope. A drawn bridge restricts the reserve he wants to move. No transfer is included in this forecast.',['Board only','Lender, then board','Executive team only'])
 ],
 figures:[['Monthly burn',usd(burn)],['Lowest balance',usd(low)],['Month 6 close',usd(close)],['First breach',breach<0?'None':breach===0?'At signing':'Month '+breach]],
 bars:month.map((v,i)=>['M'+(i+1)+' · '+usd(v),Math.max(0,v),cash0]),
 detail:'Monthly bars show cash after operations as a share of available opening funds, before settlement. '+timeline+' '+stress+' '+note+' A breach, unauthorized financing, unapproved spending route or unsafe roster caps this plan at one point.',
 checks:[check(low>=100,'Protect the $100k floor'),check(feasible&&backed,'Executable committed funding'),check(feasible&&core,'Sign off service coverage'),check(feasible&&permitted,'Obtain approval for a viable plan')],
 outcome:note+' Lowest cash · '+usd(low)+'. '+timeline,
 sign:'Submit recovery plan',benefit:feasible?clamp(low-100-(scope===3?45:0),-200,400):-380,ally:'sofia',recovery:true,core
 }
}
function runway11(b,p,w,n){
 const bridge=val(p,0),scope=val(p,1),staff=val(p,2),authorization=val(p,3)
 const opening=b?700:1070,facility=bridge&&b?600:0
 const burn=225-[0,65,100][scope]-[0,b?25:0,55][staff]
 const settlement=b?800:0
 const dues=facility?660:0
 const month=Array.from({length:6},(_,i)=>opening+facility-(i+1)*burn)
 const end=month[5]+settlement-dues
 const lowest=Math.min(...month,end),protectedCore=scope!==2&&staff!==2&&(b?staff===1:staff===0)
 return {
  title:'Six-month cash test',
  intro:'Opening cash is '+usd(opening)+'. Operations burn $225k monthly before cuts. Keep at least $100k through month six before any settlement arrives.',
  controls:[
   descriptor('Financing','The bank advances $600k only against a signed settlement. Repayment at month six is $660k.',['No borrowing','Draw the bridge']),
   descriptor('Expense action','A deep cut also closes a staffed gate.',['Keep the plan','Pause expansion · save $65k/mo','Cancel service · save $100k/mo']),
   descriptor('Staffing','Redeployment saves overtime only if the assigned workers are trained.',['Retain current team',b?'Rotate trained staff · $25k/mo':'Untrained rotation · $0/mo','Close a support shift · $55k/mo']),
   descriptor('Reserve approval','Who approves a reserve transfer outside the current envelope?',['Board only','Lender, then board','Executive team only'])
  ],
  figures:[['Monthly burn',usd(burn)],['Lowest cash',usd(lowest)],['Cash after month 6',usd(end)],['First breach',month.findIndex(x=>x<100)<0?'None':'Month '+(month.findIndex(x=>x<100)+1)]],
  bars:month.map((v,i)=>['M'+(i+1)+' · '+usd(v),Math.max(0,v),opening+facility]),
  detail:(b?'The $800k receipt enters after the last operating payment.':'Unsigned deals contribute $0.')+' Bridge proceeds '+usd(facility)+'. Final repayment '+usd(dues)+'. An unqualified rotation fails the service check.',
  checks:[check(lowest>=100,'Never fall below $100k'),check(!bridge||b,'Use only committed financing'),check(protectedCore,'Keep a trained minimum crew and every gate'),check(authorization===Number(b),'Obtain the required approvals')],
  outcome:'The lowest pre-receipt cash balance is '+usd(lowest)+'. The plan leaves '+usd(end)+' after all scheduled payments.',
  sign:'Submit recovery plan',benefit:clamp(lowest-100,-600,400),ally:'sofia'
 }
}
function charter(b,p,w,n){
 if(!w.councilCase)return charter11(b,p,w,n)
 const founder=val(p,0)===1,fund=val(p,1),scope=val(p,2),lead=val(p,3)
 const members=b?['jules','cesarino']:['cesarino','jules']
 const names={jules:'Jules Rivera',cesarino:'Cesarino Montereal'}
 const unavailable=k=>w.absent.includes(k)?'At rival':w.notScheduled?.includes(k)?'Off duty':''
 const label=k=>names[k]+' · '+(k==='jules'?'Membership access':'Tour delivery')+' · '+(unavailable(k)||'$50k')
 const candidate=members[lead],available=candidate&&!unavailable(candidate)
 const ready=lead===2||lead===0&&!!available
 const recruit=lead===0&&available?candidate:''
 const fit=scope===Number(b)
 const selected=founder?'Founder':'CEO',company=founder?'Daybreak Works':'Afterglow'
 const basis=founder?'founder votes':'board support'
 const opening=founder?250:400,raise=[0,300,650,320][fund]
 const support=(founder?100:76)-[0,22,42,10][fund]
 // An unsigned seat still needs a hiring reserve, never a free pass.
 const seat=lead===2||!available||!ready?90:50
 const operations=[37,32,55][scope]
 const fixed=founder?12:24
 const restriction=fund===3?60:0
 const cash=opening+raise-restriction
 const used=12*operations+seat+fixed
 const margin=cash-used
 const runway=Math.floor((cash-fixed-seat)/operations)
 const shock=[10,20,12][w.councilCase-1]
 const event=founder?['A supplier requests a deposit','A launch partner asks for a refund reserve','A second onboarding cohort needs a trainer'][w.councilCase-1]:['A legacy customer needs a staffed handoff','A second board review needs independent testing','The old desk needs another migration weekend'][w.councilCase-1]
 const stress=margin-shock
 const source=founder?'Own the votes. Legal setup costs $12k. Daybreak uses only newly granted rights and recruits with consent.':'Keep a board mandate. Budget $24k to transfer existing duties. Board support is a confidence vote, independent of equity.'
 const hire=lead===2?'A qualified external lead has committed at $90k.':ready?names[recruit]+(founder?' needs a new offer.':' must accept the appointment.')+' Confirm consent at filing.':(lead===3?'No lead named.':!available?names[candidate]+' is unavailable.':'This candidate lacks the required specialty.')+' The $90k fallback is budgeted but must be selected.'
 const terms=fund===3?'The partner locks $60k in escrow until month 13.':fund===2?(founder?'Investor consent is required for future funding.':'The large round leaves 34% support. The board will reject it.'):'Ordinary budgets stay with management.'
 const stressTest=event+' · '+usd(shock)+' extra. Stress balance · '+usd(stress)+'. '+(stress<0?'Call a financing review before accepting this extra commitment.':'Covered without counting future sales.')
 const message=!fit?'The first release breaks the signed scope.':!ready?'The first seat is unresolved.':margin<0?'The plan runs out of cash in month '+(runway+1)+'.':support<=50?'The mandate lacks majority support.':founder?'The charter preserves your voting majority. Confirm the launch team.':'The board backs your mandate subject to staffing.'
 return {
  title:founder?'Found Daybreak Works':'Lead Afterglow',
  intro:'Simulated first year · Afterglow opens with $400k and 76% board support. Daybreak Works opens with $250k and all votes. Exclude partner deposits and projected revenue. '+source,
  controls:[
   descriptor('Your office','The council’s customer commitments follow your mandate.',['CEO · Afterglow','Founder · Daybreak Works']),
   descriptor('Financing','Deduct percentage points from '+basis+'. Keep more than 50%. '+terms,['Opening cash','Raise $300k · 22 points','Raise $650k · 42 points','Partner $320k · 10 points, $60k restricted']),
   descriptor('First release','Only the first release requested by customers has approval. Monthly costs include the operating crew.',['Touring desk · $37k/mo','Membership pass · $32k/mo','Launch both · $55k/mo']),
   descriptor('First appointment',(b?'Hosts require membership access expertise.':'Touring partners require cross-site delivery.')+' One-time commitments include recruiting and onboarding. Only a qualified choice sends an offer.',[label(members[0]),label(members[1]),'External specialist · $90k','Hold the seat open'])
  ],
  figures:[[founder?'Founder votes':'Board support',pc(support)],['Usable capital',usd(cash)],['Year-one costs',usd(used)],['Year-end cushion',usd(margin)]],
  bars:[['Capital used',used,cash],[founder?'Voting control':'Board support',support,100]],
  detail:hire+' '+usd(opening)+' opening + '+usd(raise)+' raised − '+usd(restriction)+' restricted. Budget '+usd(fixed)+' setup + '+usd(seat)+' appointment + 12 × '+usd(operations)+' operating. '+runway+' full months covered. '+stressTest+' '+message,
  checks:[check(fit,'Honor the first release'),check(ready,'Name a qualified lead, subject to consent'),check(margin>=0,'Cover 12 months before sales'),check(support>50,'Keep a majority of '+basis)],
  outcome:selected+' · '+company+' has '+usd(margin)+' of cushion and '+pc(support)+' '+basis+'. '+message,
  sign:founder?'Sign founder charter':'Accept CEO mandate',benefit:fit&&ready&&margin>=0&&support>50?clamp(margin,-500,300):-180,ally:recruit||'sofia',route:selected,recruit
 }
}
function charter11(b,p,w,n){
 const founder=val(p,0)===1,fund=val(p,1),scope=val(p,2),lead=val(p,3)
 const people=b?['jules','cesarino']:['cesarino','jules']
 const names=b?['Jules Rivera','Cesarino Montereal']:['Cesarino Montereal','Jules Rivera']
 const active=people.map(k=>!w.absent.includes(k))
 const ready=lead===2||lead===0&&active[0]
 const fit=scope===Number(b)
 const cash=(founder?250:400)+[0,300,650][fund]
 const control=(founder?100:76)-[0,22,42][fund]
 const recruitment=lead===2?90:lead===3?0:50
 const burn=(b?32:37)+(scope===2?18:0)
 const used=12*burn+recruitment
 const margin=cash-used
 const recruit=lead<2&&active[lead]?people[lead]:''
 const selected=founder?'Founder':'CEO'
 return {
  title:'Sign the charter',
  intro:'Choose a future. Run Afterglow with a $400k budget and 76% board support, or start your own company with $250k and 100% of the votes. This forecast funds a full year before sales.',
  controls:[
   descriptor('Your office','The council’s service terms apply to either operator.',['CEO · Afterglow','Founder · Daybreak Works']),
   descriptor('Financing',founder?'An investor takes 22 or 42 percentage points of the vote. Keep majority control.':'Outside terms cost 22 or 42 points of board support. Keep a majority.',['Use opening cash','Raise $300k · 22 points','Raise $650k · 42 points']),
   descriptor('First release','Monthly operations cost '+usd(b?32:37)+'. Building both adds $18k per month.',['One touring desk','Membership pass','Launch both']),
   descriptor('First appointment',(b?'Membership access needs a venue inclusion specialist.':'The touring desk needs a cross-site delivery lead.')+' The council approved approaches to current staff. Appointments are subject to consent.',[
    names[0]+' · '+(b?'Access':'Delivery')+(active[0]?' · $50k':' · At rival'),
    names[1]+' · '+(b?'Delivery':'Access')+(active[1]?' · $50k':' · At rival'),
    'External sector specialist · $90k','Keep the seat vacant'])
  ],
  figures:[[founder?'Founder votes':'Board support',pc(control)],['Cash available',usd(cash)],['First-year spend',usd(used)],['Year-end cushion',usd(margin)]],
  bars:[['Capital used',used,cash],['Voting support',control,100]],
  detail:founder?'Daybreak Works operates independently with the council’s permissions. Recruiting an old colleague requires a new offer. Private employer records stay behind.':'As CEO you keep the existing company and appoint a lead. The board reopens your mandate if support falls to 50% or less.',
  checks:[check(fit,'Deliver the signed promise first'),check(ready,'A qualified lead is available'),check(margin>=0,'Cover a full year before revenue'),check(control>50,'Keep a majority')],
  outcome:selected+' · '+(founder?'Daybreak Works':'Afterglow')+' has '+usd(margin)+' of cushion and '+pc(control)+' support.',
  sign:founder?'Sign founder charter':'Accept CEO mandate',benefit:clamp(margin,-500,300),ally:recruit||'sofia',route:selected,recruit
 }
}
const models=[price,staffing,capital,deal,runway,charter]
function model(s){
 const q=c(s),x=book(s)
 return models[q.level-3](alt(s),x.picks,x.profile,q.seed)
}
const selected=(m,p)=>m.controls.every((v,i)=>Number.isInteger(p[i])&&p[i]>=0&&p[i]<v.choices.length)
const scoreOf=m=>m.checks.filter(p=>p[0]).length
const metrics=m=>m.figures.map(([label,value])=>label+' · '+value)
function report(s,m){
 const x=book(s),score=scoreOf(m)
 const lines=[m.title,...m.controls.map(({title,choices},i)=>title+' · '+choices[x.picks[i]]),...metrics(m),...m.checks.map(([good,t])=>(good?'Met':'Missed')+' · '+t)]
 if(c(s).level===3&&x.profile.marketWave)lines.push(m.detail)
 const primary=['growth','morale','quality','growth','trust','growth'][c(s).level-3]
 const effects={cash:Math.round(clamp(m.benefit+(score-2)*85,-650,650)),[primary]:2*(score-2)}
 if(c(s).level===4&&x.profile.rotation){
  effects.morale=m.rotationMorale
  lines.push(m.detail)
 }
 if(c(s).level===5&&x.profile.capitalCase){
  lines.push(m.intro,m.detail)
  if(m.blocked)lines.push('Finance blocked the envelope. The Workbench score is capped at one.')
 }
 if(c(s).level===6&&x.profile.diligence)lines.push(m.intro,m.detail)
 if(c(s).level===7&&m.recovery){
  lines.push(m.detail,...m.bars.map(([label])=>label))
  if(!m.core)effects.morale=-5
 }
 if(c(s).level===8&&x.profile.councilCase)lines.push(m.intro,m.detail)
 if(score>=3)effects.ally=m.ally
 else if(score<=1)effects.oppose=m.ally
 return {complete:true,score,summary:m.outcome+' '+score+'/4 operating checks met.',lines,effects,route:m.route||'',recruit:m.recruit||''}
}
function result(s){
 const x=book(s)
 if(x.locked&&x.record)return JSON.parse(JSON.stringify(x.record))
 return {complete:false,score:0,summary:'Finish and sign the '+model(s).title.toLowerCase()+'.',lines:[],effects:{},route:''}
}
function act(s,id){
 const x=book(s)
 if(!x||c(s).done||c(s).step>4||x.locked||typeof id!=='string')return false
 const m=model(s),p=x.picks
 const r=/^choose-([0-3])-([0-3])$/.exec(id)
 if(r){
  const i=+r[1],j=+r[2]
  if(!m.controls[i]?.choices[j])return false
  p[i]=j
  return true
 }
 if(id==='clear'){x.picks=[];return true}
 if(id==='compare-off'){x.baseline=null;return true}
 if(!selected(m,p))return false
 if(id==='compare'){x.baseline={figures:m.figures,choices:m.controls.map((v,i)=>v.choices[p[i]]),score:scoreOf(m)};return true}
 if(id==='sign'){
  x.record=report(s,m);x.locked=true;x.route=m.route||'';x.recruit=m.recruit||''
  return true
 }
 return false
}
const E=v=>G.esc(String(v??''))
function button(id,label,attrs='',classes='cp-btn'){
 return '<button type="button" class="'+classes+'" data-a="cp-lab" data-id="'+E(id)+'" '+attrs+'>'+E(label)+'</button>'
}
function view(s){
 const x=book(s),m=model(s),p=x.picks
 const complete=selected(m,p),locked=x.locked,ref=x.baseline
 const filled=m.controls.filter((v,i)=>p[i]!=null).length
 const controls=m.controls.map(({title,help,choices},i)=>{
  return '<fieldset class="ll-unit"><legend>'+E(title)+'</legend><p>'+E(help)+'</p><div class="ll-options">'+choices.map((t,j)=>button('choose-'+i+'-'+j,t,'aria-pressed="'+(p[i]===j)+'"'+(locked?' disabled':''),'ll-opt')).join('')+'</div></fieldset>'
 }).join('')
 const stats=m.figures.map(([label,v],i)=>'<div><span>'+E(label)+'</span><b>'+E(v)+'</b>'+(ref?'<small>Saved · '+E(ref.figures[i][1])+'</small>':'')+'</div>').join('')
 const bars=m.bars.map(([label,v,total])=>'<div class="ll-bar"><span>'+E(label)+'</span><b>'+E(pc(100*v/total))+'</b><div><i style="width:'+clamp(Math.round(100*v/total),0,100)+'%"></i></div></div>').join('')
 const checks=m.checks.map(([ok,text])=>'<li class="'+(ok?'ll-pass':'ll-miss')+'"><b>'+(ok?'✓':'–')+'</b><span>'+E(text)+'</span></li>').join('')
 const comparison=ref?'<div class="ll-saved"><b>Saved alternative · '+ref.score+'/4</b><p>'+ref.choices.map(E).join(' / ')+'</p>'+(!locked?button('compare-off','Dismiss comparison','','ll-inline'):'')+'</div>':''
 const heading=locked?'Signed · '+scoreOf(m)+'/4 checks':complete?'Forecast · '+scoreOf(m)+'/4 checks':'Draft · '+filled+'/'+m.controls.length+' choices'
 const action=locked?'<div class="ll-done" role="status">Recorded in your work sample. Continue with the assignment.</div>':'<div class="ll-commit">'+(complete?'<p>Signing locks this model for the week. You can submit a plan with a missed check.</p>':'<p>Choose one option per section. The first option drives the preview until you decide.</p>')+
  button('sign',m.sign,complete?'':'disabled','cp-btn cp-primary')+button('compare',ref?'Replace saved plan':'Save for comparison',complete?'':'disabled','cp-btn')+button('clear','Reset draft','','ll-inline')+'</div>'
 return '<section class="ll-wrap ll-'+branches[c(s).level-3]+'"><header><div class="cp-cap">Decision model · '+E(packet(s).artifact)+'</div><h2>'+E(m.title)+'</h2><p>'+E(m.intro)+'</p></header><div class="ll-columns"><div>'+controls+'</div><aside class="ll-output"><h3 aria-live="polite">'+heading+'</h3><div class="ll-stats">'+stats+'</div><div class="ll-bars">'+bars+'</div><p>'+E(m.detail)+'</p><ul class="ll-checks">'+checks+'</ul>'+comparison+action+'</aside></div></section>'
}
return {case:briefing,init,view,act,input(){},result}
})()
