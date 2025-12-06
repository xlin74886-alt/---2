import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { RegisterService } from '../services/api/RegisterService';

@Entry
@Component
struct Register {
  @State username: string = '';
  @State password: string = '';
  @State phone: string = '';
  @State agreeTerms: boolean = false;
  @State isLoading: boolean = false;
  @State showError: boolean = false;
  @State errorMessage: string = '';

  // 注册处理函数
  handleRegister() {
    if (!this.username || !this.password || !this.phone) {
      this.errorMessage = '请填写完整信息';
      this.showError = true;
      return;
    }

    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(this.phone)) {
      this.errorMessage = '请输入正确的手机号';
      this.showError = true;
      return;
    }

    // 验证用户名格式（3-50个字符，只能包含字母、数字、下划线）
    const usernameRegex = /^[a-zA-Z0-9_]{3,50}$/;
    if (!usernameRegex.test(this.username)) {
      this.errorMessage = '用户名3-50个字符，只能包含字母、数字、下划线';
      this.showError = true;
      return;
    }

    // 验证密码长度（6-50个字符）
    if (this.password.length < 6 || this.password.length > 50) {
      this.errorMessage = '密码长度需要6-50个字符';
      this.showError = true;
      return;
    }

    if (!this.agreeTerms) {
      this.errorMessage = '请阅读并同意用户协议';
      this.showError = true;
      return;
    }

    this.isLoading = true;
    this.showError = false;

    // ===== 真实后端API调用 =====
    RegisterService.register(this.username, this.password, this.phone)
      .then((response) => {
        this.isLoading = false;
        
        if (response.code === 200 && response.data) {
          promptAction.showToast({
            message: '注册成功，请登录',
            duration: 2000
          });
          
          // 跳转到登录页
          router.replaceUrl({
            url: 'pages/Login'
          });
        } else {
          this.errorMessage = response.message || '注册失败';
          this.showError = true;
        }
      })
      .catch((error) => {
        this.isLoading = false;
        this.errorMessage = '网络请求失败，请检查网络连接和后端服务';
        this.showError = true;
        console.error('注册失败:', JSON.stringify(error));
      });

    // ===== 模拟注册（已禁用，如需测试可取消下方注释） =====
    // setTimeout(() => {
    //   this.isLoading = false;
    //   
    //   // 简单模拟：检查用户名是否已存在
    //   if (this.username === 'admin') {
    //     this.errorMessage = '用户名已存在';
    //     this.showError = true;
    //   } else {
    //     promptAction.showToast({
    //       message: '注册成功，请登录',
    //       duration: 2000
    //     });
    //     
    //     // 跳转到登录页
    //     router.replaceUrl({
    //       url: 'pages/Login'
    //     });
    //   }
    // }, 800);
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
            Text('创建您的账户')
              .fontSize(22)
              .fontWeight(900)
              .fontColor(Color.White)
              .lineHeight(26)
              .margin({ bottom: 8 })

            Text('加入DAYU800工业智能监控平台，开启智能运维新体验，享受AI驱动的设备管理服务。')
              .fontSize(10)
              .fontColor('rgba(255, 255, 255, 0.95)')
              .lineHeight(16)
              .maxLines(3)
              .margin({ bottom: 16 })

            // 数据统计
            Row() {
              // 注册用户
              Column() {
                Text('1,200+')
                  .fontSize(16)
                  .fontWeight(900)
                  .fontColor(Color.White)
                  .fontFamily('monospace')
                  .letterSpacing(0.5)
                  .margin({ bottom: 4 })
                
                Text('注册用户')
                  .fontSize(9)
                  .fontColor('rgba(255, 255, 255, 0.85)')
                  .fontWeight(FontWeight.Medium)
              }
              .padding(10)
              .backgroundColor('rgba(255, 255, 255, 0.15)')
              .borderRadius(8)
              .border({ width: 1, color: 'rgba(255, 255, 255, 0.25)' })
              .layoutWeight(1)

              // 企业客户
              Column() {
                Text('150+')
                  .fontSize(16)
                  .fontWeight(900)
                  .fontColor(Color.White)
                  .fontFamily('monospace')
                  .letterSpacing(0.5)
                  .margin({ bottom: 4 })
                
                Text('企业客户')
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

              // 设备接入
              Column() {
                Text('25k+')
                  .fontSize(16)
                  .fontWeight(900)
                  .fontColor(Color.White)
                  .fontFamily('monospace')
                  .letterSpacing(0.5)
                  .margin({ bottom: 4 })
                
                Text('设备接入')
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
                // 快速注册
                Row() {
                  Text('⚡')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('快速注册')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('简单几步即可')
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

                // 安全可靠
                Row() {
                  Text('🔐')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('安全可靠')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('数据加密保护')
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
                // 专业服务
                Row() {
                  Text('💼')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('专业服务')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('7×24小时支持')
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

                // 免费试用
                Row() {
                  Text('🎁')
                    .fontSize(14)
                    .width(28)
                    .height(28)
                    .borderRadius(6)
                    .backgroundColor(Color.White)
                    .textAlign(TextAlign.Center)
                  
                  Column() {
                    Text('免费试用')
                      .fontSize(10)
                      .fontWeight(700)
                      .fontColor(Color.White)
                      .margin({ bottom: 2 })
                    
                    Text('30天免费体验')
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

        // 右侧注册表单区域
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
                // 注册头部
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

                  Text('注册账号')
                    .fontSize(18)
                    .fontWeight(800)
                    .fontColor('#0f172a')
                    .margin({ bottom: 4 })

                  Text('填写信息创建新账户')
                    .fontSize(10)
                    .fontColor('#475569')
                }
                .width('100%')
                .margin({ bottom: 12 })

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

                // 手机号
                Column() {
                  Text('手机号')
                    .fontSize(10)
                    .fontWeight(600)
                    .fontColor('#0f172a')
                    .margin({ bottom: 4 })
                    .alignSelf(ItemAlign.Start)

                  Stack() {
                    TextInput({ placeholder: '请输入手机号', text: this.phone })
                      .width('100%')
                      .height(36)
                      .fontSize(12)
                      .fontWeight(FontWeight.Medium)
                      .type(InputType.PhoneNumber)
                      .backgroundColor('rgba(248, 250, 252, 0.8)')
                      .borderRadius(10)
                      .padding({ left: 36, right: 12 })
                      .border({ width: 1.5, color: 'rgba(37, 99, 235, 0.1)' })
                      .placeholderColor('#94a3b8')
                      .fontColor('#0f172a')
                      .maxLength(11)
                      .onChange((value: string) => {
                        this.phone = value;
                      })

                    Text('📱')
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

                // 同意协议
                Row() {
                  Checkbox()
                    .select(this.agreeTerms)
                    .selectedColor('#2563eb')
                    .onChange((value: boolean) => {
                      this.agreeTerms = value;
                    })
                    .width(14)
                    .height(14)

                  Row() {
                    Text('我已阅读并同意')
                      .fontSize(10)
                      .fontColor('#475569')

                    Text('《用户协议》')
                      .fontSize(10)
                      .fontColor('#2563eb')
                      .fontWeight(FontWeight.Medium)
                      .onClick(() => {
                        promptAction.showToast({
                          message: '查看用户协议',
                          duration: 2000
                        });
                      })
                  }
                  .margin({ left: 6 })
                }
                .width('100%')
                .margin({ bottom: 12 })

                // 注册按钮
                Button(this.isLoading ? '注册中...' : '注册')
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
                    this.handleRegister();
                  })
                  .shadow({
                    radius: 6,
                    color: 'rgba(37, 99, 235, 0.3)',
                    offsetX: 0,
                    offsetY: 2
                  })

                // 分隔线
                Row() {
                  Divider()
                    .strokeWidth(1)
                    .color('#e2e8f0')
                    .layoutWeight(1)

                  Text('其他注册方式')
                    .fontSize(9)
                    .fontColor('#94a3b8')
                    .margin({ left: 10, right: 10 })

                  Divider()
                    .strokeWidth(1)
                    .color('#e2e8f0')
                    .layoutWeight(1)
                }
                .width('100%')
                .margin({ top: 12, bottom: 10 })

                // 社交注册
                Row() {
                  Button('💬')
                    .width(36)
                    .height(36)
                    .fontSize(15)
                    .backgroundColor('#f8fafc')
                    .fontColor('#0f172a')
                    .borderRadius(8)
                    .border({ width: 1.5, color: '#e2e8f0' })
                    .onClick(() => {
                      promptAction.showToast({ message: '微信注册开发中', duration: 2000 });
                    })

                  Button('🏢')
                    .width(36)
                    .height(36)
                    .fontSize(15)
                    .backgroundColor('#f8fafc')
                    .fontColor('#0f172a')
                    .borderRadius(8)
                    .border({ width: 1.5, color: '#e2e8f0' })
                    .margin({ left: 8, right: 8 })
                    .onClick(() => {
                      promptAction.showToast({ message: '企业微信注册开发中', duration: 2000 });
                    })

                  Button('📱')
                    .width(36)
                    .height(36)
                    .fontSize(15)
                    .backgroundColor('#f8fafc')
                    .fontColor('#0f172a')
                    .borderRadius(8)
                    .border({ width: 1.5, color: '#e2e8f0' })
                    .onClick(() => {
                      promptAction.showToast({ message: '钉钉注册开发中', duration: 2000 });
                    })
                }
                .width('100%')
                .justifyContent(FlexAlign.Center)

                // 登录提示
                Row() {
                  Text('已有账号？')
                    .fontSize(9)
                    .fontColor('#475569')

                  Text('立即登录')
                    .fontSize(9)
                    .fontColor('#2563eb')
                    .fontWeight(600)
                    .margin({ left: 3 })
                    .onClick(() => {
                      router.replaceUrl({
                        url: 'pages/Login'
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
      .width('84%')
      .height('80%')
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

