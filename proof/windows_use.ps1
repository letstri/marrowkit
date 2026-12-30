# The example as a person with a screen reader, another keyboard or a denser screen has it: proof/windows.ps1 reads this file for its
# part "use". A runner only: it changes the screen's size and scale and the person's languages.
Add-Type @'
using System; using System.Runtime.InteropServices; using System.Threading;
public static class Use {
  [StructLayout(LayoutKind.Sequential)] struct Key { public uint Kind, Pad; public ushort Code, Scan; public uint How, Time; public ulong Extra, Rest; }
  [DllImport("user32.dll")] static extern uint SendInput(uint n, Key[] keys, int size);
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] static extern void mouse_event(uint how, int x, int y, int n, UIntPtr extra);
  [DllImport("user32.dll")] static extern IntPtr SendMessageW(IntPtr h, uint m, IntPtr a, IntPtr b);
  [DllImport("imm32.dll")] static extern IntPtr ImmGetDefaultIMEWnd(IntPtr h);
  [DllImport("user32.dll")] static extern int GetDisplayConfigBufferSizes(uint how, out uint paths, out uint modes);
  [DllImport("user32.dll")] static extern int QueryDisplayConfig(uint how, ref uint paths, byte[] path, ref uint modes, byte[] mode, IntPtr none);
  [DllImport("user32.dll")] static extern int DisplayConfigGetDeviceInfo(int[] ask);
  [DllImport("user32.dll")] static extern int DisplayConfigSetDeviceInfo(int[] ask);
  static void Send(ushort code, ushort scan, uint how) { Key k = new Key(); k.Kind = 1; k.Code = code; k.Scan = scan; k.How = how; SendInput(1, new Key[] { k }, 40); Thread.Sleep(25); }
  public static void Letters(string text) { foreach (char c in text) { Send(0, c, 4); Send(0, c, 6); } }
  public static void Press(params int[] codes) { foreach (int c in codes) Send((ushort)c, 0, 0); for (int i = codes.Length - 1; i >= 0; i--) Send((ushort)codes[i], 0, 2); Thread.Sleep(150); }
  public static void Click(int x, int y) { SetCursorPos(x, y); Thread.Sleep(150); mouse_event(2, 0, 0, 0, UIntPtr.Zero); Thread.Sleep(60); mouse_event(4, 0, 0, 0, UIntPtr.Zero); Thread.Sleep(400); }
  public static void Kana(IntPtr h) { IntPtr ime = ImmGetDefaultIMEWnd(h); SendMessageW(ime, 0x283, (IntPtr)6, (IntPtr)1); SendMessageW(ime, 0x283, (IntPtr)2, (IntPtr)9); Thread.Sleep(300); }
  // Windows has no documented word for a display's scale: -3 asks for it and -4 sets it, in steps from the one it recommends.
  static readonly int[] Scales = { 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500 };
  static int[] Ask(int what, int words) {
    uint p, m; GetDisplayConfigBufferSizes(2, out p, out m); byte[] path = new byte[p * 72], mode = new byte[m * 64];
    if (QueryDisplayConfig(2, ref p, path, ref m, mode, IntPtr.Zero) != 0 || p == 0) return null;
    int[] a = new int[words]; a[0] = what; a[1] = words * 4; for (int i = 0; i < 3; i++) a[2 + i] = BitConverter.ToInt32(path, i * 4); return a;
  }
  public static int Most() { int[] a = Ask(-3, 8); return a == null || DisplayConfigGetDeviceInfo(a) != 0 ? 0 : Scales[a[7] - a[5]]; }
  public static bool Scale(int percent) {
    int[] a = Ask(-3, 8); if (a == null || DisplayConfigGetDeviceInfo(a) != 0) return false;
    int[] b = Ask(-4, 6); b[5] = Array.IndexOf(Scales, percent) + a[5]; return DisplayConfigSetDeviceInfo(b) == 0;
  }
}
'@
function Parts($from, [string]$kind) {
  $c = if ($kind) { [Windows.Automation.PropertyCondition]::new([Windows.Automation.AutomationElement]::ControlTypeProperty, [Windows.Automation.ControlType]::$kind) } else { [Windows.Automation.Condition]::TrueCondition }
  $from.FindAll([Windows.Automation.TreeScope]::Descendants, $c)
}
function Named([string]$kind, [string]$name) {
  foreach ($i in 1..25) { foreach ($e in Parts $script:page $kind) { if ($e.Current.Name -eq $name) { return $e } }; Start-Sleep -Milliseconds 200 }
  throw "nothing of the kind $kind is named $name"
}
function Value-Of($e) { $e.GetCurrentPattern([Windows.Automation.ValuePattern]::Pattern).Current.Value }
function Toggled($e) { "$($e.GetCurrentPattern([Windows.Automation.TogglePattern]::Pattern).Current.ToggleState)" }
function Click-On($e) { $b = $e.Current.BoundingRectangle; [Use]::Click([int]($b.X + $b.Width / 2), [int]($b.Y + $b.Height / 2)) }
function Open-It {
  $script:it = Start-Process $script:exe -PassThru -WorkingDirectory $out; Start-Sleep 10; $script:it.Refresh()
  $script:win = $script:it.MainWindowHandle; [Use]::SetForegroundWindow($script:win) | Out-Null; Start-Sleep 1
  $script:page = [Windows.Automation.AutomationElement]::FromHandle($script:win)
}
# Shows one section alone, and gives its field with the keyboard in it.
function The-Field {
  $row = $null; foreach ($e in Parts $script:page) { if ($e.Current.Name -like 'Text field*' -and $e.Current.BoundingRectangle.X -lt $script:page.Current.BoundingRectangle.X + 200) { $row = $e; break } }
  if (-not $row) { throw 'the list has no Text field' }
  Click-On $row; $f = Named 'Edit' 'Name'; Click-On $f; $f
}

function Use-Part {
  Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms
  [Use]::SetProcessDpiAwarenessContext([IntPtr]-4) | Out-Null
  $script:exe = Join-Path $out 'everything.exe'
  Step 'build' { blood pkg fetch; blood build examples/everything -o $script:exe }
  Step 'a screen reader is told every control by its kind and name' {
    Open-It; $all = @(Parts $script:page); "$($all.Count) parts"
    $all | Group-Object { $_.Current.ControlType.ProgrammaticName } | Sort-Object Count -Descending | ForEach-Object { "{0,5} {1}" -f $_.Count, $_.Name }
    $bare = @($all | Where-Object { $_.Current.IsKeyboardFocusable -and -not $_.Current.Name }); $bare | ForEach-Object { "no name: $($_.Current.ControlType.ProgrammaticName) at $($_.Current.BoundingRectangle)" }
    if ($all.Count -lt 20) { throw 'it is told of hardly anything' }; if ($bare.Count) { throw "$($bare.Count) of what takes the keyboard have no name" }
  }
  Step 'a screen reader presses' {
    $c = Named 'CheckBox' 'Remember me'; $was = Toggled $c; $c.GetCurrentPattern([Windows.Automation.TogglePattern]::Pattern).Toggle(); Start-Sleep 1
    $is = Toggled (Named 'CheckBox' 'Remember me'); "$was, then $is"; if ($is -eq $was) { throw 'nothing came of it' }
  }
  Step 'letters no key has, and the clipboard' {
    $f = The-Field; $words = "Zo$([char]0xEB) $([char]0x898B)$([char]0x672C) $([char]::ConvertFromUtf32(0x1F980))"
    [Use]::Press(0x11, 0x41); [Use]::Letters($words); Start-Sleep 1; Is 'typed' (Value-Of $f) $words
    [Use]::Press(0x11, 0x41); [Use]::Press(0x11, 0x43); Start-Sleep 1; Is 'copied' (Get-Clipboard -Raw) $words
    Set-Clipboard "pasted $words"; [Use]::Press(0x11, 0x41); [Use]::Press(0x11, 0x56); Start-Sleep 1; Is 'pasted' (Value-Of $f) "pasted $words"
    [Use]::Press(0x11, 0x5A); Start-Sleep 1; Is 'undone' (Value-Of $f) $words; Shot (Join-Path $out 'letters.png')
  }
  $sizes = 'as it was'; foreach ($s in @(3840, 2160), @(2560, 1440), @(1920, 1080)) { try { Set-DisplayResolution -Width $s[0] -Height $s[1] -Force -ErrorAction Stop | Out-Null; Start-Sleep 3; $sizes = "$($s[0]) by $($s[1])"; break } catch { Write-Host "$($s -join ' by '): $_" } }
  $most = [Use]::Most(); Write-Host "the screen: $sizes, $most % at most"
  foreach ($scale in 125, 150, 175, 200, 100) {
    if ($scale -gt $most) { Skip "at $scale %" "this runner's screen, $sizes, goes to $most %"; continue }
    Step "at $scale %, while it is open" {
      if (-not [Use]::Scale($scale)) { throw 'the scale is not taken' }; Start-Sleep 4
      Is 'its dots an inch' ([Use]::GetDpiForWindow($script:win)) (96 * $scale / 100); Shot (Join-Path $out "scale-$scale.png")
      $f = The-Field; $r = $f.Current.BoundingRectangle; "the field: $r"; [Use]::Press(0x11, 0x41); [Use]::Letters("at $scale"); Start-Sleep 1; Is 'typed where it was pressed' (Value-Of $f) "at $scale"
    }
  }
  $script:it | Stop-Process -Force
  $got = Start-Job { Install-Language ja-JP -ErrorAction Stop | Out-String }
  if (-not (Wait-Job $got -Timeout 600)) { Stop-Job $got; Skip 'an input method: Japanese' 'the language did not come in ten minutes' }
  elseif ($got.State -ne 'Completed') { Skip 'an input method: Japanese' "the language cannot be had here: $($got.ChildJobs[0].JobStateInfo.Reason.Message)" }
  else {
    Step 'an input method: Japanese' {
      Set-WinUserLanguageList ja-JP -Force; Start-Sleep 5; Open-It; $f = The-Field; [Use]::Press(0x11, 0x41); [Use]::Press(0x2E); [Use]::Kana($script:win)
      foreach ($k in 'NIHONGO'.ToCharArray()) { [Use]::Press([int]$k) }; Start-Sleep 1; Shot (Join-Path $out 'ime-typed.png'); "while it is typed: $(Value-Of $f)"
      [Use]::Press(0x20); Start-Sleep 2; Shot (Join-Path $out 'ime-chosen.png'); [Use]::Press(0x0D); Start-Sleep 1
      Is 'typed' (Value-Of $f) "$([char]0x65E5)$([char]0x672C)$([char]0x8A9E)"; $script:it | Stop-Process -Force
    }
  }
}
