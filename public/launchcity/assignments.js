// The report stays the same. Only the records tell the PM which explanation fits.
// Record positions correspond to each family's four sources. The UI shuffles
// hypotheses, remedies, measures and Friday responses separately.
const Assignments = (() => {
  'use strict'
  const source=(k,label,prompt)=>({k,label,prompt})
  const path=(cause,owner,move,metric,records,explain,success,cost)=>
    ({cause,owner,move,metric,records,explain,success,cost})
  const turn=(k,line,choices,why)=>({k,line,choices,why})
  return [
    {
      id:'discovery', title:'Where did the crowd go?', place:'Sol Bay waterfront',
      reporter:'alex',
      opening:'I’ve got a half-empty lawn for Sunset Sessions. Give me the word and I’ll buy another weekend of ads. Or do you see something I missed?',
      brief:'The promoter decides Friday whether to keep the free concert series. Find where people drop out before spending the ad budget. A save means a fan bookmarked the show.',
      signal:'Guide visitors held at 2,400 per week. Concert saves fell from 240 to 120.',
      sources:[
        source('camila','Fan callbacks','How did people look for the show?'),
        source('javi','Screen records','How many visitors actually saw the card?'),
        source('alex','Audience breakdown','Did the audience change?'),
        source('val','Promoter preview','What changed on the listing?')
      ],
      paths:[
        path('The neighborhood filter hid the show','javi',
          'Correct the waterfront boundary and replay both neighborhood searches.',
          'Share of eligible visitors shown the concert',[
            '“I searched South Quay twice. My roommate sent a link and there it was.” Three neighbors sent the same screenshot.',
            'Last time, all 2,400 saw the card. This time 1,200 saw it and 120 saved it. The other 1,200 searched South Quay. The map puts the pier just outside it.',
            'All 2,400 were local in both weeks. Half searched each neighborhood. That split hasn’t moved.',
            'The photo, free-entry label and time are unchanged. The pier belongs in both neighborhood guides. I signed off on that last month.'
          ],
          'One in ten viewers saved the show in both weeks. Half the visitors lost sight of it before they could choose. Trace the boundary before changing the creative.',
          'A South Quay fan finds the band without a direct link. Both guides now show the pier.',
          'An entire neighborhood still needs a friend to forward the listing.'),
        path('The new card hid free admission','alex',
          'Restore the free-entry label and compare both cards with local fans.',
          'Saves per local viewer of the card',[
            '“I saw the band, but there was no price. I figured it was one of those $80 nights.” Several fans assumed tickets were required.',
            'All 2,400 saw the card in both weeks. Saves per viewer went from 10% to 5%. Both neighborhood searches returned the same concert.',
            'All 2,400 were local in both weeks. Half searched each neighborhood. That split hasn’t moved.',
            'The new layout moved “Free entry” to the details. In a separate random preview, 22 of 200 saved the labeled card versus 9 of 200 for the new one.'
          ],
          'Exposure and audience stayed steady. The preview points to a problem with the offer on the card. Retest the label under normal conditions before redesigning the guide.',
          'A parent sees “Free entry” before tapping and saves the show for the family.',
          'Local fans keep passing on a free show they think they cannot afford.'),
        path('A national feature changed the audience','joel',
          'Separate local and remote campaigns, then recover the missing local placements.',
          'Local visitors reached by guide placements',[
            '“I saw the band, but I live six hours away.” Fans who follow the singer opened the guide from a national newsletter.',
            'All 2,400 saw the card in both weeks. Total saves per viewer went from 10% to 5%. Both neighborhood searches returned the same concert.',
            'Last week all 2,400 were local. This week 1,200 locals saved 120 times and 1,200 remote readers saved zero times. The national feature replaced our local slot.',
            'The photo, free-entry label and time are unchanged. The pier belongs in both neighborhood guides. I signed off on that last month.'
          ],
          'Local viewers still save at 10%. The combined rate fell when remote traffic replaced half of the local audience. Separate the groups before judging the product.',
          'The neighborhood editor takes the listing back. Joel shows the promoter local reach separately from national interest.',
          'A crowded national feed keeps disguising a shortage of nearby fans.')
      ],
      curve:[
        turn('marcus','The ad vendor wants a full-season commitment tonight. A randomized test with equal groups produced 60 extra saves in the ad group. The venue counted the same number of arrivals in both groups. What are we buying?',[
          'Extend the test and measure cost per extra arrival.',
          'Buy the season at today’s rate using the gain of 60 saves.',
          'Drop local guide placements too, since the ad test added no arrivals.'
        ],'The promoter needs people on the lawn. More saves have not yet established an attendance gain, and this one test cannot settle the value of every channel.'),
        turn('vanessa','A sponsor offered to pay for a neighborhood placement. A controlled trial drew 40 extra local arrivals. The sponsor accepts a “Sponsored” label. The slot expires tonight, and we can accept a one-week trial.',[
          'Accept one labeled placement and track local arrivals against a comparison area.',
          'Wait another month for a larger bookmark sample before taking the slot.',
          'Give the sponsor all neighborhood slots at the tested rate.'
        ],'A bounded placement uses evidence of attendance while preserving a comparison. Results from one neighborhood may change at a larger scale.')
      ],
      tip:'Of the people who could have saved the show, how many saw it, and how many could realistically get there?'
    },
    {
      id:'renewal', title:'Six empty chairs', place:'Afterglow partner suite',
      reporter:'vanessa',
      opening:'Six organizers skipped renewal. I can get a discount in front of them by lunch. Tell me what you want me to say before I pick up the phone.',
      brief:'Marcus needs an honest count of rooms covered for the next season. By Friday, protect upcoming shows and give Sales a plan for the six missing signatures.',
      signal:'14 of 20 venue accounts signed individual renewals. Last year all 20 signed.',
      sources:[
        source('vanessa','Organizer calls','What did the six rooms tell Sales?'),
        source('daniel','Account history','Where did the six accounts stop?'),
        source('cesarino','Contract register','Which rooms have active coverage?'),
        source('christina','Show calendar','What work is due next?')
      ],
      paths:[
        path('One group agreement replaced six renewals','cesarino',
          'Map each room to the signed group agreement and retire duplicate reminders.',
          'Distinct rooms covered by signed agreements',[
            '“I sent you our group paperwork. Why are all six managers still getting reminders?” Their new parent company called me twice.',
            'Six managers opened the renewal page. Each chose “Covered by parent.” No errors. All six rooms share one new parent ID.',
            'Fourteen individual signatures plus one signed group agreement. Its appendix lists the six remaining rooms, all effective next season.',
            'All six have shows next week. Friday is the deadline for verifying coverage. I have time for a joint call with the owners.'
          ],
          'Fifteen agreements cover twenty rooms. Counting individual signatures alone invents six losses. Establish which rooms each agreement covers before offering concessions.',
          'The group gets a single planning call. Marcus sees every room accounted for alongside the lower contract count.',
          'Six paying rooms get recorded as lost, and their managers keep receiving conflicting offers.'),
        path('New managers lack signing access','daniel',
          'Verify the new signers with each owner and restore the approved signing role.',
          'Authorized managers who finish signing',[
            '“The old manager left. I’m approved to sign, but the button is gray.” All six sites changed managers this summer.',
            'Six attempts stopped at the signer check. The old managers still hold the role. Six approved replacements have editor access only.',
            'Fourteen rooms covered for next season. Six agreements expire this week. No group coverage for those six.',
            'All six have shows next week. Friday is the deadline for verifying coverage. I have time for a joint call with the owners.'
          ],
          'These organizers attempted renewal and have shows booked. Their permissions blocked the handoff. Fix each verified signer before changing the offer.',
          'A newly approved manager signs in front of Vanessa. The old manager no longer has signing rights.',
          'Six managers who want to renew still cannot sign for their upcoming shows.'),
        path('Seasonal rooms paused operations','vanessa',
          'Offer dated reactivation reviews for the seasonal rooms and forecast the gap.',
          'Paused rooms that reactivate at reopening',[
            '“The beach stage comes down every winter. Call when we start booking spring.” All six owners gave me a reopening month.',
            'Six owners chose “Pause for season.” Their signing roles still work. None attempted a renewal after selecting a pause.',
            'Fourteen rooms covered for next season. Six agreements expire this week. No group coverage for those six.',
            'The six outdoor rooms have zero off-season shows. The earliest request is a tentative spring rehearsal.'
          ],
          'The gap is real for this season. Keep dormant rooms separate from confirmed renewals and test whether they return when their calendars reopen.',
          'Each owner picks a spring check-in. Marcus takes the six inactive rooms out of the current forecast.',
          'Sales spends its week chasing closed stages and misses the spring booking window.')
      ],
      curve:[
        turn('joel','A different venue group just emailed “we intend to join.” I saved you a slide announcing four new rooms. The owner signs on Tuesday. Shall I present it?',[
          'List four prospects. Verify coverage once they’ve signed.',
          'Count four active rooms and flag Tuesday’s scheduled signature.',
          'Exclude them from the pipeline until their first show.'
        ],'An intention belongs in the pipeline. Reporting it as coverage overstates the business. Omitting it from planning leaves the team unprepared.'),
        turn('marcus','A separate group returned a signed amendment for three new rooms this morning. Two start today and one starts next month. Finance closes this month’s active-room count tonight.',[
          'Count the two active rooms now and add the third when it opens.',
          'Record three active rooms today because all signatures are in.',
          'Wait until next month to count all three rooms together.'
        ],'A signature establishes the agreement. Effective dates determine the active count. Both all-or-nothing choices misstate current coverage.')
      ],
      tip:'If you followed one missing room from its next show date back to the agreement, what would count as proof that it’s covered?'
    },
    {
      id:'access', title:'Twelve missed openings', place:'Mirage lobby',
      reporter:'jules',
      opening:'The lobby report says “everyone got in.” I talked to a drummer’s mom. She came to see her kid open and got to her seat during the applause. Will you walk this one with me?',
      brief:'The opener returns Friday. Val has one crew to test the step-free route. Find where guests lost time and test a change with the people using it.',
      signal:'12 of 40 guests using the step-free route missed the 8 PM opener. All had valid passes.',
      sources:[
        source('jules','Guest walk-through','When did the delay start?'),
        source('javi','Journey timestamps','What did the timestamps show?'),
        source('val','Host log','Which part of the route was busy?'),
        source('cesarino','Route rehearsal','What happened when we retraced it?')
      ],
      paths:[
        path('The saved map pointed to the old entrance','javi',
          'Refresh downloaded directions and add a staffed redirect at the old entrance.',
          'Guests reaching the correct entrance on their first try',[
            '“We were at the north entrance by 7:35. The map on my phone still had the ramp there.” All twelve used saved directions.',
            'The twelve reached the east entrance at 8:01. Every pass cleared within two minutes. All twelve maps had been downloaded before the entrance moved.',
            'No queue at the east entrance. The north host redirected twelve people around the building. Fresh maps already showed east.',
            'Using a saved map took us to the old north entrance. Downloading a fresh copy sent us straight to the east ramp.'
          ],
          'Fast scans can mask time lost before a guest reaches a reader. Compare saved and fresh maps, then test a route that also works when a phone is offline.',
          'A guest opens yesterday’s map, sees the entrance change and finds the ramp on the first try.',
          'People following saved directions still spend the opening number circling the building.'),
        path('Companions were sent to a separate desk','jules',
          'Rehearse private party verification at the same desk and keep companions together.',
          'Minutes to clear an entire party at the desk',[
            '“They scanned my pass, then sent my companion across the lobby. I waited there for them.” Six pairs described the same separation.',
            'All six pairs reached the east entrance by 7:40. The first pass in each pair cleared in a minute. Second passes cleared between 8:02 and 8:06.',
            'All forty people reached the east entrance before 8 PM. Nobody was turned away. My dashboard stops timing a party at its first scan.',
            'One host checked a test pair privately in two minutes. Following the current desk instructions split the pair and added another queue.'
          ],
          'The first scan made the desk look fast. The group could only leave together. Time the whole party and remove the extra handoff.',
          'Two friends clear the same desk together. The host checks their passes privately and points them to the opener.',
          'The scan report looks healthy while companions spend the opener in two different lines.'),
        path('A staff booking tied up the lift','val',
          'Move the equipment booking and verify a guest lift window with the venue.',
          'Guest wait from lobby clearance to lift boarding',[
            '“The ticket part was easy. We stood in the lobby watching the lift display say reserved.” All twelve had already cleared the desk.',
            'All twelve cleared the east desk between 7:36 and 7:46. Their first guest lift trip left at 8:03. No pass needed a second scan.',
            'All forty people reached the east entrance before 8 PM. Nobody was turned away. My dashboard stops timing a party at its first scan.',
            'Production booked the lift from 7:35 to 8:00. The crew can finish before doors. We timed three groups of four upstairs in twelve minutes.'
          ],
          'The wait accumulated after check-in. Val controls the venue booking. Verify that the revised window can move the affected group before the music starts.',
          'The equipment run finishes early. The last guest group reaches the balcony during soundcheck.',
          'Guests clear the reader on time and still hear the opener from the lift lobby.')
      ],
      curve:[
        turn('val','At our sister venue, the new route cut the average trip to six minutes. Two guests still took 24 minutes and missed the cue. The old route took everyone 30 minutes. The sponsor wants a citywide launch photo today.',[
          'Keep it local. Retrace both long trips with guests.',
          'Return to the old route until we understand every delay.',
          'Expand to venues whose latest route trial also averaged six minutes.'
        ],'A shorter average hides the two failures. Learn what happened to those guests before expanding or discarding the improvement.'),
        turn('jules','At our sister venue, two trial runs finished on time for every party. The guest panel wants the route kept for tonight. Val can staff a backup desk, but needs a decision now.',[
          'Open at that venue with backup and track each party’s arrival.',
          'Wait a month to collect internal timings before offering the new route.',
          'Launch at all venues and release the backup staff.'
        ],'The panel and repeated trials support a monitored local launch. Another month delays the benefit. Other venues have different floor plans.')
      ],
      tip:'Where does the guest’s clock stop? Compare arriving outside, clearing the desk and actually reaching a seat.'
    },
    {
      id:'lineup', title:'One stage, two clocks', place:'Mirage rooftop',
      reporter:'camila',
      opening:'A fan planned a surprise proposal during Luna Vale’s first song. He’s holding two official times for the same set. Which one can I stand behind?',
      brief:'Mirage locks the festival guide on Friday. Confirm the authorized time for Luna’s set and fix the channel that could send fans to an empty stage.',
      signal:'40 of 100 fans sampled saw 8 PM. The other 60 saw 9 PM for the same rooftop set.',
      sources:[
        source('camila','Fan screenshots','Where did each time appear?'),
        source('daniel','Publishing history','Which revisions went live?'),
        source('vanessa','Artist approval','What did the artist sign?'),
        source('christina','Production checklist','What does each time mean to the crew?')
      ],
      paths:[
        path('A draft change escaped before approval','vanessa',
          'Withdraw the unsigned 8 PM announcement and confirm 9 PM with the artist.',
          'Published set times backed by artist approval',[
            'All forty people who saw 8 PM opened our artist bulletin. The other sixty used the festival guide and saw 9 PM.',
            'The guide is on signed revision 4. The bulletin pulled 8 PM from revision 5, still marked “Awaiting artist.”',
            'The signed sheet has doors at 8 PM and Luna on stage at 9 PM. I checked the artist’s copy.',
            'Doors open at 8 PM with a local band. The request for Luna to open instead was declined. The bulletin skipped my review.'
          ],
          'A newer record can be a proposal. The signed agreement and the occupied stage both support 9 PM. Close the approval gap before sending a correction.',
          'The artist’s manager approves a single 9 PM message. The crew removes the draft from the publishing queue.',
          'Forty fans plan around an unsigned 8 PM slot occupied by a different band.'),
        path('An old offline guide survived a signed move','daniel',
          'Expire the old guide and deliver the signed 8 PM update to prior downloaders.',
          'Prior downloads refreshed to the current schedule',[
            'Forty fans checked online and saw 8 PM. The sixty who saw 9 PM opened the saved weekend guide on the train.',
            'Online guide revision 5 reads 8 PM. Saved revision 4 reads 9 PM. The download service considers revision 4 current for seven days.',
            'Luna and Mirage signed revision 5 yesterday. Her new 8 PM slot replaces the original 9 PM set.',
            'The crew moved soundcheck and lights forward an hour. Switching a test phone to airplane mode brought the old 9 PM set back.'
          ],
          'Both times were once approved. The signatures establish which one applies now. Publishing again online misses the people carrying an old copy.',
          'A returning fan sees the 8 PM change when reconnecting. The host has the same correction ready at the station.',
          'Fans relying on a saved guide arrive for 9 PM after the set has finished.'),
        path('The calendar used doors as showtime','javi',
          'Label 8 PM as doors and map calendar start to the 9 PM performance.',
          'Calendar entries matching the performance field',[
            'The forty calendar reminders say “Luna Vale live · 8 PM.” The sixty festival guide screenshots say “Luna Vale live · 9 PM.”',
            'Both channels read revision 5. Its doors field is 8 PM and its stage field is 9 PM. Calendar start reads the doors field.',
            'The signed sheet has doors at 8 PM and Luna on stage at 9 PM. I checked the artist’s copy.',
            'At 8 PM I need hosts at the entrance. At 9 PM I need lights on Luna. Both times belong in the guide, with different labels.'
          ],
          'The times describe different milestones in one approved version. Correct the field mapping and retain both labels for people planning their arrival.',
          'The calendar now names both doors and performance. The proposal lands on the first chord.',
          'The calendar keeps promising a performance during the hour reserved for entry.')
      ],
      curve:[
        turn('vanessa','A second artist’s manager just texted a stage swap. Both stages are already booked, and neither stage lead has confirmed a change. The print deadline is in five minutes.',[
          'Print the approved stage and ask both crew leads to confirm the swap.',
          'Print the manager’s swap. Ask crews to resolve the booking conflict later.',
          'List the requested stage as confirmed with a footnote about review.'
        ],'A single request cannot resolve conflicting bookings. Preserve the approved plan while the affected owners verify the proposed change.'),
        turn('christina','The opener’s stage has changed. Both stage leads and the artist signed the move. Paper guides are already out and the old stage still has a line.',[
          'Update the guide and send a host to the old stage.',
          'Leave all guides unchanged until the paper reprint is ready.',
          'Update the app only and wait for the line at the old stage to disperse.'
        ],'The move is authorized and guests are already relying on paper. Reach people at the old location as well as those checking online.')
      ],
      tip:'What makes a schedule authoritative? Compare the signer, the revision and the meaning of the time field.'
    },
    {
      id:'shuttle', title:'The last boat home', place:'Pier 8 ferry landing',
      reporter:'val',
      opening:'Nine guests called from the pier after the last boat left. They all had a return reservation. I covered their rides home. Can I offer the ferry again this Friday?',
      brief:'The ferry operator wants a commitment by noon. Account for the nine missed rides and test a return plan before Mirage advertises it again.',
      signal:'30 confirmed return riders. 21 boarded the final boat. Nine needed another way home.',
      sources:[
        source('camila','Rider interviews','What happened at the landing?'),
        source('cesarino','Boarding manifest','How do arrivals compare with boarding?'),
        source('val','Operator agreement','What did the operator promise?'),
        source('javi','Reservation replay','What did a rider actually receive?')
      ],
      paths:[
        path('A replacement vessel had fewer seats','val',
          'Require confirmation of replacement capacity and reserve overflow transport.',
          'Confirmed riders with a verified seat across both services',[
            '“We were there with the others. A deckhand counted us and said the boat was full.” All nine waited at Pier 8.',
            'Thirty people checked in by 10:45 PM. Twenty-one boarded. The vessel log shows 21 passenger seats and a full departure at 11 PM.',
            'I contracted for 30 seats. The operator substituted a smaller vessel at 10 PM without arranging the nine overflow seats.',
            'Every confirmation and reminder gave Pier 8 and a 10:50 PM cutoff. Thirty unique reservations matched the manifest.'
          ],
          'The whole group arrived and every reservation matched. The substitution removed nine seats. A better reminder cannot create the missing capacity.',
          'The operator reports a smaller boat early. Nine riders receive confirmed places on the backup van before leaving Mirage.',
          'The next substitution leaves confirmed riders waiting beside a full boat.'),
        path('An old reminder sent guests to Pier 6','javi',
          'Replace the reminder template and direct affected riders from Pier 6 to Pier 8.',
          'Riders arriving at the correct pier on their first attempt',[
            '“We were at Pier 6 by 10:40. Someone at the snack cart pointed us down the waterfront.” All nine showed the same reminder.',
            'Twenty-one people checked in by 10:45 PM. Nine reached the correct pier at 11:04 PM. The boat left at 11 PM with nine empty seats.',
            'The operator confirmed 30 seats at Pier 8 and an 11 PM departure. Pier 6 was last summer’s pickup point.',
            'The nine early bookings received a scheduled reminder from last summer’s template. Their original confirmation said Pier 8. The reminder said Pier 6.'
          ],
          'Empty seats rule out a capacity shortage. The nine guests arrived early at the wrong landing. Check every communication sent to the original booking group.',
          'A returning guest sees the corrected pier before leaving the venue. The old landing has a host ready to redirect anyone who missed it.',
          'Early bookers keep following an obsolete reminder to a boat that no longer stops there.'),
        path('The encore ended after the connection window','cesarino',
          'Agree on a later departure or book a separate return for encore guests.',
          'Encore guests who can reach check-in before cutoff',[
            '“We left as soon as the encore ended and walked straight to Pier 8.” The nine missed riders all attended the encore.',
            'Twenty-one people checked in by 10:45 PM. Nine reached the correct pier at 11:04 PM. The boat left at 11 PM with nine empty seats.',
            'The operator confirmed 30 seats and a 10:50 PM cutoff. Our new encore ended at 10:52 PM. The walk takes 12 minutes.',
            'Every confirmation and reminder gave Pier 8 and a 10:50 PM cutoff. Thirty unique reservations matched the manifest.'
          ],
          'The earliest possible arrival after the encore was 11:04 PM. Correct reminders cannot repair a schedule that leaves a negative connection window.',
          'The encore crowd gets a separate ride. The regular ferry leaves on time without asking the band to cut a song.',
          'Guests choosing the advertised encore and ferry combination must give up one of them.')
      ],
      curve:[
        turn('marcus','On a separate route, 30 riders are already at the pier. The operator can confirm only 24 seats. A six-seat van is available now within your approved budget. A larger boat is still unconfirmed.',[
          'Reserve the six van seats now and confirm a ride assignment for each guest.',
          'Release the van and give the last six riders priority on tomorrow’s boat.',
          'Wait for the larger boat before giving any rider a confirmed assignment.'
        ],'Twenty-four confirmed places plus six cover the entire group. An unconfirmed upgrade leaves six people exposed, and cancellation abandons working capacity.'),
        turn('val','On a separate run, 30 riders checked in for 36 confirmed seats. The operator has closed sales. A backup van’s free hold converts to a nonrefundable charge in two minutes.',[
          'Release the van before the fee starts and confirm the manifest.',
          'Pay for the van and assign six riders to it.',
          'Reopen the six spare seats to recover the cost of the backup van.'
        ],'Verified supply covers every reservation. Avoid the extra charge and keep the remaining capacity uncommitted until the operator approves additional bookings.')
      ],
      tip:'If everyone followed the instructions exactly, could all thirty actually get home? Check seats, location and the last feasible arrival.'
    }
  ]
})()
