# Build APK Android untuk AR Kampus (tanpa Gradle)
$ErrorActionPreference = 'Stop'

$root = 'D:\Projek VR'
$b    = "$root\android-build"
$sdk  = 'C:\Users\hilmi\AppData\Local\Android\Sdk'
$bt   = "$sdk\build-tools\36.0.0"
$jar  = "$sdk\platforms\android-35\android.jar"
$jbr  = 'C:\Program Files\Android\Android Studio\jbr'
$javac = "$jbr\bin\javac.exe"
$keytool = "$jbr\bin\keytool.exe"
$env:JAVA_HOME = $jbr
$env:PATH = "$jbr\bin;$env:PATH"

New-Item -ItemType Directory -Force -Path "$b\src\com\hilmi\arkampus", "$b\classes", "$b\assets\www" | Out-Null

# 1. Salin aset web ke assets/www
Copy-Item "$root\index.html", "$root\app.js", "$root\sw.js", "$root\manifest.webmanifest", `
          "$root\tailwind.js", "$root\fonts.css" -Destination "$b\assets\www" -Force
Get-ChildItem "$root\font-*.woff2" | Copy-Item -Destination "$b\assets\www" -Force
Write-Host "[1/6] Aset web tersalin."

# 2. Kompilasi Java -> .class
& $javac -source 8 -target 8 -bootclasspath $jar -d "$b\classes" "$b\src\com\hilmi\arkampus\MainActivity.java"
if ($LASTEXITCODE -ne 0) { throw "javac gagal" }
Write-Host "[2/6] Java terkompilasi."

# 3. .class -> classes.dex
$classes = Get-ChildItem "$b\classes" -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& "$bt\d8.bat" --lib $jar --min-api 24 --output $b @classes
if ($LASTEXITCODE -ne 0) { throw "d8 gagal" }
if (-not (Test-Path "$b\classes.dex")) { throw "classes.dex tidak dibuat" }
Write-Host "[3/6] DEX dibuat."

# 4. Buat APK dasar (manifest biner) via aapt2
if (Test-Path "$b\app-unsigned.apk") { Remove-Item "$b\app-unsigned.apk" -Force }
& "$bt\aapt2.exe" link -o "$b\app-unsigned.apk" -I $jar --manifest "$b\AndroidManifest.xml" `
    --min-sdk-version 24 --target-sdk-version 35 --version-code 1 --version-name "1.0"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link gagal" }
Write-Host "[4/6] APK dasar dibuat."

# 5. Masukkan classes.dex + aset ke ZIP APK
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$b\app-unsigned.apk", 'Update')
function Add-FileToZip($zip, $file, $name) {
    $entry = $zip.CreateEntry($name, [System.IO.Compression.CompressionLevel]::Optimal)
    $dst = $entry.Open()
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $dst.Write($bytes, 0, $bytes.Length)
    $dst.Dispose()
}
Add-FileToZip $zip "$b\classes.dex" "classes.dex"
Get-ChildItem "$b\assets\www" -File | ForEach-Object {
    Add-FileToZip $zip $_.FullName ("assets/www/" + $_.Name)
}
$zip.Dispose()
Write-Host "[5/6] DEX & aset dimasukkan."

# 6. Zipalign + tanda tangan debug
if (Test-Path "$b\app-aligned.apk") { Remove-Item "$b\app-aligned.apk" -Force }
& "$bt\zipalign.exe" -f 4 "$b\app-unsigned.apk" "$b\app-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign gagal" }

if (-not (Test-Path "$b\debug.jks")) {
    & $keytool -genkeypair -keystore "$b\debug.jks" -storepass android -keypass android `
        -alias androiddebugkey -dname "CN=AR Kampus, OU=Dev, O=AR Kampus, L=Jakarta, ST=DKI, C=ID" `
        -validity 10000 -keyalg RSA -keysize 2048
    if ($LASTEXITCODE -ne 0) { throw "keytool gagal" }
}

$out = "$root\AR-Kampus-debug.apk"
if (Test-Path $out) { Remove-Item $out -Force }
& "$bt\apksigner.bat" sign --ks "$b\debug.jks" --ks-pass pass:android --key-pass pass:android `
    --out $out "$b\app-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner gagal" }

& "$bt\apksigner.bat" verify --print-certs $out
$item = Get-Item $out
Write-Host ""
Write-Host "SELESAI: $out ($([math]::Round($item.Length/1MB,2)) MB)"
