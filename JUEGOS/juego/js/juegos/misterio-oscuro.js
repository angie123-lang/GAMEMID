(() => {
  "use strict";

  const root = document.getElementById("juego-activo");
  if (!root) {
    console.error("No se encontró el contenedor de Misterio Oscuro.");
    return;
  }

  const app = document.createElement("section");
  app.id = "misterio-oscuro-game";
  app.innerHTML = `
    <style>
      #misterio-oscuro-game{width:100%;padding:14px;box-sizing:border-box;color:#eeeaf0;font-family:Arial,sans-serif;background:radial-gradient(ellipse at 50% 0,#30283a,#111017 78%);border:1px solid #6d5f73;border-radius:18px}
      #misterio-oscuro-game *{box-sizing:border-box}
      #misterio-oscuro-game .mo-head,#misterio-oscuro-game .mo-info,#misterio-oscuro-game .mo-navigation,#misterio-oscuro-game .mo-code-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      #misterio-oscuro-game .mo-head{margin-bottom:9px}
      #misterio-oscuro-game .mo-title{color:#d7c3e0;font-size:clamp(20px,3vw,28px);font-weight:900;letter-spacing:.08em;text-shadow:0 0 16px #b58ac866}
      #misterio-oscuro-game .mo-status{color:#c4b8ca;font-size:12px;font-weight:700}
      #misterio-oscuro-game .mo-info{justify-content:flex-start;margin-bottom:9px}
      #misterio-oscuro-game .mo-chip{padding:7px 10px;border:1px solid #514554;border-radius:9px;background:#211e28;color:#d0c5d5;font-size:12px}
      #misterio-oscuro-game .mo-chip strong{color:#edcf82}
      #misterio-oscuro-game .mo-scene{overflow:hidden;width:100%;border:2px solid #857296;border-radius:12px;background:#111018;box-shadow:0 0 24px #a37fc022}
      #misterio-oscuro-game canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;touch-action:manipulation;cursor:pointer}
      #misterio-oscuro-game .mo-message{min-height:44px;margin:9px 0;padding:11px 13px;border:1px solid #49414f;border-radius:9px;background:#1a1720;color:#e3d8e7;font-size:13px;line-height:1.45}
      #misterio-oscuro-game .mo-hotspots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      #misterio-oscuro-game .mo-navigation{justify-content:center;margin-top:10px}
      #misterio-oscuro-game button{padding:10px 13px;border:1px solid #786482;border-radius:9px;background:linear-gradient(135deg,#54445f,#302a3a);color:#f6effb;font-size:13px;font-weight:800;cursor:pointer}
      #misterio-oscuro-game button:hover:not(:disabled){filter:brightness(1.2)}
      #misterio-oscuro-game button:disabled{opacity:.5;cursor:not-allowed}
      #misterio-oscuro-game .mo-code-row{justify-content:center;margin-top:11px}
      #misterio-oscuro-game input{width:112px;padding:10px;border:1px solid #786482;border-radius:9px;background:#17141d;color:#fff;text-align:center;font-size:19px;letter-spacing:.3em}
      #misterio-oscuro-game .mo-help{margin:8px 0 0;color:#b9afc0;font-size:12px;text-align:center}
      @media(max-width:540px){#misterio-oscuro-game{padding:8px;border-radius:12px}#misterio-oscuro-game .mo-hotspots{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}#misterio-oscuro-game .mo-hotspots button,#misterio-oscuro-game .mo-navigation button{padding:9px 7px;font-size:11px}#misterio-oscuro-game .mo-info{gap:5px}#misterio-oscuro-game .mo-chip{padding:6px 7px;font-size:11px}}
    </style>
    <header class="mo-head"><div class="mo-title">MISTERIO OSCURO</div><div class="mo-status" id="mo-status" aria-live="polite">EXPLORA LA MANSIÓN</div></header>
    <div class="mo-info"><div class="mo-chip">HABITACIÓN <strong id="mo-room">1 / 4</strong></div><div class="mo-chip">PISTAS <strong id="mo-clues">0 / 3</strong></div></div>
    <div class="mo-scene"><canvas id="mo-canvas" width="960" height="540" aria-label="Investiga habitaciones de la mansión abandonada"></canvas></div>
    <p class="mo-message" id="mo-message" aria-live="polite">Busca objetos extraños en cada habitación. Las pistas revelarán el código de la puerta.</p>
    <div class="mo-hotspots" id="mo-hotspots"></div>
    <div class="mo-navigation">
      <button type="button" id="mo-prev">◀ HABITACIÓN ANTERIOR</button>
      <button type="button" id="mo-next">SIGUIENTE HABITACIÓN ▶</button>
    </div>
    <div class="mo-code-row"><input id="mo-code" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Código de tres cifras" placeholder="•••"><button type="button" id="mo-submit">ABRIR LA PUERTA</button></div>
    <p class="mo-help">Examina los puntos brillantes o usa los botones de pistas. Ordena los tres números y abre la salida.</p>
  `;
  root.replaceChildren(app);

  const canvas = app.querySelector("#mo-canvas");
  const ctx = canvas.getContext("2d");
  const status = app.querySelector("#mo-status");
  const roomElement = app.querySelector("#mo-room");
  const cluesElement = app.querySelector("#mo-clues");
  const messageElement = app.querySelector("#mo-message");
  const hotspotContainer = app.querySelector("#mo-hotspots");
  const codeInput = app.querySelector("#mo-code");
  const previousButton = app.querySelector("#mo-prev");
  const nextButton = app.querySelector("#mo-next");
  const submitButton = app.querySelector("#mo-submit");
  const width = canvas.width;
  const height = canvas.height;
  const assetRoot = new URL("../img/", document.baseURI);
  const background = new Image();
  background.addEventListener("error", () => console.error("No se pudo cargar el fondo de Misterio Oscuro:", background.src));
  background.src = new URL("sonas normales/background 2/orig_big.png", assetRoot).href;

  const rooms = [
    {
      name: "Vestíbulo",
      tint: "#241a35",
      objects: [
        { id: "portrait", label: "Retrato", icon: "▣", x: 275, y: 205, text: "Detrás del retrato hay una nota: «El orden empieza con la hora que nunca cambia»." },
        { id: "clock", label: "Reloj detenido", icon: "◷", x: 700, y: 170, digit: "2", text: "El reloj se detuvo a las 2. Primera cifra: 2." },
        { id: "door", label: "Puerta sellada", icon: "▤", x: 855, y: 340, text: "La puerta está cerrada. Necesitas las tres cifras de la mansión." }
      ]
    },
    {
      name: "Biblioteca",
      tint: "#302219",
      objects: [
        { id: "shelf", label: "Estante torcido", icon: "▤", x: 315, y: 255, digit: "7", text: "Un libro hueco contiene la segunda cifra: 7." },
        { id: "desk", label: "Escritorio", icon: "▱", x: 655, y: 355, text: "La tinta aún está fresca: alguien pasó por aquí hace poco." },
        { id: "window", label: "Ventana", icon: "▦", x: 810, y: 170, text: "La ventana está trabada desde el exterior. No es una salida." }
      ]
    },
    {
      name: "Estudio",
      tint: "#1d2630",
      objects: [
        { id: "drawer", label: "Cajón cerrado", icon: "▤", x: 345, y: 355, digit: "5", text: "La última cifra está grabada en la madera: 5." },
        { id: "lamp", label: "Lámpara", icon: "♧", x: 665, y: 215, text: "La lámpara parpadea tres veces. El mecanismo de la puerta tiene tres ruedas." },
        { id: "papers", label: "Papeles", icon: "▧", x: 800, y: 370, text: "Los papeles confirman el orden de las pistas: vestíbulo, biblioteca y estudio." }
      ]
    },
    {
      name: "Salida",
      tint: "#291d31",
      objects: [
        { id: "final-door", label: "Puerta principal", icon: "▤", x: 480, y: 290, finalDoor: true, text: "Una cerradura antigua espera el código de tres cifras." },
        { id: "candles", label: "Velas apagadas", icon: "♨", x: 245, y: 375, text: "La cera está fría. No queda nadie en la mansión." },
        { id: "marks", label: "Marcas en la pared", icon: "Ⅲ", x: 720, y: 190, text: "Tres marcas. Las pistas que encontraste deben abrir la puerta." }
      ]
    }
  ];

  const foundClues = new Map();
  let roomIndex = 0;
  let gameWon = false;
  let animationTime = 0;
  let previousTime = 0;
  let message = "Busca objetos extraños en cada habitación. Las pistas revelarán el código de la puerta.";

  function setMessage(text) {
    message = text;
    messageElement.textContent = text;
  }

  function updateHud() {
    roomElement.textContent = `${roomIndex + 1} / ${rooms.length}`;
    cluesElement.textContent = `${foundClues.size} / 3`;
    status.textContent = gameWon ? "MISTERIO RESUELTO" : rooms[roomIndex].name.toUpperCase();
    previousButton.disabled = roomIndex === 0 || gameWon;
    nextButton.disabled = roomIndex === rooms.length - 1 || gameWon;
    submitButton.disabled = gameWon;
    codeInput.disabled = gameWon;
    renderHotspots();
    draw();
  }

  function renderHotspots() {
    hotspotContainer.replaceChildren();
    rooms[roomIndex].objects.forEach(object => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${object.icon} ${object.label}${object.digit && foundClues.has(object.id) ? ` · ${object.digit}` : ""}`;
      button.disabled = gameWon;
      button.addEventListener("click", () => investigate(object));
      hotspotContainer.appendChild(button);
    });
  }

  function investigate(object) {
    if (gameWon) return;
    if (object.digit && !foundClues.has(object.id)) {
      foundClues.set(object.id, object.digit);
      setMessage(object.text);
      updateHud();
      return;
    }
    if (object.finalDoor) {
      setMessage(foundClues.size < 3 ? "La cerradura tiene tres ruedas. Primero encuentra las tres cifras." : "Ya tienes todas las pistas. Introduce el código y confirma.");
      if (foundClues.size === 3) codeInput.focus();
      return;
    }
    setMessage(foundClues.has(object.id) ? "Ya revisaste este objeto; no hay nada más escondido." : object.text);
  }

  function submitCode() {
    if (gameWon) return;
    if (roomIndex !== 3) {
      setMessage("La cerradura está en la habitación de salida. Sigue explorando.");
      return;
    }
    if (foundClues.size < 3) {
      setMessage("Aún faltan pistas. Revisa el vestíbulo, la biblioteca y el estudio.");
      return;
    }
    const code = ["clock", "shelf", "drawer"].map(id => foundClues.get(id)).join("");
    if (codeInput.value.trim() === code) {
      gameWon = true;
      setMessage("¡La puerta se abrió! Descubriste el secreto y escapaste de la mansión.");
      updateHud();
    } else {
      codeInput.value = "";
      setMessage("El mecanismo rechaza el código. Revisa el orden de las habitaciones y prueba otra vez.");
      codeInput.focus();
    }
  }

  function changeRoom(direction) {
    if (gameWon) return;
    roomIndex = Math.max(0, Math.min(rooms.length - 1, roomIndex + direction));
    setMessage(`Llegaste a ${rooms[roomIndex].name.toLowerCase()}. Investiga los objetos que brillan.`);
    updateHud();
  }

  function drawRoomDecor() {
    const room = rooms[roomIndex];
    ctx.fillStyle = room.tint + "a8";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#100e16b8";
    ctx.fillRect(0, 405, width, 135);
    ctx.strokeStyle = "#a88d6d66";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 407);
    ctx.lineTo(width, 407);
    ctx.stroke();
    ctx.fillStyle = "#1a1520cc";
    if (roomIndex === 0) {
      ctx.fillRect(210, 135, 120, 155);
      ctx.strokeStyle = "#ad966b";
      ctx.lineWidth = 7;
      ctx.strokeRect(210, 135, 120, 155);
      ctx.fillRect(660, 135, 82, 44);
      ctx.fillStyle = "#53445a";
      ctx.fillRect(820, 255, 75, 150);
    } else if (roomIndex === 1) {
      ctx.fillRect(235, 135, 170, 230);
      ctx.fillStyle = "#735c3f";
      for (let y = 175; y < 350; y += 52) ctx.fillRect(245, y, 150, 8);
      ctx.fillStyle = "#4b3624";
      ctx.fillRect(540, 330, 220, 48);
      ctx.fillRect(560, 378, 15, 42);
      ctx.fillRect(725, 378, 15, 42);
    } else if (roomIndex === 2) {
      ctx.fillStyle = "#4b3624";
      ctx.fillRect(250, 330, 230, 52);
      ctx.fillRect(270, 382, 18, 38);
      ctx.fillRect(440, 382, 18, 38);
      ctx.fillStyle = "#2f2c38";
      ctx.fillRect(610, 145, 120, 92);
    } else {
      ctx.fillStyle = "#392b40";
      ctx.fillRect(405, 115, 150, 295);
      ctx.strokeStyle = "#a98b69";
      ctx.lineWidth = 8;
      ctx.strokeRect(405, 115, 150, 295);
      ctx.fillStyle = "#211a28";
      ctx.fillRect(425, 135, 110, 275);
      ctx.fillStyle = "#b69e73";
      ctx.beginPath();
      ctx.arc(520, 275, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspots() {
    rooms[roomIndex].objects.forEach((object, index) => {
      const discovered = foundClues.has(object.id);
      const pulse = 1 + Math.sin(animationTime * 4 + index) * 0.08;
      ctx.save();
      ctx.translate(object.x, object.y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = discovered ? "#9dc794" : "#e4c47d";
      ctx.shadowBlur = 17;
      ctx.fillStyle = discovered ? "#8cb184" : "#d9b66d";
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#241c2a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 23px Georgia";
      ctx.fillText(discovered && object.digit ? object.digit : object.icon, 0, 1);
      ctx.fillStyle = "#fff2d6";
      ctx.font = "bold 12px Arial";
      ctx.fillText(object.label, 0, 43);
      ctx.restore();
    });
  }

  function draw() {
    if (background.complete && background.naturalWidth > 0) ctx.drawImage(background, 0, 0, width, height);
    else {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#43354a");
      gradient.addColorStop(1, "#17141d");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
    drawRoomDecor();
    ctx.fillStyle = "#f3e7d4";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "left";
    ctx.fillText(rooms[roomIndex].name.toUpperCase(), 24, 34);
    drawHotspots();
    if (gameWon) {
      ctx.fillStyle = "#100d17dd";
      ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.fillStyle = "#edcf82";
      ctx.font = "900 44px Arial";
      ctx.fillText("MISTERIO RESUELTO", width / 2, 235);
      ctx.fillStyle = "#f3eaf5";
      ctx.font = "20px Arial";
      ctx.fillText("Escapaste de la mansión con la verdad.", width / 2, 278);
    }
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
    previousTime = time;
    animationTime += delta;
    draw();
    requestAnimationFrame(frame);
  }

  canvas.addEventListener("pointerdown", event => {
    if (gameWon) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * width / rect.width;
    const y = (event.clientY - rect.top) * height / rect.height;
    const hotspot = rooms[roomIndex].objects.find(object => Math.hypot(x - object.x, y - object.y) < 58);
    if (hotspot) investigate(hotspot);
    else setMessage("No encuentras nada en ese punto. Prueba con uno de los objetos brillantes.");
  });
  previousButton.addEventListener("click", () => changeRoom(-1));
  nextButton.addEventListener("click", () => changeRoom(1));
  submitButton.addEventListener("click", submitCode);
  codeInput.addEventListener("keydown", event => {
    if (event.key === "Enter") submitCode();
  });

  updateHud();
  requestAnimationFrame(frame);
})();
