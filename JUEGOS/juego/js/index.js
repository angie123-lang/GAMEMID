const genreCards =
    document.querySelectorAll(".genre-card");

const selectedCount =
    document.getElementById("selected-count");

const continueButton =
    document.getElementById("continue-button");


let selectedGenres = [];


/* =========================================================
   SELECCIONAR GENEROS
========================================================= */

genreCards.forEach(card => {

    card.addEventListener("click", () => {

        const genre =
            card.dataset.genre;


        if (selectedGenres.includes(genre)) {

            selectedGenres =
                selectedGenres.filter(
                    item => item !== genre
                );

            card.classList.remove("selected");

        } else {

            selectedGenres.push(genre);

            card.classList.add("selected");

        }


        updateSelection();

    });

});


/* =========================================================
   ACTUALIZAR CONTADOR
========================================================= */

function updateSelection() {

    const cantidad =
        selectedGenres.length;


    selectedCount.textContent =
        cantidad === 0

            ? "0 géneros seleccionados"

            : cantidad === 1

                ? "1 género seleccionado"

                : `${cantidad} géneros seleccionados`;


    continueButton.disabled =
        cantidad === 0;

}


/* =========================================================
   SIGUIENTE
========================================================= */

continueButton.addEventListener(
    "click",
    () => {

        localStorage.setItem(
            "gamemind_genres",
            JSON.stringify(selectedGenres)
        );


        window.location.href =
            "adn.html";

    }
);
/* =========================================================
   EFECTO VISUAL DE SELECCIÓN
========================================================= */

document
    .querySelectorAll(".genre-option")
    .forEach(opcion => {

        const checkbox =
            opcion.querySelector("input");


        checkbox.addEventListener(
            "change",
            function () {

                if (this.checked) {

                    opcion.classList.add(
                        "selected"
                    );

                }

                else {

                    opcion.classList.remove(
                        "selected"
                    );

                }

            }
        );

    });