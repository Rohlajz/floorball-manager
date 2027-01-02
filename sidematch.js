// ---- B team and youth team matches: each is played on its own day ----
// You may watch one when nothing higher is on that day: the main team comes first, then the
// youth team, then the B team. A match nobody watches is played when its day is over.
// G.side holds results not yet put into the tables (res) and matches still to be played
// although the rest of their round is over (wait)
const sideState=()=>G.side?.season===G.season?G.side:(G.side={season:G.season,res:{},wait:{}});
// called while a round is worked out: the result already played, 'wait' for a match on a
// later day, or nothing when it is to be settled now
function sideTake(kind,k,opp,home,date){
 const s=sideState(),key=kind+k,done=s.res[key];
 if(done){delete s.res[key];return done;}
 if(date>G.date){s.wait[key]={kind,k,opp,home,date};return'wait';}
 return null;
}
// which of the two leagues there is; a B team in your own division plays with your round
const sideRuns=kind=>isYSide(kind)?!!G.jr&&!!ySide(kind):kind==='youth'?!!G.jr:resIndex(kind)>=0&&G.clubs[resIndex(kind)].div!==G.clubs[0].div;
// when two of your own teams meet, the match belongs to the higher one, so that it is played once
const derbyKind=(a,b)=>RES.find(k=>resIndex(k)===a||resIndex(k)===b)||null;
const notMine=(kind,m)=>isYSide(kind)?yNotMine(kind,m):RES.includes(kind)&&!m.po&&derbyKind(resIndex(kind),m.opp)!==kind;
const youthWaiting=()=>Object.values(sideState().wait).some(w=>w.kind==='youth');
// the date of one of your matches in the B or youth league
const sideDate=(kind,k)=>sideMatches(kind).find(m=>!m.po&&m.k===k)?.date??0;
// puts a finished match of yours into the tables; x is your score
function sideRecord(kind,k,opp,home,{x,y,ot,st}){
 if(kind!=='youth'){
  const b=resIndex(kind),[h,a,f,g]=home?[b,opp,x,y]:[opp,b,y,x],shot=ot==='SO'?1:0;
  record(h,a,f,g,ot);logGame(h,a,f,g,ot);
  if(st){creditKept(b,0,st);creditKept(opp,1,st);}
  else st=tellReserve(kind,h,a,f,g,ot,[creditGame(h,f-(f>g?shot:0),g-(g>f?shot:0)),creditGame(a,g-(g>f?shot:0),f-(f>g?shot:0))]);
  keepReserve(h,a,st);
  return;
 }
 jrEnter(k,0,opp,x,y,ot);
 (G.jr.log=G.jr.log||[]).push({round:k,x,y,ot,st:st||tellJuniors('youth',opp,home,{x,y,ot})});sidePlayed('youth');
 jrReport(k,opp,home,x,y,ot);
}
// a result of one of your matches, however it was played
function sideApply(kind,m,result){
 if(m.friendly){youthFriendlyDone(m.friendly,result);return;}
 if(isYSide(kind)){yRecord(kind,m,result);return;}
 if(kind==='youth'&&G.jr.reg){jrlRecordOwn(m.k,m.opp,m.home,result);return;}
 const s=sideState(),key=kind+m.k;
 if(!s.wait[key]){
  s.res[key]=result;
  // the tables show it at once, together with the other results of that match day
  if(kind==='youth'){jrDraws();while(G.jr.round<=m.k&&!jrBlocked())jrRound();}
  return;
 }
 delete s.wait[key];sideRecord(kind,m.k,m.opp,m.home,result);
 // the junior play-off is drawn once the last league match is in
 if(kind!=='youth')return;
 jrDraws();
 if(G.jr.round>=jrRounds()&&!G.jr.stage&&!youthWaiting())jrNextStage();
}
function sideRandom(kind,opp,m){
 if(isYSide(kind)){
  const d=(youthStrength(G.clubs[yIndex(kind)])-youthStrength(G.clubs[opp]))/5;
  let[x,y]=madeUpScore(d);const ot=x===y?'SO':false;
  if(ot)Math.random()<.5?x++:y++;
  return{x,y,ot};
 }
 if(kind==='youth'){const got=m?.date&&!m.friendly?jrMine(0,opp,m):jrGame(0,opp);if(got.ot&&jrRules(kind)==='regional')got.ot='SO';return got;}
 const d=(clubRating(resIndex(kind))-clubRating(opp))/5;
 let[x,y]=madeUpScore(d);const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 return{x,y,ot:ot?Math.random()<.35||!OVERTIME[leagueRules(tierOf(resIndex(kind)))].minutes?'SO':'OT':''};
}
// plays, without you, every match of these teams dated before the given day
function sidePass(before,kinds=['youth',...YSIDES,...RES]){
 for(const kind of kinds){
  if(!sideRuns(kind))continue;
  for(const m of sideMatches(kind))if(!m.po&&!m.done&&!m.played&&m.date<before&&!notMine(kind,m))sideApply(kind,m,sideRandom(kind,m.opp,m));
 }
}
// the match you may watch today, if there is one
function sideDue(){
 if(!G.jr)return null;
 const t=today();
 if(nextGame()&&nextDate()===t||weekMatches().some(m=>m.date===t&&(m.tag==='Main'||m.tag==='Cup')))return null;
 const fr=youthFriendly(t);if(fr)return{kind:'youth',m:{friendly:fr.id,opp:fr.opp,home:fr.home,date:fr.date,time:fr.time}};
 for(const kind of['youth',...YSIDES,...RES]){
  if(!sideRuns(kind))continue;
  // lower leagues play twice a day: the one still to come is offered
  const on=sideMatches(kind).filter(m=>m.date===t&&!m.po&&!notMine(kind,m)),m=on.find(m=>!m.done&&!m.played)||on[0];
  // a higher team playing today takes the day, also once its match is over
  if(!m)continue;
  if(!m.done&&!m.played)return{kind,m};
  // (two junior sides of yours in one league always play on the same day: there the lower one follows when
  // the higher one is done)
  const league=MY_U19.includes(kind)?jSide(kind)?.k:null;
  for(const lower of league?MY_U19.slice(MY_U19.indexOf(kind)+1):[]){
   if(jSide(lower)?.k!==league)continue;
   const left=sideMatches(lower).find(m=>m.date===t&&!m.po&&!notMine(lower,m)&&!m.done&&!m.played);
   if(left)return{kind:lower,m:left};
  }
  return null;
 }
 return null;
}
const SIDE_NAMES={youth:'Youth team',yb:'Youth B team',yc:'Youth C team',b:'B team',c:'C team',d:'D team',e:'E team'};
function sideCard(){
 const due=sideDue();if(!due||overLimit())return'';
 const{kind,m}=due,me=isYSide(kind)?`${G.clubs[0].name} ${YLETTER[kind]}`:kind!=='youth'?G.clubs[resIndex(kind)].name:G.clubs[0].name,them=G.clubs[m.opp].name;
 const one=n=>`<div>${crest(n,54)}<b>${n}</b></div>`;
 return`<div class="card hero sidehero"><small><span>${SIDE_NAMES[kind]}</span>${m.friendly?' · <span>Friendly match</span>':''} · <span>${dayLong(m.date)}</span> · <span>${m.time}</span> · <span>${m.host!==undefined?`in the hall of ${G.clubs[m.host].name}`:m.home?'home':'away'}</span></small>
 <div class="versus">${one(m.home?me:them)}<span>vs</span>${one(m.home?them:me)}</div>
 <div class="row"><button class="go" data-side="watch">Watch in 3D</button><button data-side="instant">Instant result</button></div></div>`;
}
// ---- the match itself ----
let sideNow=null;
function sideTeam(kind,i){
 // against another junior side of your own: that one plays as you (or its coach) picked it
 const other=i&&(kind==='youth'||isYSide(kind))?yDerby(kind,i):null;
 if(isYSide(kind)||other){
  if(i&&!other)return yTeam(kind,i);
  // (nobody plays for both: whoever is picked for the team you lead is left out of the other one)
  const own=other||kind,busy=new Set(other?matchLineup(kind).filter(Boolean):[]);
  const six=matchLineup(own).map(p=>p&&busy.has(p)?null:p),all=teamPool(own).filter(p=>!busy.has(p)),lineup=Array.from({length:GK1+1},(_,k)=>six[k]||all.find(p=>!six.includes(p)&&!!p.gk===(k===GK1))||all[k%all.length]);
  return{name:other?G.clubs[i].name:G.clubs[0].name,special:specialFor(lineup,false),tactics:sidePlans(own),
   lineup:lineup.map((p,k)=>({...fit({...atPos(p,k),fit:p.fit??100}),name:tagName(p),ovr:rating(p)})),
   reserve:six[GK1+1]?{...atPos(six[GK1+1],GK1+1),name:tagName(six[GK1+1]),gk:true}:null};
 }
 if(kind!=='youth'){
  const t=side(i||resIndex(kind));
  if(!i)t.tactics=sidePlans(kind);
  return t;
 }
 const c=G.clubs[i],six=i?buildLines(c.youth):matchLineup('youth');
 // a short squad fills the last places with whoever is left, or a team-mate again
 const all=i?c.youth:teamPool('youth'),lineup=Array.from({length:GK1+1},(_,k)=>six[k]||all.find(p=>!six.includes(p)&&!!p.gk===(k===GK1))||all[k%all.length]);
 return{name:c.name,special:specialFor(lineup,false),tactics:i?[0,1,2].map(()=>c.tactics||newPlan({})):sidePlans(kind),
  lineup:lineup.map((p,k)=>({...fit({...atPos(p,k),fit:p.fit??100}),name:tagName(p),ovr:rating(p)})),
  reserve:six[GK1+1]?{...atPos(six[GK1+1],GK1+1),name:tagName(six[GK1+1]),gk:true}:null};
}
// your own plan for a youth or B team match, kept from one match to the next
function sidePlans(kind){
 const all=G.sideTactics||(G.sideTactics={});
 if(!all[kind])all[kind]=[0,1,2].map(l=>newPlan({...(kind==='youth'||isYSide(kind)?G.tactics[l]:G.clubs[resIndex(kind)].tactics)}));
 return all[kind];
}
// with a coach hired you choose before the match: watch him at work, or take charge yourself
function askSide(){
 const due=sideDue();if(!due||overLimit())return;
 const{kind}=due,coach=teamCoach(kind),box=document.body.appendChild(Object.assign(document.createElement('dialog'),{id:'sideask'}));
 box.innerHTML=`<button class="close" data-shut="1" aria-label="Close">✕</button><h2>${SIDE_NAMES[kind]}</h2><p>How do you want to take this match?</p>
  <button class="go" data-take="watch"><b>Only watch</b><small>${coach.name} coaches the team.</small></button>
  <button data-take="manage"><b>Manage the team</b><small>You decide the lineup, tactics, timeout and goalkeeper.</small></button>`;
 box.onclick=e=>{const b=e.target.closest('[data-take]');if(!b&&!e.target.closest('[data-shut]'))return;box.close();if(b)playSide('watch',b.dataset.take==='manage');};
 box.onclose=()=>box.remove();
 box.showModal();
}
// the Squad and Lineups window has changed the team on the floor
function sideChanged(){
 const t=sideTeam(sideNow.kind,0);relineup(t.lineup);newUnits(0,t.special);
}
function playSide(mode,manage){
 const due=sideDue();if(!due||overLimit())return;
 const{kind,m}=due;
 // without a coach the team is yours to manage
 manage=mode==='watch'&&(manage??!teamCoach(kind));
 if(manage)sidePlans(kind);
 jrBusy=kind==='youth'&&!m.friendly?jrClash(m):{};const junior=kind==='youth'||isYSide(kind);
 sideNow={kind,m,manage};opp=m.opp;fanNight=null;atHome=m.home;matchHurt=[];verdicts=[];
 const mine=sideTeam(kind,0);
 // (against another junior side of your own both are called by their letter)
 if(isYSide(kind)&&yDerby(kind,m.opp))mine.name=G.clubs[yIndex(kind)].name;
 kickOff(mine,sideTeam(kind,m.opp),true,false,junior?jrRules(kind):leagueRules(tierOf(resIndex(kind))),
  junior?jrMinutes(kind):leagueMinutes(tierOf(resIndex(kind))),junior||tierOf(resIndex(kind))<=4);settled=false;
 coached=!manage&&!!teamCoach(kind);planTab='squad';
 gate=sideCrowd(kind,m);
 if(mode==='instant'){setupKits(names,m.home?0:1);finishNow();settle();jrBusy={};showQuickReport();return;}
 if(mode==='quick'){runQuick(()=>{settle();jrBusy={};showQuickReport();});return;}
 // noted, so that leaving the page does not give a second try
 sideState().live={kind,m:{k:m.k,opp:m.opp,home:m.home,friendly:m.friendly}};save();
 speed=1;carried=0;seenMarks=0;delete $('report').dataset.whole;$('report').innerHTML='';$('report').classList.remove('closed','quick');
 $('office').style.display='none';$('match').style.display='block';
 $('plans').innerHTML='';inWindow=false;setupKits(names,m.home?0:1);
 endReplay();clearReel();
 document.documentElement.classList.add('inmatch');
 // a youth day of two matches may be in the hall of a third team
 startView(5,m.host===undefined?names[m.home?0:1]:G.clubs[m.host].name,m.home?0:m.host??m.opp);hud();
}
// youth and reserve matches draw far smaller crowds than the first team: a share of the host's home crowd
const SIDE_CROWD={youth:.22,yb:.12,yc:.1,b:.28,c:.15};
function sideCrowd(kind,m){
 const from=m.host??m.opp,host=m.home?0:mainOf(from)>=0?mainOf(from):from;
 return Math.max(5,Math.round(crowdBase(G.clubs[host])*SIDE_CROWD[kind]*(.75+Math.random()*.5)));
}
function sideSettle(){
 settled=true;jrBusy={};document.documentElement.classList.remove('inmatch');
 const{kind,m}=sideNow,[x,y]=score;
 delete sideState().live;
 sideApply(kind,m,{x,y,ot:endedBy(),st:keepMatch()});
 G.news=`${SIDE_NAMES[kind]} ${x>y?'won':'lost'} ${x}:${y}${overtime?' after overtime':''} against ${G.clubs[m.opp].name}.`;
 save();render();
}
// left in the middle of one: it is played to a result without you
addEventListener('load',()=>{
 const was=G.side?.season===G.season&&G.side.live;if(!was)return;
 delete G.side.live;sideApply(was.kind,was.m,sideRandom(was.kind,was.m.opp));save();render();
});
