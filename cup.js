// The Czech Cup (Pohár Českého florbalu), after the official schedule and bracket of 2026.
// The top part: four groups of four. The open part: fifteen groups of five and one of four, each played
// over one weekend in one hall; the first four of every group go on, and their places decide where in the
// fixed bracket they stand. Then knockout rounds down to the final in Prostějov.
// [name, key, month, earliest day, weekday, days later]; months from January belong to the second year
const CUP_NEW=[['Top part, match 1','T1',7,22,6,-6],['Group stage, Saturday','O1',7,22,6],['Group stage, Saturday','O2',7,22,6],['Group stage, Saturday','O3',7,22,6],
 ['Group stage, Sunday','O4',7,22,6,1],['Group stage, Sunday','O5',7,22,6,1],['Group stage, Sunday','O6',7,22,6,1],['Top part, match 2','T2',7,22,6,4],
 ['2nd round','R2',7,22,6,7],['Top part, match 3','T3',7,22,6,11],['3rd round','R3',7,22,6,14],['4th round','R4',8,23,3],['5th round','R5',9,21,3],
 ['Round of 16','R16',11,15,3],['Quarter-final','QF',0,13,3],['Semi-final','SF',1,3,3],['Final','F',1,22,4]];
// a cup that was already being played under the earlier rules is finished under them
const CUP_OLD=[['Group stage, match 1','G1',7,15,6],['Group stage, match 2','G2',7,22,6],['Group stage, match 3','G3',7,29,6],
 ['2nd round','R2',8,2,3],['3rd round','R3',8,9,3],['4th round','R4',8,23,3],['5th round','R5',9,21,3],['Round of 16','R16',10,25,3],
 ['Quarter-final','QF',0,13,3],['Semi-final','SF',1,3,3],['Final','F',1,22,4]];
// every first team plays: the clubs outside the field of 108 and those on the lower places of the open groups
// first meet in one or two qualifying rounds, and the winners make up the open groups
const CUP_ALL=[['Qualifying round 1','Q1',7,22,6,-14],['Qualifying round 2','Q2',7,22,6,-7],...CUP_NEW];
const CUP_V=3;
const cupVersion=()=>G.cup&&G.cup.season===G.season?G.cup.v||1:CUP_V;
const cupIsOld=()=>cupVersion()===1;
const cupRounds=()=>[CUP_OLD,CUP_NEW,CUP_ALL][cupVersion()-1];
const cupQual=slot=>/^Q\d/.test(cupRounds()[slot][1]);
// a match that one side must win: the knockout rounds and the qualifying
const cupKO=slot=>cupStep(slot)>=0||cupQual(slot);
const cupFinal=()=>cupRounds().length-1;
const CUP_STEPS=['R2','R3','R4','R5','R16','QF','SF','F'];
// how far on a round is: 0 for the 2nd round up to 7 for the final, -1 in the groups
const cupStep=slot=>CUP_STEPS.indexOf(cupRounds()[slot][1]);
const cupSlot=key=>cupRounds().findIndex(r=>r[1]===key);
function cupDate(slot,rounds=cupRounds()){
 const[,,m,d,wd,later=0]=rounds[slot],t=Date.UTC(seasonStartYear()+(m<6?1:0),m,d);
 return t+((wd-new Date(t).getUTCDay()+7)%7+later)*DAY;
}
const cupDates=()=>recall('cup'+cupVersion(),()=>cupRounds().map((_,i)=>cupDate(i)));
// ---- the bracket. A number is the winner of that match of the round before, 1A the winner of open group A,
// 1AV of top part group A, and b, c, x, y, z are the clubs that enter in the 2nd, 3rd, 4th, 5th round and round of 16
const CUP_BRACKET={
 R2:'1A 4C,2C 3B,2A 3C,4B b0,1B 4A,2B 3A,1C 4E,1E 3D,2D 2E,4D b1,1D 3E,2F 3G,2G 3F,4G b2,1G 4F,1F 4H,1H 4K,4J b3,1J 3K,2H 2K,1K 3J,2J 3H,1L 4N,2N 3M,1M 4L,2L 3N,1N 4M,2M 3L,2Q 3P,1O 4Q,1P 4O,2O 3Q,1Q 4P,2P 3O',
 R3:'1 2,3 c0,4 5,6 7,8 9,10 11,12 c1,13 14,15 16,17 18,19 20,21 22,23 24,25 26,27 28,29 c2,30 31,32 33,34 c3',
 R4:'1 2,3 4BV,4 x0,5 4AV,6 7,8 3AV,9 3BV,10 11,12 3DV,13 3CV,14 4CV,15 16,17 4DV,18 19',
 R5:'1 2AV,2 3,4 2BV,5 2CV,6 7,8 y0,9 10,11 12,13 2DV,14 y1',
 R16:'1 2,3 1AV,4 z0,5 1BV,6 1DV,7 z1,8 1CV,9 10',
 QF:'1 2,3 4,5 6,7 8',SF:'1 2,3 4',F:'1 2'};
for(const k in CUP_BRACKET)CUP_BRACKET[k]=CUP_BRACKET[k].split(',').map(p=>p.split(' '));
const CUP_OPEN='ABCDEFGHJKLMNOPQ';
// who meets whom, by the club's number in its group, round after round
const CUP_ORDER={5:{O1:'42 13',O2:'54 21',O3:'35',O4:'14 25',O5:'43 51',O6:'32'},4:{O1:'14 23',O2:'42',O4:'13',O5:'21',O6:'34'},top:{T1:'42 13',T2:'41 32',T3:'21 34'}};
const CUP_TIMES={O1:['10:00','11:30'],O2:['13:00','14:30'],O3:['16:00'],O4:['09:00','10:30'],O5:['12:00','13:30'],O6:['15:00']};
// the parts of the country the open groups are drawn from, west to east
const CUP_ZONES=[['ABC',[13.6,50.2]],['DE',[14.5,49.3]],['FG',[14.9,50.5]],['HJK',[16,50.2]],['LMN',[16.9,49.1]],['OPQ',[17.9,49.7]]];
// the first season has the real groups; * is the host. A club the game does not have is replaced by one from nearby
const CUP_2026={
 open:`*FBC Nýřany|FBC Rokycany|ASK Lovosice - LFP|Florbal Sokolov|SK Slavia Praha Florbal
FBC DDM Kati Kadaň|*SK Jiskra Domažlice|FbC Barracudas Slaný|FbK Prty|SPORT CLUB Klatovy
*FD Teplice|TJ Lokomotiva Louny|SC Florbal Cheb|Florbal Unhošť|FbŠ Florbal Bohemians
*FBC Strakonice|Spartak Pelhřimov|TJ Sokol Dobříš|SK Meťák České Budějovice|AK-CB Florbal Šindlovy Dvory
*Banes Florbal Soběslav|FA České Budějovice|Florbal Jindřichův Hradec|Medojedi Sedlčany|Buldoci Radotín
Floorball Club Falcon|*FBC Panthers Liberec|T.K.S. Sokol Koberovy|Florbal Neratovice|Sokol Benátky n/J
Kralupy Wolves|T.K.S. TJ Turnov|*Florbalová akademie MB|Prague Tigers|Floor Maniacs Mělník
Orel Rtyně v Podkrkonoší|*TJ Sokol Jaroměř|TJ Sokol Dvůr Králové|FBC SION - Hradečtí lvi|FbC Sokol Předměřice n/L
FBC Pitbulls Kolín|*Florbal Litomyšl|FBŠ Všestary|Klub SPV Slovan Pardubice|TJ Jablonné nad Orlicí
HAGA Pardubice|FBC Letohrad|FBC KAMAT Dobruška|IBK Holice|*FBK Kobra Tatran Hostinné
*FBK Spartak Hluk|Hippos Žďár nad Sázavou|FBC Sokol Ivanovice na Hané|K1 Florbal Židenice Galaxy|FbC Orel Uherský Brod
Aligators Klobouky|*Hornets Brno|Snipers Třebíč|SFK Kozel Počenice|Orel Dolní Bojanovice + Břeclav
Tigers Hodonín|*Andone SK Jihlava|FBC Destila Slavkov|TJ Sokol Letovice|FA SXMRLD Prostějov
FBC Vikings Kopřivnice|FbK Horní Suchá|*FBC Mohelnice|1. FBK Sršni Rožnov|FBC Šternberk
1. FBK Eagles Orlová|*FBC Spartak Bílovec|Warriors Nový Jičín|FBC Hranice|FurtFit FBC Pirates Ostrava
FBC Přerov|FBC AGA24 Český Těšín|*FBC ZŠ Uničov|MVIL Ostrava`,
 top:`FBC Liberec|Florbal Ústí|TJ Sokol Královské Vinohrady|FbC Lišky Písek
FBC Česká Lípa|Florbal Vary Bohemians|BUTCHIS|Florbal Primátor Náchod
Kanonýři Kladno|FAT PIPE Florbal Chodov|Asper Šumperk|Panthers Otrokovice
Hattrick Brno|FBS Olomouc|Florbal Respect Hradec Králové|TJ Znojmo`,
 late:{b:'Panthers Praha|FBC Došwich Milevsko|FBC Draci Říčany|FBC VHST Kutná Hora',c:'FBŠ Slavia Plzeň|Wizards Praha 10|Zlín Lions|FBC Intevo Třinec',x:'ACEMA Sparta Praha',y:'BA Sokoli Pardubice|1. SC Vítkovice',z:'Tatran Střešovice|Florbal MB'}};
const shuffled=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const tierOf=i=>divOf(G.clubs[i].div).tier;
// strongest first: by league, then by the squad
const cupRank=list=>{const r=new Map(list.map(i=>[i,clubRating(i)]));return[...list].sort((a,b)=>tierOf(a)-tierOf(b)||r.get(b)-r.get(a));};
// the club from the lower league is at home; in the same league, the weaker one
const cupTie=(a,b)=>{const swap=tierOf(a)===tierOf(b)?clubRating(a)>clubRating(b):tierOf(a)<tierOf(b);return{a:swap?b:a,b:swap?a:b};};
const pairUp=list=>{const s=shuffled(list);return Array.from({length:s.length/2},(_,i)=>cupTie(s[2*i],s[2*i+1]));};
const zoneOf=g=>CUP_ZONES.findIndex(([l])=>l.includes(CUP_OPEN[g]));
const zoneGap=(i,z)=>{const[x,y]=placeOf(G.clubs[i]),[ax,ay]=CUP_ZONES[z][1];return((x-ax)*.65)**2+(y-ay)**2;};
// the real field of 2026: club numbers, or -1 for a club the game does not have
function cupField2026(){
 const at=n=>G.clubs.findIndex(c=>!c.gone&&c.div!=='REG'&&c.name===n),list=t=>t.split('|').map(n=>at(n.replace('*','')));
 return{open:CUP_2026.open.split('\n').map(l=>({ids:list(l),host:l.split('|').findIndex(n=>n[0]==='*')})),top:CUP_2026.top.split('\n').map(list),
  late:Object.fromEntries(Object.entries(CUP_2026.late).map(([k,t])=>[k,list(t)]))};
}
// later seasons: the best enter late, the rest of the Superliga play in the top part with the best of the
// 1. liga, and the others are drawn into groups in their own part of the country
function cupFieldDrawn(pool){
 const all=cupRank(pool),take=n=>all.splice(0,n),west=l=>l.sort((a,b)=>placeOf(G.clubs[a])[0]-placeOf(G.clubs[b])[0]);
 const late={z:shuffled(take(2)),y:west(take(2)),x:take(1)},top=shuffled(take(16));
 late.c=west(take(4));late.b=west(take(4));
 // each zone takes as many as its groups hold; two clubs change places as long as both together are nearer home
 const sizes=[...CUP_OPEN].map((_,g)=>g===15?4:5),field=take(79),spots=sizes.flatMap((n,g)=>Array(n).fill(zoneOf(g)));
 west(field);const zone=spots.slice().sort((a,b)=>CUP_ZONES[a][1][0]-CUP_ZONES[b][1][0]),gap=field.map(i=>CUP_ZONES.map((_,z)=>zoneGap(i,z)));
 for(let again=true,n=0;again&&n<50;n++){again=false;
  for(let a=0;a<field.length;a++)for(let b=0;b<a;b++)if(zone[a]!==zone[b]&&gap[a][zone[b]]+gap[b][zone[a]]<gap[a][zone[a]]+gap[b][zone[b]]-1e-9){[zone[a],zone[b]]=[zone[b],zone[a]];again=true;}}
 const drawn=CUP_ZONES.map((_,z)=>shuffled(field.filter((_,k)=>zone[k]===z)));
 return{late,top:[0,1,2,3].map(g=>top.slice(g*4,g*4+4)),open:sizes.map((n,g)=>({ids:drawn[zoneOf(g)].splice(0,n),host:rnd(n)}))};
}
function cupStart(){
 // B teams may not enter
 const pool=G.clubs.map((_,i)=>i).filter(i=>!G.clubs[i].gone&&G.clubs[i].div!=='REG'&&!isB(G.clubs[i])),mayEnter=!isB(G.clubs[0]);
 let f;
 if(G.season===1&&LAYOUT==='real'){
  f=cupField2026();
  const used=new Set([...f.open.flatMap(g=>g.ids),...f.top.flat(),...Object.values(f.late).flat()]);
  const spare=low=>pool.filter(i=>i&&!used.has(i)&&tierOf(i)>=low),fill=(list,pick)=>list.forEach((i,k)=>{if(i<0){list[k]=pick();used.add(list[k]);}});
  // your club plays in any case: in the top part if it is that good, otherwise from the qualifying
  if(mayEnter&&!used.has(0)){
   used.add(0);
   if(tierOf(0)<=2){const worst=cupRank(f.top.flat().filter(i=>i>=0)).at(-1),g=f.top.find(g=>g.includes(-1))||f.top.find(g=>g.includes(worst));g[g.includes(-1)?g.indexOf(-1):g.indexOf(worst)]=0;}
   else used.delete(0);
  }
  f.top.forEach(g=>fill(g,()=>cupRank(spare(2))[0]));
  for(const[k,low]of[['z',1],['y',1],['x',1],['c',2],['b',3]])fill(f.late[k],()=>cupRank(spare(low))[0]);
  f.open.forEach((g,n)=>fill(g.ids,()=>spare(5).sort((a,b)=>zoneGap(a,zoneOf(n))-zoneGap(b,zoneOf(n)))[0]));
 }else{
  f=cupFieldDrawn(cupRank(pool).slice(0,108));
 }
 const inField=new Set([...f.open.flatMap(g=>g.ids),...f.top.flat(),...Object.values(f.late).flat()]);
 const quals=cupQualify(f,pool.filter(i=>!inField.has(i)&&(i||mayEnter)));
 const groups=f.top.map((ids,g)=>({name:'Top part · group '+'ABCD'[g],code:'ABCD'[g]+'V',top:true,ids}))
  .concat(f.open.map((g,n)=>({name:'Open part · group '+CUP_OPEN[n],code:CUP_OPEN[n],ids:g.ids,host:g.ids[g.host]})));
 const games=CUP_ALL.map(([,key])=>/^[TO]/.test(key)?groups.flatMap((g,n)=>(CUP_ORDER[g.top?'top':g.ids.length][key]||'').split(' ').filter(Boolean).map((p,k)=>({a:g.ids[p[0]-1],b:g.ids[p[1]-1],g:n,...g.top?{}:{host:g.host,k}}))):undefined);
 // the first qualifying round: two newcomers for one place, or four clubs for it
 const tie=(a,b,q)=>({...cupTie(a,b),q});
 games[0]=quals.flatMap((p,q)=>p.ids.length===3?[tie(p.ids[1],p.ids[2],q)]:p.ids.length>3?[tie(p.ids[0],p.ids[3],q),tie(p.ids[1],p.ids[2],q)]:[]);
 games[1]=quals.flatMap((p,q)=>p.ids.length===2?[tie(p.ids[0],p.ids[1],q)]:[]);
 G.cup={v:CUP_V,season:G.season,slot:0,groups,late:f.late,games,quals,champion:null};
}
// who has to qualify. Every place of an open group is played for by up to four clubs: the club that stands on it
// and the newcomers from its part of the country. The hosts of the groups are spared for as long as there is room
function cupQualify(f,extras){
 const places=f.open.flatMap((g,n)=>g.ids.map((id,k)=>({g:n,k,ids:[id],host:k===g.host}))),slots=[];
 for(const host of[false,true])for(let n=0;n<3;n++)slots.push(...shuffled(places.filter(p=>p.host===host)));
 slots.length=Math.min(slots.length,extras.length);
 // newcomers and places from west to east, and two change over as long as both together come nearer home
 const who=[...extras].sort((a,b)=>placeOf(G.clubs[a])[0]-placeOf(G.clubs[b])[0]).slice(0,slots.length),zone=p=>zoneOf(p.g);
 slots.sort((a,b)=>CUP_ZONES[zone(a)][1][0]-CUP_ZONES[zone(b)][1][0]);
 const gap=who.map(i=>CUP_ZONES.map((_,z)=>zoneGap(i,z)));
 for(let again=true,n=0;again&&n<50;n++){again=false;
  for(let a=0;a<who.length;a++)for(let b=0;b<a;b++){const za=zone(slots[a]),zb=zone(slots[b]);
   if(za!==zb&&gap[a][zb]+gap[b][za]<gap[a][za]+gap[b][zb]-1e-9){[slots[a],slots[b]]=[slots[b],slots[a]];again=true;}}}
 // inside one part of the country the newcomers are drawn
 const byZone=CUP_ZONES.map((_,z)=>shuffled(who.filter((_,k)=>zone(slots[k])===z)));
 slots.forEach(p=>p.ids.push(byZone[zone(p)].pop()));
 // the open groups stand behind those of the top part
 return places.filter(p=>p.ids.length>1).map(({g,k,ids})=>({g:g+f.top.length,k,ids}));
}
// after the first qualifying round the second is complete; after the second the winners take their places
function cupQualOn(slot){
 const c=G.cup,key=cupRounds()[slot][1],won=q=>c.games[slot].filter(m=>m.q===q).map(cupWinner);
 if(key==='Q1'){
  const more=c.quals.flatMap((p,q)=>p.ids.length===3?[{...cupTie(p.ids[0],won(q)[0]),q}]:p.ids.length>3?[{...cupTie(...won(q)),q}]:[]);
  c.games[slot+1].push(...more);
  const mine=more.find(m=>m.a===0||m.b===0);
  if(mine)cupTold(mine,slot+1);
  return;
 }
 c.quals.forEach((p,q)=>{
  const g=c.groups[p.g],was=g.ids[p.k],now=won(q)[0];
  p.won=now;
  if(now===was)return;
  g.ids[p.k]=now;if(g.host===was)g.host=now;
  for(const round of c.games)for(const m of round||[])if(m.g===p.g){if(m.a===was)m.a=now;if(m.b===was)m.b=now;if(m.host===was)m.host=now;}
 });
}
function cupTold(mine,k){
 const o=G.clubs[mine.a||mine.b];
 send('match','Český florbal',`Czech Cup draw: ${o.name}`,`Our opponent in the ${cupRounds()[k][0].toLowerCase()} is ${o.name} (${divOf(o.div).name}). The match is on ${dayLong(cupDate(k))}, ${mine.neutral?'in Prostějov':mine.a===0?'at home':'away'}.`,{tab:'Leagues',action:'Open leagues'});
}
function cupTable(g){
 const rows=G.cup.groups[g].ids.map(i=>({i,p:0,w:0,gf:0,ga:0,pts:0}));
 for(const round of G.cup.games)for(const m of round||[]){
  if(m.g!==g||m.x===undefined)continue;
  for(const[id,f,ag]of[[m.a,m.x,m.y],[m.b,m.y,m.x]]){const r=rows.find(r=>r.i===id);r.p++;r.gf+=f;r.ga+=ag;if(f>ag){r.w++;r.pts+=m.ot?2:3;}else if(m.ot)r.pts++;}
 }
 return rows.sort(byPoints);
}
const cupWinner=m=>m.x>m.y?m.a:m.b;
const cupGroup=code=>G.cup.groups.findIndex(g=>g.code===code);
// the club on a place of the bracket
function cupPlace(slot,code){
 if(/^\d+$/.test(code))return cupWinner(G.cup.games[cupSlot(CUP_STEPS[cupStep(slot)-1])][code-1]);
 if(/^\d/.test(code))return cupTable(cupGroup(code.slice(1)))[code[0]-1].i;
 return G.cup.late[code[0]][code[1]];
}
// a round is drawn as soon as everything before it that leads there has been played
const cupReady=slot=>{const n=cupStep(slot);return n===0?G.cup.slot>cupSlot('O6'):n>0&&G.cup.slot>cupSlot(CUP_STEPS[n-1]);};
const cupDraw=slot=>cupIsOld()?cupDrawOld(slot):CUP_BRACKET[cupRounds()[slot][1]].map(([p,q])=>cupTie(cupPlace(slot,p),cupPlace(slot,q)));
function cupDrawOld(slot){
 const c=G.cup,won=()=>c.games[slot-1].map(cupWinner),places=(top,...ranks)=>c.groups.flatMap((g,n)=>!!g.top===top?ranks.map(r=>cupTable(n)[r].i):[]);
 if(slot===3){
  // 32 from the open groups join the seeded clubs; the strongest get a free round so that 40 remain, however many clubs entered
  const field=cupRank([...places(false,0,1),...c.seeded]);return pairUp(field.slice(field.length-2*Math.max(0,field.length-40)));
 }
 if(slot===4){
  const played=c.games[3].flatMap(m=>[m.a,m.b]),byes=[...places(false,0,1),...c.seeded].filter(i=>!played.includes(i));
  return pairUp([...won(),...byes]);
 }
 if(slot===5)return pairUp([...won(),...places(true,2,3)]);
 if(slot===6)return pairUp([...won(),...places(true,1),...c.late]);
 if(slot===7){const first=shuffled(places(true,0)),rest=shuffled(won());return[...first.map((i,k)=>cupTie(i,rest[k])),...pairUp(rest.slice(4))];}
 return pairUp(won());
}
function cupPlay(m,slot,x,y,ot){
 Object.assign(m,{x,y,ot});
 logGame(m.a,m.b,x,y,ot,'Czech Cup · '+cupRounds()[slot][0],cupDate(slot));
}
// the open groups and the 2nd and 3rd rounds are played over 3 × 15 minutes, everything else over 3 × 20
const cupMinutes=(m,slot)=>cupStep(slot)>=2||(m.g!==undefined&&G.cup.groups[m.g].top)?20:15;
const cupRules=(m,slot)=>cupKO(slot)?'cup':G.cup.groups[m.g].top?'cupTop':'cupOpen';
function cupSimulate(m,slot){
 const d=(clubRating(m.a)-clubRating(m.b))/5,len=cupMinutes(m,slot)/20;
 let[x,y]=madeUpScore(d,len);
 const extra=OVERTIME[cupRules(m,slot)].minutes,ot=x===y?extra&&Math.random()<.65?'OT':'SO':false;
 if(ot)Math.random()<.5+d/10?x++:y++;
 cupPlay(m,slot,x,y,ot);
 keepBrief(m.a,[drawMatch(m.a,x-(ot==='SO'&&x>y?1:0)),drawMatch(m.b,y-(ot==='SO'&&y>x?1:0))],cupMinutes(m,slot),extra);
}
// finishes the round in hand and draws the next one
function cupResolve(){
 const c=G.cup,slot=c.slot;
 for(const m of c.games[slot])if(m.x===undefined)cupSimulate(m,slot);
 c.slot++;
 if(cupQual(slot))cupQualOn(slot);
 if(slot===cupFinal()){
  if(!c.games[slot][0])return;
  c.champion=cupWinner(c.games[slot][0]);
  headline('Czech Cup',`${G.clubs[c.champion].name} win the Czech Cup`,`The final in Prostějov finished ${c.games[slot][0].x}:${c.games[slot][0].y}${otMark(otKind(c.games[slot][0].ot))}`,
   [`${G.clubs[c.games[slot][0].a].name} played ${G.clubs[c.games[slot][0].b].name} in the final.`,'The cup holders are the pride of their town tonight.']);
  return;
 }
 for(let k=c.slot;k<=cupFinal();k++){
  if(c.games[k]||!(cupIsOld()?k===c.slot&&k>=3:cupReady(k)))continue;
  c.games[k]=cupDraw(k);
  // the final is on neutral ground
  if(k===cupFinal()&&c.games[k][0])c.games[k][0].neutral=true;
  const mine=c.games[k].find(m=>m.a===0||m.b===0);
  if(mine)cupTold(mine,k);
 }
}
// rounds whose day has gone by are played
function cupCatchUp(){const c=G.cup;while(c&&c.season===G.season&&c.slot<=cupFinal()&&cupDate(c.slot)<today())cupResolve();}
function cupEnsure(){
 // a cup not yet started that still has B teams in it, or the earlier rules, is drawn again
 const fresh=c=>c.slot===0&&c.games[0].every(m=>m.x===undefined),clubs=c=>[...c.groups.flatMap(g=>g.ids),...c.seeded||[],...Object.values(c.late).flat()];
 // the qualifying is added only while its first day is still ahead
 const redraw=c=>fresh(c)&&(c.v!==CUP_V&&(c.v!==2||today()<=cupDate(0,CUP_ALL))||clubs(c).some(i=>isB(G.clubs[i])));
 if(G.cup&&G.cup.season===G.season&&!redraw(G.cup))return;
 initInbox();cupStart();
 // a career already under way has its earlier rounds played at once
 cupCatchUp();
 const late=Object.entries(G.cup.late).find(([,l])=>l.includes(0))?.[0],mine=G.cup.groups.find(g=>g.ids.includes(0)),q=G.cup.quals.find(p=>p.ids.includes(0));
 send('match','Český florbal','The Czech Cup is drawn',`${isB(G.clubs[0])?'B teams may not play in the Czech Cup.':late?`We enter in the ${{b:'2nd round',c:'3rd round',x:'4th round',y:'5th round',z:'round of 16'}[late]}.`:q?`We start in qualifying round ${q.ids.length===2||q.ids.length===3&&q.ids[0]===0?2:1}. We play for a place in open group ${G.cup.groups[q.g].code}.`:mine&&!mine.top?`We start in open group ${mine.code}. The first four go to the 2nd round.`:'We start in the group stage.'} You find the cup under Leagues, above the Superliga.${G.cup.slot?' The rounds before today have already been played.':''}`,{tab:'Leagues',action:'Open leagues'});
 save();
}
// your next cup match, if it is already known
function cupNextOf(i){
 const c=G.cup;if(!c||c.season!==G.season)return null;
 // a place in a group that is still played for in the qualifying is not a fixture yet
 const waits=!!c.quals?.some(p=>p.won===undefined&&p.ids[0]===i);
 for(let slot=c.slot;slot<=cupFinal();slot++){const m=c.games[slot]?.find(m=>(m.a===i||m.b===i)&&m.x===undefined&&!(waits&&m.g!==undefined));if(m)return{m,slot};}
 return null;
}
// an open group is played in the hall of one of its clubs, so there you are at home only as the host
function cupMine(){
 const found=cupNextOf(0);if(!found)return null;
 const{m,slot}=found,hosted=m.host!==undefined,key=cupRounds()[slot][1];
 return{m,slot,date:cupDate(slot),label:cupRounds()[slot][0],opp:m.a||m.b,home:m.neutral?true:hosted?m.host===0:m.a===0,neutral:!!m.neutral,host:hosted?m.host:undefined,time:hosted?CUP_TIMES[key][m.k]:undefined};
}
function cupSettle(next,x,y,ot){
 const{m,slot}=next.cup,home=m.a===0;
 while(G.cup.slot<slot)cupResolve();
 cupPlay(m,slot,home?x:y,home?y:x,ot);
 cupResolve();
}
// green: through for certain. In a group that is a place nobody can take any more: the first four of an open
// group, or the winner of a top part group, who goes straight to the round of 16
function cupThrough(n){
 const rows=cupTable(n),places=G.cup.groups[n].top?1:cupIsOld()?2:4,all=rows.length-1;
 if(rows.every(r=>r.p===all))return new Set(rows.slice(0,places).map(r=>r.i));
 return new Set(rows.filter(r=>r.p&&rows.filter(o=>o!==r&&o.pts+3*(all-o.p)>=r.pts).length<places).map(r=>r.i));
}
// ---- a letter when your club is out of the cup, once a season ----
// what ended it: the match you lost or the place in an open group; nothing while you are still in it
function cupExit(){
 const c=G.cup;if(!c||c.season!==G.season)return null;
 for(let slot=0;slot<c.slot;slot++){
  const m=!cupKO(slot)?null:c.games[slot]?.find(m=>(m.a===0||m.b===0)&&m.x!==undefined);
  if(m&&cupWinner(m)!==0)return{m,slot};
 }
 // the top part sends all its clubs on, so nobody is out after it
 const g=c.groups.findIndex(g=>!g.top&&g.ids.includes(0)),rows=g<0?[]:cupTable(g);
 if(!rows.length||rows.some(r=>r.p<rows.length-1)||cupThrough(g).has(0))return null;
 return{g,place:rows.findIndex(r=>r.i===0)+1,slot:c.games.findLastIndex(l=>l?.some(m=>m.g===g))};
}
function cupFarewell(){
 const c=G.cup,out=!c||c.told?null:cupExit();if(!out)return;
 c.told=true;
 // a career that has been out of it for weeks needs no letter now
 if(today()-cupDate(out.slot)>10*DAY)return;
 const mine=c.games.flat().filter(m=>m&&(m.a===0||m.b===0)&&m.x!==undefined),{m,slot}=out;
 let title='Knocked out of the Czech Cup';
 const text=[];
 if(!m)text.push(`We finished ${out.place}. in open group ${c.groups[out.g].code} of the Czech Cup. Only the first ${cupIsOld()?'two':'four'} go to the 2nd round.`);
 else{
  const[x,y]=m.a===0?[m.x,m.y]:[m.y,m.x],o=G.clubs[m.a||m.b].name,how=otKind(m.ot),last=slot===cupFinal();
  if(last)title='We lost the final of the Czech Cup';
  text.push(last?`${o} beat us in the final in Prostějov ${y}:${x}.`:`${o} knocked us out of the Czech Cup. Round: ${cupRounds()[slot][0]}. Result: ${x}:${y}.`);
  if(how)text.push(how==='OT'?'It was decided in overtime.':'It was decided on penalty shots.');
  if(last)text.push('We finish second in the Czech Cup.');
 }
 text.push(`Our cup matches this season: ${mine.length}, won: ${mine.filter(m=>cupWinner(m)===0).length}.`,'The cup is over for us until next season.');
 // one piece of text for each sentence, which is how they are translated
 send('match','Český florbal',title,text.map(t=>`<span>${t}</span>`).join(' '),{tab:'Leagues',action:'Open leagues'});
}
// a result of the cup opens the statistics of its match, in the tables and in the bracket
const cupGameAt=(m,slot)=>{const label='Czech Cup · '+cupRounds()[slot][0];return(G.clubs[m.a].games||[]).findIndex(g=>g.opp===m.b&&g.label===label&&g.x===m.x&&g.y===m.y);};
const cupScore=(m,slot)=>{if(m.x===undefined)return'–';const at=cupGameAt(m,slot);return scoreButton(m,{me:G.clubs[m.a].name,opp:G.clubs[m.b].name,home:true,game:at<0?'':m.a+'|'+at},true);};
function cupOpener(m){
 if(!m||m.x===undefined)return'';
 const slot=G.cup.games.findIndex(l=>l?.includes(m)),at=cupGameAt(m,slot),data=at<0?`data-nostat="${esc([G.clubs[m.a].name,G.clubs[m.b].name,1,m.x,m.y,otKind(m.ot)].join('|'))}"`:`data-game="${m.a}|${at}"`;
 return`<button class="bopen" ${data} title="Match statistics" aria-label="Match statistics" aria-haspopup="dialog"></button>`;
}
// the matches of a group under its table, day after day
function cupGroupGames(n,name){
 const rows=G.cup.games.flatMap((l,slot)=>(l||[]).filter(m=>m.g===n).map(m=>`<tr class="${m.a===0||m.b===0?'me':''}"><td><small>${dayShort(cupDate(slot))}</small></td><td class="left">${name(m.a)} – ${name(m.b)}</td><td>${cupScore(m,slot)}</td></tr>`));
 return rows.length?`<details class="gmatches" ${G.cup.groups[n].ids.includes(0)?'open':''}><summary>Matches <small>${rows.length}</small></summary><table>${rows.join('')}</table></details>`:'';
}
const cupMark=(through,html,title='Through to the next round')=>through?`<span class="fate up" title="${title}">${html}</span>`:html;
// ---- the cup page ----
let cupShown=null;
// the knockout rounds as a tree, from the chosen round to the final
function cupBracket(from){
 const c=G.cup,size=cupIsOld()?[18,20,14,12,8,4,2,1]:[34,19,14,10,8,4,2,1],cols=[];
 for(let n=from;n<=cupFinal();n++){
  if(cupStep(n)<0||!c.games[n]?.length)continue;
  const games=c.games[n];
  cols.push({title:`${cupRounds()[n][0]} · ${dayShort(cupDate(n))}`,list:games?games.map(m=>({a:m.a,b:m.b,wa:m.x??'',wb:m.y??'',m})):Array(size[cupStep(n)]).fill(null)});
 }
 const kind={green:true,over:s=>s.m.x!==undefined,winner:s=>cupWinner(s.m),name:i=>teamLink(i,i===0?`<b class="mine">${G.clubs[i].name}</b>`:G.clubs[i].name),own:s=>s.a===0||s.b===0,stat:s=>cupOpener(s.m)};
 return drawBracket('',layoutColumns(cols),false,kind).replace('<h3></h3>','');
}
function cupPage(){
 cupEnsure();
 const c=G.cup,now=Math.min(c.slot,cupFinal()),old=cupIsOld(),rounds=cupRounds().map((_,n)=>n).filter(n=>cupKO(n)&&c.games[n]?.length);
 // -1 is the page of the groups, which is also what opens while they are being played
 const stage=cupShown===-1||rounds.includes(cupShown)?cupShown:/^[TOG]/.test(cupRounds()[now][1])?-1:rounds.find(n=>n>=now)??rounds.at(-1)??-1,qual=stage>=0&&cupQual(stage);
 const name=i=>teamLink(i,i===0?`<b class="mine">${G.clubs[i].name}</b>`:G.clubs[i].name);
 // a round appears here once it is known who meets whom in it
 const shown=cupRounds().map((r,i)=>[i,r[0]]).filter(([i])=>rounds.includes(i)),tabs=[...shown.filter(([i])=>cupQual(i)),[-1,'Groups'],...shown.filter(([i])=>!cupQual(i))];
 // a place in an open group that is still being played for in the qualifying
 const open=new Map((c.quals||[]).filter(p=>p.won===undefined).map(p=>[c.groups[p.g].ids[p.k],p]));
 const mine=cupMine();
 const status=c.champion!==null?`Winner: <b>${G.clubs[c.champion].name}</b>`:mine?`Your next cup match: <b>${mine.label}</b> against ${G.clubs[mine.opp].name}, ${dayLong(mine.date)}`
  :cupExit()?'You are out of the cup.':open.has(0)?'You come in for qualifying round 2, against a winner of round 1.':'Waiting for the next draw.';
 let body;
 if(stage===-1){
  const order=c.groups.map((_,n)=>n).sort((a,b)=>c.groups[b].ids.includes(0)-c.groups[a].ids.includes(0)||a-b);
  const passes=k=>old?k<2:k<4;
  body=(old?`<small>Group matches: ${[0,1,2].map(k=>dayShort(cupDate(k))).join(', ')}. Top part: the winners go to the round of 16, second places to the 5th round, the others to the 4th. Open part: the first two go to the 2nd round. Top part matches are 3 × 20 minutes, open part matches 3 × 15.</small>`:`<small>Open part: every group plays in one hall on ${dayShort(cupDate(cupSlot('O1')))} and ${dayShort(cupDate(cupSlot('O4')))}, 3 × 15 minutes. The first four go to the 2nd round, and their place decides where they stand in the bracket. Top part: ${['T1','T2','T3'].map(k=>dayShort(cupDate(cupSlot(k)))).join(', ')}, 3 × 20 minutes.</small>`)+(open.size?`<p><small>Q: this place goes to the winner of the qualifying.</small></p>`:'')+`
  <div class="groups">${order.map(n=>`<div><h3>${c.groups[n].name}</h3>${c.groups[n].host!==undefined?`<small>Host: ${G.clubs[c.groups[n].host].name}</small>`:''}<table><tr><th class="left">Team</th><th>P</th><th>Goals</th><th>Pts</th></tr>${((through)=>cupTable(n).map((r,k)=>`<tr class="${r.i===0?'me':''} ${c.groups[n].top?['up','mid','risk','risk'][k]:passes(k)?'up':''}"><td class="left">${k+1}. ${cupMark(through.has(r.i),name(r.i))}${!c.groups[n].top&&open.has(r.i)?' <small title="Qualifying">Q</small>':''}</td><td>${r.p}</td><td>${r.gf}:${r.ga}</td><td>${r.pts}</td></tr>`).join(''))(cupThrough(n))}</table>${cupGroupGames(n,i=>G.clubs[i].name)}</div>`).join('')}</div>
  <div class="row"><small><i class="key"></i>${old?'Top part 1st: round of 16 · Open part 1st–2nd: 2nd round · ':'Top part 1st: round of 16 · Open part 1st–4th: 2nd round · '}<i class="key mid"></i>Top part 2nd: 5th round · <i class="key risk"></i>Top part 3rd–4th: 4th round</small></div>`;
 }else if(G.cupView==='bracket'&&!qual)body=`<small>The final is played in Prostějov.</small>${cupBracket(stage)}`;
 else{
  const games=c.games[stage];
  const codes=m=>old?'':`<td><small>${qual?c.groups[c.quals[m.q].g].code:games.indexOf(m)+1}</small></td>`;
  const sorted=games&&[...games].sort((a,b)=>(b.a===0||b.b===0)-(a.a===0||a.b===0));
  // only the round on show says who came through it
  const side=(m,i)=>cupMark(m.x!==undefined&&cupWinner(m)===i,name(i),stage===cupFinal()?'Cup winner':undefined);
  body=`<small>${dayLong(cupDate(stage))}${stage===cupFinal()?' · Prostějov':''} · 3 × ${cupStep(stage)>=2?20:15} minutes</small>${qual?`<p><small>The winners of qualifying round 2 play in the open groups. The letter is the group a match is for.</small></p>`:''}${sorted?`<table class="ties">${sorted.map(m=>`<tr class="${m.a===0||m.b===0?'me':''}">${codes(m)}<td class="left">${side(m,m.a)} <small>${divOf(G.clubs[m.a].div).name}</small></td><td>${cupScore(m,stage)}</td><td class="left">${side(m,m.b)} <small>${divOf(G.clubs[m.b].div).name}</small></td></tr>`).join('')}</table>`:''}`;
 }
 return`<div class="row"><button data-leagues="1">All competitions</button></div><div class="card scroll"><h2>Czech Cup ${seasonStartYear()}/${(seasonStartYear()+1)%100} <small>Pohár Českého florbalu</small></h2><p>${status}</p>
 <div class="row chips">${tabs.map(([i,t])=>`<button data-cupstage="${i}" class="${stage===i?'on':''}">${t}</button>`).join('')}</div>${stage>=0&&!qual?`<div class="row">${[['table','Table'],['bracket','Bracket']].map(([v,t])=>`<button data-cupview="${v}" class="${(G.cupView||'table')===v?'on':''}">${t}</button>`).join('')}</div>`:''}${body}</div>`;
}
