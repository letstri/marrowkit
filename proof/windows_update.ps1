# An app that is installed, updates itself, goes back and is removed, on real Windows: proof/windows.ps1 reads this file for its
# part "update". The app is proof/stand, which has no window; its maker is a key made here. A runner only: it installs for its user.

$port = 8317
$id = 'com.example.stand-in'
$place = Join-Path $env:LOCALAPPDATA 'Programs\Stand In'
$current = Join-Path $place 'current'
$list = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\$id"
$link = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Stand In.lnk'
$up = Join-Path $env:LOCALAPPDATA "$id\update"

function Stood { Get-Content (Join-Path $env:HOME 'stand/log') -Raw -Encoding utf8 -ErrorAction Ignore }
function Do-Word([string]$word) {
  Set-Content (Join-Path $env:HOME 'stand/word') $word -NoNewline
  Move-Item (Join-Path $env:HOME 'stand/word') (Join-Path $env:HOME 'stand/do') -Force
}
# Waits for something to be so, and throws with what the app said when it is not.
function Until([string]$what, [scriptblock]$is, [int]$seconds = 60) {
  foreach ($i in 1..($seconds * 5)) { if (& $is) { "$what"; return }; Start-Sleep -Milliseconds 200 }
  throw "not: $what`nthe app said:`n$(Stood)`nin update: $((Get-ChildItem $up -ErrorAction Ignore).Name -join ', ')`nruns: $((Get-CimInstance Win32_Process -Filter "Name='stand.exe'").CommandLine -join ' | ')"
}
function Says([string]$words, [int]$seconds = 60) { Until "it says: $words" { (Stood) -like "*$words*" } $seconds }
function Build-Of { (Get-Content (Join-Path $current 'about.json') -Raw | ConvertFrom-Json).build }
function Is([string]$what, $is, $wants) { if ("$is" -ne "$wants") { throw "${what}: $is, and it should be $wants" }; "${what}: $is" }
# A host on this machine is begun and takes a while, longer on some runners, before it answers.
function Answers([int]$at) { Until "port $at answers" { $c = [Net.Sockets.TcpClient]::new(); try { $c.Connect('127.0.0.1', $at); $true } catch { $false } finally { $c.Dispose() } } }
# A step that failed may have left its app open.
function Afresh { Get-Process stand -ErrorAction Ignore | Stop-Process -Force; Remove-Item (Join-Path $env:HOME 'stand/log') -ErrorAction Ignore }
function Open-App { Start-Process (Join-Path $current 'stand.exe') -WorkingDirectory $env:HOME }
function All-Gone { Until 'all that ran is gone' { -not (Get-Process stand -ErrorAction Ignore) } 40 }
function Quit-App { Do-Word 'quit'; All-Gone }
function Serve([string]$dist) { Get-ChildItem $dist -File | Where-Object Extension -In '.zip', '.json', '.sig' | Copy-Item -Destination $served -Force }
function Settled { Until 'the trial is over and nothing of it is left' { -not (Test-Path "$up/trial") -and -not (Test-Path "$up/journal") -and -not (Test-Path "$up/new") -and -not (Test-Path "$up/away") } }

# The stand-in app in a tree of its own, and its maker's key: for a part to begin with, by a dot, since what it sets is the part's.
function Stand-Tree {
  $tree = Join-Path $env:RUNNER_TEMP 'stand-tree'
  $env:HOME = Join-Path $env:RUNNER_TEMP 'stand-home'
  $served = Join-Path $env:RUNNER_TEMP 'stand-served'
  $key = Join-Path $env:RUNNER_TEMP 'stand.pem'
  New-Item -ItemType Directory -Force $tree, (Join-Path $env:HOME 'stand'), $served | Out-Null
  foreach ($p in 'native', 'updater', 'marrow', 'boot') { Copy-Item (Join-Path $root $p) $tree -Recurse }
  Copy-Item (Join-Path $root 'proof/stand') $tree -Recurse
  $at = Join-Path $tree 'stand'
  Get-ChildItem $tree -Recurse -Filter '*_tests.blood' | Remove-Item
  "Workspace {`n    members: [`"native`", `"updater`", `"marrow`", `"boot`", `"stand`"]`n    toolchain: `"$pinned`"`n}`n" | Set-Content (Join-Path $tree 'workspace.blood') -NoNewline
  New-Item -ItemType Directory -Force (Join-Path $at 'art/ü') | Out-Null
  'a name that is not ASCII' | Set-Content (Join-Path $at 'art/ü/Größe 見本.txt')
  @"
{
  "name": "Stand In",
  "id": "$id",
  "systems": ["windows"],
  "copyright": "Copyright 2026 A & B",
  "resources": [{ "from": "art", "to": "art" }, { "from": "behaviour" }],
  "schemes": ["stand-in"],
  "documents": [{ "name": "Stand", "extensions": ["stand"], "type": "$id.stand" }],
  "updates": { "url": "http://127.0.0.1:$port/" }
}
"@ | Set-Content (Join-Path $at 'marrow.json')
  'well' | Set-Content (Join-Path $at 'behaviour') -NoNewline
  Step 'lock' { blood pkg lock } $tree
  Step 'the first release makes the key' {
    # On a machine that runs no person's marrow none is made.
    $env:CI, $ci = '', $env:CI
    try { blood run boot.main -- release --draft --build-number 40 --dist ((Join-Path $env:RUNNER_TEMP 'stand-first') -replace '\\', '/') --key ($key -replace '\\', '/') } finally { $env:CI = $ci }
    if ($LASTEXITCODE) { throw 'it was not made' }
    Get-Content marrow.json | Select-String '"key"'
  } $at 15
}

function Update {
  . Stand-Tree
  $manifest = Get-Content -Raw (Join-Path $at 'package.blood')
  # Builds one release: its number, its version, and how it behaves once it is open.
  function Release([string]$number, [string]$version, [string]$how = 'well') {
    $dist = Join-Path $env:RUNNER_TEMP "stand-$number"
    $manifest -replace 'version: "0.1.0"', "version: `"$version`"" | Set-Content (Join-Path $at 'package.blood') -NoNewline
    $how | Set-Content (Join-Path $at 'behaviour') -NoNewline
    Step "release $version, build $number, which is $how" { blood run boot.main -- build --build-number $number --dist ($dist -replace '\\', '/') --key ($key -replace '\\', '/'); Get-ChildItem $dist | ForEach-Object { '{0,9} {1}' -f $_.Length, $_.Name } } $at 15
  }
  Release '41' '0.1.0'; Release '42' '0.1.1'; Release '43' '0.1.2' 'crash'; Release '48' '0.1.2' 'fall'; Release '44' '0.1.3'
  Step 'the zip has every file by its name' {
    $from = Join-Path $env:RUNNER_TEMP 'stand-41'; $into = Join-Path $env:RUNNER_TEMP 'stand-read'
    New-Item -ItemType Directory -Force $into | Out-Null; $zip = (Get-Item "$from/*.zip").FullName
    Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($zip, $into)
    $names = { param($top) (Get-ChildItem (Join-Path $top 'Stand In') -Recurse -File -Force | ForEach-Object { $_.FullName.Substring("$top".Length) } | Sort-Object) -join "`n" }
    Is 'its files' (& $names $into) (& $names $from)
  }
  $of = @{}; foreach ($n in 41, 42, 43, 44, 48) { $of["$n"] = Join-Path $env:RUNNER_TEMP "stand-$n" }
  $feed = 'latest-windows-x64.json'
  $net = Start-Process node -ArgumentList (Join-Path $root 'proof/windows_host.ts'), $served, $port -PassThru -WindowStyle Hidden
  $setup = { param($n) (Get-ChildItem $of[$n] -Filter *.exe | Select-Object -First 1).FullName }
  $mine = Join-Path $env:APPDATA "$id\mine.txt"; New-Item -ItemType Directory -Force (Split-Path $mine) | Out-Null; 'mine' | Set-Content $mine

  Step 'the host is there, and is asked as the updater asks it' {
    Serve $of['42']; Answers $port; "it runs: $(-not $net.HasExited)"; $curl = "$env:SystemRoot\System32\curl.exe"
    $words = '-q', '--fail', '--location', '--max-redirs', '5', '--proto', '=http', '--proto-redir', '=http', '--connect-timeout', '20', '--speed-limit', '1', '--speed-time', '60', '--max-filesize', '1000000', '--output', (Join-Path $env:RUNNER_TEMP 'asked.json'), '--url', "http://127.0.0.1:$port/$feed", '--max-time', '60'
    & $curl @words; "with all of the environment: $LASTEXITCODE"
    $few = [Diagnostics.ProcessStartInfo]::new($curl); $words | ForEach-Object { $few.ArgumentList.Add($_) }; $few.UseShellExecute = $false; $few.RedirectStandardError = $true
    foreach ($n in @($few.Environment.Keys)) { if ($n -notin 'SystemRoot', 'SystemDrive', 'TEMP', 'TMP', 'USERPROFILE', 'LOCALAPPDATA', 'APPDATA') { [void]$few.Environment.Remove($n) } }
    $p = [Diagnostics.Process]::Start($few); $p.StandardError.ReadToEnd(); $p.WaitForExit(); Is 'with the updater''s' $p.ExitCode 0; $global:LASTEXITCODE = 0
  }
  Step 'it installs for the person alone' {
    $r = Start-Process (& $setup '41') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 0
    Is 'build' (Build-Of) 41
    $l = Get-ItemProperty $list; Is 'in the list of installed apps' "$($l.DisplayName) $($l.DisplayVersion)" 'Stand In 0.1.0'; "$($l.EstimatedSize) KB"
    $s = (New-Object -ComObject WScript.Shell).CreateShortcut($link); Is 'the shortcut' $s.TargetPath (Join-Path $current 'stand.exe')
    $f = (New-Object -ComObject Shell.Application).Namespace((Split-Path $link)).ParseName('Stand In.lnk'); Is 'it says which app it is' $f.ExtendedProperty('System.AppUserModel.ID') $id
    Is 'its links' (Get-ItemProperty 'HKCU:\Software\Classes\stand-in\shell\open\command').'(default)' "`"$current\stand.exe`" `"%1`""
    Is 'a file whose name is not ASCII' (Test-Path (Join-Path $current 'resources/art/ü/Größe 見本.txt')) 'True'
    Is 'the uninstaller' (Test-Path (Join-Path $place 'uninstall.exe')) 'True'
  }
  Step 'its worker, by hand' {
    $exe = Join-Path $current 'stand.exe'; $to = Join-Path $env:RUNNER_TEMP 'said.txt'
    foreach ($words in @('--start', "`"$env:SystemRoot/System32/curl.exe`"", '-q', '--silent', '--fail', '--output', "`"$env:RUNNER_TEMP/asked2.json`"", '--url', "http://127.0.0.1:$port/$feed"), @('--start', "`"$env:SystemRoot/System32/cmd.exe`"", '/d', '/c', 'ver'), @('--marrow-update', 'fetch', $PID, '""', 'asked')) {
      $p = Start-Process $exe -ArgumentList $words -RedirectStandardOutput $to -PassThru -Wait; "$($words[0..1] -join ' '): exit $($p.ExitCode): $(Get-Content $to -Raw)"
    }
    $script:words = $null; Remove-Item (Join-Path $up '*') -Recurse -Force -ErrorAction Ignore
  }
  Step 'over an app that is open it changes nothing' {
    Afresh; Open-App; Says '0.1.0 starts'
    $r = Start-Process (& $setup '42') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 2
    Is 'build' (Build-Of) 41; Quit-App
  }
  Step 'a running app updates itself' {
    Serve $of['42']; Afresh; Open-App; Says '0.1.0 starts'; Do-Word 'check'; Says 'Version 0.1.1 is ready'
    Is 'until then it is as it was' (Build-Of) 41
    Do-Word 'restart'; Says '0.1.1 starts'; Is 'build' (Build-Of) 42; Settled
    Until 'the list says so' { (Get-ItemProperty $list).DisplayVersion -eq '0.1.1' }
    Is 'nothing waits for the next sign-in' (@((Get-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\RunOnce' -ErrorAction Ignore).Property | Where-Object { $_ -like 'marrow*' }).Count) 0
    Quit-App; "in update: $((Get-ChildItem $up).Name -join ', ')"
  }
  Step 'a build that does not start well goes back by itself' {
    Serve $of['43']; Afresh; Open-App; Do-Word 'check'; Says 'Version 0.1.2 is ready'; Do-Word 'restart'; Says '0.1.2 starts'
    Until 'the one before is there again' { (Build-Of) -eq 42 }; Says 'Version 0.1.2 did not start well'; Settled
    Do-Word 'check'; Says 'did not start well here, so it is not tried again'; Quit-App
  }
  # Nobody of the old build is there to watch then: the new one does it itself, from its first line on.
  foreach ($n in '43', '48') {
    Step "taken as the app is quit, build $n ends $(if ($n -eq '43') { 'at its first line' } else { 'once its updates are open' }), and the one before is back" {
      # What failed before is forgotten, since this is the same version again.
      Afresh; Remove-Item "$up/kept" -ErrorAction Ignore
      Serve $of[$n]; Open-App; Says '0.1.1 starts'; Do-Word 'check'; Says 'Version 0.1.2 is ready'; Quit-App
      Is 'the quit takes it' (Build-Of) $n; Is 'and starts nothing' ((Stood) -like '*0.1.2 starts*') 'False'
      Start-Process (Join-Path $current 'stand.exe') -ArgumentList '--where' -Wait; Start-Sleep 3
      Is 'its program with a word is no start of the app' (Build-Of) $n; Is 'and nothing runs' (@(Get-Process stand -ErrorAction Ignore).Count) 0
      $from = Get-Date; Open-App; Says 'Version 0.1.2 did not start well, so this one is back'; "after $([int]((Get-Date) - $from).TotalSeconds) s"
      Is 'build' (Build-Of) 42; Settled; Is 'it was started once' (([regex]::Matches((Stood), '0\.1\.2 starts')).Count) 1
      Do-Word 'check'; Says 'did not start well here, so it is not tried again'; Quit-App; Is 'and it stays' (Build-Of) 42
    }
  }
  Step 'a file that is held changes nothing' {
    Serve $of['44']; Afresh; Open-App; Do-Word 'check'; Says 'Version 0.1.3 is ready'
    $hold = [IO.File]::Open((Join-Path $current 'resources/behaviour'), 'Open', 'Read', 'Read')
    try { Do-Word 'restart'; Until 'the same build is started again' { ([regex]::Matches((Stood), '0\.1\.1 starts')).Count -eq 2 }; Is 'build' (Build-Of) 42 } finally { $hold.Close() }
    Says 'Version 0.1.3 is ready'; Quit-App; Is 'let go, it is taken as the app is quit' (Build-Of) 44
    Is 'nothing was started' ((Stood) -like '*0.1.3 starts*') 'False'
    Open-App; Says '0.1.3 starts'; Settled; Quit-App; Is 'and it stays' (Build-Of) 44
    Until 'the list says so' { (Get-ItemProperty $list).DisplayVersion -eq '0.1.3' }
  }
  Step 'the maker goes back' {
    $back = Join-Path $env:RUNNER_TEMP 'stand-back'
    blood run boot.main -- rollback 44 --to "$($of['42'] -replace '\\', '/')/$feed" --from "$($of['44'] -replace '\\', '/')/$feed" --dist ($back -replace '\\', '/') --key ($key -replace '\\', '/') --build-number 44
    if ($LASTEXITCODE) { throw 'no feed' }
    Copy-Item "$back/$feed", "$back/$feed.sig" $served -Force
    Afresh; Open-App; Do-Word 'check'; Says 'Version 0.1.1 is back in place of this one'; Do-Word 'restart'; Says '0.1.1 starts'; Is 'build' (Build-Of) 42; Settled; Quit-App
  } $at
  Step 'a feed and a file that are not the maker''s are refused' {
    Serve $of['44']
    $text = [IO.File]::ReadAllText("$($of['44'])/$feed")
    # Newer than the feed of the way back, so that only its signature speaks against it.
    [IO.File]::WriteAllText("$served/$feed", ($text -replace '"date": "\d{4}', '"date": "2999'))
    Afresh; Open-App; Do-Word 'check'; Says 'is not signed by this app''s maker'; Quit-App; Is 'build' (Build-Of) 42
  }
  Step 'a copy that was changed does not update itself, and one more file is a change' {
    'x' | Set-Content (Join-Path $current 'more.dll'); Afresh; Open-App; Do-Word 'check'; Says 'This copy was changed after its maker signed it'; Quit-App
    Remove-Item (Join-Path $current 'more.dll')
  }
  Step 'a swap that was cut short is put right at the next sign-in' {
    $aside = Join-Path $up 'aside-1'; New-Item -ItemType Directory -Force $aside | Out-Null
    Copy-Item (Join-Path $current 'stand.exe'), (Join-Path $current '*.dll') $aside
    Move-Item $current (Join-Path $up 'away')
    Start-Process "$aside/stand.exe" -ArgumentList '--marrow-update', 'mend', '0', '-', 'program', "`"$($current -replace '\\', '/')`"" -Wait
    Is 'the app is back' (Build-Of) 42; Afresh; Open-App; Says '0.1.1 starts'; Start-Sleep 2; Quit-App
    Is 'the copy is swept away' (Test-Path $aside) 'False'
  }
  Step 'the installer over an older build' {
    $r = Start-Process (& $setup '44') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 0; Is 'build' (Build-Of) 44
    Is 'nothing of the old one is left' (Test-Path (Join-Path $place 'previous')) 'False'
    Is 'the list' (Get-ItemProperty $list).DisplayVersion '0.1.3'
  }
  Step 'it is removed, and what is the person''s stays' {
    Start-Process (Join-Path $place 'uninstall.exe') -ArgumentList '/S' -Wait
    Until 'its folder is gone' { -not (Test-Path $place) } 30
    foreach ($p in $list, $link, $up, 'HKCU:\Software\Classes\stand-in', "HKCU:\Software\Classes\$id.stand", "HKCU:\Software\Classes\AppUserModelId\$id") { Is $p (Test-Path $p) 'False' }
    Is 'the person''s file' (Get-Content $mine) 'mine'
  }
  # A stand-in for the company that signs: a certificate made here, which this runner is told to trust.
  $cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject 'CN=A maker for a test' -CertStoreLocation Cert:\CurrentUser\My
  $trusted = [Security.Cryptography.X509Certificates.X509Store]::new('Root', 'LocalMachine'); $trusted.Open('ReadWrite'); $trusted.Add($cert); $trusted.Close()
  $signer = Join-Path $env:RUNNER_TEMP 'a signer.ps1'
  "param(`$file)`n`$s = Set-AuthenticodeSignature -LiteralPath `$file -HashAlgorithm SHA256 -Certificate (Get-Item Cert:\CurrentUser\My\$($cert.Thumbprint))`nif (`$s.Status -ne 'Valid') { `$s.StatusMessage; exit 1 }" | Set-Content $signer
  $by = $signer -replace '\\', '/'; $ship = Join-Path $at 'marrow.json'; $plain = Get-Content -Raw $ship; $certain = $plain.Replace('"copyright"', '"windows": { "certificate": true }, "copyright"')
  foreach ($n in @(45..47) + 49) { $of["$n"] = Join-Path $env:RUNNER_TEMP "stand-$n" }
  # A build that has to be refused, by what it says, with nothing made.
  function Refused([string]$with, [string]$wants) {
    $env:MARROW_WINDOWS_SIGNER = $with; $dist = Join-Path $env:RUNNER_TEMP 'stand-refused'
    $said = (blood run boot.main -- build --build-number 48 --dist ($dist -replace '\\', '/') --key ($key -replace '\\', '/') 2>&1 | Out-String) -replace '\s+', ' '; $code = $LASTEXITCODE
    $env:MARROW_WINDOWS_SIGNER = ''; $global:LASTEXITCODE = 0; $said
    if ($code -eq 0 -or $said -notlike "*$wants*") { throw "exit $code, and it should say: $wants" }
    Is 'an installer or a feed was made' (@(Get-ChildItem $dist -File -ErrorAction Ignore | Where-Object Extension -In '.exe', '.json').Count) 0
  }
  Step 'a certificate that marrow.json does not know of is asked about' { Refused $by 'marrow.json does not say' } $at 15
  $certain | Set-Content $ship -NoNewline
  Step 'a certificate that is gone is asked about, and no unsigned release is made' { Refused '' 'MARROW_WINDOWS_SIGNER is not set' } $at 15
  $idle = Join-Path $env:RUNNER_TEMP 'idle.ps1'; 'param($file) exit 0' | Set-Content $idle
  Step 'a signer that signs nothing is refused' { Refused ($idle -replace '\\', '/') 'left no signature' } $at 15
  $past = New-SelfSignedCertificate -Type CodeSigningCert -Subject 'CN=A maker of the past' -CertStoreLocation Cert:\CurrentUser\My -NotBefore (Get-Date).AddDays(-9) -NotAfter (Get-Date).AddDays(-2)
  $late = Join-Path $env:RUNNER_TEMP 'late.ps1'; (Get-Content -Raw $signer).Replace($cert.Thumbprint, $past.Thumbprint).Replace("if (`$s.Status -ne 'Valid') { `$s.StatusMessage; exit 1 }", '') | Set-Content $late
  Step 'a certificate that has ended is refused' { Refused ($late -replace '\\', '/') 'MARROW_WINDOWS_SIGNER' } $at 15
  $env:MARROW_WINDOWS_SIGNER = $by; Release '45' '0.1.4'; Release '46' '0.1.5'; $env:MARROW_WINDOWS_SIGNER = ''
  $plain | Set-Content $ship -NoNewline; Release '47' '0.1.6'
  $plain.Replace('"name": "Stand In"', '"name": "Notes 2"') | Set-Content $ship -NoNewline; Release '49' '0.1.7'; $plain | Set-Content $ship -NoNewline
  function Whose { $s = Get-AuthenticodeSignature (Join-Path $current 'stand.exe'); if ($s.SignerCertificate) { "$($s.Status) $($s.SignerCertificate.Subject)" } else { "$($s.Status)" } }
  Step 'an unsigned copy updates to a signed one, that to the next, and to an unsigned one only when marrow.json was changed' {
    $r = Start-Process (& $setup '44') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 0; Is 'installed' (Whose) 'NotSigned'
    foreach ($to in @('45', '0.1.4', 'Valid CN=A maker for a test'), @('46', '0.1.5', 'Valid CN=A maker for a test'), @('47', '0.1.6', 'NotSigned')) {
      Serve $of[$to[0]]; Afresh; Open-App; Do-Word 'check'; Says "Version $($to[1]) is ready"; Do-Word 'restart'; Says "$($to[1]) starts"
      Is 'build' (Build-Of) $to[0]; Is 'its program' (Whose) $to[2]; Settled; Quit-App
    }
    Start-Process (Join-Path $place 'uninstall.exe') -ArgumentList '/S' -Wait; Until 'its folder is gone' { -not (Test-Path $place) } 30
  }
  Step 'an app whose maker gave it another name is the same app, where it was' {
    $r = Start-Process (& $setup '44') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 0
    Serve $of['49']; Afresh; Open-App; Says '0.1.3 starts'; Do-Word 'check'; Says 'Version 0.1.7 is ready'; Do-Word 'restart'; Says '0.1.7 starts'
    Is 'build' (Build-Of) 49; Is 'its name' (Get-Content (Join-Path $current 'about.json') -Raw | ConvertFrom-Json).name 'Notes 2'; Settled; Quit-App
    Is 'a folder of the new name' (Test-Path (Join-Path $env:LOCALAPPDATA 'Programs\Notes 2')) 'False'
    Until 'the list has the new version' { (Get-ItemProperty $list).DisplayVersion -eq '0.1.7' }
    Is 'and the name it was installed by' (Get-ItemProperty $list).DisplayName 'Stand In'; Is 'as the Start menu does' (Test-Path $link) 'True'
    Open-App; Until 'it opens again' { ([regex]::Matches((Stood), '0\.1\.7 starts')).Count -eq 2 }; Quit-App
    Start-Process (Join-Path $place 'uninstall.exe') -ArgumentList '/S' -Wait; Until 'its folder is gone' { -not (Test-Path $place) } 30
    Is 'the Start menu''s line' (Test-Path $link) 'False'
  }
  # The installer run by hand, of the app under its new name: wherever it was, there is one copy, one line, one entry, and nothing once it is removed.
  $renamed = Join-Path $env:LOCALAPPDATA 'Programs\Notes 2'; $chosen = Join-Path $env:LOCALAPPDATA 'A place of mine'; $menu = Split-Path $link; $line = Join-Path $menu 'Notes 2.lnk'
  $login = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'; $shell = New-Object -ComObject WScript.Shell
  # /D comes last and has no quotes, as NSIS wants it.
  function Put([string]$n, [string]$to = '', [int]$ends = 0) { $words = if ($to) { '/S', "/D=$to" } else { @('/S') }; $r = Start-Process (& $setup $n) -ArgumentList $words -Wait -PassThru; Is "the installer of $n$(if ($to) { " to $to" }) ends with" $r.ExitCode $ends }
  function One([string]$at, [string]$build, [string]$name) {
    $has = @($place, $renamed, $chosen | Where-Object { Test-Path "$_\current" }); Is 'the folders with the app' ($has -join ', ') $at
    Is 'build' (Get-Content "$at\current\about.json" -Raw | ConvertFrom-Json).build $build; Is 'its uninstaller' (Test-Path "$at\uninstall.exe") 'True'; Is 'the build before' (Test-Path "$at\previous") 'False'
    $lines = @(Get-ChildItem $menu -Filter *.lnk | Where-Object { $shell.CreateShortcut($_.FullName).TargetPath -like '*\stand.exe' })
    Is 'the Start menu''s lines' (($lines | ForEach-Object { "$($_.BaseName): $($shell.CreateShortcut($_.FullName).TargetPath)" }) -join ', ') "${name}: $at\current\stand.exe"
    $entries = @(Get-ChildItem (Split-Path $list) | Get-ItemProperty | Where-Object { $_.DisplayName -in 'Stand In', 'Notes 2' })
    Is 'the list''s' (($entries | ForEach-Object { "$($_.DisplayName): $($_.InstallLocation) $($_.UninstallString)" }) -join ', ') "${name}: $at `"$at\uninstall.exe`""
  }
  function Remove-It([string]$at) {
    Start-Process (Join-Path $at 'uninstall.exe') -ArgumentList '/S' -Wait
    foreach ($p in $at, $place, $renamed, $chosen, $list, $link, $line, $up, 'HKCU:\Software\Classes\stand-in', "HKCU:\Software\Classes\AppUserModelId\$id") { Until "gone: $p" { -not (Test-Path $p) } 30 }
    Is 'the person''s file' (Get-Content $mine) 'mine'
  }
  # What a step that failed left is no matter of the next one.
  function Nothing-Yet { Afresh; foreach ($p in $place, $renamed, $chosen, $list, $link, $line) { if (Test-Path $p) { Remove-Item $p -Recurse -Force } } }
  Step 'the installer under a new name goes where the app is' {
    Nothing-Yet; Put '44'; One $place 44 'Stand In'; Put '49'; One $place 49 'Notes 2'; Remove-It $place
  }
  Step 'the app was open then, so it is as it was' {
    Nothing-Yet; Put '44'; Open-App; Says '0.1.3 starts'
    Put '49' -ends 2; One $place 44 'Stand In'; Put '49' $chosen 2; One $place 44 'Stand In'; Quit-App; Remove-It $place
  }
  Step 'another folder is chosen for it, and the one before is left with what is the person''s' {
    Nothing-Yet; Put '44'; 'theirs' | Set-Content "$place\theirs.txt"; Set-ItemProperty $login $id "`"$current\stand.exe`""
    Put '49' $chosen; One $chosen 49 'Notes 2'; Is 'in the folder before' ((Get-ChildItem $place).Name -join ', ') 'theirs.txt'
    Is 'what starts at sign-in' (Get-ItemProperty $login).$id "`"$chosen\current\stand.exe`""; Remove-Item $place -Recurse
    Put '44'; One $chosen 44 'Stand In'; Remove-It $chosen; Is 'at sign-in' ((Get-Item $login).Property -contains $id) 'False'
  }
  Step 'the folder it was in is gone' {
    Nothing-Yet; Put '44' $chosen; One $chosen 44 'Stand In'; Remove-Item $chosen -Recurse -Force; Put '49'; One $renamed 49 'Notes 2'; Remove-It $renamed
  }
  Step 'the same folder said in another way, and a line of another app' {
    Nothing-Yet; Put '44'; $s = $shell.CreateShortcut($link); $s.TargetPath = "$env:SystemRoot\System32\notepad.exe"; $s.Save()
    Put '49' "$env:LOCALAPPDATA\Programs\.\Stand In"; Is 'build' (Build-Of) 49; Is 'its uninstaller' (Test-Path "$place\uninstall.exe") 'True'
    Is 'the other app''s line' $shell.CreateShortcut($link).TargetPath "$env:SystemRoot\System32\notepad.exe"; Remove-Item $link; Remove-It $place
  }
  Step 'a folder with something of the person''s by a name of ours is refused' {
    Nothing-Yet; New-Item -ItemType Directory -Force "$chosen\current" | Out-Null; 'theirs' | Set-Content "$chosen\current\theirs.txt"
    Put '49' $chosen 4; Is 'it' (Get-Content "$chosen\current\theirs.txt") 'theirs'; Is 'in the folder' ((Get-ChildItem $chosen -Recurse -File).Name -join ', ') 'theirs.txt'; Is 'an entry' (Test-Path $list) 'False'
    Remove-Item $chosen -Recurse
  }
  Step 'with a signer, the app, its installer and its uninstaller have the certificate''s signature' {
    $r = Start-Process (& $setup '45') -ArgumentList '/S' -Wait -PassThru; Is 'exit' $r.ExitCode 0
    foreach ($p in (& $setup '45'), (Join-Path $current 'stand.exe'), (Join-Path $place 'uninstall.exe')) { $s = Get-AuthenticodeSignature $p; Is $p "$($s.Status) $($s.SignerCertificate.Subject)" 'Valid CN=A maker for a test' }
    Serve $of['45']; Afresh; Open-App; Do-Word 'check'; Says 'This is the newest version'; Quit-App
    Start-Process (Join-Path $place 'uninstall.exe') -ArgumentList '/S' -Wait; Until 'its folder is gone' { -not (Test-Path $place) } 30
  }
  $net | Stop-Process -Force
  Copy-Item (& $setup '44') $out
}
