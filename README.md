# Capacitor MQTT POC 项目

这是一个基于 **Capacitor.js** 和 **MQTT** 技术的概念验证(POC)项目，用于验证 Capacitor.js 开发的 Android 应用能否成功连接和使用 MQTT 服务。

## 🎯 项目目标

验证以下技术可行性：
- ✅ Capacitor.js 开发的 Android 应用
- ✅ 原生 MQTT 协议连接（非 WebSocket）
- ✅ MQTT 消息订阅和发布功能
- ✅ 实时消息交互验证

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install --legacy-peer-deps
```

### 2. 构建项目
```bash
npm run build
```

### 3. 打开 Android Studio
```bash
npm run android:open
```

### 4. 运行测试
```bash
./test-mqtt.sh
```

## 📱 功能特性

### 连接管理
- 🔌 MQTT 服务器连接（IP + 端口配置）
- 🆔 自动生成唯一客户端ID
- 📊 实时连接状态显示

### 消息订阅
- 📥 订阅指定 MQTT 主题
- 📋 实时显示接收到的消息
- ⏰ 消息时间戳记录

### 消息发布
- 📤 向指定主题发送消息
- 📝 支持多行文本消息
- 📚 发送历史记录

## 🏗️ 技术架构

```
┌─────────────────────────────────────┐
│           Web Layer (HTML/CSS/JS)    │
├─────────────────────────────────────┤
│           Capacitor.js Bridge       │
├─────────────────────────────────────┤
│       MQTT Native Plugin            │
├─────────────────────────────────────┤
│         Android Native Layer       │
├─────────────────────────────────────┤
│           MQTT Broker               │
└─────────────────────────────────────┘
```

## 🔧 核心组件

### 前端界面 (`www/`)
- `index.html` - 主界面布局
- `styles.css` - 响应式样式设计
- `js/app.js` - 核心应用逻辑

### 原生插件
- `capacitor-mqtt-native-plugin` - MQTT 原生连接插件

### 配置文件
- `capacitor.config.ts` - Capacitor 项目配置
- `package.json` - 项目依赖管理

## 🧪 测试验证

### 推荐测试流程

1. **连接测试**
   - 服务器：`test.mosquitto.org`
   - 端口：`1883`
   - 点击"连接"按钮

2. **订阅测试**
   - 主题：`test/capacitor`
   - 点击"订阅"按钮

3. **发布测试**
   - 主题：`test/capacitor`
   - 消息：`Hello MQTT from Capacitor!`
   - 点击"发送消息"按钮

4. **验证结果**
   - 左侧应显示接收到的消息
   - 验证消息内容和时间戳

### 公共 MQTT 服务器

| 服务器 | 地址 | 端口 | 认证 |
|--------|------|------|------|
| Mosquitto | test.mosquitto.org | 1883 | 无 |
| HiveMQ | broker.hivemq.com | 1883 | 无 |

## 📋 系统要求

### 开发环境
- Node.js 14+
- npm 或 yarn
- Android Studio
- JDK 8+

### 运行环境
- Android 5.0+ (API Level 21+)
- 网络连接权限

## ⚠️ 已知限制

1. **平台支持**：仅支持 Android 平台
2. **连接类型**：仅支持 TCP 连接，不支持 WebSocket
3. **安全性**：当前版本不支持 SSL/TLS 加密
4. **QoS**：固定使用 QoS 0 级别
5. **认证**：当前仅支持匿名连接

## 🛠️ 故障排除

### 常见问题

**Q: 连接失败怎么办？**
A: 检查网络连接、服务器地址、端口号，确保在 Android 设备上运行

**Q: 无法接收消息？**
A: 确认已成功订阅主题，检查主题名称是否正确

**Q: 构建失败？**
A: 使用 `--legacy-peer-deps` 安装依赖，确保 Android Studio 正确配置

## 📈 扩展方向

- [ ] 添加 SSL/TLS 支持
- [ ] 实现用户名/密码认证
- [ ] 支持多 QoS 级别
- [ ] 添加消息持久化
- [ ] 支持遗嘱消息
- [ ] iOS 平台支持

## 📄 许可证

本项目仅用于技术验证，采用 ISC 许可证。

---

**注意**：这是一个概念验证项目，不建议直接用于生产环境。实际使用时请根据具体需求进行安全性和稳定性优化。