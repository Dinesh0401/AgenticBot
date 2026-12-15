"use strict";
const fs=require("node:fs"),path=require("node:path");
const {notify,pair}=require("../src/telegram");
async function main(){
 const token=process.env.TELEGRAM_BOT_TOKEN;
 if(process.argv[2]==="pair"){
  const r=await pair({token,code:process.env.TELEGRAM_PAIR_CODE});console.log("Telegram pairing: "+r.status);if(r.status!=="paired")process.exitCode=1;return;
 }
 if(!token||!process.env.TELEGRAM_CHAT_ID){console.log("Telegram notification: disabled (secrets not configured)");return;}
 const file=path.join(__dirname,"../cloud-output/report.json");
 if(!fs.existsSync(file)){console.log("Telegram notification: skipped (no report)");return;}
 const report=JSON.parse(fs.readFileSync(file,"utf8"));
 const r=await notify(report,{enabled:true,token,chatId:process.env.TELEGRAM_CHAT_ID,manual:process.env.GITHUB_EVENT_NAME==="workflow_dispatch"});
 console.log("Telegram notification: "+r.status);
 if(!["sent","no_changes"].includes(r.status))process.exitCode=1;
}
main().catch(()=>{console.error("Telegram operation failed.");process.exitCode=1;});
