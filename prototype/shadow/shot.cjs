const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path')
const T={'.js':'text/javascript','.html':'text/html','.json':'application/json'}
const s=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0]);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]??'application/octet-stream'});r.end(b)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
await Promise.all(process.argv.slice(3).map(async n=>{const m=n.startsWith('m-');const p=await b.newPage({viewport:m?{width:390,height:844}:{width:1600,height:900},deviceScaleFactor:m?2:+process.argv[2]});p.on('pageerror',e=>console.log(n,e.message));p.on('console',e=>/error/i.test(e.text())&&console.log(n,e.text().slice(0,900)))
await p.goto(`http://localhost:${s.address().port}/page.html?p=${n}`);await p.waitForFunction(()=>document.title==='ok',null,{timeout:110000});await p.screenshot({path:`${__dirname}/out-${n}.png`,timeout:60000})}))
await b.close();s.close()})
