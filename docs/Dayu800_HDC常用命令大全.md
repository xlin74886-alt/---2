# 📱 Dayu800 HDC 常用命令大全

## 📋 目录

1. [设备连接](#设备连接)
2. [文件传输](#文件传输)
3. [应用管理](#应用管理)
4. [端口转发](#端口转发)
5. [Shell 命令](#shell-命令)
6. [媒体库操作](#媒体库操作)
7. [系统操作](#系统操作)
8. [调试命令](#调试命令)

---

## 设备连接

```powershell
# 查看已连接设备
hdc list targets

# 指定设备（多设备时）
hdc -t <设备序列号> <命令>

# 等待设备连接
hdc wait

# 断开连接
hdc kill
```

---

## 文件传输

```powershell
# 发送文件到设备
hdc file send <本地路径> <设备路径>

# 示例：上传图片到图库
hdc file send "C:\image.png" /storage/media/100/local/files/Pictures/image.png

# 示例：上传可执行文件
hdc file send bird_server_riscv /data/local/tmp/bird_server_riscv

# 从设备下载文件
hdc file recv <设备路径> <本地路径>

# 示例：下载日志
hdc file recv /data/local/tmp/server.log ./server.log
```

### 常用设备路径

| 用途 | 路径 |
|------|------|
| 图库 | `/storage/media/100/local/files/Pictures/` |
| 相机 | `/storage/media/100/local/files/Camera/` |
| 下载 | `/storage/media/100/local/files/Download/` |
| 临时文件 | `/data/local/tmp/` |
| 应用数据 | `/data/storage/el2/base/haps/entry/files/` |

---

## 应用管理

```powershell
# 安装 HAP 包
hdc install <hap文件路径>

# 卸载应用
hdc uninstall <包名>

# 示例
hdc uninstall com.example.myapplication

# 查看已安装应用
hdc shell bm dump -a

# 启动应用
hdc shell aa start -a <Ability名> -b <包名>

# 停止应用
hdc shell aa force-stop <包名>
```

---

## 端口转发

```powershell
# 建立端口转发（PC端口 → 设备端口）
hdc fport tcp:<PC端口> tcp:<设备端口>

# 示例：转发8080端口
hdc fport tcp:8080 tcp:8080

# 查看所有端口转发
hdc fport ls

# 删除端口转发
hdc fport rm tcp:<端口>

# 示例
hdc fport rm tcp:8080
```

---

## Shell 命令

```powershell
# 进入设备 Shell
hdc shell

# 执行单条命令
hdc shell "<命令>"

# 查看目录
hdc shell "ls -la /data/local/tmp/"

# 查看进程
hdc shell "ps | grep <进程名>"

# 杀掉进程
hdc shell "killall <进程名>"

# 查看系统信息
hdc shell "cat /proc/cpuinfo"
hdc shell "cat /proc/meminfo"

# 查看磁盘空间
hdc shell "df -h"

# 修改文件权限
hdc shell "chmod +x /data/local/tmp/server"
hdc shell "chmod 755 /data/local/tmp/server"
```

---

## 媒体库操作

### 🔄 刷新图库（重要！）

上传图片后需要刷新媒体库才能在图库中看到：

```powershell
# 方法1：杀掉媒体库服务（推荐）
hdc shell "killall com.ohos.medialibrary.medialibrarydata"

# 方法2：触发媒体扫描
hdc shell "am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///storage/media/100/local/files/Pictures/image.png"

# 方法3：扫描整个目录
hdc shell "am broadcast -a android.intent.action.MEDIA_MOUNTED -d file:///storage/media/100/local/files/Pictures/"
```

### 查看媒体文件

```powershell
# 查看图库
hdc shell "ls -lh /storage/media/100/local/files/Pictures/"

# 查看相机照片
hdc shell "ls -lh /storage/media/100/local/files/Camera/"

# 查看视频
hdc shell "ls -lh /storage/media/100/local/files/Videos/"
```

---

## 系统操作

```powershell
# 重启设备
hdc shell reboot

# 关机
hdc shell reboot -p

# 查看系统版本
hdc shell "cat /etc/version"

# 查看设备型号
hdc shell "getprop ro.product.model"

# 查看屏幕分辨率
hdc shell "wm size"

# 截图
hdc shell "snapshot_display"
hdc file recv /data/local/tmp/snapshot.png ./screenshot.png

# 查看日志
hdc hilog

# 清空日志
hdc shell "hilog -r"
```

---

## 调试命令

### 服务器相关

```powershell
# 启动后台服务
hdc shell "cd /data/local/tmp && ./bird_server_riscv > server.log 2>&1 &"

# 查看服务日志
hdc shell "cat /data/local/tmp/server.log"

# 实时查看日志
hdc shell "tail -f /data/local/tmp/server.log"

# 检查服务是否运行
hdc shell "ps | grep bird"

# 停止服务
hdc shell "killall bird_server_riscv"

# 测试服务（需要先建立端口转发）
curl http://localhost:8080/health
```

### 网络调试

```powershell
# 查看网络接口
hdc shell "ifconfig"

# 查看端口监听
hdc shell "netstat -tlnp"

# 测试网络连接
hdc shell "ping -c 3 www.baidu.com"
```

### 应用日志

```powershell
# 查看应用日志（过滤）
hdc hilog | findstr "JSAPP"

# 查看 WebView Console 日志
hdc hilog | findstr "WebView Console"
```

---

## 🚀 快速操作脚本

### 一键部署服务器

```powershell
# 停止 → 上传 → 启动 → 端口转发 → 测试
hdc shell "killall bird_server_riscv 2>/dev/null"
hdc file send bird_server_riscv /data/local/tmp/bird_server_riscv
hdc shell "chmod +x /data/local/tmp/bird_server_riscv"
hdc shell "cd /data/local/tmp && ./bird_server_riscv > server.log 2>&1 &"
timeout /t 3 /nobreak
hdc fport rm tcp:8080
hdc fport tcp:8080 tcp:8080
curl http://localhost:8080/health
```

### 一键上传图片到图库

```powershell
# 上传 → 刷新
hdc file send "图片路径" /storage/media/100/local/files/Pictures/图片名.png
hdc shell "killall com.ohos.medialibrary.medialibrarydata"
```

---

## 📝 常见问题

| 问题 | 解决命令 |
|------|----------|
| 端口被占用 | `hdc fport rm tcp:8080` |
| 设备无响应 | `hdc kill` 然后重连 |
| 权限不足 | `hdc shell "chmod 755 文件"` |
| 图库看不到图片 | `hdc shell "killall com.ohos.medialibrary.medialibrarydata"` |
| 进程无法停止 | `hdc shell "killall -9 进程名"` |

---

**💡 提示：将常用命令保存为 .bat 脚本可以提高效率！**
