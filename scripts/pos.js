window.CafeVibePOS = (() => {
  let state = null;
  let persist = null;
  let currentOrder = [];
  let currentDiscount = 0;
  let currentCategory = null;
  let currentSubcategory = null;

  function init(data, saveFn) {
    state = data;
    persist = saveFn;
    
    if (!state.products) {
      state.products = {};
    }
    if (!state.orders) {
      state.orders = [];
    }

    setupEventListeners();
    renderCategoryTabs();
    renderMenuItems();
    renderOrder();
  }

  function setupEventListeners() {
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        renderMenuItems(e.target.value);
      });
    }
  }

  function renderCategoryTabs() {
    const container = document.getElementById("category-tabs");
    if (!container) return;

    const categories = Object.keys(state.products || {});
    if (categories.length === 0) {
      container.innerHTML = '<p style="color: var(--text-muted);">No categories available. Add products first.</p>';
      return;
    }

    container.innerHTML = "";
    categories.forEach((category) => {
      const tab = document.createElement("div");
      tab.className = `category-tab ${category === currentCategory ? "active" : ""}`;
      tab.textContent = category;
      tab.onclick = () => {
        currentCategory = category;
        currentSubcategory = null;
        renderCategoryTabs();
        renderSubcategoryTabs();
        renderMenuItems();
      };
      container.appendChild(tab);
    });

    if (!currentCategory && categories.length > 0) {
      currentCategory = categories[0];
      renderCategoryTabs();
      renderSubcategoryTabs();
    }
  }

  function renderSubcategoryTabs() {
    const container = document.getElementById("subcategory-tabs");
    if (!container || !currentCategory) return;

    const subcategories = Object.keys(state.products[currentCategory] || {});
    if (subcategories.length === 0) {
      container.style.display = "none";
      return;
    }

    container.style.display = "flex";
    container.innerHTML = "";
    subcategories.forEach((subcategory) => {
      const tab = document.createElement("div");
      tab.className = `subcategory-tab ${subcategory === currentSubcategory ? "active" : ""}`;
      tab.textContent = subcategory;
      tab.onclick = () => {
        currentSubcategory = subcategory;
        renderSubcategoryTabs();
        renderMenuItems();
      };
      container.appendChild(tab);
    });
  }

  function renderMenuItems(searchTerm = "") {
    const container = document.getElementById("menu-items");
    if (!container) return;

    container.innerHTML = "";
    let items = [];

    if (searchTerm) {
      Object.values(state.products || {}).forEach((subCategories) => {
        Object.values(subCategories).forEach((products) => {
          products.forEach((product) => {
            if (product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
              items.push(product);
            }
          });
        });
      });
    } else if (currentSubcategory && state.products[currentCategory]) {
      items = state.products[currentCategory][currentSubcategory] || [];
    } else if (currentCategory && state.products[currentCategory]) {
      Object.values(state.products[currentCategory]).forEach((products) => {
        items = items.concat(products);
      });
    }

    if (items.length === 0) {
      container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No items found.</p>';
      return;
    }

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "menu-item-card";
      const variantButtons = Object.entries(item.prices || {})
        .map(
          ([variant, price]) => `
          <button class="variant-btn" onclick="addToOrder('${item.name.replace(/'/g, "\\'")}', '${variant.replace(/'/g, "\\'")}', ${price}, '${currentCategory || ""}')">
            <span>${variant}</span>
            <span>${formatCurrency(price)}</span>
          </button>
        `
        )
        .join("");
      card.innerHTML = `
        <h3>${item.name}</h3>
        <div>${variantButtons}</div>
      `;
      container.appendChild(card);
    });
  }

  window.addToOrder = function (name, variant, price, category) {
    const existing = currentOrder.find(
      (item) => item.name === name && item.variant === variant
    );
    if (existing) {
      existing.quantity += 1;
    } else {
      currentOrder.push({ name, variant, price, quantity: 1, category });
    }
    renderOrder();
  };

  function renderOrder() {
    const container = document.getElementById("order-items");
    const countEl = document.getElementById("order-count");
    const checkoutBtn = document.getElementById("checkout-btn");

    if (!container) return;

    if (currentOrder.length === 0) {
      container.innerHTML =
        '<div style="text-align: center; padding: 2rem; color: var(--text-muted);"><p>No items in order</p></div>';
      if (checkoutBtn) checkoutBtn.disabled = true;
      if (countEl) countEl.textContent = "0 items";
      updateSummary();
      return;
    }

    container.innerHTML = "";
    currentOrder.forEach((item, index) => {
      const itemDiv = document.createElement("div");
      itemDiv.className = "order-item";
      itemDiv.innerHTML = `
        <div class="order-item-details">
          <div class="order-item-name">${item.name}</div>
          <div class="order-item-variant">${item.variant}</div>
        </div>
        <div style="display: flex; gap: 0.75rem; align-items: center;">
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty(${index}, -1)">−</button>
            <div style="min-width: 24px; text-align: center; font-weight: 600;">${item.quantity}</div>
            <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
          </div>
          <div style="font-weight: 700; color: var(--accent); min-width: 60px; text-align: right; font-size: 0.95rem;">
            ${formatCurrency(item.price * item.quantity)}
          </div>
          <button class="button secondary ghost" onclick="removeFromOrder(${index})" style="padding: 0.4rem 0.6rem;">✕</button>
        </div>
      `;
      container.appendChild(itemDiv);
    });

    if (checkoutBtn) checkoutBtn.disabled = false;
    if (countEl) {
      const totalQty = currentOrder.reduce((sum, item) => sum + item.quantity, 0);
      countEl.textContent = `${totalQty} item${totalQty !== 1 ? "s" : ""}`;
    }
    updateSummary();
  }

  window.updateQty = function (index, change) {
    currentOrder[index].quantity += change;
    if (currentOrder[index].quantity <= 0) {
      removeFromOrder(index);
    } else {
      renderOrder();
    }
  };

  window.removeFromOrder = function (index) {
    currentOrder.splice(index, 1);
    renderOrder();
  };

  window.clearOrder = function () {
    if (currentOrder.length > 0 && confirm("Clear all items?")) {
      currentOrder = [];
      currentDiscount = 0;
      const discountInput = document.getElementById("discount-amount");
      const discountDisplay = document.getElementById("discount-display");
      const removeBtn = document.getElementById("remove-discount-btn");
      if (discountInput) discountInput.value = "";
      if (discountDisplay) discountDisplay.innerHTML = "";
      if (removeBtn) removeBtn.style.display = "none";
      renderOrder();
    }
  };

  window.applyDiscount = function () {
    const discountInput = document.getElementById("discount-amount");
    const discountDisplay = document.getElementById("discount-display");
    const removeBtn = document.getElementById("remove-discount-btn");
    if (!discountInput || !discountDisplay || !removeBtn) return;

    const discount = parseFloat(discountInput.value);
    if (isNaN(discount) || discount < 0) {
      alert("Enter a valid discount amount");
      return;
    }

    currentDiscount = discount;
    discountDisplay.innerHTML = `<span style="color: #27ae60; font-weight: 600;">✅ Discount: ${formatCurrency(currentDiscount)}</span>`;
    removeBtn.style.display = "block";
    updateSummary();
  };

  window.removeDiscount = function () {
    currentDiscount = 0;
    const discountInput = document.getElementById("discount-amount");
    const discountDisplay = document.getElementById("discount-display");
    const removeBtn = document.getElementById("remove-discount-btn");
    if (discountInput) discountInput.value = "";
    if (discountDisplay) discountDisplay.innerHTML = "";
    if (removeBtn) removeBtn.style.display = "none";
    updateSummary();
  };

  function updateSummary() {
    const subtotal = currentOrder.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = Math.max(0, subtotal - currentDiscount);

    const subtotalEl = document.getElementById("subtotal");
    const totalEl = document.getElementById("total");
    if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
    if (totalEl) totalEl.textContent = formatCurrency(total);
  }

  let currentReceiptOrder = null;

  window.checkout = function () {
    if (currentOrder.length === 0) return;

    const subtotal = currentOrder.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = Math.max(0, subtotal - currentDiscount);
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date();

    const order = {
      id: crypto.randomUUID?.() ?? `order-${Date.now()}`,
      date: today,
      time: now.toLocaleTimeString(),
      items: currentOrder.map((item) => ({
        name: item.name,
        variant: item.variant,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
        category: item.category
      })),
      subtotal: subtotal,
      discount: currentDiscount,
      total: total
    };

    state.orders.push(order);

    currentOrder.forEach((item) => {
      state.dailySales.push({
        id: crypto.randomUUID?.() ?? `sale-${Date.now()}-${Math.random()}`,
        itemId: item.name,
        itemName: item.name,
        qty: item.quantity,
        unitPrice: item.price,
        total: item.price * item.quantity,
        category: item.category,
        createdAt: new Date().toISOString()
      });
    });

    persist(state);
    currentReceiptOrder = order;
    showReceipt(order);
  };

  function showReceipt(order) {
    const modal = document.getElementById("receipt-modal");
    const body = document.getElementById("receipt-body");
    if (!modal || !body) return;

    const itemsHtml = order.items
      .map(
        (item) => `
      <div class="receipt-item">
        <span>${item.name} (${item.variant}) × ${item.quantity}</span>
        <span>${formatCurrency(item.total)}</span>
      </div>
    `
      )
      .join("");

    const discountHtml =
      order.discount > 0
        ? `
      <div class="receipt-item">
        <span>Discount</span>
        <span>-${formatCurrency(order.discount)}</span>
      </div>
    `
        : "";

    body.innerHTML = `
      <div class="receipt-info">
        <div style="font-weight: 700; font-size: 1.1rem; margin-bottom: 0.25rem;">☕ Café Vibe</div>
        <div style="font-size: 0.85rem;">${order.date} • ${order.time}</div>
        <div style="font-size: 0.85rem; margin-top: 0.25rem;">Order #${order.id.slice(-8)}</div>
      </div>
      <div class="receipt-line"></div>
      ${itemsHtml}
      <div class="receipt-line"></div>
      <div class="receipt-item">
        <span>Subtotal:</span>
        <span>${formatCurrency(order.subtotal)}</span>
      </div>
      ${discountHtml}
      <div class="receipt-item receipt-total">
        <span>Total:</span>
        <span>${formatCurrency(order.total)}</span>
      </div>
      <div class="receipt-line"></div>
      <div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; margin-top: 1rem;">
        Thank you for your visit!
      </div>
    `;

    modal.style.display = "flex";
  }

  window.printReceipt = function () {
    if (!currentReceiptOrder) return;

    const printWindow = window.open("", "_blank");
    const order = currentReceiptOrder;
    const itemsHtml = order.items
      .map(
        (item) => `
      <div style="display: flex; justify-content: space-between; padding: 0.25rem 0;">
        <span>${item.name} (${item.variant}) × ${item.quantity}</span>
        <span>${formatCurrency(item.total)}</span>
      </div>
    `
      )
      .join("");

    const discountHtml =
      order.discount > 0
        ? `
      <div style="display: flex; justify-content: space-between; padding: 0.25rem 0;">
        <span>Discount</span>
        <span>-${formatCurrency(order.discount)}</span>
      </div>
    `
        : "";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - Café Vibe</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 300px; margin: 0 auto; }
          .header { text-align: center; margin-bottom: 20px; }
          .line { border-top: 2px dashed #ccc; margin: 15px 0; }
          .total { font-size: 18px; font-weight: bold; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>☕ Café Vibe</h2>
          <p>${order.date} • ${order.time}</p>
          <p>Order #${order.id.slice(-8)}</p>
        </div>
        <div class="line"></div>
        ${itemsHtml}
        <div class="line"></div>
        <div style="display: flex; justify-content: space-between;">
          <span>Subtotal:</span>
          <span>${formatCurrency(order.subtotal)}</span>
        </div>
        ${discountHtml}
        <div class="total" style="display: flex; justify-content: space-between;">
          <span>Total:</span>
          <span>${formatCurrency(order.total)}</span>
        </div>
        <div class="line"></div>
        <p style="text-align: center; margin-top: 20px;">Thank you for your visit!</p>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  window.saveReceipt = function () {
    if (!currentReceiptOrder) return;
    alert("✅ Receipt saved successfully!");
    closeReceipt();
  };

  window.closeReceipt = function () {
    const modal = document.getElementById("receipt-modal");
    if (modal) {
      modal.style.display = "none";
      currentReceiptOrder = null;
      clearOrder();
      renderOrder();
    }
  };

  return { init };
})();

