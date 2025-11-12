window.CafeVibeSummary = (() => {
  let state = null;

  function init(data, saveFn) {
    state = data;
    const monthPicker = document.getElementById("summary-month-picker");
    if (monthPicker) {
      const currentMonth = new Date().toISOString().slice(0, 7);
      monthPicker.value = currentMonth;
    }
    loadCurrentMonth();
  }

  window.loadCurrentMonth = function() {
    const monthPicker = document.getElementById("summary-month-picker");
    if (monthPicker) {
      const currentMonth = new Date().toISOString().slice(0, 7);
      monthPicker.value = currentMonth;
    }
    loadSummary();
  };

  window.loadSummary = function() {
    const monthPicker = document.getElementById("summary-month-picker");
    if (!monthPicker || !state) return;

    const selectedMonth = monthPicker.value;
    if (!selectedMonth) {
      alert("Please select a month.");
      return;
    }

    const monthData = filterByMonth(selectedMonth);
    renderSummary(monthData, selectedMonth);
  };

  function filterByMonth(month) {
    return {
      sales: (state.dailySales || []).filter((s) => {
        const saleDate = s.createdAt ? s.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
        return saleDate.startsWith(month);
      }),
      orders: (state.orders || []).filter((o) => o.date && o.date.startsWith(month)),
      dailyExpenses: (state.dailyExpenses || []).filter((e) => e.date && e.date.startsWith(month)),
      fixedExpenses: (state.fixedExpenses || []).filter((e) => e.dueDate && e.dueDate.startsWith(month)),
      otherExpenses: (state.otherExpenses || []).filter((e) => e.date && e.date.startsWith(month)),
      eventIncome: (state.eventIncome || []).filter((e) => e.date && e.date.startsWith(month))
    };
  }

  function renderSummary(data, month) {
    const totalSales = data.sales.reduce((sum, s) => sum + (s.total || 0), 0);
    const totalEventIncome = data.eventIncome.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalDailyExpenses = data.dailyExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalFixedExpenses = data.fixedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalOtherExpenses = data.otherExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalExpenses = totalDailyExpenses + totalFixedExpenses + totalOtherExpenses;
    const totalIncome = totalSales + totalEventIncome;
    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0;

    document.getElementById("summary-total-sales").textContent = formatCurrency(totalSales);
    document.getElementById("summary-total-expenses").textContent = formatCurrency(totalExpenses);
    document.getElementById("summary-event-income").textContent = formatCurrency(totalEventIncome);
    document.getElementById("summary-net-profit").textContent = formatCurrency(netProfit);
    document.getElementById("summary-total-orders").textContent = data.orders.length;
    document.getElementById("summary-profit-margin").textContent = `${profitMargin}%`;

    renderTopProducts(data);
    renderCategorySales(data);
    renderTopExpenses(data);
    renderExpenseCategories(data);
    renderMonthlyOverview(data, month);
  }

  function renderTopProducts(data) {
    const container = document.getElementById("top-products");
    if (!container) return;

    const productSales = {};
    data.sales.forEach((sale) => {
      const productName = sale.itemName || sale.itemId || "Unknown";
      if (!productSales[productName]) {
        productSales[productName] = { name: productName, total: 0, quantity: 0 };
      }
      productSales[productName].total += sale.total || 0;
      productSales[productName].quantity += sale.qty || 0;
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    if (topProducts.length === 0) {
      container.innerHTML = '<p class="empty-state">No sales data available.</p>';
      return;
    }

    container.innerHTML = topProducts
      .map(
        (product, index) => `
      <div class="top-item">
        <span class="top-item-rank">#${index + 1}</span>
        <span class="top-item-name">${product.name} (${product.quantity} sold)</span>
        <span class="top-item-value">${formatCurrency(product.total)}</span>
      </div>
    `
      )
      .join("");
  }

  function renderCategorySales(data) {
    const container = document.getElementById("category-sales");
    if (!container) return;

    const categorySales = {};
    data.sales.forEach((sale) => {
      const category = sale.category || "Uncategorized";
      categorySales[category] = (categorySales[category] || 0) + (sale.total || 0);
    });

    const categories = Object.entries(categorySales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    if (categories.length === 0) {
      container.innerHTML = '<p class="empty-state">No category data available.</p>';
      return;
    }

    container.innerHTML = categories
      .map(
        ([category, total]) => `
      <div class="category-item">
        <div class="category-name">${category}</div>
        <div class="category-amount">${formatCurrency(total)}</div>
      </div>
    `
      )
      .join("");
  }

  function renderTopExpenses(data) {
    const container = document.getElementById("top-expenses");
    if (!container) return;

    const allExpenses = [
      ...data.dailyExpenses.map((e) => ({ ...e, type: "Daily", name: e.item })),
      ...data.fixedExpenses.map((e) => ({ ...e, type: "Fixed", name: e.category })),
      ...data.otherExpenses.map((e) => ({ ...e, type: "Other", name: e.description }))
    ];

    const topExpenses = allExpenses
      .sort((a, b) => (b.amount || 0) - (a.amount || 0))
      .slice(0, 10);

    if (topExpenses.length === 0) {
      container.innerHTML = '<p class="empty-state">No expense data available.</p>';
      return;
    }

    container.innerHTML = topExpenses
      .map(
        (expense, index) => `
      <div class="top-item">
        <span class="top-item-rank">#${index + 1}</span>
        <span class="top-item-name">${expense.name || "—"} (${expense.type})</span>
        <span class="top-item-value" style="color: #e74c3c;">${formatCurrency(expense.amount || 0)}</span>
      </div>
    `
      )
      .join("");
  }

  function renderExpenseCategories(data) {
    const container = document.getElementById("expense-categories");
    if (!container) return;

    const categoryExpenses = {
      "Daily Expenses": data.dailyExpenses.reduce((sum, e) => sum + (e.amount || 0), 0),
      "Fixed Expenses": data.fixedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0)
    };

    data.otherExpenses.forEach((expense) => {
      const category = expense.category || "Miscellaneous";
      categoryExpenses[category] = (categoryExpenses[category] || 0) + (expense.amount || 0);
    });

    const categories = Object.entries(categoryExpenses)
      .filter(([_, total]) => total > 0)
      .sort((a, b) => b[1] - a[1]);

    if (categories.length === 0) {
      container.innerHTML = '<p class="empty-state">No expense category data available.</p>';
      return;
    }

    container.innerHTML = categories
      .map(
        ([category, total]) => `
      <div class="category-item">
        <div class="category-name">${category}</div>
        <div class="category-amount" style="color: #e74c3c;">${formatCurrency(total)}</div>
      </div>
    `
      )
      .join("");
  }

  function renderMonthlyOverview(data, month) {
    const container = document.getElementById("monthly-overview");
    if (!container) return;

    const [year, monthNum] = month.split("-");
    const monthName = new Date(year, monthNum - 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

    const totalSales = data.sales.reduce((sum, s) => sum + (s.total || 0), 0);
    const totalEventIncome = data.eventIncome.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalExpenses = data.dailyExpenses.reduce((sum, e) => sum + (e.amount || 0), 0) +
      data.fixedExpenses.reduce((sum, e) => sum + (e.amount || 0), 0) +
      data.otherExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const netProfit = totalSales + totalEventIncome - totalExpenses;

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <div class="summary-card">
          <div class="summary-card-label">Month</div>
          <div class="summary-card-value" style="font-size: 1.25rem;">${monthName}</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-label">Total Income</div>
          <div class="summary-card-value" style="color: #27ae60;">${formatCurrency(totalSales + totalEventIncome)}</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-label">Total Expenses</div>
          <div class="summary-card-value" style="color: #e74c3c;">${formatCurrency(totalExpenses)}</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-label">Net Profit</div>
          <div class="summary-card-value" style="color: ${netProfit >= 0 ? "#27ae60" : "#e74c3c"};">
            ${formatCurrency(netProfit)}
          </div>
        </div>
        <div class="summary-card">
          <div class="summary-card-label">Orders</div>
          <div class="summary-card-value">${data.orders.length}</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-label">Events</div>
          <div class="summary-card-value">${data.eventIncome.length}</div>
        </div>
      </div>
    `;
  }

  return { init };
})();

