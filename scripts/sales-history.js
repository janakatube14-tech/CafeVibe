window.CafeVibeSalesHistory = (() => {
  let state = null;
  let saveFn = null;
  let currentFilter = { mode: "today", date: null, month: null, startDate: null, endDate: null };

  function init(data, save) {
    state = data;
    saveFn = save;
    setupFilter();
    applySalesFilter();
  }

  function setupFilter() {
    const modeSelect = document.getElementById("sales-filter-mode");
    const datePicker = document.getElementById("sales-date-picker");
    const monthPicker = document.getElementById("sales-month-picker");
    const startDatePicker = document.getElementById("sales-start-date");
    const endDatePicker = document.getElementById("sales-end-date");
    const dateLabel = document.getElementById("sales-date-label");
    const monthLabel = document.getElementById("sales-month-label");
    const startLabel = document.getElementById("sales-start-label");
    const endLabel = document.getElementById("sales-end-label");

    if (modeSelect) {
      const today = new Date().toISOString().slice(0, 10);
      const currentMonth = new Date().toISOString().slice(0, 7);
      if (datePicker) datePicker.value = today;
      if (monthPicker) monthPicker.value = currentMonth;
      if (startDatePicker) startDatePicker.value = today;
      if (endDatePicker) endDatePicker.value = today;

      modeSelect.addEventListener("change", () => {
        const mode = modeSelect.value;
        if (dateLabel) dateLabel.style.display = mode === "date" ? "block" : "none";
        if (monthLabel) monthLabel.style.display = mode === "month" ? "block" : "none";
        if (startLabel) startLabel.style.display = mode === "range" ? "block" : "none";
        if (endLabel) endLabel.style.display = mode === "range" ? "block" : "none";
      });
    }
  }

  window.applySalesFilter = function() {
    const modeSelect = document.getElementById("sales-filter-mode");
    const datePicker = document.getElementById("sales-date-picker");
    const monthPicker = document.getElementById("sales-month-picker");
    const startDatePicker = document.getElementById("sales-start-date");
    const endDatePicker = document.getElementById("sales-end-date");

    if (!modeSelect) return;

    currentFilter.mode = modeSelect.value;
    currentFilter.date = datePicker?.value || null;
    currentFilter.month = monthPicker?.value || null;
    currentFilter.startDate = startDatePicker?.value || null;
    currentFilter.endDate = endDatePicker?.value || null;

    renderSales();
  };

  window.resetSalesFilter = function() {
    const modeSelect = document.getElementById("sales-filter-mode");
    const datePicker = document.getElementById("sales-date-picker");
    const monthPicker = document.getElementById("sales-month-picker");
    const startDatePicker = document.getElementById("sales-start-date");
    const endDatePicker = document.getElementById("sales-end-date");
    const dateLabel = document.getElementById("sales-date-label");
    const monthLabel = document.getElementById("sales-month-label");
    const startLabel = document.getElementById("sales-start-label");
    const endLabel = document.getElementById("sales-end-label");

    if (modeSelect) modeSelect.value = "today";
    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = new Date().toISOString().slice(0, 7);
    if (datePicker) {
      datePicker.value = today;
      if (dateLabel) dateLabel.style.display = "none";
    }
    if (monthPicker) {
      monthPicker.value = currentMonth;
      if (monthLabel) monthLabel.style.display = "none";
    }
    if (startDatePicker) {
      startDatePicker.value = today;
      if (startLabel) startLabel.style.display = "none";
    }
    if (endDatePicker) {
      endDatePicker.value = today;
      if (endLabel) endLabel.style.display = "none";
    }

    currentFilter = { mode: "today", date: null, month: null, startDate: null, endDate: null };
    renderSales();
  };

  function filterOrders(orders) {
    const today = new Date().toISOString().slice(0, 10);

    if (currentFilter.mode === "today") {
      return orders.filter((o) => o.date === today);
    } else if (currentFilter.mode === "date" && currentFilter.date) {
      return orders.filter((o) => o.date === currentFilter.date);
    } else if (currentFilter.mode === "month" && currentFilter.month) {
      return orders.filter((o) => o.date && o.date.startsWith(currentFilter.month));
    } else if (currentFilter.mode === "range" && currentFilter.startDate && currentFilter.endDate) {
      return orders.filter((o) => o.date >= currentFilter.startDate && o.date <= currentFilter.endDate);
    } else {
      return orders;
    }
  }

  function renderSales() {
    const container = document.getElementById("sales-list");
    if (!container || !state) return;

    const filteredOrders = filterOrders(state.orders || []);
    const totalOrders = filteredOrders.length;
    const totalSales = filteredOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

    const ordersCountEl = document.getElementById("total-orders-count");
    const salesAmountEl = document.getElementById("total-sales-amount");
    const avgOrderEl = document.getElementById("avg-order-amount");

    if (ordersCountEl) ordersCountEl.textContent = totalOrders;
    if (salesAmountEl) salesAmountEl.textContent = formatCurrency(totalSales);
    if (avgOrderEl) avgOrderEl.textContent = formatCurrency(avgOrder);

    if (filteredOrders.length === 0) {
      container.innerHTML = '<p class="empty-state">No sales records found for the selected period.</p>';
      return;
    }

    container.innerHTML = "";
    filteredOrders
      .sort((a, b) => {
        const dateCompare = (b.date || "").localeCompare(a.date || "");
        if (dateCompare !== 0) return dateCompare;
        return (b.time || "").localeCompare(a.time || "");
      })
      .forEach((order) => {
        const orderCard = document.createElement("div");
        orderCard.className = "order-card";
        
        const itemsList = (order.items || [])
          .map(
            (item) => `
            <div class="order-item-row">
              <span>${item.name} (${item.variant}) × ${item.quantity}</span>
              <span>${formatCurrency(item.total)}</span>
            </div>
          `
          )
          .join("");

        const isAdmin = typeof getCurrentRole === "function" && getCurrentRole() === "admin";
        const deleteButton = isAdmin ? `<button class="button secondary" onclick="deleteOrder('${order.id}')" style="background: #e74c3c; color: white; margin-top: 0.5rem; padding: 0.5rem 1rem; font-size: 0.85rem;">🗑️ Delete Order</button>` : "";
        
        orderCard.innerHTML = `
          <div class="order-header">
            <div>
              <div class="order-date-time">📅 ${order.date || "—"} ${order.time ? `• ${order.time}` : ""}</div>
              <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem;">Order ID: ${order.id || "—"}</div>
              ${deleteButton}
            </div>
            <div class="order-total">${formatCurrency(order.total || 0)}</div>
          </div>
          <div class="order-items-list">
            ${itemsList}
            ${order.discount > 0 ? `<div class="order-item-row" style="color: var(--text-muted);"><span>Discount</span><span>-${formatCurrency(order.discount)}</span></div>` : ""}
            <div class="order-item-row" style="border-top: 1px solid var(--border); margin-top: 0.5rem; padding-top: 0.5rem; font-weight: 600;">
              <span>Total</span>
              <span>${formatCurrency(order.total || 0)}</span>
            </div>
          </div>
        `;
        container.appendChild(orderCard);
      });
  }

  window.deleteOrder = function(orderId) {
    if (!orderId || !state || !saveFn) return;
    
    const isAdmin = typeof getCurrentRole === "function" && getCurrentRole() === "admin";
    if (!isAdmin) {
      alert("Only administrators can delete orders.");
      return;
    }

    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    const confirmMsg = `Are you sure you want to delete this order?\n\nOrder ID: ${orderId}\nDate: ${order.date} ${order.time || ""}\nTotal: ${formatCurrency(order.total || 0)}\n\nThis will also remove related sales entries.`;
    if (!confirm(confirmMsg)) return;

    // Remove order from orders array
    state.orders = state.orders.filter(o => o.id !== orderId);

    // Remove related dailySales entries (sales created from this order)
    if (order.items && order.items.length > 0) {
      const orderItemNames = order.items.map(item => item.name);
      state.dailySales = state.dailySales.filter(sale => {
        // Remove sales that match this order's items and date
        const matchesItem = orderItemNames.includes(sale.itemName);
        const matchesDate = sale.createdAt && sale.createdAt.startsWith(order.date);
        return !(matchesItem && matchesDate);
      });
    }

    saveFn(state);
    alert("✅ Order deleted successfully!");
    renderSales();
    
    // Update dashboard if on home page
    if (window.CafeVibeHome && typeof window.CafeVibeHome.updateDashboard === "function") {
      window.CafeVibeHome.updateDashboard();
    }
  };

  return { init };
})();

