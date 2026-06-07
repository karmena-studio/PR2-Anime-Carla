/**
 * clases.js - Clases principales de la aplicación
 * Incluye: Anime, AnimeList, User
 */

/* ===========================
   CLASE ANIME
   =========================== */
class Anime {
    #malId;
    #title;
    #titleJapanese;
    #synopsis;
    #imageUrl;
    #type;
    #episodes;
    #status;
    #score;
    #genres;
    #studios;
    #aired;
    #popularity;
    #rank;

    constructor(malId, title, titleJapanese, synopsis, imageUrl, type, episodes, status, score, genres, studios, aired, popularity, rank) {
        this.malId = malId;
        this.title = title;
        this.titleJapanese = titleJapanese;
        this.synopsis = synopsis;
        this.imageUrl = imageUrl;
        this.type = type;
        this.episodes = episodes;
        this.status = status;
        this.score = score;
        this.genres = genres;
        this.studios = studios;
        this.aired = aired;
        this.popularity = popularity;
        this.rank = rank;
    }

    get malId() { return this.#malId; }
    get title() { return this.#title; }
    get titleJapanese() { return this.#titleJapanese; }
    get synopsis() { return this.#synopsis; }
    get imageUrl() { return this.#imageUrl; }
    get type() { return this.#type; }
    get episodes() { return this.#episodes; }
    get status() { return this.#status; }
    get score() { return this.#score; }
    get genres() { return this.#genres; }
    get studios() { return this.#studios; }
    get aired() { return this.#aired; }
    get popularity() { return this.#popularity; }
    get rank() { return this.#rank; }

    set malId(value) { this.#malId = value; }
    set title(value) { this.#title = value; }
    set titleJapanese(value) { this.#titleJapanese = value; }
    set synopsis(value) { this.#synopsis = value; }
    set imageUrl(value) { this.#imageUrl = value; }
    set type(value) { this.#type = value; }
    set episodes(value) { this.#episodes = value; }
    set status(value) { this.#status = value; }
    set score(value) { this.#score = value; }
    set genres(value) { this.#genres = value; }
    set studios(value) { this.#studios = value; }
    set aired(value) { this.#aired = value; }
    set popularity(value) { this.#popularity = value; }
    set rank(value) { this.#rank = value; }

    toJSON() {
        return {
            malId: this.#malId,
            title: this.#title,
            titleJapanese: this.#titleJapanese,
            synopsis: this.#synopsis,
            imageUrl: this.#imageUrl,
            type: this.#type,
            episodes: this.#episodes,
            status: this.#status,
            score: this.#score,
            genres: this.#genres,
            studios: this.#studios,
            aired: this.#aired,
            popularity: this.#popularity,
            rank: this.#rank
        };
    }

}

/* ===========================
   CLASE ANIMELIST
   =========================== */
class AnimeList {
    #items;
    #name;
    #maxItems;

    constructor(name, maxItems = null) {
        this.#name = name;
        this.#maxItems = maxItems;
        this.#items = [];
    }

    get items() { return this.#items; }
    get name() { return this.#name; }
    get maxItems() { return this.#maxItems; }

    set name(value) {
        if (typeof value == "string" && value.trim() !== ""){
            this.#name = value;
        } else {
            console.warn("El nombre de la lista no puede estar vacío");
        }
    }

    set maxItems(value) {
        if (value === null || (Number.isInteger(value) && value > 0)) {
            this.#maxItems = value;
        } else {
            console.warn("El máximo de elementos debe ser un número entero positivo o null.");
        }
    }

    addAnime(anime) {
        if (this.#maxItems !== null && this.#items.length >= this.#maxItems) {
            alert("No se pueden añadir más anime a esta lista.");
            return;
        }

        const existe = this.#items.find(item => item.malId === anime.malId);
        if (existe) {
            alert("Este anime ya está en la lista.");
            return;
        }

        this.#items.push(anime);
    }

    removeAnime(malId) {
        this.#items = this.#items.filter(anime => anime.malId !== malId);
    }

    toJSON() {
        return {
            name: this.#name,
            maxItems: this.#maxItems,
            items: this.#items
        };
    }

    fromJSON(data) {
        this.#name     = data.name;
        this.#maxItems = data.maxItems;
        this.#items    = data.items.map(function (d) {
            return new Anime(
                d.malId, d.title, d.titleJapanese, d.synopsis, d.imageUrl,
                d.type, d.episodes, d.status, d.score, d.genres,
                d.studios, d.aired, d.popularity, d.rank
            );
        });
    }
}

/* ===========================
   CLASE USER
   =========================== */
class User {
    #name;
    #surname;
    #address;
    #city;
    #postalCode;
    #email;
    #username;
    #password;
    #watching;
    #planToWatch;

    constructor(name = "", surname = "", address = "", city = "", postalCode = "", email = "", username = "", password = "") {
        this.#name       = name;
        this.#surname    = surname;
        this.#address    = address;
        this.#city       = city;
        this.#postalCode = postalCode;
        this.#email      = email;
        this.#username   = username;
        this.#password   = password;

        this.#watching    = new AnimeList("Viendo actualmente", 10);
        this.#planToWatch = new AnimeList("Plan to Watch");
    }

    get name() { return this.#name; }
    get surname() { return this.#surname; }
    get address() { return this.#address; }
    get city() { return this.#city; }
    get postalCode() { return this.#postalCode; }
    get email() { return this.#email; }
    get username() { return this.#username; }
    get password() { return this.#password; }
    get watching() { return this.#watching; }
    get planToWatch() { return this.#planToWatch; }

    set name(value) {
        if (typeof value === "string" && value.trim() !== "") {
            this.#name = value;
        } else {
            console.warn("El nombre no puede estar vacío.");
        }
    }

    set surname(value) {
        if (typeof value === "string" && value.trim() !== "") {
            this.#surname = value;
        } else {
            console.warn("Los apellidos no pueden estar vacíos.");
        }
    }

    set address(value) {
        if (typeof value === "string" && value.trim() !== "") {
            this.#address = value;
        } else {
            console.warn("La dirección no puede estar vacía.");
        }
    }

    set city(value) {
        if (typeof value === "string" && value.trim() !== "") {
            this.#city = value;
        } else {
            console.warn("La población no puede estar vacía.");
        }
    }

    set postalCode(value) {
        if (value.length === 5 && !isNaN(value)) {
            this.#postalCode = value;
        } else {
            console.warn("El código postal debe tener 5 cifras.");
        }
    }

    set email(value) {
        const parts = value.split("@");
        if (parts.length === 2 && parts[0].length > 0 && parts[1].includes(".")) {
            this.#email = value;
        } else {
            console.warn("Email no válido.");
        }
    }

    set username(value) {
        if (typeof value === "string" && value.trim() !== "") {
            this.#username = value;
        } else {
            console.warn("El usuario no puede estar vacío.");
        }
    }

    set password(value) {
        if (typeof value === "string" && value.length >= 8) {
            this.#password = value;
        } else {
            console.warn("La contraseña debe tener mínimo 8 caracteres.");
        }
    }

    save() {
        const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
        users.push(this.#toStorageObject());
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }

    update() {
        const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
        let index = -1;
        for (let i = 0; i < users.length; i++) {
            if (users[i].username === this.#username) {
                index = i;
                break;
            }
        }
        if (index !== -1) {
            users[index] = this.#toStorageObject();
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        }
    }

    #toStorageObject() {
        return {
            name: this.#name,
            surname: this.#surname,
            address: this.#address,
            city: this.#city,
            postalCode: this.#postalCode,
            email: this.#email,
            username: this.#username,
            password: this.#password,
            watching: this.#watching.toJSON(),
            planToWatch: this.#planToWatch.toJSON()
        };
    }

    loadFromStorage(username) {
        const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
        const data = users.find(u => u.username === username);
        if (data) {
            this.#name = data.name;
            this.#surname = data.surname;
            this.#address = data.address;
            this.#city = data.city;
            this.#postalCode = data.postalCode;
            this.#email = data.email;
            this.#username = data.username;
            this.#password = data.password;
            this.#watching.fromJSON(data.watching);
            this.#planToWatch.fromJSON(data.planToWatch);
        }
    }
}