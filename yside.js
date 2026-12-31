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
// every junior of yours, in all three teams
const myJuniors=()=>[...G.clubs[0].youth,...YSIDES.flatMap(yList)];
function yEnsure(){if(G.jr)for(const s of jrlSides(0))jrlSideClub(s,0);}
// matches of yours already played this season
function yLog(kind){
 if(G.jrl?.season!==G.season)jrlBuild();
 const all=G.jrl.log||(G.jrl.log={});return all[kind]||(all[kind]=[]);
}
// the pairs of matchday r as places in the league table, yours only; [home, away]
function yPair(kind,r){
 const s=ySide(kind),k=s.k,L=G.jrl.leagues[k],size=JRL_TEAMS[k].length;
 if(jrlBaskets(k)){
  if(r>>1!==L.round||L.round>=JRL_TOURS.length)return null;
  const basket=L.baskets.find(b=>b.includes(s.n)),ring=(r>>1)%2?[0,2,4,1,3]:[0,1,2,3,4];
  return[0,1,2,3,4].map(i=>[basket[ring[i]],basket[ring[(i+1)%5]]]).filter(m=>m.includes(s.n))[r&1];
 }
 const ids=[...Array(size).keys()];if(size%2)ids.push(-1);
 const pair=jrPairs(ids,r).find(m=>m.includes(s.n));
 return pair&&!pair.includes(-1)?pair:null;
}
// the opponent's club, with a squad to put on the floor
function yOpponent(k,n){
 const i=jrlClub(JRL_TEAMS[k][n].name,new Set()),c=G.clubs[i];
 c.youth=c.youth||[];c.yt=c.yt||emptyRecord();
 const before=c.youth.length;fillYouth(c,i,YOUTH_MIN);if(i>0&&c.youth.length>before)capYouth(i);
 if(i>0&&c.gone&&!c.jrSet){
  c.jrSet=true;const d=Math.round(32+JRL_TEAMS[k][n].s*5-youthStrength(c));
  for(const p of c.youth){for(const x of[...SKILLS,...(p.gk?['gkp']:[])])p[x]=clamp(p[x]+d,20,95);p.pot=Math.max(rating(p),Math.min(95,p.pot+d));}
 }
 return i;
}
// the season's list for the calendar and the fixtures
function yMatches(kind){
 const s=ySide(kind);if(!s||!G.jr)return[];
 const k=s.k,L=G.jrl?.season===G.season?G.jrl.leagues[k]:(jrlBuild(),G.jrl.leagues[k]),log=yLog(kind),list=[];
 const total=jrlBaskets(k)?2*JRL_TOURS.length:jrlRounds(k);
 for(let r=0;r<total;r++){
  // the B juniors play the day after the U19 team and the C juniors the day before, so both can be watched
  const done=log.find(m=>m.k===r),date=jrlDate(k,jrlBaskets(k)?r>>1:r)+(kind==='yb'?DAY:-DAY),time=r&1&&jrlBaskets(k)?'14:00':'10:00';
  let home,opp;
  if(done)({home,opp}=done);
  else{const pair=yPair(kind,r);if(!pair)continue;home=pair[0]===s.n;opp=yOpponent(k,home?pair[1]:pair[0]);}
  const round=jrlBaskets(k)?r>>1:r;
  list.push({k:r,date,time,home,opp,label:'R'+(r+1),done,played:!!done||round<L.round});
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
function yRecord(kind,m,{x,y,ot}){
 const s=ySide(kind),log=yLog(kind);if(log.some(q=>q.k===m.k))return;
 const pair=yPair(kind,m.k);if(!pair)return;
 yEnter(s.k,s.n,pair[0]===s.n?pair[1]:pair[0],m.k,x,y,ot);
 log.push({k:m.k,x,y,ot,home:m.home,opp:m.opp});
}
// a match of a league round: one of yours that was not watched is played and noted here;
// nothing comes back for one already in the table
function jrlPlay(k,a,b,order=0){
 const kind=G.jr?YSIDES.find(x=>{const s=ySide(x);return s&&s.k===k&&(s.n===a||s.n===b);}):null;
 if(!kind)return jrlGame(k,a,b);
 const s=ySide(kind),L=G.jrl.leagues[k],r=jrlBaskets(k)?2*L.round+order:L.round,log=yLog(kind);
 if(log.some(q=>q.k===r))return null;
 const got=jrlGame(k,a,b),home=a===s.n,[x,y,ot]=got;
 log.push({k:r,x:home?x:y,y:home?y:x,ot,home,opp:yOpponent(k,home?b:a)});
 return got;
}
// the other team in one of your matches, as strong as its real results say
function yTeam(kind,i){
 const c=G.clubs[i],s=ySide(kind),n=JRL_TEAMS[s.k].findIndex((t,n)=>n!==s.n&&yOpponent(s.k,n)===i);
 const six=buildLines(c.youth),lineup=Array.from({length:GK1+1},(_,j)=>six[j]||c.youth.find(p=>!six.includes(p)&&!!p.gk===(j===GK1))||c.youth[j%c.youth.length]);
 const d=n<0?0:Math.round(32+JRL_TEAMS[s.k][n].s*5-youthStrength(c));
 const scaled=(p,slot)=>{const q={...atPos(p,slot)};for(const x of[...SKILLS,...(q.gk?['gkp']:[])])q[x]=clamp(q[x]+d,20,95);return{...fit({...q,fit:p.fit??100}),name:tagName(p),ovr:rating(q)};};
 return{name:c.name,special:specialFor(lineup,false),tactics:[0,1,2].map(()=>c.tactics||newPlan({})),lineup:lineup.map(scaled),reserve:six[GK1+1]?{...scaled(six[GK1+1],GK1+1),gk:true}:null};
}
