import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/* =========================================================
   GAMEMIND - EXPLORADOR 3D
   SISTEMA DE 10 NIVELES
========================================================= */

const contenedor = document.getElementById("game-container");

if (!contenedor) {
    console.error("No existe #game-container");
    throw new Error("No existe #game-container");
}

contenedor.innerHTML = "";


/* =========================================================
   PARÁMETROS DE LA URL
========================================================= */

const parametrosURL =
    new URLSearchParams(window.location.search);

let nivelActual =
    parseInt(parametrosURL.get("nivel")) || 1;

nivelActual =
    THREE.MathUtils.clamp(
        nivelActual,
        1,
        10
    );


/* =========================================================
   CONFIGURACIÓN DE LOS 10 NIVELES
========================================================= */

const niveles = [

    {
        numero: 1,
        nombre: "Valle Perdido",
        dificultad: "Fácil",
        dificultadIcono: "🟢",

        cristales: 5,
        enemigos: 0,

        velocidadJugador: 0.12,
        velocidadEnemigo: 0,

        puntosCristal: 100,
        xpCristal: 50,
        xpNivel: 250,

        cielo: 0x8fb7d9,
        suelo: 0x385b35,
        niebla: 0x8fb7d9,

        objetivo:
            "Encuentra los 5 cristales y llega al portal."
    },

    {
        numero: 2,
        nombre: "Bosque Misterioso",
        dificultad: "Fácil +",
        dificultadIcono: "🟢",

        cristales: 5,
        enemigos: 1,

        velocidadJugador: 0.12,
        velocidadEnemigo: 0.025,

        puntosCristal: 110,
        xpCristal: 55,
        xpNivel: 300,

        cielo: 0x38533d,
        suelo: 0x203b27,
        niebla: 0x38533d,

        objetivo:
            "Encuentra los cristales y evita al guardián del bosque."
    },

    {
        numero: 3,
        nombre: "Montañas",
        dificultad: "Normal",
        dificultadIcono: "🟡",

        cristales: 6,
        enemigos: 2,

        velocidadJugador: 0.115,
        velocidadEnemigo: 0.03,

        puntosCristal: 120,
        xpCristal: 60,
        xpNivel: 350,

        cielo: 0x9aa5ad,
        suelo: 0x59635e,
        niebla: 0x8b969d,

        objetivo:
            "Atraviesa las montañas y consigue 6 cristales."
    },

    {
        numero: 4,
        nombre: "Ruinas Antiguas",
        dificultad: "Normal +",
        dificultadIcono: "🟡",

        cristales: 6,
        enemigos: 3,

        velocidadJugador: 0.11,
        velocidadEnemigo: 0.035,

        puntosCristal: 130,
        xpCristal: 65,
        xpNivel: 400,

        cielo: 0x8d7964,
        suelo: 0x6b5948,
        niebla: 0x8d7964,

        objetivo:
            "Explora las ruinas y encuentra los 6 cristales."
    },

    {
        numero: 5,
        nombre: "Desierto Perdido",
        dificultad: "Difícil",
        dificultadIcono: "🟠",

        cristales: 7,
        enemigos: 4,

        velocidadJugador: 0.108,
        velocidadEnemigo: 0.04,

        puntosCristal: 140,
        xpCristal: 70,
        xpNivel: 450,

        cielo: 0xd5ad6d,
        suelo: 0xb9894f,
        niebla: 0xd5ad6d,

        objetivo:
            "Cruza el desierto y sobrevive a los guardianes."
    },

    {
        numero: 6,
        nombre: "Volcán",
        dificultad: "Difícil +",
        dificultadIcono: "🟠",

        cristales: 7,
        enemigos: 5,

        velocidadJugador: 0.105,
        velocidadEnemigo: 0.045,

        puntosCristal: 150,
        xpCristal: 75,
        xpNivel: 500,

        cielo: 0x5a2520,
        suelo: 0x321614,
        niebla: 0x4a211e,

        objetivo:
            "Sobrevive al territorio volcánico."
    },

    {
        numero: 7,
        nombre: "Islas Perdidas",
        dificultad: "Muy difícil",
        dificultadIcono: "🔴",

        cristales: 8,
        enemigos: 6,

        velocidadJugador: 0.102,
        velocidadEnemigo: 0.05,

        puntosCristal: 160,
        xpCristal: 80,
        xpNivel: 600,

        cielo: 0x55a9c4,
        suelo: 0x31784e,
        niebla: 0x55a9c4,

        objetivo:
            "Recorre las islas y encuentra los 8 cristales."
    },

    {
        numero: 8,
        nombre: "Reino Helado",
        dificultad: "Extremo",
        dificultadIcono: "🔴",

        cristales: 8,
        enemigos: 7,

        velocidadJugador: 0.10,
        velocidadEnemigo: 0.055,

        puntosCristal: 175,
        xpCristal: 85,
        xpNivel: 700,

        cielo: 0xb8d7e8,
        suelo: 0x8db1c2,
        niebla: 0xb8d7e8,

        objetivo:
            "Atraviesa el hielo y evita a los guardianes."
    },

    {
        numero: 9,
        nombre: "Castillo Oscuro",
        dificultad: "Experto",
        dificultadIcono: "🟣",

        cristales: 9,
        enemigos: 8,

        velocidadJugador: 0.098,
        velocidadEnemigo: 0.06,

        puntosCristal: 190,
        xpCristal: 95,
        xpNivel: 800,

        cielo: 0x211b2d,
        suelo: 0x15121d,
        niebla: 0x211b2d,

        objetivo:
            "Encuentra los 9 cristales dentro del territorio oscuro."
    },

    {
        numero: 10,
        nombre: "Mundo Perdido",
        dificultad: "Pesadilla",
        dificultadIcono: "☠️",

        cristales: 10,
        enemigos: 10,

        velocidadJugador: 0.095,
        velocidadEnemigo: 0.065,

        puntosCristal: 250,
        xpCristal: 120,
        xpNivel: 1500,

        cielo: 0x302d50,
        suelo: 0x1e3a30,
        niebla: 0x302d50,

        objetivo:
            "Completa la última aventura y conquista el Mundo Perdido."
    }

];

const nivel =
    niveles[nivelActual - 1];


/* =========================================================
   HTML DEL JUEGO
========================================================= */

const juego =
    document.createElement("div");

juego.className =
    "explorador-3d";

juego.innerHTML = `

    <canvas id="escena-3d"></canvas>


    <!-- HUD -->
    <div class="hud-3d">

        <div class="hud-superior">

            <div class="hud-titulo">
                🧭 EXPLORADOR
            </div>

            <button
                id="btn-salir-juego"
                class="btn-salir-juego"
                type="button"
            >
                🚪 Salir
            </button>

        </div>


        <div class="hud-nivel">

            NIVEL ${nivel.numero}
            · ${nivel.nombre.toUpperCase()}

        </div>


        <div class="hud-dificultad">

            ${nivel.dificultadIcono}
            Dificultad:
            <strong>
                ${nivel.dificultad}
            </strong>

        </div>


        <div class="hud-info">

            <span>
                ⭐ Puntos:
                <strong id="puntos-3d">
                    0
                </strong>
            </span>

            <span>
                💎 Cristales:
                <strong id="cristales-3d">
                    0
                </strong>/${nivel.cristales}
            </span>

            <span>
                ❤️ Vidas:
                <strong id="vidas-3d">
                    3
                </strong>
            </span>

            <span>
                🏆 XP:
                <strong id="xp-3d">
                    0
                </strong>
            </span>

        </div>

    </div>


    <!-- OBJETIVO -->
    <div class="objetivo-3d">

        <strong>
            🎯 OBJETIVO
        </strong>

        <span id="objetivo-texto">
            ${nivel.objetivo}
        </span>

    </div>


    <!-- CONTROLES -->
    <div class="controles-3d">

        <div>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd>
        </div>

        <span>
            Mover personaje
        </span>

    </div>


    <!-- CARGANDO -->
    <div
        id="cargando-3d"
        class="cargando-3d"
    >

        <div class="loader-3d"></div>

        <strong>
            Preparando el mundo...
        </strong>

        <span>
            Nivel ${nivelActual} · ${nivel.nombre}
        </span>

    </div>


    <!-- VICTORIA -->
    <div
        id="victoria-3d"
        class="victoria-3d"
    >

        <div class="victoria-panel">

            <div class="victoria-icono">
                🏆
            </div>

            <h2>
                ¡NIVEL COMPLETADO!
            </h2>

            <p>
                Has superado:
                <strong>
                    ${nivel.nombre}
                </strong>
            </p>

            <div class="recompensas">

                <span>
                    ⭐ +${nivel.xpNivel * 2}
                    puntos
                </span>

                <span>
                    🏆 +${nivel.xpNivel}
                    XP
                </span>

            </div>

            <button
                id="btn-siguiente-nivel"
                type="button"
            >
                ➜ Siguiente nivel
            </button>

        </div>

    </div>


    <!-- DERROTA -->
    <div
        id="derrota-3d"
        class="victoria-3d"
    >

        <div class="victoria-panel">

            <div class="victoria-icono">
                💀
            </div>

            <h2>
                ¡HAS PERDIDO!
            </h2>

            <p>
                Te quedaste sin vidas.
            </p>

            <div class="recompensas">

                <span>
                    Nivel ${nivelActual}
                </span>

                <span>
                    ${nivel.dificultadIcono}
                    ${nivel.dificultad}
                </span>

            </div>

            <button
                id="btn-reintentar-nivel"
                type="button"
            >
                🔄 Reintentar nivel
            </button>

            <button
                id="btn-salir-derrota"
                type="button"
                class="btn-secundario-juego"
            >
                🚪 Salir al menú
            </button>

        </div>

    </div>


    <!-- CONFIRMACIÓN DE SALIDA -->
    <div
        id="confirmar-salida-3d"
        class="victoria-3d"
    >

        <div class="victoria-panel">

            <div class="victoria-icono">
                🚪
            </div>

            <h2>
                ¿SALIR DEL JUEGO?
            </h2>

            <p>
                Tu progreso de este nivel
                no se guardará.
            </p>

            <div class="botones-salida">

                <button
                    id="btn-confirmar-salida"
                    type="button"
                >
                    🚪 Sí, salir
                </button>

                <button
                    id="btn-cancelar-salida"
                    type="button"
                    class="btn-secundario-juego"
                >
                    ❌ Continuar jugando
                </button>

            </div>

        </div>

    </div>

`;

contenedor.appendChild(juego);


/* =========================================================
   CANVAS Y THREE.JS
========================================================= */

const canvas =
    document.getElementById(
        "escena-3d"
    );

const escena =
    new THREE.Scene();

escena.background =
    new THREE.Color(
        nivel.cielo
    );

escena.fog =
    new THREE.Fog(
        nivel.niebla,
        35,
        110
    );


const camara =
    new THREE.PerspectiveCamera(
        60,
        1,
        0.1,
        500
    );

camara.position.set(
    0,
    7,
    12
);


const renderer =
    new THREE.WebGLRenderer({

        canvas,

        antialias: true,

        powerPreference:
            "high-performance"

    });


renderer.setPixelRatio(
    Math.min(
        window.devicePixelRatio,
        2
    )
);

renderer.shadowMap.enabled =
    true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;


/* =========================================================
   LUCES
========================================================= */

const luzAmbiente =
    new THREE.HemisphereLight(
        0xffffff,
        0x42604b,
        2
    );

escena.add(
    luzAmbiente
);


const sol =
    new THREE.DirectionalLight(
        0xffffff,
        3
    );

sol.position.set(
    30,
    45,
    20
);

sol.castShadow =
    true;

sol.shadow.mapSize.width =
    2048;

sol.shadow.mapSize.height =
    2048;

sol.shadow.camera.left =
    -70;

sol.shadow.camera.right =
    70;

sol.shadow.camera.top =
    70;

sol.shadow.camera.bottom =
    -70;

escena.add(
    sol
);


/* =========================================================
   TERRENO
========================================================= */

const terrenoGeo =
    new THREE.PlaneGeometry(
        150,
        150,
        40,
        40
    );

const terrenoMat =
    new THREE.MeshStandardMaterial({

        color: nivel.suelo,

        roughness: 1,

        metalness: 0

    });

const terreno =
    new THREE.Mesh(
        terrenoGeo,
        terrenoMat
    );

terreno.rotation.x =
    -Math.PI / 2;

terreno.receiveShadow =
    true;

escena.add(
    terreno
);


/* =========================================================
   CAMINO
========================================================= */

const caminoGeo =
    new THREE.PlaneGeometry(
        12,
        150
    );

const caminoMat =
    new THREE.MeshStandardMaterial({

        color:
            nivelActual >= 5
                ? 0x756044
                : 0x8b7656,

        roughness: 1

    });

const camino =
    new THREE.Mesh(
        caminoGeo,
        caminoMat
    );

camino.rotation.x =
    -Math.PI / 2;

camino.position.y =
    0.015;

camino.receiveShadow =
    true;

escena.add(
    camino
);


/* =========================================================
   LOADER
========================================================= */

const loader =
    new GLTFLoader();


const URL_MODELOS =
    "https://cdn.jsdelivr.net/gh/syuhei176/ai-game-assets@v1/models/";


const URL_PERSONAJE =
    "https://cdn.jsdelivr.net/gh/MisterYI/deevid-mixamo-assets@main/char/Y_Bot.glb";


/* =========================================================
   VARIABLES
========================================================= */

let jugador = null;

let mixer = null;

let puntos = 0;

let cristalesEncontrados = 0;

let vidas = 3;

let xp = 0;

let juegoTerminado = false;

let tiempo = 0;

let tiempoInvulnerable = 0;

let enemigos = [];

let cristales = [];


/* =========================================================
   POSICIÓN INICIAL
========================================================= */

const posicionInicio =
    new THREE.Vector3(
        0,
        0,
        30
    );


/* =========================================================
   TECLAS
========================================================= */

const teclas = {

    w: false,
    a: false,
    s: false,
    d: false,

    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false

};


window.addEventListener(
    "keydown",
    e => {

        const tecla =
            e.key.length === 1
                ? e.key.toLowerCase()
                : e.key;


        if (
            tecla in teclas
        ) {

            teclas[tecla] =
                true;

            e.preventDefault();

        }

    }
);


window.addEventListener(
    "keyup",
    e => {

        const tecla =
            e.key.length === 1
                ? e.key.toLowerCase()
                : e.key;


        if (
            tecla in teclas
        ) {

            teclas[tecla] =
                false;

        }

    }
);


/* =========================================================
   ÁRBOLES
========================================================= */

function cargarArbol(
    x,
    z,
    escala = 1
) {

    const url =
        URL_MODELOS +
        "environment/tree_pine.glb";


    loader.load(

        url,

        gltf => {

            const arbol =
                gltf.scene;

            arbol.position.set(
                x,
                0,
                z
            );

            arbol.scale.setScalar(
                escala
            );


            arbol.traverse(
                objeto => {

                    if (
                        objeto.isMesh
                    ) {

                        objeto.castShadow =
                            true;

                        objeto.receiveShadow =
                            true;

                    }

                }
            );


            escena.add(
                arbol
            );

        },

        undefined,

        error => {

            crearArbolFallback(
                x,
                z,
                escala
            );

        }

    );

}


function crearArbolFallback(
    x,
    z,
    escala
) {

    const grupo =
        new THREE.Group();


    const tronco =
        new THREE.Mesh(

            new THREE.CylinderGeometry(
                0.35,
                0.5,
                3,
                8
            ),

            new THREE.MeshStandardMaterial({
                color: 0x5c3a22
            })

        );


    tronco.position.y =
        1.5;


    const copa =
        new THREE.Mesh(

            new THREE.ConeGeometry(
                2.2,
                5,
                8
            ),

            new THREE.MeshStandardMaterial({
                color: 0x1d572c
            })

        );


    copa.position.y =
        5;


    tronco.castShadow =
        true;

    copa.castShadow =
        true;


    grupo.add(
        tronco
    );

    grupo.add(
        copa
    );


    grupo.position.set(
        x,
        0,
        z
    );


    grupo.scale.setScalar(
        escala
    );


    escena.add(
        grupo
    );

}


/* =========================================================
   GENERAR ÁRBOLES SEGÚN NIVEL
========================================================= */

const cantidadArboles =
    10 + nivelActual * 2;


for (
    let i = 0;
    i < cantidadArboles;
    i++
) {

    let x =
        (Math.random() - 0.5) *
        70;

    let z =
        (Math.random() - 0.5) *
        80;


    /*
     * Evitar colocar árboles
     * directamente en el camino.
     */

    if (
        Math.abs(x) < 8
    ) {

        x +=
            x < 0
                ? -12
                : 12;

    }


    cargarArbol(
        x,
        z,
        1 +
        Math.random() * 0.6
    );

}


/* =========================================================
   ROCAS
========================================================= */

function cargarRoca(
    x,
    z,
    escala = 1
) {

    const url =
        URL_MODELOS +
        "environment/rock_large.glb";


    loader.load(

        url,

        gltf => {

            const roca =
                gltf.scene;

            roca.position.set(
                x,
                0,
                z
            );

            roca.scale.setScalar(
                escala
            );

            roca.rotation.y =
                Math.random() *
                Math.PI;


            roca.traverse(
                objeto => {

                    if (
                        objeto.isMesh
                    ) {

                        objeto.castShadow =
                            true;

                        objeto.receiveShadow =
                            true;

                    }

                }
            );


            escena.add(
                roca
            );

        },

        undefined,

        error => {

            console.warn(
                "No se pudo cargar roca."
            );

        }

    );

}


const cantidadRocas =
    5 + nivelActual;


for (
    let i = 0;
    i < cantidadRocas;
    i++
) {

    cargarRoca(

        (Math.random() - 0.5) *
            70,

        (Math.random() - 0.5) *
            80,

        0.7 +
        Math.random() * 0.8

    );

}


/* =========================================================
   CRISTALES
========================================================= */

const posicionesBase = [

    [-7, -18],
    [8, -12],
    [-12, 4],
    [12, 10],
    [0, 25],
    [-20, -5],
    [20, 5],
    [-18, 20],
    [18, 25],
    [0, -30]

];


function crearCristal(
    x,
    z
) {

    const grupo =
        new THREE.Group();


    const geometria =
        new THREE.OctahedronGeometry(
            0.75,
            0
        );


    const material =
        new THREE.MeshStandardMaterial({

            color:
                nivelActual >= 6
                    ? 0xff5533
                    : 0x53e7ff,

            emissive:
                nivelActual >= 6
                    ? 0x8c1600
                    : 0x007c9e,

            emissiveIntensity:
                2,

            metalness:
                0.3,

            roughness:
                0.2

        });


    const cristal =
        new THREE.Mesh(
            geometria,
            material
        );


    cristal.castShadow =
        true;


    grupo.add(
        cristal
    );


    const luz =
        new THREE.PointLight(

            nivelActual >= 6
                ? 0xff4422
                : 0x38ddff,

            5,
            8

        );


    grupo.add(
        luz
    );


    grupo.position.set(
        x,
        1.5,
        z
    );


    escena.add(
        grupo
    );


    cristales.push({

        objeto:
            grupo,

        recogido:
            false

    });

}


for (
    let i = 0;
    i < nivel.cristales;
    i++
) {

    const posicion =
        posicionesBase[i];

    crearCristal(
        posicion[0],
        posicion[1]
    );

}


/* =========================================================
   PORTAL
========================================================= */

const portal =
    new THREE.Group();


const portalMaterial =
    new THREE.MeshStandardMaterial({

        color: 0x9b4dff,

        emissive: 0x4b00ff,

        emissiveIntensity: 3,

        metalness: 0.5,

        roughness: 0.2

    });


const portalGeo =
    new THREE.TorusGeometry(
        3,
        0.35,
        16,
        48
    );


const portalAnillo =
    new THREE.Mesh(
        portalGeo,
        portalMaterial
    );


portalAnillo.rotation.y =
    Math.PI / 2;


portal.add(
    portalAnillo
);


const portalLuz =
    new THREE.PointLight(
        0x9b4dff,
        15,
        18
    );


portal.add(
    portalLuz
);


portal.position.set(
    0,
    3,
    -35
);


escena.add(
    portal
);


/* =========================================================
   ENEMIGOS
========================================================= */

function crearEnemigo(
    x,
    z
) {

    const enemigo =
        new THREE.Group();


    const cuerpo =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                1.1,
                16,
                16
            ),

            new THREE.MeshStandardMaterial({

                color:
                    0x8d163f,

                emissive:
                    0x450018,

                emissiveIntensity:
                    1.5

            })

        );


    cuerpo.position.y =
        1.1;


    cuerpo.castShadow =
        true;


    const ojo =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                0.25,
                12,
                12
            ),

            new THREE.MeshStandardMaterial({

                color:
                    0xffffff,

                emissive:
                    0xff0000,

                emissiveIntensity:
                    3

            })

        );


    ojo.position.set(
        0,
        1.35,
        0.95
    );


    enemigo.add(
        cuerpo
    );

    enemigo.add(
        ojo
    );


    enemigo.position.set(
        x,
        0,
        z
    );


    escena.add(
        enemigo
    );


    enemigos.push({

        objeto:
            enemigo,

        velocidad:
            nivel.velocidadEnemigo,

        direccion:
            Math.random() * Math.PI * 2

    });

}


/* =========================================================
   CREAR ENEMIGOS SEGÚN DIFICULTAD
========================================================= */

for (
    let i = 0;
    i < nivel.enemigos;
    i++
) {

    const x =
        (Math.random() - 0.5) *
        55;

    const z =
        (Math.random() - 0.5) *
        65;

    crearEnemigo(
        x,
        z
    );

}


/* =========================================================
   CARGAR PERSONAJE
========================================================= */

function cargarJugador() {

    loader.load(

        URL_PERSONAJE,

        gltf => {

            jugador =
                gltf.scene;


            jugador.position.copy(
                posicionInicio
            );


            jugador.scale.setScalar(
                0.9
            );


            jugador.traverse(
                objeto => {

                    if (
                        objeto.isMesh
                    ) {

                        objeto.castShadow =
                            true;

                        objeto.receiveShadow =
                            true;

                    }

                }
            );


            escena.add(
                jugador
            );


            if (
                gltf.animations &&
                gltf.animations.length > 0
            ) {

                mixer =
                    new THREE.AnimationMixer(
                        jugador
                    );


                const accion =
                    mixer.clipAction(
                        gltf.animations[0]
                    );


                accion.play();

            }


            ocultarCarga();

        },

        undefined,

        error => {

            console.warn(
                "No se pudo cargar personaje externo."
            );


            crearJugadorFallback();

            ocultarCarga();

        }

    );

}


/* =========================================================
   PERSONAJE DE RESPALDO
========================================================= */

function crearJugadorFallback() {

    jugador =
        new THREE.Group();


    const cuerpo =
        new THREE.Mesh(

            new THREE.CapsuleGeometry(
                0.55,
                1.3,
                8,
                16
            ),

            new THREE.MeshStandardMaterial({

                color:
                    0x4b65ff

            })

        );


    cuerpo.position.y =
        1.25;


    const cabeza =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                0.45,
                16,
                16
            ),

            new THREE.MeshStandardMaterial({

                color:
                    0xffc59c

            })

        );


    cabeza.position.y =
        2.45;


    cuerpo.castShadow =
        true;

    cabeza.castShadow =
        true;


    jugador.add(
        cuerpo
    );

    jugador.add(
        cabeza
    );


    jugador.position.copy(
        posicionInicio
    );


    escena.add(
        jugador
    );

}


/* =========================================================
   OCULTAR CARGANDO
========================================================= */

function ocultarCarga() {

    const cargando =
        document.getElementById(
            "cargando-3d"
        );


    if (cargando) {

        cargando.classList.add(
            "oculto"
        );

    }

}


/* =========================================================
   MOVIMIENTO DEL JUGADOR
========================================================= */

function moverJugador(
    delta
) {

    if (
        !jugador ||
        juegoTerminado
    ) {

        return;

    }


    let adelante = 0;

    let lateral = 0;


    if (
        teclas.w ||
        teclas.ArrowUp
    ) {

        adelante -= 1;

    }


    if (
        teclas.s ||
        teclas.ArrowDown
    ) {

        adelante += 1;

    }


    if (
        teclas.a ||
        teclas.ArrowLeft
    ) {

        lateral -= 1;

    }


    if (
        teclas.d ||
        teclas.ArrowRight
    ) {

        lateral += 1;

    }


    if (
        adelante === 0 &&
        lateral === 0
    ) {

        return;

    }


    const direccion =
        new THREE.Vector3(
            lateral,
            0,
            adelante
        );


    direccion.normalize();


    jugador.position.x +=
        direccion.x *
        nivel.velocidadJugador *
        delta *
        60;


    jugador.position.z +=
        direccion.z *
        nivel.velocidadJugador *
        delta *
        60;


    jugador.position.x =
        THREE.MathUtils.clamp(
            jugador.position.x,
            -45,
            45
        );


    jugador.position.z =
        THREE.MathUtils.clamp(
            jugador.position.z,
            -45,
            35
        );


    jugador.rotation.y =
        Math.atan2(
            direccion.x,
            direccion.z
        );

}


/* =========================================================
   MOVIMIENTO DE ENEMIGOS
========================================================= */

function moverEnemigos(
    delta
) {

    if (
        juegoTerminado
    ) {

        return;

    }


    enemigos.forEach(
        enemigo => {

            if (
                !jugador
            ) {

                return;

            }


            const direccion =
                new THREE.Vector3()
                    .subVectors(
                        jugador.position,
                        enemigo.objeto.position
                    );


            direccion.y = 0;


            const distancia =
                direccion.length();


            /*
             * Los enemigos solamente
             * persiguen cuando están
             * relativamente cerca.
             */

            if (
                distancia < 18
            ) {

                direccion.normalize();


                enemigo.objeto.position.x +=
                    direccion.x *
                    enemigo.velocidad *
                    delta *
                    60;


                enemigo.objeto.position.z +=
                    direccion.z *
                    enemigo.velocidad *
                    delta *
                    60;


                enemigo.objeto.rotation.y =
                    Math.atan2(
                        direccion.x,
                        direccion.z
                    );

            }

            else {

                enemigo.direccion +=
                    Math.sin(
                        tiempo
                    ) *
                    delta;


                enemigo.objeto.position.x +=
                    Math.cos(
                        enemigo.direccion
                    ) *
                    enemigo.velocidad *
                    delta *
                    20;


                enemigo.objeto.position.z +=
                    Math.sin(
                        enemigo.direccion
                    ) *
                    enemigo.velocidad *
                    delta *
                    20;

            }

        }
    );

}


/* =========================================================
   COMPROBAR COLISIÓN CON ENEMIGOS
========================================================= */

function comprobarEnemigos() {

    if (
        !jugador ||
        juegoTerminado ||
        tiempoInvulnerable > 0
    ) {

        return;

    }


    enemigos.forEach(
        enemigo => {

            const distancia =
                jugador.position.distanceTo(
                    enemigo.objeto.position
                );


            if (
                distancia < 2
            ) {

                recibirDaño();

            }

        }
    );

}


/* =========================================================
   RECIBIR DAÑO
========================================================= */

function recibirDaño() {

    if (
        tiempoInvulnerable > 0
    ) {

        return;

    }


    vidas--;


    tiempoInvulnerable =
        2;


    const vidasHTML =
        document.getElementById(
            "vidas-3d"
        );


    if (vidasHTML) {

        vidasHTML.textContent =
            vidas;

    }


    /*
     * Regresar al jugador
     * al inicio.
     */

    if (jugador) {

        jugador.position.copy(
            posicionInicio
        );

    }


    if (
        vidas <= 0
    ) {

        perderNivel();

    }

}


/* =========================================================
   PERDER NIVEL
========================================================= */

function perderNivel() {

    if (
        juegoTerminado
    ) {

        return;

    }


    juegoTerminado =
        true;


    const derrota =
        document.getElementById(
            "derrota-3d"
        );


    if (derrota) {

        derrota.classList.add(
            "mostrar"
        );

    }

}


/* =========================================================
   COMPROBAR CRISTALES
========================================================= */

function comprobarCristales() {

    if (
        !jugador
    ) {

        return;

    }


    cristales.forEach(
        cristal => {

            if (
                cristal.recogido
            ) {

                return;

            }


            const distancia =
                jugador.position.distanceTo(
                    cristal.objeto.position
                );


            if (
                distancia < 2.5
            ) {

                cristal.recogido =
                    true;


                escena.remove(
                    cristal.objeto
                );


                cristalesEncontrados++;


                puntos +=
                    nivel.puntosCristal;


                xp +=
                    nivel.xpCristal;


                actualizarHUD();


                if (
                    cristalesEncontrados >=
                    nivel.cristales
                ) {

                    const objetivo =
                        document.getElementById(
                            "objetivo-texto"
                        );


                    if (objetivo) {

                        objetivo.textContent =
                            "💎 ¡Todos los cristales! Ahora llega al portal.";

                    }

                }

            }

        }
    );

}


/* =========================================================
   COMPROBAR PORTAL
========================================================= */

function comprobarPortal() {

    if (
        !jugador ||
        juegoTerminado
    ) {

        return;

    }


    if (
        cristalesEncontrados <
        nivel.cristales
    ) {

        return;

    }


    const distancia =
        jugador.position.distanceTo(
            portal.position
        );


    if (
        distancia < 5
    ) {

        completarNivel();

    }

}


/* =========================================================
   COMPLETAR NIVEL
========================================================= */

function completarNivel() {

    if (
        juegoTerminado
    ) {

        return;

    }


    juegoTerminado =
        true;


    puntos +=
        nivel.xpNivel * 2;


    xp +=
        nivel.xpNivel;


    actualizarHUD();


    const victoria =
        document.getElementById(
            "victoria-3d"
        );


    if (victoria) {

        victoria.classList.add(
            "mostrar"
        );

    }

}


/* =========================================================
   ACTUALIZAR HUD
========================================================= */

function actualizarHUD() {

    const puntosHTML =
        document.getElementById(
            "puntos-3d"
        );


    const cristalesHTML =
        document.getElementById(
            "cristales-3d"
        );


    const xpHTML =
        document.getElementById(
            "xp-3d"
        );


    if (puntosHTML) {

        puntosHTML.textContent =
            puntos;

    }


    if (cristalesHTML) {

        cristalesHTML.textContent =
            cristalesEncontrados;

    }


    if (xpHTML) {

        xpHTML.textContent =
            xp;

    }

}


/* =========================================================
   CAMARA
========================================================= */

function actualizarCamara() {

    if (
        !jugador
    ) {

        return;

    }


    const objetivo =
        new THREE.Vector3(

            jugador.position.x,

            jugador.position.y + 2,

            jugador.position.z

        );


    const posicionDeseada =
        new THREE.Vector3(

            jugador.position.x,

            jugador.position.y + 7,

            jugador.position.z + 12

        );


    camara.position.lerp(

        posicionDeseada,

        0.08

    );


    camara.lookAt(
        objetivo
    );

}


/* =========================================================
   BOTÓN SALIR
========================================================= */

const botonSalir =
    document.getElementById(
        "btn-salir-juego"
    );


const confirmarSalida =
    document.getElementById(
        "confirmar-salida-3d"
    );


const botonConfirmarSalida =
    document.getElementById(
        "btn-confirmar-salida"
    );


const botonCancelarSalida =
    document.getElementById(
        "btn-cancelar-salida"
    );


if (
    botonSalir
) {

    botonSalir.addEventListener(
        "click",
        () => {

            if (
                confirmarSalida
            ) {

                confirmarSalida.classList.add(
                    "mostrar"
                );

            }

        }
    );

}


if (
    botonCancelarSalida
) {

    botonCancelarSalida.addEventListener(
        "click",
        () => {

            confirmarSalida.classList.remove(
                "mostrar"
            );

        }
    );

}


if (
    botonConfirmarSalida
) {

    botonConfirmarSalida.addEventListener(
        "click",
        () => {

            window.location.href =
                "home.html";

        }
    );

}


/* =========================================================
   REINTENTAR
========================================================= */

const botonReintentar =
    document.getElementById(
        "btn-reintentar-nivel"
    );


if (
    botonReintentar
) {

    botonReintentar.addEventListener(
        "click",
        () => {

            window.location.reload();

        }
    );

}


/* =========================================================
   SALIR DESDE DERROTA
========================================================= */

const botonSalirDerrota =
    document.getElementById(
        "btn-salir-derrota"
    );


if (
    botonSalirDerrota
) {

    botonSalirDerrota.addEventListener(
        "click",
        () => {

            window.location.href =
                "home.html";

        }
    );

}


/* =========================================================
   SIGUIENTE NIVEL
========================================================= */

const botonSiguiente =
    document.getElementById(
        "btn-siguiente-nivel"
    );


if (
    botonSiguiente
) {

    if (
        nivelActual >= 10
    ) {

        botonSiguiente.textContent =
            "🏆 Finalizar aventura";

    }


    botonSiguiente.addEventListener(
        "click",
        () => {

            if (
                nivelActual >= 10
            ) {

                window.location.href =
                    "home.html";

                return;

            }


            const siguienteNivel =
                nivelActual + 1;


            window.location.href =
                `juego.html?id=explorador&nivel=${siguienteNivel}`;

        }
    );

}


/* =========================================================
   ANIMACIÓN
========================================================= */

const reloj =
    new THREE.Clock();


function animar() {

    requestAnimationFrame(
        animar
    );


    const delta =
        reloj.getDelta();


    tiempo +=
        delta;


    if (
        tiempoInvulnerable > 0
    ) {

        tiempoInvulnerable -=
            delta;

    }


    if (
        mixer
    ) {

        mixer.update(
            delta
        );

    }


    moverJugador(
        delta
    );


    moverEnemigos(
        delta
    );


    comprobarCristales();

    comprobarEnemigos();

    comprobarPortal();


    cristales.forEach(
        cristal => {

            if (
                !cristal.recogido
            ) {

                cristal.objeto.rotation.y +=
                    delta * 1.5;


                cristal.objeto.position.y =
                    1.5 +
                    Math.sin(
                        tiempo * 3
                    ) *
                    0.25;

            }

        }
    );


    portal.rotation.z =
        Math.sin(
            tiempo * 2
        ) *
        0.08;


    actualizarCamara();


    renderer.render(
        escena,
        camara
    );

}


animar();


/* =========================================================
   REDIMENSIONAR
========================================================= */

function redimensionar() {

    const ancho =
        juego.clientWidth;

    const alto =
        juego.clientHeight;


    if (
        ancho <= 0 ||
        alto <= 0
    ) {

        return;

    }


    camara.aspect =
        ancho / alto;


    camara.updateProjectionMatrix();


    renderer.setSize(
        ancho,
        alto,
        false
    );

}


window.addEventListener(
    "resize",
    redimensionar
);


redimensionar();


/* =========================================================
   INICIAR PERSONAJE
========================================================= */

cargarJugador();


/* =========================================================
   MENSAJE DE CONSOLA
========================================================= */

console.log(
    `🎮 EXPLORADOR 3D | NIVEL ${nivelActual} | ${nivel.nombre} | DIFICULTAD: ${nivel.dificultad}`
);