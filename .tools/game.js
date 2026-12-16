import * as art from './art.js'
import {newGame,createSim,job,need,upnames,upgradePrice,branch,has,isComplete,missions,stars,standCost,offer} from './sim.js'
import {SoundEngine} from './sound.js'
import {readSave,writeSave} from './save.js'
const $=s=>document.querySelector(s),view=$('#world'),fx=$('#fx'),ctx=fx.getContext('2d'),TAU=Math.PI*2
const icons={
 cash:'<g transform="rotate(-14 16 16)"><rect x="2" y="6" width="28" height="21" rx="4" fill="#128447"/><rect x="2" y="4" width="28" height="19" rx="3" fill="#69db61"/><circle cx="16" cy="14" r="7" fill="#fff195" stroke="#14773c"/><path d="M16 10v8m-2-6h4m-4 4h4" stroke="#138744"/></g>',
 gem:'<path d="M2 12L8 5H24L30 12L16 29Z" fill="#22b2f9"/><path d="M2 12H30L24 5H8Z" fill="#91faff"/><path d="M16 28L10 12L16 5L22 12Z" fill="#57e7ff" stroke="#157bc5"/>',
 bolt:'<path d="M17 1L4 18H14L11 31L29 10H19L23 1Z" fill="#ffeb39"/>',
 up:'<path d="M4 15L16 3L28 15H22V27H10V15Z" fill="#fffddd"/>',
 quest:'<rect x="5" y="5" width="22" height="25" rx="4" fill="#ffab32"/><rect x="8" y="9" width="16" height="17" rx="2" fill="#fffbd8" stroke="none"/><rect x="11" y="2" width="10" height="7" rx="2" fill="#65849f"/><path d="M11 17l4 4 7-8" fill="none" stroke="#28aa5a" stroke-width="4"/>',
 map:'<path d="M3 9L12 5L21 9L29 5V25L21 29L12 25L3 29Z" fill="#95df93"/><path d="M12 5V25L21 29V9Z" fill="#78d4ec"/><path d="M16 23Q0 3 16 2Q32 3 16 23" fill="#ff6352"/><circle cx="16" cy="10" r="3" fill="#fff"/>',
 music:'<path d="M13 23V8L26 5V20M14 12L26 9" fill="none" stroke-width="3"/><ellipse cx="9" cy="24" rx="5" ry="4"/><ellipse cx="22" cy="21" rx="5" ry="4"/>',
 sfx:'<path d="M4 12H10L17 5V27L10 20H4Z"/><path d="M21 11Q26 16 21 21M25 7Q33 16 25 25" fill="none" stroke-width="3"/>',
 pause:'<rect x="7" y="5" width="6" height="22" rx="2"/><rect x="19" y="5" width="6" height="22" rx="2"/>'
}
function icon(key,on=true){return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="#503838" stroke="#493334" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+icons[key]+(on?'':'<path d="M4 4L28 28" stroke="#ff4630" stroke-width="4"/>')+'</svg>'}
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
let g,sim,audio,sdk,storage,platformMute=false,menu='',advert=false,live=false,toastTimer,saveTimer=0,canAds=false,tutStep=0,tutBack='home'
let particles=[],time=0,pointer=null,keys=new Set(),hitboxes=[],scale=1,w=0,h=0
const FULL_LAUNCH=false
const local=['','localhost','127.0.0.1'].includes(location.hostname)
function toast(msg){
 clearTimeout(toastTimer);$('#toast').hidden=false;$('#toast').textContent=msg
 toastTimer=setTimeout(()=>$('#toast').hidden=true,2350)
}
function pop(x,z,msg,color){
 particles.push({x,z,msg,color,t:1.25})
 for(let j=0;j<10;j++)particles.push({x,z,dx:Math.random()*2-1,dy:Math.random()*2,color:j%2?color:'#ffe03d',t:.76})
}
const sound=(...args)=>audio.play(...args)
function save(){
 if(!storage||!g)return
 try{writeSave(storage,g)}catch{toast('Save unavailable · Keep this tab open');storage=null}
}
function event(name){try{sdk?.game?.[name]?.()}catch{}}
let lastHappy=-100
function celebrate(){
 if(g.time-lastHappy>50){event('happytime');lastHappy=g.time}
 pop(sim.state.hero.x,sim.state.hero.z,'★','#ffdc27');saveTimer=5
}
function syncAudio(){
 audio.muted=platformMute||advert||document.hidden||!!menu||!g.sfx
 audio.mix()
}
function status(){
 let active=!menu&&!advert
 if(active!==live){event(active?'gameplayStart':'gameplayStop');live=active}
 syncAudio()
 if(!live){keys.clear();pointer=null;save()}
}
async function platform(){
 const embedded=window.self!==window.top
 if(embedded||window.CrazyGames||location.hostname.endsWith('.crazygames.com')||location.hostname==='crazygames.com'){
 try{
 let init=async()=>{
 if(!window.CrazyGames?.SDK)await new Promise((ok,fail)=>{
 let tag=document.createElement('script');tag.src='https://sdk.crazygames.com/crazygames-sdk-v3.js';tag.onload=ok;tag.onerror=fail;document.head.appendChild(tag)
 })
 const lib=window.CrazyGames.SDK;await lib.init();return lib
 }
 sdk=await Promise.race([init(),new Promise((_,fail)=>setTimeout(fail,4500))])
 if(sdk.environment==='disabled'){sdk=null;throw Error('SDK disabled')}
 event('loadingStart')
 platformMute=!!sdk.game.settings?.muteAudio
 sdk.game.addSettingsChangeListener?.(p=>{platformMute=!!p.muteAudio;if(audio)syncAudio()})
 canAds=FULL_LAUNCH&&!!sdk.ad?.requestAd&&!local
 }catch{}
 }
 g=newGame()
 try{
 storage=sdk?sdk.data:local||!embedded?window.localStorage:null
 if(!storage)throw Error()
 g=readSave(storage,toast)
 }catch{storage=null;toast('Playing without saving')}
}
function refresh(s,pads){art.rebuild(s.loc);art.setPads(pads);hitboxes=[];particles=[]}
function resize(){
 w=innerWidth;h=innerHeight;let d=Math.min(devicePixelRatio||1,2)
 fx.width=Math.round(w*d);fx.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)
 scale=Math.max(.74,Math.min(w/1080,h/620));art.resize(w,h)
}
function text(t,x,y,size=16,col='#fff',stroke=true){
 ctx.font=(size*scale)+'px Sunny';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
 if(stroke){ctx.lineWidth=4*scale;ctx.strokeStyle='#462832';ctx.strokeText(t,x,y)}
 ctx.fillStyle=col;ctx.fillText(t,x,y)
}
function plate(x,y,width,height,fill,border='#513330'){
 ctx.beginPath();ctx.roundRect(x-width/2,y-height/2,width,height,height*.39)
 ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=2.6*scale;ctx.strokeStyle=border;ctx.stroke()
}
function circle(x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill()}
function clickArea(x,y,rx,ry,tx,tz){hitboxes.push({x,y,rx,ry,tx,tz})}
function arrow(x0,z0,y0,caption,tx,tz){
 let [x,y]=art.project(x0,z0,y0)
 let sy=scale,ox=x,oy=y
 x=Math.max(52*sy,Math.min(w-52*sy,x));y=Math.max((w<540?196:135)*sy,Math.min(h-77*sy,y-6*sy+Math.sin(time*5)*6*sy))
 clickArea(x,y-23*sy,75*sy,48*sy,tx,tz)
 ctx.save();ctx.translate(x,y);ctx.scale(sy,sy)
 if(Math.abs(ox-x)>5||oy>h)ctx.rotate(Math.atan2(ox-x,oy-y)*-1)
 ctx.beginPath();ctx.moveTo(0,1);for(let [a,b] of [[-21,-21],[-10,-21],[-10,-40],[10,-40],[10,-21],[21,-21]])ctx.lineTo(a,b)
 ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle='#643319';ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#fff8c9';ctx.stroke()
 let gradient=ctx.createLinearGradient(0,-36,0,0);gradient.addColorStop(0,'#fff933');gradient.addColorStop(1,'#ff9513');ctx.fillStyle=gradient;ctx.fill();ctx.restore()
 text(caption,x,y-55*sy,18,'#fff59c')
}

function reaction(c){
 if(c.happy)return 'love'
 if(c.missed)return 'sad'
 if(c.state==='queue'){
 if(c.picked&&c.joy>0)return 'grin'
 if(c.wait>=11)return 'angry'
 if(c.wait>=7)return 'sweat'
 if(c.wait>=3)return 'worry'
 return null
 }
 if(c.state==='shop'&&c.wait>3){
 if(c.wait>=13)return 'angry'
 return c.wait>=8?'sweat':'worry'
 }
 return c.state==='street'||c.state==='enter'||c.state==='shop'?'item':null
}
// Vector faces keep expressions consistent on devices without a color emoji font.
function face(mood){
 const ink='#592f2d',sad=mood==='sad',mad=mood==='angry',happy=mood==='love'||mood==='grin'
 function curve(x,y,cx,cy,ex,ey){
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,ex,ey);ctx.stroke()
 }
 function tear(x,y){
 ctx.fillStyle='#249fe9';ctx.beginPath();ctx.moveTo(x,y-5);ctx.bezierCurveTo(x+10,y+7,x-10,y+7,x,y-5);ctx.fill()
 circle(x-1,y+1,1,'#bdf5ff')
 }
 circle(0,0,13,ink);circle(0,0,11.8,mad?'#ef3b24':'#ffb421');circle(0,-1.4,10.5,mad?'#ff6a3d':'#ffdf46')
 ctx.strokeStyle=ink;ctx.lineCap='round';ctx.lineWidth=1.9
 for(let k of [-1,1]){
 let x=k*4.5
 if(mood==='love'){
 ctx.fillStyle='#e52d55';ctx.beginPath();ctx.moveTo(x,1.4);ctx.bezierCurveTo(x-8,-4,x-2,-8,x,-4.8);ctx.bezierCurveTo(x+2,-8,x+8,-4,x,1.4);ctx.fill()
 }else if(happy||sad)curve(x-2,-1,x,sad?2:-5,x+2,-1)
 else{
 circle(x,-1,1.6,ink)
 curve(x-2*k,mad?-3:-6,x,-4,x+2*k,mad?-6:-4)
 }
 if(sad)tear(k*7,4)
 }
 if(happy){ctx.fillStyle=ink;ctx.beginPath();ctx.arc(0,3,5,0,Math.PI);ctx.fill();circle(0,6,1.9,'#ff786f')}
 else curve(-3.6,6,0,1,3.6,6)
 if(mood==='sweat')tear(9,-8)
 if(mad){ctx.strokeStyle='#ffdf46';ctx.lineWidth=1.8;curve(5,-9,7,-7,9,-9);curve(5,-5,7,-7,9,-5)}
}
function characterTags(s){
 const u=scale,used=[]
 const reserve=(x,y,span,depth)=>{
 const sy=y
 for(let i=0;i<4;i++){
 if(!used.some(r=>Math.abs(r.x-x)<(r.span+span)/2+3*u&&Math.abs(r.y-y)<(depth+r.depth)/2+3*u))break
 y-=depth+3*u
 }
 if(y<53*u)y=sy
 used.push({x,y,span,depth});return y
 }
 for(const a of [s.hero,...s.staff]){
 let [x,y]=art.project(a.x,a.z,2.56+.28*(a.count||0))
 if(x<0||x>w)continue
 let label=['Me','Cashier','Helper'][a.style],width=[43,76,70][a.style]*u
 let color=['#ce3331','#2763be','#a8540b'][a.style]
 let edge=Math.max(52*u,$('header').getBoundingClientRect().bottom+15*u)
 const top=Math.max(edge,y-11*u)
 y=reserve(x,top,width,22*u)
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-6*u,y+9*u);ctx.lineTo(x,y+17*u);ctx.lineTo(x+6*u,y+9*u);ctx.fill()
 plate(x,y,width,22*u,color,'#fff6da')
 text(label,x,y,15,'white',false)
 }
 for(let c of s.customers){
 if(c.vip&&!c.missed){
 let [vx,vy]=art.project(c.x,c.z,3.45)
 if(vx>=0&&vx<=w){
 let edge=Math.max(52*u,$('header').getBoundingClientRect().bottom+15*u)
 vy=reserve(vx,Math.max(edge,vy-8*u),58*u,21*u)
 ctx.fillStyle='#d97706';ctx.beginPath();ctx.moveTo(vx-6*u,vy+9*u);ctx.lineTo(vx,vy+16*u);ctx.lineTo(vx+6*u,vy+9*u);ctx.fill()
 plate(vx,vy,58*u,21*u,'#fbbf24','#78350f')
 text('★ VIP',vx,vy,13,'#451a03',false)
 }
 }
 let mood=reaction(c)
 if(!mood)continue
 let [x,y]=art.project(c.x,c.z,c.vip?3.27:2.84);x+=17*u;y-=2*u
 if(x<0||x>w)continue
 const width=(c.vip&&mood==='item'?58:36)*u
 y=reserve(x,y,width,32*u)
 circle(x-10*u,y+15*u,4*u,'white');plate(x,y,width,32*u,'#fffdf3',c.vip?'#c77d16':'#513330')
 ctx.save();ctx.translate(x,y);ctx.scale(u,u)
 if(mood!=='item')face(mood)
 else{
 if(c.vip){text('×3',12,0,14/u,'#814407',false);ctx.translate(-11,0)}
 const kind=art.product(s.loc,c.type)
 if(kind>=7){
 ctx.font='19px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(art.symbols[kind],0,0)
 }
 else if(!c.type){circle(0,1,8,'#f5322f');circle(2,-7,3,'#71b424')}
 else if(c.type===1){ctx.beginPath();ctx.arc(-2,-4,10,0,2.2);ctx.strokeStyle='#ffbf00';ctx.lineWidth=6;ctx.stroke()}
 else if(c.type===2){ctx.fillStyle='#50b6ec';ctx.fillRect(-6,-9,12,18);ctx.fillStyle='white';ctx.fillRect(-6,-4,12,6)}
 else if(c.type===4){circle(0,1,9,'#ff860b');circle(-3,-2,2,'#ffe299');circle(3,-8,3,'#54ae34')}
 else if(c.type===5){
 for(let k=0;k<3;k++)for(let j=0;j<3-k;j++)circle((j-(2-k)*.5)*6,-4+6*k,3.8,(k+j)%2?'#7430c6':'#a344de')
 circle(2,-9,2.8,'#54ae34')
 }
 else if(c.type===6){
 circle(0,0,10,'#109f5a')
 ctx.strokeStyle='#a4e24a';ctx.lineWidth=2
 for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(k*3,-8);ctx.quadraticCurveTo(k*9,0,k*3,8);ctx.stroke()}
 }
 else{circle(0,0,8,'#d88a34');circle(-6,0,5,'#e79639');circle(6,0,5,'#e79639')}
 }
 ctx.restore()
 }
}
function bubbles(dt){
 ctx.clearRect(0,0,w,h)
 let s=sim.state,a=s.hero,u=scale;hitboxes=[]
 const {xs,zs,displays,bank,side}=art.layouts[s.loc]
 for(const [px,pz,py,rx,ry] of [[-10.1,art.vanZ(s.delivery),1.24,50,70],[-7.05*side,2.88,.69,34,34]]){
 let [x,y]=art.project(px,pz,py)
 hitboxes.push({x,y,rx:rx*u,ry:ry*u,info:true})
 }
 for(let i=0;i<s.kiosks;i++){
 const [x,y]=art.project((i?4.95:-4.95)*side,6.19,1.12)
 hitboxes.push({x,y,rx:58*u,ry:44*u,info:'stands'})
 }
 for(let i=0;i<s.depts;i++){
 let [x,y]=art.project(xs[i],art.stockZ,1)
 clickArea(x,y,63*u,58*u,xs[i],-2.32)
 ;[x,y]=art.project(displays[i],zs[i],1.15)
 clickArea(x,y,65*u,59*u,displays[i],zs[i]-1.22)
 let [bx,by]=art.project(displays[i],zs[i]+.83,.05)
 plate(bx,by,49*u,23*u,s.stock[i]?'#51342d':'#bf3828')
 text(s.stock[i]+'/10',bx,by,15,'#fffcd4',false)
 }
 for(let p of sim.pads){
 let [x,y]=art.project(p.x,p.z,.12)
 clickArea(x,p.id===2?y-18*u:y,52*u,p.id===2?48*u:55*u,p.x,p.z)
 const py=y+(p.id===2?-31:27)*u
 text(p.label,x,y-(p.id===2?55:34)*u,16,'#fff')
 plate(x,py,66*u,24*u,g.cash>=p.price?'#19883f':'#533f38')
 text('$'+p.price,x,py,16,'#fff6ad',false)
 if(sim.hold===p&&sim.progress){
 ctx.beginPath();ctx.arc(x,y,32*u,-Math.PI/2,TAU*sim.progress/1.05-Math.PI/2);ctx.lineWidth=6*u;ctx.strokeStyle='#fff022';ctx.stroke()
 }
 }
 let [tx,ty]=art.project(3.6*side,2.95,1.05)
 clickArea(tx,ty,58*u,46*u,3.6*side,1.79)
 let [cx,cy]=art.project(...bank,.47)
 clickArea(cx,cy,53*u,54*u,...bank)
 if(s.due)text('$'+s.due,cx,cy-29*u,19,'#9bff76')
 characterTags(s)
 let target=sim.action
 if(target){
 const [x,y]=art.project(target.x,target.z)
 ctx.beginPath();ctx.ellipse(x,y,16*u,10*u,0,0,TAU);ctx.lineWidth=3*u;ctx.strokeStyle='white';ctx.stroke()
 }
 let hint=''
 if(a.count){
 arrow(displays[a.type],zs[a.type],1.62,'Stock here',displays[a.type],zs[a.type]-1.22)
 hint=(s.guide<2?'Step 2/4 · ':'')+art.itemName(s.loc,a.type)+'   '+a.count+' / '+(4+g.up[1])
 }else if(s.guide<2){
 arrow(xs[0]-1.4*side,art.stockZ+.62,1.05,'Pick up',xs[0],-2.32)
 hint=s.loc>=3?'Pick up '+art.itemName(s.loc,0).toLowerCase()+' at the back':'Step 1/4 · '+(w<600?'Tap the apples or drag to walk':'Click the apple crate or move with WASD')
 }else if(s.due&&(s.guide===2||s.due>90)){
 arrow(...bank,1.21,'Collect',...bank);hint=(s.guide===2?'Step 4/4 · ':'')+'Walk over the cash'
 }else if(s.guide===2){
 if(!has(s,1)&&s.customers.some(c=>c.state==='queue')&&Math.hypot(a.x-3.6*side,a.z-1.79)>=1.63&&Math.hypot(a.x-bank[0],a.z-bank[1])>=1.1){
 arrow(3.6*side,1.79,1.4,'Checkout',3.6*side,1.79);hint='Step 3/4 · Stand at checkout to ring up'
 }else hint='Step 3/4 · Your first sale is coming'
 }else if(sim.hold)hint=sim.hold.price>g.cash?'Need $'+(sim.hold.price-g.cash)+' more':'Stay on the pad to buy'
 else if(g.rush)hint='Rush Hour · double sales!'
 else if(s.delivery>=5&&s.delivery<9)hint='Van delivery · '+art.names[s.special]
 else if(s.depts===1)hint=s.loc===0?'Next · Stand on the green banana pad':'Open '+art.department(s.loc,1)+' on the green pad'
 else if(s.kiosks===0&&g.cash>=standCost(s,0))hint='Open a juice stand in Shops'
 else if(s.kiosks===1&&s.depts>=3&&g.cash>=standCost(s,1))hint='Open a gelato cart in Shops'
 else if(!s.order&&s.orders===0&&s.guide>=3)hint='Tap Missions to start a 60s order'
 else hint=art.places[g.loc]+'  ·  '+s.sales+' sales'
 set('#guide',hint)
 for(let p of particles){
 p.t-=dt;if(p.t<=0)continue
 let [x,y]=art.project(p.x,p.z,1.8);ctx.globalAlpha=Math.min(1,p.t*3)
 if(p.msg)text(p.msg,x,y-(1.25-p.t)*54*u,22,p.color)
 else circle(x+p.dx*(.76-p.t)*90*u,y-p.dy*50*u*(.76-p.t)+18*u*(.76-p.t)**2,4*u,p.color)
 }
 particles=particles.filter(p=>p.t>0);ctx.globalAlpha=1
 if(pointer?.drag){
 circle(pointer.sx,pointer.sy,46,'#432d3266');circle(pointer.sx+pointer.dx*32,pointer.sy+pointer.dz*32,20,'#fffbeedb')
 }
}
function set(id,msg){let el=$(id);if(el.textContent!==String(msg))el.textContent=msg}
function hud(){
 set('#money','$'+(w<540&&g.cash>=100000?Math.floor(g.cash/1000)+'k':g.cash));set('#gems',g.gems);set('#level',g.level)
 let q=job(g)
 const s=sim.state,order=s.order
 const task=g.quest>=12?missions(s).find((m,i)=>!(s.stars&(1<<i))):null
 set('#missionTitle',order?'Express · '+Math.ceil(order.left)+'s':art.places[s.loc]+' · Missions')
 set('#objective',order?art.itemName(s.loc,order.item)+'  '+order.done+'/'+order.goal:task?task[0].replace('Complete express orders','Express orders').replace('Sales without a walkout','Sales streak')+'  '+task[1]+'/'+task[2]:q.title+(q.goal>1?'  '+q.value+'/'+q.goal:''))
 $('#stands').classList.toggle('ready',s.kiosks<2&&s.depts>=2+s.kiosks&&g.cash>=standCost(s,s.kiosks))
 $('#bar i').style.width=Math.min(100,g.xp/need(g)*100)+'%'
 set('#rushText',g.rush?'2×  '+Math.ceil(g.rush)+'s':'2× Rush')
 $('#rush').disabled=!!g.rush
 for(let key of ['music','sfx']){
 let b=$('#'+key),active=g[key]&&g.sfx&&!platformMute
 if(b.getAttribute('aria-pressed')!==String(active)){b.innerHTML=icon(key,active);b.setAttribute('aria-pressed',active)}
 }
}

function postcard(i){
 if(i>=3){
 const t=art.themes[i],hex=n=>'#'+n.toString(16).padStart(6,'0')
 const mark=['🏔️','🌵','🌸','🏝️','🌆','🌾','🪐'][i-3]
 return '<svg viewBox="0 0 96 66" aria-hidden="true"><rect width="96" height="66" fill="'+hex(t[0])+'"/><circle cx="77" cy="16" r="10" fill="#ffe787"/><path d="M0 44Q22 28 47 43T96 34V66H0Z" fill="'+hex(t[1])+'"/><path d="M0 53Q42 39 96 57V66H0Z" fill="'+hex(t[2])+'"/><text x="44" y="52" text-anchor="middle" font-size="44" font-family="Segoe UI Emoji,Apple Color Emoji,Noto Color Emoji,sans-serif">'+mark+'</text></svg>'
 }
 const pictures=[
 '<path fill="#83c84b" d="M0 41Q21 25 47 36T96 31V66H0Z"/><path fill="#57bcec" d="M50 38Q24 45 51 50T22 66H60Q82 54 55 49T57 38Z"/><g fill="#26984e"><circle cx="15" cy="35" r="14"/><circle cx="77" cy="38" r="17"/></g><path stroke="#774123" stroke-width="5" d="M15 36v18m62-16v18"/><g fill="#ff5840"><circle cx="11" cy="30" r="3"/><circle cx="20" cy="36" r="3"/><circle cx="71" cy="36" r="4"/><circle cx="83" cy="40" r="3"/></g>',
 '<path fill="#19bde0" d="M0 30H96V66H0Z"/><path fill="#fff2b4" d="M0 39Q33 36 54 51L96 59V66H0Z"/><path d="M22 57Q21 35 33 21" stroke="#ae6235" stroke-width="6" fill="none"/><path fill="#008866" d="M32 21Q9 8 2 30Q16 23 28 25Q10 29 11 42Q24 30 33 25Q43 28 53 38Q55 24 40 21L61 19Q49 6 36 18Q22-2 13 9Z"/><path stroke="white" stroke-width="2" d="M66 37h18m-26 6h9m7 5h14"/>',
 '<path fill="#9b5966" d="M0 45L33 8L54 35L72 17L96 44V66H0Z"/><path fill="#ffeeda" d="M21 21L33 8L46 25L33 20L29 25Z"/><path fill="#ffbd42" d="M0 39Q47 55 96 32V66H0Z"/><g fill="#d43b26"><path d="M69 4L88 42H50Z"/><path d="M18 18L35 51H1Z"/></g><path stroke="#7e3030" stroke-width="5" d="M69 37V54M18 46V60"/>'
 ]
 return '<svg viewBox="0 0 96 66" aria-hidden="true"><rect width="96" height="66" fill="'+['#a7e9fc','#76dbff','#ffa575'][i]+'"/><circle cx="73" cy="15" r="10" fill="#ffeb86"/>'+pictures[i]+'</svg>'
}
function diamondGuide(){
 const s=sim.state,eta=Math.ceil(s.delivery<5?5-s.delivery:35-s.delivery)
 let spots=''
 for(let i=0;i<6;i++)spots+='<span class="'+(i<g.stamp?'filled':'')+'">'+icon('gem')+'</span>'
 return '<h2>'+icon('gem')+' '+g.gems+' diamond'+(g.gems===1?'':'s')+'</h2>'+
 '<p>Diamonds are optional. Every shop and upgrade uses cash.</p>'+
 '<div class="punch"><span class="label">Van rewards</span><div class="stamps">'+spots+'</div>'+
 '<div>'+g.stamp+' / 6 sales · Earn 1 diamond</div>'+
 '<p>The van stocks the side stand automatically. Each special sold at checkout counts.</p>'+
 '<small>'+art.names[s.special]+' · '+s.remaining+' left<br>'+art.names[4+(s.special-3)%3]+' in '+eta+'s of play</small></div>'+
 '<p>Finish an objective for 1 diamond. Collect VIP payments for 2. Serve 30 shoppers today for 5.</p>'
}
const tutSteps=[
 ['🍎','Pick Up Produce','Walk to the back-wall crates using click/tap, drag, or WASD / Arrow keys to pick up crates.'],
 ['🧺','Stock the Stands','Carry crates to the matching display stand (0/10) so shoppers can fill their carts.'],
 ['🧾','Ring Up Shoppers','After taking items, shoppers wait at Checkout and get angry if left waiting! Stand by the register or cash mat to scan them.'],
 ['💵','Collect Cash & Hire Staff','Walk onto the green $ mat to collect bills. Stand on green + pads to unlock Bananas, Dairy, Bakery, and hire a Cashier & Stocker.'],
 ['🥤','Shops & Missions','Open Shops to add juice and gelato stalls. Keep their ingredients stocked. Tap Missions to accept a 60-second order and earn stars at each market.'],
 ['👑','Van Specials, VIPs & Branches','Serve van fruits (6 sales = 1 diamond), look for ★ VIP shoppers (5× price, +2 diamonds), use 2× Rush, and open all 10 markets!']
]
function open(id=''){
 menu=id;$('#overlay').hidden=!id;status();hud()
 if(!id)return
 $('#panel').scrollTop=0
 const first=g.stores[0]
 const hasSave=g.sales>0||g.stocked>0||g.stores.length>1||g.level>1||g.up.some(Boolean)||
   first.depts>1||first.staff.length>0||first.hero.count>0||first.order||g.free>0||g.rush>0
 let html='',q=job(g)
 const btn=(label,key,disabled=false,style='')=>'<button class="'+style+'" data-act="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 if(id==='home'){
 html='<h2>🛒 Abhi Mart</h2><p>'+(hasSave?'Level '+g.level+' · $'+g.cash+' · '+art.places[g.loc]:'Stock shelves and serve shoppers across 10 markets. Can you earn all 30 stars?')+'</p>'+
 btn(hasSave?'Continue Game':'Start Game','play',false,'action')+
 btn('How to Play · Step by Step','tut')+
 (hasSave?btn('New Game','resetAsk'):'')+
 '<p><small>'+(storage?'Progress auto-saved':'Saving unavailable')+'</small></p>'
 $('#panel').innerHTML=html;return
 }else if(id==='tutorial'){
 const [ico,title,desc]=tutSteps[tutStep]
 html='<h2>How to Play</h2><div class="tut-card"><span class="step-pill">Step '+(tutStep+1)+' of '+tutSteps.length+'</span><div class="tut-icon">'+ico+'</div><strong>'+title+'</strong><p>'+desc+'</p></div>'+
 '<div class="row split">'+btn('Previous','tutPrev',tutStep===0)+(tutStep<tutSteps.length-1?btn('Next','tutNext',false,'action'):btn('Start Playing','play',false,'action'))+'</div>'+
 btn(tutBack==='pause'?'Back to Pause':'Back to Menu','tutExit')
 $('#panel').innerHTML=html;return
 }else if(id==='victory'){
 const ranks=g.up.reduce((a,b)=>a+b,0)
 html='<h2>🏆 Market Empire Complete!</h2><div class="tut-card"><span class="step-pill">All 10 Markets Complete</span><div class="tut-icon">🛒</div><strong>All 60 shops open · '+g.stores.reduce((n,s)=>n+stars(s),0)+' / 30 stars!</strong><p>Level '+g.level+' · '+g.sales+' sales · $'+g.earned+' earned<br>'+g.gems+' diamonds · Upgrades '+ranks+' / 24</p></div>'+
 btn('Continue Endless Mode','back',false,'action')+
 btn('New Game','resetAsk')+
 btn('Exit to Menu','exit')
 $('#panel').innerHTML=html;return
 }else if(id==='reset'){
 html='<h2>Start New Game?</h2><p>This will reset your current shops, cash, and level back to Level 1.</p>'+
 '<div class="row split">'+btn('Cancel','resetNo')+btn('Reset Shop','resetYes',false,'danger')+'</div>'
 $('#panel').innerHTML=html;return
 }else if(id==='diamonds'){
 html=diamondGuide()+btn('See objectives','goals')
 }else if(id==='up'){
 html='<h2>Store upgrades</h2><p>$'+g.cash+' available · Applies to all locations</p>'
 upnames.forEach((n,i)=>{
 let cost=upgradePrice(g,i),k=g.up[i],max=k>=6
 let stats=['+'+Math.round(k*9.68)+'% walking speed',(4+k)+' boxes per trip','+'+(k*16)+'% per item','Rank '+k+' · Cashier and stocker']
 html+=btn('<span>'+n+'<small>'+stats[i]+'</small></span><span>'+(max?'Max':'$'+cost)+'</span>','buy'+i,max||cost>g.cash,'item')
 })
 }else if(id==='stands'){
 const s=sim.state
 html='<h2>Street shops</h2><p>'+art.places[s.loc]+' · $'+g.cash+' available</p><div class="tut-card">Shoppers stop here on their way in. Each order uses one item from the matching shelf and pays at checkout.</div>'
 for(let j=0;j<2;j++){
 const price=standCost(s,j),owned=j<s.kiosks,ingredient=art.itemName(s.loc,j)
 const need=s.kiosks<j?'Open Juice first':s.depts<j+2?'Open '+art.department(s.loc,j+1)+' first':''
 html+=btn('<span>'+art.symbols[7+j]+' '+art.names[7+j]+'<small>'+ingredient+' · '+s.stock[j]+' in stock</small><small>'+(owned?s.sold[7+j]+' sales':need||'Ready to open')+'</small></span><b>'+(owned?'Open':'$'+price)+'</b>','stand'+j,owned||!!need||g.cash<price,'item branch'+(owned?' current':''))
 }
 html+='<p>Complete all 10 markets by opening all 6 shops and hiring both workers in each.</p>'
 }else if(id==='map'){
 html='<h2>Your markets</h2><p>'+g.stores.length+' / 10 markets · ★ '+g.stores.reduce((n,s)=>n+stars(s),0)+' / 30 · $'+g.cash+' available</p><div class="atlas">'
 art.places.forEach((n,i)=>{
 let s=g.stores[i],locked=!s&&(!g.stores[i-1]||g.cash<branch[i])
 const status=i===g.loc?'Here':s?'Visit':'$'+branch[i]
 let detail=s?(s.depts+s.kiosks)+'/6 shops · '+s.staff.length+'/2 staff':!g.stores[i-1]?'Open '+art.places[i-1]+' first':'+'+(i*46)+'% per sale'
 html+=btn(postcard(i)+'<span>'+n+'<small>'+detail+'</small><small>'+(s?'★ '+stars(s)+'/3 · '+s.sales+' sales':art.itemName(i,0)+' · '+art.itemName(i,3))+'</small></span><b>'+status+'</b>','go'+i,locked||g.loc===i,'item branch'+(g.loc===i?' current':''))
 })
 html+='</div><p>Only the selected market runs. Open all shops and hire both workers in every market to win.</p>'
 }else if(id==='goal'){
 const s=sim.state,a=s.order||offer(s)
 html='<h2>Market goals</h2><div class="mission"><strong>'+art.places[s.loc]+' · '+stars(s)+' / 3 ★</strong>'
 missions(s).forEach(([title,value,goal],i)=>{
 const done=s.stars&(1<<i)
 html+='<div class="task"><span>'+(done?'★ ':'☆ ')+title+'</span><b>'+(done?'Done':Math.min(value,goal)+' / '+goal)+'</b></div>'
 })
 html+='<small>Each star adds 5% to local sale prices, $'+75*(s.loc+1)+' and 1 diamond. A missed shopper breaks a streak.</small></div>'
 html+='<div class="punch"><b>Express order · '+Math.ceil(a.left)+'s</b><p>Sell '+a.goal+' × '+art.itemName(s.loc,a.item)+' at checkout for $'+a.bonus+' and 1 diamond.</p>'
 html+=s.order?'<strong>'+a.done+' / '+a.goal+' sold · Timer runs in this shop</strong>':btn('Start order · Free retry','startOrder',false,'action gold')
 html+='<small>'+(g.daily.delivered?'Daily order complete · +2 bonus diamonds':'Today in '+art.places[g.daily.featured]+' · +2 diamonds on your first order')+'</small></div><p>'+q.title+' · '+q.value+' / '+q.goal+' · $'+q.bonus+' + 1 diamond</p><p>Daily sales  '+Math.min(30,g.daily.sales)+' / 30 · '+(g.daily.done?'5 diamonds earned':'Earn 5 diamonds')+'</p>'
 }else if(id==='rush'){
 html='<h2>Rush Hour</h2><p>Double prices and faster shoppers for 60 seconds. You also earn a rush every five levels.</p>'
 if(!canAds)html+=btn(g.free?'Free again in '+Math.ceil(g.free)+'s':'Start free rush','free',!!g.free,'action gold')
 else html+=btn('Watch ad for 60s rush','watch',false,'action gold')
 html+=btn('Use 3 diamonds · You have '+g.gems,'spend',g.gems<3)
 if(g.gems<3)html+='<p>Keep playing for free. Van sales earn diamonds and the cooldown counts down while you play.</p>'+btn('Earn diamonds · '+g.stamp+' / 6 van sales','earn')
 }else{
 html='<h2>Store paused</h2><p>'+(storage?'Progress saved':'Saving unavailable')+' · Level '+g.level+'</p>'+
 btn('Resume','back',false,'action')+
 btn('How to Play · Step by Step','tut')+
 (g.won?btn('🏆 Empire Trophy','trophy'):'')+
 btn('New Game','resetAsk')+
 btn('Exit to Menu','exit',false,'danger')
 $('#panel').innerHTML=html;return
 }
 $('#panel').innerHTML=html+btn('Back to shop','back',false,'action')
}
function rush(){
 g.rush=60;open();sound('unlock');toast('Rush Hour!   2× sales');save()
}
function watch(){
 if(advert||!canAds)return
 advert=true;open()
 let done=false
 const finish=(ok,e)=>{
 if(done)return;done=true;clearTimeout(timeout);advert=false
 if(ok)rush()
 else{if(e?.code==='adsDisabled')canAds=false;status();toast('Ad unavailable · No boost used')}
 }
 const timeout=setTimeout(()=>finish(false),15000)
 try{sdk.ad.requestAd('rewarded',{adStarted:()=>clearTimeout(timeout),adFinished:()=>finish(true),adError:e=>finish(false,e)})}catch(e){finish(false,e)}
}
function bind(){
 document.addEventListener('pointerdown',()=>audio.unlock(),true)
 for(let id of ['goal','up','map','pause','rush','diamonds','stands'])$('#'+id).onclick=()=>{if(live){sound('click');open(id)}}
 for(let id of ['sfx','music'])$('#'+id).onclick=()=>{
 if(platformMute)return toast('Sound is muted by CrazyGames')
 if(id==='music'&&!g.sfx){g.sfx=true;g.music=true}
 else g[id]=!g[id]
 syncAudio();hud();save();sound('click')
 }
 $('#panel').onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 let id=b.dataset.act,i=Number(id.at(-1))
 if(id.startsWith('buy')){
 let price=upgradePrice(g,i)
 if(g.cash>=price&&g.up[i]<6){g.cash-=price;g.up[i]++;open('up')}
 }else if(id==='play')open()
 else if(id==='tut'){tutBack=menu==='pause'?'pause':'home';tutStep=0;open('tutorial')}
 else if(id==='tutPrev'){tutStep=Math.max(0,tutStep-1);open('tutorial')}
 else if(id==='tutNext'){tutStep=Math.min(tutSteps.length-1,tutStep+1);open('tutorial')}
 else if(id==='tutExit')open(tutBack)
 else if(id==='exit'){save();open('home')}
 else if(id==='trophy'){open('victory')}
 else if(id==='resetAsk'){tutBack=['pause','victory'].includes(menu)?menu:'home';open('reset')}
 else if(id==='resetNo')open(tutBack)
 else if(id==='resetYes'){
 const keep={music:g.music,sfx:g.sfx}
 g=Object.assign(newGame(),keep)
 sim=createSim(g,{refresh,toast,sound,celebrate,pop})
 art.draw(sim.state,time,0);bubbles(0);save();open()
 toast('Fresh shop started!')
 }
 else if(id==='earn')open('diamonds')
 else if(id==='goals')open('goal')
 else if(id==='startOrder'){if(sim.startOrder()){open();save()}}
 else if(id.startsWith('stand')){if(sim.openStand(i)){open();save()}}
 else if(id.startsWith('go')){sim.travel(i);open();save()}
 else if(id==='watch')watch()
 else if(id==='free'&&!g.free&&!canAds){g.free=300;rush()}
 else if(id==='spend'&&g.gems>=3){g.gems-=3;rush()}
 else open()
 sound('click')
 }
 view.onpointerdown=e=>{
 if(!live||pointer||e.button!==0)return
 pointer={id:e.pointerId,sx:e.clientX,sy:e.clientY,dx:0,dz:0};view.setPointerCapture(e.pointerId)
 }
 view.onpointermove=e=>{
 if(pointer?.id!==e.pointerId)return
 let x=e.clientX-pointer.sx,y=e.clientY-pointer.sy,m=Math.hypot(x,y)
 if(m>9)pointer.drag=true
 pointer.dx=x/Math.max(33,m);pointer.dz=y/Math.max(33,m)
 }
 view.onpointerup=e=>{
 if(pointer?.id!==e.pointerId)return
 let {sx,sy,drag}=pointer;pointer=null
 if(drag)return
 let hit=hitboxes.slice().reverse().find(o=>Math.abs(sx-o.x)<o.rx&&Math.abs(sy-o.y)<o.ry)
 if(hit?.info){open(hit.info===true?'diamonds':hit.info);return}
 if(hit)sim.target(hit.tx,hit.tz);else sim.target(...art.ground(sx,sy))
 }
 view.onpointercancel=()=>pointer=null
 view.oncontextmenu=e=>e.preventDefault()
 addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 audio.unlock()
 if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat&&!advert&&menu!=='home'){
  if(menu==='reset'||menu==='tutorial')open(tutBack)
  else open(menu?'':'pause')
 }
 if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();if(live)keys.add(e.code)}
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{pointer=null;keys.clear()})
 document.addEventListener('visibilitychange',()=>{syncAudio();if(document.hidden)save()})
 addEventListener('pagehide',save)
 addEventListener('resize',resize)
 view.addEventListener('webglcontextlost',e=>{e.preventDefault();save();open('pause')})
}
let last=0
function frame(t){
 let dt=Math.min(.15,(t-last)/1000||0);last=t
 if(!document.hidden&&live){
 time+=dt;saveTimer+=dt
 const k=(a,b)=>Number(keys.has(a)||keys.has('Arrow'+b))
 let x=k('KeyD','Right')-k('KeyA','Left'),z=k('KeyS','Down')-k('KeyW','Up')
 if(pointer?.drag){x=pointer.dx;z=pointer.dz}
 for(let left=dt;left>0;left-=1/30)sim.tick(Math.min(1/30,left),x,z)
 if(saveTimer>=5){saveTimer=0;save()}
 audio.update();art.draw(sim.state,time,dt);bubbles(dt);hud()
 if(!g.won&&isComplete(g)){g.won=true;celebrate();sound('vip');save();open('victory')}
 }
 requestAnimationFrame(frame)
}
async function start(){
 await Promise.all([platform(),document.fonts.load('20px Sunny')])
 art.setup();resize()
 audio=new SoundEngine(g)
  sim=createSim(g,{refresh,toast,sound,celebrate,pop})
 art.draw(sim.state,0,0);bubbles(0)
 bind();event('loadingStop');open('home');$('#boot').hidden=true
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);set('#boot',/webgl/i.test(e.message)?'WebGL 2 is unavailable. Check browser graphics settings and reload.':'The shop could not open. Reload to try again.')})
