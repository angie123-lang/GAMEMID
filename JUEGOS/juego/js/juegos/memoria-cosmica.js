
import * as THREE from "three";

// ======================================================
// GAMEMIND - MEMORIA COSMICA (PAC-MAN) 3D INDEPENDIENTE
// 10 niveles, enemigos, coleccionables y avance de nivel
// ======================================================

const root = document.getElementById("juego-activo") ||
             document.getElementById("game-container");

if (!root) throw new Error("No se encontró el contenedor del juego.");

const params = new URLSearchParams(location.search);
const id = "memoria-cosmica";
const nivel = THREE.MathUtils.clamp(Number(params.get("nivel")) || 1, 1, 10);

const configuracion = {
    title: "MEMORIA CÓSMICA",
    goal: "¡Recoge todos los cristales de energía!",
    collect: "cristales",
    sky: 0x090b2a,
    ground: 0x20254c
};

const c = configuracion;

const dificultad = {
    objetivo: 4 + nivel * 2,
    enemigos: Math.min(2 + nivel, 12),
    obstaculos: 3 + Math.floor(nivel / 2),
    velocidad: 5 + nivel * 0.35,
    velocidadEnemigo: 1.35 + nivel * 0.16,
    tiempo: Math.max(40, 125 - nivel * 7)
};

// ======================================================
// INTERFAZ
// ======================================================

root.innerHTML = `
<style>
.gm3 {
    position:relative;width:100%;height:620px;overflow:hidden;
    border-radius:18px;background:#071226;color:white;
    font-family:Arial,sans-serif;isolation:isolate;
}
.gm3 canvas {display:block;width:100%;height:100%;}
.gmhud {
    position:absolute;top:12px;left:12px;right:12px;z-index:3;
    display:flex;gap:8px;flex-wrap:wrap;pointer-events:none;
}
.gmb {
    background:#07172ee8;border:1px solid #55dcff77;
    padding:9px 12px;border-radius:10px;font-weight:bold;font-size:13px;
}
.gmcontrols {
    position:absolute;bottom:14px;left:12px;right:12px;z-index:4;
    display:flex;justify-content:space-between;align-items:end;
    pointer-events:none;
}
.gmdpad {
    display:grid;
    grid-template-columns:repeat(3,49px);
    gap:5px;
    pointer-events:auto;
}
.gmbtn {
    border:1px solid #67eaff;background:#09233cdd;color:white;
    border-radius:10px;padding:12px;font-weight:bold;cursor:pointer;
    touch-action:none;user-select:none;
}
.gmhelp {
    position:absolute;right:12px;bottom:15px;z-index:2;
    background:#07172ecc;border:1px solid #55dcff66;border-radius:9px;
    padding:8px 10px;font-size:12px;pointer-events:none;
}
.gmoverlay {
    position:absolute;inset:0;z-index:8;display:flex;
    align-items:center;justify-content:center;background:#030816ef;padding:15px;
}
.gmpanel {
    max-width:430px;width:100%;padding:25px;text-align:center;
    background:#111e39;border:1px solid #4de7ff88;border-radius:18px;
}
.gmpanel h2 {color:#6befff;}
.gmpanel button {
    margin:5px;padding:12px 18px;border:0;border-radius:9px;
    background:linear-gradient(120deg,#00bfd5,#565fff);
    color:white;font-weight:bold;cursor:pointer;
}
@media(max-width:600px) {
    .gm3{height:540px;}
    .gmhelp{display:none;}
    .gmb{font-size:11px;padding:7px 9px;}
}
</style>

<div class="gm3">

    <div class="gmhud">
        <div class="gmb">${c.title}</div>
        <div class="gmb">NIVEL ${nivel}/10</div>
        <div class="gmb">
            ${c.collect}: <span id="gm-count">0</span>/${dificultad.objetivo}
        </div>
        <div class="gmb">❤️ <span id="gm-life">3</span></div>
        <div class="gmb">⏱ <span id="gm-time">${dificultad.tiempo}</span></div>
        <div class="gmb">⭐ <span id="gm-score">0</span></div>
    </div>

    <div class="gmcontrols">
        <div class="gmdpad">
            <span></span>
            <button class="gmbtn" data-key="w">▲</button>
            <span></span>

            <button class="gmbtn" data-key="a">◀</button>
            <button class="gmbtn" data-key="s">▼</button>
            <button class="gmbtn" data-key="d">▶</button>
        </div>
    </div>

    <div class="gmhelp">
        Mueve a Pac-Man con WASD o las flechas
    </div>

</div>`;

const host = root.querySelector(".gm3");

// ======================================================
// ESCENA 3D
// ======================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(c.sky);
scene.fog = new THREE.Fog(c.sky, 24, 58);

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
camera.position.set(0, 23, 25);

const renderer = new THREE.WebGLRenderer({antialias:true});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

host.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x26334b, 2.1));

const luz = new THREE.DirectionalLight(0xffffff, 2.1);

luz.position.set(-8, 18, 10);
luz.castShadow = true;

scene.add(luz);

// ======================================================
// SUELO Y PAREDES
// ======================================================

const suelo = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshStandardMaterial({
        color:c.ground,
        roughness:0.85
    })
);

suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;

scene.add(suelo);

const grid = new THREE.GridHelper(34, 34, 0x55ddff, 0x344c64);

grid.position.y = 0.025;

scene.add(grid);

const materialPared = new THREE.MeshStandardMaterial({
    color:0x263f75,
    emissive:0x071a42,
    emissiveIntensity:0.55,
    metalness:0.25,
    roughness:0.48
});

const paredes = [];

function crearPared(x,z,ancho,profundidad,alto=2.7) {

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(ancho,alto,profundidad),
        materialPared
    );

    mesh.position.set(x,alto/2,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);

    paredes.push({
        x,
        z,
        ancho,
        profundidad
    });
}

// Límites exteriores

crearPared(0,-17,34,0.8);
crearPared(0,17,34,0.8);
crearPared(-17,0,0.8,34);
crearPared(17,0,0.8,34);

// Laberinto interior

const bloques = [
    [-10,-10,8,0.8],
    [1,-10,10,0.8],

    [-5,-6,0.8,7],
    [6,-6,0.8,7],

    [-11,-2,7,0.8],
    [1,-2,9,0.8],

    [-2,3,0.8,8],
    [10,4,0.8,7],

    [-10,8,8,0.8],
    [3,9,9,0.8],

    [-12,13,0.8,5],
    [7,13,0.8,5]
];

for (const [x,z,w,d] of bloques) {
    crearPared(x,z,w,d,2.35);
}

// ======================================================
// COLISIONES
// ======================================================

const RADIO = 0.48;
const obstaculos = [];

function choca(x,z,radio=RADIO) {

    if (x < -16 || x > 16 || z < -16 || z > 16) {
        return true;
    }

    for (const p of paredes) {

        if (
            Math.abs(x-p.x) < p.ancho/2+radio &&
            Math.abs(z-p.z) < p.profundidad/2+radio
        ) {
            return true;
        }

    }

    for (const o of obstaculos) {

        if (
            Math.abs(x-o.x) < o.ancho/2+radio &&
            Math.abs(z-o.z) < o.profundidad/2+radio
        ) {
            return true;
        }

    }

    return false;
}

function posicionLibre(minDist=4) {

    for (let i=0;i<300;i++) {

        const x = Math.random()*28-14;
        const z = Math.random()*28-14;

        if (Math.hypot(x,z) < minDist) continue;

        if (!choca(x,z,0.7)) {
            return {x,z};
        }

    }

    const reservas = [
        [12,12],
        [-12,12],
        [12,-12],
        [-12,-12],
        [0,13],
        [13,0]
    ];

    for (const [x,z] of reservas) {

        if (!choca(x,z,0.7)) {
            return {x,z};
        }

    }

    return {x:13,z:13};
}

// ======================================================
// PAC-MAN
// ======================================================

const player = new THREE.Group();

const pacMaterial = new THREE.MeshStandardMaterial({
    color:0xffdf00,
    emissive:0x8b5b00,
    emissiveIntensity:0.42,
    roughness:0.32,
    metalness:0.05
});

let boca = 0.42;

let pacGeometry = new THREE.SphereGeometry(
    0.68,
    36,
    24,
    boca/2,
    Math.PI*2-boca,
    0,
    Math.PI
);

const pacMesh = new THREE.Mesh(pacGeometry,pacMaterial);

pacMesh.castShadow = true;

player.add(pacMesh);

// Ojo de Pac-Man

const ojo = new THREE.Mesh(
    new THREE.SphereGeometry(0.075,12,12),
    new THREE.MeshStandardMaterial({
        color:0x171717
    })
);

ojo.position.set(0.22,0.28,-0.48);

player.add(ojo);

player.position.set(0,0.72,0);

scene.add(player);

// ======================================================
// COLECCIONABLES
// ======================================================

const objetos = [];

const materialObjeto = new THREE.MeshStandardMaterial({
    color:0xfff2a0,
    emissive:0xffb800,
    emissiveIntensity:1.1,
    metalness:0.25,
    roughness:0.25
});

for (let i=0;i<dificultad.objetivo;i++) {

    const objeto = new THREE.Mesh(
        new THREE.SphereGeometry(0.23,16,12),
        materialObjeto
    );

    const pos = posicionLibre(3);

    objeto.position.set(pos.x,0.45,pos.z);
    objeto.castShadow = true;

    scene.add(objeto);

    objetos.push(objeto);

}

// ======================================================
// FANTASMAS
// ======================================================

const enemigos = [];

const coloresFantasma = [
    0xff3b65,
    0x22d9ff,
    0xff8a27,
    0xc56bff,
    0xff5ac8,
    0x69f06b
];

function crearFantasma(color) {

    const fantasma = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({
        color,
        emissive:color,
        emissiveIntensity:0.18,
        roughness:0.42
    });

    const cabeza = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.55,
            20,
            16,
            0,
            Math.PI*2,
            0,
            Math.PI*0.72
        ),
        mat
    );

    cabeza.position.y = 0.52;

    fantasma.add(cabeza);

    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.55,
            0.55,
            0.48,
            20
        ),
        mat
    );

    base.position.y = 0.29;

    fantasma.add(base);

    const blanco = new THREE.MeshStandardMaterial({
        color:0xffffff
    });

    const negro = new THREE.MeshStandardMaterial({
        color:0x101827
    });

    for (const x of [-0.19,0.19]) {

        const ojoBlanco = new THREE.Mesh(
            new THREE.SphereGeometry(0.14,12,12),
            blanco
        );

        ojoBlanco.position.set(x,0.62,-0.43);

        fantasma.add(ojoBlanco);

        const pupila = new THREE.Mesh(
            new THREE.SphereGeometry(0.065,10,10),
            negro
        );

        pupila.position.set(x+0.025,0.61,-0.55);

        fantasma.add(pupila);

    }

    fantasma.traverse(o=>{
        if(o.isMesh) o.castShadow=true;
    });

    return fantasma;
}

for (let i=0;i<dificultad.enemigos;i++) {

    const fantasma = crearFantasma(
        coloresFantasma[i%coloresFantasma.length]
    );

    const pos = posicionLibre(9);

    fantasma.position.set(pos.x,0,pos.z);

    fantasma.userData.direccion = Math.random()*Math.PI*2;
    fantasma.userData.pausa = 0;

    scene.add(fantasma);

    enemigos.push(fantasma);

}

// ======================================================
// OBSTÁCULOS
// ======================================================

for (let i=0;i<dificultad.obstaculos;i++) {

    const pos = posicionLibre(5);

    const ancho = 0.9 + Math.random()*0.7;
    const profundidad = 0.9 + Math.random()*0.7;

    const roca = new THREE.Mesh(
        new THREE.BoxGeometry(ancho,1.1,profundidad),

        new THREE.MeshStandardMaterial({
            color:0x687386,
            roughness:0.9
        })
    );

    roca.position.set(pos.x,0.55,pos.z);
    roca.castShadow = true;

    scene.add(roca);

    obstaculos.push({
        x:pos.x,
        z:pos.z,
        ancho,
        profundidad
    });

}

// ======================================================
// CONTROLES
// ======================================================

const teclas = {};

addEventListener("keydown",e=>{

    const k=e.key.toLowerCase();

    if([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " "
    ].includes(k)) {
        e.preventDefault();
    }

    teclas[k]=true;

});

addEventListener("keyup",e=>{

    teclas[e.key.toLowerCase()]=false;

});

host.querySelectorAll("[data-key]").forEach(btn=>{

    btn.onpointerdown=e=>{
        e.preventDefault();
        teclas[btn.dataset.key]=true;
    };

    btn.onpointerup=
    btn.onpointerleave=
    btn.onpointercancel=()=>{
        teclas[btn.dataset.key]=false;
    };

});

// ======================================================
// HUD Y ESTADO DEL JUEGO
// ======================================================

let recogidos=0;
let vidas=3;
let puntos=0;
let tiempo=dificultad.tiempo;

// NIVEL 1: comienza detenido.
// NIVELES 2 AL 10: comienzan automáticamente.

let iniciado = nivel > 1;
let terminado = false;

const countEl=root.querySelector("#gm-count");
const lifeEl=root.querySelector("#gm-life");
const timeEl=root.querySelector("#gm-time");
const scoreEl=root.querySelector("#gm-score");

// ======================================================
// PANTALLAS DEL JUEGO
// ======================================================

function mostrarPantalla(titulo,mensaje,botones) {

    const overlay=document.createElement("div");

    overlay.className="gmoverlay";

    overlay.innerHTML=`
        <div class="gmpanel">
            <h2>${titulo}</h2>
            <p>${mensaje}</p>
            ${botones}
        </div>
    `;

    host.appendChild(overlay);

    return overlay;

}

// ======================================================
// INICIO DEL JUEGO
// SOLO NIVEL 1 MUESTRA COMENZAR JUEGO
// ======================================================

if (nivel === 1) {

    iniciado = false;

    const pantallaInicio = mostrarPantalla(
        "🎮 ¡BIENVENIDO A GAMEMIND!",
        `
            ${c.goal}
            <br><br>
            <strong>Nivel 1 de 10</strong>
            <br>
            ¡Prepárate para comenzar!
        `,
        '<button id="gm-start">COMENZAR JUEGO</button>'
    );

    pantallaInicio.querySelector("#gm-start").onclick = () => {

        pantallaInicio.remove();

        iniciado = true;

    };

} else {

    // En los niveles 2 al 10 no aparece pantalla de inicio.
    // El juego comienza automáticamente al cargar la página.

    iniciado = true;

}

// ======================================================
// FINALIZAR NIVEL
// ======================================================

function finalizar(victoria) {

    if(terminado) return;

    terminado=true;
    iniciado=false;

    if(victoria && nivel<10) {

        const pantallaNivel = mostrarPantalla(
            "🎉 ¡NIVEL COMPLETADO!",
            `¡Has completado el nivel ${nivel}!<br>
            Prepárate para el nivel ${nivel+1}.`,
            '<button id="gm-next">SIGUIENTE NIVEL</button>'
        );

        pantallaNivel.querySelector("#gm-next").onclick = () => {

            location.href =
                `juego.html?id=memoria-cosmica&nivel=${nivel+1}`;

        };

    } else if(victoria && nivel===10) {

        mostrarPantalla(
            "🏆 ¡CAMPEÓN!",
            "¡Has completado los 10 niveles de Memoria Cósmica!",
            '<button id="gm-again">VOLVER A JUGAR</button>'
        );

        host.querySelector("#gm-again").onclick=()=>{

            location.href =
                "juego.html?id=memoria-cosmica&nivel=1";

        };

    } else {

        mostrarPantalla(
            "💀 JUEGO TERMINADO",
            `Los fantasmas atraparon a Pac-Man.<br>
            Puntuación: ${puntos}`,
            '<button id="gm-retry">REINTENTAR NIVEL</button>'
        );

        host.querySelector("#gm-retry").onclick=()=>location.reload();

    }

}

// ======================================================
// TAMAÑO DE PANTALLA
// ======================================================

function redimensionar() {

    const w=Math.max(1,host.clientWidth);
    const h=Math.max(1,host.clientHeight);

    camera.aspect=w/h;

    camera.updateProjectionMatrix();

    renderer.setSize(w,h,false);

}

const resizeObserver=new ResizeObserver(redimensionar);

resizeObserver.observe(host);

redimensionar();

// ======================================================
// BUCLE PRINCIPAL
// ======================================================

let anterior=performance.now();
let reloj=0;
let animBoca=0;
let invulnerable=0;

function animar(ahora) {

    requestAnimationFrame(animar);

    const dt=Math.min((ahora-anterior)/1000,0.04);

    anterior=ahora;
    reloj+=dt;

    if(iniciado && !terminado) {

        tiempo-=dt;

        timeEl.textContent=Math.max(0,Math.ceil(tiempo));

        if(tiempo<=0) finalizar(false);

        // Dirección del jugador

        let dx=(teclas["d"]||teclas["arrowright"]?1:0)-
               (teclas["a"]||teclas["arrowleft"]?1:0);

        let dz=(teclas["s"]||teclas["arrowdown"]?1:0)-
               (teclas["w"]||teclas["arrowup"]?1:0);

        const longitud=Math.hypot(dx,dz);

        if(longitud>0) {

            dx/=longitud;
            dz/=longitud;

            player.rotation.y=Math.atan2(-dz,dx);

            animBoca+=dt*11;

        }

        const movX=dx*dificultad.velocidad*dt;
        const movZ=dz*dificultad.velocidad*dt;

        if(!choca(player.position.x+movX,player.position.z)) {
            player.position.x+=movX;
        }

        if(!choca(player.position.x,player.position.z+movZ)) {
            player.position.z+=movZ;
        }

        // Animación de la boca de Pac-Man

        const nuevaBoca=longitud>0
            ?0.16+Math.abs(Math.sin(animBoca))*0.72
            :0.22;

        if(Math.abs(nuevaBoca-boca)>0.045) {

            boca=nuevaBoca;

            pacMesh.geometry.dispose();

            pacMesh.geometry=new THREE.SphereGeometry(
                0.68,
                36,
                24,
                boca/2,
                Math.PI*2-boca,
                0,
                Math.PI
            );

        }

        pacMesh.position.y=Math.sin(reloj*9)*0.035;

        // Cámara que sigue a Pac-Man

        const destinoCamara=new THREE.Vector3(
            player.position.x,
            21,
            player.position.z+22
        );

        camera.position.lerp(destinoCamara,0.065);

        camera.lookAt(
            player.position.x,
            0,
            player.position.z
        );

        // Recoger puntos

        for(const objeto of objetos) {

            if(!objeto.visible) continue;

            objeto.rotation.y+=dt*2.5;

            objeto.position.y=0.45+
                Math.sin(reloj*4+objeto.position.x)*0.08;

            if(Math.hypot(
                player.position.x-objeto.position.x,
                player.position.z-objeto.position.z
            )<0.95) {

                objeto.visible=false;

                recogidos++;
                puntos+=100;

                countEl.textContent=recogidos;
                scoreEl.textContent=puntos;

                if(recogidos>=dificultad.objetivo) {
                    finalizar(true);
                }

            }

        }

        // Fantasmas: persiguen al jugador.

        invulnerable=Math.max(0,invulnerable-dt);

        for(const enemigo of enemigos) {

            const direccion=new THREE.Vector3(
                player.position.x-enemigo.position.x,
                0,
                player.position.z-enemigo.position.z
            );

            const distancia=direccion.length();

            if(distancia>0.01) {

                direccion.normalize();

                let vx=direccion.x*dificultad.velocidadEnemigo*dt;
                let vz=direccion.z*dificultad.velocidadEnemigo*dt;

                if(choca(enemigo.position.x+vx,enemigo.position.z,0.48)) {

                    vx=0;

                    enemigo.userData.direccion+=(Math.random()-0.5)*2.2;

                }

                if(choca(enemigo.position.x,enemigo.position.z+vz,0.48)) {

                    vz=0;

                    enemigo.userData.direccion+=(Math.random()-0.5)*2.2;

                }

                if(vx===0 && vz===0) {

                    vx=Math.cos(enemigo.userData.direccion)*
                       dificultad.velocidadEnemigo*dt;

                    vz=Math.sin(enemigo.userData.direccion)*
                       dificultad.velocidadEnemigo*dt;

                    if(choca(
                        enemigo.position.x+vx,
                        enemigo.position.z+vz,
                        0.48
                    )) {
                        vx=0;
                        vz=0;
                    }

                }

                enemigo.position.x+=vx;
                enemigo.position.z+=vz;

            }

            enemigo.position.y=0.05+
                Math.sin(reloj*5+enemigo.position.x)*0.08;

            enemigo.rotation.y=Math.atan2(
                player.position.x-enemigo.position.x,
                player.position.z-enemigo.position.z
            );

            if(distancia<1.05 && invulnerable<=0) {

                vidas--;

                lifeEl.textContent=vidas;

                invulnerable=1.6;

                // Pac-Man reaparece en el centro.

                player.position.set(0,0.72,0);

                if(vidas<=0) {
                    finalizar(false);
                }

            }

        }

        // Parpadeo breve al recibir daño.

        if(invulnerable>0) {
            pacMesh.visible=Math.floor(reloj*12)%2===0;
        } else {
            pacMesh.visible=true;
        }

    }

    renderer.render(scene,camera);

}

requestAnimationFrame(animar);
