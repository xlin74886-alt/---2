// AI分析页面脚本

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    startAnimations();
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

// 模拟动态效果
function startAnimations() {
    // 模拟推理速度波动
    setInterval(() => {
        const els = document.querySelectorAll('.ai-stat-value');
        if (els.length > 1) {
            els[1].textContent = (45 + Math.floor(Math.random() * 5)) + 'ms';
        }
    }, 2000);
    
    // 模拟今日分析次数增加
    setInterval(() => {
        const els = document.querySelectorAll('.ai-stat-value');
        if (els.length > 3) {
            const current = parseInt(els[3].textContent.replace(',', ''));
            els[3].textContent = (current + 1).toLocaleString() + '次';
        }
    }, 5000);
}
