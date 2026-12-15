# Private input contract

Run the synthetic demo for a full example. Copy only its structure; never reuse synthetic facts. Store your batch locally in private/batch.json.

- profiles: id (opaque unique string), consent and reviewed (true only after candidate consent/review), experienceMonths, graduationYear, roles[], locations[], skills[], evidence[]. Each evidence entry has id, candidateId, approved, text (actual resume bullet) and skills[].
- jobs: employerId, jobId (stable employer requisition ID), role, location, sourceUrl, applyUrl, postedAt, observedAt (ISO timestamps), status ("open" only when reviewed), requiredSkills[], preferredSkills[], minExperienceMonths, maxExperienceMonths, graduationYears[]. Empty graduationYears needs noGraduationRestriction:true based on actual employer evidence. Eligibility array includes candidateId, approved, workAuthorized, reviewedAt.
- countEvidence: kind ("completed_applications" only when source semantics are known), count (nonnegative integer), url, observedAt, reviewed, jobKey (JSON.stringify([normalized employerId, trimmed jobId])), sourceNote (actual evidence description). Never convert "among first 25", clicks, or listing age into an exact count.
- ledger: candidateId, jobKey, status (submitted, under_review, interview, rejected, withdrawn), updatedAt, receiptId (local nonsecret reference), receiptReviewed. Only reviewed receipts count. Unreviewed claims still hold duplicate applications for manual review.
- previousKeys: JSON.stringify([candidateId,jobKey]) strings for earlier recommendations.
- CLI sets now at execution; stale observations must be re-reviewed. All example data are synthetic.

Do not store passwords, OAuth tokens, full identity documents, confidential employer data, or real resumes in this repository. The CLI writes new files, not a persistent database. Human review is required; this tool cannot independently validate a manually asserted count, identity or degree.
