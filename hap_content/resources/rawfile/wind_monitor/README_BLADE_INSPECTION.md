# 叶片检测页面 - 鸿蒙应用集成说明

## 概述
此页面已针对鸿蒙 WebView 环境优化，可在大宇800设备上运行。

## 图片加载方式

### 方式1: 使用原生 File Input（当前实现）
- 点击"选择图片"按钮或上传区域
- 触发 HTML5 File Input
- 在鸿蒙 WebView 中可能需要配置权限

### 方式2: 通过原生代码调用（推荐）
页面提供了两个全局 JavaScript 接口供鸿蒙原生代码调用：

#### 2.1 通过 Base64 加载图片
```javascript
window.loadImageFromBase64(base64Data, fileName)
```

**参数：**
- `base64Data`: 图片的 base64 编码字符串（可带或不带 data:image 前缀）
- `fileName`: 文件名（可选）

**示例：**
```arkts
// 在鸿蒙原生代码中
webviewController.runJavaScript(
  `window.loadImageFromBase64('${base64String}', 'blade_image_001.jpg')`
);
```

#### 2.2 通过文件路径加载图片
```javascript
window.loadImageFromPath(filePath, fileName)
```

**参数：**
- `filePath`: 图片文件的完整路径
- `fileName`: 显示的文件名（可选，不提供则从路径提取）

**示例：**
```arkts
// 在鸿蒙原生代码中
webviewController.runJavaScript(
  `window.loadImageFromPath('/data/storage/el2/base/haps/entry/files/dayu800/image.jpg', 'image.jpg')`
);
```

## 鸿蒙应用集成步骤

### 1. 配置 WebView 权限
在 `module.json5` 中添加：
```json
{
  "requestPermissions": [
    {
      "name": "ohos.permission.INTERNET"
    },
    {
      "name": "ohos.permission.READ_MEDIA"
    }
  ]
}
```

### 2. 配置 Web 组件
```arkts
Web({
  src: $rawfile('wind_monitor/blade-inspection.html'),
  controller: this.webviewController
})
.javaScriptAccess(true)
.domStorageAccess(true)
.fileAccess(true)
.imageAccess(true)
.mixedMode(MixedMode.All)
```

### 3. 实现图片选择（推荐方式）

#### 方案A: 使用系统图片选择器
```arkts
import picker from '@ohos.file.picker';

async selectImage() {
  try {
    const photoSelectOptions = new picker.PhotoSelectOptions();
    photoSelectOptions.MIMEType = picker.PhotoViewMIMETypes.IMAGE_TYPE;
    photoSelectOptions.maxSelectNumber = 1;
    
    const photoViewPicker = new picker.PhotoViewPicker();
    const result = await photoViewPicker.select(photoSelectOptions);
    
    if (result.photoUris.length > 0) {
      const uri = result.photoUris[0];
      // 读取文件并转换为base64
      const base64 = await this.fileToBase64(uri);
      const fileName = uri.split('/').pop();
      
      // 调用 WebView 中的 JavaScript 接口
      this.webviewController.runJavaScript(
        `window.loadImageFromBase64('${base64}', '${fileName}')`
      );
    }
  } catch (err) {
    console.error('选择图片失败:', err);
  }
}
```

#### 方案B: 从 dayu800 文件夹选择
```arkts
import fs from '@ohos.file.fs';

async selectFromDayu800() {
  const dayu800Path = '/data/storage/el2/base/haps/entry/files/dayu800/';
  
  try {
    // 列出文件夹中的图片
    const files = fs.listFileSync(dayu800Path);
    const imageFiles = files.filter(f => 
      f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg')
    );
    
    // 这里可以显示一个选择对话框让用户选择
    // 假设用户选择了第一张图片
    if (imageFiles.length > 0) {
      const selectedFile = imageFiles[0];
      const fullPath = dayu800Path + selectedFile;
      
      // 方式1: 直接传文件路径（如果 WebView 有访问权限）
      this.webviewController.runJavaScript(
        `window.loadImageFromPath('${fullPath}', '${selectedFile}')`
      );
      
      // 方式2: 读取为base64（更可靠）
      const base64 = await this.readFileAsBase64(fullPath);
      this.webviewController.runJavaScript(
        `window.loadImageFromBase64('${base64}', '${selectedFile}')`
      );
    }
  } catch (err) {
    console.error('读取文件夹失败:', err);
  }
}

// 工具函数：读取文件为base64
async readFileAsBase64(filePath: string): Promise<string> {
  const file = fs.openSync(filePath, fs.OpenMode.READ_ONLY);
  const stat = fs.statSync(filePath);
  const buffer = new ArrayBuffer(stat.size);
  fs.readSync(file.fd, buffer);
  fs.closeSync(file);
  
  // 转换为base64
  const uint8Array = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < uint8Array.length; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
}
```

### 4. 监听 WebView 的消息（可选）
如果需要从 WebView 回传数据到原生：
```arkts
Web({ src: ..., controller: this.webviewController })
  .onConsole((event) => {
    console.info('WebView console:', event.message.getMessage());
    return false;
  })
  .onAlert((event) => {
    console.info('WebView alert:', event.message);
    return false;
  })
```

## 检测结果获取

检测完成后，可以通过以下方式获取结果：

```arkts
// 在 WebView 中执行 JavaScript 获取检测结果
this.webviewController.runJavaScript(
  'JSON.stringify(detectionResults)',
  (error, result) => {
    if (!error) {
      const results = JSON.parse(result);
      console.log('检测结果:', results);
    }
  }
);
```

## 常见问题

### Q1: 点击按钮没有反应
**A:** 确保 WebView 已正确配置 `javaScriptAccess(true)`，并且页面完全加载。

### Q2: 图片无法显示
**A:** 检查文件路径权限，推荐使用 base64 方式传输图片数据。

### Q3: localStorage 不工作
**A:** 确保 WebView 配置了 `domStorageAccess(true)`。

## 技术特性

- ✅ 支持触摸事件（touchstart）
- ✅ 支持鸿蒙 WebView 环境
- ✅ 提供原生调用接口
- ✅ 适配 800x1280 横屏分辨率
- ✅ 支持历史记录存储
- ✅ 支持检测结果导出

## 文件位置
- HTML: `rawfile/wind_monitor/blade-inspection.html`
- CSS: `rawfile/wind_monitor/blade-inspection.css`
- JS: `rawfile/wind_monitor/blade-inspection.js`
