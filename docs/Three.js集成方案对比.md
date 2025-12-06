# Three.js 在 HarmonyOS 中的集成方案对比

## 📋 方案总览

| 方案 | 实现方式 | 优点 | 缺点 | 适用场景 |
|------|---------|------|------|---------|
| **方案1：Rawfile加载** | 加载HTML文件 | 代码分离清晰 | 文件管理复杂 | 复杂项目 |
| **方案2：内联HTML** | data URI方式 | 单文件管理 | 代码混杂 | 简单演示 |
| **方案3：混合方案** | Rawfile + 通信 | 两者优点 | 需要通信机制 | 推荐使用 ✅ |

## 🔍 详细对比

### 方案1：Rawfile加载（当前WindMonitor.ets）

#### 实现方式
```typescript
Web({ 
  src: $rawfile('wind_monitor/index.html'),
  controller: this.webController 
})
```

#### 优点
✅ HTML、CSS、JS完全分离，代码清晰  
✅ 可以使用本地资源文件（模型、纹理等）  
✅ 易于团队协作开发  
✅ 方便版本控制  
✅ 支持复杂的HTML结构

#### 缺点
⚠️ 需要管理多个文件  
⚠️ 路径配置可能复杂  
⚠️ 调试时需要查看多个文件

#### 文件结构
```
rawfile/
└── wind_monitor/
    ├── index.html
    ├── 风机头部3.glb
    └── (其他资源)
```

---

### 方案2：内联HTML（你的示例）

#### 实现方式
```typescript
private threeJsCode: string = `<!DOCTYPE html>...`

Web({
  src: 'data:text/html;charset=utf-8,' + encodeURIComponent(this.threeJsCode),
  controller: this.webController
})
```

#### 优点
✅ 所有代码在一个.ets文件中  
✅ 部署简单，无需额外文件  
✅ 方便快速原型开发  
✅ 更容易实现ArkTS与Web通信

#### 缺点
⚠️ 代码混在一起，可读性差  
⚠️ HTML字符串需要转义，容易出错  
⚠️ IDE对HTML部分语法高亮支持差  
⚠️ 不适合大型复杂项目  
⚠️ 本地资源加载困难

#### 示例代码
```typescript
@Component
struct ThreeDemo {
  private threeJsCode: string = `
    <!DOCTYPE html>
    <html>
      <head>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r159/three.min.js"></script>
      </head>
      <body>
        <script>
          const scene = new THREE.Scene();
          // Three.js代码...
        </script>
      </body>
    </html>
  `
  
  build() {
    Web({
      src: 'data:text/html;charset=utf-8,' + encodeURIComponent(this.threeJsCode)
    })
  }
}
```

---

### 方案3：混合方案（推荐）✅

#### 实现方式
**结合Rawfile的文件组织 + 增强的通信机制**

```typescript
Web({ 
  src: $rawfile('wind_monitor/index.html'),
  controller: this.webController 
})
.onConsoleMessage((event) => {
  // 监听Web页面消息
  if (event.message.getMessage().includes('模型加载完成')) {
    this.modelLoaded = true;
  }
})
```

#### 优点
✅ 保持代码分离和清晰结构  
✅ 支持双向通信  
✅ 可以使用本地资源  
✅ 易于维护和扩展  
✅ 最佳开发体验

#### 核心特性

**1. Web → ArkTS 通信**
```javascript
// 在HTML中
console.log('模型加载完成'); // 通过console传递消息
```

```typescript
// 在ArkTS中
.onConsoleMessage((event) => {
  if (event.message.getMessage().includes('模型加载完成')) {
    this.modelLoaded = true;
  }
})
```

**2. ArkTS → Web 通信**
```typescript
// ArkTS调用Web函数
this.webController.runJavaScript(`
  toggleRotation();  // 调用HTML中定义的函数
`);
```

**3. 状态同步**
```typescript
@State private modelLoaded: boolean = false;
@State private modelRotating: boolean = false;

// 根据状态显示不同UI
if (this.modelLoaded) {
  Button('启动旋转').onClick(() => {
    this.toggleRotation();
  })
}
```

## 🎯 推荐实践

### WindMonitor项目建议

已创建优化版本：`WindMonitorOptimized.ets`

#### 新增功能

1. **模型加载状态监控**
   ```typescript
   @State private modelLoaded: boolean = false;
   
   // 页面加载完成后检查模型
   .onPageEnd((event) => {
     setTimeout(() => {
       this.checkModelStatus();
     }, 1000);
   })
   ```

2. **增强的控制功能**
   - ✅ 启动/暂停旋转按钮
   - ✅ 重置相机视角
   - ✅ 爆炸视图控制
   - ✅ 实时状态显示

3. **更好的用户反馈**
   ```typescript
   if (this.modelLoaded) {
     Text('✓ 模型已加载')
   } else {
     Text('⏳ 正在加载3D模型...')
   }
   ```

4. **双侧数据面板**
   - 左侧：齿轮箱振动、轴承温度、油温
   - 右侧：有功功率、负载率、系统效率

## 📝 HTML端需要配合的修改

为了支持增强的通信，需要在HTML中添加：

```javascript
// 在 index.html 中添加
let modelLoadedSuccessfully = false;

// GLTF加载完成后
loader.load('tb.glb', (gltf) => {
  scene.add(gltf.scene);
  modelLoadedSuccessfully = true;
  console.log('模型加载完成'); // 通知ArkTS
});

// 提供可被ArkTS调用的函数
function toggleRotation() {
  isRotating = !isRotating;
}

function resetCamera() {
  camera.position.set(0, 1, 3);
  camera.lookAt(0, 0, 0);
  controls.target.set(0, 0, 0);
  controls.update();
}
```

## 🔧 使用建议

### 何时使用 Rawfile 方案
- ✅ 项目较复杂，有多个HTML页面
- ✅ 需要加载大量本地资源
- ✅ 团队协作开发
- ✅ 需要版本控制

### 何时使用内联HTML方案
- ✅ 快速原型和演示
- ✅ 单页面简单应用
- ✅ 学习和测试
- ✅ 不需要本地资源

### 何时使用混合方案（推荐）
- ✅ 需要复杂交互的生产项目
- ✅ 需要原生UI和Web内容紧密配合
- ✅ 需要状态同步
- ✅ WindMonitor这类工业监控应用 ⭐

## 🚀 快速对比测试

### 测试1：加载本地GLB模型
| 方案 | 结果 |
|------|------|
| Rawfile | ✅ 可以，路径：`tb.glb` |
| 内联HTML | ❌ 困难，需要转base64或CDN |

### 测试2：代码维护性
| 方案 | 可维护性 |
|------|---------|
| Rawfile | ⭐⭐⭐⭐⭐ 优秀 |
| 内联HTML | ⭐⭐ 一般 |

### 测试3：ArkTS交互
| 方案 | 交互能力 |
|------|---------|
| Rawfile + 通信 | ⭐⭐⭐⭐⭐ 优秀 |
| 内联HTML | ⭐⭐⭐⭐ 良好 |

### 测试4：开发效率
| 方案 | 效率 |
|------|------|
| Rawfile | ⭐⭐⭐⭐ 良好（分工明确）|
| 内联HTML | ⭐⭐⭐ 中等（适合单人）|

## 💡 最佳实践总结

### WindMonitor 推荐配置

1. **使用 Rawfile 加载 HTML**
   - 保持 `wind_monitor/index.html` 文件结构
   - 本地存储 GLB 模型

2. **增强 ArkTS ↔ Web 通信**
   - 使用 `onConsoleMessage` 监听Web消息
   - 使用 `runJavaScript` 调用Web函数

3. **优化用户体验**
   - 添加加载状态提示
   - 显示模型加载进度
   - 提供视角控制按钮

4. **代码组织**
   ```
   WindMonitorOptimized.ets (ArkTS原生UI + 通信逻辑)
   └── 加载
       └── rawfile/wind_monitor/index.html (Three.js渲染)
           └── 使用
               └── tb.glb (3D模型)
   ```

## 📦 如何切换到优化版本

### 方法1：替换现有文件
```bash
1. 备份当前 WindMonitor.ets
2. 将 WindMonitorOptimized.ets 重命名为 WindMonitor.ets
3. 重新编译运行
```

### 方法2：注册新页面
```json
// main_pages.json
{
  "src": [
    "pages/Login",
    "pages/WindMonitor",
    "pages/WindMonitorOptimized"  // 新增
  ]
}
```

```typescript
// Login.ets 中修改跳转
router.pushUrl({ url: 'pages/WindMonitorOptimized' });
```

## 🎓 学习资源

- **Three.js 官方文档**: https://threejs.org/docs/
- **HarmonyOS Web组件**: https://developer.harmonyos.com/
- **GLTF模型格式**: https://www.khronos.org/gltf/

---

**建议**: 对于 WindMonitor 这样的工业监控应用，推荐使用 **Rawfile + 增强通信** 的混合方案！

**优化版本**: `WindMonitorOptimized.ets` 已创建，可直接使用 ✅
