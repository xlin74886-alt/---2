#!/bin/bash
# ncnn RISC-V 交叉编译脚本
# 在远程服务器上运行

set -e  # 遇到错误立即退出

echo "========================================"
echo "  ncnn RISC-V 交叉编译脚本"
echo "========================================"
echo ""

# 创建工作目录
WORK_DIR=~/ncnn_riscv_build
mkdir -p $WORK_DIR
cd $WORK_DIR

echo "📁 工作目录: $WORK_DIR"
echo ""

# 1. 安装依赖
echo "📦 安装依赖..."
sudo apt update
sudo apt install -y build-essential cmake git wget unzip

# 2. 安装 RISC-V 工具链
echo "🔧 安装 RISC-V 交叉编译工具链..."
if ! command -v riscv64-linux-gnu-gcc &> /dev/null; then
    sudo apt install -y gcc-riscv64-linux-gnu g++-riscv64-linux-gnu
fi

echo "✅ RISC-V 工具链版本:"
riscv64-linux-gnu-gcc --version | head -1
echo ""

# 3. 下载 ncnn
echo "📥 下载 ncnn..."
if [ ! -d "ncnn" ]; then
    git clone --depth 1 https://github.com/Tencent/ncnn.git
else
    echo "  ncnn 已存在，跳过下载"
fi

cd ncnn
echo ""

# 4. 下载预编译的 RISC-V ncnn 库（用于工具）
echo "📥 下载预编译的 ncnn RISC-V 库..."
cd ..
if [ ! -f "ncnn-riscv64.zip" ]; then
    wget https://github.com/Tencent/ncnn/releases/download/20231027/ncnn-20231027-linux-riscv64.zip -O ncnn-riscv64.zip
fi

if [ ! -d "ncnn-20231027-linux-riscv64" ]; then
    unzip -q ncnn-riscv64.zip
fi

echo "✅ 预编译库下载完成"
echo ""

# 5. 编译 onnx2ncnn 工具（host版本）
echo "🔨 编译 onnx2ncnn 转换工具..."
cd ncnn
mkdir -p build-host
cd build-host

cmake -DCMAKE_BUILD_TYPE=Release \
      -DNCNN_BUILD_TOOLS=ON \
      -DNCNN_BUILD_EXAMPLES=OFF \
      ..

make -j$(nproc) onnx2ncnn

echo "✅ onnx2ncnn 工具编译完成"
ls -lh tools/onnx/onnx2ncnn
echo ""

# 6. 准备模型转换目录
cd $WORK_DIR
mkdir -p models
echo "📁 模型目录: $WORK_DIR/models"
echo ""

echo "========================================"
echo "  ✅ 编译环境准备完成！"
echo "========================================"
echo ""
echo "📋 下一步操作："
echo ""
echo "1. 上传你的 mobilenet_ssd.onnx 到:"
echo "   $WORK_DIR/models/"
echo ""
echo "2. 转换模型："
echo "   cd $WORK_DIR"
echo "   ./ncnn/build-host/tools/onnx/onnx2ncnn models/mobilenet_ssd.onnx models/mobilenet_ssd.param models/mobilenet_ssd.bin"
echo ""
echo "3. 编译推理服务器:"
echo "   运行 remote_compile_server.sh"
echo ""
