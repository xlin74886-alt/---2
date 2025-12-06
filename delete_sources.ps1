# 删除 ONNX Runtime 源码（保留 lib 和 include）
Write-Host "开始删除 ONNX Runtime 源码..." -ForegroundColor Green

$onnxDir = "d:\RISC\entry\src\main\cpp\libs\onnxruntime"
$items = Get-ChildItem $onnxDir | Where-Object { $_.Name -ne "lib" -and $_.Name -ne "include" }

Write-Host "将删除 $($items.Count) 个项目..."
foreach ($item in $items) {
    Write-Host "  删除: $($item.Name)" -ForegroundColor Yellow
    Remove-Item $item.FullName -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "ONNX Runtime 源码清理完成！" -ForegroundColor Green
Write-Host ""

# 删除 RISC-V 工具链
Write-Host "删除 RISC-V 工具链..." -ForegroundColor Green
$riscvDir = "d:\RISC\riscv_tools"

if (Test-Path $riscvDir) {
    Remove-Item $riscvDir -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "RISC-V 工具链已删除！" -ForegroundColor Green
} else {
    Write-Host "RISC-V 工具链目录不存在" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "清理完成！" -ForegroundColor Green
