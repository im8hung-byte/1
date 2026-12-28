// @ts-nocheck
// 36-month workshop campaign from Source/Office/public/training/game.js, stopped before the page script.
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

'use strict';
const products=Object.entries({SO:[10897.96,1289.73,2],UP:[5147.46,716.52,1],GL:[23571.96,1910.72,2],DR:[23615.96,2197.32,2],SV:[10897.96,1624.11,2]}).map(([sku,[other,labour,boards]])=>{
 const [label,price,hours]=types[sku]
 return [sku,label,price,other,labour,hours,boards]
})
// Label, headline, buyer demand adjustment, board price multiplier, lost hours, collection share deferred, additional reject risk
const events=[
['The first order','A builder unfolds a sketch on your counter. The same window appears on several walls. What will you charge for the first run?',0,1,0,0,0],
['First return','Another crew needs a spare bay. Can you fill a small order without giving away the margin?',3,1,0,0,0],
['Late timber','The timber truck missed its slot. The boards you can get today carry a premium. How much room does that leave in your price?',1,1.22,0,0,0],
['Set-up drift','The offcuts are getting longer. Check how much of the shift you can spare for inspection.',4,1.04,8,0,.04],
['Housing fair','On Monday morning the phone starts ringing. Builders who saw the wall at the weekend fair want prices.',10,1,0,0,0],
['Credit request','The contractor can pay part now and the balance next month. Payroll comes first. Count only the cash due this month.',8,.99,0,.35,0],
['Rain delay','Rain has slowed deliveries up the hill. Read the hours left on the board before promising a full month of work.',-3,1.02,28,0,0],
['Bulk timber','The yard has offered a better price on boards. How much cash can you afford to leave in the timber rack?',0,.83,0,0,0],
['Port backlog','A shipment is waiting at the port. Count what you have on hand before buying at the new price.',3,1.32,0,0,0],
['Reorder season','Three small jobs call for the same wall. Look for a batch size that leaves room for late changes.',12,1.05,0,0,0],
['Tool service','A service crew has booked the machine for a shift. Which orders can you still cover?',5,1.03,16,0,0],
['Year-end close','Builders are closing up for the holidays. Count the boards left in the rack before you commit more cash.',-9,1.01,12,.1,0],
['Second market','A builder in the next parish can collect from your gate. How many extra Neueklasse cassettes can you have ready?',6,1.05,0,0,0],
['Damaged delivery','A pack arrives with a crushed edge. The crew has to sort it, and some pieces may fail inspection.',0,1.06,20,0,.03],
['School break','School repairs have to fit between the last bell of term and the first day back. Check capacity before you quote.',16,1.04,0,0,0],
['Dealer terms','A dealer wants half the invoice carried into next month. Can today’s receipts cover wages and timber?',13,1.09,0,.5,0],
['Local competition','A new shop has opened nearby. Several small orders have gone there. How low can your volume fall before you lose money?',-12,1.02,0,0,0],
['Stock clearance','The timber yard needs space for a shipment. Stock is cheaper this month. Count the cost of tying up cash.',0,.86,0,0,0],
['New apprentice','Your best operator is teaching a new hand. Allow time for the lesson and extra stock for the first attempts.',4,1.1,28,0,.034],
['Storm shutdown','A storm has closed the shop for part of the month. Use the remaining hours and check what bills are still due.',-16,1.38,90,.2,0],
['Repair demand','Repair crews are calling before the shutters go up. Leave time to check every Neueklasse cassette, even with the queue outside.',23,1.28,16,0,0],
['Slow payer','A regular customer will pay most of this invoice next month. What can you cover if the bank balance has to stretch?',15,1.15,0,.6,0],
['Partner visit','A second workshop wants to watch a batch go through. The demonstration takes time away from regular orders.',9,1.06,10,0,0],
['Holiday orders','The final collection dates are filling up. Check the shorter shift calendar before you price another batch.',2,1.08,28,0,0],
['Third year','A builder is comparing the cost at the site gate. How much of your margin would survive a lower selling price?',8,1.1,0,0,0],
['Currency pressure','The same stack of timber costs more in Jamaican dollars this month. Rework the price before accepting another order.',1,1.35,0,0,0],
['Jig wear','Panels from the same jig have begun to vary. Watch what happens to accepted output when you change inspection time.',6,1.12,15,0,.05],
['Dealer network','Several retailers want the same order again. Some of the money will arrive next month. How much can you finance?',21,1.11,0,.35,0],
['Thin order book','The development you expected to supply has been put on hold. How many boards do you still need?',-23,1.06,0,0,0],
['Warehouse offer','The supplier offers a discount on this shipment. Compare the saving with the cash you need for the next payroll.',7,.9,0,0,0],
['Public enquiry','A large job could fill the order book. Half the invoice will arrive next month. Will the shop have enough cash to finish it?',18,1.12,0,.5,0],
['Power interruption','The shop loses two working days to a power interruption. Check the hours remaining before you set output.',1,1.14,32,0,0],
['Regional interest','A regional partner asks what another crew could repeat. Take them through an ordinary month, including rejects.',15,1.16,0,0,0],
['Quality alert','One lot looks suspect. Budget for more rejections and see how many good Neueklasse cassettes you can still deliver.',-3,1.2,10,0,.06],
['Final contracts','The last big orders arrive together. A quarter of the invoice will carry into next month. Check your cash before you commit.',26,1.18,0,.25,0],
['Handover','You are handing over the keys. Can the next manager pay the bills, buy timber and open the shop on Monday?',3,1.12,12,0,0]];
const tools=[
['jig','Universal jig',380000,'Cut hours per start by 10% and rejection risk by 1.5 points.'],
['range','Opening fixtures',320000,'Introduce UP, GL, DR and SV. Gain eight potential orders a month.'],
['dealer','Dealer route',260000,'Gain 18 potential orders. Dealer takes 4% of all Neueklasse cassette sales and pays 20% next month. Adds J$35k monthly.'],
['kits','Building kits',520000,'Supply grouped bays. Each 20 shipped earns J$80k in coordination fees and costs J$37k, capped at four kits.'],
['cell','Second cell',1800000,'Add 190 hours and J$370k monthly overhead. Buy only if queues justify it.'],
['tooling','Fixture business',900000,'Sell one jig every third month after purchase, starting this month. Uses 36 hours. Revenue J$410k, expense J$255k.'],
['licence','Partner licence',1250000,'J$235k monthly royalty income, J$75k support expense. Requires proven repeatability.']];
const modes={studio:['Workshop',3000000,1,600000],lean:['Tight cash',1500000,1,600000],storm:['Disruption',2500000,.89,675000]};
const money=n=>Math.round((n+Number.EPSILON)*100)/100;
function initial(mode='studio'){return {mode,m:0,cash:modes[mode][1],ar:0,stock:0,stockValue:0,rep:62,sold:0,starts:0,good:0,orders:0,repeat:0,streak:0,profit:0,earned:0,spent:0,assets:{},badges:[],xp:0,jigs:0}}
const owned=(s,k)=>Object.hasOwn(s.assets,k);
function gate(s,k){
 const has=x=>owned(s,x),m=s.m;
 if(has(k))return 'Installed';
 return ({jig:s.sold>=35?'':'Ship 35 units',range:has('jig')&&s.repeat>=15?'':'Jig + 15 repeat units',dealer:s.sold>=200&&s.rep>=62?'':'200 shipped + 62 reputation',kits:has('range')&&s.sold>=350?'':'Range + 350 shipped',cell:m>=9&&s.sold>=450?'':'Month 10 + 450 shipped',tooling:has('jig')&&s.sold>=700&&m>=12?'':'Year 2 + jig + 700 shipped',licence:has('tooling')&&s.jigs>=2&&s.rep>=75&&m>=24?'':'Year 3 + two jigs sold + 75 reputation'})[k]
}
function move(prev,d){
 let s={...prev,assets:{...prev.assets},badges:[...prev.badges]},m=s.m,e=events[m],eventName=e[0],mode=modes[s.mode],hard=s.mode==='storm',opening=s.cash,asset=tools.find(t=>t[0]===d.invest),capex=asset?asset[2]:0;
 if(!e||!Number.isInteger(d.limit)||d.limit<0||d.limit>230||!Number.isInteger(d.price)||d.price<85||d.price>120||![0,20000,65000,120000].includes(d.marketing)||![0,1,2].includes(d.quality)||![0,40,120].includes(d.buffer)||![0,48,96].includes(d.ot)||(!asset&&d.invest!=='')||(asset&&(gate(s,d.invest)||capex>opening)))throw Error('Invalid decision or locked investment '+JSON.stringify(d));
 if(asset)s.assets[d.invest]=m;
 const has=k=>owned(s,k),repeatDemand=Math.min(Math.floor(s.repeat*.13+2*m),Math.floor(s.sold*.12),Math.floor(s.rep*.36)),market=Math.max(10,34+2.15*m+e[2]+(has('range')?8:0)+(has('dealer')?18:0)+Math.round(Math.sqrt(d.marketing/1000)*1.65)+(s.rep-62)*.35);
 const demand=Math.max(1,Math.round((market*mode[2]+repeatDemand)*Math.pow(100/d.price,2.45))),building=has('range'),jig=has('tooling')&&(m-s.assets.tooling)%3===0?1:0,licensed=has('licence')?1:0;
 const hours=264+(has('cell')?190:0)+d.ot-e[4]*(hard?1.4:1)-36*jig,rate=money(prices[2]*e[3]*(hard?1.08:1)),risk=Math.max(.008,.057+e[6]+(hard?.014:0)+(d.ot?.015:0)-[0,.024,.042][d.quality]-(has('jig')?.015:0));
 let lines=products.map(([sku])=>({sku,wanted:0,started:0,shipped:0,boards:0,revenue:0,nonwood:0,hours:0})),mix=[0,1,0,2,0,1,3,0,4,0],used=0,starts=0,sold=0,boards=0,base=0,nonwood=0;
 for(let n=0;n<demand;n++){
  let i=building?mix[(n+m)%10]:0,P=products[i],L=lines[i];L.wanted++;
  let hrs=P[5]*(has('jig')?.9:1)+d.quality*.07;
  if(starts>=d.limit||used+hrs>hours)continue;
  used+=hrs;starts++;boards+=P[6];L.boards+=P[6];L.started++;L.hours=money(L.hours+hrs);
  let direct=money(P[2]*d.price/100),vc;
  // Non-timber material plus other direct cost. The jig frees hours but no wage saving is assumed.
  vc=money(P[3]*1.03+P[4]);
  L.nonwood=money(L.nonwood+vc);nonwood+=vc;
  if(Math.floor((starts)*risk+.5)>Math.floor((starts-1)*risk+.5))continue;
  sold++;L.shipped++;L.revenue=money(L.revenue+direct);base+=direct;
 }
 let buy=Math.max(0,boards+d.buffer-s.stock),purchase=money(buy*rate),available=s.stock+buy,closeStock=available-boards,closingValue=available?money((s.stockValue+purchase)*closeStock/available):0,timber=money(s.stockValue+purchase-closingValue);
 let unitsRepeat=Math.min(sold,Math.round(repeatDemand*sold/demand)),panelRevenue=money(base*(has('dealer')?.96:1)),kits=has('kits')?Math.min(4,Math.floor(sold/20)):0,side=kits*80000+jig*410000+licensed*235000,extra=kits*37000+jig*255000+licensed*75000;
 let revenue=money(panelRevenue+side),ar=money(panelRevenue*Math.min(.85,e[5]+(has('dealer')?.2:0))),paid=money(s.ar+revenue-ar);
 let overhead=mode[3]+(has('dealer')?35000:0)+(has('cell')?370000:0),quality=[0,24000,49000][d.quality],ot=d.ot*1050,opex=overhead+quality+d.marketing+ot;
 let contribution=money(revenue-timber-nonwood-extra),profit=money(contribution-opex),outflows=money(purchase+nonwood+extra+opex+capex),cash=money(opening+paid-outflows),service=sold/demand,fill=Math.round(service*100),rejects=starts-sold;
 let rep=Math.min(100,Math.max(0,s.rep+(service>=.93?3:service>=.82?1:service>=.65?-2:-6)+(d.quality===2?1:0)-(rejects/Math.max(1,starts)>.065?3:0)));
 Object.assign(s,{m:m+1,cash,stock:closeStock,stockValue:closingValue,ar,rep,sold:s.sold+sold,orders:s.orders+demand,repeat:s.repeat+unitsRepeat,starts:s.starts+starts,good:s.good+sold,jigs:s.jigs+jig,streak:profit>0?s.streak+1:0,profit:money(s.profit+profit),earned:money(s.earned+revenue),spent:s.spent+capex});
 let awarded=[];
 for(let [ok,title] of [[s.sold>=35,'First 35'],[s.repeat>=15,'Repeat business'],[s.streak>=3,'Three in the black'],[has('range')&&lines.every(l=>l.shipped),'Five products'],[kits>0,'Kit supplier'],[has('dealer')&&fill>=90,'Dealer partner'],[s.jigs>=2,'Toolmaker'],[licensed,'Process licensor'],[s.sold>=2000,'2,000 shipped'],[m===35&&cash>=0,'Three-year operator']])if(ok&&!s.badges.includes(title)){s.badges.push(title);awarded.push(title)}
 let xp=(cash<0?0:10+(profit>0?20:0)+(service>=.9?15:0)+(starts&&sold/starts>=.96?10:0)+(cash>=2*overhead?10:0)+awarded.length*50);
 s.xp+=xp;
 const row={period:(2027+Math.floor(m/12))+'-'+String(m%12+1).padStart(2,'0'),eventName,...d,demand,starts,rejects,sold,missed:demand-sold,unitsRepeat,fill,rep,hours:money(hours),used:money(used),openingBoards:prev.stock,buy,rate,purchase,boards,closeStock,closingValue,timber,nonwood:money(nonwood),panelRevenue,kits,jigs:jig,licensed,side,extra,revenue,contribution,overhead,qualitySpend:quality,overtimeSpend:ot,opex,profit,opening,openingAR:prev.ar,paid,ar,capex,outflows,cash,xp,awards:awarded.join(' / ')};
 return {s,row,lines}
}
function advisor(s){
 let d={limit:110,price:s.m<3?100:105,marketing:20000,quality:1,buffer:0,ot:0,invest:''};
 let priorities=['jig','range','kits','tooling','cell','dealer','licence'];
 for(let k of priorities){if(!gate(s,k)&&s.cash>tools.find(t=>t[0]===k)[2]+1800000&&(k!=='cell'||s.m>=15)&&(k!=='dealer'||owned(s,'cell'))){d.invest=k;break}}
 let t=move(s,d).row;
 d.limit=Math.min(230,t.demand);
 if(t.missed>6&&t.used>t.hours-5){d.ot=t.missed>18?96:48;}
 if(s.cash<2400000||events[s.m][5]>.25){d.price=112;d.marketing=0;d.invest='';d.ot=0;d.limit=move(s,d).row.demand}
 if(events[s.m][6]>.01)d.quality=2;
 if(events[s.m][3]<.92&&s.cash>2500000)d.buffer=120;
 return d
}
function replay(mode,decisions){
 let s=initial(mode),turns=[];
 for(let d of decisions){if(s.cash<0||s.m>=36)throw Error('Campaign has ended');let t=move(s,d);turns.push(t);s=t.s}
 return {s,turns}
}
function course(){
 let s=initial(),ds=[];
 while(s.m<36&&s.cash>=0){let d=advisor(s);ds.push(d);s=move(s,d).s}
 return ds
}
const reference=course();

const tasks=[
['Material buyer','One SO lower frame uses two boards at the Graham’s 2x4x16 price of J$2,317.50. How much timber cash does a batch of ten consume? Enter dollars and cents.',46350,'10 frames × 2 boards × J$2,317.50. Greenwood’s same stick is J$2,795 and is not used in this sum. Never charge the cross rails twice.'],
['Shop supervisor','The January 2027 reference starts 41 Neueklasse cassettes and ships 40. What is the yield as a percentage, rounded to two decimals?',97.56,'40 accepted divided by 41 started, multiplied by 100.'],
['Credit controller','June 2027 earns J$330,357.73 but adds J$858,166.40 to receivables. No capex or stock change. By how many dollars does cash fall?',527808.67,'The uncollected invoice is larger than profit. Subtract profit from the new receivable.'],
['Cost accountant','At J$47,262 per solid cassette and J$28,296.93 per accepted unit, how many whole sales cover J$600,000 overhead with no other expenses?',32,'Divide overhead by J$18,965.07 and round up. Actual scrap, promotion and quality costs raise this threshold.'],
['Operations director','A kit earns J$80,000 and costs J$37,000 in addition to the shipped Neueklasse cassettes. With two kits per month, how many whole months cover J$520,000?',7,'Two kits yield J$86,000 monthly. Six months leave J$4,000 uncovered.'],
['Production manager','In the August 2028 reference, 364 hours remain after the storm. Production uses 328.79. How many hours are unspent?',35.21,'An extra cell would leave more time idle. Compare utilization with missed orders.'],
['Toolmaker','The fixture sells for J$410,000 with direct expense of J$255,000. During those hours you lose 12 cassette contributions of J$13,803.07 each. What is the signed net change in contribution?',-10636.84,'Subtract the displaced J$165,636.84 from fixture contribution of J$155,000.'],
['Licensing lead','A licence costs J$1,250,000 and nets J$160,000 a month including the purchase month. What is the latest campaign month in which it can pay back before month 36 closes?',29,'It requires eight monthly receipts, including months 29 and 36.'],
['Owner','The reference ends with J$3m opening funds, J$36,152,850.25 cumulative result, J$5,430,000 capex, zero stock and J$1,564,960.32 receivables. Enter closing cash.',32157889.93,'Add the operating result to opening cash. Deduct equipment, ending receivables and any closing stock.']
];

export { move, initial, advisor, gate, tools, events, modes, replay, products, reference, tasks }
