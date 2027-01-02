// Transfers: free agents plus players their clubs will sell or loan, and every club's budgets.
const MAX_LOANS=5;
let mf={league:'all',type:'all',pos:'all',minAge:'',maxAge:'',maxWage:'',q:''};

// each club lists a player or two it can spare
function buildListings(){
 G.listed=[];
 G.clubs.forEach((c,i)=>{if(i&&c.players&&!myResIds().includes(i)){const n=1+rnd(2);for(let k=0;k<n;k++)listOne(i);}});
}
function listOne(i){
 const taken=new Set(G.listed.map(l=>l.id)),pool=G.clubs[i].players.filter(p=>!taken.has(p.id)&&!justJoined(p));
 if(!pool.length)return;
 const p=pool[rnd(pool.length)];
 G.listed.push({id:p.id,club:i,loan:p.age<=23?Math.random()<.65:Math.random()<.2});
}
// a man his club only meant to lend can still be bought, but it wants more than for one it put up for sale
const LOAN_ONLY_PRICE=1.75;
function setDealKind(entry,kind){
 if(kind==='sale'&&entry.loan&&!entry.asked&&!entry.scouted)entry.lent=true;
 entry.loan=kind==='loan';
}
// everyone who can be signed right now
function offers(){
 const free=G.market.map(p=>({p,type:'free',club:null,price:value(p)}));
 const listed=(G.listed||[]).flatMap(l=>{
  const c=G.clubs[l.club],p=myResIds().includes(l.club)?null:c.players.find(q=>q.id===l.id);
  return p?[{p,type:l.loan?'loan':'sale',club:l.club,price:Math.round(value(p)*(l.loan?.2:l.lent?LOAN_ONLY_PRICE:l.scouted?1.5:1.15)/10)*10,asked:!!(l.asked||l.scouted)}]:[];
 });
 return[...free,...listed];
}
const wageBill=()=>G.squad.reduce((s,p)=>s+wage(p),0)+sentDownWages()+loanedJuniors().reduce((s,p)=>s+wage(p),0);
// ---- players on loan from other clubs, in any of your teams ----
const loanedIn=()=>myPlayers().filter(p=>p.loan),loanedJuniors=()=>myJuniors().filter(p=>p.loan),loans=()=>loanedIn().length;
// your teams, as on the home page: [key, name]
const loanSides=()=>homeTeams().filter(([k])=>!isYSide(k)||yIndex(k)>0),sideTitle=k=>loanSides().find(t=>t[0]===k)?.[1]||'Main team';
const sideFull=k=>isJunior(k)?YOUTH_MAX:MAX;
// the teams that have a place for him; the juniors only take those who are young enough
const loanTeams=p=>loanSides().filter(([k])=>(!isJunior(k)||p.age<=YOUTH_AGE)&&teamList(k).length<sideFull(k));
// how many more a team can take once the offers already out are answered
const placesLeft=(k,skip)=>sideFull(k)-teamList(k).length-sentBids(skip).filter(b=>b.kind!=='renew'&&b.kind!=='pre'&&(b.team||'main')===k).length;
const sideClub=k=>k==='main'?G.clubs[0]:isJunior(k)?juniorClub(k):G.clubs[resIndex(k)];
// What a player thinks of a team depends on its league and on whom he would play with. The juniors count as the
// men's league their best players would fit in
function joinAt(k){
 if(!loanSides().some(t=>t[0]===k))k='main';
 const level=isJunior(k)&&youthStrength(juniorClub(k));
 return{list:teamList(k),tier:isJunior(k)?[1,2,3,4,5,6].reduce((a,t)=>Math.abs(LEVEL[t]-level)<Math.abs(LEVEL[a]-level)?t:a,6):divOf(sideClub(k).div).tier};
}
// he keeps his wage in whichever team he plays, and nobody may take him for one of your own
function keepLoan(p,pay){
 if(!p.loan)return;
 if(pay)p.salary=pay;
 delete p.fromYouth;
 if(RES.some(k=>teamList(k).includes(p)))p.fromMain=true;else delete p.fromMain;
}
// a man playing two or more leagues above you will not come down
const tooHigh=club=>club>0&&divOf(G.clubs[club].div).tier<=myDiv().tier-2;
// Some men want to stay where they are, whatever their club has planned: they believe in a future there.
// It is the same all season and is thought over again every summer. Young ones and old hands more often.
const hopesHere=p=>nameHash('stay|'+p.name+'|'+p.id+'|'+G.season)%100<(p.age<=21?18:p.age>=31?22:12);
// A man who has just changed clubs gives the new one time: for half a year to a year, each his own, he does not want
// to move again, not even on loan. p.since is the day he came (those who moved before it was noted: the start of the
// season). One who has lost his club is free to go anywhere
function justJoined(p){
 const since=p.since||(p.moved===G.season?seasonStart():0);if(!since||p.loan)return 0;
 const until=since+(182+nameHash('new|'+p.name+'|'+p.id)%184)*DAY;
 return until>G.date&&!(G.market||[]).includes(p)?until:0;
}
const wantsToStay=p=>!p.loan&&(hopesHere(p)||!!justJoined(p));
const fullDate=t=>`${dayShort(t)}/${new Date(t).getUTCFullYear()}`;
const stayWhy=p=>justJoined(p)?`He joined his club only recently and does not want to move before ${fullDate(justJoined(p))}.`:'He does not want to leave: he hopes for a future at his club.';
// the same on a button
const stayWord=p=>justJoined(p)?'Just joined':'Wants to stay';
// everyone else at the other clubs: nobody has put them up, but you may ask
function unlisted(){
 const known=new Set((G.listed||[]).map(l=>l.id)),mine=myResIds();
 return G.clubs.flatMap((c,i)=>i&&!c.gone&&c.div!=='REG'&&!mine.includes(i)?(c.players||[]).filter(p=>!known.has(p.id)&&!p.pre).map(p=>({p,type:'other',club:i,price:value(p)*1.5})):[]);
}
// why talks cannot start; money is checked when you make an offer
function blocked(o){
 if(tooHigh(o.club))return'Not interested';
 if(o.club!==null&&wantsToStay(o.p)&&!bidFor(o.p.id))return stayWord(o.p);
 // a player out on loan does not take up a place
 if(o.type==='loan'?!loanTeams(o.p).length:G.squad.length>=MAX)return'Squad full';
 if(o.type==='loan'&&loans()>=MAX_LOANS)return'Loan limit';
 return brokenOff(o.p.id)?'Talks broke off':'';
}
function signPlayer(o,fee,pay,years,team='main'){
 const p=o.p;
 if(o.type!=='loan'||!loanSides().some(t=>t[0]===team))team='main';
 meetPlayer(p);book('buys',fee);noteMove(p,sideClub(team).name,o.club===null?0:fee,o.type==='loan');
 G.pre=preSigned().filter(x=>x.id!==p.id);delete p.pre;delete p.suitor;
 p.salary=pay;if(years)p.until=seasonYear()+years-1;
 if(o.club===null)G.market=G.market.filter(q=>q!==p);
 else{
  // the selling club brings in a stand-in
  const c=G.clubs[o.club],stand=realOnly(c)?null:Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
  if(stand)c.players[c.players.indexOf(p)]=stand;
  else{c.players.splice(c.players.indexOf(p),1);callUp(o.club,c.players);}
  G.listed=G.listed.filter(l=>l.id!==p.id);
  if(o.type==='loan')p.loan={from:c.name,stand:stand?.id};
  if((team==='main'?G.squad:isJunior(team)?myYouthList():myMenList()).some(q=>q.num===p.num))p.num=0;
 }
 p.fit=100;p.goals=p.goals||0;
 if(team==='main')G.squad.push(p);
 else{delete p.teams;delete p.pick;(isJunior(team)?sideClub(team).youth:sideClub(team).players).push(p);keepLoan(p);}
 numberAll();
 const what=o.type==='loan'?`joins on loan from ${G.clubs[o.club].name} until the end of the season`:o.club===null?'signs for us':`joins us from ${G.clubs[o.club].name}`;
 send('transfer','Club secretary',`${p.name} ${o.type==='loan'?'arrives on loan':'signed'}`,`${tagName(p)} ${what} for ${eur(fee)}. His wage is ${eur(pay)} per month${years?`, contract until ${p.until}`:''}.${o.type==='loan'?`<p><span>He joins the team:</span> <b>${sideTitle(team)}</b></p>`:''}`,{tab:'Squad',action:'Open squad'});
 headline('Transfers',`${G.clubs[0].name} sign ${p.name}`,`The ${p.age}-year-old ${what}.`);
}
// loaned players go home at the end of the season
function returnLoans(){
 const back=loanedIn();
 for(const p of back){
  const c=G.clubs.find(c=>c.name===p.loan.from),k=c?c.players.findIndex(q=>q.id===p.loan.stand):-1;
  const team=teamOf(p);leaveSquad(p);
  if(RES.includes(team)){const b=G.clubs[resIndex(team)];topUp(b.players,b.level);}
  delete p.loan;delete p.salary;delete p.fromMain;delete p.teams;delete p.pick;if(k>=0)c.players[k]=p;else if(c)c.players.push(p);
 }
 return back.length?` Back from loan to their clubs: ${back.map(p=>p.name).join(', ')}.`:'';
}

// ---- budgets ----
// Budgets come from the money in the account and what comes in and goes out each month, so a signing cannot sink the club.
// Prize money, win bonuses and player sales are not counted on: they are not certain.
function monthlyIncome(){
 const signed=SPONSOR_SLOTS.map(([k])=>signedDeal(k)).filter(Boolean);
 const sponsors=signed.length?signed.reduce((s,d)=>s+d.perMonth*leagueRate(d),0):SHARE.sponsors*myT()/PAY_MONTHS;
 const matches=SHARE.grants*myT()+shopMoney(G.fac.shop)*roundsTotal()+ticketMoney()*roundsTotal()/2;
 return Math.round(sponsors+matches/PAY_MONTHS);
}
// everything but the players' wages
const monthlyCosts=()=>Math.round(RUNNING*myT()/PAY_MONTHS+staffWages()+upkeep());
// what is safe to promise: the account, less half a month of bills kept back, plus this season's surplus or less a season's shortfall
function spare(){
 const bills=monthlyCosts()+wageBill(),margin=monthlyIncome()-bills,left=Math.max(0,PAY_MONTHS-(G.paidMonths??monthsStarted()));
 return Math.floor(clamp(G.money-bills/2+margin*(margin>0?left:PAY_MONTHS),0,Math.max(0,G.money)));
}
// the two budgets share that one pot: a euro a month of wages is worth a season of transfer money
function budget(){
 const pot=spare(),extra=Math.floor(pot*(G.split??.5)/PAY_MONTHS);
 return{pot,transfer:pot-extra*PAY_MONTHS,wage:wageBill()+extra};
}
function setSplit(extra){const pot=spare();G.split=pot?clamp(extra*PAY_MONTHS/pot,0,1):.5;}
function addMarket(){
 if(!G.listed)buildListings();
}
// one slider for both: left is money for transfers, right is money for wages
function budgetCard(){
 const b=budget(),used=wageBill(),extra=b.wage-used,most=Math.floor(b.pot/PAY_MONTHS),income=monthlyIncome(),out=monthlyCosts()+used;
 const stat=(label,value,tone='')=>`<div><small>${label}</small><b class="${tone}">${value}</b></div>`;
 return`<div class="card budgets"><h2>Your budgets</h2><p>They come from the money in your account and your monthly income and bills, so signing a player cannot leave the club bankrupt.</p>
 <div class="budstats">${stat('In the account',eur(G.money))}${stat('Monthly income',eur(income),'ok')}${stat('Monthly bills',eur(out),'over')}${stat('Each month',(income<out?'−':'+')+eur(Math.abs(income-out)),income<out?'over':'ok')}</div>
 <p>${b.pot?`Drag left for more transfer money, right for higher wages. 1 ${curSign()} more per month in wages costs ${PAY_MONTHS} ${curSign()} of transfer money.`:'There is no room to sign anyone. Sell or release a player, or earn more.'}</p>
 <div class="bud"><div class="budhead"><div><small>Transfer budget</small><b id="v-transfer">${eur(b.transfer)}</b></div><div class="right"><small>Wage budget per month</small><b id="v-wage">${eur(b.wage)}</b></div></div>
 <input id="b-split" type="range" data-budget="wage" aria-label="Split between transfer budget and wage budget" min="0" max="${most}" step="1" value="${extra}" ${most?'':'disabled'}>
 <div class="budends"><span>◀ Transfers</span><span>Wages ▶</span></div></div>
 <div class="budstats">${stat('Wages now',eur(used))}<div><small>Free for new wages</small><b id="v-free" class="ok">${eur(extra)}</b></div></div></div>`;
}
function budgetInput(el){
 setSplit(+el.value);const b=budget();
 $('v-transfer').textContent=eur(b.transfer);$('v-wage').textContent=eur(b.wage);$('v-free').textContent=eur(b.wage-wageBill());
}

// ---- the transfer screen ----
// the columns that sort the list; a click on the same one turns the order round
let trSort={key:'rating',dir:-1};
const TR_SORTS={rating:{of:o=>rating(o.p)*100+potRange(o.p)[1],first:-1},nat:{of:o=>nationality(o.p)==='Czech'?0:1,first:1},age:{of:o=>o.p.age,first:1},wage:{of:o=>offerWage(o),first:-1}};
function sortTransfers(key){trSort={key,dir:trSort.key===key?-trSort.dir:TR_SORTS[key].first};}
function trHead(key,text,title){
 const on=trSort.key===key;
 return`<th title="${title}" aria-sort="${on?(trSort.dir>0?'ascending':'descending'):'none'}"><button class="trainhead ${on?'on':''}" data-marketsort="${key}"><span>${text}</span><i aria-hidden="true">${on?(trSort.dir>0?'▲':'▼'):'↕'}</i></button></th>`;
}
// ignores capitals and accents: "kolar" finds "Kolář"
const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function transferResults(){
 const words=plain(mf.q).split(/\s+/).filter(Boolean);
 const found=(mf.type==='pre'?preTargets():[...offers().map(o=>o.asked?{...o,type:'other'}:o),...(mf.type==='all'||mf.type==='other'?unlisted():[])]).filter(o=>(mf.league==='all'||(o.club===null?mf.league==='free':String(divOf(G.clubs[o.club].div).tier)===mf.league))
  &&(mf.type==='all'||o.type===mf.type)&&(mf.pos==='all'||o.p.pos===mf.pos)
  &&words.every(w=>plain(o.p.name+' '+(o.club===null?'free agent':G.clubs[o.club].name)).includes(w))
  &&(mf.minAge===''||o.p.age>=+mf.minAge)&&(mf.maxAge===''||o.p.age<=+mf.maxAge)&&(mf.maxWage===''||eurValue(offerWage(o))<=+mf.maxWage))
  .map(o=>[TR_SORTS[trSort.key].of(o)*trSort.dir,rating(o.p),o]).sort((a,b)=>a[0]-b[0]||b[1]-a[1]).map(x=>x[2]);
 const TYPE={free:'Free agent',sale:'For sale',loan:'For loan',pre:'Contract ending',other:'Not listed'};
 const early=mf.type==='pre'&&!preOpen()?'<div class="card"><b>From 1 March you can talk to players whose contracts end this season.</b></div>':'';
 return`${early}<small>Transfer budget ${eur(budget().transfer)} · wages ${eur(wageBill())} of ${eur(budget().wage)} per month · squad ${G.squad.length}/${MAX} · loans ${loans()}/${MAX_LOANS}</small>
 ${G.squad.length>=MAX?`<div class="card"><b><span>Your squad is full (${MAX}). Sell, loan or release a player from his player card before you sign anyone.</span>${loanSides().length>1?' <span>A player on loan can still join one of your other teams.</span>':''}</b></div>`:''}
 <div class="card scroll trlist"><h2>${found.length} players <small>${found.length>100?'showing the first 100':''}</small></h2><table><tr><th>Position</th><th class="left">Player name</th>${trHead('nat','Nat.','Nationality')}${trHead('rating','OVR / POT','Current rating and scouted potential')}${trHead('age','Age','Age')}<th class="left">Club</th><th class="left">Until</th>${trHead('wage','Wage','Wage')}<th></th></tr>${found.slice(0,100).map(o=>{const pre=o.type==='pre',why=pre?preBlocked(o):blocked(o);return`<tr><td>${o.p.pos}</td><td class="left">${face(o.p,18)}<button class="name" data-card="${o.p.id}">${o.p.name}</button></td><td title="${nationality(o.p)}">${o.p.real?'–':'CZ'}</td><td><b>${rating(o.p)}</b> / ${potText(o.p)}</td><td>${o.p.age}</td><td class="left">${o.club===null?'Free agent':`<button class="name" data-team="${o.club}" title="Open the team page">${crest(G.clubs[o.club].name,16)}${G.clubs[o.club].name}</button> <small>${TYPE[o.type]}</small>${wantsToStay(o.p)?` <small class="stays" title="${stayWhy(o.p)}">${stayWord(o.p)}</small>`:''}`}</td><td class="left">${o.club===null?'–':contractEnd(o.p)}</td><td>${eur(offerWage(o))}</td><td><button ${pre?'data-pretalk':'data-talks'}="${o.p.id}" ${why?`disabled title="${why}"`:''}>Negotiate</button></td></tr>`;}).join('')}</table></div>`;
}
function transferPage(){
 const select=(key,label,options)=>`<label>${label}<select data-mf="${key}">${options.map(([v,t])=>`<option value="${v}" ${mf[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const number=(key,label)=>`<label>${label}<input type="number" min="0" data-mf="${key}" value="${mf[key]}" inputmode="numeric"></label>`;
 return bidsCard(false)+`<div class="card"><div class="filters"><label class="search">Search<input type="search" data-search="1" value="${mf.q.replace(/"/g,'&quot;')}" placeholder="Player or club" autocomplete="off"></label>${select('league','League',[['all','All'],['free','Free agents'],['1','Superliga'],['2','1. liga'],['3','Národní liga'],['4','Divize'],['5','Regional League'],['6','District league']])}${select('type','Offer',[['all','All'],['sale','For sale'],['loan','For loan'],['free','Free agents'],['other','Not listed'],['pre','Contract ending']])}${select('pos','Position',[['all','All'],...['GK',...POS].map(x=>[x,POSNAME[x]])])}${number('minAge','Min age')}${number('maxAge','Max age')}${number('maxWage','Max wage '+curSign())}<button data-mfclear="1">Clear</button></div></div>
 <div id="trResults">${transferResults()}</div>`;
}
