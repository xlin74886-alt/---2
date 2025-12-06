# 安全清理项目大文件
$ErrorActionPreference = "Stop"

Write-Host "=== 清理项目大文件 ===" -ForegroundColor Green
Write-Host ""

# 1. 清理 ONNX Runtime 源码（保留 lib 和 include）
Write-Host "1. 清理 ONNX Runtime 源码..." -ForegroundColor Yellow
$onnxDir = "d:\RISC\entry\src\main\cpp\libs\onnxruntime"

# 获取所有项目（排除 lib 和 include）
$itemsToDelete = Get-ChildItem $onnxDir | Where-Object { 
    $_.Name -ne "lib" -and $_.Name -ne "include" 
}

Write-Host "   将删除以下目录/文件:" -ForegroundColor Cyan
$totalSize = 0
foreach ($item in $itemsToDelete) {
    if ($item.PSIsContainer) {
        $size = (Get-ChildItem $item.FullName -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    } else {
        $size = $item.Length
    }
    $totalSize += $size
    $sizeMB = [math]::Round($size / 1MB, 2)
    Write-Host "   - $($item.Name) ($sizeMB MB)" -ForegroundColor Gray
}

Write-Host "   总计将释放: $([math]::Round($totalSize / 1MB, 2)) MB" -ForegroundColor White
Write-Host ""

$confirm = Read-Host "   确认删除 ONNX Runtime 源码？ (y/n)"
if ($confirm -eq "y") {
    foreach ($item in $itemsToDelete) {
        Write-Host "   正在删除: $($item.Name)..." -NoNewline
        Remove-Item $item.FullName -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host " ✓" -ForegroundColor Green
    }
    Write-Host "   ✅ ONNX Runtime 源码已清理" -ForegroundColor Green
} else {
    Write-Host "   ⏭️ 跳过 ONNX Runtime 清理" -ForegroundColor Yellow
}
Write-Host ""

# 2. 删除 riscv_tools 目录
Write-Host "2. 删除 RISC-V 工具链..." -ForegroundColor Yellow
$riscvDir = "d:\RISC\riscv_tools"

if (Test-Path $riscvDir) {
    $riscvSize = (Get-ChildItem $riscvDir -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    Write-Host "   大小: $([math]::Round($riscvSize / 1MB, 2)) MB" -ForegroundColor Gray
    Write-Host ""
    
    $confirm = Read-Host "   确认删除 RISC-V 工具链？ (y/n)"
    if ($confirm -eq "y") {
        Write-Host "   正在删除..." -NoNewline
        Remove-Item $riscvDir -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host " ✓" -ForegroundColor Green
        Write-Host "   ✅ RISC-V 工具链已删除" -ForegroundColor Green
    } else {
        Write-Host "   ⏭️ 跳过 RISC-V 工具链删除" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ⚠️ 目录不存在" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "=== 清理完成 ===" -ForegroundColor Green
Write-Host ""

# 3. 显示清理后的项目大小
Write-Host "3. 项目大小统计..." -ForegroundColor Yellow
$totalSize = (Get-ChildItem 'd:\RISC' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
$totalCount = (Get-ChildItem 'd:\RISC' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object).Count
Write-Host "   当前项目总大小: $([math]::Round($totalSize / 1MB, 2)) MB" -ForegroundColor White
Write-Host "   文件总数: $totalCount" -ForegroundColor White
Write-Host ""
