#!/bin/bash

# Capacitor MQTT POC - APK 构建脚本
# 支持构建调试版本和发布版本的 APK

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的信息
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查必要的工具
check_requirements() {
    print_info "检查构建环境..."
    
    # 检查 Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js 未安装，请先安装 Node.js"
        exit 1
    fi
    print_success "Node.js 版本: $(node --version)"
    
    # 检查 npm
    if ! command -v npm &> /dev/null; then
        print_error "npm 未安装"
        exit 1
    fi
    print_success "npm 版本: $(npm --version)"
    
    # 检查 Java
    if ! command -v java &> /dev/null; then
        print_error "Java 未安装，请先安装 JDK"
        exit 1
    fi
    print_success "Java 版本: $(java -version 2>&1 | head -n 1)"
    
    # 检查 Android SDK
    if [ -z "$ANDROID_HOME" ] && [ -z "$ANDROID_SDK_ROOT" ]; then
        print_warning "ANDROID_HOME 或 ANDROID_SDK_ROOT 环境变量未设置"
        print_warning "尝试使用默认路径..."
        
        # 常见的 Android SDK 路径
        POSSIBLE_PATHS=(
            "$HOME/Android/Sdk"
            "$HOME/Library/Android/sdk"
            "/opt/android-sdk"
            "/usr/lib/android-sdk"
        )
        
        for path in "${POSSIBLE_PATHS[@]}"; do
            if [ -d "$path" ]; then
                export ANDROID_HOME="$path"
                export ANDROID_SDK_ROOT="$path"
                print_success "找到 Android SDK: $path"
                break
            fi
        done
        
        if [ -z "$ANDROID_HOME" ]; then
            print_error "无法找到 Android SDK，请设置 ANDROID_HOME 环境变量"
            exit 1
        fi
    else
        print_success "Android SDK 路径: ${ANDROID_HOME:-$ANDROID_SDK_ROOT}"
    fi
    
    # 检查 Gradle Wrapper
    if [ ! -f "android/gradlew" ]; then
        print_error "Gradle Wrapper 不存在，请确保 Android 项目已正确初始化"
        exit 1
    fi
    print_success "Gradle Wrapper 已找到"
}

# 安装依赖
install_dependencies() {
    print_info "安装项目依赖..."
    npm install --legacy-peer-deps
    print_success "依赖安装完成"
}

# 同步 Capacitor 项目
sync_capacitor() {
    print_info "同步 Capacitor 项目..."
    npx cap sync android
    print_success "Capacitor 项目同步完成"
}

# 清理构建文件
clean_build() {
    print_info "清理之前的构建文件..."
    
    # 清理 Android 构建文件
    if [ -d "android/app/build" ]; then
        rm -rf android/app/build
        print_success "清理 Android 构建文件"
    fi
    
    # 清理 Gradle 缓存
    cd android
    ./gradlew clean
    cd ..
    print_success "Gradle 清理完成"
}

# 构建调试版本 APK
build_debug_apk() {
    print_info "构建调试版本 APK..."
    
    cd android
    ./gradlew assembleDebug
    cd ..
    
    # 检查 APK 是否生成成功
    DEBUG_APK=$(find android/app/build/outputs/apk/debug -name "*.apk" -type f | head -1)
    if [ -n "$DEBUG_APK" ] && [ -f "$DEBUG_APK" ]; then
        # 创建输出目录
        mkdir -p output
        
        # 复制 APK 到输出目录
        cp "$DEBUG_APK" "output/capacitor-mqtt-poc-debug.apk"
        
        print_success "调试版本 APK 构建成功!"
        print_success "输出路径: output/capacitor-mqtt-poc-debug.apk"
        
        # 显示 APK 信息
        APK_SIZE=$(du -h "output/capacitor-mqtt-poc-debug.apk" | cut -f1)
        print_info "APK 大小: $APK_SIZE"
    else
        print_error "调试版本 APK 构建失败"
        exit 1
    fi
}

# 构建发布版本 APK
build_release_apk() {
    print_info "构建发布版本 APK..."
    
    # 检查是否存在签名配置
    KEYSTORE_FILE="android/app/release-key.keystore"
    if [ ! -f "$KEYSTORE_FILE" ]; then
        print_warning "未找到发布签名文件，将创建测试签名..."
        create_test_keystore
    fi
    
    cd android
    ./gradlew assembleRelease
    cd ..
    
    # 检查 APK 是否生成成功
    RELEASE_APK=$(find android/app/build/outputs/apk/release -name "*.apk" -type f | head -1)
    if [ -n "$RELEASE_APK" ] && [ -f "$RELEASE_APK" ]; then
        # 创建输出目录
        mkdir -p output
        
        # 复制 APK 到输出目录
        cp "$RELEASE_APK" "output/capacitor-mqtt-poc-release.apk"
        
        print_success "发布版本 APK 构建成功!"
        print_success "输出路径: output/capacitor-mqtt-poc-release.apk"
        
        # 显示 APK 信息
        APK_SIZE=$(du -h "output/capacitor-mqtt-poc-release.apk" | cut -f1)
        print_info "APK 大小: $APK_SIZE"
    else
        print_error "发布版本 APK 构建失败"
        exit 1
    fi
}

# 创建测试签名文件
create_test_keystore() {
    print_info "创建测试签名文件..."
    
    KEYSTORE_FILE="android/app/release-key.keystore"
    KEYSTORE_PASSWORD="capacitor123"
    KEY_ALIAS="capacitor-mqtt-poc"
    
    # 创建 keystore
    keytool -genkey -v -keystore "$KEYSTORE_FILE" \
        -alias "$KEY_ALIAS" \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -storepass "$KEYSTORE_PASSWORD" \
        -keypass "$KEYSTORE_PASSWORD" \
        -dname "CN=Capacitor MQTT POC, OU=Development, O=Test, L=City, S=State, C=CN"
    
    print_success "测试签名文件创建完成"
    print_warning "注意: 这是测试签名，不要用于生产环境!"
}

# 显示构建结果
show_results() {
    print_info "构建结果:"
    echo "----------------------------------------"
    
    if [ -f "output/capacitor-mqtt-poc-debug.apk" ]; then
        DEBUG_SIZE=$(du -h "output/capacitor-mqtt-poc-debug.apk" | cut -f1)
        echo "✓ 调试版本: output/capacitor-mqtt-poc-debug.apk ($DEBUG_SIZE)"
    fi
    
    if [ -f "output/capacitor-mqtt-poc-release.apk" ]; then
        RELEASE_SIZE=$(du -h "output/capacitor-mqtt-poc-release.apk" | cut -f1)
        echo "✓ 发布版本: output/capacitor-mqtt-poc-release.apk ($RELEASE_SIZE)"
    fi
    
    echo "----------------------------------------"
    print_success "所有 APK 文件已生成到 output/ 目录"
}

# 显示帮助信息
show_help() {
    echo "Capacitor MQTT POC - APK 构建脚本"
    echo ""
    echo "用法:"
    echo "  $0 [选项]"
    echo ""
    echo "选项:"
    echo "  debug     仅构建调试版本"
    echo "  release   仅构建发布版本"
    echo "  both      构建调试和发布版本 (默认)"
    echo "  clean     仅清理构建文件"
    echo "  help      显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 debug          # 仅构建调试版本"
    echo "  $0 release        # 仅构建发布版本"
    echo "  $0 both           # 构建两个版本"
    echo "  $0 clean          # 清理构建文件"
    echo ""
}

# 主函数
main() {
    echo "========================================"
    echo "  Capacitor MQTT POC - APK 构建脚本"
    echo "========================================"
    echo ""
    
    # 解析命令行参数
    BUILD_TYPE=${1:-both}
    
    case $BUILD_TYPE in
        "help"|"-h"|"--help")
            show_help
            exit 0
            ;;
        "clean")
            check_requirements
            clean_build
            print_success "清理完成"
            exit 0
            ;;
        "debug")
            check_requirements
            install_dependencies
            sync_capacitor
            clean_build
            build_debug_apk
            show_results
            ;;
        "release")
            check_requirements
            install_dependencies
            sync_capacitor
            clean_build
            build_release_apk
            show_results
            ;;
        "both")
            check_requirements
            install_dependencies
            sync_capacitor
            clean_build
            build_debug_apk
            build_release_apk
            show_results
            ;;
        *)
            print_error "未知选项: $BUILD_TYPE"
            show_help
            exit 1
            ;;
    esac
    
    echo ""
    print_success "构建完成! 🎉"
    print_info "可以将 APK 文件安装到 Android 设备进行测试"
}

# 运行主函数
main "$@"