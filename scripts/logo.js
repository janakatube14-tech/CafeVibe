window.CafeVibeLogo = (() => {
  const LOGO_STORAGE_KEY = "cafevibe_logo";

  function init() {
    loadLogo();
    setupLogoUpload();
  }

  function loadLogo() {
    const logoData = localStorage.getItem(LOGO_STORAGE_KEY);
    if (logoData) {
      const logoImg = document.querySelector(".logo-img");
      const logoText = document.querySelector(".logo-text");
      if (logoImg && logoText) {
        logoImg.src = logoData;
        logoImg.classList.add("show");
        logoText.classList.add("hide");
      }
    }
  }

  function setupLogoUpload() {
    const logoContainer = document.querySelector(".logo");
    if (!logoContainer) return;

    // Create upload button (only for admin)
    const isAdmin = typeof getCurrentRole === "function" && getCurrentRole() === "admin";
    if (!isAdmin) return;

    // Check if upload button already exists
    if (document.getElementById("logo-upload-btn")) return;

    const uploadBtn = document.createElement("button");
    uploadBtn.id = "logo-upload-btn";
    uploadBtn.className = "button secondary";
    uploadBtn.style.cssText = "padding: 0.25rem 0.5rem; font-size: 0.75rem; margin-left: 0.5rem;";
    uploadBtn.textContent = "📷";
    uploadBtn.title = "Upload Logo";
    uploadBtn.onclick = () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const logoData = event.target.result;
            localStorage.setItem(LOGO_STORAGE_KEY, logoData);
            loadLogo();
            alert("✅ Logo uploaded successfully!");
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    };

    // Add remove logo button
    const removeBtn = document.createElement("button");
    removeBtn.id = "logo-remove-btn";
    removeBtn.className = "button secondary";
    removeBtn.style.cssText = "padding: 0.25rem 0.5rem; font-size: 0.75rem; margin-left: 0.25rem;";
    removeBtn.textContent = "✕";
    removeBtn.title = "Remove Logo";
    removeBtn.onclick = () => {
      if (confirm("Remove logo and show text?")) {
        localStorage.removeItem(LOGO_STORAGE_KEY);
        const logoImg = document.querySelector(".logo-img");
        const logoText = document.querySelector(".logo-text");
        if (logoImg && logoText) {
          logoImg.classList.remove("show");
          logoText.classList.remove("hide");
        }
        alert("✅ Logo removed!");
      }
    };

    logoContainer.appendChild(uploadBtn);
    logoContainer.appendChild(removeBtn);
  }

  return { init };
})();

