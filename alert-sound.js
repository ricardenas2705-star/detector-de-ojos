// Generador de sonido de alerta usando Web Audio API
// Este archivo proporciona funciones para crear sonidos de alerta

class AlertSoundGenerator {
    constructor() {
        this.audioContext = null;
        this.isInitialized = false;
    }

    async initialize() {
        if (this.isInitialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.isInitialized = true;
        } catch (error) {
            console.error('Error inicializando AudioContext:', error);
        }
    }

    // Crear un beep agudo para alerta
    createHighBeep() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Frecuencia alta para alerta
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
        oscillator.type = 'square';
        
        // Envelope de volumen
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    // Crear un beep grave para alerta
    createLowBeep() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Frecuencia baja para alerta
        oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator.type = 'sawtooth';
        
        // Envelope de volumen
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.4, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    // Crear sonido de alerta complejo (múltiples tonos) - MÁS FUERTE
    createComplexAlert() {
        if (!this.audioContext) return;
        
        const frequencies = [600, 800, 1000, 1200];
        const oscillators = [];
        const gainNodes = [];
        
        frequencies.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
            oscillator.type = 'square'; // Cambiar a square para sonido más fuerte
            
            // Tiempos escalonados más cortos
            const startTime = this.audioContext.currentTime + (index * 0.05);
            
            // Volumen MÁS ALTO
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.6, startTime + 0.01); // Aumentado de 0.2 a 0.6
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.6); // Duración más larga
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.6);
            
            oscillators.push(oscillator);
            gainNodes.push(gainNode);
        });
        
        // Agregar un segundo conjunto de sonidos para hacerlo aún más fuerte
        setTimeout(() => {
            frequencies.forEach((freq, index) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                oscillator.type = 'square';
                
                const startTime = this.audioContext.currentTime + (index * 0.05);
                
                gainNode.gain.setValueAtTime(0, startTime);
                gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + 0.4);
            });
        }, 300);
    }

    // Crear sonido de sirena - MÁS FUERTE
    createSirenSound() {
        if (!this.audioContext) return;
        
        // Crear múltiples osciladores para un sonido más fuerte
        for (let i = 0; i < 2; i++) {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            
            // Modulación de frecuencia para efecto sirena
            const modulation = this.audioContext.createOscillator();
            const modulationGain = this.audioContext.createGain();
            
            modulation.connect(modulationGain);
            modulationGain.connect(oscillator.frequency);
            
            modulation.frequency.setValueAtTime(3, this.audioContext.currentTime); // 3 Hz modulación más rápida
            modulationGain.gain.setValueAtTime(300, this.audioContext.currentTime); // ±300 Hz variación mayor
            
            oscillator.frequency.setValueAtTime(600 + (i * 400), this.audioContext.currentTime); // Frecuencias base diferentes
            
            // Volumen MÁS ALTO
            gainNode.gain.setValueAtTime(0.7, this.audioContext.currentTime); // Aumentado de 0.3 a 0.7
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.2); // Duración más larga
            
            modulation.start(this.audioContext.currentTime);
            oscillator.start(this.audioContext.currentTime);
            modulation.stop(this.audioContext.currentTime + 1.2);
            oscillator.stop(this.audioContext.currentTime + 1.2);
        }
    }

    // Crear sonido de alerta SÚPER FUERTE - NUEVO
    createSuperLoudAlert() {
        if (!this.audioContext) return;
        
        // Crear una secuencia de sonidos muy fuertes
        const frequencies = [400, 600, 800, 1000, 1200, 1400];
        
        frequencies.forEach((freq, index) => {
            // Crear 3 osciladores por frecuencia para máximo volumen
            for (let j = 0; j < 3; j++) {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime + (index * 0.1));
                oscillator.type = 'square';
                
                // Volumen MÁXIMO
                gainNode.gain.setValueAtTime(0, this.audioContext.currentTime + (index * 0.1));
                gainNode.gain.linearRampToValueAtTime(0.8, this.audioContext.currentTime + (index * 0.1) + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + (index * 0.1) + 0.8);
                
                oscillator.start(this.audioContext.currentTime + (index * 0.1));
                oscillator.stop(this.audioContext.currentTime + (index * 0.1) + 0.8);
            }
        });
        
        // Agregar un segundo conjunto después de un breve delay
        setTimeout(() => {
            frequencies.forEach((freq, index) => {
                for (let j = 0; j < 2; j++) {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);
                    
                    oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime + (index * 0.08));
                    oscillator.type = 'square';
                    
                    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime + (index * 0.08));
                    gainNode.gain.linearRampToValueAtTime(0.6, this.audioContext.currentTime + (index * 0.08) + 0.01);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + (index * 0.08) + 0.6);
                    
                    oscillator.start(this.audioContext.currentTime + (index * 0.08));
                    oscillator.stop(this.audioContext.currentTime + (index * 0.08) + 0.6);
                }
            });
        }, 400);
    }
}

// Instancia global
const alertSoundGenerator = new AlertSoundGenerator();

// Función para inicializar y reproducir alerta
async function playAlertSound(type = 'super') {
    await alertSoundGenerator.initialize();
    
    switch (type) {
        case 'high':
            alertSoundGenerator.createHighBeep();
            break;
        case 'low':
            alertSoundGenerator.createLowBeep();
            break;
        case 'complex':
            alertSoundGenerator.createComplexAlert();
            break;
        case 'siren':
            alertSoundGenerator.createSirenSound();
            break;
        case 'super':
            alertSoundGenerator.createSuperLoudAlert();
            break;
        default:
            alertSoundGenerator.createSuperLoudAlert(); // Usar el más fuerte por defecto
    }
}

// Exportar para uso global
window.AlertSoundGenerator = AlertSoundGenerator;
window.playAlertSound = playAlertSound;
