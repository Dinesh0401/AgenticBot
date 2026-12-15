"use strict";
const HOUR=3600000;
const norm=x=>typeof x==="string"?x.trim().toLowerCase():"";
const string=x=>typeof x==="string"&&x.trim().length>0;
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const strings=x=>Array.isArray(x)&&x.every(string);
const fresh=(value,now,maxHours=2)=>typeof value==="string"&&Number.isFinite(Date.parse(value))&&Date.parse(value)<=now&&now-Date.parse(value)<=maxHours*HOUR;
// Conservative link syntax; never navigate or submit automatically.
const https=x=>typeof x==="string"&&/^https:\/\/[a-z0-9.-]+(?::443)?(?:[/?#]|$)/i.test(x)&&!/[\s\\]/.test(x);
const jobKey=j=>string(j?.employerId)&&string(j?.jobId)?JSON.stringify([norm(j.employerId),j.jobId.trim()]):null;
function ready(p){
 return !!p&&string(p.id)&&p.consent===true&&p.reviewed===true&&integer(p.experienceMonths)&&integer(p.graduationYear)&&strings(p.roles)&&p.roles.length>0&&strings(p.skills)&&strings(p.locations)&&p.locations.length>0&&Array.isArray(p.evidence)&&p.evidence.every(e=>e&&e.candidateId===p.id&&e.approved===true&&string(e.id)&&string(e.text)&&strings(e.skills))&&new Set(p.evidence.map(e=>e.id)).size===p.evidence.length;
}
function gate(p,j,now){
 if(!ready(p))return "profile_not_ready";
 if(j.status!=="open"||!fresh(j.observedAt,now))return "open_status_unverified_or_stale";
 if(!https(j.sourceUrl)||!https(j.applyUrl)||!string(j.postedAt)||!Number.isFinite(Date.parse(j.postedAt))||Date.parse(j.postedAt)>now)return "source_or_post_date_missing";
 const count=j.countEvidence;
 // Attestation is a reviewed source observation, not independent machine verification.
 if(!count||count.kind!=="completed_applications"||count.reviewed!==true||!integer(count.count)||!fresh(count.observedAt,now)||!https(count.url)||count.jobKey!==jobKey(j)||!string(count.sourceNote))return "count_unverified";
 if(count.count>100)return "too_many_applicants";
 const eligibility=Array.isArray(j.eligibility)?j.eligibility.find(e=>e?.candidateId===p.id):null;
 if(!eligibility||eligibility.approved!==true||eligibility.workAuthorized!==true||!fresh(eligibility.reviewedAt,now))return "eligibility_unreviewed";
 if(!p.roles.map(norm).includes(norm(j.role))||!p.locations.map(norm).includes(norm(j.location)))return "role_or_location_mismatch";
 if(!integer(j.minExperienceMonths)||!integer(j.maxExperienceMonths)||j.minExperienceMonths>j.maxExperienceMonths||p.experienceMonths<j.minExperienceMonths||p.experienceMonths>j.maxExperienceMonths)return "experience_mismatch_or_unknown";
 if(!Array.isArray(j.graduationYears)||!j.graduationYears.every(integer)||(j.graduationYears.length===0&&j.noGraduationRestriction!==true)||(j.graduationYears.length>0&&!j.graduationYears.includes(p.graduationYear)))return "graduation_mismatch_or_unknown";
 if(!strings(j.requiredSkills)||!j.requiredSkills.length||!strings(j.preferredSkills))return "skills_unknown";
 const skills=new Set(p.skills.map(norm));
 if(j.requiredSkills.some(s=>!skills.has(norm(s))))return "required_skill_missing";
 return null;
}
function shortlist({profiles,jobs,now,previousKeys=[]}){
 const t=Date.parse(now);
 if(!Number.isFinite(t)||!Array.isArray(profiles)||!Array.isArray(jobs)||!Array.isArray(previousKeys))throw Error("invalid_batch");
 if(profiles.some(p=>!string(p?.id))||new Set(profiles.map(p=>p.id)).size!==profiles.length)throw Error("invalid_candidate_ids");
 const grouped=new Map();let invalidJobs=0;
 for(const j of jobs){const k=jobKey(j);if(!k){invalidJobs++;continue}if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(j);}
 const old=new Set(previousKeys);
 return {mode:"review_only",evaluatedAt:now,invalidJobs,candidates:profiles.map(p=>{
  const eligible=[],excluded=[];
  for(const [key,records] of grouped){
   const reject=reason=>excluded.push({key,reason});
   if(!ready(p)){reject("profile_not_ready");continue;}
   if(records.some(j=>!fresh(j.observedAt,t))){reject("stale_or_invalid_duplicate");continue;}
   const sorted=[...records].sort((a,b)=>Date.parse(b.observedAt)-Date.parse(a.observedAt));
   if(sorted.length>1&&Date.parse(sorted[0].observedAt)===Date.parse(sorted[1].observedAt)){reject("ambiguous_duplicate");continue;}
   const j=sorted[0],reason=gate(p,j,t);
   if(reason){reject(reason);continue;}
   if(old.has(JSON.stringify([p.id,key]))){reject("previously_reported_or_applied");continue;}
   const skills=new Set(p.skills.map(norm)),preferred=[...new Set(j.preferredSkills.map(norm))];
   eligible.push({key,jobIndex:jobs.indexOf(j),role:j.role,location:j.location,applicants:j.countEvidence.count,countObservedAt:j.countEvidence.observedAt,countSource:j.countEvidence.url,countStatus:"source_review_attested",priority:j.countEvidence.count<=20?"early":"normal",preferredMatches:preferred.filter(s=>skills.has(s)),missingPreferred:preferred.filter(s=>!skills.has(s)),applyUrl:j.applyUrl,postedAt:j.postedAt,status:"manual_review"});
  }
  eligible.sort((a,b)=>Number(b.priority==="early")-Number(a.priority==="early")||a.missingPreferred.length-b.missingPreferred.length||a.applicants-b.applicants||Date.parse(b.postedAt)-Date.parse(a.postedAt)||a.key.localeCompare(b.key));
  return {candidateId:p.id,profileReady:ready(p),eligibleCount:eligible.length,shortlist:eligible.slice(0,20),excluded,research:excluded.filter(e=>e.reason==="count_unverified"),submittedByBot:0};
 })};
}
module.exports={norm,https,jobKey,ready,gate,shortlist};
