(() => {
  "use strict";

  const root = document.getElementById("juego-activo");
  if (!root) {
    console.error("No se encontró el contenedor de Kingdom War.");
    return;
  }

  const app = document.createElement("section");
  app.id = "kingdom-war-game";
  app.innerHTML = `
    <style>
      #kingdom-war-game{width:100%;padding:14px;box-sizing:border-box;color:#f5efdf;font-family:Arial,sans-serif;background:radial-gradient(ellipse at 50% 0,#3b382b,#171812 78%);border:1px solid #786846;border-radius:18px}
      #kingdom-war-game *{box-sizing:border-box}
      #kingdom-war-game .kw-head,#kingdom-war-game .kw-hud,#kingdom-war-game .kw-cards,#kingdom-war-game .kw-lanes,#kingdom-war-game .kw-actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
      #kingdom-war-game .kw-head{justify-content:space-between;margin-bottom:10px}
      #kingdom-war-game .kw-title{color:#e9c578;font-size:clamp(20px,3vw,28px);font-weight:900;letter-spacing:.08em;text-shadow:0 0 16px #dfa94c55}
      #kingdom-war-game .kw-status{color:#d5c9ad;font-size:12px;font-weight:700}
      #kingdom-war-game .kw-hud{margin-bottom:10px}
      #kingdom-war-game .kw-stat{padding:7px 10px;border:1px solid #5d5137;border-radius:9px;background:#282519;color:#c7ba9b;font-size:12px}
      #kingdom-war-game .kw-stat strong{color:#f5d485}
      #kingdom-war-game .kw-scene{overflow:hidden;width:100%;border:2px solid #aa8950;border-radius:12px;background:#171812;box-shadow:0 0 22px #d5ab4d22}
      #kingdom-war-game canvas{display:block;width:100%;height:auto;aspect-ratio:16/9}
      #kingdom-war-game .kw-label{margin:12px 0 7px;color:#cbbd9e;font-size:11px;font-weight:800;letter-spacing:.12em}
      #kingdom-war-game .kw-cards,#kingdom-war-game .kw-lanes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
      #kingdom-war-game button{padding:10px;border:1px solid #665b43;border-radius:9px;background:linear-gradient(135deg,#3b382a,#24231b);color:#f6efd9;font-size:13px;font-weight:800;cursor:pointer}
      #kingdom-war-game button:hover:not(:disabled){filter:brightness(1.2)}
      #kingdom-war-game button:disabled{opacity:.55;cursor:not-allowed}
      #kingdom-war-game .kw-card.selected{border-color:#f0c767;background:linear-gradient(135deg,#65502b,#3e3421);box-shadow:0 0 14px #e6bd5c44}
      #kingdom-war-game .kw-lane{border-color:#778057;background:linear-gradient(135deg,#343b28,#25291e)}
      #kingdom-war-game .kw-actions{justify-content:center;margin-top:11px}
      #kingdom-war-game .kw-actions button{min-width:170px;padding:12px 16px;border-color:#c49c50;background:linear-gradient(135deg,#8b682d,#56421f)}
      #kingdom-war-game .kw-help{margin:8px 0 0;color:#b9b29f;font-size:12px;text-align:center}
      @media(max-width:540px){#kingdom-war-game{padding:8px;border-radius:12px}#kingdom-war-game .kw-cards,#kingdom-war-game .kw-lanes{gap:5px}#kingdom-war-game .kw-cards button,#kingdom-war-game .kw-lanes button{padding:9px 5px;font-size:11px}#kingdom-war-game .kw-stat{padding:6px 7px;font-size:11px}#kingdom-war-game .kw-actions button{min-width:0;flex:1}}
    </style>
    <header class="kw-head"><div class="kw-title">KINGDOM WAR</div><div class="kw-status" id="kw-status" aria-live="polite">ELIGE UNA UNIDAD Y UN CARRIL</div></header>
    <div class="kw-hud">
      <div class="kw-stat">NIVEL <strong id="kw-level">1 / 20</strong></div>
      <div class="kw-stat">ORO <strong id="kw-gold">8</strong></div>
      <div class="kw-stat">TU CASTILLO <strong id="kw-ally-hp">18</strong></div>
      <div class="kw-stat">CASTILLO RIVAL <strong id="kw-enemy-hp">14</strong></div>
    </div>
    <div class="kw-scene"><canvas id="kw-canvas" width="960" height="540" aria-label="Batalla táctica por carriles"></canvas></div>
    <div class="kw-label">RECLUTA UNA UNIDAD</div>
    <div class="kw-cards">
      <button class="kw-card" type="button" data-unit="guard">GUARDIA · 2 oro</button>
      <button class="kw-card" type="button" data-unit="archer">ARQUERO · 3 oro</button>
      <button class="kw-card" type="button" data-unit="knight">CABALLERO · 4 oro</button>
    </div>
    <div class="kw-label">DESPLIEGA EN UN CARRIL</div>
    <div class="kw-lanes">
      <button class="kw-lane" type="button" data-lane="0">CARRIL 1</button>
      <button class="kw-lane" type="button" data-lane="1">CARRIL 2</button>
      <button class="kw-lane" type="button" data-lane="2">CARRIL 3</button>
    </div>
    <div class="kw-actions"><button type="button" id="kw-turn">TERMINAR TURNO</button></div>
    <p class="kw-help">Cada turno el rival envía esqueletos. Protege tu castillo y ataca el suyo; al ganar avanzas de nivel.</p>
  `;
  root.replaceChildren(app);

  const canvas = app.querySelector("#kw-canvas");
  const ctx = canvas.getContext("2d");
  const status = app.querySelector("#kw-status");
  const levelElement = app.querySelector("#kw-level");
  const goldElement = app.querySelector("#kw-gold");
  const allyHpElement = app.querySelector("#kw-ally-hp");
  const enemyHpElement = app.querySelector("#kw-enemy-hp");
  const turnButton = app.querySelector("#kw-turn");
  const width = canvas.width;
  const height = canvas.height;
  const assetRoot = new URL("../img/", document.baseURI);
  const background = new Image();
  const knightSprite = new Image();
  const skeletonSprite = new Image();

  function loadAsset(image, path, label) {
    image.addEventListener("error", () => console.error(`No se pudo cargar ${label}:`, image.src));
    image.src = new URL(path, assetRoot).href;
  }

  loadAsset(background, "sonas normales/background 3/orig_big.png", "el campo de batalla");
  loadAsset(knightSprite, "caballero/Knight_1/Idle.png", "el caballero");
  loadAsset(skeletonSprite, "jefe 1/Skeleton_Warrior_1/PNG/PNG Sequences/Idle/0_Skeleton_Warrior_Idle_000.png", "el esqueleto");

  const unitTypes = {
    guard: { name: "Guardia", cost: 2, hp: 6, attack: 1, color: "#b9c9d0" },
    archer: { name: "Arquero", cost: 3, hp: 3, attack: 3, color: "#a9c77a" },
    knight: { name: "Caballero", cost: 4, hp: 7, attack: 4, color: "#e5bd68" }
  };
  let lanes = [[], [], []];
  let gold = 8;
  let allyCastle = 18;
  let enemyCastle = 14;
  let level = 1;
  let turn = 1;
  let selectedUnit = "";
  let gameState = "playing";
  let message = "Elige una unidad y un carril.";
  let animationTime = 0;
  let previousTime = 0;

  function updateHud() {
    levelElement.textContent = `${level} / 20`;
    goldElement.textContent = String(gold);
    allyHpElement.textContent = String(Math.max(0, allyCastle));
    enemyHpElement.textContent = String(Math.max(0, enemyCastle));
    status.textContent = message;
    app.querySelectorAll(".kw-card").forEach(button => {
      button.classList.toggle("selected", button.dataset.unit === selectedUnit);
      button.setAttribute("aria-pressed", String(button.dataset.unit === selectedUnit));
      button.disabled = gameState !== "playing";
    });
    app.querySelectorAll(".kw-lane").forEach((button, index) => {
      button.disabled = gameState !== "playing";
      button.textContent = `CARRIL ${index + 1} · ${lanes[index].filter(unit => unit.side === "ally").length} aliados / ${lanes[index].filter(unit => unit.side === "enemy").length} rivales`;
    });
    turnButton.disabled = false;
    turnButton.textContent = gameState === "won" ? (level >= 20 ? "CAMPAÑA COMPLETADA" : "SIGUIENTE NIVEL") : gameState === "lost" ? "REINTENTAR NIVEL" : "TERMINAR TURNO";
    turnButton.disabled = gameState === "won" && level >= 20;
    draw();
  }

  function createUnit(type, side, stage = level) {
    const base = unitTypes[type];
    if (side === "ally") {
      return { type, side, name: base.name, hp: base.hp, maxHp: base.hp, attack: base.attack };
    }
    const elite = stage >= 4 && Math.random() < 0.28;
    return { type: elite ? "elite" : "skeleton", side, name: elite ? "Guardia óseo" : "Esqueleto", hp: elite ? 7 : 4 + Math.floor(stage / 5), maxHp: elite ? 7 : 4 + Math.floor(stage / 5), attack: elite ? 3 : 2 + Math.floor(stage / 8) };
  }

  function deploy(laneIndex) {
    if (gameState !== "playing") return;
    if (!selectedUnit) {
      message = "Primero elige una unidad para reclutar.";
      updateHud();
      return;
    }
    const type = unitTypes[selectedUnit];
    if (gold < type.cost) {
      message = `No tienes suficiente oro para reclutar al ${type.name.toLowerCase()}.`;
      updateHud();
      return;
    }
    const alliedUnits = lanes[laneIndex].filter(unit => unit.side === "ally");
    if (alliedUnits.length >= 4) {
      message = "Ese carril ya tiene el máximo de cuatro aliados.";
      updateHud();
      return;
    }
    lanes[laneIndex].push(createUnit(selectedUnit, "ally"));
    gold -= type.cost;
    message = `${type.name} desplegado en el carril ${laneIndex + 1}.`;
    updateHud();
  }

  function chooseEnemyLane() {
    let weakestLane = 0;
    let lowestStrength = Infinity;
    lanes.forEach((lane, index) => {
      const strength = lane.filter(unit => unit.side === "ally").reduce((sum, unit) => sum + unit.hp, 0);
      if (strength < lowestStrength) {
        lowestStrength = strength;
        weakestLane = index;
      }
    });
    return Math.random() < 0.72 ? weakestLane : Math.floor(Math.random() * lanes.length);
  }

  function resolveCombat() {
    const enemyLane = chooseEnemyLane();
    lanes[enemyLane].push(createUnit("skeleton", "enemy"));

    lanes.forEach(lane => {
      let ally = lane.find(unit => unit.side === "ally");
      let enemy = lane.find(unit => unit.side === "enemy");
      if (ally && enemy) {
        const allyDamage = ally.attack;
        const enemyDamage = enemy.attack;
        ally.hp -= enemyDamage;
        enemy.hp -= allyDamage;
        if (ally.hp <= 0) lane.splice(lane.indexOf(ally), 1);
        if (enemy.hp <= 0) lane.splice(lane.indexOf(enemy), 1);
      } else if (ally) {
        enemyCastle -= lane.filter(unit => unit.side === "ally").reduce((sum, unit) => sum + unit.attack, 0);
      } else if (enemy) {
        allyCastle -= lane.filter(unit => unit.side === "enemy").reduce((sum, unit) => sum + unit.attack, 0);
      }
    });

    if (enemyCastle <= 0) {
      gameState = "won";
      message = level >= 20 ? "¡Conquistaste los veinte reinos!" : `¡Victoria! El reino ${level} ha caído.`;
    } else if (allyCastle <= 0) {
      gameState = "lost";
      message = "Tu castillo cayó. Reorganiza tus tropas e inténtalo otra vez.";
    } else {
      turn += 1;
      gold = Math.min(12, gold + 3);
      message = `Turno ${turn}: obtuviste 3 de oro. Refuerza los carriles débiles.`;
    }
  }

  function startNextLevel() {
    level += 1;
    lanes = [[], [], []];
    gold = 8;
    allyCastle = 18;
    enemyCastle = 14 + (level - 1) * 2;
    turn = 1;
    selectedUnit = "";
    gameState = "playing";
    message = `Nivel ${level}: el castillo rival tiene ${enemyCastle} de resistencia.`;
    updateHud();
  }

  function retryLevel() {
    lanes = [[], [], []];
    gold = 8;
    allyCastle = 18;
    enemyCastle = 14 + (level - 1) * 2;
    turn = 1;
    selectedUnit = "";
    gameState = "playing";
    message = `Inténtalo de nuevo: nivel ${level}.`;
    updateHud();
  }

  function handleTurnButton() {
    if (gameState === "won" && level < 20) {
      startNextLevel();
      return;
    }
    if (gameState === "lost") {
      retryLevel();
      return;
    }
    if (gameState === "playing") {
      resolveCombat();
      selectedUnit = "";
      updateHud();
    }
  }

  function drawHealthBar(x, y, value, max, color, barWidth) {
    ctx.fillStyle = "#171610";
    ctx.fillRect(x, y, barWidth, 8);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barWidth * Math.max(0, value) / max, 8);
  }

  function drawUnit(unit, x, y, index) {
    const size = 58;
    const bob = Math.sin(animationTime * 3 + index) * 2;
    const image = unit.side === "ally" ? knightSprite : skeletonSprite;
    if (image.complete && image.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      if (unit.side === "ally") {
        const frame = Math.floor(animationTime * 4 + index) % 4;
        ctx.drawImage(image, frame * 128, 0, 128, 128, x, y + bob, size, size);
      } else {
        ctx.drawImage(image, x, y + bob, size, size);
      }
    } else {
      ctx.fillStyle = unit.side === "ally" ? "#b9c9d0" : "#b2a987";
      ctx.fillRect(x + 13, y + 10 + bob, 34, 46);
    }
    ctx.fillStyle = "#f4edd9";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(unit.name, x + size / 2, y + size + 8);
    drawHealthBar(x + 5, y + size + 12, unit.hp, unit.maxHp, unit.side === "ally" ? "#8cc879" : "#cd6f65", size - 10);
  }

  function draw() {
    if (background.complete && background.naturalWidth > 0) ctx.drawImage(background, 0, 0, width, height);
    else {
      ctx.fillStyle = "#37352a";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = "#11120ed0";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#ecd799";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`NIVEL ${level} · TURNO ${turn}`, 20, 28);
    ctx.textAlign = "right";
    ctx.fillText("TU CASTILLO", 160, 51);
    ctx.fillText("CASTILLO RIVAL", 940, 51);
    drawHealthBar(20, 37, allyCastle, 18, "#79b879", 140);
    drawHealthBar(800, 37, enemyCastle, 14 + (level - 1) * 2, "#c87268", 140);

    lanes.forEach((lane, laneIndex) => {
      const top = 70 + laneIndex * 155;
      ctx.fillStyle = laneIndex % 2 ? "#24251dcb" : "#303024cb";
      ctx.fillRect(14, top, width - 28, 145);
      ctx.strokeStyle = "#c8ae6866";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, top, width - 28, 145);
      ctx.fillStyle = "#e8d8ae";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "left";
      ctx.fillText(`CARRIL ${laneIndex + 1}`, 27, top + 20);
      ctx.fillStyle = "#79633c";
      ctx.fillRect(38, top + 37, 48, 73);
      ctx.fillStyle = "#b6965b";
      ctx.fillRect(42, top + 48, 40, 62);
      ctx.fillStyle = "#3e3423";
      ctx.fillRect(51, top + 66, 22, 44);
      ctx.fillStyle = "#79633c";
      ctx.fillRect(width - 86, top + 37, 48, 73);
      ctx.fillStyle = "#b6965b";
      ctx.fillRect(width - 82, top + 48, 40, 62);
      ctx.fillStyle = "#3e3423";
      ctx.fillRect(width - 73, top + 66, 22, 44);

      const allies = lane.filter(unit => unit.side === "ally");
      const enemies = lane.filter(unit => unit.side === "enemy");
      allies.forEach((unit, index) => drawUnit(unit, 100 + index * 64, top + 35, index + laneIndex));
      enemies.forEach((unit, index) => drawUnit(unit, width - 162 - index * 64, top + 35, index + laneIndex + 3));
    });

    if (gameState === "won" || gameState === "lost") {
      ctx.fillStyle = "#12120fde";
      ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.fillStyle = gameState === "won" ? "#efd184" : "#e5a19a";
      ctx.font = "900 44px Arial";
      ctx.fillText(gameState === "won" ? (level >= 20 ? "CAMPAÑA COMPLETADA" : "VICTORIA") : "DERROTA", width / 2, height / 2 - 8);
      ctx.fillStyle = "#f5efdf";
      ctx.font = "18px Arial";
      ctx.fillText(gameState === "won" ? "Usa el botón para continuar la campaña." : "Usa el botón para volver a intentarlo.", width / 2, height / 2 + 30);
    }
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
    previousTime = time;
    animationTime += delta;
    draw();
    requestAnimationFrame(frame);
  }

  app.querySelectorAll(".kw-card").forEach(button => {
    button.addEventListener("click", () => {
      if (gameState !== "playing") return;
      selectedUnit = button.dataset.unit;
      message = `${unitTypes[selectedUnit].name} seleccionado. Ahora elige un carril.`;
      updateHud();
    });
  });
  app.querySelectorAll(".kw-lane").forEach(button => {
    button.addEventListener("click", () => deploy(Number(button.dataset.lane)));
  });
  turnButton.addEventListener("click", handleTurnButton);

  updateHud();
  requestAnimationFrame(frame);
})();
