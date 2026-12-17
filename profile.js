import {levels} from './race.js'
export const key='sthlmAdventure.v1'
const number=n=>Number.isSafeInteger(n)&&n>=0?n:0
export function decode(raw,old){
 const saved=raw?JSON.parse(raw):{}
 if(raw&&saved?.version!==1)throw Error('Okänd sparversion')
 const courses={}
 for(const l of levels){
  const item=saved.courses?.[l.id]
  const best=Math.max(number(item?.best),l.index===0?number(Number(old)):0)
  courses[l.id]={best,stars:best?1|(number(item?.stars)&6):0}
 }
 return {version:1,wallet:number(saved.wallet),courses}
}
export const unlocked=(profile,i)=>i===0||!!profile.courses[levels[i-1].id].best
export const count=stars=>[1,2,4].filter(x=>stars&x).length
export function credit(profile,l,s,points){
 if(!s.ended||s.auto||s.d<l.finish||!s.hp||s.credited||!unlocked(profile,l.index))return 0
 s.credited=true
 const stats=profile.courses[l.id],previous=stats.stars
 stats.best=Math.max(stats.best,points)
 stats.stars|=1|(s.coins*5>=l.coins*4?2:0)|(s.hits===0?4:0)
 profile.wallet+=s.coins
 return stats.stars&~previous
}
