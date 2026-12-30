// sponsor deals: a main sponsor, a hall partner and two local sponsors, three offers for each.
// The number is the slot's share of a season's sponsor money, so the main sponsor always pays the most.
const SPONSOR_SLOTS=[['main','Main sponsor',.5],['hall','Hall partner',.2],['local1','Local sponsor 1',.15],['local2','Local sponsor 2',.15]];
const SPONSOR_NAMES=['Kovotherm','Stavby Horizont','Pekárna U Lípy','Elektro Vlnka','Autoservis Javorek','Tiskárna Modřín','Zelená Energie 21','Nábytek Borovička','Voda Pramenka','Kavárna Kulička','Logistik Sova','Střechy Kamzík','Data Ježek','Sport Hokejka','Mlékárna Zvonek','Optika Sýkorka'];
// how each of the three offers leans: monthly money, win bonus or signing bonus
const SPONSOR_TYPES={steady:{name:'Higher monthly pay',month:1.15,win:.85,bonus:.9},win:{name:'Higher win bonus',month:.9,win:1.15,bonus:1},upfront:{name:'Bigger signing bonus',month:1,win:1,bonus:1.15}};
// The amounts are kept narrow enough that a lower league can never pay more than the one above it, even with
// A deal carried into another league is paid at that league's rate.
const leagueRate=d=>myT()/TURNOVER[d.tier||myDiv().tier];
// sponsors pay once a month, September to March
const PAY_MONTHS=7;
let sponsorPick={};
const signedDeal=k=>{const d=G.sponsors?.[k];return d&&d.until>=G.season?d:null;};
const openSlots=()=>SPONSOR_SLOTS.filter(([k])=>!signedDeal(k));
// the March payment comes with the last league match, at the end of February
const monthsStarted=()=>!G.round?0:G.round>=roundsTotal()?PAY_MONTHS:leagueMonth(G.round-1);
function makeOffer3(share,names){
 const season=SHARE.sponsors*myT()*share,length=()=>1+Math.floor(Math.random()*3),vary=()=>.98+Math.random()*.04;
 return Object.entries(SPONSOR_TYPES).map(([type,t],i,all,years=length())=>({type,name:names.pop(),years,
  perMonth:Math.round(season*.11*t.month*vary()),win:Math.round(season*.2/26*t.win*vary()),
  bonus:Math.round(season*.1*t.bonus*(1+.05*(years-1))*vary()/20)*20}));
}
function sponsorOffers(){
 if(G.sponsorOffers?.season!==G.season||G.sponsorOffers.v!==4){
  const names=[...SPONSOR_NAMES].sort(()=>Math.random()-.5);
  G.sponsorOffers={v:4,season:G.season,slots:Object.fromEntries(SPONSOR_SLOTS.map(([k,,share])=>[k,makeOffer3(share,names)]))};
  sponsorPick={};save();
 }
 return G.sponsorOffers.slots;
}
// careers with the old four categories keep their deals, moved to the new ones
function updateSponsors(){
 const old=G.sponsors;if(!old)return;
 for(const d of Object.values(old))d.tier||=myDiv().tier;
 if(G.sponsorsV===2)return;G.sponsorsV=2;
 if(!Object.values(old).some(d=>d.perRound!==undefined))return;
 G.sponsors={};
 for(const[from,to]of[['main','main'],['hall','hall'],['kit','local1'],['local','local2']]){
  const d=old[from];if(!d)continue;
  G.sponsors[to]={name:d.name,type:SPONSOR_TYPES[d.type]?d.type:'steady',perMonth:Math.round(d.perRound*roundsTotal()/PAY_MONTHS),win:d.win||0,bonus:0,tier:d.tier,until:d.until,earned:d.earned||0,paid:monthsStarted()};
 }
}
function signSponsors(){
 const open=openSlots(),offers=sponsorOffers();
 if(!open.every(([k])=>sponsorPick[k]!==undefined))return;
 G.sponsors=G.sponsors||{};G.sponsorsV=2;
 for(const[k]of open){
  const o=offers[k][sponsorPick[k]];
  const d=G.sponsors[k]={name:o.name,type:o.type,perMonth:o.perMonth,win:o.win,bonus:o.bonus,tier:myDiv().tier,until:G.season+o.years-1,earned:o.bonus,paid:monthsStarted()};
  book('sponsors',d.bonus);
 }
 sponsorPick={};
}
// the number of months paid once this round is played; March comes with the last league match
const monthsDue=()=>(G.round||0)>=roundsTotal()-1?PAY_MONTHS:leagueMonth(G.round||0);
// wages and facility upkeep for the months that have started since the last payment
function monthlyBills(){
 const paid=G.paidMonths??monthsStarted(),months=Math.max(0,monthsDue()-paid);G.paidMonths=Math.max(paid,monthsDue());
 return{wages:months*wageBill(),staff:months*staffWages(),upkeep:months*upkeep()};
}
// sponsor money for one regular-season match: the monthly payment when a new month starts, plus win bonuses
function sponsorMoney(result,won){
 updateSponsors();
 // a match played with nothing signed pays the plain league rate
 if(!SPONSOR_SLOTS.some(([k])=>signedDeal(k)))return Math.round(SHARE.sponsors*myT()/roundsTotal()*result);
 let sum=0;
 const due=monthsDue();
 for(const[k]of SPONSOR_SLOTS){
  const d=signedDeal(k);if(!d)continue;
  const months=Math.max(0,due-(d.paid||0));d.paid=Math.max(d.paid||0,due);
  const pay=Math.round((months*d.perMonth+(won?d.win:0))*leagueRate(d));d.earned+=pay;sum+=pay;
 }
 return sum;
}
const seasonsText=n=>`${n} season${n>1?'s':''}`;
function sponsorPicker(){
 updateSponsors();
 const offers=sponsorOffers(),open=openSlots(),ready=open.every(([k])=>sponsorPick[k]!==undefined);
 return`${open.map(([k,label])=>`<div class="card"><div class="cardhead"><h2>${label}</h2></div>
  <div class="deals">${offers[k].map((o,i)=>`<button data-spick="${k}|${i}" class="deal ${sponsorPick[k]===i?'picked':''}" aria-pressed="${sponsorPick[k]===i}"><b>${o.name}</b><small>${SPONSOR_TYPES[o.type].name}</small><span>Contract: ${seasonsText(o.years)}</span><span>Signing bonus: ${eur(o.bonus)}</span><span>Per month: ${eur(o.perMonth)}</span><span>Match win bonus: ${eur(o.win)}</span></button>`).join('')}</div></div>`).join('')}
 <div class="card"><button class="go" data-spsign="1" ${ready?'':'disabled'}>${ready?'Sign the deals':'Choose an offer for every sponsor'}</button></div>`;
}
// the offers arrive as a message at the start of a career and whenever deals run out
function sponsorMail(){
 if(!openSlots().length||G.messages.some(m=>m.sponsors===G.season))return;
 send('board','Club chairman','Sign your sponsors',`${openSlots().length===SPONSOR_SLOTS.length?'We need sponsors for the season.':'Some sponsor deals have ended.'} Pick one offer for each open sponsor before the next match. Each sponsor sets the length of its own contract. What they pay depends on your league: if you go up or down during a contract, the monthly pay and win bonus change with it. Monthly payments run from September to March.`,{sponsors:G.season});
}
const sponsorMailBody=m=>m.sponsors!==G.season?'<small>These offers have ended.</small>':openSlots().length?sponsorPicker():sponsorTable();
function sponsorTable(){
 updateSponsors();
 return`<div class="card scroll"><h2>Sponsors <small>made-up companies</small></h2><table><tr><th class="left">Sponsor</th><th class="left">Type</th><th class="left">Deal</th><th>Per month</th><th>Win bonus</th><th>Signing bonus</th><th>Ends after</th><th>This season</th></tr>${SPONSOR_SLOTS.map(([k,label])=>{const d=signedDeal(k);
  return d?`<tr><td class="left"><b>${d.name}</b></td><td class="left">${label}</td><td class="left">${SPONSOR_TYPES[d.type].name}</td><td class="cin">${eur(d.perMonth*leagueRate(d))}</td><td class="${d.win?'cin':''}">${d.win?eur(d.win*leagueRate(d)):'–'}</td><td class="${d.bonus?'cin':''}">${d.bonus?eur(d.bonus):'–'}</td><td>season ${seasonName(d.until)}</td><td class="cin">${eur(d.earned)}</td></tr>`:'';}).join('')}</table></div>`;
}
