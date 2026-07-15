(function () {
  const { getCategories, getProducts, renderProductCard, initHeader } = CraftShop;

  let activeCategory = "all";
  let sortBy = "new";

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => { toast.hidden = true; }, 300);
    }, 2500);
  }

  function sortProducts(list) {
    const copy = [...list];
    switch (sortBy) {
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);
      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);
      case "name":
        return copy.sort((a, b) => a.name.localeCompare(b.name, "ja"));
      default:
        return copy.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    }
  }

  function filterProducts() {
    let list = getProducts();
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    return sortProducts(list);
  }

  function renderCategoryGrid() {
    const grid = document.getElementById("categoryGrid");
    if (!grid) return;
    grid.innerHTML = getCategories().map(
      (c) => `
        <button type="button" class="category-card" data-category="${c.id}">
          <span class="category-icon">${c.icon}</span>
          <span class="category-label">${CraftShop.escapeHtml(c.label)}</span>
        </button>`
    ).join("");

    grid.querySelectorAll(".category-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category;
        document.getElementById("products").scrollIntoView({ behavior: "smooth" });
        renderFilters();
        renderProductList();
      });
    });
  }

  function renderFilters() {
    const container = document.getElementById("filterCategories");
    if (!container) return;

    const chips = [
      `<button type="button" class="filter-chip${activeCategory === "all" ? " active" : ""}" data-cat="all">すべて</button>`,
      ...getCategories().map(
        (c) =>
          `<button type="button" class="filter-chip${activeCategory === c.id ? " active" : ""}" data-cat="${c.id}">${CraftShop.escapeHtml(c.label)}</button>`
      ),
    ];
    container.innerHTML = chips.join("");

    container.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeCategory = chip.dataset.cat;
        renderFilters();
        renderProductList();
      });
    });
  }

  function renderProductList() {
    const grid = document.getElementById("productGrid");
    const empty = document.getElementById("emptyMessage");
    const countEl = document.getElementById("productCount");
    if (!grid) return;

    const list = filterProducts();
    if (countEl) countEl.textContent = `${list.length} 点の作品`;

    if (list.length === 0) {
      grid.innerHTML = "";
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    grid.innerHTML = list.map((p) => renderProductCard(p)).join("");
  }

  function renderFeatured() {
    const grid = document.getElementById("featuredGrid");
    if (!grid) return;
    const featured = getProducts().filter((p) => p.featured).slice(0, 4);
    grid.innerHTML = featured.map((p) => renderProductCard(p)).join("");
  }

  function initNav() {
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");
    if (navToggle && siteNav) {
      navToggle.addEventListener("click", () => {
        const open = siteNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(open));
      });
    }
  }

  function initConfig() {
    const cfg = CraftShop.getConfig();
    const defaults = window.DEFAULT_CRAFT_SHOP_CONFIG || {};

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || "";
    };

    setText("heroLabel", cfg.heroLabel ?? defaults.heroLabel);
    const heroTitle = document.getElementById("heroTitle");
    if (heroTitle) {
      const title = cfg.heroTitle ?? defaults.heroTitle ?? "";
      heroTitle.innerHTML = CraftShop.escapeHtml(title).replace(/\n/g, "<br>");
    }
    setText("heroTagline", cfg.tagline);
    setText("featuredSubtitle", cfg.featuredSubtitle ?? defaults.featuredSubtitle);
    setText("trust1Title", cfg.trust1Title ?? defaults.trust1Title);
    setText("trust1Text", cfg.trust1Text ?? defaults.trust1Text);
    setText("trust2Title", cfg.trust2Title ?? defaults.trust2Title);
    setText("trust2Text", cfg.trust2Text ?? defaults.trust2Text);
    setText("trust3Title", cfg.trust3Title ?? defaults.trust3Title);
    setText("trust3Text", cfg.trust3Text ?? defaults.trust3Text);
    setText("footerTagline", cfg.tagline);
    setText("footerShopName", cfg.shopName);
    setText("footerCopyName", cfg.shopName);

    const year = document.getElementById("footerYear");
    if (year) year.textContent = new Date().getFullYear();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initConfig();
    initNav();
    renderCategoryGrid();
    renderFilters();
    renderFeatured();
    renderProductList();

    const sortSelect = document.getElementById("sortSelect");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        sortBy = sortSelect.value;
        renderProductList();
      });
    }

    if (location.hash === "#products") {
      setTimeout(() => {
        document.getElementById("products")?.scrollIntoView();
      }, 100);
    }
  });
})();
