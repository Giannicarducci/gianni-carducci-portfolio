const symbols={
 back:'M19 12H5m6-7-7 7 7 7',close:'M6 6l12 12M18 6 6 18',check:'m4 13 5 5L20 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 chat:'M21.5 11.5a9.5 9.5 0 0 1-13.7 8.6L2 22l1.8-5.8A9.5 9.5 0 1 1 21.5 11.5ZM7.5 10h9m-9 4h5',
 mail:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm-1 2 9 7 9-7',send:'m22 2-7 20-4-9-9-4Zm0 0L11 13',
 users:'M15 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 3a4 4 0 0 1 0 8m1 4a5 5 0 0 1 5 5v1',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',menu:'M3 6h18M3 12h18M3 18h18',
 book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2Zm0 0v15',
 map:'m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3Zm6-3v15m8 3V6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 gear:'m10 2-.8 2.4-2.1 1.2-2.5-.4-2 3.5 1.7 1.9V13l-1.7 2 2 3.5 2.5-.4 2.1 1.2L10 22h4l.8-2.7 2.1-1.2 2.5.4 2-3.5-1.7-2v-2.4l1.7-1.9-2-3.5-2.5.4-2.1-1.2L14 2ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 star:'m12 2 3 6.6 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
 lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm1 0V7a5 5 0 0 1 10 0v3m-5 5v2',
 docs:'M5 2h9l5 5v15H5Zm9 0v6h5m-11 4h8m-8 4h6',chart:'M4 20V10m8 10V3m8 17v-6',
 plan:'M8 5H4v17h16V5h-4M8 2h8v5H8Zm0 12 3 3 5-6',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm2-3v5m10-5v5M3 10h18m-13 5h2m4 0h2',bag:'M3 7h18v14H3Zm5 0V3h8v4M3 12q9 4 18 0m-9 1v3',
 play:'M5.7 3.5v17L20 12Z',flag:'M5 22V4c5-5 10 4 16-1v11c-6 5-11-4-16 1',phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 18h2',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
 alert:'M12 3 1.5 21h21ZM12 9v4m0 4h.01',home:'M3 10 12 2l9 8v11h-6v-8H9v8H3Z',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2',bolt:'M13 2 4 14h7l-1 8 10-13h-7Z',
 note:'M4 3h16v12l-6 6H4Zm10 18v-6h6M8 8h8m-8 4h5',
 download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',refresh:'M20 5v6h-6m6-1A8.5 8.5 0 1 0 19 17',
 eye:'M1 12q11-16 22 0-11 16-22 0Zm14 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 copy:'M8 8h13v13H8ZM3 15V3h12',ticket:'M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6Zm13 0v2m0 4v2m0 4v2',target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-5 0h.01',
 chevron:'m9 5 7 7-7 7',sound:'M3 9h4l6-5v16l-6-5H3Zm14-1q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3Zm14 1 5 5m0-5-5 5',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Zm-4 6a7 7 0 0 0 14 0m-7 7v4',
 award:'M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM7 14 5 22l7-4 7 4-2-8',
 moon:'M21 13a9.5 9.5 0 0 1-10-11 10 10 0 1 0 10 11Z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z',
 heart:'M12 21 3.5 12a5.5 5.5 0 1 1 8.5-7 5.5 5.5 0 1 1 8.5 7Z',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',pause:'M8 5v14m8-14v14',
 music:'M9 18V5l12-2v13M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0Zm12-2a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0Z',
 office:'M4 21V3h11v18m0-13h5v13M2 21h20M8 7h3M8 11h3M8 15h3',
 support:'M3 14V11a9 9 0 1 1 18 0v7q0 3-6 3M3 12h4v7H5q-2 0-2-2Zm18 0h-4v6h4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01'};
function icon(n,z=20){return '<svg aria-hidden="true" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n==='pause'?4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+(symbols[n]||symbols.info)+'"/></svg>'}
const face=(n,z=48)=>'<span aria-hidden="true" class="face f-'+n+'" style="height:'+z+'px;width:'+z+'px"></span>'
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const time=m=>((Math.floor(m/60)%12)||12)+':'+String(m%60).padStart(2,'0')+(m>=720?' PM':' AM')
// Original angular lettering for the cover, drawn as two lines of type
const mark = `<svg class="mark" role="img" aria-label="Launch City" viewBox="-6 -5 578 282" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="warm" x2="0" y2="1"><stop stop-color="#fffef0"/><stop offset="1" stop-color="#ffe99c"/></linearGradient><linearGradient id="hot" x2="0.1" y2="1"><stop stop-color="#ffac69"/><stop offset=".45" stop-color="#ff675d"/><stop offset="1" stop-color="#ff3e76"/></linearGradient></defs>
<g transform="matrix(.925 0 -.255 1 75 5)" fill="url(#warm)" fill-rule="evenodd">
<path d="M0 0H32V75H74L68 100H0Z"/>
<path d="M73 100L92 0H151L168 100H135L133 83H108L105 100ZM111 61H131L127 23H117Z"/>
<path d="M168 0H200V72Q200 77 205 77H216Q221 77 221 72V0H253V78Q253 100 231 100H190Q168 100 168 78Z"/>
<path d="M260 0H295L318 51V0H346V100H312L288 48V100H260Z"/>
<path d="M438 39H406V28Q406 23 401 23H390Q385 23 385 28V72Q385 77 390 77H401Q406 77 406 72V60H438V78Q438 100 416 100H375Q353 100 353 78V22Q353 0 375 0H416Q438 0 438 22Z"/>
<path d="M445 0H477V37H498V0H530V100H498V62H477V100H445Z"/></g>
<g transform="matrix(1 0 -.255 1 47 113)" fill="url(#hot)">
<path d="M147 51H94V39Q94 32 86 32H63Q55 32 55 39V86Q55 93 63 93H86Q94 93 94 86V74H147V97Q147 125 116 125H32Q0 125 0 97V28Q0 0 32 0H116Q147 0 147 28Z"/>
<path d="M156 0H211V125H156Z"/><path d="M220 0H360V34H318V125H263V34H220Z"/><path d="M363 0H421L448 47L473 0H530L473 83V125H419V83Z"/></g>
<path fill="#50f9df" d="M12 247Q254 232 531 244L439 248 474 250Q238 250 0 270L13 256 5 258Z"/></svg>`
const sunset=`<svg width="38" height="38" viewBox="0 0 44 44" fill="none" aria-hidden="true"><defs><linearGradient id="rise" x2="0" y2="1"><stop stop-color="#ffed91"/><stop offset="1" stop-color="#ff765c"/></linearGradient></defs><path fill="url(#rise)" d="M3 23C3 -2 41 -2 41 23Z"/><path stroke="#ff8566" stroke-width="3.2" d="M3 27h38"/><path stroke="#ff6880" stroke-width="3" d="M6 33h32"/><path stroke="#65f9de" stroke-width="3" d="M12 39h20"/></svg>`
// Small original, locally synthesized ambient score. Playback requires a gesture.
const radio=(()=>{
 let ctx,bus,step=0,next,timer,on=false,track=0,ducked=false;
 const level=()=>ducked?0:.24
 function duck(active){
  ducked=!!active
  if(!bus)return
  const volume=bus.gain,now=ctx.currentTime
  volume.cancelScheduledValues(now)
  volume.setValueAtTime(volume.value,now)
  volume.linearRampToValueAtTime(level(),now+.04)
 }
 const titles=['Ocean Drive','Night Crossing','Salt Air'];
 const phrases=[[[50,57,61,64,69],[47,54,57,62,66],[43,50,54,59,62],[45,52,55,59,64]],[[45,52,55,60,64],[41,48,52,55,60],[48,55,59,62,67],[43,50,55,59,62]],[[46,53,57,60,65],[45,52,55,60,64],[43,50,53,57,62],[41,48,52,55,60]]];
 function tone(m,t,d,v,type='sine',end){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12);
 if(end)o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.06,d*.1));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.1)
 }
 function tick(){if(!on)return;const d=[.345,.296,.395][track];if(next<ctx.currentTime-.5)next=ctx.currentTime+.03;while(next<ctx.currentTime+.3){
 const seq=phrases[track][Math.floor(step/8)%4],n=step%8;
 if(n===0)seq.forEach((m,i)=>tone(m,next+i*.06,d*10,.12,'triangle'));
 if(n%4===0||n===5)tone(seq[0]-12,next,d*2,.32);
 if(n%2===0)tone(44,next,.23,.26,'sine',31);
 if(n===3||n===6||n===1)tone(seq[(step*7)%4+1]+12,next,d*2.6,.11);
 step++;next+=d;
 }}
 function play(trackNum=track){
 if(!window.AudioContext&&!window.webkitAudioContext)return false;
 if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();
 ctx.resume();if(bus)stop();bus=ctx.createGain();bus.gain.value=level();bus.connect(ctx.destination);on=true;track=trackNum;next=ctx.currentTime+.03;step=0;tick();timer=setInterval(tick,130);return true}
 function stop(){on=false;clearInterval(timer);if(bus){const b=bus;b.gain.setTargetAtTime(0,ctx.currentTime,.04);setTimeout(()=>b.disconnect(),400);bus=null}}
 return {duck,toggle:()=>on?stop():play(),skip:()=>play((track+1)%3),get on(){return on},get title(){return titles[track]}}
})();
