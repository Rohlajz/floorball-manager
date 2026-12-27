// club management
const FIRST=['Adam','Aleš','Antonín','Daniel','David','Dominik','Filip','František','Jakub','Jan','Jaroslav','Jiří','Josef','Karel','Kryštof','Libor','Lukáš','Marek','Martin','Matěj','Matouš','Michal','Milan','Mikuláš','Ondřej','Patrik','Pavel','Petr','Radek','Radim','Roman','Stanislav','Šimon','Štěpán','Tadeáš','Tomáš','Václav','Vít','Vojtěch','Zdeněk'];
const LAST=['Novák','Svoboda','Novotný','Dvořák','Černý','Procházka','Kučera','Veselý','Horák','Němec','Pokorný','Marek','Pospíšil','Hájek','Jelínek','Král','Růžička','Beneš','Fiala','Sedláček','Doležal','Zeman','Kolář','Navrátil','Čermák','Urban','Vaněk','Blažek','Kříž','Kovář','Kratochvíl','Bartoš','Vlček','Polák','Musil','Kopecký','Šimek','Konečný','Malý','Holub','Štěpánek','Kadlec','Soukup','Havlík','Matoušek','Vondra','Pešek','Zelenka','Liška','Mareš','Moravec','Krejčí','Říha','Sýkora','Bureš','Šindelář','Tichý','Valenta','Smetana','Hruška'];
// a made-up Czech name that no real player on our rosters has
function czechName(){
 let name;do name=pick(FIRST)+' '+pick(LAST);while(Object.values(ROSTERS).some(r=>(';'+r).includes(';'+name+'|')));
 return name;
}
// careers saved with the earlier mixed names get Czech ones, once
function czechNames(){
 if(G.cz)return;G.cz=1;
 for(const p of[...G.squad,...G.market,...G.clubs.flatMap(c=>[...(c.players||[]),...(c.youth||[])])])if(!p.real){p.name=czechName();delete p.history;delete p.body;}
}
const KEY='floorball-manager-v1',MAX=30,SKATERS=5;
const SKILLS=['sho','pas','ctl','def','int','phy','dis'];
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
let G,tab='Home',card=null,shownDiv=null,teamShown=null,leaguePick=null,leagueView=null,fixturesAll=false,sure=false,nextId=1;

function makePlayer(level,gk){
 const a=()=>Math.round(clamp(level+rnd(25)-12,25,95));
 return withPotential({id:G.nextId++,name:czechName(),age:17+rnd(18),gk:!!gk,...bio(gk),...Object.fromEntries(SKILLS.map(k=>[k,a()])),gkp:gk?a():20,fit:100,goals:0});
}
// young players have the most room to grow; some are far better prospects than others
function withPotential(p){
 const room=p.age<=20?8+rnd(22):p.age<=23?4+rnd(15):p.age<=27?rnd(7):0;
 p.pot=Math.min(95,rating(p)+room);return p;
}
// what a goalkeeper is judged on (besides goalkeeping itself)
const GK_SKILLS=['int','phy','dis'];
const rating=p=>Math.round(p.gk?p.gkp*.7+GK_SKILLS.reduce((s,k)=>s+p[k],0)*.1:SKILLS.reduce((s,k)=>s+p[k],0)/SKILLS.length);
// tired players play worse
const fit=p=>{const k=.75+.25*p.fit/100;const q={...p,gkp:p.gkp*k};for(const s of SKILLS)if(s!=='dis')q[s]*=k;return q;};

function newGame(pick){
 G={nextId:1,money:START_MONEY,eco:2,season:1,round:0,cz:1,news:'Welcome, coach. Check your squad and tactics, then play your first match.',
  tactics:[0,1,2].map(()=>newPlan()),squad:[],lineup:[],market:[],clubs:[]};
 newLedger();G.squad=roster(pick?pick.level:52);fillReserves();
 G.clubs=[{name:'Your club'}];
 if(pick){Object.assign(G.clubs[0],{name:pick.name,div:pick.div,own:pick.own,town:pick.town});G.money=Math.round(TURNOVER[divOf(pick.div).tier]*.2/500)*500;}
 buildWorld();
 addFacilities();addRealSeats();newSeason();applyRosters();addYouth();dropMadeUp();applyResults();applyRatings();buildJuniors();autoPick();addStaff();addHall();refreshMarket();buildListings();setBudget();save();
}
function newSeason(){
 G.round=0;G.po=null;
 G.clubs.forEach((c,i)=>{Object.assign(c,{p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0,games:[]});
  if(i&&!c.players){const keep=c.level;c.players=roster(keep);}});
 G.squad.forEach(p=>{p.fit=100;p.goals=0;});
}
function refreshMarket(){
 G.market=Array.from({length:10+(G.fac.scouting-1)*5+Math.round(staffPower('scout')*3)},(_,i)=>makePlayer(LEVEL[myDiv().tier]-8+rnd(24),i<2));}
function autoPick(){
 G.lineup=buildLines(G.squad,p=>rating(p)*(.6+.4*p.fit/100)).map(p=>p?p.id:null);
}
const starters=()=>G.lineup.map(id=>G.squad.find(p=>p.id===id));
const ready=()=>starters().length===DRESSED&&starters().every(Boolean)&&new Set(G.lineup).size===DRESSED;

function save(){numberAll();if(noCareer)return;try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}}
function load(){try{G=JSON.parse(localStorage.getItem(KEY));}catch(e){G=null;}if(!G){noCareer=choosing=true;newGame();return;}
 addFacilities();addFinance();addSkills();addLineTactics();
  // play-offs already under way take the new name of their first round
  for(const st of G.po?.stages||[])for(const s of st)if((s.name==='Round of 16'||s.name==='Předkolo')&&(s.league==='L1'||s.league==='L2'))s.name='Preliminary round';
  for(const st of G.po?.stages||[])for(const s of st)s.name={'Play-down, round 1':'Play-down semifinal','Play-down':'Play-down semifinal','Play-down, round 2':'Play-down final'}[s.name]||s.name.replace('Baráž','Play-down').replace('Play-out','Play-down');
 if(!G.clubs[0].div)joinPyramid();
 removeDivisionF();
 if(!G.czNames)realNames();
 addYouth();fillSquads();fillReserves();
 // careers started before made-up players left the Superliga
 if(!G.onlyReal){dropMadeUp();autoPick();if(G.listed)buildListings();}
 // a career still in its first season takes on the strengths from real results
 addRealSeats();
 if(G.byResults!==2){if(G.season===1){applyResults();G.ratingsPending=true;}G.byResults=2;}
 if(!G.cz){czechNames();save();}
 addJuniors();
 addMarket();addStaff();addHall();
 G.clubs.forEach(c=>{c.ow=c.ow||0;c.ol=c.ol||0;});
 // playoffs begun under the older rules start again
 if(G.po&&G.po.v!==2)G.po=null;
 if(!G.po&&G.round>=roundsTotal())startPlayoffs();else if(G.po)advancePlayoffs();save();}
// careers from the single eight-team league move into the pyramid
function joinPyramid(){
 buildWorld();newSeason();addYouth();refreshMarket();
 G.news='There are now four leagues. Your club starts this season in the 4th league A with the same squad, money and facilities.';
}
// players saved with the older four stats keep them and get the new ones
function addSkills(){
 const all=[...G.squad,...G.market,...G.clubs.flatMap(c=>c.players||[])].filter(p=>p.pot===undefined);
 if(!all.length)return;
 for(const p of all){
  if(p.phy!==undefined){withPotential(p);continue;}
  const mean=(p.spd+p.sho+p.pas+p.def)/4,near=()=>Math.round(clamp(mean+rnd(17)-8,25,95));
  p.phy=p.spd;delete p.spd;p.ctl=near();p.int=near();p.dis=near();withPotential(p);
 }
 save();
}
function side(i){
 const c=G.clubs[i];
 // fifteen skaters and the first goalkeeper take part
 const six=i===0?starters():buildLines(c.players);
 return{name:c.name,tactics:i===0?G.tactics:[c.tactics,c.tactics,c.tactics],lineup:six.slice(0,GK1+1).map((p,k)=>({...(i===0?fit(atPos(p,k)):atPos(p,k)),name:tagName(p),ovr:rating(p)}))};
}
function closeTop(){if(leaguePick){leaguePick=null;return;}if(fixturesAll&&card===null&&teamShown===null){fixturesAll=false;return;}if(card!==null&&teamShown!==null)card=null;else card=teamShown=talk=null;}
// 3 points for a win, 2 after overtime, 1 for losing in overtime
function record(a,b,x,y,ot){
 const A=G.clubs[a],B=G.clubs[b];
 for(const[c,f,ag]of[[A,x,y],[B,y,x]]){c.p++;c.gf+=f;c.ga+=ag;
  // the last five results, newest last
  c.last=[...(c.p>1&&c.last||[]),f>ag?1:0].slice(-5);
  if(f>ag){ot?c.ow++:c.w++;c.pts+=ot?2:3;}else if(ot){c.ol++;c.pts++;}else c.l++;}
}
function poisson(m){let k=0,p=1;const L=Math.exp(-m);do{k++;p*=Math.random();}while(p>L);return k-1;}
// ---- match screen ----
let opp=1,settled=true,speed=1;
// your next game: a league round, or the next one of your playoff series
function nextGame(){
 if(G.round<roundsTotal()){const m=fixtures(G.round).find(f=>f.includes(0));return{opp:m[0]||m[1],home:m[0]===0};}
 const s=mySeries();
 if(!s)return null;
 const higher=s.a===0;
 return{opp:higher?s.b:s.a,home:!!PATTERN[s.type][s.wa+s.wb]===higher,neutral:s.type==='bo1',series:s};
}
function playMatch(mode){
 const next=nextGame();
 if(!ready()||!next)return;
 opp=next.opp;
 kickOff(side(0),side(opp),true);settled=false;
 if(mode==='instant'){finishNow();settle();return;}
 speed=1;
 $('office').style.display='none';$('match').style.display='block';
 // home matches are played in your stadium, away matches in the opponent's
 const home=next.home;
 liveTactics();startView(next.neutral?5:home?G.fac.stadium:5-divOf(G.clubs[opp].div).tier,names[home?0:1]);hud();
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
let shown='';
// refresh the scoreboard, statistics and event feed
function hud(){
 const ended=state==='over',total=tally.poss[0]+tally.poss[1],poss=total?Math.round(tally.poss[0]/total*100):50;
 $('home').innerHTML=crest(names[0],26);$('home').append(names[0]);$('away').innerHTML=crest(names[1],26);$('away').append(names[1]);
 $('goals').textContent=`${score[0]} – ${score[1]}`;
 $('clock').textContent=overtime&&!ended?'Overtime':ended?'Full time':state==='pause'?'Paused':clock(Math.ceil(time));
 $('progress').style.width=(1-time/LENGTH)*100+'%';
 const banner=state==='goal'||note>0||ended?msg:'';
 $('banner').textContent=banner;$('banner').className=banner?(state==='goal'||ended?'show big':'show'):'';
 const holder=ball.owner||ball.last;
 $('holder').innerHTML=holder?`<i class="t${holder.t}"></i>${esc(holder.name)} <small>${holder.ovr}</small>`:'';
 const rows=[['Possession',poss,100-poss,'%'],['Shots',...tally.shots,''],['Saves',...tally.saves,''],['Fouls',...tally.fouls,'']];
 const html=rows.map(([n,a,b,u])=>`<div class="line"><b>${a}${u}</b><span>${n}</span><b>${b}${u}</b><em><u style="width:${a+b?a/(a+b)*100:50}%"></u></em></div>`).join('');
 const feed=events.slice(-4).reverse().map(e=>`<li><small>${clock(e.at)}</small><i class="t${e.t}"></i>${esc(e.text)}</li>`).join('');
 if(html+feed!==shown){shown=html+feed;$('stats').innerHTML=html;$('feed').innerHTML=feed;}
 $('done').style.display=ended?'':'none';
 for(const id of['pause','speed','skip'])$(id).style.display=ended?'none':'';
 $('pause').textContent=state==='pause'?'▶ Play':'❚❚ Pause';
 $('speed').textContent=speed+'× speed';$('cam').textContent='Camera: '+CAMERAS[camera];
}
function liveTactics(){
 $('live').innerHTML=liveLines();
 bindPlans($('live'),s=>s.blur());
}
// raises a few stats, never taking the rating past the potential
function develop(p){
 const before=rating(p),old={...p};
 for(let i=0;i<2;i++){const k=p.gk&&Math.random()<.6?'gkp':pick(p.gk?GK_SKILLS:SKILLS);p[k]=Math.min(95,p[k]+1);}
 if(rating(p)>p.pot){Object.assign(p,old);return false;}
 return rating(p)>before;
}
function settle(){
 if(settled)return;settled=true;
 const[x,y]=score,mine=starters().slice(0,GK1+1),next=nextGame(),po=!!next.series,games=po?[]:fixtures(G.round);
 const others=[];
 for(const[a,b]of games){
  if(a===0){record(0,b,x,y,overtime>0);logGame(0,b,x,y,overtime>0);}else if(b===0){record(a,0,y,x,overtime>0);logGame(a,0,y,x,overtime>0);}
  else{const A=G.clubs[a],B=G.clubs[b],ga=A.gf,gb=B.gf;simulate(a,b);others.push({a:A.name,b:B.name,x:A.gf-ga,y:B.gf-gb});}
 }
 for(const p of mine){facilityTraining(p);staffTraining(p);}
 const money=matchMoney(next.home,overtime?1:x>y?1.3:.7,po,next.opp,next.neutral,x>y);
// how tiring the game was depends on the pressing of the player's own line
 const tiredness=id=>{const t=G.tactics[Math.floor(G.lineup.indexOf(id)/5)];return!t?20:t.press==='High'?26:t.press==='Low'?14:20;};
 let better=[];
 for(const p of G.squad){
  if(mine.some(m=>m.id===p.id)){
   p.fit=Math.max(30,p.fit-Math.round((p.gk?8:tiredness(p.id)*.6)*(1.5-p.phy/125))+(G.fac.medical-1)*2+Math.round(staffPower('physio')));
   p.fit=Math.min(100,p.fit);
   if(rating(p)<p.pot&&Math.random()<(p.age<=21?.25:p.age<=25?.15:.05)*(.75+G.fac.training*.25)*(1+staffPower('assistant')*.08+(p.gk?staffPower('gkcoach')*.1:0))){if(develop(p))better.push(p.name);}
  }else p.fit=Math.min(100,p.fit+30+(G.fac.medical-1)*8+Math.round(staffPower('doctor')*3));
 }
 let youthNews='';
 if(po){
  const s=next.series;
  if(next.home)logGame(0,next.opp,x,y,overtime>0,s.name);else logGame(next.opp,0,y,x,overtime>0,s.name);
  playoffResult(s,x>y);
  youthNews=need(s)===1?(winner(s)===0?'You are the champions!':'You lost the final.'):`${s.name}: ${s.a===0?s.wa:s.wb}–${s.a===0?s.wb:s.wa} in games.`+(over(s)?winner(s)===0?' You won the series!':' You lost the series.':'');
 }else{
  playElsewhere(G.round);G.round++;
  if(G.round>=roundsTotal())startPlayoffs();
 }
 youthRound();youthNews=[youthNews,jrAdvance()].filter(Boolean).join(' ');
 refreshMarket();scoutTick();
 G.news=`${x>y?'Won':'Lost'} ${x}:${y}${overtime?' after overtime':''} against ${G.clubs[opp].name}.`;
 afterMatch({players:mine,x,y,ot:overtime>0,next,money,improved:better,note:youthNews,others});
 roundMail();
 rotateKeepers();
 save();render();
}

// ---- office screens ----
const NAMES={sho:'Shooting',pas:'Passing',ctl:'Ball control',def:'Defending',int:'Intelligence',phy:'Physical condition',dis:'Discipline'};
function render(){
 $('office').className=choosing?'setup':'';
 if(choosing){
  $('head').innerHTML='<h1>New career</h1>';$('tabs').innerHTML='';$('club').textContent='';$('view').innerHTML=setupScreen();return;
 }
 inboxSync();
 sponsorMail();
 let h='';
 if(tab==='Home')h+=homePage();
 if(tab==='Messages')h+=messagesPage();
 if(tab==='Staff')h+=staffPage();
 if(tab==='Contracts')h+=contractsPage();
 if(tab==='Scouting')h+=scoutingPage();
 if(tab==='Hall of fame')h+=hallPage();
 if(tab==='Leagues')h+=leaguePage();
 $('club').textContent=G.clubs[0].name;
 const mark=document.querySelector?.('.brand .logo');if(mark){mark.classList.add('own');mark.innerHTML=crest(G.clubs[0].name,36);}
 $('head').innerHTML=`<h1>${tab}</h1><div class="meta"><span>Season ${G.season}</span><span>${myDiv().name}</span><span>Round ${Math.min(G.round+1,roundsTotal())}/${roundsTotal()}</span><span class="money">${eur(G.money)}</span></div>`;
 $('tabs').innerHTML=navButtons();
 if(tab==='Squad')h+=`<div class="row sub">${[['lineup','Lineup'],['tactics','Tactics'],['numbers','Squad numbers']].map(([v,t])=>`<button data-sub="${v}" class="${squadTab===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(tab==='Squad'&&squadTab==='tactics')h+=tacticsScreen();
 if(tab==='Squad'&&squadTab==='numbers')h+=numbersScreen();
 if(tab==='Squad'&&squadTab==='lineup'){
  h+=`<div class="row"><button data-auto="1">Pick best lineup</button><small>${ready()?'Lineup ready':'Fill every place with a different player'}. Playing out of position costs 2 to 5 rating points by age, and ${SWAP_COST} more when a forward plays in defence or a defender in attack.</small></div><div class="squadgrid">${lineupEditor()}
  <div><div class="card scroll"><table><tr><th>Player</th>${sortHead('pos','Position')}${sortHead('line','Line','Sort by place in the lineup')}${sortHead('age','Age')}${sortHead('rating','Now','Sort by current rating')}${sortHead('pot','Pot','Sort by potential')}<th>Fitness</th><th></th></tr>${sorted(G.squad).map(p=>`<tr class="${G.lineup.includes(p.id)?'me':''}" data-drag="${p.id}"><td><span class="grip" data-drag="${p.id}" title="Drag into the lineup">⠿</span><button class="name" data-card="${p.id}" data-drag="${p.id}">${face(p,28)}${tagName(p)}</button> <small>${p.hand}</small></td><td class="pos">${p.pos}</td><td class="place">${placeName(p)}</td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td><td>${fitBar(p.fit)}</td><td><button data-sell="${p.id}" ${canSell(p)?'':'disabled'}>Sell<small>${eur(value(p)*.8)}</small></button></td></tr>`).join('')}</table></div></div></div><small>Drag a player by ⠿ onto a lineup place to put him there; drag from place to place to swap. Yellow players are in the lineup. A squad needs at least 2 goalkeepers and 15 players. Click a name to see the player card.</small>`;
 }
 if(tab==='Transfers')h+=transferTabs()+(trTab==='staff'?staffMarket():transferPage());
 if(tab==='Club')h+=clubPage();
 if(tab==='Youth')h+=youthScreen();
 if(talk&&(tab==='Transfers'||tab==='Scouting'||tab==='Contracts'))h+=talkCard();
 $('view').innerHTML=h;
 if(tab==='Home'&&fixturesAll)$('view').innerHTML+=seasonFixtures();
 if(teamShown!==null&&G.clubs[teamShown])$('view').innerHTML+=teamCard(teamShown);
 // a player card opens on top of the team card
 {const p=[...G.squad,...G.market,...offers().map(o=>o.p),...G.clubs.flatMap(c=>c.youth),...G.clubs.slice(1).flatMap(c=>c.players)].find(q=>q.id===card);if(p){const fresh=!p.body||!p.history;$('view').innerHTML+=playerCard(p);if(fresh)save();}}
 if(tab==='Leagues'&&leaguePick)$('view').innerHTML+=leaguePicker();
 bindPlans($('view'),()=>render());
 mountHall();
}
// a sale must leave five skaters and a goalkeeper
const canSell=p=>!p.loan&&G.squad.filter(q=>q.gk===p.gk).length>(p.gk?2:LINES*5);

$('office').oninput=e=>{
 if(e.target.dataset.budget){budgetInput(e.target);return;}
 const t=e.target.dataset.talk;if(t){talk[t]=fromEur(e.target.value);for(const el of $('view').querySelectorAll(`[data-talk="${t}"]`))if(el!==e.target)el.value=e.target.value;return;}
 if(!e.target.dataset.search)return;
 mf.q=e.target.value;$('trResults').innerHTML=transferResults();
};
$('office').onchange=e=>{
 const d=e.target.dataset;
 if(d.photo){uploadPhoto(+d.photo,e.target.files[0]);return;}
 if(d.rateteam){rateTeam=e.target.value;rateNote='';render();return;}
 if(d.budget){save();render();return;}
 if(d.talk){if(talk)talk[d.talk]=fromEur(e.target.value);return;}
 if(d.trrole){trRole=e.target.value;render();return;}
 if(d.logoteam){logoTeam=e.target.value;return;}
 if(d.scout){scoutBrief[d.scout]=e.target.value;render();return;}
 if(d.mf)mf[d.mf]=e.target.value;else if(d.seat)seatPick[d.seat]=e.target.value;else return;
 render();
};
$('office').onclick=e=>{
 // a click on the dark area around the card closes it
 if(e.target.className==='shade'){closeTop();render();return;}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(!d.act)pending='';
 if(!d.reset)sure=false;
 if(d.take){const[div,name]=d.take.split('|');startCareer(name,div,false);}
 else if(d.own){if(!createOwn())return;}
 else if(d.cancel)choosing=false;
 else if(d.fixtures)fixturesAll=true;
 else if(d.tab){fixturesAll=false;tab=d.tab;card=teamShown=talk=null;youthClub=0;leaguePick=tab==='Leagues'&&b.closest('#tabs')?'country':null;if(d.full){shownDiv=null;leagueView='table';}}
 else if(d.leagues)leaguePick='league';
 else if(d.country)leaguePick='league';
 else if(d.youth!==undefined||d.promote||d.release||d.scout)youthAction(d);
 else if(d.card)card=+d.card;
 else if(d.rename)renamePlayer(+d.rename);
 else if(d.close)closeTop();
 else if(d.teamtalk){tab='Transfers';trTab='players';card=teamShown=null;startTalks(+d.teamtalk);}
 else if(d.team!==undefined)teamShown=+d.team;
 else if(d.msg){openMsg=+d.msg;tab='Messages';const m=G.messages.find(x=>x.id===openMsg);if(m)msgFilter='all';}
 else if(d.filter){msgFilter=d.filter;openMsg=null;}
 else if(d.readall)G.messages.forEach(m=>m.read=true);
 else if(d.accept)answerOffer(+d.accept,true);
 else if(d.decline)answerOffer(+d.decline,false);
 else if(d.div){shownDiv=d.div;leaguePick=null;}
 else if(d.sub)squadTab=d.sub;
 else if(d.jr)jrView=d.jr;
 else if(d.jrm)jrMode=d.jrm;
 else if(d.club)clubTab=d.club;
 else if(d.sort)chooseSort(d.sort);
 else if(d.view)G.poView=d.view;
 else if(d.lview)leagueView=d.lview;
 else if(d.go){playMatch(d.go);if(d.go!=='instant')return;}
 else if(d.auto)autoPick();
 else if(d.rotate)G.rotateGK=!G.rotateGK;
 else if(d.pick)choose(+d.pick);
 else if(d.act)contractAction(d.act);
 else if(d.prenew)startRenew(+d.prenew);
 else if(d.renew)renewStaffTalks(d.renew);
 else if(d.stalks){const[role,q]=d.stalks.split('|');startStaffTalks(role,+q);}
 else if(d.years&&talk)talk.years=d.years;
 else if(d.fire)fireStaff(d.fire);
 else if(d.names){downloadNames();return;}
 else if(d.namesup){uploadNames();return;}
 else if(d.ratesave){saveRatings();return;}
 else if(d.photodel){const p=[...G.squad,...G.clubs.flatMap(c=>c.players||[]),...G.market].find(p=>p.id===+d.photodel);if(p)removePhoto(p.name);return;}
 else if(d.logoup){uploadLogo();return;}
 else if(d.logodel){removeLogo(d.logodel);return;}
 else if(d.spick){const[k,i]=d.spick.split('|');sponsorPick[k]=+i;}
 else if(d.spsign)signSponsors();
 else if(d.stab)staffTab=d.stab;
 else if(d.findstaff){tab='Transfers';trTab='staff';trRole=d.findstaff;talk=null;}
 else if(d.trtab){trTab=d.trtab;talk=null;}
 else if(d.hseason)historyOpen=historyOpen?.season===+d.hseason?null:{season:+d.hseason,div:null};
 else if(d.hdiv)historyOpen.div=d.hdiv;
 else if(d.sendscout)sendScout();
 else if(d.up){const f=FACILITIES[d.up],cost=f.cost[G.fac[d.up]-1];if(!cost||G.money<cost)return;book('upgrades',cost);G.fac[d.up]++;}
 else if(d.sell){const p=G.squad.find(q=>q.id==d.sell);const price=Math.round(value(p)*.8);sellPlayer(p,price);send('transfer','Club secretary',`${p.name} sold`,`${tagName(p)} has left the club for ${eur(price)}.`);}
 else if(d.talks)startTalks(+d.talks);
 else if(d.offer)makeOffer();
 else if(d.build)buildSeats();
 else if(d.mfclear)mf={league:'all',type:'all',pos:'all',minAge:'',maxAge:'',maxWage:'',q:''};
 else if(d.next){
  const pos=table().indexOf(G.clubs[0])+1;const won=prize(pos)+playoffPrize();hallSeason(pos);newLedger();const back=returnLoanedOut();updateSponsors();for(const d of Object.values(G.sponsors||{})){d.earned=0;d.paid=0;}book('prize',won);G.season++;renewStaff();
  for(const p of G.squad){p.age++;if(p.age>30)for(const k of[...SKILLS,...(p.gk?['gkp']:[])])p[k]=Math.max(25,p[k]-rnd(4));
   if(p.age>27)p.pot=rating(p);}
  const home=back+returnLoans()+releaseExpired();const moved=promoteAndRelegate(),gone=home+youthNewSeason();adjustClubs();newSeason();buildJuniors();refreshMarket();buildListings();setBudget();shownDiv=null;G.news='A new season begins.'+moved+gone;G.results=[];send('board','Club chairman',`Season ${G.season} begins`,`Last season you finished ${pos}. Prize money of ${eur(won)} is in the account.${moved}${gone}`);
  if(openSlots().length){sponsorMail();tab='Messages';msgFilter='all';openMsg=G.messages[0].id;}
 }
 else if(d.reset)choosing=true;
 save();render();
};

// ---- match controls ----
function pause(){if(state==='play')state='pause';else if(state==='pause')state='play';}
$('pause').onclick=e=>{pause();e.target.blur();};
$('speed').onclick=e=>{speed=speed===1?2:speed===2?4:1;e.target.blur();};
$('cam').onclick=e=>{camera=(camera+1)%CAMERAS.length;e.target.blur();};
$('skip').onclick=()=>{finishNow();};
$('done').onclick=()=>{state='off';$('match').style.display='none';$('office').style.display='';tab='Home';render();};
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&(card!==null||fixturesAll)){if(card!==null)card=null;else closeTop();render();}
 if(state!=='off'&&e.code==='KeyP')pause();
});

load();render();
let last=performance.now();
(function loop(now){
 const dt=Math.min(.033,Math.max(0,(now-last)/1000)||0);last=now;
 if(state!=='off'){
  // goal celebrations always run at normal speed
  for(let i=0,n=state==='goal'?1:speed;i<n;i++)update(dt);
  if(state==='over'&&!settled)settle();
  drawView(dt);hud();
 }
 requestAnimationFrame(loop);
})(last);
