const {buildSync}=require('esbuild'),assert=require('node:assert/strict')
const js=buildSync({entryPoints:[__dirname+'/sim.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text
const api={exports:{}}
new Function('module','exports','document',js)(api,api.exports,{querySelector(){}})
const {createSim,newGame,job}=api.exports
let events={refresh(){},toast(){},sound(){},celebrate(){},pop(){}}
let g=newGame(),sim=createSim(g,events)
function step(seconds){for(let t=0;t<seconds*30;t++)sim.tick(1/30)}
function walk(x,z,n=5){sim.target(x,z);step(n)}
walk(-5.7,-2.32,2);assert.equal(sim.state.hero.count,4)
walk(-4.35,-1.04,2);assert.equal(g.stocked,4)
step(10);assert(sim.state.customers.some(c=>c.state==='queue'));assert.equal(g.sales,0);assert.equal(sim.state.due,0);assert.equal(sim.state.scan,0)
walk(-1.3,.18);assert.equal(sim.state.depts,2)
walk(5.92,3.05,7);assert(g.earned>0)
console.log('first trip',g.earned,g.cash,g.sales)
for(let i=0;i<16;i++){
 walk(-5.7,-2.32,3.9);walk(-4.35,-1.04,1.5);walk(5.92,3.05,4.4)
 if(g.cash>=280)break
}
assert(g.cash>=280,'stocker unaffordable')
walk(-6.42,1.02,6)
assert.equal(sim.state.staff.length,1)
walk(5.92,3.05,100)
console.log('stocker',g.cash,g.sales,sim.state.stock,sim.state.staff)
assert(g.cash>=150)
walk(6.74,.09,4);assert.equal(sim.state.staff.length,2)
const initial=g.sales
walk(5.92,3.05,130)
assert(g.sales>initial+15);assert(g.daily.done)
walk(1.75,.18,6);assert.equal(sim.state.depts,3)
walk(5.92,3.05,145)
walk(4.8,.18,6);assert.equal(sim.state.depts,4)
g=JSON.parse(JSON.stringify(g));sim=createSim(g,events)
assert.equal(sim.state.depts,4);assert.equal(sim.pads.length,0)
walk(5.92,3.05,525)
console.log('long play',g.time,g.cash,g.gems,g.sales,g.quest,g.level,sim.state.stock)
assert(g.cash>=3500);sim.travel(1);assert.equal(g.loc,1);assert.deepEqual(sim.pads.map(p=>p.price),[200,500,900]);sim.travel(0);assert.equal(sim.state.depts,4)
assert.equal(g.quest,9)
const gems=g.gems
step(1);assert.equal(g.quest,11);assert.equal(g.gems,gems+2)
const gemsBefore=g.gems,stampBefore=g.stamp
step(2);assert.equal(g.quest,11);assert.equal(g.gems,gemsBefore+(g.stamp<stampBefore?1:0))
assert(g.cash>=10000);sim.travel(2);assert.equal(g.loc,2);assert.deepEqual(sim.pads.map(p=>p.price),[450,1000,1800])
step(2);assert(job(g).value<job(g).goal)
const total=g.quest;step(1);assert.equal(g.quest,total)
console.log('pass')

for(let loc=0;loc<3;loc++){
 g=newGame();g.cash=100000;sim=createSim(g,events)
 for(let i=1;i<=loc;i++)sim.travel(i)
 let s=sim.state
 s.stock.fill(0)
 let peak=0,missed=0
 for(let j=0;j<3600;j++){
 step(1)
 peak=Math.max(peak,s.customers.length)
 assert(s.customers.filter(c=>c.vip).length<=1)
 if(s.customers.some(c=>c.vip&&c.missed))missed++
 }
 assert(missed>0&&peak<=8)
 console.log("Empty store",loc,"1h peak shoppers",peak,"VIP exits observed",missed)
 for(let label of [...[["Bananas","Dairy","Bakery"],["Pineapple","Tea","Donuts"],["Peaches","Honey","Cookies"]][loc],"Cashier","Stocker"]){
 let pad=sim.pads.find(p=>p.label===label)
 walk(pad.x,pad.z,6)
 assert(!sim.pads.some(p=>p.label===label),label+" failed for location "+loc)
 }
 const side=loc===1?-1:1
 walk(5.92*side,3.05,6)
 let before=g.sales
 step(3600)
 console.log("Store",loc,"active 1h",g.sales-before,"new sales",s.stock)
 assert(g.sales-before>900)
 assert(g.earned>5000)
 assert(s.stock.every(n=>n>=0&&n<=10))
 assert(s.staff.length===2&&s.depts===4)
}
console.log("Extended simulation PASS")

for(let loc=0;loc<3;loc++){
 g=newGame();g.cash=100000;sim=createSim(g,events)
 for(let i=1;i<=loc;i++)sim.travel(i)
 const s=sim.state
 s.depts=4;s.stock.fill(10)
 for(let cycle=0;cycle<4;cycle++){
   const fruit=4+(loc+cycle)%3
   assert.equal(s.special,fruit)
   assert.equal(s.remaining,6)
   for(let type of [0,1,2,3,fruit,0,1,2,3,fruit]){
     s.spawn=0;sim.tick(1/30)
     assert.equal(s.customers[0].type,type)
     s.customers.length=0
   }
   assert.equal(s.remaining,4)
   s.spawn=60
   step(30)
 }
}
console.log("Order and van rotations PASS")
