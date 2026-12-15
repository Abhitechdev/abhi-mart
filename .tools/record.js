window.init=()=>{setup();resizePage()}
window.cover=()=>portrait(innerWidth,innerHeight)
window.record=(loc=0)=>{
 g=newGame();audio=new SoundEngine(g)
 g.level=7+loc;g.cash=1267;g.gems=12;g.quest=8;g.sales=71;g.rush=55
 g.loc=loc
 g.stores=Array.from({length:loc+1},(_,i)=>store(i))
 let s=g.stores[loc];s.depts=4;s.stock=[8,6,8,9];s.guide=3;s.vip=5
 s.staff=[{style:1,x:3.6,z:1.86,count:0},{style:2,x:-6,z:-1.45,count:0}]
 sim=createSim(g,{refresh,toast:()=>{},sound:()=>{},celebrate:()=>{},pop})
 for(let j=0;j<240;j++)sim.tick(1/30)
}
window.snap=i=>{
 const j=i%124,loc=Math.floor(i/124)
 if(j===0&&loc>0)window.record(loc)
 const plan=layouts[loc],item=[0,1,0][loc]
 if(j===0)sim.target(plan.xs[item],-2.32)
 if(j===33)sim.target(plan.displays[item],plan.zs[item]-1.22)
 if(j===58)sim.target(...plan.bank)
 sim.tick(1/48);sim.tick(1/48);time+=1/24
 draw(sim.state,time,1/24);bubbles(1/24)
 ctx.save();ctx.globalCompositeOperation='destination-over';ctx.drawImage(view,0,0,w,h);ctx.restore()
 return fx.toDataURL('image/jpeg',.94)
}
