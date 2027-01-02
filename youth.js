// junior (U19) teams: one for every club; their competitions are in juniors.js
const YOUTH_MAX=35,YOUTH_AGE=19;
// every youth team has at least two goalkeepers and fifteen skaters; yours starts a little above
// that, so that there are players to promote
const YOUTH_MIN={gk:2,skaters:15},youthSize=i=>!i?{gk:3,skaters:17}:noYouth(i)?{gk:0,skaters:0}:YOUTH_MIN;
// computer clubs below the Divize run no youth team, which also keeps the saved career small
// (a club of the lower leagues has juniors only while they play in the national junior leagues: see jrmoves.js)
const noYouth=i=>divOf(G.clubs[i]?.div)?.tier>4&&!G.clubs[i]?.jrUp;
const youthSpare=p=>G.clubs[0].youth.filter(q=>!q.gk===!p.gk).length>(p.gk?YOUTH_MIN.gk:YOUTH_MIN.skaters);
let youthClub=0; // whose youth team is shown under the league table
let youthSide='';
let youthView='youth'; // which team the page shows: 'youth' or 'b'

function makeYouth(level,gk){
 const p=makePlayer(level,gk);
 p.age=15+rnd(4);p.pot=Math.min(95,rating(p)+12+rnd(28));return p;
}
// your academy decides how good your newcomers are
const youthLevel=i=>youthBase(i)+(i===0?(G.fac.academy-1)*2+Math.round(scoutPower()*2):0);
function fillYouth(c,i,size=youthSize(i)){
 // A club's first juniors are the same in every career, whenever they are made: so they can be changed in the team
 // editor (c.yNew: just made, the editor's changes still to be put on them; see youthEdits)
 const first=!c.youth.length&&!c.yMade;
 (fixedStart||first?seeded:(key,fn)=>fn())(`youth|${c.name}|${c.youth.length}`,()=>{
 while(c.youth.filter(p=>p.gk).length<size.gk)c.youth.push(makeYouth(youthLevel(i),true));
 while(c.youth.filter(p=>!p.gk).length<size.skaters)c.youth.push(Object.assign(makeYouth(youthLevel(i)),{pos:rarest(c.youth)}));
 });
 if(c.youth.length){if(first)c.yNew=1;c.yMade=1;}
}
const emptyRecord=()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
// also gives youth teams to careers saved before they existed
function addYouth(){
 // older careers had smaller youth teams: the new ones get their full size, the rest the minimum
 G.clubs.forEach((c,i)=>{const fresh=!c.youth,small=!fresh&&!G.youthSized;c.youth=c.youth||[];fillYouth(c,i,fresh||small||noYouth(i)&&i?youthSize(i):YOUTH_MIN);c.yt=c.yt||emptyRecord();});
 G.youthSized=true;
}
// the best six by rating play: five skaters and a goalkeeper
function youthStrength(c){
 const best=gk=>c.youth.filter(p=>p.gk===gk).map(rating).sort((a,b)=>b-a);
 // your own juniors are as strong as the first line and goalkeeper you (or the coach) put out
 const at=G.teamLines&&c.jrSet&&G.jr?ySideAt(G.clubs.indexOf(c)):null;
 const own=G.teamLines&&(c===G.clubs[0]||at)?matchLineup(at||'youth'):null;
 const now=s=>own[s]?rating(fit({...own[s],fit:own[s].fit??100})):25;
 const six=own?[0,1,2,3,4,GK1].map(now):[...best(false).slice(0,5),best(true)[0]||25];
 return six.reduce((s,r)=>s+r,0)/6;
}
// some development for every junior after each of your matches
// your B team only improves when it has staff of its own
function reserveRound(){
 for(const k of RES){
 const i=resIndex(k);if(i<0)continue;
 for(const p of G.clubs[i].players){
  const help=staffPower(k+'coach')*.1+staffPower(k+'assist')*.15+(p.gk?staffPower(k+'gk')*.2:0);
  const share=learnShare(p,k);
  if(rating(p)<p.pot&&Math.random()<(p.age<=21?.25:p.age<=25?.15:.05)*help*share)develop(p);
  for(const[role,skill,odds]of[[k+'fit','phy',.01],[k+'analyst','int',.01]])
   if(p.age<=30&&p[skill]<95&&Math.random()<staffPower(role)*odds)p[skill]++;
 }
 }
}
function youthRound(){
 reserveRound();
 G.clubs.forEach((c,i)=>{
  const mine=i===0||jrlOwnSide(i),kind=i===0?'youth':mine?ySideAt(i):'',chance=mine?(.3+G.fac.academy*.07)*(1+staffPower('youth')*.07+staffPower('yassist')*.04):.35;
  for(const p of c.youth){
   // yours learn from the matches they play in
   const share=kind?learnShare(p,kind):1;
   if(rating(p)<p.pot&&Math.random()<chance*.3*share*(i===0&&p.gk?1+staffPower('ygk')*.1:1))develop(p);
   if(i===0)for(const[role,skill,odds]of[['yfit','phy',.01],['yanalyst','int',.01]])
    if(p[skill]<95&&Math.random()<staffPower(role)*odds)p[skill]++;
  }
 });
 afterRound();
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
   for(const p of jrlOwnSide(i)?[]:[...c.youth].sort((a,b)=>rating(b)-rating(a)).slice(0,3)){
    const weakest=c.players.filter(q=>q.gk===p.gk&&!q.fromMain&&!q.fromYouth).sort((a,b)=>rating(a)-rating(b))[0];
    if(weakest&&rating(p)>rating(weakest)){c.players[c.players.indexOf(weakest)]=p;c.youth=c.youth.filter(q=>q!==p);}
   }
  }
  const mine=!i||jrlOwnSide(i);
  if(mine)grown.push(...c.youth.filter(p=>p.age>YOUTH_AGE));
  c.youth=c.youth.filter(p=>p.age<=YOUTH_AGE);
  if(!mine&&noYouth(i))c.youth=[];
  fillYouth(c,i,mine&&i?YOUTH_MIN:youthSize(i));
 });
 return graduate(grown);
}
// What a player is worth to a team: what he can do now, what he may still learn, and how long he will go on
const useful=p=>rating(p)+(p.age<=23?Math.max(0,p.pot-rating(p))*.35:0)-Math.max(0,p.age-27)*1.2;
// Your juniors who have grown too old turn senior: the first team if they are good enough to be among its best 15
// players or 2 goalkeepers, otherwise the B team. The reserve teams only keep those who are of use to them, so they
// do not grow year after year; whoever finds no place leaves the club
const RES_ROOM={gk:3,skaters:21};
function graduate(players){
 const main=[],reserve=[],left=[],b=G.clubs[myReserve()];
 for(const p of[...players].sort((a,b)=>rating(b)-rating(a))){
  const same=G.squad.filter(q=>!q.gk===!p.gk),best=same.map(rating).sort((x,y)=>y-x),bar=best[p.gk?1:LINES*5-1]??0;
  delete p.noOffers;delete p.loanList;delete p.saleList;
  p.fit=100;p.until=seasonYear()+1;p.fromYouth=true;
  // without a B team he also comes up to fill a small squad, or to push the last ones in it
  const up=G.squad.length<MAX-3&&(rating(p)>bar||!b&&G.squad.length<28&&(same.length<(p.gk?3:21)||rating(p)>=(best[p.gk?1:17]??0)));
  if(up){if(G.squad.some(q=>q.num===p.num))p.num=0;G.squad.push(p);main.push(p.name);}
  else if(b){b.players.push(p);reserve.push(p);}
  else left.push(p);
 }
 left.push(...clearReserves());
 numberAll();
 const stay=reserve.filter(p=>!left.includes(p)).map(p=>p.name);
 if(left.length)send('staff','Youth coordinator',`${left.length} player${left.length>1?'s leave':' leaves'} the club`,`<p><span>There is no place for them in ${b?'your teams':'the first team'} any more.</span></p><p>${left.sort((a,b)=>rating(b)-rating(a)).map(p=>`<span>${p.name} (${p.pos}, ${p.age}, ${rating(p)})</span>`).join('<br>')}</p>`,{tab:'Squad',action:'Open squad'});
 return(main.length?` From the youth team to the first team: ${main.join(', ')}.`:'')+(stay.length?` From the youth team to the B team: ${stay.join(', ')}.`:'');
}
// the least useful move on to the next team down, and out of the last one
function clearReserves(){
 const ids=myResIds(),left=[];
 ids.forEach((i,n)=>{
  const c=G.clubs[i],next=G.clubs[ids[n+1]];
  for(const gk of[true,false]){
   let over=c.players.filter(p=>!!p.gk===gk).length-(gk?RES_ROOM.gk:RES_ROOM.skaters);
   for(const p of c.players.filter(p=>!!p.gk===gk&&!p.fromMain&&!p.loan&&!p.pre).sort((a,b)=>useful(a)-useful(b))){if(over<=0)break;c.players.splice(c.players.indexOf(p),1);over--;(next?next.players:left).push(p);}
  }
 });
 return left;
}
// early in May: who will be too old for the youth team, while there is still time to take somebody up yourself
function tooOldNote(){
 const d=new Date(G.date);if(d.getUTCMonth()!==4||d.getUTCDate()<2||G.oldNote===G.season)return;
 G.oldNote=G.season;
 const list=[...G.clubs[0].youth||[],...YSIDES.flatMap(k=>G.clubs[yIndex(k)]?.youth||[])].filter(p=>p.age>=YOUTH_AGE&&!p.loan).sort((a,b)=>rating(b)-rating(a));if(!list.length)return;
 send('staff','Youth coordinator',`${list.length} junior${list.length>1?'s':''} will be too old for the youth team`,`<p><span>On 30 June they turn senior.</span> <span>Those who are good enough move up to your other teams, the rest leave the club.</span> <span>If you want to keep somebody, take him up now on his card.</span></p><p>${list.slice(0,24).map(p=>`<button class="name" data-card="${p.id}">${p.name}</button> <span>(${p.pos}, ${rating(p)})</span>`).join('<br>')}</p>`,{tab:'Youth',action:'Open squad'});
}
function youthScreen(){
 if(RES.includes(youthView)&&resIndex(youthView)<0)youthView='youth';
 const tabs='';
 if(RES.includes(youthView))return tabs+reserveCards(youthView);
 // your club's junior squads, divided like the men's first, B and C teams
 yEnsure();
 const sides=youthView==='comp'||youthClub===0?jrlOwnSides():[];
 const side=sides.find(s=>s.x===youthSide);
 // (the row of teams already has your junior sides: only their competitions need a choice of their own)
 const sideRow=youthView==='comp'&&sides.length?`<div class="row sub">${[{x:''},...sides].map(s=>`<button data-yside="${s.x}" class="${(side?.x||'')===s.x?'on':''}">U19${s.x?' '+s.x:''}</button>`).join('')}</div>`:'';
 if(youthView==='comp')return tabs+sideRow+(side?jrlPage(side.k[0],side.k):jrCompetition(true));
 // a B team has no page of its own: it is shown with its main club
 const i=mainOf(youthClub)>=0?mainOf(youthClub):youthClub,c=G.clubs[i];
 const action=p=>i===0
  ?`<td><button data-promote="${p.id}" ${G.squad.length<MAX&&youthSpare(p)?'':'disabled'}>Promote</button> <button data-release="${p.id}" ${youthSpare(p)&&!p.loan?'':'disabled'}>Release</button></td>`
  :`<td>${youthWord(youthInterest(p,i).m)}</td><td>${turnedDown(p)?'<small>Offer refused</small>':`<button data-scout="${p.id}" ${budget().transfer>=value(p)&&G.clubs[0].youth.length<YOUTH_MAX?'':'disabled'}>Sign ${eur(value(p))}</button>`}</td>`;
 if(i===0){
  const act=p=>`<button data-promote="${p.id}" ${G.squad.length<MAX&&youthSpare(p)?'':'disabled'}>Promote</button> <button data-release="${p.id}" ${youthSpare(p)&&!p.loan?'':'disabled'}>Release</button>`;
  if(side){
   const kind='y'+side.x.toLowerCase(),d=G.clubs[side.i];
   const act=p=>`<button data-promote="${p.id}" ${G.squad.length<MAX&&jrlCanMove(side.i,0,p.id,true)?'':'disabled'}>Promote</button> <button data-release="${p.id}" ${jrlCanMove(side.i,0,p.id,true)&&!p.loan?'':'disabled'}>Release</button>`;
   return`${tabs}${sideRow}<div class="card"><h2>${crest(c.name,28)}${c.name} U19 ${side.x} <small>${d.youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(d))}</small></h2><small>${jrlName(side.k)}</small><br><small>Youth players earn no wage. Promote them to use them in first-team matches; they leave at 20 if you do not.</small></div>${teamSection(kind,act)}<div class="card scroll"><h2>Move to another youth team</h2>${jrlSquadTable(side.i,jrlMoveButtons)}</div>`;
  }
  return`${tabs}${sideRow}<div class="card"><h2>${crest(c.name,28)}${c.name} U19 <small>${c.youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(c))}</small></h2><small>Youth players earn no wage. Promote them to use them in first-team matches; they leave at 20 if you do not.</small></div>${teamSection('youth',act)}${sides.length?`<div class="card scroll"><h2>Move to another youth team</h2>${jrlSquadTable(0,jrlMoveButtons)}</div>`:''}`;
 }
 return`${tabs}${jrCompetition(true)}
 <div class="card scroll"><h2>${crest(c.name,28)}${c.name} U19 <small>${c.youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(c))}</small></h2>
 <table><tr><th>Player</th><th>Age</th><th title="Current rating">Now</th><th title="Potential rating">Pot</th>${i===0?'':'<th>Interest</th>'}<th></th></tr>${[...c.youth].sort((a,b)=>potRange(b)[1]-potRange(a)[1]).map(p=>`<tr><td><button class="name" data-card="${p.id}">${tagName(p)}</button>${outMark(p)} <small>${p.pos}${p.gk?'':' '+p.hand}</small></td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td>${action(p)}</tr>`).join('')}</table></div>
 <small>${i===0?'Youth players earn no wage. Promote them to use them in matches; they leave at 20 if you do not.':'Signing a player from another club puts him in your youth team.'} Click a team in the league to see its players.</small>${jrlSides(i).map(s=>jrlSideCard(i,s,jrlSideClub(s,i))).join('')}`;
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
 meetPlayer(p);book('buys',value(p));noteMove(p,G.clubs[0].name+' U19',value(p));c.youth=c.youth.filter(q=>q!==p);G.clubs[0].youth.push(p);fillYouth(c,i);
 G.news=`${tagName(p)} is now ours.`;
 send('transfer','Club secretary',`${p.name} joins the youth team`,G.news);
 return true;
}
function youthAction(d){
 const mine=G.clubs[0];
 if(d.teamview){const[kind,view]=d.teamview.split('|');teamView[kind]=view;}
 else if(d.yview){youthView=d.yview;youthClub=0;}
 else if(d.yside!==undefined)youthSide=d.yside;
 else if(d.jmove){const[id,to]=d.jmove.split(':').map(Number);jrlMove(id,to);}
 else if(d.youth!==undefined){teamShown=null;if(tab==='Leagues')tab='Youth';youthClub=+d.youth;youthView='youth';}
 else if(d.best)pickBest(d.best);
 else if(d.callup)callUpReserve(+d.callup);
 else if(d.down)sendDown(+d.down,d.kind);
 else if(d.promote||d.release){
  const id=+(d.promote||d.release),club=[mine,...YSIDES.map(k=>G.clubs[yIndex(k)]).filter(Boolean)].find(c=>c.youth.some(q=>q.id===id));
  const p=club?.youth.find(q=>q.id===id);
  if(!p||!(club===mine?youthSpare(p):jrlCanMove(G.clubs.indexOf(club),0,id,true))||(d.promote?G.squad.length>=MAX:p.loan))return;
  club.youth=club.youth.filter(q=>q!==p);
  if(d.promote){if(G.squad.some(q=>q.num===p.num))p.num=0;G.squad.push(p);p.fit=100;numberAll();}else tidyLineup();
 }
 else if(d.scout){
  const from=mainOf(youthClub)>=0?mainOf(youthClub):youthClub,p=G.clubs[from].youth.find(q=>q.id==d.scout);
  if(p)signYouth(p,from);
 }
}

// ---- reserve teams: a "B" or "C" club in the leagues belongs to the club of the same name ----
// your reserve teams are 'b' and 'c' everywhere; the C team has everything the B team has
const RES=['b','c','d','e'];// few clubs have a D or E team
// index of a club's B team (or C team), or of the main club of one; -1 when there is none
const reserveOf=(i,x='B')=>{const n=G.clubs[i].own?null:reserveName(G.clubs[i].name,x);return n?findNamed(n,G.clubs[i].div):-1;};
// (the name is put together once: this is asked thousands of times on a day of games)
// only in the district leagues may a club's teams play in the same league
const mayMeet=(a,b)=>a!==b||divOf(a)?.tier===6;
const findNamed=(name,div)=>recall('n'+name+'|'+div,()=>G.clubs.findIndex(c=>c.name===name&&!c.gone&&mayMeet(c.div,div)));
const mainOf=i=>{const n=pairOf(G.clubs[i].name);return n?recall('o'+i,()=>G.clubs.findIndex(c=>!c.own&&c.name===n[0]&&mayMeet(c.div,G.clubs[i].div))):-1;};
const resIndex=kind=>reserveOf(0,kind.toUpperCase());
const myReserve=()=>resIndex('b');
const myResIds=()=>RES.map(k=>resIndex(k)).filter(i=>i>=0);
// which of your reserve teams club i is, or null
const resKind=i=>i>0?RES.find(k=>resIndex(k)===i)||null:null;
const resName=kind=>kind.toUpperCase()+' team';
// players sent down keep their contracts, so you keep paying them
const sentDown=()=>myResIds().flatMap(i=>G.clubs[i].players).filter(p=>p.fromMain);
const sentDownWages=()=>sentDown().reduce((s,p)=>s+wage(p),0);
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
 const i=myResIds().find(i=>G.clubs[i].players.some(q=>q.id===id)),b=G.clubs[i];if(!b||G.squad.length>=MAX)return;
 const p=b.players.find(q=>q.id===id);if(!p)return;
 const slot=G.lineup.includes(p.id)?G.lineup.indexOf(p.id):placeFor(p);
 b.players.splice(b.players.indexOf(p),1);
 delete p.fromMain;p.fit=p.fit??100;if(!p.loan)p.until=Math.max(p.until||0,FIRST_YEAR+G.season);
 G.squad.push(p);
 if(slot>=0&&!isOut(p))G.lineup[slot]=p.id;
 // the B team always has enough to play
 topUp(b.players,b.level);
 G.listed=(G.listed||[]).filter(l=>l.id!==p.id);
 G.news=`${tagName(p)} is called up from ${b.name} ${slot<0?'as a reserve: the men in the lineup at his position are at least as good':`and goes straight into the lineup (${placeName(p)})`}.`;
}
function sendDown(id,kind='b'){
 const i=resIndex(kind),b=G.clubs[i],p=G.squad.find(q=>q.id===id);
 if(i<0||!p||!mainSpare(p)||b.players.length>=MAX)return;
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
function reserveCards(kind){
 const r=resIndex(kind);
 const b=G.clubs[r];
 const call=p=>`${placeFor(p)>=0?'<small class="ok">good enough</small> ':''}<button data-callup="${p.id}" ${G.squad.length<MAX?'':'disabled'}>Call up</button>`;
 let h=`<div class="card"><h2>${crest(b.name,28)}${b.name} <small>${divOf(b.div).name}</small></h2><small>“Good enough” means he is better than someone in your starting lineup at his position, and calling him up puts him there.${G.squad.length>=MAX?` <b>Your squad is full (${MAX}): send someone down or sell him first.</b>`:''}</small></div>${teamSection(kind,call)}`;
 if(teamView[kind]==='lineup')h+=`<div class="card scroll"><h2>${G.clubs[0].name}: first team <small>${G.squad.length}/${MAX}</small></h2><small>Players you send down keep their contract and wage.</small><table><tr><th>Place in lineup</th><th class="left">Player</th><th>Age</th><th>Now</th><th>Pot</th><th></th></tr>${[...G.squad].sort((a,b)=>rating(a)-rating(b)).map(p=>`<tr><td>${placeName(p)}</td><td class="left"><button class="name" data-card="${p.id}">${tagName(p)}</button>${outMark(p)} <small>${p.pos}</small></td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td><td><button data-down="${p.id}" data-kind="${kind}" ${mainSpare(p)&&b.players.length<MAX?'':'disabled'}>Send to ${resName(kind)}</button></td></tr>`).join('')}</table></div>`;
 return h;
}

// ---- lineups of the youth team and the B team ----
// A hired coach picks them and keeps them up to date. You are the head coach: a place you fill
// yourself stays yours, whatever he thinks. Without a coach the lineup only changes when you change it.
const COACH_OF={youth:'youth',yb:'youth',yc:'youth',b:'bcoach',c:'ccoach',d:'dcoach',e:'ecoach'};
const teamCoach=kind=>G.staff?.[COACH_OF[kind]];
const teamList=kind=>isYSide(kind)?yList(kind):kind==='main'?G.squad:kind==='youth'?G.clubs[0].youth||[]:resIndex(kind)<0?[]:G.clubs[resIndex(kind)].players;
// ---- which of your teams a player may play for ----
// He belongs to one team and takes a place in its squad; the others he is allowed in can field him too.
// every combination of your teams; the card shows those whose teams you have
const TEAMS_ALL=['main',...RES,'youth'],TEAM_WORD={main:'Main team',b:'B team',c:'C team',d:'D team',e:'E team',youth:'youth team'};
const TEAM_CHOICES=Array.from({length:2**TEAMS_ALL.length-1},(_,n)=>TEAMS_ALL.filter((k,i)=>n+1>>i&1)).sort((a,b)=>a.length-b.length);
const TEAM_TITLES=Object.fromEntries(TEAM_CHOICES.map(t=>{
 const words=t.map((k,i)=>k==='youth'&&!i?'Youth team':TEAM_WORD[k]);
 return[t.join(),t.length===1?`Only ${words[0][0]==='Y'?'youth':words[0]==='Main team'?'main':words[0].split(' ')[0]} team`:words.length===2?words.join(' and '):words.slice(0,-1).join(', ')+' and '+words.at(-1)];
}));
const homeTeam=p=>G.squad.includes(p)?'main':RES.find(k=>teamList(k).includes(p))||(G.clubs[0].youth.includes(p)?'youth':null);
function teamsOf(p){
 const home=homeTeam(p);if(!home)return[];
 return TEAMS_ALL.filter(k=>k===home||(p.teams||[]).includes(k)&&(k!=='youth'||p.age<=YOUTH_AGE)&&(!RES.includes(k)||resIndex(k)>=0));
}
// everyone a lineup may be picked from: its own players and those lent down by a higher team
const teamPool=kind=>{
 if(RES.includes(kind)&&resIndex(kind)<0)return[];
 const pool=[...teamList(kind),...TEAMS_ALL.filter(k=>k!==kind).flatMap(k=>teamList(k).filter(p=>p.teams&&teamsOf(p).includes(kind)))];
 // whom the coaches lend each other
 if(kind!=='main'&&teamCoach(kind))for(const p of coachLent(kind))if(!pool.includes(p))pool.push(p);
 // for a cup match the first team may take anyone from the B and C teams
 // and for a friendly match any player of the club, in the first team as in the juniors
 if(kind==='youth'&&preSeason())for(const p of YSIDES.flatMap(teamList))if(!pool.includes(p))pool.push(p);
 if(kind==='main'){const pre=preSeason(),cup=cupDay()||pre,add=(list,all)=>{for(const p of list)if((all||G.lineup.includes(p.id))&&!pool.includes(p)){p.fit??=100;pool.push(p);}};add(RES.flatMap(teamList),cup);add(myJuniors(),pre);}
 return pool;
};
// the next match of the first team is a cup match
const cupDay=()=>{const c=cupMine();return!!c&&nextDate()===c.date;};
// after the cup, those who only came up for it leave the first-team lineup
function dropCupPlayers(){
 if(cupDay()||preSeason())return;
 const lent=[...RES.flatMap(teamList),...myJuniors()];
 G.lineup.forEach((id,slot)=>{const p=lent.find(q=>q.id===id);if(p&&!teamsOf(p).includes('main')){G.lineup[slot]=null;G.lineup[slot]=coverFor(slot)?.id??null;}});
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
function teamsBlock(p,teams,anyRoom){
 const from=homeTeam(p),to=newHome(p,teams);
 if(teams.includes('youth')&&p.age>YOUTH_AGE)return'Too old for the youth team';
 for(const k of RES)if(teams.includes(k)&&resIndex(k)<0)return`You have no ${resName(k)}`;
 if(from===to)return'';
 if(to==='main'&&G.squad.length>=MAX)return'The main team is full';
 if(RES.includes(to)&&teamList(to).length>=MAX)return`The ${resName(to)} is full`;
 if(to==='youth'&&!anyRoom&&G.clubs[0].youth.length>=YOUTH_MAX)return'The youth team is full';
 if(from==='main'&&!mainSpare(p))return'The main team needs him';
 if(from==='youth'&&!youthSpare(p))return'The youth team needs him';
 return'';
}
function setTeams(p,teams,anyRoom){
 const from=homeTeam(p),to=newHome(p,teams),mine=G.clubs[0],pay=p.salary;
 if(!from||teamsBlock(p,teams,anyRoom))return;
 if(from!==to){
  const res=k=>G.clubs[resIndex(k)],leave=k=>{const b=res(k);b.players.splice(b.players.indexOf(p),1);topUp(b.players,b.level);};
  if(from==='main'&&RES.includes(to))sendDown(p.id,to);
  else if(RES.includes(from)&&to==='main')callUpReserve(p.id);
  else if(RES.includes(from)&&RES.includes(to)){leave(from);res(to).players.push(p);}
  else if(from==='youth'){
   mine.youth=mine.youth.filter(q=>q!==p);p.fit=p.fit??100;
   if(to==='main'){if(G.squad.some(q=>q.num===p.num))p.num=0;G.squad.push(p);numberAll();}
   else res(to).players.push(p);
  }else{
   // down to the juniors: they play for nothing
   if(from==='main'){
    const slot=G.lineup.indexOf(p.id);G.squad=G.squad.filter(q=>q!==p);
    if(slot>=0)G.lineup[slot]=G.squad.find(q=>!isOut(q)&&!!q.gk===!!p.gk&&!G.lineup.includes(q.id))?.id??null;
    G.listed=(G.listed||[]).filter(l=>l.id!==p.id);
   }else leave(from);
   delete p.salary;delete p.fromMain;p.fromYouth=true;mine.youth.push(p);
  }
  keepLoan(p,pay);
 }
 p.teams=teams;
 tidyLineup();
}
// ---- your junior sides: U19 A, and B and C where the club has them ----
const juniorSides=()=>['youth',...YSIDES.filter(k=>G.jr&&ySide(k)&&yIndex(k)>0)];
const isJunior=k=>k==='youth'||isYSide(k);
const juniorName=k=>'U19 '+(k==='youth'?'A':YLETTER[k]);
const juniorClub=k=>G.clubs[k==='youth'?0:yIndex(k)];
// the same smallest squads as on the Youth Team page
const juniorSpare=(p,k)=>teamList(k).filter(q=>!q.gk===!p.gk).length>(p.gk?(k==='youth'?YOUTH_MIN.gk:1):(k==='youth'?YOUTH_MIN.skaters:10));
// why he cannot be sent to a junior side, or from one to the B or C team; '' when he can
function juniorBlock(p,to){
 const from=teamOf(p);if(!from||from===to)return'-';
 if(isJunior(to)){
  if(p.age>YOUTH_AGE)return'Too old for the youth team';
  if(teamList(to).length>=YOUTH_MAX)return'The youth team is full';
 }else{
  if(resIndex(to)<0)return`You have no ${resName(to)}`;
  if(teamList(to).length>=MAX)return`The ${resName(to)} is full`;
 }
 if(isJunior(from))return juniorSpare(p,from)?'':'The youth team needs him';
 return from==='first'&&!mainSpare(p)?'The main team needs him':'';
}
function moveJunior(p,to){
 if(juniorBlock(p,to))return;
 let from=teamOf(p);
 // a senior comes down through the academy first
 if(!isJunior(from)){setTeams(p,['youth'],true);from=teamOf(p);if(from!=='youth')return;}
 if(from!==to){
  const c=juniorClub(from);c.youth=c.youth.filter(q=>q!==p);
  if(isJunior(to))juniorClub(to).youth.push(p);
  else{p.fit??=100;G.clubs[resIndex(to)].players.push(p);}
  keepLoan(p);
 }
 delete p.teams;
 tidyLineup();
}
// ---- at most two skaters and one goalkeeper from your other teams in any match ----
const GUEST_MAX=2,GUEST_GK=1,guestMax=gk=>preSeason()?99:gk?GUEST_GK:GUEST_MAX;
// The official limit counts only players from the club's other teams in the same category: men in a men's
// team, juniors in a junior side. Juniors may fill as many places in a men's team as you like.
const isGuest=(p,kind)=>{if(!p)return false;const home=homeTeam(p)||yKindOf(p)||kind;return home!==kind&&isJunior(home)===isJunior(kind);};
const guestCount=(list,kind,gk)=>list.filter(p=>isGuest(p,kind)&&!!p.gk===!!gk).length;
// takes a place in the guest quota; false when that quota is already used up
function guestSeat(used,p,kind){
 if(!isGuest(p,kind))return true;
 const k=p.gk?1:0;if(used[k]>=guestMax(k))return false;
 used[k]++;return true;
}
let guestRefused=false;
function guestLine(list,kind){
 const warn=guestRefused;guestRefused=false;
 if(preSeason())return'<p class="guests"><span>Friendly matches: no limit for players from your other teams.</span></p>';
 return`<p class="guests${warn?' warn':''}"><span>${isJunior(kind)?'Players from other junior teams':'Players from other men’s teams'}</span>: <b>${guestCount(list,kind)}/${GUEST_MAX}</b> · <span>Goalkeepers</span>: <b>${guestCount(list,kind,true)}/${GUEST_GK}</b>${warn?` <small>${isJunior(kind)?'Only two players and one goalkeeper from your other junior teams can be in the lineup.':'Only two players and one goalkeeper from your other men’s teams can be in the lineup. Youth players do not count.'}</small>`:''}</p>`;
}
// takes the extra ones out of the first-team lineup and puts your own in
function capMain(){
 const pool=teamPool('main'),find=id=>pool.find(p=>p.id===id),used=[0,0];
 G.lineup.forEach((id,slot)=>{
  if(guestSeat(used,find(id),'main'))return;
  G.lineup[slot]=null;
  const q=coverFor(slot)||pool.find(q=>q.gk===(slot>=GK1)&&!G.lineup.includes(q.id)&&!isGuest(q,'main'));
  G.lineup[slot]=q?.id??null;
 });
}
// fills the open places: goalkeepers first, then skaters in their own positions, then whoever is left
function fillPlaces(out,list,kind){
 const seats=[0,0];out.forEach((p,i)=>{if(!guestSeat(seats,p,kind))out[i]=null;});
 const used=new Set(out.filter(Boolean).map(p=>p.id));
 const worth=teamCoach(kind)?coachWorth:p=>rating(p)*(.6+.4*(p.fit??100)/100);
 const free=list.filter(p=>!used.has(p.id)).sort((a,b)=>worth(b)-worth(a));
 const take=(slot,test)=>{if(out[slot])return;const i=free.findIndex(p=>test(p)&&!(isGuest(p,kind)&&seats[p.gk?1:0]>=guestMax(p.gk)));if(i>=0){out[slot]=free.splice(i,1)[0];guestSeat(seats,out[slot],kind);}};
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
 // a coach rests the tired ones, and those another team needs more, as long as he has enough players
 if(teamCoach(kind)){fillPlaces(out,list.filter(p=>!coachRest(p,kind)),kind);if(out.includes(null))fillPlaces(out,list,kind);}
 else if(!t.ids)fillPlaces(out,list,kind);
 else t.ids.forEach((id,slot)=>{const p=find(id);if(!out[slot]&&p&&!out.includes(p))out[slot]=p;});
 const used=[0,0];out.forEach((p,i)=>{if(!guestSeat(used,p,kind))out[i]=null;});
 t.ids=out.map(p=>p?p.id:null);
 return out;
}
// for a match nobody plays short: places left empty are filled from the bench
const matchLineup=kind=>{
 // on a clashing day the first-team men are away with their own side
 const free=p=>!(bBusy[kind]&&withMain(p))&&!(kind==='youth'&&(jrBusy.main&&withMain(p)||jrBusy.b&&myBList().includes(p))),pool=teamPool(kind).filter(free);
 return fillPlaces(fillPlaces(teamLineup(kind).map(p=>p&&free(p)?p:null),pool.filter(p=>!isOut(p)),kind),pool,kind);
};
function pickPlace(kind,slot,id){
 const out=teamLineup(kind),t=G.teamLines[kind],was=out[slot]?.id??null,from=t.ids.indexOf(id);
 const newcomer=teamPool(kind).find(p=>p.id===id);
 if(from<0&&isGuest(newcomer,kind)&&!isGuest(out[slot],kind)&&guestCount(out,kind,newcomer.gk)>=guestMax(newcomer.gk)){guestRefused=true;return;}
 for(const[s,q]of Object.entries(t.mine))if(q===id)delete t.mine[s];
 t.mine[slot]=id;
 // the man he replaces takes the place the newcomer had
 if(from>=0&&from!==slot){t.ids[from]=was;if(t.mine[from]!==undefined&&was!==null)t.mine[from]=was;}
 t.ids[slot]=id;
}
// who is in charge
function lineupNote(kind){
 const m=teamCoach(kind),title=fullName(COACH_OF[kind]).replace(/^(?!B |C |D |E )./,x=>x.toLowerCase());
 return m?`<b>${m.name}</b> (${title}) picks this lineup and keeps it up to date. A place you fill yourself (✔) stays as you set it.`:`No ${title} hired: the lineup stays as you set it. Hire one under Staff to have it picked for you.`;
}
const pickBest=kind=>{(G.teamLines||(G.teamLines={}))[kind]=null;teamLineup(kind);};
// laid out like your first team's Squad page: the lineup as on the floor, the squad beside it
const teamView={yb:'lineup',yc:'lineup',youth:'lineup',...Object.fromEntries(RES.map(k=>[k,'lineup']))};
// as on the Squad page: the lineup, and each line's tactics
function teamSection(kind,action){
 const view=teamView[kind];
 return`<div class="row sub">${[['lineup','Lineup'],['tactics','Tactics']].map(([v,t])=>`<button data-teamview="${kind}|${v}" class="${view===v?'on':''}">${t}</button>`).join('')}</div>${view==='tactics'?tacticsScreen(kind):teamPage(kind,action)}`;
}
// who of this team's pool is away at a more important match at the same time as its next one
function awayFor(kind){
 if(kind==='youth'){
  const m=G.jr&&jrCalendar().find(m=>m.date>=today()&&jrOpen(m)),c=m?jrClash(m):{};
  return p=>!!(c.main&&withMain(p)||c.b&&myBList().includes(p));
 }
 const n=nextGame(),clash=RES.includes(kind)&&!G.po&&!n?.cup&&!n?.friendly&&bClash(G.round,kind);
 return p=>!!(clash&&withMain(p));
}
function teamPage(kind,action){
 const list=teamPool(kind),own=teamList(kind);teamLineup(kind);
 const t=G.teamLines[kind],team={kind,list,ids:t.ids,mine:teamCoach(kind)?t.mine:null,away:awayFor(kind)};
 const row=(line,pos)=>`<div class="five" style="--n:${pos.length}">${pos.map(p=>lineCard(p,slotAt(line,p),team)).join('')}</div>`;
 let cards='<div class="card lines">'+guestLine(t.ids.map(id=>list.find(p=>p.id===id)),kind)+linePicker(l=>t.ids.slice(l*5,l*5+5).some(id=>{const p=list.find(p=>p.id===id);return!p||isOut(p)||team.away(p);}));
 // (each line in the formation it plays, as far as this team has a plan of its own)
 const plans=typeof sidePlans==='function'?sidePlans(kind):null;
 for(let l=0;l<LINES;l++)cards+=oneLine(l,`<h3>Line ${l+1}${plans?` <small>${plans[l].formation}</small>`:''}</h3>${lineRows(plans?plans[l].formation:'2-1-2').map(r=>row(l,r)).join('')}`);
 cards+=`<h3>Goalkeepers</h3><div class="five" style="--n:2">${lineCard('GK',GK1,team)}${lineCard('GK 2',GK1+1,team)}</div></div>`;
 placeIds=t.ids;
 const rows=sorted(list).map(p=>`<tr class="${t.ids.includes(p.id)?'me':''}${isOut(p)||team.away(p)?' hurt':''}"${team.away(p)?' title="Away at a more important match at the same time"':''} data-drag="${p.id}"><td><span class="grip" data-drag="${p.id}" title="Drag into the lineup">⠿</span><button class="name" data-card="${p.id}" data-drag="${p.id}">${face(p,28)}${tagName(p)}</button> <small>${p.gk?'':p.hand}</small></td><td class="pos">${p.pos}</td><td class="place">${placeName(p)}</td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td><td>${fitBar(p.fit??100)}</td><td>${playedFor(p)||'–'}</td><td>${own.includes(p)?action(p):`<small>${(t=>t==='first'?'Main team':RES.includes(t)?resName(t):juniorSides().length<2?'Youth team':juniorName(t))(teamOf(p))}</small>`}</td></tr>`).join('');
 const table=`<table><tr><th>Player</th>${sortHead('pos','Position')}${sortHead('line','Line','Sort by place in the lineup')}${sortHead('age','Age')}${sortHead('rating','Now','Sort by current rating')}${sortHead('pot','Pot','Sort by potential')}<th>Fitness</th><th title="Matches this season, for all your reserve and youth teams">P</th><th></th></tr>${rows}</table>`;
 placeIds=null;
 return`<div class="row"><button data-best="${kind}">Pick best lineup</button><small>${lineupNote(kind)}</small></div>${coachBox(kind)}<div class="squadgrid">${cards}<div><div class="card scroll">${table}</div></div></div><small>Drag a player by ⠿ onto a lineup place to put him there; drag from place to place to swap. Yellow players are in the lineup. Click a name to see the player card.</small>`;
}
// tired juniors and reserves recover overnight like everybody else
function reserveDay(){
 const share=level=>recoveryShare(G.fac.medical)+staffPower(level)*.004;
 for(const[kind,doctor]of[['youth','ydoctor'],['yb','ydoctor'],['yc','ydoctor'],...RES.map(k=>[k,k+'doctor'])]){
  const rest=sessionOn(G.date,RES.includes(kind)?kind:'youth',kind)?.recover??1;
  for(const p of teamList(kind))p.fit=Math.min(100,(p.fit??100)+Math.ceil((100-(p.fit??100))*share(doctor)*rest));
 }
}
