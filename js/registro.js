/**
 * registro.js - Lógica del formulario de registro con validaciones en JavaScript
 * (sin validaciones HTML5 nativas)
 */

/* Añadir las funciones que consideréis necesarias*/

const registerForm = document.querySelector("#registerForm");

const nameInput = document.querySelector("#name");
const surnameInput = document.querySelector("#surname");
const addressInput = document.querySelector("#address");
const citySelect = document.querySelector("#city");
const postalCodeInput = document.querySelector("#postalCode");
const emailInput = document.querySelector("#email");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const password2Input = document.querySelector("#password2");

const saveButton = document.querySelector("#saveButton");
const backToLoginButton = document.querySelector("#backToLoginButton");

function loadCities() {
    citySelect.innerHTML = '<option value="">Selecciona una población</option>';

    cities.forEach(city => {
        const option = document.createElement("option");
        option.value = city.name;
        option.textContent = city.name;
        citySelect.appendChild(option);
    });
}

function updatePostalCode() {
    const selectedCity = cities.find(city => city.name === citySelect.value);

    if (selectedCity) {
        postalCodeInput.value = selectedCity.postalCode;
    }
}

function updateCityFromPostalCode() {
    const selectedPostalCode = cities.find(city => city.postalCode === postalCodeInput.value);

    if (selectedPostalCode) {
        citySelect.value = selectedPostalCode.name;
    }
}

function autocompleteEmail() {
    if (emailInput.value === "@") {
        emailInput.value = "@uoc.edu";
        emailInput.setSelectionRange(0, 0);
    }
}

function validateEmail(email) {
    const parts = email.split("@");
    if (parts.length !== 2) return false;
    const domain = parts[1].split(".");
    return parts[0].length > 0 && domain.length >= 2 && domain.every(p => p.length > 0);
}

function validatePassword(password) {
    if (password.length < 8) return false;
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^a-zA-Z0-9]/.test(password);
    return hasLetter && hasNumber && hasSpecial;
}

function handleSave() {
    const name = nameInput.value.trim();
    const surname = surnameInput.value.trim();
    const address = addressInput.value.trim();
    const city = citySelect.value;
    const postalCode = postalCodeInput.value.trim();
    const email = emailInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const password2 = password2Input.value;

    if (!name) {
        alert("El nombre no puede estar vacío.");
        return;
    }
    if (!surname) {
        alert("Los apellidos no pueden estar vacíos.");
        return;
    }
    if (!address) {
        alert("La dirección no puede estar vacía.");
        return;
    }
    if (!city) {
        alert("Debes seleccionar una población.");
        return;
    }
    const validCity = cities.find(c => c.postalCode === postalCode);
    if (!validCity) {
        alert("El código postal no corresponde a ninguna población del listado.");
        return;
    }
    if (!validateEmail(email)) {
        alert("El email debe tener el formato correcto (ejemplo@dominio.com).");
        return;
    }
    if (!username) {
        alert("El nombre de usuario no puede estar vacío.");
        return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
    if (users.find(u => u.username === username)) {
        alert("Ese nombre de usuario ya existe. Elige otro.");
        return;
    }

    if (!validatePassword(password)) {
        alert("La contraseña debe tener mínimo 8 caracteres, letras, números y al menos un carácter especial.");
        return;
    }
    if (password !== password2) {
        alert("Las contraseñas no coinciden.");
        return;
    }

    const user = new User(name, surname, address, city, postalCode, email, username, password);
    user.save();
    window.location.href = "../html/index.html";
}

emailInput.addEventListener("input", autocompleteEmail);
citySelect.addEventListener("change", updatePostalCode);
postalCodeInput.addEventListener("change", updateCityFromPostalCode);
saveButton.addEventListener("click", handleSave);

backToLoginButton.addEventListener("click", function () {
    window.location.href = "index.html";
});

loadCities();