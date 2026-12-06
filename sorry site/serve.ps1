$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Write-Host "MARINE site - local server" -ForegroundColor Cyan
Write-Host "Open: http://localhost:8000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop.`n"

if (Get-Command python -ErrorAction SilentlyContinue) {
  python -m http.server 8000
  exit 0
}
if (Get-Command py -ErrorAction SilentlyContinue) {
  py -m http.server 8000
  exit 0
}
Write-Host "Python not found. Alternatives:" -ForegroundColor Yellow
Write-Host "  1) Install Python 3, then run: python -m http.server 8000"
Write-Host "  2) If you have Node.js: npx serve -l 8000"
throw "No local server command found."