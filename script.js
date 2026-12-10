const searchInput = document.querySelector("#gameSearch");
const addressInput = document.querySelector("#addressInput");
const cards = [...document.querySelectorAll(".game-card")];
const filterButtons = [...document.querySelectorAll(".filter-chip")];
const navButtons = [...document.querySelectorAll(".nav-link")];
const grid = document.querySelector("#gameGrid");
const emptyState = document.querySelector("#emptyState");
let activeFilter = "All";
let activeView = "all";

function updateGames() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  for (const card of cards) {
    const matchesQuery = card.dataset.title.includes(query);
    const matchesCategory = activeFilter === "All" || card.dataset.category === activeFilter;
    const matchesView = activeView === "all"
      || (activeView === "popular" && card.dataset.popular === "true")
      || (activeView === "new" && card.dataset.new === "true")
      || (activeView === "favorites" && card.querySelector(".favorite").classList.contains("saved"));
    const visible = matchesQuery && matchesCategory && matchesView;
    card.hidden = !visible;
    if (visible) visibleCount++;
  }
  emptyState.hidden = visibleCount > 0;
  grid.hidden = visibleCount === 0;
}

function setFilter(filter) {
  activeFilter = filter;
  for (const button of filterButtons) {
    button.classList.toggle("selected", button.dataset.filter === filter);
  }
  updateGames();
}

searchInput.addEventListener("input", updateGames);
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeView = "all";
    navButtons.forEach((item) => item.classList.toggle("active", item.dataset.view === "all"));
    setFilter(button.dataset.filter);
  });
});

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    navButtons.forEach((item) => item.classList.toggle("active", item === button));
    if (button.dataset.category) {
      activeView = "all";
      document.querySelector("#currentView").textContent = button.dataset.category;
      setFilter(button.dataset.category);
      return;
    }

    activeView = button.dataset.view;
    document.querySelector("#currentView").textContent = {
      all: "Discover",
      popular: "Popular",
      new: "Recently added",
      favorites: "Favorites",
    }[activeView];
    setFilter("All");
  });
});

document.querySelectorAll(".favorite").forEach((button) => {
  const gameTitle = button.closest(".game-card").dataset.title;
  const favorites = JSON.parse(localStorage.getItem("starhub-favorites") || "[]");
  if (favorites.includes(gameTitle)) {
    button.classList.add("saved");
    button.textContent = "♥";
  }
  button.addEventListener("click", () => {
    const updated = new Set(JSON.parse(localStorage.getItem("starhub-favorites") || "[]"));
    if (updated.has(gameTitle)) {
      updated.delete(gameTitle);
      button.classList.remove("saved");
      button.textContent = "♡";
    } else {
      updated.add(gameTitle);
      button.classList.add("saved");
      button.textContent = "♥";
    }
    localStorage.setItem("starhub-favorites", JSON.stringify([...updated]));
    updateGames();
  });
});

document.querySelector("#viewAll").addEventListener("click", () => {
  activeView = "all";
  navButtons.forEach((item) => item.classList.toggle("active", item.dataset.view === "all"));
  document.querySelector("#currentView").textContent = "Discover";
  searchInput.value = "";
  setFilter("All");
});

document.querySelector("#surpriseButton").addEventListener("click", () => {
  const available = cards.filter((card) => !card.hidden);
  const choices = available.length ? available : cards;
  const chosen = choices[Math.floor(Math.random() * choices.length)];
  window.open(chosen.dataset.url, "_blank", "noopener,noreferrer");
});

document.querySelector("#addressForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = addressInput.value.trim();
  if (!input) return;
  const hasDomain = /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/i.test(input);
  const destination = /^https?:\/\//i.test(input)
    ? input
    : hasDomain
      ? `https://${input}`
      : `https://www.google.com/search?q=${encodeURIComponent(input)}`;
  window.location.assign(destination);
});

document.querySelector("#backButton").addEventListener("click", () => window.history.back());
document.querySelector("#forwardButton").addEventListener("click", () => window.history.forward());
document.querySelector("#reloadButton").addEventListener("click", () => window.location.reload());
document.querySelector(".new-tab").addEventListener("click", () => window.open("about:blank", "_blank"));
document.querySelector(".browser-tab").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document.querySelector(".opera-mark").addEventListener("click", (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});
