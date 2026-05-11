param(
  [Parameter(Position = 0)]
  [string]$Command = "list",

  [Parameter(Position = 1)]
  [string]$Id = "",

  [string]$ProjectRoot = (Get-Location).Path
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
  if ($Id) {
    & bun src/cli-approve.ts $Command $Id --project-root $resolvedProjectRoot
  } else {
    & bun src/cli-approve.ts $Command --project-root $resolvedProjectRoot
  }
  exit $LASTEXITCODE
}
finally {
  Pop-Location
}

