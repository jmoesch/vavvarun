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
