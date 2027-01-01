// what happens between a goal and the next face-off: the scorer runs off with his arm up and the
// line on the floor piles round him, while the rest of the team, goalkeepers too, comes over the
// boards and lines up in its own half; the line from the floor then runs along it clapping hands
const PARTY_TIME=17,HUDDLE=3.5,CLAPS=7,LINE_Y=150,RUN_Y=178,PLACE=24;
let party=null;
// The long side of the rink where the people sit: 1 for the one across from the benches, -1 for the benches' own.
// With people on both it is the one across from the benches, where nobody is in the way.
const crowdSide=()=>{const c=typeof arena!=='undefined'&&arena?.userData.crowd;return c&&c[0]>20&&c[1]<c[0]*.35?-1:1;};
// who will stand where at the coming face-off: set the rink up for it, note it, and put all back
function faceoffFive(){
 const keep={players,ball,shot,freeHit,penalties,kinds:[...kinds],since:[...since],party};
 setup(0);
 const five=players.filter(p=>!p.idle&&!p.out).map(p=>({...p}));
 ({players,ball,shot,freeHit,penalties,kinds,since,party}=keep);
 return five;
}
function startParty(t,name,final){
 const mine=active().filter(p=>p.t===t&&!p.gk);
 const star=mine.find(p=>p.name===name)||mine.sort((a,b)=>dist(a,ball)-dist(b,ball))[0];
 // everyone celebrates to a rhythm of their own
 for(const p of players){p.sub=p.leaving=false;p.hop=null;p.kick=0;p.swing=0;p.deke=null;p.beat=Math.random();}
 // (it runs on into the net by itself)
 ball.owner=null;
 party={t:0,team:t,shown:false,stamp:null,
  line:star?[star,...active().filter(p=>p.t===t&&!p.gk&&p!==star)]:[],
  clock:0,end:PARTY_TIME,lap:null,type:'huddle',claps:CLAPS,
  // own half: to the left for your side, to the right for the other
  side:t?1:-1,crew:[],stand:crowdSide(),
  // towards the corner he scored in, on the side where the stands are (on the benches' side deeper in the corner,
  // away from the other team's bench)
  spot:{x:GX[1-t]+(t?1:-1)*(crowdSide()>0?35:12),y:crowdSide()>0?H-105:100}};
 // everyone who is not on the floor, waiting at the bench
 const on=new Set(players.filter(p=>p.t===t&&!p.idle&&!p.out).map(p=>p.name));
 const rest=[...lineups[t].slice(0,16),reserves[t]].filter(q=>q&&!on.has(q.name));
 const atBench=(q,side,k,n)=>({...q,t:side,beat:Math.random(),x:benchX(side)+(k-(n-1)/2)*24,y:-14,vx:0,vy:0,fx:0,fy:1,hop:null,pose:null,cheer:0});
 party.crew=rest.map((q,k)=>atBench(q,t,k,rest.length));
 // a goal is also a change of lines, unless it has just ended the match
 let next=[];
 if(!overtime&&!final){freshShift();line=(line+1)%3;next=faceoffFive();}
 const dest=p=>next.find(q=>q.t===p.t&&q.name===p.name)||null;
 // the other side changes too: those coming on for the face-off start from their bench
 const there=new Set(players.filter(p=>p.t!==t&&!p.idle).map(p=>p.name));
 const fresh=next.filter(q=>q.t!==t&&!there.has(q.name));
 party.others=fresh.map((q,k)=>atBench(q,1-t,k,fresh.length));
 for(const p of[...players,...party.crew,...party.others]){
  p.dest=dest(p);p.upright=false;p.pump=false;p.pose=null;
  // nobody stands exactly where he was told to
  p.off=[Math.random()*12-6,Math.random()*28-14];
 }
 // the end this side attacks
 const way=t?-1:1;
 if(!final&&star&&Math.random()<.4){
  // round the boards, but only in the half he scored in; the claps wait until he is at the centre
  // (along the stands: he starts from the other side and comes round to them; where the benches are in front
  // of them he turns back to the middle before he reaches the other team's bench)
  const near=party.stand>0;
  Object.assign(party,{type:'lap',claps:Infinity,
   lap:near?[[W/2+way*445,150],[W/2+way*450,H-110],[W/2+way*370,H-48],[W/2+way*70,H-48]]:[[W/2+way*445,H-150],[W/2+way*450,110],[W/2+way*392,50],[W/2+way*340,70]]});
 }
}
// to his place for the face-off, or to the bench if it is not his turn
function leave(p,x,dt,pace){
 if(!p.dest)return toBench(p,x,dt,pace);
 const there=jog(p,p.dest.x,p.dest.y,pace,dt);
 p.hop=Math.abs(p.y-M)<28?{k:(p.y-M+28)/56}:null;
 if(there)look(p,W/2,GY);
}
// the places in the line, from the centre towards the own goal
const place=k=>W/2+party.side*(40+k*PLACE);
// runs towards a place; true once he is there
function jog(p,x,y,max,dt){
 const dx=x-p.x,dy=y-p.y,d=hyp(dx,dy);
 if(d<6){p.vx=p.vy=0;return true;}
 const v=Math.min(max,d*3+40),step=Math.min(d,v*dt);
 p.x+=dx/d*step;p.y+=dy/d*step;p.vx=dx/d*v;p.vy=dy/d*v;p.fx=dx/d;p.fy=dy/d;
 return false;
}
// back to the bench and over the boards
function toBench(p,x,dt,pace){
 const there=jog(p,x,-30,pace,dt);
 p.hop=Math.abs(p.y-M)<28?{k:(p.y-M+28)/56}:null;
 if(there)look(p,p.x,H);
}
// jumping: the pace and the height are each player's own
const bounce=(p,pace)=>1+party.t*(pace+p.beat*2.5)+p.beat*6;
// the scorer's run to the corner, a fist in the air
function scorerRun(p,spot,dt){
 p.pose=null;p.cheer=0;
 const there=jog(p,spot.x,spot.y,105,dt);
 if(party.t<2.1)p.pose='fist';else{p.pose='cheer';p.cheer=bounce(p,8);}
 // there he turns to the people
 if(there)look(p,p.x,party.stand>0?H+600:-600);
}
// along the boards with his fist pumping, to the end of the half he is in
function lapRun(dt){
 const star=party.line[0],[x,y]=party.lap[0];
 star.pose='fist';star.pump=true;star.cheer=0;
 if(jog(star,x,y,150,dt))party.lap.shift();
 if(!party.lap.length){party.lap=null;star.pump=false;}
}
// after a big win: over the boards to their own supporters, and the whole team after them
function withFans(dt){
 const{team:t,line,spot,crew}=party,star=line[0];
 const keeper=players.find(p=>p.t===t&&p.gk&&!p.hide);
 const squad=[...line,...crew,...keeper?[keeper]:[]];
 squad.forEach((p,k)=>{
  p.pose=null;p.cheer=0;p.upright=false;
  // the scorer is first over, the line right behind him, then everybody else
  if(party.t<(p===star?0:line.includes(p)?.7:1.5+p.beat*.6))return;
  const x=spot.x+((k%6)-2.5)*21+p.off[0],y=spot.y+Math.floor(k/6)*24+p.off[1]*.4;
  // those far away cross the floor first, clear of the officials' table
  const far=Math.abs(p.x-x)>130;
  const there=jog(p,far?x+(p.x<x?-110:110):x,far?75:y,p===star?160:135,dt);
  p.hop=Math.abs(p.y-M)<28?{k:(p.y-M+28)/56}:null;
  p.upright=p.gk;
  if(p===star&&!there)p.pose='fist';
  if(there&&!far){
   look(p,p.x,-600);p.hop=null;
   p.cheer=bounce(p,8);p.pose=p.beat<.6?'cheer':'fist';
  }
 });
}
const look=(p,x,y)=>{const d=hyp(x-p.x,y-p.y)||1;p.fx=(x-p.x)/d;p.fy=(y-p.y)/d;};
function celebrate(dt){
 if(!party)return;
 party.clock+=dt;
 party.t+=dt;
 if(party.lap)lapRun(dt);
 if(party.type==='fans'){withFans(dt);return sulk(dt);}
 const{team:t,line,spot,side,crew}=party,star=line[0],lap=party.type==='lap',bench=lap||party.t>HUDDLE;
 const keeper=players.find(p=>p.t===t&&p.gk&&!p.hide),stand=keeper?[...crew,keeper]:crew;
 const end=place(Math.max(0,stand.length-1));
 // once the last one has run past, the next five stay on and the rest go to the bench
 const clapped=line.every(p=>p.passed);
 // the line forms: over the boards and into place, hands out as the others arrive
 stand.forEach((p,k)=>{
  p.pose=null;p.cheer=0;p.slap=false;
  p.upright=p.gk&&party.t>=1.4&&!clapped;
  if(party.t<1.4)return;
  if(clapped)return leave(p,benchX(t)+(k-(stand.length-1)/2)*20,dt,100);
  const there=jog(p,place(k)+p.off[0],LINE_Y+p.off[1],p===keeper?90:80+p.beat*15,dt);
  // up and over on the way
  p.hop=p!==keeper&&Math.abs(p.y-M)<28?{k:(p.y-M+28)/56}:null;
  if(!there)return;
  // facing the opponents' goal, so the runners come towards them
  look(p,p.x-side*100,p.y+p.off[1]*4);
  if(party.t<party.claps-.3){
   // waiting: some jump, some shake a fist
   if(p.beat<.6)p.cheer=bounce(p,7);
   if(p!==keeper)p.pose=p.beat<.3?'cheer':p.beat<.7?'fist':null;
  }
  if(party.t>party.claps-.3){
   p.pose=side<0?'fiveR':'fiveL';
   p.slap=line.some(q=>Math.abs(q.x-p.x)<17&&Math.abs(q.y-p.y-RUN_Y+LINE_Y)<20);
  }
 });
 line.forEach((p,k)=>{
  // the scorer is still on his way along the boards
  if(k===0&&party.lap)return;
  p.cheer=0;p.pose=null;
  if(!bench){
   if(k===0)return scorerRun(p,spot,dt);
   // the others chase him and close round him from all sides, arms over each other
   const around=k*1.57+.4,there=jog(p,star.x+Math.cos(around)*21,star.y+Math.sin(around)*21,k===1?120:100+p.beat*25,dt);
   if(!there&&dist(p,star)>55){if(p.beat>.55)p.pose='fist';return;}
   look(p,star.x,star.y);
   p.pose=k%2?'hug':'cheer';
   // once they are together they bounce as one
   p.cheer=1+party.t*9.5+p.beat*.7;
  }else if(!p.passing&&party.t<party.claps+k*.45){
   // one behind the other at the head of the line, the scorer in front
   const there=jog(p,W/2-side*(8+k*30),RUN_Y,125,dt);
   if(there&&lap)look(p,p.x+side*100,p.y);
   if(there&&k===0&&lap)party.claps=Math.min(party.claps,Math.max(CLAPS,party.t+.2));
  }else if(!p.passed){
   if(!p.passing){p.passing=jog(p,W/2-side*8,RUN_Y,110,dt);return;}
   // along the line, one open hand to each
   const to=end+side*30;
   // weaving, so as to reach each one where he happens to stand
   const near=stand.reduce((a,b)=>Math.abs(a.x-p.x)<Math.abs(b.x-p.x)?a:b,stand[0]);
   p.passed=jog(p,to,near&&Math.abs(near.x-p.x)<30?near.y+RUN_Y-LINE_Y:RUN_Y,85,dt)||(p.x-to)*side>=0;
   if((p.x-end)*(p.x-W/2)<=0)p.pose=side<0?'fiveR':'fiveL';
  }else leave(p,benchX(t)+(k-2)*22,dt,100);
 });
 // the side that let it in drifts back to its own half
 sulk(dt);
}
// the side that let it in: heads down, and in time off for the next five
function sulk(dt){
 const t=party.team,change=party.type!=='fans'&&party.t>CLAPS+3;
 for(const p of players)if(p.t!==t&&!p.gk&&!p.out&&!p.idle){
  // heads down
  p.sad=true;p.cheer=0;
  if(change)leave(p,benchX(p.t)+(p.i-2)*22,dt,70);
  else jog(p,W/2+(p.t?1:-1)*(90+(p.i%3)*85),GY+((p.i%5)-2)*72,35+p.beat*20,dt);
 }
 if(change)party.others.forEach((p,k)=>leave(p,benchX(p.t)+k*22,dt,90));
 for(const p of active())if(p.gk&&p.t!==t){p.vx=p.vy=0;p.sad=true;}
}
// The match is over and won: only now may the players go to their supporters.
function startFanParty(t){
 startParty(t,null,true);
 const at=arena?.userData.fanSpot?.[t];
 Object.assign(party,{type:'fans',end:12,shown:true,spot:at?{x:W/2+at.x*20,y:GY+at.z*20}:{x:W/2+(t?-370:370),y:arena?.userData.flip?H+25:-25}});
 state='party';msg=names[t]+' win!';
}
