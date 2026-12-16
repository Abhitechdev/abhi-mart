// Three real-time takes from prepared store states. No gameplay speed changes.
window.init=()=>{
 setup()
 resizePage()
 if(h>w) {
   cam.top=8.35
   cam.bottom=-cam.top
   cam.right=cam.top*w/h
   cam.left=-cam.right
   cam.updateProjectionMatrix()
   scale=1.21
 }
}
function startTake(loc){
 g=newGame()
 audio=new SoundEngine(g)
 g.level=7+loc;g.cash=1850;g.gems=12;g.quest=8;g.sales=71;g.rush=45
 g.loc=loc
 g.stores=Array.from({length:loc+1},(_,i)=>store(i))
 const s=g.stores[loc],plan=layouts[loc]
 s.depts=loc===0?2:4
 s.stock=loc===0?[6,9,0,0]:[9,8,9,9]
 s.guide=3
 if(places.length>3&&loc>0)s.kiosks=2
 s.vip=loc===0?40:loc===5||loc===1?6:8
 s.staff=[{style:1,x:plan.till[0],z:1.86,count:0}]
 if(loc>0)s.staff.push({style:2,x:-6*plan.side,z:-1.45,count:0,type:0})
 sim=createSim(g,{refresh,toast:()=>{},sound:()=>{},celebrate:()=>{},pop})
 for(let j=0;j<240;j++)sim.tick(1/30)
 particles=[]
}
window.snap=i=>{
 const j=i%124,part=Math.floor(i/124),loc=places.length===3?part:[0,5,9][part]
 if(!j)startTake(loc)
 const plan=layouts[loc],item=[0,1,2][part]
 if(j===0)sim.target(plan.xs[item],-2.32)
 if(j===31)sim.target(plan.displays[item],plan.zs[item]-1.22)
 if(j===48){
   if(loc===0)sim.target(plan.displays[2],plan.zs[2])
   else sim.target(...plan.bank)
 }
 if(j===104&&loc===0)sim.target(...plan.bank)
 if(j===112&&loc===0&&sim.state.depts!==3)throw Error('Missed dairy unlock')
 sim.tick(1/48);sim.tick(1/48);time+=1/24
 draw(sim.state,time,1/24)
 bubbles(1/24)
 ctx.save()
 ctx.globalCompositeOperation='destination-over'
 ctx.drawImage(view,0,0,w,h)
 ctx.restore()
 return fx.toDataURL('image/jpeg',.95)
}
