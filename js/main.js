const searchIndex = [
  ["Ink & Stone", "index.html", "capstone xinjiang grassland"],
  ["Featured", "index.html#featured", "latest gallery"],
  ["About me", "about.html", "portrait niagara"],
  ["Design Notes", "about.html#design-notes", "balance contrast emphasis hierarchy repetition proximity rhythm unity layout color typography imagery navigation content white space"],
  ["Creatures", "explore.html", "wolf dog long-necked bird beast flying beast horse-dragon three-horned beast spiked beast ink stone"],
  ["Scenes", "explore.html#scenes", "green hills grassland wolf-dog purple meadow fish-ship canyon"],
  ["Anatomy", "explore.html#anatomy", "horse lion t. rex bird creature sketches process"],
  ["Patterns", "explore.html#patterns", "orange faces purple pairs blue birds symmetry"],
  ["Insights", "explore.html#insights", "bias digital heritage a new medium artists concerns future heritage"],
  ["Case: Digital Dunhuang", "case-study.html#video", "deer snitch wechat mogao"],
  ["Reading List", "resources.html#references", "references ai art heritage design epstein jiang foka griffin spennemann du zhang wcag"],
  ["Image credits", "resources.html#image-credits", "sources"],
];

const search = document.querySelector(".search");
const input = search.querySelector("input");
const results = search.querySelector("ul");

function closeSearch() {
  results.hidden = true;
}

function updateSearch() {
  const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = terms.length ? searchIndex.filter(([label, , keywords]) => {
    const searchable = (label + " " + keywords).toLowerCase();
    return terms.every(term => searchable.includes(term));
  }) : [];
  results.replaceChildren(...matches.map(([label, url]) => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    row.append(link);
    return row;
  }));
  results.hidden = !matches.length;
}

input.addEventListener("input", updateSearch);
input.addEventListener("focus", updateSearch);
search.addEventListener("focusout", event => {
  if (!search.contains(event.relatedTarget)) closeSearch();
});
document.addEventListener("pointerdown", event => {
  if (!search.contains(event.target)) closeSearch();
});
search.addEventListener("keydown", event => {
  if (event.key === "Escape" && !results.hidden) {
    event.preventDefault();
    input.focus();
    closeSearch();
    return;
  }
  if (results.hidden) return;
  const links = [...results.querySelectorAll("a")];
  if (event.key === "Enter" && event.target === input) {
    event.preventDefault();
    links[0].click();
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const index = links.indexOf(document.activeElement);
    const next = index < 0 ? (event.key === "ArrowDown" ? 0 : links.length - 1)
      : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
    links[next].focus();
  }
});
results.addEventListener("click", () => {
  input.value = "";
  closeSearch();
});

function enableSwipe(target, onSwipe) {
  let origin;
  target.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch" && event.isPrimary) origin = [event.clientX, event.clientY];
  });
  target.addEventListener("pointerup", event => {
    if (!origin || !event.isPrimary) return;
    const [x, y] = origin;
    const distance = event.clientX - x;
    origin = undefined;
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(event.clientY - y)) {
      onSwipe(distance < 0 ? 1 : -1);
    }
  });
  target.addEventListener("pointercancel", () => { origin = undefined; });
}

const hero = document.querySelector(".hero");
if (hero) {
  const slides = [...hero.querySelectorAll(".slide")];
  const dots = [...hero.querySelectorAll("[data-dot]")];
  let active = 0;

  function showSlide(index) {
    active = (index + slides.length) % slides.length;
    const positions = ["active", "next", "away", "previous"];
    slides.forEach((slide, i) => {
      slide.dataset.position = positions[(i - active + slides.length) % slides.length];
      slide.setAttribute("aria-hidden", String(i !== active));
      dots[i].setAttribute("aria-pressed", String(i === active));
    });
  }

  hero.querySelector(".carousel-prev").addEventListener("click", () => showSlide(active - 1));
  hero.querySelector(".carousel-next").addEventListener("click", () => showSlide(active + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => showSlide(i)));
  hero.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showSlide(active + (event.key === "ArrowRight" ? 1 : -1));
  });
  enableSwipe(hero.querySelector(".hero-stage"), direction => showSlide(active + direction));
}

document.querySelectorAll(".collection").forEach(section => {
  const mode = section.dataset.mode;
  const tabs = [...section.querySelectorAll(".tabs button")];
  const filters = [...section.querySelectorAll(".filters button")];
  const items = [...section.querySelectorAll(".masonry .tile, .references li")];
  const initialOrder = [...items];
  let category = tabs[0]?.dataset.category;
  let filter = "All";

  function render() {
    const inCategory = item => mode !== "explore" || item.dataset.category === category;
    const filterValue = item => mode === "preview" ? item.dataset.category : item.dataset.kind;
    for (const button of tabs) {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    }
    for (const button of filters) {
      const value = button.dataset.filter;
      button.disabled = value !== "All" && !items.some(item => inCategory(item) && filterValue(item) === value);
      button.setAttribute("aria-pressed", String(value === filter));
    }
    for (const item of items) {
      item.hidden = !inCategory(item) || (filter !== "All" && filterValue(item) !== filter);
    }
    if (mode === "preview") {
      const ordered = category === "Latest"
        ? [...initialOrder].sort((a, b) => Number(a.dataset.latest) - Number(b.dataset.latest))
        : initialOrder;
      section.querySelector(".masonry").append(...ordered);
    }
  }

  for (const button of tabs) {
    button.addEventListener("click", () => {
      category = button.dataset.category;
      if (mode === "explore") {
        filter = "All";
        const fragment = button.id ? "#" + button.id : "";
        if (location.hash !== fragment) history.pushState(null, "", fragment || "#");
      }
      render();
    });
  }
  for (const button of filters) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      render();
    });
  }

  if (mode === "explore") {
    const restoreCategory = () => {
      const tab = tabs.find(button => button.id && "#" + button.id === location.hash);
      if (tab || !location.hash) {
        category = (tab || tabs[0]).dataset.category;
        filter = "All";
      }
      render();
    };
    window.addEventListener("hashchange", restoreCategory);
    restoreCategory();
  } else {
    render();
  }
});

const galleries = document.querySelectorAll(".masonry");
if (galleries.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-labelledby", "lightbox-title");
  dialog.innerHTML = `
    <div class="lightbox-bar">
      <h2 id="lightbox-title" aria-live="polite"></h2>
      <button type="button" class="round" data-close aria-label="Close lightbox" autofocus>×</button>
    </div>
    <div class="lightbox-media"></div>
    <div class="lightbox-nav">
      <button type="button" class="round" data-back aria-label="Previous image">‹</button>
      <button type="button" class="round" data-forward aria-label="Next image">›</button>
    </div>`;
  document.body.append(dialog);
  const title = dialog.querySelector("h2");
  const media = dialog.querySelector(".lightbox-media");
  const close = dialog.querySelector("[data-close]");
  const back = dialog.querySelector("[data-back]");
  const forward = dialog.querySelector("[data-forward]");
  let opener;
  let active = 0;
  let visible = [];

  function showImage(index) {
    active = (index + visible.length) % visible.length;
    const tile = visible[active];
    title.textContent = tile.querySelector(".tile-label").textContent;
    const visual = (tile.querySelector("img") || tile.querySelector(".placeholder")).cloneNode(true);
    if (visual instanceof HTMLImageElement) visual.loading = "eager";
    media.replaceChildren(visual);
  }

  for (const gallery of galleries) {
    gallery.addEventListener("click", event => {
      const button = event.target.closest("button.tile");
      if (!button) return;
      opener = button;
      visible = [...gallery.querySelectorAll("button.tile:not([hidden])")];
      back.disabled = forward.disabled = visible.length < 2;
      showImage(visible.indexOf(button));
      dialog.showModal();
    });
  }

  close.addEventListener("click", () => dialog.close());
  back.addEventListener("click", () => showImage(active - 1));
  forward.addEventListener("click", () => showImage(active + 1));
  dialog.addEventListener("close", () => opener?.focus());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showImage(active + (event.key === "ArrowRight" ? 1 : -1));
    }
    if (event.key === "Tab") {
      const buttons = [...dialog.querySelectorAll("button:not(:disabled)")];
      const first = buttons[0];
      const last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  enableSwipe(media, direction => showImage(active + direction));
}

if (location.hash === "#design-notes") {
  const notes = document.querySelector("details#design-notes");
  if (notes) notes.open = true;
}
window.addEventListener("hashchange", () => {
  const notes = document.querySelector("details#design-notes");
  if (notes && location.hash === "#design-notes") notes.open = true;
});

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("revealing");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".tile, .panel, .step").forEach(item => {
    if (item.getBoundingClientRect().top >= innerHeight) observer.observe(item);
  });
}
