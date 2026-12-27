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
 if(!i){const a=(G.results||[]).filter(r=>r.home&&r.att!=null&&!r.neutral);return a.length?Math.round(a.reduce((s,r)=>s+r.att,0)/a.length):null;}
 const c=G.clubs[i],r=roundsIn(divOf(c.div));
 if(!c.p&&!(c.games||[]).some(m=>m.home))return null;
 const form=c.p?.8+.4*(c.w+c.ow)/c.p:1;
 return Math.round(Math.min(clubCapacity(i),clubCapacity(i)*.62*form,HALL_SIZE[divOf(c.div).tier]*.8*form));
}
