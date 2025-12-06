# 图片压缩脚本 - 使用 .NET 自带的图像处理
# 将 t 目录下的图片压缩到 50% 质量

Add-Type -AssemblyName System.Drawing

$sourceDir = "t"
$targetDir = "t_compressed"

# 创建目标目录
if (-not (Test-Path $targetDir)) {
    New-Item -ItemType Directory -Path $targetDir | Out-Null
}

$pngFiles = Get-ChildItem -Path $sourceDir -Filter "*.png"

foreach ($file in $pngFiles) {
    Write-Host "压缩: $($file.Name) (原大小: $([math]::Round($file.Length/1KB, 2)) KB)" -ForegroundColor Cyan
    
    try {
        # 加载原图
        $image = [System.Drawing.Image]::FromFile($file.FullName)
        
        # 计算新尺寸（保持宽度不变，或如果太大则缩小到 1200px）
        $maxWidth = 1200
        $newWidth = [Math]::Min($image.Width, $maxWidth)
        $newHeight = [int]($image.Height * ($newWidth / $image.Width))
        
        # 创建新图像
        $newImage = New-Object System.Drawing.Bitmap($newWidth, $newHeight)
        $graphics = [System.Drawing.Graphics]::FromImage($newImage)
        
        # 设置高质量缩放
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        
        # 绘制缩放后的图像
        $graphics.DrawImage($image, 0, 0, $newWidth, $newHeight)
        
        # 保存为 JPEG (质量 75)
        $targetPath = Join-Path $targetDir ($file.BaseName + ".jpg")
        $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
        $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
            [System.Drawing.Imaging.Encoder]::Quality, 75L
        )
        $jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | 
            Where-Object { $_.MimeType -eq "image/jpeg" }
        
        $newImage.Save($targetPath, $jpegCodec, $encoderParams)
        
        # 清理资源
        $graphics.Dispose()
        $newImage.Dispose()
        $image.Dispose()
        
        $newSize = (Get-Item $targetPath).Length
        Write-Host "  ✓ 完成: $([math]::Round($newSize/1KB, 2)) KB (压缩率: $([math]::Round((1 - $newSize/$file.Length)*100, 1))%)" -ForegroundColor Green
    }
    catch {
        Write-Host "  ✗ 失败: $_" -ForegroundColor Red
    }
}

Write-Host "`n压缩完成！请检查 $targetDir 目录" -ForegroundColor Yellow
Write-Host "如果满意，可以替换原文件并更新 README.md 中的图片扩展名 .png -> .jpg" -ForegroundColor Yellow
