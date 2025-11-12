const SUBCATEGORY_MAP = {
  "Cool Beverages": ["Ice Cream", "Milkshake", "Fresh Juices", "Mojito", "Popsicle Milkshake", "Bubble Tea"],
  "Hot Items": ["Tea", "Coffee", "Hot Chocolate"],
  "Food Items": ["Cheese Sandwich", "Classic", "Double Decker", "Tower", "English Breakfast"],
  "Snacks": ["Chips", "Cookies", "Pastries", "Cakes"],
  "Other": []
};

window.CafeVibeProducts = (() => {
  let state = null;
  let persist = null;

  function init(data, saveFn) {
    state = data;
    persist = saveFn;
    
    if (!state.products) {
      state.products = {};
    }
    
    setupEventListeners();
    updateSubcategoryOptions();
    renderProducts();
  }

  function setupEventListeners() {
    const categorySelect = document.getElementById("product-category");
    if (categorySelect) {
      categorySelect.addEventListener("change", updateSubcategoryOptions);
    }

    const form = document.getElementById("product-form");
    if (form) {
      form.addEventListener("submit", handleProductSubmit);
    }
  }

  function updateSubcategoryOptions() {
    const categorySelect = document.getElementById("product-category");
    const subcategorySelect = document.getElementById("product-subcategory");
    if (!categorySelect || !subcategorySelect) return;

    const category = categorySelect.value;
    subcategorySelect.innerHTML = '<option value="">Select Sub-Category</option>';

    if (category && SUBCATEGORY_MAP[category]) {
      SUBCATEGORY_MAP[category].forEach((subcat) => {
        const option = document.createElement("option");
        option.value = subcat;
        option.textContent = subcat;
        subcategorySelect.appendChild(option);
      });
    }
  }

  function addVariantField() {
    const container = document.getElementById("variants-container");
    if (!container) return;

    const row = document.createElement("div");
    row.className = "variant-row";
    row.style.display = "grid";
    row.style.gridTemplateColumns = "1.5fr 1fr auto";
    row.style.gap = "0.75rem";
    row.style.alignItems = "end";
    row.innerHTML = `
      <input type="text" class="variant-name" placeholder="Variant Name (e.g., 4 Scoop)" required>
      <input type="number" class="variant-price" placeholder="Price (Rs)" step="0.01" min="0" required>
      <button type="button" class="button secondary ghost" onclick="removeVariant(this)">Remove</button>
    `;
    container.appendChild(row);
  }

  window.addVariantField = addVariantField;

  function removeVariant(btn) {
    btn.closest(".variant-row")?.remove();
  }

  window.removeVariant = removeVariant;

  function handleProductSubmit(event) {
    event.preventDefault();

    const name = document.getElementById("product-name").value.trim();
    const category = document.getElementById("product-category").value;
    let subcategory = document.getElementById("product-subcategory").value;
    const customSubcategory = document.getElementById("custom-subcategory").value.trim();

    if (customSubcategory) {
      subcategory = customSubcategory;
    }

    const variants = {};
    const variantRows = document.querySelectorAll(".variant-row");
    variantRows.forEach((row) => {
      const variantName = row.querySelector(".variant-name")?.value.trim();
      const variantPrice = parseFloat(row.querySelector(".variant-price")?.value);
      if (variantName && !isNaN(variantPrice) && variantPrice >= 0) {
        variants[variantName] = variantPrice;
      }
    });

    if (!category || !subcategory || Object.keys(variants).length === 0) {
      alert("Please fill all required fields and add at least one variant.");
      return;
    }

    if (!state.products[category]) {
      state.products[category] = {};
    }
    if (!state.products[category][subcategory]) {
      state.products[category][subcategory] = [];
    }

    state.products[category][subcategory].push({
      id: crypto.randomUUID?.() ?? `product-${Date.now()}`,
      name: name,
      prices: variants
    });

    persist(state);
    renderProducts();
    event.target.reset();
    document.getElementById("variants-container").innerHTML = `
      <div class="variant-row" style="display: grid; grid-template-columns: 1.5fr 1fr auto; gap: 0.75rem; align-items: end;">
        <input type="text" class="variant-name" placeholder="Variant Name (e.g., 4 Scoop)" required>
        <input type="number" class="variant-price" placeholder="Price (Rs)" step="0.01" min="0" required>
        <button type="button" class="button secondary ghost" onclick="removeVariant(this)">Remove</button>
      </div>
    `;
    updateSubcategoryOptions();
    alert(`✅ ${name} added successfully!`);
  }

  function renderProducts() {
    const container = document.getElementById("products-list");
    if (!container) return;

    let hasProducts = false;
    container.innerHTML = "";

    Object.entries(state.products || {}).forEach(([category, subCategories]) => {
      Object.entries(subCategories).forEach(([subCategory, products]) => {
        products.forEach((product) => {
          hasProducts = true;
          const variants = Object.entries(product.prices)
            .map(([vname, price]) => `<span class="variant-badge">${vname}: ${formatCurrency(price)}</span>`)
            .join("");

          const div = document.createElement("div");
          div.className = "product-item";
          div.style.cssText = "background: #f8f9fa; padding: 1rem; margin-bottom: 0.75rem; border-radius: 12px; border-left: 4px solid var(--accent);";
          div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
              <div>
                <div style="font-weight: 700; color: var(--text); font-size: 1.1rem; margin-bottom: 0.5rem;">${product.name}</div>
                <div style="margin-bottom: 0.5rem;">
                  <span class="product-category">${category}</span>
                  <span class="product-category">${subCategory}</span>
                </div>
                <div class="product-variants" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">${variants}</div>
              </div>
              <button class="button secondary ghost" onclick="deleteProduct('${category}', '${subCategory}', '${product.id}')" style="white-space: nowrap;">Delete</button>
            </div>
          `;
          container.appendChild(div);
        });
      });
    });

    if (!hasProducts) {
      container.innerHTML = '<p class="empty-state">No products added yet. Create your first product above!</p>';
    }
  }

  window.deleteProduct = function (category, subCategory, productId) {
    if (!confirm("Delete this product?")) return;

    if (state.products[category] && state.products[category][subCategory]) {
      state.products[category][subCategory] = state.products[category][subCategory].filter(
        (p) => p.id !== productId
      );
      if (state.products[category][subCategory].length === 0) {
        delete state.products[category][subCategory];
      }
      if (Object.keys(state.products[category]).length === 0) {
        delete state.products[category];
      }
      persist(state);
      renderProducts();
    }
  };

  return { init };
})();

