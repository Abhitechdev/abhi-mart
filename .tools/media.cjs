const {chromium}=require('playwright-core'),fs=require('node:fs'),{buildSync}=require('esbuild'),{spawn}=require('child_process')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const cover=process.argv[2]==='covers'
let game=read('game.js').split('async function start()')[0]
let art=read('art.js').replace('alpha:false','alpha:true')+'\n'+read('cover.js')
const contents=art+'\n'+read('sim.js').split('\n').slice(1).join('\n')+'\n'+read('sound.js')+'\n'+game.split('\n').slice(4).join('\n').replaceAll('art.','').replace(",view=$('#world')","").replaceAll('function resize()', 'function resizePage()')+'\n'+read('record.js')
const js=buildSync({stdin:{contents,resolveDir:__dirname},bundle:true,write:false,minify:true}).outputFiles[0].text
let html=read('page.html').replace("FONTDATA",fs.readFileSync(__dirname+'/node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2').toString('base64')).replace("GAMESRC",()=>js)
const data=url=>Buffer.from(url.split(',')[1],'base64')
;(async()=>{
 fs.mkdirSync('submission',{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(let [width,height,name] of (cover?[[1920,1080,'landscape'],[800,1200,'portrait'],[800,800,'square']]:[[1920,1080,'landscape'],[1080,1620,'portrait']])){
 let p=await b.newPage({viewport:{width,height}})
 p.on('pageerror',e=>console.error(e));await p.setContent(html)
 await p.evaluate(async()=>{await document.fonts.load('20px Sunny');window.init()})
 let path='submission/'+name
 if(cover)fs.writeFileSync(path+'.jpg',data(await p.evaluate(()=>window.cover())))
 else{
 let ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','24','-i','-','-an','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',path+'.mp4'],{windowsHide:true,stdio:['pipe','inherit','inherit']})
 const exit=new Promise((a,r)=>{ff.on('error',r);ff.on('exit',code=>code?r(Error('ffmpeg '+code)):a())})
 const first=data(await p.evaluate(()=>window.cover()))
 for(let k=0;k<12;k++)ff.stdin.write(first)
 await p.reload();await p.setContent(html)
 await p.evaluate(async()=>{await document.fonts.load('20px Sunny');window.init();window.record()})
 for(let i=0;i<372;i++){
 let frame=data(await p.evaluate(i=>window.snap(i),i))
 if(i%120===0)console.log(name,i)
 if(!ff.stdin.write(frame))await new Promise(r=>ff.stdin.once('drain',r))
 }
 ff.stdin.end();await exit
 }
 await p.close();console.log(name,'done')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
