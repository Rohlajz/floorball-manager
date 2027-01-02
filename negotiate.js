// Contracts, scouted potential and talks with a club and a player.
let talk=null; // the negotiation that is open
const seasonYear=()=>FIRST_YEAR+G.season; // the summer this season ends
// a player without a signed deal gets a made-up one that stays the same all season
// (at other clubs a third of the deals end each season, a different third every year)
const contractEnd=p=>{const own=p.fromMain||G.squad.includes(p);return p.until&&(own||p.until>=seasonYear())?p.until:own?FIRST_YEAR+G.season+(p.id*7)%3:seasonYear()+(3-(seasonYear()+p.id*7)%3)%3;};
// potential is only known roughly; a better scout narrows the range
// the range a scout reports: 10 points for a five-star scout, 22 for a one-star one.
// A player nobody has scouted is far less certain: 38 points with no scout at the club, 28 with a five-star one,
// always more than after the weakest scout has seen him. Your own players you know a little better
const scoutWidth=q=>Math.round(25-3*q),unseenWidth=q=>Math.round(38-2*q),ownWidth=q=>Math.round(14-1.2*q);
// The longer a player is at the club, in any of its teams, the better he is known: the range shrinks day by day, and
// after two years only one number is left. p.kn is the day he came, and p.kw how wide his range was when he signed
const KNOWN_AFTER=730;
const isMine=p=>G.squad.includes(p)||G.clubs[0].youth.includes(p)||p.kn!==undefined&&(reservePlayers().includes(p)||myJuniors().includes(p));
function potWidth(p){
 const q=Math.max(p.scoutedBy||0,scoutStars()),seen=p.scouted?scoutWidth(q):unseenWidth(q);
 if(!isMine(p))return seen;
 const days=p.kn===undefined?0:Math.max(0,dayNo(today())-p.kn);
 return Math.round((p.kw===undefined?ownWidth(q):Math.min(p.kw,seen))*Math.max(0,1-days/KNOWN_AFTER));
}
// a player signed from elsewhere is known no better than he was the day before
function meetPlayer(p){delete p.kn;p.kw=potWidth(p);p.kn=dayNo(today());}
function potRange(p){
 // the better the scout who looked at him, the smaller the range. Where in it his potential lies stays the same
 // while it shrinks, so a narrower range always lies inside the wider one
 const top=Math.max(p.pot,rating(p)),width=potWidth(p),below=Math.round(width*((p.id*13)%101)/100);
 // an old player has nothing left to find out: he will not get better
 if(p.age>30)return[top,top];
 const low=Math.max(rating(p),top-below);
 return[low,Math.min(99,Math.max(low+Math.min(2,width),top+width-below))];
}
const potText=p=>{const[a,b]=potRange(p);return a===b?String(a):a+'–'+b;};
const nationality=p=>p.nat||(p.real?'Not listed':'Czech');
const brokenKey=()=>[G.season,G.round,G.po?G.po.series?.length||0:0,G.day||0].join('-');
const brokenOff=id=>(G.broken||{})[id]===brokenKey();
function startTalks(id){
 // a man nobody has listed: his club is asked whether it would sell
 if(!offers().some(o=>o.p.id===id)){const u=unlisted().find(o=>o.p.id===id);if(!u||blocked(u))return;G.listed.push({id,club:u.club,loan:false,scouted:true,asked:true});}
 const o=offers().find(o=>o.p.id===id);if(!o||blocked(o)===stayWord(o.p)||tooHigh(o.club)||brokenOff(id)||(o.type==='loan'?!loanTeams(o.p).length||loans()>=MAX_LOANS:G.squad.length>=MAX))return;
 // an offer already out is where the talks start from
 const b=bidFor(id),had=b&&(b.ask||b);
 // agreed already: all that is left is your confirmation
 if(b?.state==='agreed'){const m=G.messages.find(m=>m.bid===id);card=null;tab='Messages';msgFilter='all';if(m)openMsg=m.id;return;}
 card=null;talk={id,team:loanTeam(o.p,b?.team),fee:had?had.fee:o.price,wage:had&&o.type!=='loan'?had.pay:offerWage(o),years:b?.years||'2',msg:b?.state==='sent'?'You already have an offer out. Sending again replaces it.':'',tries:b?.tries||0};
}
// the team a player on loan is to join: the one chosen before, or the first that has a place for him
const loanTeam=(p,was)=>{const l=loanTeams(p).map(t=>t[0]);return l.includes(was)?was:l[0]||'main';};
// the longer the deal, the less a month it takes
const LONG_DEAL={1:1.08,2:1,3:.96,4:.93,5:.9,6:.88};
// what the other side will take: longer deals let the player ask a little less
function demands(o,years){
 const p=o.p,keen=1+((p.id%5)-2)*.02,length=o.type==='loan'?1:LONG_DEAL[years]*(p.age>31&&years>=3?.95:1);
 return{fee:Math.round(o.price*(o.type==='sale'?.92:1)*keen/10)*10,wage:o.type==='loan'?offerWage(o):Math.max(20,Math.round(wage(p)*1.03*keen*length))};
}
function makeOffer(){
 if(talk?.kind==='staff')return makeStaffOffer();
 if(talk?.kind==='renew')return makeRenewOffer();
 if(talk?.kind==='pre')return makePreOffer();
 const o=talk&&offers().find(o=>o.p.id===talk.id);if(!o){talk=null;return;}
 // the wage of a loan is not up for talks
 const fee=Math.round(+talk.fee),need=demands(o,talk.years),pay=o.type==='loan'?need.wage:Math.round(+talk.wage),id=talk.id;
 if(!(fee>=0)||!(pay>0)){talk.msg='Type a fee and a wage.';return;}
 // money promised to other offers that are still out cannot be spent twice
 const cash=Math.max(0,budget().transfer-heldFees(id)),room=Math.max(0,budget().wage-wageBill()-heldWages(id));
 if(fee>cash){talk.msg=`You can spend ${eur(cash)} on fees${heldFees(id)?' with your other offers out':''}.`;return;}
 if(pay>room){talk.msg=`Your wage budget has room for ${eur(room)} per month. Move money in Club → Budgets.`;return;}
 const team=o.type==='loan'?loanTeam(o.p,talk.team):'main';
 if(placesLeft(team,id)<=0){talk.msg=team==='main'?'Your offers already out would fill the squad.':'Your offers already out would fill that team.';return;}
 if(o.type==='loan'&&loans()+heldPlaces(id,'loan')>=MAX_LOANS){talk.msg='Your offers already out would use every loan place.';return;}
 const data={id,name:o.p.name,kind:o.type,fee,pay,years:o.type==='loan'?'1':talk.years,team};talk=null;
 sendBid(data);
}
// a new season: players whose deal ran out leave the club
function releaseExpired(){
 const gone=[];
 for(const p of G.squad){
  if(!p.until)p.until=FIRST_YEAR+G.season-1+(p.id*7)%3;
  if(p.until<FIRST_YEAR+G.season)gone.push(p);
 }
 // those you sent down to a reserve team are on first-team contracts as well
 const down=sentDown().filter(p=>(p.until=p.until||FIRST_YEAR+G.season-1+(p.id*7)%3)<FIRST_YEAR+G.season);
 for(const i of myResIds())G.clubs[i].players=G.clubs[i].players.filter(p=>!down.includes(p));
 if(!gone.length){
  if(down.length)send('transfer','Club secretary',`${down.length} player contract${down.length>1?'s':''} ran out`,`${down.map(p=>p.name).join(', ')} left the club.`,{tab:'Squad',action:'Open squad'});
  return down.length?` Out of contract and gone: ${down.map(p=>p.name).join(', ')}.`:'';
 }
 // one who waited for a better club in vain is free to go anywhere now
 for(const p of gone)if(!preLeave(p)&&p.amb===G.season-1){delete p.until;delete p.salary;p.num=0;p.freed=G.season;G.market.push(p);}
 G.squad=G.squad.filter(p=>!gone.includes(p));G.lineup=G.lineup.map(id=>gone.some(p=>p.id===id)?null:id);
 // there must always be enough players to field a team
 const level=Math.round(gone.reduce((s,p)=>s+rating(p),0)/gone.length)-8,added=realOnly(G.clubs[0])?(n=>(callUp(0,G.squad),G.squad.length-n))(G.squad.length):topUp(G.squad,level);
 gone.push(...down);
 if(added)numberAll();
 send('transfer','Club secretary',`${gone.length} player contract${gone.length>1?'s':''} ran out`,`${gone.map(p=>p.name).join(', ')} left the club.${added?` ${added} reserve player${added>1?'s were':' was'} called up so you can still field a team.`:''}`,{tab:'Squad',action:'Open squad'});
 return` Out of contract and gone: ${gone.map(p=>p.name).join(', ')}.`;
}
// new terms for your own player: no fee, starts next season
function startRenew(id){
 const p=ownPlayer(id);if(!p||p.loan||p.pre||teamOf(p)==='youth'||isYSide(teamOf(p))||brokenOff(id)||outgrown(p)&&!bidFor(id))return;
 const b=bidFor(id),had=b&&(b.ask||b);
 card=null;talk={kind:'renew',id,wage:had?had.pay:wage(p),years:b?.years||'2',msg:b?.state==='sent'?'You already have an offer out. Sending again replaces it.':'',tries:b?.tries||0};
}
function makeRenewOffer(){
 const p=ownPlayer(talk.id);if(!p){talk=null;return;}
 const pay=Math.round(+talk.wage),id=talk.id;
 if(!(pay>0)){talk.msg='Type a wage.';return;}
 // a raise has to fit the wage budget
 const room=budget().wage-wageBill()-heldWages(id)+wage(p);
 if((G.squad.includes(p)||p.fromMain)&&pay>wage(p)&&pay>room){talk.msg=`Your wage budget allows him ${eur(Math.max(wage(p),room))} per month. Move money in Club → Budgets.`;return;}
 const data={id,name:p.name,kind:'renew',pay,years:talk.years};talk=null;
 sendBid(data);
}
function renewTalkCard(){
 const p=ownPlayer(talk.id);if(!p)return'';
 const w=renewWants(p,talk.years,moodOf(p.id)),hopes=Math.round(up(w.pay,1));
 return talkWindow({name:p.name,sub:`${POSNAME[p.pos]} · ${p.age} · new contract · <button class="name" data-card="${p.id}"><u>Player card</u></button>`,badge:`<div class="ovr"><b>${rating(p)}</b><small>overall</small></div>`,
  asks:[['Current wage',eur(wage(p))],['Player expects',eur(hopes)+' per month']],fields:[['wage','Wage per month',Math.max(hopes,wage(p))]],years:true,extra:interestBox(w.m,w.why),send:'Send offer'});
}
// what you offered the last time, while the talks are still open
function previousOffer(){
 if(!talk)return null;
 let b;
 if(talk.kind==='staff'){b=staffBids()[talk.role];if(b&&b.id!==talk.id)b=null;}
 else{
  b=bidFor(talk.id);
  // a price for a transfer says nothing about a loan
  const kind=talk.kind==='renew'||talk.kind==='pre'?talk.kind:offers().find(o=>o.p.id===talk.id)?.type;
  if(b&&b.kind!==kind)b=null;
 }
 return b?{fee:b.fee,wage:b.pay,years:b.years}:null;
}
// how far the figure in the box is from the last offer
function changeText(key){
 const was=previousOffer();if(!was||talk[key]===''||!Number.isFinite(+talk[key]))return'';
 const d=Math.round(+talk[key])-was[key];
 return d?`<b class="${d>0?'up':'down'}">${d>0?'+':'−'}${eur(Math.abs(d))}</b> <span>compared with your previous offer</span>`:'<span>Same as your previous offer</span>';
}
// which budget the figures in the window go over ('' when they fit): the send button turns a dull
// red and says so underneath. The same limits as when the offer is sent
function overBudget(){
 if(!talk)return'';
 const fee=Math.round(+talk.fee||0),pay=Math.round(+talk.wage||0),id=talk.id,WAGE='Over the wage budget';
 if(talk.kind==='staff')return tooDear(talk.role,talk.renew?0:fee,pay)?'Over what the finances can carry':'';
 if(talk.kind==='renew'){
  const p=ownPlayer(id);
  return p&&(G.squad.includes(p)||p.fromMain)&&pay>wage(p)&&pay>budget().wage-wageBill()-heldWages(id)+wage(p)?WAGE:'';
 }
 if(talk.kind==='pre')return pay>preWageRoom(id)?'Over next season\'s wage budget':'';
 const o=offers().find(o=>o.p.id===id);if(!o)return'';
 // the wage of a loan is fixed
 const wages=o.type==='loan'?demands(o,talk.years).wage:pay;
 const fees=fee>Math.max(0,budget().transfer-heldFees(id)),high=wages>Math.max(0,budget().wage-wageBill()-heldWages(id));
 return fees&&high?'Over the transfer budget and the wage budget':fees?'Over the transfer budget':high?WAGE:'';
}
// shows it while you type, without redrawing the window
function markOver(){
 const button=$('view').querySelector('[data-offer]'),note=$('view').querySelector('.overnote'),over=overBudget();
 button?.classList.toggle('over',!!over);if(note){note.textContent=over;note.hidden=!over;}
}
// the negotiation window, shared by players and staff
// what one tap of an arrow adds: a round figure, about a twentieth of the sum in question
function arrowStep(value){
 const want=Math.max(1,value/20),unit=10**Math.floor(Math.log10(want));
 return[1,2,2.5,5,10].map(m=>m*unit).filter(v=>Number.isInteger(v)&&v<=want*1.3).pop()||1;
}
const initials=name=>name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
function talkWindow({name,sub,badge,asks,fields,years,note,deals='',extra='',send:label='Make offer'}){
 const slider=([key,label,ask])=>{const top=eurValue(Math.max(10,ask*2,+talk[key]||0)),step=Math.max(.05,Math.round(top/200*20)/20),shown=talk[key]===''?'':eurValue(+talk[key]);
  return`<div class="tfield"><label for="t-${key}">${label}</label><div class="tnum"><input id="t-${key}" type="number" min="0" step="${arrowStep(eurValue(Math.max(10,ask)))}" inputmode="decimal" data-talk="${key}" value="${shown}"><span>${curSign()}</span></div><input type="range" min="0" max="${Math.ceil(top/step)*step}" step="${step}" value="${shown}" data-talk="${key}" aria-label="${label} slider">${was?`<small class="change" data-change="${key}">${changeText(key)}</small>`:''}</div>`;};
 const was=previousOffer(),names={fee:'Previous fee',wage:'Previous wage'};
 const before=was?`<div class="asks lastoffer">${fields.map(([key])=>`<div><small>${names[key]}</small><b>${eur(was[key])}${key==='wage'?' <small>per month</small>':''}</b></div>`).join('')}${years?`<div><small>Previous contract</small><b><span>${was.years} season${was.years==='1'?'':'s'}</span></b></div>`:''}</div>`:'';
 const left=3-talk.tries,over=overBudget();
 return`<div class="shade" data-close="1"><div class="talk" role="dialog" aria-label="Negotiations with ${name}">
 <div class="thead"><span class="avatar">${initials(name)}</span><div><h2>${name}</h2><small>${sub}</small></div>${badge}<button class="tclose" data-close="1" aria-label="Close">×</button></div>
 <div class="tbody">${deals}<div class="asks">${asks.map(([label,value])=>`<div><small>${label}</small><b>${value}</b></div>`).join('')}</div>
 ${before}
 ${fields.map(slider).join('')}
 ${years?`<div class="tfield"><label>Contract length (seasons)</label><div class="seg">${['1','2','3','4','5'].map(y=>`<button data-years="${y}" class="${talk.years===y?'on':''}" aria-pressed="${talk.years===y}">${y}</button>`).join('')}</div></div>`:`<small>${note}</small>`}
 ${talk.msg?`<div class="tmsg" role="status">${talk.msg}</div>`:''}
 ${extra}<div class="patience"><small>Patience</small>${[0,1,2].map(i=>`<i class="${i<left?'on':''}"></i>`).join('')}<small>${left} offer${left===1?'':'s'} left</small></div>
 <button class="go tgo${over?' over':''}" data-offer="1">${label}</button><small class="overnote" role="status" ${over?'':'hidden'}>${over}</small></div></div></div>`;
}
// buy him or borrow him: what his club will not do is greyed out, with the reason
function dealButtons(o){
 const s=signing(o.p),now=o.type==='loan'?'loan':'sale',why={sale:now==='sale'?'':s.noSale,loan:now==='loan'?'':s.noLoan};
 const button=(kind,label)=>`<button data-deal="${kind}" class="${now===kind?'on':''}" aria-pressed="${now===kind}" ${why[kind]?'disabled':''}>${label}</button>`;
 const notes=[why.sale,why.loan,s.lent&&!why.sale?'His club meant to lend him, so it wants more to sell him.':''].filter(Boolean);
 return`<div class="deals">${button('sale',o.club===null?'Sign':'Transfer')}${button('loan','Loan')}</div>${notes.map(n=>`<small>${n}</small>`).join('')}`;
}
// switching starts from the other deal's price and wage; offers already refused still count
function switchDeal(kind){
 const o=talk&&offers().find(o=>o.p.id===talk.id);if(!o||(o.type==='loan')===(kind==='loan'))return;
 const s=signing(o.p);if(kind==='loan'?s.noLoan:s.noSale)return;
 const entry=G.listed.find(l=>l.id===talk.id);if(!entry)return;
 setDealKind(entry,kind);
 const next=offers().find(o=>o.p.id===talk.id);
 Object.assign(talk,{fee:next.price,wage:offerWage(next),msg:'',team:loanTeam(o.p,talk.team)});
}
// which of your teams he is to play for; only those that can take him are shown
function loanTeamPick(p){
 const on=loanTeam(p,talk.team);
 return`<div class="tfield"><label>Which team will he join?</label><div class="seg loanto">${loanTeams(p).map(([k,t])=>`<button data-loanto="${k}" class="${k===on?'on':''}" aria-pressed="${k===on}"><b>${t}</b><small>${teamTable(k)?.name||''}</small></button>`).join('')}</div></div>`;
}
function talkCard(){
 if(talk?.kind==='staff')return staffTalkCard();
 if(talk?.kind==='renew')return renewTalkCard();
 if(talk?.kind==='pre')return preTalkCard();
 const o=talk&&offers().find(o=>o.p.id===talk.id);if(!o)return'';
 const p=o.p,loan=o.type==='loan',free=o.club===null,feeName=free?'Signing fee':loan?'Loan fee':'Transfer fee',w=expected(o,talk.years,loan?loanTeam(p,talk.team):'main');
 // who expects what: the club the fee, the player his wage (a free agent both)
 const asks=[[free?'Player expects (signing fee)':'Club expects (fee)',eur(w.fee)],[loan?'Wage (fixed, 100%)':'Player expects (wage)',eur(w.pay)+' per month']];
 return talkWindow({name:p.name,deals:dealButtons(o)+(loan?loanTeamPick(p):''),send:'Send offer',
  extra:interestBox(w.m,w.why)+'<small>Meeting what they expect is enough, unless another club offers him something better. The answer takes a few days.</small>',
  sub:`${POSNAME[p.pos]} · ${p.age} · ${free?'Free agent':crest(G.clubs[o.club].name,16)+G.clubs[o.club].name+(loan?' · for loan':o.asked?' · not listed':' · for sale')}`,
  badge:`<div class="ovr"><b>${rating(p)}</b><small>${potText(p)}</small></div>`,
  asks,fields:[['fee',feeName,Math.max(w.fee,o.price)],...(loan?[]:[['wage','Wage per month',Math.max(w.pay,wage(p))]])],
  years:!loan,note:loan?`The loan runs until the end of the season. You pay 100% of his wage at ${G.clubs[o.club].name}.`:''});
}
