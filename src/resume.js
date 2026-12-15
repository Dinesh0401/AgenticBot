"use strict";
const {norm,ready,jobKey,gate}=require("./policy");
function draft(profile,job,entry,now){
 if(!ready(profile)||!entry||entry.status!=="manual_review"||entry.key!==jobKey(job)||gate(profile,job,Date.parse(now)))throw Error("unreviewed_candidate_or_job");
 const required=[...new Set(job.requiredSkills.map(norm))],preferred=[...new Set(job.preferredSkills.map(norm))],targets=new Set([...required,...preferred]);
 const bullets=profile.evidence.map(e=>({id:e.id,text:e.text,skills:[...new Set(e.skills.map(norm).filter(s=>targets.has(s)))]})).filter(e=>e.skills.length).sort((a,b)=>b.skills.filter(s=>required.includes(s)).length-a.skills.filter(s=>required.includes(s)).length||b.skills.length-a.skills.length||a.id.localeCompare(b.id));
 const covered=new Set(bullets.flatMap(e=>e.skills)),missing=required.filter(s=>!covered.has(s));
 return {candidateId:profile.id,jobKey:entry.key,status:missing.length?"missing_required_evidence":"candidate_review_required",coverage:required.length?required.filter(s=>covered.has(s)).length/required.length:null,missingRequired:missing,missingPreferred:preferred.filter(s=>!covered.has(s)),bullets,disclaimer:"Evidence coverage is not an employer ATS score. Original approved bullets only; not a complete resume."};
}
module.exports={draft};
