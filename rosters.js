// Superliga squads from the team pages on ceskyflorbal.cz (read in December 2026, some from a stored October copy).
// Only name, age and position are real. name|age|g goalkeeper, d defender, f forward, blank not given. Under-18s are left out. Bulldogs Brno comes from bulldogs.cz (birth years).
const ROSTERS={
'Bulldogs Brno':'Martin Koudelka|21|g;David Zemánek|21|d;Michal Pešák|26|d;Filip Mazáč|22|d;Petr Vaverčák|22|d;Miroslav Kladivo|29|d;Michal Veselovský|22|d;Jakub Vitek|24|d;Marek Pařenica|19|d;Michal Valachovič|24|f;Matyáš Bohuslav Vidaillac|21|f;Martin Ján Osuský|21|f;Petr Koláčný|26|f;Filip Sedmera|25|f;Adam Vágner|22|f;Martin Svatoň|21|f;Lukáš Holásek|19|f;Dominik Novák|19|f',
'ACEMA Sparta Praha':'Matyáš Bláha|21|f;Jiří Curney|37|f;Daniel Dolejš|20|f;Radek Drba|22|f;Jakub Gruber|32|d;Viktor Hejna|21|g;Miroslav Hnojský|23|f;David Horký|23|d;Adam Kos|20|d;Mikuláš Krbec|27|f;Jan Krejča|19|f;Jakub Mádlo|24|f;Jakub Mühlfait|21|d;Christopher Nojovič|23|f;Lukáš Pešat|30|f;Jan Peška|24|f;Vítek Šimáček|20|g;Matyáš Šindler|26|f;Jan Vondruška|20|f;Michael Wertheim|20|d;Marek Zouzal|28|d',
'Tatran Střešovice':'Martin Barták|22|d;Marek Beneš|29|f;Adam Bureš|20|f;Matěj Čelakovský|21|f;Radek Hanák|28|f;Tomáš Hanák|24|f;Matěj Havlas|24|f;Petr Introvič|40|;Lev Kliment|20|g;Lukáš Kříž|25|g;Vojtěch Kucharčík|19|f;Filip Langer|24|f;Petr Majer|23|f;Milan Meliš|28|d;Ondřej Němeček|28|d;Jan Procházka|26|d;Pavel Sládeček|26|d;Patrik Šebek|26|d;Šimon Vavroušek|21|d',
'Florbal MB':'Lukáš Bauer|35|g;Dominik Beneš|25|f;Jiří Besta|27|d;Adam Delong|30|f;Ondřej Duben|20|f;Martin Feigl|20|d;Miroslav Fořt|25|d;Vojtěch Kolkop|19|g;Michal Malec|21|d;Matyáš Míka|19|f;Mikeš Motejzík|18|f;Michal Sládek|26|f;Filip Smutný|22|f;Šimon Stránský|23|f;Patrik Suchánek|36|d;Martin Tokoš|36|f;Milan Tomašík|38|f;Tomáš Týc|21|g;Jakub Vařecha|19|f;Vojtěch Wiener|23|f;Filip Zakonov|27|d;Jan Zoufalý|23|d',
'Florbal Vary Bohemians':'Filip Brynda|20|f;Jakub Buršík|25|f;Dominik Bürger|19|f;Adam Draslar|21|g;Filip Forman|24|f;Matúš Gajdoš|24|f;Marvin Germann|23|d;Maroš Giba|19|g;Maxim Grega|20|f;Jiří Hanzal|18|d;Jakub Hejzlar|23|d;Jan Hruška|19|f;Ondřej Kawulok|24|d;Jakub Klápa|20|f;Samuel Kopejtko|19|f;Matyáš Krebner|27|f;Jan Malič|23|d;Jakub Pařízek|25|d;Jaroslav Petrák|22|f;Karel Petrák|24|f;Lukáš Rada|19|f;Michal Strachota|34|f;Adam Zahraj|22|f',
'1. SC Vítkovice':'Šimon Batkovič|22|f;Lukáš Fukala|21|f;Martin Gattnar|22|f;Rostislav Gattnar|25|f;Šimon Jandák|20|d;Ondřej Jankovský|21|d;Štěpán Kaleta|24|d;Adam Kohút|26|g;Jakub Košarišťan|23|d;Lukáš Kubíček|21|d;Adam Palčinský|22|f;Michal Pažák|29|d;Matěj Prašivka|20|g;Ondřej Sidunov|25|f;Jan Sitora|20|f;David Slončík|21|f;Kacper Szałański|20|f;Matěj Šmerda|20|d;Adam Šmíd|25|f;Nikolas Vizváry|20|f',
'FAT PIPE Florbal Chodov':'Matěj Bezpalec|20|d;Martin Bohumský|19|d;Lukáš Bulíř|19|f;Tadeáš Dittrich|24|g;Elliot Festa|19|d;Vojtěch Kún|22|f;Marek Matoušek|22|d;Daniel Műck|28|g;Matěj Pašek|18|g;Matěj Pěnička|24|f;Vojtěch Petráň|19|f;Bohumil Piskáček|23|d;Bartoloměj Smolka|20|d;Tomáš Sýkora|38|d;Filip Šimek|18|f;Marek Šmíd|24|d;David Špaček|21|f;Marek Vávra|33|f;Antonín Votava|21|f',
'BA Sokoli Pardubice':'Oskar Blaha|27|g;Matěj Boček|26|f;Jakub Boček|26|f;Matouš Burian|24|f;Jan Buzík|23|g;Tomáš Dlesk|32|d;Vilém Doležal|21|f;Marek Hozman|21|f;Jakub Hromada|26|f;Vojtěch Koštialik|21|d;Daniel Ludvík|32|d;Michal Antonín Malhocký|21|d;Tuomas Markkula|24|f;Filip Neklan|27|d;Martin Obuškevič|26|d;Jakub Renčín|30|f;Matyáš Velc|25|f;Petr Vávra|20|f;Vojta Čapek|19|d;Tomáš Čáslava|25|f;Jakub Šimák|21|d;Adam Štyler|21|d',
'Kanonýři Kladno':'Matyáš Bachmaier|23|f;Vojtěch Bílek|22|d;Jakub Bohuslávek|22|f;Matěj Čermák|24|f;Martin Čermák|19|f;Jakub Dufek|23|d;Filip Eliáš|22|f;Daniel Fišer|22|f;Mikuláš Futschik|23|g;Martin Haleš|25|g;Tomáš Chroust|34|f;Tadeáš Chroust|32|d;Josef Juha|26|f;Jan Karafiát|19|f;Martin Kisugite|32|d;Jakub Kopecký|28|f;Kryštof Krbec|27|d;Adam Kučera|22|d;Matěj Kučera|19|d;Tomáš Navrátil|25|f;Matěj Netrefa|23|f;Vojtěch Novák|23|f;Ondřej Papoušek|24|f;Vojtěch Pfaur|26|f;Ferdinand Tomášek|20|d;Jakub Tošnar|20|d',
'FBC Liberec':'Filip Bergman|20|f;Matyáš Devátý|20|g;Lukáš Dolejš|21|d;Vojtěch Dufek|24|g;Jakub Faksa|21|f;Petr Faltus|19|d;Prokop Ferdan|34|f;Michal Fišera|22|d;Šimon Frontz|19|f;Daniel Grézl|20|f;Martin Horn|21|f;Petr Chlad|25|g;Vojtěch Janeček|23|d;Jakub Kárník|26|d;Jakub Kopecký|19|d;Marek Korych|24|f;Daniel Péc|21|f;Ondřej Pužman|22|f;Filip Rathouský|19|f;Matěj Stránský|20|f;Vladimír Trčka|23|f;Daniel Vik|19|f;Petr Zeman|20|f',
'FBC Česká Lípa':'Jakub Bína|28|f;Radek Dvořák|19|g;Adam Filip Hrdlička|19|d;Jakub Jirsa|35|f;Daniel Jukl|22|g;Ondřej Kopič|22|f;Albert Kouba|22|f;Radek Krajcigr|32|f;Radim Křenek|39|d;Matias Kyykoski|21|f;Radek Matouš|19|;Ladislav Pekárek|21|f;Tomáš Pšenička|24|f;Josef Sedláček|21|d;Antonín Stárek|23|d;Viktor Steinz|19|d;Lukáš Šindelář|19|f;Maxmilián Škoda|22|d;Petr Špaček|19|f;Daniel Štěrba|30|f;Václav Vavruška|26|f;Tomáš Veselý|26|f',
'Hattrick Brno':'Alex Dokládal|22|f;Jáchym Eliáš|20|d;Matyáš Gryc|19|f;Tadeáš Gryc|22|d;Vojtěch Gut|19|f;Adam Klusoň|19|f;Jonáš Kůra|26|d;Patrik Neterder|19|f;Jan Nevěděl|22|;Jakub Pechura|22|g;Jakub Procházka|28|f;Šimon Ruber|20|d;René Slezák|32|f;Jakub Tesárek|19|f;Adam Tůma|19|f;Antonín Valíček|22|;David Vodica|22|f',
'Florbal Ústí':'Jan Bauman|31|d;Matěj Dobosz|20|g;Martin Fuchsig|26|f;Martin Hanousek|23|g;Martin Hrabánek|19|f;Dominik Hrabě|25|g;Marek Kadlec|21|f;Samuli Markus Kolho|24|f;Jakub Kolstrunk|29|f;Radek Kužel|29|f;Štěpán Malý|21|f;Marek Netopilík|28|g;Samuel Olexa|22|d;Vít Pavelka|29|d;Jan Samuel Polák|21|d;Adam Roháč|19|d;Sami Silvan|25|d;Lukáš Täuber|28|d;Iven Tessmann|24|f;Atte Oskari Vaïsänen|25|f;Tomáš Vinkler|20|f;Aleš Vlach|19|f;Tadeáš Weber|19|f;Pavel Zeman|27|f',
'FBC Ostrava':'Jēkabs Berkolts|22|f;Jan Binder|37|g;Robert Grim|19|g;Lukáš Herblich|25|d;Daniel Chatrný|22|f;Jan Chmelař|20|d;Marcel Jakubec|30|d;Adam Javorský|18|f;Václav Jurdzin|28|f;Martin Kovář|19|f;Jan Kratochvil|26|f;Valters Lapinš|24|f;Vojtěch Murín|20|f;Matyáš Pawlas|18|d;Ernests Ronis|21|f;František Skořupa|19|d;Filip Šubert|23|d;Martin Tomek|20|d;Rudolfs Vilmanis|24|d;Dominik Vinárek|22|d;Matěj Vrátný|19|f;Patrik Vykoupil|18|f'
};
// real names with game-made abilities around the club's level
function realSquad(name,level){
 const list=[];
 for(const line of ROSTERS[name].split(';')){
  const[n,age,post]=line.split('|'),gk=post==='g';
  const p=makePlayer(level,gk);
  const fewest=options=>options.sort((a,b)=>list.filter(q=>q.pos===a).length-list.filter(q=>q.pos===b).length)[0];
  if(!gk)p.pos=post==='d'?fewest(['LD','RD']):post==='f'?fewest(['C','LW','RW']):rarest(list);
  list.push(withPotential(Object.assign(p,{name:n,age:+age,real:true})));
 }
 return list;
}
// a new career gets the real squads wherever we have them
function applyRosters(){
 G.clubs.forEach((c,i)=>{
  if(!ROSTERS[c.name]||c.own)return;
  if(i){fixed('squad|'+c.name,()=>{c.players=realSquad(c.name,c.level);topUp(c.players,c.level);});return;}
  const level=LEVEL[divOf(c.div).tier]+startForm(c.name);
  fixed('squad|'+c.name,()=>{G.squad=realSquad(c.name,level);topUp(G.squad,level);G.core=G.squad.length;G.reserves=false;fillReserves();});
 });
}
// Superliga clubs with a real squad carry no made-up first-team players; youth teams stay as they are
const realOnly=c=>!!c&&c.div==='L1'&&!c.own&&!!ROSTERS[c.name];
// a squad left without two goalkeepers or fifteen skaters calls up its own best juniors
function callUp(i,list){
 const c=G.clubs[i],short=gk=>list.filter(p=>!!p.gk===gk).length<(gk?2:LINES*5);
 for(const gk of[true,false])while(short(gk)){
  if(!c.youth.some(p=>!!p.gk===gk))c.youth.push(makeYouth(youthLevel(i),gk));
  const best=c.youth.filter(p=>!!p.gk===gk).sort((a,b)=>rating(b)-rating(a))[0];
  c.youth.splice(c.youth.indexOf(best),1);list.push(best);
 }
 fillYouth(c,i);
}
function dropMadeUp(){
 G.onlyReal=true;
 G.clubs.forEach((c,i)=>{
  if(!realOnly(c))return;
  const list=(i?c.players:G.squad).filter(p=>p.real);
  if(i)c.players=list;else G.squad=list;
  callUp(i,list);
 });
}
