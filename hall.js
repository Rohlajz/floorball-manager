// the club's own history in this career: trophies, records and the players who made it
const LEGEND_GAMES=50,LEGEND_GOALS=30;
function addHall(){G.hall=G.hall||{trophies:[],seasons:[],records:{},players:{},streak:0,since:G.season};}
function setRecord(key,score,text){
 const old=G.hall.records[key];
 if(!old||score>old.score)G.hall.records[key]={score,text,season:G.season};
}
function hallMatch({marks,made,x,y,opp,home,att}){
 addHall();
 const name=G.clubs[opp].name;
 if(x>y)setRecord('win',(x-y)*100+x,`${x}:${y} against ${name}`);
 if(y>x)setRecord('loss',(y-x)*100+y,`${x}:${y} against ${name}`);
 if(home&&att)setRecord('crowd',att,`${att} against ${name}`);
 G.hall.streak=x>y?G.hall.streak+1:0;
 if(G.hall.streak)setRecord('streak',G.hall.streak,`${G.hall.streak} ${G.hall.streak>1?'wins':'win'} in a row`);
 for(const m of marks){
  const h=G.hall.players[m.p.id]||={games:0,goals:0,assists:0,season:0,first:G.season};
  h.name=m.p.name;h.pos=m.p.pos;h.games++;h.goals+=m.goals;h.season+=m.goals;h.assists+=made(m.p);h.last=G.season;
  if(m.goals)setRecord('match',m.goals,`${m.p.name}, ${m.goals} goals against ${name}`);
 }
}
// call before the season is reset
function hallSeason(pos){
 addHall();
 const c=G.clubs[0],league=myDiv().name,won=t=>G.hall.trophies.push({title:t,season:G.season});
 if(champion()===0)won(`${league} champions`);
 if(pos===1)won(`${league}, first in the regular season`);
 if(G.jr?.champion===0)won('Czech junior champions');
 if(G.jr?.second===0)won('1. liga juniorů winners');
 G.hall.seasons.push({season:G.season,league,pos,all:seasonSnapshot(),w:c.w+c.ow,l:c.l+c.ol,gf:c.gf,ga:c.ga,pts:c.pts});
 setRecord('points',c.pts,`${c.pts} points in the ${league}`);
 setRecord('goals',c.gf,`${c.gf} goals in a regular season`);
 for(const h of Object.values(G.hall.players)){
  if(h.season)setRecord('scorer',h.season,`${h.name}, ${h.season} goals in a season`);
  h.season=0;
 }
}
// every league's final table and play-off series, kept for looking back
function seasonSnapshot(){
 const name=i=>G.clubs[i].name;
 return{...hallJuniors,tables:Object.fromEntries(DIVS.map(d=>[d.id,table(d.id).map(c=>[c.name,c.p,c.w,c.ow,c.ol,c.l,c.gf,c.ga,c.pts])])),
  po:(G.po?.stages||[]).flatMap((st,n)=>st.map(s=>[s.league==='R5'?s.id[3]-1:n,s.league,s.name,name(s.a),name(s.b),...(oneGame(s)?gameScore(s).filter(v=>v!==''):[s.wa,s.wb])]))};
}
// The junior leagues as they ended, taken before the sides move between them for the new season:
// [region, id, name, rows]; a row is like one of a men's table, with a mark at the end for a side of your own
let hallJuniors=null;
function juniorSnapshot(){
 if(!G.jr)return hallJuniors=null;
 jrlFinishAll();
 const line=(name,r,own)=>[name,r.p,r.w,r.ow,r.ol,r.l,r.gf,r.ga,r.pts,own?1:0];
 const jr=Object.keys(G.jr.groups).filter(k=>JR_GROUPS[k]).map(k=>['cf','jr'+k,JR_GROUPS[k].name,jrTable(k).map(i=>line(G.clubs[i].name,G.clubs[i].yt||jrlRec(),i===0))]);
 for(const k in G.jrl?.leagues||{}){
  const L=G.jrl.leagues[k],mine=new Set([G.jr.reg?.k===k?G.jr.reg.ids.indexOf(0):-1,...YSIDES.map(x=>ySide(x)).filter(s=>s&&s.k===k).map(s=>s.n)]);
  jr.push([k.slice(2)[0],k,jrlName(k),jrlFinal(k).map(i=>line(JRL_TEAMS[k][i].name,L.rec[i]||jrlRec(),mine.has(i)))]);
 }
 return hallJuniors={jr,jrChamp:G.jr.champion===null||G.jr.champion===undefined?undefined:G.clubs[G.jr.champion]?.name};
}
// ---- looking back at a season: men or juniors, then the region and the league, as in the team editor ----
let historyOpen=null,historyView='bracket';
const historyLeagues=(s,age,region)=>age==='u19'?(s.all.jr||[]).filter(l=>l[0]===region).map(l=>[l[1],l[2]]):DIVS.filter(d=>divRegion(d)===region&&s.all.tables[d.id]).map(d=>[d.id,d.name]);
function historyPick(s){
 const o=historyOpen,you=G.clubs[0].name;
 if(o.age!=='u19')o.age='men';
 const regions=LREGIONS.map(r=>[String(r[0]),r[1]]).filter(r=>historyLeagues(s,o.age,r[0]).length);
 // first the league you played in yourself
 const home=o.age==='u19'?(s.all.jr||[]).find(l=>l[3].some(r=>r[9])):null,own=o.age==='u19'?home&&[home[0],home[1]]:(d=>d&&[divRegion(d),d.id])(DIVS.find(d=>d.name===s.league));
 if(!regions.some(r=>r[0]===o.region))o.region=own&&regions.some(r=>r[0]===own[0])?own[0]:regions[0]?.[0]||'';
 const leagues=historyLeagues(s,o.age,o.region);
 if(!leagues.some(l=>l[0]===o.div))o.div=own&&leagues.some(l=>l[0]===own[1])?own[1]:leagues[0]?.[0]||'';
 const pick=(key,label,options,now)=>`<label>${label}<select data-${key}="1">${options.map(([v,t,off])=>`<option value="${v}" ${v===now?'selected':''} ${off?'disabled':''}>${t}</option>`).join('')}</select></label>`;
 return`<div class="filters">${pick('hage','Teams',ED_AGES.map(([v,t,on])=>[v,on?t:t+' (not in the game yet)',!on]),o.age)}${regions.length?pick('hregion','Region',regions,o.region)+pick('hleague','League',leagues,o.div):''}</div>`;
}
function historySeason(){
 const s=G.hall.seasons.find(s=>s.season===historyOpen?.season);
 if(!s)return'';
 if(!s.all)return`<div class="card"><h2>Season ${seasonName(s.season)}</h2><small>The league tables of this season were not saved.</small></div>`;
 const picks=historyPick(s),you=G.clubs[0].name;
 const rows=(list,mark)=>`<table><tr><th class="left">Team</th><th>P</th><th>W</th><th>OW</th><th>OL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${list.map(([n,p,w,ow,ol,l,gf,ga,pts,own],i)=>`<tr class="${mark(n,own)?'me':''}"><td class="left">${i+1}. ${crest(jrlMain(n))}${mark(n,own)?`<b class="mine">${n}</b>`:n}</td><td>${p}</td><td>${w}</td><td>${ow}</td><td>${ol}</td><td>${l}</td><td>${gf}:${ga}</td><td>${pts}</td></tr>`).join('')}</table>`;
 if(historyOpen.age==='u19'){
  const l=(s.all.jr||[]).find(l=>l[1]===historyOpen.div);
  return`<div class="card scroll"><h2>Season ${seasonName(s.season)}</h2>${picks}${l?`<h3>${l[2]}</h3>${rows(l[3],(n,own)=>!!own)}${l[0]==='cf'&&s.all.jrChamp?`<p><small>Czech junior champions:</small> <b>${s.all.jrChamp}</b></p>`:''}`:'<p><small>The junior tables of this season were not saved.</small></p>'}</div>`;
 }
 const id=historyOpen.div||DIVS.find(d=>d.name===s.league)?.id||'L1',d=divOf(id);
 const wanted=inFive(d)?['R5']:d.tier===4?['L4','B3']:d.tier===3?[id,'B2','B3']:d.tier===2?['L2','B1','B2']:['L1','B1'];
 const club=n=>`${crest(n)}${n===you?`<b class="mine">${n}</b>`:n}`;
 // divisions share one play-up, so show only the series with this division's clubs
 const own=new Set(s.all.tables[id].map(r=>r[0])),list=s.all.po.filter(m=>wanted.includes(m[1])&&(d.tier<3||own.has(m[3])||own.has(m[4])));
 // the saved series, drawn the same way as on the Leagues page
 const series=list.map(([n,league,name,a,b,wa,wb,ot])=>({n,league,name,a,b,wa,wb,ot,id:league+(/play-(down|out)/i.test(name)?'-PD':'')}));
 const fate=fates(s.all.po.map(([,league,name,a,b,wa,wb])=>({league,name,a,b,wa,wb})),()=>true);
 const kind={over:()=>true,winner:m=>m.wa>m.wb?m.a:m.b,name:n=>fateMark(fate.get(n),club(n)),own:m=>m.a===you||m.b===you,score:m=>[m.wa,m.wb,m.ot]};
 const stages=bracketParts(d).map(part=>{
  const cols=layoutColumns(STAGES.map((t,n)=>({title:part.titles?.[n]||t,list:series.filter(m=>m.n===n&&part.pick(m))})).filter(c=>c.list.length));
  return historyView==='list'?drawList(part.title,cols,part.named,kind):drawBracket(part.title,cols,part.named,kind);
 }).join('');
 const views=`<div class="row">${[['list','List'],['bracket','Bracket']].map(([v,t])=>`<button data-hview="${v}" class="${historyView===v?'on':''}">${t}</button>`).join('')}</div>`;
 return`<div class="card scroll"><h2>Season ${seasonName(s.season)}</h2>${picks}
 <h3>${d.name}: regular season</h3>${rows(s.all.tables[id],n=>n===you)}</div>
 <div class="card scroll"><h2>${d.name}: play-offs, season ${seasonName(s.season)}</h2>${stages?views:''}${stages||'<small>No play-off series.</small>'}</div>`;
}
const RECORDS={win:'Biggest win',loss:'Heaviest defeat',streak:'Longest winning run',crowd:'Biggest home crowd',match:'Most goals by one player in a match',scorer:'Most goals by one player in a season',points:'Most points in a season',goals:'Most goals in a season'};
// your real club's seasons before the career began, newest first
const TIER_LEAGUE={1:'Superliga',2:'1. liga',3:'Národní liga',4:'Divize',5:'Regionální liga',6:'District league'};
function realSeasons(){
 const c=G.clubs[0],past=c.own===false?PAST[c.name]||{}:{};
 return Object.entries(past).map(([n,[tier,pos]])=>{
  const[w,l,gf,ga,pts]=PAST_STATS[c.name]?.[n]||[],show=v=>v??'–';
  return`<tr><td>${seasonName(-n)}</td><td class="left">${TIER_LEAGUE[tier]}</td><td>${pos}.</td><td>${show(w)}</td><td>${show(l)}</td><td>${gf===undefined?'–':`${gf}:${ga}`}</td><td>${show(pts)}</td><td></td></tr>`;
 });
}
function hallPage(){
 addHall();
 const H=G.hall,legend=h=>h.games>=LEGEND_GAMES||h.goals>=LEGEND_GOALS;
 const players=Object.values(H.players).sort((a,b)=>legend(b)-legend(a)||b.goals-a.goals||b.games-a.games),legends=players.filter(legend).length;
 const table=(head,rows,empty)=>rows.length?`<table><tr>${head}</tr>${rows.join('')}</table>`:`<small>${empty}</small>`;
 return`<div class="card"><h2>Trophy cabinet <small>${G.clubs[0].name} · this career, since season ${seasonName(H.since)}</small></h2>
 ${H.trophies.length?`<div class="cups">${H.trophies.map(t=>`<div><span aria-hidden="true">🏆</span><b>${t.title}</b><small>Season ${seasonName(t.season)}</small></div>`).join('')}</div>`:'<small>The cabinet is empty. Win a league or a junior title to fill it.</small>'}</div>
 <div class="card scroll"><h2>Club records</h2><table>${Object.entries(RECORDS).map(([k,t])=>`<tr><td class="left">${t}</td><td class="left">${H.records[k]?`<b>${H.records[k].text}</b> <small>season ${seasonName(H.records[k].season)}</small>`:'–'}</td></tr>`).join('')}</table></div>
 <div class="card scroll"><h2>Player legends <small>${legends}</small></h2><small>A player becomes a legend after ${LEGEND_GAMES} games or ${LEGEND_GOALS} goals for your club. Legends stay here after they leave.</small>
 ${table('<th class="left">Player</th><th>Position</th><th>Games</th><th>Goals</th><th>Assists</th><th></th>',players.slice(0,15).map(h=>`<tr><td class="left"><b>${h.name}</b></td><td>${h.pos}</td><td>${h.games}</td><td>${h.goals}</td><td>${h.assists}</td><td>${legend(h)?'<span class="stars">★ Legend</span>':''}</td></tr>`),'No matches recorded yet.')}</div>
 <div class="card scroll"><h2>Season history</h2>${realSeasons().length?'<small>Seasons before 2026/2027 are real results. Only those found are listed.</small>':''}${table('<th>Season</th><th class="left">League</th><th>Finish</th><th>Won</th><th>Lost</th><th>Goals</th><th>Points</th><th></th>',[...H.seasons].reverse().map(s=>`<tr><td>${seasonName(s.season)}</td><td class="left">${s.league}</td><td>${s.pos}.</td><td>${s.w}</td><td>${s.l}</td><td>${s.gf}:${s.ga}</td><td>${s.pts}</td><td><button data-hseason="${s.season}">${historyOpen?.season===s.season?'Close':'Open'}</button></td></tr>`).concat(realSeasons()),'No season finished yet. Finished seasons appear here with every league table and play-off.')}</div>${historySeason()}`;
}
