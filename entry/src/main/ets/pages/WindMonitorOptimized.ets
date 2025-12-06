import web_webview from '@ohos.web.webview';
import router from '@ohos.router';

@Entry
@Component
struct WindMonitorOptimized {
  private webController: web_webview.WebviewController = new web_webview.WebviewController();
  @State private currentTime: string = '';
  @State private showMenu: boolean = false;
  @State private modelLoaded: boolean = false;
  @State private modelRotating: boolean = false;
  
  // 监控数据
  @State private gearboxVibration: string = '2.3';
  @State private bearingTemp: string = '65';
  @State private gearboxTemp: string = '72';
  @State private activePower: string = '1850';
  @State private loadRate: string = '87';
  @State private efficiency: string = '95.2';

  aboutToAppear() {
    this.updateTime();
    setInterval(() => {
      this.updateTime();
      this.updateData();
    }, 2000);
  }

  updateTime() {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('zh-CN', { hour12: false });
  }

  updateData() {
    this.gearboxVibration = (2.0 + Math.random() * 1).toFixed(1);
    this.bearingTemp = (60 + Math.random() * 10).toFixed(0);
    this.gearboxTemp = (70 + Math.random() * 8).toFixed(0);
    this.activePower = (1800 + Math.random() * 100).toFixed(0);
    this.loadRate = (85 + Math.random() * 10).toFixed(0);
    this.efficiency = (94.5 + Math.random() * 2).toFixed(1);
  }

  build() {
    Column() {
      // 顶部导航栏
      Row() {
        Button() {
          Text('←')
            .fontSize(24)
            .fontColor(Color.White)
        }
        .width(40)
        .height(40)
        .backgroundColor('rgba(255, 255, 255, 0.2)')
        .borderRadius(8)
        .onClick(() => {
          router.replaceUrl({ url: 'pages/Login' });
        })

        Text('WindMonitor Pro')
          .fontSize(20)
          .fontWeight(700)
          .fontColor(Color.White)
          .letterSpacing(1)
          .margin({ left: 12 })

        Blank()

        Text(this.currentTime)
          .fontSize(14)
          .fontColor(Color.White)
          .fontFamily('monospace')
          .backgroundColor('rgba(0, 0, 0, 0.2)')
          .padding({ left: 12, right: 12, top: 6, bottom: 6 })
          .borderRadius(4)
          .margin({ right: 12 })

        if (this.modelLoaded) {
          Text(this.modelRotating ? '⏸' : '▶')
            .fontSize(20)
            .fontColor(Color.White)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .backgroundColor('rgba(255, 255, 255, 0.2)')
            .borderRadius(8)
            .margin({ right: 8 })
            .onClick(() => {
              this.toggleRotation();
            })
        }

        Button() {
          Text('⋯')
            .fontSize(24)
            .fontColor(Color.White)
        }
        .width(40)
        .height(40)
        .backgroundColor('rgba(255, 255, 255, 0.2)')
        .borderRadius(8)
        .onClick(() => {
          this.showMenu = !this.showMenu;
        })
      }
      .width('100%')
      .height(60)
      .padding({ left: 16, right: 16 })
      .backgroundColor('#0078d4')
      .shadow({
        radius: 10,
        color: 'rgba(0, 0, 0, 0.1)',
        offsetX: 0,
        offsetY: 2
      })

      // 面包屑导航
      Row() {
        Text('UNIT #01 / DIGITAL TWIN VIEW')
          .fontSize(11)
          .fontColor('#0078d4')
          .fontWeight(600)
          .letterSpacing(1)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(0, 120, 212, 0.05)')
          .borderRadius(2)
          .border({ width: 1, color: 'rgba(0, 120, 212, 0.1)' })
        
        if (this.modelLoaded) {
          Text('✓ 模型已加载')
            .fontSize(11)
            .fontColor('#107c10')
            .fontWeight(600)
            .margin({ left: 12 })
            .padding({ left: 8, right: 8, top: 4, bottom: 4 })
            .backgroundColor('rgba(16, 124, 16, 0.05)')
            .borderRadius(2)
            .border({ width: 1, color: 'rgba(16, 124, 16, 0.1)' })
        }
      }
      .width('100%')
      .padding({ left: 20, right: 20, top: 12, bottom: 12 })
      .backgroundColor('rgba(255, 255, 255, 0.8)')
      .justifyContent(FlexAlign.Start)

      // 主内容区域
      Stack() {
        // Web组件加载HTML（保持原有方式）
        Web({ 
          src: $rawfile('wind_monitor/index.html'),
          controller: this.webController 
        })
        .width('100%')
        .height('100%')
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(true)
        .mixedMode(MixedMode.All)
        .zoomAccess(true)
        .onPageBegin((event) => {
          console.info('WindMonitor page loading: ' + event.url);
        })
        .onPageEnd((event) => {
          console.info('WindMonitor page loaded: ' + event.url);
          // 页面加载完成后，检查模型状态
          setTimeout(() => {
            this.checkModelStatus();
          }, 1000);
        })
        .onErrorReceive((event) => {
          console.error('WindMonitor load error: ' + event.error.getErrorInfo());
        })
        .onConsoleMessage((event) => {
          // 监听来自Web页面的console消息
          console.info('Web Console:', event.message.getMessage());
          
          // 检查模型加载消息
          if (event.message.getMessage().includes('模型加载完成') || 
              event.message.getMessage().includes('Model loaded')) {
            this.modelLoaded = true;
          }
        })

        // 数据HUD - 只在非菜单模式显示
        if (!this.showMenu) {
          // 左侧数据
          Column() {
            this.DataCard('齿轮箱振动', this.gearboxVibration, 'mm/s', '#0078d4')
            this.DataCard('轴承温度', this.bearingTemp, '°C', '#ffb900')
            this.DataCard('齿轮箱油温', this.gearboxTemp, '°C', '#d13438')
          }
          .position({ x: 20, y: 20 })
          .zIndex(10)

          // 右侧数据
          Column() {
            this.DataCard('有功功率', this.activePower, 'kW', '#107c10')
            this.DataCard('负载率', this.loadRate, '%', '#0078d4')
            this.DataCard('系统效率', this.efficiency, '%', '#8764b8')
          }
          .position({ x: '100%', y: 20 })
          .translate({ x: -200 })
          .zIndex(10)
        }

        // 菜单面板
        if (this.showMenu) {
          Column() {
            this.MenuButton('全景监控', '📊', () => {
              this.navigateToPage('index.html');
            })
            this.MenuButton('历史趋势', '📈', () => {
              this.navigateToPage('history.html');
            })
            this.MenuButton('效能分析', '📉', () => {
              this.navigateToPage('analytics.html');
            })
            this.MenuButton('AI分析', '✨', () => {
              this.navigateToPage('ai.html');
            })
            this.MenuButton('告警中心', '⚠️', () => {
              this.navigateToPage('alerts.html');
            })
            this.MenuButton('系统设置', '⚙️', () => {
              this.navigateToPage('settings.html');
            })
          }
          .width(220)
          .backgroundColor('rgba(255, 255, 255, 0.95)')
          .backdropBlur(20)
          .borderRadius(12)
          .padding(12)
          .shadow({
            radius: 20,
            color: 'rgba(0, 0, 0, 0.1)',
            offsetX: 0,
            offsetY: 4
          })
          .position({ x: '100%', y: 60 })
          .translate({ x: -236 })
          .zIndex(100)
        }
      }
      .layoutWeight(1)
      .width('100%')
      .backgroundColor('#f0f4f8')
      
      // 底部控制栏 - 只在模型加载后显示完整功能
      Row() {
        if (this.modelLoaded) {
          Button(this.modelRotating ? '暂停旋转' : '启动旋转')
            .fontSize(14)
            .fontColor(Color.White)
            .backgroundColor(this.modelRotating ? '#d13438' : '#107c10')
            .borderRadius(8)
            .height(40)
            .padding({ left: 20, right: 20 })
            .onClick(() => {
              this.toggleRotation();
            })

          Button('重置视角')
            .fontSize(14)
            .fontColor(Color.White)
            .backgroundColor('#0078d4')
            .borderRadius(8)
            .height(40)
            .padding({ left: 20, right: 20 })
            .margin({ left: 12 })
            .onClick(() => {
              this.resetCamera();
            })

          Button('爆炸视图')
            .fontSize(14)
            .fontColor(Color.White)
            .backgroundColor('#8764b8')
            .borderRadius(8)
            .height(40)
            .padding({ left: 20, right: 20 })
            .margin({ left: 12 })
            .onClick(() => {
              this.webController.runJavaScript('document.getElementById("explode-btn")?.click()');
            })
        } else {
          Text('⏳ 正在加载3D模型...')
            .fontSize(14)
            .fontColor('#666')
        }

        Blank()

        Text('© 2025 WindMonitor Pro')
          .fontSize(12)
          .fontColor('#94a3b8')
      }
      .width('100%')
      .height(70)
      .padding({ left: 20, right: 20 })
      .backgroundColor(Color.White)
      .border({ width: { top: 1 }, color: 'rgba(0, 0, 0, 0.05)' })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#f8fafc')
  }

  // 检查模型加载状态
  checkModelStatus() {
    this.webController.runJavaScript(`
      if (typeof modelLoadedSuccessfully !== 'undefined' && modelLoadedSuccessfully) {
        console.log('模型加载完成');
      }
    `);
  }

  // 切换旋转
  toggleRotation() {
    this.modelRotating = !this.modelRotating;
    this.webController.runJavaScript(`
      if (typeof toggleRotation === 'function') {
        toggleRotation();
      } else {
        document.getElementById('toggle-rotation')?.click();
      }
    `);
  }

  // 重置相机
  resetCamera() {
    this.webController.runJavaScript(`
      if (typeof resetCamera === 'function') {
        resetCamera();
      } else {
        // 备用方案
        if (window.camera && window.controls) {
          camera.position.set(0, 1, 3);
          camera.lookAt(0, 0, 0);
          controls.target.set(0, 0, 0);
          controls.update();
        }
      }
    `);
  }

  navigateToPage(page: string) {
    this.showMenu = false;
    this.webController.loadUrl($rawfile(`wind_monitor/${page}`));
  }

  @Builder
  DataCard(label: string, value: string, unit: string, color: string) {
    Column() {
      Text(label)
        .fontSize(11)
        .fontColor('#666')
        .margin({ bottom: 6 })
      
      Row() {
        Text(value)
          .fontSize(24)
          .fontWeight(700)
          .fontColor(color)
          .fontFamily('monospace')
        Text(unit)
          .fontSize(12)
          .fontColor('#999')
          .margin({ left: 4 })
      }
    }
    .width(180)
    .backgroundColor('rgba(255, 255, 255, 0.95)')
    .backdropBlur(20)
    .borderRadius(8)
    .padding(12)
    .margin({ bottom: 12 })
    .border({ width: 1, color: 'rgba(0, 120, 212, 0.15)' })
    .shadow({
      radius: 10,
      color: 'rgba(0, 0, 0, 0.08)',
      offsetX: 0,
      offsetY: 2
    })
  }

  @Builder
  MenuButton(title: string, icon: string, onClick: () => void) {
    Row() {
      Text(icon)
        .fontSize(18)
        .margin({ right: 12 })
      
      Text(title)
        .fontSize(14)
        .fontColor('#333')
        .fontWeight(500)
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 10, bottom: 10 })
    .borderRadius(6)
    .backgroundColor('rgba(0, 0, 0, 0)')
    .onClick(() => {
      onClick();
    })
    .hoverEffect(HoverEffect.Highlight)
  }
}
