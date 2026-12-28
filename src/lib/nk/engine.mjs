// @ts-nocheck
// Original Bucht Werke planning sources, concatenated so the live site calls the same functions.
const types={SO:['Solid lower',24375,2.7],GL:['Louvre & glass',50965,4],DR:['Entry door',51627,4.6],SV:['Utility bay',25044,3.4],UP:['Upper solid',11728,1.5]},walls=['Front','Right','Rear','Left'],lens=[10,12,14,16,18,20],prices=[1644.99,1695.99,2317.50,2250,2750,3316.99]
const frameSpec=Object.freeze({width:50,lower:98,upper:26,depth:3.5,joint:.125})
function spanInches(n){return n*frameSpec.width+Math.max(0,n-1)*frameSpec.joint}
function fit(n,target,ends){
 const span=spanInches(n),room=target-ends
 return {span,left:room-span,maximum:Math.max(0,Math.floor((room+frameSpec.joint)/(frameSpec.width+frameSpec.joint)))}
}
const header='Planning_ID,Set,Outside_wall,Bay,Row,Code,Width_in,Height_in,Depth_in,Simulated_JMD,Status'
function sample(kind){
let rows=[header],full=kind==='Class 20',upper=kind==='Rail trial',n=upper?10:5
for(let j=0;j<(full?4:1);j++)for(let b=1;b<=n;b++)for(let r=0;r<=+upper;r++){
let k=r?'UP':upper?'SO':b===2||b===4?'GL':!j&&b===3?'DR':'SO'
rows.push(['BW-DEMO-001-'+'FRBL'[j]+String(b).padStart(2,'0')+(r?'U':'L'),1,walls[j],b,r?'Upper':'Lower',k,frameSpec.width,r?frameSpec.upper:frameSpec.lower,frameSpec.depth,types[k][1],'Planning only'].join(','))}
return rows.join('\n')
}
function parseCSV(csv){
let rows=csv.trim().replace(/^\uFEFF/,'').split(/\r?\n/);if(rows.shift()!==header||!rows.length||rows.length>8000)throw Error('Use the Bucht Werke position CSV with its 11 columns and 1–8,000 rows.')
let seen=new Set(),layout={},root='',n=0,q=0,upper=false,four=false,counts=Object.fromEntries(Object.keys(types).map(k=>[k,0])),money=0,h=0
let list=rows.map((r,i)=>{
let a=r.split(','),[id,set,wall,bay,row,k,w,ht,d,price,flag]=a,j=walls.indexOf(wall),up=row==='Upper',uid=String(+set).padStart(3,'0')+'-'+'FRBL'[j]+String(+bay).padStart(2,'0')+(up?'U':'L'),prefix=id.slice(0,-uid.length-1)
function fail(reason){throw Error('Line '+(i+2)+' • '+reason)}
if(a.length!==11||!/^BW-[A-Z0-9]{1,20}$/.test(prefix)||id!==prefix+'-'+uid||root&&prefix!==root||!/^\d{1,3}$/.test(set)||+set<1||+set>100||!/^([1-9]|10)$/.test(bay)||j<0||!['Upper','Lower'].includes(row)||!Object.hasOwn(types,k)||up!==(k==='UP')||flag!=='Planning only')fail('Unknown position, product or mixed design')
if(w!==String(frameSpec.width)||ht!==String(up?frameSpec.upper:frameSpec.lower)||d!==String(frameSpec.depth)||price!==String(types[k][1]))fail('Dimensions or planning price differ from catalogue')
if(seen.has(uid))fail('Duplicate bay');seen.add(uid);root=prefix
let pos=uid.slice(4);if(layout[pos]&&layout[pos]!==k)fail('Sets disagree');layout[pos]=k
q=Math.max(q,+set);n=Math.max(n,+bay);upper=upper||up;four=four||j>0;counts[k]++;money+=types[k][1];h+=types[k][2]
return {uid,id,k,wall,bay,row}
})
if((four&&n<3)||list.length!==q*n*(four?4:1)*(upper?2:1))throw Error('Incomplete wall, row or set. Compare with the customer map.')
return {list,counts,money,h:Math.round(h*10)/10,n,q,upper,four,root,layout}
}
function optimize(lo,up,rates,kerf,trim,cap=false){
let patterns=[]
lens.forEach((l,i)=>{if(rates[i]<=0)return
for(let a=0;a<=2;a++)for(let b=0;b<=5;b++)for(let c=0;c<=10;c++){
let len=cap?95*a+50*b+23*c:98*a+47*b+26*c
if(len&&len+trim+(a+b+c)*kerf<=12*l+1e-8)patterns.push({l,a,b,c,cost:Math.round(100*rates[i]),len})}})
let cache=new Map()
function dp(a,b,c){
if(!a&&!b&&!c)return {cost:0}
let id=(a*64+b)*32+c;if(cache.has(id))return cache.get(id)
let best={cost:Infinity}
for(let p of patterns){
if(p.a>a||p.b>b||p.c>c||a&&!p.a||!a&&b&&!p.b)continue
let next=dp(a-p.a,b-p.b,c-p.c)
if(next.cost+p.cost<best.cost)best={cost:next.cost+p.cost,p,next}}
cache.set(id,best);return best}
let bins={},tot=0,base=0,stock=0,boards=0,lots=0,memo={}
while(lo||up){let x=Math.min(10,lo),y=Math.min(10,up);lo-=x;up-=y;lots++
let result=memo[x+'-'+y]??=dp(2*x,2*(x+y),2*y)
if(!isFinite(result.cost))return null;tot+=result.cost;base+=(2*x+y)*Math.round(rates[2]*100)
while(result.p){let p=result.p,key=[p.l,p.a,p.b,p.c].join('-');(bins[key]??={...p,num:0}).num++;stock+=12*p.l;boards++;result=result.next}}
return {tot:tot/100,base:base/100,bins:Object.values(bins),stock,boards,lots}
}
function economics(v,vol=1){
let [build,setup,maint,support,dev,partner,fee,roy,units,months]=v,u=Math.floor(units*vol)*months
let own=build+months*maint+u*dev,lic=setup+months*(support+fee)+u*(partner+roy),gross=own-lic+fee*months+u*roy
return {u,own,lic,net:own-lic,gross,cap:u?(gross-fee*months)/u:null}
}

// Shared deterministic planning model. All monetary calculations use whole JMD.
const plansBW=[
 ['Mini',20,20,5,4],['Base',40,40,10,8],['MEGA · four bedrooms',40,40,10,10],['Loft study',40,40,10,8],['Front wall',0,0,0,2]]
const stagesBW=['Enquiry','Estimate','Price accepted','Invoice','Payment matched','Workshop queue','Assembly','Quality review','Packed','Dispatched','Handover','Books reconciled','Service request','Technical response','Closed','Cancelled','Refunded']
const casesBW={
 Standard:{},'Selling price −10%':{price:.9},'Inputs +15%':{cost:1.15},'Supplier delay':{delay:3},'Reduced shifts':{capacity:.55},'Demand −25%':{demand:.75},'Payment delay':{lag:4},'Combined downside':{price:.9,cost:1.15,capacity:.6,delay:2,lag:4,demand:.75,reject:3}}
function layoutBW(index){
 let [title,w,d,v,g]=plansBW[index],runs=w?[w,d-v,w,d-v]:[22],lengths=runs.map(x=>fit(0,12*x,8).maximum)
 let walls=lengths.map((n,j)=>Array.from({length:n},(_,i)=>!j&&i===Math.floor(n/2)?2:0))
 for(let layer=0;g&&layer<10;layer++)for(let row of walls)if(g){
  let i=index===4?(layer?3:1):layer%2?row.length-1-Math.floor(layer/2):layer/2
  if(row[i]===0){row[i]=1;g--}
 }
 return {walls,q:1,upper:false,title,w,d,v,runs}
}
const codesBW=['SO','GL','DR','SV','UP']
function validateBW(p){
 if(!p||!Array.isArray(p.walls)||![1,4].includes(p.walls.length)||!Number.isInteger(p.q)||p.q<1||p.q>100||typeof p.upper!=='boolean'||!p.walls.every(w=>Array.isArray(w)&&w.length>=1&&w.length<=10&&w.every(k=>Number.isInteger(k)&&k>=0&&k<4)))throw Error('Invalid bay schedule')
}
function estimateBW(p){
 validateBW(p)
 const n=p.walls.flat(),counts=codesBW.map((k,i)=>p.q*(i===4?(p.upper?n.length:0):n.filter(x=>x===i).length))
 const sum=arr=>arr.reduce((s,x,i)=>s+x*counts[i],0)
 const timber=(counts[0]+counts[1]+counts[2]+counts[3])*4635+counts[4]*2129
 return {counts,units:sum([1,1,1,1,1]),gross:sum(codesBW.map(k=>types[k][1])),hours:Math.round(10*sum(codesBW.map(k=>types[k][2])))/10,material:sum([10897.96,23571.96,23615.96,10897.96,5147.46]),labour:sum([1289.73,1910.72,2197.32,1624.11,716.52]),boards:sum([2,2,2,2,1]),timber}
}
function positionBW(p,id){
 validateBW(p)
 let rows=[header]
 for(let q=1;q<=p.q;q++)p.walls.forEach((row,j)=>row.forEach((v,i)=>{
  for(let u=0;u<=+p.upper;u++){
   let k=u?'UP':codesBW[v]
   rows.push([id+'-'+String(q).padStart(3,'0')+'-'+'FRBL'[j]+String(i+1).padStart(2,'0')+(u?'U':'L'),q,walls[j],i+1,u?'Upper':'Lower',k,frameSpec.width,u?frameSpec.upper:frameSpec.lower,frameSpec.depth,types[k][1],'Planning only'].join(','))
  }
 }))
 return rows.join('\n')
}
function customerBW(i){
 const n=2+((i*13)%8),four=i%5===1&&n>=3
 const p={walls:Array.from({length:four?4:1},(_,j)=>Array.from({length:n},(_,x)=>x===0&&!j?2:(i+x+j)%5===0?3:(i+x+j)%3===0?1:0)),q:1,upper:i%4===0}
 const id='BW-SIM'+String(i).padStart(3,'0')
 return {id,p,...estimateBW(p),week:1+Math.floor((i-1)/10),cancel:i%10===0,refund:i%10===9,retry:i%10===8,rework:i%10===7,service:i%5===1}
}
function compareBW(shock,start,capacity,fixed){
 const lag=shock.lag||0
 return [
 ['Current assumptions',shock,fixed],
 ['Collection within one week',{...shock,lag:Math.min(lag,1)},fixed],
 ['10% less overhead',shock,Math.round(.90*fixed)],
 ['Both changes',{...shock,lag:Math.min(lag,1)},Math.round(.90*fixed)],
 ['Both plus 5% lower material spend',{...shock,lag:Math.min(lag,1),cost:(shock.cost||1)*.95},Math.round(.90*fixed)]
 ].map(([name,s,cost])=>{
 const f=forecastBW(s,start,capacity,cost)
 return {name,beforeReceipts:liquidityBW(f,start).extra,minimum:f.min,gap:Math.max(0,-f.min),net:f.cash-start,waiting:f.backlog,receivable:f.ar}
 })
}
function forecastBW(s={},start=5000000,capacity=300,fixed=80055){
 let cash=start,stock=150,min=start,ar=0,queue=[],pipeline=[],ledger=[],complete=0,received=0,sales=0,spent=0,returns=0,due=[],hours=0
 const orders=Array.from({length:Math.round(100*(s.demand||1))},(_,i)=>customerBW(i+1))
 for(let w=1;w<=13;w++){
  let incoming=orders.filter(o=>o.week===w&&!o.cancel),gross=0,fees=0,freight=0,wages=0,care=0,issued=0,done=0,used=0,refund=0
  for(let o of incoming){
   o.bill=Math.round(o.gross*(s.price||1));fees+=Math.round(.025*o.bill)
   if(o.refund){refund+=o.bill;continue}
   let repeat=o.rework||!!(s.reject&&Number(o.id.slice(-3))%s.reject===0)
   o.work=Math.round(o.hours*(repeat?1.25:1)*10);o.factor=repeat?1.25:1
   queue.push(o);pipeline.push({w:w+(s.delay||0),qty:o.boards});issued+=o.boards
  }
  stock+=pipeline.filter(x=>x.w===w).reduce((a,b)=>a+b.qty,0)
  let time=Math.round(capacity*10*(s.capacity||1)),materials=0
  while(queue.length&&time>0){
   let o=queue[0]
   if(!o.started){if(stock<o.boards)break;stock-=o.boards;o.started=true;materials+=o.material}
   let use=Math.min(time,o.work);time-=use;used+=use;o.work-=use
   if(o.work)break
   queue.shift();gross+=o.bill;done++;wages+=Math.round(o.labour*o.factor);freight+=0;care+=0
   due.push({w:w+(s.lag||0),bill:o.bill})
  }
  let receipt=due.filter(x=>x.w===w).reduce((a,b)=>a+b.bill,0)
  ar+=gross-receipt
  let purchase=Math.round(materials*(s.cost||1)),out=fixed+wages+fees+purchase+freight+care
  cash+=receipt-out;min=Math.min(min,cash);sales+=gross;received+=receipt;spent+=out;complete+=done;returns+=refund;hours+=used
  ledger.push({week:w,delivered:done,backlog:queue.length,hours:used/10,boardsOrdered:issued,stock,sales:gross,collections:receipt,refunds:refund,purchases:purchase,labour:wages,fixed,fees,freight,service:care,cash,receivables:ar})
 }
 return {ledger,complete,orders:orders.length,min,cash,ar,sales,spent,received,returns,hours:hours/10,backlog:queue.length}
}
// Two-sided planning journal. Refunds retain processing fees. Whole JMD.
function journalBW(rows){
 const journal=[]
 for(const x of rows){
  const post=(debit,credit,amount)=>{if(amount)journal.push({order:x.id,debit,credit,amount})}
  post('Bank','Customer advances',x.received)
  post('Processing fees','Bank',x.fee)
  post('Customer advances','Bank',x.refund)
  post('Customer advances','Panel sales',x.received-x.refund)
  post('Order costs','Bank',x.direct)
  post('Fixed overhead','Bank',x.overhead)
 }
 return journal
}
function manifestBW(p,id,lot){
 validateBW(p)
 if(!Number.isInteger(lot)||lot<1||lot>100)throw Error('Choose a lot size from 1 to 100')
 let positions=positionBW(p,id).split('\n').slice(1)
 return positions.map((s,i)=>{
  let [serial,set,side,bay,row,code]=s.split(',')
  return {order:id,lot:1+Math.floor(i/lot),serial,set,side,bay,row,code,release:'REHEARSAL ONLY'}
 })
}
function csvReadBW(text){
 const rows=[];let row=[],cell='',quoted=false
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){cell+='"';i++}
   else quoted=!quoted
  }else if(!quoted&&c===','){row.push(cell);cell=''}
  else if(!quoted&&(c==='\r'||c==='\n')){row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';if(c==='\r'&&text[i+1]==='\n')i++}
  else cell+=c
 }
 if(quoted)throw Error('Unclosed quote in CSV')
 if(cell||row.length){row.push(cell);rows.push(row)}
 return rows
}
function quotesBW(text,existing,parts){
 const [head,...rows]=csvReadBW(text.replace(/^\uFEFF/,''))
 if(head?.length!==11||head[0]!=='Code'||head[8]!=='JMD unit'||!rows.length)throw Error('Use the exported RFQ template and keep its original columns.')
 let next=structuredClone(existing),added=0
 for(const r of rows){
  if(r.length!==11)throw Error('Check CSV columns')
  if(!r.slice(7).some(x=>x.trim()))continue
  const part=parts.find(p=>p[0]===r[0])
  if(!part||part.some((x,i)=>x!==r[i]))throw Error('Unknown component or modified specification at '+r[0])
  const [qty,vendor,cost,extra,until]=r.slice(6).map(t=>t.trim())
  if(!vendor||vendor.length>150||!extra||![+cost,+qty,+extra].every(n=>Number.isFinite(n)&&n>=0&&n<=1e9)||+qty<.01||+cost<.01||!/^\d{4}-\d\d-\d\d$/.test(until)||!Number.isFinite(Date.parse(until))||new Date(until).toISOString().slice(0,10)!==until)throw Error('Check '+part[0]+' quantity, quote, price, charges and YYYY-MM-DD expiry.')
  const list=next[r[0]]??=[]
  if(list.length>=20||list.some(x=>x.vendor===vendor&&x.until===until))throw Error('Duplicate or full quote list at '+part[0])
  list.push({vendor,qty:+qty,cost:+cost,extra:+extra,until});added++
 }
 if(!added)throw Error('No completed quotation lines.')
 return {next,added}
}
function portfolioBW(orders){
 const stock={units:0,boards:0,labour:0,delivered:0,pending:0,support:0,openInvoices:0}
 const rows=orders.map(o=>{
  let e=offerBW(o),n=o.step,refund=n===16,paid=refund||n>=4&&n<15,done=n>=10&&n<15,working=paid&&!refund&&!done
  const fee=paid?Math.round(e.gross*.025):0,received=paid?e.gross:0,net=received-fee-(refund?e.gross:0)
  let direct=done?e.material+Math.round(e.labour*(o.rework?1.25:1)):0
  if(working){stock.pending++;stock.units+=e.units;stock.boards+=e.boards;stock.labour+=e.hours*(1+.25*o.reworks)}
  if(n===3)stock.openInvoices+=e.gross
  if(done)stock.delivered++
  if(n===12||n===13)stock.support++
  return {id:o.id,stage:stagesBW[n],units:e.units,received,refund:refund?e.gross:0,fee,net,advance:working?e.gross:0,sales:done?e.gross:0,direct,contribution:(done?e.gross:0)-direct-fee}
 })
 const totals=Object.fromEntries(['received','refund','fee','net','advance','sales','direct','contribution'].map(k=>[k,rows.reduce((a,b)=>a+b[k],0)]))
 return {stock,rows,totals}
}

// Whole-JMD floor for a known cost using the same processor rounding as the ledger.
function floorBW(cost){
 if(!Number.isSafeInteger(cost)||cost<0||cost>1e12)throw Error('Check total planning costs')
 let gross=Math.ceil(cost/.975)
 while(gross>0&&gross-1-Math.round((gross-1)*.025)>=cost)gross--
 return gross
}
function reviewBW(gross,direct,fixed=350000,count=80){
 const allocation=Math.ceil(fixed*13/count),cost=direct+allocation,minimum=floorBW(cost)
 return {allocation,minimum,change:Math.max(0,minimum-gross),result:gross-Math.round(gross*.025)-cost}
}

// Pay out before collections, including the week-13 close. Refunded orders net to zero.
function liquidityBW(f,start){
 let cash=start,low=start,week=0,ceiling=Infinity,overhead=0
 for(const r of f.ledger){
  cash-=r.purchases+r.labour+r.fixed+r.fees+r.freight+r.service
  overhead+=r.fixed
  ceiling=Math.min(ceiling,Math.floor((cash+overhead)/r.week))
  if(cash<low){low=cash;week=r.week}
  cash+=r.collections
 }
 return {week,low,openingRequired:start-low,extra:Math.max(0,-low),maxWeeklyFixed:ceiling<0?'Gap even at zero':ceiling,change:cash-start,waiting:f.backlog,uncollected:f.ar}
}
function exposureBW([,start,hours,fixed]){
 return Object.entries(casesBW).map(([scenario,s])=>({scenario,start,hours,fixed,...liquidityBW(forecastBW(s,start,hours,fixed),start)}))
}

// Round the fee up to a full dollar for new quotes, matching live coverage().
function policyPriceBW(burden,target=15,base=0){
 if(![burden,target,base].every(Number.isSafeInteger)||burden<0||base<0||target<0||target>80)throw Error('Check the cost, price and margin.')
 let price=Math.max(base,Math.ceil(10000*burden/(9750-100*target)))
 while((price-burden-Math.ceil(price/40))*100<price*target)price++
 return price
}
// New practice quotes only. The original cohort and already accepted quotes stay intact.
function offerBW(o){
 const e=estimateBW(o.p),base=e.gross
 const direct=Math.round(e.material+e.labour)
 const ask=base
 if(o.step===1)e.gross=ask
 else if(o.step>=2&&Number.isSafeInteger(o.agreed)&&o.agreed>=base)e.gross=o.agreed
 return {...e,base,ask,direct}
}

// Reproducible planning exercise. No provider or production calls.
const NK21=(()=>{
const rates=[10,25,50,100,250],defaults={target:15,fixed:80055,uplift:0,stock:0,lag:5,lead:3,down:10,start:5000000,retention:100,over:0,volume:800,load:1000,pallet:12}
const bounds={target:[0,50],fixed:[0,1e8],uplift:[-20,100],stock:[0,100000],lag:[0,60],lead:[0,60],down:[0,80],start:[0,1e10],retention:[0,100],over:[0,10000000],volume:[1,2000],load:[100,1000],pallet:[1,100]}
const sum=(a,f)=>a.reduce((v,x)=>v+f(x),0)
function settings(input){
 let c={...defaults,...input}
 for(const [k,[a,b]] of Object.entries(bounds))if(!Number.isInteger(c[k])||c[k]<a||c[k]>b)throw Error('Check '+k+' limits ('+a+' to '+b+'). Use whole numbers.')
 return c
}
function set(c){
 let seed=210625
 const random=n=>{seed=seed*16807%2147483647;return seed%n}
 return Array.from({length:c.load},(_,i)=>{
  const m=[0,1,4][random(3)],p=layoutBW(m)
  p.upper=random(100)<25
  for(const row of p.walls)for(let j=0;j<row.length;j++)if(row[j]===0&&random(100)<15)row[j]=3
  const e=estimateBW(p),n=i%10,status=n===9?'Declined':n===8?'Refunded':'Accepted'
  let repeat=random(100)<12,ticket=random(100)<8
  return {...e,id:'NK21-'+String(i+1).padStart(4,'0'),day:1+Math.floor(50*i/c.load),model:['Mini','Base','','','Front'][m],status,repeat,ticket,p,roll:random(100)}
 })
}
function quote(e,c,reserve){
 const replacement=c.stock>0?e.boards*c.stock-e.timber:0
 const material=Math.round((e.material+replacement)*(100+c.uplift)/100)
 const labour=Math.round(e.labour*(e.repeat?1.25:1))
 const direct=material+labour
 const floor=Math.ceil((direct+reserve+.5)/(.975-c.target/100))
 const proposal=Math.max(e.gross,floor)
 return {material,labour,direct,floor,proposal,margin:(proposal-direct-reserve-Math.round(.025*proposal))/proposal}
}
function run(input,rate,revise=true,staged=true,limit=false){
 const c=settings(input)
 if(!Number.isInteger(rate)||rate<1||rate>10000)throw Error('Unknown line')
 const cohort=set(c),fixed=c.fixed+c.over,refundFees=sum(cohort,o=>o.status==='Refunded'?Math.round(.025*o.gross):0)
 const reserve=(fixed*13+refundFees)/c.volume
 const days=Array.from({length:65},(_,i)=>({day:i+1,orders:0,boards:0,buy:0,fixed:fixed/5,other:0,receipt:0,handovers:0,panels:0}))
 let cut=0,build=0,qa=0,units=0,queue=[],records=[],supply=[],dispatch=[],byModel={}
 const speed=rate*(1-c.down/100)
 for(const o of cohort){
  const q=quote(o,c,reserve),price=revise?q.proposal:o.gross
  let r={id:o.id,day:o.day,model:o.model,units:o.units,base:o.gross,reviewPrice:q.proposal,price:0,buyDay:'',status:o.status,direct:0,boards:o.boards,shipDay:'',cashDay:'',rework:0,service:0,pallets:0}
  records.push(r)
  if(o.status==='Refunded'){days[o.day-1].other+=Math.round(o.gross*.025);continue}
  if(o.status==='Declined')continue
  if(price>o.gross&&o.roll>=c.retention){r.status='Price decline';continue}
  const previous=[cut,build,qa],arrival=o.day-1+c.lead
  const buyDay=staged?Math.max(o.day,1+Math.floor(cut)-c.lead):o.day
  for(let i=0;i<o.units;i++){
   cut=Math.max(cut,arrival)+1/(speed*1.2)
   build=Math.max(build,cut)+(o.repeat?1.25:1)/speed
   qa=Math.max(qa,build)+1/(speed*1.1)
  }
  const ship=Math.ceil(qa),cashDay=ship+c.lag,fee=Math.round(.025*price),pallets=Math.ceil(o.units/c.pallet)
  if(limit&&ship>65){[cut,build,qa]=previous;r.status='Waitlist';continue}
  Object.assign(r,{buyDay,price,direct:q.direct,status:ship>65?'Backlog':cashDay>65?'Receivable':'Collected',shipDay:ship,cashDay,rework:+o.repeat,service:+o.ticket,pallets})
  queue.push(o);units+=o.units
  days[o.day-1].orders++;if(buyDay<=65){days[buyDay-1].buy+=q.material;days[buyDay-1].boards+=o.boards}
  if(ship<=65){
   let x=days[ship-1];x.handovers++;x.panels+=o.units;x.other+=q.direct-q.material+fee
   if(cashDay<=65)days[cashDay-1].receipt+=price
  }
  let b=byModel[o.model]??={model:o.model,accepted:0,delivered:0,units:0,sales:0,contribution:0}
  b.accepted++
  if(ship<=65){b.delivered++;b.sales+=price;b.units+=o.units;b.contribution+=price-q.direct-fee}
  for(let j=0;j<o.counts.length;j++)if(o.counts[j])supply.push({order:o.id,requestDay:buyDay,expectedDay:buyDay+c.lead,code:codesBW[j],units:o.counts[j],status:'DRAFT ONLY'})
  dispatch.push({order:o.id,plannedDay:ship,pallets,units:o.units,emptySlots:pallets*c.pallet-o.units,serviceFlag:+o.ticket,status:ship<=65?'Simulated':'Outside window'})
 }
 let open=c.start,low=open,worst=0,backlog=0
 for(const d of days){
  backlog+=d.orders-d.handovers
  let out=d.buy+d.other+d.fixed
  open-=out
  if(open<low){low=open;worst=d.day}
  Object.assign(d,{out,beforeReceipts:open,closing:open+=d.receipt,backlog})
 }
 const model=Object.values(byModel),sales=sum(model,r=>r.sales),profit=sum(model,r=>r.contribution)-fixed*13-refundFees
 return {records,days,supply,dispatch,model,queue,summary:{rate,waitlist:records.filter(r=>r.status==='Waitlist').length,accepted:queue.length,units,delivered:queue.length-backlog,backlog,lastDay:Math.ceil(qa),sales,profit,margin:sales?+(profit*100/sales).toFixed(2):null,stockCommitted:sum(days,d=>d.buy),cashChange:Math.round(open-c.start),ar:sales-sum(days,d=>d.receipt),extra:Math.ceil(Math.max(0,-low)),reserveNeeded:Math.ceil(c.start-low),worst,refundFees,priceDeclines:records.filter(r=>r.status==='Price decline').length,repriced:records.filter(r=>r.price>r.base).length}}
}
// Mathematical common rail comparison only. Do not post theoretical savings to the ledger.
function rails(queue){
 let lower=0,upper=0,cost=0,inches=0,cache=new Map()
 for(const o of queue){
  const u=o.counts[4],l=o.units-u,k=l+'-'+u
  lower+=l;upper+=u
  if(!cache.has(k))cache.set(k,optimize(l,u,prices,.125,1))
  const x=cache.get(k);cost+=x.tot;inches+=x.stock
 }
 const pool=optimize(lower,upper,prices,.125,1)
 const chosen=pool.tot<=cost+.001
 return {lower,upper,separate:Math.round(cost),pooled:Math.round(pool.tot),saving:Math.max(0,Math.round(cost-pool.tot)),separateIn:inches,pooledIn:pool.stock,unusedIn:pool.stock-lower*290-upper*146,chosen,bins:pool.bins.map(b=>({stockFt:b.l,side98:b.a,cross47:b.b,upper26:b.c,quantity:b.num}))}
}
function required(input,revise=true){
 let low=1,high=10000
 if(run(input,high,revise).summary.backlog)return null
 while(low<high){const mid=(low+high)>>1;if(run(input,mid,revise).summary.backlog)low=mid+1;else high=mid}
 return low
}
return {rates,defaults,settings,run,rails,quote,set,required}
})()
// Per-cassette simulated passports. Batch IDs only identify this saved run.
function passports21(result){
 const orders=new Map(result.records.map(r=>[r.id,r]))
 return result.queue.flatMap(o=>{
 const r=orders.get(o.id),parts=positionBW(o.p,o.id).split('\n').slice(1)
 const cost=Math.floor(r.direct/o.units),remainder=r.direct%o.units
 return parts.map((line,i)=>{
 const [serial,,side,bay,row,code]=line.split(',')
 return {serial,order:r.id,model:r.model,side,bay,row,code,revision:'NK21-SIM',allocatedDirectJMD:cost+Number(i<remainder),buyDay:r.buyDay,dispatchDay:r.shipDay,orderRework:r.rework,orderService:r.service,status:r.status}
 })
 })
}
function cashStudy21(c,rate,revise,stage,limit){
 return [...new Set([0,1,3,5,10,20,c.lag])].sort((a,b)=>a-b).map(lag=>{
 const r=NK21.run({...c,lag},rate,revise,stage,limit).summary
 return {days:lag,extraJMD:r.extra,openingNeeded:r.reserveNeeded,uncollectedJMD:r.ar,closingJMD:Math.round(c.start+r.cashChange)}
 })
}

export { NK21, cashStudy21, passports21, forecastBW, exposureBW, liquidityBW, estimateBW, layoutBW, casesBW, compareBW, offerBW, policyPriceBW, stagesBW, codesBW, types, frameSpec, quotesBW }
