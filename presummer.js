// ---- the pre-season: from the end of all play-offs to 1 August ----
// Every team trains by its own pre-season week, and the A teams play friendly matches if the manager wants them to:
// he writes to clubs, they answer with a day and a hall or turn him down, and other clubs write to him and to each
// other. Nothing of it counts in any table. It runs across the change of season on 1 July.
// (There are no women's and no under-17 teams in the game yet; they are listed and cannot be chosen.)
const PRE_WEEK=['rest','phy','ctl','phy','pas','sho','game'];
// all play-offs are over, those of the juniors too
const playoffsOver=()=>!!G.po?.done&&(!G.jr||G.jr.champion!==null&&G.jr.champion!==undefined);
const preOn=date=>date<Date.UTC(seasonStartYear(),7,1)||playoffsOver();
const preSeason=()=>!!G?.date&&preOn(G.date);
// its last day, 31 July
const preEnd=()=>Date.UTC(seasonStartYear()+(G.date<Date.UTC(seasonStartYear(),7,1)?0:1),6,31);
// G.summer: {year, n: the next number, list: your friendlies, ai: those of the other clubs, base: ratings on the first day}
// A friendly of yours: {id, k: 'main' or 'youth', opp, home, date, time, by: who asked, s: how it stands, due}
//  s: sent, offer (waits for you), yes, no (they declined), off (you declined or called it off), late, done
function summer(){
 const year=new Date(preEnd()).getUTCFullYear();
 if(G.summer?.year!==year)G.summer={year,n:1,list:[],ai:[],base:Object.fromEntries(G.squad.map(p=>[p.id,rating(p)])),from:G.date,days:0};
 return G.summer;
}
const friendlies=()=>preSeason()?G.summer?.list||[]:[];
const friendlyNext=()=>friendlies().filter(f=>f.k==='main'&&f.s==='yes'&&f.date>=G.date).sort((a,b)=>a.date-b.date)[0]||null;
const youthFriendly=date=>friendlies().find(f=>f.k==='youth'&&f.s==='yes'&&f.date===date)||null;
const FR_TEAM={main:'Men',youth:'Juniors (U19)'};
const frLevel=(i,k)=>k==='youth'?youthStrength(G.clubs[i]):clubRating(i);
const frKm=(a,b)=>journey(placeOf(G.clubs[a]),placeOf(G.clubs[b])).km;
const frHall=f=>`in the hall of ${G.clubs[f.home?0:f.opp].name}`;
// the days a club already plays on, and how many friendlies it has
const frDays=(i,k)=>[...G.summer.ai.filter(m=>(m[1]===i||m[2]===i)&&m[3]===(k==='youth'?1:0)).map(m=>m[0]*DAY),...G.summer.list.filter(f=>f.k===k&&(f.opp===i||!i)&&['yes','offer','done'].includes(f.s)).map(f=>f.date)];
const frNear=(days,t)=>days.some(d=>Math.abs(d-t)<2*DAY);
const frTime=t=>[0,6].includes(new Date(t).getUTCDay())?['10:00','11:30','13:00','14:30','16:00','17:30'][rnd(6)]:['18:00','18:30','19:00','19:30'][rnd(4)];
// a free day for both, at the weekend if possible; none of your teams plays two friendlies on one day
function frDay(a,b,k,first=4,span=40){
 const busy=[...frDays(a,k),...frDays(b,k)],mine=a===0||b===0?G.summer.list.filter(f=>f.s==='yes'||f.s==='offer').map(f=>f.date):[],end=Math.min(preEnd(),G.date+(first+span)*DAY),days=[];
 // (the day on which contracts run out and the one after it are left alone)
 const change=Date.UTC(new Date(preEnd()).getUTCFullYear(),5,30);
 for(let t=G.date+first*DAY;t<=end;t+=DAY)if(t!==change&&t!==change+DAY&&!frNear(busy,t)&&!mine.includes(t))for(let n=[0,6].includes(new Date(t).getUTCDay())?5:1;n>0;n--)days.push(t);
 return days.length?days[rnd(days.length)]:null;
}
// ---- you ask a club ----
function frInvite(k,i){
 const s=summer();if(!preSeason()||!G.clubs[i]||frOpen(k,i))return;
 s.list.push({id:s.n++,k,opp:i,by:'me',s:'sent',due:G.date+(1+rnd(4))*DAY});
}
// the match or the question that is still open between you and this club
const frOpen=(k,i)=>(G.summer?.list||[]).find(f=>f.k===k&&f.opp===i&&['sent','offer','yes'].includes(f.s));
// would they like to play you? Stronger clubs look for stronger sides, far away is less tempting, and nobody plays for ever
function frAnswer(f){
 const{k,opp:i}=f,c=G.clubs[i],gap=frLevel(i,k)-frLevel(0,k),km=frKm(0,i),has=frDays(i,k).length;
 const reasons=[['We already have enough friendly matches.',Math.max(0,has-2)*.14],['We are looking for a stronger opponent.',Math.max(0,gap-7)*.045],['You are too strong for us.',Math.max(0,-gap-16)*.03],['The trip is too long for a friendly match.',Math.max(0,km-120)/900],['We have already made other plans for the summer.',.12]];
 const no=Math.min(.94,reasons.reduce((t,r)=>t+r[1],0)),team=k==='youth'?`<span>Team: ${FR_TEAM[k]}.</span> `:'';
 const date=Math.random()<no?null:frDay(0,i,k);
 if(!date){
  let n=Math.random()*reasons.reduce((t,r)=>t+r[1],0);const why=reasons.find(r=>(n-=r[1])<0)||reasons[4];
  f.s='no';f.why=why[0];
  send('match',c.name,`${c.name} turn down a friendly`,`${team}<span>Thank you for asking.</span> <span>${f.why}</span>`,{fr:f.id});return;
 }
 Object.assign(f,{s:'offer',date,time:frTime(date),home:Math.random()<.5,due:Math.min(G.date+6*DAY,date-DAY)});
 send('match',c.name,`${c.name} would like to play a friendly`,`${team}<span>Thank you for asking, we would be happy to play you.</span> ${frWhen(f)}`,{fr:f.id});
}
const frWhen=f=>`<span>Date: ${dayLong(f.date)}, ${f.time}.</span> <span>Place: ${frHall(f)}.</span> <span>Please answer by ${dayShort(f.due)}.</span>`;
// ---- a club asks you ----
function frAsked(k){
 const s=G.summer;if(s.list.filter(f=>f.by==='them'&&f.k===k&&f.s==='offer').length>1)return;
 const mine=frLevel(0,k),pool=frPool(k).filter(i=>!s.list.some(f=>f.k===k&&f.opp===i));
 let best=null,cost=1e9;
 for(let n=0;n<14&&pool.length;n++){const i=pool[rnd(pool.length)],x=Math.abs(frLevel(i,k)-mine)*3+frKm(0,i)/12+Math.random()*25;if(x<cost){cost=x;best=i;}}
 if(best===null)return;
 const date=frDay(0,best,k,6);if(!date)return;
 const c=G.clubs[best],f={id:s.n++,k,opp:best,by:'them',s:'offer',date,time:frTime(date),home:Math.random()<.5};f.due=Math.min(G.date+6*DAY,date-DAY);s.list.push(f);
 send('match',c.name,`${c.name} invite you to a friendly`,`${k==='youth'?`<span>Team: ${FR_TEAM[k]}.</span> `:''}<span>We are getting ready for the new season and would like to play you.</span> ${frWhen(f)}`,{fr:f.id});
}
// who plays friendlies: the first teams of the men, and the junior A teams of the national leagues
const frPool=k=>k==='youth'?jrSidesNow().filter(i=>i&&!G.clubs[i].gone&&G.clubs[i].youth?.length):G.clubs.map((c,i)=>i).filter(i=>{const c=G.clubs[i];return i&&!c.gone&&c.div!=='REG'&&!isB(c)&&c.players?.length;});
const frClash=f=>friendlies().some(o=>o!==f&&o.s==='yes'&&(o.date===f.date||o.k===f.k&&Math.abs(o.date-f.date)<2*DAY));
function frReply(id,yes){
 const f=friendlies().find(f=>f.id===id);if(!f)return;
 if(!yes){if(['sent','offer','yes'].includes(f.s))f.s='off';return;}
 if(f.s==='offer'&&f.date>G.date&&!frClash(f))f.s='yes';
}
// ---- the other clubs among themselves ----
function frOthers(){
 const s=G.summer,left=Math.round((preEnd()-G.date)/DAY);if(left<7)return;
 for(const k of['main','youth']){
  const pool=frPool(k),level=i=>k==='youth'?youthStrength(G.clubs[i]):G.clubs[i].level,count=new Map();
  for(const m of s.ai)if(m[3]===(k==='youth'?1:0))for(const i of[m[1],m[2]])count.set(i,(count.get(i)||0)+1);
  // about three matches for each club over the whole time
  const want=pool.length*1.5/80;
  for(let n=Math.floor(want)+(Math.random()<want%1?1:0);n>0;n--){
   const a=pool[rnd(pool.length)];if((count.get(a)||0)>4)continue;
   let b=null,cost=1e9;
   for(let t=0;t<12;t++){const i=pool[rnd(pool.length)];if(i===a||(count.get(i)||0)>4)continue;const x=Math.abs(level(i)-level(a))*3+frKm(a,i)/12;if(x<cost){cost=x;b=i;}}
   const date=b===null?null:frDay(a,b,k,5,24);if(!date)continue;
   s.ai.push([date/DAY,a,b,k==='youth'?1:0]);for(const i of[a,b])count.set(i,(count.get(i)||0)+1);
  }
 }
}
function frScore(a,b,k){
 const d=(frLevel(a,k)-frLevel(b,k))/5;let[x,y]=madeUpScore(d);const level=x===y;
 if(level)Math.random()<.5+d/10?x++:y++;
 return[x,y,level?Math.random()<.35||!OVERTIME[k==='youth'?jrRules('youth'):leagueRules(tierOf(a))].minutes?'SO':'OT':''];
}
// ---- day by day ----
function summerDay(){
 if(!preSeason()){if(G.summer&&!G.summer.over)summerEnds();return;}
 const fresh=G.summer?.year!==new Date(preEnd()).getUTCFullYear(),s=summer();s.days++;
 if(fresh)send('staff','Assistant coach','The pre-season begins',`<span>All play-offs are over.</span> <span>We train until 31 July by a training week of its own, which you can change.</span> <span>You can also ask other teams for friendly matches, as many as you like or none at all.</span>`,{tab:'Pre-season',action:'Open pre-season',stop:1});
 // friendlies whose day has gone by without you
 for(const f of s.list)if(f.s==='yes'&&f.date<G.date)frAlone(f);
 for(const m of s.ai)if(m[4]===undefined&&m[0]*DAY<G.date)m.push(...frScore(m[1],m[2],m[3]?'youth':'main'));
 for(const f of[...s.list]){
  if(f.s==='sent'&&G.date>=f.due)frAnswer(f);
  else if(f.s==='offer'&&G.date>f.due)f.s='late';
 }
 const left=Math.round((preEnd()-G.date)/DAY);
 if(left>9){if(Math.random()<.11)frAsked('main');if(Math.random()<.07)frAsked('youth');}
 frOthers();
}
// 1 August: what it has brought, and the lineups go back to the rules of the league
function summerEnds(){
 const s=G.summer;s.over=1;
 const done=s.list.filter(f=>f.s==='done'),won=done.filter(f=>f.x>f.y).length,up=G.squad.filter(p=>s.base?.[p.id]!==undefined&&rating(p)>s.base[p.id]).map(p=>[p,rating(p)-s.base[p.id]]).sort((a,b)=>b[1]-a[1]);
 if(s.days>5)send('staff','Assistant coach','The pre-season is over',`<span>Days of preparation: ${s.days}.</span> <span>Friendly matches: ${done.length}, won: ${won}.</span> ${up.length?`<span>Players who got better: ${up.length}.</span> <span>${up.slice(0,8).map(([p,n])=>`${p.name} (+${n})`).join(', ')}.</span>`:''}`,{tab:'Training',action:'Open training'});
 // the career has to stay small
 delete s.ai;delete s.base;s.ai=[];s.list=s.list.filter(f=>f.s==='done');
 dropCupPlayers();capMain();if(!ready())autoPick();
}
// ---- what a friendly leaves behind ----
// tired legs, and something learned; "part" is how long the match was, 1 for three times twenty minutes
function workOff(mine,part){
 const tiredness=id=>{const t=G.tactics[Math.floor(G.lineup.indexOf(id)/5)];return!t?20:t.press==='High'?26:t.press==='Low'?14:20;};
 // the fewer who take turns, the harder each of them works
 const workload=p=>{const slot=G.lineup.indexOf(p.id);if(p.gk||slot<0)return 1;const q=shiftTurns(slot%5===1||slot%5===2?shiftPlan().def:shiftPlan().att);return clamp(q.filter(l=>l===Math.floor(slot/5)).length/q.length*3,.3,1.6);};
 const better=[];
 for(const p of teamPool('main')){
  if(!mine.some(m=>m.id===p.id))continue;
  p.fit=Math.max(30,p.fit-Math.round((p.gk?8:tiredness(p.id)*.6*workload(p))*(1.5-p.phy/125)*part)+(G.fac.medical-1)+Math.round(staffPower('physio')));
  p.fit=Math.min(100,p.fit);
  if(rating(p)<p.pot&&Math.random()<learnChance(p)*MATCH_LEARN&&develop(p))better.push(p.name);
 }
 return better;
}
function frAfter(f,mine,att){
 for(const p of mine){facilityTraining(p);staffTraining(p);}
 const better=workOff(mine,leagueMinutes(myDiv().tier)/20),money=f.home?ticketMoney(undefined,FR_PULL):0;
 if(money)book('tickets',money);
 f.s='done';if(f.home||att)f.att=att||crowd(undefined,FR_PULL).total;
 const c=G.clubs[f.opp].name;
 send('match','Assistant coach',`Friendly match: ${G.clubs[0].name} – ${c} ${f.x}:${f.y}${otMark(otKind(f.ot))}`,`<span>${f.x>f.y?'We won the friendly match.':'We lost the friendly match.'}</span>${money?` <span>Tickets brought in ${eur(money)}.</span>`:''}${better.length?` <span>Learned something: ${better.join(', ')}.</span>`:''}`,{tab:'Pre-season',action:'Open pre-season'});
}
const FR_PULL=.35;
// your match has been played on the floor (see settleMatch)
function friendlySettle(next,mine,hurt){
 const f=next.friendly,[x,y]=score;
 Object.assign(f,{x,y,ot:endedBy(),st:keepMatch()});
 frAfter(f,mine,gate);
 G.day++;
 G.news=`${x>y?'Won':'Lost'} ${x}:${y}${overtime?' after overtime':''} against ${G.clubs[f.opp].name}.`;
 restorePlans();
 hurtAfter(hurt,true);if(verdicts.length)f.st.v=verdicts;
 save();render();
}
function juniorsAfter(f){
 const chance=(.3+G.fac.academy*.07)*(1+staffPower('youth')*.07+staffPower('yassist')*.04)*.3;
 for(const p of new Set(matchLineup('youth').slice(0,GK1+1).filter(Boolean))){
  if(rating(p)<p.pot&&Math.random()<chance)develop(p);
  p.fit=Math.max(30,Math.min(100,(p.fit??100)-Math.max(0,Math.round((p.gk?8:12)*.85*(1.5-p.phy/125))-(G.fac.medical-1))));
  if(!isOut(p)&&Math.random()<matchRisk(p,healthCare()))fallOut(p,Math.random()<.2,true,0);
 }
 f.s='done';
}
function youthFriendlyDone(id,{x,y,ot,st}){
 const f=(G.summer?.list||[]).find(f=>f.id===id);if(!f||f.s==='done')return;
 Object.assign(f,{x,y,ot,st:st||tellJuniors('youth',f.opp,f.home,{x,y,ot})});juniorsAfter(f);
}
// a friendly nobody went to watch
function frAlone(f){
 const c=G.clubs[f.opp];
 if(!c||c.gone&&f.k==='main'||!(f.k==='youth'?c.youth:c.players)?.length){f.s='off';return;}
 const[x,y,ot]=frScore(0,f.opp,f.k);
 if(f.k==='youth'){youthFriendlyDone(f.id,{x,y,ot});return;}
 if(!ready())autoPick();
 const mine=starters().slice(0,GK1+1).filter(Boolean),shot=ot==='SO'?1:0;
 Object.assign(f,{x,y,ot,st:inventMatch({names:[G.clubs[0].name,c.name],home:f.home,x,y,ot,seen:[[0,x-(x>y?shot:0)],[f.opp,y-(y>x?shot:0)]].map(([i,n])=>({...drawMatch(i,n),takers:bestTakers(turnout(i))})),minutes:leagueMinutes(myDiv().tier),extra:OVERTIME[leagueRules(myDiv().tier)].minutes})});
 frAfter(f,mine);
 for(const p of mine)if(!isOut(p)&&Math.random()<matchRisk(p,healthCare()))fallOut(p,Math.random()<.2,true,0);
}
// ---- straight to 1 August ----
// Every day is lived through all the same: training, the change of season, the friendlies already agreed. It stops when
// something cannot go on without you: too many players, or a signing that has to be confirmed
function skipSummer(){
 if(passing)return;
 if(overLimit()){tab='Home';render();return;}
 passing=true;
 const box=document.body.appendChild(Object.assign(document.createElement('div'),{className:'daypass'}));box.setAttribute('role','status');
 const from=G.date,to=preEnd()+DAY;
 const show=()=>{const d=new Date(G.date);box.innerHTML=`<div class="daybox"><div class="page"><small>Pre-season</small><b>${d.getUTCDate()}</b><span>${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}</span></div><div class="preline"><i style="width:${Math.round(clamp((G.date-from)/(to-from),0,1)*100)}%"></i></div></div>`;};
 const end=()=>{passing=false;halted=null;box.remove();tab=bids().some(b=>b.state==='agreed')?'Messages':'Home';card=teamShown=squadShown=null;if(tab==='Messages'){msgFilter='all';openMsg=G.messages.find(m=>m.bid!==undefined&&bidFor(m.bid)?.state==='agreed')?.id??openMsg;}save();render();};
 const piece=()=>{
  const until=performance.now()+30;let stop=false;
  try{withLore(()=>{while(!stop&&performance.now()<until){
   if(overLimit()||!G.po&&G.date>=Date.UTC(seasonStartYear(),7,1)){stop=true;break;}
   for(const f of friendlies())if(f.s==='yes'&&f.date<=G.date)frAlone(f);
   if(G.po&&G.date>=seasonEndDay()){startSeason();stop=bids().some(b=>b.state==='agreed');break;}
   G.date+=DAY;saveRun=null;dayPasses();
  }});}catch(e){end();throw e;}
  show();
  if(stop)end();else setTimeout(piece,0);
 };
 show();setTimeout(piece,0);
}
// ---- the pages ----
// where a friendly stands, with its buttons when it is your turn
function frButtons(f){
 if(!f)return'<small>This friendly is no longer open.</small>';
 if(f.s==='offer'&&f.date>G.date){const no=frClash(f);return`<button class="go" data-fryes="${f.id}" ${no?'disabled':''}>Accept</button><button data-frno="${f.id}">Decline</button>${no?'<small>One of your teams already plays around that day.</small>':''}`;}
 if(f.s==='yes'&&f.date>G.date)return`<small class="cin">Agreed</small> <button data-frno="${f.id}">Call off</button>`;
 if(f.s==='sent')return`<small>Waiting for their answer</small> <button data-frno="${f.id}">Withdraw</button>`;
 if(f.s==='done')return fxScore(f,{me:G.clubs[0].name,opp:G.clubs[f.opp].name,home:f.home});
 return`<small>${{yes:'Agreed',no:'They declined',off:'Called off',late:'You did not answer in time',offer:'You did not answer in time'}[f.s]||''}</small>`;
}
let frAge='men',frRegion='',frLeague='',frWhose='league';
// the teams to choose from: {name, i: the club, or ask: a side whose club is looked up when you write to it, level}
function frLeagues(){
 const own=new Set([0,...myResIds(),...YSIDES.map(yIndex)]);
 if(frAge!=='u19')return DIVS.filter(d=>divRegion(d)===frRegion).map(d=>({d,ids:members(d.id).filter(i=>!own.has(i)&&!isB(G.clubs[i]))})).filter(l=>l.ids.length).map(({d,ids})=>({id:d.id,name:d.name,teams:()=>ids.map(i=>({i,name:G.clubs[i].name,level:clubRating(i),club:G.clubs[i]}))}));
 if(frRegion==='cf'){
  const side=i=>({i,name:G.clubs[i].name,level:youthStrength(G.clubs[i]),club:G.clubs[i]}),groups=Object.keys(G.jr.groups).filter(k=>JR_GROUPS[k]&&G.jr.groups[k].length);
  if(groups.length)return groups.map(k=>({id:'jr'+k,name:JR_GROUPS[k].name,teams:()=>G.jr.groups[k].filter(i=>i).map(side)}));
  return[{id:'jr',name:'CE liga and 1. liga juniorů',teams:()=>jrSidesNow().filter(i=>i).map(side)}];
 }
 return Object.keys(JRL).filter(k=>k.slice(2)[0]===frRegion).map(k=>({id:k,name:jrlName(k),teams:()=>JRL_TEAMS[k].map((t,n)=>({ask:k+'|'+n,n,t})).filter(({t,n})=>jrlMine(k,n)===undefined&&!jrlBase(t.name)[1]&&!t.two).map(({t,ask,n})=>{const i=G.clubs.findIndex((c,j)=>j&&c.name===jrlMain(t.name));return{i:i>0?i:undefined,ask,name:t.name,level:jrlPower(k,n),club:G.clubs[i]};})}));
}
function frPick(){
 const regions=LREGIONS.map(r=>[String(r[0]),r[1]]).filter(([r])=>{const was=frRegion;frRegion=r;const any=frLeagues().length;frRegion=was;return any;});
 if(!regions.some(r=>r[0]===frRegion))frRegion=frAge==='u19'?G.jr?.reg?G.jr.reg.k.slice(2)[0]:'cf':divRegion(myDiv());
 if(!regions.some(r=>r[0]===frRegion))frRegion=regions[0]?.[0]||'cf';
 const leagues=frLeagues();
 if(!leagues.some(l=>l.id===frLeague))frLeague=(leagues.find(l=>l.id===myDiv().id)||leagues[0])?.id||'';
 return{regions,leagues,league:leagues.find(l=>l.id===frLeague)};
}
// (a club of a regional junior league gets its players when it is needed)
function frWrite(at){
 const k=frAge==='u19'?'youth':'main';
 if(/\|/.test(at)){const[l,n]=at.split('|');const i=yOpponent(l,+n);if(i>0)frInvite(k,i);}else frInvite(k,+at);
}
const preButtons=()=>{
 const last=!!G.po&&G.date>=seasonEndDay();
 return`<div class="row">${last?'<button class="go" data-next="1">Go to 1 July, the new season</button>':'<button class="go" data-day="next">Next day</button><button data-day="week">Next week</button>'}<button data-skipsummer="1">Skip to 1 August</button></div><small>Skipping loses nothing: the training goes on, and friendly matches already agreed are played without you.</small>`;
};
// the top of the home page between two seasons
function preCard(){
 const next=friendlyNext(),today_=next&&next.date===G.date,left=Math.round((preEnd()+DAY-G.date)/DAY),waits=friendlies().filter(f=>f.s==='offer').length,me=G.clubs[0];
 const over=G.po?`<p>Season over: you finished ${table().indexOf(me)+1}. in the ${myDiv().name}. Prize money ${eur(prize(table().indexOf(me)+1)+playoffPrize())}</p>${leaverNote()}<p>Contracts run out on 30 June. Until then you can still renew them and sign players.</p>`:'';
 const sponsors=openSlots().length?'<p><b>Sign your sponsors in Messages first.</b> <button class="link" data-tab="Messages">Open messages</button></p>':'';
 const badge=(i,n)=>`<div>${crest(G.clubs[i].name,54)}<b>${i?`<button class="name" data-team="${i}">${G.clubs[i].name}</button>`:G.clubs[i].name}</b><small>rating ${i||ready()?Math.round(clubRating(i)):'–'}</small></div>`;
 const match=today_?`<small>Friendly match · ${next.time} · ${next.home?'home':'away'}</small><div class="versus">${next.home?badge(0):badge(next.opp)}<span>vs</span>${next.home?badge(next.opp):badge(0)}</div>
  <div class="row"><button class="go" data-go="watch" ${ready()&&!openSlots().length?'':'disabled'}>Watch in 3D</button><button data-go="instant" ${ready()&&!openSlots().length?'':'disabled'}>Instant result</button></div>${ready()?'':'<b>Pick a full lineup in Squad first.</b>'}`:'';
 return`<div class="card hero"><h2>Pre-season <small>${left} days until 1 August</small></h2>${over}${sponsors}${match||`<p>${next?`Next friendly match: <b>${G.clubs[next.opp].name}</b>, ${dayLong(next.date)}, ${next.time}, ${next.home?'at home':'away'}`:'No friendly match agreed.'}</p>`}
 <div class="row"><button data-tab="Pre-season">Friendly matches${waits?` <em class="count">${waits}</em>`:''}</button><button data-tab="Training">Training plan</button></div>${weekStrip()}${match?'<div class="row"><button data-skipsummer="1">Skip to 1 August</button></div>':preButtons()}</div>`;
}
function preseasonPage(){
 if(!preSeason())return'<div class="card"><p>The pre-season starts when all play-offs are over and lasts until 31 July.</p></div>';
 const s=summer(),order={offer:0,yes:1,sent:2,done:3,late:4,no:5,off:6},list=s.list.filter(f=>f.by==='me'||!['late','off'].includes(f.s)).sort((a,b)=>order[a.s]-order[b.s]||(a.date||a.due)-(b.date||b.due));
 const rows=list.map(f=>`<div class="frrow ${f.s==='offer'?'on':''}"><span class="when">${f.date?`<b>${dayLong(f.date).slice(0,-5)}</b> <small>${f.time}</small>`:'<small>–</small>'}</span><span class="tag">${f.k==='main'?'Men':'U19'}</span><span class="who">${teamLink(f.opp)}${f.date?` <small>${f.home?'home':'away'}</small>`:''}</span><span class="acts">${frButtons(f)}</span></div>`).join('');
 const{regions,leagues,league}=frPick(),k=frAge==='u19'?'youth':'main',mine=frLevel(0,k);
 const pick=(key,label,options,now)=>`<label>${label}<select data-${key}="1">${options.map(([v,t,off])=>`<option value="${v}" ${v===now?'selected':''} ${off?'disabled':''}>${t}</option>`).join('')}</select></label>`;
 const teams=league?league.teams().sort((a,b)=>b.level-a.level):[];
 const ask=t=>{const f=t.i!==undefined&&s.list.filter(f=>f.k===k&&f.opp===t.i).at(-1);
  if(f&&['sent','offer','yes'].includes(f.s))return`<small>${{sent:'Waiting for their answer',offer:'Waiting for your answer',yes:'Agreed'}[f.s]}</small>`;
  if(f?.s==='no')return'<small>They declined</small>';
  return`<button class="mini blue" data-frask="${t.i??t.ask}">Invite</button>`;};
 const near=m=>frWhose==='all'||[m[1],m[2]].some(i=>m[3]?!G.jr?.reg:G.clubs[i].div===myDiv().id),others=s.ai.filter(near),played=others.filter(m=>m[4]!==undefined).sort((a,b)=>b[0]-a[0]).slice(0,12),coming=others.filter(m=>m[4]===undefined).sort((a,b)=>a[0]-b[0]).slice(0,12);
 const other=m=>`<tr><td class="left">${dayShort(m[0]*DAY)}</td><td><small>${m[3]?'U19':'Men'}</small></td><td class="left"><div>${teamLink(m[1])}</div><div>${teamLink(m[2])}</div></td><td>${m[4]===undefined?'':`<b>${m[4]}:${m[5]}</b>${otMark(otKind(m[6]))}`}</td></tr>`;
 return`${G.summer&&friendlyNext()?.date===G.date?'<div class="card"><p><b>Your friendly match is today.</b></p><button class="go" data-tab="Home">Go to the match</button></div>':`<div class="card hero"><h2>Pre-season <small>until 31 July</small></h2>${preButtons()}</div>`}
 <div class="card scroll"><h2>Our friendly matches <small>${s.list.filter(f=>f.s==='yes'||f.s==='done').length}</small></h2><small>They count in no table. Any player of your club may play in them, there is no limit for players and goalkeepers from your other teams.</small>
 ${rows?`<div class="frlist">${rows}</div>`:'<p>No friendly matches yet. Invite a team below, or wait until somebody invites you.</p>'}</div>
 <div class="card scroll"><h2>Invite a team</h2><small>They answer in Messages within a few days, with the date and the place, or turn you down. You then accept or decline.</small>
 <div class="filters">${pick('frage','Teams',ED_AGES.map(([v,t,on])=>[v,on?t:t+' (not in the game yet)',!on]),frAge)}${pick('frregion','Region',regions,frRegion)}${pick('frleague','League',leagues.map(l=>[l.id,l.name]),frLeague)}</div>
 <p><small>Our rating: ${Math.round(mine)}</small></p>
 <div class="frlist frinv">${teams.map(t=>`<div class="frrow"><span class="who">${t.i!==undefined?teamLink(t.i):crest(jrlMain(t.name))+t.name}</span><span class="info"><small>Rating ${Math.round(t.level)}</small>${t.club?` <small>· ${frKm(0,G.clubs.indexOf(t.club))} km</small>`:''}</span><span class="acts">${ask(t)}</span></div>`).join('')}</div></div>
 <div class="card scroll"><h2>Friendly matches of the other teams</h2><div class="row chips">${[['league','Our league'],['all','All teams']].map(([v,t])=>`<button data-frwhose="${v}" class="${frWhose===v?'on':''}" aria-pressed="${frWhose===v}">${t}</button>`).join('')}</div>
 ${played.length+coming.length?`<table class="frother"><tr><th class="left">Date</th><th></th><th class="left">Opponents</th><th>Result</th></tr>${coming.reverse().map(other).join('')}${played.map(other).join('')}</table>`:'<p><small>Nothing agreed yet.</small></p>'}</div>`;
}
