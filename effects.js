// The pitch contours for movement stay below the bright coin chimes.
const buffers=new WeakMap()
function air(ctx){
 if(!buffers.has(ctx)){
  const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),samples=b.getChannelData(0)
  let seed=341
  for(let i=0;i<samples.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   samples[i]=seed/2147483648-1
  }
  buffers.set(ctx,b)
 }
 return buffers.get(ctx)
}
export function motionSound(ctx,kind,at=ctx.currentTime){
 function layer(type,from,to,level,duration,delay=0,attack=.014){
  const t=at+delay,end=t+duration,env=ctx.createGain()
  const wind=type==='air',source=wind?ctx.createBufferSource():ctx.createOscillator()
  let pitch
  if(wind){
   source.buffer=air(ctx)
   const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=1.1
   source.connect(f).connect(env);pitch=f.frequency
  }else{
   source.type=type;source.connect(env);pitch=source.frequency
  }
  pitch.setValueAtTime(from,t);pitch.exponentialRampToValueAtTime(to,t+duration*.82)
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+attack)
  env.gain.exponentialRampToValueAtTime(.0001,end)
  env.connect(ctx.destination);source.start(t);source.stop(end+.004)
 }
 if(kind==='jump'||kind==='double'){
  const high=kind==='double'
  layer('triangle',high?335:185,high?830:570,.145,.32,0,.045)
  layer('sine',high?500:285,high?1200:855,.066,.235,.026,.046)
  layer('air',440,3400,.32,.29,0,.078)
  if(high)layer('sine',535,930,.087,.19,.102,.017)
 }else if(kind==='duck'||kind==='dive'){
  layer('air',4000,310,.48,.43,0,.06)
  layer('triangle',kind==='dive'?460:310,78,.143,.32,0,.036)
  layer('air',1450,560,.23,.42,.085,.085)
  for(let i=0;i<5;i++)layer('air',1850-i*140,550,.115,.07,.13+i*.057,.007)
 }else if(kind==='land'){
  layer('sine',156,59,.109,.132,0,.005)
  layer('air',1450,470,.21,.115,0,.008)
  layer('air',900,360,.135,.105,.05,.006)
 }
}
