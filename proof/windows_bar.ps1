# The title bar an app draws, on real Windows, by the pointer: proof/windows.ps1 reads this file for its part "titlebar".
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Win {
  public struct Box { public int L, T, R, B; public override string ToString() { return L + "," + T + " " + (R - L) + "x" + (B - T); } }
  public struct At { public int X, Y; }
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out Box r);
  [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr h, out Box r);
  [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr h, ref At p);
  [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern IntPtr SendMessageW(IntPtr h, uint m, IntPtr a, IntPtr b);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint how, int x, int y, uint data, UIntPtr extra);
  public static Box Outer(IntPtr h) { Box r; GetWindowRect(h, out r); return r; }
  public static Box Inner(IntPtr h) { Box r; GetClientRect(h, out r); At p = new At(); ClientToScreen(h, ref p); r.L = p.X; r.T = p.Y; r.R += p.X; r.B += p.Y; return r; }
  public static int Under(IntPtr h, int x, int y) { return (int)SendMessageW(h, 0x84, IntPtr.Zero, (IntPtr)((y << 16) | (x & 0xFFFF))); }
}
'@
function Tell([string]$word) {
  Set-Content (Join-Path $env:BAR 'word') $word -NoNewline
  Move-Item (Join-Path $env:BAR 'word') (Join-Path $env:BAR 'do') -Force
  Start-Sleep -Milliseconds 900
}
function Now { Get-Content (Join-Path $env:BAR 'now') -Raw -ErrorAction Ignore }
function Same($what, $is, $wants) { if ("$is" -ne "$wants") { throw "${what}: $is, and it should be $wants. $(Now)" }; "$what`: $is" }
function Told([string]$words) { Start-Sleep -Milliseconds 400; $n = Now; if ($n -notlike "*$words*") { throw "not `"$words`": $n" }; "told $words" }
function Press([int]$x, [int]$y, [int]$times = 1) {
  [Win]::SetCursorPos($x, $y) | Out-Null; Start-Sleep -Milliseconds 150
  foreach ($i in 1..$times) { [Win]::mouse_event(2, 0, 0, 0, 0); Start-Sleep -Milliseconds 40; [Win]::mouse_event(4, 0, 0, 0, 0); Start-Sleep -Milliseconds 40 }
  Start-Sleep -Milliseconds 700
}
function Pull([int]$x, [int]$y, [int]$dx, [int]$dy) {
  [Win]::SetCursorPos($x, $y) | Out-Null; Start-Sleep -Milliseconds 200
  [Win]::mouse_event(2, 0, 0, 0, 0); Start-Sleep -Milliseconds 400
  foreach ($i in 1..20) { [Win]::SetCursorPos($x + [int]($dx * $i / 20), $y + [int]($dy * $i / 20)) | Out-Null; Start-Sleep -Milliseconds 25 }
  Start-Sleep -Milliseconds 300; [Win]::mouse_event(4, 0, 0, 0, 0); Start-Sleep -Milliseconds 800
}

function TitleBar {
  [Win]::SetProcessDpiAwarenessContext([IntPtr]-4) | Out-Null
  $exe = Join-Path $out 'titlebar.exe'
  $env:BAR = Join-Path $out 'bar'; New-Item -ItemType Directory -Force $env:BAR | Out-Null
  Step 'fetch' { blood pkg fetch }
  Step 'build' { blood build proof/titlebar -o $exe }
  $script:app = Start-Process $exe -ArgumentList 'own', 'dark' -PassThru
  Start-Sleep 8
  $script:h = [IntPtr][long]([regex]::Match((Now), 'hwnd=(\d+)').Groups[1].Value)
  Add-Type -AssemblyName System.Windows.Forms
  $area = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
  Tell 'front'

  Step 'own: the page has the window to its top edge, and Windows'' three buttons lie over it' {
    $o = [Win]::Outer($h)
    Same 'the page' ([Win]::Inner($h)) $o
    Same 'minimise' ([Win]::Under($h, $o.R - 115, $o.T + 15)) 8
    Same 'maximise, where the snap layouts open' ([Win]::Under($h, $o.R - 69, $o.T + 15)) 9
    Same 'close' ([Win]::Under($h, $o.R - 20, $o.T + 15)) 20
    Same 'the bar' ([Win]::Under($h, $o.L + 400, $o.T + 20)) 1
    Same 'the top edge' ([Win]::Under($h, $o.L + 400, $o.T + 2)) 12
    Same 'the corner' ([Win]::Under($h, $o.L + 2, $o.T + 2)) 13
    Shot (Join-Path $out 'own-dark.png')
  }
  Step 'own: what is on the bar is pressed' { $o = [Win]::Outer($h); Press ($o.L + 190) ($o.T + 22); Told 'presses=1' }
  Step 'own: the bar drags the window' {
    $o = [Win]::Outer($h)
    Pull ($o.L + 400) ($o.T + 20) 90 60
    $n = [Win]::Outer($h)
    Same 'it went' ("{0},{1} {2}x{3}" -f ($n.L - $o.L), ($n.T - $o.T), ($n.R - $n.L), ($n.B - $n.T)) ("90,60 {0}x{1}" -f ($o.R - $o.L), ($o.B - $o.T))
    Press ($n.L + 190) ($n.T + 22); Told 'presses=2'
  }
  Step 'own: a double press fills the screen beside the taskbar, with nothing cut off, and goes back' {
    $o = [Win]::Outer($h)
    Press ($o.L + 400) ($o.T + 20) 2
    Told 'zoomed=true'
    $i = [Win]::Inner($h)
    Same 'the page' $i ("{0},{1} {2}x{3}" -f $area.X, $area.Y, $area.Width, $area.Height)
    Same 'close, in the corner' ([Win]::Under($h, $i.R - 1, $i.T)) 20
    Shot (Join-Path $out 'own-zoomed.png')
    Press ($i.L + 500) ($i.T + 20) 2
    Told 'zoomed=false'; Same 'where it was' ([Win]::Outer($h)) $o
  }
  Step 'own: a filled one comes loose by its bar' {
    Tell 'zoom'; Told 'zoomed=true'
    $i = [Win]::Inner($h)
    Pull ($i.L + 500) ($i.T + 20) 40 120
    Told 'zoomed=false'; "$([Win]::Outer($h))"
  }
  Step 'own: the middle button fills, and puts back' {
    $o = [Win]::Outer($h); Press ($o.R - 69) ($o.T + 15); Told 'zoomed=true'
    $i = [Win]::Inner($h); Press ($i.R - 69) ($i.T + 15); Told 'zoomed=false'
  }
  Step 'own: the top edge resizes' {
    $o = [Win]::Outer($h)
    Pull ($o.L + 300) ($o.T + 2) 0 30
    $n = [Win]::Outer($h)
    Same 'its height' (($o.B - $o.T) - ($n.B - $n.T)) 30
  }
  Step 'own: pulled to the screen''s edge it takes half' {
    $o = [Win]::Outer($h)
    Pull ($o.L + 400) ($o.T + 20) (-($o.L + 400)) 100
    Start-Sleep 1; $n = [Win]::Inner($h); "$n"
    Shot (Join-Path $out 'own-half.png')
    if ([math]::Abs(($n.R - $n.L) - $area.Width / 2) -gt 20) { throw "it is $n on $area" }
    [System.Windows.Forms.SendKeys]::SendWait('{ESC}')
    Pull ($n.L + 400) ($n.T + 20) 200 60
  }
  Step 'own: over the middle button, where Windows 11 opens the snap layouts (a picture; a Windows Server opens none)' {
    $o = [Win]::Outer($h); [Win]::SetCursorPos($o.R - 72, $o.T + 14) | Out-Null; Start-Sleep -Milliseconds 100; [Win]::SetCursorPos($o.R - 69, $o.T + 15) | Out-Null
    Start-Sleep 2; Shot (Join-Path $out 'own-snap.png'); [Win]::SetCursorPos($o.L + 300, $o.T + 200) | Out-Null; Start-Sleep 1
  }
  Step 'to no buttons at all' {
    Tell 'bare'; $o = [Win]::Outer($h)
    Same 'the page' ([Win]::Inner($h)) $o
    foreach ($x in 115, 69, 20) { Same "$x from the end" ([Win]::Under($h, $o.R - $x, $o.T + 15)) 1 }
    Same 'the top edge' ([Win]::Under($h, $o.L + 400, $o.T + 2)) 12
    Shot (Join-Path $out 'bare-dark.png')
    Pull ($o.L + 400) ($o.T + 20) 30 20
    Same 'it is dragged' (([Win]::Outer($h)).L - $o.L) 30
  }
  Step 'to the system''s bar while it runs, at the same place, and back' {
    $o = [Win]::Outer($h); Tell 'system'; Start-Sleep 2
    $w = [IntPtr][long]([regex]::Match((Now), 'hwnd=(\d+)').Groups[1].Value); $n = [Win]::Outer($w)
    Told 'shown=true top=0.0 right=0.0 buttons=false'
    $edge = [Win]::Inner($w).T - $n.T; if ($edge -lt 25 -or $edge -gt 40) { throw "the page begins $edge under the top" }
    Same 'its place' "$($n.L),$($n.T)" "$($o.L),$($o.T)"; Shot (Join-Path $out 'live-system.png')
    Tell 'own'; Start-Sleep 2; $script:h = [IntPtr][long]([regex]::Match((Now), 'hwnd=(\d+)').Groups[1].Value)
    Told 'shown=false top=44.0 right=138.0 buttons=false'
    $n = [Win]::Outer($h); Same 'the page' ([Win]::Inner($h)) $n; Same 'its place' "$($n.L),$($n.T)" "$($o.L),$($o.T)"; Shot (Join-Path $out 'live-own.png')
  }
  Step 'the screen alone, and back' {
    Tell 'own'; Tell 'zoom'; Tell 'zoom'; $o = [Win]::Outer($h); Tell 'full'; Told 'full=true'; Shot (Join-Path $out 'own-full.png'); Tell 'full'; Told 'full=false'; Same 'where it was' ([Win]::Outer($h)) $o
  }
  Step 'minimised, to the front, closed' {
    Tell 'minimise'; Same 'small' ([Win]::IsIconic($h)) 'True'
    Tell 'front'; Same 'small' ([Win]::IsIconic($h)) 'False'; Same 'in front' ([Win]::GetForegroundWindow() -eq $h) 'True'
    $script:last = [Win]::Outer($h); Tell 'close'; Start-Sleep 2; $app.Refresh(); Same 'ended' $app.HasExited 'True'
  }
  Step 'opened again, it is where it was' {
    $o = $script:last; Remove-Item (Join-Path $env:BAR 'now') -ErrorAction Ignore
    $p = Start-Process $exe -ArgumentList 'own', 'dark' -PassThru; Start-Sleep 6
    $w = [IntPtr][long]([regex]::Match((Now), 'hwnd=(\d+)').Groups[1].Value); $n = [Win]::Outer($w); $p | Stop-Process -Force
    Same 'its place' "$n" "$o"
  }
  Step 'light' {
    Remove-Item (Join-Path $env:BAR 'now') -ErrorAction Ignore
    $p = Start-Process $exe -ArgumentList 'own', 'light' -PassThru; Start-Sleep 6; Shot (Join-Path $out 'own-light.png')
    $p | Stop-Process -Force
  }
  Step 'a window opened with the system''s bar' {
    foreach ($look in 'dark', 'light') {
      Remove-Item (Join-Path $env:BAR 'now') -ErrorAction Ignore
      $p = Start-Process $exe -ArgumentList 'system', $look -PassThru; Start-Sleep 6; $w = [IntPtr][long]([regex]::Match((Now), 'hwnd=(\d+)').Groups[1].Value)
      $o = [Win]::Outer($w); $bar = [Win]::Inner($w).T - $o.T; "the bar is $bar high"; if ($bar -lt 25 -or $bar -gt 40) { throw "the page begins $bar under the top" }
      Same 'the bar' ([Win]::Under($w, $o.L + 400, $o.T + 15)) 2; Shot (Join-Path $out "system-$look.png"); $p | Stop-Process -Force; Start-Sleep 1
    }
  }
  if (-not $app.HasExited) { $app | Stop-Process -Force }
}
