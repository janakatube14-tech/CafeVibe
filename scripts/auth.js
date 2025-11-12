const AUTH_KEY = "cafeVibeAuth";
const DEFAULT_CREDENTIALS = {
  admin: { username: "admin", password: "admin123" },
  cashier: { username: "cashier", password: "cashier123" }
};

let selectedRole = "admin";

function showError(message) {
  const errorEl = document.getElementById("error-message");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("show");
    setTimeout(() => {
      errorEl.classList.remove("show");
    }, 5000);
  }
}

function initLogin() {
  const roleButtons = document.querySelectorAll(".role-btn");
  roleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRole = btn.dataset.role;
      document.getElementById("error-message")?.classList.remove("show");
    });
  });

  const form = document.getElementById("login-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;

      const credentials = DEFAULT_CREDENTIALS[selectedRole];
      if (username === credentials.username && password === credentials.password) {
        const authData = {
          role: selectedRole,
          username: username,
          loggedIn: true,
          timestamp: Date.now()
        };
        sessionStorage.setItem(AUTH_KEY, JSON.stringify(authData));
        window.location.href = "index.html";
      } else {
        showError("Invalid username or password. Please try again.");
      }
    });
  }
}

function checkAuth() {
  const authData = sessionStorage.getItem(AUTH_KEY);
  if (!authData) {
    if (!window.location.pathname.includes("login.html")) {
      window.location.href = "login.html";
      return false;
    }
    return false;
  }

  try {
    const auth = JSON.parse(authData);
    if (!auth.loggedIn || Date.now() - auth.timestamp > 8 * 60 * 60 * 1000) {
      sessionStorage.removeItem(AUTH_KEY);
      if (!window.location.pathname.includes("login.html")) {
        window.location.href = "login.html";
      }
      return false;
    }
    return auth;
  } catch (error) {
    sessionStorage.removeItem(AUTH_KEY);
    if (!window.location.pathname.includes("login.html")) {
      window.location.href = "login.html";
    }
    return false;
  }
}

function getCurrentRole() {
  const auth = checkAuth();
  return auth ? auth.role : null;
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.href = "login.html";
}

window.logout = logout;

function hasAccess(requiredRole) {
  const auth = checkAuth();
  if (!auth) return false;
  if (requiredRole === "admin" && auth.role !== "admin") return false;
  return true;
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.location.pathname.includes("login.html")) {
    initLogin();
  } else {
    checkAuth();
  }
});

