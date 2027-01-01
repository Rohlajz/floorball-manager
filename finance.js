// money, all in euros. TURNOVER is what a mid-table club of each tier takes in over one season.
const TURNOVER={1:450000,2:190000,3:90000,4:41000,5:20000,6:11000},START_MONEY=8000;
// shares of that turnover for a mid-table club with a level 1 stadium and fan shop
const SHARE={sponsors:.35,grants:.25,tickets:.22,shop:.08,prize:.10},RUNNING=.45,WAGES=.34;
// each fan shop level above the first adds this share of the league's turnover: 30% at level five
const SHOP_STEP=.075;
// every amount is kept in the game's own units and shown as a twentieth of it, in euros
const MONEY=20;
// the game counts in its own units; the player picks what they are shown in, at a fixed rate to the euro:
// the European Central Bank's reference rates of 28 December 2026
const CURRENCIES={EUR:{name:'Euro',sign:'€',rate:1},CZK:{name:'Czech koruna',sign:'Kč',rate:24.518},USD:{name:'US dollar',sign:'$',rate:1.0677}};
const CUR_KEY='floorball-manager-currency';
let currency='EUR';
try{const c=localStorage.getItem(CUR_KEY);if(CURRENCIES[c])currency=c;}catch(e){}
const curSign=()=>CURRENCIES[currency].sign;
function setCurrency(c){if(!CURRENCIES[c])return;currency=c;try{localStorage.setItem(CUR_KEY,c);}catch(e){}}
// a number of game units as an amount of the chosen currency
const eurValue=n=>Math.round(n/MONEY*CURRENCIES[currency].rate*100)/100;
const eur=n=>{let v=eurValue(n);v=Math.abs(v)<1000?Math.round(v*100)/100:Math.round(v);return v.toLocaleString('cs-CZ',{minimumFractionDigits:Number.isInteger(v)?0:2})+'\u00a0'+curSign();};
// a typed number of euros, back in the game's units
// text written earlier keeps its own currency: show its amounts in the one chosen now
const MONEY_TEXT=/(-?\d+(?:[\u00a0\u202f]\d{3})*(?:,\d{1,2})?)\u00a0(€|Kč|\$)/g;
const recur=s=>String(s).replace(MONEY_TEXT,(all,num,sign)=>{
 if(sign===curSign())return all;
 const from=Object.values(CURRENCIES).find(c=>c.sign===sign),v=+num.replace(/[\u00a0\u202f]/g,'').replace(',','.');
 return eur(Math.round(v/from.rate*MONEY));
});
const fromEur=v=>v===''?'':String(Math.round(+v/CURRENCIES[currency].rate*MONEY));
const INCOME={tickets:'Tickets',sponsors:'Sponsors',grants:'Grants and member fees',shop:'Fan shop',prize:'Prize money',sales:'Player sales',cup:'Czech Cup prize money',goal:'Chairman\'s bonus'};
const COSTS={wages:'Player wages',running:'Hall, travel and referees',staff:'Staff wages',scouting:'Scouting trips',buys:'Signings',upgrades:'Facility upgrades',upkeep:'Facility upkeep'};
const myT=()=>TURNOVER[myDiv().tier];
// your choice before a season: what contracts gain on promotion and lose on relegation
const CLAUSES=[5,10,15],clause=()=>G.clause||10;
const seasonBegun=()=>!!(G.po||G.clubs[0].p||G.results.length);
function applyClause(before){
 const now=myDiv().tier;if(now===before)return'';
 const up=now<before,k=1+(up?1:-1)*clause()/100;
 for(const p of[...myPlayers(),...(G.loanedOut||[]).map(l=>l.p)])if(p.salary)p.salary=Math.max(20,Math.round(p.salary*k));
 // staff who stay on after relegation take the new league's rate, so the club can pay them
 if(!up)for(const[role,m]of Object.entries(G.staff||{}))if(m.wage)m.wage=Math.min(Math.round(m.wage*k),staffWage(m.q,role));
 return` Contract wages ${up?'rose':'were cut'} by ${clause()}%.${up?'':' Staff wages fell to the level of the new league.'}`;
}
// wages are paid monthly, September to March, and follow the league you play in: a squad of 30 average players costs WAGES of the turnover,
// and a player above or below the league's level costs more or less, within limits
const wageIn=(p,tier)=>Math.max(20,Math.round(WAGES*TURNOVER[tier]/PAY_MONTHS/30*clamp(1+(rating(p)-LEVEL[tier])/30,.5,1.8)));
const wage=p=>p.salary||wageIn(p,myDiv().tier);
// what a signing would cost a month to begin with: on loan you pay all of the wage he has at his own club
const offerWage=o=>o.type==='loan'?wageIn(o.p,divOf(G.clubs[o.club].div).tier):wage(o.p);
const value=p=>Math.max(100,Math.round((Math.max(0,rating(p)-35)**3*.25+Math.max(0,p.pot-rating(p))*60)*(p.age>30?.65:1)/10)*10);
const shopMoney=l=>Math.round((SHARE.shop+(l-1)*SHOP_STEP)*myT()/roundsTotal());
function newLedger(){G.ledger=Object.fromEntries(Object.keys({...INCOME,...COSTS}).map(k=>[k,0]));G.months={};}
// every euro in or out goes through here
function book(key,amount){
 if(!G.ledger)newLedger();
 G.ledger[key]=(G.ledger[key]||0)+amount;G.money+=key in INCOME?amount:-amount;
 // prize money is paid as the next season starts
 const m=(G.months=G.months||{})[key==='prize'||key==='goal'?'September':monthName()]||={in:0,out:0};
 m[key in INCOME?'in':'out']+=amount;
}
// careers saved with the old money are converted once
function addFinance(){
 if(!G.eco){G.money=Math.round(G.money*50);G.eco=2;}
 if(!G.ledger)newLedger();
}
function wagesToMonthly(){
 if(G.monthly)return;
 const k=roundsTotal()/PAY_MONTHS,up=n=>Math.round(n*k);
 for(const p of[...G.squad,...(G.loanedOut||[]).map(l=>l.p)])if(p.salary)p.salary=up(p.salary);
 for(const m of Object.values(G.staff||{}))if(m.wage)m.wage=up(m.wage);
 if(G.budget)G.budget.wage=Math.round(up(G.budget.wage)/10)*10;
 G.paidMonths=monthsStarted();G.monthly=1;
}
// cup matches bring ticket money at home, and the two finalists are paid
function cupMoney(next,won){
 const before=G.money,att=gate;
 if(next.home&&!next.neutral)book('tickets',Math.round(ticketMoney()*(next.host===undefined?.4:.1)));
 if(next.cup.slot===cupFinal())book('cup',Math.round((won?.06:.025)*myT()/100)*100);
 return{income:G.money-before,costs:0,net:G.money-before,att,month:monthName(),neutral:!!next.neutral};
}
// one match day; playoff games only bring ticket money
function matchMoney(home,result,playoff,opp,neutral,won){
 const before=G.money;let income=0,costs=0;
 const add=(k,n)=>{book(k,n);k in INCOME?income+=n:costs+=n;};
 if(home){add('tickets',ticketMoney(undefined,neutral?1:pullNow));}
 if(!playoff){
  const perRound=share=>Math.round(share*myT()/roundsTotal());
  add('sponsors',sponsorMoney(result,won));
  add('grants',perRound(SHARE.grants));add('shop',shopMoney(G.fac.shop));
  for(const[k,n]of Object.entries(monthlyBills()))if(n)add(k,n);
  add('running',perRound(RUNNING));
 }
 return{income,costs,net:G.money-before,att:gate||(home&&!neutral?crowd(undefined,pullNow).total:awayCrowd(opp,neutral)),month:monthName(),neutral:!!neutral};
}
// yearly turnover of any club: stronger teams in a league draw more money
function turnoverOf(i){
 const c=G.clubs[i],d=divOf(c.div),avg=l=>l.reduce((s,p)=>s+rating(p),0)/l.length;
 const squad=k=>k?G.clubs[k].players:teamPool('main').filter(p=>G.lineup.includes(p.id));
 const league=members(c.div).map(k=>squad(k)).filter(l=>l&&l.length).map(avg);
 const mine=squad(i);
 const diff=mine&&mine.length?avg(mine)-league.reduce((s,x)=>s+x,0)/league.length:0;
 return Math.round(TURNOVER[d.tier]*Math.min(1.7,Math.max(.6,1+diff*.05))/500)*500;
}
function financeCard(){
 const tone=list=>list===INCOME?'cin':'cout';
 const rows=list=>Object.entries(list).map(([k,t])=>`<tr><td>${t}</td><td class="${tone(list)}">${eur(G.ledger[k]||0)}</td></tr>`).join('');
 const sum=list=>Object.keys(list).reduce((s,k)=>s+(G.ledger[k]||0),0);
 const total=(t,list)=>`<tr><th>${t}</th><th class="${tone(list)}">${eur(sum(list))}</th></tr>`;
 return`<div class="card finances"><h2>Finances <small>this season</small></h2>
 <small>A mid-table club in the ${myDiv().name} turns over about ${eur(myT())} a season.</small>
 <div class="fin"><table>${total('Income',INCOME)}${rows(INCOME)}</table><table>${total('Spending',COSTS)}${rows(COSTS)}</table></div>
 <b>Balance this season: <span class="${sum(INCOME)>=sum(COSTS)?'cin':'cout'}">${eur(sum(INCOME)-sum(COSTS))}</span></b></div>`;
}
