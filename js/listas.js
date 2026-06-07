/**
 * listas.js - Gestión de las listas del usuario (Viendo actualmente / Plan to Watch)
 */

let currentUser   = null;
let activeListKey = LIST_KEYS.watching;

// Comprobar sesión
const storedUsername = localStorage.getItem(CURRENT_USER_KEY);
if (!storedUsername) {
    window.location.href = "index.html";
}

if (storedUsername) {
    currentUser = new User();
    currentUser.loadFromStorage(storedUsername);
}

// Parseo manual de window.location.search con split()
const searchStr   = window.location.search.slice(1);
const searchParts = searchStr.split("&");
let listaParam = "";
for (let i = 0; i < searchParts.length; i++) {
    const pair = searchParts[i].split("=");
    if (pair[0] === "lista") {
        listaParam = pair[1];
        break;
    }
}
if (listaParam === LIST_KEYS.planToWatch) {
    activeListKey = LIST_KEYS.planToWatch;
}

// DOM
const btnWatching    = document.querySelector("#btnWatching");
const btnPlan        = document.querySelector("#btnPlan");
const listTitle      = document.querySelector("#listTitle");
const listContainer  = document.querySelector("#listContainer");
const watchingCount2 = document.querySelector("#watchingCount2");
const planCount2     = document.querySelector("#planCount2");

/**
 * Renderiza la lista activa completa.
 */
function renderList() {
    listContainer.innerHTML = "";

    const items = currentUser[activeListKey].items;

    // Actualizar título y estado activo de los botones
    listTitle.textContent = LIST_LABELS[activeListKey];
    btnWatching.classList.toggle("active", activeListKey === LIST_KEYS.watching);
    btnPlan.classList.toggle("active",     activeListKey === LIST_KEYS.planToWatch);

    updateCounts();

    if (items.length === 0) {
        const empty = document.createElement("p");
        empty.classList.add("no-results");
        empty.textContent = "Esta lista está vacía.";
        listContainer.appendChild(empty);
        return;
    }

    items.forEach(function (item) {
        listContainer.appendChild(createListCard(item));
    });
}

/**
 * Crear la tarjeta de un anime dentro de la lista.
 */
function createListCard(item) {
    const card = document.createElement("div");
    card.classList.add("list-item");

    const link = document.createElement("a");
    link.href  = "detalle.html?id=" + item.malId;

    const img = document.createElement("img");
    img.src   = item.imageUrl || "";
    img.alt   = item.title   || "";
    link.appendChild(img);

    const info = document.createElement("div");
    info.classList.add("list-item-info");

    const title = document.createElement("h3");
    title.textContent = item.title || "";
    info.appendChild(title);

    const genres = document.createElement("p");
    genres.textContent = Array.isArray(item.genres) ? item.genres.join(", ") : "";
    info.appendChild(genres);

    const score = document.createElement("p");
    score.textContent = item.score ? "★ " + item.score : "Sin puntuación";
    info.appendChild(score);

    link.appendChild(info);

    const removeBtn = document.createElement("button");
    removeBtn.setAttribute("type", "button");
    removeBtn.classList.add("btn-remove");
    removeBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Eliminar';
    removeBtn.addEventListener("click", function () {
        removeFromList(item.malId, item.title);
    });

    card.appendChild(link);
    card.appendChild(removeBtn);

    return card;
}

/**
 * Eliminar un anime de la lista activa y actualiza la vista.
 */
function removeFromList(malId, title) {
    currentUser[activeListKey].removeAnime(malId);
    currentUser.update();
    alert('"' + title + '" eliminado de la lista.');
    updateMenuCounters();
    renderList();
}

function updateCounts() {
    if (watchingCount2) watchingCount2.textContent = currentUser[LIST_KEYS.watching].items.length;
    if (planCount2)     planCount2.textContent     = currentUser[LIST_KEYS.planToWatch].items.length;
}

// Eventos de navegación entre listas
btnWatching.addEventListener("click", function () {
    activeListKey = LIST_KEYS.watching;
    renderList();
});

btnPlan.addEventListener("click", function () {
    activeListKey = LIST_KEYS.planToWatch;
    renderList();
});

if (currentUser) {
    renderList();
}
