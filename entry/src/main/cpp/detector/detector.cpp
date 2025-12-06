/**
 * 叶片缺陷检测器 - C++ 实现
 */

#include "detector.h"
#include "image_utils.h"
#include <algorithm>
#include <cmath>
#include <chrono>
#include <hilog/log.h>

// 日志标签（先取消系统定义）
#undef LOG_TAG
#undef LOG_DOMAIN
#define LOG_TAG "BladeDetector"
#define LOG_DOMAIN 0x3D00

// ONNX Runtime 头文件
#ifdef USE_ONNX_RUNTIME
#if USE_ONNX_RUNTIME == 1
    #include <onnxruntime_cxx_api.h>
    #define HAS_ONNX_RUNTIME 1
#else
    #define HAS_ONNX_RUNTIME 0
#endif
#else
    #define HAS_ONNX_RUNTIME 0
#endif

BladeDefectDetector::BladeDefectDetector() 
    : env_(nullptr)
    , session_(nullptr)
    , sessionOptions_(nullptr)
    , inputWidth_(640)
    , inputHeight_(640)
    , confidenceThreshold_(0.5f)
    , iouThreshold_(0.45f) {
    
    // 初始化类别名称
    classNames_ = {"裂纹", "磨损", "腐蚀", "变形"};
    
    OH_LOG_INFO(LOG_APP, "BladeDefectDetector 构造完成");
}

BladeDefectDetector::~BladeDefectDetector() {
    release();
}

bool BladeDefectDetector::initModel(const std::string& modelPath) {
    try {
        OH_LOG_INFO(LOG_APP, "📦 开始加载模型: %{public}s", modelPath.c_str());
        
#if HAS_ONNX_RUNTIME
        // 使用真实的 ONNX Runtime
        OH_LOG_INFO(LOG_APP, "🚀 使用 ONNX Runtime 真实推理");
        
        // 创建环境
        Ort::Env* env = new Ort::Env(ORT_LOGGING_LEVEL_WARNING, "BladeDetection");
        env_ = env;
        
        // 创建会话选项
        Ort::SessionOptions* sessionOptions = new Ort::SessionOptions();
        sessionOptions->SetIntraOpNumThreads(4);
        sessionOptions->SetGraphOptimizationLevel(GraphOptimizationLevel::ORT_ENABLE_EXTENDED);
        sessionOptions_ = sessionOptions;
        
        // 创建会话
        Ort::Session* session = new Ort::Session(*env, modelPath.c_str(), *sessionOptions);
        session_ = session;
        
        OH_LOG_INFO(LOG_APP, "✅ ONNX Runtime 模型加载成功");
        return true;
#else
        // 使用模拟推理
        OH_LOG_WARN(LOG_APP, "⚠️ 使用模拟推理（ONNX Runtime 未集成）");
        OH_LOG_INFO(LOG_APP, "💡 提示：下载 libonnxruntime.so 后即可启用真实推理");
        return true;
#endif
        
    } catch (const std::exception& e) {
        OH_LOG_ERROR(LOG_APP, "❌ 模型加载失败: %{public}s", e.what());
        return false;
    }
}

void BladeDefectDetector::release() {
#if HAS_ONNX_RUNTIME
    if (session_) {
        delete static_cast<Ort::Session*>(session_);
        session_ = nullptr;
    }
    if (sessionOptions_) {
        delete static_cast<Ort::SessionOptions*>(sessionOptions_);
        sessionOptions_ = nullptr;
    }
    if (env_) {
        delete static_cast<Ort::Env*>(env_);
        env_ = nullptr;
    }
#endif
    
    OH_LOG_INFO(LOG_APP, "✅ 模型资源已释放");
}

std::vector<float> BladeDefectDetector::preprocessImage(
    const unsigned char* imageData, 
    int width, 
    int height) {
    
    OH_LOG_INFO(LOG_APP, "🔄 预处理图片: %{public}dx%{public}d → %{public}dx%{public}d",
               width, height, inputWidth_, inputHeight_);
    
    try {
        // 1. Resize 到模型输入尺寸 (640x640)
        std::vector<unsigned char> resized;
        if (width != inputWidth_ || height != inputHeight_) {
            OH_LOG_INFO(LOG_APP, "  步骤1: Resize 图片");
            resized = ImageProcessor::resize(
                imageData, width, height,
                inputWidth_, inputHeight_, 3);
        } else {
            // 已经是正确尺寸，直接复制
            resized.assign(imageData, imageData + width * height * 3);
        }
        
        // 2. 归一化 (0-255 → 0-1) 并转换为 CHW 格式
        OH_LOG_INFO(LOG_APP, "  步骤2: 归一化和转置 (HWC→CHW)");
        std::vector<float> output = ImageProcessor::normalizeAndTranspose(
            resized.data(), inputWidth_, inputHeight_, 3);
        
        OH_LOG_INFO(LOG_APP, "✅ 预处理完成，输出形状: [1, 3, %{public}d, %{public}d]",
                   inputWidth_, inputHeight_);
        return output;
        
    } catch (const std::exception& e) {
        OH_LOG_ERROR(LOG_APP, "❌ 预处理失败: %{public}s", e.what());
        // 返回空向量表示失败
        return std::vector<float>();
    }
}

DetectionResult BladeDefectDetector::detect(
    const unsigned char* imageData, 
    int width, 
    int height) {
    
    DetectionResult result;
    result.success = false;
    
    try {
        auto startTime = std::chrono::high_resolution_clock::now();
        
        OH_LOG_INFO(LOG_APP, "开始检测图片: %{public}dx%{public}d", width, height);
        
        // 1. 预处理
        std::vector<float> inputTensor = preprocessImage(imageData, width, height);
        
        // 2. 模型推理
        OH_LOG_INFO(LOG_APP, "🚀 执行模型推理...");
        
        float* outputData = nullptr;
        int outputSize = 0;
        
#if HAS_ONNX_RUNTIME
        // 使用真实的 ONNX Runtime 推理
        OH_LOG_INFO(LOG_APP, "使用 ONNX Runtime 真实推理");
        
        // 准备输入
        std::vector<int64_t> inputShape = {1, 3, inputHeight_, inputWidth_};
        Ort::MemoryInfo memoryInfo = Ort::MemoryInfo::CreateCpu(
            OrtAllocatorType::OrtArenaAllocator, OrtMemType::OrtMemTypeDefault);
        
        Ort::Value inputTensorOrt = Ort::Value::CreateTensor<float>(
            memoryInfo, inputTensor.data(), inputTensor.size(),
            inputShape.data(), inputShape.size());
        
        // 执行推理
        const char* inputNames[] = {"images"};
        const char* outputNames[] = {"output0"};
        
        auto outputTensors = static_cast<Ort::Session*>(session_)->Run(
            Ort::RunOptions{nullptr}, 
            inputNames, &inputTensorOrt, 1,
            outputNames, 1);
        
        // 获取输出
        outputData = outputTensors[0].GetTensorMutableData<float>();
        auto outputShape = outputTensors[0].GetTensorTypeAndShapeInfo().GetShape();
        outputSize = 1;
        for (auto dim : outputShape) outputSize *= dim;
        
        OH_LOG_INFO(LOG_APP, "✅ 推理完成，输出大小: %{public}d", outputSize);
        
        // 3. 后处理
        result.detections = postprocess(outputData, outputSize, width, height);
#else
        // 使用模拟推理输出
        OH_LOG_WARN(LOG_APP, "⚠️ 使用模拟推理数据");
        std::vector<float> mockOutput = {
            0.3f, 0.4f, 0.2f, 0.25f, 0.89f,  // x_center, y_center, w, h, conf
            1.0f, 0.0f, 0.0f, 0.0f,           // class scores
            0.7f, 0.5f, 0.15f, 0.2f, 0.76f,
            0.0f, 1.0f, 0.0f, 0.0f
        };
        
        // 3. 后处理
        result.detections = postprocess(mockOutput.data(), mockOutput.size(), width, height);
#endif
        
        auto endTime = std::chrono::high_resolution_clock::now();
        result.inferenceTime = std::chrono::duration<float, std::milli>(
            endTime - startTime).count();
        
        result.success = true;
        result.message = "检测完成";
        
        OH_LOG_INFO(LOG_APP, "检测完成，找到 %{public}d 个目标，耗时 %.2f ms", 
                   result.detections.size(), result.inferenceTime);
        
    } catch (const std::exception& e) {
        OH_LOG_ERROR(LOG_APP, "检测失败: %{public}s", e.what());
        result.success = false;
        result.message = e.what();
    }
    
    return result;
}

std::vector<DetectionBox> BladeDefectDetector::postprocess(
    float* output, 
    int outputSize,
    int originalWidth,
    int originalHeight) {
    
    OH_LOG_INFO(LOG_APP, "开始后处理...");
    
    std::vector<DetectionBox> boxes;
    
    // 解析 YOLO 输出格式
    // 假设每个检测: [x_center, y_center, width, height, confidence, class_scores...]
    int numClasses = classNames_.size();
    int stride = 5 + numClasses;  // x, y, w, h, conf + class scores
    
    for (int i = 0; i + stride <= outputSize; i += stride) {
        float confidence = output[i + 4];
        
        // 应用置信度阈值
        if (confidence < confidenceThreshold_) {
            continue;
        }
        
        // 找到最大类别得分
        int maxClassId = 0;
        float maxClassScore = output[i + 5];
        for (int j = 1; j < numClasses; j++) {
            if (output[i + 5 + j] > maxClassScore) {
                maxClassScore = output[i + 5 + j];
                maxClassId = j;
            }
        }
        
        float finalConfidence = confidence * maxClassScore;
        if (finalConfidence < confidenceThreshold_) {
            continue;
        }
        
        // 转换坐标：归一化坐标 -> 像素坐标
        float xCenter = output[i];
        float yCenter = output[i + 1];
        float width = output[i + 2];
        float height = output[i + 3];
        
        DetectionBox box;
        box.x = (xCenter - width / 2.0f) * originalWidth;
        box.y = (yCenter - height / 2.0f) * originalHeight;
        box.width = width * originalWidth;
        box.height = height * originalHeight;
        box.confidence = finalConfidence;
        box.classId = maxClassId;
        box.className = (maxClassId < classNames_.size()) ? 
                       classNames_[maxClassId] : "未知";
        
        boxes.push_back(box);
    }
    
    // 应用 NMS
    boxes = applyNMS(boxes);
    
    OH_LOG_INFO(LOG_APP, "后处理完成，保留 %{public}d 个检测框", boxes.size());
    return boxes;
}

std::vector<DetectionBox> BladeDefectDetector::applyNMS(
    std::vector<DetectionBox>& boxes) {
    
    // 按置信度排序
    std::sort(boxes.begin(), boxes.end(), 
             [](const DetectionBox& a, const DetectionBox& b) {
                 return a.confidence > b.confidence;
             });
    
    std::vector<DetectionBox> result;
    std::vector<bool> suppressed(boxes.size(), false);
    
    for (size_t i = 0; i < boxes.size(); i++) {
        if (suppressed[i]) continue;
        
        result.push_back(boxes[i]);
        
        for (size_t j = i + 1; j < boxes.size(); j++) {
            if (suppressed[j]) continue;
            
            float iou = calculateIOU(boxes[i], boxes[j]);
            if (iou > iouThreshold_) {
                suppressed[j] = true;
            }
        }
    }
    
    return result;
}

float BladeDefectDetector::calculateIOU(
    const DetectionBox& box1, 
    const DetectionBox& box2) {
    
    float x1 = std::max(box1.x, box2.x);
    float y1 = std::max(box1.y, box2.y);
    float x2 = std::min(box1.x + box1.width, box2.x + box2.width);
    float y2 = std::min(box1.y + box1.height, box2.y + box2.height);
    
    float intersection = std::max(0.0f, x2 - x1) * std::max(0.0f, y2 - y1);
    float area1 = box1.width * box1.height;
    float area2 = box2.width * box2.height;
    float unionArea = area1 + area2 - intersection;
    
    return (unionArea > 0) ? (intersection / unionArea) : 0.0f;
}

void BladeDefectDetector::setConfidenceThreshold(float threshold) {
    confidenceThreshold_ = threshold;
    OH_LOG_INFO(LOG_APP, "置信度阈值设置为: %.2f", threshold);
}

void BladeDefectDetector::setIouThreshold(float threshold) {
    iouThreshold_ = threshold;
    OH_LOG_INFO(LOG_APP, "IOU 阈值设置为: %.2f", threshold);
}
