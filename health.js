// injuries and illnesses: who is out, what happened, and who covers for him
const INJURIES=[['has a bruised thigh',3,7,5],['has twisted an ankle',7,21,4],['has strained his groin',10,21,3],['has pulled a hamstring',14,28,3],['has sprained a wrist',10,24,2],['has back pain',4,12,3],['has a concussion',7,21,2],['has damaged a knee ligament',45,120,1]];
const ILLNESSES=[['has caught a cold',2,5,5],['has the flu',5,10,3],['has a stomach bug',2,4,3],['has tonsillitis',7,12,1]];
const isOut=p=>!!(p&&p.out&&p.out.back>today());
const outMark=p=>isOut(p)?` <span class="hurtmark" title="Out until ${dayShort(p.out.back)}">${p.out.ill?'🤒':'🤕'}</span>`:'';
// who can be fielded: the healthy, then youth players to fill the gaps, and only then
// those closest to fitness
function fitList(list,spare=[]){
 const h=list.filter(p=>!isOut(p));
 for(const[gk,n]of[[true,1],[false,15]])for(const more of[spare.filter(p=>!isOut(p)&&!!p.gk===gk).sort((a,b)=>rating(b)-rating(a)),list.filter(p=>isOut(p)&&!!p.gk===gk).sort((a,b)=>a.out.back-b.out.back)])
  h.push(...more.slice(0,Math.max(0,n-h.filter(q=>!!q.gk===gk).length)));
 return h;
}
const clubFit=i=>fitList(G.clubs[i].players||[],G.clubs[mainOf(i)>=0?mainOf(i):i].youth||[]);
// the media report on men their club will miss, and on the nastier injuries
const BAD={'has damaged a knee ligament':'It is one of the worst injuries a player can get.','has a concussion':'Doctors take no risks with a blow to the head.'};
function injuryNews(p,club,i,ill,what,days){
 const list=i?club.players:G.squad,place=[...list].sort((a,b)=>rating(b)-rating(a)).indexOf(p),junior=place<0,mine=!i||myResIds().includes(i),long=days>=40;
 let key,odd=!!BAD[what];
 if(mine){if(i)return;key=place>=0&&place<6;}
 else if(club.div===G.clubs[0].div){key=place>=0&&place<2&&days>=7;odd=long;}
 else{key=false;odd=long&&club.div==='L1'&&place>=0&&place<3;}
 if(junior||!key&&!odd)return;
 const lines=[`${p.name} ${what}.`,`Days out: ${days}.`,key?`${club.name} will miss one of their best players.`:'',BAD[what]||''];
 headline('Injuries',`${club.name} lose ${p.name} to ${ill?'illness':'injury'}`,lines.filter(Boolean).map(t=>`<span>${t}</span>`).join(' '),
  [`He should be back on ${dayShort(p.out.back)}.`,`${p.name} is ${p.age} years old and has a rating of ${rating(p)}.`,p.ls?.season===G.season&&p.ls.gp?(k=>`This season he has played ${k('gp')} matches, with ${k('g')} goals and ${k('a')} assists.`)(x=>p.ls[x]+(p.ls.po?.[x]||0)):'',standingLine(i)]);
}
// for the player card: how he is, and for how long
const healthText=p=>isOut(p)?`<span class="hurtmark">${p.out.ill?'🤒':'🤕'}</span> <span>${p.out.ill?'Ill':'Injured'}</span><small>days left: ${Math.ceil((p.out.back-today())/DAY)} · until ${dayShort(p.out.back)}</small>`:'Fine';
// your own players: the main team, the B team and the youth team
const ownPlayers=()=>[...G.squad,...myResIds().flatMap(i=>G.clubs[i].players),...G.clubs[0].youth||[]];
// the best healthy man left out who can stand in at this place, one of the same position first
function coverFor(slot){
 const pool=teamPool('main'),full=guestCount(G.lineup.map(id=>pool.find(p=>p.id===id)),'main',slot>=GK1)>=guestMax(slot>=GK1);
 return pool.filter(q=>!(full&&isGuest(q,'main'))&&!isOut(q)&&q.gk===(slot>=GK1)&&!G.lineup.includes(q.id)).sort((a,b)=>(slot<GK1?(b.pos===POS[slot%5])-(a.pos===POS[slot%5]):0)||rating(b)-rating(a))[0]||null;
}
// i is the club he plays for; only your own players are reported to your inbox
function fallOut(p,ill,match,i=0,what0){
 const list=ill?ILLNESSES:INJURIES;
 let n=Math.random()*list.reduce((s,a)=>s+a[3],0);
 const[what,low,high]=list.find(a=>a[0]===what0)||list.find(a=>(n-=a[3])<0)||list[0],days=low+rnd(high-low+1);
 p.out={ill,back:today()+days*DAY};
 injuryNews(p,G.clubs[i],i,ill,what,days);
 if(i&&!myResIds().includes(i))return days;
 const lines=[`${tagName(p)} ${what}.`,match?'The team doctor examined him after the match.':'',`Days out: ${days}.`,`He should be back on ${dayShort(p.out.back)}.`];
 const slot=teamPool('main').includes(p)?G.lineup.indexOf(p.id):-1;
 if(slot>=0){
  const q=coverFor(slot);
  if(q){G.lineup[slot]=q.id;p.out.slot=slot;p.out.cover=q.id;lines.push(`${tagName(q)} takes his place in the lineup.`);}
  else lines.push('There is nobody to cover for him, so he stays in the lineup.');
 }
 send('medical','Team doctor',`${tagName(p)} is ${ill?'ill':'injured'}`,lines.filter(Boolean).map(t=>`<p>${t}</p>`).join(''));
 return days;
}
// back to fitness: he gets his old place if the man covering is still in it
function comeBack(p){
 const{slot,cover}=p.out,lines=[`${tagName(p)} is fit again and can play.`];
 delete p.out;
 if(slot!==undefined&&teamPool('main').includes(p)&&G.lineup[slot]===cover&&!G.lineup.includes(p.id)){G.lineup[slot]=p.id;lines.push('He is back in his place in the lineup.');}
 send('medical','Team doctor',`${tagName(p)} is fit again`,lines.map(t=>`<p>${t}</p>`).join(''));
}
// the medical centre keeps every team of yours healthier; each team doctor only his own
const DOCTOR={A:'doctor',B:'bdoctor',C:'cdoctor',D:'ddoctor',E:'edoctor',Youth:'ydoctor'};
const healthCare=(team='A')=>Math.max(.5,1-(G.fac.medical-1)*.04-staffPower(DOCTOR[team])*.03);
// one set of odds for every club. Only your medical centre, doctor and training change yours.
const DAY_ILL=.0009,DAY_HURT=.0005,MATCH_RISK=.011;
const matchRisk=(p,care=1)=>MATCH_RISK*care*(1.6-(p.fit??100)/100*.6);
function dayTrouble(p,i,care=1,hard=1){
 const r=Math.random(),ill=DAY_ILL*care,hurt=DAY_HURT*hard*care*(2-(p.fit??100)/100);
 if(r<ill)fallOut(p,true,false,i);else if(r<ill+hurt)fallOut(p,false,false,i);
}
function healthDay(){
 const strain=new Map(trainingToday().map(([p,,s])=>[p,s?.strain??1]));
 const youth=G.clubs[0].youth||[],mineRes=myResIds();
 for(const p of new Set(ownPlayers())){
  if(p.out){if(!isOut(p))comeBack(p);continue;}
  // the news needs to know which of your teams he plays for
  const r2=mineRes.find(i=>G.clubs[i].players.includes(p))??(youth.includes(p)?mineRes[0]:undefined);
  dayTrouble(p,r2??0,healthCare(G.squad.includes(p)?'A':youth.includes(p)?'Youth':(resKind(r2)||'b').toUpperCase()),strain.get(p)??1);
 }
 // every other club, juniors included
 G.clubs.forEach((c,i)=>{
  if(!i||mineRes.includes(i)||c.gone||!c.players)return;
  for(const p of[...c.players,...c.youth||[]]){
   if(p.out){if(!isOut(p))delete p.out;continue;}
   dayTrouble(p,i);
  }
 });
}
// the matches of the round you do not play in: the same risk for those who are dressed.
// The opponent's men were already at risk in your match.
function roundHurt(opp){
 G.clubs.forEach((c,i)=>{
  if(!i||i===opp||c.gone||!c.players)return;
  const k=resKind(i),dressed=(k?matchLineup(k):buildLines(clubFit(i))).filter(Boolean);
  for(const p of dressed){
   if(isOut(p)||k&&(G.squad.includes(p)||(G.clubs[0].youth||[]).includes(p)))continue;
   if(Math.random()<matchRisk(p,k?healthCare(k.toUpperCase()):1))fallOut(p,Math.random()<.2,true,i);
  }
 });
}
