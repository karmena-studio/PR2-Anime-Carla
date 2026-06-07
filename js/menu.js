/**
 * menu.js - Gestión del menú de navegación
 * Se incluye en todas las páginas autenticadas.
 */

/**
 * Actualiza el menú con el nombre del usuario y los contadores de listas.
 * Lee directamente de localStorage para tener siempre el dato más reciente.
 */
function updateMenu() {
    const username = localStorage.getItem(CURRENT_USER_KEY);
    if (!username) return;

    // Actualizar nombre de usuario en el menú
    const menuBtn = document.querySelector('#menuButton');
    if (menuBtn) {
        menuBtn.innerHTML =
            '<i class="fa-solid fa-circle-user"></i> ' + username +
            ' <i class="fa-solid fa-chevron-down" style="font-size:0.7em;"></i>';
    }

    updateMenuCounters();
}

/**
 * Actualiza los contadores de listas en el menú (watching-count y plan-count).
 * Se llama también desde anime.js, listas.js y detail.js tras modificar listas.
 */
function updateMenuCounters() {
    const username = localStorage.getItem(CURRENT_USER_KEY);
    if (!username) return;

    const users    = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
    const userData = users.find((u) => u.username === username);
    if (!userData) return;

    const watchingCount = userData.watching    ? userData.watching.items.length    : 0;
    const planCount     = userData.planToWatch ? userData.planToWatch.items.length : 0;

    document.querySelectorAll('.watching-count').forEach((el) => {
        el.textContent = watchingCount;
    });
    document.querySelectorAll('.plan-count').forEach((el) => {
        el.textContent = planCount;
    });
}

/**
 * Cierra la sesión del usuario y redirige al login.
 */
function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'index.html';
}

// --- Dropdowns: abrir/cerrar con click ---
document.querySelectorAll('.dropdown').forEach((dropdown) => {
    dropdown.addEventListener('click', (e) => {
        e.stopPropagation();
        const content = dropdown.querySelector('.dropdown-content');
        const isOpen  = content.classList.contains('open');
        // Cerrar todos
        document.querySelectorAll('.dropdown-content').forEach((dc) => {
            dc.classList.remove('open');
        });
        // Abrir este si estaba cerrado
        if (!isOpen) {
            content.classList.add('open');
        }
    });
});

// Cerrar dropdowns al hacer click fuera
document.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-content').forEach((dc) => {
        dc.classList.remove('open');
    });
});

// Logout
const logoutBtn = document.querySelector('#logoutButton');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
}

updateMenu();
