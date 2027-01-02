// Pre-contracts. From 1 March a player in the last months of his contract may talk to other clubs
// and agree to join one of them when it runs out, on 30 June. The move happens with the new season.
const preOpen=()=>today()>=Date.UTC(seasonYear(),2,1);
const preSigned=()=>G.pre||(G.pre=[]);
const clubHome=id=>G.clubs.findIndex((c,i)=>i&&!c.gone&&!myResIds().includes(i)&&c.players?.some(p=>p.id===id));
const preTarget=p=>preOpen()&&contractEnd(p)<=seasonYear()&&!p.loan&&!p.pre&&clubHome(p.id)>0&&!preSigned().some(x=>x.id===p.id);
const preOffer=id=>{const i=clubHome(id),p=i>0&&G.clubs[i].players.find(q=>q.id===id);return p&&preTarget(p)?{p,type:'free',club:i,price:0}:null;};
const preTargets=()=>!preOpen()?[]:G.clubs.flatMap((c,i)=>i&&!c.gone&&!myResIds().includes(i)?(c.players||[]).filter(preTarget).map(p=>({p,type:'pre',club:i,price:0})):[]);
// money and places for next season: contracts that end make room, players already signed take it
const preBids=skip=>bids().filter(b=>b.kind==='pre'&&b.state==='sent'&&b.id!==skip);
const preWageRoom=skip=>budget().wage-wageBill()-heldWages(skip)+[...G.squad.filter(p=>p.loan||playerEnds(p)),...loanedIn().filter(p=>!G.squad.includes(p))].reduce((s,p)=>s+wage(p),0)-[...preSigned(),...preBids(skip)].reduce((s,x)=>s+x.pay,0);
const preSquad=skip=>G.squad.filter(p=>!p.loan&&!playerEnds(p)).length+preSigned().length+preBids(skip).length+heldPlaces(skip)-heldPlaces(skip,'loan');
function preBlocked(o){
 if(tooHigh(o.club))return'Not interested';
 if(wantsToStay(o.p)&&!bidFor(o.p.id))return stayWord(o.p);
 if(preSquad(o.p.id)>=MAX)return'Squad full';
 return brokenOff(o.p.id)?'Talks broke off':'';
}
// his wage demand: more than a transfer would be, as no fee is paid and he picks his club
function preWants(o,years,mood=moodOf(o.p.id)){
 const w=wanted(o,years,myDiv().tier,G.squad,mood);
 return{pay:Math.max(20,Math.round(w.pay*1.1)),m:w.m,why:w.why};
}
function startPre(id){
 const o=preOffer(id);if(!o||preBlocked(o))return;
 const b=bidFor(id),had=b?.kind==='pre'&&(b.ask||b);
 card=teamShown=squadShown=null;talk={kind:'pre',id,wage:had?had.pay:wage(o.p),years:(had&&b.years)||'2',msg:had&&b.state==='sent'?'You already have an offer out. Sending again replaces it.':'',tries:had?b.tries:0};
}
function preTalkCard(){
 const o=preOffer(talk.id);if(!o)return'';
 const p=o.p,w=preWants(o,talk.years),hopes=Math.round(up(w.pay,1)),c=G.clubs[o.club];
 return talkWindow({name:p.name,sub:`${POSNAME[p.pos]} · ${p.age} · ${crest(c.name,16)}${c.name} · pre-contract`,badge:`<div class="ovr"><b>${rating(p)}</b><small>${potText(p)}</small></div>`,
  asks:[['Transfer fee','None'],['Player expects (wage)',eur(hopes)+' per month']],fields:[['wage','Wage per month',Math.max(hopes,wage(p))]],years:true,send:'Send offer',
  extra:interestBox(w.m,w.why)+`<small>He stays with his club until the season ends. You confirm the move at the start of next season. Free for next season's wages: ${eur(Math.max(0,preWageRoom(p.id)))} per month.</small>`});
}
function makePreOffer(){
 const o=preOffer(talk.id),id=talk.id;if(!o){talk=null;return;}
 const pay=Math.round(+talk.wage);
 if(!(pay>0)){talk.msg='Type a wage.';return;}
 const room=preWageRoom(id);
 if(pay>room){talk.msg=`Next season's wage budget has room for ${eur(Math.max(0,room))} per month.`;return;}
 if(preSquad(id)>=MAX){talk.msg='Your squad for next season would be full.';return;}
 const data={id,name:o.p.name,kind:'pre',pay,fee:0,years:talk.years};talk=null;
 sendBid(data);
}
function signPre(b,o){
 preSigned().push({id:b.id,name:b.name,pay:b.pay,years:b.years,from:G.clubs[o.club].name});
 send('transfer','Club secretary',`${b.name} signs a pre-contract`,`${tagName(o.p)} will join us next season for ${eur(b.pay)} per month. He plays for ${G.clubs[o.club].name} until then. You confirm the move when the new season starts.`,{tab:'Transfers',action:'Open transfers'});
}
function decidePre(b){
 const o=preOffer(b.id);
 if(!o){dropBid(b);send('transfer','Club secretary',`${b.name} is no longer available`,'Our offer was never answered.');return;}
 const want=preWants(o,b.years,b.mood),mine=b.pay/want.pay;
 const best=b.rivals.map(r=>{const c=G.clubs.find(c=>c.name===r.club);return c&&{r,s:r.pay/wanted(o,b.years,divOf(c.div).tier,c.players).pay};}).filter(x=>x&&x.s>=1).sort((a,c)=>c.s-a.s)[0];
 if(best&&best.s>mine){
  dropBid(b);o.p.pre=best.r.club;
  send('transfer','Club secretary',`${o.p.name} chooses ${best.r.club}`,`${tagName(o.p)} has signed a pre-contract with ${best.r.club}. Their offer suited him better than ours.`);return;
 }
 const verdict=says(mine);
 if(verdict==='yes'){dropBid(b);return signPre(b,o);}
 const ask={fee:0,pay:Math.max(b.pay,Math.round(up(want.pay,1)))};
 answer(b,b.name,verdict,ask,verdict==='counter'?`${b.name} has thought it over. He would sign for ${eur(ask.pay)} per month.`:`${b.name} is not tempted by ${eur(b.pay)} per month.`);
}
// ---- a player who is too good for the league you are in ----
// Sometimes he wants no new contract: he waits for a club from a better league, and if none comes he leaves when his
// contract runs out. The better he is, the more likely. It is settled for the season; if you go up, he looks at the
// new league. Not the men who see their future here, those who have just come, and nobody in the Superliga, because
// there is no better league in the game
const nextTier=()=>myDiv().tier-(G.po&&myDiv().tier>1&&fates(allSeries(),over).get(0)==='up'?1:0);
function outgrown(p){
 const tier=nextTier();if(tier<2||p.loan||p.pre||p.age>33||hopesHere(p)||justJoined(p))return false;
 const gap=rating(p)-LEVEL[tier];
 return gap>=6&&luckOf(p,'ambition')<Math.min(.7,.25+(gap-6)*.05);
}
const betterClubs=p=>G.clubs.filter((c,i)=>{if(!i||c.gone||myResIds().includes(i)||!c.players?.length)return false;const t=divOf(c.div).tier;return t<myDiv().tier&&LEVEL[t]>=rating(p)-10&&LEVEL[t]<=rating(p)+6;});
// he says so once, from October on in the last season of his contract
function ambitionDay(){
 if(G.date<Date.UTC(seasonYear()-1,9,1)||G.date>=seasonEndDay())return;
 // the staff the same way: nobody comes for them, they just go
 for(const[role,m]of Object.entries(G.staff||{}))if(m.until<=G.season&&m.amb!==G.season&&staffBids()[role]?.id!==m.id&&staffOutgrown(m)){
  m.amb=G.season;
  send('staff','Club secretary',`${m.name} does not want a new contract`,`<span>Role: ${fullName(role)}.</span> <span>He thinks he is too good for the ${myDiv().name}.</span> <span>He leaves when his contract runs out on 30 June.</span>`,{tab:'Contracts',action:'Open contracts'});
  return;
 }
 const p=G.squad.find(p=>p.amb!==G.season&&!p.loan&&playerEnds(p)&&!bidFor(p.id)&&outgrown(p));if(!p)return;
 p.amb=G.season;
 send('transfer','Club secretary',`${p.name} does not want a new contract`,`<span>He thinks he is too good for the ${myDiv().name}.</span> <span>He waits for an offer from a club in a better league.</span> <span>If nobody comes, he leaves when his contract runs out on 30 June.</span> <span>You can still sell him before that.</span>`,{tab:'Contracts',action:'Open contracts'});
}
// the other way round: clubs come for your own players
function preDay(){
 if(!preOpen())return;
 const ending=G.squad.filter(p=>!p.loan&&playerEnds(p));
 if(G.preTold!==G.season){
  G.preTold=G.season;
  if(ending.length)send('transfer','Club secretary','Other clubs can now talk to your players',`${ending.map(p=>p.name).join(', ')}: ${ending.length>1?'their contracts end':'his contract ends'} on 30 June. Renew now, or another club may sign ${ending.length>1?'them':'him'} for next season. You can also sign players from other clubs whose contracts are ending.`,{tab:'Contracts',action:'Open contracts'});
 }
 for(const p of G.squad){
  if(p.loan||!playerEnds(p)){delete p.suitor;continue;}
  if(p.pre)continue;
  const s=p.suitor;
  if(s){
   // he waits for your answer while talks with you are open
   if(G.date<s.day||bidFor(p.id))continue;
   p.pre=s.club;delete p.suitor;
   send('transfer','Club secretary',`${p.name} signs with ${p.pre}`,`${tagName(p)} has agreed to join ${p.pre} next season. He plays for us until the season ends and cannot be renewed.`,{tab:'Contracts',action:'Open contracts'});
   headline('Transfers',`${p.pre} sign ${p.name} for next season`,`He leaves ${G.clubs[0].name} when his contract runs out.`);
  }else if(!justJoined(p)&&Math.random()<(outgrown(p)?.03:.013*loyalty(p).m**2*(p.age>35?.4:1))){
   const waits=outgrown(p),pool=waits?betterClubs(p):G.clubs.filter((c,i)=>{if(!i||myResIds().includes(i)||c.gone||!c.players?.length)return false;const t=divOf(c.div).tier,level=LEVEL[t];return t<7&&level>=rating(p)-10&&level<=rating(p)+6;});
   if(!pool.length)continue;
   p.suitor={club:pool[rnd(pool.length)].name,day:G.date+10*DAY};
   send('transfer','Club secretary',`${p.suitor.club} are talking to ${p.name}`,waits?`<span>${tagName(p)} does not want a new contract with us.</span> <span>He may sign with ${p.suitor.club} on ${dayShort(p.suitor.day)}.</span>`:`${tagName(p)} is in the last months of his contract. Unless you renew it, he may sign with ${p.suitor.club} on ${dayShort(p.suitor.day)}.`,{tab:'Contracts',action:'Open contracts'});
  }
 }
}
// called for your players whose contract has run out: those who agreed a move go there
function preLeave(p){
 const to=G.clubs.find(c=>c.name===(p.pre||p.suitor?.club));
 delete p.pre;delete p.suitor;
 if(!to||!to.players)return false;
 p.num=0;delete p.salary;p.until=seasonYear()+1;to.players.push(p);noteMove(p,to.name,0);return true;
}
// the new season: players who agreed to join you leave their clubs and wait for your confirmation
function preArrive(){
 const list=preSigned();G.pre=[];
 const arrived=[];
 for(const x of list){
  const i=G.clubs.findIndex((c,i)=>i&&c.players?.some(p=>p.id===x.id));if(i<0)continue;
  const c=G.clubs[i],p=c.players.find(p=>p.id===x.id);
  giveUp(i,p);
  delete p.until;delete p.salary;delete p.pre;p.num=0;p.freed=G.season;G.market.push(p);
  arrived.push({x,p});
 }
 // the players the other clubs agreed with move as well
 aiPreMoves();
 // every pre-contract has served its purpose
 for(const c of G.clubs)for(const p of c.players||[])delete p.pre;
 return arrived;
}
function preConfirmations(arrived){
 for(const{x,p}of arrived){
  bids().push({id:x.id,name:x.name,kind:'free',fee:0,pay:x.pay,years:x.years,state:'agreed',ask:null,rivals:[],tries:0,until:0,player:p,text:'His old contract has run out. Waiting for your confirmation.'});
  send('transfer','Club secretary',`Confirm the move: ${x.name}`,`<p><span>${x.name} has left ${x.from} and is ready to join us.</span> <span>Wage per month: ${eur(x.pay)}.</span></p><p><span>Press Confirm move to complete it. The deal holds for 14 days.</span></p>`,{bid:x.id});
 }
}
// ---- what the computer clubs do about contracts that are running out ----
// They do not wait for 1 March. The players who matter most sign again in the autumn, the rest of the regulars over the
// winter, and the others late or not at all. Chance and day are settled for each player and season, so that a career
// loaded again goes on the same way.
const luckOf=(p,what)=>nameHash(what+'|'+p.id+'|'+G.season)%997/997;
function renewDay(p,place,c){
 const y=seasonYear(),key=place<6||p.age<=22&&p.pot>=c.level+6,regular=place<15;
 if(luckOf(p,'renew')>=(key?.95:regular?.76:.42)*(p.age>=35?.5:p.age>=32?.8:1))return Infinity;
 const[from,days]=key?[Date.UTC(y-1,8,1),100]:regular?[Date.UTC(y-1,9,10),138]:[Date.UTC(y-1,11,1),150];
 return from+Math.floor(luckOf(p,'day')*days)*DAY;
}
// worth a line in the news: somebody from your league, or good enough for it
const noteworthy=(r,...clubs)=>r>=LEVEL[myDiv().tier]-4||clubs.some(c=>c.div===G.clubs[0].div);
// nobody the manager is dealing with signs or moves behind his back
const inTalks=()=>new Set([...(G.listed||[]),...bids(),...preSigned()].map(x=>x.id));
function aiRenewals(){
 // every club once a week
 const week=Math.floor(G.date/DAY)%7,mine=myResIds(),busy=inTalks(),news=G.renewed||(G.renewed=[]);
 G.clubs.forEach((c,i)=>{
  if(!i||i%7!==week||c.gone||mine.includes(i)||!c.players?.length)return;
  const ending=c.players.filter(p=>contractEnd(p)<=seasonYear()&&!p.pre&&!p.loan&&!busy.has(p.id));if(!ending.length)return;
  const order=[...c.players].sort((a,b)=>rating(b)-rating(a));
  for(const p of ending){
   const place=order.indexOf(p);if(renewDay(p,place,c)>G.date)continue;
   // the best get the longest contracts, the oldest only a year
   p.until=seasonYear()+(p.age>=33?1:1+Math.floor(luckOf(p,'years')*(place<6?2:3))+(place<6?1:0));
   if(noteworthy(rating(p),c))news.push({name:p.name,r:rating(p),club:c.name,until:p.until});
  }
 });
 if(news.length>40){news.sort((a,b)=>b.r-a.r);news.length=40;}
 G.renewedOn??=G.date;
 if(G.date-G.renewedOn<14*DAY||!news.length)return;
 const top=[...news].sort((a,b)=>b.r-a.r).slice(0,8);
 headline('Transfers','New contracts at other clubs',`<span>The clubs do not wait for 1 March.</span> <span>${top[0].name} stays with ${top[0].club} until ${top[0].until}.</span>`,top.map(m=>`${m.name} (${m.r}) stays with ${m.club} until ${m.until}.`));
 G.renewed=[];G.renewedOn=G.date;
}
// From 1 March they go for each other's players whose contracts run out, the best ones first. The moves come with the
// new season.
function aiPreDay(){
 if(!preOpen()||G.date>=seasonEndDay())return;
 const list=G.aiPre||(G.aiPre=[]),month=new Date(G.date).getUTCMonth(),n=month===2?6+rnd(4):month===3?4+rnd(3):1+rnd(3);
 const mine=myResIds(),busy=inTalks(),open=G.clubs.map((c,i)=>i).filter(i=>{const c=G.clubs[i];return i&&!c.gone&&c.div!=='REG'&&!mine.includes(i)&&c.players?.length;}),coming=new Map();
 for(const x of list)coming.set(x.to,(coming.get(x.to)||0)+1);
 const pool=open.flatMap(i=>G.clubs[i].players.filter(p=>contractEnd(p)<=seasonYear()&&!p.pre&&!p.loan&&!p.fromMain&&!p.fromYouth&&!busy.has(p.id)&&!wantsToStay(p)).map(p=>({p,i,r:rating(p)}))).sort((a,b)=>b.r-a.r);
 for(let k=0;k<n&&pool.length;k++){
  const[{p,i,r}]=pool.splice(Math.floor(Math.random()**2.2*pool.length),1),from=G.clubs[i];
  // a club he makes better, at about his level, and no more than one league below the one he is in
  const buyers=open.filter(j=>{const c=G.clubs[j];return j!==i&&c.level>=r-9&&c.level<=r+6&&divOf(c.div).tier<=divOf(from.div).tier+1&&(coming.get(j)||0)<4&&(!realOnly(c)||p.real||G.season>3);});
  for(let t=0;t<6&&buyers.length;t++){
   const[j]=buyers.splice(rnd(buyers.length),1),c=G.clubs[j],weak=c.players.filter(q=>!q.gk===!p.gk&&!q.fromMain&&!q.fromYouth).sort((a,b)=>rating(a)-rating(b))[0];
   if(!weak||rating(weak)>r-2)continue;
   p.pre=c.name;list.push({id:p.id,from:i,to:j});coming.set(j,(coming.get(j)||0)+1);
   if(noteworthy(r,from,c))(G.preNews||(G.preNews=[])).push({name:p.name,r,from:from.name,to:c.name});
   break;
  }
 }
 G.preNewsOn??=G.date;
 const news=G.preNews||[];if(G.date-G.preNewsOn<7*DAY||!news.length)return;
 const top=news.sort((a,b)=>b.r-a.r).slice(0,8);
 headline('Transfers','Players who change clubs in the summer',`Pre-contracts signed between other clubs this week: ${news.length}.`,top.map(m=>`${m.name} (${m.r}) will move from ${m.from} to ${m.to}.`));
 G.preNews=[];G.preNewsOn=G.date;
}
// a club that loses a player fills his place
function giveUp(i,p){
 const c=G.clubs[i];
 if(realOnly(c)){c.players.splice(c.players.indexOf(p),1);callUp(i,c.players);}
 else c.players[c.players.indexOf(p)]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
}
function aiPreMoves(){
 for(const{id,from,to}of G.aiPre||[]){
  const p=G.clubs[from]?.players?.find(p=>p.id===id),c=G.clubs[to];if(!p||!c?.players||c.gone||p.pre!==c.name)continue;
  const weak=c.players.filter(q=>!q.gk===!p.gk&&!q.fromMain&&!q.fromYouth&&!q.pre&&!q.loan).sort((a,b)=>rating(a)-rating(b))[0];if(!weak)continue;
  giveUp(from,p);c.players[c.players.indexOf(weak)]=p;noteMove(p,c.name,0);
  if(weak.real){delete weak.salary;delete weak.until;weak.num=0;weak.freed=G.season;G.market.push(weak);}
  p.num=0;p.moved=G.season;delete p.pre;delete p.salary;p.until=seasonYear()+rnd(3);
 }
 G.aiPre=[];G.preNews=[];G.renewed=[];delete G.renewedOn;delete G.preNewsOn;
}
