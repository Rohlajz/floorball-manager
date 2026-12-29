// messages to the manager, the media feed and the record of your results
const MSG_TYPES={board:'Board',match:'Match',transfer:'Transfers',scout:'Scout',staff:'Staff'};
function initInbox(){
 G.messages=G.messages||[];G.media=G.media||[];G.results=G.results||[];G.day=G.day||0;G.msgId=G.msgId||1;
}
function send(type,from,title,body,extra={}){
 initInbox();
 G.messages.unshift({id:G.msgId++,type,from,title,body,when:`Season ${G.season} · ${G.po?'Play-offs':'Round '+Math.min(G.round+1,roundsTotal())} · ${dayShort(today())}`,read:false,...extra});
 G.messages.length=Math.min(G.messages.length,60);
}
function headline(tag,title,body){initInbox();G.media.unshift({tag,title,body});G.media.length=Math.min(G.media.length,12);}
const avgRating=l=>Math.round(l.reduce((s,p)=>s+rating(p),0)/l.length);
// a team's rating: its best fifteen skaters and best goalkeeper as the squad stands today
function teamRating(list){
 const by=[...list].sort((a,b)=>rating(b)-rating(a)),best=[...by.filter(p=>!p.gk).slice(0,15),...by.filter(p=>p.gk).slice(0,1)];
 return best.length?best.reduce((s,p)=>s+rating(p),0)/best.length:0;
}
const clubRating=i=>{const list=i?G.clubs[i].players:G.squad;return list&&list.length?teamRating(list):G.clubs[i].level;};
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
// called before every screen: greets a new career and briefs you on the next match
function inboxSync(){
 initInbox();
 if(!G.welcomed){
  G.welcomed=true;
  send('board','Club chairman',`Welcome to ${G.clubs[0].name}`,`We are glad to have you. You have ${eur(G.money)} to work with in the ${myDiv().name}. Pick your lineup, set the tactics and keep an eye on this inbox.`);
  headline('Club news',`${G.clubs[0].name} appoint a new coach`,`The season in the ${myDiv().name} is about to begin.`);
 }
 const next=nextGame();if(!next||G.po&&G.po.choice)return;
 const s=next.series,key=[G.season,G.round,s?s.name+(s.wa+s.wb):'',next.cup?'cup'+next.cup.slot:''].join('-');
 if(G.prepKey===key)return;G.prepKey=key;
 const o=G.clubs[next.opp],best=[...o.players].sort((a,b)=>rating(b)-rating(a))[0];
 const mine=starters().filter(Boolean),tired=mine.filter(p=>p.fit<65);
 const diff=mine.length?Math.round(teamRating(G.squad)-teamRating(o.players)):0;
 send('match','Assistant coach',`Match preparation: ${o.name}`,
  `We play ${o.name} ${next.home?'at home':'away'}.`+li([
   `Their team rating is ${Math.round(teamRating(o.players))}, ours is ${mine.length?Math.round(teamRating(G.squad)):'–'}.`,
   `They play ${o.tactics.formation}, ${o.tactics.mentality.toLowerCase()} mentality, ${o.tactics.press.toLowerCase()} pressing.`,
   `Watch out for ${tagName(best)} (${POSNAME[best.pos].toLowerCase()}, rating ${rating(best)}).`,
   tired.length?`Tired players: ${tired.map(p=>p.name+' '+p.fit+'%').join(', ')}.`:'Everyone in the lineup is fresh.',
   diff>=5?'We are clearly the stronger side. An attacking approach should pay off.':diff<=-5?'They are stronger. A careful, defensive game gives us the best chance.':'The teams are evenly matched.']),
  {tab:'Squad',action:'Open squad'});
}
// marks out of ten for everyone who played, from what happened in the match
function matchRatings(players,x,y){
 const mean=players.reduce((s,p)=>s+rating(p),0)/players.length;
 const count=(p,what)=>events.filter(e=>e.t===0&&e.text===what+tagName(p)).length;
 return players.map(p=>{
  const goals=count(p,'Goal: '),saves=count(p,'Save by '),fouls=count(p,'Foul by ');
  let r=6.2+(x>y?.4:-.3)+(rating(p)-mean)/15+(Math.random()-.5);
  r+=p.gk?saves*.06-(y-4)*.3:goals*.9-fouls*.25;
  return{p,goals,saves,mark:Math.round(clamp(r,4,10)*10)/10};
 }).sort((a,b)=>b.mark-a.mark);
}
function afterMatch({players,x,y,ot,next,money,improved,note,others}){
 initInbox();
 const o=G.clubs[next.opp],marks=matchRatings(players,x,y),star=marks[0],won=x>y;
 const comp=next.cup?'Czech Cup':next.series?next.series.name:myDiv().name,phase=next.cup?'Cup':next.series?'Play-offs':'Regular season';
 for(const m of marks){
  const full=tagName(m.p),made=assists.filter(a=>a.t===0&&a.name===full).length,fouls=events.reduce((n,e)=>n+(e.t!==0?0:e.text==='Penalty: '+full?1:e.text==='Double penalty: '+full?2:0),0);
  m.p.goals=(m.p.goals||0)+m.goals;recordMatch(m.p,{comp,phase,goals:m.goals,assists:made,fouls,conceded:y});
 }
 G.results.push({season:G.season,round:next.series||next.cup?null:G.round-1,date:next.date,label:next.cup?'Czech Cup · '+next.cup.label:next.series?next.series.name:'',opp:next.opp,name:o.name,home:next.home,x,y,ot,att:money.att,month:money.month,neutral:money.neutral});
 G.results=G.results.filter(r=>r.season===G.season);
 hallMatch({marks,made:p=>assists.filter(a=>a.t===0&&a.name===tagName(p)).length,x,y,opp:next.opp,home:next.home&&!next.neutral,att:money.att});
 send('match','Assistant coach',`${won?'Win':'Defeat'} ${x}:${y} against ${o.name}: player ratings`,
  `${won?'Well done, coach.':'Not our day.'} Man of the match: <b>${star.p.name}</b> (${star.mark.toFixed(1)}).`+
  `<table class="marks"><tr><th>Player</th><th>Goals</th><th>Assists</th><th>Saves</th><th>Rating</th></tr>${marks.map(m=>`<tr><td>${tagName(m.p)} <small>${m.p.pos}</small></td><td>${m.goals||''}</td><td>${assists.filter(a=>a.t===0&&a.name===tagName(m.p)).length||''}</td><td>${m.p.gk?m.saves:''}</td><td><b class="mark ${m.mark>=7?'good':m.mark<5.8?'bad':''}">${m.mark.toFixed(1)}</b></td></tr>`).join('')}</table>`+
  `<p>Income ${eur(money.income)}, costs ${eur(money.costs)}.${improved.length?' Improved in this match: '+improved.join(', ')+'.':''}</p>${note?`<p>${note}</p>`:''}`);
 const top=marks.filter(m=>m.goals).sort((a,b)=>b.goals-a.goals)[0];
 headline('Match report',`${G.clubs[0].name} ${won?'beat':'lose to'} ${o.name} ${x}:${y}${ot?' after overtime':''}`,top?`${top.p.name} scored ${top.goals} for your side.`:'A hard night in front of goal.');
 if(others.length){
  const big=others.sort((a,b)=>Math.abs(b.x-b.y)-Math.abs(a.x-a.y))[0],w=big.x>big.y;
  headline(myDiv().name,`${w?big.a:big.b} crush ${w?big.b:big.a}`,`The biggest win of the round finished ${Math.max(big.x,big.y)}:${Math.min(big.x,big.y)}.`);
  const lead=table()[0];
  if(lead.name!==G.leader)headline('Standings',`${lead.name} lead the ${myDiv().name}`,`${lead.pts} points after ${lead.p} games.`);
  G.leader=lead.name;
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
 const open=Object.keys(notes).filter(k=>notes[k]&&k!==G.lastNote);
 G.lastNote=any(open);notes[G.lastNote]();
}
// between matches: scouts, offers for your players, the physio
function roundMail(){
 initInbox();
 G.day++;
 if(Math.random()<.3){
  const list=G.squad.filter(canSell);
  if(list.length){
   const p=list[rnd(list.length)],price=Math.round(value(p)*(.9+Math.random()*.5)/10)*10;
   const clubs=G.clubs.filter((c,i)=>i&&c.div===G.clubs[0].div),c=clubs[rnd(clubs.length)];
   send('transfer',c.name,`Offer of ${eur(price)} for ${p.name}`,`We would like to sign ${tagName(p)} (${p.pos}, rating ${rating(p)}) for ${eur(price)}. The offer is open for your next two matches.`,{offer:{pid:p.id,price,until:G.day+2,state:'open'}});
  }
 }
 const tired=starters().filter(p=>p&&p.fit<55);
 if(tired.length)send('staff','Physio','Players need rest',`These players are worn out: ${tired.map(p=>`${p.name} (${p.fit}%)`).join(', ')}. Rest them or lower the pressing.`,{tab:'Squad',action:'Open squad'});
}
const offerOpen=m=>m.offer&&m.offer.state==='open'&&G.day<m.offer.until&&G.squad.some(p=>p.id===m.offer.pid);
function answerOffer(id,yes){
 const m=G.messages.find(m=>m.id===id);if(!m||!offerOpen(m))return;
 const p=G.squad.find(q=>q.id===m.offer.pid);
 if(!yes){m.offer.state='declined';return;}
 if(!canSell(p))return;
 m.offer.state='accepted';
 sellPlayer(p,m.offer.price);
 headline('Transfers',`${p.name} joins ${m.from}`,`${G.clubs[0].name} receive ${eur(m.offer.price)}.`);
}
function sellPlayer(p,price){
 book('sales',price);if(G.budget)G.budget.transfer+=price;G.squad=G.squad.filter(q=>q!==p);G.lineup=G.lineup.map(id=>id===p.id?null:id);
}
const unread=()=>(G.messages||[]).filter(m=>!m.read).length;
