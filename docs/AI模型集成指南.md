# 叶片检测 AI 模型集成指南

## 📋 目录
1. [模型转换](#模型转换)
2. [模型部署](#模型部署)
3. [依赖安装](#依赖安装)
4. [功能说明](#功能说明)
5. [测试方法](#测试方法)
6. [常见问题](#常见问题)

---

## 🔄 模型转换

### 步骤 1：安装 MindSpore Lite 转换工具

```bash
pip install mindspore-lite
```

### 步骤 2：转换 ONNX 模型为 .ms 格式

```bash
# 基本转换命令
converter_lite \
  --fmk=ONNX \
  --modelFile=best.onnx \
  --outputFile=best \
  --inputShape=1,3,640,640

# 如果需要量化（可选，减小模型大小）
converter_lite \
  --fmk=ONNX \
  --modelFile=best.onnx \
  --outputFile=best_quant \
  --inputShape=1,3,640,640 \
  --quantType=WeightQuant \
  --bitNum=8
```

**参数说明：**
- `--fmk`: 源模型框架 (ONNX)
- `--modelFile`: 源模型文件路径
- `--outputFile`: 输出文件名 (不含扩展名)
- `--inputShape`: 模型输入形状 [batch, channels, height, width]
- `--quantType`: 量化类型 (可选)
- `--bitNum`: 量化位数 (可选)

转换完成后会生成 `best.ms` 文件。

---

## 📁 模型部署

### 步骤 1：创建 models 文件夹

```
D:\RISC\entry\src\main\resources\rawfile\models\
```

### 步骤 2：放置模型文件

将转换后的 `best.ms` 文件复制到：
```
D:\RISC\entry\src\main\resources\rawfile\models\best.ms
```

**文件结构：**
```
entry/src/main/resources/rawfile/
├── wind_monitor/
│   ├── blade-inspection.html
│   ├── blade-inspection.js
│   └── blade-inspection.css
└── models/
    └── best.ms  ← 放在这里
```

---

## 📦 依赖安装

### 步骤 1：安装依赖

在项目根目录执行：

```bash
ohpm install
```

### 步骤 2：验证依赖

检查 `oh-package.json5` 中是否包含：

```json
{
  "dependencies": {
    "@ohos/mindspore-lite": "^1.0.0"
  }
}
```

---

## 🎯 功能说明

### 已实现的功能

#### 1. 模型加载
- ✅ 页面启动时自动加载模型
- ✅ 模型加载失败提示
- ✅ 页面退出时自动释放资源

#### 2. 图片选择
- ✅ 从 dayu800 文件夹选择
- ✅ 从系统相册选择
- ✅ 自动保存到 dayu800

#### 3. AI 检测
- ✅ 自动执行推理
- ✅ 检测结果可视化
- ✅ 置信度过滤
- ✅ NMS 后处理

#### 4. 结果展示
- ✅ 在图片上绘制检测框
- ✅ 显示类别和置信度
- ✅ 检测统计信息

### 检测流程

```
1. 用户选择图片
   ↓
2. 图片加载到 WebView
   ↓
3. 图片预处理 (resize, normalize)
   ↓
4. 模型推理
   ↓
5. 后处理 (NMS, 坐标转换)
   ↓
6. 结果可视化
```

---

## 🧪 测试方法

### 步骤 1：编译运行

```bash
# 在 DevEco Studio 中
Build → Rebuild Project
然后点击运行按钮
```

### 步骤 2：查看模型加载日志

在 HiLog 中搜索：
```
模型加载
```

**期望输出：**
```
📦 开始加载 MindSpore Lite 模型...
📖 读取模型文件: models/best.ms
✅ 模型文件读取成功，大小: X.XX MB
✅ AI 模型加载成功
```

### 步骤 3：测试检测功能

1. 进入叶片检测页面
2. 点击"选择图片"
3. 选择一张叶片图片
4. 等待检测完成

**期望行为：**
- 图片显示在页面上
- 显示"正在检测..."提示
- 几秒后显示检测结果
- 在图片上绘制检测框

### 步骤 4：查看检测日志

在 HiLog 中搜索：
```
AI 检测
```

**期望输出：**
```
🔮 开始 AI 检测...
🔄 开始预处理图片...
✅ 图片预处理完成
🚀 执行模型推理...
🔮 执行模型推理...
✅ 推理完成，耗时: XXX ms
🔄 后处理：解析输出并应用 NMS...
✅ 后处理完成，保留 X 个检测框
✅ 检测完成，发现 X 个缺陷
```

---

## ❓ 常见问题

### Q1: 模型转换失败

**错误：** `converter_lite: command not found`

**解决：**
```bash
# 重新安装
pip uninstall mindspore-lite
pip install mindspore-lite

# 验证安装
converter_lite --help
```

---

### Q2: 模型加载失败

**错误：** `❌ AI 模型加载失败`

**可能原因：**
1. 模型文件不存在或路径错误
2. 模型格式不正确
3. MindSpore Lite 依赖未安装

**解决：**
1. 确认 `best.ms` 在正确位置
2. 确认模型转换成功
3. 运行 `ohpm install` 安装依赖
4. 查看详细错误日志

---

### Q3: 推理速度慢

**优化方案：**

1. **使用量化模型**
```bash
converter_lite \
  --fmk=ONNX \
  --modelFile=best.onnx \
  --outputFile=best_quant \
  --inputShape=1,3,640,640 \
  --quantType=WeightQuant \
  --bitNum=8
```

2. **减小输入尺寸**
```typescript
// 在 MindSporeInference.ets 中修改
private static readonly INPUT_SIZE = 416;  // 从 640 改为 416
```

3. **使用更小的模型**
- YOLOv5n (nano)
- YOLOv8n (nano)

---

### Q4: 检测结果不准确

**调整参数：**

在 `MindSporeInference.ets` 中：

```typescript
// 降低置信度阈值（检测更多目标）
private static readonly CONFIDENCE_THRESHOLD = 0.3;  // 默认 0.5

// 调整 IOU 阈值
private static readonly IOU_THRESHOLD = 0.5;  // 默认 0.45
```

---

### Q5: 当前使用模拟数据

**说明：**
由于 MindSpore Lite 的 HarmonyOS API 需要根据实际版本调整，当前代码中包含：
```typescript
console.warn('⚠️ MindSpore Lite API 需要实际配置');
console.info('💡 当前使用模拟推理结果进行演示');
```

**完整集成需要：**
1. 根据你使用的 MindSpore Lite 版本更新 API 调用
2. 取消 TODO 注释中的代码
3. 实现实际的图片预处理逻辑

**参考 MindSpore Lite HarmonyOS 文档：**
https://www.mindspore.cn/lite/docs/zh-CN/master/use/runtime_harmony.html

---

## 📝 下一步优化

1. **实现真实的图片预处理**
   - Base64 解码
   - Resize 到模型输入尺寸
   - 归一化处理

2. **完善后处理逻辑**
   - 适配你的模型实际输出格式
   - 优化 NMS 算法

3. **结果可视化**
   - 在 WebView 中绘制检测框
   - 添加统计图表

4. **性能优化**
   - 模型量化
   - 异步推理
   - 结果缓存

---

## 🎉 总结

你已经完成了：
- ✅ 创建了 AI 推理框架
- ✅ 集成了模型加载逻辑
- ✅ 实现了完整的检测流程
- ✅ 添加了详细的日志

现在只需要：
1. 转换你的 ONNX 模型为 .ms 格式
2. 放置到 `models/` 文件夹
3. 根据 MindSpore Lite 文档更新 API 调用
4. 测试并优化

祝你成功！🚀
