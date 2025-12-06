/**
 * XGBoost轴承故障预测器 - 纯JavaScript实现
 * 可在浏览器和Node.js环境中运行
 */

class BearingFaultPredictor {
    constructor() {
        this.model = null;
        this.scalerParams = null;
        this.metaInfo = null;
        this.isLoaded = false;
    }

    /**
     * 加载模型文件（Node.js环境）
     */
    async loadModel(modelPath = './models/xgboost_model.json', 
                    scalerPath = './models/scaler_params.json',
                    metaPath = './models/model_meta.json') {
        const fs = require('fs').promises;
        
        try {
            // 读取模型文件
            const modelData = await fs.readFile(modelPath, 'utf8');
            this.model = JSON.parse(modelData);
            
            // 读取标准化参数
            const scalerData = await fs.readFile(scalerPath, 'utf8');
            this.scalerParams = JSON.parse(scalerData);
            
            // 读取元信息
            const metaData = await fs.readFile(metaPath, 'utf8');
            this.metaInfo = JSON.parse(metaData);
            
            this.isLoaded = true;
            console.log(`✓ 模型加载成功: ${this.model.length} 棵树`);
            return true;
        } catch (error) {
            console.error('模型加载失败:', error);
            return false;
        }
    }

    /**
     * 加载模型数据（浏览器环境，使用fetch）
     */
    async loadModelFromUrls(modelUrl, scalerUrl, metaUrl) {
        try {
            const [modelRes, scalerRes, metaRes] = await Promise.all([
                fetch(modelUrl),
                fetch(scalerUrl),
                fetch(metaUrl)
            ]);
            
            this.model = await modelRes.json();
            this.scalerParams = await scalerRes.json();
            this.metaInfo = await metaRes.json();
            
            this.isLoaded = true;
            console.log(`✓ 模型加载成功: ${this.model.length} 棵树`);
            return true;
        } catch (error) {
            console.error('模型加载失败:', error);
            return false;
        }
    }

    /**
     * 直接设置模型数据（用于已加载的JSON对象）
     */
    setModelData(model, scalerParams, metaInfo) {
        this.model = model;
        this.scalerParams = scalerParams;
        this.metaInfo = metaInfo;
        this.isLoaded = true;
    }

    /**
     * 标准化特征
     * @param {Array} features - 原始特征数组
     * @returns {Array} 标准化后的特征数组
     */
    standardizeFeatures(features) {
        if (!this.scalerParams) {
            throw new Error('标准化参数未加载');
        }
        
        const { mean, scale } = this.scalerParams;
        const standardized = [];
        
        for (let i = 0; i < features.length; i++) {
            standardized[i] = (features[i] - mean[i]) / scale[i];
        }
        
        return standardized;
    }

    /**
     * 遍历单棵决策树
     * @param {Object} tree - 决策树JSON对象
     * @param {Array} features - 标准化后的特征
     * @returns {number} 叶子节点的值
     */
    traverseTree(tree, features) {
        const node = JSON.parse(tree);
        return this._traverseNode(node, features);
    }

    /**
     * 递归遍历树节点
     */
    _traverseNode(node, features) {
        // 如果是叶子节点，返回leaf值
        if (node.leaf !== undefined) {
            return node.leaf;
        }
        
        // 获取分裂特征和阈值
        const featureIdx = parseInt(node.split.match(/f(\d+)/)[1]);
        const threshold = node.split_condition;
        
        // 根据条件选择子节点
        if (features[featureIdx] < threshold) {
            return this._traverseNode(node.children[0], features);
        } else {
            return this._traverseNode(node.children[1], features);
        }
    }

    /**
     * Softmax函数
     */
    softmax(logits) {
        const maxLogit = Math.max(...logits);
        const expScores = logits.map(x => Math.exp(x - maxLogit));
        const sumExp = expScores.reduce((a, b) => a + b, 0);
        return expScores.map(x => x / sumExp);
    }

    /**
     * 预测单个样本
     * @param {Object|Array} features - 特征对象或数组
     * @returns {Object} 预测结果
     */
    predict(features) {
        if (!this.isLoaded) {
            throw new Error('模型尚未加载，请先调用loadModel()');
        }

        // 如果是对象，转换为数组
        let featureArray;
        if (Array.isArray(features)) {
            featureArray = features;
        } else {
            featureArray = this.scalerParams.feature_names.map(name => features[name]);
        }

        // 标准化特征
        const standardizedFeatures = this.standardizeFeatures(featureArray);

        // 初始化每个类别的得分
        const numClasses = this.metaInfo.num_class;
        const classScores = new Array(numClasses).fill(0);

        // 遍历所有树
        const treesPerClass = this.model.length / numClasses;
        
        for (let i = 0; i < this.model.length; i++) {
            const treeOutput = this.traverseTree(this.model[i], standardizedFeatures);
            const classIdx = i % numClasses;
            classScores[classIdx] += treeOutput;
        }

        // Softmax转换为概率
        const probabilities = this.softmax(classScores);

        // 找到最大概率的类别
        const predictedClass = probabilities.indexOf(Math.max(...probabilities));
        const confidence = probabilities[predictedClass];

        // 构建结果对象
        const result = {
            faultType: predictedClass,
            faultName: this.metaInfo.fault_names[predictedClass],
            confidence: confidence,
            probabilities: {}
        };

        // 添加所有类别的概率
        this.metaInfo.fault_names.forEach((name, idx) => {
            result.probabilities[name] = probabilities[idx];
        });

        return result;
    }

    /**
     * 批量预测
     * @param {Array} featuresList - 特征数组列表
     * @returns {Array} 预测结果列表
     */
    predictBatch(featuresList) {
        return featuresList.map(features => this.predict(features));
    }

    /**
     * 获取特征名称
     */
    getFeatureNames() {
        return this.scalerParams ? this.scalerParams.feature_names : null;
    }

    /**
     * 获取故障类型名称
     */
    getFaultNames() {
        return this.metaInfo ? this.metaInfo.fault_names : null;
    }
}

// Node.js环境导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BearingFaultPredictor;
}

// 浏览器环境暴露到全局
if (typeof window !== 'undefined') {
    window.BearingFaultPredictor = BearingFaultPredictor;
}
