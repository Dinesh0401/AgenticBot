# AgenticBot — Personal Job Application Assistant

Local-first, dependency-free Node.js 22+ application for discovery, strict screening, evidence-based resume preparation and private job reports. No paid API required. This is a deterministic agent pipeline, not an autonomous LLM browser or a deployed service.

## Cloud research — no local device required

The [Cloud Job Research workflow](https://github.com/Dinesh0401/AgenticBot/actions/workflows/cloud-jobs.yml) is scheduled at 06:00 IST daily and supports manual runs. Uses GitHub-hosted Node.js with no Ollama or paid AI API. It scans nine configured public employer boards and publishes research-only summaries, explainable relevance scores, cross-run change labels, and a mobile HTML report. See [v0.4 cloud guide](docs/cloud-v4.md). No personal data or application submissions. See [cloud setup and limitations](docs/cloud.md).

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

## v0.2 — Local operations

The following commands use Node.js 22+ (with built-in SQLite support). No dependency install or paid API is required.

| Command | Purpose |
|---|---|
| `npm run cycle` | Fetch configured public feeds, import authorized alerts, read private SQLite ledger, and save private JSON/Markdown reports |
| `npm run dashboard` | Start a read-only localhost dashboard at http://127.0.0.1:8765 (username local; random session password printed in terminal) |
| `node src/cli.js record private/receipt.json` | Record a candidate-attested application receipt in SQLite |
| `node src/cli.js export private/export.json` | Re-evaluate eligibility and export a current draft to DOCX and printable HTML |
| `node src/cli.js alerts private/alerts.json` | Normalize manually authorized job alert exports |
| `node src/cli.js gmail` | Explicitly opt in to recruitment header intake with an authorized short-lived Gmail read-only token |

The legacy `report` command reads an explicitly supplied batch and its embedded ledger; for durable application history use `cycle` instead. Use a single trusted local operator and private OS account. The dashboard is loopback-only and read-only, not a multi-user hosted product; do not expose it via a tunnel.

`private/export.json` contains candidateId and jobKey (see docs/input.md). Export rechecks the current reviewed batch and durable ledger. The DOCX is an evidence draft, not a complete ATS-verified resume. Open the printable HTML in your browser and use Print to PDF. Optional OLLAMA_MODEL enables local Ollama to reorder existing approved evidence IDs only; invalid output falls back to deterministic ordering. No generated resume claims are accepted.

For 6 AM automation, see [Windows/Linux scheduler instructions](docs/scheduler.md). The machine must be available. For alert intake, see [operational guide](docs/operations.md). No real candidate data, tokens, or receipts are included.

## Current validation and blockers

v0.1 GitHub Actions verified 38/38 tests and synthetic CLI demo. v0.2 adds operational tests; see [Actions](https://github.com/Dinesh0401/AgenticBot/actions) and [issue #2](https://github.com/Dinesh0401/AgenticBot/issues/2) for exact verified results.

Live applicant-count verification, actual employer-feed execution, OAuth grant/refresh, live Ollama validation, hosted deployment, unattended applications, external email delivery, and automated platform-specific adapters remain open. Public feeds and manual alerts are research only until reviewed. No real application has been submitted by the bot. The user must review and submit on the employer site. No paid hosting or API subscription was purchased.
