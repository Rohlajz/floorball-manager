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
// front and back of the shirt, side by side, ready to be wrapped around a player
function shirtCanvas(front,back,body){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const x=c.getContext('2d');x.fillStyle=body;x.fillRect(0,0,512,256);
 for(const[i,[img,left,width,height]]of[front,back].entries())x.drawImage(img,left+width*.18,height*14/186,width*.64,height*96/186,i*256,0,256,256);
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
  const canvas=shirtCanvas([img,0,view,h],[img,two?w-view:0,view,h],body);
  canvas.getContext('2d').getImageData(0,0,1,1);   // fails for a page opened straight from a file
  return{body,sleeve:mainShade(x,6,24,12,26)||body,shorts:mainShade(x,27,122,16,30)||body,canvas};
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
 const load=(t,label)=>folderKit(teams[t],label).then(k=>k||drawnKit(teams[t],label));
 Promise.all([load(home,'Home'),load(away,'Away'),load(away,'Home'),load(0,'Goalie'),load(1,'Goalie')]).then(([ours,theirs,spare,...keepers])=>{
  if(matchKits!==set)return;
  set.sides[home].out=ours;
  const alike=kitGap(theirs.body,ours.body)<110&&kitGap(spare.body,ours.body)>kitGap(theirs.body,ours.body);
  Object.assign(set.sides[away],{out:alike?spare:theirs,label:alike?'Home':'Away'});
  keepers.forEach((k,t)=>set.sides[t].keeper=k);
  for(const s of set.sides)s.textures.clear();
  kitVersion++;kitColours();
 });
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
  x.font=`900 ${r.size}px Inter,"Segoe UI",sans-serif`;
  x.strokeText(r.t,r.x,r.y,r.width);x.fillText(r.t,r.x,r.y,r.width);
 }
 return c;
}
// what one player wears, with his own name and number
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
   s.textures.set(id,shirtCanvas([f,0,300,558],[b,0,300,558],kit.body));kitVersion++;
  });
 }
 return{...kit,canvas:s.textures.get(id)};
}
