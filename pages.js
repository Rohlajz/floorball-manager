// home page and inbox
let openMsg=null,msgFilter='all',clubTab='finances';
// what a page is called where it differs from its short name
const PAGE_NAMES={Leagues:'Leagues and cups',Youth:'Youth and reserve teams'};
const PAGES=[['Home','⌂'],['Messages','✉'],['Squad','☰'],['Staff','✚'],['Contracts','✍'],['Youth','★'],['Transfers','⇄'],['Scouting','⌕'],['Leagues','♛'],['Club','⚙']];
const navButtons=()=>[...PAGES,['Hall of fame','♜']].map(([t,i])=>`<button data-tab="${t}" class="${t===tab?'on':''}"><i aria-hidden="true">${i}</i><span>${PAGE_NAMES[t]||t}</span>${t==='Messages'&&unread()?`<em>${unread()}</em>`:''}</button>`).join('')+'<button class="newcareer" data-reset="1"><i aria-hidden="true">↺</i><span>New career</span></button>'+(isOwner?`<button data-tab="Settings" class="${tab==='Settings'?'on':''}"><i aria-hidden="true">🛠</i><span>Settings</span></button>`:'');
function clubPage(){
 return`<div class="row sub">${[['finances','Finances'],['facilities','Facilities']].map(([v,t])=>`<button data-club="${v}" class="${clubTab===v?'on':''}">${t}</button>`).join('')}</div>`+(clubTab!=='facilities'?budgetCard()+ticketCard()+clauseCard()+financeCard()+overviewCards():facilityCards());
}
// days passing: a calendar page turns for each one, faster when there are many
let passing=false;
function playDays(date){
 if(passing)return;
 const done=()=>{passing=false;save();render();};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){advanceTo(date);done();return;}
 const days=Math.round((date-today())/DAY);if(days<1)return;
 passing=true;
 const pace=days===1?900:Math.max(160,Math.min(450,2600/days)),newest=G.msgId;
 const box=document.body.appendChild(Object.assign(document.createElement('div'),{className:'daypass'}));
 box.setAttribute('role','status');
 const show=()=>{
  const d=new Date(G.date),match=nextGame()&&G.date===nextDate(),mail=G.messages.filter(m=>m.id>=newest);
  box.innerHTML=`<div class="daybox"><div class="sky" style="--pace:${pace}ms"><i></i></div>
  <div class="page ${match?'match':''}" style="--pace:${pace}ms"><small>${d.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})}</small><b>${d.getUTCDate()}</b><span>${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}</span></div>
  <p>${match?'Match day':holiday(G.date)?'National holiday':'Training day'}</p><p class="mail">${mail.length?`✉ ${mail.length} new · ${mail[0].title}`:'&nbsp;'}</p></div>`;
 };
 const step=()=>{
  if(G.date>=date||nextGame()&&G.date>=nextDate()){box.remove();done();return;}
  advanceTo(G.date+DAY);show();setTimeout(step,pace);
 };
 step();
}
// too many players (loans coming back): make room before the calendar moves on
const overLimit=()=>G.squad.length>MAX;
function overCard(){
 const i=myReserve(),b=G.clubs[i];
 const acts=p=>{const off=canSell(p)?'':'disabled',loan='loan|'+p.id;
  return`${i>=0?`<button data-down="${p.id}" ${off||b.players.length>=MAX?'disabled':''}>Send to B team</button> `:''}<button data-act="${loan}" ${off}>${pending===loan?'Press again to loan':'Loan out'}</button> <button data-sell="${p.id}" ${off}>Sell ${eur(value(p)*.8)}</button>`;};
 return`<div class="card hero scroll"><h2>Too many players: ${G.squad.length} of ${MAX}</h2><p>Remove ${G.squad.length-MAX} before you can go on: ${i>=0?'send someone to the B team, ':''}loan someone out or sell someone.</p><table><tr><th class="left">Player</th><th>Position</th><th>Now</th></tr>${[...G.squad].sort((a,c)=>rating(a)-rating(c)).map(p=>`<tr><td class="left"><button class="name" data-card="${p.id}">${tagName(p)}</button><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${acts(p)}</div></td><td>${p.pos}</td><td>${rating(p)}</td></tr>`).join('')}</table></div>`;
}
function heroCard(){
 if(overLimit())return overCard();
 const next=nextGame(),me=G.clubs[0];
 if(G.po&&G.po.choice)return`<div class="card hero"><h2>Choose your play-off opponent</h2><div class="row">${G.po.choice.options.map(i=>`<button class="go" data-pick="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name}</button>`).join('')}</div></div>`;
 if(!next){const pos=table().indexOf(me)+1;return`<div class="card hero"><h2>Season over: you finished ${pos}. in the ${myDiv().name}</h2><p>Prize money ${eur(prize(pos)+playoffPrize())}</p>${leaverNote()}<button class="go" data-next="1">Start next season</button></div>`;}
 const o=G.clubs[next.opp],s=next.series;
 const badge=n=>crest(n,54);
 const mine=`<div>${badge(me.name)}<b>${me.name}</b><small>rating ${ready()?Math.round(teamRating(G.squad)):'–'}</small></div>`;
 const theirs=`<div>${badge(o.name)}<b><button class="name" data-team="${next.opp}">${o.name}</button></b><small>rating ${Math.round(teamRating(o.players))}</small></div>`;
 // the series score reads like the clubs beside it: home side first
 let middle='<span>vs</span>';
 if(s&&need(s)>1){const me=s.a===0?s.wa:s.wb,them=s.a===0?s.wb:s.wa;middle=`<span class="seriesscore" title="Games won in the series"><b>${next.home?me:them} : ${next.home?them:me}</b><small>series</small></span>`;}
 return`<div class="card hero"><small>${s?`${s.name} · ${need(s)===1?'one deciding game':`game ${s.wa+s.wb+1}`}`:next.cup?`Czech Cup · ${next.cup.label} · 3 × ${cupMinutes(next.cup.m,next.cup.slot)} min`:`Next match · Round ${G.round+1}`} · ${dayLong(nextDate())} · ${next.neutral&&next.cup?'Prostějov':next.home?'home':'away'}</small>
 <div class="versus">${next.home?mine:theirs}${middle}${next.home?theirs:mine}</div>
 ${weekStrip()}
 <div class="row">${today()<nextDate()?'<button class="go" data-day="next">Next day</button><button data-day="match">Go to match day</button>':`<button class="go" data-go="watch" ${ready()&&!openSlots().length?'':'disabled'}>Watch in 3D</button><button data-go="instant" ${ready()&&!openSlots().length?'':'disabled'}>Instant result</button>`}</div>${openSlots().length?'<b>Sign your sponsors in Messages first.</b> <button class="link" data-tab="Messages">Open messages</button>':ready()?'':'<b>Pick a full lineup in Squad first.</b>'}</div>`;
}
const msgRow=m=>`<button class="msg ${m.read?'':'new'} ${openMsg===m.id?'on':''}" data-msg="${m.id}"><i class="tag ${m.type}">${MSG_TYPES[m.type]}</i><b>${m.title}</b><small>${m.from} · ${m.when}</small></button>`;
const cardHead=(title,tabName,label)=>`<div class="cardhead"><h2>${title}</h2>${tabName?`<button class="link" data-tab="${tabName}">${label}</button>`:''}</div>`;
// C for a cup match, L for a league one, play-off included
const compTag=label=>/^(Czech )?Cup/.test(label)?'<i class="comp cup" title="Cup match">C</i>':'<i class="comp" title="League match">L</i>';
// cup rounds written as short as league ones: GS group stage, R2 to R5, R16, QF, SF, F
function cupShort(label){
 const round=label.slice(label.indexOf('·')+2),n=/^(\d+)/.exec(round);
 return n?'R'+n[1]:{'Round of 16':'R16','Quarter-final':'QF','Semi-final':'SF',Final:'F'}[round]||'GS';
}
function fixtureList(all){
 const played=new Map(G.results.filter(r=>r.round!==null).map(r=>[r.round,r]));
 const dates=leagueDates();
 // every row names its round beside the date
 const row=(label,date,i,home,result,cls='',att)=>{const cup=/^(Czech )?Cup/.test(label),league=cup||/^R\d/.test(label),when=date?dayShort(date):'',short=cup?cupShort(label):label;
  return`<tr class="${cls}${league?'':' po'}"><td>${compTag(label)}</td><td title="${label}">${league?`${short} · ${when}`:`${label} ${when}`}</td><td class="left">${teamLink(i)} <small>${home?'home':'away'}</small></td><td>${result}</td><td>${home?att??'':''}</td></tr>`;};
 const pause=text=>`<tr class="pause"><td colspan="5">${text}</td></tr>`;
 const score=r=>`<b class="res ${r.x>r.y?'w':'l'}">${r.x}:${r.y}${r.ot?' OT':''}</b>`;
 const rows=[],add=(t,html,done)=>rows.push({t,html,done});
 // the whole regular season, cup and play-off games, in the order of their days
 for(let r=0;r<roundsTotal();r++){
  const g=fixtures(r).find(f=>f.includes(0)),home=g[0]===0,done=played.get(r);
  if(all&&r&&dates[r]-dates[r-1]>2*WEEK)add(dates[r]-DAY,pause('Christmas and New Year break'),true);
  add(dates[r],row('R'+(r+1),dates[r],home?g[1]:g[0],home,done?score(done):r<G.round?'–':'',r===G.round&&!G.po&&!cupMine()?'me':'',done&&(done.att??'–')),r<G.round);
 }
 if(all)add(playoffDate(0)-DAY,pause(`One week break, play-off from ${dayShort(playoffDate(0))}`),true);
 for(const r of G.results.filter(r=>r.round===null))add(r.date,row(r.label,r.date,r.opp,r.home,score(r),'',r.att??'–'),true);
 const next=G.round>=roundsTotal()?leagueNext():null,c=cupMine();
 if(next)add(leagueNextDate(),row(next.series.name,leagueNextDate(),next.opp,next.home,'','me'),false);
 if(c)add(c.date,row('Cup · '+c.label,c.date,c.opp,c.home,'',nextGame().cup?'me':''),false);
 rows.sort((a,b)=>a.t-b.t);
 // twelve matches by default: the last six played and the six that follow
 const at=rows.findIndex(r=>!r.done),from=Math.max(0,Math.min((at<0?rows.length:at)-6,rows.length-12)),shown=(all?rows:rows.slice(from,from+12)).map(r=>r.html);
 return`<table class="fx"><tr><th title="L league, C cup"></th><th>Round · date</th><th class="left">Opponent</th><th>Result</th><th>Crowd</th></tr>${shown.join('')}</table>`;
}
function homePage(){
 const d=myDiv(),t=table(),zone=zones(d),me=G.clubs[0];
 return`${heroCard()}${goalCard()}
 <div class="dash">
  <section class="card">${cardHead('Messages','Messages','Open inbox')}${G.messages.slice(0,4).map(msgRow).join('')}</section>
  <section class="card">${cardHead('Media')}${G.media.slice(0,4).map((n,i)=>`<article class="news"><span class="thumb t${i%3}"></span><div><small>${n.tag}</small><b>${n.title}</b><p>${n.body}</p></div></article>`).join('')}</section>
  <section class="card scroll">${cardHead(`<button class="headlink" data-tab="Leagues" data-full="1" title="Open the full table">${d.name} ›</button>`)}<table><tr><th>Team</th><th>P</th><th>Goals</th><th>Pts</th></tr>${t.map((c,i)=>`<tr class="${c===me?'me':''} ${zone.of(i)}"><td>${i+1}. ${teamLink(G.clubs.indexOf(c))}</td><td>${c.p}</td><td>${c.gf}:${c.ga}</td><td><b>${c.pts}</b></td></tr>`).join('')}</table></section>
  <section class="card scroll">${cardHead(`<button class="headlink" data-fixtures="1" aria-haspopup="dialog" title="Show the whole season">Fixtures ›</button>`)}${fixtureList()}</section>
 </div>`;
}
function messagesPage(){
 const list=G.messages.filter(m=>msgFilter==='all'||m.type===msgFilter);
 const m=G.messages.find(x=>x.id===openMsg)||list[0];
 if(m&&!m.read){m.read=true;save();}
 let detail='<p>No messages here yet.</p>';
 if(m){
  let act='',body=m.body;
  if(m.offer)act=offerOpen(m)?`<button class="go" data-accept="${m.id}" ${canLeave(ownPlayer(m.offer.pid))&&!thinking(ownPlayer(m.offer.pid))?'':'disabled'}>Accept offer</button><button data-decline="${m.id}">Decline</button>`:`<small>${m.offer.state==='thinking'?'You agreed. He is thinking it over.':m.offer.state==='refused'?'He turned this move down.':m.offer.state==='accepted'?'You accepted this offer.':m.offer.state==='declined'?'You declined this offer.':'This offer has expired.'}</small>`;
  const wanted=m.offer&&ownPlayer(m.offer.pid);
  if(wanted){body=body.replace(wanted.name,`<button class="name" data-card="${wanted.id}">${wanted.name}</button>`);act+=`<button data-card="${wanted.id}">Player card</button>`;}
  const bid=m.bid!==undefined&&bidFor(m.bid);
  if(bid)act+=`${bid.state==='counter'?`<button class="go" data-bidok="${m.bid}">Accept terms</button>`:''}<button data-bidedit="${m.bid}">${bid.state==='sent'?'Raise offer':'New offer'}</button><button data-bidoff="${m.bid}">Withdraw</button>`;
  const sb=m.sbid&&staffBids()[m.sbid];
  if(sb)act+=`${sb.state==='counter'?`<button class="go" data-sok="${m.sbid}">Accept terms</button>`:''}<button data-sedit="${m.sbid}">${sb.state==='sent'?'Raise offer':'New offer'}</button><button data-soff="${m.sbid}">Withdraw</button>`;
  if(m.tab)act+=`<button data-tab="${m.tab}"${m.youthClub?` data-youthclub="${m.youthClub}"`:''}>${m.action}</button>`;
  detail=`<i class="tag ${m.type}">${MSG_TYPES[m.type]}</i><h2>${m.title}</h2><small>From ${m.from} · ${m.when}</small><div class="body">${body}${m.sponsors?sponsorMailBody(m):''}</div><div class="row">${act}</div>`;
 }
 return`<div class="row chips">${[['all','All'],...Object.entries(MSG_TYPES)].map(([k,t])=>`<button data-filter="${k}" class="${msgFilter===k?'on':''}">${t}</button>`).join('')}${unread()?'<button class="link" data-readall="1">Mark all as read</button>':''}</div>
 <div class="mail"><div class="card list">${list.map(x=>msgRow(x).replace('class="msg ',`class="msg ${m&&m.id===x.id?'on ':''}`)).join('')||'<small>Nothing yet.</small>'}</div><article class="card read">${detail}</article></div>`;
}
// Leagues page: a bubble with the countries, then one with that country's leagues from top to bottom
const OTHER_COUNTRIES=['Slovakia','Sweden','Finland','Switzerland'];
// the whole season in a bubble over the home page
function seasonFixtures(){
 return`<div class="shade" data-close="1"><div class="bubble season" role="dialog" aria-label="Season fixtures"><div class="bhead"><h2>Fixtures · season ${G.season}</h2><button data-close="1" aria-label="Close">✕</button></div>${fixtureList(true)}</div></div>`;
}
function leaguePicker(){
 const d=divOf(shownDiv)||myDiv();
 const countries=`<div class="bubble" role="dialog" aria-label="Choose a country"><div class="bhead"><h2>Country</h2><button data-close="1" aria-label="Close">✕</button></div>
  <button class="${leaguePick==='league'?'on':''}" data-country="1">${COUNTRY}</button>${OTHER_COUNTRIES.map(n=>`<button disabled>${n}<small>Not in the game yet</small></button>`).join('')}</div>`;
 const leagues=leaguePick==='league'?`<div class="bubble" role="dialog" aria-label="Leagues in ${COUNTRY}"><div class="bhead"><h2>${COUNTRY}</h2></div><div class="tier"><em>♛</em><div><button data-cup="1" class="cupbtn ${leagueView==='cup'?'on':''}">Czech Cup<small>All clubs</small></button></div></div>${[1,2,3,4].map(t=>`<div class="tier"><em>${t}</em><div>${DIVS.filter(v=>v.tier===t).map(v=>`<button data-div="${v.id}" class="${v===d?'on':''}">${v.name}${v===myDiv()?'<small>Your league</small>':''}</button>`).join('')}</div></div>`).join('')}</div>`:'';
 return`<div class="shade" data-close="1"><div class="bubbles">${countries}${leagues}</div></div>`;
}
function leaguePage(){
 const d=divOf(shownDiv)||myDiv(),zone=zones(d);
 // the table, or the play-off bracket; during the play-offs the bracket comes first
 const view=leagueView||(G.po?'bracket':'table');
 if(view==='cup')return cupPage();
 const bar=`<div class="row">${[['table','Table'],['bracket','Playoff bracket'],['stats','Statistics']].map(([v,t])=>`<button data-lview="${v}" class="${view===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(view==='stats')return bar+statsTable(d);
 if(view==='bracket')return bar+(G.po?playoffCard(d):bracketPreview(d));
 // an opponent you still have to choose is offered above the table too
 const pick=G.po&&G.po.choice?`<div class="card"><h2>Choose your opponent</h2><div class="row">${G.po.choice.options.map(i=>`<button class="go" data-pick="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name}</button>`).join('')}</div></div>`:'';
 return bar+pick+`<div class="card scroll"><h2>${d.name}</h2>
  <table><tr><th>Team</th><th>P</th><th>W</th><th title="Overtime wins">OW</th><th title="Overtime losses">OL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${table(d.id).map((c,i)=>`<tr class="${c===G.clubs[0]?'me':''} ${zone.of(i)}"><td>${i+1}. ${teamLink(G.clubs.indexOf(c))}</td><td>${c.p}</td><td>${c.w}</td><td>${c.ow}</td><td>${c.ol}</td><td>${c.l}</td><td>${c.gf}:${c.ga}</td><td>${c.pts}</td></tr>`).join('')}</table><div class="row"><small>${zone.keys.map(([k,t])=>`<i class="key ${k}"></i>${t}`).join(' · ')}</small></div></div>`;
}
