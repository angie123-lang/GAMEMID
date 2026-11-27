(() => {
  "use strict";

  const root = document.getElementById("juego-activo");

  if (!root) {
    console.error("No se encontró el contenedor de Speed Rush.");
    return;
  }

  root.style.width = "100%";
  root.style.minWidth = "0";

  const app = document.createElement("section");
  app.id = "speed-rush";
  app.innerHTML = `
    <style>
      #speed-rush {
        width: 100%;
        padding: 14px;
        color: #f7edcf;
        font-family: Arial, sans-serif;
        background: radial-gradient(ellipse at 50% 0, #3a3926, #17170f 72%);
        border: 1px solid #76613a;
        border-radius: 18px;
        box-sizing: border-box;
      }
      #speed-rush * { box-sizing: border-box; }
      #speed-rush .sr-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
        flex-wrap: wrap;
      }
      #speed-rush .sr-title {
        color: #f2cb72;
        font-size: clamp(20px, 3vw, 28px);
        font-weight: 900;
        letter-spacing: .08em;
        text-shadow: 0 0 16px #d69a3c77;
      }
      #speed-rush .sr-status {
        color: #d3c7a6;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: .12em;
      }
      #speed-rush .sr-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-bottom: 10px;
      }
      #speed-rush .sr-stat {
        min-width: 0;
        padding: 8px 10px;
        border: 1px solid #625333;
        border-radius: 9px;
        background: #262318;
      }
      #speed-rush .sr-stat span {
        display: block;
        color: #b7a982;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: .12em;
      }
      #speed-rush .sr-stat strong {
        display: block;
        margin-top: 3px;
        color: #fff;
        font-size: clamp(16px, 2.4vw, 22px);
        font-variant-numeric: tabular-nums;
      }
      #speed-rush .sr-stat:first-child strong { color: #f2cb72; }
      #speed-rush .sr-scene {
        overflow: hidden;
        width: 100%;
        border: 2px solid #c09a50;
        border-radius: 12px;
        background: #17170f;
        box-shadow: 0 0 24px #d69a3c22;
      }
      #speed-rush canvas {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 16 / 9;
        touch-action: manipulation;
      }
      #speed-rush .sr-actions {
        display: flex;
        justify-content: center;
        gap: 10px;
        margin-top: 10px;
      }
      #speed-rush button {
        min-width: 150px;
        padding: 12px 20px;
        border: 1px solid #e4c274;
        border-radius: 9px;
        background: linear-gradient(135deg, #8b6830, #594222);
        color: #fff7dd;
        font-size: 14px;
        font-weight: 900;
        letter-spacing: .08em;
        cursor: pointer;
        touch-action: manipulation;
      }
      #speed-rush button:hover { filter: brightness(1.2); }
      #speed-rush .sr-restart {
        border-color: #ffb84d;
        background: linear-gradient(135deg, #ae5b1d, #783b29);
      }
      #speed-rush .sr-help {
        margin: 8px 0 0;
        color: #c6b992;
        font-size: 12px;
        text-align: center;
      }
      @media (max-width: 520px) {
        #speed-rush { padding: 8px; border-radius: 12px; }
        #speed-rush .sr-stats { gap: 5px; }
        #speed-rush .sr-stat { padding: 7px; }
        #speed-rush .sr-stat span { font-size: 9px; }
        #speed-rush .sr-actions { display: grid; grid-template-columns: 1fr 1fr; }
        #speed-rush button { min-width: 0; padding: 12px 8px; }
      }
    </style>
    <header class="sr-heading">
      <div class="sr-title">⚡ SPEED RUSH</div>
      <div class="sr-status" id="sr-status" aria-live="polite">EN MARCHA</div>
    </header>
    <div class="sr-stats" aria-label="Estadísticas de la partida">
      <div class="sr-stat"><span>PUNTUACIÓN</span><strong id="sr-score">0</strong></div>
      <div class="sr-stat"><span>RÉCORD LOCAL</span><strong id="sr-record">0</strong></div>
      <div class="sr-stat"><span>VELOCIDAD</span><strong id="sr-speed">0%</strong></div>
    </div>
    <div class="sr-scene">
      <canvas id="sr-canvas" width="960" height="540" aria-label="Runner medieval infinito de Speed Rush"></canvas>
    </div>
    <div class="sr-actions">
      <button id="sr-jump" type="button">SALTAR</button>
      <button id="sr-restart" class="sr-restart" type="button" hidden>REINTENTAR</button>
    </div>
    <p class="sr-help">Salta con Espacio, W o ↑. En móvil, toca SALTAR.</p>
  `;
  root.replaceChildren(app);

  const canvas = app.querySelector("#sr-canvas");
  const context = canvas.getContext("2d");
  const scoreElement = app.querySelector("#sr-score");
  const recordElement = app.querySelector("#sr-record");
  const speedElement = app.querySelector("#sr-speed");
  const statusElement = app.querySelector("#sr-status");
  const jumpButton = app.querySelector("#sr-jump");
  const restartButton = app.querySelector("#sr-restart");

  const width = canvas.width;
  const height = canvas.height;
  const groundY = 438;
  const assetRoot = new URL("../img/", document.baseURI);
  const runSprite = new Image();
  const jumpSprite = new Image();
  const backgrounds = [
    {
      name: "TEMPLO DE MONTAÑA",
      image: new Image(),
      path: "sonas normales/background 3/orig_big.png"
    },
    {
      name: "ALDEA GÓTICA",
      image: new Image(),
      path: "sonas normales/background 4/orig_big.png"
    }
  ];

  function loadAsset(image, path, label) {
    image.addEventListener("error", () => {
      console.error(`No se pudo cargar ${label}:`, image.src);
      statusElement.textContent = "ERROR AL CARGAR RECURSOS";
    });
    image.src = new URL(path, assetRoot).href;
  }

  loadAsset(runSprite, "caballero/Knight_1/Run.png", "la animación de carrera");
  loadAsset(jumpSprite, "caballero/Knight_1/Jump.png", "la animación de salto");
  backgrounds.forEach(background => {
    loadAsset(background.image, background.path, background.name);
  });

  const player = {
    x: 150,
    y: groundY - 68,
    width: 48,
    height: 68,
    velocityY: 0,
    grounded: true
  };

  let bestScore = 0;
  try {
    const savedRecord = Number(localStorage.getItem("speedRushRecord"));
    if (Number.isFinite(savedRecord) && savedRecord > 0) {
      bestScore = Math.floor(savedRecord);
    }
  } catch (error) {
    console.warn("No se pudo leer el récord de Speed Rush:", error);
  }

  let objects = [];
  let score = 0;
  let coins = 0;
  let distance = 0;
  let speed = 360;
  let spawnTimer = 1.1;
  let animationTime = 0;
  let previousTime = 0;
  let gameOver = false;

  function jump() {
    if (gameOver) {
      restart();
      return;
    }

    if (player.grounded) {
      player.velocityY = -720;
      player.grounded = false;
    }
  }

  function spawnObject() {
    if (Math.random() < 0.24) {
      objects.push({
        type: "coin",
        x: width + 30,
        y: groundY - 95 - Math.random() * 45,
        radius: 15,
        collected: false
      });
    } else {
      const type = ["barrel", "crate", "spikes"][Math.floor(Math.random() * 3)];
      const objectWidth = type === "spikes" ? 52 : 42 + Math.random() * 18;
      const objectHeight = type === "barrel" ? 50 : 34 + Math.random() * 28;
      objects.push({
        type,
        x: width + 30,
        y: groundY - objectHeight,
        width: objectWidth,
        height: objectHeight
      });
    }
  }

  function intersects(a, b) {
    return a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;
  }

  function finishRun() {
    gameOver = true;
    statusElement.textContent = "FIN DE CARRERA";
    restartButton.hidden = false;

    if (score > bestScore) {
      bestScore = score;
      try {
        localStorage.setItem("speedRushRecord", String(bestScore));
      } catch (error) {
        console.error("No se pudo guardar el récord de Speed Rush:", error);
      }
    }
  }

  function update(delta) {
    if (gameOver) return;

    animationTime += delta;
    speed = Math.min(760, speed + delta * 8);
    distance += speed * delta / 12;
    score = Math.floor(distance) + coins * 25;

    spawnTimer -= delta;
    if (spawnTimer <= 0) {
      spawnObject();
      spawnTimer = 0.9 + Math.random() * 0.65;
    }

    player.velocityY += 1900 * delta;
    player.y += player.velocityY * delta;
    if (player.y + player.height >= groundY) {
      player.y = groundY - player.height;
      player.velocityY = 0;
      player.grounded = true;
    }

    const playerBox = {
      x: player.x + 8,
      y: player.y + 8,
      width: player.width - 16,
      height: player.height - 12
    };

    for (let index = objects.length - 1; index >= 0; index--) {
      const object = objects[index];
      object.x -= speed * delta;

      if (object.type === "coin") {
        const energyBox = {
          x: object.x - object.radius,
          y: object.y - object.radius,
          width: object.radius * 2,
          height: object.radius * 2
        };
        if (!object.collected && intersects(playerBox, energyBox)) {
          object.collected = true;
          coins++;
          score += 25;
        }
      } else if (intersects(playerBox, object)) {
        finishRun();
        break;
      }

      if (object.x + (object.width || object.radius * 2) < -20 || object.collected) {
        objects.splice(index, 1);
      }
    }

    scoreElement.textContent = String(score);
    recordElement.textContent = String(Math.max(bestScore, score));
    speedElement.textContent = `${Math.round((speed / 760) * 100)}%`;
  }

  function drawBackground() {
    const sceneIndex = Math.floor(distance / 450) % backgrounds.length;
    const scene = backgrounds[sceneIndex];

    context.imageSmoothingEnabled = false;
    if (scene.image.complete && scene.image.naturalWidth > 0) {
      context.drawImage(scene.image, 0, 0, width, height);
    } else {
      const fallback = context.createLinearGradient(0, 0, 0, height);
      fallback.addColorStop(0, "#656b78");
      fallback.addColorStop(1, "#28251e");
      context.fillStyle = fallback;
      context.fillRect(0, 0, width, height);
    }

    context.fillStyle = "#15140fc9";
    context.fillRect(0, groundY, width, height - groundY);
    context.fillStyle = "#d2ad62";
    context.fillRect(0, groundY, width, 3);

    const stoneOffset = (distance * 3) % 96;
    context.fillStyle = "#a18a5c66";
    for (let x = -stoneOffset; x < width; x += 96) {
      context.fillRect(x, groundY + 28, 42, 3);
      context.fillRect(x + 48, groundY + 65, 34, 3);
    }

    context.fillStyle = "#fff2c9";
    context.font = "bold 16px Arial";
    context.textAlign = "left";
    context.fillText(scene.name, 24, 32);
  }

  function drawRunner() {
    const sprite = player.grounded ? runSprite : jumpSprite;
    if (!sprite.complete || sprite.naturalWidth === 0) return;

    const frameWidth = 128;
    const frameCount = Math.floor(sprite.naturalWidth / frameWidth);
    const frameRate = player.grounded ? 12 : 10;
    const frameIndex = Math.floor(animationTime * frameRate) % frameCount;
    const spriteSize = 128;
    const spriteX = player.x + player.width / 2 - spriteSize / 2;
    const spriteY = player.y + player.height - spriteSize;

    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(
      sprite,
      frameIndex * frameWidth,
      0,
      frameWidth,
      128,
      spriteX,
      spriteY,
      spriteSize,
      spriteSize
    );
    context.restore();
  }

  function drawObjects() {
    objects.forEach(object => {
      if (object.type === "coin") {
        const pulse = 1 + Math.sin(animationTime * 8 + object.x) * 0.12;
        context.save();
        context.translate(object.x, object.y);
        context.scale(pulse, pulse);
        context.shadowColor = "#ffde77";
        context.shadowBlur = 12;
        context.fillStyle = "#e4b54e";
        context.beginPath();
        context.arc(0, 0, 14, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "#fff0b0";
        context.lineWidth = 3;
        context.stroke();
        context.fillStyle = "#815a24";
        context.font = "bold 17px Georgia";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText("★", 0, 1);
        context.restore();
        return;
      }

      context.save();
      context.shadowColor = "#1b130a";
      context.shadowBlur = 7;
      if (object.type === "spikes") {
        context.fillStyle = "#77746b";
        context.beginPath();
        context.moveTo(object.x, groundY);
        context.lineTo(object.x + object.width / 2, object.y);
        context.lineTo(object.x + object.width, groundY);
        context.closePath();
        context.fill();
        context.strokeStyle = "#d5c9a7";
        context.lineWidth = 3;
        context.stroke();
      } else if (object.type === "barrel") {
        context.fillStyle = "#76502c";
        context.fillRect(object.x + 5, object.y, object.width - 10, object.height);
        context.fillStyle = "#bd9253";
        context.fillRect(object.x + 4, object.y + 8, object.width - 8, 5);
        context.fillRect(object.x + 4, object.y + object.height - 13, object.width - 8, 5);
        context.strokeStyle = "#382719";
        context.lineWidth = 3;
        context.strokeRect(object.x + 5, object.y, object.width - 10, object.height);
      } else {
        context.fillStyle = "#79532e";
        context.fillRect(object.x, object.y, object.width, object.height);
        context.shadowBlur = 0;
        context.strokeStyle = "#d2a464";
        context.lineWidth = 4;
        context.strokeRect(object.x + 3, object.y + 3, object.width - 6, object.height - 6);
        context.beginPath();
        context.moveTo(object.x + 5, object.y + 5);
        context.lineTo(object.x + object.width - 5, object.y + object.height - 5);
        context.moveTo(object.x + object.width - 5, object.y + 5);
        context.lineTo(object.x + 5, object.y + object.height - 5);
        context.stroke();
      }
      context.restore();
    });
  }

  function drawOverlay() {
    if (!gameOver) return;
    context.fillStyle = "#17130edb";
    context.fillRect(0, 0, width, height);
    context.textAlign = "center";
    context.shadowColor = "#d9aa50";
    context.shadowBlur = 22;
    context.fillStyle = "#f4d18a";
    context.font = "900 54px Arial";
    context.fillText("FIN DE CARRERA", width / 2, 220);
    context.shadowBlur = 0;
    context.fillStyle = "#ffffff";
    context.font = "700 25px Arial";
    context.fillText(`PUNTUACIÓN ${score}`, width / 2, 270);
    context.fillStyle = "#b8c8ed";
    context.font = "18px Arial";
    context.fillText("Pulsa SALTAR o REINTENTAR para volver", width / 2, 315);
  }

  function draw() {
    drawBackground();

    context.fillStyle = "#ffffff12";
    context.fillRect(0, groundY - 1, width, 1);
    drawObjects();
    drawRunner();
    drawOverlay();
  }

  function restart() {
    objects = [];
    score = 0;
    coins = 0;
    distance = 0;
    speed = 360;
    spawnTimer = 1.1;
    gameOver = false;
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.grounded = true;
    statusElement.textContent = "EN MARCHA";
    restartButton.hidden = true;
    scoreElement.textContent = "0";
    speedElement.textContent = "47%";
  }

  function frame(time) {
    const delta = previousTime
      ? Math.min((time - previousTime) / 1000, 0.04)
      : 0;
    previousTime = time;
    update(delta);
    draw();
    requestAnimationFrame(frame);
  }

  const jumpKeys = new Set(["Space", "ArrowUp", "KeyW"]);
  window.addEventListener("keydown", event => {
    if (jumpKeys.has(event.code)) {
      event.preventDefault();
      if (!event.repeat) jump();
    } else if (event.code === "KeyR" && gameOver) {
      restart();
    }
  });

  jumpButton.addEventListener("pointerdown", event => {
    event.preventDefault();
    jump();
  });

  restartButton.addEventListener("click", restart);
  canvas.addEventListener("pointerdown", () => {
    if (gameOver) restart();
    else jump();
  });

  recordElement.textContent = String(bestScore);
  speedElement.textContent = "47%";
  requestAnimationFrame(frame);
})();
