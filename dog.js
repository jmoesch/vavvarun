import {height} from './race.js'
import * as T from './three.js'
const {cos,sin,PI,sqrt,abs,pow,min,max,exp,atan2,acos}=Math,TAU=PI*2
const clamp=(a,b=0,c=1)=>max(b,min(c,a)),lerp=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const V=(...a)=>new T.Vector3(...a),color=x=>new T.Color(x)
let seed=881
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const dog=new T.Group()
export {dog}
const bones=[]
function bone(name,parent,x,y,z){
 let b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);b.id32=bones.length;bones.push(b);return b
}
const pelvis=bone('pelvis',dog,0,.72,-.36),back=bone('lumbar',pelvis,0,0,.33),chest=bone('thorax',back,0,0,.36)
const neck=bone('neck',chest,0,.105,.065),head=bone('skull',neck,0,.302,.163),jaw=bone('mandible',head,0,-.077,.091)
const plume=bone('tail base',pelvis,0,.104,-.185),tip=bone('tail arc',plume,0,.228,-.159)
const ears=[],eyes=[],legs=[]
for(let side of [-1,1]){
 ears.push(bone('ear '+side,head,side*.174,.163,-.04))
 for(let fore of [true,false]){
 let p=fore?'fore':'hind',upper=bone(p+' upper '+side,fore?chest:pelvis,side*(fore?.146:.154),0,0)
 let lower=bone(p+' lower '+side,upper,0,-.367,0)
 let wrist=bone(p+' pastern '+side,lower,0,-.336,0)
 let paw=bone(p+' foot '+side,wrist,0,-.118,0)
 legs.push({side,fore,upper,lower,wrist,paw})
 }
}
dog.updateMatrixWorld(true)
const rig=new T.Skeleton(bones)
const swatches=[['#edc789','#fff4d9','#c18c56'],['#be6633','#fff2db','#793b28'],['#292734','#f5ede6','#ba7845']]
export const coats=['Champagne','Röd sobel','Trefärgad']
let current=0
try{current=clamp(parseInt(localStorage.ultraCoat)||0,0,2)}catch{}
const tones=swatches[current].map(v=>({value:color(v)}))
export function setCoat(i){
 current=i;tones.forEach((v,j)=>v.value.set(swatches[i][j]))
 try{localStorage.ultraCoat=String(i)}catch{}
}
export const getCoat=()=>current
let time={value:0},wind={value:0}
const fiber=new T.MeshStandardMaterial({roughness:.84,side:T.DoubleSide})
fiber.onBeforeCompile=sh=>{
 Object.assign(sh.uniforms,{gold:tones[0],whiteFur:tones[1],sable:tones[2],sec:time,wind})
 sh.vertexShader='uniform vec3 gold,whiteFur,sable;uniform float sec,wind;attribute vec4 tint;attribute float flex;varying vec3 pigment;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 pigment=(gold*tint.x+whiteFur*tint.y+sable*tint.z)*tint.w;
 transformed.x+=flex*(.007+.017*wind)*sin(7.*sec+9.*position.y+5.*position.z);
 transformed.y+=flex*(.003+.019*wind)*sin(11.*sec+6.*position.x+11.*position.z);
 transformed.z-=wind*flex*.059;`)
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
 sh.fragmentShader='varying vec3 pigment;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=pigment;').replace('#include <opaque_fragment>',`float silk=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=silk*(.085+.26*pigment)*vec3(1.,.86,.64);
 #include <opaque_fragment>`)
}
function mesh(g,m,parent,x=0,y=0,z=0){
 let q=new T.Mesh(g,m);parent.add(q);q.position.set(x,y,z);return q
}
const sphere=new T.SphereGeometry(1,28,20)
function oval(p,m,x,y,z,a,b,c){
 let q=mesh(sphere,m,p,x,y,z);q.scale.set(a,b,c);return q
}
const paint=(c,r=.68)=>new T.MeshStandardMaterial({color:c,roughness:r,side:T.DoubleSide})
const dark=paint(0x21161b),black=paint(0x0b090c,.36),pink=paint(0xbc7368),inside=paint(0x461e29)
// Write directly to the GPU attribute arrays to avoid retaining an extra
// full-precision JS copy of each strand on mobile devices.
const capacity=310000,geo=new T.BufferGeometry()
const P=new Float32Array(capacity*3),N=new Float32Array(capacity*3),C=new Float32Array(capacity*4),F=new Float32Array(capacity),I=new Uint16Array(capacity*4),W=new Float32Array(capacity*4)
const indices=new Uint32Array(capacity*3)
let count=0,indexCount=0
function face(a,b,c,d,e,f){
 indices[indexCount++]=a;indices[indexCount++]=b;indices[indexCount++]=c
 indices[indexCount++]=d;indices[indexCount++]=e;indices[indexCount++]=f
}
const mix=(b,c=b,u=0)=>[b.id32,c.id32,u]
function vertex(v,n,tint,lum,flex,bind){
 let k=count*3,j=count*4
 P[k]=v.x;P[k+1]=v.y;P[k+2]=v.z;N[k]=n.x;N[k+1]=n.y;N[k+2]=n.z
 C[j]=1-tint[0]-tint[1];C[j+1]=tint[0];C[j+2]=tint[1];C[j+3]=lum;F[count++]=flex
 I[j]=bind[0];I[j+1]=bind[1];W[j]=1-bind[2];W[j+1]=bind[2]
}
function ribbon(p,n,delta,width,tint,bind,weight=1){
 const len=delta.length(),side=V().crossVectors(n,delta).normalize()
 if(side.lengthSq()<.001)side.set(1,0,0)
 const start=count,lum=(.71+rand()*.45)*weight,curl=rand()-.5
 let seg=len>.105?4:2
 for(let j=0;j<=seg;j++){
 let t=j/seg,h=sin(PI*t),a=p.clone().addScaledVector(delta,t).addScaledVector(n,len*.137*h).addScaledVector(side,curl*.075*len*h)
 for(let s of [-1,1]){
 let m=n.clone().addScaledVector(side,.13*s+.18*curl).normalize()
 vertex(a.clone().addScaledVector(side,s*width*(1-t*t)),m,tint,lum*(.73+.37*t+.12*h),t*t*min(1,len*5),bind)
 }
 if(j){let b=start+j*2;face(b-2,b-1,b,b,b-1,b+1)}
 }
}
// Elliptical sections are interpolated through anatomical landmarks.
function profile(rows,t){
 let v=clamp(t)*(rows.length-1),i=min(rows.length-2,Math.floor(v)),u=v-i
 return rows[i].map((b,j)=>{
 let a=rows[max(0,i-1)][j],c=rows[i+1][j],d=rows[min(rows.length-1,i+2)][j]
 return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d)))
 })
}
function surface(fn,steps,rings,amount,groom){
 let base=count
 for(let i=0;i<=steps;i++)for(let j=0;j<rings;j++){
 let [p,n,tint,bind]=fn(i/steps,j*TAU/rings)
 vertex(p,n,tint,.78,0,bind)
 if(i){let a=base+i*rings+j,b=base+i*rings+(j+1)%rings;face(a-rings,b-rings,a,a,b-rings,b)}
 }
 for(let i=0;i<amount;i++){
 let u=rand(),a=rand()*TAU
 let [p,n,tint,bind]=fn(u,a)
 let data=groom(p,n,u,a)
 if(data)ribbon(p,n,data[0],data[1],tint,bind,data[2]||1)
 }
}
const belly=[[-.61,.71,.009,.02],[-.56,.694,.142,.162],[-.435,.682,.209,.242],[-.308,.703,.192,.212],[-.144,.724,.168,.172],[.033,.698,.19,.218],[.206,.667,.215,.273],[.34,.667,.219,.299],[.457,.682,.207,.258],[.563,.691,.156,.198],[.598,.71,.009,.012]]
function torsoBind(z){
 return z<-.03?mix(pelvis,back,smooth(-.355,-.03,z)):mix(back,chest,smooth(-.03,.319,z))
}
surface((u,a)=>{
 let [z,y,w,h]=profile(belly,u),x=cos(a),v=sin(a)
 return [V(w*x,y+h*v,z),V(x,v,1.05*(smooth(.7,1,u)-smooth(.23,0,u))).normalize(),[smooth(-.08,-.83,v)*.96,.14*smooth(.1,.94,v)],torsoBind(z)]
},48,50,4300,(p,n)=>[V(n.x*.048,-.046-rand()*.111,n.z*.038-.085-.044*rand()),.003+rand()*.007])
// Neck and the long, layered chest ruff.
surface((u,a)=>{
 let r=.205-.063*u+.018*sin(u*TAU),x=cos(a),z=sin(a)
 return [V(r*x,.69+u*.449,.369+u*.147+z*r),V(x,-.19*z,z).normalize(),[smooth(-.82,.38,z),0],u<.55?mix(chest,neck,smooth(.05,.55,u)):mix(neck,head,smooth(.55,1,u))]
},20,40,3250,(p,n,u,a)=>{
 let f=.079+.048*n.z+rand()*.106
 return [V(n.x*(.036+f*.16),-f,n.z*(.06+.21*f)-.02),.003+rand()*.008]
})
// Skull with inset orbits, a broad stop and a tapered muzzle.
const skull=[[-.271,.03,.008,.01],[-.225,.03,.155,.145],[-.132,.047,.246,.209],[-.022,.052,.286,.266],[.073,.046,.281,.248],[.159,.022,.233,.195],[.203,.004,.198,.152],[.226,-.025,.156,.106],[.265,-.04,.121,.073],[.333,-.05,.098,.061],[.376,-.049,.058,.043],[.385,-.05,.014,.017]]
const origin=V(0,1.127,.558)
surface((u,a)=>{
 let [z,y,w,h]=profile(skull,u),x=w*cos(a),v=y+h*sin(a)
 let socket=exp(-(((abs(x)-.137)/.072)**2+((v-.041)/.069)**2+((z-.183)/.075)**2))
 z-=.028*socket
 let n=V(cos(a),sin(a),1.32*(smooth(.36,.63,u)-smooth(.24,0,u))+.92*smooth(.79,1,u)).normalize()
 let stripe=smooth(.056,.013,abs(x)+.014*sin(v*13)+.022*smooth(.15,.295,v))
 let pale=max(smooth(.184,.316,z)*.98,stripe*smooth(.015,.22,z),smooth(-.028,-.106,v))
 let tan=.88*exp(-(((abs(x)-.147)/.079)**2+((v-.129)/.048)**2))+.56*smooth(.07,-.12,v)
 return [origin.clone().add(V(x,v,z)),n,[pale,min(1-pale,tan)],mix(head)]
},64,72,9200,(p,n,u)=>{
 let {x,y,z}=p.clone().sub(origin)
 if(z>.11&&((abs(x)-.135)**2/.0064+(y-.043)**2/.0052)<1)return
 if(z>.34)return
 if(z>.224)return [V(x*.27,-.015-rand()*.021,.014),.0035]
 let len=(.58+.42*rand())*lerp(.13,.027,smooth(-.13,.205,z)),c=smooth(.07,-.08,y)*smooth(.12,.21,abs(x))
 let v=V(.74*x+.04,-.6+.6*smooth(.09,.21,y),-.82)
 v.addScaledVector(n,-n.dot(v)+.27).normalize().multiplyScalar(len)
 v.y-=c*.047
 return [v,.0017+rand()*.0045]
})
// A rounded triangular ear shell with a recessed, warm inner pinna.
for(let [i,ear] of ears.entries()){
 let s=i?1:-1
 function earPoint(h,t){
 let width=pow(max(0,1-h),.52)*(.132+.055*sin(PI*h))
 return V(s*(.174+.15*h+width*t),1.29+.357*h-.026*t,.518-.072*h+.045*t*t+.016*t)
 }
 const pts=[],uv=[],tri=[]
 const base=V(s*.174,1.29,.518)
 for(let j=0;j<=24;j++)for(let l=0;l<=18;l++){
 let h=j/24,t=l/9-1
 let p=earPoint(h,t).sub(base);pts.push(p.x,p.y,p.z);uv.push(l/18,h)
 if(j&&l){let b=j*19+l;tri.push(b-20,b-19,b,b-20,b,b-1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals()
 let inner=pink.clone()
 inner.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`diffuseColor.rgb*=.47+.59*smoothstep(-.26,.18,vViewPosition.y);`)
 }
 mesh(g,inner,ear)
 for(let j=0;j<2300;j++){
 let h=rand(),t=2*rand()-1,edge=abs(t)>.67||h>.86,outer=t>.71
 let p=earPoint(h,t),n=V(s*t*.63,.25,edge?.71:-1).normalize()
 if(!edge)p.z-=.009;else p.z+=.009
 let len=(.044+.167*(1-h)*(outer?1:.45))*(.44+rand()*.68)
 ribbon(p,n,V(s*(.013+t*len*.55),outer?-len*.93:.02-len*.49,edge?.019:-len*.46),.002+rand()*.005,[edge?.56:.03,edge?.17:.51],mix(ear))
 }
}
// The articulated limbs are skinned in their straight bind pose.
for(const {side,fore,upper,lower,wrist,paw} of legs){
 const x=side*(fore?.146:.154),z=fore?.33:-.36
 const sizes=fore?[.082,.095,.075,.061,.043,.039,.037,.039,.037]:[.121,.129,.117,.088,.071,.055,.038,.033,.036]
 surface((u,a)=>{
 let depth=u*.827,r=profile(sizes.map(v=>[v]),u)[0],n=V(cos(a),0,sin(a))
 let b=depth<.52?mix(upper,lower,smooth(.282,.452,depth)):depth<.755?mix(lower,wrist,smooth(.61,.752,depth)):mix(wrist,paw,smooth(.768,.824,depth))
 return [V(x+r*n.x,.72-depth,z+r*n.z*(fore?1.05:1.26)),n,[smooth(.11,.39,u),.12*(1-u)],b]
 },28,24,680,(p,n,u)=>{
 if(u>.84)return
 return [V(n.x*.022,-.038-.09*rand(),-.014+n.z*.022-.08*max(0,-n.z)*(1-u)),.002+rand()*.005]
 })
 oval(paw,paint(0xffedce),0,.003,.022,.063,.05,.099)
 for(let j=-1;j<=1;j++){
 oval(paw,paint(0xf6e2c5),j*.039,-.012,.086-.011*abs(j),.028,.036,.049)
 oval(paw,paint(0x584236),j*.039,-.026,.129-.012*abs(j),.009,.012,.014)
 }
}
surface((u,a)=>{
 let q=u*3.51,r=.051-.035*u
 return [V(.15*u*u+r*cos(a),.824+.21*(1-cos(q))+r*sin(a)*sin(q),-.545-.192*sin(q)-r*sin(a)*cos(q)),V(cos(a),sin(a)*sin(q),-sin(a)*cos(q)),[u*.92,.05],mix(plume,tip,smooth(.24,.74,u))]
},32,24,2350,(p,n,u)=>[V( .109*n.x+.107*u,-(.058+u*.36)*(.52+.54*rand()),.046+n.z*.085-.091*rand()+u*.101),.003+rand()*.006])
if(count>capacity||indexCount>indices.length)throw Error('Dog mesh capacity exceeded')
geo.setIndex(new T.BufferAttribute(indices.subarray(0,indexCount),1))
for(let [name,v,k] of [['position',P,3],['normal',N,3],['tint',C,4],['flex',F,1],['skinWeight',W,4]])geo.setAttribute(name,new T.BufferAttribute(v.subarray(0,count*k),k))
geo.setAttribute('skinIndex',new T.BufferAttribute(I.subarray(0,count*4),4))
const skin=new T.SkinnedMesh(geo,fiber);dog.add(skin);skin.bind(rig);skin.frustumCulled=false
// Eyes, wet cornea, limbal ring and catchlights.
export const feet=legs.map(l=>l.paw)
const shine=new T.MeshBasicMaterial({color:0xfff7dd})
for(let s of [-1,1]){
 let eye=new T.Group();head.add(eye);eyes.push(eye)
 eye.position.set(.141*s,.047,.18);eye.rotation.y=.28*s;eye.rotation.z=.09*s
 oval(eye,dark,0,0,.002,.071,.064,.043)
 oval(eye,paint(0x391e13,.22),0,.002,.012,.062,.055,.041)
 oval(eye,paint(0x09070a,.16),0,.008,.025,.051,.049,.033)
 oval(eye,shine,-.019,.031,.053,.008,.008,.003)
 oval(eye,shine,.028,.023,.056,.004,.004,.002)
 oval(eye,paint(0x763e27),0,-.041,.042,.026,.004,.005)
}
oval(head,inside,0,-.104,.244,.092,.022,.097)
oval(jaw,paint(0xe6caab),0,-.043,.137,.089,.033,.1)
oval(jaw,dark,0,-.025,.149,.089,.012,.09)
const tongue=oval(jaw,paint(0xdb7879,.45),0,-.044,.218,.046,.021,.08)
tongue.rotation.x=.44
for(let side of [-1,1]){
 let m=paint(0xffefd7)
 oval(head,m,.053*side,-.068,.3,.068,.052,.059)
 for(let j=0;j<5;j++)oval(head,paint(0x66544a),side*(.064+.018*cos(j*2.4)),-.066+.014*sin(j*2.4),.358,.0027,.0026,.002)
}
const nose=oval(head,black,0,-.044,.372,.068,.047,.041)
const attr=nose.geometry.clone()
for(let i=0;i<attr.attributes.position.count;i++){
 let a=attr.attributes.position
 a.setX(i,a.getX(i)*(.91+.24*a.getY(i)))
}
attr.computeVertexNormals();nose.geometry=attr
for(let s of [-1,1]){
 let hole=oval(head,paint(0x040306),s*.029,-.042,.407,.013,.009,.007)
 hole.rotation.z=s*.48
}
oval(head,dark,0,-.084,.371,.008,.024,.008)
for(let j of [-1,1])for(let i=0;i<4;i++){
 let start=V(.082*j,-.06+i*.008,.308-i*.011)
 let curve=new T.QuadraticBezierCurve3(start,V(.155*j,-.068+i*.013,.346),V((.207+i*.012)*j,-.132+i*.028,.351))
 mesh(new T.TubeGeometry(curve,6,.00085,3,false),paint(0xdac6a0),head)
}
// Fitted leather collar with a brass ring.
const band=mesh(new T.CylinderGeometry(.201,.203,.072,48,1,true),paint(0x18484a),neck,0,.064,.028)
band.rotation.x=.29
const pendant=mesh(new T.TorusGeometry(.046,.009,9,24),paint(0xe6af55,.2),neck,0,-.018,.273)
const targets=legs.map(()=>V())
const smoothPulse=(p,c,w)=>exp(-((p-c)**2)/(w*w))
export function pose(t,state,home,dt){
 let {x,y,vy,slide,inv,boost,step,d}=state
 time.value=t;wind.value=home?0:boost?1.35:.82
 let phase=d/3.58,p=(phase%1),a=TAU*p
 let jump=smooth(0,.29,y),low=slide>0?smooth(0,.14,slide)*smooth(.81,.69,slide):0
 let run=home?0:(1-jump)*(1-low),breathe=sin(3.2*t)
 let landing=clamp(state.land||0,0,.19)/.19,compression=sin(PI*landing)*.119
 let pitch=home?0:clamp(vy*.029,-.27,.26)*jump
 dog.position.y=y;dog.rotation.y=home?-.43+.075*sin(t):PI
 dog.visible=!inv||Math.floor(t*13)%2===0
 pelvis.position.y=.72+(home?.007*breathe:run*(.012-.076*cos(a-.46)))-low*.362-compression
 pelvis.rotation.x=run*.15*sin(a+.37)-pitch
 pelvis.rotation.z=run*.035*sin(a)
 back.rotation.x=run*(-.28*sin(a+.39))+.083*jump
 back.position.z=.33+run*.035*cos(a)
 chest.rotation.x=run*.11*sin(a+.22)-low*.26
 chest.scale.set(1+.016*breathe,1+.019*breathe,1)
 neck.rotation.x=home?-.043+.023*breathe:.32+low*.66+run*.066*cos(a+.45)-pitch*.32
 let glance=sin(t*.72)*.18+.34*smoothPulse(t%10,4.35,.76)-.28*smoothPulse(t%10,7.17,.54)
 head.rotation.set(home?.028+.023*sin(3.2*t):-.208-.29*low+.068*run*sin(a+1.12),home?glance:sin(a)*.021,home?.086*sin(t*.91)+.12*smoothPulse(t%10,4.2,.7):.028*sin(a))
 let pant=.5+.5*sin(t*(home?6.2:10.1))
 jaw.rotation.x=(home?.135:.23)+.114*pant
 tongue.scale.z=(home?.066:.074)+.012*pant
 pendant.rotation.z=.24*sin(t*4.8)
 const blink=1-.974*max(smoothPulse(t%5.8,2.1,.059),smoothPulse(t%5.8,4.93,.071))
 eyes.forEach(e=>e.scale.y=blink)
 ears.forEach((e,i)=>{
 let s=i?1:-1
 e.rotation.x=home?.067*sin(t*3+i)-.19*smoothPulse(t%7,3+i,.12):-.29-.16*run*sin(a-.56)-.19*jump-.062*wind.value
 e.rotation.z=-s*(.074+.08*sin(t*3.3+i)+run*.102*sin(a-.96))
 })
 plume.rotation.z=-.28+.29*sin(t*(home?5.4:7.3))+.11*sin(a)
 plume.rotation.x=run*.19*sin(a-.75)-.27*jump
 tip.rotation.z=.23*sin(t*6.4-.78)
 tip.rotation.x=.16*sin(a-1.6)+.14*sin(t*5)
 // Solve the foot path in body space. During stance the paw moves backwards
 // by the distance run. The two sides touch down at different phases.
 dog.updateMatrix()
 pelvis.updateMatrix();back.updateMatrix();chest.updateMatrix()
 const chestBasis=pelvis.matrix.clone().multiply(back.matrix).multiply(chest.matrix)
 legs.forEach(({side,fore,upper,lower,wrist,paw},i)=>{
 let basis=fore?chestBasis:pelvis.matrix
 let q=(phase+(fore?.53:0)+(side<0?.117:0))%1
 let stance=.211,swing=clamp((q-stance)/(1-stance))
 let reach=q<stance?(stance*.5-q)*3.58:-.378*cos(TAU*.5*swing)-.224*sin(TAU*swing)
 let lift=.327*pow(max(0,sin(PI*swing)),1.28)
 let foot=targets[i].set(upper.position.x,.051+run*lift+jump*(fore?.27:.344), (fore?.33:-.36)+(fore?.044:-.038)+run*reach+jump*(fore?.361:-.366)+low*(fore?.52:-.52))
 if(!home)foot.y+=(1-jump)*(height(d+foot.z)-height(d,true)-foot.z*.44*(height(d+1,true)-height(d-1,true)))
 upper.position.y=0
 let v=foot.clone().applyMatrix4(basis.clone().invert()).sub(upper.position)
 let ankle=fore?-.09+.57*sin(PI*swing)*run+.56*jump:.33-.76*run*sin(PI*swing)-.67*jump
 v.y+=.118*cos(ankle);v.z+=.118*sin(ankle)
 // Let the shoulder blade or hip travel if the reaching foot would lift.
 let reachY=sqrt(max(0,.7029**2-v.z*v.z))
 if(-v.y>reachY){upper.position.y=max(-.09,v.y+reachY);v.y-=upper.position.y}
 let r=clamp(Math.hypot(v.y,v.z),.075,.70299)
 let beta=acos(clamp((r*r-.367**2-.336**2)/(2*.367*.336),-1,1))*(fore?-1:1)
 let alpha=atan2(-v.z,-v.y)-atan2(.336*sin(beta),.367+.336*cos(beta))
 upper.rotation.x=alpha;lower.rotation.x=beta;wrist.rotation.x=ankle-alpha-beta
 paw.rotation.x=-ankle-basisRotation(basis)+run*.64*sin(TAU*swing)*sin(PI*swing)+jump*.49
 })
}
const basisRotation=m=>atan2(m.elements[6],m.elements[5])
