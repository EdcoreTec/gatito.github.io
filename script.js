const entradaTexto = document.getElementById('entrada-texto');
const burbujaHabla = document.getElementById('burbuja-habla');
const bocaGatito = document.querySelector('#gatito .boca');
const ojos = document.querySelectorAll('.ojo');
const cabeza = document.querySelector('.cabeza');
const gatito = document.getElementById('gatito');

let synth = window.speechSynthesis;
let utterance = null;
let audioContext = null;
let audioHabilitado = false;
let ronroneoActivo = false;
let oscillatorRonroneo = null;
let gainNodeRonroneo = null;
let esDispositivoMovil = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

// ========== FUNCIONES DE AUDIO Y VIBRACIÓN ==========

// Función para vibrar (solo funciona en algunos contextos)
function intentarVibrar() {
    if (!esDispositivoMovil) return;
    
    if (navigator.vibrate) {
        try {
            navigator.vibrate(500);
            console.log('📱 Vibración activada');
        } catch (error) {
            console.log('No se pudo activar la vibración:', error);
        }
    }
}

// Función para detener vibración
function detenerVibracion() {
    if (navigator.vibrate) {
        try {
            navigator.vibrate(0);
        } catch (error) {
            console.log('Error deteniendo vibración:', error);
        }
    }
}

// Función para inicializar audio
function inicializarAudio() {
    if (audioHabilitado) return;
    
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioHabilitado = true;
        console.log('Audio habilitado');
    } catch (e) {
        console.log('Audio no soportado:', e);
    }
}

// Función para reproducir maullido SUAVE
function reproducirMaullido() {
    if (!audioHabilitado) {
        inicializarAudio();
    }
    
    if (!audioContext) {
        animarMaullido();
        return;
    }
    
    try {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(320, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(220, audioContext.currentTime + 0.3);
        oscillator.frequency.linearRampToValueAtTime(280, audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.4);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.7);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.75);
        
        animarMaullido();
        
    } catch (error) {
        animarMaullido();
    }
}

// Función para INICIAR ronroneo
function iniciarRonroneo() {
    if (!audioHabilitado || ronroneoActivo || !audioContext) return;
    
    try {
        ronroneoActivo = true;
        
        oscillatorRonroneo = audioContext.createOscillator();
        gainNodeRonroneo = audioContext.createGain();
        
        oscillatorRonroneo.type = 'sine';
        oscillatorRonroneo.frequency.setValueAtTime(120, audioContext.currentTime);
        
        gainNodeRonroneo.gain.setValueAtTime(0, audioContext.currentTime);
        gainNodeRonroneo.gain.linearRampToValueAtTime(0.15, audioContext.currentTime + 0.3);
        
        oscillatorRonroneo.connect(gainNodeRonroneo);
        gainNodeRonroneo.connect(audioContext.destination);
        
        oscillatorRonroneo.start();
        
        gatito.classList.add('ronroneando');
        
        if (esDispositivoMovil) {
            intentarVibrar();
        }
        
        console.log('🐱 Ronroneo activado' + (esDispositivoMovil ? ' con vibración' : ''));
        
    } catch (error) {
        console.log('Error en ronroneo:', error);
        ronroneoActivo = false;
    }
}

// Función para DETENER ronroneo
function detenerRonroneo() {
    if (!ronroneoActivo) return;
    
    try {
        if (oscillatorRonroneo) {
            gainNodeRonroneo.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            setTimeout(() => {
                if (oscillatorRonroneo) {
                    oscillatorRonroneo.stop();
                }
            }, 500);
        }
        
        ronroneoActivo = false;
        oscillatorRonroneo = null;
        gainNodeRonroneo = null;
        
        gatito.classList.remove('ronroneando');
        
        if (esDispositivoMovil) {
            detenerVibracion();
        }
        
        console.log('🐱 Ronroneo desactivado');
        
    } catch (error) {
        console.log('Error deteniendo ronroneo:', error);
        ronroneoActivo = false;
    }
}

// ========== FUNCIONES DE ANIMACIÓN ==========

// Función para animar el maullido
function animarMaullido() {
    bocaGatito.classList.add('hablando');
    gatito.classList.add('maulliendo');
    
    setTimeout(() => {
        bocaGatito.classList.remove('hablando');
    }, 500);
    
    setTimeout(() => {
        gatito.classList.remove('maulliendo');
    }, 300);
}

// Función para hacer que las pupilas sigan el ratón/dedo
function seguirConMirada(e) {
    const esTouch = e.type.includes('touch');
    const clientX = esTouch ? e.touches[0].clientX : e.clientX;
    const clientY = esTouch ? e.touches[0].clientY : e.clientY;
    
    const cabezaRect = cabeza.getBoundingClientRect();
    const centroCabezaX = cabezaRect.left + cabezaRect.width / 2;
    const centroCabezaY = cabezaRect.top + cabezaRect.height / 2;
    
    const deltaX = clientX - centroCabezaX;
    const deltaY = clientY - centroCabezaY;
    
    const maxMovimientoX = 5;
    const maxMovimientoY = 3;
    
    let movimientoX = (deltaX / cabezaRect.width) * maxMovimientoX * 2;
    let movimientoY = (deltaY / cabezaRect.height) * maxMovimientoY * 2;
    
    movimientoX = Math.max(-maxMovimientoX, Math.min(maxMovimientoX, movimientoX));
    movimientoY = Math.max(-maxMovimientoY, Math.min(maxMovimientoY, movimientoY));
    
    ojos.forEach(ojo => {
        ojo.style.setProperty('--movimiento-x', `${movimientoX}px`);
        ojo.style.setProperty('--movimiento-y', `${movimientoY}px`);
    });
}

// Función para resetear las pupilas
function resetearMirada() {
    ojos.forEach(ojo => {
        ojo.style.setProperty('--movimiento-x', '0px');
        ojo.style.setProperty('--movimiento-y', '0px');
    });
}

// ========== FUNCIONES DE HABLA ==========

// Función para detener la voz
function detenerHabla() {
    if (synth.speaking) {
        synth.cancel();
    }
}

// Función para hacer que el gatito "hable"
function hacerGatitoHablar(texto) {
    detenerHabla();

    burbujaHabla.textContent = texto;
    burbujaHabla.style.opacity = 1;
    bocaGatito.classList.add('hablando');

    utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'es-ES';
    utterance.pitch = 1.8;
    utterance.rate = 0.85;
    utterance.volume = 0.9;

    utterance.onend = () => {
        bocaGatito.classList.remove('hablando');
        setTimeout(() => {
            burbujaHabla.style.opacity = 0;
        }, 2000);
    };

    utterance.oncancel = () => {
        bocaGatito.classList.remove('hablando');
    };

    synth.speak(utterance);
}

// ========== EVENT LISTENERS ==========

// Inicializar audio con el primer clic
document.addEventListener('click', function inicializarAudioPrimeraVez() {
    inicializarAudio();
    document.removeEventListener('click', inicializarAudioPrimeraVez);
});

// Seguimiento de mirada
document.addEventListener('mousemove', seguirConMirada);
document.addEventListener('touchmove', seguirConMirada);
document.addEventListener('mouseleave', resetearMirada);

// Ronroneo al pasar el mouse
gatito.addEventListener('mouseenter', iniciarRonroneo);
gatito.addEventListener('mouseleave', detenerRonroneo);

// Ronroneo en móvil (al tocar)
gatito.addEventListener('touchstart', function(e) {
    e.preventDefault();
    iniciarRonroneo();
});

gatito.addEventListener('touchend', function(e) {
    e.preventDefault();
    setTimeout(detenerRonroneo, 1000);
});

// Maullido al hacer clic
gatito.addEventListener('click', function(e) {
    e.stopPropagation();
    reproducirMaullido();
});

// Maullido en móvil
gatito.addEventListener('touchend', function(e) {
    e.preventDefault();
    reproducirMaullido();
});

// Hablar al escribir
entradaTexto.addEventListener('input', () => {
    const texto = entradaTexto.value.trim();
    if (texto.length > 0) {
        hacerGatitoHablar(texto);
    } else {
        detenerHabla();
        burbujaHabla.style.opacity = 0;
        bocaGatito.classList.remove('hablando');
        burbujaHabla.textContent = 'Escribe para que hable...';
    }
});

// Hablar al presionar Enter
entradaTexto.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const texto = entradaTexto.value.trim();
        if (texto.length > 0) {
            hacerGatitoHablar(texto);
        }
    }
});

// ========== INICIALIZACIÓN ==========

window.onload = () => {
    burbujaHabla.style.opacity = 1;
    setTimeout(() => {
        burbujaHabla.style.opacity = 0;
    }, 3000);
    
    if (esDispositivoMovil) {
        console.log('📱 Modo móvil detectado');
    } else {
        console.log('💻 Modo desktop detectado');
    }
};

// Hacer la placa clickeable para cambiar el nombre
const placa = document.querySelector('.placa');
const nombrePlaca = document.querySelector('.nombre-placa');

placa.addEventListener('click', function(e) {
    e.stopPropagation();
    const nuevoNombre = prompt('¿Cómo se llama tu gatito?', 'GATITO');
    if (nuevoNombre && nuevoNombre.trim() !== '') {
        nombrePlaca.textContent = nuevoNombre.trim().toUpperCase().substring(0, 8);
    }
});

placa.addEventListener('touchend', function(e) {
    e.preventDefault();
    const nuevoNombre = prompt('¿Cómo se llama tu gatito?', 'GATITO');
    if (nuevoNombre && nuevoNombre.trim() !== '') {
        nombrePlaca.textContent = nuevoNombre.trim().toUpperCase().substring(0, 8);
    }
});