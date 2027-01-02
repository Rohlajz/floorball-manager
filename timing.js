// match start times, Saturday or Sunday, and the road to away matches
const EVENING=['17:00','17:30','18:00','18:30','19:00','19:30','20:00'],MORNING=['09:00','10:00','11:00'],DAYTIME=['10:00','11:00','13:00','14:00','15:00'];
const matchSeed=(date,home,away)=>nameHash(`${G.season}|${date}|${home}|${away}`);
// Divize and above play in the evening; now and then a hall is only free in the morning
function kickoffTime(div,date,home,away){
 const h=matchSeed(date,home,away);
 if(h%100<6)return MORNING[(h>>>7)%3];
 const list=div.tier<=4?EVENING:DAYTIME;return list[(h>>>7)%list.length];
}
// the first game of a tournament day is in the morning, the second early in the afternoon
const tournamentTime=(r,date,home,away)=>(r%2?['12:00','13:00','14:00','15:00']:['08:00','09:00','10:00'])[(matchSeed(date,home,away)>>>7)%(r%2?4:3)];
// a Saturday round is shared between Saturday and Sunday
function matchDay(div,date,home,away){
 // a whole tournament day is played on the Saturday or the Sunday, the same for every club of the league
 if(div.tier>4)return date+((matchSeed(date,div.id,'day')>>>3)%2?DAY:0);
 if(new Date(date).getUTCDay()!==6)return date;
 const next=date+DAY;
 if((matchSeed(date,home,away)>>>3)%100<50||leagueDates(div).includes(next)||cupDates().includes(next))return date;
 return next;
}
// round r of a division for one club: day, time, who and where
const roundSlot=(i,r,d=divOf(G.clubs[i].div))=>recall('s'+i+'|'+r+d.id,()=>slotOf(i,r,d));
function slotOf(i,r,d){
 const g=fixtures(r,d.id).find(f=>f.includes(i));if(!g)return null;
 const[h,a]=g,home=G.clubs[h].name,away=G.clubs[a].name,round=leagueDates(d)[r],date=matchDay(d,round,home,away);
 return{date,time:d.tier>4?tournamentTime(r,round,home,away):kickoffTime(d,round,home,away),home:h===i,opp:h===i?a:h};
}
// start of a cup or play-off game of your main team
const matchTime=(date,home,opp)=>kickoffTime(myDiv(),date,G.clubs[home?0:opp].name,G.clubs[home?opp:0].name);
// every game still to come in your play-off series; the later ones are played only if needed
function seriesGames(){
 const s=G.po?mySeries():null;if(!s)return[];
 const played=playedOf(s),sure=isAgg(s)?2:played+need(s)-Math.max(s.wa,s.wb),higher=s.a===0,opp=higher?s.b:s.a;
 return PATTERN[s.type].slice(played).map((h,k)=>{const date=gameDate(s,played+k),home=!!h===higher;return{date,time:matchTime(date,home,opp),home,opp,name:s.name,sure:played+k<sure};});
}
// the same for the juniors, on their own play-off weekends
function jrSeriesGames(){
 const s=G.jr&&G.jr.champion===null?G.jr.series.find(s=>(s.a===0||s.b===0)&&!jrOver(s)):null;if(!s)return[];
 const played=s.wa+s.wb,sure=played+s.need-Math.max(s.wa,s.wb),home=s.a===0,opp=s.a||s.b;
 return Array.from({length:2*s.need-1-played},(_,k)=>{const date=jrPoDate((s.start||0)+played+k);return{date,time:jrTime(date,home,opp),home,opp,sure:played+k<sure};});
}
const jrTime=(date,home,opp)=>kickoffTime({tier:2},date,G.clubs[home?0:opp].name+' U19',G.clubs[home?opp:0].name+' U19');
// by road: straight line plus a quarter, at an average 70 km/h
function journey(from,to){
 const km=Math.round(Math.hypot((from[0]-to[0])*71.5,(from[1]-to[1])*111)*1.25);
 return{km,min:km<5?15:Math.round((10+km/70*60)/5)*5};
}
const durationText=m=>m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60?m%60+' min':''}`.trim();
const minutesOf=t=>+t.slice(0,2)*60+ +t.slice(3);
const clockOf=m=>`${two(Math.floor(((m%1440)+1440)%1440/60))}:${two(((m%60)+60)%60)}`;
// the trip of club i to a match: nothing to speak of at home
function tripOf(i,opp,home,neutral){
 if(home&&!neutral)return{km:0,min:0};
 return journey(placeOf(G.clubs[i]),neutral&&townPlace('Prostějov')||placeOf(G.clubs[opp]));
}
// your next match: time and travel
function nextKick(){
 const n=nextGame();if(!n)return null;
 const date=nextDate(),home=G.clubs[n.home?0:n.opp].name,away=G.clubs[n.home?n.opp:0].name;
 const time=n.friendly?n.friendly.time:!n.series&&!n.cup?roundSlot(0,G.round)?.time:n.cup?.time||kickoffTime(myDiv(),date,home,away);
 return{date,time,home:n.home,neutral:!!n.cup&&!!n.neutral,...tripOf(0,n.host||n.opp,n.home,!!n.cup&&n.neutral)};
}
// from leaving for the hall until back home
const awaySpan=(time,min)=>[minutesOf(time)-min-60,minutesOf(time)+120+min];
// the B team's matches that belong to your league round r
function bMatches(r,kind='b'){
 const b=resIndex(kind);if(b<0||G.po)return[];
 const d=divOf(G.clubs[b].div);if(!d||!DIVS.some(x=>x.id===d.id))return[];
 const total=roundsTotal(),from=Math.round(r*roundsIn(d)/total),to=Math.round((r+1)*roundsIn(d)/total),list=[];
 for(let k=from;k<to;k++){const s=roundSlot(b,k,d);if(s)list.push({...s,...tripOf(b,s.opp,s.home)});}
 return list;
}
// no man can be in two places: does a B team match overlap your own?
function bClash(r,kind='b'){
 const mine=roundSlot(0,r);if(!mine)return false;
 const[a,z]=awaySpan(mine.time,tripOf(0,mine.opp,mine.home).min);
 return bMatches(r,kind).some(m=>{if(m.date!==mine.date)return false;const[c,d]=awaySpan(m.time,m.min);return c<z&&a<d;});
}
// set while a round is being played, so the B team does without the first-team men
let bBusy={};
// one line for each of your teams that plays this weekend: its name and how far it has to go
const travelText=min=>!min?'no travel':min<60?`travelling ${min} minutes`:`travelling ${durationText(min)}`;
function kickLines(){
 const k=nextKick();if(!k||!k.time)return'';
 const n=nextGame(),league=!n.series&&!n.cup&&!n.friendly;
 const teams=[['A team',[k]],...league?RES.map(x=>[resName(x),bMatches(G.round,x)]):[],['Juniors',league?jrMatches(G.round):[]]];
 // each match with its day after the team's name
 return teams.map(([name,list])=>list.filter((m,i)=>list.findIndex(o=>o.date===m.date&&o.min===m.min)===i).map(m=>`<small class="kick"><span>${name}</span> (<span>${dayShort(m.date)}</span>) - <span>${travelText(m.min)}</span></small>`).join('')).join('');
}
// your juniors' matches so far known: the groups of a later stage are not drawn yet
// (in a regional league your matches follow that league's own calendar)
function jrCalendar(){
 const list=[];if(!G.jr)return list;
 if(G.jr.reg)return jrlOwnMatches();
 for(let n=0;n<jrRounds();n++){
  const[h,a]=jrPairsAt(n).find(m=>m.includes(0))||[];if(h===undefined)continue;
  list.push({n,...jrMatchOn(h,a,jrDate(n))});
 }
 return list;
}
// still to be played
const jrOpen=m=>G.jr.reg?!(G.jr.log||[]).some(q=>!q.po&&q.round===m.n):m.n>=G.jr.round;
function jrMatchOn(h,a,date,n){
 const home=h===0,opp=home?a:h,reg=n===undefined?null:G.jr.reg,hall=home?0:reg&&jrlOwnHost(n)||opp;
 return{date,time:reg?jrlClock(reg.k,n,reg.ids.indexOf(0)):jrTime(date,home,opp),home,opp,...(home||hall===opp?{}:{host:hall}),...tripOf(0,hall,home)};
}
// the junior matches of the same weekend as your round r
function jrMatches(r){return!G.jr||G.po?[]:jrCalendar().filter(m=>jrOpen(m)&&Math.abs(m.date-leagueDates()[r])<=2*DAY);}
const overlap=(a,b)=>{if(a.date!==b.date)return false;const[c,d]=awaySpan(a.time,a.min),[e,f]=awaySpan(b.time,b.min);return c<f&&e<d;};
// which of the older teams are busy while the juniors play match m
function jrClash(m){
 const main=[],b=[];
 if(!G.po)for(let r=0;r<roundsTotal();r++){
  const s=roundSlot(0,r);if(s&&s.date===m.date)main.push({...s,...tripOf(0,s.opp,s.home)});
  b.push(...RES.flatMap(k=>bMatches(r,k)).filter(x=>x.date===m.date));
 }
 return{main:main.some(x=>overlap(m,x)),b:b.some(x=>overlap(m,x))};
}
let jrBusy={};
// one line for a junior match, with the note when older players have to miss it
function jrLine(m){
 const c=jrClash(m),guests=teamPool('youth').some(p=>c.main&&withMain(p)||c.b&&myBList().includes(p));
 return`<small class="kick"><span>Juniors</span> · <span>${dayLong(m.date)}</span> · <span>${m.time}</span> · <span>${G.clubs[m.opp].name}</span> · <span>${m.home?'home':'away'}</span>${m.min?` · <span>travel ${durationText(m.min)}</span>`:''}</small>`
  +(guests?'<small class="kick">Players from your older teams cannot play for the juniors this time.</small>':'');
}
