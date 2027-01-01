// ---- the Squads page: one door to every team of the club ----
// Opening it shows a window with all your teams; the one you choose opens as before, and its name stands beside the
// title of the page. To go to another team, open the window again.
let squadPick=false;
const ownSquads=()=>['main',...RES.filter(k=>resIndex(k)>=0),...juniorSides()];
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
function squadPicker(){
 const here=squadOpen();
 const door=k=>{
  const men=k==='main'||RES.includes(k),i=k==='main'?0:men?resIndex(k):0,c=G.clubs[i],list=teamList(k),coach=teamCoach(k);
  const place=men?table(c.div).indexOf(c)+1:0,league=men?divOf(c.div).name:k==='youth'?G.jr?.reg?jrlName(G.jr.reg.k):G.jr?jrDrawn()?JR_GROUPS[jrGroupOf(0)]?.name||'Youth (U19)':'Qualification for the CE liga':'Youth (U19)':jrlName(ySide(k).k);
  const strength=Math.round(k==='main'?clubRating(0):men?clubRating(i):youthStrength(juniorClub(k)));
  return`<button data-opensquad="${k}" class="door ${here===k?'on':''}">${crest(G.clubs[0].name,26)}<span><b>${squadWord(k)}</b><small><span>${league}</span>${place&&c.p?` · <span>${place}. place</span>`:''}</small><small><span>${list.length} players</span> · <span>rating ${strength}</span>${coach?` · ${coach.name}`:''}</small></span></button>`;};
 return`<div class="shade left" data-close="1"><div class="bubbles"><div class="bubble doors" role="dialog" aria-label="Your teams"><div class="bhead"><h2>Your teams</h2><button data-close="1" aria-label="Close">✕</button></div>${ownSquads().map(door).join('')}<button data-opensquad="comp" class="door more ${here==='comp'?'on':''}"><span><b>Youth competition</b><small>Tables and play-off of the juniors</small></span></button></div></div></div>`;
}
