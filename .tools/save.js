import {newGame,store,isComplete,newDaily} from './sim.js'
import {layouts} from './art.js'

export const key='SunnyMart.3'
const backup=key+'.backup'
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const num=(v,def=0,max=1e9,min=0)=>Number.isFinite(v)&&v>=min&&v<=max?v:def
const int=(v,def,max,min)=>Number.isInteger(v)?num(v,def,max,min):def
function parse(value){
 try{const raw=JSON.parse(value);return obj(raw)?raw:null}catch{return null}
}
function valid(v){return v?.version===3&&Array.isArray(v.stores)&&obj(v.stores[0])}
function person(v,style,depts){
 const a={style,x:num(v.x,0,7.6,-7.6),z:num(v.z,0,style>2?8.3:4.62,-4.45),face:num(v.face,0,7,-7),
 type:style>2&&v.type>=4&&!v.vip?int(v.type,0,8):int(v.type,0,depts-1),count:int(v.count,0,10)}
 if(style===2)a.order=int(v.order,null,depts-1)
 if(style>2){
 a.vip=v.vip===true;a.picked=v.picked===true;a.happy=v.happy===true;a.missed=v.missed===true
 a.state=v.state;a.wait=num(v.wait,0,24);a.ticket=int(v.ticket,0)
 }
 return a
}
function restoreStore(raw,loc){
 const s=store(loc)
 if(!obj(raw))return s
 s.depts=int(raw.depts,1,4,1)
 for(const field of ['stock','supply'])s[field]=s[field].map((fallback,i)=>int(raw[field]?.[i],fallback,10))
 for(const field of ['due','tips','sales','serial'])s[field]=int(raw[field],0)
 s.guide=int(raw.guide,0,3);s.scan=num(raw.scan,0,1)
 s.spawn=num(raw.spawn,0,4);s.vip=num(raw.vip,0,180);s.delivery=num(raw.delivery,6,30)
 s.special=int(raw.special,s.special,6,4)
 s.remaining=int(raw.remaining,6,6)
 s.kiosks=int(raw.kiosks,0,Math.min(2,s.depts-1))
 s.stars=int(raw.stars,0,7)
 s.sold=s.sold.map((_,i)=>int(raw.sold?.[i],0))
 for(const k of ['orders','streak','best','vips'])s[k]=int(raw[k],0)
 const a=raw.order
 if(obj(a)&&int(a.item,-1,s.depts-1)>=0&&int(a.goal,0,7,4)&&num(a.left,0,60)>0){
 s.order={item:a.item,done:int(a.done,0,a.goal-1),goal:a.goal,left:a.left,bonus:int(a.bonus,130,1400)}
 }
 s.nextOrder=int(raw.nextOrder,0,s.depts+s.kiosks)
 if(obj(raw.hero))s.hero=person(raw.hero,0,s.depts)
 for(const style of [1,2]){
 const v=Array.isArray(raw.staff)&&raw.staff.find(item=>item?.style===style)
 if(v)s.staff.push(person(v,style,s.depts))
 }
 // Older saves can contain a backlog of VIPs. Keep paying customers first.
 if(Array.isArray(raw.customers)){
 const shoppers=raw.customers.filter(c=>obj(c)&&int(c.style,0,8,3)&&['street','enter','shop','queue','exit','leave'].includes(c.state))
 shoppers.sort((a,b)=>Number(b.state==='queue')-Number(a.state==='queue'))
 for(const c of shoppers){
 if(s.customers.length>=12)break
 if(c.vip&&s.customers.some(a=>a.vip))continue
 if(c.state==='street'&&!(c.type>=7&&c.type<7+s.kiosks))continue
 if(c.type>=7&&(c.type>=7+s.kiosks||c.state==='shop'||c.vip))continue
 s.customers.push(person(c,c.style,s.depts))
 }
 }
 return s
}
function restore(raw){
 const g=newGame()
 for(const k of ['cash','gems','sales','stocked','earned','quest'])g[k]=int(raw[k],g[k])
 for(const k of ['xp','rush','free','time'])g[k]=num(raw[k])
 g.stamp=int(raw.stamp,0,5)
 g.level=int(raw.level,1,100000,1)
 g.music=raw.music!==false;g.sfx=raw.sfx!==false;g.won=raw.won===true
 g.up=g.up.map((_,i)=>int(raw.up?.[i],0,6))
 g.daily=newDaily(Math.min(raw.stores.length,layouts.length))
 if(raw.daily?.day===g.daily.day){
 g.daily.featured=int(raw.daily.featured,g.daily.featured,Math.min(raw.stores.length,layouts.length)-1)
 g.daily.delivered=raw.daily.delivered===true
 g.daily.sales=int(raw.daily.sales,0);g.daily.done=raw.daily.done===true
 }
 g.stores=raw.stores.slice(0,layouts.length).map(restoreStore)
 g.loc=int(raw.loc,0,g.stores.length-1)
 g.won=g.won&&isComplete(g)
 return g
}
function migrate(old){
 const g=newGame()
 if(!old?.unlocks)return g
 g.cash=Math.floor(num(old.cash,60));g.gems=int(old.gems,0);g.level=int(old.level,1,100000,1);g.xp=num(old.xp)
 g.stocked=int(old.stocked,0);g.earned=Math.floor(num(old.earned));g.quest=Math.min(3,int(old.quests,0))
 g.up=[(old.move-1)/.12,old.carry-4,(old.value-1)/.2,(old.staff-1)/.16].map(n=>Math.max(0,Math.min(6,Math.round(n)||0)))
 g.music=old.settings?.music!==false;g.sfx=old.settings?.sfx!==false
 let s=g.stores[0];s.depts=old.unlocks.expansion?4:old.unlocks.banana?2:1
 if(old.unlocks.cashier)s.staff.push({style:1,x:3.6,z:1.86,count:0})
 if(old.unlocks.expansion)s.staff.push({style:2,x:-6,z:-1.45,count:0})
 return g
}
export function readSave(storage,notify){
 const text=storage.getItem(key),raw=parse(text)
 if(raw?.version>3)throw Error('Newer save version')
 if(valid(raw)){
 const damaged=raw.stores.some(s=>!Array.isArray(s?.staff)||!obj(s?.hero)||!Array.isArray(s?.stock))
 if(damaged){
 const previous=parse(storage.getItem(backup))
 raw.stores.forEach((s,i)=>{
 if(!obj(s))raw.stores[i]=previous?.stores?.[i]
 else if(!Array.isArray(s.staff))s.staff=previous?.stores?.[i]?.staff
 })
 notify('Shop repaired · progress recovered')
 }
 return restore(raw)
 }
 const previous=parse(storage.getItem(backup))
 if(valid(previous)){notify('Recovered your backup save');return restore(previous)}
 const old=parse(storage.getItem('sunnyMartSave'))
 if(text)notify(old?.unlocks?'Recovered your earlier shop':'Save unreadable · starting a new shop')
 return migrate(old)
}
export function writeSave(storage,g){
 const snapshot=JSON.stringify(g,(k,v)=>['path','tx','tz','walk'].includes(k)?undefined:v)
 storage.setItem(key,snapshot)
 // A full storage quota must not disable the primary save if only the extra copy fails.
 try{storage.setItem(backup,snapshot)}catch{}
}
