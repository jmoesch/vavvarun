const original=[
 [29,0,'jump'],[49,-1,'wall'],[65,0,'slide'],
 [88,1,'jump'],[107,0,'wall'],[125,-1,'slide'],[140,-1,'jump'],
 [160,0,'jump'],[177,1,'slide'],[197,0,'wall'],[214,-1,'jump'],
 [241,-1,'slide'],[261,0,'jump'],[278,1,'wall'],[296,0,'slide'],[316,-1,'jump'],
 [338,0,'wall'],[354,1,'jump'],[368,0,'slide'],[384,-1,'wall'],[399,0,'jump'],
 [421,1,'slide'],[438,0,'jump'],[453,-1,'wall'],[468,0,'jump']
]

// Slots are described by distance, preferred lane and action.
function sequence(distances,pattern){
 return distances.map((d,i)=>{
  const [side,kind]=pattern[i%pattern.length]
  return [d,{L:-1,C:0,R:1}[side],{J:'jump',S:'slide',W:'wall'}[kind]]
 })
}
export const levels=[
 {id:'sto-01',area:'Gamla stan',light:'Skymning',finish:480,speed:9.3,gates:original,
 districts:['Stortorget','Köpmangatan','Österlånggatan','Skeppsbron','Slottsbacken','Strömmen'],starts:[0,70,150,230,330,410],
 stairs:[[90,10,.16],[180,10,-.16],[340,10,.16],[390,10,-.16]],
 ramps:[[70,90,1.4],[110,140,2.4],[150,170,-1.6],[190,220,-2.2],[330,340,.8],[350,370,1.8],[370,390,-1.8],[400,410,-.8]]},
 {id:'sto-02',area:'Monteliusvägen',light:'Morgonsol',finish:540,speed:9.95,
 gates:sequence([26,44,61,79,95,113,130,148,165,182,199,216,232,248,265,281,298,315,331,347,364,380,396,413,429,445,461,477,493,509,525],
 'CS LW LJ CW RJ RS CW LS CJ RW CS LJ LS CW RJ'.split(' ')),
 districts:['Kattgränd','Mariaberget','Utsikten','Blecktornsgränd','Ivar Los park','Skinnarviksberget'],starts:[0,80,170,260,350,455],
 stairs:[[50,10,.16],[140,10,.16],[210,10,-.16],[310,10,.16],[420,10,-.16],[490,10,-.16]],
 ramps:[[0,40,2.4],[70,130,3],[160,200,-2],[230,290,-3],[320,370,3.8],[380,410,-1.8],[430,480,-2.4]]},
 {id:'sto-03',area:'Strandvägen',light:'Sommar',finish:620,speed:10.55,
 gates:sequence([25,42,58,74,89,105,121,137,153,168,184,199,214,230,246,261,276,291,306,321,336,352,367,382,397,412,427,442,457,472,487,502,517,532,547,562,577,592,607],
 'CJ RW RS CW LJ CS RJ CW LS LW CJ RS RJ CS LW LS CJ RW CS LJ'.split(' ')),
 districts:['Nybroplan','Kajpromenaden','Grevgatan','Allén','Nobelparken','Djurgårdsbron'],starts:[0,110,210,310,430,530],
 stairs:[],ramps:[[140,170,1.2],[170,200,-1.2],[360,400,1.6],[400,440,-1.6],[530,570,2],[570,610,-2]]}
]
for(const [index,l] of levels.entries()){
 const {gates,finish}=l,items=[]
 for(let [d,lane,type] of gates){
 let safe=lane
 if(type!=='wall')items.push({type,d,lane})
 if(type==='wall')for(let j of [-1,0,1]){if(j!==safe)items.push({type,d,lane:j})}
 else if(d>75)items.push({type:'wall',d,lane:lane===0?(d%2?-1:1):0})
 for(let i=0;i<5;i++){
 let at=d-9+i*1.65
 items.push({type:'coin',d:at,lane,y:.67+(type==='jump'&&i===4?.95:0)})
 }

}
items.push({type:'finish',d:finish,lane:0})
items.sort((a,b)=>a.d-b.d)

 Object.assign(l,{index,city:'Stockholm',items,coins:items.filter(i=>i.type==='coin').length})
}
export let level,items,gates,finish,districts,stairs,ramps,starts
export function selectLevel(i){
 level=levels[i]??levels[0]
 ;({items,gates,finish,districts,stairs,ramps,starts}=level)
}
selectLevel(0)
export function initial(auto=false,d=0){return {auto,d,x:0,lane:0,y:0,vy:0,jumps:0,slide:0,land:0,step:0,hp:3,boost:0,inv:0,energy:0,coins:0,time:0,hits:0,ended:false,index:0,taken:new Set(),flash:0}}
export function input(s,k,event=()=>{}){
 if(k==='left'||k==='right')s.lane=Math.min(1,Math.max(-1,s.lane+(k==='left'?-1:1)))
 if(k==='up'&&s.jumps<2){s.vy=s.jumps===0?9.25:7;s.jumps++;s.slide=0;event(s.jumps===1?'jump':'double')}
 if(k==='down'){if(!s.slide)event(s.y>0?'dive':'duck');s.vy=-15;s.slide=.81}
 if(k==='boost'&&s.energy>=100&&!s.boost){s.energy=0;s.boost=4.2}
}
export function tick(s,dt,event){
 if(s.ended)return
 const v=(level.speed+2.9*s.d/finish)*(s.boost?1.39:1)
 dt=Math.min(dt,(finish-s.d)/v)
 if(s.auto){
 let next=gates.find(g=>g[0]>s.d-.6)
 if(next){
 let [d,l,k]=next
 if(d-s.d<12)s.lane=l
 if(d-s.d<3.6&&d>s.d){
 if(k==='jump'&&!s.jumps)input(s,'up',event)
 if(k==='slide'&&!s.slide)input(s,'down',event)
 }
 }
 }
 for(let k of ['inv','boost','slide','flash','land'])s[k]=Math.max(0,s[k]-dt)
 s.x+=Math.sign(s.lane*1.8-s.x)*Math.min(11.9*dt,Math.abs(s.lane*1.8-s.x))
 s.vy-=24*dt;s.y+=s.vy*dt
 if(s.y<=0){if(s.jumps){s.land=.19;event('land')};s.y=0;s.vy=0;s.jumps=0}
 s.d+=v*dt;s.time+=dt;s.step+=v*dt*1.74
 while(s.index<items.length&&items[s.index].d<=s.d+.15){
 let i=s.index++,o=items[i]
 if(Math.abs(o.lane*1.8-s.x)>.91)continue
 if(o.type==='coin'){
 if(Math.abs(s.y+.69-o.y)<1.32||s.boost){
 s.taken.add(i);s.coins++;s.energy=Math.min(100,s.energy+5);event('coin')
 }
 }else if(o.type!=='finish'&&!s.inv&&!s.boost&&!(o.type==='jump'&&s.y>.66||o.type==='slide'&&s.slide&&s.y<.1)){
 s.hp--;s.hits++;s.inv=1.6;s.flash=.34;event('hit')
 if(!s.hp){s.ended=true;return}
 }
 }
 if(s.d>=finish-1e-9){s.d=finish;s.ended=true;event('win')}
}

export function zone(d){let i=0;while(i+1<starts.length&&d>=starts[i+1])i++;return i}
export function score(s){
 return Math.floor(s.d)*5+s.coins*25+(s.d>=finish?s.hp*300+Math.round(100000/s.time):0)
}
// Active seconds. A long interruption never advances the player blindly.
export const maxGap=.5
export function advance(s,seconds,event){
 if(seconds>maxGap)return false
 while(seconds>1e-10&&!s.ended){
  const dt=Math.min(.01,seconds)
  tick(s,dt,event)
  seconds-=dt
 }
 return true
}

// Collision heights are relative to the road. Distances are route stations.
const unit=x=>Math.max(0,Math.min(1,x))
export function height(d,smooth=false){
 let y=0
 for(const [a,b,rise] of ramps)y+=rise*unit((d-a)/(b-a))
 for(const [a,n,rise] of stairs){
  let x=n*unit((d-a)/n)
  y+=rise*(smooth?x:Math.floor(x)+unit((x%1-.46)/.08))
 }
 return y
}
export function track(d){
 if(level.index===1)return 6.7*Math.sin(d*.047)+3.6*Math.sin(d*.069+.8)+1.2*Math.cos(d*.102)
 if(level.index===2)return 6*Math.sin(d*.032)+2.5*Math.sin(d*.053)+1.1*Math.sin(d*.076)
 let x=4.8*Math.sin(d*.046)+3.5*Math.sin(d*.027+.3)+1.2*Math.sin(d*.077)
 for(const [a,b,offset] of [[60,115,3.8],[115,160,-3.3],[162,222,4.2],[327,375,-4.2],[375,415,3.15]])
  if(d>a&&d<b)x+=offset*Math.sin(Math.PI*(d-a)/(b-a))**2
 return x
}
