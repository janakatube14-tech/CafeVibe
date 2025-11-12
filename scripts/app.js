const STORAGE_KEY = "cafeVibeData";

const initialData = {
  initialCapital: 20000,
  dailySales: [],
  orders: [],
  dailyItems: [
    { id: "coffee", name: "Coffee", price: 350 },
    { id: "latte", name: "Latte", price: 450 },
    { id: "iced-tea", name: "Iced Tea", price: 300 },
    { id: "fruit-salad", name: "Fruit Salad", price: 500 },
    { id: "jelly-mousse", name: "Jelly Mousse", price: 420 },
    { id: "sandwich", name: "Sandwich", price: 550 }
  ],
  products: {},
  expenseItems: {},
  eventIncome: [],
  dailyExpenses: [],
  fixedExpenses: [],
  otherExpenses: [],
  otherCategories: ["New Items", "Cafe Upgrades", "Promotion Cost", "Miscellaneous", "Profit Sharing"],
  stakeholders: [],
  profitNotes: ""
};

const clone = (value) =>
  typeof structuredClone === "function"
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));

const currencyFormatter = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  minimumFractionDigits: 2
});

function formatCurrency(amount) {
  if (!Number.isFinite(amount)) {
    return "Rs. 0.00";
  }

  const formatted = currencyFormatter.format(amount);
  return formatted.replace("LKR", "Rs.");
}

function sumBy(items, selector) {
  return items.reduce((total, item) => total + selector(item), 0);
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return clone(initialData);
  }

  try {
    const parsed = JSON.parse(raw);
    return { ...clone(initialData), ...parsed };
  } catch (error) {
    console.error("Failed to parse Café Vibe data. Resetting storage.", error);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return clone(initialData);
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

window.toggleNavDropdown = function(btn) {
  const dropdown = btn.closest(".nav-dropdown");
  const isOpen = dropdown.classList.contains("open");
  
  // Close all dropdowns
  document.querySelectorAll(".nav-dropdown").forEach(d => d.classList.remove("open"));
  
  // Toggle current dropdown
  if (!isOpen) {
    dropdown.classList.add("open");
  }
};

function initNavigation() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const navEl = document.getElementById("main-nav");
  if (navEl) {
    const role = typeof getCurrentRole === "function" ? getCurrentRole() : null;
    const currentPage = document.body.dataset.page || "home";
    
    const navLinks = [
      { href: "index.html", text: "Dashboard", page: "home", icon: "📊" },
      { href: "pos.html", text: "Add Sale", page: "pos", roles: ["cashier", "admin"], icon: "➕" },
      { 
        text: "Sales", 
        page: "sales-group",
        roles: ["admin"],
        icon: "💰",
        submenu: [
          { href: "sales-history.html", text: "Sales History", page: "sales-history" },
          { href: "summary.html", text: "Summary", page: "summary" }
        ]
      },
      { 
        text: "Expenses", 
        page: "expenses-group",
        roles: ["admin"],
        icon: "💸",
        submenu: [
          { href: "expenses.html", text: "Expense Management", page: "expenses" },
          { href: "expense-tracking.html", text: "Expense Tracking", page: "expense-tracking" }
        ]
      },
      { href: "products.html", text: "Products", page: "products", roles: ["admin"], icon: "📦" },
      { href: "income.html", text: "Income", page: "income", roles: ["admin"], icon: "💵" },
      { href: "profit-sharing.html", text: "Profit Sharing", page: "profit-sharing", roles: ["admin"], icon: "🤝" }
    ];

    const filteredLinks = navLinks.filter(link => !link.roles || (role && link.roles.includes(role)));
    
    navEl.innerHTML = filteredLinks
      .map(link => {
        if (link.submenu) {
          const hasActiveSubmenu = link.submenu.some(sub => sub.page === currentPage);
          const isActive = hasActiveSubmenu;
          return `
            <div class="nav-dropdown ${isActive ? "active" : ""}">
              <button class="nav-link nav-dropdown-btn" onclick="toggleNavDropdown(this)">
                ${link.icon ? link.icon + " " : ""}${link.text} ▼
              </button>
              <div class="nav-dropdown-menu">
                ${link.submenu
                  .filter(sub => !sub.roles || (role && sub.roles.includes(role)))
                  .map(sub => {
                    const isSubActive = currentPage === sub.page;
                    return `<a href="${sub.href}" class="nav-dropdown-link ${isSubActive ? "active" : ""}">${sub.text}</a>`;
                  })
                  .join("")}
              </div>
            </div>
          `;
        } else {
          const isActive = currentPage === link.page;
          return `<a href="${link.href}" class="nav-link ${isActive ? "active" : ""}">${link.icon ? link.icon + " " : ""}${link.text}</a>`;
        }
      })
      .join("");
    
    // Close dropdowns when clicking outside
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-dropdown")) {
        document.querySelectorAll(".nav-dropdown").forEach(dropdown => {
          dropdown.classList.remove("open");
        });
      }
    });
  }
}

function initPage() {
  // Initialize logo
  if (window.CafeVibeLogo && typeof window.CafeVibeLogo.init === "function") {
    window.CafeVibeLogo.init();
  }
  
  const page = document.body.dataset.page;
  const data = loadData();
  initNavigation();

  switch (page) {
    case "home":
      window.CafeVibeHome?.init?.(data, saveData);
      break;
    case "income":
      window.CafeVibeIncome?.init?.(data, saveData);
      break;
    case "expenses":
      window.CafeVibeExpenses?.init?.(data, saveData);
      break;
    case "profit-sharing":
      window.CafeVibeProfit?.init?.(data, saveData);
      break;
    case "products":
      window.CafeVibeProducts?.init?.(data, saveData);
      break;
    case "pos":
      window.CafeVibePOS?.init?.(data, saveData);
      break;
    case "expense-items":
      window.CafeVibeExpenseItems?.init?.(data, saveData);
      break;
    case "sales-history":
      window.CafeVibeSalesHistory?.init?.(data, saveData);
      break;
    case "expense-tracking":
      window.CafeVibeExpenseTracking?.init?.(data, saveData);
      break;
    case "summary":
      window.CafeVibeSummary?.init?.(data, saveData);
      break;
    default:
      break;
  }
}

if (typeof getCurrentRole === "function") {
  const role = getCurrentRole();
  if (role) {
    document.addEventListener("DOMContentLoaded", initPage);
  }
} else {
  document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("login.html")) {
      return;
    }
    initPage();
  });
}

window.CafeVibeHome = (() => {
  let state = null;
  let currentFilter = { mode: "today", date: null, month: null };

  function init(data) {
    state = data;
    setupDateFilter();
    updateDashboard();
  }

  function setupDateFilter() {
    const modeSelect = document.getElementById("date-filter-mode");
    const datePicker = document.getElementById("date-picker");
    const monthPicker = document.getElementById("month-picker");
    const dateLabel = document.getElementById("date-picker-label");
    const monthLabel = document.getElementById("month-picker-label");

    if (modeSelect) {
      const today = new Date().toISOString().slice(0, 10);
      const currentMonth = new Date().toISOString().slice(0, 7);
      if (datePicker) datePicker.value = today;
      if (monthPicker) monthPicker.value = currentMonth;

      modeSelect.addEventListener("change", () => {
        const mode = modeSelect.value;
        if (dateLabel) dateLabel.style.display = mode === "date" ? "block" : "none";
        if (monthLabel) monthLabel.style.display = mode === "month" ? "block" : "none";
      });
    }
  }

  window.applyDateFilter = function() {
    const modeSelect = document.getElementById("date-filter-mode");
    const datePicker = document.getElementById("date-picker");
    const monthPicker = document.getElementById("month-picker");

    if (!modeSelect) return;

    const mode = modeSelect.value;
    currentFilter.mode = mode;
    currentFilter.date = datePicker?.value || null;
    currentFilter.month = monthPicker?.value || null;

    updateDashboard();
  };

  window.resetDateFilter = function() {
    const modeSelect = document.getElementById("date-filter-mode");
    const datePicker = document.getElementById("date-picker");
    const monthPicker = document.getElementById("month-picker");
    const dateLabel = document.getElementById("date-picker-label");
    const monthLabel = document.getElementById("month-picker-label");

    if (modeSelect) modeSelect.value = "today";
    if (datePicker) {
      datePicker.value = new Date().toISOString().slice(0, 10);
      if (dateLabel) dateLabel.style.display = "none";
    }
    if (monthPicker) {
      monthPicker.value = new Date().toISOString().slice(0, 7);
      if (monthLabel) monthLabel.style.display = "none";
    }

    currentFilter = { mode: "today", date: null, month: null };
    updateDashboard();
  };

  function filterData(data) {
    const today = new Date().toISOString().slice(0, 10);

    if (currentFilter.mode === "today") {
      return {
        sales: data.dailySales.filter((s) => {
          const saleDate = s.createdAt ? s.createdAt.slice(0, 10) : today;
          return saleDate === today;
        }),
        expenses: data.dailyExpenses.filter((e) => e.date === today),
        events: data.eventIncome.filter((e) => e.date === today)
      };
    } else if (currentFilter.mode === "date" && currentFilter.date) {
      return {
        sales: data.dailySales.filter((s) => {
          const saleDate = s.createdAt ? s.createdAt.slice(0, 10) : today;
          return saleDate === currentFilter.date;
        }),
        expenses: data.dailyExpenses.filter((e) => e.date === currentFilter.date),
        events: data.eventIncome.filter((e) => e.date === currentFilter.date)
      };
    } else if (currentFilter.mode === "month" && currentFilter.month) {
      return {
        sales: data.dailySales.filter((s) => {
          const saleDate = s.createdAt ? s.createdAt.slice(0, 10) : today;
          return saleDate.startsWith(currentFilter.month);
        }),
        expenses: data.dailyExpenses.filter((e) => e.date && e.date.startsWith(currentFilter.month)),
        events: data.eventIncome.filter((e) => e.date && e.date.startsWith(currentFilter.month))
      };
    } else {
      return {
        sales: data.dailySales,
        expenses: data.dailyExpenses,
        events: data.eventIncome
      };
    }
  }

  function updateDashboard() {
    if (!state) return;

    const filtered = filterData(state);
    const totalSales = sumBy(filtered.sales, (sale) => sale.total);
    const totalEventIncome = sumBy(filtered.events, (event) => event.amount);
    const totalDailyExpenses = sumBy(filtered.expenses, (item) => item.amount);
    const totalFixedExpenses = sumBy(state.fixedExpenses, (item) => item.amount);
    const totalOtherExpenses = sumBy(state.otherExpenses, (item) => item.amount);
    const overallExpenses = totalDailyExpenses + totalFixedExpenses + totalOtherExpenses;
    const totalIncome = totalSales + totalEventIncome;
    const netProfit = (state.initialCapital || 20000) + totalIncome - overallExpenses;

    const latestDaily = document.getElementById("latest-daily-sales");
    const totalExpenses = document.getElementById("total-expenses");
    const netProfitEl = document.getElementById("net-profit");
    const eventIncomeEl = document.getElementById("event-income");
    const periodEl = document.getElementById("filter-period");
    const capitalDisplay = document.getElementById("initial-capital-display");

    if (latestDaily) latestDaily.textContent = formatCurrency(totalSales);
    if (totalExpenses) totalExpenses.textContent = formatCurrency(overallExpenses);
    if (netProfitEl) netProfitEl.textContent = formatCurrency(netProfit);
    if (eventIncomeEl) eventIncomeEl.textContent = formatCurrency(totalEventIncome);
    if (capitalDisplay) capitalDisplay.textContent = formatCurrency(state.initialCapital || 20000);

    if (periodEl) {
      if (currentFilter.mode === "today") {
        periodEl.textContent = "Today";
      } else if (currentFilter.mode === "date" && currentFilter.date) {
        periodEl.textContent = new Date(currentFilter.date).toLocaleDateString("en-GB");
      } else if (currentFilter.mode === "month" && currentFilter.month) {
        const [year, month] = currentFilter.month.split("-");
        periodEl.textContent = new Date(year, month - 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      } else {
        periodEl.textContent = "All Time";
      }
    }
  }

  window.editInitialCapital = function() {
    if (!state) {
      const data = loadData();
      state = data;
    }
    const currentCapital = state.initialCapital || 20000;
    const newCapital = prompt("Enter new initial capital amount (Rs):", currentCapital);
    
    if (newCapital !== null) {
      const amount = parseFloat(newCapital);
      if (!isNaN(amount) && amount >= 0) {
        state.initialCapital = amount;
        saveData(state);
        updateDashboard();
        alert(`✅ Initial capital updated to ${formatCurrency(amount)}`);
      } else {
        alert("Please enter a valid amount.");
      }
    }
  };

  return { init };
})();

window.CafeVibeIncome = (() => {
  let state = null;
  let persist = null;

  let dailySelect;
  let dailyQty;
  let dailyPrice;
  let dailyTableBody;
  let dailyEmptyState;
  let dailyTotalQty;
  let dailyTotalIncome;

  let eventForm;
  let eventTableBody;
  let eventEmptyState;
  let eventCount;
  let eventTotalIncome;

  function cacheElements() {
    dailySelect = document.getElementById("daily-item-select");
    dailyQty = document.getElementById("daily-item-qty");
    dailyPrice = document.getElementById("daily-item-price");
    dailyTableBody = document.querySelector("#daily-sales-table tbody");
    dailyEmptyState = document.querySelector('[data-empty="daily-sales"]');
    dailyTotalQty = document.getElementById("daily-total-qty");
    dailyTotalIncome = document.getElementById("daily-total-income");

    eventForm = document.getElementById("event-income-form");
    eventTableBody = document.querySelector("#event-income-table tbody");
    eventEmptyState = document.querySelector('[data-empty="event-income"]');
    eventCount = document.getElementById("event-count");
    eventTotalIncome = document.getElementById("event-total-income");
  }

  function populateDailyItems() {
    if (!dailySelect) return;
    dailySelect.innerHTML = "";
    state.dailyItems.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = `${item.name} (${formatCurrency(item.price)})`;
      dailySelect.appendChild(option);
    });

    if (state.dailyItems.length > 0) {
      const selected = state.dailyItems[0];
      dailyPrice.value = selected.price.toFixed(2);
    }
  }

  function addDailyItem() {
    const name = prompt("New item name:");
    if (!name) return;

    const priceInput = prompt("Default price (Rs.):", "0");
    const price = Number.parseFloat(priceInput ?? "0");

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    state.dailyItems.push({ id: `${id}-${Date.now()}`, name, price });
    persist(state);
    populateDailyItems();
    alert(`${name} added to the product list.`);
  }

  function handleDailyItemChange() {
    const selectedId = dailySelect.value;
    const selected = state.dailyItems.find((item) => item.id === selectedId);
    if (selected) {
      dailyPrice.value = selected.price.toFixed(2);
    }
  }

  function handleDailySaleSubmit(event) {
    event.preventDefault();
    if (!dailySelect) return;

    const itemId = dailySelect.value;
    const item = state.dailyItems.find((entry) => entry.id === itemId);
    if (!item) return;

    const qty = Number.parseFloat(dailyQty.value);
    const unitPrice = Number.parseFloat(dailyPrice.value);

    if (!Number.isFinite(qty) || qty <= 0) {
      alert("Quantity must be greater than zero.");
      return;
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      alert("Enter a valid price.");
      return;
    }

    const total = qty * unitPrice;
    const entry = {
      id: crypto.randomUUID?.() ?? `sale-${Date.now()}`,
      itemId,
      itemName: item.name,
      qty,
      unitPrice,
      total,
      createdAt: new Date().toISOString()
    };

    state.dailySales.push(entry);
    persist(state);
    renderDailySales();
    event.target.reset();
    handleDailyItemChange();
  }

  function deleteDailySale(id) {
    state.dailySales = state.dailySales.filter((sale) => sale.id !== id);
    persist(state);
    renderDailySales();
  }

  function renderDailySales() {
    if (!dailyTableBody) return;

    dailyTableBody.innerHTML = "";
    state.dailySales.forEach((sale) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${sale.itemName}</td>
        <td>${sale.qty}</td>
        <td>${formatCurrency(sale.unitPrice)}</td>
        <td>${formatCurrency(sale.total)}</td>
        <td class="table-actions">
          <button class="button secondary ghost" data-remove-daily="${sale.id}">Remove</button>
        </td>
      `;
      dailyTableBody.appendChild(row);
    });

    const totalQty = sumBy(state.dailySales, (sale) => sale.qty);
    const totalIncome = sumBy(state.dailySales, (sale) => sale.total);

    if (dailyTotalQty) dailyTotalQty.textContent = totalQty.toString();
    if (dailyTotalIncome) dailyTotalIncome.textContent = formatCurrency(totalIncome);

    if (dailyEmptyState) {
      dailyEmptyState.hidden = state.dailySales.length > 0;
    }
  }

  function handleEventSubmit(event) {
    event.preventDefault();

    const nameEl = document.getElementById("event-name");
    const dateEl = document.getElementById("event-date");
    const incomeEl = document.getElementById("event-income");
    const notesEl = document.getElementById("event-notes");

    if (!nameEl || !dateEl || !incomeEl) return;

    const amount = Number.parseFloat(incomeEl.value);
    if (!Number.isFinite(amount) || amount < 0) {
      alert("Enter a valid income amount.");
      return;
    }

    const entry = {
      id: crypto.randomUUID?.() ?? `event-${Date.now()}`,
      name: nameEl.value.trim(),
      date: dateEl.value,
      amount,
      notes: notesEl?.value.trim() ?? ""
    };

    state.eventIncome.push(entry);
    persist(state);
    renderEventIncome();
    event.target.reset();
  }

  function deleteEventIncome(id) {
    state.eventIncome = state.eventIncome.filter((event) => event.id !== id);
    persist(state);
    renderEventIncome();
  }

  function renderEventIncome() {
    if (!eventTableBody) return;

    eventTableBody.innerHTML = "";
    state.eventIncome
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .forEach((entry) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${entry.name}</td>
          <td>${entry.date || "—"}</td>
          <td>${formatCurrency(entry.amount)}</td>
          <td>${entry.notes || "—"}</td>
          <td class="table-actions">
            <button class="button secondary ghost" data-remove-event="${entry.id}">Remove</button>
          </td>
        `;
        eventTableBody.appendChild(row);
      });

    const totalEvents = state.eventIncome.length;
    const totalIncome = sumBy(state.eventIncome, (event) => event.amount);

    if (eventCount) eventCount.textContent = totalEvents.toString();
    if (eventTotalIncome) eventTotalIncome.textContent = formatCurrency(totalIncome);

    if (eventEmptyState) {
      eventEmptyState.hidden = state.eventIncome.length > 0;
    }
  }

  function attachActions() {
    const addItemBtn = document.querySelector('[data-action="add-daily-item"]');
    addItemBtn?.addEventListener("click", addDailyItem);

    const addEventBtn = document.querySelector('[data-action="add-event"]');
    if (addEventBtn) {
      addEventBtn.addEventListener("click", () => {
        document.getElementById("event-name")?.focus();
      });
    }

    const dailyForm = document.getElementById("daily-sales-form");
    dailyForm?.addEventListener("submit", handleDailySaleSubmit);
    dailySelect?.addEventListener("change", handleDailyItemChange);

    dailyTableBody?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.dataset.removeDaily;
      if (id) {
        deleteDailySale(id);
      }
    });

    eventForm?.addEventListener("submit", handleEventSubmit);
    eventTableBody?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.dataset.removeEvent;
      if (id) {
        deleteEventIncome(id);
      }
    });
  }

  return {
    init(data, saveFn) {
      state = data;
      persist = saveFn;
      cacheElements();
      populateDailyItems();
      renderDailySales();
      renderEventIncome();
      attachActions();
    }
  };
})();

window.CafeVibeExpenses = (() => {
  let state = null;
  let persist = null;

  let dailyForm;
  let dailyTableBody;
  let dailyEmptyState;
  let dailyTotal;

  let fixedForm;
  let fixedTableBody;
  let fixedEmptyState;
  let fixedTotal;

  let otherForm;
  let otherTableBody;
  let otherEmptyState;
  let otherTotal;
  let otherSelect;

  let selectedExpenseItem = null;

  function cacheElements() {
    dailyForm = document.getElementById("daily-expense-form");
    dailyTableBody = document.querySelector("#daily-expense-table tbody");
    dailyEmptyState = document.querySelector('[data-empty="daily-expense"]');
    dailyTotal = document.getElementById("daily-expense-total");

    fixedForm = document.getElementById("fixed-expense-form");
    fixedTableBody = document.querySelector("#fixed-expense-table tbody");
    fixedEmptyState = document.querySelector('[data-empty="fixed-expense"]');
    fixedTotal = document.getElementById("fixed-expense-total");

    otherForm = document.getElementById("other-expense-form");
    otherTableBody = document.querySelector("#other-expense-table tbody");
    otherEmptyState = document.querySelector('[data-empty="other-expense"]');
    otherTotal = document.getElementById("other-expense-total");
    otherSelect = document.getElementById("other-expense-category");
  }

  function populateExpenseCategories() {
    const categorySelect = document.getElementById("expense-category-select");
    if (!categorySelect) return;

    categorySelect.innerHTML = '<option value="">Select Category</option>';
    Object.keys(state.expenseItems || {}).forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      categorySelect.appendChild(option);
    });

    categorySelect.addEventListener("change", () => {
      populateExpenseItems();
    });
  }

  function populateExpenseItems() {
    const categorySelect = document.getElementById("expense-category-select");
    const itemSelect = document.getElementById("expense-item-select");
    if (!categorySelect || !itemSelect) return;

    const category = categorySelect.value;
    itemSelect.innerHTML = '<option value="">Select Item</option>';

    if (category && state.expenseItems[category]) {
      Object.entries(state.expenseItems[category]).forEach(([subCategory, items]) => {
        items.forEach((item) => {
          const option = document.createElement("option");
          option.value = JSON.stringify({ category, subCategory, itemId: item.id });
          option.textContent = `${item.name} (${subCategory})`;
          itemSelect.appendChild(option);
        });
      });
    }
  }

  window.loadExpenseItemDetails = function() {
    const itemSelect = document.getElementById("expense-item-select");
    const detailsDiv = document.getElementById("expense-item-details");
    const unitDisplay = document.getElementById("expense-item-unit-display");
    const priceDisplay = document.getElementById("expense-item-price-display");
    const qtyInput = document.getElementById("expense-item-qty");
    const totalDisplay = document.getElementById("expense-item-total");

    if (!itemSelect || !detailsDiv) return;

    const selectedValue = itemSelect.value;
    if (!selectedValue) {
      alert("Please select an expense item first.");
      return;
    }

    try {
      const { category, subCategory, itemId } = JSON.parse(selectedValue);
      const item = state.expenseItems[category][subCategory].find(i => i.id === itemId);
      
      if (item) {
        selectedExpenseItem = { ...item, category, subCategory };
        if (unitDisplay) unitDisplay.textContent = item.unit;
        if (priceDisplay) priceDisplay.textContent = formatCurrency(item.price);
        detailsDiv.style.display = "block";
        if (qtyInput) {
          qtyInput.value = "";
          qtyInput.addEventListener("input", updateExpenseItemTotal);
        }
        updateExpenseItemTotal();
      }
    } catch (error) {
      console.error("Error loading expense item:", error);
    }
  };

  function updateExpenseItemTotal() {
    const qtyInput = document.getElementById("expense-item-qty");
    const totalDisplay = document.getElementById("expense-item-total");
    
    if (!selectedExpenseItem || !qtyInput || !totalDisplay) return;

    const qty = parseFloat(qtyInput.value) || 0;
    const total = qty * selectedExpenseItem.price;
    totalDisplay.textContent = `Total: ${formatCurrency(total)}`;
  }

  window.addExpenseFromItem = function() {
    const qtyInput = document.getElementById("expense-item-qty");
    if (!selectedExpenseItem || !qtyInput) return;

    const qty = parseFloat(qtyInput.value);
    if (!qty || qty <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    const total = qty * selectedExpenseItem.price;
    const today = new Date().toISOString().slice(0, 10);
    const dateInput = document.getElementById("daily-expense-date");
    const expenseDate = dateInput ? dateInput.value || today : today;

    state.dailyExpenses.push({
      id: crypto.randomUUID?.() ?? `daily-exp-${Date.now()}`,
      item: `${selectedExpenseItem.name} (${qty} ${selectedExpenseItem.unit})`,
      amount: total,
      date: expenseDate,
      category: selectedExpenseItem.category,
      subCategory: selectedExpenseItem.subCategory,
      quantity: qty,
      unit: selectedExpenseItem.unit,
      unitPrice: selectedExpenseItem.price
    });

    const itemName = selectedExpenseItem.name;
    
    persist(state);
    renderDailyExpenses();
    
    const detailsDiv = document.getElementById("expense-item-details");
    const itemSelect = document.getElementById("expense-item-select");
    const categorySelect = document.getElementById("expense-category-select");
    
    if (detailsDiv) detailsDiv.style.display = "none";
    if (itemSelect) itemSelect.value = "";
    if (categorySelect) categorySelect.value = "";
    if (qtyInput) qtyInput.value = "";
    selectedExpenseItem = null;

    alert(`✅ ${itemName} added to expenses!`);
  };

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

  function renderDailyExpenses() {
    if (!dailyTableBody) return;
    dailyTableBody.innerHTML = "";

    state.dailyExpenses
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .forEach((entry) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${entry.item}</td>
          <td>${formatCurrency(entry.amount)}</td>
          <td>${formatDateDisplay(entry.date)}</td>
          <td class="table-actions">
            <button class="button secondary ghost" data-remove-daily-expense="${entry.id}">Remove</button>
          </td>
        `;
        dailyTableBody.appendChild(row);
      });

    const total = sumBy(state.dailyExpenses, (item) => item.amount);
    if (dailyTotal) dailyTotal.textContent = formatCurrency(total);
    if (dailyEmptyState) dailyEmptyState.hidden = state.dailyExpenses.length > 0;
  }

  function renderFixedExpenses() {
    if (!fixedTableBody) return;
    fixedTableBody.innerHTML = "";

    state.fixedExpenses
      .slice()
      .sort((a, b) => new Date(b.dueDate || 0) - new Date(a.dueDate || 0))
      .forEach((entry) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${entry.category}</td>
          <td>${formatCurrency(entry.amount)}</td>
          <td>${formatDateDisplay(entry.dueDate)}</td>
          <td class="table-actions">
            <button class="button secondary ghost" data-remove-fixed-expense="${entry.id}">Remove</button>
          </td>
        `;
        fixedTableBody.appendChild(row);
      });

    const total = sumBy(state.fixedExpenses, (item) => item.amount);
    if (fixedTotal) fixedTotal.textContent = formatCurrency(total);
    if (fixedEmptyState) fixedEmptyState.hidden = state.fixedExpenses.length > 0;
  }

  function populateOtherCategories() {
    if (!otherSelect) return;
    otherSelect.innerHTML = "";
    state.otherCategories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      otherSelect.appendChild(option);
    });
  }

  function renderOtherExpenses() {
    if (!otherTableBody) return;
    otherTableBody.innerHTML = "";

    state.otherExpenses
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .forEach((entry) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${entry.category}</td>
          <td>${entry.description}</td>
          <td>${formatCurrency(entry.amount)}</td>
          <td>${formatDateDisplay(entry.date)}</td>
          <td class="table-actions">
            <button class="button secondary ghost" data-remove-other-expense="${entry.id}">Remove</button>
          </td>
        `;
        otherTableBody.appendChild(row);
      });

    const total = sumBy(state.otherExpenses, (item) => item.amount);
    if (otherTotal) otherTotal.textContent = formatCurrency(total);
    if (otherEmptyState) otherEmptyState.hidden = state.otherExpenses.length > 0;
  }

  function addOtherCategory() {
    const category = prompt("New expense category name:");
    if (!category) return;

    const trimmed = category.trim();
    if (!trimmed) return;

    if (state.otherCategories.includes(trimmed)) {
      alert("Category already exists.");
      return;
    }

    state.otherCategories.push(trimmed);
    persist(state);
    populateOtherCategories();
    alert(`${trimmed} added to categories.`);
  }

  function handleDailySubmit(event) {
    event.preventDefault();
    const itemEl = document.getElementById("daily-expense-item");
    const costEl = document.getElementById("daily-expense-cost");
    const dateEl = document.getElementById("daily-expense-date");

    if (!itemEl || !costEl || !dateEl) return;

    const amount = Number.parseFloat(costEl.value);
    if (!Number.isFinite(amount) || amount < 0) {
      alert("Enter a valid amount.");
      return;
    }

    state.dailyExpenses.push({
      id: crypto.randomUUID?.() ?? `daily-exp-${Date.now()}`,
      item: itemEl.value.trim(),
      amount,
      date: dateEl.value
    });

    persist(state);
    renderDailyExpenses();
    event.target.reset();
  }

  function handleFixedSubmit(event) {
    event.preventDefault();
    const categoryEl = document.getElementById("fixed-expense-category");
    const amountEl = document.getElementById("fixed-expense-amount");
    const dateEl = document.getElementById("fixed-expense-date");

    if (!categoryEl || !amountEl || !dateEl) return;

    const amount = Number.parseFloat(amountEl.value);
    if (!Number.isFinite(amount) || amount < 0) {
      alert("Enter a valid amount.");
      return;
    }

    state.fixedExpenses.push({
      id: crypto.randomUUID?.() ?? `fixed-exp-${Date.now()}`,
      category: categoryEl.value,
      amount,
      dueDate: dateEl.value
    });

    persist(state);
    renderFixedExpenses();
    event.target.reset();
  }

  function handleOtherSubmit(event) {
    event.preventDefault();
    const categoryEl = document.getElementById("other-expense-category");
    const descEl = document.getElementById("other-expense-desc");
    const amountEl = document.getElementById("other-expense-amount");
    const dateEl = document.getElementById("other-expense-date");

    if (!categoryEl || !descEl || !amountEl || !dateEl) return;

    const amount = Number.parseFloat(amountEl.value);
    if (!Number.isFinite(amount) || amount < 0) {
      alert("Enter a valid amount.");
      return;
    }

    state.otherExpenses.push({
      id: crypto.randomUUID?.() ?? `other-exp-${Date.now()}`,
      category: categoryEl.value,
      description: descEl.value.trim(),
      amount,
      date: dateEl.value
    });

    persist(state);
    renderOtherExpenses();
    event.target.reset();
  }

  function attachEvents() {
    dailyForm?.addEventListener("submit", handleDailySubmit);
    fixedForm?.addEventListener("submit", handleFixedSubmit);
    otherForm?.addEventListener("submit", handleOtherSubmit);

    dailyTableBody?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.dataset.removeDailyExpense;
      if (id) {
        state.dailyExpenses = state.dailyExpenses.filter((entry) => entry.id !== id);
        persist(state);
        renderDailyExpenses();
      }
    });

    fixedTableBody?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.dataset.removeFixedExpense;
      if (id) {
        state.fixedExpenses = state.fixedExpenses.filter((entry) => entry.id !== id);
        persist(state);
        renderFixedExpenses();
      }
    });

    otherTableBody?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.dataset.removeOtherExpense;
      if (id) {
        state.otherExpenses = state.otherExpenses.filter((entry) => entry.id !== id);
        persist(state);
        renderOtherExpenses();
      }
    });

    const addOtherBtn = document.querySelector('[data-action="add-other-category"]');
    addOtherBtn?.addEventListener("click", addOtherCategory);
  }

  return {
    init(data, saveFn) {
      state = data;
      persist = saveFn;
      cacheElements();
      populateExpenseCategories();
      populateOtherCategories();
      renderDailyExpenses();
      renderFixedExpenses();
      renderOtherExpenses();
      attachEvents();
    },
    renderOtherExpenses: renderOtherExpenses
  };
})();

window.CafeVibeProfit = (() => {
  let state = null;
  let persist = null;

  let totalIncomeEl;
  let totalExpensesEl;
  let netProfitEl;
  let initialCapitalEl;

  let stakeholderForm;
  let stakeholderTableBody;
  let stakeholderEmptyState;
  let stakeholderPercentTotal;
  let notesEl;

  function cacheElements() {
    totalIncomeEl = document.getElementById("profit-total-income");
    totalExpensesEl = document.getElementById("profit-total-expenses");
    netProfitEl = document.getElementById("profit-net");
    initialCapitalEl = document.getElementById("profit-initial-capital");
    stakeholderForm = document.getElementById("stakeholder-form");
    stakeholderTableBody = document.querySelector("#stakeholder-table tbody");
    stakeholderEmptyState = document.querySelector('[data-empty="stakeholders"]');
    stakeholderPercentTotal = document.getElementById("stakeholder-total-percent");
    notesEl = document.getElementById("profit-notes");
  }

  function calculateTotals() {
    const totalDailySales = sumBy(state.dailySales, (sale) => sale.total);
    const totalEventIncome = sumBy(state.eventIncome, (event) => event.amount);
    const totalIncome = totalDailySales + totalEventIncome;

    const totalExpenses =
      sumBy(state.dailyExpenses, (item) => item.amount) +
      sumBy(state.fixedExpenses, (item) => item.amount) +
      sumBy(state.otherExpenses, (item) => item.amount);

    const initialCapital = state.initialCapital || 20000;
    const netProfit = initialCapital + totalIncome - totalExpenses;

    return {
      income: totalIncome,
      expenses: totalExpenses,
      net: netProfit,
      capital: initialCapital
    };
  }

  function renderOverview() {
    const totals = calculateTotals();
    if (totalIncomeEl) totalIncomeEl.textContent = formatCurrency(totals.income);
    if (totalExpensesEl) totalExpensesEl.textContent = formatCurrency(totals.expenses);
    if (netProfitEl) netProfitEl.textContent = formatCurrency(totals.net);
    if (initialCapitalEl) initialCapitalEl.textContent = formatCurrency(totals.capital);
  }

  function renderStakeholders() {
    if (!stakeholderTableBody) return;
    stakeholderTableBody.innerHTML = "";

    const totals = calculateTotals();
    let totalPercent = 0;
    let totalAmount = 0;

    state.stakeholders.forEach((stakeholder) => {
      let share = 0;
      let displayValue = "";
      
      if (stakeholder.type === "amount") {
        share = stakeholder.amount || 0;
        displayValue = formatCurrency(share);
        totalAmount += share;
      } else {
        share = (totals.net * (stakeholder.percent || 0)) / 100;
        displayValue = `${(stakeholder.percent || 0).toFixed(1)}% (${formatCurrency(share)})`;
        totalPercent += stakeholder.percent || 0;
      }

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${stakeholder.name}</td>
        <td>${displayValue}</td>
        <td>${formatCurrency(share)}</td>
        <td class="table-actions">
          <button class="button secondary ghost" data-edit-stakeholder="${stakeholder.id}">Edit</button>
          <button class="button secondary ghost" data-remove-stakeholder="${stakeholder.id}">Remove</button>
        </td>
      `;
      stakeholderTableBody.appendChild(row);
    });

    if (stakeholderPercentTotal) {
      if (totalPercent > 0 && totalAmount > 0) {
        stakeholderPercentTotal.textContent = `${totalPercent.toFixed(1)}% + ${formatCurrency(totalAmount)}`;
      } else if (totalPercent > 0) {
        stakeholderPercentTotal.textContent = `${totalPercent.toFixed(1)}%`;
      } else if (totalAmount > 0) {
        stakeholderPercentTotal.textContent = formatCurrency(totalAmount);
      } else {
        stakeholderPercentTotal.textContent = "0%";
      }
    }

    if (stakeholderEmptyState) {
      stakeholderEmptyState.hidden = state.stakeholders.length > 0;
    }
  }

  window.toggleStakeholderInput = function() {
    const typeSelect = document.getElementById("stakeholder-type");
    const percentLabel = document.getElementById("stakeholder-percent-label");
    const amountLabel = document.getElementById("stakeholder-amount-label");
    const percentInput = document.getElementById("stakeholder-percent");
    const amountInput = document.getElementById("stakeholder-amount");

    if (!typeSelect) return;

    if (typeSelect.value === "percentage") {
      if (percentLabel) percentLabel.style.display = "block";
      if (amountLabel) amountLabel.style.display = "none";
      if (percentInput) percentInput.required = true;
      if (amountInput) amountInput.required = false;
    } else {
      if (percentLabel) percentLabel.style.display = "none";
      if (amountLabel) amountLabel.style.display = "block";
      if (percentInput) percentInput.required = false;
      if (amountInput) amountInput.required = true;
    }
  };

  function handleStakeholderSubmit(event) {
    event.preventDefault();
    const nameEl = document.getElementById("stakeholder-name");
    const typeSelect = document.getElementById("stakeholder-type");
    const percentEl = document.getElementById("stakeholder-percent");
    const amountEl = document.getElementById("stakeholder-amount");
    
    if (!nameEl || !typeSelect) return;

    const type = typeSelect.value;
    let percentValue = 0;
    let amountValue = 0;

    if (type === "percentage") {
      if (!percentEl) return;
      percentValue = Number.parseFloat(percentEl.value);
      if (!Number.isFinite(percentValue) || percentValue <= 0) {
        alert("Enter a percentage greater than zero.");
        return;
      }

      const currentTotal = sumBy(
        state.stakeholders.filter((s) => s.type === "percentage"),
        (item) => item.percent || 0
      );
      if (currentTotal + percentValue > 100.01) {
        alert("Total percentage cannot exceed 100%.");
        return;
      }
    } else {
      if (!amountEl) return;
      amountValue = Number.parseFloat(amountEl.value);
      if (!Number.isFinite(amountValue) || amountValue <= 0) {
        alert("Enter an amount greater than zero.");
        return;
      }
    }

    state.stakeholders.push({
      id: crypto.randomUUID?.() ?? `stakeholder-${Date.now()}`,
      name: nameEl.value.trim(),
      type: type,
      percent: type === "percentage" ? percentValue : null,
      amount: type === "amount" ? amountValue : null
    });

    persist(state);
    renderStakeholders();
    event.target.reset();
    toggleStakeholderInput();
  }

  function removeStakeholder(id) {
    state.stakeholders = state.stakeholders.filter((entry) => entry.id !== id);
    persist(state);
    renderStakeholders();
  }

  function editStakeholder(id) {
    const stakeholder = state.stakeholders.find((entry) => entry.id === id);
    if (!stakeholder) return;

    const newName = prompt("Update name:", stakeholder.name);
    if (!newName) return;

    if (stakeholder.type === "amount") {
      const amountInput = prompt(
        "Update fixed amount (Rs):",
        (stakeholder.amount || 0).toString()
      );
      const amountValue = Number.parseFloat(amountInput ?? "0");
      if (!Number.isFinite(amountValue) || amountValue <= 0) {
        alert("Enter a valid amount greater than zero.");
        return;
      }
      stakeholder.name = newName.trim();
      stakeholder.amount = amountValue;
    } else {
      const percentInput = prompt(
        "Update percentage:",
        (stakeholder.percent || 0).toString()
      );
      const percentValue = Number.parseFloat(percentInput ?? "0");
      if (!Number.isFinite(percentValue) || percentValue <= 0) {
        alert("Enter a valid percentage greater than zero.");
        return;
      }

      const otherTotal = sumBy(
        state.stakeholders.filter((entry) => entry.id !== id && entry.type === "percentage"),
        (entry) => entry.percent || 0
      );

      if (otherTotal + percentValue > 100.01) {
        alert("Total percentage cannot exceed 100%.");
        return;
      }

      stakeholder.name = newName.trim();
      stakeholder.percent = percentValue;
    }

    persist(state);
    renderStakeholders();
  }

  window.distributeMonthlyProfit = function() {
    if (state.stakeholders.length === 0) {
      alert("Please add stakeholders first.");
      return;
    }

    const totals = calculateTotals();
    const currentMonth = new Date().toISOString().slice(0, 7);
    const today = new Date().toISOString().slice(0, 10);

    let totalDistribution = 0;
    const distributions = [];

    state.stakeholders.forEach((stakeholder) => {
      let share = 0;
      if (stakeholder.type === "amount") {
        share = stakeholder.amount || 0;
      } else {
        share = (totals.net * (stakeholder.percent || 0)) / 100;
      }
      totalDistribution += share;
      distributions.push({
        name: stakeholder.name,
        amount: share
      });
    });

    if (totalDistribution <= 0) {
      alert("No profit to distribute. Check stakeholder settings.");
      return;
    }

    if (totalDistribution > totals.net) {
      const confirmMsg = `Total distribution (${formatCurrency(totalDistribution)}) exceeds net profit (${formatCurrency(totals.net)}). Continue anyway?`;
      if (!confirm(confirmMsg)) return;
    }

    const distributionNote = distributions
      .map((d) => `${d.name}: ${formatCurrency(d.amount)}`)
      .join(", ");

    state.otherExpenses.push({
      id: crypto.randomUUID?.() ?? `profit-share-${Date.now()}`,
      category: "Profit Sharing",
      description: `Monthly profit distribution - ${currentMonth}: ${distributionNote}`,
      amount: totalDistribution,
      date: today,
      month: currentMonth
    });

    persist(state);
    alert(`✅ Monthly profit of ${formatCurrency(totalDistribution)} distributed and added to expenses.`);
    
    if (window.CafeVibeExpenses?.renderOtherExpenses) {
      window.CafeVibeExpenses.renderOtherExpenses();
    }
    renderOverview();
  };


  function attachEvents() {
    stakeholderForm?.addEventListener("submit", handleStakeholderSubmit);

    stakeholderTableBody?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const removeId = target.dataset.removeStakeholder;
      if (removeId) {
        removeStakeholder(removeId);
        return;
      }

      const editId = target.dataset.editStakeholder;
      if (editId) {
        editStakeholder(editId);
      }
    });

    if (notesEl) {
      notesEl.value = state.profitNotes ?? "";
      notesEl.addEventListener("input", () => {
        state.profitNotes = notesEl.value;
        persist(state);
      });
    }
  }

  return {
    init(data, saveFn) {
      state = data;
      persist = saveFn;
      cacheElements();
      renderOverview();
      renderStakeholders();
      attachEvents();
      toggleStakeholderInput();
    }
  };
})();

