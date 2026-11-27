document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ELEMENTOS
    // ==========================================

    const contenedor =
        document.getElementById("juegos-container");

    const perfilResumen =
        document.getElementById("perfil-resumen");


    // ==========================================
    // COMPROBAR ELEMENTOS
    // ==========================================

    if (!contenedor) {

        console.error(
            "No existe el elemento #juegos-container"
        );

        return;
    }


    // ==========================================
    // RECUPERAR PERFIL
    // ==========================================

    const perfilGuardado =
        localStorage.getItem("playerProfile");


    if (!perfilGuardado) {

        console.warn(
            "No existe playerProfile."
        );


        contenedor.innerHTML = `

            <div class="sin-juegos">

                <h3>
                    No encontramos tu perfil
                </h3>

                <p>
                    Primero necesitamos conocer
                    tus preferencias.
                </p>

                <a href="index.html">
                    Crear mi perfil
                </a>

            </div>

        `;

        return;
    }


    // ==========================================
    // CONVERTIR PERFIL
    // ==========================================

    let perfil;


    try {

        perfil =
            JSON.parse(perfilGuardado);

    } catch (error) {

        console.error(
            "Error al leer playerProfile:",
            error
        );


        contenedor.innerHTML = `

            <div class="error">

                <h3>
                    ⚠️ Error en el perfil
                </h3>

                <p>
                    No se pudo leer la información
                    de tus preferencias.
                </p>

            </div>

        `;

        return;
    }


    console.log(
        "PERFIL:",
        perfil
    );


    // ==========================================
    // MOSTRAR PERFIL
    // ==========================================

    mostrarPerfil(perfil);


    // ==========================================
    // CARGAR JUEGOS
    // ==========================================

    fetch("data/juegos.json")

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    "No se pudo cargar juegos.json"
                );

            }

            return response.json();

        })


        .then(juegos => {

            console.log(
                "JUEGOS DISPONIBLES:",
                juegos
            );


            // ==================================
            // RECOMENDAR
            // ==================================

            const juegosRecomendados =
                recomendarJuegos(
                    juegos,
                    perfil
                );


            console.log(
                "JUEGOS RECOMENDADOS:",
                juegosRecomendados
            );


            // ==================================
            // MOSTRAR
            // ==================================

            mostrarJuegos(
                juegosRecomendados
            );

        })


        .catch(error => {

            console.error(
                error
            );


            contenedor.innerHTML = `

                <div class="error">

                    <h3>
                        ⚠️ Error
                    </h3>

                    <p>
                        No se pudieron cargar
                        los juegos.
                    </p>

                </div>

            `;

        });

});


// ==================================================
// NORMALIZAR TEXTO
// ==================================================

function normalizarTexto(texto) {

    if (!texto) {
        return "";
    }


    return texto
        .toString()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}


// ==================================================
// MOSTRAR PERFIL
// ==================================================

function mostrarPerfil(perfil) {

    const contenedor =
        document.getElementById(
            "perfil-resumen"
        );


    if (!contenedor) {
        return;
    }


    const generos =
        perfil.generos || [];


    const tags =
        perfil.tags || [];


    const exclusiones =
        perfil.exclusiones || [];


    contenedor.innerHTML = `

        <div class="perfil-dato">

            <strong>
                🎮 Géneros
            </strong>

            <p>
                ${
                    generos.length
                        ? generos.join(" · ")
                        : "No seleccionados"
                }
            </p>

        </div>


        <div class="perfil-dato">

            <strong>
                ⚡ Ritmo
            </strong>

            <p>
                ${
                    perfil.ritmoTexto ||
                    "Equilibrado"
                }
            </p>

        </div>


        <div class="perfil-dato">

            <strong>
                🎯 Foco
            </strong>

            <p>
                ${
                    perfil.focoTexto ||
                    "Mixto"
                }
            </p>

        </div>


        <div class="perfil-dato">

            <strong>
                😊 Buscas
            </strong>

            <p>
                ${
                    tags.length
                        ? tags.join(" · ")
                        : "Sin preferencia"
                }
            </p>

        </div>


        ${
            exclusiones.length
                ? `

                    <div class="perfil-dato">

                        <strong>
                            🚫 No quieres
                        </strong>

                        <p>
                            ${exclusiones.join(" · ")}
                        </p>

                    </div>

                `
                : ""
        }

    `;

}


// ==================================================
// RECOMENDAR JUEGOS
// ==================================================

function recomendarJuegos(
    juegos,
    perfil
) {

    const generos =
        perfil.generos || [];


    const tags =
        perfil.tags || [];


    const exclusiones =
        perfil.exclusiones || [];


    const resultados = [];


    // ==========================================
    // RECORRER TODOS LOS JUEGOS
    // ==========================================

    juegos.forEach(juego => {


        // ======================================
        // SEGURIDAD
        // ======================================

        const generosJuego =
            juego.generos || [];


        const tagsJuego =
            juego.tags || [];


        // ======================================
        // EXCLUSIONES
        // ======================================

        const estaExcluido =
            generosJuego.some(generoJuego => {

                const generoNormalizado =
                    normalizarTexto(
                        generoJuego
                    );


                return exclusiones.some(
                    exclusion => {

                        const exclusionNormalizada =
                            normalizarTexto(
                                exclusion
                            );


                        return (
                            generoNormalizado
                                .includes(
                                    exclusionNormalizada
                                )
                        );

                    }
                );

            });


        // Si está excluido,
        // no lo recomendamos.

        if (estaExcluido) {

            return;

        }


        // ======================================
        // PUNTUACIÓN INICIAL
        // ======================================

        let puntos = 0;


        // ======================================
        // GÉNEROS
        // ======================================

        generosJuego.forEach(generoJuego => {

            const generoNormalizado =
                normalizarTexto(
                    generoJuego
                );


            const coincideGenero =
                generos.some(
                    generoSeleccionado => {

                        const seleccionadoNormalizado =
                            normalizarTexto(
                                generoSeleccionado
                            );


                        return (
                            seleccionadoNormalizado ===
                            generoNormalizado
                        );

                    }
                );


            if (coincideGenero) {

                puntos += 5;

            }

        });


        // ======================================
        // RITMO
        // ======================================

        const ritmoJuego =
            normalizarTexto(
                juego.ritmo
            );


        const ritmoPerfil =
            obtenerRitmo(
                perfil.ritmo
            );


        if (
            ritmoJuego ===
            ritmoPerfil
        ) {

            puntos += 3;

        }


        // ======================================
        // FOCO
        // ======================================

        const focoJuego =
            normalizarTexto(
                juego.foco
            );


        const focoPerfil =
            obtenerFoco(
                perfil.foco
            );


        if (
            focoJuego ===
            focoPerfil
        ) {

            puntos += 2;

        }


        // ======================================
        // TAGS
        // ======================================

        tagsJuego.forEach(tagJuego => {

            const tagNormalizado =
                normalizarTexto(
                    tagJuego
                );


            const coincideTag =
                tags.some(
                    tagPerfil => {

                        return (
                            normalizarTexto(
                                tagPerfil
                            ) ===
                            tagNormalizado
                        );

                    }
                );


            if (coincideTag) {

                puntos += 3;

            }

        });


        // ======================================
        // GUARDAR RESULTADO
        // ======================================

        if (puntos > 0) {

            resultados.push({

                juego: juego,

                puntos: puntos

            });

        }

    });


    // ==========================================
    // ORDENAR DE MAYOR A MENOR
    // ==========================================

    resultados.sort(
        (a, b) =>
            b.puntos - a.puntos
    );


    return resultados;

}


// ==================================================
// OBTENER RITMO
// ==================================================

function obtenerRitmo(valor) {

    const numero =
        Number(valor);


    if (numero <= 2) {

        return "relajado";

    }


    if (numero === 3) {

        return "equilibrado";

    }


    if (numero >= 4) {

        return "rapido";

    }


    return "equilibrado";

}


// ==================================================
// OBTENER FOCO
// ==================================================

function obtenerFoco(valor) {

    const numero =
        Number(valor);


    if (numero <= 2) {

        return "historia";

    }


    if (numero === 3) {

        return "mixto";

    }


    if (numero >= 4) {

        return "gameplay";

    }


    return "mixto";

}


// ==================================================
// MOSTRAR JUEGOS
// ==================================================

function mostrarJuegos(resultados) {

    const contenedor =
        document.getElementById(
            "juegos-container"
        );


    if (!contenedor) {

        return;

    }


    // ==========================================
    // SIN RESULTADOS
    // ==========================================

    if (
        !resultados ||
        resultados.length === 0
    ) {

        contenedor.innerHTML = `

            <div class="sin-juegos">

                <h3>
                    😕 No encontramos coincidencias
                </h3>

                <p>
                    Prueba modificando tus
                    preferencias.
                </p>

                <a href="index.html">
                    Cambiar preferencias
                </a>

            </div>

        `;

        return;

    }


    // ==========================================
    // LIMPIAR
    // ==========================================

    contenedor.innerHTML = "";


    // ==========================================
    // CREAR TARJETAS
    // ==========================================

    resultados.forEach(resultado => {

        const juego =
            resultado.juego;


        const tarjeta =
            document.createElement(
                "article"
            );


        tarjeta.className =
            "juego-card";


        // ======================================
        // HTML DE LA TARJETA
        // ======================================

        tarjeta.innerHTML = `

            <div class="juego-imagen">

                <img
                    src="${juego.imagen}"
                    alt="${juego.nombre}"
                    loading="lazy"
                    onerror="
                        this.style.display='none'
                    "
                >

            </div>


            <div class="juego-info">

                <span class="juego-dificultad">

                    ${juego.dificultad}

                </span>


                <h3>

                    ${juego.nombre}

                </h3>


                <p>

                    ${juego.descripcion}

                </p>


                <div class="juego-datos">

                    <span>

                        ${
                            juego.niveles === "Infinito"
                                ? "🏁 Partida infinita"
                                : "🎯 " + juego.niveles + " niveles"
                        }

                    </span>


                    <span>

                        🏆
                        ${juego.recompensa}
                        XP

                    </span>

                </div>


                <div class="coincidencia">

                    ⭐ Coincidencia:
                    ${resultado.puntos}

                </div>


                <button
                    class="btn-jugar"
                    type="button"
                >

                    🎮 Jugar

                </button>

            </div>

        `;


        // ======================================
        // BOTÓN JUGAR
        // ======================================

        const boton =
            tarjeta.querySelector(
                ".btn-jugar"
            );


        boton.addEventListener(
            "click",
            () => {

                abrirJuego(
                    juego.id
                );

            }
        );


        // ======================================
        // AGREGAR TARJETA
        // ======================================

        contenedor.appendChild(
            tarjeta
        );

    });

}


// ==================================================
// ABRIR JUEGO
// ==================================================

function abrirJuego(id) {

    console.log("ID DEL JUEGO SELECCIONADO:", id);

    if (!id) {
        console.error("El juego no tiene ID.");
        return;
    }

    const destino =
        `juego.html?id=${encodeURIComponent(id)}`;

    console.log("DESTINO:", destino);

    window.location.href = destino;

}