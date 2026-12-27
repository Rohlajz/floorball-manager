// Transfers: free agents plus players their clubs will sell or loan, and every club's budgets.
const MAX_LOANS=5;
let mf={league:'all',type:'all',pos:'all',minAge:'',maxAge:'',maxWage:'',q:''};

// each club lists a player or two it can spare
function buildListings(){
 G.listed=[];
 G.clubs.forEach((c,i)=>{if(i&&c.players){const n=1+rnd(2);for(let k=0;k<n;k++)listOne(i);}});
}
function listOne(i){
 const taken=new Set(G.listed.map(l=>l.id)),pool=G.clubs[i].players.filter(p=>!taken.has(p.id));
 if(!pool.length)return;
 const p=pool[rnd(pool.length)];
 G.listed.push({id:p.id,club:i,loan:p.age<=23?Math.random()<.65:Math.random()<.2});
}
// everyone who can be signed right now
function offers(){
 const free=G.market.map(p=>({p,type:'free',club:null,price:value(p)}));
 const listed=(G.listed||[]).flatMap(l=>{
  const c=G.clubs[l.club],p=c.players.find(q=>q.id===l.id);
  return p?[{p,type:l.loan?'loan':'sale',club:l.club,price:Math.round(value(p)*(l.loan?.2:l.scouted?1.5:1.15)/10)*10}]:[];
 });
 return[...free,...listed];
}
const wageBill=()=>G.squad.reduce((s,p)=>s+wage(p),0);
const loans=()=>G.squad.filter(p=>p.loan).length;
// why talks cannot start; money is checked when you make an offer
function blocked(o){
 if(G.squad.length+(G.loanedOut?.length||0)>=MAX)return'Squad full';
 if(o.type==='loan'&&loans()>=MAX_LOANS)return'Loan limit';
 return brokenOff(o.p.id)?'Talks broke off':'';
}
function signPlayer(o,fee,pay,years){
 const p=o.p;
 book('buys',fee);G.budget.transfer-=fee;
 p.salary=pay;if(years)p.until=seasonYear()+years-1;
 if(o.club===null)G.market=G.market.filter(q=>q!==p);
 else{
  // the selling club brings in a stand-in
  const c=G.clubs[o.club],stand=realOnly(c)?null:Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
  if(stand)c.players[c.players.indexOf(p)]=stand;
  else{c.players.splice(c.players.indexOf(p),1);callUp(o.club,c.players);}
  G.listed=G.listed.filter(l=>l.id!==p.id);
  if(o.type==='loan')p.loan={from:c.name,stand:stand?.id};
  if(G.squad.some(q=>q.num===p.num))p.num=0;
 }
 p.fit=100;p.goals=p.goals||0;G.squad.push(p);numberAll();
 const what=o.type==='loan'?`joins on loan from ${G.clubs[o.club].name} until the end of the season`:o.club===null?'signs for us':`joins us from ${G.clubs[o.club].name}`;
 send('transfer','Club secretary',`${p.name} ${o.type==='loan'?'arrives on loan':'signed'}`,`${tagName(p)} ${what} for ${eur(fee)}. His wage is ${eur(pay)} per round${years?`, contract until ${p.until}`:''}.`,{tab:'Squad',action:'Open squad'});
 headline('Transfers',`${G.clubs[0].name} sign ${p.name}`,`The ${p.age}-year-old ${what}.`);
}
// loaned players go home at the end of the season
function returnLoans(){
 const back=G.squad.filter(p=>p.loan);
 for(const p of back){
  const c=G.clubs.find(c=>c.name===p.loan.from),k=c?c.players.findIndex(q=>q.id===p.loan.stand):-1;
  G.squad=G.squad.filter(q=>q!==p);G.lineup=G.lineup.map(id=>id===p.id?null:id);
  delete p.loan;delete p.salary;if(k>=0)c.players[k]=p;else if(c)c.players.push(p);
 }
 return back.length?` Back from loan to their clubs: ${back.map(p=>p.name).join(', ')}.`:'';
}

// ---- budgets ----
// a season's transfer money and the most a club may pay in wages per round
function clubBudget(i){
 const t=turnoverOf(i),rounds=roundsIn(divOf(G.clubs[i].div));
 return{transfer:Math.round(t*.15/500)*500,wage:Math.round(t*WAGES*1.15/rounds/10)*10};
}
function setBudget(){
 const b=clubBudget(0);
 G.budget={season:G.season,transfer:Math.min(Math.max(0,G.money),Math.max(b.transfer,Math.round(G.money*.6))),wage:Math.max(b.wage,Math.ceil(wageBill()*1.1/10)*10)};
}
// the two budgets share one pot: a euro per round of wages is worth a season of transfer money
function budgetLimits(){
 const r=roundsTotal(),low=Math.min(G.budget.wage,Math.ceil(wageBill()/10)*10),high=G.budget.wage+Math.floor(G.budget.transfer/r);
 return{low,high,most:G.budget.transfer+(G.budget.wage-low)*r};
}
function setSplit(key,value){
 const r=roundsTotal(),{low,high}=budgetLimits();
 const wageNow=key==='wage'?value:G.budget.wage+Math.floor((G.budget.transfer-value)/r);
 const next=Math.max(low,Math.min(high,Math.round(wageNow)));
 G.budget.transfer-=(next-G.budget.wage)*r;G.budget.wage=next;
}
function addMarket(){
 if(!G.listed)buildListings();
 if(!G.budget||G.budget.season!==G.season)setBudget();
}
// one slider for both: left is money for transfers, right is money for wages
function budgetCard(){
 const{low,high}=budgetLimits(),r=roundsTotal(),used=wageBill(),free=G.budget.wage-used;
 return`<div class="card budgets"><h2>Your budgets</h2><p>Drag left for more transfer money, right for higher wages. 1 € more per round in wages costs ${eur(r*MONEY)} of transfer money.</p>
 <div class="bud"><div class="budhead"><div><small>Transfer budget</small><b id="v-transfer">${eur(G.budget.transfer)}</b></div><div class="right"><small>Wage budget per round</small><b id="v-wage">${eur(G.budget.wage)}</b></div></div>
 <input id="b-split" type="range" data-budget="wage" aria-label="Split between transfer budget and wage budget" min="${low}" max="${high}" step="1" value="${G.budget.wage}" ${high>low?'':'disabled'}>
 <div class="budends"><span>◀ Transfers</span><span>Wages ▶</span></div></div>
 <div class="budstats"><div><small>Wages now</small><b>${eur(used)}</b></div><div><small id="l-free">${free>=0?'Free for new wages':'Over budget'}</small><b id="v-free" class="${free>=0?'ok':'over'}">${eur(Math.abs(free))}</b></div></div></div>`;
}
function budgetInput(el){
 setSplit('wage',+el.value);
 for(const key of['transfer','wage'])$('v-'+key).textContent=eur(G.budget[key]);
 const free=G.budget.wage-wageBill();$('v-free').textContent=eur(Math.abs(free));$('v-free').className=free>=0?'ok':'over';$('l-free').textContent=free>=0?'Free for new wages':'Over budget';
}

// ---- the transfer screen ----
// ignores capitals and accents: "kolar" finds "Kolář"
const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function transferResults(){
 const words=plain(mf.q).split(/\s+/).filter(Boolean);
 const found=offers().filter(o=>(mf.league==='all'||(o.club===null?mf.league==='free':String(divOf(G.clubs[o.club].div).tier)===mf.league))
  &&(mf.type==='all'||o.type===mf.type)&&(mf.pos==='all'||o.p.pos===mf.pos)
  &&words.every(w=>plain(o.p.name+' '+(o.club===null?'free agent':G.clubs[o.club].name)).includes(w))
  &&(mf.minAge===''||o.p.age>=+mf.minAge)&&(mf.maxAge===''||o.p.age<=+mf.maxAge)&&(mf.maxWage===''||eurValue(wage(o.p))<=+mf.maxWage))
  .sort((a,b)=>rating(b.p)-rating(a.p));
 const TYPE={free:'Free agent',sale:'For sale',loan:'For loan'};
 return`<small>Transfer budget ${eur(G.budget.transfer)} · wages ${eur(wageBill())} of ${eur(G.budget.wage)} per round · squad ${G.squad.length}/${MAX} · loans ${loans()}/${MAX_LOANS}</small>
 ${G.squad.length>=MAX?`<div class="card"><b>Your squad is full (${MAX}). Sell a player in Squad before you sign or loan anyone.</b></div>`:''}
 <div class="card scroll"><h2>${found.length} players <small>${found.length>60?'showing the 60 best':''}</small></h2><table><tr><th>Position</th><th class="left">Player name</th><th class="left">Nationality</th><th title="Current rating and scouted potential">Overall / Potential</th><th>Age</th><th class="left">Club</th><th class="left">Contract</th><th>Wage</th><th></th></tr>${found.slice(0,60).map(o=>{const why=blocked(o);return`<tr><td>${o.p.pos}</td><td class="left">${face(o.p,28)}<button class="name" data-card="${o.p.id}">${o.p.name}</button></td><td class="left">${nationality(o.p)}</td><td><b>${rating(o.p)}</b> / ${potText(o.p)}</td><td>${o.p.age}</td><td class="left">${o.club===null?'Free agent':`${crest(G.clubs[o.club].name)}${G.clubs[o.club].name} <small>${TYPE[o.type]}</small>`}</td><td class="left">${o.club===null?'None':'Until '+contractEnd(o.p)}</td><td>${eur(wage(o.p))}</td><td><button data-talks="${o.p.id}" ${why?`disabled title="${why}"`:''}>Start negotiations</button>${why?`<small>${why}</small>`:''}</td></tr>`;}).join('')}</table></div>`;
}
function transferPage(){
 const select=(key,label,options)=>`<label>${label}<select data-mf="${key}">${options.map(([v,t])=>`<option value="${v}" ${mf[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const number=(key,label)=>`<label>${label}<input type="number" min="0" data-mf="${key}" value="${mf[key]}" inputmode="numeric"></label>`;
 return`<div class="card"><div class="filters"><label class="search">Search<input type="search" data-search="1" value="${mf.q.replace(/"/g,'&quot;')}" placeholder="Player or club" autocomplete="off"></label>${select('league','League',[['all','All'],['free','Free agents'],['1','Superliga'],['2','1. liga'],['3','Národní liga'],['4','Divize']])}${select('type','Offer',[['all','All'],['sale','For sale'],['loan','For loan'],['free','Free agents']])}${select('pos','Position',[['all','All'],...['GK',...POS].map(x=>[x,POSNAME[x]])])}${number('minAge','Min age')}${number('maxAge','Max age')}${number('maxWage','Max wage €')}<button data-mfclear="1">Clear</button></div></div>
 <div id="trResults">${transferResults()}</div>`;
}
