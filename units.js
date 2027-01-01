// ---- special teams: the power play, the penalty kill, and six against five ----
// With a man more the side spreads out round the other goal in the shape you chose, keeps to it and lets the ball do
// the work, until somebody is free: best of all at the far post, while the goalkeeper is still on his way across. The
// side that is short stays compact in front of its own goal, blocks the way rather than chases, and hits every ball it
// wins as far away as it can.
const{unitSet,unitAttack,unitCarry,unitGuard,unitSweep}=(()=>{
// every place of a shape round the other goal: how far out from the goal line, how far to the side, and what it is for
const SETUP={
 '1-3-1':[[50,0,'net'],[288,0,'point'],[152,0,'middle'],[172,-166,'wing'],[172,166,'wing']],
 '2-1-2':[[152,0,'middle'],[272,-92,'point'],[272,92,'point'],[74,-116,'low'],[74,116,'low']],
 '2-2-1':[[50,0,'net'],[276,-84,'point'],[276,84,'point'],[158,-166,'wing'],[158,166,'wing']],
 '1-2-2':[[288,0,'point'],[182,-164,'wing'],[182,164,'wing'],[74,-96,'low'],[74,96,'low']],
 Box:[[236,-108,'point'],[236,108,'point'],[78,-108,'low'],[78,108,'low']],
 Diamond:[[268,0,'point'],[160,-154,'wing'],[160,154,'wing'],[50,0,'net']],
 '2-2-2':[[286,-84,'point'],[286,84,'point'],[176,-170,'wing'],[176,170,'wing'],[74,-92,'low'],[74,92,'low']],
 '1-3-2':[[298,0,'point'],[182,-170,'wing'],[166,0,'middle'],[182,170,'wing'],[74,-92,'low'],[74,92,'low']]};
// the same places in front of their own goal for the side that is short
const GUARD={
 Box:[[66,-46],[66,46],[176,-64],[176,64]],Diamond:[[60,0],[116,-84],[116,84],[204,0]],
 Triangle:[[62,0],[156,-58],[156,58]],'Reverse triangle':[[66,-44],[66,44],[172,0]],
 '2-1-2':[[136,0],[68,-52],[68,52],[206,-80],[206,80]],'2-2-1':[[212,0],[66,-48],[66,48],[140,-92],[140,92]],
 '1-2-2':[[62,0],[124,-84],[124,84],[204,-58],[204,58]],'1-3-1':[[212,0],[60,0],[136,0],[138,-98],[138,98]]};
const ATTACK=/^(5v4|5v3|4v3|6v5)$/;
const gate=t=>GX[1-t],way=t=>t?-1:1;
// has the side the ball in front of the other goal, with its special unit out?
function unitSet(t,m){
 const f=m.focus;if(!f||!m.ours||!m.mates?.length||!ATTACK.test(m.mates[0].kind||'')||(f.x-W/2)*way(t)<(m.set?25:80)){m.since=undefined;return m.set=false;}
 return m.set=true;
}
// ---- a man more, without the ball ----
// The shape leans towards the ball. The man at the net and the low one on the other side wait at the far post; the
// wing away from the ball comes in for the pass across
function place(p,m){
 const t=p.t,dir=way(t),list=SETUP[p.plan?.formation]||SETUP[m.mates.length>5?'2-2-2':m.mates.length>4?'1-3-1':'Box'],[front,off,job]=list[p.role]||list[0];
 const b=(m.focus.y-GY)*dir,bf=(gate(t)-m.focus.x)*dir,side=Math.sign(b)||1,wide=Math.abs(b)>42;let f=front,o=off+clamp(b,-160,160)*.1;
 if(job==='net'){o=wide?-side*47:side*16;f=wide?47:64;}
 else if(job==='low'){if(off*b<0&&wide){o=Math.sign(off)*47;f=48;}else{o=Math.sign(off)*(bf<110?124:104);f=bf<110?62:78;}}
 else if(job==='wing'){if(off*b<0&&wide){o=off*.63;f=front*.66;}else o=off+b*.05;}
 else if(job==='middle'){o=clamp(b*.3,-44,44);f=bf<120?132:front;}
 else{o=off*.8+clamp(b,-150,150)*.3;f=bf<120?front-34:front;}
 return{x:gate(t)-dir*f,y:GY+o*dir,job,front:f};
}
function unitAttack(p,dt,sp){
 const m=minds[p.t],at=place(p,m),d=hyp(at.x-p.x,at.y-p.y);
 // from there he looks for the gap where the ball can reach him, never far from his place
 const s=openSpot(p,at.x,at.y,at.job==='net'||at.job==='low'?22:at.job==='point'?30:38),far=dist(p,s);
 goTo(p,s.x+Math.sin(played*1.9+p.i*2.1)*5,s.y+Math.cos(played*1.6+p.i*1.7)*6,sp*(d>130?1.06:far>60?1:far>26?.82:.5),dt);
}
// ---- a man more, with the ball ----
// the passes are hard and flat (HARD): past a stick before it is down, and across before the goalkeeper is there
const WANT={Patient:.15,Normal:.11,'On sight':.065},HARD=1.36,LOST=.075;
function unitCarry(p,dt,sp,tac){
 const m=minds[p.t],t=p.t,dir=way(t),g=gate(t),at=place(p,m),foes=m.foes,near=Math.min(999,...foes.map(q=>dist(p,q))),held=played-(p.since0??played),front=(g-p.x)*dir;
 if(!(m.since<=played))m.since=played;
 // pressed he gets away from the man; otherwise he stays about where he is, his face to the goal and the ball moving
 const off=hyp(at.x-p.x,at.y-p.y);
 if(near<56||off>120&&near<90)carryOn(p,dt,sp,false);
 else{
  const close=at.job==='net'||at.job==='low',x=close?p.x:at.x,y=GY+(at.y-GY)*(at.job==='wing'?.86:1);
  goTo(p,p.x+clamp(x-p.x,-60,60)+Math.sin(played*2.3+p.i)*9,p.y+clamp(y-p.y,-60,60)+Math.cos(played*1.7+p.i)*12,sp*(off>110?.95:.58),dt);
  if(near>75)turnTo(p,g,GY,.9);
 }
 if((p.mull-=dt)>0)return true;
 p.mull=.06+(100-p.int)/800;
 // the longer it has gone round, and the less time is left, the less he waits for the perfect chance
 const left=pulled[t]?time:Math.min(99,...penalties.filter(n=>n.t!==t&&!n.even).map(n=>n.left)),hurry=Math.max(clamp(1-left/3,0,1),clamp((played-m.since-2)/7,0,1)),haze=()=>1+(Math.random()-.5)*(100-p.int)/90;
 const squeezed=clamp((60-near)/40,0,1),sight=inTheWay(p,p.x,p.y),mine=front>26?(goalOdds(t,p.x,p.y)*sight*(1-.25*squeezed)+(sight===1&&screened(p)?.045:0))*haze():0;
 let chance=null,best=0,round=null,most=-1e9,safe=null,sure=0;
 for(const r of m.mates){
  if(r===p||r.coming)continue;
  const d0=dist(p,r),fly=d0/(clamp(d0*1.7+170,320,620)*HARD),x=clamp(r.x+r.vx*fly*.8,M+14,W-M-14),y=clamp(r.y+r.vy*fly*.8,M+14,H-M-14),d=hyp(x-p.x,y-p.y);if(d<46)continue;
  let odds=passOdds(p,x,y,d),open=150;for(const f of foes)open=Math.min(open,hyp(f.x+f.vx*fly-x,f.y+f.vy*fly-y));
  if(open<36)odds*=.35+open/56;
  // what it is worth when it arrives, less what it costs when it does not
  const shot=(g-x)*dir>22?goalOdds(t,x,y,fly)*inTheWay(p,x,y)*(open<30?.65:1):0,v=(odds*shot-(1-odds)*LOST)*haze();
  if(v>best){best=v;chance=r;}
  if(odds>sure){sure=odds;safe=r;}
  // a pass that only keeps the ball moving: safe, to a free man, and best to the other side, which pulls them apart
  const c=odds*1.3+Math.min(open,90)/320+Math.min(.2,Math.abs(y-p.y)/900)-(r===p.from?.2:0)+shot*.8+(Math.random()-.5)*.2;
  if(odds>.78&&open>36&&c>most){most=c;round=r;}
 }
 const want=(WANT[tac.shoot]||WANT.Normal)*(1-.6*hurry);
 const give=(q,fed)=>{turnTo(p,q.x,q.y,.9);q.from=p;passTo(p,q,near>50,HARD);if(fed)q.fed=played+1;return true;};
 // somebody can score from it
 if(chance&&best>Math.max(mine*1.02,want*.55))return give(chance,true);
 if(mine>=want){faceGoal(p);shoot(p,Math.random()*.45+.45);return true;}
 if(near<36&&safe&&sure>.5)return give(safe,false);
 if(held>.16+(100-p.int)/500&&round)return give(round,false);
 if(held>1.3&&mine>want*.45){faceGoal(p);shoot(p,Math.random()*.5+.4);}
 return true;
}
// ---- a man short ----
// Where he belongs: the shape slides with the ball and comes back with it, and is never left by more than a few steps
function post(p,f){
 const dir=way(p.t),own=GX[p.t],list=GUARD[p.plan?.formation]||GUARD.Box,[front,off]=list[p.role]||list[0],bf=(f.x-own)*dir,b=(f.y-GY)*dir;
 const deep=clamp((bf-235)*.36,-16,150),low=front<90;
 return{x:own+dir*(front+deep*(low?.75:1)),y:GY+(off+clamp(b,-170,170)*(low?.24:.36))*dir,low};
}
function unitGuard(p,dt,sp,tac,have){
 const m=minds[p.t],dir=way(p.t),own=GX[p.t],f=m.focus||ball,c=m.key&&m.key.t!==p.t?m.key:null,at=post(p,f);let x=at.x,y=at.y,leash=34,quick=false;
 if(have&&ball.owner!==p){const s=openSpot(p,x,y,50);goTo(p,s.x,s.y,sp*(dist(p,s)>80?1:.8),dt);return;}
 const goalward=(q,gap)=>{const gx=own+dir*14-q.x,gy=GY-q.y,d=hyp(gx,gy)||1;return[q.x+gx/d*gap,q.y+gy/d*gap];};
 if(c&&!c.gk&&c!==freeHit&&(c.x-own)*dir<430){
  // the one whose part it is steps up to him, only so far that no shot and no easy pass gets through
  const mates=m.mates.filter(q=>q.down&&!q.leaving),near=mates.map(q=>({q,a:post(q,f)})).sort((a,b)=>hyp(a.a.x-c.x,a.a.y-c.y)-hyp(b.a.x-c.x,b.a.y-c.y))[0]?.q,deep=hyp(c.x-own,c.y-GY);
  if(near===p){
   const gap=deep<120?20:deep<175?34:{High:42,Normal:52,Low:64}[tac.press]||58;
   [x,y]=goalward(c,gap);leash=deep<150?74:tac.press==='High'?78:58;p.presses=deep<150;quick=true;
  }else{
   // the others stand in the way of a pass to the most dangerous man near them
   const q=m.foes.filter(q=>q!==c&&hyp(q.x-at.x,q.y-at.y)<96).sort((a,b)=>goalOdds(b.t,b.x,b.y,.3)-goalOdds(a.t,a.x,a.y,.3))[0];
   if(q){const bx=c.x-q.x,by=c.y-q.y,b=hyp(bx,by)||1,[gx,gy]=goalward(q,20);x=at.x+(gx+bx/b*16-at.x)*.7;y=at.y+(gy+by/b*16-at.y)*.7;leash=at.low?52:40;}
  }
 }
 const dx=x-at.x,dy=y-at.y,d=hyp(dx,dy);if(d>leash){x=at.x+dx/d*leash;y=at.y+dy/d*leash;}
 const far=hyp(x-p.x,y-p.y);
 // they shuffle across with their faces to the ball; only a long way from their places do they run
 goTo(p,clamp(x,M+24,W-M-24),clamp(y,M+24,H-M-24),sp*(far>115?1.04:quick?.78:far>40?.68:.5),dt);
}
// The ball is his: away with it, as far as it will go, to the side where nobody stands. With the other goal empty he
// may try that instead. Gives back false when he is through on his own
function unitSweep(p,dt,sp){
 const t=p.t,dir=way(t),front=(GX[1-t]-p.x)*dir,foes=minds[t].foes,near=Math.min(999,...foes.map(q=>dist(p,q)));
 if(breakaway(p))return false;
 carryOn(p,dt,sp,true);
 if((p.mull-=dt)>(near<70?.12:0))return true;
 if(emptyNet(t)&&front>120&&laneGap(p,{x:GX[1-t],y:GY})>22&&Math.random()<.62){netShot(p);return true;}
 let best=0,most=-1e9;
 for(let k=-5;k<=5;k++){
  const a=k*.17,x=p.x+Math.cos(a)*dir*330,y=p.y+Math.sin(a)*330,wall=Math.max(0,M+6-y,y-(H-M-6));
  const s=Math.min(70,laneGap(p,{x,y}))+Math.abs(y-GY)*.08-wall*.14-Math.abs(k)*1.5+Math.random()*12;
  if(s>most){most=s;best=a;}
 }
 turnTo(p,p.x+Math.cos(best)*dir*99,p.y+Math.sin(best)*99,1.2);
 release(p,Math.cos(best)*dir*100,Math.sin(best)*100,690+p.phy*1.3+Math.random()*80);
 ball.h=.12;ball.vh=3.6+Math.random()*1.5;ball.shot=null;ball.passed=null;p.cd=.5;
 return true;
}
return{unitSet,unitAttack,unitCarry,unitGuard,unitSweep};
})();
