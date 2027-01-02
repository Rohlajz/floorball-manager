// ---- your B and C junior teams: run like the U19 team, each in its own league ----
const YSIDES=['yb','yc'],YLETTER={yb:'B',yc:'C'};
const isYSide=kind=>YSIDES.includes(kind);
const ySide=kind=>jrlSides(0).find(s=>s.x===YLETTER[kind]);
// the club that holds the squad, once it has been set up
function yIndex(kind){const s=ySide(kind);if(!s)return-1;
 const name=reserveName(G.clubs[0].name,s.x).toLowerCase(),at=G.clubs.findIndex(c=>c.jrSet&&c.name.toLowerCase()===name);
 // the squad is made the first time it is asked for
 return at>=0?at:G.jr?jrlSideClub(s,0):-1;}
const yList=kind=>G.clubs[yIndex(kind)]?.youth||[];
const yKindOf=p=>YSIDES.find(k=>yList(k).includes(p));
const ySideAt=i=>YSIDES.find(k=>i>0&&yIndex(k)===i);
// Your junior sides may play in one league: B and C anywhere, and the U19 team with both of them where the region has
// no 3. liga. Their match belongs to the higher one, so that it is played once. All three the same way: the place in
// a regional league (none for a U19 team in the national leagues) and the club that holds the squad
const MY_U19=['youth',...YSIDES];
const jSide=kind=>kind!=='youth'?ySide(kind):G.jr?.reg?{x:'',k:G.jr.reg.k,n:G.jr.reg.ids.indexOf(0)}:null;
const jIndex=kind=>kind==='youth'?0:yIndex(kind);
// the other side of yours that a club is, and whether the match is the other one's to play
const yDerby=(kind,opp)=>MY_U19.find(x=>x!==kind&&jSide(x)&&jIndex(x)===opp)||null;
const yNotMine=(kind,m)=>{const o=yDerby(kind,m.opp);return!!o&&MY_U19.indexOf(o)<MY_U19.indexOf(kind);};
// the 2. liga and the 3. liga juniorů are played over 3 × 15 minutes, the national junior leagues over 3 × 20
const JRL_MINUTES=15,jrMinutes=kind=>isYSide(kind)||kind==='youth'&&!!G.jr?.reg?JRL_MINUTES:20;
// in the 2. and 3. liga a level match goes straight to penalty shots, in the national leagues there is overtime first
const jrRules=kind=>jrMinutes(kind)===JRL_MINUTES?'regional':'league';
// your B and C sides in the league of your U19 team: they play on its days
const yShared=()=>G.jr?.reg?YSIDES.filter(x=>ySide(x)?.k===G.jr.reg.k):[];
const yDayOff=k=>G.jr?.reg?.k===k?0:DAY;
// the number such a match has in the list of the other side (in the baskets a side's two matches of a weekend
// are numbered in its own order)
const yTwinRound=(k,r,me,foe)=>jrlBaskets(k)?[r&~1,r|1].find(q=>{const m=jrlMatch(k,q,foe);return m&&m.opp===me;}):r;
// the result of such a match also goes into the list of the other side
function yMirror(kind,k,r,opp,home,{x,y,ot},st){
 const other=yDerby(kind,opp);if(!other)return;
 const s=jSide(kind),o=jSide(other),log=yLog(other),at=yTwinRound(k,r,s.n,o.n);
 if(at===undefined||log.some(q=>q.k===at))return;
 log.push({k:at,x:y,y:x,ot,home,opp:jIndex(kind),st,twin:r});sidePlayed(other);
}
// both sides of yours are named by their letter in what is kept of such a match
function yDerbyNames(kind,st){
 const old=st.n[0],mine=G.clubs[yIndex(kind)].name;
 if(old===mine)return st;
 st.n=[mine,st.n[1]];if(st.m.startsWith(old+' win'))st.m=mine+st.m.slice(old.length);
 return st;
}
// every junior of yours, in all three teams
const myJuniors=()=>[...G.clubs[0].youth,...YSIDES.flatMap(yList)];
function yEnsure(){if(G.jr)for(const s of jrlSides(0))jrlSideClub(s,0);}
// matches of yours already played this season
function yLog(kind){
 if(G.jrl?.season!==G.season)jrlBuild();
 const all=G.jrl.log||(G.jrl.log={});return all[kind]||(all[kind]=[]);
}
// matchday r as places in the league, yours only: [home, away]
const yPair=(kind,r)=>{const s=ySide(kind);return jrlMatch(s.k,r,s.n)?.pair||null;};
// the opponent's club, with a squad to put on the floor
function yOpponent(k,n){
 // (the juniors of a club that plays in the national leagues are its U19 team: a side of its here is another one)
 const i=jrlMine(k,n)??jrlClub(JRL_TEAMS[k][n].name,new Set(G.jr?jrSidesNow():[])),c=G.clubs[i];
 c.youth=c.youth||[];c.yt=c.yt||emptyRecord();
 // (another side of your own has the players you gave it)
 if(!i||jrlOwnSide(i))return i;
 // a B or C side is as good as its league from the first day, like the side of a club outside the pyramid
 const lettered=!!jrlBase(JRL_TEAMS[k][n].name)[1];
 fillYouth(c,i,YOUTH_MIN);if(c.gone||lettered)c.jrSet=true;
 // the club's only juniors stay weaker than its men, but for a league your own U19 team plays in
 if(jrlFit(c,k,n)&&!lettered&&G.jr?.reg?.k!==k)capYouth(i);
 youthEdits(c);
 return i;
}
// the season's list for the calendar and the fixtures
function yMatches(kind){
 const s=ySide(kind);if(!s||!G.jr)return[];
 const k=s.k,L=G.jrl?.season===G.season?G.jrl.leagues[k]:(jrlBuild(),G.jrl.leagues[k]),log=yLog(kind),list=[];
 for(let r=0;r<2*jrlDays(k);r++){
  // both sides play the day after the U19 team, so that they can be watched too (on its days in its own league)
  const done=log.find(m=>m.k===r),round=jrlBaskets(k)?r>>1:r,date=jrlDate(k,round)+yDayOff(k),time=jrlClock(k,r,s.n);
  let home,opp,host,clock=time;
  // against your higher side the match is in its list: the hour and the hall are those it has there
  const theirs=i=>{const owner=yDerby(kind,i),o=owner&&MY_U19.indexOf(owner)<MY_U19.indexOf(kind)?jSide(owner):null,q=o?yTwinRound(k,r,s.n,o.n):undefined;return q===undefined?null:{o,q,m:jrlMatch(k,q,o.n)};};
  if(done){({home,opp}=done);const t=theirs(opp),q=done.twin??t?.q;if(t||q!==undefined&&jSide(yDerby(kind,opp)))clock=jrlClock(k,q,jSide(yDerby(kind,opp)).n);}
  else{
   const m=jrlMatch(k,r,s.n);if(!m)continue;opp=yOpponent(k,m.opp);
   const t=theirs(opp);
   if(t?.m){home=t.m.host===s.n;if(!home&&t.m.host!==t.o.n)host=yOpponent(k,t.m.host);clock=jrlClock(k,t.q,t.o.n);}
   else{home=m.home;if(!home&&m.host!==m.opp)host=yOpponent(k,m.host);}
  }
  list.push({k:r,date,time:clock,home,opp,...(host===undefined?{}:{host}),label:'R'+(r+1),done,played:!!done||round<L.round&&G.jr.reg?.k!==k});
 }
 return list;
}
// puts your result into the table of the side's league
function yEnter(k,n,other,r,x,y,ot){
 const L=G.jrl.leagues[k];
 for(const[i,f,g]of[[n,x,y],[other,y,x]]){
  const rec=L.rec[i],pts=f>g?(ot?2:3):ot?1:0;rec.p++;rec.gf+=f;rec.ga+=g;rec.pts+=pts;
  if(f>g)ot?rec.ow++:rec.w++;else ot?rec.ol++:rec.l++;
  if(jrlBaskets(k)){const day=(L.day=L.day||{})[i]=L.day[i]||[0,0];day[0]+=pts;day[1]+=f-g;}
 }
}
function yRecord(kind,m,{x,y,ot,st}){
 const s=ySide(kind),log=yLog(kind);if(log.some(q=>q.k===m.k))return;
 const pair=yPair(kind,m.k);if(!pair)return;
 yEnter(s.k,s.n,pair[0]===s.n?pair[1]:pair[0],m.k,x,y,ot);
 const derby=yDerby(kind,m.opp);
 log.push({k:m.k,x,y,ot,home:m.home,opp:m.opp,st:st?(derby?yDerbyNames(kind,st):st):tellJuniors(kind,m.opp,m.home,{x,y,ot})});sidePlayed(kind);
 // (the other side of yours is at home when the match is in its own hall)
 if(derby)yMirror(kind,s.k,m.k,m.opp,!m.home&&m.host===undefined,{x,y,ot},log.at(-1).st);
 // the others in the baskets play along with you
 if(jrlBaskets(s.k))G.jr.reg?.k===s.k?jrlWeekend():jrlTourPlay(s.k,m.k&1?5:3);
}
// a match of a league round: one of yours that was not watched is played and noted here;
// nothing comes back for one already in the table
function jrlPlay(k,a,b,order=0){
 const kind=G.jr?YSIDES.find(x=>{const s=ySide(x);return s&&s.k===k&&(s.n===a||s.n===b);}):null;
 if(!kind)return jrlGame(k,a,b);
 const s=ySide(kind),L=G.jrl.leagues[k],r=jrlBaskets(k)?2*L.round+order:L.round,log=yLog(kind);
 if(log.some(q=>q.k===r))return null;
 const got=jrlGame(k,a,b),home=a===s.n,[x,y,ot]=got;
 const res={x:home?x:y,y:home?y:x,ot},opp=yOpponent(k,home?b:a);
 log.push({k:r,...res,home,opp,st:tellJuniors(kind,opp,home,res)});sidePlayed(kind);
 yMirror(kind,k,r,opp,!home,res,log.at(-1).st);
 return got;
}
// the other team in one of your matches, as strong as its real results say
function yTeam(kind,i){
 const c=G.clubs[i],s=ySide(kind),n=JRL_TEAMS[s.k].findIndex((t,n)=>n!==s.n&&yOpponent(s.k,n)===i);
 const six=buildLines(c.youth),lineup=Array.from({length:GK1+1},(_,j)=>six[j]||c.youth.find(p=>!six.includes(p)&&!!p.gk===(j===GK1))||c.youth[j%c.youth.length]);
 // (another side of your own is as strong as its players are)
 const d=n<0||yDerby(kind,i)?0:Math.round(jrlPower(s.k,n)-youthStrength(c));
 const scaled=(p,slot)=>{const q={...atPos(p,slot)};for(const x of[...SKILLS,...(q.gk?['gkp']:[])])q[x]=clamp(q[x]+d,20,95);return{...fit({...q,fit:p.fit??100}),name:tagName(p),ovr:rating(q)};};
 return{name:c.name,special:specialFor(lineup,false),tactics:[0,1,2].map(()=>c.tactics||newPlan({})),lineup:lineup.map(scaled),reserve:six[GK1+1]?{...scaled(six[GK1+1],GK1+1),gk:true}:null};
}
