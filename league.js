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
 LAYOUT=layout;forget();
 DIVS.splice(DIVS.findIndex(d=>d.tier===5),Infinity,...(layout==='real'?REAL_LOWER:OLD_LOWER));
 placeLower();
}
// the Regional and district leagues change size from season to season, as they do in real life
function fitSizes(){forget();if(LAYOUT==='real')for(const d of REAL_LOWER)d.size=G?.clubs?.filter(c=>c.div===d.id).length||d.base;}
// by tier: typical player rating
const LEVEL={1:74,2:65,3:57,4:49,5:43,6:37};

// not played out: it only holds B teams that had to make way for their main team
const REG_LEAGUE={id:'REG',name:'Regional league',tier:5,size:12};
// ---- what is asked for again and again is worked out once ----
// Who meets whom and when depends only on the season, the clubs and their leagues. None of that changes while a day
// passes, a match is settled or a page is drawn, so for that time the answers are remembered. A fingerprint of the
// clubs taken at the start tells whether those from before are still good.
const LORE={deep:0,key:0,g:null,m:new Map()};
const forget=()=>{LORE.key=0;LORE.m.clear();};
function fingerprint(){
 let h=G.season*7919+G.clubs.length;
 for(const c of G.clubs){const s=c.name||'',d=c.div||'';h=Math.imul(h^(s.length*131+(s.charCodeAt(0)||0)*7+(s.charCodeAt(s.length>>1)||0)*3+(s.charCodeAt(s.length-1)||0)),16777619);h=Math.imul(h^(d.charCodeAt(1)*31+(d.charCodeAt(2)||0)+(c.gone?977:0)+d.length*53),16777619);}
 for(const d of DIVS)h=Math.imul(h^d.size,16777619);
 return h^(G.cup?.v||0);
}
function withLore(work){
 if(!LORE.deep){const k=fingerprint();if(k!==LORE.key||LORE.g!==G){LORE.m.clear();LORE.key=k;LORE.g=G;}}
 LORE.deep++;try{return work();}finally{LORE.deep--;}
}
// Work that gives clubs new leagues has to see every change at once: nothing is remembered while it goes on
function withoutLore(work){
 const deep=LORE.deep;LORE.deep=0;forget();
 try{return work();}finally{LORE.deep=deep;forget();}
}
const recall=(key,make)=>{if(!LORE.deep)return make();let v=LORE.m.get(key);if(v===undefined)LORE.m.set(key,v=make());return v;};
const divOf=id=>DIVS.find(d=>d.id===id)||(id==='REG'?REG_LEAGUE:undefined);
const myDiv=()=>divOf(G.clubs[0].div);
// club numbers in a division; your club, number 0, comes first in its own
const members=id=>recall('m'+id,()=>G.clubs.map((c,i)=>c.div===id?i:-1).filter(i=>i>=0));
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
const fixtures=(r,id=G.clubs[0].div)=>recall('f'+r+id,()=>drawRound(r,id));
function drawRound(r,id){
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
const leagueDates=(div=myDiv())=>recall('d'+div.id,()=>setDates(div));
function setDates(div){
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
// Play-off games: weekends, holidays and Wednesdays, but not on a day of the cup. Every league starts after one free
// weekend, and region 5 a week after its own season
const playoffDayOf=t=>(weekend(t)||holiday(t)||new Date(t).getUTCDay()===3)&&!cupDates().includes(t);
const playoffStart=league=>league==='R5'?leagueDates(divOf(FIVE[0])).at(-1)+WEEK:seasonBlocks()[1].at(-1)+2*WEEK;
function playoffDate(slot,from=playoffStart(inFive(myDiv())?'R5':'L1')){
 for(let t=from;;t+=DAY)if(playoffDayOf(t)&&!slot--)return t;
}
// The date of game k of a series, never on three days running. Two matches with the goals added together are played in
// one weekend, and the Superfinále on a Saturday
function gameDate(s,k){
 let from=s.from||playoffStart(s.league);const sat=isAgg(s)||s.type==='bo1';
 if(sat)while(new Date(from).getUTCDay()!==6)from+=DAY;
 if(sat)return from+(isAgg(s)?(k-(s.base||0))*DAY:0);
 const days=[];
 for(let t=from;days.length<=k-(s.base||0);t+=DAY)if(playoffDayOf(t)&&!(days.at(-1)===t-DAY&&days.at(-2)===t-2*DAY))days.push(t);
 return days.at(-1);
}
const seriesDate=s=>gameDate(s,playedOf(s));
// the day of your next league or play-off match
function leagueNextDate(){
 if(!G.po){const r=Math.min(G.round,roundsTotal()-1);return roundSlot(0,r)?.date??leagueDates()[r];}
 const s=mySeries();
 return s?seriesDate(s):seasonEndDay();
}
// the day of your next match of any kind
function nextDate(){const f=friendlyNext();if(f)return f.date;const c=cupMine();return c&&(!leagueNext()||c.date<leagueNextDate())?c.date:leagueNextDate();}
// ---- day by day: the game has a date of its own, which moves towards the next match ----
// the season runs from 1 July to 30 June, when contracts run out
const seasonStart=()=>Date.UTC(seasonStartYear(),6,1);
const seasonEndDay=()=>Date.UTC(seasonStartYear()+1,5,30);
// there is still a day or a match to come before the new season
const daysLeft=()=>!!nextGame()||today()<seasonEndDay();
// no training between your last match and the pre-season
const summerBreak=date=>!preOn(date)&&!nextGame()&&!(G.po&&!G.po.done);
function today(){
 // careers saved before there were days start from their last match
 if(!G.date)G.date=G.po?nextDate()-DAY:G.round?leagueDates()[G.round-1]:seasonStart();
 return G.date;
}
const recoveryShare=level=>.08+(level-1)*.0075;
// everything that happens overnight
const newDay=()=>{saveRun=null;withLore(dayPasses);};
function dayPasses(){
 // a share of the lost fitness comes back, so tired players recover fastest
 const share=(recoveryShare(G.fac.medical)+staffPower('doctor')*.004)*(sessionOn(G.date)?.recover??1);
 for(const p of G.squad)p.fit=Math.min(100,p.fit+Math.ceil((100-p.fit)*share));
 numberNew();
 trainDay();
 reserveDay();
 healthDay();
 scoutDay();
 cupCatchUp();cupFarewell();
 // yesterday's B and youth matches that you did not watch are played
 sidePass(G.date);summerDay();
 if(G.jr)jrAdvance();
 jrlAdvance();
 playoffDay();
 dailyMail();
 preDay();
 ambitionDay();
 offerDay();
 coachDay();
 tooOldNote();
 aiRenewals();
 aiTransfers();
 aiPreDay();
 bidsDay();
 staffBidsDay();
 trackOwn();
}
// stops early when a cup draw brings a match nearer
function advanceTo(date){while(today()<date&&(!nextGame()||today()<nextDate())){G.date+=DAY;newDay();}}
// the coming week, for the home page, with the matches of all three teams
function weekMatches(){
 const list=[],add=(date,i,home,tag,time,done,sure,me=G.clubs[0].name)=>list.push({date,i,home,tag,time,done,sure,me});
 if(!G.po)for(let r=Math.max(0,G.round-2);r<roundsTotal();r++){
  const s=roundSlot(0,r);if(!s)continue;
  add(s.date,s.opp,s.home,'Main',s.time,r<G.round?G.results.find(x=>x.round===r):null);
 }
 else for(const m of seriesGames())add(m.date,m.opp,m.home,'Main',m.time,null,m.sure);
 const c=cupMine();if(c)add(c.date,c.opp,c.home,'Cup',c.time||matchTime(c.date,c.home,c.opp));
 for(const f of friendlies())if(f.s==='yes'||f.s==='done')add(f.date,f.opp,f.home,f.k==='youth'?'U19 friendly':'Friendly',f.time,f.s==='done'?f:null);
 // cup and play-off games already played
 for(const r of G.results)if(r.round===null)add(r.date,r.opp,r.home,/Cup/.test(r.label)?'Cup':'Main','',r);
 for(const[kind,tag]of[...RES.map(k=>[k,resName(k)]),['youth','Youth'],['yb','Youth B'],['yc','Youth C']])for(const m of sideMatches(kind))add(m.date,m.opp,m.home,tag,m.time,m.done,m.sure,sideName(kind));
 return list;
}
function weekStrip(){
 const from=today(),list=weekMatches();
 return`<div class="week">${Array.from({length:7},(_,k)=>{
  const t=from+k*DAY,on=list.filter(m=>m.date===t);
  return`<div class="${k?'':'now'} ${on.length?'match':''}"><small>${k?dayLong(t).slice(0,3):'Today'}</small><b>${dayShort(t)}</b>${on.map(m=>`<div class="wm" title="${G.clubs[m.i].name}"><small class="wt">${m.tag}</small>${crest(G.clubs[m.i].name,26)}<small>${m.done?fxScore(m.done,{me:m.me,opp:G.clubs[m.i].name,home:m.home}):m.time||''}</small><small>${m.home?'home':'away'}</small>${m.sure===false?'<small>if needed</small>':''}</div>`).join('')}${on.some(m=>m.tag==='Main'||m.tag==='Cup')||summerBreak(t)?'':`<div class="wm train" title="${SESSIONS[sessionKey(t)].name}"><i aria-hidden="true">${SESSIONS[sessionKey(t)].icon}</i><small>${SESSIONS[sessionKey(t)].name}</small></div>`}${holiday(t)?'<small>Holiday</small>':''}</div>`;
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
// ---- several teams of one club (Soutěžní řád of Český florbal, article 3.8) ----
// The teams of a reserve team's club that stand above it: its main team and the reserve teams with an earlier letter
function teamsAbove(c){
 const pair=!c.own&&pairOf(c.name);if(!pair)return[];
 const[main,x]=pair,names=[main,...RES.map(k=>k.toUpperCase()).filter(k=>k<x).map(k=>reserveName(main,k))];
 return names.map((n,k)=>n&&G.clubs.find(o=>o!==c&&o.name===n&&!o.gone&&!o.own&&o.div!=='REG'&&(k>0||!isB(o)))).filter(Boolean);
}
// A reserve team cannot go up into the league of a higher team of its club, and never past its main team: in the tables
// and the play-offs it is passed over, as every B team is in the Divize. (Two reserve teams that share a district
// league are one club's place: see twoTeams.)
function heldBack(c){
 const t=divOf(c.div)?.tier;if(!(t>4)||c.div==='REG'||c===G.clubs[0])return false;
 return teamsAbove(c).some(h=>{const th=divOf(h.div)?.tier;return th===t-1||!isB(h)&&th>=t-1;});
}
// the order clubs qualify in: in the Divize the B teams go behind everyone else
const seedList=d=>{const t=table(d.id),last=d.tier===4?isB:d.tier>4?heldBack:null;return(last?[...t.filter(c=>!last(c)),...t.filter(last)]:t).map(c=>G.clubs.indexOf(c));};
// coloured places in a table, and what they lead to
function zones(d){
 if(d.tier<=2)return{of:i=>i<6?'up':i<10?'mid':'risk',keys:[['up','1–6: quarter-finals'],['mid','7–10: preliminary round'],['risk','11–14: play-down']]};
 if(d.tier===3)return{of:i=>i<8?'up':'risk',keys:[['up','1–8: play-off'],['risk','9–12: play-down']]};
 const t=table(d.id),rank=i=>t.slice(0,i).filter(c=>!isB(c)).length;
 const r=regionNo(d.id);
 // below the Divize: a reserve team that cannot go up is passed over, and the next one takes its place
 const held=d.tier>4?t.map(heldBack):[],place=i=>{let n=0;for(let k=0;k<i;k++)if(!held[k])n++;return n;},first=n=>i=>!held[i]&&place(i)<n;
 const note=keys=>held.some(Boolean)?[...keys,['none','A reserve team cannot go up while a higher team of its club plays one league above: the next team takes its place']]:keys;
 if(inFive(d))return{of:i=>i===t.length-1?'down':first(4)(i)?'up':'',keys:note([['up','1–4: play-off for two places in the Divize (the next best goes up too if more clubs come down from the Divize)'],['down','Last: down to the district league']])};
 if(r&&d.tier===5){
  const halves=Object.keys(REGIONS).filter(id=>id[1]==='5'&&REGIONS[id]===r).length>1,ups=halves?1:2,downs=halves?1:2;
  return{of:i=>i>=t.length-downs?'down':first(ups)(i)?'up':'',keys:note([['up',halves?'1st: promoted to the Divize':'1st and 2nd: promoted to the Divize'],
   ['down',halves?'Last: down to the district league (more if many come down from the Divize)':'Last two: down to the district league (more if many come down from the Divize)']])};
 }
 if(r&&d.tier===6){
  const two=r===1||r===6,keys=[['up',two?'1st and 2nd: promoted to the Regional League':'1st: promoted to the Regional League']];
  if(r===3)keys.push(['mid','2nd: the better of the two second-placed goes up too']);
  return{of:i=>first(two?2:1)(i)?'up':r===3&&!held[i]&&place(i)===1?'mid':'',keys:note(keys)};
 }
 if(d.tier===5)return{of:i=>i===t.length-1?'down':i===t.length-2?'risk':first(1)(i)?'up':!held[i]&&place(i)===1?'mid':'',keys:note([['up','1st: promoted to the Divize'],['mid','2nd: the best second-placed go up too'],['risk','Second last: the weakest go down too'],['down','Last: down to the district league']])};
 if(d.tier===6)return{of:i=>first(1)(i)?'up':'',keys:note([['up','1st: promoted to the Regional League']])};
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
    simulate(a,b,k);
   }
  }
 }
}
// every game a club has played this season, for its info card
function logGame(a,b,x,y,ot,label,day){
 const s=label&&!day&&allSeries().find(s=>!over(s)&&[s.a,s.b].includes(a)&&[s.a,s.b].includes(b)),date=day||(s?seriesDate(s):null);
 for(const[i,opp,home,f,ag]of[[a,b,true,x,y],[b,a,false,y,x]])(G.clubs[i].games=G.clubs[i].games||[]).push({opp,home,x:f,y:ag,round:label?null:G.clubs[i].p-1,...(ot?{ot}:{}),...(label?{label,date}:{})});
}
// your own results also tell the story of games played before clubs kept their own list
function pastGames(i){
 const c=G.clubs[i],d=divOf(c.div),kept=c.games||[],rows=[],all=gamesOf(i,d);
 for(let r=0;r<Math.min(c.p,all.length);r++){
  const{g,r:round}=all[r],home=g[0]===i,opp=home?g[1]:g[0];
  let done=kept.find(m=>m.round===r);
  if(!done&&(opp===0||i===0)){const m=(G.results||[]).find(m=>m.round===r);if(m)done=i===0?m:{x:m.y,y:m.x,ot:m.ot};}
  // (at: its place in the club's own list)
  rows.push({...done,opp,home,label:'R'+(r+1),date:leagueDates(d)[round],at:kept.indexOf(done)});
 }
 return[...rows,...kept.map((m,at)=>({...m,at})).filter(m=>m.round===null)].sort((a,b)=>(a.date||0)-(b.date||0));
}
function nextGames(i){
 const c=G.clubs[i],d=divOf(c.div),rows=[];
 for(const[n,{g,r}]of gamesOf(i,d).entries())if(n>=c.p&&rows.length<5)rows.push({opp:g[0]===i?g[1]:g[0],home:g[0]===i,label:'R'+(n+1),date:leagueDates(d)[r]});
 const s=G.po&&!G.po.done?allSeries().find(s=>!over(s)&&(s.a===i||s.b===i)):null;
 if(s&&rows.length<5){const higher=s.a===i;rows.push({opp:higher?s.b:s.a,home:!!PATTERN[s.type][playedOf(s)]===higher,label:s.name,date:seriesDate(s)});}
  const cup=G.cup;
 const found=cup&&cupNextOf(i);
 if(found){const{m,slot}=found;rows.push({opp:m.a===i?m.b:m.a,home:m.a===i,label:'Czech Cup · '+cupRounds()[slot][0],date:cupDate(slot)});}
 return rows.sort((a,b)=>a.date-b.date).slice(0,5);
}
// kind: one of your reserve teams plays in it, and the statistics are kept
function simulate(a,b,kind){
 const d=(clubRating(a)-clubRating(b))/5;
 let[x,y]=madeUpScore(d);
 const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 // the regional and district leagues go straight to penalty shots; the deciding one is nobody's goal
 const end=ot?Math.random()<.35||!OVERTIME[leagueRules(tierOf(a))].minutes?'SO':'OT':'',shot=end==='SO'?1:0;
 record(a,b,x,y,end);logGame(a,b,x,y,end);
 const fa=x-(x>y?shot:0),fb=y-(y>x?shot:0),seen=[creditGame(a,fa,fb),creditGame(b,fb,fa)];
 if(kind)keepReserve(a,b,tellReserve(kind,a,b,x,y,end,seen));
 else keepBrief(a,seen,leagueMinutes(tierOf(a)),OVERTIME[leagueRules(tierOf(a))].minutes);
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
 const at=tier=>G.clubs.filter(c=>divOf(c.div)?.tier===tier);
 at(3).sort((a,b)=>eastness(a)-eastness(b)||a.name.localeCompare(b.name,'cs')).forEach((c,k,all)=>{c.div=k<all.length/2?'L3W':'L3E';c.region=c.div==='L3W'?'W':'E';});
 // start from the groups they are in and swap two clubs as long as that brings them closer to home
 // the Regional League groups and district leagues are shared out in the same way
 for(const four of LAYOUT==='real'?[at(4)]:[at(4),at(5).filter(c=>c.div!=='REG'),at(6)])nearer(four);
}
function nearer(four){
 // a swap must not put the B and C team of one club into the same group
 const stem=c=>pairOf(c.name)?.[0],meets=(c,o)=>!!stem(c)&&G.clubs.some(x=>x!==c&&x!==o&&x.div===o.div&&stem(x)===stem(c));
 for(let again=true,n=0;again&&n<50;n++){
  again=false;
  for(const a of four)for(const b of four){
   if(a.div!==b.div&&!meets(a,b)&&!meets(b,a)&&far(a,b.div)+far(b,a.div)<far(a,a.div)+far(b,b.div)-1e-9){[a.div,b.div]=[b.div,a.div];again=true;}
  }
 }
}
// clubs of a Divize group with more than twelve go to the groups that have fewer, those for which it is easiest first
function evenOut(){
 const all=G.clubs.filter(c=>!c.gone&&DIVIZE.includes(c.div)),size=id=>all.filter(c=>c.div===id).length,stem=c=>pairOf(c.name)?.[0];
 for(let n=0;n<60;n++){
  const short=DIVIZE.filter(id=>size(id)<12);let best=null;
  for(const c of all)if(size(c.div)>12)for(const id of short){
   if(stem(c)&&all.some(o=>o!==c&&o.div===id&&stem(o)===stem(c)))continue;
   const cost=far(c,id)-far(c,c.div);if(!best||cost<best.cost)best={c,id,cost};
  }
  if(!best)break;
  best.c.div=best.id;
 }
}
// For a while the summer that was skipped left the groups of the Divize with seven to thirty clubs. They are made up
// anew with twelve each, and what was played in them so far this season is played again. (Not in the play-offs, and not
// when a team of yours has played there already: then the next summer puts it right)
function mendDivize(){
 if(LAYOUT!=='real'||G.po)return false;
 const all=G.clubs.filter(c=>!c.gone&&DIVIZE.includes(c.div)),size=id=>all.filter(c=>c.div===id).length;
 if(all.length!==60||DIVIZE.every(id=>size(id)===12))return false;
 const begun=all.some(c=>c.p),mine=[G.clubs[0],...myResIds().map(i=>G.clubs[i])].some(c=>all.includes(c));
 if(begun&&mine)return false;
 withoutLore(()=>{
  evenOut();nearer(all);
  if(!begun)return;
  for(const c of all){
   Object.assign(c,{p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0,games:(c.games||[]).filter(g=>g.round===null)});
   for(const p of c.players||[]){delete p.ls;if(p.cr)p.cr=p.cr.filter(r=>r[0]!==G.season||r[1]!==c.name);}
  }
  const total=roundsTotal();
  for(const id of DIVIZE){
   const to=Math.round(G.round*roundsIn(divOf(id))/total);
   for(let r=0;r<to;r++)for(const[a,b]of fixtures(r,id))simulate(a,b,null);
  }
 });
 return true;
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
function fiveExtra(order,down4,up,may){
 const extra=[];
 if(!find('R5-2A'))return extra;
 const beaten=k=>new Set(allSeries().filter(s=>s.league==='R5'&&s.id[3]===k&&over(s)).map(s=>G.clubs[loser(s)])),far=beaten('2'),first=beaten('1');
 for(const id of FIVE){
  const mine=c=>order[id].includes(c),more=down4.filter(c=>c.grp===id).length-up.filter(mine).length,tooMany=order[id].length+more-divOf(id).base;
  const next=[...order[id].filter(c=>far.has(c)),...order[id].filter(c=>first.has(c))].filter(c=>!up.includes(c)&&may(c));
  extra.push(...next.slice(0,Math.max(0,Math.min(more,tooMany))));
 }
 // each of them needs a place: the weakest club left in the Divize that belongs to another region makes room
 const left=DIVIZE.flatMap(d=>order[d].map((c,place)=>({c,place}))).filter(({c})=>DIVIZE.includes(c.div)&&!down4.includes(c)&&!FIVE.includes(c.grp))
  .sort((a,b)=>b.place-a.place||a.c.pts-b.c.pts||byPoints(b.c,a.c));
 down4.push(...left.slice(0,extra.length).map(x=>x.c));
 return extra;
}
// What the rules make of the teams of one club when the leagues are put together for the next season:
//  - a reserve team is not promoted into a league in which a higher team of its club plays on, or into which one comes
//    down: the place goes to the next in the table;
//  - if that higher team is relegated from there in the same summer, both stay where they are;
//  - a reserve team goes one level down, as one of those relegated, when a higher team comes down into its league.
// Only the district leagues are open to several teams of one club: there a promotion won by the lower team is the
// club's, and its higher team goes up. (A reserve team you run yourself is left to separateReserves.)
function twoTeams(toDivize,down4){
 const at=new Map(G.clubs.map(c=>[c,c.gone||c.div==='REG'?0:divOf(c.div)?.tier||0])),ups=new Set(),lows=new Set(),rises=new Set(),pushed=new Set(),notes=[];
 const stem=c=>pairOf(c.name)?.[0]||c.name,ours=c=>!G.clubs[0].own&&!c.own&&stem(c)===stem(G.clubs[0]);
 const tell=(kind,c,h,T)=>{if(ours(c))notes.push({kind,c,h,T});};
 // the level a club plays at next season, as far as that is settled
 const next=c=>toDivize.includes(c)||ups.has(c)?4:down4.includes(c)?5:lows.has(c)?6:rises.has(c)?5:at.get(c);
 // may this club go up to level T?
 const verdict=(c,T)=>{
  const inWay=c===G.clubs[0]?[]:teamsAbove(c).filter(h=>next(h)>=T);
  if(!inWay.length)return{go:true};
  const there=inWay.find(h=>next(h)===T);if(there)return{skip:there};
  const falling=inWay.find(h=>at.get(h)===T);if(falling)return pushed.has(falling)?{skip:falling}:{stay:falling};
  const main=inWay.find(h=>!isB(h));if(main)return{skip:main};
  return at.get(inWay[0])===T+1&&next(inWay[0])===T+1?{swap:inWay[0]}:{skip:inWay[0]};
 };
 // the first n of a list that may go up to level T; spare: what keeps a relegated club where it is
 const pick=(list,n,T,spare)=>{
  const got=[],into=T===4?ups:rises;
  for(const c of list){
   if(got.length>=n)break;
   if(next(c)!==at.get(c))continue;
   const v=verdict(c,T),h=v.skip||v.stay||v.swap;
   if(v.go){got.push(c);into.add(c);}
   else if(v.swap){got.push(h);into.add(h);tell('swap',c,h,T);}
   else if(v.stay){spare(h);n--;tell('stay',c,h,T);}
   else tell('skip',c,h,T);
  }
  return got;
 };
 // the reserve teams of a level that must make way for a higher team of their club coming down into it
 const mustGo=(list,T)=>list.filter(c=>c!==G.clubs[0]&&at.get(c)===T&&next(c)===T&&teamsAbove(c).some(h=>next(h)===T&&at.get(h)<T));
 const push=(c,T)=>{pushed.add(c);tell('push',c,teamsAbove(c).find(h=>next(h)===T&&at.get(h)<T),T);};
 // what your own club is told about its teams, sentence by sentence (read when every club has its new league)
 const news=()=>notes.flatMap(({kind,c,h,T})=>kind==='skip'?[`${c.name} cannot be promoted because ${h.name} ${at.get(h)===T?'plays one league above':at.get(h)<T?'comes down into that league':'does not play in a higher league'}.`,'The next team in the table goes up instead.']
  :kind==='stay'?[`${c.name} won promotion to the league ${h.name} was relegated from.`,'By the rules both teams stay where they are.']
  :kind==='swap'?[`${c.name} won promotion.`,`As the club's higher team ${h.name} goes up to the ${divOf(h.div).name} in its place.`]
  :[`${c.name} goes down to the ${divOf(c.div).name} because ${h.name} came down into the same league.`]);
 return{at,ups,lows,rises,pushed,next,verdict,pick,mustGo,push,news};
}
// A reserve team in the Divize makes way for its main team coming down from the Národní liga. It is one of those
// relegated: the best placed club that was to go down from its group stays up instead.
function divizeMakesWay(K,order,down4){
 const must=K.mustGo(G.clubs,4);
 for(const c of must){
  K.push(c,4);if(down4.includes(c))continue;
  const saved=(order[c.div]||[]).find(o=>down4.includes(o)&&!must.includes(o));
  if(saved)down4.splice(down4.indexOf(saved),1);
  down4.push(c);
 }
}
function moveRegions(order,groups,down4,toDivize,byRate,K){
 const plan=[],spare4=h=>{const k=down4.indexOf(h);if(k>=0)down4.splice(k,1);};
 // region 5 first, as it can send one more Divize club down to another region
 for(const r of[5,1,2,3,4,6,7]){
  const five=groups(5).filter(id=>regionNo(id)===r),six=groups(6).filter(id=>regionNo(id)===r),halves=five.length>1;
  // region 5 sends the two winners of its play-off; a winner that may not go up leaves the place to the team it beat
  const finals=r===5?['A','B'].map(x=>find('R5-2'+x)).filter(s=>s&&over(s)):[];
  const up=finals.length===2?finals.flatMap(s=>K.pick([G.clubs[winner(s)],G.clubs[loser(s)]],1,4,spare4)):five.flatMap(id=>K.pick(order[id],halves?1:2,4,spare4));
  if(finals.length===2){const extra=fiveExtra(order,down4,up,c=>K.verdict(c,4).go);for(const c of extra)K.ups.add(c);up.push(...extra);}
  // who comes down from the Divize, and who goes down to the district leagues
  const lowOf=new Map(),spare5=h=>{for(const low of lowOf.values()){const k=low.indexOf(h);if(k>=0)low.splice(k,1);}K.lows.delete(h);};
  const part=five.map(id=>{
   const size=divOf(id).base,home=down4.filter(c=>c.grp===id),usual=halves?1:Math.max(six.length,risers(r)),must=K.mustGo(order[id],5);
   const left=order[id].length-order[id].filter(c=>K.ups.has(c)).length+home.length;
   const out=Math.max(halves?1:2,Math.min(left+usual-size,Math.floor(order[id].length/2)),must.length);
   const low=[...must,...[...order[id]].reverse().filter(c=>!K.ups.has(c)&&!must.includes(c))].slice(0,out);
   for(const c of must)K.push(c,5);
   for(const c of low)K.lows.add(c);
   lowOf.set(id,low);
   return{id,home,low,quota:Math.max(usual,size-left+low.length)};
  });
  // district teams: the winners, then the best of those next in line; a team that may not go up leaves its place in
  // that line to the next of its league
  const next=six.flatMap(id=>{let place=0;return order[id].map(c=>({c,place:K.verdict(c,5).skip?place:place++}));})
   .sort((a,b)=>a.place-b.place||byRate(a.c,b.c)).map(x=>x.c);
  for(const{id,home,low,quota}of part)plan.push({id,home,low,rise:K.pick(next.filter(c=>c.grp===id),quota,5,spare5)});
  for(const c of up)toDivize.push(c);
 }
 for(const c of[...toDivize,...down4])c.div='';
 for(const p of plan)for(const c of[...p.low,...p.rise])c.div='';
 evenOut();
 const holes=DIVIZE.flatMap(id=>Array(Math.max(0,divOf(id).size-members(id).length)).fill(id));
 toDivize.forEach((c,k)=>c.div=holes[k]||DIVIZE.at(-1));
 for(const{id,home,low,rise}of plan){
  for(const c of[...home,...rise])c.div=id;
  for(const c of low)c.div=c.home;
 }
 for(const d of DIVS)if(d.tier>4)d.size=Math.max(6,members(d.id).length);
}
function promoteAndRelegate(){
 const was=new Map(G.clubs.map(c=>[c,divOf(c.div)?.tier])),before=myDiv(),club=i=>G.clubs[i],win=id=>club(winner(find(id))),lose=id=>club(loser(find(id)));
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
 // the lower groups differ in size, so clubs from different ones are compared by points per game
 const byRate=(a,b)=>b.pts/(b.p||1)-a.pts/(a.p||1)||byPoints(a,b);
 const tenths=DIVIZE.map(d=>order[d][9]).filter(Boolean).sort(byPoints).slice(1);
 // (groups that are not of twelve, see mendDivize: as many go down as always, those with the fewest points per game)
 const down4=DIVIZE.every(d=>order[d].length===12)?[...DIVIZE.flatMap(d=>order[d].slice(10)),...tenths]:DIVIZE.flatMap(d=>order[d]).filter(c=>!toNL.includes(c)).sort(byRate).slice(-14);
 // what having several teams means for a club: see twoTeams
 const K=twoTeams(toDivize,down4);
 divizeMakesWay(K,order,down4);
 if(LAYOUT==='real')moveRegions(order,groups,down4,toDivize,byRate,K);
 else{
  const all5=groups(5),all6=groups(6),spare4=h=>{const k=down4.indexOf(h);if(k>=0)down4.splice(k,1);};
  // every group winner goes up, with the best of the second placed until the Divize places are filled; a reserve team
  // that may not go up leaves its place to the next in its table
  const line=all5.map(id=>{let place=0;return order[id].map(c=>({c,place:K.verdict(c,4).skip?place:place++}));});
  const up5=line.flatMap(l=>K.pick(l.filter(x=>!x.place).map(x=>x.c),1,4,spare4));
  up5.push(...K.pick(line.flat().filter(x=>x.place).sort((a,b)=>a.place-b.place||byRate(a.c,b.c)).map(x=>x.c),down4.length-up5.length,4,spare4));
  // every district winner comes up, so as many go down: each last placed and the weakest second last, and before
  // them a reserve team whose higher team comes down into its league
  const must=K.mustGo(all5.flatMap(id=>order[id]),5),weakest=k=>all5.map(id=>order[id].at(k)).filter(c=>c&&!must.includes(c)&&!K.ups.has(c)).sort(byRate).reverse();
  const down5=[...must,...weakest(-1),...weakest(-2)].slice(0,Math.max(all6.length,must.length));
  for(const c of must)K.push(c,5);
  for(const c of down5)K.lows.add(c);
  const up6=all6.flatMap(id=>K.pick(order[id],1,5,h=>{const k=down5.indexOf(h);if(k>=0)down5.splice(k,1);K.lows.delete(h);}));
  // as many go down as come up: the best of those who were to go down stay
  while(down5.length>up6.length&&!must.includes(down5.at(-1)))K.lows.delete(down5.pop());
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
 const lost=separateReserves(was);
 if(LAYOUT==='real')for(const d of DIVS)if(d.tier>4)d.size=Math.max(6,members(d.id).length);
 fillGroups();
 assignHomes();
 regroup();
 const after=myDiv(),told=K.news();
 // one piece of text for each sentence, which is how they are translated
 if(told.length)send('match','Český florbal','Your reserve teams: promotion and relegation',[...told,'This is article 3.8 of the competition rules of Český florbal (Soutěžní řád).'].map(t=>`<span>${t}</span>`).join(' '),{tab:'Leagues',action:'Open leagues'});
 return(after.tier<before.tier?` Promoted to the ${after.name}!`:after.tier>before.tier?` Relegated to the ${after.name}.`:after.id!==before.id?` Your club is now in the ${after.name} group.`:'')+lost;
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
// A reserve team plays in the Divize at the highest and always below its main team, and two teams of one club are never
// in the same league; only in a district league may they meet. The higher of the two keeps its place: a B team that
// comes down into the league of its C team pushes the C team one level further down, never the other way round.
const clubTeams=m=>{const main=G.clubs[m];return main.own||isB(main)||main.gone?[main]:[main,...RES.map(k=>{const n=reserveName(main.name,k.toUpperCase());return n?G.clubs.find(c=>c.name===n&&!c.gone)||null:null;})];};
function separateReserves(was){
 let news='';
 const real=LAYOUT==='real',tier=c=>divOf(c.div).tier,better=(a,b)=>b.pts/(b.p||1)-a.pts/(a.p||1)||byPoints(a,b);
 const families=G.clubs.map((c,m)=>clubTeams(m)).filter(l=>l.length>1&&l.slice(1).some(Boolean)),of=new Map(families.flatMap(l=>l.filter(Boolean).map(c=>[c,l])));
 // what is wrong with a team playing there: its main team is not above it, or another team of the club is in the way
 const fits=(c,id)=>{
  const t=divOf(id).tier,l=of.get(c),k=l?l.indexOf(c):0;if(!l)return true;
  return l.every((o,n)=>!o||o===c||o.div==='REG'||(o.div!==id||t===6)&&(n>k||tier(o)<t||t===6));
 };
 // The best team of the level below takes a free place: one that played there last season, so nobody goes back up at
 // once or rises twice
 const fill=(id,not)=>{
  const t=divOf(id).tier;
  if(t>5||t===5&&real&&members(id).length>=divOf(id).base)return false;
  const up=G.clubs.filter(c=>c.div!=='REG'&&!c.gone&&c!==not&&tier(c)===t+1&&was.get(c)===t+1&&(t!==5||!real||c.grp===id)&&(t>3||!isB(c))&&fits(c,id)).sort(better)[0];
  if(!up)return false;
  const old=up.div;up.div=id;fill(old,not);return true;
 };
 for(const l of families)for(let k=1;k<l.length;k++){
  const b=l[k],main=l[0];if(!b||b.div==='REG'&&real)continue;
  const above=l.slice(1,k).filter(o=>o&&o.div!=='REG'),least=main.div==='REG'?4:Math.min(6,Math.max(4,tier(main)+1));
  const clash=b.div==='REG'?null:above.find(o=>tier(b)<6&&(o.div===b.div||tier(o)>tier(b)));
  if(b.div!=='REG'&&!clash&&tier(b)>=least)continue;
  // you run this reserve team yourself: then it is the main team that stays up, in place of a club from above
  if(b===G.clubs[0]&&!clash){
   const higher=G.clubs.filter(c=>c.div!=='REG'&&!c.gone&&tier(c)<tier(b)&&!isB(c)&&!of.has(c)),up=higher.filter(c=>!real||homeFits(c,main.div)&&homeFits(main,c.div)).sort(byPoints).pop();
   if(up)[main.div,up.div]=[up.div,main.div];
   else if(real){if(tier(b)===6)main.div=main.grp;else{const far4=G.clubs.filter(c=>c.div!=='REG'&&!c.gone&&tier(c)===4&&!isB(c)&&!of.has(c)).sort(byPoints).pop();if(far4){main.div=far4.div;far4.div=far4.grp;}}}
   continue;
  }
  const old=b.div;
  // the lower letter stands in the higher league: the two change places, if the main team leaves room for one up there
  if(clash&&clash.div!==old&&tier(b)>=least){
   if(b!==G.clubs[0]){[b.div,clash.div]=[clash.div,old];if(real)for(const o of[b,clash])if(tier(o)>4)o.div=tier(o)===5?o.grp:o.home;}
   continue;
  }
  // in the same group of the Divize: into another group, in place of a club for which the change is easy
  if(clash&&clash.div===old&&tier(b)===4&&least<5){
   const way=c=>far(b,c.div)+far(c,old),other=G.clubs.filter(c=>!c.gone&&c.div!==old&&DIVIZE.includes(c.div)&&!of.has(c)&&!l.some(o=>o&&o.div===c.div)).sort((x,y)=>way(x)-way(y))[0];
   if(other){[b.div,other.div]=[other.div,old];continue;}
  }
  if(real){
   // it goes to its own league: the Regional League of its region, or its district league when one of the others is there
   b.div=Math.max(least,clash?6:0)===5&&!above.some(o=>o.div===b.grp)?b.grp:b.home;
   // and the free place to the best team from below
   fill(old,b);
   if(clash&&(main===G.clubs[0]||b===G.clubs[0]))news+=` ${b.name} goes down to the ${divOf(b.div).name}, because ${clash.name} came down into the same league.`;
   continue;
  }
  // in older careers every league has a fixed size, so it changes places with the best team of a lower league; one
  // that had no league at all comes back in place of the weakest
  if(old==='REG'&&tier(main)>=6)continue;
  for(let t=old==='REG'?6:Math.max(least,clash?Math.min(6,tier(b)+1):0);t<=6;t++){
   const list=G.clubs.filter(c=>c!==G.clubs[0]&&c.div!=='REG'&&!c.gone&&tier(c)===t&&!of.has(c)&&!l.some(o=>o&&o!==b&&o.div===c.div)).sort(better),down=old==='REG'?list.pop():list[0];
   if(down){[b.div,down.div]=[down.div,old];break;}
  }
 }
 // no group of the Divize is left short
 if(real)for(const id of DIVIZE)while(members(id).length<divOf(id).size&&fill(id));
 return news;
}
// Computer clubs plan ahead. Over the summer their players grow or fade, ageing squads bring in prospects,
// clubs that need it strengthen, and those chasing you invest more. (Ages, retirement and juniors: youthNewSeason.)
const grows=p=>p.age<=21?12:p.age<=24?8:p.age<=27?4:0;
// Most talents do not get all the way: a part of what is still missing is lost every summer (lost: the average share).
// Where a whole league has become too good, men from 24 on also lose a little of what they had (worn: points)
function summerTraining(p,lost=0,worn=0){
 const gap=p.pot-rating(p);if(lost&&p.age>=18&&p.age<=27&&gap>1)p.pot-=Math.round(gap*Math.min(.8,lost*2*Math.random()));
 for(let k=grows(p);k>0;k--)develop(p);
 if(worn&&p.age>=24)for(const k of skillsOf(p))if(Math.random()<worn)p[k]=Math.max(25,p[k]-1-(worn>1&&Math.random()<worn-1?1:0));
 if(p.age>30){for(const k of skillsOf(p))p[k]=Math.max(25,p[k]-rnd(4));}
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
 const taken=new Set([...(G.listed||[]),...bids(),...preSigned()].map(x=>x.id).concat(loanedIn().map(p=>p.loan.stand)));
 const free=q=>!wantsToStay(q)&&!q.fromMain&&!q.fromYouth&&!q.loan&&!q.pre&&q.moved!==G.season&&!taken.has(q.id);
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
 const good=q=>!q.gk===!gk&&free(q)&&rating(q)>=rating(weak)+3&&rating(q)<=to.level+10&&(!realOnly(to)||q.real||G.season>3);
 let from=null,list=[];
 if(rnd(100)<45)list=(G.market||[]).filter(good);
 else for(let t=0;t<12&&!list.length;t++){
  const j=open[rnd(open.length)],c=G.clubs[j];
  if(j===i||c.level>to.level||realOnly(c)&&c.players.length<18)continue;
  list=c.players.filter(good);if(list.length)from=j;
 }
 if(!list.length)return;
 const p=list.sort((a,b)=>rating(b)-rating(a))[rnd(Math.min(3,list.length))];
 if(from===null)G.market=G.market.filter(q=>q!==p);
 else giveUp(from,p);
 to.players[to.players.indexOf(weak)]=p;
 // a real player who makes way can still be signed by someone
 if(weak.real){delete weak.salary;delete weak.until;weak.num=0;weak.freed=G.season;G.market.push(weak);}
 noteMove(p,to.name,from===null?0:clubFee(p));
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
// ---- the balance of the whole country, summer after summer ----
// A club is as big as its town, its hall and its youth: a big one that has gone down is stronger than its league and
// comes back sooner or later, a small one finds it hard to stay far up. Every club starts from the league it plays in
// at the beginning of a career and only slowly grows into another size
let HOME_TIER=null;
function stature(c){
 if(c.st)return c.st;
 if(!HOME_TIER){HOME_TIER=new Map();for(const d of DIVS)try{for(const n of namesIn(d.id))if(!HOME_TIER.has(n))HOME_TIER.set(n,d.tier);}catch(e){/* an older layout without this list */}}
 const t=HOME_TIER.get(c.name);
 return c.st=t&&LEVEL[t]?LEVEL[t]+startForm(c.name)*.5:c.level||LEVEL[6];
}
// the average of the seventeen who would play
const clubLevel=c=>{const l=c.players.map(rating).sort((a,b)=>b-a).slice(0,17);return l.reduce((a,b)=>a+b,0)/l.length;};
// Left alone, the players of the whole country would get better year after year. How far a league is above its usual
// level decides how much talent goes to waste there; only the rivals in your own league may keep up with you
function leagueState(){
 const mine=myResIds(),sum={};
 G.clubs.forEach((c,i)=>{const t=divOf(c.div)?.tier;if(!i||c.gone||!LEVEL[t]||mine.includes(i)||!c.players?.length)return;const s=sum[t]||(sum[t]=[0,0,0]);s[0]+=clubLevel(c);s[1]++;s[2]+=c.form||0;});
 const ahead=clamp(clubRating(0)-8-LEVEL[myDiv().tier],0,8),state={};
 for(const[t,[s,n,f]]of Object.entries(sum)){const mean=s/n,over=mean-LEVEL[t]-(+t===myDiv().tier?ahead:0);state[t]={mean,form:f/n,lost:clamp(.38+over*.05,.1,.7),worn:clamp(over*.45,0,2)};}
 return state;
}
// how many players a computer club has in its squad
const DEPTH={1:[3,18],2:[2,17],3:[2,16]};
function adjustClubs(){
 const mine=myResIds(),myTeam=clubRating(0),myDivision=G.clubs[0].div,state=leagueState();
 // the clubs of your own league in the order of their size: the first ones will not watch you run away with it
 const chase=new Map(G.clubs.filter((c,i)=>i&&!c.gone&&c.div===myDivision&&!mine.includes(i)).sort((a,b)=>stature(b)+b.form-stature(a)-a.form).map((c,k)=>[c,{k,aim:myTeam-1.5-k*1.15+c.form*.4}]));
 G.clubs.forEach((c,i)=>{
  if(!i)return;
  const tier=divOf(c.div).tier;
  // a good season makes a club ambitious, a bad one careful
  if(c.p)c.form=Math.round(clamp(c.form*.85+((c.w+c.ow)/c.p>.65?1.2:(c.w+c.ow)/c.p<.3?-1.2:0),-6,7)*10)/10;
  let target=LEVEL[tier]+c.form;
  if(LEVEL[tier]){
   // (a part of what the league has gained counts: who wants to stay in it has to keep up. Good years of some are bad
   // years of others)
   const size=stature(c),now=state[tier]||{mean:LEVEL[tier],form:0};target+=clamp((size-LEVEL[tier])*.5,-4,8)+(now.mean-LEVEL[tier])*.25-now.form;
   c.st=Math.round((size+(LEVEL[tier]+c.form-size)*.05)*10)/10;
  }
  const rival=tier<7&&chase.get(c);if(rival)target=clamp(rival.aim,target,LEVEL[tier]+15);
  c.level=Math.round(c.level+(target-c.level)*.6);
  // nobody touches the players of your own B team behind your back
  if(mine.includes(i))return;
  const close=rival&&rival.k<5&&rival.aim>LEVEL[tier];for(const p of c.players)summerTraining(p,close?.1:state[tier]?.lost,close?0:state[tier]?.worn);
  // Superliga clubs with real squads bring through their own people and sign the best ones from below. Nobody is made up
  // for them in the first summers; later, when the men of today have stopped, they sign new ones like the others
  if(realOnly(c))strengthen(c,i,tier);
  if(!realOnly(c)||G.season>3)planSquad(c,c.level);
 });
 for(const[i,c]of G.clubs.entries())if(i&&!c.gone&&!mine.includes(i)&&DEPTH[divOf(c.div).tier]&&c.players?.length)fillSquad(c,i);
 // (another position counts other skills: nobody is better than his own potential)
 for(const c of G.clubs)for(const p of c.players||[])if(p.pot<rating(p))p.pot=rating(p);
}
// a club behind its aim signs men from smaller clubs, the best it can get at its level; in the first two summers real
// players only
function strengthen(c,i,tier){
 const mine=myResIds(),free=q=>!wantsToStay(q)&&!q.fromMain&&!q.fromYouth&&!q.loan&&!q.pre&&q.moved!==G.season;
 let behind=c.level-clubLevel(c);if(behind<1)return;
 const pool=G.clubs.flatMap((o,j)=>{const t=divOf(o.div)?.tier;return!j||j===i||o.gone||mine.includes(j)||!o.players?.length||!(t>tier&&t<=tier+2||t===tier&&o.level<c.level-4)?[]:o.players.filter(p=>free(p)&&p.age>=19&&p.age<=29&&(p.real||G.season>3)&&rating(p)<=c.level+6).map(p=>({p,j}));}).sort((a,b)=>rating(b.p)-rating(a.p));
 for(let n=0;n<4&&pool.length&&behind>=1;n++){
  const[{p,j}]=pool.splice(Math.floor(Math.random()*Math.min(6,pool.length)),1),weak=c.players.filter(q=>!q.gk===!p.gk&&free(q)).sort((a,b)=>rating(a)-rating(b))[0];
  if(!weak||rating(weak)>=rating(p)-1)continue;
  giveUp(j,p);c.players[c.players.indexOf(weak)]=p;noteMove(p,c.name,clubFee(p));p.num=0;p.moved=G.season;delete p.salary;p.until=seasonYear()+1+rnd(3);
  if(weak.real){delete weak.salary;delete weak.until;weak.num=0;weak.freed=G.season;G.market.push(weak);}
  behind=c.level-clubLevel(c);
 }
}
// the bigger clubs have a few more men than they need for a match, so that there is somebody to sell, to buy and to hurt
function fillSquad(c,i){
 const[gks,skaters]=DEPTH[divOf(c.div).tier];
 for(const gk of[true,false])for(let n=(gk?gks:skaters)-c.players.filter(p=>!!p.gk===gk).length;n>0;n--){
  const own=c.youth?.filter(p=>!!p.gk===gk&&p.age>=17).sort((a,b)=>rating(b)-rating(a))[0];
  if(own&&(realOnly(c)||rating(own)>=c.level-14)){c.youth.splice(c.youth.indexOf(own),1);c.players.push(own);}
  else if(!realOnly(c))c.players.push(Object.assign(prospect(c.level,gk),gk?{}:{pos:rarest(c.players)}));
 }
 if(c.youth&&!noYouth(i))fillYouth(c,i);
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
