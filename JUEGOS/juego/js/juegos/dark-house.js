(() => {
  "use strict";

  const root = document.getElementById("juego-activo");
  if (!root) {
    console.error("No se encontró el contenedor de Dark House.");
    return;
  }

  const app = document.createElement("section");
  app.id = "dark-house-game";
  app.innerHTML = `
    <style>
      #dark-house-game{width:100%;padding:14px;box-sizing:border-box;color:#eee8df;font-family:Arial,sans-serif;background:radial-gradient(ellipse at 50% 0,#302a37,#111018 76%);border:1px solid #62566a;border-radius:18px}
      #dark-house-game *{box-sizing:border-box}
      #dark-house-game .dh-head,#dark-house-game .dh-stats,#dark-house-game .dh-controls{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      #dark-house-game .dh-head{margin-bottom:9px}
      #dark-house-game .dh-title{color:#d8c6e8;font-size:clamp(20px,3vw,28px);font-weight:900;letter-spacing:.08em;text-shadow:0 0 16px #b18ad277}
      #dark-house-game .dh-status{color:#c3b4c8;font-size:12px;font-weight:700;letter-spacing:.1em}
      #dark-house-game .dh-stats{justify-content:flex-start;margin-bottom:9px}
      #dark-house-game .dh-stat{padding:7px 11px;border:1px solid #514554;border-radius:9px;background:#211e28;color:#ddd}
      #dark-house-game .dh-stat strong{color:#f1ce7b}
      #dark-house-game .dh-scene{overflow:hidden;width:100%;border:2px solid #857296;border-radius:12px;background:#111018;box-shadow:0 0 24px #a37fc022}
      #dark-house-game canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;touch-action:manipulation}
      #dark-house-game .dh-controls{justify-content:center;margin-top:10px}
      #dark-house-game button{min-width:76px;padding:10px 14px;border:1px solid #786482;border-radius:9px;background:linear-gradient(135deg,#54445f,#302a3a);color:#f6effb;font-size:14px;font-weight:800;cursor:pointer;touch-action:none}
      #dark-house-game button:hover{filter:brightness(1.2)}
      #dark-house-game .dh-help{margin:8px 0 0;color:#b9afc0;font-size:12px;text-align:center}
      #dark-house-game .dh-restart{border-color:#b793ce;background:linear-gradient(135deg,#714e76,#48344f)}
      @media(max-width:520px){#dark-house-game{padding:8px;border-radius:12px}#dark-house-game .dh-controls{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#dark-house-game button{min-width:0;padding:11px 5px}}
    </style>
    <header class="dh-head"><div class="dh-title">DARK HOUSE</div><div class="dh-status" id="dh-status" aria-live="polite">BUSCA LAS LLAVES</div></header>
    <div class="dh-stats"><div class="dh-stat">VIDAS <strong id="dh-lives">♥♥♥</strong></div><div class="dh-stat">LLAVES <strong id="dh-keys">0 / 3</strong></div><div class="dh-stat">ZONA <strong>CASA ABANDONADA</strong></div></div>
    <div class="dh-scene"><canvas id="dh-canvas" width="960" height="540" aria-label="Explora la casa y evita a los zombis"></canvas></div>
    <div class="dh-controls">
      <button type="button" data-hold="ArrowLeft" aria-label="Mover a la izquierda">◀</button>
      <button type="button" data-hold="ArrowRight" aria-label="Mover a la derecha">▶</button>
      <button type="button" id="dh-jump">SALTAR</button>
      <button type="button" class="dh-restart" id="dh-restart">REINICIAR</button>
    </div>
    <p class="dh-help">Muévete con A/D o ←/→, salta con W/Espacio/↑ y reúne las 3 llaves para escapar.</p>
  `;
  root.replaceChildren(app);

  const canvas = app.querySelector("#dh-canvas");
  const ctx = canvas.getContext("2d");
  const status = app.querySelector("#dh-status");
  const livesElement = app.querySelector("#dh-lives");
  const keysElement = app.querySelector("#dh-keys");
  const width = canvas.width;
  const height = canvas.height;
  const groundY = 438;
  const assetRoot = new URL("../img/", document.baseURI);
  const background = new Image();
  const knightRun = new Image();
  const knightIdle = new Image();
  const zombieRun = new Image();

  function loadAsset(image, path, label) {
    image.addEventListener("error", () => console.error(`No se pudo cargar ${label}:`, image.src));
    image.src = new URL(path, assetRoot).href;
  }

  loadAsset(background, "sonas normales/background 4/orig_big.png", "el fondo de Dark House");
  loadAsset(knightRun, "caballero/Knight_1/Run.png", "el caballero");
  loadAsset(knightIdle, "caballero/Knight_1/Idle.png", "la animación de espera");
  loadAsset(zombieRun, "zombie/Zombie Man/Run.png", "el zombi");

  const keys = new Set();
  const player = { x: 70, y: groundY - 68, width: 48, height: 68, velocityY: 0, grounded: true, lives: 3, invulnerable: 0 };
  const keyPositions = [245, 480, 710];
  const pickups = keyPositions.map(x => ({ x, collected: false }));
  const enemies = [{ x: 390, speed: 30 }, { x: 660, speed: 32 }, { x: 850, speed: 35 }];
  let animationTime = 0;
  let previousTime = 0;
  let gameOver = false;
  let won = false;

  function jump() {
    if (gameOver) return;
    if (player.grounded) {
      player.velocityY = -620;
      player.grounded = false;
    }
  }

  function finish(didWin) {
    gameOver = true;
    won = didWin;
    status.textContent = didWin ? "ESCAPASTE DE LA CASA" : "TE ATRAPARON";
  }

  function restart() {
    player.x = 70;
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.grounded = true;
    player.lives = 3;
    player.invulnerable = 0;
    pickups.forEach(pickup => { pickup.collected = false; });
    enemies[0].x = 360;
    enemies[1].x = 640;
    enemies[2].x = 830;
    gameOver = false;
    won = false;
    status.textContent = "BUSCA LAS LLAVES";
    updateHud();
  }

  function updateHud() {
    livesElement.textContent = "♥".repeat(player.lives) + "♡".repeat(3 - player.lives);
    keysElement.textContent = `${pickups.filter(pickup => pickup.collected).length} / 3`;
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function update(delta) {
    if (gameOver) return;
    animationTime += delta;
    player.invulnerable = Math.max(0, player.invulnerable - delta);

    const movingLeft = keys.has("ArrowLeft") || keys.has("KeyA");
    const movingRight = keys.has("ArrowRight") || keys.has("KeyD");
    if (movingLeft) player.x -= 235 * delta;
    if (movingRight) player.x += 235 * delta;
    player.x = Math.max(18, Math.min(width - player.width - 18, player.x));

    player.velocityY += 1700 * delta;
    player.y += player.velocityY * delta;
    if (player.y + player.height >= groundY) {
      player.y = groundY - player.height;
      player.velocityY = 0;
      player.grounded = true;
    }

    const playerBox = { x: player.x + 8, y: player.y + 13, width: player.width - 16, height: player.height - 18 };
    pickups.forEach(pickup => {
      if (!pickup.collected && Math.abs(player.x + player.width / 2 - pickup.x) < 34 && Math.abs(player.y + player.height / 2 - (groundY - 40)) < 60) {
        pickup.collected = true;
        updateHud();
      }
    });

    enemies.forEach(enemy => {
      const distance = player.x - enemy.x;
      if (Math.abs(distance) < 240) enemy.x += Math.sign(distance) * enemy.speed * delta;
      enemy.x = Math.max(20, Math.min(width - 90, enemy.x));
      const enemyBox = { x: enemy.x + 22, y: groundY - 70, width: 42, height: 66 };
      if (player.invulnerable <= 0 && overlaps(playerBox, enemyBox)) {
        player.lives -= 1;
        player.invulnerable = 1.25;
        enemy.x = player.x < width / 2 ? Math.min(width - 90, player.x + 240) : Math.max(20, player.x - 240);
        updateHud();
        if (player.lives <= 0) finish(false);
      }
    });

    const foundAllKeys = pickups.every(pickup => pickup.collected);
    status.textContent = foundAllKeys ? "¡SALIDA ABIERTA! VE A LA DERECHA" : "BUSCA LAS LLAVES";
    if (foundAllKeys && player.x > width - 105) finish(true);
  }

  function drawSprite(image, frameWidth, frameHeight, frameCount, x, y, drawWidth, drawHeight, frame) {
    if (image.complete && image.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, (frame % frameCount) * frameWidth, 0, frameWidth, frameHeight, x, y, drawWidth, drawHeight);
      return true;
    }
    return false;
  }

  function drawBackground() {
    if (background.complete && background.naturalWidth > 0) ctx.drawImage(background, 0, 0, width, height);
    else {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#302a3d");
      gradient.addColorStop(1, "#101019");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = "#090911a6";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#15121b";
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = "#83718a";
    ctx.fillRect(0, groundY, width, 3);
    ctx.fillStyle = "#bba4c2";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";
    ctx.fillText("CASA ABANDONADA · NOCHE 1", 22, 30);

    const light = ctx.createRadialGradient(player.x + 30, player.y + 35, 18, player.x + 30, player.y + 35, 260);
    light.addColorStop(0, "#f5d89424");
    light.addColorStop(1, "#f5d89400");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
  }

  function drawPickups() {
    pickups.forEach((pickup, index) => {
      if (pickup.collected) return;
      const pulse = 1 + Math.sin(animationTime * 5 + index) * 0.1;
      ctx.save();
      ctx.translate(pickup.x, groundY - 44);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "#f4d36d";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#f4d36d";
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#4a3517";
      ctx.font = "bold 18px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚿", 0, 1);
      ctx.restore();
    });
  }

  function drawExit() {
    const open = pickups.every(pickup => pickup.collected);
    ctx.fillStyle = open ? "#8fcb9a" : "#776b75";
    ctx.fillRect(width - 90, groundY - 105, 56, 105);
    ctx.fillStyle = "#26212d";
    ctx.fillRect(width - 82, groundY - 96, 40, 96);
    ctx.fillStyle = open ? "#f5db88" : "#b9aaba";
    ctx.beginPath();
    ctx.arc(width - 49, groundY - 51, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eee5f2";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(open ? "SALIDA" : "CERRADO", width - 62, groundY - 118);
  }

  function drawCharacters() {
    enemies.forEach((enemy, index) => {
      const frame = Math.floor(animationTime * 9 + index) % 7;
      if (!drawSprite(zombieRun, 96, 96, 7, enemy.x, groundY - 91, 94, 94, frame)) {
        ctx.fillStyle = "#77906e";
        ctx.fillRect(enemy.x + 28, groundY - 70, 32, 65);
        ctx.fillStyle = "#d5d9a8";
        ctx.fillRect(enemy.x + 30, groundY - 78, 28, 25);
      }
    });

    if (player.invulnerable > 0 && Math.floor(animationTime * 14) % 2 === 0) return;
    const moving = keys.has("ArrowLeft") || keys.has("KeyA") || keys.has("ArrowRight") || keys.has("KeyD");
    const sprite = moving ? knightRun : knightIdle;
    const count = sprite === knightRun ? 7 : 4;
    const frame = Math.floor(animationTime * (moving ? 11 : 4)) % count;
    if (!drawSprite(sprite, 128, 128, count, player.x - 24, player.y + player.height - 101, 96, 96, frame)) {
      ctx.fillStyle = "#b9c9d0";
      ctx.fillRect(player.x + 9, player.y + 8, 30, 60);
    }
  }

  function drawOverlay() {
    if (!gameOver) return;
    ctx.fillStyle = "#100d17d9";
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.fillStyle = won ? "#f0d98a" : "#e6a3a9";
    ctx.font = "900 48px Arial";
    ctx.fillText(won ? "LOGRASTE ESCAPAR" : "LA CASA TE ATRAPÓ", width / 2, 235);
    ctx.fillStyle = "#f4eff7";
    ctx.font = "20px Arial";
    ctx.fillText(won ? "Las llaves abrieron el camino hacia la libertad." : "Reinicia e intenta encontrar las llaves sin acercarte a los zombis.", width / 2, 280);
  }

  function draw() {
    drawBackground();
    drawExit();
    drawPickups();
    drawCharacters();
    drawOverlay();
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
    previousTime = time;
    update(delta);
    draw();
    requestAnimationFrame(frame);
  }

  const movementKeys = new Set(["ArrowLeft", "ArrowRight", "KeyA", "KeyD"]);
  window.addEventListener("keydown", event => {
    if (movementKeys.has(event.code) || event.code === "Space" || event.code === "ArrowUp") event.preventDefault();
    keys.add(event.code);
    if (!event.repeat && ["Space", "ArrowUp", "KeyW"].includes(event.code)) jump();
    if (!event.repeat && event.code === "KeyR") restart();
  });
  window.addEventListener("keyup", event => keys.delete(event.code));
  window.addEventListener("blur", () => keys.clear());

  app.querySelectorAll("[data-hold]").forEach(button => {
    const code = button.dataset.hold;
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      keys.add(code);
      button.setPointerCapture(event.pointerId);
    });
    const release = () => keys.delete(code);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });
  app.querySelector("#dh-jump").addEventListener("pointerdown", event => { event.preventDefault(); jump(); });
  app.querySelector("#dh-restart").addEventListener("click", restart);

  updateHud();
  requestAnimationFrame(frame);
})();
