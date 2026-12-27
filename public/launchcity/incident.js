// Hands-on replay of the older-device checkout. Share the Desk session fee and
// transaction rules, but leave any unfinished order in the workspace untouched.
const Incident = (() => {
  'use strict'
  const state = s => s.incident ??= {screen:'pay',checked:false}
  const tabNames = {wallet:'Wallet',bank:'Bank',mail:'Email'}
  const tabIcons = {wallet:'ticket',bank:'bag',mail:'mail'}
  const icon = (id,n=18) => G.icon(id,n)
  const button = (action,id,body,cls,options='') =>
    '<button type="button" class="in-'+cls+'" data-a="'+action+'" data-id="'+id+'" '+options+'>'+body+'</button>'
  const action = (code,body,options='') => button('incident-'+code,'',body,'action',options)
  const quote = (d) => {
    if(d.screen==='pay')return ['Did it go through?', 'A buyer tapped Pay and the screen went blank. Can you try it on this phone?']
    if(d.screen==='blank')return ['No confirmation', 'Before we tell anyone to pay again, check the wallet or the bank.']
    if(d.screen==='done')return ['Ticket revoked', 'They get all $44 back. We still pay the processing cost.']
    const newer = d.trial.device==='current'
    if(d.screen==='mail'&&!newer)return ['Empty inbox', 'No receipt yet. That alone can’t tell us whether they paid.']
    if(newer)return ['Same card. New phone.', 'That worked. How many other people got stuck on older phones?']
    if(d.trial.step==='failed')return d.screen==='bank'
      ? ['No charge', 'The card was never charged. Try the same purchase on a newer phone.']
      : ['No ticket', 'A missing ticket alone can’t rule out a charge. Check the bank. Use the newer phone for a separate sandbox test.']
    return d.screen==='bank'
      ? ['They paid.', 'The $44 charge went through. We could have charged them twice.']
      : ['There’s the ticket.', 'They’ve got a ticket, even without a receipt. How often does that happen?']
  }
  function pass(revoked=false){
    return '<div class="in-pass'+(revoked?' in-revoked':'')+'"><div class="in-poster">'+
      '<small>Mirage Rooftop</small><strong>Golden Hour</strong><span>Friday &nbsp; / &nbsp; 8 PM</span></div>'+
      '<div class="in-stub"><span>1 guest</span><span>#AG-0286</span></div>'+
      '<div class="in-bars" aria-hidden="true"></div><small>'+(revoked?'Voided':'Sandbox ticket')+'</small></div>'
  }
  function checkout(s){
    const free = s.ev.test||s.desk?.open
    const timeout = !free&&s.min+10>720
    return '<div class="in-poster"><small>Mirage Rooftop</small><strong>Golden Hour</strong><span>Friday &nbsp; / &nbsp; 8 PM</span></div>'+
      '<div class="in-receipt"><div><span>1 × Admission</span><b>$40</b></div><div><span>Service fee</span><b>$4</b></div></div>'+
      '<div class="in-card"><i aria-hidden="true"></i> Test card &nbsp;••••&nbsp; 0841</div>'+
      action('pay',icon('lock')+' Pay $44',timeout?'disabled':'')+
      '<small class="in-cost">'+(timeout?'No time left to start a test':free?'Sandbox · Free replay':'Sandbox · 10 min')+'</small>'
  }
  function app(d){
    const newer = d.trial.device==='current'
    const paid = d.trial.step!=='failed'
    const empty = (i,title,detail) => '<div class="in-empty">'+icon(i,46)+'<h2>'+title+'</h2><p>'+detail+'</p></div>'
    if(d.screen==='blank')return '<div class="in-stall" aria-hidden="true"><i></i></div><p class="in-stuck">Check another app</p>'
    if(d.screen==='done')return '<div class="in-finish">'+pass(true)+
        '<div class="in-receipt"><div><span>Card refund</span><b>+$44</b></div><div><span>Afterglow net</span><b>−$1.50</b></div></div></div>'
    if(d.screen==='mail')return newer?empty('mail','1 new receipt','Afterglow · $44.00'):empty('mail','No new mail','Inbox last synced just now')
    if(d.screen==='bank')return '<div class="in-bank"><span>Test card ···· 0841</span><strong>'+(paid?'−$44.00':'$0.00')+
      '</strong><span>'+(paid?'Afterglow · Settled':'No transactions')+'</span></div>'
    return paid?pass():empty('ticket','Wallet empty','No ticket for Golden Hour')
  }
  function phone(s,d){
    let content='', tabs=''
    if(d.screen==='pay')content=checkout(s)
    else {
      content=app(d)
      if(d.screen!=='done'){
        if(d.checked && d.trial.step==='failed'){
          content+=action('compare',icon('phone')+' Test on newer phone')
        } else if(d.screen==='wallet'&&d.trial.step==='wallet'){
          content+=action('refund',icon('refresh')+' Refund test order')
        } else if(d.screen==='bank'&&d.trial.step!=='failed'){
          content+=action('wallet',icon('ticket')+' Open ticket')
        }
        tabs='<div class="in-tabs" role="group" aria-label="Test phone apps">'+
          Object.entries(tabNames).map(([k,label])=>button('incident-open',k,icon(tabIcons[k],22)+label,'tab','aria-pressed="'+(k===d.screen)+'"')).join('')+'</div>'
      }
    }
    const page = tabNames[d.screen]||'Afterglow'
    return '<section class="in-phone" aria-label="Afterglow sandbox">'+
      '<div class="in-screen in-view-'+d.screen+'"><div class="in-status"><span>'+G.time(s.min)+'</span><i></i>'+
      '<svg aria-hidden="true" width="42" height="12" viewBox="0 0 42 12"><path d="M1 11V9m4 2V7m4 4V5m4 6V2" stroke="currentColor" stroke-width="2.5"/><rect x="21" y="1.5" width="18" height="9" rx="2" fill="none" stroke="currentColor"/><path d="M23 3h13v6H23zm17 1h1v4h-1z" fill="currentColor"/></svg></div>'+
      '<div class="in-app">'+icon(tabIcons[d.screen]||'ticket',19)+page+'<small>'+(d.trial?.device==='current'?'Newer phone':'Older phone')+'</small></div>'+
      '<div class="in-body">'+content+'</div>'+tabs+'</div></section>'
  }
  function view(s){
    const d=state(s)
    const [title,line]=quote(d)
    return '<section class="in-scene">'+phone(s,d)+
      '<div class="in-side"><div class="in-caption" aria-live="polite"><div class="in-location">'+icon('pin',16)+' Mirage &nbsp; / &nbsp; Checkout replay</div>'+
      (!s.independent&&d.screen==='pay'?'<span class="dc-label">Investigate the payment. Choose 3 priorities by noon.</span>':'')+
      (s.company&&d.screen==='done'?'<p class="dc-info"><b>'+G.esc(Company.scenario(s)[0])+'</b> · '+G.esc(Company.scenario(s)[3])+'</p>':'')+
      '<h1>'+title+'</h1><div class="in-voice">'+button('listen','camila',G.face('camila',48)+'<i>'+icon('sound',15)+'</i>','replay','aria-label="Replay Camila’s message" data-words="'+G.esc(line)+'"')+
      '<div><b>Camila <span>· Support</span></b><p>'+line+'</p></div></div></div>'+
      (typeof Agents!=='undefined'&&Agents.brief(s)?'<details class="pm-carry"><summary>Last Friday · handoff</summary><p>'+G.esc(Agents.brief(s))+'</p></details>':'')+
      (s.company&&d.checked&&!s.ev.test?'<p class="dc-info">Finish the sandbox test for promotion credit. '+(d.trial.step==='failed'?'Try the newer phone, then refund its ticket.':'Open Wallet and refund the test order.')+'</p>':'')+
      '<div class="in-links">'+(d.checked?
        button('go','trace',icon('chart')+' Check weekly totals','primary')+
        button('call','daniel',icon('phone')+' Call Daniel','link'):'')+
        (d.checked?button('nav','map',icon('pin')+' Visit Sol Bay','link'):'')+
        button('go','hub',icon('home')+' HQ','link')+
        (!d.checked&&s.career&&typeof Career!=='undefined'?Career.badge(s):'')+
        (s.company&&typeof Company!=='undefined'?Company.teaser(s):'')+
      '</div></div></section>'
  }
  function act(a,id,s){
    if(s.phase!=='play'||s.page!=='incident')return false
    const d=state(s)
    const step = cmd => Desk.act('desk-flow',cmd,{...s,desk:d.trial})
    let cue='tap'
    if(a==='incident-pay'&&d.screen==='pay'){
      // Same shared 10-minute session as the research desk, even across reloads.
      if(!Desk.act('desk-review','test',s))return false
      d.trial={open:true,device:'old',step:'buy',trace:[]}
      step('pay')
      d.screen='blank'
      cue='alert'
    }else if((a==='incident-open'||a==='incident-wallet') && d.trial && d.screen!=='done'){
      if(a==='incident-wallet')id='wallet'
      if(!Object.hasOwn(tabNames,id)||d.screen===id)return false
      d.screen=id
      if(id==='wallet'&&d.trial.step==='success')step('wallet')
      if(!d.checked&&id!=='mail'){
        d.checked=true
        const paid=d.trial.step!=='failed'
        const observation=id==='wallet'?(paid?'A valid ticket appeared.':'No ticket appeared.'):(paid?'The test card shows a $44 charge.':'The test card shows no charge.')
        G.record?.('Older phone · '+tabNames[id],'No confirmation after Pay. '+observation)
        cue=paid?'win':'message'
      }
    }else if(a==='incident-compare'&&d.checked&&d.trial.step==='failed'){
      step('retry');step('pay');step('wallet')
      d.screen='wallet'
      G.record?.('Newer phone · Test order','The same $44 purchase succeeded on a newer phone. A receipt and ticket arrived.')
      cue='win'
    }else if(a==='incident-refund'&&d.screen==='wallet'&&d.trial.step==='wallet'){
      step('ask');step('refund')
      d.screen='done'
      cue='message'
    }else return false
    G.cue?.(cue)
    G.say?.(...line(s))
    return true
  }
  const line = s => ['camila',quote(state(s))[1]]
  return {view,act,line}
})()
