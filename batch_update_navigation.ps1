# 批量更新所有HTML页面的导航栏，添加鸟类保护链接

$files = @(
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\analytics.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\ai.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\alerts.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\settings.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\model_bearing.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\model_generator.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\model_internal.html",
    "D:\RISC\entry\src\main\resources\rawfile\wind_monitor\model_transformer.html"
)

$oldPattern = @"
                <a href="blade-inspection.html" class="nav-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                    叶片检测 (Inspection)
                </a>
                <a href="alerts.html" class="nav-item">
"@

$newPattern = @"
                <a href="blade-inspection.html" class="nav-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                    叶片检测 (Inspection)
                </a>
                <a href="bird-protection.html" class="nav-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2c-2 0-4 2-6 6s-3 6-3 8 2 4 4 4h10c2 0 4-2 4-4s-1-4-3-8-4-6-6-6z" />
                        <path d="M12 18v2" />
                        <circle cx="12" cy="9" r="1" fill="currentColor"/>
                    </svg>
                    鸟类保护 (Bird Protection)
                </a>
                <a href="alerts.html" class="nav-item">
"@

$updatedCount = 0

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "更新文件: $file"
        $content = Get-Content $file -Raw -Encoding UTF8
        
        if ($content -match [regex]::Escape($oldPattern)) {
            $content = $content -replace [regex]::Escape($oldPattern), $newPattern
            Set-Content $file -Value $content -Encoding UTF8 -NoNewline
            Write-Host "  ✅ 已更新" -ForegroundColor Green
            $updatedCount++
        } else {
            Write-Host "  ⚠️  未找到匹配模式" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ❌ 文件不存在: $file" -ForegroundColor Red
    }
}

Write-Host "`n================================"
Write-Host "更新完成！共更新 $updatedCount 个文件" -ForegroundColor Cyan
Write-Host "================================`n"
