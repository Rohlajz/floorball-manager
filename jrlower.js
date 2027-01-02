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
const JRL_BASE=Object.fromEntries(Object.entries(JRL).map(([k,v])=>[k,v.split(';').map(t=>{const[name,s]=t.split(':');return{name,s:+s};})]));
// The sides of every league this season. At first they are the real ones above; after every season some go up and
// some go down (jrmoves.js), and the career then keeps its own lists. A league never changes its number of sides
const JRL_TEAMS=new Proxy(JRL_BASE,{get:(base,k)=>{const own=base[k]&&G?.jrlTeams?.[k];return own&&own.length===base[k].length?own:base[k];}});
const jrlName=k=>`${k[0]}. liga juniorů - skupina ${k.slice(2)}`;
const jrlBaskets=k=>k==='2-4';
// How good a side is (t.s, from 0 to 3) is measured within its own league. A 3. liga side is weaker than a 2. liga
// side with the same figure by this much, and a side that changes its level has its figure changed by as much
const JRL_STEP=1.2,jrlLevel=k=>k[0]==='3'?-JRL_STEP:0;
// the strength of its best six, as players are rated
const jrlPower=(k,n)=>32+(JRL_TEAMS[k][n].s+jrlLevel(k))*5;
// Brings the squad of such a side to that strength, once a season. Players changed in the team editor keep what was
// written there
function jrlFit(c,k,n){
 const mark=[G.season,k,n,jrlPower(k,n)].join('|');if(c.jrAt===mark)return false;
 c.jrAt=mark;
 for(let pass=0;pass<2;pass++){
  const d=Math.round(jrlPower(k,n)-youthStrength(c));if(!d)break;
  for(const p of c.youth)if(!p.set?.some(x=>x==='gkp'||x==='pot'||SKILLS.includes(x))){for(const x of[...SKILLS,...(p.gk?['gkp']:[])])p[x]=clamp(p[x]+d,15,95);p.pot=Math.max(rating(p),Math.min(95,p.pot+d));}
 }
 return true;
}
// The basket league: five rounds of four matches. In a round everybody meets the four others of his basket once, two of
// them on each of two weekends; then the winner of every basket goes up and the last one goes down.
// L.round counts the weekends, L.day holds the points of the round that is being played.
const JRL_TOURS=10,tourRound=w=>w>>1;
const jrlStart=()=>saturdayFrom(Date.UTC(seasonStartYear(),8,19));
const jrlRec=()=>({p:0,w:0,ow:0,ol:0,l:0,gf:0,ga:0,pts:0});
let jrlPick=null;
function jrlBuild(){
 G.jrl={season:G.season,leagues:{}};
 for(const[k,teams]of Object.entries(JRL_TEAMS))G.jrl.leagues[k]={round:0,two:1,rec:teams.map(jrlRec),
  // a side is a little better or worse from season to season
  form:teams.map(()=>(rnd(9)-4)/10),
  ...(jrlBaskets(k)?{four:1,baskets:[0,1,2,3,4].map(b=>[0,1,2,3,4].map(i=>b*5+i))}:{})};
}
// A season begun when the baskets changed after every weekend: two of them make a round now. What was played stays; a
// weekend without its second half becomes the first half of the round that goes on
function fourMatches(L){
 if(!L.baskets||L.four||L.day)return;
 const old=L.past||{},w=L.round,past={};
 for(let t=0;2*t+1<w&&old[2*t+1];t++){
  const d={...old[2*t+1].d};for(const[i,[p,g]]of Object.entries(old[2*t]?.d||{}))d[i]=d[i]?[d[i][0]+p,d[i][1]+g]:[p,g];
  past[t]={...old[2*t+1],b:old[2*t+1].b.map(l=>[...l].sort((a,b)=>(d[b]?.[0]||0)-(d[a]?.[0]||0)||(d[b]?.[1]||0)-(d[a]?.[1]||0))),d};
 }
 if(w%2&&old[w-1]){L.day=old[w-1].d;L.baskets=old[w-1].b.map(l=>[...l]);}
 L.past=past;L.four=1;jrlTour=null;
}
function jrlGame(k,a,b){
 const L=G.jrl.leagues[k],s=i=>jrlStrength(k,i),d=(s(a)-s(b))*2;
 // (no overtime in these leagues: a level match goes straight to penalty shots)
 let[x,y]=madeUpScore(d);const ot=x===y?'SO':false;
 if(ot)Math.random()<clamp(.5+d/10,.2,.8)?x++:y++;
 for(const[i,f,g]of[[a,x,y],[b,y,x]]){const r=L.rec[i];r.p++;r.gf+=f;r.ga+=g;if(f>g){ot?r.ow++:r.w++;r.pts+=ot?2:3}else{ot?r.ol++:r.l++;r.pts+=ot?1:0}}
 return[x,y,ot];
}
// the order in a basket: this weekend's points and goals count, and the whole season's table splits those level.
// Before a weekend is played everybody is level, so the season's table alone says who would go up or down.
const basketOrder=(L,basket,day)=>[...basket].sort((a,b)=>{const p=day(a)||[0,0],q=day(b)||[0,0];return q[0]-p[0]||q[1]-p[1]||byPoints(L.rec[a],L.rec[b]);});
// five matches in a basket, two for every side; the two weekends of a round bring all ten pairs together
const jrlRing=(basket,t)=>{const ring=t%2?[0,2,4,1,3]:[0,1,2,3,4];return ring.map((i,n)=>[basket[i],basket[ring[(n+1)%5]]]);};
// plays the first so many matches of the weekend in every basket. Your U19 team's are left out (own is its
// place), and so are your other sides' while the weekend is still going on: they have their own day
function jrlTourPlay(k,upto,own=-1){
 const L=G.jrl.leagues[k],kinds=G.jr?YSIDES.map(x=>ySide(x)).filter(s=>s?.k===k).map(s=>s.n):[],done=L.ring=L.ring||[];
 L.day=L.day||{};
 L.baskets.forEach((basket,b)=>jrlRing(basket,L.round).forEach((m,n,all)=>{
  const id=b*5+n,side=kinds.find(i=>m.includes(i));
  if(n>=upto||done.includes(id)||side!==undefined&&upto<5)return;
  done.push(id);
  if(m.includes(own))return;
  const got=jrlPlay(k,...m,side!==undefined&&all.slice(0,n).some(q=>q.includes(side))?1:0);if(!got)return;
  const[x,y,ot]=got;
  for(const[i,f,g]of[[m[0],x,y],[m[1],y,x]]){const r=L.day[i]=L.day[i]||[0,0];r[0]+=f>g?(ot?2:3):ot?1:0;r[1]+=f-g;}
 }));
}
// the end of a basket weekend. After the second one of a round the winner of every basket goes up and the last one
// down, except after the last round.
// The round stays readable: who was in which basket, its points and how the season stood after it
function jrlTournament(k,own=-1){
 const L=G.jrl.leagues[k];
 jrlTourPlay(k,5,own);
 if(L.four&&L.round%2===0){delete L.ring;L.round++;return;}
 const tables=L.baskets.map(basket=>basketOrder(L,basket,i=>L.day[i]));
 (L.past=L.past||{})[L.four?tourRound(L.round):L.round]={b:tables.map(t=>[...t]),d:L.day,r:L.rec.map(r=>[r.p,r.w,r.ow,r.ol,r.l,r.gf,r.ga,r.pts])};
 if(L.round<JRL_TOURS-1)for(let b=0;b<tables.length-1;b++){const down=tables[b].pop(),up=tables[b+1].shift();tables[b].push(up);tables[b+1].unshift(down);}
 L.baskets=tables;delete L.day;delete L.ring;L.round++;jrlTour=null;
}
// The matches of round r in a league without baskets; two rounds make one day. With an odd number of sides one is
// free: the whole day, so that everybody else always has two matches
const STARTERS=new Map();
// the day's second set of opponents: the numbers 1 to n-1 in pairs with every distance once, and no pair adding
// up to n, which are the opponents of the first match
function jrlStarter(n){
 if(STARTERS.has(n))return STARTERS.get(n);
 const find=(left,far,out)=>{
  if(!left.length)return out;
  const[a,...rest]=left;
  for(const b of rest){const d=Math.min(b-a,n-b+a);if(a+b===n||far.includes(d))continue;const got=find(rest.filter(x=>x!==b),[...far,d],[...out,[a,b]]);if(got)return got;}
  return null;
 };
 const got=find(Array.from({length:n-1},(_,i)=>i+1),[],[]);STARTERS.set(n,got);return got;
}
function jrlPairs(k,r){
 const n=JRL_TEAMS[k].length,ids=[...Array(n).keys()];
 // (a season begun under the earlier order is finished in it)
 if(n%2===0||!G.jrl.leagues[k].two)return jrPairs(n%2?[...ids,-1]:ids,r).filter(m=>!m.includes(-1));
 const free=r>>1,first=Array.from({length:(n-1)/2},(_,i)=>[i+1,n-1-i]),list=r%2?jrlStarter(n)||first:first;
 return list.map(([a,b])=>[(free+a)%n,(free+b)%n]);
}
function jrlRound(k){
 const L=G.jrl.leagues[k];
 for(const[a,b]of jrlPairs(k,L.round))jrlPlay(k,a,b);
 L.round++;
}
const jrlRounds=k=>jrlBaskets(k)?JRL_TOURS:2*(JRL_TEAMS[k].length+JRL_TEAMS[k].length%2-1);
// Everybody twice, in tournaments: two matches on one day. The days are the Saturdays from the middle of September
// to the end of March, without those around Christmas, as weeks after the first
const jrlDays=k=>jrlBaskets(k)?JRL_TOURS:Math.ceil(jrlRounds(k)/2);
function jrlSaturdays(){
 const y=seasonStartYear(),out=[];
 for(let t=jrlStart(),w=0;t<Date.UTC(y+1,3,1);t+=WEEK,w++)if(t<Date.UTC(y,11,18)||t>Date.UTC(y+1,0,5))out.push(w);
 return out;
}
// so many of them, evenly, the first and the last one always
const evenly=(list,n)=>Array.from({length:n},(_,i)=>list[n<2?0:Math.round(i*(list.length-1)/(n-1))]);
// The week of every round (or basket weekend) of a league: L.on. The 3. liga plays on the Saturdays its region's
// 2. liga leaves free. In a season begun under the earlier calendar, which was over by December for your own
// juniors, what has been played keeps its day and the rest is spread over the Saturdays left
function jrlPlan(k){
 const L=G.jrl.leagues[k],n=jrlRounds(k),per=jrlBaskets(k)?1:2,all=jrlSaturdays(),above='2-'+k[2];
 const taken=k[0]==='3'&&JRL_TEAMS[above]&&!jrlBaskets(above)?evenly(all,jrlDays(above)):[],free=all.filter(w=>!taken.includes(w));
 const weeks=evenly(free,jrlDays(k));L.on=Array.from({length:n},(_,r)=>weeks[Math.floor(r/per)]);
 if(!L.round)return;
 const own=G.jr?.season===G.season&&G.jr.reg?.k===k,week=t=>Math.floor((t-jrlStart())/WEEK);
 for(let r=0;r<Math.min(n,L.round);r++)L.on[r]=own?week(jrDate(per===1?2*r:r)):per===1?[0,2,4,8,10,12,17,20,22,24][r]:Math.floor(r*26/n);
 if(L.round>=n)return;
 const left=free.filter(w=>jrlStart()+w*WEEK>=today()&&w>L.on[L.round-1]),from=Math.floor(L.round/per),days=jrlDays(k)-from;
 // too late in the season for all of them: the last ones follow week by week
 while(left.length<days)left.push((left.at(-1)??Math.max(L.on[L.round-1],week(today())))+1);
 const rest=evenly(left,days);for(let r=L.round;r<n;r++)L.on[r]=rest[Math.floor(r/per)-from];
}
// the day of round r, or of basket weekend r
function jrlDate(k,r){
 const L=G.jrl.leagues[k];if(!L.on)jrlPlan(k);
 return jrlStart()+L.on[r]*WEEK;
}
// a day is played between eight in the morning and three in the afternoon: when side me starts its match of round r
function jrlClock(k,r,me){
 const h=nameHash(`${G.season}|${JRL_TEAMS[k][me].name}|${r>>1}`),first=480+30*(h%5);
 return clockOf(r%2?first+150+30*((h>>>6)%2):first);
}
// side me's match of round r as [home, away], places in the league; in a basket league only the round being played is known
function jrlMatch(k,r,me){
 const L=G.jrl.leagues[k];if(r>=2*jrlDays(k)||jrlBaskets(k)&&(r>>1<L.round||tourRound(r>>1)!==tourRound(L.round)))return null;
 const find=q=>jrlBaskets(k)?jrlRing(L.baskets.find(b=>b.includes(me)),q>>1).filter(m=>m.includes(me))[q&1]:jrlPairs(k,q).find(m=>m.includes(me));
 const foe=q=>{const m=find(q);return m&&(m[0]===me?m[1]:m[0]);},opp=foe(r);if(opp===undefined)return null;
 // the whole day is in one hall: yours or that of one of the two you meet, in turn. Only there is a side at home
 const halls=[me,foe(r&~1),foe(r|1)].filter(i=>i!==undefined),host=halls[((r>>1)+nameHash(JRL_TEAMS[k][me].name)%3)%halls.length];
 return{pair:host===me?[me,opp]:[opp,me],opp,home:host===me,host};
}
function jrlAdvance(){
 if(G.jrl?.season!==G.season)jrlBuild();
 const now=today();
 for(const L of Object.values(G.jrl.leagues))fourMatches(L);
 for(const L of Object.values(G.jrl.leagues))if(!L.two&&!L.round&&L.rec.every(r=>!r.p))L.two=1;
 // your own league: your matches are in by now, only a day you were free is left to the others
 const mine=G.jr?.season===G.season?G.jr.reg?.k:null;
 if(mine)for(let n=0;n<40;n++){const L=G.jrl.leagues[mine];if(L.round>=jrlRounds(mine)||jrlDate(mine,L.round)>=now)break;const was=L.round;sidePass(now,['youth',...yShared()]);if(L.round===was)jrlOthers();if(L.round===was)break;}
 if(mine&&yShared().length)sidePass(now,yShared());
 for(const k in G.jrl.leagues){if(k===mine)continue;const L=G.jrl.leagues[k],lag=G.jr&&YSIDES.some(x=>ySide(x)?.k===k)?DAY:0;while(L.round<jrlRounds(k)&&jrlDate(k,L.round)+lag<now)jrlBaskets(k)?jrlTournament(k):jrlRound(k);}
}
// ---- your juniors in a regional league: when the real club's juniors play there, so do yours ----
// a second or third junior side is never yours (t.two: a second side that carries no letter)
const jrlIsOwn=t=>!t.two&&!/ (B|C)$/.test(t.name)&&!JUNIOR_SIDES[t.name]&&jrlMain(t.name).toLowerCase()===G.clubs[0].name.toLowerCase();
// The regional league your U19 team plays in, if it does. In the real lists a club of the national junior leagues
// stays there whatever the regional lists say; once sides have gone up and down, the career's own lists decide
const jrlHome=()=>!G.jrlTeams&&Object.values(JR_GROUPS).some(g=>g.teams.split(';').includes(G.clubs[0].name))?undefined:Object.keys(JRL).find(k=>JRL_TEAMS[k].some(jrlIsOwn));
// the club that place n of a league is when the side is one of yours; undefined for all the others
function jrlMine(k,n){
 if(G.jr?.reg?.k===k&&jrlIsOwn(JRL_TEAMS[k][n]))return 0;
 const s=jrlSides(0).find(s=>s.k===k&&s.n===n);return s?jrlSideClub(s,0):undefined;
}
// an opponent that has no men's club in the pyramid waits outside it, like a club that left
function jrlClub(name,busy){
 // the club's own youth team, unless it is already playing elsewhere: then a second side
 const at=n=>{const l=n.toLowerCase();return G.clubs.findIndex(c=>c.name.length===l.length&&c.name.toLowerCase()===l);};
 let i=at(name);if(i<0&&!/ (B|C)$/.test(name))i=at(jrlMain(name));
 if(i>0&&!busy.has(i))return i;
 // (one that has a name of its own keeps it, the others get a II behind the club's)
 if(i>0){const own=at(name)<0;i=at(name+' II');if(i>0)return i;if(!own)name+=' II';}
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
  const d=Math.round(jrlPower(side.k,side.n)-youthStrength(c));
  for(const p of c.youth){for(const x of[...SKILLS,...(p.gk?['gkp']:[])])p[x]=clamp(p[x]+d,20,95);p.pot=Math.max(rating(p),Math.min(95,p.pot+d));}
 }else fillYouth(c,at,YOUTH_MIN);
 youthEdits(c);
 return at;
}
const jrlOwnSides=()=>jrlSides(0).map(s=>({...s,i:jrlSideClub(s,0)}));
const jrlOwnSide=i=>i>0&&jrlSides(0).some(s=>G.clubs[i].name===reserveName(G.clubs[0].name,s.x));
// your own second sides are as strong as the players you give them
function jrlStrength(k,n){
 const side=jrlSides(0).find(s=>s.k===k&&s.n===n);
 return side?clamp((youthStrength(G.clubs[jrlSideClub(side,0)])-32)/5-jrlLevel(k),0,4):JRL_TEAMS[k][n].s+G.jrl.leagues[k].form[n];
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
 const busy=new Set(national),mineAt=JRL_TEAMS[k].findIndex(jrlIsOwn);
 const ids=JRL_TEAMS[k].map((t,n)=>{const i=n===mineAt?0:jrlMine(k,n)??jrlClub(t.name,busy);busy.add(i);return i;});
 ids.forEach((i,n)=>{
  if(!i||national.has(i)||jrlOwnSide(i))return;
  const c=G.clubs[i];c.youth=c.youth||[];c.yt=c.yt||emptyRecord();fillYouth(c,i,YOUTH_MIN);
  // as strong as the side's results in real life say
  jrlFit(c,k,n);
  youthEdits(c);
 });
 G.jr.reg={k,ids,played:{}};
}
// your match of round n in the regional league, as [home, away] club numbers
function jrlOwnPair(n){
 const r=G.jr.reg;if(r.played[n])return r.played[n];
 const m=jrlMatch(r.k,n,r.ids.indexOf(0));return m&&m.pair.map(i=>r.ids[i]);
}
// the club in whose hall your side plays that day
function jrlOwnHost(n){
 const r=G.jr.reg,m=r.played[n]?null:jrlMatch(r.k,n,r.ids.indexOf(0));return m?r.ids[m.host]:null;
}
// every match of yours there that is known; in the baskets only those of the round being played
function jrlOwnMatches(){
 const r=G.jr.reg,list=[];
 for(let n=0;n<2*jrlDays(r.k);n++){const pair=jrlOwnPair(n);if(pair)list.push({n,...jrMatchOn(...pair,jrlDate(r.k,jrlBaskets(r.k)?n>>1:n),n)});}
 return list;
}
// the day of basket weekend t (a league with your second or third juniors plays on the Sunday)
const jrlTourDate=(k,t)=>jrlDate(k,t)+(G.jr&&YSIDES.some(x=>ySide(x)?.k===k)?yDayOff(k):0);
// Your match there has been played, by you or without you: it goes into the table at once, and the others of the
// round play along. Its own calendar is the league's; the national juniors have theirs
function jrlRecordOwn(n,opp,home,{x,y,ot,st}){
 const r=G.jr.reg,log=G.jr.log=G.jr.log||[],derby=yDerby('youth',opp),theirs=jrlOwnHost(n)===opp;if(log.some(q=>!q.po&&q.round===n))return;
 r.played[n]=jrlOwnPair(n)||(home?[0,opp]:[opp,0]);
 jrlEnterOwn(home?0:opp,home?opp:0,home?x:y,home?y:x,ot);
 log.push({round:n,x,y,ot,st:st||tellJuniors('youth',opp,home,{x,y,ot})});sidePlayed('youth');
 jrReport(n,opp,home,x,y,ot);
 const k=r.k,L=G.jrl.leagues[k];
 // (against your own B or C side the result is that side's as well)
 if(derby)yMirror('youth',k,n,opp,theirs,{x,y,ot},log.at(-1).st);
 if(jrlBaskets(k)){if(n>>1===L.round)jrlWeekend();}
 else while(L.round<=n)jrlOthers();
}
// The basket weekend of your U19 team's league: some of the others' matches come after the first one of yours, the
// rest once every side of yours has played both of its matches
function jrlWeekend(){
 const r=G.jr.reg,k=r.k,L=G.jrl.leagues[k],me=r.ids.indexOf(0);if(L.round>=JRL_TOURS)return;
 const all=[2*L.round,2*L.round+1].every(n=>r.played[n]&&yShared().every(x=>yLog(x).some(q=>q.k===n)));
 all?jrlTournament(k,me):jrlTourPlay(k,3,me);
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
// the matches of the next round of your league without you; those of your B and C sides there have to be played on
// their own, like yours
function jrlOthers(){
 const r=G.jr.reg,k=r.k,L=G.jrl.leagues[k],me=r.ids.indexOf(0);if(jrlBaskets(k))return;
 const own=[me,...yShared().map(x=>ySide(x).n)];
 for(const[a,b]of jrlPairs(k,L.round))if(!own.includes(a)&&!own.includes(b))jrlPlay(k,a,b);
 L.round++;
}
const jrlTable=()=>{const r=G.jr.reg,L=G.jrl.leagues[r.k];return[...r.ids.keys()].sort((a,b)=>byPoints(L.rec[a],L.rec[b]));};
// the league of this level being read, and the basket weekend
const jrlShown=level=>{const keys=Object.keys(JRL).filter(k=>k[0]===level),home=G.jr.reg?.k;return keys.includes(jrlPick)?jrlPick:keys.includes(home)?home:keys[0];};
let jrlTour=null;
// The baskets of one round, each in the order of the points won in it: they alone decide who goes up and down.
// Shown is the round being played or the last one played; the one to come has its teams but no points yet
function jrlTourView(k,want){
 const L=G.jrl.leagues[k],past=L.past||{},last=tourRound(JRL_TOURS-1),now=tourRound(L.round),list=Object.keys(past).map(Number);
 if(now<=last)list.push(now);
 const t=list.includes(want)?want:(L.day||list.length<2||now>last?list.at(-1):list.at(-2))??last;
 const old=past[t],day=i=>(old?old.d:L.day)?.[i],rec=i=>old?Object.fromEntries(['p','w','ow','ol','l','gf','ga','pts'].map((x,n)=>[x,old.r[i][n]])):L.rec[i];
 const open=!old&&!L.day,baskets=old?old.b:L.baskets.map(b=>basketOrder(L,b,day));
 return{L,past,last,now,list,t,old,day,rec,open,baskets};
}
function jrlBasketTables(k,row){
 const{L,past,last,now,list,t,old,day,rec,open,baskets}=jrlTourView(k,jrlTour);
 const from=i=>past[t-1]?.b.findIndex(b=>b.includes(i)),head='<th class="tour" title="Points won in this basket round">This round points</th>';
 const body=baskets.map((b,n,all)=>{
  const rows=b.map((i,p)=>{
   // who has just come from another basket
   const was=open?from(i):undefined,moved=was>=0&&was!==n?` <small class="${was>n?'cin':'cout'}" title="${was>n?'Came up a basket':'Came down a basket'}">${was>n?'▲':'▼'}</small>`:'';
   return row(i,p,rec(i),open||t===last?'':p===0&&n?'up':p===b.length-1&&n<all.length-1?'down':'',`<td class="tour"><b>${day(i)?.[0]??(open?'–':0)}</b></td>`,moved);
  }).join('');
  return`<h3><span>Basket</span> ${n+1}</h3><table class="baskets"><tr><th>Team</th><th>P</th><th>W</th><th title="Won after penalty shots">SOW</th><th title="Lost after penalty shots">SOL</th><th>L</th><th>Goals</th><th>Pts</th>${head}</tr>${rows}</table>`;
 }).join('');
 const chips=`<div class="row chips" aria-label="Basket round">${list.map(n=>`<button data-jrt="${n}" class="${n===t?'on':''}" aria-pressed="${n===t}">${n===now&&!L.day?'<span>Next round</span>':'<span>Round</span>'} ${n+1}</button>`).join('')}</div>`;
 const note=t===last?'This is the last round: nobody moves after it.':open?'These are the baskets of the next round. The points are filled in as it is played.':'The tables follow the points of this round: the first team of a basket goes up, the last one goes down. Teams level on points are split by the goals of the round, then by the whole season.';
 const days=[2*t,2*t+1].map(w=>`<span>${dayLong(jrlTourDate(k,w))}</span>`).join(' · '),done=old?4:2*(L.round%2);
 return`${list.length>1?chips:''}<p><small><span>Basket round ${t+1} of ${last+1}</span> · ${days} · <span>Matches played in this round: ${done} of 4</span></small></p>${body}${open||t===last?'':'<div class="row"><small><i class="key"></i>Goes up a basket · <i class="key down"></i>Goes down a basket</small></div>'}<p><small>${note}</small></p><p><small><span>Basket system: five rounds of four matches.</span> <span>In a round every team meets the four others of its basket once, two of them on each of two weekends.</span> <span>Then the best team of every basket moves up and the last one moves down.</span></small></p>`;
}
function jrlPage(level,only){
 jrlAdvance();
 const keys=Object.keys(JRL).filter(k=>k[0]===level),home=G.jr.reg?.k,k=only||(keys.includes(jrlPick)?jrlPick:keys.includes(home)?home:keys[0]),L=G.jrl.leagues[k],teams=JRL_TEAMS[k],mine=JRL_TEAMS[k].findIndex(jrlIsOwn),marks=jrMarks();
 const pick=only?'':`<div class="row sub">${keys.map(x=>`<button data-jrl="${x}" class="${x===k?'on':''}">${x.slice(2)}</button>`).join('')}</div>`;
 const row=(i,n,r,zone='',more='',mark='')=>{const t=teams[i];return`<tr class="${i===mine&&k===G.jr.reg?.k||YSIDES.some(x=>(s=>s?.k===k&&s.n===i)(ySide(x)))?'me':''} ${zone}"><td class="left">${n+1}. <button class="name" data-jteam="${k}|${i}">${crest(jrlMain(t.name),20)}${t.name}${mark}</button></td><td>${r.p}</td><td>${r.w}</td><td>${r.ow}</td><td>${r.ol}</td><td>${r.l}</td><td>${r.gf}:${r.ga}</td><td><b>${r.pts}</b></td>${more}</tr>`;};
 const body=jrlBaskets(k)?jrlBasketTables(k,row)
  :`<h3>Table</h3><table><tr><th>Team</th><th>P</th><th>W</th><th title="Won after penalty shots">SOW</th><th title="Lost after penalty shots">SOL</th><th>L</th><th>Goals</th><th>Pts</th></tr>${[...teams.keys()].sort((a,b)=>byPoints(L.rec[a],L.rec[b])).map((i,n)=>row(i,n,L.rec[i],marks.up.has(k+'|'+i)?'up':marks.down.has(k+'|'+i)?'down':'')).join('')}</table>`;
 return pick+`<div class="card scroll"><h2>${jrlName(k)} <small>${JRL_REGION[parseInt(k.slice(2))]}</small></h2><p><small>${jrlBaskets(k)?'':`<span>Round ${L.round}/${jrlRounds(k)}</span> · `}<span>Matches are played over 3 × 15 minutes</span> · <span>No overtime, a level match is decided by penalty shots</span></small></p>${body}${jrlMoveNote(k,marks)}</div>`;
}
