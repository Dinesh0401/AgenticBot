# Cloud operation — no laptop required

The public Cloud Job Research workflow uses a GitHub-hosted Linux runner, Node.js 22 and documented read-only public ATS feeds. It runs daily at 00:30 UTC (06:00 IST), on manual dispatch, and on relevant cloud code, configuration or workflow changes on main. There is no local Ollama dependency or paid LLM API.

Open https://github.com/Dinesh0401/AgenticBot/actions/workflows/cloud-jobs.yml and select a run. The job summary contains the research report; a JSON/Markdown artifact is retained for seven days. Use Run workflow to request a manual run from GitHub web. A partially failed source is recorded and makes the run fail rather than pretending all sources succeeded. This is periodic execution, not an always-running web service.

The public allowlist is config/cloud-sources.json: EarnIn, Enterpret, HackerRank, Drivetrain, Wayground, Karya, CommerceIQ, Skild AI and Instawork. See [v0.4 guide](cloud-v4.md) for ranking and snapshot comparisons. The filter is a title/location heuristic, not a personal eligibility check. It prioritizes early-career wording and excludes senior titles. Some relevant jobs may be missed. Each public row is research only: applicant counts, posting date, graduation and experience are unverified. No applications are submitted.

Public repository: reports and logs may be visible to others. Never upload real resumes, profile data, receipts, Gmail credentials or private reports. No private inputs are read by the cloud runner. Local dashboard, resume exports, Gmail and SQLite workflows remain optional local features, not part of hosted research. Personal job matching and reporting should be handled separately in the existing ChatGPT scheduled report or a separately authorized private deployment. The cloud workflow is not connected to the ChatGPT task.

GitHub scheduled runs can be delayed, and public scheduled workflows can be disabled after 60 days without repository activity. Check the workflow status when needed. See https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule. No artificial keepalive commits. Standard GitHub-hosted runners for public repos are intended to avoid a paid server; no paid service was provisioned.

Live smoke test results are tracked in issue #3. Do not represent the first test as a completed scheduled run.