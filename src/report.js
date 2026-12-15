"use strict";
const {shortlist,jobKey,https,ready}=require("./policy");
const {draft}=require("./resume");
function run({profiles,jobs,ledger=[],previousKeys=[],now}){
 if(!Array.isArray(ledger)||!Array.isArray(profiles)||!Array.isArray(jobs)||!Array.isArray(previousKeys)||!Number.isFinite(Date.parse(now)))throw Error("invalid_report_input");
 const accepted=new Set(["submitted","under_review","interview","rejected","withdrawn"]);
 const histories=new Map(),seen=new Set(previousKeys);
 for(const p of profiles){
  const latest=new Map();histories.set(p.id,latest);
  if(!ready(p))continue;
  for(const r of ledger){
   if(!r||r.candidateId!==p.id||typeof r.jobKey!=="string"||!r.jobKey||!accepted.has(r.status)||!Number.isFinite(Date.parse(r.updatedAt))||Date.parse(r.updatedAt)>Date.parse(now))continue;
   const old=latest.get(r.jobKey);
   if(!old||Date.parse(r.updatedAt)>Date.parse(old.updatedAt))latest.set(r.jobKey,r);
   else if(Date.parse(r.updatedAt)===Date.parse(old.updatedAt))latest.set(r.jobKey,{...old,receiptReviewed:false});
   // Even an unverified submission claim is a hold, not a reason to reapply.
   seen.add(JSON.stringify([p.id,r.jobKey]));
  }
 }
 const result=shortlist({profiles,jobs,now,previousKeys:[...seen]});
 return {...result,candidates:result.candidates.map(c=>{
  const p=profiles.find(x=>x.id===c.candidateId),latest=histories.get(c.candidateId);
  const attested=[...latest.values()].filter(r=>r.receiptReviewed===true&&typeof r.receiptId==="string"&&r.receiptId.trim());
  return {...c,alreadyTracked:c.excluded.filter(e=>latest.has(e.key)).length,manualPending:c.shortlist.length,receiptAttested:attested.length,interviews:attested.filter(r=>r.status==="interview").length,unverifiedHistory:latest.size-attested.length,drafts:c.shortlist.map(e=>draft(p,jobs[e.jobIndex],e,now)),delivery:"local_only"};
 }),researchIntake:jobs.filter(j=>jobKey(j)&&https(j.sourceUrl)&&(!j.countEvidence||j.countEvidence.reviewed!==true||j.countEvidence.kind!=="completed_applications")&&!(Number.isSafeInteger(j.countEvidence?.count)&&j.countEvidence.count>100)).slice(0,100).map(j=>({key:jobKey(j),role:j.role,location:j.location,sourceUrl:j.sourceUrl,status:"research_only_count_unverified"})),emailSent:0,applicationsSubmittedByBot:0};
}
module.exports={run};
