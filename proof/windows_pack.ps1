# What is made on Windows for somebody else to sign, and what comes back from there: proof/windows.ps1 reads this file for its parts
# "pack", "sealed" and "install". Between the first two proof/windows_seal.sh signs on Linux, as MarrowKit Release does.

# Two builds packed, and the one that marrow workflow writes for GitHub, a step of it after another, on a machine of the kind it asks for.
function Pack-Part {
  . Stand-Tree
  $ship = Join-Path $at 'ship.blood'
  $manifest = Get-Content -Raw (Join-Path $at 'package.blood')
  $git = { git -c user.name=proof -c user.email=proof@localhost @args }
  "dist/`nbuild/`n.blood/`n" | Set-Content (Join-Path $tree '.gitignore') -NoNewline
  Step 'the stand-in is a repository' { git init -q -b main .; git config core.autocrlf false; git config core.safecrlf false } $tree
  Step 'its ./marrow is a program on every system' {
    blood run stand.ship.main -- launcher
    if ($LASTEXITCODE) { throw 'it was not written' }
    git add -A $tree; & $git commit -qm 'the stand-in'
    Is 'its mode in git' ((git ls-files -s marrow) -split ' ')[0] '100755'
  } $at 15
  foreach ($r in @('41', '0.1.0'), @('42', '0.1.1')) {
    $to = Join-Path $env:RUNNER_TEMP "packed-$($r[0])"
    $manifest -replace 'version: "0.1.0"', "version: `"$($r[1])`"" | Set-Content (Join-Path $at 'package.blood') -NoNewline
    Step "pack $($r[1]), build $($r[0])" {
      blood run stand.ship.main -- pack --json --build-number $r[0] --dist ($to -replace '\\', '/') | Tee-Object -Variable told
      if ($LASTEXITCODE) { throw 'it did not pack' }
      $last = $told | Select-Object -Last 1 | ConvertFrom-Json
      Is 'the last line says where' "$($last.ok) $($last.target) $($last.folder)" "True windows-x64 $($to -replace '\\', '/')/packed/windows-x64"
      Is 'and nothing else is there' ((Get-ChildItem $last.folder | Sort-Object Name).Name -join ' ') 'app.tar plan.json'
      $plan = Get-Content -Raw (Join-Path $last.folder 'plan.json') -Encoding utf8 | ConvertFrom-Json
      Is 'the plan' "$($plan.app) $($plan.version) $($plan.build) $($plan.minOs) $($plan.windows.program) $($plan.windows.schemes)" "Stand In $($r[1]) $($r[0]) 10.0.19045 stand stand-in"
      New-Item -ItemType Directory -Force (Join-Path $out $r[0]) | Out-Null
      Copy-Item (Join-Path $last.folder '*') (Join-Path $out $r[0])
    } $at 15
  }
  Copy-Item $key (Join-Path $out 'stand.pem')
  $plain = Get-Content -Raw $ship
  $plain.Replace('schemes:', "windows: marrow.Windows { certificate: true },`n            schemes:") | Set-Content $ship -NoNewline
  Step 'a packed build is refused where releases have a certificate' {
    $said = (blood run stand.ship.main -- pack 2>&1 | Out-String); $code = $LASTEXITCODE; $global:LASTEXITCODE = 0
    if ($code -ne 2 -or $said -notlike '*a packed build gets none yet*') { throw "exit ${code}: $said" }
    'refused'
  } $at 15
  $plain | Set-Content $ship -NoNewline; $manifest | Set-Content (Join-Path $at 'package.blood') -NoNewline

  Step 'marrow workflow writes what Windows needs' {
    blood run stand.ship.main -- workflow
    Is 'its files' ((Get-ChildItem (Join-Path $tree '.github') -Recurse -File | Sort-Object Name).Name -join ' ') 'build.yml install-windows.ps1'
    git add -A; & $git commit -qm 'the workflow'
  } $at 15
  $flow = Get-Content -Raw (Join-Path $tree '.github/workflows/build.yml')
  # The shell of a step, by the name of its job and its own.
  function Shell-Of([string]$job, [string]$step) {
    $text = ($flow -split "`n  ${job}:`n")[1]; $text = ($text -split "- name: $([regex]::Escape($step))`n")[1]
    $text = ($text -split "        run: \|`n")[1]; $text = [regex]::Split($text, "`n(?=      - | {2}\S)")[0]
    ($text -replace '(?m)^ {10}', '') -replace "`r", ''
  }
  # As GitHub runs a step of bash: with what the steps before left in the two files.
  function Run-Step([string]$text, [string]$in, [hashtable]$more = @{}) {
    $file = Join-Path $env:RUNNER_TEMP 'step.sh'; [IO.File]::WriteAllText($file, $text)
    $kept = @{}; Get-ChildItem env: | ForEach-Object { $kept[$_.Name] = $_.Value }
    try {
      foreach ($k in $more.Keys) { Set-Item "env:$k" $more[$k] }
      if (Test-Path $took.env) { foreach ($l in Get-Content $took.env) { $k, $v = $l -split '=', 2; Set-Item "env:$k" $v } }
      if (Test-Path $took.path) { foreach ($l in Get-Content $took.path) { $env:PATH = "$l;$env:PATH" } }
      Push-Location $in
      try { & 'C:\Program Files\Git\bin\bash.exe' --noprofile --norc -eo pipefail ($file -replace '\\', '/') } finally { Pop-Location }
    } finally {
      foreach ($k in @((Get-ChildItem env:).Name)) { if (-not $kept.ContainsKey($k)) { Remove-Item "env:$k" } }
      foreach ($k in $kept.Keys) { Set-Item "env:$k" $kept[$k] }
    }
    if ($LASTEXITCODE) { throw "the step ended with $LASTEXITCODE" }
  }
  # A machine that is new has nothing of Blood or of a developer prompt; this one had both given to it before.
  $bare = @{ VCToolsRedistDir = $null; PATH = (($env:PATH -split ';' | Where-Object { $_ -and -not (Test-Path (Join-Path $_ 'blood.exe')) }) -join ';') }
  $first = Shell-Of 'windows' 'Blood, the pinned version, and what a window is built with'
  foreach ($job in 'windows', 'windows-signed') {
    $clone = Join-Path $env:RUNNER_TEMP $job
    $took = @{ path = (Join-Path $env:RUNNER_TEMP "$job.path"); env = (Join-Path $env:RUNNER_TEMP "$job.env") }
    Step "a checkout, and Blood on it: $job" {
      git clone -q $tree $clone
      Run-Step $first (Join-Path $clone 'stand') ($bare + @{ GITHUB_WORKSPACE = $clone; GITHUB_PATH = $took.path; GITHUB_ENV = $took.env })
      Get-Content $took.path
    }
    $its = $bare + @{ GITHUB_WORKSPACE = $clone; CHANNEL = ''; GH_TOKEN = '' }
    if ($job -eq 'windows') {
      Step 'the unsigned run' { Run-Step (Shell-Of $job 'Release, not signed yet') (Join-Path $clone 'stand') ($its + @{ SIGNED = 'false' }); (Get-ChildItem (Join-Path $clone 'stand/dist') -File).Name } $root 15
      Step 'what a signed run hands on' {
        Remove-Item (Join-Path $clone 'stand/dist') -Recurse -Force
        Run-Step (Shell-Of $job 'Release, not signed yet') (Join-Path $clone 'stand') ($its + @{ SIGNED = 'true' })
        $given = Join-Path $env:RUNNER_TEMP 'given'; New-Item -ItemType Directory -Force (Join-Path $given 'Stand In') | Out-Null
        Copy-Item (Join-Path $clone 'stand/dist/Stand In/current') (Join-Path $given 'Stand In') -Recurse
      } $root 15
    } else {
      Step 'and what its other job makes of that' {
        Copy-Item (Join-Path $env:RUNNER_TEMP 'given') (Join-Path $clone 'stand/dist') -Recurse
        Run-Step (Shell-Of $job 'Sign') (Join-Path $clone 'stand') ($its + @{ MARROW_LINUX_KEY = (Get-Content -Raw $key) })
        $made = (Get-ChildItem (Join-Path $clone 'stand/dist') -File).Name; $made
        Is 'the zip, the installer, their sums and four signed feeds' $made.Count 11
        if (Test-Path (Join-Path $env:RUNNER_TEMP 'release.pem')) { throw 'the key was left there' }
      } $root 15
    }
  }
  Step 'without its key it stops' {
    $threw = try { Run-Step (Shell-Of 'windows-signed' 'Sign') (Join-Path $env:RUNNER_TEMP 'windows-signed/stand') @{ MARROW_LINUX_KEY = ''; CHANNEL = ''; GH_TOKEN = '' } | Out-Host; $false } catch { $true }
    $global:LASTEXITCODE = 0; Is 'it stopped' $threw $true
  }
  Step 'a machine without clang is given one' {
    $took = @{ path = (Join-Path $env:RUNNER_TEMP 'no.path'); env = (Join-Path $env:RUNNER_TEMP 'no.env') }
    $path = (($bare.PATH -split ';' | Where-Object { -not (Test-Path (Join-Path $_ 'clang.exe')) -and -not (Test-Path (Join-Path $_ 'cygpath.exe')) }) -join ';')
    $kept = $env:PATH
    try {
      $env:GITHUB_PATH, $gp = $took.path, $env:GITHUB_PATH; $env:GITHUB_ENV, $ge = $took.env, $env:GITHUB_ENV; $env:PATH = $path
      & "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File (Join-Path $tree '.github/install-windows.ps1') -Version $pinned
      if ($LASTEXITCODE) { throw "it ended with $LASTEXITCODE" }
    } finally { $env:PATH = $kept; $env:GITHUB_PATH = $gp; $env:GITHUB_ENV = $ge }
    $found = Get-Content $took.path; $found
    foreach ($t in 'clang.exe', 'lld-link.exe', 'cygpath.exe', 'blood.exe') { Is "$t is found" (@($found | Where-Object { Test-Path (Join-Path $_ $t) }).Count) 1 }
    & (Join-Path ($found | Where-Object { $_ -like '*llvm*' }) 'clang.exe') --version
  } $root 15
}

# What was signed on Linux, by a person's hand and by an installed copy: out/pack/<build>/out, where the job before put it.
function Sealed-Part {
  $env:HOME = Join-Path $env:RUNNER_TEMP 'stand-home'; $served = Join-Path $env:RUNNER_TEMP 'stand-served'
  New-Item -ItemType Directory -Force (Join-Path $env:HOME 'stand'), $served | Out-Null
  $of = @{}; foreach ($n in '41', '42') { $of[$n] = Join-Path $root "sealed/$n/out" }
  $setup = { param($n) (Get-ChildItem $of[$n] -Filter *.exe | Select-Object -First 1).FullName }
  $net = Start-Process node -ArgumentList (Join-Path $root 'proof/windows_host.ts'), $served, $port -PassThru -WindowStyle Hidden
  Step 'an installer made on Linux installs' {
    Answers $port
    $r = Start-Process (& $setup '41') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 0; Is 'build' (Build-Of) 41
    $l = Get-ItemProperty $list; Is 'in the list of installed apps' "$($l.DisplayName) $($l.DisplayVersion)" 'Stand In 0.1.0'
    Is 'a file whose name is not ASCII' (Test-Path (Join-Path $current 'resources/art/ü/Größe 見本.txt')) 'True'
    Is 'the shortcut' (New-Object -ComObject WScript.Shell).CreateShortcut($link).TargetPath (Join-Path $current 'stand.exe')
    $v = (Get-Item (& $setup '41')).VersionInfo; Is 'what the installer says of itself' "$($v.ProductName) $($v.ProductVersion) $($v.LegalCopyright)" 'Stand In 0.1.0 Copyright 2026 A & B'
  }
  Step 'and the app updates itself by a feed signed on Linux' {
    Serve $of['42']; Afresh; Open-App; Says '0.1.0 starts'; Do-Word 'check'; Says 'Version 0.1.1 is ready'; Do-Word 'restart'; Says '0.1.1 starts'; Is 'build' (Build-Of) 42; Settled; Quit-App
    Is 'a file whose name is not ASCII' (Test-Path (Join-Path $current 'resources/art/ü/Größe 見本.txt')) 'True'
  }
  Step 'it is removed' { Start-Process (Join-Path $place 'uninstall.exe') -ArgumentList '/S' -Wait; Until 'its folder is gone' { -not (Test-Path $place) } 30 }
  $net | Stop-Process -Force
}

# site/install.ps1 against a host of this machine: its words, with that host and a key made here in place of MarrowKit's own.
function Install-Part {
  $served = Join-Path $env:RUNNER_TEMP 'cli'; New-Item -ItemType Directory -Force $served | Out-Null
  $rsa = [Security.Cryptography.RSA]::Create(3072); $other = [Security.Cryptography.RSA]::Create(3072)
  $text = Get-Content -Raw (Join-Path $root 'site/install.ps1')
  $text = [regex]::Replace($text, "(?<=\`$files = ')[^']+", 'http://127.0.0.1:8318'); $text = [regex]::Replace($text, "(?<=\`$key = ')[^']+", $rsa.ToXmlString($false))
  $script = Join-Path $env:RUNNER_TEMP 'install.ps1'; $text | Set-Content $script -NoNewline
  # A program that says its version, as marrow does, and the list of files that names it.
  function Publish([string]$version, $by = $rsa, [string]$says = $version, [bool]$whole = $true) {
    $src = Join-Path $env:RUNNER_TEMP 'marrow.cs'; $exe = Join-Path $env:RUNNER_TEMP 'marrow-made.exe'
    "class M { static void Main() { System.Console.WriteLine(`"marrow $says`"); } }" | Set-Content $src
    & "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo "/out:$exe" $src | Out-Null
    $at = Join-Path $served $version; New-Item -ItemType Directory -Force $at | Out-Null
    $name = "marrow-$version-windows-x64.gz"
    $from = [IO.File]::OpenRead($exe); $to = [IO.File]::Create((Join-Path $at $name)); $gz = [IO.Compression.GZipStream]::new($to, [IO.Compression.CompressionMode]::Compress)
    $from.CopyTo($gz); $gz.Dispose(); $to.Dispose(); $from.Dispose()
    $file = Get-Item (Join-Path $at $name); $list = "marrow-list 1`nversion $version`nfile $((Get-FileHash $file).Hash.ToLowerInvariant()) $($file.Length) $name`n"
    if (-not $whole) { $b = [IO.File]::ReadAllBytes($file); $b[-1] = $b[-1] -bxor 1; [IO.File]::WriteAllBytes($file, $b) }
    foreach ($l in (Join-Path $served 'list.txt'), (Join-Path $at 'list.txt')) { [IO.File]::WriteAllText($l, $list) }
    [IO.File]::WriteAllBytes((Join-Path $at 'list.txt.sig'), $by.SignData([Text.Encoding]::UTF8.GetBytes($list), 'SHA256', [Security.Cryptography.RSASignaturePadding]::Pkcs1))
  }
  $bin = Join-Path $env:LOCALAPPDATA 'marrow\bin'
  # As a person runs it: by the PowerShell every Windows has.
  function Install([string[]]$more = @()) {
    $said = & "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File $script @more 2>&1 | Out-String
    $script:code = $LASTEXITCODE; $global:LASTEXITCODE = 0; $said
  }
  function Here { & (Join-Path $bin 'marrow.exe') --version }
  $net = Start-Process node -ArgumentList (Join-Path $root 'proof/windows_tree.ts'), $served, 8318 -PassThru -WindowStyle Hidden
  Step 'it installs' { Answers 8318; Publish '0.1.0'; Install; Is 'exit' $script:code 0; Is 'it says' (Here) 'marrow 0.1.0' }
  Step 'and again, a newer one in its place' { Publish '0.2.0'; Install @('-Path'); Is 'exit' $script:code 0; Is 'it says' (Here) 'marrow 0.2.0' }
  Step 'an older one is not put in its place unasked' { Publish '0.1.0'; Install; Is 'it says' (Here) 'marrow 0.2.0'; if (-not $script:code) { throw 'it said nothing was wrong' } }
  Step 'by its version it is' { Install @('-Version', '0.1.0'); Is 'it says' (Here) 'marrow 0.1.0' }
  Step 'a list that another key signed is refused' { Publish '0.3.0' $other; $s = Install; $s; Is 'it says' (Here) 'marrow 0.1.0'; if ($s -notlike '*is not signed by MarrowKit*') { throw 'for another reason' } }
  Step 'a file that is not the one listed is refused' { Publish '0.3.0' $rsa '0.3.0' $false; $s = Install; $s; Is 'it says' (Here) 'marrow 0.1.0'; if ($s -notlike '*is not the file the list names*') { throw 'for another reason' } }
  Step 'a program of another version is refused' { Publish '0.3.0' $rsa '0.9.0'; $s = Install; $s; Is 'it says' (Here) 'marrow 0.1.0' }
  $net | Stop-Process -Force
}
