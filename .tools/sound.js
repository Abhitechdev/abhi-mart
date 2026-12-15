export class SoundEngine{
 constructor(g){this.g=g;this.beat=0;this.next=0;this.muted=false}
 unlock(){
 try{
 if(!this.ctx){
 const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
 this.master=c.createGain();this.master.connect(c.destination)
 this.buses=[0,1].map(()=>{let a=c.createGain();a.connect(this.master);return a})
 this.brush=c.createBuffer(1,Math.floor(c.sampleRate*.09),c.sampleRate)
 let b=this.brush.getChannelData(0)
 for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*(1-i/b.length)**3
 this.mix()
 }
 if(!this.muted&&this.g.sfx&&this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
 }catch{this.ctx=null}
 }
 mix(){
 if(!this.ctx)return
 const off=this.muted||!this.g.sfx
 this.master.gain.value=off?0:.65
 this.buses[0].gain.value=+this.g.sfx;this.buses[1].gain.value=+(this.g.music&&this.g.sfx)
 if(off&&this.ctx.state==='running')this.ctx.suspend().catch(()=>{})
 else if(!off&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 note(n,len=.24,v=.08,delay=0,type='sine',music=0){
 let c=this.ctx;if(!c||this.muted||!this.g.sfx||(music&&!this.g.music))return
 let t=c.currentTime+delay,a=c.createGain(),o=type==='brush'?c.createBufferSource():c.createOscillator()
 if(type==='brush')o.buffer=this.brush
 else{o.type=type;o.frequency.value=440*2**((n-69)/12)}
 a.gain.setValueAtTime(.00001,t);a.gain.exponentialRampToValueAtTime(v,t+.007);a.gain.exponentialRampToValueAtTime(.00001,t+len)
 o.connect(a);a.connect(this.buses[music]);o.start(t);o.stop(t+len+.02)
 }
 play(k,n=0){
 let chords={delivery:[67,74,79],pickup:[63+n*2,70+n*2],cash:[85,93,97],stock:[44,81],unlock:[60,64,67,72,76],level:[67,71,74,79],vip:[72,76,79,83,86,91,95],click:[73],sale:[84],pad:[56+n*10]}
 if(['stock','cash','pickup'].includes(k))this.note(0,.09,.057,0,'brush')
 chords[k].forEach((m,i)=>this.note(m,['level','unlock','vip','cash'].includes(k)?.57:.17,k==='sale'?.035:.115,i*(k==='pickup'?.026:.072),k==='pickup'||k==='stock'?'triangle':'sine'))
 }
 update(){
 let c=this.ctx;if(!c||!this.g.music||!this.g.sfx||this.muted||c.state!=='running')return
 if(this.next<c.currentTime)this.next=c.currentTime
 while(this.next<c.currentTime+.09){
 let i=this.beat%16,bar=Math.floor(this.beat/16)%8,fast=this.g.rush>0
 let chord=[[48,59,64,67,74],[45,55,60,64,71],[41,52,57,60,67],[43,53,59,62,69],[40,55,59,62,67],[45,55,61,64,70],[38,53,57,60,64],[43,53,59,64,69]][bar]
 let d=this.next-c.currentTime
 const hit=(n,l,v,type='sine',delay=0)=>this.note(n,l,v,d+delay,type,1)
 if([0,6,8,14].includes(i))hit(chord[0]-12+(i===6||i===14?7:0),.49,.137,'triangle')
 if([0,3,7,10,14].includes(i))chord.slice(1).forEach((n,j)=>hit(n,.43,.029,'sine',j*.009))
 if(i%2===0)hit(0,.075,i%4?.046:.023,'brush')
 if([2,5,8,12,15].includes(i)&&Math.random()>.22){
 let n=chord[1+((bar+i+Math.floor(this.beat/128))%4)]+12
 hit(n,.33,.052,'triangle');hit(n+12,.089,.02);if(fast)hit(n+7,.45,.031)
 }
 this.beat++;this.next+=60/(115*(fast?1.15:1)*4)
 }
 }
}
