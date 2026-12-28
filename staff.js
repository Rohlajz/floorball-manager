// backroom staff for the first team and the juniors: each role can be filled by a 1 to 5 star person
const STAFF={
 assistant:{team:'A',name:'Assistant coach',stats:['Tactics','Training','Motivation','Man management'],about:'Runs training with you.',effect:q=>`Player development +${pct(starPower(q)*8)}%`},
 gkcoach:{team:'A',name:'Goalkeeping coach',stats:['Reflex drills','Positioning','Distribution','Communication'],about:'Works with your goalkeepers.',effect:q=>`Goalkeeper development +${pct(starPower(q)*10)}%`},
 fitness:{team:'A',name:'Fitness coach',stats:['Strength work','Stamina work','Speed work','Discipline'],about:'Strength and stamina work.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to improve physical condition`},
 doctor:{team:'A',name:'Team doctor',stats:['Diagnosis','Treatment','Prevention','Recovery planning'],about:'Looks after recovery between matches.',effect:q=>`Rested players recover ${pct(starPower(q)*3)}% more`},
 physio:{team:'A',name:'Physiotherapist',stats:['Massage','Stretching','Match-day care','Communication'],about:'Keeps legs fresh during games.',effect:q=>`Tiredness after a match −${pct(starPower(q))}`},
 analyst:{team:'A',name:'Video analyst',stats:['Video analysis','Statistics','Opponent study','Communication'],about:'Studies your matches and opponents.',effect:q=>`${pct(starPower(q)*3)}% chance per player and match to gain intelligence`},
 scout1:{team:'Scout',name:'Scout 1',stats:['Judging ability','Judging potential','Contacts','Adaptability'],about:'Goes on scouting missions for the first team and the juniors.',effect:q=>`${q>=4?'Reaches the strongest leagues':q>=2?'Reaches one league higher':'Looks at your league and lower'}, potential range ${q>=4?'very small':q>=2?'smaller':'slightly smaller'}`},
 scout2:{team:'Scout',name:'Scout 2',stats:['Judging ability','Judging potential','Contacts','Adaptability'],about:'Goes on scouting missions for the first team and the juniors.',effect:q=>`${q>=4?'Reaches the strongest leagues':q>=2?'Reaches one league higher':'Looks at your league and lower'}, potential range ${q>=4?'very small':q>=2?'smaller':'slightly smaller'}`},
 youth:{team:'Youth',name:'Youth head coach',stats:['Working with juniors','Training','Tactics','Patience'],about:'Coaches the under-19 team.',effect:q=>`Junior development +${pct(starPower(q)*7)}%`},
 yassist:{team:'Youth',name:'Youth assistant coach',stats:['Working with juniors','Training','Motivation','Communication'],about:'Gives juniors more individual attention.',effect:q=>`Junior development +${pct(starPower(q)*4)}%`},
 ygk:{team:'Youth',name:'Youth goalkeeping coach',stats:['Reflex drills','Positioning','Working with juniors','Patience'],about:'Works with junior goalkeepers.',effect:q=>`Junior goalkeeper development +${pct(starPower(q)*10)}%`},
 yfit:{team:'Youth',name:'Youth fitness coach',stats:['Strength work','Stamina work','Working with juniors','Discipline'],about:'Builds up young players.',effect:q=>`${pct(starPower(q)*3)}% chance per junior and match to improve physical condition`}
};
const STAFF_SHARE=[.002,.004,.007,.011,.016],STARS=5;
// five stars are worth three points of effect
const starPower=q=>q*3/STARS,pct=n=>Math.round(n*10)/10;
let staffTab='A';
const staffPower=role=>starPower(G.staff?.[role]?.q||0);
const staffWage=(q,role)=>Math.max(3,Math.round(STAFF_SHARE[q-1]*myT()/roundsTotal()*(STAFF[role]?.team==='Youth'?.6:1)));
const staffWages=()=>Object.entries(G.staff||{}).reduce((s,[k,m])=>s+staffPay(k,m),0);
// a candidate's four stats average out to his star rating
function makeStaffer(role,q){
 const base=[36,49,62,74,86][q-1],off=[rnd(9),rnd(9),rnd(7),rnd(7)];
 const values=[base+off[0],base-off[0],base+off[1],base-off[1]];
 return{name:czechName(),stats:values.map((v,i)=>Math.max(20,Math.min(99,v)))};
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
 for(const m of Object.values(G.staff))m.until||=G.season||1;
 for(const k in STAFF){
  if(G.staffPool[k]?.[0]?.stats)continue;
  G.staffPool[k]=Array.from({length:STARS},(_,i)=>makeStaffer(k,i+1));
  // staff signed under the old three star scale keep their name
  const m=G.staff[k];
  if(m&&!m.stats){const q=[2,3,5][m.q-1]||m.q;G.staffPool[k][q-1].name=m.name;G.staff[k]={q,...G.staffPool[k][q-1]};}
 }
}
// talks with a staff candidate
const staffKey=(role,q)=>'staff-'+role+'-'+q;
const staffFee=(role,q)=>Math.max(10,Math.round(staffWage(q,role)*3/10)*10);
const staffPay=(role,m)=>m.wage||staffWage(m.q,role);
function startStaffTalks(role,q){
 if(!STAFF[role]||!G.staffPool[role][q-1]||brokenOff(staffKey(role,q)))return;
 card=null;talk={kind:'staff',role,q,fee:staffFee(role,q),wage:staffWage(q,role),years:'2',msg:'',tries:0};
}
function makeStaffOffer(){
 const{role,q,renew}=talk,c=renew?G.staff[role]:G.staffPool[role][q-1],fee=Math.round(+talk.fee),pay=Math.round(+talk.wage);
 if(!(fee>=0)||!(pay>0)){talk.msg='Type a fee and a wage.';return;}
 if(fee>G.money){talk.msg=`The club has ${eur(Math.max(0,G.money))} to spend.`;return;}
 const length={1:1.08,2:1,3:.96}[talk.years],needFee=renew?0:Math.round(staffFee(role,q)*.9/10)*10,needPay=Math.max(3,Math.round(staffWage(q,role)*1.02*length)),no=[];
 if(fee<needFee)no.push(`He wants a signing fee of at least ${eur(needFee)}.`);
 if(pay<needPay)no.push(`He wants at least ${eur(needPay)} per round.`);
 if(no.length){
  if(++talk.tries<3){talk.msg=`Refused. ${no.join(' ')}`;return;}
  G.broken=G.broken||{};G.broken[staffKey(role,q)]=brokenKey();talk=null;
  send('staff','Club secretary',`Talks with ${c.name} break off`,'Three offers were refused. You can try again after the next match.');return;
 }
 G.staff[role]={q,name:c.name,stats:c.stats,wage:pay,until:G.season+(+talk.years)-(renew?0:1)};
 if(fee)book('staff',fee);
 send('staff','Club secretary',renew?`${c.name} signs a new contract`:`${c.name} joins as ${STAFF[role].name.toLowerCase()}`,`${renew?'W':'Signing fee '+eur(fee)+', w'}age ${eur(pay)} per round, contract until the end of season ${G.staff[role].until}.`,{tab:'Staff',action:'Open staff'});
 talk=null;
}
// staff leave when their deal runs out
function renewStaff(){
 const gone=[];
 for(const[role,m]of Object.entries(G.staff||{}))if(m.until<G.season){gone.push(`${m.name} (${STAFF[role].name.toLowerCase()})`);delete G.staff[role];}
 if(gone.length)send('staff','Club secretary',`${gone.length} staff contract${gone.length>1?'s':''} ran out`,`${gone.join(', ')} left the club. You can sign staff in Transfers.`,{tab:'Staff',action:'Open staff'});
}
// new terms for someone already on the staff: no signing fee, starts next season
function renewStaffTalks(role){
 const m=G.staff[role];if(!m||m.until>G.season||brokenOff(staffKey(role,m.q)))return;
 card=null;talk={kind:'staff',renew:true,role,q:m.q,fee:0,wage:staffWage(m.q,role),years:'2',msg:'',tries:0};
}
function staffTalkCard(){
 const{role,q,renew}=talk,c=renew?G.staff[role]:G.staffPool[role][q-1],wageAsk=staffWage(q,role);
 return talkWindow({name:c.name,sub:`${STAFF[role].name} · <span class="stars">${staffStarText(q)}</span>`,
  badge:`<div class="ovr"><b>${staffOverall(c)}</b><small>overall</small></div>`,
  asks:[['Signing fee',renew?'None':eur(staffFee(role,q))],['Wage per round',eur(wageAsk)]],
  fields:renew?[['wage','Wage per round',wageAsk]]:[['fee','Signing fee',staffFee(role,q)],['wage','Wage per round',wageAsk]],years:true});
}
const fireStaff=role=>{delete G.staff[role];};
function staffTraining(p){
 for(const[role,skill]of[['fitness','phy'],['analyst','int']])
  if(p.age<=30&&p[skill]<95&&Math.random()<staffPower(role)*.01)p[skill]++;
}
const staffStarText=q=>'★'.repeat(q)+'☆'.repeat(STARS-q);
const staffOverall=m=>Math.round(m.stats.reduce((s,v)=>s+v,0)/m.stats.length);
const staffStats=(role,m)=>`<div class="sstats">${STAFF[role].stats.map((t,i)=>`<span>${t}<b class="${m.stats[i]>=70?'good':m.stats[i]>=50?'mid':'low'}">${m.stats[i]}</b></span>`).join('')}</div>`;
let trTab='players',trRole='all';
function staffPage(){
 const roles=Object.entries(STAFF).filter(([,s])=>s.team===staffTab);
 const card=([k,s])=>{const m=G.staff[k];
  return`<div class="card"><h2>${s.name}</h2>${m?`<b>${m.name} <span class="stars">${staffStarText(m.q)}</span></b>${staffStats(k,m)}<small>${s.effect(m.q)} · ${eur(staffPay(k,m))} per round${m.until?` · contract until season ${m.until}`:''}</small><button data-fire="${k}">Let go</button>`:`<button class="plus" data-findstaff="${k}" aria-label="Sign a ${s.name.toLowerCase()}">+</button>`}</div>`;};
 return`<div class="row sub">${[['A','A team staff'],['Youth','Youth staff']].map(([v,t])=>`<button data-stab="${v}" class="${staffTab===v?'on':''}">${t}</button>`).join('')}</div>
 <div class="card"><h2>${staffTab==='A'?'A team staff':'Youth staff'} <small>${roles.filter(([k])=>G.staff[k]).length} of ${roles.length} signed · all staff cost ${eur(staffWages())} per round</small></h2></div>
 <div class="facs">${roles.map(card).join('')}</div>
 <div class="card"><h2>Scouts <small>work for the first team and the youth team</small></h2></div>
 <div class="facs">${Object.entries(STAFF).filter(([,s])=>s.team==='Scout').map(card).join('')}</div>`;
}
const transferTabs=()=>`<div class="row sub">${[['players','Players'],['staff','Staff']].map(([v,t])=>`<button data-trtab="${v}" class="${trTab===v?'on':''}">${t}</button>`).join('')}</div>`;
function staffMarket(){
 const roles=Object.entries(STAFF).filter(([k,s])=>trRole==='all'||trRole===k||trRole===s.team);
 const options=[['all','All staff'],['A','A team staff'],['Youth','Youth staff'],['Scout','Scouts'],...Object.entries(STAFF).map(([k,s])=>[k,s.name])];
 return`<div class="card"><div class="filters"><label>Role<select data-trrole="1">${options.map(([v,t])=>`<option value="${v}" ${trRole===v?'selected':''}>${t}</option>`).join('')}</select></label></div><small>Staff are made-up people. A signed one replaces whoever has the job now. All staff cost ${eur(staffWages())} per round.</small></div>
 <div class="card scroll"><h2>Staff</h2><table><tr><th class="left">Role</th><th class="left">Name</th><th>Stars</th><th>Overall</th><th class="left">Stats</th><th>Wage per round</th><th></th></tr>${roles.map(([k,s])=>G.staffPool[k].map((c,i)=>{const q=i+1,m=G.staff[k],mine=m&&m.q===q;
  return`<tr class="${mine?'me':''}"><td class="left">${s.name}</td><td class="left"><b>${c.name}</b></td><td><span class="stars">${staffStarText(q)}</span></td><td><b>${staffOverall(c)}</b></td><td class="left">${staffStats(k,c)}<small>${s.effect(q)}</small></td><td>${eur(staffWage(q,k))}</td><td>${mine?'Signed':`<button data-stalks="${k}|${q}" ${brokenOff(staffKey(k,q))?'disabled':''}>${brokenOff(staffKey(k,q))?'Talks broke off':'Start negotiations'}</button>`}</td></tr>`;}).join('')).join('')}</table></div>`;
}
