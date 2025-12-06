/**
 * 叶片检测页面 - 鸿蒙原生实现
 * 支持从 dayu800 文件夹选择图片或使用系统图片选择器
 */

import web_webview from '@ohos.web.webview';
import { ImagePickerUtil } from '../utils/ImagePickerUtil';
import { NativeDetector, NativeDetectionResult } from '../utils/NativeDetector';
import promptAction from '@ohos.promptAction';
import { common } from '@kit.AbilityKit';

@Entry
@Component
struct BladeInspection {
  private webController: web_webview.WebviewController = new web_webview.WebviewController();
  @State imageList: string[] = []; // dayu800 文件夹中的图片列表
  @State isLoading: boolean = false;
  @State showImageSelector: boolean = false; // 是否显示图片选择对话框
  
  /**
   * 页面加载时获取 dayu800 文件夹中的图片列表并加载模型
   */
  async aboutToAppear() {
    console.info('📍 [DEBUG] BladeInspection aboutToAppear 开始');
    
    // 加载图片列表
    await this.loadDayu800Images();
    
    console.info('📍 [DEBUG] 开始加载 Native 模型');
    
    // 加载 AI 模型（Native C++）
    try {
      console.info('📍 [DEBUG] 调用 NativeDetector.init');
      const success = await NativeDetector.init('models/best.onnx');
      console.info('📍 [DEBUG] NativeDetector.init 返回:', success);
      
      if (success) {
        console.info('✅ Native AI 模型加载成功');
        // 设置检测参数
        NativeDetector.setConfidenceThreshold(0.5);
        NativeDetector.setIouThreshold(0.45);
      } else {
        console.warn('⚠️ Native 模型加载失败，将使用模拟数据');
      }
    } catch (err) {
      console.error('❌ Native 模型加载异常:', JSON.stringify(err));
      console.error('❌ 错误详情:', err);
      promptAction.showToast({
        message: 'AI 模型加载失败（将使用模拟数据）',
        duration: 2000
      });
    }
    
    console.info('📍 [DEBUG] aboutToAppear 完成');
  }
  
  /**
   * 页面销毁时释放模型
   */
  aboutToDisappear() {
    NativeDetector.release();
  }
  
  /**
   * 加载 dayu800 文件夹中的图片
   */
  async loadDayu800Images() {
    try {
      this.imageList = await ImagePickerUtil.getImagesFromDayu800();
      console.info(`找到 ${this.imageList.length} 张图片`);
    } catch (err) {
      console.error('加载图片列表失败:', JSON.stringify(err));
      promptAction.showToast({
        message: '加载图片列表失败',
        duration: 2000
      });
    }
  }
  
  /**
   * 从 dayu800 文件夹选择图片
   */
  selectFromDayu800() {
    if (this.imageList.length === 0) {
      // dayu800 文件夹为空，直接打开相册选择
      console.info('⚠️ dayu800 文件夹为空，直接打开相册选择');
      promptAction.showToast({
        message: 'dayu800 文件夹为空，正在打开相册...',
        duration: 2000
      });
      // 直接调用相册选择
      this.pickFromGallery();
      return;
    }
    
    // 显示图片选择对话框
    this.showImageSelector = true;
  }
  
  /**
   * 选择指定的图片并加载到 WebView
   */
  async selectImage(imagePath: string) {
    this.showImageSelector = false;
    this.isLoading = true;
    
    try {
      // 检查文件大小
      const sizeMB = ImagePickerUtil.getFileSizeMB(imagePath);
      if (sizeMB > 10) {
        promptAction.showToast({
          message: `图片过大: ${sizeMB.toFixed(2)}MB，建议小于10MB`,
          duration: 3000
        });
        this.isLoading = false;
        return;
      }
      
      // 读取图片为 base64
      const base64Data = await ImagePickerUtil.readImageAsBase64(imagePath);
      const fileName = ImagePickerUtil.getFileName(imagePath);
      
      // 调用 WebView 中的 JavaScript 接口加载图片
      const script = `window.loadImageFromBase64('${base64Data}', '${fileName}')`;
      this.webController.runJavaScript(script);
      
      promptAction.showToast({
        message: `已加载: ${fileName}，正在检测...`,
        duration: 2000
      });
      
      // 执行 AI 检测
      await this.performDetection(base64Data);
      
    } catch (err) {
      console.error('加载图片失败:', JSON.stringify(err));
      promptAction.showToast({
        message: '加载图片失败',
        duration: 2000
      });
    } finally {
      this.isLoading = false;
    }
  }
  
  /**
   * 执行 AI 检测
   * @param imageBase64 Base64 编码的图片
   */
  async performDetection(imageBase64: string) {
    console.info('📍 [DEBUG] performDetection 被调用，Base64长度:', imageBase64.length);
    
    try {
      console.info('🔮 开始 Native AI 检测...');
      console.info('📍 [DEBUG] 准备调用 NativeDetector.detect');
      
      // 调用 C++ Native 模型推理
      const result: NativeDetectionResult = await NativeDetector.detect(imageBase64);
      
      console.info('📍 [DEBUG] NativeDetector.detect 返回:', JSON.stringify(result));
      
      if (result.success && result.detections.length > 0) {
        // 将检测结果发送到 WebView
        const detectionsJson = JSON.stringify(result.detections);
        const script = `window.displayDetectionResults(${detectionsJson})`;
        this.webController.runJavaScript(script);
        
        console.info('✅ 检测完成，发现', result.detections.length, '个缺陷');
        promptAction.showToast({
          message: `检测完成：发现 ${result.detections.length} 个缺陷`,
          duration: 3000
        });
      } else {
        // 未检测到缺陷
        const script = `window.displayDetectionResults([])`;
        this.webController.runJavaScript(script);
        
        promptAction.showToast({
          message: '检测完成：未发现缺陷 ✓',
          duration: 2000
        });
      }
      
    } catch (err) {
      console.error('❌ AI 检测失败:', JSON.stringify(err));
      promptAction.showToast({
        message: '检测失败，请重试',
        duration: 2000
      });
    }
  }
  
  /**
   * 使用系统图片选择器
   */
  async pickFromGallery() {
    this.isLoading = true;
    
    try {
      const uri = await ImagePickerUtil.pickImageFromGallery();
      
      if (uri) {
        const base64Data = await ImagePickerUtil.readImageFromUri(uri);
        const fileName = ImagePickerUtil.getFileName(uri);
        
        // 尝试复制到 dayu800 文件夹
        try {
          await ImagePickerUtil.copyImageToDayu800(uri, fileName);
          console.info('✅ 图片已保存到 dayu800 文件夹');
          await this.loadDayu800Images();
        } catch (copyErr) {
          console.warn('⚠️ 保存到 dayu800 失败，但不影响使用:', JSON.stringify(copyErr));
        }
        
        const script = `window.loadImageFromBase64('${base64Data}', '${fileName}')`;
        this.webController.runJavaScript(script);
        promptAction.showToast({
          message: `✅ 已加载: ${fileName}，正在检测...`,
          duration: 2000
        });
        
        // 执行 AI 检测
        await this.performDetection(base64Data);
      }
      
    } catch (err) {
      console.error('❌ 选择图片失败:', JSON.stringify(err));
      promptAction.showToast({
        message: '选择图片失败',
        duration: 2000
      });
    } finally {
      this.isLoading = false;
    }
  }
  
  build() {
    Stack() {
      // WebView 显示检测页面
      Web({ 
        src: $rawfile('wind_monitor/blade-inspection.html'),
        controller: this.webController 
      })
      .width('100%')
      .height('100%')
      .javaScriptAccess(true)
      .domStorageAccess(true)
      .fileAccess(true)
      .imageAccess(true)
      .mixedMode(MixedMode.All)
      .zoomAccess(true)
      .onPageEnd(() => {
        console.info('叶片检测页面加载完成');
        
        // 注册原生图片选择接口
        this.registerNativeInterface();
      })
      .onConsole((event) => {
        const message = event.message.getMessage();
        console.info('WebView Console:', message);
        
        // 监听来自 WebView 的命令
        if (message === 'NATIVE_COMMAND:SELECT_IMAGE') {
          // 显示图片选择对话框
          this.selectFromDayu800();
          return true; // 拦截此消息
        }
        
        return false;
      })
      
      // 图片选择对话框（覆盖在 WebView 上层）
      if (this.showImageSelector) {
        this.ImageSelectorDialog();
      }
      
      // 加载指示器
      if (this.isLoading) {
        Column() {
          LoadingProgress()
            .width(50)
            .height(50)
            .color('#0078D4')
          
          Text('加载中...')
            .fontSize(14)
            .fontColor('#666')
            .margin({ top: 10 })
        }
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.3)')
        .justifyContent(FlexAlign.Center)
      }
    }
    .width('100%')
    .height('100%')
  }
  
  /**
   * 图片选择对话框组件
   */
  @Builder
  ImageSelectorDialog() {
    Column() {
      // 对话框容器
      Column() {
        // 标题栏
        Row() {
          Text('选择图片')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
          
          Blank()
          
          Button('取消')
            .fontSize(14)
            .backgroundColor(Color.Transparent)
            .fontColor('#0078D4')
            .onClick(() => {
              this.showImageSelector = false;
            })
        }
        .width('100%')
        .padding(15)
        .border({ width: { bottom: 1 }, color: '#e0e0e0' })
        
        // 图片列表
        List({ space: 10 }) {
          ForEach(this.imageList, (imagePath: string) => {
            ListItem() {
              Row() {
                Text(ImagePickerUtil.getFileName(imagePath))
                  .fontSize(14)
                  .fontColor('#333')
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .layoutWeight(1)
                
                Text(`${ImagePickerUtil.getFileSizeMB(imagePath).toFixed(2)} MB`)
                  .fontSize(12)
                  .fontColor('#888')
                  .margin({ left: 10 })
              }
              .width('100%')
              .padding({ left: 15, right: 15, top: 12, bottom: 12 })
              .backgroundColor('#f8f9fa')
              .borderRadius(6)
              .onClick(() => {
                this.selectImage(imagePath);
              })
            }
          })
        }
        .width('100%')
        .height(400)
        .padding({ left: 15, right: 15, top: 10, bottom: 10 })
        
        // 底部按钮
        Button('从相册选择')
          .width('90%')
          .height(40)
          .fontSize(14)
          .backgroundColor('#0078D4')
          .margin({ top: 10, bottom: 15 })
          .onClick(() => {
            this.showImageSelector = false;
            this.pickFromGallery();
          })
      }
      .width('90%')
      .backgroundColor(Color.White)
      .borderRadius(12)
      .shadow({ radius: 20, color: 'rgba(0, 0, 0, 0.1)' })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0, 0, 0, 0.5)')
    .justifyContent(FlexAlign.Center)
    .onClick(() => {
      // 点击背景关闭
      this.showImageSelector = false;
    })
  }
  
  /**
   * 注册原生接口供 WebView 调用
   */
  registerNativeInterface() {
    // 页面已经在 blade-inspection.js 中实现了通过 console.log 发送命令
    // 这里只需要确认页面已加载完成
    console.info('叶片检测页面原生接口已就绪，等待用户操作...');
    
    // 可选：验证接口是否可用
    this.webController.runJavaScript(
      'typeof window.loadImageFromBase64',
      (error, result) => {
        if (!error && result === 'function') {
          console.info('✅ loadImageFromBase64 接口可用');
        } else {
          console.warn('⚠️ loadImageFromBase64 接口未找到');
        }
      }
    );
  }
}
