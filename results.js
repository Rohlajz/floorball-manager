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
