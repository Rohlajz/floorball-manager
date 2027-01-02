// ---- the people who work at the other clubs, and the staff market ----
// It works like the market for players, with one difference: nobody can be bought. Somebody without a club can start at
// once. Somebody who works for another club can only be signed when his contract runs out: from 1 March you may talk to
// him, and he comes with the new season.
// How many jobs a club fills depends on its league
const CLUB_JOBS={1:JOB_ORDER,2:JOB_ORDER.slice(0,8),3:['youth','assistant','gkcoach','fitness','physio'],4:['youth','assistant','gkcoach','physio'],5:['youth','assistant','gkcoach'],6:['youth','assistant']};
// Kept is only one number for each of them: the job, how good he is, and the how many-th man in that job he is. His name
// and the rest follow from that, so that the same people work at the same clubs in every career
const CLUB_MAN=1e7,packMan=(job,r,n)=>job*1e5+r*1e3+n;
function newManRating(i){
 const c=G.clubs[i],tier=divOf(c.div).tier,pull=PULL[tier]+clamp(((c.level||LEVEL[tier])-LEVEL[tier])*1.2,-8,8);
 return Math.round(clamp(pull*.85-3+(Math.random()+Math.random()-1)*18,8,96));
}
const hiresStaff=i=>{const c=G.clubs[i];return i>0&&!c.gone&&!!divOf(c.div)&&c.div!=='REG'&&!myResIds().includes(i);};
function staffAt(i){
 const all=G.clubStaff||(G.clubStaff={});
 return all[i]||(all[i]=seeded('staff|'+G.clubs[i].name,()=>CLUB_JOBS[Math.min(6,divOf(G.clubs[i].div).tier)].map(job=>packMan(JOB_ORDER.indexOf(job),newManRating(i),0))));
}
// contracts last two or three seasons; then he signs again, or moves on
const manUntil=(id,season=G.season)=>{const luck=nameHash('deal|'+id),length=2+luck%2,h=Math.floor(luck/4)%length;return season+(length-(season+h)%length)%length;};
// everybody who works for another club, made up again only when something has changed
let staffBook={of:null,key:'',men:[],by:new Map()};
function clubMen(){
 if(!G.clubStaff)G.clubStaff={};
 const key=[G.season,G.clubs.length,G.staffTurn||0,myResIds().join()].join('|');
 if(staffBook.of===G.clubStaff&&staffBook.key===key)return staffBook.men;
 const men=[];
 G.clubs.forEach((c,i)=>{if(hiresStaff(i))for(const n of staffAt(i)){
  const j=Math.floor(n/1e5),r=Math.floor(n/1e3)%100,k=n%1e3,id=CLUB_MAN+i*1e4+j*100+k%100;
  const man=seeded(`man|${c.name}|${j}|${k}`,()=>{const a=rnd(10),b=rnd(8);return{name:czechName(),stats:[r+a,r-a,r+b,r-b].map(v=>Math.max(1,Math.min(99,v)))};});
  men.push({id,...man,club:i,job:JOB_ORDER[j],until:manUntil(id)});
 }});
 staffBook={of:G.clubStaff,key,men,by:new Map(men.map(m=>[m.id,m]))};
 return men;
}
const clubMan=id=>{if(!(id>=CLUB_MAN))return null;clubMen();return staffBook.by.get(id)||null;};
// signed for next season: by you (G.staffPre) or by another club
const staffPre=()=>G.staffPre||(G.staffPre=[]);
const manGone=id=>staffPre().some(x=>x.id===id)||(G.staffGone||[]).includes(id);
const filledNext=role=>staffPre().find(x=>x.role===role);
const inTalksWith=id=>Object.values(staffBids()).find(b=>b.id===id&&!b.renew);
// why somebody from another club cannot be signed: [in a word, in a sentence]
function manBlock(m){
 if(m.club===undefined||m.club===null||inTalksWith(m.id))return null;
 if(manGone(m.id))return['Signed elsewhere','He has already signed for next season.'];
 if(m.until>G.season)return['Under contract',`His contract runs until ${FIRST_YEAR+m.until}. Staff cannot be bought, only signed when a contract runs out.`];
 if(divOf(G.clubs[m.club].div).tier<=myDiv().tier-2)return['Not interested','He is not interested: his club plays too far above yours.'];
 if(staffHopes(m))return['Wants to stay','He does not want to leave his club.'];
 if(!preOpen())return['From 1 March','You can talk to him from 1 March, his contract ends this season.'];
 return null;
}
// ---- the new season ----
// Those who signed with you start work, and the places they left are filled. Of the others whose contract has run out,
// some are without a club now and look for work
function freeStaff(role,m){
 const job=JOB_ORDER.find(j=>JOB_ROLES[j].includes(role)&&(j===role||!JOB_ROLES[role])),pool=G.staffPool?.[job];
 if(!pool||pool.some(c=>c.id===m.id))return;
 const busy=new Set(Object.values(staffBids()).map(b=>b.id)),spare=pool.filter(c=>!busy.has(c.id)&&!jobOf(c.id)),out=spare[rnd(spare.length)];
 if(out)pool[pool.indexOf(out)]={id:m.id,name:m.name,stats:m.stats};
}
function staffSummer(){
 const gone=new Set([...(G.staffGone||[]),...staffPre().map(x=>x.id)]),last=G.season-1,come=[];
 // (the book still shows the people of the season that has just ended)
 for(const i in G.clubStaff||{})if(G.clubs[i]&&hiresStaff(+i))G.clubStaff[i]=G.clubStaff[i].map(n=>{
  const j=Math.floor(n/1e5),k=n%1e3,id=CLUB_MAN+i*1e4+j*100+k%100,left=gone.has(id);
  if(!left&&(manUntil(id,last)!==last||Math.random()>=.22))return n;
  if(!left){const m=clubMan(id);if(m)freeStaff(jobRole(m.job),m);}
  return packMan(j,newManRating(+i),k+1);
 });
 for(const x of staffPre()){
  if(!STAFF[x.role]||!hasTeam(STAFF[x.role].team))continue;
  const old=G.staff[x.role];if(old)freeStaff(x.role,old);
  G.staff[x.role]={q:starsOf(x),id:x.id,name:x.name,stats:x.stats,wage:x.wage,until:G.season+(+x.years)-1};
  come.push(`<b>${x.name}</b> · <span>${fullName(x.role)}</span>`);
 }
 G.staffPre=[];G.staffGone=[];G.staffTurn=(G.staffTurn||0)+1;
 if(come.length)send('staff','Club secretary','New staff have arrived',`<p><span>The staff who signed with us in the spring start work today.</span></p><p>${come.join('<br>')}</p>`,{tab:'Staff',action:'Open staff'});
}
// ---- the market ----
const SF_EMPTY={role:'all',league:'all',type:'all',minRating:'',maxWage:'',q:''};
let sf={...SF_EMPTY},staffShown=null,stSort={key:'rating',dir:-1};
// both scouts do the same work: one line in the list of jobs
const marketJob=j=>j==='scout2'?'scout1':j,jobName=j=>marketJob(j)==='scout1'?'Scout':STAFF[jobRole(j)].name;
const firstRole=(job,c)=>rolesOf(job).find(r=>!filledNext(r)||c?.club===undefined)||rolesOf(job)[0];
const hopedWage=e=>staffWants(JOB_ROLES[e.job][0],e.c,'2',false).pay;
const ST_SORTS={role:{of:e=>JOB_ORDER.indexOf(marketJob(e.job)),first:1},rating:{of:e=>staffRating(e.c),first:-1},until:{of:e=>e.club===null?0:e.c.until,first:1},wage:{of:hopedWage,first:-1}};
function sortStaff(key){stSort={key,dir:stSort.key===key?-stSort.dir:ST_SORTS[key].first};}
function stHead(key,text,title,left){
 const on=stSort.key===key;
 return`<th${left?' class="left"':''} title="${title}" aria-sort="${on?(stSort.dir>0?'ascending':'descending'):'none'}"><button class="trainhead ${on?'on':''}" data-stsort="${key}"><span>${text}</span><i aria-hidden="true">${on?(stSort.dir>0?'▲':'▼'):'↕'}</i></button></th>`;
}
// everybody who does not work for you: those without a club, and those at the other clubs
const staffEntries=()=>[...JOB_ORDER.flatMap(job=>(G.staffPool[job]||[]).filter(c=>!jobOf(c.id)).map(c=>({c,job,club:null}))),...clubMen().map(c=>({c,job:c.job,club:c.club}))];
const staffKind=e=>e.club===null?'free':e.c.until>G.season?'under':'ending';
const STAFF_KINDS={free:'Free agent',ending:'Contract ending',under:'Under contract'};
// what can be done about somebody: the reason if nothing can
function staffDeal(e){
 const bid=inTalksWith(e.c.id);if(bid)return{bid};
 const no=manBlock(e.c);if(no)return{word:no[0],why:no[1]};
 const mood=staffInterest(e.c);if(mood.no)return{word:'Not interested',why:mood.why[0]};
 const roles=rolesOf(e.job).filter(r=>!(e.club!==null&&filledNext(r)));
 if(!roles.length)return{word:'Job filled',why:'The job is already filled for next season.'};
 const open=roles.filter(r=>!brokenOff(staffKey(r,e.c.id)));
 if(!open.length)return{word:'Talks broke off',why:'Talks broke off. Try again after the next match.'};
 return{role:open.includes(staffWant)?staffWant:open[0]};
}
function staffButton(e){
 const d=staffDeal(e);
 if(d.bid)return d.bid.state==='agreed'?`<button class="go" data-sok="${d.bid.role}">Confirm move</button>`:`<button data-stalks="${d.bid.role}|${e.c.id}">Offer out</button>`;
 return`<button ${d.role?`data-stalks="${d.role}|${e.c.id}"`:`disabled title="${d.why}"`}>Negotiate</button>`;
}
const clubCell=(i,size=16)=>`<button class="name" data-team="${i}" title="Open the team page">${crest(G.clubs[i].name,size)}${G.clubs[i].name}</button>`;
function staffResults(){
 const words=plain(sf.q).split(/\s+/).filter(Boolean),far=ST_SORTS[stSort.key];
 const found=staffEntries().filter(e=>(sf.role==='all'||marketJob(e.job)===sf.role)
  &&(sf.league==='all'||(e.club===null?sf.league==='free':String(divOf(G.clubs[e.club].div).tier)===sf.league))
  &&(sf.type==='all'||staffKind(e)===sf.type)&&(sf.minRating===''||staffRating(e.c)>=+sf.minRating)
  &&words.every(w=>plain(e.c.name+' '+(e.club===null?'free agent':G.clubs[e.club].name)).includes(w))
  &&(sf.maxWage===''||eurValue(hopedWage(e))<=+sf.maxWage))
  .map(e=>[far.of(e)*stSort.dir,staffRating(e.c),e]).sort((a,b)=>a[0]-b[0]||b[1]-a[1]).map(x=>x[2]);
 const early=sf.type==='ending'&&!preOpen()?'<div class="card"><b>From 1 March you can talk to the staff whose contracts end this season.</b></div>':'';
 return`${early}<small><span>Money for staff: ${eur(Math.max(0,staffRoom()))}</span> · <span>all staff cost ${eur(staffWages())} per month</span></small>
 <div class="card scroll trlist"><h2><span>Staff: ${found.length}</span> <small>${found.length>100?'showing the first 100':''}</small></h2><table><tr>${stHead('role','Role','Role',true)}<th class="left">Name</th>${stHead('rating','Rating','Rating')}<th class="left">Club</th>${stHead('until','Until','End of the contract')}${stHead('wage','Wage','Expected wage')}<th></th></tr>${found.slice(0,100).map(e=>{
  const kind=staffKind(e),no=e.club===null||kind==='under'?null:manBlock(e.c);
  return`<tr><td class="left">${jobName(e.job)}</td><td class="left"><button class="name" data-staffcard="${e.c.id}">${e.c.name}</button></td><td>${staffStars(e.c)} <b>${staffRating(e.c)}</b></td><td class="left">${e.club===null?'Free agent':`${clubCell(e.club)} <small>${STAFF_KINDS[kind]}</small>${no&&no[0]!=='From 1 March'?` <small class="stays" title="${no[1]}">${no[0]}</small>`:''}`}</td><td class="left">${e.club===null?'–':FIRST_YEAR+e.c.until}</td><td>${eur(hopedWage(e))}</td><td>${staffButton(e)}</td></tr>`;}).join('')}</table></div>`;
}
function staffMarket(){
 const select=(key,label,options)=>`<label>${label}<select data-sf="${key}">${options.map(([v,t])=>`<option value="${v}" ${sf[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const number=(key,label)=>`<label>${label}<input type="number" min="0" data-sf="${key}" value="${sf[key]}" inputmode="numeric"></label>`;
 const next=staffPre().length?`<div class="card scroll"><h2>Staff who join us next season <small>${staffPre().length}</small></h2><table><tr><th class="left">Name</th><th class="left">Role</th><th>Rating</th><th class="left">Comes from</th><th>Wage per month</th></tr>${staffPre().map(x=>`<tr><td class="left"><b>${x.name}</b></td><td class="left">${fullName(x.role)}</td><td>${staffRating(x)}</td><td class="left">${crest(x.from,16)}${x.from}</td><td>${eur(x.wage)}</td></tr>`).join('')}</table></div>`:'';
 return staffBidsCard()+next+`<div class="card"><div class="filters"><label class="search">Search<input type="search" data-search="staff" value="${sf.q.replace(/"/g,'&quot;')}" placeholder="Name or club" autocomplete="off"></label>${select('role','Role',[['all','All'],...JOB_ORDER.filter(j=>j!=='scout2').map(j=>[j,jobName(j)])])}${select('league','League',[['all','All'],['free','Free agents'],['1','Superliga'],['2','1. liga'],['3','Národní liga'],['4','Divize'],['5','Regional League'],['6','District league']])}${select('type','Offer',[['all','All'],['free','Free agents'],['ending','Contract ending'],['under','Under contract']])}${number('minRating','Min rating')}${number('maxWage','Max wage '+curSign())}<button data-sfclear="1">Clear</button></div>
 <small><span>Staff cannot be bought from other clubs: you can only sign somebody whose contract is running out.</span> <span>A free agent can start at once.</span></small></div>
 <div id="stResults">${staffResults()}</div>`;
}
// everything about one of them, opened from his name
function staffCard(){
 const e=staffShown===null?null:staffEntries().find(e=>e.c.id===staffShown);if(!e){staffShown=null;return'';}
 const c=e.c,d=staffDeal(e),q=starsOf(c),fact=(k,v)=>`<div><small>${k}</small><b>${v}</b></div>`,role=d.role||d.bid?.role||firstRole(e.job,c);
 const effect=r=>`<li><b>${fullName(r)}</b><small>${STAFF[r].effect(q)}</small></li>`;
 return`<div class="shade" data-close="1"><div class="player staffcard" role="dialog" aria-label="${c.name}"><div class="phead"><span class="avatar">${initials(c.name)}</span><div class="pname"><h2>${c.name}</h2><small><span>${jobName(e.job)}</span> · ${e.club===null?'<span>Free agent</span>':clubCell(e.club)}</small></div><div class="prate"><div><small>Rating</small><b class="${grade(staffRating(c))}">${staffRating(c)}</b></div></div><button data-close="1" aria-label="Close">✕</button></div>
 <p>${staffStars(c)}</p>${staffStats(jobRole(e.job),c)}
 <div class="facts">${fact('Contract',e.club===null?'Free agent':`<span>Until ${FIRST_YEAR+c.until}</span>`)}${fact('Expected wage',eur(staffWants(role,c,'2',false).pay))}${fact('Signing fee',e.club===null?eur(staffWants(role,c,'2',false).fee):'None')}</div>
 ${d.why?'':(w=>interestBox(w.m,w.why))(staffWants(role,c,'2',false))}
 <h3>What he can do for you</h3><ul class="effects">${rolesOf(e.job).map(effect).join('')}</ul>
 <div class="cfoot">${d.why?`<small>${d.why}</small>`:e.club===null||d.bid?'':'<small>He works for his club until the season ends and joins us on 1 July.</small>'}<div class="cbtns">${staffButton(e)}</div></div></div></div>`;
}
