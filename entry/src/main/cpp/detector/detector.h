/**
 * 叶片缺陷检测器 - C++ 头文件
 * 使用 ONNX Runtime 进行推理
 */

#ifndef DETECTOR_H
#define DETECTOR_H

#include <string>
#include <vector>
#include <memory>

// 检测框结构
struct DetectionBox {
    float x;           // 左上角 x 坐标
    float y;           // 左上角 y 坐标
    float width;       // 宽度
    float height;      // 高度
    float confidence;  // 置信度
    int classId;       // 类别ID
    std::string className;  // 类别名称
};

// 检测结果
struct DetectionResult {
    bool success;
    std::vector<DetectionBox> detections;
    float inferenceTime;  // 推理耗时(ms)
    std::string message;
};

/**
 * 叶片缺陷检测器类
 */
class BladeDefectDetector {
public:
    BladeDefectDetector();
    ~BladeDefectDetector();
    
    /**
     * 初始化模型
     * @param modelPath 模型文件路径
     * @return 是否成功
     */
    bool initModel(const std::string& modelPath);
    
    /**
     * 执行检测
     * @param imageData 图片数据 (RGB, HWC 格式)
     * @param width 图片宽度
     * @param height 图片高度
     * @return 检测结果
     */
    DetectionResult detect(const unsigned char* imageData, int width, int height);
    
    /**
     * 释放模型资源
     */
    void release();
    
    /**
     * 设置置信度阈值
     */
    void setConfidenceThreshold(float threshold);
    
    /**
     * 设置 IOU 阈值
     */
    void setIouThreshold(float threshold);

private:
    // ONNX Runtime 会话和环境
    void* env_;
    void* session_;
    void* sessionOptions_;
    
    // 模型参数
    int inputWidth_;
    int inputHeight_;
    float confidenceThreshold_;
    float iouThreshold_;
    
    // 类别名称
    std::vector<std::string> classNames_;
    
    /**
     * 图片预处理
     */
    std::vector<float> preprocessImage(const unsigned char* imageData, 
                                      int width, int height);
    
    /**
     * 后处理：解析模型输出
     */
    std::vector<DetectionBox> postprocess(float* output, 
                                         int outputSize,
                                         int originalWidth,
                                         int originalHeight);
    
    /**
     * NMS (非极大值抑制)
     */
    std::vector<DetectionBox> applyNMS(std::vector<DetectionBox>& boxes);
    
    /**
     * 计算 IOU
     */
    float calculateIOU(const DetectionBox& box1, const DetectionBox& box2);
};

#endif // DETECTOR_H
