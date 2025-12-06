# 🐦 鸟类检测 C++ 服务器部署指南

## 📋 目录

1. [项目概述](#项目概述)
2. [系统架构](#系统架构)
3. [环境要求](#环境要求)
4. [Windows 本地开发](#windows-本地开发)
5. [RISC-V 交叉编译](#risc-v-交叉编译)
6. [Dayu800 部署](#dayu800-部署)
7. [API 接口说明](#api-接口说明)
8. [前端集成](#前端集成)
9. [常见问题](#常见问题)

---

## 项目概述

本项目是一个基于 **NCNN** 推理引擎的鸟类目标检测 HTTP 服务器，使用 C++ 实现，支持在 **Dayu800 (RISC-V)** 开发板上运行。

### 主要特性

- ✅ 高性能 NCNN 推理引擎
- ✅ RESTful HTTP API（基于 cpp-httplib）
- ✅ 支持 multipart/form-data 图片上传
- ✅ 返回 JSON 格式检测结果
- ✅ 支持返回标注后的图片
- ✅ 无 OpenCV 依赖（使用 stb_image）
- ✅ 跨平台支持（Windows/Linux/RISC-V）

---

## 系统架构

```
┌─────────────────┐     HTTP POST      ┌─────────────────┐
│   HarmonyOS     │  ──────────────►   │   C++ Server    │
│   前端 WebView  │   FormData+图片    │   (Dayu800)     │
└─────────────────┘                    └────────┬────────┘
                                                │
                                                ▼
                                       ┌─────────────────┐
                                       │   NCNN 推理     │
                                       │   YOLOv8 模型   │
                                       └────────┬────────┘
                                                │
                                                ▼
                                       ┌─────────────────┐
                                       │   返回 JSON     │
                                       │   检测结果      │
                                       └─────────────────┘
```

---

## 环境要求

### Windows 本地开发

| 组件 | 版本要求 |
|------|----------|
| CMake | >= 3.10 |
| Visual Studio | 2019 或更高 |
| NCNN | 预编译库 |
| cpp-httplib | 单头文件 |
| stb_image | 单头文件 |

### RISC-V 交叉编译

| 组件 | 说明 |
|------|------|
| Ubuntu | 20.04 或更高 |
| riscv64-linux-gnu-g++ | 交叉编译器 |
| NCNN RISC-V 库 | 预编译或自行编译 |

### Dayu800 设备

| 组件 | 说明 |
|------|------|
| HarmonyOS | 3.0 或更高 |
| hdc 工具 | 设备连接 |

---

## Windows 本地开发

### 1. 项目结构

```
server/
├── simple/
│   ├── main_simple.cpp      # 主程序（无 OpenCV 版本）
│   ├── CMakeLists.txt       # CMake 配置
│   └── third_party/
│       ├── httplib.h        # HTTP 服务器库
│       ├── stb_image.h      # 图片解码
│       └── stb_image_write.h # 图片编码
├── bird_ncnn_model/
│   ├── model.ncnn.param     # 模型结构
│   └── model.ncnn.bin       # 模型权重
└── test.html                # 测试页面
```

### 2. 下载依赖

```powershell
# 进入项目目录
cd server/simple/third_party

# 下载 cpp-httplib
curl -O https://raw.githubusercontent.com/yhirose/cpp-httplib/master/httplib.h

# 下载 stb_image
curl -O https://raw.githubusercontent.com/nothings/stb/master/stb_image.h
curl -O https://raw.githubusercontent.com/nothings/stb/master/stb_image_write.h
```

### 3. 编译

```powershell
cd server/simple

# 创建构建目录
mkdir build
cd build

# 配置 CMake
cmake .. -DCMAKE_BUILD_TYPE=Release

# 编译
cmake --build . --config Release
```

### 4. 运行测试

```powershell
# 启动服务器
.\build\bin\Release\bird_server_simple.exe

# 输出示例：
# ==========================================
#   NCNN Bird Detection Server (Simplified)
# ==========================================
# Model loaded successfully
# Server starting on port 8080
```

### 5. 测试 API

```powershell
# 健康检查
curl http://localhost:8080/health

# 图片检测
curl -X POST http://localhost:8080/detect -F "image=@test_bird.jpg"
```

---

## RISC-V 交叉编译

### 1. 准备交叉编译环境

```bash
# 安装交叉编译器
sudo apt-get update
sudo apt-get install -y gcc-riscv64-linux-gnu g++-riscv64-linux-gnu

# 创建工作目录
mkdir -p ~/ncnn_riscv_build
cd ~/ncnn_riscv_build
```

### 2. 准备 NCNN RISC-V 库

```bash
# 如果已有预编译库，解压到 ncnn-lib 目录
# 目录结构：
# ncnn-lib/
#   ├── include/
#   │   ├── net.h
#   │   ├── mat.h
#   │   └── ...
#   └── lib/
#       └── libncnn.a
```

### 3. 上传源代码

```bash
# 从 Windows 上传
scp main_simple.cpp root@<服务器IP>:~/ncnn_riscv_build/bird_server.cpp
```

### 4. 下载依赖头文件

```bash
cd ~/ncnn_riscv_build

# 下载 httplib.h
wget https://raw.githubusercontent.com/yhirose/cpp-httplib/master/httplib.h

# 下载 stb_image
wget https://raw.githubusercontent.com/nothings/stb/master/stb_image.h
wget https://raw.githubusercontent.com/nothings/stb/master/stb_image_write.h
```

### 5. 修改源代码路径

```bash
# 修改 include 路径
sed -i 's|third_party/httplib.h|httplib.h|g' bird_server.cpp
sed -i 's|third_party/stb_image.h|stb_image.h|g' bird_server.cpp
sed -i 's|third_party/stb_image_write.h|stb_image_write.h|g' bird_server.cpp
sed -i 's|<ncnn/net.h>|"net.h"|g' bird_server.cpp
sed -i 's|<ncnn/mat.h>|"mat.h"|g' bird_server.cpp

# 修改模型路径（Dayu800 上的路径）
sed -i 's|../bird_ncnn_model/model.ncnn.param|/data/local/tmp/models/model.ncnn.param|g' bird_server.cpp
sed -i 's|../bird_ncnn_model/model.ncnn.bin|/data/local/tmp/models/model.ncnn.bin|g' bird_server.cpp
```

### 6. 交叉编译

```bash
riscv64-linux-gnu-g++ -o bird_server_riscv bird_server.cpp \
    -I./ncnn-lib/include \
    -I./ncnn/build-riscv/src \
    -I. \
    -L./ncnn-lib/lib \
    -lncnn \
    -fopenmp \
    -pthread \
    -static \
    -std=c++14 \
    -O3

# 检查编译结果
ls -lh bird_server_riscv
file bird_server_riscv
```

### 7. 下载到本地

```bash
# 从 SSH 服务器下载到 Windows
scp root@<服务器IP>:~/ncnn_riscv_build/bird_server_riscv D:\RISC\
```

---

## Dayu800 部署

### 1. 上传模型文件

```powershell
# 创建模型目录
hdc shell "mkdir -p /data/local/tmp/models"

# 上传模型
hdc file send model.ncnn.param /data/local/tmp/models/model.ncnn.param
hdc file send model.ncnn.bin /data/local/tmp/models/model.ncnn.bin

# 验证
hdc shell "ls -lh /data/local/tmp/models/"
```

### 2. 上传服务器程序

```powershell
# 上传可执行文件
hdc file send bird_server_riscv /data/local/tmp/bird_server_riscv

# 设置执行权限
hdc shell "chmod +x /data/local/tmp/bird_server_riscv"
```

### 3. 启动服务器

```powershell
# 停止旧进程（如果有）
hdc shell "killall bird_server_riscv 2>/dev/null"

# 启动服务器（后台运行）
hdc shell "cd /data/local/tmp && ./bird_server_riscv > server.log 2>&1 &"

# 等待启动
timeout /t 3 /nobreak

# 查看日志
hdc shell "cat /data/local/tmp/server.log"
```

### 4. 设置端口转发

```powershell
# 建立端口转发（Windows 8080 → Dayu800 8080）
hdc fport tcp:8080 tcp:8080

# 如果失败，先删除再重建
hdc fport rm tcp:8080
hdc fport tcp:8080 tcp:8080
```

### 5. 验证部署

```powershell
# 健康检查
curl http://localhost:8080/health

# 预期输出：
# {"status": "ok", "version": "simplified"}
```

---

## API 接口说明

### 1. 健康检查

**请求：**
```
GET /health
```

**响应：**
```json
{
  "status": "ok",
  "version": "simplified"
}
```

### 2. 图片检测（返回 JSON）

**请求：**
```
POST /detect
Content-Type: multipart/form-data

参数：image（图片文件）
```

**示例：**
```bash
curl -X POST http://localhost:8080/detect -F "image=@bird.jpg"
```

**响应：**
```json
{
  "detections": [
    {
      "x": 274.35,
      "y": 330.58,
      "width": 387.76,
      "height": 391.18,
      "confidence": 0.94,
      "class": "bird"
    }
  ],
  "count": 1
}
```

**注意：** `x` 和 `y` 是检测框的**中心点坐标**，基于 640x640 模型输入尺寸。

### 3. 图片检测（返回标注图片）

**请求：**
```
POST /detect_image
Content-Type: multipart/form-data

参数：image（图片文件）
```

**响应：**
- Content-Type: image/jpeg
- 返回带有绿色检测框的 JPEG 图片

---

## 前端集成

### 1. 发送图片检测请求

```javascript
// 将图片转为 Blob
const canvas = document.createElement('canvas');
canvas.width = image.width;
canvas.height = image.height;
canvas.getContext('2d').drawImage(image, 0, 0);

const blob = await new Promise(resolve => {
    canvas.toBlob(resolve, 'image/jpeg', 0.9);
});

// 使用 FormData 发送
const formData = new FormData();
formData.append('image', blob, 'image.jpg');

const response = await fetch('http://localhost:8080/detect', {
    method: 'POST',
    body: formData
});

const result = await response.json();
console.log('检测结果:', result);
```

### 2. 绘制检测框

```javascript
function drawDetections(ctx, canvasWidth, canvasHeight, detections) {
    const MODEL_SIZE = 640;
    
    detections.forEach(detection => {
        // 服务器返回的是中心点坐标，需要转换为左上角
        const cx = detection.x;
        const cy = detection.y;
        const w = detection.width;
        const h = detection.height;
        
        // 转换为左上角坐标
        const x = ((cx - w / 2) / MODEL_SIZE) * canvasWidth;
        const y = ((cy - h / 2) / MODEL_SIZE) * canvasHeight;
        const width = (w / MODEL_SIZE) * canvasWidth;
        const height = (h / MODEL_SIZE) * canvasHeight;
        
        // 绘制边框
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);
        
        // 绘制标签
        const label = `🐦 ${detection.class} ${(detection.confidence * 100).toFixed(0)}%`;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(x, y - 25, ctx.measureText(label).width + 10, 25);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, x + 5, y - 8);
    });
}
```

---

## 常见问题

### Q1: 端口转发失败 `[Fail]TCP Port listen failed at 8080`

**原因：** Windows 上 8080 端口被占用

**解决：**
```powershell
# 查看占用端口的进程
netstat -ano | findstr :8080

# 杀掉进程
taskkill /F /PID <PID>

# 或者删除旧的端口转发
hdc fport rm tcp:8080
hdc fport tcp:8080 tcp:8080
```

### Q2: 服务器启动后立即崩溃 `Signal 11`

**原因：** 段错误，可能是内存访问问题

**解决：**
1. 检查模型文件是否完整
2. 检查模型路径是否正确
3. 查看服务器日志：`hdc shell "cat /data/local/tmp/server.log"`

### Q3: 检测框位置偏移

**原因：** 坐标映射问题

**解决：** 确保前端正确处理中心点到左上角的转换：
```javascript
const x = cx - w / 2;  // 中心点 → 左上角
const y = cy - h / 2;
```

### Q4: 找不到模型文件

**原因：** 模型路径错误

**解决：**
```powershell
# 检查模型是否存在
hdc shell "ls -lh /data/local/tmp/models/"

# 重新上传
hdc file send model.ncnn.param /data/local/tmp/models/
hdc file send model.ncnn.bin /data/local/tmp/models/
```

### Q5: `Connection Refused` 错误

**原因：** 服务器未运行或端口转发未建立

**解决：**
```powershell
# 检查服务器进程
hdc shell "ps | grep bird"

# 重启服务器
hdc shell "cd /data/local/tmp && ./bird_server_riscv > server.log 2>&1 &"

# 重建端口转发
hdc fport tcp:8080 tcp:8080
```

---

## 📝 总结

| 步骤 | 命令 |
|------|------|
| 1. 编译 | `riscv64-linux-gnu-g++ -o bird_server_riscv ...` |
| 2. 上传 | `hdc file send bird_server_riscv /data/local/tmp/` |
| 3. 启动 | `hdc shell "./bird_server_riscv &"` |
| 4. 转发 | `hdc fport tcp:8080 tcp:8080` |
| 5. 测试 | `curl http://localhost:8080/health` |

---

**🎉 部署完成后，HarmonyOS 应用即可通过 HTTP API 进行鸟类检测！**
