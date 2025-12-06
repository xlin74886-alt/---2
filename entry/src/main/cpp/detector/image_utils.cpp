/**
 * 图片处理工具实现
 */

#include "image_utils.h"
#include <cmath>
#include <algorithm>
#include <hilog/log.h>

#undef LOG_TAG
#define LOG_TAG "ImageUtils"

// stb_image 单头文件库（图片解码）
#define STB_IMAGE_IMPLEMENTATION
#define STBI_ONLY_JPEG
#define STBI_ONLY_PNG
#include "stb_image.h"

//=============================================================================
// Base64 解码
//=============================================================================

const std::string Base64::base64_chars = 
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "abcdefghijklmnopqrstuvwxyz"
    "0123456789+/";

inline bool Base64::is_base64(unsigned char c) {
    return (isalnum(c) || (c == '+') || (c == '/'));
}

std::string Base64::decode(const std::string& encoded_string) {
    int in_len = encoded_string.size();
    int i = 0;
    int j = 0;
    int in_ = 0;
    unsigned char char_array_4[4], char_array_3[3];
    std::string ret;

    while (in_len-- && (encoded_string[in_] != '=') && is_base64(encoded_string[in_])) {
        char_array_4[i++] = encoded_string[in_]; in_++;
        if (i == 4) {
            for (i = 0; i < 4; i++)
                char_array_4[i] = base64_chars.find(char_array_4[i]);

            char_array_3[0] = (char_array_4[0] << 2) + ((char_array_4[1] & 0x30) >> 4);
            char_array_3[1] = ((char_array_4[1] & 0xf) << 4) + ((char_array_4[2] & 0x3c) >> 2);
            char_array_3[2] = ((char_array_4[2] & 0x3) << 6) + char_array_4[3];

            for (i = 0; (i < 3); i++)
                ret += char_array_3[i];
            i = 0;
        }
    }

    if (i) {
        for (j = i; j < 4; j++)
            char_array_4[j] = 0;

        for (j = 0; j < 4; j++)
            char_array_4[j] = base64_chars.find(char_array_4[j]);

        char_array_3[0] = (char_array_4[0] << 2) + ((char_array_4[1] & 0x30) >> 4);
        char_array_3[1] = ((char_array_4[1] & 0xf) << 4) + ((char_array_4[2] & 0x3c) >> 2);
        char_array_3[2] = ((char_array_4[2] & 0x3) << 6) + char_array_4[3];

        for (j = 0; (j < i - 1); j++) ret += char_array_3[j];
    }

    return ret;
}

//=============================================================================
// 图片加载和处理
//=============================================================================

unsigned char* ImageProcessor::loadFromBase64(
    const std::string& base64Data,
    int* width,
    int* height,
    int* channels) {
    
    OH_LOG_INFO(LOG_APP, "ImageProcessor: 开始从 Base64 加载图片");
    
    try {
        // 1. 移除 data:image/...;base64, 前缀（如果有）
        std::string pureBase64 = base64Data;
        size_t commaPos = base64Data.find(',');
        if (commaPos != std::string::npos) {
            pureBase64 = base64Data.substr(commaPos + 1);
            OH_LOG_INFO(LOG_APP, "去除 Base64 前缀");
        }
        
        // 2. Base64 解码
        OH_LOG_INFO(LOG_APP, "解码 Base64, 长度: %{public}zu", pureBase64.length());
        std::string decoded = Base64::decode(pureBase64);
        OH_LOG_INFO(LOG_APP, "Base64 解码完成, 大小: %{public}zu 字节", decoded.length());
        
        // 3. 使用 stb_image 解码图片
        unsigned char* imageData = stbi_load_from_memory(
            reinterpret_cast<const unsigned char*>(decoded.data()),
            decoded.length(),
            width, height, channels, 3);  // 强制 RGB
        
        if (imageData) {
            OH_LOG_INFO(LOG_APP, "✅ 图片解码成功: %{public}dx%{public}d, %{public}d 通道",
                       *width, *height, *channels);
            return imageData;
        } else {
            OH_LOG_ERROR(LOG_APP, "❌ stb_image 解码失败");
            return nullptr;
        }
        
    } catch (const std::exception& e) {
        OH_LOG_ERROR(LOG_APP, "loadFromBase64 异常: %{public}s", e.what());
        return nullptr;
    }
}

void ImageProcessor::freeImage(unsigned char* data) {
    if (data) {
        stbi_image_free(data);
    }
}

//=============================================================================
// Resize（双线性插值）
//=============================================================================

unsigned char ImageProcessor::bilinearInterpolate(
    const unsigned char* input,
    int inputWidth,
    int inputHeight,
    int channels,
    float x,
    float y,
    int channel) {
    
    // 边界处理
    x = std::max(0.0f, std::min(x, inputWidth - 1.0f));
    y = std::max(0.0f, std::min(y, inputHeight - 1.0f));
    
    int x1 = static_cast<int>(x);
    int y1 = static_cast<int>(y);
    int x2 = std::min(x1 + 1, inputWidth - 1);
    int y2 = std::min(y1 + 1, inputHeight - 1);
    
    float dx = x - x1;
    float dy = y - y1;
    
    // 获取四个邻近像素
    int idx11 = (y1 * inputWidth + x1) * channels + channel;
    int idx21 = (y1 * inputWidth + x2) * channels + channel;
    int idx12 = (y2 * inputWidth + x1) * channels + channel;
    int idx22 = (y2 * inputWidth + x2) * channels + channel;
    
    // 双线性插值
    float value = (1 - dx) * (1 - dy) * input[idx11] +
                  dx * (1 - dy) * input[idx21] +
                  (1 - dx) * dy * input[idx12] +
                  dx * dy * input[idx22];
    
    return static_cast<unsigned char>(value);
}

std::vector<unsigned char> ImageProcessor::resize(
    const unsigned char* input,
    int inputWidth,
    int inputHeight,
    int outputWidth,
    int outputHeight,
    int channels) {
    
    OH_LOG_INFO(LOG_APP, "Resize: %{public}dx%{public}d -> %{public}dx%{public}d",
               inputWidth, inputHeight, outputWidth, outputHeight);
    
    std::vector<unsigned char> output(outputWidth * outputHeight * channels);
    
    float scaleX = static_cast<float>(inputWidth) / outputWidth;
    float scaleY = static_cast<float>(inputHeight) / outputHeight;
    
    for (int y = 0; y < outputHeight; y++) {
        for (int x = 0; x < outputWidth; x++) {
            float srcX = x * scaleX;
            float srcY = y * scaleY;
            
            for (int c = 0; c < channels; c++) {
                int outIdx = (y * outputWidth + x) * channels + c;
                output[outIdx] = bilinearInterpolate(
                    input, inputWidth, inputHeight, channels,
                    srcX, srcY, c);
            }
        }
    }
    
    OH_LOG_INFO(LOG_APP, "Resize 完成");
    return output;
}

//=============================================================================
// 归一化和转置（HWC → CHW）
//=============================================================================

std::vector<float> ImageProcessor::normalizeAndTranspose(
    const unsigned char* input,
    int width,
    int height,
    int channels) {
    
    OH_LOG_INFO(LOG_APP, "归一化和转置: %{public}dx%{public}d, %{public}d 通道",
               width, height, channels);
    
    int totalSize = width * height * channels;
    std::vector<float> output(totalSize);
    
    // HWC → CHW 同时归一化
    for (int c = 0; c < channels; c++) {
        for (int h = 0; h < height; h++) {
            for (int w = 0; w < width; w++) {
                // HWC 索引
                int hwcIdx = (h * width + w) * channels + c;
                // CHW 索引
                int chwIdx = c * (height * width) + h * width + w;
                
                // 归一化到 [0, 1]
                output[chwIdx] = static_cast<float>(input[hwcIdx]) / 255.0f;
            }
        }
    }
    
    OH_LOG_INFO(LOG_APP, "归一化和转置完成");
    return output;
}
