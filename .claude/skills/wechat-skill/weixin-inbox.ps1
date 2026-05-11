param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$InboxArgs
)

$ErrorActionPreference = "Stop"
[Console]::InputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$PSDefaultParameterValues['*:Encoding'] = 'utf8'
$env:BUN_UTF8 = "1"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\..")
$newScript = Join-Path $projectRoot "plugins\weixin-suite\scripts\weixin-inbox.ps1"
if (-not (Test-Path $newScript)) {
  throw "Missing new plugin inbox entry: $newScript"
}

if ($InboxArgs.Count -eq 0) {
  $InboxArgs = @("list")
}

& powershell -NoProfile -ExecutionPolicy Bypass -File $newScript @InboxArgs
exit $LASTEXITCODE
