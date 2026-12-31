// the start of a career: take over any club in the game, or found your own
let choosing=false,noCareer=false;
const cleanName=s=>s.replace(/[<>&"'|;]/g,'').trim().slice(0,30);
// name: a club from the lists, or a new one (own) that takes the last place in its division
function startCareer(name,div,own,town=''){
 const d=divOf(div),list=namesIn(div),rank=list.indexOf(name);
 newGame({name,div,own,town,level:LEVEL[d.tier]+startForm(name)});
 noCareer=choosing=false;sponsorPick={};historyOpen=null;shownDiv=null;card=teamShown=null;youthClub=0;msgFilter='all';
 G.news=`Welcome to ${name}, coach. You start in the ${d.name}. Check your squad and tactics, then play your first match.`;
 // the first thing you see is the message with the sponsor offers
 inboxSync();sponsorMail();tab='Messages';openMsg=G.messages[0].id;save();
}
function createOwn(){
 const name=cleanName($('ownName').value),town=cleanName($('ownTown').value),div=$('ownDiv').value;
 const taken=Object.keys(TEAMS).some(n=>n.toLowerCase()===name.toLowerCase());
 if(!name||taken){$('ownError').textContent=name?'That club is already in the game. Pick it from the list, or use another name.':'Type a name for your club.';return false;}
 startCareer(name,div,true,town);return true;
}
// B and C teams come with their main club, so a career cannot start with one
const mainClubs=div=>namesIn(div).filter(n=>!pairOf(n)&&!/ II$/.test(n));
function setupScreen(){
 return`${careerButtons()}<div class="card"><h2>Choose your club</h2><span>Take over a club from any league, or make your own.</span>${noCareer?'':'<small>Your current career stays until you pick a club.</small><button data-cancel="1">Back to my career</button>'}</div>
 <div class="card"><h2>Make your own team</h2>
  <label>Club name <input id="ownName" maxlength="30" autocomplete="off"></label>
  <label>Town <input id="ownTown" maxlength="30" autocomplete="off" placeholder="optional"></label>
  <label>Division <select id="ownDiv">${DIVS.filter(d=>d.tier>=4).map(d=>`<option value="${d.id}">${d.name}</option>`).join('')}</select></label>
  <small id="ownError" role="alert"></small><button class="go" data-own="1">Create my team</button></div>
 <div class="card"><h2>${COUNTRY}</h2>${DIVS.filter(d=>mainClubs(d.id).length).map(d=>`<details><summary>${d.name}</summary><div class="teams">${mainClubs(d.id).map(n=>`<button data-take="${d.id}|${n}">${crest(n)}${n}</button>`).join('')}</div></details>`).join('')}</div>`;
}
