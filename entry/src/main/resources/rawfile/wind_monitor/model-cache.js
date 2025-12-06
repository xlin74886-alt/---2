/**
 * 3D模型缓存系统
 * 使用 IndexedDB 缓存已下载的模型，避免重复下载
 */

const MODEL_CACHE_CONFIG = {
    dbName: 'WindMonitor3DCache',
    storeName: 'models',
    version: 1
};

class ModelCacheManager {
    constructor() {
        this.db = null;
        this.isReady = false;
    }
    
    // 初始化数据库
    async init() {
        if (this.isReady) return true;
        
        return new Promise((resolve) => {
            try {
                const request = indexedDB.open(MODEL_CACHE_CONFIG.dbName, MODEL_CACHE_CONFIG.version);
                
                request.onerror = () => {
                    console.warn('⚠️ IndexedDB 初始化失败，模型将不使用缓存');
                    resolve(false);
                };
                
                request.onsuccess = (event) => {
                    this.db = event.target.result;
                    this.isReady = true;
                    console.log('✅ 模型缓存系统已就绪');
                    resolve(true);
                };
                
                request.onupgradeneeded = (event) => {
                    const db = event.target.result;
                    if (!db.objectStoreNames.contains(MODEL_CACHE_CONFIG.storeName)) {
                        db.createObjectStore(MODEL_CACHE_CONFIG.storeName, { keyPath: 'url' });
                        console.log('📦 创建模型缓存存储');
                    }
                };
            } catch (e) {
                console.warn('⚠️ IndexedDB 不可用:', e.message);
                resolve(false);
            }
        });
    }
    
    // 获取缓存的模型数据
    async get(url) {
        if (!this.isReady) return null;
        
        return new Promise((resolve) => {
            try {
                const transaction = this.db.transaction([MODEL_CACHE_CONFIG.storeName], 'readonly');
                const store = transaction.objectStore(MODEL_CACHE_CONFIG.storeName);
                const request = store.get(url);
                
                request.onsuccess = (event) => {
                    const result = event.target.result;
                    if (result && result.data) {
                        const sizeMB = (result.data.byteLength / 1024 / 1024).toFixed(1);
                        console.log(`💾 从缓存读取模型 (${sizeMB}MB)`);
                        resolve(result.data);
                    } else {
                        resolve(null);
                    }
                };
                
                request.onerror = () => resolve(null);
            } catch (e) {
                resolve(null);
            }
        });
    }
    
    // 保存模型数据到缓存
    async save(url, arrayBuffer) {
        if (!this.isReady) return false;
        
        return new Promise((resolve) => {
            try {
                const transaction = this.db.transaction([MODEL_CACHE_CONFIG.storeName], 'readwrite');
                const store = transaction.objectStore(MODEL_CACHE_CONFIG.storeName);
                const request = store.put({
                    url: url,
                    data: arrayBuffer,
                    timestamp: Date.now()
                });
                
                request.onsuccess = () => {
                    const sizeMB = (arrayBuffer.byteLength / 1024 / 1024).toFixed(1);
                    console.log(`💾 模型已缓存 (${sizeMB}MB)，下次访问将直接加载`);
                    resolve(true);
                };
                
                request.onerror = () => {
                    console.warn('⚠️ 缓存保存失败');
                    resolve(false);
                };
            } catch (e) {
                resolve(false);
            }
        });
    }
    
    // 清除指定URL的缓存
    async remove(url) {
        if (!this.isReady) return;
        
        try {
            const transaction = this.db.transaction([MODEL_CACHE_CONFIG.storeName], 'readwrite');
            const store = transaction.objectStore(MODEL_CACHE_CONFIG.storeName);
            store.delete(url);
            console.log('🗑️ 缓存已删除:', url);
        } catch (e) {
            console.warn('删除缓存失败:', e);
        }
    }
    
    // 清除所有缓存
    async clearAll() {
        if (!this.isReady) return;
        
        try {
            const transaction = this.db.transaction([MODEL_CACHE_CONFIG.storeName], 'readwrite');
            const store = transaction.objectStore(MODEL_CACHE_CONFIG.storeName);
            store.clear();
            console.log('🗑️ 所有模型缓存已清除');
        } catch (e) {
            console.warn('清除缓存失败:', e);
        }
    }
    
    // 获取缓存状态
    async getStatus() {
        if (!this.isReady) return { count: 0, totalSize: 0 };
        
        return new Promise((resolve) => {
            try {
                const transaction = this.db.transaction([MODEL_CACHE_CONFIG.storeName], 'readonly');
                const store = transaction.objectStore(MODEL_CACHE_CONFIG.storeName);
                const request = store.getAll();
                
                request.onsuccess = (event) => {
                    const items = event.target.result || [];
                    let totalSize = 0;
                    items.forEach(item => {
                        if (item.data) totalSize += item.data.byteLength;
                    });
                    resolve({
                        count: items.length,
                        totalSize: totalSize,
                        totalSizeMB: (totalSize / 1024 / 1024).toFixed(1)
                    });
                };
                
                request.onerror = () => resolve({ count: 0, totalSize: 0 });
            } catch (e) {
                resolve({ count: 0, totalSize: 0 });
            }
        });
    }
}

// 全局单例
const modelCacheManager = new ModelCacheManager();

/**
 * 带缓存的模型加载器
 * @param {string} modelUrl - 模型URL
 * @param {THREE.GLTFLoader} loader - GLTFLoader实例
 * @param {Function} onSuccess - 成功回调
 * @param {Function} onProgress - 进度回调
 * @param {Function} onError - 错误回调
 */
async function loadModelWithCache(modelUrl, loader, onSuccess, onProgress, onError) {
    // 初始化缓存
    await modelCacheManager.init();
    
    // 尝试从缓存加载
    if (modelCacheManager.isReady) {
        const cachedData = await modelCacheManager.get(modelUrl);
        if (cachedData) {
            console.log('🚀 从缓存快速加载模型...');
            if (onProgress) {
                onProgress({ loaded: cachedData.byteLength, total: cachedData.byteLength, lengthComputable: true, fromCache: true });
            }
            
            loader.parse(
                cachedData,
                '',
                onSuccess,
                (error) => {
                    console.warn('❌ 缓存模型解析失败，重新下载');
                    modelCacheManager.remove(modelUrl);
                    downloadAndParse(modelUrl, loader, onSuccess, onProgress, onError);
                }
            );
            return;
        }
    }
    
    // 无缓存，从网络下载
    downloadAndParse(modelUrl, loader, onSuccess, onProgress, onError);
}

/**
 * 下载并解析模型（内部函数）
 */
async function downloadAndParse(modelUrl, loader, onSuccess, onProgress, onError) {
    try {
        console.log('📥 开始下载模型:', modelUrl);
        
        const response = await fetch(modelUrl);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const contentLength = response.headers.get('content-length');
        const total = parseInt(contentLength, 10) || 0;
        let loaded = 0;
        
        const reader = response.body.getReader();
        const chunks = [];
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            chunks.push(value);
            loaded += value.length;
            
            if (onProgress) {
                onProgress({ loaded, total, lengthComputable: total > 0 });
            }
        }
        
        // 合并数据
        const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
        const arrayBuffer = new Uint8Array(totalLength);
        let offset = 0;
        for (const chunk of chunks) {
            arrayBuffer.set(chunk, offset);
            offset += chunk.length;
        }
        
        console.log('✅ 下载完成，保存到缓存...');
        
        // 保存到缓存
        if (modelCacheManager.isReady) {
            await modelCacheManager.save(modelUrl, arrayBuffer.buffer);
        }
        
        // 解析模型
        loader.parse(
            arrayBuffer.buffer,
            '',
            onSuccess,
            onError
        );
        
    } catch (error) {
        console.error('❌ 模型下载失败:', error);
        if (onError) onError(error);
    }
}

// 导出给全局使用
window.modelCacheManager = modelCacheManager;
window.loadModelWithCache = loadModelWithCache;

console.log('📦 模型缓存模块已加载');
