"use strict";
const xml=x=>String(x??"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function paragraphs(d){
 if(!d||!Array.isArray(d.bullets)||!["candidate_review_required","missing_required_evidence"].includes(d.status))throw Error("invalid_resume_draft");
 return ["Resume evidence draft — review before applying","Candidate: "+d.candidateId,"Not a complete resume. Verify contact details, education, chronology and claims.","Status: "+d.status,"Missing required evidence: "+d.missingRequired.join(", "),...d.bullets.map(b=>b.text)];
}
function printable(d){return '<!doctype html><html lang="en"><meta charset="utf-8"><title>Resume evidence draft</title><style>body{font:12pt Arial;max-width:700px;margin:40px auto}p{line-height:1.4}</style><h1>Resume evidence draft</h1>'+paragraphs(d).map(p=>"<p>"+xml(p)+"</p>").join("")+"</html>";}
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function zip(files){
 let offset=0;const parts=[],central=[];
 for(const [name,text] of Object.entries(files)){
  const n=Buffer.from(name),b=Buffer.from(text),crc=crc32(b),h=Buffer.alloc(30),c=Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt32LE(crc,14);h.writeUInt32LE(b.length,18);h.writeUInt32LE(b.length,22);h.writeUInt16LE(n.length,26);
  c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt32LE(crc,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
  parts.push(h,n,b);central.push(c,n);offset+=h.length+n.length+b.length;
 }
 const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(Object.keys(files).length,8);end.writeUInt16LE(Object.keys(files).length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...parts,cd,end]);
}
function docx(d){
 const body=paragraphs(d).map(p=>'<w:p><w:r><w:t xml:space="preserve">'+xml(p)+'</w:t></w:r></w:p>').join("");
 return zip({"[Content_Types].xml":'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',"_rels/.rels":'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',"word/document.xml":'<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>'});
}
module.exports={printable,docx,crc32};
