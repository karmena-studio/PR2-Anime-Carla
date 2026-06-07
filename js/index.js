/**
 * index.js - Lógica del formulario de login
 */

const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const loginButton = document.querySelector("#loginButton");
const newUserButton = document.querySelector("#newUserButton");

// Si ya hay sesión activa, ir directo a anime.html
if (localStorage.getItem(CURRENT_USER_KEY)) {
    window.location.href = "anime.html";
}

function handleLogin() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
        alert("Introduce usuario y contraseña.");
        return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        alert("Usuario o contraseña incorrectos.");
        return;
    }

    localStorage.setItem(CURRENT_USER_KEY, username);
    window.location.href = "anime.html";
}

loginButton.addEventListener("click", handleLogin);

newUserButton.addEventListener("click", function () {
    window.location.href = "registro.html";
});
