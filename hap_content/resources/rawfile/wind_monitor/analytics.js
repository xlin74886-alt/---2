// 数据分析页面脚本

document.addEventListener('DOMContentLoaded', () => {
    initTime();
    initCompareChart();
    initEnergyChart();
    initSpectrumChart();
    initHeatmap();
    initModeChart();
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

// 对比分析图表
function initCompareChart() {
    const canvas = document.getElementById('compareChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 280 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 280;
    const padding = { top: 20, right: 20, bottom: 50, left: 60 };
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 绘制柱状图
    const barData = [
        { label: '温度', current: 68.5, previous: 72.3, color: '#7ec8e3' },
        { label: '振动', current: 2.3, previous: 2.8, color: '#a8d8f0' },
        { label: '负载', current: 78, previous: 82, color: '#5fb894' },
        { label: '效率', current: 88, previous: 85, color: '#6bb6d6' }
    ];
    
    const barWidth = (width - padding.left - padding.right) / (barData.length * 3);
    const maxValue = Math.max(...barData.map(d => Math.max(d.current, d.previous)));
    
    barData.forEach((data, index) => {
        const x = padding.left + index * barWidth * 3;
        
        // 当前值
        const currentHeight = (data.current / maxValue) * (height - padding.top - padding.bottom) * 0.8;
        ctx.fillStyle = data.color;
        ctx.fillRect(x, height - padding.bottom - currentHeight, barWidth * 1.2, currentHeight);
        
        // 对比值
        const previousHeight = (data.previous / maxValue) * (height - padding.top - padding.bottom) * 0.8;
        ctx.fillStyle = data.color + '60';
        ctx.fillRect(x + barWidth * 1.4, height - padding.bottom - previousHeight, barWidth * 1.2, previousHeight);
        
        // 标签
        ctx.fillStyle = '#64748b';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(data.label, x + barWidth * 1.3, height - padding.bottom + 20);
        
        // 数值
        ctx.fillStyle = '#1e3a5f';
        ctx.font = '11px sans-serif';
        ctx.fillText(data.current.toString(), x + barWidth * 0.6, height - padding.bottom - currentHeight - 5);
    });
    
    // 图例
    ctx.fillStyle = '#7ec8e3';
    ctx.fillRect(padding.left, 10, 15, 15);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('当前周期', padding.left + 20, 21);
    
    ctx.fillStyle = '#7ec8e360';
    ctx.fillRect(padding.left + 100, 10, 15, 15);
    ctx.fillStyle = '#64748b';
    ctx.fillText('上一周期', padding.left + 120, 21);
}

// 能耗图表
function initEnergyChart() {
    const canvas = document.getElementById('energyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 150 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 150;
    const padding = 20;
    
    ctx.clearRect(0, 0, width, height);
    
    // 生成能耗数据
    const days = 7;
    const data = Array.from({ length: days }, () => 300 + Math.random() * 50);
    const stepX = (width - padding * 2) / (days - 1);
    
    // 绘制面积图
    ctx.beginPath();
    data.forEach((value, index) => {
        const x = padding + index * stepX;
        const y = height - padding - ((value - 250) / 100) * (height - padding * 2);
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    // 填充渐变
    ctx.lineTo(width - padding, height - padding);
    ctx.lineTo(padding, height - padding);
    ctx.closePath();
    
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(107, 182, 214, 0.3)');
    gradient.addColorStop(1, 'rgba(107, 182, 214, 0.05)');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // 绘制线条
    ctx.beginPath();
    data.forEach((value, index) => {
        const x = padding + index * stepX;
        const y = height - padding - ((value - 250) / 100) * (height - padding * 2);
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.strokeStyle = '#6bb6d6';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// 频谱分析图表
function initSpectrumChart() {
    const canvas = document.getElementById('spectrumChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 220 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 220;
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    
    ctx.clearRect(0, 0, width, height);
    
    // 绘制频谱柱状图
    const frequencies = 50;
    const barWidth = (width - padding.left - padding.right) / frequencies;
    
    for (let i = 0; i < frequencies; i++) {
        // 模拟三个轴的频谱数据
        const x = padding.left + i * barWidth;
        
        // X轴 (蓝色)
        const xHeight = Math.random() * (height - padding.top - padding.bottom) * 0.6;
        ctx.fillStyle = '#7ec8e380';
        ctx.fillRect(x, height - padding.bottom - xHeight, barWidth * 0.3, xHeight);
        
        // Y轴 (浅蓝)
        const yHeight = Math.random() * (height - padding.top - padding.bottom) * 0.5;
        ctx.fillStyle = '#a8d8f080';
        ctx.fillRect(x + barWidth * 0.33, height - padding.bottom - yHeight, barWidth * 0.3, yHeight);
        
        // Z轴 (绿色)
        const zHeight = Math.random() * (height - padding.top - padding.bottom) * 0.4;
        ctx.fillStyle = '#5fb89480';
        ctx.fillRect(x + barWidth * 0.66, height - padding.bottom - zHeight, barWidth * 0.3, zHeight);
    }
    
    // 绘制频率标签
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    [0, 25, 50, 75, 100].forEach(freq => {
        const x = padding.left + (freq / 100) * (width - padding.left - padding.right);
        ctx.fillText(`${freq}Hz`, x, height - padding.bottom + 20);
    });
}

// 温度热力图
function initHeatmap() {
    const canvas = document.getElementById('heatmapChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 200;
    const rows = 8;
    const cols = 12;
    const cellWidth = width / cols;
    const cellHeight = height / rows;
    
    ctx.clearRect(0, 0, width, height);
    
    // 绘制热力图单元格
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const value = Math.random();
            const color = getHeatmapColor(value);
            
            ctx.fillStyle = color;
            ctx.fillRect(j * cellWidth, i * cellHeight, cellWidth - 1, cellHeight - 1);
        }
    }
}

function getHeatmapColor(value) {
    // 从蓝色到红色的渐变
    const r = Math.floor(126 + value * 100);
    const g = Math.floor(200 - value * 80);
    const b = Math.floor(227 - value * 100);
    return `rgb(${r}, ${g}, ${b})`;
}

// 运行模式饼图
function initModeChart() {
    const canvas = document.getElementById('modeChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2.5;
    
    ctx.clearRect(0, 0, width, height);
    
    const data = [
        { value: 35, color: '#7ec8e3', label: '高负载' },
        { value: 50, color: '#a8d8f0', label: '正常' },
        { value: 12, color: '#5fb894', label: '低负载' },
        { value: 3, color: '#e8a86d', label: '待机' }
    ];
    
    let currentAngle = -Math.PI / 2;
    
    data.forEach(item => {
        const sliceAngle = (item.value / 100) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        
        ctx.fillStyle = item.color;
        ctx.fill();
        
        // 添加边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        currentAngle += sliceAngle;
    });
    
    // 绘制中心圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.5, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
}

// 响应窗口大小变化
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        initCompareChart();
        initEnergyChart();
        initSpectrumChart();
        initHeatmap();
        initModeChart();
    }, 250);
});

console.log('📈 数据分析页面已加载');
