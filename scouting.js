// two scouts, shared by the first team and the juniors. You send each on a mission of as many weeks
// as you choose, for one kind of player; while he is away he writes to the inbox about the ones he sees
const SCOUTS=['scout1','scout2'],SCOUT_WEEKS=[1,2,4,6,8,12];
const SCOUT_TYPES={
 potential:{name:'Big potential',note:'Young players who can still get much better.',senior:p=>p.age<=23&&p.pot-rating(p)>=8,youth:p=>p.pot-rating(p)>15,score:p=>p.pot*1.6+rating(p)*.4},
 settled:{name:'Ready-made',note:'Players who will not progress much: what you see is what you get.',senior:p=>p.age>=22&&p.age<=30&&p.pot-rating(p)<=4,youth:p=>p.pot-rating(p)<=15,score:p=>rating(p)*1.8},
 veteran:{name:'Old and declining',note:'Experienced players aged 31 or more who are slowly getting weaker.',senior:p=>p.age>=31,score:p=>rating(p)*1.8}};
let scoutBrief={scout1:{team:'senior',type:'potential',weeks:'4',league:'all',pos:'all'},scout2:{team:'youth',type:'potential',weeks:'4',league:'all',pos:'all'}};
const typesFor=team=>Object.keys(SCOUT_TYPES).filter(k=>SCOUT_TYPES[k][team==='youth'?'youth':'senior']);
const scoutStars=()=>Math.max(0,...SCOUTS.map(r=>G.staff?.[r]?.q||0));
const scoutPower=()=>starPower(scoutStars());
// a better scout finds more players in the same time: about one in three weeks with one star, one a week with five
const scoutNames=(q,weeks)=>Math.max(1,Math.min(12,Math.round(weeks*(.15+q*.17))));
// a longer trip costs more
const scoutCost=weeks=>Math.max(50,Math.round(myT()*.001*weeks/10)*10);
function sendScout(role){
 const b=scoutBrief[role],weeks=+b.weeks;
 if(!G.staff[role]||G.scout.jobs[role]||G.money<scoutCost(weeks))return;
 book('scouting',scoutCost(weeks));
 G.scout.jobs[role]={team:b.team,type:b.type,league:b.league,pos:b.pos,weeks,days:weeks*7,sent:0};
}
// the best player this scout can bring: a better one looks in stronger leagues and judges better
function scoutFind(role,job){
 const q=G.staff[role].q,youth=job.team==='youth',mine=myDiv().tier,seen=new Set(G.scout.found.map(f=>f.id));
 const own=new Set([...G.squad,...G.clubs[0].youth].map(p=>p.id)),cap=avgRating(G.squad)+1+q*4,list=[];
 // missions started before there were kinds of players take anyone
 const kind=SCOUT_TYPES[job.type],wanted=kind?.[youth?'youth':'senior'];
 G.clubs.forEach((c,i)=>{
  const tier=i&&divOf(c.div).tier;
  if(!i||myResIds().includes(i)&&!youth||!youth&&tooHigh(i)||(job.league!=='all'?String(tier)!==job.league:tier<mine-Math.floor(q/2)))return;
  for(const p of(youth?jrlOwnSide(G.clubs.indexOf(c))?[]:c.youth:c.players)||[]){
   if(own.has(p.id)||seen.has(p.id)||!youth&&wantsToStay(p)||(!youth&&(p.age<18||rating(p)>cap))||(job.pos!=='all'&&(job.pos==='GK'?!p.gk:p.pos!==job.pos))||(wanted&&!wanted(p)))continue;
   list.push({p,club:i,score:(kind?kind.score(p):rating(p)+p.pot)+Math.random()*(70-q*12)+(tier!==mine?q*2:0)});
  }
 });
 return list.sort((a,b)=>b.score-a.score)[0];
}
function recommend(role,job){
 const best=scoutFind(role,job);if(!best)return false;
 const{p,club}=best,m=G.staff[role],youth=job.team==='youth',c=G.clubs[club];
 p.scouted=true;p.scoutedBy=m.q;
 if(!youth&&!G.listed.some(l=>l.id===p.id))G.listed.push({id:p.id,club,loan:false,scouted:true});
 G.scout.found.unshift({id:p.id,club,youth,type:job.type,by:m.name,season:G.season});G.scout.found.length=Math.min(G.scout.found.length,30);
 send('scout',m.name+' (scout)',`Scout recommends ${p.name}`,`Have a look at ${tagName(p)} of ${c.name}${youth?' U19':''}: ${p.age} years old, ${POSNAME[p.pos].toLowerCase()}. Current rating ${rating(p)}, potential ${potText(p)}. ${youth?'You can sign him for your youth team':'You can open talks with his club'} for about ${eur(youth?value(p):Math.round(value(p)*1.5/10)*10)}.`,youth?{tab:'Youth',action:'Open '+c.name+' U19',youthClub:club}:{tab:'Scouting',action:'Open scouting',player:p.id});
 return true;
}
// called every night
function scoutDay(){
 for(const role of SCOUTS){
  const job=G.scout.jobs[role];if(!job)continue;
  if(!G.staff[role]){delete G.scout.jobs[role];continue;}
  // older missions were counted in matches
  if(job.days===undefined){job.weeks=Math.max(1,job.left||1);job.days=job.weeks*7;delete job.left;}
  job.total||=scoutNames(G.staff[role].q,job.weeks);job.days--;
  // he reports once a week, spreading his names over the mission
  if(job.days%7===0||job.days<=0){
   const target=job.days<=0?job.total:Math.round(job.total*(job.weeks-job.days/7)/job.weeks);
   while(job.sent<target&&recommend(role,job))job.sent++;
  }
  if(job.days<=0){
   delete G.scout.jobs[role];
   send('scout',G.staff[role].name+' (scout)','Back from the scouting mission',job.sent?`I sent you ${job.sent} name${job.sent>1?'s':''}. Send me out again when you like.`:'I found nobody who matches what you asked for. Try a wider search.',{tab:'Scouting',action:'Open scouting'});
  }
 }
}
function scoutCard(role,n){
 const m=G.staff[role],job=G.scout.jobs[role],b=scoutBrief[role];
 if(!m)return`<div class="card"><h2>Scout ${n}</h2><small>No scout hired for this place.</small><button class="plus" data-findstaff="${role}" aria-label="Hire a scout">+</button></div>`;
 const select=(key,label,options)=>`<label>${label}<select data-brief="${role}|${key}">${options.map(([v,t])=>`<option value="${v}" ${b[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 if(!typesFor(b.team).includes(b.type))b.type='potential';
 const cost=scoutCost(+b.weeks),days=job&&(job.days??job.left*7);
 return`<div class="card"><h2>Scout ${n}</h2><b>${m.name} ${staffGrade(m)}</b>${staffStats(role,m)}<small>${eur(staffPay(role,m))} per month${m.until?` · contract until season ${seasonName(m.until)}`:''}</small> <button data-fire="${role}">Let go</button>${job?`<p><b>On a mission:</b> <span>${job.team==='youth'?'juniors':'first team players'}</span>${job.type?` · <span>${SCOUT_TYPES[job.type].name}</span>`:''}</p><p><span>Days left: ${days}</span> · <span>back on</span> <span>${dayShort(today()+days*DAY)}</span></p><small>Names sent so far: ${job.sent}</small>`
  :`<div class="filters">${select('weeks','Length of mission',SCOUT_WEEKS.map(w=>[String(w),w===1?'1 week':`${w} weeks`]))}${select('team','Looking for',[['senior','First team'],['youth','Juniors (U19)']])}${select('type','Kind of player',typesFor(b.team).map(k=>[k,SCOUT_TYPES[k].name]))}${select('league','League',[['all','All he can reach'],['1','Superliga'],['2','1. liga'],['3','Národní liga'],['4','Divize'],['5','Regional League'],['6','District league']])}${select('pos','Position',[['all','All'],...['GK',...POS].map(x=>[x,POSNAME[x]])])}</div><p><small>${SCOUT_TYPES[b.type].note}</small></p><p><small><span>Expected players: ${scoutNames(m.q,+b.weeks)}</span> · <span>Potential range: ${scoutWidth(m.q)} points</span></small></p><button class="go" data-sendscout="${role}" ${G.money>=cost?'':'disabled'}>Send on a mission · ${eur(cost)}</button>`}</div>`;
}
function scoutingPage(){
 const list=offers();
 const rows=G.scout.found.map(f=>{
  const c=G.clubs[f.club],o=f.youth?null:list.find(o=>o.p.id===f.id),p=f.youth?c?.youth.find(p=>p.id===f.id):o?.p;
  if(!p)return'';
  const club=G.clubs[f.youth?f.club:o.club],why=o&&blocked(o);
  return`<tr><td>${p.pos}</td><td class="left"><button class="name" data-card="${p.id}">${p.name}</button></td><td><b>${rating(p)}</b> / ${potText(p)}</td><td>${p.age}</td><td>${SCOUT_TYPES[f.type]?.name||'–'}</td><td class="left">${crest(club.name)}${club.name}${f.youth?' U19':''}</td><td>${eur(f.youth?value(p):o.price)}${o?.type==='loan'?' <small>loan</small>':''}</td><td>${f.youth?`<button data-tab="Youth" data-youthclub="${f.club}">Open youth team</button>`:`<button data-talks="${p.id}" ${why?`disabled title="${why}"`:''}>Start negotiations</button>`}</td></tr>`;}).join('');
 return`<div class="card"><h2>Scouts</h2><small>Both scouts work for the first team and the youth team. You choose how many weeks a mission lasts and what kind of player to look for; recommendations arrive in Messages while the scout is away. Scouts with more stars reach stronger leagues, find more and better players and give a smaller potential range.</small></div>
 <div class="facs">${SCOUTS.map((r,i)=>scoutCard(r,i+1)).join('')}</div>
 <div class="card scroll"><h2>Recommended players</h2>${rows?`<table><tr><th>Position</th><th class="left">Player name</th><th>Overall / Potential</th><th>Age</th><th>Kind</th><th class="left">Club</th><th>Fee</th><th></th></tr>${rows}</table>`:'<small>Nobody yet. Send a scout on a mission.</small>'}</div>`;
}
