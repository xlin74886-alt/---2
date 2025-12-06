// 历史记录页面脚本

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initTime();
    initFilters();
    initHistoryChart();
    generateTableData();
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

// 初始化筛选器
function initFilters() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    document.getElementById('startTime').value = formatDateTimeLocal(yesterday);
    document.getElementById('endTime').value = formatDateTimeLocal(now);
}

function formatDateTimeLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// 历史图表数据
let historyChartData = {
    time: [],
    bearingTemp: [],
    gearboxTemp: [],
    gearboxVib: [],
    bearingDisp: [],
    power: []
};

// 初始化历史图表
function initHistoryChart() {
    // 生成24小时的模拟数据
    const points = 96; // 每15分钟一个点
    const now = new Date();
    
    for (let i = points - 1; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 15 * 60 * 1000);
        historyChartData.time.push(time);
        // 轴承温度 48-55°C
        historyChartData.bearingTemp.push(48 + Math.random() * 7 + Math.sin(i / 10) * 3);
        // 齿轮箱油温 43-48°C
        historyChartData.gearboxTemp.push(43 + Math.random() * 5 + Math.sin(i / 12) * 2);
        // 齿轮箱振动 2.2-2.8 mm/s
        historyChartData.gearboxVib.push(2.2 + Math.random() * 0.6 + Math.sin(i / 8) * 0.3);
        // 轴承位移 20-30 μm
        historyChartData.bearingDisp.push(20 + Math.random() * 10 + Math.sin(i / 5) * 2);
        // 有功功率 1900-2000 kW
        historyChartData.power.push(1900 + Math.random() * 100 + Math.sin(i / 15) * 50);
    }
    
    drawHistoryChart();
}

function drawHistoryChart() {
    const canvas = document.getElementById('historyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = 300 * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = 300;
    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(168, 216, 240, 0.15)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }
    
    for (let i = 0; i <= 6; i++) {
        const x = padding.left + (chartWidth / 6) * i;
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, height - padding.bottom);
        ctx.stroke();
    }
    
    // 绘制时间轴标签
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    
    for (let i = 0; i <= 6; i++) {
        const x = padding.left + (chartWidth / 6) * i;
        const dataIndex = Math.floor((historyChartData.time.length - 1) * i / 6);
        const time = historyChartData.time[dataIndex];
        const label = `${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`;
        ctx.fillText(label, x, height - padding.bottom + 20);
    }
    
    // 获取启用的数据线
    const activeToggles = document.querySelectorAll('.chart-toggle.active');
    const activeCharts = Array.from(activeToggles).map(btn => btn.dataset.chart);
    
    // 绘制数据线
    const dataLength = historyChartData.time.length;
    const stepX = chartWidth / (dataLength - 1);
    
    if (activeCharts.includes('bearingTemp')) {
        drawDataLine(ctx, historyChartData.bearingTemp, stepX, padding, chartWidth, chartHeight, 40, 70, '#e07c7c', 2);
    }
    
    if (activeCharts.includes('gearboxVib')) {
        drawDataLine(ctx, historyChartData.gearboxVib, stepX, padding, chartWidth, chartHeight, 0, 5, '#7ec8e3', 2);
    }
    
    if (activeCharts.includes('bearingDisp')) {
        drawDataLine(ctx, historyChartData.bearingDisp, stepX, padding, chartWidth, chartHeight, 0, 50, '#a8d8f0', 2);
    }
    
    if (activeCharts.includes('power')) {
        // 功率值较大，归一化处理 (1500-2200 kW)
        drawDataLine(ctx, historyChartData.power, stepX, padding, chartWidth, chartHeight, 1500, 2200, '#5fb894', 2);
    }
}

function drawDataLine(ctx, data, stepX, padding, chartWidth, chartHeight, minVal, maxVal, color, lineWidth) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    data.forEach((value, index) => {
        const x = padding.left + index * stepX;
        const normalized = (value - minVal) / (maxVal - minVal);
        const y = padding.top + chartHeight - (normalized * chartHeight);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();
}

// 生成表格数据
let currentPage = 1;
const rowsPerPage = 20;
let tableData = [];

function generateTableData() {
    tableData = [];
    const now = new Date();
    
    for (let i = 0; i < 200; i++) {
        const time = new Date(now.getTime() - i * 5 * 60 * 1000);
        tableData.push({
            time: time,
            bearingTemp: (48 + Math.random() * 7).toFixed(1),
            gearboxTemp: (43 + Math.random() * 5).toFixed(1),
            gearboxVib: (2.2 + Math.random() * 0.6).toFixed(2),
            bearingDisp: (20 + Math.random() * 10).toFixed(1),
            power: Math.floor(1900 + Math.random() * 100),
            status: Math.random() > 0.05 ? 'normal' : 'warning'
        });
    }
    
    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('dataTableBody');
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageData = tableData.slice(start, end);
    
    tbody.innerHTML = pageData.map(row => `
        <tr>
            <td>${formatDateTime(row.time)}</td>
            <td>${row.bearingTemp}</td>
            <td>${row.gearboxTemp}</td>
            <td>${row.gearboxVib}</td>
            <td>${row.bearingDisp}</td>
            <td>${row.power}</td>
            <td><span class="status-badge ${row.status}">${row.status === 'normal' ? '正常' : '异常'}</span></td>
        </tr>
    `).join('');
    
    const totalPages = Math.ceil(tableData.length / rowsPerPage);
    document.getElementById('pageInfo').textContent = `第 ${currentPage} 页 / 共 ${totalPages} 页`;
}

function formatDateTime(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 事件监听器
function setupEventListeners() {
    // 图表切换按钮
    document.querySelectorAll('.chart-toggle').forEach(btn => {
        btn.addEventListener('click', function() {
            this.classList.toggle('active');
            drawHistoryChart();
        });
    });
    
    // 查询按钮
    document.getElementById('queryBtn').addEventListener('click', () => {
        console.log('执行查询');
        // 这里可以添加实际的查询逻辑
        generateTableData();
    });
    
    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', () => {
        initFilters();
        document.getElementById('timeRange').value = '24h';
        document.getElementById('dataType').value = 'all';
    });
    
    // 分页按钮
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(tableData.length / rowsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
        }
    });
    
    // 导出按钮
    document.getElementById('exportBtn').addEventListener('click', () => {
        exportToCSV();
    });
    
    // 时间范围选择
    document.getElementById('timeRange').addEventListener('change', function() {
        if (this.value !== 'custom') {
            updateTimeRange(this.value);
        }
    });
}

function updateTimeRange(range) {
    const now = new Date();
    let start = new Date();
    
    switch(range) {
        case '1h':
            start = new Date(now.getTime() - 60 * 60 * 1000);
            break;
        case '6h':
            start = new Date(now.getTime() - 6 * 60 * 60 * 1000);
            break;
        case '24h':
            start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            break;
        case '7d':
            start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
        case '30d':
            start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
    }
    
    document.getElementById('startTime').value = formatDateTimeLocal(start);
    document.getElementById('endTime').value = formatDateTimeLocal(now);
}

// 导出CSV
function exportToCSV() {
    let csv = '时间,轴承温度(°C),齿轮箱油温(°C),齿轮箱振动(mm/s),轴承位移(μm),有功功率(kW),状态\n';
    
    tableData.forEach(row => {
        csv += `${formatDateTime(row.time)},${row.bearingTemp},${row.gearboxTemp},${row.gearboxVib},${row.bearingDisp},${row.power},${row.status === 'normal' ? '正常' : '异常'}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `风机监测数据_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    console.log('CSV导出成功');
}

// 响应窗口大小变化
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        drawHistoryChart();
    }, 250);
});

console.log('📊 历史记录页面已加载');
