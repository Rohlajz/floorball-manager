// ---- promotion and relegation between the junior levels ----
// After every season
//  • the winner of each 3. liga group changes places with the last side of its region's 2. liga group;
//  • eight sides go up from the 2. liga to the next qualification for the CE liga: the winner of each of the seven
//    groups and the runner-up of the biggest group. The eight lowest-ranked sides of the 1. liga, which are the last
//    four of each of its two groups, come down into the places they leave: each as near to home as can be, so a
//    side may spend a season in the group of a neighbouring region.
// So every league starts the next season with as many sides as it had. Only a club's main side can go up to the
// national level.
// A club's B and C sides may share a league. Its main side does not play in one league with them where the region has a
// 3. liga: they do not go up into its league, and when it comes down into the league of its B side, the B side goes
// down a league as well. In a region with the 2. liga alone all of them may play in it together.
// about the middle of each junior region
const JR_AREAS={1:[13.1,49.95],2:[14.4,50.6],3:[14.45,50.05],4:[15.95,50.2],5:[14.9,49.3],6:[17,49.15],7:[17.75,49.75]};
// the national leagues: the twelve of the CE liga are ranked first, then come the sides of the 1. liga
const JR_CE=12;
const jrlRegion=k=>parseInt(k.slice(2));
// the sides of a regional league in the order of its table; in the basket league basket after basket
function jrlFinal(k){
 const L=G.jrl.leagues[k];
 if(!jrlBaskets(k))return[...JRL_TEAMS[k].keys()].sort((a,b)=>byPoints(L.rec[a],L.rec[b]));
 return L.round>=JRL_TOURS?L.baskets.flat():L.baskets.flatMap(b=>basketOrder(L,b,i=>L.day?.[i]));
}
// a side of a regional league: its club, and whether it is a second or third side of it
// (t.two: a second side without a letter; one of your own club that is not yours to run is called II or III)
const jrlSideOf=t=>{const m=t.two&&t.name.match(/^(.*) (II|III)$/),[base,x]=jrlBase(m?m[1]:t.name);return{base:base.toLowerCase(),x:t.two?'B':x};};
// the main side of a club and another side of it: these two may not meet in a league
const jrlClash=(a,b)=>a.base===b.base&&(!a.x||!b.x);
// the national sides of this season, and the order that will seed them next season as far as it is known: the CE
// liga, then the two 1. liga groups place by place (see jrNextStage)
const jrSidesNow=()=>G.jr.quali?G.jr.quali.groups.flat():Object.values(G.jr.groups).flat();
function jrRankNow(){
 const jr=G.jr;if(jr.rank&&jr.rank.length===36)return jr.rank;if(!jrDrawn())return null;
 const a=jrTable('A'),b=jrTable('B');return[...jrTable('CE'),...a.flatMap((i,k)=>[i,b[k]])].filter(i=>i!==undefined);
}
// Who would move if the season ended now. rank: the national order, or null while it is not known (then nobody
// comes down from there yet, and the sides marked to go up are those that would).
// ups: {k,n} sides going up to the national level; downs: {i,k,n} club i comes down into league k, into the place
// of side n; swaps: {k3,n3,k2,n2} the 3. liga side n3
// and the 2. liga side n2 change places
function jrPlan(rank){
 const keys=Object.keys(JRL),lists={},final={};
 for(const k of keys){lists[k]=JRL_TEAMS[k];final[k]=jrlFinal(k);}
 const nat=new Set((rank||jrSidesNow()).map(i=>G.clubs[i]?.name.toLowerCase()));
 // (the main side of a club of the national leagues plays there: one of its sides down here is a second side)
 const side=t=>{const s=jrlSideOf(t);return!s.x&&nat.has(s.base)?{...s,x:'B'}:s;};
 const twos=keys.filter(k=>k[0]==='2'),big=twos.reduce((a,b)=>lists[b].length>lists[a].length?b:a),ups=[];
 for(const k of twos){
  let want=k===big?2:1;
  for(const n of final[k]){
   if(!want)break;
   // only a club's first side, and only of a club that is not up there already
   const s=side(lists[k][n]);if(s.x)continue;
   ups.push({k,n});want--;
  }
 }
 // The lowest-ranked sides of the 1. liga come down, as many as go up: the last four of each group. Each takes
 // one of the places that have become free, all of them together as near to home as can be
 const threes=keys.filter(k=>k[0]==='3'),below=k2=>threes.filter(k=>jrlRegion(k)===jrlRegion(k2)),downs=[];
 // the sides a club has in a league
 const others=(name,k)=>lists[k].map((t,n)=>n).filter(n=>side(lists[k][n]).base===name);
 const placing=!!rank&&rank.length-JR_CE>=ups.length;
 if(placing){
  const teams=rank.slice(rank.length-ups.length).map(i=>({i,at:placeOf(G.clubs[i])})),places=ups;
  const way=(t,k)=>{const[x,y]=t.at,[a,b]=JR_AREAS[jrlRegion(k)];return Math.hypot((a-x)*.7,b-y);};
  const homeOf=t=>t.home||(t.home=twos.reduce((a,b)=>way(t,b)<way(t,a)?b:a));
  // a side goes to the group of its own region if there is a place, yours before all others
  const far=(t,p)=>(p.k===homeOf(t)?0:t.i?1e3:3e3)+way(t,p.k);
  // the best free place for each in turn, then two change places as long as that is better for both together
  const free=places.map((p,j)=>j);
  for(const t of teams){t.j=free.reduce((a,b)=>far(t,places[b])<far(t,places[a])?b:a);free.splice(free.indexOf(t.j),1);}
  for(let again=true,n=0;again&&n<60;n++){
   again=false;
   for(const a of teams)for(const b of teams)if(a!==b&&far(a,places[b.j])+far(b,places[a.j])<far(a,places[a.j])+far(b,places[b.j])-1e-9){[a.j,b.j]=[b.j,a.j];again=true;}
  }
  for(const t of teams)downs.push({i:t.i,k:places[t.j].k,n:places[t.j].n});
 }
 const going=placing||!rank?ups:[],swaps=[];
 const leaves=(k2,n)=>going.some(u=>u.k===k2&&u.n===n)||swaps.some(s=>s.k2===k2&&s.n2===n);
 // the sides of a league next season, as far as that is known
 const next2=k2=>[...lists[k2].filter((t,n)=>!leaves(k2,n)).map(side),...downs.filter(d=>d.k===k2).map(d=>({base:G.clubs[d.i].name.toLowerCase(),x:''})),...swaps.filter(s=>s.k2===k2).map(s=>side(lists[s.k3][s.n3]))];
 const next3=k3=>[...lists[k3].filter((t,n)=>!swaps.some(s=>s.k3===k3&&s.n3===n)).map(side),...swaps.filter(s=>s.k3===k3).map(s=>side(lists[s.k2][s.n2]))];
 // the best side of a 3. liga group that may go up: not into the league of its club's main side
 const riser=k3=>{const there=next2('2-'+jrlRegion(k3));return final[k3].find(n=>!swaps.some(s=>s.k3===k3&&s.n3===n)&&!there.some(t=>jrlClash(t,side(lists[k3][n]))));};
 // 1. A main side does not share its 2. liga group with another side of its club. When it comes down into that
 // group, the other one goes down a league too, and a side of the 3. liga comes up for it (from the group the
 // club's C side plays in, if it has one there)
 for(const k2 of twos){
  if(!below(k2).length)continue;
  const mains=[...lists[k2].filter((t,n)=>!leaves(k2,n)&&!side(t).x).map(t=>side(t).base),...downs.filter(d=>d.k===k2).map(d=>G.clubs[d.i].name.toLowerCase())];
  for(const club of mains)for(const n2 of others(club,k2)){
   if(leaves(k2,n2)||!side(lists[k2][n2]).x)continue;
   const groups=[...below(k2)].sort((a,b)=>next3(b).some(t=>t.base===club)-next3(a).some(t=>t.base===club));
   for(const k3 of groups){const n3=riser(k3);if(n3===undefined)continue;swaps.push({k3,n3,k2,n2,pushed:true});break;}
  }
 }
 // 2. the winner of each 3. liga group and the last side of its region's 2. liga change places
 for(const k3 of threes){
  const k2='2-'+jrlRegion(k3);if(!lists[k2])continue;
  const up=riser(k3);if(up===undefined)continue;
  // from the bottom: a main side does not go down into the group of its B or C side. Where the region has two
  // groups of the 3. liga it goes to the other one; otherwise it stays and the next side goes down
  const low=[...final[k2]].reverse().filter(n=>!leaves(k2,n)),left=threes.filter(k=>jrlRegion(k)===jrlRegion(k3)&&k>=k3).length;
  const fits=n=>!lists[k3].some((t,m)=>m!==up&&!swaps.some(s=>s.k3===k3&&s.n3===m)&&jrlClash(side(t),side(lists[k2][n])))&&!swaps.filter(s=>s.k3===k3).some(s=>jrlClash(side(lists[s.k2][s.n2]),side(lists[k2][n])));
  const down=low.slice(0,left).find(fits)??low.find(fits);
  if(down===undefined)continue;
  swaps.push({k3,n3:up,k2,n2:down});
 }
 return{keys,lists,final,ups:going,downs,swaps};
}
// the same for the tables: which rows to mark. Counted once for every state of the leagues
let jrMarked=null;
function jrMarks(){
 if(G.jrl?.season!==G.season)jrlBuild();
 const stamp=[G.season,G.jr.round,G.jr.stage,...Object.values(G.jrl.leagues).map(L=>L.round+(L.day?Object.keys(L.day).length/100:0)+L.rec.reduce((s,r)=>s+r.p,0)/1e4)].join('|');
 if(jrMarked?.stamp===stamp)return jrMarked;
 const plan=jrPlan(jrRankNow()),up=new Set(),down=new Set();
 for(const u of plan.ups)up.add(u.k+'|'+u.n);
 for(const s of plan.swaps){up.add(s.k3+'|'+s.n3);down.add(s.k2+'|'+s.n2);}
 return jrMarked={stamp,up,down,clubs:new Set(plan.downs.map(d=>d.i)),big:plan.keys.filter(k=>k[0]==='2').reduce((a,b)=>plan.lists[b].length>plan.lists[a].length?b:a)};
}
// what stands under the table of a regional league
function jrlMoveNote(k,marks){
 const two=k[0]==='2',below=two&&Object.keys(JRL).some(x=>x[0]==='3'&&jrlRegion(x)===jrlRegion(k));
 const keys=two?`<i class="key"></i><span>Goes up to the qualification for the CE liga</span>${below?' · <i class="key down"></i><span>Goes down to the 3. liga</span>':''}`:'<i class="key"></i><span>Goes up to the 2. liga</span>';
 const who=two?(jrlBaskets(k)?'':k===marks.big?'<span>The two best teams of this league go up: it is the biggest group.</span> ':'<span>The best team of this league goes up.</span> ')+'<span>Only a club\'s main team can go up, and only if the club is not in the national leagues already.</span> '
   +(below?'<span>A club\'s main team never plays in the same league as its B team: if the main team comes down into this league, the B team goes down to the 3. liga.</span>':'<span>This region has no 3. liga: the main, B and C teams of a club may all play in this league.</span>')
  :'<span>The best team goes up.</span> <span>A B or C team cannot go up into the league of its club\'s main team: then the next one goes.</span> <span>A club\'s B and C teams may play in the same league.</span>';
 return`${jrlBaskets(k)?'':`<div class="row"><small>${keys}</small></div>`}<p><small>${jrlBaskets(k)?'<span>After the last round the two best teams of the top basket that may go up play the qualification for the CE liga next season.</span> ':''}${who} <span>The league starts next season with the same number of teams.</span></small></p>`;
}
// every regional league is played to its end: the rounds that are left are played at once
function jrlFinishAll(){
 if(G.jrl?.season!==G.season)jrlBuild();
 jrlAdvance();
 const mine=G.jr?.reg?.k;
 for(const k in G.jrl.leagues){
  const L=G.jrl.leagues[k];
  for(let n=0;n<80&&L.round<jrlRounds(k);n++){
   // (in your own league your matches are played already: see jrFinish)
   if(k===mine)jrlBaskets(k)?jrlTournament(k,G.jr.reg.ids.indexOf(0)):jrlOthers();
   else jrlBaskets(k)?jrlTournament(k):jrlRound(k);
  }
 }
}
// The end of the season: the moves are made, and the new season is built on them. The national order for the next
// qualification (G.jr.rank) loses the sides that go down and gets those that come up at its end; the regional lists
// become the career's own (G.jrlTeams), each in the order its league finished.
function juniorMoves(){
 const jr=G.jr;if(!jr?.rank||jr.rank.length!==36||jr.rank.some(i=>!G.clubs[i]))return;
 jrlFinishAll();
 const{keys,lists,final,ups,downs,swaps}=jrPlan(jr.rank),nat=new Set(jr.rank.map(i=>G.clubs[i].name.toLowerCase())),first=!G.jrlTeams;
 // a side without a letter whose club plays in the national leagues is that club's second side (and, when the
 // club is yours, not yours to run)
 const twin=t=>!jrlSideOf(t).x&&nat.has(jrlSideOf(t).base);
 const next={},at=(k,n)=>final[k].indexOf(n),note={up:[],down:[],up2:[],down3:[],mine:[]};
 for(const k of keys)next[k]=final[k].map(n=>{
  const t={...lists[k][n]};
  if(first&&twin(t))t.two=1;
  return t;
 });
 const ownSide=t=>{const s=jrlSides(0).find(s=>s.team===t.name);return s?'U19 '+s.x:!twin(t)&&jrlIsOwn(t)?'U19':'';};
 const rank=jr.rank.filter(i=>!downs.some(d=>d.i===i));
 for(const u of ups){
  const t=lists[u.k][u.n],up=jrlIsOwn(t)?0:jrlClub(t.name,new Set(jr.rank)),c=G.clubs[up];
  if(up){
   // a squad about as good as the weaker sides of the 1. liga, the better the more clearly it won its league; from
   // now on it is kept like those of the other national sides
   c.youth=c.youth||[];c.yt=c.yt||emptyRecord();c.jrUp=clamp(Math.round(34+t.s*5),45,48);
   fillYouth(c,up,YOUTH_MIN);
   const shift=Math.round(c.jrUp-youthStrength(c));
   for(const p of c.youth){for(const x of[...SKILLS,...(p.gk?['gkp']:[])])p[x]=clamp(p[x]+shift,20,95);p.pot=Math.max(rating(p),Math.min(95,p.pot+shift));}
   youthEdits(c);
   const known=TEAMS[mainName(c.name)]||TEAMS[c.name]||{};
   // (where it is at home, if that is not known: the middle of the region it came from)
   if(!townPlace(known.town||c.town)&&!known.region)c.geo=JR_AREAS[jrlRegion(u.k)];
  }
  rank.push(up);note.up.push(t.name);
  if(!up)note.mine.push('Our U19 team goes up: next season it plays the qualification for the CE liga.');
 }
 for(const d of downs){
  const low=G.clubs[d.i];
  // the side that comes down is among the better ones of its new league, but not sure to win it
  delete low.jrUp;
  // A second side that carries the club's own name gets a letter now, so that the two can be told apart. (Not
  // when the club is yours: a side with your club's letter would be yours to run, and this one is not.)
  const all=()=>Object.values(next).flat(),same=all().find(q=>q.name.toLowerCase()===low.name.toLowerCase());
  if(same){const free=(d.i?['B','C','D']:['II','III']).find(x=>!all().some(q=>q.name===low.name+' '+x));same.name=low.name+' '+free;if(d.i)delete same.two;}
  next[d.k][at(d.k,d.n)]={name:low.name,s:d.i?clamp(Math.round((2.3+(youthStrength(low)-47)/10)*10)/10,2,2.6):clamp(Math.round((youthStrength(low)-32)/.5)/10,.5,3)};
  note.down.push(low.name);
  if(!d.i)note.mine.push(`Our U19 team goes down to the ${jrlName(d.k)}.`);
 }
 for(const s of swaps){
  const a=next[s.k3][at(s.k3,s.n3)],b=next[s.k2][at(s.k2,s.n2)];
  next[s.k2][at(s.k2,s.n2)]=a;next[s.k3][at(s.k3,s.n3)]=b;
  // the 2. liga is the better league: the best of the 3. liga is about average there, and the other way round
  a.s=clamp(Math.round((a.s-JRL_STEP)*10)/10,.1,3);b.s=clamp(Math.round((b.s+JRL_STEP)*10)/10,.1,3);
  note.up2.push(a.name);note.down3.push(b.name);
  const up=ownSide(lists[s.k3][s.n3]),down=ownSide(lists[s.k2][s.n2]);
  if(up)note.mine.push(`Our ${up} team goes up to the ${jrlName(s.k2)}.`);
  if(down)note.mine.push(`Our ${down} team goes down to the ${jrlName(s.k3)}.`,...(s.pushed?['It cannot play in the same league as our U19 team.']:[]));
 }
 // How good a side is counts within its league. The best one leaves it every year and a weaker one comes, so the
 // others are moved up by as much as the league has lost: its level stays where it was over the years
 const own=new Set([G.clubs[0].name,...jrlSides(0).map(s=>s.team)]);
 for(const k of keys){
  const l=next[k].filter(t=>!own.has(t.name)),d=1.5-l.reduce((a,t)=>a+t.s,0)/(l.length||1);
  if(Math.abs(d)>=.05)for(const t of l)t.s=clamp(Math.round((t.s+d)*10)/10,.1,3);
 }
 G.jrlTeams=next;jr.rank=rank;jrMarked=null;
 const list=(text,names)=>names.length?`${text} ${names.join(', ')}.`:'';
 jrNote('Junior leagues: who goes up and who goes down',[...note.mine,list('Up to the qualification for the CE liga:',note.up),list('Down to the 2. liga juniorů:',note.down),list('Up to the 2. liga juniorů:',note.up2),list('Down to the 3. liga juniorů:',note.down3)].filter(Boolean).map(t=>`<span>${t}</span>`).join(' '));
}
