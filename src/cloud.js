"use strict";
const {discover}=require("./discovery");
const {jobKey}=require("./policy");
const INDIA=/\b(india|bengaluru|bangalore|chennai|coimbatore|hyderabad|pune|mumbai|gurugram|gurgaon|noida|delhi|kolkata|ahmedabad|kochi|trivandrum|thiruvananthapuram|salem|tamil nadu|karnataka|telangana)\b/i;
const AI=/\b(ai|ml|llms?|rag|nlp|machine learning|artificial intelligence|data scien(?:ce|tist)|applied scien(?:ce|tist)|computer vision|deep learning|agentic|generative|genai|gen ai)\b/i;
const SENIOR=/\b(senior|sr\.?|staff|principal|lead|manager|director|head|architect)\b/i;
const EARLY=/\b(intern(?:ship)?|trainee|graduate|junior|associate|entry.level|contractor|fresher)\b/i;
const clean=x=>typeof x==="string"?x.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g," ").trim().slice(0,180):"";
function safeLink(x){
 try{const u=new URL(x);if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
 if(!["boards.greenhouse.io","job-boards.greenhouse.io","jobs.lever.co","jobs.eu.lever.co"].includes(u.hostname))return null;
 if(!/^\/[a-zA-Z0-9_/%.-]+$/.test(u.pathname))return null;
 return u.origin+u.pathname;
 }catch{return null}
}
function project(intake,now){
 const selected=new Map();
 for(const j of intake.jobs){
  const role=clean(j.role),location=clean(j.location),url=safeLink(j.sourceUrl),key=jobKey(j);
  if(!key||!url||!INDIA.test(location)||!AI.test(role)||SENIOR.test(role))continue;
  if(selected.has(key))continue;
  selected.set(key,{key,employer:clean(j.employerId),role,location,sourceUrl:url,observedAt:j.observedAt,status:"research_only",applicantCount:null,applicantCountType:"unknown",postedAt:null,sourceUpdatedAt:typeof j.sourceUpdatedAt==="string"&&Number.isFinite(Date.parse(j.sourceUpdatedAt))?new Date(j.sourceUpdatedAt).toISOString():null,graduationEligibility:"unverified",experienceEligibility:"unverified",earlyCareerTitle:EARLY.test(role)});
 }
 const rows=[...selected.values()].sort((a,b)=>Number(b.earlyCareerTitle)-Number(a.earlyCareerTitle)||a.employer.localeCompare(b.employer)||a.role.localeCompare(b.role));
 return {mode:"public_research_only",generatedAt:now,sourceCoverage:intake.coverage.map(s=>({provider:clean(s.provider),board:clean(s.board),status:s.status,discovered:s.discovered??null,reason:s.reason??null})),fetchedRows:intake.jobs.length,matchedResearchRows:rows.length,research:rows.slice(0,100),approvedRecommendations:0,applicationsSubmitted:0,notes:["Title and location heuristic only, not candidate matching.","Public ATS feeds do not establish applicant counts, posting dates or eligibility.","No resume, candidate profile, email, token, or private history is processed."]};
}
const md=x=>clean(x).replace(/[\\\x60*_{}\[\]()<>!|&]/g,"\\$&");
function renderPublic(r){
 const lines=["# AgenticBot — Public AI job research","","Generated (UTC): "+md(r.generatedAt),"","**Research only. No approved recommendations or submissions.**","","Feeds retrieved: "+r.sourceCoverage.filter(s=>s.status==="ok").length+"/"+r.sourceCoverage.length+"; rows fetched: "+r.fetchedRows+"; research matches: "+r.matchedResearchRows,"","## Source coverage",""];
 for(const s of r.sourceCoverage)lines.push("- "+md(s.provider)+"/"+md(s.board)+": "+md(s.status)+(s.discovered===null?"":" ("+s.discovered+" rows)")+(s.reason?" — "+md(s.reason):""));
 lines.push("","## India AI/ML research leads","", "Applicant count, posting date, experience and graduation eligibility are unverified for every row.","");
 for(const j of r.research)lines.push("- "+md(j.role)+" — "+md(j.location)+" — [Original listing]("+j.sourceUrl+")");
 if(!r.research.length)lines.push("No research leads matched the title/location heuristic. This is not proof that no jobs exist.");
 return lines.join("\n")+"\n";
}
async function cloudRun(sources,options={}){
 const result=await discover(sources,options);
 const now=(options.clock??(()=>new Date()))().toISOString();
 return project(result,now);
}
module.exports={safeLink,project,renderPublic,cloudRun};
