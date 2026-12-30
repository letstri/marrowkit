# What native asks of Windows, on real Windows: proof/windows.ps1 reads this file for its part "desk". The program is proof/desk.
# A runner only: it writes under the person's registry what an installer of marrow writes, and takes it away again.
Add-Type @'
using System; using System.Runtime.InteropServices; using System.Text;
public static class Desk {
  [StructLayout(LayoutKind.Sequential)] public struct Id { public uint Size; public IntPtr Window; public uint Number; public Guid Guid; }
  public struct Box { public int L, T, R, B; }
  public struct Drop { public uint Files; public int X, Y; public int NC, Wide; }
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindowW(string kind, string name);
  [DllImport("user32.dll")] public static extern bool PostMessageW(IntPtr h, uint m, IntPtr a, IntPtr b);
  [DllImport("user32.dll")] public static extern IntPtr SendMessageW(IntPtr h, uint m, IntPtr a, IntPtr b);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW")] public static extern IntPtr Style(IntPtr h, int which);
  [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint how, UIntPtr extra);
  [DllImport("shell32.dll")] static extern int Shell_NotifyIconGetRect(ref Id id, out Box r);
  [DllImport("kernel32.dll")] static extern IntPtr GlobalAlloc(uint how, UIntPtr n);
  [DllImport("kernel32.dll")] static extern IntPtr GlobalLock(IntPtr h);
  [DllImport("kernel32.dll")] static extern bool GlobalUnlock(IntPtr h);
  public static int Tray(IntPtr hub) { Id i = new Id(); i.Size = (uint)Marshal.SizeOf(i); i.Window = hub; i.Number = 1; Box r; return Shell_NotifyIconGetRect(ref i, out r); }
  public static void Keys(params byte[] keys) { foreach (byte k in keys) keybd_event(k, 0, 0, UIntPtr.Zero); System.Threading.Thread.Sleep(60); for (int i = keys.Length - 1; i >= 0; i--) keybd_event(keys[i], 0, 2, UIntPtr.Zero); }
  public static void DropOn(IntPtr h, string path, int x, int y) {
    byte[] words = Encoding.Unicode.GetBytes(path + "\0\0"); IntPtr held = GlobalAlloc(0x42, (UIntPtr)(20 + words.Length)); IntPtr at = GlobalLock(held);
    Drop d = new Drop(); d.Files = 20; d.X = x; d.Y = y; d.Wide = 1; Marshal.StructureToPtr(d, at, false); Marshal.Copy(words, 0, at + 20, words.Length); GlobalUnlock(held);
    PostMessageW(h, 0x233, held, IntPtr.Zero);
  }
}
'@
function Said { Get-Content (Join-Path $env:DESK 'said') -Raw -Encoding utf8 -ErrorAction Ignore }
function Ask([string]$word) {
  Set-Content (Join-Path $env:DESK 'word') $word -NoNewline -Encoding utf8
  Move-Item (Join-Path $env:DESK 'word') (Join-Path $env:DESK 'do') -Force
  Start-Sleep -Milliseconds 900
}
function Hears([string]$words, [int]$seconds = 15) {
  foreach ($i in 1..($seconds * 5)) { if ((Said) -like "*$words*") { "it heard: $words"; return }; Start-Sleep -Milliseconds 200 }
  Shot (Join-Path $out ('not-heard-{0}.png' -f ($words -replace '[^A-Za-z0-9]+', '-')))
  throw "not heard: $words`n$(Said)"
}
function Never([string]$words) { if ((Said) -like "*$words*") { throw "heard, and it should not be: $words`n$(Said)" } }
function Type-In([string]$keys) { Start-Sleep -Milliseconds 700; [System.Windows.Forms.SendKeys]::SendWait($keys); Start-Sleep -Milliseconds 700 }

function DeskPart {
  Add-Type -AssemblyName System.Windows.Forms
  $who = 'com.example.desk'
  $exe = Join-Path $out 'desk.exe'
  $env:DESK = Join-Path $out 'desk'; New-Item -ItemType Directory -Force $env:DESK | Out-Null
  $files = Join-Path $env:RUNNER_TEMP 'desk files'; New-Item -ItemType Directory -Force $files | Out-Null
  'one' | Set-Content (Join-Path $files 'one.txt'); 'two' | Set-Content (Join-Path $files 'zwei ü.txt')
  Step 'build' { blood pkg fetch; blood build proof/desk -o $exe }
  Step 'without an installer a notification says why it is not shown' {
    $script:app = Start-Process $exe -PassThru; Hears 'hwnd=' 40
    $script:h = [IntPtr][long]([regex]::Match((Said), 'hwnd=(\d+)').Groups[1].Value); $script:hub = [Desk]::FindWindowW("marrow $who", [NullString]::Value)
    if ($hub -eq [IntPtr]::Zero) { throw 'no hidden window' }
    Ask 'notify one'; Hears 'only an installed app can show notifications'; Shot (Join-Path $out 'desk.png')
  }
  Step 'a second copy hands over what it was opened with, and ends' {
    Ask 'minimise'; if (-not [Desk]::IsIconic($h)) { throw 'it is not minimised' }
    $two = Start-Process $exe -ArgumentList "`"$files\one.txt`"", 'desk://open/3' -PassThru -Wait
    "exit $($two.ExitCode)"; if ($two.ExitCode -ne 7) { throw 'it did not end' }
    Hears ('{0}/one.txt*desk://open/3' -f ($files -replace '\\', '/'))
    Start-Sleep 1; if ([Desk]::IsIconic($h)) { throw 'it did not come from the taskbar' }; "in front: $([Desk]::GetForegroundWindow() -eq $h)"
  }
  Step 'the tray: its icon, its menu, a press of its own' {
    Ask 'tray'; $r = [Desk]::Tray($hub); if ($r -ne 0) { throw "Windows knows no icon: $r" }; 'Windows knows the icon'
    [Desk]::PostMessageW($hub, 0x8001, [IntPtr]1, [IntPtr]0x205) | Out-Null; Start-Sleep 1; Shot (Join-Path $out 'desk-tray.png'); Type-In '{DOWN}{ENTER}'; Hears 'picked new'
    [Desk]::PostMessageW($hub, 0x8001, [IntPtr]1, [IntPtr]0x202) | Out-Null; Type-In '{DOWN}{DOWN}{DOWN}{RIGHT}{ENTER}'; Hears 'picked deep'
    Ask 'traypress'; [Desk]::PostMessageW($hub, 0x8001, [IntPtr]1, [IntPtr]0x202) | Out-Null; Hears 'tray pressed'
    Ask 'notray'; $r = [Desk]::Tray($hub); if ($r -eq 0) { throw 'the icon is there still' }; 'and it is gone'
  }
  Step 'a menu of Windows over the window' {
    Ask 'front'; Ask 'popup'; Shot (Join-Path $out 'desk-menu.png'); Type-In '{ESC}'; Hears 'menu closed'
    Ask 'popup'; Type-In '{DOWN}{DOWN}{ENTER}'; Hears 'picked checked'
  }
  Step 'panels for files' {
    Ask 'front'; Ask 'open'; Start-Sleep 2; Shot (Join-Path $out 'desk-open.png'); Type-In "$files\one.txt{ENTER}"; Hears "files $($files -replace '\\', '/')/one.txt"
    Ask 'save'; Start-Sleep 2; Type-In "$files\new{ENTER}"; Hears "files $($files -replace '\\', '/')/new.txt"
    Ask 'folder'; Start-Sleep 2; Type-In "$files{ENTER}"; Start-Sleep 1; Shot (Join-Path $out 'desk-folder.png'); Type-In '{ESC}'
  }
  Step 'a shortcut before every app, until it is given back' {
    Ask 'shortcut cmd+shift+f9'; $note = Start-Process notepad -PassThru; Start-Sleep 3
    [Desk]::Keys(0x11, 0x10, 0x78); Hears 'shortcut'; $note | Stop-Process -Force
    Ask 'noshortcut cmd+shift+f9'; $n = ([regex]::Matches((Said), 'shortcut')).Count; [Desk]::Keys(0x11, 0x10, 0x78); Start-Sleep 1
    if (([regex]::Matches((Said), 'shortcut')).Count -ne $n) { throw 'it is heard still' }; 'and then it is not heard'
  }
  Step 'files let go over the window' { [Desk]::DropOn($h, "$files\zwei ü.txt", 30, 40); Hears 'zwei ü.txt'; Hears 'x: 30.0, y: 40.0' }
  Step 'it starts with the machine, unless the person turned that off' {
    $run = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'; $off = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run'
    Ask 'login on'; Hears 'login=true'; (Get-ItemProperty $run).$who
    New-Item $off -Force -ErrorAction Ignore | Out-Null; New-ItemProperty $off -Name $who -PropertyType Binary -Value ([byte[]](3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)) -Force | Out-Null
    Ask 'nothing'; Hears 'login=false'; Ask 'login on'; Hears 'login=true'; Ask 'login off'; Hears 'login=false'
    if ((Get-ItemProperty $run).$who) { throw 'the value is there still' }
  }
  Step 'it stays above others, sleep is told, and the machine is kept awake' {
    Ask 'top on'; if (([long][Desk]::Style($h, -20) -band 8) -eq 0) { throw 'not above' }; Ask 'top off'; if ([long][Desk]::Style($h, -20) -band 8) { throw 'still above' }
    [Desk]::SendMessageW($hub, 0x218, [IntPtr]4, [IntPtr]::Zero) | Out-Null; [Desk]::SendMessageW($hub, 0x218, [IntPtr]18, [IntPtr]::Zero) | Out-Null; Hears 'Slept'; Hears 'Woke'
    Ask 'awake on'; $r = powercfg /requests | Out-String; $r; if ($r -notlike '*desk.exe*') { throw 'nothing keeps it awake' }
    Ask 'awake off'; if ((powercfg /requests | Out-String) -like '*desk.exe*') { throw 'it is kept awake still' }
  }
  Step 'a file goes to the bin' {
    'x' | Set-Content "$files\gone.txt"; Ask "trash $($files -replace '\\', '/')/gone.txt"; Start-Sleep 1; if (Test-Path "$files\gone.txt") { throw 'it is there still' }
    $bin = (New-Object -ComObject Shell.Application).Namespace(10).Items() | ForEach-Object { $_.Name }; if (-not ($bin -like 'gone*')) { throw "not in the bin: $bin" }; "in the bin: $bin"
    Ask 'browse file:///C:/Windows/notepad.exe'; Hears 'what: browse'
  }
  Step 'the button in the taskbar: a badge, progress, attention (a picture)' {
    Ask 'badge 3'; Ask 'progress on'; Start-Sleep 1; Shot (Join-Path $out 'desk-bar.png'); Ask 'attention'; Ask 'badge'; Ask 'progress'; Shot (Join-Path $out 'desk-bar-after.png')
  }
  Step 'installed, it notifies: shown, pressed, answered by a button, taken back' {
    $app = "HKCU:\Software\Classes\AppUserModelId\$who"; $kind = "HKCU:\Software\Classes\$who"
    New-Item $app -Force | Out-Null; New-ItemProperty $app -Name DisplayName -Value 'Desk' -Force | Out-Null
    New-Item "$kind\shell\open\command" -Force | Out-Null; Set-Item $kind 'URL:Desk'; New-ItemProperty $kind -Name 'URL Protocol' -Value '' -Force | Out-Null; Set-Item "$kind\shell\open\command" "`"$exe`" `"%1`""
    try {
      $seen = { powershell.exe -NoProfile -Command "[void][Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]; `$l = [Windows.UI.Notifications.ToastNotificationManager]::History.GetHistory('$who'); @(`$l | ForEach-Object { `$_ }).Count; `$l | ForEach-Object { `$_.Content.GetXml() }" | Out-String }
      Ask 'notify two'; Start-Sleep 1; Shot (Join-Path $out 'desk-note.png'); $l = & $seen; $l; if ($l -notlike '1*A &lt;title&gt; &amp; more*') { throw 'Windows has no such notification' }
      Start-Process "${who}:note/74776f"; Hears 'note pressed'; Start-Process "${who}:note/74776f/0"; Hears 'note reply'
      Ask 'takeback two'; $l = & $seen; if ($l.Trim() -ne '0') { throw "it is there still: $l" }; 'and it is taken back'
      Ask 'later four'; Ask 'later five'; Ask 'takeback five'; $l = & $seen; if ($l.Trim() -ne '0') { throw "shown too soon: $l" }; Start-Sleep 9; $l = & $seen; $l; if ($l -notlike '1*Later*') { throw 'of two to come, one taken back, not one was shown' }
      Ask 'later six'; Ask 'takeback'; Start-Sleep 9; $l = & $seen; if ($l.Trim() -ne '0') { throw "all were taken back, and there is: $l" }; 'shown when due, and all taken back'
    } finally { Remove-Item $app, $kind -Recurse -Force }
  }
  Step 'closed, it leaves nothing' {
    [Desk]::PostMessageW($h, 0x10, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null; if (-not $app.WaitForExit(15000)) { throw 'it runs still' }; "exit $($app.ExitCode)"
    if ([Desk]::FindWindowW("marrow $who", [NullString]::Value) -ne [IntPtr]::Zero) { throw 'its hidden window is there' }
  }
  if (-not $script:app.HasExited) { $script:app | Stop-Process -Force }
}
