"use strict";
// Generic India AI engineering research heuristic, not personal eligibility or ATS score.
const INDIA=/\b(india|bengaluru|bangalore|chennai|coimbatore|hyderabad|pune|mumbai|gurugram|gurgaon|noida|delhi|kolkata|ahmedabad|kochi|trivandrum|thiruvananthapuram|salem|tamil nadu|karnataka|telangana)\b/i;
const AI=/\b(ai|ml|llms?|rag|nlp|machine learning|artificial intelligence|data scien(?:ce|tist)|applied scien(?:ce|tist)|computer vision|deep learning|agentic|generative|genai|gen ai)\b/i;
const SENIOR=/\b(senior|sr\.?|staff|principal|lead|manager|director|head|architect|(?:engineer|scientist)\s+(?:iii|iv|v|[3-9]))\b/i;
const EARLY=/\b(intern(?:ship)?|trainee|graduate|junior|associate|entry.level|fresher)\b/i;
const TECH=/\b(engineer(?:ing)?|developer|scientist|research|evaluation|model(?:ling|ing)?|mlops|nlp|computer vision|deep learning|machine learning)\b/i;
const NONTECH=/\b(sales|marketing|recruit(?:er|ment|ing)?|talent acquisition|business development|account executive|customer success|hardware intern|content writer|creative|graphic designer|product manager)\b/i;
function relevance(role,location){
 if(typeof role!=="string"||typeof location!=="string"||!AI.test(role)||!INDIA.test(location)||SENIOR.test(role)||NONTECH.test(role))return null;
 const early=EARLY.test(role),tech=TECH.test(role);
 if(!early&&!tech)return null;
 const signals=[{label:"AI/ML title",points:40},{label:"India location",points:20}];
 if(early)signals.push({label:"Early-career wording",points:30});
 if(tech)signals.push({label:"Technical role wording",points:10});
 return {score:signals.reduce((sum,s)=>sum+s.points,0),signals,earlyCareerTitle:early};
}
module.exports={relevance};
