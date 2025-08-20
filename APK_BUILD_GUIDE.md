# APK 构建指南

本指南介绍如何构建 Capacitor MQTT POC 项目的 Android APK 文件。

## 🚀 快速开始

### 方法 1: 使用 npm 脚本（推荐）

```bash
# 构建调试版本（最快）
npm run build:quick

# 构建调试版本 APK
npm run build:apk:debug

# 构建发布版本 APK
npm run build:apk:release

# 构建调试和发布版本
npm run build:apk

# 清理构建文件
npm run clean
```

### 方法 2: 直接使用脚本

```bash
# 快速构建调试版本
./quick-build.sh

# 完整构建（调试+发布）
./build-apk.sh both

# 仅构建调试版本
./build-apk.sh debug

# 仅构建发布版本
./build-apk.sh release

# 清理构建文件
./build-apk.sh clean
```

## 📋 构建要求

### 必需软件

1. **Node.js** (14+)
2. **npm** 或 **yarn**
3. **Java JDK** (8+)
4. **Android SDK**

### 环境变量

建议设置以下环境变量：

```bash
# Android SDK 路径
export ANDROID_HOME=/path/to/android/sdk
export ANDROID_SDK_ROOT=/path/to/android/sdk

# 或者添加到 ~/.bashrc 或 ~/.zshrc
echo 'export ANDROID_HOME=$HOME/Android/Sdk' >> ~/.bashrc
echo 'export ANDROID_SDK_ROOT=$HOME/Android/Sdk' >> ~/.bashrc
```

### 常见 Android SDK 路径

- **Linux**: `$HOME/Android/Sdk`
- **macOS**: `$HOME/Library/Android/sdk`
- **Windows**: `%LOCALAPPDATA%\Android\Sdk`

## 🔧 构建选项详解

### 1. 快速构建 (`quick-build.sh`)

**特点:**
- ⚡ 最快的构建方式
- 🎯 仅构建调试版本
- 📦 自动同步 Capacitor 项目
- 🚀 适合开发测试

**输出:**
- `output/capacitor-mqtt-poc-debug.apk`

### 2. 完整构建 (`build-apk.sh`)

**特点:**
- 🔍 完整的环境检查
- 🧹 自动清理构建文件
- 📱 支持调试和发布版本
- 🔐 自动处理签名配置

**输出:**
- `output/capacitor-mqtt-poc-debug.apk`
- `output/capacitor-mqtt-poc-release.apk`

## 📱 APK 版本说明

### 调试版本 (Debug APK)

**特征:**
- 🔧 包含调试信息
- 📊 文件较大
- 🚀 构建速度快
- 🔓 使用调试签名

**适用场景:**
- 开发测试
- 功能验证
- 内部分享

### 发布版本 (Release APK)

**特征:**
- 🎯 优化性能
- 📦 文件较小
- 🔐 需要正式签名
- 🚀 生产就绪

**适用场景:**
- 正式发布
- 应用商店上传
- 外部分发

## 🔐 签名配置

### 自动签名（测试用）

构建脚本会自动创建测试签名文件：

```
文件: android/app/release-key.keystore
密码: capacitor123
别名: capacitor-mqtt-poc
```

⚠️ **警告**: 测试签名仅用于开发测试，不要用于生产环境！

### 自定义签名（生产用）

#### 方法 1: 环境变量

```bash
export CAPACITOR_RELEASE_STORE_FILE=/path/to/your/keystore.jks
export CAPACITOR_RELEASE_STORE_PASSWORD=your_store_password
export CAPACITOR_RELEASE_KEY_ALIAS=your_key_alias
export CAPACITOR_RELEASE_KEY_PASSWORD=your_key_password
```

#### 方法 2: 替换签名文件

将您的签名文件重命名为 `release-key.keystore` 并放置到 `android/app/` 目录下，然后修改 `android/app/release-signing.gradle` 文件中的密码。

## 📁 输出文件

所有构建的 APK 文件都会输出到 `output/` 目录：

```
output/
├── capacitor-mqtt-poc-debug.apk          # 调试版本
└── capacitor-mqtt-poc-release.apk        # 发布版本
```

## 🛠️ 故障排除

### 常见问题

#### 1. Android SDK 未找到

**错误信息:**
```
ANDROID_HOME 或 ANDROID_SDK_ROOT 环境变量未设置
```

**解决方案:**
```bash
# 设置环境变量
export ANDROID_HOME=/path/to/android/sdk
export ANDROID_SDK_ROOT=/path/to/android/sdk

# 或者让脚本自动检测
# 脚本会尝试常见路径
```

#### 2. Java 版本不兼容

**错误信息:**
```
Unsupported class file major version
```

**解决方案:**
```bash
# 检查 Java 版本
java -version

# 确保使用 JDK 8+
# 可以使用 SDKMAN 管理 Java 版本
```

#### 3. Gradle 构建失败

**错误信息:**
```
Task :app:assembleDebug FAILED
```

**解决方案:**
```bash
# 清理构建文件
npm run clean

# 重新构建
npm run build:apk:debug
```

#### 4. 依赖冲突

**错误信息:**
```
ERESOLVE unable to resolve dependency tree
```

**解决方案:**
```bash
# 使用 legacy-peer-deps
npm install --legacy-peer-deps

# 或者删除 node_modules 重新安装
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### 调试技巧

#### 1. 详细日志

```bash
# 启用详细日志
./build-apk.sh debug --verbose

# 或者直接使用 Gradle
cd android
./gradlew assembleDebug --info --stacktrace
```

#### 2. 检查 APK 内容

```bash
# 使用 aapt 检查 APK 信息
aapt dump badging output/capacitor-mqtt-poc-debug.apk

# 解压 APK 查看内容
unzip -l output/capacitor-mqtt-poc-debug.apk
```

#### 3. 验证签名

```bash
# 检查 APK 签名
jarsigner -verify -verbose -certs output/capacitor-mqtt-poc-release.apk
```

## 📊 构建性能优化

### 1. 加速构建

```bash
# 启用 Gradle 并行构建
echo "org.gradle.parallel=true" >> android/gradle.properties
echo "org.gradle.caching=true" >> android/gradle.properties

# 增加 JVM 内存
echo "org.gradle.jvmargs=-Xmx2048m -XX:MaxPermSize=512m" >> android/gradle.properties
```

### 2. 减少 APK 大小

在 `android/app/build.gradle` 中添加：

```gradle
android {
    buildTypes {
        release {
            shrinkResources true
            minifyEnabled true
        }
    }
}
```

## 🚀 自动化构建

### GitHub Actions 示例

创建 `.github/workflows/build-apk.yml`:

```yaml
name: Build APK
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Setup Java
      uses: actions/setup-java@v3
      with:
        distribution: 'temurin'
        java-version: '11'
        
    - name: Install dependencies
      run: npm install --legacy-peer-deps
      
    - name: Build APK
      run: npm run build:apk:debug
      
    - name: Upload APK
      uses: actions/upload-artifact@v3
      with:
        name: capacitor-mqtt-poc-debug
        path: output/*.apk
```

## 📱 安装和测试

### 安装 APK

#### 方法 1: ADB 安装

```bash
# 启用开发者选项和 USB 调试
adb install output/capacitor-mqtt-poc-debug.apk
```

#### 方法 2: 直接安装

1. 将 APK 文件传输到 Android 设备
2. 在设备上点击 APK 文件
3. 允许安装未知来源应用
4. 按照提示完成安装

### 测试建议

1. **连接测试**: 使用 `test.mosquitto.org:1883`
2. **订阅测试**: 订阅主题 `test/capacitor`
3. **发送测试**: 向同一主题发送消息
4. **验证**: 确认左侧能收到右侧发送的消息

## 📞 技术支持

如果遇到构建问题，请检查：

1. 🔍 环境变量是否正确设置
2. 📦 依赖是否完整安装
3. 🔧 Android SDK 是否正确配置
4. ☕ Java 版本是否兼容

更多问题请参考项目的 `BUILD_INSTRUCTIONS.md` 文件。