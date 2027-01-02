// the post-season as Český florbal runs it: play-off, play-up, play-down
const STAGES=['1st round','2nd round','3rd round','Finals and first play-down','Play-down'];
// games the higher seed plays at home, by series type
const PATTERN={bo1:[1],bo3:[1,0,1],bo5:[1,1,0,0,1],bo7:[1,1,0,0,1,0,1],baraz:[1,0,1,0,1],agg:[0,1]};
const need=s=>(PATTERN[s.type].length+1)/2;
// "agg" is two matches in one weekend with the goals added together: wa and wb are then goals, n the
// matches played, and the first match is at home for the club that finished lower
const isAgg=s=>s.type==='agg';
const playedOf=s=>isAgg(s)?s.n||0:s.wa+s.wb;
const over=s=>isAgg(s)?s.n===2:Math.max(s.wa,s.wb)>=need(s);
const winner=s=>s.wa>s.wb?s.a:s.b;
const loser=s=>s.wa>s.wb?s.b:s.a;
// a is the higher seed; clubs are stored by their number
const series=(id,league,name,type,a,b)=>({id,league,name,type,a,b,wa:0,wb:0});
const allSeries=()=>G.po.stages.flat();
const find=id=>allSeries().find(s=>s.id===id);
const mySeries=()=>G.po&&!G.po.done&&!G.po.choice?allSeries().find(s=>!over(s)&&(s.a===0||s.b===0))||null:null;
const seedOf=(league,i)=>G.po.seeds[league].indexOf(i);
const bySeed=(league,list)=>[...list].sort((a,b)=>seedOf(league,a)-seedOf(league,b));

function startPlayoffs(){
 const seeds={};
 for(const d of DIVS)seeds[d.id]=seedList(d);
 G.po={v:2,seeds,stages:[],picks:{},choice:null,done:false};
 advancePlayoffs();playoffDay();
}
// the three best teams left choose their opponents; returns null while you still have to choose
function draft(key,pickers,pool){
 const left=[...pool],pairs=[];
 for(const [n,p] of pickers.entries()){
  let o=G.po.picks[key+n];
  if(o===undefined){
   if(left.length===1)o=left[0];
   else if(p===0&&!G.po.preview){G.po.choice={key:key+n,options:[...left]};return null;}
   else o=[...left].sort((a,b)=>G.clubs[a].level-G.clubs[b].level)[0];
   G.po.picks[key+n]=o;
  }
  left.splice(left.indexOf(o),1);pairs.push([p,o]);
 }
 return{pairs,rest:left};
}
const league8=(id,label,type,list)=>list.map(([a,b],i)=>series(`${id}-${label}${i}`,id,label==='QF'?'Quarter-final':label,type,a,b));
function quarterFinals(id,type,top,rest){
 const d=draft(id+'QF',top.slice(0,3),rest);
 if(!d)return null;
 return league8(id,'QF',type,[...d.pairs,[top[3],d.rest[0]]]);
}
const DIVIZE=['L4A','L4B','L4C','L4D','L4E'];
function playUpRoundOne(){
 const S=G.po.seeds,at=code=>S['L4'+code[1]][+code[0]-1];
 const sixths=DIVIZE.map(d=>S[d][5]).sort((a,b)=>byPoints(G.clubs[a],G.clubs[b]));
 const pairs=['3C 5B','3A 4B','2B 5C','4A 4C','3B 5A','2A x2','2C x1','3E 4D','2D 5E','2E 5D','3D 4E'];
 return pairs.map((p,i)=>{const[x,y]=p.split(' ');return series('PU1-'+i,'L4','Play-up, round 1','bo5',at(x),y[0]==='x'?sixths[y[1]-1]:at(y));});
}
// ---- region 5: the first four of its two groups play two rounds for two places in the Divize ----
const FIVE=['L5F','L5G'];// Vysočina and Jižní Čechy
const inFive=d=>LAYOUT==='real'&&FIVE.includes(d.id);
const fiveSeries=(round,letter,pair)=>series(`R5-${round}${letter}`,'R5','Regional play-off, round '+round,'agg',...pair);
// better placed first; clubs that finished level are told apart by their points per game
function fiveOrder(a,b){
 const S=G.po.seeds,place=i=>Math.min(...FIVE.map(id=>S[id].indexOf(i)).filter(k=>k>=0)),rate=i=>G.clubs[i].pts/(G.clubs[i].p||1);
 return place(a)-place(b)||rate(b)-rate(a)?(place(a)-place(b)||rate(b)-rate(a))<0?[a,b]:[b,a]:[a,b];
}
function fiveFirst(){
 const[v,j]=FIVE.map(id=>G.po.seeds[id]);
 if(LAYOUT!=='real'||!(v?.length>=4&&j?.length>=4))return[];
 return[0,1,2,3].map(k=>fiveSeries(1,'ABCD'[k],fiveOrder(v[k],j[3-k])));
}
// one match of such a pair, x goals for the better placed club
function aggPlay(s,x,y){s.wa+=x;s.wb+=y;s.n=(s.n||0)+1;}
// The rounds of every league, each made as soon as the series it depends on are decided, so that no league waits for
// another one. A rule has its column in the bracket, the series it makes, the ones it needs, and how they are made:
// null while you still have to choose your opponent.
const PO_RULES=(()=>{
 const S=id=>G.po.seeds[id],W=id=>winner(find(id)),L=id=>loser(find(id)),rules=[],rule=(n,makes,needs,make)=>rules.push({n,makes,needs,make});
 const ids=(id,k,from=0)=>Array.from({length:k},(_,i)=>id+(i+from)),NL=['L3W','L3E'];
 // 1st round
 for(const id of['L1','L2']){
  rule(0,[id+'-R0',id+'-R1'],[],()=>[series(id+'-R0',id,'Preliminary round','bo3',S(id)[6],S(id)[9]),series(id+'-R1',id,'Preliminary round','bo3',S(id)[7],S(id)[8])]);
  rule(0,ids(id+'-PD',2),[],()=>[series(id+'-PD0',id,'Play-down semifinal','bo7',S(id)[10],S(id)[13]),series(id+'-PD1',id,'Play-down semifinal','bo7',S(id)[11],S(id)[12])]);
 }
 for(const id of NL){
  rule(0,ids(id+'-QF',4),[],()=>quarterFinals(id,'bo5',S(id).slice(0,4),S(id).slice(4,8)));
  rule(0,ids(id+'-PD',2),[],()=>[series(id+'-PD0',id,'Play-down semifinal','bo7',S(id)[8],S(id)[11]),series(id+'-PD1',id,'Play-down semifinal','bo7',S(id)[9],S(id)[10])]);
 }
 rule(0,ids('PU1-',11),[],()=>playUpRoundOne());
 rule(0,['R5-1A','R5-1B','R5-1C','R5-1D'],[],()=>fiveFirst());
 // 2nd round
 for(const[id,type]of[['L1','bo7'],['L2','bo5']])rule(1,ids(id+'-QF',4),[id+'-R0',id+'-R1'],()=>{
  const low=bySeed(id,[W(id+'-R0'),W(id+'-R1')]);return quarterFinals(id,type,S(id).slice(0,4),[S(id)[4],S(id)[5],...low]);
 });
 rule(1,['L1-PD2'],ids('L1-PD',2),()=>{const d=bySeed('L1',[L('L1-PD0'),L('L1-PD1')]);return[series('L1-PD2','L1','Play-down final','bo7',d[0],d[1])];});
 for(const id of NL)rule(1,ids(id+'-SF',2),ids(id+'-QF',4),()=>{
  const t=bySeed(id,ids(id+'-QF',4).map(W));return[series(id+'-SF0',id,'Semi-final','bo5',t[0],t[3]),series(id+'-SF1',id,'Semi-final','bo5',t[1],t[2])];
 });
 // the winners of the Divize groups come in here; a number is the winner of that series of the round before
 ['L4A 0','1 2','L4B 3','L4C 4','5 6','L4D 7','8 9','L4E 10'].forEach((pair,i)=>{
  const two=pair.split(' '),who=x=>x[0]==='L'?S(x)[0]:W('PU1-'+x);
  rule(1,['PU2-'+i],two.filter(x=>x[0]!=='L').map(x=>'PU1-'+x),()=>[series('PU2-'+i,'L4','Play-up, round 2','bo5',who(two[0]),who(two[1]))]);
 });
 rule(1,['R5-2A','R5-2B'],['R5-1A','R5-1B','R5-1C','R5-1D'],()=>[['A','A','C'],['B','B','D']].map(([x,a,b])=>fiveSeries(2,x,fiveOrder(W('R5-1'+a),W('R5-1'+b)))));
 // 3rd round
 rule(2,ids('L1-SF',2),ids('L1-QF',4),()=>{
  const t=bySeed('L1',ids('L1-QF',4).map(W)),d=draft('L1SF',[t[0]],t.slice(1));if(!d)return null;
  const other=bySeed('L1',d.rest);return[series('L1-SF0','L1','Semi-final','bo7',...d.pairs[0]),series('L1-SF1','L1','Semi-final','bo7',other[0],other[1])];
 });
 rule(2,ids('L2-SF',2),ids('L2-QF',4),()=>{const u=bySeed('L2',ids('L2-QF',4).map(W));return[series('L2-SF0','L2','Semi-final','bo5',u[0],u[3]),series('L2-SF1','L2','Semi-final','bo5',u[1],u[2])];});
 for(const id of NL)rule(2,[id+'-F'],ids(id+'-SF',2),()=>[series(id+'-F',id,'Final','bo5',...bySeed(id,[W(id+'-SF0'),W(id+'-SF1')]))]);
 for(const i of[0,1,2,3])rule(2,['PU3-'+i],ids('PU2-',2,2*i),()=>[series('PU3-'+i,'L4','Play-up, round 3','bo5',W('PU2-'+i*2),W('PU2-'+(i*2+1)))]);
 // finals and play-downs
 rule(3,['L1-F'],ids('L1-SF',2),()=>[series('L1-F','L1','Superfinále','bo1',...bySeed('L1',[W('L1-SF0'),W('L1-SF1')]))]);
 rule(3,['L2-F'],ids('L2-SF',2),()=>[series('L2-F','L2','Final','bo5',...bySeed('L2',[W('L2-SF0'),W('L2-SF1')]))]);
 NL.forEach((id,i)=>rule(3,['B2-'+i],['L2-PD'+i,id+'-F'],()=>[series('B2-'+i,'B2','Play-down 1. liga / Národní liga','bo5',W('L2-PD'+i),L(id+'-F'))]));
 ['L3W-PD0','L3W-PD1','L3E-PD0','L3E-PD1'].forEach((pd,i)=>rule(3,['B3-'+i],[pd,'PU3-'+i],()=>[series('B3-'+i,'B3','Play-down Národní liga / Divize','baraz',W(pd),L('PU3-'+i))]));
 rule(4,['B1'],['L1-PD2','L2-F'],()=>[series('B1','B1','Play-down Superliga / 1. liga','bo5',W('L1-PD2'),L('L2-F'))]);
 return rules;
})();
function simulateGame(s){
 const d=(clubRating(s.a)-clubRating(s.b))/5;
 let[x,y]=madeUpScore(d);
 // over two matches only the goals of both together have to be decided
 const tied=isAgg(s)?s.n===1&&s.wa+x===s.wb+y:x===y,ot=tied&&isAgg(s)?Math.random()<.5?'OT':'SO':tied;
 if(tied)Math.random()<.5+d/10?x++:y++;
 const first=!!PATTERN[s.type][playedOf(s)];
 if(first)logGame(s.a,s.b,x,y,ot,s.name);else logGame(s.b,s.a,y,x,ot,s.name);
 creditPo=true;let seen;try{seen=[creditGame(s.a,x,y),creditGame(s.b,y,x)];}finally{creditPo=false;}
 keepBrief(first?s.a:s.b,first?seen:seen.reverse(),leagueMinutes(tierOf(s.a)),OVERTIME[s.name==='Superfinále'?'superfinal':'playoff'].minutes);
 if(isAgg(s))aggPlay(s,x,y);else x>y?s.wa++:s.wb++;
}
// builds the rounds as far as the results allow
function advancePlayoffs(){
 const po=G.po;if(!po||po.done)return;
 // in a career saved before every league had a clock of its own, what is still open goes on from tomorrow
 for(const s of allSeries())if(!over(s)&&!s.from){s.from=today()+DAY;s.base=playedOf(s);delete s.min;}
 // (region 5 has its play-off only where both its groups are played)
 const rules=PO_RULES.filter(r=>r.makes[0][0]!=='R'||fiveFirst().length);
 let made=true,open=false;po.choice=null;
 while(made){
  made=false;open=false;
  for(const r of rules){
   if(r.makes.some(find))continue;
   const next=r.needs.every(id=>{const s=find(id);return s&&over(s);})?r.make():null;
   if(!next){open=true;continue;}
   // the first round starts on the same day everywhere, a later one when the clubs have had two days to get ready
   for(const s of next)s.from=r.n?Math.max(playoffStart(s.league),today()+2*DAY):playoffStart(s.league);
   (po.stages[r.n]??=[]).push(...next);made=true;
  }
 }
 for(let n=0;n<STAGES.length;n++)po.stages[n]??=[];
 if(!open&&!po.choice&&allSeries().every(over))po.done=true;
}
// the others still playing
const openSeries=()=>G.po&&!G.po.done?allSeries().filter(s=>!over(s)&&s.a!==0&&s.b!==0):[];
const waitingPlayoffs=()=>!!G.po&&!G.po.done&&!G.po.choice&&!mySeries();
// The morning after: every game whose date has passed is played, except yours. When your own season in a lower
// league ends later than the big ones, their play-offs have been under way for a while: those days are made up for
function playoffDay(){
 const po=G.po;if(!po||po.done)return;
 const now=G.date;
 for(let day=Math.min(now,(po.day??Math.min(now,playoffStart('L1')))+DAY);day<=now;day+=DAY){
  G.date=day;let any=false;
  for(const s of openSeries())while(!over(s)&&seriesDate(s)<day){simulateGame(s);any=true;}
  if(any)advancePlayoffs();
 }
 G.date=po.day=now;
}
// the next games of the others, for the home page
function playoffComing(){
 const mine=myDiv(),wanted=mine.tier===4?['L4','B3']:inFive(mine)?['R5']:mine.tier>4?['L1']:mine.tier===3?[mine.id,'B2','B3']:mine.tier===2?['L2','B1','B2']:['L1','B1'];
 const near=openSeries().filter(s=>wanted.includes(s.league));
 return(near.length?near:openSeries().slice(0,12)).map(s=>{
  const date=seriesDate(s),up=PATTERN[s.type][playedOf(s)],home=up?s.a:s.b,away=up?s.b:s.a;
  return{s,date,home,away,time:kickoffTime(divOf(G.clubs[s.a].div),date,G.clubs[home].name,G.clubs[away].name)};
 }).sort((a,b)=>a.date-b.date||a.time.localeCompare(b.time));
}
// the day on which the next of those games will have been played
const nextPlayoffDay=()=>Math.max(today()+DAY,Math.min(...openSeries().map(seriesDate))+DAY);
function choose(o){
 if(!G.po.choice||!G.po.choice.options.includes(o))return;
 G.po.picks[G.po.choice.key]=o;G.po.choice=null;advancePlayoffs();
}
// after your own game; the others play theirs on their own days
function playoffResult(s,x,y){
 if(isAgg(s))s.a===0?aggPlay(s,x,y):aggPlay(s,y,x);
 else (s.a===0)===x>y?s.wa++:s.wb++;
 if(over(s))advancePlayoffs();
}
const champion=()=>{const f=G.po&&find('L1-F');return f&&over(f)?winner(f):null;};
const playoffPrize=()=>Math.round((allSeries().filter(s=>over(s)&&winner(s)===0&&s.league[0]!=='B').length*PLAYOFF_WIN+(champion()===0?TITLE:0))*myT()/100)*100;
const clubName=i=>teamLink(i,i===0?`<b class="mine">${G.clubs[i].name}</b>`:G.clubs[i].name);
// who has gone up or down for certain, judged from the series that are finished
function fates(list,done){
 const m=new Map();
 for(const s of list){
  if(!done(s))continue;
  const w=s.wa>s.wb?s.a:s.b,l=w===s.a?s.b:s.a,middle=s.league==='L2'||s.league.startsWith('L3');
  // in a play-down between two divisions only a win by the lower side moves anyone
  if(s.league[0]==='B'){if(w===s.b){m.set(s.b,'up');m.set(s.a,'down');}}
  else if(s.league==='L1'&&s.name==='Play-down final')m.set(l,'down');
  else if(middle&&s.name.startsWith('Play-down'))m.set(l,'down');
  else if(middle&&s.name==='Final'||s.name==='Play-up, round 3'||s.name==='Regional play-off, round 2')m.set(w,'up');
 }
 return m;
}
const fateMark=(f,html)=>f?`<span class="fate ${f}" title="${f==='up'?'Promoted':'Relegated'}">${html}</span>`:html;
const fateName=i=>fateMark(G.po&&fates(allSeries(),over).get(i),clubName(i));
const hasBracket=d=>d.tier<5||inFive(d);
// shows the series that belong to the chosen division, and the play-down next to it
function playoffCard(d){
 if(!G.po||!hasBracket(d))return'';
 const wanted=inFive(d)?['R5']:d.tier===4?['L4','B3']:d.tier===3?[d.id,'B2','B3']:d.tier===2?['L2','B1','B2']:['L1','B1'];
 const mine=G.po.choice?`<div class="card"><h2>Choose your opponent</h2><div class="row">${G.po.choice.options.map(i=>`<button class="go" data-pick="${i}">${crest(G.clubs[i].name)}${G.clubs[i].name} (${G.po.seeds[G.clubs[i].div].indexOf(i)+1}.)</button>`).join('')}</div></div>`:'';
 const list=G.poView==='list'?bracketList(d):'';
 return mine+`<div class="card scroll"><h2>${d.name}: after the season</h2><div class="row">${[['list','List'],['bracket','Bracket']].map(([v,t])=>`<button data-view="${v}" class="${(G.poView||'bracket')===v?'on':''}">${t}</button>`).join('')}</div>${champion()!==null&&d.tier===1?`<p><b>Champion: ${clubName(champion())}</b></p>`:''}${G.poView==='list'?list:bracketView(d)}</div>`;
}
