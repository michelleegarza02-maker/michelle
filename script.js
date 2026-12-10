/* =========================================
   ENTRE DECISIONES
   ========================================= */


/* =========================================
   1. SONIDOS DEL JUEGO
   ========================================= */

let contextoAudio;

function obtenerAudio() {
  if (!contextoAudio) {
    const AudioContexto =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContexto) return null;

    contextoAudio = new AudioContexto();
  }

  if (contextoAudio.state === "suspended") {
    contextoAudio.resume();
  }

  return contextoAudio;
}

// Sonido positivo
function sonidoAcierto() {
  const audio = obtenerAudio();
  if (!audio) return;

  [523, 659, 784].forEach((frecuencia, i) => {
    const sonido = audio.createOscillator();
    const volumen = audio.createGain();
    const inicio = audio.currentTime + i * 0.15;

    sonido.frequency.value = frecuencia;
    sonido.connect(volumen);
    volumen.connect(audio.destination);

    volumen.gain.setValueAtTime(0.15, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.001, inicio + 0.2);

    sonido.start(inicio);
    sonido.stop(inicio + 0.2);
  });
}

// Sonido de error
function sonidoError() {
  const audio = obtenerAudio();
  if (!audio) return;

  const sonido = audio.createOscillator();
  const volumen = audio.createGain();

  sonido.type = "sawtooth";
  sonido.frequency.value = 180;

  sonido.connect(volumen);
  volumen.connect(audio.destination);

  volumen.gain.setValueAtTime(0.12, audio.currentTime);
  volumen.gain.exponentialRampToValueAtTime(
    0.001,
    audio.currentTime + 0.35
  );

  sonido.start();
  sonido.stop(audio.currentTime + 0.35);
}


/* =========================================
   2. MODO DE DECISIONES ORIGINAL
   ========================================= */

const historias = [
  {
    emoji: "😟",
    gif: "rechazo.gif",
    titulo: "El miedo al rechazo",
    historia: "Un compañero nuevo quiere integrarse al grupo, pero los demás no parecen interesados. ¿Qué harías?",
    opciones: [
      ["Invitarlo a participar y conocerlo.", 1, "Le demuestras empatía y le das la oportunidad de sentirse incluido."],
      ["Ignorarlo como los demás.", 0, "Podría sentirse excluido y pensar que no quieren conocerlo."],
      ["Esperar a que alguien más lo invite.", 0, "A veces tomar la iniciativa puede hacer una gran diferencia."]
    ]
  },
  {
    emoji: "😤",
    gif: "frustracion.gif",
    titulo: "La frustración",
    historia: "Estás realizando una actividad escolar y no consigues resolverla. Comienzas a desesperarte. ¿Qué decides hacer?",
    opciones: [
      ["Respirar y volver a intentarlo.", 1, "Controlar tus emociones te ayuda a buscar soluciones."],
      ["Rendirme porque no puedo.", 0, "Rendirse demasiado pronto impide descubrir nuevas formas de resolverlo."],
      ["Enojarme con mis compañeros.", 0, "Descargar tu frustración en otros puede empeorar la situación."]
    ]
  },
  {
    emoji: "🤝",
    gif: "desacuerdos.gif",
    titulo: "Un desacuerdo",
    historia: "En un trabajo en equipo, alguien propone una idea diferente a la tuya. ¿Cómo reaccionas?",
    opciones: [
      ["Escuchar su propuesta y dialogar.", 1, "Escuchar otras opiniones permite encontrar mejores soluciones."],
      ["Insistir en que solo mi idea sirve.", 0, "No considerar otras opiniones puede generar conflictos."],
      ["Dejar de participar.", 0, "Alejarte no ayuda a resolver el desacuerdo."]
    ]
  },
  {
    emoji: "📚",
    gif: "presionescolar.gif",
    titulo: "La presión escolar",
    historia: "Tienes varias tareas pendientes y sientes mucha presión por terminarlas. ¿Qué haces?",
    opciones: [
      ["Organizar mis actividades y pedir ayuda si la necesito.", 1, "Planear y buscar apoyo puede ayudarte a manejar mejor la situación."],
      ["Dejar todo para el último momento.", 0, "Esto puede aumentar la presión y dificultar tus actividades."],
      ["Preocuparme sin intentar organizarme.", 0, "Identificar qué puedes hacer primero ayuda a avanzar."]
    ]
  },
  {
    emoji: "🌟",
    gif: "trabajoenequipo.gif",
    titulo: "El valor del equipo",
    historia: "Un integrante del equipo tiene dificultades para completar su parte del proyecto. ¿Qué harías?",
    opciones: [
      ["Apoyarlo y buscar una solución juntos.", 1, "La colaboración fortalece al equipo y ayuda a cumplir los objetivos."],
      ["Hacer como si no fuera mi problema.", 0, "Ignorar la situación puede afectar el resultado del equipo."],
      ["Culparlo frente a todos.", 0, "Señalar a alguien no resuelve el problema y puede lastimarlo."]
    ]
  }
];

let actual = 0;
let puntos = 0;

function iniciarJuego() {
  if (!document.getElementById("opciones")) return;

  actual = 0;
  puntos = 0;

  mostrarHistoria();
}

function mostrarHistoria() {
  const h = historias[actual];

  document.getElementById("numero").textContent =
    `Escenario ${actual + 1} de ${historias.length}`;

  document.getElementById("puntos").textContent =
    `⭐ ${puntos} puntos`;

  document.getElementById("avance").style.width =
    `${(actual + 1) / historias.length * 100}%`;

  // Mostrar GIF del tema
  document.getElementById("emoji").innerHTML =
    `<img src="imagenes/${h.gif}" alt="${h.titulo}" class="gif-juego">`;

  document.getElementById("titulo").textContent = h.titulo;
  document.getElementById("historia").textContent = h.historia;

  document.getElementById("mensaje").textContent = "";

  document.getElementById("siguiente").classList.add("oculto");

  const contenedor = document.getElementById("opciones");
  contenedor.innerHTML = "";

  h.opciones.forEach((opcion) => {
    const boton = document.createElement("button");

    boton.className = "opcion";
    boton.textContent = opcion[0];

    boton.addEventListener("click", () => elegir(opcion));

    contenedor.appendChild(boton);
  });
}

function elegir(opcion) {
  const botones = document.querySelectorAll(".opcion");

  botones.forEach(boton => {
    boton.disabled = true;
  });

  // Cambiar GIF según la respuesta
  if (opcion[1] === 1) {
    sonidoAcierto();

    document.getElementById("emoji").innerHTML =
      '<img src="imagenes/correcto.gif" alt="Respuesta correcta" class="gif-juego">';

  } else {
    sonidoError();

    document.getElementById("emoji").innerHTML =
      '<img src="imagenes/incorrecto.gif" alt="Respuesta incorrecta" class="gif-juego">';
  }

  puntos += opcion[1];

  document.getElementById("puntos").textContent =
    `⭐ ${puntos} puntos`;

  document.getElementById("mensaje").textContent = opcion[2];

  document.getElementById("siguiente").classList.remove("oculto");

  document.getElementById("siguiente").textContent =
    actual === historias.length - 1
      ? "VER RESULTADOS →"
      : "CONTINUAR →";
}

function siguienteHistoria() {
  actual++;

  if (actual < historias.length) {
    mostrarHistoria();
  } else {
    localStorage.setItem("puntosEntreDecisiones", puntos);
    window.location.href = "resultados.html";
  }
}


/* =========================================
   3. MOSTRAR RESULTADOS
   ========================================= */

function mostrarResultados() {
  const calificacion = document.getElementById("calificacion");

  if (!calificacion) return;

  const total =
    Number(localStorage.getItem("puntosEntreDecisiones")) || 0;

  calificacion.textContent = `${total} / 5`;

  let mensaje = "";

  if (total === 5) {
    mensaje = "¡Excelente! Tomaste decisiones reflexivas en todos los escenarios. 🌟";
  } else if (total >= 3) {
    mensaje = "¡Muy bien! Has demostrado que puedes reflexionar sobre tus decisiones. 💗";
  } else {
    mensaje = "Cada experiencia es una oportunidad para aprender y mejorar. ¡Sigue intentando! ✨";
  }

  document.getElementById("mensajeFinal").textContent = mensaje;
}

function reiniciar() {
  localStorage.removeItem("puntosEntreDecisiones");
}

/* =========================================
   4. MODO HISTORIA
   ========================================= */

const modoHistorias = [

  {
    tema: "EL RECHAZO",
    emoji: "👩‍🎓",
    titulo: "Un lugar para todos",
    imagen: "imagenes/foto1.jpg",
    imagenBien: "imagenes/foto1bien.jpg",
    personaje: "Sofía, tu compañera",

    inicio: "Hola, soy nueva en el salón. Me gustaría integrarme a su equipo, pero parece que ya todos tienen sus grupos. ¿Crees que pueda participar?",

    opciones: [
      {
        texto: "¡Claro! Ven, te presentamos al equipo.",
        correcta: true,
        consecuencia: "¡Una nueva amistad!",
        desarrollo: "Invitas a Sofía a participar. Al principio está un poco nerviosa, pero los demás comienzan a conocerla. Pronto aporta una idea que ayuda mucho al proyecto y todos trabajan juntos.",
        reflexion: "Incluir a alguien puede parecer un pequeño gesto, pero puede hacer que esa persona se sienta bienvenida y valorada."
      },
      {
        texto: "No, ya tenemos el equipo completo.",
        correcta: false,
        consecuencia: "Un momento incómodo",
        desarrollo: "Sofía se aleja sintiéndose excluida. Después, el profesor nota que no tiene equipo y pregunta si alguien puede ayudar a integrarla. La situación se vuelve incómoda.",
        ejemplos: [
          "Preguntarle si quiere trabajar con ustedes.",
          "Presentarla con los demás integrantes.",
          "Invitarla a compartir alguna idea para el proyecto."
        ],
        reflexion: "Antes de excluir a alguien, piensa cómo te sentirías en su lugar. La empatía ayuda a construir un ambiente donde todos puedan participar."
      }
    ]
  },

  {
    tema: "LA FRUSTRACIÓN",
    emoji: "😣",
    titulo: "No sale como esperaba",
    imagen: "imagenes/foto2.jpg",
    imagenBien: "imagenes/foto2bien.jpg",
    personaje: "Diego, tu compañero",

    inicio: "Llevamos mucho tiempo intentando resolver esta actividad y no nos sale. ¡Ya me desesperé! ¿Qué hacemos?",

    opciones: [
      {
        texto: "Tomemos un descanso y busquemos otra forma.",
        correcta: true,
        consecuencia: "Una nueva oportunidad",
        desarrollo: "Diego se tranquiliza y ambos revisan el problema con más calma. Descubren un error y consiguen resolver la actividad. Se dan cuenta de que no todo tiene que salir bien al primer intento.",
        reflexion: "Sentir frustración es normal. Aprender a detenerte, respirar y buscar alternativas puede ayudarte a resolver los problemas."
      },
      {
        texto: "¡Ya me cansé! Mejor dejemos todo.",
        correcta: false,
        consecuencia: "El problema continúa",
        desarrollo: "Los dos dejan de trabajar y la actividad queda incompleta. Después se dan cuenta de que pudieron pedir ayuda o intentarlo de otra manera.",
        ejemplos: [
          "Hacer una pausa para tranquilizarse.",
          "Dividir la actividad en pasos más pequeños.",
          "Preguntar al profesor o a un compañero cómo resolver la duda."
        ],
        reflexion: "Cuando algo no sale como esperabas, rendirte o reaccionar con enojo no siempre soluciona la situación. Puedes buscar apoyo y probar otra estrategia."
      }
    ]
  },

  {
    tema: "LOS DESACUERDOS",
    emoji: "💬",
    titulo: "Dos ideas diferentes",
    imagen: "imagenes/foto3.jpg",
    imagenBien: "imagenes/foto3bien.jpg",
    personaje: "Valeria, tu compañera",

    inicio: "Para el proyecto tengo una idea diferente a la tuya. Creo que deberíamos escuchar ambas propuestas. ¿Qué opinas?",

    opciones: [
      {
        texto: "Escuchemos las dos ideas y lleguemos a un acuerdo.",
        correcta: true,
        consecuencia: "Un equipo que sabe dialogar",
        desarrollo: "Ambos explican sus propuestas sin interrumpirse. Descubren que pueden combinar algunas ideas y crean un proyecto mejor de lo que imaginaban.",
        reflexion: "No siempre tenemos que pensar igual. Escuchar, respetar y dialogar permite encontrar soluciones que beneficien a todos."
      },
      {
        texto: "Mi idea es mejor. Haremos solamente la mía.",
        correcta: false,
        consecuencia: "Un conflicto en el equipo",
        desarrollo: "Valeria se molesta porque siente que su opinión no importa. La comunicación se vuelve difícil y el equipo pierde tiempo discutiendo.",
        ejemplos: [
          "Dejar que cada persona explique su propuesta.",
          "Buscar los puntos positivos de ambas ideas.",
          "Votar o llegar a un acuerdo que todos puedan aceptar."
        ],
        reflexion: "Imponer tus ideas puede generar conflictos. Respetar las opiniones de los demás no significa renunciar a las tuyas, sino aprender a dialogar."
      }
    ]
  },

  {
    tema: "LA PRESIÓN ESCOLAR",
    emoji: "📚",
    titulo: "Demasiadas cosas por hacer",
    imagen: "imagenes/foto4.jpg",
    imagenBien: "imagenes/foto4bien.jpg",
    personaje: "Alex, tu compañero",

    inicio: "Tengo varios trabajos pendientes y no sé por dónde empezar. Me preocupa no poder terminarlos todos. ¿Qué me recomiendas?",

    opciones: [
      {
        texto: "Organicemos las tareas y pidamos ayuda si hace falta.",
        correcta: true,
        consecuencia: "Un plan para avanzar",
        desarrollo: "Hacen una lista de actividades, revisan las fechas de entrega y comienzan por lo más urgente. Alex también pregunta al profesor sus dudas y poco a poco logra avanzar.",
        reflexion: "Organizar tus actividades y pedir ayuda cuando la necesitas puede hacer que las responsabilidades sean más manejables."
      },
      {
        texto: "Dejemos todo para el último día.",
        correcta: false,
        consecuencia: "Más presión de la necesaria",
        desarrollo: "Los días pasan y las tareas se acumulan. Alex se preocupa porque ya tiene poco tiempo y el trabajo termina siendo más difícil de completar.",
        ejemplos: [
          "Anotar las tareas y sus fechas de entrega.",
          "Comenzar por la actividad más urgente.",
          "Pedir ayuda cuando no se entiende una indicación."
        ],
        reflexion: "Posponer las responsabilidades puede aumentar la presión. Dar pequeños pasos y organizarte con tiempo ayuda a evitar problemas."
      }
    ]
  },

  {
    tema: "EL TRABAJO EN EQUIPO",
    emoji: "🤝",
    titulo: "Nadie se queda atrás",
    imagen: "imagenes/foto5.jpg",
    imagenBien: "imagenes/foto5bien.jpg",
    personaje: "Mateo, tu compañero",

    inicio: "Me está costando terminar mi parte del proyecto y siento que voy a retrasar a todo el equipo. ¿Podrían ayudarme?",

    opciones: [
      {
        texto: "Claro, repartamos las tareas y apoyémonos.",
        correcta: true,
        consecuencia: "Un equipo unido",
        desarrollo: "Todos revisan qué falta y acuerdan cómo apoyarse. Mateo consigue terminar su parte y el equipo entrega un proyecto en el que todos colaboraron.",
        reflexion: "Trabajar en equipo significa colaborar, escuchar y apoyarse. El resultado es mejor cuando todos tienen la oportunidad de participar."
      },
      {
        texto: "Ese es tu problema, cada quien hace su parte.",
        correcta: false,
        consecuencia: "El equipo se divide",
        desarrollo: "Mateo se queda sin apoyo y no consigue terminar a tiempo. El proyecto queda incompleto y los demás comprenden que no se organizaron para ayudarse.",
        ejemplos: [
          "Preguntarle a Mateo qué parte se le está dificultando.",
          "Repartir algunas tareas para apoyarlo.",
          "Organizarse para que todos puedan cumplir con su responsabilidad."
        ],
        reflexion: "La colaboración es importante. En un equipo, apoyar a los demás también contribuye al logro de los objetivos comunes."
      }
    ]
  }

];

let reflexionActual = "";
let historiaSeleccionada = 0;


/* =========================================
   5. PREPARAR LA LISTA DE HISTORIAS
   ========================================= */

function prepararModoHistoria() {
  const lista = document.getElementById("listaHistorias");

  if (!lista) return;

  lista.innerHTML = "";

  modoHistorias.forEach((historia, indice) => {
    const boton = document.createElement("button");

    boton.className = "tema-boton";

    boton.innerHTML = `
      <strong>${historia.emoji} ${historia.tema}</strong>
      <span>${historia.titulo}</span>
    `;

    boton.addEventListener("click", () => {
      abrirHistoria(indice);
    });

    lista.appendChild(boton);
  });

  const volver = document.getElementById("storyVolver");
  const reintentar = document.getElementById("storyReintentar");
  const continuar = document.getElementById("storyContinuar");
  const regresar = document.getElementById("storyRegresar");

  if (volver) {
    volver.addEventListener("click", volverHistorias);
  }

  if (reintentar) {
    reintentar.addEventListener("click", reintentarHistoria);
  }

  if (continuar) {
    continuar.addEventListener("click", finalizarHistoria);
  }

  if (regresar) {
    regresar.addEventListener("click", volverHistorias);
  }
}


/* =========================================
   6. ABRIR UNA HISTORIA
   ========================================= */

function abrirHistoria(indice) {
  historiaSeleccionada = indice;

  const historia = modoHistorias[indice];

  document.getElementById("storyTopics")
    .classList.add("oculto");

  document.getElementById("storyGame")
    .classList.remove("oculto");

  document.getElementById("storyImagen").src =
    historia.imagen;

  document.getElementById("storyImagen").alt =
    historia.tema;

  document.getElementById("storyResultado")
    .classList.add("oculto");

  document.getElementById("storyOpciones")
    .classList.remove("oculto");

  document.getElementById("storyTema").textContent =
    historia.tema;

  document.getElementById("storyTitulo").textContent =
    historia.titulo;

  document.getElementById("storyPersonaje").textContent =
    historia.personaje;

  document.getElementById("storyTexto").textContent =
    historia.inicio;

  document.getElementById("storyRegresar")
    .classList.remove("oculto");

  const opciones = document.getElementById("storyOpciones");

  opciones.innerHTML = "";

  historia.opciones.forEach((opcion) => {
    const boton = document.createElement("button");

    boton.className = "opcion";
    boton.textContent = opcion.texto;

    boton.addEventListener("click", () => {
      mostrarCamino(opcion);
    });

    opciones.appendChild(boton);
  });
}


/* =========================================
   7. MOSTRAR EL CAMINO ELEGIDO
   ========================================= */

function mostrarCamino(opcion) {
  const historia = modoHistorias[historiaSeleccionada];

  document.getElementById("storyOpciones")
    .classList.add("oculto");

  document.getElementById("storyResultado")
    .classList.remove("oculto");

  document.getElementById("storyConsecuencia").textContent =
    opcion.consecuencia;

  document.getElementById("storyDesarrollo").textContent =
    opcion.desarrollo;

  reflexionActual = opcion.reflexion;

  const imagen = document.getElementById("storyImagen");
  const ayuda = document.getElementById("storyAyuda");
  const ejemplos = document.getElementById("storyEjemplos");
  const reflexion = document.getElementById("storyReflexionBox");

  const reintentar = document.getElementById("storyReintentar");
  const continuar = document.getElementById("storyContinuar");
  const volver = document.getElementById("storyVolver");

  reflexion.classList.add("oculto");
  volver.classList.add("oculto");

  if (opcion.correcta) {
    sonidoAcierto();

    // Cambia a la imagen del problema resuelto
    imagen.src = historia.imagenBien;

    ayuda.classList.add("oculto");
    reintentar.classList.add("oculto");
    continuar.classList.remove("oculto");

  } else {
    sonidoError();

    // Conserva la imagen original
    imagen.src = historia.imagen;

    ayuda.classList.remove("oculto");
    ejemplos.innerHTML = "";

    opcion.ejemplos.forEach((ejemplo) => {
      const li = document.createElement("li");
      li.textContent = ejemplo;
      ejemplos.appendChild(li);
    });

    reintentar.classList.remove("oculto");
    continuar.classList.add("oculto");
  }
}


/* =========================================
   8. VOLVER A INTENTAR
   ========================================= */

function reintentarHistoria() {
  const historia = modoHistorias[historiaSeleccionada];

  document.getElementById("storyResultado")
    .classList.add("oculto");

  document.getElementById("storyOpciones")
    .classList.remove("oculto");

  document.getElementById("storyImagen").src =
    historia.imagen;

  document.getElementById("storyAyuda")
    .classList.add("oculto");

  document.getElementById("storyReflexionBox")
    .classList.add("oculto");
}


/* =========================================
   9. MOSTRAR LA REFLEXIÓN FINAL
   ========================================= */

function finalizarHistoria() {
  document.getElementById("storyContinuar")
    .classList.add("oculto");

  document.getElementById("storyReflexionBox")
    .classList.remove("oculto");

  document.getElementById("storyReflexion").textContent =
    reflexionActual;

  document.getElementById("storyVolver")
    .classList.remove("oculto");
}


/* =========================================
   10. REGRESAR A LAS HISTORIAS
   ========================================= */

function volverHistorias() {
  document.getElementById("storyGame")
    .classList.add("oculto");

  document.getElementById("storyTopics")
    .classList.remove("oculto");
}


/* =========================================
   11. INICIAR LOS APARTADOS
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {

  iniciarJuego();

  mostrarResultados();

  prepararModoHistoria();

  const siguiente = document.getElementById("siguiente");

  if (siguiente) {
    siguiente.addEventListener("click", siguienteHistoria);
  }

});

const musicaFondo = document.getElementById("musicaFondo");

if (musicaFondo) {
  musicaFondo.volume = 0.35;

  musicaFondo.play().catch(() => {
    console.log("El navegador bloqueó la reproducción automática.");
  });
}

// BOTÓN PARA SILENCIAR LA MÚSICA
const botonSilencio = document.getElementById("botonSilencio");

if (musicaFondo && botonSilencio) {
    botonSilencio.addEventListener("click", function() {
        musicaFondo.muted = !musicaFondo.muted;

        if (musicaFondo.muted) {
            botonSilencio.textContent = "🔇";
        } else {
            botonSilencio.textContent = "🔊";
        }
    });
}