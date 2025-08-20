#!/bin/bash

# MQTT Demo 简化构建脚本
# 此脚本用于在已配置 Android 开发环境的系统上构建 APK

set -e  # 遇到错误立即退出

echo "🚀 开始构建 MQTT Demo Android APK..."

# 安装依赖
echo "📦 安装项目依赖..."
npm install --legacy-peer-deps

# 构建 Web 项目
echo "🔨 构建 Web 项目..."
npm run build

# 同步到 Android 平台
echo "🔄 同步到 Android 平台..."
npx cap sync android

# 检查 Android 目录是否存在
if [ ! -d "android" ]; then
    echo "❌ Android 平台未找到，请先运行 'npx cap add android'"
    exit 1
fi

cd android

# 给 gradlew 执行权限
chmod +x gradlew

echo "🔨 构建 Android APK..."
echo "注意：首次构建可能需要较长时间下载依赖..."

# 构建 APK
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