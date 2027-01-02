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
// Regional and district leagues: 2026/27 tables on ceskyflorbal.cz, read 31 December 2026;
// the last few tables came as screenshots.
 L5A:{'FBC Nýřany':[10,21],'FBC Rokycany':[11,21],'T.J. Sokol Koterov':[10,19],'ATT Gorily Plzeň B':[11,18],'FBŠ Slavia Plzeň B':[10,15],'Florbal Tachov':[11,13],'FbC Plzeň B':[10,10],'SK Jiskra Domažlice':[11,9]},
 L5B:{'Florbal Ústí B':[12,33],'ASK Lovosice - LFP':[10,24],'Florbal BK Real Roudnice':[12,22],'TJ Lokomotiva Louny':[10,22],'FBC Vipers Most':[12,20],'FD Teplice B':[12,16],'GMS Florbal Chomutov B':[10,15],'Sportklub Florbal Most':[10,12],'Florbal Jirkov':[12,12],'FBC DDM Kati Kadaň B':[10,4],'FbC Jazzmani Žatec Legendy':[10,0]},
 L5C:{'FBC Panthers Liberec B':[10,30],'Florbal Jablonec B':[10,20],'SC Podještědí Č. Dub':[10,15],'T.K.S. TJ Turnov B':[10,15],'USK Slavia Liberec':[10,12],'FBK Gladiators Česká Lípa-Mimoň':[10,11],'FBC Liberec B':[10,2]}, // from the user's screenshot
 L5D:{'Florbalová akademie MB':[14,37],'Panthers Praha Boys':[12,30],'Florbal Neratovice':[14,29],'Wizards Praha 10 B':[12,28],'Tatran Střešovice B':[14,24],'FAT PIPE Traverza':[12,23],'ACEMA Sparta Praha B':[12,22],'AMIX Florbal MB U23 B':[12,19],'TJ Sokol Dobříš':[14,12],'SK Alien Nation Černošice':[12,11],'TJ Sokol Královské Vinohrady C':[14,9],'SK Dvojka Praha':[12,6],'SSK Future':[14,2]},
 L5E:{'BA Sokoli Pardubice B':[8,24],'FbK TJ AVJ Svitavy':[8,21],'FBK Kobra Tatran Hostinné':[10,18],'Orel Rtyně v Podkrkonoší B':[10,18],'FbC Sokol Předměřice n/L':[10,17],'Klub SPV Slovan Pardubice':[10,16],'FBŠ Všestary B':[8,12],'Orel Přelouč':[8,9],'TJ Jablonné nad Orlicí':[10,8],'TJ Sokol Dvůr Králové B':[8,4],'FbC Skuteč':[10,3]},
 L5F:{'FBK Abus Gastro Rančířov':[10,25],'Spartak Pelhřimov B':[10,22],'SK Rytíři MB':[10,22],'Snipers Třebíč':[10,21],'ASK Bystřice n.P.':[12,21],'PSKC Okříšky':[10,14],'Andone SK Jihlava':[9,11],'Pacovští Honzíci':[9,11],'Hippos Žďár nad Sázavou B':[12,6],'Florbal Erupting Dragons B':[12,3]},
 L5G:{'1. FbK Tábor':[12,30],'FbC Lišky Písek B':[12,29],'SK Meťák České Budějovice':[12,23],'TJ Sokol Chýnov':[14,22],'FBC Spartak Kaplice':[12,18],'FBC Strakonice B':[12,18],'FBC Došwich Milevsko B':[12,16],'FBC Santos Jiskra Třeboň':[14,15],'FBC Štíři České Budějovice B':[14,13],'Florbal Jindřichův Hradec B':[12,13],'FBC Dynamo Strakonice':[14,13]}, // from the user's screenshot
 L5H:{'TROOPERS C':[8,22],'Hattrick Brno B':[10,18],'VSK VUT Skurut Hai Brno':[8,15],'Hornets Brno B':[7,14],'Aligators Sokol Bučovice B':[9,13],'FBC Sokol Ivanovice na Hané':[10,13],'Bulldogs Brno B':[6,11],'Panthers Otrokovice B':[10,11],'FBC Destila Slavkov':[10,11],'Zlín Lions B':[10,9],'SVČ Luhačovice':[8,7]},
 L5I:{'FA SXMRLD Prostějov':[10,25],'FBC Přerov U23 B':[10,22],'TJ Slovan Havířov':[8,20],'FBC Cannibals Lipník':[8,14],'FbC KOVO KM Frýdek-Místek':[10,14],'SK K2 Prostějov':[10,13],'TJ Sokol Šenov':[8,12],'FBK Jeseník':[10,12],'Saros Olomouc':[8,11],'S.K. P.E.M.A. Opava':[8,4],'Torpedo Havířov B':[10,3]},
 L6A:{'Florbal Sokolov':[10,28],'SPORT CLUB Klatovy':[12,27],'FBC Rokycany B':[10,24],'Florbal Tachov B':[10,20],'ATT Gorily Plzeň C':[10,19],'SK Jiskra Domažlice B':[10,18],'SC Florbal Cheb B':[11,17],'FBŠ Slavia Plzeň Nedělní Řezané':[11,14],'DDM Stod':[12,13],'FBC Nýřany B':[12,13],'T.J. Sokol Sušice':[10,7],'SPORT CLUB Klatovy B':[12,4],'SVKI Plzeň':[12,1]},
 L6B:{'Florbal Jablonec C':[8,21],'FBC Panthers Liberec C':[10,17],'FBC Bestie Česká Lípa C':[8,15],'FBC Šluknovsko Česká Lípa D':[8,13],'Vlci SFbK Frýdlant':[6,12],'SCC Semily':[10,12],'T.K.S. Sokol Koberovy B':[8,11],'USK Slavia Liberec B':[8,10],'FBC Novoborsko Česká Lípa E':[8,6],'SC Podještědí Č. Dub B':[6,3]},
 L6C:{'TJ Lokomotiva Louny B':[12,35],'ASK Lovosice - LFP B':[12,30],'Florbal Děčín B':[12,19],'FD Teplice C':[12,15],'Sportklub Florbal Most B':[12,15],'FBC Vipers Most B':[12,14],'Florbal BK Real Roudnice B':[12,14],'Mocní Tuleni Podbořany B':[12,11],'FbK Prty':[12,9]},
 L6D:{'Prague Tigers':[14,38],'TBC Engineers Horoměřice':[14,28],'FBC Draci Říčany B':[12,26],'Florbal TJ Kobylisy B':[14,25],'ACEMA Sparta Praha C':[12,22],'FBC VHST Kutná Hora B':[14,22],'Tatran Střešovice C':[12,22],'VSK MFF UK Praha':[12,20],'Las Plantas':[14,13],'Lhokamo Praha':[12,12],'FT Sokol Praha-Břevnov':[12,11],'Sokol Benátky n/J':[14,8],'Medojedi Sedlčany':[12,5]},
 L6E:{'Black Angels Benfika':[12,24],'FbC Red Dragons Hořovice':[12,23],'Blue Horses Stochov':[12,23],'Wizards Praha 10 C':[12,19],'Panthers Praha C-POWER':[12,19],'FAT PIPE Traverza B youngstars':[12,19],'IBK Kubánský Klan':[10,17],'FbŠ Florbal Bohemians B':[10,16],'Floorball Club Falcon BU21':[10,16],'FBK Vosy Praha':[12,12],'Kanonýři Kladno B':[10,10],'Lev Lysá':[10,9],'Sokol Rudná B':[10,9]}, // from the user's screenshot
 L6F:{'FbC Sokol Chlumec nad Cidlinou':[8,24],'FBK Jičín B':[10,22],'Florbal Hradec Králové B':[12,22],'TJ Sokol Jaroměř B':[8,20],'Špindl Ubals TJ Spartak Vrchlabí':[8,16],'FBK Draci Hořice':[10,11],'FBC Trutnov Šelma B':[10,9],'Sokol Nová Paka':[10,9],'FBC KAMAT Dobruška B':[10,9],'FbK Kostelec nad Orlicí':[10,2]},
 L6G:{'San Piego Excellent':[10,24],'FbC Titáni USK Pardubice':[10,19],'FBC Letohrad B':[10,16],'1. FBC Polička':[10,16],'HAGA Pardubice B':[10,14],'FTC Vysoké Mýto C':[10,11],'FbK Orlicko-Třebovsko B':[10,11],'FBK Piráti Sokol Chrudim':[10,9]},
 L6H:{'FBC Rytíři':[12,31],'TJ Šumavan Vimperk':[12,31],'FBC Sokol Vodňany':[12,22],'AK-CB Florbal Šindlovy Dvory':[10,22],'FA České Budějovice B':[12,22],'1. FbK Tábor B':[10,19],'FBC Došwich Milevsko C':[14,16],'FA České Budějovice C':[10,15],'FBC Štíři České Budějovice C':[10,13],'FBC Spartak Kaplice B':[10,9],'T.J. Sokol Lišov':[14,9],'Banes Florbal Soběslav B':[10,9],'TJ Netolice 1892 Rafani':[10,1]},
 L6I:{'Florbal Telč':[12,27],'ASK Bystřice n.P. B':[12,22],'SK Juvenis Přibyslav':[12,21],'TJ Centropen Dačice B':[11,20],'Snipers Třebíč B':[12,14],'Sklo Bohemia Světlá n/S':[12,13],'FBC Salamandra':[11,12],'Orel Kněžice':[12,12]},
 L6J:{'K1 Florbal Židenice Galaxy':[12,35],'Shooters Beta Brno':[12,25],'Orel Dolní Bojanovice + Břeclav':[12,24],'Hornets Brno C':[10,18],'Florbal Kuřim':[10,18],'FbC Panthers Pohořelice':[12,14],'TROOPERS Delta':[10,13],'Aligators F.A.T.R. Dubňany C':[10,12],'Sokol Brno I Gullivers B':[10,12],'TJ Sokol Letovice':[12,9],'VSK VUT Brno - SHM Újezd u Brna B':[10,0]},
 L6K:{'FBK Spartak Hluk B':[10,29],'Zlín Lions C':[8,21],'Florbal Holešov':[10,19],'SFK Kozel Počenice':[10,17],'FBK URUZ Valašské Meziříčí':[10,15],'FBK Spartak Hluk U23 C':[12,12],'FbC Orel Uherský Brod':[8,9],'SFK Kozel Počenice B':[10,9],'FBC Slovácko':[10,7],'FBC Slušovice':[8,6]},
 L6L:{'Paskov Saurians':[10,19],'FBC Letka B':[10,19],'FBC Vikings Kopřivnice B':[8,17],'FurtFit FBC Pirates Ostrava':[8,16],'FBC Intevo Třinec B':[6,15],'1. FBK Eagles Orlová B':[8,14],'1. FBK Sršni Rožnov B':[8,12],'FBC Tigers Poruba':[6,11],'FBC Bazinga Ostrava':[10,8],'SK Domaslavice':[8,3],'TJ Slovan Havířov B':[8,1]},
 L6M:{'Asper Šumperk B':[10,23],'FBC Mohelnice B':[8,20],'FBC TJ Tatran Litovel':[10,18],'FBC Droždín':[10,16],'FA SXMRLD Prostějov B':[8,12],'FBS Olomouc B':[8,11],'SK K2 Dim Mak Prostějov B':[8,11],'FBC Hranice B':[8,10],'FBC Playmakers Prostějov':[10,10],'FBC Falcons Šternberk B':[10,4]},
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
// 2025/26, [league level then, games, points]. Národní east: the final table on a club website. National
// west: only the final order is known (Czech Wikipedia), so each place takes the points of the same place
// in the east. Clubs relegated from the 1. liga: ceskyflorbal.cz.
const PREV=Object.fromEntries([
 ...['Zlín Lions','Florbal Primátor Náchod','FBC Intevo Třinec','TROOPERS','Spartak Pelhřimov','FBC Přerov','Florbal Litomyšl','Hornets Brno','FBC Letka','TJ Sokol Jaroměř','Z.F.K. Petrovice','FBK Atlas Blansko',
  'Wizards Praha 10','BLACK ANGELS','Panthers Praha','FBC Draci Říčany','Florbal Děčín','FBC VHST Kutná Hora','ATT Gorily Plzeň','Floorball Club Falcon','Florbal TJ Kobylisy','FAT PIPE Start98','T.B.C. Králův Dvůr','FBC Štíři České Budějovice']
  .map((name,i)=>[name,[3,22,[59,52,49,39,36,32,29,28,27,19,17,9][i%12]]]),
 ['Sokol Brno I Gullivers',[2,26,29]],['GMS Florbal Chomutov',[2,26,24]],['FbC Lišky Písek',[2,26,21]]]);
// points per game, this season counting for 60%, turned into an average player rating
function resultLevel(name,div){
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),ppg=([games,points])=>points/games;
 if(div==='L1'){
  const r=has(RESULTS,name)&&RESULTS[name];if(!r)return null;
  const last=r.last?ppg(r.last):name==='Bulldogs Brno'?58/26-1.2:null; // champions of the 1. liga
  return Math.round((last===null?ppg(r.now):.4*last+.6*ppg(r.now))/3*22+62);
 }
 if(!NOW[div]||!has(NOW[div],name))return null;
 const now=ppg(NOW[div][name]),tier=divOf(div).tier,prev=has(PREV,name)&&PREV[name];
 const last=div==='L2'&&has(LAST2,name)?LAST2[name]:prev?prev[2]/prev[1]+1.2*(tier-prev[0]):null;
 return Math.round(LEVEL[divOf(div).tier]+((last===null?now:.4*last+.6*now)-1.5)*7);
}
// moves each squad so that its average rating matches the club's results
function applyResults(only){
 G.byResults=3;
 G.clubs.forEach((c,i)=>{
  if(only&&(!i||myResIds().includes(i)||!only.includes(divOf(c.div).tier)&&!only.includes(c.div)))return;
  const level=c.own?null:resultLevel(c.name,c.div);if(level===null)return;
  if(i||fixedStart){c.level=level;c.form=level-LEVEL[divOf(c.div).tier];}
  // Superliga squads are real people; lower leagues are made-up players
  const list=c.div==='L1'?ratedPlayers(c,i):i?c.players:G.squad;if(!list||!list.length)return;
  const core=!i&&fixedStart&&c.div!=='L1'?list.slice(0,G.core):list;
  const by=level-Math.round(core.reduce((s,p)=>s+rating(p),0)/core.length);
  if(by)for(const p of list){const want=Math.max(30,Math.min(95,rating(p)+by));setRating(p,want,Math.min(95,p.pot+by));}
 });
}

// ---- goals and assists of every player in the leagues (regular season and play-off) ----
const playersOf=i=>i?G.clubs[i].players||[]:G.squad;
function seasonLine(p){
 if(p.ls?.season!==G.season)p.ls={season:G.season,g:0,a:0,gp:0,pim:0};
 return p.ls;
}
// Computer teams give their second goalkeeper a match now and then in the regular season, the more often the less he is
// behind the first. The club and the round decide it, so that the same man stands in goal before, during and after a match
function keeperTurn(i,list){
 const[a,b]=[list[GK1],list[GK1+1]];if(!a||!b||G.po)return list;
 const gap=rating(a)-rating(b),share=gap<3?36:gap<6?26:gap<10?17:10;
 if(nameHash(`gk|${G.clubs[i].name}|${G.season}|${G.round}`)%100>=share)return list;
 const out=[...list];out[GK1]=b;out[GK1+1]=a;return out;
}
// the fifteen skaters and the goalkeeper who take part, as in a match that is played out
const turnout=i=>(resKind(i)?matchLineup(resKind(i)):i?keeperTurn(i,buildLines(clubFit(i))):starters()).slice(0,GK1+1).filter(Boolean);
function draw(pool,weight){
 let r=Math.random()*pool.reduce((s,p)=>s+weight(p),0);
 return pool.find(p=>(r-=weight(p))<=0)||pool.at(-1);
}
// p.ls is this season, for the statistics table. p.cr keeps every season for the player card, as
// [season, team, matches, goals, assists, penalty minutes]; your first team's matches are in p.log
// (a ninth entry, 1, marks a row of the play-offs, which are counted on their own)
let creditPo=false;
function careerRow(p,team){
 const rows=p.cr||(p.cr=[]);
 let r=rows.find(r=>r[0]===G.season&&r[1]===team&&!!r[8]===creditPo);
 if(!r){r=[G.season,team,0,0,0,0];if(creditPo)r[8]=1;rows.push(r);}
 return r;
}
// (a goalkeeper's row goes on with the shots he saved and the goals he let in)
const CR_AT={gp:2,g:3,a:4,pim:5,sv:6,ga:7};
function addLine(p,key,n,i){const all=seasonLine(p),s=creditPo?all.po||(all.po={g:0,a:0,gp:0,pim:0}):all;s[key]=(s[key]||0)+n;if(i){const r=careerRow(p,G.clubs[i].name),k=CR_AT[key];r[k]=(r[k]||0)+n;}}
// the goalkeeper's evening. In his club's row of the season both figures begin together, so that a row from
// before they were counted is told apart
function creditKeeper(k,saves,against,i){
 if(!k||!k.gk)return;
 addLine(k,'sv',saves,i);addLine(k,'ga',against,i);
}
// saves that fit a result that was only worked out, as in the figures of such a match (kept.js)
const madeUpSaves=(goals,against,part=1)=>Math.max(2,Math.round((12.2+bell()*6-(goals-against)*.6)*part));
// a career saved before the cards kept every season: take over what is counted this season
function startCareerRows(){
 if(G.crows)return;G.crows=1;
 if(G.stats>=2)G.clubs.forEach((c,i)=>{if(i)for(const p of playersOf(i)){const s=p.ls;if(s?.season===G.season&&s.gp>0)p.cr=[[G.season,c.name,s.gp,s.g,s.a,s.pim||0]];}});
}
// penalties of a game that is not played out: a few, more for the less disciplined; [player, minutes]
const drawPenalties=list=>list.length?Array.from({length:poisson(2)},()=>[draw(list,p=>(110-(p.dis??60))**2*(p.gk?.1:1)),Math.random()<.08?4:2]):[];
// its goals: forwards and good shooters score most, good passers set them up; [scorer, the one who passed]
function drawGoals(list,count){
 const out=list.filter(p=>!p.gk),lineShare=p=>1.3-Math.floor(Math.max(0,list.indexOf(p))/5)*.25;
 return out.length<2?[]:Array.from({length:count},()=>{
  const scorer=draw(out,p=>(p.sho/50)**3*(forward(p)?1.6:.7)*lineShare(p));
  return[scorer,Math.random()<.72?draw(out.filter(p=>p!==scorer),p=>(p.pas/50)**3*lineShare(p)):null];
 });
}
// who was on the floor, and the penalties
function creditTurnout(i,list=turnout(i)){
 if(!list.length)return[];
 G.stats=2;list.forEach(p=>addLine(p,'gp',1,i));
 const fouls=drawPenalties(list);for(const[p,min]of fouls)addLine(p,'pim',min,i);
 return fouls;
}
function creditGoals(i,count,list=turnout(i)){
 const goals=drawGoals(list,count);
 for(const[p,helper]of goals){addLine(p,'g',1,i);if(helper)addLine(helper,'a',1,i);}
 return goals;
}
function creditGame(i,goals,against){
 const list=turnout(i),fouls=creditTurnout(i,list),out={fouls,goals:creditGoals(i,goals,list)};
 if(against!==undefined&&list.length)creditKeeper(list.find(p=>p.gk),madeUpSaves(goals,against,leagueMinutes(tierOf(i))/20),against,i);
 if(resKind(i))sidePlayed(resKind(i));return out;
}
// a reserve match that was played out counts as it went: t is the side club i had in it
function creditKept(i,t,st){
 const list=turnout(i),by=new Map([...playersOf(i),...list].map(p=>[tagName(p),p]));
 G.stats=2;list.forEach(p=>addLine(p,'gp',1,i));
 for(const[side,what,name,,helper,,og]of st.e){
  const p=by.get(name),q=helper&&by.get(helper);if(side!==t||og)continue;
  if(p)addLine(p,what==='G'?'g':'pim',what==='G'?1:what==='D'?4:2,i);
  if(q)addLine(q,'a',1,i);
 }
 creditKeeper(list.find(p=>p.gk),openFigures(st.f).saves[t],st.s[1-t]-(st.w&&st.s[1-t]>st.s[t]?1:0),i);
 if(resKind(i))sidePlayed(resKind(i));
}
// your own match is played out, so both sides' goals and penalties are the ones seen on the floor
function creditMatch(opp,mine){
 const theirs=turnout(opp),let_in=t=>score[1-t]-(shootout&&score[1-t]>score[t]?1:0);
 G.stats=2;mine.forEach(p=>p&&addLine(p,'gp',1,0));theirs.forEach(p=>addLine(p,'gp',1,opp));
 creditKeeper(mine.find(p=>p&&p.gk),tally.saves[0],let_in(0),0);creditKeeper(theirs.find(p=>p.gk),tally.saves[1],let_in(1),opp);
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
  const games=(c.games||[]).filter(g=>!(g.label||'').startsWith('Czech Cup')).length;
  for(let n=0;n<games;n++)creditTurnout(i);
  if(games)creditGoals(i,c.gf||0);
 });
 for(const p of G.squad)for(const r of p.log||[])if(r.season===G.season&&r.phase!=='Cup'){addLine(p,'gp',r.z);addLine(p,'g',r.b||0);addLine(p,'a',r.a||0);addLine(p,'pim',r.tm||0);}
}
let statSort='pts',statKind='skaters',statSortGk='pct',statPhase='season';
// What everybody has done this season in the teams of one league, the regular season and the play-offs apart. A man who
// has changed clubs counts in each league with what he did there. His card has a row for every team; the matches for
// your first team have none: they are what is left of his season when the rows are taken away
function leagueLines(d,gk){
 const at=new Map(members(d.id).map(i=>[G.clubs[i].name,i])),po=statPhase==='po',mine=new Set(ownPlayers()),out=[];
 const KEYS=['gp','g','a','pim','sv','ga'],none=()=>({gp:0,g:0,a:0,pim:0,sv:0,ga:0});
 const look=(p,i)=>{
  if(!p.gk===gk||p.ls?.season!==G.season)return;
  const all=po?p.ls.po:p.ls;if(!all?.gp)return;
  const line={i:-1,p,...none()},rest={...none(),...all},rows=p.cr?.filter(r=>r[0]===G.season&&!!r[8]===po);
  for(const r of rows||[]){
   const k=at.get(r[1]);if(k!==undefined)line.i=k;
   for(const key of KEYS){const n=r[CR_AT[key]]||0;rest[key]-=n;if(k!==undefined)line[key]+=n;}
  }
  // (in a very long career the rows of other clubs' players may have been cleared away: then it was for his club)
  const own=rows||mine.has(p)?0:i;
  if(rest.gp>0&&at.get(G.clubs[own]?.name)===own){if(line.i<0||own===i)line.i=own;for(const key of KEYS)line[key]+=rest[key];}
  if(line.gp>0)out.push(line);
 };
 G.squad.forEach(p=>look(p,0));
 G.clubs.forEach((c,i)=>{if(i)(c.players||[]).forEach(p=>look(p,i));(c.youth||[]).forEach(p=>look(p,i));});
 for(const p of[...G.market||[],...(G.loanedOut||[]).map(l=>l.p)])look(p,-1);
 return out;
}
const statPhases=d=>{if(!hasBracket(d)){statPhase='season';return'';}return`<div class="row">${[['season','Regular season'],['po','Play-offs']].map(([v,t])=>`<button data-lphase="${v}" class="${statPhase===v?'on':''}" aria-pressed="${statPhase===v}">${t}</button>`).join('')}</div>`;};
const statNone=()=>statPhase==='po'&&!G.po?'<p>The play-offs have not started.</p>':'<p>No matches played yet.</p>';
const statKinds=()=>`<div class="row">${[['skaters','Field players'],['gk','Goalkeepers']].map(([v,t])=>`<button data-lkind="${v}" class="${statKind===v?'on':''}" aria-pressed="${statKind===v}">${t}</button>`).join('')}</div>`;
// the goalkeepers of a league: matches, shots saved, goals conceded and the share of shots saved
function keeperTable(d){
 const phases=statPhases(d);
 const pct=r=>r.sv+r.ga?r.sv/(r.sv+r.ga):-1,value={pct,sv:r=>r.sv,ga:r=>-r.ga,gp:r=>r.gp};
 const rows=leagueLines(d,true);
 rows.sort((x,y)=>value[statSortGk](y)-value[statSortGk](x)||pct(y)-pct(x)||y.gp-x.gp||x.p.name.localeCompare(y.p.name,'cs'));
 const head=(k,label,title)=>`<th title="${title}" aria-sort="${statSortGk===k?k==='ga'?'ascending':'descending':'none'}"><button class="sorthead${statSortGk===k?' on':''}" data-lsortgk="${k}">${label}${statSortGk===k?k==='ga'?' ↑':' ↓':''}</button></th>`;
 return`<div class="card scroll"><h2>${d.name}: goalkeeper statistics</h2>${phases}${statKinds()}<small><span>Every goalkeeper with at least one match in this league.</span> <span>GP matches, SV shots saved, GA goals conceded, SV% share of shots saved. Press a heading to sort.</span></small>
 ${rows.length?`<table class="stats"><tr><th>#</th><th class="left">Player</th>${head('gp','GP','Matches played')}${head('sv','SV','Shots saved')}${head('ga','GA','Goals conceded')}${head('pct','SV%','Save percentage')}</tr>${rows.map((r,n)=>`<tr class="${r.i?'':'me'}"><td>${n+1}.</td><td class="left"><span class="who"><span title="${G.clubs[r.i].name}">${crest(G.clubs[r.i].name,16)}</span> <button class="name" data-card="${r.p.id}">${r.p.name}</button></span></td><td>${r.gp}</td><td>${r.sv}</td><td>${r.ga}</td><td><b>${savePct(r.sv,r.ga)}</b></td></tr>`).join('')}</table>`:statNone()}</div>`;
}
function statsTable(d){
 if(statKind==='gk')return keeperTable(d);
 const phases=statPhases(d);
 const value={pts:r=>r.g+r.a,g:r=>r.g,a:r=>r.a,gp:r=>r.gp,pim:r=>r.pim};
 const rows=leagueLines(d,false);
 rows.sort((x,y)=>value[statSort](y)-value[statSort](x)||value.pts(y)-value.pts(x)||y.g-x.g||x.p.name.localeCompare(y.p.name,'cs'));
// the first hundred, by whichever column is sorted on
 rows.splice(100);
 const head=(k,label,title)=>`<th title="${title}" aria-sort="${statSort===k?'descending':'none'}"><button class="sorthead${statSort===k?' on':''}" data-lsort="${k}">${label}${statSort===k?' ↓':''}</button></th>`;
 return`<div class="card scroll"><h2>${d.name}: player statistics</h2>${phases}${statKinds()}<small>The top 100 players. GP matches, G goals, A assists, PTS points, PIM penalty minutes. Press a heading to sort.</small>
 ${rows.length?`<table class="stats"><tr><th>#</th><th class="left">Player</th>${head('gp','GP','Matches played')}${head('g','G','Goals')}${head('a','A','Assists')}${head('pts','PTS','Points')}${head('pim','PIM','Penalty minutes')}</tr>${rows.map((r,n)=>`<tr class="${r.i?'':'me'}"><td>${n+1}.</td><td class="left"><span class="who"><span title="${G.clubs[r.i].name}">${crest(G.clubs[r.i].name,16)}</span> <button class="name" data-card="${r.p.id}">${r.p.name}</button></span></td><td>${r.gp}</td><td>${r.g}</td><td>${r.a}</td><td><b>${r.g+r.a}</b></td><td>${r.pim}</td></tr>`).join('')}</table>`:statNone()}</div>`;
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
