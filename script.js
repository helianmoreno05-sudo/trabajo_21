let tipoTexto = document.getElementById("tipo");
let tiempoTexto = document.getElementById("tiempo");
let btnIniciar = document.getElementById("btnIniciar");
let btnReiniciar = document.getElementById("btnReiniciar");
let contadorTexto = document.getElementById("contador");

// el sonido se crea con JavaScript, asi no necesita internet ni un archivo de audio
let audio = null;

function sonar() {
    if (audio == null) {
        audio = new AudioContext();
    }

    // 3 pitidos seguidos
    for (let i = 0; i < 3; i++) {
        let pitido = audio.createOscillator();
        let volumen = audio.createGain();

        pitido.frequency.value = 880; // que tan agudo suena
        volumen.gain.value = 0.3;     // que tan fuerte suena

        pitido.connect(volumen);
        volumen.connect(audio.destination);

        let inicio = audio.currentTime + i * 0.4;
        pitido.start(inicio);
        pitido.stop(inicio + 0.25);
    }
}

// minutos de cada sesion
let minTrabajo = 25;
let minCorto = 5;
let minLargo = 15;

// estado del timer
let sesion = "trabajo"; // trabajo, corto o largo
let segundos = minTrabajo * 60;
let corriendo = false;
let intervalo = null;
let sesionesHechas = 0;

function mostrarTiempo() {
    let min = Math.floor(segundos / 60);
    let seg = segundos % 60;

    if (min < 10) min = "0" + min;
    if (seg < 10) seg = "0" + seg;

    tiempoTexto.textContent = min + ":" + seg;
    document.title = min + ":" + seg + " - Pomodoro";
}

function mostrarSesion() {
    document.body.className = "";

    if (sesion == "trabajo") {
        tipoTexto.textContent = "Trabajo";
    } else if (sesion == "corto") {
        tipoTexto.textContent = "Descanso corto";
        document.body.className = "corto";
    } else {
        tipoTexto.textContent = "Descanso largo";
        document.body.className = "largo";
    }
}

function iniciarPausar() {
    if (corriendo) {
        // pausar
        clearInterval(intervalo);
        corriendo = false;
        btnIniciar.textContent = "Continuar";
    } else {
        // el navegador solo deja sonar si el usuario hizo clic antes,
        // por eso el audio se prepara aqui cuando se presiona Iniciar
        if (audio == null) {
            audio = new AudioContext();
        }

        // iniciar o continuar
        corriendo = true;
        btnIniciar.textContent = "Pausar";
        intervalo = setInterval(function () {
            segundos--;
            mostrarTiempo();

            if (segundos <= 0) {
                terminoSesion();
            }
        }, 1000);
    }
}

function terminoSesion() {
    clearInterval(intervalo);
    corriendo = false;
    btnIniciar.textContent = "Iniciar";

    // suena cuando llega a 0
    sonar();

    if (sesion == "trabajo") {
        sesionesHechas++;
        contadorTexto.textContent = sesionesHechas;

        // cada 4 sesiones toca descanso largo
        if (sesionesHechas % 4 == 0) {
            sesion = "largo";
            segundos = minLargo * 60;
        } else {
            sesion = "corto";
            segundos = minCorto * 60;
        }
    } else {
        sesion = "trabajo";
        segundos = minTrabajo * 60;
    }

    mostrarSesion();
    mostrarTiempo();
}

function reiniciar() {
    clearInterval(intervalo);
    corriendo = false;
    btnIniciar.textContent = "Iniciar";

    if (sesion == "trabajo") {
        segundos = minTrabajo * 60;
    } else if (sesion == "corto") {
        segundos = minCorto * 60;
    } else {
        segundos = minLargo * 60;
    }

    mostrarTiempo();
}

btnIniciar.addEventListener("click", iniciarPausar);
btnReiniciar.addEventListener("click", reiniciar);

document.getElementById("btnGuardar").addEventListener("click", function () {
    minTrabajo = Number(document.getElementById("minTrabajo").value) || 25;
    minCorto = Number(document.getElementById("minCorto").value) || 5;
    minLargo = Number(document.getElementById("minLargo").value) || 15;
    reiniciar();
});

// la barra espaciadora tambien inicia o pausa
document.addEventListener("keydown", function (e) {
    if (e.code == "Space" && e.target.tagName != "INPUT" && e.target.tagName != "BUTTON") {
        e.preventDefault();
        iniciarPausar();
    }
});

mostrarTiempo();
