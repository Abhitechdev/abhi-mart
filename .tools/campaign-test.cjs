// Play from the default opening balance. No free cash, edited levels or prebuilt stores.
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const source=buildSync({stdin:{contents:"export * from './sim.js';export * from './save.js';export {layouts,places} from './art.js'",resolveDir:__dirname},bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text
const api={exports:{}}
new Function('module','exports','document',source)(api,api.exports,{querySelector(){}})
const {newGame,createSim,branch,staffCost,isComplete,standCost,stars,layouts,places,writeSave,readSave,upgradePrice,need}=api.exports
const saves=new Map(),storage={getItem:k=>saves.get(k),setItem:(k,v)=>saves.set(k,v)}
const events={refresh(){},toast(){},sound(){},celebrate(){},pop(){}}
let game=newGame(),sim=createSim(game,events),boosts=0
const dt=1/30
function advance(seconds){
 for(let i=0;i<seconds*30;i++){
  const {level,rush}=game
  sim.tick(dt)
  if(level!==game.level){
   assert(game.level>level&&game.xp<need(game))
   const crossed=Math.floor(game.level/5)-Math.floor(level/5)
   boosts+=crossed
   assert(Math.abs(game.rush-Math.max(0,rush-dt)-60*crossed)<1e-6)
  }
  assert(game.cash>=0&&game.gems>=0&&Number.isFinite(game.cash))
 }
}
function walk(x,z){sim.target(x,z);advance(5)}
function earn(price){
 if(game.cash>=price)return
 const plan=layouts[game.loc]
 walk(...plan.bank)
 const end=game.time+1200
 while(game.cash<price){
  assert(game.time<end,'Stalled at '+places[game.loc]+' with $'+game.cash+' of $'+price)
  if(!sim.state.staff.some(a=>a.style===2)){
   walk(plan.xs[0],-2.32)
   walk(plan.displays[0],plan.zs[0]-1.22)
   walk(...plan.bank)
  }
  advance(6)
 }
}
function buyPad(id){
 const pad=sim.pads.find(p=>p.id===id)
 assert(pad)
 earn(pad.price)
 walk(pad.x,pad.z)
 assert(!sim.pads.some(p=>p.label===pad.label),pad.label)
}
function reload(){
 writeSave(storage,game)
 const restored=readSave(storage,events.toast)
 for(const k of ['cash','level','xp','sales','loc','quest','gems'])assert.equal(restored[k],game[k])
 game=restored;sim=createSim(game,events)
}
assert.equal(game.cash,60)
for(let i=0;i<places.length;i++){
 if(i){
  earn(branch[i]+staffCost[i][1])
  sim.travel(i)
 }
 assert.equal(game.loc,i)
 buyPad(2);buyPad(1)
 for(let j=0;j<3;j++)buyPad(0)
 for(let j=0;j<2;j++){earn(standCost(sim.state,j));assert(sim.openStand(j))}
 assert.equal(isComplete(game),i===9)
 walk(...layouts[i].bank)
 if(!i)for(const index of [2,3,1,0]){
  while(game.up[index]<6){
   const price=upgradePrice(game,index)
   earn(price);game.cash-=price;game.up[index]++
  }
 }
 reload()
 for(let j=0;j<7&&sim.state.stars!==7;j++){
  if(!sim.state.order)assert(sim.startOrder())
  advance(61)
 }
 assert.equal(stars(sim.state),3,places[i]+' incomplete')
 assert(sim.state.sold.every(n=>n>0))
 console.log(places[i],game.level,'level',game.sales,'total sales',Math.round(game.time),'seconds')
}
reload()
assert(isComplete(game))
assert.equal(boosts,Math.floor(game.level/5))
assert.equal(game.stores.reduce((n,s)=>n+stars(s),0),30)
console.log('PASS starting with $60, ten stores, 30 stars, 24 upgrades, level boosts',boosts)
