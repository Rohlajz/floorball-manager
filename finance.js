// money, all in euros. TURNOVER is what a mid-table club of each tier takes in over one season.
const TURNOVER={1:450000,2:190000,3:90000,4:41000},START_MONEY=8000;
// shares of that turnover for a mid-table club with a level 1 stadium and fan shop
const SHARE={sponsors:.35,grants:.25,tickets:.22,shop:.08,prize:.10},RUNNING=.55,WAGES=.34;
const eur=n=>Math.round(n).toLocaleString('cs-CZ')+' €';
const INCOME={tickets:'Tickets',sponsors:'Sponsors',grants:'Grants and member fees',shop:'Fan shop',prize:'Prize money',sales:'Player sales'};
const COSTS={wages:'Player wages',running:'Hall, travel and referees',staff:'Staff wages',scouting:'Scouting trips',buys:'Signings',upgrades:'Facility upgrades'};
const myT=()=>TURNOVER[myDiv().tier];
// wages follow the league you play in: a squad of 30 average players costs WAGES of the turnover,
// and a player above or below the league's level costs more or less, within limits
const wage=p=>p.salary||Math.max(5,Math.round(WAGES*myT()/roundsTotal()/30*clamp(1+(rating(p)-LEVEL[myDiv().tier])/30,.5,1.8)));
const value=p=>Math.max(100,Math.round((Math.max(0,rating(p)-35)**3*.25+Math.max(0,p.pot-rating(p))*60)*(p.age>30?.65:1)/10)*10);
const shopMoney=l=>Math.round((SHARE.shop+(l-1)*.04)*myT()/roundsTotal());
const prize=pos=>Math.round(SHARE.prize*myT()*(myDiv().size-pos+1)/((myDiv().size+1)/2)/100)*100;
function newLedger(){G.ledger=Object.fromEntries(Object.keys({...INCOME,...COSTS}).map(k=>[k,0]));G.months={};}
// every euro in or out goes through here
function book(key,amount){
 if(!G.ledger)newLedger();
 G.ledger[key]=(G.ledger[key]||0)+amount;G.money+=key in INCOME?amount:-amount;
 // prize money is paid as the next season starts
 const m=(G.months=G.months||{})[key==='prize'?'September':monthName()]||={in:0,out:0};
 m[key in INCOME?'in':'out']+=amount;
}
// careers saved with the old money are converted once
function addFinance(){
 if(!G.eco){G.money=Math.round(G.money*50);G.eco=2;}
 if(!G.ledger)newLedger();
}
// one match day; playoff games only bring ticket money
function matchMoney(home,result,playoff,opp,neutral,won){
 const before=G.money;let income=0,costs=0;
 const add=(k,n)=>{book(k,n);k in INCOME?income+=n:costs+=n;};
 if(home){add('tickets',ticketMoney());add('shop',cafeMoney(G.fac.cafe));}
 if(!playoff){
  const perRound=share=>Math.round(share*myT()/roundsTotal());
  add('sponsors',sponsorMoney(result,won));
  add('grants',perRound(SHARE.grants));add('shop',shopMoney(G.fac.shop));
  add('wages',G.squad.reduce((s,p)=>s+wage(p),0));add('staff',staffWages());add('running',perRound(RUNNING));
 }
 return{income,costs,net:G.money-before,att:home&&!neutral?crowd().total:awayCrowd(opp,neutral),month:monthName(),neutral:!!neutral};
}
// yearly turnover of any club: stronger teams in a league draw more money
function turnoverOf(i){
 const c=G.clubs[i],d=divOf(c.div),avg=l=>l.reduce((s,p)=>s+rating(p),0)/l.length;
 const squad=k=>k?G.clubs[k].players:G.squad.filter(p=>G.lineup.includes(p.id));
 const league=members(c.div).map(k=>squad(k)).filter(l=>l&&l.length).map(avg);
 const mine=squad(i);
 const diff=mine&&mine.length?avg(mine)-league.reduce((s,x)=>s+x,0)/league.length:0;
 return Math.round(TURNOVER[d.tier]*Math.min(1.7,Math.max(.6,1+diff*.05))/500)*500;
}
function financeCard(){
 const rows=list=>Object.entries(list).map(([k,t])=>`<tr><td>${t}</td><td>${eur(G.ledger[k]||0)}</td></tr>`).join('');
 const sum=list=>Object.keys(list).reduce((s,k)=>s+(G.ledger[k]||0),0);
 const total=(t,n)=>`<tr><th>${t}</th><th>${eur(n)}</th></tr>`;
 return`<div class="card finances"><h2>Finances <small>this season</small></h2>
 <small>A mid-table club in the ${myDiv().name} turns over about ${eur(myT())} a season.</small>
 <div class="fin"><table>${total('Income',sum(INCOME))}${rows(INCOME)}</table><table>${total('Spending',sum(COSTS))}${rows(COSTS)}</table></div>
 <b>Balance this season: ${eur(sum(INCOME)-sum(COSTS))}</b></div>`;
}
