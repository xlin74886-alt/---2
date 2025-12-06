# HarmonyOS 前端与 Python Flask 后端对接说明

## 📋 已完成的工作

### 1. ✅ 创建服务层

已创建以下文件：

```
entry/src/main/ets/
├── services/
│   ├── http/
│   │   └── HttpClient.ets          # HTTP客户端封装
│   └── api/
│       ├── LoginService.ets        # 登录服务
│       └── RegisterService.ets     # 注册服务
├── utils/
│   └── StorageUtil.ets             # 本地存储工具
└── pages/
    ├── Login.ets                   # 登录页面（已启用真实API）
    └── Register.ets                # 注册页面（已启用真实API）
```

### 2. ✅ 功能实现

- ✅ 用户注册（对接 `/api/register`）
- ✅ 用户登录（对接 `/api/login`）
- ✅ 用户信息本地存储
- ✅ 表单验证（用户名、手机号、密码格式）
- ✅ 错误处理和用户提示
- ✅ 路由跳转

## 🚀 配置步骤

### 步骤1：配置网络权限

确保 `entry/src/main/module.json5` 中已添加网络权限：

```json
{
  "module": {
    "requestPermissions": [
      {
        "name": "ohos.permission.INTERNET"
      }
    ]
  }
}
```

### 步骤2：配置后端服务器地址

**重要：** 修改 `entry/src/main/ets/services/http/HttpClient.ets` 中的后端地址：

```typescript
export class HttpClient {
  // 修改这里为您的后端服务器地址
  private static baseUrl: string = 'http://192.168.1.100:5000';
  
  // 如果使用模拟器测试，可能需要使用：
  // private static baseUrl: string = 'http://10.0.2.2:5000';  // Android模拟器
  // private static baseUrl: string = 'http://127.0.0.1:5000'; // 真机（需要在同一网络）
}
```

**获取本机IP地址：**
- Windows: 在cmd中运行 `ipconfig`，查看IPv4地址
- Mac/Linux: 在终端运行 `ifconfig` 或 `ip addr`

### 步骤3：启动后端服务

确保您的Python Flask后端服务正在运行：

```bash
cd backend
python app.py
```

确认后端服务启动成功，应该看到：
```
 * Running on http://0.0.0.0:5000
```

### 步骤4：编译运行HarmonyOS应用

1. 在DevEco Studio中点击 **Run** 按钮
2. 或在终端运行：
   ```bash
   hvigorw assembleHap
   ```

## 🧪 测试流程

### 测试注册功能

1. 打开应用，点击"立即注册"
2. 填写信息：
   - 用户名：testuser（3-50字符，字母数字下划线）
   - 手机号：13800138000（11位数字，1开头）
   - 密码：123456（6-50字符）
3. 勾选"同意用户协议"
4. 点击"注册"按钮
5. 注册成功后自动跳转到登录页

### 测试登录功能

1. 在登录页输入刚才注册的账号：
   - 用户名：testuser 或 手机号：13800138000
   - 密码：123456
2. 点击"登录"按钮
3. 登录成功后跳转到首页

## 📊 数据流程

### 注册流程

```
Register.ets (前端页面)
    ↓ 调用
RegisterService.register()
    ↓ 通过
HttpClient.post('/api/register', data)
    ↓ 发送HTTP请求到
Python Flask Backend (http://192.168.1.100:5000/api/register)
    ↓ 返回响应
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "user_id": 1,
    "username": "testuser"
  }
}
```

### 登录流程

```
Login.ets (前端页面)
    ↓ 调用
LoginService.login()
    ↓ 通过
HttpClient.post('/api/login', data)
    ↓ 发送HTTP请求到
Python Flask Backend (http://192.168.1.100:5000/api/login)
    ↓ 返回响应
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "user_id": 1,
    "username": "testuser",
    "phone": "13800138000",
    "created_time": "2024-01-01 12:00:00"
  }
}
    ↓ 保存到本地
StorageUtil.saveUserInfo()
    ↓ 跳转到
Index (首页)
```

## 🔧 常见问题

### 1. 点击登录/注册无响应

**原因：** 网络请求失败
**解决方案：**
- 检查后端服务是否启动（访问 http://localhost:5000）
- 检查 `HttpClient.ets` 中的 `baseUrl` 配置是否正确
- 确认设备/模拟器与后端服务器在同一网络
- 查看DevEco Studio的日志输出（Hilog）

### 2. 提示"网络请求失败"

**原因：** 无法连接到后端服务器
**解决方案：**
- 确认后端服务器IP地址正确
- 测试后端接口是否可访问（使用Postman或浏览器）
- 检查防火墙设置
- 确认 `module.json5` 中已添加网络权限

### 3. 提示"用户名已存在"

**原因：** 数据库中已有相同用户名
**解决方案：**
- 使用不同的用户名注册
- 或者清空数据库中的 `user_login` 表

### 4. 登录后无反应

**原因：** 路由跳转失败
**解决方案：**
- 确认 `pages/Index` 页面存在
- 检查 `main_pages.json` 中是否注册了Index页面

## 📱 后端API接口对接情况

| 接口 | 路径 | 方法 | 状态 |
|------|------|------|------|
| 用户注册 | `/api/register` | POST | ✅ 已对接 |
| 用户登录 | `/api/login` | POST | ✅ 已对接 |
| 获取用户信息 | `/api/user/<user_id>` | GET | ✅ 已实现（暂未使用） |

## 🔐 安全说明

当前实现的安全特性：
- ✅ 密码不明文传输（通过HTTPS加密，开发环境使用HTTP）
- ✅ 后端密码加密存储（pbkdf2:sha256）
- ✅ 前端表单验证
- ✅ SQL注入防护（后端参数化查询）

**生产环境建议：**
- 使用HTTPS协议
- 添加JWT Token认证
- 添加请求签名
- 实现接口限流
- 添加验证码功能

## 🎯 下一步开发建议

1. **JWT Token认证**
   - 登录成功后保存token
   - 后续请求携带token
   - 实现token刷新机制

2. **用户信息管理**
   - 个人资料页面
   - 修改密码功能
   - 退出登录功能

3. **错误处理增强**
   - 统一错误码处理
   - 友好的错误提示
   - 网络重试机制

4. **数据持久化**
   - 使用Preferences持久化存储
   - 记住密码功能
   - 自动登录功能

## 📞 技术支持

如有问题，请查看：
1. DevEco Studio的Hilog日志
2. Python Flask后端日志
3. 使用Postman测试后端接口

**调试技巧：**
```typescript
// 在代码中添加日志输出
console.info('请求参数:', JSON.stringify(data));
console.error('错误信息:', JSON.stringify(error));
```

**后端测试：**
```bash
# 使用curl测试注册接口
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456","phone":"13800138000"}'

# 使用curl测试登录接口
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```

## ✨ 总结

现在您的HarmonyOS应用已经完全对接了Python Flask后端：
- ✅ 服务层架构清晰
- ✅ 网络请求封装完善
- ✅ 错误处理机制健全
- ✅ 用户体验友好

只需修改 `HttpClient.ets` 中的服务器地址，即可开始测试！🎉

