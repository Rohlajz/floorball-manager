// The regional junior leagues under the 1. liga: 2. liga juniorů (seven groups) and 3. liga juniorů.
// Real sides as Český florbal listed them in 2026/2027; the number after a name is roughly the points
// it took a game this season, which decides how strong it plays. Only group 4 uses the basket system.
const JRL={
 '2-1':'SC Florbal Cheb:2.6;T.J. Sokol Sušice:2.4;Florbal Tachov:2.1;SPORT CLUB Klatovy:1.9;SK Jiskra Domažlice:1.8;ARTE Gorily Plzeň:1.3;Akademie FBŠ SLAVIA Plzeň & FBCP:.9;TJ Slavoj Chodová Planá:.4;FBC Rokycany:.1',
 '2-2':'FLORBAL JABLONEC:2.6;FBC DDM Kati Kadaň:2.3;Florbal Děčín:2.3;PRO - AKTIV Bílina:2.1;FD Teplice:2.1;ASK Lovosice - LFP:2;FBC Panthers Liberec:2;SK BIVOJ LITVÍNOV:1.7;T.K.S. TJ Turnov:1.4;FBC Liberec B:1.3;Mocní Tuleni Podbořany:1.2;Florbal Ústí B:.9;FbC Jazzmani Žatec:.9;FBC Česká Lípa white:.5;TJ Lokomotiva Louny:.2;Florbal Jirkov:.2',
 '2-3':'ACEMA Sparta Praha B:2.5;Tatran Střešovice B:3;FAT PIPE Start98:2.4;Orka:1.6;BUTCHIS - UNITE:1.4;SK Slavia Praha FLORBAL:1.4;TJ Sokol Dobříš:.9;OLYMP FLORBAL B:1.1;Florbal TJ Kobylisy:.7;FbC Red Dragons Hořovice:.1',
 // group 4 in the order of its five baskets
 '2-4':'FBC Letohrad:2.6;FbK Orlicko-Třebovsko:2.4;FbC Skuteč:2;FBŠ Všestary:2;FLORBAL LITOMYŠL:1.3;FbC Sokol Chlumec nad Cidlinou:2;TJ Sokol Jaroměř:1.7;FBK Jičín:1.3;Orel Rtyně v Podkrkonoší:1.3;FBC SION - Hradečtí Lvi:1.1;FbK TJ Svitavy:2;FBC Trutnov:1.9;SOKOLI Pardubice B:1.7;Florbal Primátor Náchod:1.3;FTC Vysoké Mýto:.5;FBC Dobruška:2.7;IBK Holice:1.8;FBK Piráti Sokol Chrudim:1.2;Florbal Hradec Králové B:.9;TJ Sokol Dvůr Králové nad Labem:.9;HAGA Pardubice:1.4;FbC Sokol Předměřice nad Labem:1.3;FBK Kobra Tatran Hostinné:1;FBK Draci Hořice:.8;1. FBC Polička:.8',
 '2-5':'FBC Strakonice:2.7;Snipers Třebíč:2.2;Spartak Pelhřimov:2.1;1. FbK Tábor:1.9;FbC Lišky Písek:1.8;Hippos Žďár nad Sázavou:1.8;IP Polná SK Jihlava:1.8;FBC Došwich Milevsko:1.6;Florbal Jindřichův Hradec:1.4;Florbal Erupting Dragons:1.2;FBC Rytíři:.9;FA České Budějovice:.7;FBC Štíři České Budějovice B:.6;SK Meťák České Budějovice:.2',
 '2-6':'FBC Gepardi Brno:2.5;Bulldogs Brno B:2.5;TROOPERS:2.3;K1 Florbal Židenice:1.7;Tigers Hodonín:1.7;Sokol Brno I Gullivers B:1.8;VSK VUT Brno - SHM Újezd u Brna:1.5;Hornets Brno ZŠ Horní:1.3;FBO Orel Boskovice:1.4;Kayaku Florbal Vsetín:1;FBK Atlas Blansko:.7;FBC Aligators Slavkov:.5;FBK Spartak Hluk:.3',
 '2-7':'Asper Šumperk:2.7;FBC Mohelnice:2.7;FBC Přerov:2.6;FBC Šternberk:2;SK K2 Prostějov:1.5;FBC ZŠ Uničov:1.5;FBC TJ Tatran Litovel:1.2;FBC Hranice:.9;FBC Lutín:.4;FBC Vikýřovice:.2',
 '3-3A':'Tatran Střešovice C:3;TJ Sokol Petrovice:2;Sokol Rudná:2;Kanonýři Kladno bílí:1.8;FAT PIPE Traverza:1.7;SK Alien Nation Černošice:1.3;FBC Rakovník:1.1;Medojedi Sedlčany:1;Texas Longhorns DDM P6:.7;Prague Tigers:.4',
 '3-3B':'Panthers Praha B:2.2;FBC Pitbulls Kolín:1.9;Florbalová akademie MB:1.8;ACEMA Sparta Praha C:2;FATPIPE Traverza Chodov:1.4;FBK Vosy Praha:1.1;Vlci TATRAN Kostelec nad Černými lesy:1.6;Florbal Neratovice:1.5;FBK Sharks DDM Praha 2:.6',
 '3-6':'K1 Florbal Židenice B:2.3;FbC Panthers Pohořelice:1.8;FBŠ Hattrick Brno B:2.2;Aligators Klobouky:1.8;FBC Dragons:1.2;Sokol Brno I Gullivers C:.8;Florbal Hodonín:.5',
 '3-7':'FBC Intevo Třinec B:2.2;FBC DEK Český Těšín:2.1;MVIL Ostrava:2.3;1. SC Vítkovice B:2.3;1. FBK Eagles Orlová:2.2;FBC Letka:2.2;TJ Slovan Havířov B:1.7;1. SC Bohumín 98:1.2;Paskov Saurians:1;FBC TJ Sokol Frenštát pod Radhoštěm:1;FBC Tigers Poruba:1;FBC Vítkov:.4;Warriors Nový Jičín:.3'
};
const JRL_REGION={1:'Plzeňský a Karlovarský',2:'Ústecký a Liberecký',3:'Praha a Středočeský',4:'Královéhradecký a Pardubický',5:'Jihočeský a Vysočina',6:'Jihomoravský a Zlínský',7:'Olomoucký a Moravskoslezský'};
// the men's club each junior side belongs to, where the two are written differently
const JRL_MAIN={'ARTE Gorily Plzeň':'ATT Gorily Plzeň','Akademie FBŠ SLAVIA Plzeň & FBCP':'FBŠ Slavia Plzeň','Orka':'ASK Orka Stará Boleslav','BUTCHIS - UNITE':'BUTCHIS',
 'FbK TJ Svitavy':'FbK TJ AVJ Svitavy','FBC Trutnov':'FBC Trutnov Šelma','SOKOLI Pardubice B':'BA Sokoli Pardubice','TJ Sokol Dvůr Králové nad Labem':'TJ Sokol Dvůr Králové',
 'FbC Sokol Předměřice nad Labem':'FbC Sokol Předměřice n/L','FBC Dobruška':'FBC KAMAT Dobruška','FbC Jazzmani Žatec':'FbC Jazzmani Žatec Legendy',
 'VSK VUT Brno - SHM Újezd u Brna':'VSK VUT Skurut Hai Brno','FBC Aligators Slavkov':'FBC Destila Slavkov','IP Polná SK Jihlava':'Andone SK Jihlava','K1 Florbal Židenice':'K1 Florbal Židenice Galaxy','K1 Florbal Židenice B':'K1 Florbal Židenice Galaxy',
 'Hornets Brno ZŠ Horní':'Hornets Brno','FBC DEK Český Těšín':'FBC AGA24 Český Těšín','FATPIPE Traverza Chodov':'FAT PIPE Traverza',
 'FBŠ Hattrick Brno':'Hattrick Brno','Florbal Hradec Králové':'Florbal Respect Hradec Králové','Kanonýři Kladno bílí':'Kanonýři Kladno','FBC Česká Lípa white':'FBC Česká Lípa'};
const jrlMain=name=>JRL_MAIN[name]||name;
const JRL_TEAMS=Object.fromEntries(Object.entries(JRL).map(([k,v])=>[k,v.split(';').map(t=>{const[name,s]=t.split(':');return{name,s:+s};})]));
const jrlName=k=>`${k[0]}. liga juniorů - skupina ${k.slice(2)}`;
const jrlBaskets=k=>k==='2-4';
// ten tournament weekends of the basket league, counted in days from the first one
const JRL_TOURS=[0,14,28,56,70,84,119,140,154,168];
const jrlStart=()=>saturdayFrom(Date.UTC(seasonStartYear(),8,19));
const jrlRec=()=>({p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0});
let jrlPick=null;
function jrlBuild(){
 G.jrl={season:G.season,leagues:{}};
 for(const[k,teams]of Object.entries(JRL_TEAMS))G.jrl.leagues[k]={round:0,rec:teams.map(jrlRec),
  // a side is a little better or worse from season to season
  form:teams.map(()=>(rnd(9)-4)/10),
  ...(jrlBaskets(k)?{baskets:[0,1,2,3,4].map(b=>[0,1,2,3,4].map(i=>b*5+i))}:{})};
}
function jrlGame(k,a,b){
 const L=G.jrl.leagues[k],s=i=>jrlStrength(k,i),d=(s(a)-s(b))*2;
 let x=poisson(clamp(6+d,.7,13)),y=poisson(clamp(6-d,.7,13));const ot=x===y;
 if(ot)Math.random()<clamp(.5+d/10,.2,.8)?x++:y++;
 for(const[i,f,g]of[[a,x,y],[b,y,x]]){const r=L.rec[i];r.p++;r.gf+=f;r.ga+=g;if(f>g){ot?r.ow++:r.w++;r.pts+=ot?2:3}else{ot?r.ol++:r.l++;r.pts+=ot?1:0}}
 return[x,y,ot];
}
// the order in a basket: this weekend's points and goals count, and the whole season's table splits those level.
// Before a weekend is played everybody is level, so the season's table alone says who would go up or down.
const basketOrder=(L,basket,day)=>[...basket].sort((a,b)=>{const p=day(a)||[0,0],q=day(b)||[0,0];return q[0]-p[0]||q[1]-p[1]||byPoints(L.rec[a],L.rec[b]);});
// a basket tournament: two games for every side; the winner goes a basket up and the last one down
function jrlTournament(k,own=-1){
 const L=G.jrl.leagues[k],turn=L.round%2;
 const tables=L.baskets.map(basket=>{
  const day=new Map(basket.map(i=>[i,[...(L.day?.[i]||[0,0])]]));
  // five games in a ring; the ring changes every other weekend so that all pairs meet
  const ring=turn?[0,2,4,1,3]:[0,1,2,3,4];
  for(let n=0;n<5;n++){
   const a=basket[ring[n]],b=basket[ring[(n+1)%5]];
   // your own games are already in
   if(a===own||b===own)continue;
   const got=jrlPlay(k,a,b,ring.slice(0,n).some((q,j)=>[basket[ring[j]],basket[ring[(j+1)%5]]].some(t=>t===a||t===b)&&[a,b].some(t=>[basket[ring[j]],basket[ring[(j+1)%5]]].includes(t)&&YSIDES.some(x=>G.jr&&ySide(x)?.k===k&&ySide(x).n===t)))?1:0);
   if(!got)continue;
   const[x,y,ot]=got;
   for(const[i,f,g]of[[a,x,y],[b,y,x]]){const r=day.get(i);r[0]+=f>g?(ot?2:3):ot?1:0;r[1]+=f-g;}
  }
  return basketOrder(L,basket,i=>day.get(i));
 });
 for(let b=0;b<tables.length-1;b++){const down=tables[b].pop(),up=tables[b+1].shift();tables[b].push(up);tables[b+1].unshift(down);}
 L.baskets=tables;delete L.day;L.round++;
}
// a normal league: everybody twice, spread evenly from September to March
function jrlRound(k){
 const L=G.jrl.leagues[k],n=JRL_TEAMS[k].length,ids=[...Array(n).keys()];
 if(n%2)ids.push(-1);
 for(const[a,b]of jrPairs(ids,L.round))if(a>=0&&b>=0)jrlPlay(k,a,b);
 L.round++;
}
const jrlRounds=k=>jrlBaskets(k)?JRL_TOURS.length:2*(JRL_TEAMS[k].length+JRL_TEAMS[k].length%2-1);
const jrlDate=(k,r)=>jrlStart()+(jrlBaskets(k)?JRL_TOURS[r]:Math.floor(r*26/jrlRounds(k))*7)*DAY;
function jrlAdvance(){
 if(G.jrl?.season!==G.season)jrlBuild();
 const now=today();
 for(const k in G.jrl.leagues){if(k===G.jr?.reg?.k&&G.jr.season===G.season)continue;const L=G.jrl.leagues[k],lag=G.jr&&YSIDES.some(x=>ySide(x)?.k===k)?DAY:0;while(L.round<jrlRounds(k)&&jrlDate(k,L.round)+lag<now)jrlBaskets(k)?jrlTournament(k):jrlRound(k);}
}
// ---- your juniors in a regional league: when the real club's juniors play there, so do yours ----
// a second or third junior side is never yours; a club already in a national junior league stays there
const jrlIsOwn=team=>!/ (B|C)$/.test(team)&&!JUNIOR_SIDES[team]&&jrlMain(team).toLowerCase()===G.clubs[0].name.toLowerCase();
const jrlHome=()=>Object.values(JR_GROUPS).some(g=>g.teams.split(';').includes(G.clubs[0].name))?undefined:Object.keys(JRL_TEAMS).find(k=>JRL_TEAMS[k].some(t=>jrlIsOwn(t.name)));
// an opponent that has no men's club in the pyramid waits outside it, like a club that left
function jrlClub(name,busy){
 // the club's own youth team, unless it is already playing elsewhere: then a second side
 const at=n=>{const l=n.toLowerCase();return G.clubs.findIndex(c=>c.name.length===l.length&&c.name.toLowerCase()===l);};
 let i=at(name);if(i<0&&!/ (B|C)$/.test(name))i=at(jrlMain(name));
 if(i>0&&!busy.has(i))return i;if(i>0){name+=' II';i=at(name);if(i>0)return i;}
 return G.clubs.push({name,div:'REG',gone:true,players:[],youth:[],level:37,form:0,p:0,w:0,d:0,l:0,ow:0,ol:0,gf:0,ga:0,pts:0,games:[],yt:emptyRecord()})-1;
}
// ---- the second and third junior sides, each belonging to its main club ----
const BASES=new Map();
const jrlBase=team=>{let v=BASES.get(team);if(!v){const m=team.match(/^(.*) (B|C)$/);BASES.set(team,v=JUNIOR_SIDES[team]||(m?[JRL_MAIN[team]||jrlMain(m[1]),m[2]]:[jrlMain(team),'']));}return v;};
function jrlSides(i){
 const own=G.clubs[i].name.toLowerCase(),list=[];
 for(const[k,teams]of Object.entries(JRL_TEAMS))teams.forEach((t,n)=>{const[base,x]=jrlBase(t.name);if(x&&base.toLowerCase()===own)list.push({x,k,n,team:t.name});});
 return list.sort((a,b)=>a.x.localeCompare(b.x));
}
// where a second side's squad is kept: with the men's B or C team, or outside the pyramid
function jrlSideClub(side,i){
 const c=G.clubs[jrlClub(reserveName(G.clubs[i].name,side.x),new Set())],at=G.clubs.indexOf(c);
 c.youth=c.youth||[];c.yt=c.yt||emptyRecord();
 if(!c.jrSet){
  c.jrSet=true;fillYouth(c,at,YOUTH_MIN);
  const d=Math.round(32+JRL_TEAMS[side.k][side.n].s*5-youthStrength(c));
  for(const p of c.youth){for(const x of[...SKILLS,...(p.gk?['gkp']:[])])p[x]=clamp(p[x]+d,20,95);p.pot=Math.max(rating(p),Math.min(95,p.pot+d));}
 }else fillYouth(c,at,YOUTH_MIN);
 return at;
}
const jrlOwnSides=()=>jrlSides(0).map(s=>({...s,i:jrlSideClub(s,0)}));
const jrlOwnSide=i=>i>0&&jrlSides(0).some(s=>G.clubs[i].name===reserveName(G.clubs[0].name,s.x));
// your own second sides are as strong as the players you give them
function jrlStrength(k,n){
 const side=jrlSides(0).find(s=>s.k===k&&s.n===n);
 return side?clamp((youthStrength(G.clubs[jrlSideClub(side,0)])-32)/5,0,3):JRL_TEAMS[k][n].s+G.jrl.leagues[k].form[n];
}
// moving a junior between your own youth squads
function jrlMove(id,to){
 const from=[0,...jrlOwnSides().map(s=>s.i)].find(i=>G.clubs[i].youth.some(p=>p.id===id));
 if(from===undefined||!jrlCanMove(from,to,id))return;
 const p=G.clubs[from].youth.find(p=>p.id===id);
 G.clubs[from].youth=G.clubs[from].youth.filter(q=>q!==p);G.clubs[to].youth.push(p);
}
const jrlCanMove=(from,to,id,out)=>{const list=G.clubs[from].youth,p=list.find(q=>q.id===id);
 return(out||G.clubs[to].youth.length<YOUTH_MAX)&&list.filter(q=>!q.gk===!p.gk).length>(p.gk?(from?1:YOUTH_MIN.gk):(from?10:YOUTH_MIN.skaters));};
const jrlMoveButtons=(p,from)=>[{i:0,x:''},...jrlOwnSides()].filter(t=>t.i!==from).map(t=>`<button data-jmove="${p.id}:${t.i}" ${jrlCanMove(from,t.i,p.id)?'':'disabled'}>U19${t.x?' '+t.x:''}</button>`).join(' ');
const jrlSquadTable=(i,action)=>`<table><tr><th>Player</th><th>Age</th><th title="Current rating">Now</th><th title="Potential rating">Pot</th>${action?'<th>Move to</th>':''}</tr>${[...G.clubs[i].youth].sort((a,b)=>rating(b)-rating(a)).map(p=>`<tr><td class="left">${p.name} <small>${p.pos}${p.gk?'':' '+p.hand}</small></td><td>${p.age}</td><td><b>${rating(p)}</b></td><td>${potText(p)}</td>${action?`<td>${action(p,i)}</td>`:''}</tr>`).join('')}</table>`;
// the squad of a second side, under the name of its league
function jrlSideCard(club,side,i,action){
 return`<div class="card scroll"><h2>${crest(G.clubs[club].name,28)}${G.clubs[club].name} U19 ${side.x} <small>${G.clubs[i].youth.length}/${YOUTH_MAX} · average ${Math.round(youthStrength(G.clubs[i]))}</small></h2><p><small>${jrlName(side.k)}</small></p>${jrlSquadTable(i,action)}</div>`;
}
function jrlJoin(){
 const k=jrlHome();if(!k)return;
 if(G.jrl?.season!==G.season)jrlBuild();
 const national=new Set([...G.jr.quali.groups.flat()]);
 const busy=new Set(national),mineAt=JRL_TEAMS[k].findIndex(t=>jrlIsOwn(t.name));
 const ids=JRL_TEAMS[k].map((t,n)=>{const i=n===mineAt?0:jrlClub(t.name,busy);busy.add(i);return i;});
 ids.forEach((i,n)=>{
  if(!i||national.has(i)||jrlOwnSide(i))return;
  const c=G.clubs[i];c.youth=c.youth||[];c.yt=c.yt||emptyRecord();fillYouth(c,i,YOUTH_MIN);
  // as strong as the side's results in real life say
  const d=Math.round(32+JRL_TEAMS[k][n].s*5-youthStrength(c));
  for(const p of c.youth){for(const x of[...SKILLS,...(p.gk?['gkp']:[])])p[x]=clamp(p[x]+d,20,95);p.pot=Math.max(rating(p),Math.min(95,p.pot+d));}
 });
 G.jr.reg={k,ids,played:{}};
}
// your match on junior match day n, as [home, away] club numbers
function jrlOwnPair(n){
 const r=G.jr.reg;if(r.played[n])return r.played[n];
 const k=r.k,L=G.jrl.leagues[k],me=r.ids.indexOf(0),size=r.ids.length;
 if(n>=(jrlBaskets(k)?2*JRL_TOURS.length:jrlRounds(k)))return null;
 let pair;
 if(jrlBaskets(k)){
  // who you meet is only known up to the next tournament
  const t=n>>1;if(t!==L.round)return null;
  const basket=L.baskets.find(b=>b.includes(me)),ring=t%2?[0,2,4,1,3]:[0,1,2,3,4];
  pair=[0,1,2,3,4].map(i=>[basket[ring[i]],basket[ring[(i+1)%5]]]).filter(m=>m.includes(me))[n&1];
 }else{
  const ids=[...Array(size).keys()];if(size%2)ids.push(-1);
  pair=jrPairs(ids,n).find(m=>m.includes(me));
 }
 return pair&&!pair.includes(-1)?pair.map(i=>r.ids[i]):null;
}
// puts your result into the regional table
function jrlEnterOwn(a,b,x,y,ot){
 const r=G.jr.reg,L=G.jrl.leagues[r.k];
 for(const[c,f,g]of[[a,x,y],[b,y,x]]){
  const i=r.ids.indexOf(c),rec=L.rec[i],pts=f>g?(ot?2:3):ot?1:0;rec.p++;rec.gf+=f;rec.ga+=g;rec.pts+=pts;
  if(f>g)ot?rec.ow++:rec.w++;else ot?rec.ol++:rec.l++;
  if(jrlBaskets(r.k)){const day=(L.day=L.day||{})[i]=L.day[i]||[0,0];day[0]+=pts;day[1]+=f-g;}
 }
}
// the rest of your league plays on the same day
function jrlRegDay(n){
 const r=G.jr.reg,k=r.k,L=G.jrl.leagues[k],me=r.ids.indexOf(0);
 if(jrlBaskets(k)){if(n&1&&n>>1===L.round&&L.round<JRL_TOURS.length)jrlTournament(k,me);return;}
 if(n>=jrlRounds(k))return;
 const ids=[...Array(r.ids.length).keys()];if(ids.length%2)ids.push(-1);
 for(const[a,b]of jrPairs(ids,n))if(a>=0&&b>=0&&a!==me&&b!==me)jrlPlay(k,a,b);
 L.round=n+1;
}
const jrlTable=()=>{const r=G.jr.reg,L=G.jrl.leagues[r.k];return[...r.ids.keys()].sort((a,b)=>byPoints(L.rec[a],L.rec[b]));};
// the league of this level being read
const jrlShown=level=>{const keys=Object.keys(JRL).filter(k=>k[0]===level),home=G.jr.reg?.k;return keys.includes(jrlPick)?jrlPick:keys.includes(home)?home:keys[0];};
function jrlPage(level,only){
 jrlAdvance();
 const keys=Object.keys(JRL).filter(k=>k[0]===level),home=G.jr.reg?.k,k=only||(keys.includes(jrlPick)?jrlPick:keys.includes(home)?home:keys[0]),L=G.jrl.leagues[k],teams=JRL_TEAMS[k],mine=JRL_TEAMS[k].findIndex(t=>jrlIsOwn(t.name));
 const pick=only?'':`<div class="row sub">${keys.map(x=>`<button data-jrl="${x}" class="${x===k?'on':''}">${x.slice(2)}</button>`).join('')}</div>`;
 // while a tournament weekend is being played its points are shown too; after the last one nobody moves any more
 const week=jrlBaskets(k)&&!!L.day,moving=L.round<jrlRounds(k);
 const rows=(ids,zone)=>ids.map((i,n)=>{const r=L.rec[i],t=teams[i];return`<tr class="${i===mine&&k===G.jr.reg?.k?'me':''} ${zone?.(n)||''}"><td class="left">${n+1}. <button class="name" data-jteam="${k}|${i}">${crest(jrlMain(t.name),20)}${t.name}</button></td><td>${r.p}</td><td>${r.w}</td><td>${r.ow}</td><td>${r.ol}</td><td>${r.l}</td><td>${r.gf}:${r.ga}</td><td><b>${r.pts}</b></td>${week?`<td>${L.day?.[i]?.[0]||0}</td>`:''}</tr>`;}).join('');
 const table=(title,ids,zone)=>`<h3>${title}</h3><table><tr><th>Team</th><th>P</th><th>W</th><th>OTW</th><th>OTL</th><th>L</th><th>Goals</th><th>Pts</th>${week?'<th title="Points this weekend">Now</th>':''}</tr>${rows(ids,zone)}</table>`;
 const sorted=ids=>[...ids].sort((a,b)=>byPoints(L.rec[a],L.rec[b]));
 const body=jrlBaskets(k)?L.baskets.map((b,n,all)=>table(`<span>Basket</span> ${n+1}`,moving?basketOrder(L,b,i=>L.day?.[i]):sorted(b),moving?p=>p===0&&n?'up':p===b.length-1&&n<all.length-1?'down':'':null)).join('')+(moving?'<div class="row"><small><i class="key"></i>Goes up a basket · <i class="key down"></i>Goes down a basket</small></div><p><small>The next tournament weekend decides who moves; teams level on it are split by the table.</small></p>':'')+'<p><small>Basket system: ten tournament weekends, two games for each team. The best team of a basket moves up and the last one moves down.</small></p>'
  :table('Table',sorted([...teams.keys()]));
 return pick+`<div class="card scroll"><h2>${jrlName(k)} <small>${JRL_REGION[parseInt(k.slice(2))]}</small></h2><p><small>${jrlBaskets(k)?'Tournament':'Round'} ${L.round}/${jrlRounds(k)}</small></p>${body}</div>`;
}
