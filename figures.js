// People for the 3D view: jointed figures with a shaped body, a face, hair, hands and shoes.
// A figure stands on y=0 and faces +x.
// phones and tablets draw rounder things with fewer faces
const LITE=!!window.matchMedia?.('(pointer:coarse)').matches,seg=(full,lite)=>LITE||rough?lite:full;
// people who are only seen from far away are made with fewer faces too
let rough=false,smallFace=false;
const SKINS=[0xf3cfb4,0xecbf9f,0xe6b592,0xf0c8aa,0xdda67f,0xecbf9f,0xe2ae8a,0xf3cfb4,0xc98d65,0x9c6646],HAIRS=[0x1d1712,0x3b2718,0x55371f,0x6b4423,0x4a2f1b,0x8a6236,0x2b1d14,0xc09a58,0x7a4a2a];
const UP=new THREE.Vector3(0,1,0),v3=(x,y,z)=>new THREE.Vector3(x,y,z);
// a tapered limb from one point to another
function limb(parent,a,b,ra,rb,mat){
 const d=b.clone().sub(a),len=d.length();
 const m=add(parent,new THREE.CylinderGeometry(rb,ra,len,Math.max(ra,rb)<.03?seg(5,4):seg(9,6)),mat,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
 m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
}
function ball3(parent,r,mat,at,sx=1,sy=1,sz=1){
 const m=add(parent,new THREE.SphereGeometry(r,...(r<.035?seg([6,4],[4,3]):r<.11?seg([9,6],[6,4]):seg([14,10],[9,7]))),mat,at.x,at.y,at.z);m.scale.set(sx,sy,sz);return m;
}
// cloth and skin that catch the light softly; "map" is a painted picture for the surface
const soft=(color,rough=.8,map=null)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0,map});
const PAINTED=new Map();
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c;}
const css=n=>'#'+n.toString(16).padStart(6,'0');
const mix=(a,b,k)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
// random numbers that stay the same for one person
function dice(seed){let h=seed>>>0||7;return()=>{h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h^(h>>>13))>>>0;return h/4294967296;};}
// how high the hair starts, going round the head from the forehead (0) past the ear to the neck (1)
const HAIRLINE=[[0,.55],[.13,.56],[.21,.5],[.27,.3],[.36,.2],[.4,-.12],[.44,-.1],[.47,.14],[.53,.17],[.59,.02],[.7,-.32],[1,-.46]];
function hairline(turn){
 let k=1;while(k<HAIRLINE.length-1&&HAIRLINE[k][0]<turn)k++;
 const[a,p]=HAIRLINE[k-1],[b,q]=HAIRLINE[k];return p+(q-p)*Math.max(0,Math.min(1,(turn-a)/(b-a)));
}
// Invented faces. The picture is the skin unrolled: the front is in the middle, 81.5 units are one
// radian. Eyes sit halfway down the head, a hand's width apart, and nose and mouth follow in thirds.
function facePicture(seed,skin,hair,beard){
 const small=smallFace,k=small?.375:seg(1.5,1),hairsOf=(full,lite)=>small?lite>>2:seg(full,lite),key=['f',seed,skin,hair,beard,small].join();
 if(!PAINTED.has(key))PAINTED.set(key,canvas(512*k,256*k,g=>{
  g.scale(k,k);
  const rnd=dice(seed),skinCss=css(skin),pale=skin>0xd80000,Y=v=>Math.acos(v)/Math.PI*256;
  const blob=(x,y,rx,ry,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.globalAlpha=1;};
  const glow=(x,y,rx,ry,c,a,turn=0)=>{g.save();g.translate(x,y);g.rotate(turn);g.scale(rx,ry);const s=g.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,c);s.addColorStop(.5,c+'80');s.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=s;g.fillRect(-1,-1,2,2);g.restore();g.globalAlpha=1;};
  // many short hairs drawn in a few goes: one path for each step of strength
  const hairs=(count,width,colour,one)=>{
   const paths=[1,2,3,4,5].map(()=>new Path2D());
   for(let i=0;i<count;i++)one((a,x,y,x2,y2)=>{const p=paths[Math.max(0,Math.min(4,Math.round(a*6.5)-1))];p.moveTo(x,y);p.lineTo(x2,y2);});
   g.strokeStyle=colour;g.lineWidth=width;g.lineCap='butt';paths.forEach((p,i)=>{g.globalAlpha=(i+1)/6.5;g.stroke(p);});g.globalAlpha=1;
  };
  const deep=mix(skinCss,'#4a1a10',.55),red=mix(skinCss,'#c2402f',.45),light=mix(skinCss,'#fff3e4',.55);
  g.fillStyle=skinCss;g.fillRect(0,0,512,256);
  // colour that lies under the skin: warm cheeks, nose and ears, a cooler chin and jaw
  for(const s of[-1,1]){glow(256+s*46,150,34,24,red,.34);glow(256+s*128,130,30,30,red,.3);glow(256+s*70,122,26,34,deep,.16);glow(256+s*62,176,40,20,deep,.16);}
  glow(256,150,15,12,red,.34);glow(256,92,60,22,light,.3);glow(256,196,80,24,'#5b6470',pale?.12:.05);
  for(const c of[light,deep]){const p=new Path2D();for(let i=0;i<hairsOf(2000,700);i++){const r=rnd()*1.5+.6;p.rect(150+rnd()*212,60+rnd()*160,r,r);}g.globalAlpha=.08;g.fillStyle=c;g.fill(p);g.globalAlpha=1;}
  if(pale&&rnd()<.3)for(let i=0;i<70;i++)blob(256+(rnd()+rnd()-1)*75,142+(rnd()+rnd()-1)*16,.7,.6,'#9a5a3a',.35);
  // eye sockets and the shadows beside the nose
  const gap=32+rnd()*3,eyeY=126.5,open=4.3+rnd()*1.3,tilt=(rnd()-.35)*1.8,wide=22+rnd()*5,mouth=172.5+rnd()*2;
  const iris=['#4f7fa8','#5d86a0','#5b7d58','#6e4c2c','#4a3323','#7a8c98','#8a6a3c'][skin>0xd00000?Math.floor(rnd()*7):3+Math.floor(rnd()*2)];
  for(const s of[-1,1]){
   const x=256+s*gap;
   glow(x-s*3,120,21,9,deep,.42);glow(x-s*15,126,8,12,deep,.4);glow(x,136,17,6,deep,.26);
   glow(256+s*11,136,6,22,deep,.3,s*.1);
   // the eye itself, cut to the shape between the lids
   const inn=x-s*13.5,out=x+s*14,oy=eyeY-tilt;
   const lids=()=>{g.beginPath();g.moveTo(inn,eyeY+1.6);g.bezierCurveTo(inn+s*6,eyeY-open*1.15,x+s*5,eyeY-open*1.5,out,oy);g.bezierCurveTo(x+s*8,eyeY+open*.95,x-s*5,eyeY+open*1.05,inn,eyeY+1.6);};
   g.save();lids();g.clip();g.fillStyle='#e9e3dc';g.fillRect(x-20,eyeY-14,40,28);
   glow(inn,eyeY+1,6,5,'#c0625a',.6);glow(out,eyeY,6,6,'#b08a80',.5);
   blob(x,eyeY-.7,5.7,5.7,mix(iris,'#101010',.6));blob(x,eyeY-.7,4.9,4.9,iris);
   for(let i=0;i<22;i++){const a=i/22*Math.PI*2;g.strokeStyle=i%2?mix(iris,'#ffffff',.35):mix(iris,'#000000',.3);g.globalAlpha=.5;g.lineWidth=.5;g.beginPath();g.moveTo(x+Math.cos(a)*2.2,eyeY-.7+Math.sin(a)*2.2);g.lineTo(x+Math.cos(a)*4.6,eyeY-.7+Math.sin(a)*4.6);g.stroke();}g.globalAlpha=1;
   blob(x,eyeY-.7,2.3,2.3,'#0a0908');blob(x+1.9,eyeY-2.6,1.15,1,'#ffffff',.95);
   // the upper lid throws a shadow on the eye
   g.strokeStyle='#241612';g.globalAlpha=.4;g.lineWidth=4;g.beginPath();g.moveTo(inn,eyeY+.6);g.bezierCurveTo(inn+s*6,eyeY-open*1.15,x+s*5,eyeY-open*1.5,out,oy);g.stroke();g.restore();g.globalAlpha=1;
   g.lineCap='round';
   g.strokeStyle='#2a1914';g.lineWidth=1.7;g.beginPath();g.moveTo(inn+s*1.5,eyeY+.4);g.bezierCurveTo(inn+s*6.5,eyeY-open*1.15,x+s*5,eyeY-open*1.5,out+s*1.5,oy-.3);g.stroke();
   g.strokeStyle=deep;g.lineWidth=1;g.globalAlpha=.75;g.beginPath();g.moveTo(inn+s*2,eyeY+2.6);g.bezierCurveTo(x-s*5,eyeY+open*1.15,x+s*8,eyeY+open*1.05,out,oy+.8);g.stroke();
   // the fold of the upper lid and the line under the eye
   g.lineWidth=1.5;g.globalAlpha=.6;g.beginPath();g.moveTo(inn+s*2,eyeY-4);g.bezierCurveTo(inn+s*8,eyeY-open*2,x+s*7,eyeY-open*2.2,out+s*2,oy-3.4);g.stroke();
   g.lineWidth=1.6;g.globalAlpha=.25;g.beginPath();g.moveTo(inn+s,eyeY+6);g.quadraticCurveTo(x-s*2,eyeY+12,x+s*8,eyeY+9.5);g.stroke();g.globalAlpha=1;
  }
  // eyebrows, hair by hair: upright near the nose, lying down towards the temple
  const thick=2.6+rnd()*2,arch=2+rnd()*3,brow=mix(css(hair),'#1a100a',.35);
  g.strokeStyle=brow;
  for(const s of[-1,1])for(let i=0;i<hairsOf(230,130);i++){
   const k=rnd(),x=256+s*(gap-17+k*37),y=114.5-Math.sin(Math.min(1,k*1.35)*Math.PI*.62)*arch+(k>.72?(k-.72)*17:0)+(rnd()-.5)*2*thick*(k<.12?.75:1-k*.62),lean=.35+k*1.1,len=3+rnd()*2.2;
   g.globalAlpha=.5;g.lineWidth=.75;g.beginPath();g.moveTo(x,y);g.lineTo(x+s*Math.sin(lean)*len,y-Math.cos(lean)*len*.8);g.stroke();
  }
  g.globalAlpha=1;
  // the nose: light down the ridge, wings, nostrils and the shadow it throws
  glow(256,130,4.5,24,light,.4);glow(256,150,6,5,light,.4);
  for(const s of[-1,1]){glow(256+s*15,154,6,8,deep,.5);glow(256+s*7,158.5,6,3,'#3a1710',.75);}
  glow(256,163,17,5,deep,.38);for(const s of[-1,1]){glow(256+s*28,163,5,17,deep,.34,-s*.45);glow(256+s*3,166,2,5,deep,.22);}
  // lips
  const lipDark=mix(skinCss,'#8c2f2c',.5),lipLight=mix(skinCss,'#c65a52',.42);
  g.fillStyle=lipDark;g.beginPath();g.moveTo(256-wide,mouth+.4);g.bezierCurveTo(256-wide*.55,mouth-3.4,251.5,mouth-5.6,253,mouth-4.9);g.quadraticCurveTo(256,mouth-3.6,259,mouth-4.9);g.bezierCurveTo(260.5,mouth-5.6,256+wide*.55,mouth-3.4,256+wide,mouth+.4);g.quadraticCurveTo(256,mouth+2.4,256-wide,mouth+.4);g.fill();
  g.fillStyle=lipLight;g.beginPath();g.moveTo(256-wide*.94,mouth+.6);g.quadraticCurveTo(256,mouth+2,256+wide*.94,mouth+.6);g.bezierCurveTo(256+wide*.5,mouth+7.6,256-wide*.5,mouth+7.6,256-wide*.94,mouth+.6);g.fill();
  glow(256,mouth+4,11,2.6,'#ffd9cc',.4);
  g.strokeStyle='#4a1c18';g.globalAlpha=.85;g.lineWidth=1.3;g.beginPath();g.moveTo(256-wide-1,mouth);g.bezierCurveTo(256-wide*.5,mouth+2,251,mouth+.2,256,mouth+1);g.bezierCurveTo(261,mouth+.2,256+wide*.5,mouth+2,256+wide+1,mouth);g.stroke();g.globalAlpha=1;
  for(const s of[-1,1])glow(256+s*(wide+2),mouth+1,5,5,deep,.5);
  glow(256,mouth+11,17,4.5,deep,.42);glow(256,mouth+22,15,8,light,.2);
  // beard: none, a day or two of stubble, or a short full one; it grows on the jaw, chin and lip
  if(beard){
   const full=beard===2;
   hairs(hairsOf(full?9000:5000,full?4500:2400),full?.9:.7,mix(css(hair),'#1a100a',.25),put=>{
    const lip=rnd()<.07,far=lip?rnd()*.24:rnd(),s=rnd()<.5?-1:1,x=256+s*far*122,top=lip?164-far*8:far<.36?mouth+8+(far<.1?0:(far-.1)*8):far<.6?186-(far-.36)*46:175-(far-.6)*118,bottom=lip?mouth-5:224,y=top+Math.pow(rnd(),lip?1:1.15)*(bottom-top);
    put((full?.6:.3)*Math.min(1,(y-top)/8+.2),x,y,x+(rnd()-.5)*1.2,y+(full?2.8:1.3));
   });
  }
  // short hair grows out of the skin along the hairline, the temples and the neck
  hairs(hairsOf(9000,4000),1,css(hair),put=>{
   const x=rnd()*512,y=rnd()*190,v=Math.cos(y/256*Math.PI),over=v-hairline(Math.abs(x-256)/256)+.03+(rnd()-.5)*.07;
   if(over>0)put(Math.min(.8,.18+over*4),x,y,x+(rnd()-.5)*2,y+3.2);
  });
 }));
 return PAINTED.get(key);
}
function hairPicture(hair){
 const key='h'+hair;
 if(!PAINTED.has(key))PAINTED.set(key,canvas(256,128,g=>{
  const rnd=dice(hair+1);g.fillStyle=css(hair);g.fillRect(0,0,256,128);
  for(let i=0;i<1500;i++){const x=rnd()*256,y=rnd()*128;g.strokeStyle=rnd()<.5?'#000000':'#ffffff';g.globalAlpha=.16;g.lineWidth=.6+rnd();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y+7,x+1+rnd()*5,y+14);g.stroke();}
 }));
 return PAINTED.get(key);
}
// The head: how far the face reaches forward and how wide it is at each height, top to bottom, and
// on that the brow, eye sockets, cheekbones, nose, lips and chin. Everybody's is a little different.
const FACE=[[-1,.1],[-.965,.5],[-.92,.74],[-.86,.865],[-.79,.905],[-.71,.89],[-.63,.865],[-.52,.895],[-.42,.9],[-.3,.905],[-.1,.925],[.05,.915],[.18,.955],[.35,.95],[.55,.86],[.75,.68],[.9,.45],[1,0]];
function headPoint(u,v,w,o){
 const bump=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2)),flat=hyp(u,w),c=flat>1e-6?u/flat:1,s=flat>1e-6?w/flat:0,side=Math.abs(s),low=Math.max(0,-v);
 let k=1;while(k<FACE.length-1&&FACE[k][0]<v)k++;
 const[a,p]=FACE[k-1],[b,q]=FACE[k],reach=p+(q-p)*(v-a)/(b-a);
 // flatter in front than a ball, with a corner at the jaw
 const n=c>0?2.35+low*.25:2,r=(Math.abs(c)**n+side**n)**(-1/n);
 let x=c*r*(c>0?reach:flat*(1.06-.46*low*low)),y=v*1.17*(o.long||1),z=s*r*flat*.815*(1-(.24-(o.jaw||0))*low*low);
 if(c>.2){
  const face=Math.min(1,(c-.2)*2.5),nose=o.nose||1;
  // the ridge starts between the eyes, is highest at the tip and is cut off underneath
  const ridge=v>.1||v<-.42?0:v>-.3?.035+(.1-v)/.4*.165*nose:.2*nose*Math.max(0,1-(-.3-v)/.1);
  x+=face*(ridge*bump(s,0,.075+Math.max(0,-v)*.13)+.06*nose*bump(side,.135,.05)*bump(v,-.31,.05)
   +.035*bump(v,.17,.07)*bump(side,.34,.26)-.085*bump(v,.03,.085)*bump(side,.37,.15)-.03*bump(v,.06,.07)*bump(s,0,.12)
   +.03*bump(v,.015,.045)*bump(side,.39,.1)+.03*bump(v,-.12,.12)*bump(side,.6,.16)-.02*bump(v,-.45,.12)*bump(side,.55,.14)
   +.04*bump(v,-.49,.028)*bump(s,0,.24)+.045*bump(v,-.565,.03)*bump(s,0,.2)-.015*bump(v,-.525,.012)*bump(s,0,.26)-.015*bump(v,-.42,.04)*bump(s,0,.05)
   +.035*bump(v,-.78,.08)*bump(s,0,.24));
 }
 return[x,y,z];
}
function shapeHead(geo,r,grow,o){
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const[x,y,z]=headPoint(p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r,o),k=r*(grow?grow[i]:1);p.setXYZ(i,x*k,y*k,z*k);
 }
 geo.computeVertexNormals();return geo;
}
// the skull and face; its points are packed closely round the nose, eyes and mouth
function skull(r,o){
 const cols=seg(60,36),rows=seg(54,32),pos=[],uv=[],index=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const k=i/cols*2-1,a=Math.PI*Math.sign(k)*Math.abs(k)**1.75,m=j/rows,down=Math.PI*(m-.115*Math.sin(m*Math.PI*2-.35)-.039),t=Math.max(0,Math.min(Math.PI,j?j===rows?Math.PI:down:0));
  pos.push(Math.sin(t)*Math.cos(a)*r,Math.cos(t)*r,-Math.sin(t)*Math.sin(a)*r);uv.push(.5+a/Math.PI/2,1-t/Math.PI);
  if(i&&j){const p=j*(cols+1)+i,q=p-cols-1;index.push(q-1,p-1,q,q,p-1,p);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);
 return shapeHead(geo,r,null,o);
}
// Hair that follows the head: high over the forehead, round the ears and low at the neck, where it
// tapers into the skin. "mess" is how far the locks stand out, "drop" how much longer it is behind.
function hairShell(r,thick,mess,drop,seed,shape){
 const geo=new THREE.SphereGeometry(r,seg(56,34),seg(44,26)),p=geo.attributes.position,grow=[],o=seed%97;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/r,v=p.getY(i)/r,w=p.getZ(i)/r,turn=Math.acos(Math.max(-1,Math.min(1,u/(hyp(u,w)||1))))/Math.PI;
  const h=hairline(turn)-drop*Math.max(0,Math.min(1,(turn-.3)*2.5));
  const lock=Math.sin(u*9+o)*Math.sin(w*11+o*2)+.7*Math.sin(v*13+u*8+o*3)*Math.sin(w*17-o)+.5*Math.sin(u*23+w*19+o);
  const full=thick+mess*(.5+.5*lock)*Math.max(.25,v+.35)+mess*1.3*Math.max(0,u-.05)*Math.max(0,v-.45)*2;
  const edge=Math.max(0,Math.min(1,(v-h+.05)/.17));grow.push(.93+(full-.93)*edge*edge*(3-2*edge));
 }
 return shapeHead(geo,r,grow,shape);
}
// ---- a goalkeeper's mask ----
// As floorball goalkeepers wear them: a hard painted shell over the forehead, the crown, the cheeks and a long
// chin; in front of the face a cage of steel wire, fixed to the edge of the shell; and behind, where the shell is
// open, a plate on straps that holds it to the head.
// (u,v,w) is a direction from the middle of the head: forward, up and to the side.
const maskEase=(v,a,b)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v);},MASK_MID=[-.012,.04,0];
function maskPoint(u,v,w,size=1){
 const side=Math.abs(w),low=Math.max(0,-v),front=maskEase(u,-.1,.55);
 let x=.238*u,y=.24*v,z=.224*w,k=1;
 // a ridge runs back over the crown from the middle of the forehead
 k+=.028*(1-maskEase(side,.08,.2))*maskEase(v,.3,.6)*(1-.6*maskEase(-u,.5,.9));
 // the brow: a ledge above the eyes
 k+=.03*maskEase(v,.2,.3)*(1-maskEase(v,.32,.48))*maskEase(u,.1,.5);
 // a rib runs back from the corner of the eyes; under it the cheek is flat and set in
 k+=.03*maskEase(v,-.12,0)*(1-maskEase(v,.06,.24))*maskEase(side,.5,.75);k-=.028*(1-maskEase(v,-.22,-.1))*maskEase(side,.4,.65);
 x*=k;y*=k;z*=k;
 // the chin reaches forward and down, and is narrower than the cheeks
 x+=.08*Math.pow(low,1.3)*front;y-=.1*Math.pow(low,1.6)*front;z*=1-.12*low*front;
 return v3(x*size+MASK_MID[0],y*size+MASK_MID[1],z*size);
}
// The opening for the face: how far from straight ahead its edge is, at each angle round it (0 is the top).
function maskOpening(f){const up=Math.cos(f),out=Math.sin(f),n=up>0?4:2.5;return Math.pow(Math.pow(Math.abs(up/(up>0?.42:.78)),n)+Math.pow(Math.abs(out/.92),n),-1/n);}
// How far round the shell goes: far back over the crown, to behind the ears at the sides, a short way under the jaw
function maskReach(f){const up=Math.cos(f);return 2.04+.42*Math.pow(Math.max(0,up),1.5)-.66*Math.pow(Math.max(0,-up),1.2);}
const maskDir=(a,f)=>[Math.cos(a),Math.sin(a)*Math.cos(f),Math.sin(a)*Math.sin(f)];
// The paint is one round picture, seen from above: the crown in the middle, the rim of the mask half way out.
const maskUV=p=>{const x=p.x-MASK_MID[0],y=p.y-MASK_MID[1],l=Math.hypot(x,y,p.z)||1,t=Math.acos(Math.max(-1,Math.min(1,y/l)))/Math.PI*.5,az=Math.atan2(p.z,x);return[.5+t*Math.cos(az),.5+t*Math.sin(az)];};
// kind: a stripe over the crown, a flash on each side, a coloured crown, or a frame round the face
function maskPicture(base,accent,second,kind){
 const key=['mask',base,accent,second,kind].join();
 if(!PAINTED.has(key)){
  const N=seg(384,256),c=canvas(N,N,g=>{
   const img=g.createImageData(N,N),px=img.data,inks=[base,accent,second,'#15181d'].map(h=>{const c=new THREE.Color(h);return[c.r*255,c.g*255,c.b*255];});
   const vents=[[.5,.74,.43],[.2,.84,.5],[-.12,.86,.5]];
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x+.5)/N*2-1,dy=1-(y+.5)/N*2,th=Math.min(1,Math.hypot(dx,dy))*Math.PI,az=Math.atan2(dy,dx),v=Math.cos(th),u=Math.sin(th)*Math.cos(az),w=Math.sin(th)*Math.sin(az),side=Math.abs(w);
    let k=0;
    if(kind===0){
     if(v>.12&&side<.1)k=1;else if(v>.12&&side<.135)k=2;
    }else if(kind===1){
     // a flash: narrow by the cheek, wider towards the back
     const back=.58-u,top=-.04+.52*back,bottom=-.04-.36*back;
     if(side>.36&&back>0&&v<top&&v>bottom)k=1;else if(side>.36&&back>0&&v<top+.07&&v>top+.025)k=2;
    }else if(kind===2){
     const edge=.47+.07*Math.cos(6*az);
     if(v>edge)k=1;else if(v>edge-.07&&v<edge-.03)k=2;
     if(v<-.55&&u>.15)k=1;
    }else{
     // round the opening for the face
     const past=Math.acos(Math.max(-1,Math.min(1,u)))-maskOpening(Math.atan2(w,v));
     if(past<.2)k=1;else if(past<.25)k=2;
    }
    // the plate behind carries a small stripe of its own
    if(u<-.78&&side<.09&&Math.abs(v)<.32)k=kind===3?2:1;
    // air holes on top
    for(const[a,b,e]of vents)if(Math.hypot((u-a)*.8,v-b,(side-e)*1.5)<.042)k=3;
    const o=(y*N+x)*4,ink=inks[k];px[o]=ink[0];px[o+1]=ink[1];px[o+2]=ink[2];px[o+3]=255;
   }
   g.putImageData(img,0,0);
  });
  const map=new THREE.CanvasTexture(c);map.anisotropy=4;PAINTED.set(key,map);
 }
 return PAINTED.get(key);
}
// the shell, and behind the head the plate: an upright oval. "round" and "rings" are how finely it is made
function maskShell(size,rings,round){
 const pos=[],uv=[],index=[],mid=v3(...MASK_MID),put=p=>{pos.push(p.x,p.y,p.z);uv.push(...maskUV(p));};
 for(let i=0;i<=rings;i++)for(let j=0;j<=round;j++){
  const f=j/round*Math.PI*2,t=i/rings,from=maskOpening(f),p=maskPoint(...maskDir(from+(maskReach(f)-from)*Math.pow(t,1.15),f),size);
  // a lip round the opening
  put(p.sub(mid).multiplyScalar(1+.035*Math.exp(-Math.pow(t/.07,2))).add(mid));
  if(i&&j){const q=i*(round+1)+j,o=q-round-1;index.push(o-1,q-1,o,o,q-1,q);}
 }
 const first=pos.length/3,n=Math.max(2,rings>>2),m=round>>1,B=v3(-1,.06,0).normalize(),U2=v3(.06,1,0).normalize(),S=v3(0,0,1);
 put(maskPoint(B.x,B.y,B.z,size*.985));
 for(let i=1;i<=n;i++)for(let j=0;j<=m;j++){
  const phi=j/m*Math.PI*2,alpha=i/n/Math.hypot(Math.cos(phi)/.56,Math.sin(phi)/.47),d=B.clone().multiplyScalar(Math.cos(alpha)).addScaledVector(U2,Math.sin(alpha)*Math.cos(phi)).addScaledVector(S,Math.sin(alpha)*Math.sin(phi));
  put(maskPoint(d.x,d.y,d.z,size*.985));
  if(j){const q=first+1+(i-1)*(m+1)+j;if(i===1)index.push(first,q-1,q);else{const o=q-m-1;index.push(o-1,q-1,o,o,q-1,q);}}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();return geo;
}
function mask(g,o){
 const pick=o.seed||11,mid=v3(...MASK_MID),dark=soft(0x14171c,.8);dark.side=THREE.DoubleSide;
 // its colours: the shell's own, the goalkeeper's shirt (or red or black, where the two are too much alike), and a line between them
 const shade=c=>'#'+c.getHexString(),light=c=>c.r*.3+c.g*.59+c.b*.11,base=o.helmet.color,shirt=(o.sleeve||o.helmet).color;
 const far=Math.abs(base.r-shirt.r)+Math.abs(base.g-shirt.g)+Math.abs(base.b-shirt.b)>.6,accent=far?shade(shirt):light(base)>.5?['#e8402f','#1f55c0','#1b1e24'][pick%3]:['#e8402f','#f2c21c','#f4f6f8'][pick%3];
 const paint=new THREE.MeshPhongMaterial({color:0xffffff,map:maskPicture(shade(base),accent,light(base)>.5?'#1b1e24':'#f4f6f8',(pick>>>2)%4),specular:0x8a8a8a,shininess:60,side:THREE.DoubleSide});
 add(g,maskShell(1,seg(22,12),seg(64,36)),paint,0,0,0);
 // what is seen in the gaps behind: a close cap, and inside the shell its dark lining
 add(g,maskShell(.955,seg(8,5),seg(32,20)),dark,0,0,0);
 // (the back half of a ball: it must not come through his face)
 add(g,new THREE.SphereGeometry(.212,seg(16,10),seg(12,8),-Math.PI/2,Math.PI),o.hair||dark,-.006,.04,0);
 // ---- the cage: its wires are drawn on a round sheet (s across, t up) whose rim is the edge of the opening;
 // the sheet bulges out in front of the face ----
 const sheet=(s,t)=>{const r=Math.min(1,Math.hypot(s,t)),f=Math.atan2(s,t),p=maskPoint(...maskDir(r*maskOpening(f),f));return p.sub(mid).multiplyScalar(1.02+.2*(1-r*r)).add(mid);};
 const wires=[],wire=(points,closed=false,r=.0046)=>wires.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([s,t])=>sheet(s,t)),closed,'catmullrom',.5),closed?seg(48,28):Math.max(4,Math.round(points.length*seg(3,2))),r,seg(5,3),closed));
 // from one side of the sheet to the other, at the height t(s)
 const across=(t,from=-1,to=1,n=9)=>Array.from({length:n},(_,i)=>{const s=from+(to-from)*i/(n-1),y=typeof t==='function'?t(s):t;return[s*Math.sqrt(Math.max(0,1-y*y))*(from===-1&&to===1?1:1),y];}),
  down=(s,from,to,n=7)=>Array.from({length:n},(_,i)=>{const t=from+(to-from)*i/(n-1);return[s,t];}),inside=list=>list.filter(([s,t])=>s*s+t*t<=1.0001);
 wire(Array.from({length:28},(_,i)=>[Math.sin(i/28*Math.PI*2),Math.cos(i/28*Math.PI*2)]),true,.0064);
 const steel=[0xc9d0d9,0x20242b,0xf4f6f8,0xc9d0d9][(pick>>>4)%4];
 if((pick>>>6)%2){
  // straight wires: a grid
  for(const t of[.64,.32,0,-.32,-.64])wire(across(t));
  for(const s of[-.05,.05])wire(down(s,-.998,.998,9));
  for(const s of[-.5,.5])wire(down(s,-.86,.86,7));
 }else{
  // two large eyes: one wire over the brow, and under each eye one that runs up and outwards from the nose
  wire(across(s=>.6-.1*s*s));
  for(const s of[-.05,.05])wire(down(s,-.998,.998,9));
  for(const e of[-1,1]){
   wire([[e*.05,-.1],[e*.3,-.09],[e*.58,-.02],[e*.82,.1],[e*.975,.22]]);
   wire([[e*.05,-.4],[e*.35,-.4],[e*.65,-.36],[e*.915,-.4]]);wire([[e*.05,-.7],[e*.38,-.7],[e*.7,-.71]]);
   wire(down(e*.42,-.905,-.09,6));wire(down(e*.4,.585,.915,3));wire(down(e*.72,-.69,.04,5));
  }
 }
 // where it is screwed to the shell: two clips on the forehead, one at each cheek and two on the chin
 for(const[s,t]of[[-.32,.96],[.32,.96],[-.99,-.12],[.99,-.12],[-.3,-.955],[.3,-.955]]){const p=sheet(s,t),m=new THREE.SphereGeometry(.0135,seg(8,5),seg(6,4));m.translate(p.x,p.y,p.z);wires.push(m);}
 add(g,joined(wires),new THREE.MeshPhongMaterial({color:steel,specular:0x9a9a9a,shininess:110}),0,0,0);
 // the cup his chin rests in
 ball3(g,.06,dark,v3(.128,-.19,0),.8,.55,1.25);
 // ---- the straps: flat bands lying on the head, from the shell to the plate ----
 const strap=(dirs,width=.03)=>{
  const P=dirs.map(d=>maskPoint(d.x,d.y,d.z,.995)),pos=[],index=[];
  P.forEach((p,i)=>{const along=P[Math.min(P.length-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),out=p.clone().sub(mid).normalize(),side=out.cross(along).normalize().multiplyScalar(width/2);
   pos.push(p.x+side.x,p.y+side.y,p.z+side.z,p.x-side.x,p.y-side.y,p.z-side.z);if(i){const q=i*2;index.push(q-2,q-1,q,q,q-1,q+1);}});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));geo.setIndex(index);geo.computeVertexNormals();add(g,geo,dark,0,0,0);
 };
 const round=(az,el)=>v3(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az)),band=(a,b,n=5)=>Array.from({length:n},(_,i)=>round(a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)));
 for(const e of[-1,1]){strap(band([e*1.95,.34],[e*2.72,.2]));strap(band([e*1.95,-.3],[e*2.74,-.2]));}
 strap(band([Math.PI,.82],[Math.PI,.46],4).map(d=>v3(d.x,d.y,0).normalize()));
}
const skinOf=seed=>SKINS[seed===undefined?2:seed%SKINS.length],hairOf=seed=>HAIRS[(seed>>>3||0)%(skinOf(seed)<0xd00000?2:HAIRS.length)];
// the faces of earlier matches make room, the oldest first
function tidyFaces(){const kept=[...PAINTED.keys()].filter(k=>k.startsWith('f,'));kept.slice(0,Math.max(0,kept.length-100)).forEach(k=>PAINTED.delete(k));}
const beardOf=seed=>{const rnd=dice(seed||11);return rnd()<.45?(rnd()<.5?2:1):0;};
// A face takes as long to paint as the rest of a figure takes to build. So it can be done beforehand,
// in a frame of its own: true when this person's face was already there.
let painted=null;
function faceReady(name){
 const seed=nameHash(name),skin=skinOf(seed),before=PAINTED.size,picture=facePicture(seed||11,skin,hairOf(seed),beardOf(seed));
 if(PAINTED.size===before)return true;
 // drawing it somewhere makes the browser finish the picture now
 painted??=document.createElement('canvas').getContext('2d');painted.drawImage(picture,0,0,1,1);
 return false;
}
function head(parent,at,o){
 const g=new THREE.Group();g.position.copy(at);g.position.y-=.015;g.scale.setScalar(.88);parent.add(g);
 const rnd=dice(o.seed||11),beard=rnd()<.45?(rnd()<.5?2:1):0;
 const face=new THREE.CanvasTexture(facePicture(o.seed||11,o.skinColour,o.hairColour,beard));face.anisotropy=4;
 const faceMat=soft(0xffffff,.62,face);
 limb(g,v3(-.03,-.29,0),v3(-.025,-.08,0),.1,.092,o.skin);
 const shape={long:.98+rnd()*.06,jaw:-.05+rnd()*.13,nose:.82+rnd()*.32};
 add(g,skull(.2,shape),faceMat,0,.035,0);
 // ears: a rim, the lobe and the hollow inside
 for(const s of[-1,1]){
  const ear=new THREE.Group();ear.position.set(-.012,.02,s*.163);ear.rotation.set(0,s*.28,-.12);g.add(ear);
  ball3(ear,.04,o.skin,v3(0,0,0),.72,1.28,.24);ball3(ear,.02,o.skin,v3(.004,-.033,0),.95,1.05,.46);
  const rim=add(ear,new THREE.TorusGeometry(.033,.0085,seg(7,4),seg(18,10),Math.PI*1.45),o.skin,0,.004,s*.009);rim.scale.set(.82,1.35,1);rim.rotation.z=-.25;
  ball3(ear,.017,soft(mix(css(o.skinColour),'#5a2018',.5)),v3(.004,-.002,s*.0075),.8,1.35,.35);
 }
 if(o.keeper){
  mask(g,o);
 }else{
  // cropped, short and tousled, thick curls, or longer under a headband
  const tex=new THREE.CanvasTexture(hairPicture(o.hairColour)),mat=soft(0xffffff,.9,tex),k=o.style||0;
  add(g,hairShell(.2,[1.02,1.05,1.08,1.05][k],[.012,.075,.12,.06][k],[0,.05,.12,.42][k],o.seed||11,shape),mat,0,.035,0);
  if(k===3){const band=add(g,new THREE.TorusGeometry(.196,.012,6,36),soft([0x1c232c,0xf4f6f8,0xe8467c,0x1c232c,0x2a9be8][(o.seed>>>5)%5]),-.006,.134,0);band.rotation.x=Math.PI/2;band.scale.set(1.0,.835,1.7);}
 }
 return g;
}
// a limb shaped by its muscles: thickness at even steps from one end to the other
function muscle(parent,a,b,radii,mat){
 const d=b.clone().sub(a),len=d.length(),n=radii.length-1;
 const points=radii.map((r,i)=>new THREE.Vector2(r,len*i/n));
 const m=add(parent,new THREE.LatheGeometry(points,seg(11,8)),mat,a.x,a.y,a.z);
 m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
}
// The spine of a healthy back, seen from the side: how far forward of a straight line it runs at
// each height above the hips. In at the small of the back, out between the shoulders, and forward
// again up the neck to where the head sits.
const SPINE=[[0,0],[.12,.012],[.25,.018],[.4,.006],[.55,-.012],[.68,-.016],[.78,-.008],[.88,.01],[1,.032],[1.2,.05]];
function spine(y){
 let k=1;while(k<SPINE.length-1&&SPINE[k][0]<y)k++;
 const[a,p]=SPINE[k-1],[b,q]=SPINE[k],f=Math.max(0,Math.min(1,(y-a)/(b-a)));
 return p+(q-p)*f*f*(3-2*f)*.5+(q-p)*f*.5;
}
// the shirt: hips to collar, shaped like a trained body, with a chest, a flat stomach, shoulder
// blades and the hollow of the back; its picture wraps round it
// Chest and shoulders are one piece: at each height, half the width and half the depth.
const TRUNK=[[-.1,.303,.212],[0,.291,.204],[.1,.281,.197],[.2,.274,.192],[.3,.274,.192],[.4,.28,.197],[.5,.288,.203],[.6,.303,.206],[.68,.327,.198],[.74,.347,.182],[.785,.354,.164],[.815,.346,.147],[.838,.322,.13],[.855,.285,.116],[.87,.23,.102],[.882,.165,.089],[.892,.115,.077],[.9,.085,.066]];
function trunk(y){
 let k=1;while(k<TRUNK.length-1&&TRUNK[k][0]<y)k++;
 const[a,w,d]=TRUNK[k-1],[b,w1,d1]=TRUNK[k],f=(y-a)/(b-a);return[w+(w1-w)*f,d+(d1-d)*f];
}
function torso(parent,mat,width){
 const heights=[],low=seg(20,12),bump=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2));
 for(let i=0;i<low;i++)heights.push(-.1+i/low*.8);
 heights.push(.7,.74,.77,.795,.815,.83,.845,.858,.87,.882,.892,.9);
 const geo=new THREE.LatheGeometry(heights.map(y=>new THREE.Vector2(1,y)),seg(48,28)),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++){
  const c=p.getX(i),y=p.getY(i),s=p.getZ(i),side=Math.abs(s),[w,d]=trunk(y);
  // flatter in front and behind than a circle
  const out=Math.pow(Math.abs(c)**2.6+side**2.6,-1/2.6);
  const dx=c>0?c*(.055*bump(y,.61,.13)*bump(side,.45,.42)-.025*bump(s,0,.1)*bump(y,.6,.13)-.03*bump(y,.28,.16))
   :c*(.025*bump(y,.62,.15)*bump(side,.48,.32)-.04*bump(s,0,.13)*bump(y,.47,.26)-.02*bump(y,.24,.16));
  p.setXYZ(i,(c*out+dx)*d*width+spine(y),y,s*out*w*width);uv.setY(i,y+.1);
 }
 geo.computeVertexNormals();return add(parent,geo,mat,0,0,0);
}
// a hand closed round the stick, or open in the air
function hand(parent,at,o,along){
 if(o.keeper){ball3(parent,.12,o.glove,at,1.2,.8,1);limb(parent,at,v3(at.x+.15,at.y+.03,at.z),.06,.045,o.glove);return;}
 ball3(parent,.062,o.skin,at,1.05,1,1);
 const axis=(along||v3(.4,-.8,0)).clone().normalize(),out=v3(1,.3,0).normalize(),side=axis.clone().cross(out).normalize();
 for(let i=0;i<4;i++){
  const base=at.clone().add(axis.clone().multiplyScalar((i-1.5)*.03)),tip=base.clone().add(out.clone().multiplyScalar(.072)).add(side.clone().multiplyScalar(.026));
  limb(parent,base,tip,.017,.014,o.skin);ball3(parent,.015,o.skin,tip);
 }
 limb(parent,at,at.clone().add(side.clone().multiplyScalar(-.075)).add(out.clone().multiplyScalar(.035)),.023,.016,o.skin);
}
function arm(parent,shoulder,elbow,to,o,along){
 ball3(parent,.0965,o.shoulder||o.sleeve,shoulder);
 const ring=(a,b,from,ra,rb,mat)=>muscle(parent,a.clone().lerp(b,from),a.clone().lerp(b,from+.07),[ra,rb],mat);
 if(o.keeper){
  muscle(parent,shoulder,elbow,[.115,.12,.105,.095],o.sleeve);ball3(parent,.096,o.sleeve,elbow);muscle(parent,elbow,to,[.095,.098,.082,.07],o.sleeve);
  o.cuff?.forEach((mat,i)=>ring(elbow,to,.76+i*.09,.096-i*.008,.092-i*.008,mat));
 }else if(o.long){
  // a tracksuit top: sleeves down to the wrists
  muscle(parent,shoulder,elbow,[.1,.104,.092,.08],o.sleeve);ball3(parent,.074,o.sleeve,elbow);muscle(parent,elbow,to,[.074,.07,.056,.046],o.sleeve);
 }else{
  // short sleeve over the upper arm, bare forearm
  const cuff=shoulder.clone().lerp(elbow,.76);
  muscle(parent,shoulder,cuff,[.096,.103,.106],o.sleeve);
  o.cuff?.forEach((mat,i)=>ring(shoulder,cuff,.8+i*.1,.11-i*.002,.111-i*.002,mat));muscle(parent,shoulder,elbow,[.07,.084,.072,.054],o.skin);
  ball3(parent,.052,o.skin,elbow);muscle(parent,elbow,to,[.052,.066,.052,.034],o.skin);
 }
 hand(parent,to,o,along);
}
function shoe(parent,at,mat,sole){
 ball3(parent,.095,mat,v3(at.x+.05,at.y,at.z),1.6,.92,1.06);ball3(parent,.08,mat,v3(at.x+.18,at.y-.018,at.z),1.45,.72,1.05);
 ball3(parent,.092,sole||soft(0xd7dce4,.6),v3(at.x+.085,at.y-.066,at.z),2.05,.26,1.06);
 for(const s of[-1,1])limb(parent,v3(at.x+.02,at.y-.02,at.z+s*.099),v3(at.x+.2,at.y+.012,at.z+s*.08),.012,.008,soft(0xf4f6f8,.5));
}
// pose: 'stick', 'keeper' (see keeper.js), 'keepersit', 'stand' or 'sit'
function human(o){
 const body=new THREE.Group(),upper=new THREE.Group(),legs=[],knees=[],keeper=o.pose==='keeper'||o.pose==='keepersit',sit=o.pose==='sit'||o.pose==='keepersit';
 const skinColour=skinOf(o.seed),hairColour=hairOf(o.seed);
 o={skin:soft(skinColour,.62),hair:soft(hairColour,.9),skinColour,hairColour,style:o.seed===undefined?1:(o.seed>>>7)%8===0?0:1+(o.seed>>>7)%3,...o,keeper};
 if(o.pose==='keeper')return keeperRig(o);
 const hip=sit?.92:1.42,lean=sit?-.06:o.pose==='stick'?-.42:-.04;
 upper.position.y=hip;upper.rotation.order='YXZ';upper.rotation.z=lean;body.add(upper);
 torso(upper,o.jersey,keeper?1.34:1);
 const collar=add(upper,new THREE.TorusGeometry(.1,.018,8,24),o.sleeve,spine(.895),.895,0);collar.rotation.x=Math.PI/2;collar.rotation.y=-.2;
 // the seat of the shorts carries on from the waist, flush with the shirt
 muscle(upper,v3(0,-.15,0),v3(0,.012,0),[.13,.19,.207],o.shorts).scale.set(.68,1,1.1);
 const band=add(upper,new THREE.TorusGeometry(.208,.014,8,32),o.shorts,0,.015,0);band.rotation.x=Math.PI/2;band.scale.set(.68,1.1,1);
 const neck=head(upper,v3(spine(1.11)-.025,1.11,0),o);
 // the neck bends back against the lean of the body, so that the eyes stay on the play
 neck.rotation.z=neck.userData.tilt=-lean*.6;
 // the referees' arms turn at the shoulder, for their signals
 const limbs={arms:[],legs:[]},joint=at=>{const g=new THREE.Group();g.position.copy(at);g.rotation.order='YXZ';body.add(g);return g;};
 for(const s of[-1,1]){
  const thigh=new THREE.Group();thigh.position.set(0,hip,s*(keeper?.17:.15));thigh.rotation.z=sit?1.5:.35;body.add(thigh);
  // a goalkeeper on his feet wears long padded trousers
  const flesh=keeper||o.long?o.shorts:o.skin;
  muscle(thigh,v3(0,0,0),v3(0,-.72,0),keeper?[.14,.152,.142,.118,.092]:[.125,.13,.12,.1,.078],flesh);
  const cloth=!keeper&&o.legCloth?.[s>0?0:1];
  if(cloth)muscle(thigh,v3(0,-.57,0),v3(0,.05,0),[.162,.166,.166,.15],cloth);
  else muscle(thigh,v3(0,.05,0),v3(0,-.57,0),keeper?[.15,.176,.17,.158]:[.15,.166,.166,.162],o.shorts);
  const knee=new THREE.Group();knee.position.y=-.72;knee.rotation.z=sit?-1.5:-.7;thigh.add(knee);
  ball3(knee,keeper?.14:.077,flesh,v3(.008,0,0),1,1.1,.98);
  muscle(knee,v3(0,0,0),v3(0,-.15,0),keeper?[.14,.13]:[.077,.084],flesh);
  if(keeper)muscle(knee,v3(-.006,-.11,0),v3(0,-.68,0),[.096,.122,.116,.086,.062,.058],o.socks);
  // a bare knee, the calf behind the shin, and socks pulled up over most of it
  else{muscle(knee,v3(-.004,-.12,0),v3(-.016,-.3,0),[.08,.088,.084],flesh);muscle(knee,v3(-.012,-.22,0),v3(0,-.68,0),[.095,.1,.093,.074,.056,.053],o.socks);}
  shoe(knee,v3(0,-.69,0),o.shoes,o.sole);
  legs.push(thigh);knees.push(knee);
 }
 // where the shoulders sit once the body leans
 const shoulder=s=>v3(spine(.76)*.6-Math.sin(lean)*.76,hip+Math.cos(lean)*.76,s*(keeper?.45:.305));
 const bend=(from,to,out)=>from.clone().lerp(to,.5).add(out);
 let rig=null;
 if(o.pose==='stick'){
  // his arms and stick are moved joint by joint
  rig=skaterRig(o);
 }else if(o.pose==='sit'&&o.bench){
  // waiting on the bench: both hands on his stick, stood up between his feet
  const side=o.side||1,top=v3(.58,1.78,side*.05),foot=top.clone().addScaledVector(v3(.5,-1.64,side*.1).normalize(),STICK),stick=new THREE.Group();
  for(const s of[-1,1]){const from=shoulder(s),to=top.clone().lerp(foot,s===side?.36:.05);arm(body,from,from.clone().lerp(to,.5).add(v3(-.06,-.14,s*.17)),to,o,foot.clone().sub(top));}
  body.add(stick);stickModel(stick,side,o.seed||0);placeStick(stick,foot,top);
 }else for(const s of[-1,1]){
  const from=shoulder(s);
  // on the bench, hands resting over his knees
  if(sit&&keeper)arm(body,from,v3(.12,hip+.3,s*.6),v3(.56,hip+.2,s*.3),o);
  else if(o.signals){const g=joint(from);arm(g,v3(0,0,0),v3(-.02,hip+.28,s*.48).sub(from),v3(.06,hip-.1,s*.48).sub(from),o);limbs.arms.push(g);}
  else if(sit)arm(body,from,v3(.12,hip+.3,s*.45),v3(.56,hip+.2,s*.24),o);
  else arm(body,from,v3(-.02,hip+.28,s*.48),v3(.06,hip-.1,s*.48),o);
 }
 return{neck,body,upper,rig,legs,knees,limbs};
}
