// @ts-nocheck
// Standalone, integer-cent commercial planning. Quantities are budget takeoffs,
// not structural connection specifications or authority to build.
import source from './pilot.json' with { type: 'json' }
export { source }
const codes=['SO','GL','DR','SV','UP']
const family={
 SO:{material:1773100,labour:590000,minutes:162},GL:{material:4180000,labour:910000,minutes:240},
 DR:{material:4850000,labour:1180000,minutes:276},SV:{material:2500000,labour:760000,minutes:204},
 UP:{material:980000,labour:370000,minutes:90}
}
export const money=(n,name='Money',max=1000000000000)=>integer(n,0,max,name)
function integer(n,min,max,name){if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(name+' must be an integer from '+min+' to '+max);return n}
function check(v,m){if(!v)throw Error(m)}
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const roundUp=(n,d)=>Math.ceil(n/d)
const empty=()=>Object.fromEntries(codes.map(k=>[k,0]))
const isodate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
const allowedRoles=['founder','manager','finance','estimator']
export const canPlan=role=>allowedRoles.includes(role)
const railCodes=new Set(['SO1','SO2','UP1','UP2'])
const scopeExcluded=new Set(['K06','K07','K22','K23','K24','K25','K26'])
const fixedExact=new Set(['SO1','SO2','SO3','UP1','UP2','UP3','K16','K30'])
const allowedQty=new Set(source.parts.map(r=>r[0]).filter(k=>!fixedExact.has(k)&&!scopeExcluded.has(k)))
export const defaults=()=>({workers:2,days:22,shiftMinutes:480,utilizationBps:7500,spareBps:200,warrantyBps:100,marginBps:1500,feeBps:250,overhead:34690700,receiptLag:5,depositBps:0,creditDays:24,creditLimit:200000000,creditFeeBps:0,timberMode:'raw',materialMode:'baseline',boardRates:{144:{unit:169599,charges:0,reference:'Published 12 ft benchmark — verify clear length',basis:'benchmark'},192:{unit:225000,charges:0,reference:'Published 16 ft benchmark — verify clear length',basis:'benchmark'},198:{unit:275000,charges:0,reference:'Published 18 ft benchmark budgeted for 198 in clear',basis:'benchmark'}},rates:{},overrides:{},shippingPerOrder:1200000,additionalCrewDay:0,coatingFtPerL:100,rackCapacity:10,strapsPerRack:2,guardsPerRack:4,openingCash:0})
function cleanRate(v,name,defaultsTo=null){
 if(v===undefined||v===null){return defaultsTo}
 check(v&&typeof v==='object'&&!Array.isArray(v),name+' rate must be an object')
 const unit=v.unit===null||v.unit===undefined?null:money(v.unit,name+' unit rate',10000000000)
 const charges=money(v.charges??0,name+' freight/tax',100000000000)
 const basis=v.basis??'benchmark'
 check(['benchmark','supplier_quote'].includes(basis),name+' invalid price basis')
 const reference=String(v.reference??'').trim()
 check(reference.length<=240,name+' reference too long')
 const expiry=v.expiry??''
 const lead=integer(v.lead??0,0,730,name+' lead days')
 if(basis==='supplier_quote'){check(unit>0&&reference.length>0&&isodate(expiry),name+' requires a positive quoted rate, supplier/quote reference and date')}
 else check(!expiry||isodate(expiry),name+' invalid date')
 return {unit,charges,reference,basis,expiry,lead}
}
export function normalize(input={},isPilot=true){
 check(input&&typeof input==='object'&&!Array.isArray(input),'Invalid planning input')
 const d=defaults();const x={...d,...input}
 const pairs={workers:[1,100],days:[1,260],shiftMinutes:[60,720],utilizationBps:[1000,10000],spareBps:[0,5000],warrantyBps:[0,5000],marginBps:[0,5000],feeBps:[0,2000],receiptLag:[0,365],depositBps:[0,10000],creditDays:[0,365],creditFeeBps:[0,3000],coatingFtPerL:[1,10000],rackCapacity:[1,100],strapsPerRack:[0,100],guardsPerRack:[0,100]}
 const o={}
 for(const [k,[min,max]] of Object.entries(pairs))o[k]=integer(x[k],min,max,k)
 for(const k of ['overhead','shippingPerOrder','additionalCrewDay','creditLimit','openingCash'])o[k]=money(x[k],k)
 for(const k of ['timberMode','materialMode']){check((k==='timberMode'?['raw','finished']:['baseline','itemised']).includes(x[k]),'Invalid '+k);o[k]=x[k]}
 check(!(o.timberMode==='finished'&&o.materialMode==='baseline'),'Finished rails require itemised pricing; baseline includes raw timber')
 o.boardRates={}
 for(const length of [144,192,198])o.boardRates[length]=cleanRate(x.boardRates?.[length],'Board '+length,d.boardRates[length])
 o.rates={}
 for(const [code,v] of Object.entries(x.rates??{})){check(source.parts.some(r=>r[0]===code),'Unknown part '+code);o.rates[code]=cleanRate(v,code)}
 o.overrides={}
 for(const [code,v] of Object.entries(x.overrides??{})){check(allowedQty.has(code),'Quantity is derived or outside this wall-only scope: '+code);check(v&&typeof v==='object','Invalid quantity override');const qty=integer(v.qty,0,1000000,code+' quantity'),note=String(v.note??'').trim();check(note.length>=4&&note.length<=240,'Explain the '+code+' quantity override');o.overrides[code]={qty,note}}
 return o
}
function layoutCounts(walls,upper){
 check(Array.isArray(walls)&&[1,4].includes(walls.length)&&typeof upper==='boolean'&&walls.every(w=>Array.isArray(w)&&w.length>0&&w.length<=10&&w.every(x=>Number.isInteger(x)&&x>=0&&x<4)),'Invalid wall layout')
 const counts=empty()
 for(const w of walls)for(const n of w){counts[codes[n]]++;if(upper)counts.UP++}
 return counts
}
function prod(counts,k){return sum(codes.map(c=>counts[c]*family[c][k]))}
function takeoff(counts,walls,upper,config,reserve=false){
 const n=sum(Object.values(counts)),lower=n-counts.UP,opening=counts.GL+counts.DR,rows=upper?2:1
 const vertical=reserve?0:sum(walls.map(w=>w.length-1))
 const corners=reserve?0:walls.length===4?4:0
 const lowerSeamInches=vertical*98,upperSeamInches=upper?vertical*26:0,horizontalSeamInches=upper&&!reserve?lower*50:0
 const seamFt=roundUp(lowerSeamInches+upperSeamInches+horizontalSeamInches,12)
 const perimeterFt=roundUp(lower*296+counts.UP*152,12)
 const area=roundUp(lower*4900+counts.UP*1300,144)
 const racks=reserve?0:roundUp(n,config.rackCapacity)
 const q={SO1:2*lower,SO2:2*lower,SO3:counts.SO,UP1:2*counts.UP,UP2:2*counts.UP,UP3:counts.UP,
 K01:vertical*2,K02:vertical*4,K03:vertical*2,K04:n,K05:corners*rows,K06:0,K07:0,
 K08:roundUp(opening*50,12),K09:roundUp(opening*196,12),K10:opening,K11:seamFt,K12:perimeterFt,K13:perimeterFt,K14:area,K15:roundUp(perimeterFt,config.coatingFtPerL),
 K16:counts.DR,K17:counts.DR*3,K18:counts.DR,K19:counts.GL,K20:counts.GL,K21:counts.GL,K22:0,K23:0,K24:0,K25:0,K26:0,K27:racks,K28:racks*config.strapsPerRack,K29:racks*config.guardsPerRack,K30:n,K31:counts.SV,K32:counts.SV}
 return {q,vertical,corners,seamFt,perimeterFt,area}
}
const ruleNotes={
 SO1:'Two 98-in sides for every lower frame; includes all opening/service variants.',SO2:'Two 47-in cross rails for every lower frame.',SO3:'One plain core for SO only; not glazing, doors or service variants.',UP1:'Two 26-in sides per upper frame.',UP2:'Two 47-in cross rails per upper frame.',UP3:'One 48 × 24-in blank per upper frame.',
 K01:'Two proposed positions per internal LOWER vertical seam; budgeting only. Upper/horizontal/corner fasteners need a resolved detail.',K02:'Two washers per provisional lower-seam bolt; not a bearing specification.',K03:'One nut per provisional lower-seam bolt; specification unresolved.',
 K04:'One restraint kit per Neueklasse cassette as a purchasing allowance; kit contents and structural adequacy unresolved.',K05:'One adapter kit per return, per row; actual corner design unresolved.',K06:'Primary structural posts are outside this cassette-only pilot; not a zero requirement for a building.',K07:'Foundation anchorage excluded; site-specific design required.',
 K08:'Gross cassette width per GL/DR opening, rounded up by order; extra end returns and opening dimensions require vendor/detail.',K09:'Two gross cassette-height jambs per GL/DR opening, rounded up by order; actual aperture not defined.',K10:'One sill/threshold kit per GL/DR opening; actual drainage detail unresolved.',
 K11:'Internal vertical seams and lower/upper horizontal seams, nominal length, rounded per order; external corners and ends excluded.',K12:'Gross frame perimeter, one air-barrier line per Neueklasse cassette; installation overlap not included.',K13:'Gross cassette perimeter for separate weather-gasket allowance; compatible profile and overlaps unresolved.',K14:'Gross external envelope before apertures; budget area, not net installed area.',K15:'Budget based on nominal frame perimeter divided by editable coverage (ft/L); confirm product yield.',
 K16:'One single entry leaf for each DR position.',K17:'Three hinges per proposed single leaf as an editable procurement allowance; verify door/hardware spec.',K18:'One lockset per proposed single leaf; verify specification.',K19:'One glazing pack per GL position; pane count/size must match selected product.',K20:'One louvre pack per GL position; actual vendor assembly.',K21:'One screen pack per GL position; actual dimensions unresolved.',K22:'Floor decking outside wall-only pilot.',K23:'Roof profiles outside wall-only pilot.',K24:'Roof restraints outside wall-only pilot.',K25:'Guttering outside wall-only pilot.',K26:'Drainage outlets outside wall-only pilot.',
 K27:'Racks rounded up per order; reusable, not cassette material. Model conservatively charges all racks for pilot; credit reuse after confirmed returns.',K28:'Editable restraint count per rack; not a securement design.',K29:'Editable corner protectors per rack.',K30:'One unique serial label per delivered or reserved Neueklasse cassette.',K31:'One liner pack per SV cassette; detail unresolved.',K32:'One access-cover pack per SV cassette; detail unresolved.'
}
function allocate(total,weights){
 const den=sum(weights);if(!den)return weights.map(()=>0)
 let seen=0,paid=0
 return weights.map(w=>{seen+=w;const p=Number(BigInt(total)*BigInt(seen)/BigInt(den)),r=p-paid;paid=p;return r})
}
const toCalendar=day=>1+7*Math.floor((day-1)/5)+(day-1)%5
const toWorkday=day=>{const weeks=Math.floor((day-1)/7),rest=(day-1)%7;return weeks*5+Math.min(rest,5)+1}
const ceilDiv=(a,b)=>(a+b-1n)/b
export function fee(price,bps){return Number(ceilDiv(BigInt(price)*BigInt(bps),10000n))}
export function priceFloor(cost,feeBps,marginBps){
 check(feeBps+marginBps<10000,'Invalid margin')
 let p=Number(ceilDiv(ceilDiv(BigInt(cost)*10000n,BigInt(10000-feeBps-marginBps)),100n)*100n)
 check(Number.isSafeInteger(p),'Price exceeds safe precision')
 while(p-fee(p,feeBps)-cost<fee(p,marginBps))p+=100
 return p
}
function createOrders(input){
 return input.map((o,i)=>{const counts=layoutCounts(o.walls,o.upper);return {...o,counts,units:sum(Object.values(counts)),minutes:prod(counts,'minutes'),familyMaterial:prod(counts,'material'),labour:prod(counts,'labour'),start:o.baseline?.start??1,original:(o.baseline?.original??o.acceptedPrice??0)*100,existingPrice:o.acceptedPrice===undefined?null:o.acceptedPrice*100,orderIndex:i}})
}
function buildBoards(orders,reserve,isPilot){
 const out=[]
 if(isPilot){
  const idx=new Map(orders.map((o,i)=>[o.id,i]))
  const railsBy=new Map()
  for(const r of source.rails){if(!railsBy.has(r.board))railsBy.set(r.board,[]);railsBy.get(r.board).push(r)}
  for(const b of source.boards){
   const rails=railsBy.get(b.id);check(rails&&rails.length,'Missing rail trace')
   const weights=Array(orders.length+1).fill(0)
   for(const r of rails){const i=idx.get(r.serial.slice(0,9));check(i!==undefined,'Unmatched serial '+r.serial);weights[i]+=r.length}
   out.push({...b,weights})
  }
 }else{
  for(const [i,o] of orders.entries()){
   const lower=o.units-o.counts.UP
   for(const [length,qty] of [[198,lower],[144,lower],[192,o.counts.UP]])for(let n=0;n<qty;n++){const weights=Array(orders.length+1).fill(0);weights[i]=1;out.push({id:o.id+'-'+length+'-'+n,length,day:o.start,weights})}
  }
 }
 const r=reserve.counts;const lower=sum(Object.values(r))-r.UP
 for(const [length,qty] of [[198,lower],[144,lower],[192,r.UP]])for(let n=0;n<qty;n++){const weights=Array(orders.length+1).fill(0);weights[orders.length]=1;out.push({id:'Reserve-'+length+'-'+n,length,day:1,weights})}
 return out
}
function timberLedger(boards,config,asOf,n){
 const totalByLength={}
 const shares=Array(n).fill(0),receipts={},latest=Array(n).fill(1),missing=[],leadIssues=[]
 for(const length of [144,192,198]){
  const list=boards.filter(b=>b.length===length),rate=config.boardRates[length]
  if(!list.length)continue
  if(rate?.unit===null||!rate?.unit){missing.push(String(length));continue}
  const charged=allocate(rate.charges,list.map(()=>1))
  const quoted=rate.basis==='supplier_quote'&&rate.expiry>=asOf
  totalByLength[length]={boards:list.length,unit:rate.unit,charges:rate.charges,total:list.length*rate.unit+rate.charges,quoted,reference:rate.reference,lead:rate.lead}
  for(let j=0;j<list.length;j++){const b=list[j],amount=rate.unit+charged[j];const actualWorkday=Math.max(b.day,toWorkday(rate.lead+1)),day=toCalendar(actualWorkday)
   if(actualWorkday>b.day)leadIssues.push({board:b.id,length,requiredDay:toCalendar(b.day),actualDay:day,lead:rate.lead})
   receipts[day]=(receipts[day]??0)+amount
   allocate(amount,b.weights).forEach((v,i)=>{shares[i]+=v;if(b.weights[i])latest[i]=Math.max(latest[i],actualWorkday)})
  }
 }
 check(sum(Object.values(receipts))===sum(shares),'Timber allocations disagree')
 return {totalByLength,shares,receipts,latest,missing,leadIssues,total:sum(shares),allQuoted:Object.values(totalByLength).length>0&&Object.values(totalByLength).every(r=>r.quoted)&&!missing.length}
}
function register(orders,reserve,config,asOf){
 const all=[...orders,reserve],calc=all.map(o=>takeoff(o.counts,o.walls??[],o.upper??false,config,o===reserve))
 const totals={},shares=Array(all.length).fill(0),lines=[]
 for(const [code,name,assembly,rule,unit,spec] of source.parts){
  let q=calc.map(a=>a.q[code]);let total=sum(q)
  if(config.overrides[code]){const qty=config.overrides[code].qty;q=allocate(qty,q.some(x=>x)?q:all.map(o=>o.units));total=qty}
  const outside=scopeExcluded.has(code),alternative=railCodes.has(code)&&config.timberMode==='raw',active=!outside&&!alternative&&total>0
  const rate=config.rates[code],priced=active&&rate?.unit!==null&&rate?.unit!==undefined&&rate.unit>0
  const quoted=priced&&rate.basis==='supplier_quote'&&rate.expiry>=asOf
  const amount=priced?total*rate.unit+rate.charges:null
  if(amount!==null){money(amount,code+' extended total');allocate(amount,q).forEach((x,i)=>shares[i]+=x)}
  const basis=outside?'Excluded from wall-only scope':fixedExact.has(code)?'Position-derived':config.overrides[code]?'Operator quantity and note':'Planning allowance'
  lines.push({code,name,assembly,rule,unit,spec,quantity:total,byOrder:q,basis,active,alternative,priced:!!priced,quoted:!!quoted,amount,rate:rate??null,note:config.overrides[code]?.note??ruleNotes[code]})
  totals[code]=total
 }
 return {lines,totals,shares,complete:lines.every(l=>!l.active||l.priced),allQuoted:lines.every(l=>!l.active||l.quoted),unpriced:lines.filter(l=>l.active&&!l.priced).map(l=>l.code)}
}
function scheduleJobs(orders,timber,parts,capacity,reserveMinutes){
 const ready=orders.map((o,i)=>Math.max(o.start,timber.latest[i]??1,...parts.lines.filter(p=>p.active&&p.byOrder[i]>0).map(p=>toWorkday((p.rate?.lead??0)+1))))
 const sequence=orders.map((o,i)=>({o,i,ready:ready[i]})).sort((a,b)=>a.ready-b.ready||(a.o.baseline?.ship??a.ready)-(b.o.baseline?.ship??b.ready)||a.i-b.i)
 let time=0
 for(const {o,i,ready:materialReady} of sequence){
  const start=Math.max(time,(materialReady-1)*capacity)
  time=start+o.minutes
  const workStart=Math.floor(start/capacity)+1,workFinish=Math.max(workStart,Math.ceil(time/capacity))
  const dispatch=Math.max(workFinish,o.baseline?.ship??workFinish)
  o.schedule={startWorkday:workStart,dispatchWorkday:dispatch,materialDay:toCalendar(materialReady)}
 }
 const reserveIndex=orders.length,reserveReady=Math.max(timber.latest[reserveIndex]??1,...parts.lines.filter(p=>p.active&&p.byOrder[reserveIndex]>0).map(p=>toWorkday((p.rate?.lead??0)+1)))
 const reserveStart=Math.max(time,(reserveReady-1)*capacity)
 const finish=reserveMinutes?reserveStart+reserveMinutes:time
 const end=Math.max(1,Math.ceil(finish/capacity),...orders.map(o=>o.schedule.dispatchWorkday))
 return {end,reserveDay:toCalendar(Math.max(1,Math.ceil(finish/capacity))),reserveMaterialDay:toCalendar(reserveReady)}
}
function cashFlow(orders,materials,timber,config,capacity,overheads){
 const events=new Map(),event=day=>{if(!events.has(day))events.set(day,{day,material:0,cashMaterial:0,creditDraw:0,creditFee:0,debtDue:0,labour:0,freight:0,warranty:0,overhead:0,fee:0,receipt:0,orders:[]});return events.get(day)}
 const bills={}
 for(const [day,n] of Object.entries(timber.receipts))bills[day]=(bills[day]??0)+n
 for(const [i,o] of orders.entries()){
  const shipDay=toCalendar(o.schedule.dispatchWorkday),receiptDay=shipDay+config.receiptLag,matDay=o.schedule.materialDay
  o.schedule.receiptDay=receiptDay
  const paid=event(shipDay);paid.labour+=o.labour;paid.freight+=o.freight;paid.warranty+=o.warranty;paid.fee+=o.fee
  const deposit=Math.floor(o.price*config.depositBps/10000)
  event(1).receipt+=deposit;event(receiptDay).receipt+=o.price-deposit;event(receiptDay).orders.push(o.id)
  bills[matDay]=(bills[matDay]??0)+materials[i]
 }
 const reserve=materials.at(-1);if(reserve)bills[config.reserveMaterialDay]=(bills[config.reserveMaterialDay]??0)+reserve
 // Cash tied in spare units: build labour and handling are incurred before handover.
 const endWork=config.periodDays
 const fixed=allocate(sum(overheads),Array(config.periodDays).fill(1))
 for(let d=1;d<=config.periodDays;d++)event(toCalendar(d)).overhead+=fixed[d-1]
 for(const [day,amount] of Object.entries(bills))event(Number(day)).material+=amount
 // Reserve labour is not included in orders; it is a separate expense allocated into price floors.
 event(config.reserveDay).labour+=config.reserveLabour??0
 let horizon=Math.max(...events.keys(),toCalendar(endWork)),balance=config.openingCash,worst=balance,exposure=0,peak=0,totalFee=0
 const daily=[]
 for(let day=1;day<=horizon;day++){
  const e=event(day)
  exposure-=e.debtDue
  const available=Math.max(0,config.creditLimit-exposure)
  e.creditDraw=config.creditDays?Math.min(available,e.material):0
  e.cashMaterial=e.material-e.creditDraw
  if(e.creditDraw){e.creditFee=fee(e.creditDraw,config.creditFeeBps);totalFee+=e.creditFee;exposure+=e.creditDraw;const due=day+config.creditDays;event(due).debtDue+=e.creditDraw;horizon=Math.max(horizon,due)}
  peak=Math.max(peak,exposure)
  const spend=e.cashMaterial+e.debtDue+e.creditFee+e.labour+e.freight+e.warranty+e.overhead+e.fee
  balance-=spend;worst=Math.min(worst,balance);const beforeReceipts=balance;balance+=e.receipt
  daily.push({...e,exposure,beforeReceipts,close:balance})
 }
 check(exposure===0,'Supplier balance did not close')
 return {daily,peakCredit:peak,minimumCash:worst,additionalOpeningCash:Math.max(0,-worst),closingCash:balance,creditFee:totalFee,endWorkday:endWork}
}
export function calculate(input={},live=null,asOf=new Date().toISOString().slice(0,10)){
 const isPilot=!live,config=normalize(input,isPilot)
 const orders=createOrders(isPilot?source.orders:[live])
 const counts=empty();for(const o of orders)for(const k of codes)counts[k]+=o.counts[k]
 const unitCount=sum(Object.values(counts))
 const reserveCounts=Object.fromEntries(codes.map(k=>[k,Math.ceil(counts[k]*config.spareBps/10000)]))
 const reserve={id:'Reserve',counts:reserveCounts,units:sum(Object.values(reserveCounts)),minutes:prod(reserveCounts,'minutes'),labour:prod(reserveCounts,'labour'),familyMaterial:prod(reserveCounts,'material'),walls:[],upper:false,start:1}
 const all=[...orders,reserve],parts=register(orders,reserve,config,asOf),boardList=config.timberMode==='raw'?buildBoards(orders,reserve,isPilot):[]
 const timber=config.timberMode==='raw'?timberLedger(boardList,config,asOf,all.length):{shares:all.map(()=>0),receipts:{},latest:all.map(()=>1),total:0,totalByLength:{},missing:[],leadIssues:[],allQuoted:true}
 const costSources=config.materialMode==='baseline'?all.map(o=>o.familyMaterial):parts.shares
 const known=config.materialMode==='baseline'?timber.missing.length===0:parts.complete&&timber.missing.length===0
 const confirmed=known&&config.materialMode==='itemised'&&parts.allQuoted&&timber.allQuoted
 const prep=all.map((o,i)=>costSources[i]+timber.shares[i])
 // Spare investment is charged to the planning case as a conservative allowance, once, across customer orders.
 const reserveSpend=prep.at(-1)+reserve.labour
 const reserveAllocation=allocate(reserveSpend,orders.map(o=>o.units))
 const capacity=Math.floor(config.workers*config.shiftMinutes*config.utilizationBps/10000)
 const capacityTotal=capacity*config.days,required=sum(orders.map(o=>o.minutes))+reserve.minutes
 const schedule=scheduleJobs(orders,timber,parts,capacity,reserve.minutes),periodDays=Math.max(config.days,schedule.end),overheadTotal=Math.ceil(config.overhead*periodDays/config.days)+Math.max(0,config.workers-4)*config.additionalCrewDay*periodDays
 const overheads=allocate(overheadTotal,orders.map(o=>o.minutes))
 const staffing=[];for(const workers of [...new Set([3,4,5,6,config.workers])].sort((a,b)=>a-b)){const productive=Math.floor(workers*config.shiftMinutes*config.utilizationBps/10000),end=scheduleJobs(orders.map(o=>({...o})),timber,parts,productive,reserve.minutes).end;staffing.push({workers,availableMinutes:productive*config.days,spareMinutes:productive*config.days-required,finishWorkday:end,meetsWindow:end<=config.days})}
 let scheduledMinimum=null;for(let workers=1;workers<=100;workers++){const productive=Math.floor(workers*config.shiftMinutes*config.utilizationBps/10000);if(scheduleJobs(orders.map(o=>({...o})),timber,parts,productive,reserve.minutes).end<=config.days){scheduledMinimum=workers;break}}
 const results=orders.map((o,i)=>{
  const freight=config.shippingPerOrder,warranty=Math.ceil((prep[i]+o.labour)*config.warrantyBps/10000)
  const direct=prep[i]+o.labour+freight+warranty
  const full=direct+overheads[i]+reserveAllocation[i]
  const floor=priceFloor(full,config.feeBps,config.marginBps)
  const price=o.existingPrice??Math.max(floor,o.original)
  const processorFee=fee(price,config.feeBps)
  return {...o,materials:prep[i],freight,warranty,overhead:overheads[i],reserveCost:reserveAllocation[i],direct,cost:full,priceFloor:floor,price,fee:processorFee,profit:price-full-processorFee,marginBps:price?Math.floor(10000*(price-full-processorFee)/price):0,existingPrice:o.existingPrice,action:price<floor?'Review existing price without changing it':'Meets planning price floor'}
 })
 // Credit charge is allocated into order costs and prices; repeat to keep receipt amounts and
 // credit draw independent of rounded quote prices. The draw depends on material bills only.
 const cc={...config,reserveLabour:reserve.labour,reserveDay:schedule.reserveDay,reserveMaterialDay:schedule.reserveMaterialDay,periodDays}
 const cf0=cashFlow(results,costSources,timber,cc,capacity,overheads)
 const creditShares=allocate(cf0.creditFee,results.map(o=>o.materials+o.reserveCost))
 for(let i=0;i<results.length;i++){const o=results[i];o.creditFee=creditShares[i];o.cost+=creditShares[i];o.priceFloor=priceFloor(o.cost,config.feeBps,config.marginBps);o.price=o.existingPrice??Math.max(o.original,o.priceFloor);o.fee=fee(o.price,config.feeBps);o.profit=o.price-o.cost-o.fee;o.marginBps=o.price?Math.floor(10000*o.profit/o.price):0;o.action=o.price<o.priceFloor?'Review existing price without changing it':'Meets planning price floor'}
 const cf=cashFlow(results,costSources,timber,cc,capacity,overheads)
 check(cf.creditFee===cf0.creditFee,'Unstable credit fee')
 const totals={materials:sum(prep),labour:sum(results.map(o=>o.labour))+reserve.labour,freight:sum(results.map(o=>o.freight)),overhead:overheadTotal,warranty:sum(results.map(o=>o.warranty)),reserveInvestment:reserveSpend,creditFee:cf.creditFee,fees:sum(results.map(o=>o.fee)),sales:sum(results.map(o=>o.price)),profit:sum(results.map(o=>o.profit))}
 check(cf.closingCash-config.openingCash===totals.profit,'Cash and margin reconciliation failed')
 const losses=source.cohort.filter(o=>o.historical<0).map(o=>{const cost=o.adjustedCost*100;const minimum=priceFloor(cost,config.feeBps,config.marginBps),price=Math.max(o.original*100,minimum);return {id:o.order,original:o.original*100,historical:o.historical*100,cost,minimum,proposed:price,profit:price-cost-fee(price,config.feeBps),status:price-cost-fee(price,config.feeBps)>=0?'Repriced prospectively':'Remove from offer'}})
 return {asOf,isPilot,config,counts,unitCount,spares:reserveCounts,spareCount:reserve.units,parts:parts.lines,unpriced:parts.unpriced,timber,pricing:{known,confirmed,basis:config.materialMode==='baseline'?'Historical non-timber model + timber rates; not current supplier quotations':confirmed?'Itemised referenced quote rates (not independently confirmed)':'Itemised supplied inputs; missing or non-quote lines remain'},totals,orders:results.map(({positionCSV,walls,upper,baseline,...o})=>o),
 capacity:{availableMinutes:capacityTotal,productiveMinutesPerDay:capacity,requiredMinutes:required,spareMinutes:capacityTotal-required,requiredWorkers:Math.ceil(required/(config.days*config.shiftMinutes*config.utilizationBps/10000)),loadBps:Math.ceil(required*10000/capacityTotal),scheduledFinishWorkday:schedule.end,scheduledMinimum,staffing,overheadPeriodDays:periodDays,baseMinutes:required-reserve.minutes,reserveMinutes:reserve.minutes},
 cash:cf,losses}
}
