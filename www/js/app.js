class MQTTApp {
    constructor() {
        this.isConnected = false;
        this.subscribedTopics = new Set();
        this.mqttBridge = null;
        
        this.initializeElements();
        this.attachEventListeners();
        this.initializeMQTT();
        this.generateClientId();
    }

    initializeElements() {
        // 连接相关元素
        this.mqttIpInput = document.getElementById('mqtt-ip');
        this.mqttPortInput = document.getElementById('mqtt-port');
        this.clientIdInput = document.getElementById('client-id');
        this.connectBtn = document.getElementById('connect-btn');
        this.disconnectBtn = document.getElementById('disconnect-btn');
        this.connectionStatus = document.getElementById('connection-status');

        // 订阅相关元素
        this.subscribeTopicInput = document.getElementById('subscribe-topic');
        this.subscribeBtn = document.getElementById('subscribe-btn');
        this.unsubscribeBtn = document.getElementById('unsubscribe-btn');
        this.receivedMessages = document.getElementById('received-messages');

        // 发布相关元素
        this.publishTopicInput = document.getElementById('publish-topic');
        this.messageContentInput = document.getElementById('message-content');
        this.publishBtn = document.getElementById('publish-btn');
        this.sentMessages = document.getElementById('sent-messages');
    }

    attachEventListeners() {
        this.connectBtn.addEventListener('click', () => this.connect());
        this.disconnectBtn.addEventListener('click', () => this.disconnect());
        this.subscribeBtn.addEventListener('click', () => this.subscribe());
        this.unsubscribeBtn.addEventListener('click', () => this.unsubscribe());
        this.publishBtn.addEventListener('click', () => this.publish());

        // Enter 键支持
        this.messageContentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.publish();
            }
        });
    }

    generateClientId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 5);
        this.clientIdInput.value = `capacitor_mqtt_${timestamp}_${random}`;
    }

    async initializeMQTT() {
        try {
            // 检查是否在原生环境中运行
            if (window.Capacitor && window.Capacitor.isNativePlatform()) {
                // 动态导入 MQTT 插件
                const { MqttBridge } = await import('capacitor-mqtt-native-plugin');
                this.mqttBridge = MqttBridge;
                
                // 设置消息监听器
                this.mqttBridge.addListener('onMessageArrived', (result) => {
                    this.onMessageReceived(result.topic, result.message);
                });

                this.mqttBridge.addListener('onConnectionLost', (result) => {
                    this.onConnectionLost(result.cause);
                });

                console.log('MQTT 插件初始化成功');
            } else {
                console.log('运行在 Web 环境中，MQTT 功能受限');
                this.showWebWarning();
            }
        } catch (error) {
            console.error('MQTT 插件初始化失败:', error);
            this.showError('MQTT 插件初始化失败: ' + error.message);
        }
    }

    showWebWarning() {
        this.connectionStatus.textContent = 'Web 环境 - MQTT 功能需要在 Android 应用中测试';
        this.connectionStatus.className = 'status connecting';
    }

    async connect() {
        if (!this.mqttBridge) {
            this.showError('MQTT 插件未初始化，请在 Android 设备上运行');
            return;
        }

        const ip = this.mqttIpInput.value.trim();
        const port = parseInt(this.mqttPortInput.value.trim());
        const clientId = this.clientIdInput.value.trim();

        if (!ip || !port || !clientId) {
            this.showError('请填写完整的连接信息');
            return;
        }

        this.updateConnectionStatus('连接中...', 'connecting');
        this.connectBtn.disabled = true;

        try {
            const connectionOptions = {
                serverURI: `tcp://${ip}`,
                port: port,
                clientId: clientId,
                setCleanSession: true,
                connectionTimeout: 30,
                keepAliveInterval: 60,
                setAutomaticReconnect: true
            };

            await this.mqttBridge.connect(connectionOptions);
            this.isConnected = true;
            this.updateConnectionStatus('已连接', 'connected');
            this.updateButtonStates();
            this.addLogMessage('系统', `成功连接到 ${ip}:${port}`, 'system');
        } catch (error) {
            console.error('连接失败:', error);
            this.showError('连接失败: ' + error.message);
            this.updateConnectionStatus('连接失败', 'disconnected');
            this.connectBtn.disabled = false;
        }
    }

    async disconnect() {
        if (!this.mqttBridge || !this.isConnected) {
            return;
        }

        try {
            await this.mqttBridge.disconnect();
            this.isConnected = false;
            this.subscribedTopics.clear();
            this.updateConnectionStatus('已断开', 'disconnected');
            this.updateButtonStates();
            this.addLogMessage('系统', '已断开连接', 'system');
        } catch (error) {
            console.error('断开连接失败:', error);
            this.showError('断开连接失败: ' + error.message);
        }
    }

    async subscribe() {
        if (!this.mqttBridge || !this.isConnected) {
            this.showError('请先连接到 MQTT 服务器');
            return;
        }

        const topic = this.subscribeTopicInput.value.trim();
        if (!topic) {
            this.showError('请输入要订阅的主题');
            return;
        }

        if (this.subscribedTopics.has(topic)) {
            this.showError('已经订阅了该主题');
            return;
        }

        try {
            const qos = 0;
            await this.mqttBridge.subscribe({ topic, qos });
            this.subscribedTopics.add(topic);
            this.addLogMessage('系统', `成功订阅主题: ${topic}`, 'system');
            this.updateButtonStates();
        } catch (error) {
            console.error('订阅失败:', error);
            this.showError('订阅失败: ' + error.message);
        }
    }

    async unsubscribe() {
        if (!this.mqttBridge || !this.isConnected) {
            this.showError('请先连接到 MQTT 服务器');
            return;
        }

        const topic = this.subscribeTopicInput.value.trim();
        if (!topic) {
            this.showError('请输入要取消订阅的主题');
            return;
        }

        if (!this.subscribedTopics.has(topic)) {
            this.showError('未订阅该主题');
            return;
        }

        try {
            await this.mqttBridge.unsubscribe({ topic });
            this.subscribedTopics.delete(topic);
            this.addLogMessage('系统', `取消订阅主题: ${topic}`, 'system');
            this.updateButtonStates();
        } catch (error) {
            console.error('取消订阅失败:', error);
            this.showError('取消订阅失败: ' + error.message);
        }
    }

    async publish() {
        if (!this.mqttBridge || !this.isConnected) {
            this.showError('请先连接到 MQTT 服务器');
            return;
        }

        const topic = this.publishTopicInput.value.trim();
        const payload = this.messageContentInput.value.trim();

        if (!topic || !payload) {
            this.showError('请输入主题和消息内容');
            return;
        }

        try {
            const qos = 0;
            const retained = false;
            await this.mqttBridge.publish({ topic, payload, qos, retained });
            
            this.addSentMessage(topic, payload);
            this.messageContentInput.value = '';
            this.addLogMessage('系统', `消息发送成功到主题: ${topic}`, 'system');
        } catch (error) {
            console.error('发送消息失败:', error);
            this.showError('发送消息失败: ' + error.message);
        }
    }

    onMessageReceived(topic, message) {
        console.log('收到消息:', topic, message);
        this.addReceivedMessage(topic, message);
    }

    onConnectionLost(cause) {
        console.log('连接丢失:', cause);
        this.isConnected = false;
        this.subscribedTopics.clear();
        this.updateConnectionStatus('连接丢失', 'disconnected');
        this.updateButtonStates();
        this.addLogMessage('系统', `连接丢失: ${cause}`, 'error');
    }

    updateConnectionStatus(text, className) {
        this.connectionStatus.textContent = text;
        this.connectionStatus.className = `status ${className}`;
    }

    updateButtonStates() {
        this.connectBtn.disabled = this.isConnected;
        this.disconnectBtn.disabled = !this.isConnected;
        this.subscribeBtn.disabled = !this.isConnected;
        this.unsubscribeBtn.disabled = !this.isConnected || !this.subscribedTopics.has(this.subscribeTopicInput.value.trim());
        this.publishBtn.disabled = !this.isConnected;
    }

    addReceivedMessage(topic, message) {
        const messageElement = this.createMessageElement(topic, message, 'received');
        this.receivedMessages.insertBefore(messageElement, this.receivedMessages.firstChild);
        this.scrollToTop(this.receivedMessages);
    }

    addSentMessage(topic, message) {
        const messageElement = this.createMessageElement(topic, message, 'sent');
        this.sentMessages.insertBefore(messageElement, this.sentMessages.firstChild);
        this.scrollToTop(this.sentMessages);
    }

    addLogMessage(source, message, type) {
        // 可以在控制台或专门的日志区域显示系统消息
        console.log(`[${source}] ${message}`);
    }

    createMessageElement(topic, message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message-item ${type}`;

        const timestamp = new Date().toLocaleTimeString();
        const typeText = type === 'received' ? '接收' : '发送';

        messageDiv.innerHTML = `
            <div class="message-header">
                ${timestamp} - ${typeText} - <span class="message-topic">${topic}</span>
            </div>
            <div class="message-content">${this.escapeHtml(message)}</div>
        `;

        return messageDiv;
    }

    scrollToTop(element) {
        element.scrollTop = 0;
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    showError(message) {
        alert('错误: ' + message);
        console.error(message);
    }
}

// 当 DOM 加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new MQTTApp();
});

// 监听输入变化以更新按钮状态
document.addEventListener('input', (e) => {
    if (window.mqttApp) {
        window.mqttApp.updateButtonStates();
    }
});

// 导出到全局作用域用于调试
window.mqttApp = null;
document.addEventListener('DOMContentLoaded', () => {
    window.mqttApp = new MQTTApp();
});