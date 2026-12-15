# AgenticBot — Personal Job Application Assistant

Local-first, dependency-free Node.js 22+ application for discovery, strict screening, evidence-based resume preparation and private job reports. No paid API required. This is a deterministic agent pipeline, not an autonomous LLM browser or a deployed service.

## Quick start

```sh
git clone https://github.com/Dinesh0401/AgenticBot.git
cd AgenticBot
npm run demo
npm test
node src/cli.js template
```

The demo is **synthetic**, including its applicant counts. It never contacts employers. Do not use the example as an actual application.

## Discover and review

1. Copy `config/sources.example.json` to `private/sources.json`, enter legitimate employer board identifiers, and set `permitted` only after confirming allowed use. Public adapters are documented by [Greenhouse](https://docs.greenhouse.io/job-board) and [Lever](https://github.com/lever/postings-api). No configured live employers by default.
2. Run `npm run discover -- private/sources.json`. A private intake file is written. The public feed does not establish completed applicant counts or all eligibility conditions; every record remains unreviewed.
3. Create a private batch with `profiles`, `jobs`, `ledger`, and `previousKeys` arrays. Use the schema in [input guide](docs/input.md). Review employer availability, exact posting date, applicant count semantics, degree, location, experience, skills and work authorization. Do not guess missing facts.
4. Run `npm run report -- private/batch.json`. JSON and Markdown reports are saved under `private/`. Open the report, confirm the posting and count again, and manually apply on the employer website.
5. Update your private ledger with the actual employer receipt; report only candidate-attested confirmations. Carry forward previous recommendation keys if desired.

## Policy

- Completed application count 0–20 first, then 21–100; over 100 excluded. Unknown, stale, click-based or unsupported counts do not enter the approved queue.
- Two-hour freshness for observations, count and eligibility review; max 20 recommendations per candidate. Exact normalized role/location and all required skills are conservative defaults.
- Source-reviewed attestation is a human input, not independent machine verification. No fabricated applicant counts or ATS scores. Resume drafts select existing approved evidence only. Missing skills are flagged.
- Candidate consent is mandatory. The second candidate must remain disabled until she provides her own consent, evidence and preferences.
- No auto-submit, credential collection, browser automation, external emails or restricted-site scraping. Duplicate/previous application holds are applied before ranking.
- Real resumes and private files must never be committed. Keep private directories access-restricted and backed up securely. Ignore rules alone do not guarantee privacy.

## Current validation and blockers

32 core assertions passed against remote module source in a JavaScript harness, not the Node test runner. Five additional mocked network tests and one Markdown test are supplied for Node/CI; the actual CI result and live feed requests are not verified here. No application has been submitted and no live service or n8n instance is deployed. A scheduler, persistent ledger UI, PDF/DOCX generation, optional local LLM, actual applicant-count data sources, and Gmail integration remain future work. See [engineering issue](https://github.com/Dinesh0401/AgenticBot/issues/1).

The earlier Seek repository could not be read in this session; AgenticBot was implemented independently in the new repository. No paid hosting or API subscription was purchased.
