"use strict";
const http=require("node:http"),crypto=require("node:crypto"),path=require("node:path");
const {privateDir,safeRead,openStore,history}=require("./storage");
const {run}=require("./report");
const {https}=require("./policy");
const esc=x=>String(x??"Unknown").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(report){
 const cards=report.candidates.map(c=>'<section><h2>'+esc(c.candidateId)+'</h2><p>'+ (c.profileReady?'Profile approved':'Profile disabled')+' · '+c.manualPending+' pending · '+c.receiptAttested+' receipt-attested · '+c.unverifiedHistory+' unverified</p>'+c.shortlist.map(j=>'<article><h3>'+esc(j.role)+'</h3><p>'+esc(j.location)+' · '+j.applicants+' source-reviewed applications · '+esc(j.countObservedAt)+'</p><p>'+esc(c.drafts.find(d=>d.jobKey===j.key)?.status)+'</p>'+(https(j.applyUrl)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(j.applyUrl)+'">Inspect official apply link</a>':'')+'</article>').join("")+'</section>').join("");
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AgenticBot</title><style>body{font:16px system-ui;background:#f5f6fa;color:#192638;max-width:860px;margin:auto;padding:24px}section,article{background:white;border:1px solid #dce1e8;border-radius:12px;padding:16px;margin:12px 0}h1,h2,h3{margin:0 0 12px}a{color:#0754a1}small{color:#546477}p{overflow-wrap:anywhere}</style><h1>AgenticBot</h1><p>Private local dashboard · No automated submissions</p><small>Re-evaluated '+esc(report.evaluatedAt)+' · Counts are manually attested, not independently verified.</small>'+cards+'<section><h2>Research only</h2><p>'+report.researchIntake.length+' unverified leads, excluded from recommendations.</p>'+report.researchIntake.map(j=>'<article><h3>'+esc(j.role)+'</h3><p>'+esc(j.location)+' · unverified, research only</p>'+(https(j.sourceUrl)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(j.sourceUrl)+'">Inspect source</a>':'')+'</article>').join("")+'</section></html>';
}
function createDashboard({root="private",password,port=8765}={}){
 if(typeof password!=="string"||password.length<24||!Number.isInteger(port)||port<0||port>65535)throw Error("invalid_dashboard_config");
 const dir=privateDir(root),expected=Buffer.from("Basic "+Buffer.from("local:"+password).toString("base64"));
 return http.createServer((req,res)=>{
  res.setHeader("Cache-Control","no-store");res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
  res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Referrer-Policy","no-referrer");
  const host=req.headers.host??"",localPort=req.socket.localPort;
  if(host!=="127.0.0.1:"+localPort&&host!=="localhost:"+localPort){res.writeHead(403);return res.end("Forbidden");}
  const auth=Buffer.from(req.headers.authorization??"");
  if(auth.length!==expected.length||!crypto.timingSafeEqual(auth,expected)){res.setHeader("WWW-Authenticate",'Basic realm="AgenticBot local"');res.writeHead(401);return res.end("Authentication required");}
  if(req.method!=="GET"||req.url!=="/"){res.writeHead(404);return res.end("Not found");}
  try{const batch=safeRead(path.join(dir,"batch.json"));const db=openStore(dir);let ledger;try{ledger=history(db,batch.profiles)}finally{db.close()}
   const report=run({profiles:batch.profiles,jobs:batch.jobs,previousKeys:batch.previousKeys??[],ledger,now:new Date().toISOString()});
   // Cached discovery must never become an approved recommendation.
   try{const intake=safeRead(path.join(dir,"latest-intake.json"));if(intake.mode==="intake_only"&&Array.isArray(intake.jobs)){const seen=new Set(report.researchIntake.map(j=>j.key));for(const j of intake.jobs){const key=require("./policy").jobKey(j);if(!key||seen.has(key)||!https(j.sourceUrl)||report.researchIntake.length>=100)continue;seen.add(key);report.researchIntake.push({key,role:j.role,location:j.location,sourceUrl:j.sourceUrl,status:"cached_research_only"});}}}catch{}
   res.setHeader("Content-Type","text/html; charset=utf-8");res.end(render(report));
  }catch{res.writeHead(503);res.end("Private batch not configured or invalid.");}
 });
}
function serve(root="private",port=8765){
 const password=crypto.randomBytes(24).toString("hex"),server=createDashboard({root,password,port});
 server.listen(port,"127.0.0.1",()=>console.log("Open http://127.0.0.1:"+server.address().port+" | username local | session password "+password));
 return server;
}
module.exports={render,createDashboard,serve};
