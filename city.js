import * as T from './three.js'
export {T}
const {sin,cos,PI}=Math
export const renderer=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas'),preserveDrawingBuffer:false})
import {dog,pose,feet} from './dog.js'
const loader=new T.TextureLoader()
const [facades,dusk,cobbles,stucco,blue]=await Promise.all(['fasader.png','fjard.png','cobblestone_floor_05.jpg','plastered_wall_02.jpg','sommar.png'].map(f=>loader.loadAsync(window.paint?.[f]??f).catch(()=>{throw Error('Kunde inte läsa bilden '+f+'. Kontrollera att filen finns och är hel.')})))
for(let tex of [facades,dusk,cobbles,stucco,blue]){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}
for(let tex of [cobbles,stucco])tex.wrapS=tex.wrapT=T.RepeatWrapping
import {track,height,stairs} from './race.js'
import {finish as length,zone,districts,items} from './race.js'

import {level,selectLevel} from './race.js'
export {districts,zone,track,length}
export let camera,scene,render,resize,pickupPosition
let release
export function loadCity(i){
 if(release)release()
 selectLevel(i)
 const next=build()
 ;({camera,scene,render,resize,pickupPosition,release}=next)
}
function build(){
 const day=level.index!==0,hill=level.index===1,shore=level.index===2,horizon=day?blue:dusk
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.05,160)
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Batch surface class, local pane coordinates and elevation with the static geometry.
const glassSet=new Set([0x234052,0x304957,0x364956,0x425b6a,0x415968,0x555662,0x354054])
const rockSet=new Set([0x948977,0x827a6f,0x716955,0x777468,0x927c67,0x877b74,0x827971])
const lamps=[],bulbs=Array.from({length:4},()=>new T.PointLight(0xffad59,0,9,2))
if(!day)scene.add(...bulbs)
function illuminate(d){
 if(day)return
 const near=lamps.filter(v=>Math.abs(v.z+d)<14).sort((a,b)=>Math.abs(a.z+d)-Math.abs(b.z+d))
 bulbs.forEach((b,i)=>{
  let p=near[i]
  if(p)b.position.copy(p)
  b.intensity=p?17*Math.min(1,(14-Math.abs(p.z+d))/6):0
 })
}
for(const material of [mat,flat]){
 material.onBeforeCompile=s=>{
  const vars='varying vec3 site,face; varying vec4 finishData;\n'
  s.uniforms.plaster={value:stucco};s.uniforms.grit={value:cobbles};s.uniforms.skyGlass={value:horizon}
  s.vertexShader=vars+'attribute vec4 detail;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   site=(modelMatrix*vec4(position,1.)).xyz;face=mat3(modelMatrix)*normal;finishData=detail;`)
  s.fragmentShader=vars+'uniform sampler2D plaster,grit,skyGlass;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 norm=normalize(face);
  vec2 st=abs(norm.x)>.55?site.zy:site.xy;
  if(abs(norm.y)>.7)st=site.xz;
  float category=finishData.x;
  vec2 pane=finishData.yz;
  float altitude=finishData.w;
  if(category>.5 && category<2.5){
   vec3 ray=reflect(normalize(site-cameraPosition),norm);
   vec3 skyCol=texture2D(skyGlass,vec2(.5+atan(ray.x,-ray.z)*.146,clamp(.51+.44*ray.y,.08,.91))).rgb;
   float f=pow(1.-abs(dot(ray,norm)),3.);
   float inner=smoothstep(.0,.13,.5-max(abs(pane.x),abs(pane.y)));
   float drape=smoothstep(.22,.37,abs(pane.x))*(.62+.26*sin(110.*pane.x));
   if(category<1.5)outgoingLight=outgoingLight*.34+skyCol*(.21+.53*f)+vec3(.063,.058,.046)*drape;
   else outgoingLight=outgoingLight*vec3(1.48,1.21,.95)*(.91+.42*pane.y-.42*drape)+skyCol*.17;
   outgoingLight*=.52+.48*inner;
  }else if(category>2.5){
   vec2 tc=category>4.5?vec2((site.x+site.z)*2.,site.y*.21):st*.29;
   float gritVal=texture2D(grit,tc*.82).g;
   float rough=texture2D(plaster,tc).r;
   float fine=texture2D(plaster,tc*4.29).g;
   float relief=rough-texture2D(plaster,tc+vec2(.002,-.002)).r;
   outgoingLight*=clamp(.69+.72*rough+.32*fine+1.6*relief,.49,1.43);
   if(category>3.5)outgoingLight*=.51+1.83*gritVal;
   outgoingLight*=.55+.45*smoothstep(-.1,1.68,altitude+.27*rough);
  }
  #include <opaque_fragment>`)
 }
}
const sphere=new T.SphereGeometry(1,14,10),low=new T.IcosahedronGeometry(1,1),box=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,10),cyl=new T.CylinderGeometry(1,1,1,12)
function group(p=scene,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function draw(p,geo,c,x,y,z,w,h,d,r=0,a=0,b=0){
 const m=new T.Mesh(geo,mat);m.userData.finish=glassSet.has(c)?1:(c===0xfab76a||c===0xd89853)?2:rockSet.has(c)?4:c===0x62503d||c===0x493933||c===0x674e40?5:((geo===box&&Math.max(w,h,d)>1.24)||geo.type==="ExtrudeGeometry")?3:0;m.userData.color=new T.Color(c);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(a,b,r);p.add(m);return m
}
const ball=(p,...args)=>draw(p,sphere,...args),B=(p,...args)=>draw(p,box,...args),L=(p,...args)=>draw(p,low,...args),C=(p,...args)=>draw(p,cone,...args),D=(p,...args)=>draw(p,cyl,...args)
function merge(g,material=mat){
 let v=[],n=[],c=[],info=[],idx=[],q=new T.Vector3()
 for(let m of g.children){
 m.updateMatrix();let nm=new T.Matrix3().getNormalMatrix(m.matrix),geo=m.geometry,{position,normal}=geo.attributes,off=v.length/3
 for(let i=0;i<position.count;i++){
 q.fromBufferAttribute(position,i).applyMatrix4(m.matrix);v.push(q.x,q.y,q.z);info.push(m.userData.finish||0,m.scale.x<m.scale.z?position.getZ(i):position.getX(i),position.getY(i),q.y)
 q.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();n.push(q.x,q.y,q.z)
 let col=m.userData.color;c.push(col.r,col.g,col.b)
 }
 if(geo.index)for(let i of geo.index.array)idx.push(i+off);else for(let i=0;i<position.count;i++)idx.push(i+off)
 }
 let geo=new T.BufferGeometry()
 for(let [k,d] of Object.entries({position:v,normal:n,color:c}))geo.setAttribute(k,new T.Float32BufferAttribute(d,3))
 geo.setAttribute('detail',new T.Float32BufferAttribute(info,4));geo.setIndex(idx);g.clear();g.add(new T.Mesh(geo,material));return g
}
function seed(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
const hemi=new T.HemisphereLight(0xfffaf3,0xb2a193,1.94);scene.add(hemi)
const sun=new T.DirectionalLight(0xfff6df,2.05);sun.position.set(6,9,4);scene.add(sun)
const rim=new T.DirectionalLight(0xffedd5,1.15);rim.position.set(-5,4,-6);scene.add(rim)
let shade=document.createElement('canvas');shade.width=shade.height=128
let ctx=shade.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#2d180bc9');grad.addColorStop(.6,'#33211460');grad.addColorStop(1,'#29120700');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(1.7,2.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}));shadow.rotation.x=-PI/2;scene.add(shadow)
scene.add(dog)
const footprint=feet.map(()=>{
 let q=shadow.clone();q.material=shadow.material.clone();q.scale.set(.18,.19,1);scene.add(q);return q
})
const pawPos=new T.Vector3()
hemi.color.setHex(0xb7d2ff);hemi.groundColor.setHex(0x9f7472);hemi.intensity=1.42
sun.position.set(6,7,3);sun.intensity=1.22;sun.color.setHex(0xffd9ab)
rim.position.set(-3,4,-7);rim.color.setHex(0xffbb70);rim.intensity=2.4
scene.fog=new T.FogExp2(0x655f70,.018)
if(day){
 hemi.color.setHex(0xe2f3ff);hemi.groundColor.setHex(0xffe4bf);hemi.intensity=1.69
 sun.position.set(hill?-8:-5,hill?5:11,4);sun.color.setHex(hill?0xffdda3:0xfff0cc);sun.intensity=1.94
 rim.intensity=.76;rim.color.setHex(0xfff6d4)
 scene.fog=new T.FogExp2(hill?0xf9dfb9:0xc2daea,.012)
}
const town=group(),sky=new T.Mesh(new T.CylinderGeometry(106,106,day?103:116,100,1,true,PI*.415,PI*1.17),new T.MeshBasicMaterial({map:horizon,side:T.DoubleSide,fog:false}))
scene.add(sky);scene.background=new T.Color(0x243650)
horizon.repeat.x=-1;horizon.offset.x=1
const mirror=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(800,450,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const main=new T.WebGLRenderTarget(800,450,{samples:2})
const contact={value:new T.Vector3()},clock={value:0},cursor={value:0}
const angle=d=>-Math.atan((track(d+.5)-track(d-.5)))
const quay=d=>d>=230&&d<330||d>=410
const width=d=>quay(d)?4.9:d>=70&&d<150||d>=330&&d<410?4.1:d<70?9.3:6.4
// A small sun depth pass covers nearby static objects. Reuse it between blocks.
const sunMap=day?new T.WebGLRenderTarget(1024,1024):null
const sunCamera=new T.OrthographicCamera(-18,18,24,-24,.1,95)
const sunMatrix=new T.Matrix4(),solidDepth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
let lastShade=-100
if(day){
 sunMap.depthTexture=new T.DepthTexture(1024,1024)
 sunCamera.layers.set(1)
}
function sunlight(d){
 if(!day||Math.abs(lastShade-d)<7)return
 lastShade=d
 const point=new T.Vector3(track(d+7),height(d+7,true),-d-7)
 sunCamera.position.copy(sun.position).normalize().multiplyScalar(44).add(point)
 sunCamera.lookAt(point);sunCamera.updateMatrixWorld()
 sunMatrix.multiplyMatrices(sunCamera.projectionMatrix,sunCamera.matrixWorldInverse)
 const saved=[]
 for(const [,root] of blocks)if(root.visible)root.traverse(m=>{
  if(m.isMesh&&m.layers.test(sunCamera.layers)){
   saved.push([m,m.material]);m.material=m.material===canopyMat?leafDepth:solidDepth
  }
 })
 try{renderer.setRenderTarget(sunMap);renderer.render(scene,sunCamera)}
 finally{for(const [mesh,material] of saved)mesh.material=material}
}
function strip(wet){
 let xyz=[],uv=[],indices=[]
 const samples=[]
 for(let d=-24;d<length+66;d++){
  samples.push(d)
  if(!wet){
   if(stairs.some(([a,n])=>d>=a&&d<a+n))samples.push(d+.46,d+.54)
   else samples.push(d+.5)
  }
 }
 for(let i=0;i<samples.length;i++){
 let d=samples[i],x=track(d),edge=hill?22:shore?4.39:quay(d)?4.48:20
 for(let side of [-1,1]){
 let a=wet?(side<0?edge:150):side<0?(hill?-3.71:shore?-20:d>=410?-4.48:-32):edge
 xyz.push(x+a,wet?(hill?-6.65:-.32):height(d),-d);uv.push(x+a,d)
 }
 if(i){let a=2*i;indices.push(a-2,a-1,a,a,a-1,a+1)}
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 const material=new T.ShaderMaterial({uniforms:{contact,shadowTex:{value:sunMap?.depthTexture??cobbles},shadeMatrix:{value:sunMatrix},floorMap:{value:cobbles},reflected:{value:target.texture},clock,water:{value:wet?1:0}},vertexShader:`
 varying vec2 p;varying vec4 proj;varying vec3 world;
 void main(){p=uv;world=position;proj=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=proj;}`,
 fragmentShader:`varying vec2 p;varying vec4 proj;varying vec3 world;
 uniform vec3 contact;uniform mat4 shadeMatrix;uniform sampler2D shadowTex;uniform sampler2D floorMap,reflected;uniform float clock,water;
 float hash(vec2 p){return fract(sin(dot(p,vec2(57.34,81.79)))*4839.32);}
 void main(){
 float shade=1.;float dist=length(world-cameraPosition);
 vec2 screen=proj.xy/proj.w*.5+.5;screen.y=1.-screen.y;
 vec2 u=p*.31;
 vec3 stone=texture2D(floorMap,u).rgb;
 float l=stone.g;
 vec2 n=vec2(l-texture2D(floorMap,u+vec2(.002,0.)).g,l-texture2D(floorMap,u+vec2(0.,.002)).g);
 float pool=smoothstep(.04,.19,texture2D(floorMap,u*.14).g);
 vec2 q=p*2.7;
 float phase=fract(clock*1.7+hash(floor(q)));
 vec2 dr=fract(q)-.5;
 float wave=sin(76.*(length(dr)-phase*.42))*exp(-abs(length(dr)-phase*.42)*27.)*(1.-phase);
 if((p.y>110. && p.y<120.) || (p.y>200. && p.y<210.))wave=0.;
 float lod=1.95-pool*1.55;
 vec2 warp=n*vec2(.14,.37)+dr*wave*.015;
 if(water>.5){
 warp=vec2(sin(p.x*13.+clock+p.y),sin(p.y*18.-clock*2.+sin(p.x*4.)))*.009+n*.18;
 lod=1.1;
 }
 vec3 ref=textureLod(reflected,clamp(screen+warp,vec2(.002),vec2(.998)),lod).rgb;
 float fresnel=pow(1.-clamp((cameraPosition.y-world.y)/dist,0.,1.),3.);
 vec3 col=stone*vec3(.255,.292,.36)*(.9+.75*n.x+.54*n.y);
 col+=ref*(.14+.27*fresnel+.24*pool)*(.42+smoothstep(.01,.12,l)*.66);
 if(water>.5)col=ref*.67+vec3(.009,.027,.05);
 col=mix(col,vec3(.126,.112,.156),1.-exp(-.00029*dist*dist));
 if(${day?'true':'false'}){
  float cloud=texture2D(floorMap,vec2(p.x*.11+p.y*.095,p.y*.077)).r;
  vec3 uvz=(shadeMatrix*vec4(world,1.)).xyz*.5+.5;
  float blocked=0.;
  if(all(greaterThan(uvz.xy,vec2(.002)))&&all(lessThan(uvz.xy,vec2(.998)))){
   for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)
    blocked+=step(texture2D(shadowTex,uvz.xy+vec2(float(a),float(b))*.001).r,uvz.z-.0018)/9.;
  }
  shade=(.76+.24*smoothstep(.04,.21,cloud))*(1.-blocked*.53*(1.-smoothstep(12.,21.,dist)));
  vec3 sand=vec3(.59,.43,.27)*(.72+stone.r*.58+hash(floor(p*100.))*.14);
  vec2 tile=fract(p*vec2(.95,1.52));
  vec3 granite=vec3(.56,.51,.44)*(.69+stone.r)*(.62+.38*smoothstep(.0,.034,min(tile.x,tile.y)));
  col=(${hill?'sand':'granite'})*shade;
  if(${shore?'true':'false'} && mod(p.y+4.,140.)<34.){
    float board=floor(p.x*4.);
    float seam=smoothstep(.0,.049,fract(p.x*4.))*smoothstep(.0,.009,fract((p.y+hash(vec2(board,1.))*3.)/3.5));
    col=vec3(.39,.33,.266)*shade*(.82+.24*hash(vec2(board,0.))+.11*sin(p.x*91.+sin(p.y*2.)))*(.48+.52*seam);
  }
  if(water>.5)col=ref*.43+vec3(.027,.18,.29)+.046*sin(p.y*10.+clock);
  col=mix(col,vec3(.66,.77,.82),1.-exp(-.00016*dist*dist));
 }
 if(water<.5){
  vec2 delta=world.xz-contact.xz;
  vec2 oc=delta*vec2(2.4,1.39);
  col*=1.-.56*exp(-dot(oc,oc)-contact.y*2.);
  if(${day?'true':'false'}){
   vec2 penumbra=delta-vec2(${hill?'.73,-.37':'.26,-.19'})*(.72+contact.y);
   penumbra.y+=penumbra.x*.43;penumbra*=vec2(1.34,1.42);
   col*=1.-.39*exp(-dot(penumbra,penumbra)-contact.y*.4);
   col*=mix(vec3(.79,.85,.96),vec3(1.06,1.025,.99),shade);
  }
 }
 gl_FragColor=vec4(col,1.);
 }`})
 let m=new T.Mesh(geo,material);town.add(m)
}
strip(false);strip(true)
const portWater=town.children[1].clone()
portWater.geometry=portWater.geometry.clone()
let pos=portWater.geometry.attributes.position
for(let i=0;i<pos.count;i++){
 let d=-pos.getZ(i)
 pos.setX(i,track(d)-(i%2?145:hill?3.7:shore?22:d>=410?4.47:32))
}
portWater.material.side=T.DoubleSide;town.add(portWater)
const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
let screenSize={value:new T.Vector2()}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{source:{value:main.texture},res:screenSize},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform vec2 res;uniform sampler2D source;
 void main(){
 vec3 c=texture2D(source,v).rgb;vec3 bloom=vec3(0.);
 for(int i=1;i<=12;i++){
 float a=float(i)*2.39996;vec2 offset=vec2(cos(a),sin(a))*float(i)*1.24/res;
 bloom+=max(texture2D(source,v+offset).rgb-.44,0.);
 }
 c+=bloom*.031;
 c*=1.11-.83*dot(v-.5,v-.5);
 c=pow(max(c,vec3(0.)),vec3(1.05,1.04,1.02));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
})))
function resize(){
 let scale=Math.min(2,devicePixelRatio,Math.sqrt(2450000/(innerWidth*innerHeight)))
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false)
 renderer.getDrawingBufferSize(screenSize.value)
 let {x,y}=screenSize.value;main.setSize(x,y);target.setSize(Math.ceil(x*.62),Math.ceil(y*.62))
}
resize()
const rnd=seed(711),plane=new T.PlaneGeometry(1,1)
function quad(root,material,x,y,z,w,h,ang=0,tilt=0){
 let q=new T.Mesh(plane,material);q.scale.set(w,h,1);q.position.set(x,y,z);q.rotation.set(tilt,ang,0,'YXZ');root.add(q);return q
}
function canvas(w,h,fn){
 let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));let a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a
}
const lightTexture=canvas(128,128,c=>{
 let f=c.createRadialGradient(64,64,0,64,64,64)
 for(let [k,col] of [[0,'#fffada'],[.09,'#ffb762a8'],[.26,'#ff8b3a5a'],[.6,'#ff82271c'],[1,'#ff901100']])f.addColorStop(k,col)
 c.fillStyle=f;c.fillRect(0,0,128,128)
})
const glowMat=new T.SpriteMaterial({map:lightTexture,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
const pools=new T.MeshBasicMaterial({map:lightTexture,transparent:true,opacity:.36,blending:T.AdditiveBlending,depthWrite:false})
function glow(root,x,y,z,size){
 let q=new T.Sprite(glowMat);q.position.set(x,y,z);q.scale.setScalar(size);root.add(q)
}
function plaque(text,large=false){
 return new T.MeshBasicMaterial({map:canvas(512,160,c=>{
 c.fillStyle=large?'#142e49':'#142621';c.fillRect(0,0,512,160);c.strokeStyle='#e7c68a';c.lineWidth=4;c.strokeRect(6,6,500,148)
 c.font=large?'bold 57px Arial':'italic bold 62px Georgia';c.fillStyle='#ffedbd';c.textAlign='center';c.fillText(text,256,101,460)
 }),side:T.DoubleSide})
}
const signs=['BAGERI','CAFÉ 17','BOKHANDEL','KROGEN','BLOMMOR','GALLERI','BRÖD & VIN','KAFFE'].map(s=>plaque(s))
const roads=districts.map(s=>plaque(s,true))
const iron=0x20232b,brass=0xc2833a,creamStone=0xcdac88
const places=[]
const masonry=new T.MeshLambertMaterial({map:stucco,color:0x997965,side:T.DoubleSide})
const fascia=Array.from({length:4},(_,i)=>{
 const texture=facades.clone();texture.offset.x=i*.25;texture.repeat.x=.25;texture.needsUpdate=true
 const m=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{shader.uniforms.grain={value:stucco};shader.fragmentShader='uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 a=diffuseColor.rgb;
 float lit=smoothstep(.35,.88,a.r)*smoothstep(.05,.4,a.r-a.b);
 diffuseColor.rgb=mix(a*vec3(.39,.46,.64),a*1.35,lit);
 float plaster=texture2D(grain,vMapUv*vec2(4.,5.)).r;
 diffuseColor.rgb*=mix((.61+.39*smoothstep(.0,.19,vMapUv.y))*(.72+plaster*.92),1.32,lit);`)}
 return m
})
function house(root,g,s,x,k){
 let id=(k*3+Math.floor(k/4)+(s===1?2:0))%4,h=12.4+rnd()*3,rot=-s*PI/2
 quad(root,fascia[id],x,h/2,0,10.32,h,rot)
 for(let a of [-1,1]){
 quad(root,masonry,x+s*3.1,h/2,a*5.13,6.21,h,a<0?PI:0)
 B(g,0x29323a,x+3.1*s+1.6*a,h+.79,0,4,.21,10.45,-a*.52)
 D(g,iron,x-s*.11,h/2,a*4.98,.071,h,.071)
 }
 for(let y of [.14,.234*h,h-.17,h])B(g,0x726059,x-s*.1,y,0,.32,.16,10.3)
 for(let z of [-3.34,0,3.34])for(let q of [.263,.505,.757]){
 B(g,0x776659,x-s*.14,h*q,z,.33,.13,2.28)
 if(q===.263&&(k+id)%3===0){
 B(g,iron,x-s*.58,h*q,z,1.15,.095,2.58)
 B(g,iron,x-s*1.1,h*q+.84,z,.06,.055,2.55)
 for(let j=-7;j<=7;j++)B(g,iron,x-s*1.1,h*q+.43,z+j*.17,.037,.86,.036)
 }
 }
 for(let a of [-1,1]){
 if((k+a)%3){
 let color=[0x682b27,0x173b38,0x78532c,0x333650][id]
 for(let j=-4;j<=4;j++){
 let z=a*3.29+j*.35,cc=j%2||id%2?color:0xbda381
 B(g,cc,x-s*.85,2.85,z,1.93,.085,.36,s*.34)
 B(g,cc,x-s*1.72,2.45,z,.07,.27,.36)
 }
 }
 D(g,0x6f462e,x-s*.53,.39,a*1.64,.33,.74,.33)
 bush(root,x-s*.59,1,a*1.65,.74,16)
 }
 B(g,iron,x-s*.95,4.35,3.37,1.96,.07,.085)
 for(let xx of [.42,1.54])D(g,brass,x-s*xx,4.1,3.37,.024,.52,.024)
 quad(root,signs[(k+(s<0?1:4))%8],x-s,3.88,3.37,1.6,.53)
 if(k%3===0)quad(root,roads[zone(k*10)],x-s*.18,3.44,-.13,2.4,.62,rot)
 B(g,0x393e43,x+s*2,h+1.56,2,1.14,2.35,.93)
}
function lantern(root,g,l,x,z,h=3.45){
 for(let [height,y,r,c] of [[h,h/2,.055,iron],[.77,.385,.14,iron],[.13,.1,.25,iron],[.09,.78,.16,brass],[.085,h-.34,.17,iron],[.095,h+.35,.3,iron],[.06,h-.45,.11,brass]])D(g,c,x,y,z,r,height,r)
 draw(l,new T.CylinderGeometry(.235,.15,.65,6),0xffe6a3,x,h,z,1,1,1)
 for(let i=0;i<6;i++)D(g,iron,x+.195*sin(i*PI/3),h,z+.195*cos(i*PI/3),.015,.71,.015)
 C(g,iron,x,h+.5,z,.36,.25,.36);D(g,brass,x,h+.7,z,.036,.2,.036)
 if(day)return
 lamps.push(root.localToWorld(new T.Vector3(x,h,z)))
 glow(root,x,h,z+.19,3.8)
 quad(root,pools,x,.018,z,5.2,6,0,-PI/2)
}
function table(g,l,x,z){
 D(g,iron,x,.47,z,.052,.89,.052);D(g,iron,x,.16,z,.28,.08,.28)
 D(g,0x815635,x,.91,z,.53,.098,.53);D(l,0xffd074,x,1.05,z,.058,.17,.058)
 for(let a of [-1,1]){
 let zz=z+a*.89
 for(let b of [-1,1])for(let e of [-1,1])B(g,iron,x+b*.22,.4,zz+e*.19,.043,.6,.046,e*.14)
 for(let j=-2;j<=2;j++)B(g,0x925332,x,.68,zz+j*.102,.542,.06,.091)
 for(let b of [-1,1])B(g,iron,x+b*.236,.95,zz+a*.224,.047,.62,.047)
 for(let j=0;j<3;j++)B(g,0x91512f,x,1.02+j*.107,zz+a*.235,.56,.092,.057)
 }
}
const tire=new T.TorusGeometry(.341,.032,5,28)
function bike(g,x,z){
 for(let a of [-1,1]){
 draw(g,tire,iron,x,.461,z+a*.565,1,1,1,0,0,PI/2)
 for(let j=0;j<9;j++)B(g,0x958376,x,.461,z+a*.565,.008,.68,.009,0,j*.35)
 B(g,0x6d4134,x,.645,z+a*.28,.042,.77,.042,0,a*.86)
 }
 B(g,0x905838,x,.86,z-.2,.052,.055,.59)
 B(g,iron,x,1,z+.02,.21,.069,.29);B(g,iron,x,.72,z,.05,.64,.05)
 B(g,iron,x,.77,z-.53,.045,.78,.041,0,.12);B(g,iron,x,1.17,z-.57,.57,.046,.046)
}
// A twig fan, cut out at leaf level. One batch per street section.
const flora=seed(3562),groves=new Map(),wind={value:0}
const leafTex=canvas(512,512,c=>{
 const rand=seed(953)
 function twig(x,y,a,h,n){
  let X=x+sin(a)*h,Y=y-cos(a)*h
  c.lineWidth=n*.67+.5;c.strokeStyle='#594931';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);if(n<3)c.stroke()
  if(n){
   for(let j=-1;j<2;j++)twig(X,Y,a*.77+j*.77+rand()*.5-.25,h*.706,n-1)
  }else for(let j=0;j<12;j++){
   c.save();c.translate(X+rand()*53-26,Y+rand()*46-23);c.rotate(rand()*5)
   const light=92+rand()*157|0
   c.fillStyle='rgb('+light+','+light+','+light+')'
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-15,-16,0,-34);c.quadraticCurveTo(16,-13,0,0);c.fill()
   c.fillStyle='#ffffff38';c.fillRect(0,-29,1,29);c.restore()
  }
 }
 c.translate(77,29);c.scale(.7,.82)
 for(let a of [-.65,0,.65])twig(256,505,a,130,3)
})
leafTex.anisotropy=1
const canopyMat=new T.MeshBasicMaterial({map:leafTex,side:T.DoubleSide,vertexColors:true,alphaTest:.34})
const leafDepth=new T.MeshBasicMaterial({map:leafTex,alphaTest:.39,side:T.DoubleSide,colorWrite:false})
canopyMat.onBeforeCompile=s=>{
 s.uniforms.wind=wind
 s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
 transformed.xz+=uv.y*vec2(.042,.023)*sin(wp.z*1.42+wind*1.83+wp.x)*sin(wp.y+wind*.71);`)
}
function frond(root,x,y,z,size,az,lean,tint){
 if(!groves.has(root))groves.set(root,{p:[],uv:[],idx:[],c:[]})
 let {p,uv,idx,c}=groves.get(root),k=p.length/3
 let col=new T.Color(tint).multiplyScalar(.82+flora()*.59)
 for(let i of [-1,1])for(let j of [-1,1]){
  let u=size*.56*j,v=size*.49*i
  p.push(x+u*cos(az)+v*sin(lean)*sin(az),y+v*cos(lean),z-u*sin(az)+v*sin(lean)*cos(az))
  uv.push(j<0?.001:.999,i<0?0:1);c.push(col.r,col.g,col.b)
 }
 idx.push(k,k+1,k+2,k+2,k+1,k+3)
}
function bush(root,x,y,z,size,n){
 for(let j=0;j<n;j++){
  const a=j*2.4,r=size*flora()*.44
  frond(root,x+r*cos(a),y+size*(flora()-.46)*.51,z+r*sin(a),size*(.65+flora()*.62),a,flora()*1.9-.94,[0x658032,0x405e23,0xa0ad48,0x557431][j%4])
 }
}
const limb=new T.CylinderGeometry(.56,1,1,7)
function tree(g,x,z,size=1.48){
 const root=g.parent,R=flora,top=shore?4.1:4.65+R()*.61
 function wood(a,b,r){
  const dir=b.clone().sub(a),p=a.clone().lerp(b,.5)
  let m=draw(g,limb,0x62503d,p.x,p.y,p.z,r,dir.length()+.08,r)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 }
 let base=new T.Vector3(x,-.1,z),fork=new T.Vector3(x+.18*R(),2.13+R()*.49,z-.12)
 if(shore){
  D(g,0x37332b,x,.024,z,.72,.06,.72)
  D(g,0x554634,x,.063,z,.59,.028,.59)
  for(let j=0;j<20;j++){
   let a=j*PI*.1
   B(g,iron,x+.43*cos(a),.082,z+.43*sin(a),.45,.025,.042,0,0,-a)
  }
 }
 wood(base,fork,.223);wood(fork,new T.Vector3(x,top+.51,z),.14)
 for(let j=0;j<15;j++){
  const a=j*2.4,r=(.65+R()*.39)*size*(j>10?.52:1),y=top+(j/14-.5)*(shore?1.34:2.63)+R()*.46
  let end=new T.Vector3(x+cos(a)*r,y,z+sin(a)*r*(shore?1.39:1)),joint=fork.clone().lerp(end,.58)
  joint.y-=.3;wood(fork,joint,.084);wood(joint,end,.051)
  for(let n=0;n<11;n++){
   let az=n*2.4+R(),h=R()*1.42-.71,dx=.69*cos(az),dz=.69*sin(az)
   let light=h*.32-.21*cos(a)+R()*.54+.24
   let palette=day?[0x304923,0x52722b,0x779536,0xa4b945,0xc3ca5e]:[0x653019,0x99421b,0xd36519,0xf58a16,0xffbb33]
   frond(root,end.x+dx,end.y+h,end.z+dz,1.62+R()*.87,az+R(),R()*2.5-1.24,palette[Math.min(4,Math.max(0,Math.floor(light*4)))])
  }
 }
 shadeAt(root,x,z,3.8,4.2)
}
function bakeGroves(){
 for(const [root,{p,uv,idx,c}] of groves){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(idx)
  root.add(new T.Mesh(geo,canopyMat))
 }
 groves.clear()
}
function strings(g,l,w,z){
 for(let j=-18;j<=18;j++){
 let f=j/18,x=w*f,y=5+1.53*f*f
 B(g,iron,x,y,z,w/17.2,.027,.023,Math.atan(3.06*f/w))
 if(j%2===0){D(g,iron,x,y-.09,z,.022,.18,.022);L(l,j%4?0xffbe5c:0xffe6a1,x,y-.23,z,.068,.098,.068)}
 }
}
function pier(g,s,z){
 for(let j=0;j<5;j++){
 let x=s*3.86,zz=z+j*2
 D(g,iron,x,.52,zz,.085,1.03,.085);L(g,brass,x,1.07,zz,.11,.11,.11)
 for(let a=0;a<8;a++){let f=(a+.5)/8;B(g,iron,x,.68+.94*(f-.5)**2,zz+f*2,.054,.053,.29,0,-Math.atan(.94*(f-.5)))}
 }
}
function arch(g,l){
 for(let s of [-1,1]){
 B(g,0x7d695b,4.4*s,3,0,2.05,6,3.7)
 for(let k=0;k<8;k++)B(g,0x544d4e,4.37*s,.25+.54*k,0,2.09,.49,3.79)
 }
 for(let i=0;i<23;i++){
 let a=i*PI/22;B(g,i%2?0x635750:0x877363,3.85*cos(a),3.78+3.28*sin(a),0,1.12,.54,3.88,a)
 }
 B(g,0x724b38,0,8.48,0,11.3,2.44,3.69)
 for(let j=-4;j<=4;j++)B(l,0xffbd66,j*1.12,8.4,1.87,.48,1.12,.08)
 B(g,iron,0,9.78,0,11.62,.27,4.2)
}
const paving=new T.MeshStandardMaterial({map:cobbles,bumpMap:cobbles,bumpScale:.036,color:0x9ca5ba,roughness:.72})
function pavement(root,x,w){
 let p=new T.PlaneGeometry(w,10.43)
 let uv=p.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*w/3,uv.getY(j)*3.48)
 let m=new T.Mesh(p,paving);m.position.set(x,.104,0);m.rotation.x=-PI/2;root.add(m)
}
const occlusion=new T.MeshBasicMaterial({map:shadow.material.map,transparent:true,opacity:.93,depthWrite:false})
function shadeAt(root,x,z,w,h){quad(root,occlusion,x,.118,z,w,h,0,-PI/2)}

function gallery(root,g,l,stone){
 const trim=stone?0xc0ad8e:0xb76a4a
 for(let side of [-1,1]){
  B(g,stone?0x827567:0x864531,side*7.12,5,0,6.12,10.05,10.12)
  quad(root,fascia[stone?1:2],side*7.45,5.08,5.075,6.32,10.16)
  B(g,iron,side*7.21,10.12,0,6.42,.26,10.26)
  B(g,stone?0x7d7469:0x813f32,side*3.86,2,0,1.22,4.4,10.06)
  for(let z of [-3.3,0,3.3]){
   B(g,iron,side*3.23,1.94,z,.15,2.52,1.83)
   for(let j=-1;j<=1;j++)for(let row=0;row<4;row++)
    B(l,stone?0xffd294:0xffad59,side*3.145,1.1+row*.54,z+.51*j,.04,.48,.444)
   B(g,trim,side*3.2,.72,z,.27,.15,2.11)
  }
 }
 for(let i=0;i<20;i++){
  const a=PI*(i+.5)/20
  B(g,stone?0x686467:0x693934,3.53*cos(a),3.51+3.53*sin(a),0,.64,.59,10.1,a)
 }
 for(let z of [-4.93,-1.65,1.65,4.93]){
  for(let side of [-1,1]){
   B(g,trim,3.28*side,1.78,z,.53,3.69,.42)
   B(g,trim,3.28*side,3.48,z,.75,.22,.71)
   B(g,trim,3.28*side,.25,z,.66,.5,.61)
  }
  for(let i=0;i<19;i++){
   let a=PI*(i+.5)/19
   B(g,i%2?trim:0x90735e,3.3*cos(a),3.5+3.3*sin(a),z,.54,.56,.45,a)
  }
 }
 for(let z of [-3.3,0,3.3]){
  D(g,iron,0,6.12,z,.035,1.28,.035)
  D(g,brass,0,5.63,z,.36,.15,.36)
  D(l,0xffcb71,0,5.32,z,.236,.53,.236)
  D(g,iron,0,5.02,z,.29,.098,.29)
  glow(root,0,5.3,z,3.45)
  quad(root,pools,0,.022,z,6,5,0,-PI/2)
 }
 B(g,stone?0x89786a:0x804332,0,8.5,0,11,3.09,10.15)
 B(g,iron,0,10.1,0,11.67,.31,10.56)
 for(let i=-4;i<=4;i++)B(l,0xffce8a,1.14*i,8.59,5.09,.56,1.34,.08)
}
// Keep the pavement on the grade while the treads on the road are individually modelled.
function fitBlock(root,d){
 root.position.y=height(d,true)
 root.updateMatrix()
 const slope=(height(d+5,true)-height(d-5,true))/10
 const m=root.matrix.elements
 m[1]=-slope*m[2];m[9]=-slope*m[10]
 root.matrixAutoUpdate=false
}
function stairDetail(a,n,rise){
 const root=group(),g=group(root),lights=group(root)
 for(let i=0;i<n;i++){
  const d=a+i+.5,h=height(d,true)
  B(g,0x645b55,track(d),h,-d,6.23,.155,.078)
  B(g,0xc0ab88,track(d),h+.081,-d-Math.sign(rise)*.083,6.24,.016,.136)
  for(let side of [-1,1]){
   let x=track(d)+side*2.965
   B(g,0x50443e,x,h+.065,-d,.205,.29,1.05,0,Math.atan(rise),angle(d))
   if(i%2===0){
    D(g,iron,x,h+.53,-d,.046,.99,.046)
    L(lights,0xffc167,x,h+1.055,-d,.075,.09,.075)
   }
   B(g,brass,x,h+1,-d,.079,.081,1.09,0,Math.atan(rise),angle(d))
  }
 }
 merge(g);merge(lights,flat);blocks.push([a+n/2,root])
}

// The west side of the square is offset to leave all three running lanes open.
function square(){
 const root=group(scene,track(43),0,-43),g=group(root),l=group(root)
 blocks.push([43,root])
 function front(x,w,h,paint,cols,ornate){
  const pale=0xe6cea7,trim=ornate?0xc99d81:pale
  const path=new T.Shape()
  path.moveTo(-w/2,0);path.lineTo(w/2,0);path.lineTo(w/2,h)
  path.bezierCurveTo(w*.44,h+1.6,w*.23,h+.7,w*.26,h+2.42)
  path.lineTo(w*.18,h+2.42);path.bezierCurveTo(w*.17,h+3.99,-w*.17,h+3.99,-w*.18,h+2.42)
  path.lineTo(-w*.26,h+2.42);path.bezierCurveTo(-w*.23,h+.7,-w*.44,h+1.6,-w/2,h)
  path.closePath()
  draw(g,new T.ExtrudeGeometry(path,{depth:5,bevelEnabled:false}),paint,x,0,-5,1,1,1)
  for(let y of [h-.14,h+.02,h+2.39])B(g,trim,x,y,.04,y>h+.2?w*.55:w+.08,.105,.2)
  D(g,pale,x,h+2.86,.06,.36,.13,.36,0,PI/2)
  D(g,iron,x,h+2.86,.14,.255,.05,.255,0,PI/2)
  for(const a of [-1,1]){
   for(let j=0;j<3;j++){
    const u=x+a*w*(.46-j*.115)
    D(g,trim,u,h+.12+j*1.12,.08,.105,.33,.105)
    ball(g,trim,u,h+.33+j*1.12,.08,.134,.134,.134)
   }
  }
  function windowAt(u,y,ww,hh){
   B(g,0x513b33,u,y,.064,ww+.16,hh+.14,.148)
   B(l,(Math.round(y*3+u)%3)?0x555662:0xfab76a,u,y,.15,ww,hh,.029)
   for(let i=1;i<4;i++){
    B(g,iron,u-ww/2+ww*i/4,y,.174,.034,hh,.032)
    B(g,iron,u,y-hh/2+hh*i/4,.174,ww,.038,.033)
   }
   B(g,trim,u,y-hh/2-.078,.168,ww+.24,.081,.22)
   if(ornate)for(let a of [-1,1])for(let b of [-1,1])B(g,pale,u+a*(ww/2+.114),y+b*(hh/2+.05),.121,.21,.23,.157)
  }
  for(let i=0;i<cols;i++){
   const u=x+w*((i+.5)/cols-.5)
   for(let j=0;j<3;j++)windowAt(u,4.14+j*(h-5.31)/2,1.14,j===2?.99:1.55)
   B(g,0x4d3528,u,1.37,.07,1.8,2.77,.22)
   B(l,0xe59246,u,1.39,.19,1.44,2.1,.07)
   for(const a of [-1,0,1])B(g,iron,u+.45*a,1.4,.24,.062,2.16,.06)
  }
  windowAt(x,h+1.14,1.02,1.12)
  for(let j=0;j<cols*6;j++)B(g,j%6===0?0xf9d09e:ornate?0x9b3925:0xb55a24,x-w/2+w*(j+.5)/(cols*6),2.71,1,w/(cols*6)+.012,.086,1.99,0,.26)
  for(let a of [-1,1]){table(g,l,x+w*.24*a,2.95);shadeAt(root,x+w*.24*a,2.95,2.5,3)}
  for(let a of [-1,1])for(let j=0;j<3;j++)B(g,iron,x+a*w*.43,3.06+j*2.82,.12,.064,.39,.07,.63)
 }
 front(7.85,7.8,11.63,0xcf482d,3,true)
 front(14.32,5.08,10.92,0xf3a646,2,false)
 front(-8.04,8,11.34,0xd7d1bd,4,false)
 // Stepped stone well with bronze finial.
 for(const side of [-1,1]){
  const off=side>0?21.9:-17.1
  quad(root,fascia[side>0?1:2],off,6.63,0,10.48,13.3)
  B(g,0x443336,off,13.4,0,10.5,.4,1)
  lantern(root,g,l,side>0?13.5:-10.3,1.55)
  const x=side>0?3.95:-4.04
  B(g,0x65544a,x,.29,-2.5,.17,.58,5)
  B(g,0xc39d76,x,3.24,-2.5,.21,.15,5.08)
  for(const z of [-1.23,-3.69]){
   for(let j=0;j<3;j++){
    const y=1.79+2.69*j
    B(g,0x3e302c,x-side*.066,y,z,.135,1.89,1.3)
    B(l,j===0?0xd89853:0x555662,x-side*.14,y,z,.04,1.67,1.09)
    B(g,iron,x-side*.18,y,z,.06,1.73,.062)
    for(let n of [-1,0,1])B(g,iron,x-side*.18,y+.418*n,z,.06,.05,1.13)
    B(g,0xb99875,x-side*.13,y-.96,z,.35,.13,1.49)
   }
  }
  D(g,iron,x-side*.081,4.6,-.22,.072,9.2,.072)
  quad(root,roads[1],x-side*.143,3.7,-2.47,2,.48,-side*PI/2)
 }
 const x=track(24)-track(43)-4.5,z=19
 for(let [y,r,h] of [[.11,1.83,.22],[.32,1.61,.21],[.66,1.41,.48],[.94,1.52,.13],[1.22,.74,.54],[1.56,.84,.16],[2.11,.53,1.1],[2.72,.69,.19],[3.1,.4,.67],[3.49,.55,.13]])D(g,0x8e8072,x,y,z,r,h,r)
 C(g,0x72685d,x,3.76,z,.59,.53,.59);D(g,0x485448,x,4.15,z,.075,.6,.075)
 L(g,brass,x,4.48,z,.19,.225,.19)
 for(let a of [-1,1]){L(g,0x575041,x+.55*a,1.92,z,.27,.25,.23);D(g,0x6a5a38,x+.79*a,1.81,z,.055,.58,.055,PI/2)}
 shadeAt(root,x,z,5,4)
 merge(g);merge(l,flat)
}
const grille=new T.MeshBasicMaterial({map:canvas(256,128,c=>{
 c.strokeStyle='#282d2a';c.lineWidth=1.3;c.beginPath()
 for(let x=0;x<=256;x+=7){c.moveTo(x,0);c.lineTo(x,128)}
 for(let y=0;y<=128;y+=7){c.moveTo(0,y);c.lineTo(256,y)}
 c.stroke()
}),transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide})
function overlook(root,g,k){
 const bay=[1,8,17,26,35,46].includes(k),x=bay?-5.68:-3.24,oak=0x493933
 if(bay){
  B(g,0x877967,-4.58,-.113,0,2.98,.22,10.17)
  for(const a of [-1,1]){
   B(g,oak,-4.47,1.08,4.96*a,2.44,.095,.154)
   quad(root,grille,-4.47,.56,4.96*a,2.45,.97)
  }
  for(const z of [-2.46,2.4]){
   for(let i=-2;i<=2;i++){
    B(g,0x185444,-4.83+i*.123,.51,z,.111,.074,2.04)
    B(g,0x1b5747,-5.17,.92+i*.101,z,.07,.09,2.04)
   }
   for(let a of [-1,1]){
    B(g,iron,-4.86,.27,z+.78*a,.49,.5,.067)
    B(g,iron,-5.14,.79,z+.78*a,.063,.76,.062)
   }
  }
  for(let j=-2;j<=2;j++)B(g,0x567169,-4.45+j*.125,.85,0,.117,.081,1.66)
  for(let a of [-1,1])D(g,iron,-4.45,.4,.59*a,.047,.8,.047)
 }
 for(let i=0;i<5;i++){
  const z=i*2-4
  quad(root,grille,x,.572,z,2,1.01,PI/2)
  B(g,oak,x,.58,z-1,.126,1.16,.136)
  for(let a of [-1,1])B(g,oak,x,.57,z,.06,.073,2.19,0,a*.446)
 }
 B(g,oak,x,.6,5,.134,1.19,.137)
 B(g,0x674e40,x,1.13,0,.236,.13,10.31)
 B(g,oak,x,.094,0,.142,.131,10.31)
 for(let row=0;row<3;row++)for(let j=0;j<8;j++){
  const z=-4.5+j*1.29+(row%2)*.35
  B(g,[0x948977,0x827a6f,0x716955][(j+row)%3],3.72,.19+row*.346,z,.82,.333,1.265)
 }
}
function quayDeck(g,k){
 const lamp=k%3===0
 for(let j=0;j<5;j++){
  let z=-4+j*2
  B(g,0x847b6d,4.06,-.12,z,.69,.29,1.988)
  if(j===1||j===4){
   D(g,iron,3.96,.21,z,.147,.38,.147)
   D(g,iron,3.96,.4,z,.209,.092,.209)
   D(g,0xa18b69,3.96,.29,z,.153,.031,.153)
  }
 }
 if(lamp){
  D(g,iron,3.41,2.64,1,.066,5.28,.066)
  for(let a of [-1,1]){
   B(g,iron,3.41+a*.47,5.19,1,.99,.063,.075,-a*.14)
   L(g,iron,3.41+a*.94,5.04,1,.34,.21,.34)
   D(g,0xfff0cc,3.41+a*.94,4.965,1,.317,.055,.317)
  }
 }
 if(k%3===1){
  B(g,0x493d32,3.53,.237,0,.69,.47,2.42)
  for(let i=-2;i<=2;i++)B(g,0x98816a,3.53+i*.147,.513,0,.137,.08,2.51)
 }
}
function steamer(d){
 const root=group(scene,track(d)+9,0,-d),g=group(root)
 root.rotation.y=angle(d)
 L(g,0x152737,0,-.17,0,2.59,1.31,9.12)
 L(g,0xfff3d9,0,.46,0,2.7,1.15,9.4)
 L(g,0x614831,0,.69,0,2.75,.094,9.43)
 for(let side of [-1,1]){
  for(let i=0;i<8;i++){
   const a=i/7*1.19
   D(g,iron,side*2.3*cos(a),1.43,6+2.42*sin(a),.024,.77,.024)
   B(g,0x67482a,side*2.3*cos(a),1.8,6+2.42*sin(a),.054,.058,.46,0,0,-side*a)
  }
  for(let i=-5;i<6;i++)L(g,0x1b2b34,side*2.59,.66,i*1.13,.14,.42,.19)
 }
 B(g,0xf7edd3,0,1.94,.39,4.29,1.94,13.43)
 B(g,0x285142,0,2.99,.41,4.66,.19,13.94)
 B(g,0xe8e2d5,0,3.64,3.58,3.28,1.27,3.84)
 B(g,0x40473c,0,4.33,3.58,3.66,.18,4.04)
 D(g,0xf6b21c,0,4.35,-1,.547,2.86,.547)
 D(g,iron,0,5.77,-1,.59,.25,.59)
 for(let a of [-1,1]){
  for(let j=0;j<11;j++){
   let z=j*1.14-5.29
   B(g,0x835131,2.16*a,2.02,z,.086,1.22,.88)
   B(g,0x234052,2.215*a,2.02,z,.042,1.06,.762)
   D(g,iron,2.27*a,1.17,z,.105,.21,.105)
  }
  for(let j=0;j<3;j++)B(g,0x304957,1.66*a,3.68,2.41+j*1.12,.09,.91,.93)
  B(g,0x71412c,2.29*a,1.45,.42,.09,.082,13.58)
 }
 for(let j=-2;j<=2;j++)B(g,0x364956,j*.754,2.12,7.15,.62,1,.082)
 for(let j=-1;j<=1;j++)B(g,0x364956,j*.932,3.68,5.52,.77,.87,.084)
 D(g,0x734728,0,4.81,6,.067,7.77,.067)
 merge(g);ships.push(root);blocks.push([d,root])
}

function daylightBlock(root,g,l,k,d){
 const cottage=k%9===4||k%11===7
 const leafGreen=[0x719038,0x395924,0x99ac49,0x52742d]
 function lime(x,z,size){tree(g,x,z,size)}
 function flowers(x,z){
  bush(root,x,.73,z,.68,13)
  B(g,0x67452d,x,.3,z,.68,.59,1.97)
  for(let i=0;i<24;i++){
   let v=z+rnd()*1.8-.9,u=x+rnd()*.54-.27
   L(g,0x3e622c,u,.68,v,.18,.22,.21)
   L(g,[0xf1a9ad,0xd0314d,0xffeee0][i%3],u,.83+rnd()*.17,v,.09,.1,.093)
  }
 }
 if(hill){
  overlook(root,g,k)
  for(let j=0;j<13;j++){
   let z=rnd()*10-5
   L(g,([0x777468,0x927c67,0x877b74])[j%3],6.35,0,z,2.3,1.4+rnd()*1.66,1.4,j*.48)
  }
  for(let j=0;j<24;j++){
   let z=j*.43-4.91
   bush(root,4.17,1.13+.35*sin(j*.53+k),z,1.17,10)
   bush(root,3.65,.84,z,.58,5)
  }
  if(k%6===0||k%6===1){
   for(let j=0;j<4;j++)B(g,iron,4.52,1.96,j*2.53-3.78,.057,2.25,.057)
   B(g,iron,4.52,3.05,0,.074,.072,10.24)
   quad(root,grille,4.52,2.13,0,10.2,1.84,PI/2)
  }
  if(cottage){
   const red=k%3?0x9c3926:0xd9a05b
   B(g,red,8.2,3.54,0,5.1,7.15,7.88)
   for(let s of [-1,1]){
    B(g,0x4c423e,8.2+s*1.41,7.92,0,3.49,.22,8.5,-s*.55)
    B(g,0xffe6bf,5.61,3.5,s*3.86,.19,7.1,.18)
   }
   for(let i=-16;i<=16;i++)B(g,red,5.63,3.5,i*.223,.112,7,.037)
   for(let z of [-2.4,0,2.4])for(let y of [2.4,5.49]){
    B(g,0xf5ebd3,5.51,y,z,.13,1.83,1.36)
    for(let b of [-1,1])for(let a of [-1,0,1])B(g,0x415968,5.43,y+.53*a,z+.295*b,.062,.47,.525)
   }
  }
  if(!cottage||k%3)lime(5.1,-2,1.52)
  if(k%3===0)flowers(3.15,1)
  if(k%4===2&&k!==26){lime(-4.98,2,1.42);bike(g,3.58,2)}
  if(k%3===1)lantern(root,g,l,3.61,1)
  if(k%7===4||k===0)quad(root,roads[zone(d)],3.73,2.41,.84,2.51,.7)
 }else{
  quayDeck(g,k)
  const wall=[0xe6c697,0xd4ae7b,0xf0dfbc,0xc68a63,0xe9cc91][(k+5)%5]
  let h=16+3*(k%3===1)
  B(g,wall,-13,h/2,0,6,h,10.6)
  for(let row=0;row<2;row++)for(let j=0;j<8;j++)B(g,0x827971,-9.91,.191+row*.38,-4.55+j*1.3,.28,.369,1.286)
  for(let row=0;row<8;row++)B(g,0xd3bb98,-9.96,1.06+row*.34,0,.12,.324,10.43)
  for(let z of [-4.94,4.94])D(g,0x4b544c,-9.56,h/2,z,.074,h,.074)
  for(let y of [3.62,3.83,h-.27,h])B(g,0xcbb593,-9.83,y,0,.63,.115,10.43)
  B(g,k%2?0x466459:0x474541,-13,h+.94,0,6.42,2,10.54)
  for(let z of [-3.6,-1.2,1.2,3.6]){
   B(g,wall,-9.69,h+.65,z,.64,1.44,1.59)
   B(g,0x354054,-9.34,h+.62,z,.082,1.14,1.06)
   for(let a of [-1,1])B(g,iron,-9.62,h+1.75,z+.44*a,1,.145,1.35,0,a*.716)
  }
  for(let i=0;i<5;i++){
   let y=2.2+i*3.09
   B(g,0xead6b2,-9.88,y-1.26,0,.38,.16,10.52)
   for(let z of [-3.75,-1.25,1.25,3.75]){
    B(g,0x826b54,-9.88,y-.12,z,.25,2.38,1.81)
    B(g,0xffebc6,-9.76,y+1.14,z,.51,.159,1.98)
    B(g,0xf9e8ca,-9.89,y,z,.23,2.19,1.65)
    B(g,0x425b6a,-9.74,y,z,.1,1.94,1.43)
    B(g,0xffeed3,-9.66,y,z,.065,2,.075)
    B(g,0xffeed3,-9.66,y+.34,z,.07,.072,1.45)
    B(g,0xffeed3,-9.76,y-1.09,z,.51,.17,1.89)
    if(i===2&&k%2===0){
     B(g,0x3a4044,-9.38,y-1, z,1.06,.12,2.17)
     B(g,iron,-8.89,y-.19,z,.06,.062,2.16)
     for(let q=-4;q<=4;q++)B(g,iron,-8.89,y-.6,z+.24*q,.028,.82,.028)
    }
   }
  }
  if(k%3===1){
   D(g,wall,-10.65,h/2,4,1.55,h,1.55)
   C(g,0x415855,-10.65,h+2.17,4,1.84,4.8,1.84)
  }
  if(k%4===0){
   for(let j=0;j<20;j++)B(g,j%2?0xf9e6ba:k%2?0x813831:0x214f50,-8.86,3.13,j*.43-4,2.31,.102,.434,-.31)
   for(let z of [-2.52,1.8]){
    table(g,l,-6.53,z)
    D(g,0x725336,-6.53,1.39,z,.037,2.77,.037)
    C(g,k%2?0xffeed0:0xc15239,-6.53,2.65,z,1.59,.67,1.59)
    shadeAt(root,-6.55,z,4.1,3.4)
   }
  }
  for(let j=0;j<2;j++){
   let z=j*5-2.5
   tree(g,-4.7,z,1.21)
  }
  if(k%2===0)flowers(-4.21,1.42)
  
  if(k%5===1)bike(g,-4,1.3)
  if(k%3===2){
   D(g,0xf6ede0,3.71,3.15,-1,.052,6.3,.052)
   B(g,0x165b9e,4.78,5.44,-1,2.1,1.29,.047)
   B(g,0xffcf39,4.78,5.44,-.965,2.1,.21,.03)
   B(g,0xffcf39,4.46,5.44,-.961,.21,1.29,.04)
  }
 }
}
function yacht(d){
 const x=track(d)+(hill?-16:9),y=hill?-6.5:0
 const root=group(scene,x,y,-d),g=group(root)
 L(g,0x233d55,0,.03,0,1.85,.94,5.82)
 L(g,0xfff8e6,0,.53,0,1.97,.78,5.82)
 B(g,0xf1eddd,0,1.14,.42,2.33,.75,4.57)
 for(let s of [-1,1])for(let j=0;j<4;j++)B(g,0x244864,s*1.17,1.21,j-1,.04,.39,.68)
 D(g,0xc2bdb0,0,6,0,.065,12,.065)
 for(let side of [-1,1])B(g,0xb8b09b,0,6,side*2.13,.027,11.31,.027,0,side*.397)
 for(const side of [-1,1]){
  for(let i=0;i<8;i++){
   let z=i*1.02-3.57,x=side*(1.71-.039*z*z)
   D(g,iron,x,1.18,z,.021,.63,.021)
   if(i%2===0)L(g,0x285682,x*1.094,.63,z,.14,.45,.14)
   if(i!==7)B(g,0xdac3a1,x-side*.039*(z+.5),1.49,z+.51,.041,.046,1.09,0,0,-.078*side*(z+.51))
  }
  B(g,0x25445d,side*1.17,1.47,.38,.085,.12,4.59)
 }
 B(g,0xa8472e,0,2.12,1.91,.37,.31,4.2)
 if(hill||d%3===0){
  let sail=new T.BufferGeometry()
  sail.setAttribute('position',new T.Float32BufferAttribute([0,2.4,.15,0,11.87,.15,.38,2.4,4.27,0,2,-.18,0,10,-.18,.12,2,-3.8],3))
  sail.computeVertexNormals();draw(g,sail,0xfff5df,0,0,0,1,1,1)
 }
 merge(g);ships.push(root);blocks.push([d,root])
}

const blocks=[]
if(!day)square()
for(const a of stairs)stairDetail(...a)
for(let k=-1;k<length/10+6;k++){
 let d=k*10+5,sid=k+2,root=group(scene,track(d),0,-d),g=group(root),l=group(root),w=width(d)
 root.rotation.y=angle(d);fitBlock(root,d);blocks.push([d,root])
 if(day){daylightBlock(root,g,l,k,d);merge(g);merge(l,flat);continue}
 for(let s of [-1,1]){
 if(k===4)continue
 if(k<4){
  const wall=s===1?18.7:14.2
  house(root,g,s,s*wall,sid)
  if(k%2===0)lantern(root,g,l,s*(wall-1.6),2)
  if(k%2)for(let j of [-3,0,3])table(g,l,s*(wall-2.6),j)
  continue
 }
 if(k===11||k===20)continue
 let waterside=quay(d)&&(s===1||d>=410)
 if(waterside){pier(g,s,-5);if(sid%3===0)lantern(root,g,l,3.45*s,2);continue}
 let x=w*s
 house(root,g,s,x,sid)
 pavement(root,s*(w+1.49),(w-1.61)*2)
 shadeAt(root,x,0,3.8,15);shadeAt(root,s*3.47,2.62,1.53,1.41)
 if(w>5){shadeAt(root,x-s*2,-2.5,2.77,3.92);shadeAt(root,x-s*2,.8,2.62,3.77)}
 if(w>7)shadeAt(root,s*4.64,-2.35,3.64,4.27)
 B(g,0x565052,s*(w+1.49),.04,0,(w-3.1+1.49)*2,.125,10.46)
 for(let i=0;i<10;i++)B(g,0x736c64,3.14*s,.078,i-4.5,.23,.17,.97)
 if(sid%2===(s===1?0:1)||w>7)lantern(root,g,l,s*3.47,2.62)
 if(w>5){
 if(sid%2===0||w>7){table(g,l,x-s*2,-2.5);table(g,l,x-s*2,.8)}
 if(sid%3===1||w>7)tree(g,s*4.64,-2.35)
 if(sid%3===0)bike(g,s*3.59,-.76)
 }
 }
 if(k>=5&&k!==11&&k!==20&&!quay(d)&&sid%3===0)strings(g,l,w,1.62)
 if(k===11||k===20)gallery(root,g,l,k===20)
 if([7,14,22,33,40].includes(k))arch(g,l)
 for(let j=0;j<32;j++)B(g,[0xb67427,0xb34620,0xd78b25][j%3],(rnd()>.5?1:-1)*(.6+rnd()*2.49),.014,rnd()*10-5,.084,.013,.15,0,0,rnd()*6)
 merge(g);merge(l,flat)
}
function tower(d,x){
 let root=group(scene,track(d)+x,height(d),-d),g=group(root),l=group(root)
 B(g,0x844732,0,9,0,6,18,6)
 for(let y of [16,18,22,25])B(g,0x423e38,0,y,0,6.51,.44,6.51)
 B(g,0x3f4c46,0,21.5,0,5.4,7,5.4)
 for(let j of [-1,0,1])B(l,0xffbb6a,j*1.41,20,2.77,.62,2.7,.12)
 C(g,0x303f40,0,32,0,4.35,15,4.35);D(g,brass,0,39,0,.09,4,.09)
 L(l,0xffbf55,0,40,0,.4,.4,.4)
 merge(g);merge(l,flat);blocks.push([d,root])
}
if(!day){tower(82,12);tower(223,-10);tower(376,-12)}
let ships=[]
if(day)for(let d=hill?29:19;d<length+30;d+=hill?85:24){if(shore&&(d-19)%96===0)steamer(d);else yacht(d)}
if(!day)for(let d of [269,312,439,471]){
 let root=group(scene,track(d)+(d===439?-1:1)*12,0,-d),g=group(root),l=group(root)
 L(g,0x142434,0,.02,0,2.71,1.73,9.3)
 for(let a of [-1,1]){
 for(let j=0;j<7;j++){
 B(g,iron,(j-3)*.51,2.52,a*5-1,.43,.67,.092)
 B(l,0xffcf78,(j-3)*.51,2.52,a*5.07-1,.37,.52,.039)
 }
 for(let y of [1.73,2.12])B(g,0xb7bdbe,0,y,a*6.86,4.87,.045,.045)
 for(let j=-4;j<=4;j++)B(g,iron,j*.58,1.88,a*6.86,.035,.61,.039)
 for(let i=0;i<8;i++){
 B(g,iron,2.36*a,2.03,i*1.89-6.57,.045,.66,.04)
 L(l,0xffdd85,2.36*a,2.36,i*1.89-6.57,.061,.061,.061)
 }
 B(g,0xc0ad8e,a*2.35,2.36,0,.051,.041,13.4)
 for(let i=0;i<6;i++)D(g,0x231e21,a*2.41,.84,i*2.14-5,.143,.94,.143)
 }
 B(g,0xe4cfad,0,1.51,0,4.89,.44,13.8)
 B(g,0xd1c1a8,0,2.3,-1,3.8,1.4,9.99)
 B(g,iron,0,3.12,-1,4.36,.19,10.6)
 for(let i=-4;i<=4;i++)for(let s of [-1,1])B(l,0xffc767,1.93*s,2.48,i-1,.09,.69,.72)
 for(let z of [-4,3]){
 D(g,0x584634,0,8,z,.105,16,.105)
 for(let j=0;j<20;j++){
 let f=j/20;L(l,0xffb94a,0,15-f*11,z+f*4,.066,.072,.076)
 }
 for(let s of [-1,1])B(g,iron,s*.93,9,z,.031,12.4,.031,s*.15)
 }
 merge(g);merge(l,flat);ships.push(root);blocks.push([d,root])
}
let drops=new Float32Array(660*6),rainGeo=new T.BufferGeometry()
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xbad2ef,transparent:true,opacity:.22,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
const covered=d=>(d>=110&&d<=120)||(d>=200&&d<=210)
function grade(d){
 return (height(d+1,true)-height(d-1,true))*.5
}
function eyeLevel(d){
 return (height(d-3,true)+2*height(d,true)+height(d+3,true))*.25
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const targetPoint=new T.Vector3(),desired=new T.Vector3()
function render(s,t,dt,menu=false){
 let {d,x,y,slide,inv,boost,step}=s,v=track(d),tilt=angle(d)
 const floorY=height(d,true),bank=track(d+5)+track(d-5)-2*v
 const motion=reduced.matches?0:1,fall=Math.sin(Math.PI*s.land/.19)
 updatePanels(d);wind.value=t*motion;clock.value=t;course(s,t);life(s,t,menu);street(s.d,s.time,menu?t:0)
 for(let [dist,obj] of blocks)obj.visible=dist>d-16&&dist<d+(obj.children.length===2?101:76)
 ships.forEach((g,j)=>{g.position.y=(hill?-6.5:0)+.095*sin(t+j);g.rotation.z=.036*sin(t*.71+j)})
 illuminate(d);sunlight(d);pose(t,s,menu,dt);shadow.material.opacity=Math.max(0,1-y*.34)
 contact.value.set(v+x,y,-d);dog.position.y+=floorY
 dog.rotation.order='YXZ'
 dog.rotation.x=menu?0:-Math.atan(grade(d))*.88
 dog.position.x=v+x;dog.position.z=-d;dog.rotation.y+=tilt
 shadow.position.set(v+x,floorY+.036,-d);shadow.rotation.x=-PI/2+Math.atan(grade(d));shadow.rotation.z=tilt
 let a=camera.aspect,gap=Math.max(4.36,2.61/a)
 const duck=slide?Math.min(1,slide*6,(.81-slide)*8):0
 const tunnel=day?0:Math.max(0,...[110,200].map(a=>Math.min(1,(d-a+7)/7,(a+13-d)/5)))
 if(!menu)gap+=motion*((boost?.52:0)-.39*tunnel+.14*y)
 if(menu){
 dog.rotation.y=-.61+.075*sin(t)+(s.turn||0)
 desired.set(v-1.32+.21*sin(t*.32),1.10+.035*cos(t*.46),3.38+Math.max(0,1-a)*1.8)
 targetPoint.set(v-(a>1.08?1.32:-.045),a>1.08?.875:.47,0)
 }else{
 const rise=eyeLevel(d)-eyeLevel(d-gap)
 desired.set(track(d-gap)+x*(a<.84?.8:.65)-motion*.19*bank,
  eyeLevel(d)-rise*.72+2.26+y*.39+motion*(.021*sin(step*2)-.29*duck-.102*fall-.16*tunnel+.09*bank*bank),gap-d)
 let tx=v+x*.39+(track(d+6)-v)*.8
 if(a<.84){
 let aim=v+x*(1-.38*a)
 tx=aim+(aim-desired.x)*5.8/gap
 }
 targetPoint.set(tx,eyeLevel(d)+.89+(eyeLevel(d+5.8)-eyeLevel(d))*.68+y*.27-motion*.12*duck,-d-5.8)
 }
 let fov=menu?43:61+motion*((boost?10:0)+2.35*duck+1.4*y+2*tunnel)
 let k=dt===0?1:1-Math.exp(-dt*12)
 dog.updateMatrixWorld(true)
 feet.forEach((f,i)=>{
 let q=footprint[i]
 pawPos.set(0,0,.026).applyMatrix4(f.matrixWorld)
 const ground=height(-pawPos.z)
 q.position.set(pawPos.x,ground+.018,pawPos.z);q.material.opacity=Math.max(0,1.12-3.3*(pawPos.y-ground))
 })
 camera.position.lerp(desired,k)
 if(!menu&&a<.84){
 let aim=v+x*(1-.38*a)
 targetPoint.x=aim+(aim-camera.position.x)*5.8/Math.max(1,camera.position.z+d)
 }
 camera.fov+=(fov-camera.fov)*k;camera.updateProjectionMatrix();camera.lookAt(targetPoint)
 if(!menu)camera.rotateZ(motion*Math.max(-.028,Math.min(.028,-.033*bank)))
 sky.position.set(camera.position.x,day?33:36,camera.position.z)
 sky.rotation.y=day?(hill?-.37:.28)+.18*angle(d):angle(d)+.12*sin(d*.02)
 if(!day)for(let i=0;i<660;i++){
 let h=(i*.397+t*12)%9,dx=v+(i*3.47)%17-8+h*.08,z=6-((i*5.47-d%26+26)%26)-d,j=i*6
 if(covered(-z)){drops.fill(0,j,j+6);continue}
 drops[j]=dx;drops[j+1]=floorY+9-h;drops[j+2]=z;drops[j+3]=dx+.024;drops[j+4]=floorY+8.71-h;drops[j+5]=z
 }
 rainGeo.attributes.position.needsUpdate=true
 mirror.copy(camera);mirror.position.y=2*floorY-camera.position.y;mirror.lookAt(targetPoint.x,2*floorY-targetPoint.y,targetPoint.z)
 town.visible=rain.visible=shadow.visible=false
 renderer.setRenderTarget(target);renderer.render(scene,mirror)
 town.visible=shadow.visible=true;rain.visible=!day
 renderer.setRenderTarget(main);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(post,lens)
}

const route=[],metal=new T.MeshStandardMaterial({color:0xfbbf5d,metalness:.18,roughness:.25})
const rimCoin=new T.TorusGeometry(.164,.019,6,24)
let token=new T.Group()
token.add(new T.Mesh(rimCoin,metal))
let disc=group(token)
D(disc,0xb7792e,0,0,0,.148,.029,.148,0,PI/2)
B(disc,0xffdf8d,0,0,.028,.074,.11,.015,.785)
merge(disc,flat)
function obstacle(kind){
 let g=new T.Group(),l=new T.Group()
 if(kind==='wall'){
 for(let j=0;j<2;j++){
 let y=.52+j*1.04
 B(g,0x312422,0,y,0,1.51,1.04,1.05)
 for(let n=0;n<9;n++)B(g,[0x835336,0x70442a,0x905738][n%3],(n-4)*.166,y,.54,.159,.91,.047)
 for(let a of [-1,1]){
 B(g,0xb88153,0,y+a*.452,.56,1.51,.127,.097)
 B(g,0x342f28,a*.631,y,.615,.083,1.02,.049)
 for(let b of [-1,1])L(g,brass,a*.63,y+b*.44,.65,.025,.025,.022)
 }
 B(g,0x9c6a48,0,y,.578,1.35,.116,.061,.55)
 }
 for(let j of [-1,1])B(l,0xffba57,j*.24,1.05,.678,.62,.066,.023,j*-.48)
 }else if(kind==='finish'){
 for(let s of [-1,1])D(g,iron,s*2.96,2.25,0,.089,4.5,.089)
 for(let j=0;j<18;j++)for(let k=0;k<2;k++)B(g,(j+k)%2?iron:0xffe6c6,(j-8.5)*.33,3.98+k*.33,0,.33,.33,.08)
 }else{
 let jump=kind==='jump',y=jump?.47:1.88
 for(let a of [-1,1]){
 D(g,iron,a*.72,y*.5,0,.059,y,.059)
 B(g,iron,a*.72,.055,0,.24,.11,.65)
 D(l,0xffedb5,a*.72,y+.27,0,.055,.089,.055)
 }
 B(g,iron,0,y,0,1.56,.54,.13)
 B(l,jump?0xce381c:0x146ba1,0,y,.069,1.48,.46,.032)
 for(let a of [-1,1]){
 B(l,0xffffff,a*.125,y,.106,.347,.082,.022,a*(jump?-.61:.61))
 for(let i=0;i<2;i++)B(l,0xffead5,a*(.48+i*.16),y,.106,.048,.329,.023,-.32)
 }
 }
 merge(g);merge(l,flat);g.add(l)
 let c=shadow.clone();c.material=shadow.material.clone();c.scale.set(1.7,.74,1);c.position.set(0,.026,.13);g.add(c)
 return g
}
let library={coin:token}
items.forEach((o,i)=>{
 let m=(library[o.type]??=obstacle(o.type)).clone()
 m.position.set(track(o.d)+1.8*o.lane,height(o.d)+(o.y||0),-o.d);m.rotation.y=angle(o.d);m.visible=false
 route.push(m);scene.add(m)
})
const leafGeo=new T.PlaneGeometry(.123,.069),leaves=new T.InstancedMesh(leafGeo,new T.MeshLambertMaterial({side:T.DoubleSide}),90)
leaves.visible=!day;leaves.frustumCulled=false;scene.add(leaves)
const leaf=new T.Object3D()
for(let i=0;i<90;i++)leaves.setColorAt(i,new T.Color([0xdc9226,0xc54c19,0xf5b143][i%3]))
const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.021,0),new T.MeshBasicMaterial({color:0xb6d5f3,transparent:true,opacity:.65}),52)
spray.frustumCulled=false;scene.add(spray)
const birds=[]
for(let j=0;j<14;j++){
 let q=group(),b=group(q);ball(b,0x353744,0,0,0,.074,.069,.17);merge(b)
 let wings=[-1,1].map(s=>{let wing=group(q);L(wing,0x292a34,s*.14,0,.041,.19,.015,.082);return merge(wing)})
 birds.push({q,wings})
}
function life(s,t,menu){
 for(let j=0;j<90;j++){
 let d=s.d-3+((j*7.831+50-(s.d%50))%50),h=(j*3.47+8-t*.86%8)%8
 leaf.position.set(track(d)+4.82*sin(j*11.4)+.74*sin(t+j),height(d,true)+8-h,-d)
 leaf.rotation.set(t*2+j,sin(t+j),t+j);leaf.scale.setScalar(1);leaf.updateMatrix()
 leaves.setMatrixAt(j,leaf.matrix)
 }
 leaves.instanceMatrix.needsUpdate=true
 spray.visible=!day&&!menu&&!s.y
 if(spray.visible){
 for(let j=0;j<52;j++){
 let f=(j*.147+t*3.61)%1,a=j%2?1:-1
 leaf.position.set(track(s.d)+s.x+a*(.13+f*(.2+.65*sin(j*12.44))),height(s.d)+.045+f*(1-f)*(.46+.76*(j%7)/7),-s.d+.34+f*(.65+(j%8)*.21))
 leaf.rotation.set(f*2,0,-a*.5);leaf.scale.set(.55,1.52,.62).multiplyScalar(1-f*.63);leaf.updateMatrix();spray.setMatrixAt(j,leaf.matrix)
 }
 spray.instanceMatrix.needsUpdate=true
 }
 birds.forEach(({q,wings},j)=>{
 let place=s.d<160?52:s.d<340?287:449
 let f=Math.max(0,(s.d-place+11-j*.35)/10)
 q.visible=f<4&&s.d>place-62
 if(!q.visible)return
 q.position.set(track(place)+sin(j*3.67)*2.65+(j%2?1:-1)*f*2.35 ,height(place)+.105+f*(1.9+j*.17),-place+j*.31-f*4)
 wings.forEach((g,b)=>g.rotation.z=(b?1:-1)*(f?.78*sin(t*19+j):-.28))
 })
}

function course(s,t){
 route.forEach((m,i)=>{
 let o=items[i],z=o.d-s.d
 m.visible=z<65&&z>(o.type==='coin'?-1.1:-1.25)&&!s.taken.has(i)
 if(m.visible&&o.type==='coin'){
 m.position.y=height(o.d)+o.y+sin(t*3+o.d)*.04;m.rotation.y=angle(o.d)+.67*sin(t*3+o.d*.31)
 }
 })
}
function pickupPosition(){
 let p=new T.Vector3(dog.position.x,dog.position.y+.93,dog.position.z).project(camera)
 return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
}

// Pavement traffic. Local forward is -Z. Legs pivot from the hip.
const walkers=[]
function person(start,side,speed,coat,accent,umbrella=false,cycle=false){
 const root=group(),body=group(root),torso=group(body),legs=[],arms=[]
 const skin=start%3?0xc68a69:0x885640,jeans=start%2?0x232e41:0x42353a
 const h=cycle?1:.92+(start%7)*.022
 root.scale.setScalar(h)
 const hip=cycle?.96:.86
 L(torso,coat,0,hip+.26,0,.24,.355,.17)
 D(torso,coat,0,hip+.15,0,.202,.4,.15)
 L(torso,skin,0,hip+.73,-.025,.119,.162,.13)
 L(torso,0x382827,0,hip+.776,.019,.132,.135,.122)
 L(torso,accent,0,hip+.847,0,.137,.085,.144)
 D(torso,accent,0,hip+.81,0,.138,.04,.14)
 L(torso,accent,0,hip+.555,0,.19,.083,.176)
 B(torso,accent,.085,hip+.445,-.165,.094,.245,.042,-.13)
 if(cycle){
  let bikeGroup=group(root);bike(bikeGroup,0,0);bikeGroup.position.y=-.088;merge(bikeGroup)
  torso.rotation.x=-.26;torso.position.z=.25;torso.position.y=.045
  L(torso,0x433434,0,hip+.32,.16,.19,.22,.11)
 }
 if(umbrella){
  D(torso,iron,.265,1.53,-.185,.014,1.05,.012)
  C(torso,accent,.12,2.025,-.09,.72,.26,.72)
  D(torso,accent,.12,1.901,-.09,.717,.038,.717)
  D(torso,iron,.12,2.15,-.09,.02,.094,.02)
 }
 merge(torso)
 for(const a of [-1,1]){
  const thigh=group(root,a*.102,hip,0),shin=group(thigh,0,-.415,0)
  const upper=group(thigh)
  D(upper,jeans,0,-.202,0,.092,.424,.085);merge(upper)
  D(shin,jeans,0,-.19,0,.072,.406,.067)
  L(shin,0x251e20,0,-.399,-.04,.086,.055,.15)
  B(shin,0xb49b81,0,-.426,-.04,.146,.028,.235);merge(shin)
  const arm=group(body,a*.227,hip+.46,cycle?-.117:0)
  L(arm,coat,0,-.155,0,.081,.235,.093)
  L(arm,coat,0,-.423,-.052,.07,.155,.073,0,.37)
  L(arm,skin,0,-.56,-.11,.056,.079,.062)
  merge(arm);legs.push([thigh,shin]);arms.push(arm)
 }
 const shade=shadow.clone();shade.position.y=.018;shade.scale.set(.93,cycle?2.16:.75,1);root.add(shade)
 walkers.push({root,body,legs,arms,side,speed,start,cycle,umbrella,h})
}
if(shore){
 for(let j=0;j<20;j++)person(12+j*30,-1,j%2?-1.12:1.04,[0x9c4337,0x296383,0xf2d6ad,0x284838][j%4],0xe8c28c,false,j%6===1)
}
if(!day){
person(18,1,-1.19,0x954335,0xd99029,true)
person(16,-1,1.05,0x253546,0xb84132,true)
person(30,-1,-1.33,0xb87534,0x334a4c)
person(32,1,1.26,0x244546,0xd6ac87)
person(59,-1,-1.04,0x693339,0xceb797,true)
person(61,1,-1.45,0x293d54,0x986633)
person(8,-1,3.54,0x345863,0xdd8f37,false,true)
person(240,1,1.14,0x934135,0xe5b264)
person(260,-1,-1.15,0x343b55,0xd88229)
person(275,1,-1.37,0x285654,0xb2372a,true)
person(291,1,1.25,0xaa6325,0x312438)
person(318,1,-1.04,0x465269,0xdeb675)
person(306,-1,-4.04,0x93382a,0xe0b14f,false,true)
}
const launch=group(),hull=group(launch),wake=group(launch)
L(hull,0x15435b,0,.12,0,1.22,.62,3.32)
L(hull,0xf2e5ce,0,.42,0,1.17,.40,3.26)
B(hull,0x384353,0,1.02,-.26,1.65,.72,2.24)
B(hull,0xeed6aa,0,1.43,-.26,1.94,.13,2.65)
D(hull,iron,0,1.85,0,.036,.87,.036)
for(let sign of [-1,1]){
 for(let j=0;j<3;j++)B(hull,0xffbd63,sign*.835,1.06,j*.67-.96,.04,.47,.54)
 for(let j=0;j<46;j++)L(wake,0xd3cacc,sign*(.87+j*.062+sin(j*3)*.14),0,j*.22+.2,.14,.026,.29)
}
merge(hull);merge(wake,new T.MeshBasicMaterial({transparent:true,opacity:.46,vertexColors:true,depthWrite:false}))
function street(d,time,idle){
 for(const {root,body,legs,arms,side,speed,start,cycle,umbrella,h} of walkers){
  const quaySide=start>200,elapsed=time-(quaySide?23:0)
  const pos=start+speed*(shore?time-start/12:elapsed)
  root.visible=pos>d-7&&pos<d+47&&(shore||pos>(quaySide?232:2)&&pos<(quaySide?328:69))
  if(!root.visible)continue
  let lateral=shore?3.16:cycle?2.72:quaySide?(side>0?2.95:2.79):pos<40?7.2:pos<50?3.01:5.81
  root.position.set(track(pos)+side*lateral,shore?height(pos,true)+.006:pos<41||cycle||quaySide?.006:.112,-pos)
  root.rotation.y=angle(pos)+(speed<0?PI:0)
  let a=elapsed*Math.abs(speed)*(cycle?1.54:4.54/h)+start
  body.position.y=.024*Math.sin(a)**2+.006*sin(idle*2+start)
  for(let i=0;i<2;i++){
   let f=a+i*PI,[leg,knee]=legs[i]
   // Solve two equal segments to meet planted feet or circular pedals.
   let z=cycle?.17+.16*cos(f):.317*sin(f)
   let y=cycle?.596+.16*sin(f):.813-.118*Math.max(0,cos(f))-.063*sin(f)**2
   let bend=Math.acos(Math.min(1,Math.hypot(y,z)/.83))
   leg.rotation.x=Math.atan2(z,y)+bend
   knee.rotation.x=-2*bend
   arms[i].rotation.x=cycle?.81:umbrella&&i?.16:-.37*sin(f)
  }
 }
 launch.visible=!day&&d>220&&d<294
 if(launch.visible){
  let pos=291-2.28*(time-26)
  launch.position.set(track(pos)+8,-.32+.045*sin(time*3),-pos)
  launch.rotation.y=angle(pos)+PI;launch.rotation.z=.034*sin(time*2)
  wake.position.y=.055-.04*sin(time*3);wake.scale.x=1+.07*sin(time*6)
 }
}

// Upload repeated building panels and pavement shadows in batches.
// Keep the original groups intact for the block visibility test.
const batches=new Map()
bakeGroves()
for(const [dist,root] of blocks){
 root.updateMatrixWorld(true)
 for(const q of root.children){
  if(q.geometry!==plane)continue
  if(!batches.has(q.material))batches.set(q.material,{panels:[]})
  batches.get(q.material).panels.push([dist,q.matrixWorld.clone()])
  q.visible=false
 }
}
for(const [material,b] of batches){
 b.mesh=new T.InstancedMesh(plane,material,b.panels.length)
 b.mesh.frustumCulled=false
 b.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(b.mesh)
}
let previousBlock
function updatePanels(d){
 let block=Math.floor((d-21)/10)*100+Math.ceil((d+71)/10)
 if(previousBlock===block)return
 previousBlock=block
 for(const {mesh,panels} of batches.values()){
  let count=0
  for(const [dist,matrix] of panels)
   if(dist>d-16&&dist<d+76)mesh.setMatrixAt(count++,matrix)
  mesh.count=count
  mesh.visible=!!count
  mesh.instanceMatrix.needsUpdate=true
 }
}
 if(day)for(const [,root] of blocks)root.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.layers.enable(1)})
 function release(){
  sunMap?.dispose();solidDepth.dispose();leafDepth.dispose()
  scene.remove(dog)
  const shared=[blue,dusk,facades,cobbles,stucco],resources=new Set()
  for(const stage of [scene,post])stage.traverse(m=>{
   if(m.isInstancedMesh)resources.add(m)
   if(m.geometry&&!m.isSprite)resources.add(m.geometry)
   if(m.material){
    resources.add(m.material)
    if(m.material.map&&!shared.includes(m.material.map))resources.add(m.material.map)
   }
  })
  for(const obj of resources)obj.dispose()
  target.dispose();main.dispose();renderer.renderLists.dispose()
 }
 return {scene,camera,render,resize,pickupPosition,release}
}
loadCity(0)
