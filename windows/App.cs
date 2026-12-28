// ことのは島のくらし Windows版の外側。Windows に入っている WebView2 でゲームのページを開く
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Runtime.Versioning;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: TargetFramework(".NETFramework,Version=v4.7.2", FrameworkDisplayName = ".NET Framework 4.7.2")]
[assembly: AssemblyTitle("ことのは島のくらし")]
[assembly: AssemblyProduct("ことのは島のくらし")]

static class Program
{
    public const string Name = "ことのは島のくらし";
    // KOTONOHA_DATA を決めると、保存先を変えられる（動作確認用）
    public static readonly string TestDir = Environment.GetEnvironmentVariable("KOTONOHA_DATA");
    public static string SaveDir { get { return TestDir ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "KotonohaIsland"); } }
    public static string CacheDir { get { return Path.Combine(TestDir ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KotonohaIsland"), "cache"); } }
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);

    public static byte[] Resource(string name)
    {
        using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        {
            if (s == null) return null;
            using (var m = new MemoryStream()) { s.CopyTo(m); return m.ToArray(); }
        }
    }

    [STAThread]
    static void Main()
    {
        AppDomain.CurrentDomain.AssemblyResolve += (o, a) => { var b = Resource(new AssemblyName(a.Name).Name + ".dll"); return b == null ? null : Assembly.Load(b); };
        bool first;
        using (var one = new Mutex(true, @"Local\KotonohaIsland" + (TestDir == null ? "" : "Test"), out first))
        {
            if (!first)
            {   // 2つ同時に開くと記録がぶつかるので、開いているほうを前に出す
                foreach (var p in Process.GetProcessesByName(Process.GetCurrentProcess().ProcessName)) if (p.MainWindowHandle != IntPtr.Zero && p.MainWindowTitle == Name) { if (IsIconic(p.MainWindowHandle)) ShowWindow(p.MainWindowHandle, 9); SetForegroundWindow(p.MainWindowHandle); }
                return;
            }
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
            Run();
        }
    }
    static void Run() { Application.Run(new Game()); } // WebView2 の型は、AssemblyResolve を付けたあとで読み込む
}

[ComVisible(true), ClassInterface(ClassInterfaceType.AutoDual)]
public class Host
{
    readonly Game game; public Host(Game g) { game = g; }
    static string Main { get { return Path.Combine(Program.SaveDir, "save.json"); } }
    static string Read(string f) { try { var s = File.ReadAllText(f, Encoding.UTF8).Trim(); return s.StartsWith("{") && s.EndsWith("}") ? s : null; } catch (IOException) { return null; } catch (UnauthorizedAccessException) { return null; } }
    public string Load() { return Read(Main) ?? Read(Main + ".bak"); }
    public void Save(string json)
    {   // 書いている途中で電源が切れても、前の記録が残るようにする
        try
        {
            Directory.CreateDirectory(Program.SaveDir); var tmp = Main + ".tmp";
            using (var f = new FileStream(tmp, FileMode.Create, FileAccess.Write)) { var b = new UTF8Encoding(false).GetBytes(json); f.Write(b, 0, b.Length); f.Flush(true); }
            if (File.Exists(Main)) File.Replace(tmp, Main, Read(Main) == null ? null : Main + ".bak"); else File.Move(tmp, Main);
        }
        catch (Exception e) { game.SaveFailed(e.Message); }
    }
    public bool IsFull() { return game.IsFull; }
    public void Full(bool on) { game.BeginInvoke((Action)(() => game.SetFull(on))); }
    public void Quit() { game.BeginInvoke((Action)game.Close); }
}

public class Game : Form
{
    const string Origin = "https://kotonoha.example/";
    readonly WebView2 web = new WebView2(); readonly Dictionary<string, byte[]> files = new Dictionary<string, byte[]>();
    bool ready, closing, told; FormWindowState before; public bool IsFull { get; private set; }

    public Game()
    {
        Text = Program.Name; BackColor = Color.FromArgb(29, 138, 128); Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        AutoScaleMode = AutoScaleMode.Dpi; StartPosition = FormStartPosition.CenterScreen; KeyPreview = true;
        var a = Screen.PrimaryScreen.WorkingArea; Size = new Size(a.Width * 4 / 5, a.Height * 5 / 6); MinimumSize = new Size(Math.Min(720, a.Width), Math.Min(480, a.Height));
        web.Dock = DockStyle.Fill; web.DefaultBackgroundColor = BackColor; Controls.Add(web);
        Shown += async (o, e) => { try { await Start(); } catch (WebView2RuntimeNotFoundException) { NoRuntime(); } catch (Exception x) { MessageBox.Show(this, "ゲームを開けませんでした。\n\n" + x.Message, Program.Name, MessageBoxButtons.OK, MessageBoxIcon.Error); closing = true; Close(); } };
        Resize += (o, e) => { if (ready) web.Visible = WindowState != FormWindowState.Minimized; }; // しまっている間は、音と時間を止める
        Activated += (o, e) => { if (ready) web.Focus(); };
        FormClosing += OnClose;
    }

    void NoRuntime()
    {
        if (MessageBox.Show(this, "このゲームには、Microsoft の「WebView2 ランタイム」（無料）が必要です。\nダウンロードのページを開きますか？\n\n入れたあとで、もう一度ゲームを開いてください。", Program.Name, MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes) Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");
        closing = true; Close();
    }

    async Task Start()
    {
        using (var z = new ZipArchive(new MemoryStream(Program.Resource("www.zip")))) foreach (var e in z.Entries) using (var s = e.Open()) using (var m = new MemoryStream()) { s.CopyTo(m); files[e.FullName.Replace('\\', '/')] = m.ToArray(); }
        // 小さな部品だけは、ファイルとして置かないと読み込めない
        var arch = Environment.GetEnvironmentVariable("PROCESSOR_ARCHITECTURE") == "ARM64" ? "arm64" : Environment.Is64BitProcess ? "x64" : "x86"; var dll = Program.Resource("WebView2Loader." + arch + ".dll"); var dir = Path.Combine(Program.CacheDir, "loader-" + dll.Length + "-" + arch); Directory.CreateDirectory(dir);
        var path = Path.Combine(dir, "WebView2Loader.dll"); if (!File.Exists(path) || !Same(File.ReadAllBytes(path), dll)) File.WriteAllBytes(path, dll);
        File.WriteAllBytes(Path.Combine(dir, "WebView2-LICENSE.txt"), Program.Resource("WebView2-LICENSE.txt"));
        CoreWebView2Environment.SetLoaderDllFolderPath(dir);
        var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.CacheDir, "webview"), new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required"));
        await web.EnsureCoreWebView2Async(env); var c = web.CoreWebView2; var t = c.Settings;
        t.AreDevToolsEnabled = t.AreDefaultContextMenusEnabled = t.AreBrowserAcceleratorKeysEnabled = t.IsZoomControlEnabled = t.IsPinchZoomEnabled = t.IsStatusBarEnabled = t.IsSwipeNavigationEnabled = t.IsPasswordAutosaveEnabled = t.IsGeneralAutofillEnabled = false;
        c.AddWebResourceRequestedFilter(Origin + "*", CoreWebView2WebResourceContext.All);
        c.WebResourceRequested += (o, e) =>
        {
            var u = new Uri(e.Request.Uri); var p = u.AbsolutePath.TrimStart('/'); if (p == "") p = "index.html"; byte[] b;
            e.Response = files.TryGetValue(p, out b) ? env.CreateWebResourceResponse(new MemoryStream(b, false), 200, "OK", "Content-Type: " + Mime(p) + "\r\nCache-Control: no-store") : env.CreateWebResourceResponse(null, 404, "Not Found", "");
        };
        c.NavigationStarting += (o, e) => { if (!e.Uri.StartsWith(Origin)) e.Cancel = true; }; c.NewWindowRequested += (o, e) => { e.Handled = true; };
        c.ProcessFailed += (o, e) => { if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) BeginInvoke((Action)(() => c.Reload())); };
        c.AddHostObjectToScript("host", new Host(this));
        await c.AddScriptToExecuteOnDocumentCreatedAsync(Encoding.UTF8.GetString(Program.Resource("bridge.js")));
        c.Navigate(Origin + "index.html#" + (Environment.GetEnvironmentVariable("KOTONOHA_HASH") ?? "pc")); ready = true; web.Focus();
    }
    static bool Same(byte[] a, byte[] b) { if (a.Length != b.Length) return false; for (int i = 0; i < a.Length; i++) if (a[i] != b[i]) return false; return true; }
    static string Mime(string p) { return p.EndsWith(".html") ? "text/html; charset=utf-8" : p.EndsWith(".js") ? "text/javascript; charset=utf-8" : p.EndsWith(".css") ? "text/css; charset=utf-8" : "application/octet-stream"; }

    public void SetFull(bool on)
    {
        if (on == IsFull) return; IsFull = on;
        if (on) { before = WindowState; WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Maximized; }
        else { FormBorderStyle = FormBorderStyle.Sizable; WindowState = before == FormWindowState.Minimized ? FormWindowState.Normal : before; }
    }
    public void SaveFailed(string why) { if (told) return; told = true; BeginInvoke((Action)(() => MessageBox.Show(this, "記録を保存できませんでした。ディスクの空きなどを確かめてください。\n\n" + why, Program.Name, MessageBoxButtons.OK, MessageBoxIcon.Warning))); }

    async void OnClose(object o, FormClosingEventArgs e)
    {   // 閉じる前に、いまの場所まで保存する
        if (closing || !ready) return; e.Cancel = true; closing = true; Hide();
        try { await Task.WhenAny(web.CoreWebView2.ExecuteScriptAsync("window.onPauseGame&&onPauseGame()"), Task.Delay(3000)); } catch (Exception) { }
        Close();
    }
}
