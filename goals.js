// Prize money per league, and the chairman's objective for the season.
// Each league pays a share of what a mid-table club turns over: a bigger share lower down, and first gets a bit over twice what last gets.
const PRIZE_SHARE={1:.09,2:.11,3:.13,4:.16,5:.17,6:.18},PLAYOFF_WIN=.015,TITLE=.05;
const to100=n=>Math.round(n/100)*100;
function prizeFor(d,pos){return to100(PRIZE_SHARE[d.tier]*TURNOVER[d.tier]*(.6+.8*(d.size-pos)/(d.size-1)));}
const prize=pos=>prizeFor(myDiv(),pos);
// what the chairman asks for follows how strong the squad is in its league
function setGoal(){
 if(G.goal?.season===G.season||G.po)return;
 const d=myDiv(),list=members(G.clubs[0].div),mine=clubRating(0),rank=1+list.filter(i=>i&&clubRating(i)>mine).length;
 const target=clamp(rank<=2?rank+1:rank+1,2,d.size-3);
 // the harder the task, the more it pays
 const reward=to100(TURNOVER[d.tier]*(.05+.1*(d.size-target)/(d.size-2)));
 G.goal={season:G.season,target,reward,div:d.id};
 send('board','Club chairman',`Your objective for season ${seasonName()}`,`${goalText(G.goal)} in the ${d.name}. Do it and the club gets ${eur(reward)} at the end of the season.`);
}
const goalText=g=>g.target===2?'Finish in the top two of the regular season':`Finish in the top ${g.target} of the regular season`;
function goalCard(){
 const g=G.goal;if(!g||g.season!==G.season)return'';
 const pos=table().indexOf(G.clubs[0])+1,started=G.clubs[0].p>0;
 return`<div class="card goal"><h2>Chairman's objective</h2><p><b>${goalText(g)}</b> · reward <b>${eur(g.reward)}</b></p>${started?`<small class="${pos<=g.target?'cin':'cout'}">${nextGame()&&!G.po?'You are':'You finished'} ${pos}.</small>`:''}</div>`;
}
// at the end of the season: the reward, or nothing
function judgeGoal(pos){
 const g=G.goal;if(!g||g.season!==G.season)return 0;
 const met=pos<=g.target;
 send('board','Club chairman',met?'Objective completed':'Objective missed',met?`You finished ${pos}. and did what I asked: ${goalText(g).toLowerCase()}. ${eur(g.reward)} goes to the club account.`:`I asked you to ${goalText(g).toLowerCase()}, and we finished ${pos}. There is no bonus this time.`);
 return met?g.reward:0;
}
