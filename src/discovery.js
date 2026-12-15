"use strict";
const {https}=require("./policy");
function endpoint(s){
 if(!s||!["greenhouse","lever","lever-eu"].includes(s.provider)||typeof s.board!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(s.board)||s.permitted!==true)throw Error("invalid_or_unapproved_source");
 const board=encodeURIComponent(s.board);
 return s.provider==="greenhouse"?`https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`:`https://api.${s.provider==="lever-eu"?"eu.":""}lever.co/v0/postings/${board}?mode=json`;
}
function normalize(s,data,now){
 const rows=s.provider==="greenhouse"?data?.jobs:data;
 if(!Array.isArray(rows)||rows.length>10000)throw Error("invalid_payload");
 const jobs=[];let invalid=0;
 const clean=x=>typeof x==="string"?x.trim():"";
 for(const r of rows){
  const gh=s.provider==="greenhouse",id=typeof r?.id==="number"&&Number.isSafeInteger(r.id)?String(r.id):clean(r?.id),title=clean(gh?r?.title:r?.text),sourceUrl=gh?r?.absolute_url:r?.hostedUrl,applyUrl=gh?sourceUrl:r?.applyUrl;
  if(!id||!title||!https(sourceUrl)||!https(applyUrl)){invalid++;continue;}
  jobs.push({employerId:s.provider+":"+s.board.toLowerCase(),jobId:id,role:title,location:clean(gh?r.location?.name:r.categories?.location),sourceUrl,applyUrl,description:clean(gh?r.content:r.descriptionPlain).slice(0,60000),descriptionFormat:gh?"untrusted_html":"untrusted_plain",status:"listed_unreviewed",observedAt:now,postedAt:null,sourceUpdatedAt:gh?r.updated_at??null:null,countEvidence:null,eligibility:[],requiredSkills:null,preferredSkills:null,minExperienceMonths:null,maxExperienceMonths:null,graduationYears:null});
 }
 return {jobs,invalid};
}
async function readJson(r,max=8*1024*1024){
 if(!r.ok)throw Error("http_"+r.status);
 if(!r.body||typeof r.body.getReader!=="function")throw Error("stream_missing");
 const reader=r.body.getReader(),decoder=new TextDecoder("utf-8",{fatal:true});let size=0,raw="";
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max)throw Error("response_too_large");raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();try{return JSON.parse(raw)}catch{throw Error("invalid_json")}}
 finally{try{await reader.cancel()}catch{}reader.releaseLock();}
}
async function discover(sources,{fetchImpl=fetch,clock=()=>new Date(),timeoutMs=15000,maxBytes=8*1024*1024}={}){
 if(!Array.isArray(sources)||sources.length>25||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>60000||!Number.isSafeInteger(maxBytes)||maxBytes<1||maxBytes>8*1024*1024)throw Error("invalid_config");
 const jobs=[],coverage=[],seen=new Set();
 for(const s of sources){
  let url;try{url=endpoint(s)}catch{coverage.push({status:"failed",reason:"invalid_or_unapproved_source"});continue;}
  if(seen.has(url.toLowerCase())){coverage.push({provider:s.provider,board:s.board,status:"skipped",reason:"duplicate_source"});continue;}seen.add(url.toLowerCase());
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{const r=await fetchImpl(url,{method:"GET",redirect:"error",signal:controller.signal,headers:{Accept:"application/json"}});const data=await readJson(r,maxBytes);const normalized=normalize(s,data,clock().toISOString());jobs.push(...normalized.jobs);coverage.push({provider:s.provider,board:s.board,status:"ok",discovered:normalized.jobs.length,invalid:normalized.invalid});}
  catch(e){coverage.push({provider:s.provider,board:s.board,status:"failed",reason:controller.signal.aborted?"timeout":/^(http_\d{3}|response_too_large|invalid_payload|invalid_json|stream_missing)$/.test(e?.message)?e.message:"request_failed"});}
  finally{clearTimeout(timer);}
 }
 return {mode:"intake_only",coverage,jobs,approvedCount:0,submitted:0};
}
module.exports={endpoint,normalize,readJson,discover};
