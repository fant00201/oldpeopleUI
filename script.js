// ==================== 全局变量 ====================
let currentTemperature = 26;
let emergencyReadyToCall = false;
let currentFunctionSubview = '';

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    updateTime();
    updateDate();
    updateWeather();
    updateAlmanac();
    updateCareHighlight();
    setInterval(updateTime, 1000);
    setInterval(updateWeather, 600000);
    setInterval(updateAlmanac, 1800000);
    setInterval(updateCareHighlight, 60000);
    initKeyboardCards();
});

// ==================== 时间更新 ====================
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('currentTime').textContent = `${hours}:${minutes}`;
}

function updateDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekday = weekdays[now.getDay()];
    const lunarText = getLunarDateString(now);

    const dateInfoEl = document.getElementById('dateInfo');
    const lunarInfoEl = document.getElementById('lunarInfo');
    if (dateInfoEl) {
        dateInfoEl.textContent = `${year}年${month}月${date}日 ${weekday}`;
    }
    if (lunarInfoEl) {
        lunarInfoEl.textContent = lunarText;
    }
}

// ==================== 农历转换（1900-2100） ====================
const lunarInfo = [
    0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
    0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
    0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
    0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
    0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
    0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5d0, 0x14573, 0x052d0, 0x0a9a8, 0x0e950, 0x06aa0,
    0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
    0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
    0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
    0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
    0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
    0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
    0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
    0x05aa0, 0x076a3, 0x096d0, 0x04bd7, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
    0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
    0x14b63
];

const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];

function getLunarDateString(date) {
    const baseDate = new Date(1900, 0, 31);
    let offset = Math.floor((date - baseDate) / 86400000);
    let year = 1900;
    let month = 1;
    let day = 1;

    for (let i = 0; i < lunarInfo.length; i++) {
        const yearDays = getLunarYearDays(year);
        if (offset < yearDays) {
            break;
        }
        offset -= yearDays;
        year++;
    }

    const leapMonth = getLeapMonth(year);
    let isLeap = false;
    while (offset >= 0) {
        let monthDays = getLunarMonthDays(year, month);
        if (leapMonth > 0 && month === leapMonth + 1 && !isLeap) {
            month--;
            isLeap = true;
            monthDays = getLeapMonthDays(year);
        }

        if (offset < monthDays) {
            day = offset + 1;
            break;
        }

        offset -= monthDays;
        if (isLeap && month === leapMonth) {
            isLeap = false;
        }
        month++;
    }

    const monthText = (isLeap ? '闰' : '') + lunarMonths[month - 1] + '月';
    const dayText = lunarDays[day - 1];
    return `农历${monthText}${dayText}`;
}

function getLunarYearDays(year) {
    let sum = 348;
    const info = lunarInfo[year - 1900];
    for (let i = 0x8000; i > 0x8; i >>= 1) {
        sum += (info & i) ? 1 : 0;
    }
    return sum + getLeapMonthDays(year);
}

function getLeapMonth(year) {
    return lunarInfo[year - 1900] & 0xf;
}

function getLeapMonthDays(year) {
    const info = lunarInfo[year - 1900];
    if (getLeapMonth(year)) {
        return (info & 0x10000) ? 30 : 29;
    }
    return 0;
}

function getLunarMonthDays(year, month) {
    const info = lunarInfo[year - 1900];
    return (info & (0x10000 >> month)) ? 30 : 29;
}

// ==================== 页面导航 ====================
function navigateTo(page) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });

    // 显示目标页面
    const targetPage = document.getElementById(page + 'Page');
    if (targetPage) {
        targetPage.classList.add('active');
        resetScrollToTop(targetPage);
    }

}

function resetScrollToTop(targetPage) {
    const mainContainer = document.querySelector('.main-container');

    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (mainContainer) {
        mainContainer.scrollTop = 0;
    }
    if (targetPage) {
        targetPage.scrollTop = 0;
    }

    requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        if (mainContainer) {
            mainContainer.scrollTop = 0;
        }
        if (targetPage) {
            targetPage.scrollTop = 0;
            targetPage.scrollIntoView({ block: 'start', behavior: 'auto' });
        }
    });
}

function initKeyboardCards() {
    document.querySelectorAll('.function-card[role="button"]').forEach(card => {
        card.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                this.click();
            }
        });
    });

    document.querySelectorAll('.peace-entry[role="button"]').forEach(entry => {
        entry.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                this.click();
            }
        });
    });
}

function openFunctionModal() {
    const modal = document.getElementById('functionModal');
    if (!modal) {
        return;
    }
    backToFunctionMenu();
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
}

function closeFunctionModal() {
    const modal = document.getElementById('functionModal');
    if (!modal) {
        return;
    }
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
}

function openFunctionSubview(type) {
    const menu = document.getElementById('functionMenuView');
    const subview = document.getElementById('functionSubView');
    const title = document.getElementById('functionSubTitle');
    const titleMap = {
        light: '灯光控制',
        temperature: '温度控制',
        curtain: '窗帘控制',
        security: '安全监控'
    };

    document.querySelectorAll('.function-sub-content').forEach(el => {
        el.style.display = 'none';
    });

    const target = document.getElementById(`${type}SubView`);
    if (!menu || !subview || !target) {
        return;
    }

    menu.style.display = 'none';
    subview.style.display = 'block';
    subview.setAttribute('aria-hidden', 'false');
    target.style.display = 'block';
    currentFunctionSubview = type;
    title.textContent = titleMap[type] || '功能';

    if (type === 'temperature') {
        const modalTemp = document.getElementById('tempValueModal');
        if (modalTemp) {
            modalTemp.textContent = currentTemperature;
        }
    }
}

function backToFunctionMenu() {
    const menu = document.getElementById('functionMenuView');
    const subview = document.getElementById('functionSubView');
    if (menu) {
        menu.style.display = 'grid';
    }
    if (subview) {
        subview.style.display = 'none';
        subview.setAttribute('aria-hidden', 'true');
    }
    currentFunctionSubview = '';
}

function updateWeather() {
    const textEl = document.getElementById('weatherText');
    const tempEl = document.getElementById('weatherTemp');
    if (!textEl || !tempEl) {
        return;
    }

    const hour = new Date().getHours();
    let weatherText = '晴天';
    let weatherIcon = '☀️';
    let temperature = '25°C';

    if (hour >= 18 || hour < 6) {
        weatherText = '夜间多云';
        weatherIcon = '🌙';
        temperature = '22°C';
    } else if (hour >= 6 && hour < 10) {
        weatherText = '上午晴朗';
        weatherIcon = '🌤️';
        temperature = '24°C';
    } else if (hour >= 10 && hour < 16) {
        weatherText = '晴间多云';
        weatherIcon = '⛅';
        temperature = '27°C';
    }

    textEl.textContent = weatherText;
    tempEl.textContent = temperature;

    const weatherIconEl = document.querySelector('.status-weather .weather-icon');
    if (weatherIconEl) {
        weatherIconEl.textContent = weatherIcon;
    }
}

function updateCareHighlight() {
    const textEl = document.getElementById('careHighlightText');
    const periodEl = document.getElementById('carePeriod');
    const nextTaskEl = document.getElementById('careNextTask');
    const statusEl = document.getElementById('careStatus');
    if (!textEl || !periodEl || !nextTaskEl || !statusEl) {
        return;
    }

    const hour = new Date().getHours();
    let period = '';
    let text = '';
    let nextTask = '';
    let status = '一切正常';

    if (hour >= 6 && hour < 12) {
        period = '上午关怀';
        text = '建议早餐后活动 10 分钟，保持室内通风，按计划关注午间状态。';
        nextTask = '12:30 午间休息提醒';
    } else if (hour >= 12 && hour < 18) {
        period = '下午关怀';
        text = '午后以轻松休息为主，适当补水，系统将继续监测家中安全状态。';
        nextTask = '17:30 晚餐前提醒';
    } else if (hour >= 18 && hour < 22) {
        period = '晚间关怀';
        text = '晚间请放慢节奏，按时服药，减少频繁走动，准备安心休息。';
        nextTask = '20:00 服药提醒';
        status = '重点关注服药';
    } else {
        period = '夜间关怀';
        text = '夜间已开启安静守护模式，紧急呼叫与安全监测持续在线。';
        nextTask = '次日 08:00 早间提醒';
        status = '夜间守护中';
    }

    periodEl.textContent = period;
    textEl.textContent = text;
    nextTaskEl.textContent = nextTask;
    statusEl.textContent = status;
}

function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function updateAlmanac() {
    const yiEl = document.getElementById('almanacYi');
    const jiEl = document.getElementById('almanacJi');
    const termEl = document.getElementById('almanacTerm');
    if (!yiEl || !jiEl || !termEl) {
        return;
    }

    const today = getTodayDateString();

    // 演示模式：本地内置黄历，避免网络/跨域导致答辩失败
    const localAlmanacByDate = {
        '2026-05-21': {
        term: '小满',
        yi: '祈福、祭祀、结亲、开市、交易',
        ji: '服药、求医、栽种、动土、迁移'
        }
    };

    const defaultAlmanac = {
        term: '小满',
        yi: '祈福、祭祀、结亲、开市、交易',
        ji: '服药、求医、栽种、动土、迁移'
    };

    const data = localAlmanacByDate[today] || defaultAlmanac;
    termEl.textContent = data.term;
    yiEl.textContent = data.yi;
    jiEl.textContent = data.ji;
}

// ==================== Toast 提示 ====================
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ==================== 灯光控制 ====================
function toggleDevice(btn) {
    btn.classList.toggle('active');

    const deviceName = btn.getAttribute('data-device');
    const isActive = btn.classList.contains('active');
    const statusText = btn.querySelector('.device-status');

    if (isActive) {
        statusText.textContent = '已开启';
        showToast(`${deviceName}已打开`);
    } else {
        statusText.textContent = '已关闭';
        showToast(`${deviceName}已关闭`);
    }
}

// ==================== 温度控制 ====================
function adjustTemperature(delta) {
    currentTemperature += delta;

    // 限制温度范围
    if (currentTemperature < 16) {
        currentTemperature = 16;
        showToast('温度已到最低值');
        return;
    }

    if (currentTemperature > 32) {
        currentTemperature = 32;
        showToast('温度已到最高值');
        return;
    }

    const tempValue = document.getElementById('tempValue');
    if (tempValue) {
        tempValue.textContent = currentTemperature;
    }

    const modalTempValue = document.getElementById('tempValueModal');
    if (modalTempValue) {
        modalTempValue.textContent = currentTemperature;
    }

    const action = delta > 0 ? '升高' : '降低';
    showToast(`温度已${action}至${currentTemperature}度`);
}

function adjustTemperatureModal(delta) {
    adjustTemperature(delta);
}

// ==================== 窗帘控制 ====================
function controlCurtain(action) {
    const actions = {
        'open': '窗帘已打开',
        'close': '窗帘已关闭',
        'half': '窗帘已打开到一半',
        'stop': '窗帘已停止'
    };

    if (actions[action]) {
        showToast(actions[action]);
    }
}

// ==================== 场景模式 ====================
function activateScene(btn, sceneName) {
    // 移除其他场景的激活状态
    document.querySelectorAll('.scene-btn').forEach(b => {
        b.classList.remove('active');
    });

    // 激活当前场景
    btn.classList.add('active');

    showToast(`已切换到${sceneName}`);
}

// ==================== 紧急呼叫 ====================
function emergencyCall() {
    const modal = document.getElementById('emergencyModal');
    const confirmBtn = document.getElementById('emergencyConfirmBtn');
    const hint = document.getElementById('emergencyHint');

    emergencyReadyToCall = false;
    confirmBtn.disabled = true;
    hint.textContent = '系统将联系紧急联系人，并提示当前可能需要帮助。请先确认，再联系。';

    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
}

function closeEmergencyModal() {
    const modal = document.getElementById('emergencyModal');
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
}

function acknowledgeEmergencyCall() {
    const confirmBtn = document.getElementById('emergencyConfirmBtn');
    const hint = document.getElementById('emergencyHint');

    emergencyReadyToCall = true;
    confirmBtn.disabled = false;
    hint.textContent = '已确认需要帮助，请点击“立即联系”。';
}

function confirmEmergencyCall() {
    if (!emergencyReadyToCall) {
        showToast('请先点击“我确认需要帮助”');
        return;
    }

    closeEmergencyModal();
    showToast('正在联系紧急联系人，请稍候...');

    // 模拟拨打电话过程
    setTimeout(() => {
        showToast('已成功联系家人和紧急联系人');
    }, 3000);
}

// ==================== 健康数据更新（模拟） ====================
// 实际应用中，这些数据应该从健康设备获取
function updateHealthData() {
    // 这里可以添加从智能设备获取健康数据的逻辑
    console.log('健康数据已更新');
}

// 每分钟更新一次健康数据
setInterval(updateHealthData, 60000);

// ==================== 安全状态更新（模拟） ====================
// 实际应用中，这些数据应该从安防系统获取
function updateSecurityStatus() {
    // 这里可以添加从安防系统获取状态的逻辑
    console.log('安全状态已更新');
}

// 每30秒更新一次安全状态
setInterval(updateSecurityStatus, 30000);

// ==================== 键盘快捷键 ====================
document.addEventListener('keydown', function(event) {
    // ESC 键返回首页
    if (event.key === 'Escape') {
        closeEmergencyModal();
        closeFunctionModal();
        navigateTo('home');
    }

    // 数字键快速导航
    const keyNumbers = {
        '1': 'light',
        '2': 'temperature',
        '3': 'curtain',
        '4': 'security'
    };

    if (keyNumbers[event.key]) {
        navigateTo(keyNumbers[event.key]);
    }

});

// ==================== 触摸反馈（移动设备） ====================
if ('ontouchstart' in window) {
    // 为按钮添加触摸反馈
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });

        btn.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
}

// ==================== 防止长按选中文本（平板优化） ====================
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

console.log('安心管家系统已加载完成');
