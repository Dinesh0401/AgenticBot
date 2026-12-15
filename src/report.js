"use strict";
const {shortlist}=require("./policy");
const {draft}=require("./resume");
function run({profiles,jobs,ledger=[],previousKeys=[],now}){
 if(!Array.isArray(ledger))throw Error("invalid_ledger");
 const accepted=new Set(["submitted","under_review","interview","rejected","withdrawn"]);
 const result=shortlist({profiles,jobs,now,previousKeys});
 return {...result,candidates:result.candidates.map(c=>{
  const p=profiles.find(x=>x.id===c.candidateId),latest=new Map();
  for(const r of ledger){
   if(!r||r.candidateId!==p.id||typeof r.jobKey!=="string"||!r.jobKey||!accepted.has(r.status)||!Number.isFinite(Date.parse(r.updatedAt))||Date.parse(r.updatedAt)>Date.parse(now))continue;
   const old=latest.get(r.jobKey);
   if(!old||Date.parse(r.updatedAt)>Date.parse(old.updatedAt))latest.set(r.jobKey,r);
   else if(Date.parse(r.updatedAt)===Date.parse(old.updatedAt))latest.set(r.jobKey,{...old,receiptReviewed:false});
  }
  const attested=[...latest.values()].filter(r=>r.receiptReviewed===true&&typeof r.receiptId==="string"&&r.receiptId.trim());
  const history=new Set(latest.keys()),manual=c.shortlist.filter(e=>!history.has(e.key));
  return {...c,shortlist:manual,alreadyTracked:c.shortlist.length-manual.length,manualPending:manual.length,receiptAttested:attested.length,interviews:attested.filter(r=>r.status==="interview").length,unverifiedHistory:latest.size-attested.length,drafts:manual.map(e=>draft(p,jobs[e.jobIndex],e,now)),delivery:"local_only"};
 }),emailSent:0,applicationsSubmittedByBot:0};
}
module.exports={run};
