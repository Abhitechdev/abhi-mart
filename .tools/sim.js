import {layouts,stockZ,names,places,cos,sin,department,itemName} from './art.js'
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),D=(a,x,z)=>Math.hypot(a.x-x,a.z-z)
const day=()=>new Date().toISOString().slice(0,10)
export function newDaily(count){
 const today=day()
 return {day:today,sales:0,done:false,featured:Math.floor(Date.parse(today)/86400000)%count,delivered:false}
}
export const cost=[[0,50,400,950],[0,200,1400,3200],[0,450,3000,7000],...Array.from({length:7},(_,i)=>[0,550+i*95,3400+i*610,7500+i*920])],staffCost=[[150,280],[500,900],[1000,1800],...Array.from({length:7},(_,i)=>[1150+i*175,2100+i*245])],branch=[0,3500,10000,14500,19000,23500,28500,34000,40000,47500],upnames=['Move speed','Carry capacity','Sale value','Staff speed']
export function store(loc=0){
 return {loc,depts:1,stock:[5,0,0,0],supply:[10,10,10,10],delivery:5,special:4+loc%3,remaining:6,kiosks:0,stars:0,sold:Array(9).fill(0),orders:0,order:null,streak:0,best:0,vips:0,nextOrder:0,due:0,tips:0,scan:0,
 hero:{style:0,x:loc===2?0:-2.76*layouts[loc].side,z:-1.51,face:.52,count:0,type:0},staff:[],customers:[],spawn:1,guide:0,serial:0,vip:180,sales:0}
}
export function newGame(){
 return {version:3,loc:0,stores:[store()],cash:60,gems:0,stamp:0,xp:0,level:1,sales:0,stocked:0,earned:0,quest:0,up:[0,0,0,0],music:true,sfx:true,rush:0,free:0,won:false,daily:newDaily(1),time:0}
}
export const need=g=>100+g.level*50
export const upgradePrice=(g,i)=>Math.round([40,60,95,120][i]*1.78**g.up[i]/5)*5
export const has=(s,id)=>s.staff.some(a=>a.style===id)
export const isComplete=g=>g.stores.length===places.length&&g.stores.every(s=>s.depts===4&&s.kiosks===2&&has(s,1)&&has(s,2))
export const standCost=(s,i)=>i===0?240+s.loc*220:750+s.loc*410
export function missions(s){
 const i=s.loc,t=s.sold
 const sideGoals=[
 ['Sell van fruit',t[4]+t[5]+t[6],4],['Sales without a walkout',s.best,15],['Serve a VIP',s.vips,1],
 ['Sell cocoa',t[2],8],['Sell cookies',t[3],6],['Sales without a walkout',s.best,25],
 ['Sell van fruit',t[4]+t[5]+t[6],10],['Serve VIPs',s.vips,2],['Sell cheese',t[2],12],['Sell cake',t[3],15]
 ]
 return [['Sell '+itemName(i,0).toLowerCase(),t[0],6+i],sideGoals[i],['Complete express orders',s.orders,1+Math.floor(i/4)]]
}
export const stars=s=>Number(!!(s.stars&1))+Number(!!(s.stars&2))+Number(!!(s.stars&4))
export function offer(s){
 const item=(s.orders+s.loc)%s.depts
 return {item,goal:4+Math.min(3,Math.floor(s.orders/2)),left:60,done:0,bonus:130+110*s.loc+Math.min(200,s.orders*20)}
}
export function padsFor(s){
 const {displays,zs,side}=layouts[s.loc],c=cost[s.loc],sc=staffCost[s.loc]
 const list=[]
 if(s.depts<4)list.push({x:displays[s.depts],z:zs[s.depts],label:department(s.loc,s.depts),price:c[s.depts],id:0})
 if(!has(s,1))list.push({x:6.74*side,z:.09,label:'Cashier',price:sc[0],id:1})
 if(!has(s,2))list.push({x:-6.42*side,z:1.02,label:'Stocker',price:sc[1],id:2})
 return list
}
export function job(g){
 const units=g.stores,departments=Math.max(...units.map(s=>s.depts))
 let jobs=[
 ['Stock 5 items',g.stocked,5],['Collect $80',g.earned,80],['Open aisle 2',departments-1,1],
 ['Hire a cashier',+units.some(s=>has(s,1)),1],['Serve 25 shoppers',g.sales,25],
 ['Hire a stocker',+units.some(s=>has(s,2)),1],['Open aisle 3',departments-2,1],
 ['Make 75 sales',g.sales,75],['Open aisle 4',departments-3,1],['Open Palm Bay',units.length-1,1],
 ['Make 200 sales',g.sales,200],['Open Maple Hill',units.length-2,1]]
 let [title,value,goal]=jobs[g.quest]||['Serve '+(300+100*(g.quest-jobs.length))+' shoppers',g.sales,300+100*(g.quest-jobs.length)]
 return {title,value:clamp(value,0,goal),goal,bonus:Math.min(180,20+g.quest*10)}
}
function shopper(s,vip=false){
 // Rotate through all open counters. Reserve the van item when a shopper
 // arrives so a new delivery can't change the order already in their cart.
 let type
 if(vip){
 type=0
 for(let i=1;i<s.depts;i++)if(s.stock[i]>s.stock[type])type=i
 }else{
 if(s.order&&s.serial%3!==1)type=s.order.item
 else for(let tries=0;tries<4;tries++){
 const next=s.nextOrder
 s.nextOrder=(next+1)%(s.depts+1+s.kiosks)
 if(next<s.depts){type=next;break}
 if(next===s.depts){
 if(s.remaining){type=s.special;s.remaining--;break}
 }else{
 const ingredient=next-s.depts-1
 if(ingredient<s.kiosks&&s.stock[ingredient]>0){s.stock[ingredient]--;type=7+ingredient;break}
 }
 }
 type??=0
 }
 const street=type>=7
 s.customers.push({x:(street?(type===7?-4.95:4.95):-1.4)*layouts[s.loc].side,z:street?8.2:6.64,style:3+s.serial++%6,vip,type,state:street?'street':'enter',wait:0,picked:false,face:Math.PI})
}
function blocks(s){
 const {xs,displays,zs,side,till}=layouts[s.loc]
 return [[...till,1.51,1.01],[-7.05*side,2.88,.98,1.12],...xs.map(x=>[x,stockZ,1.36,.94]),...displays.slice(0,s.depts).map((x,i)=>[x,zs[i],1.33,.94])]
}
const clear=(walls,x,z)=>walls.every(([u,v,w,h])=>Math.abs(u-x)>=w||Math.abs(v-z)>=h)
function visible(a,b,walls){
 let n=Math.ceil(D(a,b.x,b.z)*9)
 for(let i=1;i<n;i++)if(!clear(walls,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
// Visibility graph around expanded rectangular fixtures. Recompute only for a changed destination.
function route(a,end,walls){
 if(visible(a,end,walls))return [end]
 let nodes=[a,end]
 for(let [x,z,w,h] of walls)for(let i of [-1,1])for(let j of [-1,1]){
 let u=x+i*(w+.065),v=z+j*(h+.065)
 if(Math.abs(u)<7.62&&Math.abs(v)<4.7&&clear(walls,u,v))nodes.push({x:u,z:v})
 }
 let costs=nodes.map(()=>Infinity),prev=[],seen=new Set()
 costs[0]=0
 while(true){
 let u=-1,min=Infinity
 for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&costs[i]<min){u=i;min=costs[i]}
 if(u===-1)return []
 if(u===1)break
 seen.add(u)
 for(let i=1;i<nodes.length;i++){
 if(seen.has(i))continue
 let price=min+D(nodes[i],nodes[u].x,nodes[u].z)
 if(price<costs[i]&&visible(nodes[u],nodes[i],walls)){prev[i]=u;costs[i]=price}
 }
 }
 let p=[];for(let u=1;u;u=prev[u])p.unshift(nodes[u])
 return p
}
function go(a,x,z,speed,dt,walls){
 if(!a.path||a.tx!==x||a.tz!==z){
 a.path=route(a,{x,z},walls);a.tx=x;a.tz=z
 }
 let target=a.path[0]
 if(!target){a.walk=false;return D(a,x,z)<.08}
 let dx=target.x-a.x,dz=target.z-a.z,d=Math.hypot(dx,dz),ratio=Math.min(1,speed*dt/(d||1))
 if(d>.001)a.face=Math.atan2(dx,dz)
 a.walk=true;a.x+=dx*ratio;a.z+=dz*ratio
 if(d<=speed*dt+.001)a.path.shift()
 return !a.path.length
}
export function createSim(g,events){
 const {sound,toast,pop,refresh,celebrate}=events
 let s,walls,pads,hold,action,cool=0,padTime=0,xs,displays,zs,side,bank
 function sync(){
 s=g.stores[g.loc]
 ;({xs,displays,zs,side,bank}=layouts[s.loc])
 walls=blocks(s);pads=padsFor(s);hold=null;action=null;cool=0;padTime=0
 for(let a of [s.hero,...s.staff,...s.customers]){
 a.path=null
 if(a.style===1){a.x=3.6*side;a.z=1.86}
 if(!clear(walls,a.x,a.z))a.z=a.z>1?4.26:-1.61
 }
 refresh(s,pads)
 }
 function target(x,z){
 x=clamp(x,-7.52,7.52);z=clamp(z,-4.4,4.6)
 if(!clear(walls,x,z)){
 let r=Infinity,ex=x,ez=z
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
 let a=x+i*.22,b=z+j*.22
 if(Math.abs(a)<7.56&&Math.abs(b)<4.62&&i*i+j*j<r&&clear(walls,a,b)){ex=a;ez=b;r=i*i+j*j}
 }
 x=ex;z=ez
 }
 action={x,z};s.hero.path=null
 }
 function earn(){
 const a=s.hero
 g.cash+=s.due;g.gems+=s.tips;g.earned+=s.due;g.xp+=s.due
 pop(a.x,a.z,'+$'+s.due+(s.tips?'  +'+s.tips+' diamonds':''),'#a3ff63')
 s.due=0;s.tips=0;if(s.guide===2)s.guide=3;sound('cash')
 let old=g.level
 while(g.xp>=need(g)){g.xp-=need(g);g.level++;g.cash+=25;if(g.level%5===0)g.rush+=60}
 if(old!==g.level){sound('level');toast('Level '+g.level+'   +$25'+(Math.floor(g.level/5)>Math.floor(old/5)?'   Rush Hour!':''));celebrate()}
 }
 function player(dt,dx,dz){
 const a=s.hero,speed=(4.65+.45*g.up[0])*(g.rush?1.35:1)
 a.walk=false
 if(dx||dz){
 action=null;a.path=null
 let l=Math.max(1,Math.hypot(dx,dz)),vx=(dx*cos+dz*sin)/l,vz=(dz*cos-dx*sin)/l
 a.face=Math.atan2(vx,vz);a.walk=true
 let x=clamp(a.x+vx*dt*speed,-7.52,7.52),z=clamp(a.z+vz*dt*speed,-4.44,4.61)
 if(clear(walls,x,a.z))a.x=x
 if(clear(walls,a.x,z))a.z=z
 }else if(action&&go(a,action.x,action.z,speed,dt,walls))action=null
 cool-=dt
 if(D(a,...bank)<1.07&&s.due)earn()
 for(let i=0;i<s.depts;i++){
 if(cool<=0&&Math.abs(a.x-xs[i])<1.44&&Math.abs(a.z-stockZ)<1.39&&s.supply[i]&&a.count<4+g.up[1]&&(!a.count||a.type===i)){
 a.type=i;a.count++;s.supply[i]--;cool=.118;sound('pickup',a.count);if(!s.guide)s.guide=1
 }
 if(cool<=0&&a.count&&D(a,xs[i],stockZ)<1.35&&a.type!==i){s.supply[a.type]=Math.min(10,s.supply[a.type]+a.count);a.count=0}
 if(a.count&&a.type===i&&Math.abs(a.x-displays[i])<1.55&&Math.abs(a.z-zs[i])<1.49&&cool<=0){
 let n=Math.min(a.count,10-s.stock[i])
 if(n){s.stock[i]+=n;g.stocked+=n;pop(displays[i],zs[i],'+'+n+' '+itemName(s.loc,i),'#fff6ad');sound('stock');s.guide=Math.max(2,s.guide)}
 s.supply[i]=Math.min(10,s.supply[i]+a.count-n)
 a.count=0;cool=.14
 }
 }
 let pad=pads.find(p=>D(a,p.x,p.z)<.89)
 if(!pad){hold=null;padTime=0;return}
 if(pad!==hold){hold=pad;padTime=0;if(g.cash<pad.price)toast('Collect $'+(pad.price-g.cash)+' more for '+pad.label)}
 if(g.cash<pad.price)return
 let old=padTime;padTime+=dt
 if(Math.floor(old*6)!==Math.floor(padTime*6))sound('pad',padTime)
 if(padTime>=1.05){
 g.cash-=pad.price
 if(!pad.id){s.depts++;a.z=pad.z+1.3}
 else s.staff.push({style:pad.id,x:side*(pad.id===1?3.6:-6),z:pad.id===1?1.86:-1.47,count:0,type:0})
 toast(pad.label+(pad.id?' hired!':' open!'));sound('unlock');celebrate();sync()
 }
 }
 function staff(dt){
 const a=s.staff.find(v=>v.style===2);if(!a)return
 let speed=(3.05+g.up[3]*.59)*(g.rush?1.45:1)
 if(!a.count){
 if(a.order==null){
 let low=s.stock.slice(0,s.depts).map((n,i)=>n>=8||!s.supply[i]?99:n)
 if(Math.min(...low)===99){a.walk=false;return}
 a.order=low.indexOf(Math.min(...low))
 }
 let i=a.order
 if(go(a,xs[i],-2.24,speed,dt,walls)){
 a.type=i;a.count=Math.min(s.supply[i],4+Math.floor(g.up[3]/2));s.supply[i]-=a.count;a.order=null
 }
 }else if(go(a,displays[a.type],zs[a.type]-1.2,speed,dt,walls)){
 let n=Math.min(a.count,10-s.stock[a.type]);s.stock[a.type]+=n;g.stocked+=n;a.count=0
 }
 }
 function shop(dt){
 let fast=g.rush>0?2:1
 s.spawn-=dt*fast;s.vip-=dt
 if(s.vip<=0&&!s.customers.some(c=>c.vip)&&s.customers.length<12){shopper(s,true);s.vip+=180;sound('vip');toast('VIP shopper!   3 items · 5× price · 2 diamonds')}
 if(s.spawn<=0&&s.customers.length<(fast===2?11:7)){
 shopper(s);s.spawn=2.75-.21*s.depts
 }
 let line=s.customers.filter(c=>c.state==='queue').sort((a,b)=>a.ticket-b.ticket)
 for(let c of s.customers){
 let i=c.type,speed=(c.vip?2.58:1.91)*fast,qty=c.vip?3:1
 if(c.state==='street'){
 if(go(c,(i===7?-4.95:4.95)*side,7.18,speed,dt,walls)){
 c.face=Math.PI;c.walk=false;c.wait+=dt
 if(c.wait>.55){c.picked=true;c.state='enter';c.wait=0}
 }
 }else if(c.state==='enter'){
 if(go(c,-1.4*side,4.09,speed,dt,walls)){
 if(i>=7){c.state='queue';c.ticket=s.serial++;c.joy=.95}
 else c.state='shop'
 }
 }else if(c.state==='shop'){
 const special=i>=4
 let waiting=s.customers.filter(b=>b.state==='shop'&&(special?b.type>=4:b.type===i)).indexOf(c)
 let spot=special?(-5.9+Math.floor(waiting/3)*.8)*side:displays[i]+[0,-.93,.93,-.47,.47][waiting%5]
 let aisle=special?2.31+(waiting%3)*.61:zs[i]+1.33
 let row=special?aisle:aisle+Math.floor(waiting/3)*.69
 if(!clear(walls,spot,row))row=aisle
 if(go(c,spot,row,speed,dt,walls)){
 c.face=special?-side*Math.PI/2:Math.PI;c.walk=false;c.wait+=dt
 if((special||s.stock[i]>=qty)&&c.wait>.53){
 if(!special)s.stock[i]-=qty
 c.picked=true;c.joy=.95;c.state='queue';c.ticket=s.serial++;c.wait=0
 }else if(c.wait>=(c.vip?24:16)){c.state='exit';c.missed=true;s.streak=0}
 }
 }else if(c.state==='queue'){
 c.joy=Math.max(0,(c.joy||0)-dt)
 let j=line.indexOf(c)
 if(go(c,side*(j<=5?1.81-j*1.4:-5.19+(j-6)*1.34),j<=5?3.03:4.32,speed,dt,walls)){
 c.walk=false;c.face=side*Math.PI/2;c.wait=Math.min(24,c.wait+dt)
 if(j===0){
 let rate=has(s,1)?1.85+g.up[3]*.39:0
 if(D(s.hero,3.6*side,1.79)<1.63||D(s.hero,...bank)<1.1)rate+=1.23
 if(!rate)s.scan=0
 else s.scan+=dt*rate
 if(s.scan>=1){
 let amount=Math.round([9,14,23,31,12,15,18,38,55][i]*(1+.16*g.up[2])*(1+s.loc*.46)*(1+.05*stars(s))*fast)*(c.vip?15:1)
 s.due+=amount;s.tips+=c.vip?2:0;g.sales++;s.sales++;g.daily.sales++;s.scan=0
 s.sold[i]++;s.best=Math.max(s.best,++s.streak)
 if(c.vip)s.vips++
 if(s.order&&s.order.item===i&&++s.order.done>=s.order.goal){
 const bonus=s.order.bonus;s.order=null;s.orders++;g.cash+=bonus;g.gems++
 const daily=g.daily.featured===s.loc&&!g.daily.delivered
 if(daily){g.daily.delivered=true;g.gems+=2}
 sound('level');toast('Express order! +$'+bonus+(daily?' · +3 diamonds':' · +1 diamond'))
 }
 if(i>=4&&i<=6&&++g.stamp>=6){
 g.stamp=0;g.gems++;sound('level');toast('6 van sales · +1 diamond')
 }
 sound('sale');pop(3.65*side,2.95,'+$'+amount,'#b1ff78')
 c.state='exit';c.happy=true
 }
 }
 }
 }else if(c.state==='exit'){
 if(go(c,1.43*side,4.21,speed,dt,walls))c.state='leave'
 }else if(go(c,1.43*side,6.68,speed,dt,walls))c.gone=true
 }
 s.customers=s.customers.filter(c=>!c.gone)
 }
 function tick(dt,x=0,z=0){
 if(g.daily.day!==day())g.daily=newDaily(g.stores.length)
 g.time+=dt;g.rush=Math.max(0,g.rush-dt);g.free=Math.max(0,g.free-dt)
 s.delivery+=dt
 if(s.delivery>=30)s.delivery-=30
 if(s.delivery>=5&&s.delivery-dt<5){
 s.special=4+(s.special-3)%3;s.remaining=6
 s.supply.fill(10);sound('delivery');pop(-7.05*side,2.88,'+6 '+names[s.special],'#fff5a3')
 }
 if(Math.floor(g.time)!==Math.floor(g.time-dt))s.supply=s.supply.map(n=>Math.min(10,n+1))
 if(s.order&&(s.order.left-=dt)<=0){s.order=null;toast('Time up · Retry free in Missions')}
 player(dt,x,z);staff(dt);shop(dt)
 if(s.stars!==7)missions(s).forEach(([,value,goal],i)=>{
 if((s.stars&(1<<i))||value<goal)return
 s.stars|=1<<i
 const bonus=75*(s.loc+1)
 g.cash+=bonus;g.gems++;sound('level');toast('★ '+places[s.loc]+' +5% sales · +$'+bonus+' · +1 diamond')
 })
 let q=job(g)
 if(q.value===q.goal){g.cash+=q.bonus;g.gems++;g.quest++;sound('level');toast('Objective complete!   +$'+q.bonus+'   +1 diamond')}
 if(g.daily.sales>=30&&!g.daily.done){g.daily.done=true;g.gems+=5;toast('Daily bonus!   +5 diamonds');sound('level')}
 }
 function startOrder(){
 if(s.order)return false
 s.order=offer(s);sound('unlock');return true
 }
 function openStand(i){
 if(i!==s.kiosks||i>=2||s.depts<2+i||g.cash<standCost(s,i))return false
 g.cash-=standCost(s,i);s.kiosks++
 sound('unlock');celebrate();toast(names[i+7]+' open!');return true
 }
 function travel(i){
 if(!Number.isInteger(i)||i<0||i>=places.length)return
 if(!g.stores[i]){
 if(g.cash<branch[i]||!g.stores[i-1])return
 g.cash-=branch[i];g.stores.push(store(i));celebrate()
 }
 g.loc=i;sync();toast(places[i]+' is open!')
 }
 sync()
 return {tick,target,travel,sync,openStand,startOrder,get state(){return s},get pads(){return pads},get hold(){return hold},get progress(){return padTime},get action(){return action}}
}
