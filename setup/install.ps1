# Video Studio Pro - first-run setup. The desktop app (desktop/main.cjs) runs it in its setup window with
# VIDEOSTUDIO_HOME set; it prints @@STEP n lines for the progress bar. Safe to run again: finished steps are skipped.
# The heavy parts (runtime: Node.js, ffmpeg, Git Bash, Python, Claude Code; data: settings, jobs, videos, Whisper
# model; work: the engine and the stories) live in ONE shared folder outside the program folder, so a new version of
# the program reuses them and nothing is downloaded twice:
#   %LOCALAPPDATA%\VideoStudio    (or C:\VideoStudioData when that path has spaces or non-English letters,
#                                   or the folder in the VIDEOSTUDIO_HOME environment variable)
# The program folder only gets home.txt, which tells BASLAT.bat where that shared folder is.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Split-Path -Parent $PSScriptRoot
function Plain($p) { return ($p -and $p -notmatch '[^\x21-\x7E\\:]') }
if ($env:VIDEOSTUDIO_HOME) { $vhome = $env:VIDEOSTUDIO_HOME }
elseif (Plain (Join-Path $env:LOCALAPPDATA 'VideoStudio')) { $vhome = Join-Path $env:LOCALAPPDATA 'VideoStudio' }
else { $vhome = Join-Path $env:SystemDrive 'VideoStudioData' }
$rt   = Join-Path $vhome 'runtime'
$data = Join-Path $vhome 'data'
$work = Join-Path $vhome 'work'
$tmp  = Join-Path $rt '_download'

function Step($n, $text) { Write-Host ""; Write-Host "@@STEP $n $text"; Write-Host "[$n/9] $text" -ForegroundColor Yellow }
function Ok($text) { Write-Host "   OK  $text" -ForegroundColor Green }
function Get-File($url, $out) {
  Write-Host "   yuklenir: $url"
  for ($i = 1; $i -le 3; $i++) {
    try { Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing -Headers @{ 'User-Agent' = 'VideoStudio' }; return }
    catch { if ($i -eq 3) { throw } ; Start-Sleep -Seconds 3 }
  }
}

Write-Host "Video Studio qurasdirilir" -ForegroundColor Cyan
Write-Host "   proqram:          $root"
Write-Host "   umumi qovluq:     $vhome"

# 0. Reuse what an older version installed inside its own folder (runtime\, data\, work\ next to its BASLAT.bat)
if (-not (Test-Path (Join-Path $rt 'node\node.exe'))) {
  # look next to this folder and on the drive root, two levels deep (e.g. D:\YumurtaStudio\YumurtaStudio)
  $bases = @((Split-Path -Parent $root), ((Split-Path -Qualifier $root) + '\')) | Select-Object -Unique
  $cands = @($root)
  foreach ($b in $bases) {
    $lvl1 = @(Get-ChildItem -Path $b -Directory -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
    $cands += $lvl1
    $cands += @($lvl1 | ForEach-Object { Get-ChildItem -Path $_ -Directory -ErrorAction SilentlyContinue } | ForEach-Object { $_.FullName })
  }
  $old = $cands | Where-Object { Test-Path (Join-Path $_ 'runtime\node\node.exe') } | Select-Object -First 1
  if ($old) {
    Write-Host ""; Write-Host "Kohne versiyanin yukledikleri tapildi: $old" -ForegroundColor Yellow
    Write-Host "   umumi qovluga kocurulur (yeniden yuklenmeyecek)..."
    New-Item -ItemType Directory -Force -Path $vhome | Out-Null
    foreach ($d in 'runtime', 'data', 'work') {
      $src = Join-Path $old $d; $dst = Join-Path $vhome $d
      if ((Test-Path $src) -and -not (Test-Path $dst)) {
        try { Move-Item -Path $src -Destination $dst } catch { Copy-Item -Recurse -Force $src $dst }
        Ok "$d kocuruldu"
      }
    }
  }
}
New-Item -ItemType Directory -Force -Path $rt, $tmp, $data, $work | Out-Null
# the desktop app passes VIDEOSTUDIO_HOME itself; home.txt is only for the old BASLAT.bat layout
if (-not $env:VIDEOSTUDIO_APP) { Set-Content -Path (Join-Path $root 'home.txt') -Value $vhome -Encoding ASCII }

# 1. Node.js (portable)
Step 1 'Node.js'
$nodeDir = Join-Path $rt 'node'
if (-not (Test-Path (Join-Path $nodeDir 'node.exe'))) {
  $idx = Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json' -UseBasicParsing
  $v = ($idx | Where-Object { $_.lts -and $_.files -contains 'win-x64-zip' -and [int]($_.version.TrimStart('v').Split('.')[0]) -ge 20 } | Select-Object -First 1).version
  $zip = Join-Path $tmp 'node.zip'
  Get-File "https://nodejs.org/dist/$v/node-$v-win-x64.zip" $zip
  Expand-Archive -Path $zip -DestinationPath $tmp -Force
  Move-Item (Join-Path $tmp "node-$v-win-x64") $nodeDir
}
Ok (& (Join-Path $nodeDir 'node.exe') --version)

# 2. ffmpeg
Step 2 'ffmpeg'
$ffDir = Join-Path $rt 'ffmpeg'
if (-not (Test-Path (Join-Path $ffDir 'bin\ffmpeg.exe'))) {
  $zip = Join-Path $tmp 'ffmpeg.zip'
  Get-File 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip' $zip
  Expand-Archive -Path $zip -DestinationPath (Join-Path $tmp 'ff') -Force
  $inner = Get-ChildItem (Join-Path $tmp 'ff') -Directory | Select-Object -First 1
  Move-Item $inner.FullName $ffDir
}
Ok 'ffmpeg'

# 3. Git for Windows (portable) - Claude uses its bash
Step 3 'Git Bash (portable)'
$gitDir = Join-Path $rt 'git'
if (-not (Test-Path (Join-Path $gitDir 'bin\bash.exe'))) {
  # a fixed version first (no GitHub API call, so no API rate limit); the API is only a fallback
  $exe = Join-Path $tmp 'PortableGit.7z.exe'
  try {
    Get-File 'https://github.com/git-for-windows/git/releases/download/v2.51.0.windows.1/PortableGit-2.51.0-64-bit.7z.exe' $exe
  } catch {
    $rel = Invoke-RestMethod -Uri 'https://api.github.com/repos/git-for-windows/git/releases/latest' -UseBasicParsing -Headers @{ 'User-Agent' = 'VideoStudio' }
    $asset = $rel.assets | Where-Object { $_.name -match '^PortableGit-.*-64-bit\.7z\.exe$' } | Select-Object -First 1
    Get-File $asset.browser_download_url $exe
  }
  Start-Process -FilePath $exe -ArgumentList "-o`"$gitDir`"", '-y' -Wait -NoNewWindow
}
Ok 'bash'

# 4. Python (via uv, kept inside runtime\)
Step 4 'Python + faster-whisper'
$uvDir = Join-Path $rt 'uv'
$env:UV_PYTHON_INSTALL_DIR = Join-Path $rt 'uvpython'
$env:UV_CACHE_DIR = Join-Path $rt 'uvcache'
if (-not (Test-Path (Join-Path $uvDir 'uv.exe'))) {
  $zip = Join-Path $tmp 'uv.zip'
  Get-File 'https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip' $zip
  Expand-Archive -Path $zip -DestinationPath $uvDir -Force
}
$uv = Join-Path $uvDir 'uv.exe'
$py = Join-Path $rt 'py\Scripts\python.exe'
if (-not (Test-Path $py)) { & $uv venv (Join-Path $rt 'py') --python 3.12 --seed ; if ($LASTEXITCODE) { throw 'uv venv' } }
$ErrorActionPreference = 'Continue'; & $py -c "import numpy, faster_whisper, PIL, cv2" 2>$null; $pyok = $LASTEXITCODE; $ErrorActionPreference = 'Stop'
# numpy + faster-whisper: voice and measurements; pillow, opencv: master-animated-shorts (contact sheets, head tracker)
if ($pyok) { & $uv pip install --python $py numpy faster-whisper pillow opencv-python-headless; if ($LASTEXITCODE) { throw 'pip install' } }
Ok (& $py --version)

# PATH for the remaining steps
$env:PATH = @((Join-Path $nodeDir ''), (Join-Path $rt 'py\Scripts'), (Join-Path $ffDir 'bin'), (Join-Path $gitDir 'cmd'), $env:PATH) -join ';'
$npm = Join-Path $nodeDir 'npm.cmd'

# 5. Claude Code - the official CLI, installed as Anthropic publishes it (sign-in with a Claude account or an API key)
Step 5 'Claude Code (resmi)'
$cc = Join-Path $rt 'claude'
$claudeExe = Join-Path $cc 'node_modules\@anthropic-ai\claude-code\bin\claude.exe'
if (-not (Test-Path $claudeExe)) {
  New-Item -ItemType Directory -Force -Path $cc | Out-Null
  & $npm install --prefix $cc --no-audit --no-fund '@anthropic-ai/claude-code@latest'
  if ($LASTEXITCODE) { throw 'npm install (claude-code)' }
  if (-not (Test-Path $claudeExe)) { throw 'claude.exe tapilmadi' }
}
Ok (& $claudeExe --version)

# 6. Working copy of the skill (the original in skill\ is never touched) + video engine packages
Step 6 'Video muherriki paketleri'
$ys = Join-Path $work 'ys'
if (-not (Test-Path (Join-Path $ys 'SKILL.md'))) { Copy-Item -Recurse -Force (Join-Path $root 'skill\yumurta-stili') $ys }
if (-not (Test-Path (Join-Path $ys 'engine\node_modules\puppeteer-core'))) {
  Push-Location (Join-Path $ys 'engine'); & $npm install --omit=dev --no-audit --no-fund; $c = $LASTEXITCODE; Pop-Location
  if ($c) { throw 'npm install (engine)' }
}
Ok 'engine'
# siluet-stili engine (16:9 silhouette style): puppeteer-core + three, same as ys
$si = Join-Path $work 'si'
if (Test-Path (Join-Path $root 'skill\siluet-stili')) {
  if (-not (Test-Path (Join-Path $si 'SKILL.md'))) { Copy-Item -Recurse -Force (Join-Path $root 'skill\siluet-stili') $si }
  if (-not (Test-Path (Join-Path $si 'engine\node_modules\puppeteer-core'))) {
    Push-Location (Join-Path $si 'engine'); & $npm install --omit=dev --no-audit --no-fund; $c = $LASTEXITCODE; Pop-Location
    if ($c) { throw 'npm install (siluet engine)' }
  }
  Ok 'siluet engine'
}

# 7. Folder of the master-animated-shorts style: one set of packages (Remotion, three.js) for every short + Remotion's browser
Step 7 'Kartun stili (Remotion) paketleri'
$ma = Join-Path $work 'ma'
New-Item -ItemType Directory -Force -Path $ma | Out-Null
Copy-Item -Recurse -Force (Join-Path $root 'app\cartoon\*') $ma
Push-Location $ma
try {
  if (-not (Test-Path (Join-Path $ma 'node_modules\@remotion\cli\remotion-cli.js'))) {
    & $npm ci --no-audit --no-fund; if ($LASTEXITCODE) { throw 'npm ci (master-animated-shorts)' }
  }
  if (-not (Test-Path (Join-Path $ma 'node_modules\.remotion\chrome-headless-shell'))) {
    & (Join-Path $nodeDir 'node.exe') node_modules\@remotion\cli\remotion-cli.js browser ensure; if ($LASTEXITCODE) { throw 'remotion browser ensure' }
  }
} finally { Pop-Location }
Ok 'master-animated-shorts'
# C++ compiler of the cartoon-shorts-hdr style (LLVM-MinGW, portable, 190 MB; the parts for other processors stay out)
$llvm = Join-Path $rt 'llvm'
if (-not (Test-Path (Join-Path $llvm 'bin\x86_64-w64-mingw32-clang++.exe'))) {
  $zip = Join-Path $tmp 'llvm.zip'; $part = Join-Path $tmp 'llvm'
  Get-File 'https://github.com/mstorsjo/llvm-mingw/releases/download/20261215/llvm-mingw-20261215-ucrt-x86_64.zip' $zip
  if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne '3A8A99A53BA23F48E8F9C41214E3170A97AEB1B0B7D9DD2EB4E2C514669A2797') { throw 'llvm-mingw: yuklenen fayl zedelidir' }
  if (Test-Path $part) { Remove-Item -Recurse -Force $part }
  New-Item -ItemType Directory -Force -Path $part | Out-Null
  $skip = '*/aarch64*', '*/armv7*', '*/i686*', '*/arm64ec*', '*/python', '*/busybox', '*/bin/*lldb*', '*/bin/clang-tidy.exe', '*/bin/clangd.exe', '*/lib/linux', '*asan*' | ForEach-Object { '--exclude', $_ }
  & (Join-Path $env:SystemRoot 'System32\tar.exe') -xf $zip -C $part --strip-components 1 @skip
  if ($LASTEXITCODE) { throw 'llvm-mingw' }
  if (Test-Path $llvm) { Remove-Item -Recurse -Force $llvm }
  Move-Item $part $llvm
}
Ok 'C++ kompilyator'

# 8. Whisper model (local, ~240 MB) with the skill's own setup script, run in Git Bash
Step 8 'Whisper modeli'
$env:YS_WHISPER = Join-Path $data 'whisper\small'
if (-not (Test-Path (Join-Path $env:YS_WHISPER 'model.bin'))) {
  $env:PATH = (Join-Path $gitDir 'usr\bin') + ';' + (Join-Path $gitDir 'bin') + ';' + $env:PATH
  $wsl = $env:YS_WHISPER -replace '\\','/'
  & (Join-Path $gitDir 'bin\bash.exe') -c "cd '$($ys -replace '\\','/')' && YS_WHISPER='$wsl' bash tools/whisper_kur.sh"
  if (-not (Test-Path (Join-Path $env:YS_WHISPER 'model.bin'))) { throw 'whisper' }
}
Ok 'whisper'

# 9. Browser check + desktop shortcut
Step 9 'Brauzer ve qisayol'
$browsers = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
              "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
              "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
$found = $browsers | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if ($found) { Ok "render brauzeri: $found" } else { Write-Host '   Chrome ve ya Edge tapilmadi. Google Chrome qurasdirin.' -ForegroundColor Magenta }
if (-not $env:VIDEOSTUDIO_APP) { try {
  $ws = New-Object -ComObject WScript.Shell
  $lnk = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Video Studio.lnk'))
  $lnk.TargetPath = Join-Path $root 'BASLAT.bat'; $lnk.WorkingDirectory = $root; $lnk.Save()
  Ok 'masaustunde "Video Studio" qisayolu (bu versiyaya yonelir)'
} catch { Write-Host '   qisayol yaradilmadi (vacib deyil)' } }

Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
Write-Host ""
Write-Host "@@DONE"
Write-Host "Hazirdir." -ForegroundColor Cyan
