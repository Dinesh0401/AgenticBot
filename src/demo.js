"use strict";
const {jobKey}=require("./policy");
function demo(now=new Date().toISOString()){
 const p={id:"demo-candidate",consent:true,reviewed:true,experienceMonths:0,graduationYear:2027,roles:["AI Engineer"],skills:["Python","Evaluation"],locations:["India"],evidence:[{id:"demo-1",candidateId:"demo-candidate",approved:true,text:"Synthetic example: evaluated a Python model.",skills:["Python","Evaluation"]}]};
 const j={employerId:"synthetic-company",jobId:"1",role:"AI Engineer",location:"India",status:"open",observedAt:now,postedAt:now,sourceUrl:"https://example.com/jobs/1",applyUrl:"https://example.com/jobs/1",minExperienceMonths:0,maxExperienceMonths:6,graduationYears:[2027],requiredSkills:["Python"],preferredSkills:["Evaluation"],eligibility:[{candidateId:p.id,approved:true,workAuthorized:true,reviewedAt:now}]};
 j.countEvidence={kind:"completed_applications",reviewed:true,count:12,observedAt:now,url:j.sourceUrl,jobKey:jobKey(j),sourceNote:"Synthetic fixture, not real verification."};
 const unknown={...j,jobId:"2",countEvidence:null};
 const crowded={...j,jobId:"3",countEvidence:{...j.countEvidence,count:101}};crowded.countEvidence.jobKey=jobKey(crowded);
 return {now,profiles:[p,{id:"demo-disabled",consent:false}],jobs:[j,unknown,crowded],ledger:[],previousKeys:[]};
}
module.exports={demo};
