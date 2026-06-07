/**
 * anime.js - Página principal de índice de anime
 * Gestiona la carga desde la API/caché, filtros, paginación y listas.
 */

// Mapeo de valores del filtro HTML → valores que devuelve la API
const STATUS_MAP = {
    airing:   "Airing",
    complete: "Finished Airing",
    upcoming: "Not yet aired"
};

/* =====================================================
   Estado de la aplicación
===================================================== */
let allAnime = [];
let filteredAnime = [];
let displayedCount = 0;
let selectedGenres = [];   // géneros activos (array de strings)
let currentSort = "popularity";
let currentUser = null;

/* =====================================================
   Comprobar sesión
===================================================== */
const storedUsername = localStorage.getItem(CURRENT_USER_KEY);
if (!storedUsername) {
    window.location.href = "index.html";
}

if (storedUsername) {
    // Cargar datos del usuario desde localStorage
    currentUser = new User();
    currentUser.loadFromStorage(storedUsername);
}

/* =====================================================
   Inicialización
===================================================== */
document.addEventListener("DOMContentLoaded", async () => {
    if (!currentUser) return;

    showLoader(true);
    allAnime = await loadAnimeList();
    showLoader(false);
    if (!allAnime) return;

    buildGenreFilters();
    restoreFilters();
    applyFiltersAndRender();

    // Búsqueda por título en tiempo real
    document.getElementById("searchInput").addEventListener("input", applyFiltersAndRender);

    // Filtros de tipo, estado y puntuación
    document.getElementById("typeFilter").addEventListener("change", applyFiltersAndRender);
    document.getElementById("statusFilter").addEventListener("change", applyFiltersAndRender);
    document.getElementById("minScoreFilter").addEventListener("change", applyFiltersAndRender);

    // Limpiar filtros
    document.getElementById("clearFiltersBtn").addEventListener("click", () => {
        selectedGenres = [];
        document.getElementById("searchInput").value    = "";
        document.getElementById("typeFilter").value     = "";
        document.getElementById("statusFilter").value   = "";
        document.getElementById("minScoreFilter").value = "";
        currentSort = "popularity";
        document.querySelectorAll(".btn-sort").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.sort === "popularity");
        });
        updateGenreTagStyles();
        applyFiltersAndRender();
    });

    // Botones de ordenamiento
    document.querySelectorAll(".btn-sort").forEach((btn) => {
        btn.addEventListener("click", () => {
            currentSort = btn.dataset.sort;
            document.querySelectorAll(".btn-sort").forEach((b) => {
                b.classList.remove("active");
            });
            btn.classList.add("active");
            applyFiltersAndRender();
        });
    });

    // Botón cargar más
    document.getElementById("loadMoreBtn").addEventListener("click", () => {
        showMoreAnime();
    });
});

/* =====================================================
   Carga de datos (API + caché localStorage)
===================================================== */

async function loadAnimeList() {
    const cached = JSON.parse(localStorage.getItem(ANIME_CACHE_KEY));
    if (cached) {
        const ageHours = (Date.now() - cached.timestamp) / (1000 * 60 * 60);
        if (ageHours < CACHE_TTL_HOURS) {
            return cached.data.map((d) => new Anime(
                d.malId, d.title, d.titleJapanese, d.synopsis, d.imageUrl,
                d.type, d.episodes, d.status, d.score, d.genres,
                d.studios, d.aired, d.popularity, d.rank
            ));
        }
    }
    return fetchAllAnime();
}

async function fetchAllAnime() {
    const result = [];
    for (let page = 1; page <= PAGES_TO_FETCH; page++) {
        const progress = document.getElementById("loadingProgress");
        if (progress) {
            progress.textContent = "Cargando página " + page + " de " + PAGES_TO_FETCH + "...";
        }
        const url  = API_BASE + "/anime?order_by=popularity&sort=asc&limit=" + ANIME_PER_PAGE + "&page=" + page;
        const data = await fetchWithRateLimit(url);
        if (!data) return null;
        if (page < PAGES_TO_FETCH) {
            await delay(API_DELAY_MS);
        }
        data.data.forEach((item) => {
            let imageUrl = "";
            if (item.images && item.images.jpg) {
                imageUrl = item.images.jpg.image_url || "";
            }
            let airedStr = "";
            if (item.aired) {
                airedStr = item.aired.string || "";
            }
            result.push(new Anime(
                item.mal_id,
                item.title,
                item.title_japanese || "",
                item.synopsis       || "",
                imageUrl,
                item.type           || "",
                item.episodes       || null,
                item.status         || "",
                item.score          || null,
                item.genres.map((g) => g.name),
                item.studios.map((s) => s.name),
                airedStr,
                item.popularity     || null,
                item.rank           || null
            ));
        });
    }
    localStorage.setItem(ANIME_CACHE_KEY, JSON.stringify({
        timestamp: Date.now(),
        data: result.map((a) => a.toJSON())
    }));
    return result;
}

function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

/* fetch con reintentos automáticos ante error 429 (rate limit) */
async function fetchWithRateLimit(url, retries) {
    if (retries === undefined) retries = 3;
    const response = await fetch(url);
    if (response.ok) return response.json();

    if (response.status === 429 && retries > 0) {
        console.warn("Rate limit (429). Reintentando en 2s... (intentos restantes: " + retries + ")");
        await delay(2000);
        return fetchWithRateLimit(url, retries - 1);
    }

    document.getElementById("animeContainer").innerHTML =
        '<p class="no-results">Error al cargar los datos (HTTP ' + response.status + '). Recarga la página.</p>';
    return null;
}

/* =====================================================
   Filtros de género (tags clicables)
===================================================== */

function buildGenreFilters() {
    const genres = [];
    allAnime.forEach((anime) => {
        anime.genres.forEach((genre) => {
            if (!genres.includes(genre)) genres.push(genre);
        });
    });
    genres.sort();

    const container = document.getElementById("genreFilters");
    container.innerHTML = "";
    genres.forEach((genre) => {
        const tag = document.createElement("button");
        tag.setAttribute("type", "button");
        tag.classList.add("genre-tag");
        tag.textContent = genre;
        tag.addEventListener("click", () => {
            if (selectedGenres.includes(genre)) {
                selectedGenres = selectedGenres.filter((g) => g !== genre);
            } else {
                selectedGenres.push(genre);
            }
            updateGenreTagStyles();
            applyFiltersAndRender();
        });
        container.appendChild(tag);
    });
}

function updateGenreTagStyles() {
    document.querySelectorAll(".genre-tag").forEach((tag) => {
        tag.classList.toggle("active", selectedGenres.includes(tag.textContent));
    });
}

/* =====================================================
   Filtros y ordenación
===================================================== */

function applyFiltersAndRender() {
    const type      = document.getElementById("typeFilter").value;
    const status    = document.getElementById("statusFilter").value;
    const minScore  = parseFloat(document.getElementById("minScoreFilter").value) || 0;
    const apiStatus = STATUS_MAP[status] || "";
    const search    = document.getElementById("searchInput").value.toLowerCase().trim();

    filteredAnime = allAnime.filter((anime) => {
        if (search && !anime.title.toLowerCase().includes(search)) return false;
        if (selectedGenres.length > 0) {
            const hasGenre = selectedGenres.find((g) => anime.genres.includes(g));
            if (!hasGenre) return false;
        }
        if (type      && anime.type !== type)              return false;
        if (apiStatus && anime.status !== apiStatus)       return false;
        if (minScore > 0 && (anime.score === null || anime.score < minScore)) return false;
        return true;
    });

    if (currentSort === "popularity") {
        filteredAnime.sort((a, b) => (a.popularity || 9999) - (b.popularity || 9999));
    } else if (currentSort === "titleAsc") {
        filteredAnime.sort((a, b) => a.title.localeCompare(b.title));
    } else if (currentSort === "titleDesc") {
        filteredAnime.sort((a, b) => b.title.localeCompare(a.title));
    } else if (currentSort === "scoreAsc") {
        filteredAnime.sort((a, b) => (a.score || 0) - (b.score || 0));
    } else if (currentSort === "scoreDesc") {
        filteredAnime.sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    document.getElementById("animeContainer").innerHTML = "";
    displayedCount = 0;

    if (filteredAnime.length === 0) {
        document.getElementById("animeContainer").innerHTML =
            '<p class="no-results">No se han encontrado resultados.</p>';
        document.getElementById("loadMoreBtn").style.display = "none";
    } else {
        showMoreAnime();
    }

    const resultCount = document.getElementById("resultCount");
    if (resultCount) {
        resultCount.textContent = filteredAnime.length + " resultado" +
            (filteredAnime.length !== 1 ? "s" : "");
    }
}

function showMoreAnime() {
    const batch = filteredAnime.slice(displayedCount, displayedCount + ITEMS_PER_VIEW);
    batch.forEach((anime) => {
        document.getElementById("animeContainer").appendChild(createCard(anime));
    });
    displayedCount += batch.length;

    const btn = document.getElementById("loadMoreBtn");
    btn.style.display = (displayedCount >= filteredAnime.length) ? "none" : "inline-block";
}

/* =====================================================
   Tarjetas de Anime
===================================================== */

function createCard(anime) {
    const card = document.createElement("div");
    card.classList.add("anime-card");

    // Enlace que envuelve imagen e información
    const link = document.createElement("a");
    link.href = "detalle.html?id=" + anime.malId;
    link.addEventListener("click", saveFilters);

    const img = document.createElement("img");
    img.src   = anime.imageUrl || "";
    img.alt   = anime.title;
    img.classList.add("card-img");
    link.appendChild(img);

    const info = document.createElement("div");
    info.classList.add("card-info");

    const titleEl = document.createElement("h3");
    titleEl.classList.add("card-title");
    titleEl.textContent = anime.title;
    info.appendChild(titleEl);

    const genresEl = document.createElement("p");
    genresEl.classList.add("card-genres");
    genresEl.textContent = anime.genres.length > 0 ? anime.genres.join(", ") : "Sin género";
    info.appendChild(genresEl);

    const metaEl = document.createElement("p");
    metaEl.classList.add("card-meta");
    metaEl.textContent = (anime.type || "-") + "  ·  " + (anime.status || "-");
    info.appendChild(metaEl);

    const scoreEl = document.createElement("p");
    scoreEl.classList.add("card-score");
    scoreEl.textContent = anime.score ? "★ " + anime.score : "Sin puntuación";
    info.appendChild(scoreEl);

    link.appendChild(info);

    const actions = document.createElement("div");
    actions.classList.add("card-actions");
    actions.appendChild(createListButton(anime, LIST_KEYS.watching,    LIST_LABELS.watching));
    actions.appendChild(createListButton(anime, LIST_KEYS.planToWatch, LIST_LABELS.planToWatch));

    card.appendChild(link);
    card.appendChild(actions);

    return card;
}

/* =====================================================
   Gestión de listas
===================================================== */

function createListButton(anime, listKey, listLabel) {
    const btn = document.createElement("button");
    btn.setAttribute("type", "button");
    btn.classList.add("btn-list");

    // Actualiza el texto según el estado actual de la lista
    function updateButton() {
        const inList = currentUser[listKey].items.find((item) => item.malId === anime.malId);
        btn.textContent = inList ? "− " + listLabel : "+ " + listLabel;
        btn.classList.toggle("btn-list--active", !!inList);
    }
    updateButton();

    btn.addEventListener("click", () => {
        const inList = currentUser[listKey].items.find((item) => item.malId === anime.malId);
        if (inList) {
            currentUser[listKey].removeAnime(anime.malId);
            alert('"' + anime.title + '" eliminado de "' + listLabel + '".');
        } else {
            const countBefore = currentUser[listKey].items.length;
            currentUser[listKey].addAnime(anime);
            // addAnime() ya muestra alert si está llena o el anime es duplicado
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

/* =====================================================
   Persistencia de filtros (para volver desde detalle.html)
===================================================== */

function saveFilters() {
    localStorage.setItem(ANIME_FILTERS_KEY, JSON.stringify({
        selectedGenres: selectedGenres,
        search:   document.getElementById("searchInput").value,
        type:     document.getElementById("typeFilter").value,
        status:   document.getElementById("statusFilter").value,
        minScore: document.getElementById("minScoreFilter").value,
        sort:     currentSort
    }));
}

function restoreFilters() {
    const saved = JSON.parse(localStorage.getItem(ANIME_FILTERS_KEY));
    if (!saved) return;
    localStorage.removeItem(ANIME_FILTERS_KEY);

    selectedGenres = saved.selectedGenres || [];
    document.getElementById("searchInput").value    = saved.search   || "";
    document.getElementById("typeFilter").value     = saved.type     || "";
    document.getElementById("statusFilter").value   = saved.status   || "";
    document.getElementById("minScoreFilter").value = saved.minScore || "";
    currentSort = saved.sort || "popularity";

    document.querySelectorAll(".btn-sort").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.sort === currentSort);
    });
    updateGenreTagStyles();
}

/* =====================================================
   Loader
===================================================== */

function showLoader(visible) {
    const loader = document.getElementById("loader");
    if (loader) loader.style.display = visible ? "flex" : "none";
}
