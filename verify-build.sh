#!/bin/bash

# APK 构建验证脚本
echo "🔍 验证 APK 构建结果"
echo "===================="

# 检查输出目录
if [ ! -d "output" ]; then
    echo "❌ 输出目录不存在"
    exit 1
fi

echo "📁 输出目录: $(pwd)/output"
echo ""

# 检查调试版本
if [ -f "output/capacitor-mqtt-poc-debug.apk" ]; then
    DEBUG_SIZE=$(du -h "output/capacitor-mqtt-poc-debug.apk" | cut -f1)
    echo "✅ 调试版本: capacitor-mqtt-poc-debug.apk ($DEBUG_SIZE)"
    
    # 验证 APK 文件完整性
    if command -v aapt &> /dev/null; then
        PACKAGE_NAME=$(aapt dump badging "output/capacitor-mqtt-poc-debug.apk" | grep package | awk '{print $2}' | cut -d"'" -f2)
        VERSION_NAME=$(aapt dump badging "output/capacitor-mqtt-poc-debug.apk" | grep versionName | awk '{print $4}' | cut -d"'" -f2)
        echo "   📦 包名: $PACKAGE_NAME"
        echo "   🏷️  版本: $VERSION_NAME"
    fi
else
    echo "❌ 调试版本: 文件不存在"
fi

# 检查发布版本
if [ -f "output/capacitor-mqtt-poc-release.apk" ]; then
    RELEASE_SIZE=$(du -h "output/capacitor-mqtt-poc-release.apk" | cut -f1)
    echo "✅ 发布版本: capacitor-mqtt-poc-release.apk ($RELEASE_SIZE)"
    
    # 验证签名
    if command -v jarsigner &> /dev/null; then
        if jarsigner -verify "output/capacitor-mqtt-poc-release.apk" &> /dev/null; then
            echo "   🔐 签名: 有效"
        else
            echo "   ⚠️  签名: 验证失败"
        fi
    fi
else
    echo "❌ 发布版本: 文件不存在"
fi

echo ""
echo "📊 构建统计:"
echo "============"

# 计算总大小
TOTAL_SIZE=0
if [ -f "output/capacitor-mqtt-poc-debug.apk" ]; then
    DEBUG_BYTES=$(stat -f%z "output/capacitor-mqtt-poc-debug.apk" 2>/dev/null || stat -c%s "output/capacitor-mqtt-poc-debug.apk" 2>/dev/null)
    TOTAL_SIZE=$((TOTAL_SIZE + DEBUG_BYTES))
fi

if [ -f "output/capacitor-mqtt-poc-release.apk" ]; then
    RELEASE_BYTES=$(stat -f%z "output/capacitor-mqtt-poc-release.apk" 2>/dev/null || stat -c%s "output/capacitor-mqtt-poc-release.apk" 2>/dev/null)
    TOTAL_SIZE=$((TOTAL_SIZE + RELEASE_BYTES))
fi

TOTAL_SIZE_MB=$((TOTAL_SIZE / 1024 / 1024))
echo "📦 APK 文件总数: $(ls output/*.apk 2>/dev/null | wc -l)"
echo "💾 总大小: ${TOTAL_SIZE_MB}MB"

echo ""
echo "🚀 安装命令:"
echo "============"
echo "调试版本: adb install output/capacitor-mqtt-poc-debug.apk"
echo "发布版本: adb install output/capacitor-mqtt-poc-release.apk"

echo ""
echo "🎯 测试建议:"
echo "============"
echo "1. 使用 test.mosquitto.org:1883 作为测试服务器"
echo "2. 订阅主题 'test/capacitor'"
echo "3. 发送消息到相同主题验证功能"

echo ""
echo "✅ 验证完成!"