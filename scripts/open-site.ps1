$root = Split-Path -Parent $PSScriptRoot
$packageJson = Join-Path $root "package.json"
if (-not (Test-Path $packageJson)) {
  Write-Error "package.json が見つかりません: $packageJson"
  exit 1
}

Set-Location $root
if (-not (Test-Path (Join-Path $root "node_modules"))) {
  npm install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
npm run dev -- --open
