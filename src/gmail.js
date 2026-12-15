"use strict";
const {readJson}=require("./discovery");
// Explicit opt-in; caller supplies its own short-lived read-only access token.
// No OAuth token storage, refresh, message bodies, or sending.
async function recruitmentHeaders({enabled=false,token,fetchImpl=fetch,timeoutMs=12000,maxMessages=10}={}){
 if(!enabled)return {status:"disabled",messages:[],submitted:0};
 if(typeof token!=="string"||!token.trim()||/[\r\n]/.test(token)||!Number.isInteger(maxMessages)||maxMessages<1||maxMessages>20||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>60000)throw Error("invalid_gmail_config");
 const base="https://gmail.googleapis.com/gmail/v1/users/me/messages";
 async function get(url){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeoutMs);
  try{return await readJson(await fetchImpl(url,{method:"GET",redirect:"error",headers:{Authorization:"Bearer "+token,Accept:"application/json"},signal:ctrl.signal}),512*1024);}
  finally{clearTimeout(timer);}
 }
 try{
  const q=new URLSearchParams({q:"newer_than:2d {subject:application subject:interview subject:assessment subject:shortlist subject:recruitment}",maxResults:String(maxMessages)});
  const list=await get(base+"?"+q);
  if(list.messages!==undefined&&!Array.isArray(list.messages))throw Error("invalid_gmail_response");
  const messages=[];let incomplete=Boolean(list.nextPageToken);
  for(const m of (list.messages??[]).slice(0,maxMessages)){
   if(typeof m?.id!=="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(m.id)){incomplete=true;continue;}
   try{
    const args=new URLSearchParams({format:"metadata"});for(const h of ["Subject","From","Date"])args.append("metadataHeaders",h);
    const item=await get(base+"/"+encodeURIComponent(m.id)+"?"+args);
    const h=Array.isArray(item.payload?.headers)?item.payload.headers:[];
    const val=name=>String(h.find(x=>String(x.name).toLowerCase()===name)?.value??"").slice(0,1000);
    messages.push({id:m.id,subject:val("subject"),from:val("from"),date:val("date"),status:"manual_review_only"});
   }catch{incomplete=true;}
  }
  return {status:incomplete?"partial":"headers_retrieved",messages,submitted:0,note:"Headers are not proof of an application or interview. No automatic ledger updates."};
 }catch{return {status:"unavailable",messages:[],submitted:0};}
}
module.exports={recruitmentHeaders};
