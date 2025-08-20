#!/bin/bash

echo "=== Capacitor MQTT POC 测试脚本 ==="
echo ""

# 检查 Node.js 版本
echo "1. 检查 Node.js 版本："
node --version
echo ""

# 检查 npm 版本
echo "2. 检查 npm 版本："
npm --version
echo ""

# 检查项目依赖
echo "3. 检查项目依赖："
npm list --depth=0
echo ""

# 同步项目
echo "4. 同步 Capacitor 项目："
npx cap sync
echo ""

# 检查 Android 项目
echo "5. 检查 Android 项目结构："
if [ -d "android" ]; then
    echo "✓ Android 项目目录存在"
    if [ -f "android/app/capacitor.build.gradle" ]; then
        echo "✓ Capacitor 构建配置存在"
        if grep -q "capacitor-mqtt-native-plugin" android/app/capacitor.build.gradle; then
            echo "✓ MQTT 插件已正确配置"
        else
            echo "✗ MQTT 插件配置缺失"
        fi
    else
        echo "✗ Capacitor 构建配置缺失"
    fi
else
    echo "✗ Android 项目目录不存在"
fi
echo ""

# 检查 Web 资源
echo "6. 检查 Web 资源："
if [ -f "www/index.html" ]; then
    echo "✓ 主页面存在"
fi
if [ -f "www/js/app.js" ]; then
    echo "✓ 应用逻辑存在"
fi
if [ -f "www/styles.css" ]; then
    echo "✓ 样式文件存在"
fi
echo ""

echo "=== 测试完成 ==="
echo ""
echo "下一步："
echo "1. 确保 Android Studio 已安装"
echo "2. 运行: npm run android:open"
echo "3. 在 Android Studio 中构建并运行到设备"
echo "4. 使用 test.mosquitto.org:1883 进行 MQTT 连接测试"
echo ""