/**
 * ARG System - Monitor, View Switcher, Interactive Objects & Dynamic Ambient Engine
 */

class AudioEngine {
    constructor() {
        this.ctx = null;
        this.isInitialized = false;
        
        this.humOsc = null;
        this.humGain = null;
        this.staticFilter = null;
        this.staticGain = null;
    }

    init() {
        if (this.isInitialized) return;
        
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        
        this.setupAmbientAudio();
        this.isInitialized = true;
    }

    // Инициализация непрерывного фонового аудио
    setupAmbientAudio() {
        const now = this.ctx.currentTime;

        // 1. Низкочастотный гул (Hum)
        this.humOsc = this.ctx.createOscillator();
        this.humGain = this.ctx.createGain();
        this.humOsc.type = 'sine';
        this.humOsc.frequency.setValueAtTime(50, now);
        this.humGain.gain.setValueAtTime(0.015, now);

        this.humOsc.connect(this.humGain);
        this.humGain.connect(this.ctx.destination);
        this.humOsc.start();

        // 2. Фоновый шум помех (Static Noise)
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
        this.staticGain.gain.setValueAtTime(0.008, now);

        whiteNoise.connect(this.staticFilter);
        this.staticFilter.connect(this.staticGain);
        this.staticGain.connect(this.ctx.destination);
        whiteNoise.start();
    }

    // Переключение характера фонового эмбиента под текущую локацию
    setAmbientMode(mode) {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;

        if (mode === 'archive') {
            // ЭМБИЕНТ АРХИВА: Глухой, давящий гул подвала (32 Гц) и заглушенные низкие помехи
            this.humOsc.frequency.exponentialRampToValueAtTime(32, now + 0.6);
            this.humGain.gain.linearRampToValueAtTime(0.035, now + 0.6);

            this.staticFilter.frequency.exponentialRampToValueAtTime(220, now + 0.6);
            this.staticGain.gain.linearRampToValueAtTime(0.014, now + 0.6);
        } else {
            // ЭМБИЕНТ КОМНАТЫ С ПК: Звук работающего монитора (50 Гц) и открытого пространства
            this.humOsc.frequency.exponentialRampToValueAtTime(50, now + 0.6);
            this.humGain.gain.linearRampToValueAtTime(0.015, now + 0.6);

            this.staticFilter.frequency.exponentialRampToValueAtTime(800, now + 0.6);
            this.staticGain.gain.linearRampToValueAtTime(0.008, now + 0.6);
        }
    }

    // Звук шороха одежды при переключении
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
        // Переход в Архив -> играет шорох + эмбиент переключается на подвальный
        this.btnTurnBack.addEventListener('click', () => {
            audio.playRustleOnly();
            audio.setAmbientMode('archive');
            this.viewRoom.classList.remove('active');
            this.viewArchive.classList.add('active');
        });

        // Возврат к столу -> играет шорох + эмбиент возвращается к комнатному
        this.btnTurnFront.addEventListener('click', () => {
            audio.playRustleOnly();
            audio.setAmbientMode('room');
            this.viewArchive.classList.remove('active');
            this.viewRoom.classList.add('active');
        });

        // Открытие ПК
        this.monitor.addEventListener('click', () => {
            audio.playTerminalBeep();
            this.pcModal.classList.add('active');
            this.showSystemMessage();
        });

        this.btnClosePc.addEventListener('click', () => {
            this.pcModal.classList.remove('active');
        });

        // Открытие документов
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
            <p style="font-size: 20px; font-weight: bold; color: #00ff66; margin: 10px 0;">03.08.2026 // 00:00 UTC</p>
            <br>
            <p>> Не предпринимайте попыток отключения терминала.</p>
            <p class="blink-cursor">> Ожидание передачи сигнала... _</p>
        `;
    }
}

const screen = new MonitorSystem('screen');
const nav = new NavigationSystem();