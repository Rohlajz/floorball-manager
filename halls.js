// Home halls of the real clubs, as listed for their matches on ceskyflorbal.cz (2026/27; where a club
// uses two halls, one of them). Capacities are only filled in where one was found (Český florbal hall
// and club pages, Wikipedia and sports sites, December 2026); the other halls get a game estimate.
const HALL_LIST=`Tatran Střešovice|Sportovní centrum Řepy|500;1. SC Vítkovice|SC Dubina Ostrava|850;Florbal MB|AMIX Aréna|900;FAT PIPE Florbal Chodov|SH Jižní Město|310;ACEMA Sparta Praha|UNYP Arena|1250;FBC Liberec|SH Dukla Liberec|1200;Bulldogs Brno|Starez Aréna Vodova, Hala 2|1000;BA Sokoli Pardubice|SH Dašická Pardubice|585;FBC Česká Lípa|SH Česká Lípa|450;FBC Ostrava|ČPP Aréna Ostrava|500;Kanonýři Kladno|SH BIOS Kladno|600;Florbal Ústí|SC Sluneta Ústí nad Labem|1600;Florbal Vary Bohemians|Mattoni Arena, ball sports hall|800;Hattrick Brno|Starez Aréna Vodova, Hala 2|1000
TJ Sokol Královské Vinohrady|TJ Sokol Vinohrady|606;FBŠ Slavia Plzeň|Slavia VŠ Plzeň;ASK Orka Stará Boleslav|SH ZŠ Palachova Brandýs n. L.;Torpedo Havířov|MSH Havířov;FBC Vikings Kopřivnice|SH VOŠ SOŠ SOU Kopřivnice;Wizards Praha 10|SH ZŠ Kunratice|150;BUTCHIS|SH VŠE|170;Zlín Lions|SH SPŠ Zlín;FBS Olomouc|SH Čajkaréna Olomouc|220;BLACK ANGELS|SH Kbely|320;Asper Šumperk|SH Gymnázium Šumperk;Florbal Respect Hradec Králové|GAPA Arena (SH Třebeš);Panthers Otrokovice|SH Štěrkoviště Otrokovice;TJ Znojmo|SH TJ Znojmo
Florbal TJ Kobylisy|SH TJ Kobylisy|180;Florbal Děčín|SH Krupka;GMS Florbal Chomutov|Městská SH Chomutov|1700;FAT PIPE Start98|SH Jižní Město|310;Panthers Praha|ZŠ Rudná;FBC VHST Kutná Hora|SH Kutná Hora Klimeška|552;FbC Lišky Písek|SH Písek - oblouková;FBC Draci Říčany|Tělocvična Gymnázia Říčany;Floorball Club Falcon|ZŠ Palachova Brandýs n. L.;Kralupy Wolves|SH Kralupy nad Vltavou;FBC Došwich Milevsko|SH Milevsko;ATT Gorily Plzeň|SH města Plzně Krašovská
Sokol Brno I Gullivers|VUT CESA Brno;FBC Přerov|SH SK Start Přerov;Florbal Primátor Náchod|SH TJ Náchod;Spartak Pelhřimov|SH ZŠ Osvobození Pelhřimov;FTC Vysoké Mýto|SH Domova mládeže Vysoké Mýto;FBC Intevo Třinec|SH Stars Třinec;TROOPERS|SH Moravany u Brna;Florbal Litomyšl|MSH Litomyšl;FBC Letka|SH ZŠ Kobeřice;Hornets Brno|SH Tatran Bohunice;1. FBK Eagles Orlová|SH Gymnázium Orlová;FBK Spartak Hluk|SH Spartak Hluk
SK Slavia Praha Florbal|Bublina Arena;FbC Barracudas Slaný|SH Slaný - Háje;SK Bivoj Litvínov|SH SPORTaS u Koldomu Litvínov;FBC DDM Kati Kadaň|SH Kadaň;SC Florbal Cheb|Lokomotiva D-Produkt Aréna;FD Teplice|Městská SH Teplice;FBC Panthers Liberec|Hala míčových sportů Liberec|100;Florbal Jablonec|MSH Jablonec n. N.;T.K.S. Sokol Koberovy|SC Železný Brod;Mocní Tuleni Podbořany|SH Podbořany;T.K.S. TJ Turnov|SH TJ Turnov;FBC Česká Lípa B|SH Česká Lípa|450
Florbal Jindřichův Hradec|SH Jindřichův Hradec;FbC Plzeň|MSH Plzeň (Lokomotiva);FbŠ Florbal Bohemians|Marsch Arena;FBC Štíři České Budějovice|SH České Budějovice;FBC Strakonice|SH Strakonice;Sokol Rudná|SH ZŠ Rudná;SK Florbal Benešov|ZŠ Jiráskova Benešov;Banes Florbal Soběslav|SH TJ Spartak Soběslav;Olymp Florbal|SH Zelený Pruh;T.B.C. Králův Dvůr|SH Králův Dvůr;TJ Centropen Dačice|SH SŠTO Dačice;FA České Budějovice|TJ Lokomotiva České Budějovice
IBK Holice|Tréninkové centrum Sokoli Pardubice;Orel Rtyně v Podkrkonoší|SH Orlovna Rtyně v Podkrkonoší;FBŠ Všestary|SH Předměřice n. L.;HAGA Pardubice|HAGA Aréna;FBC Trutnov Šelma|SH Gymnázium Trutnov;TJ Sokol Dvůr Králové|SH ZŠ Strž Dvůr Králové n. L.;FBC Pitbulls Kolín|Hala Borky;Florbal Primátor Náchod B|SH TJ Náchod;FBK Jičín|Sportovní areál Jičín;TJ Sokol Jaroměř|ASVA Jaroměř;TJ Sokol Královské Vinohrady B|TJ Sokol Vinohrady|606;FBC KAMAT Dobruška|SH Pulická Dobruška
FBC Mohelnice|MSH Mlýnská Mohelnice;Aligators Klobouky|SH Blučina;Florbal Erupting Dragons|SH TJ Jiskra Havlíčkův Brod;FbK Orlicko-Třebovsko|SH Skalka Česká Třebová;TROOPERS B|SH Moravany u Brna;FBC Letohrad|SH Letohrad;FBC Gepardi Brno|SH Újezd u Brna;Tigers Hodonín|SH TEZA Hodonín;Hippos Žďár nad Sázavou|SH Na Bouchalkách Žďár nad Sázavou;FBK Atlas Blansko|TJ ČKD Blansko;TJ Hodonice|SH Hodonice;Florbal Litomyšl B|MSH Litomyšl
MVIL Ostrava|Sportovní hala Krásné Pole;FbK Horní Suchá|SH Horní Suchá;Z.F.K. Petrovice|SH ZŠ a MŠ Petrovice u Karviné;FBC Spartak Bílovec|SH ZŠ Komenského Bílovec;Kayaku Florbal Vsetín|SH Na Lapači Vsetín;Warriors Nový Jičín|ABC Nový Jičín;FBC Šternberk|Medvěd Aréna Moravský Beroun;FBC AGA24 Český Těšín|SH Svojsíkova Český Těšín;FBC ORCA Krnov|SH ZŠ Krnov;1. FBK Sršni Rožnov|SH SŠIEŘ Rožnov p. R.;FBC Hranice|SC Naparia Hranice;FBC ZŠ Uničov|SH Gymnázium Uničov`;
const REAL_HALLS=Object.fromEntries(HALL_LIST.split(/[;\n]/).map(x=>{const[club,hall,cap]=x.split('|');return[club,[hall,cap?+cap:0]];}));
const realHall=name=>Object.prototype.hasOwnProperty.call(REAL_HALLS,name)?REAL_HALLS[name]:null;
// a real club you lead starts with at least the places its real hall has
function addRealSeats(){
 if(G.realSeats===2)return;G.realSeats=2;
 const c=G.clubs[0],h=!c.own&&realHall(c.name);
 if(h&&h[1]&&capacity()<h[1])G.seats.seated+=h[1]-capacity();
}
// average home attendance of the real clubs: Český florbal team statistics, season 2026/27 up to 27 December 2026
const CROWD_LIST='Tatran Střešovice=235,1. SC Vítkovice=260,Florbal MB=453,FAT PIPE Florbal Chodov=208,ACEMA Sparta Praha=366,FBC Liberec=181,Bulldogs Brno=268,BA Sokoli Pardubice=593,FBC Česká Lípa=366,FBC Ostrava=178,Kanonýři Kladno=309,Florbal Ústí=331,Florbal Vary Bohemians=367,Hattrick Brno=214,TJ Sokol Královské Vinohrady=95,FBŠ Slavia Plzeň=132,ASK Orka Stará Boleslav=85,Torpedo Havířov=160,FBC Vikings Kopřivnice=117,Wizards Praha 10=67,BUTCHIS=108,Zlín Lions=182,FBS Olomouc=105,BLACK ANGELS=142,Asper Šumperk=147,Florbal Respect Hradec Králové=101,Panthers Otrokovice=185,TJ Znojmo=119,Florbal TJ Kobylisy=78,Florbal Děčín=68,GMS Florbal Chomutov=166,FAT PIPE Start98=81,Panthers Praha=48,FBC VHST Kutná Hora=162,FbC Lišky Písek=134,FBC Draci Říčany=122,Floorball Club Falcon=89,Kralupy Wolves=86,FBC Došwich Milevsko=165,ATT Gorily Plzeň=132,Sokol Brno I Gullivers=68,FBC Přerov=87,Florbal Primátor Náchod=75,Spartak Pelhřimov=195,FTC Vysoké Mýto=189,FBC Intevo Třinec=164,TROOPERS=117,Florbal Litomyšl=154,FBC Letka=64,Hornets Brno=95,1. FBK Eagles Orlová=111,FBK Spartak Hluk=131,SK Slavia Praha Florbal=42,FbC Barracudas Slaný=108,SK Bivoj Litvínov=40,FBC DDM Kati Kadaň=202,SC Florbal Cheb=237,FD Teplice=156,FBC Panthers Liberec=35,Florbal Jablonec=121,T.K.S. Sokol Koberovy=36,Mocní Tuleni Podbořany=113,T.K.S. TJ Turnov=56,FBC Česká Lípa B=51,Florbal Jindřichův Hradec=215,FbC Plzeň=76,FbŠ Florbal Bohemians=12,FBC Štíři České Budějovice=107,FBC Strakonice=76,Sokol Rudná=82,SK Florbal Benešov=47,Banes Florbal Soběslav=73,Olymp Florbal=30,T.B.C. Králův Dvůr=67,TJ Centropen Dačice=136,FA České Budějovice=77,IBK Holice=69,Orel Rtyně v Podkrkonoší=94,FBŠ Všestary=90,HAGA Pardubice=86,FBC Trutnov Šelma=96,TJ Sokol Dvůr Králové=154,FBC Pitbulls Kolín=100,Florbal Primátor Náchod B=40,FBK Jičín=141,TJ Sokol Jaroměř=55,TJ Sokol Královské Vinohrady B=17,FBC KAMAT Dobruška=93,FBC Mohelnice=62,Aligators Klobouky=42,Florbal Erupting Dragons=195,FbK Orlicko-Třebovsko=104,TROOPERS B=66,FBC Letohrad=79,FBC Gepardi Brno=64,Tigers Hodonín=216,Hippos Žďár nad Sázavou=120,FBK Atlas Blansko=54,TJ Hodonice=27,Florbal Litomyšl B=79,MVIL Ostrava=61,FbK Horní Suchá=57,Z.F.K. Petrovice=31,FBC Spartak Bílovec=108,Kayaku Florbal Vsetín=76,Warriors Nový Jičín=93,FBC Šternberk=25,FBC AGA24 Český Těšín=58,FBC ORCA Krnov=40,1. FBK Sršni Rožnov=81,FBC Hranice=56,FBC ZŠ Uničov=55';
const REAL_CROWDS=Object.fromEntries(CROWD_LIST.split(',').map(x=>{const[n,v]=x.split('=');return[n,+v];}));
const realCrowd=c=>!c.own&&Object.prototype.hasOwnProperty.call(REAL_CROWDS,c.name)?REAL_CROWDS[c.name]:0;
// what a club without a published figure draws, by league level
const TIER_CROWD={1:310,2:125,3:115,4:85};
// the league each figure was recorded in (the list runs Superliga, 1. liga, Národní liga, Divize)
const CROWD_NAMES=Object.keys(REAL_CROWDS),crowdTier=name=>{const k=CROWD_NAMES.indexOf(name);return k<14?1:k<28?2:k<52?3:4;};
// a club that goes up or down draws more or fewer people than it did in its real league
const crowdBase=c=>{const tier=divOf(c.div).tier,r=realCrowd(c);return r?r*TIER_CROWD[tier]/TIER_CROWD[crowdTier(c.name)]:TIER_CROWD[tier];};
const HALL_SIZE={1:1500,2:900,3:550,4:350};
function hallName(i){
 const c=G.clubs[i];
 if(realHall(c.name))return realHall(c.name)[0];
 const town=(TEAMS[c.name]||c).town;
 return'Sports hall '+(town||c.name);
}
// your own hall is the one you build; the others grow with league and strength
function clubCapacity(i){
 if(!i)return capacity();
 const c=G.clubs[i],tier=divOf(c.div).tier;
 const h=realHall(c.name);if(h&&h[1])return h[1];
 return Math.round(HALL_SIZE[tier]*(1+((c.level||LEVEL[tier])-LEVEL[tier])/40)/10)*10;
}
// average home crowd so far, or null before the first home game
function clubCrowd(i){
 const c=G.clubs[i];
 if(!i){const a=(G.results||[]).filter(r=>r.home&&r.att!=null&&!r.neutral);return a.length?Math.round(a.reduce((s,r)=>s+r.att,0)/a.length):realCrowd(c)||null;}
 const form=c.p?.8+.4*(c.w+c.ow)/c.p:1;
 return Math.round(Math.min(clubCapacity(i),crowdBase(c)*form));
}
// true while the figure on show is still the real one, with no game of this career behind it
const crowdIsReal=i=>{const c=G.clubs[i];return!!realCrowd(c)&&divOf(c.div).tier===crowdTier(c.name)&&(i?!c.p:!(G.results||[]).some(r=>r.home&&r.att!=null&&!r.neutral));};
