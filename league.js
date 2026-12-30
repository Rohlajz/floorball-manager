// the league pyramid: fixtures, tables, promotion and relegation
const DIVS=[
 {id:'L1',name:'Superliga',tier:1,size:14},
 {id:'L2',name:'1. liga',tier:2,size:14},
 {id:'L3W',name:'Národní Liga Západ',tier:3,size:12},
 {id:'L3E',name:'Národní Liga Východ',tier:3,size:12},
 ...[...'ABCDE'].map(x=>({id:'L4'+x,name:'Divize '+x,tier:4,size:12}))];
// by tier: typical player rating
const LEVEL={1:74,2:65,3:57,4:49,5:43};

// below the Divize: not played out, it only holds B teams that had to make way for their main team
const REG_LEAGUE={id:'REG',name:'Regional league',tier:5,size:12};
const divOf=id=>DIVS.find(d=>d.id===id)||(id==='REG'?REG_LEAGUE:undefined);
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
  const start=Math.max(used[s.a]||0,used[s.b]||0,s.min||0);
  if(s===target)return start;
  used[s.a]=used[s.b]=start+s.wa+s.wb;
 }
 return used[0]||0;
}
// the date of the next game of a series
const seriesDate=s=>playoffDate(playoffSlots(s)+s.wa+s.wb);
// the day of your next league or play-off match
function leagueNextDate(){
 if(!G.po){const r=Math.min(G.round,roundsTotal()-1);return roundSlot(0,r)?.date??leagueDates()[r];}
 const s=mySeries();
 return s?seriesDate(s):playoffDate(playoffSlots());
}
// the day of your next match of any kind
function nextDate(){const c=cupMine();return c&&(!leagueNext()||c.date<leagueNextDate())?c.date:leagueNextDate();}
// ---- day by day: the game has a date of its own, which moves towards the next match ----
// the season runs from 1 July to 30 June, when contracts run out
const seasonStart=()=>Date.UTC(seasonStartYear(),6,1);
const seasonEndDay=()=>Date.UTC(seasonStartYear()+1,5,30);
// there is still a day or a match to come before the new season
const daysLeft=()=>!!nextGame()||today()<seasonEndDay();
// no training before 10 August, nor after your last match
const summerBreak=date=>!nextGame()&&!(G.po&&!G.po.done)||date<Date.UTC(seasonStartYear(),7,10);
function today(){
 // careers saved before there were days start from their last match
 if(!G.date)G.date=G.po?nextDate()-DAY:G.round?leagueDates()[G.round-1]:seasonStart();
 return G.date;
}
const recoveryShare=level=>.08+(level-1)*.0075;
// everything that happens overnight
function newDay(){
 // a share of the lost fitness comes back, so tired players recover fastest
 const share=(recoveryShare(G.fac.medical)+staffPower('doctor')*.004)*(sessionOn(G.date)?.recover??1);
 for(const p of G.squad)p.fit=Math.min(100,p.fit+Math.ceil((100-p.fit)*share));
 trainDay();
 reserveDay();
 healthDay();
 scoutDay();
 cupCatchUp();
 // yesterday's B and youth matches that you did not watch are played
 sidePass(G.date);
 if(G.jr)jrAdvance();
 playoffDay();
 dailyMail();
 preDay();
 bidsDay();
 staffBidsDay();
}
// stops early when a cup draw brings a match nearer
function advanceTo(date){while(today()<date&&(!nextGame()||today()<nextDate())){G.date+=DAY;newDay();}}
// the coming week, for the home page, with the matches of all three teams
function weekMatches(){
 const list=[],add=(date,i,home,tag,time,done,sure)=>list.push({date,i,home,tag,time,done,sure});
 if(!G.po)for(let r=Math.max(0,G.round-2);r<roundsTotal();r++){
  const s=roundSlot(0,r);if(!s)continue;
  add(s.date,s.opp,s.home,'Main',s.time,r<G.round?G.results.find(x=>x.round===r):null);
 }
 else for(const m of seriesGames())add(m.date,m.opp,m.home,'Main',m.time,null,m.sure);
 const c=cupMine();if(c)add(c.date,c.opp,c.home,'Cup',matchTime(c.date,c.home,c.opp));
 // cup and play-off games already played
 for(const r of G.results)if(r.round===null)add(r.date,r.opp,r.home,/Cup/.test(r.label)?'Cup':'Main','',r);
 for(const[kind,tag]of[['b','B team'],['youth','Youth']])for(const m of sideMatches(kind))add(m.date,m.opp,m.home,tag,m.time,m.done,m.sure);
 return list;
}
function weekStrip(){
 const from=today(),list=weekMatches();
 return`<div class="week">${Array.from({length:7},(_,k)=>{
  const t=from+k*DAY,on=list.filter(m=>m.date===t);
  return`<div class="${k?'':'now'} ${on.length?'match':''}"><small>${k?dayLong(t).slice(0,3):'Today'}</small><b>${dayShort(t)}</b>${on.map(m=>`<div class="wm" title="${G.clubs[m.i].name}"><small class="wt">${m.tag}</small>${crest(G.clubs[m.i].name,26)}<small>${m.done?fxScore(m.done):m.time||''}</small><small>${m.home?'Home':'Away'}</small>${m.sure===false?'<small>if needed</small>':''}</div>`).join('')}${on.some(m=>m.tag==='Main'||m.tag==='Cup')||summerBreak(t)?'':`<div class="wm train" title="${SESSIONS[sessionKey(t)].name}"><i aria-hidden="true">${SESSIONS[sessionKey(t)].icon}</i><small>${SESSIONS[sessionKey(t)].name}</small></div>`}${holiday(t)?'<small>Holiday</small>':''}</div>`;
 }).join('')}</div>`;
}
const two=n=>String(n).padStart(2,'0');
const dayShort=t=>`${two(new Date(t).getUTCDate())}/${two(new Date(t).getUTCMonth()+1)}`;
const dayLong=t=>`${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(t).getUTCDay()]} ${dayShort(t)}/${new Date(t).getUTCFullYear()}`;
// September is 1, February is 6
const leagueMonth=r=>(new Date(leagueDates()[r]).getUTCMonth()+4)%12+1;
const byPoints=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
const table=(id=G.clubs[0].div)=>members(id).map(i=>G.clubs[i]).sort(byPoints);
// B teams play in the Divize at the highest, and they take no part in its play-off
const isB=c=>!c.own&&/ B$/.test(c.name);
// the order clubs qualify in: in the Divize the B teams go behind everyone else
const seedList=d=>{const t=table(d.id);return(d.tier===4?[...t.filter(c=>!isB(c)),...t.filter(isB)]:t).map(c=>G.clubs.indexOf(c));};
// coloured places in a table, and what they lead to
function zones(d){
 if(d.tier<=2)return{of:i=>i<6?'up':i<10?'mid':'risk',keys:[['up','1–6: quarter-finals'],['mid','7–10: preliminary round'],['risk','11–14: play-down']]};
 if(d.tier===3)return{of:i=>i<8?'up':'risk',keys:[['up','1–8: play-off'],['risk','9–12: play-down']]};
 const t=table(d.id),rank=i=>t.slice(0,i).filter(c=>!isB(c)).length;
 const of=i=>i>=10?'down':i===9?'risk':isB(t[i])?'':rank(i)===0?'up':rank(i)<6?'mid':'';
 return{of,keys:[['up','1st: play-up round 2'],['mid','2–5: play-up (and the two best 6th); B teams are passed over'],['risk','10th: the four worst go down'],['down','11–12: go down']]};
}
// the other divisions keep pace, so that all seasons end together
function playElsewhere(done){
 const total=roundsTotal();
 for(const d of DIVS){
  if(d.id===G.clubs[0].div)continue;
  const from=Math.round(done*roundsIn(d)/total),to=Math.round((done+1)*roundsIn(d)/total);
  for(let r=from;r<to;r++){
   const games=fixtures(r,d.id);
   const me=myReserve();
   for(const[a,b]of games){
    if(a===me||b===me){
     const opp=a===me?b:a,got=sideTake('b',r,opp,a===me,sideDate('b',r));
     if(got==='wait')continue;
     if(got){sideRecord('b',r,opp,a===me,got);continue;}
    }
    simulate(a,b);
   }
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
 if(cup&&cup.season===G.season&&cup.slot<=CUP_FINAL){const m=cup.games[cup.slot]?.find(m=>(m.a===i||m.b===i)&&m.x===undefined);
  if(m)rows.push({opp:m.a===i?m.b:m.a,home:m.a===i,label:'Czech Cup · '+CUP_ROUNDS[cup.slot][0],date:cupDate(cup.slot)});}
 return rows.sort((a,b)=>a.date-b.date).slice(0,5);
}
function simulate(a,b){
 const d=(clubRating(a)-clubRating(b))/5;
 let x=poisson(clamp(6+d,1,11)),y=poisson(clamp(6-d,1,11));
 const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 record(a,b,x,y,ot);logGame(a,b,x,y,ot);creditGame(a,x);creditGame(b,y);
 return ot?Math.random()<.35?'SO':'OT':'';
}
// moves clubs between divisions and returns what happened to yours
// ---- where clubs are ----
// roughly the middle of each region: [degrees east, degrees north]
const PLACES={Prague:[14.45,50.08],'Central Bohemia':[14.6,50],'South Bohemia':[14.4,49.1],'Plzeň':[13.4,49.65],'Karlovy Vary':[12.8,50.2],'Ústí nad Labem':[13.8,50.5],Liberec:[15,50.75],'Hradec Králové':[15.9,50.35],Pardubice:[16.1,49.95],'Vysočina':[15.55,49.4],'South Moravia':[16.6,49.1],Olomouc:[17.2,49.75],'Zlín':[17.7,49.2],'Moravia-Silesia':[18.25,49.8]};
// for a club whose town is not known: the middle of the league it was first seen in
const PLACE_OF_DIV={L3W:[14,50],L3E:[17,49.6],L4A:[13.9,50.5],L4B:[14.3,49.4],L4C:[15.6,50.2],L4D:[16.3,49.4],L4E:[17.9,49.6]};
function placeOf(c){
 const name=mainName(c.name),team=TEAMS[name],spot=townPlace(team?.town||c.town);
 return spot||(team?.region?PLACES[team.region]:c.geo||(c.geo=PLACE_OF_DIV[c.div]||(c.region==='E'?[17,49.6]:[14.2,50])));
}
// the groups of a level are drawn anew every season. Národní liga: the twelve clubs furthest
// west and the twelve furthest east. Divize: each group has its home area and takes twelve clubs,
// shared out so that all the clubs together are as near to their area as possible
const AREAS={L4A:[14.2,50.5],L4B:[14.1,49.5],L4C:[15.8,50.2],L4D:[16.3,49.3],L4E:[17.9,49.6]};
const far=(c,id)=>{const[x,y]=placeOf(c),[ax,ay]=AREAS[id];return((x-ax)*.65)**2+(y-ay)**2;};
// the line between West and East leans a little, as it does in the real groups
const eastness=c=>{const[x,y]=placeOf(c);return x-.2*y;};
function regroup(){
 const at=tier=>G.clubs.filter(c=>divOf(c.div)?.tier===tier);
 at(3).sort((a,b)=>eastness(a)-eastness(b)||a.name.localeCompare(b.name,'cs')).forEach((c,k,all)=>{c.div=k<all.length/2?'L3W':'L3E';c.region=c.div==='L3W'?'W':'E';});
 // start from the groups they are in and swap two clubs as long as that brings them closer to home
 const four=at(4);
 for(let again=true,n=0;again&&n<50;n++){
  again=false;
  for(const a of four)for(const b of four){
   if(a.div!==b.div&&far(a,b.div)+far(b,a.div)<far(a,a.div)+far(b,b.div)-1e-9){[a.div,b.div]=[b.div,a.div];again=true;}
  }
 }
}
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
 // the newcomers take the free places; who plays in which group is settled by geography below
 toNL.forEach(c=>c.div='');
 const free=['L3W','L3E'].flatMap(g=>Array(12-members(g).filter(i=>!toDivize.includes(club(i))).length).fill(g));
 toNL.forEach((c,k)=>c.div=free[k]||'L3E');
 toDivize.forEach(c=>c.div='');
 const holes=DIVIZE.flatMap(id=>Array(12-members(id).length).fill(id));
 toDivize.forEach((c,k)=>c.div=holes[k]);
 replaceRelegated(order);
 // a B team that somehow stood higher changes places with the best other club of the Divize
 for(const b of G.clubs.filter(c=>isB(c)&&divOf(c.div).tier<4)){
  const up=G.clubs.filter(c=>divOf(c.div).tier===4&&!isB(c)).sort(byPoints)[0];
  [b.div,up.div]=[up.div,b.div];
 }
 const lost=separateReserves();
 fillGroups();
 regroup();
 const after=myDiv();
 return(after.tier<before.tier?` Promoted to the ${after.name}!`:after.tier>before.tier?` Relegated to the ${after.name}.`:after.id!==before.id?` Your club is now in the ${after.name} group.`:'')+lost;
}
// A main team and its B team are never in the same league. When the main team is in the Divize, the
// B team goes a league lower and a new club comes up into its place; it returns when there is room.
// your own B team is not moved down: you lose it, and its players may sign for anyone
function loseReserve(r){
 const b=G.clubs[r],count=b.players.length;
 for(const p of b.players){delete p.salary;delete p.until;delete p.fromMain;p.fit=100;p.freed=G.season;G.market.push(p);}
 b.players=[];b.gone=true;b.div='REG';
 G.listed=(G.listed||[]).filter(l=>l.club!==r);
 if(G.teamLines)delete G.teamLines.b;
 for(const role in G.staff||{})if(STAFF[role]?.team==='B')delete G.staff[role];
 return` You have lost ${b.name}: it cannot stay in the same league as your main team. Its ${count} players are free agents and its staff have left.`;
}
// a club from the regional leagues takes a free place
function newClub(div,region,tactics){
 const form=rnd(13)-6,i=G.clubs.length,taken=new Set(G.clubs.map(c=>c.name));
 const c={name:freeNames().find(n=>!taken.has(n))||'Club '+i,div,form,level:LEVEL[divOf(div).tier]+form,region,youth:[],tactics:{...tactics},...emptyRecord(),ow:0,ol:0,l:0,w:0,games:[],yt:emptyRecord()};
 G.clubs.push(c);c.players=roster(c.level);fillYouth(c,i);
}
// no group is left short, for example after your B team has folded
function fillGroups(){
 for(const d of DIVS)for(let n=d.size-members(d.id).length;n>0;n--)newClub(d.id,'W',G.clubs[1].tactics);
}
function separateReserves(){
 let news='';
 for(let m=0;m<G.clubs.length;m++){
  const r=reserveOf(m);if(r<0)continue;
  const main=G.clubs[m],b=G.clubs[r],low=divOf(main.div).tier>=4;
  const spare=list=>list.filter(c=>c!==G.clubs[0]&&!isB(c)&&reserveOf(G.clubs.indexOf(c))<0).sort(byPoints).pop();
  if(low&&m===0){news+=loseReserve(r);continue;}
  if(low&&b.div!=='REG'){
   if(r===0){
    // you run the B team yourself, so it is the main team that stays up
    const up=spare(G.clubs.filter(c=>divOf(c.div).tier===3));
    if(up)[main.div,up.div]=[up.div,main.div];
    continue;
   }
   newClub(b.div,b.region,b.tactics);b.div='REG';
  }else if(!low&&b.div==='REG'){
   const out=spare(G.clubs.filter(c=>divOf(c.div).tier===4));
   if(out){b.div=out.div;out.div='REG';}
  }
 }
 return news;
}
// 11th, 12th and the four worst 10th leave the Divize; new clubs come up from the regions
function replaceRelegated(order){
 const tenths=DIVIZE.map(d=>order[d][9]).sort(byPoints).slice(1);
 const gone=[...DIVIZE.flatMap(d=>order[d].slice(10)),...tenths];
 // your own club and your B team stay
 const kept=[G.clubs[0],G.clubs[myReserve()]];
 // when unused names run out, a relegated side's name comes back with a new squad
 const free=[...freeNames(),...gone.filter(c=>!kept.includes(c)).map(c=>c.name).reverse()];
 for(const c of gone){
  // there is no regional league to play in, so your own club stays
  if(kept.includes(c))continue;
  const i=G.clubs.indexOf(c),form=rnd(13)-6;
  Object.assign(c,{name:free.shift(),form,level:LEVEL[4]+form,youth:[]});
  c.players=roster(c.level);
  fillYouth(c,i);
 }
}
// Computer clubs plan ahead. Over the summer their players grow or fade, ageing squads bring in prospects,
// clubs that need it strengthen, and those chasing you invest more. (Ages, retirement and juniors: youthNewSeason.)
const grows=p=>p.age<=21?12:p.age<=24?8:p.age<=27?4:0;
function summerTraining(p){
 for(let k=grows(p);k>0;k--)develop(p);
 if(p.age>30){for(const k of[...SKILLS,...(p.gk?['gkp']:[])])p[k]=Math.max(25,p[k]-rnd(3));}
 if(p.age>27)p.pot=rating(p);
}
// a young player with a lot still to learn
function prospect(level,gk,pos){
 const p=makePlayer(level-4,gk);p.age=17+rnd(5);p.pot=Math.min(95,rating(p)+8+rnd(16));if(pos)p.pos=pos;return p;
}
function planSquad(c,level){
 const swap=(p,next)=>{c.players[c.players.indexOf(p)]=next;};
 const loose=()=>c.players.filter(p=>!p.fromMain&&!p.fromYouth).sort((a,b)=>rating(a)-rating(b));
 // the future: always a few young players coming through
 const young=c.players.filter(p=>p.age<=22).length;
 for(const p of loose().filter(p=>p.age>=29).slice(0,Math.max(0,Math.min(3,4-young))))swap(p,prospect(level,p.gk,p.pos));
 // the present: a side below its aim signs players in their best years, the further behind the more of them
 const behind=level-teamRating(c.players),buys=behind>1?Math.min(5,Math.ceil(behind)):1;
 for(const p of loose().slice(0,buys))if(rating(p)<level-(behind>1?0:4)){
  const next=Object.assign(makePlayer(level+2,p.gk),{pos:p.pos,age:20+rnd(9)});next.pot=Math.min(95,rating(next)+(next.age<=23?4+rnd(10):rnd(4)));
  if(rating(next)>rating(p))swap(p,next);
 }
 // a club that dropped down cannot keep its most expensive stars
 for(const p of loose())if(p.age>24&&rating(p)>level+14)swap(p,Object.assign(makePlayer(level,p.gk),{pos:p.pos}));
}
function adjustClubs(){
 const mine=myReserve(),myTeam=clubRating(0),myDivision=G.clubs[0].div;
 G.clubs.forEach((c,i)=>{
  if(!i)return;
  const tier=divOf(c.div).tier;
  // a good season makes a club ambitious, a bad one careful
  if(c.p)c.form=clamp(c.form+((c.w+c.ow)/c.p>.65?1:(c.w+c.ow)/c.p<.3?-1:0),-6,8);
  let target=LEVEL[tier]+c.form;
  // clubs in your league will not watch you run away with it
  if(c.div===myDivision&&tier<6)target=clamp(myTeam-5+c.form*.8,target,LEVEL[tier]+14);
  c.level=Math.round(c.level+(target-c.level)*.6);
  // nobody touches the players of your own B team behind your back
  if(i===mine)return;
  c.players.forEach(summerTraining);
  // Superliga clubs with real squads bring through only their own people
  if(!realOnly(c))planSquad(c,c.level);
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
