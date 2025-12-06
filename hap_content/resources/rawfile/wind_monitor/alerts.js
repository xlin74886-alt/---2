// 告警设置页面脚本

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    initAlertChart();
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

// 告警趋势图表
function initAlertChart() {
    const canvas = document.getElementById('alertTrendChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 180 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 180;
    const padding = { top: 20, right: 20, bottom: 40, left: 40 };
    
    ctx.clearRect(0, 0, width, height);
    
    // 模拟30天的告警数据
    const days = 30;
    const highAlerts = Array.from({ length: days }, () => Math.floor(Math.random() * 2));
    const mediumAlerts = Array.from({ length: days }, () => Math.floor(Math.random() * 4));
    const lowAlerts = Array.from({ length: days }, () => Math.floor(Math.random() * 6));
    
    const barWidth = (width - padding.left - padding.right) / days;
    const maxHeight = height - padding.top - padding.bottom;
    const maxValue = Math.max(...highAlerts.map((h, i) => h + mediumAlerts[i] + lowAlerts[i])) || 1;
    
    for (let i = 0; i < days; i++) {
        const x = padding.left + i * barWidth;
        
        // 低级别 (底部)
        const lowHeight = (lowAlerts[i] / maxValue) * maxHeight * 0.8;
        ctx.fillStyle = '#7ec8e3';
        ctx.fillRect(x + 1, height - padding.bottom - lowHeight, barWidth - 2, lowHeight);
        
        // 中级别 (中间)
        const mediumHeight = (mediumAlerts[i] / maxValue) * maxHeight * 0.8;
        ctx.fillStyle = '#e8a86d';
        ctx.fillRect(x + 1, height - padding.bottom - lowHeight - mediumHeight, barWidth - 2, mediumHeight);
        
        // 高级别 (顶部)
        const highHeight = (highAlerts[i] / maxValue) * maxHeight * 0.8;
        ctx.fillStyle = '#e07c7c';
        ctx.fillRect(x + 1, height - padding.bottom - lowHeight - mediumHeight - highHeight, barWidth - 2, highHeight);
    }
    
    // X轴标签
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 5; i++) {
        const day = Math.floor((days - 1) * i / 4) + 1;
        const x = padding.left + ((days - 1) * i / 4) * barWidth;
        ctx.fillText(`${day}天前`, x, height - padding.bottom + 20);
    }
}

// 事件监听器
function setupEventListeners() {
    // 筛选按钮
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filterRules(filter);
        });
    });
    
    // 规则开关
    document.querySelectorAll('.toggle-switch-sm input').forEach(toggle => {
        toggle.addEventListener('change', function() {
            const ruleCard = this.closest('.rule-card');
            if (this.checked) {
                ruleCard.classList.remove('disabled');
                ruleCard.classList.add('enabled');
            } else {
                ruleCard.classList.remove('enabled');
                ruleCard.classList.add('disabled');
            }
        });
    });
    
    // 新建规则按钮
    document.getElementById('addRuleBtn').addEventListener('click', () => {
        alert('新建规则功能');
    });
    
    // 编辑按钮
    document.querySelectorAll('.btn-icon-sm').forEach(btn => {
        btn.addEventListener('click', function() {
            const ruleCard = this.closest('.rule-card');
            const ruleTitle = ruleCard.querySelector('h4').textContent;
            console.log('编辑规则:', ruleTitle);
        });
    });
}

function filterRules(filter) {
    const rules = document.querySelectorAll('.rule-card');
    
    rules.forEach(rule => {
        if (filter === 'all') {
            rule.style.display = 'block';
        } else if (filter === 'enabled') {
            rule.style.display = rule.classList.contains('enabled') ? 'block' : 'none';
        } else if (filter === 'disabled') {
            rule.style.display = rule.classList.contains('disabled') ? 'block' : 'none';
        }
    });
}

// 响应窗口大小变化
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        initAlertChart();
    }, 250);
});

console.log('🔔 告警设置页面已加载');
