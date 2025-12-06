// 风机内部模型加载脚本
let scene, camera, renderer, controls, loadedModel = null;
let needsRender = true;

// 爆炸数据 (nb.json)
const EXPLOSION_DATA = {
  "exportTime": "2025-11-24T12:38:51.098Z",
  "modelFile": "nb.glb",
  "objects": [
    { "name": "byq", "type": "Group", "currentPosition": { "x": -19.18, "y": 253.1, "z": -7.46 }, "originalPosition": { "x": -64.18, "y": 253.1, "z": -7.46 } },
    { "name": "d1", "type": "Group", "currentPosition": { "x": -73.9, "y": 290.08, "z": -39.89 }, "originalPosition": { "x": -108.9, "y": 290.08, "z": -39.89 } },
    { "name": "d2", "type": "Group", "currentPosition": { "x": -73.9, "y": 290.06, "z": 12.98 }, "originalPosition": { "x": -108.9, "y": 290.06, "z": 12.98 } },
    { "name": "db", "type": "Mesh", "currentPosition": { "x": -58.46, "y": 277.24, "z": -5.37 }, "originalPosition": { "x": -58.46, "y": 232.24, "z": -5.37 } },
    { "name": "dx", "type": "Group", "currentPosition": { "x": -67.5, "y": 266.15, "z": -28.57 }, "originalPosition": { "x": -87.5, "y": 266.15, "z": -28.57 } },
    { "name": "fdj", "type": "Group", "currentPosition": { "x": 23.65, "y": 256.38, "z": -6.88 }, "originalPosition": { "x": -41.35, "y": 256.38, "z": -6.88 } },
    { "name": "fs", "type": "Group", "currentPosition": { "x": -107.53, "y": 292.23, "z": 4.36 }, "originalPosition": { "x": -107.53, "y": 292.23, "z": 4.36 } },
    { "name": "h1", "type": "Group", "currentPosition": { "x": 76.7, "y": 229.65, "z": -6.9 }, "originalPosition": { "x": 11.7, "y": 234.65, "z": -6.9 } },
    { "name": "h2", "type": "Mesh", "currentPosition": { "x": 171.39, "y": 229.53, "z": -6.9 }, "originalPosition": { "x": 11.39, "y": 224.53, "z": -6.9 } },
    { "name": "h4", "type": "Mesh", "currentPosition": { "x": 106.66, "y": 229.67, "z": -6.79 }, "originalPosition": { "x": 11.66, "y": 224.67, "z": -6.79 } },
    { "name": "q5", "type": "Group", "currentPosition": { "x": -58.46, "y": 196.88, "z": -5.37 }, "originalPosition": { "x": -58.46, "y": 231.88, "z": -5.37 } },
    { "name": "z1", "type": "Mesh", "currentPosition": { "x": 105.07, "y": 256.43, "z": -6.9 }, "originalPosition": { "x": 55.07, "y": 256.43, "z": -6.9 } },
    { "name": "z2", "type": "Mesh", "currentPosition": { "x": 108.11, "y": 271.48, "z": -6.9 }, "originalPosition": { "x": 48.11, "y": 256.48, "z": -6.9 } },
    { "name": "z3", "type": "Mesh", "currentPosition": { "x": 152.92, "y": 280.63, "z": -6.9 }, "originalPosition": { "x": 12.92, "y": 255.63, "z": -6.9 } },
    { "name": "z4", "type": "Mesh", "currentPosition": { "x": 162.51, "y": 255.49, "z": -6.88 }, "originalPosition": { "x": 22.51, "y": 255.49, "z": -6.88 } },
    { "name": "z6", "type": "Mesh", "currentPosition": { "x": 171.85, "y": 316.41, "z": -6.88 }, "originalPosition": { "x": -43.15, "y": 256.41, "z": -6.88 } },
    { "name": "q2", "type": "Mesh", "currentPosition": { "x": 140.36, "y": -75.37, "z": 1.28 }, "originalPosition": { "x": -19.64, "y": -40.37, "z": 1.28 } },
    { "name": "q4", "type": "Group", "currentPosition": { "x": -211.55, "y": -16.13, "z": 17.49 }, "originalPosition": { "x": -31.55, "y": -16.13, "z": 17.49 } },
    { "name": "q1", "type": "Group", "currentPosition": { "x": 210.82, "y": 651.32, "z": 2.46 }, "originalPosition": { "x": 50.82, "y": 651.32, "z": 2.46 } },
    { "name": "wy", "type": "Group", "currentPosition": { "x": -8.14, "y": 35.29, "z": 0.01 }, "originalPosition": { "x": -3.14, "y": 35.29, "z": 0.01 } }
  ]
};

let isExploding = false;
let explosionProgress = 0;
let explosionSpeed = 0.5; // 动画速度

// 全息效果变量
let isScanning = false;
let scanProgress = 0;
const scanSpeed = 0.5;
const originalMaterials = new Map();
const hologramMaterials = new Map();

function init() {
    const container = document.getElementById('model-container');
    if (!container) return;

    scene = new THREE.Scene();
    scene.background = null;
    // scene.fog = new THREE.Fog(0xffffff, 100, 500); // 移除雾效以匹配设计

    camera = new THREE.PerspectiveCamera(70, container.clientWidth / container.clientHeight, 0.1, 100000); // FOV=40
    camera.position.set(35.88, 400, 300); // 初始位置

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // 添加色调映射
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(-89.30, -187.39, 369.67); // 初始目标点
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 0.1;
    controls.maxDistance = 2000;
    controls.addEventListener('change', () => { needsRender = true; });

    setupLights();
    loadModel();

    window.addEventListener('resize', onWindowResize);
    setupControls();
    animate();
}

function setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.0);
    mainLight.position.set(50, 100, 50);
    mainLight.castShadow = true;
    scene.add(mainLight);
    
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight.position.set(-50, 50, -50);
    scene.add(fillLight);

    // 蓝色轮廓光
    const rimLight = new THREE.DirectionalLight(0x4a90e2, 0.3);
    rimLight.position.set(0, 50, -100);
    scene.add(rimLight);
}

function loadModel() {
    const loadingText = document.getElementById('model-loading-text');
    const loadingProgress = document.getElementById('model-loading-progress');
    // 使用 config.js 中的统一配置
    const MODEL_URL = API_CONFIG.MODEL_SERVER.getModelUrl('internal');
    
    console.log('🚀 开始加载模型: nb.glb (从配置加载)');

    const GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;
    const DRACOLoader = THREE.DRACOLoader || window.DRACOLoader;

    const loader = new GLTFLoader();
    try {
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
        loader.setDRACOLoader(dracoLoader);
        console.log('✅ DracoLoader 配置成功');
    } catch (e) {
        console.error('❌ DracoLoader 配置失败:', e);
    }

    // 模型加载成功回调
    function onModelLoaded(gltf) {
        console.log('✅ 模型加载完成！');
        loadedModel = gltf.scene;
        
        // 应用界面设计中的预设配置 (来自设计稿 model_internal.html)
        const preset = {
            model: {
                scale: { x: 30.00, y: 30.00, z: 30.00 },
                position: { x: 20.00, y: -1000.00, z: 0.00 }
            },
            camera: {
                position: { x: 35.88, y: 94.53, z: -125.62 },
                target: { x: -89.30, y: -187.39, z: 369.67 }
            }
        };

        console.log('🎥 应用预设配置:', preset);

        // 设置模型缩放和位置
        loadedModel.scale.set(preset.model.scale.x, preset.model.scale.y, preset.model.scale.z);
        loadedModel.position.set(preset.model.position.x, preset.model.position.y, preset.model.position.z);
        
        // 设置相机视角
        camera.position.set(preset.camera.position.x, preset.camera.position.y, preset.camera.position.z);
        controls.target.set(preset.camera.target.x, preset.camera.target.y, preset.camera.target.z);
        camera.lookAt(controls.target);
        controls.update();
        
        loadedModel.traverse(function (child) {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                
                // 保存原始材质
                if (Array.isArray(child.material)) {
                    originalMaterials.set(child, child.material[0]);
                } else {
                    originalMaterials.set(child, child.material);
                }
                
                if (child.material) {
                    if(Array.isArray(child.material)) {
                        child.material.forEach(m => {
                            m.transparent = false;
                            m.opacity = 1.0;
                            m.depthWrite = true;
                        });
                    } else {
                        child.material.transparent = false;
                        child.material.opacity = 1.0;
                        child.material.depthWrite = true;
                    }
                }
            }
        });

        scene.add(loadedModel);
        document.getElementById('model-loading').style.display = 'none';
        needsRender = true;
    }

    // 进度回调
    function onProgress(xhr) {
        if (xhr.fromCache) {
            if(loadingText) loadingText.textContent = '从缓存加载...';
            if(loadingProgress) loadingProgress.style.width = '100%';
        } else if (xhr.lengthComputable) {
            const percent = (xhr.loaded / xhr.total * 100).toFixed(0);
            if(loadingText) loadingText.textContent = percent + '%';
            if(loadingProgress) loadingProgress.style.width = percent + '%';
        }
    }

    // 错误回调
    function onError(error) {
        console.error('❌ 加载错误:', error);
        if(loadingText) loadingText.innerHTML = '加载失败！<br>请检查网络';
    }

    // 使用缓存系统加载（如果可用）
    if (typeof loadModelWithCache === 'function') {
        loadModelWithCache(MODEL_URL, loader, onModelLoaded, onProgress, onError);
    } else {
        // 降级：直接加载
        loader.load(MODEL_URL, onModelLoaded, onProgress, onError);
    }
}

function onWindowResize() {
    const container = document.getElementById('model-container');
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    needsRender = true;
}

function setupControls() {
    const explodeBtn = document.getElementById('explode-btn');
    if (explodeBtn) {
        explodeBtn.addEventListener('click', toggleExplosion);
    }

    const hologramBtn = document.getElementById('hologram-btn');
    if (hologramBtn) {
        hologramBtn.addEventListener('click', toggleHologram);
    }
    
    const resetBtn = document.getElementById('view-position-btn'); // 或者是 reset-btn，看HTML结构
    if (resetBtn) {
        // resetBtn.addEventListener('click', resetCamera); 暂时用 View 按钮
    }
}

function toggleExplosion() {
    if (!loadedModel) return;
    
    const btn = document.getElementById('explode-btn');
    
    // 如果当前已经爆炸完成或者正在爆炸，则重置
    if (isExploding || explosionProgress > 0) {
        isExploding = false;
        
        if (explosionProgress >= 1.0) {
           // 已经完全展开，现在重置
           explosionProgress = 0;
           // 恢复图标和文字
           btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg> 爆炸';
           btn.style.color = 'var(--status-err)';
           
           // 立即恢复位置
           resetPositions();
        } else {
            // 强制完成
            explosionProgress = 1.0;
            isExploding = false;
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> 重置';
            btn.style.color = 'var(--status-warn)';
        }
    } else {
        // 开始爆炸
        isExploding = true;
        explosionProgress = 0;
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> 重置';
        btn.style.color = 'var(--status-warn)';
        
        // 切换到爆炸视角
        camera.position.set(-19.77, 121.66, -266.43);
        controls.target.set(-27.43, -98.48, 401.32);
        camera.lookAt(controls.target);
        controls.update();
    }
}

function resetPositions() {
     EXPLOSION_DATA.objects.forEach(objData => {
        loadedModel.traverse(function(child) {
            if (child.name === objData.name) {
                if (objData.originalPosition) {
                    child.position.set(
                        objData.originalPosition.x,
                        objData.originalPosition.y,
                        objData.originalPosition.z
                    );
                }
            }
        });
    });
}

function updateExplosionAnimation(deltaTime) {
    if (!isExploding) return;
    
    // 动画持续时间 2秒
    const duration = 2.0;
    explosionProgress += deltaTime / duration;
    
    if (explosionProgress >= 1.0) {
        explosionProgress = 1.0;
        isExploding = false; // 动画结束
    }
    
    // 缓动函数 (easeOutCubic)
    const easeProgress = 1 - Math.pow(1 - explosionProgress, 3);
    
    EXPLOSION_DATA.objects.forEach(objData => {
        loadedModel.traverse(function(child) {
            if (child.name === objData.name) {
                const orig = objData.originalPosition;
                const curr = objData.currentPosition;
                
                if (orig && curr) {
                    child.position.set(
                        orig.x + (curr.x - orig.x) * easeProgress,
                        orig.y + (curr.y - orig.y) * easeProgress,
                        orig.z + (curr.z - orig.z) * easeProgress
                    );
                }
            }
        });
    });
}

function toggleHologram() {
    if (!loadedModel) return;
    
    const btn = document.getElementById('hologram-btn');
    
    if (isScanning) {
        stopHologramScan();
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> 全息';
        btn.style.color = ''; // 恢复默认颜色
    } else {
        startHologramScan();
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> 关闭';
        btn.style.color = 'var(--brand-primary)';
    }
}

function startHologramScan() {
    if (isScanning) return;
    
    loadedModel.traverse((child) => {
        if (child.isMesh) {
            const hologramMat = new THREE.MeshStandardMaterial({
                color: 0x4d9fff,
                emissive: 0x4d9fff,
                emissiveIntensity: 0,
                wireframe: true,
                transparent: true,
                opacity: 0,
                metalness: 0.6,
                roughness: 0.7
            });
            hologramMaterials.set(child, hologramMat);
            child.material = hologramMat;
        }
    });
    
    isScanning = true;
    scanProgress = 0;
}

function stopHologramScan() {
    if (!isScanning) return;
    
    isScanning = false;
    scanProgress = 0;
    
    originalMaterials.forEach((originalMat, mesh) => {
        if (mesh && mesh.isMesh) {
            mesh.material = originalMat;
        }
    });
    
    hologramMaterials.clear();
}

function updateHologramScan(deltaTime) {
    if (!isScanning) return;
    
    scanProgress += scanSpeed * deltaTime;
    if (scanProgress > 1.0) scanProgress = 1.0;
    
    // 缓动效果
    const easeProgress = scanProgress < 0.5
        ? 2 * scanProgress * scanProgress
        : 1 - Math.pow(-2 * scanProgress + 2, 2) / 2;
    
    const blueHue = 0.58;
    const globalTime = Date.now() * 0.003;
    
    hologramMaterials.forEach((hologramMat, mesh) => {
        if (mesh && mesh.isMesh) {
            hologramMat.opacity = easeProgress * 0.3;
            const meshId = mesh.id || 0;
            const pulse = Math.sin(globalTime + meshId * 0.5) * 0.06;
            hologramMat.emissiveIntensity = easeProgress * 0.24 + pulse;
            hologramMat.color.setHSL(blueHue, 0.7, 0.4);
            hologramMat.emissive.setHSL(blueHue, 0.7, 0.3);
        }
    });
}

let lastTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (controls.enableDamping) {
        controls.update();
    }

    updateExplosionAnimation(deltaTime);
    updateHologramScan(deltaTime);

    renderer.render(scene, camera);
}

window.onload = init;
