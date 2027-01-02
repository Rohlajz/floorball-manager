// Staff weigh an offer like players do: the answer takes days, other clubs bid, and a good man will not join a small club.
const PULL={1:99,2:80,3:65,4:50,5:40,6:32};
// the best rating a club can hope to attract sits a little above this
function clubPull(i){const tier=divOf(G.clubs[i].div).tier;return PULL[tier]+clamp((clubRating(i)-LEVEL[tier])*1.2,-8,8);}
const staffBids=()=>G.staffBids||(G.staffBids={});
const staffPerson=(role,id,renew)=>renew?G.staff[role]:candidate(role,id);
// How keen somebody is goes by the same rules as with players (reluctance and loyalty in deals.js): the league counts.
// A league up appeals to him, a league down takes persuading, the more the better he is for the club he is at, and a man
// two or more leagues above does not come. One without a club looks for a job in the league he is good enough for.
// The words for it and what each step costs are those of the players
const staffTypical=tier=>PULL[tier]*.85-3;
const staffFit=c=>[1,2,3,4,5,6].reduce((best,t)=>Math.abs(staffTypical(t)-staffRating(c))<Math.abs(staffTypical(best)-staffRating(c))?t:best,6);
function staffInterest(c,i=0,renew=false){
 const tier=divOf(G.clubs[i].div).tier,why=[];let m=1;
 if(renew){
  if(staffHopes(c)){m-=.1;why.push('He hopes for a future here.');}
  if(tier>1&&staffRating(c)>staffTypical(tier)+10){m+=.1;why.push('He thinks he is good enough for a better league.');}
  return{no:false,m,why};
 }
 const at=c.club>0?divOf(G.clubs[c.club].div).tier:staffFit(c),down=tier-at;
 if(down>=2)return{no:true,m:1+down*.2,why:[c.club>0?'He is not interested: his club plays too far above yours.':'He is not interested: he is looking for a job in a much better league than yours.']};
 if(!(c.club>0)){
  m+=down>0?down*.1:Math.max(-2,down)*.04;
  if(down)why.push(down>0?'He is looking for a job in a better league.':'He sees a good step for his career.');
 }else if(down>0){
  const gap=staffRating(c)-staffTypical(at),place=gap>=6?2:gap>=-6?1:0;
  m+=down*(place===2?.4:place===1?.22:.12);
  why.push(place===2?'His club relies on him in a better league.':'It would be a step down a league.');
 }else if(down<0){m+=Math.max(-2,down)*.07;why.push('A move up a league appeals to him.');}
 return{no:false,m:Math.max(.8,m),why};
}
// the same as with players: some hope for a future where they are, and some are too good for your league and want no
// new contract (see outgrown)
const staffHopes=c=>nameHash('staffstay|'+c.id+'|'+G.season)%100<15;
function staffOutgrown(c){
 const tier=nextTier();if(tier<2||staffHopes(c))return false;
 const gap=staffRating(c)-staffTypical(tier);
 return gap>=10&&nameHash('staffambition|'+c.id+'|'+G.season)%997/997<Math.min(.7,.25+(gap-10)*.03);
}
function staffWants(role,c,years,renew,i=0){
 const q=starsOf(c),n=staffInterest(c,i,renew),mood=moodOf(c.id);
 // the team you want him for changes how keen he is on your club
 if(!renew&&!i){const move=switchMood(role,c);n.m*=move.m;if(move.why)n.why.push(move.why);}
 return{...n,fee:renew||c.club>0?0:up(staffFee(role,q)*.9*mood,10),pay:Math.ceil(Math.max(10,staffWage(q,role)*1.02*LONG_DEAL[years]*n.m*mood))};
}
// what a staff offer would use of the money that is safe to spend, this season's wages included
const staffCost=(role,fee,pay)=>fee+PAY_MONTHS*Math.max(0,pay-(G.staff[role]?staffPay(role,G.staff[role]):0));
const staffRoom=skip=>spare()-heldFees()-PAY_MONTHS*heldWages()-Object.entries(staffBids()).filter(([k,b])=>k!==skip&&(b.state==='sent'||b.state==='agreed')).reduce((s,[k,b])=>s+staffCost(k,b.fee,b.pay),0);
const tooDear=(role,fee,pay)=>staffCost(role,fee,pay)>0&&staffCost(role,fee,pay)>Math.max(0,staffRoom(role));
function openStaffTalks(role,id,renew){
 if(!renew&&jobOf(id))return;
 const c=staffPerson(role,id,renew);if(!c||brokenOff(staffKey(role,id))||staffInterest(c,0,renew).no||renew&&staffOutgrown(c)&&staffBids()[role]?.id!==id||!renew&&(manBlock(c)||c.club>0&&filledNext(role)))return;
 const b=staffBids()[role],had=b&&b.id===id?b:null,w=staffWants(role,c,had?.years||'2',renew),last=had&&(had.ask||had);
 card=staffShown=null;talk={kind:'staff',renew,role,id,q:starsOf(c),fee:last?last.fee:w.fee,wage:last?last.pay:w.pay,years:had?.years||'2',msg:had?.state==='sent'?'You already have an offer out. Sending again replaces it.':b?.state==='agreed'&&!had?`${b.name} has agreed to take this job and waits for your confirmation. A new offer calls that off.`:'',tries:had?.tries||0};
}
// another team for the same man: what he asks starts again from the new job
function switchStaffJob(role){
 if(talk?.kind!=='staff'||talk.renew||talk.role===role||brokenOff(staffKey(role,talk.id)))return;
 const c=candidate(role,talk.id);if(!c)return;
 const w=staffWants(role,c,talk.years,false);
 Object.assign(talk,{role,fee:w.fee,wage:w.pay,msg:''});
}
function startStaffTalks(role,id){if(STAFF[role])openStaffTalks(role,id,false);}
function renewStaffTalks(role){const m=G.staff[role];if(m&&m.until<=G.season)openStaffTalks(role,m.id,true);}
function staffTalkCard(){
 const{role,id,renew}=talk,c=staffPerson(role,id,renew);if(!c)return'';
 const w=staffWants(role,c,talk.years,renew);
 const job=renew?null:jobKey(role,id),from=c.club>0?G.clubs[c.club].name:'',open=job?rolesOf(job).filter(r=>!from||!filledNext(r)):[];
 const teams=renew||open.length<2?'':`<div class="tfield"><label>Sign him for</label><div class="seg wrap">${open.map(r=>`<button data-stjob="${r}" class="${r===role?'on':''}" aria-pressed="${r===role}" ${brokenOff(staffKey(r,id))?'disabled':''}>${TEAM_NAME[STAFF[r].team]||STAFF[r].name}</button>`).join('')}</div></div>`;
 return talkWindow({deals:teams,name:c.name,sub:`<span>${STAFF[role].name}</span>${TEAM_NAME[STAFF[role].team]?` · <span>${TEAM_NAME[STAFF[role].team]}</span>`:''}${from?` · ${crest(from,16)}${from}`:''} · ${staffStars(c)}`,badge:`<div class="ovr"><b>${staffRating(c)}</b><small>rating</small></div>`,
  asks:[['He expects (signing fee)',renew||from?'None':eur(w.fee)],['He expects (wage)',eur(w.pay)+' per month']],
  fields:renew||from?[['wage','Wage per month',w.pay]]:[['fee','Signing fee',w.fee],['wage','Wage per month',w.pay]],years:true,send:'Send offer',
  extra:interestBox(w.m,w.why)+(G.staff[role]&&!renew?`<small>He would replace ${G.staff[role].name}.</small>`:'')+(from?'<small>He works for his club until the season ends and joins us on 1 July.</small>':'')+'<small>The answer takes a few days. Other clubs may bid too.</small>'});
}
function makeStaffOffer(){
 const{role,id,renew}=talk,c=staffPerson(role,id,renew);if(!c){talk=null;return;}
 const fee=renew||c.club>0?0:Math.round(+talk.fee),pay=Math.round(+talk.wage);
 if(!(fee>=0)||!(pay>0)){talk.msg='Type a fee and a wage.';return;}
 if(tooDear(role,fee,pay)){talk.msg=`The finances cannot carry this. There is ${eur(Math.max(0,staffRoom(role)))} to spare for the fee and ${PAY_MONTHS} months of any extra wage.`;return;}
 today();
 const old=staffBids()[role],same=old&&old.id===id?old:null,days=2+rnd(3);
 const b={role,id,renew,name:c.name,fee,pay,years:talk.years,state:'sent',tries:same?.tries||0,due:same?.state==='sent'?Math.max(same.due,G.date+DAY):G.date+days*DAY,rivals:same?.rivals||[]};
 if(!same&&!renew&&daysLeft())b.rivals=staffRivals(role,c,b.years,days);
 if(!renew)for(const[k,x]of Object.entries(staffBids()))if(k!==role&&x.id===id)delete staffBids()[k];
 staffBids()[role]=b;talk=null;
 if(!daysLeft())decideStaff(b);
}
function staffRivals(role,c,years,days){
 const r=staffRating(c),pool=G.clubs.map((x,i)=>i).filter(i=>{const x=G.clubs[i];if(!i||i===c.club||myResIds().includes(i)||x.gone||divOf(x.div).tier>6)return false;const pull=clubPull(i);return pull>=r-8&&pull<=r+25;});
 const count=Math.random()<(r>=60?.45:.25)?(Math.random()<.3?2:1):0,out=[];
 for(let k=0;k<count&&pool.length;k++){
  const i=pool.splice(rnd(pool.length),1)[0],w=staffWants(role,c,years,false,i);
  out.push({club:G.clubs[i].name,day:G.date+DAY*(1+rnd(Math.max(1,days-1))),fee:Math.round(w.fee*(.9+Math.random()*.3)),pay:Math.round(w.pay*(.9+Math.random()*.22)),told:false});
 }
 return out;
}
const dropStaffBid=b=>{if(staffBids()[b.role]===b)delete staffBids()[b.role];};
const staffNote=(title,text,b)=>send('staff','Club secretary',title,text,b?{sbid:b.role,sid:b.id}:{tab:'Staff',action:'Open staff'});
// As with players, one last word from you completes the signing once everybody has said yes
// (a new contract for someone who already works for you needs none)
function agreeStaff(b){
 if(b.renew)return concludeStaff(b);
 Object.assign(b,{state:'agreed',ask:null,rivals:[],until:G.date+CONFIRM_DAYS*DAY,person:{...staffPerson(b.role,b.id)},text:'Everyone has agreed. Waiting for your confirmation.'});
 const now=G.staff[b.role];
 staffNote(`Confirm the move: ${b.name}`,`<p><span>Everyone has agreed on the deal with ${b.name}.</span> <span>Role: ${fullName(b.role)}.</span>${b.fee?` <span>Signing fee: ${eur(b.fee)}.</span>`:''} <span>Wage per month: ${eur(b.pay)}.</span>${now?` <span>He would replace ${now.name}.</span>`:''}</p><p><span>Press Confirm move to complete it. The deal holds for 14 days.</span></p>`,b);
}
function confirmStaff(b){
 if(jobOf(b.id)||RES.some(k=>STAFF[b.role].team===k.toUpperCase()&&resIndex(k)<0)){dropStaffBid(b);staffNote('A staff deal falls through',`<span>He is no longer available.</span> <span>The move for ${b.name} is off.</span>`);return;}
 concludeStaff(b);
}
function concludeStaff(b){
 const c=staffPerson(b.role,b.id,b.renew)||b.person,role=fullName(b.role).replace(/^(?!B |C )./,x=>x.toLowerCase());dropStaffBid(b);
 if(!c)return;
 if(tooDear(b.role,b.fee,b.pay)){staffNote('A staff deal falls through',`The finances can no longer carry ${b.name}.`);return;}
 // he still works for another club: he comes when his contract there has run out
 if(!b.renew&&c.club>0){
  const from=G.clubs[c.club].name;
  staffPre().push({role:b.role,id:b.id,name:c.name,stats:c.stats,wage:b.pay,years:b.years,from});
  send('staff','Club secretary',`${c.name} signs for next season`,`<span>He joins us on 1 July.</span> <span>Role: ${fullName(b.role)}.</span> <span>Until then he works for ${from}.</span>`,{tab:'Transfers',action:'Open transfers',club:from,staffTab:1});return;
 }
 {const old=G.staff[b.role];if(old&&!b.renew&&old.id!==b.id)freeStaff(b.role,old);}
 G.staff[b.role]={q:starsOf(c),id:b.id,name:c.name,stats:c.stats,wage:b.pay,until:G.season+(+b.years)-(b.renew?0:1)};
 if(b.fee)book('staff',b.fee);
 staffNote(b.renew?`${c.name} signs a new contract`:`${c.name} joins as ${role}`,`${b.renew?'W':'Signing fee '+eur(b.fee)+', w'}age ${eur(b.pay)} per month, contract until the end of season ${seasonName(G.staff[b.role].until)}.`);
}
function decideStaff(b){
 const c=staffPerson(b.role,b.id,b.renew);if(!c)return dropStaffBid(b);
 const w=staffWants(b.role,c,b.years,b.renew);
 const look=(offer,want)=>Math.min(want.fee?offer.fee/want.fee:9,offer.pay/want.pay);
 const mine=w.no?0:look(b,w);
 let best=null,score=0;
 for(const r of b.rivals){
  const i=G.clubs.findIndex(x=>x.name===r.club);if(i<1)continue;
  const s=look(r,staffWants(b.role,c,b.years,false,i));
  if(s>=1&&s>score){best=r;score=s;}
 }
 if(best&&score>mine){
  // he is gone: somebody of the same kind turns up to look for work
  dropStaffBid(b);const job=jobKey(b.role,b.id);if(c.club>0)(G.staffGone=G.staffGone||[]).push(b.id);else G.staffPool[job][G.staffPool[job].indexOf(c)]=makeStaffer(job,staffRating(c));
  staffNote(`${b.name} joins ${best.club}`,`${b.name} chose the offer of ${best.club} over ours.`);return;
 }
 if(!b.renew&&jobOf(b.id)){dropStaffBid(b);return;}
 if(!b.renew&&turnsDownSwitch(b.role,c)){
  dropStaffBid(b);G.broken=G.broken||{};G.broken[staffKey(b.role,b.id)]=brokenKey();
  staffNote(`${b.name} says no`,`${b.name} does not want to work with that team.`);return;
 }
 const verdict=w.no?'no':says(mine);
 if(verdict==='yes')return agreeStaff(b);
 b.tries++;
 if(b.tries>=3){dropStaffBid(b);G.broken=G.broken||{};G.broken[staffKey(b.role,b.id)]=brokenKey();staffNote(`Talks with ${b.name} break off`,'Three offers were not enough. You can try again after the next match.');return;}
 const ask={fee:Math.max(b.fee,w.fee),pay:Math.max(b.pay,w.pay)};
 Object.assign(b,{state:verdict,ask:verdict==='counter'?ask:null,until:G.date+5*DAY,rivals:[],text:w.no?`${b.name} is not interested in our club.`:verdict==='counter'?`${b.name} has thought it over. It would take ${b.renew||!ask.fee?'':`a signing fee of ${eur(ask.fee)} and `}${eur(ask.pay)} per month.`:`Our offer to ${b.name} is far below what he expects.`});
 staffNote(verdict==='counter'?`Counter offer from ${b.name}`:`${b.name} says no`,b.text+(verdict==='counter'?' The terms hold for 5 days.':''),b);
}
function acceptStaffBid(role){
 const b=staffBids()[role];if(b?.state==='agreed')return confirmStaff(b);
 if(!b||b.state!=='counter')return;
 if(tooDear(role,b.ask.fee,b.ask.pay)){b.text='The finances cannot carry these terms.';return;}
 Object.assign(b,b.ask);agreeStaff(b);
}
const editStaffBid=role=>{const b=staffBids()[role];if(b)openStaffTalks(role,b.id,b.renew);};
const withdrawStaffBid=role=>{delete staffBids()[role];};
function staffBidsDay(){
 for(const b of Object.values(staffBids())){
  // one carried over from last season starts its days now
  if(b.state==='agreed')b.until=b.until||G.date+CONFIRM_DAYS*DAY;
  if(b.state!=='sent'){if(G.date>=b.until){dropStaffBid(b);if(b.state==='agreed')staffNote(`The deal with ${b.name} has lapsed`,'It was not confirmed in time.');}continue;}
  for(const r of b.rivals)if(!r.told&&G.date>=r.day){r.told=true;staffNote(`${r.club} want ${b.name} too`,`${r.fee?`They offer ${eur(r.pay)} per month and a signing fee of ${eur(r.fee)}.`:`They offer ${eur(r.pay)} per month.`} You can raise yours before he decides.`,b);}
  if(G.date>=b.due)decideStaff(b);
 }
}
function closeStaffBids(){
 for(const b of Object.values(staffBids()))if(b.state==='sent'){b.rivals=[];decideStaff(b);}
 // (agreed but not yet confirmed: his old contract is over, and he can start as soon as you confirm)
 for(const b of Object.values(staffBids()))if(b.state==='agreed'&&b.person?.club>0){(G.staffGone=G.staffGone||[]).push(b.id);delete b.person.club;}
 G.staffBids=Object.fromEntries(Object.entries(staffBids()).filter(([,b])=>b.state==='agreed').map(([k,b])=>[k,{...b,until:0}]));
}
function staffBidsCard(){
 const list=Object.values(staffBids());if(!list.length)return'';
 const rows=list.map(b=>{
  const days=Math.max(1,Math.round((b.due-today())/DAY)),rivals=b.rivals.filter(r=>r.told).map(r=>r.club);
  const status=b.state==='sent'?`Answer in about ${days} day${days>1?'s':''}${rivals.length?` · also bidding: ${rivals.join(', ')}`:''}`:b.text;
  return`<tr><td class="left"><b>${b.name}</b></td><td class="left">${fullName(b.role)}</td><td>${b.fee?eur(b.fee)+' · ':''}${eur(b.pay)} per month</td><td class="left wrap">${status}</td><td><div class="acts">${b.state==='counter'?`<button class="mini blue" data-sok="${b.role}">Accept terms</button>`:''}${b.state==='agreed'?`<button class="mini blue" data-sok="${b.role}">Confirm move</button>`:`<button class="mini" data-sedit="${b.role}">${b.state==='sent'?'Change offer':'New offer'}</button>`}<button class="mini" data-soff="${b.role}">${b.state==='agreed'?'Call off':'Withdraw'}</button></div></td></tr>`;
 }).join('');
 return`<div class="card scroll"><h2>Staff offers waiting <small>${list.length}</small></h2><table><tr><th class="left">Name</th><th class="left">Role</th><th>Your offer</th><th class="left">Status</th><th></th></tr>${rows}</table></div>`;
}
