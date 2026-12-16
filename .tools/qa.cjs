const fs=require("fs"), {chromium}=require("playwright-core"),assert=require("node:assert/strict")
const zip=require("fflate").unzipSync(fs.readFileSync("Abhi-Mart-CrazyGames.zip"))
assert.deepEqual(Object.keys(zip),["index.html"])
const body=Buffer.from(zip["index.html"]);assert.deepEqual(body,fs.readFileSync("index.html"))
;(async()=>{
const browser=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]})
try{
const p=await browser.newPage({viewport:{width:907,height:510},hasTouch:true})
p.setDefaultTimeout(20000)
const errors=[]
p.on("pageerror",e=>{errors.push(e.message);console.log("JS error",e.stack)})
p.on("crash",()=>{errors.push("CRASH");console.log("CRASH")})
p.on("console",m=>{if(m.type()==="error"){errors.push(m.text());console.log("console",m.text().slice(0,120))}})
await p.route("**/*",r=>r.fulfill({contentType:"text/html",body:r.request().url().endsWith("seed")?"<body/>":body}))
const url="https://mart.test/"
const ready=async()=>{await p.waitForSelector("#boot",{state:"hidden"});await p.waitForFunction(()=>document.querySelector("#guide").textContent!=="");if(await p.isVisible("[data-act=play]"))await p.click("[data-act=play]")}
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("SunnyMart.3")))
const hit=async s=>p.click(s.startsWith("#")?s:"[data-act="+s+"]")
const disabled=s=>p.isDisabled(s.startsWith("#")?s:"[data-act="+s+"]")
const panel=()=>p.textContent("#panel")
const name=()=>p.textContent("#panel h2")
const close=async()=>{await hit("back");assert(await p.isHidden("#overlay"))}
const seed=async(data)=>{await p.goto(url+"seed",{waitUntil:"load"});await p.evaluate(d=>localStorage.setItem("SunnyMart.3",JSON.stringify(d)),data);await p.goto(url);await ready()}
switch(process.argv[2]){
case "pads": {
 // This run uses a funded profile so we can check every actual pad hitbox in the ZIP.
 const source=require('esbuild').buildSync({entryPoints:[__dirname+'/art.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text
 const api={exports:{}}
 new Function('module','exports','document',source)(api,api.exports,{querySelector(){}})
 const {layouts,places,angle,tilt}=api.exports
 await p.addInitScript(()=>{
   const frame=window.requestAnimationFrame.bind(window)
   let now=0
   window.requestAnimationFrame=fn=>frame(()=>{
     // Advance the animation clock in fixed steps, respecting the game's frame cap.
     now+=145
     fn(now)
   })
 })
 await p.goto(url);await ready();await hit('#pause')
 const game=await read();game.cash=800000
 await seed(game)
 for(let loc=0;loc<10;loc++){
  if(loc){await hit('#map');await hit('go'+loc);await p.waitForTimeout(300)}
  assert.equal((await read()).loc,loc)
  const {displays,zs,side}=layouts[loc]
  for(const [n,[x,z]] of [[displays[1],zs[1]],[displays[2],zs[2]],[displays[3],zs[3]],[6.74*side,.09],[-6.42*side,1.02]].entries()){
   const k=510/13.78,dx=x*Math.cos(angle)-(z-.1)*Math.sin(angle)
   const dy=(x*Math.sin(angle)+(z-.1)*Math.cos(angle))*Math.sin(tilt)+(.85-.12)*Math.cos(tilt)
   const u=453.5+k*dx,v=255+k*dy
   if(loc%2)await p.touchscreen.tap(u,v)
   else await p.mouse.click(u,v)
   try{
    await p.waitForFunction(([loc,n])=>{
      const s=JSON.parse(localStorage.getItem('SunnyMart.3')).stores[loc]
      return s.depts+s.staff.length===n+2
    },[loc,n],{timeout:15000,polling:100})
   }catch(e){
    await p.screenshot({path:'.tools/pad-failure.png'})
    console.error('Missed pad',loc,n,u,v,(await read()).stores[loc].hero)
    throw e
   }
  }
  for(let i=0;i<2;i++){await hit('#stands');await hit('stand'+i)}
  const s=(await read()).stores[loc]
  assert.equal(s.depts,4);assert.equal(s.kiosks,2);assert.equal(s.staff.length,2)
  console.log(places[loc],'5 pads + 2 kiosks PASS')
 }
 await p.waitForSelector('[data-act=exit]')
 assert((await name()).includes('Market Empire Complete'))
 await close();assert((await read()).won)
 assert.deepEqual(errors,[])
 console.log('PASS all 50 purchase pads and 20 street shops in browser')
 break
}
case "menus": {
 await p.goto(url)
 await p.waitForSelector('[data-act=play]')
 assert.equal(await p.textContent('[data-act=play]'),'Start Game')
 await hit('tut');assert(await disabled('tutPrev'))
 await p.keyboard.press('Escape');assert((await name()).includes('Abhi Mart'))
 await hit('tut')
 await hit('tutExit');assert((await name()).includes('Abhi Mart'))
 await hit('tut')
 for(let i=1;i<=6;i++){
  assert((await panel()).includes('Step '+i+' of 6'))
  if(i<6)await hit('tutNext')
 }
 await hit('play');assert(await p.isHidden('#overlay'))
 await hit('#stands');assert(await disabled('stand0'));assert(await disabled('stand1'));await close()
 await hit('#up');await hit('buy0');await close()
 await hit('#goal');await hit('startOrder')
 await p.keyboard.press('Escape')
 assert.equal(await name(),'Store paused')
 const paused=await read()
 assert.equal(paused.up[0],1)
 assert(paused.stores[0].order.left>0)
 await hit('resetAsk');await hit('resetNo')
 assert.equal(await name(),'Store paused')
 await hit('exit')
 assert.equal(await p.textContent('[data-act=play]'),'Continue Game')
 await hit('resetAsk');await p.keyboard.press('Escape')
 assert((await name()).includes('Abhi Mart'))
 await hit('resetAsk');await hit('resetNo')
 assert((await name()).includes('Abhi Mart'))
 await p.reload();await p.waitForSelector('[data-act=play]')
 assert.equal(await p.textContent('[data-act=play]'),'Continue Game')
 await hit('play');await hit('#goal')
 assert((await panel()).includes('Timer runs in this shop'))
 assert((await read()).stores[0].order.left<=paused.stores[0].order.left)
 await close()
 await hit('#music');await hit('#pause')
 await hit('resetAsk');await hit('resetYes')
 const fresh=await read()
 assert.equal(fresh.cash,60);assert.equal(fresh.level,1);assert.equal(fresh.stores.length,1)
 assert.equal(fresh.stores[0].order,null);assert.equal(fresh.music,false)
 assert.deepEqual(fresh.up,[0,0,0,0])
 await p.reload();await p.waitForSelector('[data-act=play]')
 assert.equal(await p.textContent('[data-act=play]'),'Start Game')
 const win={...fresh,won:true,sales:300,stores:Array.from({length:10},(_,loc)=>({...fresh.stores[0],loc,depts:4,kiosks:2,staff:[{style:1},{style:2}]}))}
 await seed(win)
 await hit('#pause');await hit('trophy')
 assert((await name()).includes('Market Empire'))
 await hit('resetAsk');await hit('resetNo')
 assert((await name()).includes('Market Empire'))
 await hit('exit');await hit('resetAsk');await hit('resetYes')
 assert.equal((await read()).won,false)
 assert.equal((await read()).stores.length,1)
 assert.deepEqual(errors,[])
 console.log('PASS all tutorial steps, new game, resume, cancel, reset, trophy, exit and saved audio')
 break
}
case "empire": {
 await p.setViewportSize({width:1216,height:684})
 await p.goto(url);await ready();await hit('#pause')
 const g=await read()
 g.cash=600000;g.quest=12;g.sales=75
 g.stores=Array.from({length:3},(_,loc)=>({...g.stores[0],loc,depts:4,stock:[8,8,8,8],guide:3,staff:[{style:1,x:3.6,z:1.86},{style:2,x:-6,z:-1.47}]}))
 g.won=true
 await seed(g);await hit('#map')
 assert.equal((await read()).won,false)
 assert.equal(await p.locator('.branch').count(),10)
 assert(await disabled('go4'))
 await p.screenshot({path:'.tools/atlas.png'})
 await close()
 await hit('#stands');await hit('stand0');await hit('#stands')
 assert(await disabled('stand0'));await hit('stand1')
 await hit('#goal');await p.screenshot({path:'.tools/goals.png'})
 await hit('startOrder')
 await hit('#map')
 assert.equal((await read()).stores[0].kiosks,2)
 assert((await read()).stores[0].order.left>0)
 for(let i=3;i<10;i++){
 await hit('go'+i)
 await p.waitForTimeout(400)
 assert.equal((await read()).loc,i)
 assert(!(await p.textContent('#guide')).includes('undefined'))
 await hit('#map')
 }
 const built=await read()
 built.stores.forEach((s,i)=>Object.assign(s,{depts:4,kiosks:2,guide:3,staff:built.stores[0].staff,stock:[9,8,7,9],vip:1}))
 built.stores[0].kiosks=1
 await seed(built)
 for(let i=9;i>=3;i--){
 if(i!==9){await hit('#map');await hit('go'+i)}
 await p.waitForTimeout(2500)
 await p.screenshot({path:'.tools/market'+i+'.png'})
 }
 await p.setViewportSize({width:360,height:740})
 await hit('#map');await hit('go0');await hit('#stands');await hit('stand1')
 await p.waitForSelector('[data-act=exit]')
 assert((await name()).includes('Market Empire Complete'))
 await close();await p.reload();await ready()
 await hit('#pause')
 const done=await read()
 assert(done.won&&done.stores.length===10)
 assert(done.stores[0].order.left>0)
 assert.deepEqual(errors,[])
 console.log('PASS 10 maps, mission progress, legacy trophy, shops, final victory and endless reload')
 break
}
case "van": {
 await p.setViewportSize({width:1100,height:650})
 await p.goto(url);await ready()
 await p.screenshot({path:".tools/citrus.png"})
 for(let [x,y] of [[103,181],[191,362]]){
 await p.touchscreen.tap(x,y)
 assert((await panel()).includes("Oranges"))
 await close()
 }
 await hit("#rush");assert(await disabled("spend"));assert(!await disabled("free"))
 await hit("earn");assert((await panel()).includes("0 / 6 sales"))
 await hit("goals");assert.equal(await name(),"Market goals")
 await close()
 await hit("#pause");let g=await read()
 g.gems=3;g.free=240
 await seed(g);await hit("#rush");assert(await disabled("free"));await hit("spend")
 let spent=await read();assert.equal(spent.gems,0);assert.equal(spent.rush,60)
 spent.rush=0;spent.stamp=5
 let s=spent.stores[0]
 s.guide=3;s.spawn=4;s.delivery=2.9;s.nextOrder=1;s.remaining=0
 s.customers=[];s.stock.fill(0);s.hero.x=3.6;s.hero.z=1.79
 await seed(spent)
 await p.waitForFunction(()=>document.querySelector("#guide").textContent.includes("Grapes"))
 await p.screenshot({path:".tools/grapes.png"})
 await p.tap("#diamonds")
 assert((await panel()).includes("Watermelon in"));assert.equal((await read()).stamp,5)
 await p.screenshot({path:".tools/diamonds.png"})
 await close()
 await p.waitForFunction(()=>document.querySelector("#gems").textContent==="1",null,{timeout:32000})
 await hit("#pause");let earned=await read()
 assert.equal(earned.stamp,0);assert.equal(earned.gems,1)
 assert.equal(earned.stores[0].due,15)
 await p.reload();await ready();await hit("#diamonds")
 assert.equal((await read()).gems,1);assert((await panel()).includes("0 / 6 sales"))
 earned.stores[0].delivery=4.6
 await seed(earned)
 await p.waitForFunction(()=>document.querySelector("#guide").textContent.includes("Watermelon"))
 await p.screenshot({path:".tools/melon.png"})
 await hit("#diamonds");assert((await panel()).includes("Oranges in"))
 await close()
 assert.deepEqual(errors,[]);console.log("PASS – van, stand, all fruit, zero diamonds, automatic reward and save")
 break
}
case "mobile": {
await p.setViewportSize({width:390,height:844});await p.goto(url);await ready()
const tap=async s=>p.tap(s)
for(let [width,height] of [[390,844],[844,390],[320,568],[568,320],[907,510]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(300)
 const bad=await p.evaluate(()=>[...document.querySelectorAll("header button,footer button")].filter(b=>{let r=b.getBoundingClientRect();return r.x<0||r.right>innerWidth||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(b=>b.id))
 assert.deepEqual(bad,[]);console.log(width,height,"buttons outside or obscured",bad)
 if(width===320||width===568||width===907)continue
 for(const id of ["#music","#sfx","#diamonds","#goal","#pause","#map","#up","#stands","#rush"]){
 await tap(id)
 if(["#music","#sfx"].includes(id))continue
 assert(await p.isVisible("#overlay"))
 await tap("[data-act=back]")
 assert(await p.isHidden("#overlay"))
 }
 console.log("All HUD taps pass",width,height)
}
let cdp=await p.context().newCDPSession(p)
await tap("#pause");let a=(await read()).stores[0].hero;await close()
const send=(type,x,y)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y,id:1}]})
await send("touchStart",350,320);await send("touchMove",440,320);await p.waitForTimeout(510);await send("touchEnd")
await tap("#pause");let b=(await read()).stores[0].hero
assert(b.x>a.x);console.log("drag",a.x,b.x);await close()
for(let key of ["s","ArrowRight","a","ArrowUp"]){
 await p.keyboard.down(key);await p.waitForTimeout(270);await p.keyboard.up(key)
 await hit("#pause");let next=(await read()).stores[0].hero
 assert(Math.hypot(next.x-b.x,next.z-b.z)>.01);console.log("movement",key,Math.hypot(next.x-b.x,next.z-b.z));b=next;await close()
}
await p.setViewportSize({width:320,height:568})
let g=await read();g.level=23;g.gems=138;g.cash=12986;g.quest=12;g.sales=215
await seed(g)
console.log("late game at 320",await p.evaluate(()=>[...document.querySelectorAll("header button")].map(el=>[el.id,el.getBoundingClientRect().right])))
assert.deepEqual(errors,[]);console.log("PASS")
break
}
case "branches": {
await p.setViewportSize({width:1100,height:650})
await p.goto(url);await ready();await hit("#pause")
let g=await read()
g.cash=20000;g.gems=6;g.stores[0].staff=[{style:1,x:3.6,z:1.86,count:0}]
await seed(g);await hit("#pause")
await p.goto(url+"seed")
await p.evaluate(()=>{let d=JSON.parse(localStorage.getItem("SunnyMart.3"));delete d.stores[0].staff;localStorage.setItem("SunnyMart.3",JSON.stringify(d))})
await p.goto(url);await ready();await hit("#pause")
assert.equal((await read()).stores[0].staff.length,1)
await p.goto(url+"seed")
await p.evaluate(()=>localStorage.setItem("SunnyMart.3","{"))
await p.goto(url);await ready();await hit("#pause")
assert.equal((await read()).cash,20000)
await p.goto(url+"seed")
await p.evaluate(()=>{localStorage.clear();localStorage.setItem("SunnyMart.3",JSON.stringify({version:3,stores:[{hero:{},customers:[null,42]}],cash:20000}))})
await p.goto(url);await ready();await hit("#pause")
assert.deepEqual((await read()).stores[0].staff,[])
assert.equal((await read()).cash,20000)
console.log("Malformed, missing and backup save cases passed")
await close()
for(let [i,x,y,dx,dy,bx,by] of [[1,850,250,759,350,245,375],[2,665,219,615,355,775,489]]){
 await hit("#map");await hit("go"+i)
 await p.waitForFunction(()=>document.querySelector("#guide").textContent.includes("apple crate"))
 await p.touchscreen.tap(x,y)
 await p.waitForFunction(()=>document.querySelector("#guide").textContent.includes("4 / 4"))
 await p.mouse.click(dx,dy)
 await p.waitForFunction(()=>document.querySelector("#guide").textContent.includes("Stand at checkout"))
 await p.mouse.click(bx,by)
 await p.waitForFunction(()=>document.querySelector("#guide").textContent.includes("green pad"))
 await hit("#pause")
 let after=await read()
 assert.equal(after.loc,i);assert.equal(after.stocked,4*i);assert(after.earned>0);assert.equal(after.stores[i].guide,3)
 console.log("touch pickup, mouse stocking & payment in store",i,"sales",after.stores[i].sales)
 await close()
}
await p.reload();await ready();await hit("#map");assert.equal((await read()).loc,2)
await hit("go1");await hit("#pause")
assert.equal((await read()).stores[1].guide,3)
assert.deepEqual(errors,[]);console.log("BRANCH PASS")

break
}
default: {
await p.addInitScript(()=>{
 const create=AudioContext.prototype.createGain;window.gains=[]
 AudioContext.prototype.createGain=function(...args){let n=create.apply(this,args);if(gains.length<3)gains.push(n);return n}
})
await p.goto(url);await ready()
const audio=async()=>p.evaluate(()=>gains.map(n=>Math.round(n.gain.value*100)))
await hit("#music");assert.deepEqual(await audio(),[65,100,0]);await hit("#sfx");assert.deepEqual(await audio(),[0,0,0])
await p.reload();await ready()
assert.equal(await p.getAttribute("#music","aria-pressed"),"false");assert.equal(await p.getAttribute("#sfx","aria-pressed"),"false")
await hit("#sfx");assert.deepEqual(await audio(),[65,100,0]);await hit("#music");assert.deepEqual(await audio(),[65,100,100])
await hit("#sfx");assert.deepEqual(await audio(),[0,0,0]);assert.equal(await p.getAttribute("#music","aria-pressed"),"false")
await hit("#sfx");assert.deepEqual(await audio(),[65,100,100])
console.log("Music + SFX audio buses and persistence PASS")
for(const [k,title] of [["#goal","Market goals"],["#pause","Store paused"],["#up","Store upgrades"],["#map","Your markets"],["#rush","Rush Hour"]]){
 await hit(k);assert.equal(await name(),title);assert.deepEqual(await audio(),[0,100,100])
 if(k==="#goal")assert((await panel()).includes("Daily sales"))
 if(k==="#up"){assert(await disabled("buy2"));assert(await disabled("buy3"));assert(!await disabled("buy0"))}
 if(k==="#map")for(let i=0;i<3;i++)assert(await disabled("go"+i))
 if(k==="#rush"){assert(await disabled("spend"));assert(!await disabled("free"));assert.equal(await p.locator("[data-act=watch]").count(),0)}
 await close();assert.deepEqual(await audio(),[65,100,100])
 console.log(k,"menu, locked buttons, return PASS")
}
await p.keyboard.press("p");assert.equal(await name(),"Store paused");let g=await read()
await p.waitForTimeout(400);await p.keyboard.press("p");assert(await p.isHidden("#overlay"))
g.cash=100000;g.gems=6
await seed(g)
await hit("#up")
for(let i=0;i<4;i++){
 for(let j=0;j<6;j++){
 const before=await read(),cost=Math.round([40,60,95,120][i]*1.78**j/5)*5
 await hit("buy"+i);const after=await read()
 assert.equal(after.up[i],j+1);assert.equal(before.cash-after.cash,cost)
 }
 assert(await disabled("buy"+i));console.log("upgrade",i,"6 ranks, prices, cap PASS")
}
await close()
for(let i of [1,2,0,2,1,0]){
 await hit("#map");const before=await read()
 await hit("go"+i);let current=await read()
 assert.equal(current.loc,i);assert.equal(before.cash-current.cash,before.stores[i]?0:[0,3500,10000][i])
 console.log("travel",i,current.cash)
}
await hit("#rush");await hit("free");assert(await disabled("#rush"));let rushed=await read();assert.equal(rushed.rush,60);assert.equal(rushed.free,300)
rushed.rush=.18;await seed(rushed);await p.waitForFunction(()=>!document.querySelector("#rush").disabled)
await hit("#rush");assert(await disabled("free"));assert(!await disabled("spend"));await hit("spend")
assert.equal((await read()).gems,3);assert.equal((await read()).rush,60)
await hit("#pause");let frozen=await read();await p.waitForTimeout(350);await close();await hit("#pause")
let resumed=await read();console.log("Pause duration delta",resumed.time-frozen.time,"Rush free, cooldown and gems PASS")
await hit("tut");assert((await panel()).includes("Step 1 of 6"))
await hit("tutNext");assert((await panel()).includes("Step 2 of 6"))
await hit("tutPrev");assert((await panel()).includes("Step 1 of 6"))
await hit("tutExit");assert.equal(await name(),"Store paused")
await hit("exit");assert((await panel()).includes("Continue Game"))
await hit("play");assert(await p.isHidden("#overlay"))
console.log("Start menu, step-by-step tutorial, pause and exit PASS")
let won=await read();won.stores=Array.from({length:10},(_,loc)=>({...won.stores[0],loc,depts:4,kiosks:2,staff:[{style:1,x:3.6,z:1.86,count:0},{style:2,x:-6,z:-1.47,count:0}]}));won.won=false
await p.goto(url+"seed",{waitUntil:"load"});await p.evaluate(d=>localStorage.setItem("SunnyMart.3",JSON.stringify(d)),won);await p.goto(url);await ready()
assert((await name()).includes("Market Empire Complete"))
await close();assert.equal((await read()).won,true)
await p.reload();await ready();assert(await p.isHidden("#overlay"))
console.log("Victory screen and endless mode PASS")
assert.deepEqual(errors,[]);console.log("ALL PASS")
}
}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
