import {planning} from './planning-route.mjs'
import {connections} from './connections.mjs'
import {checkout} from './invoices.mjs'
import {floor} from './floor.mjs'
import {accounts,combine} from './accounts.mjs'
import {controls} from './permissions.mjs'
import {requests} from './requests.mjs'
import {createServer} from 'node:http'
import {readFileSync,existsSync,statSync} from 'node:fs'
import {extname,resolve} from 'node:path'
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {DB,db} from './database.mjs'
import {handle} from '../Source/Office/worker/control.mjs'
const port=Number(process.env.PORT||8787),origin=process.env.BW_ORIGIN||'http://127.0.0.1:'+port
if(new URL(origin).origin!==origin||(!origin.startsWith('https://')&&origin!=='http://127.0.0.1:'+port))throw Error('Set BW_ORIGIN to the exact HTTPS origin')
const founder=db.prepare("SELECT email FROM users JOIN people ON uid=id WHERE role='founder'").get()?.email
if(!founder)throw Error('Create founder first')
db.exec("CREATE TABLE IF NOT EXISTS enquiries(id TEXT PRIMARY KEY, owner TEXT REFERENCES people(id), layout TEXT NOT NULL, parish TEXT NOT NULL, state TEXT NOT NULL, changed TEXT NOT NULL)")
const versions=JSON.parse(readFileSync('Proof/versions.json'))
db.exec('CREATE TABLE IF NOT EXISTS starter_rotation(uid TEXT PRIMARY KEY REFERENCES users(uid))')
const pending=id=>db.prepare('SELECT uid FROM starter_rotation WHERE uid=?').get(id)
const sessions=new Map(),secure=origin.startsWith('https:')?'; Secure':''
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',webmanifest:'application/manifest+json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf',woff2:'font/woff2',ttf:'font/ttf',csv:'text/csv',txt:'text/plain',ico:'image/x-icon',jpeg:'image/jpeg',glb:'model/gltf-binary',wasm:'application/wasm'}
let attempts=0,changes=0
setInterval(()=>{attempts=0;changes=0;for(const [key,u] of sessions)if(u.until<Date.now())sessions.delete(key)},60000).unref()
const login=readFileSync('Runtime/login.html','utf8')
createServer(async(req,res)=>{
 const send=(code,data='',type='text/plain; charset=utf-8',headers={})=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN',...headers});res.end(data)}
 const redirect=(location,headers={})=>send(303,'','text/plain',{location,...headers})
 try{
 if(req.headers.host!==new URL(origin).host)return send(400)
 if(!['GET','HEAD','POST'].includes(req.method))return send(405)
 const url=new URL(req.url,origin),post=req.method==='POST'
 if(post&&req.headers.origin&&!req.headers.origin.startsWith('http://127.0.0.1')&&req.headers.origin!==origin)return send(403)
 let path=decodeURIComponent(url.pathname)
 if(/[\\\x00]/.test(path)||path.split('/').some(x=>x.startsWith('.')))return send(400)
 const key=req.headers.cookie?.match(/(?:^|; *)bw=([a-f0-9]{64})(?:;|$)/)?.[1],user=sessions.get(key),auth=user?.until>Date.now()
 let body=''
 if(post){
  let size=0,buf=[]
  for await(const b of req){size+=b.length;if(size>250000)return send(413);buf.push(b)}
  body=Buffer.concat(buf).toString()
 }
 if(path==='/logout'){
  if(!post)return send(200,'<form method=post><button>Sign out</button></form>','text/html')
  sessions.delete(key);return redirect('/',{'Set-Cookie':'bw=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax'+secure})
 }
 if(path==='/login'){
  if(!post)return send(200,login,'text/html; charset=utf-8')
  if(++attempts>30)return send(429,'Try again in one minute')
  const form=new URLSearchParams(body),email=form.get('email')?.trim().toLowerCase()||'',password=form.get('password')||''
  const u=db.prepare('SELECT * FROM users WHERE email=?').get(email)
  const hash=await promisify(scrypt)(password.slice(0,256),u?.salt||'missing',64,{N:32768,maxmem:67108864})
  if(!u||password.length>256||!timingSafeEqual(hash,Buffer.from(u.hash,'hex')))return send(401,login.replace('<form','<p>Check your email and password.</p><form'),'text/html; charset=utf-8')
  if(db.prepare('SELECT hash FROM users WHERE uid=?').get(u.uid)?.hash!==u.hash)return send(401)
  const token=randomBytes(32).toString('hex')
  sessions.delete(key);sessions.set(token,{uid:u.uid,email,until:Date.now()+28800000})
  let next=url.searchParams.get('next')||'/office.html'
  if(!/^\/[a-zA-Z0-9]/.test(next)||/[\\\r\n]/.test(next))next='/office.html'
  if(pending(u.uid))next='/change-password'
  return redirect(next,{'Set-Cookie':'bw='+token+'; Path=/; Max-Age=28800; HttpOnly; SameSite=Lax'+secure})
 }
 if(path==='/change-password'){
  if(!auth)return redirect('/login')
  if(!post)return send(200,readFileSync('Runtime/change.html'),'text/html; charset=utf-8')
  if(++changes>30)return send(429,'Try again in one minute')
  const form=new URLSearchParams(body),old=form.get('current')||'',pw=form.get('password')||''
  if(old.length>256||pw.length<16||pw.length>256||pw===old||pw!==form.get('confirm'))return send(400,'Use a different password of 16–256 characters and repeat it exactly. Go back and try again.')
  const u=db.prepare('SELECT * FROM users WHERE uid=?').get(user.uid)
  const derive=(p,s)=>promisify(scrypt)(p,s,64,{N:32768,maxmem:67108864})
  if(!timingSafeEqual(await derive(old,u.salt),Buffer.from(u.hash,'hex')))return send(403,'Incorrect current password.')
  const salt=randomBytes(24).toString('hex'),hash=(await derive(pw,salt)).toString('hex')
  db.exec('BEGIN')
  try{
   if(!db.prepare('UPDATE users SET salt=?,hash=? WHERE uid=? AND hash=?').run(salt,hash,u.uid,u.hash).changes)throw Error('Password already changed')
   db.prepare('DELETE FROM starter_rotation WHERE uid=?').run(u.uid)
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
  for(const [k,v] of sessions)if(v.uid===u.uid)sessions.delete(k)
  return redirect('/login',{'Set-Cookie':'bw=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax'+secure})
 }
 if(auth&&pending(user.uid))return redirect('/change-password')
 if(auth)user.role=db.prepare('SELECT role FROM people WHERE id=?').get(user.uid)?.role
 if(path==='/api/planning'){
  if(!auth)return send(401,'{"error":"Sign in"}','application/json')
  if(post&&req.headers['content-type']!=='application/json')return send(415)
  return planning(user,post,body,send,url)
 }
 if(path==='/planning.html'&&auth&&!['founder','manager','finance','estimator'].includes(user.role))return send(403,'Commercial planning access required')
 if(path==='/floor'||path==='/api/floor'||path==='/costs.csv'){
  if(!auth)return path==='/floor'?redirect('/login?next=/floor'):send(401)
  if(path==='/costs.csv')return !post&&['founder','manager','estimator'].includes(user.role)?send(200,readFileSync('Runtime/PrivateStudio/RFQ.csv'),'text/csv; charset=utf-8'):send(403)
  if(!['founder','finance','manager','production'].includes(user.role))return send(403)
  if(path==='/floor')return post?send(405):send(200,readFileSync('Runtime/floor.html'),'text/html; charset=utf-8')
  if(post&&req.headers['content-type']!=='application/json')return send(415)
  return floor(user,post,body,send)
 }
 if(path==='/api/accounts'||path==='/accounts'){
  if(!auth)return path==='/accounts'?redirect('/login?next=/accounts'):send(401)
  if(!['finance','founder'].includes(user.role))return send(403)
  if(path==='/accounts')return post?send(405):send(200,readFileSync('Runtime/accounts.html'),'text/html; charset=utf-8')
  if(post&&req.headers['content-type']!=='application/json')return send(415)
  return accounts(user,post,body,send)
 }
 if(path==='/connections'){
  if(!auth)return redirect('/login?next=/connections')
  if(user.role!=='founder')return send(403)
  return post?send(405):send(200,connections(origin),'text/html; charset=utf-8')
 }
 if(path==='/checkout'){
  if(!auth)return send(401)
  if(!post)return send(405)
  return checkout(user,new URLSearchParams(body),send,redirect)
 }
 if(path==='/api/requests'){
  if(!auth)return send(401)
  if(post&&req.headers['content-type']!=='application/json')return send(415)
  return requests(user,post,body,send)
 }
 if(path==='/api/control'){
  if(!auth)return send(401,'{"error":"Sign in again"}','application/json')
  const headers={'oai-authenticated-user-id':user.uid,'oai-authenticated-user-email':user.email}
  if(post){headers.origin=origin;headers['content-type']=req.headers['content-type']||''}
  const reply=await handle(new Request(url,{method:req.method,headers,body:post?body:undefined}),{DB,BW_FOUNDER_EMAIL:founder,BW_PAYMENT_HOST:process.env.BW_PAYMENT_HOST})
  if(reply.ok&&req.method==='GET'&&url.searchParams.get('view')==='impact'&&['founder','finance'].includes(user.role)){
   const report=await reply.json()
   if(report.summary)return send(200,JSON.stringify(combine(report,user)),'application/json')
  }
  return send(reply.status,Buffer.from(await reply.arrayBuffer()),reply.headers.get('content-type'))
 }
 if(post)return send(405)
 if(path==='/'||path==='/showroom')return redirect('/showroom/')
 const pub=path.startsWith('/showroom/')
 if(pub&&path!=='/showroom/sw.js'&&!controls().public&&(!auth||user.role==='customer'))return send(503,'Showroom paused. Existing customers can sign in at /login.')
 if(!pub&&!auth)return redirect('/login?next='+encodeURIComponent(url.pathname+url.search))
 if(path==='/requests')return send(200,readFileSync('Runtime/requests.html'),'text/html; charset=utf-8')
 if(!pub&&user.role==='customer'&&!/^\/(design\.html|account\.html|[a-zA-Z0-9_.-]+\.(css|woff2|ttf|svg|webp|png|webmanifest)|(?:shop|catalog|design-link|typebar|portable|draft-link|account|shared|walls|logic|impact|journey)\.js)$/.test(path))return path==='/office.html'?redirect('/requests'):send(403,'Staff access required')
 if(path.endsWith('/'))path+='index.html'
 const dir=resolve(pub?'Source/Showroom/dist':'Source/Office/public')
 const f=resolve(dir,pub?path.slice(10):path.slice(1)),ext=extname(f).slice(1)
 const sep=process.platform==='win32'?'\\':'/'
if(!f.startsWith(dir+sep)||!Object.hasOwn(mime,ext)||!existsSync(f)||!statSync(f).isFile())return send(404,'Missing file')
 let content=readFileSync(f)
 if(['js','html','mjs','webmanifest'].includes(ext)){
  content=content.toString().replaceAll(versions[0].url,'/showroom').replaceAll(versions[1].url,'')
  if(pub&&path==='/showroom/sw.js')content="self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('bucht-showroom-'))await caches.delete(k);await self.registration.unregister()})()))"
  if(pub&&ext==='html')content=content.replace('Review at Jack’s Hill ↗',controls().intake?'Request a quote':'Requests paused').replace('<button id=review>',controls().intake?'<button id=review>':'<button id=review disabled>')
  if(path==='/shop.js')content=content.replace("'company.html?design=","'/requests?design=").replace("'#orders'","'#design'")
  if(path==='/design.html')content=content.replace('Prepare a rehearsal →','Request a quote')
  if(pub&&ext==='js')content=content.replaceAll("'/company.html?design=","'/requests?design=").replaceAll("'#orders'","'#design'")
  if(ext==='html'&&!pub&&['founder','finance'].includes(user?.role))content=content.replace(/<body[^>]*>/i,m=>m+'<nav style="padding:12px 5%"><a href="/accounts">Showroom reconciliation</a></nav>')
  if(ext==='html'&&user?.role==='founder'&&!pub)content=content.replace(/<body[^>]*>/i,m=>m+'<nav style="background:#163a31;color:white;padding:12px 5%"><a style="color:white" href="/founder.html">Commercial switches</a>　<a style="color:white" href="/connections">Connections</a>　<a style="color:white" href="/requests">Quotes and orders</a>　<a style="color:white" href="/planning.html">Commercial planning</a></nav>')
  if(ext==='html'&&!pub&&['founder','manager','production','finance'].includes(user?.role))content=content.replace(/<body[^>]*>/i,m=>m+'<nav style="padding:10px 5%"><a href="/floor">Production register</a></nav>')
  if(ext==='html')content=content.replace(/<\/body>/i,'<footer style="padding:1rem;text-align:center"><a href="/requests">Quote requests</a>　<a href="/office.html">Office</a>　<a href="/change-password">Change password</a>　<a href="/logout">Sign out</a></footer></body>')
 }
 
if (['/shop.js','/showroom/shop.js','/company.js','/gen2.js','/factory21.js'].includes(path)) {
  content=content.toString().replace(/\[\s*0\s*,\s*1\s*,\s*4\s*\]/g,'[0,1,2,3,4]')
    .replace(/\[0,1,2,3,4\]\s*\[\s*random\(\s*3\s*\)\s*\]/g,'[0,1,2,3,4][random(5)]')
    .replaceAll('Use Mini, Base or Front wall.','Choose a catalogue layout.')
}
if (pub && ext==='html') {
  const slot=/<div\b[^>]*\sid\s*=\s*(?:"bill"|'bill'|bill)(?=\s|>)[^>]*>\s*<\/div>/i
  const guide='<details data-bw-quote style="margin:1.25rem 0;padding:1rem 0;border-block:1px solid currentColor;line-height:1.6;max-width:60ch"><summary style="cursor:pointer;font-weight:600;min-height:44px">What will my quote cover?</summary><p>Your selection describes a cassette configuration. It does not establish a turnkey home price.</p><p>Include your delivery parish with your request. Ask for an itemised breakdown of finishes, transport, installation, site work and taxes before accepting. Treat any item left out of the written quote as unconfirmed.</p><p>A request does not reserve production capacity or charge your card.</p></details>'
  const page=content.toString()
  if (slot.test(page)) {
    content=(page.includes('data-bw-quote')?page:page.replace(slot,m=>m+guide))
    .replace('Start with a Mini, a Base or a single front wall','Explore Mini, Base, MEGA, Loft study or Front wall')
    .replaceAll('No sales',controls().intake?'Quotes by request':'Requests paused')
  }
}
send(200,content,mime[ext])
 }catch(e){console.error(e.name,e.code||'');send(500,'Request failed')}
}).listen(port,'127.0.0.1',()=>console.log('Serving '+origin))
