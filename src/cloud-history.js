"use strict";
const {createHash}=require("node:crypto");
const MAX=5000;
const iso=x=>typeof x==="string"&&Number.isFinite(Date.parse(x));
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
function signature(j){return hash([j.role,j.location,j.sourceUrl,j.sourceUpdatedAt,j.relevanceScore]);}
function snapshot(report){
 return {version:1,generatedAt:report.generatedAt,rows:report.research.map(j=>({key:j.key,fingerprint:signature(j)})).slice(0,MAX)};
}
function valid(s,now){
 return !!s&&s.version===1&&iso(s.generatedAt)&&iso(now)&&Date.parse(s.generatedAt)<Date.parse(now)&&Date.parse(now)-Date.parse(s.generatedAt)<=14*86400000&&Array.isArray(s.rows)&&s.rows.length<=MAX&&s.rows.every(r=>typeof r?.key==="string"&&r.key.length<=500&&/^[a-f0-9]{64}$/.test(r.fingerprint))&&new Set(s.rows.map(r=>r.key)).size===s.rows.length;
}
function annotate(report,previous){
 const available=valid(previous,report.generatedAt),old=new Map(available?previous.rows.map(r=>[r.key,r.fingerprint]):[]);
 const research=report.research.map(j=>({...j,change:!available?"baseline_unknown":!old.has(j.key)?"newly_observed":old.get(j.key)!==signature(j)?"changed":"unchanged"}));
 const keys=new Set(research.map(j=>j.key)),coverageComplete=report.sourceCoverage.length>0&&report.sourceCoverage.every(s=>s.status==="ok")&&report.matchedResearchRows===research.length;
 return {...report,research,history:{baseline:available?"available":"unavailable",baselineAt:available?previous.generatedAt:null,newlyObserved:available?research.filter(j=>j.change==="newly_observed").length:null,changed:available?research.filter(j=>j.change==="changed").length:null,unchanged:available?research.filter(j=>j.change==="unchanged").length:null,noLongerInProjection:available&&coverageComplete?previous.rows.filter(r=>!keys.has(r.key)).length:null,note:"Comparison is with the previous cached research projection, not posting age, vacancy closure or applicant count."}};
}
module.exports={snapshot,annotate,valid};
