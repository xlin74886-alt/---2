/**
 * 全局API配置文件
 * 统一管理所有API地址，方便修改和维护
 * 
 * 使用方法：在HTML中引入此文件，放在其他JS之前
 * <script src="config.js"></script>
 */

// ============ API配置 ============
const API_CONFIG = {
    
    // ============ SCADA传感器数据接口 ============
    // 开发板IP地址（DAYU800数据来源）
    SENSOR: {
        baseUrl: 'http://10.23.72.36:5000',
        endpoint: '/api/sensor_data',
        // 完整URL
        get url() {
            return this.baseUrl + this.endpoint;
        }
    },
    
    // ============ 3D模型服务器 ============
    // 风机3D模型文件存放地址
    MODEL_SERVER: {
        baseUrl: 'http://47.100.17.75/lod2',
        models: {
            head: '/tb.glb',         // 风机头部
            internal: '/nb.glb',     // 风机内部
            generator: '/fdj.glb',   // 发电机
            transformer: '/bdq.glb', // 变压器
            bearing: '/zc.glb'       // 轴承
        },
        // 获取完整模型URL
        getModelUrl(modelName) {
            return this.baseUrl + (this.models[modelName] || '');
        }
    },
    
    // ============ AI大模型接口 ============
    // 火山引擎豆包大模型
    AI_MODEL: {
        baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
        apiKey: 'f9f0f49f-a4d8-45bd-a41b-95953ef7a57f',
        model: 'doubao-seed-1-6-251015',
        // 请求配置
        temperature: 0.7,
        maxTokens: 2000,
        topP: 0.9
    },
    
    // ============ 鸟类检测接口 ============
    // 板端鸟类检测推理服务
    BIRD_DETECTION: {
        baseUrl: 'http://localhost:8080',
        endpoint: '/detect',
        imageEndpoint: '/detect_image',
        get url() {
            return this.baseUrl + this.endpoint;
        }
    },
    
    // ============ 风扇/叶片缺陷检测接口 ============
    // 板端风扇缺陷检测推理服务
    FAN_DETECTION: {
        baseUrl: 'http://localhost:8080',
        endpoint: '/detect_fan',
        imageEndpoint: '/detect_fan_image',
        get url() {
            return this.baseUrl + this.endpoint;
        }
    },
    
    // ============ 轮询间隔配置（毫秒）============
    INTERVALS: {
        sensor: 500,         // 传感器数据轮询（500ms）
        gearFault: 1000,     // 齿轮故障检测（1秒）
        iceWarning: 30000,   // 结冰预警（30秒）
        alerts: 5000         // 告警检查（5秒）
    },
    
    // ============ 邮件发送配置（EmailJS）============
    EMAIL: {
        PUBLIC_KEY: 'hKc43Kiv2QzDVyw1E',
        SERVICE_ID: 'service_gjt12ax',
        TEMPLATE_ID: 'template_fmj7mbj',
        defaultEmail: 'lmh456456456@qq.com'
    }
};

// ============ 兼容性导出 ============
// 为了兼容现有代码，创建别名

// SCADA传感器API（兼容 main.js, sensor-data.js）
const SENSOR_API = {
    baseUrl: API_CONFIG.SENSOR.baseUrl,
    endpoint: API_CONFIG.SENSOR.endpoint,
    interval: API_CONFIG.INTERVALS.sensor
};

// 齿轮故障API（兼容 gear-fault.js）
const GEAR_API = {
    baseUrl: API_CONFIG.SENSOR.baseUrl,
    endpoint: API_CONFIG.SENSOR.endpoint,
    interval: API_CONFIG.INTERVALS.gearFault
};

// 结冰预警API（兼容 ai.js）
const ICE_API = {
    baseUrl: API_CONFIG.SENSOR.baseUrl,
    endpoint: API_CONFIG.SENSOR.endpoint,
    interval: API_CONFIG.INTERVALS.iceWarning
};

// 告警配置（兼容 alerts.js）
const ALERT_CONFIG = {
    apiUrl: API_CONFIG.SENSOR.url,
    checkInterval: API_CONFIG.INTERVALS.alerts,
    defaultEmail: API_CONFIG.defaultEmail
};

// 模型配置（兼容 main.js）
const MODEL_CONFIG = {
    serverUrl: API_CONFIG.MODEL_SERVER.getModelUrl('head'),
    serverTimeout: 360000,  // 服务器加载超时时间（6分钟）
    
    // 缓存配置
    enableCache: true,      // 是否启用缓存
    cacheDbName: 'WindMonitor3DCache',
    cacheStoreName: 'models',
    cacheVersion: 1
};

// 注意：AI_CONFIG 在 ai-assistant.js 中定义，避免重复声明

// 鸟类检测API（兼容 bird-protection.js）
const BIRD_API_URL = API_CONFIG.BIRD_DETECTION.url;

// ============ 调试输出 ============
console.log('📡 API配置已加载:');
console.log('   - SCADA传感器:', API_CONFIG.SENSOR.url);
console.log('   - 3D模型服务器:', API_CONFIG.MODEL_SERVER.baseUrl);
console.log('   - AI大模型:', API_CONFIG.AI_MODEL.baseUrl);
console.log('   - 鸟类检测:', API_CONFIG.BIRD_DETECTION.url);

// 全局暴露（浏览器环境）
if (typeof window !== 'undefined') {
    window.API_CONFIG = API_CONFIG;
    window.SENSOR_API = SENSOR_API;
    window.GEAR_API = GEAR_API;
    window.ICE_API = ICE_API;
    window.ALERT_CONFIG = ALERT_CONFIG;
    window.MODEL_CONFIG = MODEL_CONFIG;
    // AI_CONFIG 保留在ai-assistant.js中定义，因为包含systemPrompt
    window.BIRD_API_URL = BIRD_API_URL;
}
