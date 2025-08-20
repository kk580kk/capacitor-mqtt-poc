#!/bin/bash

# 快速 APK 构建脚本 - 简化版本

set -e

echo "🚀 快速构建 Capacitor MQTT POC APK"
echo "=================================="

# 检查必要文件
if [ ! -f "android/gradlew" ]; then
    echo "❌ Android 项目未找到，请先运行完整构建脚本"
    exit 1
fi

# 同步项目
echo "📦 同步 Capacitor 项目..."
npx cap sync android

# 构建调试版本
echo "🔨 构建调试版本 APK..."
cd android
./gradlew assembleDebug
cd ..

# 创建输出目录
mkdir -p output

# 复制 APK
DEBUG_APK=$(find android/app/build/outputs/apk/debug -name "*.apk" -type f | head -1)
if [ -n "$DEBUG_APK" ] && [ -f "$DEBUG_APK" ]; then
    cp "$DEBUG_APK" "output/capacitor-mqtt-poc-debug.apk"
    echo "✅ 调试版本构建成功!"
    echo "📁 输出路径: output/capacitor-mqtt-poc-debug.apk"
    echo "📁 原始文件: $DEBUG_APK"
    
    # 显示文件大小
    APK_SIZE=$(du -h "output/capacitor-mqtt-poc-debug.apk" | cut -f1)
    echo "📊 APK 大小: $APK_SIZE"
else
    echo "❌ APK 构建失败"
    echo "🔍 查找 APK 文件..."
    find android -name "*.apk" -type f 2>/dev/null || echo "未找到 APK 文件"
    exit 1
fi

echo ""
echo "🎉 构建完成!"
echo "💡 提示: 可以直接将 APK 文件拖拽到 Android 设备安装"