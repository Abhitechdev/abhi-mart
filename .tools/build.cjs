const fs=require("fs"), {buildSync}=require("esbuild"), {zipSync}=require("fflate")
const read=f=>fs.readFileSync(__dirname+"/"+f)
const j=buildSync({entryPoints:[__dirname+"/game.js"],bundle:true,minify:true,write:false,target:"es2020"}).outputFiles[0].text
const font=read("node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2")
const html=read("page.html").toString().replace("FONTDATA",font.toString("base64")).replace("GAMESRC",()=>j.replaceAll("</script","<\\/script")).replace("LICENSES",()=>read("node_modules/three/LICENSE")+"\n"+read("node_modules/@fontsource/fredoka/LICENSE"))
if(!html.includes("Sunny Mart"))throw Error("Missing template")
for(let path of ["index.html","Sunny-Mart-CrazyGames/index.html"]) fs.writeFileSync(path,html)
fs.writeFileSync("Sunny-Mart-CrazyGames.zip",zipSync({"index.html":Buffer.from(html)}))
console.log("HTML",Buffer.byteLength(html),"ZIP",fs.statSync("Sunny-Mart-CrazyGames.zip").size)
