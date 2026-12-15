"use strict";
const fs=require("node:fs"),path=require("node:path");
const {cloudRun,renderPublic}=require("../src/cloud");
async function main(){
 // Only the public allowlist is read. Never load private/ or credentials.
 const sources=JSON.parse(fs.readFileSync(path.join(__dirname,"../config/cloud-sources.json"),"utf8"));
 const r=await cloudRun(sources);
 const dir=path.join(__dirname,"../cloud-output");fs.mkdirSync(dir,{recursive:true});
 const markdown=renderPublic(r);
 fs.writeFileSync(path.join(dir,"report.json"),JSON.stringify(r,null,2)+"\n");
 fs.writeFileSync(path.join(dir,"report.md"),markdown);
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,markdown);
 console.log(JSON.stringify({sources:r.sourceCoverage.length,successfulSources:r.sourceCoverage.filter(s=>s.status==="ok").length,failedSources:r.sourceCoverage.filter(s=>s.status==="failed").length,fetchedRows:r.fetchedRows,researchRows:r.matchedResearchRows,approved:0,submitted:0}));
 if(r.sourceCoverage.some(s=>s.status==="failed"))process.exitCode=2;
}
main().catch(()=>{console.error("Public discovery failed; inspect configuration.");process.exitCode=1;});
