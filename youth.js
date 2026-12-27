// junior (U19) teams: one for every club; their competitions are in juniors.js
const YOUTH_START=9,YOUTH_MAX=12,YOUTH_AGE=19;
let youthClub=0; // whose youth team is shown under the league table

function makeYouth(level,gk){
 const p=makePlayer(level,gk);
 p.age=15+rnd(4);p.pot=Math.min(95,rating(p)+12+rnd(28));return p;
}
// your academy decides how good your newcomers are
const youthLevel=i=>youthBase(i)+(i===0?(G.fac.academy-1)*4+Math.round(staffPower('yscout')*2):0);
function fillYouth(c,i){
 while(c.youth.length<YOUTH_START)c.youth.push(makeYouth(youthLevel(i),c.youth.filter(p=>p.gk).length<2));
}
const emptyRecord=()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
// also gives youth teams to careers saved before they existed
function addYouth(){
 G.clubs.forEach((c,i)=>{if(!c.youth){c.youth=[];fillYouth(c,i);}c.yt=c.yt||emptyRecord();});
}
// the best six by rating play: five skaters and a goalkeeper
function youthStrength(c){
 const best=gk=>c.youth.filter(p=>p.gk===gk).map(rating).sort((a,b)=>b-a);
 const six=[...best(false).slice(0,5),best(true)[0]||25];
 return six.reduce((s,r)=>s+r,0)/6;
}
// some development for every junior after each of your matches
function youthRound(){
 G.clubs.forEach((c,i)=>{
  const chance=i===0?(.3+G.fac.academy*.07)*(1+staffPower('youth')*.07+staffPower('yassist')*.04):.35;
  for(const p of c.youth){
   if(rating(p)<p.pot&&Math.random()<chance*.3*(i===0&&p.gk?1+staffPower('ygk')*.1:1))develop(p);
   if(i===0&&p.phy<95&&Math.random()<staffPower('yfit')*.01)p.phy++;
  }
 });
}
// end of season: everyone gets older and new juniors arrive
function youthNewSeason(){
 let left=[];
 G.clubs.forEach((c,i)=>{
  c.yt=emptyRecord();
  c.youth.forEach(p=>p.age++);
  if(i){
   // other clubs age their first team and move up their best juniors
   if(realOnly(c)){c.players=c.players.filter(p=>++p.age<=33);callUp(i,c.players);}
   else c.players.forEach((p,k)=>{if(++p.age>33){c.players[k]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});}});
   for(const p of[...c.youth].sort((a,b)=>rating(b)-rating(a)).slice(0,3)){
    const weakest=c.players.filter(q=>q.gk===p.gk).sort((a,b)=>rating(a)-rating(b))[0];
    if(rating(p)>rating(weakest)){c.players[c.players.indexOf(weakest)]=p;c.youth=c.youth.filter(q=>q!==p);}
   }
  }
  if(i===0)left=c.youth.filter(p=>p.age>YOUTH_AGE).map(p=>p.name);
  c.youth=c.youth.filter(p=>p.age<=YOUTH_AGE);
  fillYouth(c,i);
 });
 return left.length?` Too old for the youth team and gone: ${left.join(', ')}.`:'';
}
function youthScreen(){
 const i=youthClub,c=G.clubs[i];
 const action=p=>i===0
  ?`<td><button data-promote="${p.id}" ${G.squad.length<MAX?'':'disabled'}>Promote</button> <button data-release="${p.id}" ${c.youth.filter(q=>q.gk===p.gk).length>(p.gk?1:5)?'':'disabled'}>Release</button></td>`
  :`<td><button data-scout="${p.id}" ${G.money>=value(p)&&G.budget.transfer>=value(p)&&G.clubs[0].youth.length<YOUTH_MAX?'':'disabled'}>Sign ${eur(value(p))}</button></td>`;
 return`${jrCompetition()}
 <div class="card scroll"><h2>${crest(c.name,28)}${c.name} U19 <small>${c.youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(c))}</small></h2>
 <table><tr><th>Player</th><th>Age</th><th title="Current rating">Now</th><th title="Potential rating">Pot</th><th></th></tr>${[...c.youth].sort((a,b)=>potRange(b)[1]-potRange(a)[1]).map(p=>`<tr><td><button class="name" data-card="${p.id}">${tagName(p)}</button> <small>${p.pos}${p.gk?'':' '+p.hand}</small></td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td>${action(p)}</tr>`).join('')}</table></div>
 <small>${i===0?'Youth players earn no wage. Promote them to use them in matches; they leave at 20 if you do not.':'Signing a player from another club puts him in your youth team.'} Click a team in the league to see its players.</small>`;
}
function youthAction(d){
 const mine=G.clubs[0];
 if(d.youth!==undefined)youthClub=+d.youth;
 else if(d.promote){
  const p=mine.youth.find(q=>q.id==d.promote);if(G.squad.length>=MAX)return;
  mine.youth=mine.youth.filter(q=>q!==p);G.squad.push(p);p.fit=100;
 }else if(d.release)mine.youth=mine.youth.filter(q=>q.id!=d.release);
 else if(d.scout){
  const c=G.clubs[youthClub],p=c.youth.find(q=>q.id==d.scout);
  if(!p||G.money<value(p)||mine.youth.length>=YOUTH_MAX)return;
  if(value(p)>G.budget.transfer)return;book('buys',value(p));G.budget.transfer-=value(p);c.youth=c.youth.filter(q=>q!==p);mine.youth.push(p);fillYouth(c,youthClub);
 }
}
