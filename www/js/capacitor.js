// Capacitor 核心文件，在实际构建时会自动生成
// 这里提供一个简单的 fallback 用于浏览器测试
if (typeof window.Capacitor === 'undefined') {
    window.Capacitor = {
        isNativePlatform: () => false,
        getPlatform: () => 'web',
        Plugins: {}
    };
}