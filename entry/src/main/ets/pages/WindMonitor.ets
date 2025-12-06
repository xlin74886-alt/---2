import web_webview from '@ohos.web.webview';
import router from '@ohos.router';
import { ImagePickerUtil } from '../utils/ImagePickerUtil';
import promptAction from '@ohos.promptAction';
import { NativeDetector } from '../utils/NativeDetector';
import resourceManager from '@ohos.resourceManager';
import util from '@ohos.util';
import window from '@ohos.window';



@Entry
@Component
struct WindMonitor {
  private webController: web_webview.WebviewController = new web_webview.WebviewController();
  @State imageList: string[] = [];
  @State showImageSelector: boolean = false;
  @State isLoading: boolean = false;
  
  // 页面显示时调用，设置全屏
  onPageShow() {
    this.setFullScreen();
  }
  
  // 设置全屏模式
  async setFullScreen() {
    try {
      console.info('🖥️ 开始设置全屏模式...');
      
      // 获取当前窗口
      const windowStage = window.getLastWindow(getContext(this));
      const mainWindow = await windowStage;
      
      // 设置全屏模式，隐藏状态栏和导航栏
      await mainWindow.setWindowLayoutFullScreen(true);
      
      // 设置系统栏属性（隐藏状态栏和导航栏）
      await mainWindow.setWindowSystemBarEnable([]);
      
      console.info('✅ 全屏模式设置成功');
    } catch (e) {
      console.error('❌ 设置全屏失败:', JSON.stringify(e));
    }
  }
  
  async aboutToAppear() {
    console.info('📍 [DEBUG] WindMonitor aboutToAppear 开始');
    
    // 检查 AI 能力
    this.checkAICapabilities();
    
    // 加载图片列表
    await this.loadDayu800Images();
    
    console.info('📍 [DEBUG] aboutToAppear 完成');
  }
  
  /**
   * 检查设备的 AI 能力
   */
  checkAICapabilities() {
    console.info('🔍 检查 AI 能力...');
    console.info('⚠️ AI 模块检查已禁用（模块未导入）');
    
    // Note: AI capability checks are disabled because the required modules
    // (@ohos.ai.mindSporeLite, @ohos.ai.neuralNetworkRuntime, etc.) 
    // are not available in the current project dependencies
    
    // try {
    //   // 检查 @ohos.ai.mindSporeLite (高层API)
    //   if (typeof mindSporeLite !== 'undefined') {
    //     console.info('✅ @ohos.ai.mindSporeLite 可用！');
    //     console.info('📊 MindSpore Lite 模块:', JSON.stringify(Object.keys(mindSporeLite)));
    //     
    //     // 列出可用方法
    //     if (mindSporeLite.loadModelFromFile) {
    //       console.info('  ✅ loadModelFromFile 方法存在');
    //     }
    //     if (mindSporeLite.Context) {
    //       console.info('  ✅ Context 类存在');
    //     }
    //   } else {
    //     console.info('❌ @ohos.ai.mindSporeLite 不可用');
    //   }
    // } catch (e) {
    //   console.info('❌ @ohos.ai.mindSporeLite 检查失败:', e);
    // }
    // 
    // try {
    //   // 检查 @ohos.ai.neuralNetworkRuntime (底层API - 关键！)
    //   if (typeof nnrt !== 'undefined') {
    //     console.info('🎉 ✅ @ohos.ai.neuralNetworkRuntime 可用！（这是真正的NPU接口）');
    //     console.info('📊 NNRt 模块:', JSON.stringify(Object.keys(nnrt)));
    //     
    //     // 列出可用方法
    //     if (nnrt.getAvailableDevices) {
    //       console.info('  ✅ getAvailableDevices 方法存在');
    //     }
    //     if (nnrt.createModel) {
    //       console.info('  ✅ createModel 方法存在');
    //     }
    //   } else {
    //     console.info('❌ @ohos.ai.neuralNetworkRuntime 不可用');
    //   }
    // } catch (e) {
    //   console.info('❌ @ohos.ai.neuralNetworkRuntime 检查失败:', e);
    // }
    // try {
    //   if (typeof tflite !== 'undefined') {
    //     console.info('🎉 ✅ @ohos.ai.tensorflowLite 可用！');
    //     console.info('📊 TFLite 模块:', JSON.stringify(Object.keys(tflite)));
    //   } else {
    //     console.info('❌ @ohos.ai.tensorflowLite 不可用');
    //   }
    // } catch (e) {
    //   console.info('❌ @ohos.ai.tensorflowLite 检查失败:', e);
    // }
    // 
    // // 检查 TensorFlow
    // try {
    //   if (typeof tensorflow !== 'undefined') {
    //     console.info('✅ @ohos.ai.tensorflow 可用！');
    //     console.info('📊 TensorFlow 模块:', JSON.stringify(Object.keys(tensorflow)));
    //   } else {
    //     console.info('❌ @ohos.ai.tensorflow 不可用');
    //   }
    // } catch (e) {
    //   console.info('❌ @ohos.ai.tensorflow 检查失败:', e);
    // }
  }
  
  /**
   * 页面销毁时释放模型
   */
  aboutToDisappear() {
    NativeDetector.release();
  }
  async loadDayu800Images() {
    try {
      this.imageList = await ImagePickerUtil.getImagesFromDayu800();
      console.info(`📂 dayu800 文件夹中找到 ${this.imageList.length} 张图片`);
    } catch (err) {
      console.error('❌ 加载图片列表失败:', JSON.stringify(err));
    }
  }
  
  /**
   * 加载 MindSpore Lite 模型（如果支持）
   */
  async loadMindSporeModel() {
    try {
      console.info('📦 尝试加载 MindSpore Lite 模型...');
      console.warn('⚠️ MindSpore Lite 模块未导入，跳过加载');
      return false;
      
      // Note: MindSpore Lite functionality is disabled because the module
      // is not available in the current project dependencies
      
      // // 检查是否有 MindSpore Lite
      // if (typeof mindSporeLite === 'undefined') {
      //   console.warn('⚠️ 设备不支持 MindSpore Lite，跳过加载');
      //   return false;
      // }
      // 
      // 
      // const context = getContext(this);
      // const resMgr = context.resourceManager;
      // 
      // // 读取 MindSpore 模型文件
      // const modelData = await resMgr.getRawFileContent('wind_monitor/mobilenet_ssd.ms');
      // console.info(`✅ MindSpore 模型读取成功，大小: ${modelData.byteLength} bytes`);
      // 
      // // 使用 MindSpore Lite API (根据文档)
      // console.info('🔧 使用 @ohos.ai.mindSporeLite 加载模型...');
      // 
      // // 创建 Context (根据图片中的API)
      // const msContext = mindSporeLite.Context;
      // console.info('✅ MindSpore Context 获取成功');
      // 
      // // 使用 loadModelFromFile API
      // // 注意：可能需要先将模型保存到文件系统
      // const modelPath = '/data/storage/el2/base/haps/entry/files/mobilenet_ssd.ms';
      // 
      // // 或者尝试从 buffer 加载（如果支持）
      // console.info('✅ MindSpore Lite API 可用，准备加载模型');
      // 
      // return true;
      
    } catch (err) {
      console.error('❌ MindSpore 模型加载失败:', JSON.stringify(err));
      console.error('错误详情:', err);
      return false;
    }
  }
  
  /**
   * 加载 WASM 文件并传递给 WebView
   */
  async loadAndPassWASMFiles() {
    try {
      console.info('📦 开始加载 WASM 文件...');
      
      const context = getContext(this);
      const resMgr = context.resourceManager;
      const base64Helper = new util.Base64Helper();
      
      // 读取主 WASM 文件
      const wasmData = await resMgr.getRawFileContent('wind_monitor/ort-wasm.wasm');
      console.info(`✅ WASM 文件读取成功，大小: ${wasmData.byteLength} bytes`);
      
      const wasmUint8 = new Uint8Array(wasmData.buffer);
      const wasmBase64 = base64Helper.encodeToStringSync(wasmUint8);
      
      // 传递 WASM 到 WebView
      const script = `
        (function() {
          try {
            console.log('📥 收到 WASM 数据，大小: ${wasmBase64.length}');
            
            // Base64 转 ArrayBuffer
            const binaryString = atob('${wasmBase64}');
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            
            console.log('✅ WASM ArrayBuffer 准备完成，大小:', bytes.buffer.byteLength);
            
            // 直接配置 ONNX Runtime WASM 二进制数据
            if (typeof ort !== 'undefined') {
              // 设置 WASM 二进制数据
              ort.env.wasm.wasmBinary = bytes.buffer;
              console.log('✅ WASM 二进制数据已配置到 ort.env.wasm.wasmBinary');
              
              // 重要：禁用 WASM 路径，强制使用已提供的二进制数据
              ort.env.wasm.wasmPaths = undefined;
              console.log('✅ 已禁用 wasmPaths，强制使用二进制数据');
              
              window.wasmReady = true;
              console.log('✅ window.wasmReady = true');
            } else {
              console.error('❌ ort 未定义');
            }
          } catch (e) {
            console.error('❌ WASM 传递失败:', e);
          }
        })();
      `;
      
      this.webController.runJavaScript(script, (error, result) => {
        if (error) {
          console.error('❌ WASM 传递失败:', JSON.stringify(error));
        } else {
          console.info('✅ WASM 传递完成，开始加载模型');
          // WASM 传递成功后，加载模型
          setTimeout(() => {
            this.loadAndPassONNXModel();
          }, 500);
        }
      });
      
    } catch (err) {
      console.error('❌ 加载 WASM 文件失败:', JSON.stringify(err));
      // 即使失败也尝试加载模型（会使用模拟模式）
      this.loadAndPassONNXModel();
    }
  }
  
  /**
   * 加载 ONNX 模型并传递给 WebView
   */
  async loadAndPassONNXModel() {
    try {
      console.info('📦 开始加载 ONNX 模型文件...');
      
      // 获取资源管理器
      const context = getContext(this);
      const resMgr = context.resourceManager;
      
      // 从 rawfile 读取模型文件 - MobileNet SSD
      const modelData = await resMgr.getRawFileContent('wind_monitor/mobilenet_ssd.onnx');
      
      console.info(`✅ 模型文件读取成功，大小: ${modelData.byteLength} bytes`);
      
      // 转换为 Base64
      const base64Helper = new util.Base64Helper();
      const uint8Array = new Uint8Array(modelData.buffer);
      const base64 = base64Helper.encodeToStringSync(uint8Array);
      
      console.info('📝 模型已转换为 Base64，长度:', base64.length);
      
      // 传递给 WebView
      const script = `
        (async function() {
          try {
            console.log('📥 收到模型数据，开始转换...');
            
            // Base64 转 ArrayBuffer
            const binaryString = atob('${base64}');
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            
            console.log('✅ ArrayBuffer 转换完成，大小:', bytes.buffer.byteLength, 'bytes');
            
            // 初始化模型
            if (window.onnxDetector) {
              const success = await window.onnxDetector.initModelFromBuffer(bytes.buffer);
              if (success) {
                console.log('🎉 ONNX 模型加载成功！');
              } else {
                console.warn('⚠️ ONNX 模型加载失败');
              }
            } else {
              console.error('❌ onnxDetector 未定义');
            }
          } catch (e) {
            console.error('❌ 模型加载异常:', e);
          }
        })();
      `;
      
      this.webController.runJavaScript(script, (error, result) => {
        if (error) {
          console.error('❌ runJavaScript 执行失败:', JSON.stringify(error));
        } else {
          console.info('✅ 模型传递脚本执行完成');
        }
      });
      
    } catch (err) {
      console.error('❌ 加载模型文件失败:', JSON.stringify(err));
      console.warn('⚠️ WebView 将使用模拟检测模式');
    }
  }
  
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
    this.showImageSelector = true;
  }
  
  async selectImage(imagePath: string) {
    this.showImageSelector = false;
    this.isLoading = true;
    
    try {
      const sizeMB = ImagePickerUtil.getFileSizeMB(imagePath);
      if (sizeMB > 10) {
        promptAction.showToast({
          message: `图片过大: ${sizeMB.toFixed(2)}MB`,
          duration: 2000
        });
        this.isLoading = false;
        return;
      }
      
      const base64Data = await ImagePickerUtil.readImageAsBase64(imagePath);
      const fileName = ImagePickerUtil.getFileName(imagePath);
      
      // 先用 Native 模块进行检测
      console.info('📍 [DEBUG] 准备调用 NativeDetector.detect');
      const detectResult = await NativeDetector.detect(base64Data);
      console.info('📍 [DEBUG] NativeDetector.detect 返回:', JSON.stringify(detectResult));
      
      const script = `window.loadImageFromBase64('${base64Data}', '${fileName}')`;
      this.webController.runJavaScript(script);
      
      promptAction.showToast({
        message: `✅ 已加载: ${fileName}`,
        duration: 2000
      });
    } catch (err) {
      console.error('❌ 加载图片失败:', JSON.stringify(err));
      promptAction.showToast({
        message: '加载图片失败',
        duration: 2000
      });
    } finally {
      this.isLoading = false;
    }
  }
  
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
          // 重新加载图片列表
          await this.loadDayu800Images();
        } catch (copyErr) {
          console.warn('⚠️ 保存到 dayu800 失败，但不影响使用:', JSON.stringify(copyErr));
        }
        
        // 先用 Native 模块进行检测
        console.info('📍 [DEBUG] 准备调用 NativeDetector.detect (从相册)');
        const detectResult = await NativeDetector.detect(base64Data);
        console.info('📍 [DEBUG] NativeDetector.detect 返回:', JSON.stringify(detectResult));
        
        const script = `window.loadImageFromBase64('${base64Data}', '${fileName}')`;
        this.webController.runJavaScript(script);
        promptAction.showToast({
          message: `✅ 已加载: ${fileName}`,
          duration: 2000
        });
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
    Column() {
      // 主内容区域 - Web组件加载HTML
      Stack() {
        // Web组件显示HTML页面
        Web({ 
          src: $rawfile('wind_monitor/index.html'),
          controller: this.webController 
        })
        .width('100%')
        .height('100%')
        .backgroundColor('#ffffff')
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(true)
        .mixedMode(MixedMode.All)
        .zoomAccess(true)
        .onlineImageAccess(true)
        .imageAccess(true)
        .mediaPlayGestureAccess(true)
        .onPageBegin((event) => {
          console.info('WindMonitor page loading: ' + event.url);
        })
        .onPageEnd((event) => {
          console.info('WindMonitor page loaded: ' + event.url);
          
          // 如果加载的是叶片检测页面，加载 WASM 和 ONNX 模型并验证接口
          if (event.url.includes('blade-inspection.html')) {
            // 先加载 WASM 文件，然后加载模型
            this.loadAndPassWASMFiles();
            
            // 验证接口
            this.webController.runJavaScript(
              'typeof window.loadImageFromBase64',
              (error, result) => {
                if (!error && result === 'function') {
                  console.info('✅ loadImageFromBase64 接口可用');
                }
              }
            );
          }
        })
        .onConsole((event) => {
          const message = event.message.getMessage();
          console.info('🌐 WebView Console:', message);
          
          // 监听图片选择命令
          if (message === 'NATIVE_COMMAND:SELECT_IMAGE') {
            console.info('🎯 收到选择图片命令');
            this.selectFromDayu800();
            return true;
          }
          
          return false;
        })
        .onErrorReceive((event) => {
          console.error('WindMonitor load error: ' + event.error.getErrorInfo());
        })
        .onHttpErrorReceive((event) => {
          console.error('WindMonitor HTTP error: ' + event.response.getResponseCode());
        })
        
        // 图片选择对话框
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
    .width('100%')
    .height('100%')
  }
  
  @Builder
  ImageSelectorDialog() {
    Column() {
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
      this.showImageSelector = false;
    })
  }
}
