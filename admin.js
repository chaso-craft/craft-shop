(function () {
  let editingId = null;
  let formIconImage = null;
  let formDetailImages = [];
  let unsubscribeOrders = null;
  let ordersAuthVersion = 0;

  function renderImagePreviews() {
    const iconPreview = document.getElementById("iconImagePreview");
    const clearIconBtn = document.getElementById("clearIconImage");
    const iconSrc = formIconImage || CraftShop.DEFAULT_PRODUCT_IMAGE;
    iconPreview.innerHTML = `<img src="${iconSrc}" alt="アイコン画像のプレビュー">`;
    clearIconBtn.hidden = !formIconImage;

    const detailGrid = document.getElementById("detailImagesPreview");
    if (!formDetailImages.length) {
      detailGrid.innerHTML = `<p class="hint-text">詳細用画像はまだありません（最大 ${CraftShop.MAX_DETAIL_IMAGES} 枚）</p>`;
      return;
    }
    detailGrid.innerHTML = formDetailImages
      .map(
        (src, i) => `
        <div class="image-preview-item">
          <img src="${src}" alt="詳細画像 ${i + 1}">
          <button type="button" class="image-preview-remove" data-index="${i}" aria-label="画像 ${i + 1} を削除">×</button>
        </div>`
      )
      .join("");

    detailGrid.querySelectorAll(".image-preview-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.index, 10);
        formDetailImages.splice(idx, 1);
        renderImagePreviews();
      });
    });
  }

  function resetImageForm() {
    formIconImage = null;
    formDetailImages = [];
    const iconInput = document.getElementById("formIconImage");
    const detailInput = document.getElementById("formDetailImages");
    if (iconInput) iconInput.value = "";
    if (detailInput) detailInput.value = "";
    renderImagePreviews();
  }

  function loadProductImages(product) {
    formIconImage = product.iconImage || null;
    formDetailImages = Array.isArray(product.detailImages)
      ? product.detailImages.slice(0, CraftShop.MAX_DETAIL_IMAGES)
      : [];
    renderImagePreviews();
  }

  async function handleIconImageSelect(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      formIconImage = await CraftShop.compressImageFile(file);
      renderImagePreviews();
    } catch (err) {
      alert(err.message || "画像の読み込みに失敗しました。");
    }
  }

  async function handleDetailImagesSelect(e) {
    const files = [...e.target.files];
    e.target.value = "";
    for (const file of files) {
      if (formDetailImages.length >= CraftShop.MAX_DETAIL_IMAGES) {
        alert(`詳細用画像は最大 ${CraftShop.MAX_DETAIL_IMAGES} 枚までです。`);
        break;
      }
      if (!file.type.startsWith("image/")) continue;
      try {
        const data = await CraftShop.compressImageFile(file);
        formDetailImages.push(data);
      } catch (err) {
        alert(err.message || "画像の読み込みに失敗しました。");
        break;
      }
    }
    renderImagePreviews();
  }

  function switchTab(name) {
    document.querySelectorAll(".admin-tab").forEach((t) => {
      const active = t.dataset.tab === name;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.getElementById("tabProducts").hidden = name !== "products";
    document.getElementById("tabCategories").hidden = name !== "categories";
    document.getElementById("tabOrders").hidden = name !== "orders";
    document.getElementById("tabSettings").hidden = name !== "settings";
  }

  function renderProductTable() {
    const tbody = document.getElementById("productTableBody");
    const products = CraftShop.getProducts();

    tbody.innerHTML = products
      .map(
        (p) => `
      <tr>
        <td>
          <div class="thumb-cell">
            ${CraftShop.renderProductImage(p, "product-thumb")}
            <span>${CraftShop.escapeHtml(p.name)}</span>
          </div>
        </td>
        <td>${CraftShop.escapeHtml(CraftShop.getCategoryLabel(p.category))}</td>
        <td>${CraftShop.formatPrice(p.price)}</td>
        <td>${p.stock}</td>
        <td>${p.featured ? "★" : "—"}</td>
        <td>
          <button type="button" class="btn btn-outline btn-small edit-btn" data-id="${CraftShop.escapeHtml(p.id)}">編集</button>
          <button type="button" class="btn btn-danger btn-small delete-btn" data-id="${CraftShop.escapeHtml(p.id)}">削除</button>
        </td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => openDialog(btn.dataset.id));
    });

    tbody.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!confirm("この作品を削除しますか？")) return;
        const products = CraftShop.getProducts().filter((p) => p.id !== btn.dataset.id);
        CraftShop.saveProducts(products);
        renderProductTable();
      });
    });
  }

  function showOrdersMessage(text, type) {
    const el = document.getElementById("ordersMessage");
    el.textContent = text;
    el.className = "message " + (type || "");
  }

  async function renderOrders() {
    const list = document.getElementById("ordersList");
    const empty = document.getElementById("noOrders");
    showOrdersMessage("注文データを読み込んでいます…");

    let orders;
    try {
      orders = await CraftShop.getOrders();
    } catch (err) {
      console.error("注文データの取得に失敗しました", err);
      list.innerHTML = "";
      empty.hidden = true;
      showOrdersMessage("注文データを取得できませんでした。", "error");
      return;
    }
    showOrdersMessage("");

    if (!orders.length) {
      list.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    list.innerHTML = orders
      .map((o) => {
        const date = new Date(o.createdAt).toLocaleString("ja-JP");
        const items = o.items
          .map((i) => `<li>${CraftShop.escapeHtml(i.name)} × ${i.qty}（${CraftShop.formatPrice(i.subtotal)}）</li>`)
          .join("");
        return `
        <article class="order-card">
          <header>
            <span class="order-id">${CraftShop.escapeHtml(o.id)}</span>
            <span class="order-date">${date}</span>
          </header>
          <p><strong>${CraftShop.escapeHtml(o.customer.name)}</strong> 様 / ${CraftShop.escapeHtml(o.customer.email)}</p>
          <p class="hint-text">〒${CraftShop.escapeHtml(o.customer.zip)} ${CraftShop.escapeHtml(o.customer.address)} / ${CraftShop.escapeHtml(o.customer.phone)}</p>
          <p class="hint-text">お支払い：${CraftShop.escapeHtml(CraftShop.getPaymentLabel(o.customer.payment))}</p>
          <ul class="order-items">${items}</ul>
          <p class="order-total">合計 ${CraftShop.formatPrice(o.total)}（送料 ${o.shipping === 0 ? "無料" : CraftShop.formatPrice(o.shipping)}）</p>
          ${o.customer.note ? `<p class="hint-text">備考：${CraftShop.escapeHtml(o.customer.note)}</p>` : ""}
          <div class="order-actions">
            <label>ステータス
              <select class="order-status" data-id="${CraftShop.escapeHtml(o.id)}">
                ${[
                  ["new", "新規"],
                  ["processing", "対応中"],
                  ["shipped", "発送済み"],
                  ["completed", "完了"],
                  ["cancelled", "キャンセル"],
                ]
                  .map(([value, label]) => `<option value="${value}"${o.status === value ? " selected" : ""}>${label}</option>`)
                  .join("")}
              </select>
            </label>
            <button type="button" class="btn btn-danger btn-small order-delete" data-id="${CraftShop.escapeHtml(o.id)}">注文を削除</button>
          </div>
        </article>`;
      })
      .join("");

    list.querySelectorAll(".order-status").forEach((select) => {
      select.addEventListener("change", async () => {
        select.disabled = true;
        try {
          await CraftShop.updateOrderStatus(select.dataset.id, select.value);
          showOrdersMessage("注文ステータスを更新しました。", "success");
        } catch (err) {
          console.error("注文ステータスの更新に失敗しました", err);
          showOrdersMessage("注文ステータスを更新できませんでした。", "error");
          await renderOrders();
        } finally {
          select.disabled = false;
        }
      });
    });

    list.querySelectorAll(".order-delete").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm(`注文「${button.dataset.id}」を削除しますか？`)) return;
        button.disabled = true;
        try {
          await CraftShop.deleteOrder(button.dataset.id);
          showOrdersMessage("注文を削除しました。", "success");
        } catch (err) {
          console.error("注文の削除に失敗しました", err);
          showOrdersMessage("注文を削除できませんでした。", "error");
          button.disabled = false;
        }
      });
    });
  }

  async function setOrdersAuthState(session) {
    const authVersion = ++ordersAuthVersion;
    const auth = document.getElementById("ordersAuth");
    const content = document.getElementById("ordersAdminContent");
    auth.hidden = !!session;
    content.hidden = !session;

    if (unsubscribeOrders) {
      unsubscribeOrders();
      unsubscribeOrders = null;
    }
    if (session) {
      await renderOrders();
      if (authVersion !== ordersAuthVersion) return;
      unsubscribeOrders = CraftShop.subscribeToOrders(() => renderOrders());
    }
  }

  function fillSettingsForm() {
    const cfg = CraftShop.getConfig();
    const defaults = window.DEFAULT_CRAFT_SHOP_CONFIG || {};
    document.getElementById("cfgShopName").value = cfg.shopName || "";
    document.getElementById("cfgTagline").value = cfg.tagline || "";
    document.getElementById("cfgMakerName").value = cfg.makerName || "";
    document.getElementById("cfgEmail").value = cfg.email || "";
    document.getElementById("cfgInstagram").value = cfg.instagram || "";
    document.getElementById("cfgShippingFee").value = cfg.shippingFee ?? 500;
    document.getElementById("cfgFreeShippingFrom").value = cfg.freeShippingFrom ?? 5000;
    document.getElementById("cfgCurrency").value = cfg.currency || "¥";
    document.getElementById("cfgHeroLabel").value = cfg.heroLabel ?? defaults.heroLabel ?? "";
    document.getElementById("cfgHeroTitle").value = cfg.heroTitle ?? defaults.heroTitle ?? "";
    document.getElementById("cfgFeaturedSubtitle").value = cfg.featuredSubtitle ?? defaults.featuredSubtitle ?? "";
    document.getElementById("cfgTrust1Title").value = cfg.trust1Title ?? defaults.trust1Title ?? "";
    document.getElementById("cfgTrust1Text").value = cfg.trust1Text ?? defaults.trust1Text ?? "";
    document.getElementById("cfgTrust2Title").value = cfg.trust2Title ?? defaults.trust2Title ?? "";
    document.getElementById("cfgTrust2Text").value = cfg.trust2Text ?? defaults.trust2Text ?? "";
    document.getElementById("cfgTrust3Title").value = cfg.trust3Title ?? defaults.trust3Title ?? "";
    document.getElementById("cfgTrust3Text").value = cfg.trust3Text ?? defaults.trust3Text ?? "";
    updateSettingsPreview();
  }

  function readSettingsFromForm() {
    const form = document.getElementById("shopConfigForm");
    return {
      shopName: form.shopName.value.trim(),
      tagline: form.tagline.value.trim(),
      heroLabel: form.heroLabel.value.trim(),
      heroTitle: form.heroTitle.value.trim(),
      featuredSubtitle: form.featuredSubtitle.value.trim(),
      trust1Title: form.trust1Title.value.trim(),
      trust1Text: form.trust1Text.value.trim(),
      trust2Title: form.trust2Title.value.trim(),
      trust2Text: form.trust2Text.value.trim(),
      trust3Title: form.trust3Title.value.trim(),
      trust3Text: form.trust3Text.value.trim(),
    };
  }

  function updateSettingsPreview() {
    const data = readSettingsFromForm();
    const defaults = window.DEFAULT_CRAFT_SHOP_CONFIG || {};

    const setText = (id, value, fallback) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value || fallback || "";
    };

    setText("previewShopName", data.shopName, defaults.shopName);
    setText("previewFooterShopName", data.shopName, defaults.shopName);
    setText("previewHeroLabel", data.heroLabel, defaults.heroLabel);
    setText("previewHeroTagline", data.tagline, defaults.tagline);
    setText("previewFooterTagline", data.tagline, defaults.tagline);
    setText("previewFeaturedSubtitle", data.featuredSubtitle, defaults.featuredSubtitle);
    setText("previewTrust1Title", data.trust1Title, defaults.trust1Title);
    setText("previewTrust1Text", data.trust1Text, defaults.trust1Text);
    setText("previewTrust2Title", data.trust2Title, defaults.trust2Title);
    setText("previewTrust2Text", data.trust2Text, defaults.trust2Text);
    setText("previewTrust3Title", data.trust3Title, defaults.trust3Title);
    setText("previewTrust3Text", data.trust3Text, defaults.trust3Text);

    const heroTitleEl = document.getElementById("previewHeroTitle");
    if (heroTitleEl) {
      const title = data.heroTitle || defaults.heroTitle || "";
      heroTitleEl.innerHTML = CraftShop.escapeHtml(title).replace(/\n/g, "<br>");
    }
  }

  function bindSettingsPreview() {
    const form = document.getElementById("shopConfigForm");
    if (!form) return;
    form.addEventListener("input", updateSettingsPreview);
    form.addEventListener("change", updateSettingsPreview);
  }

  function showSettingsMessage(text, type) {
    const el = document.getElementById("settingsMessage");
    el.textContent = text;
    el.className = "message " + (type || "");
  }

  function fillCategorySelect() {
    const sel = document.getElementById("formCategory");
    const categories = CraftShop.getCategories();
    if (!categories.length) {
      sel.innerHTML = `<option value="">カテゴリーがありません</option>`;
      return;
    }
    sel.innerHTML = categories
      .map((c) => `<option value="${c.id}">${CraftShop.escapeHtml(c.label)}</option>`)
      .join("");
  }

  function showCategoryMessage(text, type) {
    const el = document.getElementById("categoryMessage");
    el.textContent = text;
    el.className = "message " + (type || "");
  }

  function renderCategoryTable() {
    const tbody = document.getElementById("categoryTableBody");
    const categories = CraftShop.getCategories();

    if (!categories.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="empty-message">カテゴリーがありません。上のフォームから追加してください。</td></tr>`;
      return;
    }

    tbody.innerHTML = categories
      .map((c) => {
        const count = CraftShop.getCategoryProductCount(c.id);
        const canDelete = count === 0;
        return `
        <tr>
          <td class="category-icon-cell">${c.icon || "🏷️"}</td>
          <td>${CraftShop.escapeHtml(c.label)}</td>
          <td>${count} 点</td>
          <td>
            <button type="button" class="btn btn-danger btn-small delete-category-btn" data-id="${CraftShop.escapeHtml(c.id)}" ${canDelete ? "" : "disabled title=\"作品が登録されているため削除できません\""}>削除</button>
          </td>
        </tr>`;
      })
      .join("");

    tbody.querySelectorAll(".delete-category-btn:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = CraftShop.getCategories().find((c) => c.id === btn.dataset.id);
        if (!cat) return;
        if (!confirm(`「${cat.label}」を削除しますか？`)) return;
        const result = CraftShop.deleteCategory(btn.dataset.id);
        if (result.ok) {
          showCategoryMessage("カテゴリーを削除しました。", "success");
          renderCategoryTable();
          fillCategorySelect();
        } else {
          showCategoryMessage(result.message, "error");
        }
      });
    });
  }

  function openDialog(id) {
    const dialog = document.getElementById("productDialog");
    const form = document.getElementById("productForm");
    form.reset();
    fillCategorySelect();
    resetImageForm();

    if (id) {
      const p = CraftShop.getProduct(id);
      if (!p) return;
      editingId = id;
      document.getElementById("dialogTitle").textContent = "作品を編集";
      document.getElementById("formId").value = p.id;
      document.getElementById("formName").value = p.name;
      document.getElementById("formPrice").value = p.price;
      document.getElementById("formCategory").value = p.category;
      document.getElementById("formDescription").value = p.description;
      document.getElementById("formDetails").value = p.details || "";
      document.getElementById("formStock").value = p.stock;
      document.getElementById("formTags").value = (p.tags || []).join(", ");
      document.getElementById("formFeatured").checked = !!p.featured;
      loadProductImages(p);
    } else {
      editingId = null;
      document.getElementById("dialogTitle").textContent = "作品を追加";
      document.getElementById("formId").value = "";
      document.getElementById("formStock").value = 5;
    }
    dialog.showModal();
  }

  document.addEventListener("DOMContentLoaded", () => {
    fillCategorySelect();
    renderProductTable();
    renderCategoryTable();
    fillSettingsForm();
    bindSettingsPreview();

    CraftShop.getAdminSession()
      .then(setOrdersAuthState)
      .catch((err) => {
        console.error("管理者セッションの確認に失敗しました", err);
        document.getElementById("ordersAuthMessage").textContent =
          "Supabaseへ接続できませんでした。設定を確認してください。";
        document.getElementById("ordersAuthMessage").className = "message error";
      });
    CraftShop.onAdminAuthStateChange(setOrdersAuthState);

    document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const button = form.querySelector('button[type="submit"]');
      const message = document.getElementById("ordersAuthMessage");
      button.disabled = true;
      message.textContent = "";
      try {
        await CraftShop.signInAdmin(form.email.value, form.password.value);
        form.reset();
      } catch (err) {
        console.error("管理者ログインに失敗しました", err);
        message.textContent = "メールアドレスまたはパスワードが正しくありません。";
        message.className = "message error";
      } finally {
        button.disabled = false;
      }
    });

    document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
      try {
        await CraftShop.signOutAdmin();
      } catch (err) {
        console.error("ログアウトに失敗しました", err);
        showOrdersMessage("ログアウトできませんでした。", "error");
      }
    });

    document.getElementById("categoryForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      const result = CraftShop.addCategory({
        label: form.label.value,
        icon: form.icon.value,
      });
      if (result.ok) {
        form.reset();
        showCategoryMessage(`「${result.category.label}」を追加しました。`, "success");
        renderCategoryTable();
        fillCategorySelect();
      } else {
        showCategoryMessage(result.message, "error");
      }
    });

    document.getElementById("resetCategoriesBtn").addEventListener("click", () => {
      if (!confirm("カテゴリーを初期状態に戻します。作品に設定されているカテゴリーIDはそのまま残ります。よろしいですか？")) return;
      CraftShop.resetCategories();
      renderCategoryTable();
      fillCategorySelect();
      showCategoryMessage("カテゴリーを初期状態に戻しました。", "success");
    });

    document.getElementById("shopConfigForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      CraftShop.saveShopConfig({
        shopName: form.shopName.value.trim(),
        tagline: form.tagline.value.trim(),
        makerName: form.makerName.value.trim(),
        email: form.email.value.trim(),
        instagram: form.instagram.value.trim(),
        shippingFee: parseInt(form.shippingFee.value, 10) || 0,
        freeShippingFrom: parseInt(form.freeShippingFrom.value, 10) || 0,
        currency: form.currency.value.trim() || "¥",
        heroLabel: form.heroLabel.value.trim(),
        heroTitle: form.heroTitle.value.trim(),
        featuredSubtitle: form.featuredSubtitle.value.trim(),
        trust1Title: form.trust1Title.value.trim(),
        trust1Text: form.trust1Text.value.trim(),
        trust2Title: form.trust2Title.value.trim(),
        trust2Text: form.trust2Text.value.trim(),
        trust3Title: form.trust3Title.value.trim(),
        trust3Text: form.trust3Text.value.trim(),
      });
      showSettingsMessage("設定を保存しました。ショップページを開き直すと反映されます。", "success");
    });

    document.getElementById("resetShopConfigBtn").addEventListener("click", () => {
      if (!confirm("ショップの基本情報を初期値に戻します。よろしいですか？")) return;
      CraftShop.resetShopConfig();
      fillSettingsForm();
      showSettingsMessage("初期値に戻しました。", "success");
    });

    document.querySelectorAll(".admin-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    });

    document.getElementById("formIconImage").addEventListener("change", handleIconImageSelect);
    document.getElementById("formDetailImages").addEventListener("change", handleDetailImagesSelect);
    document.getElementById("clearIconImage").addEventListener("click", () => {
      formIconImage = null;
      renderImagePreviews();
    });

    document.getElementById("newProductBtn").addEventListener("click", () => openDialog(null));

    document.getElementById("cancelDialogBtn").addEventListener("click", () => {
      document.getElementById("productDialog").close();
    });

    document.getElementById("productForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      const products = CraftShop.getProducts();
      const id = form.id.value || CraftShop.generateId();
      const tags = form.tags.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const data = {
        id,
        name: form.name.value.trim(),
        price: parseInt(form.price.value, 10) || 0,
        category: form.category.value,
        description: form.description.value.trim(),
        details: form.details.value.trim(),
        stock: parseInt(form.stock.value, 10) || 0,
        iconImage: formIconImage || null,
        detailImages: formDetailImages.slice(0, CraftShop.MAX_DETAIL_IMAGES),
        featured: form.featured.checked,
        tags,
        createdAt: editingId
          ? products.find((p) => p.id === editingId)?.createdAt || new Date().toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      };

      const idx = products.findIndex((p) => p.id === id);
      if (idx >= 0) {
        products[idx] = data;
      } else {
        products.unshift(data);
      }
      CraftShop.saveProducts(products);
      document.getElementById("productDialog").close();
      renderProductTable();
    });

    document.getElementById("resetDataBtn").addEventListener("click", () => {
      if (!confirm("作品とカテゴリーをサンプルデータに戻します。よろしいですか？")) return;
      CraftShop.resetShopData();
      renderProductTable();
      renderCategoryTable();
      fillCategorySelect();
    });
  });
})();
