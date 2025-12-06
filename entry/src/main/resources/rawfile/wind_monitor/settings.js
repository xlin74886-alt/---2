// 系统设置页面脚本

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    setupEventListeners();
});

// 时间更新
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }).replace(/\//g, '-');
    document.getElementById('currentTime').textContent = timeString;
}

function initTime() {
    updateTime();
    setInterval(updateTime, 1000);
}

// 事件监听器
function setupEventListeners() {
    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', () => {
        saveSettings();
    });
    
    // 测试连接按钮
    const testBtn = document.querySelector('.btn-test-connection');
    if (testBtn) {
        testBtn.addEventListener('click', () => {
            testConnection();
        });
    }
    
    // 系统操作按钮
    document.querySelectorAll('.system-actions button').forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.textContent.trim();
            handleSystemAction(action);
        });
    });
    
    // 危险操作按钮
    document.querySelectorAll('.btn-danger-outline').forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.textContent.trim();
            handleDangerousAction(action);
        });
    });
    
    // 输入框变化监听
    document.querySelectorAll('.setting-input, .setting-select').forEach(input => {
        input.addEventListener('change', () => {
            markAsUnsaved();
        });
    });
}

// 保存设置
function saveSettings() {
    // 显示保存动画
    const btn = document.getElementById('saveBtn');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" style="animation: spin 1s linear infinite;">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        保存中...
    `;
    btn.disabled = true;
    
    // 模拟保存过程
    setTimeout(() => {
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            保存成功
        `;
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }, 2000);
        
        console.log('设置已保存');
    }, 1500);
}

// 测试连接
function testConnection() {
    const btn = document.querySelector('.btn-test-connection');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" style="animation: spin 1s linear infinite;">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        测试中...
    `;
    btn.disabled = true;
    
    // 模拟连接测试
    setTimeout(() => {
        const success = Math.random() > 0.2;
        
        if (success) {
            btn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                连接成功
            `;
            btn.style.background = 'rgba(95, 184, 148, 0.15)';
            btn.style.color = '#5fb894';
        } else {
            btn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                连接失败
            `;
            btn.style.background = 'rgba(224, 124, 124, 0.15)';
            btn.style.color = '#e07c7c';
        }
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
            btn.style.background = '';
            btn.style.color = '';
        }, 3000);
    }, 2000);
}

// 系统操作
function handleSystemAction(action) {
    switch(action) {
        case '检查更新':
            checkUpdate();
            break;
        case '清理缓存':
            clearCache();
            break;
        case '重启系统':
            restartSystem();
            break;
    }
}

function checkUpdate() {
    console.log('检查更新...');
    setTimeout(() => {
        alert('当前已是最新版本 v2.1.4');
    }, 1000);
}

function clearCache() {
    if (confirm('确认清理缓存？这将清除临时文件和日志。')) {
        console.log('清理缓存中...');
        setTimeout(() => {
            alert('缓存清理完成，释放空间: 125MB');
        }, 1500);
    }
}

function restartSystem() {
    if (confirm('确认重启系统？这将中断当前监控。')) {
        console.log('系统将在5秒后重启...');
        alert('系统将在5秒后重启');
    }
}

// 危险操作
function handleDangerousAction(action) {
    if (action === '恢复出厂设置') {
        if (confirm('警告：恢复出厂设置将清除所有配置！\n是否继续？')) {
            if (confirm('最后确认：此操作不可恢复！')) {
                console.log('恢复出厂设置...');
                alert('出于安全考虑，此操作需要管理员密码');
            }
        }
    } else if (action === '清除所有数据') {
        if (confirm('警告：清除所有数据将删除历史记录！\n是否继续？')) {
            if (confirm('最后确认：此操作不可恢复！')) {
                console.log('清除所有数据...');
                alert('出于安全考虑，此操作需要管理员密码');
            }
        }
    }
}

// 标记未保存
let unsavedChanges = false;

function markAsUnsaved() {
    unsavedChanges = true;
    const btn = document.getElementById('saveBtn');
    if (!btn.classList.contains('unsaved')) {
        btn.classList.add('unsaved');
        btn.style.animation = 'pulse 2s infinite';
    }
}

// 页面离开提示
window.addEventListener('beforeunload', (e) => {
    if (unsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
`;
document.head.appendChild(style);

console.log('⚙️ 系统设置页面已加载');
