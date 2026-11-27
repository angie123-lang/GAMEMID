document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // =====================================================
  // PARÁMETROS DE LA URL
  // =====================================================

  const parametros = new URLSearchParams(window.location.search);

  const juegoId = parametros.get("id");

  const nivelActual = Math.max(1, parseInt(parametros.get("nivel"), 10) || 1);

  // =====================================================
  // ELEMENTOS HTML
  // =====================================================

  const imagen = document.getElementById("juego-imagen");
  const nombre = document.getElementById("juego-nombre");
  const descripcion = document.getElementById("juego-descripcion");
  const dificultad = document.getElementById("juego-dificultad");
  const niveles = document.getElementById("juego-niveles");
  const xp = document.getElementById("juego-xp");
  const genero = document.getElementById("juego-genero");

  const botonComenzar = document.getElementById("btn-comenzar");

  const botonPantallaCompleta = document.getElementById(
    "btn-pantalla-completa",
  );

  const gameContainer = document.getElementById("game-container");

  const mensajeInicial = document.getElementById("mensaje-inicial");
  const mensajeError = document.getElementById("mensaje-error");

  let juegoIniciado = false;
  let scriptJuegoActual = null;

  // =====================================================
  // VALIDACIONES INICIALES
  // =====================================================

  if (!juegoId) {
    mostrarError("No se especificó ningún juego.");
    return;
  }

  if (!gameContainer) {
    mostrarError("No se encontró el contenedor del juego.");
    return;
  }

  // =====================================================
  // CARGAR JSON
  // =====================================================

  fetch("data/juegos.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("No se pudo cargar juegos.json");
      }

      return response.json();
    })

    .then((juegos) => {
      if (!Array.isArray(juegos)) {
        throw new Error("El archivo juegos.json no contiene una lista válida.");
      }

      const juego = juegos.find((item) => item.id === juegoId);

      // =============================================
      // JUEGO NO ENCONTRADO
      // =============================================

      if (!juego) {
        mostrarError("No encontramos el juego solicitado.");
        return;
      }

      // =============================================
      // MOSTRAR INFORMACIÓN
      // =============================================

      mostrarJuego(juego);

      // =============================================
      // BOTÓN COMENZAR
      // =============================================

      if (botonComenzar) {
        botonComenzar.addEventListener("click", () => {
          iniciarJuego(juego);
        });
      }

      // =============================================
      // INICIO AUTOMÁTICO
      // =============================================

      const juegosAutomaticos = [
        "explorador",
        "brain-challenge",
        "aventura-perdida",
        "speed-rush",
        "memoria-cosmica",
        "desafio-estrategico"
      ];

      if (juegosAutomaticos.includes(juegoId) && nivelActual > 1) {
        iniciarJuego(juego);
      }
    })

    .catch((error) => {
      console.error(error);

      mostrarError("No se pudo cargar la información del juego.");
    });

  // =====================================================
  // PANTALLA COMPLETA
  // =====================================================

  if (botonPantallaCompleta) {
    botonPantallaCompleta.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await gameContainer.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (error) {
        console.error("No se pudo activar pantalla completa:", error);
      }
    });
  }

  // =====================================================
  // DETECTAR CAMBIO DE PANTALLA COMPLETA
  // =====================================================

  document.addEventListener("fullscreenchange", () => {
    if (!botonPantallaCompleta) return;

    if (document.fullscreenElement) {
      botonPantallaCompleta.textContent = "✕ Salir de pantalla completa";
    } else {
      botonPantallaCompleta.textContent = "⛶ Pantalla completa";
    }
  });

  // =====================================================
  // MOSTRAR INFORMACIÓN DEL JUEGO
  // =====================================================

  function mostrarJuego(juego) {
    document.title = `GameMind - ${juego.nombre}`;

    // IMAGEN

    if (imagen) {
      imagen.src = juego.imagen || "";
      imagen.alt = juego.nombre;

      imagen.onerror = () => {
        imagen.style.visibility = "hidden";
      };
    }

    // NOMBRE

    if (nombre) {
      nombre.textContent = juego.nombre;
    }

    // DESCRIPCIÓN

    if (descripcion) {
      descripcion.textContent = juego.descripcion;
    }

    // DIFICULTAD

    if (dificultad) {
      dificultad.textContent = juego.dificultad;
    }

    // NIVELES

    if (niveles) {
      niveles.textContent = juego.niveles;
    }

    // XP

    if (xp) {
      xp.textContent = juego.recompensa;
    }

    // GÉNERO

    if (genero) {
      genero.textContent = Array.isArray(juego.generos)
        ? juego.generos.join(" · ")
        : "Sin género";
    }
  }

  // =====================================================
  // INICIAR JUEGO
  // =====================================================

  function iniciarJuego(juego) {
    // Evitar iniciar varias veces

    if (juegoIniciado) return;

    juegoIniciado = true;

    console.log("Iniciando juego:", juego.id, "Nivel:", nivelActual);

    // OCULTAR MENSAJE INICIAL

    if (mensajeInicial) {
      mensajeInicial.style.display = "none";
    }

    // BOTÓN COMENZAR

    if (botonComenzar) {
      botonComenzar.textContent = "🎮 Juego iniciado";
      botonComenzar.disabled = true;
      botonComenzar.style.display = "none";
    }

    // PREPARAR CONTENEDOR

    gameContainer.innerHTML = "";

    const juegoElemento = document.createElement("div");

    juegoElemento.id = "juego-activo";
    juegoElemento.className = "juego-activo";

    gameContainer.appendChild(juegoElemento);

    // CARGAR JUEGO

    cargarJuego(juego.id);

    // DESPLAZARSE AL JUEGO

    setTimeout(() => {
      gameContainer.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 200);
  }

  // =====================================================
  // CARGAR JAVASCRIPT DEL JUEGO
  // =====================================================

  function cargarJuego(id) {
    const juegosDisponibles = {
      explorador: "js/juegos/explorador.js",

      "brain-challenge": "js/juegos/brain-challenge.js",

      "speed-rush": "js/juegos/speed-rush.js",

      "dark-house": "js/juegos/dark-house.js",

      "kingdom-war": "js/juegos/kingdom-war.js",

      "memoria-cosmica": "js/juegos/memoria-cosmica.js",

      "reflejos-neon": "js/juegos/reflejos-neon.js",

      "misterio-oscuro": "js/juegos/misterio-oscuro.js",

      "desafio-estrategico": "js/juegos/desafio-estrategico.js",

      "aventura-perdida": "js/juegos/aventura-perdida.js",

      "metal-slug-mini": "js/juegos/metal-slug-mini.js",
    };

    // OBTENER RUTA

    const ruta = juegosDisponibles[id];

    if (!ruta) {
      juegoIniciado = false;

      mostrarError("Este juego todavía no está programado.");

      return;
    }

    // ELIMINAR SCRIPT ANTERIOR SI EXISTE

    if (scriptJuegoActual) {
      scriptJuegoActual.remove();
      scriptJuegoActual = null;
    }

    // CREAR SCRIPT

    const script = document.createElement("script");

    script.src = ruta;

    script.dataset.gameId = id;

    // EXPLORADOR Y AVENTURA PERDIDA
    // UTILIZAN THREE.JS COMO MÓDULOS ES6

    if (
      id === "explorador" ||
      id === "aventura-perdida" ||
      id === "speed-rush" ||
      id === "dark-house" ||
      id === "kingdom-war" ||
      id === "memoria-cosmica" ||
      id === "reflejos-neon" ||
      id === "misterio-oscuro" ||
      id === "desafio-estrategico"
    ) {
      script.type = "module";
    }

    // CARGA CORRECTA

    script.onload = () => {
      console.log(`🎮 Juego ${id} cargado correctamente.`);
    };

    // ERROR DE CARGA

    script.onerror = () => {
      console.error(`No se pudo cargar: ${ruta}`);

      juegoIniciado = false;

      if (botonComenzar) {
        botonComenzar.disabled = false;
        botonComenzar.style.display = "";
        botonComenzar.textContent = "▶ Comenzar";
      }

      mostrarError(
        "No se pudo cargar el juego. Comprueba que el archivo exista y que la ruta sea correcta.",
      );
    };

    scriptJuegoActual = script;

    document.body.appendChild(script);
  }

  // =====================================================
  // MOSTRAR ERROR
  // =====================================================

  function mostrarError(mensaje) {
    console.error(mensaje);

    if (!mensajeError) {
      window.alert(mensaje);
      return;
    }

    mensajeError.textContent = `⚠️ ${mensaje}`;

    mensajeError.style.display = "block";
  }
});
