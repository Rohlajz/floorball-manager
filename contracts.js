// every player and staff contract; the ones ending this season come first
const playerEnds=p=>contractEnd(p)<=seasonYear();
const onContract=()=>[...G.squad,...sentDown(),...loanedJuniors()];
// shown before the next season starts
function leaverNote(){
 const players=onContract().filter(p=>!p.loan&&playerEnds(p)).length,staff=Object.values(G.staff).filter(m=>m.until<=G.season).length;
 return players||staff?`<p><b>${players} player${players===1?'':'s'} and ${staff} staff will leave unless you renew them.</b> <button class="link" data-tab="Contracts">Open contracts</button></p>`:'';
}
// by end of contract (soonest first), by wage or by overall rating (highest first); a second press turns it round
let contractSort={key:'ends',turn:1};
const CONTRACT_ORDER={ends:(a,b)=>contractEnd(a)-contractEnd(b),wage:(a,b)=>wage(b)-wage(a),overall:(a,b)=>rating(b)-rating(a)};
// players and staff who leave after this season unless renewed
function expiringMark(){
 const n=onContract().filter(p=>!p.loan&&playerEnds(p)).length+Object.values(G.staff).filter(m=>m.until<=G.season).length;
 return n?`<em title="Contracts expiring after the season">${n}</em>`:'';
}
function sortContracts(key){contractSort={key,turn:contractSort.key===key?-contractSort.turn:1};}
function contractHead(key,label){
 const on=contractSort.key===key,up=(key==='ends')===(contractSort.turn>0);
 return`<th aria-sort="${on?up?'ascending':'descending':'none'}"><button class="csort ${on?'on':''}" data-csort="${key}" title="Sort by ${label.toLowerCase()}">${label} ${on?up?'▲':'▼':'↕'}</button></th>`;
}
function contractsPage(){
 const by=CONTRACT_ORDER[contractSort.key],players=onContract().sort((a,b)=>by(a,b)*contractSort.turn||a.name.localeCompare(b.name,'cs'));
 const staff=Object.entries(G.staff).sort((a,b)=>a[1].until-b[1].until);
 const staffRows=staff.map(([k,m])=>{const ends=m.until<=G.season,key=staffKey(k,m.id),proud=ends&&staffBids()[k]?.id!==m.id&&staffOutgrown(m);
  return`<tr class="${ends?'ending':''}"><td class="left"><b>${m.name}</b></td><td class="left">${fullName(k)}</td><td>${staffGrade(m)}</td><td>${eur(staffPay(k,m))}</td><td>Season ${seasonName(m.until)}${ends?' · expiring':''}</td><td>${proud?'<small>Does not want a new contract</small> ':''}${ends?`<button data-renew="${k}" ${brokenOff(key)||proud?'disabled':''}>${brokenOff(key)?'Talks broke off':'Renew'}</button>`:''}</td></tr>`;}).join('');
 const actions=p=>{
  if(p.loan)return`<small>On loan from ${p.loan.from}</small>${G.squad.includes(p)?'':` <small>${sideTitle(homeTeam(p)||yKindOf(p))}</small>`}`;
  if(p.pre)return`<small>Joins ${p.pre} next season</small>`;
  const ends=playerEnds(p),off=brokenOff(p.id),proud=!bidFor(p.id)&&outgrown(p),can=canSell(p),why=can?'':'title="You need enough players for a team"';
  const button=(kind,label)=>{const key=kind+'|'+p.id,sure=pending===key;return`<button class="mini ${kind} ${sure?'sure':''}" data-act="${key}" ${can?'':'disabled'} ${why}>${sure?'Confirm '+label.toLowerCase():label}</button>`;};
  return`${proud?'<small>Does not want a new contract</small> ':''}${p.suitor?`<small>${p.suitor.club} may sign him on ${dayShort(p.suitor.day)}</small>`:''}<div class="acts"><button class="mini ${ends?'blue':''}" data-prenew="${p.id}" ${off?'disabled title="Talks broke off"':proud?'disabled title="Does not want a new contract"':''}>Renew</button>${p.fromMain?`<small>${resName(teamOf(p))}</small>`:button('loan','Loan')+button('release','Release')}</div>`;
 };
 const out=G.loanedOut||[];
 return bidsCard(true)+staffBidsCard()+`<div class="card scroll"><h2>Player contracts <small>${players.filter(p=>!p.loan&&playerEnds(p)).length} expiring</small></h2><small>Contracts run out on 30 June, and from 1 March other clubs can sign the player for next season. A blue button means the contract ends after this season. A player you loan out comes back next season.</small>
 <table class="contracts"><tr><th class="left">Player</th><th>Position</th><th>Age</th>${contractHead('overall','Overall rating')}${contractHead('wage','Wage per month')}${contractHead('ends','Ends')}<th></th></tr>${players.map(p=>`<tr class="${!p.loan&&playerEnds(p)?'ending':''}"><td class="left"><button class="name" data-card="${p.id}">${p.name}</button></td><td>${p.pos}</td><td>${p.age}</td><td>${rating(p)}</td><td>${eur(wage(p))}</td><td>${p.loan?'On loan':contractEnd(p)}</td><td>${actions(p)}</td></tr>`).join('')}</table></div>
 ${out.length?`<div class="card scroll"><h2>Out on loan <small>${out.length}</small></h2><table><tr><th class="left">Player</th><th>Position</th><th>Age</th><th class="left">Playing for</th><th>Contract ends</th></tr>${out.map(l=>`<tr><td class="left">${l.p.name}</td><td>${l.p.pos}</td><td>${l.p.age}</td><td class="left">${crest(l.to)}${l.to}</td><td>${contractEnd(l.p)}</td></tr>`).join('')}</table></div>`:''}
 <div class="card scroll"><h2>Staff contracts <small>${staff.filter(([,m])=>m.until<=G.season).length} expiring</small></h2><small>Staff leave when their contract runs out. Renew an expiring one to keep them.</small>
 ${staff.length?`<table><tr><th class="left">Name</th><th class="left">Role</th><th>Stars</th><th>Wage per month</th><th>Ends after</th><th></th></tr>${staffRows}</table>`:'<small>No staff signed.</small>'}</div>`;
}
// release and loan ask for a second press before anything happens
let pending='';
function contractAction(key){
 const[kind,id]=key.split('|'),p=G.squad.find(p=>p.id===+id);
 if(!p||!canSell(p)){pending='';return;}
 if(pending!==key){pending=key;return;}
 pending='';
 if(kind==='release'){leaveSquad(p);send('transfer','Club secretary',`${p.name} released`,`${tagName(p)} has left the club.`);return;}
 askLoan(p);
}
// a loan you start yourself also waits for your last word; a club has said it will take him
function askLoan(p){
 let m=G.messages.find(m=>m.offer?.state==='agreed'&&m.offer.pid===p.id);
 if(!m){
  const clubs=G.clubs.slice(1).filter(c=>!c.gone&&divOf(c.div).tier>=myDiv().tier),to=clubs[rnd(clubs.length)].name;
  send('transfer','Club secretary',`Confirm the move: ${p.name}`,`<p><span>${to} are ready to take ${p.name} on loan until the end of the season.</span> <span>You pay no wage for him while he is away.</span></p><p><span>Press Confirm move to complete it.</span></p>`);
  m=G.messages[0];Object.assign(m,{from:to,move:m.id,offer:{pid:p.id,kind:'loan',price:0,state:'agreed'}});
 }
 tab='Messages';msgFilter='all';openMsg=m.id;card=null;save();
}
// gone from your squad, and no longer on any list
function leaveSquad(p){
 for(const i of myResIds())G.clubs[i].players=G.clubs[i].players.filter(q=>q!==p);
 G.clubs[0].youth=G.clubs[0].youth.filter(q=>q!==p);
 for(const k of YSIDES){const c=G.clubs[yIndex(k)];if(c?.youth)c.youth=c.youth.filter(q=>q!==p);}
 G.squad=G.squad.filter(q=>q!==p);G.lineup=G.lineup.map(x=>x===p.id?null:x);
 delete p.noOffers;delete p.loanList;delete p.saleList;
}
function loanOut(p,wanted){
 const team=teamOf(p);leaveSquad(p);
 // his contract date is fixed now so it cannot drift while he is away
 p.until=contractEnd(p);
 const tier=myDiv().tier,clubs=G.clubs.slice(1).filter(c=>divOf(c.div).tier>=tier),to=wanted||clubs[rnd(clubs.length)].name;
 G.loanedOut=[...(G.loanedOut||[]),{p,to,team}];
 send('transfer','Club secretary',`${p.name} joins ${to} on loan`,`${tagName(p)} is away until the end of the season. You pay no wage for him.`);
}
// at the end of the season; young players come back having learned something
function returnLoanedOut(){
 const out=G.loanedOut||[],back=out.map(l=>l.p);
 if(!back.length)return'';
 G.loanedOut=[];
 for(const{p,team}of out){
  if(p.age<=25)for(let i=0;i<4;i++)if(rating(p)<p.pot)develop(p);
  p.fit=100;
  // back to the team he left
  if(isYSide(team)&&yIndex(team)>0)G.clubs[yIndex(team)].youth.push(p);
  else if(isJunior(team))G.clubs[0].youth.push(p);
  else if(RES.includes(team)&&resIndex(team)>=0)G.clubs[resIndex(team)].players.push(p);
  else{if(G.squad.some(q=>q.num===p.num))p.num=0;G.squad.push(p);}
 }
 numberAll();
 return` Back from loan: ${back.map(p=>p.name).join(', ')}.`;
}
