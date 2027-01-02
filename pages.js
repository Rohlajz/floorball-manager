// home page and inbox
let openMsg=null,msgFilter='all',clubTab='finances';
// what a page is called where it differs from its short name
const PAGE_NAMES={Leagues:'Leagues and cups',Squad:'Squads',Youth:'Squads'};
const PAGES=[['Home','⌂'],['Messages','✉'],['Squad','☰'],['Squad numbers','#'],['Training','◎'],['Staff','✚'],['Contracts','✍'],['Transfers','⇄'],['Scouting','⌕'],['Leagues','♛'],['Club','⚙']];
const navButtons=()=>[PAGES[0],...(preSeason()?[['Pre-season','☀']]:[]),...PAGES.slice(1),['Hall of fame','♜']].map(([t,i])=>`<button data-tab="${t}" class="${t===tab||t==='Squad'&&tab==='Youth'?'on':''}"><i aria-hidden="true">${i}</i><span>${PAGE_NAMES[t]||t}</span>${t==='Messages'&&unread()?`<em>${unread()}</em>`:t==='Contracts'?expiringMark():t==='Pre-season'&&friendlies().some(f=>f.s==='offer')?`<em>${friendlies().filter(f=>f.s==='offer').length}</em>`:''}</button>`).join('')+'<button class="newcareer" data-reset="1"><i aria-hidden="true">↺</i><span>New career</span></button>'+(isOwner?`<button data-tab="Settings" class="${tab==='Settings'?'on':''}"><i aria-hidden="true">🛠</i><span>Settings</span></button>`:'');
function clubPage(){
 return`<div class="row sub">${[['finances','Finances'],['facilities','Facilities']].map(([v,t])=>`<button data-club="${v}" class="${clubTab===v?'on':''}">${t}</button>`).join('')}</div>`+(clubTab!=='facilities'?budgetCard()+ticketCard()+clauseCard()+financeCard()+overviewCards():facilityCards());
}
// Letters that stop the calendar, so that you read them: offers and answers about players and staff, contracts, and
// what the coaches of your other teams ask of you
const pressing=m=>m.type==='transfer'||m.fr!==undefined||!!m.stop||!!m.sbid||!!m.swap;
// the day it was on the way to when such a letter came, so that you can go on from there
let halted=null,lastStop=0;
// days passing: a calendar page turns for each one, faster when there are many
let passing=false;
// until 'po': on to the end of the play-offs, past the matches of your other teams, which play without you
function playDays(date,until=''){
 if(passing)return;
 const newest=G.msgId,letters=()=>G.messages.filter(m=>m.id>=newest&&!m.read&&pressing(m));
 const done=()=>{
  passing=false;halted=null;
  const first=letters().at(-1);
  if(first){openMsg=lastStop=first.id;tab='Messages';card=teamShown=squadShown=null;scrollTo(0,0);msgFilter='all';if(G.date<date&&!(until&&G.po?.done))halted={g:G,date,until};}
  save();render();
 };
 const from=today(),had=!!nextGame(),stop=()=>G.date>from&&(until?!!G.po?.done:sideDue())||G.date>from&&(!had&&(!!nextGame()||!!G.po?.choice)||letters().length>0);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){while(today()<date&&(!nextGame()||today()<nextDate())&&!stop())advanceTo(today()+DAY);done();return;}
 const days=Math.round((date-today())/DAY);if(days<1)return;
 passing=true;
 const pace=until?60:days===1?480:Math.max(40,Math.min(260,1700/days));
 const box=document.body.appendChild(Object.assign(document.createElement('div'),{className:'daypass'}));
 box.setAttribute('role','status');
 const show=()=>{
  const d=new Date(G.date),match=nextGame()&&G.date===nextDate(),mail=G.messages.filter(m=>m.id>=newest);
  box.innerHTML=`<div class="daybox"><div class="sky" style="--pace:${pace}ms"><i></i></div>
  <div class="page ${match?'match':''}" style="--pace:${pace}ms"><small>${d.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})}</small><b>${d.getUTCDate()}</b><span>${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}</span></div>
  <p>${match?'Match day':sideDue()?SIDE_NAMES[sideDue().kind]+' match day':summerBreak(G.date)&&!sideDue()?'Summer break':holiday(G.date)?'National holiday':'Training day'}</p>${match||summerBreak(G.date)?'':`<p class="drill"><i aria-hidden="true">${SESSIONS[sessionKey(G.date)].icon}</i> <span>${SESSIONS[sessionKey(G.date)].name}</span></p><p class="mail">${G.lastSession?.date===G.date&&G.lastSession.better.length?`<span><span>Improved:</span> ${G.lastSession.better.slice(0,3).join(', ')}${G.lastSession.better.length>3?' +'+(G.lastSession.better.length-3):''}</span>`:'&nbsp;'}</p>`}<p class="mail">${mail.length?`✉ ${mail.length} new · ${recur(mail[0].title)}`:'&nbsp;'}</p></div>`;
 };
 const step=()=>{
  if(G.date>=date||nextGame()&&G.date>=nextDate()||stop()){box.remove();done();return;}
  advanceTo(G.date+DAY);show();setTimeout(step,pace);
 };
 step();
}
// too many players (loans coming back): make room before the calendar moves on
const overLimit=()=>G.squad.length>MAX;
// the least useful ones go: to a reserve team with a place for them, or out of the club. Needs a second press
function trimSquad(){
 if(pending!=='trim'){pending='trim';return;}
 pending='';const away=[],down=[];
 const list=[...G.squad].filter(p=>!p.loan).sort((a,b)=>useful(a)-useful(b));
 for(const p of list){
  if(!overLimit())break;if(!canSell(p))continue;
  const k=RES.find(k=>resIndex(k)>=0&&teamList(k).filter(q=>!q.gk===!p.gk).length<(p.gk?RES_ROOM.gk:RES_ROOM.skaters));
  if(k){sendDown(p.id,k);down.push(p.name);}else{leaveSquad(p);away.push(p.name);}
 }
 numberAll();autoPick();
 G.news=`${down.length?`Sent down: ${down.join(', ')}. `:''}${away.length?`Released: ${away.join(', ')}.`:''}`;
}
function overCard(){
 const i=myReserve();
 const acts=p=>{const off=mainSpare(p)?'':'disabled',away=!canSell(p)||justJoined(p)?'disabled':'',loan='loan|'+p.id;
  return`${RES.filter(k=>resIndex(k)>=0).map(k=>`<button data-down="${p.id}" data-kind="${k}" ${off||teamList(k).length>=MAX?'disabled':''}>Send to ${resName(k)}</button> `).join('')}<button data-act="${loan}" ${away}>${pending===loan?'Press again to loan':'Loan out'}</button> <button data-sellnow="${p.id}" ${away}>Sell ${eur(value(p)*.8)}</button>`;};
 return`<div class="card hero scroll"><h2>Too many players: ${G.squad.length} of ${MAX}</h2><p>Remove ${G.squad.length-MAX} before you can go on: ${i>=0?'send someone to the B team, ':''}loan someone out or sell someone.</p><div class="row"><button class="go" data-trim="1">${pending==='trim'?'Press again to confirm':`Let the assistant choose: ${G.squad.length-MAX} least useful`}</button></div><table><tr><th class="left">Player</th><th>Position</th><th>Now</th></tr>${[...G.squad].sort((a,c)=>rating(a)-rating(c)).map(p=>`<tr><td class="left"><button class="name" data-card="${p.id}">${tagName(p)}</button><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${acts(p)}</div></td><td>${p.pos}</td><td>${rating(p)}</td></tr>`).join('')}</table></div>`;
}
function heroCard(){
 if(overLimit())return overCard();
 const next=nextGame(),me=G.clubs[0];
 if(G.po&&G.po.choice)return`<div class="card hero"><h2>Choose your play-off opponent</h2><div class="row">${G.po.choice.options.map(i=>`<button class="go" data-pick="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name}</button>`).join('')}</div></div>`;
 if(preSeason())return preCard();
 if(!next&&waitingPlayoffs()){
  const rows=playoffComing().map(g=>`<tr><td>${dayShort(g.date)}</td><td>${g.time}</td><td class="left">${crest(G.clubs[g.home].name)}${G.clubs[g.home].name}</td><td class="left">${crest(G.clubs[g.away].name)}${G.clubs[g.away].name}</td><td>${oneGame(g.s)?'–':`${g.s.a===g.home?g.s.wa:g.s.wb}:${g.s.a===g.home?g.s.wb:g.s.wa}`}</td><td class="left">${g.s.name}</td></tr>`).join('');
  return`<div class="card hero scroll"><h2>The play-offs go on without you for now</h2>${leaverNote()}<div class="row"><button class="go" data-day="next">Next day</button><button data-day="po">Next play-off matches</button><button data-day="allpo">Simulate the play-offs</button></div>${rows?`<table><tr><th>Date</th><th>Start</th><th class="left">Home</th><th class="left">Away</th><th>Series</th><th class="left">Round</th></tr>${rows}</table>`:''}</div>${weekStrip()}`;
 }
 if(!next){const pos=table().indexOf(me)+1;return`<div class="card hero"><h2>Season over: you finished ${pos}. in the ${myDiv().name}</h2><p>Prize money ${eur(prize(pos)+playoffPrize())}</p>${leaverNote()}<p>The season ends on 30 June. Until then you can still renew contracts and sign players.</p>${today()<seasonEndDay()?'<div class="row"><button class="go" data-day="next">Next day</button><button data-day="week">Next week</button></div>':''}<div class="row">${today()<seasonEndDay()?'<button data-skipsummer="1">Skip to 1 August</button>':'<button class="go" data-next="1">Start next season</button>'}</div></div>${weekStrip()}`;}
 const o=G.clubs[next.opp],s=next.series;
 const badge=n=>crest(n,54);
 const mine=`<div>${badge(me.name)}<b>${me.name}</b><small>rating ${ready()?Math.round(clubRating(0)):'–'}</small></div>`;
 const theirs=`<div>${badge(o.name)}<b><button class="name" data-team="${next.opp}">${o.name}</button></b><small>rating ${Math.round(clubRating(next.opp))}</small></div>`;
 // the series score reads like the clubs beside it: home side first
 let middle='<span>vs</span>';
 if(s&&(isAgg(s)?s.n:need(s)>1)){const me=s.a===0?s.wa:s.wb,them=s.a===0?s.wb:s.wa;middle=`<span class="seriesscore" title="${isAgg(s)?'Goals of the first match':'Games won in the series'}"><b>${next.home?me:them} : ${next.home?them:me}</b><small>${isAgg(s)?'1st match':'series'}</small></span>`;}
 return`<div class="card hero"><small>${s?`${s.name} · ${isAgg(s)?s.n?'2nd match, goals added together':'1st of two matches':need(s)===1?'one deciding game':`game ${s.wa+s.wb+1}`}`:next.cup?`Czech Cup · ${next.cup.label} · 3 × ${cupMinutes(next.cup.m,next.cup.slot)} min`:''}${s||next.cup?` · ${dayLong(nextDate())} · ${next.neutral&&next.cup?'Prostějov':next.host?`in the hall of ${G.clubs[next.host].name}`:next.home?'home':'away'}`:''}</small>
 ${kickLines()}
 <div class="versus">${next.home?mine:theirs}${middle}${next.home?theirs:mine}</div>
 ${weekStrip()}
 <div class="row">${today()<nextDate()?'<button class="go" data-day="next">Next day</button><button data-day="match">Go to match day</button>':`<button class="go" data-go="watch" ${ready()&&!openSlots().length?'':'disabled'}>Watch in 3D</button><button data-go="instant" ${ready()&&!openSlots().length?'':'disabled'}>Instant result</button>`}</div>${openSlots().length?'<b>Sign your sponsors in Messages first.</b> <button class="link" data-tab="Messages">Open messages</button>':ready()?'':'<b>Pick a full lineup in Squad first.</b>'}</div>`;
}
// The other club a message comes from: the sender, or the one your secretary has had an answer from or writes about.
// Nothing for what your own people write about your own team. Found once for every message
const msgClubs=new WeakMap();
function msgClub(m){
 if(msgClubs.has(m))return msgClubs.get(m);
 const mine=G.clubs[0].name,theirs=n=>!!n&&n!==mine&&G.clubs.some((c,i)=>i&&c.name===n);
 let name=[m.from,m.club].find(theirs)||'';
 if(!name&&m.from==='Club secretary'){
  const at=(text,n)=>{const k=text.indexOf(n);return k>=0&&!/[\p{L}\d]/u.test((text[k-1]||' ')+(text[k+n.length]||' '))?k:-1;};
  // the one named first; of two that begin there the longer name ("Bulldogs Brno B", not "Bulldogs Brno")
  for(const text of[m.title,m.body]){
   const plain=String(text||'').replace(/<[^>]*>/g,' ').split(mine).join('#'),hits=G.clubs.slice(1).map(c=>[at(plain,c.name),c.name]).filter(h=>h[0]>=0).sort((a,b)=>a[0]-b[0]||b[1].length-a[1].length);
   if(hits.length){name=hits[0][1];break;}
  }
 }
 msgClubs.set(m,name);return name;
}
const msgRow=m=>{const c=msgClub(m);return`<button class="msg ${m.read?'':'new'} ${openMsg===m.id?'on':''}" data-msg="${m.id}"><i class="tag ${m.type}">${MSG_TYPES[m.type]}</i><b>${recur(m.title)}</b><small>${m.from} · ${m.when}</small>${c?`<span class="msglogo">${crest(c,19)}</span>`:''}</button>`;};
const cardHead=(title,tabName,label)=>`<div class="cardhead"><h2>${title}</h2>${tabName?`<button class="link" data-tab="${tabName}">${label}</button>`:''}</div>`;
// C for a cup match, L for a league one, play-off included
const compTag=label=>/^(Czech )?Cup/.test(label)?'<i class="comp cup" title="Cup match">C</i>':'<i class="comp" title="League match">L</i>';
// cup rounds written as short as league ones: GS group stage, R2 to R5, R16, QF, SF, F
function cupShort(label){
 const round=label.slice(label.indexOf('·')+2),n=/^(\d+)/.exec(round);
 return n?'R'+n[1]:{'Round of 16':'R16','Quarter-final':'QF','Semi-final':'SF',Final:'F'}[round]||'GS';
}
// whose fixtures are shown: the main team, the B team or the youth team
let fxTeam='main';
const fxScore=(r,m)=>scoreButton(r,m);
// your teams that play somewhere, for the buttons over the fixtures and over the league table
const homeTeams=()=>[['main','Main team'],...RES.map(k=>[k,resName(k)]),['youth','Youth team'],['yb','Youth B'],['yc','Youth C']].filter(([k])=>isYSide(k)?!!G.jr&&!!ySide(k):!RES.includes(k)||resIndex(k)>=0);
// A fixture takes one row as high as a row of the league table: a long name goes over two lines, and the time and "home"
// or "away" stand under the date. On the home page there are as many of them as teams in the table beside it
let fxRows=12;
const fxOpp=i=>`<td class="left"><button class="name fxopp" data-team="${i}" title="${esc2(G.clubs[i].name)}">${crest(G.clubs[i].name)}<span>${G.clubs[i].name}</span></button></td>`;
const fxTime=(home,time,day='')=>`<small class="fxtime">${day||time?`<span>${[day,time].filter(Boolean).join(' ')}</span> `:''}<span>${home?'home':'away'}</span></small>`;
const fxFrom=(at,len)=>Math.max(0,Math.min((at<0?len:at)-Math.ceil(fxRows/2),len-fxRows));
function fixtureList(all){
 if(RES.includes(fxTeam)&&resIndex(fxTeam)<0||isYSide(fxTeam)&&!ySide(fxTeam))fxTeam='main';
 const tabs=`<div class="row fxtabs">${homeTeams().map(([k,t])=>`<button data-fx="${k}" class="${fxTeam===k?'on':''}">${t}</button>`).join('')}</div>`;
 return tabs+(fxTeam==='main'?mainFixtures(all):sideFixtures(fxTeam,all));
}
// whose league is shown next to the fixtures
let lgTeam='main';
// The table one of your teams stands in: its name, how to open it in full, its lines (a line with "basket" is a
// heading) and your team's place, 0 before its first match
function teamTable(kind){
 const out=(name,open,list)=>{
  const teams=list.filter(l=>!l.basket),at=teams.findIndex(l=>l.me);
  return{name,open,list,place:at>=0&&teams[at].r.p?at+1:0};
 };
 if(kind==='main'||RES.includes(kind)){
  const c=G.clubs[kind==='main'?0:resIndex(kind)],d=divOf(c.div),zone=zones(d);
  return out(`<span>${d.name}</span>`,`data-lgdiv="${d.id}"`,table(d.id).map((x,i)=>({r:x,me:x===c,zone:zone.of(i),link:teamLink(G.clubs.indexOf(x))})));
 }
 if(!G.jr)return null;
 const side=jSide(kind);
 if(side){
  if(G.jrl?.season!==G.season)jrlAdvance();
  const k=side.k,L=G.jrl.leagues[k],line=(i,r,zone,tour)=>({r,me:i===side.n,zone,tour,link:`<button class="name" data-jteam="${k}|${i}">${crest(jrlMain(JRL_TEAMS[k][i].name),20)}${JRL_TEAMS[k][i].name}</button>`});
  let list;
  if(jrlBaskets(k)){
   const v=jrlTourView(k);
   list=v.baskets.flatMap((b,n,all)=>[{basket:n+1},...b.map((i,p)=>line(i,v.rec(i),v.open||v.t===v.last?'':p===0&&n?'up':p===b.length-1&&n<all.length-1?'down':'',v.day(i)?.[0]??(v.open?'–':0)))]);
  }else{
   const marks=jrMarks();
   list=jrlFinal(k).map(i=>line(i,L.rec[i],marks.up.has(k+'|'+i)?'up':marks.down.has(k+'|'+i)?'down':''));
  }
  return out(`<span>${jrlName(k)}</span>`,`data-lgjr="${k}"`,list);
 }
 if(!jrDrawn()){
  const n=G.jr.quali?G.jr.quali.groups.findIndex(g=>g.includes(0)):-1;
  return n<0?null:out(`<span>Qualification</span> · <span>Group</span> ${jrLetter(n)}`,'data-lgjr="q"',jrQualiTable(G.jr.quali.groups[n]).map((i,p)=>({r:G.jr.quali.rec[i],me:i===0,zone:p<2?'up':p===2?'mid':'',link:jrTeam(i)})));
 }
 const g=jrGroupOf(0);if(!g)return null;
 const low=jrMarks().clubs;
 return out(`<span>${JR_GROUPS[g].name}</span>`,`data-lgjr="${g}"`,jrTable(g).map((i,p)=>({r:G.clubs[i].yt,me:i===0,zone:jrZone(g,p)||(low.has(i)?'down':''),link:jrTeam(i)})));
}
// the league table on the home page, with a button and the place for each of your teams
function leagueCard(){
 const teams=homeTeams().map(([k,t])=>[k,t,teamTable(k)]).filter(x=>x[2]);
 if(!teams.some(x=>x[0]===lgTeam))lgTeam='main';
 const shown=teams.find(x=>x[0]===lgTeam)[2],tour=shown.list.some(l=>l.tour!==undefined);
 const head=`<tr><th>Team</th><th>P</th><th>Goals</th>${tour?'<th class="tourpts" title="Points won in this basket round">This round points</th>':''}<th>Pts</th></tr>`;
 // of a league played in baskets only your team's basket is shown, its places counted through all of them
 let n=0,basket=0;for(const l of shown.list)if(l.basket)basket=l.basket;else{l.n=++n;l.in=basket;}
 const own=shown.list.find(l=>l.me)?.in||0;
 const rows=shown.list.filter(l=>!own||(l.basket||l.in)===own).map(l=>l.basket?`<tr class="pause"><td colspan="5"><span>Basket</span> ${l.basket}</td></tr>`:`<tr class="${l.me?'me':''} ${l.zone||''}"><td><div class="lgname"><span>${l.n}.</span>${l.link}</div></td><td>${l.r.p}</td><td>${l.r.gf}:${l.r.ga}</td>${tour?`<td>${l.tour}</td>`:''}<td><b>${l.r.pts}</b></td></tr>`).join('');
 fxRows=Math.max(5,shown.list.filter(l=>!own||(l.basket||l.in)===own).length);
 return`<section class="card scroll">${cardHead(`<button class="headlink" data-tab="Leagues" data-full="1" ${shown.open} title="Open the full table">${shown.name} ›</button>`)}
  ${teams.length>1?`<div class="row fxtabs">${teams.map(([k,t,s])=>`<button data-lgteam="${k}" class="${lgTeam===k?'on':''}" aria-pressed="${lgTeam===k}"><span>${t}</span>${s.place?` <small title="${s.place}. place">${s.place}.</small>`:''}</button>`).join('')}</div>`:''}<table class="homelg">${head}${rows}</table></section>`;
}
// every match of the B team or the youth team this season
function sideMatches(kind){
 if(isYSide(kind))return yMatches(kind);
 const list=[];
 if(kind!=='youth'){
  const b=resIndex(kind);if(b<0)return list;
  const c=G.clubs[b],d=divOf(c.div);if(!d)return list;
  // Rounds already worked out are played, apart from those still waiting for their day. Results are looked up
  // by opponent, because a match that waited is written down after later ones.
  const state=sideState(),waits=Object.values(state.wait).filter(w=>w.kind!=='youth'&&!isYSide(w.kind)&&(w.kind===kind||derbyKind(b,w.opp)===w.kind&&w.opp===b)).length,over=c.p+waits,seen={};let n=0;
  for(let k=0;k<roundsIn(d);k++){
   const s=roundSlot(b,k,d);if(!s)continue;
   const owner=derbyKind(b,s.opp)||kind,early=state.res[owner+k],got=early&&owner!==kind?{...early,x:early.y,y:early.x}:early,past=n++<over&&!state.wait[owner+k];
   let done=got;
   if(past){const pair=s.opp+'|'+s.home,nth=seen[pair]||0;seen[pair]=nth+1;done=(c.games||[]).filter(m=>m.round!==null&&m.opp===s.opp&&!!m.home===s.home)[nth];
    // against your main team the result stands in your own list
    if(!done&&s.opp===0){const r=G.results.find(r=>r.round===k);if(r)done={x:r.y,y:r.x,ot:r.ot,st:r.st};}}
   list.push({k,date:s.date,time:s.time,home:s.home,opp:s.opp,label:'R'+(k+1),done,played:past||!!got});
  }
 }else if(G.jr){
  const log=G.jr.log||[];
  for(const m of jrCalendar()){const s=sideState(),done=log.find(x=>!x.po&&x.round===m.n)||s.res['youth'+m.n];list.push({...m,k:m.n,label:jrLabel(m.n),done,played:!!done||!G.jr.reg&&m.n<G.jr.round&&!s.wait['youth'+m.n]});}
  for(const m of log)if(m.po)list.push({po:true,date:m.date,time:jrTime(m.date,m.home,m.opp),home:m.home,opp:m.opp,done:m,played:true});
  for(const m of jrSeriesGames())list.push({...m,po:true});
 }
 return list.sort((a,b)=>a.date-b.date);
}
// the club name a side team plays under
const sideName=kind=>RES.includes(kind)?G.clubs[resIndex(kind)].name:G.clubs[0].name;
function sideFixtures(kind,all){
 const list=sideMatches(kind);
 const at=list.findIndex(m=>!m.played),from=fxFrom(at,list.length);
 const rows=(all?list:list.slice(from,from+fxRows)).map(m=>`<tr class="${m.po?'po':''}"><td>${compTag(m.po?'Play-off':m.label)}</td><td>${m.po?'<span>Play-off</span>':m.label} · ${dayShort(m.date)}${fxTime(m.home,m.time)}</td>${fxOpp(m.opp)}<td>${m.done?fxScore(m.done,{me:sideName(kind),opp:G.clubs[m.opp].name,home:m.home}):m.played?'–':m.sure===false?'<small>if needed</small>':''}</td></tr>`);
 return`<table class="fx"><tr><th title="L league, C cup"></th><th class="left">Date</th><th class="left">Opponent</th><th>Result</th></tr>${rows.join('')}</table>`;
}
// the league a team plays in, beside the title of its fixtures
function sideLeague(kind){
 if(kind==='main')return'';
 return isYSide(kind)?jrlName(ySide(kind).k):kind!=='youth'?divOf(G.clubs[resIndex(kind)].div).name:G.jr.reg?jrlName(G.jr.reg.k):jrDrawn()?JR_GROUPS[jrGroupOf(0)]?.name||'':'Qualification for the CE liga';
}
function mainFixtures(all){
 const played=new Map(G.results.filter(r=>r.round!==null).map(r=>[r.round,r]));
 const dates=leagueDates();
 // every row names its round beside the date
 const row=(label,date,i,home,result,cls='',att,time='')=>{const cup=/^(Czech )?Cup/.test(label),league=cup||/^R\d/.test(label),when=date?dayShort(date):'',short=cup?cupShort(label):label;
  return`<tr class="${cls}${league?'':' po'}"><td>${compTag(label)}</td><td title="${label}">${league?`${short} · ${when}${fxTime(home,time)}`:`<span class="fxpo">${label}</span>${fxTime(home,time,when)}`}</td>${fxOpp(i)}<td>${result}</td><td>${home?att??'':''}</td></tr>`;};
 const pause=text=>`<tr class="pause"><td colspan="5">${text}</td></tr>`;
 const score=r=>fxScore(r,{me:G.clubs[0].name,opp:r.name,home:r.home});
 const rows=[],add=(t,html,done)=>rows.push({t,html,done});
 // the whole regular season, cup and play-off games, in the order of their days
 for(let r=0;r<roundsTotal();r++){
  const g=fixtures(r).find(f=>f.includes(0)),home=g[0]===0,done=played.get(r);
  // a longer gap is named: the one over Christmas, or how long there is no league match
  if(all&&r&&dates[r]-dates[r-1]>2*WEEK){const xmas=Date.UTC(seasonStartYear(),11,25);add(dates[r]-DAY,pause(dates[r-1]<xmas&&dates[r]>xmas?'Christmas and New Year break':`Break: ${Math.round((dates[r]-dates[r-1])/WEEK)} weeks without a league match`),true);}
  const slot=roundSlot(0,r);
  add(slot.date,row('R'+(r+1),slot.date,home?g[1]:g[0],home,done?score(done):r<G.round?'–':'',r===G.round&&!G.po&&!cupMine()?'me':'',done&&(done.att??'–'),slot.time),r<G.round);
 }
 // (the lowest leagues end with their last round)
 if(all&&(myDiv().tier<5||inFive(myDiv())))add(playoffDate(0)-DAY,pause(`One week break, play-off from ${dayShort(playoffDate(0))}`),true);
 for(const r of G.results.filter(r=>r.round===null))add(r.date,row(r.label,r.date,r.opp,r.home,score(r),'',r.att??'–',matchTime(r.date,r.home,r.opp)),true);
 for(const f of G.summer?.list||[])if((f.s==='yes'||f.s==='done')&&f.date>=seasonStart()&&f.date<=seasonEndDay()&&f.k==='main')add(f.date,`<tr class="po"><td><i class="comp fr" title="Friendly match">F</i></td><td><span class="fxpo">Friendly</span>${fxTime(f.home,f.time,dayShort(f.date))}</td>${fxOpp(f.opp)}<td>${f.s==='done'?fxScore(f,{me:G.clubs[0].name,opp:G.clubs[f.opp].name,home:f.home}):''}</td><td>${f.home?f.att??'':''}</td></tr>`,f.s==='done');
 const next=G.round>=roundsTotal()?leagueNext():null,c=cupMine();
 if(next)seriesGames().forEach((m,k)=>add(m.date,row(m.name,m.date,m.opp,m.home,m.sure?'':'<small>if needed</small>',k?'':'me','',m.time),false));
 if(c)add(c.date,row('Cup · '+c.label,c.date,c.opp,c.home,'',nextGame().cup?'me':'','',c.time||matchTime(c.date,c.home,c.opp)),false);
 rows.sort((a,b)=>a.t-b.t);
 // by default half of them played and half to come
 const at=rows.findIndex(r=>!r.done),from=fxFrom(at,rows.length),shown=(all?rows:rows.slice(from,from+fxRows)).map(r=>r.html);
 return`<table class="fx"><tr><th title="L league, C cup"></th><th class="left">Date</th><th class="left">Opponent</th><th>Result</th><th>Crowd</th></tr>${shown.join('')}</table>`;
}
function homePage(){
 const league=leagueCard(),list=fixtureList(),plays=sideLeague(fxTeam);
 return`${careerButtons()}${sideCard()}${heroCard()}${goalCard()}
 <div class="dash">
  <section class="card">${cardHead('Messages','Messages','Open inbox')}<div class="msgfill"><div>${G.messages.slice(0,12).map(msgRow).join('')}</div></div></section>
  <section class="card">${cardHead('Media')}${freshNews().slice(0,4).map(newsArticle).join('')||'<small>No news in the last seven days.</small>'}</section>
  ${league}
  <section class="card scroll">${cardHead(`<button class="headlink" data-fixtures="1" aria-haspopup="dialog" title="Show the whole season">Fixtures ›</button>${plays?` <small>${plays}</small>`:''}`)}${list}</section>
 </div>`;
}
// The names of your players in a coach's letter open their cards. The page is translated sentence by sentence once it has
// been drawn, so the buttons are put in after that
function linkNames(){
 const box=document.querySelector('.read [data-names]');if(!box||box.querySelector('button'))return;
 const men=myPlayers(),walk=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),texts=[];
 for(let n=walk.nextNode();n;n=walk.nextNode())texts.push(n);
 for(let n of texts)for(;;){
  const found=men.map(p=>[n.data.indexOf(p.name),p]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]||b[1].name.length-a[1].name.length)[0];if(!found)break;
  const[at,p]=found,rest=n.splitText(at),after=rest.splitText(p.name.length),b=Object.assign(document.createElement('button'),{className:'name',textContent:p.name});
  b.dataset.card=p.id;rest.replaceWith(b);n=after;
 }
}
function messagesPage(){
 const list=G.messages.filter(m=>msgFilter==='all'||m.type===msgFilter);
 const m=G.messages.find(x=>x.id===openMsg)||list[0];
 if(m&&!m.read){m.read=true;save();}
 let detail='<p>No messages here yet.</p>';
 if(m){
  let act='',body=recur(m.body);
  const ofr=m.offer?m:m.ofr&&G.messages.find(x=>x.id===m.ofr);
  if(ofr)act=offerButtons(ofr);
  if(m.fr!==undefined)act+=frButtons(friendlies().find(f=>f.id===m.fr));
  const wanted=ofr&&ownPlayer(ofr.offer.pid);
  // after talks about the price the letter still names the first one
  if(m.offer?.tries&&m.offer.state==='open')body+=`<p><b>Their offer now: ${eur(m.offer.price)}</b></p>`;
  if(wanted){body=body.replace(wanted.name,`<button class="name" data-card="${wanted.id}">${wanted.name}</button>`);act+=`<button data-card="${wanted.id}">Player card</button>`;}
  const bid=m.bid!==undefined&&bidFor(m.bid);
  if(bid?.state==='agreed')act+=`<button class="go" data-bidok="${m.bid}">Confirm move</button><button data-bidoff="${m.bid}">Call off</button>`;
  else if(bid)act+=`${bid.state==='counter'?`<button class="go" data-bidok="${m.bid}">Accept terms</button>`:''}<button data-bidedit="${m.bid}">${bid.state==='sent'?'Raise offer':'New offer'}</button><button data-bidoff="${m.bid}">Withdraw</button>`;
  // (the offer for that job may be out to somebody else by now)
  const sb=m.sbid&&(b=>b&&(m.sid===undefined||m.sid===b.id)?b:null)(staffBids()[m.sbid]);
  if(sb?.state==='agreed')act+=`<button class="go" data-sok="${m.sbid}">Confirm move</button><button data-soff="${m.sbid}">Call off</button>`;
  else if(sb)act+=`${sb.state==='counter'?`<button class="go" data-sok="${m.sbid}">Accept terms</button>`:''}<button data-sedit="${m.sbid}">${sb.state==='sent'?'Raise offer':'New offer'}</button><button data-soff="${m.sbid}">Withdraw</button>`;
  const move=m.move&&G.messages.find(x=>x.id===m.move);
  if(move?.offer?.state==='agreed')act+=`<button class="go" data-sell="${m.move}">Confirm move</button><button data-nosell="${m.move}">Call off</button>`;
  if(m.swap){act+=coachButtons(m);setTimeout(linkNames,0);}
  if(m.tab)act+=`<button data-tab="${m.tab}"${m.staffTab?' data-sttab="1"':''}${m.youthClub?` data-youthclub="${m.youthClub}"`:''}>${m.action}</button>`;
  const logo=msgClub(m),at=logo?G.clubs.findIndex(c=>c.name===logo):-1;
  detail=`${at>0?`<button class="readlogo" data-team="${at}" title="${esc2(logo)}" aria-label="${esc2(logo)}">${crest(logo,34)}</button>`:''}<i class="tag ${m.type}">${MSG_TYPES[m.type]}</i><h2>${recur(m.title)}</h2><small>From ${m.from} · ${m.when}</small><div class="body"${m.swap?' data-names="1"':''}>${body}${m.sponsors?sponsorMailBody(m):''}</div><div class="row">${act}</div>`;
 }
 const on=halted?.g===G&&halted.date>today()&&(!nextGame()||today()<nextDate())?`<div class="card halted"><span>The days stopped here, so that you can read this message.</span> <button class="go" data-day="resume">${halted.until?'Continue the play-offs':`Continue to ${dayLong(halted.date)}`}</button></div>`:'';
 return`${on}<div class="row chips">${[['all','All'],...Object.entries(MSG_TYPES)].map(([k,t])=>`<button data-filter="${k}" class="${msgFilter===k?'on':''}">${t}</button>`).join('')}${unread()?'<button class="link" data-readall="1">Mark all as read</button>':''}</div>
 <div class="mail${m&&m.id===lastStop?' now':''}"><div class="card list">${list.map(x=>msgRow(x).replace('class="msg ',`class="msg ${m&&m.id===x.id?'on ':''}`)).join('')||'<small>Nothing yet.</small>'}</div><article class="card read">${detail}</article></div>`;
}
// Leagues page: a bubble with the countries, then one with that country's leagues from top to bottom
const OTHER_COUNTRIES=['Slovakia','Sweden','Finland','Switzerland','International'];
// the whole season in a bubble over the home page
function seasonFixtures(){
 return`<div class="shade" data-close="1"><div class="bubble season" role="dialog" aria-label="Season fixtures"><div class="bhead"><h2>Fixtures · season ${seasonName()}</h2><button data-close="1" aria-label="Close">✕</button></div>${fxTeam==='main'?'':`<p><small>${sideLeague(fxTeam)}</small></p>`}${fixtureList(true)}</div></div>`;
}
// the country's leagues are split like the federation's: the nationwide ones, then each pair of regions
// (the number is that of the region's regional and junior groups)
const LREGIONS=[['cf','český florbal',''],
 [4,'Královéhradecký a Pardubický kraj','HKaPA',/Králov|Pardub/],[1,'Karlovarský a Plzeňský kraj','KVaPL',/Karlovar|Plzeň/],
 [2,'Ústecký a Liberecký kraj','USaLB',/Ústeck|Libereck/],[3,'Praha a Středočeský kraj','PHaSČ',/PH a SČ|Pražsk/],
 [5,'Vysočina a Jihočeský kraj','VYaJČ',/Jihočesk|Vysoč/],[6,'Jihomoravský a Zlínský kraj','JMaZL',/Jihomorav|Zlín/],
 [7,'Olomoucký a Moravskoslezský kraj','OLaMS',/Olomouc|Moravskoslez/]];
const divRegion=v=>v.tier<5?'cf':String(v.tier===5?+(v.name.match(/skupina (\d)/)||[])[1]:(LREGIONS.find(r=>r[3]?.test(v.name))||[])[0]);
function leaguePicker(){
 const d=divOf(shownDiv)||myDiv();
 // (once a country is chosen its window goes away: the next one carries the country's name. Opening Leagues and
 // cups again starts from the countries.)
 const countries=leaguePick!=='country'?'':`<div class="bubble" role="dialog" aria-label="Choose a country"><div class="bhead"><h2>Country</h2><button data-close="1" aria-label="Close">✕</button></div>
  <button data-country="1">${COUNTRY}</button>${OTHER_COUNTRIES.map(n=>`<button disabled>${n}<small>Not in the game yet</small></button>`).join('')}</div>`;
 // the same question as on the Squads page: the men, the women, the juniors (under 19) or the youth (under 17).
 // (No women's leagues and no under-17 leagues are in the game yet: those two have no description and cannot be chosen.)
 const groups=[['men','Men','Leagues and the Czech Cup'],['women','Women',null],['u19','Juniors (U19)','From the CE liga to the 3. liga'],['u17','Youth (U17)',null]];
 const ages=leaguePick!=='country'?`<div class="bubble ages" role="dialog" aria-label="Age groups in ${COUNTRY}"><div class="bhead"><h2>${COUNTRY}</h2><button data-close="1" aria-label="Close">✕</button></div><p>Which leagues do you want to see?</p>${groups.map(([v,t,about])=>about===null?`<button disabled>${t}<small>Not in the game yet</small></button>`:`<button class="${leaguePick==='league'&&leagueAge===v?'on':''}" data-age="${v}" aria-pressed="${leaguePick==='league'&&leagueAge===v}">${t}<small>${about}</small></button>`).join('')}</div>`:'';
 const u19=leagueAge==='u19'&&!!G.jr;
 const mineRegion=u19?(G.jr.reg?G.jr.reg.k.slice(2)[0]:'cf'):divRegion(myDiv());
 const regions=leaguePick!=='league'?'':`<div class="bubble regions" role="dialog" aria-label="Leagues in ${COUNTRY}"><div class="bhead"><h2>${u19?'Juniors (U19)':'Men'}</h2><button data-close="1" aria-label="Close">✕</button></div><div class="rlist">${LREGIONS.map(([id,name,short])=>`<button class="${leagueRegion===String(id)?'on':''}" data-lreg="${id}">${name}${short?` (${short})`:''}${String(id)===mineRegion?'<small>Your league</small>':''}</button>`).join('')}</div></div>`;
 const region=LREGIONS.find(r=>String(r[0])===leagueRegion);
 const tier=(label,buttons)=>buttons.length?`<div class="tier"><em>${label}</em><div>${buttons.join('')}</div></div>`:'';
 const men=()=>{
  const list=DIVS.filter(v=>divRegion(v)===leagueRegion),cup=leagueRegion==='cf'?tier('♛',[`<button data-cup="1" class="cupbtn ${leagueView==='cup'?'on':''}">Czech Cup<small>All clubs</small></button>`]):'';
  return cup+[1,2,3,4,5,6].map(t=>tier(t,list.filter(v=>v.tier===t).map(v=>`<button data-div="${v.id}" class="${v===d?'on':''}">${v.name}${v===myDiv()?'<small>Your league</small>':''}</button>`))).join('');
 };
 const juniors=()=>{
  const page=juniorPage(),on=v=>leagueView==='u19'&&v?'on':'';
  if(leagueRegion==='cf'){
   const items=[...(G.jr.quali?[['q','Qualification']]:[]),['CE','CE liga'],['A','1. liga A'],['B','1. liga B'],['po','Play-off']],mine=G.jr.reg?'':jrGroupOf(0);
   return items.map(([v,t])=>`<button class="${on(page===v)}" data-u19="${v}">${t}${v===mine?'<small>Your league</small>':''}</button>`).join('');
  }
  return['2','3'].map(n=>{
   const keys=Object.keys(JRL).filter(k=>k[0]===n),shown=keys.includes(jrlPick)?jrlPick:keys.includes(G.jr.reg?.k)?G.jr.reg.k:keys[0];
   return tier(n,keys.filter(k=>k.slice(2)[0]===leagueRegion).map(k=>`<button class="${on(page==='l'+n&&shown===k)}" data-u19="${k}">${jrlName(k)}${k===G.jr.reg?.k?'<small>Your league</small>':''}</button>`));
  }).join('');
 };
 const leagues=region&&leaguePick==='league'?`<div class="bubble lgs" role="dialog" aria-label="${region[1]}"><div class="bhead"><h2>${region[2]||region[1]}</h2></div>${u19?juniors():men()}</div>`:'';
 return`<div class="shade left" data-close="1"><div class="bubbles${leaguePick==='league'?' deep':''}">${countries}${ages}${regions}${leagues}</div></div>`;
}
// opens a junior league: q the qualification, po the play-off, CE, A or B, or the key of a regional league
function openJuniors(v){
 leagueView='u19';
 if(['q','po'].includes(v))jrMode=v;else if(v.includes('-')){jrMode='l'+v[0];jrlPick=v;}else{jrMode='table';jrView=v;}
}
// which of the junior pages is being read
function juniorPage(){
 const mode=jrMode||(G.jr.reg?'l'+G.jr.reg.k[0]:G.jr.stage?'po':jrDrawn()?'table':'q');
 return mode==='table'?(jrView==='mine'?jrGroupOf(0):jrView):mode;
}
function leaguePage(){
 const d=divOf(shownDiv)||myDiv(),zone=zones(d);
 // the table, or the play-off bracket; during the play-offs the bracket comes first
 const view=leagueView==='bracket'&&!hasBracket(d)?'table':leagueView||(G.po&&hasBracket(d)?'bracket':'table');
 if(view==='cup')return cupPage();
 if(view==='u19'&&G.jr)return jrCompetition();
 const bar=`<div class="row">${[['table','Table'],['bracket','Playoff bracket'],['stats','Statistics']].filter(([v])=>v!=='bracket'||hasBracket(d)).map(([v,t])=>`<button data-lview="${v}" class="${view===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(view==='stats')return bar+statsTable(d);
 if(view==='bracket')return bar+(G.po?playoffCard(d):bracketPreview(d));
 // an opponent you still have to choose is offered above the table too
 const pick=G.po&&G.po.choice?`<div class="card"><h2>Choose your opponent</h2><div class="row">${G.po.choice.options.map(i=>`<button class="go" data-pick="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name}</button>`).join('')}</div></div>`:'';
 return bar+pick+`<div class="card scroll"><h2>${d.name}</h2>
  <table><tr><th>Team</th><th>P</th><th>W</th><th title="Overtime wins">OW</th><th title="Overtime losses">OL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${table(d.id).map((c,i)=>`<tr class="${c===G.clubs[0]||RES.some(k=>G.clubs[resIndex(k)]===c)?'me':''} ${zone.of(i)}"><td>${i+1}. ${teamLink(G.clubs.indexOf(c))}</td><td>${c.p}</td><td>${c.w}</td><td>${c.ow}</td><td>${c.ol}</td><td>${c.l}</td><td>${c.gf}:${c.ga}</td><td>${c.pts}</td></tr>`).join('')}</table><div class="row"><small>${zone.keys.map(([k,t])=>`<span><i class="key ${k}"></i>${t}</span>`).join(' · ')}</small></div></div>`;
}

// ---- taking a career with you: saved to a file, and read back from one ----
let careerFile=null,careerNote='';
const careerButtons=()=>`<div class="row careerrow">${noCareer?'':'<button data-career="save">Download career</button>'}<button data-career="open">Upload career</button></div>
 ${careerFile?`<div class="card"><h2>${careerFile.career.clubs[0].name}</h2><p>Loading this career erases the one you have now.</p><div class="row"><button class="go" data-career="load">Erase and load</button><button data-career="cancel">Cancel</button></div></div>`:''}
 ${careerNote?`<small role="status">${careerNote}</small>`:''}`;
// a career file is only data: nothing in it may work as part of the page
// (messages carry a little plain formatting, and names that open a player's card; any other tag, or anything that
// could run, is refused)
const safeTag=/<\/?(b|i|u|em|strong|small|br|p|span|div|table|tbody|thead|tr|td|th|ul|ol|li|h[1-6]|button)(\s+(class|title|colspan)="[^"<>=]*"|\s+data-card="\d+")*\s*\/?>/gi;
const unsafeText=v=>/\bon[a-z]+\s*=|javascript:/i.test(v)||/<[a-z!\/?]/i.test(v.replace(safeTag,''));
function readCareer(text){
 let bad=false;
 const data=JSON.parse(text,(k,v)=>{if(typeof v==='string'&&unsafeText(v)||unsafeText(k))bad=true;return v;});
 const c=data?.career;
 return!bad&&data.game==='floorball-manager'&&Array.isArray(c?.squad)&&Array.isArray(c.clubs)&&typeof c.clubs[0]?.name==='string'&&c.season?data:null;
}
async function downloadCareer(){
 save();careerNote='';
 const filename=`Floorball career ${G.clubs[0].name.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()}.json`,data=new Blob([JSON.stringify({game:'floorball-manager',career:G,photos:PHOTOS})],{type:'application/json'});
 try{
  if(window.claude?.use){
   const downloads=await window.claude.use('downloads');
   if(downloads)await downloads.save({filename,data});else careerNote='Downloading is not available in this view.';
  }else{
   const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
 }catch(e){careerNote='The career was not saved.';}
 render();
}
function openCareer(){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{careerFile=file.size<3e7?readCareer(await file.text()):null;}catch(e){careerFile=null;}
  careerNote=careerFile?'':'This file is not a Floorball Manager career.';render();
 };
 input.click();
}
function loadCareer(){
 const data=careerFile;careerFile=null;if(!data)return;
 saveNow();
 const before=localStorage.getItem(KEY),wasNew=noCareer;
 const open=()=>{
  noCareer=choosing=false;sponsorPick={};historyOpen=null;shownDiv=null;card=teamShown=talk=null;squadShown=null;youthClub=0;msgFilter='all';openMsg=null;newsShown=null;fixturesAll=false;leaguePick=null;tab='Home';
  load();
 };
 try{
  delete data.career.live;
  localStorage.setItem(KEY,pack(JSON.stringify(data.career)));localStorage.removeItem(LIVE);
  open();
  if(data.photos&&typeof data.photos==='object'){PHOTOS=data.photos;savePhotos();}
  careerNote='Career loaded.';
 }catch(e){
  // the file could not be used: back to what was there
  if(before){localStorage.setItem(KEY,before);open();}else{localStorage.removeItem(KEY);noCareer=choosing=true;newGame();}
  noCareer=wasNew;choosing=wasNew;careerNote='This file is not a Floorball Manager career.';
 }
}
function careerAction(what){
 if(what==='save')downloadCareer();
 else if(what==='open')openCareer();
 else if(what==='load')loadCareer();
 else careerFile=null;
}
