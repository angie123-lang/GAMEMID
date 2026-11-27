
(() => {
"use strict";

// =============================================
// DESAFIO ESTRATEGICO - ARENA DE COMBATE
// Juego independiente. No necesita Three.js.
// =============================================

const old = document.getElementById("desafio-estrategico");
if (old) old.remove();

const root =
    document.getElementById("juego-activo") ||
    document.getElementById("game-container");

if (!root) {
    console.error("No se encontro el contenedor del juego.");
    return;
}

const app = document.createElement("section");
app.id = "desafio-estrategico";

app.innerHTML = `
<style>
#desafio-estrategico {
    width:100%;
    padding:14px;
    color:#eafaff;
    background:radial-gradient(ellipse at top,#153b59,#06111e 75%);
    font-family:Arial,sans-serif;
    border-radius:15px;
    box-sizing:border-box;
}
#desafio-estrategico * {box-sizing:border-box}
#desafio-estrategico .top {
    display:flex;justify-content:space-between;
    align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px
}
#desafio-estrategico .logo {
    color:#55eaff;font-weight:900;font-size:25px;
    text-shadow:0 0 15px #00cfff
}
#desafio-estrategico .stats {
    display:flex;gap:7px;flex-wrap:wrap
}
#desafio-estrategico .stat {
    padding:9px 11px;background:#102b40;
    border:1px solid #27637e;border-radius:8px;font-size:13px
}
#desafio-estrategico .stat b {color:#6cefff}
#desafio-estrategico .mission {
    display:flex;justify-content:space-between;gap:8px;
    flex-wrap:wrap;background:#0b2538;border:1px solid #245873;
    border-radius:9px;padding:10px;margin-bottom:10px;font-size:13px
}
#desafio-estrategico .scene {
    position:relative;width:100%;height:510px;
    background:#061321;border:1px solid #2381a2;
    border-radius:13px;overflow:hidden;
    box-shadow:0 0 30px #00cfff22
}
#desafio-estrategico canvas {width:100%;height:100%;display:block}
#desafio-estrategico .overlay {
    position:absolute;inset:0;z-index:5;
    display:flex;align-items:center;justify-content:center;
    background:#020914df;padding:18px;text-align:center
}
#desafio-estrategico .panel {
    max-width:440px;width:100%;padding:25px 20px;
    border:1px solid #45dfff;border-radius:16px;
    background:linear-gradient(145deg,#143d59,#071522);
    box-shadow:0 0 35px #00bfff44
}
#desafio-estrategico .panel h2 {
    color:#5ceaff;font-size:27px;margin:0 0 12px
}
#desafio-estrategico .panel p {
    line-height:1.6;color:#d4edf8
}
#desafio-estrategico button {
    border:1px solid #4bdfff;border-radius:8px;
    background:linear-gradient(135deg,#087fa8,#075078);
    color:white;padding:10px 15px;font-weight:bold;cursor:pointer;
    touch-action:manipulation
}
#desafio-estrategico button:hover {filter:brightness(1.3)}
#desafio-estrategico .mainbutton {min-width:190px;margin-top:12px}
#desafio-estrategico .bottom {
    display:flex;justify-content:space-between;
    align-items:center;flex-wrap:wrap;gap:12px;padding-top:12px
}
#desafio-estrategico .help {
    color:#a9cddd;font-size:12px;line-height:1.7
}
#desafio-estrategico .mobile {
    display:grid;grid-template-columns:repeat(3,43px);gap:4px
}
#desafio-estrategico .mobile button {padding:9px 0;font-size:16px}
#desafio-estrategico .blank {visibility:hidden}
#desafio-estrategico .actions {
    display:flex;gap:5px;flex-wrap:wrap;justify-content:center
}
#desafio-estrategico .actions button {font-size:12px;padding:9px}
@media(max-width:600px) {
    #desafio-estrategico {padding:8px}
    #desafio-estrategico .scene {height:410px}
    #desafio-estrategico .logo {font-size:20px}
}
</style>

<div class="top">
  <div class="logo">⚡ DESAFÍO ESTRATÉGICO</div>
  <div class="stats">
    <div class="stat">MISIÓN <b id="ds-level">1</b>/10</div>
    <div class="stat">❤️ <b id="ds-life">100</b></div>
    <div class="stat">🔋 <b id="ds-energy">0</b></div>
    <div class="stat">⭐ <b id="ds-score">0</b></div>
  </div>
</div>

<div class="mission">
  <span id="ds-objective">OBJETIVO: consigue los núcleos de energía.</span>
  <span id="ds-status">SISTEMA LISTO</span>
</div>

<div class="scene">
  <canvas id="ds-canvas"></canvas>
  <div class="overlay" id="ds-overlay">
    <div class="panel">
      <h2 id="ds-title">DESAFÍO ESTRATÉGICO</h2>
      <p id="ds-text">
        Entra en la arena, elimina a los robots enemigos,
        recoge los núcleos y activa la salida.
        ¡Sobrevive a las diez misiones!
      </p>
      <button class="mainbutton" id="ds-start">INICIAR MISIÓN</button>
    </div>
  </div>
</div>

<div class="bottom">
  <div class="help">
    <b>CONTROLES DE TECLADO</b><br>
    WASD / Flechas: moverte · ESPACIO: disparar<br>
    SHIFT: impulso · E: escudo
  </div>
  <div class="actions">
    <button id="ds-shoot">DISPARAR</button>
    <button id="ds-dash">DASH</button>
    <button id="ds-shield">ESCUDO</button>
  </div>
  <div class="mobile">
    <button class="blank">.</button>
    <button data-key="up">▲</button>
    <button class="blank">.</button>
    <button data-key="left">◀</button>
    <button data-key="down">▼</button>
    <button data-key="right">▶</button>
  </div>
</div>
`;

root.appendChild(app);

const $ = s => app.querySelector(s);
const canvas = $("#ds-canvas");
const ctx = canvas.getContext("2d");

const ui = {
    level:$("#ds-level"),
    life:$("#ds-life"),
    energy:$("#ds-energy"),
    score:$("#ds-score"),
    objective:$("#ds-objective"),
    status:$("#ds-status"),
    overlay:$("#ds-overlay"),
    title:$("#ds-title"),
    text:$("#ds-text"),
    start:$("#ds-start")
};

// ---------------------------------------------
// CONFIGURACION DEL MUNDO
// ---------------------------------------------

const WORLD = {w:1800,h:1200};

let level=1;
let lives=100;
let energy=0;
let score=0;
let active=false;
let ended=false;
let elapsed=0;
let lastTime=0;
let raf=0;
let width=0;
let height=0;

let player;
let enemies=[];
let bullets=[];
let enemyBullets=[];
let cores=[];
let walls=[];
let traps=[];
let particles=[];
let switches=[];
let gate;
let keys={};
let camera={x:0,y:0};
let shake=0;
let messageTimer=0;

const COLORS={
    cyan:"#42eaff",
    red:"#ff456d",
    orange:"#ff9c43",
    purple:"#c276ff",
    green:"#6bffb0"
};

function rand(min,max) {
    return min+Math.random()*(max-min);
}

function clamp(v,min,max) {
    return Math.max(min,Math.min(max,v));
}

function distance(a,b) {
    return Math.hypot(a.x-b.x,a.y-b.y);
}

function say(text) {
    ui.status.textContent=text;
    messageTimer=2.5;
}

function updateHUD() {
    ui.level.textContent=level;
    ui.life.textContent=Math.ceil(lives);
    ui.energy.textContent=energy;
    ui.score.textContent=score;
}

function showScreen(title,text,button,callback) {
    active=false;
    ui.title.textContent=title;
    ui.text.textContent=text;
    ui.start.textContent=button;
    ui.overlay.style.display="flex";
    ui.start.onclick=callback;
}

// ---------------------------------------------
// MAPA Y MISIONES
// ---------------------------------------------

function addWall(x,y,w,h) {
    walls.push({x,y,w,h});
}

function makeArena() {
    walls=[];
    enemies=[];
    bullets=[];
    enemyBullets=[];
    cores=[];
    traps=[];
    particles=[];
    switches=[];

    // Limites del escenario
    addWall(0,0,WORLD.w,35);
    addWall(0,WORLD.h-35,WORLD.w,35);
    addWall(0,0,35,WORLD.h);
    addWall(WORLD.w-35,0,35,WORLD.h);

    // Obstaculos centrales
    const count=5+level;

    for(let i=0;i<count;i++) {
        const w=rand(90,180);
        const h=rand(55,110);
        const x=rand(250,WORLD.w-350);
        const y=rand(180,WORLD.h-280);

        if(Math.hypot(x-200,y-200)>200 &&
           Math.hypot(x-1550,y-1000)>200) {
            addWall(x,y,w,h);
        }
    }

    player={
        x:150,y:150,
        vx:0,vy:0,
        radius:19,
        angle:0,
        health:100,
        cooldown:0,
        dashCooldown:0,
        shieldCooldown:0,
        shieldTime:0,
        dashTime:0,
        invulnerable:0
    };

    lives=100;
    energy=0;

    const coreCount=Math.min(3+Math.floor(level/2),8);

    for(let i=0;i<coreCount;i++) {
        const p=randomFreePoint(100);

        cores.push({
            ...p,
            radius:13,
            phase:Math.random()*6
        });
    }

    // Interruptor que ayuda a abrir la puerta
    switches.push({
        x:rand(650,1050),
        y:rand(350,750),
        active:false,
        radius:18
    });

    // Trampas electricas
    for(let i=0;i<Math.min(2+level,8);i++) {
        const p=randomFreePoint(90);

        traps.push({
            ...p,
            radius:43,
            phase:Math.random()*5,
            active:true
        });
    }

    // Enemigos de distintos tipos
    const enemyCount=3+level;

    for(let i=0;i<enemyCount;i++) {
        const p=randomFreePoint(130);
        const type=i%3;

        enemies.push(createEnemy(
            p.x,p.y,
            type===0?"hunter":type===1?"shooter":"tank"
        ));
    }

    // Jefe en misiones pares avanzadas
    if(level>=5) {
        const p=randomFreePoint(200);
        enemies.push(createEnemy(p.x,p.y,"boss"));
    }

    gate={
        x:WORLD.w-130,
        y:WORLD.h-150,
        radius:45,
        open:false
    };

    updateHUD();
    ui.objective.textContent=
        "OBJETIVO: recoge "+coreCount+" núcleos y activa el interruptor.";
}

function randomFreePoint(minPlayerDistance) {
    for(let i=0;i<300;i++) {
        const p={
            x:rand(100,WORLD.w-120),
            y:rand(100,WORLD.h-120)
        };

        const wallHit=walls.some(w=>
            p.x>w.x-50 && p.x<w.x+w.w+50 &&
            p.y>w.y-50 && p.y<w.y+w.h+50
        );

        if(!wallHit &&
           Math.hypot(p.x-150,p.y-150)>minPlayerDistance) {
            return p;
        }
    }

    return {x:WORLD.w-250,y:WORLD.h-250};
}

function createEnemy(x,y,type) {
    const settings={
        hunter:{hp:45,speed:115,r:19,color:"#ff466f",damage:12},
        shooter:{hp:35,speed:75,r:17,color:"#ffad42",damage:8},
        tank:{hp:100,speed:48,r:27,color:"#a45cff",damage:20},
        boss:{hp:330,speed:65,r:39,color:"#ff315e",damage:25}
    };

    return {
        x,y,
        vx:0,vy:0,
        type,
        ...settings[type],
        maxHp:settings[type].hp,
        shootCooldown:rand(.5,2),
        hit:0,
        phase:Math.random()*6
    };
}

// ---------------------------------------------
// COLISIONES
// ---------------------------------------------

function circleRect(x,y,r,w) {
    const cx=clamp(x,w.x,w.x+w.w);
    const cy=clamp(y,w.y,w.y+w.h);
    return Math.hypot(x-cx,y-cy)<r;
}

function blocked(x,y,r) {
    if(x<r || y<r || x>WORLD.w-r || y>WORLD.h-r) {
        return true;
    }

    return walls.some(w=>circleRect(x,y,r,w));
}

function moveEntity(entity,dx,dy) {
    if(!blocked(entity.x+dx,entity.y,entity.radius)) {
        entity.x+=dx;
    }

    if(!blocked(entity.x,entity.y+dy,entity.radius)) {
        entity.y+=dy;
    }
}

// ---------------------------------------------
// PARTICULAS Y EFECTOS
// ---------------------------------------------

function burst(x,y,color,count=14) {
    for(let i=0;i<count;i++) {
        const a=Math.random()*Math.PI*2;
        const speed=rand(40,190);

        particles.push({
            x,y,
            vx:Math.cos(a)*speed,
            vy:Math.sin(a)*speed,
            life:rand(.3,.9),
            max:.9,
            color,
            size:rand(2,5)
        });
    }
}

function updateParticles(dt) {
    particles.forEach(p=>{
        p.x+=p.vx*dt;
        p.y+=p.vy*dt;
        p.life-=dt;
    });

    particles=particles.filter(p=>p.life>0);
}

// ---------------------------------------------
// HABILIDADES DEL JUGADOR
// ---------------------------------------------

function shoot() {
    if(!active || player.cooldown>0) return;

    const a=player.angle;

    bullets.push({
        x:player.x+Math.cos(a)*25,
        y:player.y+Math.sin(a)*25,
        vx:Math.cos(a)*620,
        vy:Math.sin(a)*620,
        radius:5,
        life:1.4,
        damage:24
    });

    player.cooldown=.22;
    burst(
        player.x+Math.cos(a)*24,
        player.y+Math.sin(a)*24,
        COLORS.cyan,3
    );
}

function dash() {
    if(!active || player.dashCooldown>0) return;

    let dx=0,dy=0;

    if(keys.ArrowUp||keys.w)dy--;
    if(keys.ArrowDown||keys.s)dy++;
    if(keys.ArrowLeft||keys.a)dx--;
    if(keys.ArrowRight||keys.d)dx++;

    if(!dx&&!dy) {
        dx=Math.cos(player.angle);
        dy=Math.sin(player.angle);
    }

    const len=Math.hypot(dx,dy)||1;

    player.vx=dx/len*720;
    player.vy=dy/len*720;
    player.dashTime=.19;
    player.dashCooldown=2.2;
    player.invulnerable=.35;

    burst(player.x,player.y,COLORS.cyan,18);
    say("¡IMPULSO ACTIVADO!");
}

function shield() {
    if(!active || player.shieldCooldown>0) return;

    player.shieldTime=1.7;
    player.shieldCooldown=5;

    burst(player.x,player.y,COLORS.purple,16);
    say("¡ESCUDO ENERGÉTICO!");
}

// ---------------------------------------------
// COMBATE
// ---------------------------------------------

function hurtPlayer(amount) {
    if(player.invulnerable>0 || player.shieldTime>0) return;

    lives-=amount;
    player.invulnerable=.65;
    shake=10;

    burst(player.x,player.y,COLORS.red,15);
    updateHUD();

    if(lives<=0) {
        lives=0;
        updateHUD();

        showScreen(
            "MISIÓN FALLIDA",
            "Tu robot fue destruido. Puntuación: "+score,
            "REINTENTAR",
            startGame
        );
    }
}

function killEnemy(e) {
    const index=enemies.indexOf(e);
    if(index<0)return;

    enemies.splice(index,1);

    score+=e.type==="boss"?500:e.type==="tank"?150:100;

    burst(e.x,e.y,e.color,28);
    updateHUD();

    say(e.type==="boss"?"¡JEFE ELIMINADO!":"¡ENEMIGO ELIMINADO!");

    if(e.type==="boss") {
        energy+=2;
        updateHUD();
    }
}

function updateBullets(dt) {
    bullets.forEach(b=>{
        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        if(blocked(b.x,b.y,b.radius)) {
            b.life=0;
            burst(b.x,b.y,COLORS.cyan,3);
        }

        for(const e of enemies) {
            if(b.life>0 && distance(b,e)<e.r+b.radius) {
                e.hp-=b.damage;
                e.hit=.12;
                b.life=0;
                burst(b.x,b.y,COLORS.cyan,5);

                if(e.hp<=0) killEnemy(e);
            }
        }
    });

    bullets=bullets.filter(b=>b.life>0);

    enemyBullets.forEach(b=>{
        b.x+=b.vx*dt;
        b.y+=b.vy*dt;
        b.life-=dt;

        if(blocked(b.x,b.y,b.radius)) {
            b.life=0;
        }

        if(distance(b,player)<player.radius+b.radius) {
            hurtPlayer(b.damage);
            b.life=0;
        }
    });

    enemyBullets=enemyBullets.filter(b=>b.life>0);
}

function enemyShoot(e) {
    const a=Math.atan2(player.y-e.y,player.x-e.x);
    const speed=e.type==="boss"?330:270;

    const shots=e.type==="boss"?3:1;

    for(let i=0;i<shots;i++) {
        const offset=(i-(shots-1)/2)*.19;
        const angle=a+offset;

        enemyBullets.push({
            x:e.x,y:e.y,
            vx:Math.cos(angle)*speed,
            vy:Math.sin(angle)*speed,
            radius:e.type==="boss"?7:5,
            life:3,
            damage:e.type==="boss"?12:8
        });
    }
}

function updateEnemies(dt) {
    for(const e of [...enemies]) {
        const dx=player.x-e.x;
        const dy=player.y-e.y;
        const d=Math.hypot(dx,dy)||1;
        const nx=dx/d,ny=dy/d;

        e.phase+=dt*3;
        e.hit=Math.max(0,e.hit-dt);
        e.shootCooldown-=dt;

        if(e.type==="hunter" || e.type==="tank" || e.type==="boss") {
            let speed=e.speed;

            if(e.type==="boss") {
                speed=e.speed*(.8+Math.sin(e.phase)*.2);
            }

            moveEntity(e,nx*speed*dt,ny*speed*dt);
        }

        if(e.type==="shooter") {
            const ideal=300;
            const direction=d>ideal?1:d<ideal?-1:0;

            moveEntity(
                e,nx*e.speed*direction*dt,
                ny*e.speed*direction*dt
            );
        }

        if((e.type==="shooter" || e.type==="boss") &&
           e.shootCooldown<=0 && d<650) {
            enemyShoot(e);
            e.shootCooldown=e.type==="boss"?1.1:1.7;
        }

        if(d<e.radius+player.radius) {
            hurtPlayer(e.damage);
        }
    }
}

// ---------------------------------------------
// OBJETOS Y OBJETIVOS
// ---------------------------------------------

function updateObjectives(dt) {
    cores.forEach(c=>{
        c.phase+=dt*3;

        if(distance(player,c)<player.radius+c.radius+3) {
            c.collected=true;
            energy++;
            score+=150;
            burst(c.x,c.y,COLORS.green,20);
            say("¡NÚCLEO DE ENERGÍA +150!");
            updateHUD();
        }
    });

    cores=cores.filter(c=>!c.collected);

    const sw=switches[0];

    if(sw && !sw.active && distance(player,sw)<42) {
        sw.active=true;
        burst(sw.x,sw.y,COLORS.green,25);
        say("¡INTERRUPTOR ACTIVADO!");
    }

    const allCores=cores.length===0;
    const switchOn=sw && sw.active;

    gate.open=allCores&&switchOn;

    if(gate.open) {
        ui.objective.textContent="SALIDA ABIERTA: llega a la zona verde.";
    } else {
        ui.objective.textContent=
            "NÚCLEOS: "+(energy)+" · RESTANTES: "+cores.length+
            " · INTERRUPTOR: "+(switchOn?"ACTIVO":"PENDIENTE");
    }

    if(gate.open && distance(player,gate)<gate.radius+player.radius) {
        finishLevel();
    }

    traps.forEach(t=>{
        t.phase+=dt;
        t.active=Math.sin(t.phase*1.3)>-.15;

        if(t.active && distance(player,t)<t.radius+player.radius) {
            hurtPlayer(10*dt);
        }
    });
}

function finishLevel() {
    if(!active)return;

    active=false;
    score+=500;
    updateHUD();

    if(level>=10) {
        showScreen(
            "🏆 ¡CAMPEÓN!",
            "Has completado las diez misiones. Puntuación final: "+score,
            "JUGAR DE NUEVO",
            startGame
        );
    } else {
        showScreen(
            "¡MISIÓN COMPLETADA!",
            "Has superado la arena "+level+". Obtienes 500 puntos de bonificación.",
            "SIGUIENTE MISIÓN",
            nextLevel
        );
    }
}

// ---------------------------------------------
// ACTUALIZACION PRINCIPAL
// ---------------------------------------------

function update(dt) {
    if(!active)return;

    player.cooldown=Math.max(0,player.cooldown-dt);
    player.dashCooldown=Math.max(0,player.dashCooldown-dt);
    player.shieldCooldown=Math.max(0,player.shieldCooldown-dt);
    player.shieldTime=Math.max(0,player.shieldTime-dt);
    player.invulnerable=Math.max(0,player.invulnerable-dt);

    let dx=0,dy=0;

    if(keys.ArrowUp||keys.w)dy--;
    if(keys.ArrowDown||keys.s)dy++;
    if(keys.ArrowLeft||keys.a)dx--;
    if(keys.ArrowRight||keys.d)dx++;

    const len=Math.hypot(dx,dy)||1;

    if(dx||dy) {
        dx/=len;
        dy/=len;
        player.angle=Math.atan2(dy,dx);
    }

    if(player.dashTime>0) {
        player.dashTime-=dt;
    } else {
        const speed=235;
        const targetX=dx*speed;
        const targetY=dy*speed;

        player.vx+=(targetX-player.vx)*Math.min(1,dt*12);
        player.vy+=(targetY-player.vy)*Math.min(1,dt*12);
    }

    moveEntity(
        player,
        player.vx*dt,
        player.vy*dt
    );

    if(keys.Space)shoot();
    if(keys.Shift && !keys.shiftPressed) {
        keys.shiftPressed=true;
        dash();
    }
    if(!keys.Shift)keys.shiftPressed=false;

    if(keys.e && !keys.ePressed) {
        keys.ePressed=true;
        shield();
    }
    if(!keys.e)keys.ePressed=false;

    updateEnemies(dt);
    updateBullets(dt);
    updateObjectives(dt);
    updateParticles(dt);

    if(messageTimer>0)messageTimer-=dt;
    else ui.status.textContent=
        player.shieldCooldown>0
            ?"ESCUDO: "+player.shieldCooldown.toFixed(1)+"s"
            :"SISTEMA ACTIVO";

    // Camara sigue al jugador
    camera.x=clamp(player.x-width/2,0,WORLD.w-width);
    camera.y=clamp(player.y-height/2,0,WORLD.h-height);

    lives=clamp(lives,0,100);
    updateHUD();
}

// ---------------------------------------------
// DIBUJO DEL MUNDO
// ---------------------------------------------

function resize() {
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;

    const dpr=Math.min(devicePixelRatio||1,2);

    width=rect.width;
    height=rect.height;

    canvas.width=Math.floor(width*dpr);
    canvas.height=Math.floor(height*dpr);

    ctx.setTransform(dpr,0,0,dpr,0,0);
}

function worldStart() {
    ctx.save();

    const sx=shake?rand(-shake,shake):0;
    const sy=shake?rand(-shake,shake):0;
    shake=Math.max(0,shake-.7);

    ctx.translate(-camera.x+sx,-camera.y+sy);
}

function drawBackground() {
    ctx.fillStyle="#091a2a";
    ctx.fillRect(0,0,WORLD.w,WORLD.h);

    // Suelo industrial
    ctx.strokeStyle="rgba(63,157,192,.13)";
    ctx.lineWidth=1;

    for(let x=0;x<WORLD.w;x+=60) {
        ctx.beginPath();
        ctx.moveTo(x,0);
        ctx.lineTo(x,WORLD.h);
        ctx.stroke();
    }

    for(let y=0;y<WORLD.h;y+=60) {
        ctx.beginPath();
        ctx.moveTo(0,y);
        ctx.lineTo(WORLD.w,y);
        ctx.stroke();
    }

    // Luces decorativas
    for(let i=0;i<20;i++) {
        const x=100+i*85;
        const y=80+(i%5)*240;

        ctx.fillStyle="rgba(0,210,255,.08)";
        ctx.beginPath();
        ctx.arc(x,y,35,0,Math.PI*2);
        ctx.fill();
    }
}

function drawWalls() {
    walls.forEach(w=>{
        ctx.fillStyle="#18394c";
        ctx.fillRect(w.x,w.y,w.w,w.h);

        ctx.fillStyle="#32677d";
        ctx.fillRect(w.x,w.y,w.w,5);
        ctx.fillRect(w.x,w.y,w.w,2);

        ctx.strokeStyle="#0a1724";
        ctx.strokeRect(w.x,w.y,w.w,w.h);
    });
}

function drawPlayer() {
    const p=player;

    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.rotate(p.angle);

    // Sombra
    ctx.fillStyle="#0008";
    ctx.beginPath();
    ctx.ellipse(0,8,25,17,0,0,Math.PI*2);
    ctx.fill();

    // Impulso
    if(p.dashTime>0) {
        ctx.fillStyle="#36dfff88";
        ctx.beginPath();
        ctx.ellipse(-28,0,35,12,0,0,Math.PI*2);
        ctx.fill();
    }

    // Escudo
    if(p.shieldTime>0) {
        ctx.strokeStyle="#c17aff";
        ctx.lineWidth=5;
        ctx.shadowColor="#bc69ff";
        ctx.shadowBlur=20;
        ctx.beginPath();
        ctx.arc(0,0,34,0,Math.PI*2);
        ctx.stroke();
    }

    // Cuerpo
    ctx.shadowColor=COLORS.cyan;
    ctx.shadowBlur=20;
    ctx.fillStyle="#16a9ce";

    ctx.beginPath();
    ctx.roundRect(-19,-17,38,34,9);
    ctx.fill();

    ctx.shadowBlur=0;

    ctx.fillStyle="#a9faff";
    ctx.fillRect(-8,-9,19,18);

    // Visor frontal
    ctx.fillStyle="#041927";
    ctx.fillRect(5,-7,12,14);

    ctx.fillStyle="#fff";
    ctx.fillRect(9,-4,4,8);

    // Cañon
    ctx.fillStyle="#8bf6ff";
    ctx.fillRect(13,-5,22,10);

    ctx.restore();

    // Parpadeo de daño
    if(p.invulnerable>0) {
        ctx.strokeStyle="#ffffff";
        ctx.lineWidth=3;
        ctx.beginPath();
        ctx.arc(p.x,p.y,29,0,Math.PI*2);
        ctx.stroke();
    }
}

function drawEnemy(e) {
    ctx.save();
    ctx.translate(e.x,e.y);

    const pulse=1+Math.sin(elapsed*5+e.phase)*.06;

    ctx.scale(pulse,pulse);

    ctx.shadowColor=e.color;
    ctx.shadowBlur=18;

    ctx.fillStyle="#050d17";
    ctx.beginPath();
    ctx.ellipse(0,7,e.r*1.25,e.r*.9,0,0,Math.PI*2);
    ctx.fill();

    ctx.fillStyle=e.hit>0?"#ffffff":e.color;

    ctx.beginPath();
    if(e.type==="tank"||e.type==="boss") {
        ctx.roundRect(-e.r,-e.r,e.r*2,e.r*2,9);
    } else {
        ctx.arc(0,0,e.r,0,Math.PI*2);
    }
    ctx.fill();

    ctx.shadowBlur=0;

    ctx.fillStyle="#111c2b";
    ctx.fillRect(-e.r*.6,-5,e.r*1.2,10);

    ctx.fillStyle="#fff";
    ctx.fillRect(-e.r*.35,-2,5,4);
    ctx.fillRect(e.r*.12,-2,5,4);

    ctx.restore();

    // Barra de vida
    const bar=e.r*2.2;

    ctx.fillStyle="#361a28";
    ctx.fillRect(e.x-bar/2,e.y-e.r-12,bar,5);

    ctx.fillStyle=e.type==="boss"?"#ff315e":"#63ff9a";
    ctx.fillRect(
        e.x-bar/2,e.y-e.r-12,
        bar*clamp(e.hp/e.maxHp,0,1),5
    );
}

function drawCores() {
    cores.forEach(c=>{
        const float=Math.sin(elapsed*4+c.phase)*5;

        ctx.save();
        ctx.translate(c.x,c.y+float);
        ctx.rotate(elapsed*1.4);

        ctx.shadowColor=COLORS.green;
        ctx.shadowBlur=22;
        ctx.fillStyle=COLORS.green;

        ctx.beginPath();
        ctx.moveTo(0,-16);
        ctx.lineTo(12,0);
        ctx.lineTo(0,16);
        ctx.lineTo(-12,0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    });
}

function drawTraps() {
    traps.forEach(t=>{
        const danger=t.active;

        ctx.save();

        ctx.strokeStyle=danger?"#ff4d72":"#416c80";
        ctx.fillStyle=danger?"#ff426e22":"#4b8ca322";
        ctx.lineWidth=3;

        ctx.beginPath();
        ctx.arc(t.x,t.y,t.radius,0,Math.PI*2);
        ctx.fill();
        ctx.stroke();

        if(danger) {
            ctx.shadowColor="#ff426e";
            ctx.shadowBlur=18;
            ctx.beginPath();
            ctx.moveTo(t.x-t.radius*.5,t.y);
            ctx.lineTo(t.x+t.radius*.5,t.y);
            ctx.stroke();
        }

        ctx.restore();
    });
}

function drawSwitches() {
    switches.forEach(s=>{
        ctx.save();
        ctx.translate(s.x,s.y);

        ctx.shadowColor=s.active?COLORS.green:COLORS.orange;
        ctx.shadowBlur=20;

        ctx.fillStyle=s.active?COLORS.green:COLORS.orange;
        ctx.beginPath();
        ctx.arc(0,0,16,0,Math.PI*2);
        ctx.fill();

        ctx.fillStyle="#08202c";
        ctx.fillRect(-4,-9,8,18);

        ctx.restore();
    });
}

function drawGate() {
    ctx.save();

    ctx.translate(gate.x,gate.y);
    ctx.shadowColor=gate.open?COLORS.green:COLORS.red;
    ctx.shadowBlur=25;

    ctx.strokeStyle=gate.open?COLORS.green:COLORS.red;
    ctx.lineWidth=8;

    ctx.beginPath();
    ctx.arc(0,0,gate.radius,0,Math.PI*2);
    ctx.stroke();

    ctx.fillStyle=gate.open?"#50ff9b22":"#ff456622";
    ctx.beginPath();
    ctx.arc(0,0,gate.radius-5,0,Math.PI*2);
    ctx.fill();

    ctx.restore();
}

function drawProjectiles() {
    bullets.forEach(b=>{
        ctx.fillStyle=COLORS.cyan;
        ctx.shadowColor=COLORS.cyan;
        ctx.shadowBlur=15;

        ctx.beginPath();
        ctx.arc(b.x,b.y,b.radius,0,Math.PI*2);
        ctx.fill();
    });

    enemyBullets.forEach(b=>{
        ctx.fillStyle=COLORS.red;
        ctx.shadowColor=COLORS.red;
        ctx.shadowBlur=15;

        ctx.beginPath();
        ctx.arc(b.x,b.y,b.radius,0,Math.PI*2);
        ctx.fill();
    });

    ctx.shadowBlur=0;
}

function drawParticles() {
    particles.forEach(p=>{
        ctx.globalAlpha=clamp(p.life/p.max,0,1);
        ctx.fillStyle=p.color;

        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fill();
    });

    ctx.globalAlpha=1;
}

function render() {
    ctx.clearRect(0,0,width,height);

    ctx.fillStyle="#061321";
    ctx.fillRect(0,0,width,height);

    worldStart();

    drawBackground();
    drawTraps();
    drawWalls();
    drawCores();
    drawSwitches();
    drawGate();

    enemies.forEach(drawEnemy);

    drawProjectiles();
    drawPlayer();
    drawParticles();

    ctx.restore();

    // Mira de apuntado
    if(active) {
        const cx=width/2;
        const cy=height/2;

        ctx.strokeStyle="#aafaff88";
        ctx.lineWidth=1;

        ctx.beginPath();
        ctx.arc(cx,cy,34,0,Math.PI*2);
        ctx.stroke();
    }
}

// ---------------------------------------------
// BUCLE DE ANIMACION
// ---------------------------------------------

function loop(now) {
    const dt=Math.min((now-lastTime)/1000||0,.035);
    lastTime=now;
    elapsed+=dt;

    update(dt);

    if(!width||!height)resize();
    render();

    raf=requestAnimationFrame(loop);
}

// ---------------------------------------------
// CONTROLES
// ---------------------------------------------

function onKeyDown(e) {
    const allowed=[
        "ArrowUp","ArrowDown","ArrowLeft","ArrowRight",
        " ","Shift","w","a","s","d","W","A","S","D","e","E"
    ];

    if(allowed.includes(e.key))e.preventDefault();

    if(e.key===" ")keys.Space=true;
    else if(e.key==="Shift")keys.Shift=true;
    else if(e.key==="e"||e.key==="E")keys.e=true;
    else keys[e.key]=true;
}

function onKeyUp(e) {
    if(e.key===" ")keys.Space=false;
    else if(e.key==="Shift")keys.Shift=false;
    else if(e.key==="e"||e.key==="E")keys.e=false;
    else keys[e.key]=false;
}

window.addEventListener("keydown",onKeyDown);
window.addEventListener("keyup",onKeyUp);

app.querySelectorAll("[data-key]").forEach(button=>{
    const key=button.dataset.key;

    const map={
        up:"ArrowUp",
        down:"ArrowDown",
        left:"ArrowLeft",
        right:"ArrowRight"
    };

    const k=map[key];

    button.addEventListener("pointerdown",e=>{
        e.preventDefault();
        keys[k]=true;
    });

    ["pointerup","pointerleave","pointercancel"].forEach(event=>{
        button.addEventListener(event,()=>keys[k]=false);
    });
});

$("#ds-shoot").addEventListener("pointerdown",()=>{
    keys.Space=true;
});
["pointerup","pointerleave","pointercancel"].forEach(event=>{
    $("#ds-shoot").addEventListener(event,()=>keys.Space=false);
});

$("#ds-dash").addEventListener("click",dash);
$("#ds-shield").addEventListener("click",shield);

// ---------------------------------------------
// INICIO Y PROGRESION
// ---------------------------------------------

function startGame() {
    level=1;
    score=0;
    makeArena();

    active=true;
    ended=false;

    ui.overlay.style.display="none";
    say("¡MISIÓN INICIADA! Elimina enemigos y busca los núcleos.");
    updateHUD();
}

function nextLevel() {
    level++;

    makeArena();

    active=true;
    ui.overlay.style.display="none";

    say("MISIÓN "+level+" INICIADA");
}

if("ResizeObserver" in window) {
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
} else {
    window.addEventListener("resize",resize);
}

resize();
makeArena();

showScreen(
    "⚡ DESAFÍO ESTRATÉGICO",
    "Combate en una arena futurista. Destruye robots, recoge núcleos, activa el interruptor y escapa. Usa disparos, impulso y escudo para sobrevivir.",
    "INICIAR MISIÓN",
    startGame
);

cancelAnimationFrame(raf);
raf=requestAnimationFrame(loop);

})();
