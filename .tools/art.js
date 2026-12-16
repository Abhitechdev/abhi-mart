import * as T from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
export const scene=new T.Scene(), cam=new T.OrthographicCamera(-10,10,6,-6,.1,120)
const view=document.querySelector('#world')
let renderer
export const angle=.305, tilt=.735, sin=Math.sin(angle),cos=Math.cos(angle)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,9),leaf=new T.DodecahedronGeometry(.5,0),tube=new T.CylinderGeometry(.5,.5,1,16),cone=new T.CylinderGeometry(.41,.5,1,14),soft=new RoundedBoxGeometry(1,1,1,1,.13)
const pyramid=new T.ConeGeometry(.5,1,10)
const materials=new Map(),gloss=new T.MeshLambertMaterial(),textures=new Map()
const white=0xfff9e9, dark=0x482829, brown=0xb46a38, gold=0xffbd17, red=0xf23b31, aqua=0x009d8e
export const colors=[red,gold,0x64cdfa,0xde8136,0xff8100,0x9844dc,0x008453,0x00bc91,0xff6992,0x544ecc,0x77bb22,0x996047,0xbc5a9e,0xe63550,0xf77d22,0xde911d,0xde5570,0x62a928,0xdfab19,0x219b84,0xff7699,0xf78164,0xb71946,0xff8122,0xf4a729,0xa45a36,0x8148b2]
export const names=['Apples','Bananas','Milk','Bread','Oranges','Grapes','Watermelon','Juice','Gelato','Blueberries','Pears','Cocoa','Muffins','Strawberries','Carrots','Honey','Cake','Kiwi','Pineapple','Tea','Donuts','Peaches','Cherries','Pumpkins','Cheese','Cookies','Plums']
export const symbols=['🍎','🍌','🥛','🍞','🍊','🍇','🍉','🥤','🍨','🫐','🍐','☕','🧁','🍓','🥕','🍯','🍰','🥝','🍍','🍵','🍩','🍑','🍒','🎃','🧀','🍪','🟣']
export const places=['Brookside','Palm Bay','Maple Hill','Frost Peak','Sunstone','Petal Park','Coral Keys','Metro Glow','Hayfield','Star Harbor']
export const catalog=[
 [0,1,2,3],[0,18,19,20],[0,21,15,25],[9,10,11,12],[10,14,15,25],
 [13,22,19,16],[18,17,2,20],[21,9,11,20],[0,23,24,25],[26,13,15,16]
]
export const product=(loc,i)=>i<4?catalog[loc][i]:i
export const itemName=(loc,i)=>names[product(loc,i)]
export const department=(loc,i)=>loc===0?['Apples','Bananas','Dairy','Bakery'][i]:itemName(loc,i)
export const stockZ=-3.52
// One plan per branch. All collision, signage, shopper routes and click targets use this data.
export const layouts=[
 {xs:[-5.7,-2,1.6,5.25],displays:[-4.35,-1.3,1.75,4.8],zs:[.18,.18,.18,.18],side:1},
 {xs:[5.7,2,-1.6,-5.25],displays:[4.5,1.4,-1.7,-4.8],zs:[-.18,.34,.34,-.18],side:-1},
 {xs:[1.78,-1.78,5.63,-5.63],displays:[1.64,-1.64,5.04,-5.04],zs:[.48,.48,-.38,-.38],side:1},
 ...[[1,3,0,2],[2,3,1,0],[3,1,0,2],[0,3,2,1],[2,0,1,3],[1,0,3,2],[2,1,3,0]].map((order,j)=>({
   side:j%2?1:-1,xs:order.map(i=>[-5.63,-1.83,1.83,5.63][i]),
   displays:order.map(i=>[-4.67,-1.55,1.55,4.67][i]),
   zs:order.map(i=>.39*Math.sin((i+1)*1.5+j*1.9))
 }))
].map(plan=>({...plan,till:[3.6*plan.side,2.95],bank:[5.92*plan.side,3.05]}))
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(g,geo,c,x,y,z,w,h,d){
 if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
 let o=new T.Mesh(geo,materials.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
const box=(g,c,x,y,z,w,h,d,round=true)=>mesh(g,round?soft:cube,c,x,y,z,w,h,d)
const orb=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,ball,c,x,y,z,w,h,d)
const cyl=(g,c,x,y,z,w,h,d=w)=>mesh(g,tube,c,x,y,z,w,h,d)
function batch(g){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),groups=new Map()
 g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material.isMeshLambertMaterial){
 if(!groups.has(o.geometry))groups.set(o.geometry,[]);groups.get(o.geometry).push(o)}})
 for(let [geo,objects] of groups){
 let b=new T.InstancedMesh(geo,gloss,objects.length)
 b.castShadow=true;b.receiveShadow=true
 objects.forEach((o,i)=>{b.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));b.setColorAt(i,o.material.color);o.removeFromParent()})
 g.add(b)
 }
 return g
}
function texture(key,w,h,fn){
 if(!textures.has(key)){
 const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 textures.set(key,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 }
 return textures.get(key)
}
const quad=new T.PlaneGeometry()
function print(g,m,x,y,z,w,h,flat=false){
 let s=new T.Mesh(quad,m);s.position.set(x,y,z);s.scale.set(w,h,1);s.rotation.x=flat?-Math.PI/2:0;g.add(s);return s
}
function sign(g,t,x,y,z,w,h,col='#fff5d3',bg='',flat=false){
 const m=texture(t+col+bg,768,192,(p,W,H)=>{
 if(bg){p.fillStyle=bg;p.beginPath();p.roundRect(5,5,W-10,H-10,36);p.fill()}
 p.font='150px Sunny';p.textAlign='center';p.textBaseline='middle';p.fillStyle=col;p.translate(W/2,H*.51);p.scale((W-54)/p.measureText(t).width,1);p.fillText(t,0,0)
 })
 return print(g,m,x,y,z,w,h,flat)
}
function shade(g,x,z,w,d,y=.016){
 let mat=texture('shade',128,128,p=>{let grad=p.createRadialGradient(64,64,6,64,64,64);grad.addColorStop(0,'#35142088');grad.addColorStop(.58,'#46213047');grad.addColorStop(1,'#60200b00');p.fillStyle=grad;p.fillRect(0,0,128,128)})
 return print(g,mat,x,y,z,w,d,true)
}
export const vanItem=s=>s.delivery<5?4+(s.special-3)%3:s.special
export const vanZ=t=>t<3?-1.3-1.8*(3-t)**2:t>19?-1.3+(t-19)**2:-1.3
const accents=[0xff8512,0x8340c5,0x038c54]
function fruit(g,i,x,y,z,s=1){
 const f=group(g,x,y,z);f.scale.setScalar(s)
 if(i===0){
 orb(f,0xf91e28,0,0,0,.36,.34,.36)
 orb(f,0xff8b69,-.068,.087,.119,.068,.08,.035)
 cyl(f,brown,0,.18,0,.032,.14).rotation.z=.26
 orb(f,0x85cb20,.077,.195,0,.19,.065,.11).rotation.z=.5
 }else if(i===1){
 for(let j=-1;j<=1;j++){orb(f,0xffce10,j*.082,.045,0,.13,.2,.42).rotation.x=-.32;orb(f,0xffed32,j*.08,.16,-.16,.12,.2,.12)}
 }else if(i===2){
 box(f,white,0,.07,0,.29,.48,.29);box(f,0x3dabff,0,.08,0,.3,.19,.3)
 box(f,0x2786ca,0,.34,0,.28,.09,.17)
 }else if(i===4){
 orb(f,0xff8100,0,0,0,.405,.395,.405)
 orb(f,0xffde73,-.07,.087,.15,.078,.074,.042)
 orb(f,0x6dba19,.055,.208,0,.26,.077,.13).rotation.z=.38
 cyl(f,0x794123,0,.192,0,.028,.101).rotation.z=-.1
 }else if(i===5){
 for(let k=0;k<3;k++)for(let j=0;j<3-k;j++){
 orb(f,(k+j)%2?0x8335cc:0xb455ea,(j-(2-k)*.5)*.127,.122-k*.132,.01,.17)
 }
 orb(f,0x79c61d,.067,.24,.017,.257,.079,.155).rotation.z=.45
 }else if(i===6){
 orb(f,0x087c42,0,0,0,.412,.408,.482)
 for(let j=-1;j<=1;j++)orb(f,0x88d82e,j*.094,0,0,.039,.418-.041*Math.abs(j),.496-.038*Math.abs(j))
 }else if(i===7||i===8||i===11||i===19){
 cyl(f,colors[i],0,0,0,.31,.35)
 cyl(f,white,0,.164,0,.34,.053)
 if(i===7)cyl(f,red,.06,.27,0,.04,.24).rotation.z=-.21
 else if(i===8){
 orb(f,0xffd986,-.07,.21,0,.21);orb(f,0xff689a,.07,.21,.02,.2);orb(f,red,.014,.31,0,.075)
 }else{
 cyl(f,i===19?0x91d338:0x572817,0,.19,0,.245,.02)
 orb(f,white,.155,.02,0,.16,.163,.07)
 }
 }else if(i===9||i===22){
 for(let j of [-1,1]){orb(f,colors[i],j*.084,-.008,0,.235);cyl(f,0x487b21,j*.055,.139,0,.024,.19).rotation.z=j*.53}
 if(i===9)orb(f,0x7185f1,0,.106,.04,.24)
 }else if(i===14){
 mesh(f,pyramid,0xff7314,0,0,0,.23,.4,.23).rotation.z=Math.PI
 orb(f,0x52be42,0,.216,0,.14,.19,.11)
 }else if(i===15||i===12){
 cyl(f,i===15?0xffae19:0x934e35,0,0,0,.32,.29)
 if(i===15){cyl(f,0xc46016,0,.185,0,.28,.08);cyl(f,0xfff5cc,0,0,0,.327,.103)}
 else{orb(f,0xff99bb,0,.153,0,.376,.211,.37);orb(f,red,0,.269,0,.095)}
 }else if(i===16||i===24){
 box(f,i===16?0xffe099:0xffc61b,0,0,0,.32,.27,.31)
 if(i===16){box(f,0xfe688b,0,0,0,.33,.055,.32);box(f,white,0,.137,0,.33,.077,.32);orb(f,red,0,.2,0,.128)}
 else for(let j of [-1,1])orb(f,0xd89012,j*.065,j*.05,.154,.075)
 }else if(i===20||i===25||i===17){
 cyl(f,i===17?0x89512f:0xd89547,0,0,0,.36,.15)
 cyl(f,i===17?0x98de2d:i===20?0xff87b0:0xffbc79,0,.078,0,.33,.04)
 if(i===20)cyl(f,0x783120,0,.099,0,.105,.02)
 else for(let j=0;j<5;j++)orb(f,0x77340e,Math.cos(j*1.257)*.093,.1,Math.sin(j*1.257)*.095,.044)
 }else if(i>=10){
 const col=i===13?0xff1745:i===18?0xffbf00:colors[i]
 orb(f,col,0,0,0,.352,i===18?.43:.35,.34)
 if(i===10)orb(f,0x94cd27,0,.141,0,.212)
 if(i===23)for(let j of [-1,1])orb(f,0xff9d10,j*.095,0,.018,.21,.298,.368)
 for(let j of [-1,1])orb(f,0x4cab2d,j*.052,.194,0,.089,i===18?.235:.129,.075).rotation.z=-j*.66
 if(i===13)for(let j of [-1,0,1])orb(f,0xffe693,.074*j,.034*j,.163,.037)
 }else{
 orb(f,0xe78e35,0,.045,0,.32,.33,.56)
 for(let k=-1;k<=1;k++)orb(f,0xffd48f,0,.202,k*.105,.22,.04,.05).rotation.y=-.25
 }
 return f
}
function pot(g,x,z,s=1){
 let a=group(g,x,0,z);a.scale.setScalar(s);shade(a,0,0,1.6,1.1)
 mesh(a,cone,0xe36832,0,.28,0,.7,.58,.7);cyl(a,0xff9154,0,.55,0,.74,.15);cyl(a,0x68402b,0,.63,0,.62,.03)
 for(let i=0;i<9;i++){let t=i*2.4;orb(a,[0x60b139,0xa2da32,0x2b9844][i%3],Math.sin(t)*.25,.86+i*.034,Math.cos(t)*.25,.29,.9,.29).rotation.z=-Math.sin(t)*.82}
}
function tree(g,x,z,k){
 let a=group(g,x,0,z);a.scale.setScalar(k);shade(a,0,0,3.7,2.7)
 cyl(a,0x965128,0,.7,0,.38,1.5)
 for(let j=0;j<4;j++)mesh(a,leaf,[0x409f50,0x71bc39,0x91cf32,0xa7dd42][j],Math.sin(j*4)*.51,1.53+j*.35,Math.cos(j*4)*.41,1.85,1.85,1.88)
 for(let j=0;j<5;j++)orb(a,0xff802a,Math.sin(j*4),1.5+j*.22,.7,.28)
}
function truck(g){
 shade(g,0,0,2.9,5.7)
 box(g,0x344252,0,.45,0,1.65,.35,3.95)
 box(g,white,0,1.32,-.61,1.9,1.66,2.83);box(g,aqua,0,1,1.27,1.85,1.39,1.49)
 box(g,0x31627c,0,1.39,1.37,1.89,.7,1.18)
 box(g,0x18c7ad,0,1.8,1.25,1.96,.19,1.48)
 box(g,0x18c7ad,0,.83,1.91,1.88,.45,.55)
 box(g,white,0,.52,2.11,1.94,.18,.15)
 for(let a of [-1,1]){
 for(let b of [-1,1]){cyl(g,0x33303a,a*.93,.44,b*1.29,.86,.24).rotation.z=Math.PI/2;cyl(g,white,a*1.06,.44,b*1.29,.48,.04).rotation.z=Math.PI/2}
 box(g,0xffef81,a*.64,.84,2.18,.36,.23,.09)
 }
 batch(g)
 for(let j=0;j<3;j++){
 const kit=group(g),paint=accents[j]
 box(kit,paint,0,1.8,1.25,1.99,.21,1.51)
 box(kit,paint,0,.83,1.91,1.91,.47,.58)
 box(kit,paint,0,2.165,-.6,1.84,.095,2.7)
 box(kit,white,0,2.209,-.79,1.65,.061,1.62)
 fruit(kit,j+4,0,2.58,-.78,3.22)
 sign(kit,['CITRUS','GRAPES','MELON'][j],0,2.247,.376,1.67,.51,'#ffffff','',true)
 vanSkins.push(batch(kit))
 }
}
function specialStand(g,side){
 const stall=group(g,-7.05*side,0,2.88)
 shade(stall,0,0,2.12,2.68)
 box(stall,0x875128,0,.44,0,1.38,.83,1.68)
 for(let j=0;j<3;j++)box(stall,0xf4aa57,0,.18+j*.278,0,1.44,.221,1.72)
 box(stall,0x553427,0,.85,0,1.43,.12,1.69)
 for(let k of [-1,1]){
 box(stall,0xffc875,k*.69,.94,0,.086,.24,1.77)
 box(stall,0xffc875,0,.94,k*.84,1.42,.24,.09)
 }
 batch(stall)
 specials=[]
 for(let j=0;j<3;j++){
 const row=group(stall)
 box(row,accents[j],0,.524,.887,1.35,.49,.071)
 sign(row,['CITRUS','GRAPES','MELON'][j],0,.534,.93,1.2,.36)
 batch(row)
 const units=[]
 for(let k=0;k<6;k++)units.push(batch(fruit(row,j+4,(k%2-.5)*.58,1.13,(Math.floor(k/2)-1)*.49,1.19)))
 specials.push({row,units})
 }
}
function palm(g,x,z,scale){
 const a=group(g,x,-.21,z);a.scale.setScalar(scale)
 shade(a,0,0,3.5,2.1)
 for(let j=0;j<7;j++)mesh(a,cone,j%2?0xab6231:0xbf7640,j*.052,.2+j*.342,0,.49-j*.027,.43,.49-j*.027)
 for(let j=0;j<9;j++){
 const b=group(a,.33,2.48,0);b.rotation.y=j*2.399
 const c=[0x009668,0x38bb3e,0x77d43c][j%3]
 b.rotation.z=.18*(j%3)
 orb(b,c,.57,.21,0,1.62,.23,.66).rotation.z=.29
 orb(b,c,1.28,.12,0,1.16,.18,.59).rotation.z=-.62
 }
 for(let j=0;j<3;j++)orb(a,0x92502b,.35+Math.cos(j*2.09)*.24,2.33,Math.sin(j*2.09)*.23,.43)
}
function seaside(g){
 box(g,0x15bcdb,0,-.28,0,85,.12,85,false)
 for(let i=0;i<3;i++){
 const size=11.3-i*.53
 const c=[0x82f2ef,0xfff4d0,0xffd389][i]
 box(g,c,.5,-.219+i*.022,0,2*size,.031,17.7-i*.74,false)
 }
 for(let j=-10;j<=10;j++){
 for(let i=0;i<3;i++){
 let x=12+(Math.sin(j*7+i)*.45+1)*2+i*2
 box(g,i===0?0xffffff:0x9df6f2,x,-.197,j*1.37+i*.38,.16,.038,1.24)
 box(g,0x83f6fa,j*1.71,-.19,9.8+i*2.1+Math.sin(j*43)*.59,1.08,.036,.13)
 }
 }
 for(let x of [-12.6,9.46])for(let z of [-6.3,-2.51,2.7,7.26])palm(g,x,z,.98+.11*Math.sin(z))
 for(let x of [-6.5,0,6.7])palm(g,x,-7,1.21)
 for(let z of [-4.25,.03,5.13]){
 const a=group(g,9.57,-.1,z)
 cyl(a,white,0,.62,0,.092,1.25)
 for(let j=0;j<10;j++){
 let t=j*Math.PI/5
 const b=group(a);b.rotation.y=t
 orb(b,j%2?0xff652c:white,.41,1.29,0,1.16,.29,.61).rotation.z=-.41
 }
 cyl(a,gold,0,1.57,0,.18,.16)
 }
 for(let x of [-5.85,5.85]){
 let a=group(g,x,.01,7.43);a.rotation.y=.34
 box(a,0xf36046,0,0,0,1.41,.06,.56);box(a,white,0,.063,0,.35,.07,.55)
 orb(a,0xffed61,.74,.23,.37,.52)
 }
}
function maple(g,x,z,scale){
 let a=group(g,x,-.23,z);a.scale.setScalar(scale)
 shade(a,0,0,3.5,2.1);cyl(a,0x804122,0,1,0,.39,2)
 for(let k of [-1,1])cyl(a,0x804122,k*.29,1.22,0,.2,1.2).rotation.z=-k*.64
 let autumn=[0xfa5021,0xff8823,0xffb518,0xcc3032]
 for(let i=0;i<6;i++)mesh(a,leaf,autumn[(i+Math.floor(Math.abs(z)))%4],Math.sin(i*3.75)*.64,1.71+i*.235,Math.cos(i*3.75)*.5,1.85,1.62,1.86)
}
function orchard(g){
 for(let i=-6;i<=6;i++){
 maple(g,-12.76,i*2.98,1.17)
 maple(g,9.92,i*2.68,.87+.18*Math.cos(i))
 maple(g,i*3.15,-7.95,1.33)
 }
 for(let j=0;j<8;j++){
 const z=j*2-7
 box(g,0x784026,11,.32,z,.22,1.19,.22)
 for(let y of [.18,.65])box(g,0xa15c30,11,y,z,.14,.18,2)
 let a=group(g,9.19,-.19,z+.59)
 for(let k=0;k<3;k++){
 let f=group(a,k*.56,k===1?.39:.21,.38*Math.sin(j+k))
 f.scale.setScalar(k===1?.92:.63)
 for(let i=0;i<6;i++)orb(f,k===2?0xffbc20:0xff7218,Math.sin(i*1.047)*.23,0,Math.cos(i*1.047)*.23,.42,.76,.41)
 cyl(f,0x487635,0,.42,0,.12,.28)
 }
 }
 for(let i=0;i<78;i++){
 let x=9*Math.sin(i*37.35),z=7.62+2.32*Math.cos(i*52)
 if(z<6.3)continue
 orb(g,[0xe84523,0xff920e,0xbc302e][i%3],x,z>7.3?-.23:-.032,z,.29,.052,.16).rotation.y=i
 }
}
function lodge(g){
 for(let i=-8;i<=8;i++)box(g,0x894127,i,2.71,-4.87,1.01,.32,1.51,false).rotation.x=.36
 box(g,0x653829,0,2.41,-4.18,16.86,.23,.31)
 for(let x of [-7.75,-3.54,3.54,7.75]){
 box(g,0x833e26,x,1.23,-4.88,.27,2.57,.47)
 cyl(g,0x462735,x,2.18,-4.12,.06,.58)
 cyl(g,brown,x,1.97,-4.12,.44,.18)
 orb(g,0xffc531,x,1.7,-4.12,.51,.66,.51)
 cyl(g,0x69342e,x,1.38,-4.12,.41,.1)
 }
 for(let j=0;j<23;j++)orb(g,j%2?0xffec7a:0xff9957,-8+j*.73,2.29-.29*Math.abs(Math.sin(j*Math.PI/6)),-4.08,.159)
}
// Exterior, trim, shop sign, two floor colors and the welcome mat.
export const themes=[null,null,null,
 [0xe7fbff,0x549cd9,0x1858a5,0x8ad2ed,0xe9fdff,'SNOW DAY'],
 [0xf9ba67,0xe16b37,0x96402a,0xffc581,0xffdd97,'OASIS'],
 [0xf7aec5,0xe95385,0x9a2461,0xffd2cf,0xffe7db,'BLOOM'],
 [0x17c8cc,0x078c93,0x135887,0xffdb9c,0xffedad,'ISLAND'],
 [0x434079,0x8548bf,0x41226b,0xc4b5fa,0x9edaf5,'DOWNTOWN'],
 [0xb4d554,0x9c432e,0x376338,0xf7bd7e,0xfbd994,'FARM FRESH'],
 [0x201648,0x3642ac,0x1d235f,0x969bfb,0xc8b8ff,'STARLIGHT']
]
function surround(g,loc){
 for(let k=0;k<21;k++){
 const x=k<9?(k-4)*2.52:k<16?10.33+(k%2)*.66:(k-18)*5.1
 const z=k<9?-7.58-.78*Math.sin(k*9):k<16?(k-12)*2.48:11.2+.37*Math.cos(k)
 const f=group(g,x,-.25,z)
 f.scale.setScalar((.82+.22*Math.sin(2.8*k))*(k>=16?.63:1))
 if(loc===3){
  cyl(f,brown,0,.65,0,.46,1.3)
  for(let j=0;j<3;j++){
   const d=3.15-j*.63
   mesh(f,pyramid,0x16747a,0,1.42+j*.93,0,d,2.35,d)
   mesh(f,pyramid,white,0,1.76+j*.93,0,d*.8,1.94,d*.8)
  }
 }else if(loc===4){
  if(k%3===0){
   for(let j=0;j<3;j++)cyl(f,[0xcc5e34,0xff9156,0xc35433][j],0,.44+j*.83,0,3.8-j*.43,.9)
  }else{
   cyl(f,0x229859,0,1.47,0,.75,3)
   for(let j of [-1,1]){
    box(f,0x24934d,j*.54,1.03+j*.22,0,1.1,.43,.56)
    cyl(f,0x41b853,j*.95,1.56+j*.22,0,.48,1.43)
    orb(f,0xff3872,j*.95,2.29+j*.22,0,.44)
   }
  }
 }else if(loc===5){
  cyl(f,0x85453b,0,1.15,0,.51,2.38)
  for(let j=0;j<6;j++)mesh(f,leaf,[0xff80ac,0xffd0db,0xffa8cc][j%3],Math.sin(j*2.4),2.14+.34*j,Math.cos(j*2.4),2.89,2.35,2.81)
  orb(f,0xff3d41,0,1.76,1.39,.61,.88,.61)
  cyl(f,gold,0,1.23,1.39,.14,.38)
 }else if(loc===6){
  cyl(f,0xffe4a2,0,.01,0,3.69,.28)
  if(k%3)palm(f,0,0,1.07)
  else{
   for(let j=0;j<5;j++)cyl(f,j%2?white:red,0,.39+j*.73,0,1.42-j*.1,.76)
   cyl(f,0xffeb64,0,4.07,0,1.18,.79)
   mesh(f,pyramid,red,0,4.84,0,1.89,.89,1.89)
  }
 }else if(loc===7){
  const h=3+k%4
  box(f,k%2?0x271e51:0x40549c,0,h/2,0,2.65,h,2.72)
  box(f,k%2?0xff59ba:0x23ebfa,0,h,0,2.8,.22,2.84)
  for(let i=-1;i<=1;i++)for(let j=1;j<h;j++){
   box(f,(i+j)%3?0x77e4ff:0xffaf46,i*.68,j,1.38,.36,.57,.05,false)
   box(f,i%2?0xffea83:0xbdaaff,-1.33,j,i*.7,.05,.6,.36,false)
  }
 }else if(loc===8){
  if(k%3===1){
   cyl(f,0xf3d08b,0,1.73,0,2.15,3.46)
   mesh(f,pyramid,red,0,4.1,0,2.92,1.81,2.92)
   for(let i=0;i<2;i++)box(f,white,0,2.68,1.21,.42,3.78,.13).rotation.z=.6+i*Math.PI/2
   orb(f,brown,0,2.68,1.47,.62)
  }else{
   for(let i=0;i<3;i++)box(f,0xffc340,(i%2)*.47,.34+i*.62,0,2.21,.65,1.49)
   fruit(f,23,.33,.55,1.06,3.19)
  }
 }else{
  const c=[0xff85be,0x49d5fa,0xffb232][k%3]
  mesh(f,leaf,0x6650ce,0,.68,0,2.36,2.12,2.04)
  orb(f,c,0,2.37,0,1.95)
  cyl(f,0xffefbb,0,2.37,0,3.19,.119).rotation.z=.47
  for(let j=0;j<3;j++)orb(f,white,j*1.23-1.66,1.43+j*.89,1.3,.21)
 }
 }
}
let kiosks=[]
function streetShops(g,side){
 kiosks=[7,8].map((id,i)=>{
 const stand=group(g,(i?4.95:-4.95)*side,0,6.19),col=colors[id]
 box(stand,col,0,.49,0,2.68,.97,1.2)
 for(let x of [-1,1]){
 cyl(stand,brown,1.16*x,1.21,-.44,.107,1.77)
 cyl(stand,0x352538,.92*x,.2,.58,.51,.14).rotation.x=Math.PI/2
 }
 box(stand,0xffe199,0,.98,0,2.82,.14,1.36)
 for(let j=-3;j<=3;j++)box(stand,j%2?col:white,j*.425,2.09,-.26,.43,.21,1.17).rotation.x=.17
 for(let j=-1;j<=1;j++)fruit(stand,id,j*.68,1.32,.17,1.38)
 const label=group(stand,0,2.01,.31);label.rotation.x=-.42
 box(label,0x4a2343,0,0,0,1.94,.52,.12)
 sign(label,names[id].toUpperCase(),0,0,.09,1.81,.43)
 return batch(stand)
 })
}
function building(g,loc){
 const theme=themes[loc]
 const wall=theme?.[1]??[0x24b8a0,0x0dacbb,0xa94c32][loc], trim=theme?.[2]??[red,0xff7338,0x792f33][loc]
 box(g,theme?.[0]??[0x92d451,0x2ebfd5,0xd4aa44][loc],0,-.5,0,100,.5,100,false)
 if(loc===1)seaside(g)
 if(loc===2)orchard(g)
 if(theme)surround(g,loc)
 box(g,0x8191a6,-10.23,-.23,0,3.22,.12,100,false)
 for(let j=-10;j<=10;j++)box(g,white,-11.55,-.16,j*2,.08,.03,.85,false)
 box(g,0xffe5bb,0,-.21,0,17.45,.32,12.5)
 if(!loc)for(let i=-12;i<12;i++)for(let j of [-1,1]){
 let z=j*(8.5+Math.abs(Math.sin(i*98))*3.5)
 for(let k=0;k<4;k++)orb(g,k===0?0xffe13c:0xfffccd,i*1.1+Math.sin(k*2.09)*.126,-.215,z+Math.cos(k*2.09)*.126,.187,.166,.187)
 }
 for(let i=-12;i<=12;i++)box(g,0xf3dcca,i*1.48,-.16,6.59,1.46,.23,1.45,false)
 if(!loc)for(let i=-8;i<=8;i++){
 tree(g,9.5+(i%2)*.68,i*2.4,.92+.16*Math.sin(i))
 tree(g,-12.75,i*2.54,1.2)
 tree(g,i*2.26,-7.5+.56*Math.cos(i),1.17)
 for(let j=0;j<3;j++){
 let x=8.85+Math.abs(Math.sin(i*42+j))*1.7,z=i*2+j*.6
 orb(g,[white,0xff6690,gold][j],x,.01,z,.25);orb(g,gold,x,.13,z,.12)
 }
 }
 box(g,0xa96239,0,-.145,0,16.45,.27,10.56,false)
 const woods=loc===2?[0xe89858,0xeaa862,0xe39554,0xf2b068,0xd98849]:[0xffcf89,0xffda96,0xffd18e,0xffce87,0xffd993]
 if(loc===1||theme){
 for(let j=0;j<10;j++)for(let i=0;i<16;i++)
 box(g,theme?theme[3+((i+(loc%2?j:Math.floor(j/2)))%2)]:((i+j)%2?0x87e6df:0xfff5db),-7.6875+i*1.025,-.06,-4.68+j*1.04,1.015,.121,1.03,false)
 }else for(let j=0;j<18;j++)for(let i=-1;i<6;i++){
 let x=-8.2+i*3.17+(j%3)*1.05,l=Math.max(-8.2,x),r=Math.min(8.2,x+3.17)
 if(l>=r)continue
 box(g,woods[(j*7+i*3+15)%5],(l+r)/2,-.06,-4.96+j*.582,r-l-.019,.12,.563,false)
 }
 box(g,wall,0,1.28,-5.24,16.76,2.74,.35,false)
 for(let x=-8;x<=8;x+=.46)box(g,0xffefca,x,.41,-5,.439,.84,.13,false)
 box(g,0xbb713a,0,.87,-4.91,16.65,.14,.18)
 box(g,white,0,2.73,-5.24,16.83,.2,.51)
 for(let x of [-5.7,5.7]){
 box(g,white,x,1.77,-5,4.22,1.64,.19)
 box(g,loc===2?0xffc653:0x7cd9ef,x,1.77,-4.875,3.99,1.4,.09)
 for(let k of [-1,1]){
 box(g,loc===2?0xffef99:0xcdf9ff,x+k*1.3,1.76,-4.81,.22,1.4,.038,false).rotation.z=-.58
 box(g,white,x+k*.74,1.77,-4.78,.09,1.48,.1)
 }
 box(g,white,x,1,-4.78,4.26,.16,.37)
 }
 if(loc===2)lodge(g)
 else for(let j=0;j<32;j++){
 let x=-8+j*.515,c=j%2?trim:white
 box(g,c,x,2.7,-4.7,.518,.16,1.15,false).rotation.x=.29
 box(g,c,x,2.39,-4.16,.52,.44,.16)
 }
 const board=group(g,0,2.47,-4.01);board.rotation.x=-.45
 box(board,0x81442b,0,0,0,6.28,1.31,.22);box(board,0xfff1be,0,0,.1,6.15,1.2,.18)
 box(board,theme?.[2]??[0x087d70,0x07629b,0x9b2926][loc],0,0,.19,5.99,1.05,.08)
 if(loc===0){
 sign(board,'ABHI',-.72,0,.245,2.35,.95,'#ffda48')
 sign(board,'MART',1.24,0,.245,2.05,.95)
 }else sign(board,places[loc].toUpperCase(),0,0,.245,4.68,.92,loc===1?'#fff4ad':'#ffdb6a')
 for(let i of [-1,1]){orb(board,gold,2.69*i,0,.26,.27)
 box(g,wall,i*8.2,.54,0,.35,1.17,10.54,false);box(g,white,i*8.2,1.15,0,.42,.17,10.56)
 for(let j of [-4.86,0,4.96]){box(g,trim,i*8.2,.75,j,.48,1.55,.5);box(g,white,i*8.2,1.55,j,.59,.18,.58)}
 pot(g,i*7.39,-4.23,1.17);if(i===layouts[loc].side)pot(g,i*7.34,4.42)
 for(let j=0;j<5;j++){box(g,wall,i*(3.47+j),.27,5.13,.96,.56,.26);box(g,white,i*(3.47+j),.57,5.13,1,.12,.29)}
 }
 for(let i of [-1,1]){box(g,trim,i*2.75,.65,5.13,.38,1.33,.4);orb(g,gold,i*2.75,1.39,5.13,.44)}
 box(g,wall,0,.008,5.45,5.1,.034,1.27)
 sign(g,theme?.[5]??['WELCOME','ALOHA','HARVEST'][loc],0,.033,5.53,3,.63,'#fff6c7','',true)
 for(let j=0;j<5;j++)for(let i of [-1,1])box(g,0xfff1be,layouts[loc].side*(1.89-j*1.4),.018,3.15+i*.46,.55,.025,.085)
 for(let j=0;j<3;j++){
 let x=layouts[loc].side*(-3.2+j*1.22)
 box(g,0xde8438,x,.024,4.17,.52,.046,.12).rotation.y=.54*layouts[loc].side
 box(g,0xde8438,x,.024,4.42,.52,.046,.12).rotation.y=-.54*layouts[loc].side
 }
}

function station(g,i,source){
 shade(g,.13,.12,3.6,2.24)
 const slot=i;i=product(currentLoc,i)
 let col=colors[i]
 if(source&&slot>=2){
 box(g,i===2?0x4cbddb:0xb45833,0,.95,0,2.1,1.9,1.14)
 box(g,white,0,1,.565,1.89,1.36,.09)
 box(g,i===2?0x29769f:0x592c28,0,1,.63,1.75,1.21,.06)
 for(let j=0;j<2;j++){
 box(g,white,0,.43+j*.59,.77,1.79,.08,.47)
 for(let k=0;k<4;k++)fruit(g,i,k*.414-.63,.63+j*.59,.73,.93)
 }
 }else{
 box(g,0x884024,0,.45,0,2.19,.9,1.19)
 for(let k=0;k<3;k++)box(g,k===1?0xe89240:0xf4aa57,0,.2+k*.29,0,2.28,.24,1.25)
 for(let side of [-1,1])box(g,0xb66632,side*1.016,.484,.626,.154,.96,.079)
 box(g,0x72402a,0,.89,0,2.25,.16,1.33)
 box(g,0xffce70,0,.99,.63,2.32,.17,.1)
 box(g,0xffce70,0,1.17,-.57,2.32,.48,.12)
 for(let k of [-1,1])box(g,0xfeb85b,k*1.12,1.08,0,.14,.31,1.25)
 if(source)for(let j=0;j<3;j++)for(let k=0;k<5;k++)fruit(g,i,k*.4-.8,1.12+j*.135,.35-j*.39,1.21)
 }
 if(source){
 let a=group(g,0,i>1?1.98:1.84,0);a.rotation.x=-.41
 box(a,col,0,0,0,2.13,.6,.17);sign(a,department(currentLoc,slot).toUpperCase(),0,0,.1,1.9,.48)
 }else{
 box(g,col,0,.53,.665,1.06,.52,.09);fruit(g,i,0,.52,.794,1.06)
 }
 batch(g)
}
function counter(g,{till,side}){
 let a=group(g,...[till[0],0,till[1]])
 shade(a,0,0,4.05,2.4)
 box(a,themes[currentLoc]?.[2]??[0x087e7c,0x06629f,0x7c3234][currentLoc],0,.51,0,2.26,1,1.37)
 box(a,themes[currentLoc]?.[1]??[0x19bbae,0x118ce1,0xb64825][currentLoc],0,.6,.06,2.23,.75,1.37)
 box(a,white,0,1.02,0,2.5,.19,1.56)
 box(a,0x34424c,-.43*side,1.11,0,1.32,.11,1.27)
 box(a,0x536271,-.43*side,1.17,0,.86,.02,.83)
 box(a,0x29303c,.62*side,1.31,0,.19,.45,.22)
 box(a,0x253a45,.63*side,1.65,0,.98,.65,.16).rotation.x=-.23
 sign(a,'OPEN',.63*side,1.69,.116,.82,.38,'#9dff6c')
 sign(a,'CHECKOUT',0,.63,.763,1.9,.43)
 batch(a)
 return box(a,0xff3239,-.43*side,1.2,0,.94,.045,.073)
}
function human(style){
 let root=group(scene),model=group(root),body=group(model),cap=style<3,vip=style===9
 if(vip)model.scale.setScalar(1.1)
 const skin=[0xffb279,0x99512e,0xf8a566,0xf7b688,0xb66138,0xffc49c,0x80452d,0xe48850,0xffc184,0xffcf9e][style]
 let shirt=[red,0x3189ff,0xf19819,0xff62a1,0x875aff,0x408be1,0x16c2ae,0xfa8049,0xffc11a,0x5b21b6][style],hair=[0x542926,0x38232c,0x682f1c,0x88381e,0x282133,0xf6a123,0x241c27,0x5d2c23,0xf89434,0x1e1b2e][style]
 shade(root,0,0,1.79,1.17,.04)
 let aura=null
 if(vip){aura=new T.Mesh(new T.RingGeometry(.84,1.02,36),new T.MeshBasicMaterial({color:0xffd53b}));aura.rotation.x=-Math.PI/2;aura.position.y=.065;root.add(aura)}
 box(body,cap?white:shirt,0,.79,0,.79,.85,.56)
 box(body,vip?0x251447:0x283856,0,.48,0,.67,.35,.5)
 if(vip){
 box(body,0xfff8dc,0,.85,.27,.3,.44,.06)
 orb(body,gold,0,.97,.31,.16,.11,.08)
 box(body,gold,0,.6,0,.83,.08,.59)
 }
 if(cap){
 box(body,aqua,0,.73,.22,.68,.65,.19)
 for(let s of [-1,1])box(body,aqua,s*.23,1.05,.259,.106,.27,.074)
 box(body,white,0,.8,.32,.37,.2,.025)
 orb(body,red,0,.8,.345,.13)
 }
 const head=group(body,0,1.58,0);head.rotation.x=-.24
 orb(head,hair,0,.12,-.09,1.19,1.18,1.13)
 box(head,skin,0,0,.081,1.04,.94,.92)
 for(let s of [-1,1]){
 orb(head,skin,s*.52,-.02,.03,.215,.31,.23)
 if(vip)box(head,0x151224,s*.23,.02,.55,.35,.21,.07)
 else{orb(head,0x2c1823,s*.223,.009,.55,.108,.174,.054);orb(head,white,s*.223+.017,.044,.579,.039)}
 orb(head,0xf68365,s*.359,-.13,.532,.17,.078,.032)
 orb(head,hair,s*.462,.25,.24,.206,.37,.42)
 }
 if(vip)box(head,gold,0,.05,.56,.86,.045,.06)
 orb(head,dark,0,-.163,.551,.14,.085,.033)
 if(cap){
 orb(head,shirt,0,.44,0,1.32,.71,1.26)
 orb(head,shirt,0,.352,.45,1.28,.155,.93)
 orb(head,white,0,.574,.525,.352,.316,.105)
 orb(head,gold,0,.593,.583,.212,.206,.05)
 orb(head,shirt,0,.794,0,.123)
 }else{
 for(let k=0;k<4;k++)orb(head,hair,k*.212-.34,.425+.07*Math.sin(k),.36,.48,.38,.41)
 if(style%2)for(let s of [-1,1])orb(head,hair,s*.52,.36,-.12,.47)
 }
 batch(body)
 let legs=[],arms=[]
 for(let side of [-1,1]){
 let leg=group(model,side*.211,.41,0)
 box(leg,0x283856,0,-.135,0,.26,.31,.27)
 box(leg,cap?shirt:white,0,-.29,.054,.331,.22,.47)
 box(leg,white,0,-.375,.057,.343,.084,.48);legs.push(batch(leg))
 let arm=group(model,side*.46,1,.015)
 orb(arm,shirt,0,-.108,0,.29,.424,.39);orb(arm,skin,0,-.367,.09,.31,.34,.316);arms.push(batch(arm))
 }
 const crown=group(model,0,2.25,0)
 cyl(crown,gold,0,0,0,.88,.27)
 for(let j=0;j<6;j++)orb(crown,vip&&j%2?0x38bdf8:0xffd905,Math.cos(j*1.047)*.38,.172,Math.sin(j*1.047)*.38,.153,.4,.15)
 if(vip)orb(crown,red,0,.02,.45,.15)
 batch(crown)
 let cart=group(model,0,0,.89)
 for(let side of [-1,1]){
 for(let j of [-1,1])cyl(cart,vip?gold:0x2b3749,side*.34,.138,j*.32,.262,.11).rotation.z=1.57
 box(cart,vip?0x7ee8fa:0xb0e1ef,side*.36,.565,0,.052,.58,.88)
 }
 box(cart,vip?gold:0x4598bb,0,.329,0,.83,.13,.96)
 for(let k=-3;k<=3;k++)box(cart,vip?0x7ee8fa:0xb0e1ef,k*.12,.568,.435,.05,.51,.057)
 box(cart,vip?gold:shirt,0,.846,0,.892,.117,1)
 box(cart,vip?0x4c1d95:0x255a7c,0,.867,0,.73,.098,.823)
 box(cart,vip?gold:shirt,0,.984,-.481,1,.134,.115)
 batch(cart)
 let load=group(model)
 return {root,model,body,arms,legs,cart,crown,aura,load,style}
}
let vanSkins=[],specials=[],parcels=[]
let stage,van,scanner,selection,items=[],stalls=[],money=[],pads=[],cast=new Map(),pool=[],currentLoc=-1
function recycle(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.removeFromParent()}
export function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:"high-performance"})
 renderer.setClearColor(0xaadd80)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.add(new T.HemisphereLight(0xfffaff,0xffddda,1.88))
 let sun=new T.DirectionalLight(0xfff6de,1.93);sun.position.set(-6,13,5);scene.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:.5,far:40})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00036;sun.shadow.normalBias=.028
 van=group(scene);truck(van)
 for(let j=0;j<3;j++){
 const b=group(scene)
 box(b,0xf0a24e,0,0,0,.95,.58,.8)
 box(b,accents[j],0,.22,0,1.02,.15,.87)
 fruit(b,j+4,0,.41,0,1.55)
 b.visible=false;parcels.push(batch(b))
 }
 selection=group(scene)
 let ring=new T.Mesh(new T.RingGeometry(.719,.79,48),new T.MeshBasicMaterial({color:0xffffe1}));ring.rotation.x=-Math.PI/2;selection.add(ring)
}
export function rebuild(loc){
 if(currentLoc===loc)return
 currentLoc=loc
 if(stage)recycle(stage)
 stage=group(scene)
 let base=group(stage);building(base,loc);batch(base)
 const {xs,displays,zs,bank}=layouts[loc]
 scanner=counter(stage,layouts[loc])
 specialStand(stage,layouts[loc].side)
 streetShops(stage,layouts[loc].side)
 stalls=[];items=[];money=[]
 for(let i=0;i<4;i++){
 let a=group(stage,xs[i],0,stockZ),b=group(stage,displays[i],0,zs[i])
 station(a,i,true);station(b,i,false)
 let cloth=group(stage,xs[i],0,stockZ)
 box(cloth,colors[product(loc,i)],0,.72,0,2.3,1.46,1.4)
 for(let j=0;j<7;j++)box(cloth,j%2?white:colors[product(loc,i)],j*.31-.93,1.46,.02,.31,.084,1.37)
 sign(cloth,department(loc,i).toUpperCase(),0,.84,.715,2,.5)
 batch(cloth);stalls.push([a,b,cloth]);items[i]=[]
 for(let j=0;j<10;j++)items[i].push(batch(fruit(b,product(loc,i),(j%5-2)*.414,1.16+(j>4?.134:0),j>4?-.28:.219,1.08)))
 }
 const pay=group(stage,bank[0],0,bank[1])
 box(pay,0x0a9250,0,.037,0,1.92,.074,1.61);box(pay,0x68d650,0,.09,0,1.77,.06,1.46)
 sign(pay,'$',0,.13,0,.62,.95,'#ffffff','',true)
 for(let j=0;j<14;j++){
 let m=group(pay,(j%2-.5)*.67,.175+Math.floor(j/2)*.128,.03);m.rotation.y=Math.sin(j*76)*.23
 box(m,0x02934e,0,0,0,.66,.12,.44);box(m,0x65ec64,0,.069,0,.61,.04,.395);box(m,0xffff9e,0,.055,0,.14,.108,.45)
 money.push(batch(m))
 }
 pads=[]
}
export function setPads(list){
 for(let p of pads)recycle(p)
 pads=list.map(({x,z})=>{
 let a=group(stage,x,0,z)
 box(a,0x189448,0,.039,0,1.96,.077,1.52)
 box(a,0x87f34b,0,.091,0,1.83,.046,1.4)
 box(a,0x27cc48,0,.124,0,1.68,.036,1.25)
 for(let j=0;j<2;j++)box(a,white,0,.16,0,j?.77:.227,.05,j?.227:.77)
 return batch(a)
 })
}
let width,height,span,focus=new T.Vector3(),cameraDir=new T.Vector3(sin*Math.cos(tilt),Math.sin(tilt),cos*Math.cos(tilt))
export function resize(w,h){
 width=w;height=h;renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2500000/(w*h))));renderer.setSize(w,h,false)
 span=Math.min(21,Math.max(13.78,21*h/w))
 cam.top=span/2;cam.bottom=-span/2;cam.right=span*w/h/2;cam.left=-cam.right;cam.updateProjectionMatrix()
}
export function project(x,z,y=0){
 let v=new T.Vector3(x,y,z).project(cam);return [(1+v.x)*width/2,(1-v.y)*height/2]
}
export function ground(x,y){
 let q=new T.Vector3(2*x/width-1,1-2*y/height,0).unproject(cam);q.addScaledVector(cameraDir,-q.y/cameraDir.y);return [q.x,q.z]
}
function animate(o,a,t){
 o.root.position.set(a.x,0,a.z)
 o.model.rotation.y=a.face||0
 let p=a.walk?Math.sin(t*12+a.x):0
 o.legs.forEach((v,j)=>v.rotation.x=(j?1:-1)*p*.61)
 o.arms.forEach((v,j)=>v.rotation.x=a.count&&o.style<3?-2.6:o.style>2?-1.1:(j?-1:1)*p*.55)
 o.body.position.y=Math.abs(p)*.083+.019*Math.sin(t*4)
 o.cart.visible=o.style>2;o.crown.visible=!!a.vip
 let held=o.style>2?(a.picked?1:0):a.count||0,key=held+'_'+currentLoc+'_'+a.type
 if(o.key!==key){
 for(let k of [...o.load.children])recycle(k)
 o.key=key
 if(held&&o.style>2)batch(fruit(o.load,product(currentLoc,a.type),0,1,.92,1.5))
 else for(let i=0;i<held;i++){
 let b=group(o.load,0,2.34+i*.279,0)
 box(b,0xfbb768,0,0,0,1,.28,.78);box(b,0xbd6d34,0,.114,0,1.04,.057,.81)
 fruit(b,product(currentLoc,a.type),0,.035,.406,.655);batch(b)
 }
 }
 o.load.rotation.z=p*.04
 if(o.aura)o.aura.scale.setScalar(1+.06*Math.sin(t*5))
}
export function draw(s,t,dt){
 const a=s.hero
 let pan=Math.max(0,1-cam.right/10.25)
 focus.set(a.x*pan*1.63,.85,a.z*pan*1.28+.1)
 cam.position.copy(focus).addScaledVector(cameraDir,39);cam.lookAt(focus);cam.updateMatrixWorld()
 selection.position.set(a.x,.079,a.z)
 const cargo=vanItem(s),elapsed=s.delivery
 van.position.set(-10.1,-.15,vanZ(elapsed))
 const travel=(elapsed-3.28)/1.72
 const reserved=s.customers.filter(c=>c.type===s.special&&!c.picked).length
 for(let j=0;j<3;j++){
 vanSkins[j].visible=cargo===4+j
 const {row,units}=specials[j]
 row.visible=s.special===4+j
 if(row.visible)units.forEach((o,k)=>o.visible=k<s.remaining+reserved)
 const parcel=parcels[j]
 parcel.visible=vanSkins[j].visible&&travel>=0&&travel<1
 if(parcel.visible){
 const end=-7.05*layouts[s.loc].side
 parcel.position.set(-10.1+(end+10.1)*travel,2.4-travel+Math.sin(Math.PI*travel)*1.84,-1.75+4.63*travel)
 parcel.rotation.y=travel*Math.PI*2
 }
 }
 kiosks.forEach((o,i)=>o.visible=i<s.kiosks)
 stalls.forEach(([a,b,c],i)=>{a.visible=b.visible=i<s.depts;c.visible=!a.visible;items[i].forEach((o,j)=>o.visible=j<s.stock[i])})
 money.forEach((m,j)=>m.visible=j<Math.ceil(s.due/8))
 scanner.visible=s.scan>0;scanner.position.z=Math.sin(t*14)*.49
 const live=[a,...s.staff,...s.customers]
 for(let [k,o] of cast)if(!live.includes(k)){o.root.visible=false;pool.push(o);cast.delete(k)}
 for(let k of live){
 let look=k.vip?9:k.style
 if(!cast.has(k)){
 let j=pool.findIndex(v=>v.style===look)
 let o=j<0?human(look):pool.splice(j,1)[0];o.root.visible=true;cast.set(k,o)
 }
 animate(cast.get(k),k,t)
 }
 renderer.render(scene,cam)
}
