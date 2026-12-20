import * as T from './three.js'
const $=id=>document.getElementById(id),{sin,cos,abs,min,max,floor,hypot,PI}=Math,cl=(x,a,b)=>max(a,min(b,x))
const slotKey=n=>'meat-isles.v1'+(n===1?'':'.'+n),activeKey='meat-isles.active'
let currentSlot=1,slotSnapshot,leaving=false
function read(){try{
 const n=Number(localStorage.getItem(activeKey));if(n===2||n===3)currentSlot=n
 const raw=localStorage.getItem(slotKey(currentSlot)),data=JSON.parse(raw)
 if(raw!==null&&!Array.isArray(data?.p))throw Error()
 slotSnapshot=raw;return data
}catch{}}
let s=read()||{x:-3,z:1,meat:0,p:[],kills:0,mute:false,stock:0}
function save(){
 if(leaving)return false
 try{
  const k=slotKey(currentSlot)
  if(slotSnapshot===undefined||localStorage.getItem(k)!==slotSnapshot)throw Error()
  const raw=JSON.stringify(s);localStorage.setItem(k,raw);slotSnapshot=raw;return true
 }catch{$('zone').textContent='⚠️ 存檔';return false}
}
function showSlots(){
 const menu=$('menu'),box=$('stats')
 menu.style.cssText='width:min(520px,96vw);padding:14px;touch-action:pan-y;overflow:auto'
 box.innerHTML='';box.style.cssText='font-size:clamp(15px,2vw,19px);touch-action:pan-y'
 const warn=()=>alert('無法存檔，請確認瀏覽器空間或其他遊戲分頁。')
 if(!save()){box.textContent='⚠️ 未存檔，請確認空間或其他分頁';return}
 box.textContent='💾 已存檔 · 🏝️ '+(maxI+1)+'　⚔️ '+s.kills+'　🧺 '+s.stock
 for(const n of [1,2,3]){
  const k=slotKey(n),raw=localStorage.getItem(k),mine=n===currentSlot,name=localStorage.getItem(k+'.name')||'冒險 '+n
  const row=document.createElement('div');box.append(row)
  row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;margin-top:12px;align-items:center'
  function btn(text,color,fn){
   const b=document.createElement('button');b.textContent=text;b.style.cssText='min-height:46px;overflow:hidden;text-overflow:ellipsis;padding:8px;background:'+color
   b.onclick=()=>{if(leaving)return;try{fn()}catch{warn()}};row.append(b);return b
  }
  const title=['','🐣','🐮','🐑'][n]+' '+n+' · '+(raw?name:'新遊戲')
  const play=btn((mine?'⭐ ':raw?'▶ ':'＋ ')+title,mine?'#a96613':'#147e76',()=>{
   if(mine)return menu.close()
   if(!save()||localStorage.getItem(k)!==raw)return warn()
   if(raw&&!Array.isArray(JSON.parse(raw)?.p))return warn()
   localStorage.setItem(activeKey,String(n));leaving=true;location.reload()
  });play.style.textAlign='left'
  if(!raw){play.style.gridColumn='1/-1';continue}
  btn('✏️ 改名','#376497',()=>{
   const next=prompt('✏️ 存檔名稱（最多 12 字）',name)?.trim()
   if(next){localStorage.setItem(k+'.name',Array.from(next).slice(0,12).join(''));showSlots()}
  })
  btn('🗑️','#944455',()=>{
   if(!confirm('確定要刪除「'+title+'」的全部進度嗎？刪除後無法復原。'))return
   if(localStorage.getItem(k)!==raw)return warn()
   if(mine){const other=[1,2,3].find(i=>i!==n&&localStorage.getItem(slotKey(i)));localStorage.setItem(activeKey,String(other||n))}
   localStorage.removeItem(k);localStorage.removeItem(k+'.name')
   if(mine){leaving=true;location.reload()}else showSlots()
  }).ariaLabel='刪除 '+title
 }
}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,180),r=new T.WebGLRenderer({antialias:true})
document.body.prepend(r.domElement)
scene.background=new T.Color(0x42c4d8)
scene.add(new T.HemisphereLight(0xfff8eb,0xd0d5ff,1.94))
let sun=new T.DirectionalLight(0xffefd5,2.08);sun.position.set(-6,11,4);scene.add(sun)
let W,H,scale
function resize(){
 W=innerWidth;H=innerHeight;scale=min(H/16,W/19)
 Object.assign(cam,{left:-W/scale/2,right:W/scale/2,top:H/scale/2,bottom:-H/scale/2})
 cam.updateProjectionMatrix();r.setPixelRatio(min(devicePixelRatio,1.6));r.setSize(W,H)
}
onresize=resize;resize()
const cube=new T.BoxGeometry(),ball=new T.DodecahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,8),disk=new T.CylinderGeometry(.5,.5,1,16),ring=new T.TorusGeometry(.5,.024,6,40)
const mat=new T.MeshStandardMaterial({flatShading:true}),temp=new T.Object3D(),color=new T.Color()
let batch
function shape(g,c,x,y,z,w,h=w,d=w,ry=0,rz=0,rx=0){
 let m=batch.get(g)
 if(!m){m=new T.InstancedMesh(g,mat,g===cube?4500:2400);m.count=0;m.frustumCulled=false;scene.add(m);batch.set(g,m)}
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix()
 m.setMatrixAt(m.count,temp.matrix);m.setColorAt(m.count++,color.set(c))
}
function finish(){for(let m of batch.values()){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
const box=(...a)=>shape(cube,...a),orb=(...a)=>shape(ball,...a),cyl=(...a)=>shape(disk,...a),rim=(x,y,z,w,c)=>shape(ring,c,x,y,z,w,w,w,0,0,PI/2)
const brown=0x89452b,wood=0xd98a41,dark=0x30243b,cream=0xffedbb,gold=0xffb51b,red=0xe84034,green=0x157963
let dynamic=new Map(),land=new Map(),seed=9,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const themes=[['🌱',0x95d957,0x248e53,0x56b939],['🍁',0xffc857,0xd83e29,0xff8124],['❄️',0xdffaff,0x31869c,0x8adce0],['🌸',0xc2e97b,0xd65992,0xff9cbb]]
const sites=[[-4,-3,'🏹',8],[0,4,'🧺',16],[5,4,'🛒',24],[4,-4,'⚔️',30],[8,0,'🌉',45]]
let maxI=0,lv,center=-1,t=0
const price=(i,j)=>sites[j][3]+i*3,paid=(i,j)=>s.p[i*5+j]||0,done=(i,j)=>paid(i,j)>=price(i,j)
function progress(){
 maxI=0;while(done(maxI,4))maxI++
 lv=1;for(let i=0;i<=maxI;i++)if(done(i,3))lv++
}
progress()

// Woodworking and cabins
s.logs??=0;s.boards??=0;s.houses??={}
const trees=[],stumps=new Map(),plank=0xffc477
let chopAt=0,buildAt=0,inside=false,nap=false
const inventory=document.createElement('b'),action=document.createElement('button')
document.body.append(inventory,action)
inventory.style.cssText='position:fixed;left:3vw;top:calc(65px + env(safe-area-inset-top));pointer-events:none;font-size:.8em'
action.style.cssText='position:fixed;bottom:8%;left:50%;transform:translateX(-50%);background:#137b66;padding:14px 24px;border:3px solid white;white-space:nowrap'
action.hidden=true
const bench=i=>point(24*i-3.7,3.7),house=i=>point(24*i-6.3,5.9)
function craft(){
 if(!s.logs)return
 s.logs--;s.boards+=2;burst(bench(center),plank,6);beep(680);save()
}
function lumber(i){
 let q=house(i),n=s.houses[i]||0
 if(t>=chopAt){
 let tree=trees.find(o=>o.i===i&&dist(o,s)<2.35&&!stumps.has(o.id))
 if(tree){
 chopAt=t+.43;face=Math.atan2(tree.x-s.x,tree.z-s.z);swing=.24;beep(185,.12,'triangle');burst(tree,wood,4)
 if(++tree.hits>=2){stumps.set(tree.id,t+25);s.logs+=3;burst(tree,green);beep(440);terrain();save()}
 }
 }
 for(let [id,until] of stumps)if(t>=until){stumps.delete(id);terrain()}
 if(n<12&&dist(s,q)<1.65&&s.boards&&t>=buildAt){
 s.boards--;s.houses[i]=++n;buildAt=t+.2;beep(380+n*38);burst(q,n===12?gold:wood,n===12?28:3);save()
 }
}
action.onclick=()=>{
 release();start()
 if(inside){stand();use.hidden=true;inside=false;nap=false;for(let m of land.values())m.visible=true;save();return}
 if(s.houses[center]===12&&dist(s,house(center))<2){inside=true;visitors.length=0;Object.assign(guest,point(0,2));face=0;walk=0;save();return}
 if(dist(s,bench(center))<1.95)craft()
}
const bedButton=document.createElement('button');document.body.append(bedButton);bedButton.hidden=true
bedButton.style.cssText='position:fixed;bottom:8%;left:12%;padding:14px;background:#8056bc'
bedButton.onclick=()=>{stand();nap=!nap;beep(nap?330:660,.5)}
function workshop(i){
 const q=house(i),b=bench(i),n=s.houses[i]||0,{x,z}=q
 inventory.textContent='🪵 '+s.logs+'   🟫 '+s.boards
 const enter=n===12&&dist(s,q)<2,work=dist(s,b)<1.95
 action.hidden=!enter&&!work;action.textContent=enter?'🏡 進屋':s.logs?'🔨 🪵 1 → 🟫 2':'🪓 去砍樹 🌲'
 for(let k of [-1,1])box(brown,b.x+k*.64,.48,b.z,.23,1,.8)
 box(wood,b.x,1,b.z,1.95,.23,1.05);box(plank,b.x,1.2,b.z,1.34,.15,.44,0,.1)
 box(dark,b.x+.41,1.48,b.z,.46,.32,.31);box(brown,b.x+.41,1.33,b.z,.13,.64,.12)
 rim(b.x,.07,b.z,3.4,cream);label(b.x,2,b.z,'🔨 工作檯')
 if(n<12){rim(x,.07,z,3.25,gold);label(x,2,z,'🏠 🟫 '+n+'/12',n/12)}
 for(let k=0;k<min(6,n);k++)box(k%2?wood:plank,x,.11,z-1.2+k*.48,3,.18,.46)
 for(let k=6;k<min(11,n);k++)box(k%2?wood:plank,x,.38+(k-6)*.38,z,2.8,.38,2.34)
 if(n===12){
 box(brown,x,.94,z+1.2,.87,1.6,.13);orb(gold,x+.27,.91,z+1.31,.14)
 for(let k of [-1,1]){box(0x8aebfa,x+k*.9,1.3,z+1.21,.55,.61,.13);box(red,x+k*.82,2.45,z,2.05,.24,3,0,-k*.55)}
 box(brown,x+1,2.75,z-.65,.42,1.45,.5);let level=s.villas[i]||1
 if(level>1){
 for(let k of [-1,1]){
 box(cream,x+k*1.82,1,z,.98,2,2.5);box(0x75d6ff,x+k*1.82,1.14,z+1.28,.69,1,.1)
 shape(cone,level===3?gold:red,x+k*1.82,2.43,z,1.68,1.22,1.68)
 if(level===3)cyl(cream,x+k*1.17,1.33,z+1.55,.22,2.65,.22)
 }
 if(level===3){box(0x254b73,x,2.52,z,3.1,1.45,2.9);box(gold,x,3.33,z,3.42,.22,3.14);for(let k of [-1,0,1])box(0xafffff,x+k*.88,2.57,z+1.49,.55,.84,.12)}
 }
 label(x,3.65,z,['','🏡 家','🏠 ⭐⭐','🏰 ⭐⭐⭐'][level])
 }
 if(!s.logs&&n<12&&!s.boards){let o=trees.filter(o=>o.i===i&&!stumps.has(o.id)).sort((a,b)=>dist(a,s)-dist(b,s))[0];if(o)label(o.x,1.6,o.z,'🪓 🪵')}
 for(let k=0;k<min(5,s.logs);k++)box(wood,s.x+.6,.7+k*.23,s.z+.21,.8,.2,.22)
}
s.villas??={}
const guest={x:0,z:3},tier=()=>s.villas[center]||1
const expand=document.createElement('button')
document.body.append(expand);expand.hidden=true
expand.style.cssText='position:fixed;top:calc(68px + env(safe-area-inset-top));right:3%;background:#96501d;border:3px solid #ffda61;padding:10px 16px'
let shine=0,musicAt=0
expand.onclick=()=>{
 if(!inside||nap||tier()>=3)return
 let cost=tier()*12
 if(s.boards<cost){beep(200);return}
 s.boards-=cost;s.villas[center]=tier()+1;shine=t+2;save()
 ;[440,554,659,880].forEach((f,k)=>setTimeout(()=>beep(f,.4),120*k))
}

const use=document.createElement('button')
document.body.append(use);use.hidden=true
use.style.cssText='position:fixed;right:4%;bottom:8%;padding:14px;background:#1961a9;border:3px solid white'
const visitors=[]
let seated=false,channel=0,bubbles=false,lamp=0,tune=0
const pool=(x,z)=>tier()===3&&abs(x-11)<2.22&&abs(z-3)<1.98
function clearFloor(a,b,animal=false){
 const l=tier()
 return !(abs(a+4)<1.86&&abs(b+1.9)<2.55||abs(a-4)<1.8&&abs(b+3)<1.05||l>=2&&(abs(a+8)<1.55&&abs(b)<3||abs(a-8)<1.75&&abs(b+3)<1.7||abs(a+4.5)<1&&abs(b-4.6)<.85)||l===3&&(abs(a+12)<1.45&&abs(b+4)<1.6||abs(a-5)<1.1&&abs(b-4.8)<1||animal&&abs(a-11)<2.75&&abs(b-3)<2.55))
}
function nearby(){
 if(seated)return '🚶 起來'
 let l=tier(),{x,z}=guest
 if(l>=2&&abs(x+8)<2.85&&abs(z)<3.25)return '🛋️ 坐下'
 if(l>=2&&dist(guest,point(-4.5,4.6))<2.6)return '📺 換台'
 if(l===3&&dist(guest,point(5,4.8))<2.6)return bubbles?'🫧 關閉':'🫧 泡泡'
 if(l>=2&&dist(guest,point(8,-3))<3.25)return '🎹 彈琴'
 if(dist(guest,point(4,-3))<2.85)return '💡 換色'
 return ''
}
function stand(){if(seated){seated=false;Object.assign(guest,point(-6.18,0))}}
use.onclick=()=>{
 let what=nearby();release();beep(540)
 if(seated){stand();return}
 if(what.startsWith('🛋')){seated=true;Object.assign(guest,point(-7.84,0));face=PI/2;walk=0}
 if(what.startsWith('📺'))channel=(channel+1)%4
 if(what.startsWith('🫧'))bubbles=!bubbles
 if(what.startsWith('💡'))lamp=(lamp+1)%4
 if(what.startsWith('🎹')){beep([523,587,659,698,784,880,988,1046][tune++%8],.6,'triangle');musicAt=t+.48}
}
function roam(dt){
 const l=tier(),w=5.8+(l-1)*4,d=4.1+(l-1)*1.6
 for(let k=0;k<min(maxI,6);k++){
 let p=visitors[k]??={x:-3+k*1.2,z:1.6+k%2,turn:0}
 if(t>=p.turn){p.turn=t+.7+Math.random()*3;p.dir=Math.random()*PI*2;p.speed=Math.random()<.2?0:1.2+Math.random()*1.2}
 let x=p.x+dt*sin(p.dir)*p.speed,z=p.z+dt*cos(p.dir)*p.speed
 if(abs(x)>w||abs(z)>d||!clearFloor(x,z,true)||visitors.some(q=>q!==p&&hypot(x-q.x,z-q.z)<.94)){p.dir+=2.45;p.turn=t+.65}
 else{p.x=x;p.z=z}
 }
}
function companion(p,n){
 const {x,z}=p,y=.75+.17*sin(t*5+n),kind=n%6
 const c=[gold,cream,0xfff8ed,0xffdacb,0xff929a,0xef8b38][kind]
 shadow(x,z,.72)
 orb(c,x,y,z,.88,.83,.88)
 for(let k of [-1,1]){
 const u=x+k*.34
 orb(dark,x+k*.155,y+.095,z+.365,.105)
 if(!kind)orb(cream,u+k*.1,y+.14*sin(t*19+n),z,.36,.24,.52)
 else if(kind===3)orb(c,x+k*.18,y+.53,z,.2,.64,.22,0,-k*.18)
 else if(kind>=4)shape(cone,c,u,y+.36,z,.28,.4,.29)
 else{
 orb(kind===1?dark:brown,u,y+.18,z,.36,.19,.21)
 if(kind===1)shape(cone,gold,x+k*.23,y+.41,z,.16,.29,.16)
 else orb(c,x+k*.14,y+.32,z+.14,.42)
 }
 }
 if(!kind)shape(cone,0xff7326,x,y-.02,z+.46,.26,.29,.26,0,0,PI/2)
 else{
 orb(kind===2?brown:0xff8788,x,y-.07,z+.4,kind===1||kind===4?.42:.18,.2,.15)
 if(kind===1)orb(dark,x-.22,y+.23,z+.18,.31)
 }
}
function playroom(l){
 const what=nearby();use.hidden=nap||!what;use.textContent=what
 if(l>=2){
 box(brown,-4.5,.48,4.6,1.7,.86,.66);box(dark,-4.5,1.55,4.6,2.25,1.56,.32)
 box([0x32668d,0x358548,0x924bbb,0xdb6739][channel],-4.5,1.55,4.79,2,.13+1,.08)
 label(-4.5+.24*sin(t*2),1.27,4.98,['🐳','🦖','🦄','🚀'][channel])
 }
 if(l===3){
 cyl(0x41cdca,5,.61,4.8,1.3,1.2,1.3);rim(5,1.25,4.8,1,gold);label(5,1.95,4.8,'🫧')
 if(bubbles)for(let k=0;k<24;k++){let a=(t*.31+k*.137)%1;orb([0x9ceeff,0xffb2dc,0xd2adff][k%3],5+sin(k*4+t)*a*5,1.2+a*4,4.8+cos(k+t)*a*3,.2+.32*a)}
 }
 for(let k=0;k<min(maxI,6);k++)if(visitors[k])companion(visitors[k],k)
}
function indoors(dt){
 roam(dt)
 if(nap){walk=0;return}
 let x=dx+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=dz+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),v=hypot(x,z)
 walk=v>.08?sin(t*15):0
 if(v<=.08)return
 stand()
 face=Math.atan2(x,z)
 let l=tier(),w=6+(l-1)*4,d=4.4+(l-1)*1.6,speed=dt*(pool(guest.x,guest.z)?3.35:5.9)/max(1,v)
 const free=clearFloor
 let a=cl(guest.x+x*speed,-w,w),b=cl(guest.z+z*speed,-d,d)
 if(free(a,guest.z))guest.x=a
 if(free(guest.x,b))guest.z=b
 if(l>=2&&dist(guest,point(8,-3))<3.15&&t>musicAt){musicAt=t+.32;beep([523,659,784,1046][floor(t*3)%4],.5)}
}
function room(){
 for(let m of land.values())m.visible=false
 let l=tier(),w=6.5+(l-1)*4,d=5+(l-1)*1.6,X=nap?-4:guest.x*.76,Z=nap?-2:guest.z*.68
 cam.position.set(X,42,32+Z);cam.lookAt(X,0,Z);cam.updateMatrixWorld()
 inventory.textContent='🪵 '+s.logs+'   🟫 '+s.boards
 expand.hidden=nap||l===3;expand.textContent='🏡 ⬆️ 🟫 '+min(s.boards,l*12)+'/'+l*12
 expand.style.background=s.boards>=l*12?'#138e64':'#96501d'
 action.hidden=false;action.textContent='🚪 出門';bedButton.hidden=false;bedButton.textContent=nap?'☀️ 起床':'🛏️ 睡覺'
 box(0x28203e,0,-.4,0,100,.2,100)
 for(let k=0;k<24;k++)box(l===3?(k%2?0xfff4db:0xffebcf):(k%2?wood:plank),0,-.1,-d+(k+.5)*d/12,2*w,.2,d/12-.014)
 for(let k=0;k<8;k++){
 let wall=l===3?0x1f5271:k%2?brown:wood
 box(wall,0,.2+k*.45,-d,w*2,.44,.35)
 for(let a of [-1,1])box(wall,a*w,.2+k*.33,0,.3,.32,d*2)
 }
 for(let j=1-l;j<l;j++){
 let x=j*5.6
 box(nap?0x334286:0x88dfff,x,2,.22-d,3.4,2,.14);box(cream,x,2,.32-d,.14,2,.14);box(cream,x,2,.34-d,3.4,.13,.14)
 for(let a of [-1,1])box(l===3?gold:red,x+a*1.86,1.9,.4-d,.44,3,.36)
 }
 if(l>=2){
 box(0x7837a8,-8,.62,0,2,1.1,5);box(0x542584,-8.85,1.34,0,.42,1.65,5)
 for(let k of [-1,0,1])box(k?0xd479ca:gold,-7.95,1.34,k*1.59,1.6,.52,1.46)
 box(dark,8,.88,-3,2.86,1.72,2.2);box(gold,8,1.7,-3,2.92,.12,2.26)
 for(let k=0;k<12;k++){box(0xffffff,6.68+k*.24,1.36,-1.87,.21,.12,.65);if(k%3)box(dark,6.56+k*.24,1.45,-2,.08,.1,.36)}
 label(8,2.4,-3,'🎵');label(-8,2.2,0,'🛋️')
 }
 if(l===3){
 box(gold,11,.23,3,5,.48,4.5);box(0x40daff,11,.5,3,4.5,.12,4)
 for(let k=0;k<16;k++)orb(0xd8ffff,11+sin(k*3)*1.86,.61+.09*sin(k+t*4),3+cos(k*7)*1.65,.18)
 if(pool(guest.x,guest.z)){
 let {x,z}=guest;rim(x,.66,z,1.53,0xff6949);rim(x,.63,z,1.8+t%1,0xffffff)
 for(let k of [-1,1])orb(0xffbe83,x+k*.79,.74+.13*sin(t*10+k),z+k*.32*cos(t*10),.35)
 }else{rim(11,.7,3,1.5,red);label(11,1.4,3,'🛟')}
 cyl(gold,-12,.55,-4,1.4,1.1,1.4);orb(0x48a56f,-12,2.15,-4,2.1,2.6,2.1)
 for(let x of [-5,0,5]){
 rim(x,3.5,-4,2,gold)
 for(let k=0;k<8;k++){let a=k*PI/4;orb(k%2?cream:gold,x+sin(a),3.44+.08*sin(t+k),-4+cos(a),.34,.73,.34)}
 }
 }
 cyl(0xd34457,0,.05,.6,5,.1,4);rim(0,.13,.6,3.6,cream)
 box(brown,-4,.36,-1.9,3,.72,4.5);box(cream,-4,.83,-1.9,2.9,.34,4.4);box(0xffffff,-4,1.1,-3.32,2.35,.26,.91);box(0x2795aa,-4,1.11,-1.25,2.96,.31,3.1)
 box(brown,4,1,-3,2.8,2,1.2);let tint=[cream,0xff6ac8,0x57dfff,0x91ee65][lamp];orb(tint,4,2.58,-3,1);shape(cone,tint,4,3.05,-3,1.54,1.12,1.54);label(4,3.8,-3,"💡")
 if(nap){box(0xffbe83,-4,1.52,-3.18,1,.65,.95);box(red,-4,1.57,-3.67,1.1,.65,.35);for(let k of [-1,1])box(dark,-4+k*.2,1.86,-3.17,.18,.04,.06);label(-4,2.6,-3,'💤')}
 else human(guest,face,true)
 if(t<shine)label(guest.x,3,guest.z,'✨ 🏡 '+l+' ⭐')
 playroom(l)
 for(let k=num;k<labels.length;k++)labels[k].hidden=true
 finish();r.render(scene,cam)
}
function terrain(){
 trees.length=0
 for(let m of land.values()){scene.remove(m);m.dispose()}land.clear();batch=land
 for(let i=max(0,center-1);i<=min(maxI+1,center+1);i++){
 seed=54+i*31
 let X=i*24,[,grass,leaf,tip]=themes[i%4]
 box(0x99f6ed,X,-1.03,0,19.9,.26,19.9)
 box(0xffd58b,X,-.68,0,19.45,.72,19.45)
 box(grass,X,-.22,0,18.8,.44,18.8)
 for(let k=0;k<145;k++){
 let x=X+rand()*18-9,z=rand()*18-9
 if(abs(z)<1.35){cyl(0xefd18b,x,.009,z,.5+rand(),.02,.49);continue}
 if(abs(z)>8||abs(x-X)>8.3&&abs(z)>2){
 let h=1.4+rand()*2.4,id=i+':'+k
 trees.push({x,z,i,id,hits:0})
 if(stumps.has(id)){cyl(wood,x,.16,z,.55,.33,.55);continue}
 cyl(brown,x,h*.24,z,.33,h*.48,.33)
 for(let a=0;a<3;a++)shape(cone,a===0?leaf:tip,x,h*(.51+.22*a),z,h*(.65-.13*a),h*.56,h*(.65-.13*a))
 cyl(leaf,x,.017,z,1.35,.03,1)
 }else{
 orb(k%3?tip:leaf,x,.06,z,.23,.36,.23)
 if(k%4===0)orb(k%8?0xff7595:0xffffff,x,.26,z,.22)
 }
 }
 if(done(i,4))for(let a=0;a<12;a++){
 let x=X+9.2+a*.51;box(a%2?wood:0xf0ac56,x,-.09,0,.48,.19,3)
 for(let z of [-1.42,1.42]){if(a%3===0)cyl(brown,x,.26,z,.19,1,.19);box(brown,x,.61,z,.54,.11,.11)}
 }
 }
 finish()
}
let ac,keys={},finger,dx=0,dz=0,started=false,face=0,swing=0
function beep(n,len=.11,type='sine'){
 if(!ac||s.mute)return
 let o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.value=n;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.067,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+len);o.start();o.stop(ac.currentTime+len)
}
function start(){ac??=new AudioContext();ac.resume();started=true}
function release(){finger=null;dx=dz=0;$('stick').hidden=true;keys={}}
onkeydown=e=>{if(!e.repeat&&!$('menu').open&&!panel.open){start();keys[e.key.toLowerCase()]=1}}
onkeyup=e=>delete keys[e.key.toLowerCase()]
r.domElement.onpointerdown=e=>{
 if(finger)return
 start();finger=e.target.setPointerCapture(e.pointerId)||e
 Object.assign($('stick').style,{left:e.clientX-53+'px',top:e.clientY-53+'px'})
 $('stick').hidden=false;onpointermove(e)
}
onpointermove=e=>{
 if(e.pointerId!==finger?.pointerId)return
 let x=e.clientX-finger.clientX,z=e.clientY-finger.clientY,d=max(43,hypot(x,z))
 dx=x/d;dz=z/d;$('nub').style.transform='translate('+dx*43+'px,'+dz*43+'px)'
}
onpointercancel=onpointerup=e=>{if(e.pointerId===finger?.pointerId)release()}
onblur=onpagehide=()=>{release();save()}
document.onvisibilitychange=()=>{release();save()}
$('sound').onclick=()=>{s.mute=!s.mute;$('sound').textContent=s.mute?'🔇':'🔊';save()}
if(s.mute)$('sound').textContent='🔇'
$('pause').onclick=()=>{release();showSlots();$('menu').showModal()}
$('resume').onclick=()=>$('menu').close()
let enemies=[],drops=[],fx=[],staff=[],cool=0,pay=0,auto=0,lastSave=0,project=new T.Vector3(),labels=[]
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),point=(x,z)=>({x,z}),site=(i,j)=>point(24*i+sites[j][0],sites[j][1])
function spawn(i,k){
 let boss=k===5,hp=(i+1)*(boss?6:2)
 enemies.push({i,k,hp,total:hp,boss,x:i*24+[-6,1,6,-4,2,-1][k],z:[2,1,-2,5,-6,-5][k],a:k*.3-.8,hit:0})
}
function burst(p,c,n=10){
 for(let k=0;k<n;k++)fx.push({...point(p.x,p.z),c,a:k*2.4,life:.63})
}
function hit(e,p,d){
 if(e.hit>0)return
 e.hp-=d;e.hit=.17
 fx.push({x:p.x,z:p.z,to:e,life:.13})
 if(dist(e,s)<10)beep(147,.13,'triangle')
 if(e.hp<=0){
 s.kills++;e.sleep=5+e.k;burst(e,gold)
 for(let k=0;k<(e.boss?12:5);k++){
 let a=k*2.4
 drops.push({x:e.x,z:e.z,X:cl(e.x+cos(a)*(1+k*.06),24*e.i-8,24*e.i+8),Z:cl(e.z+sin(a)*(1+k*.06),-7,7),i:e.i,f:0})
 }
 }
}
function move(p,q,v){
 let d=dist(p,q)||1;p.a=Math.atan2(q.x-p.x,q.z-p.z)
 p.x+=(q.x-p.x)*min(1,v/d);p.z+=(q.z-p.z)*min(1,v/d)
}
function target(i){
 for(let j=0;j<5;j++)if(!done(i,j))return j
 return 4
}
function label(x,y,z,txt,f=0){
 project.set(x,y,z).project(cam)
 let el=labels[num]
 if(!el){el=document.createElement('div');el.className='label';$('labels').append(el);labels.push(el)}
 num++;el.hidden=false
 if(el.textContent!==txt)el.textContent=txt
 el.style.left=(project.x+1)*W/2+'px';el.style.top=(1-project.y)*H/2+'px';el.style.setProperty('--p',100*f+'%')
}
let num=0,walk=0,pet=point(s.x-1,s.z+1)
function update(dt){
 let x=dx+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=dz+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),v=hypot(x,z)
 walk=v>.08?sin(t*15):0
 if(v>.08){
 face=Math.atan2(x,z)
 let speed=dt*6.3/max(v,1),X=cl(s.x+x*speed,-8.6,24*maxI+8.6),Z=cl(s.z+z*speed,-7.6,7.6)
 if(abs(X-24*Math.round(X/24))<=8.8||abs(Z)<1.24)s.x=X
 s.z=abs(s.x-24*Math.round(s.x/24))>8.8?cl(Z,-1.2,1.2):Z
 }
 if(maxI&&dist(pet,s)>1.55)move(pet,s,dt*7.3)
 let i=cl(Math.round(s.x/24),0,maxI)
 if(i!==center){
 center=i;terrain()
 enemies=enemies.filter(e=>abs(e.i-i)<=1);drops=drops.filter(e=>abs(e.i-i)<=1)
 for(let a=max(0,i-1);a<=min(i+1,maxI);a++)if(!enemies.some(e=>e.i===a))for(let k=0;k<6;k++)spawn(a,k)
 }
 if(started)lumber(i)
 cool-=dt;swing-=dt;pay-=dt;auto-=dt
 let near=null
 for(let e of enemies){
 e.hit-=dt
 if(e.hp<=0){e.sleep-=dt;if(e.sleep<=0){e.hp=e.total;e.x=24*e.i+cos(t+e.k)*6;e.z=sin(t+e.k)*6};continue}
 let d=dist(s,e)
 if(d<5&&d>1.15&&dt>0)move(e,s,dt*1.35)
 else if(d>=5){e.a+=dt*.8;e.x+=sin(e.a)*dt;e.z+=cos(e.a)*dt}
 e.x=cl(e.x,24*e.i-7.9,24*e.i+7.9);e.z=cl(e.z,-7,7)
 if(d<3.45&&(!near||dist(near,s)>d))near=e
 }
 if(started&&near&&cool<=0){
 face=Math.atan2(near.x-s.x,near.z-s.z);swing=.24;cool=.41
 for(let e of enemies)if(e.hp>0&&dist(s,e)<3.45)hit(e,s,lv)
 }
 let j=target(i),q=site(i,j),cost=price(i,j)
 if(started&&!done(i,j)&&dist(q,s)<1.85&&s.meat&&pay<=0){
 s.meat--;s.p[i*5+j]=paid(i,j)+1;pay=.085
 fx.push({x:s.x,z:s.z,to:q,life:.22,food:true})
 beep(340+430*paid(i,j)/cost)
 if(done(i,j)){
 burst(q, gold,36);[523,659,784,1046].forEach((n,k)=>setTimeout(()=>beep(n,.35),k*90))
 progress();center=-1;save()
 }
 }
 for(let a=max(0,i-1);a<=min(maxI,i+1);a++){
 let tower=site(a,0),home=site(a,1),u=staff[a]??={...home,n:0,cart:site(a,2),load:0}
 if(started&&auto<=0&&done(a,0)){
 let e=enemies.find(e=>e.hp>0&&e.i===a&&dist(e,tower)<10)
 if(e)hit(e,tower,a+1)
 }
 if(done(a,1)){
 let pick=drops.find(o=>o.i===a&&!o.to&&o.f>=1)
 move(u,u.n>=5||!pick?home:pick,dt*4)
 if(dist(u,home)<.6&&u.n){s.stock+=u.n;u.n=0}
 if(done(a,2)){
 let dest=u.load?s:home;if(abs(u.cart.x-24*a)>8||abs(dest.x-24*a)>9){if(abs(u.cart.z)>1&&abs(u.cart.x-24*a)<9)dest=point(24*a,0);else if(abs(dest.x-u.cart.x)>8)dest=point(dest.x,0)};move(u.cart,dest,dt*6.8)
 if(dist(u.cart,u.load?s:home)<.7){
 if(u.load){s.meat+=u.load;u.load=0;beep(980)}
 else{u.load=min(8,s.stock);s.stock-=u.load}
 }
 }else if(dist(s,home)<1.7&&s.stock){s.meat+=s.stock;s.stock=0;beep(850)}
 }
 }
 if(started&&auto<=0){auto=.92;s.meat+=min(3,max(0,maxI-1))}
 drops=drops.filter(o=>{
 o.age=(o.age||0)+dt;if(o.age>60&&!o.to){if(done(o.i,1))s.stock++;return false}o.f=min(1,o.f+dt*3)
 if(!o.to&&o.f===1){
 let u=staff[o.i]
 if(hypot(o.X-s.x,o.Z-s.z)<(maxI?4.1:3.1))o.to=s
 else if(u&&done(o.i,1)&&hypot(o.X-u.x,o.Z-u.z)<1)o.to=u
 }
 if(o.to){
 o.fly=(o.fly||0)+dt*4
 if(o.fly>=1){
 if(o.to===s){s.meat++;beep(575+s.meat%8*51)}else o.to.n++
 return false
 }
 }
 return true
 })
 fx=fx.filter(o=>(o.life-=dt)>0)
 if(t-lastSave>2){save();lastSave=t}
}
function shadow(x,z,w=1){cyl(0x699641,x,.038,z,w,.035,w*.65)}
function meat(x,y,z,w=1){
 box(cream,x,y,z,w*.97,w*.105,w*.11)
 for(let k of [-1,1])orb(cream,x+k*.49*w,y,z,w*.18,w*.23,w*.18)
 orb(0xad3226,x,y,z,w*.75,w*.44,w*.54)
 orb(0xff7640,x,y+.058*w,z+.04*w,w*.68,w*.36,w*.54)
 box(cream,x-.12*w,y+.2*w,z,w*.085,w*.05,w*.24)
}
function human(p,a,hero){
 let {x,z}=p,c=hero?0x167dc3:green,b=hero?abs(walk)*.13:abs(sin(t*10))*.07
 const swim=inside&&pool(x,z)
 if(swim)b=-.38+.085*sin(t*5)
 else if(seated)b=1.08
 else shadow(x,z,1.28)
 function part(col,u,y,v,w,h,d){box(col,x+cos(a)*u+sin(a)*v,y+b,z+cos(a)*v-sin(a)*u,w,h,d,a)}
 part(c,0,.79,0,.75,.77,.56);part(brown,0,.59,0,.8,.14,.61)
 part(0xffbe83,0,1.45,0,.92,.77,.81);part(brown,0,1.55,-.28,1,.78,.42)
 part(hero?red:gold,0,1.88,0,1.13,.26,1);part(hero?red:gold,0,2.08,-.05,.78,.22,.8)
 part(gold,0,1.92,.52,.24,.24,.1);part(gold,0,1.1,0,.9,.18,.72)
 for(let k of [-1,1]){
 part(dark,k*.2,1.46,.416,.093,.155,.049)
 if(seated)part(brown,k*.23,.48,.48,.33,.36,.97);else part(brown,k*.23,.24,k*(hero?walk:sin(t*10))*.21,.32,.42,.44)
 part(0xffbe83,k*.48,.85,.12,.24,.41,.36)
 }
 if(hero&&!inside&&!farmingNow){
 let v=swing>0?1.2:.48
 part(brown,.65,.87,v,.13,1.48,.15);part(lv>1?gold:0xbbeafa,.75,1.45,v,.72,.55,.21)
 rim(x,.068,z,2.05,0xffffff)
 }
 let n=inside||farmingNow?0:hero?s.meat:p.n
 for(let k=0;k<min(n,50);k++)meat(x-sin(a)*.62+sin(t*4-k*.18)*k*.013,1.22+k*min(.37,5/max(n,1))+b,z-cos(a)*.62,1.1)
}
function beast(e){
 let {x,z,a,boss}=e,w=boss?1.32:.93,c=e.hit>0?0xff9370:boss?0x995135:[0x657491,0x995232,0x92b4cf,0x865ea6][e.i%4]
 shadow(x,z,1.6*w)
 function part(col,u,y,v,l,h,d){box(col,x+(cos(a)*u+sin(a)*v)*w,(y+.04*sin(t*8+e.k))*w,z+(cos(a)*v-sin(a)*u)*w,l*w,h*w,d*w,a)}
 part(c,0,.66,0,.94,.79,1.38);part(c,0,1,.55,1.14,1,.97)
 part(cream,0,.84,1.08,.64,.44,.35);part(dark,0,.99,1.29,.3,.2,.13)
 part(c,0,.92,-.79,.32,.39,.54)
 for(let k of [-1,1]){
 part(c,k*.41,1.59,.5,.29,.36,.34);part(0xffa590,k*.41,1.6,.68,.17,.19,.05)
 part(dark,k*.29,1.17,1.05,.12,.15,.08)
 for(let m of [-1,1])part(dark,k*.31,.25,m*.43,.29,.44,.31)
 }
 if(boss){part(gold,0,1.61,.56,.56,.23,.57);for(let k of [-1,0,1])part(gold,.22*k,1.78,.8,.1,.23,.1)}
 if(e.hp<e.total){box(dark,x,2.23*w,z,1.3,.14,.1);box(red,x,2.24*w,z+.06,1.25*e.hp/e.total,.12,.09)}
}

// One shared homestead across islands. Crop dates survive closing the game.
const farm=s.farm??={wheat:3,flour:0,bread:0,eggs:0,plots:[0,1,0,0,0,0],fed:[0,0,0],oven:0,stars:0}
const pump={x:.15,z:-2.4},pumpCost=12
farm.coins??=farm.stars||0
function sprinkler(now,X){
 const {x,z}=pump
 if(!farm.pump){
 cyl(0x4685b0,x,.09,z,1.75,.15,1.75);rim(x,.2,z,1.65,farm.coins>=pumpCost?gold:cream)
 label(x,1.55,z,'💦 🪙 '+min(farm.coins,pumpCost)+'/'+pumpCost,min(1,farm.coins/pumpCost));return
 }
 cyl(0x1262ad,x,.31,z,1.3,.58,1.3);cyl(cream,x,.91,z,.36,1.25,.36)
 box(0x27bbfc,x,1.55,z,1.46,.32,.42,farm.pumpOff?0:t*3);orb(farm.pumpOff?red:gold,x,1.83,z,.41)
 label(x,2.34,z,farm.pumpOff?'💦 ⏸️':'💦 🟢')
 if(farm.pumpOff)return
 for(let bed of beds){
 if(abs(bed.x-X)>W/scale/2+2)continue
 let end=farm.plots[bed.k];if(end<=now)continue
 for(let j=0;j<8;j++){
 let u=(now/840+j/8+bed.k*.12)%1
 orb(j%2?0x2bbaff:0xcfffff,x+(bed.x-x)*u,1.55-u+1.9*sin(u*PI),z+(bed.z-z)*u+.31*sin(t*6+j)*u,.14,.21,.14)
 }
 }
}
const farmer={x:0,z:1},beds=Array.from({length:6},(_,k)=>({x:-7+2.55*(k%3),z:-3.7+2.6*floor(k/3),k}))

const garage={x:3,z:-.15},rig={x:3,z:-.15,a:0},rigPrice=18
let route=[],stopIndex=0,landSign,extra=0,rigFlash=0,rigText='',rigWait=0
const irrigating=()=>farm.pump&&!farm.pumpOff
const landPrice=()=>6+2*(beds.length-6)
function layoutFields(){
 beds.length=6
 for(let k=6;k<farm.plots.length;k++)beds.push({x:-7-2.55*(1+floor((k-6)/2)),z:k%2?-1.1:-3.7,k})
 extra=2.55*(beds.length-6)/2
 landSign={x:-9.55-extra,z:-2.4}
 route=[...beds.filter(b=>b.z<-2).sort((a,b)=>b.x-a.x),...beds.filter(b=>b.z>=-2).sort((a,b)=>a.x-b.x)]
 stopIndex=0
}
layoutFields()
function drive(dt){
 if(!farm.tractor)return
 if(farm.parked){
 if(dist(rig,garage)>.01){
 let goal=rig.x<-.2&&rig.z<-.17?point(rig.x,garage.z):garage
 move(rig,goal,dt*max(6,dist(rig,garage)*.75))
 }
 if(dist(rig,garage)<=.01){Object.assign(rig,garage);rig.a=0}
 return
 }
 if(t<rigWait)return
 let b=route[stopIndex],now=Date.now()
 move(rig,b,dt*min(15,5.5+extra*.45))
 if(dist(rig,b)>.04)return
 let end=farm.plots[b.k]
 if(!end||end<=now){
 const crop=end?reap(b.k):''
 plant(b.k,now)
 rigFlash=t+.52;rigText=crop+' 🌱'+seeds[farm.seed];rigWait=t+.16
 if(t-lastSave>1.5){save();lastSave=t}
 }
 stopIndex=(stopIndex+1)%route.length
}
function machines(){
 const price=landPrice(),{x,z}=landSign
 box(wood,x,.45,z,.17,.88,.16);box(plank,x,1,z,1.74,.76,.22)
 rim(x,.08,z,2.25,farm.coins>=price?gold:cream)
 label(x,1.82,z,'🌱 +2 🪙 '+price,min(1,farm.coins/price))
 box(0x9f8869,3,.07,-.15,2.26,.12,1.92);rim(3,.16,-.15,1.84,cream)
 label(3,1.95,-.15,farm.tractor?(farm.parked?(dist(rig,garage)>.01?'🚜 ↩️':'🚜 ⏸️'):'🚜 🟢'):'🚜 🪙 '+rigPrice,min(1,farm.coins/rigPrice))
 const a=rig.a,c=cos(a),d=sin(a),redPaint=farm.tractor?0xe83827:0x89959c
 function part(col,u,y,v,w,h,l){box(col,rig.x+c*u+d*v,y,rig.z+c*v-d*u,w,h,l,a)}
 part(redPaint,0,.81,.12,1,.56,1.52);part(0x64cce7,0,1.3,-.31,.87,.72,.83);part(redPaint,0,1.72,-.31,1.12,.17,1.05)
 part(dark,.31,1.36,.55,.13,.72,.13);part(gold,0,.48,1.02,1.98,.17,.29)
 for(let m=-3;m<=3;m++)part(cream,m*.29,.4,1.19,.09,.18,.42)
 for(let k of [-1,1]){
 part(cream,k*.32,.94,.9,.18,.18,.08)
 for(let v of [-.53,.54]){
 let w=v<0?.83:.59
 orb(dark,rig.x+c*k*.59+d*v,.24+w/2,rig.z+c*v-d*k*.59,w)
 orb(gold,rig.x+c*k*(.59+w*.4)+d*v,.24+w/2,rig.z+c*v-d*k*(.59+w*.4),w*.43)
 }
 }
 if(t<rigFlash)label(rig.x,2.12,rig.z,rigText)
}
const flocks=['🐔','🦆','🪿'],pens=flocks.map((icon,k)=>({x:-7+k*3.7,z:4.45,icon,k}))
const troughs=farm.troughs??=pens.map(()=>({feed:0,ready:0,next:0}))
function troughAt(i,now=Date.now()){
 const a=troughs[i]
 if(a.feed&&now>=a.next){
  const count=min(a.feed,1+floor((now-a.next)/5000))
  a.feed-=count;a.ready+=count;farm.fed[i]+=count
  a.next=a.feed?a.next+5000*count:0
 }
 return a
}
function feedPen(i,n){
 const a=troughAt(i)
 if(![1,5,10].includes(n)||farm.wheat<n||a.feed+n>20)return false
 if(!a.feed)a.next=Date.now()+5000
 farm.wheat-=n;a.feed+=n;save();return true
}
function gatherEggs(i){
 const a=troughAt(i),count=a.ready
 if(!count)return 0
 farm.eggs+=count;a.ready=0;notice('🥚 +'+count);return count
}
let updateTrough=null
const mill={x:3,z:-3.9},stove={x:7.3,z:-3.9},stall={x:6,z:3.75}
let farmingNow=false,popUntil=0,popText=''
function farmButton(side){
 const b=document.createElement('button');document.body.append(b)
 b.style.cssText='position:fixed;bottom:5%;'+side+';padding:13px 17px;background:#246e51;border:3px solid #fff4c2;box-shadow:0 5px #16482f'
 b.hidden=true;return b
}
const gate=farmButton('right:3%'),job=farmButton('left:50%;transform:translateX(-50%)')
gate.textContent='🌾 農場'

const cafeDoor={x:8.8,z:1},chef={x:0,z:0},grill={x:0,z:-3.8}
const cafe=farm.cafe??={served:0,tray:null,orders:[0,1,2]}
const tables=[-5,0,5].map((x,k)=>({x,z:2.5,k}))
const dishes=[['🍞','🍞',1,0,0,2],['🍳','🥚',0,1,0,2],['🥪','🍞 🥚',1,1,0,5],['🍔','🍞 🍖',1,0,1,5],['🍕','🍞 🍅',1,0,0,8,1,0],['🍰','🍞 🥚 🍓',1,1,0,11,0,1],['🥗','🍅 🍓',0,0,0,9,1,1]]
let dining=false,thanks=[0,0,0],servedFood=[]
// Stock stays separate from the player's bag, including manual cooking.
const cold=cafe.fridge??=[0,0,0],foods=['🍞','🥚','🍖','🍅','🍓'],fields=['bread','eggs','meat',6,7]
while(cold.length<5)cold.push(0)
const maid={x:-1,z:-1.55},pass={x:-1,z:-1.55},prices={maid:12,cook:18}
let waitCook=0,nextTable=0,picked=false,crewDelay=0
const owner=i=>i>=3?farm.flowers:i===2?s:farm
function stock(i,n){
 let bag=owner(i),key=fields[i]
 if(!Number.isSafeInteger(n)||n<0||bag[key]<n)return false
 bag[key]-=n;cold[i]+=n;return true
}
function hire(role){
 if(!prices[role]||cafe[role]||farm.coins<prices[role])return false
 farm.coins-=prices[role];cafe[role]=true;save();beep(840);return true
}
const office=farmButton('left:3%'),panel=document.createElement('dialog')
office.textContent='🧊 冰箱 · 菜單';document.body.append(panel)
panel.style.cssText='padding:16px;max-width:95vw;max-height:94dvh;overflow:auto;touch-action:pan-y'
let amounts=[0,0,0,0,0]
function refreshOffice(){
 panel.innerHTML='<div style="margin-bottom:12px">🎒 → 🧊　🪙 '+farm.coins+'</div>'
 function button(parent,text,fn,off=false){
 let b=document.createElement('button');b.textContent=text;b.disabled=off;b.style.cssText='margin:3px;padding:9px 12px;font-size:clamp(15px,2vw,21px);background:'+(off?'#526879':'#11785f');b.onclick=fn;parent.append(b)
 }
 button(panel,'📖 新菜單',()=>popup('recipes'))
 for(let i=0;i<5;i++){
 let row=document.createElement('div'),have=owner(i)[fields[i]]
 row.style.cssText='display:flex;align-items:center;justify-content:center;flex-wrap:wrap;margin:4px 0;background:#183547;border-radius:12px;padding:4px'
 panel.append(row);let tag=document.createElement('span');tag.style.minWidth='165px';tag.textContent=foods[i]+' 🎒 '+have+'  🧊 '+cold[i];row.append(tag)
 function change(n){amounts[i]=cl(amounts[i]+n,0,have);refreshOffice()}
 button(row,'−',()=>change(-1),!amounts[i]);let val=document.createElement('span');val.style.minWidth='45px';val.textContent=String(amounts[i]);row.append(val)
 button(row,'+1',()=>change(1),amounts[i]>=have);button(row,'+5',()=>change(5),amounts[i]>=have)
 }
 button(panel,'📥 放入',()=>{amounts.forEach((n,i)=>stock(i,n));amounts.fill(0);save();beep(710);refreshOffice()},!amounts.some(Boolean))
 let line=document.createElement('p');line.style.margin='8px';panel.append(line)
 for(let role of ['maid','cook'])button(line,(role==='maid'?'🎀 女僕':'👨‍🍳 大廚')+(cafe[role]?' ✅':' 🪙 '+prices[role]),()=>{hire(role);refreshOffice()},!!cafe[role]||farm.coins<prices[role])
 button(panel,'▶ 回餐廳',()=>{panel.close();release()})
}
office.onclick=()=>{release();amounts.fill(0);refreshOffice();panel.showModal()}
const need=(d,i)=>d[i<3?i+2:i+3]||0
function missing(k){let d=dishes[cafe.orders[k]];return cold.findIndex((n,i)=>n<need(d,i))}
function rotateMeal(k){
 let n=cafe.orders[k]
 do{n=(n+1)%dishes.length}while(!isOpen('r'+n)||cafe.simple&&n>=4)
 cafe.orders[k]=n
}
function cookMeal(){
 let order=cafe.tray
 if(!order||order.ready)return
 let lack=missing(order.k),d=dishes[cafe.orders[order.k]]
 if(lack>=0)return notice('🧊 ❌ '+foods[lack])
 for(let i=0;i<5;i++)cold[i]-=need(d,i)
 order.ready=true;picked=false;waitCook=0
 if(dining)notice('✨ '+d[0]);else save()
}
function deliver(){
 if(!cafe.tray?.ready)return
 let k=cafe.tray.k,[icon,,,,,pay]=dishes[cafe.orders[k]]
 cafe.served++;farm.coins+=pay;thanks[k]=t+2.4;servedFood[k]=icon;rotateMeal(k);cafe.tray=null
 picked=false;nextTable=(k+1)%3;crewDelay=t+.6
 if(dining){notice('🪙 +'+pay+' ❤️');setTimeout(()=>beep(945),140)}else save()
}
function availableTable(){
 for(let j=0;j<3;j++){let k=(nextTable+j)%3;if(t>=thanks[k]&&missing(k)<0)return k}
 return -1
}
function service(dt){
 if(t<crewDelay)return
 let order=cafe.tray
 if(cafe.maid){
 let k=order?order.k:availableTable()
 let atTable=k>=0&&(!order||order.ready&&picked)
 let dest=atTable?{x:tables[k].x,z:1}:pass
 move(maid,dest,dt*3.7)
 if(dist(maid,dest)<.1){
 if(!order&&atTable){cafe.tray={k,ready:false};waitCook=0;save()}
 else if(order?.ready){if(picked)deliver();else picked=true}
 }
 }
 if(cafe.cook&&order&&!order.ready&&missing(order.k)<0){waitCook+=dt;if(waitCook>=1.8)cookMeal()}
}
function staffScene(){
 office.hidden=false
 box(0x91dfea,-6.85,1.42,-3.3,1.66,2.8,1.35);box(cream,-6.85,1.63,-2.6,1.63,.09,.06);box(dark,-6.34,1.16,-2.56,.09,.6,.09)
 let warn=cafe.tray?(!cafe.tray.ready&&missing(cafe.tray.k)>=0):!tables.some(q=>missing(q.k)<0)
 label(-6.85,3.22,-3.3,warn?'🧊 補貨 ❗':'🧊')
 function worker(x,z,isCook){
 let y=.05*sin(t*10),c=isCook?0xffffff:0x353051
 shadow(x,z,1.1)
 for(let k of [-1,1]){box(dark,x+k*.2,.28,z,.25,.54,.3);orb(0xffbb8c,x+k*.46,.82+y,z+.18,.29)}
 box(c,x,.82+y,z,.82,.85,.55);box(cream,x,.78+y,z+.3,.52,.58,.08);box(red,x,1.15+y,z+.33,.31,.15,.08)
 box(0xffc692,x,1.54+y,z,.87,.75,.74);box(brown,x,1.89+y,z,.98,.23,.84)
 for(let k of [-1,1]){box(dark,x+k*.17,1.54+y,z+.38,.09,.14,.05);if(!isCook)orb(brown,x+k*.45,1.56+y,z,.4,.77,.5)}
 if(isCook){cyl(cream,x,2.09+y,z,.85,.43,.85);orb(0xffffff,x,2.39+y,z,1.35,.7,1.07)}
 else{shape(cone,c,x,.69+y,z,1.37,.81,1.19);for(let k=-2;k<=2;k++)orb(0xffffff,x+k*.19,2.04+y-abs(k)*.05,z,.29);orb(0xff6785,x,2.08+y,z+.28,.32)}
 }
 if(cafe.maid){worker(maid.x,maid.z,false);if(cafe.tray)label(maid.x,2.5,maid.z,picked?'🍽️ '+dishes[cafe.orders[cafe.tray.k]][0]:'📝')}
 if(cafe.cook){worker(1.36,-2.35,true);if(waitCook>0)label(1.36,2.92,-2.35,'🔥',waitCook/1.8)}
}
function dineTask(){
 let chosen=cafe.tray
 if(!chosen){
 if(cafe.maid)return null
 let table=tables.find(q=>dist(q,chef)<2.25&&t>=thanks[q.k]);if(!table)return null
 let k=table.k,meal=dishes[cafe.orders[k]]
 return ['📝 點餐 '+meal[0],()=>{cafe.tray={k,ready:false};waitCook=0;notice(meal[0]+' → 👩‍🍳')}]
 }
 let {k,ready}=chosen,[icon,needs]=dishes[cafe.orders[k]]
 if(!ready){
 if(dist(chef,grill)<2.55&&!cafe.cook)return [needs+' → '+icon+' 🔥',cookMeal]
 if(dist(chef,tables[k])<2.25&&t>=popUntil&&(!cafe.maid||missing(k)>=0))return ['↩️ 取消點餐',()=>{cafe.tray=null;waitCook=0;notice('📝')}]
 }else if(!cafe.maid&&dist(chef,tables[k])<2.25)return ['🍽️ 送餐 '+icon,deliver]
 return null
}
function diningMove(dt){
 let x=dx+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=dz+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),v=hypot(x,z)
 walk=v>.08?sin(t*15):0
 if(v<=.08)return
 face=Math.atan2(x,z);let d=dt*6/max(1,v)
 const open=(a,b)=>tables.every(q=>hypot(a-q.x,b-q.z)>1.23)
 let a=cl(chef.x+x*d,-7.45,7.45),b=cl(chef.z+z*d,-2.65,5.3)
 if(open(a,chef.z))chef.x=a
 if(open(chef.x,b))chef.z=b
}
function diningScene(){
 let X=chef.x*.36,Z=chef.z*.4
 cam.position.set(X,42,32+Z);cam.lookAt(X,0,Z);cam.updateMatrixWorld()
 inventory.textContent='🧊 🍞 '+cold[0]+'　🥚 '+cold[1]+'　🍖 '+cold[2]+' 🍅 '+cold[3]+' 🍓 '+cold[4]+'　🪙 '+farm.coins+'　❤️ '+cafe.served
 let task=dineTask();job.hidden=!task;if(task)job.textContent=task[0]
 box(0x204553,0,-.45,0,80,.5,80)
 for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++)box((i+j)%2?0xffeac5:0xf4b888,i,-.1,j,.999,.2,.999)
 box(green,0,1.6,-6.3,17,3.2,.32)
 for(let x of [-6,-3,0,3,6]){
 box(cream,x,1.88,-6,2.61,2.21,.21);box(0x94dcfa,x,1.88,-5.84,2.33,1.98,.16);box(cream,x,1.88,-5.72,.1,1.98,.12)
 cyl(gold,x,3.2,-4.85,.09,1.2,.09);shape(cone,red,x,2.77,-4.85,1.03,.68,1.03);orb(cream,x,2.39,-4.85,.42)
 }
 box(0xb45633,0,.68,-4.18,12,1.35,1.74);box(cream,0,1.4,-4.18,12.3,.19,1.94)
 for(let x of [-1,0,1]){cyl(dark,x,1.55,-4,.91,.11,.91);rim(x,1.66,-4,.65,red)}
 for(let k=0;k<4;k++){orb(plank,-5+k*.59,1.75,-4,.55,.48,.9);orb(cream,3.3+k*.53,1.8,-4,.46,.63,.46)}
 staffScene()
 let order=cafe.tray
 label(0,2.25,-4,order&&!order.ready?'👇 '+dishes[cafe.orders[order.k]][1]+' → '+dishes[cafe.orders[order.k]][0]:'👩‍🍳')
 for(let {x,z,k} of tables){
 let happy=thanks[k]>t,goal=order?.k===k
 cyl(brown,x,.58,z,.34,1.15,.34);cyl(k%2?green:red,x,1.11,z,2.63,.21,2.63);cyl(cream,x,1.25,z,1.18,.1,1.18)
 box(wood,x,.46,z+1.56,1.31,.86,1.25);shopper(point(x,z+1.59),(k+cafe.served)%6,true)
 label(x,2.28,z,happy?'❤️ 😋':(goal&&order.ready?'👇 ':'')+dishes[cafe.orders[k]][0]+' 🪙'+dishes[cafe.orders[k]][5])
 if(happy)label(x,1.35,z,servedFood[k]);if(goal&&order.ready||!order&&!happy)rim(x,.074,z,3.1,gold)
 }
 for(let x of [-7,7]){cyl(brown,x,.58,-4,1.3,1.15,1.3);orb(green,x,1.8,-4,1.8,2.1,1.8)}
 human(chef,face,true);orb(0xffffff,chef.x,2.42,chef.z,1.34,.79,1.24)
 if(popUntil>t)label(chef.x,3.1,chef.z,popText)
 else if(order&&!cafe.maid)label(chef.x,3,chef.z,(order.ready?'🍽️ ':'📝 ')+dishes[cafe.orders[order.k]][0]+(order.ready?'':' ⬆️'))
 for(let k=num;k<labels.length;k++)labels[k].hidden=true
 finish();r.render(scene,cam)
}
gate.onclick=()=>{
 if(dining){office.hidden=true;release();dining=false;job.hidden=true;gate.textContent='🏝️ 回島';popUntil=0;save();return}
 release();start();farmingNow=!farmingNow;popUntil=0;walk=0;face=0
 Object.assign(farmer,{x:0,z:1});job.hidden=true;action.hidden=true
 for(let m of land.values())m.visible=!farmingNow
 inventory.style.top=farmingNow?'max(14px,env(safe-area-inset-top))':'calc(65px + env(safe-area-inset-top))'
 inventory.style.fontSize=farmingNow?'clamp(12px,1.7vw,20px)':'.8em'
 gate.textContent=farmingNow?'🏝️ 回島':'🌾 農場'
 for(let id of ['bag','level','zone'])$(id).style.visibility=farmingNow?'hidden':'visible'
 $('guide').hidden=true;save()
}
function notice(txt){popText=txt;popUntil=t+1.25;beep(630);save()}

// The planted crop and the next seed are independent.
const seeds=['🌾','🌻','🌷','🌹','🌼','🪻','🍅','🍓'],goods=['🍞',...seeds.slice(1),'💐☀️','💐❤️','💐🌈'],cropNames=['小麥','向日葵','鬱金香','玫瑰','雛菊','風信子','番茄','草莓']
farm.seed??=0;farm.crops??=[];farm.flowers??=[0,0,0,0];farm.shelf??=[0,0,0,0]
while(farm.flowers.length<goods.length)farm.flowers.push(0)
while(farm.shelf.length<goods.length)farm.shelf.push(0)

const packTable={x:12,z:.15},costs={bench:16,s4:9,s5:14,s6:10,s7:12,b9:10,b10:18,r4:14,r5:18,r6:22}
const licenses=farm.licenses??={},values=[1,1,1,1,2,2,2,2,6,10,16]
const arrangements={8:[1,1,2],9:[3,3,4],10:[1,2,3,4,5]}
const isOpen=key=>!costs[key]||!!licenses[key]
function unlock(key){
 if(isOpen(key)||farm.coins<costs[key])return false
 licenses[key]=true;farm.coins-=costs[key];beep(956);save();return true
}
function canWrap(k){let list=arrangements[k];return licenses.bench&&isOpen('b'+k)&&list.every(n=>farm.flowers[n]>=list.filter(i=>i===n).length)}
function wrapFlowers(k){
 if(!canWrap(k))return false
 for(let n of arrangements[k])farm.flowers[n]--
 farm.flowers[k]++;beep(835);save();return true
}
function shopper(p,n,sitting=false){
 const {x,z}=p,skin=[0xffca94,0xb76c45,0xe8a977][n%3],hair=[brown,dark,0x9b5530,gold][n%4],shirt=[0x117eaa,0xe03e64,0x7854bc,green,0xee873f,0x4380d4][n%6]
 let b=sitting?.55:.055*sin(t*10+n)
 if(!sitting)shadow(x,z,1)
 box(shirt,x,b+.79,z,.77,.78,.53);box(skin,x,b+1.49,z,.92,.81,.74)
 box(hair,x,b+1.9,z,1.03,.28,.87);box(hair,x,b+1.64,z-.33,1,.61,.28)
 for(let sign of [-1,1]){
 box(dark,x+sign*.19,b+1.49,z+.38,.09,.14,.05)
 box(skin,x+sign*.46,b+.84,z+.06,.2,.46,.25)
 box(dark,x+sign*.21,b+.29,z+(sitting?.3:sign*.15*sin(t*11+n)),.29,.47,.37)
 if(n%2)orb(hair,x+sign*.43,b+1.57,z-.05,.36,.74,.46)
 }
 box(0xb74e46,x,b+1.3,z+.38,.19,.044,.036)
 if(n%3===0){cyl(shirt,x,b+2.04,z,1.24,.13,1.24);cyl(shirt,x,b+2.18,z,.87,.23,.87)}
}
function packScene(){
 let {x,z}=packTable
 rim(x,.14,z,3,cream)
 if(!licenses.bench){label(x,1.5,z,'🎀 🪙 16',min(1,farm.coins/16));return}
 for(let a of [-1,1])box(brown,x+a,.62,z,.23,1.17,1.22)
 box(plank,x,1.25,z,2.85,.24,1.45);box(cream,x,1.4,z,1.6,.08,1.18)
 for(let k=1;k<=3;k++)flower(k,x-1.24+k*.43,1.98,z)
 cyl(0xff5885,x+.94,1.64,z,.48,.44,.48);label(x,2.63,z,'🎀 打包台')
}
function displayGoods(k,x,z){
 if(k===0)orb(plank,x,1.49,z,.54,.45,.74)
 else if(k<8)flower(k,x,1.8,z)
 else{
 shape(cone,cream,x,1.55,z,.58,.69,.58,0,PI);orb(red,x,1.49,z+.2,.24)
 arrangements[k].forEach((n,i)=>orb([0,gold,0xff78b7,red,0xffffff,0x944efc][n],x+.19*sin(2.4*i),1.95+.13*cos(i),z+.13*cos(2.4*i),.32))
 }
}

const seedBtn=farmButton('left:3%'),ovenCost=24
function plant(k,now){farm.crops[k]=farm.seed;farm.plots[k]=now+(irrigating()?4000:12000)}
function reap(k){
 let type=farm.crops[k]||0;farm.plots[k]=0
 if(type)farm.flowers[type]+=2;else farm.wheat+=4
 return seeds[type]+(type?' +2':' +4')
}
function grind(n){
 if(![1,5,10].includes(n)||farm.wheat<n)return false
 farm.wheat-=n;farm.flour+=n;notice('🥣 +'+n);return true
}
function improve(){
 if(farm.autoBake||farm.coins<ovenCost)return false
 farm.coins-=ovenCost;farm.autoBake=true;notice('🔥 ⭐');return true
}
function loadOven(input,n,egg){
 if(farm.oven||!['wheat','flour'].includes(input)||!Number.isSafeInteger(n)||n<1||farm[input]<n||(!farm.autoBake&&(n!==1||input!=='flour'))||(egg&&farm.eggs<n))return false
 farm[input]-=n;if(egg)farm.eggs-=n
 farm.rich=egg;farm.batchSize=n;farm.oven=Date.now()+3500*n;notice('🔥 ×'+n);return true
}
function baked(){return !farm.oven?0:cl((farm.batchSize||1)-Math.ceil((farm.oven-Date.now())/3500),0,farm.batchSize||1)}
function collectLoaves(){
 let n=baked();if(!n)return
 let total=n*(farm.rich?3:1);farm.bread+=total;farm.batchSize=(farm.batchSize||1)-n
 if(!farm.batchSize)farm.oven=0
 notice('🍞 +'+total)
}
const available=i=>i?farm.flowers[i]:farm.bread
function shelve(i,n){
 if(!Number.isSafeInteger(n)||n<1||available(i)<n)return false
 if(i)farm.flowers[i]-=n;else farm.bread-=n
 farm.shelf[i]+=n;save();return true
}
let source='wheat',qty=1,addEgg=false
let shelfPage=0
function popup(mode){
 updateTrough=null
 release();panel.innerHTML=''
 function row(text){let el=document.createElement('div');el.style.cssText='margin:7px auto;display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:6px';el.textContent=text;panel.append(el);return el}
 function btn(el,txt,fn,disabled=false,active=false){let b=document.createElement('button');b.style.cssText='padding:11px 15px;font-size:clamp(16px,2vw,22px);background:'+(disabled?'#526879':active?'#a85713':'#087861');b.textContent=txt;b.disabled=disabled;b.onclick=fn;el.append(b)}
 function close(){panel.close();release()}
 if(pens.includes(mode)){
 const i=mode.k,a=troughAt(i)
 row(mode.icon+' 餵食槽　🎒 🌾 '+farm.wheat)
 const status=row(''),actions=row(''),buttons=[]
 for(const n of [1,5,10]){
 btn(actions,'🌾 +'+n,()=>{if(feedPen(i,n))popup(mode)},farm.wheat<n||a.feed+n>20)
 buttons.push(actions.children[buttons.length])
 }
 const take=row('');btn(take,'🥚 全收',()=>{if(gatherEggs(i))close()},!a.ready,true)
 let prev=''
 updateTrough=()=>{
 const now=Date.now();troughAt(i,now)
 const text='🌾 '+a.feed+'/20　'+(a.feed?'⏳ '+Math.ceil((a.next-now)/1000)+' 秒':'💤')+'　❤️ '+farm.fed[i]
 if(prev===text)return
 status.textContent=prev=text
 buttons.forEach((b,j)=>{const n=[1,5,10][j];b.disabled=farm.wheat<n||a.feed+n>20;b.style.background=b.disabled?'#526879':'#087861'})
 const b=take.children[0];b.textContent='🥚 全收 × '+a.ready;b.disabled=!a.ready;b.style.background=a.ready?'#a85713':'#526879'
 };updateTrough()
 }else if(mode==='seed'){
 row('🌱 選種子　🚜　🪙 '+farm.coins)
 let line
 seeds.forEach((icon,k)=>{
 if(k%2===0)line=row('')
 let key='s'+k,locked=!isOpen(key)
 btn(line,icon+' '+cropNames[k]+(locked?' 🔒🪙'+costs[key]:' '+(k?farm.flowers[k]:farm.wheat))+(farm.seed===k?' ✅':''),()=>{
 if(locked){unlock(key);popup(mode);return}
 farm.seed=k;close();notice('🚜 '+icon)
 },locked&&farm.coins<costs[key],farm.seed===k)
 })
 }else if(mode==='pack'){
 row('🎀 打包台　🪙 '+farm.coins);row(seeds.slice(1,6).map((v,i)=>v+farm.flowers[i+1]).join('　'))
 for(let k of [8,9,10]){
 let key='b'+k,locked=!isOpen(key)
 let line=row(arrangements[k].map(n=>seeds[n]).join('')+' → '+goods[k]+' 🪙'+values[k])
 btn(line,locked?'🔒 🪙'+costs[key]:'🎀 打包',()=>{if(locked)unlock(key);else wrapFlowers(k);popup(mode)},locked?farm.coins<costs[key]:!canWrap(k))
 }
 }else if(mode==='recipes'){
 row('📖 新菜單　🪙 '+farm.coins)
 for(let k of [4,5,6]){
 let key='r'+k,d=dishes[k],line=row(d[1]+' → '+d[0]+' 🪙'+d[5])
 btn(line,isOpen(key)?'✅':'🔒 🪙'+costs[key],()=>{
 if(unlock(key)){cafe.simple=false;let table=tables.find(q=>q.k!==cafe.tray?.k&&cafe.orders[q.k]<4);if(table)cafe.orders[table.k]=k;save()}
 popup(mode)},isOpen(key)||farm.coins<costs[key])
 }
 btn(row(''),cafe.simple?'🍕 啟用新菜':'🍞 只賣原菜單',()=>{cafe.simple=!cafe.simple;for(let q of tables)if(q.k!==cafe.tray?.k)cafe.orders[q.k]=cafe.simple?q.k:([4,5,6].filter(n=>isOpen('r'+n))[q.k]??q.k);save();popup(mode)})
 btn(row(''),'🧊 回冰箱',refreshOffice)
 }else if(mode==='mill'){
 row('🌾 '+farm.wheat+' → 🥣 '+farm.flour)
 let line=row('');for(let n of [1,5,10])btn(line,'磨 '+n,()=>{grind(n);popup(mode)},farm.wheat<n)
 }else if(mode==='shelf'){
 row('🎒 背包 → 🛒 貨架')
 for(let group of [0,1,2])btn(panel,['🍞 鮮花','🌼 蔬果','💐 花束'][group],()=>{shelfPage=group;popup(mode)},false,shelfPage===group)
 goods.forEach((icon,k)=>{if(floor(k/4)!==shelfPage)return;let line=row(icon+' 🪙'+values[k]+'　'+available(k)+' → '+farm.shelf[k]+'　');for(let n of [1,5,10])btn(line,'+'+n,()=>{shelve(k,n);popup(mode)},available(k)<n)})
 }else{
 row('🔥 烤爐　🪙 '+farm.coins)
 if(!farm.autoBake){
 btn(row(''),'⬆️ 自動烤爐 🪙 '+ovenCost,()=>{improve();source='wheat';qty=1;addEgg=false;popup(mode)},farm.coins<ovenCost)
 source='flour';qty=1
 }else{
 let line=row('');for(let key of ['wheat','flour'])btn(line,(source===key?'✅ ':'')+(key==='wheat'?'🌾 ':'🥣 ')+farm[key],()=>{source=key;qty=1;popup(mode)},false,key===source)
 let amounts=row('');for(let n of [-5,-1,1,5,10])btn(amounts,(n>0?'+':'')+n,()=>{qty=cl(qty+n,1,max(1,farm[source]));popup(mode)},n<0?qty===1:qty>=farm[source])
 }
 btn(row(''),(addEgg?'✅ ':'')+'🥚 '+farm.eggs,()=>{addEgg=!addEgg;popup(mode)},false,addEgg)
 row((source==='wheat'?'🌾 ':'🥣 ')+qty+(addEgg?' + 🥚 '+qty:'')+' → 🍞 '+qty*(addEgg?3:1))
 btn(row(''),'🔥 開始',()=>{if(loadOven(source,qty,addEgg))close()},farm[source]<qty||addEgg&&farm.eggs<qty)
 }
 btn(row(''),dining?'↩️ 回餐廳':'↩️ 回農場',close)
 if(!panel.open)panel.showModal()
}
seedBtn.onclick=()=>popup('seed')
function flower(k,x,y,z){
 if(k===4){for(let j=0;j<5;j++)orb(cream,x+.17*sin(j*1.257),y+.17*cos(j*1.257),z,.23);orb(gold,x,y,z+.09,.22)}
 if(k===5)for(let j=0;j<4;j++)orb(j%2?0x8a44cb:0xba8bff,x+.07*sin(j*3),y-.15+j*.13,z,.35-j*.04)
 if(k===6||k===7){orb(k===6?red:0xff2765,x,y,z,.48,k===6?.46:.59,.44);orb(green,x,y+.24,z,.29,.12,.27);if(k===7)for(let j of [-1,0,1])orb(cream,x+j*.1,y+.06*cos(j*4),z+.21,.054)}
 box(green,x,y-.28,z,.065,.59,.065)
 if(k===1){orb(gold,x,y,z,.55,.54,.22);orb(brown,x,y+.04,z+.09,.28,.28,.16)}
 if(k===2)for(let a of [-1,0,1])orb(0xff69b5,x+a*.12,y+.05*abs(a),z,.22,.41,.29)
 if(k===3){orb(0xdc1748,x,y,z,.5,.44,.49);orb(0xff6875,x,y+.14,z,.25)}
}

const queue=[],departing=[]
let arrive=0,saleAt=0,saleIcon='',visitor=0
function customers(dt){
 if(t>=arrive&&queue.length<5){
 let k=-1
 for(let j=0;j<goods.length;j++){
 let n=(visitor+j)%goods.length
 if(farm.shelf[n]>queue.filter(p=>p.k===n).length){k=n;break}
 }
 if(k>=0){queue.push({x:13.7,z:6.1,k,kind:visitor++%6,shopping:true});arrive=t+1.05}
 }
 for(let i=0;i<queue.length;i++){
 let p=queue[i],goal=p.shopping?point(8.55+p.k*.56,4.74):point(7.32+i*1.28,3.22)
 move(p,goal,dt*3.8)
 if(dist(p,goal)>.05)continue
 if(p.shopping){p.shopping=false;continue}
 if(i===0&&t>=saleAt&&farm.shelf[p.k]>0){
 farm.shelf[p.k]--;farm.coins+=values[p.k];if(!p.k){s.meat+=5;farm.stars++}
 saleIcon=goods[p.k]+' 🪙 +'+values[p.k];saleAt=t+2.6;departing.push(queue.shift());save();if(dist(farmer,stall)<7)beep(880);break
 }
 }
 for(let i=departing.length-1;i>=0;i--){let p=departing[i];move(p,point(6.7,7.4),dt*2.5);if(p.z>7.2)departing.splice(i,1)}
}
function drawMarket(){
 box(0xffd690,12.5,-.46,0,6,.51,16.5);box(0x99d855,12.35,-.17,0,5.1,.32,15.5)
 box(0xf1c589,9.77,.045,4.26,9.92,.06,5.35)
 box(wood,6,.62,3.75,1.75,1.23,1.42);box(cream,6,1.32,3.75,2,.21,1.53)
 box(dark,6,1.76,3.75,.97,.72,.52);box(0x49e3a1,6,1.86,4.03,.79,.39,.08)
 label(6,2.65,3.75,t<saleAt-1.1?saleIcon:'🛒 上架')
 packScene()
 for(let k=0;k<goods.length;k++){
 let x=8.55+k*.56
 box(brown,x,.59,5.92,.56,1,.96);box(plank,x,1.15,5.92,.55,.16,1.13)
 if(farm.shelf[k])displayGoods(k,x,5.9)
 }
 label(11,2.56,6.25,'🛒 '+farm.shelf.reduce((a,b)=>a+b,0))
 for(let p of queue){shopper(p,p.kind);if(!p.shopping)label(p.x,2.55,p.z,goods[p.k])}
 for(let p of departing){shopper(p,p.kind);label(p.x,2.55,p.z,'❤️')}
}
function harvestTask(){
 if(dining)return dineTask()
 if(dist(farmer,packTable)<2.1)return licenses.bench?['🎀 打包',()=>popup('pack')]:['🔨 🎀 🪙 16',()=>notice(unlock('bench')?'🎀 ✨':'🪙 16')]
 if(farmer.x>8&&farmer.z>4.55)return ['🛒 上架',()=>popup('shelf')]
 const now=Date.now(),q=[...beds,...pens,mill,stove,stall,pump,garage,landSign,cafeDoor].sort((a,b)=>dist(a,farmer)-dist(b,farmer))[0]
 if(dist(q,farmer)>(beds.includes(q)?1.65:2.35))return null
 if(q===cafeDoor)return ['🍽️ 開餐廳',()=>{dining=true;gate.textContent='🌾 回農場';Object.assign(chef,point(0,0));walk=face=popUntil=0;save()}]
 if(q===landSign){
 const price=landPrice()
 return ['🌱 買地 +2 🪙 '+price,()=>{
 if(q!==landSign)return
 if(farm.coins<price)return notice('🍞 → 🪙 '+(price-farm.coins))
 farm.coins-=price;farm.plots.push(0,0);layoutFields();notice('🌱 +2')
 }]
 }
 if(q===garage){
 if(farm.tractor)return [farm.parked?'🚜 ▶️ 啟動':'🚜 ⏸️ 暫停',()=>{farm.parked=!farm.parked;notice(farm.parked?'🚜 ⏸️':'🚜 🟢')}]
 return ['🚜 買車 🪙 '+rigPrice,()=>{
 if(farm.tractor)return
 if(farm.coins<rigPrice)return notice('🍞 → 🪙 '+(rigPrice-farm.coins))
 farm.coins-=rigPrice;farm.tractor=true;notice('🚜 ✨')
 }]
 }
 if(q===pump){
 if(farm.pump)return [farm.pumpOff?'💦 ▶️ 開啟':'💦 ⏸️ 關閉',()=>{
 farm.pumpOff=!farm.pumpOff
 if(!farm.pumpOff)farm.plots=farm.plots.map(end=>min(end,Date.now()+4000))
 notice(farm.pumpOff?'💦 ⏸️':'💦 🟢')
 }]
 return ['🔨 💦 🪙 '+farm.coins+'/'+pumpCost,()=>{
 if(farm.pump)return
 if(farm.coins<pumpCost)return notice('🍞 → 🪙 '+(pumpCost-farm.coins))
 farm.coins-=pumpCost;farm.pump=true
 farm.plots=farm.plots.map(end=>min(end,now+4000));notice('💦 ✨');[660,880,1046].forEach((n,k)=>setTimeout(()=>beep(n,.24),k*120))
 }]
 }
 let k=q.k
 if(beds.includes(q)){
 let end=farm.plots[k]
 if(!end)return ['🌱 播種 '+seeds[farm.seed],()=>{plant(k,now);notice('🌱 '+seeds[farm.seed])}]
 if(end>now&&irrigating())return null
 if(end>now)return ['🌱 💧 澆水',()=>{farm.plots[k]=max(now,end-4000);notice('💧 −4')}]
 return [seeds[farm.crops[k]||0]+' 收割',()=>notice(reap(k))]
 }
 if(pens.includes(q))return [q.icon+' 餵食槽 🥚 '+troughAt(k).ready,()=>popup(q)]
 if(q===mill)return ['🌾 磨粉 🥣',()=>popup('mill')]
 if(q===stove){
 if(baked())return ['🍞 收取 ×'+baked()*(farm.rich?3:1),collectLoaves]
 if(farm.oven)return ['🔥 '+Math.ceil((farm.oven-now)/1000)+'s',()=>beep(250)]
 return ['🔥 烤爐',()=>{source=farm.autoBake?'wheat':'flour';qty=1;addEgg=!farm.autoBake&&farm.eggs>0;popup('oven')}]
 }
 return ['🛒 上架',()=>popup('shelf')]
}
job.onclick=()=>{release();harvestTask()?.[1]()}
function farmMove(dt){
 drive(dt)
 if(!dining)customers(dt)
 if(dining){diningMove(dt);return}
 let x=dx+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=dz+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),v=hypot(x,z)
 walk=v>.08?sin(t*15):0
 if(v>.08){face=Math.atan2(x,z);let d=dt*6/max(v,1);farmer.x=cl(farmer.x+x*d,-10.4-extra,14);farmer.z=cl(farmer.z+z*d,-6.4,6.4)}
}
function poultry(x,z,k,a,size){
 const c=[cream,0xffc943,0xffffff][k],h=k===2?1.28:.89,b=.055*sin(9*t+a)
 function dot(col,u,y,v,w,d=w,l=w){orb(col,x+size*(u*cos(a)+v*sin(a)),(y+b)*size,z+size*(v*cos(a)-u*sin(a)),w*size,d*size,l*size)}
 shadow(x,z,size);dot(c,0,.49,0,1,.89,1.1);dot(c,0,h,.31,.72)
 if(k===2)dot(c,0,.88,.3,.42,1,.43)
 if(k===0)dot(red,0,1.28,.31,.24,.36,.43)
 dot(0xf57719,0,h-.04,.69,k===1?.58:.35,.19,.4)
 for(let m of [-1,1]){dot(dark,m*.16,h+.1,.59,.095);dot(k===1?gold:0xffdda0,m*.43,.57,0,.33,.46,.74);dot(wood,m*.2,.15,.09,.2,.22,.29)}
}
function farmScene(){
 seedBtn.textContent='🌱 種子 '+seeds[farm.seed]
 let X=farmer.x-cl(farmer.x*.31,-2.7,2.7),Z=farmer.z*.65,now=Date.now()
 cam.position.set(X,42,Z+32);cam.lookAt(X,0,Z);cam.updateMatrixWorld()
 inventory.textContent='🌾 '+farm.wheat+'　🥣 '+farm.flour+'　🥚 '+farm.eggs+'　🍞 '+farm.bread+'　🪙 '+farm.coins
 let task=harvestTask();job.hidden=!task;if(task)job.textContent=task[0]
 box(0xffd690,-1.1-extra/2,-.46,0,23.2+extra,.51,16.5);box(0x99d855,-1.1-extra/2,-.16,0,22.2+extra,.32,15.5)
 box(0xeac17f,-1-extra/2,.02,1.2,21+extra,.035,1.7);box(0xeac17f,0,.022,0,1.65,.04,14)
 for(let k=max(-11-floor(extra),floor(X-W/scale/2)-2);k<=min(9,X+W/scale/2+2);k++)for(let sign of [-1,1]){
 box(wood,k,.52,sign*7.2,.18,1,.2);box(plank,k,.61,sign*7.2,1,.24,.12)
 if(k%3===0&&!(k===9&&sign===1)){cyl(brown,k,.74,sign*7.55,.35,1.45,.35);orb(green,k,1.85,sign*7.55,2.25);orb(0x4dba60,k,2.59,sign*7.55,1.75)}
 }
 sprinkler(now,X)
 for(let {x,z,k} of beds){
 if(abs(x-X)>W/scale/2+2)continue
 let end=farm.plots[k],grown=end&&end<=now,h=.22+.83*cl(1-(end-now)/(irrigating()?4000:12000),0,1)
 box(wood,x,.09,z,2.36,.17,2.36);box(0x874527,x,.19,z,2.13,.07,2.13)
 for(let j=0;j<9;j++){
 let a=x+(j%3-1)*.61,b=z+(floor(j/3)-1)*.61
 if(grown&&farm.crops[k])flower(farm.crops[k],a,1.09,b)
 else if(end){box(grown?gold:green,a,.23+h/2,b,.076,h,.08,0,.11*sin(t*3+j));orb(grown?0xffda46:0x7dce38,a,.24+h,b,.33,.55,.32)}
 else orb(brown,a,.22,b,.4,.14,.35)
 }
 if((k===0||grown||dist(farmer,beds[k])<1.65)&&abs(x-X)<W/scale/2+1)label(x,1.86,z,grown?seeds[farm.crops[k]||0]:end?'💧 '+Math.ceil((end-now)/1000):'🌱')
 }
 for(let {x,z,k,icon} of pens){
 cyl(k===1?0x54dce2:0xb3e753,x,.055,z,3.55,.09,3.65)
 for(let m of [-1,1])box(wood,x+m*1.66,.42,z,.16,.76,3.45)
 const trough=troughAt(k,now)
 box(wood,x-.5,.26,z+1.36,1.68,.38,.56);box(brown,x-.5,.46,z+1.36,1.5,.04,.42)
 if(trough.feed)box(gold,x-.5,.51,z+1.36,1.46*trough.feed/20,.09,.38)
 for(let j=0;j<min(4,trough.ready);j++)orb(cream,x+.68+j%2*.32,.29,z+1.17+floor(j/2)*.33,.29,.4,.29)
 let chicks=min(3,floor(farm.fed[k]/3))
 for(let j=0;j<=chicks;j++){let a=t*(.59+k*.08)+j*2.1; poultry(x+.91*sin(a),z+.83*cos(a*1.4),k,cos(a)*1.35,j?.58:1)}
 label(x,2.35,z,icon+' 🌾'+trough.feed+' 🥚'+trough.ready)
 }
 cyl(cream,3,1.5,-3.9,2.5,3,2.5);shape(cone,red,3,3.54,-3.9,3.36,1.74,3.36)
 for(let k=0;k<4;k++){let a=t*.86+k*PI/2;box(wood,3-sin(a),2.56+cos(a),-2.52,.39,1.94,.16,0,a)}
 orb(gold,3,2.56,-2.38,.46);label(3,4.4,-3.9,'🌾 → 🥣')
 box(0xb85037,7.3,1,-3.9,2.74,2,2.36);box(brown,7.3,2.08,-3.9,3,.21,2.57);box(brown,8,2.75,-4.2,.74,1.4,.74)
 box(dark,7.3,.95,-2.69,1.91,1.24,.09)
 if(farm.oven>now)for(let m of [-1,0,1])shape(cone,gold,7.3+m*.43,.77,-2.57,.57,.94+.36*sin(t*11+m),.48)
 else if(farm.oven)orb(plank,7.3,.77,-2.55,1.21,.63,.69)
 if(farm.autoBake)box(gold,7.3,2.27,-3.9,3.15,.21,2.72)
 label(7.3,3.35,-3.9,farm.oven?'🍞 '+baked()*(farm.rich?3:1)+' / '+(farm.batchSize||1)*(farm.rich?3:1):farm.autoBake?'🌾 → 🍞':'🥣 → 🍞')
 drawMarket()
 box(cream,8.8,1,1,2,2,1.75);box(brown,8.8,.87,1.91,.9,1.72,.1)
 for(let j=-2;j<=2;j++)box(j%2?cream:green,8.8+j*.46,2.22,1,.46,.36,2.2,0,0,.18)
 label(8.8,2.9,1,'🍽️ 餐廳');rim(8.8,.09,1,3.12,gold)
 machines()
 human(farmer,face,true)
 if(popUntil>t)label(farmer.x,2.75,farmer.z,popText)
 for(let k=num;k<labels.length;k++)labels[k].hidden=true
 finish();r.render(scene,cam)
}

function render(){
 batch=dynamic;for(let m of batch.values())m.count=0
 let i=max(0,Math.round(s.x/24)),X=s.x-cl((s.x-24*i)*.25,-1.5,1.5)*cl((11-abs(s.x-24*i))/3,0,1),Z=s.z*.71
 cam.position.set(X,42,32+Z);cam.lookAt(X,0,Z);cam.updateMatrixWorld();num=0
 seedBtn.hidden=!farmingNow||dining
 gate.hidden=inside
 if(dining){diningScene();return}
 if(farmingNow){farmScene();return}
 if(inside){room();return}
 expand.hidden=true;bedButton.hidden=true;workshop(i)
 for(let k=0;k<74;k++){
 let x=i*24-20+k*17%40,z=-16+k*31%33
 if(abs(z)>10||abs(x-Math.round(x/24)*24)>10||x<-10)box(0x9efcf9,x,-.76+sin(t*2+k)*.07,z,.45+sin(k)*.28,.05,.12)
 }
 for(let a=max(0,i-1);a<=min(maxI,i+1);a++){
 let u=staff[a]
 for(let j=0;j<5;j++){
 let {x,z}=site(a,j)
 if(!done(a,j)){
 if(target(a)!==j)continue
 cyl(0xf8b840,x,.054,z,3.4,.09,3.4);cyl(0xffe593,x,.11,z,3,.04,3)
 rim(x,.16,z,3.22+sin(t*4)*.13,0xffffff)
 label(x,1.45+.09*sin(t*4),z,sites[j][2]+' 🍖 '+paid(a,j)+'/'+price(a,j),paid(a,j)/price(a,j))
 continue
 }
 if(j===4)continue
 shadow(x,z,2.8)
 if(!j){
 for(let k of [-1,1])for(let l of [-1,1])cyl(brown,x+k*.63,1,z+l*.63,.31,2,.31)
 box(wood,x,2,z,2,.4,2);cyl(0x78859c,x,2.59,z,1.55,1,1.55)
 shape(cone,red,x,3.56,z,2.6,1.28,2.6);orb(gold,x,4.23,z,.37);box(dark,x,2.64,z+.82,.46,.42,1.29)
 }else if(j===2){
 box(wood,x,.16,z,2,.28,1.6)
 if(u){let {x,z}=u.cart;box(wood,x,.55,z,1.26,.55,.93);for(let k of [-1,1])orb(dark,x+k*.68,.36,z,.55)
 for(let k=0;k<u.load;k++)meat(x,1+k*.29,z)}
 }else{
 box(cream,x,.86,z,2.18,1.67,1.82);box(brown,x,.76,z+.94,.85,1.49,.14)
 for(let k of [-1,1])box(j===1?0x139f95:red,x+k*.62,2,z,1.61,.31,2.35,0,-k*.53)
 label(x,3,z,j===1?'🧺 '+s.stock:'⚔️ +1')
 if(j===1&&u)human(u,u.a||0,false)
 }
 }
 }
 for(let e of enemies)if(e.hp>0)beast(e)
 for(let o of drops){
 let f=o.fly||0
 meat((o.x+(o.X-o.x)*o.f)*(1-f)+(o.to?.x||0)*f,.32+sin(PI*o.f)*1.4+f*1.7+.055*sin(t*5),(o.z+(o.Z-o.z)*o.f)*(1-f)+(o.to?.z||0)*f,.86)
 }
 if(maxI){
 const flock=pet.flock??=[]
 const count=min(6,maxI)
 if(maxI>6){
 const home=site(i,1)
 label(home.x,3.8,home.z,"🏡 "+(maxI-6))
 }
 for(let kPet=0;kPet<count;kPet++){
 const n=(max(0,i-6)+kPet)%maxI
 const angle=kPet*2*PI/count+.42+t*.12
 const radius=2.35
 const goal=point(s.x+radius*sin(angle),s.z+radius*cos(angle))
 const p=flock[kPet]??={...goal,time:t}
 move(p,goal,min(.08,t-p.time)*(6+dist(p,goal)*1.4))
 p.time=t
 companion(p,n)
 }
 }
 human(s,face,true)
 if(swing>0)rim(s.x,.35,s.z,6.9*(1-swing/.25),gold)
 for(let o of fx){
 if(o.to){let f=1-o.life/(o.food?.22:.13);(o.food?meat:orb.bind(null,gold))(o.x+(o.to.x-o.x)*f,2.5-2*f+sin(f*PI),o.z+(o.to.z-o.z)*f,.61)}
 else{let f=1-o.life/.63;box(o.c,o.x+sin(o.a)*f*2,sin(f*PI)*2.6,o.z+cos(o.a)*f*2,.19,.3,.15,f*8)}
 }
 let j=target(i),q=site(i,j),goal=done(i,4)?point(i*24+16,0):s.meat?q:enemies.filter(e=>e.i===i&&e.hp>0).sort((a,b)=>dist(a,s)-dist(b,s))[0]
 if(goal&&dist(goal,s)>2){
 let a=Math.atan2(goal.x-s.x,goal.z-s.z),d=1.62+.14*sin(t*6)
 for(let k of [-1,1])box(gold,s.x+sin(a)*d+k*cos(a)*.19,.24,s.z+cos(a)*d-k*sin(a)*.19,.22,.14,.68,a-k*.76)
 }
 for(let k=num;k<labels.length;k++)labels[k].hidden=true
 $('bag').textContent='🍖 '+s.meat;$('level').textContent='⚔️ '+lv;$('zone').textContent=themes[i%4][0]+' '+(i+1)+(maxI?' 🐾 '+maxI:'')
 $('guide').hidden=started||!action.hidden
 finish();r.render(scene,cam)
}
let prev=0
function frame(ms){
 if(panel.open&&updateTrough)updateTrough()
 let dt=min(.055,(ms-prev)/1000);prev=ms
 if(!$('menu').open&&!panel.open&&!document.hidden){if(started){t+=dt;service(dt);if(farmingNow)farmMove(dt);else if(inside)indoors(dt);else update(dt)}else if(center<0)update(0);render()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


