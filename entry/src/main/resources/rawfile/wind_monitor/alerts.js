// 完整的实时告警管理系统
console.log('🔔 告警系统初始化...');

// ============ 配置 ============
// ALERT_CONFIG 已在 config.js 中定义

// ============ EmailJS 配置 ============
// 优先使用config.js中的配置
const EMAILJS_CONFIG = (typeof API_CONFIG !== 'undefined' && API_CONFIG.EMAIL) ? {
    PUBLIC_KEY: API_CONFIG.EMAIL.PUBLIC_KEY,
    SERVICE_ID: API_CONFIG.EMAIL.SERVICE_ID,
    TEMPLATE_ID: API_CONFIG.EMAIL.TEMPLATE_ID
} : {
    PUBLIC_KEY: 'hKc43Kiv2QzDVyw1E',
    SERVICE_ID: 'service_gjt12ax',
    TEMPLATE_ID: 'template_fmj7mbj'
};

// ============ 豆包AI配置 ============
// 优先使用config.js中的配置
const DOUBAO_CONFIG = (typeof API_CONFIG !== 'undefined' && API_CONFIG.AI_MODEL) ? {
    apiKey: API_CONFIG.AI_MODEL.apiKey,
    baseURL: API_CONFIG.AI_MODEL.baseUrl,
    model: API_CONFIG.AI_MODEL.model
} : {
    apiKey: 'f9f0f49f-a4d8-45bd-a41b-95953ef7a57f',
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-seed-1-6-251015'
};

// 初始化EmailJS
let emailJSInitialized = false;
function initEmailJS() {
    if (typeof emailjs !== 'undefined' && !emailJSInitialized) {
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
        emailJSInitialized = true;
        console.log('📧 EmailJS 初始化成功');
    }
}

// ============ 数据存储 ============
let alertRules = [];
let alertHistory = [];
let currentSensorData = null;
let lastAlertTime = {};  // 防止重复告警

// ============ 初始化 ============
document.addEventListener('DOMContentLoaded', () => {
    initTime();
    loadRules();
    loadContacts();
    renderRules();
    initAlertChart();
    setupEventListeners();
    startMonitoring();  // 开始实时监控
});

// ============ 时间更新 ============
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }).replace(/\//g, '-');
    const timeEl = document.getElementById('currentTime');
    if (timeEl) timeEl.textContent = timeString;
}

function initTime() {
    updateTime();
    setInterval(updateTime, 1000);
}

// ============ 规则管理 ============
function loadRules() {
    const saved = localStorage.getItem('alertRules');
    if (saved) {
        alertRules = JSON.parse(saved);
        console.log('📦 从 localStorage 加载规则:', alertRules.length, '条');
    } else {
        console.log('🆕 首次加载，使用默认规则');
        // 默认规则
        alertRules = [
            {
                id: 'rule_temp_high',
                name: '齿轮箱高温告警',
                description: '齿轮箱温度超过阈值时触发',
                enabled: true,
                metric: 'gearbox_oil_temp',
                condition: '>',
                threshold: 85,
                duration: 300,  // 5分钟
                level: 'high',
                triggerCount: 0,
                lastTriggered: null
            },
            {
                id: 'rule_vibration',
                name: '振动异常告警',
                description: '监测振动幅度异常',
                enabled: true,
                metric: 'gearbox_bearing_vibration',
                condition: '>',
                threshold: 4.5,
                duration: 180,  // 3分钟
                level: 'medium',
                triggerCount: 0,
                lastTriggered: null
            },
            {
                id: 'rule_bearing_temp',
                name: '轴承温度告警',
                description: '轴承温度过高',
                enabled: true,
                metric: 'bearing_temp',
                condition: '>',
                threshold: 75,
                duration: 300,
                level: 'medium',
                triggerCount: 0,
                lastTriggered: null
            }
        ];
        saveRules();
    }
}

function saveRules() {
    localStorage.setItem('alertRules', JSON.stringify(alertRules));
}

function addRule(rule) {
    rule.id = 'rule_' + Date.now();
    rule.triggerCount = 0;
    rule.lastTriggered = null;
    alertRules.push(rule);
    saveRules();
    renderRules();
}

function updateRule(id, updates) {
    const rule = alertRules.find(r => r.id === id);
    if (rule) {
        Object.assign(rule, updates);
        saveRules();
        renderRules();
    }
}

function deleteRule(id) {
    console.log('🗑️ 执行删除规则:', id);
    const beforeCount = alertRules.length;
    alertRules = alertRules.filter(r => r.id !== id);
    const afterCount = alertRules.length;
    console.log('📊 删除后规则数量:', beforeCount, '→', afterCount);
    saveRules();
    renderRules();
}

function toggleRule(id, enabled) {
    const rule = alertRules.find(r => r.id === id);
    if (rule) {
        rule.enabled = enabled;
        saveRules();
    }
}

// ============ 渲染规则列表 ============
function renderRules() {
    console.log('📋 渲染规则列表，共', alertRules.length, '条规则');
    
    const container = document.querySelector('.rules-list');
    if (!container) {
        console.error('❌ 未找到 .rules-list 容器');
        return;
    }
    
    const enabledCount = alertRules.filter(r => r.enabled).length;
    const disabledCount = alertRules.length - enabledCount;
    
    // 更新计数
    document.querySelectorAll('.filter-chip').forEach(chip => {
        const filter = chip.dataset.filter;
        const countEl = chip.querySelector('.chip-count');
        if (filter === 'all') countEl.textContent = alertRules.length;
        else if (filter === 'enabled') countEl.textContent = enabledCount;
        else if (filter === 'disabled') countEl.textContent = disabledCount;
    });
    
    if (alertRules.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:40px; color:#888;">暂无告警规则，点击右上角"+"添加</div>';
        return;
    }
    
    container.innerHTML = alertRules.map(rule => `
        <div class="rule-card ${rule.enabled ? 'enabled' : 'disabled'}" data-rule-id="${rule.id}">
            <div class="rule-header">
                <div class="rule-title-group">
                    <svg class="rule-icon" viewBox="0 0 24 24" fill="none">
                        ${getMetricIcon(rule.metric)}
                    </svg>
                    <div>
                        <h4>${rule.name}</h4>
                        <span class="rule-desc">${rule.description}</span>
                    </div>
                </div>
                <div class="rule-actions">
                    <label class="toggle-switch-sm">
                        <input type="checkbox" ${rule.enabled ? 'checked' : ''}>
                        <span class="toggle-slider"></span>
                    </label>
                    <button class="btn-icon-sm btn-edit" data-action="edit">
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                                stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                                stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </svg>
                    </button>
                    <button class="btn-icon-sm btn-delete" data-action="delete" style="color: #ef4444;">
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"
                                stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </svg>
                    </button>
                </div>
            </div>
            <div class="rule-conditions">
                <div class="condition-item">
                    <span class="condition-label">指标</span>
                    <span class="condition-value">${getMetricName(rule.metric)}</span>
                </div>
                <div class="condition-item">
                    <span class="condition-label">条件</span>
                    <span class="condition-value">${getConditionName(rule.condition)}</span>
                </div>
                <div class="condition-item">
                    <span class="condition-label">阈值</span>
                    <span class="condition-value ${rule.level}">${rule.threshold}${getMetricUnit(rule.metric)}</span>
                </div>
                <div class="condition-item">
                    <span class="condition-label">持续时间</span>
                    <span class="condition-value">${Math.floor(rule.duration / 60)}分钟</span>
                </div>
                <div class="condition-item">
                    <span class="condition-label">级别</span>
                    <span class="badge-level ${rule.level}">${getLevelName(rule.level)}</span>
                </div>
            </div>
            <div class="rule-footer">
                <span class="rule-stat">触发次数: ${rule.triggerCount}次</span>
                <span class="rule-stat">最近触发: ${rule.lastTriggered ? formatTime(rule.lastTriggered) : '从未'}</span>
            </div>
        </div>
    `).join('');
}

// ============ 辅助函数 ============
function getMetricIcon(metric) {
    const icons = {
        'gearbox_oil_temp': '<rect x="9" y="4" width="6" height="13" rx="1" stroke="currentColor" stroke-width="2" /><circle cx="12" cy="19" r="3" stroke="currentColor" stroke-width="2" /><line x1="12" y1="16" x2="12" y2="7" stroke="currentColor" stroke-width="2" />',
        'gearbox_bearing_vibration': '<path d="M4 12 Q8 6 12 12 T20 12" stroke="currentColor" stroke-width="2" fill="none" /><path d="M4 16 Q8 10 12 16 T20 16" stroke="currentColor" stroke-width="2" fill="none" />',
        'bearing_temp': '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" /><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2" />',
        'rpm': '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" /><path d="M12 3v9l6 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" />'
    };
    return icons[metric] || icons['gearbox_oil_temp'];
}

function getMetricName(metric) {
    const names = {
        'gearbox_oil_temp': '齿轮箱油温',
        'gearbox_bearing_vibration': '齿轮箱振动',
        'bearing_temp': '轴承温度',
        'converter_temp': '变流器温度',
        'rpm': '转速',
        'active_power': '有功功率',
        'generator_drive_temp': '发电机温度',
        'hydraulic_temp': '液压温度'
    };
    return names[metric] || metric;
}

function getMetricUnit(metric) {
    const units = {
        'gearbox_oil_temp': '°C',
        'gearbox_bearing_vibration': ' mm/s',
        'bearing_temp': '°C',
        'converter_temp': '°C',
        'rpm': ' RPM',
        'active_power': ' kW',
        'generator_drive_temp': '°C',
        'hydraulic_temp': '°C'
    };
    return units[metric] || '';
}

function getConditionName(condition) {
    const names = {
        '>': '大于',
        '<': '小于',
        '>=': '大于等于',
        '<=': '小于等于',
        '==': '等于'
    };
    return names[condition] || condition;
}

function getLevelName(level) {
    const names = { 'high': '高', 'medium': '中', 'low': '低' };
    return names[level] || level;
}

function formatTime(timestamp) {
    if (!timestamp) return '从未';
    const now = Date.now();
    const diff = now - timestamp;
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor(diff / (60 * 60 * 1000));
    const minutes = Math.floor(diff / (60 * 1000));
    
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
}

// ============ 实时监控 ============
async function fetchSensorData() {
    try {
        const response = await fetch(ALERT_CONFIG.apiUrl, {
            method: 'GET',
            mode: 'cors',
            cache: 'no-cache'
        });
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();
        currentSensorData = data.parameters;
        return currentSensorData;
    } catch (error) {
        console.log('⚠️ 无法获取传感器数据:', error.message);
        return null;
    }
}

function startMonitoring() {
    console.log('🔍 开始实时监控...');
    
    // 立即执行一次
    checkAlerts();
    
    // 定时检查
    setInterval(checkAlerts, ALERT_CONFIG.checkInterval);
}

async function checkAlerts() {
    const data = await fetchSensorData();
    if (!data) return;
    
    alertRules.forEach(rule => {
        if (!rule.enabled) return;
        
        const value = data[rule.metric];
        if (value === undefined || value === null) return;
        
        const isTriggered = evaluateCondition(value, rule.condition, rule.threshold);
        
        if (isTriggered) {
            handleAlert(rule, value);
        }
    });
}

function evaluateCondition(value, condition, threshold) {
    switch (condition) {
        case '>': return value > threshold;
        case '<': return value < threshold;
        case '>=': return value >= threshold;
        case '<=': return value <= threshold;
        case '==': return value === threshold;
        default: return false;
    }
}

function handleAlert(rule, currentValue) {
    const now = Date.now();
    const lastAlert = lastAlertTime[rule.id] || 0;
    
    // 防止频繁告警（至少间隔规则的持续时间）
    if (now - lastAlert < rule.duration * 1000) return;
    
    lastAlertTime[rule.id] = now;
    rule.triggerCount++;
    rule.lastTriggered = now;
    saveRules();
    
    // 创建告警记录
    const alert = {
        id: 'alert_' + now,
        ruleId: rule.id,
        ruleName: rule.name,
        metric: rule.metric,
        value: currentValue,
        threshold: rule.threshold,
        level: rule.level,
        timestamp: now,
        resolved: false
    };
    
    alertHistory.unshift(alert);
    if (alertHistory.length > 100) alertHistory.pop();
    
    // 显示通知
    showAlert(alert);
    
    // 发送邮件（如果启用）
    sendEmailNotification(alert, rule);
    
    // 更新UI
    renderRules();
    updateAlertStats();
}

// ============ 豆包AI生成建议 ============
async function generateAISuggestion(alert, rule, sensorData) {
    try {
        console.log('🤖 正在调用豆包AI生成处理建议...');
        
        // 构建数据上下文
        const dataContext = sensorData ? `
当前传感器数据：
- 齿轮箱油温: ${sensorData.gearbox_oil_temp?.toFixed(1) || 'N/A'}°C
- 齿轮箱振动: ${sensorData.gearbox_bearing_vibration?.toFixed(2) || 'N/A'} mm/s
- 轴承温度: ${sensorData.bearing_temp?.toFixed(1) || 'N/A'}°C
- 变流器温度: ${sensorData.converter_temp?.toFixed(1) || 'N/A'}°C
- 转速: ${sensorData.rpm?.toFixed(0) || 'N/A'} RPM
- 有功功率: ${sensorData.active_power?.toFixed(1) || 'N/A'} kW
- 环境温度: ${sensorData.ambient_temp?.toFixed(1) || 'N/A'}°C
- 风速: ${sensorData.wind_speed?.toFixed(1) || 'N/A'} m/s
` : '';
        
        const prompt = `你是一位资深的风力发电机维护专家。现在风机监控系统检测到以下告警：

告警规则：${rule.name}
告警描述：${rule.description}
监测指标：${getMetricName(alert.metric)}
当前值：${alert.value.toFixed(2)}${getMetricUnit(alert.metric)}
阈值：${alert.threshold}${getMetricUnit(alert.metric)}
告警级别：${getLevelName(alert.level)}
${dataContext}

请根据以上信息，给出简洁的处理建议（不超过100字），包括：
1. 可能的故障原因
2. 建议的处理措施
3. 紧急程度评估

请直接给出建议，不要使用标题或序号格式。`;
        
        const response = await fetch(`${DOUBAO_CONFIG.baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${DOUBAO_CONFIG.apiKey}`
            },
            body: JSON.stringify({
                model: DOUBAO_CONFIG.model,
                messages: [
                    { role: 'system', content: '你是风力发电设备维护专家，请用简洁专业的语言给出故障处理建议。' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 200,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`API请求失败: ${response.status}`);
        }
        
        const data = await response.json();
        const suggestion = data.choices?.[0]?.message?.content?.trim();
        
        if (suggestion) {
            console.log('✅ AI建议生成成功:', suggestion);
            return suggestion;
        }
        
        throw new Error('AI返回内容为空');
    } catch (error) {
        console.error('❌ AI建议生成失败:', error);
        // 返回默认建议
        return getDefaultSuggestion(alert, rule);
    }
}

// 默认建议（AI失败时使用）
function getDefaultSuggestion(alert, rule) {
    const suggestions = {
        'gearbox_oil_temp': '齿轮箱油温过高，建议立即降低负载运行，检查冷却系统是否正常，必要时停机检修。',
        'gearbox_bearing_vibration': '齿轮箱振动异常，可能存在轴承磨损或齿轮啮合问题，建议安排现场检查，避免扩大损坏。',
        'bearing_temp': '轴承温度过高，检查润滑系统和轴承状态，建议降速运行并密切监测。',
        'converter_temp': '变流器温度告警，检查散热系统和通风情况，必要时降低功率输出。',
        'rpm': '转速异常，检查变桨系统和制动系统，确保运行安全。'
    };
    return suggestions[alert.metric] || '请尽快检查设备状态，必要时联系现场工程师处理。';
}

// ============ 真实邮件发送（使用EmailJS）============
async function sendEmailNotification(alert, rule) {
    const emailEnabled = document.querySelector('.setting-item:nth-child(2) input[type="checkbox"]')?.checked;
    if (!emailEnabled) return;
    
    const contacts = getContacts();
    if (contacts.length === 0) return;
    
    // 初始化EmailJS
    initEmailJS();
    
    // 调用豆包AI生成处理建议
    const aiSuggestion = await generateAISuggestion(alert, rule, currentSensorData);
    
    // 构建邮件内容
    const currentTime = new Date().toLocaleString('zh-CN');
    const emailBody = `风机智能监控系统检测到告警：

【告警信息】
告警规则：${rule.name}
告警级别：${getLevelName(alert.level)}
监测指标：${getMetricName(alert.metric)}
当前值：${alert.value.toFixed(2)}${getMetricUnit(alert.metric)}
阈值：${alert.threshold}${getMetricUnit(alert.metric)}
触发时间：${currentTime}

【当前传感器数据】
${currentSensorData ? formatSensorDataForEmail(currentSensorData) : '暂无数据'}

请及时登录系统查看详情并处理。`;
    
    // 为每个联系人发送邮件
    for (const contact of contacts) {
        try {
            // 检查EmailJS是否可用
            if (typeof emailjs === 'undefined') {
                console.warn('⚠️ EmailJS未加载，使用备用方案');
                showEmailNotificationFallback(alert, rule, aiSuggestion, contacts);
                return;
            }
            
            // EmailJS模板参数
            const templateParams = {
                from_name: 'dayu800风机监控监测设备',
                fault_location: `${rule.name} - ${getMetricName(alert.metric)}`,
                time: currentTime,
                message: emailBody,
                suggestion: aiSuggestion,
                to_email: contact.email,
                email: contact.email,
                reply_to: 'noreply@windturbine.local'
            };
            
            console.log('📧 发送邮件到:', contact.email);
            
            const response = await emailjs.send(
                EMAILJS_CONFIG.SERVICE_ID,
                EMAILJS_CONFIG.TEMPLATE_ID,
                templateParams
            );
            
            console.log('✅ 邮件发送成功:', response);
            
            // 保存邮件日志
            saveEmailLog({
                alert: alert,
                recipient: contact.email,
                suggestion: aiSuggestion,
                timestamp: Date.now(),
                method: 'emailjs',
                status: 'success'
            });
            
            // 显示成功通知
            showToast(`📧 告警邮件已发送至 ${contact.email}`, 'success');
            
        } catch (error) {
            console.error('❌ 邮件发送失败:', error);
            
            saveEmailLog({
                alert: alert,
                recipient: contact.email,
                timestamp: Date.now(),
                method: 'emailjs',
                status: 'failed',
                error: error.message || error.text
            });
            
            showToast(`❌ 邮件发送失败: ${error.text || error.message}`, 'error');
        }
    }
}

// 格式化传感器数据用于邮件
function formatSensorDataForEmail(data) {
    if (!data) return '暂无数据';
    return `
- 齿轮箱油温: ${data.gearbox_oil_temp?.toFixed(1) || 'N/A'}°C
- 齿轮箱振动: ${data.gearbox_bearing_vibration?.toFixed(2) || 'N/A'} mm/s
- 轴承温度: ${data.bearing_temp?.toFixed(1) || 'N/A'}°C
- 变流器温度: ${data.converter_temp?.toFixed(1) || 'N/A'}°C
- 转速: ${data.rpm?.toFixed(0) || 'N/A'} RPM
- 有功功率: ${data.active_power?.toFixed(1) || 'N/A'} kW
- 风速: ${data.wind_speed?.toFixed(1) || 'N/A'} m/s`.trim();
}

// Toast通知
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? 'rgba(34, 197, 94, 0.9)' : type === 'error' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(59, 130, 246, 0.9)'};
        color: white;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// EmailJS不可用时的备用方案
function showEmailNotificationFallback(alert, rule, suggestion, contacts) {
    const emailSubject = `【风机告警】${rule.name}`;
    const emailBody = `告警：${rule.name}\n当前值：${alert.value.toFixed(2)}${getMetricUnit(alert.metric)}\n建议：${suggestion}`;
    const mailtoLink = `mailto:${contacts[0]?.email || ALERT_CONFIG.defaultEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    showEmailNotification_Dialog(emailSubject, emailBody, suggestion, mailtoLink, contacts);
}

// 显示邮件通知对话框（备用方案）
function showEmailNotification_Dialog(subject, body, suggestion, mailtoLink, contacts) {
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay email-notification';
    dialog.innerHTML = `
        <div class="modal-dialog modal-sm">
            <div class="modal-header">
                <h3>📧 告警邮件</h3>
                <button class="btn-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="email-preview">
                    <p><strong>收件人：</strong></p>
                    <div style="background: rgba(59, 130, 246, 0.1); padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 13px;">
                        ${contacts.map(c => `${c.name} &lt;${c.email}&gt;`).join('<br>')}
                    </div>
                    <p><strong>主题：</strong></p>
                    <div style="background: rgba(148, 163, 184, 0.1); padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 13px;">
                        ${subject}
                    </div>
                    <p><strong>内容：</strong></p>
                    <div style="background: rgba(148, 163, 184, 0.05); padding: 12px; border-radius: 6px; max-height: 150px; overflow-y: auto; font-size: 12px; white-space: pre-wrap; font-family: monospace;">
${body}
                    </div>
                    <p><strong>🤖 AI处理建议：</strong></p>
                    <div style="background: rgba(59, 130, 246, 0.1); padding: 12px; border-radius: 6px; font-size: 13px; border-left: 3px solid #3b82f6;">
${suggestion}
                    </div>
                </div>
                <p style="margin-top: 16px; color: #94a3b8; font-size: 13px;">
                    💡 点击下方按钮将打开系统邮件客户端发送此告警邮件
                </p>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">稍后处理</button>
                <button class="btn-primary" onclick="window.open('${mailtoLink}'); this.closest('.modal-overlay').remove();">
                    发送邮件
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(dialog);
    
    // 5秒后自动关闭（如果用户未操作）
    setTimeout(() => {
        if (document.body.contains(dialog)) {
            dialog.remove();
        }
    }, 10000);
}

// 保存邮件日志
function saveEmailLog(log) {
    let logs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
    logs.unshift(log);
    if (logs.length > 50) logs = logs.slice(0, 50);  // 只保留最近50条
    localStorage.setItem('emailLogs', JSON.stringify(logs));
}

// ============ 通知显示 ============
function showAlert(alert) {
    // 浏览器通知
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`风机告警：${alert.ruleName}`, {
            body: `${getMetricName(alert.metric)}当前值${alert.value.toFixed(2)}${getMetricUnit(alert.metric)}，超过阈值${alert.threshold}${getMetricUnit(alert.metric)}`,
            icon: '/favicon.ico',
            tag: alert.id
        });
    }
    
    // 页面内通知（可以添加一个toast提示）
    console.log('🚨 告警触发:', alert);
}

// ============ 联系人管理 ============
function loadContacts() {
    const saved = localStorage.getItem('alertContacts');
    return saved ? JSON.parse(saved) : [
      
    ];
}
function getContacts() {
    return loadContacts();
}

function saveContacts(contacts) {
    localStorage.setItem('alertContacts', JSON.stringify(contacts));
}

function addContact(name, email) {
    const contacts = loadContacts();
    contacts.push({ name, email });
    saveContacts(contacts);
    renderContacts();
}

function removeContact(email) {
    let contacts = loadContacts();
    contacts = contacts.filter(c => c.email !== email);
    saveContacts(contacts);
    renderContacts();
}

function renderContacts() {
    const container = document.querySelector('.contact-list');
    if (!container) return;
    
    const contacts = loadContacts();
    container.innerHTML = contacts.map(contact => `
        <div class="contact-item">
            <div class="contact-avatar">${contact.name.charAt(0)}</div>
            <div class="contact-info">
                <div class="contact-name">${contact.name}</div>
                <div class="contact-email">${contact.email}</div>
            </div>
            <button class="btn-icon-xs" onclick="removeContact('${contact.email}')">
                <svg viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
            </button>
        </div>
    `).join('');
}

// ============ 规则对话框 ============
function showRuleDialog(rule = null) {
    const isEdit = !!rule;
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
        <div class="modal-dialog">
            <div class="modal-header">
                <h3>${isEdit ? '编辑规则' : '新建规则'}</h3>
                <button class="btn-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label>规则名称</label>
                    <input type="text" id="ruleName" value="${rule?.name || ''}" placeholder="例如：温度高温告警">
                </div>
                <div class="form-group">
                    <label>描述</label>
                    <input type="text" id="ruleDesc" value="${rule?.description || ''}" placeholder="规则说明">
                </div>
                <div class="form-group">
                    <label>监测指标</label>
                    <select id="ruleMetric">
                        <option value="gearbox_oil_temp" ${rule?.metric === 'gearbox_oil_temp' ? 'selected' : ''}>齿轮箱油温</option>
                        <option value="gearbox_bearing_vibration" ${rule?.metric === 'gearbox_bearing_vibration' ? 'selected' : ''}>齿轮箱振动</option>
                        <option value="bearing_temp" ${rule?.metric === 'bearing_temp' ? 'selected' : ''}>轴承温度</option>
                        <option value="converter_temp" ${rule?.metric === 'converter_temp' ? 'selected' : ''}>变流器温度</option>
                        <option value="rpm" ${rule?.metric === 'rpm' ? 'selected' : ''}>转速</option>
                        <option value="active_power" ${rule?.metric === 'active_power' ? 'selected' : ''}>有功功率</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>条件</label>
                        <select id="ruleCondition">
                            <option value=">" ${rule?.condition === '>' ? 'selected' : ''}>大于</option>
                            <option value="<" ${rule?.condition === '<' ? 'selected' : ''}>小于</option>
                            <option value=">=" ${rule?.condition === '>=' ? 'selected' : ''}>大于等于</option>
                            <option value="<=" ${rule?.condition === '<=' ? 'selected' : ''}>小于等于</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>阈值</label>
                        <input type="number" id="ruleThreshold" value="${rule?.threshold || 0}" step="0.1">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>持续时间（秒）</label>
                        <input type="number" id="ruleDuration" value="${rule?.duration || 300}">
                    </div>
                    <div class="form-group">
                        <label>告警级别</label>
                        <select id="ruleLevel">
                            <option value="high" ${rule?.level === 'high' ? 'selected' : ''}>高</option>
                            <option value="medium" ${rule?.level === 'medium' ? 'selected' : ''}>中</option>
                            <option value="low" ${rule?.level === 'low' ? 'selected' : ''}>低</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">取消</button>
                <button class="btn-primary" onclick="saveRuleFromDialog(${isEdit ? `'${rule.id}'` : 'null'})">保存</button>
            </div>
        </div>
    `;
    document.body.appendChild(dialog);
}

function saveRuleFromDialog(ruleId) {
    const ruleData = {
        name: document.getElementById('ruleName').value,
        description: document.getElementById('ruleDesc').value,
        metric: document.getElementById('ruleMetric').value,
        condition: document.getElementById('ruleCondition').value,
        threshold: parseFloat(document.getElementById('ruleThreshold').value),
        duration: parseInt(document.getElementById('ruleDuration').value),
        level: document.getElementById('ruleLevel').value,
        enabled: true
    };
    
    if (!ruleData.name) {
        alert('请输入规则名称');
        return;
    }
    
    if (ruleId) {
        updateRule(ruleId, ruleData);
    } else {
        addRule(ruleData);
    }
    
    document.querySelector('.modal-overlay').remove();
}

function editRule(id) {
    const rule = alertRules.find(r => r.id === id);
    if (rule) showRuleDialog(rule);
}

function confirmDeleteRule(id) {
    if (confirm('确定要删除这条规则吗？')) {
        deleteRule(id);
    }
}

// ============ 联系人对话框 ============
function showAddContactDialog() {
    const dialog = document.createElement('div');
    dialog.className = 'modal-overlay';
    dialog.innerHTML = `
        <div class="modal-dialog modal-sm">
            <div class="modal-header">
                <h3>添加联系人</h3>
                <button class="btn-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label>姓名</label>
                    <input type="text" id="contactName" placeholder="请输入姓名">
                </div>
                <div class="form-group">
                    <label>邮箱</label>
                    <input type="email" id="contactEmail" placeholder="请输入邮箱地址">
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">取消</button>
                <button class="btn-primary" onclick="saveContactFromDialog()">添加</button>
            </div>
        </div>
    `;
    document.body.appendChild(dialog);
}

function saveContactFromDialog() {
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    
    if (!name || !email) {
        alert('请输入姓名和邮箱');
        return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('请输入有效的邮箱地址');
        return;
    }
    
    addContact(name, email);
    document.querySelector('.modal-overlay').remove();
}

// ============ 统计信息 ============
function updateAlertStats() {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const recentAlerts = alertHistory.filter(a => a.timestamp > thirtyDaysAgo);
    
    const high = recentAlerts.filter(a => a.level === 'high').length;
    const medium = recentAlerts.filter(a => a.level === 'medium').length;
    const low = recentAlerts.filter(a => a.level === 'low').length;
    
    document.querySelector('.alert-stat-card.high .stat-number').textContent = high;
    document.querySelector('.alert-stat-card.medium .stat-number').textContent = medium;
    document.querySelector('.alert-stat-card.low .stat-number').textContent = low;
}

// ============ 图表 ============
function initAlertChart() {
    const canvas = document.getElementById('alertTrendChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 180 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 180;
    const padding = { top: 20, right: 20, bottom: 40, left: 40 };
    
    ctx.clearRect(0, 0, width, height);
    
    // 使用真实的历史数据
    const days = 30;
    const highAlerts = new Array(days).fill(0);
    const mediumAlerts = new Array(days).fill(0);
    const lowAlerts = new Array(days).fill(0);
    
    alertHistory.forEach(alert => {
        const dayIndex = Math.floor((Date.now() - alert.timestamp) / (24 * 60 * 60 * 1000));
        if (dayIndex < days) {
            if (alert.level === 'high') highAlerts[dayIndex]++;
            else if (alert.level === 'medium') mediumAlerts[dayIndex]++;
            else lowAlerts[dayIndex]++;
        }
    });
    
    const barWidth = (width - padding.left - padding.right) / days;
    const maxHeight = height - padding.top - padding.bottom;
    const maxValue = Math.max(...highAlerts.map((h, i) => h + mediumAlerts[i] + lowAlerts[i]), 1);
    
    for (let i = 0; i < days; i++) {
        const x = padding.left + i * barWidth;
        
        const lowHeight = (lowAlerts[i] / maxValue) * maxHeight * 0.8;
        ctx.fillStyle = '#7ec8e3';
        ctx.fillRect(x + 1, height - padding.bottom - lowHeight, barWidth - 2, lowHeight);
        
        const mediumHeight = (mediumAlerts[i] / maxValue) * maxHeight * 0.8;
        ctx.fillStyle = '#e8a86d';
        ctx.fillRect(x + 1, height - padding.bottom - lowHeight - mediumHeight, barWidth - 2, mediumHeight);
        
        const highHeight = (highAlerts[i] / maxValue) * maxHeight * 0.8;
        ctx.fillStyle = '#e07c7c';
        ctx.fillRect(x + 1, height - padding.bottom - lowHeight - mediumHeight - highHeight, barWidth - 2, highHeight);
    }
    
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 5; i++) {
        const day = Math.floor((days - 1) * i / 4) + 1;
        const x = padding.left + ((days - 1) * i / 4) * barWidth;
        ctx.fillText(`${day}天前`, x, height - padding.bottom + 20);
    }
}

// ============ 事件监听 ============
function setupEventListeners() {
    // 新建规则按钮
    const addRuleBtn = document.getElementById('addRuleBtn');
    if (addRuleBtn) {
        addRuleBtn.addEventListener('click', () => showRuleDialog());
    }
    
    // 添加联系人按钮
    const addContactBtn = document.querySelector('.btn-add-contact');
    if (addContactBtn) {
        addContactBtn.addEventListener('click', showAddContactDialog);
    }
    
    // 筛选按钮
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            filterRules(this.dataset.filter);
        });
    });
    
    // ========== 事件委托：处理动态生成的规则卡片按钮 ==========
    const rulesContainer = document.querySelector('.rules-list');
    let isProcessing = false; // 防止重复点击
    
    if (rulesContainer) {
        rulesContainer.addEventListener('click', function(e) {
            const target = e.target.closest('button');
            if (!target) return;
            
            // 防止事件冒泡
            e.stopPropagation();
            e.preventDefault();
            
            // 防止重复点击
            if (isProcessing) {
                console.log('⚠️ 操作进行中，请稍候...');
                return;
            }
            
            const ruleCard = target.closest('.rule-card');
            if (!ruleCard) return;
            
            const ruleId = ruleCard.dataset.ruleId;
            if (!ruleId) return;
            
            const action = target.dataset.action;
            
            if (action === 'delete') {
                isProcessing = true;
                console.log('🗑️ 删除规则:', ruleId);
                deleteRule(ruleId);
                setTimeout(() => { isProcessing = false; }, 500);
            } else if (action === 'edit') {
                console.log('✏️ 编辑规则:', ruleId);
                editRule(ruleId);
            }
        });
        
        // 处理切换开关
        rulesContainer.addEventListener('change', function(e) {
            if (e.target.type === 'checkbox' && e.target.closest('.toggle-switch-sm')) {
                const ruleCard = e.target.closest('.rule-card');
                if (ruleCard) {
                    const ruleId = ruleCard.dataset.ruleId;
                    console.log('🔄 切换规则状态:', ruleId, e.target.checked);
                    toggleRule(ruleId, e.target.checked);
                }
            }
        });
    }
    
    // 请求通知权限
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

function filterRules(filter) {
    const rules = document.querySelectorAll('.rule-card');
    rules.forEach(rule => {
        if (filter === 'all') {
            rule.style.display = 'block';
        } else if (filter === 'enabled') {
            rule.style.display = rule.classList.contains('enabled') ? 'block' : 'none';
        } else if (filter === 'disabled') {
            rule.style.display = rule.classList.contains('disabled') ? 'block' : 'none';
        }
    });
}

// 窗口大小变化
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initAlertChart, 250);
});

// ============ 调试工具 ============
window.clearAlertRules = function() {
    console.log('🧹 清除所有规则数据...');
    localStorage.removeItem('alertRules');
    location.reload();
};

console.log('🔔 告警系统已加载');
console.log('💡 提示: 如果遇到问题，可在控制台执行 clearAlertRules() 清除所有规则');

// 初始化联系人列表
renderContacts();

console.log('✅ 告警系统已就绪');
