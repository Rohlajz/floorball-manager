// ---- a career in an eighth of the space ----
// A browser keeps about five million characters for a page, on an iPhone half of that, and a career of ten seasons is
// almost as long. So its text is packed before it is written: a stretch that has been there before becomes "that long,
// that far back" (as in every zip file), and what comes often gets the shortest signs. The bits go fifteen at a time
// into ordinary characters, because a browser's storage only takes text.
// Signs: 0-127 the character itself, 128 another character (its code follows), 129 and on: the length of a stretch.
const PACKED='FM1:',PK_MIN=4,PK_FAR=1<<22,
 PK_SIGNS='ffffffffffffffffffffffffffffffff8f9dffffefff676d6555566666afdfdffaabcdbdcdabaadcafbabdadffdcfbfcf78887888788787788787888888debff8f445344445699bdfffffffffff',PK_BACK='ecbb8c8a98677664454444444445555666787889acde';
// the signs of an alphabet from the lengths of their bits (one letter for each: a is 1, o is 15), last bit first
function pkCodes(text){
 const len=[...text].map(c=>parseInt(c,16)),code=new Uint16Array(len.length),next=new Uint32Array(17);
 for(let n=1,c=0;n<16;n++){next[n]=c;c=c+len.filter(l=>l===n).length<<1;}
 len.forEach((l,i)=>{let c=next[l]++,r=0;for(let k=0;k<l;k++){r=r<<1|c&1;c>>=1;}code[i]=r;});
 return{len:Uint8Array.from(len),code};
}
const PK_S=pkCodes(PK_SIGNS),PK_B=pkCodes(PK_BACK);
// 0 to 3 as they are, then two groups for every power of two and the rest in plain bits
const pkGroup=v=>{if(v<4)return v;const n=31-Math.clz32(v);return n*2+(v>>n-1&1);};
// (room: where the big lists are kept from one time to the next, when only one packer at a time uses it)
function packer(room={}){
 let u=room.u||new Uint16Array(1<<20),n=0,at=0,out=room.out||new Uint16Array(1<<17),o=0,acc=0,bits=0;
 const head=(room.head||new Int32Array(1<<16)).fill(-1),signLen=PK_S.len,signCode=PK_S.code,backLen=PK_B.len,backCode=PK_B.code;
 const put=(v,l)=>{acc|=v<<bits;bits+=l;if(bits>14){if(o===out.length){const big=new Uint16Array(o*2);big.set(out);out=big;}out[o++]=32+(acc&32767);acc>>>=15;bits-=15;}};
 const number=(v,code,len,from)=>{const g=pkGroup(v);put(code[from+g],len[from+g]);if(v>3){const e=(g>>1)-1,rest=v&(1<<e)-1;if(e>12){put(rest&4095,12);put(rest>>12,e-12);}else put(rest,e);}};
 const key=i=>(Math.imul(u[i]|u[i+1]<<8|u[i+2]<<16,0x9E3779B1)^Math.imul(u[i+3]|u[i+4]<<8,0x85EBCA6B))>>>16;
 return{
  // takes the next part of the text
  add(text){
   const more=text.length;if(n+more>u.length){const big=new Uint16Array(Math.max(u.length*2,n+more));big.set(u.subarray(0,n));u=big;}
   for(let i=0;i<more;i++)u[n+i]=text.charCodeAt(i);
   n+=more;let i=at;const last=n-5;
   while(i<n){
    let long=0,j=-1;
    if(i<last){
     const k=key(i);j=head[k];head[k]=i;
     if(j>=0&&i-j<PK_FAR){
      const most=Math.min(n-i,4095);while(long<most&&u[j+long]===u[i+long])long++;
      // not worth it when the stretch is shorter than the words for it
      if(long<PK_MIN||long*4.2<=9+(31-Math.clz32(i-j)))long=0;
     }
    }
    if(long){
     number(long-PK_MIN,signCode,signLen,129);number(i-j-1,backCode,backLen,0);
     const end=i+long;for(let q=i+1;q<end&&q<last;q++)head[key(q)]=q;
     i=end;
    }else{
     const c=u[i++];if(c<128)put(signCode[c],signLen[c]);else{put(signCode[128],signLen[128]);put(c&255,8);put(c>>8,8);}
    }
   }
   at=n;
  },
  done(){
   if(bits){put(0,15-bits);}
   const parts=[PACKED+n+':'];for(let i=0;i<o;i+=8192)parts.push(String.fromCharCode.apply(null,out.subarray(i,Math.min(o,i+8192))));
   Object.assign(room,{u,out,head});return parts.join('');
  },
  // is this what was taken in? (looked at once in a while, a career is too dear to trust)
  same(text){const back=unpackUnits(text);if(back.length!==n)return false;for(let i=0;i<n;i++)if(back[i]!==u[i])return false;return true;}
 };
}
// every possible fifteen bits and the sign they begin with: sign times 16 plus its length
function pkTable({len,code}){
 const t=new Uint16Array(32768);
 len.forEach((l,s)=>{if(l)for(let v=code[s];v<32768;v+=1<<l)t[v]=s<<4|l;});
 return t;
}
let pkTables=null;
function unpackUnits(text){
 const colon=text.indexOf(':',PACKED.length),n=+text.slice(PACKED.length,colon),u=new Uint16Array(n),[signs,backs]=pkTables||(pkTables=[pkTable(PK_S),pkTable(PK_B)]);
 let p=colon+1,acc=0,bits=0,i=0;
 const fill=()=>{if(bits<15){acc|=(text.charCodeAt(p++)-32&32767)<<bits;bits+=15;}};
 const take=l=>{if(!l)return 0;fill();const v=acc&(1<<l)-1;acc>>>=l;bits-=l;return v;};
 const rest=g=>{if(g<4)return g;const e=(g>>1)-1,top=(2|g&1)<<e;return e>12?top+take(12)+(take(e-12)<<12):top+take(e);};
 while(i<n){
  fill();const x=signs[acc&32767],l=x&15,s=x>>4;if(!l)throw new Error('A damaged career');acc>>>=l;bits-=l;
  if(s<128)u[i++]=s;
  else if(s===128){const low=take(8);u[i++]=low|take(8)<<8;}
  else{
   let long=rest(s-129)+PK_MIN;fill();const y=backs[acc&32767],m=y&15;if(!m)throw new Error('A damaged career');acc>>>=m;bits-=m;
   let j=i-1-rest(y>>4);if(j<0||i+long>n)throw new Error('A damaged career');
   while(long--)u[i++]=u[j++];
  }
 }
 return u;
}
// the text of a career as it was before; those from before they were packed are plain text
const unpack=text=>!text||!text.startsWith(PACKED)?text:new TextDecoder('utf-16le').decode(unpackUnits(text));
const pack=text=>{const p=packer();p.add(text);return p.done();};
