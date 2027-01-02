# Windows 用アプリ (.exe 1つ) のビルド。Windows に入っている C# コンパイラーと Node.js だけで作れます。
# 使い方: npm install のあと  powershell -ExecutionPolicy Bypass -File win.ps1
param([string]$Version = '6.7')
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'; Set-Location $PSScriptRoot; [Environment]::CurrentDirectory = $PSScriptRoot
function Test-Step($name) { if ($LASTEXITCODE -ne 0) { throw "$name failed ($LASTEXITCODE)" } }
# Microsoft の WebView2 の部品。中身が変わっていないことを確かめてから使う
$wv = '1.0.4443.33'; $sha = 'A570CB0767DB31C525040C4F889AA32CEDBD71FF92D5FC2E0E98B85F9530D44B'; $sdk = "tmp\webview2-$wv"
if (-not (Test-Path "$sdk\ok")) {
  New-Item -ItemType Directory -Force $sdk | Out-Null
  Invoke-WebRequest -UseBasicParsing "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$wv/microsoft.web.webview2.$wv.nupkg" -OutFile "$sdk\sdk.zip"
  if ((Get-FileHash "$sdk\sdk.zip" -Algorithm SHA256).Hash -ne $sha) { throw 'WebView2 のファイルが、想定したものとちがいます。' }
  Expand-Archive "$sdk\sdk.zip" "$sdk\pkg" -Force; New-Item -ItemType File "$sdk\ok" | Out-Null
}
$o = 'tmp\win'; if (Test-Path $o) { Remove-Item -Recurse -Force $o }; New-Item -ItemType Directory -Force "$o\www", 'release' | Out-Null
node build.mjs "$o/www"; Test-Step 'build.mjs'; node windows/pack.mjs "$o/www" $o; Test-Step 'pack.mjs'
[IO.File]::WriteAllText("$PSScriptRoot\$o\Version.cs", "[assembly: System.Reflection.AssemblyVersion(`"$Version.0.0`")] [assembly: System.Reflection.AssemblyFileVersion(`"$Version.0.0`")]")
$lib = "$sdk\pkg\lib\net462"; $rt = "$sdk\pkg\runtimes"; $exe = "release\KotonohaIsland-$Version-windows.exe"
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:anycpu /optimize+ /codepage:65001 "/out:$exe" "/win32icon:$o\app.ico" /win32manifest:windows\app.manifest `
  "/r:$lib\Microsoft.Web.WebView2.Core.dll" "/r:$lib\Microsoft.Web.WebView2.WinForms.dll" /r:System.IO.Compression.dll "/r:$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\WPF\System.Speech.dll" `
  "/res:$o\www.zip,www.zip" "/res:windows\bridge.js,bridge.js" "/res:windows\WebView2-LICENSE.txt,WebView2-LICENSE.txt" `
  "/res:$lib\Microsoft.Web.WebView2.Core.dll,Microsoft.Web.WebView2.Core.dll" "/res:$lib\Microsoft.Web.WebView2.WinForms.dll,Microsoft.Web.WebView2.WinForms.dll" `
  "/res:$rt\win-x64\native\WebView2Loader.dll,WebView2Loader.x64.dll" "/res:$rt\win-x86\native\WebView2Loader.dll,WebView2Loader.x86.dll" "/res:$rt\win-arm64\native\WebView2Loader.dll,WebView2Loader.arm64.dll" windows\App.cs "$o\Version.cs"; Test-Step 'csc'
Write-Output "OK $exe $((Get-Item $exe).Length) bytes"
