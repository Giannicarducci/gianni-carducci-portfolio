// A five-stop walk through Afterglow. The viewer lives outside the save
// so opening a photo never starts a shift, spends time or awards evidence.
const Tour=(()=>{
 'use strict'
 const scenes=[
  {
   id:'outside',label:'Exterior',section:'Sol Bay, Florida',title:'Afterglow HQ',
   alt:'A coral sunset marks the curved limestone and glass entrance to Afterglow. Bronze trim catches the light by the Sol Bay waterfront.',
   copy:'Follow the curve of the bronze and glass to the coral sunset. It marks your new office. On Friday you’ll see it again on a phone at the door of Mirage.',
   voice:'Sofia · Head of Product',note:'A ticket is a promise. The buyer has a whole night planned around it. Follow one from the first tap to the front of the line.',
   link:'office'
  },
  {
   id:'lobby',label:'Lobby',section:'Ground floor',title:'On the list',
   alt:'A circular light hangs over the reception desk and sign-in tablet. The coral sunset logo faces the glass doors.',
   copy:'You give your name at reception. At Mirage, hundreds of guests do the same thing in a single hour. A printed guest list can be out of date before the doors open.',
   voice:'Jules · Inclusion & access',note:'Try saying a billing name across a crowded room. Now imagine it isn’t the name you go by. Give the host a private way to match the ticket.',
   link:'office'
  },
  {
   id:'office',label:'Office',section:'Product & engineering',title:'The product floor',
   alt:'Two people study a phone beside a laptop, wristbands and a ticket. A launch timeline fills the whiteboard in the glass meeting room.',
   copy:'See the phone beside the wristbands? That ticket can get a guest inside, even if the checkout screen went blank. Check the order before asking anyone to pay again.',
   voice:'Javi · Software developer',note:'Give me one device we can reproduce it on and one order ID. Otherwise we’re debugging a rumor.',
   link:'standup'
  },
  {
   id:'team',label:'Team',section:'The people behind the door',title:'Before noon',
   alt:'Twelve teammates pose in two rows beneath the Afterglow logo. Choose Who’s who for the names in each row.',
   copy:'Sales wants a date for VIP reservations. Engineering wants a safe release. You have ten engineering days to divide between them. You decide what gets a place.',
   link:'cast'
  },
  {
   id:'website',label:'Website',section:'Website preview',title:'A night at Mirage',
   alt:'Afterglow’s website mockup shows a waterfront concert at Mirage and advertises mobile tickets, guest lists and check-in. The buttons are part of the picture.',
   copy:'A guest sees a night out. A venue needs a paid order and a ticket that scans. Counting clicks alone can hide a failed payment or miss a sale that went through.',
   voice:'Val · Owner of Mirage',note:'The guest in front of me says they paid. Give my host a way to find that order before the next person in line starts asking questions.',
   link:'office'
  }
 ]
 const index=id=>scenes.findIndex(scene=>scene.id===id)
 const pad=n=>String(n).padStart(2,'0')
 const icon=(name,size=18)=>G.icon(name,size)
 const btn=(a,id,body,cls,extra='')=>`<button type="button" data-a="tour-${a}" data-id="${id}" class="${cls}" ${extra}>${body}</button>`
 const title=t=>'aria-label="'+G.esc(t)+'" title="'+G.esc(t)+'"'
 const count=()=>pad(pos+1)+' <span>/ '+pad(scenes.length)+'</span>'
 let pos=0,full=false,zoom=false,note=false,start=null,cut=true
 function open(id){
  pos=Math.max(0,index(id))
  full=zoom=note=false
  start=null
  cut=true
 }
 function change(n){
  pos=(n+scenes.length)%scenes.length
  zoom=note=false
 }
 function arrow(step){
  const next=step===1,who=scenes[(pos+step+scenes.length)%scenes.length]
  return btn(next?'next':'prev','',icon('chevron',24),'tr-arrow',title((next?'Next':'Previous')+' · '+who.label))
 }
 function shortcut(s,scene){
  if(s?.quick||s?.retry)return ''
  const active=s?.started&&s?.phase==='play'&&s?.company
  const dest=scene.link
  if(!active&&dest!=='cast')return ''
  const [symbol,text]={
   office:['office','Open Office'],
   standup:['users','Standup room'],
   cast:['users','Company map']
  }[dest]
  return btn(dest,'',icon(symbol)+text+icon('chevron',15),'tr-shortcut')
 }
 function photo(scene){
  const tags=scene.id==='team'&&note&&!full?
   '<div class="tr-tags" aria-hidden="true">'+['Javi','Daniel','Vanessa','Marcus','Cesarino','Joel','Camila','Jules','You','Sofia','Christina','Alex'].map((person,n)=>{
    const left=[14,28,41,54,68,82,9,25,42,58,74,90][n]
    return '<span style="left:'+left+'%;top:'+(n<6?39:77)+'%">'+person+'</span>'
   }).join('')+'</div>':''
  const action=full?'zoom':'full',hint=full?'Zoom in':'View full photo'
  return `<div class="tr-window" ${zoom?'tabindex="0" role="region" aria-label="Enlarged image. Scroll to explore."':''}>
   <div class="tr-print">
    <div class="tr-image tr-${scene.id}" role="img" aria-label="${G.esc(scene.alt)}"></div>
    ${tags}${zoom?'':btn(action,'','','tr-enlarge',title(hint+' · '+scene.label)+' tabindex="-1"')}
   </div>
  </div>`
 }
 function expanded(scene){
  return `<main class="tr-tour tr-full${zoom?' tr-zoom':''}" aria-label="Afterglow photo viewer">
   <div class="tr-fulltop">
    ${btn('full','',icon('back')+' Tour','tr-back',title('Back to tour'))}
    <span aria-live="polite">${scene.label}</span>
    ${btn('zoom','',icon(zoom?'full':'search')+(zoom?'Fit photo':'Zoom in'),'tr-fit','aria-pressed="'+zoom+'"')}
   </div>
   ${photo(scene)}
   <div class="tr-fullnav">${arrow(-1)}<div><b>${count()}</b>${zoom?'<small>Scroll to explore</small>':''}</div>${arrow(1)}</div>
  </main>`
 }
 function strip(){
  return `<nav class="tr-strip" aria-label="Tour stops">
   ${arrow(-1)}
   <div class="tr-frames">${scenes.map(({id,label},n)=>btn('scene',id,
    '<span class="tr-thumb tr-'+id+'" aria-hidden="true"></span><span class="tr-caption"><small>'+pad(n+1)+'</small><b>'+label+'</b></span>',
    'tr-frame','aria-label="Stop '+(n+1)+' · '+label+'"'+(n===pos?' aria-current="true"':''))).join('')}</div>
   ${arrow(1)}
  </nav>`
 }
 function reading(scene,s){
  if(!note)return '<p>'+scene.copy+'</p>'
  if(scene.id==='team'){
   const player=G.esc(String(s?.player||'Gianni').slice(0,38))
   return `<dl class="tr-key">
    <dt>Standing · left to right</dt><dd>Javi, Daniel, Vanessa, Marcus, Cesarino, Joel</dd>
    <dt>Seated · left to right</dt><dd>Camila, Jules, <strong>${player} (you)</strong>, Sofia, Christina, Alex</dd>
   </dl>`
  }
  return '<blockquote>“'+scene.note+'”<cite>'+scene.voice+'</cite></blockquote>'
 }
 function view(s){
  const scene=scenes[pos]
  if(full)return expanded(scene)
  return `<main class="tr-tour tr-guide tr-${scene.id}${cut?' tr-cut':''}" aria-label="Afterglow headquarters tour">
   <div class="tr-guide-in">
    <header class="tr-head">
     ${btn('exit','',icon('back',20)+' Back','tr-back',title('Leave tour'))}
     <div class="tr-wordmark"><i aria-hidden="true"></i>Afterglow</div>
     <span class="tr-location">${icon('pin',15)} Sol Bay<span>, FL</span></span>
    </header>
    <section class="tr-content">
     <figure class="tr-figure">
      ${photo(scene)}
      <figcaption><span>${scene.id==='website'?'Static website preview':'Afterglow · Sol Bay'}</span>
       ${btn('full','',icon('full',16)+' Full photo','tr-fit',title('View full photo · '+scene.label))}
      </figcaption>
     </figure>
     <article class="tr-text">
      <div class="tr-track"><b>${count()}</b><span><i style="width:${(pos+1)*100/scenes.length}%"></i></span></div>
      <div class="tr-reading" aria-live="polite" aria-atomic="true">
       <div class="tr-kicker">${scene.section}</div>
       <h1>${scene.title}</h1>
       ${reading(scene,s)}
      </div>
      <div class="tr-actions">
       ${btn('detail','',icon(note?'back':scene.id==='team'?'users':'chat',17)+(note?'Scene notes':scene.id==='team'?'Who’s who':'From '+scene.voice.split(' · ')[0]),'tr-note','aria-pressed="'+note+'"')}
       ${shortcut(s,scene)}
      </div>
     </article>
    </section>
    ${strip()}
   </div>
  </main>`
 }
 // Only the normal app dispatch changes screen. Navigation here changes
 // the current photo, reading or zoom and restores focus after the redraw.
 function select(a,id,s){
  if(a==='tour-scene'&&!full&&index(id)!==-1)change(index(id))
  else if(a==='tour-next'||a==='tour-prev')change(pos+(a==='tour-next'?1:-1))
  else if(a==='tour-detail'&&!full)note=!note
  else if(a==='tour-full'){full=!full;zoom=false}
  else if(a==='tour-zoom'&&full)zoom=!zoom
  else return false
  cut=a!=='tour-detail'
  G.cue?.('tap')
  const anchor=a==='tour-scene'?'[aria-current="true"]':''
  requestAnimationFrame(()=>{
   const page=document.querySelector('.tr-tour')
   if(!page)return
   const control=page.querySelector('button[data-a="'+a+'"]'+anchor+':not(.tr-enlarge)')
   control?.focus({preventScroll:true})
   if(zoom){
    const box=page.querySelector('.tr-window')
    if(box){
     box.scrollLeft=(box.scrollWidth-box.clientWidth)/2
     box.scrollTop=(box.scrollHeight-box.clientHeight)/2
     box.focus({preventScroll:true})
    }
   }
  })
  return true
 }
 function trigger(action){
  const b=document.querySelector('.tr-tour button[data-a="tour-'+action+'"]:not(.tr-enlarge)')
  if(!b)return false
  b.click()
  return true
 }
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||!document.querySelector('.tr-tour'))return
  const action=e.key==='Escape'?zoom?'zoom':full?'full':note?'detail':'exit':
   e.key==='ArrowLeft'&&!zoom?'prev':e.key==='ArrowRight'&&!zoom?'next':''
  if(action&&trigger(action)){
   e.preventDefault()
   e.stopImmediatePropagation()
  }
 },true)
 document.addEventListener('touchstart',e=>{
  const t=e.touches[0]
  start=!zoom&&e.touches.length===1&&e.target.closest?.('.tr-tour .tr-window')?{x:t.clientX,y:t.clientY}:null
 },{passive:true})
 document.addEventListener('touchcancel',()=>{start=null},{passive:true})
 document.addEventListener('touchend',e=>{
  const from=start
  start=null
  if(!from||zoom||!e.changedTouches.length||!e.target.closest?.('.tr-tour .tr-window'))return
  const t=e.changedTouches[0],dx=t.clientX-from.x,dy=t.clientY-from.y
  if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(dy)){
   if(e.cancelable)e.preventDefault()
   trigger(dx>0?'prev':'next')
  }
 },{passive:false})
 return {open,view,select}
})()
