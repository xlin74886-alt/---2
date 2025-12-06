/**
 * WindMonitor Pro - Three.js 3D 模型交互脚本
 */

// ==================== 工具函数 ====================

// 简单的屏幕日志工具
function logToScreen(msg, isError = false) {
    const consoleDiv = document.getElementById('debug-console');
    if (!consoleDiv) return;
    
    // 只有出错或显式调用时才显示控制台
    if (isError) consoleDiv.style.display = 'block';
    
    const line = document.createElement('div');
    line.style.color = isError ? '#ff4444' : '#00ff00';
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    consoleDiv.appendChild(line);
    consoleDiv.scrollTop = consoleDiv.scrollHeight;
    
    // 同时打印到原生控制台
    if (isError) console.error(msg); else console.log(msg);
}

// ==================== 全局变量 ====================

let scene, camera, renderer, controls;
let loadedModel = null;
let rotationSpeed = 1.0;
let rotationEnabled = true;
let modelLoadedSuccessfully = false;

// 动画状态变量
let isExploding = false;
let explosionProgress = 0;
const explosionSpeed = 2.0; // 爆炸动画速度

let isHologram = false;
let hologramProgress = 0;
const hologramSpeed = 1.5; // 全息扫描速度

// 数据存储
const originalPositions = new Map();
const targetPositions = new Map();
const originalMaterials = new Map();
const hologramMaterials = new Map();

// 预设的爆炸位置数据（从JSON文件加载）
let presetExplosionPositions = null;

// Fan 对象引用（参考 index.html）
let fan0 = null, fan01 = null, fan02 = null, fan03 = null, fan04 = null, fan07 = null, fan08 = null;
let fan1 = null, fan2 = null, fan3 = null;
let fan11 = null, fan22 = null, fan33 = null;
let fan111 = null, fan222 = null, fan333 = null;
let fan1111 = null, fan2222 = null, fan3333 = null;
let fan11111 = null, fan22222 = null, fan33333 = null;
let fan111111 = null, fan222222 = null, fan333333 = null;
let fansGroup = null; // 公转组

// 时钟用于计算delta (延迟初始化，等THREE加载完成)
let clock = null;

// 模型加载配置 - 使用 config.js 中的统一配置
// MODEL_CONFIG 已在 config.js 中定义

// ==================== IndexedDB 缓存系统 ====================

class ModelCache {
    constructor() {
        this.db = null;
        this.dbReady = false;
    }
    
    // 初始化数据库
    async init() {
        if (this.dbReady) return true;
        
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(MODEL_CONFIG.cacheDbName, MODEL_CONFIG.cacheVersion);
            
            request.onerror = (event) => {
                logToScreen('⚠️ IndexedDB 初始化失败，将不使用缓存', true);
                resolve(false);
            };
            
            request.onsuccess = (event) => {
                this.db = event.target.result;
                this.dbReady = true;
                logToScreen('✅ 模型缓存系统已就绪');
                resolve(true);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(MODEL_CONFIG.cacheStoreName)) {
                    db.createObjectStore(MODEL_CONFIG.cacheStoreName, { keyPath: 'url' });
                    logToScreen('📦 创建模型缓存存储');
                }
            };
        });
    }
    
    // 获取缓存的模型
    async get(url) {
        if (!this.dbReady) return null;
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([MODEL_CONFIG.cacheStoreName], 'readonly');
            const store = transaction.objectStore(MODEL_CONFIG.cacheStoreName);
            const request = store.get(url);
            
            request.onsuccess = (event) => {
                const result = event.target.result;
                if (result) {
                    logToScreen('💾 从缓存读取模型数据');
                    resolve(result.data);
                } else {
                    resolve(null);
                }
            };
            
            request.onerror = () => resolve(null);
        });
    }
    
    // 保存模型到缓存
    async save(url, data) {
        if (!this.dbReady) return false;
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([MODEL_CONFIG.cacheStoreName], 'readwrite');
            const store = transaction.objectStore(MODEL_CONFIG.cacheStoreName);
            const request = store.put({
                url: url,
                data: data,
                timestamp: Date.now()
            });
            
            request.onsuccess = () => {
                const sizeMB = (data.byteLength / 1024 / 1024).toFixed(1);
                logToScreen(`💾 模型已缓存 (${sizeMB}MB)，下次加载将直接读取`);
                resolve(true);
            };
            
            request.onerror = () => {
                logToScreen('⚠️ 缓存保存失败');
                resolve(false);
            };
        });
    }
    
    // 清除缓存
    async clear() {
        if (!this.dbReady) return;
        
        const transaction = this.db.transaction([MODEL_CONFIG.cacheStoreName], 'readwrite');
        const store = transaction.objectStore(MODEL_CONFIG.cacheStoreName);
        store.clear();
        logToScreen('🗑️ 模型缓存已清除');
    }
}

// 全局缓存实例
const modelCache = new ModelCache();

// ==================== 初始化 ====================

// 确保 THREE 已加载
window.onload = function() {
    logToScreen('页面加载完成，开始检查依赖...');
    
    if (typeof THREE === 'undefined') {
        const err = 'Three.js 未定义！请检查 js/three.min.js 是否正确加载';
        document.getElementById('model-loading-text').innerHTML = 'Three.js 加载失败<br>请确认js文件路径正确';
        logToScreen(err, true);
        return;
    }
    
    logToScreen('Three.js 核心库加载成功');
    init();
};

function init() {
    const container = document.getElementById('model-container');

    // 初始化时钟 (必须在THREE加载后)
    clock = new THREE.Clock();

    // 调试输出：检查 THREE 对象包含的属性
    console.log('检查 THREE 对象:', THREE);
    logToScreen('正在初始化... 检查依赖库');
    
    // 检查 OrbitControls 是否加载
    if (typeof THREE.OrbitControls === 'undefined' && typeof window.OrbitControls === 'undefined') {
        const msg = '致命错误: OrbitControls 未加载！请检查 js/OrbitControls.js 文件内容是否正确';
        logToScreen(msg, true);
        document.getElementById('model-loading-text').innerHTML = '脚本加载失败<br>请检查 OrbitControls.js';
        return;
    }

    // 获取构造函数
    const OrbitControlsConstructor = THREE.OrbitControls || window.OrbitControls;

    scene = new THREE.Scene();
    scene.background = null;  // 透明背景显示 CSS 背景
    scene.fog = new THREE.Fog(0xffffff, 100, 500);  // 添加白色雾效

    camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 10000);
    camera.position.set(48.35, 53.08, 16.44);  // 预设初始视角

    // 高质量渲染配置（匹配参考项目）
    renderer = new THREE.WebGLRenderer({ 
        antialias: true,   // 开启抗锯齿，边缘更平滑
        alpha: true,       // 透明背景
        powerPreference: 'high-performance'  // 高性能模式
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);  // 使用设备原生像素比
    
    // 开启阴影
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;  // 柔和阴影
    
    // 色调映射（改善亮度和色彩）
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    
    // 色彩空间
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    
    container.appendChild(renderer.domElement);
    
    logToScreen('渲染器初始化完成（高质量模式）');

    try {
        controls = new OrbitControlsConstructor(camera, renderer.domElement);
        controls.target.set(3.98, 31.31, 1.27);  // 预设目标点
        
        // 完整的 OrbitControls 配置（匹配参考项目）
        controls.enableDamping = true;           // 启用阻尼（惯性）
        controls.dampingFactor = 0.05;           // 阻尼系数
        controls.minDistance = 0.1;              // 最小距离
        controls.maxDistance = 500;              // 最大距离
        controls.enableRotate = true;            // 启用旋转
        controls.enableZoom = true;              // 启用缩放
        controls.enablePan = true;               // 启用平移
        
        logToScreen('控制器初始化成功（完整配置）');
    } catch (e) {
        logToScreen('控制器初始化异常: ' + e.message, true);
    }

    setupLights();
    loadModel();

    window.addEventListener('resize', onWindowResize);
    setupControls();
    animate();
}

// ==================== 场景设置 ====================

function setupLights() {
    // 环境光（基础照明）
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    // 主光源（带阴影）
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(50, 100, 50);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    scene.add(mainLight);
    
    // 补光（填充阴影区域）
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
    fillLight.position.set(-50, 50, -50);
    scene.add(fillLight);
    
    // 背光（蓝色，增加层次感）
    const backLight = new THREE.DirectionalLight(0x00bcf2, 0.3);
    backLight.position.set(0, 20, -50);
    scene.add(backLight);
    
    logToScreen('灯光系统初始化完成（4个光源）');
}

async function loadModel() {
    logToScreen('🌐 开始加载模型: ' + MODEL_CONFIG.serverUrl);
    
    // 初始化缓存系统
    if (MODEL_CONFIG.enableCache) {
        await modelCache.init();
    }
    
    // 尝试从缓存加载
    if (MODEL_CONFIG.enableCache && modelCache.dbReady) {
        const cachedData = await modelCache.get(MODEL_CONFIG.serverUrl);
        if (cachedData) {
            logToScreen('🚀 发现缓存，快速加载中...');
            document.getElementById('model-loading-text').textContent = '从缓存加载...';
            document.getElementById('model-loading-progress').style.width = '100%';
            loadModelFromCache(cachedData);
            return;
        }
    }
    
    // 无缓存，从服务器加载
    loadModelFromServer();
}

// 从缓存加载模型
function loadModelFromCache(arrayBuffer) {
    const GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;
    if (!GLTFLoader) {
        showLoadError('GLTFLoader 未定义', '请检查 GLTFLoader.js 是否正确加载');
        return;
    }
    
    const loader = new GLTFLoader();
    
    // 配置 Draco 解码器
    const DRACOLoader = THREE.DRACOLoader || window.DRACOLoader;
    if (DRACOLoader) {
        try {
            const dracoLoader = new DRACOLoader();
            dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
            loader.setDRACOLoader(dracoLoader);
        } catch (e) {
            logToScreen('Draco 配置失败: ' + e.message);
        }
    }
    
    // 从 ArrayBuffer 解析模型
    loader.parse(
        arrayBuffer,
        '',  // 资源路径
        function(gltf) {
            logToScreen('✅ 缓存模型解析成功！');
            handleModelLoaded(gltf);
        },
        function(error) {
            logToScreen('❌ 缓存模型解析失败，重新从服务器加载', true);
            // 清除损坏的缓存
            modelCache.clear();
            loadModelFromServer();
        }
    );
}

// 从服务器加载模型
function loadModelFromServer() {
    const GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;
    if (!GLTFLoader) {
        showLoadError('GLTFLoader 未定义', '请检查 GLTFLoader.js 是否正确加载');
        return;
    }
    
    // 首先测试服务器连通性
    logToScreen('🔍 测试服务器连接: ' + MODEL_CONFIG.serverUrl);
    testServerConnection();
    
    // 使用 fetch 下载以便缓存
    if (MODEL_CONFIG.enableCache) {
        loadModelWithFetch();
        return;
    }
    
    // 不使用缓存时，直接用 loader.load
    loadModelDirect();
}

// 使用 fetch 下载模型（支持缓存）
async function loadModelWithFetch() {
    const GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;
    const loader = new GLTFLoader();
    
    // 配置 Draco 解码器
    const DRACOLoader = THREE.DRACOLoader || window.DRACOLoader;
    if (DRACOLoader) {
        try {
            const dracoLoader = new DRACOLoader();
            dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
            loader.setDRACOLoader(dracoLoader);
            logToScreen('Draco 解码器已配置');
        } catch (e) {
            logToScreen('Draco 配置失败: ' + e.message);
        }
    }
    
    try {
        logToScreen('📥 开始下载模型...');
        
        const response = await fetch(MODEL_CONFIG.serverUrl);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const contentLength = response.headers.get('content-length');
        const total = parseInt(contentLength, 10) || 0;
        let loaded = 0;
        
        // 创建读取器以跟踪进度
        const reader = response.body.getReader();
        const chunks = [];
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            chunks.push(value);
            loaded += value.length;
            
            // 更新进度
            if (total > 0) {
                const percent = Math.round((loaded / total) * 100);
                const mb = (loaded / 1024 / 1024).toFixed(1);
                const totalMb = (total / 1024 / 1024).toFixed(1);
                document.getElementById('model-loading-text').textContent = `下载: ${percent}% (${mb}/${totalMb}MB)`;
                document.getElementById('model-loading-progress').style.width = percent + '%';
            } else {
                const mb = (loaded / 1024 / 1024).toFixed(1);
                document.getElementById('model-loading-text').textContent = `下载中: ${mb}MB`;
            }
        }
        
        // 合并所有 chunks
        const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
        const arrayBuffer = new Uint8Array(totalLength);
        let offset = 0;
        for (const chunk of chunks) {
            arrayBuffer.set(chunk, offset);
            offset += chunk.length;
        }
        
        logToScreen('✅ 模型下载完成，开始解析...');
        
        // 保存到缓存
        if (MODEL_CONFIG.enableCache && modelCache.dbReady) {
            modelCache.save(MODEL_CONFIG.serverUrl, arrayBuffer.buffer);
        }
        
        // 解析模型
        loader.parse(
            arrayBuffer.buffer,
            '',
            function(gltf) {
                logToScreen('✅ 服务器模型加载成功！');
                handleModelLoaded(gltf);
            },
            function(error) {
                logToScreen('❌ 模型解析失败: ' + error.message, true);
                showLoadError('模型解析失败', error.message);
            }
        );
        
    } catch (error) {
        logToScreen('❌ 下载失败: ' + error.message, true);
        handleLoadError(error);
    }
}

// 直接加载模型（不缓存）
function loadModelDirect() {
    const GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;
    const loader = new GLTFLoader();
    
    // 配置 Draco 解码器
    const DRACOLoader = THREE.DRACOLoader || window.DRACOLoader;
    if (DRACOLoader) {
        try {
            const dracoLoader = new DRACOLoader();
            dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
            loader.setDRACOLoader(dracoLoader);
            logToScreen('Draco 解码器已配置');
        } catch (e) {
            logToScreen('Draco 配置失败: ' + e.message);
        }
    }
    
    // 设置超时
    let timeoutId = setTimeout(() => {
        logToScreen('⏱️ 服务器加载超时（6分钟）', true);
        showLoadError('加载超时', '网络速度过慢，请检查网络连接或稍后重试');
    }, MODEL_CONFIG.serverTimeout);
    
    loader.load(
        MODEL_CONFIG.serverUrl,
        function(gltf) {
            clearTimeout(timeoutId);
            logToScreen('✅ 服务器模型加载成功！');
            handleModelLoaded(gltf);
        },
        function(xhr) {
            if (xhr.lengthComputable) {
                const percent = (xhr.loaded / xhr.total * 100).toFixed(0);
                const mb = (xhr.loaded / 1024 / 1024).toFixed(1);
                const totalMb = (xhr.total / 1024 / 1024).toFixed(1);
                document.getElementById('model-loading-text').textContent = `下载: ${percent}% (${mb}/${totalMb}MB)`;
                document.getElementById('model-loading-progress').style.width = percent + '%';
            } else {
                const mb = (xhr.loaded / 1024 / 1024).toFixed(1);
                document.getElementById('model-loading-text').textContent = `下载中: ${mb}MB`;
            }
        },
        function(error) {
            clearTimeout(timeoutId);
            handleLoadError(error);
        }
    );
}

// 处理加载错误
function handleLoadError(error) {
    let errorDetail = error.message || '未知错误';
    let errorType = '未知错误';
    let solution = '请刷新页面重试';
    
    if (errorDetail.includes('CORS') || errorDetail.includes('Cross-Origin')) {
        errorType = 'CORS 跨域错误';
        errorDetail = '服务器未配置 CORS 允许跨域访问';
        solution = '请联系管理员在服务器配置 Access-Control-Allow-Origin 响应头';
    } else if (errorDetail.includes('404') || errorDetail.includes('Not Found')) {
        errorType = '404 文件不存在';
        errorDetail = '服务器上找不到文件';
        solution = '请检查模型文件是否已上传到: ' + MODEL_CONFIG.serverUrl;
    } else if (errorDetail.includes('Network') || errorDetail.includes('Failed to fetch')) {
        errorType = '网络错误';
        errorDetail = '无法连接到服务器';
        solution = '请检查网络连接或服务器是否正常运行';
    } else if (errorDetail.includes('timeout')) {
        errorType = '连接超时';
        errorDetail = '连接超时';
        solution = '请检查网络速度或稍后重试';
    }
    
    logToScreen(`❌ 服务器加载失败 [${errorType}]: ${errorDetail}`, true);
    logToScreen('完整错误信息: ' + JSON.stringify(error), true);
    
    showLoadError(errorType, errorDetail + '\n\n' + solution);
}

// 测试服务器连接
function testServerConnection() {
    fetch(MODEL_CONFIG.serverUrl, { method: 'HEAD' })
        .then(response => {
            if (response.ok) {
                logToScreen('✅ 服务器连接正常');
            } else {
                logToScreen(`⚠️ 服务器响应异常: ${response.status} ${response.statusText}`, true);
            }
        })
        .catch(error => {
            logToScreen('⚠️ 服务器连接测试失败: ' + error.message, true);
            logToScreen('可能原因：CORS 跨域限制、网络问题或服务器不可达', true);
        });
}

// 显示加载错误
function showLoadError(errorType, errorDetail) {
    document.getElementById('model-loading-text').innerHTML = 
        `<div style="color: #ff4444; text-align: center; padding: 20px;">
            <h3>❌ 模型加载失败</h3>
            <p><strong>${errorType}</strong></p>
            <p style="font-size: 0.9em; margin-top: 10px;">${errorDetail}</p>
            <button onclick="location.reload()" style="
                margin-top: 20px;
                padding: 10px 20px;
                background: #4CAF50;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 1em;
            ">重新加载</button>
        </div>`;
    document.getElementById('model-loading-progress').style.display = 'none';
    logToScreen(`🔄 加载失败: ${errorType}`, true);
}

// 统一的模型加载完成处理
function handleModelLoaded(gltf) {
    logToScreen('✅ 模型解析成功，开始初始化...');
    loadedModel = gltf.scene;
    
    // 修复材质和启用阴影（匹配参考项目）
    loadedModel.traverse(function(child) {
        if (child.isMesh) {
            // 启用阴影
            child.castShadow = true;
            child.receiveShadow = true;
            
            // 修复材质透明度问题
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(mat => {
                        mat.transparent = false;
                        mat.opacity = 1.0;
                        mat.depthWrite = true;
                    });
                } else {
                    child.material.transparent = false;
                    child.material.opacity = 1.0;
                    child.material.depthWrite = true;
                }
            }
        }
    });
    
    // 设置预定的相机视角
    camera.position.set(48.35, 53.08, 16.44);
    controls.target.set(3.98, 31.31, 1.27);
    camera.lookAt(controls.target);
    controls.update();
    
    logToScreen('📷 相机已设置到预定视角: (' + 
        camera.position.x.toFixed(2) + ', ' + 
        camera.position.y.toFixed(2) + ', ' + 
        camera.position.z.toFixed(2) + ')');
    
    scene.add(loadedModel);
    document.getElementById('model-loading').style.display = 'none';
    
    // 查找并设置 Fan 对象
    findAndSetupFans();
    
    // 加载预设爆炸位置
    loadExplosionPositions();
    
    modelLoadedSuccessfully = true;
    
    logToScreen('🎉 模型加载完成！所有系统就绪');
}

// ==================== UI 控制 ====================

function setupControls() {
    const rotationSpeedEl = document.getElementById('rotation-speed');
    if (rotationSpeedEl) {
        rotationSpeedEl.addEventListener('input', function (e) {
            rotationSpeed = parseFloat(e.target.value);
            document.getElementById('rotation-speed-value').textContent = rotationSpeed.toFixed(1);
        });
    }

    const toggleRotationEl = document.getElementById('toggle-rotation');
    if (toggleRotationEl) {
        toggleRotationEl.addEventListener('click', function () {
            rotationEnabled = !rotationEnabled;
            this.classList.toggle('active', rotationEnabled);
            
            // 更新按钮文本
            const textNodes = Array.from(this.childNodes).filter(node => node.nodeType === 3 && node.textContent.trim());
            if (textNodes.length > 0) {
                textNodes[textNodes.length - 1].textContent = rotationEnabled ? ' 启动' : ' 暂停';
            }
        });
    }

    // 爆炸视图逻辑 (带动画)
    const explodeBtn = document.getElementById('explode-btn');
    if (explodeBtn) {
        explodeBtn.addEventListener('click', function() {
            if (!loadedModel) return;
            
            isExploding = !isExploding;
            this.classList.toggle('active', isExploding);
            
            // 更新按钮文本
            const textNodes = Array.from(this.childNodes).filter(node => node.nodeType === 3 && node.textContent.trim());
            if (textNodes.length > 0) {
                textNodes[textNodes.length - 1].textContent = isExploding ? ' 还原' : ' 爆炸视图';
            }

            if (isExploding) {
                // 开始爆炸：如果还没有准备爆炸数据，则准备
                if (targetPositions.size === 0) {
                    if (presetExplosionPositions) {
                        prepareExplosionWithPresets();
                    } else {
                        prepareExplosion();
                    }
                }
                // 切换视角
                moveCameraTo({x: 14.22, y: 36.25, z: -13.69}, {x: 7.01, y: 35.91, z: 4.96});
            } else {
                // 还原视角
                moveCameraTo({x: 48.35, y: 53.08, z: 16.44}, {x: 3.98, y: 31.31, z: 1.27});
            }
        });
    }

    // 全息模式逻辑 (带动画)
    const hologramBtn = document.getElementById('hologram-btn');
    if (hologramBtn) {
        hologramBtn.addEventListener('click', function() {
            if (!loadedModel) return;
            
            isHologram = !isHologram;
            this.classList.toggle('active', isHologram);

            if (isHologram) {
                prepareHologram();
            } else {
                stopHologram();
            }
        });
    }

    // 详解模式
    const detailBtn = document.getElementById('detail-btn');
    if (detailBtn) {
        detailBtn.addEventListener('click', function() {
            if (!loadedModel) return;
            
            const isActive = this.classList.toggle('active');
            
            if (isActive) {
                logToScreen('进入详解模式: 隐藏外壳，显示核心部件');
                let count = 0;
                loadedModel.traverse(function(child) {
                    if (child.isMesh) {
                        if (count % 3 === 0) child.visible = false;
                        count++;
                    }
                });
                moveCameraTo({x: 13.31, y: 41.19, z: 16.34}, {x: 2.89, y: 34.20, z: 0.76});
            } else {
                logToScreen('退出详解模式');
                loadedModel.traverse(function(child) {
                    if (child.isMesh) child.visible = true;
                });
                moveCameraTo({x: 48.35, y: 53.08, z: 16.44}, {x: 3.98, y: 31.31, z: 1.27});
            }
        });
    }
}

// ==================== Fan 对象查找和设置 ====================

function findAndSetupFans() {
    logToScreen('🔍 开始查找 Fan 对象...');
    
    const fanObjects = [];
    loadedModel.traverse(function (child) {
        if (child.isMesh && child.name.toLowerCase().includes('fan')) {
            fanObjects.push({ name: child.name, object: child });
        }
    });
    
    fanObjects.sort((a, b) => a.name.localeCompare(b.name));
    logToScreen(`📋 找到 ${fanObjects.length} 个 Fan 对象`);
    
    // 显示所有找到的 Fan 对象名称
    if (fanObjects.length > 0) {
        const names = fanObjects.map(f => f.name).join(', ');
        logToScreen(`Fan 对象列表: ${names}`);
    } else {
        logToScreen('⚠️ 警告：未找到任何 Fan 对象！', true);
        return;
    }
    
    // 精确匹配各个 fan 对象
    let matchCount = 0;
    fanObjects.forEach((item) => {
        const name = item.name.toLowerCase();
        
        if (name === 'fan0') { fan0 = item.object; matchCount++; }
        else if (name === 'fan01') { fan01 = item.object; matchCount++; }
        else if (name === 'fan02') { fan02 = item.object; matchCount++; }
        else if (name === 'fan03') { fan03 = item.object; matchCount++; }
        else if (name === 'fan04') { fan04 = item.object; matchCount++; }
        else if (name === 'fan07') { fan07 = item.object; matchCount++; }
        else if (name === 'fan08') { fan08 = item.object; matchCount++; }
        else if (name === 'fan1') { fan1 = item.object; matchCount++; }
        else if (name === 'fan2') { fan2 = item.object; matchCount++; }
        else if (name === 'fan3') { fan3 = item.object; matchCount++; }
        else if (name === 'fan11') { fan11 = item.object; matchCount++; }
        else if (name === 'fan22') { fan22 = item.object; matchCount++; }
        else if (name === 'fan33') { fan33 = item.object; matchCount++; }
        else if (name === 'fan111') { fan111 = item.object; matchCount++; }
        else if (name === 'fan222') { fan222 = item.object; matchCount++; }
        else if (name === 'fan333') { fan333 = item.object; matchCount++; }
        else if (name === 'fan1111') { fan1111 = item.object; matchCount++; }
        else if (name === 'fan2222') { fan2222 = item.object; matchCount++; }
        else if (name === 'fan3333') { fan3333 = item.object; matchCount++; }
        else if (name === 'fan11111') { fan11111 = item.object; matchCount++; }
        else if (name === 'fan22222') { fan22222 = item.object; matchCount++; }
        else if (name === 'fan33333') { fan33333 = item.object; matchCount++; }
        else if (name === 'fan111111') { fan111111 = item.object; matchCount++; }
        else if (name === 'fan222222') { fan222222 = item.object; matchCount++; }
        else if (name === 'fan333333') { fan333333 = item.object; matchCount++; }
    });
    
    logToScreen(`✅ 成功匹配 ${matchCount} 个命名 Fan 对象`);
    
    // 显示关键对象状态
    logToScreen(`关键对象状态: fan0=${!!fan0}, fan1=${!!fan1}, fan2=${!!fan2}, fan3=${!!fan3}`);
    
    // 设置公转组
    if (fan0 && (fan1 || fan2 || fan3)) {
        setupFansOrbitGroup();
    } else if (!fan0) {
        logToScreen('⚠️ 未找到 fan0，无法设置公转', true);
    } else {
        logToScreen('⚠️ 未找到 fan1/fan2/fan3，无法设置公转', true);
    }
    
    logToScreen('✅ Fan 对象查找完成');
}

// 加载预设的爆炸位置数据
function loadExplosionPositions() {
    logToScreen('📂 加载预设爆炸位置 (内联数据)...');
    
    // 直接使用内联数据，避免文件加载问题
    presetExplosionPositions = {
        "fan0": {
            "local": { "x": 485.0732727050781, "y": -12.296142578125, "z": 0.00013528019189834595 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan01": {
            "local": { "x": 382.5234680175781, "y": -14.2393798828125, "z": 0.04207193851470947 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan02": {
            "local": { "x": 257.5452651977539, "y": 256.3367919921875, "z": -6.885807037353516 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan03": {
            "local": { "x": 221.68020629882812, "y": 256.3677978515625, "z": -6.882282257080078 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan04": {
            "local": { "x": 154.35919952392578, "y": 256.3397216796875, "z": -6.885313034057617 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan07": {
            "local": { "x": 146.56466674804688, "y": 256.4290771484375, "z": -6.896273612976074 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan08": {
            "local": { "x": 141.8042449951172, "y": 256.48388671875, "z": -6.899169921875 },
            "rotation": { "x": 85.97149662978889, "y": 0, "z": 0 }
        },
        "fan1": {
            "local": { "x": 335.72228240966797, "y": 338.6599946267967, "z": 1.1267248157491698 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan2": {
            "local": { "x": 336.4061050415039, "y": -165.81620166226594, "z": 285.6946793560019 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan3": {
            "local": { "x": 333.43309020996094, "y": -165.55301806851594, "z": -284.5811995502482 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan11": {
            "local": { "x": 244.1099853515625, "y": 22.595175290859117, "z": 0.04072961845302636 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan22": {
            "local": { "x": 244.66849517822266, "y": -11.422280763828383, "z": 19.46200571098233 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan33": {
            "local": { "x": 244.47325897216797, "y": -12.900796388828383, "z": -20.648149394608502 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan111": {
            "local": { "x": 174.23855590820312, "y": 19.413656736171617, "z": 0.04084024467372949 },
            "rotation": { "x": 1.5707966297411762, "y": 0, "z": 0 }
        },
        "fan222": {
            "local": { "x": 174.78827667236328, "y": -9.120034670078383, "z": 16.791725254439356 },
            "rotation": { "x": -2.6179938104555127, "y": 0, "z": 0 }
        },
        "fan333": {
            "local": { "x": 174.51366424560547, "y": -8.784219240390883, "z": -16.833274745560647 },
            "rotation": { "x": -0.5235988197441159, "y": 0, "z": 0 }
        },
        "fan1111": {
            "local": { "x": 209.10431671142578, "y": 20.646200681484117, "z": -0.00004997215366309149 },
            "rotation": { "x": 1.5707966297411762, "y": 0, "z": 0 }
        },
        "fan2222": {
            "local": { "x": 209.78363037109375, "y": -10.187051271640883, "z": 17.359392261885645 },
            "rotation": { "x": -2.6179938104555127, "y": 0, "z": 0 }
        },
        "fan3333": {
            "local": { "x": 209.5290756225586, "y": -10.516274904453383, "z": -17.828943156815534 },
            "rotation": { "x": -0.5235988197441159, "y": 0, "z": 0 }
        },
        "fan11111": {
            "local": { "x": 79.42653656005858, "y": 18.038290525234117, "z": 0.1982069972982412 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan22222": {
            "local": { "x": 80.34922790527342, "y": -8.141030763828383, "z": 15.819045162581448 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan33333": {
            "local": { "x": 79.87806701660155, "y": -8.595986818515883, "z": -15.846313380814554 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan111111": {
            "local": { "x": 99.40213775634764, "y": 9.970663572109117, "z": 0.0975752834310537 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan222222": {
            "local": { "x": 100.26315307617186, "y": -4.1749663107033825, "z": 8.66511354484463 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        },
        "fan333333": {
            "local": { "x": 100.03820800781249, "y": -4.2341704122658825, "z": -8.68837633094883 },
            "rotation": { "x": 1.5707966297411757, "y": 0, "z": 0 }
        }
    };
    
    logToScreen(`✅ 预设爆炸位置加载成功 (内联)，共 ${Object.keys(presetExplosionPositions).length} 个对象`);
    
    // 立即准备爆炸数据（使用预设位置）
    prepareExplosionWithPresets();
}

// 使用预设位置准备爆炸数据
function prepareExplosionWithPresets() {
    if (!presetExplosionPositions) {
        logToScreen('⚠️ 预设位置未加载，使用默认爆炸算法');
        prepareExplosion();
        return;
    }
    
    logToScreen('🎯 使用预设位置准备爆炸数据...');
    
    // 获取所有 Fan 对象
    const allFans = [
        { obj: fan0, name: 'fan0' },
        { obj: fan01, name: 'fan01' },
        { obj: fan02, name: 'fan02' },
        { obj: fan03, name: 'fan03' },
        { obj: fan04, name: 'fan04' },
        { obj: fan07, name: 'fan07' },
        { obj: fan08, name: 'fan08' },
        { obj: fan1, name: 'fan1' },
        { obj: fan2, name: 'fan2' },
        { obj: fan3, name: 'fan3' },
        { obj: fan11, name: 'fan11' },
        { obj: fan22, name: 'fan22' },
        { obj: fan33, name: 'fan33' },
        { obj: fan111, name: 'fan111' },
        { obj: fan222, name: 'fan222' },
        { obj: fan333, name: 'fan333' },
        { obj: fan1111, name: 'fan1111' },
        { obj: fan2222, name: 'fan2222' },
        { obj: fan3333, name: 'fan3333' },
        { obj: fan11111, name: 'fan11111' },
        { obj: fan22222, name: 'fan22222' },
        { obj: fan33333, name: 'fan33333' },
        { obj: fan111111, name: 'fan111111' },
        { obj: fan222222, name: 'fan222222' },
        { obj: fan333333, name: 'fan333333' }
    ];
    
    let presetCount = 0;
    let defaultCount = 0;
    
    allFans.forEach(item => {
        if (item.obj) {
            const fanName = item.name.toLowerCase();
            
            // 保存原始位置
            if (!originalPositions.has(item.obj.uuid)) {
                originalPositions.set(item.obj.uuid, item.obj.position.clone());
            }
            
            // 从预设位置中获取目标位置
            if (presetExplosionPositions[fanName]) {
                const targetPos = presetExplosionPositions[fanName].local;
                targetPositions.set(item.obj.uuid, new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z));
                presetCount++;
            } else {
                // 如果没有预设位置，使用默认爆炸方向
                const worldPos = item.obj.getWorldPosition(new THREE.Vector3());
                const explosionCenter = fan0 ? fan0.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 0, 0);
                const direction = worldPos.clone().sub(explosionCenter).normalize();
                
                if (direction.length() < 0.001) {
                    direction.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
                }
                
                const offset = direction.multiplyScalar(15);
                const originalPos = originalPositions.get(item.obj.uuid);
                targetPositions.set(item.obj.uuid, originalPos.clone().add(offset));
                defaultCount++;
            }
        }
    });
    
    logToScreen(`✅ 爆炸数据准备完成: ${presetCount} 个预设位置, ${defaultCount} 个默认位置`);
}

// 设置扇叶公转组（fan1, fan2, fan3 等绕 fan0 公转）
// 使用 attach() 方法保持对象在世界空间的位置不变
function setupFansOrbitGroup() {
    if (!fan0) {
        logToScreen('⚠️ 未找到 fan0，跳过公转组设置');
        return;
    }
    
    logToScreen('开始设置扇叶公转组...');
    
    // 创建一个组用于公转
    fansGroup = new THREE.Group();
    
    // 将公转组添加到 fan0 的父级（与 fan0 同级）
    fan0.parent.add(fansGroup);
    
    // 公转组位置设置为 fan0 的位置（作为公转中心）
    fansGroup.position.copy(fan0.position);
    
    logToScreen(`公转组位置: (${fansGroup.position.x.toFixed(2)}, ${fansGroup.position.y.toFixed(2)}, ${fansGroup.position.z.toFixed(2)})`);
    
    // 将扇叶添加到公转组
    const fansList = [fan1, fan2, fan3, fan11, fan22, fan33, 
                      fan111, fan222, fan333, fan1111, fan2222, fan3333,
                      fan11111, fan22222, fan33333, fan111111, fan222222, fan333333];
    
    let attachedCount = 0;
    fansList.forEach(fan => {
        if (fan) {
            // 使用 attach() 而不是 remove() + add()
            // attach() 会自动处理坐标转换，保持对象在世界空间的位置
            const beforePos = new THREE.Vector3();
            fan.getWorldPosition(beforePos);
            
            fansGroup.attach(fan);
            
            const afterPos = new THREE.Vector3();
            fan.getWorldPosition(afterPos);
            
            // 验证位置是否保持不变
            const distance = beforePos.distanceTo(afterPos);
            if (distance > 0.01) {
                logToScreen(`⚠️ ${fan.name} 位置偏移: ${distance.toFixed(4)}`, true);
            }
            
            attachedCount++;
        }
    });
    
    fansGroup.userData.basePosition = fansGroup.position.clone();
    
    logToScreen(`✅ 扇叶公转组已设置，共 ${attachedCount} 个对象`);
    logToScreen(`公转组子对象数量: ${fansGroup.children.length}`);
}

// ====================

// 准备爆炸数据
function prepareExplosion() {
    if (targetPositions.size > 0) return; // 已经计算过

    const box = new THREE.Box3().setFromObject(loadedModel);
    const center = box.getCenter(new THREE.Vector3());

    loadedModel.traverse(function(child) {
        if (child.isMesh) {
            // 保存原始位置
            if (!originalPositions.has(child.uuid)) {
                originalPositions.set(child.uuid, child.position.clone());
            }

            const originalPos = child.position.clone();
            
            // 计算目标位置：沿中心向外
            const worldPos = new THREE.Vector3();
            child.getWorldPosition(worldPos);
            
            const direction = worldPos.sub(center).normalize();
            if (direction.lengthSq() < 0.001) direction.set(Math.random()-0.5, 1, Math.random()-0.5).normalize();
            
            // 移动距离 15 单位
            const targetPos = originalPos.clone().add(direction.multiplyScalar(15));
            targetPositions.set(child.uuid, targetPos);
        }
    });
}

// 准备全息数据（参考 index.html 实现）
// 优化：使用共享材质减少内存占用
let sharedHologramMaterial = null;

function prepareHologram() {
    hologramProgress = 0;
    
    // 创建共享的全息材质（只创建一次）
    if (!sharedHologramMaterial) {
        sharedHologramMaterial = new THREE.MeshStandardMaterial({
            color: 0x4d9fff,      // 蓝色
            emissive: 0x4d9fff,   // 蓝色发光
            emissiveIntensity: 0,  // 从0开始
            wireframe: true,
            transparent: true,
            opacity: 0,  // 从0开始
            metalness: 0.6,
            roughness: 0.7
        });
    }
    
    loadedModel.traverse(function(child) {
        if (child.isMesh) {
            // 保存原始材质
            if (!originalMaterials.has(child.uuid)) {
                originalMaterials.set(child.uuid, child.material);
            }
            
            // 应用共享材质
            child.material = sharedHologramMaterial;
        }
    });
}

function stopHologram() {
    hologramProgress = 0;
    
    loadedModel.traverse(function(child) {
        if (child.isMesh && originalMaterials.has(child.uuid)) {
            child.material = originalMaterials.get(child.uuid);
        }
    });
}

// 平滑移动相机
function moveCameraTo(pos, target) {
    if (camera && pos) camera.position.set(pos.x, pos.y, pos.z);
    if (controls && target) controls.target.set(target.x, target.y, target.z);
    if (controls) controls.update();
}

// ==================== 窗口和动画循环 ====================

function onWindowResize() {
    const container = document.getElementById('model-container');
    if (camera && renderer && container) {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    
    controls.update();

    // 1. 旋转动画（参考 index.html 实现）
    if (rotationEnabled && !isExploding) {
        // Fan0 等绕自己的原点自转
        const fanList = [fan0, fan01, fan02, fan03, fan04, fan07, fan08];
        fanList.forEach(fan => {
            if (fan) {
                fan.rotation.x += rotationSpeed * delta;
            }
        });
        
        // 扇叶公转
        if (fansGroup) {
            fansGroup.rotation.x += rotationSpeed * delta;
        }
    }

    // 2. 爆炸动画 (插值)
    const prevProgress = explosionProgress; // 记录上一帧的进度
    
    if (isExploding) {
        explosionProgress += delta * explosionSpeed;
        if (explosionProgress > 1) explosionProgress = 1;
    } else {
        explosionProgress -= delta * explosionSpeed;
        if (explosionProgress < 0) explosionProgress = 0;
    }

    // 决定是否需要更新位置：
    // 1. 正在爆炸中
    // 2. 进度大于0（还没完全复位）
    // 3. 刚完成复位（上一帧 > 0，当前帧 = 0），需要执行最后一次归零
    const shouldUpdate = isExploding || explosionProgress > 0 || (prevProgress > 0 && explosionProgress === 0);

    // 应用爆炸位移
    if (loadedModel && shouldUpdate) {
        const easeProgress = 1 - Math.pow(1 - explosionProgress, 3); // ease-out cubic
        
        loadedModel.traverse(function(child) {
            if (child.isMesh && originalPositions.has(child.uuid) && targetPositions.has(child.uuid)) {
                const start = originalPositions.get(child.uuid);
                const end = targetPositions.get(child.uuid);
                // 插值
                child.position.lerpVectors(start, end, easeProgress);
            }
        });
    }

    // 3. 全息扫描动画（参考 index.html 实现）
    if (isHologram) {
        hologramProgress += delta * hologramSpeed;
        if (hologramProgress > 1) hologramProgress = 1;
        
        const easeProgress = hologramProgress < 0.5 
            ? 2 * hologramProgress * hologramProgress 
            : 1 - Math.pow(-2 * hologramProgress + 2, 2) / 2;

        // 固定蓝色
        const blueHue = 0.58;
        const globalTime = Date.now() * 0.003;
        
        // 更新共享材质（只需更新一次）
        if (sharedHologramMaterial) {
            // 渐变透明度（0 → 0.3）
            sharedHologramMaterial.opacity = easeProgress * 0.3;
            
            // 渐变发光强度 + 脉动效果
            const pulse = Math.sin(globalTime) * 0.06;
            sharedHologramMaterial.emissiveIntensity = easeProgress * 0.24 + pulse;
            
            // 固定蓝色
            sharedHologramMaterial.color.setHSL(blueHue, 0.7, 0.4);
            sharedHologramMaterial.emissive.setHSL(blueHue, 0.7, 0.3);
        }
    }

    renderer.render(scene, camera);
}

// ==================== 数据更新 ====================

// DAYU800 数据接口配置 - 使用 config.js 中的统一配置
// SENSOR_API 已在 config.js 中定义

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
        // API不可用时保持当前显示，不做任何更新
        // 如需模拟数据可取消下行注释
        // updateHUDWithSimulatedData();
        return null;
    }
}

// 更新HUD显示（真实数据）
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
    
    // 桨距角
    const bladeAngleEl = document.getElementById('bladeAngle');
    if (bladeAngleEl) {
        const angle = params.blade_angle;
        bladeAngleEl.textContent = angle?.toFixed(1) || '--';
    }
    
    // 油位
    const oilLevelEl = document.getElementById('oilLevel');
    if (oilLevelEl) {
        const oil = params.oil_level;
        oilLevelEl.textContent = oil?.toFixed(1) || '--.-';
        // 根据油位设置颜色
        if (oil >= 60) oilLevelEl.style.color = 'var(--status-ok)';
        else if (oil >= 30) oilLevelEl.style.color = 'var(--status-warn)';
        else oilLevelEl.style.color = 'var(--status-err)';
    }
}

// 模拟数据（API不可用时使用）
function updateHUDWithSimulatedData() {
    const windSpeedEl = document.getElementById('windSpeed');
    if (windSpeedEl) windSpeedEl.textContent = (8 + Math.random() * 6).toFixed(1);
    
    const rpmEl = document.getElementById('rpm');
    if (rpmEl) rpmEl.textContent = Math.floor(1700 + Math.random() * 200);
    
    const humidityEl = document.getElementById('humidity');
    if (humidityEl) humidityEl.textContent = (55 + Math.random() * 20).toFixed(1);
    
    const activePowerEl = document.getElementById('activePower');
    if (activePowerEl) activePowerEl.textContent = Math.floor(1800 + Math.random() * 200);
    
    const bladeAngleEl = document.getElementById('bladeAngle');
    if (bladeAngleEl) bladeAngleEl.textContent = (5 + Math.random() * 10).toFixed(1);
    
    const oilLevelEl = document.getElementById('oilLevel');
    if (oilLevelEl) {
        oilLevelEl.textContent = (75 + Math.random() * 15).toFixed(1);
        oilLevelEl.style.color = 'var(--status-ok)';
    }
}

// 启动数据轮询
fetchSensorData(); // 立即获取一次
setInterval(fetchSensorData, SENSOR_API.interval);
