"use strict";
const path=require("node:path");
const fs=require("node:fs");
const {privateDir,safeRead,atomicWrite,openStore,history}=require("./storage");
const {discover}=require("./discovery");
const {alerts}=require("./intake");
const {run}=require("./report");
const {markdown}=require("./markdown");
const {jobKey,ready}=require("./policy");
async function cycle(root="private",{fetchImpl=fetch,clock=()=>new Date()}={}){
 const dir=privateDir(root),lock=path.join(dir,"cycle.lock");
 let fd;try{fd=fs.openSync(lock,"wx",0o600)}catch(e){if(e.code==="EEXIST")throw Error("cycle_already_running_or_stale_lock");throw e}
 try{
  const config=safeRead(path.join(dir,"batch.json"));
  if(!Array.isArray(config.profiles)||!Array.isArray(config.jobs)||!Array.isArray(config.previousKeys??[]))throw Error("invalid_batch");
  const now=clock().toISOString();
  const sources=fs.existsSync(path.join(dir,"sources.json"))?safeRead(path.join(dir,"sources.json")):[];
  const intake=await discover(sources,{fetchImpl,clock});
  const imported=fs.existsSync(path.join(dir,"alerts.json"))?alerts(safeRead(path.join(dir,"alerts.json")),now):{jobs:[],rejected:0};
  // Discovery records do not overwrite reviewed eligibility. A refreshed listing
  // is research only; human review still expires independently.
  const reviewedKeys=new Set(config.jobs.map(jobKey).filter(Boolean));
  const research=new Map();
  for(const j of [...intake.jobs,...imported.jobs])if(!reviewedKeys.has(jobKey(j)))research.set(jobKey(j),j);
  const db=openStore(dir);let ledger;try{ledger=history(db,config.profiles)}finally{db.close()}
  const report=run({profiles:config.profiles,jobs:[...config.jobs,...research.values()],ledger,previousKeys:config.previousKeys??[],now:clock().toISOString()});
  report.sourceCoverage=intake.coverage;
  report.alertRejected=imported.rejected;
  report.discoveryCount=intake.jobs.length+imported.jobs.length;
  report.notes=["Public feed presence is not a current open-status or applicant-count verification.","Reviewed batch must be refreshed manually; no automatic submissions."];
  const stamp=report.evaluatedAt.replace(/[:.]/g,"-");
  atomicWrite(dir,"latest-intake.json",JSON.stringify({mode:"intake_only",observedAt:report.evaluatedAt,sourceCoverage:intake.coverage,jobs:[...research.values()],submitted:0},null,2));
  atomicWrite(dir,"report-"+stamp+".json",JSON.stringify(report,null,2));
  atomicWrite(dir,"report-"+stamp+".md",markdown(report));
  atomicWrite(dir,"latest-report.json",JSON.stringify(report,null,2));
  return report;
 }finally{fs.closeSync(fd);fs.unlinkSync(lock)}
}
module.exports={cycle};
