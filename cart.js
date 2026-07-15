(function () {
  function renderCart() {
    const items = CraftShop.getCartDetails();
    const emptyEl = document.getElementById("emptyCart");
    const contentEl = document.getElementById("cartContent");

    if (items.length === 0) {
      emptyEl.hidden = false;
      contentEl.hidden = true;
      document.getElementById("checkoutSection").hidden = true;
      return;
    }

    emptyEl.hidden = true;
    contentEl.hidden = false;

    const container = document.getElementById("cartItems");
    container.innerHTML = items
      .map(
        ({ product, qty, subtotal }) => `
        <div class="cart-item" data-id="${CraftShop.escapeHtml(product.id)}">
          ${CraftShop.renderProductImage(product, "product-thumb")}
          <div class="cart-item-info">
            <h3><a href="./product.html?id=${encodeURIComponent(product.id)}">${CraftShop.escapeHtml(product.name)}</a></h3>
            <p class="cart-item-price">${CraftShop.formatPrice(product.price)}</p>
            <label class="qty-label">
              数量
              <input type="number" class="qty-input cart-qty" value="${qty}" min="1" max="${product.stock}" data-id="${CraftShop.escapeHtml(product.id)}">
            </label>
          </div>
          <div class="cart-item-actions">
            <span class="cart-item-subtotal">${CraftShop.formatPrice(subtotal)}</span>
            <button type="button" class="btn-text remove-btn" data-id="${CraftShop.escapeHtml(product.id)}">削除</button>
          </div>
        </div>`
      )
      .join("");

    container.querySelectorAll(".cart-qty").forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.dataset.id;
        const val = parseInt(input.value, 10) || 0;
        CraftShop.updateCartQty(id, val);
        renderCart();
      });
    });

    container.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        CraftShop.updateCartQty(btn.dataset.id, 0);
        renderCart();
      });
    });

    const subtotal = CraftShop.getCartTotal();
    const shipping = CraftShop.getShippingFee(subtotal);
    const total = subtotal + shipping;

    document.getElementById("subtotal").textContent = CraftShop.formatPrice(subtotal);
    document.getElementById("shipping").textContent =
      shipping === 0 ? "無料" : CraftShop.formatPrice(shipping);
    document.getElementById("total").textContent = CraftShop.formatPrice(total);

    const cfg = CraftShop.getConfig();
    const hint = document.getElementById("freeShippingHint");
    if (subtotal < (cfg.freeShippingFrom || 5000)) {
      const remain = (cfg.freeShippingFrom || 5000) - subtotal;
      hint.textContent = `あと ${CraftShop.formatPrice(remain)} で送料無料`;
    } else {
      hint.textContent = "送料無料の対象です";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    CraftShop.initHeader();
    renderCart();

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

    const paymentHints = {
      bank: "ご注文確定後、振込先口座をメールでご案内します。入金確認後に発送いたします。",
      online: "ご注文確定後、決済代行サービスのページへ移動してお支払いいただきます（連携準備中のため、現時点では注文内容の確認のみとなります）。",
    };

    function updatePaymentHint() {
      const select = document.getElementById("paymentSelect");
      const hint = document.getElementById("paymentHint");
      if (!select || !hint) return;
      hint.textContent = paymentHints[select.value] || "";
    }

    document.getElementById("paymentSelect").addEventListener("change", updatePaymentHint);
    updatePaymentHint();

    document.getElementById("checkoutBtn").addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("checkoutSection").hidden = false;
      document.getElementById("checkoutSection").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const submitButton = form.querySelector('button[type="submit"]');
      const items = CraftShop.getCartDetails();
      if (!items.length) return;

      const subtotal = CraftShop.getCartTotal();
      const shipping = CraftShop.getShippingFee(subtotal);
      const orderId =
        "ORD-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        crypto.randomUUID().slice(0, 8).toUpperCase();

      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customer: {
          name: form.name.value,
          email: form.email.value,
          zip: form.zip.value,
          address: form.address.value,
          phone: form.phone.value,
          payment: form.payment.value,
          note: form.note.value,
        },
        items: items.map(({ product, qty, subtotal: st }) => ({
          productId: product.id,
          name: product.name,
          price: product.price,
          qty,
          subtotal: st,
        })),
        subtotal,
        shipping,
        total: subtotal + shipping,
      };

      submitButton.disabled = true;
      submitButton.textContent = "注文を送信しています…";
      try {
        await CraftShop.saveOrder(order);
        CraftShop.updateStockAfterOrder(
          items.map(({ product, qty }) => ({ productId: product.id, qty }))
        );
        CraftShop.clearCart();
        CraftShop.updateCartBadge();
      } catch (err) {
        console.error("注文の保存に失敗しました", err);
        alert("注文を送信できませんでした。通信状態を確認して、もう一度お試しください。");
        submitButton.disabled = false;
        submitButton.textContent = "注文を確定する";
        return;
      }

      document.getElementById("cartContent").hidden = true;
      document.getElementById("checkoutSection").hidden = true;
      document.getElementById("orderComplete").hidden = false;
      document.getElementById("orderId").textContent = orderId;
      const completeHint = document.querySelector("#orderComplete .hint-text");
      if (completeHint) {
        completeHint.textContent =
          form.payment.value === "online"
            ? "オンライン決済ページへの連携は準備中です。注文番号を控え、入金案内をお待ちください。"
            : "振込先のご案内は別途メールでお送りします（デモ）。この画面をスクリーンショットしてお控えください。";
      }
    });
  });
})();
