// the league pyramid: fixtures, tables, promotion and relegation
const DIVS=[
 {id:'L1',name:'Superliga',tier:1,size:14},
 {id:'L2',name:'1. liga',tier:2,size:14},
 {id:'L3W',name:'Národní Liga Západ',tier:3,size:12},
 {id:'L3E',name:'Národní Liga Východ',tier:3,size:12},
 ...[...'ABCDE'].map(x=>({id:'L4'+x,name:'Divize '+x,tier:4,size:12}))];
// by tier: typical player rating
const LEVEL={1:74,2:65,3:57,4:49};

const divOf=id=>DIVS.find(d=>d.id===id);
const myDiv=()=>divOf(G.clubs[0].div);
// club numbers in a division; your club, number 0, comes first in its own
const members=id=>G.clubs.map((c,i)=>c.div===id?i:-1).filter(i=>i>=0);
const roundsIn=d=>2*(d.size-1);
const roundsTotal=()=>roundsIn(myDiv());
// circle method: everyone meets once, then again with home and away swapped
function fixtures(r,id=G.clubs[0].div){
 const t=members(id),n=t.length,half=n-1,k=r%half;
 const all=[t[0],...[...Array(half)].map((_,i)=>t[1+(i+k)%half])];
 return Array.from({length:n/2},(_,i)=>{
  const m=[all[i],all[n-1-i]],swap=((k+i)%2===1)!==(r>=half);
  return swap?m.reverse():m;
 });
}
// The season calendar. Days are UTC timestamps, so that clock changes cannot move them.
const DAY=864e5,WEEK=7*DAY;
const MONTH_NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'];
const saturdayFrom=t=>t+(6-new Date(t).getUTCDay())*DAY;
const seasonStartYear=()=>FIRST_YEAR+G.season-1;
function weekends(from,to){const out=[];for(let t=saturdayFrom(from);t<=to;t+=WEEK)out.push(t);return out;}
// mid September to the Saturday before Christmas week, then from a week after New Year to the end of February
function seasonBlocks(){
 const y=seasonStartYear();
 return[weekends(Date.UTC(y,8,12),Date.UTC(y,11,19)),weekends(Date.UTC(y+1,0,7),Date.UTC(y+1,2,0))];
}
// Czech national holidays that can fall in a season: the fixed ones, Good Friday and Easter Monday
function easter(y){
 const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((8*b+13)/25)+15)%30,
  l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
 return Date.UTC(y,Math.floor(n/31)-1,n%31+1);
}
const HOLIDAYS=[[1,1],[5,1],[5,8],[7,5],[7,6],[9,28],[10,28],[11,17]];
function holiday(t){
 const d=new Date(t),e=easter(d.getUTCFullYear());
 return t===e-2*DAY||t===e+DAY||HOLIDAYS.some(([m,day])=>d.getUTCMonth()===m-1&&d.getUTCDate()===day);
}
const weekend=t=>[0,6].includes(new Date(t).getUTCDay());
const spread=(list,k)=>Array.from({length:k},(_,j)=>list[Math.floor((j+.5)*list.length/k)]);
// One date for each round of a league: a free weekend is skipped, or holidays and then Sundays are
// added. Only the Superliga may play midweek, and in one round a season at most.
function leagueDates(div=myDiv()){
 const n=roundsIn(div),[autumn,winter]=seasonBlocks(),days=[...autumn,...winter];
 if(n<=days.length){
  const keep=[0,autumn.length-1,autumn.length,days.length-1];
  const free=spread(days.filter((_,i)=>!keep.includes(i)),days.length-n);
  return days.filter(t=>!free.includes(t));
 }
 const holidays=[];
 for(const block of[autumn,winter])for(let t=block[0];t<block.at(-1);t+=DAY)if(holiday(t)&&!weekend(t)&&!cupDates().includes(t))holidays.push(t);
 const extra=spread(holidays,Math.min(n-days.length,holidays.length));
 if(div.id==='L1'&&n-days.length-extra.length>0){
  const calm=days.filter((t,i)=>i&&i!==autumn.length&&!extra.some(x=>x>t-WEEK&&x<=t)&&!cupDates().includes(t-3*DAY));
  extra.push(spread(calm,1)[0]-3*DAY);
 }
 // no Sunday after the last game before Christmas or after the end of February
 const sundays=days.filter((_,i)=>i!==autumn.length-1&&i!==days.length-1).map(t=>t+DAY);
 extra.push(...spread(sundays,n-days.length-extra.length));
 return[...days,...extra].sort((a,b)=>a-b);
}
// play-off games: weekends and holidays, after one free weekend
function playoffDate(slot){
 let t=seasonBlocks()[1].at(-1)+2*WEEK;
 for(;;t+=DAY)if((weekend(t)||holiday(t))&&!slot--)return t;
}
// A series starts when both its clubs are free. This counts the play-off dates each club has used.
function playoffSlots(target){
 const used={};
 for(const stage of G.po.stages)for(const s of stage){
  const start=Math.max(used[s.a]||0,used[s.b]||0);
  if(s===target)return start;
  used[s.a]=used[s.b]=start+s.wa+s.wb;
 }
 return used[0]||0;
}
// the date of the next game of a series
const seriesDate=s=>playoffDate(playoffSlots(s)+s.wa+s.wb);
// the day of your next league or play-off match
function leagueNextDate(){
 if(!G.po)return leagueDates()[Math.min(G.round,roundsTotal()-1)];
 const s=mySeries();
 return s?seriesDate(s):playoffDate(playoffSlots());
}
// the day of your next match of any kind
function nextDate(){const c=cupMine();return c&&(!leagueNext()||c.date<leagueNextDate())?c.date:leagueNextDate();}
// ---- day by day: the game has a date of its own, which moves towards the next match ----
const seasonStart=()=>Date.UTC(seasonStartYear(),7,10);
function today(){
 // careers saved before there were days start from their last match
 if(!G.date)G.date=G.po?nextDate()-DAY:G.round?leagueDates()[G.round-1]:seasonStart();
 return G.date;
}
const recoveryShare=level=>.08+(level-1)*.015;
// everything that happens overnight
function newDay(){
 // a share of the lost fitness comes back, so tired players recover fastest
 const share=recoveryShare(G.fac.medical)+staffPower('doctor')*.004;
 for(const p of G.squad)p.fit=Math.min(100,p.fit+Math.ceil((100-p.fit)*share));
 cupCatchUp();
 dailyMail();
}
// stops early when a cup draw brings a match nearer
function advanceTo(date){while(today()<date&&(!nextGame()||today()<nextDate())){G.date+=DAY;newDay();}}
// the coming week, for the home page
function weekStrip(){
 const from=today(),matches=new Map();
 if(!G.po)for(let r=G.round;r<roundsTotal();r++){const m=fixtures(r).find(f=>f.includes(0));matches.set(leagueDates()[r],{i:m[0]||m[1],home:m[0]===0});}
 else{const n=leagueNext();if(n)matches.set(leagueNextDate(),{i:n.opp,home:n.home});}
 const c=cupMine();if(c)matches.set(c.date,{i:c.opp,home:c.home});
 return`<div class="week">${Array.from({length:7},(_,k)=>{
  const t=from+k*DAY,m=matches.get(t);
  return`<div class="${k?'':'now'} ${m?'match':''}"><small>${k?dayLong(t).slice(0,3):'Today'}</small><b>${dayShort(t)}</b>${m?`${crest(G.clubs[m.i].name,26)}<small>${m.home?'Home':'Away'}</small>`:`<small>${holiday(t)?'Holiday':'Free'}</small>`}</div>`;
 }).join('')}</div>`;
}
const two=n=>String(n).padStart(2,'0');
const dayShort=t=>`${two(new Date(t).getUTCDate())}/${two(new Date(t).getUTCMonth()+1)}`;
const dayLong=t=>`${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(t).getUTCDay()]} ${dayShort(t)}/${new Date(t).getUTCFullYear()}`;
// September is 1, February is 6
const leagueMonth=r=>(new Date(leagueDates()[r]).getUTCMonth()+4)%12+1;
const byPoints=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
const table=(id=G.clubs[0].div)=>members(id).map(i=>G.clubs[i]).sort(byPoints);
// coloured places in a table, and what they lead to
function zones(d){
 if(d.tier<=2)return{of:i=>i<6?'up':i<10?'mid':'risk',keys:[['up','1–6: quarter-finals'],['mid','7–10: preliminary round'],['risk','11–14: play-down']]};
 if(d.tier===3)return{of:i=>i<8?'up':'risk',keys:[['up','1–8: play-off'],['risk','9–12: play-down']]};
 return{of:i=>i===0?'up':i<6?'mid':i>=10?'down':i===9?'risk':'',keys:[['up','1st: play-up round 2'],['mid','2–5: play-up (and the two best 6th)'],['risk','10th: the four worst go down'],['down','11–12: go down']]};
}
// the other divisions keep pace, so that all seasons end together
function playElsewhere(done){
 const total=roundsTotal();
 for(const d of DIVS){
  if(d.id===G.clubs[0].div)continue;
  const from=Math.round(done*roundsIn(d)/total),to=Math.round((done+1)*roundsIn(d)/total);
  for(let r=from;r<to;r++){
   const games=fixtures(r,d.id);
   games.forEach(([a,b])=>simulate(a,b));
  }
 }
}
// every game a club has played this season, for its info card
function logGame(a,b,x,y,ot,label,day){
 const s=label&&!day&&currentStage().find(s=>[s.a,s.b].includes(a)&&[s.a,s.b].includes(b)),date=day||(s?seriesDate(s):null);
 for(const[i,opp,home,f,ag]of[[a,b,true,x,y],[b,a,false,y,x]])(G.clubs[i].games=G.clubs[i].games||[]).push({opp,home,x:f,y:ag,ot,round:label?null:G.clubs[i].p-1,label:label||'',date});
}
// your own results also tell the story of games played before clubs kept their own list
function pastGames(i){
 const c=G.clubs[i],d=divOf(c.div),kept=c.games||[],rows=[];
 for(let r=0;r<c.p;r++){
  const g=fixtures(r,d.id).find(f=>f.includes(i)),home=g[0]===i,opp=home?g[1]:g[0];
  let done=kept.find(m=>m.round===r);
  if(!done&&(opp===0||i===0)){const m=(G.results||[]).find(m=>m.round===r);if(m)done=i===0?m:{x:m.y,y:m.x,ot:m.ot};}
  rows.push({...done,opp,home,label:'R'+(r+1),date:leagueDates(d)[r]});
 }
 return[...rows,...kept.filter(m=>m.round===null)].sort((a,b)=>(a.date||0)-(b.date||0));
}
function nextGames(i){
 const c=G.clubs[i],d=divOf(c.div),rows=[];
 for(let r=c.p;r<roundsIn(d)&&rows.length<5;r++){const g=fixtures(r,d.id).find(f=>f.includes(i));rows.push({opp:g[0]===i?g[1]:g[0],home:g[0]===i,label:'R'+(r+1),date:leagueDates(d)[r]});}
 const s=G.po&&!G.po.done&&G.po.stages.length?currentStage().find(s=>!over(s)&&(s.a===i||s.b===i)):null;
 if(s&&rows.length<5){const higher=s.a===i;rows.push({opp:higher?s.b:s.a,home:!!PATTERN[s.type][s.wa+s.wb]===higher,label:s.name,date:seriesDate(s)});}
  const cup=G.cup;
 if(cup&&cup.season===G.season&&cup.slot<=CUP_FINAL){const m=cup.games[cup.slot].find(m=>(m.a===i||m.b===i)&&m.x===undefined);
  if(m)rows.push({opp:m.a===i?m.b:m.a,home:m.a===i,label:'Czech Cup · '+CUP_ROUNDS[cup.slot][0],date:cupDate(cup.slot)});}
 return rows.sort((a,b)=>a.date-b.date).slice(0,5);
}
function simulate(a,b){
 const d=(clubRating(a)-clubRating(b))/5;
 let x=poisson(clamp(6+d,1,11)),y=poisson(clamp(6-d,1,11));
 const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 record(a,b,x,y,ot);logGame(a,b,x,y,ot);
}
// moves clubs between divisions and returns what happened to yours
function promoteAndRelegate(){
 const before=myDiv(),club=i=>G.clubs[i],win=id=>club(winner(find(id))),lose=id=>club(loser(find(id)));
 const order=Object.fromEntries(DIVS.map(d=>[d.id,table(d.id)]));
 const moves=[],move=(c,to)=>moves.push([c,to]);
 const toNL=[],toDivize=[];
 // Superliga and 1. liga
 move(lose('L1-PD2'),'L2');move(win('L2-F'),'L1');
 if(winner(find('B1'))===find('B1').b){move(win('B1'),'L1');move(lose('B1'),'L2');}
 // 1. liga and Národní liga
 toNL.push(lose('L2-PD0'),lose('L2-PD1'));
 move(win('L3W-F'),'L2');move(win('L3E-F'),'L2');
 for(const id of['B2-0','B2-1'])if(winner(find(id))===find(id).b){move(win(id),'L2');toNL.push(lose(id));}
 // Národní liga and Divize
 for(const g of['L3W','L3E'])toDivize.push(lose(g+'-PD0'),lose(g+'-PD1'));
 for(const i of[0,1,2,3])toNL.push(win('PU3-'+i));
 for(const i of[0,1,2,3]){const s=find('B3-'+i);if(winner(s)===s.b){toNL.push(club(s.b));toDivize.push(club(s.a));}}
 moves.forEach(([c,to])=>c.div=to);
 // western clubs go West while there is room
 toNL.forEach(c=>c.div='');
 toNL.sort((a,b)=>b.region.localeCompare(a.region));
 const room={L3W:12-members('L3W').filter(i=>!toDivize.includes(club(i))).length};
 toNL.forEach((c,k)=>c.div=k<room.L3W?'L3W':'L3E');
 toNL.forEach(c=>c.region=c.div==='L3W'?'W':'E');
 // fill the holes in the Divize groups, by region where possible
 toDivize.forEach(c=>c.div='');
 const holes=DIVIZE.flatMap(id=>Array(12-members(id).length).fill(id));
 toDivize.sort((a,b)=>b.region.localeCompare(a.region)).forEach((c,k)=>c.div=holes[k]);
 replaceRelegated(order);
 const after=myDiv();
 return after.tier<before.tier?` Promoted to the ${after.name}!`:after.tier>before.tier?` Relegated to the ${after.name}.`:'';
}
// 11th, 12th and the four worst 10th leave the Divize; new clubs come up from the regions
function replaceRelegated(order){
 const tenths=DIVIZE.map(d=>order[d][9]).sort(byPoints).slice(1);
 const gone=[...DIVIZE.flatMap(d=>order[d].slice(10)),...tenths];
 // when unused names run out, a relegated side's name comes back with a new squad
 const free=[...freeNames(),...gone.filter(c=>c!==G.clubs[0]).map(c=>c.name).reverse()];
 for(const c of gone){
  // there is no regional league to play in, so your own club stays
  if(c===G.clubs[0])continue;
  const i=G.clubs.indexOf(c),form=rnd(13)-6;
  Object.assign(c,{name:free.shift(),form,level:LEVEL[4]+form,youth:[]});
  c.players=roster(c.level);
  fillYouth(c,i);
 }
}
// computer clubs drift towards the level of the division they are in
function adjustClubs(){
 G.clubs.forEach((c,i)=>{
  if(!i)return;
  const target=LEVEL[divOf(c.div).tier]+c.form;
  c.level=Math.round(c.level+(target-c.level)*.5);
  if(realOnly(c))return;
  const weakest=[...c.players].sort((a,b)=>rating(a)-rating(b)).slice(0,2);
  for(const p of weakest)if(rating(p)<c.level-4)c.players[c.players.indexOf(p)]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
  // and clubs that dropped down lose their most expensive stars
  c.players.forEach((p,k)=>{if(rating(p)>c.level+14)c.players[k]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});});
 });
}
// fills the pyramid with computer clubs; your club starts in 4th league A
// careers saved with six 4th league divisions lose division F
function removeDivisionF(){
 if(!G.clubs.some(c=>c.div==='L4F'))return;
 if(G.clubs[0].div==='L4F'){G.clubs.find(c=>c.div==='L4E').div='L4F';G.clubs[0].div='L4E';}
 G.clubs=G.clubs.filter(c=>c.div!=='L4F');
}
function buildWorld(){
 const me={...G.clubs[0],name:G.clubs[0].name||'Your club',div:G.clubs[0].div||'L4A',region:['L3E','L4D','L4E'].includes(G.clubs[0].div)?'E':'W',form:0};
 G.clubs=[me];
 for(const d of DIVS){
  for(let i=d.id===me.div?1:0;i<d.size;i++){
   const form=rnd(13)-6;
   G.clubs.push({name:'Club '+G.clubs.length,div:d.id,form,level:LEVEL[d.tier]+form,
    region:['L3W','L4A','L4B','L4C'].includes(d.id)?'W':['L3E','L4D','L4E'].includes(d.id)?'E':pick(['W','E']),
    tactics:{formation:pick(Object.keys(FORMATIONS)),mentality:pick(Object.keys(MENTALITY)),press:pick(['Low','Normal','High']),shoot:pick(Object.keys(SHOOTING))}});
  }
 }
 realNames();
}
