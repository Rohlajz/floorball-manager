// Offers take a few days. Players and clubs weigh the league, the playing time and the money, and other clubs may bid too.
const bids=()=>G.bids||(G.bids=[]);
const bidFor=id=>bids().find(b=>b.id===id);
const dropBid=b=>{G.bids=bids().filter(x=>x!==b);};
// money and places already promised to offers that are waiting for an answer
const sentBids=skip=>bids().filter(b=>(b.state==='sent'||b.state==='agreed')&&b.id!==skip);
const heldFees=skip=>sentBids(skip).reduce((s,b)=>s+(b.fee||0),0);
const heldWages=skip=>sentBids(skip).reduce((s,b)=>{const p=b.kind==='renew'&&ownPlayer(b.id);return s+(b.kind==='pre'?0:p?Math.max(0,b.pay-wage(p)):b.pay);},0);
const heldPlaces=(skip,kind)=>sentBids(skip).filter(b=>b.kind!=='renew'&&b.kind!=='pre'&&(!kind||b.kind===kind)).length;
// his place in a team: 2 plays every week, 1 in the rotation, 0 mostly watching
function clubRole(p,list){
 const better=list.filter(q=>q!==p&&!q.gk===!p.gk&&rating(q)>rating(p)).length;
 return p.gk?(better?0:2):better<10?2:better<15?1:0;
}
const fitTier=p=>[1,2,3,4,5].reduce((best,t)=>Math.abs(LEVEL[t]-rating(p))<Math.abs(LEVEL[best]-rating(p))?t:best,5);
function whereNow(p){
 if(G.squad.includes(p)){const a=p.picks;return{tier:myDiv().tier,role:a&&a.of>=3?(a.start/a.of>=.5?2:a.in/a.of>=.5?1:0):clubRole(p,G.squad)};}
 const i=G.clubs.findIndex((c,i)=>i&&c.players?.includes(p));
 return i>0?{tier:divOf(G.clubs[i].div).tier,role:clubRole(p,G.clubs[i].players)}:{tier:fitTier(p),role:0,free:true};
}
// how much more than usual it takes to move him to a team: above 1 he is unsure
function reluctance(p,tier,list,loan){
 const now=whereNow(p),role=clubRole(p,list),down=tier-now.tier,why=[];let m=1;
 if(now.free)m+=down>0?down*.1:Math.max(-2,down)*.04;
 else if(down>0){
  m+=down*(now.role===2?.4:now.role===1?.22:loan?.04:.12);
  why.push(now.role===2?'He plays every week in a better league.':'It would be a step down a league.');
 }else if(down<0){m+=Math.max(-2,down)*.07;why.push('A move up a league appeals to him.');}
 if(!now.free&&down>=0){
  if(now.role===2&&role<2){m+=.18;why.push('He plays regularly now and would not be sure of a place.');}
  else if(now.role===0&&role===2){m-=.1;why.push('He is short of games and would get them.');}
 }
 return{m:Math.max(.8,m),why};
}
// for your own player: a regular is easier to keep, a bench player or a star wants more
function loyalty(p){
 const now=whereNow(p),why=[];let m=1;
 if(now.role===2){m-=.05;why.push('He plays regularly and likes it here.');}
 if(hopesHere(p)){m-=.1;why.push('He hopes for a future here.');}
 if(now.role===0){m+=.15;why.push('He is not playing much.');}
 if(rating(p)>LEVEL[now.tier]+6){m+=.1;why.push('He thinks he is good enough for a better league.');}
 return{m,why};
}
const interestWord=m=>m<=.96?'Keen':m<=1.1?'Open to it':m<=1.35?'Hesitant':'Very unlikely unless you pay well';
function interestBox(m,why){return`<div class="interest ${m<=1.1?'yes':m<=1.35?'maybe':'no'}"><small>His interest</small><b>${interestWord(m)}</b>${why.map(w=>`<small>${w}</small>`).join('')}</div>`;}
// what his club asks: more for a man it needs and did not offer, a little less for one on the bench
function clubAsks(o){
 const need=demands(o,'2');
 if(o.club===null)return need.fee;
 const role=clubRole(o.p,G.clubs[o.club].players),entry=(G.listed||[]).find(l=>l.id===o.p.id),unlisted=entry&&(entry.asked||entry.scouted);
 return Math.round(need.fee*(role===2&&unlisted?(o.type==='loan'?1.5:1.25):role===0?.92:1)/10)*10;
}
// what it takes for club and player to say yes to a team in a league
function wanted(o,years,tier,list,mood=1){
 const loan=o.type==='loan',need=demands(o,years),r=reluctance(o.p,tier,list,loan),club=clubAsks(o)*mood;
 // the wage of a loan is fixed, so it is the fee that has to persuade him
 return{fee:loan?club*r.m:club,pay:loan?need.wage:need.wage*r.m*mood,m:r.m,why:r.why};
}
// how good an offer looks: 1 is what was hoped for
const appeal=(o,offer,want)=>Math.min(offer.fee/Math.max(1,want.fee),o.type==='loan'?9:offer.pay/Math.max(1,want.pay));
// how hard a bargain he drives, the same every time you ask
const moodOf=id=>.95+(id*7%13)/100;
// what would be accepted: shown in the talks, and met in full it is a yes
function expected(o,years,team='main'){const at=joinAt(team),w=wanted(o,years,at.tier,at.list,moodOf(o.p.id));return{fee:up(w.fee,10),pay:o.type==='loan'?w.pay:Math.round(up(w.pay,1)),m:w.m,why:w.why};}
// close offers are sometimes taken
const says=r=>r>=1||r>=.92&&Math.random()<.2+(r-.92)*7.5?'yes':r>=.65?'counter':'no';
const up=(v,step)=>Math.ceil(v/step-1e-9)*step;
// other clubs whose level suits him may want him as well
function rivalsFor(o,years,days){
 const p=o.p,pool=G.clubs.map((c,i)=>i).filter(i=>{const c=G.clubs[i];if(!i||i===o.club||myResIds().includes(i)||c.gone||!c.players?.length)return false;const level=LEVEL[divOf(c.div).tier];return divOf(c.div).tier<6&&level>=rating(p)-10&&level<=rating(p)+5;});
 const chance=rating(p)>=LEVEL[myDiv().tier]?.4:.22,count=Math.random()<chance?(Math.random()<.25?2:1):0,out=[];
 for(let k=0;k<count&&pool.length;k++){
  const i=pool.splice(rnd(pool.length),1)[0],c=G.clubs[i],want=wanted(o,years,divOf(c.div).tier,c.players);
  if(want.m>1.6)continue; // he would never go, so they do not try
  out.push({club:c.name,day:G.date+DAY*(1+rnd(Math.max(1,days-1))),fee:Math.round(want.fee*(.9+Math.random()*.22)/10)*10,pay:o.type==='loan'?want.pay:Math.round(want.pay*(.9+Math.random()*.2)),told:false});
 }
 return out;
}
// the offer leaves; the answer comes later, or at once if there is no day left to wait
function sendBid(data){
 today();
 let b=bidFor(data.id);const days=2+rnd(3);
 if(b&&b.state==='sent'){Object.assign(b,data,{due:Math.max(b.due,G.date+DAY)});}
 else{
  const tries=b?.tries||0,old=b?.rivals;if(b)dropBid(b);
  b={...data,state:'sent',tries,due:G.date+days*DAY,mood:moodOf(data.id),rivals:[]};
  const o=b.kind==='pre'?preOffer(b.id):b.kind!=='renew'&&bidOffer(b);if(o&&daysLeft())b.rivals=old||rivalsFor(o,b.years,days);
  bids().push(b);
 }
 if(!daysLeft())decide(b);
}
// the listing as this offer needs it: for sale or for loan
function bidOffer(b){
 const entry=(G.listed||[]).find(l=>l.id===b.id);if(entry)entry.loan=b.kind==='loan';
 return offers().find(o=>o.p.id===b.id);
}
// fixed for each player and season, so asking again changes nothing; a rich offer can still sway his club
function refusesSale(o,want,mine){
 const entry=(G.listed||[]).find(l=>l.id===o.p.id);if(o.type!=='sale'||!entry?.lent)return'';
 const luck=n=>((o.p.id*n+G.season*3)%10+10)%10;
 if(luck(7)<3&&mine<1.3)return'club';
 return want.m>1.35||luck(3)<2?'player':'';
}
function turnDownSale(b,o,who){
 dropBid(b);
 const entry=G.listed.find(l=>l.id===o.p.id);entry.loan=true;entry.lent=false;entry.refused=who;
 const club=G.clubs[o.club].name;
 send('transfer','Club secretary',who==='club'?`${club} will not sell ${o.p.name}`:`${o.p.name} turns down a transfer`,
  who==='club'?`${club} have thought it over and will only lend ${o.p.name}. They are not selling him.`:`${o.p.name} does not want to leave ${club} for good. A loan is still possible.`);
}
// the club a player is at now, for its logo beside the message
const clubOfMan=id=>G.clubs.find((c,i)=>i&&c.players?.some(p=>p.id===id))?.name||'';
function breakOff(b,name){
 dropBid(b);G.broken=G.broken||{};G.broken[b.id]=brokenKey();
 send('transfer','Club secretary',`Talks with ${name} break off`,'Three offers were not enough. You can try again after the next match.',{club:clubOfMan(b.id)});
}
// not accepted: remember what they would take, or that they are not interested
function answer(b,name,verdict,ask,text){
 b.tries++;
 if(b.tries>=3)return breakOff(b,name);
 Object.assign(b,{state:verdict,ask:verdict==='counter'?ask:null,text,until:G.date+5*DAY,rivals:[]});
 send('transfer','Club secretary',verdict==='counter'?`Counter offer for ${name}`:`Offer for ${name} refused`,text+(verdict==='counter'?' The terms hold for 5 days.':' You can try a better offer.'),{bid:b.id,club:clubOfMan(b.id)});
}
// a rival gets him: he leaves his club for theirs
function joinRival(o,offer){
 const p=o.p,i=G.clubs.findIndex(c=>c.name===offer.club),to=G.clubs[i];
 if(o.club===null)G.market=G.market.filter(q=>q!==p);
 else{
  const c=G.clubs[o.club];
  if(realOnly(c)){c.players.splice(c.players.indexOf(p),1);callUp(o.club,c.players);}
  else c.players[c.players.indexOf(p)]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
 }
 G.listed=(G.listed||[]).filter(l=>l.id!==p.id);
 const weak=realOnly(to)?null:to.players.filter(q=>!q.gk===!p.gk).sort((a,b)=>rating(a)-rating(b))[0];
 p.num=0;delete p.salary;noteMove(p,to.name,o.club===null?0:offer.fee??(o.type==='loan'?0:clubFee(p)),o.type==='loan');
 if(weak)to.players[to.players.indexOf(weak)]=p;else to.players.push(p);
 numberAll();
 send('transfer','Club secretary',`${p.name} chooses ${to.name}`,`${tagName(p)} ${o.type==='loan'?'goes on loan to':'joins'} ${to.name}. Their offer suited him better than ours.`);
 headline('Transfers',`${to.name} sign ${p.name}`,`${G.clubs[0].name} miss out.`,
  [`${p.name} is ${p.age} years old and has a rating of ${rating(p)}.`,o.type==='loan'?'He joins them on loan.':'He joins them on a transfer.']);
}
// why an agreed deal can no longer go through
function cannot(b,o){
 if(b.kind==='pre')return !o?'He is no longer available.':preBlocked(o)==='Squad full'?'Your squad for next season would be full.':b.pay>preWageRoom(b.id)?'His wage does not fit next season\'s budget.':'';
 if(b.kind==='renew'){const p=ownPlayer(b.id);return p&&G.squad.includes(p)&&b.pay>wage(p)&&wageBill()-wage(p)+b.pay>budget().wage?'His raise no longer fits the budget.':'';}
 if(tooHigh(o?.club))return'He is not interested: his league is too far above yours.';
 if(b.kind==='loan'){
  if(loans()>=MAX_LOANS)return'Your loan limit is reached.';
  if(!loanTeams(o.p).some(t=>t[0]===(b.team||'main')))return'There is no place left for him in that team.';
 }else if(G.squad.length>=MAX)return'Your squad is full.';
 if(b.fee>budget().transfer)return'The money for the fee is no longer there.';
 if(wageBill()+b.pay>budget().wage)return'His wage no longer fits the budget.';
 return'';
}
function conclude(b,o){
 dropBid(b);
 const why=cannot(b,o);
 if(why){send('transfer','Club secretary','A deal falls through',`${why} The ${b.kind==='renew'?'new contract':'move'} for ${b.name} is off.`);return;}
 if(b.kind==='renew'){
  const p=ownPlayer(b.id);p.salary=b.pay;p.until=Math.max(contractEnd(p),seasonYear())+(+b.years);
  delete p.suitor;
  send('transfer','Club secretary',`${p.name} signs a new contract`,`${tagName(p)} stays for ${eur(b.pay)} per month, until ${p.until}.`);
 }else if(b.kind==='pre')signPre(b,o);
 else agreeBid(b,o);
}
// everybody has said yes: one last word from you completes the move
const CONFIRM_DAYS=14;
function agreeBid(b,o){
 Object.assign(b,{state:'agreed',ask:null,rivals:[],until:G.date+CONFIRM_DAYS*DAY,text:'Everyone has agreed. Waiting for your confirmation.'});
 // a free agent may have gone from the list by the time you answer
 if(o.club===null)b.player=o.p;
 bids().push(b);
 const fee=b.kind==='loan'?'Loan fee':o.club===null?'Signing fee':'Transfer fee';
 send('transfer','Club secretary',`Confirm the move: ${b.name}`,`<p><span>Everyone has agreed on the deal for ${b.name}.</span> <span>${fee}: ${eur(b.fee)}.</span> <span>Wage per month: ${eur(b.pay)}.</span>${b.kind==='loan'?` <span>He joins the team:</span> <b>${sideTitle(b.team||'main')}</b>`:''}</p><p><span>Press Confirm move to complete it. The deal holds for 14 days.</span></p>`,{bid:b.id,club:clubOfMan(b.id)});
}
function confirmBid(b){
 let o=bidOffer(b);
 if(!o&&b.kind==='free'&&b.player)o={p:b.player,type:'free',club:null};
 if(!o){const i=G.clubs.findIndex((c,i)=>i&&c.players?.some(q=>q.id===b.id));if(i>0)o={p:G.clubs[i].players.find(q=>q.id===b.id),type:b.kind,club:i};}
 dropBid(b);
 const why=o?cannot(b,o):'He is no longer available.';
 if(why){send('transfer','Club secretary','A deal falls through',`${why} The move for ${b.name} is off.`,{club:clubOfMan(b.id)});return;}
 signPlayer(o,b.fee,b.pay,b.kind==='loan'?0:+b.years,b.team);
}
function renewWants(p,years,mood){
 const length=LONG_DEAL[years]*(p.age>31&&years>=3?.95:1),l=loyalty(p);
 return{pay:Math.max(20,wage(p)*1.02*length*l.m*mood),m:l.m,why:l.why};
}
function decide(b){
 today();
 if(b.kind==='pre')return decidePre(b);
 if(b.kind==='renew'){
  const p=ownPlayer(b.id);if(!p||p.loan)return dropBid(b);
  const want=renewWants(p,b.years,b.mood),verdict=says(b.pay/want.pay);
  if(verdict==='yes')return conclude(b);
  const ask={pay:Math.round(up(want.pay,1))};
  return answer(b,p.name,verdict,ask,verdict==='counter'?`${p.name} has thought it over. He would stay for ${eur(ask.pay)} per month.`:`${p.name} is not tempted by ${eur(b.pay)} per month.`);
 }
 const o=bidOffer(b);
 if(!o){dropBid(b);send('transfer','Club secretary',`${b.name} is no longer available`,'Our offer was never answered.',{club:clubOfMan(b.id)});return;}
 const at=joinAt(b.kind==='loan'?b.team:'main'),want=wanted(o,b.years,at.tier,at.list,b.mood),mine=appeal(o,b,want);
 let best=null,score=0;
 for(const r of b.rivals){
  const c=G.clubs.find(c=>c.name===r.club);if(!c)continue;
  const s=appeal(o,r,wanted(o,b.years,divOf(c.div).tier,c.players));
  if(s>=1&&s>score){best=r;score=s;}
 }
 if(best&&score>mine){dropBid(b);joinRival(o,best);return;}
 // a man offered on loan only: his club may not part with him, and he may not want to leave for good
 const no=refusesSale(o,want,mine);if(no){turnDownSale(b,o,no);return;}
 const verdict=says(mine);
 if(verdict==='yes')return conclude(b,o);
 const p=o.p,club=o.club===null?p.name:G.clubs[o.club].name,loan=o.type==='loan';
 const ask={fee:Math.max(b.fee,up(want.fee,10)),pay:loan?b.pay:Math.max(b.pay,Math.round(up(want.pay,1)))};
 const terms=`${loan?'a loan fee of':o.club===null?'a signing fee of':'a fee of'} ${eur(ask.fee)}${loan?'':` and ${eur(ask.pay)} per month`}`;
 const reason=want.why.length?' '+want.why.join(' '):'';
 answer(b,p.name,verdict,ask,verdict==='counter'?`${o.club===null?p.name+' has':club+' and '+p.name+' have'} thought it over. It would take ${terms}.${reason}`:`Our offer for ${p.name} is too far from what would persuade ${o.club===null?'him':'him and '+club}.${reason}`);
}
// take the terms they asked for
function acceptBid(id){
 const b=bidFor(id);if(b?.state==='agreed')return confirmBid(b);
 if(!b||b.state!=='counter')return;
 const next={...b,...b.ask},o=b.kind==='renew'?null:b.kind==='pre'?preOffer(id):bidOffer(b);
 if(b.kind!=='renew'&&!o){dropBid(b);return;}
 const why=cannot(next,o);
 if(why){b.text=why;return;}
 conclude(Object.assign(b,b.ask),o);
}
function editBid(id){
 const b=bidFor(id);if(!b)return;
 if(b.kind==='renew')startRenew(id);else if(b.kind==='pre')startPre(id);else{bidOffer(b);startTalks(id);}
}
function withdrawBid(id){const b=bidFor(id);if(b)dropBid(b);}
// your own player thinks about a move you have agreed to
function playerAgrees(m){
 const p=ownPlayer(m.offer.pid),c=G.clubs.find(c=>c.name===m.from);if(!p||!c)return true;
 if(wantsToStay(p))return false;
 const loan=m.offer.kind==='loan',listed=loan?p.loanList:p.saleList;
 const k=reluctance(p,divOf(c.div).tier,c.players||[],loan).m-(listed?.15:0);
 // a club that pays more can offer him more
 const sweet=loan?0:Math.max(0,m.offer.price/Math.max(1,value(p))-1)*.6;
 return Math.random()<clamp(1-(k-1.05)*1.6+sweet,.05,1);
}
function settleMove(m){
 const p=ownPlayer(m.offer.pid);
 if(!p||!canLeave(p)){m.offer.state='expired';return;}
 if(!playerAgrees(m)){
  m.offer.state='refused';
  send('transfer','Club secretary',`${p.name} turns down ${m.from}`,`${tagName(p)} does not want the ${m.offer.kind==='loan'?'loan':'move'} and stays with us.${justJoined(p)?' He joined us only recently.':wantsToStay(p)?' He hopes for a future here.':''}`);return;
 }
 m.offer.state='agreed';
 const loan=m.offer.kind==='loan';
 send('transfer','Club secretary',`Confirm the move: ${p.name}`,`<p><span>${p.name} has agreed to join ${m.from}.</span>${loan?'':` <span>You receive ${eur(m.offer.price)}.</span>`}</p><p><span>Press Confirm move to complete it.</span></p>`,{move:m.id});
}
// ---- your own price for a player another club wants to buy ----
// The club has a highest price in mind and keeps it to itself. Up to that it pays what you ask; somewhat above it, it
// comes back with a better offer; for far too much it stays where it was or loses interest. Three times at most
let counterFor=null,counterNote='';
function askMore(id,price){
 const m=G.messages.find(m=>m.id===id),o=m?.offer,p=o&&ownPlayer(o.pid);
 if(!m||!offerOpen(m)||o.kind==='loan'||!p||thinking(p)||(o.tries||0)>=3)return;
 if(!(price>o.price)){counterNote=`Ask for more than their offer of ${eur(o.price)}.`;return;}
 o.max??=Math.round(o.price*(1.03+Math.random()**1.4*.55)/10)*10;
 today();Object.assign(o,{ask:Math.round(price),tries:(o.tries||0)+1,state:'counter',due:G.date+(1+rnd(3))*DAY});counterFor=null;counterNote='';
 if(!daysLeft())answerMore(m);
}
function answerMore(m){
 const o=m.offer,p=ownPlayer(o.pid);
 if(!p||!canLeave(p)){o.state='expired';return;}
 const open=()=>{o.state='open';o.until=Math.max(o.until,G.day+2);m.title=`Offer of ${eur(o.price)} for ${p.name}`;};
 const say=(title,text)=>send('transfer',m.from,title,text,{ofr:m.id});
 if(o.ask<=o.max){
  o.price=o.ask;open();
  say(`${m.from} accept your price for ${p.name}`,`<span>They will pay ${eur(o.price)}.</span> <span>Press Accept offer if you want to sell him. He then has the last word himself.</span>`);
 }else if(o.ask<=o.max*1.35&&o.max>o.price*1.02){
  o.price=Math.round((o.price+(o.max-o.price)*(.6+Math.random()*.4))/10)*10;open();
  say(`New offer for ${p.name}: ${eur(o.price)}`,`<span>${eur(o.ask)} is too much for us.</span> <span>We can go up to ${eur(o.price)}.</span>`);
 }else if(Math.random()<(o.ask>o.max*1.8?.6:.25)){
  o.state='gone';say(`${m.from} are no longer interested in ${p.name}`,`<span>${eur(o.ask)} is far more than we want to pay.</span> <span>We are looking for somebody else.</span>`);
 }else{
  open();say(`${m.from} stay at ${eur(o.price)} for ${p.name}`,`<span>${eur(o.ask)} is too much for us.</span> <span>Our offer of ${eur(o.price)} still stands.</span>`);
 }
}
// the buttons of an offer, in its own message and in every later one about it
function offerButtons(m){
 const o=m.offer,p=ownPlayer(o.pid),free=!!p&&canLeave(p)&&!thinking(p);
 if(!offerOpen(m))return`<small>${{thinking:'You agreed. He is thinking it over.',agreed:'The move waits for your confirmation.',refused:'He turned this move down.',accepted:'You accepted this offer.',declined:'You declined this offer.',counter:`You asked for ${eur(o.ask||0)}. They answer in a few days.`,gone:'They have withdrawn their offer.'}[o.state]||'This offer has expired.'}</small>`;
 const left=3-(o.tries||0),more=o.kind!=='loan'&&left>0,asking=more&&counterFor===m.id;
 const form=asking?`<div class="counter"><p><span>Their offer: ${eur(o.price)}</span> · <span>Value: ${eur(value(p))}</span></p><label for="counterprice">Your price</label><div class="tnum"><input id="counterprice" type="number" min="0" step="${arrowStep(eurValue(o.price))}" inputmode="decimal" value="${eurValue(Math.round(o.price*1.2/10)*10)}"><span>${curSign()}</span></div><button class="go" data-counter="${m.id}">Send</button><button data-counteroff="1">Cancel</button>${counterNote?`<b role="alert">${counterNote}</b>`:''}<small>${left===1?'This is the last time you can ask.':`You can ask ${left} times.`}</small></div>`:'';
 return`<button class="go" data-accept="${m.id}" ${free?'':'disabled'}>Accept offer</button>${more&&!asking?`<button data-counteropen="${m.id}" ${free?'':'disabled'}>Counter offer</button>`:''}<button data-decline="${m.id}">Decline</button>${form}`;
}
// your last word on a player leaving
function confirmMove(id,yes){
 const m=G.messages.find(m=>m.id===id);if(!m||m.offer?.state!=='agreed')return;
 const p=ownPlayer(m.offer.pid);
 if(!yes)m.offer.state='declined';
 else if(!p||!canLeave(p))m.offer.state='expired';
 else finishMove(m,p);
}
// everything that is waiting, once a day
function bidsDay(){
 for(const b of[...bids()]){
  if(b.state==='sent'){
   for(const r of b.rivals)if(!r.told&&G.date>=r.day){
    r.told=true;
    send('transfer','Club secretary',`${r.club} bid for ${b.name}`,`${r.club} have made an offer too: ${b.kind==='loan'?'a loan fee of '+eur(r.fee):eur(r.fee)+' and about '+eur(r.pay)+' per month'}. You can raise yours before the answer comes.`,{bid:b.id});
   }
   if(G.date>=b.due)decide(b);
  }else if(b.state==='agreed'){
   // one carried over from last season starts its five days now
   b.until=b.until||G.date+CONFIRM_DAYS*DAY;
   if(G.date>=b.until){dropBid(b);send('transfer','Club secretary',`The deal for ${b.name} has lapsed`,'It was not confirmed in time.');}
  }else if(G.date>=b.until)dropBid(b);
 }
 for(const m of[...G.messages||[]])if(m.offer?.state==='thinking'&&G.date>=m.offer.due)settleMove(m);else if(m.offer?.state==='counter'&&G.date>=m.offer.due)answerMore(m);
}
// the season ends: whatever is still out is answered now, loans are called off
function closeBids(){
 for(const b of[...bids()])if(b.state==='sent'&&b.kind!=='loan'){b.rivals=[];decide(b);}
 G.bids=bids().filter(b=>b.state==='agreed'&&b.kind!=='loan');for(const b of G.bids)b.until=0;
 for(const m of[...G.messages||[]])if(m.offer?.state==='thinking')settleMove(m);else if(m.offer?.state==='counter')answerMore(m);
}
// the offers you have out, on the Transfers and Contracts pages
function bidsCard(renew){
 const list=bids().filter(b=>(b.kind==='renew')===renew);if(!list.length)return'';
 const rows=list.map(b=>{
  const days=Math.max(1,Math.round((b.due-today())/DAY)),money=b.kind==='renew'||b.kind==='pre'?`${eur(b.pay)} per month`:b.kind==='loan'?`${eur(b.fee)} loan fee`:`${eur(b.fee)} · ${eur(b.pay)} per month`;
  const rivals=b.rivals.filter(r=>r.told).map(r=>r.club),status=b.state==='sent'?`Answer in about ${days} day${days>1?'s':''}${rivals.length?` · also bidding: ${rivals.join(', ')}`:''}`:b.text;
  return`<tr><td class="left"><button class="name" data-card="${b.id}"><b>${b.name}</b></button></td><td>${{sale:'Transfer',loan:'Loan',free:'Signing',renew:'Renewal',pre:'Pre-contract'}[b.kind]}${b.kind==='loan'?`<br><small>${sideTitle(b.team||'main')}</small>`:''}</td><td>${money}</td><td class="left wrap">${status}</td><td><div class="acts">${b.state==='counter'?`<button class="mini blue" data-bidok="${b.id}">Accept terms</button>`:''}${b.state==='agreed'?`<button class="mini blue" data-bidok="${b.id}">Confirm move</button>`:`<button class="mini" data-bidedit="${b.id}">${b.state==='sent'?'Change offer':'New offer'}</button>`}<button class="mini" data-bidoff="${b.id}">${b.state==='agreed'?'Call off':'Withdraw'}</button></div></td></tr>`;
 }).join('');
 return`<div class="card scroll"><h2>Offers waiting <small>${list.length}</small></h2><small>Answers arrive as the days pass, in Messages.</small><table><tr><th class="left">Player</th><th>Deal</th><th>Your offer</th><th class="left">Status</th><th></th></tr>${rows}</table></div>`;
}
