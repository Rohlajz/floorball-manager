// ---- the Squads page: one door to every team of the club ----
// Opening it first asks which teams you want to see: the men, the women, the juniors or the youth. A second window then shows
// those teams; the one you choose opens as before, and its name stands beside the title of the page. All your teams
// also stand in a row at the top of each of these pages, to go from one to another without the window.
// (squadPick: false, 'ask' while only the question is open, or the group whose teams are listed)
let squadPick=false;
// (the game has no women's teams and no under-17 teams yet: those two cannot be chosen)
const SQUAD_GROUPS=[['men','Men'],['women','Women'],['youth','Juniors (U19)'],['u17','Youth (U17)']];
const groupSquads=g=>g==='men'?['main',...RES.filter(k=>resIndex(k)>=0)]:g==='youth'?juniorSides():[];
const ownSquads=()=>[...groupSquads('men'),...groupSquads('youth')];
function pickGroup(g){
 // the men of a club with one team only: there is nothing to choose from, so it opens at once
 if(g==='men'&&groupSquads(g).length===1){openSquad('main');return;}
 if(g==='men'||g==='youth')squadPick=g;
}
const squadOpen=()=>tab==='Squad'?'main':youthClub?'':RES.includes(youthView)||youthView==='comp'?youthView:youthSide&&isYSide('y'+youthSide.toLowerCase())?'y'+youthSide.toLowerCase():'youth';
const squadWord=k=>k==='main'?'Main team':RES.includes(k)?resName(k):k==='youth'?'U19':'U19 '+YLETTER[k];
function openSquad(k){
 squadPick=false;card=teamShown=null;youthClub=0;
 if(k==='main'){tab='Squad';return;}
 tab='Youth';
 if(RES.includes(k)||k==='comp')youthView=k;
 else{youthView='youth';youthSide=k==='youth'?'':YLETTER[k];}
}
// which of your teams is open, for the title of the page
const squadTitle=()=>{const k=tab==='Squad'||tab==='Youth'?squadOpen():'';return k?` <small><span>${k==='comp'?'Youth competition':squadWord(k)}</span></small>`:'';};
function squadBar(){
 const on=squadOpen();
 return`<div class="row sub squadbar">${ownSquads().map(k=>`<button data-opensquad="${k}" class="${on===k?'on':''}" ${on===k?'aria-current="page"':''}>${squadWord(k)}</button>`).join('')}<button data-opensquad="comp" class="${on==='comp'?'on':''}">Youth competition</button></div>`;
}
function squadPicker(){
 const here=squadOpen();
 const door=k=>{
  const men=k==='main'||RES.includes(k),i=k==='main'?0:men?resIndex(k):0,c=G.clubs[i],list=teamList(k),coach=teamCoach(k);
  const place=men?table(c.div).indexOf(c)+1:0,league=men?divOf(c.div).name:k==='youth'?G.jr?.reg?jrlName(G.jr.reg.k):G.jr?jrDrawn()?JR_GROUPS[jrGroupOf(0)]?.name||'Juniors (U19)':'Qualification for the CE liga':'Juniors (U19)':jrlName(ySide(k).k);
  const strength=Math.round(k==='main'?clubRating(0):men?clubRating(i):youthStrength(juniorClub(k)));
  return`<button data-opensquad="${k}" class="door ${here===k?'on':''}">${crest(G.clubs[0].name,26)}<span><b>${squadWord(k)}</b><small><span>${league}</span>${place&&c.p?` · <span>${place}. place</span>`:''}</small><small><span>${list.length} players</span> · <span>rating ${strength}</span>${coach?` · ${coach.name}`:''}</small></span></button>`;};
 const group=squadPick==='men'||squadPick==='youth'?squadPick:'',names=g=>groupSquads(g).map(k=>`<span>${squadWord(k)}</span>`).join(', ');
 const ask=`<div class="bubble sqask" role="dialog" aria-label="Which teams to show"><div class="bhead"><h2>Your teams</h2><button data-close="1" aria-label="Close">✕</button></div><p>Which teams do you want to see?</p>${SQUAD_GROUPS.map(([g,name])=>g==='women'||g==='u17'?`<button disabled>${name}<small>Not in the game yet</small></button>`:`<button class="${group===g?'on':''}" data-sqgroup="${g}" aria-pressed="${group===g}">${name}<small>${names(g)}</small></button>`).join('')}</div>`;
 const teams=group?`<div class="bubble doors" role="dialog" aria-label="Your teams"><div class="bhead"><h2>${SQUAD_GROUPS.find(x=>x[0]===group)[1]}</h2><button data-close="1" aria-label="Close">✕</button></div>${groupSquads(group).map(door).join('')}${group==='youth'?`<button data-opensquad="comp" class="door more ${here==='comp'?'on':''}"><span><b>Youth competition</b><small>Tables and play-off of the juniors</small></span></button>`:''}</div>`:'';
 return`<div class="shade left" data-close="1"><div class="bubbles sq${group?' open':''}">${ask}${teams}</div></div>`;
}
