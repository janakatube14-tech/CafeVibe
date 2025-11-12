window.CafeVibeExpenseTracking = (() => {
  let state = null;
  let currentFilter = { mode: "today", date: null, month: null, year: null, startDate: null, endDate: null };

  function init(data, saveFn) {
    state = data;
    setupFilter();
    applyExpenseFilter();
  }

  function setupFilter() {
    const modeSelect = document.getElementById("expense-filter-mode");
    const datePicker = document.getElementById("expense-date-picker");
    const monthPicker = document.getElementById("expense-month-picker");
    const yearPicker = document.getElementById("expense-year-picker");
    const startDatePicker = document.getElementById("expense-start-date");
    const endDatePicker = document.getElementById("expense-end-date");
    const dateLabel = document.getElementById("expense-date-label");
    const monthLabel = document.getElementById("expense-month-label");
    const yearLabel = document.getElementById("expense-year-label");
    const startLabel = document.getElementById("expense-start-label");
    const endLabel = document.getElementById("expense-end-label");

    if (modeSelect) {
      const today = new Date().toISOString().slice(0, 10);
      const currentMonth = new Date().toISOString().slice(0, 7);
      const currentYear = new Date().getFullYear();
      if (datePicker) datePicker.value = today;
      if (monthPicker) monthPicker.value = currentMonth;
      if (yearPicker) yearPicker.value = currentYear;
      if (startDatePicker) startDatePicker.value = today;
      if (endDatePicker) endDatePicker.value = today;

      modeSelect.addEventListener("change", () => {
        const mode = modeSelect.value;
        if (dateLabel) dateLabel.style.display = mode === "date" ? "block" : "none";
        if (monthLabel) monthLabel.style.display = mode === "month" ? "block" : "none";
        if (yearLabel) yearLabel.style.display = mode === "year" ? "block" : "none";
        if (startLabel) startLabel.style.display = mode === "range" ? "block" : "none";
        if (endLabel) endLabel.style.display = mode === "range" ? "block" : "none";
      });
    }
  }

  window.applyExpenseFilter = function() {
    const modeSelect = document.getElementById("expense-filter-mode");
    const datePicker = document.getElementById("expense-date-picker");
    const monthPicker = document.getElementById("expense-month-picker");
    const yearPicker = document.getElementById("expense-year-picker");
    const startDatePicker = document.getElementById("expense-start-date");
    const endDatePicker = document.getElementById("expense-end-date");

    if (!modeSelect) return;

    currentFilter.mode = modeSelect.value;
    currentFilter.date = datePicker?.value || null;
    currentFilter.month = monthPicker?.value || null;
    currentFilter.year = yearPicker?.value || null;
    currentFilter.startDate = startDatePicker?.value || null;
    currentFilter.endDate = endDatePicker?.value || null;

    renderExpenses();
  };

  window.resetExpenseFilter = function() {
    const modeSelect = document.getElementById("expense-filter-mode");
    const datePicker = document.getElementById("expense-date-picker");
    const monthPicker = document.getElementById("expense-month-picker");
    const yearPicker = document.getElementById("expense-year-picker");
    const startDatePicker = document.getElementById("expense-start-date");
    const endDatePicker = document.getElementById("expense-end-date");
    const dateLabel = document.getElementById("expense-date-label");
    const monthLabel = document.getElementById("expense-month-label");
    const yearLabel = document.getElementById("expense-year-label");
    const startLabel = document.getElementById("expense-start-label");
    const endLabel = document.getElementById("expense-end-label");

    if (modeSelect) modeSelect.value = "today";
    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentYear = new Date().getFullYear();
    if (datePicker) {
      datePicker.value = today;
      if (dateLabel) dateLabel.style.display = "none";
    }
    if (monthPicker) {
      monthPicker.value = currentMonth;
      if (monthLabel) monthLabel.style.display = "none";
    }
    if (yearPicker) {
      yearPicker.value = currentYear;
      if (yearLabel) yearLabel.style.display = "none";
    }
    if (startDatePicker) {
      startDatePicker.value = today;
      if (startLabel) startLabel.style.display = "none";
    }
    if (endDatePicker) {
      endDatePicker.value = today;
      if (endLabel) endLabel.style.display = "none";
    }

    currentFilter = { mode: "today", date: null, month: null, year: null, startDate: null, endDate: null };
    renderExpenses();
  };

  function filterExpenses(expenses, dateField = "date") {
    const today = new Date().toISOString().slice(0, 10);

    if (currentFilter.mode === "today") {
      return expenses.filter((e) => (e[dateField] || today) === today);
    } else if (currentFilter.mode === "date" && currentFilter.date) {
      return expenses.filter((e) => (e[dateField] || "") === currentFilter.date);
    } else if (currentFilter.mode === "month" && currentFilter.month) {
      return expenses.filter((e) => (e[dateField] || "").startsWith(currentFilter.month));
    } else if (currentFilter.mode === "year" && currentFilter.year) {
      return expenses.filter((e) => {
        const expenseDate = e[dateField] || "";
        return expenseDate.startsWith(currentFilter.year.toString());
      });
    } else if (currentFilter.mode === "range" && currentFilter.startDate && currentFilter.endDate) {
      return expenses.filter((e) => {
        const expenseDate = e[dateField] || "";
        return expenseDate >= currentFilter.startDate && expenseDate <= currentFilter.endDate;
      });
    } else {
      return expenses;
    }
  }

  function formatDateDisplay(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function renderExpenses() {
    const container = document.getElementById("expenses-list");
    if (!container || !state) return;

    const filteredDaily = filterExpenses(state.dailyExpenses || [], "date");
    const filteredFixed = filterExpenses(state.fixedExpenses || [], "dueDate");
    const filteredOther = filterExpenses(state.otherExpenses || [], "date");

    const totalDaily = filteredDaily.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalFixed = filteredFixed.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalOther = filteredOther.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalAll = totalDaily + totalFixed + totalOther;
    const totalItems = filteredDaily.length + filteredFixed.length + filteredOther.length;

    const totalAmountEl = document.getElementById("total-expenses-amount");
    const dailyAmountEl = document.getElementById("daily-expenses-amount");
    const fixedAmountEl = document.getElementById("fixed-expenses-amount");
    const otherAmountEl = document.getElementById("other-expenses-amount");
    const totalItemsEl = document.getElementById("total-expense-items");

    if (totalAmountEl) totalAmountEl.textContent = formatCurrency(totalAll);
    if (dailyAmountEl) dailyAmountEl.textContent = formatCurrency(totalDaily);
    if (fixedAmountEl) fixedAmountEl.textContent = formatCurrency(totalFixed);
    if (otherAmountEl) otherAmountEl.textContent = formatCurrency(totalOther);
    if (totalItemsEl) totalItemsEl.textContent = totalItems;

    if (totalItems === 0) {
      container.innerHTML = '<p class="empty-state">No expenses found for the selected period.</p>';
      return;
    }

    container.innerHTML = "";

    if (filteredDaily.length > 0) {
      const groupDiv = document.createElement("div");
      groupDiv.className = "expense-group";
      groupDiv.innerHTML = `<div class="expense-group-title">📦 Daily Expenses (${filteredDaily.length})</div>`;
      filteredDaily
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        .forEach((expense) => {
          const card = document.createElement("div");
          card.className = "expense-card";
          card.innerHTML = `
            <div class="expense-header">
              <div>
                <div style="font-weight: 600; color: var(--text); margin-bottom: 0.25rem;">${expense.item || "—"}</div>
                <div class="expense-details">${formatDateDisplay(expense.date)}</div>
              </div>
              <div class="expense-amount">${formatCurrency(expense.amount || 0)}</div>
            </div>
          `;
          groupDiv.appendChild(card);
        });
      container.appendChild(groupDiv);
    }

    if (filteredFixed.length > 0) {
      const groupDiv = document.createElement("div");
      groupDiv.className = "expense-group";
      groupDiv.innerHTML = `<div class="expense-group-title">🏢 Fixed Expenses (${filteredFixed.length})</div>`;
      filteredFixed
        .sort((a, b) => new Date(b.dueDate || 0) - new Date(a.dueDate || 0))
        .forEach((expense) => {
          const card = document.createElement("div");
          card.className = "expense-card";
          card.innerHTML = `
            <div class="expense-header">
              <div>
                <div style="font-weight: 600; color: var(--text); margin-bottom: 0.25rem;">${expense.category || "—"}</div>
                <div class="expense-details">Due: ${formatDateDisplay(expense.dueDate)}</div>
              </div>
              <div class="expense-amount">${formatCurrency(expense.amount || 0)}</div>
            </div>
          `;
          groupDiv.appendChild(card);
        });
      container.appendChild(groupDiv);
    }

    if (filteredOther.length > 0) {
      const groupDiv = document.createElement("div");
      groupDiv.className = "expense-group";
      groupDiv.innerHTML = `<div class="expense-group-title">📋 Other Expenses (${filteredOther.length})</div>`;
      
      const categoryGroups = {};
      filteredOther.forEach((expense) => {
        const category = expense.category || "Miscellaneous";
        if (!categoryGroups[category]) {
          categoryGroups[category] = [];
        }
        categoryGroups[category].push(expense);
      });

      Object.entries(categoryGroups)
        .sort((a, b) => {
          const totalA = a[1].reduce((sum, e) => sum + (e.amount || 0), 0);
          const totalB = b[1].reduce((sum, e) => sum + (e.amount || 0), 0);
          return totalB - totalA;
        })
        .forEach(([category, expenses]) => {
          const categoryDiv = document.createElement("div");
          categoryDiv.style.marginBottom = "1.5rem";
          categoryDiv.innerHTML = `<div style="font-weight: 600; color: var(--accent-dark); margin-bottom: 0.75rem; font-size: 0.95rem;">${category} (${expenses.length} items)</div>`;
          
          expenses
            .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
            .forEach((expense) => {
              const card = document.createElement("div");
              card.className = "expense-card";
              card.style.marginLeft = "1rem";
              card.innerHTML = `
                <div class="expense-header">
                  <div>
                    <div style="font-weight: 600; color: var(--text); margin-bottom: 0.25rem;">${expense.description || "—"}</div>
                    <div class="expense-details">${formatDateDisplay(expense.date)}</div>
                  </div>
                  <div class="expense-amount">${formatCurrency(expense.amount || 0)}</div>
                </div>
              `;
              categoryDiv.appendChild(card);
            });
          groupDiv.appendChild(categoryDiv);
        });
      container.appendChild(groupDiv);
    }
  }

  return { init };
})();

