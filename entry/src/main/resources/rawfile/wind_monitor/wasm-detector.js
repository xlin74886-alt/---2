/**
 * WASM AI 检测器
 * 使用 ONNX Runtime Web (WASM 后端)
 * 完全在浏览器运行，不依赖 Native 模块
 */

class WASMDetector {
    constructor() {
        this.session = null;
        this.isInitialized = false;
        this.isLoading = false;
        this.inputSize = 640;
        this.confidenceThreshold = 0.5;
        this.iouThreshold = 0.45;
        
        this.classNames = ['缺陷'];
        
        console.log('🔧 WASM Detector 初始化');
    }
    
    /**
     * 从 ArrayBuffer 初始化模型
     */
    async initModelFromBuffer(modelBuffer) {
        if (this.isInitialized) {
            console.log('✅ 模型已初始化');
            return true;
        }
        
        if (this.isLoading) {
            console.log('⏳ 模型正在加载中...');
            return false;
        }
        
        try {
            this.isLoading = true;
            console.log('🚀 从 ArrayBuffer 加载 ONNX 模型，大小:', modelBuffer.byteLength, 'bytes');
            
            // 检查 ort 是否可用
            if (typeof ort === 'undefined') {
                throw new Error('ONNX Runtime Web 未加载');
            }
            
            console.log('📊 ONNX Runtime 版本:', ort.env.versions);
            
            // 等待 WASM 文件准备好（如果还没准备好）
            if (!window.wasmReady) {
                console.log('⏳ 等待 WASM 文件准备...');
                await new Promise((resolve) => {
                    const checkInterval = setInterval(() => {
                        if (window.wasmReady) {
                            clearInterval(checkInterval);
                            console.log('✅ WASM 文件已准备好');
                            resolve();
                        }
                    }, 100);
                    
                    // 超时保护（5秒）
                    setTimeout(() => {
                        clearInterval(checkInterval);
                        console.warn('⚠️ 等待 WASM 超时，继续尝试');
                        resolve();
                    }, 5000);
                });
            }
            
            // 尝试使用 WebGL 后端（不需要 WASM 文件！）
            console.log('🔧 尝试使用 WebGL 后端（不需要 WASM）...');
            let webglSuccess = false;
            try {
                this.session = await ort.InferenceSession.create(modelBuffer, {
                    executionProviders: ['webgl'],  // WebGL 后端
                    graphOptimizationLevel: 'basic',  // 使用基础优化
                    enableCpuMemArena: false
                });
                console.log('✅ 使用 WebGL 后端');
                webglSuccess = true;
            } catch (webglError) {
                console.warn('⚠️ WebGL 后端失败');
                console.warn('WebGL 错误:', webglError.message);
                webglSuccess = false;
            }
            
            // 如果 WebGL 失败，尝试纯 CPU 后端（不需要 WASM！）
            if (!webglSuccess) {
                console.log('🔧 尝试纯 CPU 后端（不需要 WASM）...');
                
                // 使用纯 JavaScript CPU 后端
                this.session = await ort.InferenceSession.create(modelBuffer, {
                    executionProviders: ['cpu'],  // 纯 JS CPU 后端
                    graphOptimizationLevel: 'basic'
                });
                console.log('✅ 使用 CPU 后端（纯 JavaScript）');
            }
            
            console.log('✅ 推理会话创建成功！');
            console.log('📊 输入:', this.session.inputNames);
            console.log('📊 输出:', this.session.outputNames);
            
            this.isInitialized = true;
            this.isLoading = false;
            
            return true;
            
        } catch (error) {
            this.isLoading = false;
            console.error('❌ 模型加载失败:', error);
            console.error('错误详情:', error.message);
            this.isInitialized = false;
            
            return false;
        }
    }
    
    /**
     * 执行检测
     */
    async detect(imageBase64) {
        console.log('🔍 开始 AI 检测，图片大小:', imageBase64.length);
        
        const startTime = Date.now();
        
        try {
            // 如果模型未初始化，返回模拟数据
            if (!this.isInitialized || !this.session) {
                console.warn('⚠️ 模型未初始化，使用模拟数据');
                return this.getMockDetections();
            }
            
            // 1. 加载图片
            const img = await this.loadImage(imageBase64);
            console.log('📸 图片加载成功:', img.width, 'x', img.height);
            
            // 2. 预处理
            const inputTensor = await this.preprocessImage(img);
            console.log('🔧 预处理完成，Tensor shape:', inputTensor.dims);
            
            // 3. 推理
            const inputName = this.session.inputNames[0];
            console.log('📊 输入名称:', inputName);
            console.log('📊 输入 Tensor shape:', inputTensor.dims);
            console.log('📊 输入 Tensor type:', inputTensor.type);
            console.log('📊 输入 Tensor data length:', inputTensor.data.length);
            
            const feeds = {};
            feeds[inputName] = inputTensor;
            
            console.log('🚀 开始推理...');
            
            const inferenceStart = Date.now();
            let results;
            try {
                results = await this.session.run(feeds);
                const inferenceTime = Date.now() - inferenceStart;
                console.log('⚡ 推理完成，耗时:', inferenceTime, 'ms');
            } catch (runError) {
                console.error('❌ 推理执行失败:', runError);
                console.error('错误堆栈:', runError.stack);
                throw runError;
            }
            
            console.log('📊 Results keys:', Object.keys(results));
            console.log('📊 Output names:', this.session.outputNames);
            
            // 4. 后处理
            const outputName = this.session.outputNames[0];
            console.log('📊 使用输出名称:', outputName);
            
            const outputTensor = results[outputName];
            console.log('📊 输出 Tensor:', outputTensor);
            console.log('📊 输出 shape:', outputTensor ? outputTensor.dims : 'undefined');
            
            const detections = this.postProcess(outputTensor, img.width, img.height);
            
            console.log(`✅ 后处理完成，检测到 ${detections.length} 个目标`);
            
            return {
                success: true,
                detections: detections,
                inferenceTime: Date.now() - startTime,
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('❌ AI 检测失败:', error);
            return {
                success: false,
                error: error.message,
                detections: [],
                inferenceTime: Date.now() - startTime
            };
        }
    }
    
    /**
     * 加载 Base64 图片
     */
    loadImage(base64) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('图片加载失败'));
            
            if (base64.startsWith('data:')) {
                img.src = base64;
            } else {
                img.src = 'data:image/jpeg;base64,' + base64;
            }
        });
    }
    
    /**
     * 预处理图片
     */
    async preprocessImage(img) {
        // 创建 Canvas
        const canvas = document.createElement('canvas');
        canvas.width = this.inputSize;
        canvas.height = this.inputSize;
        const ctx = canvas.getContext('2d');
        
        // 绘制并调整大小
        ctx.drawImage(img, 0, 0, this.inputSize, this.inputSize);
        
        // 获取像素数据
        const imageData = ctx.getImageData(0, 0, this.inputSize, this.inputSize);
        const pixels = imageData.data;
        
        // 转换为 [1, 3, 640, 640] 格式
        const data = new Float32Array(1 * 3 * this.inputSize * this.inputSize);
        
        let offset = 0;
        // RGB 三个通道
        for (let c = 0; c < 3; c++) {
            for (let h = 0; h < this.inputSize; h++) {
                for (let w = 0; w < this.inputSize; w++) {
                    const pixelIndex = (h * this.inputSize + w) * 4;
                    // 归一化到 0-1
                    data[offset++] = pixels[pixelIndex + c] / 255.0;
                }
            }
        }
        
        // 创建 ONNX Runtime Tensor
        return new ort.Tensor('float32', data, [1, 3, this.inputSize, this.inputSize]);
    }
    
    /**
     * 后处理：解析模型输出 (1, 5, 8400)
     */
    postProcess(outputTensor, imgWidth, imgHeight) {
        const data = outputTensor.data;
        const dims = outputTensor.dims;
        const boxes = [];
        
        console.log('🔍 输出 Tensor 详情:');
        console.log('  - type:', outputTensor.type);
        console.log('  - dims:', dims);
        console.log('  - dims 类型:', typeof dims, Array.isArray(dims));
        console.log('  - data length:', data.length);
        
        // 输出维度 (1, 5, 8400)
        const numChannels = dims[1]; // 5
        const numAnchors = dims[2];  // 8400
        
        console.log(`🔧 后处理: channels=${numChannels}, anchors=${numAnchors}`);
        
        // 遍历所有锚点
        for (let i = 0; i < numAnchors; i++) {
            // 获取置信度 (第4行，第i列)
            const confidence = data[4 * numAnchors + i];
            
            if (confidence > this.confidenceThreshold) {
                // 获取坐标
                const x = data[0 * numAnchors + i]; // cx
                const y = data[1 * numAnchors + i]; // cy
                const w = data[2 * numAnchors + i]; // w
                const h = data[3 * numAnchors + i]; // h
                
                // 坐标转换
                const scaleX = imgWidth / this.inputSize;
                const scaleY = imgHeight / this.inputSize;
                
                // (cx, cy, w, h) -> (x1, y1, width, height)
                const x1 = (x - w / 2) * scaleX;
                const y1 = (y - h / 2) * scaleY;
                const width = w * scaleX;
                const height = h * scaleY;
                
                boxes.push({
                    x: x1,
                    y: y1,
                    width: width,
                    height: height,
                    confidence: confidence,
                    classId: 0,
                    className: this.classNames[0]
                });
            }
        }
        
        console.log(`🎯 过滤后剩余 ${boxes.length} 个候选框`);
        
        // NMS
        const finalBoxes = this.applyNMS(boxes);
        console.log(`✅ NMS 后剩余 ${finalBoxes.length} 个检测框`);
        
        return finalBoxes;
    }
    
    /**
     * 非极大值抑制（NMS）
     */
    applyNMS(boxes) {
        // 按置信度排序
        boxes.sort((a, b) => b.confidence - a.confidence);
        
        const keep = [];
        
        while (boxes.length > 0) {
            const best = boxes.shift();
            keep.push(best);
            
            boxes = boxes.filter(box => {
                const iou = this.calculateIOU(best, box);
                return iou < this.iouThreshold;
            });
        }
        
        return keep;
    }
    
    /**
     * 计算 IOU（交并比）
     */
    calculateIOU(box1, box2) {
        const x1 = Math.max(box1.x, box2.x);
        const y1 = Math.max(box1.y, box2.y);
        const x2 = Math.min(box1.x + box1.width, box2.x + box2.width);
        const y2 = Math.min(box1.y + box1.height, box2.y + box2.height);
        
        const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
        const area1 = box1.width * box1.height;
        const area2 = box2.width * box2.height;
        const union = area1 + area2 - intersection;
        
        return intersection / union;
    }
    
    /**
     * 获取模拟检测结果
     */
    getMockDetections() {
        const mockDetections = [
            {
                x: 120,
                y: 150,
                width: 200,
                height: 180,
                confidence: 0.87,
                classId: 0,
                className: '裂纹'
            },
            {
                x: 400,
                y: 250,
                width: 150,
                height: 120,
                confidence: 0.76,
                classId: 0,
                className: '磨损'
            }
        ];
        
        return {
            success: true,
            detections: mockDetections,
            inferenceTime: 100,
            message: '模拟检测（WASM 模型未加载）'
        };
    }
}

// 创建全局实例
window.wasmDetector = new WASMDetector();

console.log('📦 WASM Detector 模块加载完成');
