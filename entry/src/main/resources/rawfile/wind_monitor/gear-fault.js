// 齿轮故障预警分析页面逻辑
// SCADA 数据接口配置 - 使用 config.js 中的统一配置
// GEAR_API 已在 config.js 中定义

let currentFaultProbability = 0;

// ============ 预警历史记录 ============
let alertHistory = [];
const MAX_HISTORY_ITEMS = 20; // 最多保存20条历史记录
const ALERT_RECORD_INTERVAL = 30000; // 记录间隔：30秒
let lastAlertTime = 0; // 上次记录时间

// ============ XGBoost轴承故障模型集成 ============
let bearingPredictor = null;
let modelLoaded = false;

// 初始化轴承故障预测模型
async function initBearingModel() {
    try {
        console.log('🔧 正在加载轴承故障预测模型...');
        
        // 检查模型数据是否已加载（从bearing-fault-models.js）
        if (typeof window.BEARING_MODEL_META === 'undefined' || 
            typeof window.BEARING_SCALER_PARAMS === 'undefined') {
            throw new Error('模型数据未加载，请确保bearing-fault-models.js已引入');
        }
        
        bearingPredictor = new BearingFaultPredictor();
        
        // 使用预加载的模型数据（从全局变量）
        bearingPredictor.setModelData(
            window.BEARING_XGBOOST_MODEL,  // XGBoost模型（如果为null则使用简单算法）
            window.BEARING_SCALER_PARAMS,
            window.BEARING_MODEL_META
        );
        
        if (!window.BEARING_XGBOOST_MODEL || window.BEARING_XGBOOST_MODEL === null) {
            console.warn('⚠️ XGBoost模型未加载，将使用简单算法');
            modelLoaded = false;
        } else {
            modelLoaded = true;
            console.log('✅ 轴承故障预测模型加载成功');
            console.log('📊 模型信息:', {
                特征数: bearingPredictor.getFeatureNames().length,
                故障类型: bearingPredictor.getFaultNames(),
                树数量: window.BEARING_XGBOOST_MODEL.length
            });
        }
        
        // 更新模型状态显示
        const modelStatusEl = document.getElementById('modelStatus');
        if (modelStatusEl) {
            if (modelLoaded) {
                modelStatusEl.textContent = '✅ 已加载';
                modelStatusEl.style.color = '#10b981';
            } else {
                modelStatusEl.textContent = '⚠️ 简单算法';
                modelStatusEl.style.color = '#f59e0b';
            }
        }
        
        return true;
    } catch (error) {
        console.error('❌ 模型加载失败:', error);
        modelLoaded = false;
        
        const modelStatusEl = document.getElementById('modelStatus');
        if (modelStatusEl) {
            modelStatusEl.textContent = '❌ 加载失败';
            modelStatusEl.style.color = '#ef4444';
        }
        
        return false;
    }
}

// 使用XGBoost模型进行轴承故障预测
function predictBearingFault(sensorData) {
    if (!modelLoaded || !bearingPredictor) {
        console.warn('⚠️ 模型尚未加载，使用简单算法');
        return null;
    }
    
    try {
        // 准备21个特征（按照模型要求的顺序）
        const features = [
            sensorData.wind_speed || 8.0,
            sensorData.rpm || 1500.0,
            sensorData.active_power || 2000.0,
            sensorData.ambient_temp || 25.0,
            sensorData.humidity || 60.0,
            sensorData.gearbox_oil_temp || 50.0,
            sensorData.gearbox_vibration || 2.0,
            sensorData.mesh_vibration || 1.5,
            sensorData.gearbox_bearing_vibration || 2.5,
            sensorData.mesh_sound_freq || 1000.0,
            sensorData.gearbox_pressure || 0.3,
            sensorData.filter_pressure_diff || 0.5,
            sensorData.oil_level || 80.0,
            sensorData.bearing_temp || 45.0,
            sensorData.bearing_vibration_displacement || 100.0,
            sensorData.bearing_vibration_velocity || 3.0,
            sensorData.bearing_sound_level || 75.0,
            sensorData.radial_vibration || 0.1,
            sensorData.axial_vibration || 0.05,
            sensorData.efficiency || 0.95,
            sensorData.generator_vibration || 2.0
        ];
        
        // 进行预测
        const result = bearingPredictor.predict(features);
        
        console.log('🎯 预测结果:', {
            故障类型: result.faultName,
            置信度: `${(result.confidence * 100).toFixed(2)}%`,
            各类型概率: result.probabilities
        });
        
        return result;
    } catch (error) {
        console.error('❌ 预测失败:', error);
        return null;
    }
}

// 初始化时间显示
function updateTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN', { hour12: false });
    const timeEl = document.getElementById('currentTime');
    if (timeEl) timeEl.textContent = timeStr;
    
    const updateTimeEl = document.getElementById('updateTime');
    if (updateTimeEl) updateTimeEl.textContent = timeStr;
}

// 更新仪表盘
function updateGauge(probability) {
    const gaugeProgress = document.getElementById('gaugeProgress');
    const gaugeValue = document.getElementById('gaugeValue');
    const riskSafe = document.getElementById('riskSafe');
    const riskWarning = document.getElementById('riskWarning');
    const riskDanger = document.getElementById('riskDanger');
    
    if (gaugeProgress && gaugeValue) {
        // 计算stroke-dashoffset (283 = 2 * π * 45)
        const offset = 283 - (283 * probability / 100);
        gaugeProgress.style.strokeDashoffset = offset;
        gaugeValue.textContent = probability.toFixed(1) + '%';
    }
    
    // 更新风险等级指示器
    if (riskSafe && riskWarning && riskDanger) {
        riskSafe.classList.remove('active');
        riskWarning.classList.remove('active');
        riskDanger.classList.remove('active');
        
        if (probability < 30) {
            riskSafe.classList.add('active');
        } else if (probability < 70) {
            riskWarning.classList.add('active');
        } else {
            riskDanger.classList.add('active');
        }
    }
}

// 更新状态徽章
function updateStatusBadge(probability) {
    const statusBadge = document.getElementById('gearStatus');
    if (!statusBadge) return;
    
    if (probability < 30) {
        statusBadge.textContent = '✅ 正常运行';
        statusBadge.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else if (probability < 70) {
        statusBadge.textContent = '⚠️ 需要关注';
        statusBadge.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
    } else {
        statusBadge.textContent = '🚨 高风险';
        statusBadge.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    }
}

// 更新建议
function updateRecommendations(probability) {
    const suggestionTitle = document.getElementById('suggestionTitle');
    const suggestionDesc = document.getElementById('suggestionDesc');
    const priorityBadge = document.querySelector('.priority-badge');
    const recommendationItem = document.querySelector('.recommendation-item');
    
    if (!suggestionTitle || !suggestionDesc) return;
    
    if (probability < 20) {
        if (priorityBadge) {
            priorityBadge.textContent = '正常';
            priorityBadge.className = 'priority-badge low';
        }
        if (recommendationItem) recommendationItem.className = 'recommendation-item priority-low';
        suggestionTitle.textContent = '齿轮箱运行正常';
        suggestionDesc.textContent = '当前齿轮箱各项指标正常，系统运行平稳。建议继续保持正常的维护计划。';
    } else if (probability < 50) {
        if (priorityBadge) {
            priorityBadge.textContent = '关注';
            priorityBadge.className = 'priority-badge medium';
        }
        if (recommendationItem) recommendationItem.className = 'recommendation-item priority-medium';
        suggestionTitle.textContent = '检测到轻微异常';
        suggestionDesc.textContent = '齿轮箱存在轻微异常信号，建议加强监测频率，检查齿轮箱油温和振动指标。如持续升高，请安排检修。';
    } else if (probability < 80) {
        if (priorityBadge) {
            priorityBadge.textContent = '警告';
            priorityBadge.className = 'priority-badge high';
        }
        if (recommendationItem) recommendationItem.className = 'recommendation-item priority-high';
        suggestionTitle.textContent = '⚠️ 异常状态，建议检修';
        suggestionDesc.textContent = '齿轮箱出现明显异常特征，故障概率较高。建议尽快安排停机检修，检查齿轮磨损情况和轴承状态，更换润滑油。';
    } else {
        if (priorityBadge) {
            priorityBadge.textContent = '紧急';
            priorityBadge.className = 'priority-badge critical';
        }
        if (recommendationItem) recommendationItem.className = 'recommendation-item priority-critical';
        suggestionTitle.textContent = '🚨 高风险故障，立即停机';
        suggestionDesc.textContent = '检测到严重故障特征，继续运行可能导致齿轮箱损坏或安全事故。建议立即停机，进行全面检查和维修。';
    }
}

// 更新故障类型概率
function updateFaultTypes(data) {
    // 模拟不同故障类型的概率
    const baseProbability = currentFaultProbability;
    
    document.getElementById('wearProb').textContent = (baseProbability * 0.4).toFixed(1) + '%';
    document.getElementById('bearingFaultProb').textContent = (baseProbability * 0.25).toFixed(1) + '%';
    document.getElementById('overheatingProb').textContent = (baseProbability * 0.2).toFixed(1) + '%';
    document.getElementById('lubricationProb').textContent = (baseProbability * 0.15).toFixed(1) + '%';
}

// ============ 预警历史管理 ============
// 添加预警记录到历史
function addAlertToHistory(probability) {
    const now = Date.now();
    
    // 检查时间间隔，避免频繁记录
    if (now - lastAlertTime < ALERT_RECORD_INTERVAL) {
        return; // 间隔时间不够，不记录
    }
    
    lastAlertTime = now;
    
    const timeStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    // 确定状态
    let status = '正常';
    let statusClass = 'safe';
    if (probability >= 70) {
        status = '高风险';
        statusClass = 'danger';
    } else if (probability >= 30) {
        status = '警告';
        statusClass = 'warning';
    }
    
    // 添加到历史记录（最新的在前面）
    alertHistory.unshift({
        time: timeStr,
        status: status,
        statusClass: statusClass,
        probability: probability.toFixed(1)
    });
    
    // 限制历史记录数量
    if (alertHistory.length > MAX_HISTORY_ITEMS) {
        alertHistory.pop();
    }
    
    // 更新UI
    updateAlertHistoryUI();
}

// 更新预警历史UI
function updateAlertHistoryUI() {
    const historyContainer = document.getElementById('alertHistory');
    if (!historyContainer) return;
    
    // 清空现有内容
    historyContainer.innerHTML = '';
    
    // 显示最近10条记录
    const displayCount = Math.min(10, alertHistory.length);
    for (let i = 0; i < displayCount; i++) {
        const record = alertHistory[i];
        const itemDiv = document.createElement('div');
        itemDiv.className = `history-item ${record.statusClass}`;
        itemDiv.innerHTML = `
            <span class="history-time">${record.time}</span>
            <span class="history-status">${record.status}</span>
            <span class="history-prob">${record.probability}%</span>
        `;
        historyContainer.appendChild(itemDiv);
    }
    
    // 如果没有历史记录，显示提示
    if (alertHistory.length === 0) {
        historyContainer.innerHTML = '<div style="text-align:center; color:#888; padding:20px;">暂无预警记录</div>';
    }
}

// 从API获取数据并更新界面
async function fetchGearData() {
    try {
        const response = await fetch(`${GEAR_API.baseUrl}${GEAR_API.endpoint}`, {
            method: 'GET',
            mode: 'cors',
            cache: 'no-cache'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        updateGearUI(data);
        return data;
    } catch (error) {
        console.log('API不可用，使用模拟数据');
        updateGearUIWithSimulatedData();
        return null;
    }
}

// 更新UI（真实数据）
function updateGearUI(data) {
    const params = data.parameters;
    
    // 更新关键指标
    document.getElementById('gearboxTempValue').textContent = (params.gearbox_oil_temp || 0).toFixed(1) + '°C';
    document.getElementById('vibrationValue').textContent = (params.gearbox_bearing_vibration || 0).toFixed(2) + ' mm/s';
    
    let faultProb = 0;
    let predictionResult = null;
    
    // 优先使用XGBoost模型进行预测
    if (modelLoaded) {
        const startTime = performance.now();
        predictionResult = predictBearingFault(params);
        const endTime = performance.now();
        const inferenceTime = endTime - startTime;
        
        if (predictionResult) {
            // 使用模型预测的概率（将置信度转换为故障概率）
            // 如果预测为故障类型，则使用置信度；如果预测为正常，则使用1-置信度
            if (predictionResult.faultType === 0) {
                // 正常状态，故障概率很低
                faultProb = (1 - predictionResult.confidence) * 100;
            } else {
                // 检测到故障，故障概率高
                faultProb = predictionResult.confidence * 100;
            }
            
            // 更新推理时间
            document.getElementById('inferenceTime').textContent = inferenceTime.toFixed(1) + 'ms';
            
            // 更新具体故障类型概率
            if (predictionResult.probabilities) {
                const probs = predictionResult.probabilities;
                document.getElementById('wearProb').textContent = ((probs['齿面磨损'] || 0) * 100).toFixed(1) + '%';
                document.getElementById('bearingFaultProb').textContent = ((probs['轴承故障'] || 0) * 100).toFixed(1) + '%';
                document.getElementById('overheatingProb').textContent = ((probs['齿轮断裂'] || 0) * 100).toFixed(1) + '%';
                document.getElementById('lubricationProb').textContent = ((probs['润滑不良'] || 0) * 100).toFixed(1) + '%';
            }
        }
    }
    
    // 如果模型预测失败，使用简单算法
    if (!predictionResult) {
        // 温度因素（正常范围40-60°C）
        const temp = params.gearbox_oil_temp || 50;
        if (temp > 70) faultProb += 30;
        else if (temp > 60) faultProb += 15;
        else if (temp < 30) faultProb += 10;
        
        // 振动因素（正常范围<2.5 mm/s）
        const vibration = params.gearbox_bearing_vibration || 1.5;
        if (vibration > 5) faultProb += 35;
        else if (vibration > 3) faultProb += 20;
        else if (vibration > 2.5) faultProb += 10;
        
        // 轴承温度因素
        const bearingTemp = params.bearing_temp || 45;
        if (bearingTemp > 80) faultProb += 20;
        else if (bearingTemp > 65) faultProb += 10;
        
        document.getElementById('inferenceTime').textContent = (Math.random() * 15 + 5).toFixed(1) + 'ms';
    }
    
    // 限制在0-100范围内
    faultProb = Math.min(100, Math.max(0, faultProb));
    
    currentFaultProbability = faultProb;
    document.getElementById('faultProbability').textContent = faultProb.toFixed(1) + '%';
    
    // 更新SCADA数据
    document.getElementById('gearboxTemp').textContent = (params.converter_temp || 0).toFixed(1) + ' °C';
    document.getElementById('gearboxOilTemp').textContent = (params.gearbox_oil_temp || 0).toFixed(1) + ' °C';
    document.getElementById('bearingTemp').textContent = (params.bearing_temp || 0).toFixed(1) + ' °C';
    document.getElementById('bearingVibration').textContent = (params.gearbox_bearing_vibration || 0).toFixed(2) + ' mm/s';
    document.getElementById('meshSoundFreq').textContent = Math.round(params.mesh_sound_freq || 0) + ' Hz';
    document.getElementById('loadPower').textContent = Math.round(params.active_power || 0) + ' kW';
    
    // 更新仪表盘和建议
    updateGauge(faultProb);
    updateStatusBadge(faultProb);
    updateRecommendations(faultProb);
    
    // 如果没有模型预测结果，使用简单的故障类型分布
    if (!predictionResult) {
        updateFaultTypes(data);
    }
    
    // 添加到预警历史
    addAlertToHistory(faultProb);
}

// 更新UI（模拟数据）
function updateGearUIWithSimulatedData() {
    // 生成模拟数据
    const gearboxTemp = 45 + Math.random() * 10;
    const gearboxOilTemp = 50 + Math.random() * 15;
    const bearingTemp = 42 + Math.random() * 8;
    const vibration = 1.5 + Math.random() * 1.5;
    const meshFreq = 800 + Math.random() * 200;
    const power = 1800 + Math.random() * 400;
    
    // 计算模拟故障概率
    let faultProb = 5 + Math.random() * 15;
    currentFaultProbability = faultProb;
    
    // 更新关键指标
    document.getElementById('gearboxTempValue').textContent = gearboxTemp.toFixed(1) + '°C';
    document.getElementById('vibrationValue').textContent = vibration.toFixed(2) + ' mm/s';
    document.getElementById('faultProbability').textContent = faultProb.toFixed(1) + '%';
    document.getElementById('inferenceTime').textContent = (Math.random() * 15 + 5).toFixed(1) + 'ms';
    
    // 更新SCADA数据
    document.getElementById('gearboxTemp').textContent = gearboxTemp.toFixed(1) + ' °C';
    document.getElementById('gearboxOilTemp').textContent = gearboxOilTemp.toFixed(1) + ' °C';
    document.getElementById('bearingTemp').textContent = bearingTemp.toFixed(1) + ' °C';
    document.getElementById('bearingVibration').textContent = vibration.toFixed(2) + ' mm/s';
    document.getElementById('meshSoundFreq').textContent = Math.round(meshFreq) + ' Hz';
    document.getElementById('loadPower').textContent = Math.round(power) + ' kW';
    
    // 更新仪表盘和建议
    updateGauge(faultProb);
    updateStatusBadge(faultProb);
    updateRecommendations(faultProb);
    updateFaultTypes({});
    
    // 添加到预警历史
    addAlertToHistory(faultProb);
}

// 刷新数据
function refreshGearData() {
    fetchGearData();
}

// 初始化
setInterval(updateTime, 1000);
updateTime();

// 初始化轴承故障预测模型
initBearingModel();

// 启动数据轮询
fetchGearData();
setInterval(fetchGearData, GEAR_API.interval);

console.log('⚙️ 齿轮故障预警模块已加载');
