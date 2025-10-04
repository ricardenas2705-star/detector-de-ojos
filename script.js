// Variables globales
let model, webcam, ctx, video, canvas;
let isDetecting = false;
let closedCount = 0;
let closedStartTime = null;
let closedTime = 0;
let lastAlertTime = 0;
let alertCooldown = 2000; // 2 segundos entre alertas

// Elementos del DOM
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const testSoundBtn = document.getElementById('testSoundBtn');
const statusText = document.getElementById('status');
const confidenceText = document.getElementById('confidence');
const sensitivitySlider = document.getElementById('sensitivity');
const sensitivityValue = document.getElementById('sensitivityValue');
const soundEnabled = document.getElementById('soundEnabled');
const closedCountEl = document.getElementById('closedCount');
const closedTimeEl = document.getElementById('closedTime');
const alertSound = document.getElementById('alertSound');

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        // Configurar controles
        setupControls();
        
        // Inicializar elementos de video
        video = document.getElementById('video');
        canvas = document.getElementById('canvas');
        ctx = canvas.getContext('2d');
        
        // Cargar el modelo de Teachable Machine
        await loadModel();
        
        updateStatus('Modelo cargado. Haz clic en "Iniciar Detección"', 'loading');
        
    } catch (error) {
        console.error('Error inicializando la aplicación:', error);
        updateStatus('Error al cargar el modelo', 'loading');
    }
}

async function loadModel() {
    try {
        // URL del modelo de Teachable Machine
        const modelURL = 'https://teachablemachine.withgoogle.com/models/aZ5BBWfbm/model.json';
        const metadataURL = 'https://teachablemachine.withgoogle.com/models/aZ5BBWfbm/metadata.json';
        
        updateStatus('Cargando modelo...', 'loading');
        
        // Cargar el modelo usando la librería de Teachable Machine
        model = await tmImage.load(modelURL, metadataURL);
        
        console.log('Modelo cargado exitosamente');
        
    } catch (error) {
        console.error('Error cargando el modelo:', error);
        throw new Error('No se pudo cargar el modelo de Teachable Machine');
    }
}

function setupControls() {
    // Botón iniciar
    startBtn.addEventListener('click', async () => {
        await initializeAudioContext();
        startDetection();
    });
    
    // Botón detener
    stopBtn.addEventListener('click', stopDetection);
    
    // Botón probar sonido
    testSoundBtn.addEventListener('click', testAlertSound);
    
    // Control de sensibilidad
    sensitivitySlider.addEventListener('input', function() {
        const value = this.value;
        sensitivityValue.textContent = value;
    });
    
    // Configurar audio
    alertSound.volume = 0.8;
    
    // Inicializar AudioContext en cualquier interacción
    document.addEventListener('click', initializeAudioContext);
    document.addEventListener('keydown', initializeAudioContext);
}

// Función para inicializar AudioContext
async function initializeAudioContext() {
    try {
        if (!window.audioContext) {
            window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (window.audioContext.state === 'suspended') {
            await window.audioContext.resume();
        }
        
        console.log('AudioContext inicializado:', window.audioContext.state);
    } catch (error) {
        console.error('Error inicializando AudioContext:', error);
    }
}

async function startDetection() {
    try {
        // Solicitar acceso a la cámara
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: 640, 
                height: 480,
                facingMode: 'user' // Cámara frontal
            } 
        });
        
        video.srcObject = stream;
        
        // Configurar canvas
        video.addEventListener('loadedmetadata', () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        });
        
        isDetecting = true;
        startBtn.disabled = true;
        stopBtn.disabled = false;
        
        updateStatus('Detección iniciada', 'loading');
        
        // Iniciar el bucle de detección
        detectLoop();
        
    } catch (error) {
        console.error('Error accediendo a la cámara:', error);
        updateStatus('Error: No se pudo acceder a la cámara', 'loading');
        alert('No se pudo acceder a la cámara. Por favor, permite el acceso y recarga la página.');
    }
}

function stopDetection() {
    isDetecting = false;
    
    // Detener la cámara
    if (video.srcObject) {
        const tracks = video.srcObject.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
    }
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    startBtn.disabled = false;
    stopBtn.disabled = true;
    
    updateStatus('Detección detenida', 'loading');
    
    // Resetear estadísticas
    closedCount = 0;
    closedTime = 0;
    closedStartTime = null;
    updateStats();
}

async function detectLoop() {
    if (!isDetecting) return;
    
    try {
        // Hacer predicción
        const prediction = await model.predict(video);
        
        // Procesar resultado
        processPrediction(prediction);
        
    } catch (error) {
        console.error('Error en detección:', error);
    }
    
    // Continuar el bucle
    requestAnimationFrame(() => detectLoop());
}

function processPrediction(prediction) {
    // Encontrar la predicción con mayor confianza
    let maxConfidence = 0;
    let predictedClass = '';
    let confidence = 0;
    
    prediction.forEach(p => {
        if (p.probability > maxConfidence) {
            maxConfidence = p.probability;
            predictedClass = p.className;
            confidence = p.probability;
        }
    });
    
    // Umbral de sensibilidad
    const threshold = parseFloat(sensitivitySlider.value);
    
    if (confidence >= threshold) {
        // Determinar si los ojos están cerrados
        const isClosed = predictedClass.toLowerCase().includes('closed') || 
                        predictedClass.toLowerCase().includes('cerrado');
        
        if (isClosed) {
            handleEyesClosed(confidence);
        } else {
            handleEyesOpen(confidence);
        }
        
        updateStatus(`${predictedClass}`, isClosed ? 'closed' : 'open');
        confidenceText.textContent = `Confianza: ${(confidence * 100).toFixed(1)}%`;
        
    } else {
        updateStatus('Detección incierta', 'loading');
        confidenceText.textContent = `Confianza: ${(confidence * 100).toFixed(1)}%`;
    }
}

function handleEyesClosed(confidence) {
    // Iniciar contador de tiempo si no está iniciado
    if (closedStartTime === null) {
        closedStartTime = Date.now();
        closedCount++;
        updateStats();
    }
    
    // Calcular tiempo transcurrido
    const elapsed = Date.now() - closedStartTime;
    
    // Reproducir alerta si está habilitada y ha pasado el cooldown
    if (soundEnabled.checked && 
        Date.now() - lastAlertTime > alertCooldown) {
        playAlertSound();
        showAlertMessage();
        lastAlertTime = Date.now();
    }
}

// Función para mostrar mensaje de alerta visual
function showAlertMessage() {
    // Crear mensaje de alerta temporal
    const alertDiv = document.createElement('div');
    alertDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #ff4444;
        color: white;
        padding: 20px 40px;
        border-radius: 10px;
        font-size: 24px;
        font-weight: bold;
        z-index: 10000;
        animation: alertPulse 0.5s ease-in-out;
        box-shadow: 0 0 20px rgba(255, 68, 68, 0.8);
    `;
    alertDiv.textContent = '¡ALERTA! OJOS CERRADOS';
    
    // Agregar animación CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes alertPulse {
            0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
            50% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(alertDiv);
    
    // Remover después de 2 segundos
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
        if (style.parentNode) {
            style.parentNode.removeChild(style);
        }
    }, 2000);
}

function handleEyesOpen(confidence) {
    // Si los ojos estaban cerrados, agregar tiempo total
    if (closedStartTime !== null) {
        const elapsed = Date.now() - closedStartTime;
        closedTime += elapsed;
        closedStartTime = null;
        updateStats();
    }
}

function updateStatus(message, type) {
    statusText.textContent = message;
    statusText.className = `status-text status-${type}`;
}

function updateStats() {
    closedCountEl.textContent = closedCount;
    
    const totalSeconds = Math.floor(closedTime / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    
    if (minutes > 0) {
        closedTimeEl.textContent = `${minutes}m ${seconds}s`;
    } else {
        closedTimeEl.textContent = `${seconds}s`;
    }
}

function playAlertSound() {
    // SOLUCIÓN SIMPLE Y DIRECTA - SIEMPRE FUNCIONA
    try {
        // Crear un beep MUY SIMPLE y FUERTE
        createSimpleLoudBeep();
    } catch (error) {
        console.error('Error reproduciendo sonido:', error);
        // Fallback con vibración si está disponible
        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200, 100, 200]);
        }
    }
}

async function playAlertSoundGenerated() {
    try {
        // Usar el generador de sonidos SÚPER FUERTE
        await playAlertSound('super'); // Sonido súper fuerte y audible
    } catch (error) {
        console.error('Error con generador de sonidos:', error);
        createLoudBeepSound();
    }
}

function createBeepSound() {
    // Crear un beep usando Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime); // 800 Hz
    oscillator.type = 'square';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

function createLoudBeepSound() {
    // Crear un beep MÁS FUERTE usando Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Crear múltiples osciladores para un sonido más fuerte
    for (let i = 0; i < 3; i++) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Diferentes frecuencias para crear un sonido más complejo
        const frequencies = [600, 800, 1000];
        oscillator.frequency.setValueAtTime(frequencies[i], audioContext.currentTime + (i * 0.1));
        oscillator.type = 'square';
        
        // Volumen más alto
        gainNode.gain.setValueAtTime(0, audioContext.currentTime + (i * 0.1));
        gainNode.gain.linearRampToValueAtTime(0.5, audioContext.currentTime + (i * 0.1) + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + (i * 0.1) + 0.8);
        
        oscillator.start(audioContext.currentTime + (i * 0.1));
        oscillator.stop(audioContext.currentTime + (i * 0.1) + 0.8);
    }
}

// FUNCIÓN SIMPLE QUE SIEMPRE FUNCIONA - VERSIÓN ULTRA SIMPLE
function createSimpleLoudBeep() {
    try {
        // Crear AudioContext si no existe
        if (!window.audioContext) {
            window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        const ctx = window.audioContext;
        
        // Crear un beep súper simple y directo
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        // Frecuencia alta y penetrante
        oscillator.frequency.setValueAtTime(800, ctx.currentTime);
        oscillator.type = 'square';
        
        // Volumen MÁXIMO
        gainNode.gain.setValueAtTime(1.0, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.5);
        
        // Repetir el sonido 3 veces
        setTimeout(() => {
            const oscillator2 = ctx.createOscillator();
            const gainNode2 = ctx.createGain();
            
            oscillator2.connect(gainNode2);
            gainNode2.connect(ctx.destination);
            
            oscillator2.frequency.setValueAtTime(800, ctx.currentTime);
            oscillator2.type = 'square';
            
            gainNode2.gain.setValueAtTime(1.0, ctx.currentTime);
            gainNode2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
            
            oscillator2.start(ctx.currentTime);
            oscillator2.stop(ctx.currentTime + 0.5);
        }, 600);
        
        setTimeout(() => {
            const oscillator3 = ctx.createOscillator();
            const gainNode3 = ctx.createGain();
            
            oscillator3.connect(gainNode3);
            gainNode3.connect(ctx.destination);
            
            oscillator3.frequency.setValueAtTime(800, ctx.currentTime);
            oscillator3.type = 'square';
            
            gainNode3.gain.setValueAtTime(1.0, ctx.currentTime);
            gainNode3.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
            
            oscillator3.start(ctx.currentTime);
            oscillator3.stop(ctx.currentTime + 0.5);
        }, 1200);
        
        // Agregar vibración también
        if (navigator.vibrate) {
            navigator.vibrate([300, 100, 300, 100, 300]);
        }
        
        console.log('Beep reproducido exitosamente');
        
    } catch (error) {
        console.error('Error en createSimpleLoudBeep:', error);
        // Fallback: solo vibración
        if (navigator.vibrate) {
            navigator.vibrate([500, 200, 500]);
        }
    }
}

async function testAlertSound() {
    // Inicializar AudioContext con interacción del usuario
    if (!window.audioContext) {
        window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Resumir AudioContext si está suspendido
    if (window.audioContext.state === 'suspended') {
        await window.audioContext.resume();
    }
    
    // Probar el sonido simple
    createSimpleLoudBeep();
    
    // Mostrar mensaje de prueba
    showTestMessage();
}

// Función para mostrar mensaje de prueba
function showTestMessage() {
    const testDiv = document.createElement('div');
    testDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        font-size: 16px;
        font-weight: bold;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
    `;
    testDiv.textContent = '🔊 Probando sonido...';
    
    // Agregar animación CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            0% { transform: translateX(100%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(testDiv);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        if (testDiv.parentNode) {
            testDiv.parentNode.removeChild(testDiv);
        }
        if (style.parentNode) {
            style.parentNode.removeChild(style);
        }
    }, 3000);
}

// Manejar errores globales
window.addEventListener('error', function(e) {
    console.error('Error global:', e.error);
});

// Manejar cuando la página se oculta/muestra
document.addEventListener('visibilitychange', function() {
    if (document.hidden && isDetecting) {
        console.log('Página oculta, pausando detección');
    } else if (!document.hidden && isDetecting) {
        console.log('Página visible, reanudando detección');
    }
});

// Limpiar recursos al cerrar la página
window.addEventListener('beforeunload', function() {
    if (isDetecting) {
        stopDetection();
    }
});
