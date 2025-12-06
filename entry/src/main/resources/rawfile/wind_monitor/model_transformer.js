// 变电器模型加载脚本
let scene, camera, renderer, controls, loadedModel = null;
let needsRender = true;

// 爆炸数据 (bdq.json)
const EXPLOSION_DATA = {
  "exportTime": "2025-11-24T15:06:11.445Z",
  "modelFile": "bdq.glb",
  "objects": [
    { "name": "baq_z1", "type": "Mesh", "currentPosition": { "x": 322.29, "y": 291.42, "z": -6.88 }, "originalPosition": { "x": 237.29, "y": 256.42, "z": -6.88 } },
    { "name": "bdq_dx", "type": "Group", "currentPosition": { "x": 152.11, "y": 287.35, "z": -6.9 }, "originalPosition": { "x": 197.11, "y": 237.35, "z": -6.9 } },
    { "name": "bdq_dz", "type": "Mesh", "currentPosition": { "x": 128.57, "y": 285.55, "z": -6.89 }, "originalPosition": { "x": 218.57, "y": 240.55, "z": -6.89 } },
    { "name": "bdq_h1", "type": "Mesh", "currentPosition": { "x": 196.36, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 211.36, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h11", "type": "Mesh", "currentPosition": { "x": 126.13, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 211.13, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h12", "type": "Mesh", "currentPosition": { "x": 176.44, "y": 256.36, "z": -6.88 }, "originalPosition": { "x": 211.44, "y": 256.36, "z": -6.88 } },
    { "name": "bdq_h13", "type": "Mesh", "currentPosition": { "x": 115.08, "y": 256.37, "z": -6.89 }, "originalPosition": { "x": 220.08, "y": 256.37, "z": -6.89 } },
    { "name": "bdq_h2", "type": "Mesh", "currentPosition": { "x": 166.27, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 211.27, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h3", "type": "Mesh", "currentPosition": { "x": 136.39, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 211.39, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h4", "type": "Mesh", "currentPosition": { "x": 146.18, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 211.18, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h5", "type": "Mesh", "currentPosition": { "x": 156.06, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 211.06, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h6", "type": "Mesh", "currentPosition": { "x": 196.74, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 221.74, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h7", "type": "Mesh", "currentPosition": { "x": 205.66, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 215.66, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h8", "type": "Mesh", "currentPosition": { "x": 161.91, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 206.91, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_h9", "type": "Mesh", "currentPosition": { "x": 109.75, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 204.75, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q1", "type": "Mesh", "currentPosition": { "x": 248.33, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 238.33, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q10", "type": "Mesh", "currentPosition": { "x": 342.91, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 232.91, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q11", "type": "Mesh", "currentPosition": { "x": 318.21, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 228.21, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q12", "type": "Mesh", "currentPosition": { "x": 258.02, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 228.02, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q13", "type": "Mesh", "currentPosition": { "x": 328.76, "y": 256.37, "z": -6.89 }, "originalPosition": { "x": 218.76, "y": 256.37, "z": -6.89 } },
    { "name": "bdq_q2", "type": "Mesh", "currentPosition": { "x": 267.97, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 227.97, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q3", "type": "Mesh", "currentPosition": { "x": 297.93, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 227.93, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q4", "type": "Mesh", "currentPosition": { "x": 307.99, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 227.99, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q5", "type": "Mesh", "currentPosition": { "x": 288.1, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 228.1, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q6", "type": "Mesh", "currentPosition": { "x": 258.38, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 238.38, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q7", "type": "Mesh", "currentPosition": { "x": 277.37, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 232.37, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q8", "type": "Mesh", "currentPosition": { "x": 228.37, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 223.37, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_q9", "type": "Mesh", "currentPosition": { "x": 321.47, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 221.47, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_wk1", "type": "Group", "currentPosition": { "x": 221.33, "y": 291.37, "z": -6.88 }, "originalPosition": { "x": 221.33, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_wk3", "type": "Mesh", "currentPosition": { "x": 270.77, "y": 291.37, "z": -6.88 }, "originalPosition": { "x": 235.77, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_wk4", "type": "Group", "currentPosition": { "x": 163.47, "y": 291.37, "z": -6.88 }, "originalPosition": { "x": 203.47, "y": 256.37, "z": -6.88 } },
    { "name": "bdq_wk5", "type": "Mesh", "currentPosition": { "x": 249.23, "y": 291.26, "z": -6.88 }, "originalPosition": { "x": 219.23, "y": 256.26, "z": -6.88 } },
    { "name": "bdq_wk6", "type": "Mesh", "currentPosition": { "x": 186.84, "y": 291.37, "z": -6.88 }, "originalPosition": { "x": 221.84, "y": 256.37, "z": -6.88 } },
    { "name": "fan06", "type": "Mesh", "currentPosition": { "x": 51.41, "y": 652.14, "z": 0.03 }, "originalPosition": { "x": 51.41, "y": 652.14, "z": 0.03 } },
    { "name": "bdq_wk2", "type": "Mesh", "currentPosition": { "x": 282.18, "y": 291.55, "z": -6.75 }, "originalPosition": { "x": 227.18, "y": 256.55, "z": -6.75 } },
    { "name": "bdq_h10", "type": "Mesh", "currentPosition": { "x": 145.48, "y": 256.37, "z": -6.88 }, "originalPosition": { "x": 250.48, "y": 256.37, "z": -6.88 } }
  ]
};

let isExploding = false;
let explosionProgress = 0;
let explosionSpeed = 0.5;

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
    // scene.fog = new THREE.Fog(0xffffff, 100, 500); // 移除雾效

    camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 100000);
    camera.position.set(48.35, 53.08, 16.44);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(20000, 20000, 20000);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 0.01;   // 允许缩放到更近（原来0.1）
    controls.maxDistance = 1000;   // 允许拉到更远（原来500）
    // 降低交互速度
    controls.rotateSpeed = 0.05;  // 旋转速度（默认1.0）
    controls.panSpeed = 0.05;     // 平移速度（默认1.0）
    controls.zoomSpeed = 0.5;    // 缩放速度（默认1.0）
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
    const MODEL_URL = API_CONFIG.MODEL_SERVER.getModelUrl('transformer');
    
    console.log('🚀 开始加载模型: bdq.glb (从配置加载)');

    const GLTFLoader = THREE.GLTFLoader || window.GLTFLoader;
    const DRACOLoader = THREE.DRACOLoader || window.DRACOLoader;

    const loader = new GLTFLoader();
    try {
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
        loader.setDRACOLoader(dracoLoader);
    } catch (e) {
        console.error(e);
    }

    function onModelLoaded(gltf) {
        console.log('✅ 模型加载完成！');
        loadedModel = gltf.scene;

        // 应用界面设计中的特定视角
        const preset = {
            model: {
                scale: { x: 30.00, y: 30.00, z: 30.00 },
                position: { x: -158, y: -1000.00, z: 0.00 }
            },
            camera: {
                position: { x: -0.58, y: 71.36, z: -75.26 },
                target: { x: -13.02, y: -163.65, z: 387.63 }
            }
        };

        console.log('🎥 应用预设配置:', preset);

        // 1. 设置模型缩放和位置
        loadedModel.scale.set(preset.model.scale.x, preset.model.scale.y, preset.model.scale.z);
        loadedModel.position.set(preset.model.position.x, preset.model.position.y, preset.model.position.z);

        // 2. 设置相机和控制器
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

    function onError(error) {
        console.error('❌ 加载错误:', error);
        if(loadingText) loadingText.innerHTML = '加载失败！<br>请检查网络';
    }

    // 使用缓存系统加载
    if (typeof loadModelWithCache === 'function') {
        loadModelWithCache(MODEL_URL, loader, onModelLoaded, onProgress, onError);
    } else {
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

function toggleExplosion() {
    if (!loadedModel) return;
    
    const btn = document.getElementById('explode-btn');
    
    if (isExploding || explosionProgress > 0) {
        isExploding = false;
        if (explosionProgress >= 1.0) {
           explosionProgress = 0;
           btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg> 爆炸';
           btn.style.color = 'var(--status-err)';
           resetPositions();
        } else {
            explosionProgress = 1.0;
            isExploding = false;
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> 重置';
            btn.style.color = 'var(--status-warn)';
        }
    } else {
        isExploding = true;
        explosionProgress = 0;
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> 重置';
        btn.style.color = 'var(--status-warn)';
        
        // 变电器专用爆炸视角
        camera.position.set(5.41, 112.22, -126.30);
        controls.target.set(8.03, -148.01, 395.94);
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
    const duration = 2.0;
    explosionProgress += deltaTime / duration;
    if (explosionProgress >= 1.0) {
        explosionProgress = 1.0;
        isExploding = false;
    }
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
        btn.style.color = '';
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

window.onload = init;
