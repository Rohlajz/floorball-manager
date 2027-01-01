// The shirts in the match: the home side in its home kit, the visitors in their away kit (or their home kit
// when the away one looks too much like the home side's). Pictures changed in the kits folders are used here too.
let matchKits=null,kitVersion=0;
const hexOf=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const kitGap=(a,b)=>Math.hypot(...kitRgb(a).map((v,i)=>v-kitRgb(b)[i]));
// the colour that covers most of a part of a kit picture
function mainShade(ctx,x,y,w,h){
 const px=ctx.getImageData(x,y,w,h).data,found=new Map();
 for(let i=0;i<px.length;i+=4){
  if(px[i+3]<128)continue;
  const key=(px[i]>>5)<<6|(px[i+1]>>5)<<3|(px[i+2]>>5),f=found.get(key)||[0,0,0,0];
  f[0]++;f[1]+=px[i];f[2]+=px[i+1];f[3]+=px[i+2];found.set(key,f);
 }
 const top=[...found.values()].sort((a,b)=>b[0]-a[0])[0];
 return top?hexOf(top.slice(1).map(v=>v/top[0])):null;
}
const picture=url=>new Promise(done=>{const img=new Image();img.onload=()=>done(img);img.onerror=()=>done(null);img.src=url;});
// what a kit picture does not show: cuffs, socks, a goalkeeper's stripes, helmet and gloves
const WEAR={
 // ink: the colour of the name and numbers; front: where the front number goes on this shirt
 'ACEMA Sparta Praha':{Home:{cuff:['#141215'],socks:'#161416',front:{x:36,y:33}},Away:{cuff:['#141416'],socks:'#f4f6f8',ink:'#16161a',front:{x:36,y:33}},
  Goalie:{glove:'#17171a',helmet:'#17171a',front:{x:44,y:30}}},
 'Florbal MB':{Home:{cuff:['#f1f3f6'],socks:'#f4f6f8',front:{x:50,y:33,size:15,width:13,ink:'#14141a'}},Away:{cuff:['#17171a'],socks:'#f4f6f8',ink:'#14141a',front:{x:50,y:33,size:15,width:13}},
  Goalie:{glove:'#17171a',helmet:'#17171a',front:{x:31,y:36,size:12,width:11,ink:'#fff'}}},
 'Bulldogs Brno':{Home:{cuff:['#f97a0c'],socks:'#161416',ink:'#141316'},Away:{cuff:['#161416'],socks:'#161416',ink:'#f57a10'},
  Goalie:{glove:'#f1f3f6',helmet:'#17171a',ink:'#f5a020'}},
 'FAT PIPE Florbal Chodov':{Home:{cuff:['#0e2c96'],socks:'#f4f6f8',ink:'#0e2c96',front:{x:50,y:37}},Away:{cuff:['#ffffff'],socks:'#f4f6f8',front:{x:50,y:37}},
  Goalie:{cuff:['#c4c8d0'],glove:'#f1f3f6',helmet:'#3a3d44'}},
 'FBC Česká Lípa':{Home:{cuff:['#ffffff'],socks:'#f4f6f8',ink:'#16285c',front:{x:50,y:35,ink:'#ffffff'}},Away:{cuff:['#3aaae2'],socks:'#17171a'},
  Goalie:{glove:'#17171a',helmet:'#f1f3f6'}},
 'FBC Ostrava':{Home:{cuff:['#f4c81e'],socks:'#f4f6f8',ink:'#16161c',front:{x:37,y:43}},Away:{cuff:['#1c54c4'],socks:'#17171a',front:{x:37,y:43}},
  Goalie:{cuff:['#121216'],glove:'#121216',helmet:'#f1f3f6',ink:'#fff',front:{x:34,y:30}}},
 'Hattrick Brno':{Home:{cuff:['#ffffff'],socks:'#11589e',front:{x:50,y:42}},Away:{cuff:['#14141a'],socks:'#f4f6f8',ink:'#14141a',front:{x:50,y:42}},
  Goalie:{cuff:['#cfdbe6'],stripe:'#baf434',glove:'#17171a',helmet:'#17171a',ink:'#baf434',front:{x:50,y:38}}},
 'Florbal Ústí':{Home:{edge:'#e2221e',cuff:['#e2221e'],socks:'#17171a',front:{x:44,y:32}},Away:{cuff:['#16161a'],socks:'#f4f6f8',ink:'#16161a',front:{x:44,y:32}},
  Goalie:{cuff:['#16161a'],glove:'#f1f3f6',helmet:'#17171a',ink:'#16161a',front:{x:42,y:32}}},
 'Florbal Vary Bohemians':{Home:{cuff:['#249648'],socks:'#f4f6f8',ink:'#121216',front:{x:50,y:32}},Away:{cuff:['#1e1a5a'],socks:'#342c8c',front:{x:50,y:32}},
  Goalie:{cuff:['#17171a'],stripe:'#f1f3f6',glove:'#f1f3f6',helmet:'#17171a',front:{x:50,y:48}}},
 'FBC Liberec':{Home:{cuff:['#0e0e11'],socks:'#141418',front:{x:34,y:36,size:13,width:14}},Away:{cuff:['#e2e4ea'],socks:'#141418',ink:'#141418',front:{x:34,y:36,size:13,width:14}},Goalie:{glove:'#17171a',helmet:'#b9bec6',ink:'#141418',front:{x:34,y:36,size:13,width:14}}},
 'Kanonýři Kladno':{Home:{cuff:['#182468'],socks:'#f4f6f8',front:{x:44,y:33}},Away:{cuff:['#182468'],socks:'#f4f6f8',ink:'#182468',edge:'#fff',front:{x:44,y:33}},
  Goalie:{cuff:['#17171a'],glove:'#f1f3f6',helmet:'#c9a13a',front:{x:44,y:32}}},
 'BA Sokoli Pardubice':{Home:{cuff:['#ffffff'],socks:'#e11b12',front:{x:50,y:26}},Away:{cuff:['#4a4b50'],socks:'#55565c',ink:'#e01a16',front:{x:50,y:26}},
  Goalie:{cuff:['#e9c22c'],glove:'#f1f3f6',helmet:'#f1f3f6'}},
 'Tatran Střešovice':{Home:{shoulder:'#111111',cuff:['#111111'],edge:'#111111',front:{x:36,y:35,edge:'#111111'}},Away:{cuff:['#cf1420','#111111'],socks:'#f4f6f8',ink:'#111114',front:{x:36,y:35}},
  Goalie:{cuff:['#151518'],glove:'#f1f3f6',helmet:'#f1f3f6',ink:'#fff',front:{x:37,y:38,size:11,width:13}}},
 '1. SC Vítkovice':{Home:{cuff:['#ffffff','#101a55'],socks:'#f4f6f8'},Away:{cuff:['#141a3c','#ffffff'],socks:'#f4f6f8',ink:'#0e0e11'},
  Goalie:{cuff:['#f1f3f6'],stripe:'#2a9be8',glove:'#f1f3f6',helmet:'#1b46c8'}}};
// the two legs of the shorts, cut from the front and back views: the right leg first
function legCloths(front,from,back,at){
 const view=(img,[sx,sy,sw,sh])=>{
  const c=document.createElement('canvas');c.width=300;c.height=240;const x=c.getContext('2d');x.drawImage(img,sx,sy,sw,sh,0,0,300,240);
  const d=x.getImageData(0,0,300,240).data;let l=300,r=0,t=240,b=0;
  for(let j=0;j<240;j++)for(let i=0;i<300;i++)if(d[(j*300+i)*4+3]>128){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j);}
  return r>l&&b>t?{c,l,t,w:r-l,h:b-t}:null;
 };
 try{
  const f=view(front,from),k=view(back,at);if(!f||!k)return null;
  // facing us his right leg is on the left of the picture, seen from behind on the right
  return[0,1].map(leg=>{
   const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');
   x.drawImage(f.c,f.l+leg*f.w/2,f.t,f.w/2,f.h,0,0,128,256);
   x.drawImage(k.c,k.l+(1-leg)*k.w/2,k.t,k.w/2,k.h,128,0,128,256);
   return c;
  });
 }catch(e){return null;}
}
// the light and shadow a body gives the cloth over it: under the chest, down the spine, on the
// shoulder blades and in the sides
function bodyShade(x){
 const soft=(cx,cy,rx,ry,tone,a)=>{
  x.save();x.translate(cx,cy);x.scale(rx,ry);
  const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${tone},${a})`);g.addColorStop(1,`rgba(${tone},0)`);
  x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();
 };
 const dark='0,0,0',light='255,255,255';
 // front, centred on 128
 for(const s of[-1,1]){soft(128+s*36,82,38,28,light,.08);soft(128+s*38,116,44,11,dark,.17);soft(128+s*92,135,26,105,dark,.22);}
 soft(128,88,7,34,dark,.18);soft(128,165,5,45,dark,.14);
 // back, centred on 384
 soft(384,125,9,105,dark,.2);
 for(const s of[-1,1]){soft(384+s*36,72,34,34,light,.06);soft(384+s*36,112,36,16,dark,.13);soft(384+s*92,135,26,105,dark,.22);}
 soft(384,185,64,30,dark,.1);
}
// front and back of the shirt, side by side, ready to be wrapped around a player
function shirtCanvas(front,back,body,shoulder){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const x=c.getContext('2d');x.fillStyle=body;x.fillRect(0,0,512,256);
 for(const[i,[img,left,width,height]]of[front,back].entries())x.drawImage(img,left+width*.18,height*14/186,width*.64,height*96/186,i*256,0,256,256);
 // shoulders in another colour run over the top of the shirt, down to the sleeves
 if(shoulder){x.fillStyle=shoulder;for(const o of[0,256])for(const s of[1,-1]){const e=o+(s>0?0:256);x.beginPath();x.moveTo(e,0);x.lineTo(e+s*78,0);x.lineTo(e+s*50,24);x.lineTo(e,48);x.fill();}}
 bodyShade(x);
 return c;
}
// a picture from the kits folder: front on the left and back on the right, or one view used for both
async function folderKit(name,label){
 const url=await kitLoad(name,label),img=url&&await picture(url);
 if(!img)return null;
 try{
  const w=img.naturalWidth||206,h=img.naturalHeight||186,two=w/h>.85,view=two?w*100/206:w;
  const c=document.createElement('canvas');c.width=206;c.height=186;
  const x=c.getContext('2d');x.drawImage(img,0,0,two?206:100,186);
  const body=mainShade(x,26,44,48,66)||'#888888';
  const canvas=shirtCanvas([img,0,view,h],[img,two?w-view:0,view,h],body,WEAR[name]?.[label]?.shoulder);
  canvas.getContext('2d').getImageData(0,0,1,1);   // fails for a page opened straight from a file
  const top=h*113/186,legs=legCloths(img,[0,top,view,h-top],img,[two?w-view:0,top,view,h-top]);
  return{body,sleeve:mainShade(x,6,24,12,26)||body,shorts:mainShade(x,27,122,16,30)||body,canvas,legs};
 }catch(e){return null;}
}
function drawnKit(name,label){
 const k=kitsOf(name),[body,trim]=k.list.find(x=>x[0]===label)[1],art=k.art[label];
 return{body,sleeve:body,shorts:art?.shorts||(label==='Goalie'?body:trim),art,colours:[body,trim]};
}
// the kits of both sides for one match; "home" is the team (0 or 1) that plays at home
function setupKits(teams,home){
 const set=matchKits={home,sides:teams.map((name,t)=>{const label=t===home?'Home':'Away';return{name,out:drawnKit(name,label),label,keeper:drawnKit(name,'Goalie'),textures:new Map()};})};
 const away=1-home;
 kitVersion++;kitColours();
 // the match waits for these, see matchLoading
 unpackKitFonts(true);
 Promise.all([...teams.map(logoReady),Promise.race([KIT_FONTS_READY,new Promise(done=>setTimeout(done,4000))]).then(()=>document.fonts?.ready)]).catch(()=>{}).then(()=>set.logos=true);
 const load=(t,label)=>folderKit(teams[t],label).then(k=>k||drawnKit(teams[t],label));
 Promise.all([load(home,'Home'),load(away,'Away'),load(away,'Home'),load(0,'Goalie'),load(1,'Goalie')]).then(([ours,theirs,spare,...keepers])=>{
  if(matchKits!==set)return;
  set.sides[home].out=ours;
  const alike=kitGap(theirs.body,ours.body)<110&&kitGap(spare.body,ours.body)>kitGap(theirs.body,ours.body);
  Object.assign(set.sides[away],{out:alike?spare:theirs,label:alike?'Home':'Away'});
  keepers.forEach((k,t)=>set.sides[t].keeper=k);
  for(const s of set.sides)s.textures.clear();
  kitVersion++;kitColours();
  set.kits=true;
 }).catch(()=>set.kits=true);
}
// true until the logos and kits are in and the shirts of the men on the floor are drawn;
// never longer than ten seconds, so that a lost picture cannot stop a match
function matchLoading(){
 const set=matchKits;
 if(!set||set.go)return false;
 set.since??=performance.now();
 let drawn=!!(set.kits&&set.logos);
 if(drawn)for(const p of players)if(!shirtReady(p)){kitFor(p);drawn=false;}
 set.go=drawn||performance.now()-set.since>10000;
 return!set.go;
}
// the dots and lines of the scoreboard follow the shirts
function kitColours(){
 matchKits.sides.forEach((s,t)=>{for(const id of['match','report'])$(id).style?.setProperty('--t'+t,s.out.body);});
}
// the wearer's name and number printed onto the shirt of a kit picture
function stampShirt(shirt,name,label,p){
 const c=document.createElement('canvas');c.width=shirt.width;c.height=shirt.height;
 const x=c.getContext('2d');x.drawImage(shirt,0,0);
 x.textAlign='center';x.lineJoin='round';x.strokeStyle='#111';x.fillStyle='#fff';x.lineWidth=1.2;
 // the same units as the drawing of a kit: each half of the texture shows 64 by 96 of them
 for(const r of kitPrint(name,label,p)){
  x.setTransform(4,0,0,256/96,(r.back?256:0)-18*4,-14*256/96);
  if(r.band){x.fillStyle=r.band;x.fillRect(r.x-r.width/2-2,r.y-r.size*.9,r.width+4,r.size*1.15);}
  const f=r.font;x.font=f?`${f.weight} ${r.size*f.scale}px "${f.family}",Inter,sans-serif`:`900 ${r.size}px Inter,"Segoe UI",sans-serif`;
  x.fillStyle=r.ink||'#fff';
  if(r.edge){x.lineWidth=2.2;x.strokeStyle=r.edge;x.strokeText(r.t,r.x,r.y,r.width);}
  x.fillText(r.t,r.x,r.y,r.width);
 }
 return c;
}
// what one player wears, with his own name and number
// whether the picture of this man's own shirt has been drawn; only he is remade when it arrives
function shirtReady(p){
 const s=matchKits.sides[p.t],keeper=!!p.gk;
 return!!((keeper?s.keeper:s.out).canvas||s.textures.get((keeper?'Goalie':s.label)+'|'+p.name+'|'+p.num));
}
function kitFor(p){
 const s=matchKits.sides[p.t],keeper=!!p.gk,kit=keeper?s.keeper:s.out,label=keeper?'Goalie':s.label;
 if(kit.canvas){
  const own='file|'+label+'|'+p.name+'|'+p.num;
  if(!s.textures.has(own))s.textures.set(own,stampShirt(kit.canvas,s.name,label,p));
  return{...kit,canvas:s.textures.get(own)};
 }
 const id=label+'|'+p.name+'|'+p.num;
 if(!s.textures.has(id)){
  s.textures.set(id,null);
  const who={name:p.name,num:p.num},views=[false,true].map(back=>kitSvg(s.name,label,kit.colours,kit.art,who,back).replace('<svg class="kit"','<svg xmlns="http://www.w3.org/2000/svg" width="300" height="558"'));
  const set=matchKits;
  Promise.all(views.map(v=>picture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v)))).then(([f,b])=>{
   if(matchKits!==set||!f||!b)return;
   if(!keeper)(s.legs??={})[label]??=legCloths(f,[0,315,300,243],b,[0,315,300,243]);
   s.textures.set(id,shirtCanvas([f,0,300,558],[b,0,300,558],kit.body,WEAR[s.name]?.[label]?.shoulder));
  });
 }
 return{...kit,canvas:s.textures.get(id),legs:s.legs?.[label]};
}
