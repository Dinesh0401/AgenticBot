"use strict";
const fs=require("node:fs/promises");
const path=require("node:path");
const {discover}=require("./discovery");
const {run}=require("./report");
const {demo}=require("./demo");
const {markdown}=require("./markdown");
const {privateDir,safeRead,atomicWrite,openStore,record}=require("./storage");
const {cycle}=require("./cycle");
const {alerts}=require("./intake");
const {serve}=require("./dashboard");
const {docx,printable}=require("./documents");
const {orderEvidence}=require("./local-ai");
const {recruitmentHeaders}=require("./gmail");
const {jobKey,ready,gate}=require("./policy");
async function read(file){
 if(!file)throw Error("missing_input");
 const stat=await fs.stat(file);if(!stat.isFile()||stat.size>32*1024*1024)throw Error("invalid_input_size");
 return JSON.parse(await fs.readFile(file,"utf8"));
}
async function save(kind,data){
 const dir=path.resolve("private");
 await fs.mkdir(dir,{recursive:true,mode:0o700});
 const stat=await fs.lstat(dir);if(!stat.isDirectory()||stat.isSymbolicLink())throw Error("unsafe_private_directory");
 const file=path.join(dir,kind+"-"+new Date().toISOString().replace(/[:.]/g,"-")+".json");
 await fs.writeFile(file,JSON.stringify(data,null,2)+"\n",{mode:0o600,flag:"wx"});
 if(kind==="report")await fs.writeFile(file.replace(/\.json$/,".md"),markdown(data),{mode:0o600,flag:"wx"});
 console.log(JSON.stringify({mode:data.mode,output:path.relative(process.cwd(),file),submitted:0}));
}
async function main(){
 const [command,file]=process.argv.slice(2);
 if(command==="cycle"){const r=await cycle();console.log(JSON.stringify({mode:r.mode,discovered:r.discoveryCount,manualPending:r.candidates.reduce((s,c)=>s+c.manualPending,0),output:"private/latest-report.json",submitted:0}));if(r.sourceCoverage.some(s=>s.status==="failed"))process.exitCode=2;return;}
 if(command==="dashboard"){serve();return;}
 if(command==="alerts"){await save("alerts-intake",alerts(await read(file)));return;}
 if(command==="record"){const dir=privateDir(),batch=safeRead(path.join(dir,"batch.json")),event=await read(file);const db=openStore(dir);try{record(db,batch.profiles,event);console.log("Local receipt recorded. Not an independently verified submission.")}finally{db.close()}return;}
 if(command==="gmail"){const r=await recruitmentHeaders({enabled:true,token:process.env.GMAIL_ACCESS_TOKEN});await save("gmail-headers",r);if(r.status!=="headers_retrieved")process.exitCode=2;return;}
 if(command==="export"){
  const dir=privateDir(),batch=safeRead(path.join(dir,"batch.json")),input=await read(file);
  const db=openStore(dir);let current;try{current=run({profiles:batch.profiles,jobs:batch.jobs,previousKeys:batch.previousKeys??[],ledger:require("./storage").history(db,batch.profiles),now:new Date().toISOString()})}finally{db.close()}
  const c=current.candidates.find(c=>c.candidateId===input.candidateId),draft=c?.drafts.find(d=>d.jobKey===input.jobKey);
  if(!draft)throw Error("draft_not_currently_eligible");
  const d=process.env.OLLAMA_MODEL?await orderEvidence(draft,{enabled:true,model:process.env.OLLAMA_MODEL}):draft;
  const name="resume-draft-"+require("node:crypto").randomUUID();
  atomicWrite(dir,name+".docx",docx(d));atomicWrite(dir,name+".html",printable(d));console.log("Private evidence draft exported: "+name);return;
 }
 if(command==="demo"){console.log(JSON.stringify({synthetic:true,...run(demo())},null,2));return;}
 if(command==="discover"){const data=await discover(await read(file));await save("intake",data);if(data.coverage.some(x=>x.status==="failed"))process.exitCode=2;return;}
 if(command==="report"){const input=await read(file);const data=run({...input,now:new Date().toISOString()});await save("report",data);return;}
 if(command==="template"){await save("template",{profiles:[],jobs:[],ledger:[],previousKeys:[],instructions:"Use approved private profile evidence and reviewed jobs. See README and synthetic demo."});return;}
 console.log("Commands: demo | discover | report | template | cycle | dashboard | alerts | record | export | gmail");process.exitCode=1;
}
main().catch(()=>{console.error("AgenticBot failed. Check private input format and file permissions.");process.exitCode=1;});
