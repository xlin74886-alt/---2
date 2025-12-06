// 结冰预警分析页面逻辑

// SCADA 数据接口配置 - 使用 config.js 中的统一配置
// ICE_API 已在 config.js 中定义

// 预警历史记录
let alertHistory = [];

// 当前SCADA数据
let currentScadaData = {};

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    checkModel();
    refreshData();
    // 自动刷新（使用配置的间隔）
    setInterval(refreshData, ICE_API.interval);
});

// 时间更新
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }).replace(/\//g, '-');
    const el = document.getElementById('currentTime');
    if (el) el.textContent = timeString;
}

function initTime() {
    updateTime();
    setInterval(updateTime, 1000);
}

// 检查模型是否加载
function checkModel() {
    const modelStatus = document.getElementById('modelStatus');
    if (typeof predictIcing === 'function') {
        if (modelStatus) modelStatus.textContent = '✅ 已加载';
        console.log('✅ XGBoost模型已加载');
    } else {
        if (modelStatus) modelStatus.textContent = '❌ 加载失败';
        console.error('❌ XGBoost模型加载失败');
    }
}

// 生成模拟SCADA数据
function generateScadaData() {
    const now = new Date();
    const hour = now.getHours();
    const month = now.getMonth() + 1;
    
    // 根据季节和时间生成合理的数据
    const isWinter = month >= 11 || month <= 2;
    const isNight = hour < 6 || hour > 20;
    
    // 基础温度（冬季更冷）
    let baseTemp = isWinter ? -5 : 15;
    if (isNight) baseTemp -= 5;
    
    // 基础湿度（冬季更高）
    let baseHumidity = isWinter ? 80 : 60;
    
    const data = {
        temperature: baseTemp + (Math.random() - 0.5) * 10,
        humidity: Math.min(100, Math.max(30, baseHumidity + (Math.random() - 0.5) * 20)),
        wind_speed: 5 + Math.random() * 15,
        wind_direction: Math.random() * 360,
        power_output: 1000 + Math.random() * 2000,
        generator_rpm: 1000 + Math.random() * 500,
        blade_angle: Math.random() * 15,
        nacelle_temperature: 20 + Math.random() * 20,
        generator_temperature: 40 + Math.random() * 30,
        gearbox_temperature: 45 + Math.random() * 25,
        main_bearing_temp: 35 + Math.random() * 20,
        converter_temp: 30 + Math.random() * 15,
        hydraulic_oil_temp: 25 + Math.random() * 20,
        phase_current: 80 + Math.random() * 40,
        grid_voltage: 375 + Math.random() * 10,
        power_factor: 0.9 + Math.random() * 0.1,
        yaw_error: (Math.random() - 0.5) * 10,
        vibration_x: Math.random() * 2,
        vibration_y: Math.random() * 2,
        vibration_z: Math.random() * 2,
        hour: hour,
        day_of_week: now.getDay(),
        month: month,
        season: Math.ceil(month / 3) % 4 + 1
    };
    
    // 计算派生特征
    data.temp_humidity_interaction = data.temperature * data.humidity;
    data.temp_humidity_ratio = data.humidity > 0 ? data.temperature / data.humidity : 0;
    data.power_efficiency = data.power_output / 3000;
    data.total_vibration = Math.sqrt(data.vibration_x**2 + data.vibration_y**2 + data.vibration_z**2);
    data.temp_difference = data.gearbox_temperature - data.temperature;
    
    return data;
}

// 从API获取数据
async function fetchDataFromAPI() {
    try {
        const response = await fetch(`${ICE_API.baseUrl}${ICE_API.endpoint}`, {
            method: 'GET',
            mode: 'cors',
            cache: 'no-cache'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        return convertAPIData(data);
    } catch (error) {
        console.log('⚠️ API不可用，使用模拟数据');
        return null;
    }
}

// 转换API数据为预测模型所需格式
function convertAPIData(apiData) {
    const params = apiData.parameters;
    const now = new Date();
    
    return {
        temperature: params.wind_speed || 0,  // 使用风速作为温度参考
        humidity: params.humidity || 60,
        wind_speed: params.wind_speed || 0,
        wind_direction: Math.random() * 360,
        power_output: params.active_power || 0,
        generator_rpm: params.rpm || 0,
        blade_angle: params.blade_angle || 0,
        nacelle_temperature: 20,
        generator_temperature: params.generator_drive_temp || 40,
        gearbox_temperature: params.gearbox_oil_temp || 45,
        main_bearing_temp: params.bearing_temp || 35,
        converter_temp: params.converter_temp || 30,
        hydraulic_oil_temp: params.hydraulic_temp || 25,
        phase_current: params.phase_a_current || 80,
        grid_voltage: 380,
        power_factor: 0.95,
        yaw_error: params.yaw_error || 0,
        vibration_x: params.gearbox_bearing_vibration || 1,
        vibration_y: params.generator_vibration || 1,
        vibration_z: params.axial_vibration || 1,
        hour: now.getHours(),
        day_of_week: now.getDay(),
        month: now.getMonth() + 1,
        season: Math.ceil((now.getMonth() + 1) / 3) % 4 + 1
    };
}

// 刷新数据并预测
async function refreshData() {
    console.log('🔄 刷新SCADA数据...');
    
    // 尝试从API获取数据
    const apiData = await fetchDataFromAPI();
    
    // 如果API数据可用，使用API数据；否则使用模拟数据
    currentScadaData = apiData || generateScadaData();
    
    // 计算派生特征
    currentScadaData.temp_humidity_interaction = currentScadaData.temperature * currentScadaData.humidity;
    currentScadaData.temp_humidity_ratio = currentScadaData.humidity > 0 ? 
        currentScadaData.temperature / currentScadaData.humidity : 0;
    currentScadaData.power_efficiency = currentScadaData.power_output / 3000;
    currentScadaData.total_vibration = Math.sqrt(
        currentScadaData.vibration_x**2 + 
        currentScadaData.vibration_y**2 + 
        currentScadaData.vibration_z**2
    );
    currentScadaData.temp_difference = currentScadaData.gearbox_temperature - currentScadaData.temperature;
    
    // 更新显示
    updateScadaDisplay(currentScadaData);
    
    // 进行预测
    runPrediction(currentScadaData);
}

// 更新SCADA数据显示
function updateScadaDisplay(data) {
    document.getElementById('tempValue').textContent = data.temperature.toFixed(1) + '°C';
    document.getElementById('humidityValue').textContent = data.humidity.toFixed(0) + '%';
    document.getElementById('windSpeed').textContent = data.wind_speed.toFixed(1) + ' m/s';
    document.getElementById('powerOutput').textContent = data.power_output.toFixed(0) + ' kW';
    document.getElementById('generatorRpm').textContent = data.generator_rpm.toFixed(0) + ' RPM';
    document.getElementById('gearboxTemp').textContent = data.gearbox_temperature.toFixed(1) + '°C';
    document.getElementById('bearingTemp').textContent = data.main_bearing_temp.toFixed(1) + '°C';
    document.getElementById('vibration').textContent = data.total_vibration.toFixed(2) + ' mm/s';
}

// 运行预测
function runPrediction(data) {
    if (typeof predictIcing !== 'function') {
        console.error('❌ 预测函数不可用');
        return;
    }
    
    const startTime = performance.now();
    const result = predictIcing(data);
    const endTime = performance.now();
    const inferenceTime = (endTime - startTime).toFixed(1);
    
    console.log('🎯 预测结果:', result);
    
    // 更新显示
    updatePredictionDisplay(result, inferenceTime);
    
    // 添加到历史
    addToHistory(result);
}

// 更新预测结果显示
function updatePredictionDisplay(result, inferenceTime) {
    const probability = (result.probability * 100).toFixed(1);
    
    // 更新概率显示
    document.getElementById('icingProbability').textContent = probability + '%';
    document.getElementById('inferenceTime').textContent = inferenceTime + 'ms';
    document.getElementById('gaugeValue').textContent = probability + '%';
    
    // 更新仪表盘
    const gaugeProgress = document.getElementById('gaugeProgress');
    if (gaugeProgress) {
        const offset = 283 - (283 * result.probability);
        gaugeProgress.style.strokeDashoffset = offset;
    }
    
    // 更新状态
    const icingStatus = document.getElementById('icingStatus');
    const riskSafe = document.getElementById('riskSafe');
    const riskWarning = document.getElementById('riskWarning');
    const riskDanger = document.getElementById('riskDanger');
    
    // 重置所有状态
    [riskSafe, riskWarning, riskDanger].forEach(el => el?.classList.remove('active'));
    
    if (result.probability < 0.3) {
        icingStatus.textContent = '安全';
        icingStatus.className = 'status-badge active';
        riskSafe?.classList.add('active');
        updateSuggestion('safe', result.probability);
    } else if (result.probability < 0.7) {
        icingStatus.textContent = '警告';
        icingStatus.className = 'status-badge warning';
        riskWarning?.classList.add('active');
        updateSuggestion('warning', result.probability);
    } else {
        icingStatus.textContent = '危险';
        icingStatus.className = 'status-badge danger';
        riskDanger?.classList.add('active');
        updateSuggestion('danger', result.probability);
    }
    
    // 更新时间
    const now = new Date();
    document.getElementById('updateTime').textContent = 
        now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// 更新建议
function updateSuggestion(level, probability) {
    const titleEl = document.getElementById('suggestionTitle');
    const descEl = document.getElementById('suggestionDesc');
    const recItem = document.querySelector('.recommendation-item');
    const badge = document.querySelector('.priority-badge');
    
    recItem?.classList.remove('priority-low', 'priority-medium', 'priority-high');
    
    if (level === 'safe') {
        badge.textContent = '安全';
        badge.className = 'priority-badge low';
        recItem?.classList.add('priority-low');
        titleEl.textContent = '当前运行状态良好';
        descEl.textContent = `结冰概率仅为 ${(probability * 100).toFixed(1)}%，风机可正常运行。系统将持续监测环境变化，如有异常会及时预警。`;
    } else if (level === 'warning') {
        badge.textContent = '警告';
        badge.className = 'priority-badge medium';
        recItem?.classList.add('priority-medium');
        titleEl.textContent = '存在结冰风险，建议关注';
        descEl.textContent = `结冰概率达到 ${(probability * 100).toFixed(1)}%，建议：1) 加强监控频率；2) 检查叶片加热系统；3) 准备降低转速或停机预案。`;
    } else {
        badge.textContent = '危险';
        badge.className = 'priority-badge high';
        recItem?.classList.add('priority-high');
        titleEl.textContent = '⚠️ 高结冰风险，建议立即处理';
        descEl.textContent = `结冰概率高达 ${(probability * 100).toFixed(1)}%！建议：1) 立即启动叶片除冰系统；2) 降低风机转速至安全水平；3) 必要时执行保护性停机；4) 派人现场检查。`;
    }
}

// 添加到历史记录
function addToHistory(result) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    let status, statusClass;
    if (result.probability < 0.3) {
        status = '安全';
        statusClass = 'safe';
    } else if (result.probability < 0.7) {
        status = '警告';
        statusClass = 'warning';
    } else {
        status = '危险';
        statusClass = 'danger';
    }
    
    alertHistory.unshift({
        time: timeStr,
        status: status,
        probability: (result.probability * 100).toFixed(0) + '%',
        class: statusClass
    });
    
    // 只保留最近10条
    if (alertHistory.length > 10) {
        alertHistory.pop();
    }
    
    // 更新显示
    renderHistory();
}

// 渲染历史记录
function renderHistory() {
    const container = document.getElementById('alertHistory');
    if (!container) return;
    
    container.innerHTML = alertHistory.map(item => `
        <div class="history-item ${item.class}">
            <span class="history-time">${item.time}</span>
            <span class="history-status">${item.status}</span>
            <span class="history-prob">${item.probability}</span>
        </div>
    `).join('');
}

console.log('✅ 结冰预警系统就绪');
