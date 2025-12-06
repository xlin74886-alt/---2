/**
 * AI助手 - 接入火山引擎豆包大模型
 */

console.log('🌀 AI助手初始化...');

// ============ AI模型配置（使用config.js中的统一配置）============
// 优先使用config.js中的配置
const AI_CONFIG = (typeof API_CONFIG !== 'undefined' && API_CONFIG.AI_MODEL) ? {
    apiKey: API_CONFIG.AI_MODEL.apiKey,
    baseURL: API_CONFIG.AI_MODEL.baseUrl,
    model: API_CONFIG.AI_MODEL.model,
    temperature: API_CONFIG.AI_MODEL.temperature || 0.7,
    maxTokens: API_CONFIG.AI_MODEL.maxTokens || 2000,
    topP: API_CONFIG.AI_MODEL.topP || 0.9,
    frequencyPenalty: 0,
    presencePenalty: 0
} : {
    // 备用配置（如果config.js未加载）
    apiKey: 'f9f0f49f-a4d8-45bd-a41b-95953ef7a57f',
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-seed-1-6-251015',
    temperature: 0.7,
    maxTokens: 2000,
    topP: 0.9,
    frequencyPenalty: 0,
    presencePenalty: 0
};

// 系统提示词
const SYSTEM_PROMPT = `你是DAYU800风机智能监控系统的AI助手，专门帮助用户解答风力发电机组相关的问题。

你的专业领域包括：
1. 风机运行状态分析和故障诊断
2. 齿轮箱、轴承、发电机等关键部件的维护
3. 振动、温度等传感器数据分析
4. 结冰预警和叶片检测
5. 故障溯源和预测性维护
6. 风机性能优化建议

回答要求：
- 专业准确，基于风电行业知识
- 简洁明了，避免过于技术化的术语（除非用户要求）
- 提供具体可操作的建议
- 如果涉及安全问题，请特别强调
- 可以使用表格、列表等格式让回答更清晰
- 如果不确定，请诚实说明

当前系统状态会在对话中提供，请结合实际数据回答。`;

// ============ 全局变量 ============
let conversationHistory = [];  // 对话历史
let messageCount = 0;          // 消息计数
let questionCount = 0;         // 提问计数
let isProcessing = false;      // 是否正在处理请求

// ============ 页面初始化 ============
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ AI助手页面加载完成');
    initTime();
    loadConversationHistory();
    updateStats();
    
    // 自动调整输入框高度
    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.addEventListener('input', autoResizeTextarea);
    }
    
    // 更新状态显示
    const modelStatusEl = document.getElementById('modelStatus');
    if (modelStatusEl) {
        modelStatusEl.textContent = '✅ 就绪';
        modelStatusEl.style.color = '#10b981';
    }
});

// ============ 时间更新 ============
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

// ============ 发送消息 ============
async function sendMessage() {
    const userInput = document.getElementById('userInput');
    const message = userInput.value.trim();
    
    if (!message || isProcessing) return;
    
    // 添加用户消息到界面
    addMessage('user', message);
    
    // 清空输入框
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // 更新统计
    questionCount++;
    updateStats();
    
    // 显示"正在输入"指示器
    showTypingIndicator();
    
    // 调用AI API
    isProcessing = true;
    updateSendButton(true);
    
    try {
        const response = await callDoubaoAPI(message);
        
        // 移除"正在输入"指示器
        hideTypingIndicator();
        
        // 添加AI回复
        addMessage('assistant', response);
        
        // 保存对话历史
        saveConversationHistory();
        
    } catch (error) {
        hideTypingIndicator();
        addMessage('assistant', `抱歉，我遇到了一些问题：${error.message}\n\n请稍后重试，或检查网络连接。`);
        console.error('❌ AI请求失败:', error);
    } finally {
        isProcessing = false;
        updateSendButton(false);
    }
}

// ============ 调用豆包大模型API ============
async function callDoubaoAPI(userMessage) {
    // 构建消息历史
    const messages = [
        {
            role: 'system',
            content: SYSTEM_PROMPT
        },
        // 添加最近的对话历史（最多10轮）
        ...conversationHistory.slice(-20),
        {
            role: 'user',
            content: userMessage
        }
    ];
    
    // 构建请求体
    const requestBody = {
        model: AI_CONFIG.model,
        messages: messages,
        temperature: AI_CONFIG.temperature,
        max_tokens: AI_CONFIG.maxTokens,
        top_p: AI_CONFIG.topP,
        frequency_penalty: AI_CONFIG.frequencyPenalty,
        presence_penalty: AI_CONFIG.presencePenalty,
        stream: false  // 不使用流式响应
    };
    
    console.log('📤 发送请求到豆包API:', {
        model: AI_CONFIG.model,
        messageCount: messages.length
    });
    
    // 发送请求
    const response = await fetch(`${AI_CONFIG.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AI_CONFIG.apiKey}`
        },
        body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API请求失败 (${response.status}): ${errorData.error?.message || response.statusText}`);
    }
    
    const data = await response.json();
    
    console.log('📥 收到豆包API响应');
    
    // 提取AI回复
    const aiReply = data.choices?.[0]?.message?.content || '抱歉，我没有收到有效的回复。';
    
    // 保存到对话历史
    conversationHistory.push(
        { role: 'user', content: userMessage },
        { role: 'assistant', content: aiReply }
    );
    
    return aiReply;
}

// ============ 测试API连接 ============
async function testAPIConnection() {
    try {
        const response = await fetch(`${AI_CONFIG.baseURL}/models`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${AI_CONFIG.apiKey}`
            }
        });
        
        if (response.ok) {
            console.log('✅ AI API连接正常');
            updateModelStatus('在线', true);
        } else {
            console.warn('⚠️ AI API连接异常:', response.status);
            updateModelStatus('连接异常', false);
        }
    } catch (error) {
        console.error('❌ AI API连接失败:', error);
        updateModelStatus('离线', false);
    }
}

function updateModelStatus(status, isOnline) {
    const statusEl = document.getElementById('modelStatusText');
    if (statusEl) {
        statusEl.textContent = status;
        statusEl.className = isOnline ? 'model-value status-online' : 'model-value status-error';
    }
    
    const aiStatusEl = document.getElementById('aiStatus');
    if (aiStatusEl) {
        aiStatusEl.textContent = isOnline ? '在线 • 豆包大模型' : `${status} • 豆包大模型`;
    }
}

// ============ UI辅助函数 ============

// 添加消息到界面
function addMessage(role, content) {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;
    
    const messageWrapper = document.createElement('div');
    messageWrapper.className = `message-wrapper ${role}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🌀';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    // 处理Markdown样式的内容（简单处理）
    const formattedContent = formatMessage(content);
    bubble.innerHTML = formattedContent;
    
    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    messageContent.appendChild(bubble);
    messageContent.appendChild(time);
    messageWrapper.appendChild(avatar);
    messageWrapper.appendChild(messageContent);
    
    messagesContainer.appendChild(messageWrapper);
    
    // 滚动到底部
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // 更新计数
    messageCount++;
    updateStats();
}

// 格式化消息内容（简单的Markdown支持）
function formatMessage(content) {
    // 转义HTML
    let formatted = content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    
    // 处理代码块
    formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    
    // 处理行内代码
    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // 处理粗体
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // 处理列表
    formatted = formatted.replace(/^- (.+)$/gm, '<li>$1</li>');
    formatted = formatted.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
    
    // 处理段落
    formatted = formatted.replace(/\n\n/g, '</p><p>');
    formatted = '<p>' + formatted + '</p>';
    
    // 清理多余的<p>标签
    formatted = formatted.replace(/<p><\/p>/g, '');
    formatted = formatted.replace(/<p>(<ul>)/g, '$1');
    formatted = formatted.replace(/(<\/ul>)<\/p>/g, '$1');
    
    return formatted;
}

// 显示"正在输入"指示器
function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;
    
    const indicator = document.createElement('div');
    indicator.id = 'typingIndicator';
    indicator.className = 'message-wrapper assistant';
    indicator.innerHTML = `
        <div class="message-avatar">🌀</div>
        <div class="message-content">
            <div class="message-bubble">
                <div class="typing-indicator">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(indicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 隐藏"正在输入"指示器
function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// 更新发送按钮状态
function updateSendButton(disabled) {
    const sendBtn = document.getElementById('sendBtn');
    const btnText = document.getElementById('sendBtnText');
    const btnIcon = document.getElementById('sendBtnIcon');
    
    if (sendBtn) {
        sendBtn.disabled = disabled;
        if (btnText) btnText.textContent = disabled ? '发送中...' : '发送';
        if (btnIcon) btnIcon.style.display = disabled ? 'none' : 'inline';
    }
}

// 自动调整文本框高度
function autoResizeTextarea() {
    const textarea = document.getElementById('userInput');
    if (!textarea) return;
    
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

// 键盘事件处理
function handleKeyDown(event) {
    // Enter发送，Shift+Enter换行
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// 快捷问题
function askQuestion(question) {
    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.value = question;
        sendMessage();
    }
}

// ============ 对话管理 ============

// 清空对话
function clearChat() {
    if (!confirm('确定要清空所有对话记录吗？')) return;
    
    conversationHistory = [];
    messageCount = 0;
    questionCount = 0;
    
    const messagesContainer = document.getElementById('chatMessages');
    if (messagesContainer) {
        // 保留欢迎消息
        const welcomeMessage = messagesContainer.querySelector('.message-wrapper.assistant');
        messagesContainer.innerHTML = '';
        if (welcomeMessage) {
            messagesContainer.appendChild(welcomeMessage);
            messageCount = 1;
        }
    }
    
    saveConversationHistory();
    updateStats();
    
    console.log('🗑️ 对话已清空');
}

// 导出对话
function exportChat() {
    const messages = conversationHistory.map((msg, index) => {
        return `${msg.role === 'user' ? '用户' : 'AI助手'}: ${msg.content}\n`;
    }).join('\n');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `AI对话_${timestamp}.txt`;
    
    const blob = new Blob([messages], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    
    console.log('📥 对话已导出');
}

// 保存对话历史到localStorage
function saveConversationHistory() {
    try {
        localStorage.setItem('aiConversationHistory', JSON.stringify(conversationHistory));
        localStorage.setItem('aiMessageCount', messageCount.toString());
        localStorage.setItem('aiQuestionCount', questionCount.toString());
    } catch (e) {
        console.error('保存对话历史失败:', e);
    }
}

// 加载对话历史
function loadConversationHistory() {
    try {
        const saved = localStorage.getItem('aiConversationHistory');
        if (saved) {
            conversationHistory = JSON.parse(saved);
        }
        
        const savedMessageCount = localStorage.getItem('aiMessageCount');
        if (savedMessageCount) {
            messageCount = parseInt(savedMessageCount);
        }
        
        const savedQuestionCount = localStorage.getItem('aiQuestionCount');
        if (savedQuestionCount) {
            questionCount = parseInt(savedQuestionCount);
        }
        
        console.log('✅ 对话历史已加载');
    } catch (e) {
        console.error('加载对话历史失败:', e);
    }
}

// ============ 统计更新 ============
function updateStats() {
    // 这些元素在当前版本HTML中不存在，跳过更新避免报错
    const messageCountEl = document.getElementById('messageCount');
    const questionCountEl = document.getElementById('questionCount');
    
    if (messageCountEl) messageCountEl.textContent = messageCount;
    if (questionCountEl) questionCountEl.textContent = questionCount;
    
    console.log(`📊 统计: 消息${messageCount}条, 提问${questionCount}次`);
}

// ============ 获取风机状态 ============
async function fetchTurbineStatus() {
    try {
        // 从API获取实际数据
        const response = await fetch('http://10.18.243.129:5000/api/sensor_data');
        if (response.ok) {
            const data = await response.json();
            updateTurbineStatusUI(data);
        } else {
            // 使用模拟数据
            updateTurbineStatusUI(generateMockData());
        }
    } catch (error) {
        console.error('获取风机状态失败:', error);
        updateTurbineStatusUI(generateMockData());
    }
}

function updateTurbineStatusUI(data) {
    // 更新状态显示
    const statusEl = document.getElementById('turbineStatus');
    const powerEl = document.getElementById('powerOutput');
    const windSpeedEl = document.getElementById('windSpeed');
    const tempEl = document.getElementById('temperature');
    const vibrationEl = document.getElementById('vibration');
    const alertEl = document.getElementById('alertCount');
    
    if (statusEl) statusEl.textContent = data.status || '正常';
    if (powerEl) powerEl.textContent = (data.power || 2.45).toFixed(2) + ' MW';
    if (windSpeedEl) windSpeedEl.textContent = (data.windSpeed || 8.2).toFixed(1) + ' m/s';
    if (tempEl) tempEl.textContent = (data.temperature || 45) + '°C';
    if (vibrationEl) vibrationEl.textContent = data.vibration || '正常';
    if (alertEl) alertEl.textContent = data.alertCount || 0;
}

function generateMockData() {
    return {
        status: '正常',
        power: 2.45 + (Math.random() - 0.5) * 0.3,
        windSpeed: 8.2 + (Math.random() - 0.5) * 2,
        temperature: 45 + Math.floor(Math.random() * 10),
        vibration: '正常',
        alertCount: 0
    };
}

// ============ 知识库功能 ============
let knowledgeBase = null;

// 加载知识库（从全局变量获取，避免fetch本地文件问题）
function loadKnowledgeBase() {
    if (typeof window.KNOWLEDGE_BASE !== 'undefined') {
        knowledgeBase = window.KNOWLEDGE_BASE;
        console.log('📚 知识库加载成功 (from knowledge-base.js)');
        return knowledgeBase;
    } else {
        console.error('❌ 知识库未加载，请确保knowledge-base.js已引入');
        return null;
    }
}

// 显示知识库
function toggleKnowledgeBase() {
    const modal = document.getElementById('knowledgeModal');
    
    if (modal.classList.contains('active')) {
        modal.classList.remove('active');
    } else {
        modal.classList.add('active');
        if (!knowledgeBase) {
            renderKnowledgeBase();
        }
    }
}

// 渲染知识库内容
function renderKnowledgeBase() {
    const bodyEl = document.getElementById('knowledgeBody');
    
    if (!knowledgeBase) {
        bodyEl.innerHTML = '<div class="knowledge-loading">正在加载知识库...</div>';
        knowledgeBase = loadKnowledgeBase();
        
        if (!knowledgeBase) {
            bodyEl.innerHTML = '<div class="knowledge-loading">❌ 知识库加载失败<br><small>请确保knowledge-base.js已正确引入</small></div>';
            return;
        }
    }
    
    let html = '';
    
    knowledgeBase.categories.forEach(category => {
        html += `
            <div class="knowledge-category">
                <h4 class="category-title">${category.icon} ${category.name}</h4>
        `;
        
        category.items.forEach((item, index) => {
            const itemId = `${category.id}-${index}`;
            html += `
                <div class="knowledge-item" id="item-${itemId}" onclick="toggleKnowledgeItem('${itemId}')">
                    <div class="knowledge-question">Q: ${item.question}</div>
                    <div class="knowledge-answer">${item.answer}</div>
                    <button class="use-knowledge-btn" onclick="useKnowledge('${itemId}', event)">
                        💬 使用此知识提问
                    </button>
                </div>
            `;
        });
        
        html += '</div>';
    });
    
    bodyEl.innerHTML = html;
}

// 切换知识条目展开/折叠
function toggleKnowledgeItem(itemId) {
    const item = document.getElementById(`item-${itemId}`);
    if (item) {
        item.classList.toggle('expanded');
    }
}

// 使用知识库内容提问
function useKnowledge(itemId, event) {
    event.stopPropagation(); // 防止触发展开/折叠
    
    const item = document.getElementById(`item-${itemId}`);
    if (!item) return;
    
    const question = item.querySelector('.knowledge-question').textContent.replace('Q: ', '');
    
    // 关闭知识库弹窗
    toggleKnowledgeBase();
    
    // 将问题填入输入框
    const inputEl = document.getElementById('userInput');
    if (inputEl) {
        inputEl.value = question;
        inputEl.focus();
    }
}

// 点击弹窗外部关闭
document.addEventListener('click', (e) => {
    const modal = document.getElementById('knowledgeModal');
    if (e.target === modal) {
        toggleKnowledgeBase();
    }
});

// ============ 导出全局函数 ============
window.sendMessage = sendMessage;
window.askQuestion = askQuestion;
window.clearChat = clearChat;
window.exportChat = exportChat;
window.handleKeyDown = handleKeyDown;
window.toggleKnowledgeBase = toggleKnowledgeBase;
window.toggleKnowledgeItem = toggleKnowledgeItem;
window.useKnowledge = useKnowledge;

console.log('✅ AI助手初始化完成，函数已导出');
