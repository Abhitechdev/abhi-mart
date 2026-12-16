// Run from the project root. The legacy option reads the original build without switching branches.
const fs = require('node:fs')
const {execFileSync,spawn} = require('node:child_process')
const {chromium} = require('playwright-core')
const {buildSync} = require('esbuild')
const legacy = process.argv.includes('--legacy')
const brand = legacy ? 'Sunny' : 'Abhi'
const dir = 'Portal/'+brand+'-Mart'
fs.mkdirSync(dir,{recursive:true})
const read = f => fs.readFileSync(__dirname+'/'+f)
const source = f => legacy ? execFileSync('git',['show','deb6016:.tools/'+f],{encoding:'utf8'}) : read(f).toString()
const font = read('node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2').toString('base64')
const bytes = url => Buffer.from(url.split(',')[1],'base64')

async function covers(p){
  await p.setContent('<style>@font-face{font-family:Sunny;src:url(data:font/woff2;base64,'+font+')}</style>')
  for(const [name,width,height] of [['landscape',1920,1080],['portrait',800,1200],['square',800,800]]){
    const src='data:image/png;base64,'+read(width>height?'../assets/hero.png':'../assets/cover-portrait.png').toString('base64')
    const jpg = await p.evaluate(async({src,width:w,height:h,brand})=>{
      const img=new Image()
      img.src=src
      await Promise.all([img.decode(),document.fonts.load('100px Sunny')])
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const c=canvas.getContext('2d'),wide=w>h,sq=w===h
      c.imageSmoothingQuality='high'
      if(sq)c.drawImage(img,0,261,1024,1024,0,0,w,h)
      else c.drawImage(img,0,0,w,h)
      c.translate(w*(wide?.212:sq?.666:.50),h*(wide?.465:sq?.19:.255))
      c.rotate(wide?-.089:sq?-.059:-.064)
      const size=w*(wide?.133:sq?.165:.238)
      c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
      c.font=size+'px Sunny';c.letterSpacing=size*.04+'px'
      for(const [i,word] of [brand.toUpperCase(),'MART'].entries()){
        c.save()
        c.translate(0,(i-.5)*size*.84)
        c.scale(w*(wide?.36:sq?.535:.827)/c.measureText(word).width,1.075)
        for(const [off,stroke,ink] of [[.099,.163,'#0b204e'],[.055,.17,'#0c2455'],[0,.146,'#112d62'],[0,.049,'#ffffeb']]){
          c.lineWidth=size*stroke;c.strokeStyle=ink;c.strokeText(word,0,off*size)
        }
        const fill=c.createLinearGradient(0,-size*.32,0,size*.32)
        fill.addColorStop(0,i?'#fffbb6':'#ffffff')
        fill.addColorStop(.48,i?'#ffe527':'#ffffff')
        fill.addColorStop(1,i?'#ff940a':'#93eaff')
        c.fillStyle=fill;c.fillText(word,0,0)
        c.restore()
      }
      return canvas.toDataURL('image/jpeg',.96)
    },{src,width,height,brand})
    fs.writeFileSync(dir+'/'+name+'.jpg',bytes(jpg))
  }
}
function scene(){
  const game=source('game.js').split('async function start()')[0]
  const contents=[source('art.js'),source('sim.js').split('\n').slice(1).join('\n'),source('sound.js'),
    game.split('\n').slice(4).join('\n').replaceAll('art.','').replace(",view=$('#world')","").replace('function resize()', 'function resizePage()'),
    read('portal-scenes.js').toString()].join('\n')
  const js=buildSync({stdin:{contents,resolveDir:__dirname},bundle:true,write:false,minify:true}).outputFiles[0].text
  return source('page.html').replace('FONTDATA',font).replace('GAMESRC',()=>js)
}
async function videos(browser){
  const html=scene()
  for(const [name,width,height] of [['landscape',1920,1080],['portrait',1080,1620]]){
    const p=await browser.newPage({viewport:{width,height}})
    p.on('pageerror',e=>console.error(e))
    await p.setContent(html)
    const path=dir+'/'+name
    const first=bytes(await p.evaluate(async src=>{
      const cover=new Image()
      cover.src=src
      await Promise.all([document.fonts.load('20px Sunny'),cover.decode()])
      window.init()
      const cv=document.createElement('canvas')
      cv.width=innerWidth;cv.height=innerHeight
      cv.getContext('2d').drawImage(cover,0,0,cv.width,cv.height)
      return cv.toDataURL('image/jpeg',.99)
    },'data:image/jpeg;base64,'+fs.readFileSync(path+'.jpg').toString('base64')))
    const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','24','-i','-','-an','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',path+'.mp4'],{windowsHide:true,stdio:['pipe','inherit','inherit']})
    const finished=new Promise((resolve,reject)=>{ff.on('error',reject);ff.on('exit',code=>code?reject(Error('ffmpeg '+code)):resolve())})
    try{
      for(let i=-12;i<372;i++){
        const frame=i<0?first:bytes(await p.evaluate(n=>window.snap(n),i))
        if(!ff.stdin.write(frame))await new Promise(r=>ff.stdin.once('drain',r))
        if(i%124===0) console.log(brand,name,i)
      }
    }finally{ff.stdin.end()}
    await finished
    await p.close()
  }
}
;(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    if(process.argv.includes('--videos'))await videos(b)
    else await covers(await b.newPage())
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
