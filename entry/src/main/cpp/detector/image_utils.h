/**
 * 图片处理工具
 * 轻量级实现，不依赖 OpenCV
 */

#ifndef IMAGE_UTILS_H
#define IMAGE_UTILS_H

#include <vector>
#include <string>

/**
 * Base64 解码
 */
class Base64 {
public:
    static std::string decode(const std::string& encoded);
    
private:
    static const std::string base64_chars;
    static inline bool is_base64(unsigned char c);
};

/**
 * 图片处理工具
 */
class ImageProcessor {
public:
    /**
     * 从 Base64 字符串加载图片
     * @param base64Data Base64 编码的图片（可以包含 data:image/jpeg;base64, 前缀）
     * @param width 输出：图片宽度
     * @param height 输出：图片高度
     * @param channels 输出：通道数
     * @return 原始像素数据（RGB 格式）
     */
    static unsigned char* loadFromBase64(const std::string& base64Data,
                                        int* width,
                                        int* height,
                                        int* channels);
    
    /**
     * Resize 图片（双线性插值）
     * @param input 输入图片数据
     * @param inputWidth 输入宽度
     * @param inputHeight 输入高度
     * @param outputWidth 输出宽度
     * @param outputHeight 输出高度
     * @param channels 通道数
     * @return Resize 后的图片数据
     */
    static std::vector<unsigned char> resize(const unsigned char* input,
                                            int inputWidth,
                                            int inputHeight,
                                            int outputWidth,
                                            int outputHeight,
                                            int channels);
    
    /**
     * 归一化并转换为 float（HWC → CHW）
     * @param input 输入图片数据（0-255）
     * @param width 宽度
     * @param height 高度
     * @param channels 通道数
     * @return 归一化并转换为 CHW 格式的 float 数据（0-1）
     */
    static std::vector<float> normalizeAndTranspose(const unsigned char* input,
                                                   int width,
                                                   int height,
                                                   int channels);
    
    /**
     * 释放图片数据
     */
    static void freeImage(unsigned char* data);

private:
    /**
     * 双线性插值
     */
    static unsigned char bilinearInterpolate(const unsigned char* input,
                                            int inputWidth,
                                            int inputHeight,
                                            int channels,
                                            float x,
                                            float y,
                                            int channel);
};

#endif // IMAGE_UTILS_H
