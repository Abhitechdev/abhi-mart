const {buildSync}=require('esbuild'),assert=require('node:assert/strict')
const source=buildSync({stdin:{contents:"export * from './sim.js';export * from './save.js';export {layouts,places} from './art.js'",resolveDir:__dirname},bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text
const api={exports:{}}
new Function('module','exports','document',source)(api,api.exports,{querySelector(){}})
const {store,newGame,createSim,isComplete,stars,layouts,places,writeSave,readSave,key}=api.exports
const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}
const events={refresh(){},toast(){},sound(){},celebrate(){},pop(){}}
let g=newGame(),sim=createSim(g,events)
const walk=(x,z,sec=6)=>{sim.target(x,z);step(sec)}
function step(sec){for(let i=0;i<sec*30;i++)sim.tick(1/30)}
assert(!sim.openStand(0))
assert(sim.startOrder());assert(!sim.startOrder())
step(61);assert(!sim.state.order);assert.equal(sim.state.orders,0)
assert(sim.startOrder())
g.daily.day='2001-01-01'
g.daily.delivered=true
step(1)
assert.equal(g.daily.featured,0)
assert.equal(g.daily.delivered,false)
sim.state.staff.push({style:1,x:3.6,z:1.86},{style:2,x:-6,z:-1.47,count:0,type:0})
sim.sync()
step(60)
assert(g.daily.delivered)
writeSave(storage,g)
assert(readSave(storage,events.toast).daily.delivered)
g=newGame();g.won=true;g.cash=500000;g.stores=[0,1,2].map(i=>{const s=store(i);delete s.kiosks;delete s.sold;delete s.order;return s})
storage.setItem(key,JSON.stringify(g));g=readSave(storage,events.toast)
assert(!g.won);assert.equal(g.stores.length,3);assert.equal(g.cash,500000)
sim=createSim(g,events)
sim.travel(9);assert.equal(g.loc,0)
for(let loc=0;loc<10;loc++){
 sim.travel(loc);assert.equal(g.loc,loc)
 const plan=layouts[loc]
 walk(plan.xs[0],-2.32)
 assert.equal(sim.state.hero.count,4,'Pickup at '+loc)
 walk(plan.displays[0],plan.zs[0]-1.22)
 assert.equal(sim.state.hero.count,0,'Display at '+loc)
 for(const id of [0,0,0,1,2]){
   const pad=sim.pads.find(p=>p.id===id)
   const prev=sim.state.depts+sim.state.staff.length
   walk(pad.x,pad.z)
   assert.equal(sim.state.depts+sim.state.staff.length,prev+1,'Pad '+pad.label+' at '+loc)
 }
 assert(!sim.openStand(1));assert(sim.openStand(0));assert(!sim.openStand(0));assert(sim.openStand(1))
 assert.equal(isComplete(g),loc===9)
 walk(...plan.bank)
 for(let j=0;j<3;j++){
   assert(sim.startOrder());step(2)
   const state=sim.state.order
   writeSave(storage,g);g=readSave(storage,events.toast);sim=createSim(g,events)
   assert.deepEqual(sim.state.order,state)
   step(60)
   assert.equal(sim.state.orders,j+1,'Express order at '+loc+' '+j)
 }
 step(250)
 const s=sim.state
 console.log(places[loc],s.sales,'sales',s.sold.join(','),'stars',stars(s))
 assert(s.sold.every(n=>n>0));assert.equal(stars(s),3)
 assert(s.stock.every(n=>n>=0&&n<=10));assert(s.customers.length<=12)
}
assert(isComplete(g))
g.won=true;writeSave(storage,g)
const restored=readSave(storage,events.toast)
assert(restored.won&&isComplete(restored))
assert.equal(restored.stores.reduce((count,s)=>count+stars(s),0),30)
console.log('All ten markets, street shops, stars, order timer, save migration and victory PASS')
