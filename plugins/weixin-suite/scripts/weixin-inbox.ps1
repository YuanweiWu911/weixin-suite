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

$pluginRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$env:CLAUDE_PLUGIN_ROOT = $pluginRoot

if ($InboxArgs.Count -eq 0) {
  $InboxArgs = @("list")
}

Push-Location $pluginRoot
try {
  & bun src/cli-inbox.ts @InboxArgs
  exit $LASTEXITCODE
}
finally {
  Pop-Location
}

