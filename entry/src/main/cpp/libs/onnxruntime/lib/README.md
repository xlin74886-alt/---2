# ONNX Runtime 预编译库

## 📥 需要下载预编译的 .so 文件

### 方案1：从官方下载（推荐）

访问 ONNX Runtime 发布页：
```
https://github.com/microsoft/onnxruntime/releases/latest
```

下载文件：
```
onnxruntime-android-aarch64-[version].tgz
```

例如：`onnxruntime-android-1.16.3-android-aarch64.tgz`

解压后将 `lib/libonnxruntime.so` 复制到这个目录。

---

### 方案2：临时使用模拟推理

如果暂时无法下载，可以继续使用当前的模拟推理功能。

程序会检测 ONNX Runtime 是否可用，如果不可用会自动使用模拟数据。

---

### 期望的文件结构

```
entry/src/main/cpp/libs/onnxruntime/
├── include/
│   └── onnxruntime/
│       └── core/
│           └── session/
│               ├── onnxruntime_c_api.h
│               ├── onnxruntime_cxx_api.h
│               └── ...
└── lib/
    └── libonnxruntime.so  ← 需要这个文件
```
