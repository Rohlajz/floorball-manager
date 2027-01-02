// match engine
const $=id=>document.getElementById(id);
// a 40 by 20 metre rink: 24.3 units are one metre
const METRE=24.3,W=1000,H=514,M=14,RC=80,GY=H/2,GW=19.5,GX=[M+85,W-M-85],GD=16;
// the mouth is 160 by 115 cm as in real life; distances across it are scaled from a 100 wide goal
const GS=GW/50;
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
// [distance from own goal line, offset from the middle] for the five skaters: centre, left and right defender, left
// and right wing. A formation is named from the back: first the defenders, then the middle of the floor, then those
// who go for the ball in the other half.
const FORMATIONS={
 // two defenders back, the centre between the lines, two wings up
 '2-1-2':[[270,0],[150,-110],[150,110],[420,-150],[420,150]],
 // two defenders back, a wing in front of each, the centre on top
 '2-2-1':[[430,0],[165,-80],[165,80],[295,-125],[295,125]],
 // one defender alone at the back, the centre and the other defender in front of him, two wings up
 '1-2-2':[[300,-85],[135,0],[300,85],[440,-112],[440,112]],
 // one defender back, three across the middle, the centre on top
 '1-3-1':[[440,0],[140,0],[270,0],[290,-170],[290,170]]};
// the level each of the five plays on in his formation: 2 is the front, 1 the middle, 0 the back
const LEVELS={'2-1-2':[1,0,0,2,2],'2-2-1':[2,0,0,1,1],'1-2-2':[1,0,1,2,2],'1-3-1':[2,0,1,1,1]};
// The shapes of the special units, by number of players: distance from the own goal, then to the side (named the
// same way, from the back)
const SHAPES={'2-1-2':[[270,0],[150,-110],[150,110],[420,-150],[420,150]],'2-2-1':[[430,0],[140,-90],[140,90],[290,-170],[290,170]],
 '1-2-2':[[140,0],[260,-150],[260,150],[430,-90],[430,90]],'1-3-1':[[440,0],[140,0],[270,0],[290,-170],[290,170]],Box:[[160,-95],[160,95],[340,-95],[340,95]],Diamond:[[130,0],[250,-140],[250,140],[390,0]],
 Triangle:[[140,0],[300,-110],[300,110]],'Reverse triangle':[[170,-100],[170,100],[360,0]],
 '2-2-2':[[130,-90],[130,90],[290,-170],[290,170],[430,-80],[430,80]],'1-3-2':[[130,0],[280,-170],[280,0],[280,170],[430,-80],[430,80]]};
let specials=[null,null],kinds=[null,null],since=[0,0];
// who stands in each place: the line on turn, or a special unit while the numbers are uneven.
// Anyone serving a penalty stays out, and a teammate plays in his place.
// changes made while the ball is in play are not instant: the man on the floor has to get to
// his bench and over the boards before the next one comes on
const stay=p=>{if(p.sub)p.leaving=false;p.sub=false;p.hop=null;p.next=null;};
function dress(fresh,fly){
 const flying=fly||!fresh&&(state==='play'||state==='halt');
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
// (the shift clock starts again whenever a new line comes on at a break in play)
let shiftBase=0;
const shiftNow=()=>Math.floor((played-shiftBase)/SHIFT)+lineTurn;
// the next line comes on now and has a whole shift before it
function freshShift(){lineTurn+=Math.floor((played-shiftBase)/SHIFT)+1;shiftBase=played;}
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
  const near=active().filter(p=>p.t===t&&!p.gk).sort((a,b)=>hyp(a.x-W/2,a.y-GY)-hyp(b.x-W/2,b.y-GY))[0];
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
// (asked for thousands of times a second: the same list is given out until somebody comes or goes)
let onFloor=[];
const active=()=>{
 let n=0;
 for(const p of players){if(p.out||p.hide||p.idle||p.hop)continue;if(onFloor[n]!==p){n=-1;break;}n++;}
 if(n!==onFloor.length)onFloor=players.filter(p=>!p.out&&!p.hide&&!p.idle&&!p.hop);
 return onFloor;
};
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
// where he goes to change: his place at the bench, or, when a free hit is to be taken right in front of it, the
// nearest place along the boards that leaves the man with the ball his room
function benchAt(p){
 const x=benchSpot(p);
 if(!swapping()||p.gk)return x;
 const h=freeHit,need=p.t===h.t?46:KEEPER_SPACE+18,dy=M+p.r-h.y,w2=need*need-dy*dy;
 if(w2<=0||Math.abs(x-h.x)>=Math.sqrt(w2))return x;
 return h.x+(benchX(p.t)>=h.x?1:-1)*(Math.sqrt(w2)+4);
}
// When a change does no harm: his own goalkeeper has the ball or it is his side's free hit; his side has it
// quietly in its own half or about the middle; or the other side has it deep in its own end. Nobody leaves
// an attack, except a tired man who is standing at the back of it
function safeToChange(p){
 const t=p.t,up=(ball.x-W/2)*(t?-1:1),o=ball.owner,tired=played-(p.since??played)>8;
 if(!o)return up>230;
 if(o.t!==t)return up>(tired?190:240);
 if(o.gk||o===freeHit)return up<120;
 if(minds[t].rush)return false;
 const calm=!active().some(q=>q.t!==t&&!q.gk&&dist(q,o)<115);
 return calm&&up>-370&&up<(tired?110:60)||tired&&up>=110&&(p.x-o.x)*(t?-1:1)<-90;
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
 // at a free hit the whole line goes at once: nothing can happen to it while the hit waits
 const swap=swapping();
 if(swap){for(const p of active())if(p.next&&!p.gk&&!p.leaving&&!p.coming&&!p.hop&&p!==freeHit&&!(dl&&p.t===dl.off&&p.name===dl.name))p.leaving=p.sub=true;return;}
 for(const p of players){
  // the attack started while he was still on his way: he turns back and helps
  const o=ball.owner,attacked=o&&o.t!==p.t&&(ball.x-W/2)*(p.t?-1:1)<0;
  if(p.sub&&!p.hop&&(attacked&&hyp(p.x-benchSpot(p),p.y-M)>170||needed(p))){p.sub=p.leaving=false;p.after=played+3;}
 }
 for(const p of active()){
  if(dl&&p.t===dl.off&&p.name===dl.name)continue;
  if(!p.next||p.gk||p.leaving||p.coming||p.wall||p===ball.owner||p===freeHit||p.after>played||!safeToChange(p)||needed(p))continue;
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
  const near=active().filter(p=>p.t===t&&!p.gk&&!p.leaving).sort((a,b)=>hyp(a.x-benchX(t),a.y-M)-hyp(b.x-benchX(t),b.y-M))[0];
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
const EDGE=.1;
const power=l=>l.reduce((s,p)=>s+(p.gk?keeping(p):(p.sho+p.pas+p.ctl+p.def+p.int+p.phy)/6),0)/l.length;
let assists=[];
function sharpen(l,by){
 return l.map(p=>{const q={...p};for(const k of['sho','pas','ctl','def','int','phy',...(p.gk?GK_OWN:[])])q[k]=clamp(q[k]+by,5,99);return q;});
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
 clearMinds();
 coached=false;changeEnds=ends;
 PERIOD=minutes*60/CLOCK;
 headStart=[0,0];knockout=!!mustWin;playoffGame=!!playoff;overtime=0;period=1;
 const extra=OVERTIME[rules];ot={len:extra.minutes*60/CLOCK,size:extra.size,shots:extra.shots};
 edge=(power(home.lineup)-power(away.lineup))*EDGE;
 lineups=[sharpen(home.lineup,edge),sharpen(away.lineup,-edge)];tactics=[home.tactics,away.tactics];names=[home.name,away.name];
 specials=[home.special||null,away.special||null];kinds=[null,null];since=[0,0];
 reserves=[home.reserve||null,away.reserve||null];
 score=[0,0];period=1;time=PERIOD;played=0;line=0;lineTurn=0;shiftBase=0;freeSwap=null;mine=myLines(0);note=0;events=[];assists=[];marks=[];penalties=[];dl=null;pulled=[false,false];shootout=null;timeOuts=freshTimeouts();timeOut=null;morale=[0,0];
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
const inTimeout=()=>!!timeOut&&(state==='timeout'||state==='pause'&&paused==='timeout');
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
 const x=timeOut;if(!x){state='play';return;}
 x.elapsed+=dt;
 const back=x.elapsed>x.length-1.5,k=Math.min(1,dt*3);
 players.forEach((p,i)=>{
  if(p.out||p.idle||p.hide||p.hop)return;
  const to=back?x.spots[i]:{x:W/2+(p.t?170:-170)+(p.i%3-1)*30,y:M+28+(p.i>2?30:0)};
  p.vx=(to.x-p.x)*3;p.vy=(to.y-p.y)*3;p.x+=(to.x-p.x)*k;p.y+=(to.y-p.y)*k;
  const d=hyp(p.vx,p.vy);if(d>20){p.fx=p.vx/d;p.fy=p.vy/d;}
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
// (Math.hypot is many times slower, and this is the sum a match does most often)
function hyp(x,y){return Math.sqrt(x*x+y*y);}
const dist=(a,b)=>hyp(a.x-b.x,a.y-b.y);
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
}
function release(p,dx,dy,speed){
 ball.h=ball.vh=0;ball.sure=null;ball.to=null;ball.beat=false;ball.thrown=null;ball.dived=false;ball.struck=ball.turned=played;ball.hidden=false;ball.luck=Math.random();
 let d=hyp(dx,dy)||1;
 p.swing=.3;ball.touch=p.t;touched(p);
 // was the other goalkeeper on the move when it was struck?
 const far=players[(1-p.t)*6+5];ball.moved=far&&far.gk?clamp((Math.abs(far.vy)-25)/85,0,1):0;
 // it leaves from the blade, where he has it, for the same place; out of a goalkeeper's hands from in front of him
 const was=[ball.x,ball.y],mine=ball.owner===p&&!p.gk&&dist(p,ball)<46&&d>60;ball.owner=null;
 if(mine){dx+=p.x-ball.x;dy+=p.y-ball.y;d=hyp(dx,dy)||1;ball.x+=dx/d*4;ball.y+=dy/d*4;}
 else{ball.x=p.x+dx/d*24;ball.y=p.y+dy/d*24;}
 ball.vx=dx/d*speed;ball.vy=dy/d*speed;
 // a goalkeeper plays it from in front of his goal, and never so that it could roll into it
 if(p.gk){
  const own=GX[p.t],out=p.t?-1:1,front=Math.max(14,(ball.x-own)*out);ball.x=own+out*front;
  if(ball.vx*out<0&&Math.abs(ball.y+ball.vy*front/-(ball.vx*out)-GY)<GW+12)ball.vx=out*speed*.25;
 }
 const at={x:ball.x,y:ball.y,r:ball.r,vx:0,vy:0};boards(at,0);ball.x=at.x;ball.y=at.y;mine?netBall(...was):netBall(p.x,p.y);
 p.cd=.45;
}
// "clean": how well a ball struck first time was met, from 0 to 1
function shoot(p,power,clean=1,first=false){
 if(ball.owner!==p)return;
 const net=players[(1-p.t)*6+5],far=hyp(GX[1-p.t]-p.x,GY-p.y);
 // He goes for a corner: the one the goalkeeper leaves more room in, as far as he has an eye for it.
 // How near to it he puts the ball depends on his hands, the distance and whether he has time
 let side=Math.random()<.5?-1:1;
 if(p.aim)side=p.aim;else if(net&&net.gk&&Math.random()<.35+p.int/180)side=openSide(p,net);
 const hurried=active().some(q=>q.t!==p.t&&!q.gk&&dist(q,p)<48)||ball.passed===p.t;
 // a ball met just right first time goes harder and truer than one he had to settle
 const sweet=first&&clean>.8;
 const spread=SPREAD*(3+(100-p.sho)*.2+far*.036+(hurried?2.5:0))*(1+(1-clean)*1.2)*(sweet?.78:1);p.aim=0;
 const aim=side*GW*(.5+p.sho/380)+gauss()*spread;
 if(!shootout){tally.shots[p.t]++;tally.byPeriod[p.t][period-1]++;}
 const tx=GX[1-p.t],toward=(tx-p.x)*p.fx>0;
 const v=(350+p.sho*1.5+power*380)*(.68+.32*clean)*(sweet?1.07:1);
 if(toward){release(p,tx-p.x,GY+aim-p.y,v);lift(p,hyp(tx-ball.x,GY+aim-ball.y),v);}
 else release(p,p.fx,p.fy,v);
 ball.shot=p.t;ball.hidden=screened(p);
}
// a number around nought, rarely further off than two
const gauss=()=>Math.random()+Math.random()+Math.random()+Math.random()+Math.random()+Math.random()-3+(Math.random()-.5)*.8;
// the corner that is less covered, seen from where the shooter stands
function openSide(p,net){
 const tx=GX[1-p.t],k=clamp((net.x-p.x)/((tx-p.x)||1),0,1),room=s=>Math.abs(p.y+(GY+s*(GW-4)-p.y)*k-net.y);
 return room(1)>room(-1)?1:-1;
}
// bodies between the ball and the goalkeeper: he sees it late
function screened(p){
 const net=players[(1-p.t)*6+5];if(!net||!net.gk)return false;
 const dx=net.x-p.x,dy=net.y-p.y,l=dx*dx+dy*dy;if(l<80*80)return false;
 return active().some(q=>{if(q===p||q.gk)return false;const at=((q.x-p.x)*dx+(q.y-p.y)*dy)/l;return at>.3&&at<.95&&hyp(q.x-p.x-dx*at,q.y-p.y-dy*at)<15;});
}
// how far the nearest opponent stands from the line a pass would take
// (the other side's men as the team last counted them, a moment ago)
const foesOf=t=>{const m=minds[t];return m.foes&&m.at<=played&&played-m.at<.2?m.foes:active().filter(o=>o.t!==t&&!o.gk);};
function laneGap(p,q){
 const dx=q.x-p.x,dy=q.y-p.y,len=dx*dx+dy*dy||1;let gap=999;
 for(const o of foesOf(p.t)){
  const at=((o.x-p.x)*dx+(o.y-p.y)*dy)/len;
  if(at>.08&&at<1.02)gap=Math.min(gap,hyp(o.x-p.x-dx*at,o.y-p.y-dy*at));
 }
 return gap;
}
const BLOCKED=26,AIR=130;
// how much room a pass has: an opponent does not only stand there, he steps into its path
// while the ball travels. Below zero he will probably get to it
function passRoom(p,q){
 const dx=q.x-p.x,dy=q.y-p.y,len=hyp(dx,dy)||1,speed=clamp(len*1.7+170,320,620);let room=999;
 for(const o of active()){
  if(o.t===p.t||o.gk)continue;
  const at=((o.x-p.x)*dx+(o.y-p.y)*dy)/(len*len);
  if(at>.05&&at<1.05)room=Math.min(room,hyp(o.x-p.x-dx*at,o.y-p.y-dy*at)-20-95*Math.max(0,at*len/speed-.1));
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
  const s=Math.min(160,...foes.map(q=>hyp(q.x-x,q.y-y)))-hyp(GX[1-p.t]-dir*110-x,GY-y)*.25;
  if(s>best){best=s;p.space=a;}
 }
}
// how good a chance a man has from where he stands, from nothing to about one
const chanceOf=p=>goalOdds(p.t,p.x,p.y)*inTheWay(p,p.x,p.y)*3;
// would the ball run past or into his own goal on its way from the goalkeeper to that man?
function homeward(k,q){
 const own=GX[k.t],out=k.t?-1:1,front=Math.max(20,(k.x-own)*out),there=(q.x-own)*out;
 return there<8&&Math.abs(k.y+(q.y-k.y)*front/(front-there)-GY)<GW+16;
}
function bestMate(p){
 let best=null,bs=-1e9,gap=0,len=0,risk=999;
 const dir=p.t?-1:1,safe=p.gk||p===freeHit;
 // in the opponents' half a lost ball means a counter-attack: only passes with room in them
 const up=(p.x-W/2)*dir>0&&!safe;
 for(const q of active()) if(q.t===p.t&&q!==p&&!q.gk&&!q.leaving&&!(p.gk&&homeward(p,q))){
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
   +(safe&&d<60?70:0)+(up?chanceOf(q)*p.int*1.4:0)
   // the goalkeeper's safest ball is the short one to the nearest man who stands free with nothing in the way
   +(p.gk?(open>=75&&lane>=BLOCKED?210-d*.55:0)-(open<75?(75-open)*4:0)-Math.max(0,d-300)*.45-(d<45?(45-d)*4:0):0);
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
 // (a goalkeeper's short ball is there at once: it is played to where the man is by then)
 const lead=p.gk?clamp(dist(p,q)/380,.06,.25):.25;
 let x=q.x+q.vx*lead+q.fx*16,y=q.y+q.vy*lead+q.fy*16;
 if(!sure&&!p.gk&&!q.gk&&Math.random()<.04+(100-p.pas)/400){
  const v=hyp(q.vx,q.vy),ux=v>30?q.vx/v:q.fx,uy=v>30?q.vy/v:q.fy,miss=(Math.random()<.5?1:-1)*(45+Math.random()*55);
  x+=ux*miss;y+=uy*miss;
 }
 return[clamp(x,M+12,W-M-12),clamp(y,M+12,H-M-12)];
}
// "sure" is a set piece: the ball lies still and nobody presses, so it is played with care
// ("pace" above 1 is a hard pass, as on a power play)
function passTo(p,q,sure,pace=1){
 const d=dist(p,q);
 // (a goalkeeper plays it with his hand: the nearer the man, the surer it comes to him)
 const off=()=>(Math.random()-.5)*(p.gk?(100-Math.max(p.pas,keeping(p)))*clamp(d/420,.12,1):(100-p.pas)*(sure?.4:1.3));
 ball.shot=null;
 const speed=(p.gk&&d<ROLL_FAR?clamp(d*1.5+190,230,560):clamp(d*1.7+170,320,620))*pace,over=!p.gk&&d>AIR&&laneGap(p,q)<BLOCKED;
 const[tx,ty]=passSpot(p,q,sure);
 release(p,tx-p.x+off()*.6,ty-p.y+off()*.6,speed);
 ball.passed=p.t;ball.to=q;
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
 const grip=p.gk?1700:520+p.phy*4,now=hyp(p.vx,p.vy),want=hyp(x,y)*max;
 // A skater at speed cannot turn on the spot: he runs an arc, the wider the faster he goes, and
 // keeps most of his pace through it. Only to turn right back does he brake first.
 if(!p.gk&&now>75&&want>75){
  const from=Math.atan2(p.vy,p.vx),to=Math.atan2(y,x),off=Math.atan2(Math.sin(to-from),Math.cos(to-from));
  if(Math.abs(off)>.05&&Math.abs(off)<2){
   const turn=clamp(off,-grip*.95/now*dt,grip*.95/now*dt),a=from+turn,pace=want*(1-.22*Math.min(1,Math.abs(off)/1.4)),v=now+clamp(pace-now,-grip*.8*dt,grip*.55*dt);
   p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;return;
  }
 }
 const dx=x*max-p.vx,dy=y*max-p.vy,d=hyp(dx,dy);
 if(!d)return;
 const k=Math.min(1,dt*(p.gk&&!shot?KEEPER_QUICK.push:9),grip*dt/d);
 p.vx+=dx*k;p.vy+=dy*k;
}
// A goalkeeper keeps his front to the rink. He turns towards the ball, but only so far: for a ball in the corner or
// behind his goal just his head goes the rest of the way. During a save he does not turn, and a throw goes where he faces
const KEEPER_TURN=1.05;
function keeperFace(p,dt){
 const dir=p.t?-1:1,to=ball.owner===p?p.wind>0&&p.to:ball,now=Math.atan2(p.fy,p.fx*dir);
 if(p.save&&p.save.left>.25&&ball.owner!==p)return;
 const at=to?Math.atan2(to.y-p.y,(to.x-p.x)*dir):0,m=Math.abs(at);
 const want=ball.owner===p?clamp(at,-1.25,1.25):Math.sign(at)*(m<KEEPER_TURN?m:m<1.9?KEEPER_TURN:Math.max(.3,KEEPER_TURN-(m-1.9)*.6));
 const most=(ball.owner===p?p.wind>0?9:3.5:dist(p,ball)<260?7:4)*dt,a=now+clamp(Math.atan2(Math.sin(want-now),Math.cos(want-now)),-most,most);
 p.fx=Math.cos(a)*dir;p.fy=Math.sin(a);
}
// the body turns towards the run, or towards the ball when almost standing
function faceRun(p,dt){
 const s=hyp(p.vx,p.vy);
 if(p.gk&&!p.leaving&&!p.coming&&!(s>95&&(p.x-GX[p.t])*(p.t?-1:1)>45))return keeperFace(p,dt);
 // about to strike it first time: he turns to the goal
 if(p.onet&&!ball.owner){const to=Math.atan2((GY-p.y)*.8,GX[1-p.t]-p.x),now=Math.atan2(p.fy,p.fx),a=now+clamp(wrapPi(to-now),-10*dt,10*dt);p.fx=Math.cos(a);p.fy=Math.sin(a);return;}
 let x=p.vx,y=p.vy;
 if(ball.owner!==p&&(s<70||p.one>0)){x=ball.x-p.x;y=ball.y-p.y;}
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
  const gap=(a,b)=>hyp(a[0]-b[0],a[1]-b[1]);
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
 if(!p.arc||hyp(p.arc.x-x,p.arc.y-y)>130){
  const v=hyp(p.vx,p.vy),drift=v>40?(ux*p.vy-uy*p.vx)/v:0;
  let side=Math.abs(drift)>.12?Math.sign(drift):Math.random()<.5?-1:1;
  const man=active().filter(q=>q.t!==p.t&&!q.gk).map(q=>({along:(q.x-p.x)*ux+(q.y-p.y)*uy,off:ux*(q.y-p.y)-uy*(q.x-p.x)})).filter(q=>q.along>15&&q.along<Math.min(d,150)&&Math.abs(q.off)<32).sort((a,b)=>a.along-b.along)[0];
  if(man)side=man.off>0?-1:1;
  p.arc={x,y,bend:side*(.4+Math.random()*.4)};
 }else{p.arc.x+=(x-p.arc.x)*.05;p.arc.y+=(y-p.arc.y)*.05;}
 // straighter the closer he gets, and nearly straight in a race for a loose ball
 let b=p.arc.bend*Math.min(1,(d-55)/110);
 if(!ball.owner&&hyp(x-ball.x,y-ball.y)<70)b*=.4;
 // no bend that leads into the boards, the net or the goalkeeper's small area
 const c=Math.cos(b),k=Math.sin(b),ax=p.x+(ux*c-uy*k)*55,ay=p.y+(ux*k+uy*c)*55;
 if(ax<M+22||ax>W-M-22||ay<M+22||ay>H-M-22||GX.some((g,t)=>{const f=(ax-g)*(t?-1:1);return f>-36&&f<36&&Math.abs(ay-GY)<42;}))return 0;
 return b;
}
// How quickly a goalkeeper moves with the play: how hard he pushes off, how near his place he starts to slow, how
// closely the place he makes for follows the ball, and how much faster he goes when the ball is a danger
// (at a penalty shot he moves as he always did: there it is a duel of its own)
const KEEPER_QUICK={push:13,stop:24,follow:26,threat:1.6};
function goTo(p,x,y,max,dt){
 const round=p.gk?null:wayRound(p,x,y);
 if(round){const ax=round[0]-p.x,ay=round[1]-p.y,l=hyp(ax,ay)||1;steer(p,ax/l,ay/l,max,dt);return;}
 const dx=x-p.x,dy=y-p.y,d=hyp(dx,dy)||1,s=Math.min(1,d/(p.gk&&!shot?KEEPER_QUICK.stop:40)),b=p.gk?0:bow(p,x,y,dx/d,dy/d,d),c=Math.cos(b),k=Math.sin(b);
 steer(p,(dx*c-dy*k)/d*s,(dx*k+dy*c)/d*s,max,dt);
}
// the slot: close to the opponents' goal and in front of it
const SPREAD=.72,REACH=19.5,BLOCK=.45,STICK_STOP=.1;
function inSlot(p){const front=(GX[1-p.t]-p.x)*(p.t?-1:1);return front>35&&front<230&&Math.abs(p.y-GY)<120;}
// 3 metres on a 40 metre rink, and how long opponents have to get that far
const KEEPER_SPACE=73,KEEPER_GRACE=1,FREE_WAIT=2.6;
// a free hit being taken: the same room is owed to the taker as to a goalkeeper with the ball
let freeHit=null,outHit=null;
// A free hit or a hit-in is a break in play. A side that has been on for a good part of its shift, or was about to
// change anyway, goes to its bench now, and the hit is played when the new men are on the floor and in their places.
// The clock stands meanwhile. (The man who takes the hit stays: he changes when it is played.)
let freeSwap=null,freeFor=0;
const SWAP_FROM=.5,SWAP_SETTLE=1.8,SWAP_MAX=12;
const swapping=()=>!!freeSwap&&!!freeHit&&ball.owner===freeHit;
function swapAtFree(){
 freeSwap=null;
 if(shot||shootout||!freeHit)return;
 if(((played-shiftBase)%SHIFT)/SHIFT>=SWAP_FROM){freshShift();line=shiftNow()%3;mine=myLines(shiftNow());dress(false,true);}
 if(players.some(p=>p.next&&!p.gk&&!p.out&&!p.idle&&p!==freeHit))freeSwap={from:played,clear:null};
}
// "taker" stands on the spot the free hit is given from
function startFree(t,taker,spot){
 let x=spot?spot.x:taker.x,y=spot?spot.y:taker.y;
 // never from behind a goal line: it is taken from the nearer corner mark instead
 const back=x<GX[0]-1?0:x>GX[1]+1?1:-1;
 if(back>=0){x=GX[back];y=y<GY?M+CORNER:H-M-CORNER;taker.x=x;taker.y=y;spot=null;}
 // a hit too close to the other goal is moved back, so that a wall fits in front of the goalkeeper
 const goalX=GX[1-t],out=hyp(x-goalX,y-GY);
 if(out<CLOSEST_HIT){x=goalX+(x-goalX)*CLOSEST_HIT/out;y=GY+(y-GY)*CLOSEST_HIT/out;taker.x=x;taker.y=y;}
 const g=[0,1].find(g=>Math.abs(x-GX[g])<2&&Math.abs(Math.abs(y-GY)-(GY-M-CORNER))<2);
 let fx=t?-1:1,fy=0;
 // on a corner mark he faces the front of the goal
 if(g!==undefined){const ax=GX[g]+(g?-120:120)-x,ay=GY-y,d=hyp(ax,ay);fx=ax/d;fy=ay/d;}
 taker.corner=g===undefined?null:g;
 freeHit=taker;taker.hold=0;taker.vx=taker.vy=0;taker.fx=fx;taker.fy=fy;taker.cd=0;taker.side=0;
 // near the boards he turns partly towards them, so that there is room for him behind the ball
 if(spot){const ax=fx+spot.out.x*.8,ay=fy+spot.out.y*.8,d=hyp(ax,ay)||1;fx=ax/d;fy=ay/d;taker.fx=fx;taker.fy=fy;}
 // he steps back, so that the ball lies exactly on the spot
 taker.x=x-fx*21;taker.y=y-fy*21;boards(taker,0);take(taker);
 setWall(taker,x,y);
 swapAtFree();
}
// out of his raised hand the ball comes down on the floor after "time" seconds
const THROW_H=1.7,throwDown=time=>{ball.h=THROW_H;ball.vh=(GRAVITY*time*time/2-THROW_H)/time;};
// the goalkeeper stands up and throws. To his own half the ball may fly all the way; to send it
// over the line he has to bounce it in his own half first
function throwOut(k,q){
 if(!q)return;
 const dir=k.t?-1:1,far=(q.x-W/2)*dir>0;
 // (his man expects it: he turns to the ball and comes to meet it)
 passTo(k,q,true);k.swing=.45;ball.thrown=k.t;
 // To a man not far away, with nothing between them, he rolls it along the floor: no bounce to bring under control
 k.rolls=rollsTo(k,q);
 if(k.rolls){ball.h=.12;ball.vh=0;}
 else if(!far)throwDown(.58);
 // now and then a poorer goalkeeper lobs it too far
 else if(Math.random()<clamp((78-k.stp)/300,.02,.2))throwDown(1.07);
 else throwDown(.41);
}
// the other goal stands empty: bounce it down the rink at the net
function longShot(k){
 const t=k.t,x=GX[1-t];
 release(k,x-k.x,GY+(Math.random()-.5)*(110-k.stp)*1.6-k.y,820);
 throwDown(.41);ball.shot=t;ball.thrown=t;k.swing=.45;k.rolls=false;
 tally.shots[t]++;tally.byPeriod[t][period-1]++;log(t,'Long shot by '+k.name);
}
// has the other side left its goal empty?
const emptyNet=t=>pulled[1-t]&&!players[(1-t)*6+5].gk;
// a player tries it from wherever he is, his own half included: the further out, the less sure the aim
// a shot against the clock: from close in an ordinary one, struck hard; from far out it is lifted over everybody
const LAST_PACE=560;
function lastShot(p){
 const t=p.t,x=GX[1-t],far=hyp(x-p.x,GY-p.y);
 faceGoal(p);
 if(far<340){shoot(p,.75+Math.random()*.25);return;}
 const miss=gauss()*(10+(100-p.sho)*.3)*far/420,v=Math.min(900,520+p.sho*2+far*.35);
 p.swing=.3;
 release(p,x-p.x,GY+miss-p.y,v);lift(p,far,v);
 ball.shot=t;ball.hidden=false;
 if(!shootout){tally.shots[t]++;tally.byPeriod[t][period-1]++;}
 if((p.x-W/2)*(t?-1:1)<0)log(t,'Long shot by '+p.name);
}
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
const WINDUP=.26,ROLL=90,ROLL_FAR=260;
const rollsTo=(k,q)=>!!q&&(dist(k,q)<ROLL||dist(k,q)<ROLL_FAR&&laneGap(k,q)>=BLOCKED);
function holding(k,dt,dir){
 const close=()=>active().filter(q=>q.t!==k.t&&dist(q,k)<KEEPER_SPACE);
 // an undisciplined player may not bother to move away
 if(!k.hold){for(const q of players)q.stays=false;for(const q of close())q.stays=Math.random()<(100-q.dis)/(k.gk?3000:2500);}
 const before=k.hold;k.hold+=dt;
 // the lines are changing: he waits until everybody is on the floor and has had a moment to take his place
 if(!k.gk&&freeSwap&&k===freeHit){
  const busy=players.some(p=>!p.gk&&(p.leaving&&p.sub||p.hop));
  if(busy)freeSwap.clear=null;else if(freeSwap.clear===null)freeSwap.clear=played;
  if(played-freeSwap.from>SWAP_MAX||!busy&&played-freeSwap.clear>SWAP_SETTLE)freeSwap=null;
  else{k.hold=Math.min(k.hold,1.2);return;}
 }
 if(k.gk&&before<KEEPER_GRACE&&k.hold>=KEEPER_GRACE){const q=close().find(q=>q.stays);if(q){crowding(q,k);return;}}
 if(k.hold>(k.gk?1.15:1.3)){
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
  for(const q of players)q.stays=false;
  if(k.gk){
   const net=players[(1-k.t)*6+5],empty=pulled[1-k.t]&&!net.gk,choice=bestMate(k);
   // he waits a little for someone to come free
   if(!empty&&choice&&choice.blocked&&k.hold<2.6){k.wind=0;return;}
   // his arm goes back first, and he turns to where he is going to throw it
   if(!(k.wind>0)){k.wind=WINDUP;k.to=empty?{x:GX[1-k.t],y:GY}:choice&&choice.q;k.rolls=!empty&&rollsTo(k,k.to);return;}
   k.to=empty?k.to:choice&&choice.q;k.rolls=!empty&&rollsTo(k,k.to);k.wind-=dt;
   if(k.wind>0)return;
   k.wind=0;
   if(empty&&Math.random()<.75){longShot(k);return;}
   throwOut(k,choice&&choice.q);return;
  }
  // he looks for a way out before playing it, and until then stands as he did, with the ball on its spot
  if(!k.gk){const c=freeMate(k);if(c&&!c.safe&&k.hold<FREE_WAIT+2.2)return;}
  // a free hit has to be played: no holding on to it
  k.holdsOn=false;
  freeHit=null;k.hold=0;
  if(k.corner===null||k.corner===undefined){k.fx=dir;k.fy=0;}
  const front=(GX[1-k.t]-k.x)*dir;
  // a free hit goes straight at an empty goal
  if(emptyNet(k.t)&&front>30&&laneGap(k,{x:GX[1-k.t],y:GY})>24&&Math.random()<.7){netShot(k);delete k.holdsOn;return;}
  // from a corner the ball is played out in front of the goal
  if(k.corner!==null&&k.corner!==undefined){const ax=GX[k.corner]+(k.corner?-120:120)-k.x,ay=GY-k.y,d=hyp(ax,ay);k.fx=ax/d;k.fy=ay/d;playFree(k);delete k.holdsOn;return;}
  // a free hit close to goal may be struck straight at it
  if(front>35&&front<300&&Math.abs(k.y-GY)<200&&Math.random()<(chanceOf(k)>.15?.4:.15))shoot(k,Math.random()*.3+.6);else playFree(k);
  delete k.holdsOn;
 }
}
// too close to the goalkeeper or a free hit: two minutes, or only a free hit
function crowding(p,holder){
 const gk=holder.gk,what=gk?'the goalkeeper':'the free hit',t=holder.t,x=gk?holder.x:ball.x,y=gk?holder.y:ball.y,who=p.name,px=p.x,py=p.y;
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
function ai(p,dt){
 const dir=p.t?-1:1,tac=p.plan||tactics[p.t][lineOf(p.t)],sp=(150+p.phy*.85)*PACE;
 // the ball came to him on his way off: he stays and plays it
 if(p.sub&&ball.owner===p){p.sub=p.leaving=false;}
 // on his way off: get rid of the ball and run to the bench
 if(p.leaving){
  p.cd=Math.max(p.cd,.3);
  if(p.rise>0){p.rise-=dt;p.vx=p.vy=0;return;}
  if(ball.owner===p){if(p.gk){const c=bestMate(p);if(c)throwOut(p,c.q);}else{p.holdsOn=false;pass(p);delete p.holdsOn;}}
  let bx=benchAt(p),by=M+p.r;
  // at a free hit the man with the ball stands still in his way: he runs round him, an opponent outside the three
  // metres he has to keep. (The side he has chosen he keeps to.)
  if(swapping()&&!p.gk){
   const h=freeHit,ax=bx-p.x,ay=by-p.y,l=hyp(ax,ay)||1,along=((h.x-p.x)*ax+(h.y-p.y)*ay)/l,off=(ax*(h.y-p.y)-ay*(h.x-p.x))/l,wide=p.t===h.t?64:KEEPER_SPACE+16;
   if(along>-12&&along<l&&Math.abs(off)<wide-8){
    // (not on the side where the boards leave no room)
    const inside=k=>{const x=h.x-ay/l*k*wide,y=h.y+ax/l*k*wide;return x>M+p.r&&x<W-M-p.r&&y>M+p.r&&y<H-M-p.r;};
    p.swerve=p.swerve||(off>=0?-1:1);if(!inside(p.swerve)&&inside(-p.swerve))p.swerve=-p.swerve;
    bx=h.x-ay/l*p.swerve*wide;by=h.y+ax/l*p.swerve*wide;
   }else p.swerve=0;
  }else p.swerve=0;
  goTo(p,bx,by,p.gk?sp*1.1:swapping()?sp*1.15:sp,dt);return;
 }
 if(p.onet&&!ball.owner&&p.onet.off){
  // he sets himself for the shot: a step or two, so that the ball comes past him where he can hit it best
  const[ex,ey]=p.onet.off,e=hyp(ex,ey),v=Math.min(sp*.5,e/Math.max(.08,p.onet.t||0));
  if(e>3)steer(p,ex/e,ey/e,v,dt);else steer(p,0,0,0,dt);
  return;
 }
 if(ball.sure===p&&!ball.owner){goTo(p,p.meet.x,p.meet.y,sp,dt);const ax=ball.x-p.x,ay=ball.y-p.y,n=hyp(ax,ay)||1;p.fx=ax/n;p.fy=ay/n;return;}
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
  if(p.coming){goTo(p,own+dir*11,GY,sp*1.1,dt);if(hyp(p.x-own-dir*11,p.y-GY)<24)p.coming=false;p.hold=0;return;}
  const quick=115+p.mov*.9,o=ball.owner;
  if(ball.owner!==p){
   // A shot: it takes him a moment to see it, longer through a crowd. Then he slides across to where it
   // is going to pass him, a hand or a leg ahead of his body
   if(ball.shot===1-p.t&&ball.vx*dir<-120){
    const when=(p.x-ball.x)/ball.vx;
    if(when>0){
     // (one who has gone the wrong way at a penalty shot cannot stop at once)
     const gone=!!shot&&shot.bitten>0;
     if(sinceStruck()<reaction(p)+(gone?.06:0)){p.vx*=.6;p.vy*=gone?.96:.6;return;}
     const need=ball.y+ball.vy*when-p.y,height=(ball.h||0)+(ball.vh||0)*when-GRAVITY*when*when/2,top=SLIDE*(.72+p.mov/280);
     if(!ball.dived){
      ball.dived=true;
      p.save=Math.abs(need)<60?{side:Math.sign(need*p.fx)||1,reach:clamp(Math.abs(need)/21,.15,1),high:height>.65,left:when+.35}:null;
     }
     p.vx=0;p.vy+=clamp(clamp(need/Math.max(when,.05),-top,top)-p.vy,-1700*dt,1700*dt);
     if(Math.abs(p.y+p.vy*dt-GY)>CREASE.half)p.vy=0;
     return;
    }
   }
  }
  const near=(ball.x-own)*dir,wide=Math.abs(ball.y-GY);
  // any slow ball in the bigger area is his: he goes and takes it
  const loose=!o&&!shot&&ball.shot===null&&hyp(ball.vx,ball.vy)<230;
  if((loose||!o&&backpass(p))&&near>0&&near<CREASE.deep+30&&wide<CREASE.half+25)goTo(p,ball.x,ball.y,Math.min(quick*1.35,170),dt);
  else{
   // he comes out towards the ball to close the angle, and right at a man who gets in close
   const d=hyp(near,ball.y-GY)||1,threat=near>0&&(o?o.t!==p.t&&d<330:ball.shot===1-p.t);
   // against a free hit he holds his ground in the goal mouth
   const out=freeHit&&freeHit.t!==p.t&&ball.owner===freeHit?12:!threat?12:d<CREASE.deep+45?clamp(d-34,11,29)+(shot?.depth||0):clamp(36-d*.06,13,26)+(shot?.depth||0);
   // from a sharp angle or from behind the goal he hugs the post on that side
   const side=(ball.y-GY)/d,post=near<=0?wide>6:Math.abs(side)>.87;
   // (with the ball in his hands he takes a step out of the goal to throw it)
   const tx=o===p?own+dir*22:post?own+dir*12:threat?own+dir*Math.max(12,near/d*out):own+dir*12;
   // on the line from the ball to the middle of his goal
   const ty=post?GY+Math.sign(ball.y-GY)*(GW-4):threat?GY+(ball.y-GY)*clamp((tx-own)*dir/Math.max(near,12),0,1):GY+(ball.y-GY)*.55*GS;
   // fooled by a deke, he moves the wrong way for a moment
   const bite=p.bite&&played<p.bite.until?p.bite.y:null;
   // he follows the ball rather than jumps with it: the place he is making for moves smoothly,
   // at once when he has been fooled
   const want=bite!==null?GY+bite:clamp(ty,GY-GW,GY+GW),ease=1-Math.exp(-dt*(shot?45:bite!==null?30:KEEPER_QUICK.follow));
   p.ax=p.ax===undefined||Math.abs(p.ax-tx)>90?tx:p.ax+(tx-p.ax)*ease;
   p.ay=p.ay===undefined||Math.abs(p.ay-want)>90?want:p.ay+(want-p.ay)*ease;
   // (at a penalty shot he has only one man to watch)
  goTo(p,p.ax,p.ay,shot?quick*(shot.refused?4:2.3):threat?quick*KEEPER_QUICK.threat:quick,dt);
  }
  if(ball.owner===p)holding(p,dt,dir);else p.hold=p.wind=0;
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
   const ux=(p.x-o.x)/d+(p.t?-1:1)*.35,uy=(p.y-o.y)/d,u=hyp(ux,uy)||1;
   let tx=o.x+ux/u*110,ty=o.y+uy/u*110;
   // no room that way (boards): go towards the middle of the rink instead
   if(tx<M+20||tx>W-M-20||ty<M+20||ty>H-M-20){const mx=W/2-o.x,my=GY-o.y,m=hyp(mx,my)||1;tx=o.x+mx/m*110;ty=o.y+my/m*110;}
   // still inside: he turns and sprints out at once, without easing into it
   if(d<KEEPER_SPACE+3){const n=hyp(tx-p.x,ty-p.y)||1;p.vx=(tx-p.x)/n*sp*1.5;p.vy=(ty-p.y)/n*sp*1.5;return;}
   goTo(p,tx,ty,sp,dt);return;
  }
 }
 p.presses=false;
 if(o===p)return onTheBall(p,dt,sp,tac);
 const m=minds[p.t],short=!!p.down,have=!!o&&o.t===p.t,half=(ball.x-W/2)*dir;
 // a loose ball: whoever is there first goes for it, to where it will be by then. Short of players he goes for
 // it up the rink too, but only when he gets there before any of them, so as not to leave his place for nothing.
 // Once on his way he does not turn back because one of them has become a little quicker
 const first=()=>{
  const net=players[(1-p.t)*6+5],mine=m.mine.s-(p.hunts>played?.25:0);
  if(m.theirs&&m.theirs.s<=mine||net&&net.gk&&dist(net,ball)<dist(p,ball))return false;
  p.hunts=played+.4;return true;
 };
 if(!o&&m.mine?.p===p&&(!short||half<-20||first())){
  const at=reachTime(p,sp),read=Math.min(1,.5+p.int/170);p.presses=true;
  goTo(p,ball.x+(at.x-ball.x)*read,ball.y+(at.y-ball.y)*read,sp,dt);return;
 }
 // at a free hit or a goalkeeper's ball two teammates come close to take the pass
 if(have&&(o.gk||o===freeHit)){
  const mates=m.mates.filter(q=>q!==o).sort((a,b)=>dist(a,ball)-dist(b,ball)),rank=mates.indexOf(p);
  if(rank>=0&&rank<2){
   const toward=Math.atan2(GY-o.y,W/2-o.x),base=o.gk?(o.t?Math.PI:0):toward,reach=o.gk?170+rank*40:125+rank*40;
   // each takes his own side of the taker
   const other=mates[1-rank],mine=other&&(p.y-other.y)<0?-1:1;
   const a=base+mine*(o.gk?.75:.6);
   const foes=active().filter(q=>q.t!==p.t&&!q.gk).sort((x,y)=>dist(x,o)-dist(y,o));
   // opponents near: one comes within a metre, inside the 3 metres nobody may enter
   if(rank===0&&foes[0]&&dist(foes[0],o)<170){
    // at a corner mark he stands up the boards from the ball, not behind the goal line
    const c=o===freeHit?o.corner:null;
    if(c===0||c===1){goTo(p,GX[c]+(c?-60:60),o.y<GY?M+CORNER-6:H-M-CORNER+6,sp,dt);return;}
    const away=Math.atan2(o.y-foes[0].y,o.x-foes[0].x);
    goTo(p,clamp(o.x+Math.cos(away)*30,M+20,W-M-20),clamp(o.y+Math.sin(away)*30,M+20,H-M-20),sp,dt);return;
   }
   goTo(p,clamp(o.x+Math.cos(a)*reach,M+40,W-M-40),clamp(o.y+Math.sin(a)*reach,M+30,H-M-30),sp,dt);
   return;
  }
 }
 if(short)return unitGuard(p,dt,sp,tac,have);
 if(m.set)return unitAttack(p,dt,sp);
 if(m.ours)inAttack(p,dt,sp,tac);else inDefence(p,dt,sp,tac);
}
// keep a circle inside the boards, including the rounded corners
function boards(o,bounce){
 const nx=clamp(o.x,M+RC,W-M-RC),ny=clamp(o.y,M+RC,H-M-RC),dx=o.x-nx,dy=o.y-ny,d=hyp(dx,dy),lim=RC-o.r;
 if(d>lim){
  const ux=dx/d,uy=dy/d,v=o.vx*ux+o.vy*uy;
  o.x=nx+ux*lim;o.y=ny+uy*lim;
  if(v>0){o.vx-=ux*v*(1+bounce);o.vy-=uy*v*(1+bounce);}
 }
}
// goal cage: a solid box behind each goal line
const KEEPER_LINE=11;
function cage(o,t){
 // a goalkeeper stays in front of his own line, with room for his feet behind him
 const x0=t?GX[1]:GX[0]-GD,x1=x0+GD,y0=GY-GW,y1=GY+GW,r=o.gk&&o.t===t?KEEPER_LINE:o.r;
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
  const out=from-.02/(hyp(dx,dy)||1);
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
  if(shot)shot.post=true;
  ball.beat=false;return true;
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
 if(x!==cx&&y!==cy){const d=hyp(x-cx,y-cy);ux=(x-cx)/d;uy=(y-cy)/d;room=RC-d;}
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
 shot={t,p,keeper,nerve,wait:2,from:75+Math.random()*110,side:(Math.random()-.5)*150,after:0,taken:false};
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
 const{t,p}=shot,how=penaltyOver(scored);ball.owner=null;keeperCalm();
 if(shootout){
  shootout.tries[t]++;if(scored)shootout.goals[t]++;shootout.turn=1-t;shootout.list.push({t,name:p.name,scored,way:shot.plan,side:shot.aimed});
  log(t,(scored?'Scores: ':'Misses: ')+p.name);
  msg=`${scored?'Scored':'Missed'}${how?' · '+how:''} · ${homeOrder().map(t=>shootout.goals[t]).join('–')}`;
 }else{
  tally.ps[t][1]++;
  if(scored){tally.ps[t][0]++;ball.last=p;ball.prev=null;touched(p);shot=null;goal(t);msg='Penalty shot goal! '+p.name+(how?' · '+how:'');return;}
  log(1-t,'Penalty shot stopped');msg='No goal from the penalty shot'+(how?' · '+how:'');cornerNext=1-t;
 }
 shot=null;note=0;state='after';wait=1.9;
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
 const nx=clamp(ball.x,M+RC,W-M-RC),ny=clamp(ball.y,M+RC,H-M-RC),dx=ball.x-nx,dy=ball.y-ny,d=hyp(dx,dy);
 if(d<=RC-ball.r||(ball.h||0)<BOARD_EDGE)return false;
 return ball.vx*dx+ball.vy*dy>0;
}
// a ball this high catches the top of the boards or clears them; anything lower bounces back
const BOARD_EDGE=.48,CORNER=36;
// out of play: a free hit, from where it left, for the team that did not touch it last
function ballOut(){
 const t=1-ball.touch,x=ball.x,y=ball.y;
 // the free hit is taken just inside the boards
 const nx=clamp(x,M+RC,W-M-RC),ny=clamp(y,M+RC,H-M-RC),d=hyp(x-nx,y-ny)||1,in_=RC-32;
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
 ball.sure=ball.to=null;p.onet=null;
 if(ball.last!==p)ball.prev=ball.last&&ball.last.t===p.t?ball.last:null;
 // the ball is where his blade met it: from there he brings it to where he carries it
 if(!p.gk&&p!==freeHit&&state==='play'&&!shot){const d=dist(p,ball);if(d>4&&d<60){p.side=wrapPi(Math.atan2(ball.y-p.y,ball.x-p.x)-Math.atan2(p.fy,p.fx));p.reach=clamp(d,12,REACH_ON+14);}}
 ball.owner=ball.last=p;ball.took=(ball.took||0)+1;ball.touch=p.t;touched(p);ball.passed=null;ball.h=ball.vh=0;ball.beat=false;ball.thrown=null;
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
// whether side d has nobody in its net: another skater is on for the goalkeeper, or he is on his way to the bench
const netBare=d=>{const g=players[d*6+5];return!g.gk||!!g.leaving;};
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
 // (six against five counts as a power play too: the goalkeeper has made way for one more skater)
 const man=boxed(1-t)>boxed(t)?'PP':boxed(t)>boxed(1-t)?'SH':netBare(t)?'PP':null,bare=netBare(1-t);
 if(man==='PP')tally.pp[t]++;
 const n=penalties.findIndex(x=>x.t===1-t&&!x.even);
 if(n>=0&&boxed(1-t)>boxed(t)){const x=penalties[n];if(x.left>PENALTY)x.left=PENALTY;else penalties.splice(n,1);}
 log(t,'Goal: '+scorer);
 if(man)events[events.length-1].man=man;
 if(og)events[events.length-1].og=true;
 if(bare)events[events.length-1].en=true;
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
 const tick=stopped||swapping()?0:dt;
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
 for(const p of [...players])if(p.leaving&&!p.hop&&hyp(p.x-benchAt(p),p.y-M-p.r)<34)changeOver(p);
 if(state==='play'&&areaCheck(dt))return;
 if(freeHit&&ball.owner!==freeHit)freeHit=null;
 // a free hit that for whatever reason is not played does not hold the clock for ever: after twenty seconds the
 // clock runs again, and after thirty the taker simply plays on
 freeFor=freeHit?freeFor+dt:0;
 if(freeFor>20){freeSwap=null;outHit=null;if(freeFor>30){freeHit.hold=0;freeHit=null;}}
 if(!freeHit)freeSwap=null;
 if(!freeHit)changeLines();
 sendChanges();
 notice();
 const o=ball.owner;
 if(o)tally.poss[o.t]+=dt;
 readGame();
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
  const a=on[i],b=on[j],dx=b.x-a.x,dy=b.y-a.y,near=a.r+b.r;
  if(dx*dx+dy*dy>=near*near)continue;
  const d=dist(a,b)||1,over=near-d;
  // the man standing over a free hit is not pushed off it
  if(over>0){const x=(b.x-a.x)/d*over/2,y=(b.y-a.y)/d*over/2,w=a===freeHit?0:b===freeHit?2:1;a.x-=x*w;a.y-=y*w;b.x+=x*(2-w);b.y+=y*(2-w);}
 }
 for(const p of on){boards(p,0);cage(p,0);cage(p,1);if(!p.gk)keepOut(p);}
 if(room&&ball.owner===room)on.forEach((p,i)=>keepAway(p,room,before[i]));
 for(const p of on)planStick(p);
 const own=ball.owner;
 if(own){
  for(const p of on)bladeStep(p,dt);
  carry(own);
  if(!own.gk){own.sx=ball.x-own.x;own.sy=ball.y-own.y;own.sh=0;}
  // tackle: an opponent's stick reaching the ball can steal it
  for(const p of on){
   if(p.t===own.t||own.gk||own===freeHit||p.cd>0)continue;
   const reach=p.one>0?REACH_ON:16;
   if(hyp(p.x+p.fx*reach-ball.x,p.y+p.fy*reach-ball.y)>=15)continue;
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
 return hyp(x-clamp(x,M+RC,W-M-RC),y-clamp(y,M+RC,H-M-RC))<=RC-ball.r-3;
}
// a free hit close enough to score from: defenders put their bodies between the ball and the goal
// 3 metres to the wall's sticks, so the bodies stand a stick's reach further back
const WALL_GAP=KEEPER_SPACE+33,CLOSEST_HIT=165;
function setWall(taker,x,y){
 for(const q of players)q.wall=null;
 const d=1-taker.t,dir=taker.t?-1:1,gx=GX[d],front=(gx-x)*dir,far=hyp(gx-x,GY-y);
 if(front<20||far>270)return;
 const ux=(gx-x)/far,uy=(GY-y)/far,cx=x+ux*WALL_GAP,cy=y+uy*WALL_GAP,n=far<200?3:2;
 const men=active().filter(q=>q.t===d&&!q.gk&&!q.leaving).sort((a,b)=>hyp(a.x-cx,a.y-cy)-hyp(b.x-cx,b.y-cy)).slice(0,n);
 // side by side across the line to goal, each taking the place on his own side
 men.sort((a,b)=>((a.y-cy)*ux-(a.x-cx)*uy)-((b.y-cy)*ux-(b.x-cx)*uy)).forEach((q,k)=>{
  const s=(k-(men.length-1)/2)*29;q.wall={h:taker,x:cx-uy*s,y:cy+ux*s};q.stays=false;
 });
}
const wallReady=h=>active().every(q=>!q.wall||q.wall.h!==h||hyp(q.x-q.wall.x,q.y-q.wall.y)<10);
// a left-handed player has the blade on his left, a right-handed one on his right (the other way round while
// the picture is drawn mirrored). That is where he carries the ball when nobody is near
const FOREHAND=.42,bladeSide=p=>(p.hand==='R'?1:-1)*(endsChanged()?-1:1);
function carry(own){
 const near=own.gk||own===freeHit?null:shielding(own);
 // where the blade is, as an angle from the way the body faces
 let want=own.gk||own===freeHit?0:FOREHAND*bladeSide(own);
 if(own===freeHit)own.guard=false;
 if(near){
  const heading=Math.atan2(own.fy,own.fx),away=Math.atan2(own.y-near.y,own.x-near.x),turn=Math.atan2(Math.sin(away-heading),Math.cos(away-heading));
  want=clamp(turn,-1.9,1.9);
 }
 const deke=own.deke&&played-own.deke.start<1.3?own.deke:null;
 // Dribbling: on the move he plays the ball from the forehand across his front to the backhand and back. With room
 // around him it is a small movement beside him; with an opponent in his way it goes right across his body, and
 // quicker. The better his ball control, the quicker his hands. Not while he shields the ball, winds up a shot or
 // stands over a free hit
 const speed=hyp(own.vx,own.vy);let quick=0;
 if(!near&&!deke&&!own.gk&&own!==freeHit&&!(own.swing>0)&&!shot&&state==='play'&&speed>45){
  let foe=400;for(const q of active())if(q.t!==own.t&&!q.gk){const d=dist(own,q);if(d<foe&&(q.x-own.x)*own.fx+(q.y-own.y)*own.fy>-20)foe=d;}
  const press=clamp((260-foe)/160,0,1),rate=(1.5+own.ctl/100)*(1+press*.4),width=.26+press*.36;
  own.drib=(own.drib||0)+rate*2*Math.PI*clamp(played-(own.dribAt??played),0,.05);own.dribAt=played;
  want=FOREHAND*bladeSide(own)*(1-press*.75)+Math.sin(own.drib)*width;quick=16+own.ctl/8;
 }else own.dribAt=undefined;
 // good ball control moves it across quicker; in a deke the ball goes where he leans, and fast
 if(deke){const dir=own.t?-1:1;want=deke.lean*(deke.wide?1.35:.9)*dir;}
 // one hand on the stick takes the ball further from him
 const reach=own.reach||21;
 own.reach=reach+clamp((deke?.wide?DEKE_REACH:21)-reach,-2.5,2.5);
 own.side=(own.side||0)+clamp(want-(own.side||0),-1,1)*Math.min(1,(deke?shot?5.5+own.ctl*.07:11:3+quick+own.ctl/14)/60);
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
// the time since the ball was struck, and how long the goalkeeper needs to see where it goes
const sinceStruck=()=>shot?shot.after:played-(ball.struck??-9);
const reaction=k=>shot?clamp(.07+(100-k.rea)/900+shot.nerve/900-(k.int-60)/1500,.04,.22):0.055+(100-k.rea)/900+(ball.hidden?0.08:0);
// how fast he slides across his goal, and how fast and how far his arms and legs go out from his body
const SLIDE=85,LIMB=85,SET=2,HOLES=.77,CAUGHT=.45,OPEN_PLAY=.109;
// A ball going past him: does he get something to it? "away" is how far from the middle of his body it
// passes. His body stops nearly everything, and he kneels with his arms and legs apart; to get them out
// further, into the corners, takes time
// at a penalty shot he is set and has nobody else to watch: so much further he reaches
const DUEL={body:3,set:3.2,read:4};
function saveChance(k,away,z,late){
 const ready=clamp(.35+late/.14,0,1),low=!!shot&&shot.down>0,body=(z>1.15||low&&z>.8?.6:1)*(7+k.stp/48+(shot?DUEL.body:0)),set=(SET+k.stp/35+(shot?Math.max(0,DUEL.set+(shot.refused?DUEL.read:0)+(k.stp-70)/8):0))*(1-.3*Math.min(1,Math.abs(k.vy)/130)),out=Math.min(7+k.stp/10.5,set+LIMB*Math.max(0,late));
 // (at a penalty shot, when he has gone down for a fake, there is room between his legs)
 // In open play a shot he has watched all the way from far out he nearly always has, and so one from a sharp angle,
 // where there is little of the goal to see past him. What beats him is being made to move: a ball struck while he
 // was still on his way across finds the gaps that open as he goes.
 const seen=shot?1:clamp((late-.12)/.1,0,1),wide=shot?0:clamp((Math.abs(ball.vy)/(hyp(ball.vx,ball.vy)||1)-.7)/.25,0,1),moved=shot?0:ball.moved||0;
 if(away<=body)return low&&away<4.5&&z<.5?.64:Math.min(.97,(shot?.77:HOLES-OPEN_PLAY+.18*seen+.1*wide-CAUGHT*moved)+.13*ready+(shot?(k.stp-70)/500:0));
 if(away>body+out)return 0;
 const u=(away-body)/out;
 return Math.min(.97,((shot?.855:.79-OPEN_PLAY+.16*seen+.06*wide-CAUGHT*.8*moved)-(shot?.445:.55)*u*u)*(.74+.26*ready)*(z>1.15?.85:1)*(.8+k.stp/400)*(shot?1+(k.stp-70)/150:1));
}
const getsTo=(k,away,z)=>ball.luck<saveChance(k,away,z,sinceStruck()-reaction(k));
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
 readGame();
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
 ball.last=k;ball.prev=null;ball.passed=k.t;k.cd=.6;k.save={side:(to.y-k.y)*k.fx<0?-1:1,high:false,kick:true,left:.35};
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
 const ax=tx-dir*75-p.x,ay=GY+(p.y-GY)*.3-p.y,d=hyp(ax,ay)||1;
 steer(p,ax/d,ay/d,sp*(.95+p.ctl/900),dt);
 const close=front<130||net&&net.gk&&dist(p,net)<78;
 if(close&&Math.abs(p.y-GY)<150&&(front<92||Math.random()<dt*5)){p.fx=dir;p.fy=0;shoot(p,.55+Math.random()*.4);}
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
  // either he has come far out, or the man is clean through and near enough to try it
  const alone=out<48&&front>88&&front<138&&Math.abs(p.y-GY)<62&&breakaway(p);
  if(p.dekeRest>played||!alone&&(out<48||front<30||front>240||dist(p,net)>82||Math.abs(p.y-GY)>150))return false;
  if(Math.random()<(alone?.72-p.ctl/250:.55)){p.dekeRest=played+3;return false;}
  const side=Math.sign(p.y-net.y)||(Math.random()<.5?1:-1);
  // good hands hold the ball out there longer, to get it past him
  p.dekeRest=played+12;
  p.deke={side,round:Math.random()<.25+p.ctl/160,start:played,lean:-side,bitten:false,y:p.y};
 }
 const d=p.deke,{side,round}=d,t=played-d.start;
 // he keeps to his line at an easy pace; only a small step goes with the stick
 const head=(y,pace)=>{const dx=dir*60,dy=y-p.y,l=hyp(dx,dy)||1;steer(p,dx/l,dy/l,pace,dt);};
 if(t<FAKE_TIME&&front>24){
  d.lean=-side;head(d.y-side*8,sp*.6);
  // the goalkeeper moves to cover what he is shown; the better he reads the game, the less
  if(!d.bitten&&t>.1){
   d.bitten=true;
   if(Math.random()<.25+(p.ctl+p.int-net.rea*2)/300){net.bite={y:-side*GW*.7,until:played+.42};net.save={side:-side*net.fx||1,reach:.55,high:false,left:.32};}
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
// ---- the stick ----
// Every skater's blade has a place of its own: on the floor or lifted off it, within a stick's reach of him, and it
// moves only as fast as hands can move it. The ball is played with the blade and nothing else: to take a pass, to
// cut one out or to strike a ball first time, the blade has to be where the ball is, and he can only send it there
// once he has seen where the ball is going. What he cannot reach in time may still hit his body.
const STICK_ARC=2.3,CATCH=9,SWEET=[3,20],SWING_TIME=.08,LEGS=12;
const stickSpeed=p=>175+p.ctl*.9,reachOf=p=>23+p.ctl/14+(p.one>0?REACH_ON-16:0);
const wrapPi=a=>Math.atan2(Math.sin(a),Math.cos(a));
// where it is when nothing is going on: in front of him on his own side
function bladeRest(p){const a=Math.atan2(p.fy,p.fx)+.62*bladeSide(p);return[Math.cos(a)*24,Math.sin(a)*24];}
// how long after the ball last changed its way he needs to see where it is going: hardly any time for the man
// a pass is meant for, a little for his team-mates, longer for the other side and for a ball that came off something
const readTime=p=>p===ball.to||p===ball.sure?.03:ball.shot===p.t&&ball.last!==p?.04+(100-p.int)/800:ball.passed===p.t&&ball.last!==p?.08+(100-p.int)/700:.1+(100-p.int)/560;
// the ball a moment from now, as it rolls on and slows
const ballIn=t=>{const k=(1-Math.pow(.45,t))/.7985;return[ball.x+ball.vx*k,ball.y+ball.vy*k,Math.max(0,(ball.h||0)+(ball.vh||0)*t-GRAVITY*t*t/2)];};
// Where his blade can meet the loose ball: the first place on its way, within reach and not behind his back, that
// the blade gets to in time ("wait": how long he still needs to see it). Failing that, the place he is too late for.
function meetBall(p,wait){
 const sp=hyp(ball.vx,ball.vy),R=reachOf(p);
 if(dist(p,ball)>R+sp*.55+70)return null;
 const head=Math.atan2(p.fy,p.fx),v=stickSpeed(p);let late=null;
 for(let t=0;t<.56;t+=1/60){
  const[x,y,z]=ballIn(t),rx=x-p.x-p.vx*t,ry=y-p.y-p.vy*t;
  if(hyp(rx,ry)>R||z>KNEE)continue;
  if(sp>70&&Math.abs(wrapPi(Math.atan2(ry,rx)-head))>STICK_ARC)continue;
  if(hyp(rx-p.sx,ry-p.sy)<=v*Math.max(0,t-wait)+CATCH*.6)return{x:rx,y:ry,h:z,t};
  late=late||{x:rx,y:ry,h:z,t,late:true};
 }
 return late;
}
// is this pass one to strike first time: it comes to his stick where he can score from (no answer while the ball
// is still too far off to tell)
function wantsOneTimer(p){
 if(ball.passed!==p.t||ball.last===p||ball.shot!==null||hyp(ball.vx,ball.vy)<150)return false;
 const m=meetBall(p,0);if(!m)return null;if(m.late)return false;
 const x=p.x+p.vx*m.t,y=p.y+p.vy*m.t;
 if((GX[1-p.t]-x)*(p.t?-1:1)<28)return false;
 return goalOdds(p.t,x,y)*inTheWay(p,x,y)>=(p.fed>played?.09:.15)*(1+(Math.random()-.5)*(100-p.int)/70);
}
// A first-time shot: he turns to the goal, and the blade goes back behind the place where the ball will be beside
// him, in the middle of his stance; then it comes through and meets the ball there. A pass that runs past ahead of
// that place or behind it can still be struck, only not as well. (A pass from his backhand side would have to go
// through his legs to get there: that one he meets in front of his feet.)
function sweetSpot(p,ux,uy,s){
 const v=hyp(ball.vx,ball.vy)||1,across=(ball.vy*ux-ball.vx*uy)/v*s;
 return across>.35?[15,16]:SWEET;
}
function windUp(p){
 const s=bladeSide(p),gx=GX[1-p.t]-p.x,gy=(GY-p.y)*.8,g=hyp(gx,gy)||1,ux=gx/g,uy=gy/g;
 const spot=p.onet.spot||(p.onet.spot=sweetSpot(p,ux,uy,s)),ix=ux*spot[0]-uy*spot[1]*s,iy=uy*spot[0]+ux*spot[1]*s;
 let best=null,least=1e9;
 for(let t=0;t<.7;t+=1/60){
  const[x,y,z]=ballIn(t),rx=x-p.x-p.vx*t*.5,ry=y-p.y-p.vy*t*.5,d=hyp(rx-ix,ry-iy);
  if(d<least){least=d;best={x:rx,y:ry,h:Math.min(z,KNEE),t};}else if(d>least+30)break;
  // (no further: there it would be at his feet)
  if(hyp(rx,ry)<LEGS+1)break;
 }
 if(!best||hyp(best.x,best.y)>reachOf(p)+10)return null;
 p.onet.t=best.t;p.onet.off=[best.x-ix,best.y-iy];
 return best.t>SWING_TIME?{x:best.x-ux*15,y:best.y-uy*15,h:.3,fast:1.6}:{x:best.x,y:best.y,h:best.h,fast:3.2};
}
// what his stick is going to do in this moment
function planStick(p){
 p.meets=null;
 if(p.gk)return;
 if(p.sx===undefined||hyp(p.sx,p.sy)>64){[p.sx,p.sy]=bladeRest(p);p.sh=0;}
 const o=ball.owner;
 if(o===p)return;
 if(p.onet&&(o||p.onet.id!==ball.turned))p.onet=null;
 if(o){
  // an opponent has the ball within a stick's length of him: the blade goes after it
  if(o.t!==p.t&&!o.gk&&o!==freeHit){
   const dx=ball.x-p.x,dy=ball.y-p.y,d=hyp(dx,dy)||1,R=reachOf(p)+3;
   if(d<R+12&&Math.abs(wrapPi(Math.atan2(dy,dx)-Math.atan2(p.fy,p.fx)))<STICK_ARC){const k=Math.min(1,R/d);p.meets={x:dx*k,y:dy*k,h:0};}
  }
  return;
 }
 if(state!=='play'||shot||p.cd>.12)return;
 const wait=readTime(p)-(played-(ball.turned??-9));
 // still reading it
 if(wait>0)return;
 if(ball.shot===p.t&&ball.last!==p){
  // a team-mate's shot: in front of the goal he may put his stick to it, otherwise he keeps out of its way
  if(p.tipSeen!==ball.struck){p.tipSeen=ball.struck;const front=(GX[1-p.t]-p.x)*(p.t?-1:1);p.tips=front>16&&front<160&&Math.abs(p.y-GY)<100&&Math.random()<.3+p.int/200?ball.struck:null;}
  if(p.tips!==ball.struck&&hyp(ball.vx,ball.vy)>=300)return;
 }
 // A shot of theirs is fast: he gets his stick down to it only some of the time, a good defender more often.
 // (Otherwise only his body can be in its way.)
 if(ball.shot===1-p.t){
  if(p.stopSeen!==ball.struck){p.stopSeen=ball.struck;p.stops=Math.random()<STICK_STOP+p.def/250?ball.struck:null;}
  if(p.stops!==ball.struck&&hyp(ball.vx,ball.vy)>=300)return;
 }
 // a pass he can strike first time
 if(!p.onet&&p.otSeen!==ball.turned){const yes=wantsOneTimer(p);if(yes!==null)p.otSeen=ball.turned;if(yes)p.onet={id:ball.turned};}
 if(p.onet){const w=windUp(p);if(w){p.meets=w;return;}p.onet=null;}
 p.meets=meetBall(p,0);
}
// the blade goes where it is wanted, or back to its place in front of him
function bladeStep(p,h){
 if(p.gk||p.sx===undefined)return;
 if(ball.owner===p){p.sx=ball.x-p.x;p.sy=ball.y-p.y;p.sh=0;return;}
 const m=p.meets,rest=m?null:bladeRest(p),tx=m?m.x:rest[0],ty=m?m.y:rest[1],dx=tx-p.sx,dy=ty-p.sy,d=hyp(dx,dy),step=stickSpeed(p)*(m&&m.fast||1)*h;
 if(d<=step){p.sx=tx;p.sy=ty;}else{p.sx+=dx/d*step;p.sy+=dy/d*step;}
 p.sh=(p.sh||0)+clamp((m?m.h:0)-(p.sh||0),-5*(m&&m.fast||1)*h,5*(m&&m.fast||1)*h);
}
// The blade is at the ball. True when that ends the ball's run.
function stickTouch(p,speed){
 if(p.onet&&p.onet.id===ball.turned)return strike(p);
 if(ball.shot===p.t&&ball.last!==p&&speed>=300){tip(p,speed);return false;}
 if(speed<400+p.ctl*2.5+(p===ball.sure||p===ball.to?120:0)){take(p);return true;}
 // too hard to hold: it comes off the blade. A shot stopped like that is blocked
 if(ball.shot===1-p.t){ball.shot=null;tally.blocks[p.t]++;tally.blocked[1-p.t]++;}
 const a=Math.atan2(ball.vy,ball.vx)+(Math.random()<.5?-1:1)*(.35+Math.random()*.9),v=speed*(.3+Math.random()*.2);
 ball.vx=Math.cos(a)*v;ball.vy=Math.sin(a)*v;ball.touch=p.t;touched(p,true);ball.turned=played;ball.to=null;p.cd=.22;
 return false;
}
// Struck first time. It is best met beside him in the middle of his stance, on his forehand: the further ahead of
// that place or behind it the ball is, or the nearer to his feet or the further out, the weaker and wilder the shot
function strike(p){
 const s=bladeSide(p),gx=GX[1-p.t]-p.x,gy=(GY-p.y)*.8,g=hyp(gx,gy)||1,ux=gx/g,uy=gy/g,bx=ball.x-p.x,by=ball.y-p.y;
 const ahead=bx*ux+by*uy,out=(by*ux-bx*uy)*s,spot=p.onet&&p.onet.spot||SWEET;
 let clean=1-.6*clamp((Math.abs(ahead-spot[0])-6)/20,0,1)-.4*clamp((Math.abs(out-spot[1])-6)/12,0,1);
 // on the wrong side of his body it is a backhand, which has little in it
 if(out<2)clean*=.5;
 take(p);firstTime(p,clamp(clean,0,1));
 return true;
}
// A team-mate's shot comes past his stick: with good hands he turns it away from the goalkeeper, who has to see
// it all over again. Otherwise it only glances off.
function tip(p,speed){
 const t=p.t,dir=t?-1:1,net=players[(1-t)*6+5],gx=GX[1-t],front=(gx-ball.x)*dir;
 if(ball.last&&ball.last.t===t)ball.prev=ball.last;
 ball.last=p;ball.touch=t;touched(p,true);ball.turned=ball.struck=played;ball.dived=false;ball.luck=Math.random();ball.moved=.8;p.cd=.3;p.swing=.18;
 if(front>10&&Math.random()<.3+p.ctl/170){
  const side=net&&net.gk?(net.y>GY?-1:1):Math.random()<.5?-1:1,ty=GY+side*GW*(.3+Math.random()*.55)+gauss()*2.5,dx=gx-ball.x,dy=ty-ball.y,d=hyp(dx,dy)||1,v=speed*(.78+Math.random()*.12);
  ball.vx=dx/d*v;ball.vy=dy/d*v;if(Math.random()<.5)ball.vh=(ball.vh||0)+1+Math.random()*2.2;
  ball.shot=t;log(t,'Deflection by '+p.name);
 }else{
  const a=Math.atan2(ball.vy,ball.vx)+(Math.random()-.5)*.8,v=speed*(.5+Math.random()*.25);ball.vx=Math.cos(a)*v;ball.vy=Math.sin(a)*v;
 }
}
function footStop(p,speed){
 const d=dist(p,ball)||1,ux=(ball.x-p.x)/d,uy=(ball.y-p.y)/d;
 ball.touch=p.t;touched(p,true);ball.x=p.x+ux*(LEGS+2);ball.y=p.y+uy*(LEGS+2);ball.turned=played;ball.to=null;
 p.kick=.28;p.cd=.14;
 // good ball control pushes it forward to the blade; a clumsy touch lets it run off
 if(Math.random()<.35+p.ctl/160){ball.vx=p.vx+p.fx*70+ux*10;ball.vy=p.vy+p.fy*70+uy*10;}
 else{ball.vx=ux*speed*.3;ball.vy=uy*speed*.3;}
}
function mayCatch(k){
 const front=(k.x-GX[k.t])*(k.t?-1:1);
 return front>-CREASE.back-k.r&&front<CREASE.deep+k.r&&Math.abs(k.y-GY)<CREASE.half+k.r;
}
// Is the ball at the goalkeeper now? A slow one he picks up within a stick's length; one going past him
// is judged once, as it comes level with him
function atKeeper(k,speed,d,z){
 if(speed<230)return d<REACH+ball.r;
 if(ball.beat)return false;
 const along=((k.x-ball.x)*ball.vx+(k.y-ball.y)*ball.vy)/speed,away=Math.abs((ball.x-k.x)*ball.vy-(ball.y-k.y)*ball.vx)/speed;
 if(along>9||along<-14||away>40)return false;
 if(getsTo(k,away,z))return true;
 ball.beat=true;return false;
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
     ball.shot=null;ball.beat=false;msg='Off the crossbar!';note=1.2;if(shot)shot.post=true;continue;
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
  const wasX=ball.vx,wasY=ball.vy;
  for(const p of on){
   if(!shot)bladeStep(p,h);
   const d=dist(p,ball)||1,speed=hyp(ball.vx,ball.vy);
   // defenders throw themselves in the way of shots
   if(!p.gk&&!shot&&z<1.3&&ball.shot===1-p.t&&d<p.r+ball.r+4&&p.stood!==ball.struck){
    // one try each at every shot
    p.stood=ball.struck;
    if(Math.random()<BLOCK*(.5+p.def/140)){ball.shot=null;const ux=(ball.x-p.x)/d,uy=(ball.y-p.y)/d;ball.touch=p.t;touched(p,true);ball.vx=ux*speed*.35;ball.vy=uy*speed*.35;ball.x=p.x+ux*(p.r+9);ball.y=p.y+uy*(p.r+9);tally.blocks[p.t]++;tally.blocked[1-p.t]++;continue;}
   }
   // (not the ball he has just played himself)
   if(p.gk&&z<1.75&&!(p.cd>0&&ball.last===p)&&atKeeper(p,speed,d,z)){
    // which hand or leg went to it, for the picture
    const lat=-(ball.x-p.x)*p.fy+(ball.y-p.y)*p.fx;p.save={side:lat<0?-1:1,reach:Math.max(p.save?.reach||0,clamp(Math.abs(lat)/21,.15,1)),high:z>.55||!!p.save?.high,left:.55};ball.thrown=null;
    if(shot)shot.saved=true;
    if(ball.shot===1-p.t){ball.shot=null;if(!shootout)tally.saves[p.t]++;if(!shot)tally.on[1-p.t]++;log(p.t,'Save by '+p.name);}
    if(backpass(p)){
     if(mayCatch(p)&&Math.random()<.02+(100-p.int)/900+(100-p.dis)/1500)return handsFault(p);
     legPlay(p);continue;
    }
    // what hits his body he usually holds; anything else goes off to the side, away from the goal
    if(mayCatch(p)&&(speed<230||Math.random()<clamp(.42+p.stp/260-(speed-450)/1100-Math.abs(lat)/32,.06,.85))){take(p);p.cd=0;return;}
    const g=p.t?-1:1,off=lat*p.fx||Math.random()-.5;
    ball.touch=p.t;touched(p,true);ball.x=p.x+g*(p.r+3);ball.y=p.y+clamp(off,-14,14);ball.vx=g*speed*(.1+Math.random()*.22);ball.vy=Math.sign(off)*speed*(.14+Math.random()*.3);
   }else if(!p.gk&&!shot&&p.cd<=0&&z<=KNEE+.1&&Math.abs(z-(p.sh||0))<.32&&hyp(ball.x-p.x-p.sx,ball.y-p.y-p.sy)<CATCH
     &&(ball.shot!==p.t||ball.last===p||p.tips===ball.struck||speed<300)&&(ball.shot!==1-p.t||speed<300||p.stops===ball.struck)){
    // the blade is at the ball: he has it, strikes it or turns it on, or it comes off his stick
    if(stickTouch(p,speed))return;
   }else if(!p.gk&&!shot&&p.cd<=0&&z<.8&&speed>110&&ball.shot===null&&d<LEGS){
    // he could not get his stick to it: it hits him, and he helps himself with his foot. Where he meant to strike it
    // first time he now shoots as soon as he has it on his stick
    if(p.onet)p.hurry=played+.7;
    footStop(p,speed);
   }else if(!p.gk&&!shot&&state==='play'&&z>=KNEE&&z<2.4&&p.cd<=0&&ball.last!==p&&d<32){
    // a ball in the air above the knee: the careless one still goes for it with his stick
    p.cd=.45;
    if(Math.random()<.03+(100-p.dis)/1600&&highStick(p,z))return;
   }
  }
  // whatever a body or a stick did to it, that does not take it through the cage
  if(ball.x!==rolledX||ball.y!==rolledY)netBall(rolledX,rolledY);
  // off the boards, a post or somebody: it is on a new way, which everyone has to see first
  if(ball.vx!==wasX||ball.vy!==wasY)ball.turned=played;
 }
 const f=Math.pow(.45,dt);ball.vx*=f;ball.vy*=f;
}
// what the taker and the goalkeeper do at a penalty shot is in penalty.js
function updateShot(dt){
 const n=Math.max(1,Math.ceil(dt*60-.01));
 for(let i=0;i<n&&shot&&state==='shot';i++)stepShot(dt/n);
}
function stepShot(dt){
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

 steer(p,0,0,0,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(ball.owner===keeper){keeper.bite=null;return endShot(false);}
 looseBall(dt,[keeper]);
 // one shot only: no rebounds
 if(shot&&(shot.after>1.3||ball.owner===keeper)){keeper.bite=null;endShot(false);}
}
