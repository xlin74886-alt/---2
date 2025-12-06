# AI助手配置说明

## 🤖 AI接入信息

### 当前配置

**服务商**: 火山引擎  
**模型**: 豆包大模型 (Doubao)  
**版本**: doubao-seed-1-6-251015

---

## 📋 详细配置信息

### API配置（ai-assistant.js）

```javascript
const AI_CONFIG = {
    // 火山引擎豆包大模型配置
    apiKey: 'f9f0f49f-a4d8-45bd-a41b-95953ef7a57f',
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-seed-1-6-251015',
    
    // 模型参数
    temperature: 0.7,        // 创造性（0-1，越高越创造性）
    maxTokens: 2000,         // 最大响应长度
    topP: 0.9,              // 采样参数
    frequencyPenalty: 0,    // 频率惩罚
    presencePenalty: 0,     // 存在惩罚
}
```

---

## 🔧 API端点

### 主要接口
- **对话API**: `https://ark.cn-beijing.volces.com/api/v3/chat/completions`
- **模型列表**: `https://ark.cn-beijing.volces.com/api/v3/models`

### 请求格式

```javascript
POST /api/v3/chat/completions
Headers:
  Content-Type: application/json
  Authorization: Bearer f9f0f49f-a4d8-45bd-a41b-95953ef7a57f

Body:
{
  "model": "doubao-seed-1-6-251015",
  "messages": [
    {
      "role": "system",
      "content": "系统提示词..."
    },
    {
      "role": "user",
      "content": "用户问题"
    }
  ],
  "temperature": 0.7,
  "max_tokens": 2000,
  "top_p": 0.9
}
```

### 响应格式

```javascript
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "doubao-seed-1-6-251015",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "AI的回复内容"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 100,
    "completion_tokens": 50,
    "total_tokens": 150
  }
}
```

---

## 🎯 系统提示词

AI助手使用专门的系统提示词，使其成为风机领域的专家：

```
你是DAYU800风机智能监控系统的AI助手，专门帮助用户解答风力发电机组相关的问题。

你的专业领域包括：
1. 风机运行状态分析和故障诊断
2. 齿轮箱、轴承、发电机等关键部件的维护
3. 振动、温度等传感器数据分析
4. 结冰预警和叶片检测
5. 故障溯源和预测性维护
6. 风机性能优化建议

回答要求：
- 专业准确，基于风电行业知识
- 简洁明了，避免过于技术化的术语（除非用户要求）
- 提供具体可操作的建议
- 如果涉及安全问题，请特别强调
- 可以使用表格、列表等格式让回答更清晰
- 如果不确定，请诚实说明
```

---

## 💡 功能特性

### 1. 对话管理
- ✅ 多轮对话（保留上下文）
- ✅ 对话历史存储（localStorage）
- ✅ 清空对话
- ✅ 导出对话记录

### 2. 消息格式化
- ✅ Markdown 基础支持（粗体、列表、代码块）
- ✅ HTML 转义（安全）
- ✅ 自动滚动到最新消息

### 3. 用户体验
- ✅ 快捷问题按钮
- ✅ "正在输入"动画
- ✅ 输入框自动调整高度
- ✅ Enter 发送，Shift+Enter 换行
- ✅ 实时统计（消息数、提问数）

### 4. 风机状态集成
- ✅ 实时显示风机运行数据
- ✅ 自动刷新（30秒）
- ✅ 数据可用于AI问答

---

## 🚀 使用方法

### 1. 访问AI助手
在侧边栏点击 **🤖 AI助手** 进入页面

### 2. 提问方式

#### 方式一：使用快捷问题
点击预设的快捷问题按钮，快速开始对话

#### 方式二：输入自定义问题
在输入框输入问题，按 Enter 发送

#### 示例问题：
```
- 当前风机运行状态如何？
- 齿轮箱温度升高可能是什么原因？
- 如何判断轴承是否需要更换？
- 解释一下振动频谱分析的方法
- 风机结冰时应该采取什么措施？
```

### 3. 多轮对话
AI会记住之前的对话内容，可以进行连续提问：

```
用户: 当前齿轮箱温度是多少？
AI: 根据实时数据，当前齿轮箱温度为 75°C

用户: 这个温度正常吗？
AI: 这个温度处于正常范围...

用户: 如果超过 85°C 应该怎么办？
AI: 如果温度超过 85°C，建议...
```

---

## 📊 参数调整指南

### Temperature（创造性）
```javascript
temperature: 0.7  // 默认值

0.0 - 0.3: 更保守、更一致的回答（适合技术问题）
0.4 - 0.7: 平衡的创造性（推荐）
0.8 - 1.0: 更有创造性、多样性（适合头脑风暴）
```

### Max Tokens（响应长度）
```javascript
maxTokens: 2000  // 默认值

500-1000: 简短回答
1000-2000: 标准回答（推荐）
2000-4000: 详细回答
```

### Top P（采样多样性）
```javascript
topP: 0.9  // 默认值

0.1 - 0.5: 更集中的回答
0.6 - 0.9: 平衡（推荐）
1.0: 最大多样性
```

---

## 🔒 安全注意事项

### 1. API密钥安全
⚠️ **当前API密钥直接写在代码中，这在生产环境是不安全的！**

**推荐做法**：
```javascript
// ❌ 不安全（当前方式）
apiKey: 'f9f0f49f-a4d8-45bd-a41b-95953ef7a57f'

// ✅ 安全（推荐）
// 方法1: 使用后端代理
apiKey: await fetch('/api/get-ai-token').then(r => r.text())

// 方法2: 使用环境变量（需要构建工具支持）
apiKey: process.env.VITE_LLM_API_KEY
```

### 2. 用户输入验证
```javascript
// 已实现：HTML转义，防止XSS攻击
content.replace(/&/g, '&amp;')
       .replace(/</g, '&lt;')
       .replace(/>/g, '&gt;');
```

### 3. 速率限制
建议添加请求频率限制：
```javascript
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 2000; // 2秒

async function sendMessage() {
    const now = Date.now();
    if (now - lastRequestTime < MIN_REQUEST_INTERVAL) {
        alert('请求过于频繁，请稍后再试');
        return;
    }
    lastRequestTime = now;
    // ...
}
```

---

## 🐛 故障排查

### 问题1: API返回401错误
**原因**: API密钥无效或过期  
**解决**: 检查 `AI_CONFIG.apiKey` 是否正确

### 问题2: API返回429错误
**原因**: 请求频率超限  
**解决**: 等待一段时间后重试，或联系火山引擎提升配额

### 问题3: 回复中文乱码
**原因**: 编码问题  
**解决**: 确保文件保存为 UTF-8 编码

### 问题4: CORS跨域错误
**原因**: 浏览器安全限制  
**解决**: 
- WebView环境通常不受CORS限制
- 如在浏览器测试，需要后端代理

### 问题5: 对话历史丢失
**原因**: localStorage被清除  
**解决**: 导出重要对话，或使用后端存储

---

## 📈 性能优化

### 1. 减少对话历史长度
```javascript
// 只保留最近10轮对话
...conversationHistory.slice(-20)  // 10轮 = 20条消息
```

### 2. 压缩存储
```javascript
// 使用JSON压缩
localStorage.setItem('aiHistory', 
    JSON.stringify(conversationHistory));
```

### 3. 异步加载
```javascript
// 历史对话异步加载，不阻塞页面
setTimeout(loadConversationHistory, 0);
```

---

## 🔄 升级建议

### 短期（1-2周）
1. [ ] 添加后端代理API，隐藏密钥
2. [ ] 实现请求频率限制
3. [ ] 添加错误重试机制
4. [ ] 优化移动端体验

### 中期（1-2个月）
1. [ ] 支持流式响应（逐字显示）
2. [ ] 添加语音输入
3. [ ] 实现多模型切换
4. [ ] 对话数据可视化分析

### 长期（3-6个月）
1. [ ] 训练专属风电领域模型
2. [ ] 集成知识库（RAG）
3. [ ] 多语言支持
4. [ ] 智能推荐问题

---

## 📞 技术支持

### 火山引擎文档
- 官方文档: https://www.volcengine.com/docs/82379
- API参考: https://www.volcengine.com/docs/82379/1099475
- SDK下载: https://www.volcengine.com/docs/82379/1099522

### 常用资源
- 豆包大模型: https://www.doubao.com/
- 控制台: https://console.volcengine.com/ark

---

## ✅ 已完成检查清单

- [x] AI API接入
- [x] 对话界面设计
- [x] 消息发送与接收
- [x] 对话历史管理
- [x] 格式化显示
- [x] 风机状态集成
- [x] 快捷问题
- [x] 导出功能
- [x] 响应式设计
- [x] 错误处理

---

## 🎉 开始使用

1. 打开 `ai-assistant.html` 页面
2. 查看右侧的风机状态信息
3. 点击快捷问题或输入自定义问题
4. 享受智能AI助手服务！

**AI助手已就绪，随时为您服务！** 🤖✨
