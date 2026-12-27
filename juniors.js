// The junior (U19) competitions as Český florbal runs them: CE liga juniorů, two groups of the
// 1. liga juniorů, then a shared play-off. No juniors are relegated.
const JR_ROUNDS=22;
const JR_GROUPS={
 CE:{name:'CE liga juniorů',teams:'Tatran Střešovice;Bulldogs Brno;ACEMA Sparta Praha;1. SC Vítkovice;FbŠ Florbal Bohemians;FAT PIPE Florbal Chodov;Florbal MB;BLACK ANGELS;Sokol Brno I Gullivers;FBC Ostrava;Kanonýři Kladno;Panthers Praha'},
 A:{name:'1. liga juniorů A',teams:'TJ Sokol Královské Vinohrady;FBŠ Slavia Plzeň;FbC Plzeň;Wizards Praha 10;FBC Liberec;FBC Česká Lípa;GMS Florbal Chomutov;Florbal Ústí;FBC Došwich Milevsko;FBC Štíři České Budějovice;Floorball Club Falcon;SK Slavia Praha Florbal'},
 B:{name:'1. liga juniorů B',teams:'Hattrick Brno;Torpedo Havířov;Zlín Lions;FBS Olomouc;BA Sokoli Pardubice;Florbal Primátor Náchod;Florbal Respect Hradec Králové;TJ Znojmo;FBC Přerov;FBC Vikings Kopřivnice;FBC Intevo Třinec;Hornets Brno'}
};
const WEST=['Prague','Central Bohemia','South Bohemia','Plzeň','Karlovy Vary','Ústí nad Labem','Liberec'];
let jrView='mine';

function buildJuniors(){
 const used=new Set(),groups={};
 for(const[k,g]of Object.entries(JR_GROUPS))groups[k]=g.teams.split(';').map(n=>{const i=G.clubs.findIndex(c=>c.name===n);if(i>=0)used.add(i);return i;});
 // your club always plays: in its real group, or in the 1. liga group for its part of the country
 if(!used.has(0)){const k=WEST.includes(TEAMS[G.clubs[0].name]?.region||'Prague')?'A':'B';used.delete(groups[k][11]);groups[k][11]=0;used.add(0);}
 // a side that has left the pyramid is replaced by one that has no junior league yet
 let spare=1;
 for(const list of Object.values(groups))list.forEach((i,k)=>{if(i<0){while(used.has(spare))spare++;list[k]=spare;used.add(spare);}});
 G.clubs.forEach(c=>c.yt={p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0});
 G.jr={season:G.season,groups,round:0,stage:0,series:[],done:[],champion:null,second:null};
}
const jrGroupOf=i=>Object.keys(G.jr.groups).find(k=>G.jr.groups[k].includes(i));
const jrTable=k=>[...G.jr.groups[k]].sort((a,b)=>byPoints(G.clubs[a].yt,G.clubs[b].yt));
// one junior match; drawn games go to overtime
function jrGame(a,b){
 const d=(youthStrength(G.clubs[a])-youthStrength(G.clubs[b]))/6;
 let x=poisson(clamp(4+d,.5,10)),y=poisson(clamp(4-d,.5,10));const ot=x===y;
 if(ot)Math.random()<clamp(.5+d/10,.2,.8)?x++:y++;
 return{x,y,ot};
}
function jrPairs(ids,r){
 const n=ids.length,half=n-1,k=r%half,all=[ids[0],...[...Array(half)].map((_,i)=>ids[1+(i+k)%half])];
 return Array.from({length:n/2},(_,i)=>{const m=[all[i],all[n-1-i]];return((k+i)%2===1)!==(r>=half)?m.reverse():m;});
}
function jrRound(){
 let mine='';
 for(const ids of Object.values(G.jr.groups))for(const[a,b]of jrPairs(ids,G.jr.round)){
  const{x,y,ot}=jrGame(a,b);
  for(const[c,f,g]of[[G.clubs[a].yt,x,y],[G.clubs[b].yt,y,x]]){c.p++;c.gf+=f;c.ga+=g;if(f>g){ot?c.ow++:c.w++;c.pts+=ot?2:3}else{ot?c.ol++:c.l++;c.pts+=ot?1:0}}
  if(a===0||b===0)mine=`Juniors: ${a===0?x:y}:${a===0?y:x}${ot?' OT':''} against ${G.clubs[a||b].name}.`;
 }
 if(++G.jr.round===JR_ROUNDS)jrNextStage();
 return mine;
}
const jrSeries=(a,b,need,bracket)=>({a,b,wa:0,wb:0,need,bracket});
const jrOver=s=>s.wa===s.need||s.wb===s.need;
const jrWin=s=>s.wa===s.need?s.a:s.b;
const jrLose=s=>s.wa===s.need?s.b:s.a;
const JR_STAGES=['','Round 1','Round of 16','Quarter-finals','Semi-finals','Final'];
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
 if(last.length)jr.done.push({stage:jr.stage,series:last});
 jr.stage++;
 if(jr.stage===1){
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
  jr.series=[...jrSeeded(main.map(jrWin),3,'title'),...jrSeeded(other.map(jrWin),jr.stage===5?3:2,'B')];
 }else{
  jr.champion=jrWin(main[0]);jr.second=jrWin(other[0]);jr.series=[];
 }
}
// one play-off match day: every open series plays a game
function jrDay(){
 let mine='';
 for(const s of G.jr.series){
  if(jrOver(s))continue;
  const{x,y,ot}=jrGame(s.a,s.b);x>y?s.wa++:s.wb++;
  if(s.a===0||s.b===0)mine=`Juniors play-off: ${s.a===0?x:y}:${s.a===0?y:x}${ot?' OT':''} against ${G.clubs[s.a||s.b].name}.`;
 }
 if(G.jr.series.every(jrOver))jrNextStage();
 return mine;
}
// keeps the juniors level with your senior season
function jrAdvance(){
 const over=!nextGame(),target=G.po||over?JR_ROUNDS:Math.round(G.round*JR_ROUNDS/roundsTotal());
 let news='';
 const inPlayoff=G.jr.round>=JR_ROUNDS;
 while(G.jr.round<target)news=jrRound()||news;
 if(inPlayoff&&G.jr.champion===null)news=jrDay()||news;
 while(over&&G.jr.champion===null)news=jrDay()||news;
 if(over&&G.jr.champion!==null)news+=` Junior champions: ${G.clubs[G.jr.champion].name}.`;
 return news;
}
// careers saved before these leagues existed catch up
function addJuniors(){
 if(G.jr&&G.jr.season===G.season)return;
 buildJuniors();jrAdvance();
}
function jrTeam(i){return`<button class="name" data-youth="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name} U19</button>`;}
function jrCompetition(){
 const jr=G.jr,mineGroup=jrGroupOf(0),view=jrView==='mine'?(jr.stage?'PO':mineGroup):jrView;
 const tabs=`<div class="row sub">${[['CE','CE liga'],['A','1. liga A'],['B','1. liga B'],['PO','Play-off']].map(([v,t])=>`<button data-jr="${v}" class="${view===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(view!=='PO')return tabs+`<div class="card scroll"><h2>${JR_GROUPS[view].name} <small>round ${jr.round}/${JR_ROUNDS}</small></h2><table><tr><th>Team</th><th>P</th><th>W</th><th>OTW</th><th>OTL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${jrTable(view).map((i,k)=>{const r=G.clubs[i].yt;return`<tr class="${i===0?'me':''}"><td class="left">${k+1}. ${jrTeam(i)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.ow}</td><td>${r.ol}</td><td>${r.l}</td><td>${r.gf}:${r.ga}</td><td>${r.pts}</td></tr>`;}).join('')}</table>
  <small>${view==='CE'?'1–8 go to the round of 16, 9–12 play round 1.':'1–6 play round 1.'} No team is relegated.</small></div>`;
 const block=(st,list)=>['title','B'].map(b=>{const part=list.filter(s=>s.bracket===b);if(!part.length)return'';
  return`<h3>${JR_STAGES[st]}${b==='B'?' B (1. liga title)':''} <small>${part[0].need} wins</small></h3><table>${part.map(s=>`<tr class="${s.a===0||s.b===0?'me':''}"><td class="left">${jrTeam(s.a)}</td><td><b>${s.wa}:${s.wb}</b></td><td class="left">${jrTeam(s.b)}</td></tr>`).join('')}</table>`;}).join('');
 const stages=[...jr.done,...(jr.series.length?[{stage:jr.stage,series:jr.series}]:[])].reverse();
 return tabs+`<div class="card scroll"><h2>Junior play-off</h2>${jr.champion===null?'':`<p><b>Czech junior champions: ${G.clubs[jr.champion].name}</b><br>1. liga juniorů winners: ${G.clubs[jr.second].name}</p>`}${stages.length?stages.map(s=>block(s.stage,s.series)).join(''):`<p>Starts after ${JR_ROUNDS} rounds.</p>`}</div>`;
}
