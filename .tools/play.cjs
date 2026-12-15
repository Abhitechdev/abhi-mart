const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),{unzipSync}=require('fflate')
const data=unzipSync(fs.readFileSync('Abhi-Mart-CrazyGames.zip'))
assert.deepEqual(Object.keys(data),['index.html'])
const html=Buffer.from(data['index.html'])
assert.deepEqual(html,fs.readFileSync('index.html'))
assert.deepEqual(html,fs.readFileSync('Abhi-Mart-CrazyGames/index.html'))
;(async()=>{
 let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:1100,height:650},hasTouch:true}),errors=[]
 p.on('pageerror',e=>{console.log(e);errors.push(e)})
 await p.route('**/*',route=>route.fulfill({contentType:'text/html',body:html}))
 await p.addInitScript(()=>{
 const calls=window.calls=[]
 window.CrazyGames={SDK:{async init(){calls.push('init')},game:{settings:{muteAudio:true},addSettingsChangeListener(f){window.mute=f},loadingStart(){calls.push('load')},loadingStop(){calls.push('loaded')},gameplayStart(){calls.push('start')},gameplayStop(){calls.push('stop')},happytime(){calls.push('happy')}},data:{setItem(k,v){sessionStorage.setItem(k,v)},getItem(k){return sessionStorage.getItem(k)}},ad:{requestAd(){throw Error('Unexpected ad')}}}}
 })
 const ready=async()=>{await p.waitForSelector('#boot',{state:'hidden',timeout:20000});if(await p.isVisible('[data-act=play]'))await p.click('[data-act=play]')}
 const snap=async name=>p.screenshot({path:'.tools/'+name+'.png'})
 const state=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('SunnyMart.3')))
 const wait=s=>p.waitForFunction(s,null,{timeout:26000})
 await p.goto('https://shop.test/');await ready()
 assert.equal(await p.getAttribute('#music','aria-pressed'),'false')
 await p.evaluate(()=>window.mute({muteAudio:false}))
 await p.touchscreen.tap(337,158)
 await wait('document.querySelector("#guide").textContent.includes("4 / 4")')
 await snap('stack')
 await p.mouse.click(343,298)
 await wait('document.querySelector("#objective").textContent.includes("4/5")')
 await wait('document.querySelector("#guide").textContent.includes("Stand at checkout")')
 await p.mouse.click(767,483)
 await wait('document.querySelector("#money").textContent!=="$60"')
 await snap('money')
 await p.mouse.click(488,335)
 await wait('document.querySelector("#guide").textContent.includes("Brookside")')
 await p.click('#pause')
 let g=await state()
 console.log('stocked',g.stocked,'earned',g.earned,'departments',g.stores[0].depts,'SDK',await p.evaluate(()=>calls))
 assert.equal(g.stores[0].depts,2)
 assert(g.earned>0)
 await p.reload();await ready()
 await p.click('#pause');assert.equal((await state()).stores[0].depts,2)
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 await p.goto('about:blank')
 await p.addInitScript(()=>{
 if(!sessionStorage.getItem('SunnyMart.3')||sessionStorage.getItem('seeded'))return
 sessionStorage.setItem('seeded','1')
 let g=JSON.parse(sessionStorage.getItem('SunnyMart.3'))
 g.cash=4000;g.gems=15;g.level=7;g.quest=9;g.sales=100
 let s=g.stores[0];s.stock=[8,7,8,9];s.depts=4;s.hero.x=-1.5;s.hero.z=-1.48;s.due=72;s.vip=1;s.guide=3
 s.staff=[{style:1,x:3.6,z:1.86,count:0},{style:2,x:-6,z:-1.48,count:0}];sessionStorage.setItem('SunnyMart.3',JSON.stringify(g))
 })
 await p.goto('https://shop.test/');await ready();await p.waitForTimeout(1900);await snap('busy')
 await p.click('#map');await p.click('[data-act=go1]');await p.click('#pause')
 assert.equal((await state()).loc,1)
 await p.click('[data-act=back]');await p.click('#map');await p.click('[data-act=go0]')
 await p.click('#pause');assert.equal((await state()).stores[0].depts,4)
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
