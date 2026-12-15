"use strict";
const fs=require("node:fs");
const path=require("node:path");
const {DatabaseSync}=require("node:sqlite");
const {randomUUID}=require("node:crypto");
const {ready,https,jobKey}=require("./policy");
const statuses=new Set(["submitted","under_review","interview","rejected","withdrawn"]);
function privateDir(root="private"){
 const dir=path.resolve(root);fs.mkdirSync(dir,{recursive:true,mode:0o700});
 const s=fs.lstatSync(dir);if(!s.isDirectory()||s.isSymbolicLink())throw Error("unsafe_directory");
 return dir;
}
function safeRead(file,max=32*1024*1024){
 const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink()||s.size>max)throw Error("unsafe_input");
 return JSON.parse(fs.readFileSync(file,"utf8"));
}
function atomicWrite(dir,name,data){
 if(!/^[a-zA-Z0-9_.-]+$/.test(name)||name==="."||name==="..")throw Error("invalid_filename");
 const tmp=path.join(dir,"."+randomUUID()+".tmp"),dest=path.join(dir,name);
 try{fs.writeFileSync(tmp,data,{mode:0o600,flag:"wx"});fs.renameSync(tmp,dest);}
 finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
 return dest;
}
function openStore(root="private"){
 const dir=privateDir(root),file=path.join(dir,"applications.sqlite");
 if(!fs.existsSync(file)){try{fs.closeSync(fs.openSync(file,"wx",0o600));}catch(e){if(e.code!=="EEXIST")throw e;}}
 const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink())throw Error("unsafe_database");
 const db=new DatabaseSync(file);db.exec("PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS ledger (id TEXT PRIMARY KEY, candidate_id TEXT NOT NULL, job_key TEXT NOT NULL, status TEXT NOT NULL, updated_at TEXT NOT NULL, receipt_id TEXT NOT NULL, receipt_reviewed INTEGER NOT NULL CHECK(receipt_reviewed IN (0,1)), UNIQUE(candidate_id,job_key,updated_at)); CREATE INDEX IF NOT EXISTS ledger_candidate ON ledger(candidate_id,job_key);");
 return db;
}
function record(db,profiles,event,now=new Date().toISOString()){
 const p=profiles.find(p=>p.id===event?.candidateId);
 if(!ready(p)||!statuses.has(event.status)||typeof event.jobKey!=="string"||typeof event.receiptId!=="string"||event.receiptId.length>300||!event.receiptId.trim()||typeof event.receiptReviewed!=="boolean")throw Error("invalid_or_unapproved_receipt");
 let k;try{k=JSON.parse(event.jobKey)}catch{throw Error("invalid_job_key")}
 if(!Array.isArray(k)||k.length!==2||k.some(x=>typeof x!=="string"||!x.trim())||jobKey({employerId:k[0],jobId:k[1]})!==event.jobKey)throw Error("invalid_job_key");
 const t=Date.parse(event.updatedAt),n=Date.parse(now);
 if(!Number.isFinite(t)||!Number.isFinite(n)||t>n)throw Error("invalid_receipt_time");
 const at=new Date(t).toISOString();
 const receipt={id:randomUUID(),candidateId:p.id,jobKey:event.jobKey,status:event.status,updatedAt:at,receiptId:event.receiptId.trim(),receiptReviewed:event.receiptReviewed};
 db.prepare("INSERT INTO ledger VALUES (?,?,?,?,?,?,?)").run(receipt.id,receipt.candidateId,receipt.jobKey,receipt.status,receipt.updatedAt,receipt.receiptId,Number(receipt.receiptReviewed));
 return receipt;
}
function history(db,profiles){
 const q=db.prepare("SELECT candidate_id AS candidateId,job_key AS jobKey,status,updated_at AS updatedAt,receipt_id AS receiptId,receipt_reviewed AS receiptReviewed FROM ledger WHERE candidate_id=? ORDER BY updated_at,id");
 return profiles.filter(ready).flatMap(p=>q.all(p.id).map(r=>({...r,receiptReviewed:!!r.receiptReviewed})));
}
module.exports={privateDir,safeRead,atomicWrite,openStore,record,history};
