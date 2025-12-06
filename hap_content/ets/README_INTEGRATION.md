# 叶片检测功能 - 鸿蒙原生集成指南

## 📁 已创建的文件

### 1. 工具类
- **`utils/ImagePickerUtil.ets`** - 图片选择和处理工具类
  - 从 dayu800 文件夹获取图片列表
  - 读取图片并转换为 Base64
  - 使用系统图片选择器
  - 文件验证和大小检查

### 2. 页面组件
- **`pages/BladeInspection.ets`** - 叶片检测页面
  - 加载 blade-inspection.html
  - 显示图片选择对话框
  - 与 WebView 交互
  - 处理图片加载

## 🚀 快速开始

### 方式一：使用新建的 BladeInspection 页面（推荐）

#### 1. 在路由配置中添加页面
编辑 `src/main/resources/base/profile/main_pages.json`:

```json
{
  "src": [
    "pages/Index",
    "pages/Login",
    "pages/Register",
    "pages/WindMonitor",
    "pages/BladeInspection"
  ]
}
```

#### 2. 导航到叶片检测页面
在你的代码中添加导航：

```typescript
import router from '@ohos.router';

// 跳转到叶片检测页面
router.pushUrl({
  url: 'pages/BladeInspection'
});
```

### 方式二：在现有 WindMonitor 页面中集成

如果你想在现有的 `WindMonitor.ets` 中集成，按以下步骤操作：

#### 1. 导入工具类
```typescript
import { ImagePickerUtil } from '../utils/ImagePickerUtil';
import promptAction from '@ohos.promptAction';
```

#### 2. 添加状态变量
```typescript
@State imageList: string[] = [];
@State isLoading: boolean = false;
@State showImageSelector: boolean = false;
```

#### 3. 在 WebView 配置中添加 console 监听
```typescript
.onConsole((event) => {
  const message = event.message.getMessage();
  
  // 监听选择图片命令
  if (message === 'NATIVE_COMMAND:SELECT_IMAGE') {
    this.showImageSelector = true;
    return true;
  }
  
  return false;
})
```

#### 4. 添加图片选择方法
参考 `BladeInspection.ets` 中的以下方法：
- `loadDayu800Images()`
- `selectImage()`
- `selectFromDayu800()`
- `pickFromGallery()`
- `registerNativeInterface()`

## 📋 dayu800 文件夹设置

### 方式一：使用应用内部存储（推荐）
默认路径：`/data/storage/el2/base/haps/entry/files/dayu800/`

#### 创建文件夹并添加测试图片
```typescript
import fs from '@ohos.file.fs';

// 在应用启动时创建文件夹
const dayu800Path = '/data/storage/el2/base/haps/entry/files/dayu800/';
if (!fs.accessSync(dayu800Path)) {
  fs.mkdirSync(dayu800Path);
  console.info('已创建 dayu800 文件夹');
}
```

### 方式二：使用外部存储
如果图片在外部存储，需要：

1. 申请权限（在 `module.json5`）:
```json
{
  "requestPermissions": [
    {
      "name": "ohos.permission.READ_MEDIA",
      "reason": "$string:permission_reason_media",
      "usedScene": {
        "abilities": ["EntryAbility"],
        "when": "always"
      }
    }
  ]
}
```

2. 修改文件夹路径：
```typescript
// 在 ImagePickerUtil 中修改默认路径
const basePath = '/storage/media/100/local/files/dayu800/';
```

## 🔧 功能说明

### ImagePickerUtil 工具类方法

#### 1. 获取图片列表
```typescript
const images = await ImagePickerUtil.getImagesFromDayu800();
console.log('找到图片:', images);
```

#### 2. 读取图片为 Base64
```typescript
const base64 = await ImagePickerUtil.readImageAsBase64(filePath);
// 返回: "data:image/jpeg;base64,/9j/4AAQ..."
```

#### 3. 使用系统选择器
```typescript
const uri = await ImagePickerUtil.pickImageFromGallery();
if (uri) {
  const base64 = await ImagePickerUtil.readImageFromUri(uri);
}
```

#### 4. 加载到 WebView
```typescript
const fileName = ImagePickerUtil.getFileName(filePath);
const script = `window.loadImageFromBase64('${base64}', '${fileName}')`;
webController.runJavaScript(script);
```

## 📱 使用流程

### 完整的图片选择流程

1. **用户点击 WebView 中的"选择图片"按钮**
   - HTML 按钮触发 `console.log('NATIVE_COMMAND:SELECT_IMAGE')`

2. **原生代码监听 console 消息**
   - `onConsole()` 捕获命令
   - 显示图片选择对话框

3. **用户从 dayu800 文件夹选择图片**
   - 显示文件列表
   - 显示文件大小
   - 支持点击选择

4. **原生代码读取图片**
   - 检查文件大小（限制 10MB）
   - 读取文件为 Base64
   - 获取文件名

5. **调用 WebView 接口加载图片**
   - 执行 `window.loadImageFromBase64()`
   - WebView 显示图片
   - 启用"开始检测"按钮

## ⚙️ 配置选项

### 修改文件大小限制
在 `BladeInspection.ets` 中：
```typescript
if (sizeMB > 10) {  // 修改此值
  // 显示提示
}
```

### 修改支持的图片格式
在 `ImagePickerUtil.ets` 中：
```typescript
const validExtensions = ['.jpg', '.jpeg', '.png', '.bmp']; // 添加更多格式
```

### 自定义 dayu800 路径
创建 ImagePickerUtil 实例时传入路径：
```typescript
const images = await ImagePickerUtil.getImagesFromDayu800(
  '/custom/path/to/images/'
);
```

## 🐛 常见问题

### Q1: 找不到 dayu800 文件夹
**A:** 首次运行时会自动创建。如果仍然找不到，检查路径权限。

### Q2: 图片加载失败
**A:** 
- 检查文件大小是否超过 10MB
- 检查文件格式是否为 jpg/png
- 查看 console 日志了解详细错误

### Q3: 点击按钮没反应
**A:** 
- 确保已调用 `registerNativeInterface()`
- 检查 console 是否输出 "NATIVE_COMMAND:SELECT_IMAGE"
- 确认 WebView 的 `onConsole` 监听已设置

### Q4: Base64 编码太大导致卡顿
**A:** 
- 限制图片大小（建议 < 5MB）
- 考虑先压缩图片再转换
- 显示加载指示器

## 📝 测试步骤

1. **准备测试图片**
   ```bash
   # 将几张测试图片放入 dayu800 文件夹
   # 例如: blade_001.jpg, blade_002.png
   ```

2. **运行应用**
   ```bash
   hdc shell
   # 导航到叶片检测页面
   ```

3. **测试功能**
   - ✅ 点击"选择图片"按钮
   - ✅ 查看图片列表
   - ✅ 选择一张图片
   - ✅ 确认图片在 WebView 中显示
   - ✅ 点击"开始检测"
   - ✅ 查看检测结果

## 🎯 下一步优化建议

1. **图片缓存** - 缓存已加载的图片，避免重复读取
2. **图片压缩** - 大图片自动压缩后再加载
3. **批量选择** - 支持一次选择多张图片
4. **拍照功能** - 集成相机直接拍摄叶片
5. **检测进度** - 显示 AI 检测的实时进度
6. **结果保存** - 将检测结果保存到本地

## 📞 技术支持

如有问题，请查看：
- Console 日志输出
- WebView 错误信息
- 文件权限设置

祝开发顺利！🎉
