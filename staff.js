// backroom staff for the first team and the juniors. Everyone is rated 1 to 99, and the stars show the
// same rating on a scale of five (q, used in the effects, is the number of stars)
const STAFF={
 assistant:{team:'A',name:'Assistant coach',stats:['Tactics','Training','Motivation','Man management'],about:'Runs training with you.',effect:q=>`Player development +${pct(starPower(q)*8)}%`},
 gkcoach:{team:'A',name:'Goalkeeping coach',stats:['Reflex drills','Positioning','Distribution','Communication'],about:'Works with your goalkeepers.',effect:q=>`Goalkeeper development +${pct(starPower(q)*10)}%`},
 fitness:{team:'A',name:'Fitness coach',stats:['Strength work','Stamina work','Speed work','Discipline'],about:'Strength and stamina work.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to improve physical condition`},
 doctor:{team:'A',name:'Doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`${pct(starPower(q)*.4)}% more lost fitness back each day`},
 physio:{team:'A',name:'Physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 analyst:{team:'A',name:'Video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies your matches and opponents.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to gain intelligence`},
 scout1:{team:'Scout',name:'Scout 1',stats:['Judging ability','Judging potential','Contacts','Adaptability'],about:'Goes on scouting missions for the first team and the juniors.',effect:q=>`${q>=4?'Reaches the strongest leagues':q>=2?'Reaches one league higher':'Looks at your league and lower'}, potential range ${q>=4?'very small':q>=2?'smaller':'slightly smaller'}`},
 scout2:{team:'Scout',name:'Scout 2',stats:['Judging ability','Judging potential','Contacts','Adaptability'],about:'Goes on scouting missions for the first team and the juniors.',effect:q=>`${q>=4?'Reaches the strongest leagues':q>=2?'Reaches one league higher':'Looks at your league and lower'}, potential range ${q>=4?'very small':q>=2?'smaller':'slightly smaller'}`},
 youth:{team:'Youth',name:'Coach',stats:['Working with juniors','Training','Tactics','Patience'],about:'Takes charge of the under-19 team and its lineup. Agrees with the other coaches who plays where, and writes to you when somebody should change teams.',effect:q=>`Picks the youth lineup · junior development +${pct(starPower(q)*7)}%`},
 yassist:{team:'Youth',name:'Assistant coach',stats:['Working with juniors','Training','Motivation','Communication'],about:'Gives juniors more individual attention.',effect:q=>`Junior development +${pct(starPower(q)*4)}%`},
 ygk:{team:'Youth',name:'Goalkeeping coach',stats:['Reflex drills','Positioning','Working with juniors','Patience'],about:'Works with junior goalkeepers.',effect:q=>`Junior goalkeeper development +${pct(starPower(q)*10)}%`},
 yfit:{team:'Youth',name:'Fitness coach',stats:['Strength work','Stamina work','Working with juniors','Discipline'],about:'Builds up young players.',effect:q=>`${pct(starPower(q)*3)}% chance per junior and match to improve physical condition`},
 ydoctor:{team:'Youth',name:'Doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`${pct(starPower(q)*.4)}% more lost fitness back each day`},
 yphysio:{team:'Youth',name:'Physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 yanalyst:{team:'Youth',name:'Video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies matches with the juniors.',effect:q=>`${pct(starPower(q)*3)}% chance per junior and match to gain intelligence`},
 bcoach:{team:'B',name:'Coach',stats:['Tactics','Training','Motivation','Man management'],about:'Takes charge of your B team and its lineup. Agrees with the other coaches who plays where, and writes to you when somebody should change teams.',effect:q=>`Picks the B team lineup · B team development +${pct(starPower(q)*10)}%`},
 bassist:{team:'B',name:'Assistant coach',stats:['Tactics','Training','Motivation','Man management'],about:'Runs B team training.',effect:q=>`B team development +${pct(starPower(q)*15)}%`},
 bgk:{team:'B',name:'Goalkeeping coach',stats:['Reflex drills','Positioning','Distribution','Communication'],about:'Works with the B team goalkeepers.',effect:q=>`B team goalkeeper development +${pct(starPower(q)*20)}%`},
 bfit:{team:'B',name:'Fitness coach',stats:['Strength work','Stamina work','Speed work','Discipline'],about:'Strength and stamina work.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to improve physical condition`},
 bdoctor:{team:'B',name:'Doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`${pct(starPower(q)*.4)}% more lost fitness back each day`},
 bphysio:{team:'B',name:'Physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 banalyst:{team:'B',name:'Video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies matches with the B team.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to gain intelligence`}
};
const STAFF_SHARE=[.004,.008,.014,.022,.032],STARS=5;
// how many people look for each job, and about how good they are
const CANDIDATES=[16,20,24,28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,93];
// five stars are worth three points of effect
const starPower=q=>q*3/STARS,pct=n=>Math.round(n*10)/10;
const staffRating=m=>Math.max(1,Math.min(99,Math.round(m.stats.reduce((s,v)=>s+v,0)/m.stats.length)));
const starsOf=m=>staffRating(m)*STARS/99;
// the C team, and a D or E team, have the same staff as the B team
for(const x of['C','D','E'])for(const[k,s]of Object.entries(STAFF))if(s.team==='B')STAFF[x.toLowerCase()+k.slice(1)]={...s,team:x,about:s.about.replaceAll('B team',x+' team'),effect:q=>s.effect(q).replaceAll('B team',x+' team')};
let staffTab='A';
const staffPower=role=>starPower(G.staff?.[role]?.q||0);
// the market knows people by their job only; the team is chosen when you negotiate. Each list of
// candidates is kept under the first job named here, followed by what he can be signed as
const JOB_ROLES={youth:['assistant','youth','bcoach','ccoach','dcoach','ecoach'],assistant:['assistant','yassist','bassist','cassist','dassist','eassist'],gkcoach:['gkcoach','ygk','bgk','cgk','dgk','egk'],fitness:['fitness','yfit','bfit','cfit','dfit','efit'],doctor:['doctor','ydoctor','bdoctor','cdoctor','ddoctor','edoctor'],physio:['physio','yphysio','bphysio','cphysio','dphysio','ephysio'],analyst:['analyst','yanalyst','banalyst','canalyst','danalyst','eanalyst'],scout1:['scout1'],scout2:['scout2']};
const JOB_ORDER=['youth','assistant','gkcoach','fitness','doctor','physio','analyst','scout1','scout2'];
const jobRole=job=>job==='youth'?'youth':JOB_ROLES[job][0];
const TEAM_NAME={A:'Main team',Youth:'Youth team',B:'B team',C:'C team',D:'D team',E:'E team'};
// for lists where jobs of different teams stand side by side
const fullName=k=>{const s=STAFF[k],t={Youth:'Youth ',B:'B team ',C:'C team ',D:'D team ',E:'E team '}[s.team];return t?t+s.name.toLowerCase():s.name;};
// the share of the turnover rises with the rating, faster at the top
function staffShare(q){const x=Math.max(0,Math.min(STARS-1,q-1)),i=Math.min(STARS-2,Math.floor(x));return STAFF_SHARE[i]+(STAFF_SHARE[i+1]-STAFF_SHARE[i])*(x-i);}
const staffWage=(q,role)=>Math.max(10,Math.round(staffShare(q)*myT()/PAY_MONTHS*((STAFF[role]?.team||'A')!=='A'?.6:1)));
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
 // older careers had a list of candidates for every team: there is one for each job now
 for(const job of JOB_ORDER){
  const keys=[job,...JOB_ROLES[job].filter(r=>r!==job&&!JOB_ROLES[r])];
  const all=keys.flatMap(k=>G.staffPool[k]||[]).filter(c=>c.stats),held=new Set(Object.values(G.staffBids||{}).map(b=>b.id));
  for(const c of all)c.id||=G.nextId++;
  for(const k of keys)if(k!==job)delete G.staffPool[k];
  let pool=all;
  if(all.length>CANDIDATES.length){
   // keep a spread of ratings, and anyone you are talking to
   const by=[...all].sort((a,b)=>staffRating(a)-staffRating(b)),keep=new Set(by.filter(c=>held.has(c.id)));
   for(let i=0;keep.size<CANDIDATES.length&&i<by.length*2;i++)keep.add(by[Math.floor(i*by.length/CANDIDATES.length)%by.length]);
   pool=by.filter(c=>keep.has(c));
  }else if(all.length<CANDIDATES.length){
   const wanted=[...CANDIDATES];
   for(const c of pool){const r=staffRating(c);wanted.splice(wanted.reduce((best,v,i)=>Math.abs(v-r)<Math.abs(wanted[best]-r)?i:best,0),1);}
   pool.push(...wanted.map(r=>makeStaffer(job,r)));
  }
  G.staffPool[job]=pool;
 }
 for(const k in STAFF){
  const m=G.staff[k];if(!m)continue;
  // staff signed under the old star scales keep their name
  if(!m.stats)m.stats=makeStaffer(k,CANDIDATES[Math.min(19,4*(m.q||1)-1)]).stats;
  m.id||=G.nextId++;
  m.q=starsOf(m);m.until||=G.season||1;
 }
}
// the list a man is on, given something he can be signed as
const jobKey=(role,id)=>JOB_ORDER.find(j=>JOB_ROLES[j].includes(role)&&G.staffPool[j]?.some(c=>c.id===id));
// the job he already does for you, if any
const jobOf=id=>Object.keys(G.staff||{}).find(k=>G.staff[k].id===id);
// a good man is less keen on a lower team, and more so the lower it is
const TEAM_STEP={A:0,Youth:1,B:1,C:2,D:2,E:2};
const teamStep=(role,c)=>{const r=staffRating(c),step=TEAM_STEP[STAFF[role].team]||0;return step*(r>=60?1:r>=35?.5:0);};
function switchMood(role,c){
 const step=teamStep(role,c);
 if(step)return{m:1+.18*step,why:step>=2||'CDE'.includes(STAFF[role].team)?`The ${STAFF[role].team} team is well below what he is looking for.`:'He would rather work with a higher team.'};
 return staffRating(c)<25&&STAFF[role].team!=='A'?{m:.95,why:'He is glad to start with this team.'}:{m:1,why:''};
}
// settled for each man, job and season, so asking again changes nothing
const turnsDownSwitch=(role,c)=>(c.id*7+role.length*3+(G.season||1)*5)%10<Math.floor(teamStep(role,c)*2);
// talks with a staff candidate
const staffKey=(role,id)=>'staff-'+role+'-'+id;
const candidate=(role,id)=>G.staffPool[jobKey(role,id)]?.find(c=>c.id===id);
const staffFee=(role,q)=>Math.max(10,Math.round(staffWage(q,role)/10)*10);
const staffPay=(role,m)=>m.wage||staffWage(m.q,role);
// staff leave when their deal runs out
function renewStaff(){
 const gone=[];
 for(const[role,m]of Object.entries(G.staff||{}))if(m.until<G.season){gone.push(`${m.name} (${fullName(role).replace(/^(?!B |C )./,x=>x.toLowerCase())})`);delete G.staff[role];}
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
let trTab='players',trRole='all',staffSort='',staffBack=false,staffWant='';
// a tap on a heading sorts by it, a second tap turns the order round; until then the list goes by role
const STAFF_SORTS={role:'Role',stars:'Stars',rating:'Rating',wage:'Wage per month'};
function sortStaff(k){staffBack=staffSort===k&&!staffBack;staffSort=k;}
// numbers start with the highest, roles in the order of the staff list
const staffArrow=k=>(k==='role')!==staffBack?'↑':'↓';
const staffHead=k=>`<th${k==='role'?' class="left"':''} aria-sort="${staffSort!==k?'none':staffArrow(k)==='↑'?'ascending':'descending'}"><button class="sorthead${staffSort===k?' on':''}" data-stsort="${k}" title="Sort by ${STAFF_SORTS[k].toLowerCase()}">${STAFF_SORTS[k]}${staffSort===k?' '+staffArrow(k):''}</button></th>`;
// a club without a B team has no use for its coach, nor for a page with the B team's staff
const hasTeam=x=>!RES.includes(x.toLowerCase())||resIndex(x.toLowerCase())>=0;
const jobs=()=>Object.entries(STAFF).filter(([k])=>hasTeam(STAFF[k].team));
function staffPage(){
 if(!hasTeam(staffTab))staffTab='A';
 const roles=jobs().filter(([,s])=>s.team===staffTab);
 const card=([k,s])=>{const m=G.staff[k];
  return`<div class="card"><h2>${s.name}</h2>${m?`<b>${m.name} ${staffGrade(m)}</b>${staffStats(k,m)}<small>${s.effect(m.q)} · ${eur(staffPay(k,m))} per month${m.until?` · contract until season ${seasonName(m.until)}`:''}</small><button data-fire="${k}">Let go</button>`:`<button class="plus" data-findstaff="${k}" aria-label="Sign a ${s.name.toLowerCase()}">+</button>`}</div>`;};
 return staffBidsCard()+`<div class="row sub">${[['A','A team staff'],['Youth','Youth staff'],...RES.map(k=>[k.toUpperCase(),resName(k)+' staff'])].filter(([v])=>hasTeam(v)).map(([v,t])=>`<button data-stab="${v}" class="${staffTab===v?'on':''}">${t}</button>`).join('')}</div>
 <div class="card"><h2>${staffTab==='Youth'?'Youth staff':staffTab+' team staff'} <small>${roles.filter(([k])=>G.staff[k]).length} of ${roles.length} signed · all staff cost ${eur(staffWages())} per month</small></h2></div>
 <div class="facs">${roles.map(card).join('')}</div>`;
}
const transferTabs=()=>`<div class="row sub">${[['players','Players'],['staff','Staff']].map(([v,t])=>`<button data-trtab="${v}" class="${trTab===v?'on':''}">${t}</button>`).join('')}</div>`;
// the roles of one job that your club has a team for
const rolesOf=job=>{const open=new Set(jobs().map(([r])=>r));return JOB_ROLES[job].filter(r=>open.has(r));};
function staffList(list_){
 const list=list_.flatMap(j=>[...G.staffPool[j]].sort((a,b)=>staffRating(b)-staffRating(a)).map(c=>[j,STAFF[jobRole(j)],c]));
 if(!staffSort)return list;
 const value={role:([j])=>JOB_ORDER.indexOf(j),stars:([,,c])=>staffRating(c),rating:([,,c])=>staffRating(c),wage:([j,,c])=>staffWants(JOB_ROLES[j][0],c,'2',false).pay}[staffSort];
 const way=(staffSort==='role'?1:-1)*(staffBack?-1:1);
 return list.sort((a,b)=>way*(value(a)-value(b))||staffRating(b[2])-staffRating(a[2]));
}
function staffButtons(job,c){
 const has=jobOf(c.id);if(has)return`Signed as ${fullName(has).replace(/^(?!B |C )./,x=>x.toLowerCase())}`;
 if(staffInterest(c).no)return'<button disabled>Not interested</button>';
 const roles=rolesOf(job),bid=Object.values(staffBids()).find(b=>b.id===c.id),open=roles.filter(r=>!brokenOff(staffKey(r,c.id)));
 if(bid?.state==='agreed')return`<button class="go" data-sok="${bid.role}">Confirm move</button>`;
 const role=bid?.role||(open.includes(staffWant)?staffWant:open[0]);
 return`<button data-stalks="${role||roles[0]}|${c.id}" ${role?'':'disabled'}>${!role?'Talks broke off':bid?'Offer out':'Negotiate'}</button>`;
}
function staffMarket(){
 const list=JOB_ORDER.filter(j=>trRole==='all'||trRole===j);
 const options=[['all','All staff'],...JOB_ORDER.map(j=>[j,STAFF[jobRole(j)].name])];
 const effect=(j,q)=>j==='youth'?`Picks the lineup · player development +${pct(starPower(q)*7)}%`:STAFF[jobRole(j)].effect(q);
 return staffBidsCard()+`<div class="card"><div class="filters"><label>Role<select data-trrole="1">${options.map(([v,t])=>`<option value="${v}" ${trRole===v?'selected':''}>${t}</option>`).join('')}</select></label></div><small>Staff are made-up people. You choose his team when you negotiate, and a signed one replaces whoever has that job. The better he is, the bigger the club and the higher the team he wants. All staff cost ${eur(staffWages())} per month.</small></div>
 <div class="card scroll"><h2>Staff</h2><table><tr>${staffHead('role')}<th class="left">Name</th>${staffHead('stars')}${staffHead('rating')}${staffHead('wage')}<th class="left">Stats</th><th></th></tr>${staffList(list).map(([j,s,c])=>{const q=starsOf(c),mine=!!jobOf(c.id);
  return`<tr class="${mine?'me':''}"><td class="left">${s.name}</td><td class="left"><b>${c.name}</b></td><td>${staffStars(c)}</td><td><b class="grade">${staffRating(c)}</b></td><td>${eur(staffWants(JOB_ROLES[j][0],c,'2',false).pay)}</td><td class="left">${staffStats(jobRole(j),c)}<small>${effect(j,q)}</small></td><td>${staffButtons(j,c)}</td></tr>`;}).join('')}</table></div>`;
}
