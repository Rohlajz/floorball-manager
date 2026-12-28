// two scouts, shared by the first team and the juniors. Each can be sent on a mission, and while
// he is away he writes to the inbox when he has seen somebody worth signing
const SCOUTS=['scout1','scout2'],MISSION=6;
let scoutBrief={scout1:{team:'senior',league:'all',pos:'all',maxAge:''},scout2:{team:'youth',league:'all',pos:'all',maxAge:''}};
const scoutStars=()=>Math.max(0,...SCOUTS.map(r=>G.staff?.[r]?.q||0));
const scoutPower=()=>starPower(scoutStars());
const scoutCost=()=>Math.max(50,Math.round(myT()*.006/10)*10);
function sendScout(role){
 if(!G.staff[role]||G.scout.jobs[role]||G.money<scoutCost())return;
 book('scouting',scoutCost());
 G.scout.jobs[role]={...scoutBrief[role],left:MISSION,sent:0};
}
// the best player this scout can bring: a better one looks in stronger leagues and judges better
function scoutFind(role,job){
 const q=G.staff[role].q,youth=job.team==='youth',mine=myDiv().tier,seen=new Set(G.scout.found.map(f=>f.id));
 const own=new Set([...G.squad,...G.clubs[0].youth].map(p=>p.id)),cap=avgRating(G.squad)+1+q*4,list=[];
 G.clubs.forEach((c,i)=>{
  const tier=i&&divOf(c.div).tier;
  if(!i||(job.league!=='all'?String(tier)!==job.league:tier<mine-Math.floor(q/2)))return;
  for(const p of(youth?c.youth:c.players)||[]){
   if(own.has(p.id)||seen.has(p.id)||(!youth&&(p.age<18||rating(p)>cap))||(job.pos!=='all'&&(job.pos==='GK'?!p.gk:p.pos!==job.pos))||(!youth&&+job.maxAge&&p.age>+job.maxAge))continue;
   list.push({p,club:i,score:rating(p)+p.pot*(youth?1.5:.8)+Math.random()*(70-q*12)+(tier!==mine?q*2:0)});
  }
 });
 return list.sort((a,b)=>b.score-a.score)[0];
}
function recommend(role,job){
 const best=scoutFind(role,job);if(!best)return false;
 const{p,club}=best,m=G.staff[role],youth=job.team==='youth',c=G.clubs[club];
 p.scouted=true;p.scoutedBy=m.q;
 if(!youth&&!G.listed.some(l=>l.id===p.id))G.listed.push({id:p.id,club,loan:false,scouted:true});
 G.scout.found.unshift({id:p.id,club,youth,by:m.name,season:G.season});G.scout.found.length=Math.min(G.scout.found.length,12);
 send('scout',m.name+' (scout)',`Scout recommends ${p.name}`,`Have a look at ${tagName(p)} of ${c.name}${youth?' U19':''}: ${p.age} years old, ${POSNAME[p.pos].toLowerCase()}. Current rating ${rating(p)}, potential ${potText(p)}. ${youth?'You can sign him for your youth team':'You can open talks with his club'} for about ${eur(youth?value(p):Math.round(value(p)*1.5/10)*10)}.`,youth?{tab:'Youth',action:'Open '+c.name+' U19',youthClub:club}:{tab:'Scouting',action:'Open scouting',player:p.id});
 return true;
}
// called after each of your matches
function scoutTick(){
 for(const role of SCOUTS){
  const job=G.scout.jobs[role];if(!job)continue;
  if(!G.staff[role]){delete G.scout.jobs[role];continue;}
  const q=G.staff[role].q;job.left--;
  // at least one name comes back from every mission, three at the most
  if(job.sent<3&&(Math.random()<.25+q*.07||job.left<=0&&!job.sent)&&recommend(role,job))job.sent++;
  if(job.left<=0){
   delete G.scout.jobs[role];
   send('scout',G.staff[role].name+' (scout)','Back from the scouting mission',job.sent?`I sent you ${job.sent} name${job.sent>1?'s':''}. Send me out again when you like.`:'I found nobody who matches what you asked for. Try a wider search.',{tab:'Scouting',action:'Open scouting'});
  }
 }
}
function scoutCard(role,n){
 const m=G.staff[role],job=G.scout.jobs[role],b=scoutBrief[role];
 if(!m)return`<div class="card"><h2>Scout ${n}</h2><small>No scout hired for this place.</small><button class="plus" data-findstaff="${role}" aria-label="Hire a scout">+</button></div>`;
 const select=(key,label,options)=>`<label>${label}<select data-brief="${role}|${key}">${options.map(([v,t])=>`<option value="${v}" ${b[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 return`<div class="card"><h2>Scout ${n}</h2><b>${m.name} <span class="stars">${staffStarText(m.q)}</span></b>${job?`<p><b>On a mission:</b> ${job.team==='youth'?'juniors':'first team players'}, back after ${job.left} more match${job.left>1?'es':''}. Names sent so far: ${job.sent}.</p>`
  :`<div class="filters">${select('team','Looking for',[['senior','First team'],['youth','Youth (U19)']])}${select('league','League',[['all','All he can reach'],['1','Superliga'],['2','1. liga'],['3','Národní liga'],['4','Divize']])}${select('pos','Position',[['all','All'],...['GK',...POS].map(x=>[x,POSNAME[x]])])}${b.team==='youth'?'':select('maxAge','Oldest age',[['','Any'],['21','21'],['25','25'],['29','29']])}</div><button class="go" data-sendscout="${role}" ${G.money>=scoutCost()?'':'disabled'}>Send on a mission · ${eur(scoutCost())}</button>`}</div>`;
}
function scoutingPage(){
 const list=offers();
 const rows=G.scout.found.map(f=>{
  const c=G.clubs[f.club],o=f.youth?null:list.find(o=>o.p.id===f.id),p=f.youth?c?.youth.find(p=>p.id===f.id):o?.p;
  if(!p)return'';
  const club=G.clubs[f.youth?f.club:o.club],why=o&&blocked(o);
  return`<tr><td>${p.pos}</td><td class="left"><button class="name" data-card="${p.id}">${p.name}</button></td><td><b>${rating(p)}</b> / ${potText(p)}</td><td>${p.age}</td><td class="left">${crest(club.name)}${club.name}${f.youth?' U19':''}</td><td>${eur(f.youth?value(p):o.price)}${o?.type==='loan'?' <small>loan</small>':''}</td><td>${f.youth?`<button data-tab="Youth" data-youthclub="${f.club}">Open youth team</button>`:`<button data-talks="${p.id}" ${why?`disabled title="${why}"`:''}>Start negotiations</button>`}</td></tr>`;}).join('');
 return`<div class="card"><h2>Scouts</h2><small>Both scouts work for the first team and the youth team. A mission lasts ${MISSION} matches and their recommendations arrive in Messages. Scouts with more stars reach stronger leagues, find better players and give a smaller potential range.</small></div>
 <div class="facs">${SCOUTS.map((r,i)=>scoutCard(r,i+1)).join('')}</div>
 <div class="card scroll"><h2>Recommended players</h2>${rows?`<table><tr><th>Position</th><th class="left">Player name</th><th>Overall / Potential</th><th>Age</th><th class="left">Club</th><th>Fee</th><th></th></tr>${rows}</table>`:'<small>Nobody yet. Send a scout on a mission.</small>'}</div>`;
}
