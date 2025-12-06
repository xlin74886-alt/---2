/**
 * AI 检测器封装
 * 准备接入 ONNX.js（在 WebView 中运行）
 */

console.info('📍 [NativeDetector] 模块初始化（等待接入 ONNX.js）');

export interface NativeDetectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  classId: number;
  className: string;
}

export interface NativeDetectionResult {
  success: boolean;
  detections: NativeDetectionBox[];
  inferenceTime?: number;
  message?: string;
}

export class NativeDetector {
  private static isInitialized: boolean = false;
  
  /**
   * 初始化模型
   * @param modelPath 模型文件路径（rawfile相对路径）
   * 注意：当前使用模拟数据，等待 ONNX.js 实现
   */
  static async init(modelPath: string): Promise<boolean> {
    console.info('📍 [NativeDetector] 初始化（模拟模式）:', modelPath);
    console.info('⏳ 等待 ONNX.js 实现，当前使用模拟检测');
    
    // 模拟初始化成功
    this.isInitialized = true;
    return true;
  }
  
  /**
   * 执行检测
   * @param imageBase64 Base64 编码的图片
   * @returns 检测结果
   */
  static async detect(imageBase64: string): Promise<NativeDetectionResult> {
    console.info('📍 [NativeDetector] 执行检测（模拟模式），图片大小:', imageBase64.length);
    
    if (!this.isInitialized) {
      console.warn('⚠️ 模型未初始化');
      return {
        success: false,
        detections: [],
        message: '模型未初始化'
      };
    }
    
    // 模拟检测延迟
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // 返回模拟的检测结果
    const mockDetections: NativeDetectionBox[] = [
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
    
    console.info('✅ 模拟检测完成，检测到', mockDetections.length, '个缺陷');
    
    return {
      success: true,
      detections: mockDetections,
      inferenceTime: 100,
      message: '模拟检测（等待 ONNX.js 实现）'
    };
  }
  
  /**
   * 设置置信度阈值
   */
  static setConfidenceThreshold(threshold: number): void {
    console.info('📍 [NativeDetector] 设置置信度阈值:', threshold, '（模拟模式）');
    // 等待 ONNX.js 实现
  }
  
  /**
   * 设置 IOU 阈值
   */
  static setIouThreshold(threshold: number): void {
    console.info('📍 [NativeDetector] 设置 IOU 阈值:', threshold, '（模拟模式）');
    // 等待 ONNX.js 实现
  }
  
  /**
   * 释放资源
   */
  static release(): void {
    console.info('📍 [NativeDetector] 释放资源（模拟模式）');
    this.isInitialized = false;
    // 等待 ONNX.js 实现
  }
}
