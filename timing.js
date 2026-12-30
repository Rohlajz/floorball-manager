// match start times, Saturday or Sunday, and the road to away matches
const EVENING=['17:00','17:30','18:00','18:30','19:00','19:30','20:00'],MORNING=['09:00','10:00','11:00'],DAYTIME=['10:00','11:00','13:00','14:00','15:00'];
const matchSeed=(date,home,away)=>nameHash(`${G.season}|${date}|${home}|${away}`);
// Divize and above play in the evening; now and then a hall is only free in the morning
function kickoffTime(div,date,home,away){
 const h=matchSeed(date,home,away);
 if(h%100<6)return MORNING[(h>>>7)%3];
 const list=div.tier<=4?EVENING:DAYTIME;return list[(h>>>7)%list.length];
}
// a Saturday round is shared between Saturday and Sunday
function matchDay(div,date,home,away){
 if(new Date(date).getUTCDay()!==6)return date;
 const next=date+DAY;
 if((matchSeed(date,home,away)>>>3)%100<50||leagueDates(div).includes(next)||cupDates().includes(next))return date;
 return next;
}
// round r of a division for one club: day, time, who and where
function roundSlot(i,r,d=divOf(G.clubs[i].div)){
 const g=fixtures(r,d.id).find(f=>f.includes(i));if(!g)return null;
 const[h,a]=g,home=G.clubs[h].name,away=G.clubs[a].name,round=leagueDates(d)[r],date=matchDay(d,round,home,away);
 return{date,time:kickoffTime(d,round,home,away),home:h===i,opp:h===i?a:h};
}
// start of a cup or play-off game of your main team
const matchTime=(date,home,opp)=>kickoffTime(myDiv(),date,G.clubs[home?0:opp].name,G.clubs[home?opp:0].name);
// every game still to come in your play-off series; the later ones are played only if needed
function seriesGames(){
 const s=G.po?mySeries():null;if(!s)return[];
 const played=s.wa+s.wb,sure=played+need(s)-Math.max(s.wa,s.wb),start=playoffSlots(s),higher=s.a===0,opp=higher?s.b:s.a;
 return PATTERN[s.type].slice(played).map((h,k)=>{const date=playoffDate(start+played+k),home=!!h===higher;return{date,time:matchTime(date,home,opp),home,opp,name:s.name,sure:played+k<sure};});
}
// the same for the juniors
function jrSeriesGames(){
 const s=G.po&&G.jr&&G.jr.champion===null?G.jr.series.find(s=>(s.a===0||s.b===0)&&!jrOver(s)):null;if(!s)return[];
 const played=s.wa+s.wb,sure=played+s.need-Math.max(s.wa,s.wb),home=s.a===0,opp=s.a||s.b;
 return Array.from({length:2*s.need-1-played},(_,k)=>{const date=playoffDate((s.start||0)+played+k);return{date,time:jrTime(date,home,opp),home,opp,sure:played+k<sure};});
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
 const time=!n.series&&!n.cup?roundSlot(0,G.round)?.time:kickoffTime(myDiv(),date,home,away);
 return{date,time,home:n.home,neutral:!!n.cup&&!!n.neutral,...tripOf(0,n.opp,n.home,!!n.cup&&n.neutral)};
}
// from leaving for the hall until back home
const awaySpan=(time,min)=>[minutesOf(time)-min-60,minutesOf(time)+120+min];
// the B team's matches that belong to your league round r
function bMatches(r){
 const b=myReserve();if(b<0||G.po)return[];
 const d=divOf(G.clubs[b].div);if(!d||!DIVS.some(x=>x.id===d.id))return[];
 const total=roundsTotal(),from=Math.round(r*roundsIn(d)/total),to=Math.round((r+1)*roundsIn(d)/total),list=[];
 for(let k=from;k<to;k++){const s=roundSlot(b,k,d);if(s)list.push({...s,...tripOf(b,s.opp,s.home)});}
 return list;
}
// no man can be in two places: does a B team match overlap your own?
function bClash(r){
 const mine=roundSlot(0,r);if(!mine)return false;
 const[a,z]=awaySpan(mine.time,tripOf(0,mine.opp,mine.home).min);
 return bMatches(r).some(m=>{if(m.date!==mine.date)return false;const[c,d]=awaySpan(m.time,m.min);return c<z&&a<d;});
}
// set while a round is being played, so the B team does without the first-team men
let bBusy=false;
function kickLines(){
 const k=nextKick();if(!k||!k.time)return'';
 const road=k.min?`<span>travel ${durationText(k.min)}</span> · <span>${k.km} km</span> · <span>leave at ${clockOf(minutesOf(k.time)-k.min-60)}</span>`:'<span>no travel</span>';
 const n=nextGame(),b=!n.series&&!n.cup?bMatches(G.round):[];
 const second=b.map(m=>`<small class="kick"><span>B team</span> · <span>${dayLong(m.date)}</span> · <span>${m.time}</span> · <span>${G.clubs[m.opp].name}</span></small>`).join('')
  +(b.length?`<small class="kick">${bClash(G.round)?'Your first-team players cannot also play for the B team this time.':'Your first-team players can play both matches.'}</small>`:'');
 return`<small class="kick"><span>Match start ${k.time}</span> · ${road}</small>${second}${!n.series&&!n.cup?jrLines(G.round):''}`;
}
// the junior competitions (CE liga and both 1. liga) keep the same hours, Saturday or Sunday,
// on the weekends of your senior rounds
function jrMatches(r){return!G.jr||G.po||G.jr.round>=JR_ROUNDS?[]:jrWeekend(r);}
// the junior games that fall on the weekend of your round r, played or not
function jrWeekend(r){
 if(!G.jr)return[];
 const k=jrGroupOf(0),total=roundsTotal(),list=[];if(!k)return list;
 for(let n=Math.round(r*JR_ROUNDS/total);n<Math.round((r+1)*JR_ROUNDS/total);n++){
  const[h,a]=jrPairs(G.jr.groups[k],n).find(m=>m.includes(0))||[];if(h===undefined)continue;
  const home=G.clubs[h].name+' U19',away=G.clubs[a].name+' U19',round=leagueDates()[r];
  // two games on one weekend are played on the Saturday and the Sunday
  const from=Math.round(r*JR_ROUNDS/total),two=Math.round((r+1)*JR_ROUNDS/total)-from>1,wd=new Date(round).getUTCDay();
  const date=two?(wd===0?round-DAY:round)+(n-from)*DAY:matchDay(myDiv(),round,home,away),opp=h===0?a:h;
  list.push({n,date,time:kickoffTime({tier:2},round,home,away),home:h===0,opp,...tripOf(0,opp,h===0)});
 }
 return list;
}
const overlap=(a,b)=>{if(a.date!==b.date)return false;const[c,d]=awaySpan(a.time,a.min),[e,f]=awaySpan(b.time,b.min);return c<f&&e<d;};
// which of the older teams are busy while the juniors play
function jrClash(r){
 const juniors=jrMatches(r),s=roundSlot(0,r),mine=s&&{...s,...tripOf(0,s.opp,s.home)};
 return{main:!!mine&&juniors.some(j=>overlap(j,mine)),b:bMatches(r).some(m=>juniors.some(j=>overlap(j,m)))};
}
let jrBusy={};
// one line for a junior match, with the note when older players have to miss it
function jrLines(r){
 const list=jrMatches(r);if(!list.length)return'';
 const c=jrClash(r),guests=teamPool('youth').some(p=>c.main&&G.squad.includes(p)||c.b&&myBList().includes(p));
 return list.map(m=>`<small class="kick"><span>Juniors</span> · <span>${dayLong(m.date)}</span> · <span>${m.time}</span> · <span>${G.clubs[m.opp].name}</span> · <span>${m.home?'home':'away'}</span>${m.min?` · <span>travel ${durationText(m.min)}</span>`:''}</small>`).join('')
  +(guests?'<small class="kick">Players from your older teams cannot play for the juniors this time.</small>':'');
}
