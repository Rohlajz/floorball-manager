// Team strength from real results. Superliga Sources, read 26 December 2026:
// 2025/26 final regular-season table (as shown on skvflorbal.cz) and
// 2026/27 table on ceskyflorbal.cz. Each entry is [games, points].
const RESULTS={
 'Tatran Střešovice':{last:[26,61],now:[14,41]},
 'Florbal MB':{last:[26,76],now:[14,38]},
 'Florbal Vary Bohemians':{last:[26,68],now:[14,33]},
 'ACEMA Sparta Praha':{last:[26,56],now:[14,29]},
 '1. SC Vítkovice':{last:[26,48],now:[14,25]},
 'FAT PIPE Florbal Chodov':{last:[26,43],now:[15,23]},
 'BA Sokoli Pardubice':{last:[26,31],now:[15,22]},
 'Kanonýři Kladno':{last:[26,42],now:[15,21]},
 'FBC Liberec':{last:[26,26],now:[14,21]},
 'FBC Česká Lípa':{last:[26,27],now:[14,17]},
 'Bulldogs Brno':{now:[14,15]},               // promoted: no Superliga table last season
 'Hattrick Brno':{last:[26,18],now:[14,6]},
 'Florbal Ústí':{last:[26,6],now:[15,5]},
 'FBC Ostrava':{last:[26,29],now:[14,4]},
};
// Lower leagues: 2026/27 tables on ceskyflorbal.cz, [games, points]
const NOW={
 L2:{'TJ Sokol Královské Vinohrady':[18,38],'FBŠ Slavia Plzeň':[18,34],'ASK Orka Stará Boleslav':[18,33],'Torpedo Havířov':[18,33],'FBC Vikings Kopřivnice':[18,30],'Wizards Praha 10':[17,29],'BUTCHIS':[17,28],'Zlín Lions':[18,25],'FBS Olomouc':[18,24],'BLACK ANGELS':[18,23],'Asper Šumperk':[18,20],'Florbal Respect Hradec Králové':[18,20],'Panthers Otrokovice':[18,20],'TJ Znojmo':[18,18]},
 L3W:{'Florbal TJ Kobylisy':[15,33],'GMS Florbal Chomutov':[15,31],'Florbal Děčín':[15,26],'Panthers Praha':[15,26],'FBC Došwich Milevsko':[15,25],'FBC Draci Říčany':[15,24],'FAT PIPE Start98':[15,24],'FbC Lišky Písek':[15,21],'FBC VHST Kutná Hora':[15,17],'Kralupy Wolves':[15,16],'ATT Gorily Plzeň':[15,14],'Floorball Club Falcon':[15,13]},
 L3E:{'Sokol Brno I Gullivers':[15,40],'FBC Přerov':[15,32],'Florbal Primátor Náchod':[15,28],'Spartak Pelhřimov':[15,28],'FTC Vysoké Mýto':[15,27],'FBC Intevo Třinec':[15,24],'TROOPERS':[15,18],'Florbal Litomyšl':[15,17],'FBC Letka':[15,15],'Hornets Brno':[15,15],'1. FBK Eagles Orlová':[15,14],'FBK Spartak Hluk':[15,12]},
 L4A:{'SK Slavia Praha Florbal':[16,36],'FbC Barracudas Slaný':[15,35],'SK Bivoj Litvínov':[15,34],'FBC DDM Kati Kadaň':[15,28],'SC Florbal Cheb':[15,27],'FD Teplice':[16,25],'FBC Panthers Liberec':[15,22],'Florbal Jablonec':[15,21],'T.K.S. Sokol Koberovy':[15,12],'Mocní Tuleni Podbořany':[15,12],'T.K.S. TJ Turnov':[15,11],'FBC Česká Lípa B':[15,10]},
 L4B:{'Florbal Jindřichův Hradec':[15,37],'FbC Plzeň':[15,33],'FbŠ Florbal Bohemians':[15,26],'FBC Štíři České Budějovice':[15,25],'FBC Strakonice':[14,24],'Sokol Rudná':[15,23],'SK Florbal Benešov':[14,22],'Banes Florbal Soběslav':[15,21],'Olymp Florbal':[14,16],'T.B.C. Králův Dvůr':[15,15],'TJ Centropen Dačice':[15,11],'FA České Budějovice':[14,11]},
 L4C:{'IBK Holice':[15,35],'Orel Rtyně v Podkrkonoší':[15,34],'FBŠ Všestary':[14,29],'HAGA Pardubice':[15,29],'FBC Trutnov Šelma':[15,24],'TJ Sokol Dvůr Králové':[15,22],'FBC Pitbulls Kolín':[15,21],'Florbal Primátor Náchod B':[15,20],'FBK Jičín':[15,19],'TJ Sokol Jaroměř':[15,17],'TJ Sokol Královské Vinohrady B':[14,14],'FBC KAMAT Dobruška':[15,3]},
 L4D:{'FBC Mohelnice':[15,37],'Aligators Klobouky':[15,35],'Florbal Erupting Dragons':[14,35],'FbK Orlicko-Třebovsko':[15,25],'TROOPERS B':[15,24],'FBC Letohrad':[14,23],'FBC Gepardi Brno':[15,22],'Tigers Hodonín':[15,19],'Hippos Žďár nad Sázavou':[15,19],'FBK Atlas Blansko':[15,11],'TJ Hodonice':[15,10],'Florbal Litomyšl B':[15,7]},
 L4E:{'MVIL Ostrava':[15,36],'FbK Horní Suchá':[15,32],'Z.F.K. Petrovice':[15,31],'FBC Spartak Bílovec':[14,28],'Kayaku Florbal Vsetín':[15,26],'Warriors Nový Jičín':[15,25],'FBC Šternberk':[15,19],'FBC AGA24 Český Těšín':[15,18],'FBC ORCA Krnov':[14,15],'1. FBK Sršni Rožnov':[15,15],'FBC Hranice':[15,15],'FBC ZŠ Uničov':[15,7]},
};
// 2025/26 1. liga (Czech Wikipedia), for clubs still in it. A season one level
// higher or lower counts for 1.2 points a game more or less.
const LAST2={'ASK Orka Stará Boleslav':56/26,'TJ Znojmo':47/26,'FBC Vikings Kopřivnice':45/26,'BUTCHIS':42/26,'Torpedo Havířov':42/26,'FBS Olomouc':41/26,'FBŠ Slavia Plzeň':40/26,'Florbal Respect Hradec Králové':37/26,'Asper Šumperk':33/26,'TJ Sokol Královské Vinohrady':15/26+1.2};
// points per game, this season counting for 60%, turned into an average player rating
function resultLevel(name,div){
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),ppg=([games,points])=>points/games;
 if(div==='L1'){
  const r=has(RESULTS,name)&&RESULTS[name];if(!r)return null;
  const last=r.last?ppg(r.last):name==='Bulldogs Brno'?58/26-1.2:null; // champions of the 1. liga
  return Math.round((last===null?ppg(r.now):.4*last+.6*ppg(r.now))/3*22+62);
 }
 if(!NOW[div]||!has(NOW[div],name))return null;
 const now=ppg(NOW[div][name]),last=div==='L2'&&has(LAST2,name)?LAST2[name]:null;
 return Math.round(LEVEL[divOf(div).tier]+((last===null?now:.4*last+.6*now)-1.5)*7);
}
// moves each squad so that its average rating matches the club's results
function applyResults(){
 G.byResults=2;
 G.clubs.forEach((c,i)=>{
  const level=c.own?null:resultLevel(c.name,c.div);if(level===null)return;
  if(i){c.level=level;c.form=level-LEVEL[divOf(c.div).tier];}
  // Superliga squads are real people; lower leagues are made-up players
  const list=c.div==='L1'?ratedPlayers(c,i):i?c.players:G.squad;if(!list||!list.length)return;
  const by=level-Math.round(list.reduce((s,p)=>s+rating(p),0)/list.length);
  if(by)for(const p of list){const want=Math.max(30,Math.min(95,rating(p)+by));setRating(p,want,Math.min(95,p.pot+by));}
 });
}

// ---- goals and assists of every player in the leagues (regular season and play-off) ----
const playersOf=i=>i?G.clubs[i].players||[]:G.squad;
function seasonLine(p){
 if(p.ls?.season!==G.season)p.ls={season:G.season,g:0,a:0,gp:0,pim:0};
 return p.ls;
}
// the fifteen skaters and first goalkeeper who take part, as in a match that is played out
const turnout=i=>(i&&i===myReserve()?matchLineup('b'):i?buildLines(clubFit(i)):starters()).slice(0,GK1+1).filter(Boolean);
function draw(pool,weight){
 let r=Math.random()*pool.reduce((s,p)=>s+weight(p),0);
 return pool.find(p=>(r-=weight(p))<=0)||pool.at(-1);
}
// p.ls is this season, for the statistics table. p.cr keeps every season for the player card, as
// [season, team, matches, goals, assists, penalty minutes]; your first team's matches are in p.log
function careerRow(p,team){
 const rows=p.cr||(p.cr=[]);
 let r=rows.find(r=>r[0]===G.season&&r[1]===team);
 if(!r){r=[G.season,team,0,0,0,0];rows.push(r);}
 return r;
}
const CR_AT={gp:2,g:3,a:4,pim:5};
function addLine(p,key,n,i){const s=seasonLine(p);s[key]=(s[key]||0)+n;if(i)careerRow(p,G.clubs[i].name)[CR_AT[key]]+=n;}
// a career saved before the cards kept every season: take over what is counted this season
function startCareerRows(){
 if(G.crows)return;G.crows=1;
 if(G.stats>=2)G.clubs.forEach((c,i)=>{if(i)for(const p of playersOf(i)){const s=p.ls;if(s?.season===G.season&&s.gp>0)p.cr=[[G.season,c.name,s.gp,s.g,s.a,s.pim||0]];}});
}
// a game that is not played out: who was on the floor, and a few penalties, more for the less disciplined
function creditTurnout(i){
 const list=turnout(i);if(!list.length)return;
 G.stats=2;list.forEach(p=>addLine(p,'gp',1,i));
 for(let n=poisson(2);n>0;n--)addLine(draw(list,p=>(110-(p.dis??60))**2*(p.gk?.1:1)),'pim',Math.random()<.08?4:2,i);
}
// its goals: forwards and good shooters score most, good passers set them up
function creditGoals(i,count){
 const list=turnout(i),out=list.filter(p=>!p.gk);
 const lineShare=p=>1.3-Math.floor(Math.max(0,list.indexOf(p))/5)*.25;
 for(let n=0;n<count&&out.length>1;n++){
  const scorer=draw(out,p=>(p.sho/50)**3*(forward(p)?1.6:.7)*lineShare(p));
  addLine(scorer,'g',1,i);
  if(Math.random()<.72)addLine(draw(out.filter(p=>p!==scorer),p=>(p.pas/50)**3*lineShare(p)),'a',1,i);
 }
}
function creditGame(i,goals){creditTurnout(i);creditGoals(i,goals);}
// your own match is played out, so both sides' goals and penalties are the ones seen on the floor
function creditMatch(opp,mine){
 G.stats=2;mine.forEach(p=>p&&addLine(p,'gp',1,0));turnout(opp).forEach(p=>addLine(p,'gp',1,opp));
 const sides=[0,opp].map(i=>new Map(playersOf(i).map(p=>[tagName(p),p])));
 for(const e of events){
  const what=/^(Goal|Penalty|Double penalty): (.*)$/.exec(e.text);
  if(!what||e.at==='SO')continue;
  const p=sides[e.t].get(what[2]);
  if(what[1]!=='Goal'){if(p)addLine(p,'pim',what[1]==='Penalty'?2:4,e.t?opp:0);continue;}
  if(p)addLine(p,'g',1,e.t?opp:0);
  const helper=e.assist&&sides[e.t].get(e.assist);if(helper)addLine(helper,'a',1,e.t?opp:0);
 }
}
// a career already under way: fill in the rounds played before all of this was counted
function startStats(){
 if(G.stats>=2)return;G.stats=2;
 G.clubs.forEach((c,i)=>playersOf(i).forEach(p=>delete p.ls));
 G.clubs.forEach((c,i)=>{
  if(!i)return;
  const games=(c.games||[]).filter(g=>!g.label.startsWith('Czech Cup')).length;
  for(let n=0;n<games;n++)creditTurnout(i);
  if(games)creditGoals(i,c.gf||0);
 });
 for(const p of G.squad)for(const r of p.log||[])if(r.season===G.season&&r.phase!=='Cup'){addLine(p,'gp',r.z);addLine(p,'g',r.b||0);addLine(p,'a',r.a||0);addLine(p,'pim',r.tm||0);}
}
let statSort='pts';
function statsTable(d){
 const value={pts:r=>r.g+r.a,g:r=>r.g,a:r=>r.a,gp:r=>r.gp,pim:r=>r.pim};
 const rows=members(d.id).flatMap(i=>playersOf(i).filter(p=>p.ls?.season===G.season&&p.ls.gp>0).map(p=>({i,p,g:p.ls.g,a:p.ls.a,gp:p.ls.gp,pim:p.ls.pim||0})));
 rows.sort((x,y)=>value[statSort](y)-value[statSort](x)||value.pts(y)-value.pts(x)||y.g-x.g||x.p.name.localeCompare(y.p.name,'cs'));
// the first hundred, by whichever column is sorted on
 rows.splice(100);
 const head=(k,label,title)=>`<th title="${title}" aria-sort="${statSort===k?'descending':'none'}"><button class="sorthead${statSort===k?' on':''}" data-lsort="${k}">${label}${statSort===k?' ↓':''}</button></th>`;
 return`<div class="card scroll"><h2>${d.name}: player statistics</h2><small>The top 100 players, league games this season, play-off included. GP matches, G goals, A assists, PTS points, PIM penalty minutes. Press a heading to sort.</small>
 ${rows.length?`<table class="stats"><tr><th>#</th><th class="left">Player</th>${head('gp','GP','Matches played')}${head('g','G','Goals')}${head('a','A','Assists')}${head('pts','PTS','Points')}${head('pim','PIM','Penalty minutes')}</tr>${rows.map((r,n)=>`<tr class="${r.i?'':'me'}"><td>${n+1}.</td><td class="left"><span class="who"><span title="${G.clubs[r.i].name}">${crest(G.clubs[r.i].name,16)}</span> <button class="name" data-card="${r.p.id}">${r.p.name}</button></span></td><td>${r.gp}</td><td>${r.g}</td><td>${r.a}</td><td><b>${r.g+r.a}</b></td><td>${r.pim}</td></tr>`).join('')}</table>`:'<p>No matches played yet.</p>'}</div>`;
}

// Real finishing places of the last five seasons, for the fans mood at the start of a career.
// Per season: [league tier, place]; 0 is 2025/26 and 4 is 2021/22. Only what was found is listed
// (Czech and English Wikipedia and ceskyflorbal.cz, read 29 December 2026). Some are regular-season places.
const PAST={
 'Florbal MB':{0:[1,1],1:[1,1],2:[1,2],3:[1,3],4:[1,1]},
 'Tatran Střešovice':{0:[1,2],1:[1,2],2:[1,1],3:[1,1],4:[1,2]},
 '1. SC Vítkovice':{0:[1,5],1:[1,4],2:[1,3],3:[1,2],4:[1,3]},
 'Florbal Vary Bohemians':{0:[1,3]},'ACEMA Sparta Praha':{0:[1,4],1:[1,5]},'FAT PIPE Florbal Chodov':{0:[1,6]},
 'Kanonýři Kladno':{0:[1,7],2:[2,1]},'BA Sokoli Pardubice':{0:[1,8],2:[1,13]},'FBC Ostrava':{0:[1,9]},
 'FBC Česká Lípa':{0:[1,10]},'FBC Liberec':{0:[1,11],1:[1,6]},'Hattrick Brno':{0:[1,12],1:[2,1],2:[2,9]},
 'Florbal Ústí':{0:[1,12],1:[2,2],2:[2,3]},'Bulldogs Brno':{0:[2,3],1:[1,14],2:[2,2]},
 'TJ Sokol Královské Vinohrady':{0:[1,14]},
 'ASK Orka Stará Boleslav':{0:[2,1],1:[2,12]},'Torpedo Havířov':{0:[2,2],1:[2,7],2:[3,2]},
 'Florbal Respect Hradec Králové':{1:[2,3]},'Panthers Otrokovice':{1:[2,4],3:[1,14],4:[1,10]},
 'TJ Znojmo':{1:[2,5]},'BUTCHIS':{1:[2,6],2:[1,14]},'FBC Vikings Kopřivnice':{1:[2,9],2:[3,1]},
 'FBŠ Slavia Plzeň':{1:[2,10]},'FBS Olomouc':{1:[3,2]},'Asper Šumperk':{1:[3,1]},
 'Zlín Lions':{0:[3,1],2:[3,3]},'Wizards Praha 10':{0:[3,1]},
 'GMS Florbal Chomutov':{0:[2,13],1:[2,8]},'Sokol Brno I Gullivers':{0:[2,12],1:[2,11]},
 'FbC Lišky Písek':{0:[2,14],1:[3,1]},'Florbal Primátor Náchod':{0:[3,2],1:[2,13]},
 'FBC Štíři České Budějovice':{1:[2,14]},'FAT PIPE Start98':{1:[3,2]},'Panthers Praha':{1:[3,3]},
 'Florbal TJ Kobylisy':{1:[3,5]},'FBC Intevo Třinec':{0:[3,3],1:[3,3]},
 'TROOPERS':{0:[3,4]},'Spartak Pelhřimov':{0:[3,5]},'FBC Přerov':{0:[3,6]},
};
// Regular-season records of some of those seasons: [won, lost, goals for, goals against, points].
// Overtime and shootout results count as won or lost. null where the table did not show it clearly.
const PAST_STATS={
 'Florbal MB':{0:[26,0,312,98,76],1:[23,3,269,104,69],2:[20,6,304,117,61]},
 'Tatran Střešovice':{0:[21,5,215,114,61],1:[null,null,203,109,61],2:[21,5,218,101,63],3:[26,0,253,75,78]},
 '1. SC Vítkovice':{0:[15,11,147,132,48],1:[null,null,166,132,54],2:[20,6,213,125,60],3:[21,5,229,106,63]},
 'Florbal Vary Bohemians':{0:[22,4,281,143,68]},'ACEMA Sparta Praha':{0:[19,7,194,122,56],1:[null,null,173,120,49]},
 'Florbal Ústí':{1:[20,6,161,98,57],2:[19,7,145,100,55]},'Hattrick Brno':{1:[19,7,172,126,56],2:[13,13,132,122,37]},
 'TJ Znojmo':{1:[17,9,173,121,52]},'Florbal Respect Hradec Králové':{1:[18,8,207,162,52]},'BUTCHIS':{1:[17,9,158,122,49]},
 'Panthers Otrokovice':{1:[14,12,146,131,41]},'Torpedo Havířov':{0:[15,11,97,97,42],1:[null,null,125,132,37]},
 'ASK Orka Stará Boleslav':{0:[19,7,171,116,56],1:[null,null,117,160,25]},'FBC Štíři České Budějovice':{1:[null,null,106,198,17]},
 'Zlín Lions':{0:[20,2,170,113,59]},'Florbal Primátor Náchod':{0:[17,5,137,102,52]},'FBC Intevo Třinec':{0:[16,6,167,121,49]},
 'TROOPERS':{0:[13,9,142,106,39]},'Spartak Pelhřimov':{0:[13,9,121,114,36]},'FBC Přerov':{0:[11,11,120,142,32]},
};
