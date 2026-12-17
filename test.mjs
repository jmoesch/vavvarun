import assert from 'node:assert/strict'
import {advance,initial,score,level,input,finish,zone} from './race.js'
assert.equal(finish,480)
assert.equal(level.coins,125)
assert.deepEqual([0,70,150,230,330,410].map(zone),[0,1,2,3,4,5])
for(const fps of [10,30,60,90,120,144]){
 const s=initial(true)
 let frames=0,wins=0
 while(!s.ended&&frames<fps*60){
  advance(s,1/fps,a=>{if(a==='win')wins++})
  frames++
 }
 assert.deepEqual([wins,s.d,s.coins,s.hp,s.hits,score(s)],[1,480,125,3,0,8651])
 assert.ok(Math.abs(s.time-44.926)<.001 && Math.abs(frames/fps-s.time)<1/fps)
 console.log(fps,s.time,frames/fps,score(s))
}
const s=initial()
assert.equal(advance(s,.501,()=>{}),false)
assert.equal(s.d,0)
for(let i=0;i<80;i++)advance(s,.1,()=>{})
assert.deepEqual([s.ended,s.hp,s.hits,s.coins],[true,0,3,10])
const sprint=initial()
sprint.energy=100
input(sprint,'boost')
input(sprint,'boost')
assert.deepEqual([sprint.energy,sprint.boost],[0,4.2])
for(let i=0;i<42;i++)advance(sprint,.1,()=>{})
assert.deepEqual([sprint.hp,sprint.energy],[3,25])
import {height,stairs,track} from './race.js'
const actions=[],capture=k=>actions.push(k),dog=initial()
for(let key of ['up','up','up','down']){input(dog,key,capture);advance(dog,.05,capture)}
advance(dog,.3,capture)
assert.deepEqual(actions,['jump','double','dive','land'])
const run=initial(true),sounds=[]
while(!run.ended)advance(run,.02,k=>sounds.push(k))
for(const key of ['jump','land','duck'])console.log(key,sounds.filter(k=>k===key).length)
assert.equal(sounds.filter(k=>k==='jump').length,sounds.filter(k=>k==='land').length)
assert.ok(sounds.includes('duck'))
for(const [a,n,r] of stairs)assert.ok(Math.abs(height(a+n)-height(a)-n*r)<1e-6)
for(let i=0;i<finish*100;i++){
 const d=i/100
 assert.ok(Math.abs(height(d)-height(d,true))<.081)
 assert.ok(Math.abs(track(d+.01)-track(d))<.007)
 if((d>=230&&d<=330)||d>=410)assert.ok(Math.abs(height(d))<1e-6)
}
console.log('OK')
import {levels,selectLevel} from './race.js'
import {credit,decode,unlocked,count} from './profile.js'
let p=decode(null)
assert.equal(unlocked(p,1),false)
assert.equal(unlocked(decode(null,8651),1),true)
assert.equal(decode(null,-1).courses['sto-01'].best,0)
assert.throws(()=>decode('{"version":3}'))
for(const l of levels){
 selectLevel(l.index)
 for(const fps of [10,30,60,90,120,144]){
  const s=initial(true)
  while(!s.ended)advance(s,1/fps,()=>{})
  assert.deepEqual([s.d,s.hp,s.coins,score(s)],[l.finish,3,l.coins,[8651,9575,10801][l.index]])
  assert.equal(credit(p,l,s,score(s)),0)
 }
 assert.equal(unlocked(p,l.index),true)
 const won={auto:false,d:finish,hp:2,hits:1,coins:Math.ceil(.8*l.coins),ended:true}
 const before=p.wallet
 assert.equal(credit(p,l,won,1000),3)
 assert.equal(credit(p,l,won,1000),0)
 assert.equal(p.wallet,before+won.coins)
 assert.equal(credit(p,l,{...won,credited:false,coins:1,hits:0,hp:3},900),4)
 p=decode(JSON.stringify(p))
 assert.equal(count(p.courses[l.id].stars),3)
 assert.equal(p.courses[l.id].best,1000)
 console.log(l.area,'OK')
}
