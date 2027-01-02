// ---- the statistics of your teams' matches, kept so that a result in the fixtures opens them again ----
// The statistics window is drawn from the match on the floor, or from one kept here. A match that was played
// out keeps the figures it ended with; one that was only worked out gets figures that fit its result.
let kept=null;
const onBoard=()=>kept||{names,tally,events,assists,score,marks,msg,shootout,played,over:state==='over',home:atHome};
const KEPT=['poss','shots','on','blocked','saves','fouls','pim','pp'],KEPT_EVENTS={G:'Goal: ',P:'Penalty: ',D:'Double penalty: '};
// one decimal is enough for the seconds of possession, the rest are whole numbers
const packFigures=t=>KEPT.flatMap(k=>t[k].map(v=>Math.round(v*10)/10));
const openFigures=a=>Object.fromEntries(KEPT.map((k,i)=>[k,[a[2*i],a[2*i+1]]]));
// an event is [side, kind, player, second, assist, PP or SH, own goal, into an empty net]; what is missing at the end is left out
const packEvent=e=>{while(e.length>4&&!e.at(-1))e.pop();return e;};
const eventKind=e=>Object.keys(KEPT_EVENTS).find(k=>e.text.startsWith(KEPT_EVENTS[k]));
// the match on the floor, packed small because it is saved with the career
function keepMatch(){
 const upTo=n=>events.slice(0,n).filter(eventKind).length;
 return{n:[...names],s:[...score],h:atHome?1:0,m:msg,w:shootout?1:0,c:periodParts().length,...(shootout?{p:shootout.list.map(x=>[x.t,x.name,x.scored?1:0])}:{}),
  e:events.filter(eventKind).map(e=>{const k=eventKind(e);return packEvent([e.t,k,e.text.slice(KEPT_EVENTS[k].length),e.sec,e.assist||0,e.man||0,e.og?1:0,e.en?1:0]);}),
  k:marks.map(m=>[upTo(m.events),...m.score,...packFigures(m.tally)]),f:packFigures(tally)};
}
function openMatch(r){
 const list=r.e.map(([t,k,n,sec,assist,man,og,en])=>({t,text:KEPT_EVENTS[k]+n,sec,...(assist?{assist}:{}),...(man?{man}:{}),...(og?{og:true}:{}),...(en?{en:true}:{})})),helped=l=>l.filter(e=>e.assist);
 return{names:r.n,score:r.s,home:!!r.h,msg:r.m,shootout:r.p?{list:r.p.map(([t,name,s])=>({t,name,scored:!!s}))}:!!r.w,over:true,parts:r.c,verdicts:r.v,events:list,assists:helped(list).map(e=>({t:e.t,name:e.assist})),tally:openFigures(r.f),
  marks:r.k.map(([n,a,b,...f])=>({events:n,assists:helped(list.slice(0,n)).length,score:[a,b],tally:openFigures(f)}))};
}
// ---- a match that was only worked out ----
const labelOf=p=>p.num?tagName(p):p.name;
// somewhere between -1 and 1, mostly near the middle
const bell=()=>(Math.random()+Math.random()+Math.random())/1.5-1;
// the shots of a shootout that side "won" wins: each side its number of shots, then one each until it is decided
function inventShootout(won,takers,shots){
 for(let again=0;again<300;again++){
  const list=[],tries=[0,0],goals=[0,0];let t=rnd(2);
  while(list.length<40){
   const scored=Math.random()<.31;list.push([t,labelOf(takers[t][tries[t]%takers[t].length]),scored?1:0]);tries[t]++;if(scored)goals[t]++;t=1-t;
   const left=s=>Math.max(0,shots-tries[s]),w=goals[0]>goals[1]+left(1)?0:goals[1]>goals[0]+left(0)?1:-1;
   if(w>=0&&(tries[0]===tries[1]||Math.min(...tries)<shots)){if(w===won)return list;break;}
  }
 }
}
// the five who go in a shootout that is only worked out
const bestTakers=list=>list.filter(p=>p&&!p.gk).sort((a,b)=>penSkill(b)-penSkill(a)).slice(0,5);
// seen: for both sides who scored, who set it up and who was sent off, as drawn in results.js
function inventMatch({names,home,x,y,ot,seen,minutes=20,extra=5}){
 const part=minutes/20,len=minutes*60,end=3*len,how=otKind(ot),won=x>y?0:1,goals=[x,y],late=how==='OT'||how==='SO'&&extra>0;
 // the deciding penalty shot counts in the score and nowhere else
 if(how==='SO')goals[won]--;
 // rather more than one penalty in four costs a goal
 const off=seen.flatMap((s,t)=>s.fouls.map(([p,min])=>({t,k:min>2?'D':'P',n:labelOf(p),at:10+rnd(end-60),hit:Math.random()<.28}))),list=[...off];
 goals.forEach((n,t)=>{for(let i=0;i<n;i++){
  const[p,helper]=seen[t].goals[i]||[],last=how==='OT'&&t===won&&i===n-1;
  const box=last?null:off.find(f=>f.t!==t&&f.hit);if(box)box.hit=false;
  list.push({t,k:'G',n:p?labelOf(p):names[t],at:last?end+8+rnd(Math.max(60,extra*60-20)):box?Math.min(end-3,box.at+8+rnd(100)):15+rnd(end-20),a:helper?labelOf(helper):0,m:box?'PP':0});
 }});
 list.sort((a,b)=>a.at-b.at);
 // in the last two minutes a side one or two goals behind plays without its goalkeeper, as on the floor. (Nothing is
 // drawn for it: the rest of a match told again from its seed must stay as it was)
 const stand=[0,0];
 for(const e of list)if(e.k==='G'){
  const lead=stand[e.t]-stand[1-e.t];stand[e.t]++;
  if(e.at<end-120||e.at>=end||!lead||Math.abs(lead)>2)continue;
  if(lead>0)e.en=1;else if(!e.m)e.m='PP';
 }
 const parts=late?4:3,partOf=e=>e.at>=end?3:Math.floor(e.at/len),spread=n=>{const l=Array(parts).fill(0);for(let i=0;i<n;i++)l[rnd(3)]++;return l;};
 const perPart=mean=>{const l=spread(poisson(mean*part));if(late)l[3]=poisson(mean/12);return l;};
 // the side that wins has a little more of the ball and keeps the other goalkeeper busier
 const lean=goals[0]-goals[1],rule=clamp(lean*1.1+bell()*8,-15,15);
 const saves=[0,1].map(t=>{const l=spread(Math.max(2,Math.round((12.2+bell()*6+(t?lean:-lean)*.6)*part)));if(late)l[3]=poisson(1);return l;});
 const[blocked,wide,small]=[4.9,4.1,1.2].map(mean=>[perPart(mean),perPart(mean)]);
 const sum=Object.fromEntries(KEPT.map(k=>[k,[0,0]])),marks=[],count=[0,0];let told=0;
 for(let p=0;p<parts;p++){
  const here=list.filter(e=>partOf(e)===p),of=(t,test)=>here.filter(e=>e.t===t&&test(e)).length,share=clamp(50+rule+bell()*7,25,75),secs=p<3?len*.68:extra*40;
  told+=here.length;
  for(const t of[0,1]){
   const g=of(t,e=>e.k==='G'),on=g+saves[1-t][p];count[t]+=g;
   sum.poss[t]+=secs*(t?100-share:share)/100;sum.on[t]+=on;sum.blocked[t]+=blocked[t][p];sum.shots[t]+=on+blocked[t][p]+wide[t][p];sum.saves[t]+=saves[t][p];
   sum.fouls[t]+=small[t][p]+of(t,e=>e.k!=='G');sum.pim[t]+=of(t,e=>e.k==='P')*2+of(t,e=>e.k==='D')*4;sum.pp[t]+=of(t,e=>e.m==='PP');
  }
  // a golden goal ends the match before the whistle
  if(p<3||how==='SO')marks.push([told,...count,...packFigures(sum)]);
 }
 const p=how==='SO'&&seen.every(s=>s.takers?.length)?inventShootout(won,seen.map(s=>s.takers),seen[0].shots||(extra===10?5:3)):null;
 return{...(p?{p}:{}),n:names,s:[x,y],h:home?1:0,m:how?`${names[won]} win ${how==='SO'?'on penalty shots':'in overtime'}`:'Full time',w:how==='SO'?1:0,c:parts,
  e:list.map(e=>packEvent([e.t,e.k,e.n,e.at,e.a||0,e.m||0,0,e.en||0])),k:marks,f:packFigures(sum)};
}
// your reserve team's match in a league that is only worked out; seen is for the home side, then the away side
function tellReserve(kind,a,b,x,y,end,seen){
 const me=resIndex(kind),home=a===me,tier=tierOf(me);
 if(otKind(end)==='SO')seen.forEach((s,k)=>s.takers=bestTakers(turnout(k?b:a)));
 return inventMatch({names:[me,home?b:a].map(i=>G.clubs[i].name),home,x:home?x:y,y:home?y:x,ot:end,seen:home?seen:[seen[1],seen[0]],minutes:leagueMinutes(tier),extra:OVERTIME[leagueRules(tier)].minutes});
}
// a match of your juniors, with the players both sides have that day
function tellJuniors(kind,opp,home,{x,y,ot},extra=OVERTIME[jrRules(kind)].minutes){
 // (two of your own junior sides may meet: then both are named by their letter and play as you picked them)
 const other=yDerby(kind,opp);
 const seen=[matchLineup(kind),other?matchLineup(other):buildLines(G.clubs[opp].youth||[])].map((l,t)=>{const list=l.slice(0,GK1+1).filter(Boolean);return{goals:drawGoals(list,t?y:x),fouls:drawPenalties(list),takers:bestTakers(list)};});
 return inventMatch({names:[other?G.clubs[jIndex(kind)].name:G.clubs[0].name,G.clubs[opp].name],home,x,y,ot,seen,extra,minutes:jrMinutes(kind)});
}
// puts it with the result in the list of the reserve team, and of the other one when two of yours met
function keepReserve(a,b,st){
 for(const i of[a,b])if(resKind(i))G.clubs[i].games.at(-1).st=st;
}
// ---- the other clubs' matches, in all leagues, play-offs and the cup ----
// They are only worked out and there are thousands of them, so little is written down: who scored, who passed and
// who was sent off, three letters a player, and a seed. The other figures come out of the seed, the same every time
const CODES=36**3,codeOf=p=>p?(p.id%CODES).toString(36).padStart(3,'0'):'---';
function briefMatch(seen,minutes,extra){
 const side=s=>s.goals.map(([p,q])=>codeOf(p)+codeOf(q)).join('')+'.'+s.fouls.map(([p,min])=>codeOf(p)+min).join('');
 return rnd(CODES).toString(36).padStart(3,'0')+(minutes<20?'q':'t')+extra.toString(36)+'.'+seen.map(side).join('.');
}
// written at the home club's entry of the game just logged
const keepBrief=(a,seen,minutes,extra)=>{const g=G.clubs[a].games?.at(-1);if(!g)return;g.k=briefMatch(seen,minutes,extra);
 // after a shootout also how many shots each side had, and the men who took them
 if(otKind(g.ot)==='SO')g.k+='.'+(extra===10||minutes<20&&/^Czech Cup/.test(g.label||'')?5:3)+[a,g.opp].map(i=>bestTakers(turnout(i)).map(codeOf).join('')).join('_');};
// who scores and who is sent off in a match that does not count in the league's statistics
// a play-off match of two other junior sides, written down just as briefly
function jrBrief(a,b,x,y,ot){
 const shot=ot==='SO'?1:0,lists=[a,b].map(i=>buildLines(G.clubs[i].youth||[]).slice(0,GK1+1).filter(Boolean));
 const k=briefMatch(lists.map((list,t)=>({goals:drawGoals(list,t?y-(y>x?shot:0):x-(x>y?shot:0)),fouls:drawPenalties(list)})),20,10);
 return shot?k+'.5'+lists.map(l=>bestTakers(l).map(codeOf).join('')).join('_'):k;
}
const drawMatch=(i,goals)=>{const list=turnout(i);return{goals:drawGoals(list,goals),fouls:drawPenalties(list)};};
function openBrief(k,a,b,x,y,ot){
 const[head,...rest]=k.split('.'),cut=(s,n)=>s.match(new RegExp('.{'+n+'}','g'))||[];
 // a junior may have helped out; anyone may have moved to another club since, or be gone
 const all=j=>[...playersOf(j),...(G.clubs[j].youth||[])];
 const man=(c,i)=>{if(c==='---')return null;const id=parseInt(c,36),is=p=>p.id%CODES===id,main=mainOf(i);let p=all(i).find(is)||main>=0&&all(main).find(is);for(let j=0;!p&&j<G.clubs.length;j++)p=all(j).find(is);return p||{name:'Former player'};};
 const seen=[a,b].map((i,t)=>({goals:cut(rest[2*t],6).map(s=>[man(s.slice(0,3),i),man(s.slice(3),i)]),fouls:cut(rest[2*t+1],4).map(s=>[man(s.slice(0,3),i),+s[3]]),...(rest[4]?{shots:+rest[4][0],takers:cut(rest[4].slice(1).split('_')[t]||'',3).map(c=>man(c,i))}:{})}));
 return seeded('match|'+k,()=>inventMatch({names:[a,b].map(i=>G.clubs[i].name),home:true,x,y,ot,seen,minutes:head[3]==='q'?15:20,extra:parseInt(head[4],36)}));
}
// the same game in the list of the other club
function twinGame(i,e){
 const same=(G.clubs[i].games||[]).filter(g=>g.opp===e.opp&&g.home===e.home);
 return(G.clubs[e.opp].games||[]).filter(g=>g.opp===i&&g.home!==e.home)[same.indexOf(e)];
}
// the statistics of a game in the list of club i, whoever played it; null when none were kept
function gameRecord(i,e){
 if(e.st)return e.st;
 // those of your first team stand with its results
 if(!i||!e.opp){
  const opp=i||e.opp,[x,y]=i?[e.y,e.x]:[e.x,e.y],all=(G.results||[]).filter(r=>r.opp===opp&&r.x===x&&r.y===y);
  return(all.find(r=>!e.date||r.date===e.date)||all[0])?.st||null;
 }
 const twin=twinGame(i,e),k=(e.home?e:twin)?.k;if(twin?.st)return twin.st;
 return k?e.home?openBrief(k,i,e.opp,e.x,e.y,e.ot):openBrief(k,e.opp,i,e.y,e.x,e.ot):null;
}
// ---- a result that opens the window ----
const keptRefs=[];
const keptRef=st=>{const at=keptRefs.indexOf(st);return at<0?keptRefs.push(st)-1:at;};
// r is the result from one team's side, m says who met whom: {me, opp, home}, and game its place in that club's list.
// Green for a win and red for a defeat, or plain where neither side is the one being read about
function scoreButton(r,m,plain){
 // matches played before statistics were kept have none: the window then says so
 const data=r.st?`data-stat="${keptRef(r.st)}"`:m.game?`data-game="${m.game}"`:`data-nostat="${esc([m.me,m.opp,m.home?1:0,r.x,r.y,otKind(r.ot)].join('|'))}"`;
 return`<button class="res ${plain?'':r.x>r.y?'w':r.x<r.y?'l':'d'}" ${data} title="Match statistics" aria-haspopup="dialog">${r.x}:${r.y}${otMark(otKind(r.ot))}</button>`;
}
function showKept(d){
 const box=$('report');let body,none=d.nostat,st=d.stat===undefined?null:keptRefs[+d.stat];
 if(d.game){
  const[i,n]=d.game.split('|').map(Number),e=G.clubs[i].games[n];st=gameRecord(i,e);
  if(!st)none=[G.clubs[i].name,G.clubs[e.opp].name,e.home?1:0,e.x,e.y,otKind(e.ot)].join('|');
 }
 if(none){
  const[me,opp,home,x,y,ot]=none.split('|'),club=n=>`<div>${crest(n,48)}<b>${esc(n)}</b></div>`,at=+home;
  kept={none:true};
  body=`<h2>Match statistics</h2><div class="final">${club(at?me:opp)}<strong>${at?x:y} – ${at?y:x}${otMark(ot)}</strong>${club(at?opp:me)}</div><p class="scorers"><small>The statistics of this match were not saved. From now on they are saved for every match of every team.</small></p>`;
 }else{kept=openMatch(st);body=doctorNote()+matchReport();}
 box.classList.remove('closed');box.classList.add('quick');box.innerHTML=reportWindow(body,'Match statistics');
 box.querySelector?.('.close')?.focus({preventScroll:true});
}
