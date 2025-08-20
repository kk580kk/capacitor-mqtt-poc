# Capacitor MQTT POC - 构建说明

这是一个基于 Capacitor.js 和 MQTT 技术的 POC 演示项目，用于验证在 Android 应用中连接 MQTT 服务的可行性。

## 项目结构

```
capacitor-mqtt-poc/
├── www/                    # Web 资源目录
│   ├── index.html         # 主页面
│   ├── styles.css         # 样式文件
│   └── js/
│       ├── capacitor.js   # Capacitor 核心
│       └── app.js         # 主要应用逻辑
├── android/               # Android 原生项目
├── capacitor.config.ts    # Capacitor 配置
└── package.json          # 项目依赖
```

## 功能特性

1. **MQTT 服务器连接**：支持输入 IP 和端口连接到 MQTT 服务器
2. **主题订阅**：可以订阅指定的 MQTT 主题并接收消息
3. **消息发布**：向指定主题发送消息
4. **实时消息显示**：左侧显示接收到的消息，右侧显示发送历史

## 构建和运行

### 前提条件

1. **Android Studio**：确保已安装 Android Studio 和 Android SDK
2. **Java JDK**：确保安装了 JDK 8 或更高版本
3. **Node.js**：确保安装了 Node.js 14 或更高版本

### 构建步骤

1. **安装依赖**：
   ```bash
   npm install --legacy-peer-deps
   ```

2. **同步项目**：
   ```bash
   npm run build
   # 或者
   npx cap sync
   ```

3. **打开 Android Studio**：
   ```bash
   npm run android:open
   # 或者
   npx cap open android
   ```

4. **在 Android Studio 中构建和运行**：
   - 在 Android Studio 中打开项目
   - 连接 Android 设备或启动模拟器
   - 点击 "Run" 按钮构建并安装应用

### 直接运行到设备

如果已经配置好 Android 环境，可以直接运行：

```bash
npm run android
# 或者
npx cap run android
```

## 使用说明

### 1. 连接 MQTT 服务器

- **IP 地址**：输入 MQTT 服务器的 IP 地址（默认：test.mosquitto.org）
- **端口**：输入 MQTT 服务器的端口（默认：1883）
- **客户端ID**：自动生成唯一的客户端ID
- 点击 "连接" 按钮

### 2. 订阅主题

- 在左侧 "订阅主题" 区域输入要订阅的主题名称
- 点击 "订阅" 按钮
- 订阅成功后，该主题的消息将显示在 "接收到的消息" 区域

### 3. 发送消息

- 在右侧 "发送消息" 区域输入目标主题和消息内容
- 点击 "发送消息" 按钮
- 发送的消息将显示在 "发送历史" 区域

### 4. 验证功能

- 左侧订阅一个主题（如 "test/topic"）
- 右侧向同一个主题发送消息
- 左侧应该能接收到发送的消息，验证 MQTT 功能正常

## 技术细节

### 使用的插件

- **capacitor-mqtt-native-plugin**：提供原生 MQTT 连接功能
- 插件地址：https://github.com/kufayeka/capacitorjs-mqtt-native-plugin

### 兼容性说明

- 该插件目前仅支持 Android 平台
- Web 环境下会显示警告信息，实际 MQTT 功能需要在 Android 设备上测试
- 插件基于 Capacitor 4.x，在 Capacitor 7.x 中使用可能需要兼容性处理

### 已知限制

1. 仅支持 TCP 连接（不支持 WebSocket）
2. 不支持 SSL/TLS 加密连接
3. QoS 级别固定为 0
4. 不支持遗嘱消息（Last Will）

## 故障排除

### 连接失败

1. 检查 MQTT 服务器地址和端口是否正确
2. 确认 MQTT 服务器允许匿名连接
3. 检查网络连接是否正常
4. 确认在 Android 设备上运行（非浏览器环境）

### 构建失败

1. 确保 Android Studio 和 SDK 已正确安装
2. 检查 JDK 版本是否兼容
3. 尝试使用 `--legacy-peer-deps` 标志安装依赖
4. 清理项目：`npx cap clean android && npx cap sync`

## 测试建议

### 公共 MQTT 服务器

可以使用以下公共 MQTT 服务器进行测试：

1. **test.mosquitto.org**
   - 地址：test.mosquitto.org
   - 端口：1883
   - 认证：无需认证

2. **broker.hivemq.com**
   - 地址：broker.hivemq.com
   - 端口：1883
   - 认证：无需认证

### 测试步骤

1. 连接到公共 MQTT 服务器
2. 订阅主题 `test/capacitor`
3. 向主题 `test/capacitor` 发送消息 "Hello MQTT!"
4. 验证左侧是否收到发送的消息

## 扩展功能

如需添加更多功能，可以考虑：

1. 支持用户名/密码认证
2. 添加 SSL/TLS 支持
3. 支持不同 QoS 级别
4. 添加消息持久化
5. 支持多主题同时订阅
6. 添加连接状态监控