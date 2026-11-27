document.addEventListener("DOMContentLoaded", () => {

    const formulario =
        document.getElementById("form-dna");


    // ==========================================
    // RECUPERAR PERFIL DEL PASO 1
    // ==========================================

    let perfil = {};

    const perfilGuardado =
        localStorage.getItem("playerProfile");


    if (perfilGuardado) {

        try {

            perfil = JSON.parse(perfilGuardado);

        } catch (error) {

            console.error(
                "Error leyendo playerProfile",
                error
            );

            perfil = {};
        }

    }

    const generosGuardados =
        localStorage.getItem("gamemind_genres");

    if (generosGuardados) {

        try {

            const generos = JSON.parse(generosGuardados);

            if (
                !Array.isArray(generos) ||
                generos.some(genero => typeof genero !== "string")
            ) {
                throw new Error("La selección de géneros no es válida.");
            }

            const nombresGeneros = {
                accion: "Acción",
                aventura: "Aventura",
                puzzles: "Puzzles",
                carreras: "Carreras",
                rpg: "RPG / Rol",
                estrategia: "Estrategia",
                terror: "Terror",
                deportes: "Deportes"
            };

            perfil.generos = generos.map(
                genero => nombresGeneros[genero] || genero
            );

            localStorage.removeItem("gamemind_genres");

        } catch (error) {

            console.error(
                "Error leyendo gamemind_genres",
                error
            );

        }

    }


    /*
     * Si no hay géneros, significa que
     * el usuario entró directamente a ADN.
     */

    if (
        !perfil.generos ||
        perfil.generos.length === 0
    ) {

        console.warn(
            "No existen géneros seleccionados."
        );

    }


    // ==========================================
    // RITMO
    // ==========================================

    const ritmo =
        document.getElementById("dna-ritmo");

    const ritmoValue =
        document.getElementById("ritmo-value");


    function actualizarRitmo() {

        const valor =
            Number(ritmo.value);

        let texto = "";

        switch (valor) {

            case 1:
                texto = "Muy relajado";
                break;

            case 2:
                texto = "Relajado";
                break;

            case 3:
                texto = "Equilibrado";
                break;

            case 4:
                texto = "Rápido";
                break;

            case 5:
                texto = "Frenético";
                break;

            default:
                texto = "Equilibrado";
        }


        ritmoValue.textContent = texto;
    }


    if (ritmo) {

        ritmo.addEventListener(
            "input",
            actualizarRitmo
        );

        actualizarRitmo();
    }


    // ==========================================
    // FOCO
    // ==========================================

    const foco =
        document.getElementById("dna-foco");

    const focoValue =
        document.getElementById("foco-value");


    function actualizarFoco() {

        const valor =
            Number(foco.value);

        let texto = "";

        switch (valor) {

            case 1:
                texto = "Principalmente historia";
                break;

            case 2:
                texto = "Historia";
                break;

            case 3:
                texto = "Mixto";
                break;

            case 4:
                texto = "Gameplay";
                break;

            case 5:
                texto = "Principalmente gameplay";
                break;

            default:
                texto = "Mixto";
        }


        focoValue.textContent = texto;
    }


    if (foco) {

        foco.addEventListener(
            "input",
            actualizarFoco
        );

        actualizarFoco();
    }


    // ==========================================
    // ESTADO / OBJETIVOS
    // ==========================================

    const botonesTags =
        document.querySelectorAll(
            "#dna-tags .tag-btn"
        );


    let tagsSeleccionados = [];


    botonesTags.forEach(boton => {

        boton.addEventListener(
            "click",
            () => {

                const tag =
                    boton.dataset.tag;


                boton.classList.toggle(
                    "selected"
                );


                if (
                    boton.classList.contains(
                        "selected"
                    )
                ) {

                    if (
                        !tagsSeleccionados.includes(
                            tag
                        )
                    ) {

                        tagsSeleccionados.push(tag);
                    }

                } else {

                    tagsSeleccionados =
                        tagsSeleccionados.filter(
                            elemento =>
                                elemento !== tag
                        );
                }


                console.log(
                    "Objetivos:",
                    tagsSeleccionados
                );

            }
        );

    });


    // ==========================================
    // EXCLUSIONES
    // ==========================================

    const botonesExclusion =
        document.querySelectorAll(
            "#dna-exclusiones .tag-exclude"
        );


    let exclusiones = [];


    botonesExclusion.forEach(boton => {

        boton.addEventListener(
            "click",
            () => {

                const exclusion =
                    boton.dataset.exclude;


                boton.classList.toggle(
                    "selected"
                );


                if (
                    boton.classList.contains(
                        "selected"
                    )
                ) {

                    if (
                        !exclusiones.includes(
                            exclusion
                        )
                    ) {

                        exclusiones.push(
                            exclusion
                        );
                    }

                } else {

                    exclusiones =
                        exclusiones.filter(
                            elemento =>
                                elemento !== exclusion
                        );
                }


                console.log(
                    "Exclusiones:",
                    exclusiones
                );

            }
        );

    });


    // ==========================================
    // GUARDAR ADN
    // ==========================================

    if (formulario) {

        formulario.addEventListener(
            "submit",
            event => {

                event.preventDefault();


                // ==================================
                // AGREGAR DATOS
                // ==================================

                perfil.ritmo =
                    Number(ritmo.value);


                perfil.ritmoTexto =
                    ritmoValue.textContent;


                perfil.foco =
                    Number(foco.value);


                perfil.focoTexto =
                    focoValue.textContent;


                perfil.tags =
                    tagsSeleccionados;


                perfil.exclusiones =
                    exclusiones;


                // ==================================
                // GUARDAR
                // ==================================

                localStorage.setItem(
                    "playerProfile",
                    JSON.stringify(perfil)
                );


                console.log(
                    "================================"
                );

                console.log(
                    "PERFIL COMPLETO:"
                );

                console.log(perfil);

                console.log(
                    "================================"
                );


                // ==================================
                // IR AL CATÁLOGO
                // ==================================

                window.location.href =
                    "home.html";

            }
        );

    }

});