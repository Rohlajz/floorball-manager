// Penalty shots: a duel between two people who think. The taker starts with a plan that suits his own hands and this
// goalkeeper, and on the way in he keeps looking up: has the goalkeeper come out or stayed back, has he moved, has he
// gone down? Each time he weighs a shot now against what he could still try. The goalkeeper decides how far he comes
// out, waits or goes early, may throw himself at the ball, and both remember what was tried before.
const{penaltyRun,penaltyOver}=(()=>{
 // how fast it all goes: a calmer run gives both of them time to look and to answer
 const LANE=26,CALM=.8;
 const roll=(a,b)=>a+Math.random()*(b-a),mix2=(a,b,k)=>a*k+b*(1-k);
 // his hands, his shot, and what the goalkeeper has against them; a confident man has a little more of everything
 const hands=p=>mix2(p.ctl,p.int,.62)+shot.nerve*.15,hits=p=>mix2(p.sho,p.int,.76)+shot.nerve*.15,wall=k=>mix2(keeping(k),k.int,.6);
 // what this side has tried against this goalkeeper so far, and what the man himself did last time
 const before=()=>shootout?shootout.list.filter(x=>x.t===shot.t&&x.way):[];
 function plan(){
  const{p,keeper:k}=shot,seen=before(),last=seen.filter(x=>x.name===p.name).pop(),edge=hands(p)-hits(p);
  // an early shot, the stick up as for a shot, the ball shown here and pulled there, or running at him until he moves
  const ways={early:.95*Math.exp(-edge/17),windup:1.15*Math.exp(-edge/45),sweep:1.25*Math.exp(edge/17),wait:.55*Math.exp((p.int-60)/17)};
  // he does not repeat what failed, and not often what the goalkeeper has just seen from him
  for(const x of seen)if(ways[x.way])ways[x.way]*=x.scored?1.08:.72;
  if(last&&ways[last.way])ways[last.way]*=last.scored?.6:.4;
  // the cleverer he is, the surer he takes what suits him best
  const sharp=.8+p.int/75,list=Object.entries(ways).map(([w,x])=>[w,x**sharp]);
  let r=Math.random()*list.reduce((s,x)=>s+x[1],0),way=list[0][0];for(const[w,x]of list){way=w;if((r-=x)<0)break;}
  // he would rather finish on his forehand, unless he did so the last time; poor hands nearly always do
  const fore=bladeSide(p)*(shot.t?-1:1),side=last&&last.side&&Math.random()<.65?-last.side:Math.random()<clamp(1.02-p.ctl/180,.52,.85)?fore:-fore;
  Object.assign(shot,{plan:way,side,stage:'run',clock:0,age:0,eye:(Math.random()+Math.random()-1)*(112-p.int)/170,look:.35,keeperLook:.3,tries:0,bitten:0,down:0,lunged:false,refused:false,how:'',back:0,was:null,
   // where he first tries something: a shooter from further out
   from:way==='early'?roll(128,178):way==='windup'?roll(118,146):way==='sweep'?roll(92,118):roll(74,92),
   // what the goalkeeper makes of him: he comes out to a shooter and stays back against good hands, if he knows
   depth:clamp(-edge*.22+roll(-1,1)*(108-k.int)*.09,-6,8),
   // a cool one waits; a nervous one goes before he has to
   cool:clamp(.5+(wall(k)-68)/95+roll(-.14,.14),.12,.94),dare:roll(.2,1)});
  Object.assign(p,{deke:null,reach:21,side:0,guard:false,slap:false,swing:0});k.bite=null;
  // now and then a careless taker breaks a rule: he pulls back, or lifts the ball too high
  const slip=Math.random();
  shot.pull=slip<.004+(200-p.dis-p.ctl)/6000;shot.flick=!shot.pull&&slip>1-(.002+(100-p.dis)/9000);
 }
 // how near to where he aims the ball goes
 const miss=(p,front)=>(1.7+(100-p.sho)*.048+front*.01+(shot.stage==='sweep'?(100-p.ctl)*.018:0))*GS;
 const pace=(p,front)=>350+p.sho*1.5+(front<70?.35:.72)*380;
 // How likely a shot from where the ball is now would go in: to one side (0 is through his legs), close to the post
 // or safely inside it, low or high. It is worked out the way the save itself is, from where the goalkeeper is and
 // which way he is moving, over all the places the ball may end up when he aims there
 const SPOTS=[[-1.6,.11],[-.8,.24],[0,.3],[.8,.24],[1.6,.11]];
 function odds(s,inside,high){
  const{p,keeper:k,t}=shot,dir=t?-1:1,line=GX[1-t],front=(line-ball.x)*dir,v=pace(p,front),gap=(k.x-ball.x)*dir;
  if(front<14)return 0;
  const at=clamp(gap/front,0,1),time=Math.max(.01,gap/v),slow=reaction(k)+(shot.bitten>0?.06:0),late=time-slow,err=miss(p,front),ky=k.y+(shot.bitten>0?k.vy*Math.min(time,slow)*.8:0),slides=SLIDE*(.72+k.mov/280)*Math.max(0,late)*.8;
  let sum=0;
  for(const[z,w]of SPOTS){
   const end=s*(GW-inside*GS)+z*err,wide=Math.abs(end)-(GW-POST_R);if(wide>1.5)continue;
   const y=ball.y+(GY+end-ball.y)*at;
   sum+=w*(wide>0?.5:1)*(gap<4?1:1-saveChance(k,Math.max(0,Math.abs(y-ky)-slides),high?1.1:.1,late));
  }
  return sum*(high?.93:1);
 }
 function best(){
  let b={s:1,inside:8,high:false,odds:-1};
  for(const s of[1,-1,0])for(const high of[false,true])for(const inside of[5,8.5]){if(!s&&(high||inside>5))continue;const o=odds(s,inside,high);if(o>b.odds)b={s,inside,high,odds:o};}
  return b;
 }
 // what he can still hope for by going on, from his hands and how much room is left
 function hope(front){
  const{p,keeper:k}=shot,edge=hands(p)-wall(k),base=shot.plan==='early'?.3:.42+edge/230;
  if(shot.stage==='run')return shot.plan==='early'&&front<shot.from?base-.02-(shot.from-front)*.0035:Math.max(base,.34);
  if(shot.stage==='sell')return .66;
  return front<46?0:clamp(base+.06-(70-Math.min(70,front))*.012,0,.7);
 }
 function shootNow(o){
  const{p,keeper:k,t}=shot,dir=t?-1:1,line=GX[1-t],front=(line-ball.x)*dir,at={x:p.x,y:p.y};
  const fooled=shot.bitten>0||shot.down>0;
  shot.how=!o.s?'through his legs':shot.lunged?'went round the goalkeeper':fooled?'sent the goalkeeper the wrong way':shot.stage==='sweep'?'pulled it round the goalkeeper':Math.abs(k.vy)>45&&Math.sign(k.vy)!==o.s?'shot against his movement':o.high?'high into the corner':front>110?'an early shot into the corner':'low into the corner';
  p.deke=null;p.slap=false;p.swing=0;p.fx=dir;p.fy=0;shot.taken=true;shot.aimed=o.s;shot.est=[o.odds,shot.stage,front,shot.bitten>0,o.s,o.high];
  p.x=ball.x-dir*8;p.y=ball.y;shoot(p,.5);p.x=at.x;p.y=at.y;
  const v=pace(p,front),aim=GY+o.s*(GW-o.inside*GS)+gauss()*1.35*miss(p,front),a=Math.atan2(aim-ball.y,line-ball.x),time=Math.max(.05,hyp(line-ball.x,aim-ball.y)/v);
  ball.vx=Math.cos(a)*v;ball.vy=Math.sin(a)*v;
  const want=o.high?1.1+gauss()*(.07+(100-p.sho)*.0042):.07+Math.abs(gauss())*.14;
  ball.vh=Math.max(0,(want+GRAVITY*time*time/2)/time);
 }
 // ---- the goalkeeper ----
 // Does he fall for it? Good hands sell it. A good goalkeeper waits, and he knows what he has seen before
 function bait(stick){
  const{p,keeper:k}=shot;if(shot.asked===shot.tries)return;shot.asked=shot.tries;
  const known=before().filter(x=>x.way===shot.plan).length;
  const sold=clamp(.23+(hands(p)-wall(k))/85+shot.nerve/260-.34*(shot.cool-.5)-.13*shot.tries-.09*Math.min(3,known),.05,.55);
  // one who has read it does not follow the ball: he stays where it has to come back to
  if(Math.random()>sold){shot.refused=true;k.bite={y:0,until:1e9};return;}
  goes(-shot.side,stick);
 }
 // he commits himself to one side: a leg goes out, or he drops for a shot that does not come
 function goes(side,drops){
  const k=shot.keeper,long=roll(.3,.42)+(100-k.int)/420;
  shot.bitten=long;shot.down=drops?long*.75:long*.45;shot.refused=false;
  k.bite={y:side*GW*(drops?.5:.74),until:1e9};k.save={side:side*k.fx||1,reach:drops?.3:.7,high:false,left:long};
 }
 function keeperThinks(front){
  const{p,keeper:k,t}=shot,dir=t?-1:1,gap=(k.x-ball.x)*dir,d=dist(k,ball);
  if(shot.bitten>0||shot.lunged)return;
  // one who cannot wait goes before the taker has done anything
  if(shot.stage!=='sell'&&front<108&&front>40&&Math.random()<(1-shot.cool)*.05){goes(Math.random()<.5+(ball.y-GY)/60?1:-1,false);return;}
  // he throws himself at a ball that comes within his reach, the surer when the man is busy with a move
  if(gap>6&&d<48&&!shot.lunged){
   const sure=clamp(.4+(wall(k)-hands(p))/75+(48-d)*.008-(shot.stage==='sweep'?.06:0),.06,.7);
   if(Math.random()>.14+shot.dare*.4||sure+roll(-1,1)*(105-k.int)/350<.3)return;
   shot.lunged=true;
   const away=clamp((ball.y-k.y)/30,-1,1);k.save={side:Math.sign(away*k.fx)||1,reach:Math.abs(away),high:false,lunge:true,left:.8};
   if(Math.random()<sure){shot.how='the goalkeeper took the ball off him';take(k);return;}
   shot.bitten=.75;shot.down=.75;k.bite={y:k.y-GY,until:1e9};
  }
 }
 // ---- the run ----
 function penaltyRun(dt){
  if(!shot.plan)plan();
  const{p,keeper:k,t}=shot,dir=t?-1:1,line=GX[1-t],{side}=shot;
  // body or ball must go forward: the two of them going back at once is not allowed
  if(shot.was){
   const body=(p.x-shot.was[0])*dir<-.05,puck=(ball.x-shot.was[1])*dir<-.05;
   shot.back=body&&puck?shot.back+dt:0;
   if(shot.back>.1)return disallowShot('body and ball went back');
  }
  shot.was=[p.x,ball.x];
  if(shot.flick&&shot.stage!=='run'&&shot.age>.2){
   const z=KNEE+.05+Math.random()*.9;ball.h=z;ball.vh=1;
   return disallowShot('high stick',z>HIP);
  }
  shot.clock+=dt;shot.age+=dt;
  if(shot.bitten>0&&(shot.bitten-=dt)<=0)k.bite=null;
  if(shot.down>0)shot.down-=dt;
  const front=(line-p.x)*dir,near=(line-ball.x)*dir,quick=mix2(p.ctl,p.phy,.6);
  // forward all the way, at a pace he can still do something with the ball
  const head=(y,speed)=>{const dx=dir*90,dy=y-p.y,l=hyp(dx,dy)||1;steer(p,dx/l,dy/l,speed*PACE*CALM,dt);};
  const next=stage=>{shot.stage=stage;shot.age=0;shot.look=Math.min(shot.look,.1);if(!(shot.bitten>0))k.bite=null;if(stage==='sell')shot.refused=false;};
  const lean=(a,wide)=>{p.deke={lean:a,wide:!!wide,start:played};};
  if(shot.refused&&k.bite&&!(shot.bitten>0))k.bite.y=(ball.y-GY)*clamp((line-k.x)*dir/Math.max(near,20),0,1)*.6;
  // the goalkeeper weighs things up every now and then
  if((shot.keeperLook-=dt)<=0){shot.keeperLook=.1+(100-k.int)/900;keeperThinks(near);if(ball.owner!==p)return;}
  // so does the taker: he looks at the goalkeeper, and a shot has to be better than what he could still do
  p.look=Math.atan2(k.y-p.y,k.x-p.x);
  if((shot.look-=dt)<=0){
   shot.look=.055+(100-p.int)/520;
   const o=best(),see=shot.eye*.8,ready=shot.stage==='run'?near<215:shot.stage==='sell'?shot.age>.16:shot.age>.1;
   if(ready&&!shot.pull&&near<215&&o.odds+see>hope(near)){shootNow(o);return;}
  }
  if(near<34&&!shot.pull){shootNow(best());return;}
  if(shot.pull&&shot.stage!=='run'&&shot.age>.1){
   // he loses his way and draws back with the ball
   p.vx=-dir*95;p.vy*=.9;lean(side*.3);
  }else if(shot.stage==='run'){
   // small touches on the way in, and a little to the side he does not want to finish on, to open the other one
   const c=shot.clock,calm=clamp((front-60)/120,0,1);lean(Math.sin(c*7)*.42*(.4+.6*calm));
   head(GY-side*LANE*clamp((330-front)/170,0,1)+Math.sin(c*2.1)*12,(front<150?104:126)+p.phy*.42);
   if(near<shot.from&&shot.plan!=='early'||near<92)next('sell');
  }else if(shot.stage==='sell'){
   const stick=shot.plan==='windup'&&!shot.tries,long=stick?.4:.34;
   if(stick&&!shot.wound){shot.wound=true;p.swing=.3;p.slap=true;}
   // the ball and the shoulders go one way
   lean(-side*(stick?.6:1));head(p.y-side*(stick?4:24),(stick?86:100)+p.phy*.3);
   if(shot.age>.1)bait(stick);
   if(shot.age>long){
    p.slap=false;shot.tries++;
    // he did not fall for it: good hands try him once more, the other way round
    if(shot.refused&&!shot.bitten&&near>82&&shot.tries<2&&Math.random()<clamp((hands(p)-48)/48,.05,.8)){shot.side=-side;next('sell');}
    else next('sweep');
   }
  }else{
   // across it goes, one hand on the stick, far out from his body
   lean(side,true);head(p.y+side*(18+quick*.14),92+p.phy*.34);
  }
  if(shot&&!shot.taken){
   p.x+=p.vx*dt;p.y+=p.vy*dt;boards(p,0);
   p.fx=dir;p.fy=0;
   carry(p);
  }
 }
 // what people say about it afterwards
 function penaltyOver(scored){
  if(scored)return shot.how;
  if(ball.owner===shot.keeper||shot.saved)return shot.lunged&&shot.how.startsWith('the goalkeeper')?shot.how:shot.refused?'the goalkeeper waited and read it':'good save';
  return shot.post?'hit the post':shot.taken?'missed the goal':'';
 }
 return{penaltyRun,penaltyOver};
})();
