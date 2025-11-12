window.CafeVibeExpenseItems = (() => {
  let state = null;
  let persist = null;

  function init(data, saveFn) {
    state = data;
    persist = saveFn;
    
    if (!state.expenseItems) {
      state.expenseItems = {};
    }
    
    setupEventListeners();
    updateSubcategoryOptions();
    renderExpenseItems();
  }

  function setupEventListeners() {
    const categorySelect = document.getElementById("expense-item-category");
    const newCategoryInput = document.getElementById("new-category-input");
    
    if (categorySelect) {
      categorySelect.addEventListener("change", () => {
        updateSubcategoryOptions();
        if (categorySelect.value) {
          newCategoryInput.value = "";
        }
      });
    }

    if (newCategoryInput) {
      newCategoryInput.addEventListener("input", () => {
        if (newCategoryInput.value.trim()) {
          categorySelect.value = "";
          updateSubcategoryOptions();
        }
      });
    }

    const form = document.getElementById("expense-item-form");
    if (form) {
      form.addEventListener("submit", handleExpenseItemSubmit);
    }
  }

  function updateSubcategoryOptions() {
    const categorySelect = document.getElementById("expense-item-category");
    const subcategorySelect = document.getElementById("expense-item-subcategory");
    const newCategoryInput = document.getElementById("new-category-input");
    const newSubcategoryInput = document.getElementById("new-subcategory-input");
    
    if (!subcategorySelect) return;

    const category = categorySelect.value || newCategoryInput?.value.trim() || "";
    subcategorySelect.innerHTML = '<option value="">Select or Create Sub-Category</option>';

    if (category && state.expenseItems[category]) {
      const subcategories = Object.keys(state.expenseItems[category]);
      subcategories.forEach((subcat) => {
        const option = document.createElement("option");
        option.value = subcat;
        option.textContent = subcat;
        subcategorySelect.appendChild(option);
      });
    }
  }

  function handleExpenseItemSubmit(event) {
    event.preventDefault();

    const name = document.getElementById("expense-item-name").value.trim();
    const categorySelect = document.getElementById("expense-item-category");
    const newCategoryInput = document.getElementById("new-category-input");
    const subcategorySelect = document.getElementById("expense-item-subcategory");
    const newSubcategoryInput = document.getElementById("new-subcategory-input");
    const price = parseFloat(document.getElementById("expense-item-price").value);
    const unitSelect = document.getElementById("expense-item-unit");
    const customUnitInput = document.getElementById("custom-unit-input");

    let category = categorySelect.value || newCategoryInput.value.trim();
    let subcategory = subcategorySelect.value || newSubcategoryInput.value.trim();
    let unit = unitSelect.value || customUnitInput.value.trim();

    if (!category || !subcategory || !name || isNaN(price) || price < 0 || !unit) {
      alert("Please fill all required fields.");
      return;
    }

    if (!state.expenseItems[category]) {
      state.expenseItems[category] = {};
    }
    if (!state.expenseItems[category][subcategory]) {
      state.expenseItems[category][subcategory] = [];
    }

    state.expenseItems[category][subcategory].push({
      id: crypto.randomUUID?.() ?? `expense-item-${Date.now()}`,
      name: name,
      price: price,
      unit: unit
    });

    persist(state);
    renderExpenseItems();
    event.target.reset();
    updateSubcategoryOptions();
    alert(`✅ ${name} added successfully!`);
  }

  function renderExpenseItems() {
    const container = document.getElementById("expense-items-list");
    if (!container) return;

    let hasItems = false;
    container.innerHTML = "";

    Object.entries(state.expenseItems || {}).forEach(([category, subCategories]) => {
      Object.entries(subCategories).forEach(([subCategory, items]) => {
        items.forEach((item) => {
          hasItems = true;
          const div = document.createElement("div");
          div.className = "product-item";
          div.style.cssText = "background: #f8f9fa; padding: 1rem; margin-bottom: 0.75rem; border-radius: 12px; border-left: 4px solid #e74c3c;";
          div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
              <div style="flex: 1;">
                <div style="font-weight: 700; color: var(--text); font-size: 1.1rem; margin-bottom: 0.5rem;">${item.name}</div>
                <div style="margin-bottom: 0.5rem;">
                  <span class="product-category" style="background: #e74c3c;">${category}</span>
                  <span class="product-category" style="background: #e74c3c;">${subCategory}</span>
                </div>
                <div class="product-variants" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                  <span class="variant-badge" style="border-color: #e74c3c; color: #e74c3c;">Price: ${formatCurrency(item.price)}</span>
                  <span class="variant-badge" style="border-color: #e74c3c; color: #e74c3c;">Unit: ${item.unit}</span>
                </div>
              </div>
              <button class="button secondary ghost" onclick="deleteExpenseItem('${category}', '${subCategory}', '${item.id}')" style="white-space: nowrap;">Delete</button>
            </div>
          `;
          container.appendChild(div);
        });
      });
    });

    if (!hasItems) {
      container.innerHTML = '<p class="empty-state">No expense items added yet. Create your first item above!</p>';
    }
  }

  window.deleteExpenseItem = function (category, subCategory, itemId) {
    if (!confirm("Delete this expense item?")) return;

    if (state.expenseItems[category] && state.expenseItems[category][subCategory]) {
      state.expenseItems[category][subCategory] = state.expenseItems[category][subCategory].filter(
        (item) => item.id !== itemId
      );
      if (state.expenseItems[category][subCategory].length === 0) {
        delete state.expenseItems[category][subCategory];
      }
      if (Object.keys(state.expenseItems[category]).length === 0) {
        delete state.expenseItems[category];
      }
      persist(state);
      renderExpenseItems();
    }
  };

  return { init };
})();

