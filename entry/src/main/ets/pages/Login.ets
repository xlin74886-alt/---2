import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { LoginService } from '../services/api/LoginService';
import { StorageUtil } from '../utils/StorageUtil';
import window from '@ohos.window';

@Entry
@Component
struct Login {
  @State username: string = 'admin';
  @State password: string = '123456';
  @State rememberMe: boolean = false;
  @State isLoading: boolean = false;
  @State showError: boolean = false;
  @State errorMessage: string = '';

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

  // 登录处理函数
  handleLogin() {
    if (!this.username || !this.password) {
      this.errorMessage = '请输入用户名和密码';
      this.showError = true;
      return;
    }

    this.isLoading = true;
    this.showError = false;

    // ===== 本地快速登录：admin / 123456 =====
    if (this.username === 'admin' && this.password === '123456') {
      // 模拟登录延迟
      setTimeout(() => {
        this.isLoading = false;
        
        // 保存用户信息到本地
        StorageUtil.saveUserInfo(
          1001,
          'admin',
          '13800138000'
        );
        
        promptAction.showToast({
          message: '登录成功！欢迎管理员',
          duration: 2000
        });
        
        // 跳转到WindMonitor主界面
        router.pushUrl({
          url: 'pages/WindMonitor'
        });
      }, 500);
      return;
    }

    // ===== 真实后端API调用 =====
    LoginService.login(this.username, this.password)
      .then((response) => {
        this.isLoading = false;
        
        if (response.code === 200 && response.data) {
          // 保存用户信息到本地
          StorageUtil.saveUserInfo(
            response.data.user_id,
            response.data.username,
            response.data.phone
          );
          
          promptAction.showToast({
            message: '登录成功',
            duration: 2000
          });
          
          // 跳转到WindMonitor主界面
          router.pushUrl({
            url: 'pages/WindMonitor'
          });
        } else {
          this.errorMessage = response.message || '登录失败';
          this.showError = true;
        }
      })
      .catch((error) => {
        this.isLoading = false;
        this.errorMessage = '网络请求失败，请检查网络连接和后端服务';
        this.showError = true;
        console.error('登录失败:', JSON.stringify(error));
      });
  }

  build() {
    Stack() {
      // 背景网格装饰
      Column()
        .width('100%')
        .height('100%')
        .backgroundImage('data:image/svg+xml;utf8,<svg width="50" height="50" xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="0" x2="50" y2="0" stroke="rgba(37,99,235,0.03)" stroke-width="1"/><line x1="0" y1="0" x2="0" y2="50" stroke="rgba(37,99,235,0.03)" stroke-width="1"/></svg>')
        .backgroundImageSize({ width: 50, height: 50 })
        .linearGradient({
          angle: 135,
          colors: [[0xf0f9ff, 0.0], [0xe0f2fe, 0.5], [0xf0f9ff, 1.0]]
        })

      // 主容器
      Row() {
        // 左侧系统介绍区域
        Column() {
          Column() {
            // 品牌头部
            Row() {
              // Logo
              Column() {
                Text('◉')
                  .fontSize(20)
                  .fontColor(Color.White)
              }
              .width(40)
              .height(40)
              .backgroundColor('rgba(255, 255, 255, 0.2)')
              .borderRadius(8)
              .border({ width: 1.5, color: 'rgba(255, 255, 255, 0.3)' })
              .justifyContent(FlexAlign.Center)
              .shadow({
                radius: 8,
                color: 'rgba(0, 0, 0, 0.15)',
                offsetX: 0,
                offsetY: 2
              })

              Column() {
                Text('DAYU800')
                  .fontSize(18)
                  .fontWeight(800)
                  .fontColor(Color.White)
                  .letterSpacing(1)
                
                Text('工业智能监控系统')
                  .fontSize(9)
                  .fontColor('rgba(255, 255, 255, 0.95)')
                  .fontWeight(FontWeight.Medium)
                  .margin({ top: 3 })
              }
              .alignItems(HorizontalAlign.Start)
              .margin({ left: 10 })
            }
            .width('100%')
            .margin({ bottom: 16 })

            // 系统标题
            Text('风场智核——边缘运维终端')
              .fontSize(22)
              .fontWeight(900)
              .fontColor(Color.White)
              .lineHeight(26)
              .margin({ bottom: 8 })

            Text('RISV架构筑基+鸿蒙生态赋能，本地化算力为核，风场运维降本提效无间断')
              .fontSize(10)
              .fontColor('rgba(255, 255, 255, 0.95)')
              .lineHeight(16)
              .maxLines(3)
              .margin({ bottom: 16 })

            // 数据统计
            Row() {
              // 在线设备
              Column() {
                Text('24/25')
                  .fontSize(16)
                  .fontWeight(900)
                  .fontColor(Color.White)
                  .fontFamily('monospace')
                  .letterSpacing(0.5)
                  .margin({ bottom: 4 })
                
                Text('在线设备')
                  .fontSize(9)
                  .fontColor('rgba(255, 255, 255, 0.85)')
                  .fontWeight(FontWeight.Medium)
              }
              .padding(10)
              .backgroundColor('rgba(255, 255, 255, 0.15)')
              .borderRadius(8)
              .border({ width: 1, color: 'rgba(255, 255, 255, 0.25)' })
              .layoutWeight(1)

              // 识别准确率
              Column() {
                Text('99.2%')
                  .fontSize(16)
                  .fontWeight(900)
                  .fontColor(Color.White)
                  .fontFamily('monospace')
                  .letterSpacing(0.5)
                  .margin({ bottom: 4 })
                
                Text('识别准确率')
                  .fontSize(9)
                  .fontColor('rgba(255, 255, 255, 0.85)')
                  .fontWeight(FontWeight.Medium)
              }
              .padding(10)
              .backgroundColor('rgba(255, 255, 255, 0.15)')
              .borderRadius(8)
              .border({ width: 1, color: 'rgba(255, 255, 255, 0.25)' })
              .layoutWeight(1)
              .margin({ left: 8, right: 8 })

              // 平均响应
              Column() {
                Text('0.6s')
                  .fontSize(16)
                  .fontWeight(900)
                  .fontColor(Color.White)
                  .fontFamily('monospace')
                  .letterSpacing(0.5)
                  .margin({ bottom: 4 })
                
                Text('平均响应')
                  .fontSize(9)
                  .fontColor('rgba(255, 255, 255, 0.85)')
                  .fontWeight(FontWeight.Medium)
              }
              .padding(10)
              .backgroundColor('rgba(255, 255, 255, 0.15)')
              .borderRadius(8)
              .border({ width: 1, color: 'rgba(255, 255, 255, 0.25)' })
              .layoutWeight(1)
            }
            .width('100%')
            .margin({ bottom: 14 })

            // 功能特性
            Column() {
              Row() {
                // 实时监测
                Row() {
                  Text('📊')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('实时监测')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('多源数据融合')
                      .fontSize(8)
                      .fontColor('rgba(255, 255, 255, 0.85)')
                  }
                  .alignItems(HorizontalAlign.Start)
                  .margin({ left: 8 })
                }
                .padding(8)
                .backgroundColor('rgba(255, 255, 255, 0.1)')
                .borderRadius(8)
                .border({ width: 1, color: 'rgba(255, 255, 255, 0.2)' })
                .layoutWeight(1)

                // 因果溯源
                Row() {
                  Text('🔍')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('因果溯源')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('快速定位根因')
                      .fontSize(8)
                      .fontColor('rgba(255, 255, 255, 0.85)')
                  }
                  .alignItems(HorizontalAlign.Start)
                  .margin({ left: 8 })
                }
                .padding(8)
                .backgroundColor('rgba(255, 255, 255, 0.1)')
                .borderRadius(8)
                .border({ width: 1, color: 'rgba(255, 255, 255, 0.2)' })
                .layoutWeight(1)
                .margin({ left: 8 })
              }
              .width('100%')
              .margin({ bottom: 8 })

              Row() {
                // 预测维护
                Row() {
                  Text('⚡')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('预测维护')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('智能预测寿命')
                      .fontSize(8)
                      .fontColor('rgba(255, 255, 255, 0.85)')
                  }
                  .alignItems(HorizontalAlign.Start)
                  .margin({ left: 8 })
                }
                .padding(8)
                .backgroundColor('rgba(255, 255, 255, 0.1)')
                .borderRadius(8)
                .border({ width: 1, color: 'rgba(255, 255, 255, 0.2)' })
                .layoutWeight(1)

                // 自动自愈
                Row() {
                  Text('🛡️')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('智能调控')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('策略闭环控制')
                      .fontSize(8)
                      .fontColor('rgba(255, 255, 255, 0.85)')
                  }
                  .alignItems(HorizontalAlign.Start)
                  .margin({ left: 8 })
                }
                .padding(8)
                .backgroundColor('rgba(255, 255, 255, 0.1)')
                .borderRadius(8)
                .border({ width: 1, color: 'rgba(255, 255, 255, 0.2)' })
                .layoutWeight(1)
                .margin({ left: 8 })
              }
              .width('100%')
            }
            .width('100%')
          }
          .padding({ left: 16, right: 16 })
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)

          // OpenHomys 标识
          Row() {
            Text('OH')
              .fontSize(8)
              .fontWeight(800)
              .fontColor('#2563eb')
              .width(16)
              .height(16)
              .backgroundColor(Color.White)
              .borderRadius(3)
              .textAlign(TextAlign.Center)
            
            Text('Powered by OpenHomys')
              .fontSize(8)
              .fontWeight(600)
              .fontColor(Color.White)
              .margin({ left: 6 })
          }
          .padding({ left: 10, right: 10, top: 6, bottom: 6 })
          .backgroundColor('rgba(255, 255, 255, 0.15)')
          .borderRadius(30)
          .border({ width: 1, color: 'rgba(255, 255, 255, 0.3)' })
          .margin({ bottom: 12, left: 16 })
        }
        .width('55%')
        .height('100%')
        .linearGradient({
          angle: 135,
          colors: [[0x2563eb, 0.0], [0x3b82f6, 0.5], [0x06b6d4, 1.0]]
        })

        // 右侧登录表单区域
        Stack() {
          Column() {
            // 版本标识
            Text('v2.1.5')
              .fontSize(8)
              .fontWeight(600)
              .fontColor('#475569')
              .padding({ left: 8, right: 8, top: 4, bottom: 4 })
              .backgroundColor('#f1f5f9')
              .borderRadius(30)
              .border({ width: 1, color: '#e2e8f0' })
              .position({ x: '82%', y: 8 })
              .zIndex(10)

            Scroll() {
              Column() {
                // 登录头部
                Column() {
                  // Logo
                  Column() {
                    Text('◎')
                      .fontSize(20)
                      .fontColor(Color.White)
                  }
                  .width(40)
                  .height(40)
                  .borderRadius(10)
                  .linearGradient({
                    angle: 135,
                    colors: [[0x2563eb, 0.0], [0x06b6d4, 1.0]]
                  })
                  .justifyContent(FlexAlign.Center)
                  .margin({ bottom: 8 })
                  .shadow({
                    radius: 8,
                    color: 'rgba(37, 99, 235, 0.25)',
                    offsetX: 0,
                    offsetY: 2
                  })

                  Text('欢迎登录')
                    .fontSize(18)
                    .fontWeight(800)
                    .fontColor('#0f172a')
                    .margin({ bottom: 4 })

                  Text('请输入您的账号信息')
                    .fontSize(10)
                    .fontColor('#475569')
                }
                .width('100%')
                .margin({ bottom: 14 })

                // 测试账号提示
                Row() {
                  Column() {
                    Text('💡 测试账号')
                      .fontSize(10)
                      .fontWeight(600)
                      .fontColor('#0891b2')
                      .margin({ bottom: 3 })
                    
                    Row() {
                      Text('账号：')
                        .fontSize(9)
                        .fontColor('#475569')
                      Text('admin')
                        .fontSize(9)
                        .fontWeight(700)
                        .fontColor('#0891b2')
                        .fontFamily('monospace')
                      Text('  |  密码：')
                        .fontSize(9)
                        .fontColor('#475569')
                      Text('123456')
                        .fontSize(9)
                        .fontWeight(700)
                        .fontColor('#0891b2')
                        .fontFamily('monospace')
                    }
                  }
                  .alignItems(HorizontalAlign.Start)
                }
                .width('100%')
                .padding({ left: 10, right: 10, top: 8, bottom: 8 })
                .backgroundColor('#ecfeff')
                .borderRadius(6)
                .border({ width: 1, color: '#a5f3fc' })
                .margin({ bottom: 10 })

                // 错误提示
                if (this.showError) {
                  Row() {
                    Text(this.errorMessage)
                      .fontSize(10)
                      .fontColor('#dc2626')
                  }
                  .width('100%')
                  .padding({ left: 10, right: 10, top: 8, bottom: 8 })
                  .backgroundColor('#fef2f2')
                  .borderRadius(6)
                  .border({ width: 1, color: '#fecaca' })
                  .borderColor('#dc2626')
                  .margin({ bottom: 10 })
                }

                // 用户名
                Column() {
                  Text('用户名')
                    .fontSize(10)
                    .fontWeight(600)
                    .fontColor('#0f172a')
                    .margin({ bottom: 4 })
                    .alignSelf(ItemAlign.Start)

                  Stack() {
                    TextInput({ placeholder: '请输入用户名', text: this.username })
                      .width('100%')
                      .height(36)
                      .fontSize(12)
                      .fontWeight(FontWeight.Medium)
                      .backgroundColor('rgba(248, 250, 252, 0.8)')
                      .borderRadius(10)
                      .padding({ left: 36, right: 12 })
                      .border({ width: 1.5, color: 'rgba(37, 99, 235, 0.1)' })
                      .placeholderColor('#94a3b8')
                      .fontColor('#0f172a')
                      .onChange((value: string) => {
                        this.username = value;
                      })

                    Text('👤')
                      .fontSize(13)
                      .position({ x: 12, y: 11 })
                  }
                  .width('100%')
                }
                .width('100%')
                .alignItems(HorizontalAlign.Start)
                .margin({ bottom: 10 })

                // 密码
                Column() {
                  Text('密码')
                    .fontSize(10)
                    .fontWeight(600)
                    .fontColor('#0f172a')
                    .margin({ bottom: 4 })
                    .alignSelf(ItemAlign.Start)

                  Stack() {
                    TextInput({ placeholder: '请输入密码', text: this.password })
                      .width('100%')
                      .height(36)
                      .fontSize(12)
                      .fontWeight(FontWeight.Medium)
                      .type(InputType.Password)
                      .backgroundColor('rgba(248, 250, 252, 0.8)')
                      .borderRadius(10)
                      .padding({ left: 36, right: 12 })
                      .border({ width: 1.5, color: 'rgba(37, 99, 235, 0.1)' })
                      .placeholderColor('#94a3b8')
                      .fontColor('#0f172a')
                      .onChange((value: string) => {
                        this.password = value;
                      })

                    Text('🔒')
                      .fontSize(13)
                      .position({ x: 12, y: 11 })
                  }
                  .width('100%')
                }
                .width('100%')
                .alignItems(HorizontalAlign.Start)
                .margin({ bottom: 10 })

                // 选项
                Row() {
                  Row() {
                    Checkbox()
                      .select(this.rememberMe)
                      .selectedColor('#2563eb')
                      .onChange((value: boolean) => {
                        this.rememberMe = value;
                      })
                      .width(14)
                      .height(14)

                    Text('记住我')
                      .fontSize(10)
                      .fontColor('#475569')
                      .margin({ left: 6 })
                  }

                  Text('忘记密码？')
                    .fontSize(10)
                    .fontColor('#2563eb')
                    .fontWeight(FontWeight.Medium)
                    .onClick(() => {
                      promptAction.showToast({
                        message: '请联系管理员重置密码',
                        duration: 2000
                      });
                    })
                }
                .width('100%')
                .justifyContent(FlexAlign.SpaceBetween)
                .margin({ bottom: 12 })

                // 登录按钮
                Button(this.isLoading ? '登录中...' : '登录')
                  .width('100%')
                  .height(36)
                  .fontSize(13)
                  .fontWeight(700)
                  .fontColor(Color.White)
                  .linearGradient({
                    angle: 135,
                    colors: [[0x2563eb, 0.0], [0x06b6d4, 1.0]]
                  })
                  .borderRadius(8)
                  .enabled(!this.isLoading)
                  .onClick(() => {
                    this.handleLogin();
                  })
                  .shadow({
                    radius: 6,
                    color: 'rgba(37, 99, 235, 0.3)',
                    offsetX: 0,
                    offsetY: 2
                  })

                // 分隔线



                // 注册提示
                Row() {
                  Text('还没有账号？')
                    .fontSize(9)
                    .fontColor('#475569')

                  Text('立即注册')
                    .fontSize(9)
                    .fontColor('#2563eb')
                    .fontWeight(600)
                    .margin({ left: 3 })
                    .onClick(() => {
                      router.pushUrl({
                        url: 'pages/Register'
                      });
                    })
                }
                .margin({ top: 10 })

                // 底部信息
                Column() {
                  Text('© 2025 DAYU800 工业智能监控系统')
                    .fontSize(8)
                    .fontColor('#94a3b8')
                    .margin({ bottom: 2 })

                  Row() {
                    Text('Powered by ')
                      .fontSize(8)
                      .fontColor('#94a3b8')

                    Text('OpenHomys')
                      .fontSize(8)
                      .fontColor('#2563eb')
                      .fontWeight(600)

                    Text(' 开源框架')
                      .fontSize(8)
                      .fontColor('#94a3b8')
                  }
                }
                .margin({ top: 10 })
              }
              .width('100%')
            }
            .scrollable(ScrollDirection.Vertical)
            .scrollBar(BarState.Off)
            .width('100%')
            .layoutWeight(1)
          }
          .width('100%')
          .height('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 12 })
          .justifyContent(FlexAlign.Center)
        }
        .width('45%')
        .height('100%')
        .backgroundColor('rgba(255, 255, 255, 0.98)')
      }
      .width('90%')
      .height('90%')
      .backgroundColor('rgba(255, 255, 255, 0.95)')
      .borderRadius(16)
      .border({ width: 1, color: 'rgba(255, 255, 255, 0.2)' })
      .shadow({
        radius: 24,
        color: 'rgba(0, 0, 0, 0.12)',
        offsetX: 0,
        offsetY: 6
      })
    }
    .width('100%')
    .height('100%')
    .align(Alignment.Center)
  }
}
