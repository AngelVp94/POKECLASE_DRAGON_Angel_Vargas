const API_BASE = "https://pokeapi.co/api/v2";

const searchForm = document.getElementById("search-form");
const pokemonInput = document.getElementById("pokemon-input");
const statusBox = document.getElementById("status");
const pokemonCard = document.getElementById("pokemon-card");
const fireButton = document.getElementById("fire-btn");
const fireGrid = document.getElementById("fire-grid");

// Helpers
const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);
const typeClass = (type = "") =>
  `type-${type.toLowerCase().replace(/[^a-z0-9-]/g, "") || "normal"}`;

const getSprite = (pokemon) =>
  pokemon?.sprites?.other?.["official-artwork"]?.front_default ||
  pokemon?.sprites?.front_default ||
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png";

const setStatus = (message = "", tone = "info") => {
  if (!message) {
    statusBox.classList.remove("visible");
    statusBox.textContent = "";
    return;
  }
  statusBox.textContent = message;
  statusBox.dataset.tone = tone;
  statusBox.classList.add("visible");
};

// Obtener Pokémon individual
const getPokemon = async (name) => {
  const response = await fetch(
    `${API_BASE}/pokemon/${encodeURIComponent(name.toLowerCase())}`
  );
  if (!response.ok) throw new Error("not-found");
  return response.json();
};

// Render individual
const renderSingle = (pokemon) => {
  if (!pokemon) {
    pokemonCard.className = "card single-card empty";
    pokemonCard.innerHTML =
      '<p class="placeholder">No se encontró ese Pokémon 😅</p>';
    return;
  }

  const types = pokemon.types
    .map(
      (entry) =>
        `<span class="pill ${typeClass(entry.type.name)}">${capitalize(
          entry.type.name
        )}</span>`
    )
    .join("");

  const abilities = pokemon.abilities
    .slice(0, 2)
    .map((item) => capitalize(item.ability.name))
    .join(", ");

  const primaryType = pokemon.types?.[0]?.type?.name || "normal";

  pokemonCard.className = `card single-card ${typeClass(primaryType)}`;
  pokemonCard.innerHTML = `
    <div class="card-header">
      <div class="pill">#${pokemon.id}</div>
      <div class="types">${types}</div>
    </div>
    <div class="sprite">
      <img src="${getSprite(pokemon)}" alt="${capitalize(
        pokemon.name
      )}" loading="lazy">
    </div>
    <h3 class="name">${capitalize(pokemon.name)}</h3>
    <div class="meta">
      <div><span>Altura</span>${(pokemon.height / 10).toFixed(1)} m</div>
      <div><span>Peso</span>${(pokemon.weight / 10).toFixed(1)} kg</div>
      <div><span>Base XP</span>${pokemon.base_experience}</div>
      <div><span>Habilidades</span>${abilities || "N/D"}</div>
    </div>
  `;
};

// Render lista tipo dragón
const renderFireGrid = (list) => {
  if (!list.length) {
    fireGrid.innerHTML =
      '<p class="placeholder">No se pudieron cargar los Pokémon 😢</p>';
    return;
  }

  fireGrid.innerHTML = list
    .map(
      (pokemon) => `
    <article class="card ${typeClass(
      pokemon.types?.[0]?.type?.name || "normal"
    )}">
      <div class="card-header">
        <div class="pill">#${pokemon.id}</div>
        <div class="types">
          ${pokemon.types
            .map(
              (entry) =>
                `<span class="pill ${typeClass(entry.type.name)}">${capitalize(
                  entry.type.name
                )}</span>`
            )
            .join("")}
        </div>
      </div>
      <div class="sprite">
        <img src="${getSprite(pokemon)}" loading="lazy">
      </div>
      <h3 class="name">${capitalize(pokemon.name)}</h3>
    </article>
  `
    )
    .join("");
};

// BUSCAR
const handleSearch = async (event) => {
  event.preventDefault();
  const query = pokemonInput.value.trim();

  if (!query) {
    setStatus("Por favor escribe un nombre o ID 😊", "error");
    renderSingle(null);
    return;
  }

  setStatus(`Buscando a ${query}...`, "info");

  try {
    const pokemon = await getPokemon(query);
    renderSingle(pokemon);
    setStatus(`¡${capitalize(query)} encontrado! 🐲✨`, "ok");
  } catch {
    renderSingle(null);
    setStatus("No encontramos ese Pokémon 😢", "error");
  }
};

// LISTA DRAGÓN
const handleFire = async () => {
  fireButton.disabled = true;
  fireGrid.innerHTML =
    '<p class="placeholder">Cargando Pokémon de tipo dragón...</p>';
  setStatus("Consultando PokéAPI 🐉...", "info");

  try {
    const response = await fetch(`${API_BASE}/type/dragon`);
    if (!response.ok) throw new Error();

    const { pokemon } = await response.json();
    const names = pokemon.map((e) => e.pokemon.name);

    const detail = await Promise.allSettled(names.map((n) => getPokemon(n)));
    const list = detail
      .filter((r) => r.status === "fulfilled")
      .map((r) => r.value)
      .sort((a, b) => a.id - b.id);

    renderFireGrid(list);
    setStatus(`Listo: ${list.length} Pokémon dragón cargados 🐲`, "ok");
  } catch {
    fireGrid.innerHTML =
      '<p class="placeholder">Error al cargar la lista 😢</p>';
    setStatus("No se pudo obtener la lista, intenta de nuevo 🙏", "error");
  }

  fireButton.disabled = false;
};

searchForm.addEventListener("submit", handleSearch);
fireButton.addEventListener("click", handleFire);
