# CMake 最低版本
cmake_minimum_required(VERSION 3.4.1)

# 项目名称
project(detector)

# 设置 C++ 标准
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# 检测架构
message(STATUS "目标架构: ${ANDROID_ABI}")

# 源文件
set(DETECTOR_SOURCES
    detector/detector.cpp
    detector/napi_detector.cpp
    detector/image_utils.cpp
)

# ONNX Runtime 配置
set(ONNXRUNTIME_DIR "${CMAKE_CURRENT_SOURCE_DIR}/libs/onnxruntime")
set(ONNXRUNTIME_INCLUDE "${ONNXRUNTIME_DIR}/include/onnxruntime/core/session")
set(ONNXRUNTIME_LIB "${ONNXRUNTIME_DIR}/lib/libonnxruntime.so")

# 头文件
include_directories(
    ${CMAKE_CURRENT_SOURCE_DIR}/detector
    ${ONNXRUNTIME_INCLUDE}
)

# 创建共享库
add_library(detector SHARED ${DETECTOR_SOURCES})

# 设置编译选项 - 确保符号可见性
target_compile_options(detector PRIVATE
    -fvisibility=default
    -fexceptions
    -frtti
)

# 设置链接选项
set_target_properties(detector PROPERTIES
    LINK_FLAGS "-Wl,--export-dynamic"
)

# 链接系统库
target_link_libraries(detector PUBLIC
    hilog_ndk.z
    ace_napi.z
)

# 根据架构链接 ONNX Runtime
if(ANDROID_ABI STREQUAL "arm64-v8a" OR ANDROID_ABI STREQUAL "riscv64")
    if(EXISTS ${ONNXRUNTIME_LIB})
        message(STATUS "✅ [${ANDROID_ABI}] 找到 ONNX Runtime 库: ${ONNXRUNTIME_LIB}")
        target_link_libraries(detector PUBLIC ${ONNXRUNTIME_LIB})
        target_compile_definitions(detector PRIVATE USE_ONNX_RUNTIME=1)
    else()
        message(WARNING "⚠️ [${ANDROID_ABI}] 未找到 ONNX Runtime 库，将使用模拟推理")
        message(STATUS "请下载 libonnxruntime.so 并放置到: ${ONNXRUNTIME_DIR}/lib/")
        target_compile_definitions(detector PRIVATE USE_ONNX_RUNTIME=0)
    endif()
else()
    # 其他架构不链接 ONNX Runtime，使用模拟推理
    message(STATUS "⚠️ [${ANDROID_ABI}] 非 ARM64/RISC-V 架构，使用模拟推理")
    target_compile_definitions(detector PRIVATE USE_ONNX_RUNTIME=0)
endif()
