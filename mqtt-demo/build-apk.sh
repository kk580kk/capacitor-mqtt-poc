#!/bin/bash

# MQTT Demo APK 构建脚本
# 此脚本用于构建 Android APK 文件

set -e  # 遇到错误立即退出

echo "🚀 开始构建 MQTT Demo Android APK..."

# 检查 Node.js 环境
echo "📋 检查 Node.js 环境..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi
echo "✅ Node.js 版本: $(node --version)"

# 检查 npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装"
    exit 1
fi
echo "✅ npm 版本: $(npm --version)"

# 安装依赖
echo "📦 安装项目依赖..."
npm install --legacy-peer-deps

# 构建 Web 项目
echo "🔨 构建 Web 项目..."
npm run build

# 同步到 Android 平台
echo "🔄 同步到 Android 平台..."
npx cap sync android

# 检查 Java 环境
echo "☕检查 Java 环境..."
if ! command -v java &> /dev/null; then
    echo "❌ Java 未安装，正在安装 OpenJDK 17..."
    # 在 Ubuntu/Debian 系统上安装 OpenJDK
    if command -v apt-get &> /dev/null; then
        sudo apt-get update
        sudo apt-get install -y openjdk-17-jdk
    else
        echo "❌ 请手动安装 Java 17 或更高版本"
        exit 1
    fi
fi

# 设置 JAVA_HOME
export JAVA_HOME=$(readlink -f /usr/bin/java | sed "s:bin/java::")
echo "✅ JAVA_HOME: $JAVA_HOME"

# 检查 Android SDK
echo "📱 检查 Android SDK..."
if [ -z "$ANDROID_SDK_ROOT" ] && [ -z "$ANDROID_HOME" ]; then
    echo "⚠️  Android SDK 未配置，正在下载..."
    
    # 创建 Android SDK 目录
    ANDROID_SDK_ROOT="$HOME/android-sdk"
    mkdir -p "$ANDROID_SDK_ROOT"
    cd "$ANDROID_SDK_ROOT"
    
    # 下载 Android SDK 命令行工具
    echo "📥 下载 Android SDK 命令行工具..."
    wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
    unzip -q commandlinetools-linux-11076708_latest.zip
    rm commandlinetools-linux-11076708_latest.zip
    
    # 创建正确的目录结构
    mkdir -p cmdline-tools/latest
    mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true
    
    # 设置环境变量
    export ANDROID_SDK_ROOT="$ANDROID_SDK_ROOT"
    export ANDROID_HOME="$ANDROID_SDK_ROOT"
    export PATH="$PATH:$ANDROID_SDK_ROOT/cmdline-tools/latest/bin:$ANDROID_SDK_ROOT/platform-tools"
    
    # 接受许可证并安装必要的包
    echo "📥 安装 Android SDK 包..."
    yes | sdkmanager --licenses >/dev/null 2>&1 || true
    sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0" >/dev/null
    
    cd - >/dev/null
else
    # 使用现有的 Android SDK
    if [ -n "$ANDROID_SDK_ROOT" ]; then
        export ANDROID_HOME="$ANDROID_SDK_ROOT"
    else
        export ANDROID_SDK_ROOT="$ANDROID_HOME"
    fi
    export PATH="$PATH:$ANDROID_SDK_ROOT/cmdline-tools/latest/bin:$ANDROID_SDK_ROOT/platform-tools"
fi

echo "✅ Android SDK Root: $ANDROID_SDK_ROOT"

# 检查 Gradle 包装器
echo "🔧 检查 Gradle 包装器..."
cd android
if [ ! -f "gradlew" ]; then
    echo "❌ Gradle 包装器不存在"
    exit 1
fi

# 给 gradlew 执行权限
chmod +x gradlew

# 构建 APK
echo "🔨 构建 Android APK..."
./gradlew assembleDebug

# 检查 APK 是否生成成功
APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
    echo "✅ APK 构建成功！"
    echo "📍 APK 位置: $(pwd)/$APK_PATH"
    
    # 复制 APK 到项目根目录
    cp "$APK_PATH" "../mqtt-demo-debug.apk"
    echo "📍 APK 已复制到: $(dirname $(pwd))/mqtt-demo-debug.apk"
    
    # 显示 APK 信息
    echo "📊 APK 信息:"
    ls -lh "../mqtt-demo-debug.apk"
    
else
    echo "❌ APK 构建失败"
    exit 1
fi

cd ..

echo "🎉 构建完成！"
echo ""
echo "📱 安装说明："
echo "1. 将 mqtt-demo-debug.apk 传输到 Android 设备"
echo "2. 在设备上启用"未知来源"应用安装"
echo "3. 点击 APK 文件进行安装"
echo ""
echo "🔧 开发说明："
echo "- 使用 adb install mqtt-demo-debug.apk 直接安装到连接的设备"
echo "- 使用 npx cap run android 在开发模式下运行"