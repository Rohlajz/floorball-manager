// home page and inbox
let openMsg=null,msgFilter='all',clubTab='finances';
const PAGES=[['Home','⌂'],['Messages','✉'],['Squad','☰'],['Staff','✚'],['Contracts','✍'],['Youth','★'],['Transfers','⇄'],['Scouting','⌕'],['Leagues','♛'],['Club','⚙']];
const navButtons=()=>[...PAGES,...(isOwner?[['Settings','✎']]:[]),['Hall of fame','♜']].map(([t,i])=>`<button data-tab="${t}" class="${t===tab?'on':''}"><i aria-hidden="true">${i}</i><span>${t}</span>${t==='Messages'&&unread()?`<em>${unread()}</em>`:''}</button>`).join('')+'<button class="newcareer" data-reset="1"><i aria-hidden="true">↺</i><span>New career</span></button>';
function clubPage(){
 return`<div class="row sub">${[['finances','Finances'],['facilities','Facilities']].map(([v,t])=>`<button data-club="${v}" class="${clubTab===v?'on':''}">${t}</button>`).join('')}</div>`+(clubTab!=='facilities'?budgetCard()+financeCard()+overviewCards():facilityCards());
}
function heroCard(){
 const next=nextGame(),me=G.clubs[0];
 if(G.po&&G.po.choice)return`<div class="card hero"><h2>Choose your play-off opponent</h2><div class="row">${G.po.choice.options.map(i=>`<button class="go" data-pick="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name}</button>`).join('')}</div></div>`;
 if(!next){const pos=table().indexOf(me)+1;return`<div class="card hero"><h2>Season over: you finished ${pos}. in the ${myDiv().name}</h2><p>Prize money ${eur(prize(pos)+playoffPrize())}</p>${leaverNote()}<button class="go" data-next="1">Start next season</button></div>`;}
 const o=G.clubs[next.opp],s=next.series;
 const badge=n=>crest(n,54);
 const mine=`<div>${badge(me.name)}<b>${me.name}</b><small>rating ${ready()?avgRating(starters()):'–'}</small></div>`;
 const theirs=`<div>${badge(o.name)}<b><button class="name" data-team="${next.opp}">${o.name}</button></b><small>rating ${avgRating(o.players)}</small></div>`;
 return`<div class="card hero"><small>${s?`${s.name} · ${need(s)===1?'one deciding game':`game ${s.wa+s.wb+1}, series ${s.a===0?s.wa:s.wb}–${s.a===0?s.wb:s.wa}`}`:`Next match · Round ${G.round+1}`} · ${next.home?'home':'away'}</small>
 <div class="versus">${next.home?mine:theirs}<span>vs</span>${next.home?theirs:mine}</div>
 <div class="row"><button class="go" data-go="watch" ${ready()&&!openSlots().length?'':'disabled'}>Watch in 3D</button><button data-go="instant" ${ready()&&!openSlots().length?'':'disabled'}>Instant result</button></div>${openSlots().length?'<b>Sign your sponsors in Messages first.</b> <button class="link" data-tab="Messages">Open messages</button>':ready()?'':'<b>Pick a full lineup in Squad first.</b>'}</div>`;
}
const msgRow=m=>`<button class="msg ${m.read?'':'new'} ${openMsg===m.id?'on':''}" data-msg="${m.id}"><i class="tag ${m.type}">${MSG_TYPES[m.type]}</i><b>${m.title}</b><small>${m.from} · ${m.when}</small></button>`;
const cardHead=(title,tabName,label)=>`<div class="cardhead"><h2>${title}</h2>${tabName?`<button class="link" data-tab="${tabName}">${label}</button>`:''}</div>`;
function fixtureList(){
 const played=new Map(G.results.filter(r=>r.round!==null).map(r=>[r.round,r]));
 const row=(label,i,home,result,cls='',att)=>`<tr class="${cls}"><td>${label}</td><td class="left">${teamLink(i)} <small>${home?'home':'away'}</small></td><td>${result}</td><td>${att??''}</td></tr>`;
 const score=r=>`<b class="res ${r.x>r.y?'w':'l'}">${r.x}:${r.y}${r.ot?' OT':''}</b>`;
 const rows=[];
 // the whole regular season, then every play-off game, then the next one
 for(let r=0;r<roundsTotal();r++){
  const g=fixtures(r).find(f=>f.includes(0)),home=g[0]===0,done=played.get(r);
  rows.push(row('R'+(r+1),home?g[1]:g[0],home,done?score(done):r<G.round?'–':'',r===G.round&&!G.po?'me':'',done&&(done.att??'–')));
 }
 for(const r of G.results.filter(r=>r.round===null))rows.push(row(r.label,r.opp,r.home,score(r),'',r.att??'–'));
 const next=G.round>=roundsTotal()?nextGame():null;
 if(next)rows.push(row(next.series.name,next.opp,next.home,'','me'));
 return`<table><tr><th></th><th class="left">Opponent</th><th>Result</th><th>Crowd</th></tr>${rows.join('')}</table>`;
}
function homePage(){
 const d=myDiv(),t=table(),zone=zones(d),me=G.clubs[0];
 return`${heroCard()}
 <div class="dash">
  <section class="card">${cardHead('Messages','Messages','Open inbox')}${G.messages.slice(0,4).map(msgRow).join('')}</section>
  <section class="card">${cardHead('Media')}${G.media.slice(0,4).map((n,i)=>`<article class="news"><span class="thumb t${i%3}"></span><div><small>${n.tag}</small><b>${n.title}</b><p>${n.body}</p></div></article>`).join('')}</section>
  <section class="card scroll">${cardHead(d.name,'Leagues','Full table')}<table><tr><th>Team</th><th>P</th><th>Goals</th><th>Pts</th></tr>${t.map((c,i)=>`<tr class="${c===me?'me':''} ${zone.of(i)}"><td>${i+1}. ${teamLink(G.clubs.indexOf(c))}</td><td>${c.p}</td><td>${c.gf}:${c.ga}</td><td><b>${c.pts}</b></td></tr>`).join('')}</table></section>
  <section class="card scroll">${cardHead('Fixtures')}${fixtureList()}</section>
 </div>`;
}
function messagesPage(){
 const list=G.messages.filter(m=>msgFilter==='all'||m.type===msgFilter);
 const m=G.messages.find(x=>x.id===openMsg)||list[0];
 if(m&&!m.read){m.read=true;save();}
 let detail='<p>No messages here yet.</p>';
 if(m){
  let act='';
  if(m.offer)act=offerOpen(m)?`<button class="go" data-accept="${m.id}" ${canSell(G.squad.find(p=>p.id===m.offer.pid))?'':'disabled'}>Accept offer</button><button data-decline="${m.id}">Decline</button>`:`<small>${m.offer.state==='accepted'?'You accepted this offer.':m.offer.state==='declined'?'You declined this offer.':'This offer has expired.'}</small>`;
  if(m.tab)act+=`<button data-tab="${m.tab}">${m.action}</button>`;
  detail=`<i class="tag ${m.type}">${MSG_TYPES[m.type]}</i><h2>${m.title}</h2><small>From ${m.from} · ${m.when}</small><div class="body">${m.body}${m.sponsors?sponsorMailBody(m):''}</div><div class="row">${act}</div>`;
 }
 return`<div class="row chips">${[['all','All'],...Object.entries(MSG_TYPES)].map(([k,t])=>`<button data-filter="${k}" class="${msgFilter===k?'on':''}">${t}</button>`).join('')}${unread()?'<button class="link" data-readall="1">Mark all as read</button>':''}</div>
 <div class="mail"><div class="card list">${list.map(x=>msgRow(x).replace('class="msg ',`class="msg ${m&&m.id===x.id?'on ':''}`)).join('')||'<small>Nothing yet.</small>'}</div><article class="card read">${detail}</article></div>`;
}
function leaguePage(){
 const d=divOf(shownDiv)||myDiv(),zone=zones(d);
 const tiers=[1,2,3,4].map(t=>{const list=DIVS.filter(v=>v.tier===t);return `<div class="tier"><em>${t}</em><div>${list.map(v=>`<button data-div="${v.id}" class="${v===d?'on':''}${v===myDiv()?' mine':''}">${v.name}${v===myDiv()?'<small>Your league</small>':''}</button>`).join('')}</div></div>`;}).join('');
 return playoffCard(d)+`<div class="card leagues"><details${listOpen?' open':''}><summary>${COUNTRY}</summary><div class="pyramid">${tiers}</div></details></div>
  <div class="card scroll"><h2>${d.name}</h2><div class="row"><small>${zone.keys.map(([k,t])=>`<i class="key ${k}"></i>${t}`).join(' · ')}</small></div>
  <table><tr><th>Team</th><th>P</th><th>W</th><th title="Overtime wins">OW</th><th title="Overtime losses">OL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${table(d.id).map((c,i)=>`<tr class="${c===G.clubs[0]?'me':''} ${zone.of(i)}"><td>${i+1}. ${teamLink(G.clubs.indexOf(c))}</td><td>${c.p}</td><td>${c.w}</td><td>${c.ow}</td><td>${c.ol}</td><td>${c.l}</td><td>${c.gf}:${c.ga}</td><td>${c.pts}</td></tr>`).join('')}</table></div>`;
}
