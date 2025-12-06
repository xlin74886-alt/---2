/**
 * NNRt 推理模块
 * 直接使用底层 Neural Network Runtime 库进行推理
 */

#include <napi/native_api.h>
#include <hilog/log.h>
#include <dlfcn.h>
#include <vector>
#include <string>

#undef LOG_DOMAIN
#undef LOG_TAG
#define LOG_DOMAIN 0x3d00
#define LOG_TAG "NNRtInference"

// NNRt 函数指针类型定义（根据文档）
typedef int (*OH_NNModel_Construct_t)();
typedef int (*OH_NNModel_AddTensor_t)(int model, void* tensor);
typedef int (*OH_NNModel_Finish_t)(int model);
typedef int (*OH_NNCompilation_Construct_t)(int model);
typedef int (*OH_NNCompilation_SetDevice_t)(int compilation, int deviceId);
typedef int (*OH_NNCompilation_Build_t)(int compilation);
typedef int (*OH_NNExecutor_Construct_t)(int compilation);
typedef int (*OH_NNExecutor_SetInput_t)(int executor, int index, void* tensor);
typedef int (*OH_NNExecutor_Run_t)(int executor);
typedef int (*OH_NNExecutor_GetOutput_t)(int executor, int index, void* tensor);

// 全局变量
static void* g_nnrtHandle = nullptr;
static bool g_nnrtLoaded = false;

/**
 * 加载 NNRt 库
 */
static napi_value LoadNNRtLibrary(napi_env env, napi_callback_info info) {
    OH_LOG_INFO(LOG_APP, "尝试加载 NNRt 库...");
    
    napi_value result;
    
    // 尝试加载 libnnrt_proxy_2.0.z.so
    g_nnrtHandle = dlopen("libnnrt_proxy_2.0.z.so", RTLD_LAZY);
    
    if (g_nnrtHandle == nullptr) {
        OH_LOG_ERROR(LOG_APP, "❌ 无法加载 NNRt 库: %{public}s", dlerror());
        napi_get_boolean(env, false, &result);
        return result;
    }
    
    OH_LOG_INFO(LOG_APP, "✅ NNRt 库加载成功！");
    g_nnrtLoaded = true;
    
    // 尝试获取函数指针
    void* construct_func = dlsym(g_nnrtHandle, "OH_NNModel_Construct");
    if (construct_func != nullptr) {
        OH_LOG_INFO(LOG_APP, "✅ 找到 OH_NNModel_Construct 函数");
    } else {
        OH_LOG_WARN(LOG_APP, "⚠️ 未找到 OH_NNModel_Construct，可能需要其他函数名");
    }
    
    napi_get_boolean(env, true, &result);
    return result;
}

/**
 * 检查 NNRt 是否可用
 */
static napi_value CheckNNRtAvailable(napi_env env, napi_callback_info info) {
    napi_value result;
    napi_get_boolean(env, g_nnrtLoaded, &result);
    return result;
}

/**
 * 模块初始化
 */
EXTERN_C_START
static napi_value Init(napi_env env, napi_value exports) {
    OH_LOG_INFO(LOG_APP, "🚀 NNRt 推理模块初始化");
    
    // 导出函数
    napi_property_descriptor desc[] = {
        {"loadNNRtLibrary", nullptr, LoadNNRtLibrary, nullptr, nullptr, nullptr, napi_default, nullptr},
        {"checkNNRtAvailable", nullptr, CheckNNRtAvailable, nullptr, nullptr, nullptr, napi_default, nullptr}
    };
    
    napi_define_properties(env, exports, sizeof(desc) / sizeof(desc[0]), desc);
    
    return exports;
}
EXTERN_C_END

// 模块描述
static napi_module demoModule = {
    .nm_version = 1,
    .nm_flags = 0,
    .nm_filename = nullptr,
    .nm_register_func = Init,
    .nm_modname = "nnrtinference",
    .nm_priv = nullptr,
    .reserved = {0},
};

// 注册模块
extern "C" __attribute__((constructor)) void RegisterNNRtInferenceModule(void) {
    napi_module_register(&demoModule);
}
