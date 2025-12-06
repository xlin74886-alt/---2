// 风机轴承模型加载脚本
let scene, camera, renderer, controls, loadedModel = null;
let needsRender = true;

// 爆炸数据 (zc.json)
const EXPLOSION_DATA = {
  "exportTime": "2025-11-27T08:07:43.797Z",
  "modelFile": "zc.glb",
  "objects": [
    { "name": "zz1", "type": "Mesh", "currentPosition": { "x": 148.24, "y": 281.34, "z": -6.89 }, "originalPosition": { "x": 148.24, "y": 256.34, "z": -6.89 } },
    { "name": "zz10", "type": "Mesh", "currentPosition": { "x": 33.61, "y": 281.85, "z": -6.88 }, "originalPosition": { "x": 78.61, "y": 256.85, "z": -6.88 } },
    { "name": "zz11", "type": "Mesh", "currentPosition": { "x": 149.11, "y": 231.37, "z": -6.88 }, "originalPosition": { "x": 24.11, "y": 256.37, "z": -6.88 } },
    { "name": "zz12", "type": "Mesh", "currentPosition": { "x": 136.58, "y": 231.37, "z": -6.88 }, "originalPosition": { "x": 16.58, "y": 256.37, "z": -6.88 } },
    { "name": "zz13", "type": "Mesh", "currentPosition": { "x": 13.42, "y": 231.42, "z": -6.88 }, "originalPosition": { "x": 13.42, "y": 256.42, "z": -6.88 } },
    { "name": "zz14", "type": "Mesh", "currentPosition": { "x": 123.97, "y": 231.39, "z": -6.95 }, "originalPosition": { "x": 8.97, "y": 256.39, "z": -6.95 } },
    { "name": "zz15", "type": "Mesh", "currentPosition": { "x": 113.95, "y": 231.37, "z": -6.88 }, "originalPosition": { "x": 3.95, "y": 256.37, "z": -6.88 } },
    { "name": "zz16", "type": "Mesh", "currentPosition": { "x": 103.49, "y": 231.35, "z": -6.88 }, "originalPosition": { "x": 3.49, "y": 256.35, "z": -6.88 } },
    { "name": "zz17", "type": "Mesh", "currentPosition": { "x": 92.07, "y": 231.42, "z": -6.88 }, "originalPosition": { "x": -2.93, "y": 256.42, "z": -6.88 } },
    { "name": "zz18", "type": "Mesh", "currentPosition": { "x": 81.68, "y": 231.34, "z": -6.88 }, "originalPosition": { "x": -3.32, "y": 256.34, "z": -6.88 } },
    { "name": "zz19", "type": "Mesh", "currentPosition": { "x": 71.48, "y": 231.42, "z": -6.88 }, "originalPosition": { "x": -13.52, "y": 256.42, "z": -6.88 } },
    { "name": "zz2", "type": "Mesh", "currentPosition": { "x": 127.79, "y": 281.6, "z": -6.88 }, "originalPosition": { "x": 132.79, "y": 256.6, "z": -6.88 } },
    { "name": "zz20", "type": "Mesh", "currentPosition": { "x": 62.22, "y": 231.33, "z": -6.88 }, "originalPosition": { "x": -17.78, "y": 256.33, "z": -6.88 } },
    { "name": "zz21", "type": "Mesh", "currentPosition": { "x": 52.13, "y": 231.35, "z": -6.88 }, "originalPosition": { "x": -17.87, "y": 256.35, "z": -6.88 } },
    { "name": "zz22", "type": "Mesh", "currentPosition": { "x": 46.18, "y": 231.35, "z": -6.88 }, "originalPosition": { "x": -18.82, "y": 256.35, "z": -6.88 } },
    { "name": "zz3", "type": "Mesh", "currentPosition": { "x": 95.17, "y": 281.51, "z": -6.89 }, "originalPosition": { "x": 110.17, "y": 256.51, "z": -6.89 } },
    { "name": "zz5", "type": "Mesh", "currentPosition": { "x": 105.45, "y": 281.43, "z": -6.9 }, "originalPosition": { "x": 115.45, "y": 256.43, "z": -6.9 } },
    { "name": "zz6", "type": "Mesh", "currentPosition": { "x": 89.58, "y": 256.34, "z": -6.91 }, "originalPosition": { "x": 54.58, "y": 256.34, "z": -6.91 } },
    { "name": "zz7", "type": "Mesh", "currentPosition": { "x": 83.4, "y": 281.48, "z": -6.9 }, "originalPosition": { "x": 118.4, "y": 256.48, "z": -6.9 } },
    { "name": "zz8", "type": "Mesh", "currentPosition": { "x": 148.64, "y": 256.44, "z": -6.9 }, "originalPosition": { "x": 103.64, "y": 256.44, "z": -6.9 } },
    { "name": "zz9", "type": "Mesh", "currentPosition": { "x": 10.16, "y": 256.39, "z": -6.88 }, "originalPosition": { "x": 65.16, "y": 256.39, "z": -6.88 } }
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
    controls.target.set(3.98, 31.31, 1.27);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 0.1;
    controls.maxDistance = 500;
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
    const MODEL_URL = API_CONFIG.MODEL_SERVER.getModelUrl('bearing');
    
    console.log('🚀 开始加载模型: zc.glb (从配置加载)');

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
            position: { x: 4.43, y: 35.56, z: 1.86 },
            target: { x: 2.95, y: 34.77, z: 0.37 }
        };

        console.log('🎥 应用预设视角:', preset);

        camera.position.set(preset.position.x, preset.position.y, preset.position.z);
        controls.target.set(preset.target.x, preset.target.y, preset.target.z);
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
        
        // 轴承爆炸视角
        camera.position.set(1.64, 35.92, -3.09);
        controls.target.set(1.53, 34.81, -0.28);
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
