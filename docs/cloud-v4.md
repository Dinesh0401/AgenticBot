# v0.4 cloud improvements

Nine public ATS boards are configured: EarnIn, Enterpret, HackerRank, Drivetrain, Wayground, Karya, CommerceIQ, Skild AI, and Instawork. Public career board references are in config/cloud-sources.json. A configured source is not a verified working source until its run coverage says ok.

## Research relevance score (0–100)

All admitted rows have AI/ML wording and explicit India location: 40 and 20 points respectively. Early-career wording adds 30; technical role wording adds 10. Senior titles, selected nontechnical roles, and unspecified-country remote roles are excluded. The score is a transparent title/location heuristic, not an ATS score, candidate fit probability, or verified degree/experience eligibility. A 100 score still does not enter the approved queue when counts are unknown.

## Changes across runs

The hosted workflow restores a previous public-only snapshot through GitHub Actions cache. Cache keys are scoped by source config and ranking implementation. Snapshots contain stable public job keys and fingerprints, not candidate information. New means newly observed relative to that snapshot, not newly posted. Missing rows are not confirmed closures; comparison is suppressed for partial or truncated coverage. Missing, expired, malformed or incompatible baseline means unknown. Cache retention is not guaranteed. Reports do not persist private application status.

## Mobile report

Download the public-job-research artifact from a successful or partial cloud run. Open report.html for the responsive static dashboard, report.md for plain reading, or report.json for structured data. The HTML is script-free and uses escaped external titles, approved ATS URL hosts and a restrictive content security policy. The job summary is available directly on GitHub Actions. No public Pages site or interactive backend is deployed.

## Boundaries

No device, Ollama or paid API required for cloud public research. The strict applicant-count gate remains unchanged: unknown counts cannot enter approved recommendations. No independent applicant-count verification, private profile scoring, auto-application, Gmail authorization or cloud resume storage. The existing personal ChatGPT schedule is independent. GitHub cache and Actions scheduling are best-effort, not a permanent database or 24/7 service.
