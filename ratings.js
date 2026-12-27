// ratings the owner sets for real Superliga players. They are stored with the game,
// so every new career that anyone starts uses them.
const RATINGS=new Map();   // team name -> {player name: [rating, potential]}
let rateStore=null,rateTeam='',rateNote='';
const ratingNumber=n=>Number.isInteger(n)&&n>=30&&n<=95;
(async()=>{
 try{
  rateStore=await window.claude?.use('db');
  rateStore?.collection('ratings').onSnapshot(snap=>{
   RATINGS.clear();
   for(const d of snap.docs){
    const v=d.data();if(!v||typeof v.team!=='string'||!v.players)continue;
    const ok=Object.entries(v.players).filter(([,r])=>Array.isArray(r)&&ratingNumber(r[0])&&ratingNumber(r[1]));
    RATINGS.set(v.team,Object.fromEntries(ok));
   }
   if(G?.ratingsPending){applyRatings();delete G.ratingsPending;save();}
   redraw();
  },()=>{});
 }catch(e){rateStore=null;}
})();
// moves every skill until the overall rating is the wanted one
function setRating(p,want,pot){
 for(let n=0;n<60&&rating(p)!==want;n++){
  const step=want-rating(p),by=Math.sign(step)*Math.max(1,Math.abs(step)-1);
  for(const k of[...SKILLS,'gkp'])if(k!=='gkp'||p.gk)p[k]=Math.max(5,Math.min(99,p[k]+by));
 }
 p.pot=Math.max(pot,rating(p));
}
const ratedPlayers=(c,i)=>[...(i?c.players:G.squad),...(!i?(G.loanedOut||[]).map(l=>l.p):[])].filter(p=>p.real&&!p.renamed);
function applyRatings(only){
 G.clubs.forEach((c,i)=>{
  const set=RATINGS.get(c.name);if(!set||c.own||(only&&c.name!==only))return;
  for(const p of ratedPlayers(c,i))if(Object.prototype.hasOwnProperty.call(set,p.name))setRating(p,...set[p.name]);
 });
}
const rosterTeams=()=>G.clubs.map((c,i)=>({c,i})).filter(({c,i})=>!c.own&&ROSTERS[c.name]&&ratedPlayers(c,i).length).sort((a,b)=>a.c.name.localeCompare(b.c.name,'cs'));
function ratingsCard(){
 const teams=rosterTeams(),esc2=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 if(!teams.length)return'';
 const at=teams.find(t=>t.c.name===rateTeam)||teams[0];rateTeam=at.c.name;
 const list=ratedPlayers(at.c,at.i).sort((a,b)=>rating(b)-rating(a));
 const input=(p,k,v,label)=>`<input type="number" min="30" max="95" data-rate="${k}" data-id="${p.id}" value="${Math.max(30,Math.min(95,v))}" data-was="${Math.max(30,Math.min(95,v))}" aria-label="${label} of ${esc2(p.name)}">`;
 return`<div class="card scroll"><h2>Shared ratings <small>only you can change them</small></h2>
 <p>Ratings you save here are used in every new career, also by other people who open the game signed in to Claude, and in your current one. Numbers from 30 to 95.</p>
 ${rateStore?`<div class="filters"><label>Team<select data-rateteam="1">${teams.map(t=>`<option value="${esc2(t.c.name)}" ${t===at?'selected':''}>${esc2(t.c.name)}</option>`).join('')}</select></label><button class="go" data-ratesave="1">Save ratings</button></div>
 ${rateNote?`<p><b>${esc2(rateNote)}</b></p>`:''}
 <table><tr><th class="left">Player</th><th>Position</th><th>Age</th><th>Rating</th><th>Potential</th></tr>${list.map(p=>`<tr><td class="left">${face(p)}${p.name}</td><td>${p.pos}</td><td>${p.age}</td><td>${input(p,'r',rating(p),'Rating')}</td><td>${input(p,'p',Math.max(p.pot,rating(p)),'Potential')}</td></tr>`).join('')}</table>`
 :'<b>Saving is not available in this view. Open the game from your claude.ai link while signed in.</b>'}</div>`;
}
async function saveRatings(){
 if(!isOwner||!rateStore)return;
 const at=rosterTeams().find(t=>t.c.name===rateTeam);if(!at)return;
 const set={...RATINGS.get(rateTeam)};let changed=0;
 for(const p of ratedPlayers(at.c,at.i)){
  const box=k=>document.querySelector(`[data-rate="${k}"][data-id="${p.id}"]`),r=box('r'),pot=box('p');
  if(!r||(r.value===r.dataset.was&&pot.value===pot.dataset.was))continue;
  const value=[+r.value,Math.max(+r.value,+pot.value)];
  if(!value.every(ratingNumber)){rateNote=`${p.name}: use whole numbers from 30 to 95.`;return redraw();}
  set[p.name]=value;changed++;
 }
 if(!changed){rateNote='Nothing changed.';return redraw();}
 try{
  await rateStore.collection('ratings').doc('t'+nameHash(rateTeam)).set({team:rateTeam,players:set});
  RATINGS.set(rateTeam,set);applyRatings(rateTeam);save();
  rateNote=`Saved ${changed} player${changed>1?'s':''} for ${rateTeam}.`;
 }catch(e){rateNote='The ratings were not saved.';}
 redraw();
}
