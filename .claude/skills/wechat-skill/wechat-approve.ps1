param(
  [string]$Command = "list",
  [string]$Id = ""
)

$ErrorActionPreference = "Stop"
$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
$newScript = Join-Path $projectRoot "plugins\weixin-suite\scripts\weixin-approve.ps1"

if (-not (Test-Path $newScript)) {
  throw "Missing new plugin approve entry: $newScript"
}

if ($Id) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File $newScript $Command $Id -ProjectRoot $projectRoot
} else {
  & powershell -NoProfile -ExecutionPolicy Bypass -File $newScript $Command -ProjectRoot $projectRoot
}
exit $LASTEXITCODE
