// original crests made from each team's initials; none copies a real club logo
const CREST_COLORS=[['#c8323c','#ffffff'],['#1f5fbf','#ffffff'],['#17805a','#ffffff'],['#f2b417','#14161c'],['#6b3fb5','#ffffff'],['#e86a1c','#14161c'],['#0f8a99','#ffffff'],['#222a3a','#ffc400'],['#8c1f4b','#ffffff'],['#e8edf4','#1b3a6b'],['#3a7d22','#fff3b0'],['#0b3d91','#ffd23f']];
// The colours the clubs really wear, as their own logos have them: shirt and second colour. The crests the game draws,
// the kits and the seats follow them; a club that is not listed has colours of the game's own
const CLUB_COLOURS=Object.fromEntries((`ASK Orka Stará Boleslav=15171affffff,Asper Šumperk=0b57e8ffe000,BLACK ANGELS=121214ffffff,BUTCHIS=dc442f121212,FBC Vikings Kopřivnice=e9330d131412,FBS Olomouc=0b2f5ed61646,FBŠ Slavia Plzeň=1a1a1ad5202c,
Florbal Respect Hradec Králové=191a21b3925a,Panthers Otrokovice=0b76beffffff,TJ Sokol Královské Vinohrady=ffe60016161c,TJ Znojmo=d30729ffffff,Torpedo Havířov=fff0000c0c0c,Zlín Lions=b19a5c16150f,FbC Barracudas Slaný=0344672f93ad,
FBC DDM Kati Kadaň=a31d201c1a1d,FBC Panthers Liberec=2a2b2d2f7cc4,FD Teplice=0f1d54fec902,Florbal Jablonec=094b94ffffff,Mocní Tuleni Podbořany=01aae3f2e74e,SC Florbal Cheb=e807140c0b0b,SK Bivoj Litvínov=fdc40f2a1a0a,
SK Slavia Praha Florbal=e91a26ffffff,T.K.S. TJ Turnov=089a66ffffff,Banes Florbal Soběslav=4d9144ffffff,FA České Budějovice=2f3b84ffffff,FbC Plzeň=08446dffffff,FBC Štíři České Budějovice=292954ffffff,FBC Strakonice=15130fc3202b,
FbŠ Florbal Bohemians=166d34ffffff,Florbal Jindřichův Hradec=fcec2c3f62c8,Olymp Florbal=c6161c0e0d0d,SK Florbal Benešov=faf01804054d,Sokol Rudná=9df03f15171b,T.B.C. Králův Dvůr=fdf2000491d8,TJ Centropen Dačice=181415ffffff,
FBC KAMAT Dobruška=d41224ffffff,FBC Pitbulls Kolín=0e055cd5b170,FBC Trutnov Šelma=101012ffffff,FBK Jičín=120d17e79a2c,FBŠ Všestary=76a52c16200c,HAGA Pardubice=51b032d94190,IBK Holice=0f2a5045b4e6,
Orel Rtyně v Podkrkonoší=00943c141414,TJ Sokol Dvůr Králové=145026ffffff,TJ Sokol Jaroměř=08316bffffff,Aligators Klobouky=7cb93a1c1a1c,FBC Gepardi Brno=fce500042c8c,FBC Letohrad=121643ffffff,FBC Mohelnice=1b56cad70305,
FbK Orlicko-Třebovsko=0088caffffff,Florbal Erupting Dragons=e42829141414,Hippos Žďár nad Sázavou=f76c29ffffff,Tigers Hodonín=103053ffffff,TJ Hodonice=fddc3cdc310f,1. FBK Sršni Rožnov=fbc7091c1a18,FBC AGA24 Český Těšín=5a1f19ffffff,
FBC Hranice=ac1133ffffff,FBC ORCA Krnov=1d21301f9a55,FBC Spartak Bílovec=ef1d26121212,FBC Šternberk=1a3789f9e501,FBC ZŠ Uničov=fbf2000c0b0a,FbK Horní Suchá=b312120c9c3c,Kayaku Florbal Vsetín=ed1c25100c0c,MVIL Ostrava=ef1d260e0e0e,
Warriors Nový Jičín=e5001b161815,Z.F.K. Petrovice=fbf304095af6,1. FBK Eagles Orlová=2a7939ffffff,FBC Intevo Třinec=ce24240f0f0f,FBC Letka=2c6ab4f5bf2c,FBC Přerov=163b4bf5a50a,FBK Spartak Hluk=0c2b4bc9a75a,
Florbal Litomyšl=e7000f0176be,Florbal Primátor Náchod=dc042f17171a,FTC Vysoké Mýto=b6ca373c3c3c,Hornets Brno=e8d21d242422,Sokol Brno I Gullivers=f574232a1a12,Spartak Pelhřimov=323390ffffff,TROOPERS=84bd00101010,
ATT Gorily Plzeň=eb4e1b141414,FAT PIPE Start98=fad704111111,FBC Došwich Milevsko=2831452fa9fe,FBC Draci Říčany=009ee2ffffff,FbC Lišky Písek=d5af670f0f0f,FBC VHST Kutná Hora=850514ffffff,Floorball Club Falcon=1c1719466fb5,
Florbal Děčín=1aa7e52c292a,Florbal TJ Kobylisy=fcee030f0a14,GMS Florbal Chomutov=151213c9a184,Kralupy Wolves=15152affffff,Panthers Praha=fef0012a2829,ACEMA Sparta Praha=c800354f0417,BA Sokoli Pardubice=ee1111ffffff,
Bulldogs Brno=fb5900101212,FAT PIPE Florbal Chodov=015394ffffff,FBC Česká Lípa=061b48039cd9,FBC Liberec=2a2527ffffff,FBC Ostrava=0265b2f4d00e,Florbal MB=3291cd0f0f0f,Florbal Ústí=101010ffffff,Florbal Vary Bohemians=b67e37ffffff,
Hattrick Brno=0256a3ffffff,Kanonýři Kladno=052554d23137,1. SC Vítkovice=272f69ffffff,Tatran Střešovice=e30613111111,T.K.S. Sokol Koberovy=fbd20f2d2b2c`).split(/,\n?/).map(x=>{const[n,c]=x.split('=');return[n,['#'+c.slice(0,6),'#'+c.slice(6)]];}));
const clubColours=name=>Object.prototype.hasOwnProperty.call(CLUB_COLOURS,name)?CLUB_COLOURS[name]:null;
const CREST_SHAPES=[
 'M4 4H36V21C36 30 29 35 20 38C11 35 4 30 4 21Z',
 'M20 2A18 18 0 1 1 19.9 2Z',
 'M20 2L36 11V29L20 38L4 29V11Z',
 'M10 3H30Q37 3 37 10V30Q37 37 30 37H10Q3 37 3 30V10Q3 3 10 3Z',
 'M11 3H29L37 11V29L29 37H11L3 29V11Z'];
const CREST_SKIP=/^(fbc|fbk|fbš|fsc|tj|sk|sc|fk|fc|z\.f\.k\.|florbal|floorball|sportovní|klub|the|v|nad|pod)$/i;
const CRESTS=new Map(),LOGOS=new Map();
function nameHash(name){let h=2166136261;for(const ch of name){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0;}return h;}
function crestInitials(name){
 const all=name.split(/[\s\-]+/).filter(w=>/^\p{L}/u.test(w)),own=all.filter(w=>!CREST_SKIP.test(w)),w=own.length?own:all;
 if(!w.length)return'?';
 return(w.length===1?w[0].slice(0,2):w.slice(0,3).map(x=>x[0]).join('')).toUpperCase().replace(/[<>&"]/g,'');
}
// Website copy only: a picture in the logos folder, named after the club, replaces its crest.
const logoFile=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const TRIED=new Set(),SEARCH=new Map();
let logoTimer=0;
// a B team and a youth team wear the main team's logo
// reserve teams that do not carry their main club's name: [the main club, which of its teams]
const PAIRED={'Florbal Hradec Králové B':['Florbal Respect Hradec Králové','B'],'AMIX Florbal MB U23 B':['Florbal MB','B'],'FBC Přerov U23 B':['FBC Přerov','B'],
 'FBK Spartak Hluk U23 C':['FBK Spartak Hluk','C'],'FBC Falcons Šternberk B':['FBC Šternberk','B'],'SK K2 Dim Mak Prostějov B':['SK K2 Prostějov','B'],
 'VSK VUT Brno - SHM Újezd u Brna B':['VSK VUT Skurut Hai Brno','B'],'FBC Bestie Česká Lípa C':['FBC Česká Lípa','C'],'FBC Šluknovsko Česká Lípa D':['FBC Česká Lípa','D'],'FBC Novoborsko Česká Lípa E':['FBC Česká Lípa','E'],
 'Panthers Praha Boys':['Panthers Praha','B'],'Panthers Praha C-POWER':['Panthers Praha','C'],'Floorball Club Falcon BU21':['Floorball Club Falcon','B'],'Black Angels Benfika':['BLACK ANGELS','B'],
 'FAT PIPE Traverza B youngstars':['FAT PIPE Traverza','B'],'FBŠ Slavia Plzeň Nedělní Řezané':['FBŠ Slavia Plzeň','C'],'TROOPERS Delta':['TROOPERS','D'],
 'Aligators Sokol Bučovice B':['Aligators Klobouky','B'],'Aligators F.A.T.R. Dubňany C':['Aligators Klobouky','C']};
// a junior team under another name that is a club's second junior side
const JUNIOR_SIDES={'Florbal Hodonín':['Tigers Hodonín','B']};
const PAIR_NAMES=new Map(Object.entries(PAIRED).map(([n,[m,x]])=>[m+'|'+x,n]));
// the main club of a reserve team and its letter, or null for a main club
const pairOf=name=>{if(PAIRED[name])return PAIRED[name];const x=name.slice(-2);return x===' B'||x===' C'?[name.slice(0,-2),x[1]]:null;};
// what a club's B, C, D or E team is called; a D or E team exists only where it is listed above
const reserveName=(main,x)=>PAIR_NAMES.get(main+'|'+x)||(x==='B'||x==='C'?main+' '+x:null);
const mainName=name=>{const a=name.replace(/ (II|U19)$/,'');const other=PAIRED[a]||JUNIOR_SIDES[a];if(other)return other[0];const n=a.replace(/ (B|C)$/,''),known=typeof JRL_MAIN!=='undefined'?JRL_MAIN:{};return known[a]||known[n]||properName(n);};
// the junior lists write some clubs in capitals or without them
let NAME_CASE=null;
function properName(n){
 if(typeof TEAMS==='undefined')return n;
 NAME_CASE=NAME_CASE||new Map(Object.keys(TEAMS).filter(k=>!/ (B|C)$/.test(k)).map(k=>[k.toLowerCase(),k]));
 const low=n.toLowerCase();return NAME_CASE.get(low)||NAME_CASE.get(low.replace(/^(fbš|fbc) /,''))||n;
}
// the logos folder has one folder for each league, named like the kit folders. A club's logo may
// lie in any of them (it may have moved up or down since, and the cup mixes them all), so its
// own league is looked in first, then the rest, and last the logos folder itself
// regional and district leagues each have their own folder inside one for the whole level
const divFolder=d=>(d.tier===5?'regional-leagues/':d.tier===6?'district-leagues/':'')+logoFile(d.name);
function logoFolders(name){
 const all=[...DIVS.map(divFolder),...(typeof JRL!=='undefined'?Object.keys(JRL).map(k=>logoFile(jrlName(k))):[])];
 const club=typeof G!=='undefined'&&G?.clubs?.find(c=>c.name===name),own=club&&DIVS.find(d=>d.id===club.div);
 // pictures put in the old place, straight under logos, are still found for the club's own league
 const first=own?[divFolder(own),logoFile(own.name)]:[];
 return[...new Set([...first,...all,''])].map(f=>f?f+'/':'');
}
// ---- finding them ----
// A page cannot see which files a folder holds, and trying every folder and ending for a club without a logo is some
// 150 requests. So the list of files is asked for once: GitHub knows it for a website on GitHub Pages. What it said last
// time is kept in the browser and used at once. On other websites the names are tried, in the club's own league first
// and one after another, and what was found or missing is remembered as well.
const LOGO_KEY='floorball-logo-files',LOGO_ENDS=['png','jpg','svg'];
const LOGO_NOTES=(()=>{try{const n=JSON.parse(localStorage.getItem(LOGO_KEY));if(n&&n.at&&n.page===location.pathname)return n;}catch(e){}return{};})();
const keepLogoNotes=()=>{try{localStorage.setItem(LOGO_KEY,JSON.stringify({...LOGO_NOTES,page:location.pathname}));}catch(e){}};
let logoHave=LOGO_NOTES.files?new Set(LOGO_NOTES.files):null;
const redrawLogos=()=>{clearTimeout(logoTimer);logoTimer=setTimeout(()=>{if(typeof quickRun!=='undefined'&&quickRun)return redrawLogos();redraw();const mark=document.querySelector('.brand .logo.own');if(mark&&typeof G!=='undefined')mark.innerHTML=crest(G.clubs[0].name,36);},150);};
// the files of the logos folder as GitHub lists them, or null
async function askGitHub(){
 const owner=/^([^.]+)\.github\.io$/.exec(location.hostname)?.[1];if(!owner)return null;
 const repo=location.pathname.split('/').filter(x=>x&&!x.endsWith('.html'))[0]||location.hostname,at=`https://api.github.com/repos/${owner}/${repo}/`;
 const ask=async path=>{const r=await fetch(at+path);if(!r.ok)throw r.status;return r.json();};
 const dir=(await ask('contents/')).find(f=>f.name==='logos'&&f.type==='dir');if(!dir)return[];
 return(await ask(`git/trees/${dir.sha}?recursive=1`)).tree.filter(f=>f.type==='blob'&&/\.(png|jpe?g|webp|svg)$/i.test(f.path)).map(f=>f.path);
}
const LOGO_LIST=(async()=>{
 if(typeof Image==='undefined'||window.claude||logoHave&&Date.now()-LOGO_NOTES.at<6e5)return;
 const late=new Promise(done=>setTimeout(done,4000,null)),answer=askGitHub().then(files=>{
  if(!files)return;
  const same=logoHave&&files.length===logoHave.size&&files.every(f=>logoHave.has(f));
  LOGO_NOTES.files=files;LOGO_NOTES.at=Date.now();keepLogoNotes();
  if(same)return;
  logoHave=new Set(files);
  // clubs looked for before the list was here, or with an older one
  LOGOS.clear();TRIED.clear();SEARCH.clear();redrawLogos();
 }).catch(()=>{});
 if(!logoHave)await Promise.race([answer,late]);
})();
const logoFrom=(name,file)=>{for(const end of LOGO_ENDS)for(const folder of logoFolders(name))if(logoHave.has(`${folder}${file}.${end}`)&&!LOGO_BAD.has(`logos/${folder}${file}.${end}`))return`logos/${folder}${file}.${end}`;return logoNear(name,file);};
// A file whose name is not quite the one on the list still counts in the folder of the club's own league: capitals, accents
// and spaces do not matter, nor does a part left out at either end, as long as no other club could be meant
let nearList=null,nearOf=null,teamFiles=null;
function logoNear(name,file){
 if(nearOf!==logoHave){nearOf=logoHave;nearList=new Map();for(const path of logoHave){const cut=path.lastIndexOf('/')+1,folder=path.slice(0,cut),key=logoFile(path.slice(cut).replace(/\.[^.]+$/,''));(nearList.get(folder)||nearList.set(folder,[]).get(folder)).push([key,'logos/'+path.split('/').map(encodeURIComponent).join('/')]);}}
 teamFiles=teamFiles||new Set(typeof KIT_FOLDERS!=='undefined'?Object.values(KIT_FOLDERS).join(' ').split(' '):[]);
 for(const folder of[...new Set([...logoFolders(name).slice(0,2),''])]){
  const list=(nearList.get(folder)||[]).filter(([,url])=>!LOGO_BAD.has(url)),same=list.find(([key])=>key===file);if(same)return same[1];
  const near=list.filter(([key])=>key.length>5&&!teamFiles.has(key)&&(file.endsWith('-'+key)||file.startsWith(key+'-')||key.endsWith('-'+file)||key.startsWith(file+'-')));
  if(near.length===1)return near[0][1];
 }
 return null;
}
// a picture that turns out not to open (not on the website yet, or taken away again) is given up for its drawn crest
const LOGO_BAD=new Set();
document.addEventListener('error',e=>{
 const t=e.target,name=t?.matches?.('img.crest')&&t.dataset.club,url=name&&t.getAttribute('src');
 if(url?.startsWith('blob:')){LOGOS.delete(name);return redrawLogos();}
 if(!url||!url.startsWith('logos/')||LOGO_BAD.has(url))return;
 LOGO_BAD.add(url);LOGOS.delete(name);if(LOGO_NOTES.hit?.[name])delete LOGO_NOTES.hit[name];redrawLogos();
 // a drawing (svg) saved under the name of a picture: the browser opens it only when told what it is
 if(!/\.svg$/i.test(url))fetch(url).then(r=>r.ok?r.text():'').then(t=>{if(/<svg[\s>]/i.test(t.slice(0,3000))){LOGOS.set(name,URL.createObjectURL(new Blob([t],{type:'image/svg+xml'})));redrawLogos();}}).catch(()=>{});
},true);
function folderLogo(name){
 if(typeof Image==='undefined'||window.claude||TRIED.has(name))return;
 TRIED.add(name);
 const file=logoFile(name);if(!file)return;
 const known=()=>{const url=logoFrom(name,file);if(url)LOGOS.set(name,url);return url;};
 if(logoHave){known();SEARCH.set(name,Promise.resolve());return;}
 SEARCH.set(name,LOGO_LIST.then(()=>logoHave?void(known()&&redrawLogos()):tryLogo(name,file)));
}
// No list to be had: try the names, one club after another, once the page itself has been loaded
let logoQueue=Promise.resolve();
const pageLoaded=()=>new Promise(done=>document.readyState==='complete'?done():addEventListener('load',()=>done(),{once:true}));
function tryLogo(name,file){
 const day=Math.floor(Date.now()/864e5),hit=LOGO_NOTES.hit||(LOGO_NOTES.hit={}),miss=LOGO_NOTES.miss||(LOGO_NOTES.miss={});
 if(miss[name]===day)return Promise.resolve();
 const see=url=>new Promise(done=>{const img=new Image();img.onload=()=>done(true);img.onerror=()=>done(false);img.src=url;});
 const look=async()=>{
  const folders=logoFolders(name),near=[...folders.slice(0,2),''],urls=[...(hit[name]?[hit[name]]:[]),...[near,folders].flatMap(l=>LOGO_ENDS.flatMap(end=>l.map(f=>`logos/${f}${file}.${end}`)))];
  for(const url of new Set(urls))if(await see(url)){hit[name]=url;delete miss[name];LOGOS.set(name,url);redrawLogos();break;}
  if(!LOGOS.has(name)){miss[name]=day;delete hit[name];}
  LOGO_NOTES.at=Date.now();keepLogoNotes();
 };
 if(hit[name]&&hit[name].startsWith('logos/')){LOGOS.set(name,hit[name]);redrawLogos();return Promise.resolve();}
 return logoQueue=logoQueue.then(pageLoaded).then(look).catch(()=>{});
}
// resolves once a club's logo has been found and fetched, or is known not to exist
async function logoReady(name){
 name=mainName(name);folderLogo(name);
 // a match does not wait long for a logo that has to be searched for
 await Promise.race([SEARCH.get(name),new Promise(done=>setTimeout(done,2500))]);
 const url=LOGOS.get(name);
 if(url)await new Promise(done=>{const img=new Image();img.onload=img.onerror=done;img.src=url;});
}
// every logo is drawn half as big again as the size asked for
function crest(name,size=20){
 size=Math.round(size*1.5);
 name=mainName(name);
 folderLogo(name);
 const url=LOGOS.get(name);
 if(url)return`<img class="crest" width="${size}" height="${size}" src="${url}" data-club="${name.replace(/"/g,'&quot;')}" alt="">`;
 let svg=CRESTS.get(name);
 if(!svg){
  const h=nameHash(name);
  const[a,b]=clubColours(name)||CREST_COLORS[h%CREST_COLORS.length],shape=CREST_SHAPES[(h>>>8)%CREST_SHAPES.length],t=crestInitials(name);
  const mark=[
   `<path d="M10 10H30" stroke="${b}" stroke-width="2.5"/>`,
   `<circle cx="20" cy="30.5" r="3" fill="${b}"/>`,
   `<path d="${shape}" fill="none" stroke="${b}" stroke-width="1.2" transform="translate(3 3) scale(.85)"/>`,
   `<path d="M12 29H28M15 32.5H25" stroke="${b}" stroke-width="1.6"/>`,
   `<path d="M14 11L20 7L26 11" fill="none" stroke="${b}" stroke-width="2"/>`][(h>>>16)%5];
  svg=`<path d="${shape}" fill="${a}" stroke="${b}" stroke-width="1.6"/>${mark}<text x="20" y="25" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-weight="900" font-size="${t.length>2?11:14}" fill="${b}">${t}</text>`;
  CRESTS.set(name,svg);
 }
 return`<svg class="crest" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${svg}</svg>`;
}
