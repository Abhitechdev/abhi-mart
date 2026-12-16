// Render key art using the same models as the shop.
export function portrait(width,height){
 van.visible=false;selection.visible=false
 const wide=width>height,square=width===height
 const ratio=width/height,k=wide?3.12:square?4.23:4.78
 renderer.setPixelRatio(1);renderer.setSize(width,height,false)
 renderer.setClearColor(0,0)
 cam.left=-ratio*k/2;cam.right=-cam.left;cam.top=k/2;cam.bottom=-k/2
 cam.position.set(0,4,18);cam.lookAt(0,0,0);cam.updateProjectionMatrix()
 let guy=human(0)
 guy.root.position.set(wide?1.24:.31,wide?-1.35:-2.25,0)
 guy.model.rotation.y=-.34
 guy.root.scale.setScalar(wide?1.14:1.21)
 guy.body.children[0].rotation.x=.055
 guy.arms[0].rotation.x=-2.04;guy.arms[0].rotation.z=-.9
 guy.arms[1].rotation.x=-1.36
 guy.legs[0].rotation.x=-.62
 guy.cart.visible=false;guy.crown.visible=false
 let apple=fruit(scene,0,wide?.21:-.75,wide?.127:-.67,.97,2.75)
 apple.rotation.z=.27
 for(let i=-6;i<=6;i++){
 let x=i*.62
 fruit(scene,i%4===0?1:0,x,(-k/2)+.45+.19*Math.sin(i*5),2.36,2.4).rotation.z=Math.cos(i)*.33
 }
 for(let i=-7;i<=7;i++){
 box(scene,i%2?0xff3632:white,i*.55,-k/2+.15,-2,.56,.76,1.26).rotation.x=.4
 }
 renderer.render(scene,cam)
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 let p=canvas.getContext('2d'),bg=p.createLinearGradient(0,0,0,height)
 bg.addColorStop(0,'#0268de');bg.addColorStop(.65,'#18dfff');bg.addColorStop(1,'#a5fa48')
 p.fillStyle=bg;p.fillRect(0,0,width,height)
 p.save();p.translate(width*.55,height*.58)
 for(let i=0;i<24;i++){p.rotate(Math.PI/12);p.fillStyle='#ffffff29';p.beginPath();p.moveTo(0,0);p.lineTo(width*2,-height*.21);p.lineTo(width*2,height*.14);p.fill()}
 p.restore()
 for(let i=0;i<22;i++){
 let x=(i*.413%1)*width,y=(i*.164%1)*height,r=width*(.009+.004*Math.sin(i))
 p.fillStyle='#fff7ab';p.beginPath();p.moveTo(x,y-r*1.65);p.lineTo(x+r*.25,y-r*.2);p.lineTo(x+r,y);p.lineTo(x+r*.25,y+r*.2);p.lineTo(x,y+r*1.65);p.lineTo(x-r*.25,y+r*.2);p.lineTo(x-r,y);p.lineTo(x-r*.25,y-r*.2);p.fill()
 }
 p.drawImage(view,0,0)
 p.save();p.translate(width*(wide?.265:.49),height*(wide?.398:square?.246:.195));p.rotate(-.083)
 p.textAlign='center';p.textBaseline='middle';p.lineJoin='round'
 let size=width*(wide?.139:square?.18:.238)
 for(let i=0;i<2;i++){
 let title=i?'MART':'ABHI'
 p.save();p.translate(0,(i-.5)*size*.852)
 p.font=size+'px Sunny';p.letterSpacing=(size*.055)+'px'
 p.scale(Math.min(1.12,width*(wide?.42:.78)/p.measureText(title).width),1.1)
 for(let [off,w,c] of [[.092,.153,'#102652'],[.042,.157,'#142754'],[0,.13,'#142754'],[0,.059,'#fff9dc']]){
 p.lineWidth=size*w;p.strokeStyle=c;p.strokeText(title,0,off*size)
 }
 let ink=p.createLinearGradient(0,-size*.32,0,size*.32)
 ink.addColorStop(0,i?'#fffbc7':'white');ink.addColorStop(.47,i?'#ffe61b':'#fffdec');ink.addColorStop(1,i?'#ff930d':'#acebff')
 p.fillStyle=ink;p.fillText(title,0,0);p.restore()
 }
 p.restore()
 return canvas.toDataURL('image/jpeg',.965)
}
