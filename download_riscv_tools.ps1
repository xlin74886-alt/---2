# 下载 RISC-V 推理工具
$ErrorActionPreference = "Stop"

Write-Host "🚀 下载 RISC-V AI 推理工具..." -ForegroundColor Green
Write-Host ""

# 创建下载目录
$downloadDir = "D:\RISC\riscv_tools"
New-Item -ItemType Directory -Force -Path $downloadDir | Out-Null
Set-Location $downloadDir

Write-Host "📁 下载目录: $downloadDir" -ForegroundColor Cyan
Write-Host ""

# 方案1: 下载 Python for RISC-V (静态编译版本)
Write-Host "1️⃣ 下载 Python 3.11 for RISC-V..." -ForegroundColor Yellow

# 从 Debian RISC-V ports 下载
$pythonUrl = "https://ftp.ports.debian.org/debian-ports/pool-riscv64/main/p/python3.11/python3.11_3.11.2-6_riscv64.deb"
Write-Host "   下载自: $pythonUrl"
try {
    Invoke-WebRequest -Uri $pythonUrl -OutFile "python3.11_riscv64.deb" -TimeoutSec 300
    Write-Host "   ✅ Python 包下载成功" -ForegroundColor Green
} catch {
    Write-Host "   ⚠️ Python 下载失败，继续其他项..." -ForegroundColor Yellow
}
Write-Host ""

# 方案2: 下载预编译的 ONNX Runtime for RISC-V
Write-Host "2️⃣ 下载 ONNX Runtime for RISC-V..." -ForegroundColor Yellow

$onnxUrl = "https://github.com/zhangwm-pt/onnxruntime/releases/download/riscv_whl/onnxruntime-1.14.1-cp311-cp311-linux_riscv64.whl"
Write-Host "   下载自: $onnxUrl"
try {
    Invoke-WebRequest -Uri $onnxUrl -OutFile "onnxruntime-1.14.1-cp311-cp311-linux_riscv64.whl" -TimeoutSec 300
    Write-Host "   ✅ ONNX Runtime 下载成功" -ForegroundColor Green
} catch {
    Write-Host "   ❌ ONNX Runtime 下载失败" -ForegroundColor Red
}
Write-Host ""

# 方案3: 下载 NumPy for RISC-V
Write-Host "3️⃣ 下载 NumPy for RISC-V..." -ForegroundColor Yellow

$numpyUrl = "https://github.com/zhangwm-pt/prebuilt_whl/raw/python3.11/numpy-1.25.0-cp311-cp311-linux_riscv64.whl"
Write-Host "   下载自: $numpyUrl"
try {
    Invoke-WebRequest -Uri $numpyUrl -OutFile "numpy-1.25.0-cp311-cp311-linux_riscv64.whl" -TimeoutSec 300
    Write-Host "   ✅ NumPy 下载成功" -ForegroundColor Green
} catch {
    Write-Host "   ❌ NumPy 下载失败" -ForegroundColor Red
}
Write-Host ""

# 方案4: 下载 Pillow for RISC-V
Write-Host "4️⃣ 下载 Pillow for RISC-V..." -ForegroundColor Yellow

$pillowUrl = "https://github.com/zhangwm-pt/prebuilt_whl/raw/python3.11/Pillow-9.5.0-cp311-cp311-linux_riscv64.whl"
Write-Host "   下载自: $pillowUrl"
try {
    Invoke-WebRequest -Uri $pillowUrl -OutFile "Pillow-9.5.0-cp311-cp311-linux_riscv64.whl" -TimeoutSec 300
    Write-Host "   ✅ Pillow 下载成功" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Pillow 下载失败" -ForegroundColor Red
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "   下载完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "📋 下载的文件:" -ForegroundColor Cyan
Get-ChildItem -File | ForEach-Object {
    $sizeMB = [math]::Round($_.Length / 1MB, 2)
    Write-Host "   ✓ $($_.Name) ($sizeMB MB)" -ForegroundColor White
}
Write-Host ""

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "   1. Run deploy_real_inference.bat" -ForegroundColor White
Write-Host "   2. Transfer to board and install" -ForegroundColor White
Write-Host "   3. Start real inference server" -ForegroundColor White
Write-Host ""
