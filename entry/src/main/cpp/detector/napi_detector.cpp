/**
 * NAPI 接口封装
 * 将 C++ 检测器暴露给 ArkTS
 */

#include "detector.h"
#include "image_utils.h"
#include "napi/native_api.h"
#include <hilog/log.h>
#include <string>

#undef LOG_TAG
#define LOG_TAG "NAPIDetector"

// 全局检测器实例
static BladeDefectDetector* g_detector = nullptr;

// 库加载时的日志（在任何其他代码之前）
namespace {
    struct LibraryLoader {
        LibraryLoader() {
            OH_LOG_INFO(LOG_APP, "🚀 libdetector.so 正在被加载...");
        }
        ~LibraryLoader() {
            OH_LOG_INFO(LOG_APP, "🔚 libdetector.so 正在被卸载...");
        }
    };
    static LibraryLoader g_loader;
}

/**
 * 初始化模型
 * JavaScript 调用: detector.initModel(modelPath)
 */
static napi_value InitModel(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1];
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    
    // 获取模型路径参数
    size_t strSize;
    napi_get_value_string_utf8(env, args[0], nullptr, 0, &strSize);
    char* modelPath = new char[strSize + 1];
    napi_get_value_string_utf8(env, args[0], modelPath, strSize + 1, &strSize);
    
    OH_LOG_INFO(LOG_APP, "NAPI: 初始化模型 %{public}s", modelPath);
    
    // 创建检测器实例
    if (!g_detector) {
        g_detector = new BladeDefectDetector();
    }
    
    // 加载模型
    bool success = g_detector->initModel(std::string(modelPath));
    delete[] modelPath;
    
    // 返回结果
    napi_value result;
    napi_get_boolean(env, success, &result);
    return result;
}

/**
 * 执行检测
 * JavaScript 调用: detector.detect(imageBase64)
 */
static napi_value Detect(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1];
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    
    // 获取 Base64 图片数据
    size_t strSize;
    napi_get_value_string_utf8(env, args[0], nullptr, 0, &strSize);
    char* base64Data = new char[strSize + 1];
    napi_get_value_string_utf8(env, args[0], base64Data, strSize + 1, &strSize);
    
    OH_LOG_INFO(LOG_APP, "NAPI: 执行检测，Base64数据长度 %{public}zu", strSize);
    
    // 1. 从 Base64 加载图片
    int width, height, channels;
    unsigned char* imageData = ImageProcessor::loadFromBase64(
        std::string(base64Data), &width, &height, &channels);
    
    delete[] base64Data;
    
    DetectionResult result;
    
    if (!imageData) {
        OH_LOG_ERROR(LOG_APP, "❌ NAPI: 图片加载失败");
        result.success = false;
        result.message = "图片加载失败";
    } else {
        OH_LOG_INFO(LOG_APP, "✅ NAPI: 图片加载成功 %{public}dx%{public}d", width, height);
        
        // 2. 执行检测
        if (g_detector) {
            result = g_detector->detect(imageData, width, height);
        } else {
            result.success = false;
            result.message = "检测器未初始化";
        }
        
        // 3. 释放图片数据
        ImageProcessor::freeImage(imageData);
    }
    
    // 构造返回对象
    napi_value resultObj;
    napi_create_object(env, &resultObj);
    
    // success 字段
    napi_value successValue;
    napi_get_boolean(env, result.success, &successValue);
    napi_set_named_property(env, resultObj, "success", successValue);
    
    // inferenceTime 字段
    napi_value timeValue;
    napi_create_double(env, result.inferenceTime, &timeValue);
    napi_set_named_property(env, resultObj, "inferenceTime", timeValue);
    
    // message 字段
    napi_value messageValue;
    napi_create_string_utf8(env, result.message.c_str(), 
                           NAPI_AUTO_LENGTH, &messageValue);
    napi_set_named_property(env, resultObj, "message", messageValue);
    
    // detections 数组
    napi_value detectionsArray;
    napi_create_array_with_length(env, result.detections.size(), &detectionsArray);
    
    for (size_t i = 0; i < result.detections.size(); i++) {
        const DetectionBox& box = result.detections[i];
        
        napi_value boxObj;
        napi_create_object(env, &boxObj);
        
        // x, y, width, height
        napi_value xValue, yValue, widthValue, heightValue;
        napi_create_double(env, box.x, &xValue);
        napi_create_double(env, box.y, &yValue);
        napi_create_double(env, box.width, &widthValue);
        napi_create_double(env, box.height, &heightValue);
        
        napi_set_named_property(env, boxObj, "x", xValue);
        napi_set_named_property(env, boxObj, "y", yValue);
        napi_set_named_property(env, boxObj, "width", widthValue);
        napi_set_named_property(env, boxObj, "height", heightValue);
        
        // confidence
        napi_value confValue;
        napi_create_double(env, box.confidence, &confValue);
        napi_set_named_property(env, boxObj, "confidence", confValue);
        
        // classId
        napi_value classIdValue;
        napi_create_int32(env, box.classId, &classIdValue);
        napi_set_named_property(env, boxObj, "classId", classIdValue);
        
        // className
        napi_value classNameValue;
        napi_create_string_utf8(env, box.className.c_str(), 
                               NAPI_AUTO_LENGTH, &classNameValue);
        napi_set_named_property(env, boxObj, "className", classNameValue);
        
        // 添加到数组
        napi_set_element(env, detectionsArray, i, boxObj);
    }
    
    napi_set_named_property(env, resultObj, "detections", detectionsArray);
    
    OH_LOG_INFO(LOG_APP, "NAPI: 检测完成，返回 %{public}zu 个结果", 
               result.detections.size());
    
    return resultObj;
}

/**
 * 设置置信度阈值
 */
static napi_value SetConfidenceThreshold(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1];
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    
    double threshold;
    napi_get_value_double(env, args[0], &threshold);
    
    if (g_detector) {
        g_detector->setConfidenceThreshold(static_cast<float>(threshold));
    }
    
    napi_value result;
    napi_get_undefined(env, &result);
    return result;
}

/**
 * 设置 IOU 阈值
 */
static napi_value SetIouThreshold(napi_env env, napi_callback_info info) {
    size_t argc = 1;
    napi_value args[1];
    napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
    
    double threshold;
    napi_get_value_double(env, args[0], &threshold);
    
    if (g_detector) {
        g_detector->setIouThreshold(static_cast<float>(threshold));
    }
    
    napi_value result;
    napi_get_undefined(env, &result);
    return result;
}

/**
 * 释放资源
 */
static napi_value Release(napi_env env, napi_callback_info info) {
    if (g_detector) {
        g_detector->release();
        delete g_detector;
        g_detector = nullptr;
    }
    
    napi_value result;
    napi_get_undefined(env, &result);
    return result;
}

/**
 * 模块初始化
 */
EXTERN_C_START
static napi_value Init(napi_env env, napi_value exports) {
    OH_LOG_INFO(LOG_APP, "📍 NAPI: Init 函数被调用");
    OH_LOG_INFO(LOG_APP, "NAPI: 初始化检测器模块");
    
    napi_property_descriptor desc[] = {
        {"initModel", nullptr, InitModel, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"detect", nullptr, Detect, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"setConfidenceThreshold", nullptr, SetConfidenceThreshold, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"setIouThreshold", nullptr, SetIouThreshold, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"release", nullptr, Release, nullptr, nullptr, nullptr, napi_default, nullptr}
    };
    
    napi_define_properties(env, exports, sizeof(desc) / sizeof(desc[0]), desc);
    return exports;
}
EXTERN_C_END

/**
 * 模块描述
 * 注意：nm_modname 应该是 "detector"（去掉 lib 前缀和 .so 后缀）
 */
static napi_module demoModule = {
    .nm_version = 1,
    .nm_flags = 0,
    .nm_filename = nullptr,
    .nm_register_func = Init,
    .nm_modname = "detector",
    .nm_priv = ((void*)0),
    .reserved = { 0 },
};

// 确保符号被导出
extern "C" __attribute__((constructor)) __attribute__((visibility("default"))) void RegisterDetectorModule(void) {
    OH_LOG_INFO(LOG_APP, "📍 NAPI: RegisterDetectorModule 构造函数被调用");
    napi_module_register(&demoModule);
    OH_LOG_INFO(LOG_APP, "📍 NAPI: napi_module_register 完成");
}
