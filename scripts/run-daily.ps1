$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")
node src/cli.js cycle
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
