// Contracts, scouted potential and talks with a club and a player.
let talk=null; // the negotiation that is open
const seasonYear=()=>FIRST_YEAR+G.season; // the summer this season ends
// a player without a signed deal gets a made-up one that stays the same all season
const contractEnd=p=>p.until||FIRST_YEAR+G.season+(p.id*7)%3;
// potential is only known roughly; a better network narrows the range
function potRange(p){
 // the better the scout who looked at him, the smaller the range
 const top=Math.max(p.pot,rating(p)),known=p.scouted||G.squad.includes(p)||G.clubs[0].youth.includes(p),q=Math.max(p.scoutedBy||0,scoutStars()),width=Math.max(2,Math.round((known?8:16)-q*(known?1.2:2)-(G.fac.scouting-1)*2)),below=(p.id*13)%(width+1);
 const low=Math.max(rating(p),top-below);
 return[low,Math.min(99,Math.max(low+2,top+width-below))];
}
const potText=p=>{const[a,b]=potRange(p);return a===b?String(a):a+'–'+b;};
const nationality=p=>p.real?'Not listed':'Czech';
const brokenKey=()=>[G.season,G.round,G.po?G.po.series?.length||0:0,G.day||0].join('-');
const brokenOff=id=>(G.broken||{})[id]===brokenKey();
function startTalks(id){
 const o=offers().find(o=>o.p.id===id);if(!o||brokenOff(id)||G.squad.length>=MAX||(o.type==='loan'&&loans()>=MAX_LOANS))return;
 card=null;talk={id,fee:o.price,wage:wage(o.p),years:'2',msg:'',tries:0};
}
// what the other side will take: longer deals let the player ask a little less
function demands(o,years){
 const p=o.p,keen=1+((p.id%5)-2)*.02,length=o.type==='loan'?1:{1:1.08,2:1,3:.96}[years]*(p.age>31&&years==='3'?.95:1);
 return{fee:Math.round(o.price*(o.type==='sale'?.92:1)*keen/10)*10,wage:Math.max(20,Math.round(wage(p)*(o.type==='loan'?1:1.03)*keen*length))};
}
function makeOffer(){
 if(talk?.kind==='staff')return makeStaffOffer();
 if(talk?.kind==='renew')return makeRenewOffer();
 const o=talk&&offers().find(o=>o.p.id===talk.id);if(!o){talk=null;return;}
 const fee=Math.round(+talk.fee),pay=Math.round(+talk.wage),need=demands(o,talk.years);
 if(!(fee>=0)||!(pay>0)){talk.msg='Type a fee and a wage.';return;}
 if(fee>G.budget.transfer||fee>G.money){talk.msg=`You can spend ${eur(Math.max(0,Math.min(G.budget.transfer,G.money)))} on fees.`;return;}
 if(wageBill()+pay>G.budget.wage){talk.msg=`Your wage budget has room for ${eur(Math.max(0,G.budget.wage-wageBill()))} per month. Move money in Club → Budgets.`;return;}
 const no=[];
 if(fee<need.fee)no.push(`${o.club===null?'He wants a signing fee of':G.clubs[o.club].name+' want'} at least ${eur(need.fee)}.`);
 if(pay<need.wage)no.push(`He wants at least ${eur(need.wage)} per month.`);
 if(no.length){
  if(++talk.tries<3){talk.msg=`Refused. ${no.join(' ')}`;return;}
  G.broken=G.broken||{};G.broken[talk.id]=brokenKey();talk=null;
  send('transfer','Club secretary',`Talks with ${o.p.name} break off`,'Three offers were refused. You can try again after the next match.');return;
 }
 const years=o.type==='loan'?0:+talk.years;talk=null;
 signPlayer(o,fee,pay,years);
}
// a new season: players whose deal ran out leave the club
function releaseExpired(){
 const gone=[];
 for(const p of G.squad){
  if(!p.until)p.until=FIRST_YEAR+G.season-1+(p.id*7)%3;
  if(p.until<FIRST_YEAR+G.season)gone.push(p);
 }
 if(!gone.length)return'';
 G.squad=G.squad.filter(p=>!gone.includes(p));G.lineup=G.lineup.map(id=>gone.some(p=>p.id===id)?null:id);
 // there must always be enough players to field a team
 const level=Math.round(gone.reduce((s,p)=>s+rating(p),0)/gone.length)-8,added=realOnly(G.clubs[0])?(n=>(callUp(0,G.squad),G.squad.length-n))(G.squad.length):topUp(G.squad,level);
 if(added)numberAll();
 send('transfer','Club secretary',`${gone.length} player contract${gone.length>1?'s':''} ran out`,`${gone.map(p=>p.name).join(', ')} left the club.${added?` ${added} reserve player${added>1?'s were':' was'} called up so you can still field a team.`:''}`,{tab:'Squad',action:'Open squad'});
 return` Out of contract and gone: ${gone.map(p=>p.name).join(', ')}.`;
}
// new terms for your own player: no fee, starts next season
function startRenew(id){
 const p=G.squad.find(p=>p.id===id);if(!p||p.loan||brokenOff(id))return;
 card=null;talk={kind:'renew',id,wage:wage(p),years:'2',msg:'',tries:0};
}
function makeRenewOffer(){
 const p=G.squad.find(p=>p.id===talk.id);if(!p){talk=null;return;}
 const pay=Math.round(+talk.wage),length={1:1.08,2:1,3:.96}[talk.years]*(p.age>31&&talk.years==='3'?.95:1),need=Math.max(20,Math.round(wage(p)*1.02*length));
 if(!(pay>0)){talk.msg='Type a wage.';return;}
 // a raise has to fit the wage budget
 const room=G.budget.wage-wageBill()+wage(p);
 if(pay>wage(p)&&pay>room){talk.msg=`Your wage budget allows him ${eur(Math.max(wage(p),room))} per month. Move money in Club → Budgets.`;return;}
 if(pay<need){
  if(++talk.tries<3){talk.msg=`Refused. He wants at least ${eur(need)} per month.`;return;}
  G.broken=G.broken||{};G.broken[talk.id]=brokenKey();talk=null;
  send('transfer','Club secretary',`Talks with ${p.name} break off`,'Three offers were refused. You can try again after the next match.');return;
 }
 p.salary=pay;p.until=Math.max(contractEnd(p),seasonYear())+(+talk.years);talk=null;
 send('transfer','Club secretary',`${p.name} signs a new contract`,`${tagName(p)} stays for ${eur(pay)} per month, until ${p.until}.`);
}
function renewTalkCard(){
 const p=G.squad.find(p=>p.id===talk.id);if(!p)return'';
 return talkWindow({name:p.name,sub:`${POSNAME[p.pos]} · ${p.age} · new contract · <button class="name" data-card="${p.id}"><u>Player card</u></button>`,badge:`<div class="ovr"><b>${rating(p)}</b><small>overall</small></div>`,
  asks:[['Signing fee','None'],['Current wage',eur(wage(p))]],fields:[['wage','Wage per month',wage(p)]],years:true});
}
// the negotiation window, shared by players and staff
const initials=name=>name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
function talkWindow({name,sub,badge,asks,fields,years,note}){
 const slider=([key,label,ask])=>{const top=eurValue(Math.max(10,ask*2,+talk[key]||0)),step=Math.max(.05,Math.round(top/200*20)/20),shown=talk[key]===''?'':eurValue(+talk[key]);
  return`<div class="tfield"><label for="t-${key}">${label}</label><div class="tnum"><input id="t-${key}" type="number" min="0" step="any" inputmode="decimal" data-talk="${key}" value="${shown}"><span>€</span></div><input type="range" min="0" max="${Math.ceil(top/step)*step}" step="${step}" value="${shown}" data-talk="${key}" aria-label="${label} slider"></div>`;};
 const left=3-talk.tries;
 return`<div class="shade" data-close="1"><div class="talk" role="dialog" aria-label="Negotiations with ${name}">
 <div class="thead"><span class="avatar">${initials(name)}</span><div><h2>${name}</h2><small>${sub}</small></div>${badge}<button class="tclose" data-close="1" aria-label="Close">×</button></div>
 <div class="tbody"><div class="asks">${asks.map(([label,value])=>`<div><small>${label}</small><b>${value}</b></div>`).join('')}</div>
 ${fields.map(slider).join('')}
 ${years?`<div class="tfield"><label>Contract length</label><div class="seg">${['1','2','3'].map(y=>`<button data-years="${y}" class="${talk.years===y?'on':''}" aria-pressed="${talk.years===y}">${y} season${y==='1'?'':'s'}</button>`).join('')}</div></div>`:`<small>${note}</small>`}
 ${talk.msg?`<div class="tmsg" role="status">${talk.msg}</div>`:''}
 <div class="patience"><small>Patience</small>${[0,1,2].map(i=>`<i class="${i<left?'on':''}"></i>`).join('')}<small>${left} offer${left===1?'':'s'} left</small></div>
 <button class="go tgo" data-offer="1">Make offer</button></div></div></div>`;
}
function talkCard(){
 if(talk?.kind==='staff')return staffTalkCard();
 if(talk?.kind==='renew')return renewTalkCard();
 const o=talk&&offers().find(o=>o.p.id===talk.id);if(!o)return'';
 const p=o.p,loan=o.type==='loan',feeName=o.club===null?'Signing fee':loan?'Loan fee':'Transfer fee';
 return talkWindow({name:p.name,
  sub:`${POSNAME[p.pos]} · ${p.age} · ${o.club===null?'Free agent':crest(G.clubs[o.club].name,16)+G.clubs[o.club].name+(loan?' · for loan':' · for sale')}`,
  badge:`<div class="ovr"><b>${rating(p)}</b><small>${potText(p)}</small></div>`,
  asks:[[feeName,eur(o.price)],['Wage per month',eur(wage(p))]],
  fields:[['fee',feeName,o.price],['wage','Wage per month',wage(p)]],
  years:!loan,note:'The loan runs until the end of the season.'});
}
