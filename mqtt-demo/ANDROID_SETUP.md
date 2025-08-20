# Android 开发环境设置指南

## 📋 前置要求

在构建 APK 之前，需要设置 Android 开发环境。

## 🔧 方法一：使用 Android Studio（推荐）

### 1. 下载安装 Android Studio
- 访问 [Android Studio 官网](https://developer.android.com/studio)
- 下载并安装最新版本

### 2. 安装 Android SDK
- 打开 Android Studio
- 进入 `Settings` → `Appearance & Behavior` → `System Settings` → `Android SDK`
- 安装以下组件：
  - Android SDK Platform 33 (或更高)
  - Android SDK Build-Tools 33.0.0 (或更高)
  - Android SDK Platform-Tools

### 3. 配置项目
1. 复制配置文件：
   ```bash
   cp android/local.properties.example android/local.properties
   ```

2. 编辑 `android/local.properties`，设置正确的 SDK 路径：
   ```properties
   # 根据你的系统修改路径
   sdk.dir=/path/to/your/Android/Sdk
   ```

3. 常见的 SDK 路径：
   - **Windows**: `C:\Users\YourName\AppData\Local\Android\Sdk`
   - **macOS**: `/Users/YourName/Library/Android/sdk`
   - **Linux**: `/home/YourName/Android/Sdk`

### 4. 构建 APK
```bash
./build-simple.sh
```

## 🔧 方法二：命令行安装 Android SDK

### 1. 下载 Android SDK 命令行工具
```bash
# Linux
wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
unzip commandlinetools-linux-11076708_latest.zip

# 创建 SDK 目录
mkdir -p ~/Android/Sdk/cmdline-tools
mv cmdline-tools ~/Android/Sdk/cmdline-tools/latest
```

### 2. 设置环境变量
```bash
export ANDROID_HOME=~/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools
```

### 3. 安装必要的包
```bash
# 接受许可证
yes | sdkmanager --licenses

# 安装 SDK 组件
sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"
```

### 4. 配置项目
```bash
# 创建 local.properties
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
```

### 5. 构建 APK
```bash
./build-simple.sh
```

## 🐳 方法三：使用 Docker（高级用户）

创建 Dockerfile：
```dockerfile
FROM openjdk:17-jdk

# 安装 Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
RUN apt-get install -y nodejs

# 安装 Android SDK
ENV ANDROID_HOME=/opt/android-sdk
RUN mkdir -p ${ANDROID_HOME}/cmdline-tools && \
    wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip && \
    unzip commandlinetools-linux-11076708_latest.zip -d ${ANDROID_HOME}/cmdline-tools && \
    mv ${ANDROID_HOME}/cmdline-tools/cmdline-tools ${ANDROID_HOME}/cmdline-tools/latest

ENV PATH=${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools

# 安装 SDK 组件
RUN yes | sdkmanager --licenses && \
    sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"

WORKDIR /app
COPY . .
RUN echo "sdk.dir=${ANDROID_HOME}" > android/local.properties
RUN npm install --legacy-peer-deps && npm run build && npx cap sync android

CMD ["./android/gradlew", "-p", "android", "assembleDebug"]
```

## ✅ 验证安装

运行以下命令验证环境：

```bash
# 检查 Java
java -version

# 检查 Android SDK（如果设置了环境变量）
adb --version

# 检查 Gradle
cd android && ./gradlew --version
```

## 🚀 构建 APK

环境设置完成后，使用以下方法构建：

### 自动构建脚本
```bash
./build-simple.sh
```

### 手动构建
```bash
npm install --legacy-peer-deps
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

## 📱 安装到设备

### 使用 ADB
```bash
# 连接设备并启用 USB 调试
adb install mqtt-demo-debug.apk
```

### 手动安装
1. 将 APK 文件传输到设备
2. 启用"未知来源"安装
3. 点击 APK 文件安装

## 🔍 故障排除

### 常见错误

#### 1. `SDK location not found`
- 确保 `android/local.properties` 存在且路径正确
- 检查 SDK 路径是否有效

#### 2. `Gradle build failed`
- 检查网络连接（首次构建需要下载依赖）
- 确保 Java 版本兼容（推荐 Java 17）

#### 3. `Permission denied: gradlew`
```bash
chmod +x android/gradlew
```

### 获取帮助
- 查看 Android Studio 的 Build Output
- 使用 `./gradlew assembleDebug --stacktrace` 获取详细错误信息

---

设置完成后，你就可以成功构建和测试 MQTT Demo 应用了！