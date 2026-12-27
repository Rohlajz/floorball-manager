// every player has a drawn face made from a number, not a likeness of anyone.
// The owner can put a photo on a real adult player; photos stay in this browser.
const PHOTO_KEY='floorball-manager-photos',FACES=new Map();
let PHOTOS={},photoNote='';
try{PHOTOS=JSON.parse(localStorage.getItem(PHOTO_KEY))||{};}catch(e){PHOTOS={};}
const photoOf=p=>p.real&&p.age>=18&&Object.prototype.hasOwnProperty.call(PHOTOS,p.name)&&/^data:image\/jpeg;base64,[\w+\/=]+$/.test(PHOTOS[p.name])?PHOTOS[p.name]:null;
function faceDrawing(seed,age){
 let h=seed;const next=n=>{h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h^(h>>>13))>>>0;return h%n;};
 const skin=['#f6d3b8','#efc19d','#e2ab84','#c98d65','#a86f4c'][next(5)];
 const hair=age>36&&next(2)?'#9a9a9e':['#1d1712','#3b2718','#6b4423','#9c6b30','#d6ad5c','#a4482a'][next(6)];
 const back=['#2b4a6f','#3d5a45','#5a3f63','#6b4b33','#37515c','#4a4a66'][next(6)];
 const shirt=['#c8323c','#1f5fbf','#17805a','#e86a1c','#222a3a','#e8edf4'][next(6)];
 const style=next(age>30?7:6),beard=age>21?next(5):0,brow=next(3),mouth=next(3),w=12+next(3);
 const top=[
  `<path d="M${32-w-1} 30Q${32-w} 9 32 9T${32+w+1} 30Q${32+w-3} 18 32 18T${32-w-1} 30Z"/>`,
  `<path d="M${32-w-1} 31Q${32-w-2} 7 34 8T${32+w+1} 27Q40 15 ${32-w+3} 20Z"/>`,
  `<path d="M${32-w-2} 38Q${32-w-6} 6 32 7T${32+w+2} 38L${32+w-2} 24Q32 15 ${32-w+2} 24Z"/>`,
  `<path d="M${32-w} 24Q32 4 ${32+w} 24Q32 17 ${32-w} 24Z"/>`,
  `<g>${[-9,-3,3,9].map(x=>`<circle cx="${32+x}" cy="${15+Math.abs(x)/3}" r="6"/>`).join('')}</g>`,
  `<path d="M${32-w} 26Q${32-w+1} 10 30 12L36 6L38 12Q${32+w} 12 ${32+w} 26Q36 17 ${32-w} 26Z"/>`,
  ''][style];
 return`<rect width="64" height="64" fill="${back}"/><path d="M8 64Q10 48 32 48T56 64Z" fill="${shirt}"/>
<rect x="27" y="40" width="10" height="11" rx="4" fill="${skin}"/><circle cx="${32-w}" cy="31" r="3" fill="${skin}"/><circle cx="${32+w}" cy="31" r="3" fill="${skin}"/>
<ellipse cx="32" cy="29" rx="${w}" ry="16" fill="${skin}"/>
${beard===1?`<path d="M${32-w} 31Q${32-w+1} 47 32 46T${32+w} 31Q${32+w-4} 40 32 39T${32-w} 31Z" fill="${hair}"/>`:beard===2?`<path d="M${32-w+1} 33Q${32-w+3} 45 32 45T${32+w-1} 33Q32 47 ${32-w+1} 33Z" fill="${hair}" opacity=".35"/>`:beard===3?`<path d="M27 41h10l-2 4h-6Z" fill="${hair}"/>`:''}
<g fill="${hair}">${top}</g>
<g fill="#20242b"><circle cx="26.5" cy="29" r="1.7"/><circle cx="37.5" cy="29" r="1.7"/></g>
<g stroke="${hair}" stroke-width="1.6" fill="none" stroke-linecap="round">${['M23 25h7M34 25h7','M23 26l7-2M34 24l7 2','M23 25q3.5-3 7 0M34 25q3.5-3 7 0'].map(d=>`<path d="${d}"/>`)[brow]}</g>
<path d="M32 30v5l-2 1" stroke="#0003" stroke-width="1.4" fill="none"/>
<path d="${['M27 39q5 3 10 0','M28 40h8','M27 39q5 5 10 0'][mouth]}" stroke="#7a3b36" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
}
function face(p,size=24){
 const url=photoOf(p);
 if(url)return`<img class="face" width="${size}" height="${size}" src="${url}" alt="">`;
 // real players keep their face from career to career
 const seed=nameHash(p.real?p.name:p.name+'#'+p.id),key=seed+':'+(p.age>36?2:p.age>30?1:p.age>21?0:-1);
 let svg=FACES.get(key);if(!svg){svg=faceDrawing(seed,p.age);FACES.set(key,svg);}
 return`<svg class="face" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${svg}</svg>`;
}
function savePhotos(){try{localStorage.setItem(PHOTO_KEY,JSON.stringify(PHOTOS));return true;}catch(e){return false;}}
// the middle of the picture, 160 pixels square
async function uploadPhoto(id,file){
 const p=[...G.squad,...G.market,...G.clubs.flatMap(c=>[...c.players||[],...c.youth||[]])].find(p=>p.id===id);
 if(!isOwner||!p||!p.real||p.age<18||!file)return;
 photoNote='';
 try{
  const img=await createImageBitmap(file),side=Math.min(img.width,img.height),c=document.createElement('canvas');c.width=c.height=160;
  c.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,160,160);
  const old=PHOTOS[p.name];PHOTOS[p.name]=c.toDataURL('image/jpeg',.82);
  if(!savePhotos()){if(old)PHOTOS[p.name]=old;else delete PHOTOS[p.name];photoNote='There is no room left in this browser for more photos.';}
 }catch(e){photoNote='That picture could not be read.';}
 render();
}
function removePhoto(name){if(!isOwner)return;delete PHOTOS[name];savePhotos();render();}
// shown on the player card to the owner
function photoControls(p){
 if(!isOwner||!p.real||p.age<18)return'';
 return`<div class="filters photo"><label>Photo (only one you may use; stays in this browser)<input type="file" data-photo="${p.id}" accept="image/png,image/jpeg,image/webp"></label>${photoOf(p)?`<button data-photodel="${p.id}">Remove photo</button>`:''}</div>${photoNote?`<b>${photoNote}</b>`:''}`;
}
