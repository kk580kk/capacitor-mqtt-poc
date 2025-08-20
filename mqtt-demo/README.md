# MQTT Demo - CapacitorJS Android 应用

这是一个基于 CapacitorJS 和 MQTT 技术的 Android 应用演示项目，用于验证 CapacitorJS 开发的 Android 程序可以连接 MQTT 服务并进行消息交互。

## 🎯 项目目标

验证 CapacitorJS 技术栈在 Android 平台上实现 MQTT 协议连接的可行性，包括：
- 连接到 MQTT 服务器
- 订阅指定主题 (Topic)
- 发布消息到指定主题
- 实时接收订阅主题的消息

## 📱 功能特性

### 主要功能
- **连接配置**: 支持配置 MQTT 服务器 IP、端口和客户端 ID
- **连接管理**: 连接/断开 MQTT 服务器，实时显示连接状态
- **主题订阅**: 订阅指定主题，支持多主题同时订阅
- **消息接收**: 实时接收并显示订阅主题的消息
- **消息发布**: 向指定主题发布消息，支持 QoS 和保留消息设置
- **消息日志**: 记录接收和发送的消息历史

### 界面布局
- **顶部区域**: MQTT 服务器连接配置和状态显示
- **左侧面板**: 主题订阅功能和接收消息日志
- **右侧面板**: 消息发布功能和发布历史

## 🛠 技术栈

- **前端框架**: CapacitorJS 7.x
- **MQTT 插件**: [capacitor-mqtt-native-plugin](https://github.com/kufayeka/capacitorjs-mqtt-native-plugin)
- **构建工具**: Vite 5.x
- **目标平台**: Android

## 📋 环境要求

### 开发环境
- Node.js 16+ 
- npm 或 yarn
- Android Studio (用于 APK 构建)
- Java 17+ (Android 构建依赖)

### Android 设备要求
- Android 6.0 (API Level 23) 或更高版本
- 网络权限 (应用会自动申请)

## 🚀 快速开始

### 1. 克隆项目
```bash
git clone <your-repo-url>
cd mqtt-demo
```

### 2. 安装依赖
```bash
npm install --legacy-peer-deps
```

### 3. 构建 Web 资源
```bash
npm run build
```

### 4. 同步到 Android 平台
```bash
npx cap sync android
```

### 5. 构建 APK
使用提供的构建脚本：
```bash
# 简化构建脚本（需要预装 Android 开发环境）
./build-simple.sh

# 完整构建脚本（会自动下载 Android SDK）
./build-apk.sh
```

或手动构建：
```bash
cd android
./gradlew assembleDebug
```

## 📦 APK 安装

构建成功后，APK 文件位于：
- `android/app/build/outputs/apk/debug/app-debug.apk`
- 项目根目录的 `mqtt-demo-debug.apk`（构建脚本会自动复制）

### 安装方法

#### 方法一：使用 ADB (推荐)
```bash
# 连接 Android 设备并启用 USB 调试
adb install mqtt-demo-debug.apk
```

#### 方法二：手动安装
1. 将 APK 文件传输到 Android 设备
2. 在设备上启用"未知来源"应用安装
3. 点击 APK 文件进行安装

## 🔧 使用说明

### 1. 连接 MQTT 服务器
1. 打开应用
2. 在顶部输入 MQTT 服务器信息：
   - **IP 地址**: MQTT 服务器的 IP 地址 (默认: broker.emqx.io)
   - **端口**: MQTT 服务器端口 (默认: 1883)
   - **客户端 ID**: 唯一的客户端标识符
3. 点击"连接"按钮

### 2. 订阅主题
1. 确保已连接到 MQTT 服务器
2. 在左侧面板的"订阅主题"输入框中输入主题名称 (如: `test/demo`)
3. 点击"订阅"按钮
4. 订阅成功后，主题会显示在"已订阅主题"列表中

### 3. 发布消息
1. 在右侧面板的"主题"输入框中输入目标主题
2. 在"消息"文本框中输入要发送的内容
3. 选择 QoS 等级 (0, 1, 或 2)
4. 可选择是否设置为保留消息
5. 点击"发布消息"按钮

### 4. 查看消息
- **接收消息**: 左侧面板会实时显示接收到的消息
- **发布历史**: 右侧面板会显示已发布的消息记录
- 可以使用"清空日志"按钮清除历史记录

## 🧪 测试建议

### 本地测试
1. 使用公共 MQTT 服务器进行测试：
   - `broker.emqx.io:1883`
   - `test.mosquitto.org:1883`

2. 测试流程：
   - 连接到 MQTT 服务器
   - 订阅测试主题 `test/demo`
   - 从右侧发布消息到 `test/demo`
   - 观察左侧是否接收到消息

### 跨设备测试
1. 在多个设备上安装应用
2. 使用相同的 MQTT 服务器和主题
3. 在一个设备上发布消息，在其他设备上观察接收情况

## 🔍 故障排除

### 常见问题

#### 1. 连接失败
- **检查网络**: 确保设备可以访问互联网
- **检查服务器**: 验证 MQTT 服务器地址和端口是否正确
- **检查防火墙**: 确保端口未被阻塞

#### 2. 无法接收消息
- **检查订阅**: 确认已成功订阅相关主题
- **检查主题名称**: 确保发布和订阅使用相同的主题名称
- **检查连接状态**: 确保 MQTT 连接保持活跃

#### 3. 构建失败
- **Java 版本**: 确保使用 Java 17 或更高版本
- **Android SDK**: 确保正确安装和配置 Android SDK
- **依赖冲突**: 使用 `--legacy-peer-deps` 标志安装 npm 依赖

### 调试方法
1. 查看浏览器控制台日志 (Web 开发模式)
2. 使用 Android Studio 的 Logcat 查看原生日志
3. 使用 `npx cap run android --livereload` 进行实时调试

## 📁 项目结构

```
mqtt-demo/
├── src/                    # 源代码目录
│   ├── index.html         # 主页面
│   ├── css/
│   │   └── style.css      # 样式文件
│   └── js/
│       └── mqtt-app.js    # MQTT 应用逻辑
├── android/               # Android 平台代码
├── dist/                  # 构建输出目录
├── build-apk.sh          # 完整构建脚本
├── build-simple.sh       # 简化构建脚本
├── package.json          # 项目配置
├── vite.config.ts        # Vite 配置
└── README.md             # 项目说明
```

## 🔧 开发模式

### 启动开发服务器
```bash
npm start
```

### Android 调试模式
```bash
npx cap run android --livereload
```

## 📝 许可证

本项目仅用于技术验证和学习目的。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目。

## 📞 支持

如果遇到问题，请：
1. 查看本文档的故障排除部分
2. 检查项目的 Issues 页面
3. 创建新的 Issue 描述问题

---

**注意**: 这是一个 POC (概念验证) 项目，主要用于验证技术可行性。在生产环境中使用前，请进行充分的测试和安全评估。