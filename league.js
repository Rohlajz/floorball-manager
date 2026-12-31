// the league pyramid: fixtures, tables, promotion and relegation
const DIVS=[
 {id:'L1',name:'Superliga',tier:1,size:14},
 {id:'L2',name:'1. liga',tier:2,size:14},
 {id:'L3W',name:'Národní Liga Západ',tier:3,size:12},
 {id:'L3E',name:'Národní Liga Východ',tier:3,size:12},
 ...[...'ABCDE'].map(x=>({id:'L4'+x,name:'Divize '+x,tier:4,size:12})),
 // below them, from the west to the east: seven Regional League groups (the last one covers all of the
 // north-east) and eight district leagues
 ...[...'ABCDEFG'].map((x,i)=>({id:'L5'+x,name:'Regionální liga mužů – skupina '+(i+1),tier:5,size:10})),
 ...['Karlovarská a Plzeňská liga','Ústecká a Liberecká liga','Pražská a Středočeská liga','Královéhradecká a Pardubická liga','Jihočeská a Vysočinská liga','Jihomoravská a Zlínská liga','Olomoucká liga','Moravskoslezská liga']
  .map((name,i)=>({id:'L6'+'ABCDEFGH'[i],name,tier:6,size:10}))];
// New careers have the two bottom levels as they are in real life: seven Regional League groups, of which
// the 2nd and the 5th are played in two halves, and thirteen district leagues. Older careers keep theirs.
const OLD_LOWER=DIVS.filter(d=>d.tier>4);
const lower=(tier,list)=>list.map(([name,size],i)=>({id:'L'+tier+'ABCDEFGHIJKLM'[i],name,tier,size}));
// how often two clubs meet in a season: three times in the small leagues, twice in the others
const REAL_LOWER=[...lower(5,[['1',8],['2 A',11],['2 B',7],['3',13],['4',11],['5 Vysočina',10],['5 Jižní Čechy',11],['6',11],['7',11]].map(([n,size])=>['Regionální liga mužů – skupina '+n,size])),
 ...lower(6,[['Karlovarská a Plzeňská liga mužů',13],['Liberecká liga mužů',10],['Ústecká liga mužů',9],['PH a SČ liga mužů – skupina A',13],['PH a SČ liga mužů – skupina B',13],['Královéhradecká liga mužů',10],['Pardubická liga mužů',8],['Jihočeská liga mužů',13],['Liga Vysočiny mužů',8],['Jihomoravská liga mužů',11],['Zlínská liga mužů',10],['Moravskoslezská liga mužů',11],['Olomoucká liga mužů',10]])];
for(const d of REAL_LOWER){d.legs=['L5A','L5C','L6C','L6G','L6I'].includes(d.id)?3:2;d.base=d.size;}
// Český florbal has seven regions below the Divize. Which one each real group and district league belongs to:
const REGIONS={L5A:1,L5B:2,L5C:2,L5D:3,L5E:4,L5F:5,L5G:5,L5H:6,L5I:7,
 L6A:1,L6B:2,L6C:2,L6D:3,L6E:3,L6F:4,L6G:4,L6H:5,L6I:5,L6J:6,L6K:6,L6L:7,L6M:7};
const regionNo=id=>LAYOUT==='real'?REGIONS[id]||0:0;
// how many district teams a region sends up in an ordinary year: 1st and 2nd where there is one district
// league (and in both South Moravia and Zlín), three around Prague, otherwise the two winners
const risers=r=>r===6?4:r===3?3:2;
let LAYOUT='old';
function setLayout(layout){
 if(layout===LAYOUT)return;
 LAYOUT=layout;
 DIVS.splice(DIVS.findIndex(d=>d.tier===5),Infinity,...(layout==='real'?REAL_LOWER:OLD_LOWER));
 placeLower();
}
// the Regional and district leagues change size from season to season, as they do in real life
function fitSizes(){if(LAYOUT==='real')for(const d of REAL_LOWER)d.size=G?.clubs?.filter(c=>c.div===d.id).length||d.base;}
// by tier: typical player rating
const LEVEL={1:74,2:65,3:57,4:49,5:43,6:37};

// not played out: it only holds B teams that had to make way for their main team
const REG_LEAGUE={id:'REG',name:'Regional league',tier:5,size:12};
const divOf=id=>DIVS.find(d=>d.id===id)||(id==='REG'?REG_LEAGUE:undefined);
const myDiv=()=>divOf(G.clubs[0].div);
// club numbers in a division; your club, number 0, comes first in its own
const members=id=>G.clubs.map((c,i)=>c.div===id?i:-1).filter(i=>i>=0);
const roundsIn=d=>(d.legs||2)*(d.size-1);
const roundsTotal=()=>roundsIn(myDiv());
// circle method: everyone meets once, then again with home and away swapped
// who meets whom depends only on how many teams there are, so each round is worked out once
const ROUNDS=new Map();
function circle(t,r){
 const n=t.length,half=n-1,k=r%half,back=Math.floor(r/half)%2===1,key=n*1000+k*2+back;
 let pairs=ROUNDS.get(key);
 if(!pairs){
  const all=[0,...[...Array(half)].map((_,i)=>1+(i+k)%half)];
  ROUNDS.set(key,pairs=Array.from({length:n/2},(_,i)=>{
   const m=[all[i],all[n-1-i]],swap=((k+i)%2===1)!==back;
   return swap?m.reverse():m;
  }));
 }
 return pairs.map(([a,b])=>[t[a],t[b]]);
}
function fixtures(r,id=G.clubs[0].div){
 const t=members(id);
 if(t.length%2===0)return circle(t,r);
 // An odd number: somebody rests every round. Your team (or the reserve you run) never does: the two rounds
 // it would sit out are played by the others along with the round that follows, so it has a game every time.
 const lead=Math.max(0,t.findIndex(i=>i===0||resKind(i)));
 const ring=[t[lead],...t.filter((_,i)=>i!==lead),-1],rounds=[];let waiting=[];
 for(let k=0;k<(divOf(id)?.legs||2)*t.length;k++){
  const games=circle(ring,k),played=games.filter(g=>!g.includes(-1));
  if(games.some(g=>g.includes(-1)&&g.includes(ring[0])))waiting.push(...played);
  else{rounds.push([...waiting,...played]);waiting=[];}
 }
 rounds[rounds.length-1].push(...waiting);
 return rounds[r]||[];
}
// all of one club's league games in order, with the round each belongs to
const gamesOf=(i,d)=>Array.from({length:roundsIn(d)},(_,r)=>fixtures(r,d.id).filter(g=>g.includes(i)).map(g=>({g,r}))).flat();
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
// Regional and district leagues play on tournament days, two games each, from late September to March
function lowerDates(n){
 const y=seasonStartYear(),days=[...weekends(Date.UTC(y,8,22),Date.UTC(y,11,19)),...weekends(Date.UTC(y+1,0,7),Date.UTC(y+1,2,31))];
 const pick=spread(days,Math.ceil(n/2));
 pick[0]=days[0];pick[pick.length-1]=days[days.length-1];
 return Array.from({length:n},(_,r)=>pick[r>>1]);
}
function leagueDates(div=myDiv()){
 if(div.tier>4)return lowerDates(roundsIn(div));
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
 // in the lower leagues your own season ends in late March
 if(myDiv().tier>4)t=Math.max(t,leagueDates().at(-1)+WEEK);
 for(;;t+=DAY)if((weekend(t)||holiday(t))&&!slot--)return t;
}
// A series starts when both its clubs are free. This counts the play-off dates each club has used.
function playoffSlots(target){
 const used={};
 for(const stage of G.po.stages)for(const s of stage){
  let start=Math.max(used[s.a]||0,used[s.b]||0,s.min||0);
  // two matches in one weekend start on a Saturday
  if(isAgg(s))while(new Date(playoffDate(start)).getUTCDay()!==6)start++;
  if(s===target)return start;
  used[s.a]=used[s.b]=start+playedOf(s);
 }
 return used[0]||0;
}
// the date of the next game of a series
const seriesDate=s=>playoffDate(playoffSlots(s)+playedOf(s));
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
 jrlAdvance();
 playoffDay();
 dailyMail();
 preDay();
 aiTransfers();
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
 const c=cupMine();if(c)add(c.date,c.opp,c.home,'Cup',c.time||matchTime(c.date,c.home,c.opp));
 // cup and play-off games already played
 for(const r of G.results)if(r.round===null)add(r.date,r.opp,r.home,/Cup/.test(r.label)?'Cup':'Main','',r);
 for(const[kind,tag]of[...RES.map(k=>[k,resName(k)]),['youth','Youth'],['yb','Youth B'],['yc','Youth C']])for(const m of sideMatches(kind))add(m.date,m.opp,m.home,tag,m.time,m.done,m.sure);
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
const isB=c=>!c.own&&!!pairOf(c.name);
// the order clubs qualify in: in the Divize the B teams go behind everyone else
const seedList=d=>{const t=table(d.id);return(d.tier===4?[...t.filter(c=>!isB(c)),...t.filter(isB)]:t).map(c=>G.clubs.indexOf(c));};
// coloured places in a table, and what they lead to
function zones(d){
 if(d.tier<=2)return{of:i=>i<6?'up':i<10?'mid':'risk',keys:[['up','1–6: quarter-finals'],['mid','7–10: preliminary round'],['risk','11–14: play-down']]};
 if(d.tier===3)return{of:i=>i<8?'up':'risk',keys:[['up','1–8: play-off'],['risk','9–12: play-down']]};
 const t=table(d.id),rank=i=>t.slice(0,i).filter(c=>!isB(c)).length;
 const r=regionNo(d.id);
 if(inFive(d))return{of:i=>i<4?'up':i===t.length-1?'down':'',keys:[['up','1–4: play-off for two places in the Divize (the next best goes up too if more clubs come down from the Divize)'],['down','Last: down to the district league']]};
 if(r&&d.tier===5){
  const halves=Object.keys(REGIONS).filter(id=>id[1]==='5'&&REGIONS[id]===r).length>1,ups=halves?1:2,downs=halves?1:2;
  return{of:i=>i<ups?'up':i>=t.length-downs?'down':'',keys:[['up',halves?'1st: promoted to the Divize':'1st and 2nd: promoted to the Divize'],
   ['down',halves?'Last: down to the district league (more if many come down from the Divize)':'Last two: down to the district league (more if many come down from the Divize)']]};
 }
 if(r&&d.tier===6){
  const two=r===1||r===6,keys=[['up',two?'1st and 2nd: promoted to the Regional League':'1st: promoted to the Regional League']];
  if(r===3)keys.push(['mid','2nd: the better of the two second-placed goes up too']);
  return{of:i=>i===0||two&&i===1?'up':i===1&&r===3?'mid':'',keys};
 }
 if(d.tier===5)return{of:i=>i===0?'up':i===1?'mid':i===t.length-1?'down':i===t.length-2?'risk':'',keys:[['up','1st: promoted to the Divize'],['mid','2nd: the best second-placed go up too'],['risk','Second last: the weakest go down too'],['down','Last: down to the district league']]};
 if(d.tier===6)return{of:i=>i===0?'up':'',keys:[['up','1st: promoted to the Regional League']]};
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
   for(const[a,b]of games){
    const k=derbyKind(a,b);
    if(k){
     const me=resIndex(k),opp=a===me?b:a,got=sideTake(k,r,opp,a===me,sideDate(k,r));
     if(got==='wait')continue;
     if(got){sideRecord(k,r,opp,a===me,got);continue;}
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
 const c=G.clubs[i],d=divOf(c.div),kept=c.games||[],rows=[],all=gamesOf(i,d);
 for(let r=0;r<Math.min(c.p,all.length);r++){
  const{g,r:round}=all[r],home=g[0]===i,opp=home?g[1]:g[0];
  let done=kept.find(m=>m.round===r);
  if(!done&&(opp===0||i===0)){const m=(G.results||[]).find(m=>m.round===r);if(m)done=i===0?m:{x:m.y,y:m.x,ot:m.ot};}
  rows.push({...done,opp,home,label:'R'+(r+1),date:leagueDates(d)[round]});
 }
 return[...rows,...kept.filter(m=>m.round===null)].sort((a,b)=>(a.date||0)-(b.date||0));
}
function nextGames(i){
 const c=G.clubs[i],d=divOf(c.div),rows=[];
 for(const[n,{g,r}]of gamesOf(i,d).entries())if(n>=c.p&&rows.length<5)rows.push({opp:g[0]===i?g[1]:g[0],home:g[0]===i,label:'R'+(n+1),date:leagueDates(d)[r]});
 const s=G.po&&!G.po.done&&G.po.stages.length?currentStage().find(s=>!over(s)&&(s.a===i||s.b===i)):null;
 if(s&&rows.length<5){const higher=s.a===i;rows.push({opp:higher?s.b:s.a,home:!!PATTERN[s.type][playedOf(s)]===higher,label:s.name,date:seriesDate(s)});}
  const cup=G.cup;
 const found=cup&&cupNextOf(i);
 if(found){const{m,slot}=found;rows.push({opp:m.a===i?m.b:m.a,home:m.a===i,label:'Czech Cup · '+cupRounds()[slot][0],date:cupDate(slot)});}
 return rows.sort((a,b)=>a.date-b.date).slice(0,5);
}
function simulate(a,b){
 const d=(clubRating(a)-clubRating(b))/5;
 let x=poisson(clamp(6+d,1,11)),y=poisson(clamp(6-d,1,11));
 const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 const end=ot?Math.random()<.35?'SO':'OT':'';
 record(a,b,x,y,end);logGame(a,b,x,y,end);creditGame(a,x);creditGame(b,y);
 return end;
}
// moves clubs between divisions and returns what happened to yours
// ---- where clubs are ----
// roughly the middle of each region: [degrees east, degrees north]
const PLACES={Prague:[14.45,50.08],'Central Bohemia':[14.6,50],'South Bohemia':[14.4,49.1],'Plzeň':[13.4,49.65],'Karlovy Vary':[12.8,50.2],'Ústí nad Labem':[13.8,50.5],Liberec:[15,50.75],'Hradec Králové':[15.9,50.35],Pardubice:[16.1,49.95],'Vysočina':[15.55,49.4],'South Moravia':[16.6,49.1],Olomouc:[17.2,49.75],'Zlín':[17.7,49.2],'Moravia-Silesia':[18.25,49.8]};
// for a club whose town is not known: the middle of the league it was first seen in
const PLACE_OF_DIV={L3W:[14,50],L3E:[17,49.6],L4A:[13.9,50.5],L4B:[14.3,49.4],L4C:[15.6,50.2],L4D:[16.3,49.4],L4E:[17.9,49.6]};
// the middle of each of the eight regions
const REGION_AREAS=[[13,49.9],[14.4,50.6],[14.45,50.05],[15.9,50.15],[14.9,49.3],[16.9,49.15],[17.2,49.65],[18.15,49.8]];
// the seventh Regional League group takes in both the Olomouc region and Moravia-Silesia
const GROUP_AREAS=[...REGION_AREAS.slice(0,6),[17.7,49.75]];
function placeOf(c){
 const name=mainName(c.name),team=TEAMS[name],spot=townPlace(team?.town||c.town);
 return spot||(team?.region?PLACES[team.region]:c.geo||(c.geo=PLACE_OF_DIV[c.div]||(c.region==='E'?[17,49.6]:[14.2,50])));
}
// the groups of a level are drawn anew every season. Národní liga: the twelve clubs furthest
// west and the twelve furthest east. Divize: each group has its home area and takes twelve clubs,
// shared out so that all the clubs together are as near to their area as possible
const AREAS={L4A:[14.2,50.5],L4B:[14.1,49.5],L4C:[15.8,50.2],L4D:[16.3,49.3],L4E:[17.9,49.6]};
// where the lower leagues of the layout in use are played
const REAL_GROUPS=[[13.3,49.75],[13.8,50.45],[14.95,50.7],[14.5,50.15],[16,50.2],[15.6,49.35],[14.45,49.1],[17,49.2],[17.9,49.75]];
const REAL_DISTRICTS=[[13.1,49.8],[14.9,50.75],[13.8,50.5],[14.3,50.1],[14.55,50.05],[15.8,50.4],[16.1,49.9],[14.4,49.05],[15.6,49.4],[16.6,49.15],[17.65,49.15],[18.3,49.75],[17.2,49.75]];
function placeLower(){
 const real=LAYOUT==='real';
 (real?REAL_GROUPS:GROUP_AREAS).forEach((a,i)=>AREAS['L5'+'ABCDEFGHI'[i]]=PLACE_OF_DIV['L5'+'ABCDEFGHI'[i]]=a);
 (real?REAL_DISTRICTS:REGION_AREAS).forEach((a,i)=>AREAS['L6'+'ABCDEFGHIJKLM'[i]]=PLACE_OF_DIV['L6'+'ABCDEFGHIJKLM'[i]]=a);
}
placeLower();
const far=(c,id)=>{const[x,y]=placeOf(c),[ax,ay]=AREAS[id];return((x-ax)*.65)**2+(y-ay)**2;};
// the line between West and East leans a little, as it does in the real groups
const eastness=c=>{const[x,y]=placeOf(c);return x-.2*y;};
function regroup(){
 // a swap must not put the B and C team of one club into the same group
 const stem=c=>pairOf(c.name)?.[0],meets=(c,o)=>!!stem(c)&&G.clubs.some(x=>x!==c&&x!==o&&x.div===o.div&&stem(x)===stem(c));
 const at=tier=>G.clubs.filter(c=>divOf(c.div)?.tier===tier);
 at(3).sort((a,b)=>eastness(a)-eastness(b)||a.name.localeCompare(b.name,'cs')).forEach((c,k,all)=>{c.div=k<all.length/2?'L3W':'L3E';c.region=c.div==='L3W'?'W':'E';});
 // start from the groups they are in and swap two clubs as long as that brings them closer to home
 // the Regional League groups and district leagues are shared out in the same way
 for(const four of LAYOUT==='real'?[at(4)]:[at(4),at(5).filter(c=>c.div!=='REG'),at(6)])
  for(let again=true,n=0;again&&n<50;n++){
   again=false;
   for(const a of four)for(const b of four){
    if(a.div!==b.div&&!meets(a,b)&&!meets(b,a)&&far(a,b.div)+far(b,a.div)<far(a,a.div)+far(b,b.div)-1e-9){[a.div,b.div]=[b.div,a.div];again=true;}
   }
  }
}
// Every club has a home for good: its district league (c.home) and its Regional League group (c.grp). It goes
// there whenever it comes down, and it can only go up into that group.
function assignHomes(){
 if(LAYOUT!=='real')return;
 const ids=tier=>DIVS.filter(d=>d.tier===tier).map(d=>d.id),closest=(c,list)=>list.reduce((a,b)=>far(c,b)<far(c,a)?b:a);
 const inRegion=(tier,r)=>ids(tier).filter(id=>regionNo(id)===r),stem=c=>mainName(c.name);
 const set=(c,home,grp)=>{c.home=home;c.grp=grp||closest(c,inRegion(5,regionNo(home)));};
 const fresh=G.clubs.filter(c=>!c.home||!c.grp);
 // a club in the lower leagues now is at home where it plays
 for(const c of fresh){
  const tier=c.div==='REG'?0:divOf(c.div)?.tier;
  if(tier===6)set(c,c.div);
  else if(tier===5)set(c,closest(c,inRegion(6,regionNo(c.div))),c.div);
 }
 // the others by their town; the teams of one club share a home
 for(const c of fresh)if(!c.home){
  const kin=G.clubs.find(o=>o!==c&&o.home&&stem(o)===stem(c));
  if(kin)set(c,kin.home,kin.grp);else set(c,closest(c,ids(6)));
 }
}
// is this the club's own league? Above the Regional Leagues every league is open to it
const homeFits=(c,id)=>{const t=divOf(id)?.tier;return LAYOUT!=='real'||!(t>4)||id===(t===5?c.grp:c.home);};
// The real rules, region by region: the two best Regional League teams go up to the Divize (the two winners
// where the group is played in halves). At least two go down to the district leagues, more if many come back
// from the Divize, and more district teams come up if places are left open.
// Region 5: when more clubs come down from the Divize into a group than it sent up, the clubs of that
// group that got furthest in the play-off go up as well, so that the group stays as big as it was.
// Those beaten in the second round come first, then the ones beaten in the first, by their place.
function fiveExtra(order,down4,up){
 const extra=[];
 if(!find('R5-2A'))return extra;
 const beaten=k=>new Set(allSeries().filter(s=>s.league==='R5'&&s.id[3]===k&&over(s)).map(s=>G.clubs[loser(s)])),far=beaten('2'),first=beaten('1');
 for(const id of FIVE){
  const mine=c=>order[id].includes(c),more=down4.filter(c=>c.grp===id).length-up.filter(mine).length,tooMany=order[id].length+more-divOf(id).base;
  const next=[...order[id].filter(c=>far.has(c)),...order[id].filter(c=>first.has(c))].filter(c=>!up.includes(c));
  extra.push(...next.slice(0,Math.max(0,Math.min(more,tooMany))));
 }
 // each of them needs a place: the weakest club left in the Divize that belongs to another region makes room
 const left=DIVIZE.flatMap(d=>order[d].map((c,place)=>({c,place}))).filter(({c})=>DIVIZE.includes(c.div)&&!down4.includes(c)&&!FIVE.includes(c.grp))
  .sort((a,b)=>b.place-a.place||a.c.pts-b.c.pts||byPoints(b.c,a.c));
 down4.push(...left.slice(0,extra.length).map(x=>x.c));
 return extra;
}
function moveRegions(order,groups,down4,toDivize,byRate){
 const plan=[];
 // region 5 first, as it can send one more Divize club down to another region
 for(const r of[5,1,2,3,4,6,7]){
  const five=groups(5).filter(id=>regionNo(id)===r),six=groups(6).filter(id=>regionNo(id)===r),halves=five.length>1;
  // region 5 sends the two winners of its play-off
  const finals=r===5?['A','B'].map(x=>find('R5-2'+x)).filter(s=>s&&over(s)):[];
  const up=finals.length===2?finals.map(s=>G.clubs[winner(s)]):five.flatMap(id=>order[id].slice(0,halves?1:2));
  if(finals.length===2)up.push(...fiveExtra(order,down4,up));
  // district teams: the winners, then the best of those next in line
  const next=six.flatMap(id=>order[id].map((c,place)=>({c,place:r===3&&place===1?1:place})))
   .sort((a,b)=>a.place-b.place||byRate(a.c,b.c)).map(x=>x.c);
  for(const id of five){
   const size=divOf(id).base,home=down4.filter(c=>c.grp===id),usual=halves?1:Math.max(six.length,risers(r));
   const left=order[id].length-order[id].filter(c=>up.includes(c)).length+home.length;
   const out=Math.max(halves?1:2,Math.min(left+usual-size,Math.floor(order[id].length/2)));
   const low=[...order[id]].reverse().filter(c=>!up.includes(c)).slice(0,out);
   const rise=next.filter(c=>c.grp===id).slice(0,Math.max(usual,size-left+low.length));
   plan.push({id,home,low,rise});
  }
  for(const c of up)toDivize.push(c);
 }
 for(const c of[...toDivize,...down4])c.div='';
 for(const p of plan)for(const c of[...p.low,...p.rise])c.div='';
 const holes=DIVIZE.flatMap(id=>Array(Math.max(0,divOf(id).size-members(id).length)).fill(id));
 toDivize.forEach((c,k)=>c.div=holes[k]||DIVIZE.at(-1));
 for(const{id,home,low,rise}of plan){
  for(const c of[...home,...rise])c.div=id;
  for(const c of low)c.div=c.home;
 }
 for(const d of DIVS)if(d.tier>4)d.size=Math.max(6,members(d.id).length);
}
function promoteAndRelegate(){
 const before=myDiv(),club=i=>G.clubs[i],win=id=>club(winner(find(id))),lose=id=>club(loser(find(id)));
 assignHomes();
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
 // Divize, Regional League and district leagues: everyone who moves is picked from the final tables
 const groups=tier=>DIVS.filter(d=>d.tier===tier).map(d=>d.id);
 const tenths=DIVIZE.map(d=>order[d][9]).sort(byPoints).slice(1);
 const down4=[...DIVIZE.flatMap(d=>order[d].slice(10)),...tenths];
 // the lower groups differ in size, so clubs from different ones are compared by points per game
 const byRate=(a,b)=>b.pts/(b.p||1)-a.pts/(a.p||1)||byPoints(a,b);
 if(LAYOUT==='real')moveRegions(order,groups,down4,toDivize,byRate);
 else{
  // every group winner goes up, with the best of the second placed until the Divize places are filled
  const up5=[...groups(5).map(id=>order[id][0]),...groups(5).map(id=>order[id][1]).sort(byRate).slice(0,down4.length-groups(5).length)];
  // every district winner comes up, so as many go down: each last placed and the weakest second last
  const up6=groups(6).map(id=>order[id][0]),down5=[...groups(5).map(id=>order[id].at(-1)),...groups(5).map(id=>order[id].at(-2)).sort(byRate).slice(groups(5).length-up6.length)];
  for(const c of[...toDivize,...down4,...up5,...down5,...up6])c.div='';
  const place=(list,ids)=>{
   const holes=ids.flatMap(id=>Array(Math.max(0,divOf(id).size-members(id).length)).fill(id));
   list.forEach((c,k)=>c.div=holes[k]||ids[ids.length-1]);
  };
  place([...toDivize,...up5],DIVIZE);
  place([...down4,...up6],groups(5));
  place(down5,groups(6));
 }
 // a B team that somehow stood higher changes places with the best other club of the Divize
 for(const b of G.clubs.filter(c=>isB(c)&&divOf(c.div).tier<4)){
  const up=G.clubs.filter(c=>divOf(c.div).tier===4&&!isB(c)).sort(byPoints)[0];
  [b.div,up.div]=[up.div,b.div];
 }
 const lost=separateReserves();
 if(LAYOUT==='real')for(const d of DIVS)if(d.tier>4)d.size=Math.max(6,members(d.id).length);
 fillGroups();
 assignHomes();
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
 const x=b.name.slice(-1);
 if(G.teamLines)delete G.teamLines[x.toLowerCase()];
 for(const role in G.staff||{})if(STAFF[role]?.team===x)delete G.staff[role];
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
// a B or C team plays in the Divize at the highest and always below its main team; the two never share a
// group. One that does not fit changes places with a club from the right level.
function separateReserves(){
 let news='';
 const tierOfClub=c=>divOf(c.div).tier;
 const spare=list=>list.filter(c=>c!==G.clubs[0]&&!isB(c)&&!RES.some(k=>reserveOf(G.clubs.indexOf(c),k.toUpperCase())>=0)).sort(byPoints).pop();
 for(let m=0;m<G.clubs.length;m++)for(const x of RES.map(k=>k.toUpperCase())){
  const r=reserveOf(m,x);if(r<0)continue;
  const main=G.clubs[m],b=G.clubs[r],others=RES.map(k=>k.toUpperCase()).filter(y=>y!==x).map(y=>G.clubs[reserveOf(m,y)]).filter(Boolean),shares=id=>others.some(o=>o.div===id),low=Math.max(4,tierOfClub(main)+1);
  // teams of one club may share a district league, as they do in real life
  const clash=shares(b.div)&&b.div!=='REG'&&tierOfClub(b)<6;
  if(b.div!=='REG'&&tierOfClub(b)>=low&&!clash)continue;
  // you run this reserve team yourself, so it is the main team that stays up
  if(r===0&&b.div!=='REG'){
   const higher=G.clubs.filter(c=>c.div!=='REG'&&tierOfClub(c)<tierOfClub(b)),up=LAYOUT==='real'?spare(higher.filter(c=>homeFits(c,main.div)&&homeFits(main,c.div))):spare(higher);
   if(up&&tierOfClub(main)>=tierOfClub(b))[main.div,up.div]=[up.div,main.div];
   else if(LAYOUT==='real'&&tierOfClub(main)>=tierOfClub(b)){
    // no straight swap: your main team goes up within its own region
    if(tierOfClub(b)===6)main.div=main.grp;
    else{const far4=spare(G.clubs.filter(c=>c.div!=='REG'&&tierOfClub(c)===4));if(far4){main.div=far4.div;far4.div=far4.grp;}}
   }
   continue;
  }
  // a reserve team cannot go up past a main team in the district league: the next best goes up instead
  if(low>6&&LAYOUT==='real'&&tierOfClub(b)===5){
   const old=b.div;b.div=b.home&&divOf(b.home)?.tier===6?b.home:main.div;
   const next=spare(G.clubs.filter(c=>c.div===b.div&&c.grp===old));if(next)next.div=old;continue;
  }
  if(low>6){if(tierOfClub(b)===6&&!clash)continue;if(m===0)news+=loseReserve(r);else b.div='REG';continue;}
  let down;
  for(const home of LAYOUT==='real'?[true]:[false])for(let t=low;t<=6&&!down;t++)down=spare(G.clubs.filter(c=>c.div!=='REG'&&tierOfClub(c)===t&&!shares(c.div)&&(!home||homeFits(c,b.div)&&homeFits(b,c.div))));
  if(down)[b.div,down.div]=[down.div,b.div];
  else if(LAYOUT==='real'){
   // never into another region: the team goes to its own league, and if that leaves the Divize or higher
   // short, one more team comes up
   const to=[low<=5?b.grp:null,b.home].find(id=>id&&(!shares(id)||divOf(id).tier===6));
   if(to){const old=b.div,short=tierOfClub(b)<5;b.div=to;
    if(short){const up=spare(G.clubs.filter(c=>c!==b&&c.div!=='REG'&&tierOfClub(c)===5));if(up)up.div=old;}}
  }
 }
 return news;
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
// computer clubs buy from each other and sign free agents, from 1 August to the end of January
const marketOpen=()=>{const m=new Date(today()).getUTCMonth();return m>=7||m===0;};
function aiTransfers(){
 if(!marketOpen())return;
 const month=new Date(today()).getUTCMonth(),deals=month===7?2+rnd(3):month===8?1+rnd(2):rnd(10)<4?1:0;
 const mine=myResIds(),open=G.clubs.map((c,i)=>i).filter(i=>{const c=G.clubs[i];return i&&!c.gone&&c.div!=='REG'&&!mine.includes(i)&&c.players?.length;});
 // nobody the manager is dealing with, or lent out, changes club behind his back
 const taken=new Set([...(G.listed||[]),...bids(),...preSigned()].map(x=>x.id).concat(G.squad.map(p=>p.loan?.stand)));
 const free=q=>!q.fromMain&&!q.fromYouth&&!q.loan&&!q.pre&&q.moved!==G.season&&!taken.has(q.id);
 const done=[];
 for(let n=0,tries=0;n<deals&&tries<deals*8;tries++){
  const move=aiMove(open,free);
  if(move){done.push(move);n++;}
 }
 if(done.length){numberAll();moveNews(done);}
 weekMoves();
}
function aiMove(open,free){
 const i=open[rnd(open.length)],to=G.clubs[i],gk=rnd(8)===0;
 const weak=to.players.filter(q=>!q.gk===!gk&&free(q)).sort((a,b)=>rating(a)-rating(b))[0];
 if(!weak)return;
 const good=q=>!q.gk===!gk&&free(q)&&rating(q)>=rating(weak)+3&&rating(q)<=to.level+10&&(!realOnly(to)||q.real);
 let from=null,list=[];
 if(rnd(100)<45)list=(G.market||[]).filter(good);
 else for(let t=0;t<12&&!list.length;t++){
  const j=open[rnd(open.length)],c=G.clubs[j];
  if(j===i||c.level>to.level||c.players.length<18)continue;
  list=c.players.filter(good);if(list.length)from=j;
 }
 if(!list.length)return;
 const p=list.sort((a,b)=>rating(b)-rating(a))[rnd(Math.min(3,list.length))];
 if(from===null)G.market=G.market.filter(q=>q!==p);
 else{
  const c=G.clubs[from];
  if(realOnly(c)){c.players.splice(c.players.indexOf(p),1);callUp(from,c.players);}
  else c.players[c.players.indexOf(p)]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
 }
 to.players[to.players.indexOf(weak)]=p;
 // a real player who makes way can still be signed by someone
 if(weak.real){delete weak.salary;delete weak.until;weak.num=0;weak.freed=G.season;G.market.push(weak);}
 p.num=0;p.moved=G.season;delete p.salary;delete p.until;delete p.freed;
 return{name:p.name,age:p.age,r:rating(p),from:from===null?null:G.clubs[from].name,to:to.name,near:[to.div,from===null?null:G.clubs[from].div]};
}
const moveLine=m=>m.from?`${m.name} (${m.r}) moves from ${m.from} to ${m.to}.`:`${m.name} (${m.r}) signs for ${m.to} as a free agent.`;
function moveNews(done){
 G.moves=(G.moves||[]).concat(done);
 // a move in your own league is news at once
 const m=done.find(m=>m.near.includes(G.clubs[0].div));
 if(m)headline('Transfers',`${m.to} sign ${m.name}`,moveLine(m),[`${m.name} is ${m.age} years old and has a rating of ${m.r}.`]);
}
// once a week the biggest moves of the other clubs
function weekMoves(){
 G.movesFrom=G.movesFrom||today();
 if(today()-G.movesFrom<7*DAY||!G.moves?.length)return;
 const top=[...G.moves].sort((a,b)=>b.r-a.r);
 headline('Transfers','Transfer round-up',`Moves between other clubs this week: ${top.length}.`,top.slice(0,8).map(moveLine));
 G.moves=[];G.movesFrom=today();
}
function adjustClubs(){
 const mine=myResIds(),myTeam=clubRating(0),myDivision=G.clubs[0].div;
 G.clubs.forEach((c,i)=>{
  if(!i)return;
  const tier=divOf(c.div).tier;
  // a good season makes a club ambitious, a bad one careful
  if(c.p)c.form=clamp(c.form+((c.w+c.ow)/c.p>.65?1:(c.w+c.ow)/c.p<.3?-1:0),-6,8);
  let target=LEVEL[tier]+c.form;
  // clubs in your league will not watch you run away with it
  if(c.div===myDivision&&tier<7)target=clamp(myTeam-5+c.form*.8,target,LEVEL[tier]+14);
  c.level=Math.round(c.level+(target-c.level)*.6);
  // nobody touches the players of your own B team behind your back
  if(mine.includes(i))return;
  c.players.forEach(summerTraining);
  // Superliga clubs with real squads bring through only their own people
  if(!realOnly(c))planSquad(c,c.level);
 });
}
// fills the pyramid with computer clubs; your club starts in 4th league A
// careers from before the Regional and district leagues get their clubs, with the rounds gone by played
function addRegions(){
 if(G.clubs.some(c=>/^L[56]/.test(c.div)))return;
 const taken=new Set(G.clubs.map(c=>c.name)),fresh=DIVS.filter(d=>d.tier>4);
 for(const d of fresh){
  const names=namesIn(d.id);
  for(let k=0;k<d.size;k++){
   newClub(d.id,'W',G.clubs[1].tactics);
   const c=G.clubs[G.clubs.length-1],pair=pairOf(names[k]||''),main=pair&&G.clubs.find(x=>x.name===pair[0]);
   if(names[k]&&!taken.has(names[k])&&!(main&&divOf(main.div).tier>=d.tier))c.name=names[k];
   taken.add(c.name);
  }
 }
 const share=G.po?1:G.clubs[0].p/roundsTotal();
 for(const d of fresh)for(let r=0;r<Math.round(share*roundsIn(d));r++)for(const[a,b]of fixtures(r,d.id))simulate(a,b);
}
// careers saved while there were eight Regional League groups lose the last one
function removeEighthGroup(){
 if(!G.clubs.some(c=>c.div==='L5H'))return;
 if(G.clubs[0].div==='L5H'){const other=G.clubs.filter(c=>c.div==='L5G'&&!isB(c)).sort(byPoints).pop();other.div='L5H';G.clubs[0].div='L5G';}
 for(const c of G.clubs)if(c.div==='L5H')c.div='REG';
}
// Careers from before the real Regional and district leagues move into them. The clubs are kept and take
// the real names; yours and your B and C teams keep their names and players.
function toRealLeagues(){
 if(G.layout==='real')return;
 const me=G.clubs[0],lowerDiv=c=>divOf(c.div)?.tier>4;
 for(const c of G.clubs)if(lowerDiv(c))c.tier0=divOf(c.div).tier;
 const own=[0,...RES.map(k=>resIndex(k)).filter(i=>i>0)].map(i=>G.clubs[i]).filter(lowerDiv),moved=lowerDiv(me);
 const pool=G.clubs.filter(c=>!c.gone&&!own.includes(c)&&lowerDiv(c));
 setLayout('real');for(const d of DIVS)if(d.base)d.size=d.base;G.layout='real';
 const fresh=DIVS.filter(d=>d.tier>4),slots=fresh.map(d=>[d,namesIn(d.id)]),placed=new Map();
 const put=(c,d)=>{c.div=d.id;placed.set(d.id,[...placed.get(d.id)||[],c]);};
 const count=d=>(placed.get(d.id)||[]).length,tierWanted=c=>c===me?0:1;
 // yours first: the real league that has the name, or the nearest one of the same level with the best fit
 for(const c of own.sort((a,b)=>tierWanted(a)-tierWanted(b))){
  const found=slots.find(([,names])=>names.includes(c.name));
  const near=()=>[...fresh].filter(d=>d.tier===(c.tier0||6)).sort((a,b)=>far(c,a.id)-far(c,b.id))[0];
  put(c,found?found[0]:near());
 }
 // every real league is filled with its own clubs; spare places get other names
 const taken=new Set(G.clubs.filter(c=>own.includes(c)||!pool.includes(c)).map(c=>c.name)),spare=[...pool];
 const take=name=>{const k=spare.findIndex(c=>c.name===name);return spare.splice(k<0?spare.length-1:k,1)[0];};
 const wanted=[];
 for(const[d,names]of slots)for(const name of names){
  const pair=pairOf(name),main=pair&&G.clubs.find(x=>x.name===pair[0]);
  if(!taken.has(name)&&!(main&&divOf(main.div)?.tier>=d.tier))wanted.push([d,name]);
 }
 // clubs that already bear a real name keep their players
 const open=wanted.filter(([d,name])=>{
  const k=spare.findIndex(c=>c.name===name);
  if(k<0||count(d)>=d.size)return true;
  put(spare.splice(k,1)[0],d);taken.add(name);return false;
 });
 for(const[d,name]of open){
  if(count(d)>=d.size||taken.has(name))continue;
  if(!spare.length){newClub(d.id,'W',G.clubs[1].tactics);spare.push(G.clubs[G.clubs.length-1]);}
  const c=spare.pop();c.name=name;delete c.geo;taken.add(name);put(c,d);
 }
 for(const d of fresh)while(count(d)<d.size){
  if(!spare.length){newClub(d.id,'W',G.clubs[1].tactics);spare.push(G.clubs[G.clubs.length-1]);}
  const c=spare.pop();c.name=freeNames()[0]||c.name;put(c,d);
 }
 for(const c of spare)c.div='REG';
 for(const c of G.clubs)delete c.tier0;
 if(moved){newSeason();G.news=`The Regional and district leagues are now as in real life. Your club plays in the ${myDiv().name}, and the season starts again.`;return;}
 // the others catch up with the rounds gone by
 const share=G.po?1:roundsTotal()?G.clubs[0].p/roundsTotal():0;
 for(const c of G.clubs)if(lowerDiv(c))Object.assign(c,{p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0,games:[]});
 for(const d of fresh){for(let r=0;r<Math.round(share*roundsIn(d));r++)for(const[a,b]of fixtures(r,d.id))simulate(a,b);if(G.po?.seeds)G.po.seeds[d.id]=seedList(d);}
}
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
    region:['L3W','L4A','L4B','L4C'].includes(d.id)||d.tier>4&&AREAS[d.id][0]<15.9?'W':['L3E','L4D','L4E'].includes(d.id)||d.tier>4?'E':pick(['W','E']),
    tactics:{formation:pick(Object.keys(FORMATIONS)),mentality:pick(Object.keys(MENTALITY)),press:pick(['Low','Normal','High']),shoot:pick(Object.keys(SHOOTING))}});
  }
 }
 realNames();
 if(fixedStart)G.clubs.forEach((c,i)=>{if(i){c.form=startForm(c.name);c.level=LEVEL[divOf(c.div).tier]+c.form;}});
}
