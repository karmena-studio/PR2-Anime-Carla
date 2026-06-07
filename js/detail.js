/**
 * detail.js - Página de detalle de un anime
 * Muestra toda la información del anime seleccionado (desde caché localStorage).
 */

let currentUser = null;

// Comprobar sesión
const storedUsername = localStorage.getItem(CURRENT_USER_KEY);
if (!storedUsername) {
    window.location.href = "index.html";
}

if (storedUsername) {
    currentUser = new User();
    currentUser.loadFromStorage(storedUsername);
}

// DOM
const detailContainer = document.querySelector("#detailContainer");
const backButton      = document.querySelector("#backButton");

// Parseo manual de window.location.search con split()
const searchStr   = window.location.search.slice(1);
const searchParts = searchStr.split("&");
let malId = null;
for (let i = 0; i < searchParts.length; i++) {
    const pair = searchParts[i].split("=");
    if (pair[0] === "id") {
        malId = parseInt(pair[1]);
        break;
    }
}

function showLoader(visible) {
    const loader = document.querySelector("#loader");
    if (loader) loader.style.display = visible ? "flex" : "none";
}

/**
 * Busca el anime en la caché de localStorage y devuelve una instancia Anime.
 */
function findAnimeInCache(id) {
    const cached = JSON.parse(localStorage.getItem(ANIME_CACHE_KEY));
    if (!cached) return null;
    const data = cached.data.find(function (a) { return a.malId === id; });
    if (!data) return null;
    return new Anime(
        data.malId, data.title, data.titleJapanese, data.synopsis, data.imageUrl,
        data.type, data.episodes, data.status, data.score, data.genres,
        data.studios, data.aired, data.popularity, data.rank
    );
}

/**
 * Construye y muestra el contenido del detalle usando DOM.
 */
function renderDetail(anime) {
    detailContainer.innerHTML = "";

    const coverSection = document.createElement("div");
    coverSection.classList.add("detail-cover");

    const img = document.createElement("img");
    img.src = anime.imageUrl || "";
    img.alt = anime.title;
    coverSection.appendChild(img);

    // Botones de lista
    const actionsDiv = document.createElement("div");
    actionsDiv.classList.add("detail-actions");
    actionsDiv.appendChild(createListButton(anime, LIST_KEYS.watching,    LIST_LABELS.watching));
    actionsDiv.appendChild(createListButton(anime, LIST_KEYS.planToWatch, LIST_LABELS.planToWatch));
    coverSection.appendChild(actionsDiv);

    const infoSection = document.createElement("div");
    infoSection.classList.add("detail-info");

    // Títulos
    const titleEl = document.createElement("h1");
    titleEl.textContent = anime.title;
    infoSection.appendChild(titleEl);

    if (anime.titleJapanese) {
        const titleJa = document.createElement("p");
        titleJa.classList.add("title-japanese");
        titleJa.textContent = anime.titleJapanese;
        infoSection.appendChild(titleJa);
    }

    // Campos informativos
    function addField(label, value) {
        if (value === null || value === undefined || value === "") return;
        const p = document.createElement("p");
        p.classList.add("detail-field");
        const strong = document.createElement("strong");
        strong.textContent = label + ": ";
        p.appendChild(strong);
        p.appendChild(document.createTextNode(value));
        infoSection.appendChild(p);
    }

    addField("Tipo",        anime.type);
    addField("Episodios",   anime.episodes);
    addField("Estado",      anime.status);
    addField("Puntuación",  anime.score ? "★ " + anime.score : null);
    addField("Géneros",     Array.isArray(anime.genres)  ? anime.genres.join(", ")  : "");
    addField("Estudios",    Array.isArray(anime.studios) ? anime.studios.join(", ") : "");
    addField("Emisión",     anime.aired);
    addField("Popularidad", anime.popularity ? "#" + anime.popularity : null);
    addField("Ranking",     anime.rank       ? "#" + anime.rank       : null);

    // Sinopsis
    if (anime.synopsis) {
        const synTitle = document.createElement("h2");
        synTitle.textContent = "Sinopsis";
        infoSection.appendChild(synTitle);

        const synopsis = document.createElement("p");
        synopsis.classList.add("synopsis");
        synopsis.textContent = anime.synopsis;
        infoSection.appendChild(synopsis);
    }

    detailContainer.appendChild(coverSection);
    detailContainer.appendChild(infoSection);
}

/**
 * Botón de añadir/eliminar de lista (reutilizado de anime.js).
 */
function createListButton(anime, listKey, listLabel) {
    const btn = document.createElement("button");
    btn.setAttribute("type", "button");
    btn.classList.add("btn-list");

    function updateButton() {
        const inList = currentUser[listKey].items.find(function (item) {
            return item.malId === anime.malId;
        });
        btn.textContent = inList ? "− " + listLabel : "+ " + listLabel;
        btn.classList.toggle("btn-list--active", !!inList);
    }
    updateButton();

    btn.addEventListener("click", function () {
        const inList = currentUser[listKey].items.find(function (item) {
            return item.malId === anime.malId;
        });
        if (inList) {
            currentUser[listKey].removeAnime(anime.malId);
            alert('"' + anime.title + '" eliminado de "' + listLabel + '".');
        } else {
            const countBefore = currentUser[listKey].items.length;
            currentUser[listKey].addAnime(anime);
            if (currentUser[listKey].items.length > countBefore) {
                alert('"' + anime.title + '" añadido a "' + listLabel + '".');
            }
        }
        currentUser.update();
        updateButton();
        updateMenuCounters();
    });

    return btn;
}

backButton.addEventListener("click", function () {
    window.location.href = "anime.html";
});

// Inicializar
if (currentUser) {
    showLoader(true);
    const anime = findAnimeInCache(malId);
    showLoader(false);

    if (anime) {
        renderDetail(anime);
    } else {
        detailContainer.innerHTML =
            '<p class="no-results">Anime no encontrado. <a href="anime.html">Volver al catálogo</a></p>';
    }
}
