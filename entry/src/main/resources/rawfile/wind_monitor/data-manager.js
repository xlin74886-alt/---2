/**
 * 数据管理工具
 * 提供数据导出、导入、备份、清理等功能
 */

// ============ 数据导出 ============

/**
 * 导出所有告警数据
 */
function exportAlertData() {
    try {
        const data = {
            // 告警规则
            alertRules: JSON.parse(localStorage.getItem('alertRules') || '[]'),
            
            // 联系人列表
            alertContacts: JSON.parse(localStorage.getItem('alertContacts') || '[]'),
            
            // 邮件日志（最近50条）
            emailLogs: JSON.parse(localStorage.getItem('emailLogs') || '[]'),
            
            // 告警历史
            alertHistory: JSON.parse(localStorage.getItem('alertHistory') || '[]'),
            
            // 元数据
            metadata: {
                exportTime: new Date().toISOString(),
                version: '1.0',
                appName: 'DAYU800 风机监控系统',
                dataType: 'alert_data'
            }
        };
        
        // 生成文件名
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `alert_data_${timestamp}.json`;
        
        // 创建 Blob
        const blob = new Blob([JSON.stringify(data, null, 2)], 
            { type: 'application/json;charset=utf-8' });
        
        // 下载
        downloadFile(blob, filename);
        
        console.log('✅ 告警数据导出成功:', filename);
        showToast('数据导出成功！', 'success');
        
        return true;
    } catch (e) {
        console.error('❌ 数据导出失败:', e);
        showToast('导出失败: ' + e.message, 'error');
        return false;
    }
}

/**
 * 导出叶片检测历史
 */
function exportBladeData() {
    try {
        const data = {
            // 检测历史
            bladeInspectionHistory: JSON.parse(
                localStorage.getItem('bladeInspectionHistory') || '[]'
            ),
            
            // 最后上传信息
            lastUpload: {
                fileName: localStorage.getItem('lastUploadedFileName'),
                time: localStorage.getItem('lastUploadedTime')
            },
            
            // 元数据
            metadata: {
                exportTime: new Date().toISOString(),
                version: '1.0',
                appName: 'DAYU800 风机监控系统',
                dataType: 'blade_inspection_data'
            }
        };
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `blade_data_${timestamp}.json`;
        
        const blob = new Blob([JSON.stringify(data, null, 2)], 
            { type: 'application/json;charset=utf-8' });
        
        downloadFile(blob, filename);
        
        console.log('✅ 叶片数据导出成功:', filename);
        showToast('数据导出成功！', 'success');
        
        return true;
    } catch (e) {
        console.error('❌ 数据导出失败:', e);
        showToast('导出失败: ' + e.message, 'error');
        return false;
    }
}

/**
 * 导出所有数据
 */
function exportAllData() {
    try {
        const data = {
            // 告警数据
            alerts: {
                rules: JSON.parse(localStorage.getItem('alertRules') || '[]'),
                contacts: JSON.parse(localStorage.getItem('alertContacts') || '[]'),
                logs: JSON.parse(localStorage.getItem('emailLogs') || '[]'),
                history: JSON.parse(localStorage.getItem('alertHistory') || '[]')
            },
            
            // 叶片检测数据
            bladeInspection: {
                history: JSON.parse(localStorage.getItem('bladeInspectionHistory') || '[]'),
                lastFileName: localStorage.getItem('lastUploadedFileName'),
                lastTime: localStorage.getItem('lastUploadedTime')
            },
            
            // 其他可能的数据...
            
            // 元数据
            metadata: {
                exportTime: new Date().toISOString(),
                version: '1.0',
                appName: 'DAYU800 风机监控系统',
                dataType: 'full_backup'
            }
        };
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `full_backup_${timestamp}.json`;
        
        const blob = new Blob([JSON.stringify(data, null, 2)], 
            { type: 'application/json;charset=utf-8' });
        
        downloadFile(blob, filename);
        
        console.log('✅ 完整数据导出成功:', filename);
        showToast('完整备份成功！', 'success');
        
        return true;
    } catch (e) {
        console.error('❌ 数据导出失败:', e);
        showToast('导出失败: ' + e.message, 'error');
        return false;
    }
}

// ============ 数据导入 ============

/**
 * 导入告警数据
 */
function importAlertData(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            
            // 验证数据格式
            if (!data.metadata || data.metadata.dataType !== 'alert_data') {
                throw new Error('数据格式不正确，这不是告警数据文件');
            }
            
            // 确认导入
            if (!confirm('确定要导入数据吗？这将覆盖当前的告警规则和联系人！')) {
                return;
            }
            
            // 导入数据
            if (data.alertRules) {
                localStorage.setItem('alertRules', JSON.stringify(data.alertRules));
            }
            if (data.alertContacts) {
                localStorage.setItem('alertContacts', JSON.stringify(data.alertContacts));
            }
            if (data.emailLogs) {
                localStorage.setItem('emailLogs', JSON.stringify(data.emailLogs));
            }
            if (data.alertHistory) {
                localStorage.setItem('alertHistory', JSON.stringify(data.alertHistory));
            }
            
            console.log('✅ 数据导入成功');
            showToast('数据导入成功！页面将刷新...', 'success');
            
            // 刷新页面
            setTimeout(() => {
                location.reload();
            }, 1500);
            
        } catch (e) {
            console.error('❌ 数据导入失败:', e);
            showToast('导入失败: ' + e.message, 'error');
        }
    };
    
    reader.onerror = () => {
        console.error('❌ 文件读取失败');
        showToast('文件读取失败', 'error');
    };
    
    reader.readAsText(file);
}

/**
 * 导入叶片检测数据
 */
function importBladeData(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            
            // 验证数据格式
            if (!data.metadata || data.metadata.dataType !== 'blade_inspection_data') {
                throw new Error('数据格式不正确，这不是叶片检测数据文件');
            }
            
            // 确认导入
            if (!confirm('确定要导入数据吗？这将覆盖当前的检测历史！')) {
                return;
            }
            
            // 导入数据
            if (data.bladeInspectionHistory) {
                localStorage.setItem('bladeInspectionHistory', 
                    JSON.stringify(data.bladeInspectionHistory));
            }
            if (data.lastUpload && data.lastUpload.fileName) {
                localStorage.setItem('lastUploadedFileName', data.lastUpload.fileName);
            }
            if (data.lastUpload && data.lastUpload.time) {
                localStorage.setItem('lastUploadedTime', data.lastUpload.time);
            }
            
            console.log('✅ 数据导入成功');
            showToast('数据导入成功！页面将刷新...', 'success');
            
            setTimeout(() => {
                location.reload();
            }, 1500);
            
        } catch (e) {
            console.error('❌ 数据导入失败:', e);
            showToast('导入失败: ' + e.message, 'error');
        }
    };
    
    reader.readAsText(file);
}

/**
 * 导入完整备份
 */
function importFullBackup(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            
            // 验证数据格式
            if (!data.metadata || data.metadata.dataType !== 'full_backup') {
                throw new Error('数据格式不正确，这不是完整备份文件');
            }
            
            // 确认导入
            if (!confirm('确定要导入完整备份吗？这将覆盖所有当前数据！')) {
                return;
            }
            
            // 导入告警数据
            if (data.alerts) {
                if (data.alerts.rules) {
                    localStorage.setItem('alertRules', JSON.stringify(data.alerts.rules));
                }
                if (data.alerts.contacts) {
                    localStorage.setItem('alertContacts', JSON.stringify(data.alerts.contacts));
                }
                if (data.alerts.logs) {
                    localStorage.setItem('emailLogs', JSON.stringify(data.alerts.logs));
                }
                if (data.alerts.history) {
                    localStorage.setItem('alertHistory', JSON.stringify(data.alerts.history));
                }
            }
            
            // 导入叶片检测数据
            if (data.bladeInspection) {
                if (data.bladeInspection.history) {
                    localStorage.setItem('bladeInspectionHistory', 
                        JSON.stringify(data.bladeInspection.history));
                }
                if (data.bladeInspection.lastFileName) {
                    localStorage.setItem('lastUploadedFileName', 
                        data.bladeInspection.lastFileName);
                }
                if (data.bladeInspection.lastTime) {
                    localStorage.setItem('lastUploadedTime', 
                        data.bladeInspection.lastTime);
                }
            }
            
            console.log('✅ 完整备份导入成功');
            showToast('完整备份导入成功！页面将刷新...', 'success');
            
            setTimeout(() => {
                location.reload();
            }, 1500);
            
        } catch (e) {
            console.error('❌ 数据导入失败:', e);
            showToast('导入失败: ' + e.message, 'error');
        }
    };
    
    reader.readAsText(file);
}

// ============ 数据清理 ============

/**
 * 清理过期的邮件日志（保留最近30天）
 */
function cleanOldEmailLogs(days = 30) {
    try {
        const logs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
        const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
        
        const filtered = logs.filter(log => log.timestamp > cutoffTime);
        
        localStorage.setItem('emailLogs', JSON.stringify(filtered));
        
        const removed = logs.length - filtered.length;
        console.log(`✅ 清理了 ${removed} 条过期邮件日志`);
        
        return removed;
    } catch (e) {
        console.error('❌ 清理失败:', e);
        return 0;
    }
}

/**
 * 清理过期的告警历史
 */
function cleanOldAlertHistory(days = 30) {
    try {
        const history = JSON.parse(localStorage.getItem('alertHistory') || '[]');
        const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
        
        const filtered = history.filter(alert => alert.timestamp > cutoffTime);
        
        localStorage.setItem('alertHistory', JSON.stringify(filtered));
        
        const removed = history.length - filtered.length;
        console.log(`✅ 清理了 ${removed} 条过期告警记录`);
        
        return removed;
    } catch (e) {
        console.error('❌ 清理失败:', e);
        return 0;
    }
}

// ============ 存储容量监控 ============

/**
 * 获取 localStorage 使用情况
 */
function getStorageStats() {
    let totalSize = 0;
    const details = {};
    
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            const value = localStorage.getItem(key);
            const size = new Blob([value]).size;
            totalSize += size;
            details[key] = {
                size: size,
                sizeKB: (size / 1024).toFixed(2),
                items: 0
            };
            
            // 尝试解析 JSON 计算条目数
            try {
                const parsed = JSON.parse(value);
                if (Array.isArray(parsed)) {
                    details[key].items = parsed.length;
                }
            } catch (e) {
                // 不是 JSON 数组
            }
        }
    }
    
    return {
        totalSize: totalSize,
        totalSizeKB: (totalSize / 1024).toFixed(2),
        totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
        limit: 5 * 1024 * 1024, // 5MB 估计值
        limitMB: 5,
        usagePercent: ((totalSize / (5 * 1024 * 1024)) * 100).toFixed(2),
        details: details
    };
}

/**
 * 显示存储统计信息
 */
function showStorageStats() {
    const stats = getStorageStats();
    
    console.log('📊 localStorage 使用情况:');
    console.log(`总计: ${stats.totalSizeMB} MB / ${stats.limitMB} MB (${stats.usagePercent}%)`);
    console.log('详细:');
    
    for (let key in stats.details) {
        const detail = stats.details[key];
        console.log(`  ${key}: ${detail.sizeKB} KB (${detail.items} 条)`);
    }
    
    return stats;
}

// ============ 工具函数 ============

/**
 * 下载文件
 */
function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * 显示提示消息
 */
function showToast(message, type = 'info') {
    // 如果页面有 toast 组件就用，否则用 alert
    if (typeof window.showToast === 'function') {
        window.showToast(message, type);
    } else {
        alert(message);
    }
}

// ============ 自动清理 ============

/**
 * 初始化自动清理（每天执行一次）
 */
function initAutoClean() {
    // 检查上次清理时间
    const lastClean = localStorage.getItem('lastAutoCleanTime');
    const now = Date.now();
    
    if (!lastClean || (now - parseInt(lastClean)) > 24 * 60 * 60 * 1000) {
        console.log('🧹 执行自动清理...');
        
        const removedLogs = cleanOldEmailLogs(30);
        const removedAlerts = cleanOldAlertHistory(30);
        
        console.log(`✅ 自动清理完成: 邮件日志 ${removedLogs} 条, 告警记录 ${removedAlerts} 条`);
        
        localStorage.setItem('lastAutoCleanTime', now.toString());
    }
}

// 页面加载时执行自动清理
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        initAutoClean();
    });
}

// ============ 导出全局函数 ============
if (typeof window !== 'undefined') {
    window.DataManager = {
        // 导出
        exportAlertData,
        exportBladeData,
        exportAllData,
        
        // 导入
        importAlertData,
        importBladeData,
        importFullBackup,
        
        // 清理
        cleanOldEmailLogs,
        cleanOldAlertHistory,
        
        // 统计
        getStorageStats,
        showStorageStats
    };
}
