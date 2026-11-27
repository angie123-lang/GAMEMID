(() => {
  // =====================================================
  // BRAIN CHALLENGE
  // =====================================================

  const root =
    document.getElementById("juego-activo") ||
    document.getElementById("game-container");

  if (!root) {
    console.error("No se encontró el contenedor del juego.");
    return;
  }

  // =====================================================
  // NIVEL ACTUAL
  // =====================================================

  const parametros = new URLSearchParams(window.location.search);

  const nivel = parseInt(parametros.get("nivel")) || 1;

  // =====================================================
  // VARIABLES GENERALES
  // =====================================================

  let vidas = 3;

  let puntos = parseInt(localStorage.getItem("brainChallengePuntos")) || 0;

  let timers = [];

  let timeouts = [];

  let listeners = [];

  let juegoTerminado = false;

  // =====================================================
  // ESTILOS
  // =====================================================

  const estilo = document.createElement("style");

  estilo.textContent = `

        .bc-app {
            width: 100%;
            min-height: 600px;
            padding: 24px;
            box-sizing: border-box;
            color: #ffffff;
            font-family: Arial, sans-serif;
        }

        .bc-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
            margin-bottom: 22px;
            flex-wrap: wrap;
        }

        .bc-title {
            font-size: 28px;
            font-weight: 800;
            letter-spacing: 1px;
        }

        .bc-subtitle {
            opacity: .75;
            margin-top: 5px;
        }

        .bc-hud {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }

        .bc-hud-item {
            padding: 10px 14px;
            border: 1px solid rgba(0,229,255,.35);
            background: rgba(0,229,255,.07);
            border-radius: 12px;
            font-weight: 700;
        }

        .bc-lives {
            color: #ff5577;
        }

        .bc-timer {
            color: #00e5ff;
        }

        .bc-score {
            color: #c4a7ff;
        }

        .bc-panel {
            width: 100%;
            max-width: 1100px;
            margin: auto;
            padding: 28px;
            box-sizing: border-box;
            border-radius: 22px;
            border: 1px solid rgba(255,255,255,.12);
            background:
                linear-gradient(
                    145deg,
                    rgba(255,255,255,.07),
                    rgba(255,255,255,.025)
                );
            box-shadow:
                0 20px 60px rgba(0,0,0,.25);
        }

        .bc-instruction {
            text-align: center;
            font-size: 18px;
            line-height: 1.6;
            margin-bottom: 24px;
        }

        .bc-message {
            text-align: center;
            min-height: 28px;
            margin-top: 18px;
            font-weight: 700;
        }

        .bc-success {
            color: #42ff9e;
        }

        .bc-danger {
            color: #ff5577;
        }

        .bc-warning {
            color: #ffd166;
        }

        .bc-button {
            border: none;
            border-radius: 12px;
            padding: 12px 20px;
            background: linear-gradient(
                135deg,
                #00e5ff,
                #8b5cf6
            );
            color: #ffffff;
            font-weight: 800;
            cursor: pointer;
            transition: .2s;
            margin: 5px;
        }

        .bc-button:hover {
            transform: translateY(-2px);
            filter: brightness(1.1);
        }

        .bc-button:disabled {
            opacity: .5;
            cursor: not-allowed;
            transform: none;
        }

        .bc-center {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }

        .bc-exit {
            border: 1px solid rgba(255,255,255,.2);
            background: rgba(255,255,255,.06);
            color: white;
            border-radius: 10px;
            padding: 9px 14px;
            cursor: pointer;
            font-weight: 700;
        }

        .bc-exit:hover {
            background: rgba(255,255,255,.12);
        }


        /* =================================================
           NIVEL 1 - CIRCUITO
           ================================================= */

        .circuit-board {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            flex-wrap: wrap;
            padding: 30px 10px;
        }

        .circuit-node {
            width: 70px;
            height: 70px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 30px;
            font-weight: 900;
            box-sizing: border-box;
        }

        .circuit-source {
            background: rgba(255,211,77,.12);
            border: 2px solid #ffd34d;
        }

        .circuit-target {
            background: rgba(66,255,158,.1);
            border: 2px solid #42ff9e;
        }

        .circuit-tile {
            width: 74px;
            height: 74px;
            border-radius: 12px;
            border: 2px solid rgba(0,229,255,.4);
            background: rgba(0,229,255,.08);
            cursor: pointer;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .circuit-line {
            width: 54px;
            height: 12px;
            background: #00e5ff;
            border-radius: 10px;
            box-shadow: 0 0 15px rgba(0,229,255,.8);
            transition: transform .2s;
        }

        .circuit-line.vertical {
            transform: rotate(90deg);
        }

        .circuit-connector {
            width: 25px;
            height: 8px;
            border-radius: 10px;
            background: #00e5ff;
        }


        /* =================================================
           NIVEL 2 - ENGRANAJES
           ================================================= */

        .gear-game {
            display: grid;
            grid-template-columns:
                minmax(240px, 1fr)
                minmax(300px, 1.3fr);
            gap: 30px;
            align-items: start;
        }

        .gear-clues {
            padding: 22px;
            border-radius: 18px;
            background: rgba(139,92,246,.08);
            border: 1px solid rgba(139,92,246,.25);
        }

        .gear-clues h3 {
            margin-top: 0;
            color: #c4a7ff;
        }

        .gear-clues p {
            margin: 12px 0;
            line-height: 1.5;
        }

        .gear-bank,
        .gear-slots {
            display: grid;
            grid-template-columns:
                repeat(3, minmax(85px, 1fr));
            gap: 16px;
        }

        .gear {
            min-height: 92px;
            border-radius: 18px;
            border: 2px solid rgba(0,229,255,.35);
            background:
                radial-gradient(
                    circle,
                    rgba(0,229,255,.18),
                    rgba(0,229,255,.04)
                );
            color: white;
            cursor: pointer;
            font-size: 25px;
            font-weight: 900;
            transition: .2s;
        }

        .gear:hover {
            transform: scale(1.04);
            border-color: #00e5ff;
        }

        .gear.selected {
            border-color: #ffd166;
            box-shadow:
                0 0 20px rgba(255,209,102,.4);
            transform: scale(1.05);
        }

        .gear-slot {
            min-height: 92px;
            border-radius: 18px;
            border: 2px dashed rgba(255,255,255,.2);
            background: rgba(255,255,255,.03);
            color: rgba(255,255,255,.4);
            font-weight: 800;
            cursor: pointer;
            font-size: 18px;
        }

        .gear-slot.filled {
            border-style: solid;
            color: white;
            border-color: rgba(66,255,158,.4);
            background: rgba(66,255,158,.06);
        }

        .gear-slot .slot-letter {
            font-size: 30px;
            color: #00e5ff;
            display: block;
            margin-bottom: 5px;
        }

        .gear-slot .slot-data {
            font-size: 12px;
            opacity: .7;
        }

        .gear-section-title {
            margin: 20px 0 12px;
            font-weight: 800;
            color: #ffffff;
        }


        /* =================================================
           NIVEL 3 - SECUENCIA
           ================================================= */

        .sequence-display {
            min-height: 130px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 25px;
        }

        .sequence-cell {
            width: 62px;
            height: 62px;
            border-radius: 14px;
            border: 2px solid rgba(255,255,255,.15);
            transition: .15s;
        }

        .sequence-cell.flash {
            transform: scale(1.15);
            box-shadow: 0 0 30px rgba(255,255,255,.6);
        }

        .sequence-options {
            display: grid;
            grid-template-columns:
                repeat(4, minmax(70px, 1fr));
            gap: 12px;
            max-width: 500px;
            margin: auto;
        }

        .sequence-option {
            height: 70px;
            border-radius: 14px;
            border: 2px solid rgba(255,255,255,.15);
            cursor: pointer;
        }


        /* =================================================
           NIVEL 4 - CÓDIGO
           ================================================= */

        .code-input {
            display: block;
            width: 100%;
            max-width: 340px;
            margin: 20px auto;
            padding: 18px;
            box-sizing: border-box;
            border-radius: 14px;
            border: 2px solid rgba(0,229,255,.25);
            background: rgba(0,0,0,.25);
            color: white;
            text-align: center;
            font-size: 28px;
            letter-spacing: 12px;
            outline: none;
        }

        .code-clues {
            max-width: 650px;
            margin: auto;
            display: grid;
            gap: 10px;
        }

        .code-clue {
            padding: 12px 15px;
            border-radius: 12px;
            background: rgba(255,255,255,.05);
        }


        /* =================================================
           NIVEL 5 - FÍSICA
           ================================================= */

        .physics-area {
            position: relative;
            height: 430px;
            border-radius: 20px;
            overflow: hidden;
            background:
                linear-gradient(
                    180deg,
                    rgba(0,229,255,.04),
                    rgba(139,92,246,.08)
                );
            border: 1px solid rgba(255,255,255,.1);
        }

        .physics-ball {
            position: absolute;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background: #ffd166;
            box-shadow: 0 0 20px rgba(255,209,102,.7);
            cursor: grab;
        }

        .physics-platform {
            position: absolute;
            height: 16px;
            width: 150px;
            border-radius: 10px;
            background: #00e5ff;
            cursor: grab;
        }

        .physics-target {
            position: absolute;
            width: 150px;
            height: 80px;
            border-radius: 16px;
            border: 2px dashed #42ff9e;
            color: #42ff9e;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
        }


        /* =================================================
           NIVEL 6 - INTERRUPTORES
           ================================================= */

        .switch-grid {
            display: grid;
            grid-template-columns:
                repeat(4, minmax(100px, 1fr));
            gap: 14px;
            max-width: 700px;
            margin: 25px auto;
        }

        .switch-card {
            padding: 20px 10px;
            border-radius: 16px;
            background: rgba(255,255,255,.04);
            border: 1px solid rgba(255,255,255,.1);
            text-align: center;
        }

        .switch {
            width: 64px;
            height: 34px;
            border-radius: 30px;
            margin: 10px auto;
            background: #333;
            cursor: pointer;
            position: relative;
        }

        .switch::after {
            content: "";
            width: 26px;
            height: 26px;
            border-radius: 50%;
            background: white;
            position: absolute;
            top: 4px;
            left: 4px;
            transition: .2s;
        }

        .switch.on {
            background: #42ff9e;
        }

        .switch.on::after {
            left: 34px;
        }


        /* =================================================
           NIVEL 7 - DIAL
           ================================================= */

        .dial-grid {
            display: grid;
            grid-template-columns:
                repeat(3, minmax(120px, 1fr));
            gap: 18px;
            max-width: 650px;
            margin: 25px auto;
        }

        .dial {
            height: 140px;
            border-radius: 20px;
            border: 2px solid rgba(0,229,255,.3);
            background: rgba(0,229,255,.04);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }

        .dial-value {
            font-size: 38px;
            font-weight: 900;
            color: #00e5ff;
        }

        .dial button {
            border: none;
            border-radius: 10px;
            background: rgba(255,255,255,.1);
            color: white;
            padding: 7px 13px;
            cursor: pointer;
            margin-top: 8px;
        }


        /* =================================================
           NIVEL 8 - MEMORIA
           ================================================= */

        .memory-grid {
            display: grid;
            grid-template-columns:
                repeat(5, 60px);
            justify-content: center;
            gap: 9px;
            margin: 25px auto;
        }

        .memory-cell {
            width: 60px;
            height: 60px;
            border-radius: 10px;
            background: rgba(255,255,255,.06);
            border: 1px solid rgba(255,255,255,.1);
            cursor: pointer;
        }

        .memory-cell.active {
            background: #00e5ff;
            box-shadow: 0 0 20px rgba(0,229,255,.7);
        }

        .memory-cell.correct {
            background: #42ff9e;
        }

        .memory-cell.wrong {
            background: #ff5577;
        }


        /* =================================================
           NIVEL 9 - MULTITAREA
           ================================================= */

        .multi-grid {
            display: grid;
            grid-template-columns:
                repeat(3, minmax(0, 1fr));
            gap: 15px;
        }

        .mini-panel {
            padding: 18px;
            border-radius: 16px;
            border: 1px solid rgba(255,255,255,.1);
            background: rgba(255,255,255,.04);
        }


        /* =================================================
           NIVEL 10 - FINAL
           ================================================= */

        .core {
            width: 190px;
            height: 190px;
            border-radius: 50%;
            margin: 30px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            font-weight: 900;
            font-size: 23px;
            background:
                radial-gradient(
                    circle,
                    #00e5ff,
                    #8b5cf6 45%,
                    #111 70%
                );
            box-shadow:
                0 0 50px rgba(0,229,255,.5);
        }


        /* =================================================
           OVERLAY
           ================================================= */

        .bc-overlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(4,7,20,.88);
            backdrop-filter: blur(8px);
        }

        .bc-overlay-box {
            width: min(520px, 100%);
            text-align: center;
            padding: 38px;
            border-radius: 24px;
            border: 1px solid rgba(255,255,255,.15);
            background:
                linear-gradient(
                    145deg,
                    rgba(20,30,60,.98),
                    rgba(10,12,30,.98)
                );
            box-shadow: 0 25px 80px rgba(0,0,0,.5);
        }

        .bc-overlay-title {
            font-size: 38px;
            font-weight: 900;
            margin-bottom: 12px;
        }

        .bc-overlay-text {
            font-size: 17px;
            line-height: 1.6;
            opacity: .8;
            margin-bottom: 20px;
        }


        @media (max-width: 800px) {

            .gear-game {
                grid-template-columns: 1fr;
            }

            .multi-grid {
                grid-template-columns: 1fr;
            }

            .switch-grid {
                grid-template-columns:
                    repeat(2, 1fr);
            }

            .dial-grid {
                grid-template-columns:
                    repeat(2, 1fr);
            }

        }

        @media (max-width: 520px) {

            .bc-app {
                padding: 12px;
            }

            .bc-panel {
                padding: 18px;
            }

            .gear-bank,
            .gear-slots {
                grid-template-columns:
                    repeat(2, 1fr);
            }

            .memory-grid {
                grid-template-columns:
                    repeat(5, 48px);
            }

            .memory-cell {
                width: 48px;
                height: 48px;
            }

        }

    `;

  document.head.appendChild(estilo);

  // =====================================================
  // FUNCIONES DE LIMPIEZA
  // =====================================================

  function limpiar() {
    timers.forEach((timer) => {
      clearInterval(timer);
    });

    timers = [];

    timeouts.forEach((timeout) => {
      clearTimeout(timeout);
    });

    timeouts = [];

    listeners.forEach((item) => {
      item.elemento.removeEventListener(item.evento, item.funcion);
    });

    listeners = [];

    root.innerHTML = "";
  }

  function escuchar(elemento, evento, funcion) {
    elemento.addEventListener(evento, funcion);

    listeners.push({
      elemento,
      evento,
      funcion,
    });
  }

  function despues(milisegundos, funcion) {
    const timeout = setTimeout(funcion, milisegundos);

    timeouts.push(timeout);

    return timeout;
  }

  // =====================================================
  // TIMER
  // =====================================================

  function iniciarTimer(segundos, callbackFin) {
    let restante = segundos;

    actualizarTimer(restante);

    const intervalo = setInterval(() => {
      restante--;

      actualizarTimer(restante);

      if (restante <= 0) {
        clearInterval(intervalo);

        callbackFin();
      }
    }, 1000);

    timers.push(intervalo);
  }

  function actualizarTimer(segundos) {
    const timer = document.querySelector(".bc-timer");

    if (!timer) {
      return;
    }

    timer.textContent = `⏱ ${Math.max(0, segundos)}s`;
  }

  // =====================================================
  // SHELL DEL JUEGO
  // =====================================================

  function crearShell(titulo, subtitulo) {
    root.innerHTML = `

            <div class="bc-app">

                <div class="bc-top">

                    <div>

                        <div class="bc-title">
                            🧠 BRAIN CHALLENGE
                        </div>

                        <div class="bc-subtitle">
                            Nivel ${nivel}/10 · ${titulo}
                            <br>
                            ${subtitulo}
                        </div>

                    </div>

                    <div class="bc-hud">

                        <div class="bc-hud-item bc-lives">
                            ❤️ <span class="bc-life-count">
                                ${vidas}
                            </span>
                        </div>

                        <div class="bc-hud-item bc-timer">
                            ⏱ --s
                        </div>

                        <div class="bc-hud-item bc-score">
                            ⭐ ${puntos} XP
                        </div>

                        <button
                            class="bc-exit"
                            id="bc-exit"
                        >
                            Salir
                        </button>

                    </div>

                </div>

                <div class="bc-panel">

                    <div class="bc-instruction"></div>

                    <div class="bc-content"></div>

                    <div class="bc-message"></div>

                </div>

            </div>

        `;

    const salir = document.getElementById("bc-exit");

    if (salir) {
      escuchar(salir, "click", () => {
        window.location.href = "home.html";
      });
    }
  }

  function setInstruction(texto) {
    const elemento = root.querySelector(".bc-instruction");

    if (elemento) {
      elemento.innerHTML = texto;
    }
  }

  function mensaje(texto, clase = "") {
    const elemento = root.querySelector(".bc-message");

    if (!elemento) {
      return;
    }

    elemento.className = `bc-message ${clase}`;

    elemento.innerHTML = texto;
  }

  function actualizarVidas() {
    const elemento = root.querySelector(".bc-life-count");

    if (elemento) {
      elemento.textContent = vidas;
    }
  }

  // =====================================================
  // PERDER VIDA
  // =====================================================

  function perderVida(razon = "Respuesta incorrecta.") {
    if (juegoTerminado) {
      return;
    }

    vidas--;

    actualizarVidas();

    if (vidas <= 0) {
      juegoTerminado = true;

      mostrarDerrota();

      return;
    }

    mensaje(
      `❌ ${razon}<br>
             Has perdido una vida.`,
      "bc-danger",
    );

    despues(1200, () => {
      limpiar();

      renderNivel();
    });
  }

  // =====================================================
  // GANAR NIVEL
  // =====================================================

  function ganarNivel(recompensa = 100) {
    if (juegoTerminado) {
      return;
    }

    juegoTerminado = true;

    timers.forEach((timer) => {
      clearInterval(timer);
    });

    timers = [];

    puntos += recompensa;

    localStorage.setItem("brainChallengePuntos", puntos);

    mostrarVictoria(recompensa);
  }

  // =====================================================
  // VICTORIA
  // =====================================================

  function mostrarVictoria(recompensa) {
    const ultimoNivel = nivel >= 10;

    const overlay = document.createElement("div");

    overlay.className = "bc-overlay";

    if (ultimoNivel) {
      overlay.innerHTML = `

                <div class="bc-overlay-box">

                    <div class="bc-overlay-title">
                        🧠 ¡BRAIN CORE SUPERADO!
                    </div>

                    <div class="bc-overlay-text">

                        Has completado los
                        <strong>10 niveles</strong>
                        de Brain Challenge.

                        <br><br>

                        Recompensa:
                        <strong>+${recompensa} XP</strong>

                        <br>

                        Puntuación total:
                        <strong>${puntos} XP</strong>

                    </div>

                    <button
                        class="bc-button"
                        id="bc-final"
                    >
                        🏠 Volver al inicio
                    </button>

                </div>

            `;

      document.body.appendChild(overlay);

      const boton = document.getElementById("bc-final");

      escuchar(boton, "click", () => {
        window.location.href = "home.html";
      });

      return;
    }

    const siguienteNivel = nivel + 1;

    overlay.innerHTML = `

            <div class="bc-overlay-box">

                <div class="bc-overlay-title">
                    🧠 ¡NIVEL COMPLETADO!
                </div>

                <div class="bc-overlay-text">

                    Has superado el nivel
                    <strong>${nivel}</strong>.

                    <br><br>

                    Recompensa:
                    <strong>+${recompensa} XP</strong>

                    <br><br>

                    Preparando el nivel
                    <strong>${siguienteNivel}</strong>...

                </div>

                <div style="
                    font-size:14px;
                    opacity:.6;
                ">
                    El siguiente desafío comenzará
                    automáticamente.
                </div>

            </div>

        `;

    document.body.appendChild(overlay);

    // =================================================
    // PASAR AUTOMÁTICAMENTE AL SIGUIENTE NIVEL
    // =================================================

    setTimeout(() => {
      window.location.href = `juego.html?id=brain-challenge&nivel=${siguienteNivel}`;
    }, 2200);
  }

  // =====================================================
  // DERROTA
  // =====================================================

  function mostrarDerrota() {
    const overlay = document.createElement("div");

    overlay.className = "bc-overlay";

    overlay.innerHTML = `

            <div class="bc-overlay-box">

                <div class="bc-overlay-title">
                    💀 DESAFÍO FALLIDO
                </div>

                <div class="bc-overlay-text">

                    Te has quedado sin vidas.

                    <br><br>

                    Llegaste al nivel:
                    <strong>${nivel}</strong>

                    <br><br>

                    Puntuación:
                    <strong>${puntos} XP</strong>

                </div>

                <button
                    class="bc-button"
                    id="bc-retry"
                >
                    🔄 Reintentar nivel
                </button>

                <button
                    class="bc-button"
                    id="bc-home"
                >
                    🏠 Salir
                </button>

            </div>

        `;

    document.body.appendChild(overlay);

    const retry = document.getElementById("bc-retry");

    const home = document.getElementById("bc-home");

    retry.addEventListener("click", () => {
      window.location.href = `juego.html?id=brain-challenge&nivel=${nivel}`;
    });

    home.addEventListener("click", () => {
      window.location.href = "home.html";
    });
  }

  // =====================================================
  // NIVEL 1
  // CIRCUITO CAÓTICO
  // =====================================================

  function nivel1() {
    crearShell(
      "Circuito Caótico",
      "Reconecta la energía antes de que se agote el tiempo.",
    );

    setInstruction(
      "⚡ Gira cada pieza hasta formar un circuito completamente horizontal.",
    );

    const contenido = root.querySelector(".bc-content");

    contenido.innerHTML = `

            <div class="circuit-board">

                <div class="circuit-node circuit-source">
                    🔋
                </div>

                <div
                    class="circuit-connector"
                ></div>

                ${[1, 2, 3, 4, 5]
                  .map(
                    (i) => `

                    <button
                        class="circuit-tile"
                        data-index="${i}"
                    >

                        <span
                            class="circuit-line"
                        ></span>

                    </button>

                    ${i < 5 ? `<div class="circuit-connector"></div>` : ""}

                `,
                  )
                  .join("")}

                <div class="circuit-connector"></div>

                <div class="circuit-node circuit-target">
                    💡
                </div>

            </div>

            <div class="bc-center">

                <button
                    class="bc-button"
                    id="comprobar-circuito"
                >
                    ⚡ COMPROBAR CIRCUITO
                </button>

            </div>

        `;

    const piezas = [...contenido.querySelectorAll(".circuit-tile")];

    const rotaciones = piezas.map(() => Math.floor(Math.random() * 2));

    piezas.forEach((pieza, indice) => {
      const linea = pieza.querySelector(".circuit-line");

      if (rotaciones[indice] % 2 !== 0) {
        linea.classList.add("vertical");
      }

      escuchar(pieza, "click", () => {
        rotaciones[indice]++;

        linea.classList.toggle("vertical");
      });
    });

    const comprobar = contenido.querySelector("#comprobar-circuito");

    escuchar(comprobar, "click", () => {
      const correcto = rotaciones.every((rotacion) => rotacion % 2 === 0);

      if (!correcto) {
        perderVida("El circuito todavía está roto.");

        return;
      }

      mensaje("⚡ Circuito conectado correctamente.", "bc-success");

      despues(500, () => {
        ganarNivel(100);
      });
    });

    iniciarTimer(30, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 2
  // ENGRANAJES
  // =====================================================

  function nivel2() {
    crearShell(
      "Engranajes de Código",
      "Usa las pistas para descubrir el orden exacto.",
    );

    setInstruction(
      "⚙️ Selecciona un engranaje y después colócalo en una posición. " +
        "Solo existe una combinación correcta.",
    );

    const contenido = root.querySelector(".bc-content");

    // =================================================
    // SOLUCIÓN ÚNICA
    //
    // C - F - A - B - E - D
    // =================================================

    const solucion = ["C", "F", "A", "B", "E", "D"];

    const engranajes = [
      {
        id: "A",
        dientes: 12,
        tipo: "◆",
      },

      {
        id: "B",
        dientes: 16,
        tipo: "●",
      },

      {
        id: "C",
        dientes: 8,
        tipo: "▲",
      },

      {
        id: "D",
        dientes: 20,
        tipo: "■",
      },

      {
        id: "E",
        dientes: 14,
        tipo: "★",
      },

      {
        id: "F",
        dientes: 10,
        tipo: "✦",
      },
    ];

    const posiciones = Array(6).fill(null);

    let seleccionado = null;

    contenido.innerHTML = `

            <div class="gear-game">

                <div class="gear-clues">

                    <h3>
                        🔐 PISTAS DEL MECANISMO
                    </h3>

                    <p>
                        <strong>1.</strong>
                        El engranaje
                        <strong>B</strong>
                        ocupa la posición
                        <strong>4</strong>.
                    </p>

                    <p>
                        <strong>2.</strong>
                        El engranaje
                        <strong>D</strong>
                        ocupa la posición
                        <strong>6</strong>.
                    </p>

                    <p>
                        <strong>3.</strong>
                        El engranaje
                        <strong>C</strong>
                        está inmediatamente antes que
                        <strong>F</strong>.
                    </p>

                    <p>
                        <strong>4.</strong>
                        El engranaje
                        <strong>A</strong>
                        está exactamente
                        <strong>dos posiciones antes que E</strong>.
                    </p>

                    <p>
                        <strong>5.</strong>
                        El engranaje
                        <strong>C</strong>
                        está en una posición
                        <strong>impar</strong>.
                    </p>

                    <p>
                        <strong>6.</strong>
                        El engranaje
                        <strong>E</strong>
                        no puede estar junto a
                        <strong>B</strong>.
                    </p>

                    <div
                        style="
                            margin-top:20px;
                            padding:14px;
                            border-radius:12px;
                            background:rgba(255,255,255,.05);
                            font-size:13px;
                            line-height:1.5;
                        "
                    >
                        💡 No pruebes al azar.
                        Deduce primero las posiciones
                        obligatorias.
                    </div>

                </div>


                <div>

                    <div class="gear-section-title">
                        ENGRANAJES DISPONIBLES
                    </div>

                    <div
                        class="gear-bank"
                        id="gear-bank"
                    >

                        ${engranajes
                          .map(
                            (gear) => `

                            <button
                                class="gear"
                                data-gear="${gear.id}"
                            >

                                ${gear.tipo}

                                <br>

                                <span
                                    style="
                                        font-size:16px;
                                        color:#00e5ff;
                                    "
                                >
                                    ${gear.id}
                                </span>

                                <br>

                                <span
                                    style="
                                        font-size:11px;
                                        opacity:.65;
                                    "
                                >
                                    ${gear.dientes}
                                    dientes
                                </span>

                            </button>

                        `,
                          )
                          .join("")}

                    </div>


                    <div class="gear-section-title">
                        POSICIONES DEL MECANISMO
                    </div>

                    <div
                        class="gear-slots"
                        id="gear-slots"
                    >

                        ${[1, 2, 3, 4, 5, 6]
                          .map(
                            (posicion) => `

                            <button
                                class="gear-slot"
                                data-position="${posicion}"
                            >

                                POSICIÓN ${posicion}

                            </button>

                        `,
                          )
                          .join("")}

                    </div>


                    <div class="bc-center">

                        <button
                            class="bc-button"
                            id="comprobar-engranajes"
                        >
                            ⚙️ COMPROBAR MECANISMO
                        </button>

                        <button
                            class="bc-button"
                            id="reset-engranajes"
                        >
                            ↺ REINICIAR
                        </button>

                    </div>

                </div>

            </div>

        `;

    const gearButtons = [...contenido.querySelectorAll(".gear")];

    const slotButtons = [...contenido.querySelectorAll(".gear-slot")];

    // =================================================
    // SELECCIONAR ENGRANAJE
    // =================================================

    gearButtons.forEach((boton) => {
      escuchar(boton, "click", () => {
        gearButtons.forEach((item) => {
          item.classList.remove("selected");
        });

        seleccionado = boton.dataset.gear;

        boton.classList.add("selected");

        mensaje(
          `⚙️ Engranaje ${seleccionado} seleccionado. ` +
            `Ahora elige una posición.`,
          "bc-warning",
        );
      });
    });

    // =================================================
    // COLOCAR ENGRANAJE
    // =================================================

    slotButtons.forEach((slot) => {
      escuchar(slot, "click", () => {
        if (!seleccionado) {
          mensaje("Primero selecciona un engranaje.", "bc-warning");

          return;
        }

        const posicion = parseInt(slot.dataset.position);

        // Si ya había otro engranaje
        // en esta posición, devolverlo
        // visualmente al banco.

        const anterior = posiciones[posicion - 1];

        if (anterior) {
          const botonAnterior = contenido.querySelector(
            `.gear[data-gear="${anterior}"]`,
          );

          if (botonAnterior) {
            botonAnterior.style.visibility = "visible";
          }
        }

        // Si el engranaje seleccionado
        // estaba en otra posición,
        // retirarlo.

        posiciones.forEach((valor, indice) => {
          if (valor === seleccionado) {
            posiciones[indice] = null;

            const slotAnterior = contenido.querySelector(
              `.gear-slot[data-position="${indice + 1}"]`,
            );

            if (slotAnterior) {
              slotAnterior.classList.remove("filled");

              slotAnterior.innerHTML = `POSICIÓN ${indice + 1}`;
            }
          }
        });

        // Colocar nuevo engranaje

        posiciones[posicion - 1] = seleccionado;

        const datos = engranajes.find((item) => item.id === seleccionado);

        slot.classList.add("filled");

        slot.innerHTML = `

                            <span class="slot-letter">
                                ${datos.tipo}
                                ${seleccionado}
                            </span>

                            <span class="slot-data">
                                ${datos.dientes} dientes
                            </span>

                        `;

        // Ocultar engranaje del banco

        const botonSeleccionado = contenido.querySelector(
          `.gear[data-gear="${seleccionado}"]`,
        );

        if (botonSeleccionado) {
          botonSeleccionado.style.visibility = "hidden";

          botonSeleccionado.classList.remove("selected");
        }

        seleccionado = null;

        mensaje("Engranaje colocado. Sigue deduciendo el mecanismo.", "");
      });
    });

    // =================================================
    // COMPROBAR
    // =================================================

    const comprobar = contenido.querySelector("#comprobar-engranajes");

    escuchar(comprobar, "click", () => {
      const completo = posiciones.every((valor) => valor !== null);

      if (!completo) {
        mensaje("⚠️ Debes colocar los 6 engranajes.", "bc-warning");

        return;
      }

      const correcto = posiciones.every(
        (valor, indice) => valor === solucion[indice],
      );

      if (!correcto) {
        perderVida("El mecanismo no coincide con las pistas.");

        return;
      }

      mensaje("⚙️ ¡Mecanismo resuelto correctamente!", "bc-success");

      despues(500, () => {
        ganarNivel(150);
      });
    });

    // =================================================
    // REINICIAR
    // =================================================

    const reset = contenido.querySelector("#reset-engranajes");

    escuchar(reset, "click", () => {
      posiciones.fill(null);

      seleccionado = null;

      gearButtons.forEach((boton) => {
        boton.style.visibility = "visible";

        boton.classList.remove("selected");
      });

      slotButtons.forEach((slot, indice) => {
        slot.classList.remove("filled");

        slot.innerHTML = `POSICIÓN ${indice + 1}`;
      });

      mensaje("Mecanismo reiniciado.", "");
    });

    iniciarTimer(90, () => {
      perderVida("Se agotó el tiempo para resolver el mecanismo.");
    });
  }

  // =====================================================
  // NIVEL 3
  // SECUENCIA MUTANTE
  // =====================================================

  function nivel3() {
    crearShell(
      "Secuencia Mutante",
      "Memoriza el patrón y repítelo exactamente.",
    );

    setInstruction(
      "🧬 Observa la secuencia de colores. Después tendrás que repetirla.",
    );

    const colores = [
      "#00e5ff", // Celeste
      "#8b5cf6", // Morado
      "#ec4899", // Rosa
      "#22c55e", // Verde
      "#facc15", // Amarillo
      "#f97316", // Naranja
      "#ef4444", // Rojo
      "#3b82f6", // Azul
    ];

    const secuencia = Array.from({ length: 8 }, () =>
      Math.floor(Math.random() * colores.length),
    );

    const contenido = root.querySelector(".bc-content");

    contenido.innerHTML = `

            <div
                class="sequence-display"
                id="sequence-display"
            >

                ${secuencia
                  .map(
                    () => `

                    <div
                        class="sequence-cell"
                    ></div>

                `,
                  )
                  .join("")}

            </div>

            <div
                class="bc-center"
                id="sequence-state"
            >
                MEMORIZA LA SECUENCIA
            </div>

            <div
                class="sequence-options"
                id="sequence-options"
                style="display:none;"
            >

                ${colores
                  .map(
                    (color) => `

                    <button
                        class="sequence-option"
                        data-color="${color}"
                        style="
                            background:${color};
                        "
                    ></button>

                `,
                  )
                  .join("")}

            </div>

        `;

    const celdas = [...contenido.querySelectorAll(".sequence-cell")];

    let indice = 0;

    function mostrarSecuencia() {
      if (indice >= secuencia.length) {
        const opciones = contenido.querySelector("#sequence-options");

        const estado = contenido.querySelector("#sequence-state");

        opciones.style.display = "grid";

        estado.innerHTML = "AHORA REPÍTELA EN EL MISMO ORDEN";

        return;
      }

      celdas.forEach((celda) => {
        celda.style.background = "rgba(255,255,255,.06)";

        celda.classList.remove("flash");
      });

      const celda = celdas[indice];

      const color = colores[secuencia[indice]];

      celda.style.background = color;

      celda.classList.add("flash");

      despues(550, () => {
        celda.classList.remove("flash");

        celda.style.background = "rgba(255,255,255,.06)";

        indice++;

        despues(220, mostrarSecuencia);
      });
    }

    let respuesta = [];

    const opciones = [...contenido.querySelectorAll(".sequence-option")];

    opciones.forEach((opcion) => {
      escuchar(opcion, "click", () => {
        const color = opcion.dataset.color;

        respuesta.push(colores.indexOf(color));

        if (
          respuesta[respuesta.length - 1] !== secuencia[respuesta.length - 1]
        ) {
          perderVida("La secuencia fue incorrecta.");

          return;
        }

        if (respuesta.length === secuencia.length) {
          ganarNivel(200);
        }
      });
    });

    mostrarSecuencia();

    iniciarTimer(50, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 4
  // CÓDIGO LÓGICO
  // =====================================================

  function nivel4() {
    crearShell("Código Lógico", "Encuentra el código de acceso.");

    setInstruction("🔐 Escribe un código de 4 cifras usando las pistas.");

    const contenido = root.querySelector(".bc-content");

    const solucion = "4271";

    contenido.innerHTML = `

            <div class="code-clues">

                <div class="code-clue">
                    🔎 4 cifras diferentes.
                </div>

                <div class="code-clue">
                    🔎 La primera cifra es 4.
                </div>

                <div class="code-clue">
                    🔎 La segunda cifra es 2.
                </div>

                <div class="code-clue">
                    🔎 La tercera cifra es 7.
                </div>

                <div class="code-clue">
                    🔎 La última cifra es 1.
                </div>

            </div>


            <input
                id="code-input"
                class="code-input"
                type="text"
                maxlength="4"
                inputmode="numeric"
                autocomplete="off"
                placeholder="----"
            >


            <div class="bc-center">

                <button
                    class="bc-button"
                    id="check-code"
                >
                    🔓 DESBLOQUEAR
                </button>

            </div>

        `;

    const input = contenido.querySelector("#code-input");

    escuchar(input, "input", () => {
      input.value = input.value.replace(/[^0-9]/g, "");
    });

    const comprobar = contenido.querySelector("#check-code");

    escuchar(comprobar, "click", () => {
      if (input.value === solucion) {
        ganarNivel(180);
      } else {
        perderVida("Código incorrecto.");
      }
    });

    iniciarTimer(40, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 5
  // FÍSICA
  // =====================================================

  function nivel5() {
    crearShell(
      "Control de Física",
      "Coloca las plataformas para llevar la esfera al objetivo.",
    );

    setInstruction(
      "🧲 Arrastra las plataformas a las zonas objetivo y prueba la trayectoria.",
    );

    const contenido = root.querySelector(".bc-content");

    contenido.innerHTML = `

            <div
                class="physics-area"
                id="physics-area"
            >

                <div
                    class="physics-ball"
                    id="physics-ball"
                    style="
                        left:35px;
                        top:40px;
                    "
                ></div>


                <div
                    class="physics-platform"
                    data-platform="0"
                    style="
                        left:100px;
                        top:180px;
                    "
                ></div>


                <div
                    class="physics-platform"
                    data-platform="1"
                    style="
                        left:350px;
                        top:270px;
                    "
                ></div>


                <div
                    class="physics-platform"
                    data-platform="2"
                    style="
                        left:570px;
                        top:150px;
                    "
                ></div>


                <div
                    class="physics-target"
                    style="
                        right:30px;
                        bottom:30px;
                    "
                >
                    🎯 META
                </div>

            </div>


            <div class="bc-center">

                <button
                    class="bc-button"
                    id="physics-test"
                >
                    ▶ PROBAR TRAYECTORIA
                </button>

            </div>

        `;

    const plataformas = [...contenido.querySelectorAll(".physics-platform")];

    let arrastrando = null;

    let offsetX = 0;

    let offsetY = 0;

    plataformas.forEach((plataforma) => {
      escuchar(plataforma, "pointerdown", (evento) => {
        arrastrando = plataforma;

        const rect = plataforma.getBoundingClientRect();

        offsetX = evento.clientX - rect.left;

        offsetY = evento.clientY - rect.top;

        plataforma.setPointerCapture(evento.pointerId);
      });

      escuchar(plataforma, "pointermove", (evento) => {
        if (arrastrando !== plataforma) {
          return;
        }

        const area = contenido.querySelector("#physics-area");

        const rect = area.getBoundingClientRect();

        let x = evento.clientX - rect.left - offsetX;

        let y = evento.clientY - rect.top - offsetY;

        x = Math.max(0, Math.min(x, rect.width - plataforma.offsetWidth));

        y = Math.max(0, Math.min(y, rect.height - plataforma.offsetHeight));

        plataforma.style.left = `${x}px`;

        plataforma.style.top = `${y}px`;
      });

      escuchar(plataforma, "pointerup", () => {
        arrastrando = null;
      });
    });

    const probar = contenido.querySelector("#physics-test");

    escuchar(probar, "click", () => {
      const posiciones = plataformas.map((plataforma) => ({
        x: parseFloat(plataforma.style.left),

        y: parseFloat(plataforma.style.top),
      }));

      // Posición aproximada requerida

      const correcto =
        posiciones[0].x > 50 &&
        posiciones[0].x < 180 &&
        posiciones[0].y > 140 &&
        posiciones[0].y < 230 &&
        posiciones[1].x > 280 &&
        posiciones[1].x < 430 &&
        posiciones[1].y > 220 &&
        posiciones[1].y < 320 &&
        posiciones[2].x > 500 &&
        posiciones[2].x < 650 &&
        posiciones[2].y > 100 &&
        posiciones[2].y < 200;

      if (!correcto) {
        perderVida("Las plataformas no forman una trayectoria válida.");

        return;
      }

      ganarNivel(220);
    });

    iniciarTimer(70, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 6
  // INTERRUPTORES
  // =====================================================

  function nivel6() {
    crearShell(
      "Desactivación",
      "Activa la combinación correcta de interruptores.",
    );

    setInstruction(
      "🔌 Algunos interruptores afectan a otros. Encuentra la configuración correcta.",
    );

    const contenido = root.querySelector(".bc-content");

    const solucion = [true, false, true, true, false, true, false];

    const estado = Array(7).fill(false);

    contenido.innerHTML = `

            <div class="switch-grid">

                ${estado
                  .map(
                    (_, indice) => `

                    <div class="switch-card">

                        <strong>
                            SW-${indice + 1}
                        </strong>

                        <div
                            class="switch"
                            data-switch="${indice}"
                        ></div>

                        <small>
                            Estado:
                            <span
                                class="switch-state"
                            >
                                OFF
                            </span>
                        </small>

                    </div>

                `,
                  )
                  .join("")}

            </div>


            <div class="bc-center">

                <button
                    class="bc-button"
                    id="check-switches"
                >
                    🔌 CONFIRMAR
                </button>

            </div>

        `;

    const switches = [...contenido.querySelectorAll(".switch")];

    switches.forEach((switchElement, indice) => {
      escuchar(switchElement, "click", () => {
        estado[indice] = !estado[indice];

        // Reglas de dependencia

        if (indice === 0) {
          estado[2] = !estado[2];
        }

        if (indice === 2) {
          estado[4] = !estado[4];
        }

        if (indice === 3) {
          estado[5] = !estado[5];
        }

        actualizarSwitches();
      });
    });

    function actualizarSwitches() {
      switches.forEach((elemento, indice) => {
        elemento.classList.toggle("on", estado[indice]);

        const estadoTexto =
          elemento.parentElement.querySelector(".switch-state");

        estadoTexto.textContent = estado[indice] ? "ON" : "OFF";
      });
    }

    const comprobar = contenido.querySelector("#check-switches");

    escuchar(comprobar, "click", () => {
      const correcto = estado.every(
        (valor, indice) => valor === solucion[indice],
      );

      if (!correcto) {
        perderVida("La configuración no es correcta.");

        return;
      }

      ganarNivel(240);
    });

    iniciarTimer(60, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 7
  // MÁQUINA DE DIALS
  // =====================================================

  function nivel7() {
    crearShell(
      "Máquina de Diales",
      "Ajusta todos los valores hasta estabilizar el núcleo.",
    );

    setInstruction(
    "⚙️ Cada giro altera el dial elegido y sus vecinos. Encuentra el punto de equilibrio donde todos queden sincronizados."
    );

    const valores = [1, 4, 2, 5, 3, 6];

    const objetivo = [4, 4, 4, 4, 4, 4];

    const contenido = root.querySelector(".bc-content");

    contenido.innerHTML = `

            <div
                class="dial-grid"
                id="dial-grid"
            >

                ${valores
                  .map(
                    (valor, indice) => `

                    <div
                        class="dial"
                        data-dial="${indice}"
                    >

                        <div>
                            DIAL ${indice + 1}
                        </div>

                        <div
                            class="dial-value"
                        >
                            ${valor}
                        </div>

                        <button
                            data-turn="${indice}"
                        >
                            ↻ Girar
                        </button>

                    </div>

                `,
                  )
                  .join("")}

            </div>


            <div class="bc-center">

                <button
                    class="bc-button"
                    id="check-dials"
                >
                    ⚙️ ESTABILIZAR
                </button>

            </div>

        `;

    const dials = [...valores];

    const botones = [...contenido.querySelectorAll("[data-turn]")];

    function dibujar() {
      dials.forEach((valor, indice) => {
        const elemento = contenido.querySelector(
          `[data-dial="${indice}"] .dial-value`,
        );

        elemento.textContent = valor;
      });
    }

    botones.forEach((boton) => {
      escuchar(boton, "click", () => {
        const indice = parseInt(boton.dataset.turn);

        dials[indice] = (dials[indice] % 6) + 1;

        // Influencias cruzadas

        if (indice > 0) {
          dials[indice - 1] = (dials[indice - 1] % 6) + 1;
        }

        if (indice < 5) {
          dials[indice + 1] = (dials[indice + 1] % 6) + 1;
        }

        dibujar();
      });
    });

    const comprobar = contenido.querySelector("#check-dials");

    escuchar(comprobar, "click", () => {
      const correcto = dials.every(
        (valor, indice) => valor === objetivo[indice],
      );

      if (!correcto) {
        perderVida("Los diales todavía no están estabilizados.");

        return;
      }

      ganarNivel(260);
    });

    iniciarTimer(200, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 8
  // MEMORIA EXTREMA
  // =====================================================

  function nivel8() {
    crearShell("Memoria Extrema", "Recuerda las posiciones iluminadas.");

    setInstruction("🧠 Memoriza las casillas activadas y después repítelas.");

    const contenido = root.querySelector(".bc-content");

    const total = 25;

    const cantidad = 12;

    const activas = [];

    while (activas.length < cantidad) {
      const numero = Math.floor(Math.random() * total);

      if (!activas.includes(numero)) {
        activas.push(numero);
      }
    }

    contenido.innerHTML = `

            <div
                class="memory-grid"
                id="memory-grid"
            >

                ${Array.from(
                  { length: total },
                  (_, indice) => `

                    <button
                        class="memory-cell"
                        data-cell="${indice}"
                    ></button>

                `,
                ).join("")}

            </div>

            <div
                class="bc-center"
                id="memory-status"
            >
                MEMORIZA...
            </div>

        `;

    const celdas = [...contenido.querySelectorAll(".memory-cell")];

    activas.forEach((indice) => {
      celdas[indice].classList.add("active");
    });

    despues(2500, () => {
      celdas.forEach((celda) => {
        celda.classList.remove("active");
      });

      const status = contenido.querySelector("#memory-status");

      status.textContent = "AHORA REPRODUCE LAS 12 CASILLAS";

      const seleccionadas = new Set();

      celdas.forEach((celda, indice) => {
        escuchar(celda, "click", () => {
          if (seleccionadas.has(indice)) {
            return;
          }

          seleccionadas.add(indice);

          if (!activas.includes(indice)) {
            celda.classList.add("wrong");

            perderVida("Seleccionaste una casilla incorrecta.");

            return;
          }

          celda.classList.add("correct");

          if (seleccionadas.size === cantidad) {
            const todasCorrectas = [...seleccionadas].every((valor) =>
              activas.includes(valor),
            );

            if (todasCorrectas) {
              ganarNivel(300);
            }
          }
        });
      });
    });

    iniciarTimer(65, () => {
      perderVida("Se agotó el tiempo.");
    });
  }

  // =====================================================
  // NIVEL 9
  // MULTITAREA
  // =====================================================

  function nivel9() {
    crearShell("Multitarea", "Resuelve tres desafíos al mismo tiempo.");

    setInstruction(
      "🧠 Debes completar las tres tareas antes de que termine el tiempo.",
    );

    const contenido = root.querySelector(".bc-content");

    let tarea1 = false;

    let tarea2 = false;

    let tarea3 = false;

    contenido.innerHTML = `

            <div class="multi-grid">

                <div class="mini-panel">

                    <h3>
                        🔢 Código
                    </h3>

                    <p>
                        Escribe:
                        <strong>583</strong>
                    </p>

                    <input
                        id="multi-code"
                        class="code-input"
                        maxlength="3"
                        style="
                            letter-spacing:6px;
                            font-size:22px;
                        "
                    >

                    <button
                        class="bc-button"
                        id="multi-code-btn"
                    >
                        Confirmar
                    </button>

                </div>


                <div class="mini-panel">

                    <h3>
                        🟢 Secuencia
                    </h3>

                    <p>
                        Pulsa:
                        🟢 🔵 🔴
                    </p>

                    <div class="bc-center">

                        <button
                            class="bc-button"
                            data-color="green"
                        >
                            🟢
                        </button>

                        <button
                            class="bc-button"
                            data-color="blue"
                        >
                            🔵
                        </button>

                        <button
                            class="bc-button"
                            data-color="red"
                        >
                            🔴
                        </button>

                    </div>

                </div>


                <div class="mini-panel">

                    <h3>
                        🔌 Interruptor
                    </h3>

                    <p>
                        Debe quedar encendido.
                    </p>

                    <div
                        class="switch on"
                        id="multi-switch"
                    ></div>

                </div>

            </div>


            <div
                class="bc-center"
                style="margin-top:20px;"
            >

                <button
                    class="bc-button"
                    id="multi-finish"
                >
                    🧠 COMPLETAR
                </button>

            </div>

        `;

    const codigo = contenido.querySelector("#multi-code");

    const codigoBtn = contenido.querySelector("#multi-code-btn");

    escuchar(codigoBtn, "click", () => {
      if (codigo.value === "583") {
        tarea1 = true;

        mensaje("✓ Código completado.", "bc-success");
      } else {
        mensaje("Código incorrecto.", "bc-danger");
      }
    });

    const secuencia = ["green", "blue", "red"];

    let indiceSecuencia = 0;

    const botonesColor = [...contenido.querySelectorAll("[data-color]")];

    botonesColor.forEach((boton) => {
      escuchar(boton, "click", () => {
        if (boton.dataset.color === secuencia[indiceSecuencia]) {
          indiceSecuencia++;

          if (indiceSecuencia === secuencia.length) {
            tarea2 = true;

            mensaje("✓ Secuencia completada.", "bc-success");
          }
        } else {
          indiceSecuencia = 0;

          mensaje("Secuencia incorrecta. Reiniciada.", "bc-danger");
        }
      });
    });

    const interruptor = contenido.querySelector("#multi-switch");

    escuchar(interruptor, "click", () => {
      interruptor.classList.toggle("on");
    });

    const finalizar = contenido.querySelector("#multi-finish");

    escuchar(finalizar, "click", () => {
      tarea3 = interruptor.classList.contains("on");

      if (tarea1 && tarea2 && tarea3) {
        ganarNivel(400);
      } else {
        mensaje("Todavía faltan tareas por completar.", "bc-warning");
      }
    });

    iniciarTimer(60, () => {
      perderVida("No lograste completar las tres tareas.");
    });
  }

  // =====================================================
  // NIVEL 10
  // BRAIN CORE
  // =====================================================

  function nivel10() {
    crearShell(
      "Brain Core",
      "El desafío final combina lógica, memoria y precisión.",
    );

    setInstruction("🧠 Completa los tres módulos para activar el Brain Core.");

    const contenido = root.querySelector(".bc-content");

    let moduloCircuito = false;

    let moduloMemoria = false;

    let moduloCodigo = false;

    contenido.innerHTML = `

            <div class="core">
                BRAIN<br>
                CORE
            </div>


            <div class="multi-grid">

                <div class="mini-panel">

                    <h3>
                        ⚡ Circuito
                    </h3>

                    <p>
                        Activa el módulo.
                    </p>

                    <button
                        class="bc-button"
                        id="core-circuit"
                    >
                        ACTIVAR
                    </button>

                </div>


                <div class="mini-panel">

                    <h3>
                        🧠 Memoria
                    </h3>

                    <p>
                        Pulsa la secuencia:
                        2 → 4 → 1
                    </p>

                    <button
                        class="bc-button"
                        data-core-memory="2"
                    >
                        2
                    </button>

                    <button
                        class="bc-button"
                        data-core-memory="4"
                    >
                        4
                    </button>

                    <button
                        class="bc-button"
                        data-core-memory="1"
                    >
                        1
                    </button>

                </div>


                <div class="mini-panel">

                    <h3>
                        🔐 Código
                    </h3>

                    <p>
                        Código:
                        <strong>731</strong>
                    </p>

                    <input
                        id="core-code"
                        class="code-input"
                        maxlength="3"
                        style="
                            font-size:20px;
                            letter-spacing:5px;
                        "
                    >

                    <button
                        class="bc-button"
                        id="core-code-btn"
                    >
                        VALIDAR
                    </button>

                </div>

            </div>


            <div
                class="bc-center"
                style="margin-top:25px;"
            >

                <button
                    class="bc-button"
                    id="core-finish"
                >
                    🧠 ACTIVAR BRAIN CORE
                </button>

            </div>

        `;

    // =================================================
    // CIRCUITO
    // =================================================

    const circuito = contenido.querySelector("#core-circuit");

    escuchar(circuito, "click", () => {
      moduloCircuito = true;

      circuito.textContent = "✓ ACTIVADO";

      mensaje("Módulo de circuito activado.", "bc-success");
    });

    // =================================================
    // MEMORIA
    // =================================================

    const secuencia = ["2", "4", "1"];

    let indice = 0;

    const memoriaBotones = [
      ...contenido.querySelectorAll("[data-core-memory]"),
    ];

    memoriaBotones.forEach((boton) => {
      escuchar(boton, "click", () => {
        if (boton.dataset.coreMemory === secuencia[indice]) {
          indice++;

          if (indice === secuencia.length) {
            moduloMemoria = true;

            mensaje("Módulo de memoria activado.", "bc-success");
          }
        } else {
          indice = 0;

          mensaje("Secuencia incorrecta.", "bc-danger");
        }
      });
    });

    // =================================================
    // CÓDIGO
    // =================================================

    const codigo = contenido.querySelector("#core-code");

    const codigoBtn = contenido.querySelector("#core-code-btn");

    escuchar(codigoBtn, "click", () => {
      if (codigo.value === "731") {
        moduloCodigo = true;

        mensaje("Módulo de código activado.", "bc-success");
      } else {
        mensaje("Código incorrecto.", "bc-danger");
      }
    });

    // =================================================
    // FINAL
    // =================================================

    const finalizar = contenido.querySelector("#core-finish");

    escuchar(finalizar, "click", () => {
      if (moduloCircuito && moduloMemoria && moduloCodigo) {
        ganarNivel(600);
      } else {
        mensaje("⚠️ Debes activar los tres módulos.", "bc-warning");
      }
    });

    iniciarTimer(90, () => {
      perderVida("El Brain Core no fue activado a tiempo.");
    });
  }

  // =====================================================
  // SELECCIONAR NIVEL
  // =====================================================

  function renderNivel() {
    juegoTerminado = false;

    switch (nivel) {
      case 1:
        nivel1();
        break;

      case 2:
        nivel2();
        break;

      case 3:
        nivel3();
        break;

      case 4:
        nivel4();
        break;

      case 5:
        nivel5();
        break;

      case 6:
        nivel6();
        break;

      case 7:
        nivel7();
        break;

      case 8:
        nivel8();
        break;

      case 9:
        nivel9();
        break;

      case 10:
        nivel10();
        break;

      default:
        mostrarDerrota();

        break;
    }
  }

  // =====================================================
  // INICIAR
  // =====================================================

  renderNivel();
})();
