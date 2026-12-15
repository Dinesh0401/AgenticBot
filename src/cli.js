"use strict";
const fs=require("node:fs/promises");
const path=require("node:path");
const {discover}=require("./discovery");
const {run}=require("./report");
const {demo}=require("./demo");
const {markdown}=require("./markdown");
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
 if(command==="demo"){console.log(JSON.stringify({synthetic:true,...run(demo())},null,2));return;}
 if(command==="discover"){const data=await discover(await read(file));await save("intake",data);if(data.coverage.some(x=>x.status==="failed"))process.exitCode=2;return;}
 if(command==="report"){const input=await read(file);const data=run({...input,now:new Date().toISOString()});await save("report",data);return;}
 if(command==="template"){await save("template",{profiles:[],jobs:[],ledger:[],previousKeys:[],instructions:"Use approved private profile evidence and reviewed jobs. See README and synthetic demo."});return;}
 console.log("Commands: demo | discover private/sources.json | report private/batch.json | template");process.exitCode=1;
}
main().catch(()=>{console.error("AgenticBot failed. Check private input format and file permissions.");process.exitCode=1;});
