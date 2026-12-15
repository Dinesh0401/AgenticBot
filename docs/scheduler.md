# Daily automation (local, not hosted)

After configuring and manually testing private/batch.json, private/sources.json and optional private/alerts.json, run:

    node src/cli.js cycle

Windows Task Scheduler: Create Task; trigger daily at 06:00 local time (set Windows timezone to India if 06:00 IST is required); action powershell.exe, arguments -NoProfile -File "FULL_PATH\\scripts\\run-daily.ps1". Use your own user account and restricted folder; optionally wake a sleeping machine where supported. Do not use elevated privileges. Confirm the first actual run and inspect last-run exit code. A powered-off laptop will not execute it. Enable "Run task as soon as possible after a scheduled start is missed" only if desired.

Linux: set the machine timezone to Asia/Kolkata or use a cron implementation supporting CRON_TZ. Example crontab using the actual absolute Node path and project directory:

    CRON_TZ=Asia/Kolkata
    0 6 * * * cd /absolute/path/AgenticBot && /absolute/path/node src/cli.js cycle

The cycle uses a lock file. If killed unexpectedly, confirm no process is running before deleting private/cycle.lock. Source failures are recorded and CLI exit code 2 indicates partial failure. No cloud service or Gmail send is configured.

Gmail header intake is separate: supply a short-lived access token authorized by the account owner with gmail.readonly scope in the local environment GMAIL_ACCESS_TOKEN and run node src/cli.js gmail. Never paste the token in chat, source code, or command history. Obtain it through your own approved Google OAuth client and clear it afterwards. No token generation, refresh, sending, or automatic application-state inference is implemented.
