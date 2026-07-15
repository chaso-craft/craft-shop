(function () {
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

  function getQueryId() {
    return new URLSearchParams(location.search).get("id");
  }

  function renderProduct(product) {
    document.title = `${product.name} | ${CraftShop.getConfig().shopName || "Chaso Craft Studio"}`;
    document.getElementById("breadcrumbName").textContent = product.name;

    const gallery = document.getElementById("productGallery");
    const images = CraftShop.getProductGalleryImages(product);
    gallery.innerHTML = CraftShop.renderProductGallery(product);

    gallery.querySelectorAll(".gallery-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.index, 10);
        const mainImg = document.getElementById("galleryMainImg");
        if (mainImg && images[idx]) mainImg.src = images[idx];
        gallery.querySelectorAll(".gallery-thumb").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    const tagsEl = document.getElementById("productTags");
    tagsEl.innerHTML = (product.tags || [])
      .map((t) => `<span class="tag">${CraftShop.escapeHtml(t)}</span>`)
      .join("");

    document.getElementById("productName").textContent = product.name;
    document.getElementById("productCategory").textContent = CraftShop.getCategoryLabel(product.category);
    document.getElementById("productPrice").textContent = CraftShop.formatPrice(product.price);

    const stockEl = document.getElementById("productStock");
    if (product.stock <= 0) {
      stockEl.textContent = "売り切れ";
      stockEl.classList.add("low");
    } else if (product.stock <= 3) {
      stockEl.textContent = `残り ${product.stock} 点`;
      stockEl.classList.add("low");
    } else {
      stockEl.textContent = "在庫あり";
    }

    document.getElementById("productDescription").textContent = product.description;

    const detailsEl = document.getElementById("productDetails");
    if (product.details) {
      detailsEl.innerHTML = `<dt>仕様・詳細</dt><dd>${CraftShop.escapeHtml(product.details)}</dd>`;
    } else {
      detailsEl.innerHTML = "";
    }

    const cfg = CraftShop.getConfig();
    const shippingNote = document.getElementById("shippingNote");
    shippingNote.textContent = `${CraftShop.formatPrice(cfg.shippingFee || 500)}（${CraftShop.formatPrice(cfg.freeShippingFrom || 5000)}以上で送料無料）`;

    const qtyInput = document.getElementById("qtyInput");
    qtyInput.max = product.stock;
    qtyInput.value = 1;

    const addBtn = document.getElementById("addToCartBtn");
    if (product.stock <= 0) {
      addBtn.disabled = true;
      addBtn.textContent = "売り切れ";
    }

    addBtn.addEventListener("click", () => {
      const qty = parseInt(qtyInput.value, 10) || 1;
      const ok = CraftShop.addToCart(product.id, qty);
      const msgEl = document.getElementById("addMessage");
      if (ok) {
        msgEl.textContent = "カートに追加しました";
        msgEl.className = "message success";
        showToast("カートに追加しました");
      } else {
        msgEl.textContent = "在庫が足りません";
        msgEl.className = "message error";
      }
    });

    const related = CraftShop.getProducts()
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
    if (related.length) {
      document.getElementById("relatedSection").hidden = false;
      document.getElementById("relatedGrid").innerHTML = related
        .map((p) => CraftShop.renderProductCard(p))
        .join("");
    }

    document.getElementById("productDetail").hidden = false;
  }

  document.addEventListener("DOMContentLoaded", () => {
    CraftShop.initHeader();

    const footerYear = document.getElementById("footerYear");
    if (footerYear) footerYear.textContent = new Date().getFullYear();
    const footerCopy = document.getElementById("footerCopyName");
    if (footerCopy) footerCopy.textContent = CraftShop.getConfig().shopName || "";

    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");
    if (navToggle && siteNav) {
      navToggle.addEventListener("click", () => {
        const open = siteNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(open));
      });
    }

    const id = getQueryId();
    const product = id ? CraftShop.getProduct(id) : null;
    if (!product) {
      document.getElementById("productNotFound").hidden = false;
      return;
    }
    renderProduct(product);
  });
})();
