// messages to the manager, the media feed and the record of your results
const MSG_TYPES={board:'Board',match:'Match',transfer:'Transfers',scout:'Scout',staff:'Staff',medical:'Medical'};
function initInbox(){
 G.messages=G.messages||[];G.media=G.media||[];G.results=G.results||[];G.day=G.day||0;G.msgId=G.msgId||1;
 for(const m of G.messages)if(m.when)m.when=m.when.replace(/^Season (\d{1,3}) ·/,(_,n)=>`Season ${seasonName(+n)} ·`);
}
function send(type,from,title,body,extra={}){
 initInbox();
 G.messages.unshift({id:G.msgId++,type,from,title,body,when:`Season ${seasonName()} · ${preSeason()?'Pre-season':G.po?'Play-offs':'Round '+Math.min(G.round+1,roundsTotal())} · ${dayShort(today())}`,read:false,...extra});
 G.messages.length=Math.min(G.messages.length,60);
}
function headline(tag,title,body,more=[],extra={}){initInbox();G.media.unshift({id:G.msgId++,tag,title,body,more:more.filter(Boolean),date:dayShort(today()),on:today(),...extra});G.media.length=Math.min(G.media.length,12);}
const avgRating=l=>Math.round(l.reduce((s,p)=>s+rating(p),0)/l.length);
// a team's rating: its best fifteen skaters and best goalkeeper as the squad stands today
function teamRating(list){
 const by=[...list].sort((a,b)=>rating(b)-rating(a)),best=[...by.filter(p=>!p.gk).slice(0,15),...by.filter(p=>p.gk).slice(0,1)];
 return best.length?best.reduce((s,p)=>s+rating(p),0)/best.length:0;
}
// the rating shown everywhere: the three lines and the starting keeper a club would send out
const clubLines=i=>(i===0?starters():resKind(i)?matchLineup(resKind(i)):buildLines(clubFit(i))).slice(0,GK1+1).filter(Boolean);
const clubRating=i=>{const l=clubLines(i);return l.length?l.reduce((s,p)=>s+rating(p),0)/l.length:G.clubs[i].level;};
// every player of the team, shown only on the team card
const squadRating=list=>list.length?list.reduce((s,p)=>s+rating(p),0)/list.length:0;
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
// called before every screen: greets a new career and briefs you on the next match
function inboxSync(){
 initInbox();
 // news from before they could be opened
 for(const n of G.media)if(!n.id)n.id=G.msgId++;
 if(!G.welcomed){
  G.welcomed=true;
  send('board','Club chairman',`Welcome to ${G.clubs[0].name}`,`We are glad to have you. You have ${eur(G.money)} to work with in the ${myDiv().name}. Pick your lineup, set the tactics and keep an eye on this inbox.`);
  headline('Club news',`${G.clubs[0].name} appoint a new coach`,`The season in the ${myDiv().name} is about to begin.`,
   [`The squad has ${G.squad.length} players.`,`${members(G.clubs[0].div).length} clubs play in the ${myDiv().name} this season.`,'Supporters are waiting to see the first lineup.']);
 }
 setGoal();
 const next=nextGame();if(!next||G.po&&G.po.choice)return;
 const s=next.series,key=[G.season,G.round,s?s.name+playedOf(s):'',next.cup?'cup'+next.cup.slot:''].join('-');
 if(G.prepKey===key)return;G.prepKey=key;
 const o=G.clubs[next.opp],best=[...o.players].sort((a,b)=>rating(b)-rating(a))[0];
 const mine=starters().filter(Boolean),tired=mine.filter(p=>p.fit<65);
 const diff=mine.length?Math.round(clubRating(0)-clubRating(next.opp)):0;
 send('match','Assistant coach',`Match preparation: ${o.name}`,
  `We play ${o.name} ${next.home?'at home':'away'}.`+li([
   `Their team rating is ${Math.round(clubRating(next.opp))}, ours is ${mine.length?Math.round(clubRating(0)):'–'}.`,
   `They play ${o.tactics.formation}, ${o.tactics.mentality.toLowerCase()} mentality, ${o.tactics.press.toLowerCase()} pressing.`,
   `Watch out for ${tagName(best)} (${POSNAME[best.pos].toLowerCase()}, rating ${rating(best)}).`,
   tired.length?`Tired players: ${tired.map(p=>p.name+' '+p.fit+'%').join(', ')}.`:'Everyone in the lineup is fresh.',
   diff>=5?'We are clearly the stronger side. An attacking approach should pay off.':diff<=-5?'They are stronger. A careful, defensive game gives us the best chance.':'The teams are evenly matched.']),
  {tab:'Squad',action:'Open squad'});
}
// marks out of ten for everyone who played, from what happened in the match
function matchRatings(players,x,y){
 const mean=players.reduce((s,p)=>s+rating(p),0)/players.length;
 const count=(p,what)=>events.filter(e=>e.t===0&&!e.og&&e.text===what+tagName(p)).length;
 return players.map(p=>{
  const goals=count(p,'Goal: '),saves=count(p,'Save by '),fouls=count(p,'Foul by ');
  let r=6.2+(x>y?.4:x<y?-.3:0)+(rating(p)-mean)/15+(Math.random()-.5);
  r+=p.gk?saves*.06-(y-4)*.3:goals*.9-fouls*.25;
  return{p,goals,saves,mark:Math.round(clamp(r,4,10)*10)/10};
 }).sort((a,b)=>b.mark-a.mark);
}
// what happened in the other matches: the big win, overtime, close battles, goal feasts
function roundTalk(games){
 const list=games.map(m=>{const w=m.x>m.y;return{w:w?m.a:m.b,l:w?m.b:m.a,score:`${Math.max(m.x,m.y)}:${Math.min(m.x,m.y)}`,by:Math.abs(m.x-m.y),total:m.x+m.y,ot:m.ot};});
 const lines=[],used=new Set(),tell=(m,text)=>{if(m&&!used.has(m)){used.add(m);lines.push(text(m));}};
 tell([...list].sort((a,b)=>b.by-a.by).find(m=>m.by>=4),m=>`${m.w} ran away with it against ${m.l}, winning ${m.score}.`);
 tell(list.find(m=>m.ot==='OT'&&!used.has(m)),m=>`${m.w} needed overtime to get past ${m.l}, ${m.score}${otMark('OT')}`);
 tell(list.find(m=>m.ot==='SO'&&!used.has(m)),m=>`${m.w} needed a shootout to get past ${m.l}, ${m.score}${otMark('SO')}`);
 tell(list.find(m=>m.by===1&&!m.ot&&!used.has(m)),m=>`${m.w} edged a close battle with ${m.l}, ${m.score}.`);
 tell([...list].sort((a,b)=>b.total-a.total).find(m=>m.total>=15&&!used.has(m)),m=>`${m.w} and ${m.l} put on a show with ${m.total} goals.`);
 return lines.length?lines:['A round without any big surprises.'];
}
function afterMatch({players,x,y,ot,extra='',next,money,improved,note,others}){
 initInbox();
 const o=G.clubs[next.opp],marks=matchRatings(players,x,y),star=marks[0],won=x>y,level=x===y;
 const comp=next.cup?'Czech Cup':next.series?next.series.name:myDiv().name,phase=next.cup?'Cup':next.series?'Play-offs':'Regular season';
 for(const m of marks){
  const full=tagName(m.p),made=assists.filter(a=>a.t===0&&a.name===full).length,fouls=events.reduce((n,e)=>n+(e.t!==0?0:e.text==='Penalty: '+full?1:e.text==='Double penalty: '+full?2:0),0);
  m.p.goals=(m.p.goals||0)+m.goals;recordMatch(m.p,{comp,phase,goals:m.goals,assists:made,fouls,conceded:y-(otKind(ot)==='SO'&&y>x?1:0),saves:tally.saves[0]});
 }
 G.results.push({season:G.season,round:next.series||next.cup?null:G.round-1,date:next.date,label:next.cup?'Czech Cup · '+next.cup.label:next.series?next.series.name:'',opp:next.opp,name:o.name,home:next.home,x,y,ot,att:money.att,month:money.month,neutral:money.neutral,st:keepMatch()});
 G.results=G.results.filter(r=>r.season===G.season);
 hallMatch({marks,made:p=>assists.filter(a=>a.t===0&&a.name===tagName(p)).length,x,y,opp:next.opp,home:next.home&&!next.neutral,att:money.att});
 send('match','Assistant coach',`${won?'Win':level?'Draw':'Defeat'} ${x}:${y} against ${o.name}: player ratings`,
  `${won?'Well done, coach.':level?'An even game.':'Not our day.'} Man of the match: <b>${star.p.name}</b> (${star.mark.toFixed(1)}).`+
  `<table class="marks"><tr><th>Player</th><th>Goals</th><th>Assists</th><th>Saves</th><th>Rating</th></tr>${marks.map(m=>`<tr><td>${tagName(m.p)} <small>${m.p.pos}</small></td><td>${m.goals||''}</td><td>${assists.filter(a=>a.t===0&&a.name===tagName(m.p)).length||''}</td><td>${m.p.gk?m.saves:''}</td><td><b class="mark ${m.mark>=7?'good':m.mark<5.8?'bad':''}">${m.mark.toFixed(1)}</b></td></tr>`).join('')}</table>`+
  `<p>Income ${eur(money.income)}, costs ${eur(money.costs)}.${improved.length?' Improved in this match: '+improved.join(', ')+'.':''}</p>${note?`<p>${note}</p>`:''}`);
 const top=marks.filter(m=>m.goals).sort((a,b)=>b.goals-a.goals)[0];
 headline('Match report',`${G.clubs[0].name} ${won?'beat':level?'draw with':'lose to'} ${o.name} ${x}:${y}${otMark(extra)}`,top?`${top.p.name} scored ${top.goals} for your side.`:'A hard night in front of goal.',
  [`Competition: ${comp}.`,next.neutral?'The match was played on neutral ground.':next.home?`It was played at home in front of ${money.att} fans.`:`It was played away in front of ${money.att} fans.`,
   ...marks.filter(m=>m.goals).map(m=>goalsLine(m.p.name,m.goals)),`Man of the match was ${star.p.name} with a rating of ${star.mark.toFixed(1)}.`,next.cup||next.series?'':standingLine(0)]);
 if(others.length){
  const lead=table()[0];
  if(lead.name!==G.leader)headline('Standings',`${lead.name} lead the ${myDiv().name}`,`${lead.pts} points after ${lead.p} games.`,
   [`They have scored ${lead.gf} goals and conceded ${lead.ga}.`,table()[1]?`${table()[1].name} are second with ${table()[1].pts} points.`:'',lead.name===G.clubs[0].name?'':standingLine(0)]);
  G.leader=lead.name;
  // every league round closes with the talking points; the scores are inside the story
  const lines=roundTalk(others);
  headline(myDiv().name,`${myDiv().name}: results of round ${G.round}`,lines[0],lines.slice(1),{results:others.map(m=>[m.a,m.b,m.x,m.y,m.ot])});
 }
}
// post that arrives as the days pass, built from how things really stand
function dailyMail(){
 initInbox();
 const next=nextGame(),day=new Date(G.date),any=list=>list[rnd(list.length)];
 if(day.getUTCDate()===1&&[8,9,10,11,0,1,2].includes(day.getUTCMonth()))
  send('board','Club secretary',`Accounts for ${MONTH_NAMES[day.getUTCMonth()]}`,`The club has ${eur(G.money)}. This month's wages come to ${eur(wageBill()+staffWages())} and facility upkeep to ${eur(upkeep())}.`,{tab:'Club',action:'Open finances'});
 if(!next)return;
 const o=G.clubs[next.opp];
 if(nextDate()-G.date===DAY){
  const star=[...o.players].sort((a,b)=>rating(b)-rating(a))[0],tired=starters().filter(p=>p&&p.fit<90);
  send('match','Assistant coach',`Tomorrow: ${o.name}`,`We play ${next.home?'at home':'away'}. Watch ${star.name}, their best player (rating ${rating(star)}). ${tired.length?`Not fully fresh: ${tired.map(p=>`${p.name} ${p.fit}%`).join(', ')}.`:'Everyone in the lineup is fresh.'}`,{tab:'Squad',action:'Open squad'});
  return;
 }
 if(Math.random()>.35)return;
 const p=any(G.squad),skill=any(p.gk?['Positioning','Reflexes','Distribution']:['Shooting','Passing','Ball control','Defending']);
 const tired=G.squad.filter(q=>q.fit<85).sort((a,b)=>a.fit-b.fit).slice(0,4);
 // one of the three brightest juniors
 const junior=[...(G.clubs[0].youth||[])].sort((a,b)=>potRange(b)[1]-potRange(a)[1])[rnd(Math.min(3,G.clubs[0].youth?.length||0))];
 const place=table().indexOf(G.clubs[0])+1;
 const notes={
  training:()=>send('staff','Assistant coach','Training report',`${p.name} looked sharp today, above all in ${skill.toLowerCase()}. ${any(['The whole group worked hard.','Tempo was high from the first drill.','We finished with small games.'])}`),
  physio:tired.length&&(()=>send('staff','Physio','Fitness report',`Still recovering: ${tired.map(q=>`${q.name} ${q.fit}%`).join(', ')}.`,{tab:'Squad',action:'Open squad'})),
  youth:junior&&(()=>send('staff','Youth coach','From the juniors',`${junior.name} (${junior.age}) keeps pushing in training. I rate his potential highly.`,{tab:'Youth',action:'Open youth'})),
  board:G.round>2&&(()=>send('board','Club chairman','How we stand',`We are ${place}. in the ${myDiv().name}. ${place<=3?'Keep it up.':place<=8?'A solid position, but I believe we can climb.':'I expect better results soon.'}`)),
  fans:()=>send('board','Fan club',any(['The fans are ready','A message from the stands','Supporters are talking']),`${any(['We will be loud','The drums are coming','Bring us a good game'])} against ${o.name}.`)
 };
 // the youth coach and the fan club write at most once in forty days each
 const sent=G.noteDay||(G.noteDay={}),rare=['youth','fans'];
 const open=Object.keys(notes).filter(k=>notes[k]&&k!==G.lastNote&&!(rare.includes(k)&&G.date>=sent[k]&&G.date-sent[k]<40*DAY));
 if(!open.length)return;
 G.lastNote=any(open);sent[G.lastNote]=G.date;notes[G.lastNote]();
}
// the offers for one of your players that can still be answered
const offersFor=p=>(G.messages||[]).filter(m=>m.offer&&m.offer.pid===p.id&&offerOpen(m));
// between matches: the physio
function roundMail(){
 initInbox();
 G.day++;
 const tired=starters().filter(p=>p&&p.fit<55);
 if(tired.length)send('staff','Physio','Players need rest',`These players are worn out: ${tired.map(p=>`${p.name} (${p.fit}%)`).join(', ')}. Rest them or lower the pressing.`,{tab:'Squad',action:'Open squad'});
}
// other clubs ask about your players, on any day while there are matches to come
function offerDay(){
 if(!nextGame())return;
 const mine=myResIds(),open=p=>G.messages.some(m=>m.offer&&m.offer.pid===p.id&&offerOpen(m));
 // only clubs he suits, and who have some hope he would come
 const clubs=(fits,p,loan)=>{const asked=new Set(offersFor(p).map(m=>m.from)),l=G.clubs.filter((c,i)=>{if(!i||mine.includes(i)||c.gone||asked.has(c.name)||!c.players?.length)return false;const t=divOf(c.div).tier;return t<6&&fits(t,c)&&reluctance(p,t,c.players,loan).m<=(loan?1.35:1.45);});return l[rnd(l.length)];};
 const sale=(p,from,to)=>{
  const c=clubs(t=>LEVEL[t]<=rating(p)+6&&LEVEL[t]>=rating(p)-10,p,false);if(!c)return;
  // a club higher up pays more
  const price=Math.round(value(p)*(from+Math.random()*(to-from))*(1+Math.max(0,myDiv().tier-divOf(c.div).tier)*.12)/10)*10;
  send('transfer',c.name,`Offer of ${eur(price)} for ${p.name}`,`We would like to sign ${tagName(p)} (${p.pos}, rating ${rating(p)}) for ${eur(price)}. The offer is open for your next two matches.`,{offer:{pid:p.id,price,until:G.day+2,state:'open'}});
 };
 // now and then a club asks about somebody who is not listed
 if(Math.random()<.035){
  const list=G.squad.filter(p=>canSell(p)&&!p.noOffers&&!p.saleList&&!justJoined(p)&&!open(p));
  if(list.length)sale(list[rnd(list.length)],.9,1.4);
 }
 // clubs from better leagues know who is too good for yours and waits for them
 for(const p of G.squad)if(!p.noOffers&&!p.saleList&&Math.random()<.01&&canSell(p)&&outgrown(p)&&!open(p)){
  const c=betterClubs(p),to=c[rnd(c.length)];if(!to)continue;
  const price=Math.round(value(p)*(.95+Math.random()*.45)*(1+Math.max(0,myDiv().tier-divOf(to.div).tier)*.12)/10)*10;
  send('transfer',to.name,`Offer of ${eur(price)} for ${p.name}`,`We would like to sign ${tagName(p)} (${p.pos}, rating ${rating(p)}) for ${eur(price)}. The offer is open for your next two matches.`,{offer:{pid:p.id,price,until:G.day+2,state:'open'}});
 }
 // listed players draw offers much more often; up to three clubs can be waiting for an answer about the same man
 for(const p of myPlayers()){
  if(p.noOffers||justJoined(p)||Math.random()>=(p.saleList?.06:0)+(p.loanList?.06:0)||!canLeave(p)||offersFor(p).length>=3)continue;
  if(p.saleList&&(!p.loanList||Math.random()<.5))sale(p,.8,1.15);
  else{
   const c=clubs((t,c)=>t>=myDiv().tier&&clubRole(p,c.players)>0,p,true);
   if(c)send('transfer',c.name,`Loan offer for ${p.name}`,`We would like to have ${tagName(p)} (${p.pos}, rating ${rating(p)}) on loan until the end of the season. We pay his wage. The offer is open for your next two matches.`,{offer:{pid:p.id,price:0,kind:'loan',until:G.day+2,state:'open'}});
  }
 }
}
const thinking=p=>(G.messages||[]).some(m=>m.offer&&m.offer.pid===p.id&&(m.offer.state==='thinking'||m.offer.state==='agreed'));
const offerOpen=m=>m.offer&&m.offer.state==='open'&&G.day<m.offer.until&&!!ownPlayer(m.offer.pid);
function answerOffer(id,yes){
 const m=G.messages.find(m=>m.id===id);if(!m||!offerOpen(m))return;
 const p=ownPlayer(m.offer.pid);
 if(!yes){m.offer.state='declined';return;}
 if(!canLeave(p)||thinking(p))return;
 // he takes a day or two to think about it
 today();m.offer.state='thinking';m.offer.due=G.date+(1+rnd(2))*DAY;
 if(!nextGame())settleMove(m);
}
function finishMove(m,p){
 delete p.pre;delete p.suitor;
 m.offer.state='accepted';
 if(m.offer.kind==='loan'){loanOut(p,m.from);headline('Transfers',`${p.name} joins ${m.from} on loan`,`He is away from ${G.clubs[0].name} until the end of the season.`);return;}
 sellPlayer(p,m.offer.price);
 headline('Transfers',`${p.name} joins ${m.from}`,`${G.clubs[0].name} receive ${eur(m.offer.price)}.`);
}
function sellPlayer(p,price){
 book('sales',price);leaveSquad(p);
}
const unread=()=>(G.messages||[]).filter(m=>!m.read).length;
