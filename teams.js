// real 2026/27 team names from ceskyflorbal.cz, with town, region and (where checked) founding year
const COUNTRY='Czech Republic';
const REG={PHA:'Prague',STC:'Central Bohemia',JHC:'South Bohemia',PLK:'Plzeň',KVK:'Karlovy Vary',ULK:'Ústí nad Labem',LBK:'Liberec',HKK:'Hradec Králové',PAK:'Pardubice',VYS:'Vysočina',JHM:'South Moravia',OLK:'Olomouc',ZLK:'Zlín',MSK:'Moravia-Silesia'};
// one line per division: name|town|region code|year founded
const TEAM_LISTS={
L1:`Tatran Střešovice|Praha|PHA|1991;1. SC Vítkovice|Ostrava|MSK|1992;Florbal MB|Mladá Boleslav|STC|1998;FAT PIPE Florbal Chodov|Praha|PHA|1991;ACEMA Sparta Praha|Praha|PHA;FBC Liberec|Liberec|LBK|1994;Bulldogs Brno|Brno|JHM|1993;BA Sokoli Pardubice|Pardubice|PAK;FBC Česká Lípa|Česká Lípa|LBK;FBC Ostrava|Ostrava|MSK;Kanonýři Kladno|Kladno|STC;Florbal Ústí|Ústí nad Labem|ULK;Florbal Vary Bohemians|Karlovy Vary|KVK;Hattrick Brno|Brno|JHM`,
L2:`TJ Sokol Královské Vinohrady|Praha|PHA;FBŠ Slavia Plzeň|Plzeň|PLK;ASK Orka Stará Boleslav|Stará Boleslav|STC;Torpedo Havířov|Havířov|MSK;FBC Vikings Kopřivnice|Kopřivnice|MSK;Wizards Praha 10|Praha|PHA;BUTCHIS|Praha|PHA;Zlín Lions|Zlín|ZLK;FBS Olomouc|Olomouc|OLK;BLACK ANGELS|Praha|PHA;Asper Šumperk|Šumperk|OLK;Florbal Respect Hradec Králové|Hradec Králové|HKK;Panthers Otrokovice|Otrokovice|ZLK;TJ Znojmo|Znojmo|JHM`,
L3W:`Florbal TJ Kobylisy|Praha|PHA;Florbal Děčín|Děčín|ULK;GMS Florbal Chomutov|Chomutov|ULK;FAT PIPE Start98|Praha|PHA;Panthers Praha|Praha|PHA;FBC VHST Kutná Hora|Kutná Hora|STC;FbC Lišky Písek|Písek|JHC;FBC Draci Říčany|Říčany|STC;Floorball Club Falcon|Brandýs nad Labem|STC;Kralupy Wolves|Kralupy nad Vltavou|STC;FBC Došwich Milevsko|Milevsko|JHC;ATT Gorily Plzeň|Plzeň|PLK`,
L3E:`Sokol Brno I Gullivers|Brno|JHM;FBC Přerov|Přerov|OLK;Florbal Primátor Náchod|Náchod|HKK;Spartak Pelhřimov|Pelhřimov|VYS;FTC Vysoké Mýto|Vysoké Mýto|PAK;FBC Intevo Třinec|Třinec|MSK;TROOPERS|Brno|JHM;Florbal Litomyšl|Litomyšl|PAK;FBC Letka|Štěpánkovice|MSK;Hornets Brno|Brno|JHM;1. FBK Eagles Orlová|Orlová|MSK;FBK Spartak Hluk|Hluk|ZLK`,
L4A:`SK Slavia Praha Florbal|Praha|PHA;FbC Barracudas Slaný|Slaný|STC;SK Bivoj Litvínov|Litvínov|ULK;FBC DDM Kati Kadaň|Kadaň|ULK;SC Florbal Cheb|Cheb|KVK;FD Teplice|Teplice|ULK;FBC Panthers Liberec|Liberec|LBK;Florbal Jablonec|Jablonec nad Nisou|LBK;T.K.S. Sokol Koberovy|Koberovy|LBK;Mocní Tuleni Podbořany|Podbořany|ULK;T.K.S. TJ Turnov|Turnov|LBK;FBC Česká Lípa B|Česká Lípa|LBK`,
L4B:`Florbal Jindřichův Hradec|Jindřichův Hradec|JHC;FbC Plzeň|Plzeň|PLK;FbŠ Florbal Bohemians|Praha|PHA;FBC Štíři České Budějovice|České Budějovice|JHC;FBC Strakonice|Strakonice|JHC;Sokol Rudná|Rudná|STC;SK Florbal Benešov|Benešov|STC;Banes Florbal Soběslav|Soběslav|JHC;Olymp Florbal|Praha|PHA;T.B.C. Králův Dvůr|Králův Dvůr|STC;TJ Centropen Dačice|Dačice|JHC;FA České Budějovice|České Budějovice|JHC`,
L4C:`IBK Holice|Holice|PAK;Orel Rtyně v Podkrkonoší|Rtyně v Podkrkonoší|HKK;FBŠ Všestary|Všestary|HKK;HAGA Pardubice|Pardubice|PAK;FBC Trutnov Šelma|Trutnov|HKK;TJ Sokol Dvůr Králové|Dvůr Králové nad Labem|HKK;FBC Pitbulls Kolín|Kolín|STC;Florbal Primátor Náchod B|Náchod|HKK;FBK Jičín|Jičín|HKK;TJ Sokol Jaroměř|Jaroměř|HKK;TJ Sokol Královské Vinohrady B|Praha|PHA;FBC KAMAT Dobruška|Dobruška|HKK`,
L4D:`FBC Mohelnice|Mohelnice|OLK;Aligators Klobouky|Klobouky u Brna|JHM;Florbal Erupting Dragons|Havlíčkův Brod|VYS;FbK Orlicko-Třebovsko|Česká Třebová|PAK;TROOPERS B|Brno|JHM;FBC Letohrad|Letohrad|PAK;FBC Gepardi Brno|Brno|JHM;Tigers Hodonín|Hodonín|JHM;Hippos Žďár nad Sázavou|Žďár nad Sázavou|VYS;FBK Atlas Blansko|Blansko|JHM;TJ Hodonice|Hodonice|JHM;Florbal Litomyšl B|Litomyšl|PAK`,
L4E:`MVIL Ostrava|Ostrava|MSK;FbK Horní Suchá|Horní Suchá|MSK;Z.F.K. Petrovice|Petrovice|MSK;FBC Spartak Bílovec|Bílovec|MSK;Kayaku Florbal Vsetín|Vsetín|ZLK;Warriors Nový Jičín|Nový Jičín|MSK;FBC Šternberk|Šternberk|OLK;FBC AGA24 Český Těšín|Český Těšín|MSK;FBC ORCA Krnov|Krnov|MSK;1. FBK Sršni Rožnov|Rožnov pod Radhoštěm|ZLK;FBC Hranice|Hranice|OLK;FBC ZŠ Uničov|Uničov|OLK`};
// the Regional League groups and the district leagues below them, one region after another
Object.assign(TEAM_LISTS,{
L5A:`SK Jiskra Domažlice|Domažlice|PLK;Florbal Tachov|Tachov|PLK;FBC Nýřany|Nýřany|PLK;USK Akademik Cheb|Cheb|KVK;FBC Rokycany|Rokycany|PLK;Florbal Sokolov|Sokolov|KVK;SPORT CLUB Klatovy|Klatovy|PLK;ATT Gorily Plzeň B|Plzeň|PLK;FBŠ Slavia Plzeň B|Plzeň|PLK;FbC Plzeň B|Plzeň|PLK`,
L5B:`FbK Prty Postoloprty|Postoloprty|ULK;TJ Lokomotiva Louny|Louny|ULK;FbC Jazzmani Žatec|Žatec|ULK;BK Real Roudnice|Roudnice nad Labem|ULK;ASK Lovosice|Lovosice|ULK;FBC Panthers Liberec B|Liberec|LBK;Florbal Jablonec B|Jablonec nad Nisou|LBK;T.K.S. Sokol Koberovy B|Koberovy|LBK;T.K.S. TJ Turnov B|Turnov|LBK;FD Teplice B|Teplice|ULK`,
L5C:`SSK Future Barrandov|Praha|PHA;FbC Team Sokol Nebušice|Praha|PHA;SK Dvojka Praha|Praha|PHA;Florbal Neratovice|Neratovice|STC;Tatran Střešovice B|Praha|PHA;FbŠ Florbal Bohemians B|Praha|PHA;Florbal TJ Kobylisy B|Praha|PHA;T.B.C. Králův Dvůr B|Králův Dvůr|STC;FBC Draci Říčany B|Říčany|STC;ACEMA Sparta Praha B|Praha|PHA`,
L5D:`Špindl Ubals Vrchlabí|Vrchlabí|HKK;FbC Sokol Předměřice|Předměřice nad Labem|HKK;FBC Dobruška|Dobruška|HKK;Sokol Chlumec nad Cidlinou|Chlumec nad Cidlinou|HKK;FBC Česká Skalice|Česká Skalice|HKK;FBK Piráti Sokol Chrudim|Chrudim|PAK;ŽSK Třemošnice|Třemošnice|PAK;FBC KAMAT Dobruška B|Dobruška|HKK;HAGA Pardubice B|Pardubice|PAK;FBK Jičín B|Jičín|HKK`,
L5E:`Sabots Jihlava|Jihlava|VYS;Snipers Třebíč|Třebíč|VYS;PSKC Okříšky|Okříšky|VYS;TJ Šumavan Vimperk|Vimperk|JHC;T.J. Sokol Lišov|Lišov|JHC;FBC Santos Jiskra Třeboň|Třeboň|JHC;FBC Rytíři Český Krumlov|Český Krumlov|JHC;TJ Centropen Dačice B|Dačice|JHC;FA České Budějovice B|České Budějovice|JHC;Hippos Žďár nad Sázavou B|Žďár nad Sázavou|VYS`,
L5F:`FBC Sokol Ivanovice na Hané|Ivanovice na Hané|JHM;FBC Destila Slavkov|Slavkov u Brna|JHM;SVČ Luhačovice|Luhačovice|ZLK;VSK VUT Skurut Hai Brno|Brno|JHM;Florbal Kuřim|Kuřim|JHM;Panthers Otrokovice B|Otrokovice|ZLK;TJ Znojmo B|Znojmo|JHM;Sokol Brno I Gullivers B|Brno|JHM;Hornets Brno B|Brno|JHM;TROOPERS C|Brno|JHM`,
L5G:`FBS Olomouc B|Olomouc|OLK;FBC Přerov B|Přerov|OLK;Torpedo Havířov B|Havířov|MSK;FBC Vikings Kopřivnice B|Kopřivnice|MSK;FBC Intevo Třinec B|Třinec|MSK;1. SFK Flashing Stars Havířov|Havířov|MSK;FBK Jeseník|Jeseník|OLK;TJ Sokol Kostelec na Hané|Kostelec na Hané|OLK;FBC Playmakers Prostějov|Prostějov|OLK;Paskov Saurians|Paskov|MSK`,
L6A:`FBC Stříbro|Stříbro|PLK;TJ Sokol Ostrov|Ostrov|KVK;Florbal Kralovice|Kralovice|PLK;SK Chodov|Chodov|KVK;FBC Přeštice|Přeštice|PLK;ATT Gorily Plzeň C|Plzeň|PLK;FBŠ Slavia Plzeň C|Plzeň|PLK;SC Florbal Cheb B|Cheb|KVK;Florbal Tachov B|Tachov|PLK;SK Jiskra Domažlice B|Domažlice|PLK`,
L6B:`Sportklub Florbal Most|Most|ULK;USK Slavia Liberec|Liberec|LBK;FBK Gladiators Česká Lípa|Česká Lípa|LBK;SC Podještědí Český Dub|Český Dub|LBK;TJ Sokol Koberovy|Koberovy|LBK;FBC Panthers Liberec C|Liberec|LBK;Florbal Jablonec C|Jablonec nad Nisou|LBK;Florbal Ústí B|Ústí nad Labem|ULK;Florbal Děčín B|Děčín|ULK;TJ Lokomotiva Louny B|Louny|ULK`,
L6C:`FT Sokol Praha-Břevnov|Praha|PHA;Medojedi Sedlčany|Sedlčany|STC;SK Desperados|Praha|PHA;Sport Eden Beroun|Beroun|STC;Tatran Střešovice C|Praha|PHA;FbŠ Florbal Bohemians C|Praha|PHA;FBC Draci Říčany C|Říčany|STC;ACEMA Sparta Praha C|Praha|PHA;FBC VHST Kutná Hora B|Kutná Hora|STC;SK Florbal Benešov B|Benešov|STC`,
L6D:`Orel Přelouč|Přelouč|PAK;FBC Holice|Holice|PAK;TJ Sokol Přelouč|Přelouč|PAK;Florbal Nová Paka|Nová Paka|HKK;SK Hořice|Hořice|HKK;FBC Lanškroun|Lanškroun|PAK;FBC KAMAT Dobruška C|Dobruška|HKK;TJ Sokol Jaroměř B|Jaroměř|HKK;FBC Trutnov Šelma B|Trutnov|HKK;Florbal Primátor Náchod C|Náchod|HKK`,
L6E:`FBK Rančířov|Jihlava|VYS;Florbal Telč|Telč|VYS;SK Juvenis Přibyslav|Přibyslav|VYS;Orel Kněžice|Kněžice|VYS;FBC Salamandra|Jihlava|VYS;FBC Spartak Kaplice|Kaplice|JHC;FBC Dynamo Strakonice|Strakonice|JHC;AK-CB Šindlovy Dvory|České Budějovice|JHC;FA České Budějovice C|České Budějovice|JHC;Snipers Třebíč B|Třebíč|VYS`,
L6F:`FBC Hodonín|Hodonín|JHM;TJ Sokol Kyjov|Kyjov|JHM;Florbal Boskovice|Boskovice|JHM;SK Uherský Brod|Uherský Brod|ZLK;FBC Kroměříž|Kroměříž|ZLK;TJ Sokol Holešov|Holešov|ZLK;Florbal Veselí nad Moravou|Veselí nad Moravou|JHM;Bulldogs Brno B|Brno|JHM;Hattrick Brno B|Brno|JHM;Zlín Lions B|Zlín|ZLK`,
L6G:`Asper Šumperk B|Šumperk|OLK;FBC Cannibals Lipník|Lipník nad Bečvou|OLK;FBC Droždín|Olomouc|OLK;SK K2 Prostějov|Prostějov|OLK;TJ Sokol Šternberk|Šternberk|OLK;FBC Mohelnice B|Mohelnice|OLK;FBC Šumperk|Šumperk|OLK;TJ Sokol Konice|Konice|OLK;Florbal Kojetín|Kojetín|OLK;SK Němčice nad Hanou|Němčice nad Hanou|OLK`,
L6H:`FBC Letka B|Štěpánkovice|MSK;1. FBK Sršni Rožnov B|Rožnov pod Radhoštěm|ZLK;FBC Ostrava B|Ostrava|MSK;1. FBK Eagles Orlová C|Orlová|MSK;FBC Bazinga Ostrava|Ostrava|MSK;SK Domaslavice|Domaslavice|MSK;FBC Tigers Poruba|Ostrava|MSK;FurtFit Pirates Ostrava|Ostrava|MSK;1. FBK Eagles Orlová B|Orlová|MSK;FBC Frýdek-Místek|Frýdek-Místek|MSK`});
// regional-league sides that can come up when a club drops out of the Divize
const REGIONAL='FbK Neveklov|Neveklov|STC;Florbal Jesenice|Jesenice|STC;SK Black Dragons|;Las Plantas|;TJ Sokol Dobříš|Dobříš|STC;FbK 1996 Příbram|Příbram|STC';
// where the towns are on the map: [degrees east, degrees north]; the first ones are the homes of
// the clubs, the rest are further towns you may give your own club
// the Regional League groups and district leagues as Český florbal lists them (new careers; TEAM_LISTS above
// keeps the made-up mix that older careers were built from)
const REAL_LISTS={
L5A:`FBC Nýřany|Nýřany|PLK;FBC Rokycany|Rokycany|PLK;T.J. Sokol Koterov|Plzeň|PLK;ATT Gorily Plzeň B|Plzeň|PLK;FBŠ Slavia Plzeň B|Plzeň|PLK;Florbal Tachov|Tachov|PLK;FbC Plzeň B|Plzeň|PLK;SK Jiskra Domažlice|Domažlice|PLK`,
L5B:`Florbal Ústí B|Ústí nad Labem|ULK;ASK Lovosice - LFP|Lovosice|ULK;Florbal BK Real Roudnice|Roudnice nad Labem|ULK;TJ Lokomotiva Louny|Louny|ULK;FBC Vipers Most|Most|ULK;FD Teplice B|Teplice|ULK;GMS Florbal Chomutov B|Chomutov|ULK;Sportklub Florbal Most|Most|ULK;Florbal Jirkov|Jirkov|ULK;FBC DDM Kati Kadaň B|Kadaň|ULK;FbC Jazzmani Žatec Legendy|Žatec|ULK`,
L5C:`FBC Panthers Liberec B|Liberec|LBK;Florbal Jablonec B|Jablonec nad Nisou|LBK;SC Podještědí Č. Dub|Český Dub|LBK;T.K.S. TJ Turnov B|Turnov|LBK;USK Slavia Liberec|Liberec|LBK;FBK Gladiators Česká Lípa-Mimoň|Mimoň|LBK;FBC Liberec B|Liberec|LBK`,
L5D:`Florbalová akademie MB|Mladá Boleslav|STC;Panthers Praha Boys|Praha|PHA;Florbal Neratovice|Neratovice|STC;Wizards Praha 10 B|Praha|PHA;Tatran Střešovice B|Praha|PHA;FAT PIPE Traverza|Praha|PHA;ACEMA Sparta Praha B|Praha|PHA;AMIX Florbal MB U23 B|Mladá Boleslav|STC;TJ Sokol Dobříš|Dobříš|STC;SK Alien Nation Černošice|Černošice|STC;TJ Sokol Královské Vinohrady C|Praha|PHA;SK Dvojka Praha|Praha|PHA;SSK Future|Praha|PHA`,
L5E:`BA Sokoli Pardubice B|Pardubice|PAK;FbK TJ AVJ Svitavy|Svitavy|PAK;FBK Kobra Tatran Hostinné|Hostinné|HKK;Orel Rtyně v Podkrkonoší B|Rtyně v Podkrkonoší|HKK;FbC Sokol Předměřice n/L|Předměřice nad Labem|HKK;Klub SPV Slovan Pardubice|Pardubice|PAK;FBŠ Všestary B|Všestary|HKK;Orel Přelouč|Přelouč|PAK;TJ Jablonné nad Orlicí|Jablonné nad Orlicí|PAK;TJ Sokol Dvůr Králové B|Dvůr Králové nad Labem|HKK;FbC Skuteč|Skuteč|PAK`,
L5F:`FBK Abus Gastro Rančířov|Rančířov|VYS;Spartak Pelhřimov B|Pelhřimov|VYS;SK Rytíři MB|Moravské Budějovice|VYS;Snipers Třebíč|Třebíč|VYS;ASK Bystřice n.P.|Bystřice nad Pernštejnem|VYS;PSKC Okříšky|Okříšky|VYS;Andone SK Jihlava|Jihlava|VYS;Pacovští Honzíci|Pacov|VYS;Hippos Žďár nad Sázavou B|Žďár nad Sázavou|VYS;Florbal Erupting Dragons B|Třebíč|VYS`,
L5G:`1. FbK Tábor|Tábor|JHC;FbC Lišky Písek B|Písek|JHC;SK Meťák České Budějovice|České Budějovice|JHC;TJ Sokol Chýnov|Chýnov|JHC;FBC Spartak Kaplice|Kaplice|JHC;FBC Strakonice B|Strakonice|JHC;FBC Došwich Milevsko B|Milevsko|JHC;FBC Santos Jiskra Třeboň|Třeboň|JHC;FBC Štíři České Budějovice B|České Budějovice|JHC;Florbal Jindřichův Hradec B|Jindřichův Hradec|JHC;FBC Dynamo Strakonice|Strakonice|JHC`,
L5H:`TROOPERS C|Brno|JHM;Hattrick Brno B|Brno|JHM;VSK VUT Skurut Hai Brno|Brno|JHM;Hornets Brno B|Brno|JHM;Aligators Sokol Bučovice B|Bučovice|JHM;FBC Sokol Ivanovice na Hané|Ivanovice na Hané|JHM;Bulldogs Brno B|Brno|JHM;Panthers Otrokovice B|Otrokovice|ZLK;FBC Destila Slavkov|Slavkov u Brna|JHM;Zlín Lions B|Zlín|ZLK;SVČ Luhačovice|Luhačovice|ZLK`,
L5I:`FA SXMRLD Prostějov|Prostějov|OLK;FBC Přerov U23 B|Přerov|OLK;TJ Slovan Havířov|Havířov|MSK;FBC Cannibals Lipník|Lipník nad Bečvou|OLK;FbC KOVO KM Frýdek-Místek|Frýdek-Místek|MSK;SK K2 Prostějov|Prostějov|OLK;TJ Sokol Šenov|Šenov|MSK;FBK Jeseník|Jeseník|OLK;Saros Olomouc|Olomouc|OLK;S.K. P.E.M.A. Opava|Opava|MSK;Torpedo Havířov B|Havířov|MSK`,
L6A:`Florbal Sokolov|Sokolov|KVK;SPORT CLUB Klatovy|Klatovy|PLK;FBC Rokycany B|Rokycany|PLK;Florbal Tachov B|Tachov|PLK;ATT Gorily Plzeň C|Plzeň|PLK;SK Jiskra Domažlice B|Domažlice|PLK;SC Florbal Cheb B|Cheb|KVK;FBŠ Slavia Plzeň Nedělní Řezané|Plzeň|PLK;DDM Stod|Stod|PLK;FBC Nýřany B|Nýřany|PLK;T.J. Sokol Sušice|Sušice|PLK;SPORT CLUB Klatovy B|Klatovy|PLK;SVKI Plzeň|Plzeň|PLK`,
L6B:`Florbal Jablonec C|Jablonec nad Nisou|LBK;FBC Panthers Liberec C|Liberec|LBK;FBC Bestie Česká Lípa C|Česká Lípa|LBK;FBC Šluknovsko Česká Lípa D|Česká Lípa|LBK;Vlci SFbK Frýdlant|Frýdlant|LBK;SCC Semily|Semily|LBK;T.K.S. Sokol Koberovy B|Koberovy|LBK;USK Slavia Liberec B|Liberec|LBK;FBC Novoborsko Česká Lípa E|Nový Bor|LBK;SC Podještědí Č. Dub B|Český Dub|LBK`,
L6C:`TJ Lokomotiva Louny B|Louny|ULK;ASK Lovosice - LFP B|Lovosice|ULK;Florbal Děčín B|Děčín|ULK;FD Teplice C|Teplice|ULK;Sportklub Florbal Most B|Most|ULK;FBC Vipers Most B|Most|ULK;Florbal BK Real Roudnice B|Roudnice nad Labem|ULK;Mocní Tuleni Podbořany B|Podbořany|ULK;FbK Prty|Ústí nad Labem|ULK`,
L6D:`Prague Tigers|Praha|PHA;TBC Engineers Horoměřice|Horoměřice|STC;FBC Draci Říčany B|Říčany|STC;Florbal TJ Kobylisy B|Praha|PHA;ACEMA Sparta Praha C|Praha|PHA;FBC VHST Kutná Hora B|Kutná Hora|STC;Tatran Střešovice C|Praha|PHA;VSK MFF UK Praha|Praha|PHA;Las Plantas|Praha|PHA;Lhokamo Praha|Praha|PHA;FT Sokol Praha-Břevnov|Praha|PHA;Sokol Benátky n/J|Benátky nad Jizerou|STC;Medojedi Sedlčany|Sedlčany|STC`,
L6E:`Black Angels Benfika|Praha|PHA;FbC Red Dragons Hořovice|Hořovice|STC;Blue Horses Stochov|Stochov|STC;Wizards Praha 10 C|Praha|PHA;Panthers Praha C-POWER|Praha|PHA;FAT PIPE Traverza B youngstars|Praha|PHA;IBK Kubánský Klan|Praha|PHA;FbŠ Florbal Bohemians B|Praha|PHA;Floorball Club Falcon BU21|Praha|PHA;FBK Vosy Praha|Praha|PHA;Kanonýři Kladno B|Kladno|STC;Lev Lysá|Lysá nad Labem|STC;Sokol Rudná B|Rudná|STC`,
L6F:`FBK Jičín B|Jičín|HKK;Florbal Hradec Králové B|Hradec Králové|HKK;Špindl Ubals TJ Spartak Vrchlabí|Vrchlabí|HKK;FbC Sokol Chlumec nad Cidlinou|Chlumec nad Cidlinou|HKK;FBK Draci Hořice|Hořice|HKK;TJ Sokol Jaroměř B|Jaroměř|HKK;Sokol Nová Paka|Nová Paka|HKK;FBC KAMAT Dobruška B|Dobruška|HKK;FBC Trutnov Šelma B|Trutnov|HKK;FbK Kostelec nad Orlicí|Kostelec nad Orlicí|HKK`,
L6G:`San Piego Excellent|Pardubice|PAK;FbC Titáni USK Pardubice|Pardubice|PAK;1. FBC Polička|Polička|PAK;FTC Vysoké Mýto C|Vysoké Mýto|PAK;FBC Letohrad B|Letohrad|PAK;FbK Orlicko-Třebovsko B|Ústí nad Orlicí|PAK;HAGA Pardubice B|Pardubice|PAK;FBK Piráti Sokol Chrudim|Chrudim|PAK`,
L6H:`FBC Rytíři|Český Krumlov|JHC;TJ Šumavan Vimperk|Vimperk|JHC;FBC Sokol Vodňany|Vodňany|JHC;AK-CB Florbal Šindlovy Dvory|České Budějovice|JHC;FA České Budějovice B|České Budějovice|JHC;1. FbK Tábor B|Tábor|JHC;FBC Došwich Milevsko C|Milevsko|JHC;FA České Budějovice C|České Budějovice|JHC;FBC Štíři České Budějovice C|České Budějovice|JHC;FBC Spartak Kaplice B|Kaplice|JHC;T.J. Sokol Lišov|Lišov|JHC;Banes Florbal Soběslav B|Soběslav|JHC;TJ Netolice 1892 Rafani|Netolice|JHC`,
L6I:`Florbal Telč|Telč|VYS;ASK Bystřice n.P. B|Bystřice nad Pernštejnem|VYS;SK Juvenis Přibyslav|Přibyslav|VYS;TJ Centropen Dačice B|Dačice|JHC;Snipers Třebíč B|Třebíč|VYS;Sklo Bohemia Světlá n/S|Světlá nad Sázavou|VYS;FBC Salamandra|Jihlava|VYS;Orel Kněžice|Kněžice|VYS`,
L6J:`K1 Florbal Židenice Galaxy|Brno|JHM;Shooters Beta Brno|Brno|JHM;Orel Dolní Bojanovice + Břeclav|Dolní Bojanovice|JHM;Hornets Brno C|Brno|JHM;Florbal Kuřim|Kuřim|JHM;FbC Panthers Pohořelice|Pohořelice|JHM;TROOPERS Delta|Brno|JHM;Aligators F.A.T.R. Dubňany C|Dubňany|JHM;Sokol Brno I Gullivers B|Brno|JHM;TJ Sokol Letovice|Letovice|JHM;VSK VUT Brno - SHM Újezd u Brna B|Újezd u Brna|JHM`,
L6K:`FBK Spartak Hluk B|Hluk|ZLK;Zlín Lions C|Zlín|ZLK;Florbal Holešov|Holešov|ZLK;SFK Kozel Počenice|Počenice|ZLK;FBK URUZ Valašské Meziříčí|Valašské Meziříčí|ZLK;FBK Spartak Hluk U23 C|Hluk|ZLK;FbC Orel Uherský Brod|Uherský Brod|ZLK;SFK Kozel Počenice B|Počenice|ZLK;FBC Slovácko|Uherské Hradiště|ZLK;FBC Slušovice|Slušovice|ZLK`,
L6L:`Paskov Saurians|Paskov|MSK;FBC Letka B|Studénka|MSK;FBC Vikings Kopřivnice B|Kopřivnice|MSK;FurtFit FBC Pirates Ostrava|Ostrava|MSK;FBC Intevo Třinec B|Třinec|MSK;1. FBK Eagles Orlová B|Orlová|MSK;1. FBK Sršni Rožnov B|Rožnov pod Radhoštěm|MSK;FBC Tigers Poruba|Ostrava|MSK;FBC Bazinga Ostrava|Ostrava|MSK;SK Domaslavice|Domaslavice|MSK;TJ Slovan Havířov B|Havířov|MSK`,
L6M:`Asper Šumperk B|Šumperk|OLK;FBC Mohelnice B|Mohelnice|OLK;FBC TJ Tatran Litovel|Litovel|OLK;FBC Droždín|Olomouc|OLK;FA SXMRLD Prostějov B|Prostějov|OLK;FBS Olomouc B|Olomouc|OLK;SK K2 Dim Mak Prostějov B|Prostějov|OLK;FBC Hranice B|Hranice|OLK;FBC Playmakers Prostějov|Prostějov|OLK;FBC Falcons Šternberk B|Šternberk|OLK`};
const TOWNS={'Praha':[14.42,50.08],'Ostrava':[18.26,49.83],'Mladá Boleslav':[14.91,50.41],'Liberec':[15.06,50.77],'Brno':[16.61,49.20],'Pardubice':[15.78,50.04],'Česká Lípa':[14.54,50.69],'Kladno':[14.10,50.15],'Ústí nad Labem':[14.04,50.66],'Karlovy Vary':[12.87,50.23],'Plzeň':[13.38,49.75],'Stará Boleslav':[14.68,50.20],'Havířov':[18.44,49.78],'Kopřivnice':[18.14,49.60],'Zlín':[17.67,49.22],'Olomouc':[17.25,49.59],'Šumperk':[16.97,49.97],'Hradec Králové':[15.83,50.21],'Otrokovice':[17.53,49.21],'Znojmo':[16.05,48.86],'Děčín':[14.21,50.78],'Chomutov':[13.42,50.46],'Kutná Hora':[15.27,49.95],'Písek':[14.15,49.31],'Říčany':[14.65,49.99],'Brandýs nad Labem':[14.66,50.19],'Kralupy nad Vltavou':[14.31,50.24],'Milevsko':[14.36,49.45],'Přerov':[17.45,49.46],'Náchod':[16.16,50.42],'Pelhřimov':[15.22,49.43],'Vysoké Mýto':[16.16,49.95],'Třinec':[18.67,49.68],'Litomyšl':[16.31,49.87],'Štěpánkovice':[18.04,49.96],'Orlová':[18.43,49.85],'Hluk':[17.53,48.99],'Slaný':[14.09,50.23],'Litvínov':[13.61,50.60],'Kadaň':[13.27,50.38],'Cheb':[12.37,50.08],'Teplice':[13.82,50.64],'Jablonec nad Nisou':[15.17,50.72],'Koberovy':[15.23,50.64],'Podbořany':[13.41,50.23],'Turnov':[15.16,50.59],'Jindřichův Hradec':[15.00,49.14],'České Budějovice':[14.47,48.97],'Strakonice':[13.90,49.26],'Rudná':[14.23,50.03],'Benešov':[14.69,49.78],'Soběslav':[14.72,49.26],'Králův Dvůr':[14.03,49.95],'Dačice':[15.44,49.08],'Holice':[15.99,50.07],'Rtyně v Podkrkonoší':[16.07,50.50],'Všestary':[15.76,50.27],'Trutnov':[15.91,50.56],'Dvůr Králové nad Labem':[15.81,50.43],'Kolín':[15.20,50.03],'Jičín':[15.35,50.44],'Jaroměř':[15.92,50.36],'Dobruška':[16.16,50.29],'Mohelnice':[16.92,49.78],'Klobouky u Brna':[16.86,49.00],'Havlíčkův Brod':[15.58,49.61],'Česká Třebová':[16.44,49.90],'Letohrad':[16.50,50.04],'Hodonín':[17.13,48.85],'Žďár nad Sázavou':[15.94,49.56],'Blansko':[16.64,49.36],'Hodonice':[16.16,48.84],'Horní Suchá':[18.48,49.80],'Petrovice':[18.54,49.89],'Bílovec':[18.02,49.76],'Vsetín':[18.00,49.34],'Nový Jičín':[18.01,49.59],'Šternberk':[17.30,49.73],'Český Těšín':[18.63,49.75],'Krnov':[17.70,50.09],'Rožnov pod Radhoštěm':[18.14,49.46],'Hranice':[17.73,49.55],'Uničov':[17.12,49.77],'Neveklov':[14.53,49.75],'Jesenice':[14.51,49.97],'Dobříš':[14.17,49.78],'Příbram':[14.01,49.69],'Jihlava':[15.59,49.40],'Třebíč':[15.88,49.21],'Tábor':[14.66,49.41],'Klatovy':[13.29,49.40],'Tachov':[12.63,49.80],'Domažlice':[12.93,49.44],'Rokycany':[13.59,49.74],'Sokolov':[12.64,50.18],'Most':[13.64,50.50],'Louny':[13.80,50.36],'Litoměřice':[14.13,50.53],'Žatec':[13.55,50.33],'Mělník':[14.47,50.35],'Nymburk':[15.04,50.19],'Beroun':[14.07,49.96],'Rakovník':[13.73,50.10],'Poděbrady':[15.12,50.14],'Chrudim':[15.80,49.95],'Svitavy':[16.47,49.76],'Ústí nad Orlicí':[16.39,49.97],'Rychnov nad Kněžnou':[16.27,50.16],'Vrchlabí':[15.61,50.63],'Semily':[15.34,50.60],'Nový Bor':[14.56,50.76],'Prachatice':[14.00,49.01],'Český Krumlov':[14.32,48.81],'Třeboň':[14.77,49.00],'Humpolec':[15.36,49.54],'Nové Město na Moravě':[16.07,49.56],'Vyškov':[17.00,49.28],'Břeclav':[16.88,48.76],'Kyjov':[17.12,49.01],'Boskovice':[16.66,49.49],'Prostějov':[17.11,49.47],'Jeseník':[17.20,50.23],'Kroměříž':[17.39,49.30],'Uherské Hradiště':[17.46,49.07],'Uherský Brod':[17.65,49.03],'Valašské Meziříčí':[17.97,49.47],'Opava':[17.90,49.94],'Karviná':[18.54,49.86],'Frýdek-Místek':[18.35,49.69],'Bohumín':[18.36,49.90],'Bruntál':[17.46,49.99]};
const plainTown=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const TOWN_PLACES=Object.fromEntries(Object.entries(TOWNS).map(([n,p])=>[plainTown(n),p]));
TOWN_PLACES.prague=TOWNS.Praha;TOWN_PLACES.pilsen=TOWNS['Plzeň'];
const townPlace=town=>TOWN_PLACES[plainTown(town)];
const parseTeams=s=>s.split(';').map(x=>{const[name,town,reg,year]=x.split('|');return{name,town:town||'',region:REG[reg]||'',year:year?+year:0};});
const TEAMS=Object.fromEntries([...Object.values(TEAM_LISTS),...Object.values(REAL_LISTS),REGIONAL].flatMap(parseTeams).map(t=>[t.name,t]));
const namesIn=id=>parseTeams(LAYOUT==='real'&&REAL_LISTS[id]||TEAM_LISTS[id]).map(t=>t.name);
// every name not in use, regional sides first; used when new clubs come up
function freeNames(){
 const used=new Set(G.clubs.map(c=>c.name));
 return[...parseTeams(REGIONAL).map(t=>t.name),...Object.keys(TEAMS)].filter((n,i,a)=>!pairOf(n)&&!used.has(n)&&a.indexOf(n)===i);
}
// gives computer clubs the real names of their division, strongest first
function realNames(){
 const spare=[];
 for(const d of DIVS){
  const list=namesIn(d.id).filter(n=>n!==G.clubs[0].name),ids=members(d.id).filter(i=>i).sort((a,b)=>G.clubs[b].level-G.clubs[a].level);
  ids.forEach((i,k)=>{G.clubs[i].name=list[k]||null;if(!list[k])spare.push(G.clubs[i]);});
 }
 spare.forEach(c=>{c.name=freeNames()[0];});
 G.czNames=true;
}
const teamLink=(i,label=G.clubs[i].name)=>`<button class="name" data-team="${i}">${crest(G.clubs[i].name)}${label}</button>`;
const POS_ORDER=['GK','LD','RD','C','LW','RW'];
const squadOrder=list=>[...list].sort((a,b)=>POS_ORDER.indexOf(a.pos)-POS_ORDER.indexOf(b.pos)||rating(b)-rating(a));
// the full squad lists open from the team card, in a window of their own
let squadShown=null;
const SQUADS={main:'Main team',b:'B team',c:'C team',d:'D team',e:'E team',youth:'Youth team'};
function squadButtons(i){
 const kinds=Object.keys(SQUADS).filter(k=>!RES.includes(k)||reserveOf(i,k.toUpperCase())>=0);
 return`<div class="row tc-buttons">${kinds.map(k=>`<button class="blue" data-squad="${k}">${SQUADS[k]}</button>`).join('')}</div>`;
}
function squadWindow(i){
 // a B team's youth team is its main club's
 const c=G.clubs[i],juniors=G.clubs[mainOf(i)>=0?mainOf(i):i],own=!i,res=RES.includes(squadShown),b=res?reserveOf(i,squadShown.toUpperCase()):-1,kind=res&&b<0?'main':squadShown,youth=kind==='youth';
 const list=squadOrder(youth?juniors.youth||[]:b>=0?G.clubs[b].players:own?G.squad:c.players);
 // your own players, B team and youth included, have no transfer status to negotiate
 const stats=own&&kind==='main';
 const listed=new Map(offers().filter(o=>o.club===(b>=0?b:i)).map(o=>[o.p.id,o]));
 const points=p=>(p.log||[]).filter(r=>r.season===G.season).reduce((s,r)=>({z:s.z+r.z,b:s.b+(r.b||0)+(r.a||0)}),{z:0,b:0});
 const status=p=>{if(own||youth)return`<button class="mini" data-card="${p.id}">Profile</button>`;
  const o=listed.get(p.id),why=o?blocked(o):'Not for sale or loan';
  return`<button class="mini${why?'':' blue'}" data-teamtalk="${p.id}" ${why?`disabled title="${why}"`:`title="Listed for ${o.type}"`}>Negotiate</button>`;};
 const row=p=>{const s=stats?points(p):null;return`<tr${isOut(p)?' class="hurt"':''}><td class="no">${p.num||'–'}</td><td class="left">${face(p,28)}<button class="name" data-card="${p.id}">${p.name}</button>${outMark(p)}${p.real?'':' <span class="nat">CZ</span>'}</td>
 <td><span class="chip ${p.gk?'gk':p.pos==='LD'||p.pos==='RD'?'def':''}">${p.pos}${p.gk?'':`<small>${p.hand}</small>`}</span></td><td>${p.age}</td><td class="ovr">${rating(p)}</td>
 ${stats?`<td>${s.z}</td><td>${p.gk?'':s.b}</td>`:youth?`<td>${potText(p)}</td>`:`<td>${potText(p)}</td><td>${eur(value(p))}</td>`}<td>${status(p)}</td></tr>`;};
 const name=b>=0?G.clubs[b].name:youth?juniors.name+' U19':c.name;
 return`<div class="shade" data-close="1"><div class="player teamcard" role="dialog" aria-label="${name} squad">
 <div class="tc-head">${crest(c.name,40)}<div><h2>${name}</h2><small>${SQUADS[kind]} · ${list.length} players</small></div><button data-close="1" aria-label="Close">✕</button></div>
 ${squadButtons(i).replace(`data-squad="${kind}"`,`data-squad="${kind}" aria-pressed="true"`)}
 <div class="scroll"><table class="tc-squad"><tr><th>#</th><th class="left">Player</th><th>Pos</th><th>Age</th><th title="Overall rating">OVR</th>${stats?'<th title="Games this season">GP</th><th title="Points this season">PTS</th>':youth?'<th title="Potential">Pot</th>':'<th title="Potential">Pot</th><th>Value</th>'}<th>Status</th></tr>${list.map(row).join('')}</table></div></div></div>`;
}
// the page of a junior team: its hall and kits are its club's
let teamYouth=null;
function openJunior(d){
 if(d.uteam!==undefined){teamShown=+d.uteam;teamYouth={};}
 else{
  const[k,n]=d.jteam.split('|'),team=JRL_TEAMS[k][+n].name;
  const own=G.jr.reg?.k===k&&jrlIsOwn(JRL_TEAMS[k][+n]),side=jrlSides(0).find(s=>s.k===k&&s.n===+n);
  teamShown=own?0:side?jrlSideClub(side,0):yOpponent(k,+n);teamYouth={k,n:+n,team};
 }
 squadShown=null;
}
function youthCard(i){
 const c=G.clubs[i],{k,n,team}=teamYouth,name=team||c.name+' U19',club=mainName(c.name),t=TEAMS[club]||TEAMS[c.name]||{};
 const list=squadOrder(c.youth||[]),r=k?G.jrl?.leagues[k]?.rec[n]:c.yt;
 const tile=(a,b,small='')=>`<div><small>${a}</small><b>${b}</b>${small?` <span>${small}</span>`:''}</div>`;
 const row=p=>`<tr><td class="left">${face(p,28)}<button class="name" data-card="${p.id}">${p.name}</button></td><td><span class="chip ${p.gk?'gk':p.pos==='LD'||p.pos==='RD'?'def':''}">${p.pos}${p.gk?'':`<small>${p.hand}</small>`}</span></td><td>${p.age}</td><td class="ovr">${rating(p)}</td><td>${potText(p)}</td></tr>`;
 return`<div class="shade" data-close="1"><div class="player teamcard" role="dialog" aria-label="${name}">
 <div class="tc-head">${crest(club,54)}<div><h2>${name}</h2><small>${t.town?t.town+' · ':''}${k?jrlName(k):'Juniors (U19)'}</small></div><button data-close="1" aria-label="Close">✕</button></div>
 ${kitRow(club,list)}
 <div class="tc-tiles">${tile('Points',r?.pts??0,`(${r?.p??0} games)`)}${tile('Score',(r?.gf??0)+':'+(r?.ga??0))}${tile('Strength',list.length?Math.round(youthStrength(c)):'–')}${tile('Players',list.length)}</div>
 <div class="tc-tiles">${tile('Stadium',hallName(i))}${tile('Capacity',clubCapacity(i))}</div>
 ${hall3d(i)}
 <div class="scroll"><table class="tc-squad"><tr><th class="left">Player</th><th>Pos</th><th>Age</th><th title="Overall rating">OVR</th><th title="Potential">Pot</th></tr>${list.map(row).join('')}</table></div>
 ${i&&c.div!=='REG'?`<div class="row tc-buttons"><button class="blue" data-youth="${i}">Youth page</button></div>`:''}</div></div>`;
}
// all of a club's matches on its card, or the last five
let gamesAll=false;
function teamCard(i){
 const c=G.clubs[i],t=TEAMS[c.name]||{town:c.town},mine=!i,d=divOf(c.div);
 const list=squadOrder(mine?G.squad:c.players);
 const avg=f=>list.length?list.reduce((s,p)=>s+f(p),0)/list.length:0,strength=clubRating(i).toFixed(1),whole=squadRating(list).toFixed(1);
 const place=table(c.div).indexOf(c)+1;
 const tile=(k,v,small='')=>`<div><small>${k}</small><b>${v}</b>${small?` <span>${small}</span>`:''}</div>`;
 // matches against this club so far (yours is the first score)
 const met=mine?[]:(G.results||[]).filter(r=>r.name===c.name),won=met.filter(r=>r.x>r.y).length;
 const link=m=>`<tr><td>${compTag(m.label)}</td><td title="${m.label}">${[/^(Czech )?Cup/.test(m.label)?cupShort(m.label):m.label,m.date?dayShort(m.date):''].filter(Boolean).join(' · ')}</td><td>${m.home?'H':'A'}</td><td class="left">${teamLink(m.opp)}</td>`;
 const past=pastGames(i),last=gamesAll?past:past.slice(-5),next=nextGames(i);
 const games=(title,rows,none)=>`<section><h3>${title}</h3>${rows.length?`<table>${rows.join('')}</table>`:`<small>${none}</small>`}</section>`;
 const fx=`<div class="tc-fx">${games(`<span>${gamesAll?'Matches this season':'Last 5 matches'}</span>${past.length>5?` <button class="link" data-allgames="1">${gamesAll?'Last 5 only':'Whole season'}</button>`:''}`,last.map(m=>link(m)+`<td>${m.x===undefined?'<span title="Result not recorded">–</span>':fxScore(m,{me:c.name,opp:G.clubs[m.opp].name,home:m.home,game:m.at>=0?i+'|'+m.at:''})}</td></tr>`),'No matches played yet.')}
 ${games('Next 5 matches',next.map(m=>link(m)+'</tr>'),G.po&&!G.po.done?'Out of the play-offs.':'No matches left this season.')}</div>`;
 return`<div class="shade" data-close="1"><div class="player teamcard" role="dialog" aria-label="${c.name}">
 <div class="tc-head">${crest(c.name,54)}<div><h2>${c.name}</h2><small>${mine?'Your club · ':''}${t.town||'Town not known'} · ${d.name} · strength ${strength} (${whole}) · ${place}. place, ${c.pts} pts</small></div><button data-close="1" aria-label="Close">✕</button></div>
 ${kitRow(c.name,list)}
 <details class="tc-info"><summary><span>Club info</span><span>squad strength ${Math.round(strength)} (${Math.round(whole)})</span></summary>
 <div class="tc-tiles">${tile('Country',COUNTRY)}${tile('Region',t.region||'Not known')}${tile('Town',t.town||'Not known')}${tile('Founded',t.year||(mine&&c.own!==false?'Your own club':'Not checked yet'))}</div></details>
 <div class="tc-tiles">${tile('Position',place+'. place')}${tile('Points',c.pts,`(${c.p} games)`)}${tile('Score',c.gf+':'+c.ga)}${tile('Strength',`${strength} (${whole})`,'3 lines + keeper (whole team)')}${tile('Squad value',eur(list.reduce((s,p)=>s+value(p),0)))}</div>
 <div class="tc-tiles">${tile('Stadium',hallName(i))}${tile('Capacity',clubCapacity(i))}${tile('Average attendance',clubCrowd(i)??'–',clubCrowd(i)===null?'no home games yet':crowdIsReal(i)?'(real, 2026/27)':`(${Math.round(clubCrowd(i)/clubCapacity(i)*100)}%)`)}</div>
 ${hall3d(i)}
 ${mine?'':`<p class="tc-line"><small>Against us this season</small>${met.length?`<b>${won}–${met.length-won}</b>${met.map(r=>`<i class="${r.x>r.y?'w':'l'}">${r.home?'H':'A'} ${r.x}:${r.y}</i>`).join('')}`:'<span>not played yet</span>'}</p>`}
 ${fx}
 ${squadButtons(i)}</div></div>`;
}

// Kits, as [shirt, trim]. Tatran's three kits follow the user's match photos;
// Chodov plays in blue and white (tn.nova.cz). No goalkeeper colours are known for the other clubs.
// The badge is the game's own or the uploaded one. Sponsors are the game's made-up names, except Tatran's,
// which are written in plain lettering (no sponsor logos) as read from the user's photos.
// each kit is drawn flat, front and back: shirt with shorts, the goalkeeper with long sleeves and trousers
const KIT_NECK='C60 15 40 15 37 6',KIT_BACK='C58 10 42 10 37 6';
const KIT_SHIRT=`M37 6C31 8 24 10 17 13L3 40l15 8 5-10c2 22 0 50-1 68 18 4 38 4 56 0-1-18-3-46-1-68l5 10 15-8-14-27C76 10 69 8 63 6${KIT_NECK}Z`;
const KIT_SHORTS='M23 113q27 4 54 0l6 47-28 3-5-28-5 28-28-3Z';
const GOALIE_PANTS='M23 113q27 4 54 0l-1 68-15 1-11-45-11 45-15-1Z';
// goalkeepers play in long sleeves
const GOALIE_SHIRT=`M37 6C31 8 24 10 17 13L4 86l14 3 7-49c1 22-2 48-3 66 18 4 38 4 56 0-1-18-4-44-3-66l7 49 14-3-13-73C76 10 69 8 63 6${KIT_NECK}Z`;
const kitFill=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const kitLine=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// from photos. Shirt, back and lower lines: [name, y, size]; shorts: [name, x, y], one leg each side
const TATRAN_NAMES={
 Home:{shirt:[['KONSIT',52,10],['TROLLIUS',63,6],["Dortie's",74,8.5],['Raiffeisen Leasing',84,5.5],['ICP GROUP',93,5.5]],
  shorts:[['YES krabičky',34,130],['XPS network',34,140],['Anglický resort',66,130]]},
 Away:{shirt:[['esa logistika',49,7.5],['LOGISTEED',59,7.5],['KONSIT',70,9],['Raiffeisen Leasing',80,5.5],["Dortie's",92,10]],
  shorts:[['YES krabičky',34,130],['excalibur tours',34,140],['zoom cargo',66,130]]},
 Goalie:{shirt:[['McDavid',23,5],['florbalexpert',42,5],['UNIHOC',58,11]],shorts:[['UNIHOC',34,130],['EVOLAB',66,130]]}
};
const TATRAN_BACK={top:[['UNIHOC',21,8],['florbalexpert',27,5]],bottom:[['HTEST',85,7],['NATUREVIA',94,6],['BÖLLHOFF',103,7]]};
// Tatran's goalkeeper from behind: piping, grey lower legs and the lettering from the photo
const tatranPiping=()=>kitLine('M31 14C22 28 17 56 13 82M69 14c9 14 14 42 18 68M27 58c3 16 2 32 0 48M73 58c-3 16-2 32 0 48','#e9ecf2',.6);
const tatranLegs=()=>kitFill('M24.6 154l18.6-4-5.4 30-13 .8ZM75.4 154l-18.6-4 5.400 30 13 .8Z','#4a4d52')+kitLine('M24 140l23-8M76 140l-23-8M24.6 154l18.600-4M75.4 154l-18.600-4','#e9ecf2',.7);
const sleeveWord=(x,y,turn)=>`<text transform="translate(${x} ${y}) rotate(${turn})" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-weight="700" font-size="3.6" fill="#fff">CORDURA</text>`;
const tatranGoalieBack=(surname,num)=>kitMark('UNIHOC',50,17,4.500,20,'#fff',900)+kitMark('florbalexpert',50,26,6,34,'#fff')
 +kitText(num,50,54,28,40,'#fff',900)+kitText(surname,50,68,11,40,'#fff',900)
 +(LOGOS.get('sponsor:Anglický resort')?kitMark('Anglický resort',50,86,11,40,'#fff'):'<path d="M31 78h7v3q0 4-3.500 4.500Q31 85 31 81ZM34.500 85.500v3M32 89h5" fill="none" stroke="#fff" stroke-width=".9"/>'
 +kitText('Anglický',54,82,6,27,'#fff')+kitText('Resort',54,89,6,21,'#fff'))+kitText('COOLMAX',42,104,3.6,18,'#fff',700)
 +sleeveWord(13.500,62,-80)+sleeveWord(86.500,62,80);
const tatranHem=()=>kitLine('M17.6 154.5l27.7 3M82.4 154.5l-27.7 3','#cf1420',2.4)+kitLine('M18 157.5l27.6 3M82 157.5l-27.6 3','#111',1.6);
const TATRAN_ART={
 // red with black shoulders, collar, cuffs and side wedges, black shorts
 Home:{shorts:'#111111',trim:neck=>kitFill('M37 6C31 8 24 10 17 13l-1.500 3L40 10ZM63 6c6 2 13 4 20 7l1.500 3L60 10Z','#111')+kitFill('M23 45l11 46-4 16.500-8-1.500c.6-16 1.600-40 1-61ZM77 45 66 91l4 16.500 8-1.500c-.6-16-1.600-40-1-61Z','#111')+kitLine('M3.6 38.8l15 8M96.4 38.8l-15 8','#111',3)+kitLine(`M63 6${neck}`,'#111',3)},
 // white with red collar and red and black cuffs, white shorts with the same hem
 Away:{shorts:'#fbfbfb',hem:tatranHem,trim:neck=>kitLine(`M63 6${neck}`,'#cf1420',3.2)+kitLine('M5 36l15 8M95 36l-15 8','#cf1420',3)+kitLine('M3.6 39l15 8M96.4 39l-15 8','#111',2.4)},
 // all black, two pale stripes and white gloves
 Goalie:{shorts:'#151518',trim:(neck,back)=>(back?'':kitLine('M48 14v22M52 14v22M48 88v19M52 88v19','#9aa2b1',1.2))+kitLine(`M63 6${neck}`,'#33363d',3)+kitFill('M4 86l14 3-1 6-5 4-8-3-1-6ZM96 86l-14 3 1 6 5 4 8-3 1-6Z',back?'#2b2e35':'#d5d9e2')}
};
const KITS={'Tatran Střešovice':{home:['#cf1420','#111111'],away:['#fbfbfb','#cf1420'],art:TATRAN_ART,goalie:['#151518','#151518']},
 'FAT PIPE Florbal Chodov':{home:['#1d5fb8','#ffffff'],away:['#ffffff','#1d5fb8']},
 '1. SC Vítkovice':{home:['#14248c','#ffffff'],away:['#dcf51e','#141a3c'],goalie:['#121318','#2a9be8'],
  art:{Home:{shorts:'#0e1652',trim:()=>sidePanels('#ffffff')},Away:{shorts:'#dcf51e',trim:()=>sidePanels('#141a3c')}}}};
function kitsOf(name){
 // a junior side with a name of its own wears its club's colours
 name=mainName(name);
 const known=KITS[name],[a,b]=hallColours(name);
 const home=known?known.home:[a,b],away=known?known.away:['#ffffff',a];
 // the goalkeeper has to stand out from both
 const goalie=['#f5d21f','#27b36a','#f2711c','#8b4fd1'].find(c=>![...home,...away].some(x=>kitNear(x,c)))||'#f5d21f';
 return{known:!!known,keeper:!!known?.goalie,art:known?.art||{},list:[['Home',home],['Away',away],['Goalie',known?.goalie||[goalie,'#141414']]]};
}
const kitRgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const kitNear=(x,y)=>/^#[0-9a-f]{6}$/i.test(x)&&Math.hypot(...kitRgb(x).map((v,i)=>v-kitRgb(y)[i]))<110;
const sidePanels=c=>kitFill('M23 42l8 3v62l-9-1ZM77 42l-8 3v62l9-1Z',c)+kitLine('M5 36l15 8M95 36l-15 8',c,4);
// the names on a club's kit: your signed sponsors, or made-up ones that stay the same for each other club
function kitSponsors(name){
 if(name===G.clubs[0].name)return SPONSOR_SLOTS.map(([k])=>signedDeal(k)?.name||'');
 const h=nameHash(name);
 return SPONSOR_SLOTS.map((_,i)=>SPONSOR_NAMES[(h+i*7)%SPONSOR_NAMES.length]);
}
// text on a kit, squeezed when it would not fit
const kitText=(t,x,y,size,width,colour,weight=800,font,edge)=>t?`<text x="${x}" y="${y}" text-anchor="middle" font-family="${font?`'${font.family}',`:''}Inter,Segoe UI,sans-serif" font-weight="${font?.weight||weight}" font-size="${size*(font?.scale||1)}" fill="${colour}"${edge?` style="stroke:${edge};stroke-width:2"`:''}${t.length*size*(font?font.cw*font.scale:.62)>width?` textLength="${width}" lengthAdjust="spacingAndGlyphs"`:''}>${t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`:'';
function kitMark(t,x,y,size,width,colour,weight){
 folderLogo('sponsor:'+t);
 const url=LOGOS.get('sponsor:'+t);
 if(!url)return kitText(t,x,y,size,width,colour,weight);
 return`<image href="${url}" x="${x-width/2}" y="${y-size*1.05}" width="${width}" height="${size*1.35}" preserveAspectRatio="xMidYMid meet" style="filter:brightness(0)${colour==='#fff'?' invert(1)':''}"/>`;
}
// Tatran's sponsors, each of which can be given its own logo
const tatranSponsors=()=>[...new Set([...Object.values(TATRAN_NAMES).flatMap(k=>[...k.shirt,...k.shorts]),...TATRAN_BACK.top,...TATRAN_BACK.bottom].map(r=>r[0]))].sort((a,b)=>a.localeCompare(b,'cs'));
function sponsorLogoBox(){
 if(!isOwner||!logoStore||!logoFiles)return'';
 const list=tatranSponsors(),esc2=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 if(!list.includes(logoTeam.slice(8))||!logoTeam.startsWith('sponsor:'))logoTeam='sponsor:'+list[0];
 const done=list.filter(n=>logoDocs['sponsor:'+n]);
 return`<details class="tc-logos" ${logoNote||done.length?'open':''}><summary>Sponsor logos <small>only you can upload</small></summary>
 <p>Use a picture with a see-through background. It is printed white on dark kits and black on white ones. Upload only logos you are allowed to use; everyone who opens the game signed in to Claude sees them.</p>
 <div class="filters"><label>Sponsor<select data-logoteam="1">${list.map(n=>`<option value="${esc2('sponsor:'+n)}" ${'sponsor:'+n===logoTeam?'selected':''}>${esc2(n)}</option>`).join('')}</select></label>
 <label>Picture<input type="file" id="logoFile" accept="image/png,image/webp,image/svg+xml"></label><button class="go" data-logoup="1">Upload logo</button></div>
 ${logoNote?`<b>${esc2(logoNote.replace('sponsor:',''))}</b>`:''}
 ${done.map(n=>`<button class="mini" data-logodel="${esc2('sponsor:'+n)}">Remove ${esc2(n)}</button>`).join(' ')}</details>`;
}
const inkOn=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))return'#fff';const[r,g,b]=kitRgb(c);return r*.3+g*.59+b*.11>150?'#111':'#fff';};
// a long name goes on two lines, split at the space nearest the middle
function kitLines(t,x,y,size,width,colour,weight){
 const cuts=[...t.matchAll(/ /g)].map(m=>m.index);
 if(!cuts.length||t.length*size*.6<=width)return kitText(t,x,y,size,width,colour,weight);
 const at=cuts.sort((a,b)=>Math.abs(a-t.length/2)-Math.abs(b-t.length/2))[0];
 return kitText(t.slice(0,at),x,y,size,width,colour,weight)+kitText(t.slice(at+1),x,y+size*1.05,size,width,colour,weight);
}
function kitBadge(name,x,y){
 const html=crest(name,9),url=LOGOS.get(mainName(name));
 return url?`<image href="${url}" x="${x}" y="${y}" width="14" height="14"/>`:`<g transform="translate(${x} ${y})">${html}</g>`;
}
// the wearer's name and number, for a kit that is a picture: where they go on each half
function kitPrint(name,label,player){
 if(!player)return[];
 const surname=player.name.split(' ').pop().toUpperCase(),num=String(player.num||(label==='Goalie'?1:10));
 const own=name==='Tatran Střešovice'&&label==='Goalie';
 const wear=WEAR[name]?.[label]||{},ink=wear.ink;
 const names=kitFont(name,'name'),digits=kitFont(name,label==='Goalie'&&KIT_TYPE[name]?.gnum?'gnum':'num'),edge=wear.edge;
 const rows=[{back:false,t:num,x:37,y:32,size:8,width:11,ink,...wear.front,font:digits},
  {back:true,t:surname,x:50,y:own?68:38,size:own?11:10.5,width:own?40:48,ink,font:names},
  {back:true,t:num,x:50,y:own?54:74,size:own?28:36,width:own?40:46,ink,font:digits,edge}];
 // Sparta puts the name under the number; Chodov has both inside the shield, the name on a band
 if(name==='ACEMA Sparta Praha'){Object.assign(rows[2],{y:66,size:37});Object.assign(rows[1],{y:79,size:11.5});}
 if(name==='FAT PIPE Florbal Chodov'&&label!=='Goalie'){
  const home=label==='Home',blue='#0e2c96';
  Object.assign(rows[2],{y:61,size:27,width:32,ink:home?blue:'#fff'});
  Object.assign(rows[1],{y:73,size:7.5,width:32,ink:home?'#fff':blue,band:home?blue:'#fff'});
 }
 // keepers whose shirt has a maker's mark high on the back wear the name under it
 if(label==='Goalie'&&(name==='Florbal Vary Bohemians'||name==='Kanonýři Kladno')){rows[1].y=46;rows[2].y=78;rows[2].size=30;}
 // Tatran's shirts have the number above the name
 if(name==='Tatran Střešovice'&&label!=='Goalie'){rows[2].y=62;rows[2].size=34;rows[1].y=75;rows[1].size=9.5;}
 // Vítkovice has the name under the number, above the carrier's mark
 if(name==='1. SC Vítkovice'&&label!=='Goalie'){rows[2].y=60;rows[1].y=73;}
 if(name==='FBC Ostrava'&&label!=='Goalie')rows[1].y=41;// below the insurer's block, so accents show
 return rows;
}
// the lettering as it is printed: no dark rim, and a band behind the name where the shirt has one
const kitRows=(rows,dx)=>rows.map(r=>(r.band&&r.t?`<rect x="${r.x+dx(r)-r.width/2-2}" y="${r.y-r.size*.9}" width="${r.width+4}" height="${r.size*1.15}" fill="${r.band}"/>`:'')+kitText(r.t,r.x+dx(r),r.y,r.size,r.width,r.ink||'#fff',900,r.font,r.edge)).join('');
const kitPicture=(file,label,print)=>`<svg class="kitfile" viewBox="0 0 206 186" role="img" aria-label="${label} kit"><image href="${file}" width="206" height="186"/><g paint-order="stroke">${kitRows(print,r=>r.back?106:0)}</g></svg>`;
// who is on the back: the club's best grown-up player for that position
function kitPlayer(list,keeper,name){
 const fit=list.filter(p=>!!p.gk===keeper&&p.age>=18).sort((a,b)=>rating(b)-rating(a));
 // Tatran's goalie kit is Kříž's, as in the photo, while he is at the club
 return keeper&&name==='Tatran Střešovice'&&fit.find(p=>p.name.endsWith(' Kříž'))||fit[0];
}
// The kits the game draws itself: one of six cuts for each club, the same one home and away, in
// the manner of the real shirts, with no sponsors on them.
let kitClips=0;
function kitDesign(name,label,body,trim,back){
 const goalie=label==='Goalie',style=nameHash(name)%6,neck=back?KIT_BACK:KIT_NECK;
 const accent=kitNear(body,trim)?inkOn(body):trim,pale=inkOn(body)==='#fff'?'#fff':'#000';
 const mirror=d=>`<g transform="translate(100 0) scale(-1 1)">${d}</g>`,both=d=>d+mirror(d);
 const collar=kitLine(`M63 6${neck}`,accent,3.2);
 let under='',over='';
 if(goalie){
  // keepers: coloured sleeves or a band round each, both with a coloured yoke
  if(style%2)under=both(kitFill('M17 13 4 86l14 3 7-49-1-30Z',accent))+both(kitFill('M20 11 37 6l-7 22Z',trim));
  else under=both(kitLine('M6 42l17 3',accent,2.6))+kitFill('M34 8Q50 22 66 8L63 6Q50 16 37 6Z',accent);
 }else if(style===0){// arrows down the shoulders
  under=both([0,1,2,3,4].map(i=>kitLine(`M${32-i*5.8} ${8+i*5.4}l-.4 5.4-5.2-.6`,accent,1.9)).join(''));
 }else if(style===1){// fine waves all over, the shoulders in the second colour
  under=[...Array(13)].map((_,i)=>`<path d="M0 ${30+i*6.4}q6-4 12 0${'t12 0'.repeat(8)}" fill="none" stroke="${pale}" stroke-width=".8" opacity=".22"/>`).join('')
   +both(kitFill('M0 0H40L24 26 0 46Z',accent));
 }else if(style===2){// a field of triangles
  const tri=[];for(let r=0;r<7;r++)for(let c=0;c<9;c++){const x=c*13-6,y=r*17,o=((r*5+c*3+style)%5)*.055;
   tri.push(`<path d="M${x} ${y}h13l-6.5 17Z" fill="#fff" opacity="${o.toFixed(3)}"/><path d="M${x+6.5} ${y+17}l6.5-17 6.5 17Z" fill="#000" opacity="${(.24-o).toFixed(3)}"/>`);}
  under=tri.join('');
 }else if(style===3){// raglan sleeves
  under=both(kitFill('M37 6 17 13 3 40l15 8 5-10Q26 20 37 6Z',accent));
 }else if(style===4){// a skyline along the hem
  under=kitFill('M10 120V98h9v-8l3-9 3 9v12h8v-7l5-6 5 6v4h6V84l2-8 2 8v15h7v-5h9v8h5V82l3-7 3 7v16h12v22Z',accent==='#fff'?'#e8ebf2':'#111')
   +kitFill('M30 0 8 100h22ZM70 0l22 100H70Z','rgba(255,255,255,.08)');
 }else{// broad side panels and sleeve ends
  over=sidePanels(accent);
 }
 const id=`kc${++kitClips}-${nameHash(name+label+back).toString(36)}`;
 return{clip:id,under,over:over+collar};
}
function kitSvg(name,label,[body,trim],art,player,back){
 const tatran=name==='Tatran Střešovice';
 const goalie=label==='Goalie';
 const shape=(goalie?GOALIE_SHIRT:KIT_SHIRT).replace(KIT_NECK,back?KIT_BACK:KIT_NECK),neck=back?KIT_BACK:KIT_NECK;
 const legs=goalie?GOALIE_PANTS:KIT_SHORTS,lower=art?.shorts||(goalie||(nameHash(name)>>3)%2?body:'#141418');
 const ink=inkOn(body),low=inkOn(lower),edge=d=>kitLine(d,'#aab2c2',.8),design=art?null:kitDesign(name,label,body,trim,back);
 const lines=(rows,width)=>rows.map(([t,y,size])=>kitMark(t,50,y,size,width,ink,800)).join('');
 // his number from the squad numbers
 const num=player?.num||(goalie?1:10);
 let print;
 if(back){
  const surname=player?player.name.split(' ').pop().toUpperCase():'';
  print=tatran&&goalie?tatranPiping()+tatranLegs()+tatranGoalieBack(surname,String(num)):(tatran&&!goalie?lines(TATRAN_BACK.top,36):'')+kitText(surname,50,38,9,48,ink,900)+kitText(String(num),50,73,34,46,ink,900)+(tatran&&!goalie?lines(TATRAN_BACK.bottom,38):'');
 }else{
  const own=tatran?TATRAN_NAMES[label]:null;
  print=kitText(String(num),37,32,8,11,ink)+kitBadge(name,56,23)+(own?lines(own.shirt,41)+own.shorts.map(([t,x,y])=>kitMark(t,x,y,5,22,low,800)).join('')
   :'');
 }
 // badges on the shorts, as on the real ones
 const small=!art&&!back?`<g transform="translate(29 143) scale(.62)">${kitBadge(name,0,0)}</g>`:'';
 return`<svg class="kit" viewBox="0 0 100 186" aria-hidden="true">${kitFill(legs,lower)}${goalie?'':art?.hem?art.hem():''}${edge(legs)}${small}${kitFill(shape,body)}${design?`<clipPath id="${design.clip}"><path d="${shape}"/></clipPath><g clip-path="url(#${design.clip})">${design.under}</g>${design.over}`:art.trim(neck,back)}
 ${print}${edge(shape)}</svg>`;
}

// Website copy only: pictures in kits/<league>/<team>/ replace the drawn kit.
const KIT_FOLDERS={'regionalni-liga-muzu-skupina-1':'att-gorily-plzen-b fbc-nyrany fbc-plzen-b fbc-rokycany fbs-slavia-plzen-b florbal-tachov sk-jiskra-domazlice t-j-sokol-koterov',
 'regionalni-liga-muzu-skupina-2-a':'ask-lovosice-lfp fbc-ddm-kati-kadan-b fbc-jazzmani-zatec-legendy fbc-vipers-most fd-teplice-b florbal-bk-real-roudnice florbal-jirkov florbal-usti-b gms-florbal-chomutov-b sportklub-florbal-most tj-lokomotiva-louny',
 'regionalni-liga-muzu-skupina-2-b':'fbc-liberec-b fbc-panthers-liberec-b fbk-gladiators-ceska-lipa-mimon florbal-jablonec-b sc-podjestedi-c-dub t-k-s-tj-turnov-b usk-slavia-liberec',
 'regionalni-liga-muzu-skupina-3':'acema-sparta-praha-b amix-florbal-mb-u23-b fat-pipe-traverza florbal-neratovice florbalova-akademie-mb panthers-praha-boys sk-alien-nation-cernosice sk-dvojka-praha ssk-future tatran-stresovice-b tj-sokol-dobris tj-sokol-kralovske-vinohrady-c wizards-praha-10-b',
 'regionalni-liga-muzu-skupina-4':'ba-sokoli-pardubice-b fbc-skutec fbc-sokol-predmerice-n-l fbk-kobra-tatran-hostinne fbk-tj-avj-svitavy fbs-vsestary-b klub-spv-slovan-pardubice orel-prelouc orel-rtyne-v-podkrkonosi-b tj-jablonne-nad-orlici tj-sokol-dvur-kralove-b',
 'regionalni-liga-muzu-skupina-5-vysocina':'andone-sk-jihlava ask-bystrice-n-p fbk-abus-gastro-rancirov florbal-erupting-dragons-b hippos-zdar-nad-sazavou-b pacovsti-honzici pskc-okrisky sk-rytiri-mb snipers-trebic spartak-pelhrimov-b',
 'regionalni-liga-muzu-skupina-5-jizni-cechy':'1-fbk-tabor fbc-doswich-milevsko-b fbc-dynamo-strakonice fbc-lisky-pisek-b fbc-santos-jiskra-trebon fbc-spartak-kaplice fbc-stiri-ceske-budejovice-b fbc-strakonice-b florbal-jindrichuv-hradec-b sk-metak-ceske-budejovice tj-sokol-chynov',
 'regionalni-liga-muzu-skupina-6':'aligators-sokol-bucovice-b bulldogs-brno-b fbc-destila-slavkov fbc-sokol-ivanovice-na-hane hattrick-brno-b hornets-brno-b panthers-otrokovice-b svc-luhacovice troopers-c vsk-vut-skurut-hai-brno zlin-lions-b',
 'regionalni-liga-muzu-skupina-7':'fa-sxmrld-prostejov fbc-cannibals-lipnik fbc-kovo-km-frydek-mistek fbc-prerov-u23-b fbk-jesenik s-k-p-e-m-a-opava saros-olomouc sk-k2-prostejov tj-slovan-havirov tj-sokol-senov torpedo-havirov-b',
 'karlovarska-a-plzenska-liga-muzu':'att-gorily-plzen-c ddm-stod fbc-nyrany-b fbc-rokycany-b fbs-slavia-plzen-nedelni-rezane florbal-sokolov florbal-tachov-b sc-florbal-cheb-b sk-jiskra-domazlice-b sport-club-klatovy sport-club-klatovy-b svki-plzen t-j-sokol-susice',
 'liberecka-liga-muzu':'fbc-bestie-ceska-lipa-c fbc-novoborsko-ceska-lipa-e fbc-panthers-liberec-c fbc-sluknovsko-ceska-lipa-d florbal-jablonec-c sc-podjestedi-c-dub-b scc-semily t-k-s-sokol-koberovy-b usk-slavia-liberec-b vlci-sfbk-frydlant',
 'ustecka-liga-muzu':'ask-lovosice-lfp-b fbc-vipers-most-b fbk-prty fd-teplice-c florbal-bk-real-roudnice-b florbal-decin-b mocni-tuleni-podborany-b sportklub-florbal-most-b tj-lokomotiva-louny-b',
 'ph-a-sc-liga-muzu-skupina-a':'acema-sparta-praha-c fbc-draci-ricany-b fbc-vhst-kutna-hora-b florbal-tj-kobylisy-b ft-sokol-praha-brevnov las-plantas lhokamo-praha medojedi-sedlcany prague-tigers sokol-benatky-n-j tatran-stresovice-c tbc-engineers-horomerice vsk-mff-uk-praha',
 'ph-a-sc-liga-muzu-skupina-b':'black-angels-benfika blue-horses-stochov fat-pipe-traverza-b-youngstars fbc-red-dragons-horovice fbk-vosy-praha fbs-florbal-bohemians-b floorball-club-falcon-bu21 ibk-kubansky-klan kanonyri-kladno-b lev-lysa panthers-praha-c-power sokol-rudna-b wizards-praha-10-c',
 'kralovehradecka-liga-muzu':'fbc-kamat-dobruska-b fbc-sokol-chlumec-nad-cidlinou fbc-trutnov-selma-b fbk-draci-horice fbk-jicin-b fbk-kostelec-nad-orlici florbal-hradec-kralove-b sokol-nova-paka spindl-ubals-tj-spartak-vrchlabi tj-sokol-jaromer-b',
 'pardubicka-liga-muzu':'1-fbc-policka fbc-letohrad-b fbc-titani-usk-pardubice fbk-orlicko-trebovsko-b fbk-pirati-sokol-chrudim ftc-vysoke-myto-c haga-pardubice-b san-piego-excellent',
 'jihoceska-liga-muzu':'1-fbk-tabor-b ak-cb-florbal-sindlovy-dvory banes-florbal-sobeslav-b fa-ceske-budejovice-b fa-ceske-budejovice-c fbc-doswich-milevsko-c fbc-rytiri fbc-sokol-vodnany fbc-spartak-kaplice-b fbc-stiri-ceske-budejovice-c t-j-sokol-lisov tj-netolice-1892-rafani tj-sumavan-vimperk',
 'liga-vysociny-muzu':'ask-bystrice-n-p-b fbc-salamandra florbal-telc orel-knezice sk-juvenis-pribyslav sklo-bohemia-svetla-n-s snipers-trebic-b tj-centropen-dacice-b',
 'jihomoravska-liga-muzu':'aligators-f-a-t-r-dubnany-c fbc-panthers-pohorelice florbal-kurim hornets-brno-c k1-florbal-zidenice-galaxy orel-dolni-bojanovice-breclav shooters-beta-brno sokol-brno-i-gullivers-b tj-sokol-letovice troopers-delta vsk-vut-brno-shm-ujezd-u-brna-b',
 'zlinska-liga-muzu':'fbc-orel-uhersky-brod fbc-slovacko fbc-slusovice fbk-spartak-hluk-b fbk-spartak-hluk-u23-c fbk-uruz-valasske-mezirici florbal-holesov sfk-kozel-pocenice sfk-kozel-pocenice-b zlin-lions-c',
 'moravskoslezska-liga-muzu':'1-fbk-eagles-orlova-b 1-fbk-srsni-roznov-b fbc-bazinga-ostrava fbc-intevo-trinec-b fbc-letka-b fbc-tigers-poruba fbc-vikings-koprivnice-b furtfit-fbc-pirates-ostrava paskov-saurians sk-domaslavice tj-slovan-havirov-b',
 'olomoucka-liga-muzu':'asper-sumperk-b fa-sxmrld-prostejov-b fbc-drozdin fbc-falcons-sternberk-b fbc-hranice-b fbc-mohelnice-b fbc-playmakers-prostejov fbc-tj-tatran-litovel fbs-olomouc-b sk-k2-dim-mak-prostejov-b',
 '1-liga':'ask-orka-stara-boleslav asper-sumperk black-angels butchis fbc-vikings-koprivnice fbs-olomouc fbs-slavia-plzen florbal-respect-hradec-kralove panthers-otrokovice tj-sokol-kralovske-vinohrady tj-znojmo torpedo-havirov wizards-praha-10 zlin-lions',
 'divize-a':'fbc-barracudas-slany fbc-ceska-lipa-b fbc-ddm-kati-kadan fbc-panthers-liberec fd-teplice florbal-jablonec mocni-tuleni-podborany sc-florbal-cheb sk-bivoj-litvinov sk-slavia-praha-florbal t-k-s-sokol-koberovy t-k-s-tj-turnov',
 'divize-b':'banes-florbal-sobeslav fa-ceske-budejovice fbc-plzen fbc-stiri-ceske-budejovice fbc-strakonice fbs-florbal-bohemians florbal-jindrichuv-hradec olymp-florbal sk-florbal-benesov sokol-rudna t-b-c-kraluv-dvur tj-centropen-dacice',
 'divize-c':'fbc-kamat-dobruska fbc-pitbulls-kolin fbc-trutnov-selma fbk-jicin fbs-vsestary florbal-primator-nachod-b haga-pardubice ibk-holice orel-rtyne-v-podkrkonosi tj-sokol-dvur-kralove tj-sokol-jaromer tj-sokol-kralovske-vinohrady-b',
 'divize-d':'aligators-klobouky fbc-gepardi-brno fbc-letohrad fbc-mohelnice fbk-atlas-blansko fbk-orlicko-trebovsko florbal-erupting-dragons florbal-litomysl-b hippos-zdar-nad-sazavou tigers-hodonin tj-hodonice troopers-b',
 'divize-e':'1-fbk-srsni-roznov fbc-aga24-cesky-tesin fbc-hranice fbc-orca-krnov fbc-spartak-bilovec fbc-sternberk fbc-zs-unicov fbk-horni-sucha kayaku-florbal-vsetin mvil-ostrava warriors-novy-jicin z-f-k-petrovice',
 'narodni-liga-vychod':'1-fbk-eagles-orlova fbc-intevo-trinec fbc-letka fbc-prerov fbk-spartak-hluk florbal-litomysl florbal-primator-nachod ftc-vysoke-myto hornets-brno sokol-brno-i-gullivers spartak-pelhrimov troopers',
 'narodni-liga-zapad':'att-gorily-plzen fat-pipe-start98 fbc-doswich-milevsko fbc-draci-ricany fbc-lisky-pisek fbc-vhst-kutna-hora floorball-club-falcon florbal-decin florbal-tj-kobylisy gms-florbal-chomutov kralupy-wolves panthers-praha',
 'superliga':'1-sc-vitkovice acema-sparta-praha ba-sokoli-pardubice bulldogs-brno fat-pipe-florbal-chodov fbc-ceska-lipa fbc-liberec fbc-ostrava florbal-mb florbal-usti florbal-vary-bohemians hattrick-brno kanonyri-kladno tatran-stresovice'};
const KIT_FILES=new Map();
let kitTimer=0;
// a kit file that came with the game carries a mark of its own content; while that still fits,
// the file is untouched and the card draws the kit itself, with today's names and numbers
const kitUntouched=text=>{const m=text.match(/ data-made="(\d+)"/);return!!m&&nameHash(text.replace(m[0],'').replace(/\s/g,''))===+m[1];};
// the same for the png files that came with the game: kits/made.json holds a mark of each
let kitMade=null;
const byteHash=bytes=>{let h=2166136261;for(const x of bytes)h=Math.imul(h^x,16777619);return h>>>0;};
function kitShipped(url){
 kitMade=kitMade||fetch('kits/made.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
 return Promise.all([kitMade,fetch(url,{cache:'no-cache'}).then(r=>r.arrayBuffer())]).then(([made,file])=>made[url]===byteHash(new Uint8Array(file))).catch(()=>false);
}
function kitBase(name,label){
 if(typeof JRL_MAIN!=='undefined')name=JRL_MAIN[name]||name;
 const team=logoFile(name),league=Object.keys(KIT_FOLDERS).find(l=>KIT_FOLDERS[l].split(' ').includes(team))
  // a B team can be in the game without its main team, and some clubs only have juniors
  ||logoFile((divOf((G.clubs.find(c=>c.name===name)||G.clubs.find(c=>mainName(c.name)===name))?.div)||REG_LEAGUE).name);
 return`kits/${league}/${team}/${label.toLowerCase()}`;
}
// the address of a changed or added kit picture, or null when the game's own drawing applies
// (on the website it takes a few questions to the server to find one, so the answer is kept until the page is loaded again)
const KIT_LOADS=new Map();
function kitLoad(name,label){
 if(window.claude)return Promise.resolve(kitAsset(name,label));
 if(typeof Image==='undefined')return Promise.resolve(null);
 const key=name+'|'+label,known=KIT_LOADS.get(key);
 if(known)return known;
 const found=kitSearch(name,label);
 KIT_LOADS.set(key,found);found.then(url=>{if(!url)KIT_LOADS.delete(key);});
 return found;
}
function kitSearch(name,label){
 const base=kitBase(name,label);
 return new Promise(done=>{
  const attempt=([ext,...rest])=>{
   if(ext){const img=new Image(),url=`${base}.${ext}`;img.onload=()=>{
    if(ext!=='png'||!location.protocol.startsWith('http'))return done(url);
    kitShipped(url).then(same=>same?attempt(rest):done(url));
   };img.onerror=()=>attempt(rest);img.src=url;return;}
   if(!location.protocol.startsWith('http'))return done(null);
   fetch(base+'.svg').then(r=>r.ok?r.text():null).then(t=>done(t&&/<svg[\s>]/.test(t)&&!kitUntouched(t)?base+'.svg':null)).catch(()=>done(null));
  };
  attempt(['png','jpg']);
 });
}
// a kit picture that turns out not to open is given up, and the game's own drawing takes its place
const KIT_BAD=new Set();
document.addEventListener('error',e=>{
 const t=e.target,url=t?.closest?.('.kitfile')&&t.getAttribute('href');
 if(url&&/^(kits\/|\/_blob\/)/.test(url)&&!KIT_BAD.has(url)){KIT_BAD.add(url);clearTimeout(kitTimer);kitTimer=setTimeout(redraw,60);}
},true);
function kitFile(name,label){
 const url=kitFound(name,label);return url&&!KIT_BAD.has(url)?url:null;
}
function kitFound(name,label){
 if(window.claude)return kitAsset(name,label);
 if(typeof Image==='undefined')return null;
 const base=kitBase(name,label);
 if(KIT_FILES.has(base))return KIT_FILES.get(base);
 KIT_FILES.set(base,null);
 const use=url=>{KIT_FILES.set(base,url);clearTimeout(kitTimer);kitTimer=setTimeout(redraw,150);};
 kitLoad(name,label).then(url=>{if(url)use(url);});
 return null;
}

function kitRow(name,list){
 const k=kitsOf(name);
 return`<div class="tc-kits"><div class="kits">${k.list.map(([label,c])=>{const p=kitPlayer(list,label==='Goalie',name),file=kitFile(name,label);return`<figure><div>${file?kitPicture(file,label,kitPrint(name,label,p)):[false,true].map(back=>kitSvg(name,label,c,k.art[label],p,back)).join('')}</div><figcaption>${label}</figcaption></figure>`;}).join('')}</div>${name==='Tatran Střešovice'?sponsorLogoBox():''}</div>`;
}
