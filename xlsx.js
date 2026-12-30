// a small Excel (.xlsx) writer: one sheet, header row with filters, no libraries
const CRC=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
const crc32=b=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xffffffff)>>>0;};
function zip(files){
 const enc=new TextEncoder(),parts=[],dir=[];let at=0;
 const head=(size,fields)=>{const v=new DataView(new ArrayBuffer(size));let o=0;for(const[n,x]of fields){n===2?v.setUint16(o,x,true):v.setUint32(o,x,true);o+=n;}return new Uint8Array(v.buffer);};
 for(const[name,text]of files){
  const n=enc.encode(name),d=enc.encode(text),crc=crc32(d);
  const common=[[2,20],[2,0],[2,0],[2,0],[2,33],[4,crc],[4,d.length],[4,d.length],[2,n.length],[2,0]];
  parts.push(head(30,[[4,0x04034b50],...common]),n,d);
  dir.push(head(46,[[4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,at]]),n);
  at+=30+n.length+d.length;
 }
 const len=dir.reduce((s,a)=>s+a.length,0);
 return new Blob([...parts,...dir,head(22,[[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,len],[4,at],[2,0]])]);
}
const xmlText=v=>String(v).replace(/[\x00-\x1f]/g,' ').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const colName=i=>String.fromCharCode(65+i);
// rows[0] is the header; numbers are stored as numbers, everything else as text
function xlsxBlob(sheet,rows,widths){
 const cell=(v,r,c)=>{const ref=colName(c)+(r+1),s=r?0:1;return typeof v==='number'?`<c r="${ref}" s="${s}"><v>${v}</v></c>`:`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xmlText(v)}</t></is></c>`;};
 const area=`A1:${colName(rows[0].length-1)}${rows.length}`,X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',type='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 return zip([
  ['[Content_Types].xml',`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}styles+xml"/></Types>`],
  ['_rels/.rels',`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`${X}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="${xmlText(sheet)}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${xmlText(sheet)}'!$A$1:$${colName(rows[0].length-1)}$${rows.length}</definedName></definedNames></workbook>`],
  ['xl/_rels/workbook.xml.rels',`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',`${X}<styleSheet xmlns="${main}"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F3A5F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ['xl/worksheets/sheet1.xml',`${X}<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="14"/><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((row,r)=>`<row r="${r+1}">${row.map((v,c)=>cell(v,r,c)).join('')}</row>`).join('')}</sheetData><autoFilter ref="${area}"/></worksheet>`],
 ]);
}
// reads the first sheet of an .xlsx file back as rows of text, also after Excel has saved it
async function zipEntries(file){
 const u=new Uint8Array(await file.arrayBuffer()),v=new DataView(u.buffer),files={},dec=new TextDecoder();
 let end=u.length-22;while(end>=0&&v.getUint32(end,true)!==0x06054b50)end--;
 if(end<0)throw new Error('not a zip file');
 for(let n=v.getUint16(end+10,true),o=v.getUint32(end+16,true);n>0;n--){
  const nlen=v.getUint16(o+28,true),at=v.getUint32(o+42,true),start=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);
  files[dec.decode(u.subarray(o+46,o+46+nlen))]={method:v.getUint16(o+10,true),data:u.subarray(start,start+v.getUint32(o+20,true))};
  o+=46+nlen+v.getUint16(o+30,true)+v.getUint16(o+32,true);
 }
 return files;
}
async function xlsxRows(file){
 const files=await zipEntries(file),dec=new TextDecoder();
 const xml=async name=>{const f=files[name];if(!f)return null;
  const text=f.method?await new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():dec.decode(f.data);
  return new DOMParser().parseFromString(text,'application/xml');};
 const all=(el,tag)=>[...el.getElementsByTagNameNS('*',tag)];
 const text=el=>all(el,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('');
 const shared=await xml('xl/sharedStrings.xml'),strings=shared?all(shared,'si').map(text):[];
 const sheet=await xml('xl/worksheets/sheet1.xml');if(!sheet)throw new Error('no sheet');
 return all(sheet,'row').map(r=>{const row=[];
  all(r,'c').forEach(c=>{const col=[...(c.getAttribute('r')||'').replace(/\d+/g,'')].reduce((s,ch)=>s*26+ch.charCodeAt(0)-64,0)-1;
   const type=c.getAttribute('t'),val=all(c,'v')[0]?.textContent??'';
   row[col<0?row.length:col]=type==='s'?strings[+val]||'':type==='inlineStr'?text(c):val;});
  return row;});
}
