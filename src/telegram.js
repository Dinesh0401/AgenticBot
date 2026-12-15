"use strict";
const {readJson}=require("./discovery");
const {safeLink}=require("./cloud");
const TOKEN=/^\d{5,20}:[A-Za-z0-9_-]{20,100}$/;
const CHAT=/^[1-9]\d{0,15}$/;
const clean=x=>String(x??"").replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g," ").slice(0,150);
function digest(r,{manual=false}={}){
 if(r?.mode!=="public_research_only"||!Array.isArray(r.research)||!Array.isArray(r.sourceCoverage))throw Error("invalid_public_report");
 const failures=r.sourceCoverage.filter(s=>s.status==="failed").length;
 const baseline=r.history?.baseline==="available";
 const changed=r.research.filter(j=>["newly_observed","changed"].includes(j.change));
 const candidates=(manual||!baseline?r.research:changed).filter(j=>safeLink(j.sourceUrl));
 if(!manual&&baseline&&!changed.length&&!failures)return null;
 const lines=["AgenticBot — AI/ML job research", "Public research only. Applicant counts and eligibility unverified.", "Sources: "+r.sourceCoverage.filter(s=>s.status==="ok").length+"/"+r.sourceCoverage.length+" | Research leads: "+r.research.length, "Approved applications: 0 | Submitted: 0", baseline?"Newly observed: "+(r.history.newlyObserved??"unknown"):"First comparison unavailable; not necessarily newly posted."];
 if(failures)lines.push("Warning: "+failures+" source(s) failed.");
 for(const j of candidates.slice(0,8)){
  const line="\n"+clean(j.role)+" — "+clean(j.location)+"\n"+safeLink(j.sourceUrl);
  if(lines.join("\n").length+line.length>3400)break;
  lines.push(line);
 }
 if(!candidates.length)lines.push("No new matching links in this report.");
 lines.push("\nFull report: https://github.com/Dinesh0401/AgenticBot/actions/workflows/cloud-jobs.yml");
 return lines.join("\n");
}
async function call(token,method,body,fetchImpl=fetch){
 if(!TOKEN.test(token??"")||!["sendMessage","getUpdates"].includes(method))return {status:"invalid_config"};
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);
 try{
  const r=await fetchImpl("https://api.telegram.org/bot"+token+"/"+method,{method:"POST",redirect:"error",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:ctrl.signal});
  const data=await readJson(r,512*1024);
  if(data?.ok!==true)return {status:"failed"};
  return {status:"ok",result:data.result};
 }catch{return {status:"failed"};}
 finally{clearTimeout(timer);}
}
async function notify(report,{enabled=false,token,chatId,manual=false,fetchImpl=fetch}={}){
 if(!enabled)return {status:"disabled"};
 if(!TOKEN.test(token??"")||!CHAT.test(chatId??""))return {status:"invalid_config"};
 const text=digest(report,{manual});
 if(text===null)return {status:"no_changes"};
 const result=await call(token,"sendMessage",{chat_id:chatId,text,link_preview_options:{is_disabled:true}},fetchImpl);
 return {status:result.status==="ok"?"sent":result.status};
}
async function pair({token,code,fetchImpl=fetch}={}){
 if(!TOKEN.test(token??"")||typeof code!=="string"||!/^[A-Za-z0-9_-]{16,80}$/.test(code))return {status:"invalid_config"};
 const updates=await call(token,"getUpdates",{limit:100,timeout:0,allowed_updates:["message"]},fetchImpl);
 if(updates.status!=="ok"||!Array.isArray(updates.result))return {status:"failed"};
 const matches=new Set(updates.result.filter(u=>u?.message?.chat?.type==="private"&&u.message.text==="/pair "+code&&Number.isSafeInteger(u.message.chat.id)&&u.message.chat.id>0).map(u=>String(u.message.chat.id)));
 if(matches.size!==1)return {status:"pair_not_found_or_ambiguous"};
 const id=[...matches][0];
 const r=await call(token,"sendMessage",{chat_id:id,text:"AgenticBot pairing succeeded. Your chat ID: "+id+". Save it as TELEGRAM_CHAT_ID in GitHub Actions Secrets. Delete the pairing code secret after setup."},fetchImpl);
 return {status:r.status==="ok"?"paired":r.status};
}
module.exports={digest,notify,pair};
