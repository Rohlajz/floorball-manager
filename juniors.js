// The junior (U19) competitions as Český florbal runs them: a qualification (groups, then a
// knockout) for the twelve places in the CE liga juniorů, two groups of the 1. liga juniorů for
// the others, then a shared play-off. After the season the last four sides of each 1. liga group go down to the
// 2. liga, and the best sides of the 2. liga take their places (jrmoves.js).
const JR_ROUNDS=22;
// qualification match days: six in the groups, then two in the knockout
const JR_QG=6,JR_Q=8;
const jrQ=()=>G.jr?.quali?JR_Q:0;
const jrRounds=()=>JR_ROUNDS+jrQ();
const jrDrawn=()=>!!G.jr.groups.CE;
// The juniors have a calendar of their own. As in 2026/2027, the qualification opens on the second
// Saturday of September (the 12th): three weekends of group matches, then the knockout weekend at
// the start of October. The league follows from the next weekend, two rounds a weekend with free
// weekends between, and the play-off starts at the end of February.
const jrFirstDay=()=>saturdayFrom(Date.UTC(seasonStartYear(),8,8));
const JR_QDAYS=[0,1,7,8,14,15,21,22];
// weekends of the league, counted from its first one
const JR_WEEKENDS=[0,1,3,5,7,8,9,13,14,16,18];
function jrDate(n){
 if(n<jrQ())return jrFirstDay()+JR_QDAYS[n]*DAY;
 const k=n-jrQ();return jrFirstDay()+(4+JR_WEEKENDS[k>>1])*WEEK+(k&1)*DAY;
}
const jrPoDate=d=>jrFirstDay()+(24+(d>>1))*WEEK+(d&1)*DAY;
const JR_GROUPS={
 CE:{name:'CE liga juniorů',teams:'Tatran Střešovice;Bulldogs Brno;ACEMA Sparta Praha;1. SC Vítkovice;FbŠ Florbal Bohemians;FAT PIPE Florbal Chodov;Florbal MB;BLACK ANGELS;Sokol Brno I Gullivers;FBC Ostrava;Kanonýři Kladno;Panthers Praha'},
 A:{name:'1. liga juniorů A',teams:'TJ Sokol Královské Vinohrady;FBŠ Slavia Plzeň;FbC Plzeň;Wizards Praha 10;FBC Liberec;FBC Česká Lípa;GMS Florbal Chomutov;Florbal Ústí;FBC Došwich Milevsko;FBC Štíři České Budějovice;Floorball Club Falcon;SK Slavia Praha Florbal'},
 B:{name:'1. liga juniorů B',teams:'Hattrick Brno;Torpedo Havířov;Zlín Lions;FBS Olomouc;BA Sokoli Pardubice;Florbal Primátor Náchod;Florbal Respect Hradec Králové;TJ Znojmo;FBC Přerov;FBC Vikings Kopřivnice;FBC Intevo Třinec;Hornets Brno'}
};
// How strong each junior side is follows its junior league, not its men's team, so that the groups stay
// close. These six lead the CE liga.
const JR_STRONG=['ACEMA Sparta Praha','FAT PIPE Florbal Chodov','Florbal MB','Tatran Střešovice','Kanonýři Kladno','FbŠ Florbal Bohemians'];
function youthBase(i){
 const c=G.clubs[i],listed=k=>JR_GROUPS[k].teams.split(';').includes(c.name);
 // a side that came up from a regional league stays about as good as it was when it won it
 if(c.jrUp)return c.jrUp;
 if(listed('CE'))return JR_STRONG.includes(c.name)?56:52;
 // a little of the men's strength still shows
 const lean=clamp(Math.round(((c.level||50)-50)/10),-2,2);
 return(listed('A')||listed('B')?47:40)+lean;
}
// move a club's juniors so that its best six come out at the level its league calls for; your own
// players are only ever raised, and only once
function balanceYouth(own){
 // (your B and C juniors are kept with other clubs' entries, but they are yours: as good as you make them)
 const mine=new Set(jrlSides(0).map(s=>reserveName(G.clubs[0].name,s.x)));
 G.clubs.forEach((c,i)=>{
  if((!i&&!own)||!c.youth?.length||i&&mine.has(c.name))return;
  const lean=()=>rnd(3)-1,target=youthBase(i)+(fixedStart?seeded('junior|'+G.clubs[i].name,lean):i?lean():0);
  for(let pass=0;pass<2;pass++){
   const d=Math.round(target-youthStrength(c));
   if(!d||(!i&&d<0&&!fixedStart))break;
   for(const p of c.youth){
    for(const k of[...SKILLS,...(p.gk?['gkp']:[])])p[k]=clamp(p[k]+d,20,95);
    p.pot=Math.max(rating(p),Math.min(95,p.pot+d));
   }
  }
 });
}
// A youth team is at least three points weaker than its club's main team, measured by the best fifteen
// skaters and goalkeeper of each. Bohemians are the exception: their juniors lead the CE liga.
const YOUTH_GAP=3,YOUTH_FREE=['FbŠ Florbal Bohemians'];
function bestAverage(list){
 const top=(gk,n)=>list.filter(p=>!!p.gk===gk).map(rating).sort((a,b)=>b-a).slice(0,n),l=[...top(false,15),...top(true,1)];
 return l.reduce((s,r)=>s+r,0)/(l.length||1);
}
function capYouth(i){
 const c=G.clubs[i],men=i?c.players:G.squad;
 // (not the juniors of a small club that have come up to the national leagues: they are better than its men; and
 // not your own B and C juniors, whose squads are kept with your men's B and C teams)
 if(c.gone||c.jrUp||!c.youth?.length||!men?.length||YOUTH_FREE.includes(c.name)||jrlOwnSide(i))return;
 for(let n=0;n<3;n++){
  const over=Math.ceil(bestAverage(c.youth)-bestAverage(men)+YOUTH_GAP-1e-9);if(over<=0)return;
  for(const p of c.youth)setRating(p,Math.max(15,rating(p)-over),p.pot-over);
 }
}
// your own juniors only at the start of a career: later they are as good as you make them
const capAllYouth=own=>G.clubs.forEach((c,i)=>{if(i||own)capYouth(i);});
const WEST=['Prague','Central Bohemia','South Bohemia','Plzeň','Karlovy Vary','Ústí nad Labem','Liberec'];
let jrView='mine',jrMode=null;

function buildJuniors(){
 // the thirty-six sides, ordered by where they finished last season (the real leagues at first)
 const used=new Set(),listed=[];
 for(const g of Object.values(JR_GROUPS))for(const n of g.teams.split(';'))listed.push(G.clubs.findIndex(c=>c.name===n));
 listed.forEach(i=>{if(i>=0)used.add(i);});
 let ids=listed;
 const rank=G.jr?.rank;
 if(rank&&rank.length===listed.length&&rank.every(i=>G.clubs[i])){ids=[...rank];used.clear();ids.forEach(i=>used.add(i));}
 // your club always plays
 if(!jrlHome()&&!ids.includes(0)){used.delete(ids[ids.length-1]);ids[ids.length-1]=0;used.add(0);}
 // juniors of a regional league take no part in the qualification
 const regional=!!jrlHome();
 if(regional)ids=ids.map(i=>i===0?-1:i);
 // a side that has left the pyramid is replaced by one that has no junior league yet
 let spare=1;
 ids.forEach((i,k)=>{if(i<0){while(used.has(spare))spare++;ids[k]=spare;used.add(spare);}});
 G.clubs.forEach(c=>c.yt={p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0});
 const starting=!G.jrBal;balanceYouth(starting);G.jrBal=1;
 // nine groups of four: one of the nine best in each, the others join the nearest group
 const groups=ids.slice(0,9).map(i=>[i]),km=(a,b)=>journey(placeOf(G.clubs[a]),placeOf(G.clubs[b])).km;
 for(let pot=1;pot<4;pot++){
  const left=ids.slice(pot*9,pot*9+9),open=new Set(groups.keys());
  while(left.length){
   let best=null;
   for(const i of left)for(const g of open){const d=groups[g].reduce((n,o)=>n+km(i,o),0);if(!best||d<best.d)best={i,g,d};}
   groups[best.g].push(best.i);open.delete(best.g);left.splice(left.indexOf(best.i),1);
  }
 }
 const rec={};ids.forEach(i=>rec[i]={p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0});
 G.jr={season:G.season,groups:{},quali:{groups,rec,ties:null},round:0,stage:0,series:[],done:[],champion:null,second:null};
 if(regional)jrlJoin();
 capAllYouth(starting);G.youthCap=1;
}
const jrQualiTable=g=>[...g].sort((a,b)=>byPoints(G.jr.quali.rec[a],G.jr.quali.rec[b]));
const jrLetter=k=>'ABCDEFGHI'[k];
// every match of junior match day n; empty until the draw that decides it has been made
function jrNational(n){
 const jr=G.jr,q=jrQ();
 if(n<q){
  if(n<JR_QG)return jr.quali.groups.flatMap(g=>jrPairs(g,n));
  return(jr.quali.ties||[]).map(t=>n===JR_QG?[t.b,t.a]:[t.a,t.b]);
 }
 return Object.values(jr.groups).flatMap(ids=>jrPairs(ids,n-q));
}
const jrPairsAt=n=>jrNational(n);
const jrLabel=n=>G.jr.reg?'R'+(n+1):n>=jrQ()?'R'+(n-jrQ()+1):n<JR_QG?'Q'+(n+1):'KO'+(n-JR_QG+1);
// a junior result goes into the table (or the knockout tie) it belongs to
function jrEnter(n,a,b,x,y,ot){
 const jr=G.jr;
 if(n<jrQ()&&n>=JR_QG){
  const t=jr.quali.ties.find(t=>t.a===a||t.b===a);
  t.g[n-JR_QG]=t.a===a?[x,y]:[y,x];return;
 }
 const of=i=>n<jrQ()?jr.quali.rec[i]:G.clubs[i].yt;
 for(const[c,f,g]of[[of(a),x,y],[of(b),y,x]]){c.p++;c.gf+=f;c.ga+=g;if(f>g){ot?c.ow++:c.w++;c.pts+=ot?2:3}else{ot?c.ol++:c.l++;c.pts+=ot?1:0}}
}
// the next match day cannot be drawn while your deciding match is still to be played
const jrBlocked=()=>!!G.jr.quali&&youthWaiting()&&(G.jr.round===JR_QG&&!G.jr.quali.ties||G.jr.round===JR_Q&&!jrDrawn());
// the knockout after the groups, and the leagues after the knockout
function jrDraws(){
 const jr=G.jr,q=jr.quali;if(!q||jrDrawn()||youthWaiting())return;
 if(jr.round>=JR_QG&&!q.ties){
  const tables=q.groups.map(jrQualiTable),order=(a,b)=>byPoints(q.rec[a],q.rec[b]);
  const place=k=>tables.map(t=>t[k]).sort(order),first=place(0),runners=place(1),thirds=place(2);
  const seeded=[...first,...runners.slice(0,3)],rest=[...runners.slice(3),...thirds.slice(0,6)],of=i=>q.groups.findIndex(g=>g.includes(i));
  // best meets weakest, from another group where possible
  q.ties=seeded.map(a=>{
   let k=rest.length-1;while(k>=0&&of(rest[k])===of(a))k--;
   const b=rest.splice(k<0?rest.length-1:k,1)[0];return{a,b,g:[],win:null};
  });
  if(q.ties.some(t=>t.a===0||t.b===0))jrNote('Qualification knockout',`Our juniors are through to the knockout: two games against ${G.clubs[q.ties.find(t=>t.a===0||t.b===0).a||q.ties.find(t=>t.a===0||t.b===0).b].name}, goals added together.`);
 }
 if(jr.round>=JR_Q&&q.ties&&q.ties.every(t=>t.g[0]&&t.g[1])){
  for(const t of q.ties){
   const a=t.g[0][0]+t.g[1][0],b=t.g[0][1]+t.g[1][1];
   // level on goals: penalty shots
   if(a===b){t.so=true;t.win=Math.random()<clamp(.5+(youthStrength(G.clubs[t.a])-youthStrength(G.clubs[t.b]))/40,.2,.8)?t.a:t.b;}
   else t.win=a>b?t.a:t.b;
  }
  const ce=q.ties.map(t=>t.win),others=q.groups.flat().filter(i=>!ce.includes(i)).sort((a,b)=>placeOf(G.clubs[a])[0]-placeOf(G.clubs[b])[0]);
  jr.groups={CE:ce,A:others.slice(0,12),B:others.slice(12)};
  if(!jr.reg)jrNote('Qualification is over',`Our juniors will play in the ${JR_GROUPS[jrGroupOf(0)].name} this season.`);
 }
}
const jrNote=(title,text)=>send('staff','Youth coach',title,text,{tab:'Youth',action:'Open youth'});
const jrGroupOf=i=>Object.keys(G.jr.groups).find(k=>G.jr.groups[k].includes(i));
const jrTable=k=>[...G.jr.groups[k]||[]].sort((a,b)=>byPoints(G.clubs[a].yt,G.clubs[b].yt));
// one junior match; drawn games go to overtime
function jrGame(a,b){
 const d=(youthStrength(G.clubs[a])-youthStrength(G.clubs[b]))/4;
 let[x,y]=madeUpScore(d);const ot=x===y;
 if(ot)Math.random()<clamp(.5+d/10,.2,.8)?x++:y++;
 return{x,y,ot};
}
function jrPairs(ids,r){
 const n=ids.length,half=n-1,k=r%half,all=[ids[0],...[...Array(half)].map((_,i)=>ids[1+(i+k)%half])];
 return Array.from({length:n/2},(_,i)=>{const m=[all[i],all[n-1-i]];return((k+i)%2===1)!==(r>=half)?m.reverse():m;});
}
function jrRound(){
 let mine='';
 for(const[a,b]of jrPairsAt(G.jr.round)){
  // your own match may have been played already, or still be a day or two away
  let got=null;
  if(a===0||b===0)got=sideTake('youth',G.jr.round,a||b,a===0,jrDate(G.jr.round));
  if(got==='wait')continue;
  const{x,y,ot}=got?{x:a===0?got.x:got.y,y:a===0?got.y:got.x,ot:got.ot}:a===0||b===0?jrMine(a,b,jrMatchOn(a,b,jrDate(G.jr.round))):jrGame(a,b);
  jrEnter(G.jr.round,a,b,x,y,ot);
  if(a===0||b===0){const r={x:a===0?x:y,y:a===0?y:x,ot};(G.jr.log=G.jr.log||[]).push({round:G.jr.round,...r,st:got?.st||tellJuniors('youth',a||b,a===0,r)});sidePlayed('youth');}
  if(a===0||b===0)jrReport(G.jr.round,a||b,a===0,a===0?x:y,a===0?y:x,ot);
  if(a===0||b===0)mine=`Juniors: ${a===0?x:y}:${a===0?y:x}${ot?' '+otKind(ot):''} against ${G.clubs[a||b].name}.`;
 }
 G.jr.round++;jrDraws();
 if(G.jr.round===jrRounds()&&!youthWaiting())jrNextStage();
 return mine;
}
const jrSeries=(a,b,need,bracket)=>({a,b,wa:0,wb:0,need,bracket});
const jrOver=s=>s.wa===s.need||s.wb===s.need;
const jrWin=s=>s.wa===s.need?s.a:s.b;
const jrLose=s=>s.wa===s.need?s.b:s.a;
const JR_STAGES=['','1st round','Round of 16','Quarterfinal','Semifinal','Final'];
// the two brackets: how many series each round holds
const JR_PARTS={title:{name:'Play-off',slots:[0,8,8,4,2,1]},B:{name:'Play-off for the 1. liga winner',slots:[0,0,0,4,2,1]}};
// best placed first: by CE liga position, then 1. liga position and points
function jrSeed(i){
 const k=jrGroupOf(i),place=jrTable(k).indexOf(i);
 return(k==='CE'?0:100)+place*2-G.clubs[i].yt.pts/1000;
}
const jrSorted=ids=>[...ids].sort((a,b)=>jrSeed(a)-jrSeed(b));
// best meets worst
const jrSeeded=(ids,need,bracket)=>{const s=jrSorted(ids);return s.slice(0,s.length/2).map((a,i)=>jrSeries(a,s[s.length-1-i],need,bracket));};
function jrNextStage(){
 const jr=G.jr,last=jr.series,main=last.filter(s=>s.bracket==='title'),other=last.filter(s=>s.bracket==='B');
 // the play-off day on which the next stage begins
 const start=last.length?(last[0].start||0)+Math.max(...last.map(s=>s.wa+s.wb)):0;
 if(last.length)jr.done.push({stage:jr.stage,series:last});
 jr.stage++;
 if(jr.stage===1){
  // this season's order seeds next season's qualification
  const at=jrTable('A'),bt=jrTable('B');
  jr.rank=[...jrTable('CE'),...at.flatMap((i,k)=>[i,bt[k]])];
  // CE 9th–12th, then the group winners and the better runner-up choose; each takes the weakest left
  const ce=jrTable('CE'),a=jrTable('A'),b=jrTable('B'),pts=i=>G.clubs[i].yt.pts,best=ids=>[...ids].sort((x,y)=>pts(y)-pts(x));
  const pickers=[...ce.slice(8),...best([a[0],b[0]]),best([a[1],b[1]])[0]];
  const pool=jrSorted([...a.slice(0,6),...b.slice(0,6)]);
  jr.series=[];
  for(const p of pickers){
   const at=pool.indexOf(p);if(p!==undefined&&!ce.includes(p)&&at<0)continue;
   if(at>=0)pool.splice(at,1);
   jr.series.push(jrSeries(p,pool.pop(),2,'title'));
  }
  while(pool.length>1)jr.series.push(jrSeries(pool.shift(),pool.pop(),2,'title'));
 }else if(jr.stage===2){
  const top=jrTable('CE').slice(0,8),winners=jrSorted(main.map(jrWin));
  jr.series=top.map((a,i)=>jrSeries(a,winners[7-i],2,'title'));
 }else if(jr.stage===3){
  jr.series=[...jrSeeded(main.map(jrWin),2,'title'),...jrSeeded(main.map(jrLose),2,'B')];
 }else if(jr.stage<=5){
  jr.series=[...jrSeeded(main.map(jrWin),3,'title'),...jrSeeded(other.map(jrWin),3,'B')];
 }else{
  jr.champion=jrWin(main[0]);jr.second=jrWin(other[0]);jr.series=[];
 }
 jr.series.forEach(s=>s.start=start);
}
// one play-off match day: every open series plays a game
function jrDay(){
 let mine='';
 for(const s of G.jr.series){
  if(jrOver(s))continue;
  const{x,y,ot}=s.a===0||s.b===0?jrMine(s.a,s.b,jrMatchOn(s.a,s.b,jrPoDate((s.start||0)+s.wa+s.wb))):jrGame(s.a,s.b);x>y?s.wa++:s.wb++;
  // the result stays with the series, and for a match of others who scored in it
  (s.g=s.g||[]).push(s.a===0||s.b===0?[x,y,ot]:[x,y,ot?Math.random()<.35?'SO':'OT':0]);if(s.a&&s.b)s.g.at(-1).push(jrBrief(s.a,s.b,...s.g.at(-1)));
  if(s.a===0||s.b===0){(G.jr.log=G.jr.log||[]).push({po:true,date:jrPoDate((s.start||0)+s.wa+s.wb-1),opp:s.a||s.b,home:s.a===0,x:s.a===0?x:y,y:s.a===0?y:x,ot,st:tellJuniors('youth',s.a||s.b,s.a===0,{x:s.a===0?x:y,y:s.a===0?y:x,ot},10)});sidePlayed('youth');}
  if(s.a===0||s.b===0)jrReport(null,s.a||s.b,s.a===0,s.a===0?x:y,s.a===0?y:x,ot,s);
  if(s.a===0||s.b===0)mine=`Juniors play-off: ${s.a===0?x:y}:${s.a===0?y:x}${ot?' '+otKind(ot):''} against ${G.clubs[s.a||s.b].name}.`;
 }
 if(G.jr.series.every(jrOver)){jrNextStage();if(G.jr.champion!==null)headline('Youth team',`Junior champions: ${G.clubs[G.jr.champion].name}.`,[]);}
 return mine;
}
// the media write about every match of your juniors; n is the match day, s a play-off series
function jrReport(n,opp,home,x,y,ot,s){
 const me=`${G.clubs[0].name} U19`,reg=G.jr.reg,q=!reg&&n!==null&&n<jrQ(),knock=q&&n>=JR_QG;
 const comp=s?'Junior play-off':knock?'Qualification knockout':q?'Qualification':reg?jrlName(reg.k):JR_GROUPS[jrGroupOf(0)].name;
 let stands='';
 if(s){const mine=s.a===0?s.wa:s.wb,theirs=s.a===0?s.wb:s.wa;stands=`The series stands ${mine}:${theirs}.`;}
 else if(knock){
  const t=G.jr.quali.ties.find(t=>t.a===0||t.b===0),sum=t.g.filter(Boolean).reduce((r,g)=>[r[0]+g[0],r[1]+g[1]],[0,0]);
  stands=`Goals over the two games: ${t.a===0?sum[0]:sum[1]}:${t.a===0?sum[1]:sum[0]}.`;
 }else if(reg){
  const me=reg.ids.indexOf(0),r=G.jrl.leagues[reg.k].rec[me];
  stands=`${G.clubs[0].name} U19 are ${jrlTable().indexOf(me)+1}. in the table with ${r.pts} points from ${r.p} games.`;
 }else{
  const list=q?jrQualiTable(G.jr.quali.groups.find(g=>g.includes(0))):jrTable(jrGroupOf(0)),r=q?G.jr.quali.rec[0]:G.clubs[0].yt;
  stands=`${me} are ${list.indexOf(0)+1}. in the table with ${r.pts} points from ${r.p} games.`;
 }
 headline('Youth team',`${me} ${x>y?'beat':'lose to'} ${G.clubs[opp].name} U19 ${x}:${y}${otMark(otKind(ot))}`,`Competition: ${comp}.`,[home?'The match was played at home.':'The match was played away.',stands]);
}
// your own match: men who are away with an older team that day are missing
function jrMine(a,b,m){
 jrBusy=jrClash(m);const got=jrGame(a,b);jrBusy={};return got;
}
// plays every junior match day that is over; today's matches are still to come
function jrAdvance(){
 const now=today();
 while(G.jr.round<jrRounds()&&jrDate(G.jr.round)<now){
  jrDraws();
  if(jrBlocked()){sidePass(now,['youth']);if(jrBlocked())break;continue;}
  jrRound();
 }
 if(G.jr.round>=jrRounds()&&!G.jr.stage&&!youthWaiting()){jrDraws();jrNextStage();}
 while(G.jr.stage&&G.jr.champion===null){
  const s=G.jr.series.find(s=>!jrOver(s));
  if(!s||jrPoDate((s.start||0)+s.wa+s.wb)>=now)break;
  jrDay();
 }
}
// the new season is starting early: whatever the juniors still had to play is played now
function jrFinish(){
 // a regional league of yours is played to its end, however many weekends are left
 if(G.jr.reg)for(let k=0;k<40&&['youth',...yShared()].some(x=>sideMatches(x).some(m=>!m.done));k++)sidePass(Infinity,['youth',...yShared()]);
 while(G.jr.round<jrRounds()){
  jrDraws();const n=G.jr.round;sidePass(Infinity,['youth']);
  if(G.jr.round===n)jrRound();
 }
 sidePass(Infinity,['youth']);jrDraws();
 if(!G.jr.stage)jrNextStage();
 while(G.jr.champion===null)jrDay();
}
// careers saved before these leagues existed catch up
function addJuniors(){
 // a season in which no junior match has been played yet gets the qualification at once
 if(G.jr&&G.jr.season===G.season&&(G.jr.quali||G.jr.round||G.jr.log?.length||youthWaiting())){
  if(!G.jrBal){balanceYouth(true);G.jrBal=1;}
  return;
 }
 buildJuniors();jrAdvance();
}
function jrTeam(i){return`<button class="name" data-uteam="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name} U19</button>`;}
function jrColumns(key){
 const jr=G.jr,built=[...jr.done,...(jr.series.length?[{stage:jr.stage,series:jr.series}]:[])];
 return layoutColumns(JR_PARTS[key].slots.map((slots,st)=>{
  const found=built.find(b=>b.stage===st);
  return{title:JR_STAGES[st],list:found?found.series.filter(s=>s.bracket===key):Array(slots).fill(null)};
 }).filter(c=>c.list.length));
}
// one play-off page: CE liga and both 1. liga groups all play into it
function jrPlayoff(){
 const jr=G.jr,mode=G.poView||'bracket',kind={over:jrOver,winner:jrWin,key:jrSeriesKey};
 return`<div class="card scroll"><h2>Play-off</h2><div class="row">${[['list','List'],['bracket','Bracket']].map(([v,t])=>`<button data-view="${v}" class="${mode===v?'on':''}">${t}</button>`).join('')}</div>
  <p><small>CE liga and both 1. liga groups share this play-off. The teams knocked out in the round of 16 play on for the 1. liga title.</small></p>
  ${jr.champion===null?'':`<p><b>Czech junior champions: ${G.clubs[jr.champion].name}</b><br>1. liga juniorů winners: ${G.clubs[jr.second].name}</p>`}
  ${!jr.stage?`<p><small>The play-offs have not started. The teams will be filled in after ${JR_ROUNDS} league rounds.</small></p>`:''}
  ${Object.keys(JR_PARTS).map(k=>mode==='list'?drawList(JR_PARTS[k].name,jrColumns(k),false,kind):drawBracket(JR_PARTS[k].name,jrColumns(k),false,kind)).join('')}
  ${mode==='list'&&!jr.stage?'<p>No series yet.</p>':''}</div>`;
}
// the same colours as the senior tables: green goes straight to the round of 16, blue plays round 1 first
const JR_KEYS={CE:[['up','1–8: round of 16'],['mid','9–12: 1st round']],A:[['mid','1–6: 1st round']],B:[['mid','1–6: 1st round']]};
const jrZone=(group,k)=>group==='CE'?(k<8?'up':'mid'):k<6?'mid':'';
function jrRecordTable(title,ids,rec,zone){
 return`<div class="card scroll"><h2>${title}</h2><table><tr><th>Team</th><th>P</th><th>W</th><th>OTW</th><th>OTL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${ids.map((i,k)=>{const r=rec(i);return`<tr class="${i===0?'me':''} ${zone(k,i)}"><td class="left">${k+1}. ${jrTeam(i)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.ow}</td><td>${r.ol}</td><td>${r.l}</td><td>${r.gf}:${r.ga}</td><td>${r.pts}</td></tr>`;}).join('')}</table></div>`;
}
// your group first, then the knockout, then the other groups
function jrQualiPage(only){
 const q=G.jr.quali,mine=q.groups.findIndex(g=>g.includes(0));
 const zone=k=>k<2?'up':k===2?'mid':'';
 const group=k=>jrRecordTable(`<span>Qualification</span> · <span>Group</span> ${jrLetter(k)}`,jrQualiTable(q.groups[k]),i=>q.rec[i],zone);
 const tie=t=>{
  const sum=t.g.filter(Boolean).reduce((s,g)=>[s[0]+g[0],s[1]+g[1]],[0,0]);
  return`<tr class="${t.a===0||t.b===0?'me':''}"><td class="left">${jrTeam(t.a)}</td><td>${t.g.some(Boolean)?`<b>${sum[0]}:${sum[1]}</b>${t.so?' <small>PS</small>':''} <small>(${t.g.filter(Boolean).map(g=>g.join(':')).join(', ')})</small>`:'–'}</td><td class="left">${jrTeam(t.b)}</td></tr>`;
 };
 const ties=q.ties?`<div class="card scroll"><h2>Qualification knockout</h2><table>${q.ties.map(tie).join('')}</table><small>${jrDrawn()?'The winners play in the CE liga. PS: decided on penalty shots.':'Two games, goals added together. The twelve winners play in the CE liga.'}</small></div>`:'';
 return`<p><small>36 teams play for 12 places in the CE liga. The first two of each group and the six best third places go to the knockout.</small></p>${mine<0?'':group(mine)}${ties}${only?'':q.groups.map((g,k)=>k===mine?'':group(k)).join('')}`;
}
// only: the Youth page shows just the competition your own juniors play in
function jrCompetition(only){
 const jr=G.jr;
 if(only&&jr.reg)return jrlPage(jr.reg.k[0],jr.reg.k);
 const drawn=jrDrawn(),view=only||jrView==='mine'?jrGroupOf(0)||'CE':jrView;
 let mode=jrMode||(jr.reg?'l'+jr.reg.k[0]:jr.stage?'po':drawn?'table':'q');
 if(mode==='q'&&!jr.quali||only&&(mode==='l2'||mode==='l3'))mode=drawn?'table':'q';
 // the second and third junior leagues are a table and nothing else: no play-off
 if(mode==='l2'||mode==='l3')return jrlPage(mode[1],jrlShown(mode[1]));
 const tabs=`<div class="row">${[...(jr.quali?[['q','Qualification']]:[]),['table','Tables'],['po','Playoff bracket']].map(([v,t])=>`<button data-jrm="${v}" class="${mode===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(mode==='po')return tabs+jrPlayoff();
 const coming=jrCalendar().find(m=>m.date>=today()&&jrOpen(m)),next=coming?jrLine(coming):'',nextCard=next?`<div class="card">${next}</div>`:'';
 if(mode==='q')return tabs+nextCard+jrQualiPage(only);
 if(!drawn)return tabs+nextCard+'<div class="card"><p>The CE liga and 1. liga groups are set after the qualification.</p></div>';
 // (the 1. liga sides that would go down if the season ended now: the last four of each group)
 const low=jrMarks().clubs;
 const groups=`<div class="row sub">${[['CE','CE liga'],['A','1. liga A'],['B','1. liga B']].map(([v,t])=>`<button data-jr="${v}" class="${view===v?'on':''}">${t}</button>`).join('')}</div>`;
 return tabs+(only?'':groups)+nextCard+`<div class="card scroll"><h2>${JR_GROUPS[view].name} <small>round ${Math.max(0,jr.round-jrQ())}/${JR_ROUNDS}</small></h2><table><tr><th>Team</th><th>P</th><th>W</th><th>OTW</th><th>OTL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${jrTable(view).map((i,k)=>{const r=G.clubs[i].yt;return`<tr class="${i===0?'me':''} ${jrZone(view,k)||(low.has(i)?'down':'')}"><td class="left">${k+1}. ${jrTeam(i)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.ow}</td><td>${r.ol}</td><td>${r.l}</td><td>${r.gf}:${r.ga}</td><td>${r.pts}</td></tr>`;}).join('')}</table>
  <small>${JR_KEYS[view].map(([c,t])=>`<i class="key ${c}"></i>${t}`).join(' · ')}${view==='CE'?'. No team of the CE liga is relegated.':' · <i class="key down"></i><span>Goes down to the 2. liga</span>'}</small>
  ${view==='CE'?'':'<p><small><span>After the season the last four teams of each 1. liga group go down to the 2. liga: each to the group nearest to its home that has a free place.</span> <span>If the club\'s B team plays in that group, the B team goes down to the 3. liga; where there is no 3. liga, both play in the same group.</span> <span>The winners of the seven 2. liga groups and the runner-up of the biggest group take their places in the next qualification.</span></small></p>'}</div>`;
}
