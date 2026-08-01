/**
 * ARG System - Monitor, View Switcher, Interactive Objects & Dynamic Ambient Engine
 */

class AudioEngine {
    constructor() {
        this.ctx = null;
        this.isInitialized = false;

        // --- MP3 ТРЕКИ И НАСТРОЙКИ ---
        this.track1 = new Audio('assets/track1.mp3');
        this.track2 = new Audio('assets/track2.mp3');
        
        this.pauseAfterTrack1 = 60;  // 1 минута паузы после 1-го трека
        this.pauseAfterTrack2 = 120; // 2 минуты паузы после 2-го трека
        
        // --- ФОНОВЫЙ СИНТЕЗИРОВАННЫЙ ЭМБИЕНТ ---
        this.humOsc = null;
        this.humGain = null;
        this.staticFilter = null;
        this.staticGain = null;
    }

    init() {
        if (this.isInitialized) return;
        
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        
        // 1. Запуск динамического фонового гула
        this.setupAmbientHum();
        
        // 2. Настройка громкости MP3-треков (0.3)
        this.track1.volume = 0.3;
        this.track2.volume = 0.3;

        // 3. Логика чередования MP3-треков
        this.track1.addEventListener('ended', () => {
            setTimeout(() => {
                this.track2.play().catch(e => console.log(e));
            }, this.pauseAfterTrack1 * 1000);
        });

        this.track2.addEventListener('ended', () => {
            setTimeout(() => {
                this.track1.play().catch(e => console.log(e));
            }, this.pauseAfterTrack2 * 1000);
        });

        // 4. Первый запуск музыки через 1 минуту
        this.startSequence();

        this.isInitialized = true;
    }

    // Фоновый гул электричества и шума в комнате
    setupAmbientHum() {
        const now = this.ctx.currentTime;

        // Низкочастотный гул
        this.humOsc = this.ctx.createOscillator();
        this.humGain = this.ctx.createGain();
        this.humOsc.type = 'sine';
        this.humOsc.frequency.setValueAtTime(50, now);
        this.humGain.gain.setValueAtTime(0.025, now);

        this.humOsc.connect(this.humGain);
        this.humGain.connect(this.ctx.destination);
        this.humOsc.start();

        // Белый шум / шуршание эфира
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = buffer;
        whiteNoise.loop = true;

        this.staticFilter = this.ctx.createBiquadFilter();
        this.staticFilter.type = 'lowpass';
        this.staticFilter.frequency.setValueAtTime(800, now);

        this.staticGain = this.ctx.createGain();
        this.staticGain.gain.setValueAtTime(0.014, now);

        whiteNoise.connect(this.staticFilter);
        this.staticFilter.connect(this.staticGain);
        this.staticGain.connect(this.ctx.destination);
        whiteNoise.start();
    }

    // Переключение характера шума (Комната / Архив)
    setAmbientMode(mode) {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;

        if (mode === 'archive') {
            // Подвальный глухой гул
            this.humOsc.frequency.exponentialRampToValueAtTime(32, now + 0.6);
            this.humGain.gain.linearRampToValueAtTime(0.045, now + 0.6);

            this.staticFilter.frequency.exponentialRampToValueAtTime(220, now + 0.6);
            this.staticGain.gain.linearRampToValueAtTime(0.02, now + 0.6);
        } else {
            // Стандартный гул у монитора
            this.humOsc.frequency.exponentialRampToValueAtTime(50, now + 0.6);
            this.humGain.gain.linearRampToValueAtTime(0.025, now + 0.6);

            this.staticFilter.frequency.exponentialRampToValueAtTime(800, now + 0.6);
            this.staticGain.gain.linearRampToValueAtTime(0.014, now + 0.6);
        }
    }

    startSequence() {
        setTimeout(() => {
            this.track1.play().catch(e => console.log("Аудио ожидание взаимодействия:", e));
        }, 60000);
    }

    // Звук шороха при смене комнат
    playRustleOnly() {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;
        const duration = 0.5;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now);
        filter.Q.setValueAtTime(1.2, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + duration);
    }

    // Звук перелистывания бумаги
    playPaperSound() {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;
        const duration = 0.25;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2000, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + duration);
    }

    // Писк терминала
    playTerminalBeep() {
        if (!this.isInitialized) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.setValueAtTime(400, this.ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }
}

const audio = new AudioEngine();
document.addEventListener('click', () => audio.init(), { once: true });


class MonitorSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.noiseWidth = 240;
        this.noiseHeight = 180;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.renderStatic();
    }

    resize() {
        this.canvas.width = this.noiseWidth;
        this.canvas.height = this.noiseHeight;
    }

    renderStatic() {
        const imgData = this.ctx.createImageData(this.noiseWidth, this.noiseHeight);
        const data = imgData.data;
        const len = data.length;

        const loop = () => {
            for (let i = 0; i < len; i += 4) {
                const val = (Math.random() * 200 + 20) | 0;
                data[i]     = val;
                data[i + 1] = val;
                data[i + 2] = val;
                data[i + 3] = 255;
            }
            this.ctx.putImageData(imgData, 0, 0);
            requestAnimationFrame(loop);
        };
        loop();
    }
}


class NavigationSystem {
    constructor() {
        this.viewRoom = document.getElementById('view-room');
        this.viewArchive = document.getElementById('view-archive');
        
        this.btnTurnBack = document.getElementById('btn-turn-back');
        this.btnTurnFront = document.getElementById('btn-turn-front');
        
        this.monitor = document.getElementById('monitor');
        this.pcModal = document.getElementById('pc-fullscreen-modal');
        this.btnClosePc = document.getElementById('btn-close-pc');
        this.terminalBody = document.querySelector('.terminal-body');

        this.docsHotspot = document.getElementById('docs-hotspot');
        this.docsModal = document.getElementById('docs-modal');
        this.btnCloseDocs = document.getElementById('btn-close-docs');

        this.initEvents();
    }

    initEvents() {
        this.btnTurnBack.addEventListener('click', () => {
            audio.playRustleOnly();
            audio.setAmbientMode('archive'); // Переключаем на подвальный гул
            this.viewRoom.classList.remove('active');
            this.viewArchive.classList.add('active');
        });

        this.btnTurnFront.addEventListener('click', () => {
            audio.playRustleOnly();
            audio.setAmbientMode('room'); // Возвращаем гул монитора
            this.viewArchive.classList.remove('active');
            this.viewRoom.classList.add('active');
        });

        this.monitor.addEventListener('click', () => {
            audio.playTerminalBeep();
            this.pcModal.classList.add('active');
            this.showSystemMessage();
        });

        this.btnClosePc.addEventListener('click', () => {
            this.pcModal.classList.remove('active');
        });

        this.docsHotspot.addEventListener('click', () => {
            audio.playPaperSound();
            this.docsModal.classList.add('active');
        });

        this.btnCloseDocs.addEventListener('click', () => {
            audio.playPaperSound();
            this.docsModal.classList.remove('active');
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.pcModal.classList.remove('active');
                this.docsModal.classList.remove('active');
            }
        });
    }

    showSystemMessage() {
        this.terminalBody.innerHTML = `
            <p style="color: #ff3333; margin-bottom: 10px;">[КРИТИЧЕСКАЯ ОШИБКА]: СИГНАЛ ПЕРЕХВАЧЕН</p>
            <p>> СТАТУС ОБОРУДОВАНИЯ: ОФФЛАЙН</p>
            <p>> СИНХРОНИЗАЦИЯ ЧАСТОТЫ: В ПРОЦЕССЕ...</p>
            <br>
            <p style="color: #ffff33;">[УВЕДОМЛЕНИЕ]: ВОССТАНОВЛЕНИЕ КАНАЛА СВЯЗИ ЗАПЛАНИРОВАНО НА:</p>
            <p style="font-size: 20px; font-weight: bold; color: #00ff66; margin: 10px 0;">02.08.2026 // 00:00 UTC</p>
            <br>
            <p>> Не предпринимайте попыток отключения терминала.</p>
            <p class="blink-cursor">> Ожидание передачи сигнала... _</p>
        `;
    }
}

const screen = new MonitorSystem('screen');
const nav = new NavigationSystem();