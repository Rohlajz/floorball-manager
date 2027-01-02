// injuries and illness while a match is on: decided at the start, felt at their minute
let matchHurt=[],verdicts=[];
const pickTrouble=list=>{let n=Math.random()*list.reduce((s,a)=>s+a[3],0);return list.find(a=>(n-=a[3])<0)||list[0];};
function planHurt(){
 matchHurt=[];verdicts=[];
 const add=(p,t,care)=>{
  if(!p||isOut(p)||Math.random()>=matchRisk(p,care))return;
  const ill=Math.random()<.2;
  matchHurt.push({t,id:p.id,name:tagName(p),ill,what:pickTrouble(ill?ILLNESSES:INJURIES)[0],at:Math.random()*3*PERIOD*.95,done:false});
 };
 // the tired are hurt more often
 for(const p of starters().slice(0,GK1+1))if(p)add(p,0,healthCare());
 for(const p of side(opp).lineup)add(clubFit(opp).find(q=>tagName(q)===p.name),1,1);
}
// the other side sends on its best man who is not dressed
function swapOpponent(h){
 const at=lineups[1].findIndex(p=>p.name===h.name);if(at<0)return;
 const used=new Set(lineups[1].map(p=>p.name)),old=lineups[1][at];
 const q=clubFit(opp).filter(p=>!!p.gk===(at===15)&&!used.has(tagName(p))&&!matchHurt.some(x=>x.done&&x.name===tagName(p))).sort((a,b)=>rating(b)-rating(a))[0];
 if(q)lineups[1][at]={...sharpen([atPos(q,at)],-edge)[0],name:tagName(q),ovr:rating(q),pos:old.pos};
 if(at===15&&players[11]?.gk)Object.assign(players[11],lineups[1][15]);
 dress();
}
// your man goes off; returns the name of whoever takes his place
function swapMine(h){
 const p=teamPool('main').find(x=>x.id===h.id),slot=G.lineup.indexOf(h.id);if(!p)return'';
 p.out={ill:h.ill,back:today()+DAY,inMatch:true};
 if(slot<0){dress();return'';}
 let q=null;
 if(slot===GK1){
  const spare=starters()[GK1+1];
  q=spare&&!isOut(spare)?spare:coverFor(GK1);
  if(q){if(q===spare)G.lineup[GK1+1]=p.id;G.lineup[GK1]=q.id;}
 }else{q=coverFor(slot);if(q)G.lineup[slot]=q.id;}
 relineup(side(0).lineup);newUnits(0,specialFor(starters(),true));
 return q?tagName(q):'';
}
// true when the match has stopped to tell you about one of your own
function hurtTick(quiet){
 if(shootout||!['play','faceoff','halt'].includes(state))return false;
 const h=matchHurt.find(h=>!h.done&&h.at<=played);if(!h)return false;
 h.done=true;
 if(h.t){swapOpponent(h);if(!quiet){msg=`${h.name} is hurt and cannot continue.`;note=3;}return false;}
 const cover=swapMine(h);
 if(quiet)return false;
 pause();
 $('hurt').innerHTML=`<div class="window" role="alertdialog" aria-modal="true" aria-label="Player cannot continue">
 <h2>${h.ill?'🤒':'🤕'} <span>${h.name}</span></h2><p><b>${h.ill?'He is not feeling well and cannot continue.':'He is injured and cannot continue.'}</b></p>
 <p><span>What likely happened:</span> <span>${h.name} ${h.what}.</span></p>
 <p>${cover?`<span>${cover} comes on in his place.</span>`:'<span>His teammates cover for him.</span>'}</p>
 <small>The team doctor will tell you the recovery time after the match.</small>
 <div class="row go-on"><button data-hurtgo="1" class="primary">Continue the match</button><button data-hurtplans="1">Squad and Lineups</button></div></div>`;
 return true;
}
// the whistle has gone: forget the passing marks and remember who was hurt
function hurtTake(){
 const list=matchHurt.filter(h=>h.done);matchHurt=[];$('hurt').innerHTML='';
 for(const p of ownPlayers())if(p.out?.inMatch)delete p.out;
 return list;
}
// the doctor's word once he has examined them
function hurtAfter(list,alone){
 verdicts=[];
 if(!alone)roundHurt(opp);
 for(const h of list){
  const i=h.t?opp:0,p=(h.t?G.clubs[opp].players||[]:teamPool('main')).find(p=>p.id===h.id&&tagName(p)===h.name);
  if(!p||p.out)continue;
  const days=fallOut(p,h.ill,true,i,h.what);
  if(!h.t)verdicts.push({ill:h.ill,name:h.name,what:h.what,days});
 }
}
const doctorNote=(list=kept?kept.verdicts||[]:verdicts)=>list.length?`<div class="card doctor"><h3>Team doctor</h3>${list.map(v=>`<p>${v.ill?'🤒':'🤕'} <span>${v.name} ${v.what}.</span> <span>Days out: ${v.days}.</span></p>`).join('')}</div>`:'';
function closeHurt(){$('hurt').innerHTML='';if(state==='pause')pause();}
$('hurt').onclick=e=>{
 if(e.target.closest('[data-hurtgo]'))closeHurt();
 else if(e.target.closest('[data-hurtplans]')){closeHurt();openPlans();}
};
