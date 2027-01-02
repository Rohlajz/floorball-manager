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
const KEY='floorball-manager-v1',MAX=35,SKATERS=5;
// a new career starts with this many, leaving room to sign; the fewest a team may have is 2 + 15
const START_SIZE=30;
const SKILLS=['sho','pas','ctl','def','int','phy','dis'];
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
let G,tab='Home',card=null,shownDiv=null,teamShown=null,leaguePick=null,leagueView=null,leagueAge='men',leagueRegion=null,fixturesAll=false,sure=false,nextId=1;

function makePlayer(level,gk){
 const a=()=>Math.round(clamp(level+rnd(25)-12,25,95));
 const p={id:G.nextId++,name:czechName(),age:17+rnd(18),gk:!!gk,...bio(gk),...Object.fromEntries(SKILLS.map(k=>[k,a()]))};
 if(gk)splitKeeping(p,a());
 return withPotential(Object.assign(p,{fit:100,goals:0}));
}
// young players have the most room to grow; some are far better prospects than others
function withPotential(p){
 const room=p.age<=20?8+rnd(22):p.age<=23?4+rnd(15):p.age<=27?rnd(7):0;
 p.pot=Math.min(95,rating(p)+room);return p;
}
// What a goalkeeper is judged on: first of all how soon he reacts (rea), how well he stops what comes to him (stp)
// and how quickly he gets across his goal (mov), which only goalkeepers have, then the three he shares with the others
const GK_OWN=['rea','stp','mov'],GK_SKILLS=['int','phy','dis'];
const skillsOf=p=>p.gk?[...SKILLS,...GK_OWN]:SKILLS,keeping=p=>(p.rea+p.stp+p.mov)/3;
// The three used to be one number. It is split the same way every time, by his name, so that their average is that
// number: some live by their reflexes, others by being in the way or by their legs
function splitKeeping(p,g){
 const most=Math.max(0,Math.min(95-g,g-5)),by=k=>nameHash(k+'|'+p.name)%13-6;
 let a=clamp(by('rea'),-most,most),b=clamp(by('stp'),-most,most);
 if(Math.abs(a+b)>most)b=-b;
 p.rea=g+a;p.stp=g+b;p.mov=g-a-b;delete p.gkp;
}
// every player of a career saved before that, wherever he is kept
function splitAllKeepers(x){
 if(!x||typeof x!=='object')return;
 if(x.gkp!==undefined){if(x.gk)splitKeeping(x,x.gkp);else delete x.gkp;}
 for(const k in x)splitAllKeepers(x[k]);
}
const rating=p=>Math.round(p.gk?keeping(p)*.7+GK_SKILLS.reduce((s,k)=>s+p[k],0)*.1:SKILLS.reduce((s,k)=>s+p[k],0)/SKILLS.length);
// how good he is at winning the draw: a stat of its own for centres. Until it has been trained it
// follows from ball control, intelligence and strength, with a knack of his own on top
// confidence: how cool he stays when it is him against the goalkeeper. A man's own nature, the same in every
// career; it does not count towards his rating
const confidenceOf=p=>p.cnf??clamp(Math.round(rating(p)*.5+p.int*.5)+nameHash(p.name||'')%31-15,25,95);
// how good he is at penalty shots, or a goalkeeper at stopping them
const penSkill=p=>Math.round(p.gk?keeping(p)*.65+p.int*.35:(confidenceOf(p)+p.ctl+p.sho+p.int)/4);
const faceoffSkill=p=>p.fac??clamp(Math.round(p.ctl*.45+p.int*.3+p.phy*.25)+((p.id||0)*31)%17-8,25,95);
// tired players play worse
const fit=p=>{const k=.75+.25*p.fit/100;const q={...p};for(const s of skillsOf(p))if(s!=='dis')q[s]*=k;return q;};

// every new career starts from the same numbers: while the world is built the dice are loaded, and
// each club has its own throws, so its ratings do not depend on which club you take
let fixedStart=false;
function seeded(key,fn){
 const real=Math.random;let h=2166136261;
 for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);
 Math.random=()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 try{return fn();}finally{Math.random=real;}
}
const fixed=(key,fn)=>fixedStart?seeded(key,fn):fn();
// a club's strength on the first day, before real results are taken into account
const startForm=name=>seeded('form|'+name,()=>rnd(13)-6);
function newGame(pick){
 fixedStart=true;
 try{seeded('world',()=>startWorld(pick));}finally{fixedStart=false;}
 buildListings();save();
}
function startWorld(pick){
 setLayout('real');for(const d of DIVS)if(d.base)d.size=d.base;
 G={nextId:1,money:START_MONEY,eco:2,season:1,round:0,cz:1,monthly:1,news:'Welcome, coach. Check your squad and tactics, then play your first match.',
  tactics:[0,1,2].map(()=>newPlan()),squad:[],lineup:[],market:[],clubs:[],layout:'real'};
 newLedger();
 const own=pick?.name||'Your club';
 fixed('squad|'+own,()=>{G.squad=roster(pick?pick.level:52);G.core=G.squad.length;fillReserves();});
 G.clubs=[{name:'Your club'}];
 if(pick){Object.assign(G.clubs[0],{name:pick.name,div:pick.div,own:pick.own,town:pick.town});G.money=Math.round(TURNOVER[divOf(pick.div).tier]*.2/500)*500;}
 buildWorld();
 assignHomes();
 G.clubs[0].level=LEVEL[divOf(G.clubs[0].div).tier]+startForm(own);
 addFacilities();newSeason();G.date=Date.UTC(seasonStartYear(),7,1);applyRosters();addYouth();dropMadeUp();applyResults();buildJuniors();numberAll();applyEdits();autoPick();addStaff();addHall();startSeats();refreshMarket();
}
function newSeason(){
 G.round=0;G.po=null;G.paidMonths=0;G.date=seasonStart();
 G.clubs.forEach((c,i)=>{Object.assign(c,{p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0,games:[]});
  if(i&&!c.players){const keep=c.level;c.players=fixed('squad|'+c.name,()=>roster(keep));}});
 G.squad.forEach(p=>{p.fit=100;p.goals=0;delete p.picks;});
 [...G.clubs[0].youth||[],...myResIds().flatMap(i=>G.clubs[i].players||[])].forEach(p=>{p.goals=0;delete p.picks;});
 G.clubs.forEach(c=>[...c.youth||[],...c.players||[]].forEach(p=>p.fit=100));
 [...G.squad,...G.clubs.flatMap(c=>c.players||[])].forEach(p=>delete p.ls);
 // the career has to fit in the browser's storage: players of Regional and district clubs keep no older history
 G.clubs.forEach((c,i)=>{if(i&&divOf(c.div)?.tier>4)for(const p of c.players||[]){delete p.cr;delete p.rh;}});
 G.stats=2;G.crows=1;
}
function refreshMarket(){
 // free agents you are talking to stay on the list
 const freed=(G.market||[]).filter(p=>p.freed===G.season||bidFor(p.id));
 G.market=[...Array.from({length:10+Math.round(scoutPower()*3)},(_,i)=>makePlayer(LEVEL[myDiv().tier]-8+rnd(24),i<2)),...freed];}
function autoPick(){
 G.lineup=buildLines(teamPool('main').filter(p=>!isOut(p)),p=>rating(p)*(.6+.4*p.fit/100)).map(p=>p?p.id:null);
 // with too few healthy players, the injured have to fill the gaps
 G.lineup.forEach((id,slot)=>{if(!id)G.lineup[slot]=coverFor(slot)?.id??teamPool('main').find(q=>q.gk===(slot>=GK1)&&!G.lineup.includes(q.id)&&!isGuest(q,'main'))?.id??null;});
 capMain();
}
const starters=()=>{const pool=teamPool('main');return G.lineup.map(id=>pool.find(p=>p.id===id));};
const ready=()=>starters().length===DRESSED&&starters().every(Boolean)&&new Set(G.lineup).size===DRESSED;

// ---- saving ----
// A career is several megabytes of text. Writing it after every click held up the page each time, so a save is only
// noted here, and the text is put together and packed (pack.js) in small pieces while nothing else is going on. Whatever
// changes the career meanwhile makes it start again, and leaving the page writes at once what is still missing.
let saveDue=false,saveRun=null,saveTimer=0,packs=true;
const saveRoom={},PACK_SEEN='floorball-manager-packed';
function save(){numberAll();if(noCareer)return;saveDue=true;saveRun=null;if(!saveTimer)saveTimer=setTimeout(savePiece,200);}
function saveStart(){
 trackRatings();
 return{g:G,pack:packer(saveRoom),keys:Object.keys(G).filter(k=>k!=='clubs'),text:'{',at:0,club:0};
}
// one small piece of it; true when that was the last one (the clubs, by far the most of it, come last)
function saveStep(run){
 if(run.at<run.text.length)run.pack.add(run.text.slice(run.at,run.at+=40000));
 else if(run.keys.length){const k=run.keys.shift(),t=JSON.stringify(G[k]);run.at=0;run.text=t===undefined?'':JSON.stringify(k)+':'+t+',';if(!run.keys.length)run.text+='"clubs":[';}
 else if(run.club<G.clubs.length)run.pack.add((run.club?',':'')+JSON.stringify(G.clubs[run.club++]));
 else{run.pack.add(']}');return true;}
 return false;
}
function savePiece(){
 saveTimer=0;if(!saveDue)return;
 const end=performance.now()+7;let done=false;
 if(saveRun?.g!==G)saveRun=saveStart();
 while(!done&&performance.now()<end)done=saveStep(saveRun);
 if(!done){saveTimer=setTimeout(savePiece,8);return;}
 const run=saveRun;saveRun=null;saveDue=false;
 if(!keepCareer(run.pack))slimDown();
}
// writes at once whatever has not been written yet
function saveNow(){
 if(!saveDue||noCareer)return;
 clearTimeout(saveTimer);saveTimer=0;saveDue=false;
 const run=saveRun?.g===G?saveRun:saveStart();saveRun=null;
 while(!saveStep(run));
 if(!keepCareer(run.pack))slimDown();
}
addEventListener('pagehide',saveNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow();});
function keepCareer(p){
 let text=p.done();
 // the very first one in this browser is read back before it is trusted
 let seen=null;try{seen=localStorage.getItem(PACK_SEEN);}catch(e){}
 if(packs&&!seen)try{packs=p.same(text);}catch(e){packs=false;}
 if(!packs)text=JSON.stringify(G);
 try{localStorage.setItem(KEY,text);}catch(e){return false;}
 if(packs&&!seen)try{localStorage.setItem(PACK_SEEN,'1');}catch(e){}
 saveLost(false);return true;
}
function store(){const run=saveStart();while(!saveStep(run));return keepCareer(run.pack);}
// A very long career may still outgrow the browser's storage: the least important things go first, until it fits again.
// When even a small one does not fit, the browser has no room for this page at all (a private window, or a full disk):
// nothing is thrown away then, and the manager is told to keep his career in a file
function slimDown(){
 let size=0;try{size=pack(JSON.stringify(G)).length;}catch(e){}
 if(size>1.5e6){
  const games=test=>G.clubs.forEach((c,i)=>{if(test(c))for(const g of c.games||[])delete g.k;});
  for(const less of[()=>games(c=>c.div!==G.clubs[0].div),()=>games(()=>true),()=>G.clubs.forEach((c,i)=>{if(i)for(const p of[...c.players||[],...c.youth||[]]){delete p.rh;delete p.rx;}}),
   ()=>G.clubs.forEach((c,i)=>{if(i)for(const p of c.players||[])delete p.cr;}),()=>{for(const r of G.results||[])delete r.st;}]){less();if(store())return;}
 }
 saveLost(true);
}
// the bar that says so stays until a save succeeds
function saveLost(lost){
 let bar=document.getElementById('unsaved');
 if(!lost){bar?.remove();return;}
 if(bar)return;
 bar=document.body.appendChild(Object.assign(document.createElement('div'),{id:'unsaved'}));bar.setAttribute('role','alert');
 bar.innerHTML='<p><span>This browser has no room to save your career.</span> <span>Download it, so that you do not lose it.</span></p><button>Download career</button>';
 bar.querySelector('button').onclick=downloadCareer;
}
function load(){
 let kept=null;try{kept=unpack(localStorage.getItem(KEY));G=JSON.parse(kept);}catch(e){G=null;}
 if(!G){noCareer=choosing=true;newGame();return;}
 if(kept.includes('"gkp"'))splitAllKeepers(G);
 startCareerRows();
 for(const i of myResIds())topUp(G.clubs[i].players,G.clubs[i].level); // never under 15 and 2
 // the page was left in the middle of a match
 restorePlans();
 addFacilities();addFinance();addSkills();addLineTactics();
  // play-offs already under way take the new name of their first round
  for(const st of G.po?.stages||[])for(const s of st)if((s.name==='Round of 16'||s.name==='Předkolo')&&(s.league==='L1'||s.league==='L2'))s.name='Preliminary round';
  for(const st of G.po?.stages||[])for(const s of st)s.name={'Play-down, round 1':'Play-down semifinal','Play-down':'Play-down semifinal','Play-down, round 2':'Play-down final'}[s.name]||s.name.replace('Baráž','Play-down').replace('Play-out','Play-down');
 setLayout(G.layout||'old');fitSizes();
 if(!G.clubs[0].div)joinPyramid();
 removeDivisionF();
 addRegions();
 if(LAYOUT==='old')removeEighthGroup();
 wagesToMonthly();
 if(!G.czNames)realNames();
 addYouth();fillSquads();fillReserves();
 // careers started before made-up players left the Superliga
 if(!G.onlyReal){dropMadeUp();autoPick();if(G.listed)buildListings();}
 // a career still in its first season takes on the strengths from real results
 addRealSeats();
 if(!(G.byResults>=2)){if(G.season===1){applyResults();G.ratingsPending=true;}G.byResults=3;}
 // careers from before last season's Národní liga results counted
 else if(G.byResults===2){if(G.season===1)applyResults([3,4]);G.byResults=3;}
 if(!G.cz){czechNames();save();}
 addJuniors();
 addMarket();addStaff();addHall();
 G.clubs.forEach(c=>{c.ow=c.ow||0;c.ol=c.ol||0;});
 toRealLeagues();
 assignHomes();
 mendDivize();
 // Regional and district clubs are rated by this season's tables, once the real leagues are in place
 if(G.byResults===3){if(G.season===1)applyResults([5,6]);G.byResults=4;}
 if(G.byResults===4){if(G.season===1)applyResults(['L5G']);G.byResults=5;}
 if(G.byResults===5){if(G.season===1)applyResults(['L5C']);G.byResults=6;}
 if(G.byResults===6){if(G.season===1)applyResults(['L6E']);G.byResults=7;}
 if(!G.youthCap){capAllYouth(false);G.youthCap=1;}
 startStats();
 // playoffs begun under the older rules start again
 if(G.po&&G.po.v!==2)G.po=null;
 if(!G.po&&G.round>=roundsTotal())startPlayoffs();else if(G.po)advancePlayoffs();save();}
// careers from the single eight-team league move into the pyramid
function joinPyramid(){
 buildWorld();newSeason();addYouth();refreshMarket();
 G.news='There are now six levels of leagues. Your club starts this season in the 4th league A with the same squad, money and facilities.';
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
 if(i===0){dropCupPlayers();capMain();}
 const c=G.clubs[i];
 // fifteen skaters and the first goalkeeper take part
 const six=i===0?starters():resKind(i)?matchLineup(resKind(i)):keeperTurn(i,buildLines(clubFit(i)));
 return{name:c.name,special:specialFor(six,i===0),tactics:i===0?G.tactics:[c.tactics,c.tactics,c.tactics],lineup:six.slice(0,GK1+1).map((p,k)=>({...(i===0?fit(atPos(p,k)):atPos(p,k)),name:tagName(p),ovr:rating(p)})),
  // the second goalkeeper does not play, but he is on the bench for the goals
  reserve:six[GK1+1]?{...atPos(six[GK1+1],GK1+1),name:tagName(six[GK1+1]),gk:true}:null};
}
function closeTop(){if(staffShown!==null&&card===null&&teamShown===null){staffShown=null;return;}if(squadPick){squadPick=false;return;}if(newsShown!==null){newsShown=null;return;}if(leaguePick){leaguePick=null;return;}if(fixturesAll&&card===null&&teamShown===null){fixturesAll=false;return;}if(card!==null&&(teamShown!==null||talk))card=null;else if(squadShown)squadShown=null;else card=teamShown=talk=null;}
// 3 points for a win, 2 after overtime, 1 for losing in overtime
// 'SO' after a shootout, 'OT' after overtime, false in normal time
const endedBy=()=>shootout?'SO':overtime>0?'OT':false;
function record(a,b,x,y,ot){
 const A=G.clubs[a],B=G.clubs[b];
 for(const[c,f,ag]of[[A,x,y],[B,y,x]]){c.p++;c.gf+=f;c.ga+=ag;
  // the last five results, newest last
  c.last=[...(c.p>1&&c.last||[]),f>ag?1:0].slice(-5);
  if(f>ag){ot?c.ow++:c.w++;c.pts+=ot?2:3;}else if(ot){c.ol++;c.pts++;}else c.l++;}
}
function poisson(m){let k=0,p=1;const L=Math.exp(-m);do{k++;p*=Math.random();}while(p>L);return k-1;}
// The goals of both sides in a match that is not played out: about eight together, as in the matches you play yourself.
// d: how much better the first side is, a fifth of the difference between the two ratings; len: shorter matches
const GOALS_EACH=3.95;
const madeUpScore=(d,len=1)=>[d,-d].map(x=>poisson(clamp(GOALS_EACH+x*.78,.6,9)*len));
// ---- match screen ----
let fanNight=null,opp=1,settled=true,speed=1,carried=0,seenMarks=0;
// your next game: a league round, or the next one of your playoff series
function nextGame(){
 // (a friendly of the pre-season comes before anything else)
 const f=friendlyNext();if(f)return{opp:f.opp,home:f.home,friendly:f};
 const c=cupMine();
 if(c&&(!leagueNext()||c.date<leagueNextDate()))return{opp:c.opp,home:c.home,neutral:c.neutral,host:c.host,cup:c};
 return leagueNext();
}
function leagueNext(){
 if(G.round<roundsTotal()){const m=fixtures(G.round).find(f=>f.includes(0));return{opp:m[0]||m[1],home:m[0]===0};}
 const s=mySeries();
 if(!s)return null;
 const higher=s.a===0;
 return{opp:higher?s.b:s.a,home:!!PATTERN[s.type][playedOf(s)]===higher,neutral:s.type==='bo1',series:s};
}
// what is changed in the match window lasts for that match only: the plans made on the Squad
// page are set aside at the start and brought back afterwards
const keepPlans=()=>{G.preMatch=JSON.stringify({lineup:G.lineup,tactics:G.tactics,special:G.special,shifts:G.shifts});};
function restorePlans(){
 if(!G.preMatch)return;
 const was=JSON.parse(G.preMatch);delete G.preMatch;
 G.lineup=was.lineup;G.tactics=was.tactics;if(was.shifts)G.shifts=was.shifts;else delete G.shifts;if(was.special)G.special=was.special;else delete G.special;
}
function bigNight(next){
 if(next.cup)return cupStep(next.cup.slot)>=5?()=>true:null;
 const s=next.series;
 if(!s)return null;
 if(isAgg(s))return s.n===1?()=>true:null;
 const wins=[s.a===0?s.wa:s.wb,s.a===0?s.wb:s.wa],enough=need(s);
 return t=>wins[t]+1>=enough;
}
function playMatch(mode){
 const next=nextGame();
 if(overLimit()){tab='Home';return;}
 if(!ready()||!next)return;
 sideNow=null;
 advanceTo(nextDate());
 opp=next.opp;
 keepPlans();
 startEngine(next);planHurt();
 // the nights that end with the players among their supporters: the last rounds of the cup,
 // and the game that wins a play-off or play-down series
 fanNight=bigNight(next);
 gate=0;atHome=next.home;pullNow=matchPull(next);
 // a quick sim shows the same statistics window over the page you were on
 if(mode==='instant'){setupKits(names,next.home?0:1);finishNow();settle();showQuickReport();return;}
 if(mode==='quick'){runQuick(()=>{settle();showQuickReport();});return;}
 localStorage.removeItem(LIVE);
 speed=1;carried=0;seenMarks=0;delete $('report').dataset.whole;$('report').innerHTML='';$('report').classList.remove('closed','quick');
 $('office').style.display='none';$('match').style.display='block';
 // home matches are played in your stadium, away matches in the opponent's
 const home=next.home;
 $('plans').innerHTML='';inWindow=false;setupKits(names,home?0:1);
 // the crowd in the hall is the attendance that goes into the books
 gate=home&&!next.neutral?crowd(undefined,pullNow).total:awayCrowd(next.host||opp,next.neutral);
 // cup evenings draw smaller crowds
 if(next.cup&&next.cup.slot<cupFinal()||next.friendly&&!home)gate=Math.round(gate*.4);
 endReplay();clearReel();
 // from here on the match counts, whatever happens to the page
 G.live={opp,gate,hurt:matchHurt};save();keepLive();
 // no pull-to-refresh on phones meanwhile
 document.documentElement.classList.add('inmatch');
 startView(5,names[home?0:1],next.neutral?undefined:home?0:next.host||opp);hud();
}
// An instant result is worked out in short pieces, so that the page stays alive, and shows how the match is going
let quickRun=false;
function runQuick(done){
 quickRun=true;setupKits(names,atHome?0:1);
 const box=document.body.appendChild(Object.assign(document.createElement('div'),{className:'daypass'})),order=atHome?[0,1]:[1,0];
 box.setAttribute('role','status');
 box.innerHTML=`<div class="quickbox"><div>${order.map(i=>`<span>${crest(names[i],46)}<b>${names[i]}</b></span>`).join('<strong></strong>')}</div><i><u></u></i><small></small></div>`;
 const goals=box.querySelector('strong'),bar=box.querySelector('u'),clock=box.querySelector('small');
 const show=()=>{
  goals.textContent=order.map(i=>score[i]).join(' : ');
  const part=period>3?1:(period-1+(1-Math.max(0,time)/PERIOD))/3;bar.style.width=Math.round(part*100)+'%';
  clock.textContent=shootout?'Penalty shots':period>3?'Overtime':['1st period','2nd period','3rd period'][period-1];
 };
 const piece=()=>{
  const end=performance.now()+32;
  while(state!=='over'&&performance.now()<end)for(let k=0;k<12&&state!=='over';k++){update(1/20);hurtTick(true);}
  show();
  if(state!=='over'){setTimeout(piece,0);return;}
  quickRun=false;box.remove();done();
 };
 if(state==='pause')state=paused;
 show();setTimeout(piece,0);
}
function showQuickReport(){
 const box=$('report');box.classList.remove('closed');box.classList.add('quick');
 box.innerHTML=reportWindow(doctorNote()+matchReport(),'Match statistics');
}
function startEngine(next){
 kickOff(side(0),side(opp),true,!!next.series||!!next.cup&&cupKO(next.cup.slot),next.series?.name==='Superfinále'?'superfinal':next.series?'playoff':next.cup?cupRules(next.cup.m,next.cup.slot):leagueRules(myDiv().tier),next.cup?cupMinutes(next.cup.m,next.cup.slot):leagueMinutes(myDiv().tier),
  // cup: from the 4th round
  next.cup?cupStep(next.cup.slot)>=2:myDiv().tier<=4);settled=false;
 // two matches with the goals added: the first may end level, the second starts from the score of the first
 const s=next.series;
 if(s&&isAgg(s)){knockout=s.n===1;headStart=s.a===0?[s.wa,s.wb]:[s.wb,s.wa];}
}

// ---- a match cannot be started again by reloading the page ----
// the state of a watched match is noted as it goes; a page that was left during one plays
// it to the end from that point
const LIVE=KEY+'-live';
function keepLive(){
 if(settled||!G.live)return;
 try{localStorage.setItem(LIVE,JSON.stringify({score,period,time,played,overtime,events,assists,marks,tally,penalties:livePenalties(),shootout,timeOuts,hurt:matchHurt,state:state==='pause'?paused:state}));}catch(e){}
}
function resumeMatch(){
 for(const p of G.squad?ownPlayers():[])if(p.out?.inMatch)delete p.out;
 if(!G.live)return;
 const next=nextGame();
 if(!next||next.opp!==G.live.opp){delete G.live;save();return;}
 next.date=nextDate();opp=next.opp;gate=G.live.gate;pullNow=matchPull(next);fanNight=null;atHome=next.home;
 keepPlans();startEngine(next);
 let was=null;try{was=JSON.parse(localStorage.getItem(LIVE));}catch(e){}
 // those already hurt go off again, without a word
 matchHurt=(was?.hurt||G.live.hurt||[]).map(h=>({...h,done:false}));verdicts=[];
 if(was){
  ({score,period,time,played,overtime,events,assists,marks,tally,penalties,shootout}=was);
  timeOuts=was.timeOuts||freshTimeouts();
  // a golden goal or the last penalty shot had already decided it
  if(was.state==='over'||(overtime&&!shootout&&behindBy()!==0))state='over';
  else if(shootout){if(was.state==='after')afterShot();else nextShootout();}
  else{setup((period-1)%2);faceoff();}
 }
 finishNow();settle();state='off';
 G.news='You left during a match, so it was played to the end without you. '+G.news;save();render();
}
addEventListener('load',resumeMatch);
addEventListener('pagehide',keepLive);
addEventListener('beforeunload',e=>{if(!settled&&G.live){keepLive();e.preventDefault();e.returnValue='';}});
addEventListener('keydown',e=>{if(!settled&&G.live&&(e.key==='F5'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r')))e.preventDefault();},true);
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let shown='';
// refresh the scoreboard and statistics
// which side is at home in this match; yours is always side 0 in the game itself
let atHome=true;
const homeOrder=()=>atHome?[0,1]:[1,0];
// three letters for the scoreboard, from the word that tells the club apart
function shortNames(list){
 const plain=w=>w.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'');
 const general=/^(1|sc|fbc|fbk|fk|tj|sk|hfbc|fat|pipe|floorball|florbal|fbs|sportovni|klub|z|a|the|tbc|nazel|x|d)$/i;
 const words=name=>{const all=name.split(/[\s.\-]+/).map(plain).filter(Boolean),own=all.filter(w=>!general.test(w)&&w.length>2);return own.length?own:all;};
 const first=list.map(n=>words(n)[0].slice(0,3).toUpperCase());
 if(first[0]===first[1]){const w=words(list[1]);first[1]=(w[1]?w[0][0]+w[1].slice(0,2):w[0].slice(0,2)+w[0].slice(-1)).toUpperCase();}
 return first;
}
// the penalty shots of one side beside its score: green went in, red did not, the one being taken is ringed
function shotDots(t){
 const mine=shootout.list.filter(x=>x.t===t),now=!!shot&&shot.t===t,n=Math.max(ot.shots,mine.length+(now?1:0));
 const dots=Array.from({length:n},(_,k)=>{const x=mine[k];return x?`<i class="${x.scored?'in':'out'}" title="${esc(x.name)}"></i>`:`<i class="${now&&k===mine.length?'now':''}"></i>`;});
 return`<span class="shots" role="img" aria-label="${mine.filter(x=>x.scored).length}/${mine.length}">${dots.slice(-7).join('')}</span>`;
}
function hud(){
 const ended=state==='over',total=tally.poss[0]+tally.poss[1],poss=total?Math.round(tally.poss[0]/total*100):50;
 const big=partying()||state==='break'||state==='after'||ended;
 $('match').classList.toggle('finale',state==='party');
 // period on the left, time on the right
 let clock=ended?'<span>Full time</span>':shootout?`<span>PS</span><span>${homeOrder().map(t=>shootout.goals[t]).join('–')}</span>`:inTimeout()?`<span>T</span><span>${timeoutClock()}</span>`:`<span>${periodName()}</span><span>${gameClock()}</span>`;
 if(headStart[0]+headStart[1]&&!shootout){const[h,a]=homeOrder();clock+=`<span class="both" title="Both matches together">Σ ${score[h]+headStart[h]}:${score[a]+headStart[a]}</span>`;}
 if($('clock').dataset.html!==clock){$('clock').dataset.html=clock;$('clock').innerHTML=clock;}
 const banner=big||note>0||state==='timeout'?msg:'';
 $('banner').textContent=banner;$('banner').className=banner?(big?'show big':'show')+(partying()?' low':''):'';
 // the home team on top; beside each, the penalties it is serving and whether its net is empty
 const abbr=shortNames(names);
 homeOrder().forEach((t,row)=>{
  const line=`${crest(names[t],24)}<span title="${esc(names[t])}">${abbr[t]}</span><b>${score[t]}</b>`;
  const el=$('row'+row);if(el.dataset.html!==line){el.dataset.html=line;el.innerHTML=line;el.style.setProperty('--c',`var(--t${t},${t?'#e5342b':'#ffc400'})`);}
  const side=(pulled[t]?'<span class="net">Empty net</span>':'')+penalties.filter(n=>n.t===t).map(n=>{return`<span title="${esc(n.name)}"><em>${esc(n.name.split(' ')[0])}${n.double?' 2+2':''}</em><b>${clockText(Math.ceil(n.left*CLOCK))}</b></span>`;}).join('');
  const html=shootout?shotDots(t):side,box=$('side'+row);if(box.dataset.html!==html){box.dataset.html=html;box.innerHTML=html;}
 });
 const rows=[['Possession',poss,100-poss,'%'],['Shots',...tally.shots,''],['Saves',...tally.saves,''],['Fouls',...tally.fouls,''],['Penalty minutes',...tally.pim,'']];
 const html=rows.map(([n,a,b,u])=>`<div class="line"><b>${a}${u}</b><span>${n}</span><b>${b}${u}</b><em><u style="width:${a+b?a/(a+b)*100:50}%"></u></em></div>`).join('');
 if(html!==shown){shown=html;$('stats').innerHTML=html;}
 $('done').style.display=ended?'':'none';
 // when it is over the full statistics take the place of the live ones
 for(const id of['stats'])$(id).style.display=ended?'none':'';
 for(const id of['pause','speed','skip','period','pull','timeoutbtn','plansbtn'])$(id).style.display=ended?'none':'';
 $('pause').textContent=state==='pause'?'▶ Play':'❚❚ Pause';
 for(const b of $('speed').querySelectorAll('button'))b.classList.toggle('on',+b.dataset.speed===speed);
 $('pull').textContent=pulled[0]?'Return goalie':'Pull goalie';$('pull').classList.toggle('on',pulled[0]);
 $('period').disabled=!!shootout;
 // while a B team or youth coach is in charge, the bench is his
 if(sideNow&&!sideNow.manage)for(const id of['plansbtn','pull','timeoutbtn'])$(id).style.display='none';
 const mineOut=timeOuts[0];$('timeoutbtn').disabled=mineOut.used||mineOut.asked||!!shootout;
 $('timeoutbtn').textContent=mineOut.asked?'Timeout at the next break':'Timeout';
 $('replaybtn').style.display=ended?'none':'';$('replaybtn').disabled=reel.length<20;
 $('pull').disabled=!!(shot||shootout);$('pull').title=$('pull').disabled?'Not available during a penalty shot':'';
 // the statistics pop up in their own window; it can be closed and opened again
 if(ended&&!$('report').dataset.whole){$('report').dataset.whole='1';$('report').classList.remove('closed');$('report').innerHTML=reportWindow(doctorNote()+matchReport(),'Match statistics');}
 // a window after every period, also when it was simmed to its end
 if(state==='break'&&marks.length>seenMarks){seenMarks=marks.length;$('report').classList.remove('closed');$('report').innerHTML=reportWindow(matchReport(marks.length-1),'Period statistics',true);}
 if(!ended&&state!=='break'&&state!=='pause'&&$('report').innerHTML)$('report').innerHTML='';
 $('statsbtn').style.display=ended?'':'none';
 $('cam').textContent='Camera: '+CAMERAS[camera];
}
// which parts of the match have statistics of their own
function periodParts(){
 const{marks,played,over,parts}=onBoard(),last=marks[marks.length-1],extra=over&&(!last||played>last.played);
 return Array.from({length:parts??marks.length+(extra?1:0)},(_,k)=>k);
}
const partName=k=>k<3?`${['1st','2nd','3rd'][k]} period`:k===3?'Overtime':`Overtime ${k-2}`;
const minus=(a,b)=>Array.isArray(a)?a.map((v,i)=>minus(v,b?.[i])):typeof a==='object'?Object.fromEntries(Object.keys(a).map(k=>[k,minus(a[k],b?.[k])])):a-(b||0);
// the figures of one period, or of the whole match when no period is given
function statsOf(k){
 const{marks,tally,events,assists,score}=onBoard();
 if(k===null)return{tally,events,assists,score};
 const from=marks[k-1],to=marks[k]||{tally,events:events.length,assists:assists.length,score};
 return{tally:minus(to.tally,from?.tally),events:events.slice(from?.events||0,to.events),assists:assists.slice(from?.assists||0,to.assists),score:minus(to.score,from?.score)};
}
// the shot that won a shootout: the one that took the winners past everything the other side scored
function winningShot(list,score){
 const w=score[0]>score[1]?0:1;let need=list.filter(x=>x.t!==w&&x.scored).length+1;
 return list.find(x=>x.t===w&&x.scored&&--need===0);
}
// the page of the shootout: who went, round after round, and whether he scored
function shootoutReport(tabs){
 const{score,names,shootout:{list},home}=onBoard(),order=home?[0,1]:[1,0],won=winningShot(list,score),by=order.map(t=>list.filter(x=>x.t===t)),goals=by.map(l=>l.filter(x=>x.scored).length);
 const cell=x=>x?`<td class="left ${x===won?'won':''}"><i class="dot ${x.scored?'in':'out'}"></i><span><b>${esc(x.name)}</b><small>${x.scored?'Goal':'No goal'}</small>${x===won?'<em class="winner">Winning goal</em>':''}</span></td>`:'<td></td>';
 return`${tabs}<h2>Shootouts</h2><div class="final">${order.map((t,k)=>`<div>${crest(names[t],48)}<b>${esc(names[t])}</b></div>${k?'':`<strong>${goals[0]} – ${goals[1]}</strong>`}`).join('')}</div>
 <table class="shootlist">${Array.from({length:Math.max(by[0].length,by[1].length)},(_,k)=>`<tr><th>${k+1}</th>${cell(by[0][k])}${cell(by[1][k])}</tr>`).join('')}</table>`;
}
// the statistics shown after each period and when the match is over
function matchReport(k=null){
 const{score:whole,names,shootout,msg,over,home}=onBoard(),{tally,events,assists,score:part}=statsOf(k);
 const shots=over&&shootout?.list?.length?shootout.list:null;
 const tabs=over?`<div class="row parts">${[null,...periodParts(),...(shots?['so']:[])].map(p=>`<button data-part="${p===null?'all':p}" class="${p===k?'on':''}">${p===null?'Whole match':p==='so'?'Shootouts':partName(p)}</button>`).join('')}</div>`:'';
 if(k==='so')return shootoutReport(tabs);
 // the goal that decided it: in overtime the last one, in a shootout the winning shot
 const third=onBoard().marks[2],golden=over&&!shootout&&third?onBoard().events.slice(third.events).filter(e=>e.text.startsWith('Goal: ')).pop():null,deciding=shots&&k===null?winningShot(shots,whole):null,WON='<em class="winner">Winning goal</em>';
 const total=tally.poss[0]+tally.poss[1],poss=total?Math.round(tally.poss[0]/total*100):50;
 const row=(label,a,b)=>`<tr><td>${a}</td><th>${label}</th><td>${b}</td></tr>`;
 // a save percentage counts the shots that reached the goalkeeper
 const saved=t=>{const s=tally.saves[t],g=part[1-t]-(k===null&&shootout&&part[1-t]>part[t]?1:0);return s+g?Math.round(s/(s+g)*100)+'%':'–';};
 const players=t=>{const m=new Map(),get=n=>m.get(n)||m.set(n,{g:0,a:0,pim:0}).get(n);
  for(const e of events)if(e.t===t){if(e.text.startsWith('Goal: ')&&!e.og)get(e.text.slice(6)).g++;if(e.text.startsWith('Penalty: '))get(e.text.slice(9)).pim+=2;if(e.text.startsWith('Double penalty: '))get(e.text.slice(16)).pim+=4;}
  for(const a of assists)if(a.t===t)get(a.name).a++;
  const list=[...m].sort((a,b)=>b[1].g+b[1].a-a[1].g-a[1].a||b[1].g-a[1].g);
  return`<section><h3 class="teamhead">${crest(names[t],22)}<span>${esc(names[t])}</span></h3>${list.length?`<table><tr><th class="left">Player</th><th title="Goals">G</th><th title="Assists">A</th><th title="Penalty minutes">PIM</th></tr>${list.map(([n,x])=>`<tr><td class="left">${esc(n)}</td><td>${x.g}</td><td>${x.a}</td><td>${x.pim}</td></tr>`).join('')}</table>`:'<small>No points or penalties.</small>'}</section>`;};
 // the goals in order, with the time counted through the 60 minutes
 const[h,w]=home?[0,1]:[1,0],two=n=>String(n).padStart(2,'0');
 const goals=events.filter(e=>e.text.startsWith('Goal: ')).map(e=>`<li class="${e===golden?'won':''}"><time>${two(Math.floor(e.sec/60))}:${two(e.sec%60)}</time>${crest(names[e.t],20)}<span>${esc(e.text.slice(6))}${e.assist?` <small>(${esc(e.assist)})</small>`:''}${e.og?' <b class="man og" title="Own goal">OG</b>':''}${e.man?` <b class="man ${e.man.toLowerCase()}" title="${e.man==='PP'?'Power play':'Short-handed'}">${e.man}</b>`:''}${e.en?' <b class="man en" title="Empty net">EN</b>':''}${e===golden?WON:''}</span></li>`).join('')+(deciding?`<li class="won"><time>SO</time>${crest(names[deciding.t],20)}<span>${esc(deciding.name)}${WON}</span></li>`:'');
 const club=t=>`<div>${crest(names[t],48)}<b>${esc(names[t])}</b></div>`,values=(label,list,fix=v=>v)=>row(label,fix(list[h]),fix(list[w]));
 const title=over?`Match statistics <small>${esc(k===null?msg:partName(k))}</small>`:`End of ${partName(k).toLowerCase()} <small>score ${whole[h]} – ${whole[w]}</small>`;
 return`${tabs}<h2>${title}</h2><div class="final">${club(h)}<strong>${part[h]} – ${part[w]}</strong>${club(w)}</div>
 ${goals?`<ul class="scorers">${goals}</ul>`:'<p class="scorers"><small>No goals.</small></p>'}
 <div class="grid"><section><table class="vs"><tr class="logos"><td>${crest(names[h],40)}</td><th></th><td>${crest(names[w],40)}</td></tr>${values('Possession',[poss,100-poss],v=>v+'%')}${values('Shots',tally.shots)}${values('Shots on goal',tally.on)}${values('Blocked shots',tally.blocked)}${values('Shots off target',tally.shots.map((n,t)=>Math.max(0,n-tally.on[t]-tally.blocked[t])))}${values('Saves',tally.saves)}${values('Save percentage',[saved(0),saved(1)])}${values('Fouls',tally.fouls)}${values('Penalty minutes',tally.pim)}${values('Power-play goals',tally.pp)}</table></section>
 ${players(h)}${players(w)}</div>`;
}
const reportWindow=(body,label,go)=>`<div class="window" role="dialog" aria-modal="true" aria-label="${label}"><button class="close" data-shut="1" aria-label="Close">✕</button>${seriesBack?'<button class="sback" data-backseries="1">‹ Back to the series</button>':''}${body}${go?'<div class="row go-on"><button class="go" data-shut="1">Continue</button></div>':''}</div>`;
// while the statistics of a period are up, the match waits
const periodOpen=()=>state==='break'&&$('report').innerHTML!=='';
function shutReport(){
 // a match opened from the fixtures
 if(kept){kept=seriesBack=null;$('report').classList.remove('quick');$('report').innerHTML='';return;}
 // after a quick sim there is no match view to go back to: the window just goes
 if($('report').classList.contains('quick')){$('report').classList.remove('quick');$('report').innerHTML='';state='off';return;}
 if(state==='over')$('report').classList.add('closed');
 else $('report').innerHTML='';
}
// raises a few stats, never taking the rating past the potential
function develop(p){
 const before=rating(p),old={...p};
 const focus=focusOf(p);
 for(let i=0;i<2;i++){
  // (a goalkeeper mostly works on his own three: three points, wherever they fall)
  if(p.gk&&Math.random()<.6){for(let n=0;n<GK_OWN.length;n++){const k=pick(GK_OWN),to=p[k]<95?k:GK_OWN.find(x=>p[x]<95)||k;p[to]=Math.min(95,p[to]+1);}continue;}
  const k=focus&&Math.random()<.7?focus:pick(p.gk?GK_SKILLS:SKILLS);p[k]=Math.min(95,p[k]+1);
 }
 if(rating(p)>p.pot){Object.assign(p,old);return false;}
 if(p.pos==='C'&&!p.gk&&Math.random()<.5)p.fac=Math.min(95,faceoffSkill(p)+1);
 if(Math.random()<.12)p.cnf=Math.min(95,confidenceOf(p)+1);
 return rating(p)>before;
}
// this season, for every player in your squad: matches, times in the lineup of 17, times starting
function countPicks(){
 for(const p of teamPool('main')){
  const a=p.picks||(p.picks={of:0,in:0,start:0}),slot=G.lineup.indexOf(p.id);
  a.of++;if(slot>=0)a.in++;if(slot>=0&&slot<5||slot===GK1)a.start++;
 }
}
// 1 July: contracts have run out, leagues are made up anew and everybody is a year older
function startSeason(){withoutLore(nextSeason);}
function nextSeason(){
 jrFinish();juniorSnapshot();juniorMoves();const pos=table().indexOf(G.clubs[0])+1;const won=prize(pos)+playoffPrize(),bonus=judgeGoal(pos);growFans(pos,table().length,champion()===0);hallSeason(pos);newLedger();closeBids();closeStaffBids();const back=returnLoanedOut();updateSponsors();for(const d of Object.values(G.sponsors||{})){d.earned=0;d.paid=0;}book('prize',won);if(bonus)book('goal',bonus);G.season++;renewStaff();
 // (a man on loan gets older with his own club)
 for(const p of G.squad){if(p.loan)continue;p.age++;if(p.age>30)for(const k of skillsOf(p))p[k]=Math.max(25,p[k]-rnd(4));
  if(p.age>27)p.pot=rating(p);}
 const home=back+returnLoans()+releaseExpired(),arrived=preArrive();const tierWas=myDiv().tier,moved=promoteAndRelegate()+applyClause(tierWas),gone=home+youthNewSeason()+(G.squad.length>MAX?` Your squad now has ${G.squad.length} players; you cannot sign anyone until it is under ${MAX}.`:'');adjustClubs();newSeason();buildJuniors();refreshMarket();buildListings();shownDiv=null;G.news='A new season begins.'+moved+gone;G.results=[];send('board','Club chairman',`Season ${seasonName()} begins`,`Last season you finished ${pos}. Prize money of ${eur(won)} is in the account.${moved}${gone}`);preConfirmations(arrived);
 if(openSlots().length){sponsorMail();tab='Messages';msgFilter='all';openMsg=G.messages[0].id;}
}
function settle(){saveRun=null;if(!settled)withLore(settleMatch);}
function settleMatch(){
 if(sideNow)return sideSettle();settled=true;
 const hurt=hurtTake();
 delete G.live;localStorage.removeItem(LIVE);document.documentElement.classList.remove('inmatch');
 const[x,y]=score,mine=[...new Set([...starters().slice(0,GK1+1),...hurt.filter(h=>!h.t).map(h=>teamPool('main').find(p=>p.id===h.id))])],next=Object.assign(nextGame(),{date:nextDate()}),po=!!next.series,cup=next.cup,games=po||cup||next.friendly?[]:fixtures(G.round);
 if(next.friendly)return friendlySettle(next,mine,hurt);
 const others=[];
 bBusy=Object.fromEntries(RES.map(k=>[k,!po&&!cup&&bClash(G.round,k)]));jrBusy={};
 for(const[a,b]of games){
  if(a===0){record(0,b,x,y,endedBy());logGame(0,b,x,y,endedBy());}else if(b===0){record(a,0,y,x,endedBy());logGame(a,0,y,x,endedBy());}
  else{const A=G.clubs[a],B=G.clubs[b],ga=A.gf,gb=B.gf;const ot=simulate(a,b,derbyKind(a,b));others.push({a:A.name,b:B.name,x:A.gf-ga,y:B.gf-gb,ot});}
 }
 countPicks();
 if(!cup){creditPo=po;try{creditMatch(next.opp,mine);}finally{creditPo=false;}}
 for(const p of mine){facilityTraining(p);staffTraining(p);}
 const money=cup?cupMoney(next,x>y):matchMoney(next.home,overtime||x===y?1:x>y?1.3:.7,po,next.opp,next.neutral,x>y);
 const better=workOff(mine,cup?cupMinutes(cup.m,cup.slot)/20:leagueMinutes(myDiv().tier)/20);
 let youthNews='';
 if(cup){
  youthNews=!cupKO(cup.slot)?'':x>y?cup.slot===cupFinal()?'You have won the Czech Cup!':'You go through to the next round of the cup.':'You are out of the Czech Cup.';
  cupSettle(next,x,y,endedBy());
 }else if(po){
  const s=next.series;
  if(next.home)logGame(0,next.opp,x,y,endedBy(),s.name);else logGame(next.opp,0,y,x,endedBy(),s.name);
  playoffResult(s,x,y);
  youthNews=isAgg(s)?over(s)?winner(s)===0?s.name.endsWith('2')?'We are promoted to the Divize!':'We are through to the second round of the play-off.':'We are out of the play-off.':`The score before the second match is ${s.a===0?s.wa:s.wb}:${s.a===0?s.wb:s.wa}.`:need(s)===1?(winner(s)===0?'You are the champions!':'You lost the final.'):`${s.name}: ${s.a===0?s.wa:s.wb}–${s.a===0?s.wb:s.wa} in games.`+(over(s)?winner(s)===0?' You won the series!':' You lost the series.':'');
 }else{
  playElsewhere(G.round);G.round++;
  if(G.round>=roundsTotal()){sidePass(Infinity,RES);startPlayoffs();}
 }
 if(!cup){youthRound();
  refreshMarket();}
 bBusy={};jrBusy={};
 G.news=`${x>y?'Won':x<y?'Lost':'Drew'} ${x}:${y}${overtime?' after overtime':''} against ${G.clubs[opp].name}.`;
 afterMatch({players:mine,x,y,extra:otKind(endedBy()),ot:endedBy(),next,money,improved:better,note:youthNews,others});
 roundMail();
 restorePlans();
 rotateKeepers();
 hurtAfter(hurt);
 if(verdicts.length)G.results.at(-1).st.v=verdicts;
 if(cup)cupFarewell();
 save();render();
}

// ---- office screens ----
const NAMES={rea:'Reactions',stp:'Shot stopping',mov:'Movement',sho:'Shooting',pas:'Passing',ctl:'Ball control',def:'Defending',int:'Intelligence',phy:'Physical condition',dis:'Discipline'};
function render(){if(!choosing)setLayout(G.layout||'old');G?withLore(drawPage):drawPage();}
function drawPage(){
 $('office').className=choosing?'setup':'';
 // the new-career screen shows the leagues a new career starts with
 setLayout(choosing?'real':G.layout||'old');
 if(choosing){
  $('head').innerHTML='<h1>New career</h1>';$('tabs').innerHTML='';$('club').textContent='';$('view').innerHTML=setupScreen();return;
 }
 cupEnsure();
 dropCupPlayers();
 inboxSync();
 sponsorMail();
 numberNew();
 let h='';
 if(tab==='Home')h+=homePage();
 if(tab==='Messages')h+=messagesPage();
 if(tab==='Staff')h+=staffPage();
 if(tab==='Training')h+=trainingPage();
 if(tab==='Contracts')h+=contractsPage();
 if(tab==='Scouting')h+=scoutingPage();
 if(tab==='Hall of fame')h+=hallPage();
 if(tab==='Pre-season')h+=preseasonPage();
 if(tab==='Leagues')h+=leaguePage();
 if(tab==='Settings'&&isOwner)h+=settingsPage();else edOpen=null;
 $('club').textContent=G.clubs[0].name;
 const mark=document.querySelector?.('.brand .logo');if(mark){mark.classList.add('own');mark.innerHTML=crest(G.clubs[0].name,36);}
 $('head').innerHTML=`<h1><span>${PAGE_NAMES[tab]||tab}</span>${squadTitle()}</h1><div class="meta"><span>Season ${seasonName()}</span><span>${myDiv().name}</span><span>Round ${Math.min(G.round+1,roundsTotal())}/${roundsTotal()}</span>${nextGame()?`<span>${dayLong(today())}</span>`:''}<span class="money">${eur(G.money)}</span>${tab==='Home'?'<button id="gearbtn" title="Settings" aria-label="Settings" aria-haspopup="dialog">⚙️</button>':''}</div>`;
 $('tabs').innerHTML=navButtons();
 if(tab==='Squad')h+=`<div class="row sub">${[['lineup','Lineup'],['tactics','Tactics']].map(([v,t])=>`<button data-sub="${v}" class="${squadTab===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(tab==='Squad'&&squadTab==='tactics')h+=tacticsScreen();
 if(tab==='Squad numbers')h+=numbersScreen();
 if(tab==='Squad'&&squadTab==='lineup')h+=`<div class="row">${[['lines','Lines'],['special','Special lineups']].map(([v,t])=>`<button data-linev="${v}" class="${lineView===v?'on':''}">${t}</button>`).join('')}</div>`;
 if(tab==='Squad'&&squadTab==='lineup'&&lineView==='special')h+=specialScreen();
 if(tab==='Squad'&&squadTab==='lineup'&&lineView==='lines'){
  h+=`<div class="row"><button data-auto="1">Pick best lineup</button><small>${cupDay()&&myResIds().length?'<b>Czech Cup next: B team players may play.</b> ':''}${ready()?'Lineup ready':'Fill every place with a different player'}. Playing out of position costs 2 to 5 rating points by age, and ${SWAP_COST} more when a forward plays in defence or a defender in attack.</small></div><div class="squadgrid">${lineupEditor()}
  <div><div class="card scroll"><table><tr><th>Player</th>${sortHead('pos','Position')}${sortHead('line','Line','Sort by place in the lineup')}${sortHead('age','Age')}${sortHead('rating','Now','Sort by current rating')}${sortHead('pot','Pot','Sort by potential')}<th>Fitness</th></tr>${sorted(teamPool('main')).map(p=>`<tr class="${G.lineup.includes(p.id)?'me':''}${isOut(p)?' hurt':''}" data-drag="${p.id}"><td><span class="grip" data-drag="${p.id}" title="Drag into the lineup">⠿</span><button class="name" data-card="${p.id}" data-drag="${p.id}">${face(p,28)}${tagName(p)}</button>${outMark(p)} <small>${p.hand}</small>${G.squad.includes(p)?'':` <small>${RES.find(k=>teamList(k).includes(p))?resName(RES.find(k=>teamList(k).includes(p))):'Youth team'}</small>`}</td><td class="pos">${p.pos}</td><td class="place">${placeName(p)}</td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td><td>${fitBar(p.fit)}</td></tr>`).join('')}</table></div></div></div><small>Drag a player by ⠿ onto a lineup place to put him there; drag from place to place to swap. Yellow players are in the lineup. A squad needs at least 2 goalkeepers and 15 players. Click a name to see the player card.</small>`;
 }
 if(tab==='Transfers')h+=transferTabs()+(trTab==='staff'?staffMarket():transferPage());
 if(tab==='Club')h+=clubPage();
 if(tab==='Youth')h+=youthScreen();
 if(tab==='Transfers'&&trTab==='staff'&&!talk)h+=staffCard();else staffShown=null;
 if(talk&&(talk.kind!=='staff'||tab==='Transfers'||tab==='Scouting'||tab==='Contracts'))h+=talkCard();
 $('view').innerHTML=h;
 if(tab==='Home'&&fixturesAll)$('view').innerHTML+=seasonFixtures();
 if(teamShown!==null&&G.clubs[teamShown])$('view').innerHTML+=(teamYouth?youthCard(teamShown):teamCard(teamShown))+(squadShown?squadWindow(teamShown):'');
 else squadShown=null;
 // a player card opens on top of the team card
 {const p=[...G.squad,...G.market,...offers().map(o=>o.p),...G.clubs.flatMap(c=>c.youth),...G.clubs.slice(1).flatMap(c=>c.players)].find(q=>q.id===card);if(p){const fresh=!p.body||!p.history;$('view').innerHTML+=playerCard(p);if(fresh)save();}}
 if(tab==='Settings'&&isOwner)$('view').innerHTML+=editorWindow();
 if(tab==='Leagues'&&leaguePick)$('view').innerHTML+=leaguePicker();
 if(squadPick)$('view').innerHTML+=squadPicker();
 if(newsShown!==null)$('view').innerHTML+=newsPopup();
 bindPlans($('view'),()=>render());
 bindSpecial($('view'),()=>render());
 mountHall();
}
// a sale must leave five skaters and a goalkeeper
const mainSpare=p=>G.squad.filter(q=>q.gk===p.gk).length>(p.gk?2:LINES*5),canSell=p=>!p.loan&&mainSpare(p);

$('office').oninput=e=>{
 if(e.target.dataset.budget){budgetInput(e.target);return;}
 const t=e.target.dataset.talk;if(t){talk[t]=fromEur(e.target.value);for(const el of $('view').querySelectorAll(`[data-talk="${t}"]`))if(el!==e.target)el.value=e.target.value;const note=$('view').querySelector(`[data-change="${t}"]`);if(note)note.innerHTML=changeText(t);markOver();return;}
 if(!e.target.dataset.search)return;
 if(e.target.dataset.search==='staff'){sf.q=e.target.value;$('stResults').innerHTML=staffResults();return;}
 mf.q=e.target.value;$('trResults').innerHTML=transferResults();
};
$('office').onchange=e=>{
 const d=e.target.dataset;
 if(d.photo){uploadPhoto(+d.photo,e.target.files[0]);return;}
 if(d.frage){frAge=e.target.value;frRegion=frLeague='';render();return;}
 if(d.frregion){frRegion=e.target.value;frLeague='';render();return;}
 if(d.frleague){frLeague=e.target.value;render();return;}
 if(d.hage){historyOpen.age=e.target.value;historyOpen.region=historyOpen.div=null;render();return;}
 if(d.hregion){historyOpen.region=e.target.value;historyOpen.div=null;render();return;}
 if(d.hleague){historyOpen.div=e.target.value;render();return;}
 if(d.edage){edAge=e.target.value;edRegion=edLeague=edTeam=edNote='';render();return;}
 if(d.edregion){edRegion=e.target.value;edLeague=edTeam=edNote='';render();return;}
 if(d.edleague){edLeague=e.target.value;edTeam=edNote='';render();return;}
 if(d.edteam){edTeam=e.target.value;edNote='';render();return;}
 if(d.budget){save();render();return;}
 if(d.talk){if(talk)talk[d.talk]=fromEur(e.target.value);return;}
 if(d.sf){sf[d.sf]=e.target.value;if(d.sf==='role')staffWant='';render();return;}
 if(d.logoteam){logoTeam=e.target.value;return;}
 if(d.cmpclub){cmp.club=+e.target.value;cmp.id=0;render();return;}
 if(d.stoneview){stonePick=+e.target.value;render();return;}
 if(d.session!==undefined){setSession(+d.session,e.target.value);render();return;}
 if(d.brief){const[r,k]=d.brief.split('|');scoutBrief[r][k]=e.target.value;render();return;}
 if(d.mf)mf[d.mf]=e.target.value;else return;
 render();
};
$('office').onclick=e=>{
 // a click on the dark area around the card closes it
 if(e.target.className==='shade ed'){edOpen=null;render();return;}
 if(e.target.className==='shade'||e.target.className==='shade left'){closeTop();render();return;}
 if(e.target.className==='shade sub'){cardPop=null;render();return;}
 const b=e.target.closest('button,.pcard[data-card]');if(!b)return;const d=b.dataset;
 if(d.stat!==undefined||d.nostat||d.game){showKept(d);return;}
 if(d.series){showSeries(d.series);return;}
 if(!d.act&&!d.trim)pending='';
 if(!d.reset)sure=false;
 if(d.news)newsShown=+d.news;
 if(d.newsshut||d.tab)newsShown=null;
 if(d.career)careerAction(d.career);
 else if(d.take){const[div,name]=d.take.split('|');startCareer(name,div,false);}
 else if(d.own){if(!createOwn())return;}
 else if(d.cancel)choosing=false;
 else if(d.fixtures)fixturesAll=true;
 else if(d.fx)fxTeam=d.fx;
 else if(d.lgteam)lgTeam=d.lgteam;
 else if(d.tab){fixturesAll=false;jrlTour=null;staffShown=null;if(d.sttab)trTab='staff';
  // the Squads button opens the window with your teams over the one you had open last
  squadPick=d.tab==='Squad'&&!!b.closest('#tabs')&&ownSquads().length>1?'ask':false;if(!(squadPick&&tab==='Youth'&&!youthClub))tab=d.tab;
  card=teamShown=talk=null;youthClub=+(d.youthclub||0);leaguePick=tab==='Leagues'&&b.closest('#tabs')?'country':null;if(d.full){shownDiv=d.lgdiv||null;leagueView='table';if(d.lgjr)openJuniors(d.lgjr);}}
 else if(d.opensquad)openSquad(d.opensquad);
 else if(d.sqgroup)pickGroup(d.sqgroup);
 else if(d.leagues){leagueAge=leagueView==='u19'?'u19':'men';leaguePick='league';
  // open on the region of the league being read
  const k=leagueView==='u19'&&G.jr?(juniorPage()[0]==='l'?(jrlPick||G.jr.reg?.k||''):''):null;
  leagueRegion=k===null?divRegion(divOf(shownDiv)||myDiv()):k?k.slice(2)[0]:'cf';}
 else if(d.country)leaguePick='age';
 else if(d.age){leagueAge=d.age;leaguePick='league';leagueRegion=null;}
 else if(d.lreg)leagueRegion=d.lreg;
 else if(d.u19){leaguePick=null;openJuniors(d.u19);}
 else if(d.cup){leagueView='cup';cupShown=null;leaguePick=null;}
 else if(d.cupstage!==undefined)cupShown=+d.cupstage;
 else if(d.cupview)G.cupView=d.cupview;
 else if(d.youth!==undefined||d.yview||d.yside!==undefined||d.jmove||d.teamview||d.promote||d.release||d.scout||d.callup||d.down||d.best)youthAction(d);
 else if(d.card){card=+d.card;cardTab='overall';cardPop=null;cmp.id=0;}
 else if(d.pop!==undefined)cardPop=d.pop||null;
 else if(d.flag){const p=ownPlayer(card);if(p)setFlag(p,d.flag);}
 else if(d.cardact)cardAction(d.cardact);
 else if(d.teams){const p=cardPlayer();if(p){if(d.teams==='auto'){p.teams=[];delete p.pick;tidyLineup();}else{setTeams(p,d.teams.split(','));p.pick=1;}cardPop=null;save();}}
 else if(d.swap)coachAnswer(d.swap);
 else if(d.sign)signFromCard(d.sign);
 else if(d.deal)switchDeal(d.deal);
 else if(d.stjob)switchStaffJob(d.stjob);
 else if(d.cmpfrom){cmp.from=d.cmpfrom;cmp.id=0;if(cmp.from==='other'&&!otherClubs().some(o=>o.i===cmp.club))cmp.club=otherClubs()[0]?.i||0;}
 else if(d.cmpwith!==undefined)cmp.id=+d.cmpwith;
 else if(d.cardtab)cardTab=d.cardtab;
 else if(d.growth)growthView=d.growth;
 else if(d.csort)sortContracts(d.csort);
 else if(d.close)closeTop();
 else if(d.teamtalk){tab='Transfers';trTab='players';card=teamShown=null;startTalks(+d.teamtalk);}
 else if(d.allgames)gamesAll=!gamesAll;
 else if(d.team!==undefined){gamesAll=false;teamShown=+d.team;squadShown=null;teamYouth=null;}
 else if(d.uteam!==undefined||d.jteam)openJunior(d);
 else if(d.squad)squadShown=d.squad;
 else if(d.msg){openMsg=+d.msg;tab='Messages';const m=G.messages.find(x=>x.id===openMsg);if(m)msgFilter='all';}
 else if(d.filter){msgFilter=d.filter;openMsg=null;}
 else if(d.readall)G.messages.forEach(m=>m.read=true);
 else if(d.accept)answerOffer(+d.accept,true);
 else if(d.decline)answerOffer(+d.decline,false);
 else if(d.fryes)frReply(+d.fryes,true);
 else if(d.frno)frReply(+d.frno,false);
 else if(d.frask)frWrite(d.frask);
 else if(d.frwhose)frWhose=d.frwhose;
 else if(d.skipsummer){skipSummer();return;}
 else if(d.trainpre!==undefined)trainPre=d.trainpre==='1';
 else if(d.counteropen){counterFor=openMsg=+d.counteropen;counterNote='';card=null;cardPop=null;teamShown=squadShown=null;tab='Messages';msgFilter='all';}
 else if(d.counteroff)counterFor=null;
 else if(d.counter)askMore(+d.counter,+fromEur($('counterprice').value||0));
 else if(d.sell)confirmMove(+d.sell,true);
 else if(d.nosell)confirmMove(+d.nosell,false);
 else if(d.div){shownDiv=d.div;leaguePick=null;if(leagueView==='cup'||leagueView==='u19')leagueView=null;}
 else if(d.sub)squadTab=d.sub;
 else if(d.nums)numTeam=d.nums;
 else if(d.trainview)trainView=d.trainview;
 else if(d.trainteam)trainTeam=d.trainteam;
 else if(d.trainsort)sortTraining(d.trainsort);
  else if(d.linev)lineView=d.linev;
  else if(d.planline!==undefined)planLine=+d.planline;
 else if(d.spauto)autoSpecial();
 else if(d.spsit)spKind=d.spsit;
 else if(d.spunit)spUnit=+d.spunit;
 else if(d.jr)jrView=d.jr;
 else if(d.jrm)jrMode=d.jrm;
 else if(d.jrl){jrlPick=d.jrl;jrlTour=null;}
 else if(d.jrt!==undefined)jrlTour=+d.jrt;
 else if(d.club)clubTab=d.club;
 else if(d.ticket)G.ticket=d.ticket;
 else if(d.sort)chooseSort(d.sort);
 else if(d.stsort)sortStaff(d.stsort);
 else if(d.view)G.poView=d.view;
 else if(d.lview)leagueView=d.lview;
 else if(d.lsort)statSort=d.lsort;
 else if(d.lsortgk)statSortGk=d.lsortgk;
 else if(d.lkind)statKind=d.lkind;
 else if(d.lphase)statPhase=d.lphase;
 else if(d.day){if(overLimit()){tab='Home';render();return;}if(d.day==='allpo'||d.day==='resume'&&halted?.until){tab='Home';playDays(seasonEndDay(),'po');return;}playDays(d.day==='resume'?(tab='Home',halted?.date||today()+DAY):d.day==='po'?nextPlayoffDay():d.day==='match'?nextDate():d.day==='week'?Math.min(today()+7*DAY,seasonEndDay()):today()+DAY);return;}
 else if(d.go==='instant'){playMatch('quick');return;}
 // building the hall takes a moment: say so first, and let the screen be drawn before starting
 else if(d.go){const wait=$('preparing');wait.hidden=false;setTimeout(()=>{try{playMatch(d.go);}finally{wait.hidden=true;}},40);return;}
 else if(d.side==='watch'&&sideDue()&&teamCoach(sideDue().kind)){askSide();return;}
 else if(d.side){playSide(d.side==='instant'?'quick':d.side);return;}
 else if(d.auto)autoPick();
 else if(d.rotate)G.rotateGK=!G.rotateGK;
 else if(d.pick)choose(+d.pick);
 else if(d.act)contractAction(d.act);
 else if(d.prenew){teamShown=squadShown=null;startRenew(+d.prenew);}
 else if(d.renew)renewStaffTalks(d.renew);
 else if(d.stalks){const[role,q]=d.stalks.split('|');startStaffTalks(role,+q);}
 else if(d.years&&talk)talk.years=d.years;
 else if(d.loanto&&talk)talk.team=d.loanto;
 else if(d.fire)fireStaff(d.fire);
 else if(d.names){downloadNames();return;}
 else if(d.namesup){uploadNames();return;}
 else if(d.edsort)edSortBy(d.edsort);
 else if(d.edopen){edOpen=+d.edopen;edNote='';}
 else if(d.edclose){edOpen=null;edNote='';}
 else if(d.edsave){saveEdit();return;}
 else if(d.edpadd){addPast();return;}
 else if(d.edpdel){e.target.closest('tr').remove();return;}
 else if(d.edreset){resetEdit();return;}
 else if(d.eddown){downloadEdits();return;}
 else if(d.photodel){const p=[...G.squad,...G.clubs.flatMap(c=>c.players||[]),...G.market].find(p=>p.id===+d.photodel);if(p)removePhoto(p.name);return;}
 else if(d.logoup){uploadLogo();return;}
 else if(d.kitup){uploadKits();return;}
 else if(d.kitdel){removeKit(d.kitdel);return;}
 else if(d.logodel){removeLogo(d.logodel);return;}
 else if(d.spick){const[k,i]=d.spick.split('|');sponsorPick[k]=+i;}
 else if(d.spsign)signSponsors();
 else if(d.stab)staffTab=d.stab;
 else if(d.findstaff){tab='Transfers';trTab='staff';staffWant=d.findstaff;sf={...SF_EMPTY,role:marketJob(JOB_ORDER.find(j=>JOB_ROLES[j].includes(d.findstaff)&&(j===d.findstaff||!JOB_ROLES[d.findstaff]))||'all')};talk=null;}
 else if(d.trtab){trTab=d.trtab;talk=staffShown=null;}
 else if(d.staffcard)staffShown=+d.staffcard;
 else if(d.sfclear)sf={...SF_EMPTY};
 else if(d.hseason)historyOpen=historyOpen?.season===+d.hseason?null:{season:+d.hseason,div:null};
 else if(d.hdiv)historyOpen.div=d.hdiv;
 else if(d.hview)historyView=d.hview;
 else if(d.sendscout)sendScout(d.sendscout);
 else if(d.up){const f=FACILITIES[d.up],cost=f.cost[G.fac[d.up]-1];if(!cost||G.money<cost)return;book('upgrades',cost);G.fac[d.up]++;}
 else if(d.sellnow){const p=G.squad.find(q=>q.id==d.sellnow);if(!p||!canSell(p)||justJoined(p))return;const price=Math.round(value(p)*.8);sellPlayer(p,price);send('transfer','Club secretary',`${p.name} sold`,`${tagName(p)} has left the club for ${eur(price)}.`);}
 else if(d.talks)startTalks(+d.talks);
 else if(d.pretalk)startPre(+d.pretalk);
 else if(d.offer)makeOffer();
 else if(d.bidok)acceptBid(+d.bidok);
 else if(d.sok)acceptStaffBid(d.sok);
 else if(d.soff)withdrawStaffBid(d.soff);
 else if(d.sedit){tab='Transfers';trTab='staff';editStaffBid(d.sedit);}
 else if(d.clause){if(!seasonBegun())G.clause=+d.clause;}
 else if(d.bidoff)withdrawBid(+d.bidoff);
 else if(d.bidedit){const b=bidFor(+d.bidedit);if(b){if(b.kind!=='renew'){tab='Transfers';trTab='players';}else tab='Contracts';card=teamShown=null;editBid(+d.bidedit);}}
 else if(d.trim)trimSquad();
 else if(d.build)buildSeats();
 else if(d.marketsort)sortTransfers(d.marketsort);
 else if(d.mfclear)mf={league:'all',type:'all',pos:'all',minAge:'',maxAge:'',maxWage:'',q:''};
 else if(d.next)startSeason();
 else if(d.reset)choosing=true;
 save();render();
};

// ---- match controls ----
function pause(){if($('hurt').innerHTML)return;if(state==='pause')state=paused;else if(state!=='over'&&state!=='off'){paused=state;state='pause';}}
$('pause').onclick=e=>{pause();e.target.blur();};
$('speed').onclick=e=>{const v=+e.target.dataset.speed;if(v)speed=v;e.target.blur();};
$('pull').onclick=e=>{pullGoalie(0,!pulled[0]);e.target.blur();};
$('cam').onclick=e=>{camera=(camera+1)%CAMERAS.length;e.target.blur();};
$('skip').onclick=()=>{clearReel();finishNow(true);if(state==='over')fanNight=null;};
$('period').onclick=()=>{clearReel();finishPeriod();};
// the gear in the corner of the home page
$('head').onclick=e=>{
 if(e.target.closest('#gearbtn'))openGear();
};
// during a match it waits meanwhile, and the picture behind the window shows a new resolution at once
let gearPaused=false;
function openGear(){
 $('setcur').innerHTML=Object.entries(CURRENCIES).map(([k,c])=>`<option value="${k}" ${k===currency?'selected':''}>${c.name} (${c.sign})</option>`).join('');
 $('setlang').value=LANG;$('setres').value=pictureLines;
 gearPaused=!['off','over','pause'].includes(state);if(gearPaused){pause();hud();}
 $('gear').showModal();
}
addEventListener('click',e=>{if(e.target.closest?.('[data-gear]'))openGear();});
$('gearplay').onclick=e=>{e.target.blur();openGear();};
$('gear').onclose=()=>{if(gearPaused&&state==='pause')pause();gearPaused=false;};
// amounts typed into the market filter belong to the old currency
// (a match is not disturbed: the pages behind it are written anew when it is over)
$('setlang').onchange=e=>{setLanguage(e.target.value);if(state==='off')render();};
$('setcur').onchange=e=>{setCurrency(e.target.value);mf.maxWage='';if(state==='off')render();};
$('setres').onchange=e=>setPicture(+e.target.value);
$('gear').onclick=e=>{if(e.target===$('gear')||e.target.closest('[data-shut]'))$('gear').close();};
$('timeoutbtn').onclick=e=>{e.target.blur();callTimeout(0);hud();};
$('plansbtn').onclick=e=>{e.target.blur();openPlans();};
$('plans').onclick=e=>{const shift=e.target.closest('[data-shiftmenu],[data-shiftorder],[data-shiftatt],[data-shiftdef]');if(shift){pickShift(shift.dataset);specialChanged();return;}const tab=e.target.closest('[data-spsit],[data-spunit],[data-planset],[data-plantab],[data-planline]');if(tab){const d=tab.dataset;if(d.spsit){spKind=d.spsit;planSet='special';}else if(d.spunit!==undefined)spUnit=+d.spunit;else if(d.planset)planSet=d.planset;else if(d.planline!==undefined)planLine=+d.planline;else planTab=d.plantab;specialChanged();return;}const sort=e.target.closest('[data-sort]');if(sort){chooseSort(sort.dataset.sort);specialChanged();return;}const best=e.target.closest('[data-best]');if(best){pickBest(best.dataset.best);specialChanged();return;}if(e.target===$('plans')||e.target.closest('[data-shut]'))closePlans();};
$('statsbtn').onclick=e=>{$('report').classList.remove('closed');e.target.blur();};
// the cross or a click beside the window closes it
$('report').onclick=e=>{
 const game=e.target.closest('[data-sgame]');if(game){showSeriesGame(+game.dataset.sgame);return;}
 if(e.target.closest('[data-backseries]')){showSeries(seriesBack);return;}
 const team=e.target.closest('[data-team]');if(team){shutReport();teamShown=+team.dataset.team;render();return;}
 const part=e.target.closest('[data-part]');
 if(part){const p=part.dataset.part;$('report').innerHTML=reportWindow((p==='all'?doctorNote():'')+matchReport(p==='all'?null:p==='so'?p:+p),'Match statistics');return;}
 if(e.target===$('report')||e.target.closest('[data-shut]'))shutReport();
};
$('done').onclick=()=>{sideNow=null;$('report').innerHTML='';state='off';$('match').style.display='none';$('office').style.display='';tab='Home';render();};
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&kept){shutReport();return;}
 if(e.code==='Escape'&&(card!==null||fixturesAll||newsShown!==null||squadPick||leaguePick)){if(card!==null){if(cardPop)cardPop=null;else card=null;}else closeTop();render();}
 if($('plans').innerHTML){if(e.code==='Escape'){closePlans();hud();}return;}
 if(state!=='off'&&e.code==='KeyP')pause();
 if((state==='over'||periodOpen())&&e.code==='Escape')shutReport();
});

load();render();
// A screen shows its pictures at even intervals, but the time between two frames as the browser reports it wobbles by
// a millisecond or two, and players moved by exactly that much are seen to stutter. So a frame counts as one interval
// of the screen, or as two or three when pictures were missed. What that leaves out is made good little by little,
// so the match keeps exactly its speed
const PACES=[];let paceOwed=0;
function evenStep(raw){
 if(raw>.002&&raw<.1){PACES.push(raw);if(PACES.length>30)PACES.shift();}
 if(PACES.length<12)return raw;
 const mid=[...PACES].sort((a,b)=>a-b)[PACES.length>>1],n=Math.round(raw/mid);
 if(n<1||n>4||Math.abs(raw-n*mid)>mid*.25){paceOwed=0;return raw;}
 paceOwed+=raw-n*mid;
 const fix=clamp(paceOwed,-mid*.08,mid*.08);paceOwed-=fix;
 return n*mid+fix;
}
// the kit pictures and logos of the next match are fetched while you are still in the office
let warmedFor='',warmAt=0;
function warmMatch(){
 if(!G||choosing||typeof Image==='undefined')return;
 const next=nextGame();if(!next)return;
 const key=G.season+'|'+next.opp;if(key===warmedFor)return;warmedFor=key;
 const names=[G.clubs[0].name,G.clubs[next.opp].name];
 const go=()=>{for(const n of names){logoReady(n);for(const l of['Home','Away','Goalie'])kitLoad(n,l).then(url=>url&&picture(url)).catch(()=>{});}};
 window.requestIdleCallback?requestIdleCallback(go,{timeout:2500}):setTimeout(go,600);
}
let last=performance.now(),hudAt=0,hudState='';
let keptAt=0;
(function loop(now){
 if(quickRun){last=now;requestAnimationFrame(loop);return;}
 if(state==='off'&&now-warmAt>2000){warmAt=now;try{warmMatch();}catch(e){}}
 // a late frame is made up for in small steps, so that the match keeps its speed on a slow device
 const real=Math.min(.12,evenStep(Math.max(0,(now-last)/1000)||0)),steps=Math.max(1,Math.ceil(real/.034)),dt=real/steps;last=now;
 const waiting=state!=='off'&&matchLoading();
 $('loading').hidden=!waiting;
 if(waiting){carried=0;drawView(real);hud();}
 else if(state!=='off'){
  // goal celebrations always run at normal speed
  carried+=(['goal','break','after','out','party','timeout'].includes(state)?1:speed)*steps;
  if(replay){carried=0;stepReplay(Math.min(.05,real));}
  else{
   for(;carried>=1;carried--)if(!periodOpen()){
    update(dt);keepFrame(dt);
    if(hurtTick()){carried=0;break;}
    // after the celebration the goal is shown once more
    if(state==='goal'&&party&&!party.shown&&party.t>=party.end){party.shown=true;if(startReplay(party.stamp)){carried=0;break;}}
   }
   if(now-keptAt>1000){keepLive();keptAt=now;}
   if(state==='over'&&!settled){
    settle();
    const won=behindBy()>0?0:1;
    if(fanNight?.(won))startFanParty(won);
   }
   if(!replay)drawView(real);
  }
  skipLabel();
  // the numbers around the picture need no more than ten updates a second
  if(state!==hudState||now-hudAt>100){hud();hudAt=now;hudState=state;}
 }
 requestAnimationFrame(loop);
})(last);
