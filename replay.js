// the last seconds of play are kept, so that they can be watched again
const KEEP=12,REWIND=10,RATES=[.25,.5,1,2];
let reel=[],reelTime=0,replay=null;
const copyMan=p=>({...p,hop:p.hop&&{...p.hop},deke:p.deke&&{...p.deke},save:p.save&&{...p.save}});
function clearReel(){reel=[];reelTime=0;}
function keepFrame(dt){
 // (a timeout is left out: play goes on exactly from where it stopped)
 if(['off','pause','break','over','party','timeout'].includes(state)||state==='goal'&&party&&party.clock>1.1)return;
 reelTime+=dt;
 if(state==='goal'&&party&&party.stamp===null)party.stamp=reelTime;
 const last=reel[reel.length-1];
 if(last&&reelTime-last.at<1/31)return;
 reel.push({at:reelTime,state,men:players.map(copyMan),ball:{...ball},owner:players.indexOf(ball.owner),free:players.indexOf(freeHit)});
 while(reel[0].at<reelTime-KEEP)reel.shift();
}
// the picture as it was at one moment, smoothed between the two nearest records
function showMoment(at,dt){
 let lo=0,hi=reel.length-1;
 while(hi-lo>1){const mid=lo+hi>>1;reel[mid].at<=at?lo=mid:hi=mid;}
 const a=reel[lo],b=reel[hi],k=b.at>a.at?clamp((at-a.at)/(b.at-a.at),0,1):0;
 const between=(m,n)=>{const out={...m};if(n&&hyp(n.x-m.x,n.y-m.y)<60){out.x+=(n.x-m.x)*k;out.y+=(n.y-m.y)*k;
  // (the blade of his stick moves between the two as well)
  if(m.sx!==undefined&&n.sx!==undefined){out.sx+=(n.sx-m.sx)*k;out.sy+=(n.sy-m.sy)*k;out.sh=(m.sh||0)+((n.sh||0)-(m.sh||0))*k;}}return out;};
 const now={players,ball,state,freeHit,speed};
 players=a.men.map((m,i)=>between(m,b.men[i].id===m.id?b.men[i]:null));
 ball=between(a.ball,b.ball);ball.h=(a.ball.h||0)*(1-k)+(b.ball.h||0)*k;ball.owner=players[a.owner]||null;
 state=a.state;freeHit=players[a.free]||null;speed=1;
 // whatever happens while it is drawn, the match itself goes on from where it was
 try{drawView(dt);}finally{({players,ball,state,freeHit,speed}=now);}
}
function startReplay(goal){
 if(reel.length<20)return false;
 const end=reel[reel.length-1].at;
 let from=Math.max(reel[0].at,end-REWIND),to=end;
 if(goal){
  to=Math.min(end,goal+1.1);from=Math.max(reel[0].at,goal-6);
  // no further back than the face-off the move started from
  for(const f of reel)if(f.state==='faceoff'&&f.at<goal&&f.at>from)from=f.at;
 }
 replay={from,to,at:from,goal,playing:true,rate:1,jump:true,camera};
 if(goal)camera=3;
 $('match').classList.add('replaying');$('match').classList.toggle('goalreplay',!!goal);
 replayButtons();
 return true;
}
function endReplay(){
 if(!replay)return;
 camera=replay.camera;replay=null;
 $('match').classList.remove('replaying','goalreplay');
}
function replayButtons(){
 $('rplay').textContent=replay.playing?'❚❚ Pause':'▶ Play';
 $('rcam').textContent='Camera: '+CAMERAS[camera];
 for(const b of $('rrate').children)b.classList.toggle('on',+b.dataset.rate===replay.rate);
}
// one screen frame of a replay
function stepReplay(dt){
 const r=replay;let rate=r.rate;
 // the goal itself is shown slowly
 if(r.goal&&r.at>r.goal-1.3&&r.at<r.goal+.4)rate=.4;
 if(r.playing){
  r.at+=dt*rate;
  if(r.at>=r.to){
   r.at=r.to;
   if(r.goal){endReplay();return;}
   r.playing=false;replayButtons();
  }
 }
 showMoment(r.at,r.jump?1:r.playing?dt*rate:0);r.jump=false;
 $('rseek').value=Math.round((r.at-r.from)/((r.to-r.from)||1)*1000);
 const back=(r.to-r.at).toFixed(1);if($('rleft').textContent!=='−'+back+' s')$('rleft').textContent='−'+back+' s';
}
// the button in the top corner: past the celebration, or out of the goal replay
function skipLabel(){
 const show=!!(replay&&replay.goal)||!replay&&(state==='goal'&&!!party&&!party.shown||state==='party');
 const text=replay?'Skip replay ⏭':'Skip celebration ⏭',el=$('rskip');
 if(el.hidden===show)el.hidden=!show;
 if(show&&el.textContent!==text)el.textContent=text;
}
$('rskip').onclick=()=>{if(replay)endReplay();else if(party){party.lap=null;party.t=party.end;}};
$('replaybtn').onclick=e=>{startReplay(null);e.target.blur();};
$('rplay').onclick=e=>{
 if(!replay.playing&&replay.at>=replay.to){replay.at=replay.from;replay.jump=true;}
 replay.playing=!replay.playing;replayButtons();e.target.blur();
};
$('rseek').oninput=e=>{replay.at=replay.from+(replay.to-replay.from)*e.target.value/1000;replay.playing=false;replay.jump=true;replayButtons();};
$('rrate').onclick=e=>{const v=+e.target.dataset.rate;if(v){replay.rate=v;replayButtons();}e.target.blur();};
$('rcam').onclick=e=>{camera=(camera+1)%CAMERAS.length;replay.jump=true;replayButtons();e.target.blur();};
$('rclose').onclick=()=>endReplay();
