/**
 * 传感器数据获取模块 - 供所有模型页面共享
 * 依赖：config.js（必须先引入）
 * SENSOR_API 配置在 config.js 中统一定义
 */

// 从API获取传感器数据
async function fetchSensorData() {
    try {
        const response = await fetch(`${SENSOR_API.baseUrl}${SENSOR_API.endpoint}`, {
            method: 'GET',
            mode: 'cors',
            cache: 'no-cache'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        updateHUD(data);
        return data;
    } catch (error) {
        // API不可用时保持当前显示
        return null;
    }
}

// 更新HUD显示
function updateHUD(data) {
    const params = data.parameters;
    
    // 风速
    const windSpeedEl = document.getElementById('windSpeed');
    if (windSpeedEl) windSpeedEl.textContent = params.wind_speed?.toFixed(1) || '--.-';
    
    // 转速
    const rpmEl = document.getElementById('rpm');
    if (rpmEl) rpmEl.textContent = Math.round(params.rpm) || '----';
    
    // 湿度
    const humidityEl = document.getElementById('humidity');
    if (humidityEl) humidityEl.textContent = params.humidity?.toFixed(1) || '--.-';
    
    // 有功功率
    const activePowerEl = document.getElementById('activePower');
    if (activePowerEl) activePowerEl.textContent = Math.round(params.active_power) || '----';
    
    // 健康度
    const healthScoreEl = document.getElementById('healthScore');
    if (healthScoreEl) {
        const score = data.health_score;
        healthScoreEl.textContent = score?.toFixed(1) || '--';
        if (score >= 90) healthScoreEl.style.color = 'var(--status-ok)';
        else if (score >= 70) healthScoreEl.style.color = 'var(--status-warn)';
        else healthScoreEl.style.color = 'var(--status-err)';
    }
    
    // 系统效率
    const efficiencyEl = document.getElementById('efficiencyDisplay');
    if (efficiencyEl) {
        const eff = (params.efficiency * 100);
        efficiencyEl.textContent = eff?.toFixed(1) || '--.-';
    }
    
    // === model_internal.html 专用参数 ===
    // 轴承温度
    const bearingTempEl = document.getElementById('bearingTemp');
    if (bearingTempEl) bearingTempEl.textContent = params.bearing_temp?.toFixed(1) || '--.-';
    
    // 齿轮箱油温
    const gearboxOilTempEl = document.getElementById('gearboxOilTemp');
    if (gearboxOilTempEl) gearboxOilTempEl.textContent = params.gearbox_oil_temp?.toFixed(1) || '--.-';
    
    // 变流器温度
    const converterTempEl = document.getElementById('converterTemp');
    if (converterTempEl) converterTempEl.textContent = params.converter_temp?.toFixed(1) || '--.-';
    
    // 偏航误差
    const yawErrorEl = document.getElementById('yawError');
    if (yawErrorEl) yawErrorEl.textContent = params.yaw_error?.toFixed(1) || '--.-';
    
    // 发电机驱动端温度
    const generatorDriveTempEl = document.getElementById('generatorDriveTemp');
    if (generatorDriveTempEl) generatorDriveTempEl.textContent = params.generator_drive_temp?.toFixed(1) || '--.-';
    
    // 滤清器压差
    const filterPressureDiffEl = document.getElementById('filterPressureDiff');
    if (filterPressureDiffEl) filterPressureDiffEl.textContent = params.filter_pressure_diff?.toFixed(2) || '--.-';
    
    // === model_transformer.html 专用参数 ===
    // A相电流
    const phaseACurrentEl = document.getElementById('phaseACurrent');
    if (phaseACurrentEl) phaseACurrentEl.textContent = params.phase_a_current?.toFixed(1) || '--.-';
    
    // B相电流
    const phaseBCurrentEl = document.getElementById('phaseBCurrent');
    if (phaseBCurrentEl) phaseBCurrentEl.textContent = params.phase_b_current?.toFixed(1) || '--.-';
    
    // C相电流
    const phaseCCurrentEl = document.getElementById('phaseCCurrent');
    if (phaseCCurrentEl) phaseCCurrentEl.textContent = params.phase_c_current?.toFixed(1) || '--.-';
    
    // 变流器温度 (变电器页面)
    const converterTempTransEl = document.getElementById('converterTempTrans');
    if (converterTempTransEl) converterTempTransEl.textContent = params.converter_temp?.toFixed(1) || '--.-';
    
    // 液压系统温度
    const hydraulicTempEl = document.getElementById('hydraulicTemp');
    if (hydraulicTempEl) hydraulicTempEl.textContent = params.hydraulic_temp?.toFixed(1) || '--.-';
    
    // 效率 (变电器页面)
    const efficiencyTransEl = document.getElementById('efficiencyTrans');
    if (efficiencyTransEl) {
        const eff = (params.efficiency * 100);
        efficiencyTransEl.textContent = eff?.toFixed(1) || '--.-';
    }
    
    // === model_generator.html 专用参数 ===
    // 齿轮箱轴承振动
    const gearboxBearingVibrationEl = document.getElementById('gearboxBearingVibration');
    if (gearboxBearingVibrationEl) gearboxBearingVibrationEl.textContent = params.gearbox_bearing_vibration?.toFixed(2) || '--.-';
    
    // 发电机振动
    const generatorVibrationEl = document.getElementById('generatorVibration');
    if (generatorVibrationEl) generatorVibrationEl.textContent = params.generator_vibration?.toFixed(2) || '--.-';
    
    // 轴向振动
    const axialVibrationEl = document.getElementById('axialVibration');
    if (axialVibrationEl) axialVibrationEl.textContent = params.axial_vibration?.toFixed(2) || '--.-';
    
    // 啮合声频
    const meshSoundFreqEl = document.getElementById('meshSoundFreq');
    if (meshSoundFreqEl) meshSoundFreqEl.textContent = Math.round(params.mesh_sound_freq) || '----';
    
    // 发电机驱动端温度 (发电器页面)
    const generatorDriveTempGenEl = document.getElementById('generatorDriveTempGen');
    if (generatorDriveTempGenEl) generatorDriveTempGenEl.textContent = params.generator_drive_temp?.toFixed(1) || '--.-';
    
    // 发电机风扇端温度
    const generatorFanTempEl = document.getElementById('generatorFanTemp');
    if (generatorFanTempEl) generatorFanTempEl.textContent = params.generator_fan_temp?.toFixed(1) || '--.-';
    
    // === model_bearing.html 专用参数 ===
    // 轴承温度 (轴承页面)
    const bearingTempBearingEl = document.getElementById('bearingTempBearing');
    if (bearingTempBearingEl) bearingTempBearingEl.textContent = params.bearing_temp?.toFixed(1) || '--.-';
    
    // 轴承声级
    const bearingSoundLevelEl = document.getElementById('bearingSoundLevel');
    if (bearingSoundLevelEl) bearingSoundLevelEl.textContent = params.bearing_sound_level?.toFixed(1) || '--.-';
    
    // 主轴承压力
    const mainBearingPressureEl = document.getElementById('mainBearingPressure');
    if (mainBearingPressureEl) mainBearingPressureEl.textContent = params.main_bearing_pressure?.toFixed(2) || '--.-';
    
    // 径向振动
    const radialVibrationEl = document.getElementById('radialVibration');
    if (radialVibrationEl) radialVibrationEl.textContent = params.radial_vibration?.toFixed(2) || '--.-';
    
    // 轴向振动 (轴承页面)
    const axialVibrationBearingEl = document.getElementById('axialVibrationBearing');
    if (axialVibrationBearingEl) axialVibrationBearingEl.textContent = params.axial_vibration?.toFixed(2) || '--.-';
    
    // 啮合声频 (轴承页面)
    const meshSoundFreqBearingEl = document.getElementById('meshSoundFreqBearing');
    if (meshSoundFreqBearingEl) meshSoundFreqBearingEl.textContent = Math.round(params.mesh_sound_freq) || '----';
}

// 启动数据轮询
fetchSensorData();
setInterval(fetchSensorData, SENSOR_API.interval);

console.log('📡 传感器数据模块已加载');
