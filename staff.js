// backroom staff for the first team and the juniors. Everyone is rated 1 to 99, and the stars show the
// same rating on a scale of five (q, used in the effects, is the number of stars)
const STAFF={
 assistant:{team:'A',name:'Assistant coach',stats:['Tactics','Training','Motivation','Man management'],about:'Runs training with you.',effect:q=>`Player development +${pct(starPower(q)*8)}%`},
 gkcoach:{team:'A',name:'Goalkeeping coach',stats:['Reflex drills','Positioning','Distribution','Communication'],about:'Works with your goalkeepers.',effect:q=>`Goalkeeper development +${pct(starPower(q)*10)}%`},
 fitness:{team:'A',name:'Fitness coach',stats:['Strength work','Stamina work','Speed work','Discipline'],about:'Strength and stamina work.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to improve physical condition`},
 doctor:{team:'A',name:'Team doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`${pct(starPower(q)*.4)}% more lost fitness back each day`},
 physio:{team:'A',name:'Physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 analyst:{team:'A',name:'Video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies your matches and opponents.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to gain intelligence`},
 scout1:{team:'Scout',name:'Scout 1',stats:['Judging ability','Judging potential','Contacts','Adaptability'],about:'Goes on scouting missions for the first team and the juniors.',effect:q=>`${q>=4?'Reaches the strongest leagues':q>=2?'Reaches one league higher':'Looks at your league and lower'}, potential range ${q>=4?'very small':q>=2?'smaller':'slightly smaller'}`},
 scout2:{team:'Scout',name:'Scout 2',stats:['Judging ability','Judging potential','Contacts','Adaptability'],about:'Goes on scouting missions for the first team and the juniors.',effect:q=>`${q>=4?'Reaches the strongest leagues':q>=2?'Reaches one league higher':'Looks at your league and lower'}, potential range ${q>=4?'very small':q>=2?'smaller':'slightly smaller'}`},
 youth:{team:'Youth',name:'Youth coach',stats:['Working with juniors','Training','Tactics','Patience'],about:'Takes charge of the under-19 team and its lineup.',effect:q=>`Picks the youth lineup · junior development +${pct(starPower(q)*7)}%`},
 yassist:{team:'Youth',name:'Youth assistant coach',stats:['Working with juniors','Training','Motivation','Communication'],about:'Gives juniors more individual attention.',effect:q=>`Junior development +${pct(starPower(q)*4)}%`},
 ygk:{team:'Youth',name:'Youth goalkeeping coach',stats:['Reflex drills','Positioning','Working with juniors','Patience'],about:'Works with junior goalkeepers.',effect:q=>`Junior goalkeeper development +${pct(starPower(q)*10)}%`},
 yfit:{team:'Youth',name:'Youth fitness coach',stats:['Strength work','Stamina work','Working with juniors','Discipline'],about:'Builds up young players.',effect:q=>`${pct(starPower(q)*3)}% chance per junior and match to improve physical condition`},
 ydoctor:{team:'Youth',name:'Youth team doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`${pct(starPower(q)*.4)}% more lost fitness back each day`},
 yphysio:{team:'Youth',name:'Youth physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 yanalyst:{team:'Youth',name:'Youth video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies matches with the juniors.',effect:q=>`${pct(starPower(q)*3)}% chance per junior and match to gain intelligence`},
 bcoach:{team:'B',name:'B team coach',stats:['Tactics','Training','Motivation','Man management'],about:'Takes charge of your B team and its lineup.',effect:q=>`Picks the B team lineup · B team development +${pct(starPower(q)*10)}%`},
 bassist:{team:'B',name:'B team assistant coach',stats:['Tactics','Training','Motivation','Man management'],about:'Runs B team training.',effect:q=>`B team development +${pct(starPower(q)*15)}%`},
 bgk:{team:'B',name:'B team goalkeeping coach',stats:['Reflex drills','Positioning','Distribution','Communication'],about:'Works with the B team goalkeepers.',effect:q=>`B team goalkeeper development +${pct(starPower(q)*20)}%`},
 bfit:{team:'B',name:'B team fitness coach',stats:['Strength work','Stamina work','Speed work','Discipline'],about:'Strength and stamina work.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to improve physical condition`},
 bdoctor:{team:'B',name:'B team doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`${pct(starPower(q)*.4)}% more lost fitness back each day`},
 bphysio:{team:'B',name:'B team physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 banalyst:{team:'B',name:'B team video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies matches with the B team.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to gain intelligence`}
};
const STAFF_SHARE=[.004,.008,.014,.022,.032],STARS=5;
// how many people look for each job, and about how good they are
const CANDIDATES=[16,20,24,28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,93];
// five stars are worth three points of effect
const starPower=q=>q*3/STARS,pct=n=>Math.round(n*10)/10;
const staffRating=m=>Math.max(1,Math.min(99,Math.round(m.stats.reduce((s,v)=>s+v,0)/m.stats.length)));
const starsOf=m=>staffRating(m)*STARS/99;
// the C team has the same staff as the B team
for(const[k,s]of Object.entries(STAFF))if(s.team==='B')STAFF['c'+k.slice(1)]={...s,team:'C',name:s.name.replace('B team','C team'),about:s.about.replaceAll('B team','C team'),effect:q=>s.effect(q).replaceAll('B team','C team')};
let staffTab='A';
const staffPower=role=>starPower(G.staff?.[role]?.q||0);
// the share of the turnover rises with the rating, faster at the top
function staffShare(q){const x=Math.max(0,Math.min(STARS-1,q-1)),i=Math.min(STARS-2,Math.floor(x));return STAFF_SHARE[i]+(STAFF_SHARE[i+1]-STAFF_SHARE[i])*(x-i);}
const staffWage=(q,role)=>Math.max(10,Math.round(staffShare(q)*myT()/PAY_MONTHS*(['Youth','B','C'].includes(STAFF[role]?.team)?.6:1)));
const staffWages=()=>Object.entries(G.staff||{}).reduce((s,[k,m])=>s+staffPay(k,m),0);
// a candidate's four stats average out to his rating
function makeStaffer(role,target){
 const r=target+rnd(7)-3,a=rnd(10),b=rnd(8);
 return{id:G.nextId++,name:czechName(),stats:[r+a,r-a,r+b,r-b].map(v=>Math.max(1,Math.min(99,v)))};
}
function addStaff(){
 G.staff=G.staff||{};G.staffPool=G.staffPool||{};
 // careers with a head scout and a youth scout keep them as the two scouts
 for(const[old,now]of[['scout','scout1'],['yscout','scout2']]){
  if(G.staff[old]&&!G.staff[now])G.staff[now]=G.staff[old];
  if(G.staffPool[old]&&!G.staffPool[now])G.staffPool[now]=G.staffPool[old];
  delete G.staff[old];delete G.staffPool[old];
 }
 if(!G.scout?.jobs)G.scout={jobs:{},found:(G.scout?.report?.ids||[]).map(id=>({id}))};
 for(const k in STAFF){
  const pool=(G.staffPool[k]||[]).filter(c=>c.stats);
  for(const c of pool)c.id||=G.nextId++;
  // older careers had fewer people for each job: the new ones fill the gaps in their ratings
  if(pool.length<CANDIDATES.length){
   const wanted=[...CANDIDATES];
   for(const c of pool){const r=staffRating(c);wanted.splice(wanted.reduce((best,v,i)=>Math.abs(v-r)<Math.abs(wanted[best]-r)?i:best,0),1);}
   pool.push(...wanted.map(r=>makeStaffer(k,r)));
  }
  G.staffPool[k]=pool;
  const m=G.staff[k];if(!m)continue;
  // staff signed under the old star scales keep their name
  if(!m.stats)m.stats=makeStaffer(k,CANDIDATES[Math.min(19,4*(m.q||1)-1)]).stats;
  m.id||=pool.find(c=>c.name===m.name)?.id||G.nextId++;
  m.q=starsOf(m);m.until||=G.season||1;
 }
}
// talks with a staff candidate
const staffKey=(role,id)=>'staff-'+role+'-'+id;
const candidate=(role,id)=>G.staffPool[role]?.find(c=>c.id===id);
const staffFee=(role,q)=>Math.max(10,Math.round(staffWage(q,role)/10)*10);
const staffPay=(role,m)=>m.wage||staffWage(m.q,role);
// staff leave when their deal runs out
function renewStaff(){
 const gone=[];
 for(const[role,m]of Object.entries(G.staff||{}))if(m.until<G.season){gone.push(`${m.name} (${STAFF[role].name.toLowerCase()})`);delete G.staff[role];}
 if(gone.length)send('staff','Club secretary',`${gone.length} staff contract${gone.length>1?'s':''} ran out`,`${gone.join(', ')} left the club. You can sign staff in Transfers.`,{tab:'Staff',action:'Open staff'});
}
const fireStaff=role=>{delete G.staff[role];};
function staffTraining(p){
 for(const[role,skill]of[['fitness','phy'],['analyst','int']])
  if(p.age<=30&&p[skill]<95&&Math.random()<staffPower(role)*.01)p[skill]++;
}
// five stars, filled as far as the rating reaches
const staffStars=m=>`<span class="stars" title="${staffRating(m)} of 99"><i style="width:${staffRating(m)/99*100}%">★★★★★</i>★★★★★</span>`;
const staffGrade=m=>`${staffStars(m)} <b class="grade">${staffRating(m)}</b>`;
const staffStats=(role,m)=>`<div class="sstats">${STAFF[role].stats.map((t,i)=>`<span>${t}<b class="${m.stats[i]>=70?'good':m.stats[i]>=50?'mid':'low'}">${m.stats[i]}</b></span>`).join('')}</div>`;
let trTab='players',trRole='all';
// a club without a B team has no use for its coach
const jobs=()=>Object.entries(STAFF).filter(([k])=>!['B','C'].includes(STAFF[k].team)||resIndex(STAFF[k].team.toLowerCase())>=0);
function staffPage(){
 const roles=jobs().filter(([,s])=>s.team===staffTab);
 const card=([k,s])=>{const m=G.staff[k];
  return`<div class="card"><h2>${s.name}</h2>${m?`<b>${m.name} ${staffGrade(m)}</b>${staffStats(k,m)}<small>${s.effect(m.q)} · ${eur(staffPay(k,m))} per month${m.until?` · contract until season ${seasonName(m.until)}`:''}</small><button data-fire="${k}">Let go</button>`:`<button class="plus" data-findstaff="${k}" aria-label="Sign a ${s.name.toLowerCase()}">+</button>`}</div>`;};
 return staffBidsCard()+`<div class="row sub">${[['A','A team staff'],['Youth','Youth staff'],['B','B team staff'],['C','C team staff']].filter(([v])=>v!=='C'||resIndex('c')>=0).map(([v,t])=>`<button data-stab="${v}" class="${staffTab===v?'on':''}">${t}</button>`).join('')}</div>
 <div class="card"><h2>${staffTab==='Youth'?'Youth staff':staffTab+' team staff'} <small>${roles.filter(([k])=>G.staff[k]).length} of ${roles.length} signed · all staff cost ${eur(staffWages())} per month</small></h2></div>
 ${['B','C'].includes(staffTab)&&resIndex(staffTab.toLowerCase())<0?`<div class="card"><p>${G.clubs[0].name} has no ${staffTab} team in the leagues.</p></div>`:`<div class="facs">${roles.map(card).join('')}</div>`}
 <div class="card"><h2>Scouts <small>the same scouts serve the A team, the youth team and the B team</small></h2></div>
 <div class="facs">${Object.entries(STAFF).filter(([,s])=>s.team==='Scout').map(card).join('')}</div>`;
}
const transferTabs=()=>`<div class="row sub">${[['players','Players'],['staff','Staff']].map(([v,t])=>`<button data-trtab="${v}" class="${trTab===v?'on':''}">${t}</button>`).join('')}</div>`;
function staffMarket(){
 const roles=jobs().filter(([k,s])=>trRole==='all'||trRole===k||trRole===s.team);
 const options=[['all','All staff'],['A','A team staff'],['Youth','Youth staff'],...['B','C'].filter(t=>resIndex(t.toLowerCase())>=0).map(t=>[t,t+' team staff']),['Scout','Scouts'],...jobs().map(([k,s])=>[k,s.name])];
 return staffBidsCard()+`<div class="card"><div class="filters"><label>Role<select data-trrole="1">${options.map(([v,t])=>`<option value="${v}" ${trRole===v?'selected':''}>${t}</option>`).join('')}</select></label></div><small>Staff are made-up people. A signed one replaces whoever has the job now. The better he is, the bigger the club he wants. All staff cost ${eur(staffWages())} per month.</small></div>
 <div class="card scroll"><h2>Staff</h2><table><tr><th class="left">Role</th><th class="left">Name</th><th>Stars</th><th>Rating</th><th class="left">Stats</th><th>Wage per month</th><th></th></tr>${roles.map(([k,s])=>[...G.staffPool[k]].sort((a,b)=>staffRating(b)-staffRating(a)).map(c=>{const q=starsOf(c),m=G.staff[k],mine=m&&m.id===c.id;
  return`<tr class="${mine?'me':''}"><td class="left">${s.name}</td><td class="left"><b>${c.name}</b></td><td>${staffStars(c)}</td><td><b class="grade">${staffRating(c)}</b></td><td class="left">${staffStats(k,c)}<small>${s.effect(q)}</small></td><td>${eur(staffWants(k,c,'2',false).pay)}</td><td>${mine?'Signed':`<button data-stalks="${k}|${c.id}" ${brokenOff(staffKey(k,c.id))||staffInterest(c).no?'disabled':''}>${staffInterest(c).no?'Not interested':brokenOff(staffKey(k,c.id))?'Talks broke off':staffBids()[k]?.id===c.id?'Offer out':'Negotiate'}</button>`}</td></tr>`;}).join('')).join('')}</table></div>`;
}
