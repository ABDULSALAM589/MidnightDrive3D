// ============ OPTIMIZED VIP 3D GAME ============
// ============ AUDIO SYSTEM ============
let audioCtx = null;
let masterGain = null;
let musicGain = null;
let musicOsc1 = null;
let musicOsc2 = null;
let musicFilter = null;
let musicPlaying = false;
let musicPhase = 0;
let lastMusicNote = 0;
let engineOsc = null;
let engineGain = null;
let nitroNoise = null;
let nitroGain = null;
let rainNoise = null;
let rainGain = null;
let audioInitialized = false;

function initAudio() {
    if (audioInitialized) return;
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.5;
        masterGain.connect(audioCtx.destination);
        
        // Engine sound - dual oscillator for richer sound
        engineOsc = audioCtx.createOscillator();
        const engineOsc2 = audioCtx.createOscillator();
        engineGain = audioCtx.createGain();
        const engineGain2 = audioCtx.createGain();
        const engineFilter = audioCtx.createBiquadFilter();
        
        engineOsc.type = 'sawtooth';
        engineOsc.frequency.value = 55;
        engineOsc2.type = 'triangle';
        engineOsc2.frequency.value = 57;
        
        engineFilter.type = 'lowpass';
        engineFilter.frequency.value = 800;
        engineFilter.Q.value = 2;
        
        engineGain.gain.value = 0;
        engineGain2.gain.value = 0;
        
        engineOsc.connect(engineFilter);
        engineOsc2.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(masterGain);
        engineGain2.connect(masterGain);
        
        engineOsc.start();
        engineOsc2.start();
        
        // Store for updates
        engineOsc2Ref = engineOsc2;
        engineFilterRef = engineFilter;
        
        // Nitro whoosh - filtered noise with sweep
        createNitroSound();
        
        // Rain ambience
        createRainSound();
        
        audioInitialized = true;
    } catch(e) {
        console.log('Audio init failed:', e);
    }
}

let engineOsc2Ref = null;
let engineFilterRef = null;

function createNitroSound() {
    if (!audioCtx) return;
    
    // Layer 1: Deep rumble noise
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    nitroNoise = audioCtx.createBufferSource();
    nitroNoise.buffer = buffer;
    nitroNoise.loop = true;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    filter.Q.value = 1;
    
    // Layer 2: High hiss
    const buffer2 = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data2 = buffer2.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data2[i] = (Math.random() * 2 - 1) * 0.15;
    }
    const nitroNoise2 = audioCtx.createBufferSource();
    nitroNoise2.buffer = buffer2;
    nitroNoise2.loop = true;
    
    const filter2 = audioCtx.createBiquadFilter();
    filter2.type = 'highpass';
    filter2.frequency.value = 2000;
    
    const hissGain = audioCtx.createGain();
    hissGain.gain.value = 0;
    
    nitroNoise2.connect(filter2);
    filter2.connect(hissGain);
    hissGain.connect(masterGain);
    nitroNoise2.start();
    
    nitroGain = audioCtx.createGain();
    nitroGain.gain.value = 0;
    
    nitroNoise.connect(filter);
    filter.connect(nitroGain);
    nitroGain.connect(masterGain);
    nitroNoise.start();
    
    // Store hiss for updates
    nitroHissGain = hissGain;
}

let nitroHissGain = null;

function createRainSound() {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.15;
    }
    rainNoise = audioCtx.createBufferSource();
    rainNoise.buffer = buffer;
    rainNoise.loop = true;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.5;
    
    rainGain = audioCtx.createGain();
    rainGain.gain.value = 0;
    
    rainNoise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(masterGain);
    rainNoise.start();
}

// Sound effect functions
function playSFX(type) {
    if (!audioCtx || !audioInitialized) return;
    
    switch(type) {
        case 'crash':
            playCrashSound();
            break;
        case 'coin':
            playCoinSound();
            break;
        case 'menuClick':
            playMenuClick();
            break;
        case 'boost':
            playBoostActivate();
            break;
        case 'tunnel':
            playTunnelSound();
            break;
        case 'envChange':
            playEnvChangeSound();
            break;
        case 'thunder':
            playThunderSound();
            break;
    }
}

function playThunderSound() {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * 1.5;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        const t = i / audioCtx.sampleRate;
        data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3) * 0.5;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.6, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start();
    noise.stop(audioCtx.currentTime + 1.5);
}

// ============ DYNAMIC MUSIC ============
const musicNotes = [65.41, 73.42, 82.41, 87.31, 98.00, 110.0, 123.5, 130.8];
let currentBassNote = 0;

function startMusic() {
    if (!audioCtx || musicPlaying) return;
    musicPlaying = true;
    
    musicGain = audioCtx.createGain();
    musicGain.gain.value = settings.musicVolume / 100 * 0.15;
    musicGain.connect(masterGain);
    
    musicFilter = audioCtx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 400;
    musicFilter.connect(musicGain);
    
    musicOsc1 = audioCtx.createOscillator();
    musicOsc1.type = 'sine';
    musicOsc1.frequency.value = 65.41;
    musicOsc1.connect(musicFilter);
    musicOsc1.start();
    
    musicOsc2 = audioCtx.createOscillator();
    musicOsc2.type = 'triangle';
    musicOsc2.frequency.value = 130.8;
    musicOsc2.connect(musicFilter);
    musicOsc2.start();
}

function stopMusic() {
    if (musicOsc1) { musicOsc1.stop(); musicOsc1 = null; }
    if (musicOsc2) { musicOsc2.stop(); musicOsc2 = null; }
    if (musicGain) { musicGain.disconnect(); musicGain = null; }
    musicPlaying = false;
}

function updateDynamicMusic(time) {
    if (!musicPlaying || !musicOsc1) return;
    
    // Change note every 0.5s
    if (time - lastMusicNote > 500) {
        lastMusicNote = time;
        musicPhase++;
        
        // Bass pattern - changes with speed
        const speedRatio = gameState.speed / gameState.maxSpeed;
        const noteIdx = Math.floor(musicPhase * 0.5) % musicNotes.length;
        musicOsc1.frequency.value = musicNotes[noteIdx];
        
        // Higher note follows speed
        musicOsc2.frequency.value = musicNotes[(noteIdx + 2) % musicNotes.length] * (1 + speedRatio * 0.5);
        
        // Filter opens with speed
        if (musicFilter) {
            musicFilter.frequency.value = 300 + speedRatio * 600;
        }
        
        // More intense when nitro active
        if (gameState.nitroActive && musicGain) {
            musicGain.gain.value = settings.musicVolume / 100 * 0.25;
        } else if (musicGain) {
            musicGain.gain.value = settings.musicVolume / 100 * 0.15;
        }
    }
}

function playCrashSound() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.6, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
    
    // Add noise burst
    const bufferSize = audioCtx.sampleRate * 0.3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.4;
    noise.connect(noiseGain);
    noiseGain.connect(masterGain);
    noise.start();
}

function playCoinSound() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.setValueAtTime(1200, audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
}

function playMenuClick() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 600;
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
}

function playBoostActivate() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
}

function playTunnelSound() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 1);
    gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.5);
}

function playEnvChangeSound() {
    if (!audioCtx) return;
    [400, 500, 600, 800].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + i * 0.1 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.1 + 0.2);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(audioCtx.currentTime + i * 0.1);
        osc.stop(audioCtx.currentTime + i * 0.1 + 0.2);
    });
}

function updateEngineSound() {
    if (!audioCtx || !engineOsc || !gameRunning) {
        if (engineGain) engineGain.gain.value = 0;
        return;
    }
    const speedRatio = gameState.speed / Math.max(0.5, gameState.maxSpeed);
    
    // Main oscillator - lower growl
    const freq1 = 45 + speedRatio * 180;
    engineOsc.frequency.setTargetAtTime(freq1, audioCtx.currentTime, 0.05);
    
    // Second oscillator - detuned for richness
    if (engineOsc2Ref) {
        engineOsc2Ref.frequency.setTargetAtTime(freq1 * 1.02, audioCtx.currentTime, 0.05);
    }
    
    // Filter opens with speed
    if (engineFilterRef) {
        engineFilterRef.frequency.setTargetAtTime(400 + speedRatio * 1200, audioCtx.currentTime, 0.05);
    }
    
    engineGain.gain.setTargetAtTime(0.04 + speedRatio * 0.06, audioCtx.currentTime, 0.05);
}

function updateNitroSound(active) {
    if (!audioCtx || !nitroGain) return;
    const targetVol = active ? 0.2 : 0;
    const hissVol = active ? 0.12 : 0;
    nitroGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.05);
    if (nitroHissGain) {
        nitroHissGain.gain.setTargetAtTime(hissVol, audioCtx.currentTime, 0.05);
    }
}

function updateRainSound(isRaining) {
    if (!audioCtx || !rainGain) return;
    const targetVol = isRaining ? 0.12 : 0;
    rainGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.1);
}

// Brake screech sound
let brakeNoise = null;
let brakeGain = null;
let brakeActive = false;

function createBrakeSound() {
    if (!audioCtx || brakeNoise) return;
    
    const bufferSize = audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1);
    }
    
    brakeNoise = audioCtx.createBufferSource();
    brakeNoise.buffer = buffer;
    brakeNoise.loop = true;
    
    // High pitched tire squeal
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 4500;
    filter.Q.value = 12;
    
    // Add some grit
    const filter2 = audioCtx.createBiquadFilter();
    filter2.type = 'notch';
    filter2.frequency.value = 1200;
    filter2.Q.value = 2;
    
    brakeGain = audioCtx.createGain();
    brakeGain.gain.value = 0;
    
    brakeNoise.connect(filter);
    filter.connect(filter2);
    filter2.connect(brakeGain);
    brakeGain.connect(masterGain);
    brakeNoise.start();
}

function updateBrakeSound(isBraking, speed) {
    if (!audioCtx || !brakeGain) return;
    
    if (isBraking && speed > 0.1) {
        if (!brakeActive) {
            createBrakeSound();
            brakeActive = true;
        }
        // Volume based on speed - faster = louder screech
        const vol = Math.min(0.15, speed * 0.2);
        // Pitch shifts with speed
        brakeGain.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.03);
    } else {
        brakeGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
        brakeActive = false;
    }
}

// ============ END AUDIO SYSTEM ============

let scene, camera, renderer;
let playerCar;
let trafficCars = [];

// ============ OBJECT POOLING ============
const trafficPool = [];
const MAX_POOL_SIZE = 20;

function getTrafficFromPool() {
    if (trafficPool.length > 0) {
        const car = trafficPool.pop();
        car.visible = true;
        return car;
    }
    return null;
}

function returnToPool(car) {
    car.visible = false;
    if (trafficPool.length < MAX_POOL_SIZE) {
        trafficPool.push(car);
    } else {
        scene.remove(car);
    }
}
let buildings = [];
let trees = [];
let roadLines = [];
let cloudGroups = [];
let roadMesh = null;
let grassMeshL = null;
let grassMeshR = null;
let moon, ambientLight, moonLight;
let spotLightLeft, spotLightRight, spotLightCenter;
let brakeLightLeft, brakeLightRight;
let headlightGlowL, headlightGlowR;
let nitroFlameL, nitroFlameR;
let exhaustGlowL, exhaustGlowR;

const LANE_COUNT = 5;
const LANE_WIDTH = 4;
const ROAD_WIDTH = LANE_COUNT * LANE_WIDTH;
const ROAD_LENGTH = 400;

const KEYS = {};
let gameRunning = false;
let gamePaused = false;
let timeTrialMode = false;
let timeTrialTimer = 60;
let cameraMode = 'tpp';
let cameraTransition = 1;
let lastTime = 0;
let fps = 60;

const STORAGE_KEYS = {
    coins: 'edg3d_coins',
    highScore: 'edg3d_highscore',
    upgrades: 'edg3d_upgrades',
    leaderboard: 'edg3d_leaderboard',
    missions: 'edg3d_missions',
    selectedCar: 'edg3d_selectedCar',
    ownedCars: 'edg3d_ownedCars'
};

let gameState = {
    score: 0,
    coins: parseInt(localStorage.getItem(STORAGE_KEYS.coins)) || 100000,
    distance: 0,
    speed: 0,
    targetSpeed: 0,
    maxSpeed: 0.5,
    acceleration: 0.006,
    braking: 0.015,
    friction: 0.002,
    nitro: 100,
    nitroActive: false,
    nitroBoost: 0,
    playerLane: 2,
    targetLane: 2,
    playerX: 0,
    weather: 'clear',
    targetWeather: 'clear',
    weatherTransition: 1,
    weatherTimer: 1200,
    gear: 1,
    isBraking: false,
    nitroFlameIntensity: 0,
    headlightsOn: true,
    nitroDriving: false,
    environment: 'city',
    nextEnvChange: 20000,
    inTunnel: false,
    tunnelTriggered: false
};

const upgrades = {
    speed: { name: 'Engine Power', level: 0, maxLevel: 10, cost: 100, effect: 0.03, icon: '⚡' },
    acceleration: { name: 'Turbo Boost', level: 0, maxLevel: 10, cost: 80, effect: 0.001, icon: '🚀' },
    nitroCapacity: { name: 'Nitro Tank', level: 0, maxLevel: 10, cost: 120, effect: 15, icon: '🔥' },
    nitroRecharge: { name: 'Nitro Recharge', level: 0, maxLevel: 10, cost: 90, effect: 0.1, icon: '⚡' },
    coinsMultiplier: { name: 'Lucky Driver', level: 0, maxLevel: 5, cost: 200, effect: 0.3, icon: '🍀' },
    scoreMultiplier: { name: 'Race Master', level: 0, maxLevel: 5, cost: 150, effect: 0.2, icon: '🏆' }
};

// ============ CAR SYSTEM ============
const carTypes = [
    {
        id: 'starter',
        name: 'Street Runner',
        price: 0,
        color: 0x00cc66,
        stats: { speed: 0.5, handling: 0.75, acceleration: 0.006 },
        description: 'Balanced starter car',
        icon: '🚗'
    },
    {
        id: 'sports',
        name: 'Thunder GT',
        price: 5000,
        color: 0xff2200,
        stats: { speed: 0.62, handling: 0.85, acceleration: 0.008 },
        description: 'Fast but harder to handle',
        icon: '🏎️'
    },
    {
        id: 'super',
        name: 'Phantom X',
        price: 10000,
        color: 0x0066ff,
        stats: { speed: 0.7, handling: 0.75, acceleration: 0.01 },
        description: 'Ultimate speed machine',
        icon: '🏁'
    },
    {
        id: 'suv',
        name: 'Iron Bull',
        price: 7500,
        color: 0x884400,
        stats: { speed: 0.48, handling: 0.95, acceleration: 0.005 },
        description: 'Stable & easy to control',
        icon: '🚙'
    },
    {
        id: 'turbo',
        name: 'Neon Flash',
        price: 15000,
        color: 0xff00ff,
        stats: { speed: 0.65, handling: 0.8, acceleration: 0.012 },
        description: 'Quick acceleration beast',
        icon: '⚡'
    },
    {
        id: 'classic',
        name: 'Vintage Ace',
        price: 12000,
        color: 0xcc0000,
        stats: { speed: 0.55, handling: 0.9, acceleration: 0.007 },
        description: 'Smooth handling classic',
        icon: '🚗'
    }
];

let selectedCarId = localStorage.getItem(STORAGE_KEYS.selectedCar) || 'starter';
let ownedCars = JSON.parse(localStorage.getItem(STORAGE_KEYS.ownedCars)) || ['starter'];

function getSelectedCar() {
    return carTypes.find(c => c.id === selectedCarId) || carTypes[0];
}

function buyCar(carId) {
    const car = carTypes.find(c => c.id === carId);
    if (!car || ownedCars.includes(carId)) return false;
    if (gameState.coins < car.price) return false;
    
    gameState.coins -= car.price;
    ownedCars.push(carId);
    localStorage.setItem(STORAGE_KEYS.coins, gameState.coins);
    localStorage.setItem(STORAGE_KEYS.ownedCars, JSON.stringify(ownedCars));
    return true;
}

function selectCar(carId) {
    if (!ownedCars.includes(carId)) return false;
    selectedCarId = carId;
    localStorage.setItem(STORAGE_KEYS.selectedCar, carId);
    return true;
}

const missionTemplates = [
    { id: 1, name: 'Night Prowler - 500m', type: 'distance', target: 500, reward: 75, icon: '🌙' },
    { id: 2, name: 'Midnight Run - 1000m', type: 'distance', target: 1000, reward: 150, icon: '🌃' },
    { id: 3, name: 'Dark Master - 2500m', type: 'distance', target: 2500, reward: 350, icon: '🖤' },
    { id: 4, name: 'Speed King - 200 km/h', type: 'speed', target: 200, reward: 200, icon: '💨' },
    { id: 5, name: 'Nitro Master - 10 uses', type: 'nitro', target: 10, reward: 120, icon: '🔥' },
    { id: 6, name: 'Shadow Rider - 50 dodges', type: 'dodge', target: 50, reward: 250, icon: '🕶️' },
    { id: 7, name: 'Highroller - 500 coins', type: 'coins', target: 500, reward: 150, icon: '🪙' },
    { id: 8, name: 'Legend - 5000 pts', type: 'score', target: 5000, reward: 300, icon: '👑' }
];

let missionStats = {
    distance: 0, score: 0, nitroUsed: 0, carsDodged: 0,
    coinsCollected: 0, timeSurvived: 0, maxSpeedReached: 0
};

// ============ MOBILE DETECTION (early) ============
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
                 ('ontouchstart' in window) || 
                 (navigator.maxTouchPoints > 0);

// ============ THREE.JS INIT ============
function initThreeJS() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030308);
    
    camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 5, 11);
    camera.lookAt(0, 0, -25);
    
    renderer = new THREE.WebGLRenderer({ 
        antialias: !isMobile,
        powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.getElementById('gameCanvas').appendChild(renderer.domElement);
    
    // Ambient - subtle
    ambientLight = new THREE.AmbientLight(0x111122, 0.2);
    scene.add(ambientLight);
    
    // Moon light - subtle blue
    moonLight = new THREE.DirectionalLight(0x223366, 0.15);
    moonLight.position.set(-30, 50, -100);
    scene.add(moonLight);
    
    // Fog
    scene.fog = new THREE.Fog(0x030308, 40, 150);
    
    createSky();
    createRoad();
    createPlayerCar();
    createEnvironment();
    createWeatherSystem();
    
    window.addEventListener('resize', onWindowResize);
}

function createSky() {
    // Sky dome - deep space color
    const skyGeo = new THREE.SphereGeometry(380, isMobile ? 16 : 32, isMobile ? 12 : 24);
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x020208, side: THREE.BackSide });
    scene.add(new THREE.Mesh(skyGeo, skyMat));
    
    // Moon with glow
    const moonGeo = new THREE.SphereGeometry(8, isMobile ? 16 : 32, isMobile ? 16 : 32);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xeeeeff });
    moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(-60, 70, -200);
    scene.add(moon);
    
    // Moon glow layers (skip on mobile)
    if (!isMobile) {
        const moonGlow1 = new THREE.Mesh(
            new THREE.SphereGeometry(15, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0x4455aa, transparent: true, opacity: 0.12 })
        );
        moonGlow1.position.copy(moon.position);
        scene.add(moonGlow1);
        
        const moonGlow2 = new THREE.Mesh(
            new THREE.SphereGeometry(25, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0x2233aa, transparent: true, opacity: 0.06 })
        );
        moonGlow2.position.copy(moon.position);
        scene.add(moonGlow2);
    }
    
    // Stars - multiple layers for depth
    const starsMultiplier = isMobile ? 0.3 : 1;
    // Layer 1: Bright stars
    const starsGeo1 = new THREE.BufferGeometry();
    const starsCount1 = Math.floor(900 * starsMultiplier);
    const starsPos1 = new Float32Array(starsCount1);
    const starsColors1 = new Float32Array(starsCount1);
    for (let i = 0; i < starsCount1; i += 3) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.5;
        const r = 350;
        starsPos1[i] = r * Math.sin(phi) * Math.cos(theta);
        starsPos1[i + 1] = 60 + r * Math.cos(phi) * 0.8;
        starsPos1[i + 2] = r * Math.sin(phi) * Math.sin(theta);
        // Random star colors (white, blue-white, yellow)
        const colorChoice = Math.random();
        if (colorChoice < 0.6) { starsColors1[i] = 1; starsColors1[i+1] = 1; starsColors1[i+2] = 1; }
        else if (colorChoice < 0.8) { starsColors1[i] = 0.8; starsColors1[i+1] = 0.9; starsColors1[i+2] = 1; }
        else { starsColors1[i] = 1; starsColors1[i+1] = 0.95; starsColors1[i+2] = 0.7; }
    }
    starsGeo1.setAttribute('position', new THREE.BufferAttribute(starsPos1, 3));
    starsGeo1.setAttribute('color', new THREE.BufferAttribute(starsColors1, 3));
    const starsMat1 = new THREE.PointsMaterial({ size: 1.2, vertexColors: true, transparent: true, opacity: 0.9, fog: false });
    scene.add(new THREE.Points(starsGeo1, starsMat1));
    
    // Layer 2: Dim small stars
    const starsGeo2 = new THREE.BufferGeometry();
    const starsCount2 = Math.floor(2400 * starsMultiplier);
    const starsPos2 = new Float32Array(starsCount2);
    for (let i = 0; i < starsCount2; i += 3) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.6;
        const r = 360;
        starsPos2[i] = r * Math.sin(phi) * Math.cos(theta);
        starsPos2[i + 1] = 50 + r * Math.cos(phi) * 0.7;
        starsPos2[i + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starsGeo2.setAttribute('position', new THREE.BufferAttribute(starsPos2, 3));
    const starsMat2 = new THREE.PointsMaterial({ size: 0.5, color: 0xaabbcc, transparent: true, opacity: 0.5, fog: false });
    scene.add(new THREE.Points(starsGeo2, starsMat2));
    
    // Nebula clouds (colored particle clusters)
    if (!isMobile) {
        const nebulaColors = [0x3344aa, 0x662288, 0x225566, 0x442266];
        for (let n = 0; n < 4; n++) {
            const nebGeo = new THREE.BufferGeometry();
            const nebPos = new Float32Array(300);
            const centerX = (Math.random() - 0.5) * 200;
            const centerY = 100 + Math.random() * 80;
            const centerZ = -200 + (Math.random() - 0.5) * 150;
            for (let i = 0; i < 300; i += 3) {
                nebPos[i] = centerX + (Math.random() - 0.5) * 60;
                nebPos[i + 1] = centerY + (Math.random() - 0.5) * 30;
                nebPos[i + 2] = centerZ + (Math.random() - 0.5) * 60;
            }
            nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
            const nebMat = new THREE.PointsMaterial({
                size: 4 + Math.random() * 3,
                color: nebulaColors[n],
                transparent: true,
                opacity: 0.04,
                fog: false
            });
            scene.add(new THREE.Points(nebGeo, nebMat));
        }
    }
    
    // Low-poly clouds
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0x1a1a3a, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    const cloudMatBright = new THREE.MeshBasicMaterial({ color: 0x2a2a5a, transparent: true, opacity: 0.12, side: THREE.DoubleSide });
    
    const cloudCount = isMobile ? 5 : 12;
    for (let c = 0; c < cloudCount; c++) {
        const cloudGroup = new THREE.Group();
        const numPuffs = 3 + Math.floor(Math.random() * 4);
        
        for (let p = 0; p < numPuffs; p++) {
            const size = 8 + Math.random() * 20;
            const segments = 5 + Math.floor(Math.random() * 3);
            const puffGeo = new THREE.CircleGeometry(size, segments);
            const puff = new THREE.Mesh(puffGeo, Math.random() > 0.5 ? cloudMat : cloudMatBright);
            puff.position.set(
                (Math.random() - 0.5) * size * 2,
                (Math.random() - 0.5) * size * 0.3,
                (Math.random() - 0.5) * size * 0.5
            );
            puff.rotation.x = Math.PI * 0.5 + (Math.random() - 0.5) * 0.3;
            puff.rotation.z = Math.random() * Math.PI;
            cloudGroup.add(puff);
        }
        
        const angle = Math.random() * Math.PI * 2;
        const dist = 150 + Math.random() * 150;
        cloudGroup.position.set(
            Math.cos(angle) * dist,
            60 + Math.random() * 80,
            Math.sin(angle) * dist
        );
        cloudGroup.userData.speed = 0.005 + Math.random() * 0.01;
        cloudGroup.userData.isCloud = true;
        cloudGroups.push(cloudGroup);
        scene.add(cloudGroup);
    }
}

// ============ WEATHER SYSTEM ============
let rainParticles = null;
let rainGeometry = null;
let snowParticles = null;
let snowGeometry = null;
let lightningFlash = null;
let lightningTimer = 0;
let fogDensity = 0;

function createWeatherSystem() {
    // Rain particles
    const rainCount = isMobile ? 80 : 400;
    rainGeometry = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(rainCount * 3);
    const rainVelocities = new Float32Array(rainCount);
    
    for (let i = 0; i < rainCount; i++) {
        rainPositions[i * 3] = (Math.random() - 0.5) * 80;
        rainPositions[i * 3 + 1] = Math.random() * 40;
        rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 120;
        rainVelocities[i] = 0.4 + Math.random() * 0.6;
    }
    
    rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    rainGeometry.userData = { velocities: rainVelocities };
    
    const rainMat = new THREE.PointsMaterial({
        color: 0xaabbdd,
        size: 0.3,
        transparent: true,
        opacity: 0.7
    });
    
    rainParticles = new THREE.Points(rainGeometry, rainMat);
    rainParticles.visible = false;
    scene.add(rainParticles);
    
    // Snow particles
    const snowCount = isMobile ? 100 : 500;
    snowGeometry = new THREE.BufferGeometry();
    const snowPositions = new Float32Array(snowCount * 3);
    const snowVelocities = new Float32Array(snowCount);
    
    for (let i = 0; i < snowCount; i++) {
        snowPositions[i * 3] = (Math.random() - 0.5) * 100;
        snowPositions[i * 3 + 1] = Math.random() * 40;
        snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 140;
        snowVelocities[i] = 0.08 + Math.random() * 0.12;
    }
    
    snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    snowGeometry.userData = { velocities: snowVelocities };
    
    const snowMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        transparent: true,
        opacity: 0.9
    });
    
    snowParticles = new THREE.Points(snowGeometry, snowMat);
    snowParticles.visible = false;
    scene.add(snowParticles);
    
    // Lightning flash overlay
    lightningFlash = document.createElement('div');
    lightningFlash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;opacity:0;pointer-events:none;z-index:150;transition:opacity 0.05s;';
    document.body.appendChild(lightningFlash);
}

function updateWeather(deltaTime) {
    // Change weather (fog stays shorter - 10-15 sec)
    gameState.weatherTimer -= deltaTime;
    if (gameState.weatherTimer <= 0) {
        const isFog = gameState.targetWeather === 'fog';
        gameState.weatherTimer = isFog ? (10 + Math.random() * 5) : (25 + Math.random() * 15);
        const weathers = ['clear', 'fog', 'rain', 'snow', 'thunderstorm'];
        const currentIdx = weathers.indexOf(gameState.targetWeather);
        let newIdx;
        do {
            newIdx = Math.floor(Math.random() * weathers.length);
        } while (newIdx === currentIdx);
        gameState.targetWeather = weathers[newIdx];
    }
    
    // Smooth transition
    gameState.weatherTransition = THREE.MathUtils.lerp(gameState.weatherTransition, 1, 0.01);
    
    // Apply weather
    if (gameState.targetWeather !== gameState.weather) {
        gameState.weatherTransition = 0;
        gameState.weather = gameState.targetWeather;
        showWeatherNotification(gameState.weather);
    }
    
    // Rain
    if ((gameState.weather === 'rain' || gameState.weather === 'thunderstorm') && rainParticles) {
        rainParticles.visible = true;
        const positions = rainGeometry.attributes.position.array;
        const velocities = rainGeometry.userData.velocities;
        const rainSpeed = gameState.weather === 'thunderstorm' ? 1.8 : 1;
        
        rainParticles.position.z = playerCar.position.z;
        
        for (let i = 0; i < positions.length / 3; i++) {
            positions[i * 3 + 1] -= velocities[i] * (1 + gameState.speed * 3) * rainSpeed;
            positions[i * 3] += (Math.random() - 0.5) * 0.15;
            
            if (positions[i * 3 + 1] < 0) {
                positions[i * 3 + 1] = 35 + Math.random() * 10;
                positions[i * 3] = (Math.random() - 0.5) * 80;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
            }
        }
        rainGeometry.attributes.position.needsUpdate = true;
    } else if (rainParticles) {
        rainParticles.visible = false;
    }
    
    // Snow
    if (gameState.weather === 'snow' && snowParticles) {
        snowParticles.visible = true;
        const positions = snowGeometry.attributes.position.array;
        const velocities = snowGeometry.userData.velocities;
        
        snowParticles.position.z = playerCar.position.z;
        
        for (let i = 0; i < positions.length / 3; i++) {
            positions[i * 3 + 1] -= velocities[i] * (0.5 + gameState.speed);
            positions[i * 3] += Math.sin(Date.now() * 0.001 + i) * 0.05;
            
            if (positions[i * 3 + 1] < 0) {
                positions[i * 3 + 1] = 35 + Math.random() * 10;
                positions[i * 3] = (Math.random() - 0.5) * 100;
                positions[i * 3 + 2] = (Math.random() - 0.5) * 140;
            }
        }
        snowGeometry.attributes.position.needsUpdate = true;
    } else if (snowParticles) {
        snowParticles.visible = false;
    }
    
    // Lightning flash (thunderstorm)
    if (gameState.weather === 'thunderstorm') {
        lightningTimer -= deltaTime;
        if (lightningTimer <= 0) {
            lightningTimer = 4 + Math.random() * 10;
            if (lightningFlash) {
                lightningFlash.style.opacity = '0.8';
                setTimeout(() => { lightningFlash.style.opacity = '0'; }, 80);
                setTimeout(() => { lightningFlash.style.opacity = '0.4'; }, 150);
                setTimeout(() => { lightningFlash.style.opacity = '0'; }, 220);
            }
            playSFX('thunder');
        }
    }
    
    // Fog
    const targetFogNear = gameState.weather === 'fog' ? 15 : 
                          (gameState.weather === 'rain' ? 25 : 
                          (gameState.weather === 'thunderstorm' ? 20 : 
                          (gameState.weather === 'snow' ? 25 : 40)));
    const targetFogFar = gameState.weather === 'fog' ? 55 : 
                        (gameState.weather === 'rain' ? 90 : 
                        (gameState.weather === 'thunderstorm' ? 70 : 
                        (gameState.weather === 'snow' ? 80 : 150)));
    scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, targetFogNear, 0.02);
    scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, targetFogFar, 0.02);
    
    // Sky color for weather
    const skyColors = {
        clear: new THREE.Color(0x030308),
        fog: new THREE.Color(0x1a1a22),
        rain: new THREE.Color(0x080814),
        snow: new THREE.Color(0x151520),
        thunderstorm: new THREE.Color(0x060610)
    };
    scene.background.lerp(skyColors[gameState.weather] || skyColors.clear, 0.02);
}

function createRoad() {
    // Road surface
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
    roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_LENGTH * 2), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);
    
    // Grass
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x0a1a0a, roughness: 1 });
    
    grassMeshL = new THREE.Mesh(new THREE.PlaneGeometry(200, ROAD_LENGTH * 2), grassMat);
    grassMeshL.rotation.x = -Math.PI / 2;
    grassMeshL.position.set(-ROAD_WIDTH / 2 - 50, -0.05, 0);
    scene.add(grassMeshL);
    
    grassMeshR = new THREE.Mesh(new THREE.PlaneGeometry(200, ROAD_LENGTH * 2), grassMat);
    grassMeshR.rotation.x = -Math.PI / 2;
    grassMeshR.position.set(ROAD_WIDTH / 2 + 50, -0.05, 0);
    scene.add(grassMeshR);
    
    // Lane markings
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    
    for (let i = 0; i < LANE_COUNT - 1; i++) {
        const x = -ROAD_WIDTH / 2 + LANE_WIDTH * (i + 1);
        const isCenter = i === Math.floor(LANE_COUNT / 2);
        
        if (isCenter) {
            const line = new THREE.Mesh(new THREE.PlaneGeometry(0.2, ROAD_LENGTH * 2), yellowMat);
            line.rotation.x = -Math.PI / 2;
            line.position.set(x, 0.02, 0);
            scene.add(line);
        } else {
            const lineStep = isMobile ? 20 : 10;
            for (let j = -ROAD_LENGTH; j < ROAD_LENGTH; j += lineStep) {
                const line = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 4), whiteMat);
                line.rotation.x = -Math.PI / 2;
                line.position.set(x, 0.02, j);
                scene.add(line);
                roadLines.push({ mesh: line, baseZ: j });
            }
        }
    }
    
    // Barriers
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.3 });
    const barrierGeo = new THREE.BoxGeometry(0.5, 1.2, ROAD_LENGTH * 2);
    
    const bL = new THREE.Mesh(barrierGeo, barrierMat);
    bL.position.set(-ROAD_WIDTH / 2 - 0.4, 0.6, 0);
    scene.add(bL);
    
    const bR = new THREE.Mesh(barrierGeo, barrierMat);
    bR.position.set(ROAD_WIDTH / 2 + 0.4, 0.6, 0);
    scene.add(bR);
    
    // Reflectors - removed for clean look
}

function createPlayerCar() {
    playerCar = new THREE.Group();
    
    const car = getSelectedCar();
    const bodyColor = car ? car.color : 0x00cc66;
    
    const bodyMat = new THREE.MeshStandardMaterial({ 
        color: bodyColor, 
        metalness: 0.85, 
        roughness: 0.15 
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111122, metalness: 0.9 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ 
        color: 0x88ccff, 
        transparent: true, 
        opacity: 0.5,
        metalness: 0.9
    });
    
    // Body lower
    const bodyLower = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 4.5), bodyMat);
    bodyLower.position.y = 0.45;
    playerCar.add(bodyLower);
    
    // Body upper
    const bodyUpper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 3.2), bodyMat);
    bodyUpper.position.set(0, 0.85, -0.2);
    playerCar.add(bodyUpper);
    
    // Hood
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 1.6), bodyMat);
    hood.position.set(0, 0.85, -1.4);
    playerCar.add(hood);
    
    // Cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.8), darkMat);
    cabin.position.set(0, 1.2, 0.2);
    playerCar.add(cabin);
    
    // Windshield
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), glassMat);
    windshield.position.set(0, 1.15, -0.6);
    windshield.rotation.x = -0.4;
    playerCar.add(windshield);
    
    // Rear window
    const rearWindow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), glassMat);
    rearWindow.position.set(0, 1.15, 1.1);
    rearWindow.rotation.x = 0.4;
    playerCar.add(rearWindow);
    
    // === HEADLIGHTS ===
    const hlBaseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const hlGeo = new THREE.BoxGeometry(0.25, 0.15, 0.1);
    
    const hlL = new THREE.Mesh(hlGeo, hlBaseMat);
    hlL.position.set(-0.75, 0.5, -2.25);
    playerCar.add(hlL);
    
    const hlR = new THREE.Mesh(hlGeo, hlBaseMat);
    hlR.position.set(0.75, 0.5, -2.25);
    playerCar.add(hlR);
    
    // Headlight glow spheres
    const glowMat = new THREE.MeshBasicMaterial({ 
        color: 0xffffee, 
        transparent: true, 
        opacity: 0.8 
    });
    
    headlightGlowL = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), glowMat.clone());
    headlightGlowL.position.set(-0.75, 0.5, -2.5);
    playerCar.add(headlightGlowL);
    
    headlightGlowR = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), glowMat.clone());
    headlightGlowR.position.set(0.75, 0.5, -2.5);
    playerCar.add(headlightGlowR);
    
    // === SPOTLIGHTS ===
    spotLightLeft = new THREE.SpotLight(0xffffdd, 6, 80, Math.PI / 5, 0.3, 1);
    spotLightLeft.position.set(-0.75, 0.5, -2.2);
    spotLightLeft.target.position.set(-1.5, 0, -40);
    playerCar.add(spotLightLeft);
    playerCar.add(spotLightLeft.target);
    
    spotLightRight = new THREE.SpotLight(0xffffdd, 6, 80, Math.PI / 5, 0.3, 1);
    spotLightRight.position.set(0.75, 0.5, -2.2);
    spotLightRight.target.position.set(1.5, 0, -40);
    playerCar.add(spotLightRight);
    playerCar.add(spotLightRight.target);
    
    spotLightCenter = new THREE.SpotLight(0xffffee, 3, 60, Math.PI / 4, 0.4, 1);
    spotLightCenter.position.set(0, 0.6, -2.2);
    spotLightCenter.target.position.set(0, -1, -30);
    playerCar.add(spotLightCenter);
    playerCar.add(spotLightCenter.target);
    
    // === TAILLIGHTS ===
    const tlMat = new THREE.MeshBasicMaterial({ color: 0x660000 });
    
    brakeLightLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.08), tlMat.clone());
    brakeLightLeft.position.set(-0.85, 0.5, 2.25);
    playerCar.add(brakeLightLeft);
    
    brakeLightRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.08), tlMat.clone());
    brakeLightRight.position.set(0.85, 0.5, 2.25);
    playerCar.add(brakeLightRight);
    
    // Exhaust glow
    const exhaustMat = new THREE.MeshBasicMaterial({ color: 0x331100, transparent: true, opacity: 0.3 });
    exhaustGlowL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), exhaustMat.clone());
    exhaustGlowL.position.set(-0.4, 0.25, 2.4);
    playerCar.add(exhaustGlowL);
    
    exhaustGlowR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), exhaustMat.clone());
    exhaustGlowR.position.set(0.4, 0.25, 2.4);
    playerCar.add(exhaustGlowR);
    
    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12);
    const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.23, 8);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9 });
    
    [[-0.95, 0.32, -1.3], [0.95, 0.32, -1.3], [-0.95, 0.32, 1.3], [0.95, 0.32, 1.3]].forEach(pos => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(...pos);
        playerCar.add(w);
        
        const r = new THREE.Mesh(rimGeo, rimMat);
        r.rotation.z = Math.PI / 2;
        r.position.set(...pos);
        playerCar.add(r);
    });
    
    // Spoiler
    const spoilerMat = new THREE.MeshStandardMaterial({ color: 0x00cc66, metalness: 0.7 });
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.4), spoilerMat);
    spoiler.position.set(0, 1.2, 2.0);
    playerCar.add(spoiler);
    
    const supGeo = new THREE.BoxGeometry(0.06, 0.3, 0.06);
    const supL = new THREE.Mesh(supGeo, spoilerMat);
    supL.position.set(-0.6, 1.05, 2.0);
    playerCar.add(supL);
    const supR = new THREE.Mesh(supGeo, spoilerMat);
    supR.position.set(0.6, 1.05, 2.0);
    playerCar.add(supR);
    
    // Nitro flames
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0 });
    nitroFlameL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 6), flameMat.clone());
    nitroFlameL.rotation.x = Math.PI / 2;
    nitroFlameL.position.set(-0.4, 0.25, 2.7);
    playerCar.add(nitroFlameL);
    
    nitroFlameR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 6), flameMat.clone());
    nitroFlameR.rotation.x = Math.PI / 2;
    nitroFlameR.position.set(0.4, 0.25, 2.7);
    playerCar.add(nitroFlameR);
    
    // Side skirts
    const skirtMat = new THREE.MeshStandardMaterial({ color: 0x008844, metalness: 0.6 });
    const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 3.6), skirtMat);
    skirtL.position.set(-1.02, 0.2, 0);
    playerCar.add(skirtL);
    const skirtR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 3.6), skirtMat);
    skirtR.position.set(1.02, 0.2, 0);
    playerCar.add(skirtR);
    
    playerCar.position.set(0, 0, 0);
    scene.add(playerCar);
}

let envProps = [];
let countrysideProps = [];
let tunnelMesh = null;

// Drifting
let isDrifting = false;
let driftScore = 0;
let driftTimer = 0;
let driftMultiplier = 1;
let handbrakeActive = false;
let motionBlurAmount = 0;
let comboCount = 0;
let comboTimer = 0;
let comboMultiplier = 1;

// Road types
let currentRoadType = 'city'; // city, highway, mountain
let roadTypeColors = {
    city: { road: 0x1a1a1a, grass: 0x0a1a0a },
    highway: { road: 0x222222, grass: 0x0c1c0c },
    mountain: { road: 0x181818, grass: 0x081a08 }
};

function createEnvironment() {
    const m = isMobile ? 0.35 : 1;
    for (let i = 0; i < Math.floor(20 * m); i++) {
        createBuilding(-ROAD_LENGTH + i * 80);
        createBuilding(-ROAD_LENGTH + i * 80, true);
    }
    
    for (let i = 0; i < Math.floor(30 * m); i++) {
        createTree(-ROAD_LENGTH + i * 45);
        createTree(-ROAD_LENGTH + i * 45, true);
    }
    
    // Pedestrian bridges
    for (let i = 0; i < Math.floor(4 * m); i++) {
        createPedestrianBridge(-ROAD_LENGTH + i * 300 + 30);
    }
    
    // Street lights
    for (let i = 0; i < Math.floor(20 * m); i++) {
        createStreetLight(-ROAD_LENGTH + i * 32);
    }
    
    // Billboards
    for (let i = 0; i < Math.floor(6 * m); i++) {
        createBillboard(-ROAD_LENGTH + i * 250 + 10);
    }
    
    // Barriers
    for (let i = 0; i < Math.floor(10 * m); i++) {
        createBarrier(-ROAD_LENGTH + i * 65);
    }
    
    // Small shops/kiosks
    for (let i = 0; i < Math.floor(5 * m); i++) {
        createKiosk(-ROAD_LENGTH + i * 300 + 50);
    }
}

// ============ TUNNEL ============
function createTunnel() {
    if (tunnelMesh) return;
    
    tunnelMesh = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x333344, roughness: 0.8 });
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x222233, roughness: 0.9 });
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xffcc66 });
    
    // Left wall
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(1, 8, 30), wallMat);
    wallL.position.set(-ROAD_WIDTH / 2 - 1, 4, 0);
    tunnelMesh.add(wallL);
    
    // Right wall
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(1, 8, 30), wallMat);
    wallR.position.set(ROAD_WIDTH / 2 + 1, 4, 0);
    tunnelMesh.add(wallR);
    
    // Ceiling
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 4, 0.5, 30), ceilingMat);
    ceil.position.set(0, 8, 0);
    tunnelMesh.add(ceil);
    
    // Tunnel lights
    for (let z = -12; z <= 12; z += 6) {
        const tLight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 2), lightMat);
        tLight.position.set(0, 7.5, z);
        tunnelMesh.add(tLight);
    }
    
    tunnelMesh.position.set(0, 0, -1500);
    scene.add(tunnelMesh);
}

function removeTunnel() {
    if (tunnelMesh) {
        scene.remove(tunnelMesh);
        tunnelMesh = null;
    }
}

// ============ COUNTRYSIDE ENVIRONMENT ============
function createCountrysideEnvironment() {
    const m = isMobile ? 0.4 : 1;
    // Fields (flat colored patches on ground)
    for (let i = 0; i < Math.floor(15 * m); i++) {
        createField(-ROAD_LENGTH + i * 55);
    }
    
    // Windmills
    for (let i = 0; i < Math.floor(8 * m); i++) {
        createWindmill(-ROAD_LENGTH + i * 90 + 20);
    }
    
    // Hay bales
    for (let i = 0; i < Math.floor(25 * m); i++) {
        createHayBale(-ROAD_LENGTH + i * 32);
    }
    
    // Wooden fences
    for (let i = 0; i < Math.floor(20 * m); i++) {
        createFence(-ROAD_LENGTH + i * 40);
    }
    
    // Barns
    for (let i = 0; i < Math.floor(6 * m); i++) {
        createBarn(-ROAD_LENGTH + i * 130 + 40);
    }
    
    // Cows (low poly)
    for (let i = 0; i < Math.floor(10 * m); i++) {
        createCow(-ROAD_LENGTH + i * 70 + 10);
    }
    
    // Trees (fewer, scattered)
    for (let i = 0; i < 20; i++) {
        createCountrysideTree(-ROAD_LENGTH + i * 40);
    }
}

function clearCountryside() {
    countrysideProps.forEach(p => scene.remove(p.mesh));
    countrysideProps = [];
}

function createField(z) {
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 15 + Math.random() * 30);
    const fieldColors = [0x1a3d0a, 0x2a4d1a, 0x3a5d2a, 0x4a6d3a];
    
    const field = new THREE.Mesh(
        new THREE.PlaneGeometry(20 + Math.random() * 15, 20 + Math.random() * 15),
        new THREE.MeshStandardMaterial({ 
            color: fieldColors[Math.floor(Math.random() * fieldColors.length)],
            roughness: 1
        })
    );
    field.rotation.x = -Math.PI / 2;
    field.position.set(x, 0.01, z);
    scene.add(field);
    countrysideProps.push({ mesh: field, baseZ: z });
}

function createWindmill(z) {
    const wm = new THREE.Group();
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xddddcc, roughness: 0.8 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 12 + Math.random() * 15);
    
    // Tower (cone shape)
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.5, 12, 6), baseMat);
    tower.position.y = 6;
    wm.add(tower);
    
    // Hub
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.6, 6, 4), baseMat);
    hub.position.set(0, 12, -0.8);
    wm.add(hub);
    
    // Blades (4 blades)
    const bladeGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5, 0.1), bladeMat);
        blade.position.y = 2.5;
        const arm = new THREE.Group();
        arm.add(blade);
        arm.rotation.z = (Math.PI / 2) * i;
        bladeGroup.add(arm);
    }
    bladeGroup.position.set(0, 12, -1.2);
    wm.add(bladeGroup);
    
    wm.position.set(x, 0, z);
    scene.add(wm);
    countrysideProps.push({ mesh: wm, baseZ: z, isWindmill: true, blades: bladeGroup });
}

function createHayBale(z) {
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 3 + Math.random() * 20);
    
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xccaa44, roughness: 0.9 });
    const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 8), hayMat);
    bale.rotation.z = Math.PI / 2;
    bale.position.set(x, 0.6, z);
    scene.add(bale);
    countrysideProps.push({ mesh: bale, baseZ: z });
}

function createFence(z) {
    const fence = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8B6914, roughness: 0.9 });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 2);
    
    // Posts - parallel to road (along Z axis)
    for (let pz = -4; pz <= 4; pz += 2) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), woodMat);
        post.position.set(0, 0.6, pz);
        fence.add(post);
    }
    
    // Rails - parallel to road
    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8), woodMat);
    rail1.position.y = 0.4;
    fence.add(rail1);
    const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8), woodMat);
    rail2.position.y = 0.9;
    fence.add(rail2);
    
    fence.position.set(x, 0, z);
    scene.add(fence);
    countrysideProps.push({ mesh: fence, baseZ: z });
}

function createBarn(z) {
    const barn = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x882222, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.7 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x553311, roughness: 0.9 });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 15 + Math.random() * 20);
    
    // Walls
    const walls = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 10), wallMat);
    walls.position.y = 2.5;
    barn.add(walls);
    
    // Roof (triangle prism approximation with box)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.3, 11), roofMat);
    roof.position.y = 5.3;
    roof.rotation.x = 0.15;
    barn.add(roof);
    
    // Door
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3, 0.1), doorMat);
    door.position.set(0, 1.5, -5.05);
    barn.add(door);
    
    // Window
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffddaa });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), winMat);
    win.position.set(3, 3.5, -5.01);
    barn.add(win);
    
    barn.position.set(x, 0, z);
    scene.add(barn);
    countrysideProps.push({ mesh: barn, baseZ: z });
}

function createCow(z) {
    const cow = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xeeeecc, roughness: 0.9 });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 5 + Math.random() * 18);
    
    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 1.8), bodyMat);
    body.position.y = 0.7;
    cow.add(body);
    
    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), bodyMat);
    head.position.set(0, 0.9, -1.1);
    cow.add(head);
    
    // Spots (1-2 random spots)
    if (Math.random() > 0.4) {
        const spot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.6), spotMat);
        spot.position.set(0.3, 0.9, 0.2);
        cow.add(spot);
    }
    
    // Legs
    const legMat = new THREE.MeshStandardMaterial({ color: 0xddddbb, roughness: 0.9 });
    [[-0.3, 0, -0.6], [0.3, 0, -0.6], [-0.3, 0, 0.6], [0.3, 0, 0.6]].forEach(pos => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.15), legMat);
        leg.position.set(...pos);
        cow.add(leg);
    });
    
    cow.position.set(x, 0, z);
    cow.rotation.y = Math.random() * Math.PI;
    scene.add(cow);
    countrysideProps.push({ mesh: cow, baseZ: z });
}

function createCountrysideTree(z) {
    const tree = new THREE.Group();
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 4 + Math.random() * 25);
    
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3010, roughness: 0.9 });
    const leavesMat = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color().setHSL(0.28, 0.5, 0.15 + Math.random() * 0.1),
        roughness: 0.9
    });
    
    const trunkH = 3 + Math.random() * 2;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, trunkH, 5), trunkMat);
    trunk.position.y = trunkH / 2;
    tree.add(trunk);
    
    // Rounder canopy (low poly)
    const leavesR = 2 + Math.random() * 1.5;
    const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(leavesR, 0), leavesMat);
    leaves.position.y = trunkH + leavesR * 0.3;
    tree.add(leaves);
    
    tree.position.set(x, 0, z);
    scene.add(tree);
    countrysideProps.push({ mesh: tree, baseZ: z });
}

function createBuilding(z, right = false) {
    const h = 15 + Math.random() * 35;
    const w = 8 + Math.random() * 12;
    const d = 8 + Math.random() * 12;
    
    const mat = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color().setHSL(0.6, 0.08, 0.04 + Math.random() * 0.04),
        roughness: 0.9
    });
    const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    
    const side = right ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 12 + Math.random() * 35);
    building.position.set(x, h / 2, z);
    scene.add(building);
    buildings.push({ mesh: building, baseZ: z });
    
    // Windows (skip on mobile for performance)
    if (isMobile) return;
    
    const winLitMat = new THREE.MeshBasicMaterial({ color: 0xffeeaa });
    const winDarkMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const windows = [];
    
    for (let wy = 4; wy < h - 3; wy += 4) {
        for (let wz = -d / 2 + 2; wz < d / 2 - 1; wz += 2.5) {
            if (Math.random() > 0.4) {
                const isLit = Math.random() > 0.5;
                const win = new THREE.Mesh(
                    new THREE.PlaneGeometry(1.2, 1.8),
                    isLit ? winLitMat : winDarkMat
                );
                win.position.set(x + (side < 0 ? w / 2 + 0.01 : -w / 2 - 0.01), wy, z + wz);
                win.rotation.y = side < 0 ? 0 : Math.PI;
                scene.add(win);
                windows.push(win);
            }
        }
    }
    buildings[buildings.length - 1].windows = windows;
}

function createTree(z, right = false) {
    const tree = new THREE.Group();
    
    const trunkH = 2 + Math.random() * 1.5;
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0a, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, trunkH, 6), trunkMat);
    trunk.position.y = trunkH / 2;
    tree.add(trunk);
    
    const leavesR = 1.5 + Math.random() * 1;
    const leavesMat = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color().setHSL(0.3, 0.4, 0.06 + Math.random() * 0.04),
        roughness: 0.9
    });
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(leavesR, 8, 6), leavesMat);
    leaves.position.y = trunkH + leavesR * 0.4;
    tree.add(leaves);
    
    const side = right ? 1 : -1;
    tree.position.set(side * (ROAD_WIDTH / 2 + 3 + Math.random() * 12), 0, z);
    scene.add(tree);
    trees.push({ mesh: tree, baseZ: z });
}

// ============ LOW POLY ENVIRONMENT OBJECTS ============
function createPedestrianBridge(z) {
    const bridge = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x555566, roughness: 0.7, metalness: 0.5 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x444455, roughness: 0.8 });
    
    // Main beam across road
    const beam = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 4, 0.6, 3), metalMat);
    beam.position.set(0, 6, 0);
    bridge.add(beam);
    
    // Left pillar
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6, 0.8), metalMat);
    pillarL.position.set(-ROAD_WIDTH / 2 - 1, 3, 0);
    bridge.add(pillarL);
    
    // Right pillar
    const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6, 0.8), metalMat);
    pillarR.position.set(ROAD_WIDTH / 2 + 1, 3, 0);
    bridge.add(pillarR);
    
    // Railings (low poly tubes)
    for (let rx = -ROAD_WIDTH / 2; rx <= ROAD_WIDTH / 2; rx += 4) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), railMat);
        rail.position.set(rx, 6.7, 0);
        bridge.add(rail);
    }
    // Top rail
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 2, 0.1, 0.1), railMat);
    topRail.position.set(0, 7.1, 0);
    bridge.add(topRail);
    
    bridge.position.set(0, 0, z);
    scene.add(bridge);
    envProps.push({ mesh: bridge, baseZ: z });
}

function createStreetLight(z) {
    const light = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x333344, roughness: 0.8 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffeeaa });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 1.5);
    
    // Pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5, 6), poleMat);
    pole.position.y = 2.5;
    light.add(pole);
    
    // Arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.08), poleMat);
    arm.position.set(-side * 1, 5, 0);
    light.add(arm);
    
    // Lamp
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 4), lampMat);
    lamp.position.set(-side * 2, 4.8, 0);
    light.add(lamp);
    
    light.position.set(x, 0, z);
    scene.add(light);
    envProps.push({ mesh: light, baseZ: z });
}

function createBillboard(z) {
    const bb = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x444455, roughness: 0.8 });
    const signColors = [0x2244aa, 0xaa2244, 0x22aa44, 0xaaaa22, 0xaa4422];
    const signMat = new THREE.MeshStandardMaterial({ 
        color: signColors[Math.floor(Math.random() * signColors.length)],
        roughness: 0.6
    });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 6);
    
    // Two poles
    const pole1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6, 0.15), frameMat);
    pole1.position.set(-1.5, 3, 0);
    bb.add(pole1);
    const pole2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6, 0.15), frameMat);
    pole2.position.set(1.5, 3, 0);
    bb.add(pole2);
    
    // Sign board
    const sign = new THREE.Mesh(new THREE.BoxGeometry(4, 2.5, 0.15), signMat);
    sign.position.set(0, 5.5, 0);
    bb.add(sign);
    
    bb.position.set(x, 0, z);
    bb.rotation.y = side > 0 ? -0.2 : 0.2;
    scene.add(bb);
    envProps.push({ mesh: bb, baseZ: z });
}

function createBarrier(z) {
    const barrier = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.9 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xddaa00, roughness: 0.5 });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 0.5);
    
    // Concrete block
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 4), concreteMat);
    block.position.y = 0.4;
    barrier.add(block);
    
    // Yellow stripes
    for (let sz = -1.5; sz <= 1.5; sz += 1) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.15, 0.3), stripeMat);
        stripe.position.set(0, 0.6, sz);
        barrier.add(stripe);
    }
    
    barrier.position.set(x, 0, z);
    scene.add(barrier);
    envProps.push({ mesh: barrier, baseZ: z });
}

// ============ SHIELD POWERUP ============
let shieldPowerups = [];
let shieldActive = false;
let shieldTimer = 0;
let shieldMesh = null;
let nextShieldAt = 800;

function createShieldPowerup(z) {
    const lane = Math.floor(Math.random() * 3);
    const x = getLaneX(lane);
    
    const shield = new THREE.Group();
    
    // Glowing orb
    const orbMat = new THREE.MeshBasicMaterial({ 
        color: 0x00ffff, 
        transparent: true, 
        opacity: 0.8 
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), orbMat);
    orb.position.y = 1.0;
    shield.add(orb);
    
    // Outer ring
    const ringMat = new THREE.MeshBasicMaterial({ 
        color: 0x00ffff, 
        transparent: true, 
        opacity: 0.5 
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 16), ringMat);
    ring.position.y = 1.0;
    ring.rotation.x = Math.PI / 2;
    shield.add(ring);
    
    // Inner glow
    const glowMat = new THREE.MeshBasicMaterial({ 
        color: 0x88ffff, 
        transparent: true, 
        opacity: 0.3 
    });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 8), glowMat);
    glow.position.y = 1.0;
    shield.add(glow);
    
    shield.position.set(x, 0, z);
    shield.userData = { type: 'shield', lane: lane };
    scene.add(shield);
    shieldPowerups.push(shield);
}

function spawnShieldPowerups() {
    if (gameState.distance >= nextShieldAt && !shieldActive) {
        nextShieldAt = gameState.distance + 800 + Math.random() * 600;
        createShieldPowerup(playerCar.position.z - ROAD_LENGTH);
    }
}

function updateShieldPowerups() {
    const moveAmt = gameState.speed * 1.5;
    
    for (let i = shieldPowerups.length - 1; i >= 0; i--) {
        const sp = shieldPowerups[i];
        sp.position.z += moveAmt;
        
        // Rotate and bob animation
        sp.children[0].rotation.y += 0.05;
        sp.children[1].rotation.z += 0.03;
        sp.children[0].position.y = 1.0 + Math.sin(Date.now() * 0.003) * 0.2;
        sp.children[1].position.y = 1.0 + Math.sin(Date.now() * 0.003) * 0.2;
        sp.children[2].position.y = 1.0 + Math.sin(Date.now() * 0.003) * 0.2;
        
        // Remove if passed
        if (sp.position.z > playerCar.position.z + 20) {
            scene.remove(sp);
            shieldPowerups.splice(i, 1);
            continue;
        }
        
        // Collection check
        const dx = Math.abs(playerCar.position.x - sp.position.x);
        const dz = Math.abs(playerCar.position.z - sp.position.z);
        
        if (dx < 1.5 && dz < 2) {
            activateShield();
            scene.remove(sp);
            shieldPowerups.splice(i, 1);
        }
    }
}

function activateShield() {
    shieldActive = true;
    shieldTimer = 5;
    playSFX('coin');
    
    // Create shield visual around player car
    if (!shieldMesh) {
        const shieldMat = new THREE.MeshBasicMaterial({ 
            color: 0x00ffff, 
            transparent: true, 
            opacity: 0.25,
            side: THREE.DoubleSide
        });
        shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), shieldMat);
        shieldMesh.position.y = 0.8;
        playerCar.add(shieldMesh);
    }
    shieldMesh.visible = true;
    
    showShieldNotification();
}

function updateShield(deltaTime) {
    if (!shieldActive) return;
    
    shieldTimer -= deltaTime;
    
    // Pulse effect
    if (shieldMesh) {
        shieldMesh.material.opacity = 0.15 + Math.sin(Date.now() * 0.01) * 0.1;
        shieldMesh.rotation.y += 0.02;
    }
    
    if (shieldTimer <= 0) {
        shieldActive = false;
        if (shieldMesh) shieldMesh.visible = false;
    }
}

function isShielded() {
    return shieldActive;
}

function showShieldNotification() {
    const div = document.createElement('div');
    div.className = 'env-notification';
    div.textContent = '🛡️ SHIELD ACTIVE - 5 SEC';
    div.style.color = '#00ffff';
    div.style.borderColor = 'rgba(0, 255, 255, 0.5)';
    document.body.appendChild(div);
    setTimeout(() => {
        div.classList.add('fade-out');
        setTimeout(() => div.remove(), 500);
    }, 1500);
}

// ============ ROAD OBSTACLES ============
let obstacles = [];
let nextObstacleAt = 600;
let obstacleCooldown = 0;

function createPothole(z) {
    const lane = Math.floor(Math.random() * 3);
    const x = getLaneX(lane);
    
    const pothole = new THREE.Group();
    
    // Dark hole
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 1 });
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.8, 8), holeMat);
    hole.rotation.x = -Math.PI / 2;
    hole.position.y = 0.02;
    pothole.add(hole);
    
    // Crack lines around it
    const crackMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
    for (let i = 0; i < 3; i++) {
        const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.2), crackMat);
        crack.rotation.x = -Math.PI / 2;
        crack.rotation.z = (i / 3) * Math.PI;
        crack.position.y = 0.03;
        pothole.add(crack);
    }
    
    pothole.position.set(x, 0, z);
    pothole.userData = { type: 'pothole', lane: lane };
    scene.add(pothole);
    obstacles.push(pothole);
}

function createSpeedBump(z) {
    const lane = Math.floor(Math.random() * 3);
    const x = getLaneX(lane);
    
    const bump = new THREE.Group();
    
    // Yellow bump
    const bumpMat = new THREE.MeshStandardMaterial({ color: 0xddaa00, roughness: 0.6 });
    const bumpMesh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.2, 0.5), bumpMat);
    bumpMesh.position.y = 0.1;
    bump.add(bumpMesh);
    
    // Black stripes
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    for (let sx = -0.8; sx <= 0.8; sx += 0.4) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.52), stripeMat);
        stripe.position.set(sx, 0.1, 0);
        bump.add(stripe);
    }
    
    bump.position.set(x, 0, z);
    bump.userData = { type: 'speedbump', lane: lane };
    scene.add(bump);
    obstacles.push(bump);
}

function createRoadCone(z) {
    const lane = Math.floor(Math.random() * 3);
    const x = getLaneX(lane) + (Math.random() - 0.5) * 1.5;
    
    const cone = new THREE.Group();
    
    // Orange cone body
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xff6600, roughness: 0.7 });
    const coneBody = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 6), coneMat);
    coneBody.position.y = 0.4;
    cone.add(coneBody);
    
    // White reflective stripe
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 4, 8), stripeMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.5;
    cone.add(stripe);
    
    // Base
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xff6600 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.5), baseMat);
    base.position.y = 0.025;
    cone.add(base);
    
    cone.position.set(x, 0, z);
    cone.userData = { type: 'cone', lane: lane };
    scene.add(cone);
    obstacles.push(cone);
}

function spawnObstacles() {
    if (gameState.distance >= nextObstacleAt) {
        nextObstacleAt = gameState.distance + 600 + Math.random() * 400;
        
        const r = Math.random();
        if (r < 0.4) {
            createPothole(playerCar.position.z - ROAD_LENGTH);
        } else if (r < 0.7) {
            createSpeedBump(playerCar.position.z - ROAD_LENGTH);
        } else {
            createRoadCone(playerCar.position.z - ROAD_LENGTH);
        }
    }
}

function updateObstacles() {
    const moveAmt = gameState.speed * 1.5;
    
    // Decrease cooldown
    if (obstacleCooldown > 0) {
        obstacleCooldown -= dt;
    }
    
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.position.z += moveAmt;
        
        // Remove if passed
        if (obs.position.z > playerCar.position.z + 20) {
            scene.remove(obs);
            obstacles.splice(i, 1);
            continue;
        }
        
        // Collision check
        const dx = Math.abs(playerCar.position.x - obs.position.x);
        const dz = Math.abs(playerCar.position.z - obs.position.z);
        
        if (dx < 1.2 && dz < 1.5 && obstacleCooldown <= 0 && !isShielded()) {
            // Drop speed to 30-40 km/h (0.24 - 0.32 in game units)
            gameState.speed = 0.24 + Math.random() * 0.08;
            obstacleCooldown = 5;
            playSFX('crash');
            
            if (obs.userData.type === 'speedbump') {
                // Bounce effect
                playerCar.position.y = 0.3;
                setTimeout(() => { playerCar.position.y = 0; }, 150);
            } else if (obs.userData.type === 'cone') {
                // Remove cone
                scene.remove(obs);
                obstacles.splice(i, 1);
            }
        }
    }
}

function createKiosk(z) {
    const kiosk = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x553322, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x882222, roughness: 0.7 });
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffddaa });
    
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (ROAD_WIDTH / 2 + 5);
    
    // Walls
    const walls = new THREE.Mesh(new THREE.BoxGeometry(3, 2.5, 3), wallMat);
    walls.position.y = 1.25;
    kiosk.add(walls);
    
    // Roof (slightly angled)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.2, 3.5), roofMat);
    roof.position.y = 2.7;
    roof.rotation.x = 0.05;
    kiosk.add(roof);
    
    // Window
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), winMat);
    win.position.set(0, 1.5, -1.51);
    kiosk.add(win);
    
    kiosk.position.set(x, 0, z);
    scene.add(kiosk);
    envProps.push({ mesh: kiosk, baseZ: z });
}



function createTrafficCar(lane, z) {
    const car = new THREE.Group();
    
    const colors = [0x880000, 0x000088, 0x884400, 0x444444, 0x222222, 0x006688, 0x888800, 0x008844];
    const bodyMat = new THREE.MeshStandardMaterial({ 
        color: colors[Math.floor(Math.random() * colors.length)],
        metalness: 0.7,
        roughness: 0.3
    });
    
    // Random vehicle type
    const vType = Math.random();
    let vehicleType = 'sedan';
    if (vType > 0.85) vehicleType = 'truck';
    else if (vType > 0.7) vehicleType = 'suv';
    else if (vType > 0.55) vehicleType = 'van';
    
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8 });
    
    if (vehicleType === 'sedan') {
        // Regular sedan
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.5, 3.8), bodyMat);
        body.position.y = 0.45;
        car.add(body);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 1.6), cabinMat);
        cabin.position.set(0, 0.85, 0.1);
        car.add(cabin);
        car.userData.width = 1.7;
        car.userData.length = 3.8;
    } else if (vehicleType === 'suv') {
        // SUV - taller, wider
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.6, 4.0), bodyMat);
        body.position.y = 0.55;
        car.add(body);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.2), cabinMat);
        cabin.position.set(0, 1.05, 0.0);
        car.add(cabin);
        // Roof rack
        const rackMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.8), rackMat);
        rack.position.set(0, 1.35, 0.0);
        car.add(rack);
        car.userData.width = 1.9;
        car.userData.length = 4.0;
    } else if (vehicleType === 'truck') {
        // Truck - long, boxy
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 2.0), bodyMat);
        cabin.position.set(0, 0.65, -1.2);
        car.add(cabin);
        const cargoMat = new THREE.MeshStandardMaterial({ 
            color: bodyMat.color.getHex() * 0.7, 
            roughness: 0.8 
        });
        const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 3.0), cargoMat);
        cargo.position.set(0, 0.9, 1.0);
        car.add(cargo);
        car.userData.width = 1.9;
        car.userData.length = 5.0;
    } else if (vehicleType === 'van') {
        // Van - boxy, medium
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 4.2), bodyMat);
        body.position.y = 0.7;
        car.add(body);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 1.0), cabinMat);
        cabin.position.set(0, 1.2, -1.2);
        car.add(cabin);
        car.userData.width = 1.8;
        car.userData.length = 4.2;
    }
    
    car.userData.type = vehicleType;
    
    // Headlights
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xffffaa });
    const hlGeo = new THREE.BoxGeometry(0.18, 0.12, 0.06);
    const w = car.userData.width || 1.7;
    const l = car.userData.length || 3.8;
    
    const hlL = new THREE.Mesh(hlGeo, hlMat);
    hlL.position.set(-w/2 + 0.25, 0.45, -l/2);
    car.add(hlL);
    const hlR = new THREE.Mesh(hlGeo, hlMat);
    hlR.position.set(w/2 - 0.25, 0.45, -l/2);
    car.add(hlR);
    
    // Headlight glow
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffcc, transparent: true, opacity: 0.5 });
    const glowL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), glowMat);
    glowL.position.set(-w/2 + 0.25, 0.45, -l/2 - 0.15);
    car.add(glowL);
    const glowR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), glowMat);
    glowR.position.set(w/2 - 0.25, 0.45, -l/2 - 0.15);
    car.add(glowR);
    
    // Taillights
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const tlL = new THREE.Mesh(hlGeo, tlMat);
    tlL.position.set(-w/2 + 0.25, 0.45, l/2);
    car.add(tlL);
    const tlR = new THREE.Mesh(hlGeo, tlMat);
    tlR.position.set(w/2 - 0.25, 0.45, l/2);
    car.add(tlR);
    
    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 8);
    const hw = w/2 + 0.05;
    const hl = l/2 - 0.6;
    
    [[-hw, 0.24, -hl], [hw, 0.24, -hl], [-hw, 0.24, hl], [hw, 0.24, hl]].forEach(pos => {
        const ww = new THREE.Mesh(wheelGeo, wheelMat);
        ww.rotation.z = Math.PI / 2;
        ww.position.set(...pos);
        car.add(ww);
    });
    
    const x = -ROAD_WIDTH / 2 + LANE_WIDTH * lane + LANE_WIDTH / 2;
    car.position.set(x, 0, z);
    car.userData.speed = 0.06 + Math.random() * 0.12;
    car.userData.lane = lane;
    
    scene.add(car);
    return car;
}

// ============ GAME LOGIC ============
function getLaneX(lane) {
    return -ROAD_WIDTH / 2 + LANE_WIDTH * lane + LANE_WIDTH / 2;
}

function initGame() {
    gameState.score = 0;
    gameState.distance = 0;
    gameState.speed = 0.08;
    gameState.targetSpeed = 0.08;
    gameState.nitro = 100;
    gameState.nitroActive = false;
    gameState.nitroBoost = 0;
    gameState.playerLane = 2;
    gameState.targetLane = 2;
    gameState.playerX = getLaneX(2);
    gameState.weather = 'clear';
    gameState.targetWeather = 'clear';
    gameState.weatherTransition = 1;
    gameState.weatherTimer = 5;
    gameState.gear = 1;
    gameState.isBraking = false;
    gameState.nitroFlameIntensity = 0;
    gameState.headlightsOn = true;
    gameState.nitroDriving = false;
    
    cameraMode = 'tpp';
    camera.position.set(0, 5, 11);
    camera.lookAt(0, 0, -25);
    camera.fov = 65;
    camera.updateProjectionMatrix();
    
    trafficCars.forEach(c => scene.remove(c));
    trafficCars = [];
    
    // Clear obstacles
    obstacles.forEach(o => scene.remove(o));
    obstacles = [];
    nextObstacleAt = 600;
    obstacleCooldown = 0;
    
    // Clear shield
    shieldPowerups.forEach(s => scene.remove(s));
    shieldPowerups = [];
    shieldActive = false;
    shieldTimer = 0;
    if (shieldMesh) shieldMesh.visible = false;
    nextShieldAt = 800;
    
    // Reset environment
    gameState.environment = 'city';
    gameState.nextEnvChange = 20000;
    gameState.inTunnel = false;
    gameState.tunnelTriggered = false;
    removeTunnel();
    clearCountryside();
    
    playerCar.position.set(getLaneX(2), 0, 0);
    resetMissionStats();
}

function resetMissionStats() {
    comboCount = 0;
    comboMultiplier = 1;
    comboTimer = 0;
    driftScore = 0;
    driftMultiplier = 1;
    isDrifting = false;
    handbrakeActive = false;
    motionBlurAmount = 0;
    missionStats = {
        distance: 0, score: 0, nitroUsed: 0, carsDodged: 0,
        coinsCollected: 0, timeSurvived: 0, maxSpeedReached: 0
    };
}

let spawnTimer = 0;
function spawnTraffic() {
    spawnTimer++;
    if (spawnTimer < 10) return;
    spawnTimer = 0;
    
    const maxCars = Math.min(8, 3 + Math.floor(gameState.distance / 300));
    if (trafficCars.length < maxCars) {
        const lane = Math.floor(Math.random() * LANE_COUNT);
        trafficCars.push(createTrafficCar(lane, -150 - Math.random() * 100));
    }
}

function update(dt60, dt) {
    if (!gameRunning || gamePaused) return;
    dt60 = dt60 || 1;
    dt = dt || 1/60;
    
    const scoreMultiplier = 1 + upgrades.scoreMultiplier.level * upgrades.scoreMultiplier.effect;
    const wHeld = KEYS['ArrowUp'] || KEYS['KeyW'] || gameState.nitroDriving;
    
    const nitroActive = (KEYS['ShiftLeft'] || KEYS['ShiftRight'] || gameState.nitroActive) && wHeld && gameState.nitro > 0;
    
    // === INPUT ===
    gameState.isBraking = false;
    const nitroExtra = nitroActive ? 0.25 : 0;
    const MIN_SPEED = 0.08; // 10 km/h minimum
    
    if (wHeld) {
        // W: accelerate up to maxSpeed (+ extra if nitro on)
        gameState.targetSpeed = Math.min(gameState.targetSpeed + gameState.acceleration, gameState.maxSpeed + nitroExtra);
    } else if (KEYS['ArrowDown'] || KEYS['KeyS']) {
        gameState.targetSpeed = Math.max(gameState.targetSpeed - gameState.braking, MIN_SPEED);
        gameState.isBraking = true;
    } else if (KEYS['Space']) {
        // Space = handbrake drift
        handbrakeActive = true;
        gameState.isBraking = true;
        const turning = KEYS['ArrowLeft'] || KEYS['ArrowRight'] || KEYS['KeyA'] || KEYS['KeyD'];
        if (turning && gameState.speed > 0.15) {
            // Drift mode
            if (!isDrifting) {
                isDrifting = true;
                driftMultiplier = 1;
                driftTimer = 0;
            }
            gameState.targetSpeed = Math.max(gameState.targetSpeed - gameState.braking * 0.5, MIN_SPEED);
        } else {
            gameState.targetSpeed = Math.max(gameState.targetSpeed - gameState.braking, MIN_SPEED);
        }
    } else {
        handbrakeActive = false;
        gameState.targetSpeed = Math.max(MIN_SPEED, gameState.targetSpeed - gameState.friction);
        if (isDrifting) {
            isDrifting = false;
            driftMultiplier = 1;
        }
    }
    
    // Drift scoring
    if (isDrifting) {
        driftTimer++;
        if (driftTimer % 15 === 0) {
            driftMultiplier = Math.min(5, driftMultiplier + 0.5);
            const points = Math.floor(5 * driftMultiplier);
            driftScore += points;
            gameState.score += points;
        }
    }
    
    // === NITRO (only when W is also held) ===
    if (nitroActive) {
        gameState.nitro = Math.max(0, gameState.nitro - 1.0);
        // Push speed to maxSpeed + 0.25 = +31 km/h extra
        gameState.targetSpeed = Math.max(gameState.targetSpeed, gameState.maxSpeed + 0.15);
        missionStats.nitroUsed++;
        gameState.nitroFlameIntensity = Math.min(1, gameState.nitroFlameIntensity + 0.15);
        updateNitroSound(true);
    } else {
        gameState.nitro = Math.min(
            100 + upgrades.nitroCapacity.level * upgrades.nitroCapacity.effect,
            gameState.nitro + 0.06 + upgrades.nitroRecharge.level * upgrades.nitroRecharge.effect
        );
        gameState.nitroFlameIntensity = Math.max(0, gameState.nitroFlameIntensity - 0.08);
        updateNitroSound(false);
    }
    
    // Slower acceleration during cooldown
    const accelRate = obstacleCooldown > 0 ? 0.04 : 0.12;
    gameState.speed += (gameState.targetSpeed - gameState.speed) * accelRate;
    
    // Brake sound
    updateBrakeSound(gameState.isBraking, gameState.speed);
    
    // Gear
    gameState.gear = Math.min(6, Math.max(1, Math.floor((gameState.speed / (gameState.maxSpeed * 1.5)) * 6) + 1));
    
    // === STEERING ===
    if ((KEYS['ArrowLeft'] || KEYS['KeyA']) && gameState.targetLane > 0 && !KEYS._leftPressed) {
        gameState.targetLane--;
        KEYS._leftPressed = true;
    } else if (!KEYS['ArrowLeft'] && !KEYS['KeyA']) {
        KEYS._leftPressed = false;
    }
    
    if ((KEYS['ArrowRight'] || KEYS['KeyD']) && gameState.targetLane < LANE_COUNT - 1 && !KEYS._rightPressed) {
        gameState.targetLane++;
        KEYS._rightPressed = true;
    } else if (!KEYS['ArrowRight'] && !KEYS['KeyD']) {
        KEYS._rightPressed = false;
    }
    
    const targetX = getLaneX(gameState.targetLane);
    gameState.playerX += (targetX - gameState.playerX) * 0.15;
    playerCar.position.x = gameState.playerX;
    playerCar.rotation.z = THREE.MathUtils.lerp(playerCar.rotation.z, -(targetX - gameState.playerX) * 0.05, 0.1);
    
    // === HEADLIGHTS - ALWAYS ON ===
    const hlIntensity = 6 + gameState.nitroBoost * 6;
    spotLightLeft.intensity = THREE.MathUtils.lerp(spotLightLeft.intensity, hlIntensity, 0.1);
    spotLightRight.intensity = THREE.MathUtils.lerp(spotLightRight.intensity, hlIntensity, 0.1);
    spotLightCenter.intensity = THREE.MathUtils.lerp(spotLightCenter.intensity, hlIntensity * 0.5, 0.1);
    
    // Headlight glow
    if (headlightGlowL && headlightGlowR) {
        headlightGlowL.material.opacity = 0.6 + gameState.nitroFlameIntensity * 0.4;
        headlightGlowR.material.opacity = 0.6 + gameState.nitroFlameIntensity * 0.4;
        headlightGlowL.scale.setScalar(1 + gameState.nitroFlameIntensity * 0.3);
        headlightGlowR.scale.setScalar(1 + gameState.nitroFlameIntensity * 0.3);
    }
    
    // Brake lights
    const brakeColor = gameState.isBraking ? 0xff0000 : 0x660000;
    brakeLightLeft.material.color.setHex(brakeColor);
    brakeLightRight.material.color.setHex(brakeColor);
    
    // Exhaust glow - pulses with speed
    if (exhaustGlowL && exhaustGlowR) {
        const exhaustIntensity = 0.2 + gameState.speed * 0.5 + gameState.nitroFlameIntensity * 0.5;
        exhaustGlowL.material.opacity = Math.min(0.8, exhaustIntensity);
        exhaustGlowR.material.opacity = Math.min(0.8, exhaustIntensity);
        exhaustGlowL.material.color.setHex(gameState.nitroFlameIntensity > 0 ? 0xff6600 : 0x331100);
        exhaustGlowR.material.color.setHex(gameState.nitroFlameIntensity > 0 ? 0xff6600 : 0x331100);
    }
    
    // Nitro flames
    if (nitroFlameL && nitroFlameR) {
        nitroFlameL.material.opacity = gameState.nitroFlameIntensity;
        nitroFlameR.material.opacity = gameState.nitroFlameIntensity;
        nitroFlameL.scale.z = 0.5 + gameState.nitroFlameIntensity * 1.5;
        nitroFlameR.scale.z = 0.5 + gameState.nitroFlameIntensity * 1.5;
    }
    
    // === SCORE ===
    if (gameState.speed > 0.01) {
        gameState.distance += gameState.speed * 12;
        gameState.score += gameState.speed * scoreMultiplier * 8;
    }
    
    missionStats.distance = gameState.distance;
    missionStats.score = gameState.score;
    missionStats.timeSurvived += dt;
    if (gameState.speed * 125 > missionStats.maxSpeedReached) {
        missionStats.maxSpeedReached = gameState.speed * 125;
    }
    
    // === TRAFFIC ===
    spawnTraffic();
    
    for (let i = trafficCars.length - 1; i >= 0; i--) {
        const car = trafficCars[i];
        car.position.z += 0.12 + gameState.speed * 0.8;
        
        // Traffic car lane change - some cars change lanes
        if (!car.userData.laneChangeTimer) car.userData.laneChangeTimer = Math.random() * 200;
        car.userData.laneChangeTimer--;
        
        if (car.userData.laneChangeTimer <= 0) {
            car.userData.laneChangeTimer = 150 + Math.random() * 200;
            // Only 30% cars change lane
            if (Math.random() < 0.3) {
                const newLane = Math.floor(Math.random() * LANE_COUNT);
                const newX = getLaneX(newLane);
                car.userData.targetX = newX;
                car.userData.lane = newLane;
            }
        }
        
        // Smooth lane change
        if (car.userData.targetX !== undefined) {
            car.position.x += (car.userData.targetX - car.position.x) * 0.05;
            if (Math.abs(car.position.x - car.userData.targetX) < 0.1) {
                car.position.x = car.userData.targetX;
                delete car.userData.targetX;
            }
        }
        
        const dx = Math.abs(playerCar.position.x - car.position.x);
        const dz = Math.abs(playerCar.position.z - car.position.z);
        
        if (dx < 1.3 && dz < 2.5) {
            if (!isShielded()) {
                gameOver();
                return;
            }
        }
        
        if (car.position.z > 25) {
            returnToPool(car);
            scene.remove(car);
            trafficCars.splice(i, 1);
            missionStats.carsDodged++;
            
            // Combo system
            comboCount++;
            comboMultiplier = Math.min(5, 1 + Math.floor(comboCount / 3) * 0.5);
            comboTimer = 180; // 3 sec timeout
            
            if (Math.random() < 0.4) {
                const coins = Math.floor((1 + Math.random() * 3) * comboMultiplier * (1 + upgrades.coinsMultiplier.level * upgrades.coinsMultiplier.effect));
                gameState.coins += coins;
                missionStats.coinsCollected += coins;
                playSFX('coin');
            }
            
            // Score bonus for combo
            const scoreBonus = Math.floor(10 * comboMultiplier);
            gameState.score += scoreBonus;
        }
    }
    
    // === SHIELD POWERUPS ===
    spawnShieldPowerups();
    updateShieldPowerups();
    updateShield(dt);
    
    // === OBSTACLES ===
    spawnObstacles();
    updateObstacles();
    
    // === ENVIRONMENT MOVE ===
    const moveAmt = gameState.speed * 1.5;
    
    roadLines.forEach(l => {
        l.mesh.position.z += moveAmt;
        if (l.mesh.position.z > ROAD_LENGTH) l.mesh.position.z -= ROAD_LENGTH * 2;
    });
    
    buildings.forEach(b => {
        b.mesh.position.z += moveAmt;
        if (b.windows) b.windows.forEach(w => {
            w.position.z += moveAmt;
            if (w.position.z > ROAD_LENGTH) w.position.z -= ROAD_LENGTH * 2;
        });
        if (b.mesh.position.z > ROAD_LENGTH) {
            b.mesh.position.z -= ROAD_LENGTH * 2;
            if (b.windows) b.windows.forEach(w => w.position.z -= ROAD_LENGTH * 2);
        }
    });
    
    trees.forEach(t => {
        t.mesh.position.z += moveAmt;
        if (t.mesh.position.z > ROAD_LENGTH) t.mesh.position.z -= ROAD_LENGTH * 2;
    });
    
    envProps.forEach(p => {
        p.mesh.position.z += moveAmt;
        if (p.mesh.position.z > ROAD_LENGTH) p.mesh.position.z -= ROAD_LENGTH * 2;
    });
    
    countrysideProps.forEach(p => {
        p.mesh.position.z += moveAmt;
        // Windmill blade rotation
        if (p.isWindmill && p.blades) {
            p.blades.rotation.z += 0.02;
        }
        if (p.mesh.position.z > ROAD_LENGTH) p.mesh.position.z -= ROAD_LENGTH * 2;
    });
    
    // Cloud drift
    cloudGroups.forEach(cloud => {
        cloud.position.x += cloud.userData.speed;
        if (cloud.position.x > 300) cloud.position.x = -300;
    });
    
    // Tunnel movement
    if (tunnelMesh) {
        tunnelMesh.position.z += moveAmt;
    }
    
    // === ENVIRONMENT SWITCH (every 20,000m) ===
    if (gameState.distance >= gameState.nextEnvChange && !gameState.tunnelTriggered) {
        gameState.tunnelTriggered = true;
        gameState.inTunnel = true;
        createTunnel();
        playSFX('tunnel');
    }
    
    // Tunnel logic - when player enters tunnel
    if (gameState.inTunnel && tunnelMesh) {
        const tunnelDist = Math.abs(tunnelMesh.position.z - playerCar.position.z);
        
        // Player inside tunnel
        if (tunnelDist < 20) {
            // Dark inside tunnel
            scene.fog.near = 2;
            scene.fog.far = 25;
        }
        
        // Player passed tunnel
        if (tunnelMesh.position.z > 30) {
            removeTunnel();
            gameState.inTunnel = false;
            
            // Switch environment
            if (gameState.environment === 'city') {
                switchToCountryside();
            } else {
                switchToCity();
            }
            
            playSFX('envChange');
            gameState.nextEnvChange += 20000;
            gameState.tunnelTriggered = false;
        }
    }
}

// ============ ENVIRONMENT SWITCH ============
function switchToCountryside() {
    gameState.environment = 'countryside';
    currentRoadType = 'highway';
    
    // Remove city objects
    buildings.forEach(b => {
        scene.remove(b.mesh);
        if (b.windows) b.windows.forEach(w => scene.remove(w));
    });
    buildings = [];
    
    trees.forEach(t => scene.remove(t.mesh));
    trees = [];
    
    envProps.forEach(p => scene.remove(p.mesh));
    envProps = [];
    
    // Change road and grass colors
    if (roadMesh && roadMesh.material) {
        roadMesh.material.color.setHex(roadTypeColors.highway.road);
    }
    if (grassMeshL && grassMeshL.material) {
        grassMeshL.material.color.setHex(roadTypeColors.highway.grass);
    }
    if (grassMeshR && grassMeshR.material) {
        grassMeshR.material.color.setHex(roadTypeColors.highway.grass);
    }
    
    // Create countryside
    createCountrysideEnvironment();
    
    showEnvironmentNotification('🛣️ HIGHWAY');
}

function switchToCity() {
    gameState.environment = 'city';
    currentRoadType = 'city';
    
    // Remove countryside
    clearCountryside();
    
    // Restore road color
    if (roadMesh && roadMesh.material) {
        roadMesh.material.color.setHex(roadTypeColors.city.road);
    }
    if (grassMeshL && grassMeshL.material) {
        grassMeshL.material.color.setHex(roadTypeColors.city.grass);
    }
    if (grassMeshR && grassMeshR.material) {
        grassMeshR.material.color.setHex(roadTypeColors.city.grass);
    }
    
    // Recreate city
    createEnvironment();
    
    showEnvironmentNotification('🌃 CITY');
}

function showEnvironmentNotification(text) {
    const div = document.createElement('div');
    div.className = 'env-notification';
    div.textContent = text;
    document.body.appendChild(div);
    setTimeout(() => {
        div.classList.add('fade-out');
        setTimeout(() => div.remove(), 500);
    }, 2500);
}

function showWeatherNotification(weather) {
    const icons = { clear: '🌙', fog: '🌫️', rain: '🌧️', snow: '❄️', thunderstorm: '⛈️' };
    const names = { clear: 'Clear Night', fog: 'Foggy', rain: 'Rainy', snow: 'Snowy', thunderstorm: 'Thunderstorm' };
    const div = document.createElement('div');
    div.className = 'env-notification';
    div.textContent = (icons[weather] || '🌙') + ' ' + (names[weather] || 'Clear');
    document.body.appendChild(div);
    setTimeout(() => {
        div.classList.add('fade-out');
        setTimeout(() => div.remove(), 500);
    }, 2000);
}

function updateCamera() {
    cameraTransition = Math.min(1, cameraTransition + 0.06);
    
    let targetPos, targetLook, targetFov;
    
    if (cameraMode === 'fpp') {
        targetPos = { x: playerCar.position.x, y: 1.3, z: 0 };
        targetLook = { x: playerCar.position.x, y: 1.2, z: -40 };
        targetFov = 80;
        
        // FPP - instant follow, no lag
        camera.position.x = targetPos.x;
        camera.position.y = targetPos.y;
        camera.position.z = targetPos.z;
    } else {
        targetPos = { x: 0, y: 5, z: 11 };
        targetLook = { x: 0, y: 0, z: -25 };
        targetFov = 65;
        
        const t = cameraTransition;
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetPos.x, t * 0.15);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetPos.y, t * 0.12);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetPos.z, t * 0.12);
    }
    
    // Look ahead based on speed
    const lookAhead = -25 - gameState.speed * 10;
    camera.lookAt(
        THREE.MathUtils.lerp(camera.position.x, targetLook.x, 0.3),
        THREE.MathUtils.lerp(camera.position.y, targetLook.y, 0.3),
        THREE.MathUtils.lerp(camera.position.z - 30, lookAhead, 0.3)
    );
    
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, cameraTransition * 0.1);
    camera.updateProjectionMatrix();
}

function updateTimerDisplay() {
    const timerDisplay = document.getElementById('timerDisplay');
    if (!timerDisplay) return;
    
    const seconds = Math.ceil(timeTrialTimer);
    timerDisplay.textContent = seconds;
    
    // Color changes based on time
    timerDisplay.classList.remove('warning', 'danger');
    if (seconds <= 10) {
        timerDisplay.classList.add('danger');
    } else if (seconds <= 20) {
        timerDisplay.classList.add('warning');
    }
}

function updateHUD() {
    const displaySpeed = Math.floor(gameState.speed * 125);
    
    document.getElementById('scoreDisplay').textContent = Math.floor(gameState.score).toLocaleString();
    document.getElementById('distanceDisplay').textContent = `${Math.floor(gameState.distance).toLocaleString()} m`;
    document.getElementById('speedDisplay').textContent = displaySpeed;
    document.getElementById('coinsDisplay').textContent = gameState.coins.toLocaleString();
    document.getElementById('nitroFill').style.width = `${Math.max(0, gameState.nitro)}%`;
    document.getElementById('gearDisplay').textContent = gameState.gear;
    
    const speedPercent = Math.min(1, gameState.speed / (gameState.maxSpeed * 1.5));
    document.getElementById('speedArc').setAttribute('stroke-dasharray', `${speedPercent * 251} 251`);
    
    const rpmBar = document.getElementById('rpmBar');
    if (rpmBar) {
        const rpm = speedPercent * 100;
        rpmBar.style.width = `${Math.min(100, rpm)}%`;
        rpmBar.style.background = rpm > 80 ? '#ff4400' : '#00ff88';
    }
    
    const brakeIndicator = document.getElementById('brakeIndicator');
    if (brakeIndicator) brakeIndicator.style.opacity = gameState.isBraking ? '1' : '0';
    
    // Drift indicator
    const driftInd = document.getElementById('driftIndicator');
    if (driftInd) {
        if (isDrifting) {
            driftInd.classList.remove('hidden');
            document.getElementById('driftText').textContent = `DRIFT x${driftMultiplier.toFixed(1)}`;
        } else {
            driftInd.classList.add('hidden');
        }
    }
    
    // Combo indicator
    const comboInd = document.getElementById('comboIndicator');
    if (comboInd) {
        if (comboCount >= 3) {
            comboInd.classList.remove('hidden');
            document.getElementById('comboText').textContent = `COMBO x${comboMultiplier.toFixed(1)}`;
        } else {
            comboInd.classList.add('hidden');
        }
    }
    
    const activeMission = gameState.missions ? gameState.missions.find(m => !m.completed) : null;
    const tracker = document.getElementById('missionTracker');
    if (activeMission) {
        tracker.classList.remove('hidden');
        let progress = 0;
        switch (activeMission.type) {
            case 'distance': progress = missionStats.distance; break;
            case 'score': progress = missionStats.score; break;
            case 'nitro': progress = missionStats.nitroUsed; break;
            case 'dodge': progress = missionStats.carsDodged; break;
            case 'time': progress = missionStats.timeSurvived; break;
            case 'speed': progress = missionStats.maxSpeedReached; break;
            case 'coins': progress = missionStats.coinsCollected; break;
        }
        document.getElementById('missionProgress').innerHTML = `${activeMission.icon} ${activeMission.name}<br><small>${Math.floor(progress)} / ${activeMission.target}</small>`;
        document.getElementById('missionBar').style.width = `${Math.min(100, (progress / activeMission.target) * 100)}%`;
    } else {
        tracker.classList.add('hidden');
    }
    
    // Weather indicator
    const weatherIndicator = document.getElementById('weatherIndicator');
    if (weatherIndicator) {
        const weatherIcons = { clear: '🌙', fog: '🌫️', rain: '🌧️', snow: '❄️', thunderstorm: '⛈️' };
        const weatherNames = { clear: 'Clear Night', fog: 'Foggy', rain: 'Rainy', snow: 'Snowy', thunderstorm: 'Thunderstorm' };
        const icon = weatherIcons[gameState.weather] || '🌙';
        const name = weatherNames[gameState.weather] || 'Clear Night';
        weatherIndicator.textContent = icon + ' ' + name;
        
        // Flash effect on weather change
        if (gameState.weatherTransition < 0.1) {
            weatherIndicator.style.background = 'rgba(100, 150, 255, 0.9)';
            weatherIndicator.style.transform = 'scale(1.15)';
        } else {
            weatherIndicator.style.background = 'rgba(0, 20, 40, 0.8)';
            weatherIndicator.style.transform = 'scale(1)';
        }
    }
}

function checkMissions() {
    if (!gameState.missions) return;
    
    gameState.missions.forEach(mission => {
        if (mission.completed) return;
        
        let progress = 0;
        switch (mission.type) {
            case 'distance': progress = missionStats.distance; break;
            case 'score': progress = missionStats.score; break;
            case 'nitro': progress = missionStats.nitroUsed; break;
            case 'dodge': progress = missionStats.carsDodged; break;
            case 'time': progress = missionStats.timeSurvived; break;
            case 'speed': progress = missionStats.maxSpeedReached; break;
            case 'coins': progress = missionStats.coinsCollected; break;
        }
        
        if (progress >= mission.target) {
            mission.completed = true;
            gameState.coins += mission.reward;
            showMissionComplete(mission);
        }
    });
    saveMissions();
}

function showMissionComplete(mission) {
    const div = document.createElement('div');
    div.className = 'mission-complete-popup';
    div.setAttribute('style', `
        position: fixed;
        top: 5%;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, rgba(0,30,20,0.95), rgba(0,50,30,0.98));
        border: 1px solid #00ff88;
        border-radius: 6px;
        padding: 6px 14px;
        text-align: center;
        z-index: 200;
        box-shadow: 0 0 15px rgba(0, 255, 136, 0.3);
        animation: slideDown 0.4s ease;
        max-width: 180px;
    `);
    div.innerHTML = `
        <div style="font-size:14px;margin-bottom:2px;">${mission.icon}</div>
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;font-weight:700;color:#00ff88;letter-spacing:1px;margin-bottom:2px;">MISSION COMPLETE</div>
        <div style="color:#fff;font-size:9px;margin-bottom:2px;">${mission.name}</div>
        <div style="font-family:'Teko',sans-serif;font-size:12px;font-weight:600;color:#ffcc00;">+${mission.reward} coins</div>
    `;
    document.body.appendChild(div);
    setTimeout(() => {
        div.style.opacity = '0';
        div.style.transition = 'opacity 0.5s ease';
        setTimeout(() => div.remove(), 500);
    }, 2000);
}

let demoMode = true;
let demoTime = 0;
let lastFrameTime = 0;

function gameLoop(time) {
    requestAnimationFrame(gameLoop);
    
    // Calculate delta time (capped at 50ms to avoid huge jumps)
    const rawDelta = time - lastFrameTime;
    if (rawDelta < (isMobile ? 20 : 16)) return;
    lastFrameTime = time;
    const dt = Math.min(rawDelta / 1000, 0.05);
    const dt60 = dt * 60; // normalize to 60fps equivalent
    
    if (demoMode && !gameRunning) {
        demoTime += 0.003;
        camera.position.x = Math.sin(demoTime) * 3;
        camera.position.y = 4 + Math.sin(demoTime * 0.5) * 0.5;
        camera.position.z = 10 + Math.cos(demoTime) * 2;
        camera.lookAt(0, 1, -20);
        
        const demoMove = 0.02;
        roadLines.forEach(l => {
            l.mesh.position.z += demoMove;
            if (l.mesh.position.z > ROAD_LENGTH) l.mesh.position.z -= ROAD_LENGTH * 2;
        });
        
        updateWeather(dt);
        renderer.render(scene, camera);
        return;
    }
    
    update(dt60, dt);
    updateWeather(dt);
    updateCamera();
    updateHUD();
    checkMissions();
    updateEngineSound();
    updateDynamicMusic(time);
    updateRainSound(gameState.weather === 'rain' || gameState.weather === 'thunderstorm');
    
    // Motion blur on nitro (skip on mobile for performance)
    if (!isMobile) {
        if (gameState.nitroActive && gameState.speed > 0.3) {
            motionBlurAmount = Math.min(3, motionBlurAmount + 0.1);
        } else {
            motionBlurAmount = Math.max(0, motionBlurAmount - 0.15);
        }
        if (motionBlurAmount > 0) {
            renderer.domElement.style.filter = `blur(${motionBlurAmount}px)`;
        } else {
            renderer.domElement.style.filter = 'none';
        }
    } else {
        renderer.domElement.style.filter = 'none';
    }
    
    // Combo decay
    if (comboCount > 0) {
        comboTimer--;
        if (comboTimer <= 0) {
            comboCount = 0;
            comboMultiplier = 1;
        }
    }
    
    // Time Trial timer
    if (timeTrialMode && gameRunning && !gamePaused) {
        timeTrialTimer -= dt;
        updateTimerDisplay();
        if (timeTrialTimer <= 0) {
            timeTrialTimer = 0;
            gameOver();
        }
    }
    
    renderer.render(scene, camera);
}

// ============ SETTINGS ============
let settings = {
    musicVolume: 50,
    sfxVolume: 70,
    gyroEnabled: false,
    showFPS: false
};

function loadSettings() {
    const saved = localStorage.getItem('edg3d_settings');
    if (saved) settings = { ...settings, ...JSON.parse(saved) };
    document.getElementById('musicVolume').value = settings.musicVolume;
    document.getElementById('sfxVolume').value = settings.sfxVolume;
    document.getElementById('gyroToggle').checked = settings.gyroEnabled;
    document.getElementById('fpsToggle').checked = settings.showFPS;
}

function saveSettings() {
    localStorage.setItem('edg3d_settings', JSON.stringify(settings));
}

function showSettings() {
    initAudio();
    playSFX('menuClick');
    loadSettings();
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('settingsMenu').classList.remove('hidden');
}

function hideSettings() {
    playSFX('menuClick');
    saveSettings();
    document.getElementById('settingsMenu').classList.add('hidden');
    document.getElementById('mainMenu').classList.remove('hidden');
}

function updateMusicVolume(val) {
    settings.musicVolume = parseInt(val);
    if (musicGain) musicGain.gain.value = val / 100 * 0.3;
}

function updateSFXVolume(val) {
    settings.sfxVolume = parseInt(val);
    if (masterGain) masterGain.gain.value = val / 100 * 0.5;
}

function toggleGyroscope(enabled) {
    settings.gyroEnabled = enabled;
    saveSettings();
}

function toggleFPS(enabled) {
    settings.showFPS = enabled;
    const fpsEl = document.getElementById('fpsDisplay');
    if (fpsEl) fpsEl.style.display = enabled ? 'block' : 'none';
}

// ============ GAME CONTROL ============
function showModeSelect() {
    initAudio();
    playSFX('menuClick');
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('modeSelectMenu').classList.remove('hidden');
}

function hideModeSelect() {
    playSFX('menuClick');
    document.getElementById('modeSelectMenu').classList.add('hidden');
    document.getElementById('mainMenu').classList.remove('hidden');
}

function startGame() {
    initAudio();
    playSFX('menuClick');
    loadUpgrades();
    loadMissions();
    applyUpgradeEffects();
    timeTrialMode = false;
    initGame();
    demoMode = false;
    
    // Mobile: fullscreen and landscape
    if (isMobile) {
        requestFullscreen();
        lockLandscape();
    }
    
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('modeSelectMenu').classList.add('hidden');
    document.getElementById('gameOverMenu').classList.add('hidden');
    document.getElementById('pauseMenu').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('volumeBtn').classList.remove('hidden');
    document.getElementById('timerPanel').classList.add('hidden');
    
    // Show mobile controls on touch devices
    if (isMobile) {
        document.getElementById('mobileControls').classList.remove('hidden');
        updateLandscapePrompt();
    }
    
    gameRunning = true;
    gamePaused = false;
    startMusic();
}

function startTimeTrial() {
    initAudio();
    playSFX('menuClick');
    loadUpgrades();
    loadMissions();
    applyUpgradeEffects();
    timeTrialMode = true;
    timeTrialTimer = 60;
    initGame();
    demoMode = false;
    
    // Mobile: fullscreen and landscape
    if (isMobile) {
        requestFullscreen();
        lockLandscape();
    }
    
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('modeSelectMenu').classList.add('hidden');
    document.getElementById('gameOverMenu').classList.add('hidden');
    document.getElementById('pauseMenu').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('volumeBtn').classList.remove('hidden');
    document.getElementById('timerPanel').classList.remove('hidden');
    
    // Show mobile controls on touch devices
    if (isMobile) {
        document.getElementById('mobileControls').classList.remove('hidden');
        updateLandscapePrompt();
    }
    
    gameRunning = true;
    gamePaused = false;
    startMusic();
}

function gameOver() {
    gameRunning = false;
    playSFX('crash');
    updateNitroSound(false);
    stopMusic();
    
    const highScore = parseInt(localStorage.getItem(STORAGE_KEYS.highScore)) || 0;
    const isNewRecord = gameState.score > highScore;
    if (isNewRecord) localStorage.setItem(STORAGE_KEYS.highScore, Math.floor(gameState.score));
    
    const coinsEarned = Math.max(1, Math.floor(gameState.score * 0.01));
    gameState.coins += coinsEarned;
    localStorage.setItem(STORAGE_KEYS.coins, gameState.coins);
    
    saveToLeaderboard(Math.floor(gameState.score), Math.floor(gameState.distance));
    
    // Update game over display
    const title = document.querySelector('#gameOverMenu h2');
    const icon = document.querySelector('.gameover-icon');
    
    if (timeTrialMode) {
        if (title) title.textContent = 'TIME UP!';
        if (icon) icon.textContent = '⏱️🏁';
    } else {
        if (title) title.textContent = 'WRECKED!';
        if (icon) icon.textContent = '🚗💥';
    }
    
    document.getElementById('finalScore').textContent = Math.floor(gameState.score).toLocaleString();
    document.getElementById('highScore').textContent = Math.max(highScore, Math.floor(gameState.score)).toLocaleString();
    document.getElementById('finalCoins').textContent = `+${coinsEarned}`;
    
    const newRecordBadge = document.getElementById('newRecordBadge');
    if (newRecordBadge) newRecordBadge.classList.toggle('hidden', !isNewRecord);
    
    document.getElementById('gameOverMenu').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('mobileControls').classList.add('hidden');
    document.getElementById('landscapePrompt').classList.add('hidden');
    document.getElementById('timerPanel').classList.add('hidden');
    
    timeTrialMode = false;
}

function pauseGame() {
    if (!gameRunning) return;
    gamePaused = true;
    stopMusic();
    document.getElementById('pauseMenu').classList.remove('hidden');
}

function resumeGame() {
    gamePaused = false;
    startMusic();
    document.getElementById('pauseMenu').classList.add('hidden');
}

function quitGame() {
    gameRunning = false;
    gamePaused = false;
    timeTrialMode = false;
    demoMode = true;
    stopMusic();
    renderer.domElement.style.filter = 'none';
    
    document.getElementById('mainMenu').classList.remove('hidden');
    document.getElementById('pauseMenu').classList.add('hidden');
    document.getElementById('gameOverMenu').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('mobileControls').classList.add('hidden');
    document.getElementById('timerPanel').classList.add('hidden');
    
    localStorage.setItem(STORAGE_KEYS.coins, gameState.coins);
}

let soundMuted = false;
function toggleVolume() {
    initAudio();
    soundMuted = !soundMuted;
    if (masterGain) {
        masterGain.gain.value = soundMuted ? 0 : 0.5;
    }
    document.getElementById('volumeBtn').textContent = soundMuted ? '🔇' : '🔊';
    playSFX('menuClick');
}

function showCameraModeNotification() {
    const div = document.createElement('div');
    div.className = 'camera-mode-notification';
    div.innerHTML = cameraMode === 'fpp' ? '🎥 FIRST PERSON' : '🎬 THIRD PERSON';
    document.body.appendChild(div);
    setTimeout(() => {
        div.classList.add('fade-out');
        setTimeout(() => div.remove(), 400);
    }, 1200);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ============ STORAGE ============
function loadUpgrades() {
    const saved = localStorage.getItem(STORAGE_KEYS.upgrades);
    if (saved) {
        const s = JSON.parse(saved);
        for (let key in s) if (upgrades[key]) upgrades[key].level = s[key];
    }
    applyUpgradeEffects();
}

function saveUpgrades() {
    const toSave = {};
    for (let key in upgrades) toSave[key] = upgrades[key].level;
    localStorage.setItem(STORAGE_KEYS.upgrades, JSON.stringify(toSave));
}

function applyUpgradeEffects() {
    const car = getSelectedCar();
    const baseSpeed = car ? car.stats.speed : 0.5;
    const baseAccel = car ? car.stats.acceleration : 0.006;
    gameState.maxSpeed = baseSpeed + upgrades.speed.level * upgrades.speed.effect;
    gameState.acceleration = baseAccel + upgrades.acceleration.level * upgrades.acceleration.effect;
}

function loadMissions() {
    const saved = localStorage.getItem(STORAGE_KEYS.missions);
    if (saved) {
        gameState.missions = JSON.parse(saved);
    } else {
        gameState.missions = missionTemplates.slice(0, 5).map(m => ({ ...m, completed: false }));
        saveMissions();
    }
}

function saveMissions() {
    localStorage.setItem(STORAGE_KEYS.missions, JSON.stringify(gameState.missions));
}

function saveToLeaderboard(score, distance) {
    let lb = JSON.parse(localStorage.getItem(STORAGE_KEYS.leaderboard)) || [];
    lb.push({ score, distance, date: new Date().toLocaleDateString() });
    lb.sort((a, b) => b.score - a.score);
    lb = lb.slice(0, 10);
    localStorage.setItem(STORAGE_KEYS.leaderboard, JSON.stringify(lb));
}

// ============ MENUS ============
function showUpgrades() {
    initAudio();
    playSFX('menuClick');
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('upgradesMenu').classList.remove('hidden');
    document.getElementById('totalCoins').textContent = gameState.coins.toLocaleString();
    
    const list = document.getElementById('upgradesList');
    list.innerHTML = '';
    
    for (let key in upgrades) {
        const u = upgrades[key];
        const canAfford = gameState.coins >= u.cost;
        const maxed = u.level >= u.maxLevel;
        
        const div = document.createElement('div');
        div.className = 'upgrade-item';
        div.innerHTML = `
            <div class="upgrade-info">
                <span class="upgrade-icon">${u.icon}</span>
                <div>
                    <strong>${u.name}</strong>
                    <div class="upgrade-level">Level ${u.level}/${u.maxLevel}</div>
                </div>
            </div>
            <button class="upgrade-btn" onclick="buyUpgrade('${key}')" ${!canAfford || maxed ? 'disabled' : ''}>
                ${maxed ? '✓ MAX' : `🪙 ${u.cost}`}
            </button>
        `;
        list.appendChild(div);
    }
}

function hideUpgrades() {
    document.getElementById('upgradesMenu').classList.add('hidden');
    document.getElementById('mainMenu').classList.remove('hidden');
}

// ============ GARAGE ============
function showGarage() {
    initAudio();
    playSFX('menuClick');
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('garageMenu').classList.remove('hidden');
    document.getElementById('garageCoins').textContent = gameState.coins.toLocaleString();
    
    const list = document.getElementById('garageList');
    list.innerHTML = '';
    
    carTypes.forEach(car => {
        const owned = ownedCars.includes(car.id);
        const selected = selectedCarId === car.id;
        const canAfford = gameState.coins >= car.price;
        
        const div = document.createElement('div');
        div.className = 'garage-car-item' + (selected ? ' selected' : '');
        
        const speedPercent = (car.stats.speed / 0.7) * 100;
        const handlingPercent = (car.stats.handling / 1.0) * 100;
        const accelPercent = (car.stats.acceleration / 0.01) * 100;
        
        let btnHtml = '';
        if (selected) {
            btnHtml = `<button class="garage-btn owned" disabled>✓ SELECTED</button>`;
        } else if (owned) {
            btnHtml = `<button class="garage-btn select-btn" onclick="selectCar('${car.id}'); showGarage();">SELECT</button>`;
        } else if (canAfford) {
            btnHtml = `<button class="garage-btn buy-btn" onclick="buyCar('${car.id}'); showGarage();">🪙 ${car.price.toLocaleString()}</button>`;
        } else {
            btnHtml = `<button class="garage-btn disabled" disabled>🪙 ${car.price.toLocaleString()}</button>`;
        }
        
        div.innerHTML = `
            <div class="garage-car-header">
                <span class="garage-car-name">${car.name}</span>
                <span class="garage-car-icon">${car.icon}</span>
            </div>
            <div class="garage-car-desc">${car.description}</div>
            <div class="garage-car-stats">
                <div class="garage-stat">
                    <span class="garage-stat-label">SPEED</span>
                    <div class="garage-stat-bar"><div class="garage-stat-fill speed" style="width:${speedPercent}%"></div></div>
                </div>
                <div class="garage-stat">
                    <span class="garage-stat-label">HANDLING</span>
                    <div class="garage-stat-bar"><div class="garage-stat-fill handling" style="width:${handlingPercent}%"></div></div>
                </div>
                <div class="garage-stat">
                    <span class="garage-stat-label">ACCEL</span>
                    <div class="garage-stat-bar"><div class="garage-stat-fill accel" style="width:${accelPercent}%"></div></div>
                </div>
            </div>
            ${btnHtml}
        `;
        list.appendChild(div);
    });
}

function hideGarage() {
    document.getElementById('garageMenu').classList.add('hidden');
    document.getElementById('mainMenu').classList.remove('hidden');
}

function buyUpgrade(key) {
    const u = upgrades[key];
    if (gameState.coins >= u.cost && u.level < u.maxLevel) {
        gameState.coins -= u.cost;
        u.level++;
        u.cost = Math.floor(u.cost * 1.5);
        localStorage.setItem(STORAGE_KEYS.coins, gameState.coins);
        saveUpgrades();
        applyUpgradeEffects();
        showUpgrades();
    }
}

function showMissions() {
    initAudio();
    playSFX('menuClick');
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('missionsMenu').classList.remove('hidden');
    
    const list = document.getElementById('missionsList');
    list.innerHTML = '';
    
    if (!gameState.missions) loadMissions();
    
    gameState.missions.forEach(mission => {
        const div = document.createElement('div');
        div.className = `mission-item ${mission.completed ? 'completed' : ''}`;
        div.innerHTML = `
            <div class="mission-info">
                <span class="mission-icon">${mission.icon}</span>
                <div>
                    <strong>${mission.name}</strong>
                    <div class="mission-reward">Reward: 🪙 ${mission.reward}</div>
                </div>
            </div>
            ${mission.completed ? '<span class="mission-check">✓</span>' : ''}
        `;
        list.appendChild(div);
    });
}

function hideMissions() {
    document.getElementById('missionsMenu').classList.add('hidden');
    document.getElementById('mainMenu').classList.remove('hidden');
}

function showLeaderboard() {
    initAudio();
    playSFX('menuClick');
    document.getElementById('mainMenu').classList.add('hidden');
    document.getElementById('leaderboardMenu').classList.remove('hidden');
    
    const lb = JSON.parse(localStorage.getItem(STORAGE_KEYS.leaderboard)) || [];
    const list = document.getElementById('leaderboardList');
    list.innerHTML = '';
    
    if (lb.length === 0) {
        list.innerHTML = '<div class="empty-state">No races completed yet!</div>';
        return;
    }
    
    lb.forEach((entry, i) => {
        const medals = ['🥇', '🥈', '🥉'];
        const div = document.createElement('div');
        div.className = `leaderboard-entry rank-${i + 1}`;
        div.innerHTML = `
            <span class="lb-rank">${medals[i] || `#${i + 1}`}</span>
            <span class="lb-date">${entry.date}</span>
            <span class="lb-score">${entry.score.toLocaleString()} pts</span>
            <span class="lb-distance">${entry.distance.toLocaleString()}m</span>
        `;
        list.appendChild(div);
    });
}

function hideLeaderboard() {
    document.getElementById('leaderboardMenu').classList.add('hidden');
    document.getElementById('mainMenu').classList.remove('hidden');
}

// ============ CONTROLS ============
document.addEventListener('keydown', (e) => {
    KEYS[e.code] = true;
    
    if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameRunning) {
            if (gamePaused) resumeGame();
            else pauseGame();
        }
    }
    
    if (e.code === 'KeyV' && gameRunning && !gamePaused) {
        cameraMode = cameraMode === 'tpp' ? 'fpp' : 'tpp';
        cameraTransition = 0;
        showCameraModeNotification();
    }
    
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    KEYS[e.code] = false;
});

// ============ MOBILE DETECTION & FULLSCREEN ============

function checkLandscape() {
    if (!isMobile) return true;
    return window.innerWidth > window.innerHeight;
}

function updateLandscapePrompt() {
    const prompt = document.getElementById('landscapePrompt');
    if (!prompt) return;
    
    if (isMobile && !checkLandscape()) {
        prompt.classList.remove('hidden');
        if (gameRunning && !gamePaused) {
            pauseGame();
        }
    } else {
        prompt.classList.add('hidden');
    }
}

function requestFullscreen() {
    if (!isMobile) return;
    const elem = document.documentElement;
    try {
        if (elem.requestFullscreen) elem.requestFullscreen();
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
        else if (elem.mozRequestFullScreen) elem.mozRequestFullScreen();
        else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
    } catch(e) {}
}

// Lock orientation to landscape if available
function lockLandscape() {
    if (!isMobile) return;
    try {
        if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
        }
    } catch(e) {}
}

// Listen for orientation changes
window.addEventListener('resize', updateLandscapePrompt);
window.addEventListener('orientationchange', () => {
    setTimeout(updateLandscapePrompt, 100);
});

// ============ MOBILE TOUCH CONTROLS ============
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const gasBtn = document.getElementById('gasBtn');
const brakeBtn = document.getElementById('brakeBtn');
const mobileNitroBtn = document.getElementById('mobileNitroBtn');

function haptic(ms) {
    if (navigator.vibrate) navigator.vibrate(ms || 15);
}

// Steering - fast repeat with active class
let leftInterval = null;
let rightInterval = null;

if (leftBtn) {
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(10);
        leftBtn.classList.add('active');
        if (gameState.targetLane > 0) gameState.targetLane--;
        clearInterval(leftInterval);
        leftInterval = setInterval(() => {
            if (gameState.targetLane > 0) gameState.targetLane--;
        }, 100);
    }, { passive: false });
    leftBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        leftBtn.classList.remove('active');
        clearInterval(leftInterval);
    }, { passive: false });
    leftBtn.addEventListener('touchcancel', () => {
        leftBtn.classList.remove('active');
        clearInterval(leftInterval);
    });
}

if (rightBtn) {
    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(10);
        rightBtn.classList.add('active');
        if (gameState.targetLane < LANE_COUNT - 1) gameState.targetLane++;
        clearInterval(rightInterval);
        rightInterval = setInterval(() => {
            if (gameState.targetLane < LANE_COUNT - 1) gameState.targetLane++;
        }, 100);
    }, { passive: false });
    rightBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        rightBtn.classList.remove('active');
        clearInterval(rightInterval);
    }, { passive: false });
    rightBtn.addEventListener('touchcancel', () => {
        rightBtn.classList.remove('active');
        clearInterval(rightInterval);
    });
}

// Gas - hold to accelerate
if (gasBtn) {
    gasBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(10);
        gasBtn.classList.add('active');
        KEYS['KeyW'] = true;
    }, { passive: false });
    gasBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        gasBtn.classList.remove('active');
        KEYS['KeyW'] = false;
    }, { passive: false });
    gasBtn.addEventListener('touchcancel', () => {
        gasBtn.classList.remove('active');
        KEYS['KeyW'] = false;
    });
}

// Brake - hold to brake
if (brakeBtn) {
    brakeBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(10);
        brakeBtn.classList.add('active');
        KEYS['Space'] = true;
        gameState.nitroActive = false;
        gameState.nitroDriving = false;
    }, { passive: false });
    brakeBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        brakeBtn.classList.remove('active');
        KEYS['Space'] = false;
    }, { passive: false });
    brakeBtn.addEventListener('touchcancel', () => {
        brakeBtn.classList.remove('active');
        KEYS['Space'] = false;
    });
}

// Nitro - hold to boost + auto accelerate
if (mobileNitroBtn) {
    mobileNitroBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic(15);
        mobileNitroBtn.classList.add('active');
        gameState.nitroActive = true;
        gameState.nitroDriving = true;
    }, { passive: false });
    mobileNitroBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        mobileNitroBtn.classList.remove('active');
        gameState.nitroActive = false;
        gameState.nitroDriving = false;
    }, { passive: false });
    mobileNitroBtn.addEventListener('touchcancel', () => {
        mobileNitroBtn.classList.remove('active');
        gameState.nitroActive = false;
        gameState.nitroDriving = false;
    });
}

// ============ INIT ============
loadUpgrades();
loadMissions();
initThreeJS();
requestAnimationFrame(gameLoop);
if (isMobile) updateLandscapePrompt();
