// The Czech Cup (Pohár Českého florbalu), after the 2026/27 system of Český florbal.
// A top part of four groups and an open part, then knockout rounds down to the final in Prostějov.
// [name, month, earliest day, weekday]; months from January belong to the second year of the season
const CUP_ROUNDS=[['Group stage, match 1',7,15,6],['Group stage, match 2',7,22,6],['Group stage, match 3',7,29,6],
 ['2nd round',8,2,3],['3rd round',8,9,3],['4th round',8,23,3],['5th round',9,21,3],['Round of 16',10,25,3],
 ['Quarter-final',0,13,3],['Semi-final',1,3,3],['Final',1,22,4]];
const CUP_FINAL=CUP_ROUNDS.length-1;
function cupDate(slot){
 const[,m,d,wd]=CUP_ROUNDS[slot],t=Date.UTC(seasonStartYear()+(m<6?1:0),m,d);
 return t+(wd-new Date(t).getUTCDay()+7)%7*DAY;
}
const cupDates=()=>CUP_ROUNDS.map((_,i)=>cupDate(i));
const shuffled=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const tierOf=i=>divOf(G.clubs[i].div).tier;
// strongest first: by league, then by the squad
const cupRank=list=>{const r=new Map(list.map(i=>[i,clubRating(i)]));return[...list].sort((a,b)=>tierOf(a)-tierOf(b)||r.get(b)-r.get(a));};
// the club from the lower league is at home; in the same league, the weaker one
const cupTie=(a,b)=>{const swap=tierOf(a)===tierOf(b)?clubRating(a)>clubRating(b):tierOf(a)<tierOf(b);return{a:swap?b:a,b:swap?a:b};};
const pairUp=list=>{const s=shuffled(list);return Array.from({length:s.length/2},(_,i)=>cupTie(s[2*i],s[2*i+1]));};
function cupStart(){
 // B teams may not enter; their places go to the best regional clubs
 const ids=G.clubs.map((_,i)=>i),senior=ids.filter(i=>tierOf(i)<=4),entered=senior.filter(i=>!isB(G.clubs[i]));
 if(tierOf(0)>4)entered.splice(entered.indexOf(cupRank(entered)[entered.length-1]),1,0);
 const all=cupRank([...entered,...cupRank(ids.filter(i=>i&&tierOf(i)===5&&G.clubs[i].div!=='REG'&&!isB(G.clubs[i]))).slice(0,senior.length-entered.length)]);
 // six of the best enter late; the other eight of the Superliga play in the top part with eight drawn clubs
 const late=all.slice(0,6),elite=all.slice(6,14),drawn=shuffled(all.filter(i=>tierOf(i)===2||tierOf(i)===3)).slice(0,8);
 const top=shuffled([...elite,...drawn]),open=all.filter(i=>!late.includes(i)&&!top.includes(i));
 const seeded=open.slice(0,-64),first=shuffled(open.slice(-64));
 const groups=[...Array(4)].map((_,g)=>({name:'Top part · group '+'ABCD'[g],top:true,ids:[0,1,2,3].map(k=>top[g*4+k])}))
  .concat([...Array(16)].map((_,g)=>({name:'Open part · group '+(g+1),ids:[0,1,2,3].map(k=>first[g*4+k])})));
 const games=[[[0,1],[2,3]],[[2,0],[1,3]],[[0,3],[1,2]]].map(round=>groups.flatMap((g,n)=>round.map(([x,y])=>({a:g.ids[x],b:g.ids[y],g:n}))));
 G.cup={season:G.season,slot:0,groups,late,seeded,games,champion:null};
}
function cupTable(g){
 const rows=G.cup.groups[g].ids.map(i=>({i,p:0,w:0,gf:0,ga:0,pts:0}));
 for(const round of G.cup.games.slice(0,3))for(const m of round){
  if(m.g!==g||m.x===undefined)continue;
  for(const[id,f,ag]of[[m.a,m.x,m.y],[m.b,m.y,m.x]]){const r=rows.find(r=>r.i===id);r.p++;r.gf+=f;r.ga+=ag;if(f>ag){r.w++;r.pts+=m.ot?2:3;}else if(m.ot)r.pts++;}
 }
 return rows.sort(byPoints);
}
const cupWinner=m=>m.x>m.y?m.a:m.b;
// the ties of the next round, drawn from how things stand
function cupDraw(slot){
 const c=G.cup,won=()=>c.games[slot-1].map(cupWinner),places=(top,...ranks)=>c.groups.flatMap((g,n)=>!!g.top===top?ranks.map(r=>cupTable(n)[r].i):[]);
 if(slot===3){
  // 32 from the open groups join the seeded clubs; the strongest get a free round so that 40 remain, however many clubs entered
  const field=cupRank([...places(false,0,1),...c.seeded]);return pairUp(field.slice(field.length-2*Math.max(0,field.length-40)));
 }
 if(slot===4){
  const played=c.games[3].flatMap(m=>[m.a,m.b]),byes=[...places(false,0,1),...c.seeded].filter(i=>!played.includes(i));
  return pairUp([...won(),...byes]);
 }
 if(slot===5)return pairUp([...won(),...places(true,2,3)]);
 if(slot===6)return pairUp([...won(),...places(true,1),...c.late]);
 if(slot===7){const first=shuffled(places(true,0)),rest=shuffled(won());return[...first.map((i,k)=>cupTie(i,rest[k])),...pairUp(rest.slice(4))];}
 return pairUp(won());
}
function cupPlay(m,slot,x,y,ot){
 Object.assign(m,{x,y,ot});
 logGame(m.a,m.b,x,y,ot,'Czech Cup · '+CUP_ROUNDS[slot][0],cupDate(slot));
}
// the open groups and the 2nd and 3rd rounds are played over 3 × 15 minutes, everything else over 3 × 20
const cupMinutes=(m,slot)=>slot>=5||(m.g!==undefined&&G.cup.groups[m.g].top)?20:15;
const cupRules=(m,slot)=>slot>=3?'cup':G.cup.groups[m.g].top?'cupTop':'cupOpen';
function cupSimulate(m,slot){
 const d=(clubRating(m.a)-clubRating(m.b))/5,len=cupMinutes(m,slot)/20;
 let x=poisson(clamp(6+d,1,13)*len),y=poisson(clamp(6-d,1,13)*len);
 const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 cupPlay(m,slot,x,y,ot);
}
// finishes the round in hand and draws the next one
function cupResolve(){
 const c=G.cup,slot=c.slot;
 for(const m of c.games[slot])if(m.x===undefined)cupSimulate(m,slot);
 c.slot++;
 if(slot===CUP_FINAL){
  if(!c.games[slot][0])return;
  c.champion=cupWinner(c.games[slot][0]);
  headline('Czech Cup',`${G.clubs[c.champion].name} win the Czech Cup`,`The final in Prostějov finished ${c.games[slot][0].x}:${c.games[slot][0].y}${otMark(otKind(c.games[slot][0].ot))}`,
   [`${G.clubs[c.games[slot][0].a].name} played ${G.clubs[c.games[slot][0].b].name} in the final.`,'The cup holders are the pride of their town tonight.']);
  return;
 }
 if(c.slot>=3){
  c.games[c.slot]=cupDraw(c.slot);
  // the final is on neutral ground
  if(c.slot===CUP_FINAL&&c.games[c.slot][0])c.games[c.slot][0].neutral=true;
  const mine=c.games[c.slot].find(m=>m.a===0||m.b===0);
  if(mine){const o=G.clubs[mine.a||mine.b];send('match','Český florbal',`Czech Cup draw: ${o.name}`,`Our opponent in the ${CUP_ROUNDS[c.slot][0].toLowerCase()} is ${o.name} (${divOf(o.div).name}). The match is on ${dayLong(cupDate(c.slot))}, ${mine.neutral?'in Prostějov':mine.a===0?'at home':'away'}.`,{tab:'Leagues',action:'Open leagues'});}
 }
}
// rounds whose day has gone by are played
function cupCatchUp(){const c=G.cup;while(c&&c.season===G.season&&c.slot<=CUP_FINAL&&cupDate(c.slot)<today())cupResolve();}
function cupEnsure(){
 // a cup not yet started that still has B teams in it is drawn again
 const redraw=c=>c.slot===0&&c.games[0].every(m=>m.x===undefined)&&[...c.groups.flatMap(g=>g.ids),...c.seeded,...c.late].some(i=>isB(G.clubs[i]));
 if(G.cup&&G.cup.season===G.season&&!redraw(G.cup))return;
 initInbox();cupStart();
 // a career already under way has its earlier rounds played at once
 cupCatchUp();
 const late=G.cup.late.includes(0);
 send('match','Český florbal','The Czech Cup is drawn',`${isB(G.clubs[0])?'B teams may not play in the Czech Cup.':late?'As one of the leading clubs we enter in the 5th round.':G.cup.groups.some(g=>g.ids.includes(0))?'We start in the group stage.':'We enter in the 2nd round.'} You find the cup under Leagues, above the Superliga.${G.cup.slot?' The rounds before today have already been played.':''}`,{tab:'Leagues',action:'Open leagues'});
 save();
}
// your next cup match, if it is already known
function cupMine(){
 const c=G.cup;if(!c||c.season!==G.season||c.slot>CUP_FINAL)return null;
 const m=c.games[c.slot]?.find(m=>(m.a===0||m.b===0)&&m.x===undefined);
 return m?{m,slot:c.slot,date:cupDate(c.slot),label:CUP_ROUNDS[c.slot][0],opp:m.a||m.b,home:m.neutral?true:m.a===0,neutral:!!m.neutral}:null;
}
function cupSettle(next,x,y,ot){
 const{m,slot}=next.cup,home=m.a===0;
 cupPlay(m,slot,home?x:y,home?y:x,ot);
 cupResolve();
}
// green: through for certain. In a group that is a place nobody can take any more: the first two of an open
// group, or the winner of a top part group, who goes straight to the round of 16
function cupThrough(n){
 const rows=cupTable(n),places=G.cup.groups[n].top?1:2;
 if(rows.every(r=>r.p===3))return new Set(rows.slice(0,places).map(r=>r.i));
 return new Set(rows.filter(r=>r.p&&rows.filter(o=>o!==r&&o.pts+3*(3-o.p)>=r.pts).length<places).map(r=>r.i));
}
const cupMark=(through,html,title='Through to the next round')=>through?`<span class="fate up" title="${title}">${html}</span>`:html;
// ---- the cup page ----
let cupShown=null;
// the knockout rounds as a tree, from the chosen round to the final
function cupBracket(from){
 const c=G.cup,size=[18,20,14,12,8,4,2,1],cols=[];
 for(let n=from;n<=CUP_FINAL;n++){
  const games=c.games[n];
  cols.push({title:`${CUP_ROUNDS[n][0]} · ${dayShort(cupDate(n))}`,list:games?games.map(m=>({a:m.a,b:m.b,wa:m.x??'',wb:m.y??'',m})):Array(size[n-3]).fill(null)});
 }
 const kind={green:true,over:s=>s.m.x!==undefined,winner:s=>cupWinner(s.m),name:i=>teamLink(i,i===0?`<b class="mine">${G.clubs[i].name}</b>`:G.clubs[i].name),own:s=>s.a===0||s.b===0};
 return drawBracket('',layoutColumns(cols),false,kind).replace('<h3></h3>','');
}
function cupPage(){
 cupEnsure();
 const c=G.cup,now=Math.min(c.slot,CUP_FINAL),stage=cupShown??(now<3?0:now);
 const name=i=>teamLink(i,i===0?`<b class="mine">${G.clubs[i].name}</b>`:G.clubs[i].name);
 const score=m=>m.x===undefined?'–':`<b>${m.x}:${m.y}${m.ot?' '+otKind(m.ot):''}</b>`;
 const tabs=[[0,'Groups'],...CUP_ROUNDS.map((r,i)=>[i,r[0]]).slice(3)];
 const mine=cupMine();
 const status=c.champion!==null?`Winner: <b>${G.clubs[c.champion].name}</b>`:mine?`Your next cup match: <b>${mine.label}</b> against ${G.clubs[mine.opp].name}, ${dayLong(mine.date)}`
  :c.games.slice(0,c.slot).flat().some(m=>(m.a===0||m.b===0)&&cupWinner(m)!==0&&m.g===undefined)?'You are out of the cup.':'Waiting for the next draw.';
 let body;
 if(stage===0){
  const order=c.groups.map((_,n)=>n).sort((a,b)=>c.groups[b].ids.includes(0)-c.groups[a].ids.includes(0)||a-b);
  body=`<small>Group matches: ${[0,1,2].map(k=>dayShort(cupDate(k))).join(', ')}. Top part: the winners go to the round of 16, second places to the 5th round, the others to the 4th. Open part: the first two go to the 2nd round. Top part matches are 3 × 20 minutes, open part matches 3 × 15.</small>
  <div class="groups">${order.map(n=>`<div><h3>${c.groups[n].name}</h3><table><tr><th class="left">Team</th><th>P</th><th>Goals</th><th>Pts</th></tr>${((through)=>cupTable(n).map((r,k)=>`<tr class="${r.i===0?'me':''} ${c.groups[n].top?['up','mid','risk','risk'][k]:k<2?'up':''}"><td class="left">${k+1}. ${cupMark(through.has(r.i),name(r.i))}</td><td>${r.p}</td><td>${r.gf}:${r.ga}</td><td>${r.pts}</td></tr>`).join(''))(cupThrough(n))}</table></div>`).join('')}</div>
  <div class="row"><small><i class="key"></i>Top part 1st: round of 16 · Open part 1st–2nd: 2nd round · <i class="key mid"></i>Top part 2nd: 5th round · <i class="key risk"></i>Top part 3rd–4th: 4th round</small></div>`;
 }else if(G.cupView==='bracket')body=`<small>From the chosen round to the final in Prostějov.</small>${cupBracket(stage)}`;
 else{
  const games=c.games[stage];
  const sorted=games&&[...games].sort((a,b)=>(b.a===0||b.b===0)-(a.a===0||a.b===0));
  // only the round on show says who came through it
  const side=(m,i)=>cupMark(m.x!==undefined&&cupWinner(m)===i,name(i),stage===CUP_FINAL?'Cup winner':undefined);
  body=`<small>${dayLong(cupDate(stage))}${stage===CUP_FINAL?' · Prostějov':''} · 3 × ${stage>=5?20:15} minutes</small>${sorted?`<table class="ties">${sorted.map(m=>`<tr class="${m.a===0||m.b===0?'me':''}"><td class="left">${side(m,m.a)} <small>${divOf(G.clubs[m.a].div).name}</small></td><td>${score(m)}</td><td class="left">${side(m,m.b)} <small>${divOf(G.clubs[m.b].div).name}</small></td></tr>`).join('')}</table>`:'<p>Not drawn yet.</p>'}`;
 }
 return`<div class="row"><button data-leagues="1">All competitions</button></div><div class="card scroll"><h2>Czech Cup ${seasonStartYear()}/${(seasonStartYear()+1)%100} <small>Pohár Českého florbalu</small></h2><p>${status}</p>
 <div class="row chips">${tabs.map(([i,t])=>`<button data-cupstage="${i}" class="${(stage<3?0:stage)===i?'on':''}">${t}</button>`).join('')}</div>${stage?`<div class="row">${[['table','Table'],['bracket','Bracket']].map(([v,t])=>`<button data-cupview="${v}" class="${(G.cupView||'table')===v?'on':''}">${t}</button>`).join('')}</div>`:''}${body}</div>`;
}
