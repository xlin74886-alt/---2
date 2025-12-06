// 叶片检测页面交互逻辑

// ============ API配置 ============
// 优先使用config.js中的配置
const FAN_DETECTION_API = (typeof API_CONFIG !== 'undefined' && API_CONFIG.FAN_DETECTION) ? {
    baseUrl: API_CONFIG.FAN_DETECTION.baseUrl,
    detectEndpoint: API_CONFIG.FAN_DETECTION.endpoint,
    detectImageEndpoint: API_CONFIG.FAN_DETECTION.imageEndpoint
} : {
    baseUrl: 'http://localhost:8080',
    detectEndpoint: '/detect_fan',
    detectImageEndpoint: '/detect_fan_image'
};

// 全局变量
let currentImage = null;
let detectionResults = [];
let historyData = [];

// 初始化 - 适配鸿蒙环境
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    // DOM已经加载完成
    initApp();
}

function initApp() {
    // 延迟初始化，确保鸿蒙WebView完全渲染
    setTimeout(() => {
        initializeUpload();
        initializeImageControls();
        updateTime();
        setInterval(updateTime, 1000);
        loadHistoryFromStorage();
        showLastUploadedInfo();
    }, 200);
}

// 显示上次上传的文件信息
function showLastUploadedInfo() {
    try {
        const lastFileName = localStorage.getItem('lastUploadedFileName');
        const lastTime = localStorage.getItem('lastUploadedTime');
        
        if (lastFileName && lastTime) {
            const uploadHints = document.querySelectorAll('.upload-hint');
            if (uploadHints.length > 0) {
                const lastTimeStr = new Date(lastTime).toLocaleString('zh-CN', {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                // 在第一个提示下面添加上次文件信息
                const lastFileHint = document.createElement('p');
                lastFileHint.className = 'upload-hint last-file-hint';
                lastFileHint.innerHTML = `上次: ${lastFileName} (${lastTimeStr})`;
                lastFileHint.style.color = '#999';
                lastFileHint.style.fontSize = '9px';
                uploadHints[uploadHints.length - 1].after(lastFileHint);
            }
        }
    } catch (e) {
        console.log('无法加载上次文件信息');
    }
}

// 更新时间显示
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    document.getElementById('currentTime').textContent = timeString;
}

// 初始化上传功能 - 适配鸿蒙环境
function initializeUpload() {
    console.log('📥 开始初始化上传功能...');
    
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadBtn = document.getElementById('uploadBtn');
    const detectBtn = document.getElementById('detectBtn');

    // 检查元素是否存在
    if (!uploadArea || !fileInput || !uploadBtn || !detectBtn) {
        console.error('❌ 上传元素未找到:', {
            uploadArea: !!uploadArea,
            fileInput: !!fileInput,
            uploadBtn: !!uploadBtn,
            detectBtn: !!detectBtn
        });
        return;
    }
    
    console.log('✅ 所有上传元素已找到');

    // 触发文件选择的函数
    function triggerFileSelect() {
        console.log('🔵 triggerFileSelect 被调用');
        
        // 检测是否在鸿蒙 WebView 环境
        const isHarmonyOS = navigator.userAgent.includes('HarmonyOS') || 
                          window.harmony !== undefined ||
                          typeof ohospicker !== 'undefined';
        
        console.log('🔍 环境检测:', {
            userAgent: navigator.userAgent,
            isHarmonyOS: isHarmonyOS,
            hasHarmony: window.harmony !== undefined
        });
        
        // 在鸿蒙环境下，使用原生选择器
        if (isHarmonyOS || true) { // 强制使用原生选择器（开发阶段）
            console.log('📱 使用鸿蒙原生图片选择器');
            console.log('NATIVE_COMMAND:SELECT_IMAGE');
            
            // 短暂显示提示
            const uploadText = document.querySelector('.upload-text');
            if (uploadText) {
                const originalText = uploadText.innerHTML;
                uploadText.innerHTML = '正在打开图片选择器...';
                uploadText.style.color = '#0078D4';
                setTimeout(() => {
                    uploadText.innerHTML = originalText;
                }, 2000);
            }
        } else {
            // 浏览器环境，使用标准方式
            console.log('🌐 使用浏览器标准文件选择');
            try {
                fileInput.click();
            } catch (e) {
                console.error('❌ 文件选择失败:', e);
                fileInput.dispatchEvent(new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    view: window
                }));
            }
        }
    }

    // 点击上传区域 - 使用 touchstart 和 click 双重支持
    uploadArea.addEventListener('touchstart', (e) => {
        console.log('👆 上传区域 touchstart 事件');
        e.preventDefault();
        triggerFileSelect();
    }, { passive: false });
    
    uploadArea.addEventListener('click', (e) => {
        console.log('🖱️ 上传区域 click 事件');
        e.stopPropagation();
        e.preventDefault();
        triggerFileSelect();
    });

    // 点击上传按钮
    uploadBtn.addEventListener('touchstart', (e) => {
        console.log('👆 上传按钮 touchstart 事件');
        e.preventDefault();
        triggerFileSelect();
    }, { passive: false });
    
    uploadBtn.addEventListener('click', (e) => {
        console.log('🖱️ 上传按钮 click 事件');
        e.stopPropagation();
        e.preventDefault();
        triggerFileSelect();
    });
    
    console.log('✅ 上传功能事件监听器已绑定');

    // 文件选择
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleImageUpload(file);
        }
    });

    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleImageUpload(file);
        }
    });

    // 开始检测
    detectBtn.addEventListener('click', () => {
        if (currentImage) {
            startDetection();
        }
    });
}

// 处理图片上传
function handleImageUpload(file) {
    // 验证文件类型
    if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
        alert('请选择 JPG 或 PNG 格式的图片');
        return;
    }
    
    // 验证文件大小
    if (file.size > 10 * 1024 * 1024) {
        alert('图片大小不能超过 10MB');
        return;
    }

    // 保存文件信息到localStorage（记录最后上传的文件名）
    try {
        localStorage.setItem('lastUploadedFileName', file.name);
        localStorage.setItem('lastUploadedTime', new Date().toISOString());
    } catch (e) {
        console.log('无法保存文件信息');
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            currentImage = img;
            currentImage.fileName = file.name; // 保存文件名
            displayImage(img);
            document.getElementById('detectBtn').disabled = false;
            
            // 更新状态徽章
            const statusBadge = document.querySelector('.status-badge');
            statusBadge.textContent = '准备检测';
            statusBadge.style.background = 'rgba(0, 120, 212, 0.2)';
            statusBadge.style.color = 'var(--brand-primary)';
            
            // 在上传区域显示文件名
            updateUploadAreaWithFileName(file.name);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 更新上传区域显示文件名
function updateUploadAreaWithFileName(fileName) {
    const uploadText = document.querySelector('.upload-text');
    if (uploadText) {
        uploadText.innerHTML = `已选择: <strong>${fileName}</strong>`;
        uploadText.style.color = 'var(--brand-primary)';
    }
}

// 供鸿蒙原生代码调用的接口 - 通过base64加载图片
window.loadImageFromBase64 = function(base64Data, fileName) {
    const img = new Image();
    img.onload = () => {
        currentImage = img;
        currentImage.fileName = fileName || '未知文件';
        displayImage(img);
        document.getElementById('detectBtn').disabled = false;
        
        // 更新状态徽章
        const statusBadge = document.querySelector('.status-badge');
        statusBadge.textContent = '准备检测';
        statusBadge.style.background = 'rgba(0, 120, 212, 0.2)';
        statusBadge.style.color = 'var(--brand-primary)';
        
        // 在上传区域显示文件名
        updateUploadAreaWithFileName(fileName || '未知文件');
        
        // 保存文件信息
        try {
            localStorage.setItem('lastUploadedFileName', fileName);
            localStorage.setItem('lastUploadedTime', new Date().toISOString());
        } catch (e) {
            // 忽略存储错误
        }
    };
    img.onerror = () => {
        alert('图片加载失败');
    };
    img.src = base64Data.startsWith('data:') ? base64Data : 'data:image/jpeg;base64,' + base64Data;
};

// 供鸿蒙原生代码调用的接口 - 通过文件路径加载图片
window.loadImageFromPath = function(filePath, fileName) {
    const img = new Image();
    img.onload = () => {
        currentImage = img;
        currentImage.fileName = fileName || filePath.split('/').pop();
        displayImage(img);
        document.getElementById('detectBtn').disabled = false;
        
        // 更新状态徽章
        const statusBadge = document.querySelector('.status-badge');
        statusBadge.textContent = '准备检测';
        statusBadge.style.background = 'rgba(0, 120, 212, 0.2)';
        statusBadge.style.color = 'var(--brand-primary)';
        
        updateUploadAreaWithFileName(fileName || filePath.split('/').pop());
        
        try {
            localStorage.setItem('lastUploadedFileName', fileName);
            localStorage.setItem('lastUploadedTime', new Date().toISOString());
        } catch (e) {
            // 忽略存储错误
        }
    };
    img.onerror = () => {
        alert('图片加载失败: ' + filePath);
    };
    img.src = filePath;
};

// 显示图片
function displayImage(img) {
    const container = document.getElementById('imageContainer');
    const canvas = document.getElementById('imageCanvas');
    const emptyState = container.querySelector('.empty-state');
    
    if (emptyState) {
        emptyState.style.display = 'none';
    }
    
    canvas.style.display = 'block';
    const ctx = canvas.getContext('2d');
    
    // 计算缩放比例
    const containerWidth = container.clientWidth - 20;
    const containerHeight = container.clientHeight - 20;
    const scale = Math.min(containerWidth / img.width, containerHeight / img.height);
    
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

// AI检测过程 - 调用真实的C++后端API
async function startDetection() {
    const detectBtn = document.getElementById('detectBtn');
    const statusBadge = document.querySelector('.status-badge');
    
    // 更新状态
    detectBtn.disabled = true;
    detectBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        AI检测中...
    `;
    statusBadge.textContent = 'AI检测中';
    statusBadge.style.background = 'rgba(255, 185, 0, 0.2)';
    statusBadge.style.color = 'var(--status-warn)';
    
    const startTime = performance.now();
    
    try {
        console.log('🚀 开始调用风扇缺陷检测API...');
        console.log('📡 API地址:', FAN_DETECTION_API.baseUrl + FAN_DETECTION_API.detectEndpoint);
        
        // 调用真实的C++后端API（使用FormData发送图片）
        const result = await callFanDetectionAPI();
        
        const inferenceTime = Math.round(performance.now() - startTime);
        console.log('✅ 风扇缺陷检测完成:', result);
        
        // 直接保存API返回的原始检测结果（与鸟类检测一致）
        detectionResults = result.detections || [];
        
        // 显示结果
        displayResultsFromAPI(result);
        drawDetectionBoxesFromAPI();
        
        // 更新状态
        detectBtn.disabled = false;
        detectBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                <path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            重新检测
        `;
        statusBadge.textContent = `检测完成 (${result.inference_time || inferenceTime}ms)`;
        statusBadge.style.background = 'rgba(16, 124, 16, 0.2)';
        statusBadge.style.color = 'var(--status-ok)';
        
        // 保存到历史
        saveToHistory(detectionResults, result.inference_time || inferenceTime);
        
    } catch (error) {
        console.error('❌ 检测失败:', error);
        
        // 显示错误状态
        detectBtn.disabled = false;
        detectBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                <path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            重新检测
        `;
        statusBadge.textContent = '检测失败';
        statusBadge.style.background = 'rgba(220, 38, 38, 0.2)';
        statusBadge.style.color = 'var(--status-critical)';
        
        // 显示错误提示
        showErrorToast(error.message || '无法连接到检测服务器');
    }
}

// 调用风扇缺陷检测API（使用FormData，与鸟类检测一致）
async function callFanDetectionAPI() {
    // 创建临时canvas获取原图
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    // 保持原图尺寸
    tempCanvas.width = currentImage.width;
    tempCanvas.height = currentImage.height;
    tempCtx.drawImage(currentImage, 0, 0);
    
    console.log('📤 发送原图尺寸:', currentImage.width, 'x', currentImage.height);
    
    // 将canvas转为Blob（图片文件）
    const blob = await new Promise(resolve => {
        tempCanvas.toBlob(resolve, 'image/jpeg', 0.9);
    });
    
    console.log('📤 图片大小:', blob.size, 'bytes');
    
    // 使用FormData发送（multipart/form-data格式）
    const formData = new FormData();
    formData.append('image', blob, 'image.jpg');
    
    // 调用板端推理API
    const response = await fetch(FAN_DETECTION_API.baseUrl + FAN_DETECTION_API.detectEndpoint, {
        method: 'POST',
        body: formData  // 不需要设置Content-Type，浏览器会自动设置为multipart/form-data
    });
    
    if (!response.ok) {
        throw new Error(`服务器响应错误: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('📊 检测结果:', result);
    
    // 检查是否有检测结果（API返回格式: {count: N, detections: [...]}）
    if (result.detections === undefined) {
        throw new Error(result.error || '检测失败：响应格式错误');
    }
    
    return result;
}

// 缺陷类型中英文映射（与test.html一致）
const DEFECT_NAMES = {
    'burn': '烧坏',
    'crack': '裂纹',
    'deformity': '变形',
    'dirt': '脏污',
    'oil': '油污',
    'peeling': '剥落',
    'rusty': '生锈'
};

// 显示检测结果（与鸟类检测一致）
function displayResultsFromAPI(result) {
    const defectCount = detectionResults.length;
    
    // 统计严重程度
    const severeCount = detectionResults.filter(d => (d.confidence || 0) > 0.8).length;
    const minorCount = defectCount - severeCount;
    const normalCount = defectCount === 0 ? 1 : 0;
    
    // 更新统计数字
    document.getElementById('normalCount').textContent = normalCount;
    document.getElementById('minorCount').textContent = minorCount;
    document.getElementById('severeCount').textContent = severeCount;
    
    // 更新缺陷列表
    const defectsList = document.getElementById('defectsList');
    const defectCountEl = document.getElementById('defectCount');
    
    if (defectCount === 0) {
        defectsList.innerHTML = `
            <div class="empty-state-small">
                <svg viewBox="0 0 24 24" fill="none">
                    <path d="M9 11l3 3L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" stroke-width="2"/>
                </svg>
                <p>未检测到缺陷</p>
            </div>
        `;
        defectCountEl.textContent = '0 个缺陷';
    } else {
        defectCountEl.textContent = `${defectCount} 个缺陷`;
        defectsList.innerHTML = detectionResults.map((det, index) => {
            const confidence = det.confidence || det.score || 0;
            // API返回的字段是 class，不是 class_name
            const classEng = det.class || det.class_name || det.className || det.label || '缺陷';
            const className = DEFECT_NAMES[classEng] || classEng; // 中文显示
            const severity = confidence > 0.8 ? 'severe' : 'minor';
            
            return `
                <div class="defect-item ${severity}" data-id="${index}">
                    <div class="defect-header">
                        <span class="defect-type">${className} (${classEng})</span>
                        <span class="defect-severity ${severity}">
                            ${severity === 'severe' ? '严重' : '轻微'}
                        </span>
                    </div>
                    <div class="defect-confidence">
                        置信度: ${(confidence * 100).toFixed(1)}%
                        <span class="confidence-bar">
                            <span class="confidence-fill" style="width: ${confidence * 100}%"></span>
                        </span>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // 生成AI建议
    generateSuggestionsFromAPI(defectCount, severeCount, minorCount);
}

// 绘制检测框（与鸟类检测一致，在绘制时进行坐标转换）
function drawDetectionBoxesFromAPI() {
    const canvas = document.getElementById('imageCanvas');
    const ctx = canvas.getContext('2d');
    
    // 重新绘制原图
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
    
    // 模型输入尺寸是640x640，服务器返回的坐标基于此尺寸
    const MODEL_SIZE = 640;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    console.log(`📐 坐标映射: 模型${MODEL_SIZE}x${MODEL_SIZE} -> Canvas${canvasWidth}x${canvasHeight}`);
    
    detectionResults.forEach((det, index) => {
        // 服务器返回的是中心点坐标(x, y)和宽高(width, height)，基于640x640
        // 注意：API字段可能是 class 而不是 class_name
        const cx = det.x || 0;
        const cy = det.y || 0;
        const w = det.width || 0;
        const h = det.height || 0;
        
        // 1. 转换为左上角坐标（在640坐标系）
        const x_640 = cx - w / 2;
        const y_640 = cy - h / 2;
        
        // 2. 映射到canvas坐标系
        const x = (x_640 / MODEL_SIZE) * canvasWidth;
        const y = (y_640 / MODEL_SIZE) * canvasHeight;
        const width = (w / MODEL_SIZE) * canvasWidth;
        const height = (h / MODEL_SIZE) * canvasHeight;
        
        const confidence = det.confidence || det.score || 0;
        // API返回的字段是 class，不是 class_name
        const classEng = det.class || det.class_name || det.className || det.label || '缺陷';
        const className = DEFECT_NAMES[classEng] || classEng; // 中文显示
        const isSevere = confidence > 0.8;
        
        console.log(`📍 检测框${index}: 中心(${cx.toFixed(1)},${cy.toFixed(1)}) 宽高(${w.toFixed(1)},${h.toFixed(1)}) -> Canvas(${x.toFixed(1)},${y.toFixed(1)},${width.toFixed(1)},${height.toFixed(1)})`);
        
        // 绘制填充
        ctx.fillStyle = isSevere ? 'rgba(209, 52, 56, 0.1)' : 'rgba(255, 185, 0, 0.1)';
        ctx.fillRect(x, y, width, height);
        
        // 绘制边框
        ctx.strokeStyle = isSevere ? '#D13438' : '#FFB900';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);
        
        // 绘制标签（中英文）
        const label = `${className} ${(confidence * 100).toFixed(0)}%`;
        ctx.font = '14px sans-serif';
        const textWidth = ctx.measureText(label).width;
        
        // 标签背景
        const labelY = y > 30 ? y - 5 : y + height + 20;
        const labelBgY = y > 30 ? y - 25 : y + height;
        
        ctx.fillStyle = isSevere ? '#D13438' : '#FFB900';
        ctx.fillRect(x, labelBgY, textWidth + 10, 25);
        
        // 标签文字
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, x + 5, labelY);
    });
}

// 生成AI建议
function generateSuggestionsFromAPI(total, severe, minor) {
    const suggestionsContent = document.getElementById('suggestionsContent');
    
    if (total === 0) {
        suggestionsContent.innerHTML = `
            <div class="suggestion-item">
                <div class="suggestion-title">✓ 叶片状态良好</div>
                <div class="suggestion-desc">未检测到明显缺陷，建议继续保持定期检查。</div>
                <span class="suggestion-priority low">低优先级</span>
            </div>
        `;
        return;
    }
    
    const suggestions = [];
    
    if (severe > 0) {
        suggestions.push({
            title: '⚠️ 发现严重缺陷',
            desc: `检测到${severe}处严重缺陷，建议立即停机检修，避免扩大损伤。`,
            priority: 'high'
        });
    }
    
    if (minor > 0) {
        suggestions.push({
            title: '📋 轻微缺陷需关注',
            desc: `发现${minor}处轻微缺陷，建议在下次维护时进行修复。`,
            priority: 'medium'
        });
    }
    
    suggestionsContent.innerHTML = suggestions.map(s => `
        <div class="suggestion-item">
            <div class="suggestion-title">${s.title}</div>
            <div class="suggestion-desc">${s.desc}</div>
            <span class="suggestion-priority ${s.priority}">
                ${s.priority === 'high' ? '高优先级' : '中优先级'}
            </span>
        </div>
    `).join('');
}

// 显示错误提示
function showErrorToast(message) {
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>${message}</span>
    `;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(220, 38, 38, 0.95);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideDown 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// 转换 ONNX 检测结果为页面格式（保留兼容性）
function convertONNXResults(onnxResult) {
    return convertAPIResults(onnxResult);
}

// 生成模拟检测结果
function generateMockResults() {
    const defectTypes = ['裂纹', '磨损', '腐蚀', '污渍', '边缘损伤', '表面缺陷'];
    const numDefects = Math.floor(Math.random() * 5); // 0-4个缺陷
    const results = [];
    
    for (let i = 0; i < numDefects; i++) {
        const severity = Math.random() > 0.5 ? 'minor' : 'severe';
        results.push({
            id: i + 1,
            type: defectTypes[Math.floor(Math.random() * defectTypes.length)],
            severity: severity,
            confidence: 0.75 + Math.random() * 0.24, // 75%-99%
            location: {
                x: Math.random() * 0.8 + 0.1, // 10%-90%
                y: Math.random() * 0.8 + 0.1,
                width: Math.random() * 0.15 + 0.05, // 5%-20%
                height: Math.random() * 0.15 + 0.05
            }
        });
    }
    
    return results;
}

// 显示检测结果
function displayResults(results) {
    // 更新统计数字
    const normalCount = results.length === 0 ? 1 : 0;
    const minorCount = results.filter(r => r.severity === 'minor').length;
    const severeCount = results.filter(r => r.severity === 'severe').length;
    
    document.getElementById('normalCount').textContent = normalCount;
    document.getElementById('minorCount').textContent = minorCount;
    document.getElementById('severeCount').textContent = severeCount;
    
    // 更新缺陷列表
    const defectsList = document.getElementById('defectsList');
    const defectCount = document.getElementById('defectCount');
    
    if (results.length === 0) {
        defectsList.innerHTML = `
            <div class="empty-state-small">
                <svg viewBox="0 0 24 24" fill="none">
                    <path d="M9 11l3 3L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" stroke-width="2"/>
                </svg>
                <p>未检测到缺陷</p>
            </div>
        `;
        defectCount.textContent = '0 个缺陷';
    } else {
        defectCount.textContent = `${results.length} 个缺陷`;
        defectsList.innerHTML = results.map(defect => `
            <div class="defect-item ${defect.severity}" data-id="${defect.id}">
                <div class="defect-header">
                    <span class="defect-type">${defect.type}</span>
                    <span class="defect-severity ${defect.severity}">
                        ${defect.severity === 'minor' ? '轻微' : '严重'}
                    </span>
                </div>
                <div class="defect-location">
                    位置: (${Math.round(defect.location.x * 100)}%, ${Math.round(defect.location.y * 100)}%)
                </div>
                <div class="defect-confidence">
                    置信度: ${(defect.confidence * 100).toFixed(1)}%
                    <span class="confidence-bar">
                        <span class="confidence-fill" style="width: ${defect.confidence * 100}%"></span>
                    </span>
                </div>
            </div>
        `).join('');
        
        // 添加点击事件
        defectsList.querySelectorAll('.defect-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.dataset.id);
                highlightDefect(id);
            });
        });
    }
    
    // 生成AI建议
    generateSuggestions(results);
}

// 在图片上绘制检测框
function drawDetectionBoxes(results) {
    const canvas = document.getElementById('imageCanvas');
    const ctx = canvas.getContext('2d');
    
    // 重新绘制原图
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
    
    // 绘制检测框
    results.forEach(defect => {
        const x = defect.location.x * canvas.width;
        const y = defect.location.y * canvas.height;
        const w = defect.location.width * canvas.width;
        const h = defect.location.height * canvas.height;
        
        // 设置样式
        ctx.strokeStyle = defect.severity === 'severe' ? '#D13438' : '#FFB900';
        ctx.lineWidth = 2;
        ctx.fillStyle = defect.severity === 'severe' ? 'rgba(209, 52, 56, 0.1)' : 'rgba(255, 185, 0, 0.1)';
        
        // 绘制矩形
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
        
        // 绘制标签
        ctx.fillStyle = defect.severity === 'severe' ? '#D13438' : '#FFB900';
        ctx.font = '12px sans-serif';
        ctx.fillText(`${defect.type} ${(defect.confidence * 100).toFixed(0)}%`, x + 4, y + 16);
    });
}

// 高亮显示缺陷
function highlightDefect(id) {
    const defect = detectionResults.find(d => d.id === id);
    if (!defect) return;
    
    const canvas = document.getElementById('imageCanvas');
    const ctx = canvas.getContext('2d');
    
    // 重新绘制所有检测框
    drawDetectionBoxes(detectionResults);
    
    // 高亮当前缺陷
    const x = defect.location.x * canvas.width;
    const y = defect.location.y * canvas.height;
    const w = defect.location.width * canvas.width;
    const h = defect.location.height * canvas.height;
    
    ctx.strokeStyle = '#0078D4';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
}

// 生成AI建议
function generateSuggestions(results) {
    const suggestionsContent = document.getElementById('suggestionsContent');
    
    if (results.length === 0) {
        suggestionsContent.innerHTML = `
            <div class="suggestion-item">
                <div class="suggestion-title">✓ 叶片状态良好</div>
                <div class="suggestion-desc">未检测到明显缺陷，建议继续保持定期检查。</div>
                <span class="suggestion-priority low">低优先级</span>
            </div>
        `;
        return;
    }
    
    const suggestions = [];
    const severeDefects = results.filter(r => r.severity === 'severe');
    const minorDefects = results.filter(r => r.severity === 'minor');
    
    if (severeDefects.length > 0) {
        suggestions.push({
            title: '⚠️ 发现严重缺陷',
            desc: `检测到${severeDefects.length}处严重缺陷，建议立即停机检修，避免扩大损伤。`,
            priority: 'high'
        });
    }
    
    if (minorDefects.length > 0) {
        suggestions.push({
            title: '📋 轻微缺陷需关注',
            desc: `发现${minorDefects.length}处轻微缺陷，建议在下次维护时进行修复。`,
            priority: 'medium'
        });
    }
    
    // 根据缺陷类型提供建议
    const crackDefects = results.filter(r => r.type === '裂纹');
    if (crackDefects.length > 0) {
        suggestions.push({
            title: '🔧 裂纹修复建议',
            desc: '检测到裂纹缺陷，建议使用环氧树脂修补，并加强该区域的监测频率。',
            priority: crackDefects.some(d => d.severity === 'severe') ? 'high' : 'medium'
        });
    }
    
    suggestionsContent.innerHTML = suggestions.map(s => `
        <div class="suggestion-item">
            <div class="suggestion-title">${s.title}</div>
            <div class="suggestion-desc">${s.desc}</div>
            <span class="suggestion-priority ${s.priority}">
                ${s.priority === 'high' ? '高优先级' : s.priority === 'medium' ? '中优先级' : '低优先级'}
            </span>
        </div>
    `).join('');
}

// 保存到历史记录
function saveToHistory(results, inferenceTime) {
    const historyItem = {
        timestamp: new Date().toISOString(),
        fileName: currentImage?.fileName || '未知文件',
        defectCount: results.length,
        severeCount: results.filter(r => r.severity === 'severe').length,
        minorCount: results.filter(r => r.severity === 'minor').length,
        inferenceTime: inferenceTime || 0,
        results: results
    };
    
    historyData.unshift(historyItem);
    if (historyData.length > 10) {
        historyData = historyData.slice(0, 10);
    }
    
    // 保存到 localStorage
    try {
        localStorage.setItem('bladeInspectionHistory', JSON.stringify(historyData));
    } catch (e) {
        console.error('保存历史记录失败:', e);
    }
    
    updateHistoryDisplay();
}

// 从 localStorage 加载历史记录
function loadHistoryFromStorage() {
    try {
        const saved = localStorage.getItem('bladeInspectionHistory');
        if (saved) {
            historyData = JSON.parse(saved);
            updateHistoryDisplay();
        }
    } catch (e) {
        console.error('加载历史记录失败:', e);
    }
}

// 更新历史记录显示
function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    
    if (historyData.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state-small">
                <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                    <polyline points="12 6 12 12 16 14" stroke="currentColor" stroke-width="2"/>
                </svg>
                <p>暂无历史记录</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = historyData.map((item, index) => {
        const date = new Date(item.timestamp);
        const timeStr = date.toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // 截断过长的文件名
        const displayFileName = item.fileName && item.fileName.length > 20 
            ? item.fileName.substring(0, 17) + '...' 
            : item.fileName || '';
        
        return `
            <div class="history-item" data-index="${index}">
                <div class="history-time">${timeStr}</div>
                ${displayFileName ? `<div class="history-filename">${displayFileName}</div>` : ''}
                <div class="history-result">
                    ${item.defectCount === 0 ? '✓ 无缺陷' : `⚠️ ${item.defectCount}个缺陷`}
                </div>
                <div class="history-defects">
                    严重: ${item.severeCount} | 轻微: ${item.minorCount}
                </div>
            </div>
        `;
    }).join('');
    
    // 添加点击事件
    historyList.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            loadHistoryItem(index);
        });
    });
}

// 加载历史记录项
function loadHistoryItem(index) {
    const item = historyData[index];
    if (!item) return;
    
    detectionResults = item.results;
    displayResults(item.results);
    // 注意：这里无法重新显示原始图片，因为没有保存图片数据
    alert('历史记录已加载到缺陷列表');
}

// 清空历史记录
document.getElementById('clearHistory')?.addEventListener('click', () => {
    if (confirm('确定要清空所有历史记录吗？')) {
        historyData = [];
        localStorage.removeItem('bladeInspectionHistory');
        updateHistoryDisplay();
    }
});

// 导出报告
document.getElementById('exportBtn')?.addEventListener('click', () => {
    if (detectionResults.length === 0) {
        alert('请先进行检测');
        return;
    }
    
    const report = generateReport(detectionResults);
    downloadReport(report);
});

// 生成报告
function generateReport(results) {
    const date = new Date().toLocaleString('zh-CN');
    const severeCount = results.filter(r => r.severity === 'severe').length;
    const minorCount = results.filter(r => r.severity === 'minor').length;
    
    let report = `风机叶片检测报告\n`;
    report += `================\n\n`;
    report += `检测时间: ${date}\n`;
    report += `检测结果: ${results.length === 0 ? '无缺陷' : `发现${results.length}个缺陷`}\n`;
    report += `严重缺陷: ${severeCount}个\n`;
    report += `轻微缺陷: ${minorCount}个\n\n`;
    
    if (results.length > 0) {
        report += `缺陷详情:\n`;
        report += `--------\n`;
        results.forEach((defect, index) => {
            report += `${index + 1}. ${defect.type}\n`;
            report += `   严重程度: ${defect.severity === 'severe' ? '严重' : '轻微'}\n`;
            report += `   置信度: ${(defect.confidence * 100).toFixed(1)}%\n`;
            report += `   位置: (${Math.round(defect.location.x * 100)}%, ${Math.round(defect.location.y * 100)}%)\n\n`;
        });
    }
    
    return report;
}

// 下载报告
function downloadReport(report) {
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `叶片检测报告_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// 初始化图片控制
function initializeImageControls() {
    let scale = 1;
    
    document.getElementById('zoomIn')?.addEventListener('click', () => {
        scale = Math.min(scale + 0.2, 3);
        applyScale(scale);
    });
    
    document.getElementById('zoomOut')?.addEventListener('click', () => {
        scale = Math.max(scale - 0.2, 0.5);
        applyScale(scale);
    });
    
    document.getElementById('resetView')?.addEventListener('click', () => {
        scale = 1;
        applyScale(scale);
        if (currentImage) {
            displayImage(currentImage);
            if (detectionResults.length > 0) {
                drawDetectionBoxes(detectionResults);
            }
        }
    });
}

// 应用缩放
function applyScale(scale) {
    const canvas = document.getElementById('imageCanvas');
    canvas.style.transform = `scale(${scale})`;
}
