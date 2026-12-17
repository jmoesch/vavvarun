import {motionSound} from './effects.js'
import {getCoat,setCoat,coats} from './dog.js'
import {pickupPosition,render,resize,zone,districts} from './city.js'
import {initial,advance,input,finish,level,score,maxGap} from './race.js'
const ui=document.querySelector('main')
const el=id=>document.getElementById(id)
let phase='menu',state=initial(),t=0,prev=0,delay=0,auto=false,record=0,sound=true,audio,swipe
try{record=readRecord();sound=localStorage.sthlmSound!=='off'}catch{}
function readRecord(){const n=Number(localStorage.sthlmUltra);return Number.isSafeInteger(n)&&n>0?n:0}
function ping(f,d=.12,g=.045,wait=0){
 if(!audio||!sound)return
 let o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime+wait
 o.frequency.value=f;o.type=f<200?'triangle':'sine';o.connect(v);v.connect(audio.destination)
 v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(g,now+.011);v.gain.exponentialRampToValueAtTime(.0001,now+d);o.start(now);o.stop(now+d+.01)
}
function enable(){
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
const btn=(a,txt,hot=false)=>'<button data-act="'+a+'" class="'+(hot?'hot':'')+'">'+txt+'</button>'
function wardrobe(){
 return '<div class="wardrobe" role="group" aria-label="Pälsfärg">'+coats.map((c,i)=>'<button data-act="coat'+i+'" title="'+c+'" aria-label="'+c+'" aria-pressed="'+(i===getCoat())+'"><i></i></button>').join('')+'<span>'+coats[getCoat()]+'</span></div>'
}
function home(){
 phase='menu';state=initial();auto=false
 ui.className=''
 ui.innerHTML='<section class="hero"><div class="tag">Chihuahua Run &nbsp; / &nbsp; Ultra 3.4</div><h1>'+level.city+'</h1><p>'+level.area+' &nbsp; · &nbsp; '+finish+' m &nbsp; · &nbsp; '+level.light+'</p>'+wardrobe()+'<div class="actions">'+btn('run','Starta loppet &nbsp; →',true)+btn('demo','Visa banan')+'</div>'+(record?'<p>Rekord &nbsp; '+record+' poäng</p>':'')+'</section><div class="links">'+btn('help','Spelguide')+btn('sound',sound?'Ljud på':'Ljud av')+'</div>'
 render(state,t,0,true)
}
function panel(small,title,copy,buttons){
 ui.className='';ui.innerHTML='<div class="overlay"><div class="box"><div class="tag">'+small+'</div><h2>'+title+'</h2>'+copy+'<div class="actions">'+buttons+'</div></div></div>'
}
let bursts=[],shown=0,streak=0,lastCoin=-5
function reward(){
 const s=state
 streak=s.time-lastCoin<.44?streak+1:1
 lastCoin=s.time
 let n=(streak-1)%5,f=[784,988,1175,1319,1568][n]
 if(audio&&sound){
 // Short metal attack and two slightly offset ringing partials.
 ping(f,.19,.085);ping(f*2.013,.09,.033,.004);ping(f*2.68,.041,.018,.012)
 ping(f*1.49,.14,.037,.041)
 if(n===4){ping(1976,.22,.038,.086);ping(2349,.25,.023,.14)}
 }
 let spark=document.createElement('div')
 spark.className='reward'
 let [x,y]=pickupPosition()
 spark.style.left=x+'px';spark.style.top=y+'px'
 let side=x>innerWidth*.7?-1:x<innerWidth*.3?1:n%2?1:-1
 spark.innerHTML='<i></i><strong>+25</strong>'+Array.from({length:11},(_,i)=>'<b></b>').join('')
 el('effects').append(spark)
 bursts.push({start:s.time,spark,side,n})
}
function animateRewards(s){
 const total=Math.floor(s.d)*5+s.coins*25
 shown=Math.min(total,shown+Math.max(1,Math.ceil((total-shown)*.39)))
 el('points').textContent=shown.toLocaleString('sv-SE')
 let elapsed=s.time-lastCoin
 el('score').classList.toggle('lit',elapsed<.14)
 el('points').style.transform='scale('+(1+.21*Math.max(0,1-elapsed/.14))+')'
 for(let i=bursts.length-1;i>=0;i--){
 let {spark,start,n,side}=bursts[i],age=s.time-start
 if(age>.57){spark.remove();bursts.splice(i,1);continue}
 let r=Math.min(1,age/.34),f=age/.57
 let [ring,label,...stars]=spark.children
 ring.style.opacity=Math.max(0,1-r*1.38)
 ring.style.transform='translate(-50%,-50%) scale('+(.34+1.17*r)+')'
 label.style.transform='translate(-50%,-50%) translate('+(side*(40+36*f))+'px,'+(-26-93*f-n*3)+'px) scale('+(1+.24*Math.exp(-15*f))+')'
 label.style.opacity=Math.min(1,3*(1-f))
 stars.forEach((star,j)=>{
 let a=j*2.4+n*1.24,d=(16+68*(1-(1-r)**2))*(.62+.37*(j%3)/2)
 star.style.transform='translate('+(Math.cos(a)*d)+'px,'+(Math.sin(a)*d+24*r*r)+'px) rotate('+(a+r*4)+'rad) scale('+(1-r)*1.5+')'
 })
 }
}

function hud(){
 bursts=[]
 ui.className=''
 ui.innerHTML='<div id="effects"></div><div class="bar"><div class="status" id="status"></div><div id="score"><small>POÄNG</small><span id="points">0</span></div>'+'<div class="distance"><span id="meters"></span><strong id="place"></strong><div class="track"><div id="fill"></div></div></div><button data-act="pause" aria-label="Pausa"><span class="pauseIcon" aria-hidden="true"></span></button></div>'+(auto?'<button class="ghost" data-act="home">AVSLUTA VISNING ×</button>':'<button id="boost" data-act="boost"><span></span></button>')
 update()
}
function update(){
 const s=state
 el('meters').textContent=Math.floor(s.d)+' / '+finish+' m'
 el('place').textContent=districts[zone(s.d)]
 el('fill').style.width=(100*s.d/finish)+'%'
 animateRewards(s)
 const key=s.hp+'-'+s.coins
 if(el('status').dataset.key!==key){el('status').dataset.key=key;el('status').innerHTML='<b>'+'♥'.repeat(s.hp)+'</b> &nbsp; ◈ '+s.coins}
 if(auto)return
 let b=el('boost')
 b.style.setProperty('--pct',s.energy+'%');b.className=s.energy===100?'ready':''
 const label=s.boost?'Sprint<br>'+Math.ceil(s.boost)+' s':s.energy===100?'SPRINT':'Sprint<br>'+s.energy+'%'
 if(b.firstChild.innerHTML!==label)b.firstChild.innerHTML=label
 ui.className=s.flash?'flash':''
}
function start(show){
 lastStep=-1;nextWind=0;shown=0;lastCoin=-5;streak=0;enable();auto=show;state=initial(show);phase='run';swipe=null;hud();render(state,t,0);prev=performance.now();ping(520)
}
function pause(){
 if(window.gameFailed)return
 if(!['run','count'].includes(phase))return
 phase='pause';swipe=null
 panel(districts[zone(state.d)]+' · '+Math.floor(state.d)+' m','Paus','',btn('resume','Fortsätt',true)+btn('restart','Börja om')+btn('home','Meny'))
}
function resume(){
 delay=3;phase='count';ui.innerHTML='<div class="number">3</div>';prev=performance.now()
}
function result(){
 phase='result'
 let s=state,win=s.d>=finish,points=score(s),note=''
 if(win&&!auto){
  try{
   record=Math.max(record,readRecord())
   if(points>record){localStorage.sthlmUltra=points;if(readRecord()!==points)throw Error()}
  }catch{note='<p>Lokal lagring är spärrad. Rekordet kan försvinna vid omladdning.</p>'}
  record=Math.max(record,points)
 }
 panel(auto?'Automatisk visning':win?''+level.city+' · '+finish+' m':districts[zone(s.d)],auto?'Banan visad':win?'I mål!':'Nytt försök?',auto?'<p>'+s.coins+' mynt · '+points+' poäng</p><p>Visningen påverkar inte rekordet.</p>':'<p>'+Math.floor(s.d)+' m · '+s.time.toFixed(2).replace('.',',')+' s · '+s.coins+' / '+level.coins+' mynt</p><p>'+points+' poäng · Rekord '+record+'</p>'+note,btn('run',auto?'Spela själv':'Spela igen',true)+btn('home','Meny'))
}
function action(k){
 if(k.startsWith('coat')&&phase==='menu'){
 setCoat(+k.slice(4));ui.querySelector('.wardrobe').outerHTML=wardrobe()
 return
 }
 if(k==='home'&&phase==='pause'&&!auto){
  phase='leave'
  panel('Till menyn','Avbryta loppet?','<p>Du förlorar det pågående loppet. Ditt rekord finns kvar.</p>',btn('resume','Fortsätt',true)+btn('discard','Avsluta loppet'))
  return
 }
 if(k==='home'||k==='discard')home()
 if(k==='sound'){enable();sound=!sound;try{localStorage.sthlmSound=sound?'on':'off'}catch{}home();ping(710)}
 if(k==='run'||k==='demo')start(k==='demo')
 if(k==='pause')pause()
 if(k==='resume')resume()
 if(k==='restart'){phase='restart';panel('Starta om','Avbryta loppet?','<p>Resultatet från det pågående loppet försvinner.</p>',btn(auto?'demo':'run','Börja om',true)+btn('resume','Fortsätt'))}
 if(k==='help'){phase='help';panel('Spelguide','Genom stan','<p>Välj pälsfärg på startskärmen. Dra i sidled för att vrida hunden.</p><p>Varje mynt ger 25 poäng och varje hel meter ger 5. Vid målgång får du bonus för tid och kvarvarande liv. Svep åt sidan för att byta spår. Svep upp för hopp, en gång till för dubbelhopp och ner för att glida.</p><p>Hunden följer trapporna automatiskt. Hoppa över rött, glid under blått och undvik trälådor. Du har tre liv. Varje 20 mynt ger full sprint med tillfälligt skydd.</p><p>På dator fungerar pilar, WASD och mellanslag. Tryck E eller Skift för sprint och Esc för paus. Samla mynt och nå mål snabbt med liv kvar för fler poäng.</p>',btn('run','Starta',true)+btn('home','Tillbaka'))}
 if(k==='boost')move(k)
}
function move(k){
 if(phase!=='run'||auto)return
 if(k==='boost'&&state.energy===100)ping(145,.58,.1)
 input(state,k,fx)
}
ui.onclick=e=>{if(window.gameFailed)return;let b=e.target.closest('button');if(b)action(b.dataset.act)}
let turn
ui.onpointerdown=e=>{
 if(phase==='menu'&&!e.target.closest('button')){turn=[e.pointerId,e.clientX,state.turn||0];ui.setPointerCapture(e.pointerId);return}
 if(phase==='run'&&!auto&&!e.target.closest('button')){swipe=[e.pointerId,e.clientX,e.clientY];ui.setPointerCapture(e.pointerId)}}
ui.onpointermove=e=>{
 if(turn&&turn[0]===e.pointerId&&phase==='menu'){state.turn=turn[2]+(e.clientX-turn[1])*6.28/Math.min(innerWidth,660);return}
 if(!swipe||swipe[0]!==e.pointerId)return
 let x=e.clientX-swipe[1],y=e.clientY-swipe[2]
 if(Math.max(Math.abs(x),Math.abs(y))<20)return
 move(Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down');swipe=null
}
ui.onpointerup=e=>{ui.onpointermove(e);swipe=null;turn=null};ui.onpointercancel=()=>{swipe=null;turn=null}
onkeydown=e=>{if(window.gameFailed)return;
 if(e.repeat)return
 if(e.code==='Escape'){if(phase==='pause'||phase==='restart'||phase==='leave')resume();else if(phase==='help')home();else pause();return}
 if(phase!=='run')return
 let k=({ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyE:'boost',ShiftLeft:'boost',ShiftRight:'boost'})[e.code]
 if(k){e.preventDefault();move(k)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
onresize=()=>{resize();render(state,t,0,phase==='menu'||phase==='help')}
function fx(a){
 if(sound&&audio&&['jump','double','duck','dive','land'].includes(a))motionSound(audio,a)
 if(a==='coin')reward()
 if(a==='hit')ping(89,.42,.13)
 if(a==='win')[523,659,784,1047].forEach((f,i)=>ping(f,.4,.06,i*.11))
}
function frame(now){
 let real=Math.max(0,(now-prev)/1000);prev=now
 if(window.gameFailed)return
 if(real>maxGap&&(phase==='run'||phase==='count'))pause()
 let dt=phase==='menu'?Math.min(.09,real):real
 if(phase==='menu'){t+=dt;render(state,t,dt,true)}
 if(phase==='count'){
 delay-=real;ui.firstChild.textContent=Math.max(1,Math.ceil(delay))
 if(delay<=0){phase='run';hud();dt=-delay}
 }
 if(phase==='run'){
 t+=dt
 advance(state,dt,fx);ambience()
 render(state,t,dt)
 if(state.ended)result();else update()
 }
 requestAnimationFrame(frame)
}
if(!window.gameFailed){home();clearTimeout(window.loadTimer);requestAnimationFrame(frame)}

if(!window.paint&&location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)

// Short filtered noise envelopes leave room for the coin chimes.
let noise,lastStep=-1,nextWind=0
function rustle(freq,volume,duration,wait=0){
 if(!noise){
  noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
  let a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 }
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 src.buffer=noise;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.82
 src.connect(filter).connect(gain).connect(audio.destination)
 const now=audio.currentTime+wait
 gain.gain.setValueAtTime(.00001,now)
 gain.gain.linearRampToValueAtTime(volume,now+duration*.17)
 gain.gain.exponentialRampToValueAtTime(.00001,now+duration)
 src.start(now);src.stop(now+duration)
}
function ambience(){
 if(!sound||!audio||audio.state!=='running')return
 let step=Math.floor(state.step/Math.PI)
 if(step!==lastStep&&!state.y&&!state.slide){
  rustle(step%2?870:650,.055,.073);rustle(380,.036,.08,.046)
 }
 lastStep=step
 if(state.time>=nextWind){
  nextWind=state.time+.41
  rustle(300+70*Math.sin(t),.021,.92)
  if([3,5].includes(zone(state.d)))rustle(1250+360*Math.sin(t*2),.019,.84,.06)
 }
}
