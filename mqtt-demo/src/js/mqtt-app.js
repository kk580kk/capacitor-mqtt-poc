import { Capacitor } from '@capacitor/core';

// MQTT 插件导入
let MqttBridge = null;

// 尝试导入 MQTT 插件
async function initMqttPlugin() {
  try {
    if (Capacitor.isNativePlatform()) {
      // 动态导入只在原生平台执行
      const plugin = await import('capacitor-mqtt-native-plugin');
      MqttBridge = plugin.MqttBridge;
      console.log('MQTT Native Plugin loaded successfully');
    } else {
      console.warn('Running in web mode - MQTT native features not available');
      // 在 Web 模式下创建一个模拟对象
      MqttBridge = createMockMqttBridge();
    }
  } catch (error) {
    console.error('Failed to load MQTT plugin:', error);
    // 如果加载失败，也创建模拟对象
    MqttBridge = createMockMqttBridge();
  }
}

// 创建模拟的 MQTT Bridge 用于 Web 开发和测试
function createMockMqttBridge() {
  return {
    connect: async (options) => {
      console.log('Mock MQTT: Connect called with', options);
      throw new Error('MQTT 功能仅在 Android 原生环境中可用');
    },
    disconnect: async () => {
      console.log('Mock MQTT: Disconnect called');
    },
    subscribe: async (options) => {
      console.log('Mock MQTT: Subscribe called with', options);
    },
    unsubscribe: async (options) => {
      console.log('Mock MQTT: Unsubscribe called with', options);
    },
    publish: async (options) => {
      console.log('Mock MQTT: Publish called with', options);
    },
    addListener: (event, callback) => {
      console.log('Mock MQTT: AddListener called for', event);
      return { remove: () => {} };
    }
  };
}

class MqttDemoApp {
  constructor() {
    this.isConnected = false;
    this.subscribedTopics = new Set();
    this.messageCount = 0;
    this.publishCount = 0;
    
    this.initializeElements();
    this.bindEvents();
    this.updateUI();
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
    this.subscribedList = document.getElementById('subscribed-list');
    this.messageLog = document.getElementById('message-log');
    this.clearLogBtn = document.getElementById('clear-log-btn');

    // 发布相关元素
    this.publishTopicInput = document.getElementById('publish-topic');
    this.publishMessageInput = document.getElementById('publish-message');
    this.qosSelect = document.getElementById('qos-select');
    this.retainCheckbox = document.getElementById('retain-checkbox');
    this.publishBtn = document.getElementById('publish-btn');
    this.publishLog = document.getElementById('publish-log');
    this.clearPublishLogBtn = document.getElementById('clear-publish-log-btn');
  }

  bindEvents() {
    this.connectBtn.addEventListener('click', () => this.connect());
    this.disconnectBtn.addEventListener('click', () => this.disconnect());
    this.subscribeBtn.addEventListener('click', () => this.subscribe());
    this.unsubscribeBtn.addEventListener('click', () => this.unsubscribe());
    this.publishBtn.addEventListener('click', () => this.publish());
    this.clearLogBtn.addEventListener('click', () => this.clearMessageLog());
    this.clearPublishLogBtn.addEventListener('click', () => this.clearPublishLog());

    // 回车键快捷操作
    this.subscribeTopicInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !this.subscribeBtn.disabled) {
        this.subscribe();
      }
    });

    this.publishMessageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && e.ctrlKey && !this.publishBtn.disabled) {
        this.publish();
      }
    });
  }

  async connect() {
    if (!MqttBridge) {
      this.showError('MQTT 插件未加载，请在原生 Android 环境中运行');
      return;
    }

    const ip = this.mqttIpInput.value.trim();
    const port = parseInt(this.mqttPortInput.value);
    const clientId = this.clientIdInput.value.trim();

    if (!ip || !port || !clientId) {
      this.showError('请填写完整的连接信息');
      return;
    }

    this.updateConnectionStatus('connecting', '正在连接...');
    this.connectBtn.disabled = true;

    try {
      const connectionOptions = {
        serverURI: `tcp://${ip}`,
        port: port,
        clientId: clientId,
        setCleanSession: true,
        connectionTimeout: 30,
        keepAliveInterval: 60,
        setAutomaticReconnect: true,
      };

      console.log('Connecting with options:', connectionOptions);
      await MqttBridge.connect(connectionOptions);
      
      this.isConnected = true;
      this.updateConnectionStatus('connected', `已连接到 ${ip}:${port}`);
      this.updateUI();
      this.addMessageToLog('系统', '连接成功', new Date());

      // 设置消息监听器
      MqttBridge.addListener('onMessageArrived', (result) => {
        this.onMessageReceived(result);
      });

      MqttBridge.addListener('onConnectionLost', (result) => {
        this.onConnectionLost(result);
      });

    } catch (error) {
      console.error('Connection failed:', error);
      this.showError('连接失败: ' + error.message);
      this.updateConnectionStatus('disconnected', '连接失败');
      this.connectBtn.disabled = false;
    }
  }

  async disconnect() {
    if (!MqttBridge || !this.isConnected) return;

    try {
      await MqttBridge.disconnect();
      this.isConnected = false;
      this.subscribedTopics.clear();
      this.updateConnectionStatus('disconnected', '已断开连接');
      this.updateUI();
      this.updateSubscribedTopicsList();
      this.addMessageToLog('系统', '已断开连接', new Date());
    } catch (error) {
      console.error('Disconnect failed:', error);
      this.showError('断开连接失败: ' + error.message);
    }
  }

  async subscribe() {
    if (!MqttBridge || !this.isConnected) return;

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
      const qos = 0; // 默认 QoS 0
      await MqttBridge.subscribe({ topic, qos });
      
      this.subscribedTopics.add(topic);
      this.updateSubscribedTopicsList();
      this.addMessageToLog('系统', `已订阅主题: ${topic}`, new Date());
      this.subscribeTopicInput.value = '';
    } catch (error) {
      console.error('Subscribe failed:', error);
      this.showError('订阅失败: ' + error.message);
    }
  }

  async unsubscribe() {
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
      await MqttBridge.unsubscribe({ topic });
      
      this.subscribedTopics.delete(topic);
      this.updateSubscribedTopicsList();
      this.addMessageToLog('系统', `已取消订阅主题: ${topic}`, new Date());
      this.subscribeTopicInput.value = '';
    } catch (error) {
      console.error('Unsubscribe failed:', error);
      this.showError('取消订阅失败: ' + error.message);
    }
  }

  async publish() {
    if (!MqttBridge || !this.isConnected) return;

    const topic = this.publishTopicInput.value.trim();
    const message = this.publishMessageInput.value.trim();
    
    if (!topic || !message) {
      this.showError('请输入主题和消息内容');
      return;
    }

    try {
      const qos = parseInt(this.qosSelect.value);
      const retained = this.retainCheckbox.checked;

      await MqttBridge.publish({
        topic,
        payload: message,
        qos,
        retained
      });

      this.publishCount++;
      this.addPublishToLog(topic, message, qos, retained, new Date());
      this.addMessageToLog('系统', `已发布消息到主题: ${topic}`, new Date());
      
      // 清空消息输入框
      this.publishMessageInput.value = '';
    } catch (error) {
      console.error('Publish failed:', error);
      this.showError('发布消息失败: ' + error.message);
    }
  }

  onMessageReceived(result) {
    console.log('Message received:', result);
    this.messageCount++;
    this.addMessageToLog(result.topic, result.message, new Date());
  }

  onConnectionLost(result) {
    console.log('Connection lost:', result);
    this.isConnected = false;
    this.subscribedTopics.clear();
    this.updateConnectionStatus('disconnected', '连接丢失: ' + (result.message || '未知原因'));
    this.updateUI();
    this.updateSubscribedTopicsList();
    this.addMessageToLog('系统', '连接丢失', new Date());
  }

  updateConnectionStatus(status, message) {
    this.connectionStatus.textContent = message;
    this.connectionStatus.className = `status-${status}`;
  }

  updateUI() {
    // 更新按钮状态
    this.connectBtn.disabled = this.isConnected;
    this.disconnectBtn.disabled = !this.isConnected;
    this.subscribeBtn.disabled = !this.isConnected;
    this.unsubscribeBtn.disabled = !this.isConnected;
    this.publishBtn.disabled = !this.isConnected;

    // 更新输入框状态
    this.mqttIpInput.disabled = this.isConnected;
    this.mqttPortInput.disabled = this.isConnected;
    this.clientIdInput.disabled = this.isConnected;
  }

  updateSubscribedTopicsList() {
    this.subscribedList.innerHTML = '';
    this.subscribedTopics.forEach(topic => {
      const li = document.createElement('li');
      li.textContent = topic;
      this.subscribedList.appendChild(li);
    });
  }

  addMessageToLog(topic, message, timestamp) {
    const messageEntry = document.createElement('div');
    messageEntry.className = 'message-entry';
    
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = timestamp.toLocaleString();
    
    const topicDiv = document.createElement('div');
    topicDiv.className = 'message-topic';
    topicDiv.textContent = `主题: ${topic}`;
    
    const payloadDiv = document.createElement('div');
    payloadDiv.className = 'message-payload';
    payloadDiv.textContent = `消息: ${message}`;
    
    messageEntry.appendChild(timeDiv);
    messageEntry.appendChild(topicDiv);
    messageEntry.appendChild(payloadDiv);
    
    this.messageLog.appendChild(messageEntry);
    this.messageLog.scrollTop = this.messageLog.scrollHeight;
  }

  addPublishToLog(topic, message, qos, retained, timestamp) {
    const publishEntry = document.createElement('div');
    publishEntry.className = 'publish-entry';
    
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = timestamp.toLocaleString();
    
    const topicDiv = document.createElement('div');
    topicDiv.className = 'message-topic';
    topicDiv.textContent = `主题: ${topic}`;
    
    const payloadDiv = document.createElement('div');
    payloadDiv.className = 'message-payload';
    payloadDiv.textContent = `消息: ${message}`;
    
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'message-time';
    optionsDiv.textContent = `QoS: ${qos}, 保留: ${retained ? '是' : '否'}`;
    
    publishEntry.appendChild(timeDiv);
    publishEntry.appendChild(topicDiv);
    publishEntry.appendChild(payloadDiv);
    publishEntry.appendChild(optionsDiv);
    
    this.publishLog.appendChild(publishEntry);
    this.publishLog.scrollTop = this.publishLog.scrollHeight;
  }

  clearMessageLog() {
    this.messageLog.innerHTML = '';
    this.messageCount = 0;
  }

  clearPublishLog() {
    this.publishLog.innerHTML = '';
    this.publishCount = 0;
  }

  showError(message) {
    alert(message); // 简单的错误提示，实际项目中可以使用更好的 UI
    console.error(message);
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', async () => {
  await initMqttPlugin();
  window.mqttApp = new MqttDemoApp();
  console.log('MQTT Demo App initialized');
});

// 导出给调试使用
window.MqttBridge = MqttBridge;