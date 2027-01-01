// ---- the coaches of your reserve and youth teams work together ----
// Each of them picks his own lineup (teamLineup). Here they agree, day by day, on the men they lend each other, so
// that everybody plays where he learns most:
//  - whoever is good enough for the three lines of a higher team plays there
//  - whoever has no place in his own team plays for a lower one instead of watching
//  - tired men rest, and nobody plays for a lower team when a higher one needs him the same or the next day
// Teams without a coach, and players whose teams you have chosen yourself, are left alone. Changing teams for good is
// your decision: the coach writes to you when he thinks somebody should.
const{coachLent,coachRest,coachWorth,coachUp,coachBox,coachDay,coachAnswer,coachButtons,coachFree,sidePlayed,learnShare,usedShare,playedFor,afterRound}=(()=>{
const TIRED=55,FRESH=88,MIN_AGE=16,WEEK_GAP=7*DAY,ASK_GAP=90*DAY;
const ROLES=['youth','bcoach','ccoach','dcoach','ecoach'];
// you have chosen his teams in the window on his card: nobody else decides
const chosen=p=>!!p.pick||(p.teams?.length||0)>1;
const post=p=>p.gk?'GK':p.pos,listOf=(k,c)=>(isJunior(k)?c.youth:c.players)||[];
const teamWord=k=>k==='main'?'main team':k==='youth'&&juniorSides().length<2?'youth team':isJunior(k)?juniorName(k):resName(k);
let P=null,turn=0;
const staffed=()=>ROLES.map(r=>G.staff?.[r]?1:0).join('');
// ---- who is lent to whom ----
function plan(){
 if(P&&P.g===G&&P.date===G.date&&P.turn===turn&&P.staff===staffed()&&P.all.every(k=>listOf(k,P.T[k].club).length===P.T[k].n))return P;
 const all=[...RES.filter(k=>teamCoach(k)&&resIndex(k)>=0),...(teamCoach('youth')?juniorSides():[])],T={},home=new Map(),wish=new Map(),lent={};
 for(const k of all){
  const club=isJunior(k)?juniorClub(k):G.clubs[resIndex(k)],list=listOf(k,club),at={};
  for(const p of list){home.set(p.id,k);if(!isOut(p))(at[post(p)]=at[post(p)]||[]).push(rating(p));}
  for(const l of Object.values(at))l.sort((a,b)=>b-a);
  const best=list.filter(p=>!p.gk&&!isOut(p)).map(rating).sort((a,b)=>b-a).slice(0,LINES*5);
  T[k]={club,n:list.length,list,at,level:best.length?best.reduce((s,r)=>s+r,0)/best.length:0};lent[k]=[];
 }
 P={g:G,date:G.date,turn,staff:staffed(),all,T,home,wish,lent};
 all.forEach(dateOf);
 const found=[];
 for(const h of all)for(const p of T[h].list){
  if(isOut(p)||p.loan||chosen(p))continue;
  const others=all.filter(k=>k!==h&&mayPlay(p,h,k)&&makes(p,k)).sort((a,b)=>T[b].level-T[a].level);
  const up=others.find(k=>T[k].level>T[h].level+1),k=up||!makes(p,h)&&others.find(k=>T[k].level<T[h].level);
  if(k)found.push({p,h,k,up:!!up,v:(up?20+rating(p)-(T[k].at[post(p)]?.[p.gk?0:2]??0):0)+Math.max(0,p.pot-rating(p))*.2});
 }
 // no more than the rules allow from the same kind of team, and no more juniors than a third of the lineup
 const seats={},gone={};
 for(const w of found.sort((a,b)=>b.v-a.v)){
  const g=w.p.gk?1:0,junior=isJunior(w.h)&&!isJunior(w.k)?1:0,s=seats[w.k]||(seats[w.k]=[[0,0],[0,0]]),n=gone[w.h]||(gone[w.h]=[0,0]);
  if(s[junior][g]>=(junior&&!g?5:guestMax(g)))continue;
  // his own team has to field a side as well
  const have=Object.entries(T[w.h].at).reduce((n,[x,l])=>n+((x==='GK')===!!g?l.length:0),0);
  if(w.up&&dateOf(w.h)!==undefined&&dateOf(w.h)===dateOf(w.k)&&have-n[g]<=(g?1:LINES*5))continue;
  s[junior][g]++;if(w.up)n[g]++;wish.set(w.p.id,w);lent[w.k].push(w.p);
 }
 return P;
}
const mayPlay=(p,h,k)=>isJunior(k)?p.age<=YOUTH_AGE:!isJunior(h)||p.age>=MIN_AGE;
// among the three lines at his position, or the first goalkeeper
const better=(p,k)=>(P.T[k].at[post(p)]||[]).filter(r=>r>rating(p)).length;
const makes=(p,k)=>better(p,k)<(p.gk?1:LINES);
// the day of a team's next match (yesterday's that nobody watched is still to be played)
function dateOf(k){
 const t=P.T[k]||(P.T[k]={});
 if(!('date'in t))t.date=sideMatches(k).find(m=>!m.done&&!m.played&&m.date>=G.date-DAY)?.date;
 return t.date;
}
const coachLent=kind=>{const pl=plan();return(pl.lent[kind]||[]).filter(p=>pl.T[pl.home.get(p.id)].list.includes(p));};
const coachUp=p=>p.sp?.s===G.season&&RES.some(k=>p.sp.n[k])||!!(w=>w&&!isJunior(w.k))(plan().wish.get(p.id));
// why the coach would rather not use him in this team's next match: 'tired', or the team that comes first
function coachRest(p,kind){
 const f=p.fit??100;if(f<TIRED)return'tired';
 // he has already played for another team that day
 const last=p.sp?.s===G.season&&p.sp.last;if(last&&last[0]!==kind&&last[1]===(plan(),dateOf(kind)))return last[0];
 const main=G.squad.includes(p),w=main?null:plan().wish.get(p.id);
 if(main){
  // the men of your own lineup belong to you first
  const s=G.lineup.indexOf(p.id);if(s<0||s>GK1||!nextGame())return'';
  const a=nextDate(),b=(plan(),dateOf(kind));
  return b!==undefined&&(a===b||a-b===DAY&&f<95||b-a===DAY&&f<80)?'main':'';
 }
 if(!w||w.k===kind)return'';
 const a=dateOf(w.k),b=dateOf(kind);
 return a!==undefined&&b!==undefined&&(a===b||w.up&&(a-b===DAY&&f<FRESH||b-a===DAY&&f<75))?w.k:'';
}
// how he sorts them: how good they are today, and a little more for those who can still become much better
const coachWorth=p=>rating(p)*(.6+.4*(p.fit??100)/100)+(p.age<=23?Math.min(3,Math.max(0,p.pot-rating(p))*.12):0);
// nobody has told the coaches where he may play
const coachFree=p=>!chosen(p)&&!!teamCoach(teamOf(p));
// ---- a match of one of these teams has been played ----
const PHYSIO={youth:'yphysio',yb:'yphysio',yc:'yphysio',b:'bphysio',c:'cphysio',d:'dphysio',e:'ephysio'};
const counted=()=>G.sideGames?.s===G.season?G.sideGames:(G.sideGames={s:G.season,n:{},since:{}});
const playedFor=p=>p.sp?.s===G.season?Object.values(p.sp.n).reduce((s,n)=>s+n,0):0;
function sidePlayed(kind){
 const list=new Set(matchLineup(kind).slice(0,GK1+1).filter(Boolean)),c=counted(),pl=plan();
 c.n[kind]=(c.n[kind]||0)+1;c.since[kind]=(c.since[kind]||0)+1;
 for(const p of list){
  const s=p.sp?.s===G.season?p.sp:(p.sp={s:G.season,n:{}}),w=pl.wish.get(p.id);
  s.n[kind]=(s.n[kind]||0)+1;s.last=[kind,dateOf(kind)??G.date];
  // he learns most among better players; your own men learn from these matches as well
  if(!G.squad.includes(p))p.lrn=(p.lrn||0)+(w?.up&&w.k===kind?1.5:1);
  else if(rating(p)<p.pot&&Math.random()<learnChance(p)*MATCH_LEARN*.8)develop(p);
  // (a match settled ahead of its day, when your own season is over, costs nothing today)
  if(s.last[1]>G.date)continue;
  const drop=Math.round((p.gk?8:12)*(isJunior(kind)?.85:1)*(1.5-p.phy/125))-(G.fac.medical-1)-Math.round(staffPower(PHYSIO[kind]));
  p.fit=Math.max(30,Math.min(100,(p.fit??100)-Math.max(0,drop)));
 }
 turn++;
}
// What he has learned since the last round of the first team: more for those who played, less for those who watched.
// In weeks without a match it is the same for all
function learnShare(p,kind){const n=p.lrn||0;delete p.lrn;return n?Math.min(1.5,1+.2*n):counted().since[kind]?.7:1;}
const afterRound=()=>{counted().since={};};
// the same as an average for the rest of the season, for the growth expected on his card
function usedShare(p,kind){
 const n=counted().n[kind]||0,rounds=Math.max(1,G.round),played=playedFor(p);
 const share=n<4?(G.teamLines?.[kind]?.ids?.slice(0,GK1+1).includes(p.id)?.85:.35):Math.min(1,played/n);
 return 1+(share*.5-.3)*(n<4?.8:Math.min(1,n/rounds));
}
// ---- what the coach has decided, on the team's page ----
function coachBox(kind){
 if(!teamCoach(kind))return'';
 const pl=plan(),ids=G.teamLines?.[kind]?.ids||[],lines=[],name=p=>`<button class="name" data-card="${p.id}">${p.name}</button>`;
 if(!pl.T[kind])return'';
 const add=(p,text)=>lines.push(`<li>${name(p)} <span>${text}</span></li>`);
 for(const p of coachLent(kind))if(ids.includes(p.id)){const w=pl.wish.get(p.id);add(p,w.up?`comes from the ${teamWord(w.h)}: he is good enough for our lines`:`comes from the ${teamWord(w.h)}, where he has no place`);}
 for(const p of teamList(kind)){
  if(isOut(p))continue;
  const r=coachRest(p,kind),w=pl.wish.get(p.id);
  if(r==='tired')add(p,`rests, his fitness is only ${p.fit}%`);
  else if(w&&!w.up)add(p,`plays for the ${teamWord(w.k)}, he has no place here`);
  else if(r)add(p,`is spared for the match of the ${teamWord(r)}`);
  else if(w)add(p,`also plays for the ${teamWord(w.k)}`);
 }
 const date=dateOf(kind);
 return`<div class="card coachbox"><h3><span>What the coaches have agreed</span>${date===undefined?'':` <small>${dayLong(date)}</small>`}</h3>${lines.length?`<ul>${lines.slice(0,10).join('')}</ul>${lines.length>10?`<small>and ${lines.length-10} more</small>`:''}`:'<small>Everybody plays for his own team in the next match.</small>'}<small>The coaches use every player where he learns most, and rest those who are tired. To decide yourself, open his card and press Teams.</small></div>`;
}
// ---- letters to you: somebody should change teams for good ----
// what stands in the way of a move, '-' when there is nothing left to decide
function stands(p,to){
 const h=teamOf(p);if(!h)return'-';
 if(to!=='main')return sendWhy(p,to);
 if(h==='first')return'-';
 return p.loan?'He is here on loan':G.squad.length>=MAX?'The main team is full':isJunior(h)&&!juniorSpare(p,h)?'The youth team needs him':'';
}
function ideas(){
 const pl=plan(),list=[],c=counted().n,ok=p=>!isOut(p)&&!p.loan&&!p.pre&&G.date-(p.said||0)>=ASK_GAP;
 for(const h of pl.all)for(const p of pl.T[h].list){
  if(!ok(p)||chosen(p))continue;
  const games=playedFor(p),room=Math.max(0,p.pot-rating(p));
  // up to you: better than somebody in your lineup
  if(p.age>=MIN_AGE&&games>=4){
   const slot=placeFor(p),weak=slot>=0&&teamPool('main').find(q=>q.id===G.lineup[slot]);
   const why=weak&&stands(p,'main');
   if(weak&&rating(p)-rating(weak)>=2&&(!why||why==='The main team is full'&&TEAMS_ALL.includes(h)))list.push({p,h,to:'main',kind:'up',weak,v:10+rating(p)-rating(weak)});
  }
  const fits=pl.all.filter(k=>k!==h&&mayPlay(p,h,k)&&!sendWhy(p,k));
  // up to a higher one of these teams (nobody goes from the men to the juniors for that)
  const up=fits.filter(k=>pl.T[k].level>pl.T[h].level+1&&better(p,k)<(p.gk?1:2)&&(isJunior(h)||!isJunior(k))).sort((a,b)=>pl.T[b].level-pl.T[a].level)[0];
  if(up&&(games>=6||(p.sp?.s===G.season&&p.sp.n[up]||0)>=2))list.push({p,h,to:up,kind:'up',v:7+room*.1});
  // down, where he would play
  else if(!up&&(c[h]||0)>=6&&games/c[h]<.35&&!makes(p,h)){
   const down=fits.filter(k=>pl.T[k].level<pl.T[h].level&&makes(p,k)).sort((a,b)=>pl.T[b].level-pl.T[a].level)[0];
   if(down)list.push({p,h,to:down,kind:'down',of:c[h],games,v:4+room*.15});
  }
 }
 // men of yours who only watch, where the other team is not far below them
 const k=RES.find(k=>pl.all.includes(k));
 if(k)for(const p of G.squad){
  if(rating(p)-pl.T[k].level>18)continue;
  const a=p.picks;if(!ok(p)||!a||a.of<6||a.in/a.of>.25||(p.teams||[]).includes(k)||better(p,k)>=(p.gk?1:LINES))continue;
  list.push({p,h:k,to:k,kind:'lend',of:a.of,games:a.in,v:5+Math.max(0,p.pot-rating(p))*.12});
 }
 return list;
}
function coachDay(){
 if(G.po||!nextGame()||G.round<3||summerBreak(G.date))return;
 if(G.date-(G.coachTold||0)<WEEK_GAP||Math.random()>.3)return;
 const x=ideas().sort((a,b)=>b.v-a.v)[0];if(!x)return;
 const{p,h,to,kind,weak,of,games}=x,coach=fullName(COACH_OF[h]),there=teamWord(to);
 const who=`${tagName(p)} (${p.age}, ${POSNAME[p.pos].toLowerCase()}, rating ${rating(p)})`,s=[];
 if(kind==='up'){
  s.push(`${who} has become too good for the ${teamWord(h)}.`,`Matches this season: ${playedFor(p)}.`);
  if(to==='main')s.push(`He is better than ${weak.name} (${rating(weak)}), who is in your lineup.`,'I think he is ready to play for you.');
  else s.push(`In the ${there} he would have a place in the lineup and learn more.`);
 }else if(kind==='down')s.push(games?`${who} has played in only ${games} of our ${of} matches.`:`${who} has not played in any of our ${of} matches.`,'We have better players at his position.',`In the ${there} he would play every week and learn more.`);
 else s.push(games?`${who} was in your lineup in only ${games} of ${of} matches.`:`${who} has not been in your lineup in any of the ${of} matches.`,p.age<28?'Let us use him: he would keep playing and learning.':'Let us use him: he would stay in match shape.');
 G.coachTold=p.said=G.date;
 send('staff',coach,kind==='up'?`${p.name} is ready for the ${there}`:kind==='down'?`${p.name} needs more matches`:`${p.name} could play for the ${there}`,s.map(t=>`<span>${t}</span>`).join(' '),
  {swap:{pid:p.id,from:kind==='lend'?'main':h,to,both:kind==='lend'||to==='main'&&TEAMS_ALL.includes(h),state:'open'}});
}
// the buttons under his letter
function coachButtons(m){
 const x=m.swap,p=ownPlayer(x.pid),there=teamWord(x.to),card=p?`<button data-card="${p.id}">Player card</button>`:'';
 if(x.state!=='open')return`<small>${x.state==='yes'?`You moved him to the ${there}.`:x.state==='both'?'You let him play for both teams.':'You left him where he is.'}</small>${card}`;
 const why=p?stands(p,x.to):'-';
 if(why==='-')return`<small>There is nothing left to decide.</small>${card}`;
 return`<button class="go" data-swap="${m.id}|yes" ${why?'disabled':''}>Move him to the ${there}</button>${x.both?`<button data-swap="${m.id}|both">Let him play for both teams</button>`:''}<button data-swap="${m.id}|no">Leave him where he is</button>${card}${why?`<small>${why}</small>`:''}`;
}
function coachAnswer(key){
 const[id,say]=key.split('|'),m=G.messages.find(m=>m.id===+id),x=m?.swap,p=x&&ownPlayer(x.pid);if(!p||x.state!=='open')return;
 if(say==='both'){p.teams=x.to==='main'?['main',x.from]:['main',x.to];p.pick=1;}
 else if(say==='yes'){
  if(stands(p,x.to))return;
  const h=teamOf(p);
  if(x.to!=='main')isJunior(x.to)||isJunior(h)?moveJunior(p,x.to):setTeams(p,[x.to]);
  else{
   isYSide(h)?youthAction({promote:p.id}):setTeams(p,['main']);
   // he takes the place the coach spoke of
   const slot=G.squad.includes(p)&&!G.lineup.includes(p.id)?placeFor(p):-1;if(slot>=0)G.lineup[slot]=p.id;
  }
  p.teams=[];delete p.pick;
 }
 x.state=say;turn++;save();
}
return{coachLent,coachRest,coachWorth,coachUp,coachBox,coachDay,coachAnswer,coachButtons,coachFree,sidePlayed,learnShare,usedShare,playedFor,afterRound};
})();
