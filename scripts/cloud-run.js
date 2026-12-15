"use strict";
const fs=require("node:fs"),path=require("node:path");
const {cloudRun,renderPublic}=require("../src/cloud");
const {snapshot,annotate}=require("../src/cloud-history");
const {html}=require("../src/cloud-html");
async function main(){
 // Only the public allowlist is read. Never load private/ or credentials.
 const sources=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/cloud-sources.json"),"utf8"));
 const fresh=await cloudRun(sources);
 const stateDir=path.join(__dirname,"../cloud-state"),stateFile=path.join(stateDir,"snapshot.json");
 let previous=null;try{const stat=fs.lstatSync(stateFile);if(stat.isFile()&&!stat.isSymbolicLink()&&stat.size<=1024*1024)previous=JSON.parse(fs.readFileSync(stateFile,"utf8"));}catch{}
 const r=annotate(fresh,previous);
 const dir=path.join(__dirname,"../cloud-output");fs.mkdirSync(dir,{recursive:true});
 const markdown=renderPublic(r);
 fs.writeFileSync(path.join(dir,"report.json"),JSON.stringify(r,null,2)+"\n");
 fs.writeFileSync(path.join(dir,"report.md"),markdown);
 fs.writeFileSync(path.join(dir,"report.html"),html(r));
 if(r.sourceCoverage.length&&r.sourceCoverage.every(s=>s.status==="ok")&&r.matchedResearchRows===r.research.length){fs.mkdirSync(stateDir,{recursive:true});fs.writeFileSync(stateFile,JSON.stringify(snapshot(r))+"\n");}
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,markdown);
 console.log(JSON.stringify({sources:r.sourceCoverage.length,successfulSources:r.sourceCoverage.filter(s=>s.status==="ok").length,failedSources:r.sourceCoverage.filter(s=>s.status==="failed").length,fetchedRows:r.fetchedRows,researchRows:r.matchedResearchRows,approved:0,submitted:0,historyBaseline:r.history.baseline,newlyObserved:r.history.newlyObserved}));
 if(r.sourceCoverage.some(s=>s.status==="failed"))process.exitCode=2;
}
main().catch(()=>{console.error("Public discovery failed; inspect configuration.");process.exitCode=1;});
