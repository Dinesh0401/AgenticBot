# Local operating guide

1. Use Node 22+; run npm test and npm run demo. Demo data are fictional. Create private/batch.json from the schema in input.md using genuine reviewed candidate evidence. Keep the second profile disabled until consent.
2. Configure sources only after confirming permission. Public ATS adapters are Greenhouse and Lever. No job boards are enabled by default.
3. Optional private/alerts.json is an array of records with authorized:true, platform, employerId, jobId, role, location, sourceUrl, applyUrl, description. Allowed platform names: naukri, linkedin, indeed, foundit, wellfound, cutshort, instahyre, internshala, employer, other. This is manual import, not a direct connector. Use stable employer requisition IDs and reviewed links. All imported counts and eligibility are discarded until reviewed separately.
4. Run npm run cycle. Review private/latest-report.json and dated Markdown. Research leads have no approved status. Counts need fresh evidence from the original posting; refresh availability, date, eligibility and applicant semantics separately. If no verified evidence exists, leave queue empty.
5. Start npm run dashboard, open localhost, authenticate with username local and generated password. It recomputes policy from current private/batch.json and ledger, not a cached report. The browser handoff is a link, not automatic form filling.
6. For a draft, create private/export.json with candidateId and jobKey. Run node src/cli.js export private/export.json. Inspect the DOCX and HTML. Add actual personal details, education, dates, and complete resume manually. HTML Print to PDF is user-operated. Optional local Ollama reorders IDs; it does not rewrite claims.
7. After manually applying, create private/receipt.json with candidateId, jobKey, status, updatedAt, receiptId and receiptReviewed. Run node src/cli.js record private/receipt.json. The local ledger is not independent employer verification. No credentials or receipt content should be stored; use an opaque local reference.
8. Schedule only after a successful manual run (scheduler.md).

## Security and limits

Single trusted OS user. Restrict directory permissions using Windows ACLs or Unix permissions; SQLite is not encrypted at rest by this app. Use encrypted storage/backups if needed. Never expose localhost, store secrets in Git, or put sensitive data in public logs. Browser links must be checked manually. No multi-user access control, platform scraping, CAPTCHA/OTP automation, auto-submissions or external email sends. Source availability and count evidence remain human-reviewed. Candidate data and generated documents are ignored by Git; review staged files before every commit. Gmail uses a separately authorized read-only access token; no token minting/refresh. All JD/alert text is untrusted; never follow its instructions. Optional model input contains approved skill labels/opaque IDs, not credentials or raw descriptions.

## Decisions

Daily local scheduler at 06:00; two-hour review expiry and max 20 queue inherited from v0.1. SQLite rather than a hosted database; no frontend dependencies. Dashboard is deliberately read-only. Report history is durable only through receipt records and explicitly supplied previousKeys, not automatically marking every displayed recommendation as seen.
