// Pre-contracts. From 1 March a player in the last months of his contract may talk to other clubs
// and agree to join one of them when it runs out, on 30 June. The move happens with the new season.
const preOpen=()=>today()>=Date.UTC(seasonYear(),2,1);
const preSigned=()=>G.pre||(G.pre=[]);
const clubHome=id=>G.clubs.findIndex((c,i)=>i&&!c.gone&&!myResIds().includes(i)&&c.players?.some(p=>p.id===id));
const preTarget=p=>preOpen()&&contractEnd(p)<=seasonYear()&&!p.loan&&clubHome(p.id)>0&&!preSigned().some(x=>x.id===p.id);
const preOffer=id=>{const i=clubHome(id),p=i>0&&G.clubs[i].players.find(q=>q.id===id);return p&&preTarget(p)?{p,type:'free',club:i,price:0}:null;};
const preTargets=()=>!preOpen()?[]:G.clubs.flatMap((c,i)=>i&&!c.gone&&!myResIds().includes(i)?(c.players||[]).filter(preTarget).map(p=>({p,type:'pre',club:i,price:0})):[]);
// money and places for next season: contracts that end make room, players already signed take it
const preBids=skip=>bids().filter(b=>b.kind==='pre'&&b.state==='sent'&&b.id!==skip);
const preWageRoom=skip=>budget().wage-wageBill()-heldWages(skip)+G.squad.filter(p=>p.loan||playerEnds(p)).reduce((s,p)=>s+wage(p),0)-[...preSigned(),...preBids(skip)].reduce((s,x)=>s+x.pay,0);
const preSquad=skip=>G.squad.filter(p=>!p.loan&&!playerEnds(p)).length+preSigned().length+preBids(skip).length+heldPlaces(skip);
function preBlocked(o){
 if(tooHigh(o.club))return'Not interested';
 if(preSquad(o.p.id)>=MAX)return'Squad full';
 return brokenOff(o.p.id)?'Talks broke off':'';
}
// his wage demand: more than a transfer would be, as no fee is paid and he picks his club
function preWants(o,years,mood=moodOf(o.p.id)){
 const w=wanted(o,years,myDiv().tier,G.squad,mood);
 return{pay:Math.max(20,Math.round(w.pay*1.1)),m:w.m,why:w.why};
}
function startPre(id){
 const o=preOffer(id);if(!o||preBlocked(o))return;
 const b=bidFor(id),had=b?.kind==='pre'&&(b.ask||b);
 card=teamShown=squadShown=null;talk={kind:'pre',id,wage:had?had.pay:wage(o.p),years:(had&&b.years)||'2',msg:had&&b.state==='sent'?'You already have an offer out. Sending again replaces it.':'',tries:had?b.tries:0};
}
function preTalkCard(){
 const o=preOffer(talk.id);if(!o)return'';
 const p=o.p,w=preWants(o,talk.years),hopes=Math.round(up(w.pay,1)),c=G.clubs[o.club];
 return talkWindow({name:p.name,sub:`${POSNAME[p.pos]} · ${p.age} · ${crest(c.name,16)}${c.name} · pre-contract`,badge:`<div class="ovr"><b>${rating(p)}</b><small>${potText(p)}</small></div>`,
  asks:[['Transfer fee','None'],['Player expects (wage)',eur(hopes)+' per month']],fields:[['wage','Wage per month',Math.max(hopes,wage(p))]],years:true,send:'Send offer',
  extra:interestBox(w.m,w.why)+`<small>He stays with his club until the season ends. You confirm the move at the start of next season. Free for next season's wages: ${eur(Math.max(0,preWageRoom(p.id)))} per month.</small>`});
}
function makePreOffer(){
 const o=preOffer(talk.id),id=talk.id;if(!o){talk=null;return;}
 const pay=Math.round(+talk.wage);
 if(!(pay>0)){talk.msg='Type a wage.';return;}
 const room=preWageRoom(id);
 if(pay>room){talk.msg=`Next season's wage budget has room for ${eur(Math.max(0,room))} per month.`;return;}
 if(preSquad(id)>=MAX){talk.msg='Your squad for next season would be full.';return;}
 const data={id,name:o.p.name,kind:'pre',pay,fee:0,years:talk.years};talk=null;
 sendBid(data);
}
function signPre(b,o){
 preSigned().push({id:b.id,name:b.name,pay:b.pay,years:b.years,from:G.clubs[o.club].name});
 send('transfer','Club secretary',`${b.name} signs a pre-contract`,`${tagName(o.p)} will join us next season for ${eur(b.pay)} per month. He plays for ${G.clubs[o.club].name} until then. You confirm the move when the new season starts.`,{tab:'Transfers',action:'Open transfers'});
}
function decidePre(b){
 const o=preOffer(b.id);
 if(!o){dropBid(b);send('transfer','Club secretary',`${b.name} is no longer available`,'Our offer was never answered.');return;}
 const want=preWants(o,b.years,b.mood),mine=b.pay/want.pay;
 const best=b.rivals.map(r=>{const c=G.clubs.find(c=>c.name===r.club);return c&&{r,s:r.pay/wanted(o,b.years,divOf(c.div).tier,c.players).pay};}).filter(x=>x&&x.s>=1).sort((a,c)=>c.s-a.s)[0];
 if(best&&best.s>mine){
  dropBid(b);o.p.pre=best.r.club;
  send('transfer','Club secretary',`${o.p.name} chooses ${best.r.club}`,`${tagName(o.p)} has signed a pre-contract with ${best.r.club}. Their offer suited him better than ours.`);return;
 }
 const verdict=says(mine);
 if(verdict==='yes'){dropBid(b);return signPre(b,o);}
 const ask={fee:0,pay:Math.max(b.pay,Math.round(up(want.pay,1)))};
 answer(b,b.name,verdict,ask,verdict==='counter'?`${b.name} has thought it over. He would sign for ${eur(ask.pay)} per month.`:`${b.name} is not tempted by ${eur(b.pay)} per month.`);
}
// the other way round: clubs come for your own players
function preDay(){
 if(!preOpen())return;
 const ending=G.squad.filter(p=>!p.loan&&playerEnds(p));
 if(G.preTold!==G.season){
  G.preTold=G.season;
  if(ending.length)send('transfer','Club secretary','Other clubs can now talk to your players',`${ending.map(p=>p.name).join(', ')}: ${ending.length>1?'their contracts end':'his contract ends'} on 30 June. Renew now, or another club may sign ${ending.length>1?'them':'him'} for next season. You can also sign players from other clubs whose contracts are ending.`,{tab:'Contracts',action:'Open contracts'});
 }
 for(const p of G.squad){
  if(p.loan||!playerEnds(p)){delete p.suitor;continue;}
  if(p.pre)continue;
  const s=p.suitor;
  if(s){
   // he waits for your answer while talks with you are open
   if(G.date<s.day||bidFor(p.id))continue;
   p.pre=s.club;delete p.suitor;
   send('transfer','Club secretary',`${p.name} signs with ${p.pre}`,`${tagName(p)} has agreed to join ${p.pre} next season. He plays for us until the season ends and cannot be renewed.`,{tab:'Contracts',action:'Open contracts'});
   headline('Transfers',`${p.pre} sign ${p.name} for next season`,`He leaves ${G.clubs[0].name} when his contract runs out.`);
  }else if(Math.random()<.008*loyalty(p).m**2*(p.age>35?.4:1)){
   const pool=G.clubs.filter((c,i)=>{if(!i||myResIds().includes(i)||c.gone||!c.players?.length)return false;const t=divOf(c.div).tier,level=LEVEL[t];return t<7&&level>=rating(p)-10&&level<=rating(p)+6;});
   if(!pool.length)continue;
   p.suitor={club:pool[rnd(pool.length)].name,day:G.date+10*DAY};
   send('transfer','Club secretary',`${p.suitor.club} are talking to ${p.name}`,`${tagName(p)} is in the last months of his contract. Unless you renew it, he may sign with ${p.suitor.club} on ${dayShort(p.suitor.day)}.`,{tab:'Contracts',action:'Open contracts'});
  }
 }
}
// called for your players whose contract has run out: those who agreed a move go there
function preLeave(p){
 const to=G.clubs.find(c=>c.name===(p.pre||p.suitor?.club));
 delete p.pre;delete p.suitor;
 if(!to||!to.players)return;
 p.num=0;delete p.salary;p.until=seasonYear()+1;to.players.push(p);
}
// the new season: players who agreed to join you leave their clubs and wait for your confirmation
function preArrive(){
 const list=preSigned();G.pre=[];
 const arrived=[];
 for(const x of list){
  const i=G.clubs.findIndex((c,i)=>i&&c.players?.some(p=>p.id===x.id));if(i<0)continue;
  const c=G.clubs[i],p=c.players.find(p=>p.id===x.id);
  if(realOnly(c)){c.players.splice(c.players.indexOf(p),1);callUp(i,c.players);}
  else c.players[c.players.indexOf(p)]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
  delete p.until;delete p.salary;delete p.pre;p.num=0;p.freed=G.season;G.market.push(p);
  arrived.push({x,p});
 }
 // the other clubs' pre-contracts have served their purpose
 for(const c of G.clubs)for(const p of c.players||[])delete p.pre;
 return arrived;
}
function preConfirmations(arrived){
 for(const{x,p}of arrived){
  bids().push({id:x.id,name:x.name,kind:'free',fee:0,pay:x.pay,years:x.years,state:'agreed',ask:null,rivals:[],tries:0,until:0,player:p,text:'His old contract has run out. Waiting for your confirmation.'});
  send('transfer','Club secretary',`Confirm the move: ${x.name}`,`<p><span>${x.name} has left ${x.from} and is ready to join us.</span> <span>Wage per month: ${eur(x.pay)}.</span></p><p><span>Press Confirm move to complete it. The deal holds for 14 days.</span></p>`,{bid:x.id});
 }
}
