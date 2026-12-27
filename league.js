// the league pyramid: fixtures, tables, promotion and relegation
const DIVS=[
 {id:'L1',name:'Superliga',tier:1,size:14},
 {id:'L2',name:'1. liga',tier:2,size:14},
 {id:'L3W',name:'Národní Liga Západ',tier:3,size:12},
 {id:'L3E',name:'Národní Liga Východ',tier:3,size:12},
 ...[...'ABCDE'].map(x=>({id:'L4'+x,name:'Divize '+x,tier:4,size:12}))];
// by tier: typical player rating
const LEVEL={1:74,2:65,3:57,4:49};

const divOf=id=>DIVS.find(d=>d.id===id);
const myDiv=()=>divOf(G.clubs[0].div);
// club numbers in a division; your club, number 0, comes first in its own
const members=id=>G.clubs.map((c,i)=>c.div===id?i:-1).filter(i=>i>=0);
const roundsIn=d=>2*(d.size-1);
const roundsTotal=()=>roundsIn(myDiv());
// circle method: everyone meets once, then again with home and away swapped
function fixtures(r,id=G.clubs[0].div){
 const t=members(id),n=t.length,half=n-1,k=r%half;
 const all=[t[0],...[...Array(half)].map((_,i)=>t[1+(i+k)%half])];
 return Array.from({length:n/2},(_,i)=>{
  const m=[all[i],all[n-1-i]],swap=((k+i)%2===1)!==(r>=half);
  return swap?m.reverse():m;
 });
}
const byPoints=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
const table=(id=G.clubs[0].div)=>members(id).map(i=>G.clubs[i]).sort(byPoints);
// coloured places in a table, and what they lead to
function zones(d){
 if(d.tier<=2)return{of:i=>i<6?'up':i<10?'mid':'risk',keys:[['up','1–6: quarter-finals'],['mid','7–10: preliminary round'],['risk','11–14: play-down']]};
 if(d.tier===3)return{of:i=>i<8?'up':'risk',keys:[['up','1–8: play-off'],['risk','9–12: play-down']]};
 return{of:i=>i===0?'up':i<6?'mid':i>=10?'down':i===9?'risk':'',keys:[['up','1st: play-up round 2'],['mid','2–5: play-up (and the two best 6th)'],['risk','10th: the four worst go down'],['down','11–12: go down']]};
}
// the other divisions keep pace, so that all seasons end together
function playElsewhere(done){
 const total=roundsTotal();
 for(const d of DIVS){
  if(d.id===G.clubs[0].div)continue;
  const from=Math.round(done*roundsIn(d)/total),to=Math.round((done+1)*roundsIn(d)/total);
  for(let r=from;r<to;r++){
   const games=fixtures(r,d.id);
   games.forEach(([a,b])=>simulate(a,b));
  }
 }
}
// every game a club has played this season, for its info card
function logGame(a,b,x,y,ot,label){
 for(const[i,opp,home,f,ag]of[[a,b,true,x,y],[b,a,false,y,x]])(G.clubs[i].games=G.clubs[i].games||[]).push({opp,home,x:f,y:ag,ot,round:label?null:G.clubs[i].p-1,label:label||''});
}
// your own results also tell the story of games played before clubs kept their own list
function pastGames(i){
 const c=G.clubs[i],d=divOf(c.div),kept=c.games||[],rows=[];
 for(let r=0;r<c.p;r++){
  const g=fixtures(r,d.id).find(f=>f.includes(i)),home=g[0]===i,opp=home?g[1]:g[0];
  let done=kept.find(m=>m.round===r);
  if(!done&&(opp===0||i===0)){const m=(G.results||[]).find(m=>m.round===r);if(m)done=i===0?m:{x:m.y,y:m.x,ot:m.ot};}
  rows.push({...done,opp,home,label:'R'+(r+1)});
 }
 return[...rows,...kept.filter(m=>m.round===null)];
}
function nextGames(i){
 const c=G.clubs[i],d=divOf(c.div),rows=[];
 for(let r=c.p;r<roundsIn(d)&&rows.length<5;r++){const g=fixtures(r,d.id).find(f=>f.includes(i));rows.push({opp:g[0]===i?g[1]:g[0],home:g[0]===i,label:'R'+(r+1)});}
 const s=G.po&&!G.po.done&&G.po.stages.length?currentStage().find(s=>!over(s)&&(s.a===i||s.b===i)):null;
 if(s&&rows.length<5){const higher=s.a===i;rows.push({opp:higher?s.b:s.a,home:!!PATTERN[s.type][s.wa+s.wb]===higher,label:s.name});}
 return rows;
}
function simulate(a,b){
 const d=(G.clubs[a].level-G.clubs[b].level)/7.5;
 let x=poisson(clamp(4+d,1,8)),y=poisson(clamp(4-d,1,8));
 const ot=x===y;
 if(ot)Math.random()<.5+d/10?x++:y++;
 record(a,b,x,y,ot);logGame(a,b,x,y,ot);
}
// moves clubs between divisions and returns what happened to yours
function promoteAndRelegate(){
 const before=myDiv(),club=i=>G.clubs[i],win=id=>club(winner(find(id))),lose=id=>club(loser(find(id)));
 const order=Object.fromEntries(DIVS.map(d=>[d.id,table(d.id)]));
 const moves=[],move=(c,to)=>moves.push([c,to]);
 const toNL=[],toDivize=[];
 // Superliga and 1. liga
 move(lose('L1-PD2'),'L2');move(win('L2-F'),'L1');
 if(winner(find('B1'))===find('B1').b){move(win('B1'),'L1');move(lose('B1'),'L2');}
 // 1. liga and Národní liga
 toNL.push(lose('L2-PD0'),lose('L2-PD1'));
 move(win('L3W-F'),'L2');move(win('L3E-F'),'L2');
 for(const id of['B2-0','B2-1'])if(winner(find(id))===find(id).b){move(win(id),'L2');toNL.push(lose(id));}
 // Národní liga and Divize
 for(const g of['L3W','L3E'])toDivize.push(lose(g+'-PD0'),lose(g+'-PD1'));
 for(const i of[0,1,2,3])toNL.push(win('PU3-'+i));
 for(const i of[0,1,2,3]){const s=find('B3-'+i);if(winner(s)===s.b){toNL.push(club(s.b));toDivize.push(club(s.a));}}
 moves.forEach(([c,to])=>c.div=to);
 // western clubs go West while there is room
 toNL.forEach(c=>c.div='');
 toNL.sort((a,b)=>b.region.localeCompare(a.region));
 const room={L3W:12-members('L3W').filter(i=>!toDivize.includes(club(i))).length};
 toNL.forEach((c,k)=>c.div=k<room.L3W?'L3W':'L3E');
 toNL.forEach(c=>c.region=c.div==='L3W'?'W':'E');
 // fill the holes in the Divize groups, by region where possible
 toDivize.forEach(c=>c.div='');
 const holes=DIVIZE.flatMap(id=>Array(12-members(id).length).fill(id));
 toDivize.sort((a,b)=>b.region.localeCompare(a.region)).forEach((c,k)=>c.div=holes[k]);
 replaceRelegated(order);
 const after=myDiv();
 return after.tier<before.tier?` Promoted to the ${after.name}!`:after.tier>before.tier?` Relegated to the ${after.name}.`:'';
}
// 11th, 12th and the four worst 10th leave the Divize; new clubs come up from the regions
function replaceRelegated(order){
 const tenths=DIVIZE.map(d=>order[d][9]).sort(byPoints).slice(1);
 const gone=[...DIVIZE.flatMap(d=>order[d].slice(10)),...tenths];
 // when unused names run out, a relegated side's name comes back with a new squad
 const free=[...freeNames(),...gone.filter(c=>c!==G.clubs[0]).map(c=>c.name).reverse()];
 for(const c of gone){
  // there is no regional league to play in, so your own club stays
  if(c===G.clubs[0])continue;
  const i=G.clubs.indexOf(c),form=rnd(13)-6;
  Object.assign(c,{name:free.shift(),form,level:LEVEL[4]+form,youth:[]});
  c.players=roster(c.level);
  fillYouth(c,i);
 }
}
// computer clubs drift towards the level of the division they are in
function adjustClubs(){
 G.clubs.forEach((c,i)=>{
  if(!i)return;
  const target=LEVEL[divOf(c.div).tier]+c.form;
  c.level=Math.round(c.level+(target-c.level)*.5);
  if(realOnly(c))return;
  const weakest=[...c.players].sort((a,b)=>rating(a)-rating(b)).slice(0,2);
  for(const p of weakest)if(rating(p)<c.level-4)c.players[c.players.indexOf(p)]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});
  // and clubs that dropped down lose their most expensive stars
  c.players.forEach((p,k)=>{if(rating(p)>c.level+14)c.players[k]=Object.assign(makePlayer(c.level,p.gk),{pos:p.pos});});
 });
}
// fills the pyramid with computer clubs; your club starts in 4th league A
// careers saved with six 4th league divisions lose division F
function removeDivisionF(){
 if(!G.clubs.some(c=>c.div==='L4F'))return;
 if(G.clubs[0].div==='L4F'){G.clubs.find(c=>c.div==='L4E').div='L4F';G.clubs[0].div='L4E';}
 G.clubs=G.clubs.filter(c=>c.div!=='L4F');
}
function buildWorld(){
 const me={...G.clubs[0],name:G.clubs[0].name||'Your club',div:G.clubs[0].div||'L4A',region:['L3E','L4D','L4E'].includes(G.clubs[0].div)?'E':'W',form:0};
 G.clubs=[me];
 for(const d of DIVS){
  for(let i=d.id===me.div?1:0;i<d.size;i++){
   const form=rnd(13)-6;
   G.clubs.push({name:'Club '+G.clubs.length,div:d.id,form,level:LEVEL[d.tier]+form,
    region:['L3W','L4A','L4B','L4C'].includes(d.id)?'W':['L3E','L4D','L4E'].includes(d.id)?'E':pick(['W','E']),
    tactics:{formation:pick(Object.keys(FORMATIONS)),mentality:pick(Object.keys(MENTALITY)),press:pick(['Low','Normal','High']),shoot:pick(Object.keys(SHOOTING))}});
  }
 }
 realNames();
}
