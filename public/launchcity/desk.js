/* Afterglow research desk. Only deliberate requests advance game time. */
(() => {
  "use strict";
  const modules = {
    analytics: ['Analytics','chart','Compare checkout activity with settled orders','funnel','ledger'],
    docs: ['Mail & documents','mail','Write to a contact or open the team’s memos','model','authority'],
    sheet: ['Workbook','list','Model sales, refunds and contribution'],
    support: ['Customer support','chat','Weekend cases from buyers and venue staff','tickets'],
    backlog: ['Engineering board','plan','Triage bugs, write issues and assign owners','bugs'],
    test: ['Try Afterglow','ticket','Test a purchase, ticket retrieval and refund','test']
  };
  const info = s => ({
    funnel: [10, 'Mobile checkout report', 'With 2,000 starts in each week, tracked purchases fell from 1,500 to 1,200. The entire 300-event gap is on older devices.', 'Analytics'],
    ledger: [15, 'Payment reconciliation', s.variant ? 'The ledger shows 1,500 payments and tickets, matching the prior week. The dashboard missed 300 confirmations on older devices.' : 'There are 1,200 payments and issued tickets, down 300. Lost orders are concentrated on older devices. The tracking count matches the ledger.', 'Finance export'],
    model: [5, 'How Afterglow earns money', 'Of the $44 charged, $40 goes to the venue. The $4 fee less $1.50 in variable costs leaves $2.50 before fixed costs. Refunds reverse fees but not processing costs.', 'Finance memo'],
    authority: [5, 'Decision owners', 'Product sets priorities. Sofia approves dates shared with customers. Daniel controls releases and rollbacks. Marcus sets fees.', 'Team charter'],
    tickets: [10, 'Weekend support cases', s.variant ? 'Buyers on older phones had tickets in their wallets despite delayed receipts. A Mirage host reported that VIP guests wait while staff check names.' : 'Buyers on older phones reported a frozen payment form and no ticket. A Mirage host reported that VIP guests wait while staff check names.', 'Support inbox'],
    bugs: [10, 'Engineering capacity', '38 open bugs, two high priority. This week has 10 engineering days available. Full VIP takes 15. A separate manual guest list pilot takes 2.', 'Backlog review'],
    test: [10, 'Test order and refund', 'A $44 test purchase produced one wallet ticket. A full refund revoked the ticket and reversed the fee, leaving $1.50 in processing costs.', 'Afterglow sandbox']
  });
  const data = s => s.desk ||= {segment:0, doc:'', ticket:0, sample:'', refunds:0, device:'current', step:'start'};
  let current;
  const escape = value=>window.G.esc(value);
  const icon = (k,n=19) => window.G.icon(k,n);
  const btn = (a,id,txt,cl='btn ghost',attr='') => '<button type="button" data-a="desk-'+a+'" data-id="'+id+'" class="'+cl+'" '+attr+'>'+txt+'</button>';
  const askAI = target=>'<button type="button" class="btn alt" data-a="work-ai" data-id="'+target+'">'+icon('bolt',16)+' Ask AI</button>';
  const jump = (to,label,i='') => '<button type="button" data-a="go" data-id="'+to+'" class="btn ghost">'+(i?icon(i):'')+label+'</button>';
  const price = m => '<span class="ds-price">'+icon('clock',15)+m+' min</span>';
  const reviewed = () => '<span class="ds-reviewed">'+icon('check',16)+'Logged</span>';
  const money = n => (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const count = n => n.toLocaleString('en-US');
  const entries = rows => '<div class="ds-entries">'+rows.map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')+'</div>';
  const box = (label,body,extra='') => '<section class="ds-box '+extra+'"><div class="ds-kind">'+label+'</div>'+body+'</section>';
  function buy(s,key,label) {
    return btn('review',key,label+' '+price(info(s)[key][0]),'btn ds-buy');
  }
  function investigate(s,key,title,body,action,other='') {
    return '<div class="ds-run">'+
      '<section><h2>'+title+'</h2><p>'+body+'</p><div class="ds-action">'+buy(s,key,action)+'</div></section>'+other+'</div>';
  }
  function home(s){
    return '<div class="ds-list ds-tools">'+Object.entries(modules).map(([key,[name,ic,desc,...ev]])=>{
      const complete=ev.length&&ev.every(x=>s.ev[x]);
      const label = key==='sheet'&&s.sheetSummary?'Calculated':key==='backlog'&&s.issues?.length?s.issues.length+(s.issues.length===1?' issue':' issues'):key==='docs'&&Object.keys(data(s).drafts||{}).length?'Drafts':'';
      const tag = label?'<span class="ds-reviewed">'+label+'</span>':complete ? reviewed() : ev.some(x=>s.ev[x]) || (key==='test'&&data(s).open) ? '<span class="ds-status">In progress</span>' : '';
      return btn('tool',key,'<span class="ds-i">'+icon(ic,23)+'</span><span class="ds-text"><strong>'+name+'</strong><span>'+desc+'</span></span>'+tag+icon('chevron'), 'ds-link ds-'+key);
    }).join('')+'</div><p class="ds-help">'+icon('info',17)+'Open any tool for free. Requests show their time cost before you act. You can revisit the results anytime.</p>';
  }
  function view(s) {
    current=s;
    const tool=Object.hasOwn(modules,s.tool) ? s.tool : '';
    const d=data(s), title=tool?modules[tool][0]:'Workspace';
    const nav=tool?btn('tool','',icon('back',17)+' Workspace','ds-back'):'<span class="eyebrow">Afterglow HQ</span>';
    const content=({analytics,docs,support,backlog,test,sheet}[tool]||home)(s,d);
    return '<div class="ds-main"><header class="ds-heading"><div>'+nav+'<h1>'+title+'</h1></div>'+jump('log','Evidence','note')+'</header>'+content+'</div>';
  }

  // Analytics compares unique starts and order IDs in equally long reporting windows.
  const groups=[['All mobile',2000,1500,1200],['Older phones',800,600,300],['Newer phones',1200,900,900]];
  function analytics(s,d) {
    const [name,starts,prev,now]=groups[d.segment];
    const actual=s.variant ? prev : now;
    const delta=(prev-now)*100/starts;
    const filter='<div class="ds-segs" role="group" aria-label="Device group">'+groups.map(([n],i)=>btn('seg',i,n,'ds-seg','aria-pressed="'+(d.segment===i)+'"')).join('')+'</div>';
    const bar=(a,n,cls='')=>'<div class="ds-bar '+cls+'"><div><span>'+a+'</span><b>'+count(n)+' / '+count(starts)+'</b></div><div class="ds-track"><i style="width:'+(n*100/starts)+'%"></i></div></div>';
    const report = s.ev.funnel?
      box('Mobile checkout   ·   '+name,'<div class="ds-line"><h2>Tracked purchases</h2>'+reviewed()+'</div><p>Purchase events per checkout start</p>'+bar('Prior week',prev)+bar('Latest week',now,delta?'ds-bars-down':'')+
        '<p class="ds-foot">One start per checkout ID. Repeat events are removed. Each period covers seven days.</p>') :
      investigate(s,'funnel','Is the drop real?','Pull the last two weeks of checkout activity and compare device groups. The dashboard counts app events.','Run checkout report');
    const ledger=s.ev.ledger ? box('Payment records   ·   '+name,'<div class="ds-line"><h2>Settled orders</h2>'+reviewed()+'</div><p>Unique order IDs before refunds</p>'+
      '<div class="ds-table"><table><thead><tr><th>Record</th><th>Prior</th><th>Latest</th></tr></thead><tbody>'+
      [['Payments',prev,actual],['Tickets issued',prev,actual],['Platform fees','$'+count(prev*4),'$'+count(actual*4)]].concat(s.ev.funnel?[['Missing events',0,actual-now]]:[]).map(([k,a,b])=>'<tr><th>'+k+'</th><td>'+count(a)+'</td><td>'+count(b)+'</td></tr>').join('')+
      '</tbody></table></div><p class="ds-foot">Each successful order creates one ticket. A recorded event is not proof that money changed hands.</p>') :
      investigate(s,'ledger','Verify against finance','Match successful payments with issued tickets by order ID, independent of the app dashboard.','Reconcile orders');
    const practice=s.ev.funnel ? box('Analyst’s notebook','<h3>How far did tracked completion fall?</h3><p>Calculate the difference between the two rates for '+name.toLowerCase()+'. Use percentage points, rounded to one decimal if needed.</p>'+
      '<div class="ds-line ds-math"><label><input type="text" inputmode="decimal" id="ds-rate" maxlength="8" aria-label="Drop in percentage points" placeholder="0.0" value="'+window.G.esc(d.math?.[d.segment]?.val||'')+'"> pp</label>'+btn('check','', 'Check calculation','btn alt')+'</div>'+
      (d.math?.[d.segment]?'<p class="ds-explain" role="status">'+(d.math[d.segment].ok ? 'Correct. '+prev*100/starts+'% to '+now*100/starts+'% is a difference of '+delta+' percentage points.' : 'Divide each event count by its own start count and multiply by 100. Subtract the later rate from the earlier one.')+'</p>':'')) : '';
    const kpis=[
      ['Checkout starts', count(starts), 'Each week'],
      ['Reported completion',s.ev.funnel ? (now*100/starts)+'%' : '—',s.ev.funnel?'Prior week '+(prev*100/starts)+'%':'Run the report'],
      ['Settled conversion',s.ev.ledger?(actual*100/starts)+'%':'—',s.ev.ledger?'Prior week '+(prev*100/starts)+'%':'Reconcile orders'],
      ['Untracked sales',s.ev.ledger&&s.ev.funnel?count(actual-now):'—',s.ev.ledger&&s.ev.funnel?'Settled less tracked':'Compare both sources']
    ];
    const stats=(s.ev.funnel||s.ev.ledger)?filter+'<div class="ds-kpis" aria-live="polite">'+kpis.map(([l,n,m])=>'<div><span>'+l+'</span><strong>'+n+'</strong><small>'+m+'</small></div>').join('')+'</div>':'';
    const copy=s.ev.ledger?'<div class="ds-line"><span class="muted">Model the fee impact for '+name.toLowerCase()+'.</span>'+btn('open-sheet','',icon('list')+' Open workbook','btn alt')+'</div>':'';
    return (typeof Flow==='undefined'?'':'<div>'+jump('trace','Trace the money','chart')+'</div>')+stats+'<div class="ds-columns">'+report+ledger+'</div>'+copy+(stats?'<div>'+askAI('data')+'</div>':'')+(practice?'<details><summary>Optional calculation practice</summary>'+practice+'</details>':'');
  }

  // Company mail and decision directory
  const letters={
    memo:['sofia','Sofia Reyes','Start here this morning','8:55 AM'],
    model:['marcus','Marcus Cole','Fwd: How our service fee works','8:28 AM'],
    authority:['sofia','Sofia Reyes','Team charter and decision owners','Fri 4:20 PM']
  };
  const staff = [
    ['sofia','Sofia Reyes','Head of Product','Approves delivery dates shared outside Afterglow.'],
    ['marcus','Marcus Cole','CEO','Sets service fees and the quarterly commercial target.'],
    ['daniel','Daniel Park','Engineering Lead','Estimates work and owns releases and rollbacks.'],
    ['vanessa','Vanessa Cruz','Sales Director','Manages accounts and negotiates with venues.'],
    ['camila','Camila Torres','Customer Success','Handles ticket issues and coordinates buyer follow-up.'],
    ['val','Val Santos','Mirage owner','Runs the venue and makes decisions about the door team.']
  ];
  function directory(full=false){
    return '<div class="ds-directory">'+staff.map(([id,n,role,job])=>btn('contact',id,window.G.face(id,40)+'<span class="ds-text"><strong>'+n+'</strong><span>'+role+'</span>'+(full?'<span class="ds-job">'+job+'</span>':'')+'</span>'+icon('chat',18),'ds-person','aria-label="Message '+n+'"')).join('')+'</div>';
  }
  function docs(s,d) {
    d.mail ||= [];d.drafts ||= {};
    if(d.composing && d.drafts[d.composing])return compose(d,d.drafts[d.composing]);
    if(!d.doc)return inbox(s,d);
    const thread=d.mail.find(t=>t.id===d.doc);
    if(thread)return correspondence(s,d,thread);
    const [face,from,subject,stamp]=letters[d.doc];
    const header='<div class="ds-line">'+btn('letter','',icon('back',17)+' Inbox','ds-back')+(s.ev[d.doc]?reviewed():'')+'</div>'+
      '<h2>'+subject+'</h2><div class="ds-from">'+window.G.face(face,42)+'<div><b>'+from+'</b><p>To you · '+stamp+'</p></div></div>';
    let b='';
    if(d.doc==='memo'){
      b='<p>Morning, '+window.G.esc(s.player)+'. I’ll be in investor meetings until noon. You have a clean slate on priorities, and the team needs a decision they can act on.</p><p>Bring me your read on how the business works, who is affected and what we should do first. I’d like to hear what can wait, too. Flag the biggest thing you don’t know yet.</p><p>We’ve got a test account. Try buying a ticket and asking for your money back. The buyer and the venue see different sides of that transaction.</p><p>See you at noon.<br>Sofia</p>'+btn('tool','test',icon('ticket')+' Open test account','btn alt');
    } else if(d.doc==='model'){
      const qty=5, r=d.refunds;
      b='<p>Forwarding Finance’s breakdown. A $44 card charge doesn’t mean we made $44. The venue gets the face value. We keep the service fee on completed tickets.</p>'+
       '<div class="ds-columns">'+box('One purchase',entries([['Ticket for Mirage','$40.00'],['Service fee','$4.00'],['Buyer pays','$44.00']]))+
       box('Afterglow',entries([['Fee revenue','$4.00'],['Processing','−$1.50'],['Before fixed costs','$2.50']]))+'</div>'+
       '<p>When we refund the whole order, the $40 payout and $4 fee both reverse. The processor still charges us $1.50. Last quarter we retained $120,000 in fees, with $24,000 from Mirage.</p>'+
       box('Finance practice','<h3>Five tickets sold</h3><p>Change the number of full refunds to see what Afterglow keeps.</p>'+
       '<div class="ds-adjust">'+btn('refunds','-1',icon('minus'),'btn ghost','aria-label="One fewer refund" '+(r===0?'disabled':''))+'<b>'+r+' refunded</b>'+btn('refunds','1',icon('plus'),'btn ghost','aria-label="One more refund" '+(r===qty?'disabled':''))+'</div>'+
       '<div aria-live="polite">'+entries([['Fee revenue',money((qty-r)*4)],['Processing',money(-qty*1.5)],['Before fixed costs',money((qty-r)*4-qty*1.5)]])+'</div>');
    } else {
      b='<p>You set priorities with the product team. You can propose an experiment or a change of scope today. Check who has the final call before promising a date, price or rollout.</p>'+directory(true);
    }
    const reply=btn('reply',d.doc,icon('send')+' Reply','btn');
    const workbook=d.doc==='model'?btn('tool','sheet',icon('list')+' Model a scenario','btn alt'):'';
    return '<article class="ds-letter">'+header+b+'<div class="row wrap">'+reply+workbook+'</div></article>';
  }

  function supportCases(s){
    return [
      ['841','Jules R.','Checkout interrupted','Buyer · Older phone · Fri 8:43 PM',
       s.variant ? 'After I pressed Pay, it spun and I never saw a receipt. I was afraid to press Pay again. I found my ticket in the app just before the doors opened.' : 'I pressed Pay and the card form froze. I waited a minute and tried again. No charge, no ticket. My friends ended up going in without me.',
       s.variant ? 'Ticket ID is valid. Email arrived later. One completed payment, no purchase event.' : 'No payment authorization or ticket found. Both attempts came from the same account.'],
      ['854','Mara D.','No email at the door','Buyer · Older phone · Fri 9:26 PM',
       s.variant ? 'I paid for my ticket on the ride over. The email arrived after I got inside. The host had to show me how to open my wallet.' : 'I kept checking my email after the form stopped. No ticket. The door host let me use a newer phone and I was finally able to pay.',
       s.variant ? 'One paid order. Wallet ticket was there before the receipt email arrived.' : 'Only the second device has a payment record. The original checkout never reached the processor.'],
      ['862','Nico B.','Two lines, one list','Door host · Mirage · Fri 10:12 PM',
       'We’ve got a VIP lane but only one list. Someone has to leave the scanner and walk back to the desk every time a guest says their name is on it.',
       'Host reports delays during the first rush. We have no measured wait times yet. Val Santos runs the venue.'],
      ['891','Remy A.','Full refund question','Buyer · Newer phone · Sat 6:08 PM',
       'I got my ticket right away. My plans changed so I asked for a refund. Will I get the booking fee back, too?',
       'Canceled before entry. A full refund includes the service fee. This is an example from another device, not a representative sample.']
    ];
  }
  function support(s,d) {
    if (!s.ev.tickets) return investigate(s,'tickets','Weekend inbox','Camila’s team pulled four conversations from the weekend, including a report from the venue. Read the original messages with the support notes attached.','Review cases');
    const cases=supportCases(s);
    const [id,n,t,ctx,quote,body]=cases[d.ticket];
    return '<div class="ds-cols ds-cases">'+box('Support sample', '<div class="ds-case-list">'+cases.map(([ref,who,subject],i)=>btn('case',i,'<span class="ds-text"><span>'+who+' · #'+ref+'</span><strong>'+subject+'</strong></span>'+icon('chevron',16),'ds-person','aria-pressed="'+(i===d.ticket)+'"')).join('')+'</div>')+
      box('Case #'+id,'<h2>'+t+'</h2><p>'+n+' · '+ctx+'</p><blockquote>“'+quote+'”</blockquote><h3>Support note</h3><p>'+body+'</p><div class="ds-action">'+btn('contact',d.ticket===2?'val':'camila',icon('chat')+(d.ticket===2?'Message Val':'Message Camila'),'btn alt')+'</div>')+'</div><p class="ds-help">'+icon('info',17)+'These cases describe individual experiences. Use the order records to estimate how common each problem is.</p>';
  }
  function backlog(s,d){
    if(d.issueDraft&&d.editing)return editIssue(s,d);
    if (!s.ev.bugs) return investigate(s,'bugs','What can fit this week?','Daniel has 38 open bugs. Review the latest severity notes and estimates before you make a commitment.','Review backlog')+
      (d.issueDraft?'<div>'+btn('new-issue','',icon('docs')+' Resume issue','btn alt')+'</div>':'')+(s.issues?.length?board(s):'');
    s.issues ||= [];
    const projects=[
      ['Repair mobile checkout',5,'Fix the payment form and run a regression test on older devices.','reliability'],
      ['Repair event tracking',3,'Fix missing events and backfill by order ID.','reliability'],
      ['Recover affected orders',2,'Have support verify missing tickets against payment records.','reliability'],
      ['Triage the backlog',2,'Triage and patch both urgent defects in slot one or two. A third-slot start clears only one.','reliability'],
      ['Interview buyers',1,'Observe a checkout and review the customer journey.','discovery'],
      ['Pilot a guest list',2,'Try a manual export with the Mirage host for a single night.','venue'],
      ['Full VIP reservations',15,'Build booking, list management and door check-in. This needs more than one week.','venue']
    ];
    const estimates='<div class="ds-cols">'+box('Daniel Park · Monday estimates','<h2>10 engineering days</h2><p>Available capacity this week across the team. Estimates include testing and handoff time.</p>'+
      '<div class="ds-filter">'+[['','All'],['reliability','Reliability'],['discovery','Research'],['venue','Venue']].map(([id,l])=>btn('filter',id,l,'ds-seg','aria-pressed="'+(id===(d.filter||''))+'"')).join('')+'</div>'+
      '<div class="ds-estimates">'+projects.map(([name,n,detail,type])=>(!d.filter||d.filter===type)?
      '<details><summary><span>'+name+'</span><b class="'+(n>10?'ds-alert':'')+'">'+n+(n===1?' day':' days')+'</b></summary><p>'+detail+'</p></details>':'').join('')+'</div>')+
      box('Bug queue','<h2>38 open bugs</h2><p>2 high priority · 9 medium · 27 low</p>'+
      '<div class="ds-issue"><b>AG-421 · High</b><h3>Retry lock resets</h3><p>Returning to an older phone’s payment form clears the warning about an earlier attempt. The retry guard is separate from the payment form repair.</p>'+btn('new-issue','421','Draft a task','ds-back')+'</div>'+
      '<div class="ds-issue"><b>AG-424 · High</b><h3>Receipt lookup stalls</h3><p>Support’s search times out on long guest lists. A faster lookup can help verify tickets independently of the app report.</p>'+btn('new-issue','424','Draft a task','ds-back')+'</div>'+
      '<div class="ds-action"><button type="button" data-a="plan-step" data-id="1" class="btn">'+icon('plan')+' Plan priorities</button>'+btn('contact','daniel',icon('chat')+' Message Daniel','btn alt')+'</div>')+'</div>';
    const tabs=[['queue','Backlog & estimates'],['tasks','My issues · '+s.issues.length]];
    const pane=d.board||'queue';
    return '<div class="ds-line"><div class="ds-segs" role="group" aria-label="Engineering view">'+tabs.map(([k,l])=>btn('board',k,l,'ds-seg','aria-pressed="'+(k===pane)+'"')).join('')+'</div>'+btn('new-issue','',icon(d.issueDraft?'docs':'plus')+(d.issueDraft?'Resume issue':'Create issue'),'btn')+'</div>'+(pane==='tasks'?board(s):estimates);
  }

  const touch = (title,detail) => window.G.record(title, detail);
  const warn = text => {window.G.toast(text);return false;};
  const person = k => k==='me'?'You':staff.find(([id])=>id===k)?.[1]||'Choose a contact';
  const opts = (pairs,value) => pairs.map(([v,l])=>'<option value="'+escape(v)+'" '+(value===v?'selected':'')+'>'+escape(l)+'</option>').join('');
  function inbox(s,d) {
    const pane=d.mailFolder||'inbox';
    const drafts=Object.entries(d.drafts);
    const links=[['inbox','Inbox'],['sent','Sent'],['drafts','Drafts · '+drafts.length]].map(([k,title])=>btn('folder',k,title,'ds-seg','aria-pressed="'+(k===pane)+'"')).join('');
    function item(action,id,face,from,subject,stamp,tag){
      return btn(action,id,window.G.face(face||'player',42)+'<span class="ds-text"><span class="ds-line"><b>'+escape(from)+'</b><span>'+escape(stamp)+'</span></span><strong>'+escape(subject||'Untitled email')+'</strong></span>'+(tag||icon('chevron')),'ds-mail');
    }
    const sent=pane==='sent';
    const messages=pane==='drafts'?drafts.map(([ref,m])=>item('resume',ref,m.to,person(m.to),m.subject,'Draft')).join(''):
      [...d.mail].sort((a,b)=>b.entries.at(-1).time-a.entries.at(-1).time).map(t=>item('thread',t.id,t.to,(sent?'To ':'')+person(t.to),t.subject,window.G.time(t.entries.at(-1).time),' <span class="pill">'+t.entries.length+'</span>')).join('');
    const originals=pane==='inbox'?Object.entries(letters).map(([id,[who,from,subject,stamp]])=>item('letter',id,who,from,subject,stamp,id==='memo'?'':s.ev[id]?reviewed():price(info(s)[id][0]))).join(''):'';
    return '<div class="ds-line"><div class="ds-segs" role="group" aria-label="Mailbox">'+links+'</div>'+btn('compose','',icon('plus')+' Compose','btn')+'</div><div class="ds-cols">'+
      box('Afterglow mail','<div class="ds-mails">'+(messages+originals||'<p>'+(sent?'You haven’t sent any email yet.':'No saved drafts.')+'</p>')+'</div><p class="ds-foot">'+(pane==='inbox'?'Attachments take the time shown. Rereading is free. ':'')+'Mail stays in the simulation.</p>')+box('Team chat',directory())+'</div>';
  }
  function compose(d,draft){
    const reply=Boolean(draft.thread);
    const choices=[['','Select a recipient'],...staff.map(([id,name,role])=>[id,name+' · '+role])];
    const controls='<label>To<select data-ds-mail="to" '+(reply?'disabled':'')+'>'+opts(choices,draft.to)+'</select></label>'+
      '<label>Subject<input data-ds-mail="subject" maxlength="72" '+(reply?'readonly':'')+' placeholder="A clear subject" value="'+escape(draft.subject)+'"></label>'+
      '<label>Message<textarea rows="6" data-ds-mail="body" maxlength="600" placeholder="What do you need from this person? What will you do next?">'+escape(draft.body)+'</textarea></label>';
    const previous=d.mail.find(t=>t.id===draft.thread)?.entries.at(-1);
    const context=previous?'<blockquote class="ds-quote"><b>'+escape(person(draft.to))+'</b><p>'+escape(previous.text)+'</p></blockquote>':'';
    return '<article class="ds-letter ds-editor"><div class="ds-line">'+btn('save-draft','',icon('back',17)+' Save draft','ds-back')+'<span class="ds-kind">Simulated email</span></div>'+context+controls+
      '<div class="ds-line">'+askAI('email')+btn('send','',icon('send')+' Send email '+price(5),'btn ds-buy')+btn('discard-mail','','Discard draft','btn ghost')+'</div><p class="ds-foot">Replies also appear in Messages. Your commitments carry into meetings. No external email is sent.</p></article>';
  }
  function correspondence(s,d,t){
    return '<article class="ds-letter ds-thread"><div class="ds-line">'+btn('folder',d.mailFolder||'inbox',icon('back',17)+' Back to mail','ds-back')+btn('contact',t.to,icon('chat',16)+' Message '+person(t.to).split(' ')[0],'btn ghost')+'</div><h2>'+escape(t.subject)+'</h2>'+
      t.entries.map(m=>'<section><div class="ds-line"><div class="row">'+window.G.face(m.from,32)+'<b>'+(m.from==='player'?'You':person(m.from))+'</b></div><small class="muted">'+window.G.time(m.time)+'</small></div><p>'+escape(m.text)+'</p></section>').join('')+
      btn('reply',t.id,icon('send')+' Reply','btn')+'</article>';
  }
  function startDraft(s,d,ref='new',to='',subject='',body='',thread=''){
    d.drafts ||= {};d.mail ||= [];
    d.drafts[ref] ||= {to,subject:subject.slice(0,72),body:body.slice(0,600),thread};
    d.composing=ref;s.tool='docs';
    scrollTop();
  }
  function mailSend(s,d){
    const ref=d.composing,m=d.drafts[ref],to=m.to,subject=m.subject.trim(),text=m.body.trim();
    if(!staff.some(([key])=>key===to))return warn('Choose the person you want to reach.');
    if(!subject||!text)return warn('Write a subject and a message first.');
    const stamp=s.min;
    return window.Chat.send(s,to,text,{channel:'email',subject,cost:5,done:reply=>{
      let t=d.mail.find(t=>t.id===m.thread);
      if(!t){t={to,subject,id:'thread'+d.mail.length,entries:[]};d.mail.push(t);}
      t.entries.push({from:'player',text,time:stamp},{from:to,text:reply,time:s.min});
      d.composing='';d.doc=t.id;d.mailFolder='inbox';delete d.drafts[ref];
      scrollTop();
      if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
        const thread=document.querySelector('.ds-thread');
        if(thread && !document.querySelector('dialog[open]')) thread.lastElementChild?.scrollIntoView({block:'nearest'});
      });
    }});
  }

  // The board records proposed work. Only priorities selected in the brief use release capacity.
  const stages=['Triage','Ready','Deferred'],priorities=['High','Medium','Low'];
  const owners=['daniel','camila','sofia','vanessa','me'];
  const daysWord = n=>n+(n===1?' day':' days');
  function board(s){
    const ready=s.issues.filter(i=>i.stage==='Ready').reduce((n,t)=>n+t.days,0);
    const planner='<button type="button" data-a="plan-step" data-id="1" class="btn alt">'+icon('plan')+' Plan priorities</button>';
    const card = i => '<article class="ds-card"><div class="ds-line"><span>'+escape(i.id)+'</span><b class="ds-priority p'+priorities.indexOf(i.priority)+'">'+escape(i.priority)+'</b></div>'+
      '<h3>'+escape(i.title)+'</h3><div class="ds-line"><span class="row">'+window.G.face(i.owner==='me'?'player':i.owner,26)+person(i.owner)+'</span><span>'+daysWord(i.days)+'</span></div>'+
      '<details><summary>Acceptance criteria</summary><p>'+escape(i.criteria)+'</p>'+(i.tradeoff?'<b>Deferred</b><p>'+escape(i.tradeoff)+'</p>':'')+'</details>'+
      '<div class="ds-line">'+btn('edit-issue',i.id,'Edit','ds-back','aria-label="Edit '+i.id+'"')+btn('email-issue',i.id,icon('mail',16)+' Share','ds-back','aria-label="Email '+i.id+'"')+'</div>'+
      '<div class="ds-moves">'+stages.filter(k=>k!==i.stage).map(k=>btn('move',i.id+'-'+k,'Move to '+k,'btn ghost','aria-label="Move '+i.id+' to '+k+'"')).join('')+'</div></article>';
    return (s.ev.bugs?'<div class="ds-boardbar"><div><div class="eyebrow">Ready for review</div><h2 class="'+(ready>10?'ds-over':'')+'">'+ready+' / 10 team-days</h2></div><div><p>'+(ready>10?'Over by '+daysWord(ready-10)+'. Reduce scope or defer an issue.':'Add your issues to the brief to propose them for this week.')+'</p><span class="muted">The brief sets the final schedule.</span></div>'+planner+'</div>':'<div class="ds-line"><h2>My issues</h2>'+planner+'</div>')+
      '<div class="ds-board">'+stages.map(k=>{
        const list=s.issues.filter(i=>i.stage===k).sort((a,b)=>priorities.indexOf(a.priority)-priorities.indexOf(b.priority));
        return '<section class="ds-lane"><div class="ds-line"><h3>'+k+'</h3><span class="pill">'+list.length+'</span></div>'+(list.map(card).join('')||'<p class="muted">No issues here.</p>')+'</section>';
      }).join('')+'</div>';
  }
  function openIssue(s,d,ref=''){
    if(!d.issueDraft){
      const item=s.issues?.find(i=>i.id===ref);
      const title=ref==='421'?'Investigate mobile checkout on older phones':ref==='424'?'Verify missing confirmations':'';
      d.issueDraft=item?{...item}:{id:'',title,owner:'daniel',stage:'Triage',priority:title?'High':'Medium',days:'',criteria:'',tradeoff:''};
    }else if(ref && ref!==d.issueDraft.id)window.G.toast('Finish or discard your existing issue draft first.');
    d.editing=true;scrollTop();
  }
  function editIssue(s,d){
    const i=d.issueDraft;
    const choose=(k,label,keys,who=false)=>'<label>'+label+'<select data-ds-issue="'+k+'">'+opts((who&&!i[k]?[['','Choose owner']]:[]).concat(keys.map(k=>[k,who?person(k):k])),i[k])+'</select></label>';
    return '<article class="ds-letter ds-editor"><div class="ds-line">'+btn('save-issue-draft','',icon('back',17)+' Save draft','ds-back')+'<span class="eyebrow">'+(i.id||'New issue')+'</span></div>'+
      '<label>Summary<input data-ds-issue="title" maxlength="72" placeholder="Describe the outcome in one line" value="'+escape(i.title)+'"></label>'+
      '<div class="ds-issue-fields">'+choose('owner','Owner',owners,true)+choose('priority','Priority',priorities)+choose('stage','Stage',stages)+
      '<label>Team-days<input data-ds-issue="days" inputmode="numeric" maxlength="2" placeholder="1–30" value="'+escape(i.days)+'"></label></div>'+
      '<label>Acceptance criteria<textarea rows="3" data-ds-issue="criteria" maxlength="420" placeholder="Given a specific situation, when someone takes an action, what should happen?">'+escape(i.criteria)+'</textarea></label>'+
      '<label>What would you defer? <small class="muted">Optional</small><textarea rows="2" data-ds-issue="tradeoff" maxlength="240" placeholder="What will have to wait, and why?">'+escape(i.tradeoff)+'</textarea></label>'+
      '<p class="ds-foot">Sort work by priority within each stage. A task over ten team-days needs a smaller scope before it fits in your brief.</p><div class="ds-line">'+askAI('issue')+btn('save-issue','',icon('check')+(i.id?' Update issue':' Create issue'),'btn')+btn('discard-issue','','Discard draft','btn ghost')+'</div></article>';
  }
  function saveIssue(s,d){
    const i=d.issueDraft;
    if(!i.title.trim()||!i.criteria.trim())return warn('Give this issue a summary and observable acceptance criteria.');
    if(!/^\d{1,2}$/.test(String(i.days).trim())||Number(i.days)<1||Number(i.days)>30)return warn('Estimate 1 to 30 whole team-days.');
    if(!owners.includes(i.owner)||!stages.includes(i.stage)||!priorities.includes(i.priority))return warn('Choose a valid owner, stage and priority.');
    s.issues ||= [];
    const issue={...i,id:i.id||'AG-'+(501+s.issues.length),title:i.title.trim(),criteria:i.criteria.trim(),days:Number(i.days),tradeoff:i.tradeoff.trim()};
    if(i.id)s.issues[s.issues.findIndex(t=>t.id===i.id)]=issue;
    else s.issues.push(issue);
    touch((i.id?'Updated ':'Created ')+issue.id,issue.title+' · '+person(issue.owner)+' · '+issue.priority+' · '+daysWord(issue.days));
    d.editing=false;d.issueDraft=null;d.board='tasks';scrollTop();
    window.G.toast(issue.id+' saved to '+issue.stage+'.');return true;
  }

  // A two-column spreadsheet. All money arithmetic uses integer cents.
  const sheetRows=[['starts','Checkout starts'],['orders','Settled orders'],['refunds','Full refunds'],['fee','Fee per order ($)'],['cost','Processing ($)']];
  function loadSheet(s,d){
    const [label,starts,old,latest]=groups[d.segment];
    const verified=s.ev.model||s.ev.test;
    const cells=(x,y)=>({starts:String(x),orders:String(y),refunds:'0',fee:verified?'4.00':'',cost:verified?'1.50':''});
    d.sheet=s.ev.ledger?{label,columns:[cells(starts,old),cells(starts,s.variant?old:latest)]}:{label:'Practice sample',columns:[cells(100,75),cells(100,60)]};
  }
  function evaluate(c){
    const counts=['starts','orders','refunds'];
    if(counts.some(k=>!/^\d{1,6}$/.test(c[k].trim())))return 'Use whole numbers for starts, orders and refunds.';
    if(!Number(c.starts)||Number(c.orders)>Number(c.starts))return 'Starts must be positive. Orders cannot exceed starts.';
    if(Number(c.refunds)>Number(c.orders))return 'Refunds cannot exceed settled orders.';
    const dollars=[c.fee,c.cost].map(x=>x.trim().replace(',','.'));
    if(dollars.some(x=>!/^\d{1,4}(?:\.\d{1,2})?$/.test(x)))return 'Enter the fee and processing cost in dollars with up to two decimal places.';
    const [fee,unit]=dollars.map(x=>Math.round(Number(x)*100));
    const rate=Number(c.orders)/Number(c.starts)*100;
    const f=(Number(c.orders)-Number(c.refunds))*fee;
    const cost=Number(c.orders)*unit;
    return {rate,f,cost,margin:f-cost,per:fee-unit};
  }
  function results(d){
    const [a,b]=d.sheet.columns.map(evaluate);
    const error=typeof a==='string'?'Prior week · '+a:typeof b==='string'?'Latest week · '+b:'';
    if(error)return {html:'<p class="ds-explain">'+error+'</p>'};
    const diff=(b.f-a.f)/100;
    const start=(c,i)=>c.orders+' / '+c.starts+' starts settled, '+c.refunds+' refunded, $'+c.fee+' fee, $'+c.cost+' cost';
    const summary=d.sheet.label+' · '+(d.sheet.edited?'Edited scenario':'Estimate')+'. Prior week '+start(d.sheet.columns[0])+'. Latest week '+start(d.sheet.columns[1])+'. Fees '+money(a.f/100)+' to '+money(b.f/100)+' ('+money(diff)+' change). Contribution '+money(a.margin/100)+' to '+money(b.margin/100)+'.';
    const cols=[['Paid conversion','rate'],['Net fees','f'],['Processing','cost'],['Contribution','margin'],['Per kept order','per']];
    return {summary,html:'<div class="ds-result-table"><table><thead><tr><th scope="col">Results</th><th scope="col">Prior</th><th scope="col">Latest</th></tr></thead><tbody>'+
      cols.map(([label,k])=>'<tr><th scope="row">'+label+'</th>'+[a,b].map(m=>'<td>'+(k==='rate'?m[k].toFixed(1)+'%':money(m[k]/100))+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></div><div class="ds-delta"><span>Change in fee revenue</span><strong class="'+(diff<0?'ds-over':'')+'">'+(diff>0?'+':'')+money(diff)+'</strong></div>'};
  }
  function sheet(s,d){
    if(!d.sheet||!d.sheet.edited)loadSheet(s,d);
    const out=results(d);
    const columns=['Prior','Latest'];
    const cells=sheetRows.map(([k,title],idx)=>'<tr><th scope="row"><span>'+(idx+1)+'</span>'+title+'</th>'+
      d.sheet.columns.map((col,n)=>'<td><input data-ds-cell="'+n+'-'+k+'" inputmode="'+(idx>=3?'decimal':'numeric')+'" maxlength="'+(idx>=3?7:6)+'" aria-label="'+columns[n]+' week '+title+'" placeholder="—" value="'+escape(col[k])+'"></td>').join('')+'</tr>').join('');
    const ledger=s.ev.ledger?btn('load-sheet','',icon('refresh',16)+' Reload '+groups[d.segment][0].toLowerCase()+' data','btn alt'):btn('tool','analytics',icon('chart')+' Review payments','btn alt');
    const intro='<div class="ds-line"><div><h2>Weekly contribution</h2><p class="muted">Change any cell to explore a scenario.</p></div>'+ledger+'</div>';
    const formula='<details class="ds-formula"><summary>How the formulas work</summary><p>Conversion = settled orders ÷ starts.<br>Net fees = (settled orders − full refunds) × fee.<br>Processing = settled orders × cost per order, including refunds.<br>Contribution = net fees − processing.<br>Per kept order = fee − cost per order.</p></details>';
    const source=d.sheet.label==='Practice sample'?'Illustrative values. Reconcile payments in Analytics before using real order counts.':'Based on a ledger snapshot. Both refund counts start at zero as an assumption.';
    const memo=s.ev.model?btn('memo-link','model',icon('mail',16)+' Fee memo','ds-back'):btn('memo-link','model',icon('mail',16)+' Fee memo '+price(5),'ds-back');
    return intro+'<div class="ds-columns ds-workbook">'+box('Inputs · '+escape(d.sheet.label),'<p>'+source+'</p><div class="ds-input-table"><table><thead><tr><th scope="col">A · Metric</th><th scope="col">B · Prior</th><th scope="col">C · Latest</th></tr></thead><tbody>'+cells+'</tbody></table></div><div class="ds-line">'+memo+btn('tool','analytics',icon('chart',16)+' Analytics','ds-back')+'</div>')+
      box('Live formulas','<div id="ds-output" aria-live="polite">'+out.html+'</div>'+formula+'<div class="ds-action">'+btn('pin-sheet','',icon('note')+' Save to notes','btn')+btn('email-sheet','',icon('mail')+' Email analysis','btn alt')+'</div>'+(s.sheetSummary?'<p class="ds-foot">Last saved analysis is in your private notes.</p>':''))+'</div>';
  }

  document.addEventListener('input',e=>{
    const target=e.target,attr=target.dataset;
    if(!attr||!current||current.page!=='desk'||current.phase!=='play')return;
    const d=data(current);
    if(attr.dsMail&&d.composing&&d.drafts[d.composing]&&['to','body','subject'].includes(attr.dsMail)){
      d.drafts[d.composing][attr.dsMail]=target.value;
    }else if(attr.dsIssue&&d.issueDraft&&['title','criteria','tradeoff','stage','owner','days','priority'].includes(attr.dsIssue)){
      d.issueDraft[attr.dsIssue]=target.value;
    }else if(attr.dsCell&&d.sheet){
      const [n,k]=attr.dsCell.split('-');
      if(!['0','1'].includes(n)||!sheetRows.some(([name])=>name===k))return;
      d.sheet.columns[n][k]=target.value;d.sheet.edited=true;
      const node=document.getElementById('ds-output');
      if(node)node.innerHTML=results(d).html;
    }else return;
    window.G.save();
  });

  // Simulated transactions use a fixed card and cannot touch a real payment method.
  function test(s,d) {
    const banner='<div class="ds-poster"><span>Mirage Rooftop</span><strong>Golden hour</strong><span>Friday · 8 PM · Sol Bay</span></div>';
    const ticket='<div class="ds-wallet"><strong>General admission</strong><span>1 guest · #AG-0286</span><div class="ds-barcode"></div><span>TEST TICKET / NOT VALID FOR ENTRY</span></div>';
    const choose='<div class="ds-segs" role="group" aria-label="Test device">'+[['current','Newer phone'],['old','Older phone']].map(([k,n])=>btn('device',k,n,'ds-seg','aria-pressed="'+(d.device===k)+'"')).join('')+'</div>';
    const forward=(step,title,i='')=>btn('flow',step,(i?icon(i):'')+title,'btn');
    let body='';
    if(!d.open){
      body=box('Test account','<h2>Take the buyer’s seat</h2><p>Buy a ticket, find it in your wallet and request a full refund. Keep an eye on what happens to the money.</p><p>All transactions are simulated. The test session includes both phones and unlimited retries.</p>'+choose+buy(s,'test','Start test session'));
    } else {
      const title=d.device==='old'?'Older phone':'Newer phone';
      const stage={
        buy:'<h2>Review your order</h2>'+entries([['General admission · 1','$40.00'],['Service fee','$4.00'],['Total','$44.00']])+'<p>Test card ···· 0841</p><div class="ds-action">'+forward('pay','Pay $44 in sandbox','ticket')+btn('swap','', 'Change device')+'</div>',
        failed:'<h2>Payment form frozen</h2><p>You tap Pay. The form stops responding. No ticket appears in your wallet.</p><div class="ds-action">'+forward('retry','Try on a newer phone')+'</div>',
        success:'<h2>'+(d.device==='old'?'Still waiting for a receipt?':'Payment received')+'</h2><p>'+(d.device==='old'?'The order page has closed. Your email inbox is still empty.':'A receipt arrived in your test inbox. Your ticket is available in Afterglow.')+'</p><div class="ds-action">'+forward('wallet','Open ticket wallet','ticket')+'</div>',
        wallet:'<h2>Ticket active</h2><p>The ticket is saved to your account. You can show it at the door.</p><div class="ds-action">'+forward('ask','Request full refund')+'</div>',
        ask:'<h2>Refund $44?</h2><p>This will cancel the ticket and return the face value and fee to the test card.</p><div class="ds-action">'+forward('refund','Confirm refund')+btn('flow','wallet','Keep ticket')+'</div>',
        done:'<h2>Refund issued</h2><p>Your ticket is no longer valid. The venue returns the face value. Afterglow returns the fee, but the processing cost stays.</p>'+entries([['Refund to buyer','$44.00'],['Venue keeps','$0.00'],['Platform fee retained','$0.00'],['Afterglow net contribution','−$1.50']])+'<div class="ds-action">'+btn('swap','','Test another purchase','btn alt')+btn('tool','docs','Open finance mail')+'</div>'
      };
      body=box('Sandbox · '+title,stage[d.step]||stage.buy);
    }
    const events=Array.isArray(d.trace)?d.trace:[];
    const logs=events.map(x=>'<div class="ds-trace">'+icon('check',16)+x+'</div>').join('');
    return '<div class="ds-cols ds-demo"><div>'+banner+(['wallet','ask'].includes(d.step)?ticket:'')+ (logs?box('System log',logs):'')+'</div>'+body+'</div>';
  }

  function scrollTop(){
    if(typeof requestAnimationFrame!=='function')return;
    requestAnimationFrame(()=>{
      const element=document.querySelector('.ds-main');
      if(!element)return;
      for(let p=element.parentElement;p&&p!==document.body;p=p.parentElement)if(p.scrollHeight>p.clientHeight)p.scrollTop=0;
    });
  }
  function review(s,d,id){
    const [mins,title,detail,src]=info(s)[id];
    if(!s.ev[id]&&!(id==='test'&&d.open)){
      if(!window.G.spend(mins,id==='test'?'Opened Afterglow test account':title,id==='test'?'Started a simulated order to inspect the buyer journey.':detail))return false;
      if(id==='test'){
        d.open=true; d.step='buy'; d.trace=[];
      } else window.G.gain(id,title,detail,src);
    }
    if(letters[id])d.doc=id;
    return true;
  }
  function flow(d,id,s){
    if(!d.open)return;
    if(id==='pay'&&d.step==='buy'){
      if(d.device==='old'&&!s.variant){
        d.trace=['Payment request never reached the processor.','No charge, ticket or purchase event.'];
        d.step='failed';return;
      }
      d.trace.push('Payment settled. One ticket issued.',d.device==='old'?'No purchase event. Receipt email delayed.':'Purchase event recorded. Receipt sent.');
      d.step='success';
    }else if(id==='retry'&&d.step==='failed'){
      d.device='current'; d.trace.push('Switched to a newer phone.'); d.step='buy';
    }else if(id==='wallet'&&['success','ask'].includes(d.step)){
      if(d.step==='success')d.trace.push('Wallet ticket retrieved.');
      d.step='wallet';
    }else if(id==='ask'&&d.step==='wallet')d.step='ask';
    else if(id==='refund'&&d.step==='ask'){
      d.step='done'; d.trace.push('Ticket revoked. Payment and fee returned.');
      const [,t,b,src]=info(s).test;
      if(!s.ev.test)window.G.gain('test',t,b,src);
      else window.G.toast('Test refund complete.');
    }
  }
  function act(a,id,s){
    if(s.phase!=='play')return false;
    const d=data(s);
    switch(a){
      case 'desk-compose':
        startDraft(s,d);break;
      case 'desk-folder':
        d.composing='';d.mailFolder=id;d.doc='';scrollTop();break;
      case 'desk-thread':
        d.composing='';d.doc=id;scrollTop();break;
      case 'desk-resume':
        d.composing=id;scrollTop();break;
      case 'desk-save-draft':
      case 'desk-discard-mail':
        if(a==='desk-discard-mail')delete d.drafts[d.composing];
        d.composing='';d.doc='';d.mailFolder=a==='desk-save-draft'?'drafts':'inbox';scrollTop();break;
      case 'desk-reply':{
        const t=d.mail.find(t=>t.id===id);
        if(t)startDraft(s,d,id,t.to,t.subject,'',id);
        else if(letters[id])startDraft(s,d,id,letters[id][0],'Re: '+letters[id][2]);
        break;
      }
      case 'desk-send':return mailSend(s,d);
      case 'desk-board':
        d.board=id;scrollTop();break;
      case 'desk-new-issue':
      case 'desk-edit-issue':
        openIssue(s,d,id);break;
      case 'desk-save-issue':
        return saveIssue(s,d);
      case 'desk-save-issue-draft':
      case 'desk-discard-issue':
        if(a==='desk-discard-issue')d.issueDraft=null;
        d.editing=false;scrollTop();break;
      case 'desk-move':{
        const stage=id.split('-').at(-1);
        const issue=s.issues.find(i=>i.id===id.slice(0,-stage.length-1));
        if(!issue||!stages.includes(stage))return false;
        issue.stage=stage;
        if(d.issueDraft?.id===issue.id)d.issueDraft.stage=stage;
        touch('Moved '+issue.id+' to '+stage,issue.title);
        window.G.toast(issue.id+' moved to '+stage+'.');break;
      }
      case 'desk-email-issue':{
        const t=s.issues.find(t=>t.id===id);
        if(!t)return false;
        const who=t.owner==='me'?'daniel':t.owner;
        startDraft(s,d,'share'+t.id+'-'+(d.mail?.length||0),who,t.id+' · '+t.title,'Please review this proposal for '+daysWord(t.days)+'.\n\n'+t.title+'\n\nAcceptance criteria\n'+t.criteria+'\n\nWhat risks should we address first?');
        break;
      }
      case 'desk-memo-link':
        if(!review(s,d,'model'))return false;
        s.tool='docs';d.composing='';scrollTop();break;
      case 'desk-open-sheet':
        if(!d.sheet||!d.sheet.edited)loadSheet(s,d);
        else if(d.sheet.label!==groups[d.segment][0])window.G.toast('Your edits are still here. Use Reload to import this segment.');
        s.tool='sheet';scrollTop();break;
      case 'desk-load-sheet':
        loadSheet(s,d);window.G.toast('Scenario reset from the selected records.');break;
      case 'desk-pin-sheet':
      case 'desk-email-sheet':{
        const {summary}=results(d);
        if(!summary)return warn('Correct the highlighted workbook inputs first.');
        if(a==='desk-email-sheet'){
          startDraft(s,d,'analysis'+(d.mail?.length||0),'marcus','Mobile checkout · weekly fee estimate',summary+'\n\n');
        }else{
          if((s.notes||'').includes(summary))return warn('This analysis is already in your notes.');
          const next=[s.notes,'Workbook · '+summary].filter(Boolean).join('\n\n');
          if(next.length>6000)return warn('Your notebook is full. Trim an older note first.');
          s.notes=next;s.sheetSummary=summary;touch('Saved workbook analysis',summary);
          window.G.toast('Saved in Notes · My notes.');
        }
        break;
      }
      case 'desk-tool':
        s.tool=id; d.doc='';d.composing='';d.mailFolder='inbox';scrollTop(); break;
      case 'desk-contact':
        s.contact=id; window.G.go('chat');scrollTop();break;
      case 'desk-review':
        if(!review(s,d,id))return false;
        scrollTop(); break;
      case 'desk-letter':
        if(id==='memo'||id==='')d.doc=id;
        else if(!review(s,d,id))return false;
        scrollTop();break;
      case 'desk-filter': d.filter=id;break;
      case 'desk-case': d.ticket=Number(id);break;
      case 'desk-seg': d.segment=Number(id);break;
      case 'desk-device':d.device=id;break;
      case 'desk-flow':flow(d,id,s);break;
      case 'desk-swap':
        d.device=d.device==='old'?'current':'old';d.trace=[];d.step='buy';break;
      case 'desk-refunds':d.refunds=Math.max(0,Math.min(5,d.refunds+Number(id)));break;
      case 'desk-check':{
        let val=document.getElementById('ds-rate')?.value.trim().replace(',','.');
        if(!val||!Number.isFinite(Number(val))){window.G.toast('Enter a number of percentage points.');return false;}
        const [,starts,prev,now]=groups[d.segment];
        const diff=(prev-now)*100/starts;
        d.math ||= {};
        d.math[d.segment]={val,ok:Math.abs(Math.abs(Number(val))-diff)<.01};break;
      }
      default:return false;
    }
    return true;
  }

  // Context is restricted to the open item. Never forward a hidden variant, inactive
  // message thread, unopened record or another draft to the player's assistant.
  function assistant(s){
    const d=s.desk;
    if(s.phase!=='play'||s.page!=='desk'||!s.tool||!d)return null;
    const brief=(title,body)=>({title:String(title).slice(0,150),body:String(body).slice(0,1800)});
    if(s.tool==='docs'){
      const draft=d.composing&&d.drafts?.[d.composing];
      const thread=d.mail?.find(t=>t.id===(draft?draft.thread:d.doc));
      if(draft){
        const context=thread?.entries.at(-1)?.text;
        return brief('Email draft · '+(draft.subject||'No subject'),[
          'To '+(draft.to?person(draft.to):'recipient not selected'),
          draft.body||'Empty draft',context?'Previous reply: '+context:''
        ].filter(Boolean).join('\n'));
      }
      if(thread)return brief('Mail · '+thread.subject,thread.entries.slice(-3).map(m=>(m.from==='player'?'PM':person(m.from))+': '+m.text).join('\n').slice(-1800));
      if(d.doc==='memo')return brief(letters.memo[2],'Sofia asks for your read on the business, who is affected, what to prioritize and what to defer. Include the biggest unknown. You can test a buyer purchase and refund before noon.');
      if(d.doc==='model'&&s.ev.model)return brief(letters.model[2],s.ev.model.body+' Last quarter fees $120,000, including $24,000 from Mirage. Exercise: 5 sales and '+d.refunds+' refunds.');
      if(d.doc==='authority'&&s.ev.authority)return brief(letters.authority[2],staff.map(([,n,role,job])=>n+' · '+role+' · '+job).join('\n'));
      return null;
    }
    if(s.tool==='support'&&s.ev.tickets){
      const [id,who,title,detail,quote,note]=supportCases(s)[d.ticket];
      return brief('Case #'+id+' · '+title,who+' · '+detail+'\nBuyer or host account: '+quote+'\nSupport note: '+note);
    }
    if(s.tool==='analytics'&&(s.ev.funnel||s.ev.ledger)){
      const [group,starts,prior,events]=groups[d.segment],lines=['Prior and latest 7-day periods. '+starts+' checkout starts in each.'];
      if(s.ev.funnel)lines.push('Tracked purchase events: '+prior+' then '+events+'.');
      if(s.ev.ledger){
        const orders=s.variant?prior:events;
        lines.push('Settled orders and issued tickets: '+prior+' then '+orders+'. Platform fees before refunds: $'+(4*prior)+' then $'+(4*orders)+'.');
      }
      return brief('Mobile analytics · '+group,lines.join('\n'));
    }
    if(s.tool==='sheet'&&d.sheet)return brief('Workbook · '+d.sheet.label,'Player assumptions. '+(results(d).summary||'Incomplete working model. Inputs for prior and latest weeks: '+JSON.stringify(d.sheet.columns)));
    if(s.tool==='backlog'){
      const issue=t=>[t.title,t.criteria,t.tradeoff?'Deferred: '+t.tradeoff:'',t.owner?'Owner: '+person(t.owner):'No owner selected',t.days?t.days+' team-days':'',t.stage,t.priority].filter(Boolean).join(' · ');
      if(d.editing&&d.issueDraft)return brief('Issue draft · '+(d.issueDraft.title||'Untitled'),issue(d.issueDraft));
      if(d.board==='tasks'||!s.ev.bugs)return s.issues?.length?brief('My engineering issues',s.issues.map(i=>i.id+' '+issue(i)).join('\n')):null;
      return brief('Backlog & estimates',s.ev.bugs.body+' High priority defects affect retry locks and receipt lookup. Check actual payment records before changing the checkout or the event counter.');
    }
    if(s.tool==='test'&&d.open)return brief('Ticket sandbox · '+(d.device==='old'?'Older phone':'Newer phone'),['Current step: '+d.step,...(d.trace||[])].join('\n'));
    return null;
  }
  function paste(s,target,text,title){
    if(s.phase!=='play'||!['email','issue'].includes(target)||typeof text!=='string'||!text.trim())return false;
    const d=data(s),body=text.trim(),heading=String(title||'').replace(/[\r\n]+/g,' ').trim().slice(0,72);
    if(target==='email'){
      // Every suggestion has its own draft; a reply in progress remains in Drafts.
      const to=s.page==='desk'&&s.tool==='docs'?d.drafts?.[d.composing]?.to||d.mail?.find(t=>t.id===d.doc)?.to||letters[d.doc]?.[0]||'':'';
      let i=1;
      while(d.drafts?.['assisted'+i])i++;
      startDraft(s,d,'assisted'+i,to,heading,body);
      d.mailFolder='drafts';d.doc='';
    }else{
      const old=d.issueDraft;
      if(old&&(old.id||old.title||old.criteria||old.tradeoff||old.days||old.owner!=='daniel'||old.stage!=='Triage'||old.priority!=='Medium'))return false;
      d.issueDraft={id:'',title:heading,criteria:body.slice(0,420),tradeoff:'',days:'',owner:'',priority:'Medium',stage:'Triage'};
      d.editing=true;d.board='tasks';s.tool='backlog';scrollTop();
    }
    if(body.length>(target==='email'?600:420))window.G.toast('The draft was shortened to fit. Review before using it.');
    s.page='desk';return true;
  }
  window.Desk={view,act,assistant,paste,groups,review:(s,id)=>s.phase==='play'&&Object.hasOwn(info(s),id)&&review(s,data(s),id)};

})();
