// match engine
const $=id=>document.getElementById(id);
// a 40 by 20 metre rink: 24.3 units are one metre
const METRE=24.3,W=1000,H=514,M=14,RC=80,GY=H/2,GW=19.5,GX=[M+85,W-M-85],GD=16;
// the mouth is 160 by 115 cm as in real life; distances across it are scaled from a 100 wide goal
const GS=GW/50,KEEPER_COVER=.24;
// three periods, shown on a floorball clock of 20 minutes each: one real second is five on the clock
const CLOCK=8,PENALTY=120/CLOCK;
// a period in real seconds: 20 match minutes, or 15 in the early rounds of the cup
let PERIOD=1200/CLOCK;
// a drawn match, as Český florbal has it (size: skaters a side; shots: penalty shots a side;
// no minutes: straight to the penalty shots)
const OVERTIME={
 league:{minutes:5,size:3,shots:3},     // Superliga down to Divize, regular season
 regional:{minutes:0,size:5,shots:3},   // Regional and district leagues, regular season
 playoff:{minutes:10,size:5,shots:5},
 cupTop:{minutes:5,size:3,shots:3},     // the cup's top-part groups
 cupOpen:{minutes:0,size:5,shots:5},    // the cup's 1st round
 cup:{minutes:10,size:5,shots:5},       // the cup from the 2nd round
 superfinal:{minutes:20,size:5,shots:0} // no shots: periods go on until somebody scores
};
const leagueRules=tier=>tier>4?'regional':'league';
const leagueMinutes=tier=>tier>4?15:20;
let ot={len:300/CLOCK,size:3,shots:3};
// [distance from own goal line, offset from the middle] for the five skaters
const FORMATIONS={
 '2-1-2':[[270,0],[150,-110],[150,110],[420,-150],[420,150]],
 '2-2-1':[[430,0],[140,-90],[140,90],[290,-170],[290,170]],
 '1-2-2':[[140,0],[260,-150],[260,150],[430,-90],[430,90]],
 // one back, three across the middle, one up front
 '1-3-1':[[440,0],[140,0],[270,0],[290,-170],[290,170]]};
// shapes by number of players: distance from the own goal, then to the side
const SHAPES={...FORMATIONS,Box:[[160,-95],[160,95],[340,-95],[340,95]],Diamond:[[130,0],[250,-140],[250,140],[390,0]],
 Triangle:[[140,0],[300,-110],[300,110]],'Reverse triangle':[[170,-100],[170,100],[360,0]],
 '2-2-2':[[130,-90],[130,90],[290,-170],[290,170],[430,-80],[430,80]],'1-3-2':[[130,0],[280,-170],[280,0],[280,170],[430,-80],[430,80]]};
let specials=[null,null],kinds=[null,null],since=[0,0];
// who stands in each place: the line on turn, or a special unit while the numbers are uneven.
// Anyone serving a penalty stays out, and a teammate plays in his place.
// changes made while the ball is in play are not instant: the man on the floor has to get to
// his bench and over the boards before the next one comes on
const stay=p=>{if(p.sub)p.leaving=false;p.sub=false;p.hop=null;p.next=null;};
function dress(fresh){
 const flying=!fresh&&(state==='play'||state==='halt');
 for(let t=0;t<2;t++){
  const squad=lineups[t],on=players.filter(p=>p.t===t&&!p.gk).sort((a,b)=>a.i-b.i);
  // those in the box, and those who have had to leave hurt
  const banned=new Set([...penalties.filter(n=>n.t===t),...matchHurt.filter(h=>h.done&&h.t===t)].map(n=>n.name)),used=new Set();
  // skaters a side; with the goalkeeper pulled there is one more. At three a side a penalty
  // gives the other team an extra player instead of taking one away
  const size=period===4?ot.size:5,count=x=>size===5?5-boxed(x):Math.min(5,size+boxed(1-x));
  const own=count(t),other=count(1-t),extra=players[t*6+5]&&!players[t*6+5].gk?1:0;
  // the special lineup for this many skaters, if there is one
  // the other side has taken its goalkeeper off and we are at full strength
  const facing=!pulled[t]&&pulled[1-t]&&own===5&&other===5;
  const wanted=pulled[t]&&own===5?'6v5':facing?'5v6':own+(extra&&pulled[t]?1:0)+'v'+other,kind=specials[t]?.[wanted]?wanted:null;
  const down=(own<other||facing)&&!pulled[t];
  if(kind!==kinds[t]){kinds[t]=kind;since[t]=played;}
  const unit=kind&&specials[t][kind][Math.floor((played-since[t])/SHIFT)%specials[t][kind].length];
  // the penalty bench shows the players who are really there
  for(const p of on)if(p.out){const n=penalties.find(n=>n.t===t&&!n.even&&n.slot===p.i),who=n&&squad.find(q=>q.name===n.name);if(who)Object.assign(p,who);}
  on.filter(p=>!p.out).forEach((p,k)=>{
   const free=q=>q&&!q.gk&&!banned.has(q.name)&&!used.has(q.name);
   const usual=p.i<5?squad[lineOf(t,p.i)*5+p.i]:squad[((lineOf(t)+1)%3)*5];
   let who=unit?squad[unit.ids[k]]:usual;
   if(!free(who))who=[usual,squad[((lineOf(t,p.i)+1)%3)*5+p.i%5],squad[((lineOf(t,p.i)+2)%3)*5+p.i%5]].find(free)||squad.slice(0,15).find(free);
   const idle=k>=own+extra;
   if(who){
    used.add(who.name);
    if(flying&&!idle&&!p.idle&&p.name&&who.name!==p.name){if(!p.next)p.since=played;p.next=who;}
    else{Object.assign(p,who);if(!p.hop)stay(p);}
   }
   p.role=k;p.kind=kind;p.down=!!kind&&down;
   // players above the number allowed wait on the bench
   if(idle){stay(p);p.vx=p.vy=0;p.x=W/2+(t?150:-150)+k*7;p.y=-18;}else if(p.idle){p.x=W/2+(t?120:-120);p.y=M+20;}
   p.idle=idle;
   p.plan=unit?{formation:unit.formation,mentality:down?'Defensive':own>other||pulled[t]?'Attacking':'Balanced',press:unit.press||'Normal',shoot:unit.shoot||'Normal'}:null;
  });
 }
}
// new special units chosen during the match
function newUnits(t,units){specials[t]=units;dress();}
const MENTALITY={Defensive:-70,Balanced:0,Attacking:90};
const SHOOTING={Patient:{range:210,rate:1.8},Normal:{range:280,rate:2.2},'On sight':{range:390,rate:2.6}};
let players=[],ball,score=[0,0],time=PERIOD,state='off',wait=0,msg='',tally,events=[];
let period=1,played=0,playoffGame=false,penalties=[],pulled=[false,false],shot=null,shootout=null,paused='play',flight=null;
// coached: your youth or B team coach runs the bench while you only watch
let coached=false,line=0,lineTurn=0,knockout=false,overtime=0,note=0,reserves=[],lineups=[[],[]],tactics=[],names=['',''];

// lineups[t] is three lines of five skaters followed by the goalkeeper
// a line stays on for about 75 seconds of the match clock
const SHIFT=130/CLOCK;
// your side picks the order of the changes, and how many forward lines and defence pairs
// take their turn; forwards and pairs then rotate separately
const SHIFT_ORDERS={'123':[0,1,2],'12123':[0,1,0,1,2],'12':[0,1]};
const shiftPlan=()=>({order:'123',att:3,def:3,...G.shifts});
const shiftTurns=count=>SHIFT_ORDERS[shiftPlan().order].filter(l=>l<count);
const myLines=n=>[shiftPlan().att,shiftPlan().def].map(c=>{const q=shiftTurns(c);return q[n%q.length];});
let mine=[0,0];
// the line a place is filled from: places 1 and 2 are the defenders
const lineOf=(t,i=0)=>t?line:mine[i===1||i===2?1:0];
const shiftNow=()=>Math.floor(played/SHIFT)+lineTurn;
function setup(kickoff){
 const spots=[[W/2-30,GY],[W/2-240,GY-90],[W/2-240,GY+90],[W/2-60,GY-180],[W/2-60,GY+180]];
 players=[];freeHit=null;adv=null;
 for(let t=0;t<2;t++){
  spots.forEach((s,i)=>{
   const x=t?W-s[0]:s[0];
   players.push({...lineups[t][lineOf(t,i)*5+i],t,i,x,y:t?H-s[1]:s[1],vx:0,vy:0,r:14,fx:t?-1:1,fy:0,cd:0,gk:false});
  });
  players.push({...lineups[t][15],t,i:5,x:GX[t]+(t?-11:11),y:GY,vx:0,vy:0,r:17,fx:t?-1:1,fy:0,cd:0,gk:true,hold:0});
 }
 ball={x:W/2,y:GY,vx:0,vy:0,r:6,owner:null,last:null};shot=null;party=null;
 for(let t=0;t<2;t++)if(pulled[t])swapKeeper(t);
 stoppage();
 for(const n of penalties)if(!n.even)sendOff(players[n.t*6+n.slot]);
 dress(true);
 dress(true);
 // one player of each side stands over the ball, stick to stick
 for(let t=0;t<2;t++){
  const near=active().filter(p=>p.t===t&&!p.gk).sort((a,b)=>Math.hypot(a.x-W/2,a.y-GY)-Math.hypot(b.x-W/2,b.y-GY))[0];
  if(near)Object.assign(near,{x:W/2+(t?22:-22),y:GY});
 }
}
function faceoff(){state='faceoff';wait=1.2;msg='';note=0;}
// the whistle: the quicker stick wins the ball and draws it back to a teammate
function drawBall(){
 const two=[0,1].map(t=>active().filter(p=>p.t===t&&!p.gk).sort((a,b)=>dist(a,ball)-dist(b,ball))[0]);
 state='play';
 if(!two[0]||!two[1])return;
 // the centres' own skill decides it; anyone else standing in is not as good at it
 const pull=p=>(faceoffSkill(p)-(p.pos==='C'?0:10))*(.5+Math.random());
 const won=pull(two[0])>pull(two[1])?0:1,p=two[won];
 two[1-won].cd=.6;take(p);
 const back=active().filter(q=>q.t===won&&q!==p&&!q.gk).sort((a,b)=>dist(a,p)-dist(b,p))[Math.random()<.5?0:1];
 if(back)passTo(p,back);
}
// penalties given to both teams at once ("even") leave both sides at full strength; a player
// whose time has run out leaves the bench at the next break in play
function stoppage(){penalties=penalties.filter(n=>!n.even||n.left>0);}
const active=()=>players.filter(p=>!p.out&&!p.hide&&!p.idle&&!p.hop);
// players a team is short of
const boxed=t=>penalties.filter(n=>n.t===t&&!n.even).length;
function sendOff(p){stay(p);p.out=true;p.vx=p.vy=0;p.x=W/2+(p.t?90:-90)+p.i*6;p.y=-18;p.fx=0;p.fy=1;}
// the goalkeeper goes to the bench for an extra skater, or comes back
function swapKeeper(t){
 const k=t*6+5,old=players[k];
 if(pulled[t]){
  const extra=lineups[t][((lineOf(t)+1)%3)*5];
  players[k]={...extra,t,i:5,x:t?W/2+250:W/2-250,y:GY,vx:0,vy:0,r:14,fx:t?-1:1,fy:0,cd:.6,gk:false};
 }else players[k]={...lineups[t][15],t,i:5,x:GX[t]+(t?-11:11),y:GY,vx:0,vy:0,r:17,fx:t?-1:1,fy:0,cd:0,gk:true,hold:0};
 if(ball&&ball.owner===old)ball.owner=null;
}
// where a team changes players, on the boards in front of its bench
const benchX=t=>W/2+(t?220:-220);
// those changing on the fly spread out along their stretch of the boards
const benchSpot=p=>benchX(p.t)+(p.sub?(p.i-2)*24:0),HOP_TIME=.4,OVER=-12;
// nobody changes while the other side is on the attack: his own team has the ball clear of its
// own end, or play is deep in the opponents' half
function safeToChange(t){
 const up=(ball.x-W/2)*(t?-1:1),o=ball.owner;
 return o?o.t===t&&up>-40:up>200;
}
// nobody walks away from a loose ball he is closest to or could reach, nor from an opponent
// carrying it right beside him
function needed(p){
 const o=ball.owner;
 if(o)return o.t!==p.t&&dist(p,o)<170;
 const d=dist(p,ball);
 return d<220||!players.some(q=>q!==p&&q.t===p.t&&!q.gk&&!q.hide&&!q.out&&!q.leaving&&!q.hop&&dist(q,ball)<d);
}
// sends off those who are due to be changed, a couple at a time
function sendChanges(){
 for(const p of players){
  // the attack started while he was still on his way: he turns back and helps
  const o=ball.owner,attacked=o&&o.t!==p.t&&(ball.x-W/2)*(p.t?-1:1)<0;
  if(p.sub&&!p.hop&&(attacked&&Math.hypot(p.x-benchSpot(p),p.y-M)>170||needed(p))){p.sub=p.leaving=false;p.after=played+3;}
 }
 for(const p of active()){
  if(dl&&p.t===dl.off&&p.name===dl.name)continue;
  if(!p.next||p.gk||p.leaving||p.coming||p.wall||p===ball.owner||p===freeHit||p.after>played||!safeToChange(p.t)||needed(p))continue;
  if(players.filter(q=>q.t===p.t&&q.sub).length>=2)continue;
  p.leaving=p.sub=true;
 }
}
// over the boards: one goes off, then the next one comes on at the same place
function hopBoards(dt){
 for(const p of players){
  const h=p.hop;if(!h)continue;
  h.k=Math.min(1,h.k+dt/HOP_TIME);p.vx=p.vy=0;p.fx=0;p.fy=h.on?1:-1;
  const from=h.on?OVER:M+p.r,to=h.on?M+p.r+8:OVER;
  p.y=from+(to-from)*h.k;
  if(h.k<1)continue;
  if(h.on){stay(p);p.cd=.3;p.react=0;continue;}
  if(p.next)Object.assign(p,p.next);
  p.next=null;p.hop={on:true,k:0};
 }
}
function pullGoalie(t,out){
 // no goalkeeper changes during a penalty shot or a shootout
 if(pulled[t]===out||shot||shootout||state==='over'||state==='off')return;
 pulled[t]=out;
 const k=t*6+5,going=players.find(p=>p.t===t&&p.leaving&&!p.sub);
 // pressed again before the change was made: he turns back
 if(going)going.leaving=false;
 else if(out){if(players[k].gk){players[k].leaving=true;players[k].rise=.5;}}
 else if(!players[k].gk){
  // the skater nearest to the bench leaves to make room for him
  const near=active().filter(p=>p.t===t&&!p.gk&&!p.leaving).sort((a,b)=>Math.hypot(a.x-benchX(t),a.y-M)-Math.hypot(b.x-benchX(t),b.y-M))[0];
  if(near)near.leaving=true;
 }
 dress();msg=out?names[t]+' pull the goalkeeper':names[t]+': goalkeeper coming back';note=1.5;
}
// he has reached the bench: now the one waiting there comes on
function changeOver(p){
 const t=p.t,k=t*6+5,at={x:benchX(t),y:M+20,vx:0,vy:0,fx:t?-1:1,fy:0};
 if(p.sub){p.hop={on:false,k:0};return;}
 p.leaving=false;
 if(p.gk){
  if(ball.owner===p)ball.owner=null;
  players[k]={...lineups[t][((lineOf(t)+1)%3)*5],...at,t,i:5,r:14,cd:.3,gk:false};
 }else{
  // the extra skater takes over the place of the one who left
  if(p.i<5){const stays=players[k],moved={...stays,i:p.i};players[t*6+p.i]=moved;if(ball.owner===stays)ball.owner=moved;}
  if(ball.owner===p)ball.owner=null;
  players[k]={...lineups[t][15],...at,t,i:5,r:17,cd:0,gk:true,hold:0,coming:true};
 }
 dress();
}
// the gap between the two sides' ratings is widened, so the better team wins more often
const EDGE=1.1;
const power=l=>l.reduce((s,p)=>s+(p.gk?p.gkp:(p.sho+p.pas+p.ctl+p.def+p.int+p.phy)/6),0)/l.length;
let assists=[];
function sharpen(l,by){
 return l.map(p=>{const q={...p};for(const k of['sho','pas','ctl','def','int','phy','gkp'])q[k]=clamp(q[k]+by,5,99);return q;});
}
let edge=0;
// your lineup was changed during the match
function relineup(list){
 lineups[0]=sharpen(list,edge);
 const k=players[5];
 if(k&&k.gk)Object.assign(k,lineups[0][15]);
 dress();
}
// the teams change ends for the second period from Divize up and late in the cup; the game itself
// is always played the same way round, and the picture of the second period is mirrored
let changeEnds=true;
// goals brought along from the first of two matches, and how far we lead with them
let headStart=[0,0];
const behindBy=()=>score[0]+headStart[0]-score[1]-headStart[1];
function kickOff(home,away,mustWin,playoff,rules='league',minutes=20,ends=true){
 coached=false;changeEnds=ends;
 PERIOD=minutes*60/CLOCK;
 headStart=[0,0];knockout=!!mustWin;playoffGame=!!playoff;overtime=0;period=1;
 const extra=OVERTIME[rules];ot={len:extra.minutes*60/CLOCK,size:extra.size,shots:extra.shots};
 edge=(power(home.lineup)-power(away.lineup))*EDGE;
 lineups=[sharpen(home.lineup,edge),sharpen(away.lineup,-edge)];tactics=[home.tactics,away.tactics];names=[home.name,away.name];
 specials=[home.special||null,away.special||null];kinds=[null,null];since=[0,0];
 reserves=[home.reserve||null,away.reserve||null];
 score=[0,0];period=1;time=PERIOD;played=0;line=0;lineTurn=0;mine=myLines(0);note=0;events=[];assists=[];marks=[];penalties=[];dl=null;pulled=[false,false];shootout=null;timeOuts=freshTimeouts();timeOut=null;morale=[0,0];
 tally={poss:[0,0],shots:[0,0],saves:[0,0],fouls:[0,0],pim:[0,0],pp:[0,0],ps:[[0,0],[0,0]],goals:[[0,0,0,0],[0,0,0,0]],blocks:[0,0],on:[0,0],blocked:[0,0],byPeriod:[[0,0,0,0],[0,0,0,0]]};
 setup(0);faceoff();
}
const clockText=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// time on the floorball clock: counting down, except in a play-off overtime without a limit
const gameClock=()=>clockText(Math.ceil(Math.max(0,time)*CLOCK));
const periodName=()=>period<4?'P'+period:'OT';
// "sec" is the time played on the clock, counted through all the periods
function log(t,text){
 const sec=shootout?null:period<4?(period-1)*PERIOD*CLOCK+Math.round((PERIOD-Math.max(0,time))*CLOCK):3*PERIOD*CLOCK+Math.round(overtime*CLOCK);
 events.push({t,text,sec,at:shootout?'SO':periodName()+' '+gameClock()});
}
// ---- timeouts: one a team in a match, taken at the next break in play ----
// the players gather by their bench, and play then goes on exactly from where it stopped;
// the words of the coach lift the team for the next minutes of the clock
let timeOuts=[],timeOut=null,morale=[0,0];
// running, also while a window holds the match
const inTimeout=()=>state==='timeout'||state==='pause'&&paused==='timeout';
// the seconds left of the break, for the scoreboards
const timeoutClock=()=>clockText(Math.max(0,Math.ceil(timeOut.length-timeOut.elapsed-.001)));
const freshTimeouts=()=>[{asked:false,used:false},{asked:false,used:false}];
const keen=t=>played<morale[t]?1.06:1;
function callTimeout(t){
 const x=timeOuts[t];
 if(x.used||x.asked||shootout||state==='over'||state==='off')return;
 x.asked=true;
}
function startTimeout(t){
 timeOuts[t]={asked:false,used:true};morale[t]=played+180/CLOCK;
 timeOut={t,state,msg,note,elapsed:0,length:10,spots:players.map(p=>({x:p.x,y:p.y,vx:p.vx,vy:p.vy,fx:p.fx,fy:p.fy}))};
 state='timeout';msg='Timeout: '+names[t];
}
function updateTimeout(dt){
 const x=timeOut;x.elapsed+=dt;
 const back=x.elapsed>x.length-1.5,k=Math.min(1,dt*3);
 players.forEach((p,i)=>{
  if(p.out||p.idle||p.hide||p.hop)return;
  const to=back?x.spots[i]:{x:W/2+(p.t?170:-170)+(p.i%3-1)*30,y:M+28+(p.i>2?30:0)};
  p.vx=(to.x-p.x)*3;p.vy=(to.y-p.y)*3;p.x+=(to.x-p.x)*k;p.y+=(to.y-p.y)*k;
  const d=Math.hypot(p.vx,p.vy);if(d>20){p.fx=p.vx/d;p.fy=p.vy/d;}
 });
 if(x.elapsed<x.length)return;
 players.forEach((p,i)=>{if(!p.out&&!p.idle&&!p.hide&&x.spots[i])Object.assign(p,x.spots[i]);});
 state=x.state;msg=x.msg;note=x.note;timeOut=null;
}
// plays quickly on until the whistle that ends the period now being played
function finishPeriod(){
 if(state==='off'||state==='over'||shootout)return;
 const stopped=state==='pause';if(stopped)state=paused;
 while(state==='break')update(1/20);
 while(state!=='over'&&state!=='break'){update(1/20);if(hurtTick())return;}
 if(stopped&&state!=='over'){paused=state;state='pause';}
}
// watching: stop if one of your own gets hurt
function finishNow(watching){
 if(state==='pause')state=paused;
 // bigger steps than on screen, so a skipped match is ready quickly
 while(state!=='over'){update(1/20);if(hurtTick(!watching))return;}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// heights are in the units of the 3D view, where the crossbar is 1.7 up
const GRAVITY=12,BAR=1.4;
function fly(dt){
 if(!ball.h&&!ball.vh)return;
 ball.vh=(ball.vh||0)-GRAVITY*dt;ball.h=(ball.h||0)+ball.vh*dt;
 if(ball.h<=0){
  ball.h=0;ball.vh=ball.vh<-2?-ball.vh*.35:0;
  const t=ball.thrown;ball.thrown=null;
  // the first bounce of a throw has to be in the thrower's own half
  if(t!==null&&t!==undefined&&(ball.x-W/2)*(t?-1:1)>0)return t;
 }
}
// lift a shot so that it arrives at the goal at the chosen height: along the floor,
// half high, into a top corner or against the bar
function lift(p,distance,speed){
 const r=Math.random(),want=(r<.48?.08:r<.73?.6:r<.91?1.1:1.38)+(Math.random()-.5)*(100-p.sho)*.01;
 const left=1-distance*.8/speed,time=clamp(left>.1?Math.log(left)/Math.log(.45):distance/speed*1.5,.05,.9);
 ball.vh=Math.max(0,(want+GRAVITY*time*time/2)/time);
 // a high shot is now and then past the goalkeeper before he gets a hand up
 ball.beat=want>.9&&Math.random()<.35;
}
function release(p,dx,dy,speed){
 ball.h=ball.vh=0;ball.sure=null;ball.beat=false;ball.thrown=null;ball.dived=false;ball.seen=null;
 const d=Math.hypot(dx,dy)||1;
 p.swing=.3;ball.owner=null;ball.touch=p.t;touched(p);ball.x=p.x+dx/d*24;ball.y=p.y+dy/d*24;
 const at={x:ball.x,y:ball.y,r:ball.r,vx:0,vy:0};boards(at,0);ball.x=at.x;ball.y=at.y;netBall(p.x,p.y);
 ball.vx=dx/d*speed;ball.vy=dy/d*speed;p.cd=.45;
}
function shoot(p,power){
 if(ball.owner!==p)return;
 // aim somewhere inside the goal
 const err=(Math.random()-.5)*(100-p.sho)*1.1;
 // many shots go wide of the posts
 let aim=(Math.random()-.5)*GW*SPREAD+err*GS;
 if(p.aim){aim=p.aim*GW*(Math.random()*1.9-.3)+err*GS*1.5;p.aim=0;}
 // a clever shooter picks the side the goalkeeper has left
 const net=players[(1-p.t)*6+5];
 if(net&&net.gk&&Math.random()<p.int/260)aim=Math.abs(aim)*(net.y>GY?-1:1);
 if(!shootout){tally.shots[p.t]++;tally.byPeriod[p.t][period-1]++;}
 const tx=GX[1-p.t],toward=(tx-p.x)*p.fx>0;
 const v=350+p.sho*1.5+power*380;
 if(toward){release(p,tx-p.x,GY+aim-p.y,v);lift(p,Math.hypot(tx-ball.x,GY+aim-ball.y),v);}
 else release(p,p.fx,p.fy,v);
 ball.shot=p.t;
}
// how far the nearest opponent stands from the line a pass would take
function laneGap(p,q){
 const dx=q.x-p.x,dy=q.y-p.y,len=dx*dx+dy*dy||1;let gap=999;
 for(const o of active()){
  if(o.t===p.t||o.gk)continue;
  const at=((o.x-p.x)*dx+(o.y-p.y)*dy)/len;
  if(at>.08&&at<1.02)gap=Math.min(gap,Math.hypot(o.x-p.x-dx*at,o.y-p.y-dy*at));
 }
 return gap;
}
const BLOCKED=26,AIR=130;
// how much room a pass has: an opponent does not only stand there, he steps into its path
// while the ball travels. Below zero he will probably get to it
function passRoom(p,q){
 const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1,speed=clamp(len*1.7+170,320,620);let room=999;
 for(const o of active()){
  if(o.t===p.t||o.gk)continue;
  const at=((o.x-p.x)*dx+(o.y-p.y)*dy)/(len*len);
  if(at>.05&&at<1.05)room=Math.min(room,Math.hypot(o.x-p.x-dx*at,o.y-p.y-dy*at)-20-95*Math.max(0,at*len/speed-.1));
 }
 return room;
}
// where the player with the ball is looking: at one teammate after another and at the goal
function lookAround(p,dt){
 if((p.scan=(p.scan||0)-dt)>0)return;
 p.scan=.3+(100-p.int)/220;
 const dir=p.t?-1:1,mates=active().filter(q=>q.t===p.t&&q!==p&&!q.gk),spots=[...mates,{x:GX[1-p.t],y:GY}];
 if(!spots.length)return;
 const at=spots[(p.seen=(p.seen||0)+1)%spots.length];p.look=Math.atan2(at.y-p.y,at.x-p.x);
 // and the gap in front of him: the step that leaves him furthest from the nearest opponent
 const foes=active().filter(q=>q.t!==p.t&&!q.gk);let best=-1e9;
 for(let k=-3;k<=3;k++){
  const a=(dir>0?0:Math.PI)+k*.6,x=p.x+Math.cos(a)*85,y=p.y+Math.sin(a)*85;
  if(x<M+25||x>W-M-25||y<M+25||y>H-M-25)continue;
  const s=Math.min(160,...foes.map(q=>Math.hypot(q.x-x,q.y-y)))-Math.hypot(GX[1-p.t]-dir*110-x,GY-y)*.25;
  if(s>best){best=s;p.space=a;}
 }
}
// how good a chance a man has from where he stands: distance, angle, who is in the way,
// who is on top of him and whether the goalkeeper has left a side open
function chanceOf(p){
 const dir=p.t?-1:1,gx=GX[1-p.t],front=(gx-p.x)*dir,off=Math.abs(p.y-GY);
 if(front<12)return 0;
 const d=Math.hypot(front,off),sight=laneGap(p,{x:gx,y:GY}),net=players[(1-p.t)*6+5];
 let v=clamp(1-d/430,0,1)*(.2+.8*Math.pow(front/d,1.5))*(sight<17?.25:sight<34?.6:1);
 if(active().some(q=>q.t!==p.t&&!q.gk&&dist(q,p)<45))v*=.75;
 if(net&&net.gk&&(net.y-GY)*(p.y-GY)<0)v*=1.2;
 return v;
}
// the teammate with a clearly better chance who can safely be reached
function betterPlaced(p,mine){
 let best=null,v=Math.max(.12,mine*1.3+.06);
 for(const q of active())if(q.t===p.t&&q!==p&&!q.gk&&!q.leaving&&laneGap(p,q)>=BLOCKED&&passRoom(p,q)>15){const c=chanceOf(q);if(c>v){v=c;best=q;}}
 return best&&{q:best,v};
}
function bestMate(p){
 let best=null,bs=-1e9,gap=0,len=0,risk=999;
 const dir=p.t?-1:1,safe=p.gk||p===freeHit;
 // in the opponents' half a lost ball means a counter-attack: only passes with room in them
 const up=(p.x-W/2)*dir>0&&!safe;
 for(const q of active()) if(q.t===p.t&&q!==p&&!q.gk&&!q.leaving){
  const room=up?passRoom(p,q):999,d=dist(p,q)||1,open=Math.min(170,...active().filter(o=>o.t!==p.t).map(o=>dist(o,q))),lane=laneGap(p,q);
  // a free teammate with a clear way to him; one hiding behind an opponent is a bad choice,
  // and the cleverer the passer the better he sees it. One waiting in front of goal is best of all
  const s=((q.x-p.x)*p.fx+(q.y-p.y)*p.fy)/d*(150-p.int)-d*.3-(room<35?(35-room)*(5+p.int/9):0)+open*(.8+p.int/90)-(open<45?120:0)
   +(q.x-p.x)*dir*p.int/500
   // the pass that leaves pressing opponents behind the ball
   +(lane>=BLOCKED?active().filter(o=>o.t!==p.t&&!o.gk&&(o.x-p.x)*dir>-20&&(q.x-o.x)*dir>25&&dist(o,p)<190).length*p.int/3:0)
   // a long pass can be lifted over a stick in the way
   -(lane<45?(45-lane)*(5+p.int/8)*(d>AIR&&!p.gk?.45:1):0)+(inSlot(q)&&lane>=BLOCKED?p.pas*1.5:0)
   // beside a free hit or the goalkeeper nobody may touch him
   +(safe&&d<60?70:0)+(up?chanceOf(q)*p.int*1.4:0);
  if(s>bs){bs=s;best=q;gap=lane;len=d;risk=room;}
 }
 return best&&{q:best,blocked:gap<BLOCKED&&(len<=AIR||p.gk),risky:risk<12};
}
function pass(p){
 if(ball.owner!==p)return;
 const choice=bestMate(p);
 if(!choice)return;
 // shut in and pressed in his own half: back to the goalkeeper, who has to use his legs
 const k=players[p.t*6+5];
 if((choice.blocked||choice.risky)&&!p.gk&&p!==freeHit&&k&&k.gk&&!k.leaving&&!k.coming&&(p.x-W/2)*(p.t?-1:1)<0&&dist(p,k)>120&&laneGap(p,k)>=BLOCKED
   &&active().some(o=>o.t!==p.t&&!o.gk&&dist(o,p)<130)&&Math.random()<.55){passTo(p,k);return;}
 // with no way through he usually holds on to it and looks again
 if((choice.blocked||choice.risky)&&!p.gk&&Math.random()<(choice.risky?.93+p.int/1500:.8)&&p.holdsOn!==false)return;
 passTo(p,choice.q);
}
// where a pass is meant to arrive: on the blade in front of the man, not at his body.
// A poor passer now and then plays it well ahead of him or behind his back
function passSpot(p,q,sure){
 let x=q.x+q.vx*.25+q.fx*16,y=q.y+q.vy*.25+q.fy*16;
 if(!sure&&!p.gk&&!q.gk&&Math.random()<.04+(100-p.pas)/400){
  const v=Math.hypot(q.vx,q.vy),ux=v>30?q.vx/v:q.fx,uy=v>30?q.vy/v:q.fy,miss=(Math.random()<.5?1:-1)*(45+Math.random()*55);
  x+=ux*miss;y+=uy*miss;
 }
 return[clamp(x,M+12,W-M-12),clamp(y,M+12,H-M-12)];
}
// "sure" is a set piece: the ball lies still and nobody presses, so it is played with care
function passTo(p,q,sure){
 const off=()=>(Math.random()-.5)*(100-p.pas)*(sure?.4:1.3);
 ball.shot=null;
 const d=dist(p,q),speed=clamp(d*1.7+170,320,620),over=!p.gk&&d>AIR&&laneGap(p,q)<BLOCKED;
 const[tx,ty]=passSpot(p,q,sure);
 release(p,tx-p.x+off()*.6,ty-p.y+off()*.6,speed);
 ball.passed=p.t;
 // a set pass is expected: the man turns to it and comes to meet it
 if(sure&&!q.gk){ball.sure=q;q.meet={x:tx,y:ty};q.cd=0;}
 // pressed and playing it forward: give and go
 const dir=p.t?-1:1;
 if(!p.gk&&(q.x-p.x)*dir>30&&active().some(o=>o.t!==p.t&&!o.gk&&dist(o,p)<75))p.burst=played+1.6;
 // an opponent in the way: lift it over his stick
 if(over){ball.h=.05;ball.vh=clamp(GRAVITY*d/speed*.6,2.6,5.5);}
}
// who a free hit can be played to, and whether it is safe: the lane clear of sticks, nobody
// able to step into it and no opponent at the man's side. A goalkeeper is the last way out
function freeMate(p){
 const dir=p.t?-1:1,foes=active().filter(o=>o.t!==p.t&&!o.gk);let best=null,bs=-1e9;
 for(const q of active())if(q.t===p.t&&q!==p&&!q.leaving&&!q.coming){
  if(q.gk&&(p.x-W/2)*dir>0)continue;
  const d=dist(p,q),lane=laneGap(p,q),room=passRoom(p,q),open=Math.min(150,...foes.map(o=>dist(o,q)));
  const safe=d>45&&lane>=BLOCKED+10&&room>15&&open>55;
  const s=(safe?1000:0)+clamp(room,-60,80)+Math.min(lane,70)+open*.6+(q.x-p.x)*dir*.2-d*(safe?.25:.4)
   +(safe&&inSlot(q)?90:0)-(d>300?(d-300)*.5:0)-(q.gk?120:0)+Math.random()*25;
  if(s>bs){bs=s;best={q,safe};}
 }
 return best;
}
function playFree(p){const c=freeMate(p);if(c&&ball.owner===p)passTo(p,c.q,true);}
// under pressure and a player short: hit it high and far, anywhere but here
function lobAway(p){
 const dir=p.t?-1:1,side=p.y<GY?-1:1;
 release(p,dir*(260+Math.random()*200),(Math.random()<.7?side:-side)*(60+Math.random()*120),560+Math.random()*120);
 ball.h=.2;ball.vh=5.5+Math.random()*1.5;ball.shot=null;ball.passed=null;
}
function steer(p,x,y,max,dt){
 // momentum: it takes time to speed up, brake and change direction; fitter players are sharper
 max*=keen(p.t);
 const grip=p.gk?1700:520+p.phy*4,now=Math.hypot(p.vx,p.vy),want=Math.hypot(x,y)*max;
 // A skater at speed cannot turn on the spot: he runs an arc, the wider the faster he goes, and
 // keeps most of his pace through it. Only to turn right back does he brake first.
 if(!p.gk&&now>75&&want>75){
  const from=Math.atan2(p.vy,p.vx),to=Math.atan2(y,x),off=Math.atan2(Math.sin(to-from),Math.cos(to-from));
  if(Math.abs(off)>.05&&Math.abs(off)<2){
   const turn=clamp(off,-grip*.95/now*dt,grip*.95/now*dt),a=from+turn,pace=want*(1-.22*Math.min(1,Math.abs(off)/1.4)),v=now+clamp(pace-now,-grip*.8*dt,grip*.55*dt);
   p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;return;
  }
 }
 const dx=x*max-p.vx,dy=y*max-p.vy,d=Math.hypot(dx,dy);
 if(!d)return;
 const k=Math.min(1,dt*9,grip*dt/d);
 p.vx+=dx*k;p.vy+=dy*k;
}
// the body turns towards the run, or towards the ball when almost standing
function faceRun(p,dt){
 const s=Math.hypot(p.vx,p.vy);
 let x=p.vx,y=p.vy;
 if(ball.owner!==p&&(p.gk||s<70||p.one>0)){x=ball.x-p.x;y=ball.y-p.y;}
 else if(s<=30)return;
 const now=Math.atan2(p.fy,p.fx),want=Math.atan2(y,x),turn=Math.atan2(Math.sin(want-now),Math.cos(want-now));
 const a=now+clamp(turn,-11*dt,11*dt);p.fx=Math.cos(a);p.fy=Math.sin(a);
}
// when the ball changes hands everyone needs a moment to read it; clever players need less
function notice(){
 const side=ball.owner?ball.owner.t:-1;
 if(side===ball.seen)return;
 ball.seen=side;
 if(side>=0)for(const p of players)if(!p.gk&&p!==ball.owner)p.react=.08+(100-p.int)/260*(.5+Math.random());
}
// when to meet a rolling ball: aim where it will be by the time the player gets there
function meet(p,speed){
 const t=Math.min(.9,dist(p,ball)/(speed+60))*(.4+p.int/165);
 return[clamp(ball.x+ball.vx*t,M+20,W-M-20),clamp(ball.y+ball.vy*t,M+20,H-M-20)];
}
// defending without the ball: take the most dangerous free opponent and stay on the goal side of him
function markSpot(p){
 const own=GX[p.t],o=ball.owner;
 const foes=active().filter(q=>q.t!==p.t&&!q.gk&&q!==o).sort((a,b)=>Math.abs(a.x-own)-Math.abs(b.x-own));
 const free=active().filter(q=>q.t===p.t&&!q.gk&&!q.presses);
 for(const foe of foes){
  if(!free.length)break;
  free.sort((a,b)=>dist(a,foe)-dist(b,foe));
  const who=free.shift();
  if(who!==p)continue;
  const gx=own-foe.x,gy=GY-foe.y,d=Math.hypot(gx,gy)||1,gap=Math.abs(foe.x-own)<330?30:70;
  return[foe.x+gx/d*gap+(ball.x-foe.x)*.08,foe.y+gy/d*gap+(ball.y-foe.y)*.08];
 }
 return null;
}
// The net and the goalkeeper's small area cannot be run through. When they lie between a skater and
// the place he is making for, he runs round them, past the corners that make the shortest way.
const DETOUR={front:31,back:-32,half:37.5};
function wayRound(p,x,y){
 for(let g=0;g<2;g++){
  const d=g?-1:1,at=(a,b)=>[(a-GX[g])*d,b-GY],from=at(p.x,p.y),to=at(x,y);
  if(Math.min(from[0],to[0])>30||Math.max(from[0],to[0])<-GD)continue;
  // does the straight line from a to b go through them?
  const through=(a,b)=>{
   let lo=0,hi=1;
   for(const[i,min,max]of[[0,-GD-.5,DETOUR.front-1.5],[1,-DETOUR.half+2,DETOUR.half-2]]){
    const run=b[i]-a[i];
    if(Math.abs(run)<1e-6){if(a[i]<=min||a[i]>=max)return false;continue;}
    const u=(min-a[i])/run,v=(max-a[i])/run;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
   }
   return hi-lo>.001;
  };
  // the place itself is inside: straight at it, as near as he may go
  if(to[0]>-GD&&to[0]<DETOUR.front-1.5&&Math.abs(to[1])<DETOUR.half-2||!through(from,to))continue;
  const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let best=null,least=1e9;
  for(const s of[-1,1]){
   const front=[DETOUR.front,s*DETOUR.half],back=[DETOUR.back,s*DETOUR.half];
   for(const[c,next]of[[front,back],[back,front]]){
    if(gap(from,c)<5||through(from,c))continue;
    // having chosen a side he sticks to it, unless the other becomes clearly shorter
    const way=gap(from,c)+(through(c,to)?gap(c,next)+gap(next,to):gap(c,to))-(p.way===s?14:0);
    if(way<least){least=way;best=[c,s];}
   }
  }
  if(best){p.way=best[1];return[GX[g]+best[0][0]*d,GY+best[0][1]];}
 }
 p.way=0;return null;
}
// Runs are bent, not ruled: he sets off to one side of the place he is making for and swings in to
// it. The side is the one he is already moving to, or the one away from an opponent in his path.
function bow(p,x,y,ux,uy,d){
 if(d<55){p.arc=null;return 0;}
 if(!p.arc||Math.hypot(p.arc.x-x,p.arc.y-y)>130){
  const v=Math.hypot(p.vx,p.vy),drift=v>40?(ux*p.vy-uy*p.vx)/v:0;
  let side=Math.abs(drift)>.12?Math.sign(drift):Math.random()<.5?-1:1;
  const man=active().filter(q=>q.t!==p.t&&!q.gk).map(q=>({along:(q.x-p.x)*ux+(q.y-p.y)*uy,off:ux*(q.y-p.y)-uy*(q.x-p.x)})).filter(q=>q.along>15&&q.along<Math.min(d,150)&&Math.abs(q.off)<32).sort((a,b)=>a.along-b.along)[0];
  if(man)side=man.off>0?-1:1;
  p.arc={x,y,bend:side*(.4+Math.random()*.4)};
 }else{p.arc.x+=(x-p.arc.x)*.05;p.arc.y+=(y-p.arc.y)*.05;}
 // straighter the closer he gets, and nearly straight in a race for a loose ball
 let b=p.arc.bend*Math.min(1,(d-55)/110);
 if(!ball.owner&&Math.hypot(x-ball.x,y-ball.y)<70)b*=.4;
 // no bend that leads into the boards, the net or the goalkeeper's small area
 const c=Math.cos(b),k=Math.sin(b),ax=p.x+(ux*c-uy*k)*55,ay=p.y+(ux*k+uy*c)*55;
 if(ax<M+22||ax>W-M-22||ay<M+22||ay>H-M-22||GX.some((g,t)=>{const f=(ax-g)*(t?-1:1);return f>-36&&f<36&&Math.abs(ay-GY)<42;}))return 0;
 return b;
}
function goTo(p,x,y,max,dt){
 const round=p.gk?null:wayRound(p,x,y);
 if(round){const ax=round[0]-p.x,ay=round[1]-p.y,l=Math.hypot(ax,ay)||1;steer(p,ax/l,ay/l,max,dt);return;}
 const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1,s=Math.min(1,d/40),b=p.gk?0:bow(p,x,y,dx/d,dy/d,d),c=Math.cos(b),k=Math.sin(b);
 steer(p,(dx*c-dy*k)/d*s,(dx*k+dy*c)/d*s,max,dt);
}
// the slot: close to the opponents' goal and in front of it
const SPREAD=3.0,REACH=19.5,BLOCK=.55,SLOT_RATE=.8,LONG_RATE=.022,QUICK_SLOT=.6,QUICK_OUT=.05;
// a clever player passes up a poor chance to look for a better one
const picky=(p,mine)=>mine<(.55)?clamp(1-(p.int-20)/(70),.08,1):1;
function inSlot(p){const front=(GX[1-p.t]-p.x)*(p.t?-1:1);return front>35&&front<230&&Math.abs(p.y-GY)<120;}
// a shot straight from a pass, without stopping the ball
function oneTimer(p){
 const dir=p.t?-1:1,front=(GX[1-p.t]-p.x)*dir,off=Math.abs(p.y-GY);
 const chance=p.fed>played?1:inSlot(p)?QUICK_SLOT:front>35&&front<380&&off<front*.9?QUICK_OUT:0;
 if(p.gk||Math.random()>=chance*(p.fed>played?1:picky(p,chanceOf(p)))*(laneGap(p,{x:GX[1-p.t],y:GY})<17?clamp(1-p.int/110,.1,1):1))return;
 p.fx=dir;shoot(p,Math.random()*.4+.5);log(p.t,'One-timer by '+p.name);
}
// 3 metres on a 40 metre rink, and how long opponents have to get that far
const KEEPER_SPACE=73,KEEPER_GRACE=1,FREE_WAIT=2.6;
// a free hit being taken: the same room is owed to the taker as to a goalkeeper with the ball
let freeHit=null,outHit=null;
// "taker" stands on the spot the free hit is given from
function startFree(t,taker,spot){
 let x=spot?spot.x:taker.x,y=spot?spot.y:taker.y;
 // a hit too close to the other goal is moved back, so that a wall fits in front of the goalkeeper
 const goalX=GX[1-t],out=Math.hypot(x-goalX,y-GY);
 if((goalX-x)*(t?-1:1)>=20&&out<CLOSEST_HIT){x=goalX+(x-goalX)*CLOSEST_HIT/out;y=GY+(y-GY)*CLOSEST_HIT/out;taker.x=x;taker.y=y;}
 const g=[0,1].find(g=>Math.abs(x-GX[g])<2&&Math.abs(Math.abs(y-GY)-(GY-M-CORNER))<2);
 let fx=t?-1:1,fy=0;
 // on a corner mark he faces the front of the goal
 if(g!==undefined){const ax=GX[g]+(g?-120:120)-x,ay=GY-y,d=Math.hypot(ax,ay);fx=ax/d;fy=ay/d;}
 taker.corner=g===undefined?null:g;
 freeHit=taker;taker.hold=0;taker.vx=taker.vy=0;taker.fx=fx;taker.fy=fy;taker.cd=0;taker.side=0;
 // near the boards he turns partly towards them, so that there is room for him behind the ball
 if(spot){const ax=fx+spot.out.x*.8,ay=fy+spot.out.y*.8,d=Math.hypot(ax,ay)||1;fx=ax/d;fy=ay/d;taker.fx=fx;taker.fy=fy;}
 // he steps back, so that the ball lies exactly on the spot
 taker.x=x-fx*21;taker.y=y-fy*21;boards(taker,0);take(taker);
 setWall(taker,x,y);
}
// the goalkeeper stands up and throws. To his own half the ball may fly all the way; to send it
// over the line he has to bounce it in his own half first
function throwOut(k,q){
 if(!q)return;
 const dir=k.t?-1:1,far=(q.x-W/2)*dir>0;
 passTo(k,q);k.swing=.45;ball.thrown=k.t;
 if(dist(k,q)<90){ball.h=.3;ball.vh=0;}
 else if(!far){ball.h=1.2;ball.vh=1.4;}
 // now and then a poorer goalkeeper lobs it too far
 else if(Math.random()<clamp((78-k.gkp)/300,.02,.2)){ball.h=1.5;ball.vh=5;}
 else{ball.h=1;ball.vh=0;}
}
// the other goal stands empty: bounce it down the rink at the net
function longShot(k){
 const t=k.t,x=GX[1-t];
 release(k,x-k.x,GY+(Math.random()-.5)*(110-k.gkp)*1.6-k.y,820);
 ball.h=1;ball.vh=0;ball.shot=t;ball.thrown=t;k.swing=.45;
 tally.shots[t]++;tally.byPeriod[t][period-1]++;log(t,'Long shot by '+k.name);
}
// has the other side left its goal empty?
const emptyNet=t=>pulled[1-t]&&!players[(1-t)*6+5].gk;
// a player tries it from wherever he is, his own half included: the further out, the less sure the aim
function netShot(p){
 const t=p.t,x=GX[1-t],far=Math.abs(x-p.x);
 const miss=(Math.random()-.5)*(110-p.sho)*(.4+far/420);
 p.fx=t?-1:1;p.fy=0;p.swing=.3;
 release(p,x-p.x,GY+miss-p.y,Math.min(900,520+p.sho*2+far*.35));
 ball.shot=t;
 if(!shootout){tally.shots[t]++;tally.byPeriod[t][period-1]++;}
 if((p.x-W/2)*p.fx<0)log(t,'Long shot by '+p.name);
}
// the throw touched the floor in the other half first: free hit from the half-way line
function throwFault(t){
 const y=clamp(ball.y,M+CORNER,H-M-CORNER);
 stoppage();dress();
 Object.assign(ball,{x:W/2,y,vx:0,vy:0,h:0,vh:0,shot:null,owner:null,last:null,prev:null});
 const taker=active().filter(p=>p.t===t&&!p.gk).sort((a,b)=>dist(a,ball)-dist(b,ball))[0];
 msg='Free hit: the goalkeeper threw it over the half-way line';note=1.8;
 if(!taker)return;
 Object.assign(taker,{x:W/2,y});startFree(t,taker);carry(taker);halt();
}
function holding(k,dt,dir){
 const close=()=>active().filter(q=>q.t!==k.t&&dist(q,k)<KEEPER_SPACE);
 // an undisciplined player may not bother to move away
 if(!k.hold){for(const q of players)q.stays=false;for(const q of close())q.stays=Math.random()<(100-q.dis)/(k.gk?3000:2500);}
 const before=k.hold;k.hold+=dt;
 if(k.gk&&before<KEEPER_GRACE&&k.hold>=KEEPER_GRACE){const q=close().find(q=>q.stays);if(q){crowding(q,k);return;}}
 if(k.hold>1.3){
  // at the moment a free hit is played every opponent has to be 3 metres from its spot:
  // the taker waits a little for those on their way out, and anyone still inside is called
  if(!k.gk){
   const inside=active().filter(q=>q.t!==k.t&&!q.gk&&dist(q,ball)<KEEPER_SPACE);
   if(inside.length){
    const offender=inside.find(q=>q.stays);
    if(!offender&&k.hold<FREE_WAIT)return;
    crowding(offender||inside[0],k);return;
   }
   // time for the wall to form
   if(k.hold<FREE_WAIT+.8&&!wallReady(k))return;
  }
  for(const q of players)q.stays=false;k.fx=dir;k.fy=0;
  if(k.gk){
   const net=players[(1-k.t)*6+5];
   if(pulled[1-k.t]&&!net.gk&&Math.random()<.75){longShot(k);return;}
   const choice=bestMate(k);
   // he waits a little for someone to come free
   if(choice&&choice.blocked&&k.hold<2.6)return;
   throwOut(k,choice&&choice.q);return;
  }
  // he looks for a way out before playing it
  if(!k.gk){const c=freeMate(k);if(c&&!c.safe&&k.hold<FREE_WAIT+2.2)return;}
  // a free hit has to be played: no holding on to it
  k.holdsOn=false;
  freeHit=null;k.hold=0;
  const front=(GX[1-k.t]-k.x)*dir;
  // a free hit goes straight at an empty goal
  if(emptyNet(k.t)&&front>30&&laneGap(k,{x:GX[1-k.t],y:GY})>24&&Math.random()<.7){netShot(k);delete k.holdsOn;return;}
  // from a corner the ball is played out in front of the goal
  if(k.corner!==null&&k.corner!==undefined){const ax=GX[k.corner]+(k.corner?-120:120)-k.x,ay=GY-k.y,d=Math.hypot(ax,ay);k.fx=ax/d;k.fy=ay/d;playFree(k);delete k.holdsOn;return;}
  // a free hit close to goal may be struck straight at it
  if(front>35&&front<300&&Math.abs(k.y-GY)<200&&Math.random()<(chanceOf(k)>.15?.4:.15))shoot(k,Math.random()*.3+.6);else playFree(k);
  delete k.holdsOn;
 }
}
// too close to the goalkeeper or a free hit: two minutes, or only a free hit
function crowding(p,holder){
 const gk=holder.gk,what=gk?'the goalkeeper':'the free hit',t=holder.t,x=holder.x,y=holder.y,who=p.name,px=p.x,py=p.y;
 stoppage();dress();tally.fouls[p.t]++;note=1.6;
 if(p.i<5&&boxed(p.t)<2&&Math.random()<.6){
  penalties.push({t:p.t,slot:p.i,name:who,left:PENALTY,double:false,even:false});tally.pim[p.t]+=2;
  log(p.t,'Penalty: '+who);msg='2 minutes: '+who+' was too close to '+what;sendOff(p);dress();
 }else{log(p.t,'Foul by '+who);msg='Free hit: '+who+' was too close to '+what;}
 // play stops and the other side gets a free hit: from a corner of the goalkeeper's bigger
 // area when he was crowded, otherwise again from the same spot
 const at=gk?areaCorner(t,py):{x,y};
 if(gk){holder.hold=0;ball.owner=null;}
 const taker=active().filter(q=>q.t===t&&!q.gk).sort((a,b)=>dist(a,at)-dist(b,at))[0];
 if(!taker){freeHit=null;return;}
 Object.assign(taker,at);boards(taker,0);cage(taker,0);cage(taker,1);
 startFree(t,taker);carry(taker);
 if(msg.startsWith('2 minutes'))halt();
}
// one hand on the stick reaches further, at the price of control
const REACH_ON=28,REACH_TIME=.3;
function stretch(p,dt){
 if(p.one>0)p.one-=dt;else if(p.oneRest>0)p.oneRest-=dt;
 const o=ball.owner;
 if(p.gk||p===o||p.one>0||p.oneRest>0||shot||o&&(o.t===p.t||o.gk))return;
 const d=dist(p,ball);
 if(d>36&&d<48){p.one=REACH_TIME;p.oneRest=2.4;}
}
// with an opponent close the carrier turns the ball away, keeping his body in between
function shielding(p){
 let near=null,best=75;
 for(const q of active())if(q.t!==p.t&&!q.gk){const d=dist(p,q);if(d<best){best=d;near=q;}}
 p.guard=!!near&&best<52;return near;
}
// top speed of the players, compared with what the other numbers here were first set for
const PACE=.78;
// how far from his place in the formation a player follows an opponent
const ZONE=170;
const shapeSpot=(p,tac)=>(p.kind?SHAPES[tac.formation]||SHAPES.Box:FORMATIONS[tac.formation]||FORMATIONS['2-1-2'])[p.kind?p.role:p.i]||[330,0];
// a team short of players leaves one man up, most of the time, for a long pass or a breakaway
function outletOf(t){
 if(Math.floor(played/8)%4===3)return null;
 let best=null,far=-1;
 for(const q of active())if(q.t===t&&!q.gk&&q.down){const x=shapeSpot(q,q.plan||tactics[t][lineOf(t)])[0];if(x>far){far=x;best=q;}}
 return best;
}
function ai(p,dt){
 const dir=p.t?-1:1,tac=p.plan||tactics[p.t][lineOf(p.t)],sp=(150+p.phy*.85)*PACE;
 // the ball came to him on his way off: he stays and plays it
 if(p.sub&&ball.owner===p){p.sub=p.leaving=false;}
 // on his way off: get rid of the ball and run to the bench
 if(p.leaving){
  p.cd=Math.max(p.cd,.3);
  if(p.rise>0){p.rise-=dt;p.vx=p.vy=0;return;}
  if(ball.owner===p){if(p.gk){const c=bestMate(p);if(c)throwOut(p,c.q);}else{p.holdsOn=false;pass(p);delete p.holdsOn;}}
  goTo(p,benchSpot(p),M+p.r,p.gk?sp*1.1:sp,dt);return;
 }
 if(ball.sure===p&&!ball.owner){goTo(p,p.meet.x,p.meet.y,sp,dt);const ax=ball.x-p.x,ay=ball.y-p.y,n=Math.hypot(ax,ay)||1;p.fx=ax/n;p.fy=ay/n;return;}
 if(p.wall){
  // in the wall until the free hit is played, and a moment after to block it
  if(freeHit===p.wall.h&&ball.owner===freeHit){goTo(p,p.wall.x,p.wall.y,sp*1.15,dt);return;}
  if(p.wall.until===undefined)p.wall.until=played+.45;
  if(played<p.wall.until){p.vx*=.5;p.vy*=.5;return;}
  p.wall=null;
 }
 if(p.save&&(p.save.left-=dt)<=0)p.save=null;
 if(p.gk){
  const own=GX[p.t];
  if(p.coming){goTo(p,own+dir*11,GY,sp*1.1,dt);if(Math.hypot(p.x-own-dir*11,p.y-GY)<24)p.coming=false;p.hold=0;return;}
  const quick=115+p.gkp*.9,o=ball.owner;
  if(ball.owner!==p){
   // a shot that will miss his body: he leaps across to it, up if it is high
   if(ball.shot===1-p.t&&!ball.dived&&ball.vx*dir<-120){
    const when=(p.x-ball.x)/ball.vx,need=ball.y+ball.vy*when-p.y;
    // the moment he sees it: a moment to react (less for a better keeper), then only
    // towards the place where it is going to pass him
    if(!ball.seen){ball.seen=played;p.save=null;}
    const height=(ball.h||0)+(ball.vh||0)*when-GRAVITY*when*when/2;
    if(when>0&&when<.4&&Math.abs(need)>24&&Math.abs(need)<75){
     ball.dived=true;p.leap={vy:clamp(need/when,-(150+p.gkp*1.5),150+p.gkp*1.5),left:when+.08};
     p.save={side:Math.sign(need*p.fx)||1,reach:clamp(Math.abs(need)/50,.35,1),high:height>.65,jump:height>.8&&Math.abs(need)>34,left:when+.3};
    }
   }
   if(!p.leap&&ball.shot===1-p.t&&ball.vx*dir<-120){
    const when=(p.x-ball.x)/ball.vx;
    if(when>0){
     if(played-ball.seen<.04+(100-p.gkp)/900){p.vx*=.5;p.vy*=.5;return;}
     const need=ball.y+ball.vy*when-p.y,edge=CREASE.half;
     const want=Math.abs(need)<5?0:clamp(need/Math.max(when,.08),-quick*1.25,quick*1.25);
     // he has to get his weight moving: no instant start
     p.vx=0;p.vy+=clamp(want-p.vy,-2600*dt,2600*dt);
     if(Math.abs(p.y+p.vy*dt-GY)>edge)p.vy=0;
     return;
    }
   }
   if(p.leap){p.leap.left-=dt;p.vx=0;p.vy+=clamp(p.leap.vy-p.vy,-4000*dt,4000*dt);if(p.leap.left<=0||Math.abs(p.y-GY)>CREASE.half)p.leap=null;return;}
  }
  p.leap=null;
  const near=(ball.x-own)*dir,wide=Math.abs(ball.y-GY);
  // any slow ball in the bigger area is his: he goes and takes it
  const loose=!o&&!shot&&ball.shot===null&&Math.hypot(ball.vx,ball.vy)<230;
  if((loose||!o&&backpass(p))&&near>0&&near<CREASE.deep+30&&wide<CREASE.half+25)goTo(p,ball.x,ball.y,quick*1.35,dt);
  else{
   // he comes out towards the ball to close the angle, and right at a man who gets in close
   const d=Math.hypot(near,ball.y-GY)||1,threat=near>0&&(o?o.t!==p.t&&d<330:ball.shot===1-p.t);
   // against a free hit he holds his ground in the goal mouth
   const out=freeHit&&freeHit.t!==p.t&&ball.owner===freeHit?10:!threat?11:d<CREASE.deep+45?clamp(d-34,11,36):clamp(36-d*.06,13,26);
   // from a sharp angle or from behind the goal he hugs the post on that side
   const side=(ball.y-GY)/d,post=near<=0?wide>6:Math.abs(side)>.72;
   const tx=post?own+dir*8:threat?own+dir*Math.max(8,near/d*out):own+dir*11;
   const ty=post?GY+Math.sign(ball.y-GY)*(GW-4):threat?GY+side*GW*1.15:GY+(ball.y-GY)*.55*GS;
   // fooled by a deke, he moves the wrong way for a moment
   const bite=p.bite&&played<p.bite.until?p.bite.y:null;
   // he follows the ball rather than jumps with it: the place he is making for moves smoothly,
   // at once when he has been fooled
   const want=bite!==null?GY+bite:clamp(ty,GY-GW,GY+GW),ease=1-Math.exp(-dt*(bite!==null?30:17));
   p.ax=p.ax===undefined||Math.abs(p.ax-tx)>90?tx:p.ax+(tx-p.ax)*ease;
   p.ay=p.ay===undefined||Math.abs(p.ay-want)>90?want:p.ay+(want-p.ay)*ease;
   goTo(p,p.ax,p.ay,threat?quick*1.3:quick,dt);
  }
  if(ball.owner===p)holding(p,dt,dir);else p.hold=0;
  return;
 }
 const o=ball.owner;
 // the taker of a free hit stands over the ball until it is played
 if(o===p&&freeHit===p){p.vx=p.vy=0;holding(p,dt,dir);return;}
 // once the goalkeeper has the ball, or for a free hit, opponents move about 3 metres away
 if(o&&(o.gk||o===freeHit)&&o.t!==p.t){
  const d=dist(p,o)||1;
  // the rare one who does not bother just stands where he is
  if(p.stays){p.vx*=.8;p.vy*=.8;return;}
  if(d<KEEPER_SPACE+25){
   const ux=(p.x-o.x)/d+(p.t?-1:1)*.35,uy=(p.y-o.y)/d,u=Math.hypot(ux,uy)||1;
   let tx=o.x+ux/u*110,ty=o.y+uy/u*110;
   // no room that way (boards): go towards the middle of the rink instead
   if(tx<M+20||tx>W-M-20||ty<M+20||ty>H-M-20){const mx=W/2-o.x,my=GY-o.y,m=Math.hypot(mx,my)||1;tx=o.x+mx/m*110;ty=o.y+my/m*110;}
   // still inside: he turns and sprints out at once, without easing into it
   if(d<KEEPER_SPACE+3){const n=Math.hypot(tx-p.x,ty-p.y)||1;p.vx=(tx-p.x)/n*sp*1.5;p.vy=(ty-p.y)/n*sp*1.5;return;}
   goTo(p,tx,ty,sp,dt);return;
  }
 }
 p.presses=false;
 if(o===p){
  lookAround(p,dt);
  const tx=GX[1-p.t];
  // short of players: keep it at home and look for the man left up front
  const up=p.down?outletOf(p.t):null,defend=p.down&&p!==up&&(p.x-W/2)*dir<0;
  if(defend&&up&&(up.x-p.x)*dir>150&&!active().some(q=>q.t!==p.t&&dist(q,up)<60)&&Math.random()<dt*2.5){passTo(p,up);return;}
  // far from goal he stays in his own lane of the formation
  const lane=Math.abs(tx-p.x)>320?shapeSpot(p,tac)[1]*dir*.85:(p.i-2)*35;
  let ax=tx-dir*130-p.x,ay=GY+lane-p.y;
  if(defend)ax=W/2-dir*140-p.x;
  // in their half he goes where the defence has left room, keeping the ball until a safe pass shows
  else if((p.x-W/2)*dir>0&&p.space!==undefined){const n=Math.hypot(ax,ay)||1,w=.35+p.int/130;ax=ax/n+Math.cos(p.space)*w;ay=ay/n+Math.sin(p.space)*w;ax*=100;ay*=100;}
  if(!defend&&beatKeeper(p,dt,sp))return;
  if(breakaway(p)){finishAlone(p,dt,sp);return;}
  for(const q of active()) if(q.t!==p.t){const d=dist(p,q)||1;if(d<80){ax+=(p.x-q.x)/d*(80-d)*4;ay+=(p.y-q.y)/d*(80-d)*4;}}
  const d=Math.hypot(ax,ay)||1;
  // with room around him he carries the ball up in long curves
  const loose=!defend&&(tx-p.x)*dir>190&&p.y>M+60&&p.y<H-M-60?.42*Math.sin(played*(1.1+p.i*.13)+p.i*2.1+p.t):0,cs=Math.cos(loose),sn=Math.sin(loose);
  steer(p,(ax*cs-ay*sn)/d,(ax*sn+ay*cs)/d,sp*(.82+p.ctl/600),dt);
  const range=Math.abs(tx-p.x),open=pulled[1-p.t],S=open?{range:600,rate:1.6}:SHOOTING[tac.shoot];
  const front=(tx-p.x)*dir,off=Math.abs(p.y-GY),eager=S.rate/2.2;
  // in the middle and close to goal a player shoots at once; from elsewhere only now and then
  // is the way to goal open, who is near, and is a teammate better placed?
  const sight=laneGap(p,{x:tx,y:GY}),look=sight<24?.35:sight>55?1.3:1;
  const foe=Math.min(999,...active().filter(q=>q.t!==p.t&&!q.gk).map(q=>dist(p,q)));
  const mine=chanceOf(p),better=betterPlaced(p,mine);
  // a clever player does not shoot into a defender's shins
  const clear=(laneGap(p,{x:tx,y:GY})<17?clamp(1-p.int/110,.1,1):1)*picky(p,mine);
  // nobody in the other goal: he has a go from anywhere, more readily with the way clear
  if(front>150&&emptyNet(p.t)&&Math.random()<dt*(sight>24?1.5:.2)*(.5+p.int/140)){netShot(p);return;}
  if(defend){
   if(foe<60&&Math.random()<dt*2.4)lobAway(p);
   else if(Math.random()<dt*.9){p.fx=dir;pass(p);}
  }
  else if(better&&Math.random()<dt*(.8+p.int/30)){p.fx=dir;p.fy=0;passTo(p,better.q);if(better.v>.55)better.q.fed=played+1.2;}
  else if(inSlot(p)){
   // the goalkeeper is on this side: across to a man who has the far half of the goal open
   const net=players[(1-p.t)*6+5],side=Math.sign(p.y-GY)||1;
   const open=net.gk&&(net.y-GY)*side>=0&&active().find(q=>q.t===p.t&&q!==p&&!q.gk&&inSlot(q)&&(q.y-GY)*side<-25&&laneGap(p,q)>=BLOCKED&&!active().some(r=>r.t!==p.t&&!r.gk&&dist(r,q)<45));
   if(open&&Math.random()<dt*p.int/45){p.fx=dir;passTo(p,open);open.fed=played+1.2;}
   else if(Math.random()<dt*SLOT_RATE*.6*eager*Math.max(look,.8)*clear*1.15){p.fx=dir;shoot(p,Math.random()*.5+.4);}
  }
  else if(front>30&&off<range*.9&&range<S.range&&Math.random()<dt*S.rate*LONG_RATE*look*clear){p.fx=dir;shoot(p,Math.random()*.7+.2);}
  // beside or behind the goal the ball is played out to a teammate quickly
  else if(Math.random()<dt*(front<70||off>range*1.3&&range<200?2.5:foe<70?.6+p.int/50:.6)){p.fx=dir;p.fy=0;pass(p);}
  return;
 }
 const short=!!p.down,up=short?outletOf(p.t):null,have=!!o&&o.t===p.t;
 const mates=active().filter(q=>q.t===p.t&&!q.gk&&q!==up&&!(q===o&&(o.gk||o===freeHit))&&!q.leaving).sort((a,b)=>dist(a,ball)-dist(b,ball));
 const rank=mates.indexOf(p),press=tac.press,ownHalf=(ball.x-W/2)*dir<0;
 let chase=rank===0;
 if(have)chase=false;
 // short of players nobody hunts the ball up the rink; the man up front only goes for loose ones there
 else if(short)chase=p===up?!o&&!ownHalf:chase&&(ball.x-W/2)*dir<20;
 else if(press==='Low'&&!ownHalf&&o)chase=false;
  // a second man joins with high pressing, and at medium when the carrier is caught on the boards
  else if(rank===1&&o&&(press==='High'||press==='Medium'&&Math.abs(ball.y-GY)>H*.3&&dist(p,o)<200))chase=true;
 p.presses=chase;
 if(chase){
  if(o&&rank>0&&p!==up){
   // the second man does not chase the ball too: he takes away the nearest pass
   const outs=active().filter(q=>q.t===o.t&&q!==o&&!q.gk).sort((a,b)=>dist(a,o)-dist(b,o)),m=outs[rank-1]||outs[0];
   if(m){goTo(p,o.x+(m.x-o.x)*.6,o.y+(m.y-o.y)*.6,sp,dt);return;}
  }
  if(o){
   // close down from the goal side, not straight at the back of the carrier
   const gx=GX[p.t]-ball.x,gy=GY-ball.y,d=Math.hypot(gx,gy)||1,gap=dist(p,o)>60?28:0;
   // a clever presser comes from the middle of the rink and shows the carrier to the boards
   const inner=Math.sign(GY-ball.y)*Math.min(gap,Math.abs(GY-ball.y))*p.int/100;
   goTo(p,ball.x+o.vx*p.int/500+gx/d*gap,ball.y+o.vy*p.int/500+gy/d*gap+inner,sp,dt);
  }else{const[x,y]=meet(p,sp);goTo(p,x,y,sp,dt);}
  return;
 }
 // at a free hit or a goalkeeper's ball two teammates come close to take the pass
 if(have&&o!==p&&(o.gk||o===freeHit)&&rank<2&&p!==up){
  const toward=Math.atan2(GY-o.y,W/2-o.x),base=o.gk?(o.t?Math.PI:0):toward,reach=o.gk?170+rank*40:125+rank*40;
  // each takes his own side of the taker
  const other=mates.find(q=>q!==p&&q!==o&&mates.indexOf(q)<2),mine=other&&(p.y-other.y)<0?-1:1;
  const a=base+mine*(o.gk?.75:.6);
  const foes=active().filter(q=>q.t!==p.t&&!q.gk).sort((x,y)=>dist(x,o)-dist(y,o));
  // opponents near: one comes within a metre, inside the 3 metres nobody may enter
  if(rank===0&&foes[0]&&dist(foes[0],o)<170){
   const away=Math.atan2(o.y-foes[0].y,o.x-foes[0].x);
   goTo(p,clamp(o.x+Math.cos(away)*30,M+20,W-M-20),clamp(o.y+Math.sin(away)*30,M+20,H-M-20),sp,dt);return;
  }
  goTo(p,clamp(o.x+Math.cos(a)*reach,M+40,W-M-40),clamp(o.y+Math.sin(a)*reach,M+30,H-M-30),sp,dt);
  return;
 }
 // the carrier is pressed: one teammate shows himself beside him, another runs in behind the presser
 if(have&&o!==p&&!o.gk&&o!==freeHit&&!short&&rank<2){
  const foe=active().filter(q=>q.t!==p.t&&!q.gk).sort((a,b)=>dist(a,o)-dist(b,o))[0];
  if(foe&&dist(foe,o)<80){
   const away=o.y>foe.y?1:-1,side=Math.abs(o.y-GY)>H*.3?Math.sign(GY-o.y):away;
   const tx=rank===0?o.x-dir*30:Math.max(foe.x*dir,o.x*dir)*dir+dir*170,ty=o.y+(rank===0?side*125:-side*40);
   goTo(p,clamp(tx,M+40,W-M-40),clamp(ty,M+30,H-M-30),sp,dt);return;
  }
 }
 // after giving the ball to get past a man, he runs on to have it back
 if(have&&o!==p&&!short&&p.burst>played){goTo(p,clamp(p.x+dir*140,M+60,W-M-140),clamp(p.y+(GY-p.y)*.3,M+30,H-M-30),sp*1.08,dt);return;}
 // a pass on its way is still the team's ball: nobody drops back while it travels
 const ours=have||!o&&ball.passed===p.t;
 // the place in the formation: mentality and pressing move the whole shape, the ball shifts it a little
 const spot=shapeSpot(p,tac),side=spot[1]*dir;
 const shift=MENTALITY[tac.mentality]*(short?.3:1)+(short?0:ours?190:press==='High'?50:press==='Low'?-60:0);
 const own=GX[p.t],x=own+dir*(spot[0]+shift)+(ball.x-W/2)*.35,pull=(100-p.dis)/200;
 let gx=clamp(x+(ball.x-x)*pull*.35,130,W-130),gy=GY+side+(ball.y-GY)*(.15+pull*.5);
 // attacking in their half, the defenders come forward too: the one nearer the ball runs in
 // towards the goal, the other follows high up and covers
 if(ours&&!short&&!p.kind&&(p.i===1||p.i===2)&&tac.mentality!=='Defensive'&&(ball.x-W/2)*dir>-60){
  const other=players[p.t*6+(p.i===1?2:1)],joins=o===other?false:Math.abs(p.y-ball.y)<=Math.abs(other.y-ball.y),lane=p.i===1?-1:1;
  gx=GX[1-p.t]-dir*(joins?(tac.mentality==='Attacking'?170:215):390);gy=GY+lane*dir*(joins?105:75);
 }
 // one winger on the ball's side goes deep, level with the goal, so it can be played round
 if(ours&&!short&&!p.kind&&(p.i===3||p.i===4)&&(ball.x-W/2)*dir>150){
  const lane=(p.i===3?-1:1)*dir;
  if((ball.y-GY)*lane>40&&o!==p){gx=GX[1-p.t]+dir*14;gy=GY+lane*150;}
 }
 if(p===up){gx=own+dir*(have?640:510);gy=GY+side*.8;}
 else if(short&&(gx-W/2)*dir>-40)gx=W/2-dir*40;
 // man-marking only as far as the player's own area of the formation reaches
 const mark=!short&&o&&!have&&(ball.x-W/2)*dir<60?markSpot(p):null;
 if(mark&&Math.hypot(mark[0]-gx,mark[1]-gy)<ZONE){goTo(p,mark[0],mark[1],sp*(dist(p,{x:mark[0],y:mark[1]})>90?1:.8),dt);return;}
 // with the ball in the team, move away from markers to be open for a pass
 if(have){
  for(const q of active())if(q.t!==p.t&&!q.gk){const d=dist(q,{x:gx,y:gy})||1;if(d<90){gx+=(gx-q.x)/d*(90-d)*.55;gy+=(gy-q.y)/d*(90-d)*.55;}}
  gx+=Math.sin(played*1.3+p.i*2.1+p.t)*18;gy+=Math.cos(played*1.1+p.i*1.7)*18;
 }
 // teammates keep some space between them
 for(const q of mates)if(q!==p){const d=dist(p,q)||1;if(d<75){gx+=(p.x-q.x)/d*(75-d);gy+=(p.y-q.y)/d*(75-d);}}
 gx=clamp(gx,M+40,W-M-40);gy=clamp(gy,M+30,H-M-30);
 // walk into position when already close, sprint when far away
 const far=dist(p,{x:gx,y:gy});
 goTo(p,gx,gy,sp*(far>120?1:far>50?.85:.6),dt);
}
// keep a circle inside the boards, including the rounded corners
function boards(o,bounce){
 const nx=clamp(o.x,M+RC,W-M-RC),ny=clamp(o.y,M+RC,H-M-RC),dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy),lim=RC-o.r;
 if(d>lim){
  const ux=dx/d,uy=dy/d,v=o.vx*ux+o.vy*uy;
  o.x=nx+ux*lim;o.y=ny+uy*lim;
  if(v>0){o.vx-=ux*v*(1+bounce);o.vy-=uy*v*(1+bounce);}
 }
}
// goal cage: a solid box behind each goal line
function cage(o,t){
 // the keeper may tuck right into his own goal mouth
 const x0=t?GX[1]:GX[0]-GD,x1=x0+GD,y0=GY-GW,y1=GY+GW,r=o.gk&&o.t===t?7:o.r;
 if(o.x<=x0-r||o.x>=x1+r||o.y<=y0-r||o.y>=y1+r)return;
 const front=t?o.x-(x0-r):(x1+r)-o.x,back=t?(x1+r)-o.x:o.x-(x0-r),top=o.y-(y0-r),bot=(y1+r)-o.y;
 const m=Math.min(front,back,top,bot);
 if(m===top){o.y=y0-r;o.vy=-Math.abs(o.vy)*.4;}
 else if(m===bot){o.y=y1+r;o.vy=Math.abs(o.vy)*.4;}
 else{const left=(m===front)!==!!t?false:true;o.x=left?x0-r:x1+r;o.vx=(left?-1:1)*Math.abs(o.vx)*.4;}
}
// ---- the goal is solid: two posts, the crossbar, and netting on the sides, back and roof ----
// NET_R is how close the ball comes to the netting, POST_R how close its middle comes to a post's
const NET_R=2,POST_R=NET_R+1.3,STEEL=.68,NET_GIVE=.12,NET_DRAG=.55;
// the ball went from (px,py) to where it is now: it stops where that path meets the cage.
// With the mouth open it may roll in through the front, between the posts
function netBall(px,py,open){
 if((ball.h||0)>=BAR+.1)return;
 for(let t=0;t<2;t++){
  const d=t?1:-1,line=GX[t],back=line+d*(GD+NET_R),front=open?line:line-d*ball.r,x0=Math.min(front,back),x1=Math.max(front,back),y0=GY-GW-NET_R,y1=GY+GW+NET_R;
  const dx=ball.x-px,dy=ball.y-py;
  // where along the path it comes inside the box round the cage, and through which face
  let from=0,to=1,side=null;
  for(const[axis,p,q,lo,hi]of[['x',px,dx,x0,x1],['y',py,dy,y0,y1]]){
   if(!q){if(p<=lo||p>=hi)to=-1;continue;}
   const a=(lo-p)/q,b=(hi-p)/q,near=Math.min(a,b);
   if(near>=from){from=near;side=axis;}
   to=Math.min(to,Math.max(a,b));
  }
  if(!side){
   // starting right against the netting (just off a post) it must not slip inside either
   const inside=(x,y)=>(x-line)*d>0&&(x-line)*d<GD&&Math.abs(y-GY)<GW;
   if(inside(ball.x,ball.y)&&!inside(px,py)&&!(open&&(px-line)*d<=0&&Math.abs(py-GY)<GW-NET_R)){ball.x=px;ball.y=py;ball.vx*=-NET_GIVE;ball.vy*=-NET_GIVE;ball.shot=null;}
   continue;
  }
  if(from>=to)continue;
  const ex=px+dx*from,ey=py+dy*from;
  if(open&&side==='x'&&Math.abs(ex-line)<.01&&Math.abs(ey-GY)<GW-NET_R)continue;
  const out=from-.02/(Math.hypot(dx,dy)||1);
  ball.x=px+dx*out;ball.y=py+dy*out;
  if(side==='x'){ball.vx*=-NET_GIVE;ball.vy*=NET_DRAG;}else{ball.vy*=-NET_GIVE;ball.vx*=NET_DRAG;}
  ball.shot=null;
 }
}
// a ball that meets a post comes off it at an angle, and may still go in off it
function offPost(px,py){
 if((ball.h||0)>=BAR+.1)return;
 for(const line of GX)for(const post of[GY-GW,GY+GW]){
  const dx=ball.x-px,dy=ball.y-py,len=dx*dx+dy*dy;if(!len)continue;
  const fx=px-line,fy=py-post,b=fx*dx+fy*dy,c=fx*fx+fy*fy-POST_R*POST_R,disc=b*b-len*c;
  if(c<0||b>=0||disc<0)continue;
  const at=(-b-Math.sqrt(disc))/len;if(at>1)continue;
  const x=px+dx*at,y=py+dy*at,nx=(x-line)/POST_R,ny=(y-post)/POST_R,v=ball.vx*nx+ball.vy*ny;
  ball.x=x+nx*.02;ball.y=y+ny*.02;
  // most of the pace into the post comes back off it, along it hardly any is lost
  if(v<0){const sx=ball.vx-v*nx,sy=ball.vy-v*ny;ball.vx=sx*.9-v*nx*STEEL;ball.vy=sy*.9-v*ny*STEEL;}
  if(ball.shot!==null&&v<-150){msg='Off the post!';note=1.2;}
  return true;
 }
}
// dropping on to the roof netting, it stays on top and rolls off the back
function onRoof(was){
 if(was<BAR+.1||(ball.h||0)>=BAR+.1)return;
 for(let t=0;t<2;t++){
  const d=t?1:-1,deep=(ball.x-GX[t])*d;
  if(deep<0||deep>GD+NET_R||Math.abs(ball.y-GY)>GW+NET_R)continue;
  ball.h=BAR+.12;ball.vh=ball.vh<-2?-ball.vh*.2:0;ball.vx+=d*6;ball.shot=null;
 }
}
// a scored ball runs on into the net, is stopped by it and drops to the floor
function inNet(dt){
 const t=Math.abs(ball.x-GX[0])<Math.abs(ball.x-GX[1])?0:1,d=t?1:-1;
 ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
 if(ball.h>0||ball.vh){ball.vh=(ball.vh||0)-GRAVITY*dt;ball.h=(ball.h||0)+ball.vh*dt;if(ball.h<=0){ball.h=0;ball.vh=ball.vh<-1?-ball.vh*.3:0;}}
 if(ball.h>BAR-.06){ball.h=BAR-.06;ball.vh=-Math.abs(ball.vh)*NET_GIVE;}
 // the catching net stops it: it hangs not far behind the line, nearer still up under the bar
 const room=Math.max(3,8-(ball.h||0)*3.5),deep=(ball.x-GX[t])*d;
 if(deep>room){ball.x=GX[t]+d*room;ball.vx*=-NET_GIVE;ball.vy*=NET_DRAG;}
 else if(deep<2){ball.x=GX[t]+d*2;ball.vx=Math.abs(ball.vx)*d*.5;}
 const side=GW-3;
 if(Math.abs(ball.y-GY)>side){ball.y=GY+Math.sign(ball.y-GY)*side;ball.vy*=-NET_GIVE;ball.vx*=NET_DRAG;}
 const f=Math.pow(.2,dt);ball.vx*=f;ball.vy*=f;
}
// ---- high sticking: the stick may not play the ball above the knee ----
// heights of a player's knee and hip, in the units the ball's height is in
const KNEE=.65,HIP=1.2;
// a foul that only costs a free hit need not stop the game: the referee lets it run when the side
// fouled stands to gain more that way. If it loses the ball in the next couple of seconds, the
// free hit is taken from the place of the foul after all; once they are over it cannot be taken back
const ADVANTAGE=2;
let adv=null;
function callAdvantage(t,at,text){adv={t,x:at.x,y:at.y,left:ADVANTAGE};msg=text;note=ADVANTAGE;}
// is the man with the ball better off playing on?
function worthAdvantage(who,by){
 const dir=who.t?-1:1,others=active().filter(q=>!q.gk&&q.t!==who.t&&q!==by);
 const front=(who.x-W/2)*dir,near=Math.min(999,...others.map(q=>dist(q,who))),ahead=others.filter(q=>(q.x-who.x)*dir>0).length;
 return front>-120&&near>48&&(ahead<=2||front>120)&&Math.random()<.85;
}
// a loose ball: does the side t get to it clearly first?
function ballGoesTo(t,by){
 const near=s=>Math.min(999,...active().filter(q=>!q.gk&&q.t===s&&q!==by).map(q=>dist(q,ball)));
 return near(t)<90&&near(1-t)-near(t)>25;
}
// true if the whistle goes now and the free hit is given after all
function advantage(dt){
 const a=adv,o=ball.owner;
 // a shot of their own is the chance they were given
 if(ball.shot===a.t){adv=null;return false;}
 a.left-=dt;
 let lost=!!o&&o.t!==a.t;
 if(!lost&&a.left>0)return false;
 if(!lost&&!o)lost=active().some(q=>q.t!==a.t&&!q.gk&&dist(q,ball)<32)&&!ballGoesTo(a.t);
 adv=null;
 if(!lost)return false;
 freeFrom(a.t,a);msg='No advantage: free hit';note=1.4;
 return true;
}
const penalise=(t,slot,name)=>{penalties.push({t,slot,name,left:PENALTY,double:false,even:false});tally.pim[t]+=2;log(t,'Penalty: '+name);};
// Delayed penalty. While the side fouled still has the ball, play goes on and it takes its
// goalkeeper off for an extra player, until the other side touches the ball (or the side fouled
// loses it over the boards). Then the whistle goes and the penalty starts
let dl=null;
function delayPenalty(p,big,pim){
 dl={t:1-p.t,off:p.t,name:p.name,slot:p.i,big,hit:null,kept:pulled[1-p.t]};
 pullGoalie(1-p.t,true);msg='Delayed penalty: '+p.name;note=2;
}
const penaltyFor=(d,left,double)=>({t:d.off,slot:d.slot,name:d.name,left,double,even:false});
// the offender goes to the box, and the goalkeeper who made way for the extra player comes back
function serve(left,double){
 if(!dl)return;
 const d=dl,said=[msg,note];dl=null;
 const o=players.find(q=>q.t===d.off&&q.name===d.name&&!q.gk);
 if(o)d.slot=o.i;
 penalties.push(penaltyFor(d,left??(d.big?PENALTY*2:PENALTY),double??d.big));tally.pim[d.off]+=(left??(d.big?PENALTY*2:PENALTY))/PENALTY*2;
 log(d.off,(d.big&&double!==false?'Double penalty: ':'Penalty: ')+d.name);
 if(o)sendOff(o);
 if(!d.kept)pullGoalie(d.t,false);
 dress();[msg,note]=said;
}
// for a match left in the middle of a delayed penalty
function livePenalties(){return dl?[...penalties,penaltyFor(dl,dl.big?PENALTY*2:PENALTY,dl.big)]:penalties;}
// the spot level with the place where it happened, half a metre out from the boards
function toBoards(x,y){
 const gap=METRE/2,cx=clamp(x,M+RC,W-M-RC),cy=clamp(y,M+RC,H-M-RC);
 let ux=0,uy=0,room;
 if(x!==cx&&y!==cy){const d=Math.hypot(x-cx,y-cy);ux=(x-cx)/d;uy=(y-cy)/d;room=RC-d;}
 else{
  const sides=[[x-M,-1,0],[W-M-x,1,0],[y-M,0,-1],[H-M-y,0,1]].sort((a,b)=>a[0]-b[0])[0];
  [room,ux,uy]=sides;
 }
 const go=room-gap;
 return{x:x+ux*go,y:y+uy*go,out:{x:ux,y:uy}};
}
function penaltyMessage(d){return (d.big?'2+2 minutes: ':'2 minutes: ')+d.name;}
// the offenders have touched the ball
function callDelayed(){
 const d=dl,at=toBoards(d.hit.x,d.hit.y);
 if((at.x-GX[0])*(at.x-GX[1])>0){at.x=at.x<W/2?GX[0]:GX[1];at.y=at.y<GY?M+CORNER:H-M-CORNER;}
 serve();freeFrom(d.t,at,!!at.out&&(at.x-GX[0])*(at.x-GX[1])<0);msg=penaltyMessage(d);note=1.8;
}
// above the knee it is a free hit from that place; above the hip, or when it took a chance
// away from the other side, two minutes as well
function highStick(p,z){
 tally.fouls[p.t]++;touched(p);
 const chance=Math.abs(ball.x-GX[p.t])<230&&active().some(q=>q.t!==p.t&&!q.gk&&dist(q,ball)<50);
 const at={x:ball.x,y:ball.y},two=(z>HIP+.2||chance)&&p.i<5&&boxed(p.t)<2;
 if((at.x-GX[0])*(at.x-GX[1])>0){at.x=at.x<W/2?GX[0]:GX[1];at.y=at.y<GY?M+CORNER:H-M-CORNER;}
 if(two&&!dl&&ballGoesTo(1-p.t,p)){log(p.t,'Foul by '+p.name);adv=null;delayPenalty(p,false);return false;}
 if(two){serve();penalise(p.t,p.i,p.name);msg='2 minutes: high stick by '+p.name;sendOff(p);dress();}
 else{
  log(p.t,'Foul by '+p.name);adv=null;
  if(!dl&&ballGoesTo(1-p.t,p)){callAdvantage(1-p.t,at,'Advantage: high stick by '+p.name);return false;}
  msg='Free hit: high stick by '+p.name;
 }
 freeFrom(1-p.t,at);note=1.8;return true;
}
// play stands still for about a second
const HALT=1;
function halt(){state='halt';wait=HALT;}
function foul(p,victim){
 const waiting=!!dl;serve();
 p.cd=1.5;tally.fouls[p.t]++;adv=null;
 const t=victim.t,toGoal=Math.abs(GX[1-t]-victim.x);
 // a foul that spoils a good chance can give a penalty shot
 if(toGoal<330&&Math.random()<.1){log(p.t,'Foul by '+p.name);stoppage();dress();startShot(t,victim,'Penalty shot: foul by '+p.name);return;}
 if(!p.gk&&p.i<5&&boxed(p.t)<2&&Math.random()<clamp(.45+(65-p.dis)/200,.2,.7)){
  // a big foul costs two penalties in one, more likely from an undisciplined player
  const big=Math.random()<clamp(.12+(65-p.dis)/250,.05,.3);
  // sometimes the fouled player hits back and both are sent off
  const even=!victim.gk&&victim.i<5&&Math.random()<.15;
  const give=q=>{
   penalties.push({t:q.t,slot:q.i,name:q.name,left:big?PENALTY*2:PENALTY,double:big,even});tally.pim[q.t]+=big?4:2;
   log(q.t,(big?'Double penalty: ':'Penalty: ')+q.name);
  };
  const minutes=big?'2+2 minutes':'2 minutes';
  if(!even&&!victim.gk&&ball.owner===victim){delayPenalty(p,big);return;}
  stoppage();dress();
  msg=even?`${minutes} each: ${p.name} and ${victim.name}`:`${minutes}: ${p.name}`;note=1.6;
  give(p);
  if(even){give(victim);dress();}else{sendOff(p);dress();}
  // play stops, then the fouled player's side takes the free hit
  if(victim.gk){victim.hold=0;take(victim);}else{startFree(t,victim);carry(victim);}
  halt();return;
 }
 log(p.t,'Foul by '+p.name);
 if(!waiting&&!victim.gk&&ball.owner===victim&&worthAdvantage(victim,p)){callAdvantage(t,victim,'Advantage: foul by '+p.name);return;}
 stoppage();dress();msg='Free hit: foul by '+p.name;note=1.2;
 if(victim.gk){victim.hold=0;take(victim);}else startFree(t,victim);
}
// one shooter from the centre spot against the goalkeeper
function startShot(t,who,text){
 serve();
 const d=1-t,shooter={...who};adv=null;
 if(pulled[d]){pulled[d]=false;swapKeeper(d);pulled[d]=true;}else if(!players[d*6+5].gk)swapKeeper(d);
 for(const q of players)q.hide=!q.out;
 const p=players[t*6+(who.i<5?who.i:0)],keeper=players[d*6+5];
 const nerve=clamp(confidenceOf(who)-60,-35,35);
 shooter.sho=clamp(shooter.sho+nerve*.5,5,99);shooter.ctl=clamp(shooter.ctl+nerve*.3,5,99);
 Object.assign(p,shooter,{i:p.i,t,x:W/2,y:GY,vx:0,vy:0,r:14,fx:t?-1:1,fy:0,cd:0,gk:false,out:false,hide:false,idle:false});
 for(const q of players){stay(q);q.leaving=false;}
 Object.assign(keeper,{x:GX[d]+(d?-11:11),y:GY,vx:0,vy:0,hide:false,hold:0});
 ball={x:p.x,y:p.y,vx:0,vy:0,r:6,owner:p,last:p};
 shot={t,p,keeper,nerve,wait:1.6,from:75+Math.random()*110,side:(Math.random()-.5)*150,after:0,taken:false};
 state='shot';msg=text;note=1.8;cornerNext=null;
}
// your chosen five shoot in their order; a side without one sends its best hands
function shooters(t){
 const all=lineups[t].filter(p=>!p.gk).map((p,i)=>({...p,i:i%5})),five=(specials[t]?.so||[]).map(i=>all[i]).filter(Boolean);
 return five.length?five:all.sort((a,b)=>penSkill(b)-penSkill(a));
}
function nextShootout(){
 const t=shootout.turn,list=shooters(t),p=list[shootout.tries[t]%list.length];
 setup(t);startShot(t,p,'Penalty shots: '+p.name);
}
// the goal whose corner the next face-off is taken at, after a penalty shot that did not score
let cornerNext=null;
// the face-off at one of the two corner marks by goal g
function cornerFaceoff(g){
 const low=ball.y>GY||ball.y===GY&&Math.random()<.5,at={x:GX[g],y:low?H-M-CORNER:M+CORNER};
 setup(0);
 const s=g?-1:1,side=low?1:-1;
 // where the others wait: how far out from the goal line and how far from the middle
 const spots={true:[[110,60],[200,150],[80,-70],[260,-20],[180,30]],false:[[150,100],[100,-10],[270,90],[340,-70],[220,0]]};
 for(let t=0;t<2;t++){
  const mine=active().filter(p=>p.t===t&&!p.gk).sort((a,b)=>dist(a,ball)-dist(b,ball));
  mine.forEach((p,k)=>{
   const spot=k?spots[t===g][(k-1)%5]:null;
   Object.assign(p,spot?{x:GX[g]+s*spot[0],y:GY+side*spot[1]}:{x:at.x+(t?22:-22),y:at.y},{vx:0,vy:0,fx:t?-1:1,fy:0});
  });
 }
 Object.assign(ball,{x:at.x,y:at.y});
 faceoff();
}
// a penalty shot the referees do not allow
function disallowShot(why,overHip){
 const{t,p}=shot;ball.owner=null;keeperCalm();
 log(t,'Penalty shot disallowed: '+p.name);
 if(shootout){
  shootout.tries[t]++;shootout.turn=1-t;shootout.list.push({t,name:p.name,scored:false});
  msg='Disallowed: '+why;
 }else{
  tally.ps[t][1]++;cornerNext=1-t;msg='Disallowed: '+why;
  if(overHip&&p.i<5&&boxed(t)<2){penalise(t,p.i,p.name);msg='2 minutes: high stick by '+p.name;}
 }
 shot=null;note=0;state='after';wait=1.8;
}
const keeperCalm=()=>{if(shot)shot.keeper.bite=null;};
function endShot(scored){
 const{t,p}=shot;ball.owner=null;
 if(shootout){
  shootout.tries[t]++;if(scored)shootout.goals[t]++;shootout.turn=1-t;shootout.list.push({t,name:p.name,scored});
  log(t,(scored?'Scores: ':'Misses: ')+p.name);
  msg=`${scored?'Scored':'Missed'} · ${shootout.goals[0]}–${shootout.goals[1]}`;
 }else{
  tally.ps[t][1]++;
  if(scored){tally.ps[t][0]++;ball.last=p;ball.prev=null;touched(p);shot=null;goal(t);msg='Penalty shot goal! '+p.name;return;}
  log(1-t,'Penalty shot stopped');msg='No goal from the penalty shot';cornerNext=1-t;
 }
 shot=null;note=0;state='after';wait=1.4;
}
function afterShot(){
 if(!shootout){
  const g=cornerNext;cornerNext=null;
  if(g===null){setup(0);faceoff();}else cornerFaceoff(g);
  return;
 }
 const{tries,goals}=shootout,left=t=>Math.max(0,ot.shots-tries[t]),level=tries[0]===tries[1];
 let winner=null;
 if(goals[0]>goals[1]+left(1))winner=0;else if(goals[1]>goals[0]+left(0))winner=1;
 // after the set number each it is shot for shot
 else if(level&&tries[0]>=ot.shots&&goals[0]!==goals[1])winner=goals[0]>goals[1]?0:1;
 if(winner===null&&tries[0]+tries[1]>60)winner=rnd(2);
 if(winner===null)return nextShootout();
 score[winner]++;state='over';msg=names[winner]+' win on penalty shots';
}
// a hard ball hitting the boards can fly over them
function overBoards(){
 const nx=clamp(ball.x,M+RC,W-M-RC),ny=clamp(ball.y,M+RC,H-M-RC),dx=ball.x-nx,dy=ball.y-ny,d=Math.hypot(dx,dy);
 if(d<=RC-ball.r||(ball.h||0)<BOARD_EDGE)return false;
 return ball.vx*dx+ball.vy*dy>0;
}
// a ball this high catches the top of the boards or clears them; anything lower bounces back
const BOARD_EDGE=.48,CORNER=36;
// out of play: a free hit, from where it left, for the team that did not touch it last
function ballOut(){
 const t=1-ball.touch,x=ball.x,y=ball.y;
 // the free hit is taken just inside the boards
 const nx=clamp(x,M+RC,W-M-RC),ny=clamp(y,M+RC,H-M-RC),d=Math.hypot(x-nx,y-ny)||1,in_=RC-32;
 flight={t,x:nx+(x-nx)/d*in_,y:ny+(y-ny)/d*in_,age:0};
 // behind a goal line the game restarts from the nearer corner mark
 const behind=x<GX[0]?0:x>GX[1]?1:-1;
 if(behind>=0){flight.x=GX[behind];flight.y=y<GY?M+CORNER:H-M-CORNER;}
 if(dl&&dl.hit)return callDelayed();
 if(adv&&ball.shot===adv.t)adv=null;
 ball.owner=null;ball.last=ball.prev=null;ball.shot=null;
 state='out';wait=1.6;msg='Ball out: free hit for '+names[t];note=2.4;
 if(dl){
  const d=dl;Object.assign(flight,toBoards(flight.x,flight.y));if(behind>=0){flight.x=GX[behind];flight.y=y<GY?M+CORNER:H-M-CORNER;}
  serve();flight.t=d.off;msg=penaltyMessage(d)+'. Ball out: free hit for '+names[d.off];
 }
 if(adv){flight.t=adv.t;flight.x=adv.x;flight.y=adv.y;msg='No advantage: free hit for '+names[adv.t];adv=null;}
}
// the ball carries on over the boards, then is brought back for the free hit
function updateOut(dt){
 wait-=dt;flight.age+=dt;
 if(flight.age<.5){ball.x+=ball.vx*dt*.4;ball.y+=ball.vy*dt*.4;ball.h=Math.max(.7,Math.sin(flight.age/.5*Math.PI*.8)*2.2);}
 if(wait>0)return;
 const{t,x,y}=flight;flight=null;
 // a break in play: players whose even penalty has run out may come back
 stoppage();dress();
 Object.assign(ball,{x,y,vx:0,vy:0,h:0});
 const taker=active().filter(p=>p.t===t&&!p.gk).sort((a,b)=>dist(a,ball)-dist(b,ball))[0];
 if(taker){
  Object.assign(taker,{x,y,vx:0,vy:0,cd:0});
  for(const q of active()) if(q.t!==t&&!q.gk)q.cd=Math.max(q.cd,.6);
  startFree(t,taker);
  // the clock stands until the side has played the ball back into the game
  outHit=taker;
 }
 state='play';
}
// possession changes hands; a teammate who had the ball just before is remembered for the assist
function take(p){
 ball.sure=null;
 if(ball.last!==p)ball.prev=ball.last&&ball.last.t===p.t?ball.last:null;
 ball.owner=ball.last=p;ball.touch=p.t;touched(p);ball.passed=null;ball.h=ball.vh=0;ball.beat=false;ball.thrown=null;
}
// the statistics as they stood at each whistle that ended a period
let marks=[];
function markPeriod(){marks.push({tally:JSON.parse(JSON.stringify(tally)),events:events.length,assists:assists.length,score:[...score],played});}
// a copy, as the player on that spot changes with the lines
function touched(p,deflects){
 if(dl&&p.t===dl.off&&!dl.hit)dl.hit={x:ball.x,y:ball.y};
 const was=ball.by,wasIn=!!deflects&&!!was&&(was.t!==p.t?headingIn(p.t):was.wasIn);
 ball.by={t:p.t,gk:p.gk,name:p.name,wasIn};
}
// would the ball, left alone, have gone into the goal of side d: between the posts and under the bar
function headingIn(d){
 const time=(GX[d]-ball.x)/ball.vx;
 if(!(time>0&&time<3))return false;
 const z=(ball.h||0)+(ball.vh||0)*time-GRAVITY*time*time/2;
 return Math.abs(ball.y+ball.vy*time-GY)<GW-NET_R&&z<=BAR;
}
function goal(t){
 adv=null;
 // had the offenders a penalty running already?
 const already=!!dl&&boxed(dl.off)>boxed(dl.t);
 // a counted shot that went in was on goal
 if(state==='play'&&ball.shot===t)tally.on[t]++;
 // no goal while a teammate of the scorer stands in the small area
 const inside=state==='play'&&active().find(q=>q.t===t&&!q.gk&&inArea(q,1-t));
 if(inside){
  tally.fouls[t]++;log(t,'Goal overruled: '+inside.name);
  msg='No goal: '+inside.name+' was in the goalie area';note=2.2;
  freeFrom(1-t,areaCorner(1-t,inside.y));return;
 }
 note=0;score[t]++;state='goal';wait=.6;tally.goals[t][period-1]++;
 // an own goal: a defender put it in. Not if the shot was going in anyway, or a goalkeeper only parried it
 const who=ball.last,by=ball.by,og=!!by&&by.t!==t&&!by.wasIn&&!(by.gk&&who&&who.t===t);
 const scorer=og?by.name:who&&who.t===t?who.name:names[t];ball.kick=1-t;
 const helper=!og&&who&&who.t===t&&ball.prev&&ball.prev.t===t&&ball.prev.name!==who.name?ball.prev.name:null;
 msg=(og?'Own goal! ':'Goal! ')+scorer+(helper?' ('+helper+')':'');
 // a power-play goal ends the other side's oldest penalty; of a 2+2 it ends only one half:
 // with more than 2 minutes left the second half starts, otherwise the player comes back
 // how the sides stood when it went in, before any penalty ends
 const man=boxed(1-t)>boxed(t)?'PP':boxed(t)>boxed(1-t)?'SH':null;
 const n=penalties.findIndex(x=>x.t===1-t&&!x.even);
 if(n>=0&&boxed(1-t)>boxed(t)){tally.pp[t]++;const x=penalties[n];if(x.left>PENALTY)x.left=PENALTY;else penalties.splice(n,1);}
 log(t,'Goal: '+scorer);
 if(man)events[events.length-1].man=man;
 if(og)events[events.length-1].og=true;
 // a goal by the side fouled wipes out the waiting penalty (one half of a 2+2), unless one
 // was running already; any other goal leaves it to be served
 if(dl){
  if(t!==dl.t||already)serve();
  else if(dl.big)serve(PENALTY,false);
  else{log(dl.off,'Penalty waved off: '+dl.name);if(!dl.kept)pullGoalie(dl.t,false);dl=null;}
  msg=(og?'Own goal! ':'Goal! ')+scorer+(helper?' ('+helper+')':'');
 }
 startParty(t,scorer);
 if(helper){events[events.length-1].assist=helper;assists.push({t,name:helper});}
}
// fresh lines come on every few seconds, taking over where the others were
function changeLines(){
 // the clock turns the lines over, and so does every goal
 const next=shiftNow()%3,own=myLines(shiftNow());
 if(next===line&&own[0]===mine[0]&&own[1]===mine[1])return;
 line=next;mine=own;dress();
}
function endPeriod(){
 serve();adv=null;
 markPeriod();
 time=0;
 if(period<3){state='break';wait=2.5;msg='End of period '+period;return;}
 // a drawn game that needs a winner goes to overtime, then penalty shots
 if(!knockout||behindBy()!==0){state='over';msg='Full time';return;}
 if(period===3&&ot.len){state='break';wait=2.5;msg='Overtime: next goal wins';return;}
 if(!ot.shots){state='break';wait=2.5;msg='Another overtime: next goal wins';return;}
 shootout={tries:[0,0],goals:[0,0],turn:0,list:[]};penalties=[];pulled=[false,false];state='break';wait=2.5;msg='Penalty shots';
}
// a goal, or the whole evening, being celebrated
const partying=()=>state==='goal'||state==='party'||state==='over'&&party?.type==='fans';
function update(dt){
 if(state==='party'){celebrate(dt);if(party.t>=party.end)state='over';return;}
 // they go on jumping behind the statistics
 if(state==='over'){if(party?.type==='fans')celebrate(dt);return;}
 if(state==='goal'){
  celebrate(dt);
  inNet(dt);
  // the face-off waits for the celebration to finish
  if(!party||party.t>=party.end)wait-=dt;
  if(wait<=0){party=null;if(overtime){state='over';msg=names[1-ball.kick]+' win in overtime';return;}setup(ball.kick);faceoff();}
  return;
 }
 if(state==='timeout')return updateTimeout(dt);
 // the other side calls its timeout when it is behind late in the match
 if(period===3&&!shootout&&time*CLOCK<=300&&behindBy()>0&&behindBy()<=3)callTimeout(1);
 if(coached&&period===3&&!shootout&&time*CLOCK<=300&&behindBy()<0&&behindBy()>=-3)callTimeout(0);
 const asking=timeOuts.findIndex(x=>x.asked);
 if(asking>=0&&!shootout&&(state==='halt'||state==='out'||state==='faceoff'||state==='play'&&freeHit&&ball.owner===freeHit))return startTimeout(asking);
 if(state==='break'){
  wait-=dt;
  if(wait<=0){
   if(shootout)return nextShootout();
   period=Math.min(4,period+1);time=period<4?PERIOD:ot.len;if(period===4)overtime=overtime||.001;
   setup((period-1)%2);faceoff();
  }
  return;
 }
 if(state==='play'||state==='halt')hopBoards(dt);
 if(state==='halt'){wait-=dt;if(note>0){note-=dt;if(note<=0)msg='';}clearOut(dt);if(wait<=0)state='play';return;}
 if(state==='faceoff'){wait-=dt;if(wait<=0)drawBall();return;}
 if(state==='out')return updateOut(dt);
 if(state==='after'){wait-=dt;if(wait<=0)afterShot();return;}
 if(note>0){note-=dt;if(note<=0)msg='';}
 if(state==='shot')return updateShot(dt);
 if(state!=='play')return;
 if(dl&&dl.hit)return callDelayed();
 if(adv&&advantage(dt))return;
 const stopped=outHit&&freeHit===outHit&&ball.owner===outHit;
 if(!stopped)outHit=null;
 const tick=stopped?0:dt;
 time-=tick;played+=dt;
 if(period===4){
  overtime+=tick;
  if(time<=0)return endPeriod();
  if(overtime>1800){score[rnd(2)]++;state='over';return;}
 }else if(time<=0)return endPeriod();
 // the computer pulls its goalkeeper when it is behind near the end
 const behind=behindBy(),late=period===3&&time*CLOCK<120;
 if(late&&behind>0&&behind<3){if(!pulled[1])pullGoalie(1,true);}else if(pulled[1]&&!(dl&&dl.t===1))pullGoalie(1,false);
 if(coached){if(late&&behind<0&&behind>-3){if(!pulled[0])pullGoalie(0,true);}else if(pulled[0]&&!(dl&&dl.t===0))pullGoalie(0,false);}
 for(const n of [...penalties]){
  n.left=Math.max(0,n.left-tick);
  if(n.left<=0&&!n.even){penalties.splice(penalties.indexOf(n),1);const p=players[n.t*6+n.slot];p.out=false;p.y=M+20;p.cd=.5;dress();}
 }
 for(const p of [...players])if(p.leaving&&!p.hop&&Math.hypot(p.x-benchSpot(p),p.y-M-p.r)<34)changeOver(p);
 if(state==='play'&&areaCheck(dt))return;
 if(freeHit&&ball.owner!==freeHit)freeHit=null;
 if(!freeHit)changeLines();
 sendChanges();
 notice();
 const o=ball.owner;
 if(o)tally.poss[o.t]+=dt;
 const on=active(),room=roomFor(),before=room?on.map(p=>dist(p,room)):null;
 for(const p of on){
  p.cd-=dt;if(p.swing>0)p.swing-=dt;if(p.kick>0)p.kick-=dt;
  stretch(p,dt);
  if(ball.owner!==p){p.guard=false;p.side=0;p.reach=21;}
  // still reading the play: carry on as before for a moment
  // nobody hesitates when he has to get out of the way
  if(p.react>0&&ball.owner!==p&&!(room&&p.t!==room.t))p.react-=dt;else ai(p,dt);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  faceRun(p,dt);
 }
 for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){
  const a=on[i],b=on[j],d=dist(a,b)||1,over=a.r+b.r-d;
  // the man standing over a free hit is not pushed off it
  if(over>0){const x=(b.x-a.x)/d*over/2,y=(b.y-a.y)/d*over/2,w=a===freeHit?0:b===freeHit?2:1;a.x-=x*w;a.y-=y*w;b.x+=x*(2-w);b.y+=y*(2-w);}
 }
 for(const p of on){boards(p,0);cage(p,0);cage(p,1);if(!p.gk)keepOut(p);}
 if(room&&ball.owner===room)on.forEach((p,i)=>keepAway(p,room,before[i]));
 const own=ball.owner;
 if(own){
  carry(own);
  // tackle: an opponent's stick reaching the ball can steal it
  for(const p of on){
   if(p.t===own.t||own.gk||own===freeHit||p.cd>0)continue;
   const reach=p.one>0?REACH_ON:16;
   if(Math.hypot(p.x+p.fx*reach-ball.x,p.y+p.fy*reach-ball.y)>=15)continue;
   // from the far side of his body the ball is hard to get at; one hand is weaker than two
   const hidden=(p.x-own.x)*(ball.x-own.x)+(p.y-own.y)*(ball.y-own.y)<0;
   if(Math.random()>=dt*keen(p.t)*(.8+p.def/30)*(1.4-own.ctl/125)*(hidden?.15+(100-own.ctl)/300:.95)*(p.one>0?.6:1))continue;
   // careless tackles give away a free hit
   if(Math.random()<(100-p.dis)/300){foul(p,own);break;}
   own.cd=.6;take(p);break;
  }
  return;
 }
 looseBall(dt,on);
}
// would the ball lie inside the boards with the stick held at this angle?
function rinkRoom(p,a){
 const x=p.x+Math.cos(a)*21,y=p.y+Math.sin(a)*21;
 return Math.hypot(x-clamp(x,M+RC,W-M-RC),y-clamp(y,M+RC,H-M-RC))<=RC-ball.r-3;
}
// a free hit close enough to score from: defenders put their bodies between the ball and the goal
// 3 metres to the wall's sticks, so the bodies stand a stick's reach further back
const WALL_GAP=KEEPER_SPACE+33,CLOSEST_HIT=165;
function setWall(taker,x,y){
 for(const q of players)q.wall=null;
 const d=1-taker.t,dir=taker.t?-1:1,gx=GX[d],front=(gx-x)*dir,far=Math.hypot(gx-x,GY-y);
 if(front<20||far>270)return;
 const ux=(gx-x)/far,uy=(GY-y)/far,cx=x+ux*WALL_GAP,cy=y+uy*WALL_GAP,n=far<200?3:2;
 const men=active().filter(q=>q.t===d&&!q.gk&&!q.leaving).sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)).slice(0,n);
 // side by side across the line to goal, each taking the place on his own side
 men.sort((a,b)=>((a.y-cy)*ux-(a.x-cx)*uy)-((b.y-cy)*ux-(b.x-cx)*uy)).forEach((q,k)=>{
  const s=(k-(men.length-1)/2)*29;q.wall={h:taker,x:cx-uy*s,y:cy+ux*s};q.stays=false;
 });
}
const wallReady=h=>active().every(q=>!q.wall||q.wall.h!==h||Math.hypot(q.x-q.wall.x,q.y-q.wall.y)<10);
function carry(own){
 // where the blade is, as an angle from the way the body faces
 let want=0;
 const near=own.gk||own===freeHit?null:shielding(own);
 if(own===freeHit)own.guard=false;
 if(near){
  const heading=Math.atan2(own.fy,own.fx),away=Math.atan2(own.y-near.y,own.x-near.x),turn=Math.atan2(Math.sin(away-heading),Math.cos(away-heading));
  want=clamp(turn,-1.9,1.9);
 }
 // good ball control moves it across quicker; in a deke the ball goes where he leans, and fast
 const deke=own.deke&&played-own.deke.start<1.3?own.deke:null;
 if(deke){const dir=own.t?-1:1;want=deke.lean*(deke.wide?1.35:.9)*dir;}
 // one hand on the stick takes the ball further from him
 const reach=own.reach||21;
 own.reach=reach+clamp((deke?.wide?DEKE_REACH:21)-reach,-2.5,2.5);
 own.side=(own.side||0)+clamp(want-(own.side||0),-1,1)*Math.min(1,(deke?11:3+own.ctl/14)/60);
 const heading=Math.atan2(own.fy,own.fx);
 let at=heading+own.side;
 // by the boards the blade cannot go through them: it comes round to run along them
 if(!rinkRoom(own,at)){
  const first=own.side<0?-1:1;
  turn:for(let k=1;k<=24;k++)for(const s of[first,-first])if(rinkRoom(own,at+s*k*.13)){at+=s*k*.13;own.side=Math.atan2(Math.sin(at-heading),Math.cos(at-heading));break turn;}
 }
 ball.x=own.x+Math.cos(at)*own.reach;ball.y=own.y+Math.sin(at)*own.reach;ball.vx=own.vx;ball.vy=own.vy;
 boards(ball,0);netBall(own.x,own.y);
}
// the small area belongs to the goalkeeper; in the big one he may use his hands
const AREA={deep:24,half:30},CREASE={back:16,deep:81,half:61};
// is he standing in the small area in front of goal g
const inArea=(p,g)=>{const front=(p.x-GX[g])*(g?-1:1);return front>=0&&front<AREA.deep&&Math.abs(p.y-GY)<AREA.half;};
// whoever takes a free hit, or a goalkeeper with the ball, keeps 3 metres of room
const roomFor=()=>ball.owner&&(ball.owner.gk||ball.owner===freeHit)?ball.owner:null;
// once outside, an opponent stays outside: he stops at the edge of the circle
function keepAway(p,h,was){
 if(!h||p.t===h.t||p.gk||p.stays||was<KEEPER_SPACE)return;
 const d=dist(p,h);if(d>=KEEPER_SPACE||!d)return;
 p.x=h.x+(p.x-h.x)/d*KEEPER_SPACE;p.y=h.y+(p.y-h.y)/d*KEEPER_SPACE;p.vx*=.3;p.vy*=.3;
}
// while play is stopped for a free hit, the other side already backs away
function clearOut(dt){
 const h=roomFor();if(!h)return;
 for(const p of active()){
  if(p.t===h.t||p.gk)continue;
  const d=dist(p,h)||1;
  if(d<KEEPER_SPACE+20||p.wall&&p.wall.h===h){p.react=0;ai(p,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;faceRun(p,dt);boards(p,0);cage(p,0);cage(p,1);keepOut(p);}
  else p.vx=p.vy=0;
 }
}
function keepOut(p){
 // out of the area again, he is careful once more
 if(p.strays&&!inArea(p,0)&&!inArea(p,1)&&played-p.tried>1)p.strays=false;
 if(p.strays)return;
 for(let t=0;t<2;t++){
  const d=t?-1:1,front=(p.x-GX[t])*d,side=p.y-GY,deep=AREA.deep+6,half=AREA.half+6;
  if(front<0||front>=deep||Math.abs(side)>=half)continue;
  // now and then a player, more often an undisciplined one, steps in where only the goalkeeper may
  if(state==='play'&&played-(p.tried??-99)>3){p.tried=played;if(Math.random()<.04+(100-p.dis)/2000){p.strays=true;p.within=0;return;}}
  // out by the shortest way
  if(deep-front<half-Math.abs(side)){p.x=GX[t]+d*deep;if(p.vx*d<0)p.vx=0;}
  else{p.y=GY+(side<0?-half:half);p.vy=0;}
 }
}
// part of the goalkeeper's body is in his big area
// play stops and a skater of team t takes a free hit from the spot
// "exact": the ball stays on the spot even close to the boards (at.out points to them)
function freeFrom(t,at,exact){
 serve();adv=null;stoppage();dress();
 for(const q of players){q.strays=false;q.within=0;}
 Object.assign(ball,{x:at.x,y:at.y,vx:0,vy:0,h:0,vh:0,shot:null,owner:null,last:null,prev:null});
 const taker=active().filter(q=>q.t===t&&!q.gk&&!q.leaving).sort((a,b)=>dist(a,at)-dist(b,at))[0];
 if(!taker){freeHit=null;return;}
 Object.assign(taker,{x:at.x,y:at.y});boards(taker,0);cage(taker,0);cage(taker,1);
 startFree(t,taker,exact?at:null);carry(taker);state='play';halt();
}
// the two corners of the bigger goalie area that face up the rink
const areaCorner=(g,y)=>({x:GX[g]+(g?-1:1)*CREASE.deep,y:GY+(y<GY?-CREASE.half:CREASE.half)});
// a skater stayed in the small area: the other side restarts from the nearer corner of the rink
function areaFault(p,g){
 tally.fouls[p.t]++;log(p.t,'Foul by '+p.name);adv=null;
 const at={x:GX[g],y:p.y<GY?M+CORNER:H-M-CORNER},o=ball.owner;
 if(!dl&&o&&!o.gk&&o.t!==p.t&&worthAdvantage(o,p)){
  // he is not called for the same visit twice
  p.within=-60;callAdvantage(1-p.t,at,'Advantage: '+p.name+' stepped into the goalie area');return false;
 }
 msg='Free hit: '+p.name+' stepped into the goalie area';note=1.8;
 freeFrom(1-p.t,at);return true;
}
function areaCheck(dt){
 for(const p of active()){
  if(p.gk||!p.strays)continue;
  const g=inArea(p,0)?0:inArea(p,1)?1:-1;
  if(g<0){p.within=0;continue;}
  p.within=(p.within||0)+dt;
  // the referee needs a moment to see it, unless the player plays the ball from in there
  if((p.within>.6||ball.owner===p)&&areaFault(p,g))return true;
 }
 return false;
}
// a ball a teammate has passed to his own goalkeeper: he may play it with body and legs only
const backpass=k=>ball.passed===k.t&&ball.touch===k.t&&!!ball.last&&ball.last.t===k.t&&!ball.last.gk;
// he sends it on with his foot, to a free teammate or else up and away to the side
function legPlay(k){
 const dir=k.t?-1:1,q=bestMate(k),to=q&&!q.blocked?q.q:{x:k.x+dir*260,y:k.y<GY?M+60:H-M-60};
 release(k,to.x-k.x,to.y-k.y,clamp(dist(k,to)*1.6+160,300,520));
 ball.last=k;ball.prev=null;ball.passed=k.t;k.cd=.6;k.save={side:(to.y-k.y)*k.fx<0?-1:1,high:false,left:.35};
}
// now and then, more often for a weak or careless one, he forgets and grabs it
function handsFault(k){
 tally.fouls[k.t]++;log(k.t,'Foul by '+k.name);
 msg='Free hit: '+k.name+' touched a pass from a teammate with his hands';note=2.2;
 freeFrom(1-k.t,areaCorner(k.t,ball.y));
}
// clean through: past halfway with no opposing outfield player left between him and the goal
function breakaway(p){
 const dir=p.t?-1:1,front=(GX[1-p.t]-p.x)*dir;
 return (p.x-W/2)*dir>0&&front>40&&front<340&&!active().some(q=>q.t!==p.t&&!q.gk&&((q.x-p.x)*dir>-15||dist(q,p)<55));
}
// no looking round for anyone: straight at goal, and finish it himself
function finishAlone(p,dt,sp){
 const dir=p.t?-1:1,tx=GX[1-p.t],front=(tx-p.x)*dir,net=players[(1-p.t)*6+5];
 const ax=tx-dir*75-p.x,ay=GY+(p.y-GY)*.3-p.y,d=Math.hypot(ax,ay)||1;
 steer(p,ax/d,ay/d,sp*(.95+p.ctl/900),dt);
 const close=front<165||net&&net.gk&&dist(p,net)<100;
 if(close&&Math.abs(p.y-GY)<170&&(front<120||Math.random()<dt*7)){p.fx=dir;p.fy=0;shoot(p,.55+Math.random()*.4);}
 // driven wide of the goal, he cuts back in before shooting
}
// the goalkeeper has come out at the man with the ball. A deke is made with the stick, the body
// moving only a little: he shows the ball on one side, then sweeps it across with one hand on the
// stick, far out from his body, and finishes past the goalkeeper from there
const FAKE_TIME=.26,PULL_TIME=.28,DEKE_REACH=40;
function beatKeeper(p,dt,sp){
 const net=players[(1-p.t)*6+5],dir=p.t?-1:1,line=GX[1-p.t];
 if(p.deke&&played>p.deke.start+1.3)p.deke=null;
 const out=net&&net.gk?(line-net.x)*dir:0,front=(line-p.x)*dir;
 if(!p.deke){
  if(p.dekeRest>played||out<48||front<30||front>240||dist(p,net)>82||Math.abs(p.y-GY)>150)return false;
  if(Math.random()<.55){p.dekeRest=played+3;return false;}
  const side=Math.sign(p.y-net.y)||(Math.random()<.5?1:-1);
  // good hands hold the ball out there longer, to get it past him
  p.dekeRest=played+12;
  p.deke={side,round:Math.random()<.25+p.ctl/160,start:played,lean:-side,bitten:false,y:p.y};
 }
 const d=p.deke,{side,round}=d,t=played-d.start;
 // he keeps to his line at an easy pace; only a small step goes with the stick
 const head=(y,pace)=>{const dx=dir*60,dy=y-p.y,l=Math.hypot(dx,dy)||1;steer(p,dx/l,dy/l,pace,dt);};
 if(t<FAKE_TIME&&front>24){
  d.lean=-side;head(d.y-side*8,sp*.6);
  // the goalkeeper moves to cover what he is shown; the better he reads the game, the less
  if(!d.bitten&&t>.1){
   d.bitten=true;
   if(Math.random()<.25+(p.ctl+p.int-net.gkp*2)/300){net.bite={y:-side*GW*.7,until:played+.42};net.save={side:-side*net.fx||1,reach:.55,high:false,left:.32};}
  }
  return true;
 }
 d.lean=side;d.wide=true;
 const clear=(ball.y-net.y)*side>=30;
 if(front>18&&(t<FAKE_TIME+PULL_TIME||round&&!clear&&t<.85)){head(d.y+side*14,sp*.55);return true;}
 // the shot leaves from where the stick has taken the ball
 const at={x:p.x,y:p.y};
 p.deke=null;p.fx=dir;p.fy=0;p.aim=side;p.x=ball.x-dir*8;p.y=ball.y;
 shoot(p,.55+Math.random()*.35);
 p.x=at.x;p.y=at.y;
 return true;
}
function footStop(p,speed){
 const d=dist(p,ball)||1,ux=(ball.x-p.x)/d,uy=(ball.y-p.y)/d;
 ball.touch=p.t;touched(p,true);ball.x=p.x+ux*(p.r+ball.r+3);ball.y=p.y+uy*(p.r+ball.r+3);
 p.kick=.28;p.cd=.14;
 // good ball control pushes it forward to the blade; a clumsy touch lets it run off
 if(Math.random()<.35+p.ctl/160){ball.vx=p.vx+p.fx*70+ux*10;ball.vy=p.vy+p.fy*70+uy*10;}
 else{ball.vx=ux*speed*.3;ball.vy=uy*speed*.3;}
}
function mayCatch(k){
 const front=(k.x-GX[k.t])*(k.t?-1:1);
 return front>-CREASE.back-k.r&&front<CREASE.deep+k.r&&Math.abs(k.y-GY)<CREASE.half+k.r;
}
function looseBall(dt,on){
 for(let step=0;step<4;step++){
  const h=dt/4,px=ball.x,py=ball.y,was=ball.h||0;
  ball.x+=ball.vx*h;ball.y+=ball.vy*h;
  const fault=fly(h);
  if(fault!==undefined){throwFault(1-fault);return;}
  onRoof(was);
  offPost(px,py);
  const z=ball.h||0;
  for(let t=0;t<2;t++){
   const crossed=t?px<=GX[1]&&ball.x>GX[1]:px>=GX[0]&&ball.x<GX[0];
   // judged where it went over the line, not where the step ended
   const over=crossed?py+(ball.y-py)*(GX[t]-px)/(ball.x-px):0;
   if(crossed&&Math.abs(over-GY)<GW-NET_R&&z<BAR+.1){
    // just over the line of the bar it comes back off the woodwork
    if(z>BAR){
     // where on the tube it struck decides whether it glances on over or comes back out
     if(z>BAR+.065){ball.vx*=.5;ball.vy*=.8;ball.vh=1.6+Math.random();ball.h=BAR+.12;}
     else{ball.x=px;ball.y=py;ball.vx*=-STEEL*.85;ball.vy*=.85;ball.vh=(z-BAR-.03)*40+(ball.vh||0)*.3;}
     ball.shot=null;msg='Off the crossbar!';note=1.2;continue;
    }
    // it ends up in the netting
    ball.x=GX[t]+(t?2:-2);ball.y=clamp(ball.y,GY-GW+3,GY+GW-3);ball.vx*=.6;ball.vy*=.6;
    const barDown=z>BAR-.14;
    if(shot)endShot(1-t===shot.t);else{goal(1-t);if(barDown)msg='Off the bar and in! '+msg.replace('Goal! ','');}
    return;
   }
  }
  netBall(px,py,true);
  const rolledX=ball.x,rolledY=ball.y;
  if(!shot&&overBoards())return ballOut();
  boards(ball,.7);
  for(const p of on){
   const d=dist(p,ball)||1,speed=Math.hypot(ball.vx,ball.vy);
   // defenders throw themselves in the way of shots
   if(!p.gk&&!shot&&z<1.3&&ball.shot===1-p.t&&d<p.r+ball.r+4){
    ball.shot=null;
    if(Math.random()<BLOCK*(.5+p.def/140)){const ux=(ball.x-p.x)/d,uy=(ball.y-p.y)/d;ball.touch=p.t;touched(p,true);ball.vx=ux*speed*.35;ball.vy=uy*speed*.35;ball.x=p.x+ux*(p.r+9);ball.y=p.y+uy*(p.r+9);tally.blocks[p.t]++;tally.blocked[1-p.t]++;continue;}
   }
   // (not the ball he has just played himself)
   if(p.gk&&Math.hypot(ball.x-p.x,(ball.y-p.y)/(GS*KEEPER_COVER*(shot?1.4:1)))<REACH+p.gkp/20+ball.r&&z<1.75&&!ball.beat&&!(p.cd>0&&ball.last===p)){
    // which hand or leg went to it, for the picture
    const lat=-(ball.x-p.x)*p.fy+(ball.y-p.y)*p.fx;p.save={side:lat<0?-1:1,reach:Math.max(p.save?.reach||0,clamp(Math.abs(lat)/24,.2,1)),high:z>.55||!!p.save?.high,jump:!!p.save?.jump,left:.55};p.leap=null;ball.thrown=null;
    if(ball.shot===1-p.t){ball.shot=null;if(!shootout)tally.saves[p.t]++;if(!shot)tally.on[1-p.t]++;log(p.t,'Save by '+p.name);}
    if(backpass(p)){
     if(mayCatch(p)&&Math.random()<.02+(100-p.int)/900+(100-p.dis)/1500)return handsFault(p);
     legPlay(p);continue;
    }
    if(speed<250+p.gkp*2.5&&mayCatch(p)){take(p);p.cd=0;return;}
    const ux=(ball.x-p.x)/d,uy=(ball.y-p.y)/d;ball.touch=p.t;touched(p,true);ball.vx=ux*speed*.5;ball.vy=uy*speed*.5;ball.x=p.x+ux*(p.r+9);ball.y=p.y+uy*(p.r+9);
   }else if(!p.gk&&!shot&&z<.5&&p.cd<=0&&d<23+p.ctl/14+(p.one>0?REACH_ON-16:0)&&speed<400+p.ctl*2.5+(p===ball.sure?120:0)){
    // the stick takes a moving ball only in front of the body; one coming at him
    // from the side or behind hits him, and he has to help himself with his foot
    if(speed>110&&p!==ball.sure&&((ball.x-p.x)*p.fx+(ball.y-p.y)*p.fy)/d<.3){
     if(d<p.r+ball.r+2)footStop(p,speed);
     continue;
    }
    const fed=ball.passed===p.t&&ball.last!==p;take(p);if(fed)oneTimer(p);return;
   }else if(!p.gk&&!shot&&state==='play'&&z>=KNEE&&z<2.4&&p.cd<=0&&ball.last!==p&&d<32){
    // a ball in the air above the knee: the careless one still goes for it with his stick
    p.cd=.45;
    if(Math.random()<.03+(100-p.dis)/1600&&highStick(p,z))return;
   }
  }
  // whatever a body or a stick did to it, that does not take it through the cage
  if(ball.x!==rolledX||ball.y!==rolledY)netBall(rolledX,rolledY);
 }
 const f=Math.pow(.45,dt);ball.vx*=f;ball.vy*=f;
}
// A penalty shot is a duel: the taker runs in under control, the ball working on his stick, and
// then tries to send the goalkeeper the wrong way with a deke or a fake shot; now and then he
// shoots early. He may never stop or take the ball backwards
function penaltyRun(dt){
 const{p,keeper,t}=shot,dir=t?-1:1,tx=GX[1-t];
 if(!shot.move){
  const r=Math.random();
  shot.move=r<.45?'deke':r<.82?'fake':'snap';
  shot.side=Math.random()<.5?1:-1;shot.clock=0;shot.at=null;shot.bitten=false;
  shot.from=shot.move==='snap'?135+Math.random()*60:shot.move==='fake'?115+Math.random()*30:85+Math.random()*20;
  Object.assign(p,{deke:null,reach:21,side:0,guard:false,slap:false,swing:0});keeper.bite=null;
  // now and then a careless taker breaks a rule: he pulls back, or lifts the ball too high
  const slip=Math.random();
  shot.pull=slip<.008+(200-p.dis-p.ctl)/3500;shot.flick=!shot.pull&&slip>1-(.004+(100-p.dis)/5000);
  shot.back=0;shot.was=null;
 }
 // body or ball must go forward: the two of them going back at once is not allowed
 if(shot.was){
  const body=(p.x-shot.was[0])*dir<-.05,puck=(ball.x-shot.was[1])*dir<-.05;
  shot.back=body&&puck?shot.back+dt:0;
  if(shot.back>.1)return disallowShot('body and ball went back');
 }
 shot.was=[p.x,ball.x];
 if(shot.flick&&shot.at!==null&&shot.clock-shot.at>.2){
  const z=KNEE+.05+Math.random()*.9;ball.h=z;ball.vh=1;
  return disallowShot('high stick',z>HIP);
 }
 shot.clock+=dt;
 const front=(tx-p.x)*dir,{side,move}=shot,c=shot.clock;
 // forward all the way, at a pace he can still do something with the ball
 const head=(y,pace)=>{const dx=dir*90,dy=y-p.y,l=Math.hypot(dx,dy)||1;steer(p,dx/l,dy/l,pace*PACE,dt);};
 const release=()=>{
  const at={x:p.x,y:p.y};
  p.deke=null;p.slap=false;p.swing=0;p.fx=dir;p.fy=0;shot.taken=true;
  p.x=ball.x-dir*8;p.y=ball.y;shoot(p,.55+Math.random()*.4);p.x=at.x;p.y=at.y;
  // at the side the goalkeeper has left; a good taker finds the corner
  const to=shot.bitten?side:keeper.y>GY?-1:1,aim=GY+to*(GW-7.5*GS)+(Math.random()-.5)*(150-p.sho)*.36*GS;
  const v=Math.hypot(ball.vx,ball.vy),a=Math.atan2(aim-ball.y,tx-ball.x);
  ball.vx=Math.cos(a)*v;ball.vy=Math.sin(a)*v;
  if(Math.random()<(shot.bitten?.18:.02))ball.beat=true;
 };
 // does the goalkeeper take the bait? good hands sell it, a good goalkeeper waits
 const bait=drop=>{
  if(shot.asked)return;shot.asked=true;
  if(Math.random()>clamp(.35+(p.ctl+p.int-keeper.gkp*2)/250+(shot.nerve-(keeper.int-60)*.5)/250,.1,.85))return;
  shot.bitten=true;keeper.bite={y:-side*GW*.72,until:played+1};
  keeper.save={side:-side*keeper.fx||1,reach:drop?.35:.65,high:drop,left:.42};
 };
 if(shot.at===null&&(front<shot.from||front<60))shot.at=c;
 const into=shot.at===null?-1:c-shot.at;
 if(shot.pull&&into>.1){
  // he loses his way and draws back with the ball
  p.vx=-dir*95;p.vy*=.9;p.deke={lean:side*.3,start:played};
 }else if(into<0){
  // small touches from side to side on the way in
  p.deke={lean:Math.sin(c*7)*.42,start:played};
  head(GY+Math.sin(c*2.1)*34*shot.side,118+p.phy*.45);
 }else if(move==='snap'){
  head(p.y,120+p.phy*.45);release();
 }else if(move==='deke'){
  // the ball shown on one side, then swept across with one hand, far from the body
  if(into<.3){p.deke={lean:-side,start:played};head(p.y-side*24,105+p.phy*.3);if(into>.12)bait(false);}
  else{p.deke={lean:side,wide:true,start:played};head(p.y+side*26,100+p.phy*.3);if(into>.62||front<42)release();}
 }else{
  // the stick goes up as for a shot, the ball stays on it and goes to the other side
  if(into<.34){
   if(!shot.wound){shot.wound=true;p.swing=.3;p.slap=true;}
   p.deke={lean:-side*.6,start:played};head(p.y,88+p.phy*.3);if(into>.1)bait(true);
  }else{p.slap=false;p.deke={lean:side,wide:true,start:played};head(p.y+side*28,108+p.phy*.3);if(into>.66||front<42)release();}
 }
 if(shot&&!shot.taken){
  p.x+=p.vx*dt;p.y+=p.vy*dt;boards(p,0);
  p.fx=dir;p.fy=0;
  carry(p);
 }
}
function updateShot(dt){
 if(shot.wait>0){shot.wait-=dt;return;}
 const{p,keeper,t}=shot;
 if(p.swing>0)p.swing-=dt;
 keeper.cd-=dt;ai(keeper,dt);keeper.x+=keeper.vx*dt;keeper.y+=keeper.vy*dt;faceRun(keeper,dt);boards(keeper,0);
 if(!shot.taken){
  // a ball he has let go of or had taken off him ends it
  if(ball.owner!==p)return endShot(false);
  penaltyRun(dt);return;
 }
 shot.after+=dt;
 // the goalkeeper needs a moment to see where it is going
 if(shot.after>clamp(.05+(100-keeper.gkp)/1000+shot.nerve/900-(keeper.int-60)/1500,.02,.2))ball.seen=played-1||-1;
 steer(p,0,0,0,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(ball.owner===keeper){keeper.bite=null;return endShot(false);}
 looseBall(dt,[keeper]);
 // one shot only: no rebounds
 if(shot&&(shot.after>1.3||ball.owner===keeper)){keeper.bite=null;endShot(false);}
}
