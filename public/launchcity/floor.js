// A fast-forward of Friday at the door. Pausing playback freezes the story.
// This is presentation time only. The player cannot time out during the feed.
const Floor=(()=>{
 'use strict'
 let timer=null,active=null,paused=false,manual=false
 const ic=(k,n=18)=>G.icon(k,n)
 const button=(k,txt,cl='btn ghost')=>'<button type="button" class="'+cl+'" data-a="floor-'+k+'">'+txt+'</button>'
 const count=n=>n.toLocaleString('en-US')
 const on=s=>s.phase==='friday'&&s.career&&s.crisis?.pick&&!s.quick&&!s.retry&&!s.feedSeen
 function frames(s){
   const f=Plan.sceneAPI.followup(s)
   const p=f.paid,l=f.logged,gap=p-l
   const patch=!!f.dupes, bad=f.expected==='fix'
   // The snapshot covers online orders. Admission starts only after dispatch.
   const setup=f.host?'I’ve drafted a separate list for the pilot. Let’s check payments before I hand it over.':'I’m planning for one line. I need a payment check before I brief the hosts.'
   const detail=patch?'A buyer just showed me two $44 charges for one ticket.':
     gap?'I found the buyer’s payment at the bank. The purchase event is missing.':
     bad?'Another buyer’s phone froze at Pay. The bank has no record of an order.':
     'I checked the latest receipt. One paid order, one purchase event.'
   const update=patch?'Support has flagged '+f.dupes+' duplicate charges.':
     gap?'We found '+gap+' paid orders without matching events.':
     bad?'Buyers are stuck at checkout. They’re asking if they can pay here instead.':
     s.variant?'Both reports show '+count(p)+' orders. Did sales change or just the reporting?':
     'The reports agree, but we’re still short of the usual 1,500 paid orders.'
   return [
    ['7:32','val','Door prep',setup,0,0],
    ['7:35','daniel','Bank report',count(p)+' distinct paid orders from 2,000 checkout starts. The app report is loading.',1,0],
    ['7:37','camila','Buyer check',detail,2,patch?1:0],
    ['7:40','val',patch?'Duplicate charge alert':gap?'Records disagree':bad?'Checkout blocked':'Reports match',update,3,f.dupes]
   ]
 }
 function frame(s,j){
   const f=Plan.sceneAPI.followup(s),[t,k,label,detail,loaded,dupes]=frames(s)[j]
   const stat=(v,title)=>'<div><b>'+v+'</b><small>'+title+'</small></div>'
   const dots=Array.from({length:4},(_,h)=>'<i class="'+(h<=j?'fl-on':'')+'"></i>').join('')
   const alert=loaded===3&&f.expected!=='monitor'
   return '<div class="fl-time"><span><i></i> Mirage · Live floor</span><b>'+t+' PM</b></div>'+
     '<div class="fl-track" aria-hidden="true">'+dots+'</div><div class="fl-data">'+
     stat(loaded?count(f.paid):'…','Paid orders')+stat(loaded>1?count(f.logged):'…','App events')+stat(loaded>1?dupes:'…','Double charges')+'</div>'+
     '<section class="fl-call'+(alert?' fl-risk':'')+'">'+G.face(k,52)+'<div><div class="eyebrow">'+G.esc(Chat.people[k].name)+' · '+label+'</div><p>'+G.esc(detail)+'</p></div></section>'+
     '<div class="spread wrap">'+(j===3?button('restart',ic('refresh')+' Replay feed'):manual?button('next','Next update '+ic('chevron')):button('pause',ic(paused?'play':'pause')+(paused?' Resume':' Pause')))+
     button('open',j===3?'Direct the crew '+ic('chevron'):'Skip to dispatch','btn')+'</div>'
 }
 function view(s,options={}){
   manual=!!(options.reduce||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
   if(active!==s){paused=false;active=s}
   return '<article class="fl-scene"><div class="fl-title"><div class="eyebrow">Friday &nbsp; / &nbsp; Sol Bay</div><h1>Before doors open</h1><p>Mirage opens at 8 PM. Check online orders before you brief Val.</p></div><section class="fl-console" aria-label="Mirage operations"><div id="fl-feed" aria-live="polite">'+frame(s,s.feedFrame||0)+'</div></section></article>'
 }
 function clear(){clearTimeout(timer);timer=null}
 function sync(s,screen,options){
   clear()
   if(screen!=='game'||!on(s)||document.hidden||document.getElementById('dialog')?.open)return
   const j=s.feedFrame||0
   if(j===3||paused)return
   if(manual)return
   timer=setTimeout(()=>{
     if(active!==s||!on(s)||paused||document.hidden||document.getElementById('dialog')?.open)return
     const feed=document.getElementById('fl-feed')
     if(!feed)return
     const focus=feed.contains(document.activeElement)?document.activeElement?.dataset?.a:null
     s.feedFrame=j+1
     feed.innerHTML=frame(s,j+1)
     if(focus)(feed.querySelector('[data-a="'+focus+'"]')||feed.querySelector('[data-a="floor-open"]'))?.focus({preventScroll:true})
     G.cue(j===2&&Plan.sceneAPI.followup(s).expected!=='monitor'?'alert':'message')
     G.save()
     sync(s,screen,options)
   },[2300,3050,2850][j])
 }
 function act(s,a){
   if(!on(s))return false
   clear()
   if(a==='floor-open'){s.feedSeen=true;active=null;paused=false;G.cue('tap')}
   else if(a==='floor-next'&&manual){s.feedFrame=Math.min(3,(s.feedFrame||0)+1)}
   else if(a==='floor-restart'){s.feedFrame=0;paused=false}
   else if(a==='floor-pause'){paused=!paused}
   else return false
 }
 return {on,view,act,sync}
})()
