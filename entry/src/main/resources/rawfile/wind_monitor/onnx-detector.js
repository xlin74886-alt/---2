/**
 * ONNX.js AI 检测器
 * 用于在浏览器中运行 ONNX 模型进行叶片缺陷检测
 */

class ONNXDetector {
    constructor() {
        this.session = null;
        this.isInitialized = false;
        this.modelLoading = false;
        this.inputSize = 300;  // MobileNet SSD 输入尺寸
        this.confidenceThreshold = 0.5;
        this.iouThreshold = 0.45;
        
        // 类别名称（7类叶片缺陷）
        this.classNames = [
            'burn',      // 0 - 烧伤
            'crack',     // 1 - 裂纹
            'deformity', // 2 - 变形
            'dirt',      // 3 - 污垢
            'oil',       // 4 - 油污
            'peeling',   // 5 - 剥落
            'rusty'      // 6 - 锈蚀
        ];
        
        console.log('🔧 ONNX Detector 初始化');
    }
    
    /**
     * 初始化 ONNX 模型（从 ArrayBuffer）
     * @param {ArrayBuffer} modelData - 模型数据
     * @returns {Promise<boolean>} 是否成功初始化
     */
    async initModelFromBuffer(modelData) {
        if (this.isInitialized) {
            console.log('✅ 模型已初始化');
            return true;
        }
        
        if (this.modelLoading) {
            console.log('⏳ 模型正在加载中...');
            return false;
        }
        
        try {
            this.modelLoading = true;
            console.log('🚀 从 ArrayBuffer 加载 ONNX 模型，大小:', modelData.byteLength, 'bytes');
            
            // 检查 ONNX Runtime Web 是否可用
            if (typeof ort === 'undefined') {
                throw new Error('ONNX Runtime Web 库未加载');
            }
            
            // 使用 ONNX Runtime Web 创建推理会话
            this.session = await ort.InferenceSession.create(modelData);
            
            this.isInitialized = true;
            this.modelLoading = false;
            
            console.log('✅ ONNX 模型加载成功！');
            console.log('📊 输入名称:', this.session.inputNames);
            console.log('📊 输出名称:', this.session.outputNames);
            
            return true;
            
        } catch (error) {
            this.modelLoading = false;
            console.error('❌ 模型加载失败:', error);
            console.error('错误详情:', error.message);
            console.warn('⚠️ 将使用模拟检测模式');
            this.isInitialized = false;
            
            return false;
        }
    }
    
    /**
     * 初始化 ONNX 模型（从路径 - 备用方法）
     * @param {string} modelPath - 模型文件路径
     * @returns {Promise<boolean>} 是否成功初始化
     */
    async initModel(modelPath = 'best.onnx') {
        console.log('⚠️ 注意：HarmonyOS WebView 不支持直接加载 resource:// 文件');
        console.log('💡 请使用 initModelFromBuffer() 方法从 ArkTS 传递模型数据');
        console.warn('⚠️ 将使用模拟检测模式');
        return false;
    }
    
    /**
     * 执行检测
     * @param {string} imageBase64 - Base64 编码的图片
     * @returns {Promise<Object>} 检测结果
     */
    async detect(imageBase64) {
        console.log('🔍 开始检测，图片大小:', imageBase64.length);
        
        const startTime = Date.now();
        
        try {
            // 如果模型未初始化，使用模拟数据
            if (!this.isInitialized || !this.session) {
                console.warn('⚠️ 模型未初始化，使用模拟数据');
                return this.getMockDetections();
            }
            
            // 1. 加载图片
            const img = await this.loadImage(imageBase64);
            console.log('📸 图片加载成功:', img.width, 'x', img.height);
            
            // 2. 预处理
            const tensor = await this.preprocessImage(img);
            console.log('🔧 预处理完成，Tensor shape:', tensor.dims);
            
            // 3. 推理 (ONNX Runtime Web API)
            const inferenceStart = Date.now();
            
            // 准备输入 feeds
            const feeds = {};
            feeds[this.session.inputNames[0]] = tensor;
            
            // 执行推理
            const outputs = await this.session.run(feeds);
            
            // 获取输出（ONNX Runtime Web 返回的是对象）
            const locationsTensor = outputs[this.session.outputNames[0]];
            const confidencesTensor = outputs[this.session.outputNames[1]];
            
            console.log('⚡ 推理完成，耗时:', Date.now() - inferenceStart, 'ms');
            console.log('  - locations shape:', locationsTensor.dims, 'data length:', locationsTensor.data.length);
            console.log('  - confidences shape:', confidencesTensor.dims, 'data length:', confidencesTensor.data.length);
            
            // 后处理 - MobileNet SSD 格式
            const detections = this.postProcess(
                locationsTensor.data, 
                confidencesTensor.data,
                locationsTensor.dims,
                confidencesTensor.dims,
                img.width,
                img.height
            );
            
            console.log(`✅ 后处理完成，检测到 ${detections.length} 个目标`);
            
            return {
                success: true,
                detections: detections,
                inferenceTime: Date.now() - startTime,
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('❌ 检测失败:', error);
            return {
                success: false,
                error: error.message,
                detections: []  // 返回空数组避免前端报错
            };
        }
    }
    
    /**
     * 加载 Base64 图片
     * @param {string} base64 - Base64 编码的图片
     * @returns {Promise<HTMLImageElement>} 图片元素
     */
    loadImage(base64) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('图片加载失败'));
            
            // 处理 Base64 格式
            if (base64.startsWith('data:')) {
                img.src = base64;
            } else {
                img.src = 'data:image/jpeg;base64,' + base64;
            }
        });
    }
    
    /**
     * 预处理图片
     * @param {HTMLImageElement} img - 图片元素
     * @returns {onnx.Tensor} ONNX Tensor
     */
    async preprocessImage(img) {
        // 创建 Canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = this.inputSize;
        canvas.height = this.inputSize;
        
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
        
        // 创建 ONNX Runtime Web Tensor
        return new ort.Tensor('float32', data, [1, 3, this.inputSize, this.inputSize]);
    }
    
    /**
     * 后处理：解析 MobileNet SSD 模型输出
     * locations: [batch_size, 32]  - 可能是 [num_boxes * 4] 压缩格式
     * confidences: [batch_size, 8] - 可能是 [num_boxes, num_classes] 压缩格式
     */
    postProcess(locationsData, confidencesData, locDims, confDims, imgWidth, imgHeight) {
        const boxes = [];
        
        console.log(`🔧 MobileNet SSD 后处理:`);
        console.log(`  - locations: ${locDims.join('x')}, data length: ${locationsData.length}`);
        console.log(`  - confidences: ${confDims.join('x')}, data length: ${confidencesData.length}`);
        
        // 根据输出维度推断检测框数量
        // locations [32] 可能是 8 个框 * 4 个坐标
        const numBoxes = Math.floor(locationsData.length / 4);
        const numClasses = confidencesData.length / numBoxes;
        
        console.log(`  - 推断: ${numBoxes} 个框, ${numClasses} 个类别`);
        
        // 遍历所有检测框
        for (let i = 0; i < numBoxes; i++) {
            // 获取坐标 (可能是归一化的 [0, 1] 或绝对坐标)
            const x1 = locationsData[i * 4 + 0];
            const y1 = locationsData[i * 4 + 1];
            const x2 = locationsData[i * 4 + 2];
            const y2 = locationsData[i * 4 + 3];
            
            // 找到最大置信度的类别
            let maxConf = 0;
            let maxClass = 0;
            
            for (let c = 0; c < numClasses; c++) {
                const conf = confidencesData[i * numClasses + c];
                if (conf > maxConf) {
                    maxConf = conf;
                    maxClass = c;
                }
            }
            
            // 过滤低置信度
            if (maxConf > this.confidenceThreshold) {
                // 转换为实际坐标
                // 假设输出是归一化的 [0, 1]
                const width = (x2 - x1) * imgWidth;
                const height = (y2 - y1) * imgHeight;
                
                boxes.push({
                    x: x1 * imgWidth,
                    y: y1 * imgHeight,
                    width: width,
                    height: height,
                    confidence: maxConf,
                    classId: maxClass,
                    className: this.getClassName(maxClass)
                });
                
                console.log(`  📦 框${i}: [${x1.toFixed(3)}, ${y1.toFixed(3)}, ${x2.toFixed(3)}, ${y2.toFixed(3)}], 类别=${maxClass}(${this.getClassName(maxClass)}), 置信度=${maxConf.toFixed(3)}`);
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
     * @param {Array} boxes - 检测框数组
     * @returns {Array} 过滤后的检测框
     */
    applyNMS(boxes) {
        // 按置信度排序
        boxes.sort((a, b) => b.confidence - a.confidence);
        
        const keep = [];
        
        while (boxes.length > 0) {
            const best = boxes.shift();
            keep.push(best);
            
            boxes = boxes.filter(box => {
                // 不同类别不需要 NMS
                if (box.classId !== best.classId) {
                    return true;
                }
                
                const iou = this.calculateIOU(best, box);
                return iou < this.iouThreshold;
            });
        }
        
        return keep;
    }
    
    /**
     * 计算 IOU（交并比）
     * @param {Object} box1 - 检测框1
     * @param {Object} box2 - 检测框2
     * @returns {number} IOU 值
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
     * 获取类别名称
     * @param {number} classId - 类别ID
     * @returns {string} 类别名称
     */
    getClassName(classId) {
        if (classId >= 0 && classId < this.classNames.length) {
            return this.classNames[classId];
        }
        return '未知缺陷';
    }
    
    /**
     * 获取模拟检测结果
     * @returns {Object} 模拟的检测结果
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
                classId: 1,
                className: '磨损'
            }
        ];
        
        return {
            success: true,
            detections: mockDetections,
            inferenceTime: 100,
            totalTime: 100,
            message: '模拟检测（ONNX 模型未加载）'
        };
    }
    
    /**
     * 设置置信度阈值
     * @param {number} threshold - 阈值（0-1）
     */
    setConfidenceThreshold(threshold) {
        this.confidenceThreshold = threshold;
        console.log('📍 置信度阈值设置为:', threshold);
    }
    
    /**
     * 设置 IOU 阈值
     * @param {number} threshold - 阈值（0-1）
     */
    setIouThreshold(threshold) {
        this.iouThreshold = threshold;
        console.log('📍 IOU 阈值设置为:', threshold);
    }
}

// 创建全局实例
window.onnxDetector = new ONNXDetector();

// 页面加载完成后自动初始化模型
window.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 页面加载完成，准备初始化 ONNX 模型');
    
    // 尝试初始化模型
    try {
        const success = await window.onnxDetector.initModel();
        if (success) {
            console.log('✅ ONNX 模型初始化成功，可以开始检测！');
            
            // 通知页面模型已就绪
            if (window.onModelReady) {
                window.onModelReady();
            }
        } else {
            console.warn('⚠️ ONNX 模型初始化失败，将使用模拟检测');
        }
    } catch (error) {
        console.error('❌ 初始化过程出错:', error);
    }
});

console.log('📦 ONNX Detector 模块加载完成');
