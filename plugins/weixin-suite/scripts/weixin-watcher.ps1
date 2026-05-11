param(
  [Parameter(Position = 0)]
  [string]$Command = "status",

  [string]$ProjectRoot = (Get-Location).Path,

  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$WatcherArgs
)

$ErrorActionPreference = "Stop"
[Console]::InputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$PSDefaultParameterValues['*:Encoding'] = 'utf8'
$env:BUN_UTF8 = "1"

$pluginRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$resolvedProjectRoot = (Resolve-Path $ProjectRoot).Path
$env:CLAUDE_PLUGIN_ROOT = $pluginRoot

Push-Location $pluginRoot
try {
  & bun src/cli-watcher.ts $Command --project-root $resolvedProjectRoot @WatcherArgs
  exit $LASTEXITCODE
}
finally {
  Pop-Location
}

