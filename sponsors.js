// sponsor deals you sign: four categories, three offers in each, one to three seasons
const SPONSOR_SLOTS=[['main','Main sponsor',.5],['kit','Kit supplier',.25],['hall','Hall partner',.15],['local','Local partner',.1]];
const SPONSOR_NAMES=['Kovotherm','Stavby Horizont','Pekárna U Lípy','Elektro Vlnka','Autoservis Javorek','Tiskárna Modřín','Zelená Energie 21','Nábytek Borovička','Voda Pramenka','Kavárna Kulička','Logistik Sova','Střechy Kamzík','Data Ježek','Sport Hokejka','Mlékárna Zvonek','Optika Sýkorka'];
const SPONSOR_TYPES={steady:{name:'Steady deal',mult:1,win:0,bonus:0},win:{name:'Win bonus deal',mult:.6,win:.8,bonus:0},upfront:{name:'Signing bonus deal',mult:.75,win:0,bonus:.22}};
const LENGTH_PAY={1:1,2:1.04,3:1.08};
let sponsorPick={};
const signedDeal=k=>{const d=G.sponsors?.[k];return d&&d.until>=G.season?d:null;};
const openSlots=()=>SPONSOR_SLOTS.filter(([k])=>!signedDeal(k));
function sponsorOffers(){
 if(G.sponsorOffers?.season!==G.season){
  const names=[...SPONSOR_NAMES].sort(()=>Math.random()-.5);
  G.sponsorOffers={season:G.season,slots:Object.fromEntries(SPONSOR_SLOTS.map(([k,,share])=>[k,Object.keys(SPONSOR_TYPES).map(type=>({type,name:names.pop(),base:SHARE.sponsors*myT()/roundsTotal()*share*(.93+Math.random()*.14)}))]))};
  sponsorPick={};save();
 }
 return G.sponsorOffers.slots;
}
// what an offer pays if signed now for that many seasons
function dealTerms(o,years){
 const t=SPONSOR_TYPES[o.type],base=o.base*LENGTH_PAY[years],left=years-Math.min(1,(G.round||0)/roundsTotal());
 return{name:o.name,type:o.type,perRound:Math.round(base*t.mult),win:Math.round(base*t.win),bonus:Math.round(base*t.bonus*roundsTotal()*left/100)*100,until:G.season+years-1,earned:0};
}
function signSponsors(){
 const open=openSlots(),offers=sponsorOffers();
 if(!open.every(([k])=>sponsorPick[k]?.i!==undefined))return;
 G.sponsors=G.sponsors||{};
 for(const[k]of open){
  const d=G.sponsors[k]=dealTerms(offers[k][sponsorPick[k].i],sponsorPick[k].years);
  if(d.bonus){book('sponsors',d.bonus);d.earned=d.bonus;}
 }
 sponsorPick={};
}
// sponsor money for one regular-season match
function sponsorMoney(result,won){
 const boost=1+(G.fac.marketing-1)*.08;
 // a match played with nothing signed pays the plain league rate
 if(!SPONSOR_SLOTS.some(([k])=>signedDeal(k)))return Math.round(SHARE.sponsors*myT()/roundsTotal()*result*boost);
 let sum=0;
 for(const[k]of SPONSOR_SLOTS){
  const d=signedDeal(k);if(!d)continue;
  const pay=Math.round((d.perRound+(won?d.win:0))*boost);d.earned+=pay;sum+=pay;
 }
 return sum;
}
function sponsorPicker(){
 const offers=sponsorOffers(),open=openSlots(),ready=open.every(([k])=>sponsorPick[k]?.i!==undefined);
 return`${open.map(([k,label])=>{const pick=sponsorPick[k]||={years:1};
  return`<div class="card"><div class="cardhead"><h2>${label}</h2><label>Length <select data-splen="${k}">${[1,2,3].map(y=>`<option value="${y}" ${pick.years===y?'selected':''}>${y} season${y>1?'s':''}</option>`).join('')}</select></label></div>
  <div class="deals">${offers[k].map((o,i)=>{const d=dealTerms(o,pick.years);
   return`<button data-spick="${k}|${i}" class="deal ${pick.i===i?'picked':''}" aria-pressed="${pick.i===i}"><b>${o.name}</b><small>${SPONSOR_TYPES[o.type].name}</small><span>${eur(d.perRound)} per round</span>${d.win?`<span>+ ${eur(d.win)} for each win</span>`:''}${d.bonus?`<span>+ ${eur(d.bonus)} when you sign</span>`:''}</button>`;}).join('')}</div></div>`;}).join('')}
 <div class="card"><button class="go" data-spsign="1" ${ready?'':'disabled'}>${ready?'Sign the deals':'Choose an offer in every category'}</button></div>`;
}
// the offers arrive as a message at the start of a career and whenever deals run out
function sponsorMail(){
 if(!openSlots().length||G.messages.some(m=>m.sponsors===G.season))return;
 send('board','Club chairman','Sign your sponsors',`${openSlots().length===SPONSOR_SLOTS.length?'We need sponsors for the season.':'Some sponsor deals have ended.'} Pick one offer and a length in each category before the next match. Longer deals pay a little more, but you stay in them until they end.`,{sponsors:G.season});
}
const sponsorMailBody=m=>m.sponsors!==G.season?'<small>These offers have ended.</small>':openSlots().length?sponsorPicker():sponsorTable();
function sponsorTable(){
 return`<div class="card scroll"><h2>Sponsors <small>made-up companies</small></h2><table><tr><th class="left">Sponsor</th><th class="left">Category</th><th class="left">Deal</th><th>Per round</th><th>Win bonus</th><th>Ends after</th><th>This season</th></tr>${SPONSOR_SLOTS.map(([k,label])=>{const d=signedDeal(k);
  return d?`<tr><td class="left"><b>${d.name}</b></td><td class="left">${label}</td><td class="left">${SPONSOR_TYPES[d.type].name}</td><td>${eur(d.perRound)}</td><td>${d.win?eur(d.win):'–'}</td><td>season ${d.until}</td><td>${eur(d.earned)}</td></tr>`:'';}).join('')}</table></div>`;
}
