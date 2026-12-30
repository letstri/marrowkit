# MarrowKit on Windows, a part at a time. .github/workflows/windows.yml runs it; on a Windows machine it is the same:
#   pwsh -File proof/windows.ps1 setup      Blood of workspace.blood, by its SHA-256, and Visual Studio's C tools (a runner only)
#   pwsh -File proof/windows.ps1 libraries | examples | window | marrow
# What a command says is in out/<part>/, a file a command. Every one is run, and then the part fails if any did.
param([Parameter(Mandatory)][string]$Part)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$out = Join-Path $root "out/$Part"
New-Item -ItemType Directory -Force $out | Out-Null
$script:rows = @()

# Runs a command in a folder, keeps what it says, and goes on whatever came of it.
function Step([string]$Name, [scriptblock]$Do, [string]$In = $root) {
  $log = Join-Path $out ("{0}.log" -f ($Name -replace '[^A-Za-z0-9.-]+', '-'))
  $clock = [Diagnostics.Stopwatch]::StartNew()
  Write-Host "::group::$Name"
  Push-Location $In
  $global:LASTEXITCODE = 0
  try { & $Do 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath $log | Out-Host; $ok = $LASTEXITCODE -eq 0; $said = "exit $LASTEXITCODE" }
  catch { "$_" | Tee-Object -FilePath $log -Append | Out-Host; $ok = $false; $said = "$_" }
  finally { Pop-Location }
  Write-Host '::endgroup::'
  $took = '{0:n0} s' -f $clock.Elapsed.TotalSeconds
  $last = (Get-Content $log -ErrorAction Ignore | Where-Object { $_.Trim() } | Select-Object -Last 1)
  Write-Host ("{0} {1} ({2}) {3}" -f $(if ($ok) { 'ok  ' } else { 'FAIL' }), $Name, $took, $last)
  $script:rows += [pscustomobject]@{ Name = $Name; Ok = $ok; Took = $took; Said = $(if ($ok) { $last } else { "$said. $last" }) }
}
# What cannot be, and whose it is to mend.
function Skip([string]$Name, [string]$Why) {
  Write-Host "skip $Name $Why"
  $script:rows += [pscustomobject]@{ Name = $Name; Ok = $null; Took = ''; Said = $Why }
}
function Done {
  $table = @("## $Part", '', '| | | | |', '|---|---|---|---|')
  foreach ($r in $script:rows) {
    $mark = if ($null -eq $r.Ok) { 'skipped' } elseif ($r.Ok) { 'ok' } else { '**failed**' }
    $table += '| {0} | {1} | {2} | {3} |' -f $r.Name, $mark, $r.Took, ("$($r.Said)" -replace '\|', '\|')
  }
  $table | Set-Content (Join-Path $out 'summary.md')
  if ($env:GITHUB_STEP_SUMMARY) { $table | Add-Content $env:GITHUB_STEP_SUMMARY }
  $bad = @($script:rows | Where-Object { $_.Ok -eq $false })
  Write-Host ("{0} ran, {1} failed" -f $script:rows.Count, $bad.Count)
  if ($bad.Count) { exit 1 }
  exit 0
}
$pinned = [regex]::Match((Get-Content -Raw workspace.blood), 'toolchain:\s*"([^"]+)"').Groups[1].Value

function Setup {
  $at = Join-Path $env:RUNNER_TEMP 'blood'
  New-Item -ItemType Directory -Force $at | Out-Null
  $zip = Join-Path $at 'blood.zip'
  Invoke-WebRequest "https://github.com/anomalyco/blood/releases/download/v$pinned/blood-$pinned-windows-x86_64.zip" -OutFile $zip
  $sum = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($sum -ne $env:BLOOD_ZIP_SHA256) { throw "Blood $pinned is $sum, not $env:BLOOD_ZIP_SHA256" }
  Expand-Archive $zip (Join-Path $at 'got')
  $blood = Get-ChildItem (Join-Path $at 'got') -Recurse -Filter blood.exe | Select-Object -First 1
  $blood.DirectoryName | Add-Content $env:GITHUB_PATH
  # Blood links with Visual Studio's libraries, which it finds in the variables of a developer prompt (anomalyco/blood#8610).
  $vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -property installationPath
  $before = @{}; Get-ChildItem env: | ForEach-Object { $before[$_.Name] = $_.Value }
  cmd /c "`"$vs\VC\Auxiliary\Build\vcvars64.bat`" >nul && set" | ForEach-Object {
    $name, $value = $_ -split '=', 2
    if ($value -and $before[$name] -ne $value -and $name -notin 'PATH', 'PROMPT') { "$name=$value" | Add-Content $env:GITHUB_ENV }
  }
  & $blood.FullName --version
  & clang --version
  Get-Command clang, lld-link | Select-Object Source | Out-Host
}

$libraries = 'route', 'flow', 'form', 'edit', 'prim', 'probe', 'snap', 'native', 'update', 'marrow', 'all'

function Libraries {
  Step 'fetch' { blood pkg fetch }
  Step 'check' { blood check }
  foreach ($l in $libraries) { Step "test $l" { blood test $l --timeout=300 } }
}

function Examples {
  Step 'fetch' { blood pkg fetch }
  foreach ($e in 'small', 'tasks', 'panes', 'everything') {
    Step "test examples/$e" { blood test "examples/$e" --timeout=300 }
    if (Test-Path "examples/$e/main.blood") { Step "build examples/$e" { blood build "examples/$e" -o (Join-Path $out "$e.exe") } }
  }
}

function Window {
  Step 'fetch' { blood pkg fetch }
  $exe = Join-Path $out 'everything.exe'
  Step 'build' { blood build examples/everything -o $exe }
  Step 'its static page' { & $exe --site (Join-Path $out 'site'); if (-not (Test-Path (Join-Path $out 'site/index.html'))) { throw 'no page' } }
  Step 'drawn with no window' { & $exe --headless-render (Join-Path $out 'headless.png') --frames 30 }
  Step 'a window on the screen' {
    $p = Start-Process $exe -PassThru -RedirectStandardError (Join-Path $out 'window.err') -RedirectStandardOutput (Join-Path $out 'window.txt')
    Start-Sleep 12
    Shot (Join-Path $out 'screen.png')
    $p.Refresh()
    if ($p.HasExited) { throw "it ended by itself, exit $($p.ExitCode)" }
    "window: '$($p.MainWindowTitle)' $($p.MainWindowHandle), $([math]::Round($p.WorkingSet64 / 1MB)) MB"
    $p | Stop-Process -Force
  }
}
# The whole screen, as a person would see it.
function Shot([string]$To) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $i = [System.Drawing.Bitmap]::new($b.Width, $b.Height)
  $g = [System.Drawing.Graphics]::FromImage($i)
  $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
  $i.Save($To, [System.Drawing.Imaging.ImageFormat]::Png)
}

function Marrow {
  Step 'fetch' { blood pkg fetch }
  Step 'config' { blood run everything.ship.main -- config } (Join-Path $root 'examples/everything')
}

switch ($Part) {
  'setup' { Setup; exit 0 }
  'libraries' { Libraries }
  'examples' { Examples }
  'window' { Window }
  'marrow' { Marrow }
  default { throw "no part $Part" }
}
Done
