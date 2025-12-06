# 完整的Python安装脚本 for Dayu800
$ErrorActionPreference = "Continue"

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Install Python 3.11 to Dayu800" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# 创建工作目录
$workDir = "D:\RISC\python_install"
New-Item -ItemType Directory -Force -Path $workDir | Out-Null
Set-Location $workDir

Write-Host "[1/7] Download Python for RISC-V..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Cyan

# 下载Python相关包
$packages = @(
    @{name="python3.11"; url="https://ftp.ports.debian.org/debian-ports/pool-riscv64/main/p/python3.11/python3.11_3.11.2-6_riscv64.deb"},
    @{name="python3.11-minimal"; url="https://ftp.ports.debian.org/debian-ports/pool-riscv64/main/p/python3.11/python3.11-minimal_3.11.2-6_riscv64.deb"},
    @{name="libpython3.11"; url="https://ftp.ports.debian.org/debian-ports/pool-riscv64/main/p/python3.11/libpython3.11_3.11.2-6_riscv64.deb"}
)

foreach ($pkg in $packages) {
    $filename = "$($pkg.name).deb"
    if (Test-Path $filename) {
        Write-Host "  Skip: $filename already exists" -ForegroundColor Gray
    } else {
        Write-Host "  Downloading: $($pkg.name)..." -ForegroundColor White
        try {
            Invoke-WebRequest -Uri $pkg.url -OutFile $filename -TimeoutSec 300
            Write-Host "  SUCCESS: $filename" -ForegroundColor Green
        } catch {
            Write-Host "  ERROR: Failed to download $filename" -ForegroundColor Red
            Write-Host "  Error: $_" -ForegroundColor Red
        }
    }
}
Write-Host ""

Write-Host "[2/7] Extract .deb packages..." -ForegroundColor Yellow

# 使用ar命令或PowerShell处理.deb文件
# .deb文件实际上是ar归档，包含data.tar.xz
foreach ($pkg in $packages) {
    $debFile = "$($pkg.name).deb"
    if (Test-Path $debFile) {
        Write-Host "  Extracting: $debFile..." -ForegroundColor White
        
        # 创建临时目录
        $tempDir = "$($pkg.name)_extracted"
        New-Item -ItemType Directory -Force -Path $tempDir | Out-Null
        
        # 使用tar命令（Windows 10+自带）
        try {
            # 先提取ar归档
            $dataFile = Join-Path $tempDir "data.tar.xz"
            
            Write-Host "    Note: Manual extraction may be needed" -ForegroundColor Cyan
            Write-Host "    You can use 7-Zip or WSL to extract .deb files" -ForegroundColor Cyan
        } catch {
            Write-Host "  WARNING: Extraction failed, continuing..." -ForegroundColor Yellow
        }
    }
}
Write-Host ""

Write-Host "[3/7] Alternative: Download pre-extracted Python..." -ForegroundColor Yellow
Write-Host "Downloading standalone Python binary..." -ForegroundColor White

# 尝试下载已编译的Python
$pythonUrl = "https://github.com/indygreg/python-build-standalone/releases/download/20230507/cpython-3.11.3+20230507-riscv64-unknown-linux-gnu-install_only.tar.gz"
$pythonTar = "python_standalone.tar.gz"

if (-not (Test-Path $pythonTar)) {
    try {
        Write-Host "  Downloading from python-build-standalone..." -ForegroundColor White
        Invoke-WebRequest -Uri $pythonUrl -OutFile $pythonTar -TimeoutSec 600
        Write-Host "  SUCCESS: Python standalone downloaded" -ForegroundColor Green
    } catch {
        Write-Host "  INFO: Standalone Python not available" -ForegroundColor Yellow
        Write-Host "  Will continue with manual method" -ForegroundColor Yellow
    }
}

if (Test-Path $pythonTar) {
    Write-Host "  Extracting Python..." -ForegroundColor White
    tar -xzf $pythonTar
    Write-Host "  SUCCESS: Python extracted" -ForegroundColor Green
}
Write-Host ""

Write-Host "[4/7] Prepare Python files for transfer..." -ForegroundColor Yellow

# 检查是否有可用的Python文件
$pythonFiles = Get-ChildItem -Recurse -Filter "python3*" -File | Where-Object {$_.Extension -eq "" -or $_.Extension -eq ".exe"}

if ($pythonFiles.Count -gt 0) {
    Write-Host "  Found Python binaries:" -ForegroundColor Green
    $pythonFiles | ForEach-Object { Write-Host "    $($_.FullName)" -ForegroundColor White }
} else {
    Write-Host "  WARNING: No Python binaries found" -ForegroundColor Yellow
    Write-Host "  Manual extraction may be needed" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "[5/7] Manual steps required:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Since automatic extraction is complex, please:" -ForegroundColor Cyan
Write-Host "  1. Install 7-Zip from: https://www.7-zip.org/" -ForegroundColor White
Write-Host "  2. Use 7-Zip to extract the .deb files" -ForegroundColor White
Write-Host "  3. Extract data.tar.xz from inside" -ForegroundColor White
Write-Host "  4. Then run: transfer_python.bat" -ForegroundColor White
Write-Host ""

Write-Host "[6/7] Creating transfer script..." -ForegroundColor Yellow

# 创建传输脚本
$transferScript = @'
@echo off
echo Transfer Python to Dayu800...

REM Create directories on board
hdc shell mkdir -p /data/local/tmp/python/bin
hdc shell mkdir -p /data/local/tmp/python/lib

REM Transfer Python binary (adjust path as needed)
echo Transferring Python binary...
hdc file send usr\bin\python3.11 /data/local/tmp/python/bin/python3

REM Transfer Python libraries (adjust path as needed)  
echo Transferring Python libraries...
hdc file send usr\lib\python3.11 /data/local/tmp/python/lib/ -r
hdc file send usr\lib\riscv64-linux-gnu\libpython3.11.so.1.0 /data/local/tmp/python/lib/

REM Set permissions
echo Setting permissions...
hdc shell chmod +x /data/local/tmp/python/bin/python3

REM Test Python
echo Testing Python...
hdc shell "export LD_LIBRARY_PATH=/data/local/tmp/python/lib && /data/local/tmp/python/bin/python3 --version"

echo.
echo Python installation complete!
echo.
echo To use Python on the board:
echo   hdc shell
echo   export LD_LIBRARY_PATH=/data/local/tmp/python/lib
echo   export PYTHONPATH=/data/local/tmp/python/lib/python3.11
echo   /data/local/tmp/python/bin/python3
echo.
pause
'@

Set-Content -Path "transfer_python.bat" -Value $transferScript
Write-Host "  Created: transfer_python.bat" -ForegroundColor Green
Write-Host ""

Write-Host "[7/7] Summary:" -ForegroundColor Yellow
Write-Host "  Downloaded files are in: $workDir" -ForegroundColor White
Write-Host "  Next steps:" -ForegroundColor White
Write-Host "    1. Extract .deb files with 7-Zip" -ForegroundColor Cyan
Write-Host "    2. Run transfer_python.bat" -ForegroundColor Cyan
Write-Host "    3. Install Python packages (.whl files)" -ForegroundColor Cyan
Write-Host "    4. Run real inference!" -ForegroundColor Cyan
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Setup Complete!" -ForegroundColor Green  
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# 检查是否可以下载7-Zip
Write-Host "Would you like to download 7-Zip installer? (Manual install required)" -ForegroundColor Yellow
$zipUrl = "https://www.7-zip.org/a/7z2301-x64.exe"
Write-Host "7-Zip download URL: $zipUrl" -ForegroundColor Cyan
Write-Host ""
