const searchInput = document.querySelector("#gameSearch");
const addressInput = document.querySelector("#addressInput");
const cards = [...document.querySelectorAll(".game-card")];
const filterButtons = [...document.querySelectorAll(".filter-chip")];
const navButtons = [...document.querySelectorAll(".nav-link")];
const grid = document.querySelector("#gameGrid");
const emptyState = document.querySelector("#emptyState");
const browserView = document.querySelector("#browserView");
const webFrame = document.querySelector("#webFrame");
let activeFilter = "All";
let activeView = "all";

function showInBrowser(url, title) {
  document.querySelector("#viewPageTitle").textContent = title;
  document.querySelector(".content").hidden = true;
  browserView.hidden = false;
  addressInput.value = url;
  webFrame.src = url;
}

function showHome() {
  webFrame.src = "about:blank";
  browserView.hidden = true;
  document.querySelector(".content").hidden = false;
  addressInput.value = "StarHub — Home";
  document.querySelector("#viewPageTitle").textContent = "Ready to explore";
}

function destinationFor(input) {
  const isHttpUrl = /^https?:\/\/\S+$/i.test(input);
  const isDomain = /^[\w-]+(\.[\w-]+)+(:\d+)?(\/\S*)?$/i.test(input);
  if (isHttpUrl) return input;
  if (isDomain) return `https://${input}`;
  return `https://html.duckduckgo.com/html/?q=${encodeURIComponent(input)}`;
}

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
  showInBrowser(chosen.dataset.url, `Playing ${chosen.querySelector("h3").textContent}`);
});

document.querySelector("#addressForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = addressInput.value.trim();
  if (!input) return;
  const destination = destinationFor(input);
  const title = destination.includes("duckduckgo.com")
    ? `Search results: ${input}`
    : `Viewing ${input}`;
  showInBrowser(destination, title);
});

document.querySelectorAll(".game-art, .play-button").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showInBrowser(link.href, `Playing ${link.getAttribute("aria-label")?.replace("Play ", "") || "featured game"}`);
  });
});

document.querySelector("#homeButton").addEventListener("click", showHome);
document.querySelector("#backButton").addEventListener("click", () => {
  if (browserView.hidden) window.history.back();
  else webFrame.contentWindow.history.back();
});
document.querySelector("#forwardButton").addEventListener("click", () => {
  if (browserView.hidden) window.history.forward();
  else webFrame.contentWindow.history.forward();
});
document.querySelector("#reloadButton").addEventListener("click", () => {
  if (browserView.hidden) window.location.reload();
  else webFrame.src = webFrame.src;
});
document.querySelector(".new-tab").addEventListener("click", showHome);
document.querySelector(".browser-tab").addEventListener("click", showHome);
document.querySelector(".opera-mark").addEventListener("click", (event) => {
  event.preventDefault();
  showHome();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});
