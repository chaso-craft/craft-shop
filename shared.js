import { createClient } from "@supabase/supabase-js";

(function () {
  const STORAGE_KEY = "craft-shop-data-v1";
  const CONFIG_KEY = "craft-shop-config-v1";
  const CART_KEY = "craft-shop-cart-v1";
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const supabase =
    supabaseUrl && supabasePublishableKey
      ? createClient(supabaseUrl, supabasePublishableKey)
      : null;

  function getSupabase() {
    if (!supabase) {
      throw new Error("Supabase接続情報が設定されていません。.env を確認してください。");
    }
    return supabase;
  }

  function getDefaultConfig() {
    return { ...(window.DEFAULT_CRAFT_SHOP_CONFIG || {}) };
  }

  function loadShopConfig() {
    const defaults = getDefaultConfig();
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) {
      window.CRAFT_SHOP_CONFIG = { ...defaults };
      return window.CRAFT_SHOP_CONFIG;
    }
    try {
      const saved = JSON.parse(raw);
      window.CRAFT_SHOP_CONFIG = { ...defaults, ...saved };
    } catch {
      window.CRAFT_SHOP_CONFIG = { ...defaults };
    }
    return window.CRAFT_SHOP_CONFIG;
  }

  function getConfig() {
    if (!window.CRAFT_SHOP_CONFIG) loadShopConfig();
    return window.CRAFT_SHOP_CONFIG;
  }

  function saveShopConfig(data) {
    const next = { ...getConfig(), ...data };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
    window.CRAFT_SHOP_CONFIG = next;
    return next;
  }

  function resetShopConfig() {
    localStorage.removeItem(CONFIG_KEY);
    window.CRAFT_SHOP_CONFIG = getDefaultConfig();
    return window.CRAFT_SHOP_CONFIG;
  }

  loadShopConfig();

  const DEFAULT_CATEGORIES = [
    { id: "accessory", label: "アクセサリー", icon: "✨" },
    { id: "bag", label: "バッグ・ポーチ", icon: "👜" },
    { id: "embroidery", label: "刺繍・刺し子", icon: "🪡" },
    { id: "knit", label: "編み物", icon: "🧶" },
    { id: "interior", label: "インテリア", icon: "🏠" },
    { id: "kids", label: "キッズ", icon: "🧸" },
    { id: "kit", label: "キット・素材", icon: "📦" },
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: "p1",
      name: "リネンの刺繍コースター（4枚セット）",
      price: 2800,
      category: "embroidery",
      description: "天然リネンに小花の刺繍を施したコースター。テーブルにやさしい彩りを添えます。",
      details: "素材：リネン100% / サイズ：約10cm角 / 洗濯：手洗い推奨",
      color: "#e8d5c4",
      emoji: "🪡",
      stock: 8,
      featured: true,
      tags: ["人気", "ギフト"],
      createdAt: "2026-03-01",
    },
    {
      id: "p2",
      name: "ウールのミニマフラー",
      price: 4500,
      category: "knit",
      description: "ふんわりとした触り心地のミニマフラー。通勤・通学のお供に。",
      details: "素材：メリノウール / サイズ：約120×18cm / カラー：生成り",
      color: "#d4c4b0",
      emoji: "🧣",
      stock: 5,
      featured: true,
      tags: ["新作"],
      createdAt: "2026-05-20",
    },
    {
      id: "p3",
      name: "ハンドステッチのトートバッグ",
      price: 6800,
      category: "bag",
      description: "丈夫なキャンバス地に手縫いのステッチがアクセント。A4サイズが入ります。",
      details: "素材：コットンキャンバス / サイズ：約38×32×10cm / 内ポケット付き",
      color: "#c9b8a8",
      emoji: "👜",
      stock: 3,
      featured: true,
      tags: ["一点もの"],
      createdAt: "2026-04-10",
    },
    {
      id: "p4",
      name: "ビーズのピアス（ペア）",
      price: 1980,
      category: "accessory",
      description: "ガラスビーズを一つひとつ丁寧に編み込んだピアス。軽くてつけ心地◎",
      details: "素材：ガラスビーズ・真鍮 / 全長：約3cm / 金具：チタンポスト",
      color: "#f0e6dc",
      emoji: "✨",
      stock: 12,
      featured: false,
      tags: [],
      createdAt: "2026-02-15",
    },
    {
      id: "p5",
      name: "刺し子のクッションカバー",
      price: 5200,
      category: "embroidery",
      description: "伝統的な刺し子模様をモダンにアレンジ。45cm角のクッションに。",
      details: "素材：コットンリネン / サイズ：45×45cm / ファスナー式",
      color: "#b8c9b0",
      emoji: "🛋️",
      stock: 4,
      featured: false,
      tags: ["インテリア"],
      createdAt: "2026-01-20",
    },
    {
      id: "p6",
      name: "編みぐるみのうさぎ",
      price: 3200,
      category: "kids",
      description: "やさしい表情のうさぎさん。お子様のお昼寝のおともに。",
      details: "素材：アクリル毛糸 / サイズ：約18cm / 洗濯：手洗い",
      color: "#f5e0e8",
      emoji: "🐰",
      stock: 6,
      featured: true,
      tags: ["ギフト"],
      createdAt: "2026-05-01",
    },
    {
      id: "p7",
      name: "マクラメのプラントハンガー",
      price: 3800,
      category: "interior",
      description: "ナチュラルなコットン糸で編んだ吊り下げ。観葉植物のインテリアに。",
      details: "素材：コットン糸 / 全長：約90cm / 鉢径：最大15cm対応",
      color: "#e0d6c8",
      emoji: "🪴",
      stock: 7,
      featured: false,
      tags: [],
      createdAt: "2026-03-25",
    },
    {
      id: "p8",
      name: "刺繍キット「野の花」",
      price: 2400,
      category: "kit",
      description: "初心者向け刺繍キット。布・糸・針・説明書がセットになっています。",
      details: "内容：リネン布、刺繍糸6色、針、フープ、説明書 / 完成サイズ：約15cm角",
      color: "#dce8d4",
      emoji: "📦",
      stock: 15,
      featured: false,
      tags: ["初心者向け"],
      createdAt: "2026-04-05",
    },
    {
      id: "p9",
      name: "レース編みの巾着ポーチ",
      price: 1680,
      category: "bag",
      description: "繊細なレース編みの巾着。化粧ポーチや小物入れに。",
      details: "素材：コットン糸 / サイズ：約12×15cm / 紐：シルクコード",
      color: "#f8f0e8",
      emoji: "🎀",
      stock: 10,
      featured: false,
      tags: [],
      createdAt: "2026-02-28",
    },
    {
      id: "p10",
      name: "フェルトのブローチ",
      price: 1280,
      category: "accessory",
      description: "羊毛フェルトで作ったお花のブローチ。コートやバッグのアクセントに。",
      details: "素材：羊毛フェルト / サイズ：約4cm / ピン付き",
      color: "#f0d4d8",
      emoji: "🌸",
      stock: 20,
      featured: false,
      tags: ["プチギフト"],
      createdAt: "2026-05-15",
    },
  ];

  function getInitialData() {
    return {
      products: [...DEFAULT_PRODUCTS],
      categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    };
  }

  function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      const data = JSON.parse(raw);
      let changed = false;
      if (!Array.isArray(data.products)) {
        data.products = [...DEFAULT_PRODUCTS];
        changed = true;
      }
      if (!Array.isArray(data.categories) || data.categories.length === 0) {
        data.categories = DEFAULT_CATEGORIES.map((c) => ({ ...c }));
        changed = true;
      }
      if (changed) saveData(data);
      return data;
    } catch {
      const initial = getInitialData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getProducts() {
    return loadData().products;
  }

  function getProduct(id) {
    return getProducts().find((p) => p.id === id) || null;
  }

  function saveProducts(products) {
    const data = loadData();
    saveData({ ...data, products });
  }

  function getCategories() {
    return loadData().categories;
  }

  function saveCategories(categories) {
    const data = loadData();
    saveData({ ...data, categories });
  }

  function getCategoryProductCount(categoryId) {
    return getProducts().filter((p) => p.category === categoryId).length;
  }

  function generateCategoryId() {
    return "cat_" + Date.now().toString(36);
  }

  function addCategory({ label, icon }) {
    const name = String(label || "").trim();
    if (!name) return { ok: false, message: "カテゴリー名を入力してください。" };

    const categories = getCategories();
    if (categories.some((c) => c.label === name)) {
      return { ok: false, message: "同じ名前のカテゴリーがすでにあります。" };
    }

    const category = {
      id: generateCategoryId(),
      label: name,
      icon: String(icon || "").trim() || "🏷️",
    };
    categories.push(category);
    saveCategories(categories);
    return { ok: true, category };
  }

  function deleteCategory(categoryId) {
    const count = getCategoryProductCount(categoryId);
    if (count > 0) {
      return {
        ok: false,
        message: `このカテゴリーには作品が ${count} 点登録されています。先に作品を別カテゴリーへ変更するか削除してください。`,
      };
    }
    const categories = getCategories().filter((c) => c.id !== categoryId);
    if (categories.length === getCategories().length) {
      return { ok: false, message: "カテゴリーが見つかりません。" };
    }
    saveCategories(categories);
    return { ok: true };
  }

  function resetCategories() {
    saveCategories(DEFAULT_CATEGORIES.map((c) => ({ ...c })));
  }

  function resetShopData() {
    saveData(getInitialData());
  }

  function getCategoryLabel(id) {
    const cat = getCategories().find((c) => c.id === id);
    return cat ? cat.label : id;
  }

  function formatPrice(n) {
    const cfg = getConfig();
    return (cfg.currency || "¥") + Number(n).toLocaleString("ja-JP");
  }

  function getPaymentLabel(payment) {
    switch (payment) {
      case "bank":
        return "銀行振込";
      case "online":
        return "オンライン決済";
      default:
        return payment || "—";
    }
  }

  function getCart() {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadge();
  }

  function addToCart(productId, qty) {
    const product = getProduct(productId);
    if (!product) return false;
    const amount = Math.max(1, qty || 1);
    const cart = getCart();
    const existing = cart.find((i) => i.productId === productId);
    const currentQty = existing ? existing.qty : 0;
    if (currentQty + amount > product.stock) return false;
    if (existing) {
      existing.qty += amount;
    } else {
      cart.push({ productId, qty: amount });
    }
    saveCart(cart);
    return true;
  }

  function updateCartQty(productId, qty) {
    const cart = getCart();
    const item = cart.find((i) => i.productId === productId);
    if (!item) return;
    const product = getProduct(productId);
    const newQty = Math.max(0, qty);
    if (newQty === 0) {
      saveCart(cart.filter((i) => i.productId !== productId));
      return;
    }
    if (product && newQty > product.stock) return;
    item.qty = newQty;
    saveCart(cart);
  }

  function getCartCount() {
    return getCart().reduce((sum, i) => sum + i.qty, 0);
  }

  function getCartDetails() {
    return getCart()
      .map((item) => {
        const product = getProduct(item.productId);
        if (!product) return null;
        return { ...item, product, subtotal: product.price * item.qty };
      })
      .filter(Boolean);
  }

  function getCartTotal() {
    return getCartDetails().reduce((sum, i) => sum + i.subtotal, 0);
  }

  function getShippingFee(subtotal) {
    const cfg = getConfig();
    if (subtotal >= (cfg.freeShippingFrom || 5000)) return 0;
    return cfg.shippingFee || 500;
  }

  function clearCart() {
    saveCart([]);
  }

  function toDatabaseOrder(order) {
    return {
      id: order.id,
      created_at: order.createdAt,
      customer_name: order.customer.name,
      email: order.customer.email,
      postal_code: order.customer.zip,
      address: order.customer.address,
      phone: order.customer.phone,
      payment_method: order.customer.payment,
      note: order.customer.note || "",
      items: order.items,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      status: order.status || "new",
    };
  }

  function fromDatabaseOrder(row) {
    return {
      id: row.id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      customer: {
        name: row.customer_name,
        email: row.email,
        zip: row.postal_code,
        address: row.address,
        phone: row.phone,
        payment: row.payment_method,
        note: row.note || "",
      },
      items: Array.isArray(row.items) ? row.items : [],
      subtotal: row.subtotal,
      shipping: row.shipping,
      total: row.total,
      status: row.status,
    };
  }

  async function saveOrder(order) {
    const { error } = await getSupabase().from("orders").insert(toDatabaseOrder(order));
    if (error) throw error;
    return order;
  }

  async function getOrders() {
    const { data, error } = await getSupabase()
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(fromDatabaseOrder);
  }

  async function updateOrderStatus(id, status) {
    const { error } = await getSupabase()
      .from("orders")
      .update({ status })
      .eq("id", id);
    if (error) throw error;
  }

  async function deleteOrder(id) {
    const { error } = await getSupabase().from("orders").delete().eq("id", id);
    if (error) throw error;
  }

  function subscribeToOrders(onChange) {
    const channel = getSupabase()
      .channel("admin-orders")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        onChange
      )
      .subscribe();
    return () => {
      getSupabase().removeChannel(channel);
    };
  }

  async function getAdminSession() {
    const { data, error } = await getSupabase().auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async function signInAdmin(email, password) {
    const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.session;
  }

  async function signOutAdmin() {
    const { error } = await getSupabase().auth.signOut();
    if (error) throw error;
  }

  function onAdminAuthStateChange(callback) {
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
      setTimeout(() => callback(session), 0);
    });
    return () => data.subscription.unsubscribe();
  }

  function getOrderStatusLabel(status) {
    switch (status) {
      case "processing":
        return "対応中";
      case "shipped":
        return "発送済み";
      case "completed":
        return "完了";
      case "cancelled":
        return "キャンセル";
      default:
        return "新規";
    }
  }

  function updateStockAfterOrder(items) {
    const products = getProducts();
    items.forEach(({ productId, qty }) => {
      const p = products.find((x) => x.id === productId);
      if (p) p.stock = Math.max(0, p.stock - qty);
    });
    saveProducts(products);
  }

  function updateCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (!badge) return;
    const count = getCartCount();
    badge.textContent = count;
    badge.hidden = count === 0;
  }

  const DEFAULT_PRODUCT_IMAGE = "./assets/default-product.svg";
  const MAX_DETAIL_IMAGES = 5;

  function getProductThumbnail(product) {
    if (product && product.iconImage) return product.iconImage;
    return DEFAULT_PRODUCT_IMAGE;
  }

  function getProductGalleryImages(product) {
    const images = [getProductThumbnail(product)];
    const details = product && Array.isArray(product.detailImages)
      ? product.detailImages.slice(0, MAX_DETAIL_IMAGES)
      : [];
    details.forEach((src) => {
      if (src && !images.includes(src)) images.push(src);
    });
    return images;
  }

  function compressImageFile(file, maxWidth, quality) {
    const width = maxWidth || 800;
    const q = quality || 0.82;
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("画像ファイルを選択してください。"));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let w = img.width;
          let h = img.height;
          if (w > width) {
            h = Math.round((h * width) / w);
            w = width;
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", q));
        };
        img.onerror = () => reject(new Error("画像の読み込みに失敗しました。"));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error("ファイルの読み込みに失敗しました。"));
      reader.readAsDataURL(file);
    });
  }

  function renderProductImage(product, className) {
    const cls = className || "product-thumb";
    const src = getProductThumbnail(product);
    const alt = escapeHtml(product.name || "作品");
    return `<div class="${cls}">
      <img src="${src}" alt="${alt}" class="product-img" loading="lazy">
    </div>`;
  }

  function renderProductGallery(product) {
    const images = getProductGalleryImages(product);
    const alt = escapeHtml(product.name || "作品");
    const thumbs = images
      .map(
        (src, i) =>
          `<button type="button" class="gallery-thumb${i === 0 ? " active" : ""}" data-index="${i}" aria-label="画像 ${i + 1}">
            <img src="${src}" alt="" class="product-img">
          </button>`
      )
      .join("");
    return `
      <div class="product-gallery-wrap">
        <div class="product-gallery-main">
          <img id="galleryMainImg" src="${images[0]}" alt="${alt}" class="product-img">
        </div>
        ${images.length > 1 ? `<div class="product-gallery-thumbs" role="tablist" aria-label="商品画像">${thumbs}</div>` : ""}
      </div>`;
  }

  function renderProductCard(product) {
    const tags = (product.tags || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join("");
    return `
      <article class="product-card" data-id="${escapeHtml(product.id)}">
        <a href="./product.html?id=${encodeURIComponent(product.id)}" class="product-card-link">
          ${renderProductImage(product, "product-card-image")}
          <div class="product-card-body">
            ${tags ? `<div class="product-tags">${tags}</div>` : ""}
            <h3 class="product-name">${escapeHtml(product.name)}</h3>
            <p class="product-category">${escapeHtml(getCategoryLabel(product.category))}</p>
            <p class="product-price">${formatPrice(product.price)}</p>
          </div>
        </a>
      </article>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function generateId() {
    return "p" + Date.now().toString(36);
  }

  function initHeader() {
    const cfg = getConfig();
    const shopNameEl = document.getElementById("shopName");
    if (shopNameEl) shopNameEl.textContent = cfg.shopName || "手芸ショップ";
    updateCartBadge();
  }

  window.CraftShop = {
    DEFAULT_CATEGORIES,
    DEFAULT_PRODUCTS,
    getDefaultConfig,
    getConfig,
    saveShopConfig,
    resetShopConfig,
    getProducts,
    getProduct,
    saveProducts,
    getCategories,
    saveCategories,
    getCategoryProductCount,
    addCategory,
    deleteCategory,
    resetCategories,
    resetShopData,
    getCategoryLabel,
    formatPrice,
    getPaymentLabel,
    getCart,
    saveCart,
    addToCart,
    updateCartQty,
    getCartCount,
    getCartDetails,
    getCartTotal,
    getShippingFee,
    clearCart,
    saveOrder,
    getOrders,
    updateOrderStatus,
    deleteOrder,
    subscribeToOrders,
    getAdminSession,
    signInAdmin,
    signOutAdmin,
    onAdminAuthStateChange,
    getOrderStatusLabel,
    updateStockAfterOrder,
    DEFAULT_PRODUCT_IMAGE,
    MAX_DETAIL_IMAGES,
    getProductThumbnail,
    getProductGalleryImages,
    compressImageFile,
    renderProductImage,
    renderProductGallery,
    renderProductCard,
    escapeHtml,
    generateId,
    initHeader,
    updateCartBadge,
  };
})();
