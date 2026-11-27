
import * as THREE from "three";

(() => {
    const root = document.getElementById("juego-activo")
        || document.getElementById("game-container");

    if (!root || root.dataset.aventuraIniciada === "true") return;
    root.dataset.aventuraIniciada = "true";

    const params = new URLSearchParams(location.search);
    const nivel = Math.min(10, Math.max(1, parseInt(params.get("nivel")) || 1));

    const niveles = [
        ["Pradera cristalina", 3, 0, 0],
        ["Ruinas antiguas", 4, 1, 0],
        ["Bosque luminoso", 4, 1, 1],
        ["Cueva de cristales", 5, 2, 1],
        ["Puentes suspendidos", 5, 2, 2],
        ["Templo perdido", 6, 3, 2],
        ["Islas flotantes", 6, 3, 3],
        ["Fortaleza oscura", 7, 4, 3],
        ["Reino fracturado", 8, 4, 4],
        ["Núcleo del reino", 10, 5, 5]
    ];

    const [nombreNivel, totalCristales, dificultad, peligros] =
        niveles[nivel - 1];

    const estilo = document.createElement("style");
    estilo.textContent = `
      .ap3d{position:relative;width:100%;height:570px;overflow:hidden;
        border-radius:18px;background:#071329;color:white;font-family:Arial,sans-serif}
      .ap3d canvas{display:block;width:100%;height:100%}
      .ap3d-hud{position:absolute;z-index:2;top:12px;left:12px;right:12px;
        display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;pointer-events:none}
      .ap3d-badge{background:#071329dc;border:1px solid #52eaff66;
        border-radius:11px;padding:10px 12px;font-size:13px;font-weight:bold}
      .ap3d-hint{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);
        background:#071329df;padding:10px;border-radius:10px;font-size:12px;
        text-align:center;width:max-content;max-width:90%}
      .ap3d-overlay{position:absolute;inset:0;z-index:5;background:#020718d9;
        display:flex;align-items:center;justify-content:center;padding:18px}
      .ap3d-panel{max-width:420px;text-align:center;background:#111d37;
        border:1px solid #52eaff88;border-radius:20px;padding:28px}
      .ap3d-panel h2{color:#68f1ff}
      .ap3d-panel p{line-height:1.6;color:#d9e6ff}
      .ap3d-btn{background:linear-gradient(90deg,#00c6d9,#496dff);color:white;
        border:0;border-radius:10px;padding:12px 17px;font-weight:bold;
        cursor:pointer;margin:5px}
      .ap3d-secondary{background:#273451}
      @media(max-width:600px){.ap3d{height:500px}.ap3d-badge{font-size:11px;padding:8px}}
    `;
    document.head.appendChild(estilo);

    root.innerHTML = `
      <div class="ap3d">
        <div class="ap3d-hud">
          <div class="ap3d-badge">
            🌍 NIVEL ${nivel}/10<br>${nombreNivel}
          </div>
          <div class="ap3d-badge">
            💎 <span class="ap3d-count">0</span>/${totalCristales}
          </div>
          <div class="ap3d-badge">
            ❤️ <span class="ap3d-lives">3</span>
          </div>
        </div>
        <div class="ap3d-hint">
          WASD / Flechas: moverte · ESPACIO: saltar
        </div>
      </div>
    `;

    const game = root.querySelector(".ap3d");
    const countText = root.querySelector(".ap3d-count");
    const livesText = root.querySelector(".ap3d-lives");

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
        nivel >= 8 ? 0x100e2c : nivel >= 4 ? 0x10243d : 0x8bd6ee
    );
    scene.fog = new THREE.Fog(scene.background, 35, 100);

    const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 150);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    game.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xc9efff, 0x26334a, 2));

    const sun = new THREE.DirectionalLight(0xffffff, 2.3);
    sun.position.set(-8, 18, 8);
    sun.castShadow = true;
    scene.add(sun);

    const material = (color, extra = {}) =>
        new THREE.MeshStandardMaterial({ color, ...extra });

    const grass = material(nivel >= 8 ? 0x45456d :
        nivel >= 4 ? 0x287b79 : 0x3aaf79);
    const rock = material(0x34445c);
    const blue = material(0x36dfff, { metalness: 0.2, roughness: 0.3 });
    const crystalMat = material(0x4afaff, {
        emissive: 0x00aacc, emissiveIntensity: 1.8, metalness: 0.2
    });
    const hazardMat = material(0xff426b, {
        emissive: 0xc00035, emissiveIntensity: 1.2
    });
    const portalMat = material(0x63ffca, {
        emissive: 0x12d99b, emissiveIntensity: 2
    });

    const player = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.34, 0.55, 4, 8), blue
    );
    body.position.y = 0.7;
    body.castShadow = true;
    player.add(body);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 16, 12),
        material(0xffd7ad)
    );
    head.position.y = 1.3;
    player.add(head);
    scene.add(player);

    // Crear camino de plataformas.
    const plataformas = [];
    const grupo = new THREE.Group();
    scene.add(grupo);

    const cantidad = 6 + nivel;
    const inicioZ = 0;
    const finalZ = -7 * cantidad;

    for (let i = 0; i <= cantidad; i++) {
        const extremo = i === 0 || i === cantidad;
        const ancho = extremo ? 7 : Math.max(2.5, 4.8 - nivel * 0.18);
        const profundidad = extremo ? 7 : Math.max(3, 6.3 - nivel * 0.2);
        const x = extremo ? 0 : Math.sin(i * 1.7 + nivel) * (0.4 + nivel * 0.1);
        const z = inicioZ - i * 7;
        const y = extremo ? 0 : Math.sin(i * 1.4 + nivel) * 0.35 +
            Math.min(1.3, nivel * 0.08 + i * 0.04);

        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(ancho, 0.65, profundidad),
            [grass, rock, rock]
        );
        mesh.position.set(x, y - 0.325, z);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        grupo.add(mesh);

        plataformas.push({
            x, y: y - 0.005, z, ancho, profundidad
        });
    }

    player.position.set(0, 0.03, 0);

    // Cristales distribuidos por el recorrido.
    const cristales = [];

    for (let i = 0; i < totalCristales; i++) {
        const indice = Math.min(
            plataformas.length - 1,
            1 + Math.floor(i * (plataformas.length - 2) /
                Math.max(1, totalCristales - 1))
        );

        const p = plataformas[indice];
        const cristal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.42),
            crystalMat
        );

        cristal.position.set(
            p.x + (i % 2 ? 0.7 : -0.7),
            p.y + 1.1,
            p.z
        );
        cristal.castShadow = true;
        scene.add(cristal);

        cristales.push({ mesh: cristal, recogido: false });
    }

    // Portal de salida.
    const ultimo = plataformas[plataformas.length - 1];
    const portal = new THREE.Group();

    const aro = new THREE.Mesh(
        new THREE.TorusGeometry(1.05, 0.15, 12, 32),
        portalMat
    );
    aro.position.y = 1.4;
    portal.add(aro);

    const centro = new THREE.Mesh(
        new THREE.CircleGeometry(0.9, 32),
        new THREE.MeshBasicMaterial({
            color: 0x183e70,
            transparent: true,
            opacity: 0.75,
            side: THREE.DoubleSide
        })
    );
    centro.position.set(0, 1.4, -0.05);
    portal.add(centro);
    portal.position.set(ultimo.x, ultimo.y, ultimo.z);
    scene.add(portal);

    // Esferas guardianas que se mueven en niveles avanzados.
    const enemigos = [];

    for (let i = 0; i < peligros; i++) {
        const p = plataformas[
            Math.min(plataformas.length - 2, 2 + i * 2)
        ];

        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.5, 18, 14),
            hazardMat
        );
        mesh.position.set(p.x, p.y + 0.9, p.z);
        scene.add(mesh);

        enemigos.push({
            mesh,
            x: mesh.position.x,
            fase: i * 2
        });
    }

    let vidas = 3;
    let recogidos = 0;
    let velocidadY = 0;
    let enSuelo = true;
    let terminado = false;
    let toastBloqueado = false;
    const teclas = new Set();

    function teclaAbajo(e) {
        const k = e.key.toLowerCase();

        if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
            e.preventDefault();
        }

        teclas.add(k);

        if (
            (k === " " || k === "arrowup" || k === "w") &&
            enSuelo && !terminado
        ) {
            velocidadY = 8;
            enSuelo = false;
        }
    }

    function teclaArriba(e) {
        teclas.delete(e.key.toLowerCase());
    }

    window.addEventListener("keydown", teclaAbajo, { passive: false });
    window.addEventListener("keyup", teclaArriba);

    function redimensionar() {
        const w = game.clientWidth;
        const h = game.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    window.addEventListener("resize", redimensionar);
    redimensionar();

    function mensaje(texto) {
        let el = game.querySelector(".ap3d-toast");

        if (!el) {
            el = document.createElement("div");
            el.className = "ap3d-badge ap3d-toast";
            el.style.cssText =
                "position:absolute;z-index:3;top:85px;left:50%;transform:translateX(-50%);text-align:center";
            game.appendChild(el);
        }

        el.textContent = texto;
    }

    function overlay(titulo, texto, botones) {
        if (terminado) return;
        terminado = true;

        const capa = document.createElement("div");
        capa.className = "ap3d-overlay";
        capa.innerHTML = `
          <div class="ap3d-panel">
            <h2>${titulo}</h2>
            <p>${texto}</p>
            ${botones.map((b, i) => `
              <button class="ap3d-btn ${i ? "ap3d-secondary" : ""}"
                data-b="${i}">${b.texto}</button>
            `).join("")}
          </div>
        `;

        game.appendChild(capa);

        botones.forEach((b, i) => {
            capa.querySelector(`[data-b="${i}"]`).onclick = b.accion;
        });
    }

    function ganar() {
        if (nivel === 10) {
            overlay(
                "¡Reino restaurado!",
                "Has recuperado los cristales y completado los diez niveles.",
                [
                    { texto: "Volver a GameMind", accion: () => location.href = "home.html" },
                    { texto: "Jugar otra vez", accion: () => location.href = "juego.html?id=aventura-perdida&nivel=1" }
                ]
            );
        } else {
            overlay(
                `¡Nivel ${nivel} completado!`,
                `Has superado ${nombreNivel}. El siguiente escenario será más difícil.`,
                [
                    { texto: "Siguiente nivel →", accion: () => location.href = `juego.html?id=aventura-perdida&nivel=${nivel + 1}` },
                    { texto: "Salir", accion: () => location.href = "home.html" }
                ]
            );
        }
    }

    function perderVida(razon) {
        if (terminado) return;

        vidas--;
        livesText.textContent = "❤️".repeat(vidas) + "🖤".repeat(3 - vidas);

        if (vidas <= 0) {
            overlay(
                "¡Has perdido!",
                `${razon} No has completado el nivel. Inténtalo de nuevo.`,
                [
                    { texto: "Reintentar", accion: () => location.href = `juego.html?id=aventura-perdida&nivel=${nivel}` },
                    { texto: "Salir al inicio", accion: () => location.href = "home.html" }
                ]
            );
            return;
        }

        player.position.set(0, 0.03, 0);
        velocidadY = 0;
        enSuelo = true;
        teclas.clear();
        mensaje(`${razon} Te quedan ${vidas} vidas.`);
    }

    function actualizar(dt, tiempo) {
        if (terminado) return;

        const adelante =
            (teclas.has("w") || teclas.has("arrowup") ? 1 : 0) -
            (teclas.has("s") || teclas.has("arrowdown") ? 1 : 0);

        const lateral =
            (teclas.has("d") || teclas.has("arrowright") ? 1 : 0) -
            (teclas.has("a") || teclas.has("arrowleft") ? 1 : 0);

        const velocidad = 5.8 + nivel * 0.08;

        player.position.z -= adelante * velocidad * dt;
        player.position.x += lateral * velocidad * dt;
        player.position.x = THREE.MathUtils.clamp(player.position.x, -5, 5);

        if (adelante || lateral) {
            player.rotation.y = Math.atan2(lateral, adelante || 0.001);
        }

        const anteriorY = player.position.y;
        velocidadY -= 19 * dt;
        player.position.y += velocidadY * dt;
        enSuelo = false;

        for (const p of plataformas) {
            const sobreX = Math.abs(player.position.x - p.x) < p.ancho / 2 + 0.25;
            const sobreZ = Math.abs(player.position.z - p.z) < p.profundidad / 2 + 0.25;

            if (
                sobreX && sobreZ && velocidadY <= 0 &&
                anteriorY >= p.y - 0.05 && player.position.y <= p.y + 0.1
            ) {
                player.position.y = p.y;
                velocidadY = 0;
                enSuelo = true;
            }
        }

        if (player.position.y < -6) {
            perderVida("Caíste al vacío.");
            return;
        }

        for (const c of cristales) {
            if (c.recogido) continue;

            c.mesh.rotation.y += dt * 1.8;
            c.mesh.position.y += Math.sin(tiempo * 0.003 + c.mesh.position.z) * 0.002;

            if (player.position.distanceTo(c.mesh.position) < 1.15) {
                c.recogido = true;
                c.mesh.visible = false;
                recogidos++;
                countText.textContent = recogidos;
                mensaje("💎 ¡Cristal recogido!");
            }
        }

        for (const e of enemigos) {
            e.mesh.position.x = e.x + Math.sin(tiempo * 0.002 + e.fase) * (0.8 + nivel * 0.06);
            e.mesh.rotation.x += dt;
            e.mesh.rotation.y += dt * 1.4;

            if (player.position.distanceTo(e.mesh.position) < 0.95) {
                perderVida("Te alcanzó una esfera guardiana.");
                return;
            }
        }

        aro.rotation.z = Math.sin(tiempo * 0.002) * 0.08;
        portal.scale.setScalar(1 + Math.sin(tiempo * 0.003) * 0.025);

        const cerca =
            Math.abs(player.position.x - portal.position.x) < 1.5 &&
            Math.abs(player.position.z - portal.position.z) < 1.7;

        if (cerca) {
            if (recogidos >= totalCristales) {
                ganar();
                return;
            }

            if (!toastBloqueado) {
                toastBloqueado = true;
                mensaje(`El portal necesita ${totalCristales - recogidos} cristal(es) más.`);
                setTimeout(() => toastBloqueado = false, 1800);
            }
        }

        camera.position.lerp(
            new THREE.Vector3(
                player.position.x,
                player.position.y + 5,
                player.position.z + 8
            ),
            0.09
        );

        camera.lookAt(
            player.position.x,
            player.position.y + 0.7,
            player.position.z - 3
        );
    }

    let relojAnterior = 0;
    let rafId;

    function animar(tiempo) {
        if (terminado) return;

        const dt = Math.min(
            (tiempo - (relojAnterior || tiempo)) / 1000,
            0.035
        );
        relojAnterior = tiempo;

        actualizar(dt, tiempo);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animar);
    }

    const observador = new MutationObserver(() => {
        if (!document.body.contains(game)) {
            cancelAnimationFrame(rafId);
            window.removeEventListener("keydown", teclaAbajo);
            window.removeEventListener("keyup", teclaArriba);
            window.removeEventListener("resize", redimensionar);
            renderer.dispose();
            observador.disconnect();
            delete root.dataset.aventuraIniciada;
        }
    });

    observador.observe(document.body, { childList: true, subtree: true });
    rafId = requestAnimationFrame(animar);
})();
