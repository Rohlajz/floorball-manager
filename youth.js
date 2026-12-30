// junior (U19) teams: one for every club; their competitions are in juniors.js
const YOUTH_MAX=35,YOUTH_AGE=19;
// every youth team has at least two goalkeepers and fifteen skaters; yours starts a little above
// that, so that there are players to promote
const YOUTH_MIN={gk:2,skaters:15},youthSize=i=>i?YOUTH_MIN:{gk:3,skaters:17};
const youthSpare=p=>G.clubs[0].youth.filter(q=>!q.gk===!p.gk).length>(p.gk?YOUTH_MIN.gk:YOUTH_MIN.skaters);
let youthClub=0; // whose youth team is shown under the league table
let youthView='youth'; // which team the page shows: 'youth' or 'b'

function makeYouth(level,gk){
 const p=makePlayer(level,gk);
 p.age=15+rnd(4);p.pot=Math.min(95,rating(p)+12+rnd(28));return p;
}
// your academy decides how good your newcomers are
const youthLevel=i=>youthBase(i)+(i===0?(G.fac.academy-1)*2+Math.round(scoutPower()*2):0);
function fillYouth(c,i,size=youthSize(i)){
 while(c.youth.filter(p=>p.gk).length<size.gk)c.youth.push(makeYouth(youthLevel(i),true));
 while(c.youth.filter(p=>!p.gk).length<size.skaters)c.youth.push(Object.assign(makeYouth(youthLevel(i)),{pos:rarest(c.youth)}));
}
const emptyRecord=()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
// also gives youth teams to careers saved before they existed
function addYouth(){
 // older careers had smaller youth teams: the new ones get their full size, the rest the minimum
 G.clubs.forEach((c,i)=>{const fresh=!c.youth,small=!fresh&&!G.youthSized;c.youth=c.youth||[];fillYouth(c,i,fresh||small?youthSize(i):YOUTH_MIN);c.yt=c.yt||emptyRecord();});
 G.youthSized=true;
}
// the best six by rating play: five skaters and a goalkeeper
function youthStrength(c){
 const best=gk=>c.youth.filter(p=>p.gk===gk).map(rating).sort((a,b)=>b-a);
 // your own juniors are as strong as the first line and goalkeeper you (or the coach) put out
 const own=c===G.clubs[0]&&G.teamLines?matchLineup('youth'):null;
 const now=s=>own[s]?rating(fit({...own[s],fit:own[s].fit??100})):25;
 const six=own?[0,1,2,3,4,GK1].map(now):[...best(false).slice(0,5),best(true)[0]||25];
 return six.reduce((s,r)=>s+r,0)/6;
}
// some development for every junior after each of your matches
// your B team only improves when it has staff of its own
function reserveRound(){
 const i=myReserve();if(i<0)return;
 for(const p of G.clubs[i].players){
  const help=staffPower('bcoach')*.1+staffPower('bassist')*.15+(p.gk?staffPower('bgk')*.2:0);
  if(rating(p)<p.pot&&Math.random()<(p.age<=21?.25:p.age<=25?.15:.05)*help)develop(p);
  for(const[role,skill,odds]of[['bfit','phy',.01],['banalyst','int',.01]])
   if(p.age<=30&&p[skill]<95&&Math.random()<staffPower(role)*odds)p[skill]++;
 }
}
function youthRound(){
 reserveTiring();
 reserveRound();
 G.clubs.forEach((c,i)=>{
  const chance=i===0?(.3+G.fac.academy*.07)*(1+staffPower('youth')*.07+staffPower('yassist')*.04):.35;
  for(const p of c.youth){
   if(rating(p)<p.pot&&Math.random()<chance*.3*(i===0&&p.gk?1+staffPower('ygk')*.1:1))develop(p);
   if(i===0)for(const[role,skill,odds]of[['yfit','phy',.01],['yanalyst','int',.01]])
    if(p[skill]<95&&Math.random()<staffPower(role)*odds)p[skill]++;
  }
 });
}
// end of season: everyone gets older and new juniors arrive
function youthNewSeason(){
 let grown=[];
 G.clubs.forEach((c,i)=>{
  c.yt=emptyRecord();
  c.youth.forEach(p=>p.age++);
  if(i){
   // other clubs age their first team and move up their best juniors
   if(realOnly(c)){c.players=c.players.filter(p=>++p.age<=33);callUp(i,c.players);}
   else c.players.forEach((p,k)=>{if(++p.age>33&&!p.fromMain){c.players[k]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});}});
   for(const p of[...c.youth].sort((a,b)=>rating(b)-rating(a)).slice(0,3)){
    const weakest=c.players.filter(q=>q.gk===p.gk&&!q.fromMain&&!q.fromYouth).sort((a,b)=>rating(a)-rating(b))[0];
    if(weakest&&rating(p)>rating(weakest)){c.players[c.players.indexOf(weakest)]=p;c.youth=c.youth.filter(q=>q!==p);}
   }
  }
  if(i===0)grown=c.youth.filter(p=>p.age>YOUTH_AGE);
  c.youth=c.youth.filter(p=>p.age<=YOUTH_AGE);
  fillYouth(c,i);
 });
 return graduate(grown);
}
// your juniors who have grown too old turn senior: the first team if they are good enough to be
// among its best 15 players or 2 goalkeepers, otherwise the B team
function graduate(players){
 const main=[],reserve=[];
 for(const p of[...players].sort((a,b)=>rating(b)-rating(a))){
  const i=myReserve(),b=i<0?null:G.clubs[i];
  const bar=G.squad.filter(q=>!q.gk===!p.gk).map(rating).sort((x,y)=>y-x)[p.gk?1:LINES*5-1]??0;
  delete p.noOffers;delete p.loanList;delete p.saleList;
  p.fit=100;p.until=seasonYear()+1;p.fromYouth=true;
  // a full team sends him to the other one
  const up=!b||b.players.length>=MAX||(rating(p)>bar&&G.squad.length<MAX);
  if(up){if(G.squad.some(q=>q.num===p.num))p.num=0;G.squad.push(p);main.push(p.name);}
  else{b.players.push(p);reserve.push(p.name);}
 }
 numberAll();
 return(main.length?` From the youth team to the first team: ${main.join(', ')}.`:'')+(reserve.length?` From the youth team to the B team: ${reserve.join(', ')}.`:'');
}
function youthScreen(){
 const tabs=`<div class="row sub">${[['b','B team'],['youth','Youth Team'],['comp','Youth competition']].map(([v,t])=>`<button data-yview="${v}" class="${youthView===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(youthView==='b')return tabs+(myReserve()<0?`<div class="card"><h2>B team</h2><p>${G.clubs[0].name} has no B team in the leagues.</p></div>`:reserveCards());
 if(youthView==='comp')return tabs+jrCompetition();
 // a B team has no page of its own: it is shown with its main club
 const i=mainOf(youthClub)>=0?mainOf(youthClub):youthClub,c=G.clubs[i];
 const action=p=>i===0
  ?`<td><button data-promote="${p.id}" ${G.squad.length<MAX&&youthSpare(p)?'':'disabled'}>Promote</button> <button data-release="${p.id}" ${youthSpare(p)?'':'disabled'}>Release</button></td>`
  :`<td>${youthWord(youthInterest(p,i).m)}</td><td>${turnedDown(p)?'<small>Offer refused</small>':`<button data-scout="${p.id}" ${budget().transfer>=value(p)&&G.clubs[0].youth.length<YOUTH_MAX?'':'disabled'}>Sign ${eur(value(p))}</button>`}</td>`;
 if(i===0){
  const act=p=>`<button data-promote="${p.id}" ${G.squad.length<MAX&&youthSpare(p)?'':'disabled'}>Promote</button> <button data-release="${p.id}" ${youthSpare(p)?'':'disabled'}>Release</button>`;
  return`${tabs}<div class="card"><h2>${crest(c.name,28)}${c.name} U19 <small>${c.youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(c))}</small></h2><small>Youth players earn no wage. Promote them to use them in first-team matches; they leave at 20 if you do not.</small></div>${teamSection('youth',act)}`;
 }
 return`${tabs}${jrCompetition()}
 <div class="card scroll"><h2>${crest(c.name,28)}${c.name} U19 <small>${c.youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(c))}</small></h2>
 <table><tr><th>Player</th><th>Age</th><th title="Current rating">Now</th><th title="Potential rating">Pot</th>${i===0?'':'<th>Interest</th>'}<th></th></tr>${[...c.youth].sort((a,b)=>potRange(b)[1]-potRange(a)[1]).map(p=>`<tr><td><button class="name" data-card="${p.id}">${tagName(p)}</button>${outMark(p)} <small>${p.pos}${p.gk?'':' '+p.hand}</small></td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td>${action(p)}</tr>`).join('')}</table></div>
 <small>${i===0?'Youth players earn no wage. Promote them to use them in matches; they leave at 20 if you do not.':'Signing a player from another club puts him in your youth team.'} Click a team in the league to see its players.</small>`;
}
// ---- signing another club's junior: he has to want to come, and his club has to let him ----
// how much his club needs him: 2 one of its best, 1 a regular, 0 on the fringe
function youthRole(p,list){
 const worth=q=>rating(q)+q.pot,rank=list.filter(q=>q!==p&&!q.gk===!p.gk&&worth(q)>worth(p)).length;
 return p.gk?(rank?0:2):rank<5?2:rank<12?1:0;
}
// above 1 he is unsure, as with grown players; the same for the whole season, so asking again changes nothing
function youthInterest(p,i){
 const why=[],down=myDiv().tier-divOf(G.clubs[i].div).tier;
 let m=1.05+((p.id*7+G.season*3)%9-4)*.05;
 if(down>0){m+=down*.12;why.push('Our club plays in a lower league than his.');}
 else if(down<0){m+=Math.max(-2,down)*.08;why.push('A move to a bigger club appeals to him.');}
 const ours=G.jr&&jrGroupOf(0),theirs=G.jr&&jrGroupOf(i);
 if(ours==='CE'&&theirs&&theirs!=='CE'){m-=.15;why.push('Our juniors play in a better competition.');}
 else if(theirs==='CE'&&ours&&ours!=='CE'){m+=.25;why.push('His juniors play in a better competition.');}
 const here=youthRole(p,G.clubs[0].youth),there=youthRole(p,G.clubs[i].youth);
 if(there===2&&here<2){m+=.12;why.push('He is a leader where he is and would not be one here.');}
 else if(here===2&&there<2){m-=.12;why.push('He would get a bigger part here.');}
 if(G.fac.academy>1)m-=(G.fac.academy-1)*.04;
 return{m,why,role:there};
}
const youthWord=m=>m<=1.1?interestWord(m):m<=1.35?'Hesitant':'Not interested';
function youthInterestBox(p,i){
 const{m,why,role}=youthInterest(p,i);
 return`<div class="interest ${m<=1.1?'yes':m<=1.35?'maybe':'no'}"><small>His interest</small><b>${youthWord(m)}</b>${why.map(w=>`<small>${w}</small>`).join('')}<small>${['His club can do without him.','A regular in his club: they keep him unless he wants to go.','One of his club\'s best juniors: they are unlikely to let him go.'][role]}</small></div>`;
}
const turnedDown=p=>p.refused===G.season;
// the offer: he says no if he is not interested, his club says no if it needs him more than he wants to leave
function signYouth(p,i){
 const c=G.clubs[i];
 if(turnedDown(p)||G.clubs[0].youth.length>=YOUTH_MAX||value(p)>budget().transfer||!c.youth.includes(p))return false;
 const{m,role}=youthInterest(p,i);
 if(m>1.35||m>[1.35,1.1,.96][role]){
  p.refused=G.season;
  G.news=m>1.35?`${tagName(p)} does not want to join us.`:`${c.name} decline our offer for ${tagName(p)}.`;
  send('transfer','Club secretary',`Offer for ${p.name} refused`,G.news);
  return false;
 }
 book('buys',value(p));c.youth=c.youth.filter(q=>q!==p);G.clubs[0].youth.push(p);fillYouth(c,i);
 G.news=`${tagName(p)} is now ours.`;
 send('transfer','Club secretary',`${p.name} joins the youth team`,G.news);
 return true;
}
function youthAction(d){
 const mine=G.clubs[0];
 if(d.teamview){const[kind,view]=d.teamview.split('|');teamView[kind]=view;}
 else if(d.yview){youthView=d.yview;youthClub=0;}
 else if(d.youth!==undefined){if(tab==='Leagues')tab='Youth';youthClub=+d.youth;youthView='youth';}
 else if(d.best)pickBest(d.best);
 else if(d.callup)callUpReserve(+d.callup);
 else if(d.down)sendDown(+d.down);
 else if(d.promote){
  const p=mine.youth.find(q=>q.id==d.promote);if(G.squad.length>=MAX||!youthSpare(p))return;
  mine.youth=mine.youth.filter(q=>q!==p);G.squad.push(p);p.fit=100;
 }else if(d.release){const p=mine.youth.find(q=>q.id==d.release);if(p&&youthSpare(p)){mine.youth=mine.youth.filter(q=>q!==p);tidyLineup();}}
 else if(d.scout){
  const from=mainOf(youthClub)>=0?mainOf(youthClub):youthClub,p=G.clubs[from].youth.find(q=>q.id==d.scout);
  if(p)signYouth(p,from);
 }
}

// ---- reserve teams: a "B" club in the leagues belongs to the club of the same name ----
// index of a club's B team, or of the main club of a B team; -1 when there is none
const reserveOf=i=>G.clubs[i].own?-1:G.clubs.findIndex(c=>!c.gone&&c.name===G.clubs[i].name+' B');
const mainOf=i=>/ B$/.test(G.clubs[i].name)?G.clubs.findIndex(c=>!c.own&&c.name+' B'===G.clubs[i].name):-1;
const myReserve=()=>reserveOf(0);
// players sent down keep their contracts, so you keep paying them
const sentDownWages=()=>{const i=myReserve();return i<0?0:G.clubs[i].players.filter(p=>p.fromMain).reduce((s,p)=>s+wage(p),0);};
// the place in the starting lineup he would win: the weakest man there who is not as good, or -1
function placeFor(p){
 let best=-1,low=rating(p);
 G.lineup.forEach((id,slot)=>{
  if(p.gk?slot<GK1:slot>=GK1||POS[slot%5]!==p.pos)return;
  const q=teamPool('main').find(q=>q.id===id),r=q?rating(q):0;
  if(r<low){low=r;best=slot;}
 });
 return best;
}
function callUpReserve(id){
 const i=myReserve(),b=G.clubs[i];if(i<0||G.squad.length>=MAX)return;
 const p=b.players.find(q=>q.id===id);if(!p)return;
 const slot=G.lineup.includes(p.id)?G.lineup.indexOf(p.id):placeFor(p);
 b.players.splice(b.players.indexOf(p),1);
 delete p.fromMain;p.fit=p.fit??100;p.until=Math.max(p.until||0,FIRST_YEAR+G.season);
 G.squad.push(p);
 if(slot>=0&&!isOut(p))G.lineup[slot]=p.id;
 // the B team always has enough to play
 topUp(b.players,b.level);
 G.listed=(G.listed||[]).filter(l=>l.id!==p.id);
 G.news=`${tagName(p)} is called up from ${b.name} ${slot<0?'as a reserve: the men in the lineup at his position are at least as good':`and goes straight into the lineup (${placeName(p)})`}.`;
}
function sendDown(id){
 const i=myReserve(),b=G.clubs[i],p=G.squad.find(q=>q.id===id);
 if(i<0||!p||!canSell(p)||b.players.length>=MAX)return;
 const slot=G.lineup.indexOf(p.id);
 p.salary=wage(p);p.fromMain=true;p.teams=(p.teams||[]).filter(k=>k!=='main');
 G.squad=G.squad.filter(q=>q!==p);b.players.push(p);
 if(slot>=0){
  // the best man left out takes his place, one of the same position first
  const free=G.squad.filter(q=>!isOut(q)&&!!q.gk===!!p.gk&&!G.lineup.includes(q.id)).sort((x,y)=>(slot<GK1?(y.pos===POS[slot%5])-(x.pos===POS[slot%5]):0)||rating(y)-rating(x));
  G.lineup[slot]=free[0]?.id??null;
 }
 G.news=`${tagName(p)} now plays for ${b.name}.`;
}
// your B team is for your eyes only: other clubs' reserves are not shown here
function reserveCards(){
 const r=myReserve();
 const b=G.clubs[r];
 const call=p=>`${placeFor(p)>=0?'<small class="ok">good enough</small> ':''}<button data-callup="${p.id}" ${G.squad.length<MAX?'':'disabled'}>Call up</button>`;
 let h=`<div class="card"><h2>${crest(b.name,28)}${b.name} <small>${divOf(b.div).name}</small></h2><small>“Good enough” means he is better than someone in your starting lineup at his position, and calling him up puts him there.${G.squad.length>=MAX?` <b>Your squad is full (${MAX}): send someone down or sell him first.</b>`:''}</small></div>${teamSection('b',call)}`;
 if(teamView.b==='lineup')h+=`<div class="card scroll"><h2>${G.clubs[0].name}: first team <small>${G.squad.length}/${MAX}</small></h2><small>Players you send down keep their contract and wage.</small><table><tr><th>Place in lineup</th><th class="left">Player</th><th>Age</th><th>Now</th><th>Pot</th><th></th></tr>${[...G.squad].sort((a,b)=>rating(a)-rating(b)).map(p=>`<tr><td>${placeName(p)}</td><td class="left"><button class="name" data-card="${p.id}">${tagName(p)}</button>${outMark(p)} <small>${p.pos}</small></td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td><td><button data-down="${p.id}" ${canSell(p)&&b.players.length<MAX?'':'disabled'}>Send to B team</button></td></tr>`).join('')}</table></div>`;
 return h;
}

// ---- lineups of the youth team and the B team ----
// A hired coach picks them and keeps them up to date. You are the head coach: a place you fill
// yourself stays yours, whatever he thinks. Without a coach the lineup only changes when you change it.
const COACH_OF={youth:'youth',b:'bcoach'};
const teamCoach=kind=>G.staff?.[COACH_OF[kind]];
const teamList=kind=>kind==='main'?G.squad:kind==='youth'?G.clubs[0].youth||[]:myReserve()<0?[]:G.clubs[myReserve()].players;
// ---- which of your teams a player may play for ----
// He belongs to one team and takes a place in its squad; the others he is allowed in can field him too.
const TEAM_CHOICES=[['main'],['youth'],['b'],['main','b'],['main','youth'],['b','youth'],['main','b','youth']];
const TEAM_TITLES={'main':'Only main team','youth':'Only youth team','b':'Only B team','main,b':'Main team and B team','main,youth':'Youth team and main team','b,youth':'Youth team and B team','main,b,youth':'All teams'};
const homeTeam=p=>G.squad.includes(p)?'main':teamList('b').includes(p)?'b':G.clubs[0].youth.includes(p)?'youth':null;
function teamsOf(p){
 const home=homeTeam(p);if(!home)return[];
 return['main','b','youth'].filter(k=>k===home||(p.teams||[]).includes(k)&&(k!=='youth'||p.age<=YOUTH_AGE)&&(k!=='b'||myReserve()>=0));
}
// everyone a lineup may be picked from: its own players and those lent down by a higher team
const teamPool=kind=>{
 if(kind==='b'&&myReserve()<0)return[];
 const pool=[...teamList(kind),...['main','b','youth'].filter(k=>k!==kind).flatMap(k=>teamList(k).filter(p=>p.teams&&teamsOf(p).includes(kind)))];
 // for a cup match the first team may take anyone from the B team
 if(kind==='main'&&myReserve()>=0){const cup=cupDay();for(const p of teamList('b'))if(!pool.includes(p)&&(cup||G.lineup.includes(p.id))){p.fit??=100;pool.push(p);}}
 return pool;
};
// the next match of the first team is a cup match
const cupDay=()=>{const c=cupMine();return!!c&&nextDate()===c.date;};
// after the cup, those who only came up for it leave the first-team lineup
function dropCupPlayers(){
 if(myReserve()<0||cupDay())return;
 G.lineup.forEach((id,slot)=>{const p=teamList('b').find(q=>q.id===id);if(p&&!teamsOf(p).includes('main')){G.lineup[slot]=null;G.lineup[slot]=coverFor(slot)?.id??null;}});
}
// takes out of the first-team lineup anyone who may no longer play there, and fills his place
function tidyLineup(){
 const pool=teamPool('main');
 G.lineup.forEach((id,slot)=>{if(id&&!pool.some(p=>p.id===id)){G.lineup[slot]=null;G.lineup[slot]=coverFor(slot)?.id??null;}});
}
// a team he is allowed in is not a move: he stays where he is unless his own team is not chosen
const newHome=(p,teams)=>teams.includes(homeTeam(p))?homeTeam(p):teams[0];
// playing in the first-team lineup
const withMain=p=>G.squad.includes(p)||G.lineup.includes(p.id);
// why a choice is not open to him, or '' when it is
function teamsBlock(p,teams){
 const from=homeTeam(p),to=newHome(p,teams);
 if(teams.includes('youth')&&p.age>YOUTH_AGE)return'Too old for the youth team';
 if(teams.includes('b')&&myReserve()<0)return'You have no B team';
 if(from===to)return'';
 if(p.loan)return'He is here on loan';
 if(to==='main'&&G.squad.length>=MAX)return'The main team is full';
 if(to==='b'&&teamList('b').length>=MAX)return'The B team is full';
 if(to==='youth'&&G.clubs[0].youth.length>=YOUTH_MAX)return'The youth team is full';
 if(from==='main'&&!canSell(p))return'The main team needs him';
 if(from==='youth'&&!youthSpare(p))return'The youth team needs him';
 return'';
}
function setTeams(p,teams){
 const from=homeTeam(p),to=newHome(p,teams),mine=G.clubs[0];
 if(!from||teamsBlock(p,teams))return;
 if(from!==to){
  if(from==='main'&&to==='b')sendDown(p.id);
  else if(from==='b'&&to==='main')callUpReserve(p.id);
  else if(from==='youth'){
   mine.youth=mine.youth.filter(q=>q!==p);p.fit=p.fit??100;
   if(to==='main'){if(G.squad.some(q=>q.num===p.num))p.num=0;G.squad.push(p);numberAll();}
   else G.clubs[myReserve()].players.push(p);
  }else{
   // down to the juniors: they play for nothing
   if(from==='main'){
    const slot=G.lineup.indexOf(p.id);G.squad=G.squad.filter(q=>q!==p);
    if(slot>=0)G.lineup[slot]=G.squad.find(q=>!isOut(q)&&!!q.gk===!!p.gk&&!G.lineup.includes(q.id))?.id??null;
    G.listed=(G.listed||[]).filter(l=>l.id!==p.id);
   }else{const b=G.clubs[myReserve()];b.players.splice(b.players.indexOf(p),1);topUp(b.players,b.level);}
   delete p.salary;delete p.fromMain;p.fromYouth=true;mine.youth.push(p);
  }
 }
 p.teams=teams;
 tidyLineup();
}
// fills the open places: goalkeepers first, then skaters in their own positions, then whoever is left
function fillPlaces(out,list){
 const used=new Set(out.filter(Boolean).map(p=>p.id));
 const free=list.filter(p=>!used.has(p.id)).sort((a,b)=>rating(b)*(.6+.4*(b.fit??100)/100)-rating(a)*(.6+.4*(a.fit??100)/100));
 const take=(slot,test)=>{const i=free.findIndex(test);if(!out[slot]&&i>=0)out[slot]=free.splice(i,1)[0];};
 for(let s=GK1;s<DRESSED;s++)take(s,p=>p.gk);
 for(let s=0;s<GK1;s++)take(s,p=>!p.gk&&p.pos===POS[s%5]);
 for(let s=0;s<GK1;s++)take(s,p=>!p.gk);
 return out;
}
function teamLineup(kind){
 const all=G.teamLines||(G.teamLines={}),pool=teamPool(kind),list=pool.filter(p=>!isOut(p));
 const t=all[kind]||(all[kind]={ids:null,mine:{}}),find=id=>list.find(p=>p.id===id)||null;
 const out=Array(DRESSED).fill(null);
 // your own choices come first
 for(const[slot,id]of Object.entries(t.mine)){const p=find(id);if(p)out[slot]=p;else if(!pool.some(q=>q.id===id))delete t.mine[slot];}
 if(teamCoach(kind)||!t.ids)fillPlaces(out,list);
 else t.ids.forEach((id,slot)=>{const p=find(id);if(!out[slot]&&p&&!out.includes(p))out[slot]=p;});
 t.ids=out.map(p=>p?p.id:null);
 return out;
}
// for a match nobody plays short: places left empty are filled from the bench
const matchLineup=kind=>{
 // on a clashing day the first-team men are away with their own side
 const free=p=>!(bBusy&&kind==='b'&&withMain(p))&&!(kind==='youth'&&(jrBusy.main&&withMain(p)||jrBusy.b&&myBList().includes(p))),pool=teamPool(kind).filter(free);
 return fillPlaces(fillPlaces(teamLineup(kind).map(p=>p&&free(p)?p:null),pool.filter(p=>!isOut(p))),pool);
};
function pickPlace(kind,slot,id){
 const out=teamLineup(kind),t=G.teamLines[kind],was=out[slot]?.id??null,from=t.ids.indexOf(id);
 for(const[s,q]of Object.entries(t.mine))if(q===id)delete t.mine[s];
 t.mine[slot]=id;
 // the man he replaces takes the place the newcomer had
 if(from>=0&&from!==slot){t.ids[from]=was;if(t.mine[from]!==undefined&&was!==null)t.mine[from]=was;}
 t.ids[slot]=id;
}
// who is in charge
function lineupNote(kind){
 const m=teamCoach(kind),title=STAFF[COACH_OF[kind]].name.toLowerCase();
 return m?`<b>${m.name}</b> (${title}) picks this lineup and keeps it up to date. A place you fill yourself (✔) stays as you set it.`:`No ${title} hired: the lineup stays as you set it. Hire one under Staff to have it picked for you.`;
}
const pickBest=kind=>{(G.teamLines||(G.teamLines={}))[kind]=null;teamLineup(kind);};
// laid out like your first team's Squad page: the lineup as on the floor, the squad beside it
const teamView={youth:'lineup',b:'lineup'};
// as on the Squad page: the lineup, and each line's tactics
function teamSection(kind,action){
 const view=teamView[kind];
 return`<div class="row sub">${[['lineup','Lineup'],['tactics','Tactics']].map(([v,t])=>`<button data-teamview="${kind}|${v}" class="${view===v?'on':''}">${t}</button>`).join('')}</div>${view==='tactics'?tacticsScreen(kind):teamPage(kind,action)}`;
}
function teamPage(kind,action){
 const list=teamPool(kind),own=teamList(kind);teamLineup(kind);
 const t=G.teamLines[kind],team={kind,list,ids:t.ids,mine:teamCoach(kind)?t.mine:null};
 const row=(line,pos)=>`<div class="five" style="--n:${pos.length}">${pos.map(p=>lineCard(p,slotAt(line,p),team)).join('')}</div>`;
 let cards='<div class="card lines">';
 for(let l=0;l<LINES;l++)cards+=`<h3>Line ${l+1}</h3>${row(l,['LW','C','RW'])}${row(l,['LD','RD'])}`;
 cards+=`<h3>Goalkeepers</h3><div class="five" style="--n:2">${lineCard('GK',GK1,team)}${lineCard('GK 2',GK1+1,team)}</div></div>`;
 placeIds=t.ids;
 const rows=sorted(list).map(p=>`<tr class="${t.ids.includes(p.id)?'me':''}" data-drag="${p.id}"><td><span class="grip" data-drag="${p.id}" title="Drag into the lineup">⠿</span><button class="name" data-card="${p.id}" data-drag="${p.id}">${face(p,28)}${tagName(p)}</button> <small>${p.gk?'':p.hand}</small></td><td class="pos">${p.pos}</td><td class="place">${placeName(p)}</td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td><td>${fitBar(p.fit??100)}</td><td>${own.includes(p)?action(p):`<small>${G.squad.includes(p)?'Main team':teamList('b').includes(p)?'B team':'Youth team'}</small>`}</td></tr>`).join('');
 const table=`<table><tr><th>Player</th>${sortHead('pos','Position')}${sortHead('line','Line','Sort by place in the lineup')}${sortHead('age','Age')}${sortHead('rating','Now','Sort by current rating')}${sortHead('pot','Pot','Sort by potential')}<th>Fitness</th><th></th></tr>${rows}</table>`;
 placeIds=null;
 return`<div class="row"><button data-best="${kind}">Pick best lineup</button><small>${lineupNote(kind)}</small></div><div class="squadgrid">${cards}<div><div class="card scroll">${table}</div></div></div><small>Drag a player by ⠿ onto a lineup place to put him there; drag from place to place to swap. Yellow players are in the lineup. Click a name to see the player card.</small>`;
}
// tired juniors and reserves recover overnight like everybody else
function reserveDay(){
 const share=level=>recoveryShare(G.fac.medical)+staffPower(level)*.004;
 for(const[kind,doctor]of[['youth','ydoctor'],['b','bdoctor']])for(const p of teamList(kind))p.fit=Math.min(100,(p.fit??100)+Math.ceil((100-(p.fit??100))*share(doctor)));
}
// and a match takes it out of those who played it
function reserveTiring(){
 for(const[kind,physio]of[['youth','yphysio'],['b','bphysio']]){
  const out=matchLineup(kind);
  out.forEach((p,slot)=>{
   if(!p||slot>GK1)return;
   const drop=Math.round((p.gk?8:12)*(1.5-p.phy/125))-(G.fac.medical-1)-Math.round(staffPower(physio));
   p.fit=Math.max(30,Math.min(100,(p.fit??100)-Math.max(0,drop)));
  });
 }
}
