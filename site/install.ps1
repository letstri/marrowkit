# Installs marrow, the command line of MarrowKit, into %LOCALAPPDATA%\marrow\bin.
#
#   irm https://marrowkit.com/install.ps1 | iex
#   & ([scriptblock]::Create((irm https://marrowkit.com/install.ps1))) -Version 0.1.0 -Path
#
# -Version <x.y.z>  that version, not the newest (or $env:MARROW_VERSION)
# -Path             also add it to your own PATH, or for the next steps of a GitHub run
#
# It takes no administrator. It checks the file against a list signed by MarrowKit, whose public key
# is below. Everything is in one function, called last: cut off half way, this does nothing.

param([string] $Version = $env:MARROW_VERSION, [switch] $Path)

function Install-Marrow([string] $Version, [bool] $Path) {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  Set-StrictMode -Version 2
  $files = 'https://dl.marrowkit.com/cli'
  $key = '<RSAKeyValue><Modulus>t/Y2iJn3FBMkdisjqKuvERfksL8eNEW/PqmIZ1BWr+fLHohoeTlVSDzh7cwdb4F441IkNrqeHPpJaflMhQR5iUhNaa84Ru4p3z38RAmRR3x4eIDrKeA43otNxkERa6mvJeT+Kahb+AFW0n69xoZF6pPxRIc2gkp78Fllc+3TvXJ28omqbmYgK6x+pOl52KVBVbmOxvq0Nw3PpbD40IIGUIxwUQrf7bgEYSfD5MieeySDR1KR0nnAWnCAGzJrhifHVYdeWNP1P2jCtRaT+5t/viPCV+QY9U7PsawEVIT5am+UcJ4gV1ZrRRYnueHD0QT0T9TSZsuh97vI2CKUrGfxpIwbmMJVQu3NIgKhfP5GkNjDGx9W0M/cHEdo9VwMjYVnz9FXd+b+8M0LmRJqCr1obH+KjdpMyFSsVAdXkvTRyW57kZ78U/UL+grfiburFE9IFkG/1oFevb6xqkpTb6y2mD/VKkj0rEy9tIn61TdXYQ/Mc1Jhcjj+WN3pib4wxnVx</Modulus><Exponent>AQAB</Exponent></RSAKeyValue>'
  $shape = '^\d{1,6}\.\d{1,6}\.\d{1,6}$'

  if ($Version -and $Version -notmatch $shape) { throw "marrow: ""$Version"" is no version, as 0.1.0 is." }
  # Windows PowerShell begins with a TLS that servers no longer speak.
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

  $bin = Join-Path $env:LOCALAPPDATA 'marrow\bin'
  New-Item -ItemType Directory -Force -Path $bin | Out-Null
  $work = Join-Path $env:LOCALAPPDATA ('marrow\.install.' + [Guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Path $work | Out-Null
  try {
    $fetch = {
      param([string] $name, [string] $file, [long] $most)
      try {
        Invoke-WebRequest -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 600 -Uri "$files/$name" -OutFile $file
      } catch { throw "marrow: $files did not give $name whole. Nothing was changed. Run the same command again." }
      if ((Get-Item -LiteralPath $file).Length -gt $most) { throw "marrow: $files gave a $name that is too large. Nothing was changed." }
    }
    $from = if ($Version) { "$Version/" } else { '' }
    $list = Join-Path $work 'list.txt'
    $signature = Join-Path $work 'list.sig'
    & $fetch "$($from)list.txt" $list 65536
    $lines = [IO.File]::ReadAllText($list) -split "`n"
    if ($lines[0] -cne 'marrow-list 1') { throw 'marrow: The list of files is of a form this installer does not know. Nothing was changed.' }
    $listed = $lines[1] -replace '^version ', ''
    if ($listed -notmatch $shape) { throw 'marrow: The list of files names no version. Nothing was changed.' }
    if ($Version -and $Version -ne $listed) { throw "marrow: The list of files is of $listed, not of $Version. Nothing was changed." }
    # Beside the version's own list, so that a list kept a while never meets another's signature.
    & $fetch "$listed/list.txt.sig" $signature 4096
    $rsa = New-Object System.Security.Cryptography.RSACryptoServiceProvider
    $rsa.PersistKeyInCsp = $false
    $rsa.FromXmlString($key)
    $isOurs = $rsa.VerifyData([IO.File]::ReadAllBytes($list), [IO.File]::ReadAllBytes($signature),
      [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)
    if (-not $isOurs) { throw 'marrow: The list of files is not signed by MarrowKit. Nothing was changed.' }

    $place = Join-Path $bin 'marrow.exe'
    $had = if (Test-Path -LiteralPath $place) { (& $place --version) -replace '^marrow ', '' } else { '' }
    if ($had -match $shape -and [Version] $listed -lt [Version] $had) {
      if (-not $Version) { throw "marrow: marrow $had is here, newer than $listed, the one that is out. It stays." }
      Write-Host "Going back from marrow $had to $listed, as asked."
    }

    # A 32-bit PowerShell says its own processor, and the machine's beside it.
    $processor = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
    $target = switch ($processor) {
      'AMD64' { 'windows-x64' }
      'ARM64' { 'windows-arm64' }
      default { throw "marrow: There is no marrow for the processor $processor." }
    }
    $name = "marrow-$listed-$target.gz"
    $line = $lines | Where-Object { $_ -cmatch "^file [0-9a-f]{64} \d{1,10} $([regex]::Escape($name))$" } | Select-Object -First 1
    if (-not $line) { throw "marrow: marrow $listed has no file for this machine ($target)." }
    $null, $sum, $bytes, $null = $line -split ' '

    Write-Host "Fetching marrow $listed"
    $packed = Join-Path $work 'marrow.gz'
    & $fetch "$listed/$name" $packed ([long] $bytes)
    if ((Get-FileHash -LiteralPath $packed -Algorithm SHA256).Hash -ne $sum) { throw "marrow: $name is not the file the list names. Nothing was changed. Run the same command again." }
    $new = Join-Path $work 'marrow.exe'
    $source = [IO.File]::OpenRead($packed)
    $unpacked = New-Object IO.Compression.GZipStream($source, [IO.Compression.CompressionMode]::Decompress)
    $written = [IO.File]::Create($new)
    try { $unpacked.CopyTo($written) } finally { $written.Dispose(); $unpacked.Dispose(); $source.Dispose() }
    if ((& $new --version) -ne "marrow $listed") { throw "marrow: marrow $listed does not start on this machine. Nothing was changed." }

    # Windows lets a running program be renamed, not replaced.
    $old = "$place.old"
    if (Test-Path -LiteralPath $old) { Remove-Item -Force -LiteralPath $old -ErrorAction SilentlyContinue }
    if (Test-Path -LiteralPath $place) { Move-Item -Force -LiteralPath $place -Destination $old }
    try { Move-Item -LiteralPath $new -Destination $place }
    catch {
      if (Test-Path -LiteralPath $old) { Move-Item -LiteralPath $old -Destination $place }
      throw
    }
    Write-Host "Installed marrow $listed in $place"
  } finally {
    Remove-Item -Recurse -Force -LiteralPath $work -ErrorAction SilentlyContinue
  }

  if ($Path -and $env:GITHUB_PATH) {
    [IO.File]::AppendAllText($env:GITHUB_PATH, "$bin`n")
    Write-Host 'The next steps of this run have marrow in their PATH.'
  } elseif ($Path) {
    # Read as it is written: expanded, the variables in it would be lost for good.
    $environment = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
    $before = [string] $environment.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
    if (($before -split ';') -notcontains $bin) {
      $environment.SetValue('Path', ((@($before -split ';' | Where-Object { $_ }) + $bin) -join ';'), 'ExpandString')
      # Setting any variable this way tells the programs that run; the registry alone does not.
      [Environment]::SetEnvironmentVariable('MARROW_INSTALLED', $null, 'User')
    }
    $environment.Dispose()
    Write-Host 'marrow is in your PATH. Open a new terminal to have it.'
  } elseif (($env:PATH -split ';') -notcontains $bin) {
    Write-Host 'It is not in your PATH. Install again with -Path, or add this folder to it yourself:'
    Write-Host "  $bin"
  }
}

Install-Marrow $Version $Path.IsPresent
