# 分析项目大小

Write-Host "=== 项目大小分析 ===" -ForegroundColor Green

# 1. ONNX Runtime 源码
$onnxSize = (Get-ChildItem 'd:\RISC\entry\src\main\cpp\libs\onnxruntime' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
$onnxCount = (Get-ChildItem 'd:\RISC\entry\src\main\cpp\libs\onnxruntime' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object).Count
Write-Host "`n1. ONNX Runtime 源码目录:"
Write-Host "   大小: $([math]::Round($onnxSize / 1MB, 2)) MB"
Write-Host "   文件数: $onnxCount"

# 2. 可执行文件
$exeFiles = Get-ChildItem 'd:\RISC' -File | Where-Object {$_.Extension -eq '.exe' -or $_.Name -like 'bird_server*' -or $_.Name -like 'board_server*' -or $_.Name -like 'inference_*'}
$exeSize = ($exeFiles | Measure-Object -Property Length -Sum).Sum
Write-Host "`n2. 根目录可执行文件:"
foreach ($file in $exeFiles) {
    Write-Host "   $($file.Name): $([math]::Round($file.Length / 1MB, 2)) MB"
}
Write-Host "   总计: $([math]::Round($exeSize / 1MB, 2)) MB"

# 3. rawfile 目录（包含 WASM 文件）
$rawfileSize = (Get-ChildItem 'd:\RISC\entry\src\main\resources\rawfile' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
Write-Host "`n3. Resources/rawfile 目录:"
Write-Host "   大小: $([math]::Round($rawfileSize / 1MB, 2)) MB"

# 4. riscv_tools
$riscvSize = (Get-ChildItem 'd:\RISC\riscv_tools' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
Write-Host "`n4. RISC-V 工具链:"
Write-Host "   大小: $([math]::Round($riscvSize / 1MB, 2)) MB"

# 5. 总项目大小
$totalSize = (Get-ChildItem 'd:\RISC' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
$totalCount = (Get-ChildItem 'd:\RISC' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object).Count
Write-Host "`n=== 总计 ===" -ForegroundColor Yellow
Write-Host "总大小: $([math]::Round($totalSize / 1GB, 2)) GB"
Write-Host "总文件数: $totalCount"
