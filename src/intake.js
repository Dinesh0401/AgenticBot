"use strict";
const {https,jobKey}=require("./policy");
// Manual authorized alert exports; metadata is not employer-verified.
function alerts(rows,now=new Date().toISOString()){
 if(!Array.isArray(rows)||rows.length>1000||!Number.isFinite(Date.parse(now)))throw Error("invalid_alert_batch");
 const sources=new Set(["naukri","linkedin","indeed","foundit","wellfound","cutshort","instahyre","internshala","employer","other"]);
 const jobs=[],seen=new Set();let rejected=0;
 const str=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
 for(const r of rows){
  if(!r||r.authorized!==true||!sources.has(r.platform)||!https(r.sourceUrl)||!https(r.applyUrl)){rejected++;continue;}
  const employer=str(r.employerId,150),id=str(r.jobId,150),role=str(r.role,200);
  if(!employer||!id||!role){rejected++;continue;}
  const job={employerId:employer,jobId:id,role,location:str(r.location,200),sourceUrl:r.sourceUrl,applyUrl:r.applyUrl,description:str(r.description,60000),descriptionFormat:"untrusted_plain",status:"listed_unreviewed",observedAt:now,postedAt:null,countEvidence:null,eligibility:[],requiredSkills:null,preferredSkills:null,minExperienceMonths:null,maxExperienceMonths:null,graduationYears:null,platform:r.platform};
  const key=jobKey(job);if(seen.has(key)){rejected++;continue;}seen.add(key);
  jobs.push(job);
 }
 return {mode:"alert_intake_only",jobs,rejected,approvedCount:0,submitted:0};
}
module.exports={alerts};
