(() => {
  "use strict";

  const root = document.getElementById("juego-activo");
  if (!root) {
    console.error("No se encontró el contenedor de Reflejos Neón.");
    return;
  }

  const app = document.createElement("section");
  app.id = "reflejos-neon-game";
  app.innerHTML = `
    <style>
      #reflejos-neon-game{width:100%;padding:14px;box-sizing:border-box;color:#edffff;font-family:Arial,sans-serif;background:radial-gradient(ellipse at 50% 0,#142b40,#090d18 76%);border:1px solid #347a91;border-radius:18px}
      #reflejos-neon-game *{box-sizing:border-box}
      #reflejos-neon-game .rn-head,#reflejos-neon-game .rn-stats,#reflejos-neon-game .rn-actions{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      #reflejos-neon-game .rn-head{margin-bottom:10px}
      #reflejos-neon-game .rn-title{color:#65f4f3;font-size:clamp(20px,3vw,28px);font-weight:900;letter-spacing:.1em;text-shadow:0 0 16px #2ce3e399}
      #reflejos-neon-game .rn-status{color:#a5c9d8;font-size:12px;font-weight:700;letter-spacing:.1em}
      #reflejos-neon-game .rn-stats{margin-bottom:10px}
      #reflejos-neon-game .rn-stat{min-width:110px;padding:8px 11px;border:1px solid #245568;border-radius:9px;background:#0e1a28;color:#a8cbd8;font-size:10px;font-weight:700;letter-spacing:.1em}
      #reflejos-neon-game .rn-stat strong{display:block;margin-top:3px;color:#edffff;font-size:20px;letter-spacing:0;font-variant-numeric:tabular-nums}
      #reflejos-neon-game .rn-scene{overflow:hidden;width:100%;border:2px solid #2f9fb1;border-radius:12px;background:#080e18;box-shadow:0 0 28px #2ce3e933}
      #reflejos-neon-game canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;touch-action:manipulation;cursor:crosshair}
      #reflejos-neon-game .rn-actions{justify-content:center;margin-top:10px}
      #reflejos-neon-game button{min-width:170px;padding:12px 20px;border:1px solid #60efea;border-radius:9px;background:linear-gradient(135deg,#127884,#124252);color:#eaffff;font-size:14px;font-weight:900;letter-spacing:.08em;cursor:pointer}
      #reflejos-neon-game button:hover{filter:brightness(1.2)}
      #reflejos-neon-game .rn-help{margin:8px 0 0;color:#9bb7c8;font-size:12px;text-align:center}
      @media(max-width:520px){#reflejos-neon-game{padding:8px;border-radius:12px}#reflejos-neon-game .rn-stats{gap:5px}#reflejos-neon-game .rn-stat{min-width:0;flex:1;padding:7px}#reflejos-neon-game .rn-stat strong{font-size:17px}#reflejos-neon-game button{width:100%}}
    </style>
    <header class="rn-head"><div class="rn-title">REFLEJOS NEÓN</div><div class="rn-status" id="rn-status" aria-live="polite">¿LISTO PARA REACCIONAR?</div></header>
    <div class="rn-stats">
      <div class="rn-stat">RONDA<strong id="rn-round">0 / 15</strong></div>
      <div class="rn-stat">PUNTOS<strong id="rn-score">0</strong></div>
      <div class="rn-stat">MEJOR TIEMPO<strong id="rn-best">—</strong></div>
      <div class="rn-stat">VIDAS<strong id="rn-lives">♥♥♥</strong></div>
    </div>
    <div class="rn-scene"><canvas id="rn-canvas" width="960" height="540" aria-label="Prueba de reflejos con objetivo luminoso"></canvas></div>
    <div class="rn-actions"><button type="button" id="rn-start">COMENZAR PRUEBA</button></div>
    <p class="rn-help">Espera a que aparezca el círculo verde y tócalo rápido. No pulses mientras la pantalla esté roja.</p>
  `;
  root.replaceChildren(app);

  const canvas = app.querySelector("#rn-canvas");
  const ctx = canvas.getContext("2d");
  const status = app.querySelector("#rn-status");
  const roundElement = app.querySelector("#rn-round");
  const scoreElement = app.querySelector("#rn-score");
  const bestElement = app.querySelector("#rn-best");
  const livesElement = app.querySelector("#rn-lives");
  const startButton = app.querySelector("#rn-start");
  const width = canvas.width;
  const height = canvas.height;
  const totalRounds = 15;
  let state = "ready";
  let round = 0;
  let score = 0;
  let lives = 3;
  let bestReaction = Infinity;
  let target = { x: width / 2, y: height / 2, radius: 54 };
  let targetTime = 0;
  let animationTime = 0;
  let previousTime = 0;
  let timer = 0;
  let lastResult = "";
  let bestScore = 0;

  try {
    const savedScore = Number(localStorage.getItem("reflejosNeonRecord"));
    if (Number.isFinite(savedScore) && savedScore > 0) bestScore = Math.floor(savedScore);
  } catch (error) {
    console.warn("No se pudo leer el récord de Reflejos Neón:", error);
  }

  function updateHud() {
    roundElement.textContent = `${round} / ${totalRounds}`;
    scoreElement.textContent = String(score);
    bestElement.textContent = Number.isFinite(bestReaction) ? `${bestReaction} ms` : "—";
    livesElement.textContent = "♥".repeat(lives) + "♡".repeat(3 - lives);
  }

  function scheduleNextRound() {
    if (lives <= 0) {
      finish(false);
      return;
    }
    if (round >= totalRounds) {
      finish(true);
      return;
    }
    round += 1;
    state = "waiting";
    status.textContent = "ESPERA LA SEÑAL VERDE";
    updateHud();
    window.clearTimeout(timer);
    const delay = 650 + Math.random() * Math.max(300, 1000 - round * 35);
    timer = window.setTimeout(showTarget, delay);
  }

  function showTarget() {
    if (state !== "waiting") return;
    target.x = 100 + Math.random() * (width - 200);
    target.y = 95 + Math.random() * (height - 190);
    state = "target";
    targetTime = performance.now();
    status.textContent = "¡AHORA!";
    timer = window.setTimeout(() => resolveMiss("Se acabó el tiempo."), Math.max(850, 1550 - round * 35));
  }

  function finish(completed) {
    window.clearTimeout(timer);
    state = "finished";
    startButton.textContent = "VOLVER A JUGAR";
    startButton.disabled = false;
    status.textContent = completed ? "PRUEBA COMPLETADA" : "SIN VIDAS";
    if (score > bestScore) {
      bestScore = score;
      try {
        localStorage.setItem("reflejosNeonRecord", String(bestScore));
      } catch (error) {
        console.error("No se pudo guardar el récord de Reflejos Neón:", error);
      }
    }
    lastResult = completed ? `Prueba completada · ${score} puntos` : `Fin de la prueba · ${score} puntos`;
    updateHud();
  }

  function resolveMiss(reason) {
    if (state !== "target") return;
    window.clearTimeout(timer);
    state = "result";
    lives -= 1;
    lastResult = reason;
    status.textContent = "FALLO · ESPERA LA SIGUIENTE";
    updateHud();
    timer = window.setTimeout(scheduleNextRound, 650);
  }

  function falseStart() {
    if (state !== "waiting") return;
    window.clearTimeout(timer);
    state = "result";
    lives -= 1;
    lastResult = "¡Demasiado pronto!";
    status.textContent = "FALSA SALIDA";
    updateHud();
    timer = window.setTimeout(scheduleNextRound, 650);
  }

  function activateTarget() {
    if (state !== "target") {
      falseStart();
      return;
    }
    const reaction = Math.max(0, Math.round(performance.now() - targetTime));
    bestReaction = Math.min(bestReaction, reaction);
    score += Math.max(25, 1100 - reaction) + round * 10;
    state = "result";
    window.clearTimeout(timer);
    lastResult = `${reaction} ms · +${Math.max(25, 1100 - reaction) + round * 10} puntos`;
    status.textContent = "¡BUEN REFLEJO!";
    updateHud();
    timer = window.setTimeout(scheduleNextRound, 500);
  }

  function startGame() {
    window.clearTimeout(timer);
    round = 0;
    score = 0;
    lives = 3;
    bestReaction = Infinity;
    lastResult = "";
    startButton.textContent = "PRUEBA EN CURSO";
    startButton.disabled = true;
    status.textContent = "PREPÁRATE";
    updateHud();
    timer = window.setTimeout(scheduleNextRound, 400);
  }

  function drawGrid() {
    ctx.fillStyle = "#080e18";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#163246";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "#36cad566";
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, width - 32, height - 32);
  }

  function drawTarget() {
    if (state !== "target") return;
    const pulse = 1 + Math.sin(animationTime * 10) * 0.06;
    ctx.save();
    ctx.translate(target.x, target.y);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = "#5aff8d";
    ctx.shadowBlur = 35;
    ctx.fillStyle = "#38ff85";
    ctx.beginPath();
    ctx.arc(0, 0, target.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#eafff0";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, target.radius - 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#073b25";
    ctx.font = "900 29px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("¡YA!", 0, 1);
    ctx.restore();
  }

  function draw() {
    drawGrid();
    if (state === "ready") {
      ctx.textAlign = "center";
      ctx.fillStyle = "#69f4f4";
      ctx.font = "900 40px Arial";
      ctx.fillText("ENFOCA TU ATENCIÓN", width / 2, 225);
      ctx.fillStyle = "#a9c5d4";
      ctx.font = "20px Arial";
      ctx.fillText("Pulsa comenzar y espera la señal verde.", width / 2, 270);
    } else if (state === "waiting") {
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff557f";
      ctx.font = "900 32px Arial";
      ctx.fillText("NO PULSES TODAVÍA", width / 2, height / 2);
      ctx.fillStyle = "#a9c5d4";
      ctx.font = "16px Arial";
      ctx.fillText(`RONDA ${round} · MANTÉN LA CALMA`, width / 2, height / 2 + 38);
    } else if (state === "result") {
      ctx.textAlign = "center";
      ctx.fillStyle = "#d9fcff";
      ctx.font = "900 35px Arial";
      ctx.fillText(lastResult, width / 2, height / 2);
    } else if (state === "finished") {
      ctx.textAlign = "center";
      ctx.fillStyle = "#72f6e5";
      ctx.font = "900 40px Arial";
      ctx.fillText(lastResult, width / 2, height / 2 - 15);
      ctx.fillStyle = "#a9c5d4";
      ctx.font = "19px Arial";
      ctx.fillText(`Récord local: ${bestScore}`, width / 2, height / 2 + 28);
    }
    drawTarget();
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
    previousTime = time;
    animationTime += delta;
    draw();
    requestAnimationFrame(frame);
  }

  canvas.addEventListener("pointerdown", event => {
    if (state !== "target") {
      falseStart();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * width / rect.width;
    const y = (event.clientY - rect.top) * height / rect.height;
    if (Math.hypot(x - target.x, y - target.y) <= target.radius + 12) activateTarget();
    else resolveMiss("Fallaste el objetivo.");
  });
  window.addEventListener("keydown", event => {
    if (["Space", "Enter"].includes(event.code) && state !== "ready" && state !== "finished") {
      event.preventDefault();
      activateTarget();
    }
  });
  startButton.addEventListener("click", () => {
    if (state === "ready" || state === "finished") {
      startButton.disabled = false;
      startGame();
    }
  });

  bestElement.textContent = Number.isFinite(bestScore) && bestScore > 0 ? `${bestScore} pts` : "—";
  updateHud();
  requestAnimationFrame(frame);
})();
