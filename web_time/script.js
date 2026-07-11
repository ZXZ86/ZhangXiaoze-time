let currentTimezone = 'local';

let timerInterval = null;
let timerStartTime = 0;
let timerElapsed = 0;
let timerRunning = false;

function updateClock() {
    const now = new Date();
    let hours, minutes, seconds;

    if (currentTimezone === 'local') {
        hours = now.getHours();
        minutes = now.getMinutes();
        seconds = now.getSeconds();
    } else {
        const options = { timeZone: currentTimezone, hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false };
        const timeStr = now.toLocaleTimeString('zh-CN', options);
        const [h, m, s] = timeStr.split(':');
        hours = parseInt(h);
        minutes = parseInt(m);
        seconds = parseInt(s);
    }

    const hourDegrees = ((hours % 12) / 12) * 360 + (minutes / 60) * 30;
    const minuteDegrees = (minutes / 60) * 360 + (seconds / 60) * 6;
    const secondDegrees = (seconds / 60) * 360;

    document.getElementById('hourHand').style.transform = `rotate(${hourDegrees}deg)`;
    document.getElementById('minuteHand').style.transform = `rotate(${minuteDegrees}deg)`;
    document.getElementById('secondHand').style.transform = `rotate(${secondDegrees}deg)`;

    document.getElementById('hour').textContent = hours.toString().padStart(2, '0');
    document.getElementById('minute').textContent = minutes.toString().padStart(2, '0');
    document.getElementById('second').textContent = seconds.toString().padStart(2, '0');

    let date, month, year, day;

    if (currentTimezone === 'local') {
        date = now.getDate();
        month = now.getMonth() + 1;
        year = now.getFullYear();
        day = now.toLocaleDateString('zh-CN', { weekday: 'long' });
    } else {
        const formatter = new Intl.DateTimeFormat('zh-CN', { 
            timeZone: currentTimezone, 
            year: 'numeric', 
            month: 'numeric', 
            day: 'numeric', 
            weekday: 'long' 
        });
        const parts = formatter.formatToParts(now);
        
        const partMap = {};
        parts.forEach(part => {
            partMap[part.type] = part.value;
        });
        
        year = parseInt(partMap.year);
        month = parseInt(partMap.month);
        date = parseInt(partMap.day);
        day = partMap.weekday;
    }

    document.getElementById('date').textContent = `${year}年${month}月${date}日 ${day}`;
}

function toggleMode(mode) {
    const clockContainer = document.getElementById('clockContainer');
    const digitalContainer = document.getElementById('digitalContainer');
    const timerContainer = document.getElementById('timerContainer');
    const buttons = document.querySelectorAll('.toggle-btn');

    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });

    clockContainer.style.display = 'none';
    digitalContainer.style.display = 'none';
    timerContainer.style.display = 'none';

    if (mode === 'clock') {
        clockContainer.style.display = 'block';
    } else if (mode === 'digital') {
        digitalContainer.style.display = 'block';
    } else if (mode === 'timer') {
        timerContainer.style.display = 'block';
    }
}

function changeColor(color) {
    document.documentElement.style.setProperty('--primary-color', color);
    document.getElementById('customColor').value = color;

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.color === color) {
            btn.classList.add('active');
        }
    });
}

function toggleTheme() {
    const body = document.body;
    const themeBtn = document.getElementById('themeBtn');

    if (body.classList.contains('dark')) {
        body.classList.remove('dark');
        themeBtn.textContent = '🌙 深色模式';
    } else {
        body.classList.add('dark');
        themeBtn.textContent = '☀️ 浅色模式';
    }
}

function toggleFullscreen(btn) {
    const body = document.body;

    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => {
            body.classList.add('fullscreen');
            document.getElementById('fullscreenBtn').textContent = '⛶ 退出全屏';
            document.getElementById('timerFullscreenBtn').textContent = '⛶ 退出全屏';
        }).catch(err => {
            console.log('无法进入全屏:', err);
        });
    } else {
        document.exitFullscreen().then(() => {
            body.classList.remove('fullscreen');
            document.getElementById('fullscreenBtn').textContent = '⛶ 全屏';
            document.getElementById('timerFullscreenBtn').textContent = '⛶ 全屏';
        }).catch(err => {
            console.log('无法退出全屏:', err);
        });
    }
}

function changeTimezone(timezone) {
    currentTimezone = timezone;
    
    document.querySelectorAll('.timezone-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.timezone === timezone) {
            btn.classList.add('active');
        }
    });
    
    updateClock();
}

function updateTimerDisplay() {
    const totalMs = timerElapsed;
    const hours = Math.floor(totalMs / (1000 * 60 * 60));
    const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((totalMs % (1000 * 60)) / 1000);
    const ms = Math.floor((totalMs % 1000) / 10);

    document.getElementById('timerHour').textContent = hours.toString().padStart(2, '0');
    document.getElementById('timerMinute').textContent = minutes.toString().padStart(2, '0');
    document.getElementById('timerSecond').textContent = seconds.toString().padStart(2, '0');
    document.getElementById('timerMs').textContent = ms.toString().padStart(2, '0');
}

function startTimer() {
    if (timerRunning) return;
    
    timerRunning = true;
    timerStartTime = Date.now() - timerElapsed;
    
    timerInterval = setInterval(() => {
        timerElapsed = Date.now() - timerStartTime;
        updateTimerDisplay();
    }, 10);

    document.getElementById('timerStart').style.display = 'none';
    document.getElementById('timerPause').style.display = 'inline-block';
}

function pauseTimer() {
    if (!timerRunning) return;
    
    timerRunning = false;
    clearInterval(timerInterval);
    
    document.getElementById('timerStart').style.display = 'inline-block';
    document.getElementById('timerPause').style.display = 'none';
}

function resetTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerElapsed = 0;
    timerStartTime = 0;
    updateTimerDisplay();
    
    document.getElementById('timerStart').style.display = 'inline-block';
    document.getElementById('timerPause').style.display = 'none';
}

document.addEventListener('fullscreenchange', () => {
    const body = document.body;
    
    if (!document.fullscreenElement) {
        body.classList.remove('fullscreen');
        document.getElementById('fullscreenBtn').textContent = '⛶ 全屏';
        document.getElementById('timerFullscreenBtn').textContent = '⛶ 全屏';
    }
});

document.addEventListener('DOMContentLoaded', () => {
    updateClock();
    setInterval(updateClock, 1000);

    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            toggleMode(e.target.dataset.mode);
        });
    });

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            changeColor(e.target.dataset.color);
        });
    });

    document.getElementById('customColor').addEventListener('input', (e) => {
        changeColor(e.target.value);
    });

    document.getElementById('themeBtn').addEventListener('click', toggleTheme);

    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);

    document.querySelectorAll('.timezone-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            changeTimezone(e.target.dataset.timezone);
        });
    });

    document.getElementById('timerStart').addEventListener('click', startTimer);
    document.getElementById('timerPause').addEventListener('click', pauseTimer);
    document.getElementById('timerReset').addEventListener('click', resetTimer);
    
    document.getElementById('timerFullscreenBtn').addEventListener('click', toggleFullscreen);
    
    updateTimerDisplay();
});