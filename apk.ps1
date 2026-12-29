# Windows 用 APK ビルド (apk.sh と同じ手順)。Android Studio と SDK build-tools が必要です。
# 使い方: npm install のあと  powershell -ExecutionPolicy Bypass -File apk.ps1
param([string]$Version = '6.5', [string]$Sdk = "$env:LOCALAPPDATA\Android\Sdk", [string]$Jdk = 'C:\Program Files\Android\Android Studio\jbr', [string]$KeyDir = 'android')
$ErrorActionPreference = 'Stop'; Set-Location $PSScriptRoot
function Test-Step($name) { if ($LASTEXITCODE -ne 0) { throw "$name failed ($LASTEXITCODE)" } }
$bt = (Get-ChildItem "$Sdk\build-tools" -Directory | Sort-Object { [version]($_.Name -replace '-.*') } | Select-Object -Last 1).FullName
$jar = (Get-ChildItem "$Sdk\platforms" -Directory | Sort-Object LastWriteTime | Select-Object -Last 1).FullName + '\android.jar'
$env:JAVA_HOME = $Jdk; $env:PATH = "$Jdk\bin;$env:PATH"
$o = 'tmp\apk'; foreach ($d in $o, 'android\assets') { if (Test-Path $d) { Remove-Item -Recurse -Force $d } }
New-Item -ItemType Directory -Force "$o\cls", 'android\assets', 'release' | Out-Null
node build.mjs android/assets; Test-Step 'build.mjs'
& "$bt\aapt.exe" package -f -M android/AndroidManifest.xml -S android/res -A android/assets -I $jar -F "$o\a.apk" -0 arsc -0 woff2 --min-sdk-version 23 --target-sdk-version 34; Test-Step 'aapt package'
$src = Get-ChildItem android\src -Recurse -Filter *.java | ForEach-Object FullName
& "$Jdk\bin\javac.exe" -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 -bootclasspath $jar -d "$o\cls" $src; Test-Step 'javac'
$cls = Get-ChildItem "$o\cls" -Recurse -Filter *.class | ForEach-Object FullName
& "$bt\d8.bat" --release --min-api 23 --lib $jar --output $o $cls; Test-Step 'd8'
Push-Location $o; try { & "$bt\aapt.exe" add -k a.apk classes.dex | Out-Null; Test-Step 'aapt add' } finally { Pop-Location }
& "$bt\zipalign.exe" -f -p 4 "$o\a.apk" "$o\b.apk"; Test-Step 'zipalign'
if (-not (Test-Path "$KeyDir\kotonoha.jks")) { throw 'android\kotonoha.jks がありません。以前のAPKに上書き更新するには同じ署名鍵が必要です。' }
if (-not (Test-Path "$KeyDir\keystore.pass")) { throw 'android\keystore.pass (署名鍵のパスワードを1行で書いたファイル) がありません。' }
$apk = "release\KotonohaIsland-$Version.apk"
& "$bt\apksigner.bat" sign --ks "$KeyDir/kotonoha.jks" --ks-pass "file:$KeyDir/keystore.pass" --min-sdk-version 23 --out $apk "$o\b.apk"; Test-Step 'apksigner'
& "$bt\apksigner.bat" verify --min-sdk-version 23 $apk; Test-Step 'verify'
& "$bt\zipalign.exe" -c 4 $apk; Test-Step 'zipalign check'; Write-Output "OK $apk $((Get-Item $apk).Length) bytes"
