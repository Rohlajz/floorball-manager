// match engine
const $=id=>document.getElementById(id);
const W=1000,H=556,M=14,RC=80,GY=H/2,GW=50,GX=[95,W-95],GD=28,LENGTH=120;
// [distance from own goal line, offset from the middle] for the five skaters
const FORMATIONS={
 '2-1-2':[[270,0],[150,-110],[150,110],[420,-150],[420,150]],
 '2-2-1':[[430,0],[140,-90],[140,90],[290,-170],[290,170]],
 '1-2-2':[[140,0],[260,-150],[260,150],[430,-90],[430,90]],
 // one back, three across the middle, one up front
 '1-3-1':[[440,0],[140,0],[270,0],[290,-170],[290,170]],
 // wings wide and high, the center just behind them, defenders between
 W:[[350,0],[180,-90],[180,90],[440,-190],[440,190]]};
const MENTALITY={Defensive:-70,Balanced:0,Attacking:90};
const SHOOTING={Patient:{range:210,rate:1.8},Normal:{range:280,rate:2.2},'On sight':{range:390,rate:2.6}};
let players=[],ball,score=[0,0],time=LENGTH,state='off',wait=0,msg='',tally,events=[];
let line=0,knockout=false,overtime=0,note=0,lineups=[[],[]],tactics=[],names=['',''];

// lineups[t] is three lines of five skaters followed by the goalkeeper
const SHIFT=15;
function setup(kickoff){
 const spots=[[W/2-30,GY],[W/2-240,GY-90],[W/2-240,GY+90],[W/2-60,GY-180],[W/2-60,GY+180]];
 players=[];
 for(let t=0;t<2;t++){
  spots.forEach((s,i)=>{
   let x=t?W-s[0]:s[0];
   if(i===0&&t!==kickoff) x=t?W/2+85:W/2-85;
   players.push({...lineups[t][line*5+i],t,i,x,y:t?H-s[1]:s[1],vx:0,vy:0,r:14,fx:t?-1:1,fy:0,cd:0,gk:false});
  });
  players.push({...lineups[t][15],t,i:5,x:GX[t]+(t?-20:20),y:GY,vx:0,vy:0,r:17,fx:t?-1:1,fy:0,cd:0,gk:true,hold:0});
 }
 ball={x:W/2,y:GY,vx:0,vy:0,r:6,owner:null,last:null};
}
// the gap between the two sides' ratings is widened, so the better team wins more often
const EDGE=.35;
const power=l=>l.reduce((s,p)=>s+(p.gk?p.gkp:(p.sho+p.pas+p.ctl+p.def+p.int+p.phy)/6),0)/l.length;
let assists=[];
function sharpen(l,by){
 return l.map(p=>{const q={...p};for(const k of['sho','pas','ctl','def','int','phy','gkp'])q[k]=clamp(q[k]+by,5,99);return q;});
}
function kickOff(home,away,mustWin){
 knockout=!!mustWin;overtime=0;
 const edge=(power(home.lineup)-power(away.lineup))*EDGE;
 lineups=[sharpen(home.lineup,edge),sharpen(away.lineup,-edge)];tactics=[home.tactics,away.tactics];names=[home.name,away.name];
 score=[0,0];time=LENGTH;line=0;note=0;events=[];assists=[];
 tally={poss:[0,0],shots:[0,0],saves:[0,0],fouls:[0,0]};setup(0);state='play';msg='';
}
function log(t,text){events.push({t,text,at:LENGTH-time});}
function finishNow(){
 if(state==='pause')state='play';
 while(state!=='over')update(1/60);
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function release(p,dx,dy,speed){
 const d=Math.hypot(dx,dy)||1;
 ball.owner=null;ball.x=p.x+dx/d*24;ball.y=p.y+dy/d*24;
 ball.vx=dx/d*speed;ball.vy=dy/d*speed;p.cd=.45;
}
function shoot(p,power){
 if(ball.owner!==p)return;
 // aim somewhere inside the goal
 const err=(Math.random()-.5)*(100-p.sho)*1.1;
 const aim=(Math.random()-.5)*GW*1.8+err;
 tally.shots[p.t]++;
 const tx=GX[1-p.t],toward=(tx-p.x)*p.fx>0;
 const v=350+p.sho*1.5+power*380;
 if(toward) release(p,tx-p.x,GY+aim-p.y,v);
 else release(p,p.fx,p.fy,v);
 ball.shot=p.t;
}
function pass(p){
 if(ball.owner!==p)return;
 let best,bs=-1e9;
 for(const q of players) if(q.t===p.t&&q!==p&&!q.gk){
  const d=dist(p,q)||1,open=Math.min(150,...players.filter(o=>o.t!==p.t).map(o=>dist(o,q)));
  // clever players look for a free teammate
  const s=((q.x-p.x)*p.fx+(q.y-p.y)*p.fy)/d*300-d*.3+open*p.int/100;
  if(s>bs){bs=s;best=q;}
 }
 const off=()=>(Math.random()-.5)*(100-p.pas)*1.3;
 ball.shot=null;
 release(p,best.x+best.vx*.25-p.x+off(),best.y+best.vy*.25-p.y+off(),clamp(dist(p,best)*1.7+170,320,620));
}
function steer(p,x,y,max,dt){
 const k=Math.min(1,dt*9);
 p.vx+=(x*max-p.vx)*k;p.vy+=(y*max-p.vy)*k;
}
function goTo(p,x,y,max,dt){
 const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1,s=Math.min(1,d/40);
 steer(p,dx/d*s,dy/d*s,max,dt);
}
function ai(p,dt){
 const dir=p.t?-1:1,tac=tactics[p.t][line],sp=150+p.phy*.85;
 if(p.gk){
  const own=GX[p.t];
  goTo(p,own+dir*22,clamp(GY+(ball.y-GY)*.55,GY-GW+8,GY+GW-8),95+p.gkp*.8,dt);
  if(ball.owner===p){p.hold+=dt;if(p.hold>.8){p.fx=dir;p.fy=0;pass(p);}}else p.hold=0;
  return;
 }
 const o=ball.owner;
 if(o===p){
  const tx=GX[1-p.t];
  let ax=tx-dir*130-p.x,ay=GY+(p.i-2)*35-p.y;
  for(const q of players) if(q.t!==p.t){const d=dist(p,q)||1;if(d<80){ax+=(p.x-q.x)/d*(80-d)*4;ay+=(p.y-q.y)/d*(80-d)*4;}}
  const d=Math.hypot(ax,ay)||1;steer(p,ax/d,ay/d,sp*(.82+p.ctl/600),dt);
  const range=Math.abs(tx-p.x),S=SHOOTING[tac.shoot];
  const badAngle=Math.abs(p.y-GY)>range*.9&&Math.random()*100<p.int;
  if(!badAngle&&range<S.range&&(tx-p.x)*dir>30&&Math.random()<dt*S.rate){p.fx=dir;shoot(p,Math.random()*.7+.2);}
  else if(Math.random()<dt*.6){p.fx=dir;p.fy=0;pass(p);}
  return;
 }
 const mates=players.filter(q=>q.t===p.t&&!q.gk).sort((a,b)=>dist(a,ball)-dist(b,ball));
 const rank=mates.indexOf(p),press=tac.press,ownHalf=(ball.x-W/2)*dir<0;
 const spot=FORMATIONS[tac.formation][p.i],side=spot[1]*dir,shift=(MENTALITY[tac.mentality])+(o&&o.t===p.t?150:0);
 let chase=rank===0;
 if(o&&o.t===p.t)chase=false;
 else if(press==='Low'&&!ownHalf&&o)chase=false;
 else if(press==='High'&&rank===1)chase=true;
 if(chase) goTo(p,ball.x+ball.vx*p.int/600,ball.y+ball.vy*p.int/600,sp,dt);
 else{
  // formation spot, pulled towards where the ball is
  const own=GX[p.t],x=own+dir*(spot[0]+shift)+(ball.x-W/2)*.45;
  const pull=(100-p.dis)/200;
  goTo(p,clamp(x+(ball.x-x)*pull,130,W-130),GY+side+(ball.y-GY)*(.2+pull),sp*.9,dt);
 }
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
 const x0=t?GX[1]:GX[0]-GD,x1=x0+GD,y0=GY-GW,y1=GY+GW,r=o.r;
 if(o.x<=x0-r||o.x>=x1+r||o.y<=y0-r||o.y>=y1+r)return;
 const front=t?o.x-(x0-r):(x1+r)-o.x,back=t?(x1+r)-o.x:o.x-(x0-r),top=o.y-(y0-r),bot=(y1+r)-o.y;
 const m=Math.min(front,back,top,bot);
 if(m===top){o.y=y0-r;o.vy=-Math.abs(o.vy)*.4;}
 else if(m===bot){o.y=y1+r;o.vy=Math.abs(o.vy)*.4;}
 else{const left=(m===front)!==!!t?false:true;o.x=left?x0-r:x1+r;o.vx=(left?-1:1)*Math.abs(o.vx)*.4;}
}
function foul(p,victim){
 p.cd=1.5;tally.fouls[p.t]++;log(p.t,'Foul by '+p.name);msg='Free hit: foul by '+p.name;note=1.2;
 for(const q of players) if(q.t===p.t&&!q.gk){
  const d=dist(q,victim)||1;
  if(d<90){q.x=victim.x+(q.x-victim.x)/d*90;q.y=victim.y+(q.y-victim.y)/d*90;q.cd=Math.max(q.cd,.7);boards(q,0);}
 }
}
// possession changes hands; a teammate who had the ball just before is remembered for the assist
function take(p){
 if(ball.last!==p)ball.prev=ball.last&&ball.last.t===p.t?ball.last:null;
 ball.owner=ball.last=p;
}
function goal(t){
 note=0;score[t]++;state='goal';wait=2;const who=ball.last;const scorer=who&&who.t===t?who.name:names[t];msg='Goal! '+scorer;ball.kick=1-t;log(t,'Goal: '+scorer);
 const helper=ball.prev;if(who&&who.t===t&&helper&&helper.t===t&&helper!==who)assists.push({t,name:helper.name});
}
// fresh lines come on every few seconds, taking over where the others were
function changeLines(){
 const next=Math.floor((LENGTH-time+overtime)/SHIFT)%3;
 if(next===line)return;
 line=next;
 for(const p of players)if(!p.gk)Object.assign(p,lineups[p.t][line*5+p.i]);
}
function update(dt){
 if(state==='goal'){wait-=dt;if(wait<=0){if(overtime){state='over';msg='Won in overtime';return;}setup(ball.kick);state='play';msg='';}return;}
 if(state!=='play')return;
 time-=dt;
 if(note>0){note-=dt;if(note<=0)msg='';}
 if(time<=0){
  time=0;
  // a drawn playoff game goes on until the next goal
  if(!knockout||score[0]!==score[1]){state='over';msg='Full time';return;}
  if(!overtime){msg='Overtime: next goal wins';note=2;}
  overtime+=dt;
  if(overtime>600){score[rnd(2)]++;state='over';return;}
 }
 changeLines();
 const o=ball.owner;
 if(o)tally.poss[o.t]+=dt;
 for(const p of players){
  p.cd-=dt;
  ai(p,dt);
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  const s=Math.hypot(p.vx,p.vy);if(s>30){p.fx=p.vx/s;p.fy=p.vy/s;}
 }
 for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
  const a=players[i],b=players[j],d=dist(a,b)||1,over=a.r+b.r-d;
  if(over>0){const x=(b.x-a.x)/d*over/2,y=(b.y-a.y)/d*over/2;a.x-=x;a.y-=y;b.x+=x;b.y+=y;}
 }
 for(const p of players){boards(p,0);cage(p,0);cage(p,1);}
 const own=ball.owner;
 if(own){
  ball.x=own.x+own.fx*21;ball.y=own.y+own.fy*21;ball.vx=own.vx;ball.vy=own.vy;
  boards(ball,0);cage(ball,0);cage(ball,1);
  // tackle: an opponent's stick reaching the ball can steal it
  for(const p of players) if(p.t!==own.t&&!own.gk&&p.cd<=0&&Math.hypot(p.x+p.fx*16-ball.x,p.y+p.fy*16-ball.y)<15&&Math.random()<dt*(.8+p.def/30)*(1.4-own.ctl/125)){
   // careless tackles give away a free hit
   if(Math.random()<(100-p.dis)/300){foul(p,own);break;}
   own.cd=.6;take(p);break;
  }
  return;
 }
 for(let step=0;step<4;step++){
  const h=dt/4,px=ball.x;
  ball.x+=ball.vx*h;ball.y+=ball.vy*h;
  for(let t=0;t<2;t++){
   const crossed=t?px<=GX[1]&&ball.x>GX[1]:px>=GX[0]&&ball.x<GX[0];
   if(crossed&&Math.abs(ball.y-GY)<GW-ball.r){goal(1-t);ball.x=GX[t]+(t?14:-14);return;}
   // the open mouth must not act like a wall
   const inMouth=(t?px<=GX[1]:px>=GX[0])&&Math.abs(ball.y-GY)<GW-ball.r;
   if(!inMouth)cage(ball,t);
  }
  boards(ball,.7);
  for(const p of players){
   const d=dist(p,ball)||1,speed=Math.hypot(ball.vx,ball.vy);
   if(p.gk&&d<14+p.gkp/22+ball.r){
    if(ball.shot===1-p.t){ball.shot=null;tally.saves[p.t]++;log(p.t,'Save by '+p.name);}
    if(speed<250+p.gkp*2.5){take(p);p.cd=0;return;}
    const ux=(ball.x-p.x)/d,uy=(ball.y-p.y)/d;ball.vx=ux*speed*.5;ball.vy=uy*speed*.5;ball.x=p.x+ux*(p.r+9);ball.y=p.y+uy*(p.r+9);
   }else if(!p.gk&&p.cd<=0&&d<23+p.ctl/14&&speed<400+p.ctl*2.5){take(p);return;}
  }
 }
 const f=Math.pow(.45,dt);ball.vx*=f;ball.vy*=f;
}
