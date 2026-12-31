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
 const bump=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2)),flat=Math.hypot(u,w),c=flat>1e-6?u/flat:1,s=flat>1e-6?w/flat:0,side=Math.abs(s),low=Math.max(0,-v);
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
  const u=p.getX(i)/r,v=p.getY(i)/r,w=p.getZ(i)/r,turn=Math.acos(Math.max(-1,Math.min(1,u/(Math.hypot(u,w)||1))))/Math.PI;
  const h=hairline(turn)-drop*Math.max(0,Math.min(1,(turn-.3)*2.5));
  const lock=Math.sin(u*9+o)*Math.sin(w*11+o*2)+.7*Math.sin(v*13+u*8+o*3)*Math.sin(w*17-o)+.5*Math.sin(u*23+w*19+o);
  const full=thick+mess*(.5+.5*lock)*Math.max(.25,v+.35)+mess*1.3*Math.max(0,u-.05)*Math.max(0,v-.45)*2;
  const edge=Math.max(0,Math.min(1,(v-h+.05)/.17));grow.push(.93+(full-.93)*edge*edge*(3-2*edge));
 }
 return shapeHead(geo,r,grow,shape);
}
// A goalkeeper's mask: a hard glossy shell with a raised panel over the forehead, a ledge above the
// eyes, cheeks set back behind an edge and a long jutting chin, open in front of the face.
// (u,v,w) is a direction from the middle of the head: forward, up and to the side.
function maskPoint(u,v,w,size=1){
 const ease=(v,a,b)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v);},side=Math.abs(w),low=Math.max(0,-v),front=ease(u,-.1,.55);
 let x=.262*u,y=.292*v,z=.236*w,k=1;
 // the panel over the forehead widens towards the back; its edges are sharp
 k+=.05*(1-ease(side,.2+.12*(1-u),.27+.12*(1-u)))*ease(v,.36,.5);
 // the ledge above the eyes, and the hollow over it
 k+=.045*ease(v,.24,.32)*(1-ease(v,.36,.5))*ease(u,.1,.5);
 // the widest place is a rib that runs back from the corner of the eyes; under it the cheek is set in
 k+=.05*ease(v,-.1,.02)*(1-ease(v,.1,.3))*ease(side,.45,.7);k-=.045*(1-ease(v,-.2,-.1))*ease(side,.35,.6);
 x*=k;y*=k;z*=k;
 // the chin reaches forward and down and keeps its width; behind, the shell ends above the neck
 x+=.1*Math.pow(low,1.3)*front;y-=.15*Math.pow(low,1.6)*front;z*=1+(.38*ease(low,.55,.95)-.1*low)*front;
 y*=1-.36*ease(low,.05,.65)*(1-front);
 return v3(x*size-.012,y*size+.045,z*size);
}
function maskShell(size){
 const rings=seg(30,16),round=seg(72,40),pos=[],index=[];
 for(let i=0;i<=rings;i++)for(let j=0;j<=round;j++){
  // the opening: straight along the top, a deep bow below
  const f=j/round*Math.PI*2,up=Math.cos(f),out=Math.sin(f),n=up>0?4:2.3,from=(Math.abs(up/(up>0?.37:.74))**n+Math.abs(out/.93)**n)**(-1/n),a=from+(Math.PI-from)*Math.pow(i/rings,1.25);
  pos.push(...maskPoint(Math.cos(a),Math.sin(a)*up,Math.sin(a)*out,size).toArray());
  if(i&&j){const p=i*(round+1)+j,q=p-round-1;index.push(q-1,p-1,q,q,p-1,p);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));geo.setIndex(index);geo.computeVertexNormals();return geo;
}
function mask(g,o){
 const pick=o.seed||11,gloss=(color,shine=70)=>new THREE.MeshPhongMaterial({color,specular:0x9a9a9a,shininess:shine,side:THREE.DoubleSide});
 const dark=soft(0x14171c,.8),steel=[0xc9d0d9,0x20242b,0xc9d0d9,0xf4f6f8][(pick>>>4)%4];dark.side=THREE.DoubleSide;
 add(g,maskShell(1),gloss(o.helmet.color),0,0,0);add(g,maskShell(.95),dark,0,0,0);
 // the cage bulges in front of the opening
 const at=(y,z)=>v3(-.012+.335*Math.sqrt(Math.max(.04,1-((y+.01)/.37)**2-(z/.262)**2)),y,z),wires=[];
 const bar=(points,closed=false,r=.0052)=>wires.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([y,z])=>at(y,z)),closed,'catmullrom',.5),closed?seg(40,24):seg(12,7),r,seg(5,3),closed));
 const oval=(y,ry,rz,n=14)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return[y+Math.cos(a)*ry,Math.sin(a)*rz];});
 const half=[[.158,.06],[.158,.13],[.15,.19],[.105,.212],[.03,.21],[-.05,.188],[-.12,.148],[-.17,.09]];
 bar([[.158,0],...half,[-.188,0],...half.map(([y,z])=>[y,-z]).reverse()],true,.0072);
 // the large eye and the small one under it, crossing each other
 bar(oval(.05,.088,.142),true);bar([[-.183,.105],[-.12,.118],[-.06,.095],[-.034,.045],[-.03,0],[-.034,-.045],[-.06,-.095],[-.12,-.118],[-.183,-.105]]);
 for(const s of[-1,1]){
  bar([[.158,s*.011],[-.01,s*.011],[-.188,s*.011]]);
  bar([[.158,s*.075],[.12,s*.1]]);bar([[.156,s*.15],[.1,s*.128]]);
  bar([[.13,s*.205],[.06,s*.172],[-.03,s*.15],[-.11,s*.152]]);bar([[.03,s*.21],[-.01,s*.17],[-.045,s*.1]]);
  const clip=at(-.186,s*.055);for(const[dx,r]of[[-.012,.011],[-.026,.013]]){const m=new THREE.SphereGeometry(r,seg(8,5),seg(6,4));m.translate(clip.x+dx,clip.y-.012,clip.z);wires.push(m);}
 }
 add(g,joined(wires),gloss(steel,120),0,0,0);
 // each of these lies flat on the shell: straps, long slots over the forehead, three slots in the jaw
 const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),flat=(geo,u,v,w,mat=dark,turn=0)=>{
  const n=v3(u,v,w).normalize(),p=maskPoint(n.x,n.y,n.z),e=.03,q=maskPoint(...n.clone().add(v3(0,e,0)).normalize().toArray()),r=maskPoint(...v3(n.x*Math.cos(e)-n.z*Math.sin(e),n.y,n.x*Math.sin(e)+n.z*Math.cos(e)).toArray());
  const up=q.sub(p).normalize(),out=r.sub(p).normalize().cross(up).normalize();if(out.dot(n)<0)out.negate();
  const m=add(g,geo,mat,p.x,p.y,p.z);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(out),up,out));m.rotateZ(turn);return m;};
 const plate=soft(steel,.4);
 for(const s of[-1,1]){
  for(const v of[.3,-.33]){for(const u of[-.2,-.42,-.68])flat(box(.062,.04,.012),u,v,s*Math.sqrt(1-Math.min(.9,u*u+v*v)));flat(box(.02,.05,.018),-.08,v,s,plate);}
  for(const[u,v,w]of[[.62,.66,.5],[.3,.78,.56],[-.05,.8,.6]])flat(new THREE.SphereGeometry(.02,seg(10,6),4),u,v,s*w,dark,.5*s).scale.set(.6,1.25,.16);
  for(let i=0;i<3;i++)flat(box(.014,.036,.008),.5-i*.16,-.62+i*.04,s*(.52+i*.1),dark,s*.45);
 }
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
// Sticks. A design is one picture: the blade in the upper half, a frame filled with a net of ribs,
// and below it the shaft unrolled, from the blade on the left to the end of the grip on the right.
// Every player keeps the design that his name gives him.
const BLADES=['#f4f6f8','#ff7a2b','#7be03a','#35c3dc','#1f252e','#f22fc4','#e7ff3a','#ffb35c','#f4f6f8','#e8402f'],
 ACCENTS=['#e8264f','#35c3dc','#7be03a','#f22fc4','#ff7a2b','#e7ff3a','#4f7dff'],GRIPS=['#f4f6f8','#23272e','#f4f6f8','#23272e','#8f969f','#f4f6f8','#2a6fd0','#e8467c'];
let bladeLook=0;
function stickPicture(look){
 const n=look%40,key='stick'+n;
 if(PAINTED.has(key))return PAINTED.get(key);
 const colour=BLADES[n%BLADES.length],accent=ACCENTS[(n*3+(n>>3))%ACCENTS.length],grip=GRIPS[(n*5+(n>>2))%GRIPS.length],k=seg(1,.5),rnd=dice(n*97+5);
 const c=canvas(1024*k,512*k,g=>{
  g.scale(k,k);g.lineCap='round';g.lineJoin='round';g.strokeStyle=g.fillStyle=colour;
  const line=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();};
  // Ribs with a lit edge and a shaded one. Strong ones fan out from the heel to the tip, thinner ones
  // cross them at a slant, and the holes grow towards the middle.
  const shade=mix(colour,'#000000',colour==='#1f252e'?.45:.38),shine=mix(colour,'#ffffff',.35);
  const curve=(w,pts)=>{for(const[dy,c,part]of[[2,shade,1],[-1,colour,.8],[-3,shine,.22]]){g.strokeStyle=c;g.lineWidth=w*part;g.beginPath();g.moveTo(pts[0],pts[1]+dy);g.quadraticCurveTo(pts[2],pts[3]+dy,pts[4],pts[5]+dy);g.stroke();}};
  const across=n%3===0?[[250,40],[350,64],[455,70],[560,74],[665,66],[765,56],[860,40]]:[[240,-50],[335,-58],[430,-64],[530,-64],[635,-58],[740,-48],[845,-34]];
  for(const[x,lean]of across)curve(15,[x,8,x+lean*.8,120,x+lean,248]);
  if(n%2)for(const[x,lean]of[[300,190],[520,-170],[740,170]])curve(13,[x,8,x+lean*.5,128,x+lean,248]);
  curve(20,[130,86,560,70,1016,96]);curve(20,[120,166,560,182,1016,158]);
  // the solid heel, thinner towards the net, with a row of round holes
  g.fillStyle=colour;g.beginPath();g.moveTo(0,0);g.lineTo(235,0);g.quadraticCurveTo(150,60,168,128);g.quadraticCurveTo(150,200,215,256);g.lineTo(0,256);g.fill();
  curve(7,[40,10,84,128,60,250]);
  g.globalCompositeOperation='destination-out';
  for(const[x,y,r]of[[150,40,15],[128,92,17],[122,150,17],[140,208,15]]){g.beginPath();g.ellipse(x,y,r*1.25,r,0,0,7);g.fill();}
  g.globalCompositeOperation='source-over';
  // the rim, heaviest along the floor
  g.fillStyle=colour;g.fillRect(150,0,874,21);g.fillRect(975,0,49,256);g.fillRect(130,218,894,38);
  g.fillStyle=shade;g.fillRect(170,19,810,4);g.fillStyle=shine;g.fillRect(170,217,810,4);
  // some blades have an edge in a second colour
  if(n%4===1){g.fillStyle=accent;g.fillRect(180,232,844,24);g.fillRect(1000,120,24,136);}
  g.fillStyle=colour;g.fillRect(0,100,24,60);
  // the shaft: dark, faintly woven, with rings and arrows in the second colour
  g.fillStyle=n%5===3?colour:'#14171c';g.fillRect(0,262,1024,250);
  g.globalAlpha=.1;g.fillStyle='#ffffff';for(let x=0;x<700;x+=12)for(let y=262;y<512;y+=24)g.fillRect(x+(y%48?6:0),y,6,12);g.globalAlpha=1;
  const second=accent===colour?'#f4f6f8':accent;
  const arrows=(x,m,col)=>{g.strokeStyle=col;for(let i=0;i<m;i++)for(const y of[262,387])line(9,x+i*24,y+6,x+i*24+34,y+62,x+i*24,y+118);};
  arrows(70,3,second);arrows(330,2,n%3?'#f4f6f8':colour);arrows(560,3,second);
  g.fillStyle=second;for(const x of[40,250,500])g.fillRect(x,262,6,250);
  g.fillStyle='#f4f6f8';for(const y of[318,443])g.fillRect(170,y,66,7),g.fillRect(400,y,84,9);
  // the grip: a band wound round and round
  g.fillStyle=grip;g.fillRect(672,262,352,250);g.fillStyle='#0b0d10';g.fillRect(664,262,10,250);
  for(let x=640;x<1040;x+=26){g.strokeStyle='#000000';g.globalAlpha=.3;line(5,x,262,x+26,512);g.strokeStyle='#ffffff';g.globalAlpha=.22;line(4,x+6,262,x+32,512);}
  g.globalAlpha=1;
 });
 const map=new THREE.CanvasTexture(c);map.anisotropy=4;PAINTED.set(key,map);return map;
}
// seen from the side a blade is bent like a banana: round at the heel, flat on the floor, its tip in the air
function bladeShape(side){
 const n=seg(26,15),m=4,pos=[],uv=[],index=[],
  // steps get shorter towards the round tip
  along=i=>1-(1-i/n)**1.6,
  mid=u=>.094+.17*Math.max(0,(u-.16)/.84)**2,
  half=u=>(.08-.006*u)*(u>.78?Math.sqrt(Math.max(0,1-((u-.78)/.22)**2.6)):1)*(u<.16?1-1.6*(.16-u):1),
  low=u=>mid(u)-half(u),high=u=>mid(u)+half(u)+.012*(1-u),
  bend=(u,w)=>-side*(.17*u*u-.026*(1-(2*w-1)**2)*Math.min(1,u*3)*(1-u*u));
 const put=(u,w,z,s,t)=>{pos.push(u*.5-.02,low(u)+(high(u)-low(u))*w,bend(u,w)+z);uv.push(s,t);return pos.length/3-1;};
 for(const z of[-.012,.012]){
  const first=pos.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)put(along(i),j/m,z,.004+along(i)*.992,.504+j/m*.492);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=first+i*(m+1)+j,b=a+m+1;z<0?index.push(a,a+1,b,b,a+1,b+1):index.push(a,b,a+1,b,b+1,a+1);}
 }
 // the edge all the way round, in the plain colour of the heel
 const edge=[];for(let i=0;i<=n;i++)edge.push([along(i),0]);for(let j=1;j<=m;j++)edge.push([1,j/m]);for(let i=n-1;i>=0;i--)edge.push([along(i),1]);edge.push([0,0]);
 for(let i=1;i<edge.length;i++){const[p,q]=[edge[i-1],edge[i]],a=put(...p,-.012,.02,.8),b=put(...q,-.012,.02,.8),c=put(...p,.012,.02,.8),d=put(...q,.012,.02,.8);index.push(a,b,c,b,d,c);}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();return geo;
}
// a stick from the grip to the blade
function stickAt(parent,top,blade,side){
 const mat=soft(0xffffff,.45,stickPicture(bladeLook));mat.alphaTest=.4;mat.side=THREE.DoubleSide;
 const d=top.clone().sub(blade),len=d.length(),dir=d.normalize();
 // the shaft and its thicker grip, "from" and "to" being shares of the length
 const tube=(from,to,ra,rb)=>{
  const geo=new THREE.CylinderGeometry(rb,ra,len*(to-from),seg(9,6),1,true),uv=geo.attributes.uv,at=blade.clone().addScaledVector(dir,len*(from+to)/2);
  for(let i=0;i<uv.count;i++)uv.setXY(i,from+uv.getY(i)*(to-from),.004+uv.getX(i)*.48);
  add(parent,geo,mat,at.x,at.y,at.z).quaternion.setFromUnitVectors(UP,dir);
 };
 tube(0,.66,.021,.021);tube(.655,1,.025,.027);
 limb(parent,top.clone().addScaledVector(dir,-.01),top.clone().addScaledVector(dir,.022),.032,.03,soft(0x14171c));
 // the socket that holds the shaft
 limb(parent,blade.clone().addScaledVector(dir,-.03),blade.clone().addScaledVector(dir,.085),.034,.025,soft(+('0x'+BLADES[bladeLook%40%BLADES.length].slice(1))));
 // the blade is hooked towards the forehand: to the left for a player with the right hand low
 // (side 1, blade on his right), to the right for one with the left hand low
 add(parent,bladeShape(side),mat,blade.x,blade.y>.5?blade.y-.09:0,blade.z);
}
// pose: 'stick', 'keeper', 'keeperup', 'keepersit', 'stand' or 'sit'
function human(o){
 const body=new THREE.Group(),upper=new THREE.Group(),swing=new THREE.Group(),legs=[],knees=[],kneel=o.pose==='keeper',keeper=kneel||o.pose==='keeperup'||o.pose==='keepersit',sit=o.pose==='sit'||o.pose==='keepersit';
 const skinColour=skinOf(o.seed),hairColour=hairOf(o.seed);
 bladeLook=o.seed||0;
 o={skin:soft(skinColour,.62),hair:soft(hairColour,.9),skinColour,hairColour,style:o.seed===undefined?1:(o.seed>>>7)%8===0?0:1+(o.seed>>>7)%3,...o,keeper};
 const hip=kneel?.74:sit?.92:1.42,lean=kneel?-.12:sit?-.06:o.pose==='stick'?-.24:-.04;
 upper.position.y=hip;upper.rotation.order='YXZ';upper.rotation.z=lean;body.add(upper);
 // the stick and arms hang from a joint at the shoulders, so that leaning does not push the blade into the floor
 const hold=new THREE.Group();hold.position.set(-Math.sin(lean)*.76,hip+Math.cos(lean)*.76,0);hold.rotation.order='ZXY';hold.userData.y=hold.position.y;body.add(hold);
 swing.position.copy(hold.position).negate();hold.add(swing);
 torso(upper,o.jersey,keeper?1.34:1);
 const collar=add(upper,new THREE.TorusGeometry(.1,.018,8,24),o.sleeve,spine(.895),.895,0);collar.rotation.x=Math.PI/2;collar.rotation.y=-.2;
 // the seat of the shorts carries on from the waist, flush with the shirt
 muscle(upper,v3(0,-.15,0),v3(0,.012,0),[.13,.19,.207],o.shorts).scale.set(.68,1,1.1);
 const band=add(upper,new THREE.TorusGeometry(.208,.014,8,32),o.shorts,0,.015,0);band.rotation.x=Math.PI/2;band.scale.set(.68,1.1,1);
 const neck=head(upper,v3(spine(1.11)-.025,1.11,0),o);
 // the neck bends back against the lean of the body, so that the eyes stay on the play
 neck.rotation.z=neck.userData.tilt=-lean*.6;
 // a kneeling goalkeeper's arms and legs turn at the joint, for the saves
 const limbs={arms:[],legs:[]},joint=at=>{const g=new THREE.Group();g.position.copy(at);g.rotation.order='YXZ';body.add(g);return g;};
 if(kneel){
  // on his knees, padded trousers, lower legs folded out behind
  for(const s of[-1,1]){
   const h=v3(0,hip,s*.2),g=joint(h),k=v3(.36,.2,s*.4).sub(h),a=v3(-.4,.14,s*.07).sub(h);
   muscle(g,v3(0,0,0),k,[.2,.215,.19,.165],o.shorts);ball3(g,.185,o.pad,k);if(o.stripe)muscle(g,k.clone().multiplyScalar(.42),k.clone().multiplyScalar(.56),[.214,.208],o.stripe);muscle(g,k,a,[.15,.14,.115,.095],o.socks);shoe(g,a,o.shoes,o.sole);
   limbs.legs.push(g);
  }
 }else for(const s of[-1,1]){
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
 let poses=null;
 if(o.pose==='stick'){
  const side=o.side,group=()=>{const g=new THREE.Group();swing.add(g);return g;};
  poses={two:group(),reach:group(),guard:group()};
  // the hand furthest from the blade holds the end of the stick
  const grip=(g,top,blade,both)=>{
   const along=blade.clone().sub(top);
   for(const s of both?[-side,side]:[-side]){const to=top.clone().lerp(blade,s===side?.42:.05),from=shoulder(s);arm(g,from,bend(from,to,v3(-.14,-.06,s*.17)),to,o,along);}
   stickAt(g,top,blade,side);
   // where a carried ball lies against the blade
   const spot=new THREE.Object3D();spot.position.set(blade.x+.18,0,blade.z-side*.075);g.add(spot);g.userData.spot=spot;
  };
  // the other arm, free for balance or to hold an opponent off
  const free=(g,to,elbow)=>arm(g,shoulder(side),elbow,to,o);
  grip(poses.two,v3(.42,1.5,-side*.06),v3(1.22,.09,side*.52),true);
  grip(poses.reach,v3(.92,1.42,-side*.04),v3(1.9,.09,side*.5),false);free(poses.reach,v3(-.42,1.62,side*.82),v3(-.1,1.85,side*.68));
  grip(poses.guard,v3(.45,1.45,-side*.14),v3(1.22,.09,side*.52),false);free(poses.guard,v3(.14,1.82,side*1.02),v3(-.1,1.86,side*.74));
  // celebrating: both arms up, the stick held high
  poses.cheer=group();
  const high=s=>v3(.22,hip+1.55,s*.66),shaft=v3(.3,hip+2.7,side*.98);
  for(const s of[-1,1])arm(poses.cheer,shoulder(s),bend(shoulder(s),high(s),v3(.04,-.06,s*.18)),high(s),o,s===side?shaft.clone().sub(high(s)):undefined);
  stickAt(poses.cheer,high(side),shaft,side);
  poses.cheer.userData.spot=poses.cheer;
  // for clapping hands in passing, running or standing in a line: the hand on that side held out and the stick low in the other
  for(const[name,s]of[['fiveL',-1],['fiveR',1]]){
   const g=poses[name]=group(),low=v3(.3,hip+.12,-s*.52),tip=v3(.95,.09,-s*.68);
   arm(g,shoulder(s),v3(0,hip+.66,s*.72),v3(.14,hip+.98,s*1.06),o);
   arm(g,shoulder(-s),v3(-.06,hip+.32,-s*.56),low,o,tip.clone().sub(low));stickAt(g,low.clone().add(v3(-.1,.22,0)),tip,side);
  }
  // a fist in the air, the stick hanging from the other hand
  const hanging=(g,s)=>{const grip=v3(.12,hip+.22,s*.56),foot=v3(.5,.09,s*.8);arm(g,shoulder(s),v3(-.06,hip+.42,s*.58),grip,o,foot.clone().sub(grip));stickAt(g,grip.clone().add(v3(-.08,.18,-s*.04)),foot,side);};
  poses.fist=group();
  arm(poses.fist,shoulder(-side),v3(.3,hip+.82,-side*.62),v3(.22,hip+1.42,-side*.46),o);
  hanging(poses.fist,side);
  // arms thrown round the men on either side
  poses.hug=group();
  arm(poses.hug,shoulder(-side),v3(.3,hip+.74,-side*.72),v3(.86,hip+.86,-side*.46),o);
  arm(poses.hug,shoulder(side),v3(.34,hip+.6,side*.7),v3(.78,hip+.7,side*.34),o);
  stickAt(poses.hug,v3(.76,hip+.72,side*.34),v3(1.0,.09,side*.7),side);
  for(const g of Object.values(poses))g.userData.spot??=g;
  for(const n in poses)poses[n].visible=n==='two';
 }else if(o.pose==='keeperup'){
  // standing with the ball in his hands, then throwing it overarm
  const side=o.side,group=(x,y,z)=>{const g=new THREE.Group(),spot=new THREE.Object3D();spot.position.set(x,y,z);g.add(spot);g.userData.spot=spot;body.add(g);return g;};
  poses={hold:group(.62,hip+.47,0),throw:group(-.2,hip+1.42,side*.46),run:group(0,hip,0)};
  for(const s of[-1,1])arm(poses.run,shoulder(s),v3(-.02,hip+.3,s*.55),v3(.3,hip+.12,s*.55),o);
  poses.run.visible=false;
  for(const s of[-1,1])arm(poses.hold,shoulder(s),v3(.2,hip+.34,s*.46),v3(.55,hip+.43,s*.1),o);
  arm(poses.throw,shoulder(side),v3(-.34,hip+.95,side*.56),v3(-.27,hip+1.34,side*.46),o);
  arm(poses.throw,shoulder(-side),v3(.3,hip+.55,-side*.46),v3(.7,hip+.6,-side*.3),o);
  poses.throw.visible=false;
  for(const[name,s]of[['fiveL',-1],['fiveR',1]]){
   const g=poses[name]=group(.62,hip+.47,0);
   arm(g,shoulder(s),v3(0,hip+.66,s*.72),v3(.14,hip+.98,s*1.06),o);
   arm(g,shoulder(-s),v3(-.02,hip+.3,-s*.56),v3(.2,hip+.02,-s*.56),o);
   g.visible=false;
  }
 }else if(o.pose==='sit'&&o.bench){
  // waiting on the bench: both hands on his stick, stood up between his feet
  const side=o.side||1,top=v3(.62,1.78,side*.05),foot=v3(.93,.09,side*.12);
  for(const s of[-1,1]){const from=shoulder(s),to=top.clone().lerp(foot,s===side?.4:.08);arm(body,from,from.clone().lerp(to,.5).add(v3(-.06,-.14,s*.17)),to,o,foot.clone().sub(top));}
  stickAt(body,top,foot,side);
 }else for(const s of[-1,1]){
  const from=shoulder(s);
  // on the bench, hands resting over his knees
  if(sit&&keeper)arm(body,from,v3(.12,hip+.3,s*.6),v3(.56,hip+.2,s*.3),o);
  else if(keeper){const g=joint(from);arm(g,v3(0,0,0),v3(.16,hip+.36,s*.74).sub(from),v3(.6,hip+.18,s*.72).sub(from),o);limbs.arms.push(g);}
  else if(o.signals){const g=joint(from);arm(g,v3(0,0,0),v3(-.02,hip+.28,s*.48).sub(from),v3(.06,hip-.1,s*.48).sub(from),o);limbs.arms.push(g);}
  else if(sit)arm(body,from,v3(.12,hip+.3,s*.45),v3(.56,hip+.2,s*.24),o);
  else arm(body,from,v3(-.02,hip+.28,s*.48),v3(.06,hip-.1,s*.48),o);
 }
 return{neck,body,upper,hold,swing:o.pose==='stick'?swing:null,poses,legs,knees,limbs};
}
