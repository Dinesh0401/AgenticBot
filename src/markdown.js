"use strict";
const clean=v=>String(v??"Unknown").replace(/[\u0000-\u001f\u007f]/g," ").replace(/[\\`*_{}\[\]()<>!|]/g,"\\$&");
function markdown(report){
 const out=["# AgenticBot — Job Report","","Generated: "+clean(report.evaluatedAt),"","Mode: local review only. No applications submitted or emails sent.","","Applicant evidence is manually source-reviewed, not independently verified by this bot."];
 for(const c of report.candidates){
  out.push("","## "+clean(c.candidateId),"","Profile ready: "+(c.profileReady?"yes":"no"),"Manual queue: "+c.manualPending+" | Receipt-attested history: "+c.receiptAttested+" | Unverified history: "+c.unverifiedHistory);
  if(!c.shortlist.length)out.push("","No eligible recommendations.");
  for(const j of c.shortlist){
   const d=c.drafts.find(x=>x.jobKey===j.key);
   out.push("","### "+clean(j.role)+" — "+clean(j.location),"","Applicant count: "+j.applicants+" (source-reviewed; "+clean(j.countObservedAt)+")","Source: "+clean(j.countSource),"Posted: "+clean(j.postedAt),"Apply URL: "+clean(j.applyUrl),"Missing preferred skills: "+(j.missingPreferred.map(clean).join(", ")||"None recorded"),"Resume draft status: "+clean(d?.status),"Missing required evidence: "+(d?.missingRequired.map(clean).join(", ")||"None recorded"));
   for(const b of d?.bullets??[])out.push("- "+clean(b.text));
  }
  const reasons={};for(const x of c.excluded)reasons[x.reason]=(reasons[x.reason]||0)+1;
  out.push("","Excluded: "+(Object.entries(reasons).map(([k,v])=>clean(k)+": "+v).join("; ")||"none"));
 }
 out.push("","## Research only — not recommendations","");
 for(const j of report.researchIntake)out.push("- "+clean(j.role)+" — "+clean(j.location)+" — "+clean(j.sourceUrl));
 if(!report.researchIntake.length)out.push("No research leads.");
 return out.join("\n")+"\n";
}
module.exports={markdown};
