// send the scout to find players at other clubs; reported players can be approached even if not listed
let scoutBrief={league:'all',pos:'all',maxAge:''};
const scoutCost=()=>Math.max(50,Math.round(myT()*.006/10)*10);
const scoutRounds=()=>staffPower('scout')>=3?1:2;
const scoutCount=()=>3+Math.round(staffPower('scout'))+Math.floor((G.fac.scouting-1)/2);
function sendScout(){
 if(G.scout?.job||G.money<scoutCost())return;
 book('scouting',scoutCost());
 G.scout={...G.scout,job:{...scoutBrief,left:scoutRounds()}};
}
// called after each of your matches
function scoutTick(){
 const job=G.scout?.job;
 if(!job||--job.left>0)return;
 const mine=new Set(G.squad.map(p=>p.id)),found=[];
 G.clubs.forEach((c,i)=>{
  if(!i||!c.players||(job.league!=='all'&&String(divOf(c.div).tier)!==job.league))return;
  for(const p of c.players)if(!mine.has(p.id)&&p.age>=18&&(job.pos==='all'||(job.pos==='GK'?p.gk:p.pos===job.pos))&&(!+job.maxAge||p.age<=+job.maxAge))
   found.push({p,club:i,score:rating(p)+p.pot+Math.random()*30});
 });
 const best=found.sort((a,b)=>b.score-a.score).slice(0,scoutCount());
 for(const{p,club}of best){
  p.scouted=true;
  if(!G.listed.some(l=>l.id===p.id))G.listed.push({id:p.id,club,loan:false,scouted:true});
 }
 G.scout={job:null,report:{ids:best.map(f=>f.p.id),season:G.season}};
 send('scout','Head scout',best.length?`Scout report: ${best.length} players found`:'Scout report: nobody found',best.length?`Best of them: ${best[0].p.name}, ${best[0].p.age}, ${G.clubs[best[0].club].name}.`:'Nobody matched what you asked for. Try a wider search.',{tab:'Scouting',action:'Open scouting'});
}
function scoutingPage(){
 const job=G.scout?.job,list=offers(),report=(G.scout?.report?.ids||[]).map(id=>list.find(o=>o.p.id===id)).filter(Boolean);
 const select=(key,label,options)=>`<label>${label}<select data-scout="${key}">${options.map(([v,t])=>`<option value="${v}" ${scoutBrief[key]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 return`<div class="card"><h2>Send the scout</h2>${job?`<b>The scout is away. Report after ${job.left} more match${job.left>1?'es':''}.</b>`:`<div class="filters">${select('league','League',[['all','All'],['1','Superliga'],['2','1. liga'],['3','Národní liga'],['4','Divize']])}${select('pos','Position',[['all','All'],...['GK',...POS].map(x=>[x,POSNAME[x]])])}${select('maxAge','Oldest age',[['','Any'],['21','21'],['25','25'],['29','29']])}<button class="go" data-sendscout="1" ${G.money>=scoutCost()?'':'disabled'}>Send for ${eur(scoutCost())}</button></div>`}
 <small>${scoutCount()} players per report. A head scout and a better scouting network find more and judge potential more closely.</small></div>
 <div class="card scroll"><h2>Last report</h2>${report.length?`<table><tr><th>Position</th><th class="left">Player name</th><th>Overall / Potential</th><th>Age</th><th class="left">Club</th><th>Fee</th><th></th></tr>${report.map(o=>{const why=blocked(o);return`<tr><td>${o.p.pos}</td><td class="left"><button class="name" data-card="${o.p.id}">${o.p.name}</button></td><td><b>${rating(o.p)}</b> / ${potText(o.p)}</td><td>${o.p.age}</td><td class="left">${crest(G.clubs[o.club].name)}${G.clubs[o.club].name}</td><td>${eur(o.price)}</td><td><button data-talks="${o.p.id}" ${why?`disabled title="${why}"`:''}>Start negotiations</button></td></tr>`;}).join('')}</table>`:'<small>No report yet, or everyone on it has moved.</small>'}</div>`;
}
