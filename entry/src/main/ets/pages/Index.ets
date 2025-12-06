@Entry
@Component
struct Index {
  @State message: string = '欢迎使用 DAYU800 工业智能监控系统'

  build() {
    Column() {
      // 顶部导航栏
      Row() {
        Text('DAYU800')
          .fontSize(24)
          .fontWeight(800)
          .fontColor(Color.White)
          .letterSpacing(1)

        Blank()

        Button('退出登录')
          .fontSize(14)
          .fontColor(Color.White)
          .backgroundColor('rgba(255, 255, 255, 0.2)')
          .borderRadius(8)
          .padding({ left: 16, right: 16, top: 8, bottom: 8 })
          .onClick(() => {
            router.replaceUrl({ url: 'pages/Login' })
          })
      }
      .width('100%')
      .height(60)
      .padding({ left: 20, right: 20 })
      .backgroundColor('#2563eb')
      .shadow({
        radius: 10,
        color: 'rgba(0, 0, 0, 0.1)',
        offsetX: 0,
        offsetY: 2
      })

      // 主内容区域
      Column() {
        Text(this.message)
          .fontSize(32)
          .fontWeight(700)
          .fontColor('#0f172a')
          .margin({ bottom: 20 })

        Text('登录成功！')
          .fontSize(18)
          .fontColor('#475569')
          .margin({ bottom: 40 })

        // 功能卡片网格
        Row() {
          this.FunctionCard('📊', '实时监控', '查看设备实时状态', 'pages/WindMonitor')
          this.FunctionCard('🔍', '因果分析', '智能根因定位', '')
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceBetween)
        .margin({ bottom: 20 })

        Row() {
          this.FunctionCard('⚡', '自愈控制', '自动修复异常', '')
          this.FunctionCard('📋', '告警管理', '实时告警处理', '')
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceBetween)
        .margin({ bottom: 20 })

        Row() {
          this.FunctionCard('📈', '分析报告', '数据分析报表', '')
          this.FunctionCard('⚙️', '系统设置', '系统配置管理', '')
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceBetween)
      }
      .layoutWeight(1)
      .width('100%')
      .padding(30)
      .justifyContent(FlexAlign.Center)

      // 底部信息
      Row() {
        Text('© 2025 DAYU800 工业智能监控系统')
          .fontSize(12)
          .fontColor('#94a3b8')
      }
      .width('100%')
      .height(50)
      .justifyContent(FlexAlign.Center)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#f8fafc')
  }

  @Builder
  FunctionCard(icon: string, title: string, description: string, route: string) {
    Column() {
      Text(icon)
        .fontSize(40)
        .margin({ bottom: 12 })

      Text(title)
        .fontSize(18)
        .fontWeight(700)
        .fontColor('#0f172a')
        .margin({ bottom: 8 })

      Text(description)
        .fontSize(14)
        .fontColor('#64748b')
    }
    .layoutWeight(1)
    .height(160)
    .backgroundColor(Color.White)
    .borderRadius(16)
    .padding(20)
    .margin({ left: 8, right: 8 })
    .justifyContent(FlexAlign.Center)
    .shadow({
      radius: 10,
      color: 'rgba(0, 0, 0, 0.05)',
      offsetX: 0,
      offsetY: 2
    })
    .onClick(() => {
      // 点击功能卡片的处理逻辑
      if (route) {
        router.pushUrl({ url: route })
      }
    })
  }
}

import router from '@ohos.router'